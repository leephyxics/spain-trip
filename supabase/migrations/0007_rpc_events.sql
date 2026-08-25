-- 0007_rpc_events.sql
-- Step 7: calendar tab CRUD. Same pattern as flights/places/members —
-- SECURITY DEFINER RPCs, trip_id/event_id parameters only.

create or replace function public.list_events(p_trip_id uuid)
returns setof public.events
language sql
security definer
stable
set search_path = public
as $$
  select e.*
  from public.events e
  where e.trip_id = p_trip_id
  order by e.start_at;
$$;

create or replace function public.create_event(
  p_trip_id uuid,
  p_title text,
  p_start_at timestamptz,
  p_end_at timestamptz,
  p_all_day boolean default false,
  p_location text default null,
  p_place_id uuid default null,
  p_member_id uuid default null,
  p_memo text default null
)
returns public.events
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events;
begin
  if coalesce(trim(p_title), '') = '' then
    raise exception 'title is required';
  end if;
  if p_end_at < p_start_at then
    raise exception 'end_at must not be before start_at';
  end if;

  insert into public.events (
    trip_id, title, start_at, end_at, all_day, location, place_id, member_id, memo
  )
  values (
    p_trip_id, trim(p_title), p_start_at, p_end_at, coalesce(p_all_day, false),
    p_location, p_place_id, p_member_id, p_memo
  )
  returning * into v_event;

  return v_event;
end;
$$;

-- All fields but the id are optional: pass only what changed. place_id and
-- member_id are nullable FKs, so coalesce alone can't express "unlink this"
-- — use p_clear_place_id / p_clear_member_id for that.
create or replace function public.update_event(
  p_event_id uuid,
  p_title text default null,
  p_start_at timestamptz default null,
  p_end_at timestamptz default null,
  p_all_day boolean default null,
  p_location text default null,
  p_place_id uuid default null,
  p_member_id uuid default null,
  p_memo text default null,
  p_clear_place_id boolean default false,
  p_clear_member_id boolean default false
)
returns public.events
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events;
  v_start timestamptz;
  v_end timestamptz;
begin
  if p_title is not null and trim(p_title) = '' then
    raise exception 'title is required';
  end if;

  select coalesce(p_start_at, start_at), coalesce(p_end_at, end_at)
    into v_start, v_end
    from public.events where id = p_event_id;

  if v_end < v_start then
    raise exception 'end_at must not be before start_at';
  end if;

  update public.events
     set title      = coalesce(trim(p_title), title),
         start_at   = v_start,
         end_at     = v_end,
         all_day    = coalesce(p_all_day, all_day),
         location   = coalesce(p_location, location),
         place_id   = case when p_clear_place_id then null else coalesce(p_place_id, place_id) end,
         member_id  = case when p_clear_member_id then null else coalesce(p_member_id, member_id) end,
         memo       = coalesce(p_memo, memo)
   where id = p_event_id
   returning * into v_event;

  if not found then
    raise exception 'event not found';
  end if;

  return v_event;
end;
$$;

create or replace function public.delete_event(p_event_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.events where id = p_event_id;
$$;

grant execute on function public.list_events(uuid) to anon, authenticated;
grant execute on function public.create_event(uuid, text, timestamptz, timestamptz, boolean, text, uuid, uuid, text) to anon, authenticated;
grant execute on function public.update_event(uuid, text, timestamptz, timestamptz, boolean, text, uuid, uuid, text, boolean, boolean) to anon, authenticated;
grant execute on function public.delete_event(uuid) to anon, authenticated;
