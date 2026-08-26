import { CalendarDays } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { addDays, eventOccursOnDay, resolveEventColor } from "@/lib/utils/calendar";
import { formatDateTimeParts } from "@/lib/utils/date";
import type { Member, TripEvent } from "@/types";

function EventRow({ event, members }: { event: TripEvent; members: Member[] }) {
  const color = resolveEventColor(members, event.member_id);
  const time = event.all_day ? "종일" : (formatDateTimeParts(event.start_at)?.time ?? "");
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="w-12 shrink-0 text-muted-foreground">{time}</span>
      <span className="truncate">{event.title}</span>
    </div>
  );
}

function DaySection({
  label,
  events,
  members,
}: {
  label: string;
  events: TripEvent[];
  members: Member[];
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">일정이 없어요.</p>
      ) : (
        <div className="space-y-1">
          {events.map((event) => (
            <EventRow key={event.id} event={event} members={members} />
          ))}
        </div>
      )}
    </div>
  );
}

export function TodayEventsCard({
  events,
  members,
}: {
  events: TripEvent[];
  members: Member[];
}) {
  const today = new Date();
  const tomorrow = addDays(today, 1);
  const byStart = (a: TripEvent, b: TripEvent) => a.start_at.localeCompare(b.start_at);
  const todayEvents = events.filter((e) => eventOccursOnDay(e, today)).sort(byStart);
  const tomorrowEvents = events.filter((e) => eventOccursOnDay(e, tomorrow)).sort(byStart);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="size-4" />
          오늘·내일 일정
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <DaySection label="오늘" events={todayEvents} members={members} />
        <DaySection label="내일" events={tomorrowEvents} members={members} />
      </CardContent>
    </Card>
  );
}
