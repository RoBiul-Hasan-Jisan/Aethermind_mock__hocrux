import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, BadgeCheck, Check, Clock, FlaskConical, Lock, Pill, ShieldCheck, Stethoscope } from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession, useSession } from "@/services/hospital/store";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { Button } from "@/components/ui/button";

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
  { title: "Get a Care Passport", text: "A patient registers once and receives one ID with a QR code." },
  { title: "Visit a clinic", text: "The doctor scans the passport and sees the emergency card the patient allows." },
  { title: "Refer to a specialist", text: "The doctor picks a specialist and a clinic, and the patient chooses who gets the referral." },
  { title: "Approve sharing", text: "The patient grants access for a set time and for chosen records only." },
  { title: "Consult and report back", text: "The specialist books, consults and sends a summary to the referring doctor." },
  { title: "Follow up", text: "CareLoop reminds the patient until every step is done." },
];

const PRIVACY = [
  { title: "The QR code holds an ID, nothing else.", text: "Names, history and results never travel inside the code." },
  { title: "Access is time-limited and scoped.", text: "Patients allow history, prescriptions or labs separately, and each permission expires." },
  { title: "Every access is logged.", text: "Requests, approvals, withdrawals and views appear under Privacy & Permissions." },
  { title: "Staff see only what their job needs.", text: "Admins see referral status. Reception sees reminders. Neither sees clinical notes." },
];

const PASSPORT_EVENTS = [
  { text: "Visit at Dhaka Community Clinic", done: true },
  { text: "Referred to neurology", done: true },
  { text: "Patient approved sharing for 30 days", done: true },
  { text: "Consultation summary due", done: false },
];

function Landing() {
  const navigate = useNavigate();
  const session = useSession();
  useEffect(() => {
    hydrateHospital();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const on = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--sx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--sy", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, []);

  const enter = (role: (typeof ROLES)[number]["role"]) => {
    setSession({ role, userId: defaultUserFor(role) });
    navigate({ to: roleHome(role) as never });
  };

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <div className="spotlight" aria-hidden="true" />
      <header className="sticky top-0 z-30 border-b bg-background/40 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <SaathiLogo subtitle={null} />
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex" aria-label="Sections">
            <a href="#journey" className="hover:text-foreground">Patient journey</a>
            <a href="#roles" className="hover:text-foreground">Who uses it</a>
            <a href="#privacy" className="hover:text-foreground">Privacy</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangToggle />
            <Button asChild size="sm">
              <Link to={(session ? roleHome(session.role) : "/login") as never}>{session ? "Open dashboard" : "Open the demo"}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <h1 className="max-w-2xl text-5xl font-semibold tracking-tight text-balance sm:text-6xl sm:leading-[1.04]">
              <span className="text-gradient-brand">One Care Passport</span> for every clinic, lab and pharmacy a patient visits.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
              In Bangladesh a patient’s history sits in paper files and phone photos. Saathi keeps it in one place, lets the patient decide who sees it, and tracks every referral until the visit is finished.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to={(session ? roleHome(session.role) : "/login") as never}>
                  Try the demo <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#journey">See how a patient moves through care</a>
              </Button>
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal" />
              Static prototype. All people, clinics and numbers are sample data stored in your browser.
            </p>
          </div>

          <PassportCard />
          <div className="drift pointer-events-none absolute -top-10 right-0 -z-10 size-72 rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
          <div className="drift pointer-events-none absolute bottom-0 left-1/3 -z-10 size-64 rounded-full bg-info/20 blur-3xl [animation-delay:-8s]" aria-hidden="true" />
        </section>

        {/* Journey */}
        <section id="journey" className="border-y bg-card/40 backdrop-blur-xl">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
            <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance">One patient, six steps, nothing lost in between.</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">The dashboard’s “My care journey” panel is computed from the same records, so it moves as other roles act.</p>
            <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {JOURNEY.map((s, i) => (
                <JourneyStep key={s.title} index={i} title={s.title} text={s.text} />
              ))}
            </ol>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="mx-auto max-w-6xl px-5 py-16 lg:py-20">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance">Pick a role and see the same journey from their side.</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">Each role opens straight into its own dashboard. Data is shared between roles in your browser, and Reset demo restores it.</p>
          <div className="mt-10 glass-edge divide-y rounded-2xl border bg-card/50 backdrop-blur-2xl">
            {ROLES.map((r) => {
              const Icon = r.role === "doctor" ? Stethoscope : r.role === "lab" ? FlaskConical : r.role === "pharmacist" ? Pill : r.role === "admin" ? Lock : ShieldCheck;
              return (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => enter(r.role)}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-teal-soft/70 focus-visible:bg-teal-soft/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-teal-soft text-teal-soft-foreground">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">Enter as {r.label}</span>
                    <span className="block text-sm text-muted-foreground">{r.blurb}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 pb-16 lg:pb-20">
          <div className="glass-edge grid gap-10 rounded-3xl border border-white/10 bg-primary/90 p-8 text-primary-foreground backdrop-blur-xl lg:grid-cols-[0.8fr_1.2fr] lg:p-12">
            <div>
              <h2 className="text-4xl font-semibold tracking-tight text-balance">The patient holds the key.</h2>
              <p className="mt-3 max-w-sm leading-relaxed text-primary-foreground/75">Clinical content stays hidden from a receiving clinic until the patient approves it.</p>
            </div>
            <dl className="divide-y divide-primary-foreground/15">
              {PRIVACY.map((p) => (
                <div key={p.title} className="py-4 first:pt-0 last:pb-0">
                  <dt className="font-medium">{p.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-primary-foreground/75">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <SaathiLogo subtitle="Aethermind 2026 · Round 1 prototype" />
          <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
            No backend, no AI and no real patient data. Voice input and QR scanning are simulated and labelled as prototype features.
          </p>
        </div>
      </footer>
    </div>
  );
}

/** Tilts toward the pointer, catches a holographic sheen, and replays the referral journey in a loop. */
function PassportCard() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(3);
      return;
    }
    const id = window.setInterval(() => setStep((n) => (n + 1) % 6), 1500);
    return () => window.clearInterval(id);
  }, []);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * 18).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    ["--rx", "--ry"].forEach((k) => el.style.setProperty(k, "0deg"));
  };

  const done = Math.min(step, 4);
  const complete = done === 4;

  return (
    <div className="relative mx-auto w-full max-w-md" aria-label="Care Passport preview">
      <div ref={ref} onPointerMove={move} onPointerLeave={leave} className="tilt-card glass-edge relative overflow-hidden rounded-[28px] border border-white/50 bg-card/50 p-7 backdrop-blur-2xl dark:border-white/10">
        <div className="holo" aria-hidden="true" />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Care Passport</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">Demo Patient</p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">SAMPLE-ID-0001</p>
            </div>
            <div className="rounded-xl border bg-white/70 p-2">
              <QRCodeSVG value="SAMPLE-ID-0001" size={84} bgColor="transparent" fgColor="currentColor" className="text-primary" />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-danger-soft/70 p-3.5 text-sm">
            <p className="font-medium text-danger">Emergency card</p>
            <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
              <dt className="text-muted-foreground">Blood group</dt><dd>B+</dd>
              <dt className="text-muted-foreground">Allergy</dt><dd>Penicillin</dd>
              <dt className="text-muted-foreground">Condition</dt><dd>Type 2 diabetes</dd>
            </dl>
          </div>

          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={done} aria-label="Journey progress">
            <div className="h-full rounded-full bg-gradient-to-r from-teal to-info transition-[width] duration-700 ease-out" style={{ width: `${(done / 4) * 100}%` }} />
          </div>

          <ol className="mt-4 space-y-3">
            {PASSPORT_EVENTS.map((e, i) => {
              const isDone = i < done;
              return (
                <li key={e.text} className="flex items-center gap-3 text-sm">
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full transition-all duration-500 ${isDone ? "scale-100 bg-teal text-teal-foreground" : "scale-90 border border-dashed border-warning text-warning"}`}>
                    {isDone ? <Check className="size-3.5" /> : <Clock className="size-3.5" />}
                  </span>
                  <span className={isDone ? "" : "text-muted-foreground"}>{e.text}</span>
                  {!isDone && i === done && <span className="ml-auto rounded-full bg-warning-soft px-2 py-0.5 text-xs text-warning">Next</span>}
                </li>
              );
            })}
          </ol>
          <p className={`mt-4 flex items-center gap-1.5 text-xs font-medium transition-opacity duration-500 ${complete ? "text-teal opacity-100" : "opacity-0"}`} aria-live="polite">
            <BadgeCheck className="size-4" /> Journey complete. Summary sent back to the referring doctor.
          </p>
        </div>
      </div>

      <div className="float-soft glass-edge absolute -left-4 top-24 hidden items-center gap-2 rounded-2xl border border-white/50 bg-card/70 px-3 py-2 text-xs backdrop-blur-2xl sm:flex dark:border-white/10">
        <BadgeCheck className="size-4 text-teal" /> Access approved for 30 days
      </div>
      <div className="float-soft glass-edge absolute -right-3 bottom-24 hidden items-center gap-2 rounded-2xl border border-white/50 bg-card/70 px-3 py-2 text-xs backdrop-blur-2xl [animation-delay:-3s] sm:flex dark:border-white/10">
        <Lock className="size-4 text-teal" /> Only you can revoke it
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">Sample data. Move your pointer over the card.</p>
    </div>
  );
}

/** Lights its top rule when scrolled into view, staggered by position. */
function JourneyStep({ index, title, text }: { index: number; title: string; text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(([en]) => { if (en?.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <li ref={ref} className={`border-t-2 pt-4 transition-colors duration-700 ${seen ? "border-teal" : "border-border"}`} style={{ transitionDelay: `${(index % 3) * 140}ms` }}>
      <span className="text-sm font-medium text-teal">Step {index + 1}</span>
      <h3 className="mt-1 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </li>
  );
}
