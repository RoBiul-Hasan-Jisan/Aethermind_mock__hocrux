import { useMemo } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageContainer, PageHeader } from "@/components/common/page";
import { AppointmentTable, QueueBoard } from "./appt-ui";
import { todayYmd } from "@/lib/hospital-scheduling";
import { useHospital, useSession } from "@/services/hospital/store";

export function DoctorAppointmentsPage() {
  const navigate = useNavigate();
  const session = useSession();
  const all = useHospital((s) => s.appointments);
  const mine = useMemo(() => all.filter((a) => a.doctorId === session?.userId), [all, session?.userId]);
  const today = todayYmd();
  const todayList = mine.filter((a) => a.date === today && a.status !== "completed");
  const upcoming = mine.filter((a) => a.date > today && a.status !== "cancelled" && a.status !== "rejected" && a.status !== "rescheduled");
  const done = mine.filter((a) => a.status === "completed");
  const open = (a: { id: string; status: string }) =>
    a.status === "in-consultation" || a.status === "completed" ? (
      <Button size="sm" variant="outline" onClick={() => navigate({ to: `/doctor/consult/${a.id}` as never })}>
        {a.status === "completed" ? "View" : "Open consultation"}
      </Button>
    ) : null;
  const pendingCount = mine.filter((a) => a.status === "pending").length;
  return (
    <PageContainer>
      <PageHeader title="My appointments" subtitle="Pending requests are not confirmed consultations until reception confirms them." />
      {pendingCount > 0 && (
        <p className="rounded-lg border border-warning/40 bg-warning-soft px-3 py-2 text-sm text-warning">
          {pendingCount} request(s) are still <strong>Pending</strong> — awaiting reception confirmation.
        </p>
      )}
      <Tabs defaultValue="today">
        <TabsList>
          <TabsTrigger value="today">Today ({todayList.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="done">Completed ({done.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="today" className="mt-4"><AppointmentTable items={todayList} actions={open} empty="No appointments today." /></TabsContent>
        <TabsContent value="upcoming" className="mt-4"><AppointmentTable items={upcoming} empty="No upcoming appointments." /></TabsContent>
        <TabsContent value="done" className="mt-4"><AppointmentTable items={done} actions={open} empty="No completed consultations yet." /></TabsContent>
      </Tabs>
    </PageContainer>
  );
}

export function DoctorQueuePage() {
  const navigate = useNavigate();
  const session = useSession();
  return (
    <PageContainer>
      <PageHeader title="Waiting queue" subtitle="Call the next patient — the consultation workspace opens automatically." />
      {session && <QueueBoard doctorId={session.userId} onOpenConsult={(id) => navigate({ to: `/doctor/consult/${id}` as never })} />}
    </PageContainer>
  );
}
