/** Lab workflow, pharmacy dispensing and admin announcements. */
import type { HNotification, LabStatus } from "@/types/hospital";
import { billingService } from "./billing";
import { requireLabAccess, requirePharmacyAccess } from "./permissions";
import { BookingError } from "./errors";
import { getHospital, getSession, logActivity, mutate } from "./store";

const notif = (to: string, title: string, body: string): HNotification => ({ id: `ntf-${Math.random().toString(36).slice(2, 8)}`, to, title, body, read: false, at: new Date().toISOString() });
const patientName = (id: string) => getHospital().patients.find((p) => p.id === id)?.name ?? id;

/* ------------------------------------------------------------------ laboratory */
export const LAB_FLOW: LabStatus[] = ["ordered", "sample-collected", "processing", "report-uploaded", "verified", "delivered"];
export const LAB_LABEL: Record<LabStatus, string> = {
  ordered: "Ordered", "sample-collected": "Sample collected", processing: "Processing",
  "report-uploaded": "Report uploaded", verified: "Verified", delivered: "Delivered",
};
export const nextLabStatus = (s: LabStatus): LabStatus | null => LAB_FLOW[LAB_FLOW.indexOf(s) + 1] ?? null;

export const labService = {
  /** Moves an order one stage forward. Uploading the report needs the result text. */
  advance(id: string, resultText?: string) {
    requireLabAccess();
    const o = getHospital().labOrders.find((x) => x.id === id);
    if (!o) throw new BookingError("Lab order not found.");
    const next = nextLabStatus(o.status);
    if (!next) throw new BookingError("Already delivered.");
    if (next === "report-uploaded" && !resultText?.trim()) throw new BookingError("Enter the report result before uploading.");
    const testName = getHospital().labTests.find((t) => t.id === o.testId)?.name ?? "Lab test";
    const extra = next === "report-uploaded" ? { resultText: resultText!.trim(), resultAt: new Date().toISOString() } : {};
    const notes: HNotification[] = [];
    if (next === "report-uploaded") {
      notes.push(notif(o.patientId, "Lab report available", `${testName} report is ready to view.`));
      notes.push(notif(o.doctorId, "Lab report available", `${testName} · ${patientName(o.patientId)}`));
    }
    mutate((st) => ({
      labOrders: st.labOrders.map((x) => (x.id === id ? { ...x, status: next, ...extra } : x)),
      activity: [logActivity(LAB_LABEL[next].toLowerCase(), "Lab test", id, `${testName} · ${patientName(o.patientId)}`), ...st.activity],
      notifications: [...notes, ...st.notifications],
    }));
  },
};

/* ------------------------------------------------------------------ pharmacy */
export const pharmacyService = {
  /** qtys[i] = units of prescription item i to dispense (0 = skip). Reduces stock and bills the patient. */
  dispense(rxId: string, qtys: number[]) {
    requirePharmacyAccess();
    const s = getHospital();
    const rx = s.prescriptions.find((r) => r.id === rxId);
    if (!rx || rx.status !== "final") throw new BookingError("Prescription not available.");
    if (rx.dispenseStatus === "dispensed") throw new BookingError("Already dispensed.");
    const plan = rx.items.map((it, idx) => ({
      it, idx, q: Math.max(0, Math.floor(qtys[idx] ?? 0)),
      m: s.medicines.find((x) => x.active && x.name.toLowerCase() === it.medicine.toLowerCase()),
    }));
    if (plan.every((p) => p.q <= 0)) throw new BookingError("Choose at least one medicine to dispense.");
    const take = new Map<string, number>();
    for (const p of plan) {
      if (p.q <= 0) continue;
      if (!p.m) throw new BookingError(`${p.it.medicine} is not in the pharmacy catalogue.`);
      take.set(p.m.id, (take.get(p.m.id) ?? 0) + p.q);
    }
    for (const [id, q] of take) {
      const m = s.medicines.find((x) => x.id === id)!;
      if (m.stock < q) throw new BookingError(`Not enough stock for ${m.name} (${m.stock} left).`);
    }
    mutate((st) => ({
      medicines: st.medicines.map((m) => (take.has(m.id) ? { ...m, stock: m.stock - take.get(m.id)! } : m)),
      prescriptions: st.prescriptions.map((r) => (r.id === rxId ? { ...r, dispenseStatus: "dispensed" as const, dispensedAt: new Date().toISOString() } : r)),
      activity: [logActivity("dispensed", "Prescription", rxId, patientName(rx.patientId)), ...st.activity],
      notifications: [notif(rx.patientId, "Medicines dispensed", "Your prescribed medicines were dispensed by the pharmacy."), ...st.notifications],
    }));
    for (const p of plan) {
      if (p.q > 0 && p.m) billingService.addLine(rx.appointmentId, rx.patientId, `rx:${rxId}:${p.idx}`, `${p.m.name} ${p.m.strength} × ${p.q}`, (p.m.price ?? 0) * p.q);
    }
  },

  restock(medicineId: string, qty: number) {
    requirePharmacyAccess();
    if (!(qty > 0)) throw new BookingError("Enter a quantity above zero.");
    const m = getHospital().medicines.find((x) => x.id === medicineId);
    if (!m) throw new BookingError("Medicine not found.");
    mutate((st) => ({
      medicines: st.medicines.map((x) => (x.id === medicineId ? { ...x, stock: x.stock + qty } : x)),
      activity: [logActivity("restocked", "Medicine", medicineId, `${m.name} +${qty}`), ...st.activity],
    }));
  },
};

/* ------------------------------------------------------------------ announcements */
export type Audience = "all" | "admin" | "reception" | "doctor" | "patient" | "lab" | "pharmacist";
export function sendAnnouncement(to: Audience, title: string, body: string) {
  if (getSession()?.role !== "admin") throw new BookingError("Only admin can send announcements.");
  if (!title.trim() || !body.trim()) throw new BookingError("Enter a title and a message.");
  mutate((st) => ({
    notifications: [notif(to, title.trim(), body.trim()), ...st.notifications],
    activity: [logActivity("sent announcement", "Notification", to, title.trim()), ...st.activity],
  }));
}
