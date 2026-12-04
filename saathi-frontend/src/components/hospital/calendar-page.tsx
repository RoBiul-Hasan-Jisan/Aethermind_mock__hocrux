import { useMemo, useState } from "react";
import { CalendarPlus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { AppointmentTable, BookDialog, StaffActions, useNames } from "./appt-ui";
import { MONTHS, WEEKDAYS, addDaysYmd, fromYmd, monthGrid, shiftMonth, weekOf } from "@/lib/hospital-calendar";
import { fmtDate, todayYmd } from "@/lib/hospital-scheduling";
import { formatTime12 } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";
import { useHospital } from "@/services/hospital/store";
import type { ApptStatus } from "@/types/hospital";

const CHIP: Record<ApptStatus, string> = {
  pending: "bg-warning-soft text-warning",
  confirmed: "bg-success-soft text-success",
  "checked-in": "bg-info-soft text-info",
  waiting: "bg-info-soft text-info",
  "in-consultation": "bg-teal-soft text-teal-soft-foreground",
  completed: "bg-muted text-muted-foreground",
  rejected: "bg-danger-soft text-danger",
  cancelled: "bg-danger-soft text-danger",
  rescheduled: "bg-muted text-muted-foreground",
  "no-show": "bg-danger-soft text-danger",
};

/** Month / week calendar of every appointment. Click a day to see and manage its appointments. */
export function CalendarPage({ role }: { role: "admin" | "reception" }) {
  const t = useT();
  const appts = useHospital((s) => s.appointments);
  const doctors = useHospital((s) => s.doctors);
  const n = useNames();
  const today = todayYmd();
  const now = fromYmd(today);
  const [view, setView] = useState<"month" | "week">("month");
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);
  const [doctor, setDoctor] = useState("all");
  const [booking, setBooking] = useState(false);

  const byDay = useMemo(() => {
    const m = new Map<string, typeof appts>();
    appts.filter((a) => a.status !== "rescheduled" && (doctor === "all" || a.doctorId === doctor)).forEach((a) => m.set(a.date, [...(m.get(a.date) ?? []), a]));
    m.forEach((list, k) => m.set(k, [...list].sort((x, y) => x.time.localeCompare(y.time))));
    return m;
  }, [appts, doctor]);

  const weeks = view === "month" ? monthGrid(cursor.year, cursor.month) : [weekOf(anchor)];
  const title = view === "month" ? `${t(MONTHS[cursor.month]!)} ${cursor.year}` : `${fmtDate(weekOf(anchor)[0]!)} – ${fmtDate(weekOf(anchor)[6]!)}`;
  const go = (delta: number) => (view === "month" ? setCursor((c) => shiftMonth(c.year, c.month, delta)) : setAnchor((a) => addDaysYmd(a, delta * 7)));
  const goToday = () => { setCursor({ year: now.getFullYear(), month: now.getMonth() }); setAnchor(today); setSelected(today); };
  const dayList = byDay.get(selected) ?? [];

  return (
    <PageContainer>
      <PageHeader
        title={t("Calendar")}
        subtitle={t(role === "admin" ? "Every booking across the hospital." : "Month and week view of all bookings.")}
        actions={<Button className="gap-1.5" onClick={() => setBooking(true)}><CalendarPlus className="size-4" /> {t("Book for patient")}</Button>}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button size="icon" variant="outline" aria-label="Previous" onClick={() => go(-1)}><ChevronLeft className="size-4" /></Button>
        <Button size="icon" variant="outline" aria-label="Next" onClick={() => go(1)}><ChevronRight className="size-4" /></Button>
        <Button variant="outline" onClick={goToday}>{t("Today")}</Button>
        <h2 className="mx-2 text-base font-semibold">{title}</h2>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Select value={doctor} onValueChange={setDoctor}>
            <SelectTrigger className="h-9 w-52 bg-card"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("All doctors")}</SelectItem>{doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
          <div className="inline-flex rounded-xl border border-border bg-muted p-0.5">
            <Button size="sm" variant={view === "month" ? "default" : "ghost"} className="h-8 rounded-lg px-3 text-xs" onClick={() => setView("month")}>{t("Month")}</Button>
            <Button size="sm" variant={view === "week" ? "default" : "ghost"} className="h-8 rounded-lg px-3 text-xs" onClick={() => { setView("week"); setAnchor(selected); }}>{t("Week")}</Button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40 text-center text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {WEEKDAYS.map((d) => <div key={d} className="py-2.5">{t(d)}</div>)}
          </div>
          {weeks.map((week, r) => (
            <div key={r} className="grid grid-cols-7 border-b border-border/70 last:border-b-0">
              {week.map((date) => {
                const list = byDay.get(date) ?? [];
                const inMonth = view === "week" || fromYmd(date).getMonth() === cursor.month;
                const shown = view === "week" ? list : list.slice(0, 3);
                return (
                  <button
                    key={date} type="button" onClick={() => setSelected(date)} aria-label={`${fmtDate(date)}: ${list.length} appointments`}
                    className={cn("min-h-[104px] border-r border-border/60 p-2 text-left align-top transition-colors last:border-r-0 hover:bg-muted/35",
                      !inMonth && "bg-muted/25 text-muted-foreground/70", selected === date && "bg-teal-soft/45 ring-2 ring-primary ring-inset", view === "week" && "min-h-[220px]")}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className={cn("grid size-6 place-items-center rounded-full text-xs font-semibold", date === today && "bg-primary text-primary-foreground")}>{fromYmd(date).getDate()}</span>
                      {list.length > 0 && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{list.length}</span>}
                    </div>
                    <ul className="space-y-1">
                      {shown.map((a) => (
                        <li key={a.id} className={cn("truncate rounded-md px-1.5 py-0.5 text-[10px] leading-4 font-medium", CHIP[a.status])}>
                          {formatTime12(a.time)} · {n.patient(a.patientId)}
                        </li>
                      ))}
                      {view === "month" && list.length > 3 && <li className="px-1 text-[10px] font-medium text-muted-foreground">+{list.length - 3} more</li>}
                    </ul>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <Panel title={fmtDate(selected)} description={`${dayList.length} appointment(s)${doctor !== "all" ? ` · ${n.doctor(doctor)}` : ""}`}>
        <AppointmentTable items={dayList} actions={(a) => <StaffActions appt={a} />} empty={t("No appointments on this day.")} />
      </Panel>
      {booking && <BookDialog onClose={() => setBooking(false)} />}
    </PageContainer>
  );
}
