-- Run this file once in the ProTechy Supabase SQL Editor.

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
revoke all on public.event_registrations from public,anon,authenticated;
grant select,insert,update,delete on public.event_registrations to service_role;

create table if not exists public.career_vacancies (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 140),
  category text not null check (category in ('Tutor','Full-time','Part-time','Contract','Volunteer')),
  location text not null check (char_length(location) between 2 and 120),
  work_type text not null check (char_length(work_type) between 2 and 80),
  summary text not null check (char_length(summary) between 10 and 360),
  description text not null check (char_length(description) between 30 and 5000),
  is_open boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists career_vacancies_open_created on public.career_vacancies(is_open,created_at desc);
alter table public.career_vacancies enable row level security;
revoke all on public.career_vacancies from public,anon,authenticated;
grant select,insert,update,delete on public.career_vacancies to service_role;

create table if not exists public.tutor_applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid references public.career_vacancies(id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 32),
  subject text not null check (char_length(subject) between 2 and 160),
  experience text not null check (char_length(experience) between 20 and 2000),
  message text not null check (char_length(message) between 20 and 2400),
  consent boolean not null check (consent = true),
  status text not null default 'new' check (status in ('new','reviewing','accepted','declined')),
  created_at timestamptz not null default now()
);
create index if not exists tutor_applications_created on public.tutor_applications(created_at desc);
create index if not exists tutor_applications_status on public.tutor_applications(status,created_at desc);
alter table public.tutor_applications enable row level security;
revoke all on public.tutor_applications from public,anon,authenticated;
grant select,insert,update,delete on public.tutor_applications to service_role;
