import { useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Panel } from "@/components/common/page";
import { printSlip } from "@/lib/hospital-print";
import { formatTime12 } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fmtDate, freeSerials, queueFor, seatsLeft, timeForSerial, todayYmd, upcomingDates } from "@/lib/hospital-scheduling";
import { BookingError, STATUS_LABEL, appointmentService } from "@/services/hospital/appointments";
import { useHospital } from "@/services/hospital/store";
import type { ApptStatus, HAppointment } from "@/types/hospital";

const STYLE: Record<ApptStatus, string> = {
  pending: "bg-warning-soft text-warning",
  confirmed: "bg-success-soft text-success",
  "checked-in": "bg-info-soft text-info",
  waiting: "bg-info-soft text-info",
  "in-consultation": "bg-teal-soft text-teal-soft-foreground",
  completed: "bg-success-soft text-success",
  rejected: "bg-danger-soft text-danger",
  cancelled: "bg-danger-soft text-danger",
  rescheduled: "bg-neutral-soft text-neutral",
  "no-show": "bg-neutral-soft text-neutral",
};

export function ApptBadge({ status }: { status: ApptStatus }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", STYLE[status])}>
      <span className="size-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const errMsg = (e: unknown) => (e instanceof BookingError || e instanceof Error ? e.message : "Something went wrong");
/** Run a service call and toast success or the error. */
export function run(fn: () => void, ok?: string) {
  try {
    fn();
    if (ok) toast.success(ok);
  } catch (e) {
    toast.error(errMsg(e));
  }
}

export function useNames() {
  const patients = useHospital((s) => s.patients);
  const doctors = useHospital((s) => s.doctors);
  const departments = useHospital((s) => s.departments);
  return {
    patient: (id: string) => patients.find((p) => p.id === id)?.name ?? id,
    doctor: (id: string) => doctors.find((d) => d.id === id)?.name ?? id,
    dept: (id: string) => departments.find((d) => d.id === id)?.name ?? id,
  };
}

export const serialLabel = (n: number | null) => (n === null ? "—" : String(n).padStart(2, "0"));

/* ------------------------------------------------------------------ booking */
export function BookDialog({
  onClose, fixedPatientId, walkIn = false, presetDoctorId,
}: { onClose: () => void; fixedPatientId?: string; walkIn?: boolean; presetDoctorId?: string }) {
  const patients = useHospital((s) => s.patients);
  const doctors = useHospital((s) => s.doctors);
  const departments = useHospital((s) => s.departments);
  const appts = useHospital((s) => s.appointments);
  const preset = doctors.find((d) => d.id === presetDoctorId);

  const [patientId, setPatientId] = useState(fixedPatientId ?? "");
  const [dep, setDep] = useState(preset?.departmentId ?? "");
  const [docId, setDocId] = useState(presetDoctorId ?? "");
  const [pickedDate, setPickedDate] = useState("");
  const [reason, setReason] = useState("");

  const doc = doctors.find((d) => d.id === docId);
  const date = walkIn ? todayYmd() : pickedDate;
  const dates = doc && !walkIn ? upcomingDates(doc, 10) : [];

  const submit = () => {
    if (!patientId || !docId || !date || !reason.trim()) {
      toast.error("Please fill patient, doctor, date and reason.");
      return;
    }
    try {
      const a = appointmentService.book({ patientId, doctorId: docId, date, reason: reason.trim(), walkIn });
      toast.success(
        a.status === "pending" ? "Request submitted — waiting for reception to confirm"
          : a.status === "checked-in" ? `Walk-in registered · Serial ${serialLabel(a.serial)}`
          : `Booked · Serial ${serialLabel(a.serial)}`,
      );
      onClose();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{walkIn ? "Register walk-in" : "Book a serial"}</DialogTitle>
          <DialogDescription>
            {walkIn ? "The patient is checked in immediately with the next free serial today." : "Choose department, doctor and date, then submit."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          {!fixedPatientId && (
            <div className="grid gap-1.5">
              <Label>Patient</Label>
              <Select value={patientId} onValueChange={setPatientId}>
                <SelectTrigger><SelectValue placeholder="Select patient…" /></SelectTrigger>
                <SelectContent>
                  {patients.filter((p) => p.active).map((p) => <SelectItem key={p.id} value={p.id}>{p.name} · {p.id}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid gap-1.5">
            <Label>Department</Label>
            <Select value={dep} onValueChange={(v) => { setDep(v); setDocId(""); setPickedDate(""); }}>
              <SelectTrigger><SelectValue placeholder="Select department…" /></SelectTrigger>
              <SelectContent>
                {departments.filter((d) => d.active).map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>Doctor</Label>
            <Select value={docId} onValueChange={(v) => { setDocId(v); setPickedDate(""); }}>
              <SelectTrigger><SelectValue placeholder="Select doctor…" /></SelectTrigger>
              <SelectContent>
                {doctors.filter((d) => d.active && d.departmentId === dep).map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name} · {formatTime12(d.startTime)}–{formatTime12(d.endTime)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!walkIn && (
            <div className="grid gap-1.5">
              <Label>Date</Label>
              <Select value={pickedDate} onValueChange={setPickedDate} disabled={!doc}>
                <SelectTrigger><SelectValue placeholder="Select date…" /></SelectTrigger>
                <SelectContent>
                  {dates.map((d) => {
                    const left = doc ? seatsLeft(doc, appts, d) : 0;
                    return <SelectItem key={d} value={d} disabled={left === 0}>{fmtDate(d)} · {left} serials left</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </div>
          )}
          {walkIn && doc && <p className="text-sm text-muted-foreground">Today: {seatsLeft(doc, appts, date)} serials left.</p>}
          <div className="grid gap-1.5">
            <Label>Reason for visit</Label>
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. chest discomfort for 2 days" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit}>{walkIn ? "Register & check in" : "Submit booking"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ confirm / reschedule */
export function ConfirmDialog({ appt, onClose }: { appt: HAppointment; onClose: () => void }) {
  const doc = useHospital((s) => s.doctors.find((d) => d.id === appt.doctorId));
  const appts = useHospital((s) => s.appointments);
  const free = doc ? freeSerials(doc, appts, appt.date, appt.id) : [];
  const [serial, setSerial] = useState(String(free[0] ?? ""));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Confirm {appt.id}</DialogTitle>
          <DialogDescription>{fmtDate(appt.date)} · assign a serial number.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label>Serial</Label>
          <Select value={serial} onValueChange={setSerial}>
            <SelectTrigger><SelectValue placeholder="No serials free" /></SelectTrigger>
            <SelectContent>{free.map((n) => <SelectItem key={n} value={String(n)}>Serial {serialLabel(n)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => { run(() => appointmentService.confirm(appt.id, Number(serial)), "Appointment confirmed"); onClose(); }} disabled={!serial}>Confirm</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** mode "request" = patient asks; mode "apply" = staff reschedules. */
export function RescheduleDialog({ appt, mode, onClose }: { appt: HAppointment; mode: "request" | "apply"; onClose: () => void }) {
  const doc = useHospital((s) => s.doctors.find((d) => d.id === appt.doctorId));
  const appts = useHospital((s) => s.appointments);
  const [date, setDate] = useState(appt.rescheduleRequestedDate ?? "");
  const dates = doc ? upcomingDates(doc, 10) : [];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{mode === "request" ? "Request reschedule" : "Reschedule"} {appt.id}</DialogTitle>
          <DialogDescription>{mode === "request" ? "Reception will review your requested date." : "A new serial is assigned automatically."}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label>New date</Label>
          <Select value={date} onValueChange={setDate}>
            <SelectTrigger><SelectValue placeholder="Select date…" /></SelectTrigger>
            <SelectContent>
              {dates.map((d) => {
                const left = doc ? seatsLeft(doc, appts, d, appt.id) : 0;
                return <SelectItem key={d} value={d} disabled={left === 0}>{fmtDate(d)} · {left} left</SelectItem>;
              })}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!date}
            onClick={() => {
              run(() => (mode === "request" ? appointmentService.requestReschedule(appt.id, date) : void appointmentService.reschedule(appt.id, date)),
                mode === "request" ? "Reschedule requested" : "Appointment rescheduled");
              onClose();
            }}
          >{mode === "request" ? "Send request" : "Reschedule"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ChangeSerialDialog({ appt, onClose }: { appt: HAppointment; onClose: () => void }) {
  const doc = useHospital((s) => s.doctors.find((d) => d.id === appt.doctorId));
  const appts = useHospital((s) => s.appointments);
  const free = doc ? freeSerials(doc, appts, appt.date, appt.id).filter((x) => x !== appt.serial) : [];
  const [serial, setSerial] = useState(String(free[0] ?? ""));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Change serial — {appt.id}</DialogTitle>
          <DialogDescription>Currently serial {serialLabel(appt.serial)}. The appointment time follows the new serial and the patient is told.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label>New serial</Label>
          <Select value={serial} onValueChange={setSerial}>
            <SelectTrigger><SelectValue placeholder="No other serial is free" /></SelectTrigger>
            <SelectContent>{free.map((n) => <SelectItem key={n} value={String(n)}>Serial {serialLabel(n)}{doc ? ` · ${formatTime12(timeForSerial(doc, n))}` : ""}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!serial} onClick={() => { run(() => void appointmentService.changeSerial(appt.id, Number(serial)), "Serial changed"); onClose(); }}>Change serial</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ staff actions + table */
export function StaffActions({ appt }: { appt: HAppointment }) {
  const [dlg, setDlg] = useState<null | "confirm" | "reschedule" | "serial">(null);
  const today = appt.date === todayYmd();
  const items: { label: string; onSelect: () => void }[] = [];

  if (appt.rescheduleRequestedDate && (appt.status === "pending" || appt.status === "confirmed"))
    items.push({ label: `Approve reschedule → ${appt.rescheduleRequestedDate}`, onSelect: () => run(() => void appointmentService.reschedule(appt.id, appt.rescheduleRequestedDate!), "Appointment rescheduled") });
  if (appt.status === "pending") {
    items.push({ label: "Confirm & assign serial", onSelect: () => setDlg("confirm") });
    items.push({ label: "Reject", onSelect: () => run(() => appointmentService.reject(appt.id), "Request rejected") });
  }
  if (appt.status === "pending" || appt.status === "confirmed") {
    items.push({ label: "Reschedule", onSelect: () => setDlg("reschedule") });
    items.push({ label: "Cancel", onSelect: () => run(() => appointmentService.cancel(appt.id), "Appointment cancelled") });
  }
  if (appt.status === "confirmed" && today) {
    items.unshift({ label: "Check in", onSelect: () => run(() => appointmentService.checkIn(appt.id), "Patient checked in") });
    items.push({ label: "Mark no-show", onSelect: () => run(() => appointmentService.setStatus(appt.id, "no-show")) });
  }
  if (["confirmed", "checked-in", "waiting"].includes(appt.status)) items.push({ label: "Change serial", onSelect: () => setDlg("serial") });
  if (appt.status === "checked-in")
    items.push({ label: "Move to waiting", onSelect: () => run(() => appointmentService.setStatus(appt.id, "waiting")) });

  if (appt.serial !== null && ["confirmed", "checked-in", "waiting", "in-consultation", "completed"].includes(appt.status))
    items.push({ label: "Print slip", onSelect: () => run(() => printSlip(appt.id)) });
  if (items.length === 0) return <span className="text-xs text-muted-foreground">—</span>;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" variant="ghost" aria-label="Actions"><MoreHorizontal className="size-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {items.map((i) => <DropdownMenuItem key={i.label} onSelect={i.onSelect}>{i.label}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
      {dlg === "confirm" && <ConfirmDialog appt={appt} onClose={() => setDlg(null)} />}
      {dlg === "reschedule" && <RescheduleDialog appt={appt} mode="apply" onClose={() => setDlg(null)} />}
      {dlg === "serial" && <ChangeSerialDialog appt={appt} onClose={() => setDlg(null)} />}
    </>
  );
}

export function AppointmentTable({
  items, actions, empty = "No appointments found.",
}: { items: HAppointment[]; actions?: (a: HAppointment) => ReactNode; empty?: string }) {
  const n = useNames();
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date) || (a.serial ?? 999) - (b.serial ?? 999));
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead><TableHead>Patient</TableHead><TableHead>Doctor</TableHead>
            <TableHead>Date & time</TableHead><TableHead>Serial</TableHead><TableHead>Status</TableHead>
            {actions && <TableHead className="text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.length === 0 && (
            <TableRow><TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">{empty}</TableCell></TableRow>
          )}
          {sorted.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-mono text-xs">{a.id}{a.walkIn && <span className="ml-1 rounded bg-muted px-1 text-[10px]">walk-in</span>}</TableCell>
              <TableCell><div className="font-medium">{n.patient(a.patientId)}</div><div className="max-w-[200px] truncate text-xs text-muted-foreground">{a.reason}</div></TableCell>
              <TableCell><div>{n.doctor(a.doctorId)}</div><div className="text-xs text-muted-foreground">{n.dept(a.departmentId)}</div></TableCell>
              <TableCell className="text-xs whitespace-nowrap">{fmtDate(a.date)}<br />{formatTime12(a.time)}</TableCell>
              <TableCell className="font-semibold tabular-nums">{serialLabel(a.serial)}</TableCell>
              <TableCell>
                <ApptBadge status={a.status} />
                {a.rescheduleRequestedDate && <div className="mt-1 text-[11px] text-warning">Reschedule requested → {a.rescheduleRequestedDate}</div>}
              </TableCell>
              {actions && <TableCell className="text-right">{actions(a)}</TableCell>}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/* ------------------------------------------------------------------ live OPD queue */
function QueueRow({ serial, name, right }: { serial: number | null; name: string; right?: ReactNode }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2">
      <div className="flex items-center gap-3">
        <span className="grid size-8 place-items-center rounded-md bg-muted text-sm font-semibold tabular-nums">{serialLabel(serial)}</span>
        <span className="text-sm font-medium">{name}</span>
      </div>
      {right}
    </li>
  );
}

function DoctorQueueCard({ doctorId, reception, onOpenConsult }: { doctorId: string; reception: boolean; onOpenConsult?: ((appointmentId: string) => void) | undefined }) {
  const appts = useHospital((s) => s.appointments);
  const doc = useHospital((s) => s.doctors.find((d) => d.id === doctorId));
  const n = useNames();
  if (!doc) return null;
  const date = todayYmd();
  const q = queueFor(appts, doctorId, date);
  return (
    <Panel
      title={doc.name}
      description={`${n.dept(doc.departmentId)} · ${formatTime12(doc.startTime)}–${formatTime12(doc.endTime)}`}
      actions={<Button size="sm" disabled={!q.next} onClick={() => run(() => { const called = appointmentService.callNext(doctorId, date); onOpenConsult?.(called.id); }, "Next patient called")}>Call next</Button>}
    >
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-lg bg-teal-soft p-3"><div className="text-[11px] text-muted-foreground">Now serving</div><div className="text-2xl font-semibold tabular-nums">{serialLabel(q.current?.serial ?? null)}</div></div>
        <div className="rounded-lg bg-muted p-3"><div className="text-[11px] text-muted-foreground">Next</div><div className="text-2xl font-semibold tabular-nums">{serialLabel(q.next?.serial ?? null)}</div></div>
        <div className="rounded-lg bg-muted p-3"><div className="text-[11px] text-muted-foreground">Completed</div><div className="text-2xl font-semibold tabular-nums">{q.completed.length}</div></div>
      </div>

      {q.current && (
        <ul className="mt-4 divide-y rounded-lg border px-3">
          <QueueRow serial={q.current.serial} name={`${n.patient(q.current.patientId)} (in consultation)`}
            right={onOpenConsult ? <Button size="sm" onClick={() => onOpenConsult(q.current!.id)}>Open consultation</Button> : undefined} />
        </ul>
      )}

      <h4 className="mt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Waiting ({q.waiting.length})</h4>
      {q.waiting.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">Nobody is waiting.</p> : (
        <ul className="divide-y">
          {q.waiting.map((a) => (
            <QueueRow key={a.id} serial={a.serial} name={n.patient(a.patientId)}
              right={<div className="flex items-center gap-2"><ApptBadge status={a.status} />
                {a.status === "checked-in" && <Button size="sm" variant="ghost" onClick={() => run(() => appointmentService.setStatus(a.id, "waiting"))}>Waiting</Button>}</div>} />
          ))}
        </ul>
      )}

      {reception && (
        <>
          <h4 className="mt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Expected — not arrived ({q.arrivals.length})</h4>
          {q.arrivals.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">No confirmed patients left to arrive.</p> : (
            <ul className="divide-y">
              {q.arrivals.map((a) => (
                <QueueRow key={a.id} serial={a.serial} name={n.patient(a.patientId)}
                  right={<div className="flex gap-1">
                    <Button size="sm" onClick={() => run(() => appointmentService.checkIn(a.id), "Checked in")}>Check in</Button>
                    <Button size="sm" variant="ghost" onClick={() => run(() => appointmentService.setStatus(a.id, "no-show"))}>No show</Button></div>} />
              ))}
            </ul>
          )}
        </>
      )}
      {q.pending.length > 0 && <p className="mt-3 text-xs text-warning">{q.pending.length} pending request(s) today are not in the queue until confirmed.</p>}
    </Panel>
  );
}

export function QueueBoard({ doctorId, reception = false, onOpenConsult }: { doctorId?: string; reception?: boolean; onOpenConsult?: (appointmentId: string) => void }) {
  const doctors = useHospital((s) => s.doctors);
  const list = doctors.filter((d) => d.active && (!doctorId || d.id === doctorId));
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {list.map((d) => <DoctorQueueCard key={d.id} doctorId={d.id} reception={reception} onOpenConsult={onOpenConsult} />)}
    </div>
  );
}
