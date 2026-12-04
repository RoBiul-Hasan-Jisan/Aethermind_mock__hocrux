/** Types for the Saathi connected-care network (Care Passport, Referrals, CareLoop, Medicine Finder). SAMPLE DATA ONLY. */

export interface Specialist {
  name: string;
  specialty: string;
  days: string;
}

export interface Clinic {
  id: string;
  name: string;
  kind: "clinic" | "specialist" | "diagnostic";
  area: string;
  address: string;
  phone: string;
  specialists: Specialist[];
  /** ids of doctors (HDoctor) who sign in to this prototype from this clinic */
  doctorIds: string[];
  plan: "community" | "specialist" | "multi-branch";
}

export type ConsentScope = "history" | "prescriptions" | "labs";
export type ConsentStatus = "requested" | "active" | "declined" | "revoked" | "expired";

export interface Consent {
  id: string;
  patientId: string;
  clinicId: string;
  requestedBy: string;
  scopes: ConsentScope[];
  purpose: string;
  status: ConsentStatus;
  requestedAt: string;
  decidedAt?: string | undefined;
  /** yyyy-MM-dd; set when the patient approves */
  expiresAt?: string | undefined;
  referralId?: string | undefined;
}

export interface AccessEntry {
  id: string;
  patientId: string;
  clinicId: string;
  actor: string;
  at: string;
  action: string;
  via: "QR scan" | "Patient consent" | "Emergency card";
}

export interface PassportPref {
  patientId: string;
  /** when on, staff who scan the QR can see the emergency card (name, age, blood group, allergies) */
  emergencyCardViaQr: boolean;
}

export type ReferralStatus = "sent" | "accepted" | "rejected" | "scheduled" | "consulted" | "completed";

export interface ReferralEvent {
  status: ReferralStatus | "created";
  at: string;
  by: string;
  note: string;
}

export interface Referral {
  id: string;
  patientId: string;
  fromClinicId: string;
  fromDoctorId: string;
  toClinicId: string;
  toSpecialty: string;
  toSpecialist?: string | undefined;
  reason: string;
  urgency: "routine" | "urgent";
  status: ReferralStatus;
  consentId: string | null;
  /** short clinical summary written by the referring doctor; only readable by the receiver once the patient consents */
  summary: string;
  createdAt: string;
  appointmentDate?: string | undefined;
  outcomeNote?: string | undefined;
  rejectReason?: string | undefined;
  events: ReferralEvent[];
}

export type CareTaskKind = "follow-up" | "medication" | "lab-report" | "referral" | "appointment";

export interface CareTask {
  id: string;
  patientId: string;
  kind: CareTaskKind;
  title: string;
  detail: string;
  /** yyyy-MM-dd */
  due: string;
  status: "scheduled" | "done" | "missed";
  owner: string;
  referralId?: string | undefined;
  createdAt: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  area: string;
  address: string;
  phone: string;
  hours: string;
  /** staff login in this prototype (pharmacist id), if any */
  pharmacistId?: string | undefined;
}

export type StockStatus = "in-stock" | "low" | "out";

export interface StockListing {
  id: string;
  pharmacyId: string;
  medicineId: string;
  status: StockStatus;
  /** ISO time the pharmacy last confirmed this line */
  updatedAt: string;
}

export interface MedRequest {
  id: string;
  patientId: string;
  medicineId: string;
  pharmacyId: string | null;
  note: string;
  status: "open" | "answered" | "closed";
  createdAt: string;
  response?: string | undefined;
  answeredAt?: string | undefined;
  answerStatus?: StockStatus | undefined;
}
