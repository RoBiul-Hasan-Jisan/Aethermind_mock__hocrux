import { createFileRoute, Link } from "@tanstack/react-router";
import { PageContainer, PageHeader } from "@/components/common/page";
import { FindDoctorsPage, MyAppointmentsPage } from "@/components/hospital/patient-pages";
import { PatientHistoryPage, PatientLabReportsPage, PatientPrescriptionsPage, PatientProfilePage } from "@/components/hospital/patient-portal-pages";
import { PatientBillsPage } from "@/components/hospital/billing-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";
import { CarePassportPage, PrivacyPage } from "@/components/network/passport-pages";
import { MyReferralsPage } from "@/components/network/referral-pages";
import { MyCareLoopPage } from "@/components/network/careloop-pages";
import { MedicineFinderPage } from "@/components/network/medicine-pages";

export const Route = createFileRoute("/patient/$section")({
  ssr: false,
  component: Section,
});

function Section() {
  const { section } = Route.useParams();
  switch (section) {
    case "bills": return <PatientBillsPage />;
    case "notifications": return <NotificationsPage />;
    case "doctors": return <FindDoctorsPage />;
    case "appointments": return <MyAppointmentsPage />;
    case "prescriptions": return <PatientPrescriptionsPage />;
    case "labs": return <PatientLabReportsPage />;
    case "history": return <PatientHistoryPage />;
    case "profile": return <PatientProfilePage />;
    case "passport": return <CarePassportPage />;
    case "privacy": return <PrivacyPage />;
    case "referrals": return <MyReferralsPage />;
    case "careloop": return <MyCareLoopPage />;
    case "medicines": return <MedicineFinderPage />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/patient" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}
