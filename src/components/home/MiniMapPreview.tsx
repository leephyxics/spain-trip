"use client";

import Link from "next/link";
import { AdvancedMarker, APIProvider, Map as GoogleMap, Pin } from "@vis.gl/react-google-maps";
import { Map as MapIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapBoundsController } from "@/components/map/MapBoundsController";
import { GOOGLE_MAP_ID, SPAIN_BOUNDS } from "@/lib/constants";
import type { Member, Place } from "@/types";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const FALLBACK_COLOR = "#6B7280";

/**
 * Small non-interactive preview of the shared map — links to the full map
 * tab instead of supporting its own gestures. `gestureHandling="none"` plus
 * inherited `pointer-events: none` on the wrapper keeps clicks (including
 * on markers) passing through to the enclosing <Link>.
 */
export function MiniMapPreview({
  shareId,
  places,
  members,
}: {
  shareId: string;
  places: Place[];
  members: Member[];
}) {
  const memberById = new Map(members.map((m) => [m.id, m]));
  const onMapPlaces = places.filter((p) => p.on_map && p.lat != null && p.lng != null);
  const positions = onMapPlaces.map((p) => ({ lat: p.lat!, lng: p.lng! }));

  return (
    <Card>
      <Link href={`/trip/${shareId}/map`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MapIcon className="size-4" />
            지도 미리보기
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="pointer-events-none h-36 w-full overflow-hidden rounded-lg">
            <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
              <GoogleMap
                mapId={GOOGLE_MAP_ID}
                defaultBounds={{ ...SPAIN_BOUNDS, padding: 24 }}
                gestureHandling="none"
                disableDefaultUI
                className="size-full"
              >
                <MapBoundsController positions={positions} />
                {onMapPlaces.map((place) => (
                  <AdvancedMarker key={place.id} position={{ lat: place.lat!, lng: place.lng! }}>
                    <Pin
                      background={memberById.get(place.member_id ?? "")?.color ?? FALLBACK_COLOR}
                      borderColor="#00000055"
                      glyphColor="#ffffff"
                      scale={0.7}
                    />
                  </AdvancedMarker>
                ))}
              </GoogleMap>
            </APIProvider>
          </div>
          {onMapPlaces.length === 0 && (
            <p className="pt-2 text-center text-xs text-muted-foreground">
              지도에 표시된 장소가 없어요.
            </p>
          )}
        </CardContent>
      </Link>
    </Card>
  );
}
