"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useTripBroadcast } from "@/lib/hooks/useTripBroadcast";
import type { TripEvent } from "@/types";

export interface EventInput {
  title: string;
  start_at: string; // ISO datetime
  end_at: string;
  all_day: boolean;
  location: string | null;
  place_id: string | null;
  member_id: string | null;
  memo: string | null;
}

interface UseEventsResult {
  events: TripEvent[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
  addEvent: (input: EventInput) => Promise<TripEvent>;
  editEvent: (id: string, input: EventInput) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
}

export function useEvents(tripId: string): UseEventsResult {
  const [events, setEvents] = useState<TripEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Shared by the loading-flagged initial fetch and the silent realtime
  // resync below, so a remote change doesn't flash a loading skeleton.
  const fetchEvents = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc("list_events", {
      p_trip_id: tripId,
    });
    if (rpcError) return false;
    setEvents((data ?? []) as TripEvent[]);
    return true;
  }, [tripId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const ok = await fetchEvents();
    if (!ok) setError(true);
    setLoading(false);
  }, [fetchEvents]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, see useTrip for rationale
    load();
  }, [load]);

  useTripBroadcast(tripId, "events", fetchEvents);

  const addEvent = useCallback(
    async (input: EventInput) => {
      const { data, error: rpcError } = await supabase
        .rpc("create_event", {
          p_trip_id: tripId,
          p_title: input.title,
          p_start_at: input.start_at,
          p_end_at: input.end_at,
          p_all_day: input.all_day,
          p_location: input.location,
          p_place_id: input.place_id,
          p_member_id: input.member_id,
          p_memo: input.memo,
        })
        .single();
      if (rpcError || !data) throw rpcError ?? new Error("failed to create event");
      const event = data as TripEvent;
      setEvents((prev) =>
        [...prev, event].sort((a, b) => a.start_at.localeCompare(b.start_at))
      );
      return event;
    },
    [tripId]
  );

  const editEvent = useCallback(
    async (id: string, input: EventInput) => {
      const previous = events;
      setEvents((prev) =>
        prev
          .map((e) => (e.id === id ? { ...e, ...input } : e))
          .sort((a, b) => a.start_at.localeCompare(b.start_at))
      );
      const { data, error: rpcError } = await supabase
        .rpc("update_event", {
          p_event_id: id,
          p_title: input.title,
          p_start_at: input.start_at,
          p_end_at: input.end_at,
          p_all_day: input.all_day,
          p_location: input.location,
          p_place_id: input.place_id,
          p_member_id: input.member_id,
          p_memo: input.memo,
          p_clear_place_id: input.place_id === null,
          p_clear_member_id: input.member_id === null,
        })
        .single();
      if (rpcError || !data) {
        setEvents(previous);
        throw rpcError ?? new Error("failed to update event");
      }
    },
    [events]
  );

  const removeEvent = useCallback(
    async (id: string) => {
      const previous = events;
      setEvents((prev) => prev.filter((e) => e.id !== id));
      const { error: rpcError } = await supabase.rpc("delete_event", { p_event_id: id });
      if (rpcError) {
        setEvents(previous);
        throw rpcError;
      }
    },
    [events]
  );

  return { events, loading, error, refresh: load, addEvent, editEvent, removeEvent };
}
