import { useMemo, useState } from "react";
import { CalendarPlus, Footprints, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageContainer, PageHeader } from "@/components/common/page";
import { ActiveBadge } from "@/components/common/badges";
import { AppointmentTable, BookDialog, QueueBoard, StaffActions, useNames } from "./appt-ui";
import { NoShowPanel } from "./ai-pages";
import { formatBDT, formatTime12 } from "@/lib/format";
import { seatsLeft, todayYmd, upcomingDates, fmtDate, worksOn } from "@/lib/hospital-scheduling";
import { registerPatientByStaff } from "@/services/hospital/accounts";
import { useHospital } from "@/services/hospital/store";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function RequestsPage() {
  const appts = useHospital((s) => s.appointments);
  const items = useMemo(
    () => appts.filter((a) => a.status === "pending" || (a.rescheduleRequestedDate && (a.status === "confirmed"))),
    [appts],
  );
  return (
    <PageContainer>
      <PageHeader title="Appointment requests" subtitle="Patient-submitted bookings and reschedule requests waiting for you." />
      <AppointmentTable items={items} actions={(a) => <StaffActions appt={a} />} empty="No pending requests. 🎉" />
    </PageContainer>
  );
}

/** Used by Reception (operational) and Admin (full control). */
export function AppointmentsPage({ role }: { role: "admin" | "reception" }) {
  const appts = useHospital((s) => s.appointments);
  const doctors = useHospital((s) => s.doctors);
  const [date, setDate] = useState("");
  const [doctor, setDoctor] = useState("all");
  const [status, setStatus] = useState("all");
  const [booking, setBooking] = useState(false);

  const items = useMemo(
    () => appts.filter((a) => (!date || a.date === date) && (doctor === "all" || a.doctorId === doctor) && (status === "all" || a.status === status)),
    [appts, date, doctor, status],
  );
  return (
    <PageContainer>
      <PageHeader
        title="Appointments"
        subtitle={role === "admin" ? "Confirm, reschedule, cancel and assign serials across the hospital." : "Calendar view of every booking."}
        actions={<Button className="gap-1.5" onClick={() => setBooking(true)}><CalendarPlus className="size-4" /> Book for patient</Button>}
      />
      <div className="flex flex-wrap gap-2">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9 w-44" aria-label="Filter by date" />
        <Select value={doctor} onValueChange={setDoctor}>
          <SelectTrigger className="h-9 w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All doctors</SelectItem>
            {doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-9 w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {["pending", "confirmed", "checked-in", "waiting", "in-consultation", "completed", "rejected", "cancelled", "rescheduled", "no-show"].map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {(date || doctor !== "all" || status !== "all") && (
          <Button variant="ghost" onClick={() => { setDate(""); setDoctor("all"); setStatus("all"); }}>Clear</Button>
        )}
      </div>
      <AppointmentTable items={items} actions={(a) => <StaffActions appt={a} />} />
      {booking && <BookDialog onClose={() => setBooking(false)} />}
    </PageContainer>
  );
}

export function RegisterPage() {
  const patients = useHospital((s) => s.patients);
  const [q, setQ] = useState("");
  const [registering, setRegistering] = useState(false);
  const [bookFor, setBookFor] = useState<{ id: string; walkIn: boolean } | null>(null);

  const found = useMemo(() => {
    const t = q.trim().toLowerCase();
    return patients.filter((p) => !t || `${p.id} ${p.name} ${p.phone}`.toLowerCase().includes(t));
  }, [patients, q]);

  return (
    <PageContainer>
      <PageHeader
        title="Patient registration"
        subtitle="Search by ID, phone or name. Register new patients, book on their behalf, or add walk-ins."
        actions={<Button className="gap-1.5" onClick={() => setRegistering(true)}><Plus className="size-4" /> Register patient</Button>}
      />
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patient ID, phone or name…" className="max-w-md" />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow><TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Phone</TableHead><TableHead>Age / Sex</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {found.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No patient matches. Register a new one.</TableCell></TableRow>}
            {found.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.id}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.phone}</TableCell>
                <TableCell>{p.age} · {p.gender}</TableCell>
                <TableCell><ActiveBadge active={p.active} /></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1.5">
                    <Button size="sm" variant="outline" className="gap-1" disabled={!p.active} onClick={() => setBookFor({ id: p.id, walkIn: false })}><CalendarPlus className="size-3.5" /> Book</Button>
                    <Button size="sm" variant="outline" className="gap-1" disabled={!p.active} onClick={() => setBookFor({ id: p.id, walkIn: true })}><Footprints className="size-3.5" /> Walk-in</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {registering && <RegisterDialog onClose={() => setRegistering(false)} />}
      {bookFor && <BookDialog fixedPatientId={bookFor.id} walkIn={bookFor.walkIn} onClose={() => setBookFor(null)} />}
    </PageContainer>
  );
}

function RegisterDialog({ onClose }: { onClose: () => void }) {
  const [v, setV] = useState({ name: "", phone: "", age: "30", gender: "Male", bloodGroup: "", address: "" });
  const set = (k: string, val: string) => setV((p) => ({ ...p, [k]: val }));
  const save = () => {
    try {
      const p = registerPatientByStaff({ name: v.name, phone: v.phone, age: Number(v.age) || 0, gender: v.gender as "Male" | "Female" | "Other", bloodGroup: v.bloodGroup, email: "", address: v.address });
      toast.success(`Registered ${p.name} · ${p.id}`);
      onClose();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not register");
    }
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Register new patient</DialogTitle><DialogDescription>A patient ID is generated automatically.</DialogDescription></DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5"><Label>Full name *</Label><Input value={v.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div className="grid gap-1.5"><Label>Phone *</Label><Input value={v.phone} onChange={(e) => set("phone", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5"><Label>Age</Label><Input type="number" value={v.age} onChange={(e) => set("age", e.target.value)} /></div>
            <div className="grid gap-1.5"><Label>Gender</Label>
              <Select value={v.gender} onValueChange={(g) => set("gender", g)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{["Male", "Female", "Other"].map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-1.5"><Label>Blood group</Label><Input value={v.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} placeholder="B+" /></div>
          <div className="grid gap-1.5"><Label>Address</Label><Input value={v.address} onChange={(e) => set("address", e.target.value)} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={save}>Register</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function QueuePage() {
  return (
    <PageContainer>
      <PageHeader title="OPD queue & check-in" subtitle={`Live queue for ${fmtDate(todayYmd())}. Check patients in, then call the next serial.`} />
      <QueueBoard reception />
      <NoShowPanel />
    </PageContainer>
  );
}

/** Used by Reception and Admin (read-only; edit schedules in Admin → Doctors). */
export function SchedulesPage({ role }: { role: "admin" | "reception" }) {
  const doctors = useHospital((s) => s.doctors);
  const appts = useHospital((s) => s.appointments);
  const n = useNames();
  const today = todayYmd();
  return (
    <PageContainer>
      <PageHeader title="Doctor schedules" subtitle={role === "admin" ? "Working days, hours and serial limits. Edit them from Doctors." : "Visiting days, hours and today's availability."} />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Doctor</TableHead><TableHead>Department</TableHead><TableHead>Days</TableHead><TableHead>Hours</TableHead><TableHead>Fee</TableHead><TableHead>Today</TableHead><TableHead>Next dates</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {doctors.filter((d) => d.active).map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell>{n.dept(d.departmentId)}</TableCell>
                <TableCell className="text-xs">{d.workingDays.map((x) => DAY[x]).join(", ")}</TableCell>
                <TableCell className="text-xs whitespace-nowrap">{formatTime12(d.startTime)} – {formatTime12(d.endTime)}</TableCell>
                <TableCell>{formatBDT(d.fee)}</TableCell>
                <TableCell className="text-xs">{worksOn(d, today) ? `${seatsLeft(d, appts, today)} / ${d.maxSerials} serials left` : "Off today"}</TableCell>
                <TableCell className="text-xs">{upcomingDates(d, 3).map((x) => x.slice(5)).join(" · ")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}
