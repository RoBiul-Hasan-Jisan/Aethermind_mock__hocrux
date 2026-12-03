import { createFileRoute } from "@tanstack/react-router";
import { PharmacistHome } from "@/components/hospital/role-home";

export const Route = createFileRoute("/pharmacist/")({
  ssr: false,
  component: PharmacistHome,
});
