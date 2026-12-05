import { Languages, Moon, Sun } from "lucide-react";
import { setLang, useLang } from "@/lib/i18n";
import type { SaathiTheme } from "@/lib/theme";

/** Logo-matched segmented toggle bar for English / বাংলা. */
export function LangToggle() {
  const lang = useLang();
  return (
    <div
      className="inline-flex items-center rounded-full border border-primary/25 bg-teal-soft/50 p-0.5 text-xs"
      role="group"
      aria-label={lang === "en" ? "Switch to Bangla" : "Switch to English"}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
          lang === "en" ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/75 hover:text-foreground"
        }`}
      >
        <Languages className="size-3 hidden sm:inline" aria-hidden />
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
          lang === "bn" ? "bg-[var(--flame)] text-white shadow-sm" : "text-foreground/75 hover:text-foreground"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}

/** Logo-matched segmented toggle bar for Light / Dark mode. */
export function ThemeToggle({
  theme,
  onToggle,
}: {
  theme: SaathiTheme;
  onToggle: () => void;
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-primary/25 bg-teal-soft/50 p-0.5 text-xs"
      role="group"
      aria-label="Theme switch"
    >
      <button
        type="button"
        onClick={() => theme !== "light" && onToggle()}
        aria-pressed={theme === "light"}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
          theme === "light" ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground/75 hover:text-foreground"
        }`}
      >
        <Sun className="size-3" aria-hidden />
        <span className="hidden sm:inline">Light</span>
      </button>
      <button
        type="button"
        onClick={() => theme !== "dark" && onToggle()}
        aria-pressed={theme === "dark"}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-colors ${
          theme === "dark" ? "bg-[var(--flame)] text-white shadow-sm" : "text-foreground/75 hover:text-foreground"
        }`}
      >
        <Moon className="size-3" aria-hidden />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  );
}
