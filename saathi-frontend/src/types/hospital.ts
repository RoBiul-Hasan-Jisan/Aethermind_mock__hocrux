export type Role = "admin" | "reception" | "doctor" | "patient" | "lab" | "pharmacist";

export interface Department {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface HDoctor {
  id: string;
  name: string;
  departmentId: string;
  qualification: string;
  /** BMDC registration number for doctors */
  bmdcNumber?: string | undefined;
  /** short public profile text, editable by the doctor */
  bio?: string | undefined;
  phone: string;
  email: string;
  fee: number;
  /** 0 = Sunday … 6 = Saturday */
  workingDays: number[];
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  maxSerials: number; // appointment limit per day
  active: boolean;
}

export interface HPatient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  email: string;
  address: string;
  allergies: string;
  currentMedications: string;
  active: boolean;
  registeredAt: string; // ISO
}

export interface Receptionist {
  id: string;
  name: string;
  phone: string;
  email: string;
  canManageBilling: boolean;
  /** the switches below default to ON when missing (older saved data) */
  canUploadLabReports?: boolean | undefined;
  canManagePharmacy?: boolean | undefined;
  canRegisterPatients?: boolean | undefined;
  canManageAppointments?: boolean | undefined;
  active: boolean;
}

/** Lab technicians and pharmacists. */
export interface StaffUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  active: boolean;
}

export interface Medicine {
  id: string;
  name: string;
  strength: string;
  form: string; // Tablet, Syrup ...
  stock: number;
  lowStockAt: number;
  /** price per unit in BDT (demo) */
  price?: number | undefined;
  active: boolean;
}

export interface LabTest {
  id: string;
  name: string;
  category: "Blood" | "Urine" | "X-ray" | "ECG" | "Ultrasound" | "CT" | "MRI" | "Other";
  price: number;
  active: boolean;
}

/** Pending → Confirmed → Checked In → Waiting → In Consultation → Completed (+ Rejected, Cancelled, Rescheduled, No Show) */
export type ApptStatus =
  | "pending"
  | "confirmed"
  | "checked-in"
  | "waiting"
  | "in-consultation"
  | "completed"
  | "rejected"
  | "cancelled"
  | "rescheduled"
  | "no-show";

export interface HAppointment {
  id: string; // APT-2026-008
  patientId: string;
  doctorId: string;
  departmentId: string;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm
  serial: number | null; // assigned on confirmation
  status: ApptStatus;
  reason: string;
  walkIn: boolean;
  createdAt: string;
  createdBy: string; // "patient:PT-1001" | "reception:RC-1" ...
  rescheduledFrom?: string | undefined;
  rescheduleRequestedDate?: string | undefined;
}

/* ---- Types below are used in Steps 3–5; defined now so the store never changes shape ---- */

export interface Vitals {
  bp: string;
  temperature: string;
  pulse: string;
  spo2: string;
  weight: string;
}

export interface Consultation {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  chiefComplaint: string;
  symptoms: string;
  history: string;
  examination: string;
  vitals: Vitals;
  diagnosis: string;
  notes: string;
  treatmentPlan: string;
  followUpDate: string | null;
  createdAt: string;
}

export interface PrescriptionItem {
  medicine: string;
  strength: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  notes: string;
}

export interface Prescription {
  id: string;
  consultationId: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  items: PrescriptionItem[];
  status: "draft" | "final" | "superseded";
  createdAt: string;
  finalizedAt?: string | undefined;
  /** pharmacy: undefined/"pending" until dispensed */
  dispenseStatus?: "pending" | "dispensed" | undefined;
  dispensedAt?: string | undefined;
  /** set when this prescription is a tracked correction of an earlier final one */
  amendsId?: string | undefined;
}

export type LabStatus = "ordered" | "sample-collected" | "processing" | "report-uploaded" | "verified" | "delivered";

export interface LabOrder {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  testId: string;
  reason: string;
  priority: "routine" | "urgent";
  status: LabStatus;
  resultText: string;
  doctorComment: string;
  orderedAt: string;
  resultAt?: string | undefined;
}

export interface Invoice {
  id: string;
  patientId: string;
  appointmentId: string | null;
  lines: { label: string; amount: number; key?: string | undefined }[];
  paid: number;
  status: "unpaid" | "partial" | "paid" | "void";
  createdAt: string;
}

export type PayMethod = "Cash" | "Card" | "bKash" | "Nagad";

export interface Payment {
  id: string;
  invoiceId: string;
  patientId: string;
  amount: number;
  method: PayMethod;
  at: string;
  by: string;
}

export interface HNotification {
  id: string;
  /** "all" | role | specific user id */
  to: string;
  title: string;
  body: string;
  read: boolean;
  at: string;
}

export interface LogEntry {
  id: string;
  actor: string; // "Admin", "Reception · Nusrat", ...
  action: string; // "created", "confirmed" ...
  entity: string; // "Doctor", "Appointment" ...
  entityId: string;
  detail: string;
  at: string;
}

export interface Session {
  role: Role;
  userId: string;
}
