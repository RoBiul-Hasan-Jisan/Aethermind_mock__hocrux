import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Handshake, Pill, QrCode } from "lucide-react";
import { SaathiMark } from "@/components/brand/logo";
import { useLang } from "@/lib/i18n";
import { useBooting } from "@/services/hospital/store";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    icon: QrCode,
    tone: "text-teal bg-teal-soft border-teal/40",
    enTitle: "Portable Care Passport",
    enDesc: "One QR for prescriptions, labs & allergies",
    bnTitle: "পোর্টেবল কেয়ার পাসপোর্ট",
    bnDesc: "প্রেসক্রিপশন, ল্যাব ও অ্যালার্জির একটি কিউআর",
  },
  {
    icon: Handshake,
    tone: "text-sun bg-sun-soft border-sun/40",
    enTitle: "Connected Referrals",
    enDesc: "Share history with consent — no repeat tests",
    bnTitle: "কানেক্টেড রেফারেল",
    bnDesc: "সম্মতিতে ইতিহাস শেয়ার — বাড়তি টেস্ট নয়",
  },
  {
    icon: Pill,
    tone: "text-pink bg-pink-soft border-pink/40",
    enTitle: "Verified Medicines & CareLoop",
    enDesc: "24h pharmacy stock & follow-up reminders",
    bnTitle: "ওষুধ ও কেয়ারলুপ",
    bnDesc: "২৪ ঘণ্টার যাচাইকৃত স্টক ও ফলো-আপ রিমাইন্ডার",
  },
] as const;

/**
 * Fullscreen brand intro shown on initial site load and browser refresh:
 * ~3.8s visual walkthrough highlighting Saathi's 3 core pillars, 1s each.
 */
export function LogoIntro({ onFinish }: { onFinish?: () => void }) {
  const lang = useLang();
  const [step, setStep] = useState<0 | 1 | 2 | 3 | "exit" | "hidden">(() =>
    typeof window === "undefined" || import.meta.env.MODE === "test" ? "hidden" : 0,
  );

  useEffect(() => {
    if (typeof window === "undefined" || import.meta.env.MODE === "test") {
      onFinish?.();
      return;
    }

    const t1 = window.setTimeout(() => setStep(1), 1000);
    const t2 = window.setTimeout(() => setStep(2), 2000);
    const t3 = window.setTimeout(() => setStep(3), 3000);
    const tExit = window.setTimeout(() => setStep("exit"), 3450);
    const tDone = window.setTimeout(() => {
      setStep("hidden");
      onFinish?.();
    }, 4000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onFinish]);

  if (step === "hidden") return null;

  const dismiss = () => {
    setStep("exit");
    window.setTimeout(() => {
      setStep("hidden");
      onFinish?.();
    }, 300);
  };

  const bn = lang === "bn";
  const activeStep = typeof step === "number" ? step : 3;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-background px-5 py-8 transition-all duration-500 ease-out",
        step === "exit" && "pointer-events-none scale-[1.03] opacity-0",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 48rem 26rem at 20% 20%, oklch(0.62 0.12 182 / 0.18), transparent 70%), radial-gradient(ellipse 44rem 26rem at 82% 78%, oklch(0.68 0.14 24 / 0.14), transparent 70%)",
        }}
      />

      <button
        type="button"
        onClick={dismiss}
        className="absolute top-5 right-5 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur-sm transition-colors hover:bg-accent hover:text-foreground"
      >
        {bn ? "এড়িয়ে যান" : "Skip"}
      </button>

      <div className="relative flex w-full max-w-2xl flex-col items-center text-center">
        <div className="relative grid place-items-center">
          <span
            aria-hidden
            className="absolute size-28 rounded-3xl border border-teal/35 animate-ping opacity-30"
          />
          <span
            aria-hidden
            className="absolute size-24 rounded-3xl bg-teal/20 blur-xl"
          />
          <SaathiMark className="relative size-18 shadow-pop transition-transform duration-500 sm:size-20" />
        </div>

        <div className="mt-4 flex items-baseline justify-center gap-2">
          <span className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Saathi
          </span>
          <span className="font-bn text-2xl font-bold text-teal sm:text-3xl">সাথী</span>
        </div>
        <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
          {bn
            ? "প্রতিটি ক্লিনিক যুক্ত · প্রতিটি রোগীর স্বাস্থ্যতথ্য সুরক্ষিত"
            : "Every clinic connected · Every patient remembered"}
        </p>

        <div className="mt-6 grid w-full gap-3 sm:grid-cols-3">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            const current = activeStep === idx;
            const revealed = activeStep >= idx;
            return (
              <div
                key={item.enTitle}
                className={cn(
                  "rounded-2xl border bg-card/85 p-3.5 text-left backdrop-blur-sm transition-all duration-500",
                  current
                    ? "scale-[1.03] border-teal/70 shadow-pop opacity-100"
                    : revealed
                      ? "border-border/80 opacity-85"
                      : "translate-y-2 border-border/40 opacity-35",
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl border", item.tone)}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-foreground sm:text-[13px]">
                      {bn ? item.bnTitle : item.enTitle}
                    </div>
                    <div className="line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                      {bn ? item.bnDesc : item.enDesc}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 h-1.5 w-60 overflow-hidden rounded-full bg-muted sm:w-72">
          <div className="h-full rounded-full bg-gradient-to-r from-teal via-sun to-pink animate-[intro-fill_3.4s_cubic-bezier(0.22,1,0.36,1)_forwards]" />
        </div>
      </div>
    </div>
  );
}

/**
 * Centered Saathi logo processing indicator shown during route navigation,
 * hydration, or pending loads so the brand stays highlighted on transitions.
 */
export function LogoProcessing({ enabled = true }: { enabled?: boolean }) {
  const lang = useLang();
  const booting = useBooting();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [navPulse, setNavPulse] = useState(false);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (typeof window === "undefined" || import.meta.env.MODE === "test") return;
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    if (!enabled) return;

    setNavPulse(true);
    const id = window.setTimeout(() => setNavPulse(false), 450);
    return () => window.clearTimeout(id);
  }, [pathname, enabled]);

  if (typeof window === "undefined" || import.meta.env.MODE === "test" || !enabled) return null;
  const active = booting || isLoading || navPulse;
  if (!active) return null;

  const bn = lang === "bn";

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-background/55 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card/95 px-7 py-5 shadow-pop backdrop-blur-md">
        <div className="relative grid size-16 place-items-center">
          <span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-teal/25 border-t-teal border-r-pink animate-spin"
          />
          <SaathiMark className="size-11" />
        </div>
        <div className="text-center">
          <div className="text-xs font-bold tracking-wide text-foreground">
            {bn ? "সাথী প্রসেসিং হচ্ছে…" : "Saathi · Processing…"}
          </div>
        </div>
      </div>
    </div>
  );
}
