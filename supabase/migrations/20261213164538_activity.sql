-- Activity log: who changed what in each trip. Run this whole file once in the Supabase SQL editor.
-- The older app keeps working afterwards: the two new values are optional, and without them
-- nothing is logged.

create table public.activity (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  action text not null check (action in ('trip_created', 'expense_added', 'expense_edited', 'expense_deleted',
    'payment_marked', 'payment_undone', 'friend_added', 'friend_removed', 'budget_set', 'budget_removed', 'trip_opened')),
  actor_friend uuid,
  device_id uuid not null,
  expense_id uuid,
  amount integer,
  old_amount integer,
  title text,
  created_at timestamptz not null default now()
);
create index activity_trip_time on public.activity (trip_id, created_at desc);

-- No policies: only the functions below (which check the trip code) can read or write it.
alter table public.activity enable row level security;
revoke all on public.activity from anon, authenticated;

create function private.log_activity(p_trip uuid, p_action text, p_device uuid, p_actor uuid,
  p_expense uuid default null, p_amount integer default null, p_old integer default null, p_title text default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.activity (trip_id, action, device_id, actor_friend, expense_id, amount, old_amount, title)
  select p_trip, p_action, p_device, p_actor, p_expense, p_amount, p_old, p_title where p_device is not null;
$$;
revoke all on function private.log_activity(uuid, text, uuid, uuid, uuid, integer, integer, text) from public, anon, authenticated;

drop function public.create_trip(text, text[], integer);
create function public.create_trip(p_name text, p_friends text[], p_budget integer default null,
  p_device uuid default null, p_actor uuid default null)
returns text language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_code text; v_name text; v_friend uuid; v_first uuid;
begin
  if coalesce(char_length(btrim(p_name)), 0) not between 1 and 40 then raise exception 'Give your trip a name.'; end if;
  if coalesce(cardinality(p_friends), 0) not between 2 and 50 then raise exception 'Add 2 to 50 friends, including you.'; end if;
  if p_budget not between 1 and 10000000 then raise exception 'Enter the budget in whole rupees.'; end if;
  insert into public.trips (name, budget) values (btrim(p_name), p_budget) returning id, code into v_id, v_code;
  foreach v_name in array p_friends loop
    insert into public.friends (trip_id, name) values (v_id, btrim(v_name)) returning id into v_friend;
    v_first := coalesce(v_first, v_friend);   -- the first friend is "(You)"
  end loop;
  perform private.log_activity(v_id, 'trip_created', p_device, coalesce(p_actor, v_first), null, p_budget, null, btrim(p_name));
  return v_code;
end $$;

drop function public.add_friend(text, text);
create function public.add_friend(p_code text, p_name text, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_name text := btrim(coalesce(p_name, ''));
begin
  if char_length(v_name) not between 1 and 24 then raise exception 'Type a name first.'; end if;
  if (select count(*) from public.friends where trip_id = v_trip) >= 50 then raise exception 'A trip can have up to 50 friends.'; end if;
  if exists (select 1 from public.friends where trip_id = v_trip and lower(name) = lower(v_name)) then
    raise exception '% is already on the list.', v_name;
  end if;
  insert into public.friends (trip_id, name) values (v_trip, v_name);
  perform private.log_activity(v_trip, 'friend_added', p_device, p_actor, null, null, null, v_name);
end $$;

drop function public.remove_friend(text, uuid);
create function public.remove_friend(p_code text, p_friend uuid, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_name text;
begin
  if exists (select 1 from public.expenses e where e.trip_id = v_trip and coalesce((e.shares ->> p_friend::text)::numeric, 0) > 0) then
    raise exception 'This friend has a share in an expense, so they cannot be removed.';
  end if;
  delete from public.friends where trip_id = v_trip and id = p_friend returning name into v_name;
  if v_name is not null then
    perform private.log_activity(v_trip, 'friend_removed', p_device, p_actor, null, null, null, v_name);
  end if;
exception when foreign_key_violation then
  raise exception 'This friend is part of an expense or payment, so they cannot be removed.';
end $$;

drop function public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb);
create function public.save_expense(p_code text, p_expense uuid, p_title text, p_amount integer, p_payer uuid, p_split uuid[],
  p_split_mode text default 'equal', p_shares jsonb default null, p_split_inputs jsonb default null,
  p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_trip uuid := private.open_trip(p_code); v_id uuid := p_expense; v_title text := btrim(coalesce(p_title, ''));
  v_mode text := coalesce(p_split_mode, 'equal'); v_shares jsonb; v_inputs jsonb; v_old integer;
begin
  if p_amount is null or p_amount not between 1 and 10000000 then raise exception 'Enter the amount in whole rupees.'; end if;
  if char_length(v_title) not between 1 and 60 then raise exception 'Say what it was for.'; end if;
  if coalesce(cardinality(p_split), 0) = 0 then raise exception 'Choose at least one person to split between.'; end if;
  if v_mode not in ('equal', 'exact', 'shares') then raise exception 'Unknown way of splitting.'; end if;

  if v_mode <> 'equal' then
    if p_shares is null or jsonb_typeof(p_shares) <> 'object' then raise exception 'The amounts per person are missing.'; end if;
    if exists (select 1 from jsonb_object_keys(p_shares) as k
               where not exists (select 1 from public.friends f where f.trip_id = v_trip and f.id::text = k)) then
      raise exception 'Someone in this split is not on this trip.';
    end if;
    if exists (select 1 from jsonb_each(p_shares) as s where jsonb_typeof(s.value) <> 'number' or s.value::text !~ '^[0-9]+$') then
      raise exception 'Each person''s amount must be whole rupees.';
    end if;
    if (select coalesce(sum(s.value::numeric), 0) from jsonb_each_text(p_shares) as s) <> p_amount then
      raise exception 'The amounts per person must add up to the total.';
    end if;
    if exists (select 1 from jsonb_each_text(p_shares) as s where s.value::numeric > 0 and not (s.key = any (p_split::text[]))) then
      raise exception 'Everyone with an amount must be included in the split.';
    end if;
    v_shares := p_shares;
    v_inputs := p_split_inputs;
  end if;

  if v_id is null then
    if (select count(*) from public.expenses where trip_id = v_trip) >= 1000 then raise exception 'This trip has too many expenses.'; end if;
    insert into public.expenses (trip_id, title, amount, paid_by, split_mode, shares, split_inputs)
      values (v_trip, v_title, p_amount, p_payer, v_mode, v_shares, v_inputs) returning id into v_id;
  else
    select amount into v_old from public.expenses where trip_id = v_trip and id = v_id;
    update public.expenses set title = v_title, amount = p_amount, paid_by = p_payer,
      split_mode = v_mode, shares = v_shares, split_inputs = v_inputs where trip_id = v_trip and id = v_id;
    if not found then raise exception 'Someone else deleted this expense.'; end if;
    delete from public.shares where expense_id = v_id;
  end if;
  insert into public.shares (trip_id, expense_id, friend_id) select distinct v_trip, v_id, x from unnest(p_split) as x;
  perform private.log_activity(v_trip, case when p_expense is null then 'expense_added' else 'expense_edited' end,
    p_device, p_actor, v_id, p_amount, v_old, v_title);
end $$;

drop function public.delete_expense(text, uuid);
create function public.delete_expense(p_code text, p_expense uuid, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_title text; v_amount integer;
begin
  delete from public.expenses where trip_id = v_trip and id = p_expense returning title, amount into v_title, v_amount;
  if v_title is not null then
    perform private.log_activity(v_trip, 'expense_deleted', p_device, p_actor, p_expense, v_amount, null, v_title);
  end if;
end $$;

drop function public.add_payment(text, uuid, uuid, integer, integer);
create function public.add_payment(p_code text, p_from uuid, p_to uuid, p_amount integer, p_version integer,
  p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code);
begin
  if (select version from public.trips where id = v_trip) <> p_version + 1 then
    raise exception 'Someone else changed this trip. Check the list and try again.';
  end if;
  insert into public.payments (trip_id, from_friend, to_friend, amount) values (v_trip, p_from, p_to, p_amount);
  perform private.log_activity(v_trip, 'payment_marked', p_device, p_actor, null, p_amount, null,
    (select name from public.friends where id = p_from) || ' → ' || (select name from public.friends where id = p_to));
end $$;

drop function public.delete_payment(text, uuid);
create function public.delete_payment(p_code text, p_payment uuid, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_from uuid; v_to uuid; v_amount integer;
begin
  delete from public.payments where trip_id = v_trip and id = p_payment
    returning from_friend, to_friend, amount into v_from, v_to, v_amount;
  if v_amount is not null then
    perform private.log_activity(v_trip, 'payment_undone', p_device, p_actor, null, v_amount, null,
      (select name from public.friends where id = v_from) || ' → ' || (select name from public.friends where id = v_to));
  end if;
end $$;

drop function public.set_budget(text, integer);
create function public.set_budget(p_code text, p_budget integer, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_old integer;
begin
  if p_budget not between 1 and 10000000 then raise exception 'Enter the budget in whole rupees.'; end if;
  select budget into v_old from public.trips where id = v_trip;
  update public.trips set budget = p_budget where id = v_trip;
  perform private.log_activity(v_trip, case when p_budget is null then 'budget_removed' else 'budget_set' end,
    p_device, p_actor, null, p_budget, v_old);
end $$;

-- Does not count as a change to the trip, so it never gets in the way of "Mark as paid".
create function public.log_open(p_code text, p_device uuid, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid;
begin
  select id into v_trip from public.trips where code = p_code;
  if v_trip is null then raise exception 'Trip not found.'; end if;
  perform private.log_activity(v_trip, 'trip_opened', p_device, p_actor);
end $$;

create function public.get_activity(p_code text, p_limit integer default 50)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('action', a.action, 'actor', a.actor_friend, 'amount', a.amount,
           'oldAmount', a.old_amount, 'title', a.title, 'at', floor(extract(epoch from a.created_at) * 1000))
         order by a.created_at desc, a.id), '[]'::jsonb)
  from (select x.* from public.activity x join public.trips t on t.id = x.trip_id
        where t.code = p_code order by x.created_at desc, x.id
        limit least(greatest(coalesce(p_limit, 50), 1), 200)) a;
$$;

-- The same access as before: the app's public key may call these, and nothing else.
do $$
declare f text;
begin
  foreach f in array array[
    'create_trip(text, text[], integer, uuid, uuid)', 'add_friend(text, text, uuid, uuid)',
    'remove_friend(text, uuid, uuid, uuid)', 'save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb, uuid, uuid)',
    'delete_expense(text, uuid, uuid, uuid)', 'add_payment(text, uuid, uuid, integer, integer, uuid, uuid)',
    'delete_payment(text, uuid, uuid, uuid)', 'set_budget(text, integer, uuid, uuid)',
    'log_open(text, uuid, uuid)', 'get_activity(text, integer)'] loop
    execute 'revoke all on function public.' || f || ' from public, authenticated';
    execute 'grant execute on function public.' || f || ' to anon, service_role';
  end loop;
end $$;

notify pgrst, 'reload schema';
