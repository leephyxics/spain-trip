-- 0003_rpc_trip.sql
-- RPC surface for step 1: create a trip and resolve one by its share_id.
-- All functions are SECURITY DEFINER so they can read/write past the
-- deny-by-default RLS from 0002_rls.sql, and each one filters explicitly on
-- a caller-supplied share_id/trip_id — never a bare table scan.

create or replace function public._generate_share_id(len int default 10)
returns text
language sql
volatile
as $$
  select string_agg(
    substr(
      'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', -- no 0/O/1/l/I to avoid ambiguity
      (random() * 57)::int + 1,
      1
    ),
    ''
  )
  from generate_series(1, len);
$$;

-- Create a new trip and return it. Retries on the (astronomically unlikely)
-- share_id collision.
create or replace function public.create_trip(
  p_title text,
  p_start_date date default null,
  p_end_date date default null
)
returns public.trips
language plpgsql
security definer
set search_path = public
as $$
declare
  v_share_id text;
  v_trip public.trips;
begin
  if coalesce(trim(p_title), '') = '' then
    raise exception 'title is required';
  end if;

  loop
    v_share_id := public._generate_share_id(10);
    begin
      insert into public.trips (share_id, title, start_date, end_date)
      values (v_share_id, p_title, p_start_date, p_end_date)
      returning * into v_trip;
      exit;
    exception when unique_violation then
      -- share_id collision: try again with a fresh one
    end;
  end loop;

  return v_trip;
end;
$$;

-- Resolve a trip by its share_id. Returns no rows if the share_id is
-- unknown (the client should treat that as "trip not found").
create or replace function public.get_trip_by_share_id(p_share_id text)
returns public.trips
language sql
security definer
stable
set search_path = public
as $$
  select t.*
  from public.trips t
  where t.share_id = p_share_id;
$$;

-- Update a trip's title/dates. p_trip_id is the capability token: whoever
-- has it (via the share link) may edit.
create or replace function public.update_trip(
  p_trip_id uuid,
  p_title text,
  p_start_date date,
  p_end_date date
)
returns public.trips
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trip public.trips;
begin
  if coalesce(trim(p_title), '') = '' then
    raise exception 'title is required';
  end if;

  update public.trips
     set title = p_title,
         start_date = p_start_date,
         end_date = p_end_date
   where id = p_trip_id
   returning * into v_trip;

  if not found then
    raise exception 'trip not found';
  end if;

  return v_trip;
end;
$$;

grant execute on function public.create_trip(text, date, date) to anon, authenticated;
grant execute on function public.get_trip_by_share_id(text) to anon, authenticated;
grant execute on function public.update_trip(uuid, text, date, date) to anon, authenticated;

-- _generate_share_id is an internal helper only, not meant to be called
-- directly from the client.
revoke execute on function public._generate_share_id(int) from anon, authenticated;
