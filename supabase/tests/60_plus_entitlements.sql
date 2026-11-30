-- AdultingOS Plus: only the billing webhook (service role) writes entitlements;
-- users can read only their own; expiry and lifetime purchases are honoured.
begin;
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-4000-8000-000000000011', 'a@test.invalid'),
  ('bbbbbbbb-0000-4000-8000-000000000012', 'b@test.invalid'),
  ('cccccccc-0000-4000-8000-000000000013', 'c@test.invalid');

set local role service_role;
insert into public.entitlements (user_id, entitlement, active, expires_at, product_id) values
  ('aaaaaaaa-0000-4000-8000-000000000011', 'plus', true, now() + interval '30 days', 'plus_monthly'),
  ('bbbbbbbb-0000-4000-8000-000000000012', 'plus', true, now() - interval '1 day', 'plus_monthly'),
  ('cccccccc-0000-4000-8000-000000000013', 'plus', true, null, 'plus_lifetime');
do $$ begin
  assert public.has_entitlement('aaaaaaaa-0000-4000-8000-000000000011'), 'active monthly';
  assert not public.has_entitlement('bbbbbbbb-0000-4000-8000-000000000012'), 'expired monthly';
  assert public.has_entitlement('cccccccc-0000-4000-8000-000000000013'), 'lifetime never expires';
end $$;
insert into public.ai_conversations (id, user_id, title) values ('20000000-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000012', 'x');
insert into public.ai_messages (conversation_id, user_id, role, content, created_at) values
  ('20000000-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000012', 'user', 'q1', now()),
  ('20000000-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000012', 'assistant', 'a1', now()),
  ('20000000-0000-4000-8000-000000000001', 'bbbbbbbb-0000-4000-8000-000000000012', 'user', 'old', date_trunc('month', now()) - interval '1 day');
do $$ begin assert public.ai_messages_this_month('bbbbbbbb-0000-4000-8000-000000000012') = 1, 'monthly count: user messages this month only'; end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000012', true);
do $$ begin
  assert (select count(*) from public.entitlements) = 1, 'B sees only own entitlement';
  assert (public.my_ai_allowance() ->> 'plan') = 'free', 'expired Plus is free plan';
  assert (public.my_ai_allowance() ->> 'used')::int = 1, 'free plan counts the month';
  begin
    update public.entitlements set expires_at = null where user_id = 'bbbbbbbb-0000-4000-8000-000000000012';
    raise exception 'user updated own entitlement';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.has_entitlement('aaaaaaaa-0000-4000-8000-000000000011');
    raise exception 'user called has_entitlement';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claim.sub', 'cccccccc-0000-4000-8000-000000000013', true);
do $$ begin assert (public.my_ai_allowance() ->> 'plan') = 'plus', 'lifetime is Plus'; end $$;
reset role;
rollback;
