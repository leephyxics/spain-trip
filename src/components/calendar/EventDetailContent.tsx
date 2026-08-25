"use client";

import { useState } from "react";
import { MapPin, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PopoverDescription, PopoverHeader, PopoverTitle } from "@/components/ui/popover";
import { formatDateTimeParts, formatDuration } from "@/lib/utils/date";
import type { Member, Place, TripEvent } from "@/types";

export function EventDetailContent({
  event,
  members,
  places,
  onEdit,
  onDelete,
}: {
  event: TripEvent;
  members: Member[];
  places: Place[];
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const member = members.find((m) => m.id === event.member_id);
  const place = places.find((p) => p.id === event.place_id);
  const start = formatDateTimeParts(event.start_at);
  const duration = event.all_day ? null : formatDuration(event.start_at, event.end_at);

  async function handleDelete() {
    setDeleting(true);
    try {
      await onDelete();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-3">
      <PopoverHeader>
        <PopoverTitle className="text-sm">{event.title}</PopoverTitle>
        <PopoverDescription className="text-xs">
          {event.all_day
            ? `${start?.date} 종일`
            : `${start?.date} ${start?.time}${duration ? ` · ${duration}` : ""}`}
        </PopoverDescription>
      </PopoverHeader>

      {member && (
        <Badge style={{ backgroundColor: member.color }} className="text-white">
          {member.name}
        </Badge>
      )}

      {(event.location || place) && (
        <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0" />
          <span>{event.location || place?.name}</span>
        </div>
      )}

      {event.memo && <p className="whitespace-pre-wrap text-xs text-muted-foreground">{event.memo}</p>}

      {confirmingDelete ? (
        <div className="flex items-center justify-between gap-2 rounded-md bg-destructive/10 p-2 text-xs">
          <span className="text-destructive">이 일정을 삭제할까요?</span>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
            >
              취소
            </Button>
            <Button size="sm" variant="destructive" onClick={handleDelete} disabled={deleting}>
              삭제
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" className="flex-1" onClick={onEdit}>
            <Pencil className="size-3.5" />
            수정
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-destructive hover:text-destructive"
            onClick={() => setConfirmingDelete(true)}
          >
            <Trash2 className="size-3.5" />
            삭제
          </Button>
        </div>
      )}
    </div>
  );
}
