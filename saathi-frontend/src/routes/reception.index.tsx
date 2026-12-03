import { createFileRoute } from "@tanstack/react-router";
import { ReceptionHome } from "@/components/hospital/role-home";

export const Route = createFileRoute("/reception/")({
  ssr: false,
  component: ReceptionHome,
});
