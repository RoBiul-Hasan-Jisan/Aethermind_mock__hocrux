import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Copy, Droplet, FileScan, Lock, Printer, QrCode, ScanLine, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel } from "@/components/common/page";
import { UserAvatar } from "@/components/common/user-avatar";
import { run } from "@/components/hospital/appt-ui";
import { useT } from "@/lib/i18n";
import {
  activeConsent, clinicName, clinicOfDoctor, consentState, emergencyQrOn, passportId, patientByPassport, recordAccess, requestConsent,
  respondConsent, revokeConsent, setEmergencyQr,
} from "@/services/hospital/network";
import { getHospital, useHospital, useSession } from "@/services/hospital/store";
import type { ConsentScope } from "@/types/network";
import { buildPassportTimeline, ConsentPill, PassportQr, PassportTimeline, Pill, SampleNote, usePatient, usePatientSession } from "./network-ui";

const SCOPE_LABEL: Record<ConsentScope, string> = { history: "Visit history & notes", prescriptions: "Prescriptions", labs: "Lab reports" };
const when = (iso: string) => format(new Date(iso), "dd MMM yyyy, p");

/* ============================================================ patient: My Care Passport */
export function CarePassportPage() {
  const t = useT();
  const pid = usePatientSession();
  const p = usePatient(pid);
  const s = useHospital((x) => x);
  const [ocrOpen, setOcrOpen] = useState(false);
  const events = useMemo(() => buildPassportTimeline(s, pid), [s, pid]);
  if (!p) return <PageContainer><EmptyState icon={QrCode} title={t("No patient selected")} /></PageContainer>;
  const code = passportId(p.id);
  const qrOn = emergencyQrOn(s, p.id);
  const conditions = p.currentMedications || "None recorded";
  const activeCount = s.consents.filter((c) => c.patientId === p.id && consentState(c) === "active").length;
  return (
    <PageContainer>
      <PageHeader
        title={t("My Care Passport")}
        subtitle={t("One health identity that follows you to any connected clinic. You decide who sees what.")}
        demo={false}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 border-2 border-edge font-bold" onClick={() => setOcrOpen(true)}>
              <FileScan className="size-4" aria-hidden /> {t("Paper Rx OCR (Preview)")}
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 border-2 border-edge font-bold" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden /> {t("Print card")}
            </Button>
          </div>
        }
      />
      <SampleNote />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border-2 border-edge bg-card px-4 py-2.5">
          <span className="grid size-8 place-items-center rounded-lg border-2 border-edge bg-pink text-night"><Droplet className="size-4" aria-hidden /></span>
          <div>
            <div className="text-[11px] font-bold text-muted-foreground uppercase">{t("Blood group")}</div>
            <div className="text-sm font-extrabold">{p.bloodGroup || "—"}</div>
          </div>
        </div>
        <div className={`flex items-center gap-3 rounded-xl border-2 border-edge px-4 py-2.5 ${p.allergies ? "bg-danger-soft" : "bg-card"}`}>
          <span className="grid size-8 place-items-center rounded-lg border-2 border-edge bg-sun text-night"><ShieldAlert className="size-4" aria-hidden /></span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-muted-foreground uppercase">{t("Allergies")}</div>
            <div className="truncate text-sm font-extrabold">{p.allergies || t("None recorded")}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border-2 border-edge bg-card px-4 py-2.5">
          <span className="grid size-8 place-items-center rounded-lg border-2 border-edge bg-jade text-night"><ShieldCheck className="size-4" aria-hidden /></span>
          <div>
            <div className="text-[11px] font-bold text-muted-foreground uppercase">{t("Active permissions")}</div>
            <div className="text-sm font-extrabold">{activeCount} {t("clinic(s)")}</div>
          </div>
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border bg-card shadow-card" aria-label="Care Passport card">
            <div className="flex items-center justify-between bg-primary px-5 py-3 text-primary-foreground">
              <span className="text-xs font-semibold tracking-wide uppercase">Saathi Care Passport</span>
              <ShieldCheck className="size-4" aria-hidden />
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto]">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <UserAvatar name={p.name} className="size-11" />
                  <div>
                    <div className="text-lg font-semibold leading-tight">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.age} {t("years")} · {p.gender}</div>
                  </div>
                </div>
                <div>
                  <div className="text-[11px] tracking-wide text-muted-foreground uppercase">{t("Passport ID")}</div>
                  <div className="flex items-center gap-2 font-mono text-sm font-semibold">
                    {code}
                    <Button variant="ghost" size="icon" className="size-7" aria-label={t("Copy passport ID")} onClick={() => { void navigator.clipboard?.writeText(code); toast.success(t("Passport ID copied")); }}><Copy className="size-3.5" /></Button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-sm"><Droplet className="size-4 text-danger" aria-hidden /> {t("Blood group")}: <b>{p.bloodGroup}</b></div>
              </div>
              <div className="justify-self-center"><PassportQr patientId={p.id} /></div>
            </div>
            <p className="border-t px-5 py-2.5 text-[11px] text-muted-foreground">{t("The QR only carries your passport ID. Details open only for people you allow.")}</p>
          </section>

          <Panel title={t("Emergency information")} description={qrOn ? t("Shown to clinic staff who scan your QR.") : t("Hidden: staff who scan your QR will not see this.")}>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Allergies")}</dt><dd className="text-right font-medium">{p.allergies || t("None recorded")}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Current medicines")}</dt><dd className="text-right font-medium">{conditions}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("Phone")}</dt><dd className="text-right font-medium">{p.phone}</dd></div>
            </dl>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3">
              <Label htmlFor="qr-on" className="text-sm">{t("Show emergency card when my QR is scanned")}</Label>
              <Switch id="qr-on" checked={qrOn} onCheckedChange={(v) => { setEmergencyQr(p.id, v); toast.success(v ? t("Emergency card visible") : t("Emergency card hidden")); }} />
            </div>
          </Panel>
        </div>

        <Panel title={t("My care timeline")} description={t("Visits, prescriptions, reports and referrals in one place.")}>
          <PassportTimeline events={events} />
        </Panel>
      </div>

      <Dialog open={ocrOpen} onOpenChange={setOcrOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("Paper Rx OCR (Preview)")}</DialogTitle>
            <DialogDescription>
              {t("Preview how Bangla + English prescription digitization will work in Round 3 (static mockup only — no AI API called).")}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border-2 border-edge bg-muted/40 p-4 text-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wide text-muted-foreground">Sample Paper Rx</span>
                <Pill tone="warning">Static Mockup</Pill>
              </div>
              <div className="space-y-1.5 rounded-lg border bg-card p-3 font-mono text-[11px] leading-relaxed">
                <div className="font-bold">Chattogram Community Clinic</div>
                <div>রোগী: {p.name} ({p.age}y)</div>
                <div className="border-t pt-1.5">Rx:</div>
                <div>1. Tab. Napa 500mg — ১+০+১ (৫ দিন)</div>
                <div>2. Cap. Seclo 20mg — ১+০+০ (খাবার আগে, ১৪ দিন)</div>
                <div className="border-t pt-1.5">Adv: CBC, RBS · Follow-up 14 days</div>
              </div>
            </div>
            <div className="rounded-xl border-2 border-edge bg-card p-4 text-xs">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold uppercase tracking-wide text-muted-foreground">{t("Simulated extraction output")}</span>
                <Pill tone="info">Round 3 Plan</Pill>
              </div>
              <dl className="space-y-2">
                <div>
                  <dt className="text-muted-foreground">Medicines parsed</dt>
                  <dd className="font-medium">Napa 500mg (1-0-1 × 5d), Seclo 20mg (1-0-0 before meal × 14d)</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Lab tests suggested</dt>
                  <dd className="font-medium">CBC, Random Blood Sugar (RBS)</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">CareLoop follow-up</dt>
                  <dd className="font-medium">Auto-scheduled in 14 days</dd>
                </div>
              </dl>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}

/* ============================================================ patient: Privacy & Permissions */
export function PrivacyPage() {
  const t = useT();
  const pid = usePatientSession();
  const allConsents = useHospital((s) => s.consents);
  const allLog = useHospital((s) => s.accessLog);
  const consents = allConsents.filter((c) => c.patientId === pid);
  const log = allLog.filter((a) => a.patientId === pid);
  const clinics = useHospital((s) => s.clinics);
  const [daysById, setDaysById] = useState<Record<string, string>>({});
  const getDays = (id: string) => daysById[id] ?? "30";
  const waiting = consents.filter((c) => c.status === "requested");
  const active = consents.filter((c) => consentState(c) === "active");
  const past = consents.filter((c) => !["requested", "active"].includes(consentState(c)));
  const scopes = (c: { scopes: ConsentScope[] }) => c.scopes.map((x) => t(SCOPE_LABEL[x])).join(", ");
  return (
    <PageContainer>
      <PageHeader title={t("Privacy & Permissions")} subtitle={t("Nobody sees your records unless you allow it. You can withdraw any permission at any time.")} demo={false} />
      <SampleNote />

      <Panel title={t("Waiting for your decision")} description={t("A clinic asked to see part of your record.")}>
        {waiting.length === 0 ? <p className="text-sm text-muted-foreground">{t("Nothing is waiting for you.")}</p> : (
          <ul className="space-y-3">
            {waiting.map((c) => (
              <li key={c.id} className="rounded-xl border border-warning/40 bg-warning-soft/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-medium">{clinicName(clinics, c.clinicId)}</div>
                    <div className="text-sm text-muted-foreground">{c.purpose} · {t("asked by")} {c.requestedBy}</div>
                    <div className="mt-1 text-sm">{t("Wants to see")}: <b>{scopes(c)}</b></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={getDays(c.id)} onValueChange={(v) => setDaysById((prev) => ({ ...prev, [c.id]: v }))}>
                      <SelectTrigger className="h-10 w-[150px]" aria-label={t("Allow for")}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">{t("Allow for 7 days")}</SelectItem>
                        <SelectItem value="30">{t("Allow for 30 days")}</SelectItem>
                        <SelectItem value="90">{t("Allow for 90 days")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="h-10" onClick={() => run(() => respondConsent(c.id, true, Number(getDays(c.id))), t("Permission given"))}>{t("Allow")}</Button>
                    <Button variant="outline" className="h-10" onClick={() => run(() => respondConsent(c.id, false), t("Request declined"))}>{t("Decline")}</Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t("Who can see my record now")}>
        {active.length === 0 ? <p className="text-sm text-muted-foreground">{t("No active permissions.")}</p> : (
          <ul className="divide-y">
            {active.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-medium">{clinicName(clinics, c.clinicId)}</div>
                  <div className="text-xs text-muted-foreground">{scopes(c)} · {t("until")} {c.expiresAt}</div>
                </div>
                <div className="flex items-center gap-2">
                  <ConsentPill c={c} />
                  <Button variant="outline" size="sm" onClick={() => run(() => revokeConsent(c.id), t("Permission withdrawn"))}>{t("Withdraw")}</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("Past requests")}>
          {past.length === 0 ? <p className="text-sm text-muted-foreground">{t("None yet.")}</p> : (
            <ul className="divide-y text-sm">
              {past.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span>{clinicName(clinics, c.clinicId)} <span className="text-xs text-muted-foreground">· {c.purpose}</span></span>
                  <ConsentPill c={c} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title={t("Access history")} description={t("Every time someone looked at your record.")}>
          {log.length === 0 ? <p className="text-sm text-muted-foreground">{t("No access yet.")}</p> : (
            <ul className="divide-y text-sm">
              {log.map((a) => (
                <li key={a.id} className="py-2.5">
                  <div className="font-medium">{a.actor} <span className="font-normal text-muted-foreground">· {clinicName(clinics, a.clinicId)}</span></div>
                  <div className="text-xs text-muted-foreground">{a.action} · {a.via} · {when(a.at)}</div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </PageContainer>
  );
}

/* ============================================================ doctor: Care Passport Scanner */
export function PassportScannerPage() {
  const t = useT();
  const session = useSession();
  const clinics = useHospital((s) => s.clinics);
  const patients = useHospital((s) => s.patients);
  const consents = useHospital((s) => s.consents);
  const state = useHospital((x) => x);
  const doctors = useHospital((s) => s.doctors);
  const me = doctors.find((d) => d.id === session?.userId);
  const clinic = clinicOfDoctor(clinics, session?.userId ?? "");
  const [code, setCode] = useState("");
  const [scanned, setScanned] = useState<string | null>(null);

  const patient = scanned ? patients.find((p) => p.id === scanned) : undefined;

  function scan(raw: string) {
    const p = patientByPassport(patients, raw);
    if (!p) { toast.error(t("No Care Passport found for this code.")); return; }
    if (!clinic) { toast.error(t("Your profile is not linked to a clinic.")); return; }
    const s = getHospital();
    const held = (["history", "prescriptions", "labs"] as ConsentScope[]).filter((sc) => activeConsent(s.consents, p.id, clinic.id, sc));
    recordAccess({
      patientId: p.id, clinicId: clinic.id, actor: me?.name ?? "Doctor", via: "QR scan",
      action: held.length ? `Scanned QR and opened ${held.map((h) => SCOPE_LABEL[h]).join(", ")}` : emergencyQrOn(s, p.id) ? "Scanned QR (emergency card only)" : "Scanned QR (nothing shown: patient hides emergency card)",
    });
    setScanned(p.id);
    setCode("");
  }

  const allowed = useMemo(() => {
    if (!patient || !clinic) return [] as ConsentScope[];
    return (["history", "prescriptions", "labs"] as ConsentScope[]).filter((sc) => activeConsent(consents, patient.id, clinic.id, sc));
  }, [patient, clinic, consents]);
  const pending = patient && clinic ? consents.find((c) => c.patientId === patient.id && c.clinicId === clinic.id && c.status === "requested") : undefined;
  const qrOn = patient ? emergencyQrOn(state, patient.id) : false;

  return (
    <PageContainer>
      <PageHeader title={t("Care Passport Scanner")} subtitle={t("Scan a patient's QR code. You only see what the patient has allowed.")} demo={false} />
      <SampleNote>{t("Camera scanning is not part of the prototype. Type a passport ID or tap a patient at the desk to simulate a scan.")}</SampleNote>
      <Panel title={t("Scan")} description={clinic ? `${t("Scanning as")} ${clinic.name}` : undefined}>
        <div className="grid gap-5 lg:grid-cols-[1fr_240px]">
          <div>
            <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); scan(code); }}>
              <div className="grid gap-1.5">
                <Label htmlFor="pp">{t("Passport ID")}</Label>
                <Input id="pp" className="w-64 font-mono" placeholder="SCP-1001-XX" value={code} onChange={(e) => setCode(e.target.value)} />
              </div>
              <Button type="submit" className="gap-1.5"><ScanLine className="size-4" /> {t("Simulate scan")}</Button>
            </form>
            <div className="mt-4">
              <div className="mb-1.5 text-xs text-muted-foreground">{t("Patients at the desk (sample)")}</div>
              <div className="flex flex-wrap gap-2">
                {patients.slice(0, 6).map((p) => (
                  <Button key={p.id} variant={scanned === p.id ? "default" : "outline"} size="sm" onClick={() => scan(passportId(p.id))}>{p.name} · <span className="ml-1 font-mono text-[11px]">{passportId(p.id)}</span></Button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-edge bg-muted/30 p-4 text-center">
            <div className="relative grid size-20 place-items-center rounded-xl border-2 border-edge bg-card">
              <QrCode className="size-10 text-foreground" aria-hidden />
            </div>
            <div className="mt-2 text-xs font-bold">{patient ? patient.name : t("Ready to scan")}</div>
            <div className="font-mono text-[11px] text-muted-foreground">{patient ? passportId(patient.id) : "SCP-XXXX-XX"}</div>
            {patient && (
              <div className="mt-1.5">
                <Pill tone={allowed.length > 0 ? "success" : "warning"}>
                  {allowed.length > 0 ? `${allowed.length} ${t("scope(s) unlocked")}` : t("Emergency card only")}
                </Pill>
              </div>
            )}
          </div>
        </div>
      </Panel>

      {patient && clinic && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
          <Panel title={t("Emergency card")} description={t("What the patient lets any scanning clinic see.")}>
            {qrOn ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3">
                  <UserAvatar name={patient.name} className="size-10" />
                  <div className="text-lg font-semibold">{patient.name}</div>
                </div>
                <div className="text-muted-foreground">{patient.age} {t("years")} · {patient.gender} · {t("Blood group")} <b className="text-foreground">{patient.bloodGroup}</b></div>
                <div className="rounded-lg border border-danger/30 bg-danger-soft p-3"><div className="text-xs font-semibold text-danger uppercase">{t("Allergies")}</div><div>{patient.allergies || t("None recorded")}</div></div>
                <div className="font-mono text-xs text-muted-foreground">{passportId(patient.id)}</div>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-sm text-muted-foreground"><Lock className="mt-0.5 size-4" /> {t("This patient has hidden the emergency card. Ask them to show it or to approve access.")}</div>
            )}
          </Panel>

          <div className="space-y-6">
            {allowed.length === 0 ? (
              <Panel title={t("Medical record")}>
                <div className="flex flex-col items-start gap-3">
                  <div className="flex items-start gap-2 text-sm"><Lock className="mt-0.5 size-4 text-muted-foreground" /> {t("The record is locked. The patient has not allowed your clinic to see it.")}</div>
                  {pending ? <Pill tone="warning">{t("Waiting for the patient to approve")}</Pill> : (
                    <Button className="gap-1.5" onClick={() => run(() => { requestConsent({ patientId: patient.id, clinicId: clinic.id, requestedBy: me?.name ?? "Doctor", scopes: ["history", "prescriptions", "labs"], purpose: "Care at " + clinic.name }); }, t("Request sent to the patient"))}>
                      <ShieldAlertIcon /> {t("Ask the patient to approve")}
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">{t("In this demo, sign in as that patient (top bar) and open Privacy & Permissions to approve.")}</p>
                </div>
              </Panel>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2 text-xs"><span className="text-muted-foreground">{t("Allowed for your clinic")}:</span>{allowed.map((a) => <Pill key={a} tone="success">{t(SCOPE_LABEL[a])}</Pill>)}</div>
                <Panel title={t("Medical record")} description={t("Only the parts the patient allowed are listed.")}>
                  <PassportTimeline events={buildPassportTimeline(state, patient.id, allowed)} />
                </Panel>
              </>
            )}
          </div>
        </div>
      )}
      {!patient && <Panel><EmptyState icon={QrCode} title={t("Nothing scanned yet")} description={t("Scan a Care Passport to begin.")} /></Panel>}
    </PageContainer>
  );
}

const ShieldAlertIcon = () => <ShieldAlert className="size-4" />;

/* A table of everyone's permissions, used by Admin (names only, no clinical content). */
export function PermissionsOverviewTable() {
  const t = useT();
  const consents = useHospital((s) => s.consents);
  const clinics = useHospital((s) => s.clinics);
  const patients = useHospital((s) => s.patients);
  return (
    <Table>
      <TableHeader><TableRow><TableHead>{t("Patient")}</TableHead><TableHead>{t("Clinic")}</TableHead><TableHead>{t("Purpose")}</TableHead><TableHead>{t("Status")}</TableHead></TableRow></TableHeader>
      <TableBody>
        {consents.slice(0, 12).map((c) => (
          <TableRow key={c.id}>
            <TableCell>{patients.find((p) => p.id === c.patientId)?.name ?? c.patientId}</TableCell>
            <TableCell>{clinicName(clinics, c.clinicId)}</TableCell>
            <TableCell className="text-muted-foreground">{c.purpose}</TableCell>
            <TableCell><ConsentPill c={c} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
