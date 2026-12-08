create table if not exists public.site_announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (length(btrim(message)) > 0),
  link_label text,
  link_url text,
  is_active boolean not null default true,
  priority integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint site_announcements_valid_window
    check (starts_at is null or ends_at is null or starts_at < ends_at)
);

create index if not exists site_announcements_public_order_idx
  on public.site_announcements (is_active, priority desc, created_at desc);

alter table public.site_announcements enable row level security;

drop policy if exists "Public can read active site announcements"
  on public.site_announcements;

create policy "Public can read active site announcements"
  on public.site_announcements
  for select
  to anon, authenticated
  using (
    is_active
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  );

revoke all on public.site_announcements from anon, authenticated;
grant select on public.site_announcements to anon, authenticated;

insert into public.site_announcements (id, message, is_active, priority)
values (
  '00000000-0000-4000-8000-000000000001',
  'Welcome to CSI GRIET',
  true,
  0
)
on conflict (id) do nothing;
