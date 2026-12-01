<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Agent Guidelines

This repository is a personal financial management web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Supabase (PostgreSQL + Auth)**. The UI is in **Persian (`fa`, RTL)** with Jalali date support and multi-currency (`TRY`, `USD`) accounting.

---

## 1. Security Rules (Non-Negotiable)

Every agent working in this repository **must** follow these rules:

1. **Secrets & Environment Files**
   - **Never** commit, log, echo, hardcode, or copy secret values from `.env.local` or any environment variable into code, docs, comments, or commit messages.
   - Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` may be exposed to client code.
   - `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_ACCESS_TOKEN` are **strictly server/CI-only**. Never prefix them with `NEXT_PUBLIC_` or import them in Client Components.
2. **Database Access & Row Level Security (RLS)**
   - The `anon` role is intentionally revoked from all tables, sequences, and routines (`supabase/migrations/005_revoke_anon.sql`). **Never** grant `anon` access to any table or RPC.
   - Every new table **must** enable RLS (`ALTER TABLE public.<name> ENABLE ROW LEVEL SECURITY;`) and explicitly revoke `anon` permissions (`REVOKE ALL ON TABLE public.<name> FROM anon;`).
   - All `SECURITY DEFINER` PostgreSQL functions **must** set a fixed `SET search_path = public, auth` and validate authentication via `PERFORM public.get_auth_user_id();` (or `auth.uid() IS NOT NULL`).
   - `public.heartbeat` is intentionally locked to `service_role` only (no `anon` or `authenticated` access). Do not relax its permissions.
3. **Authentication & Route Protection**
   - `middleware.ts` refreshes the Supabase SSR session via `supabase.auth.getClaims()` and guards `/dashboard/*` and `/login`. Do not weaken or bypass middleware checks.
   - All data mutations live in Server Actions (`app/actions/*`) using the server Supabase client (`lib/supabase/server.ts`). Never trust client-supplied user IDs or bypass Server Actions for financial writes.
   - Keep auth cookies `httpOnly`, `sameSite: 'lax'`, and `secure` in production (`app/actions/auth.ts`).
4. **HTTP Security Headers**
   - Keep `poweredByHeader: false` and all security headers in `next.config.ts` (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
5. **Input Validation & Injection Safety**
   - Validate form and action inputs (Zod schemas, bounds/type checks, allowed currency `'TRY' | 'USD'`).
   - Never concatenate untrusted strings into raw SQL. Always use parameterized Supabase queries or typed RPCs.
6. **High-Impact / Remote Operations**
   - Do **not** run remote database migrations (`npm run db:migrate`, `npm run db:push`) or destructive git commands without explicit user confirmation.

---

## 2. Architecture & Directory Structure

```text
app/
  layout.tsx                  # Root RTL Persian layout, Vazirmatn font, Toaster
  login/page.tsx              # Login page
  dashboard/                  # Protected financial modules
    page.tsx                  # Overview & analytics
    current-money/            # Central ledger (transactions)
    investments/              # Investments (non-ledger)
    stocked-investments/      # In-progress investments
    demands/                  # Receivables / demands
    scholarships/             # University scholarships
    withdrawals/              # Withdrawals / expenses
  actions/                    # Next.js Server Actions (auth + CRUD per module)
components/
  layout/                     # DashboardShell, Header, Sidebar
  modules/                    # Client components for each dashboard module
  ui/                         # Reusable UI primitives (Modal, ConfirmDialog, JalaliDateInput, etc.)
lib/
  supabase/server.ts          # SSR Supabase client (cookies + remember-me handling)
  supabase/client.ts          # Browser Supabase client
  types.ts                    # App-level TypeScript types
  types_db.ts                 # Database schema TypeScript types
  date.ts                     # Jalali / Gregorian date utilities
  currency.ts                 # TRY / USD formatting utilities
  theme.ts                    # Light / dark theme helpers
supabase/
  migrations/                 # Ordered, idempotent SQL migrations (001..006+)
scripts/
  migrate.js                  # Runs all SQL files in supabase/migrations/ via Supabase Management API
.github/workflows/
  supabase-heartbeat.yml      # Scheduled every 2 days to keep Supabase free tier active
```

---

## 3. Database & Financial Ledger Invariants

Maintain these domain rules whenever modifying schema, RPCs, or actions:

- **Central Ledger (`public.transactions`)**: Tracks `income` and `expense` in `TRY` or `USD`, linked to source records via both `(source_type, source_id)` and typed foreign keys (`stocked_investment_id`, `demand_id`, `scholarship_id`, `withdrawal_id`, `investment_id`) with `ON DELETE CASCADE` and the `trg_sync_transaction_source_fks` trigger.
- **Module → Ledger Rules**:
  - `investments`: Never affects `transactions` (Current Money).
  - `stocked_investments`: Creates/updates an `income` transaction only when `is_released = true`; removes it when toggled back to `false`.
  - `demands`: Creates/updates an `income` transaction only when `is_settled = true`.
  - `scholarships`: Creates/updates an `income` transaction only when `is_sold = true`.
  - `withdrawals`: Always creates/updates an `expense` transaction immediately.
  - Manual transactions (`source_type = 'manual'`): Only manual transactions may be edited or deleted directly via `rpc_update_manual_transaction` / `rpc_delete_manual_transaction`.
- **Standalone Utility Table (`public.heartbeat`)**: Single column `last_ping TIMESTAMPTZ NOT NULL DEFAULT now()`. Unrelated to financial tables; updated only by GitHub Actions using `service_role`.
- **Manual Backup (`public.app_backups`)**: Single-row (`id = 1`) JSONB snapshot of all 6 data tables, managed only via `rpc_take_backup` / `rpc_get_backup_info` / `rpc_restore_backup` (`SECURITY DEFINER`, `authenticated` only; no direct table grants). Restore is one atomic transaction that overwrites all data. When adding or changing a data table, update these RPCs (`supabase/migrations/008_manual_backup.sql`) so backups stay complete. Backup JSON files contain all financial data — never commit them (`backup_*.json` is gitignored).
- **Idempotent Migrations Required**: `scripts/migrate.js` executes **every** `.sql` file in `supabase/migrations/` in sorted order on each run. Every migration file **must** be safely re-runnable (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP ... IF EXISTS`, `ADD COLUMN IF NOT EXISTS`, `INSERT ... WHERE NOT EXISTS`).
- **Keep Types in Sync**: After any schema change, update `lib/types_db.ts` (via `npm run db:gen-types` or matching edits) and `lib/types.ts` as needed.

---

## 4. UI & Localization Conventions

- Root document is `<html lang="fa" dir="rtl">` using `Vazirmatn` font (`app/layout.tsx`).
- User-facing labels, validation messages, and toast notifications are in Persian.
- Dates are stored in PostgreSQL as ISO `DATE` (`YYYY-MM-DD`) and displayed/edited using Jalali helpers (`lib/date.ts`, `components/ui/JalaliDateInput.tsx`).
- Currencies are strictly `'TRY'` or `'USD'`.
- After mutating data in a Server Action, revalidate affected routes (e.g. `revalidatePath('/dashboard', 'layout')`).

---

## 5. Verification Before Finishing Changes

Run the relevant checks after code edits:

```bash
npx tsc --noEmit   # TypeScript typecheck
npm run lint       # ESLint
npm run build      # Production build (uses next build --webpack)
```
