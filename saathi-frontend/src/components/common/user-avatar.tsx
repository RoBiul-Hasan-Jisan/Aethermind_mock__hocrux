import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const PALETTES = [
  "bg-teal-soft text-teal-soft-foreground",
  "bg-info-soft text-info",
  "bg-success-soft text-success",
  "bg-warning-soft text-warning",
  "bg-danger-soft text-danger",
] as const;

function initialsFor(name: string): string {
  const parts = name
    .replace(/^Dr\.\s+/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function toneIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % PALETTES.length;
}

/** Deterministic clinical initials avatar for patients, doctors, and staff. */
export function UserAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const tone = PALETTES[toneIndex(name)] ?? PALETTES[0];
  return (
    <Avatar className={cn("size-9 border border-border", className)}>
      <AvatarFallback className={cn("text-xs font-bold", tone)}>
        {initialsFor(name)}
      </AvatarFallback>
    </Avatar>
  );
}
