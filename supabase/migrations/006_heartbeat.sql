-- ============================================================
-- MIGRATION: 006_heartbeat
-- Standalone single-column table updated on a schedule by
-- GitHub Actions to keep the Supabase free-tier project active.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.heartbeat (
  last_ping TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed a single row if the table is empty (idempotent)
INSERT INTO public.heartbeat (last_ping)
SELECT now()
WHERE NOT EXISTS (SELECT 1 FROM public.heartbeat);

-- Lock down table: RLS enabled with no anon/authenticated policies;
-- only service_role (which bypasses RLS) updates it from GitHub Actions.
ALTER TABLE public.heartbeat ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.heartbeat FROM anon;
REVOKE ALL ON TABLE public.heartbeat FROM authenticated;
GRANT ALL ON TABLE public.heartbeat TO service_role;
