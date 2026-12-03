/**
 * AI screens — STATIC MOCKUPS (Round 1).
 * Nothing here runs a model, scoring rule, prediction or API call. Every result below is a fixed,
 * hard-coded sample so judges can see the intended UI. Real AI logic is built after Dec 11, 2026, 12:00 PM.
 */
import { useState, type ReactNode } from "react";
import { AlertTriangle, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { cn } from "@/lib/utils";
import { useLang, useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ shared */
export function AiNote() {
  const t = useT();
  return (
    <div className="flex items-start gap-2 rounded-lg border border-dashed border-teal/40 bg-teal-soft px-3 py-2 text-xs text-teal-soft-foreground">
      <Sparkles className="mt-0.5 size-3.5 shrink-0" />
      <p>
        <span className="font-semibold">{t("Static mockup")}. </span>
        {t("Sample output only. Real AI is not connected yet. A doctor or staff member will always confirm before anything enters the record.")}
      </p>
    </div>
  );
}

const TONE = {
  good: "bg-success-soft text-success",
  warn: "bg-warning-soft text-warning",
  bad: "bg-danger-soft text-danger",
} as const;

function Pill({ tone, children }: { tone: keyof typeof TONE; children: ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", TONE[tone])}>{children}</span>;
}

/* ------------------------------------------------------------------ 1. symptom check (fixed samples) */
interface SampleResult {
  en: string;
  bn: string;
  dept: string;
  urgency: "routine" | "soon" | "emergency";
  note: { en: string; bn: string };
  doctors: { name: string; qualification: string }[];
}

const SAMPLES: SampleResult[] = [
  { en: "fever and cough for 3 days", bn: "৩ দিন ধরে জ্বর ও কাশি", dept: "Medicine", urgency: "routine",
    note: { en: "General medicine is the best first stop.", bn: "সাধারণ মেডিসিন বিভাগ প্রথম ধাপে সবচেয়ে ভালো।" },
    doctors: [{ name: "Dr. Sample One", qualification: "MBBS, FCPS (Medicine)" }, { name: "Dr. Sample Two", qualification: "MBBS, MD" }] },
  { en: "itchy rash on my arm", bn: "হাতে চুলকানি ও র‍্যাশ", dept: "Dermatology", urgency: "routine",
    note: { en: "A skin specialist is the right fit.", bn: "ত্বকের বিশেষজ্ঞ সবচেয়ে উপযুক্ত।" },
    doctors: [{ name: "Dr. Sample Three", qualification: "MBBS, DDV" }] },
  { en: "chest pain when walking", bn: "হাঁটলে বুকে ব্যথা", dept: "Cardiology", urgency: "emergency",
    note: { en: "Chest pain can be serious. Do not wait for an appointment.", bn: "বুকে ব্যথা গুরুতর হতে পারে। অ্যাপয়েন্টমেন্টের জন্য অপেক্ষা করবেন না।" },
    doctors: [] },
];

const URGENCY = {
  routine: { label: "Routine", tone: "good" },
  soon: { label: "See a doctor soon", tone: "warn" },
  emergency: { label: "Emergency", tone: "bad" },
} as const;

export function TriagePage() {
  const t = useT();
  const lang = useLang();
  const [text, setText] = useState("");
  const [result, setResult] = useState<SampleResult | null>(null);
  const u = result ? URGENCY[result.urgency] : null;

  return (
    <PageContainer>
      <PageHeader
        title={t("AI symptom check")}
        subtitle={t("Describe how you feel in Bangla or English. We suggest a department, a doctor and how urgent it is.")}
      />
      <AiNote />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Your symptoms")}>
          <Textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("e.g. fever and cough for 3 days")} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={() => setResult(SAMPLES[0] ?? null)} disabled={!text.trim()}>{t("Check symptoms")}</Button>
            <span className="text-xs text-muted-foreground">{t("Try an example")}:</span>
            {SAMPLES.map((e) => (
              <Button key={e.en} variant="outline" size="sm" className="h-7 text-xs" onClick={() => { setText(lang === "bn" ? e.bn : e.en); setResult(e); }}>
                {lang === "bn" ? e.bn : e.en}
              </Button>
            ))}
          </div>
        </Panel>

        <Panel title={t("Suggested")}>
          {!result || !u ? (
            <p className="py-8 text-center text-sm text-muted-foreground">—</p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted-foreground">{t("Department")}:</span>
                <span className="font-semibold">{result.dept}</span>
                <span className="text-muted-foreground">{t("Urgency")}:</span>
                <Pill tone={u.tone}>{t(u.label)}</Pill>
              </div>
              <p className="text-sm">{lang === "bn" ? result.note.bn : result.note.en}</p>
              {result.urgency === "emergency" ? (
                <div className="flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  {t("Go to the nearest emergency department or call 999 now.")}
                </div>
              ) : (
                <div>
                  <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t("Suggested doctors")}</h3>
                  <ul className="space-y-2">
                    {result.doctors.map((d) => (
                      <li key={d.name} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
                        <span><span className="font-medium">{d.name}</span> <span className="text-muted-foreground">· {d.qualification}</span></span>
                        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => toast.info("Mockup only")}>{t("Book this doctor")}</Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-xs text-muted-foreground">{t("This is not a diagnosis.")}</p>
            </div>
          )}
        </Panel>
      </div>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ 2. digitiser (fixed sample fields) */
const RX_SAMPLE = [
  { medicine: "Medicine A", dose: "500 mg", frequency: "1+0+1", duration: "7 days" },
  { medicine: "Medicine C", dose: "5 mg", frequency: "0+0+1", duration: "14 days" },
];
const LAB_SAMPLE = [
  { test: "Hemoglobin", value: "12.8", unit: "g/dL", range: "12.0 - 15.5" },
  { test: "WBC count", value: "7,400", unit: "/µL", range: "4,000 - 11,000" },
  { test: "Platelets", value: "2,10,000", unit: "/µL", range: "1,50,000 - 4,50,000" },
];

function SampleImage({ label }: { label: string }) {
  return (
    <div className="grid h-40 place-items-center rounded-lg border border-dashed bg-muted/40 text-center text-xs text-muted-foreground">
      <div><ScanLine className="mx-auto mb-1 size-6" />{label}<br />(sample image)</div>
    </div>
  );
}

/** Visual progress bar only — it just animates, nothing is read from the image. */
function useFakeScan() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const start = () => {
    setDone(false);
    setPct(5);
    let p = 5;
    const id = setInterval(() => {
      p += 20;
      setPct(Math.min(p, 100));
      if (p >= 100) { clearInterval(id); setDone(true); }
    }, 250);
  };
  return { pct, done, start, reset: () => { setPct(0); setDone(false); } };
}

export function DigitiserPage({ labConfirm: _labConfirm = false }: { labConfirm?: boolean }) {
  const t = useT();
  const rxScan = useFakeScan();
  const labScan = useFakeScan();

  return (
    <PageContainer>
      <PageHeader
        title={t("AI digitiser")}
        subtitle="Turn a photo of a paper prescription or lab report into structured fields. Staff check and confirm."
      />
      <AiNote />
      <Tabs defaultValue="rx">
        <TabsList>
          <TabsTrigger value="rx">{t("Prescription")}</TabsTrigger>
          <TabsTrigger value="lab">{t("Lab report")}</TabsTrigger>
        </TabsList>

        <TabsContent value="rx" className="mt-4 grid gap-6 lg:grid-cols-2">
          <Panel title={t("Scan sample image")}>
            <SampleImage label="Handwritten prescription" />
            <Button className="mt-3 gap-2" onClick={rxScan.start}><ScanLine className="size-4" />{t("Scan sample image")}</Button>
            {rxScan.pct > 0 && <Progress value={rxScan.pct} className="mt-3" />}
          </Panel>
          <Panel title={t("Extracted fields")}>
            {!rxScan.done ? <p className="py-8 text-center text-sm text-muted-foreground">—</p> : (
              <div className="space-y-3">
                {RX_SAMPLE.map((r, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["medicine", "dose", "frequency", "duration"] as const).map((k) => (
                      <Input key={k} defaultValue={r[k]} aria-label={k} />
                    ))}
                  </div>
                ))}
                <Button className="gap-2" onClick={() => { toast.success("Mockup only — nothing is saved."); rxScan.reset(); }}>
                  <ShieldCheck className="size-4" />{t("Confirm")}
                </Button>
              </div>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="lab" className="mt-4 grid gap-6 lg:grid-cols-2">
          <Panel title={t("Scan sample image")}>
            <SampleImage label="Printed lab report" />
            <Button className="mt-3 gap-2" onClick={labScan.start}><ScanLine className="size-4" />{t("Scan sample image")}</Button>
            {labScan.pct > 0 && <Progress value={labScan.pct} className="mt-3" />}
          </Panel>
          <Panel title={t("Extracted fields")}>
            {!labScan.done ? <p className="py-8 text-center text-sm text-muted-foreground">—</p> : (
              <div className="space-y-3">
                {LAB_SAMPLE.map((r, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["test", "value", "unit", "range"] as const).map((k) => (
                      <Input key={k} defaultValue={r[k]} aria-label={k} />
                    ))}
                  </div>
                ))}
                <Button className="gap-2" onClick={() => { toast.success("Mockup only — nothing is saved."); labScan.reset(); }}>
                  <ShieldCheck className="size-4" />{t("Confirm")}
                </Button>
              </div>
            )}
          </Panel>
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}

/* ------------------------------------------------------------------ 3. no-show risk (fixed sample rows) */
const RISK_ROWS = [
  { patient: "Sample Patient A", doctor: "Dr. Sample One", when: "Mon · 10:30 AM", level: "high", pct: 72, action: "Call and SMS; consider one controlled overbooking" },
  { patient: "Sample Patient B", doctor: "Dr. Sample Two", when: "Mon · 11:00 AM", level: "medium", pct: 41, action: "SMS reminder the day before" },
  { patient: "Sample Patient C", doctor: "Dr. Sample One", when: "Tue · 09:30 AM", level: "medium", pct: 33, action: "SMS reminder the day before" },
  { patient: "Sample Patient D", doctor: "Dr. Sample Three", when: "Tue · 04:00 PM", level: "low", pct: 14, action: "Standard reminder" },
  { patient: "Sample Patient E", doctor: "Dr. Sample Two", when: "Wed · 12:00 PM", level: "low", pct: 10, action: "Standard reminder" },
] as const;

const RISK_TONE = { low: "good", medium: "warn", high: "bad" } as const;
const RISK_LABEL = { low: "Low", medium: "Medium", high: "High" } as const;

function RiskTable({ limit }: { limit?: number }) {
  const t = useT();
  const rows = RISK_ROWS.slice(0, limit ?? RISK_ROWS.length);
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("Patient")}</TableHead><TableHead>{t("Doctor")}</TableHead><TableHead>Date</TableHead>
            <TableHead>{t("No-show risk")}</TableHead><TableHead>Suggested action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.patient}>
              <TableCell className="font-medium">{r.patient}</TableCell>
              <TableCell>{r.doctor}</TableCell>
              <TableCell className="whitespace-nowrap">{r.when}</TableCell>
              <TableCell><Pill tone={RISK_TONE[r.level]}>{t(RISK_LABEL[r.level])} · {r.pct}%</Pill></TableCell>
              <TableCell className="text-xs text-muted-foreground">{r.action}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function NoShowPage() {
  const t = useT();
  return (
    <PageContainer>
      <PageHeader title={t("No-show risk")} subtitle="Upcoming bookings ranked by how likely the patient is to miss the visit (sample data)." />
      <AiNote />
      <RiskTable />
    </PageContainer>
  );
}

/** Compact version shown under the live OPD queue. */
export function NoShowPanel() {
  const t = useT();
  return (
    <Panel title={<span className="inline-flex items-center gap-2"><Sparkles className="size-3.5 text-teal" />{t("No-show risk")}</span>} description="Top 5 upcoming bookings (static sample)" bodyClassName="p-3">
      <RiskTable limit={5} />
    </Panel>
  );
}

/* ------------------------------------------------------------------ 4. medicine stock forecast (fixed sample rows) */
const STOCK_ROWS = [
  { name: "Medicine A", detail: "500 mg · tablet", stock: 40, perDay: 8.0, days: 5, restock: 200 },
  { name: "Medicine B", detail: "250 mg · capsule", stock: 90, perDay: 7.5, days: 12, restock: 140 },
  { name: "Medicine C", detail: "5 mg · tablet", stock: 210, perDay: 6.0, days: 35, restock: 0 },
  { name: "Medicine D", detail: "10 ml · syrup", stock: 150, perDay: 3.0, days: 50, restock: 0 },
] as const;

export function StockForecastPage() {
  const t = useT();
  const lang = useLang();
  return (
    <PageContainer>
      <PageHeader title={t("Medicine stock forecast")} subtitle="Days of stock left (static sample data)." />
      <AiNote />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("Medicine")}</TableHead><TableHead>{t("Stock")}</TableHead><TableHead>Per day</TableHead>
              <TableHead className="min-w-40">{t("Days left")}</TableHead><TableHead>{t("Suggested restock")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {STOCK_ROWS.map((r) => {
              const tone: keyof typeof TONE = r.days < 7 ? "bad" : r.days < 14 ? "warn" : "good";
              return (
                <TableRow key={r.name}>
                  <TableCell className="font-medium">{r.name} <span className="text-muted-foreground">{r.detail}</span></TableCell>
                  <TableCell>{r.stock}</TableCell>
                  <TableCell>{r.perDay.toFixed(1)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={Math.min(100, (r.days / 30) * 100)} className="h-1.5 w-20" />
                      <Pill tone={tone}>{r.days} {lang === "bn" ? "দিন" : "d"}</Pill>
                    </div>
                  </TableCell>
                  <TableCell>{r.restock > 0 ? `+${r.restock}` : "—"}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}
