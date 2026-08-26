"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useTripBroadcast } from "@/lib/hooks/useTripBroadcast";
import type { Trip } from "@/types";

interface UseTripResult {
  trip: Trip | null;
  loading: boolean;
  /** null = no error, "not_found" = share_id doesn't match a trip, "unknown" = network/server error */
  error: "not_found" | "unknown" | null;
  refresh: () => Promise<void>;
  updateTrip: (input: {
    title: string;
    start_date: string | null;
    end_date: string | null;
  }) => Promise<Trip>;
}

export function useTrip(shareId: string): UseTripResult {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"not_found" | "unknown" | null>(null);

  // Shared by the loading-flagged initial fetch and the silent realtime
  // resync below, so a remote change (someone else renaming the trip)
  // doesn't flash a loading skeleton or the not-found/error screen.
  const fetchTrip = useCallback(async (): Promise<{ ok: boolean; notFound: boolean }> => {
    const { data, error: rpcError } = await supabase
      .rpc("get_trip_by_share_id", { p_share_id: shareId })
      .maybeSingle();
    if (rpcError) return { ok: false, notFound: false };
    if (!data) return { ok: false, notFound: true };
    setTrip(data as Trip);
    return { ok: true, notFound: false };
  }, [shareId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchTrip();
    if (!result.ok) {
      setError(result.notFound ? "not_found" : "unknown");
      if (result.notFound) setTrip(null);
    }
    setLoading(false);
  }, [fetchTrip]);

  useEffect(() => {
    // Fetch-on-mount: `load` sets state after an awaited network call, not
    // synchronously within this effect, but the linter can't see across the
    // async boundary — this is the standard data-fetching-effect pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // Topic is keyed by trip id, which isn't known until the fetch above
  // resolves — useTripBroadcast no-ops until then (see its own guard).
  useTripBroadcast(trip?.id ?? "", "trips", fetchTrip);

  const updateTrip = useCallback(
    async (input: {
      title: string;
      start_date: string | null;
      end_date: string | null;
    }) => {
      if (!trip) throw new Error("trip not loaded yet");
      const previous = trip;
      // optimistic update
      setTrip({ ...trip, ...input });
      const { data, error: rpcError } = await supabase
        .rpc("update_trip", {
          p_trip_id: trip.id,
          p_title: input.title,
          p_start_date: input.start_date,
          p_end_date: input.end_date,
        })
        .single();
      if (rpcError || !data) {
        setTrip(previous); // rollback
        throw rpcError ?? new Error("failed to update trip");
      }
      setTrip(data as Trip);
      return data as Trip;
    },
    [trip]
  );

  return { trip, loading, error, refresh: load, updateTrip };
}
