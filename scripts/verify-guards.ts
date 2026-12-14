/**
 * Offline checks for the 2026-12-14 guards (no network, no DB):
 * booking-exclusivity + member-guest figures in five languages, capacity rule
 * beside the price, commit guard, asset versions, translation number phrases,
 * live-page / backlog helpers. With SITE_REPO_DIR (or the default Windows path)
 * present it also scans the site's indexable blog pages for banned claims.
 *   npx tsx scripts/verify-guards.ts
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { checkVillaFactsByField, buildFactsPromptBlock } from '../src/lib/facts';
import { findBookingExclusivity, findMemberGuestFigure, checkPublicationGuards } from '../src/lib/publication-guards';
import { findCommitProblems } from '../src/lib/publish/commit-guard';
import { ASSET_VERSIONS, parseAssetVersions, cssHref, jsSrc } from '../src/lib/publish/site-chrome';
import { checkTranslation, type TranslationContent } from '../src/lib/i18n/translation-check';
import { pickBacklog, formatBacklog } from '../src/lib/i18n/translation-backlog';
import { retryFeedback } from '../src/lib/i18n/translate';
import { hasLivePage } from '../src/lib/i18n/publish-translations';

let fail = 0;
const t = (name: string, cond: boolean, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` ${extra}`}`); if (!cond) fail++; };

// ---- 1. booking exclusivity
const BAD: Record<string, string[]> = {
  en: ['Villa Espada is direct only.', 'The villa is booked only at espadavilla.com.', 'It is available exclusively through espadavilla.com.', 'espadavilla.com is the only place to book the villa.', 'There is no platform version of the villa.', 'The villa is not listed on Airbnb.', 'We take direct bookings only.'],
  es: ['La villa se reserva únicamente en espadavilla.com.', 'Es el único lugar para reservar la villa.', 'Solo se puede reservar directamente en espadavilla.com.', 'La villa no está en Airbnb.', 'No existe una versión de plataforma.'],
  fr: ['La villa se réserve uniquement sur espadavilla.com.', 'C’est le seul moyen de réserver la villa.', 'La villa n’est pas sur Airbnb.', 'Réservation en direct uniquement.', 'Il n’y a aucune version de plateforme.'],
  de: ['Die Villa ist nur über espadavilla.com buchbar.', 'Die Villa ist ausschließlich direkt buchbar.', 'Das ist die einzige Möglichkeit, die Villa zu buchen.', 'Die Villa ist nicht auf Airbnb.', 'Es gibt keine Plattform-Version.'],
  pt: ['A villa é reservada apenas em espadavilla.com.', 'É o único lugar para reservar a villa.', 'A villa não está no Airbnb.', 'Reservas diretas apenas.', 'Não existe uma versão de plataforma.'],
};
for (const [lang, list] of Object.entries(BAD)) for (const s of list) t(`booking(${lang}) flagged: ${s}`, findBookingExclusivity(s) !== null);
const GOOD = [
  'Book directly with the owner at espadavilla.com.', 'Owner-direct bookings carry no third-party commission.',
  'The only private rental estate in Cap Cana with a direct fairway address. Book at espadavilla.com.',
  'The 18% rental tax is paid by the owner when you book direct at espadavilla.com.',
  'Reserve directamente con el propietario en espadavilla.com.', 'Réservez directement auprès du propriétaire sur espadavilla.com.',
  'Buchen Sie direkt beim Eigentümer auf espadavilla.com.', 'Reserve diretamente com o proprietário em espadavilla.com.',
  'Compared with a listing on Airbnb or Vrbo, booking directly with the owner avoids platform fees.',
];
for (const s of GOOD) t(`booking passes: ${s.slice(0, 60)}`, findBookingExclusivity(s) === null, String(findBookingExclusivity(s)));
t('facts guard: exclusivity in FAQ flagged with field tag', /\[faq\[0\]\] booking-exclusivity/.test(checkVillaFactsByField({ faq: ['Where do I book? The villa is booked only at espadavilla.com.'] }).reason ?? ''));
t('facts guard: exclusivity in meta_description flagged', /\[meta_description\] booking-exclusivity/.test(checkVillaFactsByField({ meta_description: 'Direct only at espadavilla.com.' }).reason ?? ''));

// ---- 2. member-guest dollar figures
for (const s of ['The member-guest rate is $395 per golfer.', 'Golfers in your group save $135 per round at Punta Espada.', 'The discounted rate comes to $415 with the caddie.', 'Eight golfers save about $4,320 on green fees.', 'The caddie fee is $20 per golfer.',
  'La tarifa de invitado de miembro es de $395 por golfista.', 'Le tarif membre-invité est de 395 $ par golfeur.', 'Der Mitglieder-Gast-Tarif beträgt 395 $ pro Golfer.', 'A tarifa de convidado de membro é de US$ 395 por golfista.', 'Ocho golfistas ahorran unos $4.320 en Punta Espada.'])
  t(`member figure flagged: ${s.slice(0, 55)}`, findMemberGuestFigure(s) !== null);
for (const s of ['Tickets are $99, $135, $180 and $200 for the Regular, Premium, Gold Member and VIP packages.', 'The public green fee is $550 in peak season.', 'Summer afternoon green fees at Punta Espada are $395.', 'Massages are $60 per hour, per person.', 'Extra golf carts rent for $75 per day.', 'The rate is $4,000 per night.'])
  t(`member figure passes: ${s.slice(0, 55)}`, findMemberGuestFigure(s) === null, String(findMemberGuestFigure(s)));
t('facts guard: member figure in meta_title flagged', /member-guest dollar figure/.test(checkVillaFactsByField({ meta_title: 'Punta Espada Member-Guest Rate: $395' }).reason ?? ''));
const prompt = buildFactsPromptBlock();
t('facts prompt: no member-guest dollar figure shown to the model', findMemberGuestFigure(prompt) === null && !/\$\s?(?:415|135|4,320|2,160)\b/.test(prompt) && !/\$20 caddie/.test(prompt));
t('facts prompt: 8 golfers/day, regular rate for extra golfers, caddie paid directly, Punta Espada only', /up to 8 golfers per day/i.test(prompt) && /regular rate/.test(prompt) && /caddie fee (?:is )?paid directly/.test(prompt) && /Punta Espada ONLY/i.test(prompt));
t('facts prompt: owner-direct booking wording, no "Direct only at"', /Book directly with the owner at espadavilla\.com/.test(prompt) && !/Booking: Direct only/.test(prompt));
t('facts prompt: capacity rule in the rates line', /Rates \(USD\/night\)[^\n]*no more than 12 adults[^\n]*13 or more adults[^\n]*17 to 22 guests/.test(prompt));

// ---- 3. capacity rule beside the price
const RULE = 'The 6-bedroom rate covers up to 16 guests with no more than 12 adults; the full 8-bedroom estate is required for 13 or more adults or for 17 to 22 guests.';
const BUTLER = '';
t('capacity: body with a rate and no rule flagged', /nightly rate stated without the capacity rule/.test(checkVillaFactsByField({ body_markdown: `Peak season is $4,000 per night for the 6-bedroom configuration.${BUTLER}` }).reason ?? ''));
t('capacity: body with rate + rule passes', !/capacity rule/.test(checkVillaFactsByField({ body_markdown: `Peak season is $4,000 per night for the 6-bedroom configuration. ${RULE}` }).reason ?? ''));
t('capacity: FAQ with a rate and no rule flagged', /\[faq\] nightly rate stated without the capacity rule/.test(checkVillaFactsByField({ faq: ['What does it cost? From $2,500 per night as a 6-bedroom.'] }).reason ?? ''));
t('capacity: meta_description with a rate is not held to the rule', !/capacity rule/.test(checkVillaFactsByField({ meta_description: '6-or-8 bedroom villa from $2,500 per night.' }).reason ?? ''));
t('capacity: body without a villa rate is not held to the rule', !/capacity rule/.test(checkVillaFactsByField({ body_markdown: 'Eden Roc rooms run about $700 per night at the resort.' }).reason ?? ''));

// ---- 4. commit guard
t('commit guard: conflict markers refused', findCommitProblems([{ path: 'es/blog/x.html', content: '<html>\n<<<<<<< HEAD\na\n=======\nb\n>>>>>>> 85b7a26d (photos)\n</html>' }]).length >= 1);
t('commit guard: broken JSON-LD refused', findCommitProblems([{ path: 'blog/x.html', content: '<script type="application/ld+json">{"@type":"BlogPosting",}</script>' }]).length === 1);
t('commit guard: clean page passes', findCommitProblems([{ path: 'blog/x.html', content: '<html><script type="application/ld+json">{"@type":"BlogPosting"}</script><p>a ======= b</p></html>' }, { path: 'sitemap.xml', content: '<urlset></urlset>' }]).length === 0);

// ---- 5. asset versions
const pv = parseAssetVersions('<link rel="stylesheet" href="/css/main.css?v=20261202">\n<script src="/js/main.js?v=20261120"></script>');
t('asset versions: parsed from a site page', pv.css === '20261202' && pv.js === '20261120');
t('asset versions: junk ignored', parseAssetVersions('<link href="/css/main.css?v=<<<<<<<">').css === undefined);
ASSET_VERSIONS.css = '29990101'; ASSET_VERSIONS.js = '29990102';
t('asset versions: one source for every template', cssHref() === '/css/main.css?v=29990101' && jsSrc() === '/js/main.js?v=29990102');

// ---- 6. translation check
const en: TranslationContent = { h1: 'Christmas at the villa', meta_title: 'Christmas', meta_description: 'Christmas Eve dinner for 16 guests.', summary: 's',
  body_markdown: '## Dinner\nChristmas Eve dinner is cooked by the chef for up to 16 guests. Book directly with the owner at https://www.espadavilla.com/contact.', faq: [{ q: 'Q?', a: 'A for 16 guests.' }] };
const frOk: TranslationContent = { h1: 'Noël à la villa', meta_title: 'Noël', meta_description: 'Dîner du 24 décembre pour 16 personnes.', summary: 's',
  body_markdown: '## Dîner\nLe dîner du 24 décembre est préparé par le chef pour 16 personnes au maximum. Réservez directement auprès du propriétaire sur https://www.espadavilla.com/contact.', faq: [{ q: 'Q ?', a: 'R pour 16 personnes.' }] };
const r1 = checkTranslation(en, frOk);
t('translation: "Christmas Eve" -> "24 décembre" is allowed', r1.ok, r1.problems.join(' | '));
const frBad = { ...frOk, body_markdown: frOk.body_markdown.replace('Réservez directement auprès du propriétaire sur', 'La villa se réserve uniquement sur') };
t('translation: booking exclusivity in French fails the check', checkTranslation(en, frBad).problems.some((p) => p.startsWith('booking-exclusivity')));
const frFig = { ...frOk, faq: [{ q: 'Q ?', a: 'R pour 16 personnes. Le tarif membre-invité à Punta Espada est de 395 $.' }] };
t('translation: member-guest figure in French fails the check', checkTranslation(en, frFig).problems.some((p) => p.startsWith('member-guest dollar figure')));
t('translation: retry feedback carries the problems', retryFeedback('numbers not in English: 24').includes('numbers not in English: 24'));

// ---- 7. live pages + backlog
t('live page: published earlier, now fact_check_failed', hasLivePage({ published_at: '2026-11-12T00:00:00Z', block_reason: 'numbers missing: 13' }));
t('live page: never published', !hasLivePage({ published_at: null, block_reason: null }));
t('live page: English redirected', !hasLivePage({ published_at: '2026-11-12T00:00:00Z', block_reason: 'English page returns 301, not 200 (redirected or removed)' }));
const now = Date.parse('2026-12-14T12:00:00Z');
const bl = pickBacklog([
  { slug: 'a', lang: 'es', status: 'fact_check_failed', block_reason: 'numbers missing: 13', updated_at: '2026-12-14T11:59:00Z', published_at: '2026-11-12T00:00:00Z' },
  { slug: 'b', lang: 'fr', status: 'stale', block_reason: null, updated_at: '2026-12-14T11:00:00Z', published_at: null },
  { slug: 'c', lang: 'de', status: 'stale', block_reason: null, updated_at: '2026-12-14T01:00:00Z', published_at: null },
  { slug: 'd', lang: 'pt', status: 'published', block_reason: null, updated_at: '2026-12-01T00:00:00Z', published_at: '2026-12-01T00:00:00Z' },
], now);
t('backlog: blocked row + row waiting over 6h, not the fresh stale row or the published row', bl.map((r) => r.slug).join(',') === 'a,c');
t('backlog: message says the older page is still live', formatBacklog(bl).includes('es a: fact_check_failed (older page still live)'));

// ---- 8. site corpus: indexable blog pages (EN + es/fr/de/pt) must be clean
const SITE = process.env.SITE_REPO_DIR ?? 'C:/Users/rbend/Desktop/Claude Projects/GOLFVILLA-WEBSITE/VILLA-ESPADA-PACKAGE/WEBSITE';
if (existsSync(SITE)) {
  const hits: string[] = [];
  let scanned = 0;
  for (const dir of ['blog', 'es/blog', 'fr/blog', 'de/blog', 'pt/blog']) {
    const d = join(SITE, dir);
    if (!existsSync(d)) continue;
    for (const f of readdirSync(d).filter((x) => x.endsWith('.html'))) {
      const html = readFileSync(join(d, f), 'utf8');
      if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) continue; // noindexed pages are out of scope
      scanned++;
      const text = html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#36;/g, '$');
      for (const p of checkPublicationGuards(text)) hits.push(`${dir}/${f}: ${p.slice(0, 110)}`);
    }
  }
  for (const h of hits.slice(0, 40)) console.log(`  SITE HIT ${h}`);
  t(`site corpus: ${scanned} indexable blog pages carry no banned booking or member-guest claim`, hits.length === 0, `(${hits.length} hits)`);
} else console.log(`SKIP site corpus (no site repo at ${SITE}; set SITE_REPO_DIR)`);

console.log(fail ? `\n${fail} CHECK(S) FAILED` : '\nALL GUARD CHECKS PASSED');
process.exit(fail ? 1 : 0);
