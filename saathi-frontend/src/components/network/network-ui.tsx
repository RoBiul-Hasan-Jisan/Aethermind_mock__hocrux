import { useMemo, type ReactNode } from "react";
import { format } from "date-fns";
import { QRCodeSVG } from "qrcode.react";
import { CalendarCheck, ClipboardList, FlaskConical, Handshake, Pill as PillIcon, ShieldCheck, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { buildTimeline, type TimelineEvent } from "@/lib/hospital-timeline";
import { agoLabel, consentState, isFresh, passportId, REFERRAL_LABEL, STOCK_LABEL } from "@/services/hospital/network";
import { useHospital, useSession, type HospitalState } from "@/services/hospital/store";
import type { Consent, ConsentScope, ReferralStatus, StockStatus } from "@/types/network";

export type Tone = "success" | "warning" | "info" | "danger" | "neutral" | "teal";

const TONE: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-neutral-soft text-neutral",
  teal: "bg-teal-soft text-teal-soft-foreground",
};

/** Status chip. The label always says the status in words, so colour is never the only signal. */
export function Pill({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", TONE[tone], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}

const CONSENT_TONE: Record<Consent["status"], Tone> = { requested: "warning", active: "success", declined: "neutral", revoked: "neutral", expired: "neutral" };
const CONSENT_LABEL: Record<Consent["status"], string> = { requested: "Waiting for approval", active: "Allowed", declined: "Declined", revoked: "Withdrawn", expired: "Expired" };
export function ConsentPill({ c }: { c: Consent }) {
  const t = useT();
  const st = consentState(c);
  return <Pill tone={CONSENT_TONE[st]}>{t(CONSENT_LABEL[st])}</Pill>;
}

const REF_TONE: Record<ReferralStatus, Tone> = { sent: "info", accepted: "teal", rejected: "danger", scheduled: "info", consulted: "teal", completed: "success" };
export function ReferralPill({ status }: { status: ReferralStatus }) {
  const t = useT();
  return <Pill tone={REF_TONE[status]}>{t(REFERRAL_LABEL[status])}</Pill>;
}

const STOCK_TONE: Record<StockStatus, Tone> = { "in-stock": "success", low: "warning", out: "danger" };
export function StockPill({ status }: { status: StockStatus }) {
  const t = useT();
  return <Pill tone={STOCK_TONE[status]}>{t(STOCK_LABEL[status])}</Pill>;
}

/** Never says "available now". Fresh lines say when they were last confirmed; old lines say they are unverified. */
export function Freshness({ updatedAt }: { updatedAt: string }) {
  const t = useT();
  const fresh = isFresh({ updatedAt });
  return fresh ? (
    <span className="text-xs text-muted-foreground">{t("Last confirmed")} {agoLabel(updatedAt)}</span>
  ) : (
    <span className="text-xs font-medium text-warning">{t("Unverified")} · {t("last update")} {agoLabel(updatedAt)} · {t("call to confirm")}</span>
  );
}

export function SampleNote({ children }: { children?: ReactNode }) {
  const t = useT();
  return (
    <div className="flex items-start gap-2 rounded-lg border border-dashed border-warning/40 bg-warning-soft px-3 py-2 text-xs text-warning">
      <span className="mt-px font-semibold tracking-wide uppercase">{t("Prototype")}</span>
      <span className="text-foreground/80">{children ?? t("Sample data and simulated actions. No real patient information is used.")}</span>
    </div>
  );
}

export function usePatientSession() {
  const session = useSession();
  return session?.role === "patient" ? session.userId : "";
}

export function usePatient(id: string) {
  return useHospital((s) => s.patients.find((p) => p.id === id));
}

/** The QR carries only the passport id. All details stay behind the permissions screen. */
export function PassportQr({ patientId, size = 148 }: { patientId: string; size?: number }) {
  return (
    <div className="inline-block rounded-lg border bg-white p-2" role="img" aria-label={`Care Passport QR code ${passportId(patientId)}`}>
      <QRCodeSVG value={`saathi://passport/${passportId(patientId)}`} size={size} level="M" bgColor="#ffffff" fgColor="#0f172a" />
    </div>
  );
}

/* ---------------- passport timeline ---------------- */
export interface PEvent {
  id: string;
  at: string;
  title: string;
  detail: string;
  kind: TimelineEvent["kind"] | "referral" | "consent";
}

const KIND_SCOPE: Record<PEvent["kind"], ConsentScope | "always"> = {
  appointment: "history", consultation: "history", followup: "history", referral: "history", consent: "always", prescription: "prescriptions", lab: "labs",
};

/** One timeline from every stage of care. `scopes` limits what is shown (a clinic only sees what the patient allowed). */
export function buildPassportTimeline(s: HospitalState, patientId: string, scopes: ConsentScope[] | "all" = "all"): PEvent[] {
  const base: PEvent[] = buildTimeline(s, patientId, "desc");
  const clinic = (id: string) => s.clinics.find((c) => c.id === id)?.name ?? "Clinic";
  const ev: PEvent[] = [...base];
  s.referrals.filter((r) => r.patientId === patientId).forEach((r) =>
    r.events.forEach((e, i) => ev.push({ id: `${r.id}-${i}`, at: e.at, kind: "referral", title: `Referral: ${e.note}`, detail: `${r.toSpecialty} · ${clinic(r.fromClinicId)} → ${clinic(r.toClinicId)}` })));
  if (scopes === "all") {
    s.consents.filter((c) => c.patientId === patientId && c.decidedAt).forEach((c) =>
      ev.push({ id: `${c.id}-d`, at: c.decidedAt ?? c.requestedAt, kind: "consent", title: `Permission ${c.status === "active" ? "given" : c.status === "declined" ? "declined" : "withdrawn"}`, detail: `${clinic(c.clinicId)} · ${c.purpose}` }));
  }
  const allowed = scopes === "all" ? ev : ev.filter((e) => { const sc = KIND_SCOPE[e.kind]; return sc === "always" || scopes.includes(sc); });
  return allowed.sort((a, b) => b.at.localeCompare(a.at));
}

const ICON = { appointment: CalendarCheck, consultation: Stethoscope, prescription: PillIcon, lab: FlaskConical, followup: ClipboardList, referral: Handshake, consent: ShieldCheck };

export function PassportTimeline({ events, empty }: { events: PEvent[]; empty?: string }) {
  const t = useT();
  const shown = useMemo(() => events.slice(0, 40), [events]);
  if (shown.length === 0) return <p className="text-sm text-muted-foreground">{empty ?? t("No history yet.")}</p>;
  return (
    <ol className="relative space-y-4 border-l pl-6">
      {shown.map((e) => {
        const Icon = ICON[e.kind];
        return (
          <li key={e.id} className="relative">
            <span className="absolute -left-[37px] grid size-7 place-items-center rounded-full border bg-card/60 backdrop-blur-xl text-teal"><Icon className="size-3.5" /></span>
            <div className="text-xs text-muted-foreground">{format(new Date(e.at), "dd MMM yyyy")}</div>
            <div className="text-sm font-medium">{e.title}</div>
            <div className="text-xs text-muted-foreground">{e.detail}</div>
          </li>
        );
      })}
    </ol>
  );
}

/** Horizontal progress through a referral. */
const STEPS: ReferralStatus[] = ["sent", "accepted", "scheduled", "consulted", "completed"];
export function ReferralTrack({ status }: { status: ReferralStatus }) {
  const t = useT();
  if (status === "rejected") return <Pill tone="danger">{t("Declined")}</Pill>;
  const at = STEPS.indexOf(status);
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      {STEPS.map((st, i) => (
        <li key={st} className="flex items-center gap-2">
          <span className={cn("grid size-5 place-items-center rounded-full border text-[10px] font-semibold", i <= at ? "border-teal bg-teal text-teal-foreground" : "bg-card/60 backdrop-blur-xl text-muted-foreground")}>{i + 1}</span>
          <span className={i <= at ? "font-medium text-foreground" : "text-muted-foreground"}>{t(REFERRAL_LABEL[st])}</span>
          {i < STEPS.length - 1 && <span className="h-px w-4 bg-border" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}
