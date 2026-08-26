"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useTripBroadcast } from "@/lib/hooks/useTripBroadcast";
import type { Flight, FlightDirection } from "@/types";

export interface FlightInput {
  direction: FlightDirection;
  airline: string | null;
  flight_no: string | null;
  dep_airport: string | null;
  arr_airport: string | null;
  dep_at: string | null; // ISO datetime, or null to leave/clear
  arr_at: string | null;
  booking_ref: string | null;
  seat: string | null;
  memo: string | null;
}

interface UseFlightsResult {
  flights: Flight[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
  addFlight: (input: FlightInput) => Promise<Flight>;
  editFlight: (id: string, input: FlightInput) => Promise<void>;
  removeFlight: (id: string) => Promise<void>;
}

export function useFlights(tripId: string): UseFlightsResult {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Shared by the loading-flagged initial fetch and the silent realtime
  // resync below, so a remote change doesn't flash a loading skeleton.
  const fetchFlights = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc("list_flights", {
      p_trip_id: tripId,
    });
    if (rpcError) return false;
    setFlights((data ?? []) as Flight[]);
    return true;
  }, [tripId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const ok = await fetchFlights();
    if (!ok) setError(true);
    setLoading(false);
  }, [fetchFlights]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, see useTrip for rationale
    load();
  }, [load]);

  useTripBroadcast(tripId, "flights", fetchFlights);

  const addFlight = useCallback(
    async (input: FlightInput) => {
      const { data, error: rpcError } = await supabase
        .rpc("create_flight", {
          p_trip_id: tripId,
          p_direction: input.direction,
          p_airline: input.airline,
          p_flight_no: input.flight_no,
          p_dep_airport: input.dep_airport,
          p_arr_airport: input.arr_airport,
          p_dep_at: input.dep_at,
          p_arr_at: input.arr_at,
          p_booking_ref: input.booking_ref,
          p_seat: input.seat,
          p_memo: input.memo,
        })
        .single();
      if (rpcError || !data) throw rpcError ?? new Error("failed to create flight");
      const flight = data as Flight;
      setFlights((prev) =>
        [...prev, flight].sort((a, b) => (a.dep_at ?? "9999").localeCompare(b.dep_at ?? "9999"))
      );
      return flight;
    },
    [tripId]
  );

  const editFlight = useCallback(async (id: string, input: FlightInput) => {
    const previous = flights;
    setFlights((prev) => prev.map((f) => (f.id === id ? { ...f, ...input } : f)));
    const { data, error: rpcError } = await supabase
      .rpc("update_flight", {
        p_flight_id: id,
        p_direction: input.direction,
        p_airline: input.airline,
        p_flight_no: input.flight_no,
        p_dep_airport: input.dep_airport,
        p_arr_airport: input.arr_airport,
        p_dep_at: input.dep_at,
        p_arr_at: input.arr_at,
        p_booking_ref: input.booking_ref,
        p_seat: input.seat,
        p_memo: input.memo,
        p_clear_dep_at: input.dep_at === null,
        p_clear_arr_at: input.arr_at === null,
      })
      .single();
    if (rpcError || !data) {
      setFlights(previous);
      throw rpcError ?? new Error("failed to update flight");
    }
  }, [flights]);

  const removeFlight = useCallback(async (id: string) => {
    const previous = flights;
    setFlights((prev) => prev.filter((f) => f.id !== id));
    const { error: rpcError } = await supabase.rpc("delete_flight", { p_flight_id: id });
    if (rpcError) {
      setFlights(previous);
      throw rpcError;
    }
  }, [flights]);

  return { flights, loading, error, refresh: load, addFlight, editFlight, removeFlight };
}
