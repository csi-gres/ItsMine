-- Event reports shown on the /reports page.
-- Upload each PDF to a public Storage bucket (e.g. "reports") and paste its public URL into pdf_url.
create table if not exists public.event_reports (
  id          bigint generated always as identity primary key,
  title       text not null,            -- e.g. "Hackathon 2025 — Event Report"
  event_name  text,                     -- optional: the event it belongs to
  year        text,                     -- academic year, e.g. "2024-25"
  event_date  date,
  summary     text,
  pdf_url     text not null,
  sort_order  int  default 0,           -- lower number shows first within a year
  created_at  timestamptz default now()
);

alter table public.event_reports enable row level security;
drop policy if exists "Public can read event reports" on public.event_reports;
create policy "Public can read event reports" on public.event_reports for select using (true);

-- Example row:
-- insert into public.event_reports (title, event_name, year, event_date, pdf_url)
-- values ('Annual Report 2024', 'CSI GRIET', '2023-24', '2024-04-30', 'https://<project>.supabase.co/storage/v1/object/public/reports/Report26.pdf');
