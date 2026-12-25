create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id text not null check (event_id in ('product-manager-intensive-2027')),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text null check (phone is null or char_length(phone) <= 32),
  consent boolean not null default false check (consent = true),
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

alter table public.event_registrations enable row level security;
revoke all on public.event_registrations from anon, authenticated;
grant all on public.event_registrations to service_role;
