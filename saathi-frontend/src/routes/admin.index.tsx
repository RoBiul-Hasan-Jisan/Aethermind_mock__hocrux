import { createFileRoute } from "@tanstack/react-router";
import { AdminHome } from "@/components/hospital/role-home";

export const Route = createFileRoute("/admin/")({
  ssr: false,
  component: AdminHome,
});
