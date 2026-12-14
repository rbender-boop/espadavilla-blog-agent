# HANDOVER 8 — Re-render of 11-09 DB fixes (2026-11-09)

Follows `claude/aeo-monthly-review-2026-11-07.md` section "Done 2026-11-09".

## Done (all verified on live pages)
- **espadavilla `sargassum-cap-cana`**: diff-live-vs-db showed only the Sources block differing (intended). Re-rendered with `scripts/rerender-published.ts sargassum-cap-cana --force` (the drift guard blocks otherwise). Commit `4d418ba7` on rbender-boop/espadavilla-com main. Live: "June 28, 2026" = 0, "800,000" = 0, St. Croix Source/USF entry present.
  - Note: the DB replaced the first source with "Peak sargassum season in Punta Cana is typically May through August… — sargassumreport.com". Not verified against that site.
  - The local espadavilla-com checkout is now behind origin. Run `git pull` there before any local work.
- **golfvilla, 9 posts** (22 guests = 8BR $4,500 + 6 × $100 = $5,100, ≈ $232 pp; 20 guests = $4,900, ≈ $245 pp): rendered with `golfvilla-blog-agent\scripts\rerender-local.ts`. The sentence-level diff of the working copy vs HEAD showed only the price fixes and date bumps, with no live hand-edits lost. Rob pushed commit `4675cff`. Live: `$182` = 0 on all 9 pages.
  - Extra fix during review: `corporate-golf-retreat-caribbean-villas-vs-hotels` said "A 6-bedroom luxury golf villa sleeping up to 22 guests at $5,100". Changed to "An 8-bedroom…" in edited_content and body_markdown (golfvilla DB), then re-rendered.
  - The commit message lost "$5,100" / "$232" (PowerShell expanded `$` inside double quotes). Cosmetic only. Use single quotes for messages containing `$` in the future.
- **Playbook FAQ (task 4)**: not needed. "The rate is the same whether the villa is configured…" is no longer on the live page or in the repo. It was removed by the 11-08 re-render (`5144c9b6`). The only remaining "same whether" in espadavilla-com is `availability.html` (minimum stay is the same for 6BR/8BR), which is correct.

## Rule confirmed (Rob, 11-09)
17–22 guests are priced on the 8BR rate + $100 per guest above 16.

## Tooling notes
- `espadavilla-blog-agent\scripts\diff-live-vs-db.ts` is espadavilla-only. It compares against the local espadavilla-com checkout, so `git pull` that checkout first. golfvilla has no diff script: render with `rerender-local.ts` and diff the working copy (`git checkout .` undoes it).
- `rerender-local.ts` also rewrites blog/index.html card order, sitemap lastmod and feed.xml.
- `rerender-published.ts` header comment says golfvilla-com, but it targets ESPADAVILLA_REPO (rbender-boop/espadavilla-com).

## Still open
1. golfvilla `punta-cana-golf-packages-villa-vs-resort` and `luxury-golf-villas-vs-resort-blocks`: stale body_markdown in the DB (the first still has `$182`); live is correct. Do not re-render without a diff.
2. 12-adult rule fix (6BR = up to 16 guests, max 12 adults; 13+ adults = 8BR) across both sites, DB drafts and CANONICAL-FACTS.md, then the 12-golfer / three-foursome line.
3. Next AEO scan: check whether Perplexity's espadavilla.com citations (43 on Oct 31) recovered.
