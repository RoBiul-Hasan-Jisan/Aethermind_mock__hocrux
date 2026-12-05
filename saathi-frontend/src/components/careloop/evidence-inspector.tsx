import { useState } from "react";
import {
  CircleHelp,
  CircleCheck,
  CircleDashed,
  CircleAlert,
  FileText,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AUDIT,
  FIELDS,
  MESSAGE,
  MESSAGE_EN,
  type ReviewStatus,
  type SpanId,
} from "./careloop-data";

const STATUS: Record<ReviewStatus, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  "needs-review": {
    label: "Needs human review",
    cls: "bg-warning-soft text-warning",
    Icon: CircleAlert,
  },
  accepted: { label: "Accepted by staff", cls: "bg-success-soft text-success", Icon: CircleCheck },
  unresolved: { label: "Marked unresolved", cls: "bg-danger-soft text-danger", Icon: CircleDashed },
  unknown: { label: "Unknown, not guessed", cls: "bg-neutral-soft text-neutral", Icon: CircleHelp },
};

export function StatusPill({ status }: { status: ReviewStatus }) {
  const { label, cls, Icon } = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        cls,
      )}
    >
      <Icon className="size-3.5" aria-hidden /> {label}
    </span>
  );
}

/**
 * Split-panel view of one fictional check-in. Selecting a field highlights the words it was drawn from.
 * Review buttons switch between predetermined display states; no data is processed.
 */
export function EvidenceInspector() {
  const [selected, setSelected] = useState<SpanId>("medication");
  const [states, setStates] = useState<Record<SpanId, ReviewStatus>>(
    () => Object.fromEntries(FIELDS.map((f) => [f.id, f.status])) as Record<SpanId, ReviewStatus>,
  );
  const [log, setLog] = useState(AUDIT);
  const field = FIELDS.find((f) => f.id === selected)!;

  const review = (status: ReviewStatus) => {
    setStates((s) => ({ ...s, [selected]: status }));
    setLog((l) => [
      ...l,
      {
        time: "5 Dec, 09:4" + Math.min(9, l.length),
        who: "Shapla Das",
        what: `${status === "accepted" ? "Accepted" : "Marked unresolved"}: ${field.label.toLowerCase()}`,
      },
    ]);
  };

  return (
    <div className="grid gap-3 lg:grid-cols-[1.05fr_1fr_0.95fr]">
      {/* Source */}
      <section
        aria-labelledby="ei-source"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <h3
          id="ei-source"
          className="flex items-center gap-2 text-sm font-semibold text-foreground"
        >
          <FileText className="size-4 text-primary" aria-hidden /> Patient's message
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Fictional Bangla check-in, message M-0147
        </p>
        <p lang="bn" className="mt-4 font-bn text-lg leading-[2.1] text-foreground">
          {MESSAGE.map((m, i) =>
            m.span ? (
              <mark
                key={i}
                data-span={m.span}
                className={cn(
                  "rounded-md px-0.5 text-foreground transition-colors duration-200 motion-reduce:transition-none",
                  m.span === selected ? "bg-primary/20 ring-2 ring-primary" : "bg-transparent",
                )}
              >
                {m.text}
              </mark>
            ) : (
              <span key={i}>{m.text}</span>
            ),
          )}
        </p>
        <details className="mt-4 text-sm text-muted-foreground">
          <summary className="cursor-pointer font-medium text-foreground">
            English translation (example)
          </summary>
          <p className="mt-2 leading-relaxed">{MESSAGE_EN}</p>
        </details>
      </section>

      {/* Fields */}
      <section
        aria-labelledby="ei-fields"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <h3 id="ei-fields" className="text-sm font-semibold text-foreground">
          Draft summary for staff
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Illustrative output of the proposed extraction step. Select a field to see its evidence.
        </p>
        <ul className="mt-4 space-y-2" role="listbox" aria-label="Summary fields">
          {FIELDS.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                role="option"
                aria-selected={f.id === selected}
                onClick={() => setSelected(f.id)}
                className={cn(
                  "w-full rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  f.id === selected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/60",
                )}
              >
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">{f.label}</span>
                  <StatusPill status={states[f.id]} />
                </span>
                <span className="mt-1 block text-sm font-medium text-foreground">{f.value}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* Review */}
      <section
        aria-labelledby="ei-review"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
        aria-live="polite"
      >
        <h3 id="ei-review" className="text-sm font-semibold text-foreground">
          Human review
        </h3>
        <dl className="mt-3 space-y-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Evidence</dt>
            <dd lang="bn" className="mt-0.5 font-bn text-foreground">
              "{MESSAGE.find((m) => m.span === selected)?.text}"
            </dd>
            <dd className="mt-0.5 text-muted-foreground">{field.translation}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Why it matters</dt>
            <dd className="mt-0.5 text-foreground">{field.note}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd className="mt-1">
              <StatusPill status={states[selected]} />
            </dd>
          </div>
        </dl>
        {states[selected] !== "unknown" && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => review("accepted")}
              className="min-h-10 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Accept field
            </button>
            <button
              type="button"
              onClick={() => review("unresolved")}
              className="min-h-10 rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Mark unresolved
            </button>
          </div>
        )}
        <h4 className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <History className="size-3.5" aria-hidden /> Audit history
        </h4>
        <ol className="mt-2 space-y-1.5 border-l border-border pl-3 text-xs">
          {log.map((a, i) => (
            <li key={i}>
              <span className="tabular-nums text-muted-foreground">{a.time}</span>{" "}
              <span className="font-medium text-foreground">{a.who}</span>
              <span className="block text-muted-foreground">{a.what}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
