/** Doctor record changes: admin edits (with patient notifications) and a doctor's own profile. */
import type { HDoctor, HNotification } from "@/types/hospital";
import { timeForSerial, todayYmd, worksOn } from "@/lib/hospital-scheduling";
import { BookingError } from "./errors";
import { crud, getHospital, getSession, logActivity, mutate } from "./store";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const t12 = (t: string) => { const [h = "0", m = "00"] = t.split(":"); const n = Number(h); return `${n % 12 || 12}:${m} ${n >= 12 ? "PM" : "AM"}`; };
export const scheduleText = (d: Pick<HDoctor, "workingDays" | "startTime" | "endTime">) => `${d.workingDays.map((x) => DAY[x]).join(", ")} · ${t12(d.startTime)}–${t12(d.endTime)}`;
const notif = (to: string, title: string, body: string): HNotification => ({ id: `ntf-${Math.random().toString(36).slice(2, 8)}`, to, title, body, read: false, at: new Date().toISOString() });

function requireAdmin() {
  if (getSession()?.role !== "admin") throw new BookingError("Only admin can change doctor records.");
}
const sameDays = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** Patients with a pending/confirmed future appointment with this doctor are told about a schedule change. */
function notifyScheduleChange(before: HDoctor, after: HDoctor) {
  const today = todayYmd();
  const s = getHospital();
  const hit = s.appointments.filter((a) => a.doctorId === after.id && a.date >= today && (a.status === "pending" || a.status === "confirmed"));
  const notes: HNotification[] = [];
  const retimed = new Map<string, string>();
  let conflicts = 0;
  const byPatient = new Map<string, typeof hit>();
  hit.forEach((a) => byPatient.set(a.patientId, [...(byPatient.get(a.patientId) ?? []), a]));
  for (const [patientId, list] of byPatient) {
    const lines = list.map((a) => {
      const offDay = !worksOn(after, a.date);
      const badSerial = a.serial !== null && a.serial > after.maxSerials;
      if (offDay || badSerial) { conflicts++; return `${a.date}: ${offDay ? "the doctor no longer visits that day" : "your serial is no longer available"} — please request a reschedule`; }
      if (a.serial !== null) { const time = timeForSerial(after, a.serial); retimed.set(a.id, time); return `${a.date}: now at ${t12(time)}`; }
      return `${a.date}: pending confirmation`;
    });
    notes.push(notif(patientId, "Doctor schedule changed", `${after.name}'s visiting schedule is now ${scheduleText(after)}. ${lines.join("; ")}.`));
  }
  if (hit.length > 0) notes.push(notif("reception", "Doctor schedule changed", `${after.name}: ${byPatient.size} patient(s) notified, ${conflicts} appointment(s) need rescheduling.`));
  mutate((st) => ({
    appointments: st.appointments.map((a) => (retimed.has(a.id) ? { ...a, time: retimed.get(a.id)! } : a)),
    notifications: [...notes, ...st.notifications],
    activity: [logActivity("changed schedule of", "Doctor", after.id, `${scheduleText(before)} → ${scheduleText(after)}`), ...st.activity],
  }));
}

export const staffService = {
  /** Admin edit. If days / hours / serial limit change, affected patients are notified and times updated. */
  updateDoctor(id: string, patch: Partial<HDoctor>) {
    requireAdmin();
    const before = getHospital().doctors.find((d) => d.id === id);
    if (!before) throw new BookingError("Doctor not found.");
    crud.update("doctors", "Doctor", id, patch, String(patch.name ?? before.name));
    const after = getHospital().doctors.find((d) => d.id === id)!;
    const changed = !sameDays(before.workingDays, after.workingDays) || before.startTime !== after.startTime || before.endTime !== after.endTime || before.maxSerials !== after.maxSerials;
    if (changed) notifyScheduleChange(before, after);
  },

  /** Deactivating a doctor tells patients with upcoming bookings to reschedule. */
  setDoctorActive(id: string, active: boolean) {
    requireAdmin();
    const d = getHospital().doctors.find((x) => x.id === id);
    if (!d) throw new BookingError("Doctor not found.");
    crud.setActive("doctors", "Doctor", id, active, d.name);
    if (active) return;
    const today = todayYmd();
    const patients = new Set(getHospital().appointments.filter((a) => a.doctorId === id && a.date >= today && (a.status === "pending" || a.status === "confirmed")).map((a) => a.patientId));
    if (patients.size === 0) return;
    mutate((st) => ({ notifications: [...[...patients].map((p) => notif(p, "Doctor unavailable", `${d.name} is no longer taking appointments. Please request a reschedule or book another doctor.`)), notif("reception", "Doctor deactivated", `${d.name}: ${patients.size} patient(s) with upcoming bookings were notified.`), ...st.notifications] }));
  },

  /** A doctor edits only their own contact details, qualification and bio. Schedule and fee stay with admin. */
  updateOwnProfile(patch: { phone: string; email: string; qualification: string; bio: string }) {
    const me = getSession();
    if (me?.role !== "doctor") throw new BookingError("Only a doctor can edit a doctor profile.");
    if (!patch.phone.trim()) throw new BookingError("Phone is required.");
    crud.update("doctors", "Doctor", me.userId, { phone: patch.phone.trim(), email: patch.email.trim(), qualification: patch.qualification.trim(), bio: patch.bio.trim() }, "updated own profile");
  },
};
