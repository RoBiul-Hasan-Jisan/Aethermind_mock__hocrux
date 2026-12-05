import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  Activity, ArrowRight, BadgeCheck, Building2, Check, Clock, FileWarning, FlaskConical, Handshake, KeyRound, Lock, MapPin, Menu, Moon, Pill, QrCode, RefreshCw, Route as RouteIcon, ShieldCheck, Stethoscope, Sun, UserRound, X,
} from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession, useSession } from "@/services/hospital/store";
import { useSaathiTheme } from "@/lib/theme";
import { SaathiLogo } from "@/components/brand/logo";
import { HeroStoryStrip, JourneyFlowVector, ProblemFlowVector } from "@/components/brand/vector-visuals";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { LiveWalkthroughPlayer } from "@/components/network/live-walkthrough";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Saathi — Connected Healthcare & Care Passport" },
      { name: "description", content: "Saathi connects clinics, specialists, laboratories and pharmacies around one patient-controlled Care Passport. Static prototype with sample data." },
      { property: "og:title", content: "Saathi — Connected Healthcare & Care Passport" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Landing,
});

const PROBLEM_VS_SOLUTION = [
  {
    problem: "Paper files & phone photos lost between clinics",
    solution: "One portable Care Passport QR with full visit & lab timeline",
  },
  {
    problem: "Specialists concentrated in Dhaka; referrals disappear",
    solution: "Tracked specialist referrals with summary return & CareLoop reminders",
  },
  {
    problem: "Repeated diagnostic tests waste patient money",
    solution: "Shared consented lab history prevents duplicate testing",
  },
  {
    problem: "Patients walk shop-to-shop for emergency medicines",
    solution: "24-hour verified pharmacy stock finder with direct requests",
  },
];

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
  { text: "Visit at Dhaka Community Clinic" },
  { text: "Referred to neurology" },
  { text: "Patient approved sharing for 30 days" },
  { text: "Consultation summary due" },
];

const ROLE_TILES: Record<string, { icon: typeof Lock; tone: string }> = {
  admin: { icon: Building2, tone: "bg-warning-soft text-warning" },
  reception: { icon: ShieldCheck, tone: "bg-info-soft text-info" },
  doctor: { icon: Stethoscope, tone: "bg-teal-soft text-teal-soft-foreground" },
  patient: { icon: UserRound, tone: "bg-success-soft text-success" },
  lab: { icon: FlaskConical, tone: "bg-info-soft text-info" },
  pharmacist: { icon: Pill, tone: "bg-danger-soft text-danger" },
};

const SANDBOX_TABS = [
  { id: "passport", label: "Care Passport", icon: QrCode },
  { id: "consent", label: "Privacy & Consent", icon: Lock },
  { id: "referral", label: "Referral Loop", icon: Handshake },
  { id: "medicine", label: "Medicine Finder", icon: Pill },
] as const;

const LANDING_NAV = [
  { id: "problem", label: "Why Saathi" },
  { id: "sandbox", label: "How it works" },
  { id: "journey", label: "Patient journey" },
  { id: "business", label: "Business model" },
  { id: "roles", label: "Live demo" },
] as const;

function ClinicRoiCalculator() {
  const t = useT();
  const [dailyPatients, setDailyPatients] = useState(40);
  const monthlyPatients = dailyPatients * 26;
  const avoidedTests = Math.round(monthlyPatients * 0.08);
  const patientSavings = avoidedTests * 850;
  const retainedFollowUps = Math.round(monthlyPatients * 0.12);

  return (
    <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-pop sm:p-8">
      <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="inline-flex items-center rounded-full bg-teal-soft px-3 py-0.5 text-[11px] font-bold text-teal-soft-foreground uppercase">
            {t("Interactive clinic ROI estimator")}
          </span>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            {t("See the monthly impact for your clinic")}
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t("Adjust daily patient volume to estimate repeat tests avoided and follow-ups retained (illustrative planning model).")}
          </p>
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>{t("Daily patients seen")}</span>
              <span className="rounded-md bg-primary/10 px-2.5 py-1 font-mono text-sm font-bold text-primary tabular-nums">
                {dailyPatients} / {t("day")}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={150}
              step={5}
              value={dailyPatients}
              onChange={(e) => setDailyPatients(Number(e.target.value))}
              aria-label={t("Daily patients seen")}
              className="mt-2 h-2 w-full cursor-pointer accent-primary"
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
              <span>10/{t("day")}</span>
              <span>80/{t("day")}</span>
              <span>150/{t("day")}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/35 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">{t("Repeat tests avoided / mo")}</span>
            <span className="text-lg font-extrabold text-primary tabular-nums">~{avoidedTests}</span>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/35 px-4 py-3">
            <span className="text-xs font-medium text-muted-foreground">{t("Est. patient savings / mo")}</span>
            <span className="text-lg font-extrabold text-success tabular-nums">BDT {patientSavings.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-border bg-teal-soft/50 px-4 py-3">
            <span className="text-xs font-medium text-teal-soft-foreground">{t("Follow-ups kept in CareLoop")}</span>
            <span className="text-lg font-extrabold text-teal-soft-foreground tabular-nums">+{retainedFollowUps}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Landing() {
  const t = useT();
  const navigate = useNavigate();
  const session = useSession();
  const { theme, toggleTheme } = useSaathiTheme("light");
  const [activeSection, setActiveSection] = useState<(typeof LANDING_NAV)[number]["id"]>("problem");
  const [billing, setBilling] = useState<"monthly" | "1y" | "2y">("2y");
  const [clientTier, setClientTier] = useState<"pharmacy" | "clinic" | "network">("clinic");
  const [isNavbarScrolled, setIsNavbarScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    hydrateHospital();
  }, []);
  useEffect(() => {
    const syncActiveSection = () => {
      const section = LANDING_NAV.find(({ id }) => id === window.location.hash.slice(1));
      if (section) setActiveSection(section.id);
    };
    syncActiveSection();
    window.addEventListener("hashchange", syncActiveSection);
    return () => window.removeEventListener("hashchange", syncActiveSection);
  }, []);
  useEffect(() => {
    let frame = 0;
    const updateScrollState = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        const activeLine = Math.min(window.innerHeight * 0.35, 280);
        const currentSection = [...LANDING_NAV].reverse().find(({ id }) => {
          const section = document.getElementById(id);
          return section && section.getBoundingClientRect().top <= activeLine;
        });
        setIsNavbarScrolled(window.scrollY > 24);
        setScrollProgress(Math.max(0, Math.min(1, progress)));
        setActiveSection(currentSection?.id ?? LANDING_NAV[0].id);
      });
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const enter = (role: (typeof ROLES)[number]["role"]) => {
    setSession({ role, userId: defaultUserFor(role) });
    navigate({ to: roleHome(role) as never });
  };
  const demoTo = (session ? roleHome(session.role) : "/login") as never;
  const navLinkClass = (section: (typeof LANDING_NAV)[number]["id"]) =>
    `underline-offset-4 ${activeSection === section ? "text-foreground underline decoration-pink decoration-4" : "hover:text-foreground hover:underline hover:decoration-pink hover:decoration-4"}`;

  return (
    <div className={`landing-page min-h-screen overflow-x-clip bg-background text-foreground ${theme === "dark" ? "dark" : ""}`}>
      <header
        className={`sticky z-30 mx-auto backdrop-blur-md transition-all duration-300 ease-out motion-reduce:transition-none ${
          isNavbarScrolled
            ? "top-3 w-[92%] max-w-6xl rounded-2xl border border-border/70 bg-background/80 shadow-pop"
            : "top-0 w-full max-w-none border-b border-border bg-background/90"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 transition-[height,padding] duration-300 ease-out motion-reduce:transition-none ${
            isNavbarScrolled ? "h-14 py-2" : "h-16"
          }`}
        >
          <Link
            to="/"
            aria-label={t("Overview")}
            onClick={() => {
              setActiveSection(LANDING_NAV[0].id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <SaathiLogo subtitle={null} />
          </Link>
          <nav className="hidden shrink-0 items-center gap-5 text-sm font-medium text-muted-foreground xl:flex" aria-label="Sections">
            {LANDING_NAV.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? "location" : undefined}
                onClick={() => setActiveSection(id)}
                className={`whitespace-nowrap transition-colors ${navLinkClass(id)}`}
              >
                {t(label)}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-10 w-10 shrink-0 p-0 text-xs sm:h-11 sm:w-11 xl:h-8 xl:w-auto xl:gap-1.5 xl:px-3"
              aria-label={t(theme === "dark" ? "Switch to light theme" : "Switch to dark theme")}
              title={t(theme === "dark" ? "Switch to light theme" : "Switch to dark theme")}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              <span className="hidden xl:inline">{t(theme === "dark" ? "Light theme" : "Dark theme")}</span>
            </Button>
            <LangToggle compact />
            <Button asChild size="sm" variant={session ? "outline" : "default"} className="hidden font-semibold sm:inline-flex">
              <Link to="/login">{t("Login")}</Link>
            </Button>
            {session && (
              <Button asChild size="sm" className="hidden font-semibold sm:inline-flex">
                <Link to={demoTo}>{t("Open dashboard")}</Link>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="h-10 w-10 shrink-0 p-0 sm:h-11 sm:w-11 xl:hidden" aria-label="Open navigation menu">
                  <Menu aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {LANDING_NAV.map(({ id, label }) => (
                  <DropdownMenuItem key={id} asChild>
                    <a href={`#${id}`} onClick={() => setActiveSection(id)}>{t(label)}</a>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="my-2 bg-primary/30 sm:hidden" />
                <DropdownMenuItem
                  asChild
                  className="my-1 border border-sun/60 bg-sun-soft font-semibold text-foreground focus:bg-sun-soft focus:text-foreground sm:hidden"
                >
                  <Link to="/login">{t("Login")}</Link>
                </DropdownMenuItem>
                {session && (
                  <DropdownMenuItem
                    asChild
                    className="my-1 border border-teal/35 bg-teal-soft font-semibold text-teal-soft-foreground focus:bg-teal-soft focus:text-teal-soft-foreground sm:hidden"
                  >
                    <Link to={demoTo}>{t("Open dashboard")}</Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div
          role="progressbar"
          aria-label={t("Page scroll progress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(scrollProgress * 100)}
          className={`pointer-events-none absolute bottom-0 h-0.5 overflow-hidden bg-border/30 transition-all duration-300 ease-out motion-reduce:transition-none ${
            isNavbarScrolled ? "inset-x-4 rounded-full" : "inset-x-0"
          }`}
        >
          <div
            className={`h-full bg-primary transition-[width] duration-150 ease-out motion-reduce:transition-none ${
              isNavbarScrolled ? "rounded-full" : ""
            }`}
            style={{ width: `${scrollProgress * 100}%` }}
          />
        </div>
      </header>

      <main>
        {/* Hero: warm, airy healthcare canvas */}
        <section className="relative isolate overflow-hidden border-b border-border bg-gradient-to-br from-teal-soft/45 via-background to-pink-soft/30 text-foreground">
          <HeroBackground />
          <div className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:py-14">
            <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-teal-soft/75 px-3.5 py-1 text-xs font-semibold text-teal-soft-foreground">
                  <ShieldCheck className="size-3.5 text-primary" aria-hidden />
                  {t("UN SDG Target 3.8 · Connected Healthcare for Bangladesh")}
                </span>
                <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
                  {t("One passport for every clinic, lab and pharmacy.")}
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  {t("In Bangladesh a patient’s history sits in paper files and phone photos. Saathi keeps it in one place, lets the patient decide who sees it, and tracks every referral until the visit is finished.")}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button asChild size="lg" className="gap-2 font-semibold shadow-card">
                    <Link to={demoTo}>{t("Try the interactive demo")} <ArrowRight className="size-4" /></Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="bg-card/80 font-semibold backdrop-blur-sm">
                    <a href="#sandbox">{t("Explore product preview")}</a>
                  </Button>
                </div>
                <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-5">
                  <div>
                    <div className="text-xl font-bold text-foreground tabular-nums">516+</div>
                    <div className="text-[11px] text-muted-foreground">{t("Chattogram DGHS facilities")}</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-foreground tabular-nums">6 {t("Roles")}</div>
                    <div className="text-[11px] text-muted-foreground">{t("One shared care network")}</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-foreground tabular-nums">{t("Free")}</div>
                    <div className="text-[11px] text-muted-foreground">{t("Always free for patients")}</div>
                  </div>
                </div>
              </div>
              <div className="relative animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
                <PassportCardPreview />
              </div>
            </div>
            <HeroStoryStrip />
          </div>
        </section>

        {/* Auto-playing Live Walkthrough (Why, How, Who Benefits) */}
        <section className="mx-auto max-w-7xl px-5 pt-12 pb-4 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
          <LiveWalkthroughPlayer />
        </section>

        {/* Visual Core Features Bento */}
        <section className="mx-auto max-w-7xl px-5 pt-14 pb-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Built for everyone in care")}</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("Why patients, doctors, and pharmacies join Saathi.")}</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-success-soft text-success"><UserRound className="size-5" /></span>
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-success">{t("Free forever")}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{t("For Patients")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Never lose a prescription or repeat an expensive lab test again. Keep your Care Passport free forever and control who sees your history.")}</p>
                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">QR Passport</span>
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">7d / 30d / 90d Consent</span>
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-5 w-fit font-semibold">
                <Link to="/login">{t("Create patient Care Passport")} <ArrowRight className="ml-1 size-3.5" /></Link>
              </Button>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-teal-soft text-teal-soft-foreground"><Stethoscope className="size-5" /></span>
                  <span className="rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-teal-soft-foreground">BMDC Verified</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{t("For Doctors & Clinics")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Scan any patient's QR for instant allergies & consented history, send tracked specialist referrals, and keep follow-ups in CareLoop.")}</p>
                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">Allergy Alerts</span>
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">Referral Loop</span>
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-5 w-fit font-semibold">
                <Link to="/login">{t("Register with BMDC")} <ArrowRight className="ml-1 size-3.5" /></Link>
              </Button>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-warning-soft text-warning"><Pill className="size-5" /></span>
                  <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold text-warning">24h Verified</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{t("For Pharmacies")}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("Show 24-hour verified stock to nearby patients searching for urgent medicines and answer direct availability requests in seconds.")}</p>
                <div className="mt-4 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">Generic Search</span>
                  <span className="rounded-md bg-muted px-2 py-1 font-semibold">Direct Requests</span>
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="mt-5 w-fit font-semibold">
                <Link to="/login">{t("Explore pharmacy portal")} <ArrowRight className="ml-1 size-3.5" /></Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Problem vs Solution */}
        <section id="problem" className="mx-auto max-w-7xl px-5 py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Why Saathi")}</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("Care in Bangladesh should follow the patient, not stay in paper files.")}</h2>
              </div>

              <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
                <ProblemFlowVector />
              </div>
            </div>
            <div className="grid gap-3.5">
              {PROBLEM_VS_SOLUTION.map((item) => (
                <div key={item.problem} className="grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-card sm:grid-cols-2">
                  <div className="rounded-xl bg-danger-soft/65 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-danger uppercase">
                      <FileWarning className="size-3.5" aria-hidden /> {t("Today")}
                    </div>
                    <p className="mt-1 text-sm font-medium text-foreground">{t(item.problem)}</p>
                  </div>
                  <div className="rounded-xl bg-teal-soft/65 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-soft-foreground uppercase">
                      <Check className="size-3.5" aria-hidden /> {t("With Saathi")}
                    </div>
                    <p className="mt-1 text-sm font-medium text-foreground">{t(item.solution)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Product Sandbox */}
        <section id="sandbox" className="border-y border-border bg-muted/35">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:py-22">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Interactive preview")}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("See how Saathi works before you sign in.")}</h2>
              <p className="mt-3 text-base text-muted-foreground">{t("Switch between the four core workflows below to preview how patients, doctors, and pharmacies stay connected.")}</p>
            </div>
            <ProductSandbox />
          </div>
        </section>

        {/* Journey */}
        <section id="journey" className="mx-auto max-w-7xl px-5 py-16 lg:py-22">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Patient journey")}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("One patient, six steps, nothing lost in between.")}</h2>
              <p className="mt-3 text-base text-muted-foreground">{t("The dashboard’s “My care journey” panel is computed from the same records, so it moves as other roles act.")}</p>
            </div>
            <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
              <JourneyFlowVector />
            </div>
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {JOURNEY.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-pop"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-teal-soft px-2.5 py-0.5 text-xs font-bold text-teal-soft-foreground">
                    {t("Step")} {t(String(i + 1))}
                  </span>
                  <span className="text-xl font-bold text-muted-foreground/30 tabular-nums">0{i + 1}</span>
                </div>
                <h3 className="mt-3.5 text-base font-bold text-foreground">{t(s.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(s.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Sustainable Business Model & Pilot Pricing */}
        <section id="business" className="border-t border-border bg-muted/35">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:py-22">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Sustainable business model")}</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("Free for patients. Affordable subscriptions for clinics & pharmacies.")}</h2>
                <p className="mt-3 text-sm text-muted-foreground">{t("Pilot pricing assumptions: break-even at ~48 paying clinics with BDT 350 variable cost per active clinic.")}</p>
              </div>
              <div className="inline-flex flex-wrap rounded-xl border border-border bg-card p-1 text-xs font-semibold">
                <button type="button" onClick={() => setBilling("monthly")} className={`rounded-lg px-3 py-1.5 transition-colors ${billing === "monthly" ? "bg-primary text-white" : "text-muted-foreground"}`}>{t("Monthly")}</button>
                <button type="button" onClick={() => setBilling("1y")} className={`rounded-lg px-3 py-1.5 transition-colors ${billing === "1y" ? "bg-primary text-white" : "text-muted-foreground"}`}>{t("1-Year (Save 17%)")}</button>
                <button type="button" onClick={() => setBilling("2y")} className={`rounded-lg px-3 py-1.5 transition-colors ${billing === "2y" ? "bg-primary text-white" : "text-muted-foreground"}`}>{t("2-Year (Save 28%)")}</button>
              </div>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
                <span className="text-xs font-bold text-primary uppercase">{t("Patient")}</span>
                <div className="mt-3 text-3xl font-extrabold text-foreground">{t("Free")}</div>
                <p className="mt-1 text-xs text-muted-foreground">{t("Forever free for citizens")}</p>
                <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Care Passport QR & timeline")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Consent & access audit log")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Medicine Finder & CareLoop")}</li>
                </ul>
              </div>

              <div className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
                <span className="text-xs font-bold text-info uppercase">{t("Pharmacy")}</span>
                <div className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
                  {billing === "2y" ? "BDT 12,000" : billing === "1y" ? "BDT 7,000" : "BDT 700"}
                  <span className="text-xs font-normal text-muted-foreground">/{billing === "2y" ? t("2 yrs") : billing === "1y" ? t("yr") : t("mo")}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {billing === "2y" ? t("Effective BDT 500/mo · Save BDT 4,800") : t("Neighbourhood pharmacies")}
                </p>
                <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("24h verified stock badge")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Direct patient stock requests")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Local demand insights")}</li>
                </ul>
              </div>

              <div className="relative flex flex-col rounded-2xl border-2 border-primary bg-card p-6 shadow-pop">
                <span className="absolute -top-3 right-5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">{t("Core wedge")}</span>
                <span className="text-xs font-bold text-primary uppercase">{t("Independent Clinic")}</span>
                <div className="mt-3 text-3xl font-extrabold text-foreground tabular-nums">
                  {billing === "2y" ? "BDT 20,700" : billing === "1y" ? "BDT 12,000" : "BDT 1,200"}
                  <span className="text-xs font-normal text-muted-foreground">/{billing === "2y" ? t("2 yrs") : billing === "1y" ? t("yr") : t("mo")}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {billing === "2y" ? t("Effective BDT 863/mo · Save BDT 8,100") : t("District clinics & specialists")}
                </p>
                <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("QR Passport scanner & history")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("Specialist referral & summaries")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-primary" /> {t("CareLoop follow-up reminders")}</li>
                </ul>
              </div>

              <div className="flex flex-col rounded-2xl border border-border bg-sidebar p-6 text-white shadow-card">
                <span className="text-xs font-bold text-teal-soft uppercase">{t("Diagnostic & Multi-branch")}</span>
                <div className="mt-3 text-3xl font-extrabold">{t("Custom")}</div>
                <p className="mt-1 text-xs text-white/70">{t("Hospital & lab networks")}</p>
                <ul className="mt-5 space-y-2 text-xs text-white/80">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-teal-soft" /> {t("Cross-branch Care Passport")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-teal-soft" /> {t("Network referral analytics")}</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-teal-soft" /> {t("SDG 3.8 impact reporting")}</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-pop lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Interactive savings & retention model")}</p>
                  <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">{t("Why clinics & pharmacies choose the 2-Year Plan")}</h3>
                </div>
                <div className="inline-flex flex-wrap gap-1 rounded-xl border border-border bg-muted p-1 text-xs font-semibold">
                  {(
                    [
                      ["pharmacy", "Neighbourhood Pharmacy"],
                      ["clinic", "Independent Clinic"],
                      ["network", "Multi-branch Network"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setClientTier(id)}
                      className={`rounded-lg px-3 py-1.5 transition-colors ${
                        clientTier === id ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t(label)}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const tiers = {
                  pharmacy: { monthly24: 16800, y1x2: 14000, y2: 12000, bonus: "Free 24h stock badge + QR counter kit" },
                  clinic: { monthly24: 28800, y1x2: 24000, y2: 20700, bonus: "Free CareLoop setup + staff onboarding (worth BDT 3,500)" },
                  network: { monthly24: 84000, y1x2: 70000, y2: 59000, bonus: "Cross-branch Care Passport sync + dedicated SLA" },
                }[clientTier];
                const saveVsMonthly = tiers.monthly24 - tiers.y2;
                const extraVs1Y = tiers.y1x2 - tiers.y2;
                const rows = [
                  { label: t("Monthly (24 mos total)"), cost: tiers.monthly24, pct: 100, tone: "bg-muted-foreground/35", tag: t("Standard rate") },
                  { label: t("1-Year Plan (renewed 2×)"), cost: tiers.y1x2, pct: Math.round((tiers.y1x2 / tiers.monthly24) * 100), tone: "bg-sun", tag: `${t("Save")} BDT ${(tiers.monthly24 - tiers.y1x2).toLocaleString()}` },
                  { label: t("2-Year Growth Lock"), cost: tiers.y2, pct: Math.round((tiers.y2 / tiers.monthly24) * 100), tone: "bg-gradient-to-r from-teal to-emerald-500", tag: `${t("Best Value · Save")} BDT ${saveVsMonthly.toLocaleString()}`, highlight: true },
                ];
                return (
                  <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                    <div className="space-y-4">
                      {rows.map((r) => (
                        <div
                          key={r.label}
                          className={`rounded-2xl border p-4 transition-all ${
                            r.highlight ? "border-primary/60 bg-teal-soft/25 shadow-card" : "border-border/70 bg-muted/25"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                            <span className="font-bold text-foreground">{r.label}</span>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${r.highlight ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                                {r.tag}
                              </span>
                              <span className="font-extrabold text-foreground tabular-nums">BDT {r.cost.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                            <div className={`h-full rounded-full transition-all duration-500 ${r.tone}`} style={{ width: `${r.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col justify-between gap-5 rounded-2xl border border-primary/40 bg-teal-soft/35 p-6">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-white uppercase">
                          {t("2-Year Advantage")}
                        </span>
                        <div className="mt-4 text-3xl font-extrabold text-foreground tabular-nums">
                          + BDT {extraVs1Y.toLocaleString()}
                        </div>
                        <p className="mt-1 text-sm font-semibold text-teal-soft-foreground">
                          {t("Extra profit saved vs picking 1-Year twice")}
                        </p>
                        <ul className="mt-4 space-y-2 text-xs text-foreground/85">
                          <li className="flex items-center gap-2"><Check className="size-4 shrink-0 text-primary" /> {t(tiers.bonus)}</li>
                          <li className="flex items-center gap-2"><Check className="size-4 shrink-0 text-primary" /> {t("24-month price lock — zero renewal hikes")}</li>
                          <li className="flex items-center gap-2"><Check className="size-4 shrink-0 text-primary" /> {t("Priority referral & CareLoop retention analytics")}</li>
                        </ul>
                      </div>
                      <Button asChild size="lg" className="w-full gap-2 font-bold">
                        <Link to="/login">
                          {t("Lock 2-Year Pilot Rate")} <ArrowRight className="size-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <ClinicRoiCalculator />
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="border-t border-border bg-background">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:py-22">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t("Who uses it")}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("Pick a role and see the same journey from their side.")}</h2>
              <p className="mt-3 text-base text-muted-foreground">{t("Each role opens straight into its own dashboard. Data is shared between roles in your browser, and Reset demo restores it.")}</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ROLES.map((r) => {
                const tile = ROLE_TILES[r.role] ?? { icon: Building2, tone: "bg-teal-soft text-teal-soft-foreground" };
                const Icon = tile.icon;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => enter(r.role)}
                    className="group flex flex-col items-start rounded-2xl border border-border bg-card p-6 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-pop focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className={`grid size-11 place-items-center rounded-xl ${tile.tone}`}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
                    </div>
                    <span className="mt-6 block text-xl font-bold text-foreground">{t("Enter as")} {t(r.label)}</span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">{t(r.blurb)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-7xl px-5 py-16 lg:py-22">
          <div className="grid gap-10 overflow-hidden rounded-3xl bg-sidebar p-8 text-white shadow-pop lg:grid-cols-[0.85fr_1.15fr] lg:p-14">
            <div className="flex flex-col justify-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/10 text-teal-soft">
                <KeyRound className="size-6" aria-hidden />
              </span>
              <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">{t("The patient holds the key.")}</h2>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-white/75">{t("Clinical content stays hidden from a receiving clinic until the patient approves it.")}</p>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              {PRIVACY.map((p) => (
                <div key={p.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-white">
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                    <dt className="text-sm font-bold text-white">{t(p.title)}</dt>
                  </div>
                  <dd className="mt-2 text-xs leading-relaxed text-white/70">{t(p.text)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-8">
          <Link to="/" aria-label={t("Overview")} className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <SaathiLogo subtitle="Connected Care" />
          </Link>
          <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-muted-foreground" aria-label="Footer">
            <a href="#problem" className="hover:text-foreground">{t("Why Saathi")}</a>
            <a href="#sandbox" className="hover:text-foreground">{t("How it works")}</a>
            <a href="#business" className="hover:text-foreground">{t("Business model")}</a>
            <a href="#roles" className="hover:text-foreground">{t("Live demo")}</a>
          </nav>
          <p className="text-xs text-muted-foreground">
            © 2026 Saathi
            {/* · Team Hocrux */}
          </p>
        </div>
      </footer>
    </div>
  );
}

/** Interactive sandbox right on the landing page so visitors can click through the 4 core workflows before logging in. */
function ProductSandbox() {
  const t = useT();
  const [tab, setTab] = useState<(typeof SANDBOX_TABS)[number]["id"]>("passport");
  const [consentApproved, setConsentApproved] = useState(false);

  return (
    <div className="mt-10 rounded-3xl border border-border bg-card p-4 shadow-pop sm:p-6">
      <div className="flex flex-wrap gap-2 border-b border-border pb-4">
        {SANDBOX_TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active ? "bg-primary text-white shadow-sm" : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {t(item.label)}
            </button>
          );
        })}
      </div>

      <div className="pt-6">
        {tab === "passport" && (
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-2.5 py-0.5 text-[11px] font-bold text-teal-soft-foreground">
                <Activity className="size-3.5" /> {t("Unified Patient Record")}
              </span>
              <h3 className="mt-3 text-2xl font-bold">{t("One Care Passport across all clinics")}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("Every clinic visit, prescription, lab report, and referral attaches to one patient ID. Doctors see emergency info immediately, and full history only with consent.")}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg border border-border bg-muted/40 px-3 py-1.5 font-medium">B+ · Penicillin Allergy</span>
                <span className="rounded-lg border border-border bg-muted/40 px-3 py-1.5 font-medium">3 Prescriptions</span>
                <span className="rounded-lg border border-border bg-muted/40 px-3 py-1.5 font-medium">2 Lab Reports</span>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-border pb-2.5 font-semibold">
                <span>Timeline · Demo Patient (SCP-1001)</span>
                <span className="text-primary">Live Sample</span>
              </div>
              <ul className="mt-3 space-y-2.5">
                <li className="flex justify-between rounded-lg bg-card p-2.5 shadow-sm"><span><b>Lipid Profile</b> · Chattogram Lab</span><span className="text-muted-foreground">11d ago</span></li>
                <li className="flex justify-between rounded-lg bg-card p-2.5 shadow-sm"><span><b>Cardiology Referral</b> · Port City Heart</span><span className="text-success font-semibold">Completed</span></li>
                <li className="flex justify-between rounded-lg bg-card p-2.5 shadow-sm"><span><b>Rx: Atorvastatin 10mg</b> · Dr. Sarah</span><span className="text-muted-foreground">Active</span></li>
              </ul>
            </div>
          </div>
        )}

        {tab === "consent" && (
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-2.5 py-0.5 text-[11px] font-bold text-info">
                <Lock className="size-3.5" /> {t("Zero-Trust Privacy")}
              </span>
              <h3 className="mt-3 text-2xl font-bold">{t("Try approving a clinic request right here")}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("When a specialist clinic requests access, clinical notes stay locked until the patient clicks Allow and chooses how many days to share.")}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
                <div>
                  <div className="font-bold">Port City Heart Centre</div>
                  <div className="text-xs text-muted-foreground">Requested: Labs & Visit History · 30 days</div>
                </div>
                {consentApproved ? (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                      <Check className="size-3.5" /> Approved (30d)
                    </span>
                    <Button size="sm" variant="outline" onClick={() => setConsentApproved(false)}><X className="size-3.5" /> Revoke</Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => setConsentApproved(true)}>Approve sharing</Button>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "referral" && (
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-bold text-success">
                <RouteIcon className="size-3.5" /> {t("Closed-Loop Care")}
              </span>
              <h3 className="mt-3 text-2xl font-bold">{t("Referrals & CareLoop never drop a patient")}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("Every referral moves through Sent → Accepted → Booked → Consulted → Summary Returned. Overdue follow-ups trigger CareLoop alerts automatically.")}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs">
              <div className="space-y-2">
                {["1. Referring doctor sends cardiology referral", "2. Patient approves sharing (30 days)", "3. Specialist consults & returns summary", "4. CareLoop schedules 14-day follow-up"].map((s) => (
                  <div key={s} className="flex items-center gap-2.5 rounded-lg bg-card p-2.5 font-medium shadow-sm">
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-white"><Check className="size-3" /></span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "medicine" && (
          <div className="grid items-center gap-6 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold text-warning">
                <Pill className="size-3.5" /> {t("24h Freshness Rule")}
              </span>
              <h3 className="mt-3 text-2xl font-bold">{t("Know which pharmacy actually has the medicine")}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t("Search by brand or generic molecule. Stock updated within 24 hours shows Verified; older entries clearly warn 'Unverified, call to confirm'.")}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-lg bg-card p-3 shadow-sm">
                  <div>
                    <div className="font-bold">Chawkbazar Care Pharmacy</div>
                    <div className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-3" /> Seclo 20mg (Omeprazole) · Updated 2h ago</div>
                  </div>
                  <span className="rounded-full bg-success-soft px-2.5 py-0.5 font-semibold text-success">In stock</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-card p-3 shadow-sm">
                  <div>
                    <div className="font-bold">Agrabad Medico</div>
                    <div className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-3" /> Seclo 20mg (Omeprazole) · Updated 3d ago</div>
                  </div>
                  <span className="rounded-full bg-warning-soft px-2.5 py-0.5 font-semibold text-warning">Unverified</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-24 -right-24 size-[460px] rounded-full bg-teal-soft/50 blur-3xl dark:bg-teal-soft/20" />
      <div className="absolute -bottom-28 -left-20 size-[380px] rounded-full bg-pink-soft/45 blur-3xl dark:bg-pink-soft/15" />
    </div>
  );
}

/** Interactive Care Passport preview card: replays the 4-step journey and flips to show the QR code. */
function PassportCardPreview() {
  const t = useT();
  const [step, setStep] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(4);
      return;
    }
    const id = window.setInterval(() => setStep((n) => (n + 1) % 7), 1500);
    return () => window.clearInterval(id);
  }, []);

  const done = Math.min(step, 4);
  const complete = done === 4;

  return (
    <div className="relative mx-auto w-full max-w-md" aria-label="Care Passport preview">
      <div className="[perspective:1400px]">
        <div className="grid transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: flipped ? "rotateY(180deg)" : "none" }}>
          {/* Front */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-card/80 text-foreground shadow-pop backdrop-blur-xl [backface-visibility:hidden] [grid-area:1/1]" aria-hidden={flipped}>
            <div className="flex items-center justify-between bg-sidebar/85 px-6 py-4 text-white">
              <div>
                <div className="text-[11px] font-semibold tracking-wider text-white/70 uppercase">{t("Care Passport")}</div>
                <div className="mt-0.5 text-lg font-bold">{t("Demo Patient")}</div>
              </div>
              <span className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">SCP-1001</span>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-danger/20 bg-danger-soft/70 p-3.5 text-xs">
                <p className="font-bold tracking-wide text-danger uppercase">{t("Emergency card")}</p>
                <dl className="mt-2 grid grid-cols-3 gap-2">
                  <div>
                    <dt className="text-muted-foreground">{t("Blood group")}</dt>
                    <dd className="mt-0.5 font-bold text-foreground">B+</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("Allergy")}</dt>
                    <dd className="mt-0.5 font-bold text-foreground">{t("Penicillin")}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">{t("Condition")}</dt>
                    <dd className="mt-0.5 font-bold text-foreground">{t("Type 2 diabetes")}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>{t("Referral journey")}</span>
                <span className="font-semibold text-primary tabular-nums">{done}/4</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={4} aria-valuenow={done} aria-label="Journey progress">
                <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out" style={{ width: `${(done / 4) * 100}%` }} />
              </div>

              <ol className="mt-4 space-y-2.5">
                {PASSPORT_EVENTS.map((e, i) => {
                  const isDone = i < done;
                  return (
                    <li key={e.text} className="flex items-center gap-3 text-sm">
                      <span className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-300 ${isDone ? "bg-primary text-white" : "border border-border bg-muted text-muted-foreground"}`}>
                        {isDone ? <Check className="size-3.5" strokeWidth={2.5} /> : <Clock className="size-3.5" />}
                      </span>
                      <span className={isDone ? "font-medium text-foreground" : "text-muted-foreground"}>{t(e.text)}</span>
                    </li>
                  );
                })}
              </ol>

              {complete && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-success/25 bg-success-soft px-3 py-2 text-xs font-semibold text-success" aria-live="polite">
                  <BadgeCheck className="size-4 shrink-0" />
                  <span>{t("Journey complete")} · {t("Summary sent to referring doctor")}</span>
                </div>
              )}
            </div>
          </div>

          {/* Back */}
          <div className="grid place-items-center rounded-3xl border border-border bg-sidebar p-8 text-white shadow-pop [backface-visibility:hidden] [grid-area:1/1] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
            <div className="text-center">
              <div className="mx-auto inline-block rounded-2xl bg-white p-4 shadow-md">
                <QRCodeSVG value="SAMPLE-ID-0001" size={184} bgColor="#ffffff" fgColor="#0f172a" />
              </div>
              <p className="mt-5 text-xl font-bold text-white">{t("The code holds an ID. Nothing else.")}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">{t("Names, history and results never travel inside it.")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/30 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2 text-xs text-white/85">
          <Lock className="size-3.5 text-teal-soft" />
          <span>{t("Access approved for 30 days")}</span>
        </div>
        <Button type="button" variant="outline" size="sm" className="gap-1.5 border-white/40 bg-white/10 font-semibold text-white hover:bg-white/20 hover:text-white" onClick={() => setFlipped((v) => !v)} aria-pressed={flipped}>
          <RefreshCw className="size-3.5" /> {flipped ? t("Show the front") : t("Flip it over")}
        </Button>
      </div>
    </div>
  );
}
