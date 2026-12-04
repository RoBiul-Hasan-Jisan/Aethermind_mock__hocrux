import { format } from "date-fns";
import { CalendarCheck, ClipboardList, FlaskConical, Pill, Stethoscope } from "lucide-react";
import type { TimelineEvent } from "@/lib/hospital-timeline";

const ICON = { appointment: CalendarCheck, consultation: Stethoscope, prescription: Pill, lab: FlaskConical, followup: ClipboardList };

export function Timeline({ events, empty = "No history yet." }: { events: TimelineEvent[]; empty?: string }) {
  if (events.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ol className="relative space-y-4 border-l pl-6">
      {events.map((e) => {
        const Icon = ICON[e.kind];
        return (
          <li key={e.id} className="relative">
            <span className="absolute -left-[37px] grid size-7 place-items-center rounded-full border bg-card/60 backdrop-blur-xl text-teal"><Icon className="size-3.5" /></span>
            <div className="text-xs text-muted-foreground">{format(new Date(e.at), "dd MMM yyyy")}</div>
            <div className="text-sm font-medium">{e.title}</div>
            <div className="text-xs text-muted-foreground">{e.detail}</div>
          </li>
        );
      })}
    </ol>
  );
}
