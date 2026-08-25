"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarHeader, type CalendarViewMode } from "@/components/calendar/CalendarHeader";
import { EventFormDialog } from "@/components/calendar/EventFormDialog";
import { MonthView } from "@/components/calendar/MonthView";
import { WeekView } from "@/components/calendar/WeekView";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/lib/hooks/useEvents";
import { useMembers } from "@/lib/hooks/useMembers";
import { usePlaces } from "@/lib/hooks/usePlaces";
import { useTripContext } from "@/lib/trip-context";
import { addDays, addMonths, parseIsoDateLocal } from "@/lib/utils/calendar";
import type { TripEvent } from "@/types";

export function CalendarView() {
  const { trip } = useTripContext();
  const { events, loading: eventsLoading, addEvent, editEvent, removeEvent } = useEvents(trip.id);
  const { members, loading: membersLoading } = useMembers(trip.id);
  const { places, loading: placesLoading } = usePlaces(trip.id);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [referenceDate, setReferenceDate] = useState(() =>
    trip.start_date ? parseIsoDateLocal(trip.start_date) : new Date()
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TripEvent | undefined>(undefined);
  const [defaultStart, setDefaultStart] = useState(new Date());

  function openAdd(day: Date, hour?: number) {
    const start = new Date(day);
    start.setHours(hour ?? 9, 0, 0, 0);
    setEditingEvent(undefined);
    setDefaultStart(start);
    setDialogOpen(true);
  }

  function openEdit(event: TripEvent) {
    setEditingEvent(event);
    setDefaultStart(new Date(event.start_at));
    setDialogOpen(true);
  }

  async function handleDelete(id: string) {
    try {
      await removeEvent(id);
      toast.success("일정을 삭제했어요");
    } catch {
      toast.error("삭제하지 못했어요");
    }
  }

  function handlePrev() {
    setReferenceDate((prev) => (viewMode === "month" ? addMonths(prev, -1) : addDays(prev, -7)));
  }

  function handleNext() {
    setReferenceDate((prev) => (viewMode === "month" ? addMonths(prev, 1) : addDays(prev, 7)));
  }

  function handleToday() {
    setReferenceDate(new Date());
  }

  const loading = eventsLoading || membersLoading || placesLoading;

  return (
    <div className="mx-auto max-w-4xl">
      <CalendarHeader
        referenceDate={referenceDate}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        onAdd={() => openAdd(referenceDate)}
      />

      {loading ? (
        <div className="space-y-2 p-4">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : viewMode === "month" ? (
        <MonthView
          referenceDate={referenceDate}
          trip={trip}
          events={events}
          members={members}
          places={places}
          onDayClick={(day) => openAdd(day)}
          onEditEvent={openEdit}
          onDeleteEvent={handleDelete}
        />
      ) : (
        <WeekView
          referenceDate={referenceDate}
          trip={trip}
          events={events}
          members={members}
          places={places}
          onSlotClick={(day, hour) => openAdd(day, hour)}
          onEditEvent={openEdit}
          onDeleteEvent={handleDelete}
        />
      )}

      <EventFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        event={editingEvent}
        defaultStart={defaultStart}
        members={members}
        places={places}
        onSubmit={(input) => (editingEvent ? editEvent(editingEvent.id, input) : addEvent(input))}
      />
    </div>
  );
}
