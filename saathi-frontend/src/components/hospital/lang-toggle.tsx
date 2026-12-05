import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setLang, useLang } from "@/lib/i18n";

/** English / বাংলা switch for the top bar and the login page. */
export function LangToggle({ compact = false }: { compact?: boolean }) {
  const lang = useLang();
  const next = lang === "en" ? "bn" : "en";
  return (
    <Button
      variant="outline"
      size="sm"
      className={compact ? "h-10 w-10 shrink-0 p-0 text-xs sm:h-11 sm:w-11 xl:h-8 xl:w-auto xl:gap-1.5 xl:px-3" : "gap-1.5 text-xs"}
      aria-label={lang === "en" ? "Switch to Bangla" : "Switch to English"}
      onClick={() => setLang(next)}
    >
      <Languages className="size-3.5" />
      <span className={compact ? "hidden xl:inline" : undefined}>{lang === "en" ? "বাংলা" : "English"}</span>
    </Button>
  );
}
