import { useMemo, useState } from "react";
import { subDays } from "date-fns";
import { Activity, Building2, CalendarCheck, Check, Clock, Handshake, Pill as PillIcon, Repeat, TestTube2, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { useHospital } from "@/services/hospital/store";
import { Pill, SampleNote } from "./network-ui";

const pct = (a: number, b: number) => (b === 0 ? "—" : `${Math.round((a / b) * 100)}%`);

/** Metrics the prototype can really calculate come from the store. The rest are labelled illustrative or not measured. */
function Measured({ children }: { children?: string }) {
  const t = useT();
  return <Pill tone="success">{t(children ?? "Calculated from prototype data")}</Pill>;
}

export function ImpactDashboardPage() {
  const t = useT();
  const s = useHospital((x) => x);
  const [range, setRange] = useState("90");
  const since = useMemo(() => subDays(new Date(), Number(range)).toISOString(), [range]);
  const refs = useMemo(() => s.referrals.filter((r) => r.createdAt >= since), [s.referrals, since]);
  const done = refs.filter((r) => r.status === "completed").length;
  const decided = s.appointments.filter((a) => ["completed", "no-show"].includes(a.status));
  const attended = decided.filter((a) => a.status === "completed").length;
  const fuTasks = s.careTasks.filter((c) => c.kind === "follow-up" && c.status !== "scheduled");
  const fuDone = fuTasks.filter((c) => c.status === "done").length;
  const pendingRefs = s.referrals.filter((r) => ["sent", "accepted", "scheduled"].includes(r.status)).length;

  const byArea = useMemo(() => {
    const m: Record<string, { area: string; clinics: number; referralsIn: number }> = {};
    s.clinics.forEach((c) => { const row = (m[c.area] ??= { area: c.area, clinics: 0, referralsIn: 0 }); row.clinics += 1; row.referralsIn += s.referrals.filter((r) => r.toClinicId === c.id).length; });
    return Object.values(m).sort((a, b) => b.referralsIn - a.referralsIn);
  }, [s.clinics, s.referrals]);

  const statusData = (["sent", "accepted", "scheduled", "consulted", "completed", "rejected"] as const).map((k) => ({ name: k, value: refs.filter((r) => r.status === k).length })).filter((d) => d.value > 0);
  const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--muted-foreground)"];

  // Clearly illustrative series: the prototype has no real weekly history, so this is a fixed sample shape.
  const sample = ["W1", "W2", "W3", "W4", "W5", "W6"].map((w, i) => ({ w, referrals: [4, 6, 7, 9, 11, 12][i] ?? 0 }));

  return (
    <PageContainer>
      <PageHeader title={t("Healthcare Impact Dashboard")} subtitle={t("What the network is changing, and how we would measure it.")} demo={false}
        actions={<Select value={range} onValueChange={setRange}><SelectTrigger className="w-[170px]" aria-label={t("Date range")}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="7">{t("Last 7 days")}</SelectItem><SelectItem value="30">{t("Last 30 days")}</SelectItem><SelectItem value="90">{t("Last 90 days")}</SelectItem></SelectContent></Select>} />
      <SampleNote>{t("Every number here comes from fictional sample records. None of it is a real healthcare outcome. Cards marked 'Not measured yet' need real clinic data after launch.")}</SampleNote>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Registered patients")} value={s.patients.length} icon={Users} hint={t("sample")} tone="sun" />
        <StatCard label={t("Participating clinics")} value={s.clinics.length} icon={Building2} hint={t("sample")} tone="jade" />
        <StatCard label={t("Connected pharmacies")} value={s.pharmacies.length} icon={PillIcon} hint={t("sample")} tone="pink" />
        <StatCard label={t("Completed referrals")} value={done} icon={Handshake} hint={`${t("in range")} · ${refs.length} ${t("total")}`} tone="jade" />
        <StatCard label={t("Referral completion rate")} value={pct(done, refs.length)} icon={Check} tone="blue" />
        <StatCard label={t("Pending referrals")} value={pendingRefs} icon={Activity} tone="flame" />
        <StatCard label={t("Appointment attendance")} value={pct(attended, decided.length)} icon={CalendarCheck} hint={`${attended}/${decided.length}`} tone="sun" />
        <StatCard label={t("Follow-up completion")} value={pct(fuDone, fuTasks.length)} icon={Repeat} hint={`${fuDone}/${fuTasks.length}`} tone="jade" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title={t("Average patient waiting time")} actions={<Pill tone="neutral">{t("Not measured yet")}</Pill>}>
          <div className="flex items-center gap-3 text-sm text-muted-foreground"><Clock className="size-5" aria-hidden />{t("Needs check-in and consultation timestamps from real clinics. Shown here so the metric is part of the design.")}</div>
        </Panel>
        <Panel title={t("Duplicate tests avoided")} actions={<Pill tone="neutral">{t("Not measured yet")}</Pill>}>
          <div className="flex items-center gap-3 text-sm text-muted-foreground"><TestTube2 className="size-5" aria-hidden />{t("We will only report this when shared reports can be matched to a repeated test. We do not estimate it.")}</div>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Referrals by status")} actions={<Measured />}>
          {statusData.length === 0 ? <p className="text-sm text-muted-foreground">{t("No referrals in this range.")}</p> : (
            <div className="flex flex-wrap items-center gap-6">
              <div className="size-44"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={72}>{statusData.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length] ?? "var(--chart-1)"} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
              <ul className="space-y-1.5 text-sm">{statusData.map((d, i) => <li key={d.name} className="flex items-center gap-2"><span className="size-2.5 rounded-sm" style={{ background: COLORS[i % COLORS.length] }} aria-hidden />{d.name} <b className="tabular-nums">{d.value}</b></li>)}</ul>
            </div>
          )}
        </Panel>
        <Panel title={t("Weekly referrals (illustrative shape)")} actions={<Pill tone="warning">{t("Illustrative")}</Pill>}>
          <div className="h-44"><ResponsiveContainer width="100%" height="100%"><BarChart data={sample}><CartesianGrid vertical={false} strokeDasharray="3 3" /><XAxis dataKey="w" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="referrals" fill="var(--chart-2)" radius={4} /></BarChart></ResponsiveContainer></div>
          <p className="mt-2 text-xs text-muted-foreground">{t("A made-up trend to show the chart layout. It is not data.")}</p>
        </Panel>
      </div>

      <Panel title={t("Geographic summary (Chattogram areas)")} actions={<Measured />} bodyClassName="p-0">
        <Table><TableHeader><TableRow><TableHead>{t("Area")}</TableHead><TableHead className="text-right">{t("Clinics")}</TableHead><TableHead className="text-right">{t("Referrals received")}</TableHead></TableRow></TableHeader>
          <TableBody>{byArea.map((r) => <TableRow key={r.area}><TableCell>{r.area}</TableCell><TableCell className="text-right tabular-nums">{r.clinics}</TableCell><TableCell className="text-right tabular-nums">{r.referralsIn}</TableCell></TableRow>)}</TableBody></Table>
      </Panel>
    </PageContainer>
  );
}

/* ============================================================ pricing prototype (no validated prices) */
const PLANS = [
  { id: "community", name: "Community Clinic", for: "Small independent clinics", features: ["Care Passport for every patient", "Send and receive referrals", "CareLoop reminders", "Bangla-first patient app"] },
  { id: "specialist", name: "Specialist Clinic", for: "Specialists who receive referrals", features: ["Everything in Community", "Referral inbox and scheduling", "Outcome summaries back to the referring doctor", "Optional premium analytics"] },
  { id: "multi", name: "Multi-branch", for: "Clinic groups and small hospitals", features: ["Everything in Specialist", "Several branches under one account", "Cross-branch impact dashboard", "Priority onboarding"] },
  { id: "pharmacy", name: "Pharmacy", for: "Pharmacies sharing stock status", features: ["Medicine availability listing", "Patient availability requests", "Stock update history", "Freshness tracking"] },
];

export function PricingPage() {
  const t = useT();
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [chosen, setChosen] = useState("community");
  return (
    <PageContainer>
      <PageHeader title={t("Plans & Pricing")} subtitle={t("Subscription tiers for clinics and pharmacies. Patients keep free access to their Care Passport.")} demo={false} />
      <SampleNote>{t("Prices are not set yet. They will be decided after we talk to clinics and pharmacies, so no amounts are shown.")}</SampleNote>
      <div className="inline-flex rounded-lg border bg-card p-1" role="group" aria-label={t("Billing period")}>
        {(["monthly", "yearly"] as const).map((b) => (
          <Button key={b} size="sm" variant={billing === b ? "default" : "ghost"} aria-pressed={billing === b} onClick={() => setBilling(b)}>{t(b === "monthly" ? "Monthly" : "Yearly")}</Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => (
          <article key={p.id} className={cn("flex flex-col rounded-xl border bg-card p-5 shadow-card", chosen === p.id && "ring-2 ring-teal")}>
            <h3 className="text-base font-semibold">{t(p.name)}</h3>
            <p className="text-xs text-muted-foreground">{t(p.for)}</p>
            <div className="my-4 rounded-lg bg-muted/50 px-3 py-2 text-sm"><span className="font-medium">{t("Price: to be validated")}</span><span className="block text-xs text-muted-foreground">{billing === "monthly" ? t("billed monthly") : t("billed yearly")}</span></div>
            <ul className="flex-1 space-y-2 text-sm">{p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />{t(f)}</li>)}</ul>
            <Button className="mt-5" variant={chosen === p.id ? "default" : "outline"} onClick={() => setChosen(p.id)}>{chosen === p.id ? t("Selected") : t("Select plan")}</Button>
          </article>
        ))}
      </div>
      <Panel title={t("Principles")}>
        <ul className="grid gap-2 text-sm sm:grid-cols-2"><li>{t("Patients never pay to hold or share their own records.")}</li><li>{t("Clinics and pharmacies pay for the network tools they use.")}</li><li>{t("Premium analytics stay optional.")}</li><li>{t("Prices will be tested with real clinics before launch.")}</li></ul>
      </Panel>
    </PageContainer>
  );
}
