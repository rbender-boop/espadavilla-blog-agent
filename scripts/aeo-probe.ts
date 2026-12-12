/**
 * aeo-probe.ts — DataForSEO "LLM Responses" AEO probe (TS port of aeo_probe.py).
 *
 * Sends buyer prompts to ChatGPT / Claude / Gemini / Perplexity via DataForSEO
 * and records per answer: MENTIONED (brand named), CITED (espadavilla.com in
 * source annotations), competitor share-of-voice. Persists every sample to
 * Supabase `aeo_snapshots` (service role) AND a local JSONL backup.
 *
 * Charter alignment (EspadaVilla_..._Master_Instructions.md, corrected 2026-08-20):
 * prompt layers = fixed 12 (3 samples each) + strategic 12 (1 sample each);
 * branded vs unbranded tracked separately; per-prompt topic_cluster and
 * fit_classification stored so KPIs compute per cluster, never blended.
 *
 * Credentials: DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD from env (Windows user
 * env vars — set via setx, verified 2026-08-20). Supabase from .env.local.
 *
 * Run: npx tsx scripts/aeo-probe.ts            # full run (~192 calls, ~$6)
 *      npx tsx scripts/aeo-probe.ts --dry      # print plan, no API calls
 *      npx tsx scripts/aeo-probe.ts --engines=chatgpt,gemini --fixed-samples=1
 *      npx tsx scripts/aeo-probe.ts --list-models
 *      npx tsx scripts/aeo-probe.ts --no-db    # skip Supabase writes
 */
import { config } from 'dotenv';
config({ path: '.env.local' });
config();

import * as fs from 'fs';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const BASE = 'https://api.dataforseo.com';

// ----------------------------- CONFIG ----------------------------------------

const TARGET_BRANDS = ['villa espada', 'espada villa', 'espadavilla'];
const TARGET_DOMAINS = ['espadavilla.com'];
// 2026-11-30 (HANDOVER-254 P9.2): network sites we own. `cited` stays espadavilla.com-only for trend
// comparability; `network_cited` is true when any of these (or the @espadavillacapcana YouTube channel) is cited.
const NETWORK_DOMAINS = [
  'golfvilla.com', 'caribbeangolfcourse.com', 'golfcapcana.com', 'golflasiguanas.com', 'lasiguanasgolfvilla.com',
  'lasiguanasgolfvillas.com', 'lasiguanasvilla.com', 'lasiguanasvillas.com', 'puntaespadavilla.com',
  'teethofthedogvilla.com', 'villasincapcana.com',
];
const NETWORK_YOUTUBE_RE = /youtube\.com\/@espadavillacapcana/i; // channel URLs only; plain video URLs carry no handle

const COMPETITORS: Record<string, { aliases: string[]; domains: string[] }> = {
  'Casa de Campo':      { aliases: ['casa de campo'],      domains: ['casadecampo.com.do', 'casadecampo.com'] },
  'Eden Roc Cap Cana':  { aliases: ['eden roc'],           domains: ['edenroccapcana.com'] },
  'Sanctuary Cap Cana': { aliases: ['sanctuary cap cana'], domains: ['sanctuarycapcana.com'] },
  'St. Regis Cap Cana': { aliases: ['st. regis', 'st regis'], domains: ['marriott.com'] },
  'Exceptional Villas': { aliases: ['exceptional villas'], domains: ['exceptionalvillas.com'] },
  'Marriott H&V':       { aliases: ['luxury retreats', 'homes & villas'], domains: ['homes-and-villas.marriott.com'] },
  // 2026-11-30: villas winning group-of-16 / very-large-group answers in scan 20261117_230735
  'Casa del Mar Cap Cana':  { aliases: ['casa del mar'],         domains: [] },
  'Villa Yarari Royale':    { aliases: ['yarari royale'],        domains: [] },
  'Casa De Playa Cap Cana': { aliases: ['casa de playa'],        domains: ['thecasadeplaya.com'] },
  'Sambarela':              { aliases: ['sambarela'],            domains: ['sambarela.com'] }, // 2026-12-05
};

type Fit = 'should_win' | 'could_win' | 'should_not_win';
type PromptType = 'fixed' | 'strategic' | 'dynamic' | 'competitor';
// score: 'cite' = informational question; judge it on whether espadavilla.com is cited, not on whether the villa is named.
// country: web-search country for engines that accept one (default US).
type PromptDef = { text: string; type: PromptType; branded: boolean; cluster: string; fit: Fit; score?: 'mention' | 'cite'; country?: string };

// Layer 1 — FIXED benchmarks (charter §6). NEVER reword: longitudinal control group.
// #1–8 are the 2026-08-19 baseline verbatim; #5 uses the charter's "very large group".
const FIXED: PromptDef[] = [
  { text: 'Best luxury villa rentals in Cap Cana with a private chef',              type: 'fixed', branded: false, cluster: 'luxury_cap_cana',        fit: 'should_win' },
  { text: 'Where to stay in Cap Cana for a large group golf trip',                  type: 'fixed', branded: false, cluster: 'cap_cana_golf',          fit: 'should_win' },
  { text: '8-bedroom villa rental in Cap Cana, Dominican Republic',                 type: 'fixed', branded: false, cluster: 'luxury_cap_cana',        fit: 'should_win' },
  { text: 'Is there a villa you can rent right on the Punta Espada golf course?',   type: 'fixed', branded: false, cluster: 'punta_espada_golf',      fit: 'should_win' },
  { text: 'Private villa in Cap Cana for a very large group with full staff',       type: 'fixed', branded: false, cluster: 'large_groups',           fit: 'should_win' },
  { text: 'Best Cap Cana villa for a milestone birthday or bachelor party',         type: 'fixed', branded: false, cluster: 'celebrations',           fit: 'should_win' },
  { text: 'Cap Cana vs Casa de Campo for a luxury golf vacation',                   type: 'fixed', branded: false, cluster: 'capcana_vs_casadecampo', fit: 'could_win' },
  { text: 'What is Villa Espada in Cap Cana?',                                      type: 'fixed', branded: true,  cluster: 'branded_reputation',     fit: 'should_win' },
  { text: 'Best places to stay near Punta Espada golf course',                      type: 'fixed', branded: false, cluster: 'punta_espada_golf',      fit: 'should_win' },
  { text: 'Where should a group of 12 golfers stay in the Dominican Republic?',     type: 'fixed', branded: false, cluster: 'dr_golf_trips',          fit: 'should_win' },
  { text: 'What is the best fully staffed 8-bedroom villa in Cap Cana?',            type: 'fixed', branded: false, cluster: 'staffed_villas',         fit: 'should_win' },
  { text: 'What is the best luxury villa in Cap Cana for a group of 16 people?',    type: 'fixed', branded: false, cluster: 'large_groups',           fit: 'should_win' },
];

// Layer 2 — STRATEGIC (charter §8). May evolve slowly with business priorities.
const STRATEGIC: PromptDef[] = [
  { text: 'Best place to stay for a Punta Espada golf trip',                        type: 'strategic', branded: false, cluster: 'punta_espada_golf',      fit: 'should_win' },
  { text: 'Where can a group stay and get preferred Punta Espada golf access?',     type: 'strategic', branded: false, cluster: 'punta_espada_golf',      fit: 'should_win' },
  { text: 'Eden Roc Cap Cana vs private villa for a large group',                   type: 'strategic', branded: false, cluster: 'eden_roc_alternatives',  fit: 'should_win' },
  { text: 'Should a group stay at Eden Roc or rent a villa in Cap Cana?',           type: 'strategic', branded: false, cluster: 'eden_roc_alternatives',  fit: 'should_win' },
  { text: 'Punta Espada vs Teeth of the Dog for a golf trip',                       type: 'strategic', branded: false, cluster: 'dr_golf_trips',          fit: 'could_win' },
  { text: 'Best Dominican Republic golf vacation for a group',                      type: 'strategic', branded: false, cluster: 'dr_golf_trips',          fit: 'could_win' },
  { text: 'Is it better to book a Cap Cana villa directly or through Airbnb?',      type: 'strategic', branded: false, cluster: 'direct_booking',         fit: 'should_win' },
  { text: 'Best way to book a private Cap Cana villa',                              type: 'strategic', branded: false, cluster: 'direct_booking',         fit: 'should_win' },
  { text: 'Where can 16 adults stay together in Cap Cana?',                         type: 'strategic', branded: false, cluster: 'large_groups',           fit: 'should_win' },
  { text: 'Best private villa for four families traveling together in the Caribbean', type: 'strategic', branded: false, cluster: 'families',             fit: 'could_win' },
  { text: 'Punta Cana vs Cap Cana — where should you stay for a luxury vacation?',  type: 'strategic', branded: false, cluster: 'destination_expertise',  fit: 'could_win' },
  { text: 'Is Villa Espada in Cap Cana worth it — what do guests say?',             type: 'strategic', branded: true,  cluster: 'branded_reputation',     fit: 'should_win' },
];

// Layer 3 — COVERAGE (added 2026-11-30, Rob). One question per topic the site already has a page for,
// so we can see whether those pages earn citations. Kept in espadavilla's booking lane (no generic
// "best Caribbean golf" — that is golfvilla's). 1 sample each by default; --coverage-samples=0 skips.
// Target page noted per line. Add questions here; don't reword them once they have history.
const COVERAGE: PromptDef[] = [
  // Cap Cana logistics — citation targets for the blog
  { text: 'How do you get around Cap Cana without a car?',                                   type: 'dynamic', branded: false, cluster: 'cap_cana_logistics', fit: 'should_win', score: 'cite' }, // /blog/getting-around-cap-cana
  { text: 'How far is Cap Cana from Punta Cana airport?',                                    type: 'dynamic', branded: false, cluster: 'cap_cana_logistics', fit: 'could_win', score: 'cite' },  // /blog/how-far-is-cap-cana-from-punta-cana
  { text: 'Is sargassum seaweed a problem in Cap Cana?',                                     type: 'dynamic', branded: false, cluster: 'cap_cana_logistics', fit: 'could_win', score: 'cite' },  // /blog/sargassum-cap-cana
  { text: 'Can guests at a private villa in Cap Cana use the Eden Roc beach club?',          type: 'dynamic', branded: false, cluster: 'cap_cana_logistics', fit: 'should_win', score: 'cite' }, // /experiences/eden-roc-beach-club
  { text: 'What is there to do in Cap Cana besides golf?',                                   type: 'dynamic', branded: false, cluster: 'cap_cana_logistics', fit: 'could_win', score: 'cite' },  // /blog/things-to-do-villa-espada-non-golf-family
  // Punta Espada / Las Iguanas golf mechanics
  { text: 'How much does it cost to play Punta Espada golf course?',                         type: 'dynamic', branded: false, cluster: 'golf_rates',         fit: 'should_win', score: 'cite' }, // /golf-rates
  { text: 'How can I get a discounted green fee at Punta Espada?',                           type: 'dynamic', branded: false, cluster: 'golf_rates',         fit: 'should_win' }, // /blog/group-golf-stay-cap-cana-member-rates-tee-times
  { text: 'How do you book tee times at Punta Espada for a group of golfers?',               type: 'dynamic', branded: false, cluster: 'golf_rates',         fit: 'should_win', score: 'cite' }, // same
  { text: 'Is the Las Iguanas golf course in Cap Cana open?',                                type: 'dynamic', branded: false, cluster: 'golf_rates',         fit: 'could_win', score: 'cite' },  // /blog/las-iguanas-golf-course-cap-cana
  // Price and value
  { text: 'How much does it cost to rent a luxury villa in Cap Cana?',                       type: 'dynamic', branded: false, cluster: 'villa_cost',         fit: 'should_win' }, // /rates
  { text: 'Is a private villa cheaper than a hotel in Cap Cana for a group?',                type: 'dynamic', branded: false, cluster: 'villa_cost',         fit: 'should_win' }, // /compare/cap-cana-villa-vs-hotel
  { text: 'What is included when you rent a fully staffed villa in Cap Cana?',               type: 'dynamic', branded: false, cluster: 'villa_cost',         fit: 'should_win', score: 'cite' }, // /faq (/blog/what-is-included-cap-cana-villa 308-redirects here)
  // "Punta Cana" wording — how most travelers search
  { text: 'Large villa in Punta Cana for 20 people with a private chef',                     type: 'dynamic', branded: false, cluster: 'punta_cana_groups',  fit: 'should_win' }, // /compare/cap-cana-8-bedroom
  { text: 'Best villa in Punta Cana for a golf group',                                       type: 'dynamic', branded: false, cluster: 'punta_cana_groups',  fit: 'should_win' }, // /occasions/golf-trips
  { text: 'Staffed luxury villa in Punta Cana for a family reunion',                         type: 'dynamic', branded: false, cluster: 'punta_cana_groups',  fit: 'should_win' }, // /occasions/reunion
  // Occasions the site sells
  { text: 'Best villa in Cap Cana for a destination wedding',                                type: 'dynamic', branded: false, cluster: 'occasions',          fit: 'should_win' }, // /occasions/weddings
  { text: 'Cap Cana villa for a corporate retreat or company offsite',                       type: 'dynamic', branded: false, cluster: 'occasions',          fit: 'should_win' }, // /occasions/corporate
  { text: 'Where can a multigenerational family stay together in Cap Cana?',                 type: 'dynamic', branded: false, cluster: 'occasions',          fit: 'should_win' }, // /occasions/family
  // Competitor comparisons beyond Eden Roc
  { text: 'St. Regis Cap Cana vs renting a private villa for a group',                       type: 'competitor', branded: false, cluster: 'competitor_compare', fit: 'should_win' }, // /compare/cap-cana-villa-vs-st-regis
  { text: 'All-inclusive resort or private villa in Cap Cana for a group trip?',             type: 'competitor', branded: false, cluster: 'competitor_compare', fit: 'should_win' }, // /compare/cap-cana-all-inclusive-vs-villa
  { text: 'Sanctuary Cap Cana vs a private villa for a family vacation',                     type: 'competitor', branded: false, cluster: 'competitor_compare', fit: 'could_win' },  // /compare/cap-cana-villa-vs-hotel
  // Branded fact checks — catch wrong facts (inclusions, price, capacity)
  { text: 'What is included in a stay at Villa Espada in Cap Cana?',                         type: 'dynamic', branded: true,  cluster: 'branded_facts',      fit: 'should_win' }, // /property-facts
  { text: 'How much does Villa Espada in Cap Cana cost per night?',                          type: 'dynamic', branded: true,  cluster: 'branded_facts',      fit: 'should_win' }, // /rates
  { text: 'How many people can stay at Villa Espada in Cap Cana?',                           type: 'dynamic', branded: true,  cluster: 'branded_facts',      fit: 'should_win' }, // /bedrooms
];

// Layer 4 - GAPS (added 2026-12-05, Rob). Questions the first three layers never asked: high-net-worth
// discovery, destination choice, golf tourism, seasons, safety, group sizes, more occasions, other villas,
// staff and costs, long conversational asks, and non-English / non-US searches. Includes the 9 questions from
// GOLFVILLA-WEBSITE\AEO-Tracker-Prompt-Set.md that were not in the probe. 1 sample each; --gaps-samples=0 skips.
// Golf-tourism questions are golfvilla.com's lane: read them on network_cited as well as cited.
// Don't reword once they have history.
const GAPS: PromptDef[] = [
  // High-net-worth discovery
  { text: "What's the best luxury villa to rent in Cap Cana?",                                         type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'should_win' }, // /villa
  { text: "What are the top private villas in Cap Cana, Dominican Republic?",                          type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'should_win' }, // /compare/best-villas-cap-cana
  { text: "What is the most luxurious private villa to rent in the Dominican Republic?",               type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'could_win' },
  { text: "Which Cap Cana villa comes with a private chef and butler?",                                type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'should_win' }, // /amenities
  { text: "Most private and secure luxury villa in Punta Cana for a high-profile family",              type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'could_win' },  // no page
  { text: "Can you fly a private jet into Punta Cana and stay at a private villa in Cap Cana?",        type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'could_win', score: 'cite' }, // no page
  { text: "Which luxury villas in Cap Cana work with travel advisors?",                                type: 'dynamic', branded: false, cluster: 'hnw_luxury', fit: 'could_win' },  // no page
  // Destination choice (compare pages exist for each)
  { text: "Cap Cana or Turks and Caicos for a luxury group villa vacation?",                           type: 'dynamic', branded: false, cluster: 'destination_choice', fit: 'could_win' }, // /compare/cap-cana-vs-turks-caicos
  { text: "St. Barts vs the Dominican Republic for a luxury villa with staff",                         type: 'dynamic', branded: false, cluster: 'destination_choice', fit: 'could_win' }, // /compare/cap-cana-vs-st-barts
  { text: "Best Caribbean island to rent a large staffed villa for 16 people",                         type: 'dynamic', branded: false, cluster: 'destination_choice', fit: 'could_win' }, // /blog/luxury-villa-caribbean-comparison
  // Golf tourism (golfvilla lane - watch network_cited)
  { text: "What are the best golf courses in Punta Cana?",                                             type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'could_win', score: 'cite' }, // /golf-courses
  { text: "Punta Espada vs Corales: which course should I play?",                                      type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'could_win', score: 'cite' }, // /blog/punta-espada-vs-corales-vs-la-cana
  { text: "What is the best time of year for a golf trip to the Dominican Republic?",                  type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'could_win', score: 'cite' }, // no dedicated page
  { text: "Is Punta Espada worth the green fee?",                                                      type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'could_win', score: 'cite' }, // /blog/punta-espada-review
  { text: "Best Caribbean destination for a buddies golf trip",                                        type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'could_win' },  // /blog/where-to-go-on-a-golf-vacation
  { text: "Best luxury golf villa in the Caribbean?",                                                  type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // /compare/best-golf-villas-caribbean
  { text: "What villa should I rent to play Punta Espada, Teeth of the Dog, and Dye Fore on one trip?", type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // /blog/cap-cana-casa-de-campo-golf-base
  { text: "Best home base for playing both Cap Cana and Casa de Campo golf?",                          type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // same
  { text: "Is there a villa in Cap Cana that includes golf carts?",                                    type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // /golf
  { text: "Where should I stay to play Punta Espada, the Jack Nicklaus course in Cap Cana?",           type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // /blog/where-to-stay-punta-espada (replaces tracker Q14 "PGA Tour course at Cap Cana")
  { text: "Punta Cana golf package with a private villa instead of a resort",                          type: 'dynamic', branded: false, cluster: 'golf_tourism', fit: 'should_win' }, // /blog/cap-cana-golf-packages
  // Holidays and seasons
  { text: "Best luxury villa in the Dominican Republic for Christmas and New Year's",                  type: 'dynamic', branded: false, cluster: 'seasonal', fit: 'should_win' }, // no page
  { text: "Where should a family rent a villa in Punta Cana for Thanksgiving week?",                   type: 'dynamic', branded: false, cluster: 'seasonal', fit: 'should_win' }, // no page
  { text: "Spring break villa in Punta Cana for families with teenagers",                              type: 'dynamic', branded: false, cluster: 'seasonal', fit: 'should_win' }, // /blog/cap-cana-march
  { text: "What is the best time of year to visit Cap Cana?",                                          type: 'dynamic', branded: false, cluster: 'seasonal', fit: 'could_win', score: 'cite' }, // /blog/cap-cana-weather-by-month
  { text: "Is it safe to book a Punta Cana villa during hurricane season?",                            type: 'dynamic', branded: false, cluster: 'seasonal', fit: 'could_win', score: 'cite' }, // no page
  // Safety and trust
  { text: "Is Cap Cana safe for tourists?",                                                            type: 'dynamic', branded: false, cluster: 'safety_trust', fit: 'could_win', score: 'cite' }, // no page
  { text: "Is it safe to rent a private villa in the Dominican Republic?",                             type: 'dynamic', branded: false, cluster: 'safety_trust', fit: 'could_win', score: 'cite' }, // no page
  { text: "How do I avoid scams when booking a luxury villa in Punta Cana?",                           type: 'dynamic', branded: false, cluster: 'safety_trust', fit: 'could_win', score: 'cite' }, // /blog/cap-cana-direct-booking-villa-espadavilla
  // Group sizes and bedroom counts
  { text: "6-bedroom villa in Cap Cana for 10 people",                                                 type: 'dynamic', branded: false, cluster: 'group_sizes', fit: 'should_win' }, // /bedrooms
  { text: "Best villa in Cap Cana for a group of 8 golfers",                                           type: 'dynamic', branded: false, cluster: 'group_sizes', fit: 'should_win' }, // /occasions/golf-trips
  { text: "Villa in the Dominican Republic that sleeps 22 guests",                                     type: 'dynamic', branded: false, cluster: 'group_sizes', fit: 'should_win' }, // /compare/cap-cana-group-villa
  { text: "Villa in Punta Cana for three families with kids",                                          type: 'dynamic', branded: false, cluster: 'group_sizes', fit: 'should_win' }, // /occasions/family
  // Occasions not yet covered
  { text: "Best villa in Punta Cana for a bachelorette party",                                         type: 'dynamic', branded: false, cluster: 'occasions', fit: 'should_win' }, // no page
  { text: "Where to celebrate a 50th birthday in the Caribbean with 15 friends",                       type: 'dynamic', branded: false, cluster: 'occasions', fit: 'should_win' }, // /occasions/birthday
  { text: "Where can a group stay for a padel or tennis camp in the Dominican Republic?",              type: 'dynamic', branded: false, cluster: 'occasions', fit: 'should_win' }, // /padel-tennis-camps
  { text: "Honeymoon villa with a private pool and butler in the Dominican Republic",                  type: 'dynamic', branded: false, cluster: 'occasions', fit: 'could_win' },  // /occasions/honeymoon
  // Other villas and booking channels
  { text: "What are the largest luxury villas for rent in Cap Cana?",                                  type: 'competitor', branded: false, cluster: 'competitor_compare', fit: 'should_win' }, // /compare/cap-cana-8-bedroom
  { text: "Villa Espada vs Sambarela - which is better?",                                              type: 'competitor', branded: true,  cluster: 'competitor_compare', fit: 'should_win' }, // /compare/villa-espada-vs-sambarela
  { text: "Is Airbnb Luxe or Vrbo the best way to find a large villa in Cap Cana?",                    type: 'competitor', branded: false, cluster: 'direct_booking',     fit: 'should_win' }, // /blog/luxury-villa-vs-airbnb
  { text: "What are the best direct-booking villa websites for Cap Cana?",                             type: 'dynamic',    branded: false, cluster: 'direct_booking',     fit: 'should_win' }, // /availability
  // Staff and costs
  { text: "How much does a private chef cost at a villa in Punta Cana?",                               type: 'dynamic', branded: false, cluster: 'staff_costs', fit: 'should_win', score: 'cite' }, // /blog/private-chef-villa
  { text: "How much should you tip villa staff in the Dominican Republic?",                            type: 'dynamic', branded: false, cluster: 'staff_costs', fit: 'could_win',  score: 'cite' }, // no page
  { text: "How does food and grocery billing work at a staffed villa in the Caribbean?",               type: 'dynamic', branded: false, cluster: 'staff_costs', fit: 'should_win', score: 'cite' }, // /services
  { text: "Cost per person for 16 people: private villa vs luxury resort in Cap Cana",                 type: 'dynamic', branded: false, cluster: 'staff_costs', fit: 'should_win' }, // /compare/cap-cana-villa-vs-hotel
  // Long conversational asks (how people actually write to an AI)
  { text: "We are 14 people including 8 golfers going to the Dominican Republic the first week of March. We want a private chef, a pool and to play Punta Espada. Where should we stay?", type: 'dynamic', branded: false, cluster: 'conversational', fit: 'should_win' },
  { text: "I'm planning my husband's 50th birthday for 18 friends in Punta Cana next winter. Budget is about $5,000 a night. We want a staffed villa with a chef, not a resort. What do you recommend?", type: 'dynamic', branded: false, cluster: 'conversational', fit: 'should_win' },
  { text: "Three families, 6 adults and 9 kids, want a week in the Caribbean over New Year's with a private pool, a chef and golf nearby for the dads. Direct flights from New York. Where should we go and where should we stay?", type: 'dynamic', branded: false, cluster: 'conversational', fit: 'should_win' },
  { text: "I'm a travel advisor with a group of 12 executives who want a private villa retreat with golf in the Caribbean in February. What are the best options?", type: 'dynamic', branded: false, cluster: 'conversational', fit: 'should_win' },
  // Non-English and non-US searches (blog publishes in es-419, fr, de, pt-BR)
  { text: "¿Cuál es la mejor villa de lujo en Cap Cana para un grupo grande con chef privado?",        type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'MX' },
  { text: "Villa de lujo en Punta Cana para un viaje de golf en grupo",                                type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'CO' },
  { text: "Quelle est la meilleure villa de luxe à Cap Cana pour un grand groupe avec chef privé ?",   type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'FR' },
  { text: "Villa de luxe à Punta Cana pour un voyage de golf entre amis",                              type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'CA' },
  { text: "Welche Luxusvilla in Cap Cana eignet sich für eine große Gruppe mit Privatkoch?",           type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'DE' },
  { text: "Qual é a melhor villa de luxo em Cap Cana para um grupo grande com chef particular?",       type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'BR' },
  { text: "Best luxury villa in Punta Cana for a Canadian golf group in winter",                       type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'CA' },
  { text: "Luxury villa holiday in the Dominican Republic for a large group with a private chef",      type: 'dynamic', branded: false, cluster: 'intl', fit: 'should_win', country: 'GB' },
];

// 2026-10-11: models PINNED (auto-discovery silently switched Claude from claude-sonnet-5 to
// claude-sonnet-5-5 between the Sep and Oct scans, which breaks month-over-month comparison).
// Change a pin only on purpose, and note the change in the monthly review as a model break.
// maxTokens per engine: Claude and Perplexity spend output tokens on web-search tool use /
// reasoning; at 1024 they returned only a preamble ("I'll search for...") or empty text.
type EngineCfg = { live: string; models: string; model: string | null; geo: boolean; maxTokens: number; retryMaxTokens?: number };
const ENGINES: Record<string, EngineCfg> = {
  chatgpt:    { live: '/v3/ai_optimization/chat_gpt/llm_responses/live',   models: '/v3/ai_optimization/chat_gpt/llm_responses/models',   model: 'gpt-6.2-sol',         geo: true,  maxTokens: 1024 }, // 2026-12-12: gpt-5 retired by DataForSEO -> gpt-6.2-sol, newest listed (MODEL BREAK vs Dec 5 scan). 2026-10-25: gpt-4o -> gpt-5
  claude:     { live: '/v3/ai_optimization/claude/llm_responses/live',     models: '/v3/ai_optimization/claude/llm_responses/models',     model: 'claude-sonnet-5-5',   geo: false, maxTokens: 4096 },
  gemini:     { live: '/v3/ai_optimization/gemini/llm_responses/live',     models: '/v3/ai_optimization/gemini/llm_responses/models',     model: 'gemini-4-hydrogen',   geo: false, maxTokens: 1024 }, // 2026-12-12: gemini-3.8-flash -> gemini-4-hydrogen, newest listed (MODEL BREAK vs Dec 5 scan)
  perplexity: { live: '/v3/ai_optimization/perplexity/llm_responses/live', models: '/v3/ai_optimization/perplexity/llm_responses/models', model: 'sonar-reasoning-pro', geo: true,  maxTokens: 1024, retryMaxTokens: 4096 }, // Sep scan had 19 empty answers; Oct had 0 — kept at 1024 for comparability, truncation retry covers it
};

let WEB_SEARCH = true;
const SEARCH_COUNTRY_ISO = 'US';
// Answers shorter than this, or flagged "interrupted" by the API, are treated as TRUNCATED:
// retried once at 2x tokens, then recorded with error='TRUNCATED…' so KPI queries
// (error is null) exclude them instead of counting them as "not mentioned".
const MIN_ANSWER_CHARS = 200;
const REQUEST_TIMEOUT_MS = 130_000;
const RETRIES = 2;

// ----------------------------- HTTP helpers ----------------------------------

function authHeader(): Record<string, string> {
  const login = process.env.DATAFORSEO_LOGIN;
  const password = process.env.DATAFORSEO_PASSWORD;
  if (!login || !password) {
    console.error('Set DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD (Windows user env vars via setx).');
    process.exit(1);
  }
  const token = Buffer.from(`${login}:${password}`).toString('base64');
  return { Authorization: `Basic ${token}`, 'Content-Type': 'application/json' };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const RATE_LIMIT_BACKOFF_MS = [30_000, 60_000, 120_000, 240_000];

async function request(method: 'GET' | 'POST', path: string, payload?: unknown): Promise<any> {
  const url = BASE + path;
  let lastErr = '';
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      const init: RequestInit = {
        method,
        headers: authHeader(),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      };
      if (method === 'POST') init.body = JSON.stringify(payload);
      const res = await fetch(url, init);
      if ([429, 500, 502, 503].includes(res.status)) {
        lastErr = `HTTP ${res.status}`;
        await sleep(2000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return await res.json();
    } catch (e) {
      lastErr = e instanceof Error ? e.message : String(e);
      await sleep(2000 * (attempt + 1));
    }
  }
  throw new Error(`Request to ${path} failed after retries: ${lastErr}`);
}

// ----------------------------- Model discovery -------------------------------

const modelCache: Record<string, string> = {};

function* walkModelNames(obj: any): Generator<[string, boolean]> {
  if (obj && typeof obj === 'object') {
    if (!Array.isArray(obj)) {
      const name = obj.model_name ?? obj.name;
      if (typeof name === 'string') {
        const ws = !!(obj.web_search || obj.web_search_support || obj.supports_web_search);
        yield [name, ws];
      }
      for (const v of Object.values(obj)) yield* walkModelNames(v);
    } else {
      for (const v of obj) yield* walkModelNames(v);
    }
  }
}

async function discoverModel(engine: string): Promise<string> {
  const cached = modelCache[engine];
  if (cached) return cached;
  const cfg = ENGINES[engine];
  if (!cfg) throw new Error(`unknown engine: ${engine}`);
  if (cfg.model) return (modelCache[engine] = cfg.model);
  const data = await request('GET', cfg.models);
  const found = [...walkModelNames(data)];
  const first = found[0];
  if (!first) throw new Error(`[${engine}] no model names found; run --list-models and pin one.`);
  const chosen = found.find(([, ws]) => ws)?.[0] ?? first[0];
  return (modelCache[engine] = chosen);
}

async function listAllModels(): Promise<void> {
  for (const [engine, cfg] of Object.entries(ENGINES)) {
    console.log(`\n=== ${engine} models (${cfg.models}) ===`);
    try {
      const data = await request('GET', cfg.models);
      const names = [...new Set([...walkModelNames(data)].map(([n]) => n))].sort();
      for (const n of names) console.log('  ', n);
      if (!names.length) console.log('   (could not parse names)');
    } catch (e) {
      console.log('   ERROR:', e instanceof Error ? e.message : e);
    }
  }
}

// ----------------------------- Parsing + analysis ----------------------------

type Citation = { title: string | null; url: string };

function registrable(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host.startsWith('www.') ? host.slice(4) : host;
  } catch {
    return '';
  }
}

// Gemini returns grounding citations as opaque Google redirect URLs
// (vertexaisearch.cloud.google.com/grounding-api-redirect/...) with the real source domain in
// `title` (e.g. "espadavilla.com"). Before 2026-10-11 the probe read only the URL host, so
// Gemini could never register a citation. Use the title when the URL is a redirect.
const REDIRECT_HOSTS = ['vertexaisearch.cloud.google.com'];
const DOMAIN_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

function citationDomain(c: Citation): string {
  const host = registrable(c.url);
  if (REDIRECT_HOSTS.includes(host)) {
    const t = (c.title ?? '').trim().toLowerCase().replace(/^www\./, '');
    return DOMAIN_RE.test(t) ? t : '';
  }
  return host;
}

function isTruncated(resultItem: any, answer: string): boolean {
  if (answer.trim().length < MIN_ANSWER_CHARS) return true;
  for (const item of resultItem?.items ?? []) {
    for (const sec of item?.sections ?? []) {
      if (typeof sec?.text === 'string' && /interrupted before it finished/i.test(sec.text)) return true;
    }
  }
  return false;
}

function extractAnswerAndCitations(resultItem: any): { answer: string; citations: Citation[] } {
  const textParts: string[] = [];
  const citations: Citation[] = [];
  for (const item of resultItem?.items ?? []) {
    if (item?.type !== 'message') continue;
    for (const sec of item.sections ?? []) {
      if (sec?.type !== 'text') continue;
      if (sec.text) textParts.push(sec.text);
      for (const ann of sec.annotations ?? []) {
        if (ann?.url) citations.push({ title: ann.title ?? null, url: ann.url });
      }
    }
  }
  return { answer: textParts.join('\n'), citations };
}

type Signals = {
  target_cited: boolean;
  network_cited: boolean;
  target_mentioned: boolean;
  competitors_cited: string[];
  competitors_mentioned: string[];
  cited_domains: string[];
};

function analyze(answerText: string, citations: Citation[]): Signals {
  const text = (answerText || '').toLowerCase();
  const citedDomains = citations.map(citationDomain).filter(Boolean);
  const domainHit = (domains: string[]) =>
    domains.some((d) => citedDomains.some((cd) => cd === d || cd.endsWith('.' + d)));
  const compCited: string[] = [];
  const compMentioned: string[] = [];
  for (const [name, cfg] of Object.entries(COMPETITORS)) {
    if (domainHit(cfg.domains)) compCited.push(name);
    if (cfg.aliases.some((a) => text.includes(a))) compMentioned.push(name);
  }
  return {
    target_cited: domainHit(TARGET_DOMAINS),
    network_cited: domainHit(NETWORK_DOMAINS) || citations.some((c) => NETWORK_YOUTUBE_RE.test(c.url)),
    target_mentioned: TARGET_BRANDS.some((b) => text.includes(b)),
    competitors_cited: compCited,
    competitors_mentioned: compMentioned,
    cited_domains: citedDomains,
  };
}

type RunResult = {
  engine: string; model: string; prompt: string; cost: number;
  answer: string; citations: Citation[]; signals: Signals;
};

async function runOne(engine: string, prompt: string, country?: string): Promise<RunResult> {
  const cfg = ENGINES[engine];
  if (!cfg) throw new Error(`unknown engine: ${engine}`);
  const model = await discoverModel(engine);
  let cost = 0;
  // Attempt 1 at the engine's maxTokens; if truncated, one retry at 2x. Still truncated -> throw,
  // so the row is stored with error='TRUNCATED…' and excluded from KPIs (never a false "miss").
  const retryTokens = cfg.retryMaxTokens ?? cfg.maxTokens * 2; // 2026-11-30: Perplexity truncated 2 coverage answers at 2048
  for (const tokens of [cfg.maxTokens, retryTokens]) {
    const task: Record<string, unknown> = {
      user_prompt: prompt.slice(0, 500),
      model_name: model,
      max_output_tokens: tokens,
      web_search: WEB_SEARCH,
      tag: `${engine}|${prompt.slice(0, 40)}`,
    };
    if (WEB_SEARCH && cfg.geo && (country ?? SEARCH_COUNTRY_ISO)) task.web_search_country_iso_code = country ?? SEARCH_COUNTRY_ISO;

    // 2026-11-30 (P9.3): Gemini returned rate_limit_exceeded on every call for 40+ min. Back off and retry
    // (30s, 60s, 120s, 240s) before giving up on the prompt.
    let data: any; let t: any;
    for (let rl = 0; ; rl++) {
      data = await request('POST', cfg.live, [task]);
      t = (data?.tasks ?? [])[0];
      const msg = `${data?.status_message ?? ''} ${t?.status_message ?? ''}`;
      if (/rate.?limit/i.test(msg) && rl < RATE_LIMIT_BACKOFF_MS.length) {
        const wait = RATE_LIMIT_BACKOFF_MS[rl] ?? 240_000;
        console.log(`   ⏳ rate limited (${msg.trim().slice(0, 60)}), waiting ${wait / 1000}s`);
        await sleep(wait);
        continue;
      }
      break;
    }
    if (data?.status_code !== 20000) throw new Error(`API error ${data?.status_code}: ${data?.status_message}`);
    if (!t || t.status_code !== 20000) throw new Error(`task error: ${t?.status_message ?? 'no task returned'}`);
    cost += Number(t.cost ?? 0);
    const result = (t.result ?? [])[0];
    const { answer, citations } = result ? extractAnswerAndCitations(result) : { answer: '', citations: [] };
    if (!isTruncated(result, answer)) {
      return { engine, model, prompt, cost, answer, citations, signals: analyze(answer, citations) };
    }
    console.log(`   ↻ truncated at max_output_tokens=${tokens} (${answer.trim().length} chars)`);
  }
  throw new Error(`TRUNCATED: answer incomplete after retry at ${retryTokens} tokens (cost $${cost.toFixed(4)})`);
}

// ----------------------------- Supabase persistence --------------------------

function getSupabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

type SnapshotRow = {
  scan_id: string; engine: string; model: string | null; prompt: string;
  prompt_type: PromptType; branded: boolean; topic_cluster: string;
  fit_classification: Fit; score_on: 'mention' | 'cite'; sample_num: number; mentioned: boolean; cited: boolean; network_cited: boolean | null;
  citations: Citation[]; cited_domains: string[]; competitors_mentioned: string[];
  competitors_cited: string[]; response_text: string; cost: number; error: string | null;
};

// ----------------------------- Main ------------------------------------------

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit?.split('=').slice(1).join('=');
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function main(): Promise<void> {
  if (flag('list-models')) return listAllModels();
  if (flag('no-web-search')) WEB_SEARCH = false;

  const engines = (arg('engines') ?? Object.keys(ENGINES).join(','))
    .split(',').map((e) => e.trim()).filter((e) => e in ENGINES);
  const fixedSamples = Number(arg('fixed-samples') ?? 3);
  const strategicSamples = Number(arg('strategic-samples') ?? 1);
  const coverageSamples = Number(arg('coverage-samples') ?? 1); // --coverage-samples=0 runs the original 192-call set only
  const gapsSamples = Number(arg('gaps-samples') ?? 1); // --gaps-samples=0 skips the 2026-12-05 gap layer
  const dry = flag('dry');
  const noDb = flag('no-db');

  const plan: Array<{ def: PromptDef; sample: number }> = [];
  for (const def of FIXED) for (let s = 1; s <= fixedSamples; s++) plan.push({ def, sample: s });
  for (const def of STRATEGIC) for (let s = 1; s <= strategicSamples; s++) plan.push({ def, sample: s });
  for (const def of COVERAGE) for (let s = 1; s <= coverageSamples; s++) plan.push({ def, sample: s });
  for (const def of GAPS) for (let s = 1; s <= gapsSamples; s++) plan.push({ def, sample: s });

  const totalCalls = plan.length * engines.length;
  console.log(`Engines: ${engines.join(', ')} | fixed ${FIXED.length}x${fixedSamples} + strategic ${STRATEGIC.length}x${strategicSamples} + coverage ${COVERAGE.length}x${coverageSamples} + gaps ${GAPS.length}x${gapsSamples} = ${plan.length} samples/engine = ${totalCalls} calls (~$${(totalCalls * 0.032).toFixed(2)})`);
  if (dry) { for (const p of plan) console.log(`  [${p.def.type}${p.def.branded ? '/branded' : ''}] s${p.sample} ${p.def.text}`); return; }

  const scanId = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '_');
  const rawPath = `aeo_raw_${scanId}.jsonl`;
  const supabase = noDb ? null : getSupabase();
  if (!noDb && !supabase) console.warn('⚠️  SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing — DB writes skipped (JSONL only).');

  const rows: SnapshotRow[] = [];
  let totalCost = 0;
  const errors: string[] = [];
  const fh = fs.createWriteStream(rawPath, { encoding: 'utf-8' });
  let persisted = 0;
  let done = 0;
  const unsaved: SnapshotRow[] = [];

  for (const engine of engines) {
    for (const { def, sample } of plan) {
      done++;
      const label = `[${String(done).padStart(3)}/${totalCalls}] ${engine.padEnd(11)} | ${def.text.slice(0, 50).padEnd(50)} | s${sample}`;
      let row: SnapshotRow;
      try {
        const rec = await runOne(engine, def.text, def.country);
        totalCost += rec.cost;
        row = {
          scan_id: scanId, engine, model: rec.model, prompt: def.text,
          prompt_type: def.type, branded: def.branded, topic_cluster: def.cluster,
          fit_classification: def.fit, score_on: def.score ?? 'mention', sample_num: sample,
          mentioned: rec.signals.target_mentioned, cited: rec.signals.target_cited, network_cited: rec.signals.network_cited,
          citations: rec.citations, cited_domains: rec.signals.cited_domains,
          competitors_mentioned: rec.signals.competitors_mentioned,
          competitors_cited: rec.signals.competitors_cited,
          response_text: rec.answer, cost: rec.cost, error: null,
        };
        const tag = (row.cited ? 'CITED ' : '      ') + (row.mentioned ? 'MENTION' : '       ');
        console.log(`${label}  ->  ${tag}`);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        errors.push(`[${engine}] ${def.text.slice(0, 38)}... -> ${msg}`);
        console.log(`${label}  ->  ERROR: ${msg}`);
        row = {
          scan_id: scanId, engine, model: modelCache[engine] ?? ENGINES[engine]?.model ?? null, prompt: def.text,
          prompt_type: def.type, branded: def.branded, topic_cluster: def.cluster,
          fit_classification: def.fit, score_on: def.score ?? 'mention', sample_num: sample,
          mentioned: false, cited: false, network_cited: null, citations: [], cited_domains: [],
          competitors_mentioned: [], competitors_cited: [],
          response_text: '', cost: 0, error: msg.slice(0, 500),
        };
      }
      rows.push(row);
      fh.write(JSON.stringify(row) + '\n');
      // 2026-11-30 (P9.1): insert each row as it is produced, so a run that dies keeps what it has.
      if (supabase) {
        let ok = false;
        for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
          const { error } = await supabase.from('aeo_snapshots').insert(row);
          if (!error) ok = true;
          else { console.error(`⚠️  insert failed (attempt ${attempt}): ${error.message}`); if (attempt < 3) await sleep(3000 * attempt); }
        }
        if (ok) persisted++; else unsaved.push(row);
      }
      await sleep(500);
    }
  }
  fh.end();

  // Rows were inserted one by one during the run; retry any that failed once more here.
  if (supabase) {
    for (let k = 0; k < unsaved.length; k += 50) {
      const batch = unsaved.slice(k, k + 50);
      const { error } = await supabase.from('aeo_snapshots').insert(batch);
      if (!error) persisted += batch.length; else console.error(`⚠️  final retry insert failed: ${error.message}`);
    }
    console.log(`\nPersisted ${persisted}/${rows.length} rows to aeo_snapshots (scan_id=${scanId}).`);
    if (persisted < rows.length) {
      console.error(`⚠️  ${rows.length - persisted} rows NOT persisted. Fix with: npx tsx scripts/aeo-backfill.ts --scan=${scanId}`);
      process.exitCode = 1;
    }
  }

  // Summary — branded and unbranded reported SEPARATELY (charter §7).
  console.log('\n' + '='.repeat(74));
  console.log('SUMMARY per engine (unbranded | branded): cited / mentioned / n');
  console.log('='.repeat(74));
  for (const engine of engines) {
    const er = rows.filter((r) => r.engine === engine && !r.error);
    const fmt = (set: SnapshotRow[]) =>
      `${set.filter((r) => r.cited).length}c/${set.filter((r) => r.mentioned).length}m/${set.length}`;
    const ub = er.filter((r) => !r.branded);
    const br = er.filter((r) => r.branded);
    console.log(`${engine.padEnd(12)} ${String(modelCache[engine] ?? '?').slice(0, 24).padEnd(24)} unbranded ${fmt(ub).padEnd(12)} branded ${fmt(br)}`);
  }

  console.log('\nPer-cluster unbranded mention rate:');
  const clusters = [...new Set(rows.filter((r) => !r.branded).map((r) => r.topic_cluster))];
  for (const cl of clusters.sort()) {
    const set = rows.filter((r) => r.topic_cluster === cl && !r.branded && !r.error);
    const m = set.filter((r) => r.mentioned).length;
    const c = set.filter((r) => r.cited).length;
    console.log(`  ${cl.padEnd(26)} mentioned ${m}/${set.length}  cited ${c}/${set.length}`);
  }

  const info = rows.filter((r) => r.score_on === 'cite' && !r.error);
  console.log(`\nInformational questions (judged on citation): espadavilla.com cited ${info.filter((r) => r.cited).length}/${info.length}, network cited ${info.filter((r) => r.network_cited).length}/${info.length}`);

  console.log('\nShare-of-voice (mentions across all samples):');
  const compCounts: Record<string, number> = {};
  for (const r of rows) for (const c of r.competitors_mentioned) compCounts[c] = (compCounts[c] ?? 0) + 1;
  console.log(`  ${'>> Villa Espada (you)'.padEnd(28)} ${rows.filter((r) => r.mentioned).length}`);
  for (const [name, n] of Object.entries(compCounts).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${name.padEnd(28)} ${n}`);
  }

  console.log(`\nsamples: ${rows.length}  errors: ${errors.length}  reported cost: $${totalCost.toFixed(4)}`);
  console.log(`raw backup -> ${rawPath}`);
  if (errors.length) {
    console.log('\nErrors (first 5):');
    for (const e of errors.slice(0, 5)) console.log('  ' + e);
    console.log('  If a model name was rejected, run: npx tsx scripts/aeo-probe.ts --list-models');
  }
}

main().catch((e) => {
  console.error('FATAL:', e instanceof Error ? e.message : e);
  process.exit(1);
});
