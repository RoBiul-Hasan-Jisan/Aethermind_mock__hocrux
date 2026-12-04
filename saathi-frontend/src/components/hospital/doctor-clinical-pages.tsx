import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { ApptBadge, run, useNames } from "./appt-ui";
import { Timeline } from "./timeline";
import { buildTimeline } from "@/lib/hospital-timeline";
import { fmtDate } from "@/lib/hospital-scheduling";
import { printPrescription } from "@/lib/hospital-print";
import { appointmentService } from "@/services/hospital/appointments";
import { clinicalService, resultVisible } from "@/services/hospital/clinical";
import { useHospital, useSession } from "@/services/hospital/store";
import type { Prescription } from "@/types/hospital";

const rxText = (r: Prescription) => r.items.map((i) => `${i.medicine} ${i.strength}`.trim()).join(", ");
const day = (iso: string) => format(new Date(iso), "dd MMM yyyy");

/** Patients this doctor has (or had) an appointment with — "assigned / authorized records". */
function useMyPatientIds(doctorId?: string) {
  const appts = useHospital((s) => s.appointments);
  return useMemo(() => new Set(appts.filter((a) => a.doctorId === doctorId && a.status !== "rejected").map((a) => a.patientId)), [appts, doctorId]);
}

/* ---------------------------------------------------------------- patient records */
export function PatientRecordsPage() {
  const session = useSession();
  const patients = useHospital((s) => s.patients);
  const mine = useMyPatientIds(session?.userId);
  const [q, setQ] = useState("");
  const list = patients.filter((p) => mine.has(p.id) && `${p.id} ${p.name} ${p.phone}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <PageContainer>
      <PageHeader title="Patient records" subtitle="Patients assigned to you. Open one to see the full medical timeline." />
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, name or phone…" className="max-w-md" />
      <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
        <Table>
          <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Age / Sex</TableHead><TableHead>Allergies</TableHead><TableHead className="text-right"> </TableHead></TableRow></TableHeader>
          <TableBody>
            {list.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">No matching patients.</TableCell></TableRow>}
            {list.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.id}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.age} · {p.gender}</TableCell>
                <TableCell>{p.allergies || "—"}</TableCell>
                <TableCell className="text-right"><Button asChild size="sm" variant="outline"><Link to={`/doctor/patient/${p.id}` as never}>Open record</Link></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}

export function PatientRecordPage({ patientId }: { patientId: string }) {
  const session = useSession();
  const mine = useMyPatientIds(session?.userId);
  const patient = useHospital((s) => s.patients.find((p) => p.id === patientId));
  const appts = useHospital((s) => s.appointments);
  const consultations = useHospital((s) => s.consultations);
  const prescriptions = useHospital((s) => s.prescriptions);
  const labOrders = useHospital((s) => s.labOrders);
  const doctors = useHospital((s) => s.doctors);
  const departments = useHospital((s) => s.departments);
  const labTests = useHospital((s) => s.labTests);

  const events = useMemo(
    () => buildTimeline({ appointments: appts, consultations, prescriptions, labOrders, doctors, departments, labTests }, patientId),
    [appts, consultations, prescriptions, labOrders, doctors, departments, labTests, patientId],
  );
  if (!patient) return <PageContainer><PageHeader title="Patient not found" demo={false} /></PageContainer>;
  if (!mine.has(patientId)) return <PageContainer><PageHeader title="Not authorized" subtitle="This patient is not assigned to you." demo={false} /></PageContainer>;

  const cons = consultations.filter((c) => c.patientId === patientId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const lastVitals = cons[0]?.vitals;
  const rx = prescriptions.filter((r) => r.patientId === patientId && r.status === "final");
  const labs = labOrders.filter((o) => o.patientId === patientId);

  return (
    <PageContainer>
      <PageHeader title={patient.name} subtitle={`${patient.id} · ${patient.age} · ${patient.gender} · Blood ${patient.bloodGroup || "—"} · ${patient.phone}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel title="Medical timeline"><Timeline events={events} /></Panel>
        <div className="space-y-4">
          <Panel title="Alerts">
            <div className="rounded-md bg-danger-soft p-2 text-sm"><strong>Allergies:</strong> {patient.allergies || "None recorded"}</div>
            <div className="mt-2 rounded-md bg-muted p-2 text-sm"><strong>Current medications:</strong> {patient.currentMedications || "None recorded"}</div>
          </Panel>
          <Panel title="Latest vitals">
            {lastVitals ? (
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-xs text-muted-foreground">Blood pressure</dt><dd>{lastVitals.bp || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Temperature</dt><dd>{lastVitals.temperature || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Pulse</dt><dd>{lastVitals.pulse || "—"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Oxygen</dt><dd>{lastVitals.spo2 || "—"}</dd></div>
              </dl>
            ) : <p className="text-sm text-muted-foreground">No vitals recorded.</p>}
          </Panel>
          <Panel title={`Prescriptions (${rx.length})`}>
            {rx.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : (
              <ul className="space-y-2 text-sm">{rx.map((r) => <li key={r.id}><span className="font-medium">{day(r.finalizedAt ?? r.createdAt)}</span> — {rxText(r)}</li>)}</ul>
            )}
          </Panel>
          <Panel title={`Lab reports (${labs.length})`}>
            {labs.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : (
              <ul className="space-y-2 text-sm">
                {labs.map((o) => (
                  <li key={o.id}><span className="font-medium">{labTests.find((t) => t.id === o.testId)?.name}</span> — {resultVisible(o.status) ? o.resultText : o.status.replace("-", " ")}</li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </PageContainer>
  );
}

/* ---------------------------------------------------------------- prescriptions */
export function DoctorPrescriptionsPage() {
  const session = useSession();
  const navigate = useNavigate();
  const n = useNames();
  const all = useHospital((s) => s.prescriptions);
  const mine = useMemo(() => all.filter((r) => r.doctorId === session?.userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [all, session?.userId]);
  const open = (appointmentId: string) => navigate({ to: `/doctor/consult/${appointmentId}` as never });
  return (
    <PageContainer>
      <PageHeader title="Prescriptions" subtitle="Drafts are only visible to you. Finalized prescriptions are visible to the patient." />
      <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
        <Table>
          <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Patient</TableHead><TableHead>Date</TableHead><TableHead>Medicines</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {mine.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No prescriptions yet.</TableCell></TableRow>}
            {mine.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}{r.amendsId && <div className="text-[10px] text-warning">corrects {r.amendsId}</div>}</TableCell>
                <TableCell className="font-medium">{n.patient(r.patientId)}</TableCell>
                <TableCell className="text-xs">{day(r.createdAt)}</TableCell>
                <TableCell className="max-w-[260px] truncate text-xs">{rxText(r) || "—"}</TableCell>
                <TableCell className="capitalize">{r.status}</TableCell>
                <TableCell className="text-right">
                  {r.status === "draft" && <Button size="sm" variant="outline" onClick={() => open(r.appointmentId)}>Continue</Button>}
                  {r.status === "final" && (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => run(() => printPrescription(r.id))}>Print</Button>
                      <Button size="sm" variant="outline" onClick={() => run(() => { clinicalService.amend(r.id); open(r.appointmentId); })}>Correct</Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}

/* ---------------------------------------------------------------- lab orders & reports */
export function DoctorLabOrdersPage() {
  const session = useSession();
  const n = useNames();
  const all = useHospital((s) => s.labOrders);
  const tests = useHospital((s) => s.labTests);
  const [comments, setComments] = useState<Record<string, string>>({});
  const mine = useMemo(() => all.filter((o) => o.doctorId === session?.userId).sort((a, b) => b.orderedAt.localeCompare(a.orderedAt)), [all, session?.userId]);
  const toReview = mine.filter((o) => resultVisible(o.status) && !o.doctorComment);

  const table = (rows: typeof mine) => (
    <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
      <Table>
        <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Patient</TableHead><TableHead>Test</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Result / comment</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">Nothing here.</TableCell></TableRow>}
          {rows.map((o) => (
            <TableRow key={o.id}>
              <TableCell className="font-mono text-xs">{o.id}<div className="text-[10px] text-muted-foreground">{day(o.orderedAt)}</div></TableCell>
              <TableCell className="font-medium">{n.patient(o.patientId)}</TableCell>
              <TableCell>{tests.find((t) => t.id === o.testId)?.name}<div className="text-xs text-muted-foreground">{o.reason}</div></TableCell>
              <TableCell className="capitalize">{o.priority}</TableCell>
              <TableCell className="capitalize">{o.status.replace("-", " ")}</TableCell>
              <TableCell className="min-w-[260px]">
                {resultVisible(o.status) ? (
                  <div className="space-y-1.5 text-xs">
                    <p>{o.resultText}</p>
                    <div className="flex gap-1.5">
                      <Input className="h-8" placeholder="Clinical comment…" value={comments[o.id] ?? o.doctorComment} onChange={(e) => setComments((p) => ({ ...p, [o.id]: e.target.value }))} />
                      <Button size="sm" onClick={() => run(() => clinicalService.addComment(o.id, comments[o.id] ?? ""), "Comment saved")}>Save</Button>
                    </div>
                  </div>
                ) : <span className="text-xs text-muted-foreground">Waiting for report</span>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
  return (
    <PageContainer>
      <PageHeader title="Lab orders & reports" subtitle="Review available reports and add clinical comments." />
      <Tabs defaultValue="review">
        <TabsList><TabsTrigger value="review">Reports to review ({toReview.length})</TabsTrigger><TabsTrigger value="all">All orders ({mine.length})</TabsTrigger></TabsList>
        <TabsContent value="review" className="mt-4">{table(toReview)}</TabsContent>
        <TabsContent value="all" className="mt-4">{table(mine)}</TabsContent>
      </Tabs>
    </PageContainer>
  );
}

/* ---------------------------------------------------------------- follow-ups */
export function FollowUpsPage() {
  const session = useSession();
  const n = useNames();
  const consultations = useHospital((s) => s.consultations);
  const appts = useHospital((s) => s.appointments);
  const rows = useMemo(
    () => consultations.filter((c) => c.doctorId === session?.userId && c.followUpDate).sort((a, b) => (a.followUpDate ?? "").localeCompare(b.followUpDate ?? "")),
    [consultations, session?.userId],
  );
  const booked = (patientId: string, date: string) =>
    appts.find((a) => a.patientId === patientId && a.doctorId === session?.userId && a.date >= date && ["pending", "confirmed", "checked-in", "waiting", "in-consultation", "completed"].includes(a.status));
  return (
    <PageContainer>
      <PageHeader title="Follow-ups" subtitle="Patients you asked to return. Book the follow-up for them or let them book it themselves." />
      <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
        <Table>
          <TableHeader><TableRow><TableHead>Patient</TableHead><TableHead>Diagnosis</TableHead><TableHead>Follow-up date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">No follow-ups recommended yet.</TableCell></TableRow>}
            {rows.map((c) => {
              const b = c.followUpDate ? booked(c.patientId, c.followUpDate) : undefined;
              const isBookedLater = b && b.id !== c.appointmentId;
              return (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{n.patient(c.patientId)}</TableCell>
                  <TableCell>{c.diagnosis || "—"}</TableCell>
                  <TableCell>{c.followUpDate ? fmtDate(c.followUpDate) : "—"}</TableCell>
                  <TableCell>{isBookedLater && b ? <ApptBadge status={b.status} /> : <span className="text-xs text-warning">Not booked</span>}</TableCell>
                  <TableCell className="text-right">
                    {!isBookedLater && (
                      <Button size="sm" variant="outline" onClick={() => run(() => void appointmentService.book({ patientId: c.patientId, doctorId: c.doctorId, date: c.followUpDate!, reason: `Follow-up: ${c.diagnosis}` }), "Follow-up booked and confirmed")}>Book follow-up</Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}

/* ---------------------------------------------------------------- admin: read-only clinical records */
export function ClinicalRecordsPage() {
  const n = useNames();
  const consultations = useHospital((s) => s.consultations);
  const prescriptions = useHospital((s) => s.prescriptions);
  const labOrders = useHospital((s) => s.labOrders);
  const tests = useHospital((s) => s.labTests);
  const wrap = (head: string[], rows: ReactNode[][]) => (
    <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
      <Table>
        <TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
        <TableBody>
          {rows.length === 0 && <TableRow><TableCell colSpan={head.length} className="py-10 text-center text-sm text-muted-foreground">No records.</TableCell></TableRow>}
          {rows.map((r, i) => <TableRow key={i}>{r.map((c, j) => <TableCell key={j} className="text-xs">{c}</TableCell>)}</TableRow>)}
        </TableBody>
      </Table>
    </div>
  );
  return (
    <PageContainer>
      <PageHeader title="Clinical records" subtitle="Read-only view for admin. Medical records are corrected, never deleted." />
      <Tabs defaultValue="c">
        <TabsList><TabsTrigger value="c">Consultations</TabsTrigger><TabsTrigger value="r">Prescriptions</TabsTrigger><TabsTrigger value="l">Lab orders</TabsTrigger></TabsList>
        <TabsContent value="c" className="mt-4">{wrap(["ID", "Patient", "Doctor", "Diagnosis", "Date"], consultations.map((c) => [c.id, n.patient(c.patientId), n.doctor(c.doctorId), c.diagnosis || "—", day(c.createdAt)]))}</TabsContent>
        <TabsContent value="r" className="mt-4">{wrap(["ID", "Patient", "Doctor", "Medicines", "Status"], prescriptions.map((r) => [r.id, n.patient(r.patientId), n.doctor(r.doctorId), rxText(r) || "—", r.status]))}</TabsContent>
        <TabsContent value="l" className="mt-4">{wrap(["ID", "Patient", "Test", "Priority", "Status"], labOrders.map((o) => [o.id, n.patient(o.patientId), tests.find((t) => t.id === o.testId)?.name ?? "", o.priority, o.status.replace("-", " ")]))}</TabsContent>
      </Tabs>
    </PageContainer>
  );
}
