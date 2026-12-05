import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Mic, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Panel } from "@/components/common/page";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { activeConsent } from "@/services/hospital/network";
import { useHospital } from "@/services/hospital/store";

/* ============================================================ large text / elderly-friendly mode */
const KEY = "saathi-large-text";
export function AccessibilityToggle() {
  const t = useT();
  const [on, setOn] = useState(false);
  useEffect(() => {
    try { setOn(localStorage.getItem(KEY) === "1"); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = on ? "118.75%" : "";
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* storage unavailable */ }
  }, [on]);
  return (
    <Button variant={on ? "default" : "ghost"} size="sm" className="h-10 w-10 shrink-0 p-0 text-xs sm:h-11 sm:w-11 xl:h-8 xl:w-auto xl:gap-1.5 xl:px-3" aria-label={t("Large text")} aria-pressed={on} onClick={() => setOn((v) => !v)} title={t("Larger text")}>
      <Type className="size-3.5" /> <span className="hidden xl:inline">{t("Large text")}</span>
    </Button>
  );
}

/* ============================================================ voice input prototype */
const PHRASES: { bn: string; en: string }[] = [
  { bn: "আমি হৃদরোগ বিশেষজ্ঞ দেখাতে চাই", en: "I want to see a heart specialist" },
  { bn: "আমার ওষুধ কোথায় পাব", en: "Where can I find my medicine" },
  { bn: "আমার পরবর্তী অ্যাপয়েন্টমেন্ট কবে", en: "When is my next appointment" },
];

export function VoicePrototype({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const route = said === PHRASES[0]?.en ? "/patient/doctors" : said === PHRASES[1]?.en ? "/patient/medicines" : said === PHRASES[2]?.en ? "/patient/appointments" : null;
  return (
    <>
      <Button variant="outline" className="h-12 gap-2 text-base" onClick={() => { setSaid(null); setOpen(true); }}><Mic className="size-5" /> {t("Speak")} <span className="rounded bg-warning-soft px-1.5 text-[10px] font-semibold text-warning uppercase">{t("Prototype")}</span></Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("Voice input (prototype)")}</DialogTitle>
            <DialogDescription>{t("Speech recognition is not built yet. Tap a sample sentence to see how voice would guide you.")}</DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {PHRASES.map((p) => (
              <li key={p.en}><Button variant={said === p.en ? "default" : "outline"} className="h-auto w-full justify-start py-3 text-left" onClick={() => setSaid(p.en)}>
                <span><span className="block text-base">{p.bn}</span><span className="block text-xs font-normal opacity-70">{p.en}</span></span></Button></li>
            ))}
          </ul>
          {route && (
            <div className="rounded-lg border bg-teal-soft p-3 text-sm">
              {t("Simulated result: we would open this page for you.")}
              <Button asChild className="mt-2 h-11 w-full text-base"><Link to={route as never} onClick={() => { setOpen(false); onNavigate?.(); }}>{t("Open")}</Link></Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ============================================================ one journey, one identity */
const STEPS = [
  "Registered with Saathi", "Care Passport issued", "Visited a clinic", "Doctor reviewed history", "Referral created", "Specialist chosen",
  "Records shared with approval", "Specialist consultation", "Reports added to history", "Follow-up scheduled", "Reminders sent", "Journey completed",
];

export function JourneyTracker({ patientId }: { patientId: string }) {
  const t = useT();
  const s = useHospital((x) => x);
  const refs = s.referrals.filter((r) => r.patientId === patientId);
  const latest = refs[0];
  const visited = s.appointments.some((a) => a.patientId === patientId && a.status === "completed");
  const reviewed = s.accessLog.some((a) => a.patientId === patientId && a.via === "Patient consent") || s.consultations.some((c) => c.patientId === patientId);
  const shared = latest ? activeConsent(s.consents, patientId, latest.toClinicId, "history") !== undefined : false;
  const consulted = refs.some((r) => ["consulted", "completed"].includes(r.status));
  const tasks = s.careTasks.filter((c) => c.patientId === patientId);
  const done = [
    true, true, visited, reviewed, refs.length > 0, refs.some((r) => r.status !== "rejected"),
    shared, consulted, consulted, tasks.some((c) => c.kind === "follow-up"), s.notifications.some((n) => n.to === patientId), refs.some((r) => r.status === "completed"),
  ];
  const next = done.findIndex((d) => !d);
  return (
    <Panel title={t("My care journey")} description={`${done.filter(Boolean).length} / ${STEPS.length} ${t("steps")}`}>
      <ol className="grid gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
        {STEPS.map((label, i) => (
          <li key={label} className={cn("flex items-center gap-2 text-sm", done[i] ? "text-foreground" : "text-muted-foreground")}>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold", done[i] ? "border-teal bg-teal text-teal-foreground" : i === next ? "border-teal text-teal" : "bg-card")}>{done[i] ? <Check className="size-3.5" aria-label={t("done")} /> : i + 1}</span>
            <span className={i === next ? "font-medium" : undefined}>{t(label)}{i === next && <span className="ml-1.5 text-xs text-teal">· {t("next")}</span>}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
