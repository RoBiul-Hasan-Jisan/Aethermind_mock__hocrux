/**
 * Saathi connected-care actions and helpers (prototype).
 * Everything works on the shared in-browser store; there is no server, so nothing here is real patient data
 * and "sharing" only means that another demo role can see the same sample record.
 */
import { addDays, format } from "date-fns";
import type { HNotification, HPatient } from "@/types/hospital";
import type {
  AccessEntry, CareTask, CareTaskKind, Clinic, Consent, ConsentScope, MedRequest, Referral, ReferralStatus, StockListing, StockStatus,
} from "@/types/network";
import { BookingError } from "./errors";
import { getHospital, getSession, logActivity, mutate, userLabel, type HospitalState } from "./store";

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
const ymd = (d: Date) => format(d, "yyyy-MM-dd");
const today = () => ymd(new Date());
const nowIso = () => new Date().toISOString();

/* ---------------- identity ---------------- */

/** Care Passport id. Derived from the patient id so the same identity connects every stage of care. */
export function passportId(patientId: string): string {
  const digits = patientId.replace(/\D/g, "");
  const check = String.fromCharCode(65 + (Number(digits) * 7) % 26) + String.fromCharCode(65 + (Number(digits) * 11) % 26);
  return `SCP-${digits}-${check}`;
}

export function patientByPassport(patients: HPatient[], code: string): HPatient | undefined {
  const c = code.trim().toUpperCase().replace(/^SAATHI:\/\/PASSPORT\//, "");
  return patients.find((p) => passportId(p.id) === c || p.id.toUpperCase() === c);
}

export const clinicOfDoctor = (clinics: Clinic[], doctorId: string): Clinic | undefined => clinics.find((c) => c.doctorIds.includes(doctorId));
export const clinicName = (clinics: Clinic[], id: string) => clinics.find((c) => c.id === id)?.name ?? "Unknown clinic";

/* ---------------- consent ---------------- */

export function consentState(c: Consent, day: string = today()): Consent["status"] {
  return c.status === "active" && c.expiresAt !== undefined && c.expiresAt < day ? "expired" : c.status;
}

/** The active consent that lets a clinic see a given part of a patient's record, if any. */
export function activeConsent(consents: Consent[], patientId: string, clinicId: string, scope: ConsentScope, day: string = today()): Consent | undefined {
  return consents.find((c) => c.patientId === patientId && c.clinicId === clinicId && c.scopes.includes(scope) && consentState(c, day) === "active");
}

const notif = (to: string, title: string, body: string): HNotification => ({ id: uid("ntf"), to, title, body, read: false, at: nowIso() });
const doctorsAt = (clinics: Clinic[], clinicId: string) => clinics.find((c) => c.id === clinicId)?.doctorIds ?? [];

export function requestConsent(input: { patientId: string; clinicId: string; requestedBy: string; scopes: ConsentScope[]; purpose: string; referralId?: string }): Consent {
  const s = getHospital();
  if (input.scopes.length === 0) throw new BookingError("Choose what you are asking to see.");
  const open = s.consents.find((c) => c.patientId === input.patientId && c.clinicId === input.clinicId && c.status === "requested");
  if (open) return open;
  const c: Consent = { id: uid("CON"), ...input, status: "requested", requestedAt: nowIso() };
  mutate((st) => ({
    consents: [c, ...st.consents],
    notifications: [notif(input.patientId, "Approval needed", `${clinicName(st.clinics, input.clinicId)} asked to see part of your record (${input.purpose}). Open Privacy & Permissions to decide.`), ...st.notifications],
    activity: [logActivity("requested", "consent", c.id, `${input.requestedBy} → ${clinicName(st.clinics, input.clinicId)}`), ...st.activity],
  }));
  return c;
}

export function respondConsent(id: string, approve: boolean, days = 30) {
  const c = getHospital().consents.find((x) => x.id === id);
  if (!c || c.status !== "requested") throw new BookingError("This request is no longer waiting for a decision.");
  const decidedAt = nowIso();
  const expiresAt = ymd(addDays(new Date(), days));
  mutate((st) => ({
    consents: st.consents.map((x) => (x.id === id ? { ...x, status: approve ? "active" as const : "declined" as const, decidedAt, ...(approve ? { expiresAt } : {}) } : x)),
    referrals: st.referrals.map((r) => (r.consentId === id ? { ...r, events: [...r.events, { status: "created" as const, at: decidedAt, by: "Patient", note: approve ? "Patient approved sharing the summary" : "Patient declined sharing" }] } : r)),
    notifications: [
      ...doctorsAt(st.clinics, st.referrals.find((r) => r.consentId === id)?.fromClinicId ?? "").map((d) => notif(d, approve ? "Patient approved sharing" : "Patient declined sharing", `${st.patients.find((p) => p.id === c.patientId)?.name ?? "Patient"} ${approve ? "approved" : "declined"} access for ${clinicName(st.clinics, c.clinicId)}.`)),
      ...st.notifications,
    ],
    careTasks: st.careTasks.map((t) => (t.kind === "referral" && t.referralId && t.referralId === c.referralId && t.patientId === c.patientId && t.owner === "Patient" ? { ...t, status: "done" as const } : t)),
    activity: [logActivity(approve ? "approved" : "declined", "consent", id, clinicName(st.clinics, c.clinicId)), ...st.activity],
  }));
}

export function revokeConsent(id: string) {
  const c = getHospital().consents.find((x) => x.id === id);
  if (!c || consentState(c) !== "active") throw new BookingError("Only an active permission can be withdrawn.");
  mutate((st) => ({
    consents: st.consents.map((x) => (x.id === id ? { ...x, status: "revoked" as const, decidedAt: nowIso() } : x)),
    activity: [logActivity("revoked", "consent", id, clinicName(st.clinics, c.clinicId)), ...st.activity],
  }));
}

export function setEmergencyQr(patientId: string, on: boolean) {
  mutate((st) => ({
    passportPrefs: st.passportPrefs.some((p) => p.patientId === patientId)
      ? st.passportPrefs.map((p) => (p.patientId === patientId ? { ...p, emergencyCardViaQr: on } : p))
      : [...st.passportPrefs, { patientId, emergencyCardViaQr: on }],
  }));
}

export const emergencyQrOn = (s: Pick<HospitalState, "passportPrefs">, patientId: string) => s.passportPrefs.find((p) => p.patientId === patientId)?.emergencyCardViaQr ?? true;

export function recordAccess(entry: Omit<AccessEntry, "id" | "at">) {
  mutate((st) => ({ accessLog: [{ id: uid("ACC"), at: nowIso(), ...entry }, ...st.accessLog] }));
}

/* ---------------- referrals ---------------- */

export const REFERRAL_LABEL: Record<ReferralStatus, string> = {
  sent: "Sent", accepted: "Accepted", rejected: "Declined", scheduled: "Appointment booked", consulted: "Consultation done", completed: "Completed",
};

export function createReferral(input: { patientId: string; toClinicId: string; toSpecialty: string; toSpecialist?: string; reason: string; urgency: Referral["urgency"]; summary: string }): Referral {
  const s = getHospital();
  const session = getSession();
  if (!session || session.role !== "doctor") throw new BookingError("Only a signed-in doctor can create a referral.");
  const from = clinicOfDoctor(s.clinics, session.userId);
  if (!from) throw new BookingError("Your doctor profile is not linked to a clinic in the network.");
  if (input.toClinicId === from.id) throw new BookingError("Choose a different clinic from your own.");
  if (!input.reason.trim()) throw new BookingError("Write the reason for the referral.");
  if (!input.summary.trim()) throw new BookingError("Write a short summary to share with the specialist.");
  const doctor = s.doctors.find((d) => d.id === session.userId);
  const doctorName = doctor?.name ?? "Referring doctor";

  const existing = activeConsent(s.consents, input.patientId, input.toClinicId, "history");
  const refId = `REF-${String(s.referrals.length + 1).padStart(3, "0")}`;
  const consent = existing ?? requestConsent({ patientId: input.patientId, clinicId: input.toClinicId, requestedBy: doctorName, scopes: ["history", "prescriptions", "labs"], purpose: `${input.toSpecialty} referral`, referralId: refId });

  const at = nowIso();
  const ref: Referral = {
    id: refId, patientId: input.patientId, fromClinicId: from.id, fromDoctorId: session.userId, toClinicId: input.toClinicId, toSpecialty: input.toSpecialty,
    ...(input.toSpecialist ? { toSpecialist: input.toSpecialist } : {}),
    reason: input.reason.trim(), urgency: input.urgency, status: "sent", consentId: consent.id, summary: input.summary.trim(), createdAt: at,
    events: [{ status: "created", at, by: doctorName, note: existing ? "Referral created; patient had already approved sharing" : "Referral created; waiting for the patient to approve sharing" }],
  };
  const task: CareTask = {
    id: uid("CT"), patientId: input.patientId, kind: "referral", title: `Referral to ${input.toSpecialty}`, detail: existing ? "Sent to the specialist clinic." : "Approve record sharing so the specialist can see your summary.",
    due: today(), status: existing ? "done" : "scheduled", owner: existing ? doctorName : "Patient", referralId: refId, createdAt: at,
  };
  mutate((st) => ({
    referrals: [ref, ...st.referrals],
    careTasks: [task, ...st.careTasks],
    notifications: [
      notif(input.patientId, "New referral", `${doctorName} referred you to ${clinicName(st.clinics, input.toClinicId)} (${input.toSpecialty}).`),
      ...doctorsAt(st.clinics, input.toClinicId).map((d) => notif(d, "Incoming referral", `${st.patients.find((p) => p.id === input.patientId)?.name ?? "A patient"} was referred to ${input.toSpecialty}.`)),
      ...st.notifications,
    ],
    activity: [logActivity("created", "referral", refId, `${from.name} → ${clinicName(st.clinics, input.toClinicId)}`), ...st.activity],
  }));
  // the consent created above for a brand-new request carries the referral id, so link it for the demo flow
  return ref;
}

function addEvent(r: Referral, status: ReferralStatus, by: string, note: string): Referral {
  return { ...r, status, events: [...r.events, { status, at: nowIso(), by, note }] };
}

function updateReferral(id: string, fn: (r: Referral) => Referral, extra: (st: HospitalState, r: Referral) => Partial<HospitalState> = () => ({}), what = "updated") {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r) throw new BookingError("Referral not found.");
  const next = fn(r);
  mutate((st) => ({
    referrals: st.referrals.map((x) => (x.id === id ? next : x)),
    activity: [logActivity(what, "referral", id, REFERRAL_LABEL[next.status]), ...st.activity],
    ...extra(st, next),
  }));
}

const myName = () => userLabel(getSession());

export function acceptReferral(id: string) {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r || r.status !== "sent") throw new BookingError("Only a new referral can be accepted.");
  updateReferral(id, (x) => addEvent(x, "accepted", myName(), "Accepted by the receiving clinic"), (st, n) => ({
    notifications: [notif(n.patientId, "Referral accepted", `${clinicName(st.clinics, n.toClinicId)} accepted your referral. They will book your appointment.`), ...st.notifications],
  }), "accepted");
}

export function rejectReferral(id: string, reason: string) {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r || (r.status !== "sent" && r.status !== "accepted")) throw new BookingError("This referral can no longer be declined.");
  if (!reason.trim()) throw new BookingError("Give a short reason so the patient can choose another specialist.");
  updateReferral(id, (x) => ({ ...addEvent(x, "rejected", myName(), reason.trim()), rejectReason: reason.trim() }), (st, n) => ({
    notifications: [notif(n.patientId, "Referral declined", `${clinicName(st.clinics, n.toClinicId)} could not take this referral: ${reason.trim()}`), ...notifyDoctor(st, n.fromDoctorId, "Referral declined", `${clinicName(st.clinics, n.toClinicId)}: ${reason.trim()}`), ...st.notifications],
    careTasks: [{ id: uid("CT"), patientId: n.patientId, kind: "referral" as const, title: "Choose another specialist", detail: "The first referral was declined.", due: today(), status: "scheduled" as const, owner: "Referring doctor", referralId: id, createdAt: nowIso() }, ...st.careTasks],
  }), "declined");
}

const notifyDoctor = (_st: HospitalState, doctorId: string, title: string, body: string) => [notif(doctorId, title, body)];

export function scheduleReferral(id: string, date: string) {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r || (r.status !== "accepted" && r.status !== "sent")) throw new BookingError("Accept the referral before booking the appointment.");
  if (!date || date < today()) throw new BookingError("Pick today or a later date.");
  updateReferral(id, (x) => ({ ...addEvent(x, "scheduled", myName(), `Appointment on ${date}`), appointmentDate: date }), (st, n) => ({
    careTasks: [{ id: uid("CT"), patientId: n.patientId, kind: "appointment" as const, title: `${n.toSpecialty} appointment`, detail: clinicName(st.clinics, n.toClinicId), due: date, status: "scheduled" as const, owner: clinicName(st.clinics, n.toClinicId), referralId: id, createdAt: nowIso() }, ...st.careTasks],
    notifications: [notif(n.patientId, "Appointment booked", `${clinicName(st.clinics, n.toClinicId)} · ${date}`), ...st.notifications],
  }), "scheduled");
}

export function recordConsultation(id: string, note: string, followUpDays: number) {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r || r.status !== "scheduled") throw new BookingError("Book the appointment first.");
  if (!note.trim()) throw new BookingError("Write a short outcome note for the referring doctor.");
  updateReferral(id, (x) => ({ ...addEvent(x, "consulted", myName(), "Consultation done"), outcomeNote: note.trim() }), (st, n) => ({
    careTasks: [
      ...(followUpDays > 0 ? [{ id: uid("CT"), patientId: n.patientId, kind: "follow-up" as const, title: `${n.toSpecialty} follow-up`, detail: "Set by the specialist after the consultation.", due: ymd(addDays(new Date(), followUpDays)), status: "scheduled" as const, owner: myName(), referralId: id, createdAt: nowIso() }] : []),
      ...st.careTasks.map((t) => (t.referralId === id && t.kind === "appointment" ? { ...t, status: "done" as const } : t)),
    ],
    notifications: [notif(n.patientId, "Consultation added to your history", `${clinicName(st.clinics, n.toClinicId)} added a note to your Care Passport.`), ...notifyDoctor(st, n.fromDoctorId, "Specialist note received", `${st.patients.find((p) => p.id === n.patientId)?.name ?? "Patient"}: consultation done.`), ...st.notifications],
  }), "consulted");
}

export function completeReferral(id: string) {
  const r = getHospital().referrals.find((x) => x.id === id);
  if (!r || r.status !== "consulted") throw new BookingError("Record the consultation first.");
  updateReferral(id, (x) => addEvent(x, "completed", myName(), "Summary returned to the referring clinic"), undefined, "completed");
}

/* ---------------- CareLoop ---------------- */

export function addCareTask(input: { patientId: string; kind: CareTaskKind; title: string; detail?: string; due: string; owner?: string }): CareTask {
  if (!input.title.trim()) throw new BookingError("Give the task a title.");
  if (!input.due) throw new BookingError("Pick a due date.");
  const t: CareTask = { id: uid("CT"), patientId: input.patientId, kind: input.kind, title: input.title.trim(), detail: input.detail?.trim() ?? "", due: input.due, status: "scheduled", owner: input.owner ?? myName(), createdAt: nowIso() };
  mutate((st) => ({
    careTasks: [t, ...st.careTasks],
    notifications: [notif(input.patientId, "New care reminder", `${t.title} · ${t.due}`), ...st.notifications],
    activity: [logActivity("scheduled", "careloop", t.id, t.title), ...st.activity],
  }));
  return t;
}

export function setCareTaskStatus(id: string, status: CareTask["status"]) {
  mutate((st) => ({ careTasks: st.careTasks.map((t) => (t.id === id ? { ...t, status } : t)), activity: [logActivity(status, "careloop", id, ""), ...st.activity] }));
}

export function taskIsOverdue(t: CareTask, day: string = today()) {
  return t.status === "scheduled" && t.due < day;
}

/* ---------------- Medicine Finder ---------------- */

export const STOCK_LABEL: Record<StockStatus, string> = { "in-stock": "In stock", low: "Low stock", out: "Out of stock" };
const FRESH_HOURS = 24;

export function hoursSince(iso: string, nowMs: number = Date.now()) {
  return Math.max(0, Math.round((nowMs - new Date(iso).getTime()) / 36e5));
}
export const isFresh = (l: Pick<StockListing, "updatedAt">, nowMs?: number) => hoursSince(l.updatedAt, nowMs) < FRESH_HOURS;

export function agoLabel(iso: string, nowMs?: number) {
  const h = hoursSince(iso, nowMs);
  if (h < 1) return "less than 1 hour ago";
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

export function submitMedRequest(input: { patientId: string; medicineId: string; pharmacyId: string | null; note: string }): MedRequest {
  const s = getHospital();
  if (!s.medicines.some((m) => m.id === input.medicineId)) throw new BookingError("Choose a medicine.");
  if (s.medRequests.some((r) => r.patientId === input.patientId && r.medicineId === input.medicineId && r.pharmacyId === input.pharmacyId && r.status === "open")) {
    throw new BookingError("You already have an open request for this medicine at this pharmacy.");
  }
  const r: MedRequest = { id: uid("MR"), ...input, note: input.note.trim(), status: "open", createdAt: nowIso() };
  const target = s.pharmacies.find((p) => p.id === input.pharmacyId);
  mutate((st) => ({
    medRequests: [r, ...st.medRequests],
    notifications: [...(target?.pharmacistId ? [notif(target.pharmacistId, "Medicine availability request", `A patient asked about ${st.medicines.find((m) => m.id === input.medicineId)?.name ?? "a medicine"}.`)] : []), ...st.notifications],
  }));
  return r;
}

export function answerMedRequest(id: string, answerStatus: StockStatus, response: string) {
  if (!response.trim()) throw new BookingError("Write a short answer for the patient.");
  const r = getHospital().medRequests.find((x) => x.id === id);
  if (!r || r.status !== "open") throw new BookingError("This request is already answered.");
  mutate((st) => ({
    medRequests: st.medRequests.map((x) => (x.id === id ? { ...x, status: "answered" as const, response: response.trim(), answeredAt: nowIso(), answerStatus } : x)),
    notifications: [notif(r.patientId, "Pharmacy replied", `${st.medicines.find((m) => m.id === r.medicineId)?.name ?? "Medicine"}: ${STOCK_LABEL[answerStatus]}.`), ...st.notifications],
  }));
}

export function updateStockListing(pharmacyId: string, medicineId: string, status: StockStatus) {
  const at = nowIso();
  mutate((st) => ({
    stockListings: st.stockListings.some((l) => l.pharmacyId === pharmacyId && l.medicineId === medicineId)
      ? st.stockListings.map((l) => (l.pharmacyId === pharmacyId && l.medicineId === medicineId ? { ...l, status, updatedAt: at } : l))
      : [...st.stockListings, { id: uid("STK"), pharmacyId, medicineId, status, updatedAt: at }],
    activity: [logActivity("updated", "stock", `${pharmacyId}/${medicineId}`, STOCK_LABEL[status]), ...st.activity],
  }));
}

/** Pharmacist confirms every line is still correct right now. */
export function verifyPharmacy(pharmacyId: string) {
  const at = nowIso();
  mutate((st) => ({
    stockListings: st.stockListings.map((l) => (l.pharmacyId === pharmacyId ? { ...l, updatedAt: at } : l)),
    activity: [logActivity("verified", "stock", pharmacyId, "All lines re-confirmed"), ...st.activity],
  }));
}

/** Staff nudge a patient. In the prototype this only creates an in-app notification; no SMS is sent. */
export function sendReminder(patientId: string, title: string, body: string) {
  mutate((st) => ({ notifications: [notif(patientId, title, body), ...st.notifications] }));
}
