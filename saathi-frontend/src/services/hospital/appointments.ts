/**
 * Appointment lifecycle: Pending → Confirmed → Checked In → Waiting → In Consultation → Completed
 * (+ Rejected, Cancelled, Rescheduled, No Show). Every change is logged and notifies the right people.
 */
import type { ApptStatus, HAppointment, HNotification, LogEntry } from "@/types/hospital";
import { dayAppts, nextSerial, seatsLeft, timeForSerial, todayYmd, usedSerials, worksOn } from "@/lib/hospital-scheduling";
import { billingService } from "./billing";
import { requireAppointmentManager } from "./permissions";
import { getHospital, getSession, logActivity, mutate } from "./store";

import { BookingError } from "./errors";
export { BookingError };

export const STATUS_LABEL: Record<ApptStatus, string> = {
  pending: "Pending", confirmed: "Confirmed", "checked-in": "Checked In", waiting: "Waiting",
  "in-consultation": "In Consultation", completed: "Completed", rejected: "Rejected",
  cancelled: "Cancelled", rescheduled: "Rescheduled", "no-show": "No Show",
};


const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const notif = (to: string, title: string, body: string): HNotification => ({
  id: uid("ntf"), to, title, body, read: false, at: new Date().toISOString(),
});

function nextId(list: HAppointment[]) {
  const max = list.reduce((m, a) => Math.max(m, Number(a.id.split("-").pop()) || 0), 0);
  return `APT-${new Date().getFullYear()}-${String(max + 1).padStart(3, "0")}`;
}
function findAppt(id: string) {
  const a = getHospital().appointments.find((x) => x.id === id);
  if (!a) throw new BookingError("Appointment not found.");
  return a;
}
function findDoc(id: string) {
  const d = getHospital().doctors.find((x) => x.id === id);
  if (!d) throw new BookingError("Doctor not found.");
  return d;
}
const patientName = (id: string) => getHospital().patients.find((p) => p.id === id)?.name ?? id;

function patch(id: string, changes: Partial<HAppointment>, log: LogEntry, notes: HNotification[] = []) {
  mutate((s) => ({
    appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...changes } : a)),
    activity: [log, ...s.activity],
    notifications: [...notes, ...s.notifications],
  }));
}

export const appointmentService = {
  book(input: { patientId: string; doctorId: string; date: string; reason: string; walkIn?: boolean }): HAppointment {
    const caller = getSession();
    if (!caller) throw new BookingError("Please sign in first.");
    if (caller.role === "patient") {
      if (input.patientId !== caller.userId) throw new BookingError("You can only book for yourself.");
      if (input.walkIn) throw new BookingError("Walk-ins are registered by reception.");
    } else requireAppointmentManager(true);
    const s = getHospital();
    const doc = findDoc(input.doctorId);
    if (!doc.active) throw new BookingError("This doctor is not available right now.");
    if (!s.patients.some((p) => p.id === input.patientId)) throw new BookingError("Patient not found.");
    const walkIn = !!input.walkIn;
    if (input.date < todayYmd()) throw new BookingError("Pick today or a future date.");
    if (!walkIn && !worksOn(doc, input.date)) throw new BookingError(`${doc.name} does not visit on that day.`);
    if (seatsLeft(doc, s.appointments, input.date) <= 0) throw new BookingError("No serials left on that day.");

    const session = getSession();
    const serial = walkIn ? nextSerial(doc, s.appointments, input.date) : null;
    const appt: HAppointment = {
      id: nextId(s.appointments), patientId: input.patientId, doctorId: doc.id, departmentId: doc.departmentId,
      date: input.date, time: serial ? timeForSerial(doc, serial) : doc.startTime, serial,
      status: walkIn ? "checked-in" : "pending", reason: input.reason, walkIn,
      createdAt: new Date().toISOString(), createdBy: session ? `${session.role}:${session.userId}` : "system",
    };
    const who = patientName(appt.patientId);
    const body = `${who} → ${doc.name}, ${appt.date}`;
    mutate((st) => ({
      appointments: [...st.appointments, appt],
      activity: [logActivity(walkIn ? "registered walk-in" : "booked", "Appointment", appt.id, body), ...st.activity],
      notifications: walkIn
        ? st.notifications
        : [notif("reception", "New booking request", body), notif("admin", "New booking request", body),
           notif(doc.id, "New appointment request (pending)", body), ...st.notifications],
    }));
    if (walkIn) billingService.addLine(appt.id, appt.patientId, "consult", `Consultation — ${doc.name}`, doc.fee);
    // Staff booking on behalf of a patient is confirmed straight away.
    if (session && session.role !== "patient" && !walkIn) return appointmentService.confirm(appt.id);
    return appt;
  },

  confirm(id: string, serial?: number): HAppointment {
    requireAppointmentManager(true);
    const a = findAppt(id);
    if (a.status !== "pending") throw new BookingError("Only pending requests can be confirmed.");
    const s = getHospital();
    const doc = findDoc(a.doctorId);
    const chosen = serial ?? nextSerial(doc, s.appointments, a.date, a.id);
    if (!chosen || chosen < 1 || chosen > doc.maxSerials) throw new BookingError("No serial available.");
    if (usedSerials(s.appointments, a.doctorId, a.date, a.id).has(chosen)) throw new BookingError(`Serial ${chosen} is already taken.`);
    const time = timeForSerial(doc, chosen);
    patch(a.id, { status: "confirmed", serial: chosen, time }, logActivity("confirmed", "Appointment", a.id, `Serial ${chosen}`),
      [notif(a.patientId, "Appointment confirmed", `${doc.name} · ${a.date} ${time} · Serial ${String(chosen).padStart(2, "0")}`)]);
    billingService.addLine(a.id, a.patientId, "consult", `Consultation — ${doc.name}`, doc.fee);
    return { ...a, status: "confirmed", serial: chosen, time };
  },

  reject(id: string) {
    requireAppointmentManager();
    const a = findAppt(id);
    patch(id, { status: "rejected", serial: null }, logActivity("rejected", "Appointment", id, patientName(a.patientId)),
      [notif(a.patientId, "Appointment request rejected", `Your request for ${a.date} could not be accepted. Please try another date.`)]);
  },

  cancel(id: string) {
    const a = findAppt(id);
    const me = getSession();
    if (me?.role === "patient") { if (a.patientId !== me.userId) throw new BookingError("You can only cancel your own appointment."); }
    else requireAppointmentManager();
    const who = getSession()?.role === "patient" ? "Patient" : "Hospital";
    patch(id, { status: "cancelled", serial: null }, logActivity("cancelled", "Appointment", id, `${patientName(a.patientId)} (by ${who.toLowerCase()})`),
      [notif(a.patientId, "Appointment cancelled", `${a.id} on ${a.date} was cancelled.`),
       notif("reception", "Appointment cancelled", `${patientName(a.patientId)} · ${a.id}`)]);
    billingService.voidIfUnpaid(id);
  },

  /** Patient asks for another date; reception/admin approves with reschedule(). */
  requestReschedule(id: string, date: string) {
    const a = findAppt(id);
    const me = getSession();
    if (me?.role !== "patient" || a.patientId !== me.userId) throw new BookingError("Only the patient can request a reschedule.");
    patch(id, { rescheduleRequestedDate: date }, logActivity("requested reschedule", "Appointment", id, `to ${date}`),
      [notif("reception", "Reschedule requested", `${patientName(a.patientId)} wants ${date} (${a.id})`),
       notif("admin", "Reschedule requested", `${patientName(a.patientId)} wants ${date} (${a.id})`)]);
  },

  /** Old appointment becomes "Rescheduled" (kept for history); a new confirmed one is created. */
  reschedule(id: string, date: string, serial?: number): HAppointment {
    requireAppointmentManager();
    const a = findAppt(id);
    if (a.status !== "pending" && a.status !== "confirmed") throw new BookingError("This appointment can no longer be rescheduled.");
    const s = getHospital();
    const doc = findDoc(a.doctorId);
    if (date < todayYmd()) throw new BookingError("Pick today or a future date.");
    if (!worksOn(doc, date)) throw new BookingError(`${doc.name} does not visit on that day.`);
    if (seatsLeft(doc, s.appointments, date, a.id) <= 0) throw new BookingError("No serials left on that day.");
    const chosen = serial ?? nextSerial(doc, s.appointments, date, a.id);
    if (!chosen) throw new BookingError("No serial available.");
    const time = timeForSerial(doc, chosen);
    const fresh: HAppointment = {
      ...a, id: nextId(s.appointments), date, serial: chosen, time, status: "confirmed",
      rescheduledFrom: a.id, rescheduleRequestedDate: undefined, createdAt: new Date().toISOString(),
    };
    mutate((st) => ({
      appointments: [...st.appointments.map((x) => (x.id === a.id ? { ...x, status: "rescheduled" as const, rescheduleRequestedDate: undefined } : x)), fresh],
      activity: [logActivity("rescheduled", "Appointment", a.id, `→ ${fresh.id} on ${date}, serial ${chosen}`), ...st.activity],
      notifications: [notif(a.patientId, "Appointment rescheduled", `${doc.name} · ${date} ${time} · Serial ${String(chosen).padStart(2, "0")}`), ...st.notifications],
    }));
    if (!billingService.moveInvoice(a.id, fresh.id)) billingService.addLine(fresh.id, a.patientId, "consult", `Consultation — ${doc.name}`, doc.fee);
    return fresh;
  },

  checkIn(id: string) {
    requireAppointmentManager();
    const a = findAppt(id);
    if (a.status !== "confirmed") throw new BookingError("Only confirmed appointments can be checked in.");
    patch(id, { status: "checked-in" }, logActivity("checked in", "Appointment", id, patientName(a.patientId)));
  },

  setStatus(id: string, status: ApptStatus) {
    requireAppointmentManager(true);
    const a = findAppt(id);
    patch(id, { status }, logActivity(STATUS_LABEL[status].toLowerCase(), "Appointment", id, patientName(a.patientId)));
    if (status === "no-show") billingService.voidIfUnpaid(id);
  },

  /** Move a confirmed / arrived appointment to another free serial (time follows the serial). */
  changeSerial(id: string, serial: number): HAppointment {
    requireAppointmentManager();
    const a = findAppt(id);
    if (!["confirmed", "checked-in", "waiting"].includes(a.status)) throw new BookingError("Only confirmed or waiting appointments can change serial.");
    const s = getHospital();
    const doc = findDoc(a.doctorId);
    if (!Number.isInteger(serial) || serial < 1 || serial > doc.maxSerials) throw new BookingError(`Serial must be between 1 and ${doc.maxSerials}.`);
    if (serial === a.serial) throw new BookingError("That is already the current serial.");
    if (usedSerials(s.appointments, a.doctorId, a.date, a.id).has(serial)) throw new BookingError(`Serial ${serial} is already taken.`);
    const time = timeForSerial(doc, serial);
    patch(id, { serial, time }, logActivity("changed serial", "Appointment", id, `${a.serial} → ${serial}`),
      [notif(a.patientId, "Serial number changed", `${doc.name} · ${a.date}: your new serial is ${String(serial).padStart(2, "0")} at ${time}.`)]);
    return { ...a, serial, time };
  },

  /** Next patient (lowest serial among Checked In / Waiting) enters consultation. */
  callNext(doctorId: string, date: string): HAppointment {
    requireAppointmentManager(true);
    const s = getHospital();
    const next = dayAppts(s.appointments, doctorId, date)
      .filter((a) => a.status === "checked-in" || a.status === "waiting")
      .sort((x, y) => (x.serial ?? 999) - (y.serial ?? 999))[0];
    if (!next) throw new BookingError("No patients are waiting.");
    patch(next.id, { status: "in-consultation" }, logActivity("called next", "Appointment", next.id, `Serial ${next.serial}`),
      [notif(next.patientId, "It's your turn", `Please go to ${findDoc(doctorId).name}. Serial ${String(next.serial).padStart(2, "0")}`)]);
    return next;
  },
};
