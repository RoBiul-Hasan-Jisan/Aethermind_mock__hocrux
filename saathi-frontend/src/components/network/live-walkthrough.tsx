import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  Check,
  FileWarning,
  Handshake,
  Lock,
  Pause,
  Pill,
  Play,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { useT } from "@/lib/i18n";

interface Scene {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
}

const SCENES: Scene[] = [
  {
    id: "why",
    tag: "01 · Why",
    title: "Paper files get lost. Tests get repeated.",
    subtitle: "Patients carry paper prescriptions between clinics while doctors start from zero.",
  },
  {
    id: "how",
    tag: "02 · How",
    title: "One Care Passport QR, patient-controlled.",
    subtitle: "Doctor scans the QR, patient approves scoped access for 30 days, and history opens.",
  },
  {
    id: "flow",
    tag: "03 · Connected",
    title: "Referrals, CareLoop & 24h Pharmacy Stock.",
    subtitle:
      "Specialists return summaries, CareLoop tracks follow-ups, and pharmacies confirm stock.",
  },
  {
    id: "benefit",
    tag: "04 · Who Benefits",
    title: "Every participant wins in one shared loop.",
    subtitle:
      "Patients save money and time, clinics retain follow-ups, and pharmacies gain verified demand.",
  },
];

/** Auto-playing interactive product walkthrough (replaces heavy GIF/video with crisp live UI scenes). */
export function LiveWalkthroughPlayer() {
  const t = useT();
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIdx((n) => (n + 1) % SCENES.length), 3600);
    return () => window.clearInterval(timer);
  }, [playing]);

  const active = SCENES[idx] ?? SCENES[0]!;

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-pop">
      {/* Top window bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-sidebar px-5 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex size-2.5 rounded-full bg-emerald-400 animate-pulse"
            aria-hidden
          />
          <span className="text-xs font-semibold tracking-wide text-white/90 uppercase">
            {t("Live product walkthrough")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            {playing ? (
              <Pause className="size-3.5" aria-hidden />
            ) : (
              <Play className="size-3.5" aria-hidden />
            )}
            {playing ? t("Pause") : t("Play")}
          </button>
        </div>
      </div>

      {/* Scene selector pills with video-reel progress bar */}
      <div className="grid grid-cols-2 border-b border-border bg-muted/40 sm:grid-cols-4">
        {SCENES.map((s, i) => {
          const isCurrent = i === idx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setIdx(i);
                setPlaying(false);
              }}
              className={`relative px-4 py-3 text-left transition-colors ${
                isCurrent
                  ? "bg-card text-foreground"
                  : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
              }`}
            >
              <div className="text-[11px] font-bold text-primary">{t(s.tag)}</div>
              <div className="mt-0.5 truncate text-xs font-semibold">{t(s.title)}</div>
              {isCurrent && (
                <span
                  className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-primary/20"
                  aria-hidden
                >
                  <span
                    key={`${idx}-${playing}`}
                    className={`block h-full bg-primary ${playing ? "animate-[reel_3.6s_linear_forwards]" : "w-full"}`}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Animated stage */}
      <div className="grid min-h-[270px] items-center gap-6 p-6 lg:grid-cols-[0.9fr_1.1fr] lg:p-8">
        <div>
          <span className="inline-flex items-center rounded-full bg-teal-soft px-3 py-0.5 text-xs font-bold text-teal-soft-foreground">
            {t(active.tag)}
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            {t(active.title)}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(active.subtitle)}</p>
        </div>

        <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
          {active.id === "why" && (
            <div className="space-y-3 text-xs animate-in fade-in duration-300">
              <div className="flex items-center justify-between rounded-xl border border-danger/25 bg-danger-soft/70 p-3">
                <div className="flex items-center gap-2.5">
                  <FileWarning className="size-4 text-danger" />
                  <span className="font-semibold text-foreground">
                    {t("Clinic A: Paper Rx & Lipid Profile (BDT 900)")}
                  </span>
                </div>
                <span className="font-bold text-danger">{t("Lost")}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-danger/25 bg-danger-soft/70 p-3">
                <div className="flex items-center gap-2.5">
                  <FileWarning className="size-4 text-danger" />
                  <span className="font-semibold text-foreground">
                    {t("Clinic B: Repeated Lipid Profile (BDT 900)")}
                  </span>
                </div>
                <span className="font-bold text-danger">{t("Wasted")}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-primary/30 bg-teal-soft/70 p-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="size-4 text-primary" />
                  <span className="font-semibold text-foreground">
                    {t("With Saathi: Portable Digital Record")}
                  </span>
                </div>
                <span className="font-bold text-primary">{t("Saved")}</span>
              </div>
            </div>
          )}

          {active.id === "how" && (
            <div className="space-y-3 text-xs animate-in fade-in duration-300">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-teal-soft text-teal-soft-foreground">
                    <QrCode className="size-4" />
                  </span>
                  <div>
                    <div className="font-bold">{t("1. Doctor scans SCP-1001")}</div>
                    <div className="text-muted-foreground">
                      {t("Emergency card visible immediately")}
                    </div>
                  </div>
                </div>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/30 bg-success-soft/60 p-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-success text-white">
                    <Lock className="size-4" />
                  </span>
                  <div>
                    <div className="font-bold text-foreground">
                      {t("2. Patient taps 'Allow 30 days'")}
                    </div>
                    <div className="text-muted-foreground">
                      {t("Labs & prescriptions unlocked · logged")}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <Check className="size-3" /> {t("Active")}
                </span>
              </div>
            </div>
          )}

          {active.id === "flow" && (
            <div className="grid gap-2.5 text-xs animate-in fade-in duration-300 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <Handshake className="size-4 text-primary" />
                <div className="mt-2 font-bold">{t("Referral")}</div>
                <div className="mt-0.5 text-muted-foreground">
                  {t("Summary returned to clinic")}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <Activity className="size-4 text-warning" />
                <div className="mt-2 font-bold">{t("CareLoop")}</div>
                <div className="mt-0.5 text-muted-foreground">{t("14-day follow-up reminder")}</div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <Pill className="size-4 text-success" />
                <div className="mt-2 font-bold">{t("Pharmacy")}</div>
                <div className="mt-0.5 text-muted-foreground">{t("Verified < 24h stock")}</div>
              </div>
            </div>
          )}

          {active.id === "benefit" && (
            <div className="grid gap-2.5 text-xs animate-in fade-in duration-300 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <UserRound className="size-4 text-success" />
                <div className="mt-2 font-bold">{t("Patients")}</div>
                <div className="mt-0.5 text-muted-foreground">
                  {t("Free forever · no repeat tests")}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <Stethoscope className="size-4 text-primary" />
                <div className="mt-2 font-bold">{t("Doctors & Clinics")}</div>
                <div className="mt-0.5 text-muted-foreground">
                  {t("Full history · retained patients")}
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
                <Building2 className="size-4 text-info" />
                <div className="mt-2 font-bold">{t("Pharmacies")}</div>
                <div className="mt-0.5 text-muted-foreground">{t("Verified local orders")}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
