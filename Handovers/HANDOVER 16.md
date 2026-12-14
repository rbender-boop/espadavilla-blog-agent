# HANDOVER 16 — Guards and translation fixes after the Dec 14 espadavilla.com fixes (local, NOT pushed, NOT deployed)

Date: 2026-12-14. Follows HANDOVER 15. Source: GOLFVILLA-WEBSITE\Handovers\PROMPT-BLOG-AGENTS-FIX.md. Site-side record: GOLFVILLA-WEBSITE\Handovers\HANDOVER-280.md.

## State
- 13 tracked files modified, 6 new files, uncommitted. Nothing pushed. Migration 0010 NOT applied to qqjrujrrqxtfsuikakuu.
- tsc clean. verify-guards 80/80, verify-offline 108/108, verify-translation-check 5/5, verify-translation-publish 14/14 (run in a Linux VM with SITE_REPO_DIR set; scripts still default to the Windows path).

## What changed
1. Booking wording. facts.ts booking fact is now "Book directly with the owner at espadavilla.com" and says the villa is also on Airbnb, Vrbo and Palmera Villas. New src/lib/publication-guards.ts blocks exclusivity claims (direct only, only at espadavilla.com, only place to book, not on Airbnb, no platform version) in English, Spanish, French, German and Portuguese. Used by facts.ts (drafts, FAQ, meta, pre-publish gate) and translation-check.ts (translations). A phrase inside a question is not flagged (the live FAQ "Is espadavilla.com the only place to book Villa Espada?" stays).
2. Member-guest figures. The model no longer sees the figures at all (the "never publish $395 ..." note listed them). Guard moved to publication-guards.ts, now also covers the caddie fee and the four translation languages. $395 next to $550/$495/$440 or a summer/afternoon word is treated as the public fee. Prompt states: up to 8 golfers per day, extra golfers at the regular rate, caddie paid directly, Punta Espada only.
3. Capacity beside price. rates.note and a new HARD rule state: 6-bedroom rate up to 16 guests with no more than 12 adults; full 8-bedroom estate required for 13+ adults or 17 to 22 guests. New guard: body_markdown or FAQ that states a villa nightly rate without that rule is flagged. Short fields (meta, summary, h1) are exempt.
4. CSS/JS version. One place: ASSET_VERSIONS in site-chrome.ts (cssHref/jsSrc), used by render-post.ts, update-index.ts, lang-index.ts. src/lib/publish/asset-versions.ts reads the numbers from the live index.html in the site repo before each publish; the constants (20261202 / 20261120) are the fallback.
5. Live pages stay listed. publish-translations.ts builds hreflang and the /<lang>/blog lists from every row with published_at set (unless the English post was redirected/removed), not only status 'published'. translate.ts no longer overwrites the published content of a row when a re-translation fails; the failed output goes to last_failed_attempt.
6. Number check. One automatic retry per English version: the first failure goes back to 'stale' with the check's problems, and the retry tells the model what failed. Second failure = fact_check_failed. translation-check.ts also allows numbers a translator writes for a phrase (Christmas Eve 24, New Year's Eve 31, half hour 30, 24/7 ...).
7. Visibility. src/lib/i18n/translation-backlog.ts writes one blog_agent_runs row a day (run_type translation_backlog, status failure) listing blocked rows and rows waiting over 6 hours. WhatsApp is switched off in unipile.ts, so blog_agent_runs is the channel. View v_translations_not_published (migration 0010) is the live list.
8. Commit guard. src/lib/publish/commit-guard.ts, called from commitFiles(): refuses any commit with merge-conflict markers or JSON-LD that does not parse.
9. Tests. verify-translation-publish "only head changed" failed because blog/sargassum-cap-cana.html has had its own VE-HREFLANG block since its translations were published; the test compared against the raw file. Now compares both sides with the block removed. verify-offline had a second failing check (fixture said "front nine open now", which the Las Iguanas guard correctly flags); fixture corrected. New scripts/verify-guards.ts.

## Cause of the Dec 14 number-check failures
- Spanish "numbers missing: 13 / 16": failed 2026-12-01 01:36 to 12:26 UTC. The checker fix for Spanish times ("la 1 o las 2 p. m.", "4:00–6:00 p. m.") was commit 451d4f0 at 19:52 UTC the same day. Nothing re-queues fact_check_failed rows after a checker fix, so they stayed blocked until Rob set them to stale. They passed because the checker had been fixed, not by chance.
- French "numbers not in English: 24" (christmas) and "30" (private-jet): from the Dec 5 local run (_tmp_static_translate.log). The failed output was overwritten, so the cause cannot be confirmed. Likely "Christmas Eve" written as "24 décembre"; "30" unknown.

## After Rob approves
1. Apply supabase/migrations/0010_translation_retry_and_backlog.sql to qqjrujrrqxtfsuikakuu (additive: 2 columns, 1 view). Code works without it (falls back).
2. Push (commands in HANDOVER-280.md). Vercel auto-deploys.
3. Next publish_translations run: check one /es/blog page has main.css?v= equal to the homepage's.

## Leftovers (proposal, nothing deleted)
- _tmp_static_drafts.json, _tmp_static_translate.ts, _tmp_static_translate.log: Dec 5 one-off that inserted the 8 static posts and ran their translations. Done; HANDOVER 15 says delete. Proposal: delete.
- Handovers\HANDOVER 8.md and HANDOVER 10.md: real handovers never committed. Proposal: commit.
- Handovers\livecheck-2026-11-17.txt, livecheck2-2026-11-17.txt: UTF-16 dumps of a Nov 17 live-page check of golfvilla.com. Proposal: delete.
- _to_delete\ (two probe files from this session). Delete.
- Draft cap-cana-golf-residences-villa-espada-playbook: one "direct-only" left in body_markdown; edited_content overrides it, so it is not published. Proposal: fix it in the same SQL as the next intended edit of that draft (any edit re-queues its 4 translations).

## Not done / open
- CANONICAL-FACTS.md line 37 still says "Booking: direct only at espadavilla.com" (file is never edited by Claude). Rob to update.
- 113 site pages are on main.css?v=20261031 and 108 on v=20261120 (homepage is 20261202). Agent pages pick up the right number when re-published; nothing re-publishes the rest.
- golf-rates.html on espadavilla.com shows a $20 caddie line; CANONICAL bans the $20 figure. Not touched.
