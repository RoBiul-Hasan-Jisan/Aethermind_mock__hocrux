import { createFileRoute } from "@tanstack/react-router";
import { ConsultationPage } from "@/components/hospital/consultation-page";

export const Route = createFileRoute("/doctor/consult/$id")({
  ssr: false,
  component: Page,
});

function Page() {
  const { id } = Route.useParams();
  return <ConsultationPage key={id} appointmentId={id} />;
}
