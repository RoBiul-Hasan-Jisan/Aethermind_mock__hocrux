import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CheckCircle2, ClipboardCheck, Mic } from "lucide-react";
import { GuideFace, startTour } from "@/components/guide/tour-guide";
import { cn } from "@/lib/utils";

const HERO_CSS = `
@keyframes ch-rise { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes ch-pop { from { opacity: 0; transform: translateY(18px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes ch-draw { from { stroke-dashoffset: 1700 } to { stroke-dashoffset: 0 } }
@keyframes ch-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
@keyframes ch-wave { 0%,100% { transform: scaleY(.3) } 50% { transform: scaleY(1) } }
.ch-rise { animation: ch-rise .8s cubic-bezier(.2,.8,.2,1) both }
@keyframes ch-slide { from { transform: translateY(22px) } to { transform: none } }
/* The headline is the largest paint: it slides but never starts invisible. */
.ch-slide { animation: ch-slide .8s cubic-bezier(.2,.8,.2,1) both }
.ch-pop { animation: ch-pop .7s cubic-bezier(.2,.8,.2,1) both }
.ch-draw { stroke-dasharray: 1700; animation: ch-draw 1.8s cubic-bezier(.65,0,.35,1) .3s both }
.ch-float { animation: ch-float 7s ease-in-out infinite }
.ch-wave span { transform-origin: center; animation: ch-wave 1.2s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) { .ch-rise, .ch-slide, .ch-pop, .ch-draw, .ch-float, .ch-wave span { animation: none !important } }
`;

const LOOP_D =
  "M120 300 C 120 110, 520 70, 560 250 C 600 430, 230 520, 150 400 C 115 350, 118 320, 120 300 Z";

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return r;
}

/** Landing hero: editorial headline plus an illustrative composition of the CareLoop in motion. */
export function CinematicHero({ demoTo, t }: { demoTo: string; t: (s: string) => string }) {
  const reduced = useReduced();
  const [accepted, setAccepted] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setAccepted(true), reduced ? 0 : 2600);
    return () => window.clearTimeout(id);
  }, [reduced]);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden text-[#F8F9F4]"
      style={{
        background:
          "radial-gradient(70rem 40rem at 78% 30%, #1B5E55 0%, #103B35 45%, #0A2925 100%)",
      }}
    >
      <style>{HERO_CSS}</style>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-16 lg:grid-cols-[1.02fr_1fr] lg:pt-20 lg:pb-24">
        <div>
          <p className="ch-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-[#B8D6CC]">
            <span className="size-1.5 rounded-full bg-[#8FE3C6]" aria-hidden />
            {t("Round 1 interactive prototype, Aethermind 2026")}
          </p>
          <h1
            id="hero-title"
            className="ch-slide mt-6 font-display text-[clamp(2.7rem,5.4vw,5rem)] leading-[0.98] font-extrabold tracking-[-0.035em]"
            style={{ animationDelay: ".08s" }}
          >
            {t("Care should not end when the appointment does.")}
          </h1>
          <p
            lang="bn"
            data-no-bn
            className="ch-rise mt-5 font-bn text-xl font-semibold text-[#8FE3C6] sm:text-2xl"
            style={{ animationDelay: ".16s" }}
          >
            চিকিৎসা চলুক অ্যাপয়েন্টমেন্টের পরেও।
          </p>
          <p
            className="ch-rise mt-5 max-w-xl text-base leading-relaxed text-[#C9E2DA] sm:text-lg"
            style={{ animationDelay: ".24s" }}
          >
            {t(
              "Saathi helps small clinics in Bangladesh run follow-ups and referrals until they are finished, with patients replying in Bangla by voice or text.",
            )}
          </p>
          <div
            className="ch-rise mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: ".32s" }}
          >
            <button
              type="button"
              onClick={startTour}
              data-tour="tour-start"
              className="inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[#8FE3C6] py-2 pr-5 pl-2.5 text-base font-bold text-[#0D2F2A] shadow-[0_10px_30px_-10px_rgba(143,227,198,.7)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:hover:translate-y-0"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-white/70">
                <GuideFace size={26} />
              </span>
              {t("Take the guided tour")}
            </button>
            <Link
              to="/judge-demo"
              search={{ scene: 1 }}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#8FE3C6]/60 bg-white/5 px-5 text-base font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("Start judge demo")}
            </Link>
            <Link
              to={demoTo as never}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/25 px-5 text-base font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("Open the live demo")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ul
            className="ch-rise mt-10 grid max-w-xl grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-5 text-xs sm:text-sm"
            style={{ animationDelay: ".4s" }}
          >
            {[
              ["Free", "for patients, always"],
              ["Bangla", "voice-first check-ins"],
              ["Human", "approval on every AI draft"],
            ].map(([a, b]) => (
              <li key={a} className="px-3 first:pl-0">
                <span className="block font-display text-xl font-bold text-white">{t(a!)}</span>
                <span className="text-[#A9C9BF]">{t(b!)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Composition */}
        <div className="relative" aria-label={t("Illustrative product preview")} role="img">
          <div className="relative mx-auto hidden h-[540px] max-w-[620px] lg:block">
            <svg viewBox="0 0 680 560" className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <linearGradient id="ch-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8FE3C6" />
                  <stop offset="1" stopColor="#2FA58F" />
                </linearGradient>
              </defs>
              <path d={LOOP_D} fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="2" />
              <path
                className="ch-draw"
                d={LOOP_D}
                fill="none"
                stroke="url(#ch-g)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {!reduced && (
                <circle r="7" fill="#8FE3C6">
                  <animateMotion dur="7s" repeatCount="indefinite" path={LOOP_D} begin="2s" />
                </circle>
              )}
            </svg>

            {/* Patient phone */}
            <div
              className="ch-pop absolute top-6 left-0 w-[258px]"
              style={{ animationDelay: ".5s" }}
            >
              <div className="ch-float rounded-[1.6rem] border border-white/15 bg-[#F8F9F4] p-4 text-[#172622] shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)]">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-full bg-[#D8F3E9] font-bold text-[#137D70]">
                    R
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">{t("Rokeya, patient")}</p>
                    <p className="text-xs text-[#60736D]">{t("Day 3 check-in")}</p>
                  </div>
                </div>
                <p
                  lang="bn"
                  className="mt-3 rounded-2xl rounded-tl-sm bg-[#EAF6F1] p-3 font-bn text-[15px] leading-relaxed"
                >
                  প্রেশারের ওষুধ দুই দিন খাইনি, ওষুধ শেষ হয়ে গেছে।
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-[#137D70] text-white">
                    <Mic className="size-5" aria-hidden />
                  </span>
                  <div className="ch-wave flex h-8 flex-1 items-center gap-[3px]" aria-hidden>
                    {Array.from({ length: 22 }, (_, i) => (
                      <span
                        key={i}
                        className="block h-full w-1 rounded-full bg-[#137D70]/60"
                        style={{ animationDelay: `${(i % 7) * 0.11}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Plan chip */}
            <div className="ch-pop absolute top-0 right-6" style={{ animationDelay: ".75s" }}>
              <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white backdrop-blur-md">
                <BadgeCheck className="size-4 text-[#8FE3C6]" aria-hidden />
                {t("Follow-up plan signed by Dr. Farhana")}
              </div>
            </div>

            {/* Clinic review card */}
            <div
              className="ch-pop absolute top-[170px] right-0 w-[318px]"
              style={{ animationDelay: "1s" }}
            >
              <div
                className="ch-float rounded-2xl border border-white/15 bg-white p-4 text-[#172622] shadow-[0_30px_60px_-25px_rgba(0,0,0,.6)]"
                style={{ animationDelay: "-3s" }}
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <ClipboardCheck className="size-4 text-[#137D70]" aria-hidden />
                    {t("Clinic review")}
                  </p>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors duration-500",
                      accepted ? "bg-[#DDF3E8] text-[#137D70]" : "bg-[#F7E9D2] text-[#8A5A14]",
                    )}
                  >
                    {accepted ? t("Accepted by Shapla") : t("Needs human review")}
                  </span>
                </div>
                <p className="mt-3 text-xs text-[#60736D]">{t("Medication gap")}</p>
                <p className="text-sm font-semibold">
                  {t("BP medicine not taken for 2 days. Reason given: ran out")}
                </p>
                <p className="mt-2 rounded-lg border-l-2 border-[#137D70] bg-[#F3FAF7] px-2.5 py-1.5 text-xs text-[#3E524C]">
                  {t("Evidence")}:{" "}
                  <span lang="bn" className="font-bn">
                    “ওষুধ দুই দিন খাইনি”
                  </span>
                </p>
              </div>
            </div>

            {/* Referral closed chip */}
            <div className="ch-pop absolute bottom-6 left-12" style={{ animationDelay: "1.3s" }}>
              <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-[#0D2F2A]/80 px-4 py-3 text-sm text-white backdrop-blur-md">
                <CheckCircle2 className="size-5 text-[#8FE3C6]" aria-hidden />
                <span>
                  <span className="block font-semibold">{t("Referral returned")}</span>
                  <span className="text-xs text-[#A9C9BF]">
                    {t("Eye screening done, summary sent to Dr. Farhana")}
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* Small screens: the same story as a simple stack */}
          <div className="grid gap-3 lg:hidden">
            <div className="rounded-2xl bg-[#F8F9F4] p-4 text-[#172622]">
              <p className="text-xs text-[#60736D]">
                {t("Rokeya, patient")} · {t("Day 3 check-in")}
              </p>
              <p lang="bn" className="mt-1 font-bn text-base">
                প্রেশারের ওষুধ দুই দিন খাইনি, ওষুধ শেষ হয়ে গেছে।
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 text-[#172622]">
              <p className="text-xs text-[#60736D]">{t("Clinic review")}</p>
              <p className="text-sm font-semibold">
                {t("BP medicine not taken for 2 days. Reason given: ran out")}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 px-4 py-3 text-sm">
              <CheckCircle2 className="size-5 text-[#8FE3C6]" aria-hidden />{" "}
              {t("Referral returned")}
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-[#8FB5A9] lg:mt-0">
            {t("Illustrative screens. Patient, doctor and clinic are fictional.")}
          </p>
        </div>
      </div>
    </section>
  );
}
