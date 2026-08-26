-- 0008_realtime_broadcast.sql
-- Step 9: realtime sync via "Broadcast from Database" (see 0002_rls.sql's
-- security model comment, item 3). A trigger on each syncable table sends a
-- change payload to a `trip:<trip_id>` topic. Clients subscribe to that
-- topic as a PRIVATE realtime channel — never `postgres_changes`, which
-- would need a table-level SELECT policy we deliberately never grant.

create or replace function public.broadcast_trip_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_trip_id uuid;
begin
  -- NEW is null on DELETE, OLD is null on INSERT; one of them always has trip_id.
  v_trip_id := coalesce(new.trip_id, old.trip_id);

  perform realtime.broadcast_changes(
    'trip:' || v_trip_id::text, -- topic: one channel per trip, shared by all 4 tables
    TG_TABLE_NAME,               -- event name: the table, so clients can filter cheaply
    TG_OP,                       -- operation: INSERT / UPDATE / DELETE
    TG_TABLE_NAME,
    TG_TABLE_SCHEMA,
    new,
    old
  );

  return null; -- AFTER trigger; return value is ignored
end;
$$;

drop trigger if exists members_broadcast_trigger on public.members;
create trigger members_broadcast_trigger
  after insert or update or delete on public.members
  for each row execute function public.broadcast_trip_row_change();

drop trigger if exists places_broadcast_trigger on public.places;
create trigger places_broadcast_trigger
  after insert or update or delete on public.places
  for each row execute function public.broadcast_trip_row_change();

drop trigger if exists flights_broadcast_trigger on public.flights;
create trigger flights_broadcast_trigger
  after insert or update or delete on public.flights
  for each row execute function public.broadcast_trip_row_change();

drop trigger if exists events_broadcast_trigger on public.events;
create trigger events_broadcast_trigger
  after insert or update or delete on public.events
  for each row execute function public.broadcast_trip_row_change();

-- The trips table is keyed by its own `id`, not a `trip_id` FK, so it gets
-- its own trigger function. Only UPDATE matters here (title/date edits) —
-- there's no "insert" a link-holder can observe (the row exists before
-- anyone has the share link) and no delete exposed in the UI.
create or replace function public.broadcast_trip_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.broadcast_changes(
    'trip:' || new.id::text,
    TG_TABLE_NAME,
    TG_OP,
    TG_TABLE_NAME,
    TG_TABLE_SCHEMA,
    new,
    old
  );

  return null;
end;
$$;

drop trigger if exists trips_broadcast_trigger on public.trips;
create trigger trips_broadcast_trigger
  after update on public.trips
  for each row execute function public.broadcast_trip_change();

-- Realtime Authorization: DB broadcasts only reach clients on PRIVATE
-- channels, gated by RLS on realtime.messages. There is no `authenticated`
-- role in this app — everyone connects with the anon key — so we authorize
-- `anon`, but scoped to the `trip:` topic prefix only. This grants nothing
-- new: a client still needs the exact trip_id (the same capability token
-- already required for every RPC call) to open a given trip's channel, so
-- widening which topic *prefix* anon may listen on doesn't expose any
-- specific trip's data on its own.
drop policy if exists "anon can receive trip broadcasts" on realtime.messages;
create policy "anon can receive trip broadcasts"
on realtime.messages
for select
to anon
using ( (select realtime.topic()) like 'trip:%' );
