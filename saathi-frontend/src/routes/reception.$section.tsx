import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { AppointmentsPage, QueuePage, RegisterPage, RequestsPage, SchedulesPage } from "@/components/hospital/reception-pages";
import { LabManagementPage, PharmacyPage } from "@/components/hospital/ops-pages";
import { CalendarPage } from "@/components/hospital/calendar-page";
import { BillingPage } from "@/components/hospital/billing-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";
import { ReportsPage } from "@/components/hospital/reports-pages";
import { CareLoopBoard } from "@/components/network/careloop-pages";

export const Route = createFileRoute("/reception/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "calendar": return <CalendarPage role="reception" />;
    case "lab": return <LabManagementPage />;
    case "pharmacy": return <PharmacyPage />;
    case "billing": return <BillingPage role="reception" />;
    case "reports": return <ReportsPage role="reception" />;
    case "notifications": return <NotificationsPage />;
    case "requests": return <RequestsPage />;
    case "appointments": return <AppointmentsPage role="reception" />;
    case "patients": return <RegisterPage />;
    case "queue": return <QueuePage />;
    case "schedules": return <SchedulesPage role="reception" />;
    case "careloop": return <CareLoopBoard audience="reception" />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/reception" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
