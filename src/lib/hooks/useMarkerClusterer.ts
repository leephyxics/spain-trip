"use client";

import { useEffect, useRef } from "react";
import { MarkerClusterer } from "@googlemaps/markerclusterer";

/**
 * Manages a MarkerClusterer instance bound to `map`, and returns a stable
 * setter to register/unregister each AdvancedMarkerElement by id. Pass the
 * setter as the `ref` callback on each <AdvancedMarker>.
 */
export function useMarkerClusterer(map: google.maps.Map | null) {
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const markersRef = useRef<Record<string, google.maps.marker.AdvancedMarkerElement>>({});

  useEffect(() => {
    if (!map) return;
    clustererRef.current = new MarkerClusterer({ map });
    return () => {
      clustererRef.current?.clearMarkers();
      clustererRef.current = null;
    };
  }, [map]);

  function setMarker(
    id: string,
    marker: google.maps.marker.AdvancedMarkerElement | null
  ) {
    const clusterer = clustererRef.current;
    const existing = markersRef.current[id];

    if (marker) {
      if (existing === marker) return;
      if (existing) clusterer?.removeMarker(existing);
      markersRef.current[id] = marker;
      clusterer?.addMarker(marker);
    } else if (existing) {
      clusterer?.removeMarker(existing);
      delete markersRef.current[id];
    }
  }

  return { setMarker, markersRef };
}
