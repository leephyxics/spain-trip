"use client";

import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EventDetailContent } from "@/components/calendar/EventDetailContent";
import { resolveEventColor } from "@/lib/utils/calendar";
import type { Member, Place, TripEvent } from "@/types";

/** Absolutely-positioned event block used in week-view time grid / all-day row. */
export function EventBlock({
  event,
  members,
  places,
  style,
  onEdit,
  onDelete,
}: {
  event: TripEvent;
  members: Member[];
  places: Place[];
  style?: React.CSSProperties;
  onEdit: (event: TripEvent) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="absolute overflow-hidden rounded px-1 py-0.5 text-left text-[11px] font-medium text-white shadow-sm"
          style={{ backgroundColor: resolveEventColor(members, event.member_id), ...style }}
        >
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
