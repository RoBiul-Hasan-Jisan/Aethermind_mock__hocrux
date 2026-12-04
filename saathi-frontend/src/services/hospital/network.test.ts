import { beforeEach, describe, expect, it } from "vitest";
import {
  acceptReferral, activeConsent, answerMedRequest, completeReferral, consentState, createReferral, isFresh, passportId, patientByPassport, recordConsultation,
  rejectReferral, requestConsent, respondConsent, revokeConsent, scheduleReferral, submitMedRequest, taskIsOverdue, updateStockListing,
} from "./network";
import { getHospital, resetHospitalData, setSession } from "./store";

const doctor = (id: string) => setSession({ role: "doctor", userId: id });

beforeEach(() => { resetHospitalData(); });

describe("Care Passport identity", () => {
  it("derives a stable passport id and finds the patient from it", () => {
    const p = getHospital().patients[0]!;
    expect(passportId(p.id)).toBe(passportId(p.id));
    expect(patientByPassport(getHospital().patients, passportId(p.id))?.id).toBe(p.id);
    expect(patientByPassport(getHospital().patients, `saathi://passport/${passportId(p.id)}`)?.id).toBe(p.id);
    expect(patientByPassport(getHospital().patients, "SCP-0000-ZZ")).toBeUndefined();
  });
});

describe("consent gates access", () => {
  it("shows nothing to a clinic with no permission", () => {
    expect(activeConsent(getHospital().consents, "PT-1002", "clinic-01", "history")).toBeUndefined();
  });
  it("opens after the patient approves and closes after they withdraw", () => {
    const c = requestConsent({ patientId: "PT-1002", clinicId: "clinic-01", requestedBy: "Dr. Test", scopes: ["history"], purpose: "test" });
    expect(activeConsent(getHospital().consents, "PT-1002", "clinic-01", "history")).toBeUndefined();
    respondConsent(c.id, true, 7);
    expect(activeConsent(getHospital().consents, "PT-1002", "clinic-01", "history")?.id).toBe(c.id);
    expect(activeConsent(getHospital().consents, "PT-1002", "clinic-01", "labs")).toBeUndefined(); // only the scopes asked for
    revokeConsent(c.id);
    expect(activeConsent(getHospital().consents, "PT-1002", "clinic-01", "history")).toBeUndefined();
  });
  it("treats an old permission as expired", () => {
    const c = getHospital().consents.find((x) => x.status === "active")!;
    expect(consentState(c, "2999-01-01")).toBe("expired");
  });
  it("cannot approve a request twice", () => {
    const c = requestConsent({ patientId: "PT-1004", clinicId: "clinic-01", requestedBy: "Dr. Test", scopes: ["history"], purpose: "test" });
    respondConsent(c.id, false);
    expect(() => respondConsent(c.id, true)).toThrow();
  });
});

describe("referral journey", () => {
  it("runs sent → accepted → scheduled → consulted → completed and creates a follow-up", () => {
    doctor("doc-01");
    const r = createReferral({ patientId: "PT-1004", toClinicId: "clinic-03", toSpecialty: "Neurology", reason: "Headache", urgency: "routine", summary: "Sample summary" });
    expect(r.status).toBe("sent");
    expect(getHospital().consents.some((c) => c.id === r.consentId && c.status === "requested")).toBe(true);
    respondConsent(r.consentId!, true);
    doctor("doc-04");
    acceptReferral(r.id);
    scheduleReferral(r.id, "2999-01-01");
    const before = getHospital().careTasks.length;
    recordConsultation(r.id, "Reviewed.", 14);
    expect(getHospital().careTasks.length).toBeGreaterThan(before);
    completeReferral(r.id);
    expect(getHospital().referrals.find((x) => x.id === r.id)?.status).toBe("completed");
  });
  it("blocks out-of-order steps and requires a decline reason", () => {
    doctor("doc-01");
    const r = createReferral({ patientId: "PT-1004", toClinicId: "clinic-03", toSpecialty: "Neurology", reason: "x", urgency: "routine", summary: "y" });
    expect(() => scheduleReferral(r.id, "2999-01-01")).not.toThrow(); // allowed straight from sent
    doctor("doc-04");
    expect(() => completeReferral(r.id)).toThrow();
    const r2 = (doctor("doc-01"), createReferral({ patientId: "PT-1002", toClinicId: "clinic-03", toSpecialty: "Neurology", reason: "x", urgency: "routine", summary: "y" }));
    doctor("doc-04");
    expect(() => rejectReferral(r2.id, "  ")).toThrow();
    rejectReferral(r2.id, "Full this week");
    expect(getHospital().referrals.find((x) => x.id === r2.id)?.status).toBe("rejected");
  });
  it("only a doctor of a linked clinic can refer, and not to their own clinic", () => {
    setSession({ role: "patient", userId: "PT-1001" });
    expect(() => createReferral({ patientId: "PT-1001", toClinicId: "clinic-03", toSpecialty: "Neurology", reason: "x", urgency: "routine", summary: "y" })).toThrow();
    doctor("doc-01");
    expect(() => createReferral({ patientId: "PT-1001", toClinicId: "clinic-01", toSpecialty: "Medicine", reason: "x", urgency: "routine", summary: "y" })).toThrow();
  });
});

describe("Medicine Finder honesty", () => {
  it("marks lines older than 24 hours as not fresh and refreshes them when the pharmacy updates", () => {
    const old = getHospital().stockListings.find((l) => !isFresh(l))!;
    expect(isFresh(old)).toBe(false);
    updateStockListing(old.pharmacyId, old.medicineId, "in-stock");
    const now = getHospital().stockListings.find((l) => l.pharmacyId === old.pharmacyId && l.medicineId === old.medicineId)!;
    expect(isFresh(now)).toBe(true);
  });
  it("lets a pharmacy answer an open request once", () => {
    const req = submitMedRequest({ patientId: "PT-1002", medicineId: "med-4", pharmacyId: "ph-net-02", note: "" });
    expect(() => submitMedRequest({ patientId: "PT-1002", medicineId: "med-4", pharmacyId: "ph-net-02", note: "" })).toThrow();
    answerMedRequest(req.id, "in-stock", "Yes, confirmed today.");
    expect(() => answerMedRequest(req.id, "out", "again")).toThrow();
  });
});

describe("CareLoop", () => {
  it("flags only scheduled tasks past their date as overdue", () => {
    const t = getHospital().careTasks.find((x) => x.id === "CT-011")!;
    expect(taskIsOverdue(t)).toBe(true);
    expect(taskIsOverdue({ ...t, status: "done" })).toBe(false);
  });
});
