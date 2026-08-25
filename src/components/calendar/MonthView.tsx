"use client";

import { useState } from "react";
import { EventPill } from "@/components/calendar/EventPill";
import { cn } from "@/lib/utils";
import {
  WEEKDAY_LABELS,
  eventOccursOnDay,
  formatDayCellNumber,
  getMonthGrid,
  isSameDay,
  isWithinTripRange,
} from "@/lib/utils/calendar";
import type { Member, Place, Trip, TripEvent } from "@/types";

const MAX_VISIBLE_PER_DAY = 3;

export function MonthView({
  referenceDate,
  trip,
  events,
  members,
  places,
  onDayClick,
  onEditEvent,
  onDeleteEvent,
}: {
  referenceDate: Date;
  trip: Trip;
  events: TripEvent[];
  members: Member[];
  places: Place[];
  onDayClick: (day: Date) => void;
  onEditEvent: (event: TripEvent) => void;
  onDeleteEvent: (id: string) => Promise<void>;
}) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const weeks = getMonthGrid(referenceDate.getFullYear(), referenceDate.getMonth());
  const today = new Date();

  return (
    <div className="flex flex-col px-2 pb-4 sm:px-4">
      <div className="grid grid-cols-7 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-2">
            {label}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-px overflow-hidden rounded-lg bg-border">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 gap-px">
            {week.map((day) => {
              const inMonth = day.getMonth() === referenceDate.getMonth();
              const inRange = isWithinTripRange(day, trip.start_date, trip.end_date);
              const isToday = isSameDay(day, today);
              const dayKey = day.toISOString();
              const dayEvents = events
                .filter((e) => eventOccursOnDay(e, day))
                .sort((a, b) => a.start_at.localeCompare(b.start_at));
              const expanded = expandedDay === dayKey;
              const visibleEvents = expanded ? dayEvents : dayEvents.slice(0, MAX_VISIBLE_PER_DAY);
              const hiddenCount = dayEvents.length - visibleEvents.length;

              return (
                // Not a <button>: it contains EventPill's own trigger buttons,
                // and nested <button>s are invalid HTML (and caused a real
                // hydration error) — a click-handled div is the fix.
                <div
                  key={dayKey}
                  role="button"
                  tabIndex={0}
                  onClick={() => onDayClick(day)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onDayClick(day);
                    }
                  }}
                  className={cn(
                    "flex min-h-24 cursor-pointer flex-col items-stretch gap-1 bg-background p-1.5 text-left align-top transition-colors hover:bg-accent/40 sm:min-h-28",
                    !inMonth && "bg-muted/30",
                    !inRange && "opacity-50"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs",
                      !inMonth && "text-muted-foreground",
                      isToday && "bg-primary font-semibold text-primary-foreground"
                    )}
                  >
                    {formatDayCellNumber(day)}
                  </span>

                  <div className="flex flex-1 flex-col gap-0.5">
                    {visibleEvents.map((event) => (
                      <EventPill
                        key={event.id}
                        event={event}
                        members={members}
                        places={places}
                        onEdit={onEditEvent}
                        onDelete={onDeleteEvent}
                      />
                    ))}
                    {hiddenCount > 0 && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedDay(dayKey);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setExpandedDay(dayKey);
                          }
                        }}
                        className="px-1 text-[11px] font-medium text-muted-foreground hover:underline"
                      >
                        +{hiddenCount}개 더
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
