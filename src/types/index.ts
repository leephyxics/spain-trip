// Domain types mirroring the Supabase schema (supabase/migrations/0001_init.sql).
// Hand-written for now; can be swapped for `supabase gen types typescript`
// output once a live project exists, as long as the shapes stay compatible.

export interface Trip {
  id: string;
  share_id: string;
  title: string;
  start_date: string | null; // date, e.g. "2026-10-01"
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Member {
  id: string;
  trip_id: string;
  name: string;
  color: string; // hex, e.g. "#C1653C"
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type PlaceCategory =
  | "sightseeing"
  | "restaurant"
  | "cafe"
  | "shopping"
  | "etc";

export interface Place {
  id: string;
  trip_id: string;
  member_id: string | null;
  name: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  google_place_id: string | null;
  category: PlaceCategory;
  memo: string | null;
  on_map: boolean;
  visited: boolean;
  /**
   * A Google Photo URI captured at the moment the place was added (via
   * Place.photos[0].getURI()). It embeds the Maps API key and is not
   * guaranteed to stay valid forever — render with an onError fallback.
   */
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export type FlightDirection = "outbound" | "return" | "domestic";

export interface Flight {
  id: string;
  trip_id: string;
  direction: FlightDirection;
  airline: string | null;
  flight_no: string | null;
  dep_airport: string | null;
  arr_airport: string | null;
  dep_at: string | null; // timestamptz ISO string
  arr_at: string | null;
  booking_ref: string | null;
  seat: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
}

export interface TripEvent {
  id: string;
  trip_id: string;
  title: string;
  start_at: string;
  end_at: string;
  all_day: boolean;
  location: string | null;
  place_id: string | null;
  member_id: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
}

export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  sightseeing: "관광",
  restaurant: "식당",
  cafe: "카페",
  shopping: "쇼핑",
  etc: "기타",
};

export const FLIGHT_DIRECTION_LABELS: Record<FlightDirection, string> = {
  outbound: "가는 편",
  return: "오는 편",
  domestic: "경유·국내선",
};

// Palette assigned to new members, in order. Warm, desaturated Spain-ish
// tones so pins/pills stay legible without looking garish.
export const MEMBER_COLOR_PALETTE = [
  "#C1653C", // terracotta
  "#2E4A62", // deep blue
  "#B08A2E", // ochre
  "#6B7F5B", // olive
  "#8C4A5C", // muted wine
  "#3E7A72", // teal
  "#A65B2E", // burnt orange
  "#5B5A8C", // muted indigo
];
