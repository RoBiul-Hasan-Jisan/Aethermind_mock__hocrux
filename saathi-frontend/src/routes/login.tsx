import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { ROLES, roleHome } from "@/lib/hospital-nav";
import { defaultUserFor, hydrateHospital, setSession, useSession } from "@/services/hospital/store";
import { PatientAuthCard } from "@/components/hospital/patient-auth";
import { Button } from "@/components/ui/button";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { useT } from "@/lib/i18n";
import visual from "@/assets/login-visual.jpg";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Saathi Hospital" },
      { name: "description", content: "Sign in to the Saathi hospital management demo as a patient, doctor, receptionist, lab technician, pharmacist or admin." },
      { property: "og:title", content: "Sign in — Saathi Hospital" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const t = useT();
  const navigate = useNavigate();
  useEffect(() => {
    hydrateHospital();
  }, []);
  const staff = ROLES.filter((r) => r.role !== "patient");
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r lg:flex lg:flex-col">
        <img src={visual} alt="" width={1024} height={1280} className="absolute inset-0 h-full w-full object-cover opacity-90" />
        <div className="relative z-10 flex h-full flex-col justify-between p-10">
          <SaathiLogo subtitle="Hospital Management" />
          <div className="max-w-md rounded-2xl border bg-card/80 p-6 shadow-pop backdrop-blur-sm">
            <p className="text-xs font-medium tracking-wide text-teal uppercase">Saathi Hospital</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Every clinic connected. Every patient remembered. Every journey completed.</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Saathi connects clinics, specialists, laboratories and pharmacies around one patient-controlled Care Passport. This is a static prototype with sample data stored in your browser.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex items-center justify-center overflow-y-auto p-6">
        <div className="w-full max-w-sm rounded-3xl border bg-card/60 p-6 shadow-pop backdrop-blur-2xl sm:p-8">
          <div className="mb-6 flex justify-end"><LangToggle /></div>
          <SaathiLogo className="mb-8 lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t("Welcome")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Patients can sign in or create an account. Staff pick their role to explore the demo.
          </p>

          <div className="mt-6"><PatientAuthCard /></div>

          <h2 className="mt-8 mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{t("Staff & demo shortcuts")}</h2>
          <div className="grid gap-2">
            {staff.map((r) => (
              <Button key={r.role} variant="outline" className="h-auto justify-between px-3 py-2.5 text-left"
                onClick={() => { setSession({ role: r.role, userId: defaultUserFor(r.role) }); navigate({ to: roleHome(r.role) as never }); }}>
                <span>
                  <span className="block text-sm font-medium">{t("Enter as")} {t(r.label)}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{r.blurb}</span>
                </span>
                <ArrowRight className="size-4 shrink-0" />
              </Button>
            ))}
          </div>

          <p className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Static prototype — sample data only, no real authentication or patient information.
          </p>
        </div>
      </main>
    </div>
  );
}
