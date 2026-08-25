"use client";

import { useEffect, useRef } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import type { PlaceCategory } from "@/types";

export interface AutocompletePlaceResult {
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  googlePlaceId: string;
  photoUrl: string | null;
  suggestedCategory: PlaceCategory;
}

const TYPE_TO_CATEGORY: Record<string, PlaceCategory> = {
  restaurant: "restaurant",
  meal_takeaway: "restaurant",
  meal_delivery: "restaurant",
  bar: "restaurant",
  cafe: "cafe",
  bakery: "cafe",
  tourist_attraction: "sightseeing",
  museum: "sightseeing",
  park: "sightseeing",
  church: "sightseeing",
  point_of_interest: "sightseeing",
  shopping_mall: "shopping",
  store: "shopping",
  clothing_store: "shopping",
};

function guessCategory(types: string[] | undefined): PlaceCategory {
  for (const t of types ?? []) {
    const match = TYPE_TO_CATEGORY[t];
    if (match) return match;
  }
  return "etc";
}

export function PlaceAutocompleteInput({
  onPlaceSelect,
}: {
  onPlaceSelect: (place: AutocompletePlaceResult) => void;
}) {
  const placesLib = useMapsLibrary("places");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!placesLib || !container) return;

    const el = new placesLib.PlaceAutocompleteElement({
      includedRegionCodes: ["es"],
    });
    el.placeholder = "장소 검색 (예: 사그라다 파밀리아)";
    container.appendChild(el);

    // Typed as a plain DOM listener (not PlaceAutocompleteElementEventMap's
    // overload) so this works regardless of which addEventListener overload
    // TS resolves `el` to; the cast below recovers the real event shape.
    const handleSelect = async (event: Event) => {
      const place = (
        event as google.maps.places.PlacePredictionSelectEvent
      ).placePrediction.toPlace();
      await place.fetchFields({
        fields: ["displayName", "formattedAddress", "location", "id", "types", "photos"],
      });

      onPlaceSelect({
        name: place.displayName ?? "",
        address: place.formattedAddress ?? null,
        lat: place.location?.lat() ?? null,
        lng: place.location?.lng() ?? null,
        googlePlaceId: place.id,
        photoUrl: place.photos?.[0]?.getURI({ maxWidth: 480 }) ?? null,
        suggestedCategory: guessCategory(place.types),
      });

      el.value = "";
    };

    el.addEventListener("gmp-select", handleSelect);

    return () => {
      el.removeEventListener("gmp-select", handleSelect);
      container.removeChild(el);
    };
  }, [placesLib, onPlaceSelect]);

  if (!placesLib) {
    return (
      <div className="flex h-10 items-center rounded-md border px-3 text-sm text-muted-foreground">
        지도 검색을 불러오는 중...
      </div>
    );
  }

  return <div ref={containerRef} className="[&_gmp-place-autocomplete]:w-full" />;
}
