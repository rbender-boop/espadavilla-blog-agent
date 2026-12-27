# HANDOVER 17 - GSC sync fix and stale-fact refresh (2026-12-27)

Rob's instruction (2026-12-27): make all corrections and recommended updates and push. Follows the AEO review of 2026-12-24 (project doc claude/aeo-monthly-review-2026-12-24.md).

## Code (this repo)
- src/lib/gsc/decay-detector.ts, src/lib/gsc/refresh-generator.ts: GSC reports "#section" links as separate page rows. Both files stripped the anchor, so an anchor row overwrote the page's real metrics (sargassum stored 1 impression instead of 1,170). Anchor rows are now skipped, and both files share buildMetricsMap. Test added to scripts/verify-offline.ts. tsc clean, verify-offline all passed.
- GSC metrics re-synced 2026-12-27 for all 28 published drafts, using the exact page URL.

## Content (espadavilla-com, plus blog DB qqjrujrrqxtfsuikakuu for the first four)
- getting-around-cap-cana: taxi/Uber "as of 2020" lines and "villa's private van with its driver" replaced with "the butler arranges a trusted driver, billed separately" (owner rule 2026-11-16).
- cap-cana-birthday-villa-milestone-celebrations, how-far-is-cap-cana-from-punta-cana: passport waiver now through December 31, 2027 (source: visasnews.com, 2026-12-03, DGM memorandum dated 2026-12-01). "2026" wording removed.
- sargassum-cap-cana: USF bulletin of November 30, 2026 added.
- /blog/dominican-republic-entry-requirements (static): same waiver, title now 2026-2027.
- /blog/villa-espada-punta-cana-golf-courses-guide, /destinations/from-tampa, /occasions/golf-trips, llms-full.txt: villa van/driver wording removed. One factual line changed on golf-trips.
- The DB edits mark the es/fr/de/pt translations of the four posts stale; the translate-published cron re-translates them.

## Not done, on purpose
- Member-guest dollar figures NOT published. The 12-24 review recommended it, but CANONICAL-FACTS.md bans it (owner 2026-12-02, the club objected).
- cap-cana-vs-punta-cana left alone: its Uber/taxi lines are factual, no fares, and the live page has a section the DB does not.
- /compare/cap-cana-8-bedroom already answers "villa for 20 people".
- puntaespadagolf.com/accommodation listing: needs Rob to contact the club.

## Open
- verify-espadavilla-indexing.py reports 2 failures that predate this session: X-Robots-Tag on /sms and /sms.html in vercel.json.
- _to_delete, _tmp_static_* leftovers from HANDOVER 16 not touched.
