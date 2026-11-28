# Personal Financial Management App (مدیریت مالی شخصی)

A private, RTL Persian personal finance management web application built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Supabase (PostgreSQL + Auth)**.

---

## Features

- **Dashboard Overview**: Financial summary cards and charts across `TRY` and `USD`.
- **Current Money (موجودی فعلی)**: Central income/expense ledger with manual transactions and automatic syncing from source modules.
- **Stocked Investments (سرمایه‌گذاری‌های در جریان)**: Automatically credits Current Money when marked as released.
- **Demands (مطالبات)**: Receivables that credit Current Money when settled.
- **Scholarships (بورسیه دانشگاه)**: Tracks university scholarships and credits Current Money when sold.
- **Withdrawals (برداشت‌ها)**: Immediately records expense transactions in the ledger.
- **Investments (سرمایه‌گذاری)**: Tracked independently without affecting Current Money.
- **Localization & UX**: Full RTL Persian UI (`Vazirmatn`), Jalali calendar date picker, light/dark theme toggle, and bulk selection actions.
- **Supabase Keep-Alive**: Automated GitHub Actions heartbeat workflow to prevent Supabase free-tier inactivity pausing.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Server Actions) & React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS v4, Lucide Icons, React Hot Toast
- **Forms & Validation**: React Hook Form, Zod
- **Charts & Dates**: Recharts, `jalaali-js`, `date-fns`
- **Database & Auth**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL with RLS & RPCs)

---

## Security Architecture

This application is hardened for private single/authenticated-user financial data:

- **Zero Anonymous Access**: `anon` permissions are revoked across all tables, sequences, and routines (`supabase/migrations/005_revoke_anon.sql`).
- **Row Level Security (RLS)**: Enabled on every table in `public`. Financial tables allow access only to `authenticated` sessions; `public.heartbeat` is restricted to `service_role` only.
- **Server-Side Auth & RPCs**: All financial mutations execute through Next.js Server Actions calling `SECURITY DEFINER` PostgreSQL RPCs with `SET search_path = public, auth` and explicit `auth.uid()` verification.
- **Session & Route Protection**: `middleware.ts` refreshes SSR sessions via `getClaims()` and enforces authentication on `/dashboard/*`.
- **Hardened HTTP Headers**: `next.config.ts` disables `X-Powered-By` and sets `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`.

> **Security Reminder**: Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_ACCESS_TOKEN` in client-side code or public repositories.

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

| Variable | Required | Scope | Description |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Client & Server | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Client & Server | Your Supabase publishable/anon key |
| `SUPABASE_PROJECT_ID` | For migrations | Local / CLI only | Your Supabase project reference ID |
| `SUPABASE_ACCESS_TOKEN` | For migrations | Local / CLI only | Personal access token for `npm run db:migrate` |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Server / CI only | Secret/service role key (only needed for admin ops & GitHub Actions heartbeat) |

### 3. Apply Database Migrations

Run all idempotent SQL migrations in `supabase/migrations/`:

```bash
npm run db:migrate
```

*(Alternatively, link your project with `npm run db:link` and run `npm run db:push`.)*

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Unauthenticated visitors are redirected to `/login`.

---

## Automated Supabase Heartbeat (GitHub Actions)

To prevent a Supabase free-tier project from pausing due to inactivity, [`.github/workflows/supabase-heartbeat.yml`](.github/workflows/supabase-heartbeat.yml) updates the single row in `public.heartbeat` every 2 days (`0 0 */2 * *`) and supports manual runs via **workflow_dispatch**.

### Setup in GitHub

Add these two **Repository secrets** under **Settings → Secrets and variables → Actions → Secrets**:

- `SUPABASE_URL`: Your Supabase project URL (`https://<project-ref>.supabase.co`)
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase secret / `service_role` key (from **Supabase Dashboard → Project Settings → API Keys**)

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Next.js development server |
| `npm run build` | Create production build (`next build --webpack`) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Apply all SQL migrations in `supabase/migrations/` via Supabase API |
| `npm run db:link` | Link local workspace to Supabase CLI |
| `npm run db:push` | Push migrations via Supabase CLI |
| `npm run db:gen-types` | Regenerate `lib/types_db.ts` from linked Supabase project |
