-- =====================================================================
-- CSI GRIET — Cyber Security Workshop Registration Schema (Hardened)
-- Security Model:
--   • ZERO direct anon / authenticated access on ALL tables & RPCs.
--   • ALL writes flow through the Supabase Edge Function `cyber-register`
--     using the service_role key AFTER rate-limiting, validation, and
--     Cloudflare Turnstile server-side verification.
--   • Completed registrations are moved atomically from drafts table
--     into completed tables in a single PostgreSQL transaction.
-- =====================================================================

create extension if not exists pgcrypto;

-- 1. Completed registrations (write-only via Edge Function service_role)
create table if not exists public.cyber_registrations (
  id uuid primary key default gen_random_uuid(),
  registration_code text not null unique,
  session_id uuid not null unique,
  pass_count smallint not null check (pass_count in (1, 3)),
  amount_inr integer not null check (
    (pass_count = 1 and amount_inr = 250) or
    (pass_count = 3 and amount_inr = 600)
  ),
  payment_reference text not null check (
    length(btrim(payment_reference)) between 6 and 64
    and payment_reference ~ '^[A-Za-z0-9/_-]+$'
  ),
  primary_name text not null check (length(btrim(primary_name)) between 2 and 120),
  primary_email text not null check (length(btrim(primary_email)) between 5 and 160),
  primary_phone text not null check (primary_phone ~ '^[6-9][0-9]{9}$'),
  participants jsonb not null check (
    jsonb_typeof(participants) = 'array'
    and jsonb_array_length(participants) = pass_count
  ),
  ack_solo_rule boolean not null default true check (ack_solo_rule = true),
  captcha_verified boolean not null default true check (captcha_verified = true),
  payment_status text not null default 'pending_verification'
    check (payment_status in ('pending_verification', 'verified', 'rejected')),
  source_ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);

create unique index if not exists cyber_registrations_payment_ref_uidx
  on public.cyber_registrations (lower(btrim(payment_reference)));

create index if not exists cyber_registrations_created_at_idx
  on public.cyber_registrations (created_at desc);

-- 2. Normalized participants table (ideal for certificate generation & uniqueness checks)
create table if not exists public.cyber_registration_participants (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.cyber_registrations(id) on delete cascade,
  participant_index smallint not null check (participant_index between 1 and 3),
  full_name text not null check (length(btrim(full_name)) between 2 and 120),
  roll_number text not null check (
    length(btrim(roll_number)) between 6 and 18
    and roll_number ~ '^[A-Za-z0-9]+$'
  ),
  study_year smallint not null check (study_year between 1 and 4),
  email text not null check (length(btrim(email)) between 5 and 160),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  competition_mode text not null default 'solo' check (competition_mode = 'solo'),
  created_at timestamptz not null default now(),
  unique (registration_id, participant_index)
);

create unique index if not exists cyber_reg_participants_roll_uidx
  on public.cyber_registration_participants (upper(btrim(roll_number)));

create index if not exists cyber_reg_participants_reg_idx
  on public.cyber_registration_participants (registration_id);

-- 3. Draft / incomplete registrations table (removed automatically once submitted)
create table if not exists public.cyber_registration_drafts (
  session_id uuid primary key,
  pass_count smallint not null check (pass_count in (1, 3)),
  current_step text,
  primary_name text,
  primary_email text,
  primary_phone text,
  participants jsonb not null default '[]'::jsonb,
  payment_reference text,
  payment_link_clicked boolean not null default false,
  source_ip_hash text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cyber_registration_drafts_updated_idx
  on public.cyber_registration_drafts (updated_at desc);

-- 4. Private rate-limiting buckets (hashed IP only — no raw IP stored)
create table if not exists public.cyber_registration_rate_limits (
  bucket_key text primary key,
  window_start timestamptz not null default now(),
  hit_count integer not null default 1
);

-- =====================================================================
-- Row Level Security — COMPLETELY CLOSED TO anon / authenticated
-- =====================================================================
alter table public.cyber_registrations enable row level security;
alter table public.cyber_registration_participants enable row level security;
alter table public.cyber_registration_drafts enable row level security;
alter table public.cyber_registration_rate_limits enable row level security;

-- Revoke ALL privileges from public / anon / authenticated
revoke all on table public.cyber_registrations from public, anon, authenticated;
revoke all on table public.cyber_registration_participants from public, anon, authenticated;
revoke all on table public.cyber_registration_drafts from public, anon, authenticated;
revoke all on table public.cyber_registration_rate_limits from public, anon, authenticated;

-- Explicitly grant full access ONLY to service_role (used exclusively by Edge Function)
grant all on table public.cyber_registrations to service_role;
grant all on table public.cyber_registration_participants to service_role;
grant all on table public.cyber_registration_drafts to service_role;
grant all on table public.cyber_registration_rate_limits to service_role;

-- =====================================================================
-- Atomic rate-limit check RPC (service_role only)
-- Returns true if request is allowed, false if limit exceeded.
-- =====================================================================
create or replace function public.check_cyber_rate_limit(
  p_bucket_key text,
  p_window_seconds integer,
  p_max_hits integer
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_now timestamptz := now();
  v_count integer;
begin
  insert into public.cyber_registration_rate_limits as rl (bucket_key, window_start, hit_count)
  values (p_bucket_key, v_now, 1)
  on conflict (bucket_key) do update
    set
      hit_count = case
        when rl.window_start <= v_now - make_interval(secs => p_window_seconds) then 1
        else rl.hit_count + 1
      end,
      window_start = case
        when rl.window_start <= v_now - make_interval(secs => p_window_seconds) then v_now
        else rl.window_start
      end
  returning hit_count into v_count;

  -- Occasional opportunistic cleanup of stale buckets older than 24h
  if random() < 0.02 then
    delete from public.cyber_registration_rate_limits
    where window_start < v_now - interval '24 hours';
  end if;

  return v_count <= p_max_hits;
end;
$$;

revoke all on function public.check_cyber_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_cyber_rate_limit(text, integer, integer) to service_role;

-- =====================================================================
-- Atomic finalize RPC: inserts registration + participants AND removes
-- the corresponding draft row in a single PostgreSQL transaction.
-- =====================================================================
create or replace function public.finalize_cyber_registration(
  p_session_id uuid,
  p_pass_count smallint,
  p_amount_inr integer,
  p_payment_reference text,
  p_participants jsonb,
  p_ack_solo_rule boolean,
  p_source_ip_hash text default null,
  p_user_agent text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_reg_id uuid;
  v_reg_code text;
  v_created_at timestamptz;
  v_first jsonb;
  v_item jsonb;
  v_idx integer := 0;
  v_attempt integer := 0;
  v_duplicate_roll text;
begin
  -- Guard expected payload length & fee
  if p_pass_count not in (1, 3) then
    raise exception 'INVALID_PASS_COUNT';
  end if;
  if (p_pass_count = 1 and p_amount_inr <> 250) or (p_pass_count = 3 and p_amount_inr <> 600) then
    raise exception 'INVALID_AMOUNT';
  end if;
  if jsonb_typeof(p_participants) <> 'array' or jsonb_array_length(p_participants) <> p_pass_count then
    raise exception 'INVALID_PARTICIPANTS';
  end if;
  if p_ack_solo_rule is not true then
    raise exception 'SOLO_ACK_REQUIRED';
  end if;

  -- Check if session already finalized (idempotent retry protection)
  select registration_code, created_at
    into v_reg_code, v_created_at
  from public.cyber_registrations
  where session_id = p_session_id;

  if v_reg_code is not null then
    delete from public.cyber_registration_drafts where session_id = p_session_id;
    return jsonb_build_object(
      'registration_code', v_reg_code,
      'created_at', v_created_at,
      'duplicate_session', true
    );
  end if;

  -- Check duplicate payment reference
  if exists (
    select 1 from public.cyber_registrations
    where lower(btrim(payment_reference)) = lower(btrim(p_payment_reference))
  ) then
    raise exception 'DUPLICATE_PAYMENT_REF';
  end if;

  -- Check duplicate roll numbers across completed registrations
  select upper(btrim(elem->>'rollNumber'))
    into v_duplicate_roll
  from jsonb_array_elements(p_participants) as elem
  where exists (
    select 1 from public.cyber_registration_participants p
    where upper(btrim(p.roll_number)) = upper(btrim(elem->>'rollNumber'))
  )
  limit 1;

  if v_duplicate_roll is not null then
    raise exception 'DUPLICATE_ROLL:%', v_duplicate_roll;
  end if;

  -- Generate a clean unique human-friendly registration code (no extension schema dependency)
  loop
    v_attempt := v_attempt + 1;
    v_reg_code := 'CSI-CYB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (
      select 1 from public.cyber_registrations where registration_code = v_reg_code
    );
    if v_attempt > 10 then
      v_reg_code := 'CSI-CYB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
      exit;
    end if;
  end loop;

  v_first := p_participants->0;

  insert into public.cyber_registrations (
    registration_code,
    session_id,
    pass_count,
    amount_inr,
    payment_reference,
    primary_name,
    primary_email,
    primary_phone,
    participants,
    ack_solo_rule,
    captcha_verified,
    source_ip_hash,
    user_agent
  ) values (
    v_reg_code,
    p_session_id,
    p_pass_count,
    p_amount_inr,
    btrim(p_payment_reference),
    btrim(v_first->>'name'),
    lower(btrim(v_first->>'email')),
    btrim(v_first->>'phone'),
    p_participants,
    true,
    true,
    p_source_ip_hash,
    left(coalesce(p_user_agent, ''), 240)
  )
  returning id, created_at into v_reg_id, v_created_at;

  for v_item in select * from jsonb_array_elements(p_participants)
  loop
    v_idx := v_idx + 1;
    insert into public.cyber_registration_participants (
      registration_id,
      participant_index,
      full_name,
      roll_number,
      study_year,
      email,
      phone,
      competition_mode
    ) values (
      v_reg_id,
      v_idx,
      btrim(v_item->>'name'),
      upper(btrim(v_item->>'rollNumber')),
      (v_item->>'year')::smallint,
      lower(btrim(v_item->>'email')),
      btrim(v_item->>'phone'),
      'solo'
    );
  end loop;

  -- Move completed session OUT of the incomplete drafts table
  delete from public.cyber_registration_drafts where session_id = p_session_id;

  return jsonb_build_object(
    'registration_code', v_reg_code,
    'created_at', v_created_at,
    'duplicate_session', false
  );
end;
$$;

revoke all on function public.finalize_cyber_registration(uuid, smallint, integer, text, jsonb, boolean, text, text)
  from public, anon, authenticated;
grant execute on function public.finalize_cyber_registration(uuid, smallint, integer, text, jsonb, boolean, text, text)
  to service_role;

-- =====================================================================
-- Safe Status Lookup RPC (service_role only via Edge Function)
-- Returns ONLY non-PII masked summary + payment verification status.
-- =====================================================================
create or replace function public.check_cyber_registration_status(
  p_registration_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text := upper(btrim(coalesce(p_registration_code, '')));
  v_row record;
  v_members jsonb := '[]'::jsonb;
begin
  if v_code !~ '^CSI-CYB-[A-Z0-9]{4,12}$' then
    return null;
  end if;

  select id, registration_code, pass_count, amount_inr, payment_status, created_at
    into v_row
  from public.cyber_registrations
  where upper(registration_code) = v_code
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'index', p.participant_index,
        'maskedName',
          case
            when length(btrim(p.full_name)) <= 2 then left(btrim(p.full_name), 1) || '*'
            else left(btrim(p.full_name), 2) || repeat('*', least(6, greatest(2, length(btrim(p.full_name)) - 3))) || right(btrim(p.full_name), 1)
          end,
        'maskedRoll',
          case
            when length(btrim(p.roll_number)) <= 4 then repeat('*', length(btrim(p.roll_number)))
            else left(btrim(p.roll_number), 3) || repeat('*', greatest(2, length(btrim(p.roll_number)) - 5)) || right(btrim(p.roll_number), 2)
          end,
        'year', p.study_year,
        'mode', p.competition_mode
      )
      order by p.participant_index
    ),
    '[]'::jsonb
  )
  into v_members
  from public.cyber_registration_participants p
  where p.registration_id = v_row.id;

  return jsonb_build_object(
    'registrationCode', v_row.registration_code,
    'status', v_row.payment_status,
    'passCount', v_row.pass_count,
    'amountInr', v_row.amount_inr,
    'createdAt', v_row.created_at,
    'participants', v_members
  );
end;
$$;

revoke all on function public.check_cyber_registration_status(text) from public, anon, authenticated;
grant execute on function public.check_cyber_registration_status(text) to service_role;
