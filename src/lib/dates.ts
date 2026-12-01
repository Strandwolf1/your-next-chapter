/**
 * Date helpers. All package times are wall-clock times in Africa/Johannesburg (SAST, UTC+2,
 * no daylight saving). Dates are stored as YYYY-MM-DD strings so they never drift across
 * time zones.
 */
export const TZ = 'Africa/Johannesburg';
const SAST_OFFSET_HOURS = 2;

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidDate(value: string): boolean {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function isValidTime(value: string): boolean {
  return TIME_RE.test(value);
}

function parts(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { y, m, d };
}

/** Calendar date in Johannesburg for a given instant. */
export function todayInTZ(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(dateStr: string, days: number): string {
  const { y, m, d } = parts(dateStr);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function weekday(dateStr: string): number {
  const { y, m, d } = parts(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** The first Monday that is at least 14 days after today (Johannesburg). */
export function defaultStartDate(now: Date = new Date()): string {
  let candidate = addDays(todayInTZ(now), 14);
  while (weekday(candidate) !== 1) candidate = addDays(candidate, 1);
  return candidate;
}

/** The exact instant for a Johannesburg wall-clock date + time. */
export function zonedInstant(dateStr: string, time: string): Date {
  const { y, m, d } = parts(dateStr);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh - SAST_OFFSET_HOURS, mm));
}

function noonUTC(dateStr: string) {
  const { y, m, d } = parts(dateStr);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

export function formatLongDate(dateStr: string): string {
  if (!isValidDate(dateStr)) return 'Date to be confirmed';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(noonUTC(dateStr));
}

export function formatMediumDate(dateStr: string): string {
  if (!isValidDate(dateStr)) return 'TBC';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(noonUTC(dateStr));
}

export function formatDayMonth(dateStr: string): { weekday: string; day: string; month: string; year: string } {
  if (!isValidDate(dateStr)) return { weekday: '—', day: '—', month: 'TBC', year: '' };
  const dt = noonUTC(dateStr);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(dt);
  return { weekday: f({ weekday: 'long' }), day: f({ day: 'numeric' }), month: f({ month: 'long' }), year: f({ year: 'numeric' }) };
}

export function formatTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
}

export function addMinutes(time: string, minutes: number): string {
  const [hh, mm] = time.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, hh * 60 + mm + minutes);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export type CountdownState =
  | { kind: 'invalid' }
  | { kind: 'future'; days: number; hours: number; minutes: number; calendarDays: number }
  | { kind: 'today'; hours: number; minutes: number }
  | { kind: 'started'; daysAgo: number };

export function countdown(dateStr: string, time: string, now: Date = new Date()): CountdownState {
  if (!isValidDate(dateStr) || !isValidTime(time)) return { kind: 'invalid' };
  const today = todayInTZ(now);
  const target = zonedInstant(dateStr, time);
  const diffMs = target.getTime() - now.getTime();
  const calendarDays = Math.round((noonUTC(dateStr).getTime() - noonUTC(today).getTime()) / 86_400_000);
  if (calendarDays < 0) return { kind: 'started', daysAgo: -calendarDays };
  if (calendarDays === 0) {
    if (diffMs <= 0) return { kind: 'started', daysAgo: 0 };
    return { kind: 'today', hours: Math.floor(diffMs / 3_600_000), minutes: Math.floor((diffMs % 3_600_000) / 60_000) };
  }
  const totalMinutes = Math.max(0, Math.floor(diffMs / 60_000));
  return {
    kind: 'future',
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    calendarDays,
  };
}
