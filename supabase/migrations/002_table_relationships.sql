-- ============================================================
-- MIGRATION: 002_table_relationships
-- Establish explicit relational foreign keys between transactions
-- and source tables (stocked_investments, demands, scholarships,
-- withdrawals, investments), with cascade deletes and bidirectional sync.
-- ============================================================

-- 1. Add dedicated typed foreign key columns to transactions
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS stocked_investment_id UUID REFERENCES public.stocked_investments(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS demand_id UUID REFERENCES public.demands(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS scholarship_id UUID REFERENCES public.scholarships(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS withdrawal_id UUID REFERENCES public.withdrawals(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS investment_id UUID REFERENCES public.investments(id) ON DELETE CASCADE;

-- 2. Populate new FK columns from any existing records based on source_type and source_id
UPDATE public.transactions
SET stocked_investment_id = source_id
WHERE source_type = 'stocked_investment' AND source_id IS NOT NULL AND stocked_investment_id IS NULL;

UPDATE public.transactions
SET demand_id = source_id
WHERE source_type = 'demand' AND source_id IS NOT NULL AND demand_id IS NULL;

UPDATE public.transactions
SET scholarship_id = source_id
WHERE source_type = 'scholarship' AND source_id IS NOT NULL AND scholarship_id IS NULL;

UPDATE public.transactions
SET withdrawal_id = source_id
WHERE source_type = 'withdrawal' AND source_id IS NOT NULL AND withdrawal_id IS NULL;

UPDATE public.transactions
SET investment_id = source_id
WHERE source_type = 'investment' AND source_id IS NOT NULL AND investment_id IS NULL;

-- 3. Update source_type check constraint to include 'investment'
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_source_type_check;
ALTER TABLE public.transactions ADD CONSTRAINT transactions_source_type_check
  CHECK (source_type IN ('stocked_investment', 'demand', 'scholarship', 'withdrawal', 'investment', 'manual'));

-- 4. Add UNIQUE constraints to enforce 1-to-1 relationships between source record and its transaction
-- (In Postgres, nullable unique constraints allow multiple NULLs, ensuring manual transactions are unconstrained)
ALTER TABLE public.transactions
  DROP CONSTRAINT IF EXISTS unique_stocked_investment_transaction,
  DROP CONSTRAINT IF EXISTS unique_demand_transaction,
  DROP CONSTRAINT IF EXISTS unique_scholarship_transaction,
  DROP CONSTRAINT IF EXISTS unique_withdrawal_transaction,
  DROP CONSTRAINT IF EXISTS unique_investment_transaction;

ALTER TABLE public.transactions
  ADD CONSTRAINT unique_stocked_investment_transaction UNIQUE (stocked_investment_id),
  ADD CONSTRAINT unique_demand_transaction UNIQUE (demand_id),
  ADD CONSTRAINT unique_scholarship_transaction UNIQUE (scholarship_id),
  ADD CONSTRAINT unique_withdrawal_transaction UNIQUE (withdrawal_id),
  ADD CONSTRAINT unique_investment_transaction UNIQUE (investment_id);

-- 5. Add single-source check constraint to ensure each transaction belongs to at most one source
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS chk_transactions_single_source;
ALTER TABLE public.transactions ADD CONSTRAINT chk_transactions_single_source CHECK (
  (
    (stocked_investment_id IS NOT NULL)::integer +
    (demand_id IS NOT NULL)::integer +
    (scholarship_id IS NOT NULL)::integer +
    (withdrawal_id IS NOT NULL)::integer +
    (investment_id IS NOT NULL)::integer
  ) <= 1
);

-- 6. Create indexes on the foreign key columns for fast joins and foreign key checks
CREATE INDEX IF NOT EXISTS idx_transactions_stocked_investment_id ON public.transactions(stocked_investment_id);
CREATE INDEX IF NOT EXISTS idx_transactions_demand_id ON public.transactions(demand_id);
CREATE INDEX IF NOT EXISTS idx_transactions_scholarship_id ON public.transactions(scholarship_id);
CREATE INDEX IF NOT EXISTS idx_transactions_withdrawal_id ON public.transactions(withdrawal_id);
CREATE INDEX IF NOT EXISTS idx_transactions_investment_id ON public.transactions(investment_id);

-- 7. Bidirectional synchronization trigger
-- Keeps source_type, source_id, and the specific foreign key columns perfectly in sync
CREATE OR REPLACE FUNCTION public.sync_transaction_source_fks()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  -- If explicit FK is set, ensure source_type and source_id match
  IF NEW.stocked_investment_id IS NOT NULL THEN
    NEW.source_type := 'stocked_investment';
    NEW.source_id := NEW.stocked_investment_id;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.demand_id IS NOT NULL THEN
    NEW.source_type := 'demand';
    NEW.source_id := NEW.demand_id;
    NEW.stocked_investment_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.scholarship_id IS NOT NULL THEN
    NEW.source_type := 'scholarship';
    NEW.source_id := NEW.scholarship_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.withdrawal_id IS NOT NULL THEN
    NEW.source_type := 'withdrawal';
    NEW.source_id := NEW.withdrawal_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.investment_id IS NOT NULL THEN
    NEW.source_type := 'investment';
    NEW.source_id := NEW.investment_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
  -- If source_type and source_id are set, populate the matching FK
  ELSIF NEW.source_type = 'stocked_investment' AND NEW.source_id IS NOT NULL THEN
    NEW.stocked_investment_id := NEW.source_id;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.source_type = 'demand' AND NEW.source_id IS NOT NULL THEN
    NEW.demand_id := NEW.source_id;
    NEW.stocked_investment_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.source_type = 'scholarship' AND NEW.source_id IS NOT NULL THEN
    NEW.scholarship_id := NEW.source_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.source_type = 'withdrawal' AND NEW.source_id IS NOT NULL THEN
    NEW.withdrawal_id := NEW.source_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.investment_id := NULL;
  ELSIF NEW.source_type = 'investment' AND NEW.source_id IS NOT NULL THEN
    NEW.investment_id := NEW.source_id;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
  ELSIF NEW.source_type = 'manual' OR NEW.source_type IS NULL THEN
    NEW.source_type := COALESCE(NEW.source_type, 'manual');
    NEW.source_id := NULL;
    NEW.stocked_investment_id := NULL;
    NEW.demand_id := NULL;
    NEW.scholarship_id := NULL;
    NEW.withdrawal_id := NULL;
    NEW.investment_id := NULL;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_transaction_source_fks ON public.transactions;
CREATE TRIGGER trg_sync_transaction_source_fks
  BEFORE INSERT OR UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.sync_transaction_source_fks();

-- 8. Update RPC functions to explicitly write to the foreign key columns as well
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

  IF p_is_released THEN
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, stocked_investment_id, transaction_date
    )
    VALUES (
      'سرمایه‌گذاری در جریان: ' || p_job_name,
      p_price, p_currency, 'income', 'stocked_investment', v_record.id, v_record.id, p_date
    );
  END IF;

  RETURN v_record;
END;
$$;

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

  IF v_old.is_released AND p_is_released THEN
    UPDATE public.transactions
    SET description = 'سرمایه‌گذاری در جریان: ' || p_job_name,
        amount = p_price, currency = p_currency, transaction_date = p_date
    WHERE (source_type = 'stocked_investment' AND source_id = p_id)
       OR stocked_investment_id = p_id;
  ELSIF NOT v_old.is_released AND p_is_released THEN
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, stocked_investment_id, transaction_date
    )
    VALUES (
      'سرمایه‌گذاری در جریان: ' || p_job_name,
      p_price, p_currency, 'income', 'stocked_investment', p_id, p_id, p_date
    )
    ON CONFLICT (stocked_investment_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_released AND NOT p_is_released THEN
    DELETE FROM public.transactions
    WHERE (source_type = 'stocked_investment' AND source_id = p_id)
       OR stocked_investment_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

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
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, demand_id, transaction_date
    )
    VALUES (
      'مطالبه: ' || p_description,
      p_price, p_currency, 'income', 'demand', v_record.id, v_record.id, p_date
    );
  END IF;

  RETURN v_record;
END;
$$;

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
    WHERE (source_type = 'demand' AND source_id = p_id)
       OR demand_id = p_id;
  ELSIF NOT v_old.is_settled AND p_is_settled THEN
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, demand_id, transaction_date
    )
    VALUES (
      'مطالبه: ' || p_description,
      p_price, p_currency, 'income', 'demand', p_id, p_id, p_date
    )
    ON CONFLICT (demand_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_settled AND NOT p_is_settled THEN
    DELETE FROM public.transactions
    WHERE (source_type = 'demand' AND source_id = p_id)
       OR demand_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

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
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, scholarship_id, transaction_date
    )
    VALUES (
      'بورسیه: ' || p_description,
      p_price, p_currency, 'income', 'scholarship', v_record.id, v_record.id, p_date
    );
  END IF;

  RETURN v_record;
END;
$$;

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
    WHERE (source_type = 'scholarship' AND source_id = p_id)
       OR scholarship_id = p_id;
  ELSIF NOT v_old.is_sold AND p_is_sold THEN
    INSERT INTO public.transactions (
      description, amount, currency, type, source_type, source_id, scholarship_id, transaction_date
    )
    VALUES (
      'بورسیه: ' || p_description,
      p_price, p_currency, 'income', 'scholarship', p_id, p_id, p_date
    )
    ON CONFLICT (scholarship_id) DO UPDATE
    SET description = EXCLUDED.description, amount = EXCLUDED.amount,
        currency = EXCLUDED.currency, transaction_date = EXCLUDED.transaction_date;
  ELSIF v_old.is_sold AND NOT p_is_sold THEN
    DELETE FROM public.transactions
    WHERE (source_type = 'scholarship' AND source_id = p_id)
       OR scholarship_id = p_id;
  END IF;

  RETURN v_record;
END;
$$;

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

  INSERT INTO public.transactions (
    description, amount, currency, type, source_type, source_id, withdrawal_id, transaction_date
  )
  VALUES (
    'برداشت: ' || p_name || ' - ' || p_reason,
    p_price, p_currency, 'expense', 'withdrawal', v_record.id, v_record.id, p_date
  );

  RETURN v_record;
END;
$$;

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

  UPDATE public.transactions
  SET description = 'برداشت: ' || p_name || ' - ' || p_reason,
      amount = p_price, currency = p_currency, transaction_date = p_date
  WHERE (source_type = 'withdrawal' AND source_id = p_id)
     OR withdrawal_id = p_id;

  RETURN v_record;
END;
$$;
