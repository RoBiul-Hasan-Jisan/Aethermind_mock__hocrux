import { useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { Link } from "@tanstack/react-router";
import { JourneyTracker, VoicePrototype } from "@/components/network/access";
import { Bell, CalendarCheck, QrCode, ShieldCheck, Search as SearchIcon, Download, FlaskConical, Pill } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { ApptBadge, BookDialog, run, serialLabel, useNames } from "./appt-ui";
import { printLabReport, printPrescription } from "@/lib/hospital-print";
import { Timeline } from "./timeline";
import { downloadText } from "@/lib/hospital-download";
import { followUpBooking } from "@/lib/hospital-followups";
import { fmtDate } from "@/lib/hospital-scheduling";
import { buildTimeline } from "@/lib/hospital-timeline";
import { formatTime12 } from "@/lib/format";
import { resultVisible } from "@/services/hospital/clinical";
import { isForSession, markRead } from "@/services/hospital/notifications";
import { crud, useHospital, useSession } from "@/services/hospital/store";
import { useT } from "@/lib/i18n";
import type { LabStatus } from "@/types/hospital";

const LAB_LABEL: Record<LabStatus, string> = {
  ordered: "Ordered", "sample-collected": "Sample collected", processing: "Processing",
  "report-uploaded": "Report uploaded", verified: "Verified", delivered: "Delivered",
};
const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");

/** Everything below is filtered to the signed-in patient only. Nothing from other patients is ever selected. */
function useMine() {
  const session = useSession();
  const pid = session?.role === "patient" ? session.userId : "";
  const all = {
    appointments: useHospital((s) => s.appointments),
    consultations: useHospital((s) => s.consultations),
    prescriptions: useHospital((s) => s.prescriptions),
    labOrders: useHospital((s) => s.labOrders),
    doctors: useHospital((s) => s.doctors),
    departments: useHospital((s) => s.departments),
    labTests: useHospital((s) => s.labTests),
  };
  return useMemo(() => {
    const appointments = all.appointments.filter((a) => a.patientId === pid);
    const completedIds = new Set(appointments.filter((a) => a.status === "completed").map((a) => a.id));
    return {
      pid,
      appointments,
      // a consultation is shown only after the doctor completes it
      consultations: all.consultations.filter((c) => c.patientId === pid && completedIds.has(c.appointmentId)),
      // drafts are never shown; only finalized prescriptions
      prescriptions: all.prescriptions.filter((r) => r.patientId === pid && r.status === "final"),
      labOrders: all.labOrders.filter((o) => o.patientId === pid),
      doctors: all.doctors, departments: all.departments, labTests: all.labTests,
    };
  }, [pid, all.appointments, all.consultations, all.prescriptions, all.labOrders, all.doctors, all.departments, all.labTests]);
}

/* -------------------------------------------------------------- follow-up recommendations */
function FollowUpBanners() {
  const m = useMine();
  const n = useNames();
  const [book, setBook] = useState<string | null>(null);
  const items = m.consultations.filter((c) => c.followUpDate && !followUpBooking(c, m.appointments));
  if (items.length === 0) return null;
  return (
    <>
      {items.map((c) => (
        <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm">
          <div>
            <div className="font-semibold">Follow-up recommended</div>
            <div className="text-muted-foreground">{n.doctor(c.doctorId)} recommends a visit on {fmtDate(c.followUpDate!)}{c.diagnosis && ` · ${c.diagnosis}`}</div>
          </div>
          <Button size="sm" onClick={() => setBook(c.doctorId)}>Book next appointment</Button>
        </div>
      ))}
      {book && <BookDialog fixedPatientId={m.pid} presetDoctorId={book} onClose={() => setBook(null)} />}
    </>
  );
}

/* -------------------------------------------------------------- dashboard */
function ApprovalBanner() {
  const t = useT();
  const session = useSession();
  const waiting = useHospital((s) => s.consents.filter((c) => c.patientId === session?.userId && c.status === "requested").length);
  if (waiting === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm">
      <span className="flex items-center gap-2"><ShieldCheck className="size-4" aria-hidden /> {waiting} {t("clinic request(s) are waiting for your approval.")}</span>
      <Button asChild size="sm"><Link to={"/patient/privacy" as never}>{t("Review")}</Link></Button>
    </div>
  );
}

export function PatientDashboard() {
  const t = useT();
  const session = useSession();
  const m = useMine();
  const n = useNames();
  const notes = useHospital((s) => s.notifications);
  const mine = useMemo(() => (session ? notes.filter((x) => isForSession(x, session)) : []), [notes, session]);
  const unread = mine.filter((x) => !x.read);
  const upcoming = m.appointments
    .filter((a) => ["pending", "confirmed", "checked-in", "waiting", "in-consultation"].includes(a.status))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const reportsReady = m.labOrders.filter((o) => resultVisible(o.status)).length;
  const latestRx = [...m.prescriptions].sort((a, b) => (b.finalizedAt ?? b.createdAt).localeCompare(a.finalizedAt ?? a.createdAt))[0];

  return (
    <PageContainer>
      <PageHeader title="My health portal" subtitle="Your appointments, prescriptions, reports and notifications in one place." />
      <FollowUpBanners />
      <ApprovalBanner />
      <div className="flex flex-wrap gap-3">
        <Button asChild className="h-12 gap-2 text-base"><Link to={"/patient/passport" as never}><QrCode className="size-5" /> {t("My Care Passport")}</Link></Button>
        <Button asChild variant="outline" className="h-12 gap-2 text-base"><Link to={"/patient/doctors" as never}><SearchIcon className="size-5" /> {t("Find Doctors")}</Link></Button>
        <Button asChild variant="outline" className="h-12 gap-2 text-base"><Link to={"/patient/medicines" as never}><Pill className="size-5" /> {t("Medicine Finder")}</Link></Button>
        <VoicePrototype />
      </div>
      {session?.role === "patient" && <JourneyTracker patientId={session.userId} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Upcoming appointments" value={m.appointments.filter((a) => ["pending", "confirmed"].includes(a.status)).length} icon={CalendarCheck} />
        <StatCard label="Prescriptions" value={m.prescriptions.length} icon={Pill} />
        <StatCard label="Lab reports ready" value={reportsReady} icon={FlaskConical} />
        <StatCard label="Unread notifications" value={unread.length} icon={Bell} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Next appointment">
          {!upcoming ? <p className="text-sm text-muted-foreground">No upcoming appointment. Use “Find Doctors” to book a serial.</p> : (
            <div className="space-y-1 text-sm">
              <ApptBadge status={upcoming.status} />
              <div className="pt-1 font-medium">{n.dept(upcoming.departmentId)} · {n.doctor(upcoming.doctorId)}</div>
              <div className="text-muted-foreground">{fmtDate(upcoming.date)} · {upcoming.serial ? formatTime12(upcoming.time) : "time on confirmation"} · Serial {serialLabel(upcoming.serial)}</div>
            </div>
          )}
        </Panel>
        <Panel title="Latest prescription">
          {!latestRx ? <p className="text-sm text-muted-foreground">No prescriptions yet.</p> : (
            <ul className="space-y-1 text-sm">
              {latestRx.items.map((i, k) => <li key={k}><span className="font-medium">{i.medicine}</span> {i.strength} — {i.frequency}, {i.duration}</li>)}
            </ul>
          )}
        </Panel>
      </div>
      <Panel
        title="Notifications"
        actions={unread.length > 0 ? <Button size="sm" variant="ghost" onClick={() => markRead(unread.map((x) => x.id))}>Mark all read</Button> : undefined}
      >
        {mine.length === 0 ? <p className="text-sm text-muted-foreground">No notifications yet.</p> : (
          <ul className="divide-y text-sm">
            {mine.slice(0, 8).map((x) => (
              <li key={x.id} className="py-2">
                <div className={x.read ? "text-muted-foreground" : "font-medium"}>{x.title}</div>
                <div className="text-xs text-muted-foreground">{x.body} · {day(x.at)}</div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PageContainer>
  );
}

/* -------------------------------------------------------------- prescriptions */
export function PatientPrescriptionsPage() {
  const m = useMine();
  const n = useNames();
  const list = [...m.prescriptions].sort((a, b) => (b.finalizedAt ?? b.createdAt).localeCompare(a.finalizedAt ?? a.createdAt));
  return (
    <PageContainer>
      <PageHeader title="My prescriptions" subtitle="Finalized prescriptions from your doctors, with diagnosis and instructions." />
      {list.length === 0 && <EmptyState icon={Pill} title="No prescriptions yet" description="They appear here once your doctor finalizes them." />}
      {list.map((r) => {
        const cons = m.consultations.find((c) => c.id === r.consultationId);
        const appt = m.appointments.find((a) => a.id === r.appointmentId);
        return (
          <Panel key={r.id} title={`Prescription ${r.id}`} description={`${day(r.finalizedAt ?? r.createdAt)} · ${n.doctor(r.doctorId)}${appt ? ` · ${n.dept(appt.departmentId)}` : ""}`}
            actions={<div className="flex items-center gap-2">{r.amendsId && <span className="text-xs text-warning">Updated version</span>}<Button size="sm" variant="outline" onClick={() => run(() => printPrescription(r.id))}>Print</Button></div>}>
            {cons && (
              <div className="mb-3 grid gap-2 text-sm sm:grid-cols-2">
                <div className="rounded-md bg-muted p-3"><div className="text-xs text-muted-foreground">Diagnosis</div>{cons.diagnosis || "—"}</div>
                <div className="rounded-md bg-muted p-3"><div className="text-xs text-muted-foreground">Doctor's instructions</div>{cons.treatmentPlan || "—"}</div>
              </div>
            )}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Medicine</TableHead><TableHead>Strength</TableHead><TableHead>Dosage</TableHead><TableHead>Frequency</TableHead><TableHead>Duration</TableHead><TableHead>Instructions</TableHead></TableRow></TableHeader>
                <TableBody>
                  {r.items.map((i, k) => (
                    <TableRow key={k}>
                      <TableCell className="font-medium">{i.medicine}</TableCell><TableCell>{i.strength}</TableCell><TableCell>{i.dosage}</TableCell>
                      <TableCell>{i.frequency}</TableCell><TableCell>{i.duration}</TableCell><TableCell>{i.instructions}{i.notes && ` · ${i.notes}`}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Take medicines only as directed by your doctor.</p>
          </Panel>
        );
      })}
    </PageContainer>
  );
}

/* -------------------------------------------------------------- lab reports */
export function PatientLabReportsPage() {
  const m = useMine();
  const n = useNames();
  const testName = (id: string) => m.labTests.find((t) => t.id === id)?.name ?? "Test";
  const orders = [...m.labOrders].sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));
  const ready = orders.filter((o) => resultVisible(o.status));
  const download = (o: (typeof orders)[number]) =>
    downloadText(`${o.id}-${testName(o.testId).replace(/\W+/g, "_")}.txt`,
      `SAATHI HOSPITAL (DEMO)\nLab report ${o.id}\nTest: ${testName(o.testId)}\nOrdered: ${day(o.orderedAt)} by ${n.doctor(o.doctorId)}\nStatus: ${LAB_LABEL[o.status]}\n\nResult:\n${o.resultText}\n\nDoctor's comment:\n${o.doctorComment || "—"}\n`);
  return (
    <PageContainer>
      <PageHeader title="Lab reports" subtitle="Tests recommended by your doctor and their results." />
      <Panel title={`Recommended tests (${orders.length})`}>
        {orders.length === 0 ? <p className="text-sm text-muted-foreground">No tests recommended yet.</p> : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Test</TableHead><TableHead>Doctor</TableHead><TableHead>Ordered</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{testName(o.testId)}<div className="text-xs font-normal text-muted-foreground">{o.reason}</div></TableCell>
                    <TableCell>{n.doctor(o.doctorId)}</TableCell><TableCell className="text-xs">{day(o.orderedAt)}</TableCell>
                    <TableCell className="capitalize">{o.priority}</TableCell><TableCell>{LAB_LABEL[o.status]}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
      <h2 className="text-sm font-semibold text-muted-foreground">Available reports ({ready.length})</h2>
      {ready.length === 0 && <EmptyState icon={FlaskConical} title="No reports yet" description="Reports appear here once the lab uploads them." />}
      {ready.map((o) => (
        <Panel key={o.id} title={testName(o.testId)} description={`${o.id} · ${n.doctor(o.doctorId)}`}
          actions={<div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => run(() => printLabReport(o.id))}>Print</Button><Button size="sm" variant="outline" className="gap-1.5" onClick={() => download(o)}><Download className="size-3.5" /> Download</Button></div>}>
          <p className="rounded-md bg-muted p-3 text-sm">{o.resultText}</p>
          <div className="mt-3 rounded-md border p-3 text-sm"><div className="text-xs text-muted-foreground">Doctor's comment</div>{o.doctorComment || "Your doctor has not commented yet."}</div>
        </Panel>
      ))}
    </PageContainer>
  );
}

/* -------------------------------------------------------------- medical history / timeline */
export function PatientHistoryPage() {
  const m = useMine();
  const n = useNames();
  const events = useMemo(
    () => buildTimeline({ appointments: m.appointments, consultations: m.consultations, prescriptions: m.prescriptions, labOrders: m.labOrders, doctors: m.doctors, departments: m.departments, labTests: m.labTests }, m.pid, "asc"),
    [m],
  );
  const visits = [...m.consultations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <PageContainer>
      <PageHeader title="Medical history" subtitle="Your health timeline, oldest first." />
      <FollowUpBanners />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Panel title="Health timeline"><Timeline events={events} empty="Nothing yet — your visits will appear here." /></Panel>
        <Panel title="Visit summaries">
          {visits.length === 0 ? <p className="text-sm text-muted-foreground">No completed visits yet.</p> : (
            <ul className="space-y-4 text-sm">
              {visits.map((c) => (
                <li key={c.id}>
                  <div className="font-medium">{c.diagnosis || c.chiefComplaint}</div>
                  <div className="text-xs text-muted-foreground">{day(c.createdAt)} · {n.doctor(c.doctorId)}</div>
                  {c.treatmentPlan && <div className="mt-1 text-xs">Plan: {c.treatmentPlan}</div>}
                  {c.followUpDate && <div className="text-xs">Follow-up: {fmtDate(c.followUpDate)}</div>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </PageContainer>
  );
}

/* -------------------------------------------------------------- profile */
function F({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <div className={`grid gap-1.5 ${wide ? "sm:col-span-2" : ""}`}><Label className="text-xs">{label}</Label>{children}</div>;
}

/** Remounts when the signed-in patient changes so the form never shows someone else's data. */
export function PatientProfilePage() {
  const session = useSession();
  return <ProfileForm key={session?.userId} />;
}

function ProfileForm() {
  const session = useSession();
  const patient = useHospital((s) => s.patients.find((p) => p.id === session?.userId));
  const [v, setV] = useState(() => (patient ? { ...patient } : null));
  if (!patient || !v) return <PageContainer><PageHeader title="Profile not found" demo={false} /></PageContainer>;
  const set = (k: string, val: string | number) => setV((p) => (p ? { ...p, [k]: val } : p));
  const save = () => {
    if (!v.name.trim() || !v.phone.trim()) {
      toast.error("Name and phone are required.");
      return;
    }
    crud.update("patients", "Patient", patient.id, {
      name: v.name.trim(), phone: v.phone.trim(), age: v.age, gender: v.gender, bloodGroup: v.bloodGroup, email: v.email,
      address: v.address, allergies: v.allergies, currentMedications: v.currentMedications,
    }, `${v.name.trim()} updated own profile`);
    toast.success("Profile updated");
  };
  return (
    <PageContainer>
      <PageHeader title="My profile" subtitle={`Patient ID ${patient.id} · registered ${day(patient.registeredAt)}`} />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2">
          <F label="Full name"><Input value={v.name} onChange={(e) => set("name", e.target.value)} /></F>
          <F label="Phone"><Input value={v.phone} onChange={(e) => set("phone", e.target.value)} /></F>
          <F label="Email"><Input value={v.email} onChange={(e) => set("email", e.target.value)} /></F>
          <F label="Age"><Input type="number" value={v.age} onChange={(e) => set("age", Number(e.target.value))} /></F>
          <F label="Gender">
            <Select value={v.gender} onValueChange={(g) => set("gender", g)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Male", "Female", "Other"].map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
            </Select>
          </F>
          <F label="Blood group"><Input value={v.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} /></F>
          <F label="Address" wide><Input value={v.address} onChange={(e) => set("address", e.target.value)} /></F>
          <F label="Allergies" wide><Textarea value={v.allergies} onChange={(e) => set("allergies", e.target.value)} placeholder="e.g. Penicillin" /></F>
          <F label="Current medications" wide><Textarea value={v.currentMedications} onChange={(e) => set("currentMedications", e.target.value)} /></F>
        </div>
        <Button className="mt-4" onClick={save}>Save changes</Button>
        <p className="mt-2 text-xs text-muted-foreground">Your doctor sees your allergies and medications during consultations.</p>
      </Panel>
    </PageContainer>
  );
}
