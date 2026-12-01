-- ============================================================
-- MIGRATION: 008_manual_backup
-- Manual backup / restore of all financial data.
-- Keeps ONE latest snapshot (JSONB) in public.app_backups.
-- Access is only through SECURITY DEFINER RPCs for authenticated
-- users; the table itself is locked (RLS on, no direct grants).
-- ============================================================

CREATE TABLE IF NOT EXISTS public.app_backups (
  id          SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data        JSONB NOT NULL,
  counts      JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.app_backups ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.app_backups FROM anon;
REVOKE ALL ON TABLE public.app_backups FROM authenticated;
GRANT ALL ON TABLE public.app_backups TO service_role;

-- ----------------------------------------------------------------
-- Take backup: snapshot every data table, store it, return it
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_take_backup()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_data    JSONB;
  v_counts  JSONB;
  v_created TIMESTAMPTZ := now();
BEGIN
  PERFORM public.get_auth_user_id();

  v_data := jsonb_build_object(
    'version', 1,
    'investments',         COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.investments t), '[]'::jsonb),
    'stocked_investments', COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.stocked_investments t), '[]'::jsonb),
    'demands',             COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.demands t), '[]'::jsonb),
    'scholarships',        COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.scholarships t), '[]'::jsonb),
    'withdrawals',         COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.withdrawals t), '[]'::jsonb),
    'transactions',        COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY t.created_at, t.id) FROM public.transactions t), '[]'::jsonb)
  );

  v_counts := jsonb_build_object(
    'investments',         jsonb_array_length(v_data->'investments'),
    'stocked_investments', jsonb_array_length(v_data->'stocked_investments'),
    'demands',             jsonb_array_length(v_data->'demands'),
    'scholarships',        jsonb_array_length(v_data->'scholarships'),
    'withdrawals',         jsonb_array_length(v_data->'withdrawals'),
    'transactions',        jsonb_array_length(v_data->'transactions')
  );

  INSERT INTO public.app_backups (id, data, counts, created_at)
  VALUES (1, v_data, v_counts, v_created)
  ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, counts = EXCLUDED.counts, created_at = EXCLUDED.created_at;

  RETURN jsonb_build_object('created_at', v_created, 'counts', v_counts, 'data', v_data);
END;
$$;

-- ----------------------------------------------------------------
-- Backup info (no payload): when it was taken + record counts
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_get_backup_info()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_info JSONB;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT jsonb_build_object('created_at', created_at, 'counts', counts)
  INTO v_info
  FROM public.app_backups
  WHERE id = 1;

  RETURN v_info;
END;
$$;

-- ----------------------------------------------------------------
-- Restore: atomically replace ALL current data with the last backup
-- (single transaction: any failure leaves current data untouched)
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_restore_backup()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_data   JSONB;
  v_counts JSONB;
  v_key    TEXT;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT data, counts INTO v_data, v_counts FROM public.app_backups WHERE id = 1;
  IF v_data IS NULL THEN
    RAISE EXCEPTION 'No backup found' USING ERRCODE = 'P0002';
  END IF;

  -- Refuse to restore a backup that is missing any table (would wipe it)
  FOREACH v_key IN ARRAY ARRAY['investments','stocked_investments','demands','scholarships','withdrawals','transactions'] LOOP
    IF jsonb_typeof(v_data->v_key) IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'Backup is invalid: missing %', v_key USING ERRCODE = 'P0005';
    END IF;
  END LOOP;

  -- Wipe current data (ledger first, then source tables)
  DELETE FROM public.transactions WHERE true;
  DELETE FROM public.investments WHERE true;
  DELETE FROM public.stocked_investments WHERE true;
  DELETE FROM public.demands WHERE true;
  DELETE FROM public.scholarships WHERE true;
  DELETE FROM public.withdrawals WHERE true;

  -- Re-insert source tables (missing columns fall back to defaults)
  INSERT INTO public.investments (id, work_name, quantity, currency, date, is_settled, notes, created_at, updated_at)
  SELECT id, work_name, COALESCE(quantity, 0), COALESCE(currency, 'USD'), date, COALESCE(is_settled, FALSE), notes,
         COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.investments, v_data->'investments');

  INSERT INTO public.stocked_investments (id, job_name, price, currency, date, is_released, notes, created_at, updated_at)
  SELECT id, job_name, COALESCE(price, 0), currency, date, COALESCE(is_released, FALSE), notes,
         COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.stocked_investments, v_data->'stocked_investments');

  INSERT INTO public.demands (id, description, price, currency, date, is_settled, notes, created_at, updated_at)
  SELECT id, description, COALESCE(price, 0), currency, date, COALESCE(is_settled, FALSE), notes,
         COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.demands, v_data->'demands');

  INSERT INTO public.scholarships (id, description, price, currency, date, is_sold, notes, created_at, updated_at)
  SELECT id, description, COALESCE(price, 0), currency, date, COALESCE(is_sold, FALSE), notes,
         COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.scholarships, v_data->'scholarships');

  INSERT INTO public.withdrawals (id, name, reason, price, currency, date, created_at, updated_at)
  SELECT id, name, reason, COALESCE(price, 0), currency, date,
         COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.withdrawals, v_data->'withdrawals');

  -- Ledger last (foreign keys point at the source tables above)
  INSERT INTO public.transactions (
    id, description, amount, currency, type, source_type, source_id,
    stocked_investment_id, demand_id, scholarship_id, withdrawal_id, investment_id,
    transaction_date, created_at, updated_at
  )
  SELECT id, description, amount, currency, type, source_type, source_id,
         stocked_investment_id, demand_id, scholarship_id, withdrawal_id, investment_id,
         transaction_date, COALESCE(created_at, now()), COALESCE(updated_at, now())
  FROM jsonb_populate_recordset(NULL::public.transactions, v_data->'transactions');

  RETURN jsonb_build_object('counts', v_counts);
END;
$$;

-- Only authenticated users may run these (never anon / PUBLIC)
REVOKE ALL ON FUNCTION public.rpc_take_backup() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_get_backup_info() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.rpc_restore_backup() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_take_backup() TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_get_backup_info() TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_restore_backup() TO authenticated;
