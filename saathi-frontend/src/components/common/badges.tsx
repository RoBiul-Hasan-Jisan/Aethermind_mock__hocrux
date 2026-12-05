import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export function ActiveBadge({ active }: { active: boolean }) {
  const t = useT();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-2 border-current px-2 py-0.5 text-xs font-bold",
        active ? "bg-success-soft text-success" : "bg-neutral-soft text-neutral",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {t(active ? "Active" : "Inactive")}
    </span>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  const t = useT();
  return (
    <span
      title={t("Sample data — stored in this browser only")}
      className={cn(
        "inline-flex items-center gap-1 sticker -rotate-3 rounded-md bg-sun px-1.5 py-0.5 text-[11px] font-extrabold text-night",
        className,
      )}
    >
      {t("Demo data")}
    </span>
  );
}
