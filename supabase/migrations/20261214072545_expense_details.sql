-- Expense details: category, date, several payers, percent splits.
-- Run the activity file (..._activity.sql) FIRST, then this whole file once in the Supabase SQL editor.
-- Existing expenses are not changed: they keep one payer and their old split.

do $$ begin
  if to_regclass('public.activity') is null then raise exception 'Run the activity file first, then this one.'; end if;
end $$;

-- "split_mode" is the split type and "shares" holds each person's amount (both existed already).
-- "paid_amounts" holds what each person paid. "paid_by" stays as the main payer.
alter table public.expenses
  add column category text check (category in ('food', 'stay', 'travel', 'activities', 'shopping', 'other')),
  add column paid_amounts jsonb,
  add column spent_on date;
alter table public.expenses drop constraint expenses_split_mode_check;
alter table public.expenses add constraint expenses_split_mode_check check (split_mode in ('equal', 'exact', 'percent', 'shares'));

create or replace function public.get_trip(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', t.code, 'name', t.name, 'version', t.version, 'budget', t.budget,
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name) order by f.position)
                         from public.friends f where f.trip_id = t.id), '[]'::jsonb),
    'expenses', coalesce((select jsonb_agg(jsonb_build_object(
                    'id', e.id, 'title', e.title, 'amount', e.amount, 'payer', e.paid_by, 'paid', e.paid_amounts,
                    'splitMode', e.split_mode, 'shares', e.shares, 'splitInputs', e.split_inputs, 'category', e.category,
                    'date', d.day, 'createdAt', d.ms,
                    'split', (select coalesce(jsonb_agg(s.friend_id order by f.position), '[]'::jsonb)
                              from public.shares s join public.friends f on f.id = s.friend_id where s.expense_id = e.id)
                  ) order by d.ms, e.created_at, e.id)
                  from public.expenses e
                  cross join lateral (select coalesce(e.spent_on, (e.created_at at time zone 'Asia/Kolkata')::date) as day,
                    floor(extract(epoch from case
                      when e.spent_on is null or e.spent_on = (e.created_at at time zone 'Asia/Kolkata')::date then e.created_at
                      else (e.spent_on + time '12:00') at time zone 'Asia/Kolkata' end) * 1000) as ms) d
                  where e.trip_id = t.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'from', p.from_friend, 'to', p.to_friend, 'amount', p.amount)
                          order by p.created_at, p.id) from public.payments p where p.trip_id = t.id), '[]'::jsonb))
  from public.trips t where t.code = p_code
$$;

drop function public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb, uuid, uuid);
create function public.save_expense(p_code text, p_expense uuid, p_title text, p_amount integer, p_payer uuid, p_split uuid[],
  p_split_mode text default 'equal', p_shares jsonb default null, p_split_inputs jsonb default null,
  p_category text default null, p_paid jsonb default null, p_date date default null,
  p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_trip uuid := private.open_trip(p_code); v_id uuid := p_expense; v_title text := btrim(coalesce(p_title, ''));
  v_mode text := coalesce(p_split_mode, 'equal'); v_old integer; v_map jsonb;
begin
  if p_amount is null or p_amount not between 1 and 10000000 then raise exception 'Enter the amount in whole rupees.'; end if;
  if char_length(v_title) not between 1 and 60 then raise exception 'Say what it was for.'; end if;
  if coalesce(cardinality(p_split), 0) = 0 then raise exception 'Choose at least one person to split between.'; end if;
  if v_mode not in ('equal', 'exact', 'percent', 'shares') then raise exception 'Unknown way of splitting.'; end if;
  if v_mode <> 'equal' and p_shares is null then raise exception 'The amounts per person are missing.'; end if;

  -- Both lists of amounts (who owes, who paid) must be whole rupees, on this trip, adding up to the total.
  foreach v_map in array array[p_shares, p_paid] loop
    continue when v_map is null;
    if jsonb_typeof(v_map) <> 'object' then raise exception 'The amounts per person are missing.'; end if;
    if exists (select 1 from jsonb_object_keys(v_map) as k
               where not exists (select 1 from public.friends f where f.trip_id = v_trip and f.id::text = k)) then
      raise exception 'Someone here is not on this trip.';
    end if;
    if exists (select 1 from jsonb_each(v_map) as s where jsonb_typeof(s.value) <> 'number' or s.value::text !~ '^[0-9]+$') then
      raise exception 'Each person''s amount must be whole rupees.';
    end if;
    if (select coalesce(sum(s.value::numeric), 0) from jsonb_each_text(v_map) as s) <> p_amount then
      raise exception 'The amounts per person must add up to the total.';
    end if;
  end loop;
  if p_shares is not null and exists (select 1 from jsonb_each_text(p_shares) as s where s.value::numeric > 0 and not (s.key = any (p_split::text[]))) then
    raise exception 'Everyone with an amount must be included in the split.';
  end if;

  if v_id is null then
    if (select count(*) from public.expenses where trip_id = v_trip) >= 1000 then raise exception 'This trip has too many expenses.'; end if;
    insert into public.expenses (trip_id, title, amount, paid_by, split_mode, shares, split_inputs, category, paid_amounts, spent_on)
      values (v_trip, v_title, p_amount, p_payer, v_mode, p_shares, p_split_inputs, p_category, p_paid, p_date) returning id into v_id;
  else
    select amount into v_old from public.expenses where trip_id = v_trip and id = v_id;
    update public.expenses set title = v_title, amount = p_amount, paid_by = p_payer, split_mode = v_mode,
      shares = p_shares, split_inputs = p_split_inputs, paid_amounts = p_paid,
      category = coalesce(p_category, category), spent_on = coalesce(p_date, spent_on)
      where trip_id = v_trip and id = v_id;
    if not found then raise exception 'Someone else deleted this expense.'; end if;
    delete from public.shares where expense_id = v_id;
  end if;
  insert into public.shares (trip_id, expense_id, friend_id) select distinct v_trip, v_id, x from unnest(p_split) as x;
  perform private.log_activity(v_trip, case when p_expense is null then 'expense_added' else 'expense_edited' end,
    p_device, p_actor, v_id, p_amount, v_old, v_title);
end $$;
revoke all on function public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb, text, jsonb, date, uuid, uuid) from public, authenticated;
grant execute on function public.save_expense(text, uuid, text, integer, uuid, uuid[], text, jsonb, jsonb, text, jsonb, date, uuid, uuid) to anon, service_role;

-- Someone who paid part of a bill cannot be removed either.
create or replace function public.remove_friend(p_code text, p_friend uuid, p_device uuid default null, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid := private.open_trip(p_code); v_name text;
begin
  if exists (select 1 from public.expenses e where e.trip_id = v_trip
             and (coalesce((e.shares ->> p_friend::text)::numeric, 0) > 0 or coalesce((e.paid_amounts ->> p_friend::text)::numeric, 0) > 0)) then
    raise exception 'This friend is part of an expense, so they cannot be removed.';
  end if;
  delete from public.friends where trip_id = v_trip and id = p_friend returning name into v_name;
  if v_name is not null then
    perform private.log_activity(v_trip, 'friend_removed', p_device, p_actor, null, null, null, v_name);
  end if;
exception when foreign_key_violation then
  raise exception 'This friend is part of an expense or payment, so they cannot be removed.';
end $$;

notify pgrst, 'reload schema';
