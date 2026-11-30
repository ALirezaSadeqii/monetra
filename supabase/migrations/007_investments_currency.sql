-- ============================================================
-- MIGRATION: 007_investments_currency
-- Add a currency (TRY / USD) to investments. Still never affects
-- the Current Money ledger. Existing rows default to 'USD'.
-- ============================================================

ALTER TABLE public.investments
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'USD';

ALTER TABLE public.investments DROP CONSTRAINT IF EXISTS investments_currency_check;
ALTER TABLE public.investments ADD CONSTRAINT investments_currency_check
  CHECK (currency IN ('TRY','USD'));

CREATE INDEX IF NOT EXISTS idx_investments_currency ON public.investments(currency);
