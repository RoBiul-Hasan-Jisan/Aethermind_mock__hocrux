import { useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageContainer, PageHeader } from "@/components/common/page";
import { run, useNames } from "./appt-ui";
import { formatBDT } from "@/lib/format";
import { LAB_FLOW, LAB_LABEL, labService, nextLabStatus, pharmacyService } from "@/services/hospital/operations";
import { useHospital } from "@/services/hospital/store";
import type { LabOrder, Prescription } from "@/types/hospital";

const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");
const wrap = (children: ReactNode) => <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">{children}</div>;
const emptyRow = (cols: number, text: string) => <TableRow><TableCell colSpan={cols} className="py-10 text-center text-sm text-muted-foreground">{text}</TableCell></TableRow>;

/* ------------------------------------------------------------------ laboratory */
function UploadDialog({ order, onClose }: { order: LabOrder; onClose: () => void }) {
  const [text, setText] = useState("");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Upload report — {order.id}</DialogTitle><DialogDescription>The doctor and the patient are notified as soon as the report is uploaded.</DialogDescription></DialogHeader>
        <Textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter the result / findings (demo text)…" />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { run(() => labService.advance(order.id, text), "Report uploaded"); onClose(); }} disabled={!text.trim()}>Upload report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function LabManagementPage() {
  const n = useNames();
  const orders = useHospital((s) => s.labOrders);
  const tests = useHospital((s) => s.labTests);
  const [filter, setFilter] = useState<string>("all");
  const [upload, setUpload] = useState<LabOrder | null>(null);
  const counts = useMemo(() => Object.fromEntries(LAB_FLOW.map((s) => [s, orders.filter((o) => o.status === s).length])), [orders]);
  const list = useMemo(
    () => orders.filter((o) => filter === "all" || o.status === filter).sort((a, b) => b.orderedAt.localeCompare(a.orderedAt)),
    [orders, filter],
  );
  return (
    <PageContainer>
      <PageHeader title="Laboratory" subtitle="Ordered → Sample collected → Processing → Report uploaded → Verified → Delivered." />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>All ({orders.length})</Button>
        {LAB_FLOW.map((s) => <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} onClick={() => setFilter(s)}>{LAB_LABEL[s]} ({counts[s]})</Button>)}
      </div>
      {wrap(
        <Table>
          <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Patient</TableHead><TableHead>Test</TableHead><TableHead>Doctor</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Next step</TableHead></TableRow></TableHeader>
          <TableBody>
            {list.length === 0 && emptyRow(7, "No lab orders.")}
            {list.map((o) => {
              const next = nextLabStatus(o.status);
              return (
                <TableRow key={o.id}>
                  <TableCell className="font-mono text-xs">{o.id}<div className="text-[10px] text-muted-foreground">{day(o.orderedAt)}</div></TableCell>
                  <TableCell className="font-medium">{n.patient(o.patientId)}</TableCell>
                  <TableCell>{tests.find((t) => t.id === o.testId)?.name}<div className="text-xs text-muted-foreground">{o.reason}</div></TableCell>
                  <TableCell>{n.doctor(o.doctorId)}</TableCell>
                  <TableCell className={o.priority === "urgent" ? "font-medium text-danger capitalize" : "capitalize"}>{o.priority}</TableCell>
                  <TableCell>{LAB_LABEL[o.status]}</TableCell>
                  <TableCell className="text-right">
                    {next ? (
                      <Button size="sm" variant="outline" onClick={() => (next === "report-uploaded" ? setUpload(o) : run(() => labService.advance(o.id), `Marked ${LAB_LABEL[next].toLowerCase()}`))}>
                        {next === "report-uploaded" ? "Upload report" : `Mark ${LAB_LABEL[next].toLowerCase()}`}
                      </Button>
                    ) : <span className="text-xs text-muted-foreground">Complete</span>}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>,
      )}
      {upload && <UploadDialog order={upload} onClose={() => setUpload(null)} />}
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ pharmacy */
function DispenseDialog({ rx, onClose }: { rx: Prescription; onClose: () => void }) {
  const medicines = useHospital((s) => s.medicines);
  const match = (name: string) => medicines.find((m) => m.active && m.name.toLowerCase() === name.toLowerCase());
  const [qty, setQty] = useState<number[]>(() => rx.items.map((it) => { const m = match(it.medicine); return m && m.stock > 0 ? 1 : 0; }));
  const total = rx.items.reduce((t, it, i) => t + (match(it.medicine)?.price ?? 0) * (qty[i] ?? 0), 0);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader><DialogTitle>Dispense {rx.id}</DialogTitle><DialogDescription>Stock is reduced and the cost is added to the patient's invoice.</DialogDescription></DialogHeader>
        <div className="space-y-2">
          {rx.items.map((it, i) => {
            const m = match(it.medicine);
            return (
              <div key={i} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                <div>
                  <div className="font-medium">{it.medicine} {it.strength}</div>
                  <div className="text-xs text-muted-foreground">{it.dosage} · {it.frequency} · {it.duration}</div>
                  <div className={`text-xs ${!m || m.stock <= 0 ? "text-danger" : "text-muted-foreground"}`}>
                    {!m ? "Not in catalogue" : m.stock <= 0 ? "Out of stock" : `${m.stock} in stock · ${formatBDT(m.price ?? 0)} each`}
                  </div>
                </div>
                <Input type="number" min={0} className="h-8 w-20" disabled={!m || m.stock <= 0} value={qty[i] ?? 0}
                  onChange={(e) => setQty((p) => p.map((v, k) => (k === i ? Number(e.target.value) : v)))} aria-label={`Quantity of ${it.medicine}`} />
              </div>
            );
          })}
        </div>
        <div className="text-right text-sm">Total: <span className="font-semibold">{formatBDT(total)}</span></div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { try { pharmacyService.dispense(rx.id, qty); toast.success("Medicines dispensed"); onClose(); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not dispense"); } }}>Dispense</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PharmacyPage() {
  const n = useNames();
  const prescriptions = useHospital((s) => s.prescriptions);
  const medicines = useHospital((s) => s.medicines);
  const [rx, setRx] = useState<Prescription | null>(null);
  const [add, setAdd] = useState<Record<string, number>>({});
  const finals = useMemo(() => prescriptions.filter((r) => r.status === "final"), [prescriptions]);
  const pending = finals.filter((r) => r.dispenseStatus !== "dispensed");
  const done = finals.filter((r) => r.dispenseStatus === "dispensed");
  const low = medicines.filter((m) => m.active && m.stock <= m.lowStockAt);
  const stockOf = (name: string) => medicines.find((m) => m.active && m.name.toLowerCase() === name.toLowerCase());
  const itemsText = (r: Prescription) => r.items.map((i) => `${i.medicine} ${i.strength}`.trim()).join(", ");

  return (
    <PageContainer>
      <PageHeader title="Pharmacy" subtitle="Dispense finalized prescriptions and watch medicine stock." />
      {low.length > 0 && (
        <p className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning">
          <AlertTriangle className="size-4" /> Low stock: {low.map((m) => `${m.name} (${m.stock})`).join(", ")}
        </p>
      )}
      <Tabs defaultValue="todo">
        <TabsList><TabsTrigger value="todo">To dispense ({pending.length})</TabsTrigger><TabsTrigger value="done">Dispensed ({done.length})</TabsTrigger><TabsTrigger value="stock">Inventory</TabsTrigger></TabsList>
        <TabsContent value="todo" className="mt-4">
          {wrap(
            <Table>
              <TableHeader><TableRow><TableHead>Prescription</TableHead><TableHead>Patient</TableHead><TableHead>Medicines</TableHead><TableHead>Stock</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>
                {pending.length === 0 && emptyRow(5, "Nothing waiting to be dispensed.")}
                {pending.map((r) => {
                  const short = r.items.some((i) => { const m = stockOf(i.medicine); return !m || m.stock <= 0; });
                  return (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.id}<div className="text-[10px] text-muted-foreground">{n.doctor(r.doctorId)}</div></TableCell>
                      <TableCell className="font-medium">{n.patient(r.patientId)}</TableCell>
                      <TableCell className="max-w-[260px] text-xs">{itemsText(r)}</TableCell>
                      <TableCell className={`text-xs ${short ? "text-danger" : "text-success"}`}>{short ? "Some items unavailable" : "Available"}</TableCell>
                      <TableCell className="text-right"><Button size="sm" onClick={() => setRx(r)}>Dispense</Button></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>,
          )}
        </TabsContent>
        <TabsContent value="done" className="mt-4">
          {wrap(
            <Table>
              <TableHeader><TableRow><TableHead>Prescription</TableHead><TableHead>Patient</TableHead><TableHead>Medicines</TableHead><TableHead>Dispensed</TableHead></TableRow></TableHeader>
              <TableBody>
                {done.length === 0 && emptyRow(4, "No dispensed prescriptions yet.")}
                {done.map((r) => <TableRow key={r.id}><TableCell className="font-mono text-xs">{r.id}</TableCell><TableCell>{n.patient(r.patientId)}</TableCell><TableCell className="text-xs">{itemsText(r)}</TableCell><TableCell className="text-xs">{r.dispensedAt ? day(r.dispensedAt) : "—"}</TableCell></TableRow>)}
              </TableBody>
            </Table>,
          )}
        </TabsContent>
        <TabsContent value="stock" className="mt-4">
          {wrap(
            <Table>
              <TableHeader><TableRow><TableHead>Medicine</TableHead><TableHead>Form</TableHead><TableHead>Price</TableHead><TableHead>Stock</TableHead><TableHead className="text-right">Restock</TableHead></TableRow></TableHeader>
              <TableBody>
                {medicines.filter((m) => m.active).map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium">{m.name} <span className="text-xs font-normal text-muted-foreground">{m.strength}</span></TableCell>
                    <TableCell>{m.form}</TableCell><TableCell>{formatBDT(m.price ?? 0)}</TableCell>
                    <TableCell className={m.stock <= m.lowStockAt ? "font-semibold text-danger" : ""}>{m.stock}{m.stock <= m.lowStockAt && " · low"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Input type="number" min={1} className="h-8 w-20" placeholder="Qty" value={add[m.id] ?? ""} onChange={(e) => setAdd((p) => ({ ...p, [m.id]: Number(e.target.value) }))} />
                        <Button size="sm" variant="outline" onClick={() => { run(() => pharmacyService.restock(m.id, add[m.id] ?? 0), `${m.name} restocked`); setAdd((p) => ({ ...p, [m.id]: 0 })); }}>Add</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>,
          )}
        </TabsContent>
      </Tabs>
      {rx && <DispenseDialog rx={rx} onClose={() => setRx(null)} />}
    </PageContainer>
  );
}
