/**
 * Shared hospital store. ONE state object used by all four roles.
 * Persisted to localStorage (same browser only — not real multi-user sync).
 */
import { useSyncExternalStore } from "react";
import type { LogEntry, Role, Session } from "@/types/hospital";
import { buildHospitalSeed } from "./seed";

export type HospitalState = ReturnType<typeof buildHospitalSeed>;
type Collection = keyof HospitalState;

const KEY = "saathi.hospital.v1";
const SESSION_KEY = "saathi.session.v1";
const isBrowser = typeof window !== "undefined";

let state: HospitalState = buildHospitalSeed();
let session: Session | null = null;
let hydrated = false;
const booting = false;
const bootPromise: Promise<void> = Promise.resolve();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function persist() {
  if (!isBrowser) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage full or blocked — demo keeps working in memory */
  }
}

/** Call once on the client (root layout effect). Safe to call repeatedly. */
export function hydrateHospital() {
  if (!isBrowser || hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...buildHospitalSeed(), ...JSON.parse(raw) };
    const s = localStorage.getItem(SESSION_KEY);
    if (s) session = JSON.parse(s) as Session;
  } catch {
    state = buildHospitalSeed();
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try {
      state = { ...buildHospitalSeed(), ...JSON.parse(e.newValue) };
      emit();
    } catch {
      /* ignore malformed storage event */
    }
  });
  emit();
}

/** Resolves immediately: the static prototype has nothing to restore from a server. */
export const whenHydrated = () => bootPromise;
export function useBooting(): boolean {
  return useSyncExternalStore(subscribe, () => booting, () => false);
}

export function resetHospitalData() {
  state = buildHospitalSeed();
  persist();
  emit();
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export function useHospital<T>(selector: (s: HospitalState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}
export function getHospital() {
  return state;
}

/* ---------------- session / role switcher ---------------- */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, () => session, () => null);
}
export function getSession() {
  return session;
}
export function setSession(next: Session | null) {
  session = next;
  persist();
  emit();
}
export function defaultUserFor(role: Role): string {
  switch (role) {
    case "admin": return "admin-1";
    case "reception": return state.receptionists[0]?.id ?? "rc-01";
    case "doctor": return state.doctors[0]?.id ?? "doc-01";
    case "patient": return state.patients[0]?.id ?? "PT-1001";
    case "lab": return state.labTechs[0]?.id ?? "lt-01";
    case "pharmacist": return state.pharmacists[0]?.id ?? "ph-01";
  }
}
export function userLabel(s: Session | null): string {
  if (!s) return "Guest";
  if (s.role === "admin") return "Admin";
  if (s.role === "reception") return `Reception · ${state.receptionists.find((r) => r.id === s.userId)?.name ?? "Staff"}`;
  if (s.role === "doctor") return state.doctors.find((d) => d.id === s.userId)?.name ?? "Doctor";
  if (s.role === "lab") return `Lab · ${state.labTechs.find((x) => x.id === s.userId)?.name ?? "Technician"}`;
  if (s.role === "pharmacist") return `Pharmacy · ${state.pharmacists.find((x) => x.id === s.userId)?.name ?? "Pharmacist"}`;
  return state.patients.find((p) => p.id === s.userId)?.name ?? "Patient";
}

/* ---------------- activity log ---------------- */
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export function logActivity(action: string, entity: string, entityId: string, detail: string): LogEntry {
  return { id: uid("log"), actor: userLabel(session), action, entity, entityId, detail, at: new Date().toISOString() };
}

/** Apply a change to shared state, then persist and notify every role's screen. */
export function mutate(fn: (s: HospitalState) => Partial<HospitalState>) {
  const patch = fn(state);
  state = { ...state, ...patch };
  persist();
  emit();
}

/* ---------------- generic CRUD (admin pages now, reused by later steps) ---------------- */
type Row = { id: string; active?: boolean };
const idPrefix: Partial<Record<Collection, string>> = {
  departments: "dep", doctors: "doc", patients: "PT", receptionists: "rc", labTechs: "lt", pharmacists: "ph", medicines: "med", labTests: "lab",
};

function write(col: Collection, rows: Row[], entry: LogEntry) {
  state = { ...state, [col]: rows, activity: [entry, ...state.activity] } as HospitalState;
  persist();
  emit();
}

export const crud = {
  create(col: Collection, entity: string, input: object, label: string): Row {
    const list = state[col] as unknown as Row[];
    const prefix = idPrefix[col] ?? col.slice(0, 3);
    const max = list.reduce((m, r) => Math.max(m, Number(r.id.replace(/\D/g, "")) || 0), prefix === "PT" ? 1000 : 0);
    const id = prefix === "PT" ? `PT-${max + 1}` : `${prefix}-${String(max + 1).padStart(2, "0")}`;
    const row = { ...input, id, active: true } as Row;
    write(col, [...list, row], logActivity("created", entity, id, label));
    return row;
  },
  update(col: Collection, entity: string, id: string, patch: object, label: string) {
    const list = state[col] as unknown as Row[];
    write(col, list.map((r) => (r.id === id ? { ...r, ...patch } : r)), logActivity("updated", entity, id, label));
  },
  /** Soft-delete: records are archived (active=false), never removed. */
  setActive(col: Collection, entity: string, id: string, active: boolean, label: string) {
    const list = state[col] as unknown as Row[];
    write(col, list.map((r) => (r.id === id ? { ...r, active } : r)), logActivity(active ? "activated" : "deactivated", entity, id, label));
  },
};
