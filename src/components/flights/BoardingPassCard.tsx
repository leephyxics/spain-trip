"use client";

import { useState } from "react";
import { Check, Pencil, Plane, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dDayLabelFromDateTime, formatDateTimeParts, formatDuration } from "@/lib/utils/date";
import type { Flight } from "@/types";

/** Pulls a 3-letter IATA code out of a free-text "IATA 코드 + 공항명" field. */
function iataCode(airport: string | null): string {
  if (!airport) return "---";
  const match = airport.trim().match(/^[A-Za-z]{3}/);
  return match ? match[0].toUpperCase() : airport.trim().slice(0, 3).toUpperCase();
}

function airportName(airport: string | null): string | null {
  if (!airport) return null;
  const rest = airport.trim().replace(/^[A-Za-z]{3}\s*/, "");
  return rest || null;
}

export function BoardingPassCard({
  flight,
  onEdit,
  onDelete,
}: {
  flight: Flight;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dep = formatDateTimeParts(flight.dep_at);
  const arr = formatDateTimeParts(flight.arr_at);
  const duration = formatDuration(flight.dep_at, flight.arr_at);
  const dday = dDayLabelFromDateTime(flight.dep_at);

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex items-start justify-between gap-2 border-b border-dashed px-4 py-2">
        {dday ? (
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            출발까지 {dday}
          </span>
        ) : (
          <span />
        )}
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="size-7" aria-label="수정" onClick={onEdit}>
            <Pencil className="size-3.5" />
          </Button>
          {confirmDelete ? (
            <>
              <Button
                variant="destructive"
                size="icon"
                className="size-7"
                aria-label="삭제 확인"
                onClick={onDelete}
              >
                <Check className="size-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                aria-label="삭제 취소"
                onClick={() => setConfirmDelete(false)}
              >
                <X className="size-3.5" />
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground hover:text-destructive"
              aria-label="삭제"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4">
        <div className="min-w-0">
          <p className="text-2xl font-bold tracking-tight">{iataCode(flight.dep_airport)}</p>
          {airportName(flight.dep_airport) && (
            <p className="truncate text-xs text-muted-foreground">
              {airportName(flight.dep_airport)}
            </p>
          )}
          {dep && (
            <p className="mt-1 text-sm">
              {dep.date} <span className="font-medium">{dep.time}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1 px-2 text-muted-foreground">
          <Plane className="size-5 rotate-90" />
          {duration && <span className="text-[11px] whitespace-nowrap">{duration}</span>}
          <div className="h-px w-10 border-t border-dashed" />
        </div>

        <div className="min-w-0 text-right">
          <p className="text-2xl font-bold tracking-tight">{iataCode(flight.arr_airport)}</p>
          {airportName(flight.arr_airport) && (
            <p className="truncate text-xs text-muted-foreground">
              {airportName(flight.arr_airport)}
            </p>
          )}
          {arr && (
            <p className="mt-1 text-sm">
              {arr.date} <span className="font-medium">{arr.time}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-dashed px-4 py-2 text-xs text-muted-foreground">
        {(flight.airline || flight.flight_no) && (
          <span>
            {flight.airline}
            {flight.airline && flight.flight_no && " · "}
            {flight.flight_no}
          </span>
        )}
        {flight.booking_ref && <span>예약번호 {flight.booking_ref}</span>}
        {flight.seat && <span>좌석 {flight.seat}</span>}
      </div>
      {flight.memo && (
        <p className="border-t border-dashed px-4 py-2 text-xs text-muted-foreground">
          {flight.memo}
        </p>
      )}
    </div>
  );
}
