import type { HNotification, Invoice, PayMethod, Payment } from "@/types/hospital";
import { BookingError } from "./errors";
import { getHospital, getSession, logActivity, mutate, userLabel } from "./store";

export const invoiceTotal = (i: Invoice) => i.lines.reduce((t, l) => t + l.amount, 0);
export const invoiceBalance = (i: Invoice) => (i.status === "void" ? 0 : Math.max(0, invoiceTotal(i) - i.paid));
const statusFor = (total: number, paid: number): Invoice["status"] => (paid <= 0 ? "unpaid" : paid >= total ? "paid" : "partial");
const nextNum = (ids: string[]) => ids.reduce((m, id) => Math.max(m, Number(id.split("-").pop()) || 0), 0) + 1;
const notif = (to: string, title: string, body: string): HNotification => ({ id: `ntf-${Math.random().toString(36).slice(2, 8)}`, to, title, body, read: false, at: new Date().toISOString() });

/** Can the current user take payments? Admin always; reception only with the billing permission. */
export function canTakePayments() {
  const s = getSession();
  if (!s) return false;
  if (s.role === "admin") return true;
  return s.role === "reception" && !!getHospital().receptionists.find((r) => r.id === s.userId)?.canManageBilling;
}

export const billingService = {
  /** Adds a charge to the appointment's invoice (creating it if needed). The key stops the same charge being added twice. */
  addLine(appointmentId: string, patientId: string, key: string, label: string, amount: number) {
    const s = getHospital();
    const inv = s.invoices.find((i) => i.appointmentId === appointmentId && i.status !== "void");
    if (inv) {
      if (inv.lines.some((l) => l.key === key)) return;
      const lines = [...inv.lines, { label, amount, key }];
      const total = lines.reduce((t, l) => t + l.amount, 0);
      mutate((st) => ({ invoices: st.invoices.map((i) => (i.id === inv.id ? { ...i, lines, status: statusFor(total, i.paid) } : i)) }));
      return;
    }
    const fresh: Invoice = {
      id: `INV-${new Date().getFullYear()}-${String(nextNum(s.invoices.map((i) => i.id))).padStart(3, "0")}`,
      patientId, appointmentId, lines: [{ label, amount, key }], paid: 0, status: "unpaid", createdAt: new Date().toISOString(),
    };
    mutate((st) => ({ invoices: [...st.invoices, fresh], activity: [logActivity("created", "Invoice", fresh.id, label), ...st.activity] }));
  },

  /** A rescheduled appointment keeps its invoice. Returns false if there was none. */
  moveInvoice(oldAppointmentId: string, newAppointmentId: string) {
    const inv = getHospital().invoices.find((i) => i.appointmentId === oldAppointmentId && i.status !== "void");
    if (!inv) return false;
    mutate((st) => ({ invoices: st.invoices.map((i) => (i.id === inv.id ? { ...i, appointmentId: newAppointmentId } : i)) }));
    return true;
  },

  /** Cancelled / no-show with nothing paid: void the bill (kept for history). */
  voidIfUnpaid(appointmentId: string) {
    const inv = getHospital().invoices.find((i) => i.appointmentId === appointmentId && i.status !== "void");
    if (!inv || inv.paid > 0) return;
    mutate((st) => ({
      invoices: st.invoices.map((i) => (i.id === inv.id ? { ...i, status: "void" as const } : i)),
      activity: [logActivity("voided", "Invoice", inv.id, "appointment cancelled"), ...st.activity],
    }));
  },

  /** Extra charge (positive) or discount (negative). The total can never drop below what is already paid. */
  addManualCharge(invoiceId: string, label: string, amount: number) {
    if (!canTakePayments()) throw new BookingError("You do not have permission to edit invoices.");
    const inv = getHospital().invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === "void") throw new BookingError("Invoice not available.");
    if (!label.trim()) throw new BookingError("Enter a description.");
    if (!Number.isFinite(amount) || amount === 0) throw new BookingError("Enter a non-zero amount.");
    const lines = [...inv.lines, { label: label.trim(), amount, key: `manual-${Math.random().toString(36).slice(2, 8)}` }];
    const total = lines.reduce((t, l) => t + l.amount, 0);
    if (total < inv.paid) throw new BookingError("The total cannot be lower than the amount already paid.");
    mutate((st) => ({
      invoices: st.invoices.map((i) => (i.id === invoiceId ? { ...i, lines, status: statusFor(total, i.paid) } : i)),
      activity: [logActivity(amount < 0 ? "added discount to" : "added charge to", "Invoice", invoiceId, `${label.trim()} (${amount})`), ...st.activity],
      notifications: [notif(inv.patientId, "Invoice updated", `${label.trim()}: ${amount} BDT on ${invoiceId}.`), ...st.notifications],
    }));
  },

  recordPayment(invoiceId: string, amount: number, method: PayMethod): Payment {
    if (!canTakePayments()) throw new BookingError("You do not have permission to record payments.");
    const s = getHospital();
    const inv = s.invoices.find((i) => i.id === invoiceId);
    if (!inv || inv.status === "void") throw new BookingError("Invoice not available.");
    const bal = invoiceBalance(inv);
    if (!(amount > 0)) throw new BookingError("Enter an amount above zero.");
    if (amount > bal) throw new BookingError(`Amount is more than the balance (${bal}).`);
    const pay: Payment = {
      id: `PAY-${String(nextNum(s.payments.map((p) => p.id))).padStart(3, "0")}`, invoiceId, patientId: inv.patientId,
      amount, method, at: new Date().toISOString(), by: userLabel(getSession()),
    };
    const paid = inv.paid + amount;
    mutate((st) => ({
      payments: [...st.payments, pay],
      invoices: st.invoices.map((i) => (i.id === invoiceId ? { ...i, paid, status: statusFor(invoiceTotal(i), paid) } : i)),
      activity: [logActivity("recorded payment", "Invoice", invoiceId, `${amount} via ${method}`), ...st.activity],
      notifications: [notif(inv.patientId, "Payment received", `${amount} BDT received for ${invoiceId}.`), ...st.notifications],
    }));
    return pay;
  },
};
