-- 0006_rpc_flights.sql
-- Step 6: flights tab CRUD. Same pattern as places/members — SECURITY
-- DEFINER RPCs, trip_id/flight_id parameters only, no direct table access.

create or replace function public.list_flights(p_trip_id uuid)
returns setof public.flights
language sql
security definer
stable
set search_path = public
as $$
  select f.*
  from public.flights f
  where f.trip_id = p_trip_id
  order by f.dep_at nulls last, f.created_at;
$$;

create or replace function public.create_flight(
  p_trip_id uuid,
  p_direction text,
  p_airline text default null,
  p_flight_no text default null,
  p_dep_airport text default null,
  p_arr_airport text default null,
  p_dep_at timestamptz default null,
  p_arr_at timestamptz default null,
  p_booking_ref text default null,
  p_seat text default null,
  p_memo text default null
)
returns public.flights
language plpgsql
security definer
set search_path = public
as $$
declare
  v_flight public.flights;
begin
  if p_direction not in ('outbound', 'return', 'domestic') then
    raise exception 'invalid direction: %', p_direction;
  end if;

  insert into public.flights (
    trip_id, direction, airline, flight_no, dep_airport, arr_airport,
    dep_at, arr_at, booking_ref, seat, memo
  )
  values (
    p_trip_id, p_direction, p_airline, p_flight_no, p_dep_airport, p_arr_airport,
    p_dep_at, p_arr_at, p_booking_ref, p_seat, p_memo
  )
  returning * into v_flight;

  return v_flight;
end;
$$;

-- All fields but the id are optional: pass only what changed.
create or replace function public.update_flight(
  p_flight_id uuid,
  p_direction text default null,
  p_airline text default null,
  p_flight_no text default null,
  p_dep_airport text default null,
  p_arr_airport text default null,
  p_dep_at timestamptz default null,
  p_arr_at timestamptz default null,
  p_booking_ref text default null,
  p_seat text default null,
  p_memo text default null,
  p_clear_dep_at boolean default false,
  p_clear_arr_at boolean default false
)
returns public.flights
language plpgsql
security definer
set search_path = public
as $$
declare
  v_flight public.flights;
begin
  if p_direction is not null and p_direction not in ('outbound', 'return', 'domestic') then
    raise exception 'invalid direction: %', p_direction;
  end if;

  update public.flights
     set direction   = coalesce(p_direction, direction),
         airline     = coalesce(p_airline, airline),
         flight_no   = coalesce(p_flight_no, flight_no),
         dep_airport = coalesce(p_dep_airport, dep_airport),
         arr_airport = coalesce(p_arr_airport, arr_airport),
         dep_at      = case when p_clear_dep_at then null else coalesce(p_dep_at, dep_at) end,
         arr_at      = case when p_clear_arr_at then null else coalesce(p_arr_at, arr_at) end,
         booking_ref = coalesce(p_booking_ref, booking_ref),
         seat        = coalesce(p_seat, seat),
         memo        = coalesce(p_memo, memo)
   where id = p_flight_id
   returning * into v_flight;

  if not found then
    raise exception 'flight not found';
  end if;

  return v_flight;
end;
$$;

create or replace function public.delete_flight(p_flight_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.flights where id = p_flight_id;
$$;

grant execute on function public.list_flights(uuid) to anon, authenticated;
grant execute on function public.create_flight(uuid, text, text, text, text, text, timestamptz, timestamptz, text, text, text) to anon, authenticated;
grant execute on function public.update_flight(uuid, text, text, text, text, text, timestamptz, timestamptz, text, text, text, boolean, boolean) to anon, authenticated;
grant execute on function public.delete_flight(uuid) to anon, authenticated;
