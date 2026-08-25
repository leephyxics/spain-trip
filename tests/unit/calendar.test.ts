import { describe, expect, it } from "vitest";
import {
  clipEventToDay,
  eventOccursOnDay,
  getMonthGrid,
  getWeekDays,
  isWithinTripRange,
  layoutDayEvents,
  parseIsoDateLocal,
  startOfWeek,
} from "@/lib/utils/calendar";

describe("parseIsoDateLocal", () => {
  it("builds a local-midnight Date from a YYYY-MM-DD string", () => {
    const d = parseIsoDateLocal("2026-10-01");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(9);
    expect(d.getDate()).toBe(1);
    expect(d.getHours()).toBe(0);
  });
});

describe("startOfWeek / getWeekDays", () => {
  it("starts the week on Sunday", () => {
    // Wednesday, Oct 7 2026
    const wed = new Date(2026, 9, 7);
    const start = startOfWeek(wed);
    expect(start.getDay()).toBe(0);
    expect(start.getDate()).toBe(4);
  });

  it("returns 7 consecutive days containing the reference date", () => {
    const days = getWeekDays(new Date(2026, 9, 7));
    expect(days).toHaveLength(7);
    expect(days[0].getDate()).toBe(4);
    expect(days[6].getDate()).toBe(10);
  });
});

describe("getMonthGrid", () => {
  it("returns 6 weeks of 7 days each, padded into adjacent months", () => {
    const weeks = getMonthGrid(2026, 9); // October 2026 (0-indexed month)
    expect(weeks).toHaveLength(6);
    for (const week of weeks) expect(week).toHaveLength(7);
    // Oct 1, 2026 is a Thursday, so the grid should start on Sun Sep 27.
    expect(weeks[0][0].getMonth()).toBe(8);
    expect(weeks[0][0].getDate()).toBe(27);
  });
});

describe("isWithinTripRange", () => {
  it("treats no trip dates as always in range", () => {
    expect(isWithinTripRange(new Date(2026, 9, 1), null, null)).toBe(true);
  });

  it("excludes days outside the trip's start/end date", () => {
    expect(isWithinTripRange(new Date(2026, 9, 1), "2026-10-02", "2026-10-10")).toBe(false);
    expect(isWithinTripRange(new Date(2026, 9, 5), "2026-10-02", "2026-10-10")).toBe(true);
    expect(isWithinTripRange(new Date(2026, 9, 11), "2026-10-02", "2026-10-10")).toBe(false);
  });
});

describe("eventOccursOnDay", () => {
  it("matches a single-day event on its day only", () => {
    const event = { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T11:00:00" };
    expect(eventOccursOnDay(event, new Date(2026, 9, 1))).toBe(true);
    expect(eventOccursOnDay(event, new Date(2026, 9, 2))).toBe(false);
  });

  it("matches every day spanned by a multi-day event", () => {
    const event = { start_at: "2026-10-01T09:00:00", end_at: "2026-10-03T11:00:00" };
    expect(eventOccursOnDay(event, new Date(2026, 9, 1))).toBe(true);
    expect(eventOccursOnDay(event, new Date(2026, 9, 2))).toBe(true);
    expect(eventOccursOnDay(event, new Date(2026, 9, 3))).toBe(true);
    expect(eventOccursOnDay(event, new Date(2026, 9, 4))).toBe(false);
  });
});

describe("clipEventToDay", () => {
  it("converts a same-day event to minutes since midnight", () => {
    const event = { start_at: "2026-10-01T09:30:00", end_at: "2026-10-01T11:00:00" };
    const { startMin, endMin } = clipEventToDay(event, new Date(2026, 9, 1));
    expect(startMin).toBe(570);
    expect(endMin).toBe(660);
  });

  it("clips a multi-day event's portion outside the given day", () => {
    const event = { start_at: "2026-10-01T22:00:00", end_at: "2026-10-02T02:00:00" };
    const day1 = clipEventToDay(event, new Date(2026, 9, 1));
    expect(day1.startMin).toBe(1320);
    expect(day1.endMin).toBe(1440);
    const day2 = clipEventToDay(event, new Date(2026, 9, 2));
    expect(day2.startMin).toBe(0);
    expect(day2.endMin).toBe(120);
  });

  it("enforces a minimum visible height for very short events", () => {
    const event = { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T09:01:00" };
    const { startMin, endMin } = clipEventToDay(event, new Date(2026, 9, 1));
    expect(endMin - startMin).toBe(20);
  });
});

describe("layoutDayEvents", () => {
  it("gives non-overlapping events a single full-width column", () => {
    const events = [
      { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T10:00:00" },
      { start_at: "2026-10-01T10:00:00", end_at: "2026-10-01T11:00:00" },
    ];
    const laid = layoutDayEvents(events);
    expect(laid.every((l) => l.col === 0 && l.cols === 1)).toBe(true);
  });

  it("splits overlapping events into side-by-side columns", () => {
    const events = [
      { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T10:30:00" },
      { start_at: "2026-10-01T09:30:00", end_at: "2026-10-01T10:00:00" },
    ];
    const laid = layoutDayEvents(events);
    expect(laid.every((l) => l.cols === 2)).toBe(true);
    expect(new Set(laid.map((l) => l.col)).size).toBe(2);
  });

  it("reuses a freed column for events in separate clusters", () => {
    const events = [
      { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T10:00:00" },
      { start_at: "2026-10-01T09:00:00", end_at: "2026-10-01T10:00:00" },
      { start_at: "2026-10-01T11:00:00", end_at: "2026-10-01T12:00:00" },
    ];
    const laid = layoutDayEvents(events);
    const thirdEvent = laid.find((l) => l.event.start_at === "2026-10-01T11:00:00");
    expect(thirdEvent?.cols).toBe(1);
  });
});
