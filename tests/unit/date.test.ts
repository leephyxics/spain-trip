import { describe, expect, it, vi } from "vitest";
import { dDayLabel, formatDate, formatDateRange } from "@/lib/utils/date";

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
