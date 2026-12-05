import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Code2, UserCheck } from "lucide-react";
import { SaathiLogo } from "@/components/brand/logo";
import { MODULES, type Module } from "@/components/careloop/careloop-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/intelligence")({
  head: () => ({
    meta: [
      { title: "Intelligence Lab · Saathi proposed architecture" },
      {
        name: "description",
        content:
          "Saathi's proposed CareLoop architecture: which steps use AI, which use plain code, where people review, and how each step will be evaluated. Not implemented in Round 1.",
      },
    ],
  }),
  component: IntelligenceLab,
});

const KIND = {
  AI: { label: "AI model", Icon: Bot, cls: "bg-primary/10 text-primary" },
  Rules: { label: "Plain code", Icon: Code2, cls: "bg-muted text-muted-foreground" },
  Human: { label: "Person", Icon: UserCheck, cls: "bg-warning-soft text-warning" },
} as const;

const DETAIL: [keyof Module, string][] = [
  ["does", "What it does"],
  ["why", "Why it is needed"],
  ["tech", "Candidate technology"],
  ["io", "Inputs and outputs"],
  ["failure", "How it can fail"],
  ["oversight", "Human oversight"],
  ["evaluation", "How we will evaluate it"],
  ["compute", "Compute and cost"],
];

const METRICS: [string, string][] = [
  ["Bangla word error rate", "Speech to text, on a consented team-recorded test set"],
  ["Field precision, recall and F1", "Extraction, against fields labelled by two reviewers"],
  ["Unsupported-statement rate", "Share of drafted fields with no valid evidence span"],
  ["Evidence attribution accuracy", "Share of spans that a reviewer agrees support the field"],
  ["Human review agreement", "How often staff accept a field without editing it"],
  ["Follow-up completion", "Plan items completed on time, against a pre-pilot baseline"],
  ["Task resolution time", "Check-in to closed task"],
  ["Inference cost and latency", "Per message, logged on every model call"],
];

const PLAN: { phase: string; days: string; items: string[] }[] = [
  {
    phase: "P0: core product",
    days: "11–16 Dec",
    items: [
      "Accounts, roles and patient consent",
      "Clinician-authored follow-up plans",
      "Text check-ins",
      "Evidence-linked extraction with schema validation",
      "Review screen and audit trail",
      "Task lifecycle",
    ],
  },
  {
    phase: "P1: intelligence",
    days: "17–20 Dec",
    items: [
      "Bangla speech to text with correction",
      "Approved-context retrieval",
      "Referral tracking and return",
      "Evaluation harness and safety checks",
    ],
  },
  {
    phase: "P2: after Demo Day",
    days: "Later",
    items: [
      "Pharmacy stock integrations",
      "Interoperability with other clinic systems",
      "Advanced analytics",
    ],
  },
];

function IntelligenceLab() {
  const [sel, setSel] = useState(MODULES.find((m) => m.id === "extract")!);
  const k = KIND[sel.kind];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Saathi home">
            <SaathiLogo subtitle="Intelligence Lab" />
          </Link>
          <nav className="flex gap-2 text-sm">
            <a
              href="/#careloop"
              className="min-h-10 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground"
            >
              See CareLoop
            </a>
            <Link
              to="/"
              className="min-h-10 rounded-lg border border-border px-3 py-2 font-medium hover:bg-muted"
            >
              Home
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="inline-flex rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning">
          Proposed architecture, not implemented in Round 1
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
          AI drafts. Code decides the workflow. People approve.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Saathi uses AI only where language is the problem: Bangla voice and free-text messages.
          Anything that must be predictable, like deciding a task is overdue, is plain code a clinic
          can read. Select a step to inspect it.
        </p>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <ol
            className="relative space-y-1.5 border-l-2 border-border pl-4"
            aria-label="Pipeline steps"
          >
            {MODULES.map((m, i) => {
              const K = KIND[m.kind];
              return (
                <li key={m.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[23px] top-4 size-3 rounded-full ring-4 ring-background",
                      m.id === sel.id ? "bg-primary" : "bg-border",
                    )}
                    aria-hidden
                  />
                  <button
                    type="button"
                    onClick={() => setSel(m)}
                    aria-pressed={m.id === sel.id}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      m.id === sel.id
                        ? "border-primary bg-primary/5"
                        : "border-transparent hover:bg-muted",
                    )}
                  >
                    <span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        Step {i + 1}
                      </span>
                      <span className="block font-semibold">{m.name}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5",
                          K.cls,
                        )}
                      >
                        <K.Icon className="size-3.5" aria-hidden />
                        {K.label}
                      </span>
                      <span className="rounded-full border border-border px-2 py-0.5 font-medium">
                        {m.phase}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <section
            aria-live="polite"
            aria-labelledby="mod-title"
            className="rounded-2xl border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-6 lg:self-start"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs",
                  k.cls,
                )}
              >
                <k.Icon className="size-3.5" aria-hidden />
                {k.label}
              </span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium">
                Build phase {sel.phase}
              </span>
            </div>
            <h2 id="mod-title" className="mt-3 font-display text-2xl font-bold">
              {sel.name}
            </h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {DETAIL.map(([key, label]) => (
                <div key={key} className={cn(key === "does" && "sm:col-span-2")}>
                  <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-foreground">{sel[key]}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <section className="mt-16 grid gap-8 lg:grid-cols-2" aria-labelledby="eval">
          <div>
            <h2 id="eval" className="font-display text-2xl font-bold">
              How we will know it works
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Metrics we will report in the build phase. We have not measured any of them yet, so no
              scores are shown.
            </p>
            <table className="mt-4 w-full text-sm">
              <caption className="sr-only">Planned evaluation metrics</caption>
              <tbody className="divide-y divide-border">
                {METRICS.map(([m, d]) => (
                  <tr key={m}>
                    <th scope="row" className="py-2.5 pr-4 text-left font-semibold">
                      {m}
                    </th>
                    <td className="py-2.5 text-muted-foreground">{d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">Ten-day build plan</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Starts 11 December, 12:00 PM, when competition rules allow backend and AI code. P0 is
              the minimum product we commit to.
            </p>
            <ol className="mt-4 space-y-3">
              {PLAN.map((p) => (
                <li key={p.phase} className="rounded-2xl border border-border bg-card p-4">
                  <p className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold">{p.phase}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">{p.days}</span>
                  </p>
                  <ul className="mt-2 grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
                    {p.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}
