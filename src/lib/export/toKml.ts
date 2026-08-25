import { PLACE_CATEGORY_LABELS, type Member, type Place, type Trip } from "@/types";

const UNASSIGNED_COLOR = "#6B7280";
const UNASSIGNED_LABEL = "미지정";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** "#RRGGBB" -> KML's "aabbggrr" icon color format. */
function cssHexToKmlColor(hex: string, alpha = "ff"): string {
  const clean = hex.replace("#", "");
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `${alpha}${b}${g}${r}`.toLowerCase();
}

function placemark(place: Place): string {
  const descriptionLines = [PLACE_CATEGORY_LABELS[place.category]];
  if (place.address) descriptionLines.push(place.address);
  if (place.memo) descriptionLines.push(place.memo);

  return `    <Placemark>
      <name>${escapeXml(place.name)}</name>
      <description><![CDATA[${descriptionLines.join("\n")}]]></description>
      <styleUrl>#place-${place.member_id ?? "unassigned"}</styleUrl>
      <Point><coordinates>${place.lng},${place.lat},0</coordinates></Point>
    </Placemark>`;
}

/**
 * Builds a KML document for the given (already on-map/filtered) places,
 * grouped into one <Folder> per member with a matching pin color, so
 * importing into Google My Maps keeps the same member/color grouping shown
 * on the shared map.
 */
export function buildKml(trip: Trip, members: Member[], places: Place[]): string {
  const byMember = new Map<string, Place[]>();
  for (const place of places) {
    const key = place.member_id ?? "unassigned";
    const list = byMember.get(key) ?? [];
    list.push(place);
    byMember.set(key, list);
  }

  const groups: { id: string; name: string; color: string }[] = [
    ...members.map((m) => ({ id: m.id, name: m.name, color: m.color })),
    { id: "unassigned", name: UNASSIGNED_LABEL, color: UNASSIGNED_COLOR },
  ];

  const styles = groups
    .map(
      (g) => `  <Style id="place-${g.id}">
    <IconStyle>
      <color>${cssHexToKmlColor(g.color)}</color>
      <Icon><href>http://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon>
    </IconStyle>
  </Style>`
    )
    .join("\n");

  const folders = groups
    .map((g) => {
      const groupPlaces = byMember.get(g.id) ?? [];
      if (groupPlaces.length === 0) return "";
      return `  <Folder>
    <name>${escapeXml(g.name)}</name>
${groupPlaces.map(placemark).join("\n")}
  </Folder>`;
    })
    .filter(Boolean)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
<Document>
  <name>${escapeXml(trip.title)}</name>
${styles}
${folders}
</Document>
</kml>
`;
}
