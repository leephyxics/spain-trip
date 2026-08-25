-- 0001_init.sql
-- Core schema for the Spain trip planner: trips, members, places, flights, events.
-- No auth is used; access control is handled entirely in 0002_rls.sql via
-- RLS + SECURITY DEFINER RPC functions (see that file's header comment).

create extension if not exists "pgcrypto"; -- for gen_random_uuid()

-- ---------------------------------------------------------------------------
-- updated_at helper trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- trips
-- ---------------------------------------------------------------------------
create table public.trips (
  id          uuid primary key default gen_random_uuid(),
  share_id    text not null unique,
  title       text not null,
  start_date  date,
  end_date    date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on column public.trips.share_id is
  'Random URL-safe token used in /trip/[shareId]. Treat as a secret capability token: anyone who has it can view and edit the trip.';

create trigger trips_set_updated_at
  before update on public.trips
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- members
-- ---------------------------------------------------------------------------
create table public.members (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  name        text not null,
  color       text not null, -- hex color, e.g. '#C1653C'
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index members_trip_id_idx on public.members(trip_id);

create trigger members_set_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- places
-- ---------------------------------------------------------------------------
create table public.places (
  id              uuid primary key default gen_random_uuid(),
  trip_id         uuid not null references public.trips(id) on delete cascade,
  member_id       uuid references public.members(id) on delete set null,
  name            text not null,
  address         text,
  lat             double precision,
  lng             double precision,
  google_place_id text,
  category        text not null default 'etc'
                    check (category in ('sightseeing', 'restaurant', 'cafe', 'shopping', 'etc')),
  memo            text,
  on_map          boolean not null default false,
  visited         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index places_trip_id_idx on public.places(trip_id);
create index places_member_id_idx on public.places(member_id);
create index places_trip_on_map_idx on public.places(trip_id, on_map) where on_map = true;

create trigger places_set_updated_at
  before update on public.places
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- flights
-- ---------------------------------------------------------------------------
create table public.flights (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips(id) on delete cascade,
  direction     text not null check (direction in ('outbound', 'return', 'domestic')),
  airline       text,
  flight_no     text,
  dep_airport   text, -- e.g. "ICN 인천국제공항"
  arr_airport   text,
  dep_at        timestamptz,
  arr_at        timestamptz,
  booking_ref   text,
  seat          text,
  memo          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index flights_trip_id_idx on public.flights(trip_id);

create trigger flights_set_updated_at
  before update on public.flights
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- events (calendar)
-- ---------------------------------------------------------------------------
create table public.events (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  title       text not null,
  start_at    timestamptz not null,
  end_at      timestamptz not null,
  all_day     boolean not null default false,
  location    text,
  place_id    uuid references public.places(id) on delete set null,
  member_id   uuid references public.members(id) on delete set null,
  memo        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index events_trip_id_idx on public.events(trip_id);
create index events_trip_start_idx on public.events(trip_id, start_at);
create index events_place_id_idx on public.events(place_id);
create index events_member_id_idx on public.events(member_id);

create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();
