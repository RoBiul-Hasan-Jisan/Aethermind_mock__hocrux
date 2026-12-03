import { STATUS_LABEL } from "@/services/hospital/appointments";
import { resultVisible } from "@/services/hospital/clinical";
import type { HospitalState } from "@/services/hospital/store";

export interface TimelineEvent {
  id: string;
  at: string;
  title: string;
  detail: string;
  kind: "appointment" | "consultation" | "prescription" | "lab" | "followup";
}

/** One chronological list of everything that happened to a patient. Reused by the Patient portal (Step 4). */
export function buildTimeline(
  s: Pick<HospitalState, "appointments" | "consultations" | "prescriptions" | "labOrders" | "doctors" | "departments" | "labTests">,
  patientId: string,
  order: "asc" | "desc" = "desc",
): TimelineEvent[] {
  const ev: TimelineEvent[] = [];
  const dept = (id: string) => s.departments.find((d) => d.id === id)?.name ?? "";
  const doc = (id: string) => s.doctors.find((d) => d.id === id)?.name ?? "";
  const test = (id: string) => s.labTests.find((t) => t.id === id)?.name ?? "Test";

  s.appointments.filter((a) => a.patientId === patientId && a.status !== "rescheduled").forEach((a) =>
    ev.push({ id: a.id, at: `${a.date}T${a.time}:00`, kind: "appointment", title: `Appointment ${STATUS_LABEL[a.status].toLowerCase()}`,
      detail: `${dept(a.departmentId)} · ${a.serial ? `Serial ${String(a.serial).padStart(2, "0")} · ` : ""}${doc(a.doctorId)}` }));

  s.consultations.filter((c) => c.patientId === patientId).forEach((c) => {
    ev.push({ id: c.id, at: c.createdAt, kind: "consultation", title: "Consultation recorded", detail: c.diagnosis || c.chiefComplaint });
    if (c.followUpDate) ev.push({ id: `${c.id}-fu`, at: `${c.followUpDate}T09:00:00`, kind: "followup", title: "Follow-up recommended", detail: `${doc(c.doctorId)} · ${c.followUpDate}` });
  });

  s.prescriptions.filter((r) => r.patientId === patientId && r.status !== "draft").forEach((r) =>
    ev.push({ id: r.id, at: r.finalizedAt ?? r.createdAt, kind: "prescription", title: r.status === "superseded" ? "Prescription (replaced by a correction)" : "Prescription created",
      detail: `${r.items.length} medicine(s) · ${doc(r.doctorId)}` }));

  s.labOrders.filter((o) => o.patientId === patientId).forEach((o) => {
    ev.push({ id: o.id, at: o.orderedAt, kind: "lab", title: "Lab test recommended", detail: `${test(o.testId)} · ${o.priority}` });
    if (resultVisible(o.status)) ev.push({ id: `${o.id}-r`, at: o.resultAt ?? o.orderedAt, kind: "lab", title: "Lab report available", detail: test(o.testId) });
  });

  return ev.sort((x, y) => (order === "desc" ? y.at.localeCompare(x.at) : x.at.localeCompare(y.at)));
}
