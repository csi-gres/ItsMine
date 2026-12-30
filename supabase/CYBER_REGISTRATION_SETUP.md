# Cyber Security Workshop Registration — Backend Setup Guide

This registration architecture ensures **zero direct `anon` writes** to Supabase tables. Every submission and draft sync passes through a single hardened Supabase Edge Function (`cyber-register`) using `service_role` privileges, server-side **Cloudflare Turnstile** verification, rate limiting, and an atomic PostgreSQL transaction.

## 1. Run the Database Schema
Open **Supabase Dashboard → SQL Editor** and execute:
`supabase/cyber_registration_schema.sql`

This creates:
- `public.cyber_registrations` — verified completed registrations (closed to `anon`/`authenticated`).
- `public.cyber_registration_participants` — normalized participant rows (unique roll number per completed event, ready for certificates).
- `public.cyber_registration_drafts` — incomplete draft sessions for follow-up; rows are automatically deleted inside the same transaction when finalized.
- `public.cyber_registration_rate_limits` — hashed IP & session rate-limit buckets.
- `public.finalize_cyber_registration(...)` — atomic RPC (`service_role` only).
- `public.check_cyber_rate_limit(...)` — atomic rate-limiter RPC (`service_role` only).

## 2. Create Cloudflare Turnstile Keys
1. Go to **Cloudflare Dashboard → Turnstile → Add Widget**.
2. Add your production domain (and `localhost` for local testing).
3. Copy the **Site Key** and **Secret Key**.

## 3. Configure Frontend Environment
Create `.env.local` (and add to Vercel/hosting env vars):
```env
VITE_TURNSTILE_SITE_KEY=your_cloudflare_site_key_here
```
*(For local testing only, you can use Cloudflare's always-pass test key `1x00000000000000000000AA` with secret `1x0000000000000000000000000000000AA`.)*

## 4. Set Edge Function Secrets & Deploy
Run with the Supabase CLI:
```bash
supabase secrets set TURNSTILE_SECRET_KEY=your_cloudflare_secret_key_here
supabase secrets set ALLOWED_ORIGINS=https://csi.griet.ac.in,https://your-vercel-domain.vercel.app
supabase secrets set TURNSTILE_ALLOWED_HOSTNAMES=csi.griet.ac.in,your-vercel-domain.vercel.app
supabase secrets set IP_HASH_SALT=replace_with_a_long_random_string

supabase functions deploy cyber-register --no-verify-jwt
```
> Note: `--no-verify-jwt` is safe here because this is a public registration form endpoint protected by CORS origin allowlist, body size caps, honeypot, minimum dwell time, PostgreSQL rate limiting, and **mandatory server-side Cloudflare Turnstile verification** on submit.

## 5. Endpoint Hardening Summary
- Direct `/rest/v1/cyber_registrations` & `/rest/v1/cyber_registration_drafts` calls with the public `anon` key return **401/403 Permission Denied**.
- Server derives fee amount strictly from `passCount` (`1 → ₹250`, `3 → ₹600`) — never trusts client prices.
- Duplicate `payment_reference` (case-insensitive) and duplicate `roll_number` values are rejected atomically at DB level.
- Returning from the college payment link auto-refreshes expired Turnstile tokens before submission.
