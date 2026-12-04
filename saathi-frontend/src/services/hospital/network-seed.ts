/** SAMPLE DATA ONLY. Fictional clinics, pharmacies and people. Nothing here is a real patient record or a real health statistic. */
import { addDays, format, subDays, subHours } from "date-fns";
import type {
  AccessEntry, CareTask, Clinic, Consent, MedRequest, PassportPref, Pharmacy, Referral, StockListing,
} from "@/types/network";

const ymd = (d: Date) => format(d, "yyyy-MM-dd");
const iso = (d: Date) => d.toISOString();
const now = () => new Date();

export const SAMPLE_CLINIC_ID = "clinic-01";

const clinics: Clinic[] = [
  { id: "clinic-01", name: "Saathi Community Clinic", kind: "clinic", area: "Pahartali", address: "Sample address, Pahartali, Chattogram", phone: "+880 1700-000101",
    specialists: [{ name: "Dr. Farzana Rahman", specialty: "Medicine", days: "Sat–Thu" }, { name: "Dr. Rafiq Chowdhury", specialty: "Dermatology", days: "Sat–Wed" }, { name: "Dr. Nusrat Jahan", specialty: "Orthopedics", days: "Sun, Mon, Wed, Thu" }],
    doctorIds: ["doc-01", "doc-05", "doc-06"], plan: "community" },
  { id: "clinic-02", name: "Port City Heart Centre", kind: "specialist", area: "Agrabad", address: "Sample address, Agrabad, Chattogram", phone: "+880 1700-000102",
    specialists: [{ name: "Dr. Sarah Ahmed", specialty: "Cardiology", days: "Every day (evening)" }, { name: "Dr. Imran Hossain", specialty: "Cardiology", days: "Sat, Mon, Wed" }],
    doctorIds: ["doc-02", "doc-03"], plan: "specialist" },
  { id: "clinic-03", name: "Chattogram Neuro & Spine Clinic", kind: "specialist", area: "Khulshi", address: "Sample address, Khulshi, Chattogram", phone: "+880 1700-000103",
    specialists: [{ name: "Dr. Tahmina Akter", specialty: "Neurology", days: "Sun, Tue, Thu" }],
    doctorIds: ["doc-04"], plan: "specialist" },
  { id: "clinic-04", name: "Halishahar Family Care", kind: "clinic", area: "Halishahar", address: "Sample address, Halishahar, Chattogram", phone: "+880 1700-000104",
    specialists: [{ name: "Sample GP A", specialty: "Medicine", days: "Sat–Thu" }, { name: "Sample Paediatrician B", specialty: "Paediatrics", days: "Sun, Tue, Thu" }],
    doctorIds: [], plan: "community" },
  { id: "clinic-05", name: "Patenga Diagnostic & Imaging", kind: "diagnostic", area: "Patenga", address: "Sample address, Patenga, Chattogram", phone: "+880 1700-000105",
    specialists: [{ name: "Sample Radiologist C", specialty: "Radiology", days: "Every day" }],
    doctorIds: [], plan: "specialist" },
  { id: "clinic-06", name: "Chawkbazar Skin & Allergy Centre", kind: "specialist", area: "Chawkbazar", address: "Sample address, Chawkbazar, Chattogram", phone: "+880 1700-000106",
    specialists: [{ name: "Sample Dermatologist D", specialty: "Dermatology", days: "Mon, Wed, Fri" }],
    doctorIds: [], plan: "specialist" },
  { id: "clinic-07", name: "Nasirabad Women & Child Clinic", kind: "clinic", area: "Nasirabad", address: "Sample address, Nasirabad, Chattogram", phone: "+880 1700-000107",
    specialists: [{ name: "Sample Gynaecologist E", specialty: "Gynaecology", days: "Sat, Mon, Wed" }],
    doctorIds: [], plan: "multi-branch" },
];

export function buildNetworkSeed() {
  const t = now();
  const prefs: PassportPref[] = ["PT-1001", "PT-1002", "PT-1003", "PT-1004", "PT-1005"].map((patientId) => ({ patientId, emergencyCardViaQr: true }));

  const consents: Consent[] = [
    { id: "CON-001", patientId: "PT-1003", clinicId: "clinic-02", requestedBy: "Dr. Farzana Rahman", scopes: ["history", "prescriptions", "labs"], purpose: "Cardiology referral", status: "active", requestedAt: iso(subDays(t, 21)), decidedAt: iso(subDays(t, 21)), expiresAt: ymd(addDays(t, 9)), referralId: "REF-001" },
    { id: "CON-002", patientId: "PT-1001", clinicId: "clinic-03", requestedBy: "Dr. Farzana Rahman", scopes: ["history", "prescriptions", "labs"], purpose: "Neurology referral", status: "requested", requestedAt: iso(subHours(t, 5)), referralId: "REF-002" },
    { id: "CON-003", patientId: "PT-1005", clinicId: "clinic-02", requestedBy: "Dr. Farzana Rahman", scopes: ["history", "prescriptions"], purpose: "Cardiology referral", status: "active", requestedAt: iso(subDays(t, 4)), decidedAt: iso(subDays(t, 4)), expiresAt: ymd(addDays(t, 26)), referralId: "REF-003" },
    { id: "CON-004", patientId: "PT-1004", clinicId: "clinic-06", requestedBy: "Dr. Rafiq Chowdhury", scopes: ["history"], purpose: "Dermatology referral", status: "active", requestedAt: iso(subDays(t, 8)), decidedAt: iso(subDays(t, 8)), expiresAt: ymd(addDays(t, 22)), referralId: "REF-004" },
    { id: "CON-005", patientId: "PT-1002", clinicId: "clinic-02", requestedBy: "Dr. Farzana Rahman", scopes: ["history", "labs"], purpose: "Cardiology referral (urgent)", status: "active", requestedAt: iso(subHours(t, 20)), decidedAt: iso(subHours(t, 19)), expiresAt: ymd(addDays(t, 30)), referralId: "REF-005" },
    { id: "CON-006", patientId: "PT-1001", clinicId: "clinic-01", requestedBy: "Saathi Community Clinic", scopes: ["history", "prescriptions", "labs"], purpose: "Ongoing care at your home clinic", status: "active", requestedAt: iso(subDays(t, 30)), decidedAt: iso(subDays(t, 30)), expiresAt: ymd(addDays(t, 150)) },
    { id: "CON-007", patientId: "PT-1003", clinicId: "clinic-04", requestedBy: "Sample GP A", scopes: ["history"], purpose: "Second opinion", status: "revoked", requestedAt: iso(subDays(t, 40)), decidedAt: iso(subDays(t, 33)), expiresAt: ymd(subDays(t, 10)) },
  ];

  const accessLog: AccessEntry[] = [
    { id: "ACC-001", patientId: "PT-1001", clinicId: "clinic-01", actor: "Dr. Farzana Rahman", at: iso(subDays(t, 2)), action: "Viewed history and prescriptions", via: "Patient consent" },
    { id: "ACC-002", patientId: "PT-1003", clinicId: "clinic-02", actor: "Dr. Sarah Ahmed", at: iso(subDays(t, 17)), action: "Viewed referral summary and lab reports", via: "Patient consent" },
    { id: "ACC-003", patientId: "PT-1001", clinicId: "clinic-01", actor: "Reception (Nusrat Sultana)", at: iso(subDays(t, 9)), action: "Scanned Care Passport QR at check-in", via: "QR scan" },
    { id: "ACC-004", patientId: "PT-1005", clinicId: "clinic-02", actor: "Dr. Sarah Ahmed", at: iso(subDays(t, 3)), action: "Viewed referral summary", via: "Patient consent" },
  ];

  const ev = (status: Referral["events"][number]["status"], daysAgo: number, by: string, note: string) => ({ status, at: iso(subDays(t, daysAgo)), by, note });
  const referrals: Referral[] = [
    { id: "REF-001", patientId: "PT-1003", fromClinicId: "clinic-01", fromDoctorId: "doc-01", toClinicId: "clinic-02", toSpecialty: "Cardiology", toSpecialist: "Dr. Sarah Ahmed",
      reason: "Persistently high blood pressure; needs specialist review.", urgency: "routine", status: "completed", consentId: "CON-001",
      summary: "52-year-old man with hypertension, on a sample antihypertensive. Recent readings above target. ECG and lipid profile attached.",
      createdAt: iso(subDays(t, 21)), appointmentDate: ymd(subDays(t, 14)),
      outcomeNote: "Specialist reviewed readings, advised lifestyle changes and a 3-month review. (Sample note.)",
      events: [ev("created", 21, "Dr. Farzana Rahman", "Referral created"), ev("accepted", 20, "Port City Heart Centre", "Accepted"), ev("scheduled", 20, "Port City Heart Centre", "Appointment booked"), ev("consulted", 14, "Dr. Sarah Ahmed", "Consultation done"), ev("completed", 13, "Port City Heart Centre", "Summary returned to home clinic")] },
    { id: "REF-002", patientId: "PT-1001", fromClinicId: "clinic-01", fromDoctorId: "doc-01", toClinicId: "clinic-03", toSpecialty: "Neurology", toSpecialist: "Dr. Tahmina Akter",
      reason: "Recurrent headaches for several weeks.", urgency: "routine", status: "sent", consentId: "CON-002",
      summary: "34-year-old man with recurrent headaches. Allergy: penicillin. No red-flag symptoms recorded at the first visit.",
      createdAt: iso(subHours(t, 5)), events: [ev("created", 0, "Dr. Farzana Rahman", "Referral created; waiting for the patient to approve sharing")] },
    { id: "REF-003", patientId: "PT-1005", fromClinicId: "clinic-01", fromDoctorId: "doc-01", toClinicId: "clinic-02", toSpecialty: "Cardiology", toSpecialist: "Dr. Imran Hossain",
      reason: "Chest tightness on exertion.", urgency: "urgent", status: "scheduled", consentId: "CON-003",
      summary: "63-year-old man, sulfa drug allergy. Exertional chest tightness for two weeks. ECG ordered.",
      createdAt: iso(subDays(t, 4)), appointmentDate: ymd(addDays(t, 2)),
      events: [ev("created", 4, "Dr. Farzana Rahman", "Referral created"), ev("accepted", 3, "Port City Heart Centre", "Accepted"), ev("scheduled", 3, "Port City Heart Centre", "Appointment booked")] },
    { id: "REF-004", patientId: "PT-1004", fromClinicId: "clinic-01", fromDoctorId: "doc-05", toClinicId: "clinic-06", toSpecialty: "Dermatology", 
      reason: "Skin condition not improving on first-line treatment.", urgency: "routine", status: "rejected", consentId: "CON-004",
      summary: "41-year-old woman with a persistent skin rash. First-line treatment tried.",
      createdAt: iso(subDays(t, 8)), rejectReason: "Not taking new patients this week. Please choose another specialist.",
      events: [ev("created", 8, "Dr. Rafiq Chowdhury", "Referral created"), ev("rejected", 7, "Chawkbazar Skin & Allergy Centre", "Not taking new patients this week")] },
    { id: "REF-005", patientId: "PT-1002", fromClinicId: "clinic-01", fromDoctorId: "doc-01", toClinicId: "clinic-02", toSpecialty: "Cardiology", toSpecialist: "Dr. Sarah Ahmed",
      reason: "Palpitations with dizziness.", urgency: "urgent", status: "sent", consentId: "CON-005",
      summary: "28-year-old woman with palpitations and dizziness for several days. ECG pending.",
      createdAt: iso(subHours(t, 20)), events: [ev("created", 1, "Dr. Farzana Rahman", "Referral created; patient approved sharing")] },
  ];

  const task = (id: string, patientId: string, kind: CareTask["kind"], title: string, detail: string, dueOffset: number, status: CareTask["status"], owner: string, referralId?: string): CareTask => ({
    id, patientId, kind, title, detail, due: ymd(addDays(t, dueOffset)), status, owner, referralId, createdAt: iso(subDays(t, 6)),
  });
  const careTasks: CareTask[] = [
    task("CT-001", "PT-1001", "follow-up", "Follow-up visit at home clinic", "Review after the first consultation.", 3, "scheduled", "Dr. Farzana Rahman"),
    task("CT-002", "PT-1001", "medication", "Sample medication reminder: Medicine A, morning", "Take as written on your prescription.", 0, "scheduled", "Saathi CareLoop"),
    task("CT-003", "PT-1001", "referral", "Approve record sharing for your neurology referral", "Waiting for your approval.", 1, "scheduled", "Patient", "REF-002"),
    task("CT-004", "PT-1002", "follow-up", "Follow-up after cardiology review", "Book once the specialist visit is done.", 5, "scheduled", "Dr. Farzana Rahman", "REF-005"),
    task("CT-005", "PT-1003", "follow-up", "Three-month cardiology review", "Booked by the specialist after the referral.", 76, "scheduled", "Dr. Sarah Ahmed", "REF-001"),
    task("CT-006", "PT-1003", "medication", "Sample medication reminder: Medicine C", "Take as written on your prescription.", 0, "done", "Saathi CareLoop"),
    task("CT-007", "PT-1004", "follow-up", "Skin follow-up", "Missed. Please rebook.", -6, "missed", "Dr. Rafiq Chowdhury"),
    task("CT-008", "PT-1005", "lab-report", "Collect ECG report", "Report not yet uploaded by the lab.", 1, "scheduled", "Lab desk"),
    task("CT-009", "PT-1005", "appointment", "Cardiology appointment", "Port City Heart Centre.", 2, "scheduled", "Port City Heart Centre", "REF-003"),
    task("CT-010", "PT-1004", "referral", "Choose another dermatology specialist", "The first referral was declined.", -2, "scheduled", "Dr. Rafiq Chowdhury", "REF-004"),
    task("CT-011", "PT-1003", "follow-up", "Blood pressure check", "Overdue by a few days.", -4, "scheduled", "Dr. Farzana Rahman"),
  ];

  const pharmacies: Pharmacy[] = [
    { id: "ph-net-01", name: "Saathi Partner Pharmacy (Pahartali)", area: "Pahartali", address: "Sample address, Pahartali", phone: "+880 1700-000201", hours: "9 AM – 10 PM", pharmacistId: "ph-01" },
    { id: "ph-net-02", name: "Agrabad Care Pharmacy", area: "Agrabad", address: "Sample address, Agrabad", phone: "+880 1700-000202", hours: "8 AM – 11 PM" },
    { id: "ph-net-03", name: "Khulshi Health Pharmacy", area: "Khulshi", address: "Sample address, Khulshi", phone: "+880 1700-000203", hours: "9 AM – 9 PM" },
    { id: "ph-net-04", name: "Halishahar Medicine Corner", area: "Halishahar", address: "Sample address, Halishahar", phone: "+880 1700-000204", hours: "10 AM – 10 PM" },
  ];

  // [pharmacy, medicine, status, hours since last confirmed]
  const rows: [string, string, StockListing["status"], number][] = [
    ["ph-net-01", "med-1", "in-stock", 2], ["ph-net-01", "med-2", "low", 2], ["ph-net-01", "med-3", "in-stock", 2], ["ph-net-01", "med-5", "low", 2],
    ["ph-net-02", "med-1", "out", 6], ["ph-net-02", "med-2", "in-stock", 6], ["ph-net-02", "med-3", "in-stock", 30], ["ph-net-02", "med-4", "in-stock", 6],
    ["ph-net-03", "med-1", "in-stock", 80], ["ph-net-03", "med-3", "low", 19], ["ph-net-03", "med-5", "in-stock", 19], ["ph-net-03", "med-6", "in-stock", 19],
    ["ph-net-04", "med-2", "out", 50], ["ph-net-04", "med-4", "in-stock", 4], ["ph-net-04", "med-6", "low", 4],
  ];
  const stock: StockListing[] = rows.map(([pharmacyId, medicineId, status, h], i) => ({ id: `STK-${String(i + 1).padStart(3, "0")}`, pharmacyId, medicineId, status, updatedAt: iso(subHours(t, h)) }));

  const medRequests: MedRequest[] = [
    { id: "MR-001", patientId: "PT-1001", medicineId: "med-2", pharmacyId: "ph-net-01", note: "Need it today if possible.", status: "open", createdAt: iso(subHours(t, 3)) },
    { id: "MR-002", patientId: "PT-1003", medicineId: "med-3", pharmacyId: "ph-net-02", note: "", status: "answered", createdAt: iso(subDays(t, 1)), response: "Confirmed in stock this morning. Please bring your prescription.", answeredAt: iso(subHours(t, 20)), answerStatus: "in-stock" },
  ];

  return { clinics, prefs, consents, accessLog, referrals, careTasks, pharmacies, stock, medRequests };
}
