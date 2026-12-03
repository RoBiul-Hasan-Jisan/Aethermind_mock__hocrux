/** Date helpers for the calendar screen. Plain local dates, Sunday-first weeks, "yyyy-MM-dd" strings. */
const pad = (n: number) => String(n).padStart(2, "0");
export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromYmd = (s: string) => { const [y = 1970, m = 1, d = 1] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDaysYmd = (s: string, n: number) => { const d = fromYmd(s); d.setDate(d.getDate() + n); return toYmd(d); };

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Rows of 7 dates covering the month (4–6 rows), starting on the Sunday on/before the 1st. */
export function monthGrid(year: number, month: number): string[][] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rows = Math.ceil((first.getDay() + daysInMonth) / 7);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: 7 }, (_, c) => toYmd(new Date(start.getFullYear(), start.getMonth(), start.getDate() + r * 7 + c))));
}

/** The Sunday–Saturday week containing a date. */
export function weekOf(date: string): string[] {
  const d = fromYmd(date);
  const sunday = addDaysYmd(date, -d.getDay());
  return Array.from({ length: 7 }, (_, i) => addDaysYmd(sunday, i));
}

export function shiftMonth(year: number, month: number, delta: number) {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
