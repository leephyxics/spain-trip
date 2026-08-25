"use client";

import { AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import type { Place } from "@/types";

export function PlaceMarker({
  place,
  color,
  onClick,
  setMarkerRef,
}: {
  place: Place;
  color: string;
  onClick: (place: Place, marker: google.maps.marker.AdvancedMarkerElement) => void;
  setMarkerRef: (id: string, marker: google.maps.marker.AdvancedMarkerElement | null) => void;
}) {
  return (
    <AdvancedMarker
      position={{ lat: place.lat!, lng: place.lng! }}
      title={place.name}
      ref={(marker) => setMarkerRef(place.id, marker)}
      onClick={(e) => onClick(place, e.target as google.maps.marker.AdvancedMarkerElement)}
    >
      <Pin background={color} borderColor="#00000055" glyphColor="#ffffff" />
    </AdvancedMarker>
  );
}
