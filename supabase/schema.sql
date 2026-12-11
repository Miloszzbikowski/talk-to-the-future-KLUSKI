-- Talk to the Future hackathon: tickets table
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Status: already applied to project dzqzmgcoyzonfjdfjkmh on 11 Dec 2026 (3 sample rows seeded). Do not run it again.

create table if not exists public.tickets (
  id              bigint generated always as identity primary key,
  created_at      timestamptz not null default now(),
  caller_name     text,
  language        text default 'en',
  intent          text,
  summary         text,
  urgency         text default 'medium',
  handed_to_human boolean not null default false,
  status          text not null default 'new'
);

-- Row Level Security: the dashboard (publishable key, anon role) may only read.
-- n8n writes with the secret key, which bypasses RLS.
-- Table privileges. Since 30 Oct 2026 Supabase no longer grants new public tables automatically.
grant select on public.tickets to anon;
grant select, insert, update on public.tickets to service_role;

alter table public.tickets enable row level security;

drop policy if exists "Public read for demo" on public.tickets;
create policy "Public read for demo"
  on public.tickets
  for select
  to anon
  using (true);

-- Realtime: push new rows to the dashboard without polling.
alter publication supabase_realtime add table public.tickets;

-- Sample rows (demo data only, no real personal data).
insert into public.tickets (caller_name, language, intent, summary, urgency, handed_to_human, status) values
  ('Anna Huber',   'de', 'report_issue', 'Heating not working in flat 4B since this morning.', 'high',   false, 'new'),
  ('Tom Fischer',  'en', 'check_status', 'Asked about the status of last week''s repair request.', 'low', false, 'in_progress'),
  ('Lena Moser',   'en', 'talk_to_human', 'Wanted to discuss an invoice with a person.', 'medium', true, 'done');
