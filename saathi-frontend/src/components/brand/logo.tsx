import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

/** Saathi mark: a pink medical cross stamped on a marigold tile, like a rickshaw-panel sticker. */
export function SaathiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={cn("size-9", className)} aria-hidden="true">
      <rect x="4" y="4" width="30" height="30" rx="9" fill="oklch(0.2 0.07 285)" />
      <rect x="1.5" y="1.5" width="30" height="30" rx="9" fill="oklch(0.87 0.18 92)" stroke="oklch(0.2 0.07 285)" strokeWidth="2.5" />
      <path d="M13.5 8h6v7.5H27v6h-7.5V29h-6v-7.5H6v-6h7.5z" fill="oklch(0.7 0.24 3)" stroke="oklch(0.2 0.07 285)" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

export function SaathiLogo({
  className,
  subtitle = "Healthcare Management",
  collapsed = false,
  onDark = false,
}: {
  className?: string;
  subtitle?: string | null;
  collapsed?: boolean;
  /** Use light text, for the dark sidebar. */
  onDark?: boolean;
}) {
  const t = useT();
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <SaathiMark className="shrink-0" />
      {!collapsed && (
        <div className="min-w-0 leading-tight">
          <div className={cn("truncate text-xl font-extrabold tracking-tight [font-stretch:85%]", onDark ? "text-[oklch(0.97_0.04_100)]" : "text-foreground")}>
            Saathi <span className={onDark ? "text-sun" : "text-pink"}>সাথী</span>
          </div>
          {subtitle && <div className={cn("truncate text-[11px] font-medium", onDark ? "text-[oklch(0.8_0.04_285)]" : "text-muted-foreground")}>{t(subtitle)}</div>}
        </div>
      )}
    </div>
  );
}
