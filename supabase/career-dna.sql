-- Run once in the Supabase SQL Editor for this application.
-- The browser never receives the service role key or direct table access.
create table if not exists public.career_dna_responses (
  id text primary key check (length(id) = 64),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  name text not null default '',
  stage text not null check (stage in ('student','switcher','professional','tech')),
  answers jsonb not null,
  report jsonb not null,
  ai_requested boolean not null default false,
  email_status text not null check (email_status in ('not_requested','pending','accepted','failed')),
  email_provider_id text,
  followup_allowed boolean not null default false,
  consent_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists career_dna_user_date on public.career_dna_responses(user_id, created_at desc);
create index if not exists career_dna_date on public.career_dna_responses(created_at desc);
alter table public.career_dna_responses enable row level security;
revoke all on public.career_dna_responses from public, anon, authenticated;
grant select, insert, update, delete on public.career_dna_responses to service_role;

-- Quota counter is independent of report deletion. Only the current day's
-- per-account count is retained; deleting a report does not reset the cap.
create table if not exists public.career_dna_daily_quota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  day date not null,
  count integer not null check (count between 1 and 5)
);
alter table public.career_dna_daily_quota enable row level security;
revoke all on public.career_dna_daily_quota from public, anon, authenticated;
grant select, insert, update, delete on public.career_dna_daily_quota to service_role;

-- Atomic deduplication and per-account submission cap. Only the trusted server calls this.
create or replace function public.submit_career_dna(payload jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  learner uuid := (payload->>'user_id')::uuid;
  existing public.career_dna_responses%rowtype;
  used integer;
  today date := (now() at time zone 'UTC')::date;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(learner::text, 0));
  select * into existing from public.career_dna_responses where id = payload->>'id' and user_id = learner;
  if found then return jsonb_build_object('created',false,'record',to_jsonb(existing)); end if;
  select count into used from public.career_dna_daily_quota where user_id = learner and day = today;
  if coalesce(used, 0) >= 5 then
    return jsonb_build_object('limited',true);
  end if;
  insert into public.career_dna_daily_quota(user_id,day,count) values(learner,today,1)
    on conflict(user_id) do update set day = excluded.day,
      count = case when public.career_dna_daily_quota.day = excluded.day then public.career_dna_daily_quota.count + 1 else 1 end;
  insert into public.career_dna_responses(id,user_id,email,name,stage,answers,report,ai_requested,email_status,followup_allowed,consent_version)
  values(payload->>'id',learner,payload->>'email',payload->>'name',payload->>'stage',payload->'answers',payload->'report',(payload->>'ai_requested')::boolean,payload->>'email_status',(payload->>'followup_allowed')::boolean,payload->>'consent_version')
  returning * into existing;
  return jsonb_build_object('created',true,'record',to_jsonb(existing));
end;
$$;
revoke all on function public.submit_career_dna(jsonb) from public, anon, authenticated;
grant execute on function public.submit_career_dna(jsonb) to service_role;
