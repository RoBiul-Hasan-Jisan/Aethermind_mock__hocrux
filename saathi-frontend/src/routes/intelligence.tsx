import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bot, Code2, UserCheck } from "lucide-react";
import { SaathiLogo } from "@/components/brand/logo";
import { MODULES, type Module } from "@/components/careloop/careloop-data";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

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
          <nav className="flex shrink-0 gap-2 text-sm whitespace-nowrap">
            <a
              href="/#careloop"
              className="min-h-10 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground"
            >
              See CareLoop
            </a>
            <Link
              to="/"
              className="hidden min-h-10 rounded-lg border border-border px-3 py-2 font-medium hover:bg-muted sm:inline-flex"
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

        <FlowDiagram
          selected={sel.id}
          onSelect={(id) => setSel(MODULES.find((m) => m.id === id)!)}
        />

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

/* Signal-flow map of the nine steps. Two rows in a snake so it reads left to right, then back. */
const FLOW_CSS = `
@keyframes ff-dash { to { stroke-dashoffset: -28 } }
.ff-flow { stroke-dasharray: 8 6; animation: ff-dash 1.1s linear infinite }
@media (prefers-reduced-motion: reduce) { .ff-flow { animation: none } }
`;
const NODE_POS = MODULES.map((_, i) =>
  i < 5 ? { x: 100 + i * 200, y: 70 } : { x: 900 - (i - 5) * 200, y: 220 },
);
const KIND_STYLE = {
  AI: { fill: "#087F70", stroke: "#087F70", text: "#FFFFFF" },
  Rules: { fill: "var(--card)", stroke: "var(--border)", text: "var(--foreground)" },
  Human: { fill: "#F7E9D2", stroke: "#C78B36", text: "#6B4512" },
} as const;

/** Splits a step name over two lines near the middle so it fits its box. */
function wrap(name: string): string[] {
  if (name.length <= 17) return [name];
  const mid = name.length / 2;
  let cut = -1;
  for (let i = 0; i < name.length; i++)
    if (
      (name[i] === " " || name[i] === "-") &&
      (cut < 0 || Math.abs(i - mid) < Math.abs(cut - mid))
    )
      cut = i;
  if (cut < 0) return [name];
  return [name.slice(0, cut + (name[cut] === "-" ? 1 : 0)), name.slice(cut + 1)];
}

function FlowDiagram({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const t = useT();
  const si = MODULES.findIndex((m) => m.id === selected);
  return (
    <figure
      className="mt-10 hidden rounded-3xl border border-border bg-card p-4 lg:block"
      aria-label="Pipeline diagram"
    >
      <style>{FLOW_CSS}</style>
      <svg viewBox="0 0 1060 300" className="w-full">
        {NODE_POS.slice(0, -1).map((a, i) => {
          const b = NODE_POS[i + 1]!;
          const d =
            a.y === b.y
              ? `M${a.x} ${a.y} L${b.x} ${b.y}`
              : `M${a.x + 84} ${a.y} C ${a.x + 150} ${a.y}, ${b.x + 150} ${b.y}, ${b.x + 84} ${b.y}`;
          const live = i === si || i + 1 === si;
          return (
            <g key={i}>
              <path d={d} fill="none" className="stroke-border" strokeWidth="2" />
              <path
                d={d}
                fill="none"
                className={cn("ff-flow", live ? "stroke-primary" : "stroke-primary/35")}
                strokeWidth={live ? 3 : 2}
              />
            </g>
          );
        })}
        {MODULES.map((m, i) => {
          const p = NODE_POS[i]!;
          const st = KIND_STYLE[m.kind];
          const on = m.id === selected;
          const lines = wrap(t(m.name));
          return (
            <g
              key={m.id}
              role="button"
              tabIndex={0}
              aria-label={`${m.name}, ${KIND[m.kind].label}, ${m.phase}`}
              aria-pressed={on}
              onClick={() => onSelect(m.id)}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(m.id))
              }
              className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#087F70] [&:focus-visible>rect]:stroke-[3]"
            >
              {on && (
                <rect
                  x={p.x - 90}
                  y={p.y - 40}
                  width="180"
                  height="80"
                  rx="20"
                  fill="none"
                  stroke="#8FE3C6"
                  strokeWidth="6"
                  opacity=".6"
                />
              )}
              <rect
                x={p.x - 84}
                y={p.y - 34}
                width="168"
                height="68"
                rx="16"
                fill={st.fill}
                stroke={on ? "#087F70" : st.stroke}
                strokeWidth={on ? 2.5 : 1.5}
              />
              {lines.map((line, k) => (
                <text
                  key={k}
                  x={p.x}
                  y={p.y - (lines.length === 2 ? 10 : 2) + k * 16}
                  textAnchor="middle"
                  fill={st.text}
                  fontSize="13"
                  fontWeight="700"
                  data-no-bn
                >
                  {line}
                </text>
              ))}
              <text
                x={p.x}
                y={p.y + (lines.length === 2 ? 24 : 17)}
                textAnchor="middle"
                fill={st.text}
                fontSize="11"
                opacity=".8"
              >
                {t(KIND[m.kind].label)} · {m.phase}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-4 px-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded bg-[#087F70]" />
          AI model
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-border bg-card" />
          Plain code
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded border border-[#C78B36] bg-[#F7E9D2]" />
          Person
        </span>
        <span>Select a step on the map or in the list below.</span>
      </figcaption>
    </figure>
  );
}
