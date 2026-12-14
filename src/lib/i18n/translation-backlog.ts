/**
 * translation-backlog.ts — makes stuck translations visible (2026-12-14).
 *
 * Before this, a translation that failed its check sat in 'fact_check_failed'
 * with nobody told: three Spanish posts stayed blocked for two weeks. Once a
 * day the translate-published cron writes ONE blog_agent_runs row
 * (run_type 'translation_backlog', status 'failure') listing every translation
 * that is blocked, or has been waiting more than 6 hours. WhatsApp sending is
 * switched off in this repo (unipile.ts), and failure reporting reads
 * blog_agent_runs, so that table is where the list has to appear.
 * Kill switch: TRANSLATION_BACKLOG_ALERT=false. The live list is the view
 * v_translations_not_published.
 */
import { supabase } from '../supabase';

const BLOCKED = ['fact_check_failed', 'failed'];
const WAITING_ALERT_MS = 6 * 3600 * 1000;
const COOLDOWN_MS = 24 * 3600 * 1000;
const RUN_TYPE = 'translation_backlog';

export type BacklogRow = { slug: string; lang: string; status: string; block_reason: string | null; updated_at: string; published_at: string | null };

/** Rows worth telling Rob about: blocked, or not settled for more than 6 hours. */
export function pickBacklog(rows: BacklogRow[], now = Date.now()): BacklogRow[] {
  return rows.filter((r) => r.status !== 'published'
    && (BLOCKED.includes(r.status) || now - new Date(r.updated_at).getTime() > WAITING_ALERT_MS));
}

export function formatBacklog(rows: BacklogRow[]): string {
  const lines = rows.slice(0, 25).map((r) =>
    `- ${r.lang} ${r.slug}: ${r.status}${r.published_at ? ' (older page still live)' : ' (no page yet)'}${r.block_reason ? ` - ${r.block_reason.slice(0, 120)}` : ''}`);
  return [
    `Blog translations not published: ${rows.length}`,
    ...lines,
    rows.length > 25 ? `(+${rows.length - 25} more)` : '',
    'To retry one: set its status to stale in blog_post_translations.',
  ].filter(Boolean).join('\n');
}

export async function maybeRecordBacklog(): Promise<{ sent: boolean; count: number }> {
  if (process.env.TRANSLATION_BACKLOG_ALERT === 'false') return { sent: false, count: 0 };
  const { data: last } = await supabase.from('blog_agent_runs')
    .select('completed_at').eq('run_type', RUN_TYPE).order('completed_at', { ascending: false }).limit(1);
  const lastAt = last?.[0]?.completed_at ? new Date(last[0].completed_at as string).getTime() : 0;
  if (Date.now() - lastAt < COOLDOWN_MS) return { sent: false, count: 0 };

  const { data } = await supabase.from('blog_post_translations')
    .select('lang, status, block_reason, updated_at, published_at, blog_post_drafts!inner(slug, status)')
    .neq('status', 'published').eq('blog_post_drafts.status', 'published');
  type Row = Omit<BacklogRow, 'slug'> & { blog_post_drafts: { slug: string | null } };
  const rows = pickBacklog(((data ?? []) as unknown as Row[]).map((r) => ({ ...r, slug: r.blog_post_drafts.slug ?? '?' })));
  if (!rows.length) return { sent: false, count: 0 };

  await supabase.from('blog_agent_runs').insert({
    run_type: RUN_TYPE, status: 'failure', items_processed: rows.length,
    error_message: formatBacklog(rows).slice(0, 2000),
    metadata: { rows: rows.map((r) => `${r.lang}:${r.slug}:${r.status}`) }, completed_at: new Date().toISOString(),
  });
  return { sent: true, count: rows.length };
}
