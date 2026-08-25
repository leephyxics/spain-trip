-- 0004_rpc_members.sql
-- RPC surface for step 2: member CRUD.
-- Same pattern as 0003_rpc_trip.sql — SECURITY DEFINER, explicit trip_id /
-- member_id parameters, no bare table access.

create or replace function public.list_members(p_trip_id uuid)
returns setof public.members
language sql
security definer
stable
set search_path = public
as $$
  select m.*
  from public.members m
  where m.trip_id = p_trip_id
  order by m.sort_order, m.created_at;
$$;

create or replace function public.create_member(
  p_trip_id uuid,
  p_name text,
  p_color text
)
returns public.members
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member public.members;
  v_next_order int;
begin
  if coalesce(trim(p_name), '') = '' then
    raise exception 'name is required';
  end if;

  select coalesce(max(sort_order) + 1, 0)
    into v_next_order
    from public.members
   where trip_id = p_trip_id;

  insert into public.members (trip_id, name, color, sort_order)
  values (p_trip_id, trim(p_name), p_color, v_next_order)
  returning * into v_member;

  return v_member;
end;
$$;

-- p_name / p_color are optional: pass only the field you're changing and
-- the other keeps its current value (avoids accidentally nulling a column
-- when the caller only meant to update one of the two).
create or replace function public.update_member(
  p_member_id uuid,
  p_name text default null,
  p_color text default null
)
returns public.members
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member public.members;
begin
  if p_name is not null and trim(p_name) = '' then
    raise exception 'name is required';
  end if;

  update public.members
     set name = coalesce(trim(p_name), name),
         color = coalesce(p_color, color)
   where id = p_member_id
   returning * into v_member;

  if not found then
    raise exception 'member not found';
  end if;

  return v_member;
end;
$$;

create or replace function public.delete_member(p_member_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.members where id = p_member_id;
$$;

grant execute on function public.list_members(uuid) to anon, authenticated;
grant execute on function public.create_member(uuid, text, text) to anon, authenticated;
grant execute on function public.update_member(uuid, text, text) to anon, authenticated;
grant execute on function public.delete_member(uuid) to anon, authenticated;
