import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { defaultUserFor, setSession } from "@/services/hospital/store";
import { CARELOOP_STEP_EVENT } from "@/components/careloop/careloop-data";
import { cn } from "@/lib/utils";
import { useLang } from "@/lib/i18n";

/**
 * Animated site guide. A small character travels between pages, spotlights one element at a time
 * and explains it. Pure presentation: it scrolls, navigates and switches prepared demo views.
 */

type Step = {
  route: string;
  target: string;
  title: string;
  text: string;
  titleBn: string;
  textBn: string;
  /** Prepares the page (e.g. shows a CareLoop step or signs in to a demo role). */
  before?: () => void;
};

const careloop = (n: number) => () =>
  window.dispatchEvent(new CustomEvent(CARELOOP_STEP_EVENT, { detail: n }));
const asRole = (role: "patient" | "doctor" | "reception") => () =>
  setSession({ role, userId: defaultUserFor(role) });

const STEPS: Step[] = [
  {
    route: "/",
    target: "main h1",
    title: "Hi, I'm your Saathi guide",
    text: "I'll take you around the prototype in about two minutes. Saathi helps small clinics keep patients connected between visits: follow-ups, referrals and records.",
    titleBn: "হ্যালো, আমি আপনার সাথী গাইড",
    textBn:
      "প্রায় দুই মিনিটে পুরো প্রোটোটাইপ ঘুরিয়ে দেখাব। সাথী ছোট ক্লিনিকগুলোকে ভিজিটের মাঝেও রোগীর সাথে যুক্ত রাখে: ফলো-আপ, রেফারেল আর রেকর্ড।",
  },
  {
    route: "/",
    target: "#network",
    title: "Everyone in one loop",
    text: "Select any person in this network to see what they do, what they can see, and what always needs the patient's consent.",
    titleBn: "সবাই এক লুপে",
    textBn:
      "এই নেটওয়ার্কের যে কাউকে বেছে নিন: তিনি কী করেন, কী দেখতে পান, আর কোন কিছুর জন্য সবসময় রোগীর সম্মতি লাগে।",
  },
  {
    route: "/",
    target: "#problem",
    title: "The problem",
    text: "Patients leave with paper prescriptions and referral slips. After that, nobody owns the follow-up.",
    titleBn: "সমস্যাটা কী",
    textBn:
      "রোগী কাগজের প্রেসক্রিপশন আর রেফারেল স্লিপ নিয়ে চলে যান। এরপর ফলো-আপের দায়িত্ব আর কারও থাকে না।",
  },
  {
    route: "/",
    target: '[data-tour="facts"]',
    title: "Backed by evidence",
    text: "These figures come from WHO, the World Bank and peer-reviewed studies. Each one links to its source.",
    titleBn: "প্রমাণসহ তথ্য",
    textBn:
      "এই সংখ্যাগুলো WHO, বিশ্বব্যাংক ও পিয়ার-রিভিউড গবেষণা থেকে নেওয়া। প্রতিটির সাথে উৎসের লিংক আছে।",
    before: careloop(0),
  },
  {
    route: "/",
    target: '[data-tour="careloop-steps"]',
    title: "CareLoop, the core idea",
    text: "We follow one fictional patient, Rokeya, through a full follow-up cycle. Each step is a prepared view.",
    titleBn: "কেয়ারলুপ: মূল ধারণা",
    textBn:
      "আমরা একজন কাল্পনিক রোগী, রোকেয়াকে, একটি পুরো ফলো-আপ চক্রে অনুসরণ করব। প্রতিটি ধাপ আগে থেকে তৈরি করা দৃশ্য।",
    before: careloop(0),
  },
  {
    route: "/",
    target: '[data-tour="careloop-stage"]',
    title: "Her clinician signs the plan",
    text: "The doctor writes the follow-up plan. Saathi only schedules what was approved and watches for gaps.",
    titleBn: "ডাক্তার ফলো-আপ পরিকল্পনায় স্বাক্ষর করেন",
    textBn:
      "পরিকল্পনা লেখেন ডাক্তার। সাথী শুধু অনুমোদিত কাজগুলো সময়মতো সাজায় আর কোথাও ফাঁক থাকলে খেয়াল রাখে।",
    before: careloop(1),
  },
  {
    route: "/",
    target: '[data-tour="careloop-stage"]',
    title: "She replies in Bangla",
    text: "Rokeya answers by voice in Bangla. In this prototype the transcript is prepared in advance; nothing is recorded.",
    titleBn: "তিনি বাংলায় উত্তর দেন",
    textBn:
      "রোকেয়া বাংলায় ভয়েসে উত্তর দেন। এই প্রোটোটাইপে ট্রান্সক্রিপ্ট আগে থেকে লেখা; কিছুই রেকর্ড হয় না।",
    before: careloop(2),
  },
  {
    route: "/",
    target: '[data-tour="careloop-stage"]',
    title: "Evidence you can check",
    text: "Select any summary field and the exact Bangla words it came from light up. Missing information stays marked unknown, never guessed. A person accepts every line.",
    titleBn: "যাচাই করা যায় এমন প্রমাণ",
    textBn:
      "যেকোনো সারাংশের লাইন বেছে নিন, যে বাংলা শব্দ থেকে সেটি এসেছে তা হাইলাইট হবে। জানা না থাকলে তা ‘অজানা’ থাকে, অনুমান করা হয় না। প্রতিটি লাইন একজন মানুষ অনুমোদন করেন।",
    before: careloop(3),
  },
  {
    route: "/",
    target: '[data-tour="careloop-stage"]',
    title: "Gaps become owned tasks",
    text: "Reviewed gaps become tasks with an owner and a due date, so the clinic knows who calls Rokeya and when.",
    titleBn: "ফাঁকগুলো দায়িত্বপ্রাপ্ত কাজে পরিণত হয়",
    textBn:
      "যাচাই করা ফাঁকগুলো থেকে কাজ তৈরি হয়, যার একজন দায়িত্বপ্রাপ্ত ব্যক্তি ও শেষ তারিখ থাকে। ক্লিনিক জানে কে কখন রোকেয়াকে ফোন করবে।",
    before: careloop(4),
  },
  {
    route: "/",
    target: '[data-tour="careloop-stage"]',
    title: "The loop closes",
    text: "The referral comes back to the doctor who made it. That return trip is what most clinics lose today.",
    titleBn: "লুপ বন্ধ হয়",
    textBn:
      "রেফারেল যে ডাক্তার পাঠিয়েছিলেন তাঁর কাছেই ফেরত আসে। আজকের বেশিরভাগ ক্লিনিক এই ফিরতি ধাপটাই হারায়।",
    before: careloop(5),
  },
  {
    route: "/",
    target: "#business",
    title: "How Saathi earns",
    text: "Free for patients. Clinics and pharmacies pay a monthly subscription. Prices here are hypotheses for a Chattogram pilot.",
    titleBn: "সাথী কীভাবে আয় করে",
    textBn:
      "রোগীদের জন্য বিনামূল্যে। ক্লিনিক ও ফার্মেসি মাসিক সাবস্ক্রিপশন দেয়। এখানের দামগুলো চট্টগ্রাম পাইলটের জন্য অনুমান।",
  },
  {
    route: "/",
    target: '[data-tour="architecture"]',
    title: "Where AI fits",
    text: "AI drafts from Bangla messages, plain code runs the workflow, and people approve. None of the AI runs in Round 1.",
    titleBn: "এআই কোথায় কাজ করে",
    textBn:
      "এআই বাংলা বার্তা থেকে খসড়া তৈরি করে, সাধারণ কোড কাজের ধারা চালায়, আর মানুষ অনুমোদন দেন। রাউন্ড ১-এ কোনো এআই চলে না।",
  },
  {
    route: "/",
    target: "#roles",
    title: "Try every role",
    text: "Each role has its own dashboard. I'll open two of them for you now.",
    titleBn: "প্রতিটি ভূমিকা দেখুন",
    textBn: "প্রতিটি ভূমিকার আলাদা ড্যাশবোর্ড আছে। এখন আপনার জন্য দুটি খুলে দেখাচ্ছি।",
  },
  {
    route: "/patient",
    target: ".hospital-dashboard main",
    title: "Patient view",
    text: "This is what a patient sees: upcoming visits, records and who they've shared them with. All data is sample data.",
    titleBn: "রোগীর ভিউ",
    textBn: "রোগী এখানে দেখেন: আসন্ন ভিজিট, রেকর্ড এবং কার সাথে সেগুলো শেয়ার করেছেন। সব তথ্য নমুনা।",
    before: asRole("patient"),
  },
  {
    route: "/patient",
    target: '[data-sidebar="sidebar"]',
    title: "Moving around",
    text: "Use this menu to open the Care Passport, appointments and sharing settings.",
    titleBn: "কোথায় কী আছে",
    textBn: "এই মেনু থেকে কেয়ার পাসপোর্ট, অ্যাপয়েন্টমেন্ট ও শেয়ারিং সেটিংস খুলুন।",
    before: asRole("patient"),
  },
  {
    route: "/doctor",
    target: ".hospital-dashboard main",
    title: "Doctor view",
    text: "Doctors see today's queue, patient history shared with consent, and referrals waiting to close.",
    titleBn: "ডাক্তারের ভিউ",
    textBn:
      "ডাক্তার দেখেন আজকের সিরিয়াল, সম্মতিতে শেয়ার করা রোগীর ইতিহাস এবং বন্ধ হওয়ার অপেক্ষায় থাকা রেফারেল।",
    before: asRole("doctor"),
  },
  {
    route: "/doctor",
    target: ".hospital-dashboard header",
    title: "Switch roles anytime",
    text: "Use the role switcher, language button and Reset demo here to explore freely.",
    titleBn: "যেকোনো সময় ভূমিকা বদলান",
    textBn: "এখানে ভূমিকা বদল, ভাষা পরিবর্তন আর ডেমো রিসেট করে নিজের মতো ঘুরে দেখুন।",
    before: asRole("doctor"),
  },
  {
    route: "/intelligence",
    target: '[aria-label="Pipeline steps"]',
    title: "Inspect the architecture",
    text: "Select any step to see what it does, how it can fail, who oversees it and how we will measure it.",
    titleBn: "আর্কিটেকচার দেখুন",
    textBn:
      "যেকোনো ধাপ বেছে নিন: সেটি কী করে, কীভাবে ভুল হতে পারে, কে তদারকি করে এবং আমরা কীভাবে মাপব।",
  },
  {
    route: "/",
    target: "main h1",
    title: "That's the tour",
    text: "Open me again from the guide button at the bottom left whenever you want. Thanks for visiting Saathi.",
    titleBn: "ট্যুর শেষ",
    textBn: "নিচে বাঁদিকের গাইড বাটন থেকে যখন খুশি আবার আমাকে ডাকুন। সাথী দেখার জন্য ধন্যবাদ।",
  },
];

const KEY = "saathi.tour.v1";
const OFFER_KEY = "saathi.tour-offered.v1";
const START_EVENT = "saathi:tour-start";

export function startTour() {
  window.dispatchEvent(new Event(START_EVENT));
}

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 8;

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(mq.matches);
    const on = () => setR(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return r;
}

export function TourGuide() {
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [offer, setOffer] = useState(false);
  const [vw, setVw] = useState(1024);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const bn = useLang() === "bn";
  const cardRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<Element | null>(null);

  // Resume a tour across page loads, and offer it once on the landing page.
  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    if (saved !== null) setStep(Number(saved));
    else if (!sessionStorage.getItem(OFFER_KEY)) {
      const id = window.setTimeout(() => setOffer(true), 2600);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const on = () => {
      setOffer(false);
      sessionStorage.setItem(OFFER_KEY, "1");
      setStep(0);
    };
    window.addEventListener(START_EVENT, on);
    return () => window.removeEventListener(START_EVENT, on);
  }, []);

  useEffect(() => {
    if (step === null) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, String(step));
  }, [step]);

  const end = useCallback(() => {
    setStep(null);
    setRect(null);
    targetRef.current = null;
  }, []);
  const go = useCallback((n: number) => (n < 0 || n >= STEPS.length ? end() : setStep(n)), [end]);

  // Travel: navigate if needed, prepare the page, then find and frame the target.
  useEffect(() => {
    if (step === null) return;
    const s = STEPS[step]!;
    s.before?.();
    if (pathname !== s.route) {
      navigate({ to: s.route as never });
      return;
    }
    let tries = 0;
    let timer = 0;
    const find = () => {
      if (tries === 5 || tries === 15) s.before?.(); // page may have mounted late
      const el = document.querySelector(s.target);
      const r = el?.getBoundingClientRect();
      if (el && r && r.width > 0 && r.height > 0) {
        targetRef.current = el;
        const tall = r.height > window.innerHeight * 0.6;
        // Tall targets start just below the sticky header; small ones are centred.
        const y = window.scrollY + r.top - (tall ? 88 : (window.innerHeight - r.height) / 2);
        window.scrollTo({ top: Math.max(0, y), behavior: reduced ? "auto" : "smooth" });
        timer = window.setTimeout(measure, reduced ? 30 : 450);
      } else if (tries++ < 30) {
        timer = window.setTimeout(find, 100);
      } else {
        targetRef.current = null;
        setRect(null);
      }
    };
    timer = window.setTimeout(find, 60);
    return () => window.clearTimeout(timer);
  }, [step, pathname, navigate, reduced]);

  const measure = useCallback(() => {
    setVw(window.innerWidth);
    const el = targetRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const top = Math.max(PAD, r.top - PAD);
    const bottom = Math.min(window.innerHeight - PAD, r.bottom + PAD);
    setRect({
      top,
      left: Math.max(PAD, r.left - PAD),
      width: Math.min(window.innerWidth - 2 * PAD, r.width + 2 * PAD),
      height: Math.max(40, bottom - top),
    });
  }, []);

  useEffect(() => {
    if (step === null) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [step, measure]);

  useEffect(() => {
    if (step === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
      else if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "ArrowLeft") go(step - 1);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [step, go, end]);

  useLayoutEffect(() => {
    if (step !== null) cardRef.current?.focus({ preventScroll: true });
  }, [step]);

  const motion = reduced ? "" : "transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]";

  if (step === null) {
    return (
      <div className="fixed bottom-4 left-4 z-[70] flex items-end gap-2 sm:bottom-6 sm:left-6">
        <button
          type="button"
          onClick={() => {
            setOffer(false);
            sessionStorage.setItem(OFFER_KEY, "1");
            setStep(0);
          }}
          aria-label={bn ? "গাইডেড ট্যুর শুরু করুন" : "Start the guided tour"}
          className="group grid size-14 place-items-center rounded-2xl border-2 border-edge bg-card shadow-[4px_4px_0_0_var(--hard)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hover:translate-y-0"
        >
          <GuideFace size={40} />
        </button>
        {offer && (
          <div
            role="status"
            className="mb-1 max-w-[15rem] rounded-2xl border border-border bg-card p-3 text-sm shadow-pop motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-left-2"
          >
            <p className="font-semibold text-foreground">{bn ? "প্রথমবার এসেছেন?" : "New here?"}</p>
            <p className="mt-0.5 text-muted-foreground">
              {bn
                ? "দুই মিনিটে পুরো সাথী ঘুরিয়ে দেখাতে পারি।"
                : "I can show you around Saathi in two minutes."}
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={startTour}
                className="min-h-9 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground"
              >
                {bn ? "দেখান" : "Show me"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOffer(false);
                  sessionStorage.setItem(OFFER_KEY, "1");
                }}
                className="min-h-9 rounded-lg px-2 text-xs font-medium text-muted-foreground hover:bg-muted"
              >
                {bn ? "এখন না" : "Not now"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const s = STEPS[step]!;
  const mobile = vw < 640;
  const cardW = Math.min(360, vw - 32);
  // Card goes below the target when there is room, otherwise above; centred when there is no target.
  let cardStyle: CSSProperties;
  if (mobile || !rect) {
    cardStyle = { left: 16, right: 16, bottom: 16 };
  } else if (rect.height > window.innerHeight * 0.55) {
    cardStyle = { right: 24, bottom: 24, width: cardW };
  } else {
    const below = rect.top + rect.height + 200 < window.innerHeight;
    const left = Math.min(Math.max(16, rect.left), vw - cardW - 16);
    cardStyle = below
      ? { top: rect.top + rect.height + 14, left, width: cardW }
      : { top: Math.max(16, rect.top - 214), left, width: cardW };
  }
  const guidePos =
    rect && !mobile
      ? { x: Math.min(rect.left + rect.width - 28, vw - 64), y: Math.max(8, rect.top - 30) }
      : { x: 18, y: -9999 };

  return (
    <div className="fixed inset-0 z-[95]" aria-live="polite">
      <style>{GUIDE_CSS}</style>
      {/* Dim layer with a spotlight cut-out. Clicks outside are blocked so the tour stays on track. */}
      {rect ? (
        <div
          className={cn("pointer-events-none fixed rounded-2xl ring-2 ring-primary", motion)}
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: "0 0 0 9999px rgb(10 40 36 / 0.55)",
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-[rgb(10_40_36/0.55)]" />
      )}

      {/* The guide character travels to each target. */}
      {rect && !mobile && (
        <div
          className={cn("pointer-events-none fixed left-0 top-0", motion)}
          style={{ transform: `translate(${guidePos.x}px, ${guidePos.y}px)` }}
          aria-hidden
        >
          <div className="tg-bob drop-shadow-lg">
            <GuideFace size={52} />
          </div>
        </div>
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        tabIndex={-1}
        key={step}
        style={cardStyle}
        className="fixed rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-pop outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300"
      >
        <div className="flex items-start gap-3">
          {(mobile || !rect) && <GuideFace size={36} />}
          <div className="min-w-0 flex-1">
            <p className="text-xs tabular-nums text-muted-foreground">
              {bn ? `ধাপ ${step + 1} / ${STEPS.length}` : `Step ${step + 1} of ${STEPS.length}`}
            </p>
            <h2 id="tour-title" className="mt-0.5 font-display text-lg font-bold leading-snug">
              {bn ? s.titleBn : s.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={end}
            aria-label={bn ? "ট্যুর বন্ধ করুন" : "End tour"}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {bn ? s.textBn : s.text}
        </p>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div
            className={cn(
              "h-full rounded-full bg-primary",
              !reduced && "transition-[width] duration-500",
            )}
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden /> {bn ? "আগে" : "Back"}
          </button>
          <button
            type="button"
            onClick={() => go(step + 1)}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {step === STEPS.length - 1 ? (bn ? "শেষ" : "Finish") : bn ? "পরের ধাপ" : "Next"}{" "}
            {step < STEPS.length - 1 && <ChevronRight className="size-4" aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}

const GUIDE_CSS = `
@keyframes tg-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
.tg-bob { animation: tg-bob 2.4s ease-in-out infinite }
@keyframes tg-blink { 0%,92%,100% { transform: scaleY(1) } 95% { transform: scaleY(.1) } }
.tg-eye { transform-box: fill-box; transform-origin: center; animation: tg-blink 4s infinite }
@media (prefers-reduced-motion: reduce) { .tg-bob, .tg-eye { animation: none } }
`;

/** The guide's face: a friendly mint companion with a pointing tail. Original artwork. */
export function GuideFace({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <style>{GUIDE_CSS}</style>
      <path
        d="M24 3c11.6 0 21 8.7 21 19.5S35.6 42 24 42c-2.2 0-4.3-.3-6.3-.9L9 45l2.2-7.6C6.2 33.9 3 28.5 3 22.5 3 11.7 12.4 3 24 3Z"
        fill="#137D70"
      />
      <path d="M24 7c9.4 0 17 7 17 15.5S33.4 38 24 38 7 31 7 22.5 14.6 7 24 7Z" fill="#D8F3E9" />
      <ellipse className="tg-eye" cx="18" cy="21" rx="2.6" ry="3.4" fill="#103B35" />
      <ellipse className="tg-eye" cx="30" cy="21" rx="2.6" ry="3.4" fill="#103B35" />
      <path
        d="M18.5 28.5c3.2 3 7.8 3 11 0"
        stroke="#103B35"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="13.5" cy="27" r="2" fill="#F2B8A0" opacity=".8" />
      <circle cx="34.5" cy="27" r="2" fill="#F2B8A0" opacity=".8" />
    </svg>
  );
}
