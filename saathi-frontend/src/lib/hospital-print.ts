/**
 * Printable documents (prescription, lab report, appointment slip, payment receipt).
 * Each builder returns a self-contained HTML page. printHtml() opens the browser print dialog
 * (choose "Save as PDF" there to get a file). All user text is HTML-escaped.
 */
import { invoiceBalance, invoiceTotal } from "@/services/hospital/billing";
import { resultVisible } from "@/services/hospital/clinical";
import { getHospital } from "@/services/hospital/store";

export interface PrintDoc { title: string; html: string }

const esc = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const date = (v: string) => new Date(v.length === 10 ? `${v}T00:00:00` : v).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const time12 = (t: string) => { const [h = "0", m = "00"] = t.split(":"); const hh = Number(h); return `${hh % 12 || 12}:${m} ${hh >= 12 ? "PM" : "AM"}`; };
const money = (n: number) => `৳${n.toLocaleString("en-US")}`;
const serial = (n: number | null) => (n === null ? "—" : String(n).padStart(2, "0"));

const CSS = `
*{box-sizing:border-box}body{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;color:#111;margin:0;padding:28px;font-size:13px;line-height:1.45}
.head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #0f766e;padding-bottom:10px;margin-bottom:14px}
.brand{font-size:20px;font-weight:700;color:#0f766e}.sub{color:#555;font-size:11px}
h1{font-size:15px;margin:0 0 8px;text-transform:uppercase;letter-spacing:.06em}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;margin-bottom:14px}.grid div span{color:#666}
table{width:100%;border-collapse:collapse;margin:8px 0 14px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f4;font-size:11px;text-transform:uppercase}
.box{border:1px solid #ccc;border-radius:6px;padding:8px 10px;margin-bottom:10px}.big{font-size:54px;font-weight:700;color:#0f766e;line-height:1}
.right{text-align:right}.sig{margin-top:48px;display:flex;justify-content:flex-end}.sig div{border-top:1px solid #111;padding-top:4px;min-width:200px;text-align:center}
.foot{margin-top:24px;border-top:1px dashed #aaa;padding-top:8px;color:#777;font-size:10px}
@media print{body{padding:0}}`;

const page = (title: string, heading: string, body: string): PrintDoc => ({
  title,
  html: `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>
<div class="head"><div><div class="brand">Saathi Hospital</div><div class="sub">Demo hospital management system</div></div><div class="sub right">${esc(heading)}<br>Printed ${date(new Date().toISOString())}</div></div>
${body}
<div class="foot">Demo document — sample data only. Not a real medical record. Medicine names are examples; treatment decisions are made by the doctor.</div></body></html>`,
});

const info = (rows: [string, unknown][]) => `<div class="grid">${rows.map(([k, v]) => `<div><span>${esc(k)}:</span> ${esc(v)}</div>`).join("")}</div>`;

function lookups() {
  const s = getHospital();
  return {
    s,
    patient: (id: string) => s.patients.find((p) => p.id === id),
    doctor: (id: string) => s.doctors.find((d) => d.id === id),
    dept: (id: string) => s.departments.find((d) => d.id === id)?.name ?? "",
  };
}

export function buildPrescriptionDoc(id: string): PrintDoc {
  const { s, patient, doctor, dept } = lookups();
  const rx = s.prescriptions.find((r) => r.id === id);
  if (!rx) throw new Error("Prescription not found.");
  if (rx.status === "draft") throw new Error("Finalize the prescription before printing it.");
  if (rx.status === "superseded") throw new Error("This prescription was replaced by a correction.");
  const p = patient(rx.patientId), d = doctor(rx.doctorId);
  const c = s.consultations.find((x) => x.id === rx.consultationId);
  const appt = s.appointments.find((a) => a.id === rx.appointmentId);
  const v = c?.vitals;
  return page(`Prescription ${rx.id}`, `Prescription ${rx.id}`, `
<h1>Prescription</h1>
${info([["Patient", p?.name], ["Patient ID", p?.id], ["Age / Sex", `${p?.age ?? ""} / ${p?.gender ?? ""}`], ["Date", date(rx.finalizedAt ?? rx.createdAt)],
  ["Doctor", d?.name], ["Qualification", d?.qualification], ["Department", appt ? dept(appt.departmentId) : ""], ["Allergies", p?.allergies || "None recorded"]])}
${v ? `<div class="box">BP ${esc(v.bp || "—")} · Temp ${esc(v.temperature || "—")} · Pulse ${esc(v.pulse || "—")} · SpO₂ ${esc(v.spo2 || "—")} · Weight ${esc(v.weight || "—")}</div>` : ""}
${c?.diagnosis ? `<div class="box"><b>Diagnosis:</b> ${esc(c.diagnosis)}</div>` : ""}
<table><thead><tr><th>#</th><th>Medicine</th><th>Strength</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead><tbody>
${rx.items.map((i, k) => `<tr><td>${k + 1}</td><td><b>${esc(i.medicine)}</b></td><td>${esc(i.strength)}</td><td>${esc(i.dosage)}</td><td>${esc(i.frequency)}</td><td>${esc(i.duration)}</td><td>${esc(i.instructions)}${i.notes ? `<br><i>${esc(i.notes)}</i>` : ""}</td></tr>`).join("")}
</tbody></table>
${c?.treatmentPlan ? `<div class="box"><b>Doctor's instructions:</b> ${esc(c.treatmentPlan)}</div>` : ""}
${c?.followUpDate ? `<div class="box"><b>Follow-up:</b> ${date(c.followUpDate)}</div>` : ""}
<div class="sig"><div>${esc(d?.name)}</div></div>`);
}

export function buildLabReportDoc(id: string): PrintDoc {
  const { s, patient, doctor } = lookups();
  const o = s.labOrders.find((x) => x.id === id);
  if (!o) throw new Error("Lab order not found.");
  if (!resultVisible(o.status)) throw new Error("The report is not available yet.");
  const t = s.labTests.find((x) => x.id === o.testId);
  const p = patient(o.patientId);
  return page(`Lab report ${o.id}`, `Lab report ${o.id}`, `
<h1>Laboratory report</h1>
${info([["Patient", p?.name], ["Patient ID", p?.id], ["Age / Sex", `${p?.age ?? ""} / ${p?.gender ?? ""}`], ["Ordered", date(o.orderedAt)],
  ["Test", t?.name], ["Category", t?.category], ["Ordered by", doctor(o.doctorId)?.name], ["Priority", o.priority]])}
<div class="box"><b>Result</b><br>${esc(o.resultText).replace(/\n/g, "<br>")}</div>
<div class="box"><b>Doctor's comment</b><br>${esc(o.doctorComment || "—")}</div>`);
}

export function buildSlipDoc(appointmentId: string): PrintDoc {
  const { s, patient, doctor, dept } = lookups();
  const a = s.appointments.find((x) => x.id === appointmentId);
  if (!a) throw new Error("Appointment not found.");
  if (a.serial === null) throw new Error("The slip is available once reception confirms the appointment.");
  const p = patient(a.patientId), d = doctor(a.doctorId);
  return page(`Appointment slip ${a.id}`, `Appointment slip ${a.id}`, `
<h1>Appointment slip</h1>
<div style="display:flex;gap:24px;align-items:center;margin-bottom:12px"><div style="text-align:center"><div class="big">${serial(a.serial)}</div><div class="sub">SERIAL NUMBER</div></div>
<div style="flex:1">${info([["Appointment ID", a.id], ["Status", a.status.replace("-", " ")], ["Date", date(a.date)], ["Time", time12(a.time)]])}</div></div>
${info([["Patient", p?.name], ["Patient ID", p?.id], ["Doctor", d?.name], ["Department", dept(a.departmentId)], ["Reason", a.reason], ["Consultation fee", money(d?.fee ?? 0)]])}
<div class="box">Please arrive 15 minutes early and show this slip at reception for check-in.</div>`);
}

/** Receipt when payments exist, otherwise an invoice. */
export function buildReceiptDoc(invoiceId: string): PrintDoc {
  const { s, patient } = lookups();
  const inv = s.invoices.find((i) => i.id === invoiceId);
  if (!inv) throw new Error("Invoice not found.");
  const pays = s.payments.filter((p) => p.invoiceId === inv.id);
  const p = patient(inv.patientId);
  const kind = pays.length ? "Payment receipt" : "Invoice";
  return page(`${kind} ${inv.id}`, `${kind} ${inv.id}`, `
<h1>${kind}</h1>
${info([["Patient", p?.name], ["Patient ID", p?.id], ["Invoice", inv.id], ["Date", date(inv.createdAt)], ["Status", inv.status]])}
<table><thead><tr><th>Description</th><th class="right">Amount</th></tr></thead><tbody>
${inv.lines.map((l) => `<tr><td>${esc(l.label)}</td><td class="right">${money(l.amount)}</td></tr>`).join("")}
<tr><td class="right"><b>Total</b></td><td class="right"><b>${money(invoiceTotal(inv))}</b></td></tr>
<tr><td class="right">Paid</td><td class="right">${money(inv.paid)}</td></tr>
<tr><td class="right"><b>Balance</b></td><td class="right"><b>${money(invoiceBalance(inv))}</b></td></tr></tbody></table>
${pays.length ? `<h1>Payments</h1><table><thead><tr><th>Date</th><th>Method</th><th>Received by</th><th class="right">Amount</th></tr></thead><tbody>${pays.map((x) => `<tr><td>${date(x.at)}</td><td>${esc(x.method)}</td><td>${esc(x.by)}</td><td class="right">${money(x.amount)}</td></tr>`).join("")}</tbody></table>` : ""}`);
}

/** Opens the browser print dialog for a built document (hidden iframe, no pop-up needed). */
export function printHtml(doc: PrintDoc) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(frame);
  const w = frame.contentWindow;
  if (!w) { frame.remove(); throw new Error("Could not open the print view."); }
  w.document.open();
  w.document.write(doc.html);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); setTimeout(() => frame.remove(), 1500); }, 150);
}

export const printPrescription = (id: string) => printHtml(buildPrescriptionDoc(id));
export const printLabReport = (id: string) => printHtml(buildLabReportDoc(id));
export const printSlip = (id: string) => printHtml(buildSlipDoc(id));
export const printReceipt = (id: string) => printHtml(buildReceiptDoc(id));
