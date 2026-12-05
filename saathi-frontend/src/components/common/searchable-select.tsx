import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchOption {
  value: string;
  label: string;
  hint?: string;
}

function rankOption(opt: SearchOption, query: string): number {
  const q = query.trim().toLowerCase();
  const label = opt.label.toLowerCase();
  const words = label.split(/[\s.,/-]+/).filter(Boolean);
  if (words.some((w) => w.startsWith(q))) return 0;
  if (label.includes(q)) return 1;
  return 2;
}

/** Searchable autocomplete input for entity lists (doctors, patients, clinics, tests). */
export function SearchableSelect({
  value,
  onValueChange,
  options,
  allLabel,
  placeholder,
  emptyLabel = "No matches found",
  disabled = false,
  className,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: SearchOption[];
  allLabel?: string;
  placeholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  const selected = options.find((o) => o.value === value);
  const [query, setQuery] = useState(selected ? selected.label : "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(selected ? selected.label : "");
  }, [value, selected]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery(selected ? selected.label : "");
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [selected]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || (selected && q === selected.label.toLowerCase())) {
      return options;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return options
      .filter((o) => {
        const hay = `${o.label} ${o.hint ?? ""}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .sort((a, b) => rankOption(a, q) - rankOption(b, q) || a.label.localeCompare(b.label));
  }, [options, query, selected]);

  const showAllRow =
    Boolean(allLabel) &&
    (!query.trim() || (selected && query.trim().toLowerCase() === selected.label.toLowerCase()));
  const visibleItems: SearchOption[] =
    showAllRow && allLabel ? [{ value: "all", label: allLabel }, ...matches] : matches;

  const pick = (opt: SearchOption) => {
    onValueChange(opt.value);
    setQuery(opt.value === "all" ? "" : opt.label);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
        <Input
          disabled={disabled}
          value={query}
          onFocus={() => {
            if (!disabled) {
              setOpen(true);
              setActiveIndex(0);
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(0);
            if (!e.target.value.trim()) {
              onValueChange(allLabel ? "all" : "");
            }
          }}
          onKeyDown={(e) => {
            if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
              setOpen(true);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((i) => Math.min(i + 1, Math.max(0, visibleItems.length - 1)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((i) => Math.max(0, i - 1));
            } else if (e.key === "Enter" && open && visibleItems[activeIndex]) {
              e.preventDefault();
              pick(visibleItems[activeIndex]!);
            } else if (e.key === "Escape") {
              setOpen(false);
              setQuery(selected ? selected.label : "");
            }
          }}
          placeholder={placeholder ?? allLabel}
          aria-label={placeholder ?? allLabel ?? "Search"}
          className="h-9 bg-card pr-8 pl-8 text-sm"
        />
        {!disabled && (query || (allLabel ? value !== "all" : Boolean(value))) && (
          <button
            type="button"
            aria-label={allLabel ?? "Clear"}
            onClick={() => {
              onValueChange(allLabel ? "all" : "");
              setQuery("");
              setOpen(false);
            }}
            className="absolute right-2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {open && !disabled && (
        <div className="absolute z-50 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-pop">
          {visibleItems.length === 0 ? (
            <div className="px-3 py-2.5 text-xs text-muted-foreground">{emptyLabel}</div>
          ) : (
            visibleItems.map((opt, idx) => {
              const isSelected = value === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(opt);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    idx === activeIndex || isSelected
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-accent/60",
                  )}
                >
                  <span className="min-w-0 truncate">
                    <span className="block truncate font-medium">{opt.label}</span>
                    {opt.hint && (
                      <span className="block truncate text-[11px] text-muted-foreground">{opt.hint}</span>
                    )}
                  </span>
                  {isSelected && <Check className="size-3.5 shrink-0 text-primary" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
