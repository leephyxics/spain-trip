-- 0005_rpc_places.sql
-- Step 3: wishlist places CRUD.

alter table public.places add column if not exists photo_url text;

comment on column public.places.photo_url is
  'Google Photo URI captured at add-time (Place.photos[0].getURI()). Embeds the Maps API key and may expire/rotate — not guaranteed to stay valid forever.';

create or replace function public.list_places(p_trip_id uuid)
returns setof public.places
language sql
security definer
stable
set search_path = public
as $$
  select p.*
  from public.places p
  where p.trip_id = p_trip_id
  order by p.created_at;
$$;

create or replace function public.create_place(
  p_trip_id uuid,
  p_member_id uuid,
  p_name text,
  p_address text default null,
  p_lat double precision default null,
  p_lng double precision default null,
  p_google_place_id text default null,
  p_category text default 'etc',
  p_memo text default null,
  p_photo_url text default null
)
returns public.places
language plpgsql
security definer
set search_path = public
as $$
declare
  v_place public.places;
begin
  if coalesce(trim(p_name), '') = '' then
    raise exception 'name is required';
  end if;

  insert into public.places (
    trip_id, member_id, name, address, lat, lng,
    google_place_id, category, memo, photo_url
  )
  values (
    p_trip_id, p_member_id, trim(p_name), p_address, p_lat, p_lng,
    p_google_place_id, coalesce(p_category, 'etc'), p_memo, p_photo_url
  )
  returning * into v_place;

  return v_place;
end;
$$;

-- All fields optional: pass only what changed. Booleans (on_map/visited)
-- use the same "omit to leave unchanged" convention.
create or replace function public.update_place(
  p_place_id uuid,
  p_name text default null,
  p_category text default null,
  p_memo text default null,
  p_on_map boolean default null,
  p_visited boolean default null
)
returns public.places
language plpgsql
security definer
set search_path = public
as $$
declare
  v_place public.places;
begin
  if p_name is not null and trim(p_name) = '' then
    raise exception 'name is required';
  end if;

  update public.places
     set name = coalesce(trim(p_name), name),
         category = coalesce(p_category, category),
         memo = coalesce(p_memo, memo),
         on_map = coalesce(p_on_map, on_map),
         visited = coalesce(p_visited, visited)
   where id = p_place_id
   returning * into v_place;

  if not found then
    raise exception 'place not found';
  end if;

  return v_place;
end;
$$;

create or replace function public.delete_place(p_place_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.places where id = p_place_id;
$$;

grant execute on function public.list_places(uuid) to anon, authenticated;
grant execute on function public.create_place(uuid, uuid, text, text, double precision, double precision, text, text, text, text) to anon, authenticated;
grant execute on function public.update_place(uuid, text, text, text, boolean, boolean) to anon, authenticated;
grant execute on function public.delete_place(uuid) to anon, authenticated;
