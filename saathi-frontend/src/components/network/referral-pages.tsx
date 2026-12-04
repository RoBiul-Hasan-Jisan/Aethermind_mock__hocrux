import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ArrowRight, Building2, Handshake, Lock, MapPin, Phone, Plus, Search } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { run } from "@/components/hospital/appt-ui";
import { useT } from "@/lib/i18n";
import {
  acceptReferral, activeConsent, clinicName, clinicOfDoctor, completeReferral, createReferral, recordConsultation, rejectReferral, respondConsent, scheduleReferral,
} from "@/services/hospital/network";
import { todayYmd } from "@/lib/hospital-scheduling";
import { useHospital, useSession } from "@/services/hospital/store";
import type { Clinic, Referral } from "@/types/network";
import { Pill, ReferralPill, ReferralTrack, SampleNote, usePatientSession } from "./network-ui";

const when = (iso: string) => format(new Date(iso), "dd MMM yyyy");
type Viewer = "referrer" | "receiver" | "patient" | "admin";
interface Preset { clinicId?: string; specialty?: string; specialist?: string; patientId?: string }

/* ============================================================ new referral dialog (referring doctor) */
export function NewReferralDialog({ open, onOpenChange, preset }: { open: boolean; onOpenChange: (o: boolean) => void; preset?: Preset }) {
  const t = useT();
  const session = useSession();
  const clinics = useHospital((s) => s.clinics);
  const patients = useHospital((s) => s.patients).filter((p) => p.active);
  const mine = clinicOfDoctor(clinics, session?.userId ?? "");
  const others = clinics.filter((c) => c.id !== mine?.id);
  const [patientId, setPatientId] = useState(preset?.patientId ?? "");
  const [clinicId, setClinicId] = useState(preset?.clinicId ?? "");
  const [specialty, setSpecialty] = useState(preset?.specialty ?? "");
  const [specialist, setSpecialist] = useState(preset?.specialist ?? "");
  const [urgency, setUrgency] = useState<"routine" | "urgent">("routine");
  const [reason, setReason] = useState("");
  const [summary, setSummary] = useState("");
  useEffect(() => {
    if (!open) return;
    if (preset?.patientId !== undefined) setPatientId(preset.patientId);
    if (preset?.clinicId !== undefined) setClinicId(preset.clinicId);
    if (preset?.specialty !== undefined) setSpecialty(preset.specialty);
    if (preset?.specialist !== undefined) setSpecialist(preset.specialist);
  }, [open, preset]);
  const target = clinics.find((c) => c.id === clinicId);
  const specialties = [...new Set(target?.specialists.map((x) => x.specialty) ?? [])];
  const people = target?.specialists.filter((x) => x.specialty === specialty) ?? [];

  function submit() {
    run(() => {
      if (!patientId) throw new Error(t("Choose a patient."));
      if (!clinicId || !specialty) throw new Error(t("Choose the clinic and specialty the patient picked."));
      createReferral({ patientId, toClinicId: clinicId, toSpecialty: specialty, ...(specialist ? { toSpecialist: specialist } : {}), reason, urgency, summary });
      onOpenChange(false);
      setReason(""); setSummary("");
    }, t("Referral sent"));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("New referral")}</DialogTitle>
          <DialogDescription>{t("Show the patient the connected options and select the one they choose. The patient must approve before the specialist can read your summary.")}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5"><Label>{t("Patient")}</Label>
            <Select value={patientId} onValueChange={setPatientId}><SelectTrigger><SelectValue placeholder={t("Choose a patient")} /></SelectTrigger>
              <SelectContent>{patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} · {p.id}</SelectItem>)}</SelectContent></Select></div>
          <div className="grid gap-1.5"><Label>{t("Receiving clinic")}</Label>
            <Select value={clinicId} onValueChange={(v) => { setClinicId(v); setSpecialty(""); setSpecialist(""); }}><SelectTrigger><SelectValue placeholder={t("Choose a clinic")} /></SelectTrigger>
              <SelectContent>{others.map((c) => <SelectItem key={c.id} value={c.id}>{c.name} · {c.area}</SelectItem>)}</SelectContent></Select></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label>{t("Specialty")}</Label>
              <Select value={specialty} onValueChange={(v) => { setSpecialty(v); setSpecialist(""); }} disabled={!target}><SelectTrigger><SelectValue placeholder={t("Specialty")} /></SelectTrigger>
                <SelectContent>{specialties.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
            <div className="grid gap-1.5"><Label>{t("Specialist (optional)")}</Label>
              <Select value={specialist} onValueChange={setSpecialist} disabled={people.length === 0}><SelectTrigger><SelectValue placeholder={t("Any available")} /></SelectTrigger>
                <SelectContent>{people.map((x) => <SelectItem key={x.name} value={x.name}>{x.name}</SelectItem>)}</SelectContent></Select></div>
          </div>
          <div className="grid gap-1.5"><Label>{t("Urgency")}</Label>
            <Select value={urgency} onValueChange={(v) => setUrgency(v as "routine" | "urgent")}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="routine">{t("Routine")}</SelectItem><SelectItem value="urgent">{t("Urgent")}</SelectItem></SelectContent></Select></div>
          <div className="grid gap-1.5"><Label htmlFor="rr">{t("Reason for referral")}</Label><Input id="rr" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="rs">{t("Clinical summary to share (after patient approval)")}</Label><Textarea id="rs" rows={4} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel")}</Button><Button onClick={submit}>{t("Send referral")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================ one referral */
function ReferralCard({ r, viewer, onReferAgain }: { r: Referral; viewer: Viewer; onReferAgain?: (r: Referral) => void }) {
  const t = useT();
  const clinics = useHospital((s) => s.clinics);
  const patients = useHospital((s) => s.patients);
  const consents = useHospital((s) => s.consents);
  const [mode, setMode] = useState<null | "reject" | "schedule" | "consult">(null);
  const [text, setText] = useState("");
  const [date, setDate] = useState(todayYmd());
  const [fu, setFu] = useState("14");
  const patient = patients.find((p) => p.id === r.patientId);
  const consent = consents.find((c) => c.id === r.consentId);
  const shared = activeConsent(consents, r.patientId, r.toClinicId, "history") !== undefined;
  const canReadSummary = viewer === "referrer" || viewer === "patient" || (viewer === "receiver" && shared);
  const close = () => { setMode(null); setText(""); };

  return (
    <article className="rounded-xl border bg-card p-4 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold">{viewer === "patient" ? r.toSpecialty : patient?.name ?? r.patientId}</h3>
            <span className="font-mono text-[11px] text-muted-foreground">{r.id}</span>
            {r.urgency === "urgent" && <Pill tone="danger">{t("Urgent")}</Pill>}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {clinicName(clinics, r.fromClinicId)} <ArrowRight className="size-3" aria-hidden /> {clinicName(clinics, r.toClinicId)}{r.toSpecialist ? ` · ${r.toSpecialist}` : ""} · {when(r.createdAt)}
          </div>
        </div>
        <ReferralPill status={r.status} />
      </div>

      <div className="mt-3"><ReferralTrack status={r.status} /></div>
      <p className="mt-3 text-sm"><span className="text-muted-foreground">{t("Reason")}: </span>{r.reason}</p>

      <div className="mt-2 rounded-lg border bg-muted/40 p-3 text-sm">
        <div className="mb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{t("Shared summary")}</div>
        {canReadSummary ? r.summary : (
          <span className="flex items-start gap-2 text-muted-foreground"><Lock className="mt-0.5 size-4 shrink-0" />
            {viewer === "admin" ? t("Clinical content is not shown to administrators.") : t("Hidden until the patient approves sharing.")}</span>
        )}
      </div>

      {r.appointmentDate && <p className="mt-2 text-sm"><span className="text-muted-foreground">{t("Appointment")}: </span>{r.appointmentDate}</p>}
      {r.outcomeNote && (viewer !== "admin") && <p className="mt-2 text-sm"><span className="text-muted-foreground">{t("Specialist note")}: </span>{r.outcomeNote}</p>}
      {r.rejectReason && <p className="mt-2 text-sm text-danger">{t("Declined")}: {r.rejectReason}</p>}

      <details className="mt-3 text-xs">
        <summary className="cursor-pointer text-muted-foreground">{t("Referral history")}</summary>
        <ul className="mt-2 space-y-1 border-l pl-3">{r.events.map((e, i) => <li key={i}>{when(e.at)} · <b>{e.by}</b> · {e.note}</li>)}</ul>
      </details>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {viewer === "patient" && consent?.status === "requested" && (
          <>
            <Button className="h-10" onClick={() => run(() => respondConsent(consent.id, true, 30), t("Permission given"))}>{t("Allow sharing for 30 days")}</Button>
            <Button className="h-10" variant="outline" onClick={() => run(() => respondConsent(consent.id, false), t("Request declined"))}>{t("Decline")}</Button>
          </>
        )}
        {viewer === "receiver" && r.status === "sent" && (
          <>
            <Button size="sm" onClick={() => run(() => acceptReferral(r.id), t("Referral accepted"))}>{t("Accept")}</Button>
            <Button size="sm" variant="outline" onClick={() => setMode("reject")}>{t("Decline")}</Button>
          </>
        )}
        {viewer === "receiver" && r.status === "accepted" && <Button size="sm" onClick={() => { setDate(todayYmd()); setMode("schedule"); }}>{t("Book appointment")}</Button>}
        {viewer === "receiver" && r.status === "scheduled" && <Button size="sm" onClick={() => setMode("consult")}>{t("Record consultation")}</Button>}
        {viewer === "receiver" && r.status === "consulted" && <Button size="sm" onClick={() => run(() => completeReferral(r.id), t("Referral completed"))}>{t("Send summary back & close")}</Button>}
        {viewer === "referrer" && r.status === "rejected" && onReferAgain && <Button size="sm" variant="outline" onClick={() => onReferAgain(r)}>{t("Refer to another specialist")}</Button>}
      </div>

      {mode === "reject" && (
        <div className="mt-3 grid gap-2 rounded-lg border p-3"><Label htmlFor={`rj-${r.id}`}>{t("Reason (the patient will see this)")}</Label>
          <Input id={`rj-${r.id}`} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex gap-2"><Button size="sm" onClick={() => run(() => { rejectReferral(r.id, text); close(); }, t("Referral declined"))}>{t("Confirm decline")}</Button><Button size="sm" variant="ghost" onClick={close}>{t("Cancel")}</Button></div></div>
      )}
      {mode === "schedule" && (
        <div className="mt-3 grid gap-2 rounded-lg border p-3"><Label htmlFor={`sc-${r.id}`}>{t("Appointment date")}</Label>
          <Input id={`sc-${r.id}`} type="date" min={todayYmd()} value={date} onChange={(e) => setDate(e.target.value)} className="w-48" />
          <div className="flex gap-2"><Button size="sm" onClick={() => run(() => { scheduleReferral(r.id, date); close(); }, t("Appointment booked"))}>{t("Book")}</Button><Button size="sm" variant="ghost" onClick={close}>{t("Cancel")}</Button></div></div>
      )}
      {mode === "consult" && (
        <div className="mt-3 grid gap-2 rounded-lg border p-3"><Label htmlFor={`cn-${r.id}`}>{t("Outcome note for the referring doctor")}</Label>
          <Textarea id={`cn-${r.id}`} rows={3} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="grid gap-1.5"><Label>{t("Follow-up in")}</Label>
            <Select value={fu} onValueChange={setFu}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="0">{t("No follow-up")}</SelectItem><SelectItem value="7">{t("7 days")}</SelectItem><SelectItem value="14">{t("14 days")}</SelectItem><SelectItem value="30">{t("30 days")}</SelectItem><SelectItem value="90">{t("90 days")}</SelectItem></SelectContent></Select></div>
          <div className="flex gap-2"><Button size="sm" onClick={() => run(() => { recordConsultation(r.id, text, Number(fu)); close(); }, t("Added to the patient's history"))}>{t("Save")}</Button><Button size="sm" variant="ghost" onClick={close}>{t("Cancel")}</Button></div></div>
      )}
    </article>
  );
}

/* ============================================================ specialist directory */
export function SpecialistDirectory({ onRefer }: { onRefer?: (c: Clinic, specialty: string) => void }) {
  const t = useT();
  const clinics = useHospital((s) => s.clinics);
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("all");
  const [area, setArea] = useState("all");
  const specialties = useMemo(() => [...new Set(clinics.flatMap((c) => c.specialists.map((x) => x.specialty)))].sort(), [clinics]);
  const areas = useMemo(() => [...new Set(clinics.map((c) => c.area))].sort(), [clinics]);
  const list = clinics.filter((c) =>
    (area === "all" || c.area === area) &&
    (spec === "all" || c.specialists.some((x) => x.specialty === spec)) &&
    (q.trim() === "" || `${c.name} ${c.specialists.map((x) => `${x.name} ${x.specialty}`).join(" ")}`.toLowerCase().includes(q.trim().toLowerCase())));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1"><Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
          <Input className="pl-9" placeholder={t("Search clinic or specialist")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Search clinic or specialist")} /></div>
        <Select value={spec} onValueChange={setSpec}><SelectTrigger className="w-[180px]" aria-label={t("Specialty")}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">{t("All specialties")}</SelectItem>{specialties.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
        <Select value={area} onValueChange={setArea}><SelectTrigger className="w-[180px]" aria-label={t("Area")}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">{t("All areas")}</SelectItem>{areas.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
      </div>
      {list.length === 0 ? <EmptyState icon={Building2} title={t("No clinics match")} description={t("Try a different specialty or area.")} /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((c) => (
            <article key={c.id} className="rounded-xl border bg-card p-4 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div><h3 className="text-sm font-semibold">{c.name}</h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden />{c.area}</span><span className="inline-flex items-center gap-1"><Phone className="size-3" aria-hidden />{c.phone}</span></div></div>
                <Pill tone="teal">{c.kind === "specialist" ? t("Specialist clinic") : c.kind === "diagnostic" ? t("Diagnostic centre") : t("Community clinic")}</Pill>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {c.specialists.map((x) => (
                  <li key={x.name} className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-2.5 py-1.5">
                    <span><b className="font-medium">{x.name}</b> <span className="text-muted-foreground">· {x.specialty} · {x.days}</span></span>
                    {onRefer && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => onRefer(c, x.specialty)}>{t("Refer")}</Button>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================ doctor pages */
export function ReferralManagementPage() {
  const t = useT();
  const session = useSession();
  const clinics = useHospital((s) => s.clinics);
  const referrals = useHospital((s) => s.referrals);
  const mine = clinicOfDoctor(clinics, session?.userId ?? "");
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<Preset | undefined>(undefined);
  const out = referrals.filter((r) => r.fromClinicId === mine?.id);
  const inc = referrals.filter((r) => r.toClinicId === mine?.id);
  const newFor = (p?: Preset) => { setPreset(p); setOpen(true); };
  return (
    <PageContainer>
      <PageHeader title={t("Referral Management")} subtitle={mine ? `${t("Your clinic")}: ${mine.name}` : undefined} demo={false}
        actions={<Button className="gap-1.5" onClick={() => newFor(undefined)}><Plus className="size-4" /> {t("New referral")}</Button>} />
      <SampleNote />
      {!mine ? <Panel><EmptyState icon={Handshake} title={t("Not linked to a clinic")} description={t("This doctor profile is not part of a network clinic.")} /></Panel> : (
        <Tabs defaultValue={inc.length > 0 && out.length === 0 ? "in" : "out"}>
          <TabsList><TabsTrigger value="out">{t("Sent by my clinic")} ({out.length})</TabsTrigger><TabsTrigger value="in">{t("Received by my clinic")} ({inc.length})</TabsTrigger></TabsList>
          <TabsContent value="out" className="mt-4 space-y-4">
            {out.length === 0 ? <Panel><EmptyState icon={Handshake} title={t("No referrals sent")} /></Panel> :
              out.map((r) => <ReferralCard key={r.id} r={r} viewer="referrer" onReferAgain={(x) => newFor({ patientId: x.patientId, specialty: x.toSpecialty })} />)}
          </TabsContent>
          <TabsContent value="in" className="mt-4 space-y-4">
            {inc.length === 0 ? <Panel><EmptyState icon={Handshake} title={t("No incoming referrals")} /></Panel> :
              inc.map((r) => <ReferralCard key={r.id} r={r} viewer="receiver" />)}
          </TabsContent>
        </Tabs>
      )}
      {open && <NewReferralDialog open={open} onOpenChange={setOpen} {...(preset ? { preset } : {})} />}
    </PageContainer>
  );
}

export function SpecialistNetworkPage() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<Preset | undefined>(undefined);
  return (
    <PageContainer>
      <PageHeader title={t("Specialist Network")} subtitle={t("Search connected clinics and specialists by specialty and area.")} demo={false} />
      <SampleNote>{t("Clinic and doctor names are fictional sample data.")}</SampleNote>
      <SpecialistDirectory onRefer={(c, specialty) => { setPreset({ clinicId: c.id, specialty }); setOpen(true); }} />
      {open && <NewReferralDialog open={open} onOpenChange={setOpen} {...(preset ? { preset } : {})} />}
    </PageContainer>
  );
}

/* ============================================================ patient page */
export function MyReferralsPage() {
  const t = useT();
  const pid = usePatientSession();
  const allReferrals = useHospital((s) => s.referrals);
  const referrals = allReferrals.filter((r) => r.patientId === pid);
  return (
    <PageContainer>
      <PageHeader title={t("My Referrals")} subtitle={t("Follow every referral from your clinic to the specialist and back.")} demo={false} />
      <SampleNote />
      <Tabs defaultValue="mine">
        <TabsList><TabsTrigger value="mine">{t("My referrals")} ({referrals.length})</TabsTrigger><TabsTrigger value="network">{t("Connected specialists")}</TabsTrigger></TabsList>
        <TabsContent value="mine" className="mt-4 space-y-4">
          {referrals.length === 0 ? <Panel><EmptyState icon={Handshake} title={t("No referrals yet")} description={t("If your doctor refers you to a specialist, it will appear here.")} /></Panel> :
            referrals.map((r) => <ReferralCard key={r.id} r={r} viewer="patient" />)}
        </TabsContent>
        <TabsContent value="network" className="mt-4"><SpecialistDirectory /></TabsContent>
      </Tabs>
    </PageContainer>
  );
}

/* ============================================================ admin pages */
export function ClinicNetworkPage() {
  const t = useT();
  const clinics = useHospital((s) => s.clinics);
  const referrals = useHospital((s) => s.referrals);
  const [area, setArea] = useState("all");
  const areas = [...new Set(clinics.map((c) => c.area))].sort();
  const list = clinics.filter((c) => area === "all" || c.area === area);
  return (
    <PageContainer>
      <PageHeader title={t("Clinic Network")} subtitle={t("Clinics, specialists and diagnostic centres connected through Saathi.")} demo={false}
        actions={<Select value={area} onValueChange={setArea}><SelectTrigger className="w-[180px]" aria-label={t("Area")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("All areas")}</SelectItem>{areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select>} />
      <SampleNote>{t("Fictional sample clinics. Plans shown are placeholders, not real subscriptions.")}</SampleNote>
      <Panel bodyClassName="p-0">
        <Table>
          <TableHeader><TableRow><TableHead>{t("Clinic")}</TableHead><TableHead>{t("Area")}</TableHead><TableHead>{t("Type")}</TableHead><TableHead>{t("Specialties")}</TableHead><TableHead className="text-right">{t("Sent")}</TableHead><TableHead className="text-right">{t("Received")}</TableHead></TableRow></TableHeader>
          <TableBody>
            {list.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell><TableCell>{c.area}</TableCell>
                <TableCell><Pill tone="teal">{c.kind === "specialist" ? t("Specialist clinic") : c.kind === "diagnostic" ? t("Diagnostic centre") : t("Community clinic")}</Pill></TableCell>
                <TableCell className="text-muted-foreground">{[...new Set(c.specialists.map((x) => x.specialty))].join(", ")}</TableCell>
                <TableCell className="text-right tabular-nums">{referrals.filter((r) => r.fromClinicId === c.id).length}</TableCell>
                <TableCell className="text-right tabular-nums">{referrals.filter((r) => r.toClinicId === c.id).length}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </PageContainer>
  );
}

export function ReferralAnalyticsPage() {
  const t = useT();
  const referrals = useHospital((s) => s.referrals);
  const clinics = useHospital((s) => s.clinics);
  const patients = useHospital((s) => s.patients);
  const [status, setStatus] = useState("all");
  const done = referrals.filter((r) => r.status === "completed").length;
  const open = referrals.filter((r) => !["completed", "rejected"].includes(r.status)).length;
  const declined = referrals.filter((r) => r.status === "rejected").length;
  const days = referrals.filter((r) => r.status === "completed").map((r) => (new Date(r.events[r.events.length - 1]?.at ?? r.createdAt).getTime() - new Date(r.createdAt).getTime()) / 864e5);
  const avg = days.length ? (days.reduce((a, b) => a + b, 0) / days.length).toFixed(1) : "—";
  const bySpec = Object.entries(referrals.reduce<Record<string, number>>((m, r) => { m[r.toSpecialty] = (m[r.toSpecialty] ?? 0) + 1; return m; }, {})).map(([name, value]) => ({ name, value }));
  const rows = referrals.filter((r) => status === "all" || r.status === status);
  return (
    <PageContainer>
      <PageHeader title={t("Referral Analytics")} subtitle={t("How referrals move between connected clinics.")} demo={false} />
      <SampleNote>{t("Calculated from the prototype's sample referrals, not from real outcomes.")}</SampleNote>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Total referrals")} value={referrals.length} icon={Handshake} />
        <StatCard label={t("Completion rate")} value={referrals.length ? `${Math.round((done / referrals.length) * 100)}%` : "—"} icon={Handshake} hint={`${done} ${t("completed")}`} />
        <StatCard label={t("In progress")} value={open} icon={Handshake} hint={`${declined} ${t("declined")}`} />
        <StatCard label={t("Avg. days to complete")} value={avg} icon={Handshake} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title={t("Referrals by specialty")}>
          <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={bySpec} layout="vertical" margin={{ left: 16 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={96} /><Tooltip />
            <Bar dataKey="value" fill="var(--chart-1)" radius={4} /></BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title={t("All referrals")} actions={
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="h-8 w-[170px] text-xs" aria-label={t("Status")}><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("All statuses")}</SelectItem>{(["sent", "accepted", "scheduled", "consulted", "completed", "rejected"] as const).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>} bodyClassName="p-0">
          <Table><TableHeader><TableRow><TableHead>{t("Patient")}</TableHead><TableHead>{t("From → To")}</TableHead><TableHead>{t("Status")}</TableHead></TableRow></TableHeader>
            <TableBody>{rows.map((r) => (
              <TableRow key={r.id}><TableCell>{patients.find((p) => p.id === r.patientId)?.name ?? r.patientId}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{clinicName(clinics, r.fromClinicId)} → {clinicName(clinics, r.toClinicId)}</TableCell>
                <TableCell><ReferralPill status={r.status} /></TableCell></TableRow>))}</TableBody></Table>
        </Panel>
      </div>
    </PageContainer>
  );
}
