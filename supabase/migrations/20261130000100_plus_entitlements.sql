-- AdultingOS Plus: who has it, written only by the revenuecat-webhook Edge
-- Function (service role). The app reads its own row; it can never write it,
-- so Plus-only server features (the higher Ask Adu allowance) cannot be
-- unlocked by a modified client.
create table public.entitlements (
  user_id uuid not null references auth.users (id) on delete cascade,
  entitlement text not null check (entitlement ~ '^[a-z0-9_]+$'),
  active boolean not null default false,
  -- null with active = true means a lifetime (non-expiring) purchase.
  expires_at timestamptz,
  product_id text,
  store text,
  environment text check (environment in ('PRODUCTION', 'SANDBOX')),
  last_event_type text,
  last_event_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, entitlement)
);
alter table public.entitlements enable row level security;
create policy entitlements_read_own on public.entitlements for select to authenticated using (user_id = auth.uid());
grant select on public.entitlements to authenticated;

-- Processed webhook ids, so RevenueCat retries are applied once.
create table public.billing_events (
  id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  event_type text not null,
  received_at timestamptz not null default now()
);
alter table public.billing_events enable row level security;

/** True while the user holds an active entitlement (lifetime or not yet expired). */
create or replace function public.has_entitlement(p_user uuid, p_entitlement text default 'plus')
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from entitlements
    where user_id = p_user and entitlement = p_entitlement and active
      and (expires_at is null or expires_at > now())
  )
$$;
revoke all on function public.has_entitlement(uuid, text) from public, anon, authenticated;
grant execute on function public.has_entitlement(uuid, text) to service_role;

/** Questions sent since the start of the current calendar month (UTC). */
create or replace function public.ai_messages_this_month(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from ai_messages
  where user_id = p_user and role = 'user' and created_at >= date_trunc('month', now())
$$;
revoke all on function public.ai_messages_this_month(uuid) from public, anon, authenticated;
grant execute on function public.ai_messages_this_month(uuid) to service_role;

/** The caller's Ask Adu allowance, for the app to show "x of y left". */
create or replace function public.my_ai_allowance()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare uid uuid := auth.uid(); plus boolean;
begin
  if uid is null then return null; end if;
  plus := public.has_entitlement(uid, 'plus');
  return jsonb_build_object(
    'plan', case when plus then 'plus' else 'free' end,
    'period', case when plus then 'day' else 'month' end,
    'used', case when plus then public.ai_messages_today(uid) else public.ai_messages_this_month(uid) end
  );
end
$$;
revoke all on function public.my_ai_allowance() from public, anon;
grant execute on function public.my_ai_allowance() to authenticated;

-- Plus is now built: the flag doubles as a remote kill switch for the paywall.
update public.feature_flags set enabled = true, description = 'AdultingOS Plus (Google Play Billing via RevenueCat). Switch off to hide the paywall remotely.'
where key = 'premium';
