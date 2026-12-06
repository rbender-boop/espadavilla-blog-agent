# HANDOVER 15 — AEO gap build from HANDOVER 13 (2026-12-05, evening)

Follows HANDOVER 14. Rob asked to build every remaining gap, audit, push, index and hand over.

## Pushed and live
- espadavilla-com `0e44e5b1` (after `db4b670a` from HANDOVER 14). All URLs return 200.
- IndexNow: 28 URLs (200). Google Search Console Request Indexing done by hand in Chrome for all 8 new pages
  (A1, A2, A3, A4, A5, A7, A8, A9).
- Bing Webmaster Tools NOT done: signing in as rob@espadavilla.com asked for a new Google OAuth consent, so I stopped.
  IndexNow already covers Bing. NEEDS ROB: which account owns Bing Webmaster Tools, or approve that consent.

## New pages (static; BlogPosting + one FAQPage; fact guard passed; in blog index, category page, sitemap, llms.txt)
| Gap | URL | Category |
|---|---|---|
| A3 | /blog/cap-cana-villa-thanksgiving-spring-break-families | weddings-groups |
| A4 | /blog/cap-cana-bachelorette-girls-trip-villa | weddings-groups |
| A5 | /blog/private-jet-punta-cana-villa-cap-cana | travel-tips |
| A7 + B16 | /blog/cap-cana-villa-whats-included-staff-food-tipping | villa-stays |
| A8 | /blog/sanctuary-cap-cana-vs-private-villa-family | villa-stays |
| A9 | /blog/6-bedroom-villa-cap-cana | villa-stays |
blog_topics rows 6384a392 (A3) and 76006baa (A4) set to published with STATIC notes.

Key researched facts used (sources on each page):
- PUJ closed its dedicated FBO on May 1, 2026; general aviation moved to the VIP terminal; third-party handlers banned;
  La Romana (MDLR) suggested as an alternative (AIN, Universal).
- Sanctuary Cap Cana is adults-only (min age 18) -> direct answer to the family question.
- Semana Santa 2027 = March 21-28 (holiday rate + Eden Roc blackout overlap spring break). Thanksgiving 2027 = Nov 25.
- Las Hamacas 6BR/12 beachfront $41,090-61,600/wk; Founders Villa (Eden Roc) 11BR/22 from $5,500/nt; Yarari Royale
  9BR/20 from $4,730/nt (18% tax extra); St. Regis entry rooms ~$600-1,100 + ~28%; Airbnb 15.5% host-only fee.

## Refreshed pages (new sourced sections + FAQs; dateModified and sitemap lastmod 2026-12-05)
B1 compare/best-villas-cap-cana (competitor table, golf-front vs beachfront) · B2 compare/cap-cana-vs-turks-caicos and
compare/cap-cana-vs-st-barts (direct-answer box, flight/access tables) · B3 blog/luxury-villa-caribbean-comparison
(16-22 group table, four families) · B4 compare/cap-cana-villa-vs-st-regis (per-person 12/16/20) · B5
blog/cap-cana-vs-punta-cana (where to stay in each) · B7 occasions/birthday (12-18 friends) · B8 occasions/family and
occasions/reunion (3-4 families) · B9 compare/cap-cana-all-inclusive-vs-villa (meal billing, all-in per person) · B10
blog/luxury-villa-vs-airbnb (2026 Airbnb fees, direct booking) · B11 compare/cap-cana-villa-vs-hotel (per-person 12-22 x
season) · B12 compare/punta-espada-vs-teeth-of-the-dog and blog/cap-cana-casa-de-campo-golf-base (where to base) · B13
blog/cap-cana-weather-by-month (monthly climate + rate table) · B14 blog/las-iguanas-golf-course-cap-cana (dated status
box + FAQ) · B15 blog/things-to-do-villa-espada-non-golf-family (list answer at top) · E compare/cap-cana-group-villa
(UK section) · E villa-de-lujo-cap-cana (Spanish golf-group section).
B6 (where-to-stay-punta-espada) is off-site work (D4). B16 is covered by the new A7 page, not by undoing the /faq 301.

Also fixed pre-existing errors on those pages: unbound GolfWeek #1 claims (added "for eight consecutive years"), old
food-billing wording (-> "at cost plus a 15% service charge, with no restaurant markup"), $230 -> $232 per person at 22.

## Audit
- Every new/refreshed page: all JSON-LD parses; exactly one FAQPage; visible FAQ matches schema on new pages.
- checkVillaFactsByField over full page text: clean except known false positives — competitor bedroom counts/prices on
  best-villas; "pet-friendly" in a related-story title (the no-pets post); "private beach clubs" describing Cap Cana;
  Golf Magazine #1 claims about Teeth of the Dog (pre-existing, unverified — consider sourcing or removing).
- Member-guest dollar figures: none published site-wide (only public $395-$550 green fees). videos/punta-espada-member-
  guest-rate.html still contains $135 but is 301'd to /golf and not in the sitemap.

## golfvilla.com (C)
Best-time and groups/buddies pages already exist. Queued priority-1 topic in golfvilla blog_topics
(0f7007c7, "The Best Golf Courses in Punta Cana, Ranked (2026-27)") with ranking/fee rules. golfvilla-blog-agent
facts.ts has NOT been checked for member-guest dollar figures — check before its next draft.

## Still NEEDS ROB
1. A6 travel-advisor page: commission policy (facts.ts says direct only, no third-party commission).
2. Tipping: A7 cites published guidance and says "ask how gratuities are handled". Give the villa's actual policy.
3. HANDOVER 13 D-items: agency listings (D2), rmoceanfrontrentals 21 vs 22 (D3), Punta Espada accommodation page (D4),
   review platform (D5), press corrections (D1).
4. Bing Webmaster account (above).

## Next
Wait for Google to index (1-2 weeks), then re-run the probe:
powershell -ExecutionPolicy Bypass -File "C:\Users\rbend\Desktop\Claude Projects\espadavilla-blog-agent\run-aeo-probe.ps1"
Generator scripts used this session live only in the session VM (not saved); the pattern is: static post template copied
from blog/sargassum-cap-cana.html; refreshes inserted before the page's CTA box / FAQ heading.
