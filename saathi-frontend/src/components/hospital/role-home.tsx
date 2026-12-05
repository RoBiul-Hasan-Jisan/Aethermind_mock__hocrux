import { useMemo, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, BarChart3, CalendarCheck, CircleDollarSign, ClipboardList, Clock, FlaskConical, Handshake, Inbox, Network, Pill, Route, ScanLine, Stethoscope, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { UserAvatar } from "@/components/common/user-avatar";
import { useT } from "@/lib/i18n";
import { ApptBadge, StaffActions, run, serialLabel, useNames } from "./appt-ui";
import { formatBDT, formatTime12 } from "@/lib/format";
import { followUpBooking } from "@/lib/hospital-followups";
import { toYmd } from "@/lib/hospital-calendar";
import { fmtDate, queueFor, todayYmd } from "@/lib/hospital-scheduling";
import { appointmentService } from "@/services/hospital/appointments";
import { invoiceBalance } from "@/services/hospital/billing";
import { resultVisible } from "@/services/hospital/clinical";
import { LAB_FLOW, LAB_LABEL } from "@/services/hospital/operations";
import { useHospital, useSession } from "@/services/hospital/store";
import type { HAppointment } from "@/types/hospital";

const to = (path: string) => path as never;
const INACTIVE = ["rescheduled", "cancelled", "rejected"];
const More = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link to={to(href)} className="text-xs font-medium text-teal underline-offset-2 hover:underline">{children}</Link>
);

/** Compact list of appointments; `actions` adds a per-row control. */
function ApptList({ items, actions, empty = "Nothing here." }: { items: HAppointment[]; actions?: (a: HAppointment) => ReactNode; empty?: string }) {
  const n = useNames();
  if (items.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="divide-y text-sm">
      {items.map((a) => (
        <li key={a.id} className="flex items-center justify-between gap-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <UserAvatar name={n.patient(a.patientId)} className="size-8 shrink-0" />
            <div className="min-w-0">
              <div className="truncate font-medium">{n.patient(a.patientId)}</div>
              <div className="truncate text-xs text-muted-foreground">
                {n.doctor(a.doctorId)} · {fmtDate(a.date)} {a.serial ? `· ${formatTime12(a.time)} · Serial ${serialLabel(a.serial)}` : ""}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5"><ApptBadge status={a.status} />{actions?.(a)}</div>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ admin */
export function AdminHome() {
  const t = useT();
  const s = useHospital((x) => x);
  const today = todayYmd();
  const low = s.medicines.filter((m) => m.active && m.stock <= m.lowStockAt);
  const live = s.invoices.filter((i) => i.status !== "void");
  const outstanding = live.reduce((sum, i) => sum + invoiceBalance(i), 0);
  const todays = s.appointments.filter((a) => a.date === today && !INACTIVE.includes(a.status));
  const openRefs = s.referrals.filter((r) => ["sent", "accepted", "scheduled"].includes(r.status)).length;
  return (
    <PageContainer>
      <PageHeader title={t("Admin dashboard")} subtitle={t("Network overview and clinic operations from the shared store.")} />
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline" className="gap-1.5 border-2 border-edge bg-jade/25 font-bold"><Link to={to("/admin/impact")}><BarChart3 className="size-3.5" /> {t("Healthcare Impact")}</Link></Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 border-2 border-edge font-bold"><Link to={to("/admin/network")}><Network className="size-3.5" /> {t("Clinic Network")}</Link></Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 border-2 border-edge font-bold"><Link to={to("/admin/referral-analytics")}><Handshake className="size-3.5" /> {t("Referral Analytics")}</Link></Button>
        <Button asChild size="sm" variant="outline" className="gap-1.5 border-2 border-edge font-bold"><Link to={to("/admin/careloop")}><Route className="size-3.5" /> {t("CareLoop Management")}</Link></Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Participating clinics")} value={s.clinics.length} icon={Network} tone="jade" />
        <StatCard label={t("Active referrals")} value={openRefs} icon={Handshake} tone="pink" />
        <StatCard label={t("Today's appointments")} value={todays.length} icon={CalendarCheck} tone="sun" />
        <StatCard label={t("Pending requests")} value={s.appointments.filter((a) => a.status === "pending").length} icon={Clock} tone="flame" />
        <StatCard label={t("Doctors")} value={s.doctors.filter((d) => d.active).length} icon={Stethoscope} tone="sun" />
        <StatCard label={t("Patients")} value={s.patients.length} icon={Users} tone="jade" />
        <StatCard label={t("Low-stock medicines")} value={low.length} icon={Pill} tone="flame" />
        <StatCard label={t("Outstanding balance")} value={formatBDT(outstanding)} icon={CircleDollarSign} tone="blue" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Today's appointments")} actions={<More href="/admin/calendar">{t("Open calendar")}</More>}>
          <ApptList items={todays.sort((a, b) => a.time.localeCompare(b.time)).slice(0, 8)} empty={t("No appointments today.")} />
        </Panel>
        <Panel title={t("Recent activity")} actions={<More href="/admin/activity">{t("View all")}</More>}>
          {s.activity.length === 0 ? <p className="text-sm text-muted-foreground">{t("No changes yet.")}</p> : (
            <ul className="space-y-2 text-sm">
              {s.activity.slice(0, 7).map((e) => <li key={e.id}><span className="font-medium">{e.actor}</span> {e.action} {e.entity.toLowerCase()} · {e.detail}</li>)}
            </ul>
          )}
        </Panel>
      </div>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ reception */
export function ReceptionHome() {
  const t = useT();
  const appts = useHospital((x) => x.appointments);
  const doctors = useHospital((x) => x.doctors);
  const invoices = useHospital((x) => x.invoices);
  const payments = useHospital((x) => x.payments);
  const labs = useHospital((x) => x.labOrders);
  const meds = useHospital((x) => x.medicines);
  const n = useNames();
  const today = todayYmd();

  const todays = useMemo(() => appts.filter((a) => a.date === today && !INACTIVE.includes(a.status)), [appts, today]);
  const pending = useMemo(() => appts.filter((a) => a.status === "pending").sort((a, b) => a.date.localeCompare(b.date)), [appts]);
  const arrivals = useMemo(() => todays.filter((a) => a.status === "confirmed").sort((a, b) => a.time.localeCompare(b.time)), [todays]);
  const resched = appts.filter((a) => a.rescheduleRequestedDate && (a.status === "pending" || a.status === "confirmed")).length;
  const collected = payments.filter((p) => toYmd(new Date(p.at)) === today).reduce((t, p) => t + p.amount, 0);
  const outstanding = invoices.filter((i) => i.status !== "void").reduce((t, i) => t + invoiceBalance(i), 0);
  const lowStock = meds.filter((m) => m.active && m.stock <= m.lowStockAt).length;
  const labOpen = labs.filter((o) => o.status !== "delivered").length;
  const doctorsToday = doctors.filter((d) => d.active && todays.some((a) => a.doctorId === d.id));

  return (
    <PageContainer>
      <PageHeader title={t("Reception dashboard")} subtitle={`${fmtDate(today)} · ${t("what needs attention right now.")}`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label={t("Today's appointments")} value={todays.length} icon={CalendarCheck} />
        <StatCard label={t("Pending requests")} value={pending.length} icon={Inbox} />
        <StatCard label={t("Waiting now")} value={todays.filter((a) => a.status === "checked-in" || a.status === "waiting").length} icon={Clock} />
        <StatCard label={t("Collected today")} value={formatBDT(collected)} icon={CircleDollarSign} />
        <StatCard label={t("Outstanding")} value={formatBDT(outstanding)} icon={ClipboardList} />
      </div>

      {(resched > 0 || lowStock > 0 || labOpen > 0) && (
        <div className="flex flex-wrap gap-2 text-xs">
          {resched > 0 && <Link to={to("/reception/requests")} className="flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning-soft px-3 py-1 text-warning"><AlertTriangle className="size-3.5" /> {resched} {t("reschedule request(s)")}</Link>}
          {labOpen > 0 && <Link to={to("/reception/lab")} className="flex items-center gap-1.5 rounded-full border bg-muted px-3 py-1"><FlaskConical className="size-3.5" /> {labOpen} {t("lab order(s) in progress")}</Link>}
          {lowStock > 0 && <Link to={to("/reception/pharmacy")} className="flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning-soft px-3 py-1 text-warning"><Pill className="size-3.5" /> {lowStock} {t("medicine(s) low on stock")}</Link>}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`${t("Pending requests")} (${pending.length})`} actions={<More href="/reception/requests">{t("Open requests")}</More>}>
          <ApptList items={pending.slice(0, 5)} actions={(a) => <StaffActions appt={a} />} empty={t("No pending requests.")} />
        </Panel>
        <Panel title={`${t("Expected today — not arrived")} (${arrivals.length})`} actions={<More href="/reception/queue">{t("Open queue")}</More>}>
          <ApptList items={arrivals.slice(0, 6)} actions={(a) => <Button size="sm" onClick={() => run(() => appointmentService.checkIn(a.id), t("Checked in"))}>{t("Check in")}</Button>} empty={t("Everyone confirmed for today has arrived.")} />
        </Panel>
      </div>

      <Panel title={t("Live queue")} description={t("Who is being seen and how long the line is")} actions={<More href="/reception/queue">{t("Manage queue")}</More>}>
        {doctorsToday.length === 0 ? <EmptyState icon={Stethoscope} title={t("No doctors have appointments today")} /> : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {doctorsToday.map((d) => {
              const q = queueFor(appts, d.id, today);
              return (
                <div key={d.id} className="rounded-lg border p-3 text-sm">
                  <div className="font-medium">{d.name}</div>
                  <div className="text-xs text-muted-foreground">{n.dept(d.departmentId)}</div>
                  <div className="mt-2 flex gap-4 text-xs">
                    <span>{t("Serving")} <b className="text-base tabular-nums">{serialLabel(q.current?.serial ?? null)}</b></span>
                    <span>{t("Waiting")} <b className="text-base tabular-nums">{q.waiting.length}</b></span>
                    <span>{t("Expected")} <b className="text-base tabular-nums">{q.arrivals.length}</b></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ doctor */
export function DoctorHome() {
  const t = useT();
  const session = useSession();
  const navigate = useNavigate();
  const me = session?.userId ?? "";
  const appts = useHospital((x) => x.appointments);
  const labs = useHospital((x) => x.labOrders);
  const consultations = useHospital((x) => x.consultations);
  const tests = useHospital((x) => x.labTests);
  const n = useNames();
  const today = todayYmd();

  const mine = useMemo(() => appts.filter((a) => a.doctorId === me), [appts, me]);
  const todays = useMemo(() => mine.filter((a) => a.date === today && !INACTIVE.includes(a.status) && a.status !== "pending").sort((a, b) => (a.serial ?? 999) - (b.serial ?? 999)), [mine, today]);
  const q = queueFor(appts, me, today);
  const toReview = useMemo(() => labs.filter((o) => o.doctorId === me && resultVisible(o.status) && !o.doctorComment), [labs, me]);
  const followUps = useMemo(() => {
    const limit = toYmd(new Date(Date.now() + 7 * 864e5));
    return consultations.filter((c) => c.doctorId === me && c.followUpDate && c.followUpDate >= today && c.followUpDate <= limit && !followUpBooking(c, appts));
  }, [consultations, appts, me, today]);
  const awaiting = mine.filter((a) => a.status === "pending").length;

  const open = (id: string) => navigate({ to: `/doctor/consult/${id}` as never });
  return (
    <PageContainer>
      <PageHeader title={t("Doctor dashboard")} subtitle={`${fmtDate(today)} · ${t("your day at a glance.")}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="gap-1.5 border-2 border-edge font-bold"><Link to={to("/doctor/scanner")}><ScanLine className="size-4" /> {t("Scan passport")}</Link></Button>
            <Button asChild variant="outline" className="gap-1.5 border-2 border-edge font-bold"><Link to={to("/doctor/referrals")}><Handshake className="size-4" /> {t("Referrals")}</Link></Button>
            <Button disabled={!q.next} onClick={() => run(() => { const c = appointmentService.callNext(me, today); open(c.id); }, t("Next patient called"))}>{t("Call next patient")}</Button>
          </div>
        } />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Today's patients")} value={todays.length} icon={CalendarCheck} tone="sun" />
        <StatCard label={t("Waiting now")} value={q.waiting.length} icon={Clock} tone="pink" />
        <StatCard label={t("Completed today")} value={q.completed.length} icon={Stethoscope} tone="jade" />
        <StatCard label={t("Reports to review")} value={toReview.length} icon={FlaskConical} tone="flame" />
      </div>

      {q.current && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/40 bg-teal-soft p-4 text-sm">
          <div><div className="font-semibold">{t("In consultation now")}</div><div className="text-muted-foreground">{n.patient(q.current.patientId)} · {t("Serial")} {serialLabel(q.current.serial)} · {q.current.reason}</div></div>
          <Button onClick={() => open(q.current!.id)}>{t("Open consultation")}</Button>
        </div>
      )}
      {awaiting > 0 && <p className="text-xs text-warning">{awaiting} {t("request(s) are still Pending — they become consultations only after reception confirms them.")}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`${t("Today's patients")} (${todays.length})`} actions={<More href="/doctor/queue">{t("Waiting queue")}</More>}>
          <ApptList items={todays} empty={t("No confirmed patients today.")}
            actions={(a) => (a.status === "in-consultation" || a.status === "completed") ? <Button size="sm" variant="outline" onClick={() => open(a.id)}>{t(a.status === "completed" ? "View" : "Open")}</Button> : null} />
        </Panel>
        <div className="space-y-6">
          <Panel title={`${t("Reports to review")} (${toReview.length})`} actions={<More href="/doctor/labs">{t("All lab orders")}</More>}>
            {toReview.length === 0 ? <p className="text-sm text-muted-foreground">{t("No new reports.")}</p> : (
              <ul className="divide-y text-sm">
                {toReview.slice(0, 5).map((o) => <li key={o.id} className="py-2"><span className="font-medium">{n.patient(o.patientId)}</span> — {tests.find((t) => t.id === o.testId)?.name}</li>)}
              </ul>
            )}
          </Panel>
          <Panel title={`${t("Follow-ups due this week")} (${followUps.length})`} actions={<More href="/doctor/followups">{t("Follow-ups")}</More>}>
            {followUps.length === 0 ? <p className="text-sm text-muted-foreground">{t("No follow-ups waiting to be booked.")}</p> : (
              <ul className="divide-y text-sm">
                {followUps.slice(0, 5).map((c) => <li key={c.id} className="py-2"><span className="font-medium">{n.patient(c.patientId)}</span> — {fmtDate(c.followUpDate!)}</li>)}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ lab technician */
export function LabHome() {
  const t = useT();
  const labs = useHospital((x) => x.labOrders);
  const tests = useHospital((x) => x.labTests);
  const n = useNames();
  const open = useMemo(() => labs.filter((o) => o.status !== "delivered").sort((a, b) => (a.priority === b.priority ? a.orderedAt.localeCompare(b.orderedAt) : a.priority === "urgent" ? -1 : 1)), [labs]);
  return (
    <PageContainer>
      <PageHeader title={t("Laboratory dashboard")} subtitle={t("Orders waiting for you, urgent first.")} />
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {LAB_FLOW.map((s) => <StatCard key={s} label={t(LAB_LABEL[s])} value={labs.filter((o) => o.status === s).length} icon={FlaskConical} />)}
      </div>
      <Panel title={`${t("Open orders")} (${open.length})`} actions={<More href="/lab/orders">{t("Open lab orders")}</More>}>
        {open.length === 0 ? <EmptyState icon={FlaskConical} title={t("All lab orders are delivered")} /> : (
          <ul className="divide-y text-sm">
            {open.slice(0, 8).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                <div><span className="font-medium">{tests.find((t) => t.id === o.testId)?.name}</span> <span className="text-xs text-muted-foreground">· {n.patient(o.patientId)}</span></div>
                <div className="flex items-center gap-2 text-xs">{o.priority === "urgent" && <span className="rounded-full bg-danger-soft px-2 py-0.5 font-medium text-danger">{t("Urgent")}</span>}<span>{t(LAB_LABEL[o.status])}</span></div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ pharmacist */
export function PharmacistHome() {
  const t = useT();
  const rx = useHospital((x) => x.prescriptions);
  const meds = useHospital((x) => x.medicines);
  const n = useNames();
  const today = todayYmd();
  const pending = useMemo(() => rx.filter((r) => r.status === "final" && r.dispenseStatus !== "dispensed"), [rx]);
  const dispensedToday = rx.filter((r) => r.dispensedAt && toYmd(new Date(r.dispensedAt)) === today).length;
  const low = meds.filter((m) => m.active && m.stock <= m.lowStockAt);
  return (
    <PageContainer>
      <PageHeader title={t("Pharmacy dashboard")} subtitle={t("Prescriptions to dispense and stock alerts.")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("To dispense")} value={pending.length} icon={Pill} />
        <StatCard label={t("Dispensed today")} value={dispensedToday} icon={CalendarCheck} />
        <StatCard label={t("Low-stock medicines")} value={low.length} icon={AlertTriangle} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`${t("Waiting to be dispensed")} (${pending.length})`} actions={<More href="/pharmacist/pharmacy">{t("Open pharmacy")}</More>}>
          {pending.length === 0 ? <p className="text-sm text-muted-foreground">{t("Nothing waiting.")}</p> : (
            <ul className="divide-y text-sm">
              {pending.slice(0, 6).map((r) => <li key={r.id} className="py-2"><span className="font-medium">{n.patient(r.patientId)}</span> <span className="text-xs text-muted-foreground">· {r.id} · {r.items.length} {t("item(s)")}</span></li>)}
            </ul>
          )}
        </Panel>
        <Panel title={t("Low stock")}>
          {low.length === 0 ? <p className="text-sm text-muted-foreground">{t("Stock levels are fine.")}</p> : (
            <ul className="divide-y text-sm">{low.map((m) => <li key={m.id} className="flex justify-between py-2"><span>{m.name} {m.strength}</span><span className="font-medium text-danger">{m.stock} {t("left")}</span></li>)}</ul>
          )}
        </Panel>
      </div>
    </PageContainer>
  );
}
