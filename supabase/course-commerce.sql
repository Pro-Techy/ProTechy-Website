-- Course price negotiations and 50/50 installment plans.
-- Apply once in the ProTechy Supabase project's SQL Editor.
create table if not exists public.course_price_offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  list_amount_kobo bigint not null check (list_amount_kobo > 0),
  offered_amount_kobo bigint not null check (offered_amount_kobo > 0 and offered_amount_kobo < list_amount_kobo),
  counter_amount_kobo bigint,
  approved_amount_kobo bigint,
  status text not null default 'pending' check (status in ('pending','countered','approved','rejected')),
  reason text not null check (char_length(reason) between 1 and 800),
  admin_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  expires_at timestamptz
);
create index if not exists course_price_offers_user on public.course_price_offers(user_id,created_at desc);
create index if not exists course_price_offers_admin on public.course_price_offers(status,created_at desc);
alter table public.course_price_offers enable row level security;
revoke all on public.course_price_offers from public, anon, authenticated;
grant select, insert, update on public.course_price_offers to service_role;

alter table public.course_orders add column if not exists payment_plan text not null default 'full' check (payment_plan in ('full','installment'));
alter table public.course_orders add column if not exists price_offer_id uuid references public.course_price_offers(id) on delete set null;
create unique index if not exists course_orders_price_offer_unique on public.course_orders(price_offer_id) where price_offer_id is not null;

create table if not exists public.course_installments (
  order_reference text primary key references public.course_orders(reference) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  total_amount_kobo bigint not null check (total_amount_kobo >= 5000000),
  deposit_amount_kobo bigint not null check (deposit_amount_kobo > 0),
  balance_amount_kobo bigint not null check (balance_amount_kobo > 0),
  balance_reference text not null unique check (length(balance_reference) between 12 and 80),
  deposit_paid boolean not null default false,
  balance_paid boolean not null default false,
  deposit_transaction_id bigint,
  balance_transaction_id bigint,
  deposit_paid_at timestamptz,
  balance_due_at timestamptz,
  balance_paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (deposit_amount_kobo + balance_amount_kobo = total_amount_kobo),
  check (not balance_paid or deposit_paid)
);
create index if not exists course_installments_user_due on public.course_installments(user_id,balance_due_at) where deposit_paid and not balance_paid;
alter table public.course_installments enable row level security;
revoke all on public.course_installments from public, anon, authenticated;
grant select, insert, update on public.course_installments to service_role;

-- Complete the balance and unlock course access as one database transaction.
create or replace function public.settle_course_installment(p_order_reference text,p_transaction_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  settled boolean;
begin
  update public.course_installments
  set balance_paid = true,
      balance_transaction_id = p_transaction_id,
      balance_paid_at = now()
  where order_reference = p_order_reference
    and deposit_paid = true
    and balance_paid = false;

  if not found then
    select balance_paid into settled
    from public.course_installments
    where order_reference = p_order_reference;
    if settled is distinct from true then
      raise exception 'Installment balance is not ready to settle';
    end if;
  end if;

  update public.course_orders
  set status = 'paid',
      paystack_transaction_id = p_transaction_id,
      paid_at = now()
  where reference = p_order_reference
    and status = 'pending';

  if not found and not exists (
    select 1 from public.course_orders
    where reference = p_order_reference and status = 'paid'
  ) then
    raise exception 'Course order is not pending';
  end if;
  return true;
end;
$$;
revoke all on function public.settle_course_installment(text,bigint) from public, anon, authenticated;
grant execute on function public.settle_course_installment(text,bigint) to service_role;
