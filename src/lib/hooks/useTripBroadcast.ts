"use client";

import { useEffect, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";

const DEBOUNCE_MS = 250;

interface TripChannelEntry {
  channel: RealtimeChannel;
  listeners: Map<string, Set<() => void>>;
  refCount: number;
}

// Module-level registry, one entry per trip. Supabase-js's `.channel(topic)`
// returns the SAME channel object for a topic it's already seen, and a
// channel can only be `.subscribe()`d once — so if every CRUD hook
// (members/places/flights/events/trips) independently called
// `.channel("trip:<id>").on(...).subscribe()`, they'd all hand back the one
// shared channel, and every subscribe() after the first would silently
// no-op (only the first hook to mount would actually receive anything).
// Instead we keep exactly one channel per trip here, register a single
// wildcard listener up front, and fan out by event name (the changed
// table's name, per supabase/migrations/0008_realtime_broadcast.sql) to
// whichever hooks are currently interested.
const registry = new Map<string, TripChannelEntry>();

function getOrCreateEntry(tripId: string): TripChannelEntry {
  const existing = registry.get(tripId);
  if (existing) return existing;

  const listeners = new Map<string, Set<() => void>>();
  const channel = supabase
    .channel(`trip:${tripId}`, { config: { private: true } })
    .on("broadcast", { event: "*" }, (message) => {
      const table = message.event; // trigger sets event name = table name
      listeners.get(table)?.forEach((cb) => cb());
    })
    .subscribe();

  const entry: TripChannelEntry = { channel, listeners, refCount: 0 };
  registry.set(tripId, entry);
  return entry;
}

/**
 * Subscribes to this trip's realtime broadcast channel (see
 * supabase/migrations/0008_realtime_broadcast.sql — "Broadcast from
 * Database", not `postgres_changes`, since base tables have no anon SELECT
 * policy) and calls `onChange` (debounced) whenever a row in `table`
 * changes, from ANY client — including this one.
 *
 * `onChange` should be a silent refetch (no `loading` flag toggling): the
 * caller's own edits already render instantly via optimistic local state,
 * so this call is just reconciling with whatever everyone (including
 * other people) has changed since, not a fresh "loading" moment.
 */
export function useTripBroadcast(tripId: string, table: string, onChange: () => void) {
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    // tripId is unknown until useTrip's own initial fetch resolves it (its
    // channel is keyed by trip id, not the share id it starts with).
    if (!tripId) return;

    const entry = getOrCreateEntry(tripId);
    entry.refCount += 1;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const debounced = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => onChangeRef.current(), DEBOUNCE_MS);
    };

    let tableListeners = entry.listeners.get(table);
    if (!tableListeners) {
      tableListeners = new Set();
      entry.listeners.set(table, tableListeners);
    }
    tableListeners.add(debounced);

    return () => {
      clearTimeout(timeout);
      tableListeners!.delete(debounced);
      entry.refCount -= 1;
      if (entry.refCount <= 0) {
        supabase.removeChannel(entry.channel);
        registry.delete(tripId);
      }
    };
  }, [tripId, table]);
}
