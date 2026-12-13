-- Trip budget and split modes. Run once in the Supabase SQL editor.
-- Safe for existing trips: new columns are empty or "equal", so balances do not change.
begin;

alter table public.trips add column budget integer check (budget between 1 and 10000000);

alter table public.expenses
  add column split_mode text not null default 'equal' check (split_mode in ('equal', 'exact', 'shares')),
  add column shares jsonb,        -- final rupees per friend id (empty for equal splits)
  add column split_inputs jsonb;  -- what was typed, so Edit can reopen it

-- These two get new inputs, so the old versions are removed first.
drop function public.create_trip(text, text[]);
drop function public.save_expense(text, uuid, text, integer, uuid, uuid[]);

create function public.create_trip(p_name text, p_friends text[], p_budget integer default null) returns text
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_code text; v_name text;
begin
  if coalesce(char_length(btrim(p_name)), 0) not between 1 and 40 then raise exception 'Give your trip a name.'; end if;
  if coalesce(cardinality(p_friends), 0) not between 2 and 50 then raise exception 'Add 2 to 50 friends, including you.'; end if;
  if p_budget not between 1 and 10000000 then raise exception 'Enter the budget in whole rupees.'; end if;
  insert into public.trips (name, budget) values (btrim(p_name), p_budget) returning id, code into v_id, v_code;
  foreach v_name in array p_friends loop
    insert into public.friends (trip_id, name) values (v_id, btrim(v_name));
  end loop;
  return v_code;
end $$;

-- An empty budget (null) removes it.
create function public.set_budget(p_code text, p_budget integer) returns void
language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code);
begin
  if p_budget not between 1 and 10000000 then raise exception 'Enter the budget in whole rupees.'; end if;
  update public.trips set budget = p_budget where id = v_trip;
end $$;

create or replace function public.get_trip(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', t.code, 'name', t.name, 'version', t.version, 'budget', t.budget,
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name) order by f.position)
                         from public.friends f where f.trip_id = t.id), '[]'::jsonb),
    'expenses', coalesce((select jsonb_agg(jsonb_build_object(
                    'id', e.id, 'title', e.title, 'amount', e.amount, 'payer', e.paid_by,
                    'splitMode', e.split_mode, 'shares', e.shares, 'splitInputs', e.split_inputs,
                    'createdAt', floor(extract(epoch from e.created_at) * 1000),
                    'split', (select coalesce(jsonb_agg(s.friend_id order by f.position), '[]'::jsonb)
                              from public.shares s join public.friends f on f.id = s.friend_id where s.expense_id = e.id)
                  ) order by e.created_at, e.id) from public.expenses e where e.trip_id = t.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'from', p.from_friend, 'to', p.to_friend, 'amount', p.amount)
                          order by p.created_at, p.id) from public.payments p where p.trip_id = t.id), '[]'::jsonb))
  from public.trips t where t.code = p_code
$$;

create function public.save_expense(p_code text, p_expense uuid, p_title text, p_amount integer, p_payer uuid, p_split uuid[],
  p_split_mode text default 'equal', p_shares jsonb default null, p_split_inputs jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_trip uuid := private.open_trip(p_code); v_id uuid := p_expense; v_title text := btrim(coalesce(p_title, ''));
  v_mode text := coalesce(p_split_mode, 'equal'); v_shares jsonb; v_inputs jsonb;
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
    update public.expenses set title = v_title, amount = p_amount, paid_by = p_payer,
      split_mode = v_mode, shares = v_shares, split_inputs = v_inputs where trip_id = v_trip and id = v_id;
    if not found then raise exception 'Someone else deleted this expense.'; end if;
    delete from public.shares where expense_id = v_id;
  end if;
  insert into public.shares (trip_id, expense_id, friend_id) select distinct v_trip, v_id, x from unnest(p_split) as x;
end $$;

create or replace function public.remove_friend(p_code text, p_friend uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code);
begin
  if exists (select 1 from public.expenses e where e.trip_id = v_trip and coalesce((e.shares ->> p_friend::text)::numeric, 0) > 0) then
    raise exception 'This friend has a share in an expense, so they cannot be removed.';
  end if;
  delete from public.friends where trip_id = v_trip and id = p_friend;
exception when foreign_key_violation then
  raise exception 'This friend is part of an expense or payment, so they cannot be removed.';
end $$;

-- Same access as before: only the app's public key may call these, and each one needs the trip code.
revoke all on function public.create_trip(text, text[], integer), public.set_budget(text, integer),
  public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb) from public, authenticated;
grant execute on function public.create_trip(text, text[], integer), public.set_budget(text, integer),
  public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb) to anon;

commit;

notify pgrst, 'reload schema';
