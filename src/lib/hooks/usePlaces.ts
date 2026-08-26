"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useTripBroadcast } from "@/lib/hooks/useTripBroadcast";
import type { Place, PlaceCategory } from "@/types";

export interface NewPlaceInput {
  memberId: string;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  googlePlaceId: string | null;
  category: PlaceCategory;
  memo: string | null;
  photoUrl: string | null;
}

export interface PlaceEditInput {
  name: string;
  category: PlaceCategory;
  memo: string | null;
}

interface UsePlacesResult {
  places: Place[];
  loading: boolean;
  error: boolean;
  refresh: () => Promise<void>;
  addPlace: (input: NewPlaceInput) => Promise<Place>;
  editPlace: (id: string, input: PlaceEditInput) => Promise<void>;
  setOnMap: (id: string, onMap: boolean) => Promise<void>;
  setVisited: (id: string, visited: boolean) => Promise<void>;
  removePlace: (id: string) => Promise<void>;
}

export function usePlaces(tripId: string): UsePlacesResult {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Shared by the loading-flagged initial fetch and the silent realtime
  // resync below, so a remote change doesn't flash a loading skeleton.
  const fetchPlaces = useCallback(async () => {
    const { data, error: rpcError } = await supabase.rpc("list_places", {
      p_trip_id: tripId,
    });
    if (rpcError) return false;
    setPlaces((data ?? []) as Place[]);
    return true;
  }, [tripId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const ok = await fetchPlaces();
    if (!ok) setError(true);
    setLoading(false);
  }, [fetchPlaces]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch-on-mount, see useTrip for rationale
    load();
  }, [load]);

  useTripBroadcast(tripId, "places", fetchPlaces);

  const addPlace = useCallback(
    async (input: NewPlaceInput) => {
      const { data, error: rpcError } = await supabase
        .rpc("create_place", {
          p_trip_id: tripId,
          p_member_id: input.memberId,
          p_name: input.name,
          p_address: input.address,
          p_lat: input.lat,
          p_lng: input.lng,
          p_google_place_id: input.googlePlaceId,
          p_category: input.category,
          p_memo: input.memo,
          p_photo_url: input.photoUrl,
        })
        .single();
      if (rpcError || !data) throw rpcError ?? new Error("failed to create place");
      const place = data as Place;
      setPlaces((prev) => [...prev, place]);
      return place;
    },
    [tripId]
  );

  const editPlace = useCallback(async (id: string, input: PlaceEditInput) => {
    const previous = places;
    setPlaces((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...input } : p))
    );
    const { data, error: rpcError } = await supabase
      .rpc("update_place", {
        p_place_id: id,
        p_name: input.name,
        p_category: input.category,
        p_memo: input.memo,
      })
      .single();
    if (rpcError || !data) {
      setPlaces(previous);
      throw rpcError ?? new Error("failed to update place");
    }
  }, [places]);

  const setOnMap = useCallback(async (id: string, onMap: boolean) => {
    const previous = places;
    setPlaces((prev) => prev.map((p) => (p.id === id ? { ...p, on_map: onMap } : p)));
    const { error: rpcError } = await supabase.rpc("update_place", {
      p_place_id: id,
      p_on_map: onMap,
    });
    if (rpcError) {
      setPlaces(previous);
      throw rpcError;
    }
  }, [places]);

  const setVisited = useCallback(async (id: string, visited: boolean) => {
    const previous = places;
    setPlaces((prev) => prev.map((p) => (p.id === id ? { ...p, visited } : p)));
    const { error: rpcError } = await supabase.rpc("update_place", {
      p_place_id: id,
      p_visited: visited,
    });
    if (rpcError) {
      setPlaces(previous);
      throw rpcError;
    }
  }, [places]);

  const removePlace = useCallback(async (id: string) => {
    const previous = places;
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    const { error: rpcError } = await supabase.rpc("delete_place", { p_place_id: id });
    if (rpcError) {
      setPlaces(previous);
      throw rpcError;
    }
  }, [places]);

  return { places, loading, error, refresh: load, addPlace, editPlace, setOnMap, setVisited, removePlace };
}
