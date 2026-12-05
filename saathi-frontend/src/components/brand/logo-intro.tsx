import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import saathiLogo from "@/assets/saathi-logo.png";
import { useLang } from "@/lib/i18n";
import { useBooting } from "@/services/hospital/store";
import { cn } from "@/lib/utils";

const INTRO_KEY = "saathi.intro-seen.v2";

/** Four people in one care journey; the loop lights each as it passes. */
const NODES = [
  { en: "Patient", bn: "রোগী", x: 200, y: 40 },
  { en: "Clinic", bn: "ক্লিনিক", x: 360, y: 200 },
  { en: "Specialist", bn: "বিশেষজ্ঞ", x: 200, y: 360 },
  { en: "Pharmacy", bn: "ফার্মেসি", x: 40, y: 200 },
] as const;

const LOOP = "M200 40 A160 160 0 1 1 199.9 40";
const LEN = 1006; // circumference of r=160

const INTRO_CSS = `
.si-root { --em:#137D70; --mint:#8FE3C6; --forest:#0D2F2A; }
@keyframes si-draw { from { stroke-dashoffset: ${LEN} } to { stroke-dashoffset: 0 } }
@keyframes si-node { 0% { transform: scale(.4); opacity: 0 } 60% { transform: scale(1.15); opacity: 1 } 100% { transform: scale(1); opacity: 1 } }
@keyframes si-label { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes si-rise { from { opacity: 0; transform: translateY(28px); filter: blur(6px) } to { opacity: 1; transform: none; filter: blur(0) } }
@keyframes si-core { 0% { transform: scale(.5) rotate(-12deg); opacity: 0 } 100% { transform: scale(1) rotate(0); opacity: 1 } }
@keyframes si-pulse { 0% { r: 46; opacity: .55 } 100% { r: 120; opacity: 0 } }
@keyframes si-curtain { to { clip-path: inset(0 0 100% 0) } }
.si-loop { stroke-dasharray: ${LEN}; animation: si-draw 1.05s cubic-bezier(.65,0,.35,1) .1s both }
.si-node { transform-box: fill-box; transform-origin: center; animation: si-node .42s cubic-bezier(.3,1.4,.5,1) both }
.si-label { animation: si-label .35s ease-out both }
.si-core { animation: si-core .55s cubic-bezier(.2,.9,.3,1.25) .9s both }
.si-ring { animation: si-pulse 1.1s ease-out 1.15s both }
.si-word span { display: inline-block; animation: si-rise .6s cubic-bezier(.2,.8,.2,1) both }
.si-exit { animation: si-curtain .62s cubic-bezier(.76,0,.24,1) both }
@media (prefers-reduced-motion: reduce) {
  .si-loop, .si-node, .si-label, .si-core, .si-ring, .si-word span { animation: none !important; stroke-dashoffset: 0 }
  .si-exit { animation: none; opacity: 0 }
}
`;

/**
 * First-visit brand intro (~1.9s, skippable, once per session): the care loop draws itself through
 * patient, clinic, specialist and pharmacy, the bilingual wordmark rises, then a curtain lifts.
 */
export function LogoIntro({ onFinish }: { onFinish?: () => void }) {
  const lang = useLang();
  const [phase, setPhase] = useState<"play" | "exit" | "hidden">("hidden");

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      import.meta.env.MODE === "test" ||
      window.sessionStorage.getItem(INTRO_KEY)
    ) {
      onFinish?.();
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("play");
    const tExit = window.setTimeout(() => setPhase("exit"), reduced ? 500 : 1700);
    const tDone = window.setTimeout(
      () => {
        window.sessionStorage.setItem(INTRO_KEY, "1");
        setPhase("hidden");
        onFinish?.();
      },
      reduced ? 560 : 2320,
    );
    return () => {
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onFinish]);

  if (phase === "hidden") return null;

  const bn = lang === "bn";
  const skip = () => {
    window.sessionStorage.setItem(INTRO_KEY, "1");
    setPhase("hidden");
    onFinish?.();
  };

  return (
    <div
      role="status"
      aria-label={bn ? "সাথী লোড হচ্ছে" : "Saathi is loading"}
      className={cn(
        "si-root fixed inset-0 z-[100] grid place-items-center overflow-hidden px-6",
        phase === "exit" && "si-exit pointer-events-none",
      )}
      style={{
        background:
          "radial-gradient(60rem 40rem at 50% 45%, #15524A 0%, #0D2F2A 55%, #071F1B 100%)",
      }}
    >
      <style>{INTRO_CSS}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <button
        type="button"
        onClick={skip}
        className="absolute top-5 right-5 min-h-10 rounded-full border border-white/20 px-4 text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {bn ? "এড়িয়ে যান" : "Skip intro"}
      </button>

      <div className="relative flex flex-col items-center text-center">
        <div className="relative">
          <svg
            viewBox="-120 -10 640 420"
            className="h-[min(46vh,340px)] max-w-[92vw] w-auto"
            aria-hidden
          >
            <defs>
              <linearGradient id="si-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8FE3C6" />
                <stop offset="1" stopColor="#137D70" />
              </linearGradient>
            </defs>
            <circle
              cx="200"
              cy="200"
              r="160"
              fill="none"
              stroke="#fff"
              strokeOpacity=".08"
              strokeWidth="2"
            />
            <path
              className="si-loop"
              d={LOOP}
              fill="none"
              stroke="url(#si-g)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              className="si-ring"
              cx="200"
              cy="200"
              r="46"
              fill="none"
              stroke="#8FE3C6"
              strokeWidth="2"
            />
            {NODES.map((n, i) => {
              const delay = 0.1 + i * 0.26;
              const lx = n.x === 200 ? 200 : n.x > 200 ? n.x + 26 : n.x - 26;
              const ly = n.y === 200 ? 205 : n.y < 200 ? n.y - 22 : n.y + 34;
              const anchor = n.x === 200 ? "middle" : n.x > 200 ? "start" : "end";
              return (
                <g key={n.en}>
                  <circle
                    className="si-node"
                    style={{ animationDelay: `${delay}s` }}
                    cx={n.x}
                    cy={n.y}
                    r="13"
                    fill="#0D2F2A"
                    stroke="#8FE3C6"
                    strokeWidth="4"
                  />
                  <text
                    className="si-label"
                    style={{
                      animationDelay: `${delay + 0.12}s`,
                      fontFamily: bn ? "var(--font-bn)" : "var(--font-sans)",
                    }}
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    fill="#D8F3E9"
                    fontSize="17"
                    fontWeight="600"
                  >
                    {bn ? n.bn : n.en}
                  </text>
                </g>
              );
            })}
          </svg>
          {/* The team's logo, as a real image so every browser renders it, on a glowing tile at the loop's centre. */}
          <div
            className="si-core absolute inset-0 m-auto grid place-items-center rounded-[30%] bg-[#F8F9F4] shadow-[0_0_0_6px_rgba(143,227,198,.18),0_0_60px_10px_rgba(143,227,198,.35)]"
            style={{
              height: "calc(min(46vh, 340px) * 0.3)",
              width: "calc(min(46vh, 340px) * 0.3)",
            }}
          >
            <img
              src={saathiLogo}
              alt=""
              className="h-[70%] w-auto object-contain"
              draggable={false}
            />
          </div>
        </div>

        <p
          data-no-bn
          className="si-word mt-4 flex items-baseline gap-3 font-display text-5xl font-extrabold tracking-tight text-[#F8F9F4] sm:text-6xl"
        >
          <span style={{ animationDelay: "0.85s" }}>Saathi</span>
          <span
            lang="bn"
            className="font-bn font-bold text-[#8FE3C6]"
            style={{ animationDelay: "1s" }}
          >
            সাথী
          </span>
        </p>
        <p className="si-word mt-3 text-sm font-medium text-[#B8D6CC] sm:text-base">
          <span style={{ animationDelay: "1.15s" }}>
            {bn
              ? "প্রতিটি রোগী। প্রতিটি রেফারেল। প্রতিটি ফলো-আপ।"
              : "Every patient. Every referral. Every follow-up."}
          </span>
        </p>
      </div>
    </div>
  );
}

const LOADER_CSS = `
@keyframes sp-bar { 0% { transform: translateX(-100%) } 100% { transform: translateX(100%) } }
@keyframes sp-spin { to { transform: rotate(360deg) } }
@keyframes sp-arc { 0% { stroke-dashoffset: 260 } 50% { stroke-dashoffset: 70 } 100% { stroke-dashoffset: 260 } }
@keyframes sp-dot { 0%, 70%, 100% { opacity: .25; transform: scale(.7) } 20% { opacity: 1; transform: scale(1.25) } }
@keyframes sp-breathe { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.06) } }
@keyframes sp-in { from { opacity: 0; transform: scale(.85) } to { opacity: 1; transform: none } }
.sp-card { animation: sp-in .22s cubic-bezier(.2,.8,.2,1) both }
.sp-ring { transform-origin: 50% 50%; animation: sp-spin 1.4s linear infinite }
.sp-arc { stroke-dasharray: 300; animation: sp-arc 1.4s ease-in-out infinite }
.sp-dot { transform-box: fill-box; transform-origin: center; animation: sp-dot 1.2s ease-in-out infinite }
.sp-logo { animation: sp-breathe 1.6s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .sp-ring, .sp-arc, .sp-dot, .sp-logo, .sp-bar { animation: none !important }
  .sp-arc { stroke-dashoffset: 90 }
  .sp-dot { opacity: .8 }
}
`;

/**
 * Loading indicator for first load and route changes: the Saathi logo inside a care-loop
 * ring, with the four care points (patient, clinic, specialist, pharmacy) lighting in turn,
 * plus a thin progress bar on top. It never blocks clicks.
 */
export function LogoProcessing({ enabled = true }: { enabled?: boolean }) {
  const lang = useLang();
  const booting = useBooting();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [navPulse, setNavPulse] = useState(false);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (typeof window === "undefined" || import.meta.env.MODE === "test") return undefined;
    if (prevPath.current === pathname) return undefined;
    prevPath.current = pathname;
    if (!enabled) return undefined;
    setNavPulse(true);
    const id = window.setTimeout(() => setNavPulse(false), 650);
    return () => window.clearTimeout(id);
  }, [pathname, enabled]);

  if (typeof window === "undefined" || import.meta.env.MODE === "test" || !enabled) return null;
  if (!(booting || isLoading || navPulse)) return null;
  const bn = lang === "bn";

  return (
    <div
      role="status"
      aria-label={bn ? "সাথী লোড হচ্ছে" : "Saathi is loading"}
      className="pointer-events-none fixed inset-0 z-[90]"
    >
      <style>{LOADER_CSS}</style>
      <div className="absolute inset-x-0 top-0 h-[3px] overflow-hidden bg-primary/15">
        <div className="sp-bar h-full w-1/2 animate-[sp-bar_.9s_cubic-bezier(.4,0,.2,1)_infinite] bg-gradient-to-r from-transparent via-primary to-[#8FE3C6]" />
      </div>
      <div className="absolute inset-0 grid place-items-center bg-background/30 backdrop-blur-[1.5px]">
        <div className="sp-card flex flex-col items-center gap-3.5">
          <div className="relative grid size-24 place-items-center rounded-full bg-card shadow-[0_18px_50px_-18px_rgba(16,59,53,.55),0_0_0_1px_rgba(16,59,53,.08)]">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
              <defs>
                <linearGradient id="sp-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#087F70" />
                  <stop offset="100%" stopColor="#8FE3C6" />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#087F70"
                strokeOpacity=".12"
                strokeWidth="3"
              />
              <g className="sp-ring">
                <circle
                  className="sp-arc"
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="url(#sp-grad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>
              {[
                [50, 6],
                [94, 50],
                [50, 94],
                [6, 50],
              ].map(([cx, cy], k) => (
                <circle
                  key={k}
                  className="sp-dot"
                  cx={cx}
                  cy={cy}
                  r="3.6"
                  fill={k % 2 ? "#8FE3C6" : "#087F70"}
                  style={{ animationDelay: `${k * 0.3}s` }}
                />
              ))}
            </svg>
            <span className="sp-logo grid size-14 place-items-center rounded-full bg-[#F8F9F4]">
              <img
                src={saathiLogo}
                alt=""
                className="h-9 w-auto object-contain"
                draggable={false}
              />
            </span>
          </div>
          <span
            data-no-bn
            className="rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-foreground shadow-sm"
          >
            {bn ? "সাথী · লোড হচ্ছে…" : "Saathi · loading…"}
          </span>
        </div>
      </div>
    </div>
  );
}
