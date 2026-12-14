# HANDOVER 10 — Perplexity citation drop investigated, GSC indexing requests done (2026-11-12)

Follows HANDOVER 9.

## Perplexity drop — findings (no site fix made; no site-side cause found)
Scans compared: 20261025_152201 / 20261031_202545 / 20261112_172118 (unbranded, sonar-reasoning-pro).
- espadavilla.com citations 109 → 43 → 32. Drop is spread across almost every page and every prompt, not one page.
  Biggest losers: homepage 18→6→6, /compare/best-villas-cap-cana 6→0→0, /files/villa-espada-summary.pdf 6→0→0,
  /compare/luxury-villa-cap-cana-with-staff 4→0→0, /amenities 4→1→0, /occasions 4→1→0, /contact 3→3→0,
  6 /seo/* pages 11→3→0, several blog posts 2–3→0.
  Biggest prompt loss: "Is there a villa you can rent right on the Punta Espada golf course?" 26 → 11 → 4.
- Other direct/official Cap Cana sites fell over the same scans: capcana.com 36→19→1, edenroccapcana.com 57→31→10,
  golfvilla.com 30→4→3, republicvillarentals.com 32→3→0, puntaespadagolf.com 17→9→8.
  Gainers: everythingpuntacana.com 74→112→127, marriott.com + homes-and-villas 30→32→74, isleblue.co 2→20→31,
  villascaribbean.com 5→18→25, tripadvisor 8→9→17. Looks like a Perplexity retrieval shift toward aggregators.
- Oct 29 sweep checked (espadavilla-com commits fe337a52, 369a2427..ba11510e): 6 blog re-renders + the 2027 rate change.
  Re-renders only minified the JSON-LD and tweaked meta descriptions; BlogPosting/FAQPage/6 Questions all still present.
  None of the pages that lost the most citations were touched. No other commits between Oct 25 11:00 and Oct 29 13:17.
  The Oct 31 sitewide commit f4756515 landed 24 min before the Oct 31 scan — too late to explain it.
- Live checks with a PerplexityBot user agent: all dropped pages return 200, index/follow, self-canonical; PDF 200.
  robots.txt allows PerplexityBot. /seo/* pages are noindex — since 2026-04-01 (de579d2b), not new.
- Not checked: Vercel firewall / bot protection (the Vercel MCP call was not approved this session). Worth one look,
  since espadavilla and golfvilla both dropped — but capcana.com and Eden Roc (not on Vercel) dropped too.
- Conclusion: I don't know the cause. Evidence points to Perplexity, not the site. Nothing to fix on-site from this data.
  Re-check on the next scan.

## GSC Request Indexing — DONE (Work Laptop Chrome, all "Indexing requested")
/rates, /compare/cap-cana-villa-vs-eden-roc-hotel, /blog/where-to-stay-punta-espada,
/blog/punta-espada-golf-shuttle-playing-from-villa-espada, /blog/cap-cana-casa-de-campo-golf-base.
All five were already "URL is on Google".

## Still open (from HANDOVER 9)
1. Re-voice 2 YouTube videos (KU-_3A8cGUo; whats-included-villa-espada).
2. KU-_3A8cGUo description in YouTube Studio.
3. Stray file espadavilla-blog-agent\translation-check.ts — safe to delete.
4. Optional: check Vercel firewall config for espadavilla-com / golfvilla-com (bot challenge rules).

## Follow-up (same day) — "do everything you can"
- Vercel firewall: espadavilla-com has NO custom firewall config (API: "config not found") and no attack-mode data. No bot blocking. Ruled out.
- Press releases cited by Perplexity all link to espadavilla.com: EIN Presswire (/, /golf, /rates), Yahoo x2 + Business Insider (/),
  Yahoo member-guest release via pr.report/ptpv -> https://www.espadavilla.com/ (200). AP News blocked the check (403).
- puntaespadavilla.com (cited in 9/9 samples of the Punta Espada prompt) had many canonical-fact errors. FIXED LOCALLY, NOT PUSHED:
  repo GOLFVILLA-WEBSITE\Funnel Websites\puntaespadavilla-com, 28 files, 315 lines.
  - "8-bedroom"/"8 bedrooms" only -> "6- or 8-bedroom"; 10 / 9.5 baths -> 9 full + 2 half; 10,000 sq ft -> 15,000+
  - Rates sentence (,500 peak) -> 6BR ,500/,000/,000, 8BR ,000/,500/,000, + for guests 17-22
  - "private chef for all meals" -> chef with groceries at cost plus a 15% service charge, with no restaurant markup
  - rack rate "-" -> public peak AM  vs member-guest  +  caddie =  less; 8 golfers x 4 rounds ~ ,320
  - bare "Caribbean's #1" -> bound to GolfWeek, eight consecutive years; Golf Digest "Top 100 outside US" -> World Top 100 (#57, 2026-27)
  - "member rates" -> "member-guest discounted rate"; Las Iguanas = regular rates
  - "steps from the terrace/the Caribbean Sea" -> 5 min by cart / ocean views; "play 36"/"36 Nicklaus holes" removed
  - Teeth of the Dog "about an hour" -> about 90 minutes; "top ten in the world" -> #50 Golf Digest 2026-27
  - main-site links .html -> clean URLs (skips a 308 hop)
  JSON-LD: 26 blocks, all parse. Not changed: nav labels "Member Rates", "nine/eight ocean holes" (no canonical count).
- GA4 perplexity.ai referral check: NOT DONE — Chrome permission prompt for analytics.google.com timed out.
- GA4 check DONE (property p530917872, espadavilla.com, Traffic acquisition by session source, Sep 1 - Nov 11 2026):
  perplexity = 0 sessions for the whole period, including weeks when Perplexity cited the site 109 times.
  chatgpt.com = 166 sessions (62% engagement). Total 44,151 sessions (meta 26,569, google 9,170, direct 4,102).
  So the citation drop has not cost any measurable visits. Unknown whether Perplexity clicks arrive as (direct) with no referrer.

## Feeder-site fact sweep (item 7) — FIXED LOCALLY, AWAITING ROB'S PUSH
Repos under GOLFVILLA-WEBSITE\Funnel Websites\: caribbeangolfcourse-com (127 files), golfcapcana-com (104), golflasiguanas-com (92),
golfvilla-com (285, static pages only — blog/ and language folders NOT touched, they are DB-rendered), lasiguanasgolfvilla-com,
lasiguanasgolfvillas-com, lasiguanasvilla-com, lasiguanasvillas-com, teethofthedogvilla-com, villasincapcana-com (7 each).
Scripts: %TEMP%\feeder_fix.py, feeder_fix2.py, feeder_fix3.py (scan: feeder_scan.py). JSON-LD: 1,216 blocks network-wide, 0 broken.
Fixed: 8-bedroom-only -> 6 or 8; 10 / 9.5 baths -> 9 full + 2 half; 10,000 -> 15,000+ sq ft; "chef for all meals" -> + groceries at cost + 15%;
"food at cost, no markup" -> + 15% service charge; member rates / member tee times -> member-guest discounted rate (Punta Espada only;
Las Iguanas regular rates — teethofthedogvilla facts page had said member rate at BOTH courses); Punta Espada green fees -400 -> -
public peak,  villa; bare "Caribbean's #1" -> bound to GolfWeek eight years; Teeth of the Dog "#1 in the Caribbean" / "Top 10 outside US"
-> #50 Golf Digest World's 100 Greatest 2026-27, "about an hour" -> about 90 minutes; "steps from the tee/both courses" -> 5 min by cart;
Las Iguanas "36 Nicklaus holes" and "holes 12, 13, 14" removed; golfvilla "#1 ranked golf villa on earth" -> only private rental estate in Cap Cana
with a direct fairway address; main-site .html links -> clean URLs.
Left alone: caribbeangolfcourse generic "Typical Green Fees" by month (Caribbean-wide, not Punta Espada); other villas (Casa Koko etc.);
nav labels "Member Rates"; meta keywords.
STILL OPEN: golfvilla-com BLOG posts (DB-rendered) still have some of the same errors — e.g. cap-cana-luxury-villa-rentals "holes 12, 13, and 14",
punta-cana-golf-villas "three minutes to the first tee", best-caribbean-golf-destinations-for-groups "8 en-suite bedrooms". Fix in the golfvilla
DB (edited_content) + scripts/rerender-local.ts, diff-live-vs-db first.

## PUSHED 2026-11-12 (Claude, on Rob's go): all 10 feeder repos committed + pushed (caribbeangolfcourse c48d3d9, golfcapcana f53afe7,
golflasiguanas ddfe81e, golfvilla 093fcfc, lasiguanasgolfvilla 92b43b0, lasiguanasgolfvillas eacf46a, lasiguanasvilla 46a031b,
lasiguanasvillas 3a821d4, teethofthedogvilla b5d00d3, villasincapcana a96522c). Live check: golfcapcana + villasincapcana show new text.
lasiguanasvilla.com and teethofthedogvilla.com 308-redirect every page to espadavilla.com (content not served; edits harmless).

## !!! URGENT: golfvilla.com IS NOT SERVING THE VERCEL SITE
- DNS (GoDaddy nameservers ns77/78.domaincontrol.com): golfvilla.com A -> 76.223.105.230 + 13.248.243.5 (GoDaddy Website Builder);
  www.golfvilla.com CNAME -> golfvilla.com, and www has NO valid SSL cert (SEC_E_WRONG_PRINCIPAL).
- golfvilla.com currently shows a GoDaddy Airo/Website Builder page "Villa Fairway 5 Punta Espada Cap Cana" (address = Cayuco 5),
  "Get 10% off your first purchase", generic placeholder text. Every blog/page URL returns 404.
- Vercel get_domain_config(golfvilla.com, project golfvilla-com): misconfigured=true. Vercel wants A @ 216.150.1.1 / 216.150.16.1
  (or 76.76.21.21) and CNAME www -> bac07d15d6cc55cf.vercel-dns-016.com (or cname.vercel-dns.com).
- When it changed: unknown. Perplexity golfvilla.com citations fell 30 -> 4 -> 3 across Oct 25 / Oct 31 / Nov 12 scans, consistent with
  but not proof of a late-October change. Claude still cited golfvilla.com 35x on Nov 12 (likely cached index).
- Fix (Rob, GoDaddy): unpublish/disconnect the Website Builder site on golfvilla.com, then set the A and www CNAME records above.

## golfvilla.com DNS — FIXED by Rob, verified 2026-11-12
- GoDaddy authoritative (ns77) + Google 8.8.8.8 + Cloudflare 1.1.1.1: golfvilla.com A 216.150.1.1; www CNAME bac07d15d6cc55cf.vercel-dns-016.com.
- Vercel get_domain_config: golfvilla.com misconfigured=false (A), www misconfigured=false (CNAME).
- Pinned to Vercel IPs: apex 308 -> https://www.golfvilla.com/, /, /best-golf-villa, /blog/punta-cana-golf-villas, /sitemap.xml, /robots.txt all 200,
  valid cert, canonical correct, today's pushed text is live.
- Rob's laptop router DNS (10.168.168.1) still returns the old GoDaddy IPs (cached, old TTL up to 1h) — local only, clears on its own.
- TODO: GSC Request Indexing for golfvilla.com key pages once propagation is done; confirm the GoDaddy Website Builder site is unpublished.
- GoDaddy check (Work Laptop Chrome, 2026-11-12): golfvilla.com venture shows 'External Website - CONNECTED golfvilla.com' (= the Vercel site),
  no Website Builder site attached. The 'Villa Fairway 5 Punta Espada Cap Cana' Website Builder site (venture e5a45991..., free plan) has
  NO domains connected; it still exists at villafairway5puntaespadacapcan.godaddysites.com. Nothing unpublished, nothing purchased.
- golfvilla.com venture popped a 'Your subscriptions have expired. Renew today' checkout for $107.88 (PayPal) - closed without buying.
  Which subscription it is was not checked. Rob to decide.
- Rob asked to delete the GoDaddy 'Villa Fairway 5 Punta Espada Cap Cana' Coming Soon site (venture e5a45991-76d7-4cec-bd36-9624fbd52941,
  last published 2026-11-12). NOT DONE: no unpublish/delete control exists in the Airo coming-soon editor, the venture dashboard, or
  Renewals/Subscriptions (free product isn't listed there); the full-editor URL redirects back to the dashboard/upsell. Needs GoDaddy support.
  Site still live at villafairway5puntaespadacapcan.godaddysites.com with canonical -> golfvilla.com.
- The golfvilla 'subscriptions have expired' prompt = Microsoft 365 Email Essentials Free Trial for rob@golfvilla.com, expired 2026-11-08
  (per Renewals page). golfvilla.com Full Domain Protection renews 2027-03-07.

## Session wrap (2026-11-12, late)
DONE:
- Stray espadavilla-blog-agent\translation-check.ts removed (untracked, unreferenced; backup %TEMP%\translation-check.ts.bak-2026-11-12).
- golfvilla blog DB (genidekhqwsxvsboyrih), published rows, direct UPDATE on Rob's go:
  edited_content + faq of best-caribbean-golf-destinations-for-groups, best-time-golf-trip-cap-cana, corporate-golf-retreat-caribbean-villas-vs-hotels,
  where-can-i-rent-a-villa-with-direct-access-to-a-golf-course ('8 en-suite bedrooms' -> '6 or 8 en-suite bedrooms (guest's choice)'; 'member pricing'
  -> member-guest discounted rate; bare #1 bound to GolfWeek eight years).
  body_markdown edited ONLY where edited_content is empty/null (renderer falls back to it): luxury-golf-villas-dominican-republic-tourism-surge
  (8 bedrooms), punta-cana-golf-villas (three -> about five minutes to first tee; #1 bound).
  sources jsonb of cap-cana-luxury-villa-rentals: removed '(holes 12, 13, and 14)'.
  Re-rendered with scripts/rerender-local.ts, pushed golfvilla-com 1521b23. JSON-LD 1216 blocks, 0 broken. Note: blog/index.html cards re-sorted (renderer behavior).
- GSC Request Indexing (sc-domain:golfvilla.com): /, /best-golf-villa, /cap-cana-golf-villa, /blog/where-can-i-rent-a-villa-with-direct-access-to-a-golf-course.
NOT DONE:
- Windsor.ai Search Console: connect link stops at Windsor sign-in (Google SSO + reCAPTCHA) - Rob must sign in. Link (from get_connector_connect_info):
  https://onboard.windsor.ai/connect?connector=searchconsole&next=/searchconsole/authorize&user=MjE0ODE2NjY5NA.S6f61i1_77jrK45HkIobpwPJWYI
  Notes: pick the Google account with Search Console access, tick the Search Console permission, select BOTH sc-domain:espadavilla.com and golfvilla.com, Finish.
  Currently connected: google_ads (506-973-4427), googleanalytics4 (530917872). Free-plan account limit may block a 3rd - unverified.
- Refresh /compare/cap-cana-all-inclusive-vs-villa (reuse rejected draft 76215487 per-person table) - next session.
- Blog agents refresh picker: lane check + >=20-impression floor (TypeScript, both repos) - next session.
- Windsor.ai Search Console: CONNECTED (Rob, 2026-11-12). 34 properties incl. sc-domain:espadavilla.com and sc-domain:golfvilla.com.
  Test read last_28d OK: espadavilla 231 clicks / 13,127 impr; golfvilla 13 clicks / 2,938 impr. Monthly reviews can use live GSC data again.
