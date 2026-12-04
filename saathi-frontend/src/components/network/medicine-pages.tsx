import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CheckCheck, Info, MapPin, Phone, Pill as PillIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader, Panel, StatCard } from "@/components/common/page";
import { run } from "@/components/hospital/appt-ui";
import { useT } from "@/lib/i18n";
import { agoLabel, answerMedRequest, isFresh, STOCK_LABEL, submitMedRequest, updateStockListing, verifyPharmacy } from "@/services/hospital/network";
import { useHospital, useSession } from "@/services/hospital/store";
import type { StockStatus } from "@/types/network";
import { Freshness, Pill, SampleNote, StockPill, usePatientSession } from "./network-ui";

const RANK: Record<StockStatus, number> = { "in-stock": 0, low: 1, out: 2 };
const when = (iso: string) => format(new Date(iso), "dd MMM, p");
const GENERIC_HINT: Record<string, string> = {
  napa: "Paracetamol",
  seclo: "Omeprazole",
  sergel: "Esomeprazole",
  monas: "Montelukast",
  fexo: "Fexofenadine",
  azithro: "Azithromycin",
  metformin: "Metformin HCl",
  amlodipine: "Amlodipine",
  atorvastatin: "Atorvastatin",
  insulin: "Human Insulin",
};
const genericFor = (name: string) => {
  const key = name.trim().toLowerCase().split(/\s+/)[0] ?? "";
  return GENERIC_HINT[key];
};

function SafetyNote() {
  const t = useT();
  return (
    <div className="flex items-start gap-2 rounded-lg border bg-info-soft px-3 py-2 text-xs text-foreground/80">
      <Info className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden />
      <span>{t("Stock is reported by each pharmacy and can change at any time. A line is only shown as confirmed when it was updated in the last 24 hours. Always check with the pharmacy. Only your doctor or pharmacist can suggest a different medicine.")}</span>
    </div>
  );
}

/* ============================================================ patient: Medicine Finder */
export function MedicineFinderPage() {
  const t = useT();
  const pid = usePatientSession();
  const medicines = useHospital((s) => s.medicines).filter((m) => m.active);
  const pharmacies = useHospital((s) => s.pharmacies);
  const listings = useHospital((s) => s.stockListings);
  const allRequests = useHospital((s) => s.medRequests);
  const requests = allRequests.filter((r) => r.patientId === pid);
  const [q, setQ] = useState("");
  const [area, setArea] = useState("all");
  const [freshOnly, setFreshOnly] = useState(false);
  const [ask, setAsk] = useState<{ medicineId: string; pharmacyId: string } | null>(null);
  const [note, setNote] = useState("");
  const areas = useMemo(() => [...new Set(pharmacies.map((p) => p.area))].sort(), [pharmacies]);
  const shown = medicines.filter((m) => {
    const gen = genericFor(m.name) ?? "";
    return q.trim() === "" || `${m.name} ${gen} ${m.strength} ${m.form}`.toLowerCase().includes(q.trim().toLowerCase());
  });

  return (
    <PageContainer>
      <PageHeader title={t("Medicine Finder")} subtitle={t("See which nearby pharmacies reported a medicine, and when they last confirmed it.")} demo={false} />
      <SampleNote>{t("Sample pharmacies and sample medicine names.")}</SampleNote>
      <SafetyNote />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1"><Search className="absolute top-3 left-3 size-4 text-muted-foreground" aria-hidden />
          <Input className="h-11 pl-9 text-base" placeholder={t("Search medicine or generic name")} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Search medicine or generic name")} /></div>
        <Select value={area} onValueChange={setArea}><SelectTrigger className="h-11 w-[190px]" aria-label={t("Area")}><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">{t("All areas")}</SelectItem>{areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select>
        <Button type="button" variant={freshOnly ? "default" : "outline"} className="h-11 gap-1.5 border-2 border-edge font-bold" onClick={() => setFreshOnly((v) => !v)}>
          <CheckCheck className="size-4" aria-hidden /> {t("Verified < 24h")}
        </Button>
      </div>

      {shown.length === 0 ? <Panel><EmptyState icon={PillIcon} title={t("No medicine matches")} /></Panel> : shown.map((m) => {
        const gen = genericFor(m.name);
        const rows = listings.filter((l) => l.medicineId === m.id && (area === "all" || pharmacies.find((p) => p.id === l.pharmacyId)?.area === area) && (!freshOnly || isFresh(l)))
          .sort((a, b) => Number(isFresh(b)) - Number(isFresh(a)) || RANK[a.status] - RANK[b.status]);
        return (
          <Panel
            key={m.id}
            title={<span className="flex flex-wrap items-center gap-2"><span>{m.name} · {m.strength} · {m.form}</span>{gen && <Pill tone="info">{gen}</Pill>}</span>}
            description={`${rows.length} ${t("pharmacies listed")}`}
          >
            {rows.length === 0 ? <p className="text-sm text-muted-foreground">{t("No pharmacy in this area has reported this medicine.")}</p> : (
              <ul className="divide-y">
                {rows.map((l) => {
                  const ph = pharmacies.find((p) => p.id === l.pharmacyId);
                  if (!ph) return null;
                  return (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium">{ph.name}</div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden />{ph.address}</span><span className="inline-flex items-center gap-1"><Phone className="size-3" aria-hidden />{ph.phone}</span><span>{ph.hours}</span></div>
                        <Freshness updatedAt={l.updatedAt} />
                      </div>
                      <div className="flex items-center gap-2">
                        {isFresh(l) ? <StockPill status={l.status} /> : <Pill tone="warning">{t("Unverified")}</Pill>}
                        <Button size="sm" variant="outline" onClick={() => { setNote(""); setAsk({ medicineId: m.id, pharmacyId: ph.id }); }}>{t("Ask pharmacy")}</Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        );
      })}

      <Panel title={t("My requests")}>
        {requests.length === 0 ? <p className="text-sm text-muted-foreground">{t("You have not asked any pharmacy yet.")}</p> : (
          <ul className="divide-y text-sm">
            {requests.map((r) => (
              <li key={r.id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{medicines.find((m) => m.id === r.medicineId)?.name} <span className="font-normal text-muted-foreground">· {pharmacies.find((p) => p.id === r.pharmacyId)?.name ?? t("Any pharmacy")}</span></span>
                  {r.status === "answered" && r.answerStatus ? <StockPill status={r.answerStatus} /> : <Pill tone="info">{t("Waiting for reply")}</Pill>}
                </div>
                {r.response && <div className="mt-1 text-xs text-muted-foreground">{r.response} {r.answeredAt && `· ${when(r.answeredAt)}`}</div>}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={ask !== null} onOpenChange={(o) => !o && setAsk(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{t("Ask the pharmacy")}</DialogTitle><DialogDescription>{t("They will reply with the current stock. This is a question, not a reservation.")}</DialogDescription></DialogHeader>
          <div className="grid gap-1.5"><Label htmlFor="mr-note">{t("Note (optional)")}</Label><Textarea id="mr-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <DialogFooter><Button variant="outline" onClick={() => setAsk(null)}>{t("Cancel")}</Button>
            <Button onClick={() => run(() => { if (ask) { submitMedRequest({ patientId: pid, medicineId: ask.medicineId, pharmacyId: ask.pharmacyId, note }); setAsk(null); } }, t("Request sent"))}>{t("Send request")}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}

/* ============================================================ pharmacist pages */
function useMyPharmacy() {
  const session = useSession();
  const pharmacies = useHospital((s) => s.pharmacies);
  return pharmacies.find((p) => p.pharmacistId === session?.userId);
}

export function MedicineAvailabilityPage() {
  const t = useT();
  const ph = useMyPharmacy();
  const medicines = useHospital((s) => s.medicines).filter((m) => m.active);
  const listings = useHospital((s) => s.stockListings);
  if (!ph) return <PageContainer><EmptyState icon={PillIcon} title={t("Not linked to a pharmacy")} /></PageContainer>;
  const mine = listings.filter((l) => l.pharmacyId === ph.id);
  const stale = mine.filter((l) => !isFresh(l)).length;
  return (
    <PageContainer>
      <PageHeader title={t("Medicine Availability")} subtitle={`${ph.name} · ${t("what patients see in Medicine Finder")}`} demo={false}
        actions={<Button className="gap-1.5" onClick={() => run(() => verifyPharmacy(ph.id), t("All lines confirmed"))}><CheckCheck className="size-4" /> {t("Confirm all lines are correct")}</Button>} />
      <SampleNote />
      {stale > 0 && <div className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm">{stale} {t("lines are older than 24 hours and show as Unverified to patients.")}</div>}
      <Panel bodyClassName="p-0">
        <Table>
          <TableHeader><TableRow><TableHead>{t("Medicine")}</TableHead><TableHead>{t("Status shown to patients")}</TableHead><TableHead>{t("Last confirmed")}</TableHead><TableHead className="w-[170px]">{t("Update")}</TableHead></TableRow></TableHeader>
          <TableBody>
            {medicines.map((m) => {
              const l = mine.find((x) => x.medicineId === m.id);
              return (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.name} <span className="text-xs font-normal text-muted-foreground">{m.strength} · {m.form}</span></TableCell>
                  <TableCell>{l ? (isFresh(l) ? <StockPill status={l.status} /> : <Pill tone="warning">{t("Unverified")}</Pill>) : <span className="text-xs text-muted-foreground">{t("Not listed")}</span>}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{l ? agoLabel(l.updatedAt) : "—"}</TableCell>
                  <TableCell>
                    <Select value={l?.status ?? ""} onValueChange={(v) => run(() => updateStockListing(ph.id, m.id, v as StockStatus), t("Updated"))}>
                      <SelectTrigger className="h-8 text-xs" aria-label={`${t("Update")} ${m.name}`}><SelectValue placeholder={t("Set status")} /></SelectTrigger>
                      <SelectContent>{(Object.keys(STOCK_LABEL) as StockStatus[]).map((k) => <SelectItem key={k} value={k}>{t(STOCK_LABEL[k])}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Panel>
    </PageContainer>
  );
}

export function PatientRequestsPage() {
  const t = useT();
  const ph = useMyPharmacy();
  const requests = useHospital((s) => s.medRequests);
  const medicines = useHospital((s) => s.medicines);
  const patients = useHospital((s) => s.patients);
  const [open, setOpen] = useState<string | null>(null);
  const [status, setStatus] = useState<StockStatus>("in-stock");
  const [text, setText] = useState("");
  if (!ph) return <PageContainer><EmptyState icon={PillIcon} title={t("Not linked to a pharmacy")} /></PageContainer>;
  const mine = requests.filter((r) => r.pharmacyId === ph.id || r.pharmacyId === null);
  return (
    <PageContainer>
      <PageHeader title={t("Patient Requests")} subtitle={t("Patients asking whether you have a medicine.")} demo={false} />
      <SampleNote />
      {mine.length === 0 ? <Panel><EmptyState icon={PillIcon} title={t("No requests")} /></Panel> : (
        <ul className="space-y-3">
          {mine.map((r) => (
            <li key={r.id} className="rounded-xl border bg-card p-4 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><div className="text-sm font-semibold">{medicines.find((m) => m.id === r.medicineId)?.name}</div>
                  <div className="text-xs text-muted-foreground">{patients.find((p) => p.id === r.patientId)?.name ?? r.patientId} · {when(r.createdAt)}</div></div>
                {r.status === "open" ? <Pill tone="warning">{t("Open")}</Pill> : <Pill tone="success">{t("Answered")}</Pill>}
              </div>
              {r.note && <p className="mt-2 text-sm text-muted-foreground">“{r.note}”</p>}
              {r.response && <p className="mt-2 text-sm">{t("Your reply")}: {r.response}</p>}
              {r.status === "open" && (open === r.id ? (
                <div className="mt-3 grid gap-2 rounded-lg border p-3">
                  <Select value={status} onValueChange={(v) => setStatus(v as StockStatus)}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                    <SelectContent>{(Object.keys(STOCK_LABEL) as StockStatus[]).map((k) => <SelectItem key={k} value={k}>{t(STOCK_LABEL[k])}</SelectItem>)}</SelectContent></Select>
                  <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Short reply for the patient")} aria-label={t("Short reply for the patient")} />
                  <div className="flex gap-2"><Button size="sm" onClick={() => run(() => { answerMedRequest(r.id, status, text); setOpen(null); setText(""); }, t("Reply sent"))}>{t("Send reply")}</Button><Button size="sm" variant="ghost" onClick={() => setOpen(null)}>{t("Cancel")}</Button></div>
                </div>
              ) : <Button size="sm" className="mt-3" onClick={() => setOpen(r.id)}>{t("Reply")}</Button>)}
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}

export function StockUpdatesPage() {
  const t = useT();
  const ph = useMyPharmacy();
  const activity = useHospital((s) => s.activity);
  const medicines = useHospital((s) => s.medicines);
  if (!ph) return <PageContainer><EmptyState icon={PillIcon} title={t("Not linked to a pharmacy")} /></PageContainer>;
  const log = activity.filter((a) => a.entity === "stock" && a.entityId.startsWith(ph.id));
  return (
    <PageContainer>
      <PageHeader title={t("Stock Updates")} subtitle={t("A record of every change you made to what patients see.")} demo={false} />
      <SampleNote>{t("Internal stock counts stay in Medicine Inventory. This page is only about what is shown in the network.")}</SampleNote>
      <Panel>
        {log.length === 0 ? <p className="text-sm text-muted-foreground">{t("No updates in this session yet. Change a status in Medicine Availability.")}</p> : (
          <ul className="divide-y text-sm">
            {log.map((a) => {
              const medId = a.entityId.split("/")[1];
              return <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span>{medId ? medicines.find((m) => m.id === medId)?.name : t("All lines")} <span className="text-muted-foreground">· {a.detail}</span></span><span className="text-xs text-muted-foreground">{a.actor} · {when(a.at)}</span></li>;
            })}
          </ul>
        )}
      </Panel>
    </PageContainer>
  );
}

/* ============================================================ admin: Medicine Network */
export function MedicineNetworkPage() {
  const t = useT();
  const medicines = useHospital((s) => s.medicines).filter((m) => m.active);
  const pharmacies = useHospital((s) => s.pharmacies);
  const listings = useHospital((s) => s.stockListings);
  const open = useHospital((s) => s.medRequests.filter((r) => r.status === "open").length);
  const stale = listings.filter((l) => !isFresh(l)).length;
  return (
    <PageContainer>
      <PageHeader title={t("Medicine Network")} subtitle={t("Which pharmacies report which medicines, and how recent that information is.")} demo={false} />
      <SampleNote />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t("Connected pharmacies")} value={pharmacies.length} icon={PillIcon} />
        <StatCard label={t("Lines older than 24 h")} value={stale} icon={PillIcon} hint={`${listings.length} ${t("lines in total")}`} />
        <StatCard label={t("Open patient requests")} value={open} icon={PillIcon} />
      </div>
      <Panel bodyClassName="overflow-x-auto p-0">
        <Table>
          <TableHeader><TableRow><TableHead>{t("Medicine")}</TableHead>{pharmacies.map((p) => <TableHead key={p.id} className="min-w-40">{p.area}</TableHead>)}</TableRow></TableHeader>
          <TableBody>
            {medicines.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-medium">{m.name} <span className="text-xs font-normal text-muted-foreground">{m.strength}</span></TableCell>
                {pharmacies.map((p) => {
                  const l = listings.find((x) => x.pharmacyId === p.id && x.medicineId === m.id);
                  return <TableCell key={p.id}>{l ? <div className="space-y-0.5">{isFresh(l) ? <StockPill status={l.status} /> : <Pill tone="warning">{t("Unverified")}</Pill>}<div className="text-[11px] text-muted-foreground">{agoLabel(l.updatedAt)}</div></div> : <span className="text-xs text-muted-foreground">—</span>}</TableCell>;
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </PageContainer>
  );
}
