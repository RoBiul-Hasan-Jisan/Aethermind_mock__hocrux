import { createFileRoute } from "@tanstack/react-router";
import { LabHome } from "@/components/hospital/role-home";

export const Route = createFileRoute("/lab/")({
  ssr: false,
  component: LabHome,
});
