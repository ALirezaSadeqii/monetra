-- Rename transaction description prefix for stocked investments
DO $$
DECLARE
  fn record;
  def text;
BEGIN
  FOR fn IN
    SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname IN ('rpc_create_stocked_investment', 'rpc_update_stocked_investment')
  LOOP
    def := pg_get_functiondef(fn.oid);
    def := replace(def, 'سرمایه‌گذاری در جریان: ', 'سرمایه stock شده: ');
    EXECUTE def;
  END LOOP;
END $$;

UPDATE transactions
SET description = replace(description, 'سرمایه‌گذاری در جریان: ', 'سرمایه stock شده: ')
WHERE description LIKE 'سرمایه‌گذاری در جریان: %';
