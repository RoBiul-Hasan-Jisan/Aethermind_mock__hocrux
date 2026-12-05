import { useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { SearchableSelect } from "@/components/common/searchable-select";
import { ApptBadge, errMsg, run, serialLabel, useNames } from "./appt-ui";
import { fmtDate } from "@/lib/hospital-scheduling";
import { printPrescription } from "@/lib/hospital-print";
import { appointmentService } from "@/services/hospital/appointments";
import { clinicalService, emptyConsultation, emptyItem, resultVisible, type ConsultationInput } from "@/services/hospital/clinical";
import { useHospital, useSession } from "@/services/hospital/store";
import type { Prescription, PrescriptionItem } from "@/types/hospital";

function F({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <div className={`grid gap-1.5 ${className ?? ""}`}><Label className="text-xs">{label}</Label>{children}</div>;
}

/* ---------------------------------------------------------------- prescription builder */
function RxBuilder({ rx }: { rx: Prescription }) {
  const medicines = useHospital((s) => s.medicines);
  const [items, setItems] = useState<PrescriptionItem[]>(rx.items.length ? rx.items : [{ ...emptyItem }]);
  const set = (i: number, k: keyof PrescriptionItem, v: string) =>
    setItems((p) => p.map((it, idx) => {
      if (idx !== i) return it;
      const next = { ...it, [k]: v };
      if (k === "medicine") {
        const m = medicines.find((x) => x.name.toLowerCase() === v.toLowerCase());
        if (m && !it.strength) next.strength = m.strength;
      }
      return next;
    }));
  const cols: [keyof PrescriptionItem, string, string][] = [
    ["strength", "Strength", "500 mg"], ["dosage", "Dosage", "1 tablet"], ["frequency", "Frequency", "Twice daily"],
    ["duration", "Duration", "5 days"], ["instructions", "Instructions", "After meals"], ["notes", "Notes", "Doctor's note"],
  ];
  return (
    <div className="space-y-3 rounded-lg border border-dashed p-4">
      <datalist id="med-list">{medicines.filter((m) => m.active).map((m) => <option key={m.id} value={m.name} />)}</datalist>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">Draft {rx.id}{rx.amendsId && <span className="ml-2 text-xs font-normal text-warning">correction of {rx.amendsId}</span>}</h4>
        <span className="text-xs text-muted-foreground">Demo medicine names — the doctor approves real treatment.</span>
      </div>
      {items.map((it, i) => (
        <div key={i} className="grid gap-2 rounded-md bg-muted/40 p-3 sm:grid-cols-3">
          <F label="Medicine" className="sm:col-span-3"><Input list="med-list" value={it.medicine} onChange={(e) => set(i, "medicine", e.target.value)} placeholder="Medicine name" /></F>
          {cols.map(([k, l, ph]) => <F key={k} label={l}><Input value={it[k]} placeholder={ph} onChange={(e) => set(i, k, e.target.value)} /></F>)}
          {items.length > 1 && <Button size="sm" variant="ghost" className="justify-self-start text-danger" onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))}>Remove</Button>}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setItems((p) => [...p, { ...emptyItem }])}>+ Add medicine</Button>
        <Button size="sm" variant="outline" onClick={() => run(() => clinicalService.updateDraft(rx.id, items), "Draft saved")}>Save draft</Button>
        <Button size="sm" onClick={() => run(() => clinicalService.finalize(rx.id, items), "Prescription finalized — visible to the patient")}>Finalize</Button>
        <Button size="sm" variant="ghost" onClick={() => run(() => clinicalService.discardDraft(rx.id), "Draft discarded")}>Discard</Button>
      </div>
    </div>
  );
}

function RxSummary({ rx }: { rx: Prescription }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-semibold">{rx.id} <span className={`ml-2 text-xs font-normal ${rx.status === "final" ? "text-success" : "text-muted-foreground"}`}>{rx.status === "final" ? "Finalized" : "Replaced by correction"}</span></h4>
        {rx.status === "final" && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => run(() => printPrescription(rx.id))}>Print</Button>
            <Button size="sm" variant="outline" onClick={() => run(() => void clinicalService.amend(rx.id), "Correction draft created")}>Create correction</Button>
          </div>
        )}
      </div>
      <ul className="space-y-1 text-sm">
        {rx.items.map((i, n) => <li key={n}><span className="font-medium">{i.medicine}</span> {i.strength} — {i.dosage}, {i.frequency}, {i.duration}{i.instructions && ` · ${i.instructions}`}{i.notes && ` (${i.notes})`}</li>)}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- page */
export function ConsultationPage({ appointmentId }: { appointmentId: string }) {
  const session = useSession();
  const navigate = useNavigate();
  const n = useNames();
  const appt = useHospital((s) => s.appointments.find((a) => a.id === appointmentId));
  const patient = useHospital((s) => s.patients.find((p) => p.id === appt?.patientId));
  const consultations = useHospital((s) => s.consultations);
  const allRx = useHospital((s) => s.prescriptions);
  const allLab = useHospital((s) => s.labOrders);
  const labTests = useHospital((s) => s.labTests);

  const existing = useMemo(() => consultations.find((c) => c.appointmentId === appointmentId), [consultations, appointmentId]);
  const [form, setForm] = useState<ConsultationInput>(() => (existing ? { ...existing } : { ...emptyConsultation, vitals: { ...emptyConsultation.vitals } }));
  const [testId, setTestId] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<"routine" | "urgent">("routine");
  const [comments, setComments] = useState<Record<string, string>>({});

  const previous = useMemo(
    () => consultations.filter((c) => c.patientId === appt?.patientId && c.appointmentId !== appointmentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3),
    [consultations, appt?.patientId, appointmentId],
  );
  const rxList = useMemo(() => allRx.filter((r) => r.appointmentId === appointmentId), [allRx, appointmentId]);
  const labList = useMemo(() => allLab.filter((o) => o.appointmentId === appointmentId), [allLab, appointmentId]);

  if (!appt || !patient) return <PageContainer><PageHeader title="Appointment not found" demo={false} /></PageContainer>;
  if (session?.role !== "doctor" || appt.doctorId !== session.userId)
    return <PageContainer><PageHeader title="Not your patient" subtitle="Only the assigned doctor can open this consultation." demo={false} /></PageContainer>;
  if (appt.status !== "in-consultation" && appt.status !== "completed")
    return (
      <PageContainer>
        <PageHeader title="Consultation not started" subtitle={`${patient.name} is ${appt.status.replace("-", " ")}. Call them from the Waiting Queue first.`} demo={false} />
        <Button asChild><Link to={"/doctor/queue" as never}>Go to Waiting Queue</Link></Button>
      </PageContainer>
    );

  const locked = appt.status === "completed";
  const set = <K extends keyof ConsultationInput>(k: K, v: ConsultationInput[K]) => setForm((p) => ({ ...p, [k]: v }));
  const setVital = (k: keyof ConsultationInput["vitals"], v: string) => setForm((p) => ({ ...p, vitals: { ...p.vitals, [k]: v } }));
  const save = (quiet = false) => {
    try { clinicalService.saveConsultation(appointmentId, form); if (!quiet) toast.success("Consultation saved"); return true; }
    catch (e) { toast.error(errMsg(e)); return false; }
  };
  const hasDraft = rxList.some((r) => r.status === "draft");

  return (
    <PageContainer>
      <PageHeader
        title={`Consultation — ${patient.name}`}
        subtitle={`${appt.id} · Serial ${serialLabel(appt.serial)} · ${n.dept(appt.departmentId)} · ${fmtDate(appt.date)}`}
        actions={<>
          <ApptBadge status={appt.status} />
          {!locked && <Button variant="outline" onClick={() => save()}>Save</Button>}
          {!locked && <Button onClick={() => { if (save(true)) { try { clinicalService.complete(appointmentId); toast.success("Consultation completed"); navigate({ to: "/doctor/queue" as never }); } catch (e) { toast.error(errMsg(e)); } } }}>Complete consultation</Button>}
        </>}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Tabs defaultValue="consult">
          <TabsList className="flex-wrap">
            <TabsTrigger value="consult">Consultation</TabsTrigger>
            <TabsTrigger value="rx">Prescription ({rxList.length})</TabsTrigger>
            <TabsTrigger value="lab">Lab orders ({labList.length})</TabsTrigger>
            <TabsTrigger value="follow">Follow-up</TabsTrigger>
          </TabsList>

          <TabsContent value="consult" className="mt-4 space-y-4">
            <Panel title="Vitals">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {([["bp", "Blood pressure", "120/80"], ["temperature", "Temperature", "98.6°F"], ["pulse", "Pulse (bpm)", "78"], ["spo2", "Oxygen saturation", "98%"], ["weight", "Weight", "70 kg"]] as const).map(([k, l, ph]) => (
                  <F key={k} label={l}><Input disabled={locked} value={form.vitals[k]} placeholder={ph} onChange={(e) => setVital(k, e.target.value)} /></F>
                ))}
              </div>
            </Panel>
            <Panel title="Clinical details">
              <div className="grid gap-3 sm:grid-cols-2">
                <F label="Chief complaint"><Input disabled={locked} value={form.chiefComplaint} onChange={(e) => set("chiefComplaint", e.target.value)} /></F>
                <F label="Symptoms & duration"><Input disabled={locked} value={form.symptoms} onChange={(e) => set("symptoms", e.target.value)} /></F>
                <F label="Medical history" className="sm:col-span-2"><Textarea disabled={locked} value={form.history} onChange={(e) => set("history", e.target.value)} /></F>
                <F label="Physical examination" className="sm:col-span-2"><Textarea disabled={locked} value={form.examination} onChange={(e) => set("examination", e.target.value)} /></F>
                <F label="Diagnosis *" className="sm:col-span-2"><Input disabled={locked} value={form.diagnosis} onChange={(e) => set("diagnosis", e.target.value)} /></F>
                <F label="Clinical notes" className="sm:col-span-2"><Textarea disabled={locked} value={form.notes} onChange={(e) => set("notes", e.target.value)} /></F>
                <F label="Treatment plan" className="sm:col-span-2"><Textarea disabled={locked} value={form.treatmentPlan} onChange={(e) => set("treatmentPlan", e.target.value)} /></F>
              </div>
            </Panel>
          </TabsContent>

          <TabsContent value="rx" className="mt-4 space-y-3">
            {rxList.map((r) => (r.status === "draft" ? <RxBuilder key={r.id} rx={r} /> : <RxSummary key={r.id} rx={r} />))}
            {!hasDraft && (
              <Button variant="outline" onClick={() => { if (save(true)) run(() => void clinicalService.createDraft(appointmentId, [{ ...emptyItem }]), "New prescription draft"); }}>+ New prescription</Button>
            )}
            <p className="text-xs text-muted-foreground">Finalized prescriptions are locked. Use “Create correction” to make a tracked change.</p>
          </TabsContent>

          <TabsContent value="lab" className="mt-4 space-y-4">
            <Panel title="Order a test">
              <div className="grid gap-3 sm:grid-cols-3">
                <F label="Test">
                  <SearchableSelect
                    value={testId}
                    onValueChange={setTestId}
                    placeholder="Search test…"
                    options={labTests.filter((t) => t.active).map((t) => ({ value: t.id, label: t.name, hint: t.category }))}
                  />
                </F>
                <F label="Reason"><Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is it needed?" /></F>
                <F label="Priority">
                  <Select value={priority} onValueChange={(v) => setPriority(v as "routine" | "urgent")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="routine">Routine</SelectItem><SelectItem value="urgent">Urgent</SelectItem></SelectContent>
                  </Select>
                </F>
              </div>
              <Button className="mt-3" size="sm" disabled={!testId || !reason.trim()} onClick={() => { if (save(true)) run(() => { clinicalService.orderTest(appointmentId, testId, reason.trim(), priority); setTestId(""); setReason(""); }, "Lab test ordered"); }}>Order test</Button>
            </Panel>
            {labList.map((o) => {
              const t = labTests.find((x) => x.id === o.testId);
              return (
                <Panel key={o.id} title={`${t?.name ?? "Test"} · ${o.id}`} description={`${o.priority} · ${o.status.replace("-", " ")} · ${o.reason}`}>
                  {resultVisible(o.status) ? (
                    <div className="space-y-2 text-sm">
                      <p className="rounded bg-muted p-2">{o.resultText}</p>
                      <div className="flex gap-2">
                        <Input placeholder="Clinical comment…" value={comments[o.id] ?? o.doctorComment} onChange={(e) => setComments((p) => ({ ...p, [o.id]: e.target.value }))} />
                        <Button size="sm" onClick={() => run(() => clinicalService.addComment(o.id, comments[o.id] ?? ""), "Comment saved")}>Save</Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Waiting for the lab report (status: {o.status.replace("-", " ")}).</p>
                  )}
                </Panel>
              );
            })}
          </TabsContent>

          <TabsContent value="follow" className="mt-4">
            <Panel title="Follow-up">
              <div className="grid max-w-xs gap-1.5">
                <Label className="text-xs">Recommended follow-up date</Label>
                <Input type="date" disabled={locked} value={form.followUpDate ?? ""} onChange={(e) => set("followUpDate", e.target.value || null)} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">The patient is told about this date when you complete the consultation.</p>
              <Button className="mt-3" size="sm" variant="outline" disabled={!form.followUpDate}
                onClick={() => { if (save(true)) run(() => void appointmentService.book({ patientId: appt.patientId, doctorId: appt.doctorId, date: form.followUpDate!, reason: `Follow-up: ${form.diagnosis || form.chiefComplaint}` }), "Follow-up appointment booked and confirmed"); }}>
                Book follow-up appointment now
              </Button>
            </Panel>
          </TabsContent>
        </Tabs>

        <aside className="space-y-4">
          <Panel title="Patient">
            <div className="text-sm font-semibold">{patient.name}</div>
            <div className="text-xs text-muted-foreground">{patient.id} · {patient.age} · {patient.gender} · {patient.bloodGroup || "—"}</div>
            <div className="mt-3 rounded-md bg-danger-soft p-2 text-xs"><strong>Allergies:</strong> {patient.allergies || "None recorded"}</div>
            <div className="mt-2 rounded-md bg-muted p-2 text-xs"><strong>Current medications:</strong> {patient.currentMedications || "None recorded"}</div>
            <div className="mt-2 text-xs"><strong>Reason for visit:</strong> {appt.reason}</div>
            <Link to={`/doctor/patient/${patient.id}` as never} className="mt-3 inline-block text-xs text-teal underline">Open full record</Link>
          </Panel>
          <Panel title="Previous visits">
            {previous.length === 0 ? <p className="text-xs text-muted-foreground">No previous consultations.</p> : (
              <ul className="space-y-3 text-xs">
                {previous.map((c) => (
                  <li key={c.id}><div className="font-medium">{c.diagnosis || c.chiefComplaint}</div>
                    <div className="text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()} · BP {c.vitals.bp || "—"} · Pulse {c.vitals.pulse || "—"}</div></li>
                ))}
              </ul>
            )}
          </Panel>
        </aside>
      </div>
    </PageContainer>
  );
}
