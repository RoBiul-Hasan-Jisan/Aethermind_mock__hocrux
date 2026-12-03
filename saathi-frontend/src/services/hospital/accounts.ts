/** Patient accounts: self sign-up, phone sign-in, and staff registration. (Demo: no passwords.) */
import type { HPatient } from "@/types/hospital";
import { BookingError } from "./errors";
import { requirePermission } from "./permissions";
import { crud, getHospital } from "./store";

export interface NewPatient { name: string; phone: string; age: number; gender: HPatient["gender"]; bloodGroup: string; email: string; address?: string }

const digits = (v: string) => v.replace(/\D/g, "");
/** Phones match on their last 10 digits, so +880 1800-000011 and 01800000011 are the same number. */
const tail = (v: string) => digits(v).slice(-10);

export function findPatientByPhone(phone: string): HPatient | undefined {
  const t = tail(phone);
  if (t.length < 7) return undefined;
  return getHospital().patients.find((p) => p.active && tail(p.phone) === t);
}

function create(input: NewPatient, label: string): HPatient {
  if (!input.name.trim()) throw new BookingError("Please enter the full name.");
  if (tail(input.phone).length < 7) throw new BookingError("Please enter a valid phone number.");
  if (findPatientByPhone(input.phone)) throw new BookingError("A patient with this phone number already exists.");
  const fields = {
    name: input.name.trim(), phone: input.phone.trim(), age: Number(input.age) || 0, gender: input.gender, bloodGroup: input.bloodGroup.trim(),
    email: input.email.trim(), address: input.address?.trim() ?? "", allergies: "", currentMedications: "", registeredAt: new Date().toISOString(),
  };
  const row = crud.create("patients", "Patient", fields, label);
  // In live mode the real record (with its server id) arrives a moment later; show the details meanwhile.
  return getHospital().patients.find((p) => p.id === row.id) ?? { ...fields, id: row.id, active: true };
}

/** Anyone can create their own patient account from the login page. */
export const selfRegisterPatient = (input: NewPatient) => create(input, `Self-registered: ${input.name.trim()}`);

/** Reception / admin registering a patient (reception needs the "register patients" switch). */
export function registerPatientByStaff(input: NewPatient) {
  requirePermission("canRegisterPatients", "register patients");
  return create(input, input.name.trim());
}
