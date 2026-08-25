"use client";

import { useEffect } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import { SPAIN_BOUNDS } from "@/lib/constants";

/**
 * Invisible helper that fits the map to `positions` whenever the set of
 * pins changes, falling back to a default Spain-wide view when there are
 * none. Must be rendered inside <Map>.
 */
export function MapBoundsController({
  positions,
}: {
  positions: { lat: number; lng: number }[];
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    if (positions.length === 0) {
      map.fitBounds(SPAIN_BOUNDS);
      return;
    }

    if (positions.length === 1) {
      map.setCenter(positions[0]);
      map.setZoom(14);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    for (const pos of positions) bounds.extend(pos);
    map.fitBounds(bounds, 48);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on the serialized position list below, not the array identity
  }, [map, JSON.stringify(positions)]);

  return null;
}
