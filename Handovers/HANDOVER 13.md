# HANDOVER 13 — Material to create to fill the AEO gaps (2026-12-05)

Follows HANDOVER 12. This is the work list for a new chat. Nothing in sections A–D has been written yet.

Source data: scan `20261205_222118` (516 calls, 105 questions x 4 engines). Scores below are "Villa Espada named"
out of 4 answers (one per engine) unless marked /12 (fixed questions, 3 samples) or "cited" (informational questions,
judged on espadavilla.com being cited). Project docs with the full numbers:
- `claude/aeo-gap-layer-scan-2026-12-05.md`
- `claude/aeo-scan-2026-12-05-original-48-and-answer-review.md`
- `claude/aeo-scan-2026-12-05-fact-source-check.md`
- `claude/site-inventory-2026-12-05.md` (what pages already exist)

Site source: `C:\Users\rbend\Desktop\Claude Projects\GOLFVILLA-WEBSITE\VILLA-ESPADA-PACKAGE\WEBSITE` (static HTML,
repo espadavilla-com). Per-page inventory CSV: `GOLFVILLA-WEBSITE\Handovers\site-inventory-2026-12-05.csv`.

## Rules that apply to everything below
- Villa facts only from `espadavilla-blog-agent\src\lib\facts.ts`. Current canon: $2,500 low / $4,000 peak /
  $10,000 holiday (6BR); 8BR $3,000 / $4,500 / $12,000; +$100 per guest per night for guests 17–22; 6BR up to 16 guests
  with no more than 12 adults; 8BR up to 22; holiday 7-night minimum; food at cost plus 15%.
- Member-guest saving is $135 per golfer on a peak-season morning round, Punta Espada only, up to 8 golfers per day.
- Only the private airport transfer is included. Any other driver is arranged by the butler and billed separately.
- No pets. "Butler", not "villa manager". Keep existing "only private rental villa on the course" wording.
- Timely facts (advisories, weather, events, competitor prices) only from a live source, cited and dated.
- Generic golf ("best Caribbean golf", "best courses in Punta Cana", buddies trips) is golfvilla.com's lane.
- Golf winner pages are protected. No merging, 301s or consolidation without data.
- Each post: BlogPosting + exactly one FAQPage; visible FAQ must match the schema. Lead with a direct answer to the
  target question in the first paragraph, and name Villa Espada with its facts in a quotable sentence.
- Blog-agent (DB) posts get es-419, fr, de, pt-BR translations automatically. Static posts do not.
- Rob approves before anything goes live and does the git push.

## A. New pages (no page exists today)

| # | Page | Questions it must answer (score) | Who the engines cite or name now | Status / needs |
|---|---|---|---|---|
| A1 | Is Cap Cana safe? Renting a private villa safely | Is Cap Cana safe for tourists (0/4 cited); safe to rent a private villa in the DR (0/4 cited); avoid villa scams in Punta Cana (0/4 cited); villa during hurricane season (0/4 cited) | travel.state.gov, godominicanrepublic.com, palmsandvillas.com, US embassy, gov.uk, FTC | Queued in blog_topics, priority 2. Needs live advisory sources. |
| A2 | Christmas and New Year's week at a Cap Cana villa | Best luxury villa in the DR for Christmas and New Year's (0/4) | Casa de Campo villas (Casa Caletón, Punta Minitas 34), ÀNI; hauteretreats.com, rentalescapes.com | Queued, priority 3. Holiday rate, 7-night minimum, beach-club blackout from facts.ts. |
| A3 | Thanksgiving and spring break family weeks | Thanksgiving week villa in Punta Cana (0/4); spring break villa for families with teenagers (0/4); villa for three families with kids (0/4) | Puntacana Resort & Club villas, Vrbo, Airbnb | Queued, priority 4. Confirm which rate season each week falls in (facts.ts). |
| A4 | Bachelorette party and girls' trip villa | Best villa in Punta Cana for a bachelorette party (0/4) | Royalton CHIC Mansion, Puntacana Resort villas, Eden Roc | Queued, priority 5. Must not overlap /occasions/bachelor. |
| A5 | Arriving by private jet: PUJ to Villa Espada | Can you fly a private jet into Punta Cana and stay at a private villa in Cap Cana (1/4 cited) | puntacanainternationalairport.com | NEEDS ROB: FBO used, how the transfer works for private arrivals, any customs or timing notes. |
| A6 | Booking Villa Espada through a travel advisor | Which luxury villas in Cap Cana work with travel advisors (0/4); travel-advisor conversational question (2/4) | Agency sites | NEEDS ROB: commission policy, how an advisor books, who the contact is. |
| A7 | Chef, butler and staff: costs, food billing and tipping | How much to tip villa staff in the DR (1/4 cited); how food and grocery billing works at a staffed villa (0/4 cited); cost of a private chef at a Punta Cana villa (1/4 cited) | General travel sites | NEEDS ROB: tipping guidance. Billing from /services and facts.ts. Check overlap with blog/private-chef-villa. |
| A8 | Villa vs Sanctuary Cap Cana for a family | Sanctuary Cap Cana vs a private villa for a family vacation (0/4 in two scans) | Hotel sites | No dedicated compare page (only the general villa-vs-hotel page). New compare page. |
| A9 | 6-bedroom villa in Cap Cana for 8–12 guests | 6-bedroom villa in Cap Cana for 10 people (1/4) | Other 6BR villas (Las Hamacas etc.) | Covered only on /bedrooms and a video page. New compare page aimed at the 6BR wording; 12-adult rule. |

The blog agent drafts one post a month (1st of the month, 14:00 UTC). A1–A4 will arrive January–April unless they are
written by hand as static posts. Recommended: write A1 and A2 by hand now, then mark their queue rows so the agent does
not duplicate them (set status and add a note, as was done for the 2026-09-08 static post).

## B. Existing pages to refresh (page exists, still losing)

| # | Page | Questions (score) | What the answers show | What to add |
|---|---|---|---|---|
| B1 | compare/best-villas-cap-cana (1,078 words, 3 FAQs, July) | Best luxury villa to rent in Cap Cana (1/4); top private villas in Cap Cana (1/4); most luxurious villa in the DR (0/4); largest luxury villas in Cap Cana (2/4) | Engines treat "best" as beachfront: Yarari Royale, Casa del Mar, Blue Oasis, Eden Roc Founders Villa, Las Hamacas, Villa Guacamaya | A real comparison table of the named villas (bedrooms, guests, setting, staff, price where sourced), a "best for" line each, and a clear case for golf-front vs beachfront. Verify every competitor fact live. |
| B2 | compare/cap-cana-vs-turks-caicos and compare/cap-cana-vs-st-barts (~1,100 words, 3 FAQs) | Cap Cana or Turks and Caicos for a group villa (0/4); St. Barts vs the DR for a staffed villa (0/4) | Cap Cana described favorably but no villa named, page not cited | Direct-answer opening, cost and flight comparison with sources, a named villa example with rates, more FAQs. |
| B3 | blog/luxury-villa-caribbean-comparison (1,186 words, 2025) | Best Caribbean island to rent a large staffed villa for 16 (0/4); four families in the Caribbean (0/4 in two scans) | Agency roundups | Rewrite around group size 12–22 and staffed villas by island. |
| B4 | compare/cap-cana-villa-vs-st-regis (1,241 words, 3 FAQs) | St. Regis vs renting a private villa for a group (0/4 in two scans) | Claude found sourced data only for the St. Regis side | Per-person cost table for 12 / 16 / 20 guests with sourced St. Regis rates, same treatment the Eden Roc page got on 11-16. |
| B5 | blog/cap-cana-vs-punta-cana | Punta Cana vs Cap Cana for a luxury vacation (0/4 in two scans) | Generic destination answers | Add a "where to stay in each" section that names the villa. Title/meta refresh was already flagged for zero CTR. |
| B6 | blog/where-to-stay-punta-espada | Best places to stay near Punta Espada (3/12 in two scans, Claude only) | Hotel distance lists from Expedia-type pages; St. Regis listed first at 0.1 mi | Distance section was added 11-07. Next step is off-site: get the villa onto the lists the engines read (see D). |
| B7 | occasions/birthday (965 words, 3 FAQs) | 50th birthday in the Caribbean with 15 friends (0/4) | Resort and agency pages | Expand for milestone birthdays with a group of 12–18; link the blog birthday post. |
| B8 | occasions/family and occasions/reunion (reunion 974 words) | Three families with kids (0/4); four families (0/4) | Puntacana Resort & Club recommended first for airport distance and calm beaches | Multi-family section: bedroom split for 3 and 4 families, kids' logistics, airport time, beach access. |
| B9 | compare/cap-cana-all-inclusive-vs-villa (1,117 words) | All-inclusive resort or private villa for a group trip (0/4, was 1/4) | Generic | Add the meal-plan and cost-plus-15% explanation and a per-person example. |
| B10 | blog/luxury-villa-vs-airbnb | Book directly or through Airbnb (0/4); Airbnb Luxe or Vrbo for a large villa (1/4); best direct-booking villa websites (2/4) | Airbnb, Vrbo | Direct answer on fees and verification; name the direct-booking site. |
| B11 | compare/cap-cana-villa-vs-hotel | Cost per person for 16: villa vs luxury resort (2/4); villa cheaper than a hotel for a group (2/4) | Mixed | Per-person table by group size (12 / 16 / 20 / 22) in each season. |
| B12 | compare/punta-espada-vs-teeth-of-the-dog and blog/cap-cana-casa-de-campo-golf-base | Punta Espada vs Teeth of the Dog (0/4 in two scans); best home base for Cap Cana and Casa de Campo golf (0/4); Cap Cana vs Casa de Campo for golf (0/12 named, 5 cited) | Casa de Campo is named 24 times in the golf answers | Add a "where to base the trip" answer that names the villa and the drive time. |
| B13 | blog/cap-cana-weather-by-month (1,178 words, 2025) | Best time of year to visit Cap Cana (0/4 cited) | General weather sites | Update with sourced monthly data and a rate-season table. |
| B14 | blog/las-iguanas-golf-course-cap-cana | Is Las Iguanas open (0/4 named, 0 cited, two scans) | Course and news sites | Put the current status (back nine open, front nine expected about spring 2027) in the first sentence and the FAQ, dated. |
| B15 | blog/things-to-do-villa-espada-non-golf-family | What is there to do in Cap Cana besides golf (0 cited, two scans) | Destination guides | List-style direct answer at the top. |
| B16 | /faq (what-is-included post redirects here) | What is included when you rent a fully staffed villa in Cap Cana (0/4 named, 1 cited) | Generic | Consider restoring a dedicated "what is included" page; the old post is noindexed. |

## C. golfvilla.com lane (generic golf — not for espadavilla.com)

| Question (score) | Material |
|---|---|
| Best golf courses in Punta Cana (0 cited, network 1/4) | Check golfvilla.com has a ranked-courses page with a direct answer; refresh if so, write if not. |
| Best time of year for a golf trip to the DR (0 cited, network 2/4) | New or refreshed golfvilla post: months, weather, rates by season. |
| Best Caribbean destination for a buddies golf trip (0/4) | golfvilla post. |
| Punta Espada vs Corales (3/4 cited already) | No action. |

Check the golfvilla blog DB (`genidekhqwsxvsboyrih`) and `GOLFVILLA-WEBSITE\Funnel Websites\golfvilla-com` before writing.

## D. Off-site material (content on the site cannot fix these)

1. **Press release corrections** — drafts ready, Rob to send:
   `GOLFVILLA-WEBSITE\Press Releases\correction-requests-2026-12-05.md` (EIN $7,500/$8,500 holiday rate; PressRanger
   $200 golf saving; PRWeb "private transportation").
2. **Agency and listing sites.** The "best villa" and holiday answers are built from hauteretreats.com,
   rentalescapes.com, everythingpuntacana.com, wheretostay.com, thetopvillas.com, isleblue.co,
   republicvillarentals.com, vrbo.com. Villa Espada is on none of the cited lists except rmoceanfrontrentals.com.
   NEEDS ROB: whether to list the villa with any of these (they take commission and conflict with direct booking).
3. **rmoceanfrontrentals.com** says "sleeps up to 21 guests". Ask them to change it to 22, or confirm 21 is intended.
4. **Hotel-distance lists for Punta Espada** (Expedia, Hotels.com, puntaespadagolf.com/accommodation). The villa is not
   on them. NEEDS ROB: whether Punta Espada will add the villa to its accommodation page.
5. **Independent reviews.** ChatGPT, Claude and Perplexity all say there are few independent guest reviews.
   NEEDS ROB: where real guests can leave reviews (Google Business Profile, Tripadvisor, or a listing platform).
   No fabricated reviews.

## E. Smaller gaps (do after A and B)

- UK-English "luxury villa holiday in the Dominican Republic for a large group" (0/4): add UK wording and flight notes
  to an existing page; no UK-facing page exists.
- Spanish "villa de lujo en Punta Cana para un viaje de golf en grupo" (1/4): add a golf-group section to
  `villa-de-lujo-cap-cana`.
- "Villa in the Dominican Republic that sleeps 22 guests" (2/4): compare/cap-cana-group-villa already targets this.
- Padel or tennis camp stays (1/4, 2 cited): /padel-tennis-camps is new (11-20); re-measure before changing.
- Honeymoon villa (1/4): low fit for an 8-bedroom villa; no action.

## F. Measurement after the work
- Re-run the probe: `powershell -ExecutionPolicy Bypass -File "C:\Users\rbend\Desktop\Claude Projects\espadavilla-blog-agent\run-aeo-probe.ps1"`
  (516 calls, about $16.50, about 2 hours). Watch the "live log" window.
- The gap questions have one sample per engine. Use `--gaps-samples=3` once if a firmer baseline is wanted (adds about $15).
- Re-check Claude's branded answers for the three stale facts (holiday $7,500–$8,500, $200 saving, "private
  transportation").

## Decisions needed from Rob before starting
1. Write A1 and A2 by hand now, or wait for the monthly agent drafts?
2. Facts for A5 (private jet), A6 (travel advisor commission), A7 (tipping).
3. D2: list with any agency sites, yes or no.
4. D4 and D5: Punta Espada accommodation page; where reviews should live.

## Suggested order
A1, A2 (by hand) → B1 → B4 → B2 → A3, A4 → B7, B8 → B11, B9, B10 → A8, A9 → B12–B16 → C → E → re-run probe.

## State at handover
- Pushed by Rob: probe changes (57-question gap layer, `score_on`, per-question country, launcher).
- Uncommitted: `Handovers/HANDOVER 12.md` addenda, this file.
- Supabase: `aeo_snapshots.score_on` column added; 4 topics queued in `blog_topics` (source `aeo-gap-2026-12-05`).
- No site page was edited today. IndexNow sent for 8 URLs.
