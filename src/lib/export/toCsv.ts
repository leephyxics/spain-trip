import { PLACE_CATEGORY_LABELS, type Member, type Place } from "@/types";

const HEADERS = ["이름", "카테고리", "담당자", "주소", "위도", "경도", "메모", "구글맵 링크"];

function csvField(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function mapsUrl(place: Place): string {
  return place.google_place_id
    ? `https://www.google.com/maps/place/?q=place_id:${place.google_place_id}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`;
}

/** Builds a CSV of the given (already on-map/filtered) places, one row per place. */
export function buildCsv(members: Member[], places: Place[]): string {
  const memberNameById = new Map(members.map((m) => [m.id, m.name]));

  const rows = places.map((place) =>
    [
      place.name,
      PLACE_CATEGORY_LABELS[place.category],
      place.member_id ? (memberNameById.get(place.member_id) ?? "") : "",
      place.address ?? "",
      String(place.lat ?? ""),
      String(place.lng ?? ""),
      place.memo ?? "",
      mapsUrl(place),
    ]
      .map(csvField)
      .join(",")
  );

  // Leading BOM so Excel opens the Korean text as UTF-8 instead of guessing wrong.
  return "﻿" + [HEADERS.join(","), ...rows].join("\n") + "\n";
}
