-- 0010 (2026-12-14) — additive only.
-- 1. blog_post_translations.attempts: failed checks for the current English version
--    (one automatic retry, then fact_check_failed).
-- 2. blog_post_translations.last_failed_attempt: the failed output and the check's
--    problems, kept for diagnosis. The live columns keep the published content.
-- 3. v_translations_not_published: every translation that is not 'published',
--    with whether an older page is still live.
alter table public.blog_post_translations add column if not exists attempts integer not null default 0;
alter table public.blog_post_translations add column if not exists last_failed_attempt jsonb;

create or replace view public.v_translations_not_published as
select d.slug, t.lang, t.status, t.block_reason, t.attempts,
       (t.published_at is not null) as older_page_live,
       t.live_url, t.updated_at, t.published_at
  from public.blog_post_translations t
  join public.blog_post_drafts d on d.id = t.draft_id
 where d.status = 'published' and t.status <> 'published'
 order by t.updated_at;
