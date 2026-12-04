import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { roleHome } from "@/lib/hospital-nav";
import { getSession, hydrateHospital, whenHydrated } from "@/services/hospital/store";

export const Route = createFileRoute("/")({
  ssr: false,
  component: Home,
});

/** The app starts at the hospital: signed-in users go to their dashboard, everyone else to the login page. */
function Home() {
  const navigate = useNavigate();
  useEffect(() => {
    hydrateHospital();
    void whenHydrated().then(() => {
      const s = getSession();
      navigate({ to: (s ? roleHome(s.role) : "/login") as never, replace: true });
    });
  }, [navigate]);
  return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading…</div>;
}
