/**
 * Villa facts — the SINGLE SOURCE OF TRUTH for espadavilla.com blog grounding.
 *
 * Mirrors CANONICAL-FACTS.md (Villa Espada) verbatim. Per the project grounding
 * rule, villa facts (rates, config, staff, amenities, location, courses) may ONLY
 * come from here — never the model's memory and never the live site (which has
 * drifted in the past; canonical wins).
 *
 * Source of truth: CANONICAL-FACTS.md (GOLFVILLA-WEBSITE project root), mirrored
 * verbatim into this file. When CANONICAL-FACTS.md changes, update this file to
 * match and nothing else.
 * Reconciled 2026-08-16 (per HANDOVER-139, Rob-confirmed): bathrooms = 9 full +
 *   2 half (11 total, not 9.5); pools = two swimming pools (ground-level regular +
 *   rooftop INFINITY on the 2nd-level terrace) + 16-person hot tub — "infinity pool"
 *   IS correct for the rooftop, not a third pool; rates note now carries the explicit
 *   8BR tier ($3,000/$4,500/$12,000) and the 17–22 guest $100/pp/night upcharge;
 *   contact via the form at https://www.espadavilla.com/contact only — Rob's
 *   personal phone/WhatsApp is never published (removed network-wide 2026-10-18).
 */

import { findBookingExclusivity, findMemberGuestFigure } from './publication-guards';

export const CANONICAL_FACTS = {
  villa: {
    name: 'Villa Espada',
    aka: ['Villa Espada Cap Cana'],
    // Offered as EITHER a 6-bedroom OR 8-bedroom rental (guest's choice, two pricing tiers).
    // NEVER assert "8 bedrooms" as the only configuration. Always note both options unless
    // the content is explicitly and only about one named tier.
    bedroomOptions: [6, 8] as const,
    bathroomsFull: 9,
    bathroomsHalf: 2,
    bathroomsTotal: 11,
    // CAPACITY (OWNER-CONFIRMED 2026-08-29, supersedes the retired "22 in either configuration" rule):
    // the 6-bedroom configuration sleeps UP TO 16 guests; the full 8-bedroom estate sleeps UP TO 22.
    // Never claim 22 for the 6-bedroom tier. Unqualified "up to 22" is acceptable ONLY for the
    // property / 8-bedroom maximum. The 17-22 guest upcharge ($100/pp/night) exists only in the 8-bedroom estate.
    // ADULT LIMIT (OWNER 2026-11-07): 6-bedroom rate covers up to 16 guests with no more than 12 adults; 13 or more adults must book the full 8-bedroom estate.
    maxGuests: 22,
    maxGuestsByTier: { 6: 16, 8: 22 } as const,
    sqftMin: 15000, // "15,000+ sq ft"
    location: 'Fairway 5, Punta Espada Golf Course, Cap Cana, Dominican Republic',
    address: 'Cayuco, Cap Cana, Punta Cana, La Altagracia, Dominican Republic',
    coordinates: { lat: 18.46165473258522, lng: -68.41100413285815 },
    distinction: 'Only private rental estate in Cap Cana with a direct fairway address.',
    distances: 'Punta Espada clubhouse is about 5 minutes by golf cart from the villa (never "steps away", "90 seconds", "2 minutes" or "3 minutes"); the Las Iguanas clubhouse is about 2 minutes by golf cart.',
    included: [
      'private executive chef',
      'butler (also the dedicated villa manager)',
      'two maids (daily housekeeping)',
      'private airport transfer (the only transport included; for any other trip the butler arranges a trusted driver, billed separately)',
      'two complimentary 6-person golf carts (2 additional 6-person carts available to rent at $75/day per cart, up to 4 total)',
      'the Punta Espada member-guest discounted rate — a reduced green fee available only to Villa Espada renters, priced below published guest green fees, the same all year, arranged through the villa\'s butler via the villa\'s private arrangement with the course (caddie fee paid directly; up to 8 golfers per day at the discounted rate, additional golfers in the group at the course\'s regular rate; the current rate is sent with your quote; never mention member replay rates; Punta Espada ONLY — always state that it is arranged through the villa\'s butler). OWNER 2026-12-02: NEVER publish any member-guest dollar figure or saving (no per-round price, no caddie price, no saving amount, no group total, no savings table) — the club objected',
      'access to Las Iguanas, played at regular rates',
    ],
    notAllInclusive: 'NOT all-inclusive: full staff is included in the nightly rate, but food and groceries are billed at cost plus a 15% service charge, with no restaurant markup.',
    pools: 'Two swimming pools — a ground-level regular pool and an infinity pool on the second-level (rooftop) terrace — plus a 16-person hot tub/jacuzzi. (The rooftop/terrace pool is an infinity pool.)',
    beaches: 'Complimentary access to the Eden Roc Beach Club (not available Christmas, New Year, and Easter; other dates subject to availability) — ALWAYS keep the blackout caveat attached; never state unqualified/unlimited access. Food, beverages, and gratuities at the club are paid directly. Juanillo Beach is ~8 min by golf cart. El Dorado Water Park is nearby with tickets purchased separately (never "included").',
    amenities: [
      'private in-house spa, FREE for all guests to use, with two massage beds and indoor + outdoor showers',
      'a TWO-PERSON INFRARED sauna (never "steam sauna" or "four-person")',
      'a fitness room adjoining the spa, free to use, with yoga mats, an exercise bike, light free weights and a cable weight machine (never "gym", "full gym" or "Technogym" - the Technogym Fitness Center is the Rafa Nadal Tennis Center\'s, not the villa\'s)',
      'two certified in-house masseuses, available daily, $60 per hour, per person — booked through the villa as an add-on (NEVER "included"); a fraction of the $300 or more per hour typical at resort spas',
      'large smart TVs in every bedroom and every living space',
      'whole-house and outdoor Sonos sound system',
      'private putting green on the villa property; indoor game room (board and card games only); outdoor games area with outdoor ping pong, outdoor full-size pool table, cornhole, giant chess, giant Connect Four, and lawn darts; kids\' pool games and a pool basketball hoop; two hammocks',
    ],
    airport: '~20-minute private transfer from Punta Cana International Airport (PUJ).',
    policy: 'Check-in 3:00 PM / check-out 11:00 AM. No pets (dogs are NOT allowed; owner 2026-12-01). Payment by credit card or USD wire.',
    booking: 'Book directly with the owner at espadavilla.com. Owner-direct bookings carry no third-party commission. The villa is ALSO listed on Airbnb, Vrbo and through Palmera Villas (owner 2026-12-14), so NEVER write "direct only", "booked only at espadavilla.com", "the only place to book", "not on Airbnb or Vrbo" or "no platform version"; do not mention or link the other channels unless the post itself is about booking channels. All inquiries via the contact form at https://www.espadavilla.com/contact.',
  },
  rates: {
    low: { usd: 2500, label: 'low', minNights: 4 },
    peak: { usd: 4000, label: 'peak', minNights: 5 },
    holiday: { usd: 10000, usdMax: 12000, label: 'holiday', minNights: 7 },
    note: 'Every nightly rate includes full staff, two golf carts, and the Punta Espada member-guest discounted rate (exclusive to Villa Espada renters, arranged through the villa\'s butler via the villa\'s private arrangement; never state its dollar amount or saving; Punta Espada only, Las Iguanas at regular rates). Holiday/festive rates (Christmas, New Year\'s, Semana Santa) run $10,000 (6-bedroom) / $12,000 (8-bedroom) by configuration (8-bedroom tier: $3,000 low / $4,500 peak / $12,000 holiday). Rental tax (owner 2026-12-01): the 18% Dominican Republic tax on the villa rental applies, but the 18% rental tax is paid by the owner when you book direct — never write that no tax applies, and never add it to direct-booking prices. The 6-bedroom rate covers up to 16 guests with no more than 12 adults; the full 8-bedroom estate is required for 13 or more adults or for 17 to 22 guests; guests 17–22 add $100 per person, per night (8-bedroom estate only). F&B billed separately at cost + 15% service.',
  },
  golf: {
    puntaEspada:
      'Punta Espada: Jack Nicklaus Signature, par 72, opened 2006. Ranked #1 in the Caribbean and Mexico by GolfWeek for eight consecutive years; #57 on Golf Digest\'s World\'s 100 Greatest 2026-27 (always cite publication + edition; never a bare present-tense #1; never mix GolfWeek/Golf Digest lists). Hosted the PGA Champions Tour Cap Cana Championship 2008–2010 (Fred Couples won the 2010 finale). Signature hole: No. 13, a ~250-yard par-3 over the Caribbean Sea. Public 2026-27 green fees: $550 morning / $440 afternoon in peak season (Nov 1-Apr 30); $495 morning / $395 afternoon in summer (Jul 22-Oct 31).',
    lasIguanas:
      'Las Iguanas: second Nicklaus Signature course at Cap Cana. The back nine is open now, including the oceanside holes; the front nine is expected around spring 2027 (no official date announced). Designed as 18 holes with oceanside holes on the back nine and 10 inland lakes; villa guests book the open back nine through the villa at regular rates; ~2 min by golf cart to its clubhouse. NEVER state it opened as a full 18 in November 2025, that it is fully open / "brand-new," or that all 18 holes are currently playable.',
    summary: 'Two Jack Nicklaus Signature courses inside Cap Cana: Punta Espada (open) and Las Iguanas (the back nine open now, including the oceanside holes; front nine expected around spring 2027). "36 holes" is accurate only once Las Iguanas completes; phrase as "two Nicklaus courses," never "36 holes available now."',
    nearby:
      'Nearby: Corales (Tom Fazio, PGA Tour Corales Puntacana Championship), La Cana (P.B. Dye, 27 holes), Teeth of the Dog (Pete Dye, Casa de Campo, about 90 minutes west).',
  },
  entities: {
    villaEspada: 'the private rental villa, offered as EITHER a 6-bedroom OR 8-bedroom configuration (guest\'s choice), sleeping up to 16 guests as a 6-bedroom and up to 22 guests as the full 8-bedroom estate (NOT a hotel or resort)',
    puntaEspada: 'the Jack Nicklaus Signature course the villa sits on (Fairway 5)',
    lasIguanas: "Cap Cana's second Jack Nicklaus Signature course, ~2 min by golf cart to its clubhouse",
    capCana: 'the ~30,000-acre gated luxury resort community containing both courses',
    puntaCana: 'the broader region and the airport (PUJ); Cap Cana is an enclave within it',
  },
  season: 'Peak/dry golf season Dec–Apr aligns with northern US/Canada winter — the core "escape winter" window.',
} as const;

/**
 * Compact, drafter-ready grounding block. Dropped verbatim into the system
 * prompt so every villa fact the model can use is in front of it — and the
 * contract forbids any villa fact NOT in this block.
 */
export function buildFactsPromptBlock(): string {
  const f = CANONICAL_FACTS;
  return [
    '# VILLA FACTS — CANONICAL SOURCE OF TRUTH (the ONLY allowed source for villa facts)',
    `Property: ${f.villa.name} (${f.villa.aka.join(', ')}).`,
    `Config: offered as EITHER a ${f.villa.bedroomOptions[0]}-bedroom OR ${f.villa.bedroomOptions[1]}-bedroom rental (guest's choice) — NEVER state "${f.villa.bedroomOptions[1]} bedrooms" as the only option. ${f.villa.bathroomsFull} full + ${f.villa.bathroomsHalf} half bathrooms (${f.villa.bathroomsTotal} total), up to ${f.villa.maxGuestsByTier[6]} guests as a 6-bedroom and up to ${f.villa.maxGuestsByTier[8]} as the full 8-bedroom estate (never claim 22 for the 6-bedroom tier; unqualified "up to 22" only for the property/8-bedroom maximum), ${f.villa.sqftMin.toLocaleString()}+ sq ft.`,
    `Location: ${f.villa.location}. ${f.villa.distinction}`,
    `Distances: ${f.villa.distances}`,
    `Included every stay: ${f.villa.included.join('; ')}.`,
    `Important: ${f.villa.notAllInclusive}`,
    `Pools: ${f.villa.pools}`,
    `Amenities: ${f.villa.amenities.join('; ')}.`,
    `Beaches: ${f.villa.beaches}`,
    `Airport: ${f.villa.airport}`,
    `Policy: ${f.villa.policy}`,
    `Rates (USD/night): low from $${f.rates.low.usd.toLocaleString()} (min ${f.rates.low.minNights} nights); peak from $${f.rates.peak.usd.toLocaleString()} (min ${f.rates.peak.minNights}); holiday $${f.rates.holiday.usd.toLocaleString()}–$${f.rates.holiday.usdMax.toLocaleString()} (min ${f.rates.holiday.minNights}). ${f.rates.note}`,
    `Booking: ${f.villa.booking}`,
    '',
    '# GOLF FACTS (canonical)',
    `- ${f.golf.puntaEspada}`,
    `- ${f.golf.lasIguanas}`,
    `- ${f.golf.summary}`,
    `- ${f.golf.nearby}`,
    '',
    '# ENTITY DEFINITIONS (keep distinct — do not blur)',
    ...Object.entries(f.entities).map(([k, v]) => `- ${k}: ${v}`),
    '',
    `Season: ${f.season}`,
    '',
    `HARD RULE — OCCUPANCY CEILING: ${f.villa.name} sleeps a MAXIMUM of ${f.villa.maxGuests} guests (full 8-bedroom estate); the 6-bedroom configuration sleeps a maximum of ${f.villa.maxGuestsByTier[6]}. Never write "22 in either configuration", "both configurations sleep 22", or any phrasing that gives the 6-bedroom tier 22. Never state or imply a number greater than ${f.villa.maxGuests} for guests, group size, party size, catering headcount, or golf-cart capacity — e.g. do NOT write "for 24 people" or "capacity for 24 across four carts". Example group sizes must be ≤ ${f.villa.maxGuests}; when in doubt, phrase as "up to ${f.villa.maxGuests} guests".`,
    'HARD RULE: You may state a villa fact (bedrooms, baths, guests, sq ft, rates, staff, amenities, coordinates, courses) ONLY if it appears above. Never invent or "round" a villa figure. Timely/external facts (tournament dates, tourism stats, weather, sargassum, rankings as of a date) MUST come from a web_search result and be cited in `sources` — never asserted from memory.',
    '',
    '# FAQ / META / SUMMARY BINDING (HARD — added 2026-09-03)',
    '- The `faq` array (every q AND every a), `meta_title`, `meta_description`, `summary`, and `h1` are bound to the VILLA FACTS and GOLF FACTS above EXACTLY like body_markdown. The same guard scans each of these fields separately and names the field it fails in.',
    '- CANONICAL-ONLY: if a villa or golf fact is not in the blocks above, a FAQ answer OMITS it rather than filling the gap from general knowledge.',
    '- Transport: never state taxi, shuttle, Uber or ride-share fares (they go stale). The private airport transfer is included; for any extra trips, the butler arranges a trusted driver, billed separately. Never list a driver or chauffeur as included staff, and never say the villa has its own van or driver for day trips.',
    '- GolfWeek: every #1 claim reads "#1 in the Caribbean and Mexico by GolfWeek for eight consecutive years" — the binding in the SAME sentence as the claim. Never an unbound "#1", never "top-10 world-ranked" or any "top-N in the world" phrasing, never Golf Digest or Golf Magazine as the #1 source. Golf Digest appears only as "#57 on Golf Digest\'s World\'s 100 Greatest 2026-27".',
    '- Member-guest rate: always described as arranged through the villa\'s butler (the body and the FAQ must each say so at least once when they mention it); Punta Espada ONLY; Las Iguanas is played at regular rates; never "reserved for Cap Cana property owners".',
    '- Rates: only $2,500 low / $4,000 peak / $10,000 / $12,000 holiday (8-bedroom tier $3,000 / $4,500 / $12,000) plus the $100 per person, per night upcharge for guests 17–22. Never a composite or blended "nightly rate" such as $4,400. The one allowed computed total is the 8-bedroom rate plus $100 per guest above 16, with the math shown (e.g. "$4,500 plus $100 for each of the 4 guests above 16 = $4,900 for 20 guests").',
    '- Bedrooms: "6-or-8 bedroom" (or "6 or 8 bedrooms") — never "8-bedroom" alone in a FAQ answer, title, or description without the 6-bedroom option in the same field. 6-bedroom sleeps up to 16; full 8-bedroom estate up to 22 — never "22 guests in either configuration". 6-bedroom rate covers up to 16 guests with no more than 12 adults; 13 or more adults must book the full 8-bedroom estate.',
    '- Capacity beside price (HARD, owner 2026-12-14): wherever body_markdown or a FAQ answer states a Villa Espada nightly rate, the same paragraph, list, table or answer also says that the 6-bedroom rate covers up to 16 guests with no more than 12 adults, and that the full 8-bedroom estate is required for 13 or more adults or for 17 to 22 guests. Never give a price without that rule.',
    '- Booking (HARD, owner 2026-12-14): the wording is "Book directly with the owner at espadavilla.com". The villa is also listed on Airbnb, Vrbo and through Palmera Villas, so never write "direct only", "booked only at espadavilla.com", "the only place to book", "not on Airbnb or Vrbo" or "no platform version".',
    '- Member-guest rate numbers: never write a dollar amount for the member-guest rate, the caddie fee, a saving, or a group total. Up to 8 golfers per day get the discounted rate; additional golfers pay the course\'s regular rate; the caddie fee is paid directly; Punta Espada only.',
    '- Water: the Caribbean Sea — never the Atlantic. Punta Espada has 8 ocean holes (never 9).',
    '- Food: "at cost plus a 15% service charge, with no restaurant markup" — this exact phrase, in FAQ answers too.',
    '',
    '# PRESS & COVERAGE RULES (HARD)',
    '- Villa Espada distributes its OWN press releases via GlobeNewswire; news sites (AP, Yahoo Finance, Benzinga, Business Insider Markets, Apple News, local TV station sites) REPUBLISH them as wire copy. That is not editorial coverage.',
    '- Never write announcement-style posts ("Villa Espada announces...", "in the news", "press release"). Never say Villa Espada was "featured in", "covered by", or "as seen in" any outlet. Never cite audience/reach figures (e.g. 788M, 834 outlets).',
    '- If coverage is genuinely relevant, link ONCE to https://www.espadavilla.com/press and move on. Never link to GlobeNewswire or any republished copy.',
    '- Wire copy is never a source for villa facts. Villa facts come ONLY from the VILLA FACTS block above, even if hundreds of news pages say otherwise.',
  ].join('\n');
}

/* ============================================================
 * FABRICATION GUARD
 * ============================================================
 * Heuristic backstop: flags a draft that asserts a SPECIFIC villa-spec figure
 * contradicting CANONICAL_FACTS. Conservative by design — it only fires on
 * clear villa-spec contradictions (bedrooms / bathrooms / occupancy / sq ft /
 * nightly rate) so tournament prize money, tourism %, distances, etc. don't
 * trip it. A flagged draft gets risk_score=1.0 + block_reason and stays
 * 'pending' for manual review (never auto-sent).
 */

export type FactCheckVerdict = { flagged: boolean; reason: string | null };

const ALLOWED = {
  // Both bedroom tiers are legitimate (6 or 8) — never a bare "8 bedrooms" claim without
  // the 6-bedroom option also being acknowledged somewhere nearby is checked separately below.
  bedrooms: new Set<number>(CANONICAL_FACTS.villa.bedroomOptions),
  // Canonical is "9 full + 2 half baths (11 total)". Accept 11 (total) and the
  // common shorthand rounding to 9.5 (full + half-as-0.5), but NOT bare 9 or 10.
  bathrooms: new Set<number>([CANONICAL_FACTS.villa.bathroomsTotal]),  // 11 only — 9.5 dropped (owner correction 2026-08-16)
  guests: new Set<number>([CANONICAL_FACTS.villa.maxGuests]),
  // Nightly rate figures that may legitimately appear next to "night/nightly"
  // (holiday is $10,000 6BR / $12,000 8BR by configuration).
  rates: new Set<number>([
    CANONICAL_FACTS.rates.low.usd,        // 2500 (6BR low)
    CANONICAL_FACTS.rates.peak.usd,       // 4000 (6BR peak)
    CANONICAL_FACTS.rates.holiday.usd,    // 10000 (6BR holiday)
    CANONICAL_FACTS.rates.holiday.usdMax, // 12000 (8BR holiday)
    3000, // 8BR low
    4500, // 8BR peak
  ]),
  // 8-bedroom base + the $100/pp/night upcharge for guests 17–22, e.g. $4,500 + 4 × $100 = $4,900
  // for 20 guests. A correctly computed total, not a blended rate. Only accepted when the
  // surrounding text shows the guest-count / upcharge context (added 2026-12-01: the
  // things-to-do refresh was flagged for $4,900, which two published posts already state).
  upchargeTotals: new Set<number>(
    [3000, 4500, CANONICAL_FACTS.rates.holiday.usdMax].flatMap((base) => [1, 2, 3, 4, 5, 6].map((k) => base + 100 * k)),
  ),
};
const UPCHARGE_TOTAL_CTX = /\$100|above 16|over 16|more than 16|\b(?:1[7-9]|2[0-2])\s+guests|guests?\s+(?:1[7-9]|2[0-2])\b|8-bedroom|eight-bedroom|full estate/;

/** One text surface each; array values (the FAQ) are checked item-by-item. */
export type FactFieldInput = Record<string, string | string[] | null | undefined>;

/** Back-compat whole-text verdict (no field tags). Prefer checkVillaFactsByField. */
export function checkVillaFacts(text: string): FactCheckVerdict {
  const violations = collectViolations(String(text ?? ''));
  if (violations.length === 0) return { flagged: false, reason: null };
  return { flagged: true, reason: `Villa-fact contradiction vs CANONICAL-FACTS.md — ${violations.slice(0, 5).join('; ')}` };
}

/**
 * Field-aware verdict (added 2026-09-03 after golfvilla draft 8e81fb32 shipped a
 * FAQ answer with an unbound GolfWeek claim and member-rate answers missing the
 * butler binding). Each field is scanned INDEPENDENTLY so a binding satisfied in
 * the body ("eight consecutive years") can never excuse an unbound claim in a
 * FAQ answer or meta field, and every violation names the field it was found in
 * — e.g. "[faq[2]] GolfWeek #1 ... not bound". Array values (the FAQ) are checked
 * per item (tagged faq[i]); the two FIELD-LEVEL bindings (8-bedroom-alone, the
 * member-rate → butler binding) run once on the joined array so a FAQ set can
 * satisfy them anywhere within it (Rob, 2026-09-03). The butler binding is
 * enforced on body_markdown and faq only.
 */
export function checkVillaFactsByField(fields: FactFieldInput): FactCheckVerdict {
  const violations: string[] = [];
  for (const [name, value] of Object.entries(fields)) {
    if (value == null) continue;
    // Butler binding applies to body_markdown and the FAQ only (Rob, 2026-09-03);
    // meta_title/meta_description/summary/h1 are too short to carry the clause.
    const fieldOpts = { skipButler: !(name === 'body_markdown' || name === 'faq') };
    if (Array.isArray(value)) {
      value.forEach((item, i) => {
        for (const v of collectViolations(String(item ?? ''), { skipFieldLevel: true })) violations.push(`[${name}[${i}]] ${v}`);
      });
      for (const v of collectFieldLevelViolations(value.map((x) => String(x ?? '')).join('\n').toLowerCase(), fieldOpts)) violations.push(`[${name}] ${v}`);
    } else {
      for (const v of collectViolations(String(value), fieldOpts)) violations.push(`[${name}] ${v}`);
    }
  }
  if (violations.length === 0) return { flagged: false, reason: null };
  return { flagged: true, reason: `Villa-fact contradiction vs CANONICAL-FACTS.md — ${violations.slice(0, 8).join('; ')}` };
}

// A Villa Espada nightly rate: one of the six canonical figures within a few words of "night".
const VILLA_RATE_RE = /\$\s?(?:2,?500|3,?000|4,?000|4,?500|10,?000|12,?000)\b[^.\n$]{0,30}night|night(?:ly)?\b[^.\n$]{0,25}\$\s?(?:2,?500|3,?000|4,?000|4,?500|10,?000|12,?000)\b/;

// Any phrasing of the Punta Espada member-guest discounted rate (all legacy variants included).
const MEMBER_RATE_RE = /member[\s-]?(?:guest[\s-]?)?(?:discounted[\s-]?)?(?:rates?|green fees?|pricing|discount)|member[\s-]guest\b/;
const MEMBER_RATE_RE_G = new RegExp(MEMBER_RATE_RE.source, 'g');
const RANK_ONE = /(?:#\s?1(?!\d)|no\.\s?1(?!\d)|number[\s-]?one|top[\s-]?ranked)/;

/**
 * FIELD-LEVEL bindings — satisfied once anywhere in the field (body, joined FAQ,
 * summary, meta_description). Kept separate so the per-item FAQ pass does not
 * flag an answer that legitimately names only the 8-bedroom tier while a
 * sibling answer supplies the 6-bedroom option.
 */
function collectFieldLevelViolations(t: string, opts: { skipButler?: boolean } = {}): string[] {
  const out: string[] = [];
  // Capacity rule beside the price (owner 2026-12-14). skipButler is true for the short fields
  // (meta_title, meta_description, summary, h1), which cannot carry the clause.
  if (!opts.skipButler && VILLA_RATE_RE.test(t)) {
    if (!/(?:no more than|maximum of|max(?:imum)?|up to) (?:12|twelve) adults/.test(t) || !/(?:13|thirteen)(?:\+| or more) adults/.test(t)) {
      out.push('nightly rate stated without the capacity rule in the same field — canonical: 6-bedroom rate covers up to 16 guests with no more than 12 adults; the full 8-bedroom estate is required for 13 or more adults or for 17 to 22 guests');
    }
  }
  if (/(?:8|eight)[\s-]?bedroom/.test(t) && !/(?:6|six)[\s-]?bedroom|(?:6|six)[\s-]{0,3}or[\s-]{0,3}(?:8|eight)|6\/8/.test(t)) {
    out.push('"8-bedroom" stated without the 6-bedroom option in the same field (canonical: 6-or-8 bedroom, guest\'s choice)');
  }
  if (!opts.skipButler && MEMBER_RATE_RE.test(t) && !/butler/.test(t)) {
    out.push('member-guest rate mentioned without "arranged through the villa\'s butler" anywhere in the same field');
  }
  return out;
}

function collectViolations(text: string, opts: { skipFieldLevel?: boolean; skipButler?: boolean } = {}): string[] {
  const violations: string[] = [];
  const t = text.toLowerCase();

  // Bedrooms: "<n> bedroom(s)" / "<n>-bedroom"
  for (const m of t.matchAll(/(\d{1,2})[\s-]?bedroom/g)) {
    const n = Number(m[1]);
    if (!ALLOWED.bedrooms.has(n)) violations.push(`claims ${n} bedrooms (canonical: ${CANONICAL_FACTS.villa.bedroomOptions.join(' or ')})`);
  }
  // Bathrooms: "<n> bathroom(s)" / "<n> bath(s)" / "<n>.5 bath"
  for (const m of t.matchAll(/(\d{1,2}(?:\.5)?)[\s-]?bath(?:room)?/g)) {
    const n = Number(m[1]);
    if (!ALLOWED.bathrooms.has(n)) violations.push(`claims ${n} bathrooms (canonical: 9 full + 2 half, 11 total)`);
  }
  // Occupancy CLAIMS vs group-size EXAMPLES are different things and are checked separately.
  //
  // (a) MAX-CAPACITY claims — "up to / sleeps / accommodates / hosts N guests" (OWNER-CONFIRMED 2026-08-29):
  //     22 is the property / 8-bedroom maximum; 16 is the 6-bedroom maximum. 22 stated for the 6-bedroom
  //     tier is WRONG; 16 is legit in 6-bedroom context or as the base-rate upcharge threshold; anything
  //     else is a fabricated capacity.
  const UPCHARGE_CTX = /upcharge|per[\s-]?person|per[\s-]?head|above 16|base (?:nightly )?rate|covers up to 16|17\s*[–-]\s*22/;
  const SIX_BR_CTX = /(?:6|six)[\s-]?bedroom/;
  const EIGHT_BR_CTX = /(?:8|eight)[\s-]?bedroom|full estate|8-bedroom estate/;
  for (const m of t.matchAll(/(?:up to|sleeps|accommodates|hosts|sleeping)\s+(\d{1,3})\s+(?:guests|people|players)/g)) {
    const n = Number(m[1]);
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 110), idx + m[0].length + 110);
    if (n === CANONICAL_FACTS.villa.maxGuests) {
      if (SIX_BR_CTX.test(ctx) && !EIGHT_BR_CTX.test(ctx)) violations.push('claims 22 guests for the 6-bedroom tier (canonical: 6-bedroom sleeps up to 16; 22 is the full 8-bedroom estate)');
      continue;
    }
    if (n === CANONICAL_FACTS.villa.maxGuestsByTier[6] && (SIX_BR_CTX.test(ctx) || UPCHARGE_CTX.test(ctx))) continue;
    violations.push(`claims occupancy ${n} (canonical: up to 16 as a 6-bedroom, up to ${CANONICAL_FACTS.villa.maxGuests} as the full 8-bedroom estate)`);
  }
  // (b) GROUP-SIZE / catering / cart-capacity examples — "for N guests/people/players": a group
  //     of N is legitimate as long as it does not exceed the max (you can host a party of ≤22).
  //     Flag ONLY when N EXCEEDS the max — i.e. the copy implies hosting more than the villa
  //     allows. This is what previously false-flagged correct copy such as "food and beverage
  //     for 20 people" and "capacity for 24 people across four carts" (the 24 IS a real overclaim;
  //     the 20 is not). Anything ≤22 in a "for N" context is a valid example, not a fact violation.
  for (const m of t.matchAll(/for\s+(\d{1,3})\s+(?:guests|people|players)/g)) {
    const n = Number(m[1]);
    if (n > CANONICAL_FACTS.villa.maxGuests) {
      violations.push(`implies hosting ${n} (exceeds max occupancy of ${CANONICAL_FACTS.villa.maxGuests})`);
    }
  }
  // Square footage: "<n,nnn> sq ft" / "square feet" / "square-foot"
  for (const m of t.matchAll(/([\d,]{3,7})\+?\s*(?:sq\.?\s?ft|square[\s-]?f(?:ee|oo)t)/g)) {
    const n = Number((m[1] ?? '').replace(/,/g, ''));
    // Canonical is "15,000+". Flag only if a DIFFERENT specific value is asserted.
    if (Number.isFinite(n) && n !== CANONICAL_FACTS.villa.sqftMin) {
      violations.push(`claims ${n.toLocaleString()} sq ft (canonical: ${CANONICAL_FACTS.villa.sqftMin.toLocaleString()}+)`);
    }
  }
  // Nightly rate: a "$X,XXX" within ~20 chars of "night"/"nightly".
  // The guard polices Villa Espada's OWN rate only — NOT market-comparison prices
  // (resort/hotel/room/suite figures), which are legitimate in comparison posts.
  const COMPARISON_CTX = /resort|hotel|motel|\broom\b|\brooms\b|suite|airbnb|vrbo|\bcondo|comparable|competitor|elsewhere|per\s+room/;
  for (const m of t.matchAll(/\$\s?([\d,]{3,6})\s*(?:\/|per\s+)?\s*(?:a\s+)?nigh?t|night(?:ly)?\s*(?:rate)?\s*(?:from|of|is|:)?\s*\$\s?([\d,]{3,6})/g)) {
    const raw = m[1] ?? m[2];
    if (!raw) continue;
    const n = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(n) || n < 500 || ALLOWED.rates.has(n)) continue;
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 60), idx + m[0].length + 60);
    if (COMPARISON_CTX.test(ctx)) continue; // competitor/market price, not a villa-rate claim
    if (ALLOWED.upchargeTotals.has(n) && UPCHARGE_TOTAL_CTX.test(ctx)) continue; // 8BR base + $100/guest above 16
    violations.push(`claims nightly rate $${n.toLocaleString()} (canonical: $${CANONICAL_FACTS.rates.low.usd.toLocaleString()} low / $${CANONICAL_FACTS.rates.peak.usd.toLocaleString()} peak / $${CANONICAL_FACTS.rates.holiday.usd.toLocaleString()}–$${CANONICAL_FACTS.rates.holiday.usdMax.toLocaleString()} holiday)`);
  }

  // Food-billing canonical check (added 2026-08-22):
  // Canonical: "at cost plus a 15% service charge, with no restaurant markup"
  // These banned phrases indicate the old wrong wording crept back in.
  const BAD_FOOD_PHRASES = [
    'at cost with no markup',
    'at cost with zero markup',
    'at cost, no markup',
    'at cost (no markup)',
    'no markup, no mystery charges',
    'all meals at cost, no markup',
    'purchased at cost with no markup',
  ];
  for (const phrase of BAD_FOOD_PHRASES) {
    if (t.includes(phrase)) {
      violations.push(`banned food-billing phrase "${phrase}" — use "at cost plus a 15% service charge, with no restaurant markup" instead`);
    }
  }
  // Also catch bare "food billed at cost" or "billed at cost" (food context) without the 15%
  if (/(?:food|groceries|f&b|meals|beverage)[\w\s,]+billed at cost(?! plus a 15)/.test(t)) {
    violations.push('food billed at cost without 15% service charge — use canonical phrasing');
  }

  // Ground-transport fares (added 2026-10-12, owner decision): never state taxi, shuttle or
  // ride-share prices — they go stale and conflict across pages. Say the butler arranges a trusted driver.
  for (const m of t.matchAll(/\b(?:taxis?|cabs?|uber|lyft|ride-?share|shuttles?)\b[^.\n]{0,80}\$\s?\d|\$\s?\d[^.\n]{0,60}\b(?:taxis?|cab ride|uber|lyft|shuttles?)\b/g)) {
    violations.push(`states a taxi/shuttle/ride-share fare ("${m[0].slice(0, 70)}") — remove the number; say the butler arranges a trusted driver`);
    break;
  }

  // Golf-fact canonical checks (added 2026-08-26): Las Iguanas is a phased opening —
  // OWNER-CONFIRMED 2026-10-01: the BACK NINE is open now (incl. the oceanside holes); the front
  // nine is expected around spring 2027 (no official date). Punta Espada's GolfWeek #1 must be bound to "eight consecutive years".
  const BAD_GOLF_PHRASES = [
    '36 holes of nicklaus golf available',
    '36 holes available without leaving',
    '36 holes of golf without leaving',
    '36 holes of nicklaus golf without leaving',
  ];
  for (const phrase of BAD_GOLF_PHRASES) {
    if (t.includes(phrase)) {
      violations.push(`banned golf phrase "${phrase}" — Las Iguanas is phased (back nine open; front nine expected ~spring 2027); use "two Nicklaus courses"`);
    }
  }
  // Las Iguanas open-status overstatement (co-occurrence within ~200 chars of "las iguanas")
  const liIdx = t.indexOf('las iguanas');
  if (liIdx !== -1) {
    for (const b of ['now open', 'opened in november 2025', 'opened november 2025', 'fully open', 'brand-new', 'brand new', 'grand opening']) {
      const bi = t.indexOf(b);
      if (bi !== -1 && Math.abs(bi - liIdx) < 200) {
        violations.push(`Las Iguanas overstatement "${b}" — back nine open now; front nine expected ~spring 2027 (no official date)`);
        break;
      }
    }
    // Las Iguanas status errors (OWNER-CONFIRMED 2026-10-01): the open nine is the BACK nine;
    // hole numbers for the ocean holes are unconfirmed; no "end of 2026"; spring 2027 is not official.
    for (const rx of [/front nine (?:is |are )?open/, /holes? 12\s*(?:-|–|,|to)\s*1[34]/, /12, 13,? and 14/, /(?:18|complet\w*|finish\w*)[^.]{0,40}end of 2026/, /official(?:ly)? open(?:ing|s)? (?:in )?spring 2027/, /three ocean(?:side)? holes/]) {
      const m = rx.exec(t);
      if (m && Math.abs(m.index - liIdx) < 400) {
        violations.push(`Las Iguanas status error "${m[0]}" — canonical: back nine open now incl. oceanside holes; front nine expected around spring 2027, no official date`);
      }
    }
  }
  // Punta Espada GolfWeek #1 must be time-bound — CLAIM-LOCAL (2026-09-03). Each
  // #1-Caribbean/Mexico claim must carry the binding within its own sentence
  // window (~160 chars either side). The old whole-text test let one correct
  // "eight consecutive years" in the body excuse an unbound "#1" in a FAQ answer.
  const GW_BIND = /consecutive years|straight years|years running|for eight years|eight consecutive|long ranked/;
  const GW_CLAIM = new RegExp(`${RANK_ONE.source}[^.<\\n]{0,60}(?:caribbean|mexico)|(?:caribbean|mexico)['’]?s?[^.<\\n]{0,40}${RANK_ONE.source}`, 'g');
  for (const m of t.matchAll(GW_CLAIM)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 160), idx + m[0].length + 160);
    // Only a COURSE-ranking claim is in scope ("Punta Cana is the #1 destination in the
    // Caribbean" is not a GolfWeek claim) — audit 2026-09-03.
    if (!/punta espada|nicklaus|course|golf/.test(ctx)) continue;
    if (!GW_BIND.test(ctx)) {
      violations.push('GolfWeek #1 Caribbean/Mexico claim not bound to "for eight consecutive years" in the same sentence');
      break;
    }
  }
  // World-ranking overclaims for Punta Espada: canonical is #57 on Golf Digest's
  // World's 100 Greatest 2026-27. "top-10 world-ranked" (the 8e81fb32 FAQ) and the
  // stale "#35 in the world" are wrong. Context-bound to Punta Espada so a true
  // "top-50 in the world" for Teeth of the Dog (#50) is not flagged.
  for (const m of t.matchAll(/top[\s-]?(?:10|ten|25|twenty[\s-]?five)[\s-]*(?:world[\s-]?ranked|(?:golf[\s-])?courses?[\s-]in[\s-]the[\s-]world|in[\s-]the[\s-]world|worldwide|globally)|world['’]?s?\s+top[\s-]?(?:10|ten|25)\b|#\s?35 in the world|35th in the world|ranked 35th/g)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 200), idx + m[0].length + 200);
    if (/punta espada/.test(ctx) && !/teeth of the dog|cabot|point hardy|corales/.test(ctx)) {
      violations.push(`world-ranking overclaim "${m[0]}" for Punta Espada — canonical is #57 on Golf Digest's World's 100 Greatest 2026-27`);
      break;
    }
  }
  // Golf Digest / Golf Magazine must never be cited as the #1 (Caribbean/Mexico) source.
  // Explicit attribution only — "Golf Digest's #1" or "#1 ... by/according to Golf Digest"
  // with no GolfWeek in between. ("#35 in the world by Golf Digest and #1 ... by GolfWeek"
  // is correct and must pass — dry-run 2026-09-03.)
  {
    const fwd = new RegExp(`golf (?:digest|magazine)['’]?s?\\s+(?:${RANK_ONE.source}|ranked[\\s-]?(?:#\\s?1|first))`);
    const rev = new RegExp(`${RANK_ONE.source}[^.<\\n]{0,50}\\b(?:by|according to|per|from)\\s+golf (?:digest|magazine)`, 'g');
    let hit = fwd.test(t);
    if (!hit) for (const m of t.matchAll(rev)) { if (!/golfweek|golf week/.test(m[0])) { hit = true; break; } }
    if (hit) violations.push('Golf Digest/Golf Magazine cited as the #1 source — the #1 Caribbean/Mexico ranking is GolfWeek (eight consecutive years); Golf Digest is #57 World\'s 100 Greatest 2026-27');
  }
  // Member-guest rate is Punta Espada ONLY — never claimed at Las Iguanas. Same-sentence
  // test: the member-rate phrase joined to Las Iguanas ("at Punta Espada and Las Iguanas",
  // "on both courses", "Las Iguanas member rates"). The canonical included-list structure
  // "member-guest discounted rate ... and access to Las Iguanas" is NOT a claim and passes.
  for (const m of t.matchAll(MEMBER_RATE_RE_G)) {
    const idx = m.index ?? 0;
    const sStart = Math.max(t.lastIndexOf('.', idx), t.lastIndexOf('\n', idx)) + 1;
    const sEndDot = t.indexOf('.', idx + m[0].length); const sEndNl = t.indexOf('\n', idx + m[0].length);
    const sEnd = Math.min(sEndDot === -1 ? t.length : sEndDot, sEndNl === -1 ? t.length : sEndNl);
    const sentence = t.slice(sStart, sEnd);
    if (!/las iguanas|both (?:nicklaus )?courses|both courses/.test(sentence)) continue;
    if (/regular rate|punta espada only|not (?:at|to|for) las iguanas|does not (?:apply|extend)|access to las iguanas|las iguanas access|las iguanas (?:is|at) (?:played at )?(?:regular|standard|published)/.test(sentence)) continue;
    const joined =
      /member[^.]{0,60}(?:punta espada )?(?:and|&|\+|as well as) las iguanas/.test(sentence) ||
      /las iguanas[^.]{0,40}member/.test(sentence) ||
      /member[^.]{0,60}both (?:nicklaus )?courses|both (?:nicklaus )?courses[^.]{0,40}member/.test(sentence);
    if (joined) {
      violations.push('member-guest rate claimed at Las Iguanas — Punta Espada ONLY; Las Iguanas is played at regular rates');
      break;
    }
  }
  for (const phrase of ['reserved for cap cana property owners', 'cap cana property owners only', 'only to cap cana homeowners', 'homeowner rate', 'owners-only rate', 'property-owner rate']) {
    if (t.includes(phrase)) { violations.push(`member-guest rate framed as "${phrase}" — it is the member-guest rate extended through the villa's private arrangement, exclusive to renters, arranged through the butler`); break; }
  }
  // Water body: the Caribbean Sea, never the Atlantic (for Punta Espada / the villa / the ocean holes).
  // "Atlantic hurricane season / storm / basin" is meteorology, not a water-body claim — exempt.
  for (const m of t.matchAll(/atlantic(?! (?:standard )?time)(?! hurricane)(?! storm)(?! basin)(?! tropical)/g)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 150), idx + m[0].length + 150);
    if (/punta espada|ocean holes?|hole 13|13th hole|no\. 13|signature hole|villa espada/.test(ctx)) {
      violations.push('"Atlantic" used for Punta Espada / the villa\'s water — it is the Caribbean Sea');
      break;
    }
  }
  // Ocean-hole count: Punta Espada has 8 (never 9). Context-bound to Punta Espada so
  // Corales / Las Iguanas / Teeth counts are untouched.
  const WORDNUM: Record<string, number> = { three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  for (const m of t.matchAll(/\b(\d{1,2}|three|four|five|six|seven|eight|nine|ten)\s+(?:ocean(?:front|side)?|seaside|sea)\s+holes/g)) {
    const w = m[1] ?? '';
    const n = WORDNUM[w] ?? Number(w);
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 200), idx + m[0].length + 200);
    if (!/punta espada/.test(ctx) || /corales|las iguanas|teeth of the dog|casa de campo|la cana/.test(ctx)) continue;
    if (n !== 8) { violations.push(`claims ${n} ocean holes at Punta Espada (canonical: 8 ocean holes on the Caribbean Sea)`); break; }
  }
  // "36 holes of Nicklaus golf" stated as currently available (phased: nine holes open)
  for (const m of t.matchAll(/36[\s-]?holes?\s+of\s+(?:jack\s+)?nicklaus[^.]{0,90}/g)) {
    if (!/once|by (?:the )?end|completes?|complet(?:e|ing)|two nicklaus courses/.test(m[0])) {
      violations.push('claims "36 holes of Nicklaus golf" as currently available — Las Iguanas is phased; use "two Nicklaus courses"');
      break;
    }
  }

  // Capacity phrasing retired 2026-08-29 (6-bedroom = 16, 8-bedroom = 22; never "either").
  for (const phrase of ['in either configuration', 'in either bedroom configuration', 'both configurations sleep', 'both tiers sleep', '22 guests in either', 'either tier sleeps']) {
    if (t.includes(phrase)) { violations.push(`retired capacity phrase "${phrase}" — 6-bedroom sleeps up to 16, full 8-bedroom estate up to 22`); break; }
  }
  // Variant of the retired phrasing (seen in the 8e81fb32 FAQ): "22 guests in either a 6-bedroom or 8-bedroom configuration".
  if (/(?:22|twenty[\s-]?two)\s+(?:guests?|people)\s+(?:in|across|with|under)\s+either\b/.test(t)) {
    violations.push('"22 guests in either ..." — 22 is the full 8-bedroom estate only; the 6-bedroom configuration sleeps up to 16');
  }
  // Adult limit retired 2026-11-07 (was 11 adults / 12+ adults).
  if (/\b(?:11|eleven)\s+adults\b|\b(?:12|twelve)\s*(?:\+|or more)\s+adults\b|more than (?:11|eleven) adults/.test(t)) {
    violations.push('retired adult limit — canonical: 6-bedroom rate covers up to 16 guests with no more than 12 adults; 13 or more adults must book the full 8-bedroom estate.');
  }
  // Pet policy (owner 2026-12-01): no pets. A drafted "Dogs are welcome" came from a wrong canonical line.
  for (const m of t.matchAll(/(?:dogs?|pets?)\s+(?:are\s+|is\s+)?(?:also\s+)?(?:welcome|allowed|permitted)|pet[\s-]friendly|or the dog\b|bring (?:the|your) dog/g)) {
    const before = t.slice(Math.max(0, (m.index ?? 0) - 25), m.index ?? 0);
    if (/\b(?:no|not|never|isn't|aren't)\b[^.]*$/.test(before)) continue; // "not pet-friendly", "no dogs ..."
    violations.push(`pet claim "${m[0]}" — canonical: Villa Espada does not allow pets`);
    break;
  }
  // Cap Cana size (owner 2026-11-11): ~30,000 acres. 6,200 appeared in 3 posts and is wrong.
  if (/\b6,?200[\s-]acres?\b/.test(t)) {
    violations.push('wrong Cap Cana size - canonical: Cap Cana is about 30,000 acres (never 6,200).');
  }
  // Beach club must carry the blackout caveat when framed as complimentary/included.
  for (const m of t.matchAll(/(?:complimentary|included|free|private)\s+(?:access\s+to\s+)?(?:the\s+)?(?:eden roc\s+)?beach club/g)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 200), idx + m[0].length + 300);
    if (!/christmas|blackout|subject to availability/.test(ctx)) { violations.push('beach club access stated without the blackout-date caveat (not available Christmas, New Year, and Easter; other dates subject to availability)'); break; }
  }
  // Punta Espada member-guest rate (owner 2026-10-29): flat $395 + $20 caddie; ~$200 savings, $6,400 and replay rates are retired.
  for (const m of t.matchAll(/(?:~|about |approximately |roughly |around )?\$200(?: in savings| saved| less| off)?\s*(?:per golfer|\/golfer|per round|a round)/g)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 250), idx + m[0].length + 150);
    if (/member|discount|villa espada|punta espada|butler/.test(ctx)) { violations.push('retired golf saving claim (old per-round figure) — never state a member-guest dollar figure or saving; say it is a reduced green fee, below published guest green fees, arranged through the villa\'s butler'); break; }
  }
  if (/\$6,400|\$3,200/.test(t) && /member|golf/.test(t)) violations.push('retired golf-savings total — member-guest dollar figures and savings are never published (owner 2026-12-02)');
  if (/replay rates?|replay round rate|replay fee/.test(t) && /member[- ]guest/.test(t)) violations.push('member replay rate mentioned — owner has not confirmed villa renters get it; leave replay rates out');
  if (/accompanied member guest|\$230\b/.test(t) && /punta espada/.test(t)) violations.push('accompanied member-guest rate — never mention it, and never state any member-guest dollar figure');
  // Booking channel (owner 2026-12-14): the villa is also on Airbnb, Vrbo and Palmera Villas.
  {
    const excl = findBookingExclusivity(t);
    if (excl) violations.push(`booking-exclusivity claim "${excl}" — the villa is also listed on Airbnb, Vrbo and through Palmera Villas; say "Book directly with the owner at espadavilla.com"`);
    const fig = findMemberGuestFigure(t);
    if (fig) violations.push(`member-guest dollar figure "${fig}" — never published (owner 2026-12-02); say a reduced green fee below published guest green fees, current rate sent with the quote`);
  }
  // Press & coverage (added 2026-09-02): wire syndication is not editorial coverage; no reach figures.
  for (const phrase of ['as featured in', 'as seen in', 'featured in the associated press', 'covered by the associated press', 'covered by yahoo', 'featured in yahoo', 'covered by benzinga', '788 million', '788m', '834 outlets', '834 placements', '834 news', 'globenewswire.com']) {
    if (t.includes(phrase)) { violations.push(`banned press/coverage phrase "${phrase}" — link once to https://www.espadavilla.com/press instead`); break; }
  }
  if (/villa espada announces|press release/.test(t) && /^#|\n#/.test(t)) {
    if (/(?:^|\n)#{1,3}[^\n]*(?:announces|press release|in the news)/i.test(t)) violations.push('announcement-style heading — blog posts must not be press releases');
  }

  if (!opts.skipFieldLevel) violations.push(...collectFieldLevelViolations(t, opts));
  return violations;
}
