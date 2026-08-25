/**
 * Calendar grid helpers. All `Date` values here represent local wall-clock
 * time (constructed via the `Date(y, m, d, ...)` constructor or derived
 * from one), never parsed from a UTC `Z` string — that keeps "today" and
 * grid-cell boundaries consistent with the viewer's own calendar, matching
 * how the rest of the app (see lib/utils/date.ts) treats "today".
 */

import type { Member } from "@/types";

/** No assigned member (or an unknown/removed one) falls back to neutral gray. */
export const UNASSIGNED_EVENT_COLOR = "#6B7280";

export function resolveEventColor(members: Member[], memberId: string | null): string {
  if (!memberId) return UNASSIGNED_EVENT_COLOR;
  return members.find((m) => m.id === memberId)?.color ?? UNASSIGNED_EVENT_COLOR;
}

/** True if `day` (any time) falls on a local calendar day spanned by [start_at, end_at]. */
export function eventOccursOnDay(event: { start_at: string; end_at: string }, day: Date): boolean {
  const dayStart = startOfDay(day).getTime();
  const eventStart = startOfDay(new Date(event.start_at)).getTime();
  const eventEnd = startOfDay(new Date(event.end_at)).getTime();
  return dayStart >= eventStart && dayStart <= eventEnd;
}

/** An event's [start, end) clipped to the portion that falls within `day`, in minutes since local midnight. */
export function clipEventToDay(
  event: { start_at: string; end_at: string },
  day: Date
): { startMin: number; endMin: number } {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);
  const start = new Date(event.start_at);
  const end = new Date(event.end_at);
  const clippedStart = start < dayStart ? dayStart : start;
  const clippedEnd = end > dayEnd ? dayEnd : end;
  const startMin = (clippedStart.getTime() - dayStart.getTime()) / 60000;
  const endMin = Math.max(startMin + 20, (clippedEnd.getTime() - dayStart.getTime()) / 60000);
  return { startMin, endMin: Math.min(endMin, 1440) };
}

/**
 * Greedy interval-graph column assignment for same-day overlapping events —
 * good enough for a small trip calendar, not a full Google-Calendar-grade
 * packer. Events in the same overlap cluster share one `cols` count so
 * their widths line up.
 */
export function layoutDayEvents<T extends { start_at: string; end_at: string }>(
  events: T[]
): { event: T; col: number; cols: number }[] {
  const sorted = [...events].sort((a, b) => a.start_at.localeCompare(b.start_at));
  const items: { event: T; col: number; clusterId: number }[] = [];
  const active: { col: number; endAt: string }[] = [];
  let clusterId = 0;
  let clusterMaxCol = 0;
  const clusterMaxColOf: number[] = [];

  for (const event of sorted) {
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].endAt <= event.start_at) active.splice(i, 1);
    }
    if (active.length === 0 && items.length > 0) {
      clusterMaxColOf[clusterId] = clusterMaxCol;
      clusterId += 1;
      clusterMaxCol = 0;
    }
    const usedCols = new Set(active.map((a) => a.col));
    let col = 0;
    while (usedCols.has(col)) col += 1;
    active.push({ col, endAt: event.end_at });
    clusterMaxCol = Math.max(clusterMaxCol, col + 1);
    items.push({ event, col, clusterId });
  }
  clusterMaxColOf[clusterId] = clusterMaxCol;

  return items.map((item) => ({
    event: item.event,
    col: item.col,
    cols: clusterMaxColOf[item.clusterId],
  }));
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

/** Parses a "YYYY-MM-DD" date-only string as local midnight (never `new Date(str)`, which parses as UTC). */
export function parseIsoDateLocal(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, amount: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + amount);
  return d;
}

export function addMonths(date: Date, amount: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + amount);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Sunday-starting week, matching Google Calendar's default layout. */
export function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  return addDays(d, -d.getDay());
}

/** The 7 days (Sun–Sat, local midnight) containing `date`. */
export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/**
 * A 6x7 grid of local-midnight Dates covering the given month, padded with
 * the trailing days of the previous month and leading days of the next so
 * every week row is complete (the standard month-view layout).
 */
export function getMonthGrid(year: number, month: number): Date[][] {
  const firstOfMonth = new Date(year, month, 1);
  const gridStart = startOfWeek(firstOfMonth);

  const weeks: Date[][] = [];
  let cursor = gridStart;
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** True if `date`'s local calendar day falls within ["YYYY-MM-DD", "YYYY-MM-DD"] inclusive. */
export function isWithinTripRange(
  date: Date,
  startIsoDate: string | null,
  endIsoDate: string | null
): boolean {
  if (!startIsoDate && !endIsoDate) return true;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const key = `${y}-${m}-${d}`;
  if (startIsoDate && key < startIsoDate) return false;
  if (endIsoDate && key > endIsoDate) return false;
  return true;
}

export function formatMonthLabel(date: Date): string {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
}

export function formatWeekRangeLabel(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  const sameMonth = weekStart.getMonth() === end.getMonth();
  const startLabel = `${weekStart.getMonth() + 1}월 ${weekStart.getDate()}일`;
  const endLabel = sameMonth
    ? `${end.getDate()}일`
    : `${end.getMonth() + 1}월 ${end.getDate()}일`;
  return `${startLabel} - ${endLabel}`;
}

export function formatDayCellNumber(date: Date): number {
  return date.getDate();
}

/** Minutes since local midnight for a given ISO datetime (0–1439, clamped). */
export function minutesSinceMidnight(isoDateTime: string): number {
  const d = new Date(isoDateTime);
  return Math.min(1439, Math.max(0, d.getHours() * 60 + d.getMinutes()));
}

/** Local YYYY-MM-DDTHH:mm, the value <input type="datetime-local"> needs. */
export function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Local YYYY-MM-DD, the value <input type="date"> needs. */
export function toDateInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
