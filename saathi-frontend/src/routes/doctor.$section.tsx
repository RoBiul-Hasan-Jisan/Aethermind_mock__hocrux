import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { DoctorAppointmentsPage, DoctorQueuePage } from "@/components/hospital/doctor-pages";
import { DoctorLabOrdersPage, DoctorPrescriptionsPage, FollowUpsPage, PatientRecordsPage } from "@/components/hospital/doctor-clinical-pages";
import { BillingPage } from "@/components/hospital/billing-pages";
import { DoctorProfilePage } from "@/components/hospital/profile-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";
import { ReportsPage } from "@/components/hospital/reports-pages";
import { PassportScannerPage } from "@/components/network/passport-pages";
import { ReferralManagementPage, SpecialistNetworkPage } from "@/components/network/referral-pages";
import { CareLoopBoard } from "@/components/network/careloop-pages";

export const Route = createFileRoute("/doctor/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "profile": return <DoctorProfilePage />;
    case "billing": return <BillingPage role="doctor" />;
    case "reports": return <ReportsPage role="doctor" />;
    case "notifications": return <NotificationsPage />;
    case "appointments": return <DoctorAppointmentsPage />;
    case "queue": return <DoctorQueuePage />;
    case "records": return <PatientRecordsPage />;
    case "prescriptions": return <DoctorPrescriptionsPage />;
    case "labs": return <DoctorLabOrdersPage />;
    case "followups": return <FollowUpsPage />;
    case "scanner": return <PassportScannerPage />;
    case "referrals": return <ReferralManagementPage />;
    case "network": return <SpecialistNetworkPage />;
    case "careloop": return <CareLoopBoard audience="doctor" />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/doctor" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
