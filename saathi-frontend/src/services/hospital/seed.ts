/** DEMO DATA ONLY — sample records. Medicine names are demo data, not treatment advice. */
import { addDays, format, subDays } from "date-fns";
import { buildHistory } from "./seed-extra";
import { buildNetworkSeed } from "./network-seed";
import type {
  Consultation, Department, HAppointment, HDoctor, HNotification, HPatient, Invoice,
  LabOrder, LabTest, LogEntry, Medicine, Payment, Prescription, Receptionist, StaffUser,
} from "@/types/hospital";

const ymd = (d: Date) => format(d, "yyyy-MM-dd");
const today = () => ymd(new Date());

const departments: Department[] = [
  ["dep-med", "Medicine", "General medicine and internal care"],
  ["dep-card", "Cardiology", "Heart and blood-pressure care"],
  ["dep-neuro", "Neurology", "Brain, nerves and headache care"],
  ["dep-derm", "Dermatology", "Skin, hair and nails"],
  ["dep-ortho", "Orthopedics", "Bones, joints and muscles"],
].map(([id, name, description]) => ({ id: id!, name: name!, description: description!, active: true }));

const mkDoc = (
  id: string, name: string, departmentId: string, qualification: string, fee: number,
  workingDays: number[], startTime: string, endTime: string, maxSerials: number,
): HDoctor => ({
  id, name, departmentId, qualification, fee, workingDays, startTime, endTime, maxSerials, active: true,
  phone: "+880 1711-0001" + id.slice(-2), email: `${id}@saathi.demo`,
});

const doctors: HDoctor[] = [
  mkDoc("doc-01", "Dr. Farzana Rahman", "dep-med", "MBBS, FCPS (Medicine)", 600, [6, 0, 1, 2, 3, 4], "09:00", "13:00", 20),
  mkDoc("doc-02", "Dr. Sarah Ahmed", "dep-card", "MBBS, MD (Cardiology)", 1000, [0, 1, 2, 3, 4, 5, 6], "17:00", "21:00", 15),
  mkDoc("doc-03", "Dr. Imran Hossain", "dep-card", "MBBS, MRCP", 900, [6, 1, 3], "16:00", "20:00", 12),
  mkDoc("doc-04", "Dr. Tahmina Akter", "dep-neuro", "MBBS, MD (Neurology)", 1000, [0, 2, 4], "15:00", "19:00", 12),
  mkDoc("doc-05", "Dr. Rafiq Chowdhury", "dep-derm", "MBBS, DDV", 700, [6, 0, 1, 2, 3], "10:00", "14:00", 20),
  mkDoc("doc-06", "Dr. Nusrat Jahan", "dep-ortho", "MBBS, MS (Orthopedics)", 800, [0, 1, 3, 4], "16:00", "20:00", 15),
];

const mkPt = (n: number, name: string, age: number, gender: HPatient["gender"], blood: string, allergies = "", meds = ""): HPatient => ({
  id: `PT-${1000 + n}`, name, age, gender, bloodGroup: blood, allergies, currentMedications: meds,
  phone: `+880 1800-0000${n}${n}`, email: `patient${n}@saathi.demo`, address: "Chattogram, Bangladesh",
  active: true, registeredAt: new Date(Date.now() - n * 864e5 * 9).toISOString(),
});

const patients: HPatient[] = [
  mkPt(1, "Demo Patient", 34, "Male", "B+", "Penicillin", "Vitamin D (demo)"),
  mkPt(2, "Ayesha Siddika", 28, "Female", "O+"),
  mkPt(3, "Karim Uddin", 52, "Male", "A+", "", "Amlodipine (demo)"),
  mkPt(4, "Sumaiya Islam", 41, "Female", "AB+"),
  mkPt(5, "Rahim Mia", 63, "Male", "O-", "Sulfa drugs"),
];

const receptionists: Receptionist[] = [
  { id: "rc-01", name: "Nusrat Sultana", phone: "+880 1900-000001", email: "nusrat@saathi.demo", canManageBilling: true, canUploadLabReports: true, canManagePharmacy: true, canRegisterPatients: true, canManageAppointments: true, active: true },
  { id: "rc-02", name: "Jamal Hossain", phone: "+880 1900-000002", email: "jamal@saathi.demo", canManageBilling: false, canUploadLabReports: false, canManagePharmacy: true, canRegisterPatients: true, canManageAppointments: true, active: true },
];

const labTechs: StaffUser[] = [
  { id: "lt-01", name: "Rubel Hossain", phone: "+880 1900-100001", email: "rubel@saathi.demo", active: true },
  { id: "lt-02", name: "Mitu Barua", phone: "+880 1900-100002", email: "mitu@saathi.demo", active: true },
];
const pharmacists: StaffUser[] = [
  { id: "ph-01", name: "Sabina Yasmin", phone: "+880 1900-200001", email: "sabina@saathi.demo", active: true },
];

const BIO: Record<string, string> = {
  "doc-01": "General physician with a focus on preventive care and chronic disease follow-up.",
  "doc-02": "Consultant cardiologist. Special interest in hypertension and heart-rhythm problems.",
  "doc-05": "Dermatologist treating skin, hair and nail conditions for all ages.",
};
doctors.forEach((d) => { const b = BIO[d.id]; if (b) d.bio = b; });

const medicines: Medicine[] = [
  ["Medicine A", "500 mg", "Tablet", 200, 5], ["Medicine B", "250 mg", "Capsule", 8, 12],
  ["Medicine C", "5 mg", "Tablet", 120, 4], ["Medicine D", "100 ml", "Syrup", 40, 90],
  ["Medicine E", "10 mg", "Tablet", 5, 8], ["Medicine F", "1%", "Cream", 60, 150],
].map(([name, strength, form, stock, price], i) => ({
  id: `med-${i + 1}`, name: String(name), strength: String(strength), form: String(form),
  stock: Number(stock), lowStockAt: 10, price: Number(price), active: true,
}));

const labTests: LabTest[] = [
  ["Complete Blood Count (CBC)", "Blood", 500], ["Fasting Blood Sugar", "Blood", 200],
  ["Lipid Profile", "Blood", 900], ["Urine R/E", "Urine", 250], ["Chest X-ray", "X-ray", 600],
  ["ECG", "ECG", 400], ["Ultrasound (Whole Abdomen)", "Ultrasound", 1200],
  ["CT Brain", "CT", 5500], ["MRI Knee", "MRI", 8500],
].map(([name, category, price], i) => ({
  id: `lab-${i + 1}`, name: String(name), category: category as LabTest["category"], price: Number(price), active: true,
}));

const mkAppt = (n: number, p: string, d: string, dep: string, date: string, time: string,
  serial: number | null, status: HAppointment["status"], reason: string): HAppointment => ({
  id: `APT-2026-${String(n).padStart(3, "0")}`, patientId: p, doctorId: d, departmentId: dep, date, time,
  serial, status, reason, walkIn: false, createdAt: new Date().toISOString(), createdBy: `patient:${p}`,
});

const appointments: HAppointment[] = [
  mkAppt(1, "PT-1002", "doc-02", "dep-card", today(), "17:00", 1, "completed", "Chest discomfort"),
  mkAppt(2, "PT-1003", "doc-02", "dep-card", today(), "17:20", 2, "in-consultation", "BP follow-up"),
  mkAppt(3, "PT-1004", "doc-02", "dep-card", today(), "17:40", 3, "waiting", "Palpitations"),
  mkAppt(4, "PT-1005", "doc-01", "dep-med", today(), "09:20", 2, "confirmed", "Fever for 3 days"),
  mkAppt(5, "PT-1001", "doc-05", "dep-derm", ymd(addDays(new Date(), 1)), "10:00", null, "pending", "Skin rash"),
  mkAppt(6, "PT-1003", "doc-02", "dep-card", ymd(subDays(new Date(), 10)), "17:20", 2, "completed", "Chest tightness"),
];

const vit = (bp: string, temperature: string, pulse: string, spo2: string, weight: string) => ({ bp, temperature, pulse, spo2, weight });
const consultations: Consultation[] = [
  {
    id: "CON-001", appointmentId: "APT-2026-001", patientId: "PT-1002", doctorId: "doc-02",
    chiefComplaint: "Chest discomfort", symptoms: "Mild pressure on exertion, 3 days", history: "No previous cardiac history",
    examination: "Chest clear, heart sounds normal", vitals: vit("118/76", "98.4°F", "74", "99%", "58 kg"),
    diagnosis: "Atypical chest pain — rule out cardiac cause", notes: "Advised rest and ECG.", treatmentPlan: "Symptomatic care; review with ECG",
    followUpDate: ymd(addDays(new Date(), 7)), createdAt: new Date().toISOString(),
  },
  {
    id: "CON-002", appointmentId: "APT-2026-006", patientId: "PT-1003", doctorId: "doc-02",
    chiefComplaint: "Chest tightness", symptoms: "Tightness when climbing stairs, 2 weeks", history: "Hypertension, on regular medication",
    examination: "BP elevated, no murmurs", vitals: vit("150/95", "98.6°F", "82", "97%", "78 kg"),
    diagnosis: "Hypertension — uncontrolled", notes: "Lipid profile ordered. Diet advice given.", treatmentPlan: "Adjust therapy, lifestyle changes",
    followUpDate: ymd(subDays(new Date(), 3)), createdAt: subDays(new Date(), 10).toISOString(),
  },
];
const item = (medicine: string, strength: string, dosage: string, frequency: string, duration: string, instructions: string) =>
  ({ medicine, strength, dosage, frequency, duration, instructions, notes: "" });
const prescriptions: Prescription[] = [
  { id: "RX-001", consultationId: "CON-001", appointmentId: "APT-2026-001", patientId: "PT-1002", doctorId: "doc-02",
    items: [item("Medicine A", "500 mg", "1 tablet", "Twice daily", "5 days", "After meals")], status: "final",
    createdAt: new Date().toISOString(), finalizedAt: new Date().toISOString() },
  { id: "RX-002", consultationId: "CON-002", appointmentId: "APT-2026-006", patientId: "PT-1003", doctorId: "doc-02",
    items: [item("Medicine C", "5 mg", "1 tablet", "Once daily", "30 days", "Morning"), item("Medicine E", "10 mg", "1 tablet", "At night", "30 days", "Before sleep")],
    status: "final", createdAt: subDays(new Date(), 10).toISOString(), finalizedAt: subDays(new Date(), 10).toISOString() },
];
const labOrders: LabOrder[] = [
  { id: "LAB-001", appointmentId: "APT-2026-001", patientId: "PT-1002", doctorId: "doc-02", testId: "lab-6", reason: "Chest discomfort",
    priority: "urgent", status: "ordered", resultText: "", doctorComment: "", orderedAt: new Date().toISOString() },
  { id: "LAB-002", appointmentId: "APT-2026-006", patientId: "PT-1003", doctorId: "doc-02", testId: "lab-3", reason: "Hypertension work-up",
    priority: "routine", status: "delivered", resultText: "Total cholesterol 245 mg/dL (high). LDL 160 mg/dL. HDL 38 mg/dL. (Demo data)",
    doctorComment: "", orderedAt: subDays(new Date(), 10).toISOString(), resultAt: subDays(new Date(), 9).toISOString() },
];

const inv = (n: number, patientId: string, appointmentId: string, lines: Invoice["lines"], paid: number): Invoice => {
  const total = lines.reduce((t, l) => t + l.amount, 0);
  return { id: `INV-2026-${String(n).padStart(3, "0")}`, patientId, appointmentId, lines, paid,
    status: paid <= 0 ? "unpaid" : paid >= total ? "paid" : "partial", createdAt: new Date().toISOString() };
};
const invoices: Invoice[] = [
  inv(1, "PT-1002", "APT-2026-001", [{ label: "Consultation — Dr. Sarah Ahmed", amount: 1000, key: "consult" }, { label: "Lab — ECG", amount: 400, key: "lab:LAB-001" }], 1000),
  inv(2, "PT-1003", "APT-2026-006", [{ label: "Consultation — Dr. Sarah Ahmed", amount: 1000, key: "consult" }, { label: "Lab — Lipid Profile", amount: 900, key: "lab:LAB-002" }], 1900),
  inv(3, "PT-1003", "APT-2026-002", [{ label: "Consultation — Dr. Sarah Ahmed", amount: 1000, key: "consult" }], 0),
  inv(4, "PT-1005", "APT-2026-004", [{ label: "Consultation — Dr. Farzana Rahman", amount: 600, key: "consult" }], 0),
];
const payments: Payment[] = [
  { id: "PAY-001", invoiceId: "INV-2026-001", patientId: "PT-1002", amount: 1000, method: "Cash", at: new Date().toISOString(), by: "Reception · Nusrat Sultana" },
  { id: "PAY-002", invoiceId: "INV-2026-002", patientId: "PT-1003", amount: 1900, method: "bKash", at: subDays(new Date(), 10).toISOString(), by: "Reception · Nusrat Sultana" },
];

const notifications: HNotification[] = [
  { id: "ntf-1", to: "admin", title: "New booking request", body: "Demo Patient requested Dermatology.", read: false, at: new Date().toISOString() },
];

export function buildHospitalSeed() {
  const extra = buildHistory({ doctors, basePatients: patients, medicines, labTests, baseAppointments: appointments });
  const net = buildNetworkSeed();
  return {
    clinics: net.clinics, passportPrefs: net.prefs, consents: net.consents, accessLog: net.accessLog, referrals: net.referrals,
    careTasks: net.careTasks, pharmacies: net.pharmacies, stockListings: net.stock, medRequests: net.medRequests,
    departments, doctors, receptionists, labTechs, pharmacists, medicines, labTests, notifications,
    patients: [...patients, ...extra.patients],
    appointments: [...appointments, ...extra.appointments],
    consultations: [...consultations, ...extra.consultations],
    prescriptions: [...prescriptions, ...extra.prescriptions],
    labOrders: [...labOrders, ...extra.labOrders],
    invoices: [...invoices, ...extra.invoices],
    payments: [...payments, ...extra.payments],
    activity: [] as LogEntry[],
  };
}
