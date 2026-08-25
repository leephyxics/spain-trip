import { describe, expect, it, vi } from "vitest";
import {
  dDayLabel,
  dDayLabelFromDateTime,
  formatDate,
  formatDateRange,
  formatDateTimeParts,
  formatDuration,
} from "@/lib/utils/date";

describe("formatDate", () => {
  it("formats an ISO date with dots", () => {
    expect(formatDate("2026-10-01")).toBe("2026.10.01");
  });

  it("returns null for null input", () => {
    expect(formatDate(null)).toBeNull();
  });
});

describe("formatDateRange", () => {
  it("joins start and end with a dash", () => {
    expect(formatDateRange("2026-10-01", "2026-10-07")).toBe(
      "2026.10.01 - 2026.10.07"
    );
  });

  it("falls back to whichever side is present", () => {
    expect(formatDateRange("2026-10-01", null)).toBe("2026.10.01");
    expect(formatDateRange(null, "2026-10-07")).toBe("2026.10.07");
  });

  it("returns null when both are missing", () => {
    expect(formatDateRange(null, null)).toBeNull();
  });
});

describe("dDayLabel", () => {
  // Construct "now" from local components (not a UTC `Z` string) so the
  // test's notion of "today" matches dDayLabel's local-date comparison
  // regardless of the machine's timezone.
  const today = new Date(2026, 7, 25, 12, 0, 0); // 2026-08-25 local noon

  it("returns D-Day for today", () => {
    vi.setSystemTime(today);
    expect(dDayLabel("2026-08-25")).toBe("D-Day");
    vi.useRealTimers();
  });

  it("returns a positive D-N for a future date", () => {
    vi.setSystemTime(today);
    expect(dDayLabel("2026-09-04")).toBe("D-10");
    vi.useRealTimers();
  });

  it("returns D+N for a past date", () => {
    vi.setSystemTime(today);
    expect(dDayLabel("2026-08-20")).toBe("D+5");
    vi.useRealTimers();
  });

  it("returns null when there is no target date", () => {
    expect(dDayLabel(null)).toBeNull();
  });
});

describe("dDayLabelFromDateTime", () => {
  const today = new Date(2026, 7, 25, 12, 0, 0); // 2026-08-25 local noon

  it("derives the local calendar day from a full ISO datetime", () => {
    vi.setSystemTime(today);
    expect(dDayLabelFromDateTime("2026-09-04T09:00:00")).toBe("D-10");
    vi.useRealTimers();
  });

  it("returns null for null or invalid input", () => {
    expect(dDayLabelFromDateTime(null)).toBeNull();
    expect(dDayLabelFromDateTime("not-a-date")).toBeNull();
  });
});

describe("formatDateTimeParts", () => {
  it("returns a date and time part for a valid ISO datetime", () => {
    const parts = formatDateTimeParts("2026-10-01T14:30:00");
    expect(parts).not.toBeNull();
    expect(parts!.date).toContain("10월");
    expect(parts!.date).toContain("1일");
    expect(parts!.time).toBe("14:30");
  });

  it("returns null for null or invalid input", () => {
    expect(formatDateTimeParts(null)).toBeNull();
    expect(formatDateTimeParts("not-a-date")).toBeNull();
  });
});

describe("formatDuration", () => {
  it("formats hours and minutes", () => {
    expect(formatDuration("2026-10-01T10:00:00", "2026-10-01T23:20:00")).toBe("13시간 20분");
  });

  it("omits the minutes part when it's zero", () => {
    expect(formatDuration("2026-10-01T10:00:00", "2026-10-01T15:00:00")).toBe("5시간");
  });

  it("omits the hours part when under an hour", () => {
    expect(formatDuration("2026-10-01T10:00:00", "2026-10-01T10:45:00")).toBe("45분");
  });

  it("returns null when either datetime is missing or arrival precedes departure", () => {
    expect(formatDuration(null, "2026-10-01T10:00:00")).toBeNull();
    expect(formatDuration("2026-10-01T10:00:00", null)).toBeNull();
    expect(formatDuration("2026-10-01T10:00:00", "2026-10-01T09:00:00")).toBeNull();
  });
});
