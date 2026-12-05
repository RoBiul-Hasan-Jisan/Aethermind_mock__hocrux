import { useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { AlertTriangle, BellRing, CalendarCheck, CalendarClock, CheckCircle2, FlaskConical, Handshake, Plus, Route, UserX } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { SearchableSelect } from "@/components/common/searchable-select";
import { run } from "@/components/hospital/appt-ui";
import { useT } from "@/lib/i18n";
import { todayYmd } from "@/lib/hospital-scheduling";
import { addCareTask, clinicName, sendReminder, setCareTaskStatus, taskIsOverdue } from "@/services/hospital/network";
import { useHospital, useSession, type HospitalState } from "@/services/hospital/store";
import type { CareTask, CareTaskKind } from "@/types/network";
import { Pill, ReferralPill, SampleNote, usePatientSession } from "./network-ui";

const KIND_LABEL: Record<CareTaskKind, string> = { "follow-up": "Follow-up", medication: "Medication", "lab-report": "Lab report", referral: "Referral", appointment: "Appointment" };
const ACTIVE_REF = ["sent", "accepted", "scheduled"];

/** Everything CareLoop shows, worked out from the shared store so it always matches the other screens. */
export function careLoopData(s: HospitalState, patientId?: string) {
  const day = todayYmd();
  const mineP = <T extends { patientId: string }>(a: T[]) => (patientId ? a.filter((x) => x.patientId === patientId) : a);
  const tasks = mineP(s.careTasks);
  const referrals = mineP(s.referrals);
  const appts = mineP(s.appointments);
  const overdue = tasks.filter((t) => taskIsOverdue(t, day));
  const missedTasks = tasks.filter((t) => t.status === "missed");
  const noShows = appts.filter((a) => a.status === "no-show");
  const followUps = tasks.filter((t) => t.kind === "follow-up" && t.status === "scheduled" && t.due >= day);
  const pendingRefs = referrals.filter((r) => ACTIVE_REF.includes(r.status));
  const doneRefs = referrals.filter((r) => r.status === "completed");
  const upcoming = appts.filter((a) => a.date >= day && ["pending", "confirmed", "checked-in", "waiting"].includes(a.status));
  const refAppts = referrals.filter((r) => r.status === "scheduled" && (r.appointmentDate ?? "") >= day);
  const pendingLabs = mineP(s.labOrders).filter((o) => !["verified", "delivered"].includes(o.status));
  return { day, tasks, overdue, missedTasks, noShows, followUps, pendingRefs, doneRefs, upcoming, refAppts, pendingLabs };
}

const dueLabel = (d: string) => format(new Date(`${d}T00:00:00`), "dd MMM");

/* ============================================================ staff board (doctor, reception, admin) */
function TaskRow({ task, patient, actions }: { task: CareTask; patient: string; actions?: ReactNode }) {
  const t = useT();
  const late = taskIsOverdue(task);
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
      <div className="min-w-0">
        <div className="font-medium">{patient} <span className="font-normal text-muted-foreground">· {t(KIND_LABEL[task.kind])}</span></div>
        <div className="truncate text-xs text-muted-foreground">{task.title} · {t("due")} {dueLabel(task.due)}</div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {late && <Pill tone="danger">{t("Overdue")}</Pill>}
        {task.status === "missed" && <Pill tone="neutral">{t("Missed")}</Pill>}
        {actions}
      </div>
    </li>
  );
}

export function ScheduleCareDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useT();
  const patients = useHospital((s) => s.patients).filter((p) => p.active);
  const [patientId, setPatientId] = useState("");
  const [kind, setKind] = useState<CareTaskKind>("follow-up");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(todayYmd());
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>{t("Schedule a reminder")}</DialogTitle><DialogDescription>{t("The patient sees this in My CareLoop and gets a notification.")}</DialogDescription></DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-1.5"><Label>{t("Patient")}</Label>
            <SearchableSelect
              value={patientId}
              onValueChange={setPatientId}
              placeholder={t("Choose a patient")}
              options={patients.map((p) => ({ value: p.id, label: p.name, hint: p.id }))}
            /></div>
          <div className="grid gap-1.5"><Label>{t("Type")}</Label>
            <Select value={kind} onValueChange={(v) => setKind(v as CareTaskKind)}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(KIND_LABEL) as CareTaskKind[]).map((k) => <SelectItem key={k} value={k}>{t(KIND_LABEL[k])}</SelectItem>)}</SelectContent></Select></div>
          <div className="grid gap-1.5"><Label htmlFor="ct-title">{t("What is it for?")}</Label><Input id="ct-title" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="grid gap-1.5"><Label htmlFor="ct-due">{t("Due date")}</Label><Input id="ct-due" type="date" min={todayYmd()} value={due} onChange={(e) => setDue(e.target.value)} className="w-48" /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel")}</Button>
          <Button onClick={() => run(() => { if (!patientId) throw new Error(t("Choose a patient.")); addCareTask({ patientId, kind, title, due }); onOpenChange(false); setTitle(""); }, t("Reminder scheduled"))}>{t("Schedule")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function CareLoopBoard({ audience }: { audience: "doctor" | "reception" | "admin" }) {
  const t = useT();
  const s = useHospital((x) => x);
  const d = useMemo(() => careLoopData(s), [s]);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"all" | "attention" | "upcoming">("all");
  const name = (id: string) => s.patients.find((p) => p.id === id)?.name ?? id;
  const attention = [...d.overdue, ...d.missedTasks.filter((m) => !d.overdue.includes(m))];
  return (
    <PageContainer>
      <PageHeader title={t(audience === "admin" ? "CareLoop Management" : "CareLoop")} subtitle={t("Make sure no patient disappears after leaving the clinic.")} demo={false}
        actions={<Button className="gap-1.5" onClick={() => setOpen(true)}><Plus className="size-4" /> {t("Schedule a reminder")}</Button>} />
      <SampleNote>{t("Reminders are shown in the app. SMS and calls are not part of the prototype.")}</SampleNote>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label={t("Follow-ups due")} value={d.followUps.length} icon={CalendarClock} tone="sun" />
        <StatCard label={t("Overdue")} value={d.overdue.length} icon={AlertTriangle} tone="flame" />
        <StatCard label={t("Missed appointments")} value={d.noShows.length + d.missedTasks.length} icon={UserX} tone="flame" />
        <StatCard label={t("Pending referrals")} value={d.pendingRefs.length} icon={Handshake} tone="pink" />
        <StatCard label={t("Upcoming consultations")} value={d.upcoming.length + d.refAppts.length} icon={CalendarCheck} tone="blue" />
        <StatCard label={t("Completed journeys")} value={d.doneRefs.length} icon={CheckCircle2} tone="jade" />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "attention", "upcoming"] as const).map((k) => (
          <Button key={k} size="sm" variant={view === k ? "default" : "outline"} className="border-2 border-edge font-bold" onClick={() => setView(k)}>
            {k === "all" ? t("All items") : k === "attention" ? `${t("Needs attention")} (${attention.length})` : t("Upcoming")}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {(view === "all" || view === "attention") && (
        <Panel title={t("Needs attention")} description={t("Overdue and missed items, oldest first.")} className={view === "attention" ? "xl:col-span-2" : ""}>
          {attention.length === 0 ? <p className="text-sm text-muted-foreground">{t("Nothing overdue.")}</p> : (
            <ul className="divide-y">
              {[...attention].sort((a, b) => a.due.localeCompare(b.due)).map((task) => (
                <TaskRow key={task.id} task={task} patient={name(task.patientId)} actions={
                  <>
                    <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => run(() => sendReminder(task.patientId, "Reminder from your clinic", `${task.title} (due ${dueLabel(task.due)}). Please contact the clinic or book a visit.`), t("Reminder sent"))}><BellRing className="size-3" /> {t("Remind")}</Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => run(() => setCareTaskStatus(task.id, "done"), t("Marked done"))}>{t("Done")}</Button>
                  </>} />
              ))}
            </ul>
          )}
        </Panel>
        )}

        {(view === "all" || view === "upcoming") && (
        <Panel title={t("Follow-ups due")}>
          {d.followUps.length === 0 ? <p className="text-sm text-muted-foreground">{t("No follow-ups scheduled.")}</p> : (
            <ul className="divide-y">{[...d.followUps].sort((a, b) => a.due.localeCompare(b.due)).map((task) => (
              <TaskRow key={task.id} task={task} patient={name(task.patientId)} actions={<>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => run(() => setCareTaskStatus(task.id, "done"), t("Marked done"))}>{t("Done")}</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => run(() => setCareTaskStatus(task.id, "missed"), t("Marked missed"))}>{t("Missed")}</Button></>} />))}</ul>
          )}
        </Panel>
        )}

        {view === "all" && (
        <Panel title={t("Pending referrals")}>
          {d.pendingRefs.length === 0 ? <p className="text-sm text-muted-foreground">{t("No open referrals.")}</p> : (
            <ul className="divide-y text-sm">{d.pendingRefs.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div><div className="font-medium">{name(r.patientId)}</div><div className="text-xs text-muted-foreground">{r.toSpecialty} · {clinicName(s.clinics, r.toClinicId)}</div></div>
                <ReferralPill status={r.status} /></li>))}</ul>
          )}
        </Panel>
        )}

        {view === "all" && (
        <Panel title={t("Pending laboratory reports")}>
          {d.pendingLabs.length === 0 ? <p className="text-sm text-muted-foreground">{t("No reports pending.")}</p> : (
            <ul className="divide-y text-sm">{d.pendingLabs.slice(0, 8).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-2 py-2.5">
                <div><div className="font-medium">{name(o.patientId)}</div><div className="text-xs text-muted-foreground">{s.labTests.find((x) => x.id === o.testId)?.name ?? "Test"}</div></div>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><FlaskConical className="size-3" /> {o.status}</span></li>))}</ul>
          )}
        </Panel>
        )}

        {view === "all" && (
        <Panel title={t("Completed care journeys")} className="xl:col-span-2">
          {d.doneRefs.length === 0 ? <p className="text-sm text-muted-foreground">{t("None completed yet.")}</p> : (
            <ul className="grid gap-2 sm:grid-cols-2 text-sm">{d.doneRefs.map((r) => (
              <li key={r.id} className="rounded-lg border bg-muted/30 p-3"><div className="font-medium">{name(r.patientId)}</div><div className="text-xs text-muted-foreground">{r.toSpecialty} · {t("summary returned to")} {clinicName(s.clinics, r.fromClinicId)}</div></li>))}</ul>
          )}
        </Panel>
        )}
      </div>
      <ScheduleCareDialog open={open} onOpenChange={setOpen} />
      {audience === "reception" && <p className="text-xs text-muted-foreground">{t("Reception sees reminders and statuses only, never clinical notes.")}</p>}
    </PageContainer>
  );
}

/* ============================================================ patient: My CareLoop */
export function MyCareLoopPage() {
  const t = useT();
  const pid = usePatientSession();
  const s = useHospital((x) => x);
  const session = useSession();
  const d = useMemo(() => careLoopData(s, pid), [s, pid]);
  const todayTasks = d.tasks.filter((x) => x.status === "scheduled" && x.due === d.day);
  const upcoming = d.tasks.filter((x) => x.status === "scheduled" && x.due > d.day).sort((a, b) => a.due.localeCompare(b.due));
  const done = d.tasks.filter((x) => x.status === "done");
  const Block = ({ title, items, tone }: { title: string; items: CareTask[]; tone?: "danger" }) => (
    <Panel title={title} {...(tone === "danger" ? { className: "border-danger/40" } : {})}>
      {items.length === 0 ? <p className="text-base text-muted-foreground">{t("Nothing here.")}</p> : (
        <ul className="space-y-3">{items.map((task) => (
          <li key={task.id} className="rounded-xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><div className="text-base font-semibold">{task.title}</div><div className="text-sm text-muted-foreground">{t(KIND_LABEL[task.kind])} · {dueLabel(task.due)}{task.detail ? ` · ${task.detail}` : ""}</div></div>
              <div className="flex items-center gap-2">
                {task.status === "scheduled" && task.kind === "referral" && task.owner === "Patient" && <Button asChild className="h-11 text-base"><Link to={"/patient/privacy" as never}>{t("Decide now")}</Link></Button>}
                {task.status === "scheduled" && task.kind === "medication" && <Button className="h-11 text-base" onClick={() => run(() => setCareTaskStatus(task.id, "done"), t("Marked as taken"))}>{t("I took it")}</Button>}
              </div>
            </div>
          </li>))}</ul>
      )}
    </Panel>
  );
  if (!session || session.role !== "patient") return null;
  return (
    <PageContainer>
      <PageHeader title={t("My CareLoop")} subtitle={t("Your reminders and next steps, so nothing gets missed.")} demo={false} />
      <SampleNote />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("Due today")} value={todayTasks.length} icon={CalendarCheck} />
        <StatCard label={t("Overdue")} value={d.overdue.length} icon={AlertTriangle} />
        <StatCard label={t("Pending lab reports")} value={d.pendingLabs.length} icon={FlaskConical} />
      </div>
      {d.overdue.length > 0 && <Block title={t("Overdue")} items={d.overdue} tone="danger" />}
      <Block title={t("Today")} items={todayTasks} />
      <Block title={t("Coming up")} items={upcoming} />
      <Block title={t("Done")} items={done} />
      {d.tasks.length === 0 && <EmptyState icon={Route} title={t("No reminders yet")} />}
    </PageContainer>
  );
}
