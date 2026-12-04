import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without rendering them (no loaders or network needed).
describe("Hospital routing", () => {
  it.each([
    "/", "/login",
    "/admin", "/admin/doctors", "/admin/calendar", "/admin/billing", "/admin/lab-staff", "/admin/pharmacists",
    "/reception", "/reception/requests", "/reception/queue", "/reception/calendar",
    "/doctor", "/doctor/queue", "/doctor/profile", "/doctor/consult/APT-2026-001", "/doctor/patient/PT-1001",
    "/patient", "/patient/doctors", "/patient/prescriptions", "/patient/bills",
    "/lab", "/lab/orders", "/pharmacist", "/pharmacist/pharmacy",
    "/patient/passport", "/patient/referrals", "/patient/careloop", "/patient/medicines", "/patient/privacy",
    "/doctor/scanner", "/doctor/referrals", "/doctor/network", "/doctor/careloop",
    "/admin/network", "/admin/referral-analytics", "/admin/careloop", "/admin/medicine-network", "/admin/impact", "/admin/pricing",
    "/reception/careloop", "/pharmacist/availability", "/pharmacist/requests", "/pharmacist/stock-updates",
  ])("matches a page at %s", (pathname) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(pathname).at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
