import type { Consultation, HAppointment } from "@/types/hospital";

const LIVE = ["pending", "confirmed", "checked-in", "waiting", "in-consultation", "completed"];

/** The appointment a patient booked after a consultation with the same doctor, if any. */
export function followUpBooking(c: Consultation, appts: HAppointment[]) {
  return appts.find(
    (a) => a.patientId === c.patientId && a.doctorId === c.doctorId && a.id !== c.appointmentId && a.createdAt > c.createdAt && LIVE.includes(a.status),
  );
}
