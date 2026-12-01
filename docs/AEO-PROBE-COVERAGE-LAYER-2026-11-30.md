# AEO probe: coverage layer added (2026-11-30)

## What changed in scripts/aeo-probe.ts
- New layer `COVERAGE` (24 questions, 1 sample each): prompt_type `dynamic` (21) and `competitor` (3). Each question maps to an existing espadavilla.com page (target page in a comment on each line). Clusters: cap_cana_logistics, golf_rates, villa_cost, punta_cana_groups, occasions, competitor_compare, branded_facts (3 branded fact checks: inclusions, nightly price, capacity).
- FIXED (12 x 3) and STRATEGIC (12 x 1) are unchanged — they stay the trend set.
- New competitors tracked: Casa del Mar Cap Cana, Villa Yarari Royale, Casa De Playa Cap Cana (they won the group-of-16 / very-large-group answers in scan 20261117_230735).
- New flag `--coverage-samples=N` (default 1; 0 = original 192-call set).
- Full run: 288 calls, ~$9.22 (was 192 / ~$6.14), roughly 90–120 min.

## Review rule
Trend KPIs and scan-to-scan comparisons use prompt_type in ('fixed','strategic') only. Coverage rows are reported separately: per question, was the mapped page cited, and who was cited instead. Mixing them would break the comparison with every earlier scan.

## Scheduled task "Espadavilla AEO Review" (trig_015YKba3tnjz87xqAMtYhLru)
Its prompt still assumes 192 rows and blends all unbranded rows. Updating it was blocked pending Rob's approval on 2026-11-30. Changes needed:
1. Always run the live probe unless a complete scan exists from the last 3 days ("run the AEO review" = run the live probe).
2. Expect "samples: 288" / 288 rows; poll with sleeps under 110 s; don't open extra PowerShell windows during the run; backfill from aeo_raw_<scan>.jsonl if the run dies; re-run a single engine with --engines=<engine> if it errors (e.g. Gemini rate_limit_exceeded).
3. Step 2 KPIs: filter prompt_type in ('fixed','strategic'). Add step 2b: coverage layer per cluster/question with cited espadavilla.com URLs.
4. Branded accuracy check adds: $395 flat / ~$135 saved ("$200" is wrong); only the private airport transfer is included; Punta Espada clubhouse 5 min, Las Iguanas 2 min by cart.
5. Stale-fact sweep adds: any wording that says private transportation/drivers are included.
