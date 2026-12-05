import { useMemo } from "react";
import { format, subDays } from "date-fns";
import { Activity, CalendarCheck, CircleDollarSign, Clock, Download, Pill, RotateCcw, Stethoscope, Users } from "lucide-react";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { UserAvatar } from "@/components/common/user-avatar";
import { useT } from "@/lib/i18n";
import { downloadText } from "@/lib/hospital-download";
import { formatBDT } from "@/lib/format";
import { toYmd } from "@/lib/hospital-calendar";
import { todayYmd, ymd } from "@/lib/hospital-scheduling";
import { STATUS_LABEL } from "@/services/hospital/appointments";
import { invoiceTotal } from "@/services/hospital/billing";
import { getHospital, resetHospitalData, useHospital, useSession } from "@/services/hospital/store";

function Bars({ rows, money }: { rows: [string, number][]; money?: boolean }) {
  const t = useT();
  const max = Math.max(1, ...rows.map((r) => r[1]));
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{t("No data yet.")}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map(([label, v]) => (
        <li key={label} className="text-sm">
          <div className="flex justify-between gap-2"><span className="truncate">{label}</span><span className="font-medium tabular-nums">{money ? formatBDT(v) : v}</span></div>
          <div className="mt-1 h-2 rounded bg-muted"><div className="h-2 rounded bg-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
const tally = <T,>(items: T[], key: (t: T) => string): [string, number][] => {
  const m = new Map<string, number>();
  items.forEach((i) => m.set(key(i), (m.get(key(i)) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};
const lastDays = (n: number) => Array.from({ length: n }, (_, i) => ymd(subDays(new Date(), n - 1 - i)));
const dayLabel = (d: string) => format(new Date(`${d}T00:00:00`), "EEE dd");
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function buildTimeAnalytics(items: { date: string; time: string; status: string }[]) {
  const active = items.filter((a) => !["cancelled", "rejected", "rescheduled"].includes(a.status));
  const buckets = [
    { window: "Morning (08–12)", count: 0 },
    { window: "Afternoon (12–16)", count: 0 },
    { window: "Evening (16–20)", count: 0 },
  ];
  const byDay = WEEKDAY_NAMES.map((day) => ({ day, count: 0 }));

  active.forEach((a) => {
    const hour = Number((a.time ?? "09:00").split(":")[0]) || 9;
    if (hour < 12) buckets[0]!.count += 1;
    else if (hour < 16) buckets[1]!.count += 1;
    else buckets[2]!.count += 1;

    const dow = new Date(`${a.date}T00:00:00`).getDay();
    if (!Number.isNaN(dow) && byDay[dow]) byDay[dow]!.count += 1;
  });

  const peakWindow = [...buckets].sort((a, b) => b.count - a.count)[0];
  const peakDay = [...byDay].sort((a, b) => b.count - a.count)[0];
  return { buckets, byDay, peakWindow, peakDay };
}

function PeakCharts({ items }: { items: { date: string; time: string; status: string }[] }) {
  const t = useT();
  const { buckets, byDay, peakWindow, peakDay } = useMemo(() => buildTimeAnalytics(items), [items]);
  return (
    <>
      <Panel
        title={t("Peak booking hours")}
        description={peakWindow && peakWindow.count > 0 ? `${t("Busiest window")}: ${peakWindow.window} (${peakWindow.count})` : undefined}
      >
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="window" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel
        title={t("Busiest days of week")}
        description={peakDay && peakDay.count > 0 ? `${t("Busiest day")}: ${peakDay.day} (${peakDay.count})` : undefined}
      >
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDay} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </>
  );
}

function useStore() {
  return {
    patients: useHospital((s) => s.patients), doctors: useHospital((s) => s.doctors), appts: useHospital((s) => s.appointments),
    invoices: useHospital((s) => s.invoices), payments: useHospital((s) => s.payments), labOrders: useHospital((s) => s.labOrders),
    labTests: useHospital((s) => s.labTests), medicines: useHospital((s) => s.medicines), prescriptions: useHospital((s) => s.prescriptions),
  };
}

function AdminReports() {
  const t = useT();
  const s = useStore();
  const live = s.invoices.filter((i) => i.status !== "void");
  const billed = live.reduce((t, i) => t + invoiceTotal(i), 0);
  const collected = live.reduce((t, i) => t + i.paid, 0);
  const cutoff = subDays(new Date(), 30).toISOString();
  const apptDoctor = (id: string | null) => s.appts.find((a) => a.id === id)?.doctorId;
  const perDoctor = s.doctors.map((d) => {
    const mine = s.appts.filter((a) => a.doctorId === d.id);
    const revenue = live.filter((i) => apptDoctor(i.appointmentId) === d.id).reduce((t, i) => t + invoiceTotal(i), 0);
    return { d, total: mine.filter((a) => !["cancelled", "rejected", "rescheduled"].includes(a.status)).length, done: mine.filter((a) => a.status === "completed").length, revenue };
  });
  const week = lastDays(7).map((d) => [dayLabel(d), s.appts.filter((a) => a.date === d && !["cancelled", "rejected", "rescheduled"].includes(a.status)).length] as [string, number]);
  return (
    <PageContainer>
      <PageHeader title={t("Reports")} subtitle={t("Hospital-wide statistics from the shared demo data.")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Patients")} value={s.patients.length} hint={`${s.patients.filter((p) => p.registeredAt > cutoff).length} ${t("new in 30 days")}`} icon={Users} />
        <StatCard label={t("Appointments")} value={s.appts.length} icon={CalendarCheck} />
        <StatCard label={t("Collected")} value={formatBDT(collected)} icon={CircleDollarSign} />
        <StatCard label={t("Outstanding")} value={formatBDT(billed - collected)} icon={Clock} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <PeakCharts items={s.appts} />
        <Panel title={t("Appointments — last 7 days")}><Bars rows={week} /></Panel>
        <Panel title={t("Appointments by status")}><Bars rows={tally(s.appts, (a) => STATUS_LABEL[a.status])} /></Panel>
        <Panel title={t("Patients by gender")}><Bars rows={tally(s.patients, (p) => p.gender)} /></Panel>
        <Panel title={t("Revenue by payment method")}><Bars money rows={[...s.payments.reduce((m, p) => m.set(p.method, (m.get(p.method) ?? 0) + p.amount), new Map<string, number>()).entries()]} /></Panel>
        <Panel title={t("Doctor performance")} className="lg:col-span-2">
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t("Doctor")}</th><th>{t("Appointments")}</th><th>{t("Completed")}</th><th className="text-right">{t("Billed")}</th></tr></thead>
            <tbody>{perDoctor.map(({ d, total, done, revenue }) => <tr key={d.id} className="border-t"><td className="py-2 font-medium"><span className="inline-flex items-center gap-2"><UserAvatar name={d.name} className="size-7" />{d.name}</span></td><td>{total}</td><td>{done}</td><td className="text-right tabular-nums">{formatBDT(revenue)}</td></tr>)}</tbody>
          </table></div>
        </Panel>
        <Panel title={t("Test activity — most ordered")}><Bars rows={tally(s.labOrders, (o) => s.labTests.find((x) => x.id === o.testId)?.name ?? t("Test")).slice(0, 6)} /></Panel>
        <Panel title={t("Lab orders by stage")}><Bars rows={tally(s.labOrders, (o) => o.status.replace("-", " "))} /></Panel>
      </div>
    </PageContainer>
  );
}

function ReceptionReports() {
  const t = useT();
  const s = useStore();
  const today = todayYmd();
  const todays = s.appts.filter((a) => a.date === today);
  const collectedToday = s.payments.filter((p) => toYmd(new Date(p.at)) === today).reduce((t, p) => t + p.amount, 0);
  const live = s.invoices.filter((i) => i.status !== "void");
  const outstanding = live.reduce((t, i) => t + invoiceTotal(i) - i.paid, 0);
  const low = s.medicines.filter((m) => m.active && m.stock <= m.lowStockAt);
  return (
    <PageContainer>
      <PageHeader title={t("Operational reports")} subtitle={t("Today at a glance.")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Today's appointments")} value={todays.length} icon={CalendarCheck} />
        <StatCard label={t("Pending requests")} value={s.appts.filter((a) => a.status === "pending").length} icon={Clock} />
        <StatCard label={t("Collected today")} value={formatBDT(collectedToday)} icon={CircleDollarSign} />
        <StatCard label={t("Outstanding")} value={formatBDT(outstanding)} icon={Activity} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Today by status")}><Bars rows={tally(todays, (a) => STATUS_LABEL[a.status])} /></Panel>
        <Panel title={t("Lab orders in progress")}><Bars rows={tally(s.labOrders.filter((o) => o.status !== "delivered"), (o) => o.status.replace("-", " "))} /></Panel>
        <Panel title={t("Low-stock medicines")}>{low.length === 0 ? <p className="text-sm text-muted-foreground">{t("Stock levels are fine.")}</p> : <Bars rows={low.map((m) => [m.name, m.stock] as [string, number])} />}</Panel>
      </div>
    </PageContainer>
  );
}

function DoctorReports() {
  const t = useT();
  const session = useSession();
  const s = useStore();
  const me = session?.userId;
  const mine = useMemo(() => s.appts.filter((a) => a.doctorId === me), [s.appts, me]);
  const week = lastDays(7).map((d) => [dayLabel(d), mine.filter((a) => a.date === d && a.status === "completed").length] as [string, number]);
  const rx = s.prescriptions.filter((r) => r.doctorId === me && r.status === "final").length;
  const labs = s.labOrders.filter((o) => o.doctorId === me);
  return (
    <PageContainer>
      <PageHeader title={t("My statistics")} subtitle={t("Personal numbers only.")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("My appointments")} value={mine.length} icon={CalendarCheck} />
        <StatCard label={t("Completed")} value={mine.filter((a) => a.status === "completed").length} icon={Stethoscope} />
        <StatCard label={t("Prescriptions")} value={rx} icon={Pill} />
        <StatCard label={t("Lab orders")} value={labs.length} icon={Activity} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <PeakCharts items={mine} />
        <Panel title={t("Completed — last 7 days")}><Bars rows={week} /></Panel>
        <Panel title={t("My appointments by status")}><Bars rows={tally(mine, (a) => STATUS_LABEL[a.status])} /></Panel>
        <Panel title={t("My lab orders by stage")}><Bars rows={tally(labs, (o) => o.status.replace("-", " "))} /></Panel>
      </div>
    </PageContainer>
  );
}

export function ReportsPage({ role }: { role: "admin" | "reception" | "doctor" }) {
  return role === "admin" ? <AdminReports /> : role === "reception" ? <ReceptionReports /> : <DoctorReports />;
}

/* ------------------------------------------------------------------ settings (admin) */
export function SettingsPage() {
  const t = useT();
  const s = useStore();
  const counts: [string, number][] = [[t("Patients"), s.patients.length], [t("Doctors"), s.doctors.length], [t("Appointments"), s.appts.length], [t("Invoices"), s.invoices.length], [t("Lab orders"), s.labOrders.length], [t("Prescriptions"), s.prescriptions.length]];
  return (
    <PageContainer>
      <PageHeader title={t("Settings")} subtitle={t("Demo data tools.")} demo={false} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Demo data")} description={t("Everything is stored in this browser's localStorage.")}>
          <ul className="mb-4 grid grid-cols-2 gap-1 text-sm">{counts.map(([l, v]) => <li key={l} className="flex justify-between border-b py-1"><span className="text-muted-foreground">{l}</span><span className="font-medium">{v}</span></li>)}</ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-1.5" onClick={() => downloadText(`saathi-demo-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(getHospital(), null, 2))}><Download className="size-4" /> {t("Export JSON")}</Button>
            <Button variant="outline" className="gap-1.5 text-danger" onClick={() => { if (window.confirm(t("Reset all demo data to the sample records?"))) { resetHospitalData(); toast.success(t("Demo data reset")); } }}><RotateCcw className="size-4" /> {t("Reset demo data")}</Button>
          </div>
        </Panel>
        <Panel title={t("About this demo")}>
          <p className="text-sm text-muted-foreground">{t("This is a frontend-only demo. Data is shared between roles in the same browser only. It does not sync across devices and has no real authentication or medical-data protection — those need a backend. Medicine names are sample data; real treatment decisions are the doctor's.")}</p>
        </Panel>
      </div>
    </PageContainer>
  );
}
