/**
 * commit-guard.ts — last check before anything is committed to the site repo.
 * Refuses a commit when any file contains git merge-conflict markers, or when
 * an HTML file contains a JSON-LD block that does not parse.
 *
 * Why (2026-12-14): 24 translated pages went live with "<<<<<<< HEAD" markers
 * after a local rebase. The agent re-reads and patches files from the repo
 * (English post, blog index, sitemap), so it must not build on a broken file.
 */

export type GuardFile = { path: string; content: string };

const CONFLICT_RE = /^(?:<{7}|>{7}|\|{7})(?:[ \t].*)?$/m;
const JSONLD_RE = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

export function findCommitProblems(files: GuardFile[]): string[] {
  const problems: string[] = [];
  for (const f of files) {
    const m = CONFLICT_RE.exec(f.content);
    if (m) problems.push(`${f.path}: merge-conflict marker "${m[0].slice(0, 30)}"`);
    if (!/\.html?$/i.test(f.path)) continue;
    let i = 0;
    for (const j of f.content.matchAll(JSONLD_RE)) {
      i++;
      try { JSON.parse(j[1] ?? ''); } catch (e) {
        problems.push(`${f.path}: JSON-LD block ${i} does not parse (${e instanceof Error ? e.message.slice(0, 80) : 'error'})`);
      }
    }
  }
  return problems;
}

export function assertCommittable(files: GuardFile[]): void {
  const problems = findCommitProblems(files);
  if (problems.length) throw new Error(`commit refused: ${problems.slice(0, 5).join('; ')}${problems.length > 5 ? ` (+${problems.length - 5} more)` : ''}`);
}
