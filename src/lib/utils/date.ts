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

/**
 * Same as {@link dDayLabel}, but takes a full ISO datetime (e.g. a
 * flight's `dep_at`) instead of a bare date, using the viewer's local
 * calendar day.
 */
export function dDayLabelFromDateTime(isoDateTime: string | null): string | null {
  if (!isoDateTime) return null;
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return dDayLabel(`${y}-${m}-${day}`);
}

/** Formats an ISO datetime for display, e.g. { date: "10월 1일 (목)", time: "14:30" }. */
export function formatDateTimeParts(
  isoDateTime: string | null
): { date: string; time: string } | null {
  if (!isoDateTime) return null;
  const d = new Date(isoDateTime);
  if (Number.isNaN(d.getTime())) return null;
  return {
    date: d.toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short" }),
    time: d.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false }),
  };
}

/** Formats the duration between two ISO datetimes as e.g. "13시간 20분". Returns null if either is missing/invalid. */
export function formatDuration(depIso: string | null, arrIso: string | null): string | null {
  if (!depIso || !arrIso) return null;
  const dep = new Date(depIso).getTime();
  const arr = new Date(arrIso).getTime();
  if (Number.isNaN(dep) || Number.isNaN(arr) || arr < dep) return null;

  const totalMinutes = Math.round((arr - dep) / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}분`;
  if (minutes === 0) return `${hours}시간`;
  return `${hours}시간 ${minutes}분`;
}
