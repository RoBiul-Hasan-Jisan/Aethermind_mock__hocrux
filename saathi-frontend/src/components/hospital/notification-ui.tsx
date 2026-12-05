import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { useT } from "@/lib/i18n";
import { isForSession, markRead } from "@/services/hospital/notifications";
import { sendAnnouncement, type Audience } from "@/services/hospital/operations";
import { runReminders } from "@/services/hospital/reminders";
import { useHospital, useSession } from "@/services/hospital/store";

function useMyNotifications() {
  const session = useSession();
  const notes = useHospital((s) => s.notifications);
  return useMemo(() => (session ? notes.filter((n) => isForSession(n, session)) : []), [notes, session]);
}
const when = (iso: string) => format(new Date(iso), "dd MMM, h:mm a");

/** Bell in the top bar: unread count + latest items. */
export function NotificationBell() {
  const t = useT();
  const session = useSession();
  const mine = useMyNotifications();
  const unread = mine.filter((n) => !n.read);
  if (!session) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-10 shrink-0 sm:size-11 xl:size-9" aria-label={`Notifications (${unread.length} unread)`}>
          <Bell className="size-4" />
          {unread.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-danger text-[10px] font-semibold text-white">{unread.length > 9 ? "9+" : unread.length}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          {t("Notifications")}
          {unread.length > 0 && <button className="text-xs font-normal text-teal underline" onClick={() => markRead(unread.map((n) => n.id))}>{t("Mark all read")}</button>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {mine.length === 0 && <div className="px-2 py-6 text-center text-sm text-muted-foreground">{t("You're all caught up.")}</div>}
        {mine.slice(0, 6).map((n) => (
          <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5" onSelect={() => markRead([n.id])}>
            <span className={n.read ? "text-sm text-muted-foreground" : "text-sm font-medium"}>{n.title}</span>
            <span className="line-clamp-2 text-xs text-muted-foreground">{n.body}</span>
            <span className="text-[10px] text-muted-foreground">{when(n.at)}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to={`/${session.role}/notifications` as never} className="justify-center text-sm">{t("View all")}</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NotificationsPage() {
  const t = useT();
  const session = useSession();
  const mine = useMyNotifications();
  const unread = mine.filter((n) => !n.read);
  const [to, setTo] = useState<Audience>("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const send = () => {
    try { sendAnnouncement(to, title, body); toast.success(t("Announcement sent")); setTitle(""); setBody(""); }
    catch (e) { toast.error(e instanceof Error ? e.message : t("Could not send")); }
  };
  return (
    <PageContainer>
      <PageHeader title={t("Notification center")} subtitle={t("Appointment updates, reports, payments and announcements.")}
        actions={unread.length > 0 ? <Button variant="outline" onClick={() => markRead(unread.map((n) => n.id))}>{t("Mark all read")}</Button> : undefined} />
      {session?.role === "admin" && (
        <Panel title={t("Send an announcement")} description={t("Everyone in the chosen group sees it in their notification bell.")}>
          <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
            <Select value={to} onValueChange={(v) => setTo(v as Audience)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Everyone")}</SelectItem><SelectItem value="patient">{t("All patients")}</SelectItem>
                <SelectItem value="doctor">{t("All doctors")}</SelectItem><SelectItem value="reception">{t("Reception")}</SelectItem><SelectItem value="lab">{t("Lab technicians")}</SelectItem><SelectItem value="pharmacist">{t("Pharmacists")}</SelectItem><SelectItem value="admin">{t("Admins")}</SelectItem>
              </SelectContent>
            </Select>
            <Input placeholder={t("Title")} value={title} onChange={(e) => setTitle(e.target.value)} />
            <div className="sm:col-span-2"><Textarea placeholder={t("Message")} value={body} onChange={(e) => setBody(e.target.value)} /></div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button onClick={send}>{t("Send announcement")}</Button>
            <Button variant="outline" onClick={() => { const c = runReminders(); toast.success(c ? `${c} ${t("reminder(s) sent")}` : t("No reminders are due right now")); }}>{t("Send due reminders now")}</Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t("Reminders for follow-ups (within 2 days) and tomorrow's appointments also go out automatically when the app opens.")}</p>
        </Panel>
      )}
      <Panel title={`${t("Your notifications")} (${mine.length})`}>
        {mine.length === 0 ? <p className="text-sm text-muted-foreground">{t("Nothing yet.")}</p> : (
          <ul className="divide-y">
            {mine.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                <div>
                  <div className={n.read ? "text-muted-foreground" : "font-medium"}>{n.title}</div>
                  <div className="text-xs text-muted-foreground">{n.body}</div>
                  <div className="text-[11px] text-muted-foreground">{when(n.at)}</div>
                </div>
                {!n.read && <Button size="sm" variant="ghost" onClick={() => markRead([n.id])}>{t("Mark read")}</Button>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PageContainer>
  );
}
