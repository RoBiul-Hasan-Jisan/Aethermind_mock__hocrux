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

const DOT: Record<ApptStatus, string> = {
  pending: "text-warning", confirmed: "text-success", "checked-in": "text-info", waiting: "text-info", "in-consultation": "text-teal",
  completed: "text-neutral", rejected: "text-danger", cancelled: "text-danger", rescheduled: "text-neutral", "no-show": "text-danger",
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
        <div className="ml-auto flex flex-wrap gap-2">
          <Select value={doctor} onValueChange={setDoctor}>
            <SelectTrigger className="h-9 w-52"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="all">{t("All doctors")}</SelectItem>{doctors.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant={view === "month" ? "default" : "outline"} onClick={() => setView("month")}>{t("Month")}</Button>
          <Button variant={view === "week" ? "default" : "outline"} onClick={() => { setView("week"); setAnchor(selected); }}>{t("Week")}</Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
        <div className="min-w-[720px]">
          <div className="grid grid-cols-7 border-b bg-muted/50 text-center text-xs font-medium text-muted-foreground">
            {WEEKDAYS.map((d) => <div key={d} className="py-2">{t(d)}</div>)}
          </div>
          {weeks.map((week, r) => (
            <div key={r} className="grid grid-cols-7 border-b last:border-b-0">
              {week.map((date) => {
                const list = byDay.get(date) ?? [];
                const inMonth = view === "week" || fromYmd(date).getMonth() === cursor.month;
                const shown = view === "week" ? list : list.slice(0, 3);
                return (
                  <button
                    key={date} type="button" onClick={() => setSelected(date)} aria-label={`${fmtDate(date)}: ${list.length} appointments`}
                    className={cn("min-h-[96px] border-r p-1.5 text-left align-top transition-colors last:border-r-0 hover:bg-muted/50",
                      !inMonth && "bg-muted/30 text-muted-foreground", selected === date && "bg-teal-soft/60 ring-2 ring-primary ring-inset", view === "week" && "min-h-[220px]")}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className={cn("grid size-6 place-items-center rounded-full text-xs font-medium", date === today && "bg-primary text-primary-foreground")}>{fromYmd(date).getDate()}</span>
                      {list.length > 0 && <span className="rounded bg-muted px-1 text-[10px] font-semibold">{list.length}</span>}
                    </div>
                    <ul className="space-y-0.5">
                      {shown.map((a) => (
                        <li key={a.id} className="flex items-center gap-1 truncate text-[10px] leading-4">
                          <span className={cn("size-1.5 shrink-0 rounded-full bg-current", DOT[a.status])} />
                          <span className="truncate">{formatTime12(a.time)} {n.patient(a.patientId)}</span>
                        </li>
                      ))}
                      {view === "month" && list.length > 3 && <li className="text-[10px] text-muted-foreground">+{list.length - 3} more</li>}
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
