"use client";

import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EventDetailContent } from "@/components/calendar/EventDetailContent";
import { resolveEventColor } from "@/lib/utils/calendar";
import type { Member, Place, TripEvent } from "@/types";

/** Inline event pill used in month-view day cells. */
export function EventPill({
  event,
  members,
  places,
  onEdit,
  onDelete,
}: {
  event: TripEvent;
  members: Member[];
  places: Place[];
  onEdit: (event: TripEvent) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const startTime = event.all_day
    ? null
    : `${new Date(event.start_at).getHours()}:${String(new Date(event.start_at).getMinutes()).padStart(2, "0")}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="truncate rounded px-1 py-0.5 text-left text-[11px] font-medium text-white"
          style={{ backgroundColor: resolveEventColor(members, event.member_id) }}
        >
          {startTime ? `${startTime} ` : ""}
          {event.title}
        </button>
      </PopoverTrigger>
      <PopoverContent onClick={(e) => e.stopPropagation()}>
        <EventDetailContent
          event={event}
          members={members}
          places={places}
          onEdit={() => {
            setOpen(false);
            onEdit(event);
          }}
          onDelete={async () => {
            await onDelete(event.id);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
