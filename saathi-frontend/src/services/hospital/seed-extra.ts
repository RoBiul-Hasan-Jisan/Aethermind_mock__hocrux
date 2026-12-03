/** DEMO DATA ONLY. Deterministic extra history (no Math.random) so a reset always gives the same, realistic hospital. */
import { format, subDays } from "date-fns";
import { timeForSerial, worksOn } from "@/lib/hospital-scheduling";
import type {
  Consultation, HAppointment, HDoctor, HPatient, Invoice, LabOrder, LabTest, Medicine, Payment, Prescription,
} from "@/types/hospital";

const ymd = (d: Date) => format(d, "yyyy-MM-dd");

const NEW_PATIENTS: [string, number, HPatient["gender"], string, string, string][] = [
  ["Nusrat Jahan Mim", 24, "Female", "A+", "", ""], ["Tanvir Ahmed", 37, "Male", "B+", "Dust", ""],
  ["Farhana Yesmin", 46, "Female", "O+", "", "Metformin (demo)"], ["Mahmudul Hasan", 58, "Male", "AB-", "Aspirin", "Amlodipine (demo)"],
  ["Shirin Akter", 31, "Female", "B-", "", ""], ["Arif Chowdhury", 67, "Male", "A-", "Sulfa drugs", "Vitamin D (demo)"],
];

const BY_DEPT: Record<string, { complaints: [string, string][]; meds: number[]; labs: string[] }> = {
  "dep-med": { complaints: [["Fever for 3 days", "Viral fever"], ["Abdominal pain", "Gastritis"], ["Cough and cold", "Upper respiratory infection"], ["Fatigue, thirst", "Type 2 diabetes — review"]], meds: [0, 3], labs: ["lab-1", "lab-2", "lab-4"] },
  "dep-card": { complaints: [["Palpitations", "Benign palpitations"], ["High blood pressure", "Hypertension"], ["Chest tightness", "Stable angina"]], meds: [2, 4], labs: ["lab-3", "lab-6"] },
  "dep-neuro": { complaints: [["Recurrent headache", "Migraine"], ["Dizziness", "Tension-type headache"]], meds: [0, 1], labs: ["lab-8"] },
  "dep-derm": { complaints: [["Itchy skin rash", "Eczema"], ["Skin patches", "Fungal infection"], ["Facial acne", "Acne vulgaris"]], meds: [5, 0], labs: ["lab-4"] },
  "dep-ortho": { complaints: [["Lower back pain", "Lower back strain"], ["Knee pain on walking", "Knee osteoarthritis"]], meds: [0, 1], labs: ["lab-5", "lab-9"] },
};
const METHODS = ["Cash", "bKash", "Card", "Nagad"] as const;

export function buildHistory(input: {
  doctors: HDoctor[]; basePatients: HPatient[]; medicines: Medicine[]; labTests: LabTest[]; baseAppointments: HAppointment[];
}) {
  let seed = 11;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]!;

  const patients: HPatient[] = NEW_PATIENTS.map(([name, age, gender, bloodGroup, allergies, currentMedications], k) => ({
    id: `PT-${1006 + k}`, name, age, gender, bloodGroup, allergies, currentMedications, phone: `+880 1800-1000${k}${k}`,
    email: `patient${6 + k}@saathi.demo`, address: "Chattogram, Bangladesh", active: true, registeredAt: subDays(new Date(), 4 + k * 5).toISOString(),
  }));
  const everyone = [...input.basePatients, ...patients];

  const used = new Map<string, Set<number>>();
  input.baseAppointments.forEach((a) => { if (a.serial !== null) { const k = `${a.doctorId}|${a.date}`; (used.get(k) ?? used.set(k, new Set()).get(k)!).add(a.serial); } });

  const appointments: HAppointment[] = [], consultations: Consultation[] = [], prescriptions: Prescription[] = [];
  const labOrders: LabOrder[] = [], invoices: Invoice[] = [], payments: Payment[] = [];
  let apt = 7, con = 3, rx = 3, lab = 3, inv = 5, pay = 3;
  const id = (p: string, n: number) => `${p}-${String(n).padStart(3, "0")}`;

  for (let i = 0; i < 32; i++) {
    const doc = input.doctors[i % input.doctors.length]!;
    const patient = everyone[(i * 7 + 3) % everyone.length]!;
    let back = 1 + ((i * 5 + 2) % 21);
    let day = subDays(new Date(), back);
    for (let guard = 0; guard < 21 && !worksOn(doc, ymd(day)); guard++) { back = (back % 21) + 1; day = subDays(new Date(), back); }
    const date = ymd(day);
    const key = `${doc.id}|${date}`;
    const taken = used.get(key) ?? used.set(key, new Set()).get(key)!;
    let serial = 1; while (taken.has(serial)) serial++;
    if (serial > doc.maxSerials) continue;
    taken.add(serial);

    const cfg = BY_DEPT[doc.departmentId]!;
    const [complaint, diagnosis] = pick(cfg.complaints);
    const at = new Date(`${date}T${timeForSerial(doc, serial)}:00`).toISOString();
    const recent = back <= 3;

    const aptId = id("APT-2026", apt++);
    appointments.push({ id: aptId, patientId: patient.id, doctorId: doc.id, departmentId: doc.departmentId, date, time: timeForSerial(doc, serial), serial,
      status: "completed", reason: complaint, walkIn: i % 9 === 0, createdAt: at, createdBy: `patient:${patient.id}` });

    const conId = id("CON", con++);
    const sys = 105 + Math.floor(rnd() * 50);
    consultations.push({ id: conId, appointmentId: aptId, patientId: patient.id, doctorId: doc.id, chiefComplaint: complaint, symptoms: `${1 + Math.floor(rnd() * 6)} days`,
      history: patient.currentMedications ? `On ${patient.currentMedications}` : "No significant history", examination: "Examined; findings consistent with diagnosis",
      vitals: { bp: `${sys}/${70 + Math.floor(rnd() * 25)}`, temperature: `${(97.6 + rnd() * 2.4).toFixed(1)}°F`, pulse: String(66 + Math.floor(rnd() * 28)), spo2: `${96 + Math.floor(rnd() * 4)}%`, weight: `${55 + Math.floor(rnd() * 30)} kg` },
      diagnosis, notes: "Advised rest, fluids and review if symptoms persist.", treatmentPlan: "Medication as prescribed; lifestyle advice given.",
      followUpDate: recent ? ymd(subDays(new Date(), back - 7)) : null, createdAt: at });

    const dispensed = back > 2;
    const rxId = id("RX", rx++);
    const meds = cfg.meds.slice(0, 1 + (i % 2)).map((m) => input.medicines[m]!);
    prescriptions.push({ id: rxId, consultationId: conId, appointmentId: aptId, patientId: patient.id, doctorId: doc.id, status: "final", createdAt: at, finalizedAt: at,
      items: meds.map((m) => ({ medicine: m.name, strength: m.strength, dosage: m.form === "Syrup" ? "10 ml" : m.form === "Cream" ? "Thin layer" : "1 tablet", frequency: pick(["Once daily", "Twice daily", "Three times daily"]), duration: pick(["5 days", "7 days", "14 days"]), instructions: pick(["After meals", "Before meals", "At bedtime"]), notes: "" })),
      dispenseStatus: dispensed ? "dispensed" : "pending", dispensedAt: dispensed ? at : undefined });

    const lines: Invoice["lines"] = [{ label: `Consultation — ${doc.name}`, amount: doc.fee, key: "consult" }];
    if (rnd() < 0.45) {
      const wanted = pick(cfg.labs);
      const t = input.labTests.find((x) => x.id === wanted)!;
      const labId = id("LAB", lab++);
      const done = back > 2;
      labOrders.push({ id: labId, appointmentId: aptId, patientId: patient.id, doctorId: doc.id, testId: t.id, reason: diagnosis, priority: rnd() < 0.2 ? "urgent" : "routine",
        status: done ? "delivered" : "processing", resultText: done ? `${t.name}: findings within expected limits for the clinical picture. (Demo data)` : "", doctorComment: done && rnd() < 0.5 ? "Reviewed — no change to plan." : "",
        orderedAt: at, resultAt: done ? subDays(day, -1).toISOString() : undefined });
      lines.push({ label: `Lab — ${t.name}`, amount: t.price, key: `lab:${labId}` });
    }
    if (dispensed) meds.forEach((m, k) => lines.push({ label: `${m.name} ${m.strength} × 1`, amount: m.price ?? 0, key: `rx:${rxId}:${k}` }));
    const total = lines.reduce((t, l) => t + l.amount, 0);
    const paid = rnd() < 0.85 ? total : Math.floor(total / 2);
    const invId = id("INV-2026", inv++);
    invoices.push({ id: invId, patientId: patient.id, appointmentId: aptId, lines, paid, status: paid >= total ? "paid" : "partial", createdAt: at });
    payments.push({ id: id("PAY", pay++), invoiceId: invId, patientId: patient.id, amount: paid, method: METHODS[i % METHODS.length]!, at, by: "Reception · Nusrat Sultana" });
  }
  return { patients, appointments, consultations, prescriptions, labOrders, invoices, payments };
}
