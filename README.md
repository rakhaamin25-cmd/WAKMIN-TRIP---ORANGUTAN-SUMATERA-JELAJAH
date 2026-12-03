# WAKMIN TRIP – ORANGUTAN SUMATERA JELAJAH

> *"Into the Wild, Beyond the Ordinary."*

Full-stack bilingual (`ID` / `EN`) eco-tourism web platform specializing in Sumatran orangutan wildlife experiences, rainforest exploration, responsible tourism, online reservations with atomic capacity locking, manual bank transfer proof verification, and an operations Admin Dashboard.

---

## Tech Stack

- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Lucide React, Recharts, `next-intl`
- **Backend & Database**: Next.js Route Handlers, Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`), Supabase Storage, PostgreSQL Row Level Security (RLS), Transactional RPC Functions
- **Validation & Dates**: Zod, `date-fns`

---

## Local Installation Guide

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase Cloud credentials:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally, or your production domain)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose in browser code)*
- `BOOKING_TOKEN_SECRET` *(32+ random characters used to HMAC-hash guest booking tokens)*

### 3. Apply Supabase Database Migrations & Seed Data

Run the SQL files in order inside your **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):

1. `supabase/migrations/001_initial_schema.sql` — Creates all 18 tables, constraints, indexes, and triggers.
2. `supabase/migrations/002_rls_policies.sql` — Enables Row Level Security on every table and sets customer/admin isolation policies.
3. `supabase/migrations/003_functions.sql` — Installs transactional RPCs (`create_booking_atomic`, `release_expired_bookings`, `verify_payment_atomic`, `cancel_booking_atomic`, `handle_new_user`).
4. `supabase/migrations/004_storage.sql` — Creates 5 public media buckets (`package-images`, `destination-images`, `gallery`, `journal`, `conservation`) and 1 strictly private bucket (`payment-proofs`).
5. `supabase/seed.sql` — Inserts initial destinations (Bukit Lawang, Tangkahan, Gunung Leuser), starter tour packages, departures, gallery, journal posts, conservation topics, and site settings.

### 4. Promote Your First Admin Account

1. Register an account via `/en/auth/register` (or create a user in Supabase Auth Dashboard).
2. In Supabase SQL Editor, grant admin role to that user:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

3. Sign in at `/admin/login`.

### 5. Run Development Server

```bash
npm run dev
```

- Public Website (English): `http://localhost:3000/en`
- Public Website (Indonesian): `http://localhost:3000/id`
- Admin Dashboard: `http://localhost:3000/admin`

---

## Verification & Testing Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Deployment Guide (Vercel + Supabase Cloud)

1. Push repository to GitHub/GitLab/Bitbucket.
2. Import the repository into **Vercel**.
3. Add all variables from `.env.example` into Vercel Project Settings → Environment Variables (`NEXT_PUBLIC_SITE_URL` set to your `https://...` domain).
4. Ensure all 4 SQL migrations + `seed.sql` have been applied to your production Supabase project.
5. Deploy! Vercel automatically builds the Next.js App Router application.
