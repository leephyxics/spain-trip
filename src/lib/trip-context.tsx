"use client";

import { createContext, useContext } from "react";
import type { Trip } from "@/types";

export interface TripContextValue {
  trip: Trip;
  shareId: string;
  refresh: () => Promise<void>;
  updateTrip: (input: {
    title: string;
    start_date: string | null;
    end_date: string | null;
  }) => Promise<Trip>;
}

export const TripContext = createContext<TripContextValue | null>(null);

/** Access the current trip inside `/trip/[shareId]/**`. Throws if used outside that tree. */
export function useTripContext(): TripContextValue {
  const ctx = useContext(TripContext);
  if (!ctx) {
    throw new Error("useTripContext must be used within the trip route tree");
  }
  return ctx;
}
