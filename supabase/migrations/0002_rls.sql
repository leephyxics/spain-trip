-- 0002_rls.sql
--
-- SECURITY MODEL
-- ---------------------------------------------------------------------------
-- This app has no login. The `anon` key used by the browser is public (it
-- ships in the client JS bundle), so it must NOT be enough on its own to
-- read or write any row. "Anyone with the trip link can view/edit" must mean
-- exactly that trip, not every trip ever created.
--
-- We enforce this by:
--   1. Enabling RLS on every table below with ZERO policies for `anon` /
--      `authenticated`. In Postgres, RLS enabled + no matching policy means
--      the row is inaccessible — this blocks ALL direct table access via
--      PostgREST (no `select * from trips`, no unfiltered scans of `places`
--      etc.), even though the anon key is public.
--   2. All reads and writes happen through SECURITY DEFINER RPC functions
--      (see 0003_rpc_trip.sql and the per-feature migrations added in later
--      steps) that take a share_id or trip_id/row id as an explicit
--      parameter and filter inside the function body. The client can never
--      omit that filter, unlike a raw table query.
--   3. Realtime sync (added in a later step) uses "Broadcast from Database"
--      (a trigger that sends change payloads to a `trip:<trip_id>` topic)
--      rather than `postgres_changes`, so it does not need a table-level
--      SELECT policy either.
--
-- trip_id / row ids are random UUIDv4s (effectively unguessable), so once a
-- client has resolved a trip via its share_id, using that trip_id as a
-- capability token for subsequent RPC calls is safe.
-- ---------------------------------------------------------------------------

alter table public.trips   enable row level security;
alter table public.members enable row level security;
alter table public.places  enable row level security;
alter table public.flights enable row level security;
alter table public.events  enable row level security;

-- Defense in depth: explicitly revoke direct table privileges from anon and
-- authenticated. RLS with no policies already denies all rows, but removing
-- the underlying GRANT too means a future migration can't accidentally
-- expose data just by adding a policy without anyone noticing the grant was
-- still there.
revoke all on public.trips   from anon, authenticated;
revoke all on public.members from anon, authenticated;
revoke all on public.places  from anon, authenticated;
revoke all on public.flights from anon, authenticated;
revoke all on public.events  from anon, authenticated;

-- service_role (used only by trusted server contexts, never the browser)
-- bypasses RLS by default in Supabase and keeps full access.
