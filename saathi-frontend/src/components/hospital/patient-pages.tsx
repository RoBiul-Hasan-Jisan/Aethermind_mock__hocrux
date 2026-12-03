import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CalendarX, Clock, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader, Panel } from "@/components/common/page";
import { ApptBadge, BookDialog, RescheduleDialog, run, serialLabel, useNames } from "./appt-ui";
import { printSlip } from "@/lib/hospital-print";
import { formatBDT, formatTime12 } from "@/lib/format";
import { fmtDate, queueFor, seatsLeft, todayYmd, upcomingDates } from "@/lib/hospital-scheduling";
import { appointmentService } from "@/services/hospital/appointments";
import { useHospital, useSession } from "@/services/hospital/store";
import type { HAppointment } from "@/types/hospital";
import { cn } from "@/lib/utils";

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function FindDoctorsPage() {
  const session = useSession();
  const doctors = useHospital((s) => s.doctors);
  const departments = useHospital((s) => s.departments);
  const appts = useHospital((s) => s.appointments);
  const [dep, setDep] = useState("all");
  const [book, setBook] = useState<string | null>(null);
  const list = doctors.filter((d) => d.active && (dep === "all" || d.departmentId === dep));

  return (
    <PageContainer>
      <PageHeader title="Find doctors" subtitle="Browse departments, see visiting schedules and book a serial." />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={dep === "all" ? "default" : "outline"} onClick={() => setDep("all")}>All</Button>
        {departments.filter((d) => d.active).map((d) => (
          <Button key={d.id} size="sm" variant={dep === d.id ? "default" : "outline"} onClick={() => setDep(d.id)}>{d.name}</Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((d) => {
          const dates = upcomingDates(d, 3);
          return (
            <Panel key={d.id}>
              <div className="flex items-start gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-teal-soft text-teal-soft-foreground"><Stethoscope className="size-5" /></span>
                <div>
                  <div className="font-semibold">{d.name}</div>
                  <div className="text-xs text-muted-foreground">{d.qualification}</div>
                  <div className="text-xs text-muted-foreground">{departments.find((x) => x.id === d.departmentId)?.name}</div>
                </div>
              </div>
              {d.bio && <p className="mt-3 text-xs text-muted-foreground">{d.bio}</p>}
              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Days</dt><dd>{d.workingDays.map((x) => DAY[x]).join(", ")}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Hours</dt><dd>{formatTime12(d.startTime)} – {formatTime12(d.endTime)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Fee</dt><dd>{formatBDT(d.fee)}</dd></div>
              </dl>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                {dates.map((x) => <div key={x}>{fmtDate(x)} — {seatsLeft(d, appts, x)} serials left</div>)}
              </div>
              <Button className="mt-4 w-full" disabled={!session} onClick={() => setBook(d.id)}>Book a serial</Button>
            </Panel>
          );
        })}
      </div>
      {book && session && <BookDialog fixedPatientId={session.userId} presetDoctorId={book} onClose={() => setBook(null)} />}
    </PageContainer>
  );
}

function AppointmentCard({ a }: { a: HAppointment }) {
  const n = useNames();
  const appts = useHospital((s) => s.appointments);
  const [resched, setResched] = useState(false);
  const live = a.status === "pending" || a.status === "confirmed";
  const inQueue = a.date === todayYmd() && (a.status === "confirmed" || a.status === "checked-in" || a.status === "waiting");
  const q = inQueue ? queueFor(appts, a.doctorId, a.date) : null;
  const ahead = q ? q.waiting.filter((w) => (w.serial ?? 0) < (a.serial ?? 0)).length : 0;

  return (
    <Panel className={cn(!live && a.status !== "in-consultation" && "opacity-80")}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold">{n.dept(a.departmentId)} Appointment</h3>
          <div className="mt-1"><ApptBadge status={a.status} /></div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold tabular-nums">{serialLabel(a.serial)}</div>
          <div className="text-[10px] tracking-wide text-muted-foreground">SERIAL NUMBER</div>
        </div>
      </div>
      <dl className="mt-4 grid gap-1 text-sm sm:grid-cols-2">
        <div><dt className="inline text-muted-foreground">Doctor: </dt><dd className="inline">{n.doctor(a.doctorId)}</dd></div>
        <div><dt className="inline text-muted-foreground">Date: </dt><dd className="inline">{fmtDate(a.date)}</dd></div>
        <div><dt className="inline text-muted-foreground">Time: </dt><dd className="inline">{a.serial ? formatTime12(a.time) : "Assigned on confirmation"}</dd></div>
        <div><dt className="inline text-muted-foreground">Appointment ID: </dt><dd className="inline font-mono text-xs">{a.id}</dd></div>
        <div className="sm:col-span-2"><dt className="inline text-muted-foreground">Reason: </dt><dd className="inline">{a.reason}</dd></div>
      </dl>
      {a.status === "pending" && <p className="mt-3 text-xs text-warning">Waiting for reception to confirm your serial.</p>}
      {a.rescheduleRequestedDate && live && <p className="mt-3 text-xs text-warning">Reschedule requested for {fmtDate(a.rescheduleRequestedDate)} — awaiting reception.</p>}
      {q && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2 text-sm">
          <Clock className="size-4" />
          {a.status === "confirmed"
            ? "Please check in at reception when you arrive."
            : `Now serving ${serialLabel(q.current?.serial ?? null)} · ${ahead} patient(s) ahead of you`}
        </p>
      )}
      {a.status === "in-consultation" && <p className="mt-3 rounded-lg bg-teal-soft px-3 py-2 text-sm">You are with the doctor now.</p>}
      {a.serial !== null && ["confirmed", "checked-in", "waiting", "in-consultation", "completed"].includes(a.status) && (
        <Button size="sm" variant="ghost" className="mt-3" onClick={() => run(() => printSlip(a.id))}>Print appointment slip</Button>
      )}
      {live && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setResched(true)}>Request reschedule</Button>
          <Button size="sm" variant="outline" onClick={() => run(() => appointmentService.cancel(a.id), "Appointment cancelled")}>Cancel</Button>
        </div>
      )}
      {resched && <RescheduleDialog appt={a} mode="request" onClose={() => setResched(false)} />}
    </Panel>
  );
}

export function MyAppointmentsPage() {
  const session = useSession();
  const all = useHospital((s) => s.appointments);
  const mine = useMemo(() => all.filter((a) => a.patientId === session?.userId), [all, session?.userId]);
  const current = mine.filter((a) => ["pending", "confirmed", "checked-in", "waiting", "in-consultation"].includes(a.status));
  const past = mine.filter((a) => !current.includes(a));
  const [booking, setBooking] = useState(false);
  return (
    <PageContainer>
      <PageHeader title="My appointments" subtitle="Track your bookings, serial numbers and queue position."
        actions={<Button onClick={() => setBooking(true)}>Book new</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        {current.length === 0 && (
          <div className="lg:col-span-2"><EmptyState icon={CalendarX} title="No upcoming appointments" description="Find a doctor and book a serial." action={<Button asChild><Link to={"/patient/doctors" as never}>Find doctors</Link></Button>} /></div>
        )}
        {current.map((a) => <AppointmentCard key={a.id} a={a} />)}
      </div>
      {past.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-muted-foreground">Previous</h2>
          <div className="grid gap-4 lg:grid-cols-2">{past.map((a) => <AppointmentCard key={a.id} a={a} />)}</div>
        </>
      )}
      {booking && session && <BookDialog fixedPatientId={session.userId} onClose={() => setBooking(false)} />}
    </PageContainer>
  );
}
