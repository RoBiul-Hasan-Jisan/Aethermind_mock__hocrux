import { useMemo, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Banknote, CircleDollarSign, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { run, useNames } from "./appt-ui";
import { printReceipt } from "@/lib/hospital-print";
import { formatBDT } from "@/lib/format";
import { billingService, canTakePayments, invoiceBalance, invoiceTotal } from "@/services/hospital/billing";
import { useHospital, useSession } from "@/services/hospital/store";
import type { Invoice, PayMethod } from "@/types/hospital";

const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");
const COLOR: Record<Invoice["status"], string> = {
  paid: "bg-success-soft text-success", partial: "bg-warning-soft text-warning", unpaid: "bg-danger-soft text-danger", void: "bg-neutral-soft text-neutral",
};
export const InvStatus = ({ status }: { status: Invoice["status"] }) => (
  <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${COLOR[status]}`}>{status}</span>
);

/** Lines, totals and payment history for one invoice. `canPay` shows the payment form. */
function InvoiceDialog({ invoiceId, canPay, onClose }: { invoiceId: string; canPay: boolean; onClose: () => void }) {
  const n = useNames();
  const inv = useHospital((s) => s.invoices.find((i) => i.id === invoiceId));
  const payments = useHospital((s) => s.payments);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<PayMethod>("Cash");
  const [chargeLabel, setChargeLabel] = useState("");
  const [chargeAmount, setChargeAmount] = useState("");
  if (!inv) return null;
  const bal = invoiceBalance(inv);
  const mine = payments.filter((p) => p.invoiceId === inv.id);
  const pay = () => {
    try { billingService.recordPayment(inv.id, Number(amount || bal), method); toast.success("Payment recorded"); setAmount(""); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not record payment"); }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{inv.id}</DialogTitle><DialogDescription>{n.patient(inv.patientId)} · {day(inv.createdAt)} · <InvStatus status={inv.status} /></DialogDescription></DialogHeader>
        <ul className="divide-y text-sm">
          {inv.lines.map((l, i) => <li key={i} className="flex justify-between py-2"><span>{l.label}</span><span className="tabular-nums">{formatBDT(l.amount)}</span></li>)}
        </ul>
        <div className="space-y-1 border-t pt-3 text-sm">
          <div className="flex justify-between"><span>Total</span><span className="tabular-nums">{formatBDT(invoiceTotal(inv))}</span></div>
          <div className="flex justify-between"><span>Paid</span><span className="tabular-nums">{formatBDT(inv.paid)}</span></div>
          <div className="flex justify-between font-semibold"><span>Balance</span><span className="tabular-nums">{formatBDT(bal)}</span></div>
        </div>
        {mine.length > 0 && (
          <div><h4 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Payments</h4>
            <ul className="space-y-1 text-xs">{mine.map((p) => <li key={p.id}>{day(p.at)} · {p.method} · {formatBDT(p.amount)} · {p.by}</li>)}</ul></div>
        )}
        <Button variant="outline" size="sm" onClick={() => run(() => printReceipt(inv.id))}>{mine.length ? "Print receipt" : "Print invoice"}</Button>
        {canPay && bal > 0 && (
          <div className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[1fr_120px_auto] sm:items-end">
            <div className="grid gap-1"><Label className="text-xs">Amount</Label><Input type="number" placeholder={String(bal)} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div className="grid gap-1"><Label className="text-xs">Method</Label>
              <Select value={method} onValueChange={(v) => setMethod(v as PayMethod)}><SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Cash", "Card", "bKash", "Nagad"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div>
            <Button onClick={pay}>Record</Button>
          </div>
        )}
        {canPay && inv.status !== "void" && (
          <div className="grid gap-2 rounded-lg border border-dashed p-3 sm:grid-cols-[1fr_110px_auto] sm:items-end">
            <div className="grid gap-1"><Label className="text-xs">Extra charge or discount</Label><Input placeholder="e.g. Dressing, Staff discount" value={chargeLabel} onChange={(e) => setChargeLabel(e.target.value)} /></div>
            <div className="grid gap-1"><Label className="text-xs">Amount (− = discount)</Label><Input type="number" value={chargeAmount} onChange={(e) => setChargeAmount(e.target.value)} /></div>
            <Button variant="outline" onClick={() => { try { billingService.addManualCharge(inv.id, chargeLabel, Number(chargeAmount)); toast.success("Invoice updated"); setChargeLabel(""); setChargeAmount(""); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not update invoice"); } }}>Add</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Admin (full), Reception (needs billing permission to take payments), Doctor (read-only, own patients' visits). */
export function BillingPage({ role }: { role: "admin" | "reception" | "doctor" }) {
  const session = useSession();
  const n = useNames();
  const invoices = useHospital((s) => s.invoices);
  const appts = useHospital((s) => s.appointments);
  const receptionists = useHospital((s) => s.receptionists);
  const [open, setOpen] = useState<string | null>(null);
  void receptionists; // re-render when billing permission changes
  const canPay = role !== "doctor" && canTakePayments();

  const list = useMemo(() => {
    const own = role === "doctor" ? new Set(appts.filter((a) => a.doctorId === session?.userId).map((a) => a.id)) : null;
    return invoices.filter((i) => !own || (i.appointmentId && own.has(i.appointmentId))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [invoices, appts, role, session?.userId]);
  const live = list.filter((i) => i.status !== "void");
  const billed = live.reduce((t, i) => t + invoiceTotal(i), 0);
  const collected = live.reduce((t, i) => t + i.paid, 0);

  const table = (rows: Invoice[]) => (
    <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
      <Table>
        <TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Patient</TableHead><TableHead>Total</TableHead><TableHead>Paid</TableHead><TableHead>Balance</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">No invoices.</TableCell></TableRow>}
          {rows.map((i) => (
            <TableRow key={i.id}>
              <TableCell className="font-mono text-xs">{i.id}<div className="text-[10px] text-muted-foreground">{day(i.createdAt)}</div></TableCell>
              <TableCell className="font-medium">{n.patient(i.patientId)}</TableCell>
              <TableCell className="tabular-nums">{formatBDT(invoiceTotal(i))}</TableCell>
              <TableCell className="tabular-nums">{formatBDT(i.paid)}</TableCell>
              <TableCell className="font-semibold tabular-nums">{formatBDT(invoiceBalance(i))}</TableCell>
              <TableCell><InvStatus status={i.status} /></TableCell>
              <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setOpen(i.id)}>{canPay && invoiceBalance(i) > 0 ? "Take payment" : "View"}</Button></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <PageContainer>
      <PageHeader title="Billing" subtitle={role === "doctor" ? "Invoices for your patients' visits (read-only)." : "Consultation, lab and medicine charges. Payments are tracked per invoice."} />
      {role === "reception" && !canPay && <p className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning">Your account can view invoices but cannot record payments. Ask an admin to enable billing access.</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatBDT(billed)} icon={Receipt} />
        <StatCard label="Collected" value={formatBDT(collected)} icon={Banknote} />
        <StatCard label="Outstanding" value={formatBDT(billed - collected)} icon={CircleDollarSign} />
      </div>
      <Tabs defaultValue="out">
        <TabsList><TabsTrigger value="out">Outstanding ({live.filter((i) => invoiceBalance(i) > 0).length})</TabsTrigger><TabsTrigger value="paid">Paid ({live.filter((i) => i.status === "paid").length})</TabsTrigger><TabsTrigger value="all">All ({list.length})</TabsTrigger></TabsList>
        <TabsContent value="out" className="mt-4">{table(live.filter((i) => invoiceBalance(i) > 0))}</TabsContent>
        <TabsContent value="paid" className="mt-4">{table(live.filter((i) => i.status === "paid"))}</TabsContent>
        <TabsContent value="all" className="mt-4">{table(list)}</TabsContent>
      </Tabs>
      {open && <InvoiceDialog invoiceId={open} canPay={canPay} onClose={() => setOpen(null)} />}
    </PageContainer>
  );
}

/** Patient: own invoices and payment history only. */
export function PatientBillsPage() {
  const session = useSession();
  const invoices = useHospital((s) => s.invoices);
  const payments = useHospital((s) => s.payments);
  const mine = useMemo(() => invoices.filter((i) => i.patientId === session?.userId && i.status !== "void").sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [invoices, session?.userId]);
  const owed = mine.reduce((t, i) => t + invoiceBalance(i), 0);
  return (
    <PageContainer>
      <PageHeader title="Bills & payments" subtitle="Consultation, lab and medicine charges." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatBDT(mine.reduce((t, i) => t + invoiceTotal(i), 0))} icon={Receipt} />
        <StatCard label="Paid" value={formatBDT(mine.reduce((t, i) => t + i.paid, 0))} icon={Banknote} />
        <StatCard label="Outstanding" value={formatBDT(owed)} icon={CircleDollarSign} />
      </div>
      {mine.length === 0 && <EmptyState icon={Receipt} title="No bills yet" description="Charges appear here after your appointment is confirmed." />}
      {mine.map((i) => (
        <Panel key={i.id} title={i.id} description={day(i.createdAt)} actions={<div className="flex items-center gap-2"><InvStatus status={i.status} /><Button size="sm" variant="outline" onClick={() => run(() => printReceipt(i.id))}>Print</Button></div>}>
          <ul className="divide-y text-sm">{i.lines.map((l, k) => <li key={k} className="flex justify-between py-1.5"><span>{l.label}</span><span className="tabular-nums">{formatBDT(l.amount)}</span></li>)}</ul>
          <div className="mt-2 flex justify-between border-t pt-2 text-sm font-semibold"><span>Balance</span><span className="tabular-nums">{formatBDT(invoiceBalance(i))}</span></div>
          {payments.filter((p) => p.invoiceId === i.id).map((p) => <div key={p.id} className="mt-1 text-xs text-muted-foreground">Paid {formatBDT(p.amount)} by {p.method} on {day(p.at)}</div>)}
        </Panel>
      ))}
    </PageContainer>
  );
}
