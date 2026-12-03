import type { HNotification, Session } from "@/types/hospital";
import { mutate } from "./store";

/** A notification is for you if it names your user id, your role, or "all". */
export const isForSession = (n: HNotification, s: Session) => n.to === s.userId || n.to === s.role || n.to === "all";

export function markRead(ids: string[]) {
  const set = new Set(ids);
  mutate((st) => ({ notifications: st.notifications.map((n) => (set.has(n.id) ? { ...n, read: true } : n)) }));
}
