/** Consultations, prescriptions and lab orders. All records stay linked by appointment + patient IDs. */
import type { Consultation, HNotification, LabOrder, LabStatus, Prescription, PrescriptionItem, Vitals } from "@/types/hospital";
import { BookingError, appointmentService } from "./appointments";
import { billingService } from "./billing";
import { getHospital, logActivity, mutate } from "./store";

export type ConsultationInput = Omit<Consultation, "id" | "appointmentId" | "patientId" | "doctorId" | "createdAt">;

export const emptyVitals: Vitals = { bp: "", temperature: "", pulse: "", spo2: "", weight: "" };
export const emptyConsultation: ConsultationInput = {
  chiefComplaint: "", symptoms: "", history: "", examination: "", vitals: emptyVitals,
  diagnosis: "", notes: "", treatmentPlan: "", followUpDate: null,
};
export const emptyItem: PrescriptionItem = { medicine: "", strength: "", dosage: "", frequency: "", duration: "", instructions: "", notes: "" };

/** Lab results the doctor and patient may see. */
export const resultVisible = (s: LabStatus) => s === "report-uploaded" || s === "verified" || s === "delivered";

/** What the server accepts for a prescription line (it rejects unknown fields). */
const rxItems = (items: PrescriptionItem[]) =>
  items.map((i) => ({ medicine: i.medicine, strength: i.strength, dosage: i.dosage, frequency: i.frequency, duration: i.duration, instructions: i.instructions, notes: i.notes }));

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
const notif = (to: string, title: string, body: string): HNotification => ({ id: uid("ntf"), to, title, body, read: false, at: new Date().toISOString() });
const nextId = (prefix: string, ids: string[]) =>
  `${prefix}-${String(ids.reduce((m, id) => Math.max(m, Number(id.split("-").pop()) || 0), 0) + 1).padStart(3, "0")}`;

function appt(id: string) {
  const a = getHospital().appointments.find((x) => x.id === id);
  if (!a) throw new BookingError("Appointment not found.");
  return a;
}
const patientName = (id: string) => getHospital().patients.find((p) => p.id === id)?.name ?? id;
const findRx = (id: string) => {
  const r = getHospital().prescriptions.find((x) => x.id === id);
  if (!r) throw new BookingError("Prescription not found.");
  return r;
};

export const clinicalService = {
  getConsultation: (appointmentId: string) => getHospital().consultations.find((c) => c.appointmentId === appointmentId),

  /** Create or update the consultation record for an appointment. */
  saveConsultation(appointmentId: string, data: ConsultationInput): Consultation {
    const a = appt(appointmentId);
    if (a.status !== "in-consultation" && a.status !== "completed") throw new BookingError("Call the patient into consultation first.");
    const s = getHospital();
    const existing = s.consultations.find((c) => c.appointmentId === appointmentId);
    const rec: Consultation = existing
      ? { ...existing, ...data }
      : { id: nextId("CON", s.consultations.map((c) => c.id)), appointmentId, patientId: a.patientId, doctorId: a.doctorId, createdAt: new Date().toISOString(), ...data };
    mutate((st) => ({
      consultations: existing ? st.consultations.map((c) => (c.id === rec.id ? rec : c)) : [...st.consultations, rec],
      activity: [logActivity(existing ? "updated" : "started", "Consultation", rec.id, patientName(a.patientId)), ...st.activity],
    }));
    return rec;
  },

  complete(appointmentId: string) {
    const a = appt(appointmentId);
    const c = clinicalService.getConsultation(appointmentId);
    if (!c || !c.diagnosis.trim()) throw new BookingError("Enter a diagnosis before completing the consultation.");
    appointmentService.setStatus(appointmentId, "completed");
    const notes = [notif(a.patientId, "Consultation completed", "Your doctor has added notes and a diagnosis.")];
    if (c.followUpDate) notes.push(notif(a.patientId, "Follow-up recommended", `Your doctor recommends a follow-up on ${c.followUpDate}.`));
    mutate((st) => ({ notifications: [...notes, ...st.notifications] }));
  },

  /* ---------------- prescriptions ---------------- */
  createDraft(appointmentId: string, items: PrescriptionItem[], amendsId?: string): Prescription {
    const a = appt(appointmentId);
    const c = clinicalService.getConsultation(appointmentId);
    if (!c) throw new BookingError("Save the consultation first.");
    const s = getHospital();
    const rx: Prescription = {
      id: nextId("RX", s.prescriptions.map((r) => r.id)), consultationId: c.id, appointmentId, patientId: a.patientId,
      doctorId: a.doctorId, items, status: "draft", createdAt: new Date().toISOString(), amendsId,
    };
    mutate((st) => ({
      prescriptions: [...st.prescriptions, rx],
      activity: [logActivity(amendsId ? "started correction of" : "drafted", "Prescription", rx.id, patientName(a.patientId)), ...st.activity],
    }));
    return rx;
  },

  updateDraft(id: string, items: PrescriptionItem[]) {
    const rx = findRx(id);
    if (rx.status !== "draft") throw new BookingError("Finalized prescriptions cannot be edited. Create a correction instead.");
    mutate((st) => ({ prescriptions: st.prescriptions.map((r) => (r.id === id ? { ...r, items } : r)) }));
  },

  discardDraft(id: string) {
    const rx = findRx(id);
    if (rx.status !== "draft") throw new BookingError("Only drafts can be discarded.");
    mutate((st) => ({
      prescriptions: st.prescriptions.filter((r) => r.id !== id),
      activity: [logActivity("discarded draft", "Prescription", id, patientName(rx.patientId)), ...st.activity],
    }));
  },

  finalize(id: string, items?: PrescriptionItem[]) {
    const rx = findRx(id);
    const final = (items ?? rx.items).filter((i) => i.medicine.trim());
    if (rx.status !== "draft") throw new BookingError("Already finalized.");
    if (final.length === 0) throw new BookingError("Add at least one medicine.");
    const now = new Date().toISOString();
    mutate((st) => ({
      prescriptions: st.prescriptions.map((r) =>
        r.id === id ? { ...r, items: final, status: "final" as const, finalizedAt: now }
          : r.id === rx.amendsId ? { ...r, status: "superseded" as const } : r),
      activity: [logActivity(rx.amendsId ? "finalized correction" : "finalized", "Prescription", id, patientName(rx.patientId)), ...st.activity],
      notifications: [notif(rx.patientId, "Prescription available", "Your digital prescription is ready to view."), notif("pharmacist", "New prescription to dispense", `${rx.id} · ${patientName(rx.patientId)}`), ...st.notifications],
    }));
  },

  /** Tracked correction: copies a final prescription into a new draft; the old one stays until the new one is finalized. */
  amend(id: string): Prescription {
    const rx = findRx(id);
    if (rx.status !== "final") throw new BookingError("Only finalized prescriptions can be corrected.");
    return clinicalService.createDraft(rx.appointmentId, rx.items.map((i) => ({ ...i })), rx.id);
  },

  /* ---------------- lab orders ---------------- */
  orderTest(appointmentId: string, testId: string, reason: string, priority: LabOrder["priority"]): LabOrder {
    const a = appt(appointmentId);
    const s = getHospital();
    const test = s.labTests.find((t) => t.id === testId);
    if (!test) throw new BookingError("Select a test.");
    const order: LabOrder = {
      id: nextId("LAB", s.labOrders.map((o) => o.id)), appointmentId, patientId: a.patientId, doctorId: a.doctorId,
      testId, reason, priority, status: "ordered", resultText: "", doctorComment: "", orderedAt: new Date().toISOString(),
    };
    mutate((st) => ({
      labOrders: [...st.labOrders, order],
      activity: [logActivity("ordered", "Lab test", order.id, `${test.name} for ${patientName(a.patientId)}`), ...st.activity],
      notifications: [
        notif(a.patientId, "Lab test recommended", `${test.name} (${priority}).`),
        notif("reception", "New lab order", `${test.name} · ${patientName(a.patientId)}`),
        notif("lab", "New lab order", `${test.name} · ${patientName(a.patientId)} (${priority})`),
        notif("admin", "New lab order", `${test.name} · ${patientName(a.patientId)}`),
        ...st.notifications,
      ],
    }));
    billingService.addLine(appointmentId, a.patientId, `lab:${order.id}`, `Lab — ${test.name}`, test.price);
    return order;
  },

  addComment(id: string, text: string) {
    const o = getHospital().labOrders.find((x) => x.id === id);
    if (!o) throw new BookingError("Lab order not found.");
    if (!resultVisible(o.status)) throw new BookingError("The report is not available yet.");
    mutate((st) => ({
      labOrders: st.labOrders.map((x) => (x.id === id ? { ...x, doctorComment: text } : x)),
      activity: [logActivity("commented on", "Lab report", id, patientName(o.patientId)), ...st.activity],
      notifications: [notif(o.patientId, "Doctor commented on your report", text.slice(0, 80)), ...st.notifications],
    }));
  },
};
