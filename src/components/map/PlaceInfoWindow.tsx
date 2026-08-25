"use client";

import { ExternalLink, MapPinOff } from "lucide-react";
import { InfoWindow } from "@vis.gl/react-google-maps";
import { Button } from "@/components/ui/button";
import { PLACE_CATEGORY_LABELS, type Member, type Place } from "@/types";

export function PlaceInfoWindow({
  place,
  member,
  anchor,
  onClose,
  onRemoveFromMap,
}: {
  place: Place;
  member: Member | undefined;
  anchor: google.maps.marker.AdvancedMarkerElement;
  onClose: () => void;
  onRemoveFromMap: () => void;
}) {
  const mapsUrl = place.google_place_id
    ? `https://www.google.com/maps/place/?q=place_id:${place.google_place_id}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`;

  return (
    <InfoWindow anchor={anchor} onClose={onClose} maxWidth={260}>
      <div className="space-y-1.5 py-1">
        <p className="font-medium">{place.name}</p>
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>{PLACE_CATEGORY_LABELS[place.category]}</span>
          {member && (
            <span className="inline-flex items-center gap-1">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: member.color }}
              />
              {member.name}
            </span>
          )}
        </div>
        {place.memo && <p className="text-xs text-muted-foreground">{place.memo}</p>}
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <ExternalLink className="size-3.5" />
            구글맵에서 열기
          </a>
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 text-xs text-muted-foreground"
            onClick={onRemoveFromMap}
          >
            <MapPinOff className="size-3.5" />
            지도에서 제거
          </Button>
        </div>
      </div>
    </InfoWindow>
  );
}
