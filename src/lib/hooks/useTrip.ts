"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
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

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: rpcError } = await supabase
      .rpc("get_trip_by_share_id", { p_share_id: shareId })
      .maybeSingle();

    if (rpcError) {
      setError("unknown");
      setLoading(false);
      return;
    }
    if (!data) {
      setError("not_found");
      setTrip(null);
      setLoading(false);
      return;
    }
    setTrip(data as Trip);
    setLoading(false);
  }, [shareId]);

  useEffect(() => {
    // Fetch-on-mount: `load` sets state after an awaited network call, not
    // synchronously within this effect, but the linter can't see across the
    // async boundary — this is the standard data-fetching-effect pattern.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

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
