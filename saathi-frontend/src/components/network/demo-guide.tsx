import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { defaultUserFor, setSession, useHospital } from "@/services/hospital/store";
import type { Role } from "@/types/hospital";

interface GuideStep {
  title: string;
  detail: string;
  role: Role;
  userId?: string;
  to: string;
}

const STEPS: GuideStep[] = [
  {
    title: "1. Patient · My Care Passport",
    detail: "View the QR code, toggle the emergency card, and inspect the unified care timeline.",
    role: "patient",
    to: "/patient/passport",
  },
  {
    title: "2. Patient · Privacy & Permissions",
    detail: "Approve or decline clinic access requests, set expiry (7/30/90 days), and check the access log.",
    role: "patient",
    to: "/patient/privacy",
  },
  {
    title: "3. Doctor · Care Passport Scanner",
    detail: "Simulate scanning a patient's QR code. Locked records prompt for patient approval.",
    role: "doctor",
    to: "/doctor/scanner",
  },
  {
    title: "4. Receiving Specialist · Referrals",
    detail: "Switch to a specialist at Port City Heart Centre to accept, book, consult, and return a summary.",
    role: "doctor",
    userId: "doc-02",
    to: "/doctor/referrals",
  },
  {
    title: "5. Reception / Doctor · CareLoop",
    detail: "Track overdue follow-ups, send reminders, and mark care tasks as completed.",
    role: "reception",
    to: "/reception/careloop",
  },
  {
    title: "6. Patient & Pharmacist · Medicine Finder",
    detail: "Search pharmacy stock freshness (24h verification rule), ask a pharmacy, then reply as Pharmacist.",
    role: "patient",
    to: "/patient/medicines",
  },
  {
    title: "7. Admin · Healthcare Impact & Network",
    detail: "Explore calculated network metrics, referral analytics, clinic coverage, and pilot pricing.",
    role: "admin",
    to: "/admin/impact",
  },
];

/** One-click walkthrough dialog so judges and reviewers can jump through the 7-step connected care flow. */
export function DemoGuideButton() {
  const t = useT();
  const navigate = useNavigate();
  const doctors = useHospital((s) => s.doctors);
  const [open, setOpen] = useState(false);

  const jump = (step: GuideStep) => {
    const uid =
      step.userId && (step.role !== "doctor" || doctors.some((d) => d.id === step.userId))
        ? step.userId
        : defaultUserFor(step.role);
    setSession({ role: step.role, userId: uid });
    setOpen(false);
    navigate({ to: step.to as never });
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="h-10 w-10 shrink-0 border-2 border-edge bg-sun p-0 text-xs font-bold text-night hover:bg-pink sm:h-11 sm:w-11 xl:h-8 xl:w-auto xl:gap-1.5 xl:px-3"
        onClick={() => setOpen(true)}
      >
        <Compass className="size-3.5" aria-hidden />
        <span className="hidden xl:inline">{t("Demo guide")}</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("5-minute judge walkthrough")}</DialogTitle>
            <DialogDescription>
              {t("Follow these 7 steps across roles. Use the top-bar dropdowns or open two tabs to test live cross-tab sync.")}
            </DialogDescription>
          </DialogHeader>
          <ol className="space-y-2.5">
            {STEPS.map((step) => (
              <li
                key={step.to}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-edge bg-card p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-foreground">{step.title}</div>
                  <p className="text-xs text-muted-foreground">{step.detail}</p>
                </div>
                <Button size="sm" variant="outline" className="shrink-0 gap-1 text-xs font-bold" onClick={() => jump(step)}>
                  {t("Go to step")} <ArrowRight className="size-3.5" aria-hidden />
                </Button>
              </li>
            ))}
          </ol>
        </DialogContent>
      </Dialog>
    </>
  );
}
