import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  Mic,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { EvidenceInspector } from "@/components/careloop/evidence-inspector";
import {
  CARELOOP_STEP_EVENT,
  FACTS,
  MESSAGE,
  MODULES,
  PATIENT,
  PLAN,
  REFERRAL,
  TASKS,
} from "@/components/careloop/careloop-data";
import { cn } from "@/lib/utils";

/**
 * CareLoop story on the landing page: one fictional patient, six predetermined steps.
 * Every value is illustrative; step buttons only change which prepared view is shown.
 */
const STEPS: { short: string; title: string; body: () => ReactNode }[] = [
  { short: "Patient", title: "Meet Rokeya, a fictional patient", body: () => <PatientScene /> },
  {
    short: "Follow-up plan",
    title: "Her clinician signs a follow-up plan",
    body: () => <PlanScene />,
  },
  {
    short: "Bangla check-in",
    title: "Three days later, Rokeya replies in Bangla",
    body: () => <CheckInScene />,
  },
  {
    short: "Evidence review",
    title: "Every summary line points to the patient's own words",
    body: () => <EvidenceInspector />,
  },
  {
    short: "Clinic tasks",
    title: "The clinic team turns gaps into owned tasks",
    body: () => <ClinicScene />,
  },
  {
    short: "Referral closed",
    title: "The referral comes back to the doctor who made it",
    body: () => <ReferralScene />,
  },
];

export function CareLoopSection() {
  const [step, setStep] = useState(0);
  // The guided tour asks this section to show a given step.
  useEffect(() => {
    const on = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener(CARELOOP_STEP_EVENT, on);
    return () => window.removeEventListener(CARELOOP_STEP_EVENT, on);
  }, []);
  const s = STEPS[step]!;
  return (
    <section
      id="careloop"
      className="border-t border-border bg-background"
      aria-labelledby="careloop-title"
    >
      <style>{JUDGE_CSS}</style>
      <div className="mx-auto max-w-7xl px-5 py-16 lg:py-20">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold text-primary">CareLoop, the core of Saathi</p>
            <h2
              id="careloop-title"
              className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Follow one patient from visit to finished follow-up.
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
              Follow one fictional patient through a full follow-up cycle. All people, clinics and
              values below are illustrative; no AI runs in this prototype.
            </p>
          </div>
          <div data-tour="facts" className="grid gap-3 sm:grid-cols-2">
            {FACTS.map((f) => (
              <figure key={f.claim} className="rounded-2xl border border-border bg-card p-3.5">
                <p className="font-display text-2xl font-bold tabular-nums text-foreground">
                  {f.figure}
                </p>
                <figcaption className="mt-0.5 text-[13px] leading-snug text-foreground">
                  {f.claim}
                </figcaption>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-2 hover:underline"
                >
                  {f.source} <ExternalLink className="size-3" aria-hidden />
                </a>
              </figure>
            ))}
          </div>
        </div>

        <nav aria-label="CareLoop steps" data-tour="careloop-steps" className="mt-10">
          <ol className="flex gap-2 overflow-x-auto pb-1">
            {STEPS.map((x, i) => (
              <li key={x.short} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={cn(
                    "flex min-h-10 items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors",
                    i === step
                      ? "border-primary bg-primary text-primary-foreground"
                      : i < step
                        ? "border-primary/40 text-foreground hover:bg-muted"
                        : "border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  <span className="tabular-nums">{i + 1}</span> {x.short}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div key={step} className="jd-enter mt-6" data-tour="careloop-stage">
          <h3 className="max-w-3xl font-display text-2xl font-bold tracking-tight sm:text-3xl">
            {s.title}
          </h3>
          <div className="mt-5">{s.body()}</div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStep((n) => Math.max(0, n - 1))}
            disabled={step === 0}
            className={ctl}
          >
            <ChevronLeft className="size-4" aria-hidden /> Previous
          </button>
          <button
            type="button"
            onClick={() => setStep((n) => Math.min(STEPS.length - 1, n + 1))}
            disabled={step === STEPS.length - 1}
            className={cn(
              ctl,
              "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            Next step <ChevronRight className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => setStep(0)} className={ctl}>
            <RotateCcw className="size-4" aria-hidden /> Replay
          </button>
          <span className="ml-auto text-xs text-muted-foreground">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
      </div>
    </section>
  );
}

export function ArchitectureSection() {
  return (
    <section
      id="intelligence"
      data-tour="architecture"
      className="border-t border-border bg-muted/35"
      aria-labelledby="arch-title"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 lg:py-20">
        <p className="text-sm font-semibold text-primary">Proposed architecture</p>
        <h2
          id="arch-title"
          className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl"
        >
          AI drafts. Code runs the workflow. People approve.
        </h2>
        <div className="mt-8">
          <ArchitectureScene />
        </div>
        <Link
          to="/intelligence"
          className="mt-6 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background"
        >
          Inspect every step in the Intelligence Lab
        </Link>
      </div>
    </section>
  );
}

const ctl =
  "inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const JUDGE_CSS = `
@keyframes jd-enter { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
.jd-enter { animation: jd-enter 420ms cubic-bezier(.2,.7,.2,1) both }
@keyframes jd-wave { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
.jd-wave span { transform-origin: center; animation: jd-wave 1.1s ease-in-out infinite }
@keyframes jd-draw { from { stroke-dashoffset: var(--len) } to { stroke-dashoffset: 0 } }
.jd-draw { stroke-dasharray: var(--len); animation: jd-draw 1.6s cubic-bezier(.4,0,.2,1) both }
@media (prefers-reduced-motion: reduce) { .jd-enter, .jd-wave span, .jd-draw { animation: none !important } }
`;

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
      {children}
    </span>
  );
}

export function PatientScene() {
  const rows: [string, string][] = [
    ["Age", `${PATIENT.age}`],
    ["Lives in", PATIENT.place],
    ["Conditions", PATIENT.conditions.join(", ")],
    ["Clinic", PATIENT.clinic],
    ["Doctor", PATIENT.clinician],
    ["Caregiver", PATIENT.caregiver],
    ["Phone", PATIENT.phone],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-6" aria-hidden />
          </span>
          <div>
            <p className="font-display text-xl font-bold">
              {PATIENT.name}{" "}
              <span lang="bn" className="font-bn font-medium text-muted-foreground">
                {PATIENT.nameBn}
              </span>
            </p>
            <Tag>Fictional patient, not a real person</Tag>
          </div>
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="font-medium text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
        <p>
          Rokeya represents the patients small clinics see every day: long-term conditions, a
          referral to a specialist in the city, and follow-up that depends on her remembering,
          affording the trip and reaching the clinic by phone.
        </p>
        <p>
          We follow her through one follow-up cycle. Every screen in this tour uses the same case.
        </p>
      </div>
    </div>
  );
}

export function PlanScene() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-semibold">Follow-up plan for {PATIENT.name}</p>
          <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
            <BadgeCheck className="size-3.5" aria-hidden /> Signed by {PATIENT.clinician}, 2 Dec
          </span>
        </div>
        <ol className="mt-4 divide-y divide-border">
          {PLAN.map((p) => (
            <li key={p.when} className="grid grid-cols-[5.5rem_1fr] gap-3 py-3 text-sm">
              <span className="font-semibold tabular-nums text-primary">{p.when}</span>
              <span>
                <span className="block text-foreground">{p.what}</span>
                <span className="text-xs text-muted-foreground">{p.channel}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="space-y-3 text-base leading-relaxed text-muted-foreground">
        <p>
          <strong className="text-foreground">
            The clinician writes the plan. Saathi never does.
          </strong>{" "}
          Saathi only schedules what was approved and watches for gaps.
        </p>
        <p>Plan items are illustrative sample content, not medical guidance.</p>
      </div>
    </div>
  );
}

export function CheckInScene() {
  const transcript = MESSAGE.map((m) => m.text).join("");
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[320px_1fr]">
      <div className="mx-auto w-full max-w-[300px] rounded-[2.2rem] border-[6px] border-foreground/85 bg-card p-4 shadow-pop">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Saathi</span>
          <Tag>Voice demo, not recording</Tag>
        </div>
        <p lang="bn" className="mt-4 font-bn text-sm text-muted-foreground">
          ডাক্তার ফারহানা জানতে চেয়েছেন:
        </p>
        <p lang="bn" className="font-bn text-base font-semibold leading-snug">
          আপনি কেমন আছেন? ওষুধ খেতে কোনো সমস্যা হচ্ছে?
        </p>
        <div className="jd-wave mt-6 flex h-14 items-center justify-center gap-1" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="block h-full w-1.5 rounded-full bg-primary/70"
              style={{ animationDelay: `${(i % 6) * 0.12}s` }}
            />
          ))}
        </div>
        <div className="mt-4 flex justify-center">
          <span
            className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-card"
            aria-hidden
          >
            <Mic className="size-7" />
          </span>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Large button, one question at a time
        </p>
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">
          Example transcript, shown back to Rokeya so she can correct it
        </p>
        <blockquote
          lang="bn"
          className="mt-2 rounded-2xl border-l-4 border-primary bg-card p-5 font-bn text-lg leading-[2] text-foreground"
        >
          {transcript}
        </blockquote>
        <p className="mt-4 text-sm text-muted-foreground">
          No speech recognition runs in this prototype. The transcript is written in advance.
          Patients without a smartphone could answer the same question through a phone call in the
          build phase.
        </p>
      </div>
    </div>
  );
}

export function ClinicScene() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="flex items-center gap-2 font-semibold">
            <ClipboardCheck className="size-4 text-primary" aria-hidden /> Follow-up queue
          </p>
          <Tag>Illustrative sample records</Tag>
        </div>
        <table className="w-full text-sm">
          <caption className="sr-only">Tasks created from Rokeya's reviewed check-in</caption>
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Task</th>
              <th className="hidden px-4 py-2 font-medium sm:table-cell">Owner</th>
              <th className="px-4 py-2 font-medium">Due</th>
              <th className="px-4 py-2 font-medium">
                <span className="sr-only">Status</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {TASKS.map((t) => (
              <tr key={t.id} className={cn(done[t.id] && "bg-success-soft/40")}>
                <td className="px-4 py-3">
                  <span className="block font-medium text-foreground">{t.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {t.id} · from reviewed check-in<span className="sm:hidden"> · {t.owner}</span>
                  </span>
                </td>
                <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{t.owner}</td>
                <td className="px-4 py-3 tabular-nums">{t.due}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setDone((d) => ({ ...d, [t.id]: !d[t.id] }))}
                    aria-pressed={!!done[t.id]}
                    className="min-h-9 whitespace-nowrap rounded-lg border border-border px-2.5 text-xs font-semibold hover:bg-muted"
                  >
                    {done[t.id] ? "Done" : "Mark done"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Coordinator workload today (example)</p>
          <div className="mt-3 space-y-2 text-sm">
            {[
              ["Shapla Das", 7, 12],
              ["Rumana Khatun", 4, 12],
              ["Dr. Farhana Akter", 3, 12],
            ].map(([n, v, max]) => (
              <div key={n as string} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-2">
                <span className="truncate">{n}</span>
                <span className="h-2 rounded-full bg-muted">
                  <span
                    className="block h-2 rounded-full bg-primary"
                    style={{ width: `${((v as number) / (max as number)) * 100}%` }}
                  />
                </span>
                <span className="text-right tabular-nums text-muted-foreground">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-base leading-relaxed text-muted-foreground">
          Each task links back to the accepted field and its evidence. Nothing reaches the queue
          until a person has reviewed it.
        </p>
      </div>
    </div>
  );
}

export function ReferralScene() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-2xl border border-border bg-card p-5">
        <svg
          viewBox="0 0 520 150"
          className="w-full"
          role="img"
          aria-label="Referral path from the primary clinic to an example eye clinic and back to the referring doctor"
        >
          <path
            d="M60 75 C 160 0, 360 0, 460 75"
            className="stroke-muted-foreground/40"
            strokeWidth="2"
            fill="none"
            strokeDasharray="4 6"
          />
          <path
            d="M460 75 C 360 150, 160 150, 60 75"
            className="jd-draw stroke-primary"
            strokeWidth="3"
            fill="none"
            style={{ ["--len" as string]: 480 }}
          />
          <g className="fill-card stroke-primary" strokeWidth="2">
            <circle cx="60" cy="75" r="22" />
            <circle cx="260" cy="20" r="16" />
            <circle cx="460" cy="75" r="22" />
          </g>
          <text
            x="60"
            y="117"
            textAnchor="middle"
            className="fill-foreground text-[12px] font-semibold"
          >
            Primary clinic
          </text>
          <text x="260" y="52" textAnchor="middle" className="fill-muted-foreground text-[11px]">
            Coordinator
          </text>
          <text
            x="460"
            y="117"
            textAnchor="middle"
            className="fill-foreground text-[12px] font-semibold"
          >
            Example eye clinic
          </text>
          <text
            x="260"
            y="140"
            textAnchor="middle"
            className="fill-primary text-[11px] font-semibold"
          >
            Summary returned, loop closed
          </text>
        </svg>
        <p className="mt-2 text-xs text-muted-foreground">
          Facilities are examples, not Saathi partners.
        </p>
      </div>
      <ol className="relative space-y-4 border-l-2 border-primary/30 pl-5">
        {REFERRAL.map((r, i) => (
          <li key={r.label} className="relative">
            <span
              className={cn(
                "absolute -left-[27px] top-1 size-3 rounded-full ring-4 ring-background",
                i === REFERRAL.length - 1 ? "bg-primary" : "bg-primary/50",
              )}
              aria-hidden
            />
            <p className="text-sm font-semibold text-foreground">
              {r.label}{" "}
              <span className="font-normal tabular-nums text-muted-foreground">{r.date}</span>
            </p>
            <p className="text-sm text-muted-foreground">{r.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ArchitectureScene() {
  const phaseCls = {
    P0: "bg-primary text-primary-foreground",
    P1: "bg-primary/15 text-primary",
    P2: "bg-muted text-muted-foreground",
  };
  return (
    <div>
      <ol className="flex flex-wrap items-center gap-2" aria-label="Proposed pipeline">
        {MODULES.map((m, i) => (
          <li key={m.id} className="flex items-center gap-2">
            <span className="rounded-xl border border-border bg-card px-3 py-2 text-sm">
              <span className="block font-medium">{m.name}</span>
              <span className="mt-1 flex gap-1 text-[11px]">
                <span className={cn("rounded px-1.5", phaseCls[m.phase])}>{m.phase}</span>
                <span className="rounded bg-muted px-1.5 text-muted-foreground">
                  {m.kind === "AI" ? "AI" : m.kind === "Human" ? "Person" : "Plain code"}
                </span>
              </span>
            </span>
            {i < MODULES.length - 1 && (
              <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {[
          [
            "P0, days 1–6",
            "Accounts and consent, clinician plans, check-ins, evidence-linked extraction, human review, task lifecycle, audit trail.",
          ],
          [
            "P1, days 7–10",
            "Bangla speech to text, approved-context retrieval, referral tracking, evaluation and safety checks.",
          ],
          [
            "P2, after Demo Day",
            "Pharmacy integrations, links to other clinic systems, deeper analytics.",
          ],
        ].map(([h, b]) => (
          <div key={h} className="rounded-2xl border border-border bg-card p-4">
            <p className="flex items-center gap-2 font-semibold">
              <CalendarClock className="size-4 text-primary" aria-hidden />
              {h}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Proposed architecture. None of the AI steps are implemented in Round 1; under competition
        rules they are built only from 11 December, 12:00 PM.
      </p>
    </div>
  );
}
