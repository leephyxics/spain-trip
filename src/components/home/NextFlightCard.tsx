import { Plane } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dDayLabelFromDateTime, formatDateTimeParts } from "@/lib/utils/date";
import { FLIGHT_DIRECTION_LABELS, type Flight } from "@/types";

/** Soonest flight that hasn't departed yet, or null if there is none / none upcoming. */
function pickNextFlight(flights: Flight[]): Flight | null {
  const now = Date.now();
  const upcoming = flights
    .filter((f) => f.dep_at && new Date(f.dep_at).getTime() >= now)
    .sort((a, b) => a.dep_at!.localeCompare(b.dep_at!));
  return upcoming[0] ?? null;
}

export function NextFlightCard({ flights }: { flights: Flight[] }) {
  const flight = pickNextFlight(flights);
  const parts = flight?.dep_at ? formatDateTimeParts(flight.dep_at) : null;
  const dday = flight?.dep_at ? dDayLabelFromDateTime(flight.dep_at) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Plane className="size-4" />
          다음 항공편
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!flight ? (
          <p className="text-sm text-muted-foreground">등록된 항공편이 없어요.</p>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {FLIGHT_DIRECTION_LABELS[flight.direction]}
                {flight.airline ? ` · ${flight.airline}` : ""}
                {flight.flight_no ? ` ${flight.flight_no}` : ""}
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {flight.dep_airport ?? "?"} → {flight.arr_airport ?? "?"}
              </p>
              {parts && (
                <p className="text-sm text-muted-foreground">
                  {parts.date} {parts.time}
                </p>
              )}
            </div>
            {dday && (
              <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {dday}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
