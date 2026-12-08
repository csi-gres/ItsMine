-- CSI E-Magazine Supabase Schema
-- Run this in your Supabase SQL Editor to create the `magazines` table and public read policy.

create extension if not exists pgcrypto;

create table if not exists public.magazines (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  description text,
  image_url text,
  info text not null,
  edition text,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists magazines_published_at_idx
  on public.magazines (published_at desc);

alter table public.magazines enable row level security;

drop policy if exists "Allow public read access on magazines" on public.magazines;
create policy "Allow public read access on magazines"
  on public.magazines
  for select
  using (true);

drop policy if exists "Allow authenticated write access on magazines" on public.magazines;
create policy "Allow authenticated write access on magazines"
  on public.magazines
  for all
  to authenticated
  using (true)
  with check (true);

-- Example insert (you only need title, description, image_url, and info):
-- insert into public.magazines (title, description, image_url, info, edition)
-- values (
--   'Inside Generative AI & Campus Systems',
--   'How CSI GRIET student builders are shipping real-world AI tools and open-source infrastructure.',
--   'https://your-image-url.jpg',
--   '<div style="font-family: Georgia, serif; color: #18181b; column-count: 2; column-gap: 28px;"><p style="font-size: 17px; line-height: 1.75;">Your full newspaper-formatted HTML content with inline CSS goes here...</p></div>',
--   'Vol. 01 · Issue 01'
-- );
