-- 2026-11-30 (HANDOVER-254 P9.2, applied via Supabase MCP in HANDOVER-255)
alter table public.aeo_snapshots add column if not exists network_cited boolean;
comment on column public.aeo_snapshots.network_cited is 'True when an owned network site (golfvilla.com, 10 feeder domains, youtube.com/@espadavillacapcana) is cited. NULL for scans before 2026-12-01 and for error rows. `cited` remains espadavilla.com-only.';
