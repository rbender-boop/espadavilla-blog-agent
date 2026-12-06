# HANDOVER 12 — AEO probe gap layer + site inventory (2026-12-05)

Follows HANDOVER 11.

## Done
1. **`scripts/aeo-probe.ts` — new Layer 4 `GAPS`, 57 questions** (1 sample each, `--gaps-samples=0` skips). Clusters:
   hnw_luxury 7, destination_choice 3, golf_tourism 11, seasonal 5, safety_trust 3, group_sizes 4, occasions 4,
   competitor_compare 2, direct_booking 2, staff_costs 4, conversational 4, intl 8 (es/fr/de/pt + CA/GB English).
   Includes the 9 untested questions from `GOLFVILLA-WEBSITE\AEO-Tracker-Prompt-Set.md`; tracker Q14
   ("PGA Tour course at Cap Cana") was reworded to "the Jack Nicklaus course in Cap Cana".
   No existing question was reworded.
2. **Per-question country** (`country` on PromptDef) for engines that accept one (ChatGPT, Perplexity). Default stays US.
3. **`score_on`** — new column on `aeo_snapshots` (migration `aeo_snapshots_add_score_on`, additive) and field on each
   question. `cite` = informational question, judge on espadavilla.com cited; `mention` = recommendation question.
   9 existing coverage questions tagged `cite` (text unchanged). Rows before today have NULL.
4. Sambarela added to COMPETITORS. Live log now shows `[n/total]`. Summary prints an informational-citation line.
5. **`run-aeo-probe.ps1`** (repo root) — runs the probe in a visible window with env vars injected and a log file.
6. `tsc --noEmit` clean; `--dry` shows 129 samples/engine = 516 calls (~$16.50).
7. **Full scan started 2026-12-05 17:21 ET**, log `aeo-probe-2026-12-05_1721.log`. Results not reviewed yet.
8. Site inventory (617 HTML pages, words / FAQ count / noindex / dates per page):
   `GOLFVILLA-WEBSITE\Handovers\site-inventory-2026-12-05.csv`. Summary in project doc `claude/site-inventory-2026-12-05.md`.

## Not pushed
`scripts/aeo-probe.ts`, `run-aeo-probe.ps1`, `Handovers/HANDOVER 12.md` are uncommitted.

## Next
- Review the 12-05 scan once it finishes (gap clusters first), then decide which pages to refresh and which of the
  no-page topics to write: holiday weeks, safety, private jet arrival, bachelorette, tipping, travel advisors,
  hurricane season, best golf months, Thanksgiving.
- Blog DB shows last agent publish 2026-08-22 (20 published). Cause not checked.
- Monthly AEO Review task: a full run is now 516 calls (~$16.50) instead of 288.

## Addendum (same day, evening) — scan reviewed, fact-source check
- Scan 20261205_222118 finished: 516 calls, 1 error, $16.52. Reviews in project docs
  `claude/aeo-gap-layer-scan-2026-12-05.md`, `claude/aeo-scan-2026-12-05-original-48-and-answer-review.md`,
  `claude/aeo-scan-2026-12-05-fact-source-check.md`.
- Claude's branded answers repeat three stale facts (holiday $7,500–$8,500, $200 golf saving, "private transportation"
  included). All live espadavilla.com / feeder pages it cited are already correct. The old figures exist in off-site
  press releases (EIN luxury-value, PressRanger golf, PRWeb 09-02). Which source Claude read is not confirmed.
- No page edited. IndexNow sent for 8 URLs (200).
- Open: correction requests or a new release; new pages (holiday weeks, safety, Thanksgiving/spring break,
  bachelorette) and refreshes (best-villas-cap-cana, Turks & Caicos / St. Barts compares, occasions/birthday).
- Later: 4 topics queued in blog_topics (source `aeo-gap-2026-12-05`, priority 2–5): Is Cap Cana safe; Christmas and
  New Year's week; Thanksgiving and spring break family weeks; bachelorette / girls' trip. Drafting cron is monthly
  (1st, 14:00 UTC), one draft per run, so these arrive Jan–Apr unless drafted by hand.
- Correction request drafts: `GOLFVILLA-WEBSITE\Press Releases\correction-requests-2026-12-05.md` (Rob to send).
- Not started: refreshes of compare/best-villas-cap-cana, compare/cap-cana-vs-turks-caicos, compare/cap-cana-vs-st-barts,
  occasions/birthday.
