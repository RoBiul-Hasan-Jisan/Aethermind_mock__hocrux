import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { SaathiLogo } from "@/components/brand/logo";
import {
  ArchitectureScene,
  CheckInScene,
  ClinicScene,
  PatientScene,
  PlanScene,
  ReferralScene,
} from "@/components/careloop/careloop-section";
import { EvidenceInspector } from "@/components/careloop/evidence-inspector";
import { FACTS } from "@/components/careloop/careloop-data";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, setSession } from "@/services/hospital/store";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Judge experience: an eight-scene, roughly two-minute presentation of the core innovation.
 * Scenes are prepared views; the timer only advances slides. No login, no external services.
 */
export const Route = createFileRoute("/judge-demo")({
  validateSearch: (s: Record<string, unknown>) => {
    const n = Number(s["scene"]);
    return { scene: Number.isInteger(n) && n >= 1 && n <= 8 ? n : 1 };
  },
  head: () => ({
    meta: [
      { title: "Judge demo · Saathi" },
      {
        name: "description",
        content:
          "A two-minute guided presentation of Saathi's CareLoop: one fictional patient's Bangla check-in, evidence-linked review, care coordination and referral closure.",
      },
    ],
  }),
  component: JudgeDemo,
});

const SCENE_MS = 14000;

const SCENES: { short: string; title: string; body: () => ReactNode }[] = [
  {
    short: "The problem",
    title: "In Bangladesh, care often stops when the appointment ends",
    body: () => <ProblemScene />,
  },
  {
    short: "Rokeya and her plan",
    title: "A fictional patient, and the plan her doctor signed",
    body: () => (
      <div className="space-y-6">
        <PatientScene />
        <PlanScene />
      </div>
    ),
  },
  {
    short: "Bangla check-in",
    title: "Three days later, Rokeya replies in Bangla",
    body: () => <CheckInScene />,
  },
  {
    short: "Evidence and review",
    title: "Every summary line points to her words, and a person approves it",
    body: () => <EvidenceInspector />,
  },
  {
    short: "Care coordination",
    title: "Reviewed gaps become owned tasks",
    body: () => <ClinicScene />,
  },
  {
    short: "Referral closed",
    title: "The referral returns to the doctor who made it",
    body: () => <ReferralScene />,
  },
  {
    short: "Business",
    title: "Free for patients, a subscription for clinics",
    body: () => <BusinessScene />,
  },
  {
    short: "Architecture and SDG 3.8",
    title: "AI drafts, code runs the workflow, people approve",
    body: () => <ArchitectureSdgScene />,
  },
];

function JudgeDemo() {
  const { scene } = Route.useSearch();
  const navigate = useNavigate({ from: "/judge-demo" });
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [reduced, setReduced] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const idx = scene - 1;

  // Keep the current scene visible in the horizontal rail on small screens.
  useEffect(() => {
    const ol = railRef.current;
    const li = ol?.children[idx] as HTMLElement | undefined;
    if (!ol || !li || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollTo({
      left: li.offsetLeft - (ol.clientWidth - li.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [idx]);

  useEffect(() => setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);

  const go = useCallback(
    (n: number) => {
      setElapsed(0);
      navigate({ search: { scene: Math.min(8, Math.max(1, n)) } });
    },
    [navigate],
  );

  useEffect(() => {
    if (!playing) return undefined;
    const id = window.setInterval(() => setElapsed((e) => e + 100), 100);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (elapsed < SCENE_MS) return;
    if (scene >= 8) setPlaying(false);
    else go(scene + 1);
  }, [elapsed, scene, go]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [scene]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") go(scene + 1);
      else if (e.key === "ArrowLeft") go(scene - 1);
      else if (e.key === " " && tag !== "BUTTON") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [scene, go]);

  const progress = ((idx + Math.min(1, elapsed / SCENE_MS)) / 8) * 100;
  const s = SCENES[idx]!;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link to="/" aria-label={t("Saathi home")} className="shrink-0">
            <SaathiLogo subtitle={t("Judge demo")} />
          </Link>
          <p className="hidden text-xs text-muted-foreground lg:block">
            {t("Round 1 interactive prototype. Patient, clinic and all values are illustrative.")}
          </p>
          <Link
            to="/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted"
          >
            <LogOut className="size-4" aria-hidden /> {t("Exit demo")}
          </Link>
        </div>
        <div
          className="h-1 bg-muted"
          role="progressbar"
          aria-label={t("Demo progress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className={cn(
              "h-full bg-primary",
              !reduced && "transition-[width] duration-100 ease-linear",
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-8">
        <nav aria-label={t("Demo scenes")} className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ol
            ref={railRef}
            className="relative flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible"
          >
            {SCENES.map((x, i) => (
              <li key={x.short} className="shrink-0">
                <button
                  type="button"
                  onClick={() => go(i + 1)}
                  aria-current={i === idx ? "step" : undefined}
                  className={cn(
                    "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                    i === idx
                      ? "bg-primary/10 font-semibold text-foreground"
                      : i < idx
                        ? "text-foreground hover:bg-muted"
                        : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-xs tabular-nums",
                      i === idx
                        ? "bg-primary text-primary-foreground"
                        : i < idx
                          ? "bg-primary/15 text-primary"
                          : "bg-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  {t(x.short)}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <main className="min-w-0">
          <div
            key={scene}
            className={cn(
              !reduced &&
                "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500",
            )}
          >
            <p className="text-sm font-medium text-primary">
              {t("Scene")} {scene} / 8
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-1 max-w-3xl font-display text-2xl font-bold tracking-tight outline-none sm:text-4xl"
            >
              {t(s.title)}
            </h1>
            <div className="mt-6">{s.body()}</div>
          </div>

          <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-border bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => go(scene - 1)}
                disabled={scene === 1}
                className={ctl}
              >
                <ChevronLeft className="size-4" aria-hidden /> {t("Previous")}
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-pressed={playing}
                className={cn(
                  ctl,
                  "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                {playing ? (
                  <Pause className="size-4" aria-hidden />
                ) : (
                  <Play className="size-4" aria-hidden />
                )}
                {playing ? t("Pause") : scene === 1 && elapsed === 0 ? t("Start demo") : t("Play")}
              </button>
              <button
                type="button"
                onClick={() => go(scene + 1)}
                disabled={scene === 8}
                className={ctl}
              >
                {t("Next")} <ChevronRight className="size-4" aria-hidden />
              </button>
              <button type="button" onClick={() => go(8)} disabled={scene === 8} className={ctl}>
                <SkipForward className="size-4" aria-hidden /> {t("Skip to end")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  go(1);
                }}
                className={ctl}
              >
                <RotateCcw className="size-4" aria-hidden /> {t("Restart")}
              </button>
              <span className="ml-auto hidden text-xs text-muted-foreground sm:inline">
                {t("About two minutes. Arrow keys and space bar work.")}
              </span>
            </div>
          </div>
          {scene === 8 && <OpenAnyView />}
        </main>
      </div>
    </div>
  );
}

const ctl =
  "inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function ProblemScene() {
  const t = useT();
  return (
    <div>
      <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        {t(
          "A patient leaves with a paper prescription and a referral slip. After that, nobody owns the follow-up. Missed refills and lost referrals surface months later, and the family pays again.",
        )}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map((f) => (
          <figure key={f.claim} className="rounded-2xl border border-border bg-card p-4">
            <p className="font-display text-4xl font-bold tabular-nums">{f.figure}</p>
            <figcaption className="mt-1 text-sm leading-snug">{t(f.claim)}</figcaption>
            <a
              href={f.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-2 hover:underline"
            >
              {f.source} <ExternalLink className="size-3" aria-hidden />
            </a>
          </figure>
        ))}
      </div>
    </div>
  );
}

function BusinessScene() {
  const t = useT();
  const rows: [string, string][] = [
    ["Patients", "Free"],
    ["Independent clinic", "BDT 1,200 / month"],
    ["Pharmacy listing", "BDT 700 / month"],
    ["Variable cost per clinic", "BDT 350 / month"],
    ["Break-even (base case)", "about 48 paying clinics"],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 px-5 py-3.5">
            <dt className="text-sm text-muted-foreground">{t(k)}</dt>
            <dd className="font-display text-lg font-bold tabular-nums">{t(v)}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
        <p>
          {t(
            "First customers: small and medium outpatient clinics that see long-term patients and refer to specialists.",
          )}
        </p>
        <p>
          {t(
            "Launch: a Chattogram pilot with 5 to 10 clinics, 8 weeks of baseline, then 8 weeks with Saathi.",
          )}
        </p>
        <p className="text-sm">
          {t(
            "All prices, costs and break-even figures are hypotheses to test. Saathi has no paying customers or signed partners yet.",
          )}
        </p>
      </div>
    </div>
  );
}

function ArchitectureSdgScene() {
  const t = useT();
  return (
    <div className="space-y-6">
      <ArchitectureScene />
      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="flex items-center gap-2 font-semibold">
          <BadgeCheck className="size-4 text-primary" aria-hidden />
          {t("SDG 3, Target 3.8: universal health coverage")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t(
            "We will measure on-time follow-ups, completed referrals, time from check-in to review, and tasks left unresolved after 7 days, against a baseline measured before the pilot. No outcome has been measured yet.",
          )}
        </p>
      </div>
    </div>
  );
}

function OpenAnyView() {
  const t = useT();
  const navigate = useNavigate();
  return (
    <section
      aria-labelledby="any-view"
      className="mt-8 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id="any-view" className="font-display text-xl font-bold">
        {t("Open any view")}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {t("Every role uses sample data in your browser. No login or password needed.")}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {ROLES.map((r) => (
          <button
            key={r.role}
            type="button"
            onClick={() => {
              setSession({ role: r.role, userId: defaultUserFor(r.role) });
              navigate({ to: roleHome(r.role) as never });
            }}
            className="min-h-10 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted"
          >
            {t(r.label)}
          </button>
        ))}
        <Link
          to="/intelligence"
          className="inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground"
        >
          {t("Intelligence Lab")}
        </Link>
      </div>
    </section>
  );
}
