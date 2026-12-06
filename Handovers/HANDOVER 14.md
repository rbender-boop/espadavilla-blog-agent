# HANDOVER 14 — A1 and A2 written as static posts; facts.ts synced (2026-12-05)

Follows HANDOVER 13. Rob decision 1 taken as "write A1 and A2 by hand now".

## Done
1. **A1 /blog/is-cap-cana-safe** (static, ~1,770 words). Targets: Is Cap Cana safe; safe to rent a villa in the DR;
   avoid villa scams in Punta Cana; villa during hurricane season. Sources (checked 2026-12-05): State Dept Level 2
   (crime, reissued 2025-06-12), OSAC Jan 2026 report, Canada, UK FCDO, FTC rental-scam pages, NOAA season dates,
   novalproperties.com for Cap Cana 24-hour security. Category: travel-tips.
2. **A2 /blog/cap-cana-villa-christmas-new-years** (static, ~1,440 words). Holiday rate $10,000 6BR / $12,000 8BR,
   7-night minimum, upcharge math for 20 and 22 guests, Eden Roc blackout, owner-paid 18% rental tax on direct
   bookings, Nochebuena / Reyes sourced. Category: seasonal.
3. Both: BlogPosting + exactly one FAQPage (5 Qs, visible FAQ matches schema), passed `checkVillaFactsByField`.
   No hreflang (static, no translations). Added to blog/index.html, blog/category/{travel-tips,seasonal}.html
   (card + ItemList), sitemap.xml, llms.txt "Latest Guides".
4. blog_topics rows 38ea5f22 (A1) and fa794c9d (A2) set to `published` with a STATIC note so the agent won't redraft.
5. **facts.ts synced with CANONICAL-FACTS.md** (it was behind):
   - Member-guest dollar figures removed from the prompt block (owner 2026-12-02 publication rule; Punta Espada objected).
   - New guard: flags $395 / $415 / $135 / $4,320 / $2,160 in member-guest context (public summer PM $395 still allowed).
   - Guard messages no longer tell the drafter to "use $135".
   - "private transportation + airport transfers" -> private airport transfer only (11-16 rule).
   - Rental tax: "No 18% tax — not applicable" replaced by "18% rental tax is paid by the owner when you book direct".
   - tsc passes. verify-offline has 1 failing check that also fails on unmodified main (pre-existing, not investigated).
   - Needs a Vercel deploy of the agent after push for the Jan 1 draft to use it.

## Addendum (same evening, after Rob asked about length and holiday events)
- A2 expanded to ~2,050 words: new "Holiday events in Cap Cana (2026 edition)" section (Christmas Boat Parade Dec 4 at the
  Fishing Lodge, entry tied to owner/resident card; St. Regis festive programme incl. Christmas Eve at Cassava and NINA and
  NYE; NYE at Eden Roc), a sample 7-night Christmas week table, a 6th FAQ on holiday events, 7 new sources.
  Re-passed the fact guard. Events recorded in CANONICAL-FACTS.md (Recurring Events section) with re-check note.
- Site comparison: the 25 static blog/compare/occasions pages with a <main> block have a median of ~2,470 words of page
  text (incl. TOC, FAQ, sources); A1 is ~2,130 and A2 now ~2,460 on the same measure.
- CANONICAL-FACTS.md lives in GOLFVILLA-WEBSITE, which is not a git repo; nothing to push for it.

## Conflict for Rob
HANDOVER 13 lists "$135 per golfer" as a rule. CANONICAL-FACTS.md (2026-12-02) bans publishing it. Followed the
canonical rule. If $135 is OK again, say so and update CANONICAL-FACTS.md.

## Noticed, not changed
- blog/cap-cana-december.html: "eight-bedroom private villa" without the 6BR option; "books six to nine months in
  advance" (not in canon).
- blog/sargassum-cap-cana.html: "open Atlantic-facing beaches" wording.
- /faq "Cap Cana is one of the safest destinations in the Caribbean" is unsourced.
- golfvilla.com and funnel sites still not swept for member-guest dollar figures (per CANONICAL note).

## Still open from HANDOVER 13
Decisions 2–4 (A5 private jet, A6 advisor commission, A7 tipping; D2 agency listings; D4/D5). Next in order: B1, B4, B2.

## Push (Rob)
Website: cd "C:\Users\rbend\Desktop\Claude Projects\GOLFVILLA-WEBSITE\VILLA-ESPADA-PACKAGE\WEBSITE"; git add blog/is-cap-cana-safe.html blog/cap-cana-villa-christmas-new-years.html blog/index.html blog/category/travel-tips.html blog/category/seasonal.html sitemap.xml llms.txt; git commit -m "Blog: is Cap Cana safe + Christmas/New Year's villa week (AEO gap A1, A2)"; git push
Agent: cd "C:\Users\rbend\Desktop\Claude Projects\espadavilla-blog-agent"; git add src/lib/facts.ts "Handovers/HANDOVER 14.md"; git commit -m "facts.ts: drop member-guest dollar figures, airport-transfer-only, owner-paid rental tax; HANDOVER 14"; git push; npx --no-install vercel --prod --yes --scope robert-benders-projects
After deploy: IndexNow for the two new URLs.
