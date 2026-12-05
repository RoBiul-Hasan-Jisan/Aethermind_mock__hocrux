import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  FlaskConical,
  HeartHandshake,
  Pill,
  Stethoscope,
  UserRound,
  UsersRound,
  Waypoints,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NodeId =
  "patient" | "doctor" | "coordinator" | "specialist" | "caregiver" | "pharmacy" | "lab";

const C = 260; // centre of a 520 x 520 canvas
const R = 190;

const NODES: {
  id: Exclude<NodeId, "patient">;
  label: string;
  angle: number;
  Icon: typeof UserRound;
  does: string;
  sees: string;
  consent: string;
  cta: string;
}[] = [
  {
    id: "doctor",
    label: "Doctor",
    angle: -90,
    Icon: Stethoscope,
    does: "Signs follow-up plans, makes referrals, reviews flagged check-ins.",
    sees: "History the patient chose to share, their own plans, referral summaries coming back.",
    consent: "Records from other clinics.",
    cta: "Register with BMDC",
  },
  {
    id: "coordinator",
    label: "Care coordinator",
    angle: -30,
    Icon: UsersRound,
    does: "Works the follow-up queue: reviews drafts, calls patients, rebooks visits.",
    sees: "Open tasks and check-ins for their clinic only.",
    consent: "Anything outside their clinic's tasks.",
    cta: "See the clinic queue",
  },
  {
    id: "specialist",
    label: "Specialist",
    angle: 30,
    Icon: Waypoints,
    does: "Receives referrals with context and sends a summary back.",
    sees: "The referral note and records the patient approved for this visit.",
    consent: "Full history beyond the referral.",
    cta: "Open the doctor demo",
  },
  {
    id: "lab",
    label: "Lab",
    angle: 90,
    Icon: FlaskConical,
    does: "Uploads reports straight to the patient's timeline.",
    sees: "Ordered tests only.",
    consent: "Diagnoses and other reports.",
    cta: "Open the lab demo",
  },
  {
    id: "pharmacy",
    label: "Pharmacy",
    angle: 150,
    Icon: Pill,
    does: "Shows medicine stock and dispenses prescriptions.",
    sees: "The prescription it is asked to fill.",
    consent: "Medical history.",
    cta: "Explore the pharmacy portal",
  },
  {
    id: "caregiver",
    label: "Caregiver",
    angle: 210,
    Icon: HeartHandshake,
    does: "Helps a parent reply to check-ins and keep appointments.",
    sees: "Only what the patient granted, for a set time.",
    consent: "Everything; access expires automatically.",
    cta: "See consent controls",
  },
];

/** Relationships beyond the patient spoke. */
const LINKS: [NodeId, NodeId, string][] = [
  ["doctor", "specialist", "Referral and summary return"],
  ["doctor", "coordinator", "Plans become tasks"],
  ["doctor", "lab", "Test orders and reports"],
  ["doctor", "pharmacy", "Prescriptions"],
  ["coordinator", "caregiver", "Reminder calls"],
];

const pos = (id: NodeId) => {
  if (id === "patient") return { x: C, y: C };
  const a = (NODES.find((n) => n.id === id)!.angle * Math.PI) / 180;
  return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
};

const NET_CSS = `
@keyframes cn-flow { to { stroke-dashoffset: -24 } }
@keyframes cn-draw { from { stroke-dashoffset: 400 } to { stroke-dashoffset: 0 } }
.cn-flow { stroke-dasharray: 6 6; animation: cn-flow .9s linear infinite }
.cn-in .cn-edge { stroke-dasharray: 400; animation: cn-draw 1.1s cubic-bezier(.65,0,.35,1) both }
@media (prefers-reduced-motion: reduce) { .cn-flow, .cn-in .cn-edge { animation: none !important; stroke-dasharray: none } }
`;

export function CareNetwork({ t }: { t: (s: string) => string }) {
  const [sel, setSel] = useState<Exclude<NodeId, "patient">>("doctor");
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setSeen(true), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const node = NODES.find((n) => n.id === sel)!;
  const active = (a: NodeId, b: NodeId) => a === sel || b === sel;

  return (
    <section
      id="network"
      aria-labelledby="network-title"
      className="mx-auto max-w-7xl px-5 py-16 lg:py-24"
    >
      <style>{NET_CSS}</style>
      <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="text-sm font-semibold text-primary">{t("The care network")}</p>
          <h2
            id="network-title"
            className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.05]"
          >
            {t("One patient. Six people who need to stay in sync.")}
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
            {t(
              "Select anyone in the network to see what they do in Saathi, what they can see, and what always needs the patient's consent.",
            )}
          </p>

          <div className="mt-7 rounded-2xl border border-border bg-card p-5" aria-live="polite">
            <p className="flex items-center gap-2 font-display text-xl font-bold">
              <node.Icon className="size-5 text-primary" aria-hidden /> {t(node.label)}
            </p>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">{t("Does")}</dt>
                <dd>{t(node.does)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">{t("Sees")}</dt>
                <dd>{t(node.sees)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  {t("Needs the patient's consent for")}
                </dt>
                <dd>{t(node.consent)}</dd>
              </div>
            </dl>
            <Link
              to="/login"
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t(node.cta)} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div
          ref={ref}
          className={cn("relative mx-auto aspect-square w-full max-w-[520px]", seen && "cn-in")}
        >
          <svg viewBox="0 0 520 520" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle
              cx={C}
              cy={C}
              r={R}
              fill="none"
              className="stroke-border"
              strokeDasharray="2 8"
            />
            {NODES.map((n) => {
              const p = pos(n.id);
              const on = n.id === sel;
              return (
                <g key={n.id}>
                  <line
                    className={cn("cn-edge", on ? "stroke-primary" : "stroke-border")}
                    x1={C}
                    y1={C}
                    x2={p.x}
                    y2={p.y}
                    strokeWidth={on ? 3 : 1.5}
                  />
                  {on && (
                    <line
                      className="cn-flow stroke-[#8FE3C6]"
                      x1={C}
                      y1={C}
                      x2={p.x}
                      y2={p.y}
                      strokeWidth="3"
                    />
                  )}
                </g>
              );
            })}
            {LINKS.map(([a, b, label]) => {
              const p = pos(a),
                q = pos(b);
              const on = active(a, b);
              const mx = (p.x + q.x) / 2 + (C - (p.x + q.x) / 2) * -0.25;
              const my = (p.y + q.y) / 2 + (C - (p.y + q.y) / 2) * -0.25;
              return (
                <g key={label}>
                  <path
                    d={`M${p.x} ${p.y} Q${mx} ${my} ${q.x} ${q.y}`}
                    fill="none"
                    className={cn("cn-edge", on ? "stroke-primary/70" : "stroke-border/70")}
                    strokeWidth={on ? 2 : 1}
                  />
                  {on && (
                    <path
                      d={`M${p.x} ${p.y} Q${mx} ${my} ${q.x} ${q.y}`}
                      fill="none"
                      className="cn-flow stroke-primary"
                      strokeWidth="2"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Patient at the centre */}
          <div
            className="absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center"
            style={{ left: "50%", top: "50%" }}
          >
            <span className="grid size-24 place-items-center rounded-full bg-[#103B35] text-center text-white shadow-[0_20px_50px_-20px_rgba(16,59,53,.8)] ring-8 ring-primary/10">
              <span>
                <UserRound className="mx-auto size-6 text-[#8FE3C6]" aria-hidden />
                <span className="mt-0.5 block text-xs font-semibold">{t("Patient")}</span>
              </span>
            </span>
          </div>

          {NODES.map((n) => {
            const p = pos(n.id);
            const on = n.id === sel;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSel(n.id)}
                onMouseEnter={() => setSel(n.id)}
                aria-pressed={on}
                className={cn(
                  "absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-2xl px-2 py-1.5 transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
                  on && "scale-110",
                )}
                style={{ left: `${(p.x / 520) * 100}%`, top: `${(p.y / 520) * 100}%` }}
              >
                <span
                  className={cn(
                    "grid size-14 place-items-center rounded-2xl border-2 bg-card shadow-card transition-colors",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-foreground",
                  )}
                >
                  <n.Icon className="size-6" aria-hidden />
                </span>
                <span
                  className={cn(
                    "rounded-md bg-background/90 px-1.5 text-xs font-semibold whitespace-nowrap",
                    on ? "text-primary" : "text-foreground",
                  )}
                >
                  {t(n.label)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
