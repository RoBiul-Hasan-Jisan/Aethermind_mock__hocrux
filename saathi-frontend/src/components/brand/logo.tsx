import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import logo from "@/assets/saathi-logo.png";

/** Saathi mark: the family-and-hand logo on a paper tile, so it reads on both light and dark surfaces. */
export function SaathiMark({ className }: { className?: string }) {
  return (
    <span className={cn("sticker grid size-11 place-items-center rounded-xl p-0.5 bg-[oklch(0.99_0.015_100)] [--edge:oklch(0.2_0.07_285)] [--hard:oklch(0.2_0.07_285)]", className)}>
      <img src={logo} alt="" width={36} height={29} className="h-[2.1rem] w-auto" />
    </span>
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
          <div translate="no" data-no-bn className={cn("truncate text-xl font-extrabold tracking-tight [font-stretch:85%]", onDark ? "text-[oklch(0.97_0.04_100)]" : "text-foreground")}>
            <span lang="en">Saathi</span>{" "}
            <span lang="bn" className={onDark ? "text-sun" : "text-pink"}>সাথী</span>
          </div>
          {subtitle && <div className={cn("truncate text-[11px] font-medium", onDark ? "text-[oklch(0.8_0.04_285)]" : "text-muted-foreground")}>{t(subtitle)}</div>}
        </div>
      )}
    </div>
  );
}
