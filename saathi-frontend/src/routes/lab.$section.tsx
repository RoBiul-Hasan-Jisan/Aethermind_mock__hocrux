import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { LabManagementPage } from "@/components/hospital/ops-pages";
import { DigitiserPage } from "@/components/hospital/ai-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";

export const Route = createFileRoute("/lab/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "digitiser": return <DigitiserPage labConfirm />;
    case "orders": return <LabManagementPage />;
    case "notifications": return <NotificationsPage />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/lab" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
