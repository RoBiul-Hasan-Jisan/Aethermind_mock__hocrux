import type { Receptionist } from "@/types/hospital";
import { BookingError } from "./errors";
import { getHospital, getSession } from "./store";

/** Per-feature switches an admin can turn on or off for each receptionist. */
export type Permission = "canManageBilling" | "canUploadLabReports" | "canManagePharmacy" | "canRegisterPatients" | "canManageAppointments";

export const PERMISSIONS: { key: Permission; label: string }[] = [
  { key: "canManageAppointments", label: "Manage appointments (confirm, reschedule, check in)" },
  { key: "canRegisterPatients", label: "Register patients" },
  { key: "canManageBilling", label: "Take payments & edit invoices" },
  { key: "canUploadLabReports", label: "Lab handling & report upload" },
  { key: "canManagePharmacy", label: "Pharmacy dispensing & stock" },
];
/** Older saved data has no value for these: treat as allowed (billing was already an explicit switch). */
const DEFAULT_ON: Permission[] = ["canUploadLabReports", "canManagePharmacy", "canRegisterPatients", "canManageAppointments"];

export function receptionistCan(r: Receptionist | undefined, p: Permission): boolean {
  if (!r || !r.active) return false;
  const v = r[p];
  return v === undefined ? DEFAULT_ON.includes(p) : v;
}

/** Admin: always. Reception: per switch. Everyone else: no. */
export function can(p: Permission): boolean {
  const s = getSession();
  if (!s) return false;
  if (s.role === "admin") return true;
  if (s.role === "reception") return receptionistCan(getHospital().receptionists.find((r) => r.id === s.userId), p);
  return false;
}

export function requirePermission(p: Permission, what: string) {
  if (!can(p)) throw new BookingError(`You do not have permission to ${what}.`);
}

/** Staff who may change appointments. Doctors only where the caller allows it (follow-ups, queue). */
export function requireAppointmentManager(allowDoctor = false) {
  const s = getSession();
  if (s?.role === "doctor" && allowDoctor) return;
  if (!can("canManageAppointments")) throw new BookingError("You do not have permission to manage appointments.");
}

export function requireLabAccess() {
  const s = getSession();
  if (s?.role === "lab") return;
  requirePermission("canUploadLabReports", "work on lab orders");
}

export function requirePharmacyAccess() {
  const s = getSession();
  if (s?.role === "pharmacist") return;
  requirePermission("canManagePharmacy", "use the pharmacy");
}
