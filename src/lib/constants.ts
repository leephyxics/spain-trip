/** Default map view: roughly all of mainland Spain + Balearic Islands. */
export const SPAIN_BOUNDS: google.maps.LatLngBoundsLiteral = {
  north: 43.9,
  south: 35.9,
  east: 4.4,
  west: -9.6,
};

/**
 * A public Google-provided map ID ("no styling") used purely to enable
 * vector rendering, which Advanced Markers require. Swap for a real Cloud
 * Console-configured map ID if custom styling is ever needed.
 */
export const GOOGLE_MAP_ID = "DEMO_MAP_ID";
