import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { PharmacyPage } from "@/components/hospital/ops-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";
import { MedicineAvailabilityPage, PatientRequestsPage, StockUpdatesPage } from "@/components/network/medicine-pages";

export const Route = createFileRoute("/pharmacist/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "pharmacy": return <PharmacyPage />;
    case "notifications": return <NotificationsPage />;
    case "availability": return <MedicineAvailabilityPage />;
    case "requests": return <PatientRequestsPage />;
    case "stock-updates": return <StockUpdatesPage />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/pharmacist" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
