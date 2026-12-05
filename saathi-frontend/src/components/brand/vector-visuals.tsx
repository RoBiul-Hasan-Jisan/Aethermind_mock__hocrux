import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useT } from "@/lib/i18n";

/**
 * Warm, healthcare-native vector flow visuals using semantic theme tokens
 * so light and dark modes stay cohesive and approachable.
 */

export function HeroStoryStrip() {
  const t = useT();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((n) => (n + 1) % 3), 2400);
    return () => window.clearInterval(id);
  }, []);

  const steps = [
    {
      tag: "1 · Problem",
      title: "Lost paper Rx & repeat lab tests",
      tone: "border-danger/35 bg-danger-soft/35",
      badge: "bg-danger-soft text-danger",
      illustration: (
        <svg viewBox="0 0 180 96" fill="none" className="h-20 w-full" aria-hidden>
          {/* Scattered paper prescriptions & warning */}
          <g transform="translate(14, 14) rotate(-8 28 34)">
            <rect
              x="0"
              y="0"
              width="52"
              height="64"
              rx="8"
              className="fill-card stroke-danger/50"
              strokeWidth="1.8"
            />
            <text x="9" y="18" className="fill-danger text-[11px] font-extrabold">
              Rx
            </text>
            <path
              d="M9 28 H42 M9 38 H34 M9 48 H38"
              className="stroke-muted-foreground/45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(66, 18) rotate(6 32 30)">
            <rect
              x="0"
              y="0"
              width="58"
              height="60"
              rx="8"
              className="fill-card stroke-warning/55"
              strokeWidth="1.8"
            />
            <path
              d="M18 16v12l-5 9h18l-5-9V16"
              className="stroke-warning"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 45 H46"
              className="stroke-muted-foreground/45"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
          <circle
            cx="144"
            cy="46"
            r="18"
            className="fill-danger-soft stroke-danger/60"
            strokeWidth="1.8"
          />
          <path
            d="M138 40l12 12m0-12l-12 12"
            className="stroke-danger"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      tag: "2 · Solution",
      title: "One Care Passport QR, patient-approved",
      tone: "border-primary/40 bg-teal-soft/35",
      badge: "bg-teal-soft text-teal-soft-foreground",
      illustration: (
        <svg viewBox="0 0 180 96" fill="none" className="h-20 w-full" aria-hidden>
          {/* Phone / Passport card with QR & consent shield */}
          <rect
            x="34"
            y="10"
            width="76"
            height="76"
            rx="14"
            className="fill-card stroke-primary/60"
            strokeWidth="2"
          />
          <rect
            x="48"
            y="22"
            width="22"
            height="22"
            rx="4"
            className="fill-teal-soft stroke-primary"
            strokeWidth="1.8"
          />
          <rect x="54" y="28" width="10" height="10" rx="2" className="fill-primary" />
          <path
            d="M48 56 H96 M48 68 H84"
            className="stroke-primary/50"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Friendly consent shield */}
          <g transform="translate(116, 22)">
            <path
              d="M22 4 L40 12 V26 C40 38 31 46 22 50 C13 46 4 38 4 26 V12 Z"
              className="fill-success-soft stroke-success"
              strokeWidth="2"
            />
            <path
              d="M15 26l5 5 10-11"
              className="stroke-success"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      ),
    },
    {
      tag: "3 · Connected Care",
      title: "Doctor, lab & pharmacy in sync",
      tone: "border-info/35 bg-info-soft/35",
      badge: "bg-info-soft text-info",
      illustration: (
        <svg viewBox="0 0 180 96" fill="none" className="h-20 w-full" aria-hidden>
          {/* Doctor */}
          <g transform="translate(12, 16)">
            <rect
              x="0"
              y="0"
              width="46"
              height="64"
              rx="12"
              className="fill-card stroke-primary/45"
              strokeWidth="1.6"
            />
            <circle
              cx="23"
              cy="22"
              r="9"
              className="fill-sun-soft stroke-foreground/25"
              strokeWidth="1.2"
            />
            <path
              d="M10 52c0-9 6-14 13-14s13 5 13 14"
              className="fill-teal-soft stroke-primary/50"
              strokeWidth="1.5"
            />
          </g>
          {/* Clinic */}
          <g transform="translate(67, 12)">
            <rect
              x="0"
              y="0"
              width="46"
              height="72"
              rx="12"
              className="fill-card stroke-info/50"
              strokeWidth="1.6"
            />
            <rect x="11" y="18" width="24" height="36" rx="4" className="fill-info-soft" />
            <path
              d="M23 24v10M18 29h10"
              className="stroke-danger"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
          {/* Pharmacy */}
          <g transform="translate(122, 16)">
            <rect
              x="0"
              y="0"
              width="46"
              height="64"
              rx="12"
              className="fill-card stroke-pink/45"
              strokeWidth="1.6"
            />
            <g transform="translate(12, 22) rotate(-25 11 11)">
              <rect
                x="0"
                y="4"
                width="24"
                height="12"
                rx="6"
                className="fill-pink-soft stroke-pink"
                strokeWidth="1.6"
              />
              <rect x="12" y="4" width="12" height="12" rx="6" className="fill-teal-soft" />
            </g>
            <circle cx="34" cy="14" r="6" className="fill-success/20" />
            <path
              d="M31 14l2 2 4-4"
              className="stroke-success"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      ),
    },
  ];

  return (
    <div className="mt-10 rounded-3xl border border-border bg-card/85 p-4 shadow-card backdrop-blur-sm sm:p-5">
      <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {steps.map((step, idx) => {
          const isCurrent = active === idx;
          return (
            <div key={step.tag} className="contents">
              <button
                type="button"
                onClick={() => setActive(idx)}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-300 ${
                  isCurrent
                    ? `${step.tone} shadow-sm ring-2 ring-primary/35`
                    : "border-border/70 bg-background/60 opacity-85 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${step.badge}`}
                  >
                    {t(step.tag)}
                  </span>
                  {isCurrent && (
                    <span className="size-2 rounded-full bg-primary animate-pulse" aria-hidden />
                  )}
                </div>
                <div className="my-2">{step.illustration}</div>
                <p className="text-xs font-semibold text-foreground">{t(step.title)}</p>
              </button>
              {idx < steps.length - 1 && (
                <div className="hidden items-center justify-center md:flex" aria-hidden>
                  <ArrowRight
                    className={`size-4 transition-colors ${active === idx ? "text-primary" : "text-muted-foreground/45"}`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProblemFlowVector() {
  return (
    <svg
      viewBox="0 0 560 220"
      fill="none"
      className="w-full"
      role="img"
      aria-label="Paper prescriptions transforming into a single Care Passport"
    >
      {/* Left: Fragmented paper files */}
      <rect
        x="14"
        y="24"
        width="166"
        height="172"
        rx="18"
        className="fill-danger-soft/60 stroke-danger/35"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text x="97" y="48" textAnchor="middle" className="fill-danger text-[11px] font-bold">
        BEFORE SAATHI
      </text>

      <rect x="30" y="62" width="134" height="32" rx="9" className="fill-card stroke-danger/30" />
      <text x="44" y="82" className="fill-foreground text-[11px] font-semibold">
        Lost Paper Rx
      </text>

      <rect x="30" y="104" width="134" height="32" rx="9" className="fill-card stroke-danger/30" />
      <text x="44" y="124" className="fill-foreground text-[11px] font-semibold">
        Repeat Lab (৳900, example)
      </text>

      <rect x="30" y="146" width="134" height="32" rx="9" className="fill-card stroke-danger/30" />
      <text x="44" y="166" className="fill-foreground text-[11px] font-semibold">
        Missed Follow-up
      </text>

      {/* Center arrow */}
      <path d="M192 110 H248" className="stroke-primary" strokeWidth="2.5" strokeDasharray="5 4" />
      <path
        d="M240 102 L250 110 L240 118"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Right: Unified Care Passport */}
      <rect
        x="262"
        y="20"
        width="284"
        height="180"
        rx="20"
        className="fill-teal-soft/65 stroke-primary/45"
        strokeWidth="2"
      />
      <text x="284" y="46" className="fill-teal-soft-foreground text-[11px] font-bold">
        WITH SAATHI · ONE CARE PASSPORT
      </text>

      <rect x="284" y="62" width="240" height="36" rx="10" className="fill-card" />
      <circle cx="304" cy="80" r="8" className="fill-success/20" />
      <path
        d="M300 80l3 3 5-6"
        className="stroke-success"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="322" y="84" className="fill-foreground text-[12px] font-semibold">
        QR Passport · Allergies & Rx
      </text>

      <rect x="284" y="106" width="240" height="36" rx="10" className="fill-card" />
      <circle cx="304" cy="124" r="8" className="fill-primary/20" />
      <path
        d="M300 124l3 3 5-6"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="322" y="128" className="fill-foreground text-[12px] font-semibold">
        Past Labs Shared · ৳0 Repeat
      </text>

      <rect x="284" y="150" width="240" height="36" rx="10" className="fill-card" />
      <circle cx="304" cy="168" r="8" className="fill-info/20" />
      <path
        d="M300 168l3 3 5-6"
        className="stroke-info"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="322" y="172" className="fill-foreground text-[12px] font-semibold">
        CareLoop Reminders Synced
      </text>
    </svg>
  );
}

export function JourneyFlowVector() {
  const nodes = [
    {
      x: 24,
      title: "1. Patient",
      sub: "QR Passport",
      card: "fill-teal-soft/75 stroke-primary/50",
      badge: "fill-primary",
    },
    {
      x: 160,
      title: "2. Clinic",
      sub: "30d Consent",
      card: "fill-sun-soft/75 stroke-sun/55",
      badge: "fill-sun",
    },
    {
      x: 296,
      title: "3. Lab",
      sub: "Live Report",
      card: "fill-info-soft/75 stroke-info/50",
      badge: "fill-info",
    },
    {
      x: 432,
      title: "4. Pharmacy",
      sub: "24h Stock",
      card: "fill-pink-soft/75 stroke-pink/50",
      badge: "fill-pink",
    },
  ];
  return (
    <svg
      viewBox="0 0 560 190"
      fill="none"
      className="w-full"
      role="img"
      aria-label="Connected patient, clinic, lab, and pharmacy journey"
    >
      <path d="M76 95 H484" className="stroke-primary/45" strokeWidth="2.5" strokeDasharray="6 5" />
      {nodes.map((node) => (
        <g key={node.title}>
          <rect
            x={node.x}
            y="34"
            width="104"
            height="122"
            rx="18"
            className={node.card}
            strokeWidth="1.8"
          />
          <circle cx={node.x + 52} cy="72" r="18" className="fill-card" />
          <circle cx={node.x + 52} cy="72" r="6.5" className={node.badge} />
          <text
            x={node.x + 52}
            y="114"
            textAnchor="middle"
            className="fill-foreground text-[12px] font-bold"
          >
            {node.title}
          </text>
          <text
            x={node.x + 52}
            y="132"
            textAnchor="middle"
            className="fill-muted-foreground text-[10px] font-medium"
          >
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}
