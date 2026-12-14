/**
 * publication-guards.ts — claims that must never be published, checked in
 * English AND in the four translation languages (es / fr / de / pt).
 *
 * 1. Booking exclusivity (owner 2026-12-14): the villa is also listed on
 *    Airbnb, Vrbo and through Palmera Villas. Posts say "Book directly with
 *    the owner at espadavilla.com"; they never say direct only, booked only at
 *    espadavilla.com, the only place to book, or "no platform version".
 * 2. Member-guest dollar figures (owner 2026-12-02): never published.
 *
 * Pure text checks, no imports, so facts.ts (English drafts, FAQ, meta) and
 * translation-check.ts (translations) share one list.
 */

const SITE = '(?:www\\.)?espadavilla\\.com';

/** All languages are tested on every text: a stray English phrase in a translation is caught too. */
const BOOKING_EXCLUSIVITY: RegExp[] = [
  // English
  /\bdirect[\s-]only\b/,
  /\bdirect bookings? only\b|\bonly (?:takes|accepts|offers) direct bookings?\b/,
  new RegExp(`\\b(?:only|exclusively|solely)\\s+(?:at|on|through|via|from)\\s+${SITE}`),
  new RegExp(`\\b(?:book(?:ed|able|ing|s)?|reserv(?:e|ed|able)|rent(?:ed|s)?|available|offered|listed)\\s+(?:\\w+\\s+){0,2}?(?:only|exclusively|solely)\\s+(?:\\w+\\s+){0,2}?(?:at|on|through|via|from)\\s+${SITE}`),
  /\bonly (?:place|way|site|website|channel) (?:to|you can|where you can) (?:book|reserve|rent)\b/,
  /\bno (?:platform|ota|airbnb|vrbo|listing[\s-]site) (?:version|listing)\b/,
  /\b(?:not|never|isn['’]t|aren['’]t|won['’]t find (?:it|the villa|villa espada)) (?:be )?(?:listed |available |offered |found |sold )?on (?:airbnb|vrbo|any (?:platform|ota|listing site|booking site|third-party site))\b/,
  // Spanish
  new RegExp(`(?:únicamente|exclusivamente|solamente|solo|sólo)\\s+(?:en|a través de|por medio de|mediante|desde)\\s+${SITE}`),
  new RegExp(`reserv\\w+[^.\\n]{0,25}(?:únicamente|exclusivamente|solamente|\\bsolo\\b|sólo)[^.\\n]{0,25}${SITE}`),
  new RegExp(`(?:\\bsolo|sólo|únicamente|exclusivamente)\\s+se\\s+(?:puede\\s+)?reserva\\w*[^.\\n]{0,30}${SITE}`),
  /(?:único (?:lugar|sitio|canal|modo)|única (?:forma|manera|vía|opción)) (?:de|para|donde) reservar/,
  /(?:solo|sólo|únicamente|exclusivamente) (?:de (?:forma|manera) )?direct[ao](?:mente)?\b|reservas? direct[ao]s? (?:únicamente|exclusivamente)/,
  /no (?:está|aparece|figura|se encuentra|se ofrece|se anuncia)[^.\n]{0,20}en (?:airbnb|vrbo)/,
  /(?:ninguna|sin|no (?:hay|existe)(?: una)?) versión (?:de|en) plataforma/,
  // French
  new RegExp(`(?:uniquement|exclusivement|seulement)\\s+(?:sur|via|par|à travers|depuis)\\s+${SITE}`),
  new RegExp(`réserv\\w+[^.\\n]{0,25}(?:uniquement|exclusivement|seulement)[^.\\n]{0,25}${SITE}`),
  /(?:(?:seul|unique) (?:moyen|endroit|site|canal)|seule (?:façon|manière|plateforme|adresse)) (?:de|pour|où) réserver/,
  /(?:uniquement|exclusivement) en direct\b|en direct (?:uniquement|exclusivement)\b/,
  /(?:n['’]est|ne figure|n['’]apparaît|n['’]est proposée?) pas[^.\n]{0,15}sur (?:airbnb|vrbo)/,
  /(?:aucune|pas de|sans) version (?:sur|de) plateforme/,
  // German
  new RegExp(`(?:nur|ausschließlich|einzig)\\s+(?:direkt\\s+)?(?:über|auf|bei|via|unter)\\s+${SITE}`),
  /(?:nur|ausschließlich) direkt (?:buchbar|gebucht|zu buchen|erhältlich)|direktbuchung(?:en)? (?:nur|ausschließlich)/,
  /einzige[rn]? (?:möglichkeit|weg|ort|seite|website|kanal|adresse)[^.\n]{0,25}(?:buch|reservier)/,
  /nicht (?:auf|bei|über) (?:airbnb|vrbo)\b/,
  /keine plattform-?(?:version|variante)/,
  // Portuguese
  new RegExp(`(?:apenas|somente|só|exclusivamente|unicamente)\\s+(?:em|no|pelo|através d[oe]|via|por meio d[oe])\\s+${SITE}`),
  new RegExp(`reserv\\w+[^.\\n]{0,25}(?:apenas|somente|exclusivamente|unicamente)[^.\\n]{0,25}${SITE}`),
  /únic[oa] (?:lugar|site|canal|forma|maneira|jeito|opção) (?:de|para|onde) reservar/,
  /(?:apenas|somente|só|exclusivamente) (?:de (?:forma|maneira) )?diret[ao](?:mente)?\b|reservas? diret[ao]s? (?:apenas|somente|exclusivamente)/,
  /não (?:está|aparece|consta|é oferecida)[^.\n]{0,20}(?:no|na|em) (?:airbnb|vrbo)/,
  /(?:nenhuma|sem|não (?:há|existe)(?: uma)?) versão (?:de|em) plataforma/,
];

/** First booking-exclusivity phrase found, else null. Input is lowercased here.
 *  A phrase inside a question is not a claim ("Is espadavilla.com the only place to book?"
 *  is a live FAQ question whose answer is accurate), so questions are skipped. */
export function findBookingExclusivity(text: string): string | null {
  const t = text.toLowerCase();
  for (const re of BOOKING_EXCLUSIVITY) {
    const g = new RegExp(re.source, 'g');
    for (const m of t.matchAll(g)) {
      const rest = t.slice((m.index ?? 0) + m[0].length);
      const end = /[?!\n"]|\.(?!com|\w)/.exec(rest);
      if (end && end[0] === '?') continue;
      return m[0].slice(0, 80);
    }
  }
  return null;
}

const SEP = '[.,\\s\\u00a0\\u202f]?';
const FIG = `(?:395|415|135|4${SEP}320|2${SEP}160)`;
const MG_FIGURE = new RegExp(`(?:us)?\\$\\s?(${FIG})(?!\\d)|(?<!\\d)(${FIG})\\s?(?:\\$|usd\\b|us\\$|d[oó]lar(?:es)?\\b|dollars?\\b)`, 'g');
const MG_CTX = /member|miembro|membre|mitglied|membro|socio|sócio|discount|descuento|réduit|remise|rabatt|ermäßig|vergünstig|desconto|butler|mayordomo|majordome|mordomo|sav(?:e|ing)|ahorr|économ|spar|poup|econom|less than|menos que|moins que|weniger als/;
/** The figure has to be about golf: "$135 ... Gold Member package" on a nightlife page is not the rate. */
const GOLF_CTX = /golf|punta espada|green ?fee|tee time|cadd(?:ie|y)/;
const PUBLIC_PM_CTX = /summer|afternoon|verano|tarde|\bété\b|après-midi|sommer|nachmittag|verão/;
const MEMBER_WORD = /member|miembro|membre|mitglied|membro|socio|sócio/;
const CADDIE_FEE = /(?:us)?\$\s?20(?![\d,.]\d)[^.\n]{0,40}cadd|cadd[^.\n]{0,60}(?:(?:us)?\$\s?20(?![\d,.]\d)|\b20\s?(?:\$|usd\b|d[oó]lar(?:es)?\b|dollars?\b))/;

/** First member-guest dollar figure found (rate, caddie fee, saving, group total), else null. */
export function findMemberGuestFigure(text: string): string | null {
  const t = text.toLowerCase();
  for (const m of t.matchAll(MG_FIGURE)) {
    const idx = m.index ?? 0;
    const ctx = t.slice(Math.max(0, idx - 200), idx + m[0].length + 200);
    const digits = (m[1] ?? m[2] ?? '').replace(/\D/g, '');
    if (digits === '395') {
      // $395 is also a PUBLIC Punta Espada green fee (summer afternoon; low end of the published
      // $395–$550 range). Public when it sits beside another public fee or a summer/afternoon word.
      const near = t.slice(Math.max(0, idx - 45), idx + m[0].length + 45);
      const close = t.slice(Math.max(0, idx - 90), idx + m[0].length + 90);
      if (/(?:550|495|440)/.test(near) || PUBLIC_PM_CTX.test(close)) continue;
      if (PUBLIC_PM_CTX.test(ctx) && !MEMBER_WORD.test(ctx)) continue;
    }
    if (MG_CTX.test(ctx) && GOLF_CTX.test(ctx)) return m[0];
  }
  const c = CADDIE_FEE.exec(t);
  return c ? c[0].slice(0, 60) : null;
}

/** Problems for one text surface; used on every field of a translation. */
export function checkPublicationGuards(text: string): string[] {
  const out: string[] = [];
  const b = findBookingExclusivity(text);
  if (b) out.push(`booking-exclusivity claim "${b}" (the villa is also on Airbnb, Vrbo and Palmera Villas; say "book directly with the owner at espadavilla.com")`);
  const f = findMemberGuestFigure(text);
  if (f) out.push(`member-guest dollar figure "${f}" (never published)`);
  return out;
}
