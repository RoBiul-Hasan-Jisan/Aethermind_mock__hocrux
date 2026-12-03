import { createFileRoute } from "@tanstack/react-router";
import { DoctorHome } from "@/components/hospital/role-home";

export const Route = createFileRoute("/doctor/")({
  ssr: false,
  component: DoctorHome,
});
