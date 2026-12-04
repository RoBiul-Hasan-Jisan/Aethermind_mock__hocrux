import { cn } from "@/lib/utils";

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
