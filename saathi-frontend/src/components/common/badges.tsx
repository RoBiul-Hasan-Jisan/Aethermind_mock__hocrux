import { cn } from "@/lib/utils";
import type { AppointmentStatus, BookingSource, ConversationStatus } from "@/types/clinic";

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        active ? "bg-success-soft text-success" : "bg-neutral-soft text-neutral",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      title="Sample data — stored in this browser only"
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-dashed border-warning/40 bg-warning-soft px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-warning uppercase",
        className,
      )}
    >
      Demo data
    </span>
  );
}

/* ---- Legacy single-clinic pages (appointments, patients, doctors, conversations) still import these. ---- */
const pill = "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap";

const STATUS_STYLE: Record<AppointmentStatus, { label: string; cls: string }> = {
  confirmed: { label: "Confirmed", cls: "bg-info-soft text-info" },
  pending: { label: "Pending", cls: "bg-warning-soft text-warning" },
  cancelled: { label: "Cancelled", cls: "bg-danger-soft text-danger" },
  completed: { label: "Completed", cls: "bg-success-soft text-success" },
  "no-show": { label: "No show", cls: "bg-neutral-soft text-neutral" },
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <span className={cn(pill, s.cls)}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

export function SourceBadge({ source }: { source: BookingSource }) {
  return (
    <span className={cn(pill, source === "whatsapp" ? "bg-teal-soft text-teal-soft-foreground" : "bg-neutral-soft text-neutral")}>
      {source === "whatsapp" ? "WhatsApp" : "Admin"}
    </span>
  );
}

const CONVERSATION_STYLE: Record<ConversationStatus, { label: string; cls: string }> = {
  active: { label: "Active", cls: "bg-info-soft text-info" },
  booked: { label: "Booked", cls: "bg-success-soft text-success" },
  "needs-attention": { label: "Needs attention", cls: "bg-warning-soft text-warning" },
  closed: { label: "Closed", cls: "bg-neutral-soft text-neutral" },
};

export function ConversationBadge({ status }: { status: ConversationStatus }) {
  const s = CONVERSATION_STYLE[status];
  return (
    <span className={cn(pill, s.cls)}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}
