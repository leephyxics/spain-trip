import { describe, expect, it } from "vitest";
import { buildCsv } from "@/lib/export/toCsv";
import { buildKml } from "@/lib/export/toKml";
import type { Member, Place, Trip } from "@/types";

const trip: Trip = {
  id: "trip-1",
  share_id: "abc123",
  title: "스페인 여행 2026",
  start_date: "2026-10-01",
  end_date: "2026-10-07",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const members: Member[] = [
  {
    id: "member-1",
    trip_id: "trip-1",
    name: "철수",
    color: "#C1653C",
    sort_order: 0,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

function makePlace(overrides: Partial<Place> = {}): Place {
  return {
    id: "place-1",
    trip_id: "trip-1",
    member_id: "member-1",
    name: "사그라다 파밀리아",
    address: "Barcelona, Spain",
    lat: 41.4036,
    lng: 2.1744,
    google_place_id: "ChIJ-test",
    category: "sightseeing",
    memo: "예약 필요, 오전 추천",
    on_map: true,
    visited: false,
    photo_url: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("buildCsv", () => {
  it("includes a header row and one row per place", () => {
    const csv = buildCsv(members, [makePlace()]);
    const lines = csv.replace(/^﻿/, "").trim().split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toBe("이름,카테고리,담당자,주소,위도,경도,메모,구글맵 링크");
  });

  it("resolves the member name and category label", () => {
    const csv = buildCsv(members, [makePlace()]);
    expect(csv).toContain("사그라다 파밀리아");
    expect(csv).toContain("관광");
    expect(csv).toContain("철수");
  });

  it("quotes fields containing commas or quotes", () => {
    const csv = buildCsv(members, [
      makePlace({ memo: '예약 필요, "오전"에 가면 한산함' }),
    ]);
    expect(csv).toContain('"예약 필요, ""오전""에 가면 한산함"');
  });

  it("leaves the member column blank for unassigned places", () => {
    const csv = buildCsv(members, [makePlace({ member_id: null })]);
    const [, dataLine] = csv.replace(/^﻿/, "").trim().split("\n");
    expect(dataLine.split(",")[2]).toBe("");
  });

  it("starts with a UTF-8 BOM for Excel compatibility", () => {
    const csv = buildCsv(members, [makePlace()]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });
});

describe("buildKml", () => {
  it("produces a valid KML document with the trip title", () => {
    const kml = buildKml(trip, members, [makePlace()]);
    expect(kml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(kml).toContain("<kml xmlns=\"http://www.opengis.net/kml/2.2\">");
    expect(kml).toContain("<name>스페인 여행 2026</name>");
  });

  it("groups placemarks into a folder named after the member", () => {
    const kml = buildKml(trip, members, [makePlace()]);
    expect(kml).toContain("<Folder>\n    <name>철수</name>");
    expect(kml).toContain("<name>사그라다 파밀리아</name>");
    expect(kml).toContain("<coordinates>2.1744,41.4036,0</coordinates>");
  });

  it("converts the member's #RRGGBB color to KML's aabbggrr format", () => {
    const kml = buildKml(trip, members, [makePlace()]);
    // #C1653C -> aa=ff, bb=3c, gg=65, rr=c1
    expect(kml).toContain("<color>ff3c65c1</color>");
  });

  it("puts places with no member into an 미지정 (unassigned) folder", () => {
    const kml = buildKml(trip, members, [makePlace({ member_id: null })]);
    expect(kml).toContain("<name>미지정</name>");
  });

  it("escapes XML-sensitive characters in names", () => {
    const kml = buildKml(trip, members, [makePlace({ name: 'Bar & "Tapas" <Best>' })]);
    expect(kml).toContain("Bar &amp; &quot;Tapas&quot; &lt;Best&gt;");
  });
});
