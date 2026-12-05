import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  FlaskConical,
  Moon,
  Pill,
  ShieldCheck,
  Stethoscope,
  Sun,
  UserRound,
} from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession } from "@/services/hospital/store";
import { PatientAuthCard } from "@/components/hospital/patient-auth";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { useT } from "@/lib/i18n";
import { useSaathiTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Saathi" },
      {
        name: "description",
        content: "Sign in or register as a patient or BMDC-verified doctor on Saathi.",
      },
      { property: "og:title", content: "Sign in — Saathi" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

const ROLE_STYLE: Record<string, { icon: typeof ShieldCheck; badge: string }> = {
  patient: { icon: UserRound, badge: "bg-success-soft text-success" },
  doctor: { icon: Stethoscope, badge: "bg-teal-soft text-teal-soft-foreground" },
  reception: { icon: ShieldCheck, badge: "bg-info-soft text-info" },
  lab: { icon: FlaskConical, badge: "bg-info-soft text-info" },
  pharmacist: { icon: Pill, badge: "bg-danger-soft text-danger" },
  admin: { icon: Building2, badge: "bg-warning-soft text-warning" },
};

function LoginPage() {
  const t = useT();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useSaathiTheme("light");
  useEffect(() => {
    hydrateHospital();
  }, []);

  return (
    <div
      className={`login-page min-h-screen bg-gradient-to-b from-teal-soft/30 via-background to-background ${theme === "dark" ? "dark" : ""}`}
    >
      <header className="border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              to="/"
              aria-label={t("Overview")}
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SaathiLogo subtitle="Connected Care" />
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <Link
              to="/"
              aria-label={t("Overview")}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">{t("Overview")}</span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              aria-label={t(theme === "dark" ? "Switch to light theme" : "Switch to dark theme")}
              title={t(theme === "dark" ? "Switch to light theme" : "Switch to dark theme")}
              onClick={toggleTheme}
            >
              {theme === "dark" ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
              <span className="hidden sm:inline">
                {t(theme === "dark" ? "Light theme" : "Dark theme")}
              </span>
            </Button>
            <LangToggle compact />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 px-4 py-10 sm:px-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:py-14">
        {/* Left: Patient & Doctor Registration / Sign-in */}
        <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-pop sm:p-8">
          <div className="mb-6">
            <span className="inline-flex items-center rounded-full bg-teal-soft px-3 py-0.5 text-[11px] font-semibold text-teal-soft-foreground">
              {t("Care Passport & Clinician Portal")}
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {t("Sign in or register")}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t(
                "Patients register with name, age and blood group. Doctors register with their BMDC registration number.",
              )}
            </p>
          </div>
          <PatientAuthCard />
        </section>

        {/* Right: 1-Click Role Switcher & Trust Highlights */}
        <aside className="min-w-0 space-y-6">
          <div className="rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
            <h2 className="text-base font-bold text-foreground">{t("Quick role demo")}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("Jump straight into any role dashboard using the shared in-browser sample data.")}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {ROLES.map((r) => {
                const style = ROLE_STYLE[r.role] ?? {
                  icon: ShieldCheck,
                  badge: "bg-muted text-foreground",
                };
                const Icon = style.icon;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => {
                      setSession({ role: r.role, userId: defaultUserFor(r.role) });
                      navigate({ to: roleHome(r.role) as never });
                    }}
                    className="group flex items-center gap-3 rounded-xl border border-border bg-background/70 p-3 text-left transition-all hover:border-primary/40 hover:bg-card hover:shadow-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ${style.badge}`}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">
                        {t(r.label)}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {t(r.blurb)}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-sidebar p-6 text-white shadow-card">
            <h3 className="text-sm font-bold text-white">{t("Privacy & prototype notice")}</h3>
            <ul className="mt-3 space-y-2 text-xs text-white/80">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-teal-soft" />
                <span>{t("Patient-controlled QR & scoped consent")}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-teal-soft" />
                <span>{t("Specialist referral & CareLoop tracking")}</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 size-3.5 shrink-0 text-teal-soft" />
                <span>
                  {t(
                    "Static prototype — sample data only, no real authentication or patient information.",
                  )}
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </main>
    </div>
  );
}
