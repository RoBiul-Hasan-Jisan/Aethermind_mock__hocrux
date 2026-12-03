import { createFileRoute } from "@tanstack/react-router";
import { PatientDashboard } from "@/components/hospital/patient-portal-pages";

export const Route = createFileRoute("/patient/")({
  ssr: false,
  component: PatientDashboard,
});
