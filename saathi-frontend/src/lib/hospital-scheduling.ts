import { addDays, format, parse } from "date-fns";
import { getLang, translate } from "@/lib/i18n";
import type { ApptStatus, HAppointment, HDoctor } from "@/types/hospital";

/** Statuses that still hold a place in the doctor's day. */
export const ACTIVE_STATUSES: ApptStatus[] = [
  "pending", "confirmed", "checked-in", "waiting", "in-consultation", "completed",
];
export const isActive = (s: ApptStatus) => ACTIVE_STATUSES.includes(s);

export const ymd = (d: Date) => format(d, "yyyy-MM-dd");
export const todayYmd = () => ymd(new Date());
export const fmtDate = (d: string) => {
  const date = parse(d, "yyyy-MM-dd", new Date());
  const t = (x: string) => translate(getLang(), x);
  return `${t(format(date, "EEE"))}, ${format(date, "dd")} ${t(format(date, "MMM"))} ${format(date, "yyyy")}`;
};

export function worksOn(doc: HDoctor, date: string) {
  return doc.workingDays.includes(parse(date, "yyyy-MM-dd", new Date()).getDay());
}

export function dayAppts(appts: HAppointment[], doctorId: string, date: string, excludeId?: string) {
  return appts.filter((a) => a.doctorId === doctorId && a.date === date && isActive(a.status) && a.id !== excludeId);
}

export function usedSerials(appts: HAppointment[], doctorId: string, date: string, excludeId?: string) {
  const set = new Set<number>();
  dayAppts(appts, doctorId, date, excludeId).forEach((a) => a.serial !== null && set.add(a.serial));
  return set;
}

export function seatsLeft(doc: HDoctor, appts: HAppointment[], date: string, excludeId?: string) {
  return Math.max(0, doc.maxSerials - dayAppts(appts, doc.id, date, excludeId).length);
}

export function freeSerials(doc: HDoctor, appts: HAppointment[], date: string, excludeId?: string) {
  const used = usedSerials(appts, doc.id, date, excludeId);
  const out: number[] = [];
  for (let i = 1; i <= doc.maxSerials; i++) if (!used.has(i)) out.push(i);
  return out;
}

export const nextSerial = (doc: HDoctor, appts: HAppointment[], date: string, excludeId?: string) =>
  freeSerials(doc, appts, date, excludeId)[0] ?? null;

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Spreads serials evenly across the doctor's visiting hours. */
export function timeForSerial(doc: HDoctor, serial: number) {
  const start = toMin(doc.startTime);
  const slot = Math.max(5, Math.floor((toMin(doc.endTime) - start) / Math.max(1, doc.maxSerials)));
  const m = start + (serial - 1) * slot;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function upcomingDates(doc: HDoctor, count = 7) {
  const out: string[] = [];
  for (let i = 0; i < 28 && out.length < count; i++) {
    const d = ymd(addDays(new Date(), i));
    if (worksOn(doc, d)) out.push(d);
  }
  return out;
}

const bySerial = (a: HAppointment, b: HAppointment) => (a.serial ?? 999) - (b.serial ?? 999);

export function queueFor(appts: HAppointment[], doctorId: string, date: string) {
  const day = appts.filter((a) => a.doctorId === doctorId && a.date === date);
  const waiting = day.filter((a) => a.status === "checked-in" || a.status === "waiting").sort(bySerial);
  return {
    current: day.find((a) => a.status === "in-consultation") ?? null,
    waiting,
    next: waiting[0] ?? null,
    arrivals: day.filter((a) => a.status === "confirmed").sort(bySerial),
    pending: day.filter((a) => a.status === "pending"),
    completed: day.filter((a) => a.status === "completed"),
  };
}
