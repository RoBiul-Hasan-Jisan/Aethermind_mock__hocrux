/**
 * Follow-up and appointment reminders. There is no server clock in a frontend-only demo, so this
 * "sweep" runs when the app opens, every 30 minutes, and from the admin "Send reminders now" button.
 * Each reminder has a fixed id, so it is never sent twice.
 */
import type { HNotification } from "@/types/hospital";
import { followUpBooking } from "@/lib/hospital-followups";
import { todayYmd } from "@/lib/hospital-scheduling";
import { getHospital, mutate } from "./store";

const dayNumber = (ymd: string) => { const [y = 0, m = 1, d = 1] = ymd.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

export function runReminders(today: string = todayYmd()): number {
  const s = getHospital();
  const have = new Set(s.notifications.map((n) => n.id));
  const out: HNotification[] = [];
  const add = (id: string, to: string, title: string, body: string) => {
    if (have.has(id)) return;
    have.add(id);
    out.push({ id, to, title, body, read: false, at: new Date().toISOString() });
  };
  const doc = (id: string) => s.doctors.find((d) => d.id === id)?.name ?? "your doctor";

  for (const c of s.consultations) {
    if (!c.followUpDate) continue;
    const days = dayNumber(c.followUpDate) - dayNumber(today);
    if (days < 0 || days > 2) continue;
    if (followUpBooking(c, s.appointments)) continue;
    add(`rem-fu-${c.id}`, c.patientId, "Follow-up reminder",
      `Your follow-up with ${doc(c.doctorId)} is due ${days === 0 ? "today" : days === 1 ? "tomorrow" : "in 2 days"} (${c.followUpDate}). Book a serial from Find Doctors.`);
  }
  for (const a of s.appointments) {
    if (a.status !== "confirmed") continue;
    const days = dayNumber(a.date) - dayNumber(today);
    if (days === 1) add(`rem-apt-${a.id}`, a.patientId, "Appointment tomorrow", `${doc(a.doctorId)} · ${a.date} ${a.time} · Serial ${String(a.serial ?? "").padStart(2, "0")}.`);
    if (days === 0) add(`rem-apt-today-${a.id}`, a.patientId, "Appointment today", `${doc(a.doctorId)} at ${a.time}. Please check in at reception when you arrive.`);
  }
  if (out.length > 0) mutate((st) => ({ notifications: [...out, ...st.notifications] }));
  return out.length;
}
