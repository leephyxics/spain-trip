"use client";

import { useEffect, useState } from "react";
import { EventBlock } from "@/components/calendar/EventBlock";
import { EventPill } from "@/components/calendar/EventPill";
import { cn } from "@/lib/utils";
import {
  WEEKDAY_LABELS,
  clipEventToDay,
  eventOccursOnDay,
  getWeekDays,
  isSameDay,
  isWithinTripRange,
  layoutDayEvents,
} from "@/lib/utils/calendar";
import type { Member, Place, Trip, TripEvent } from "@/types";

const HOUR_HEIGHT = 48; // px per hour
const GRID_HEIGHT = HOUR_HEIGHT * 24;

export function WeekView({
  referenceDate,
  trip,
  events,
  members,
  places,
  onSlotClick,
  onEditEvent,
  onDeleteEvent,
}: {
  referenceDate: Date;
  trip: Trip;
  events: TripEvent[];
  members: Member[];
  places: Place[];
  onSlotClick: (day: Date, hour: number) => void;
  onEditEvent: (event: TripEvent) => void;
  onDeleteEvent: (id: string) => Promise<void>;
}) {
  const days = getWeekDays(referenceDate);
  const today = new Date();
  const [nowMinutes, setNowMinutes] = useState(() => new Date().getHours() * 60 + new Date().getMinutes());

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      setNowMinutes(now.getHours() * 60 + now.getMinutes());
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  const allDayEventsByDay = days.map((day) =>
    events.filter((e) => e.all_day && eventOccursOnDay(e, day))
  );
  const hasAnyAllDay = allDayEventsByDay.some((list) => list.length > 0);

  return (
    // 7 day columns + the hour gutter get cramped below ~600px, so this
    // scrolls horizontally on narrow screens instead of squeezing every
    // column unreadably thin — the three grids below share one min-width
    // wrapper so their columns stay aligned while scrolling together.
    <div className="overflow-x-auto px-2 sm:px-4">
      <div className="flex min-w-[600px] flex-col">
        {/* day headers */}
        <div className="grid grid-cols-[3rem_repeat(7,1fr)] border-b">
          <div />
          {days.map((day) => {
            const isToday = isSameDay(day, today);
            return (
              <div key={day.toISOString()} className="flex flex-col items-center gap-0.5 py-2">
                <span className="text-xs text-muted-foreground">{WEEKDAY_LABELS[day.getDay()]}</span>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-sm",
                    isToday && "bg-primary font-semibold text-primary-foreground"
                  )}
                >
                  {day.getDate()}
                </span>
              </div>
            );
          })}
        </div>

        {/* all-day row */}
        {hasAnyAllDay && (
          <div className="grid grid-cols-[3rem_repeat(7,1fr)] border-b">
            <div className="py-1 text-center text-[10px] text-muted-foreground">종일</div>
            {days.map((day, di) => (
              <div key={day.toISOString()} className="flex flex-col gap-0.5 p-1">
                {allDayEventsByDay[di].map((event) => (
                  <EventPill
                    key={event.id}
                    event={event}
                    members={members}
                    places={places}
                    onEdit={onEditEvent}
                    onDelete={onDeleteEvent}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* time grid */}
        <div className="relative grid grid-cols-[3rem_repeat(7,1fr)] overflow-y-auto" style={{ maxHeight: 640 }}>
          <div className="relative" style={{ height: GRID_HEIGHT }}>
            {Array.from({ length: 24 }, (_, hour) => (
              <div
                key={hour}
                className="absolute left-0 w-full pr-1.5 text-right text-[10px] text-muted-foreground"
                style={{ top: hour * HOUR_HEIGHT - 6 }}
              >
                {hour}:00
              </div>
            ))}
          </div>

          {days.map((day) => {
            const inRange = isWithinTripRange(day, trip.start_date, trip.end_date);
            const timedEvents = events.filter((e) => !e.all_day && eventOccursOnDay(e, day));
            const positioned = layoutDayEvents(timedEvents);
            const isToday = isSameDay(day, today);

            return (
              <div
                key={day.toISOString()}
                className={cn("relative border-l", !inRange && "bg-muted/20")}
                style={{ height: GRID_HEIGHT }}
              >
                {Array.from({ length: 24 }, (_, hour) => (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => onSlotClick(day, hour)}
                    className="absolute left-0 w-full border-t hover:bg-accent/30"
                    style={{ top: hour * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    aria-label={`${day.toDateString()} ${hour}시에 일정 추가`}
                  />
                ))}

                {positioned.map(({ event, col, cols }) => {
                  const { startMin, endMin } = clipEventToDay(event, day);
                  const widthPct = 100 / cols;
                  return (
                    <EventBlock
                      key={event.id}
                      event={event}
                      members={members}
                      places={places}
                      onEdit={onEditEvent}
                      onDelete={onDeleteEvent}
                      style={{
                        top: (startMin / 60) * HOUR_HEIGHT,
                        height: ((endMin - startMin) / 60) * HOUR_HEIGHT - 2,
                        left: `${col * widthPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  );
                })}

                {isToday && (
                  <div
                    className="pointer-events-none absolute left-0 z-10 h-px w-full bg-red-500"
                    style={{ top: (nowMinutes / 60) * HOUR_HEIGHT }}
                  >
                    <span className="absolute -left-0.5 -top-1 size-2 rounded-full bg-red-500" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
