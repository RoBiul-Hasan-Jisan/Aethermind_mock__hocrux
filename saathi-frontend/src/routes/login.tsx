import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Building2, FlaskConical, Pill, ShieldCheck, Stethoscope } from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession } from "@/services/hospital/store";
import { PatientAuthCard } from "@/components/hospital/patient-auth";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Saathi" },
      { name: "description", content: "Sign in to Saathi — connected healthcare around one patient-controlled Care Passport." },
      { property: "og:title", content: "Sign in — Saathi" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

const STAFF_STYLE: Record<string, { icon: typeof ShieldCheck; badge: string }> = {
  admin: { icon: Building2, badge: "bg-sun text-night" },
  reception: { icon: ShieldCheck, badge: "bg-muted text-foreground" },
  doctor: { icon: Stethoscope, badge: "bg-pink text-night" },
  lab: { icon: FlaskConical, badge: "bg-jade text-night" },
  pharmacist: { icon: Pill, badge: "bg-flame text-night" },
};

function LoginPage() {
  const t = useT();
  const navigate = useNavigate();
  useEffect(() => {
    hydrateHospital();
  }, []);
  const staff = ROLES.filter((r) => r.role !== "patient");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r-2 border-edge bg-blue text-paper lg:flex lg:flex-col">
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-6 font-bn text-[30rem] leading-none font-black text-transparent select-none [-webkit-text-stroke:3px_oklch(0.97_0.04_100/0.28)]">সাথী</span>
        <div className="relative z-10 flex h-full flex-col justify-between p-10">
          <SaathiLogo subtitle="Connected Care" onDark />
          <div className="max-w-xl">
            <h2 className="display-1 text-[clamp(3.2rem,6vw,6rem)] leading-[0.88] font-extrabold tracking-tighter text-sun [font-stretch:75%]">{t("Every clinic connected. Every patient remembered. Every journey completed.")}</h2>
            <p className="sticker mt-8 max-w-md -rotate-1 rounded-lg bg-paper px-4 py-3 text-sm leading-relaxed font-medium text-night [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)]">
              {t("Saathi connects clinics, specialists, laboratories and pharmacies around one patient-controlled Care Passport. This is a static prototype with sample data stored in your browser.")}
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center overflow-y-auto p-4 sm:p-8">
        <div className="brut-card brut-card-lg w-full max-w-xl rounded-3xl bg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              {t("Home")}
            </Link>
            <LangToggle />
          </div>
          <SaathiLogo className="mb-6 lg:hidden" />
          <div>
            <h1 className="text-4xl leading-none font-extrabold tracking-tight text-foreground sm:text-5xl">{t("Welcome")}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("Patients can sign in or create an account. Staff pick their role to explore the demo.")}
            </p>
          </div>

          <div className="mt-6"><PatientAuthCard /></div>

          <div className="mt-8">
            <h2 className="mb-3 text-sm font-extrabold tracking-wide text-muted-foreground uppercase">{t("Staff & demo shortcuts")}</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {staff.map((r, idx) => {
                const style = STAFF_STYLE[r.role] ?? { icon: ShieldCheck, badge: "bg-muted text-foreground" };
                const Icon = style.icon;
                const spanLast = idx === staff.length - 1 && staff.length % 2 === 1;
                return (
                  <button
                    key={r.role}
                    type="button"
                    onClick={() => { setSession({ role: r.role, userId: defaultUserFor(r.role) }); navigate({ to: roleHome(r.role) as never }); }}
                    className={`group flex items-center gap-3 rounded-xl border-2 border-edge bg-background p-3 text-left transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--edge)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${spanLast ? "sm:col-span-2" : ""}`}
                  >
                    <span className={`grid size-9 shrink-0 place-items-center rounded-lg border-2 border-edge ${style.badge}`}>
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-foreground">{t(r.label)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{t(r.blurb)}</span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-7 flex items-center gap-2 border-t pt-4 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden /> {t("Static prototype — sample data only, no real authentication or patient information.")}
          </p>
        </div>
      </main>
    </div>
  );
}
