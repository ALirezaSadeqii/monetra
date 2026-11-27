-- ============================================================
-- MIGRATION: 001_initial_schema
-- Financial Management Application
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: investments
-- سرمایه‌گذاری - Never affects Current Money
-- ============================================================
CREATE TABLE IF NOT EXISTS public.investments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_name     TEXT NOT NULL,
  quantity      NUMERIC(18,2) NOT NULL DEFAULT 0,
  date          DATE NOT NULL,
  is_settled    BOOLEAN NOT NULL DEFAULT FALSE,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: stocked_investments
-- سرمایه‌گذاری‌های در جریان - Affects Current Money when RELEASED
-- ============================================================
CREATE TABLE IF NOT EXISTS public.stocked_investments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_name      TEXT NOT NULL,
  price         NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency      TEXT NOT NULL CHECK (currency IN ('TRY','USD')),
  date          DATE NOT NULL,
  is_released   BOOLEAN NOT NULL DEFAULT FALSE,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: demands
-- مطالبات - Affects Current Money when DONE
-- ============================================================
CREATE TABLE IF NOT EXISTS public.demands (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description   TEXT NOT NULL,
  price         NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency      TEXT NOT NULL CHECK (currency IN ('TRY','USD')),
  date          DATE NOT NULL,
  is_settled    BOOLEAN NOT NULL DEFAULT FALSE,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: scholarships
-- بورسیه دانشگاه - Affects Current Money when SOLD
-- ============================================================
CREATE TABLE IF NOT EXISTS public.scholarships (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description   TEXT NOT NULL,
  price         NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency      TEXT NOT NULL CHECK (currency IN ('TRY','USD')),
  date          DATE NOT NULL,
  is_sold       BOOLEAN NOT NULL DEFAULT FALSE,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: withdrawals
-- برداشت‌ها - Always creates expense transaction immediately
-- ============================================================
CREATE TABLE IF NOT EXISTS public.withdrawals (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL,
  reason        TEXT NOT NULL,
  price         NUMERIC(18,2) NOT NULL DEFAULT 0,
  currency      TEXT NOT NULL CHECK (currency IN ('TRY','USD')),
  date          DATE NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- TABLE: transactions (Central Ledger - موجودی فعلی)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  description      TEXT NOT NULL,
  amount           NUMERIC(18,2) NOT NULL,
  currency         TEXT NOT NULL CHECK (currency IN ('TRY','USD')),
  type             TEXT NOT NULL CHECK (type IN ('income','expense')),
  source_type      TEXT CHECK (source_type IN ('stocked_investment','demand','scholarship','withdrawal','manual')),
  source_id        UUID,
  transaction_date DATE NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Prevent duplicate transactions for the same source record
  CONSTRAINT unique_source_transaction UNIQUE (source_type, source_id)
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_investments_date ON public.investments(date DESC);
CREATE INDEX IF NOT EXISTS idx_investments_is_settled ON public.investments(is_settled);

CREATE INDEX IF NOT EXISTS idx_stocked_investments_date ON public.stocked_investments(date DESC);
CREATE INDEX IF NOT EXISTS idx_stocked_investments_is_released ON public.stocked_investments(is_released);
CREATE INDEX IF NOT EXISTS idx_stocked_investments_currency ON public.stocked_investments(currency);

CREATE INDEX IF NOT EXISTS idx_demands_date ON public.demands(date DESC);
CREATE INDEX IF NOT EXISTS idx_demands_is_settled ON public.demands(is_settled);
CREATE INDEX IF NOT EXISTS idx_demands_currency ON public.demands(currency);

CREATE INDEX IF NOT EXISTS idx_scholarships_date ON public.scholarships(date DESC);
CREATE INDEX IF NOT EXISTS idx_scholarships_is_sold ON public.scholarships(is_sold);
CREATE INDEX IF NOT EXISTS idx_scholarships_currency ON public.scholarships(currency);

CREATE INDEX IF NOT EXISTS idx_withdrawals_date ON public.withdrawals(date DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawals_currency ON public.withdrawals(currency);

CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_currency ON public.transactions(currency);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON public.transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_source ON public.transactions(source_type, source_id);

-- ============================================================
-- TRIGGERS: updated_at auto-update
-- ============================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_investments_updated_at ON public.investments;
CREATE TRIGGER trg_investments_updated_at
  BEFORE UPDATE ON public.investments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_stocked_investments_updated_at ON public.stocked_investments;
CREATE TRIGGER trg_stocked_investments_updated_at
  BEFORE UPDATE ON public.stocked_investments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_demands_updated_at ON public.demands;
CREATE TRIGGER trg_demands_updated_at
  BEFORE UPDATE ON public.demands
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_scholarships_updated_at ON public.scholarships;
CREATE TRIGGER trg_scholarships_updated_at
  BEFORE UPDATE ON public.scholarships
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_withdrawals_updated_at ON public.withdrawals;
CREATE TRIGGER trg_withdrawals_updated_at
  BEFORE UPDATE ON public.withdrawals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_transactions_updated_at ON public.transactions;
CREATE TRIGGER trg_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stocked_investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Only authenticated users can access data
DROP POLICY IF EXISTS "authenticated_all_investments" ON public.investments;
CREATE POLICY "authenticated_all_investments" ON public.investments
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_all_stocked_investments" ON public.stocked_investments;
CREATE POLICY "authenticated_all_stocked_investments" ON public.stocked_investments
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_all_demands" ON public.demands;
CREATE POLICY "authenticated_all_demands" ON public.demands
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_all_scholarships" ON public.scholarships;
CREATE POLICY "authenticated_all_scholarships" ON public.scholarships
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_all_withdrawals" ON public.withdrawals;
CREATE POLICY "authenticated_all_withdrawals" ON public.withdrawals
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated_all_transactions" ON public.transactions;
CREATE POLICY "authenticated_all_transactions" ON public.transactions
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- DATABASE FUNCTIONS (RPC) - Financial Logic
-- All functions use SECURITY DEFINER with safe search_path
-- and validate authenticated session
-- ============================================================

-- ----------------------------------------------------------------
-- HELPER: Get authenticated user ID or raise exception
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_auth_user_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = 'P0001';
  END IF;
  RETURN v_user_id;
END;
$$;

-- ----------------------------------------------------------------
-- STOCKED INVESTMENTS: Create
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_create_stocked_investment(
  p_job_name    TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_released BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.stocked_investments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.stocked_investments;
BEGIN
  PERFORM public.get_auth_user_id();

  INSERT INTO public.stocked_investments (job_name, price, currency, date, is_released, notes)
  VALUES (p_job_name, p_price, p_currency, p_date, p_is_released, p_notes)
  RETURNING * INTO v_record;

  -- Create transaction if already released
  IF p_is_released THEN
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES (
      'سرمایه‌گذاری در جریان: ' || p_job_name,
      p_price, p_currency, 'income', 'stocked_investment', v_record.id, p_date
    );
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- STOCKED INVESTMENTS: Update
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_update_stocked_investment(
  p_id          UUID,
  p_job_name    TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_released BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.stocked_investments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_old     public.stocked_investments;
  v_record  public.stocked_investments;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT * INTO v_old FROM public.stocked_investments WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Stocked investment not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.stocked_investments
  SET job_name = p_job_name, price = p_price, currency = p_currency,
      date = p_date, is_released = p_is_released, notes = p_notes
  WHERE id = p_id
  RETURNING * INTO v_record;

  -- Handle transaction logic
  IF v_old.is_released AND p_is_released THEN
    -- Was released, still released: update existing transaction
    UPDATE public.transactions
    SET description = 'سرمایه‌گذاری در جریان: ' || p_job_name,
        amount = p_price, currency = p_currency, transaction_date = p_date
    WHERE source_type = 'stocked_investment' AND source_id = p_id;
  ELSIF NOT v_old.is_released AND p_is_released THEN
    -- Was NOT released, now released: create transaction
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES ('سرمایه‌گذاری در جریان: ' || p_job_name, p_price, p_currency, 'income', 'stocked_investment', p_id, p_date)
    ON CONFLICT (source_type, source_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_released AND NOT p_is_released THEN
    -- Was released, now NOT released: remove transaction
    DELETE FROM public.transactions WHERE source_type = 'stocked_investment' AND source_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- STOCKED INVESTMENTS: Delete
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_delete_stocked_investment(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.get_auth_user_id();
  -- Remove associated transaction first (if released)
  DELETE FROM public.transactions WHERE source_type = 'stocked_investment' AND source_id = p_id;
  -- Delete the record
  DELETE FROM public.stocked_investments WHERE id = p_id;
END;
$$;

-- ----------------------------------------------------------------
-- DEMANDS: Create
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_create_demand(
  p_description TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_settled  BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.demands
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.demands;
BEGIN
  PERFORM public.get_auth_user_id();

  INSERT INTO public.demands (description, price, currency, date, is_settled, notes)
  VALUES (p_description, p_price, p_currency, p_date, p_is_settled, p_notes)
  RETURNING * INTO v_record;

  IF p_is_settled THEN
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES ('مطالبه: ' || p_description, p_price, p_currency, 'income', 'demand', v_record.id, p_date);
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- DEMANDS: Update
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_update_demand(
  p_id          UUID,
  p_description TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_settled  BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.demands
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_old    public.demands;
  v_record public.demands;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT * INTO v_old FROM public.demands WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Demand not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.demands
  SET description = p_description, price = p_price, currency = p_currency,
      date = p_date, is_settled = p_is_settled, notes = p_notes
  WHERE id = p_id
  RETURNING * INTO v_record;

  IF v_old.is_settled AND p_is_settled THEN
    UPDATE public.transactions
    SET description = 'مطالبه: ' || p_description, amount = p_price,
        currency = p_currency, transaction_date = p_date
    WHERE source_type = 'demand' AND source_id = p_id;
  ELSIF NOT v_old.is_settled AND p_is_settled THEN
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES ('مطالبه: ' || p_description, p_price, p_currency, 'income', 'demand', p_id, p_date)
    ON CONFLICT (source_type, source_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_settled AND NOT p_is_settled THEN
    DELETE FROM public.transactions WHERE source_type = 'demand' AND source_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- DEMANDS: Delete
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_delete_demand(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.get_auth_user_id();
  DELETE FROM public.transactions WHERE source_type = 'demand' AND source_id = p_id;
  DELETE FROM public.demands WHERE id = p_id;
END;
$$;

-- ----------------------------------------------------------------
-- SCHOLARSHIPS: Create
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_create_scholarship(
  p_description TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_sold     BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.scholarships
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.scholarships;
BEGIN
  PERFORM public.get_auth_user_id();

  INSERT INTO public.scholarships (description, price, currency, date, is_sold, notes)
  VALUES (p_description, p_price, p_currency, p_date, p_is_sold, p_notes)
  RETURNING * INTO v_record;

  IF p_is_sold THEN
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES ('بورسیه: ' || p_description, p_price, p_currency, 'income', 'scholarship', v_record.id, p_date);
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- SCHOLARSHIPS: Update
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_update_scholarship(
  p_id          UUID,
  p_description TEXT,
  p_price       NUMERIC,
  p_currency    TEXT,
  p_date        DATE,
  p_is_sold     BOOLEAN,
  p_notes       TEXT DEFAULT NULL
)
RETURNS public.scholarships
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_old    public.scholarships;
  v_record public.scholarships;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT * INTO v_old FROM public.scholarships WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Scholarship not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.scholarships
  SET description = p_description, price = p_price, currency = p_currency,
      date = p_date, is_sold = p_is_sold, notes = p_notes
  WHERE id = p_id
  RETURNING * INTO v_record;

  IF v_old.is_sold AND p_is_sold THEN
    UPDATE public.transactions
    SET description = 'بورسیه: ' || p_description, amount = p_price,
        currency = p_currency, transaction_date = p_date
    WHERE source_type = 'scholarship' AND source_id = p_id;
  ELSIF NOT v_old.is_sold AND p_is_sold THEN
    INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
    VALUES ('بورسیه: ' || p_description, p_price, p_currency, 'income', 'scholarship', p_id, p_date)
    ON CONFLICT (source_type, source_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_sold AND NOT p_is_sold THEN
    DELETE FROM public.transactions WHERE source_type = 'scholarship' AND source_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- SCHOLARSHIPS: Delete
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_delete_scholarship(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.get_auth_user_id();
  DELETE FROM public.transactions WHERE source_type = 'scholarship' AND source_id = p_id;
  DELETE FROM public.scholarships WHERE id = p_id;
END;
$$;

-- ----------------------------------------------------------------
-- WITHDRAWALS: Create
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_create_withdrawal(
  p_name     TEXT,
  p_reason   TEXT,
  p_price    NUMERIC,
  p_currency TEXT,
  p_date     DATE
)
RETURNS public.withdrawals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.withdrawals;
BEGIN
  PERFORM public.get_auth_user_id();

  INSERT INTO public.withdrawals (name, reason, price, currency, date)
  VALUES (p_name, p_reason, p_price, p_currency, p_date)
  RETURNING * INTO v_record;

  -- Always create expense transaction for withdrawals
  INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
  VALUES ('برداشت: ' || p_name || ' - ' || p_reason, p_price, p_currency, 'expense', 'withdrawal', v_record.id, p_date);

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- WITHDRAWALS: Update
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_update_withdrawal(
  p_id       UUID,
  p_name     TEXT,
  p_reason   TEXT,
  p_price    NUMERIC,
  p_currency TEXT,
  p_date     DATE
)
RETURNS public.withdrawals
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.withdrawals;
BEGIN
  PERFORM public.get_auth_user_id();

  UPDATE public.withdrawals
  SET name = p_name, reason = p_reason, price = p_price, currency = p_currency, date = p_date
  WHERE id = p_id
  RETURNING * INTO v_record;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal not found' USING ERRCODE = 'P0002';
  END IF;

  -- Update the associated transaction
  UPDATE public.transactions
  SET description = 'برداشت: ' || p_name || ' - ' || p_reason,
      amount = p_price, currency = p_currency, transaction_date = p_date
  WHERE source_type = 'withdrawal' AND source_id = p_id;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- WITHDRAWALS: Delete
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_delete_withdrawal(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  PERFORM public.get_auth_user_id();
  DELETE FROM public.transactions WHERE source_type = 'withdrawal' AND source_id = p_id;
  DELETE FROM public.withdrawals WHERE id = p_id;
END;
$$;

-- ----------------------------------------------------------------
-- MANUAL TRANSACTIONS: Create
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_create_manual_transaction(
  p_description TEXT,
  p_amount      NUMERIC,
  p_currency    TEXT,
  p_type        TEXT,
  p_date        DATE
)
RETURNS public.transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.transactions;
BEGIN
  PERFORM public.get_auth_user_id();

  IF p_type NOT IN ('income','expense') THEN
    RAISE EXCEPTION 'Invalid transaction type' USING ERRCODE = 'P0003';
  END IF;

  INSERT INTO public.transactions (description, amount, currency, type, source_type, source_id, transaction_date)
  VALUES (p_description, p_amount, p_currency, p_type, 'manual', NULL, p_date)
  RETURNING * INTO v_record;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- MANUAL TRANSACTIONS: Update
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_update_manual_transaction(
  p_id          UUID,
  p_description TEXT,
  p_amount      NUMERIC,
  p_currency    TEXT,
  p_type        TEXT,
  p_date        DATE
)
RETURNS public.transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.transactions;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT * INTO v_record FROM public.transactions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaction not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_record.source_type != 'manual' THEN
    RAISE EXCEPTION 'Only manual transactions can be edited' USING ERRCODE = 'P0004';
  END IF;

  UPDATE public.transactions
  SET description = p_description, amount = p_amount, currency = p_currency,
      type = p_type, transaction_date = p_date
  WHERE id = p_id
  RETURNING * INTO v_record;

  RETURN v_record;
END;
$$;

-- ----------------------------------------------------------------
-- MANUAL TRANSACTIONS: Delete
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_delete_manual_transaction(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_record public.transactions;
BEGIN
  PERFORM public.get_auth_user_id();

  SELECT * INTO v_record FROM public.transactions WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaction not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_record.source_type != 'manual' THEN
    RAISE EXCEPTION 'Only manual transactions can be deleted directly' USING ERRCODE = 'P0004';
  END IF;

  DELETE FROM public.transactions WHERE id = p_id;
END;
$$;

-- ----------------------------------------------------------------
-- Dashboard summary function
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.rpc_get_financial_summary()
RETURNS TABLE (
  currency           TEXT,
  total_income       NUMERIC,
  total_expense      NUMERIC,
  balance            NUMERIC
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    currency,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
    COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense,
    COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS balance
  FROM public.transactions
  WHERE auth.uid() IS NOT NULL
  GROUP BY currency;
$$;

-- Grant execute permissions to authenticated role
GRANT EXECUTE ON FUNCTION public.get_auth_user_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_create_stocked_investment(TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_update_stocked_investment(UUID,TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_delete_stocked_investment(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_create_demand(TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_update_demand(UUID,TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_delete_demand(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_create_scholarship(TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_update_scholarship(UUID,TEXT,NUMERIC,TEXT,DATE,BOOLEAN,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_delete_scholarship(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_create_withdrawal(TEXT,TEXT,NUMERIC,TEXT,DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_update_withdrawal(UUID,TEXT,TEXT,NUMERIC,TEXT,DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_delete_withdrawal(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_create_manual_transaction(TEXT,NUMERIC,TEXT,TEXT,DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_update_manual_transaction(UUID,TEXT,NUMERIC,TEXT,TEXT,DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_delete_manual_transaction(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rpc_get_financial_summary() TO authenticated;
