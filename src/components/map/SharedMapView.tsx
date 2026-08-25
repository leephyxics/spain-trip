"use client";

import { useMemo, useState } from "react";
import { APIProvider, Map as GoogleMap, useMap } from "@vis.gl/react-google-maps";
import { ExportButtons } from "@/components/map/ExportButtons";
import { MapBoundsController } from "@/components/map/MapBoundsController";
import { MapFilters } from "@/components/map/MapFilters";
import { PlaceInfoWindow } from "@/components/map/PlaceInfoWindow";
import { PlaceMarker } from "@/components/map/PlaceMarker";
import { Skeleton } from "@/components/ui/skeleton";
import { GOOGLE_MAP_ID, SPAIN_BOUNDS } from "@/lib/constants";
import { useMarkerClusterer } from "@/lib/hooks/useMarkerClusterer";
import { useMembers } from "@/lib/hooks/useMembers";
import { usePlaces } from "@/lib/hooks/usePlaces";
import { useTripContext } from "@/lib/trip-context";
import type { Member, Place, PlaceCategory } from "@/types";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const FALLBACK_COLOR = "#6B7280";
const ALL_CATEGORIES: PlaceCategory[] = ["sightseeing", "restaurant", "cafe", "shopping", "etc"];

/** Everything that needs a live `google.maps.Map` instance — must render inside <GoogleMap>. */
function MapContent({
  places,
  colorFor,
  memberById,
  onRemoveFromMap,
}: {
  places: Place[];
  colorFor: (memberId: string | null) => string;
  memberById: Map<string, Member>;
  onRemoveFromMap: (id: string) => Promise<void>;
}) {
  const map = useMap();
  const { setMarker } = useMarkerClusterer(map);
  const [selected, setSelected] = useState<{
    id: string;
    marker: google.maps.marker.AdvancedMarkerElement;
  } | null>(null);

  const positions = useMemo(
    () => places.map((p) => ({ lat: p.lat!, lng: p.lng! })),
    [places]
  );

  const selectedPlace = selected ? places.find((p) => p.id === selected.id) ?? null : null;
  const selectedMarker = selected?.marker;

  return (
    <>
      <MapBoundsController positions={positions} />
      {places.map((place) => (
        <PlaceMarker
          key={place.id}
          place={place}
          color={colorFor(place.member_id)}
          onClick={(p, marker) => setSelected({ id: p.id, marker })}
          setMarkerRef={setMarker}
        />
      ))}
      {selectedPlace && selectedMarker && (
        <PlaceInfoWindow
          place={selectedPlace}
          member={selectedPlace.member_id ? memberById.get(selectedPlace.member_id) : undefined}
          anchor={selectedMarker}
          onClose={() => setSelected(null)}
          onRemoveFromMap={async () => {
            setSelected(null);
            try {
              await onRemoveFromMap(selectedPlace.id);
            } catch {
              // usePlaces already rolls back its optimistic state on failure
            }
          }}
        />
      )}
    </>
  );
}

export function SharedMapView() {
  const { trip } = useTripContext();
  const { members, loading: membersLoading } = useMembers(trip.id);
  const { places, loading: placesLoading, setOnMap } = usePlaces(trip.id);

  const [activeMemberIds, setActiveMemberIds] = useState<Set<string> | null>(null);
  const [activeCategories, setActiveCategories] = useState<Set<PlaceCategory> | null>(null);

  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);

  function toggleMember(id: string) {
    setActiveMemberIds((prev) => {
      const base = prev ?? new Set(members.map((m) => m.id));
      const next = new Set(base);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleCategory(category: PlaceCategory) {
    setActiveCategories((prev) => {
      const base = prev ?? new Set(ALL_CATEGORIES);
      const next = new Set(base);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  const onMapPlaces = useMemo(
    () =>
      places.filter(
        (p) =>
          p.on_map &&
          p.lat != null &&
          p.lng != null &&
          (activeMemberIds === null || (p.member_id != null && activeMemberIds.has(p.member_id))) &&
          (activeCategories === null || activeCategories.has(p.category))
      ),
    [places, activeMemberIds, activeCategories]
  );

  function colorFor(memberId: string | null) {
    if (!memberId) return FALLBACK_COLOR;
    return memberById.get(memberId)?.color ?? FALLBACK_COLOR;
  }

  if (membersLoading || placesLoading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-[60vh] w-full" />
      </div>
    );
  }

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <div className="flex flex-col">
        <MapFilters
          members={members}
          activeMemberIds={activeMemberIds}
          onToggleMember={toggleMember}
          activeCategories={activeCategories}
          onToggleCategory={toggleCategory}
        />
        <div className="flex justify-end border-b bg-background p-2">
          <ExportButtons trip={trip} members={members} places={onMapPlaces} />
        </div>
        <div className="h-[70vh] w-full">
          <GoogleMap
            mapId={GOOGLE_MAP_ID}
            defaultBounds={{ ...SPAIN_BOUNDS, padding: 24 }}
            gestureHandling="greedy"
            className="size-full"
          >
            <MapContent
              places={onMapPlaces}
              colorFor={colorFor}
              memberById={memberById}
              onRemoveFromMap={(id) => setOnMap(id, false)}
            />
          </GoogleMap>
        </div>
        {onMapPlaces.length === 0 && (
          <p className="p-4 text-center text-sm text-muted-foreground">
            지도에 표시된 장소가 없어요. 위시리스트에서 &quot;맵에 추가&quot;를 눌러보세요.
          </p>
        )}
      </div>
    </APIProvider>
  );
}
