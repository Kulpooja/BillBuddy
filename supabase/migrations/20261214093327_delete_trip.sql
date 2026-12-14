-- Deleting a trip, for its creator only. Only ADDS two functions (and a private helper);
-- nothing existing is changed or removed, and nothing is deleted by running this.

-- The creator is the device that created the trip. Trips made before the activity log have no
-- record of that, so for them it is whoever is the first friend on the list.
create function private.is_creator(p_trip uuid, p_device uuid, p_actor uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select a.device_id = p_device from public.activity a where a.trip_id = p_trip and a.action = 'trip_created' order by a.created_at limit 1),
    p_actor = (select f.id from public.friends f where f.trip_id = p_trip order by f.position limit 1),
    false);
$$;
revoke all on function private.is_creator(uuid, uuid, uuid) from public, anon, authenticated;

create function public.can_delete_trip(p_code text, p_device uuid, p_actor uuid default null)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select private.is_creator(t.id, p_device, p_actor) from public.trips t where t.code = p_code), false);
$$;

create function public.delete_trip(p_code text, p_device uuid, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_trip uuid;
begin
  select id into v_trip from public.trips where code = p_code for update;
  if v_trip is null then raise exception 'Trip not found.'; end if;
  if not private.is_creator(v_trip, p_device, p_actor) then raise exception 'Only the person who created this trip can delete it.'; end if;
  delete from public.payments where trip_id = v_trip;
  delete from public.expenses where trip_id = v_trip;
  delete from public.trips where id = v_trip;
end $$;

revoke all on function public.can_delete_trip(text, uuid, uuid), public.delete_trip(text, uuid, uuid) from public, authenticated;
grant execute on function public.can_delete_trip(text, uuid, uuid), public.delete_trip(text, uuid, uuid) to anon, service_role;

notify pgrst, 'reload schema';
