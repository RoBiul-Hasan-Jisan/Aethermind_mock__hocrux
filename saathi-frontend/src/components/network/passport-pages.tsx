import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Copy, Droplet, Lock, QrCode, ScanLine, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel } from "@/components/common/page";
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
  const events = useMemo(() => buildPassportTimeline(s, pid), [s, pid]);
  if (!p) return <PageContainer><EmptyState icon={QrCode} title={t("No patient selected")} /></PageContainer>;
  const code = passportId(p.id);
  const qrOn = emergencyQrOn(s, p.id);
  const conditions = p.currentMedications || "None recorded";
  return (
    <PageContainer>
      <PageHeader title={t("My Care Passport")} subtitle={t("One health identity that follows you to any connected clinic. You decide who sees what.")} demo={false} />
      <SampleNote />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="space-y-4">
          <section className="overflow-hidden rounded-2xl border bg-card/60 backdrop-blur-xl shadow-card" aria-label="Care Passport card">
            <div className="flex items-center justify-between bg-primary px-5 py-3 text-primary-foreground">
              <span className="text-xs font-semibold tracking-wide uppercase">Saathi Care Passport</span>
              <ShieldCheck className="size-4" aria-hidden />
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto]">
              <div className="space-y-3">
                <div>
                  <div className="text-lg font-semibold leading-tight">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.age} {t("years")} · {p.gender}</div>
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
  const [days, setDays] = useState("30");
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
                    <Select value={days} onValueChange={setDays}>
                      <SelectTrigger className="h-10 w-[150px]" aria-label={t("Allow for")}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">{t("Allow for 7 days")}</SelectItem>
                        <SelectItem value="30">{t("Allow for 30 days")}</SelectItem>
                        <SelectItem value="90">{t("Allow for 90 days")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="h-10" onClick={() => run(() => respondConsent(c.id, true, Number(days)), t("Permission given"))}>{t("Allow")}</Button>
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
              <Button key={p.id} variant="outline" size="sm" onClick={() => scan(passportId(p.id))}>{p.name} · <span className="ml-1 font-mono text-[11px]">{passportId(p.id)}</span></Button>
            ))}
          </div>
        </div>
      </Panel>

      {patient && clinic && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
          <Panel title={t("Emergency card")} description={t("What the patient lets any scanning clinic see.")}>
            {qrOn ? (
              <div className="space-y-2 text-sm">
                <div className="text-lg font-semibold">{patient.name}</div>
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
