import { createFileRoute } from "@tanstack/react-router";
import { PatientRecordPage } from "@/components/hospital/doctor-clinical-pages";

export const Route = createFileRoute("/doctor/patient/$id")({
  ssr: false,
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <PatientRecordPage patientId={id} />;
}
