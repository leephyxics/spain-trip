/** Formats an ISO date ("2026-10-01") as "2026.10.01". Returns null as-is. */
export function formatDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${y}.${m}.${d}`;
}

/** Formats a date range as "2026.10.01 - 2026.10.07". */
export function formatDateRange(
  start: string | null,
  end: string | null
): string | null {
  const startLabel = formatDate(start);
  const endLabel = formatDate(end);
  if (startLabel && endLabel) return `${startLabel} - ${endLabel}`;
  return startLabel ?? endLabel ?? null;
}

/**
 * D-day label relative to today, based on calendar days (not hours) so it
 * doesn't flicker mid-day. Returns e.g. "D-12", "D-Day", "D+3", or null if
 * no target date.
 */
export function dDayLabel(targetIsoDate: string | null): string | null {
  if (!targetIsoDate) return null;
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const [y, m, d] = targetIsoDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const targetUtc = Date.UTC(y, m - 1, d);

  const diffDays = Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "D-Day";
  if (diffDays > 0) return `D-${diffDays}`;
  return `D+${Math.abs(diffDays)}`;
}
