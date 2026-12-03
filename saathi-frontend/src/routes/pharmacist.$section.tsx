import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { PharmacyPage } from "@/components/hospital/ops-pages";
import { StockForecastPage } from "@/components/hospital/ai-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";

export const Route = createFileRoute("/pharmacist/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "forecast": return <StockForecastPage />;
    case "pharmacy": return <PharmacyPage />;
    case "notifications": return <NotificationsPage />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/pharmacist" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
