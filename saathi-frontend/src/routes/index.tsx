import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, BadgeCheck, Building2, Check, Clock, FlaskConical, KeyRound, Lock, Pill, RefreshCw, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession, useSession } from "@/services/hospital/store";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Saathi — One Care Passport for every clinic" },
      { name: "description", content: "Saathi connects clinics, specialists, laboratories and pharmacies around one patient-controlled Care Passport. Static prototype with sample data." },
      { property: "og:title", content: "Saathi — One Care Passport for every clinic" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Landing,
});

const JOURNEY = [
  { title: "Get a Care Passport", text: "A patient registers once and receives one ID with a QR code.", tone: "bg-sun text-night" },
  { title: "Visit a clinic", text: "The doctor scans the passport and sees the emergency card the patient allows.", tone: "bg-card text-foreground" },
  { title: "Refer to a specialist", text: "The doctor picks a specialist and a clinic, and the patient chooses who gets the referral.", tone: "bg-pink text-night" },
  { title: "Approve sharing", text: "The patient grants access for a set time and for chosen records only.", tone: "bg-card text-foreground" },
  { title: "Consult and report back", text: "The specialist books, consults and sends a summary to the referring doctor.", tone: "bg-jade text-night" },
  { title: "Follow up", text: "CareLoop reminds the patient until every step is done.", tone: "bg-sun text-night" },
];

const PRIVACY = [
  { title: "The QR code holds an ID, nothing else.", text: "Names, history and results never travel inside the code." },
  { title: "Access is time-limited and scoped.", text: "Patients allow history, prescriptions or labs separately, and each permission expires." },
  { title: "Every access is logged.", text: "Requests, approvals, withdrawals and views appear under Privacy & Permissions." },
  { title: "Staff see only what their job needs.", text: "Admins see referral status. Reception sees reminders. Neither sees clinical notes." },
];

const PASSPORT_EVENTS = [
  { text: "Visit at Dhaka Community Clinic" },
  { text: "Referred to neurology" },
  { text: "Patient approved sharing for 30 days" },
  { text: "Consultation summary due" },
];

const BAND = [
  "One ID for every visit",
  "এক পরিচয়, প্রতিটি ক্লিনিক",
  "You decide who sees it",
  "আপনিই ঠিক করেন কে দেখবে",
  "No referral gets lost",
  "কোনো রেফারেল হারাবে না",
];

const ROLE_TILES: Record<string, { icon: typeof Lock; tone: string }> = {
  admin: { icon: Building2, tone: "bg-sun text-night" },
  reception: { icon: ShieldCheck, tone: "bg-background text-foreground" },
  doctor: { icon: Stethoscope, tone: "bg-pink text-night" },
  patient: { icon: UserRound, tone: "bg-blue text-paper" },
  lab: { icon: FlaskConical, tone: "bg-jade text-night" },
  pharmacist: { icon: Pill, tone: "bg-flame text-night" },
};

function Landing() {
  const t = useT();
  const navigate = useNavigate();
  const session = useSession();
  const [activeSection, setActiveSection] = useState("journey");
  useEffect(() => {
    hydrateHospital();
  }, []);
  useEffect(() => {
    const syncActiveSection = () => {
      const section = window.location.hash.slice(1);
      if (["journey", "roles", "privacy"].includes(section)) setActiveSection(section);
    };
    syncActiveSection();
    window.addEventListener("hashchange", syncActiveSection);
    return () => window.removeEventListener("hashchange", syncActiveSection);
  }, []);

  const enter = (role: (typeof ROLES)[number]["role"]) => {
    setSession({ role, userId: defaultUserFor(role) });
    navigate({ to: roleHome(role) as never });
  };
  const demoTo = (session ? roleHome(session.role) : "/login") as never;
  const navLinkClass = (section: string) =>
    `underline-offset-4 ${activeSection === section ? "underline decoration-pink decoration-4" : "hover:underline hover:decoration-pink hover:decoration-4"}`;

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <header className="sticky top-0 z-30 border-b-2 border-edge bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <SaathiLogo subtitle={null} />
          <nav className="hidden items-center gap-7 text-sm font-bold md:flex" aria-label="Sections">
            <a href="#journey" aria-current={activeSection === "journey" ? "location" : undefined} onClick={() => setActiveSection("journey")} className={navLinkClass("journey")}>{t("Patient journey")}</a>
            <a href="#roles" aria-current={activeSection === "roles" ? "location" : undefined} onClick={() => setActiveSection("roles")} className={navLinkClass("roles")}>{t("Who uses it")}</a>
            <a href="#privacy" aria-current={activeSection === "privacy" ? "location" : undefined} onClick={() => setActiveSection("privacy")} className={navLinkClass("privacy")}>{t("Privacy")}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Button asChild size="sm" className="bg-pink text-night hover:bg-sun">
              <Link to={demoTo}>{session ? t("Open dashboard") : t("Open the demo")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero: flat ultramarine, one oversized headline, one object you can grab. */}
        <section className="relative overflow-hidden border-b-2 border-edge bg-blue text-paper">
          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -bottom-24 font-bn text-[34rem] leading-none font-black text-transparent select-none [-webkit-text-stroke:3px_oklch(0.97_0.04_100/0.16)] max-lg:hidden">
            সাথী
          </span>
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
            <div>
              <h1 className="display-1 max-w-3xl text-[clamp(3.4rem,8.6vw,7.6rem)] leading-[0.86] font-extrabold tracking-tighter text-sun [font-stretch:75%]">
                {t("One passport for every clinic, lab and pharmacy.")}
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-paper/90">
                {t("In Bangladesh a patient’s history sits in paper files and phone photos. Saathi keeps it in one place, lets the patient decide who sees it, and tracks every referral until the visit is finished.")}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Button asChild size="lg" className="bg-pink text-night hover:bg-sun">
                  <Link to={demoTo}>{t("Try the demo")} <ArrowRight className="size-5" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="bg-paper text-night">
                  <a href="#journey">{t("See how a patient moves through care")}</a>
                </Button>
              </div>
              <p className="sticker mt-9 inline-flex max-w-md -rotate-1 items-start gap-2 rounded-lg bg-paper px-3 py-2 text-sm font-medium text-night [--hard:oklch(0.2_0.07_285)] [--edge:oklch(0.2_0.07_285)]">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                {t("Static prototype. All people, clinics and numbers are sample data stored in your browser.")}
              </p>
            </div>
            <PassportTicket />
          </div>
        </section>

        {/* Band: Bangla and English, scrolls on its own, pauses on hover. */}
        <div className="marquee relative z-10 -my-1 rotate-[-1.2deg] overflow-hidden border-y-2 border-edge bg-pink text-night" role="group" aria-label="One ID for every visit. You decide who sees it. No referral gets lost.">
          <div className="marquee-track" aria-hidden="true">
            {[0, 1].map((dup) => (
              <ul key={dup} className="flex shrink-0 items-center">
                {BAND.map((b) => (
                  <li key={b + dup} className="flex items-center py-3 text-3xl font-extrabold whitespace-nowrap [font-stretch:80%] sm:text-4xl">
                    <span className="px-6">{b}</span>
                    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true"><path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z" fill="currentColor" /></svg>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Journey: a real sequence, so the numbers stay. */}
        <section id="journey" className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
          <h2 className="display-2 max-w-3xl text-5xl leading-[0.95] font-extrabold text-balance sm:text-6xl">{t("One patient, six steps, nothing lost in between.")}</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">{t("The dashboard’s “My care journey” panel is computed from the same records, so it moves as other roles act.")}</p>
          <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map((s, i) => (
              <li
                key={s.title}
                className={`brut-card relative rounded-2xl p-6 pt-9 transition-transform duration-200 hover:rotate-0 ${i % 2 ? "rotate-[1.2deg]" : "-rotate-[1.2deg]"} ${s.tone}`}
              >
                <span className="absolute -top-8 right-4 text-7xl leading-none font-black text-background [-webkit-text-stroke:2.5px_var(--edge)]" aria-hidden="true">{t(String(i + 1))}</span>
                <span className="sr-only">{t("Step")} {i + 1}: </span>
                <h3 className="text-2xl leading-tight font-extrabold">{t(s.title)}</h3>
                <p className="mt-2 leading-relaxed opacity-90">{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Roles */}
        <section id="roles" className="border-y-2 border-edge bg-card">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
            <h2 className="display-2 max-w-3xl text-5xl leading-[0.95] font-extrabold text-balance sm:text-6xl">{t("Pick a role and see the same journey from their side.")}</h2>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">{t("Each role opens straight into its own dashboard. Data is shared between roles in your browser, and Reset demo restores it.")}</p>
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {ROLES.map((r) => {
                const tile = ROLE_TILES[r.role] ?? { icon: Building2, tone: "bg-sun text-night" };
                const Icon = tile.icon;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => enter(r.role)}
                    className={`press group flex min-h-52 flex-col items-start rounded-2xl p-6 text-left ${tile.tone}`}
                  >
                    <span className="sticker grid size-12 place-items-center rounded-xl bg-card text-foreground transition-transform group-hover:rotate-12">
                      <Icon className="size-6" />
                    </span>
                    <span className="mt-auto block pt-8 text-3xl leading-none font-extrabold [font-stretch:85%]">{t("Enter as")} {t(r.label)}</span>
                    <span className="mt-2 block text-sm leading-snug font-medium opacity-90">{t(r.blurb)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-7xl px-5 py-20 lg:py-28">
          <div className="brut-card brut-card-lg relative grid gap-12 overflow-hidden rounded-3xl bg-night p-8 text-paper [--edge:oklch(0.97_0.04_100)] [--hard:oklch(0.7_0.24_3)] lg:grid-cols-[0.8fr_1.2fr] lg:p-14">
            <div className="relative">
              <KeyBadge />
              <h2 className="display-2 mt-8 text-5xl leading-[0.95] font-extrabold text-balance text-sun sm:text-6xl">{t("The patient holds the key.")}</h2>
              <p className="mt-4 max-w-sm text-lg leading-relaxed text-paper/80">{t("Clinical content stays hidden from a receiving clinic until the patient approves it.")}</p>
            </div>
            <dl className="grid content-center gap-4">
              {PRIVACY.map((p) => (
                <div key={p.title} className="flex items-start gap-4 rounded-xl border-2 border-paper/30 bg-paper/5 p-4">
                  <span className="sticker mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-jade text-night [--hard:oklch(0.97_0.04_100)]"><Check className="size-4" strokeWidth={3} /></span>
                  <div>
                    <dt className="text-lg leading-snug font-bold">{t(p.title)}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-paper/75">{t(p.text)}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden border-t-2 border-edge bg-sun text-night">
        <div className="mx-auto max-w-7xl px-5 pt-12">
          <p className="max-w-lg text-sm leading-relaxed font-medium">
            {t("Aethermind 2026 Round 1 prototype. No backend, no AI and no real patient data. Voice input and QR scanning are simulated and labelled as prototype features.")}
          </p>
          <p aria-hidden="true" className="wordmark mt-4 -mb-[0.16em] text-[clamp(5rem,19vw,18rem)] leading-[0.8] font-extrabold tracking-tighter whitespace-nowrap [font-stretch:75%]">
            Saathi <span className="font-bn font-black tracking-normal">সাথী</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

/** A circular text badge that turns slowly around a key. */
function KeyBadge() {
  return (
    <div className="relative grid size-40 place-items-center" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 size-full">
        <defs><path id="ring" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" /></defs>
        <text fontSize="19" fontWeight="800" fill="oklch(0.87 0.18 92)" letterSpacing="2">
          <textPath href="#ring">only you can revoke it • আপনার হাতেই চাবি •</textPath>
        </text>
      </svg>
      <span className="sticker grid size-16 -rotate-12 place-items-center rounded-full bg-pink text-night [--hard:oklch(0.97_0.04_100)] [--edge:oklch(0.97_0.04_100)]"><KeyRound className="size-8" /></span>
    </div>
  );
}

/**
 * The Care Passport as a physical ticket. Grab the yellow strip and throw it around (it springs back),
 * flip it to see the QR code, and watch it replay the referral journey and get stamped.
 */
function PassportTicket() {
  const t = useT();
  const [step, setStep] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [drag, setDrag] = useState({ x: 0, y: 0, on: false });
  const start = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(4);
      return;
    }
    const id = window.setInterval(() => setStep((n) => (n + 1) % 7), 1400);
    return () => window.clearInterval(id);
  }, []);

  const done = Math.min(step, 4);
  const complete = done === 4;
  const rot = Math.max(-18, Math.min(18, drag.x * 0.05)) + (drag.on ? 0 : -2);
  const release = () => setDrag({ x: 0, y: 0, on: false });

  return (
    <div className="relative mx-auto w-full max-w-md pt-4" aria-label="Care Passport preview">
      <div
        className="relative"
        style={{
          transform: `translate(${drag.x}px, ${drag.y}px) rotate(${rot}deg)`,
          transition: drag.on ? "none" : "transform 0.7s cubic-bezier(0.34, 1.7, 0.5, 1)",
        }}
      >
        <div className="[perspective:1400px]">
          <div className="grid transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: flipped ? "rotateY(180deg)" : "none" }}>
            {/* Front */}
            <div className="brut-card brut-card-lg relative overflow-hidden rounded-3xl bg-white text-night [backface-visibility:hidden] [grid-area:1/1] [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)]" aria-hidden={flipped}>
              <div
                className="flex cursor-grab touch-none items-center justify-between border-b-2 border-night bg-sun px-5 py-3 text-night select-none active:cursor-grabbing"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  start.current = { x: e.clientX, y: e.clientY };
                  setDrag({ x: 0, y: 0, on: true });
                }}
                onPointerMove={(e) => drag.on && setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, on: true })}
                onPointerUp={release}
                onPointerCancel={release}
              >
                <span className="text-lg font-extrabold [font-stretch:85%]">{t("Care Passport")}</span>
                <span className="text-xs font-bold">{t("Drag me")}</span>
              </div>
              <div className="p-6">
                <p className="font-mono text-xs font-bold opacity-70">SAMPLE-ID-0001</p>
                <p className="mt-1 text-4xl leading-none font-extrabold tracking-tight [font-stretch:85%]">{t("Demo Patient")}</p>

                <div className="mt-5 rounded-xl border-2 border-dashed border-night bg-[oklch(0.91_0.09_15)] p-3.5 text-sm">
                  <p className="font-extrabold text-[oklch(0.45_0.22_25)]">{t("Emergency card")}</p>
                  <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                    <dt className="opacity-70">{t("Blood group")}</dt><dd className="font-bold">B+</dd>
                    <dt className="opacity-70">{t("Allergy")}</dt><dd className="font-bold">{t("Penicillin")}</dd>
                    <dt className="opacity-70">{t("Condition")}</dt><dd className="font-bold">{t("Type 2 diabetes")}</dd>
                  </dl>
                </div>

                <div className="mt-5 h-3 overflow-hidden rounded-full border-2 border-night bg-[oklch(0.93_0.04_165)]" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={done} aria-label="Journey progress">
                  <div className="h-full bg-pink transition-[width] duration-700 ease-out" style={{ width: `${(done / 4) * 100}%` }} />
                </div>

                <ol className="mt-4 space-y-2.5">
                  {PASSPORT_EVENTS.map((e, i) => {
                    const isDone = i < done;
                    return (
                      <li key={e.text} className="flex items-center gap-3 text-sm font-medium">
                        <span className={`grid size-6 shrink-0 place-items-center rounded-full border-2 border-night transition-all duration-300 ${isDone ? "bg-jade" : "border-dashed"}`}>
                          {isDone ? <Check className="size-3.5" strokeWidth={3} /> : <Clock className="size-3.5 opacity-60" />}
                        </span>
                        <span className={isDone ? "" : "opacity-60"}>{t(e.text)}</span>
                      </li>
                    );
                  })}
                </ol>
                {complete && (
                  <div key={step} className="stamp-in pointer-events-none absolute right-4 bottom-5 grid place-items-center rounded-xl border-[3px] border-[oklch(0.5_0.24_20)] bg-white/70 px-3 py-1.5 text-center text-[oklch(0.5_0.24_20)]" aria-live="polite">
                    <span className="text-2xl leading-none font-black [font-stretch:75%]">{t("Journey complete")}</span>
                    <span className="text-[10px] font-bold">{t("Summary sent to referring doctor")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Back */}
            <div className="brut-card brut-card-lg grid place-items-center rounded-3xl bg-pink p-8 text-night [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)] [backface-visibility:hidden] [grid-area:1/1] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
              <div className="text-center">
                <div className="sticker mx-auto inline-block rounded-2xl bg-white p-4 [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)]">
                  <QRCodeSVG value="SAMPLE-ID-0001" size={190} bgColor="#ffffff" fgColor="#17112e" />
                </div>
                <p className="mt-5 text-3xl leading-none font-extrabold [font-stretch:80%]">{t("The code holds an ID. Nothing else.")}</p>
                <p className="mt-2 text-sm font-medium">{t("Names, history and results never travel inside it.")}</p>
              </div>
            </div>
          </div>
        </div>
      <div className="float-soft sticker absolute -bottom-5 -left-7 hidden items-center gap-2 rounded-xl bg-paper px-3 py-2 text-xs font-bold text-night [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)] [--r:-6deg] sm:flex">
        <BadgeCheck className="size-4" /> {t("Access approved for 30 days")}
      </div>
      <div className="float-soft sticker absolute -top-2 right-24 hidden items-center gap-2 rounded-xl bg-sun px-3 py-2 text-xs font-bold text-night [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)] [--r:5deg] [animation-delay:-2.5s] sm:flex">
        <Lock className="size-4" /> {t("Only you can revoke it")}
      </div>

      </div>

      <div className="mt-7 flex items-center justify-center gap-4">
        <Button type="button" variant="outline" size="sm" className="bg-paper text-night" onClick={() => setFlipped((v) => !v)} aria-pressed={flipped}>
          <RefreshCw className="size-4" /> {flipped ? t("Show the front") : t("Flip it over")}
        </Button>
        <p className="text-xs font-medium text-paper/80">{t("Sample data")}</p>
      </div>
    </div>
  );
}
