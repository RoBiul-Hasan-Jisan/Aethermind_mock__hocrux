import {
  Activity, Bell, Handshake, QrCode, ScanLine, ShieldCheck, Network, Route, BarChart3, Tag, Building2, CalendarCheck, CalendarClock, CalendarDays, CalendarRange, Microscope, ClipboardList, FlaskConical, History, Inbox, LayoutDashboard, ListOrdered, Pill, Receipt, Search, Settings, Stethoscope, TestTube, TrendingUp, UserCircle, UserCog, UserPlus, Users,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/services/hospital/permissions";
import type { Role } from "@/types/hospital";

export interface HNavItem {
  title: string;
  /** plain string path; Links cast it because routes are generated */
  to: string;
  icon: LucideIcon;
  /** reception only: hide the item when this permission is switched off */
  perm?: Permission;
  /** items with a group are listed under that heading in the sidebar */
  group?: string;
}

export const ROLES: { role: Role; label: string; blurb: string }[] = [
  { role: "admin", label: "Admin", blurb: "Full system control, CRUD and activity log" },
  { role: "reception", label: "Receptionist", blurb: "Registration, bookings, check-in and queue" },
  { role: "doctor", label: "Doctor", blurb: "Consultations, prescriptions and lab orders" },
  { role: "patient", label: "Patient", blurb: "Book serials and view your health records" },
  { role: "lab", label: "Lab Technician", blurb: "Process lab orders and upload reports" },
  { role: "pharmacist", label: "Pharmacist", blurb: "Dispense prescriptions and manage stock" },
];

/** Each later step appends items here as its screens are built. */
export const hospitalNav: Record<Role, HNavItem[]> = {
  admin: [
    { title: "Dashboard", to: "/admin", icon: LayoutDashboard },
    { title: "Appointments", to: "/admin/appointments", icon: CalendarDays },
    { title: "Calendar", to: "/admin/calendar", icon: CalendarRange },
    { title: "Schedules", to: "/admin/schedules", icon: CalendarClock },
    { title: "Doctors", to: "/admin/doctors", icon: Stethoscope },
    { title: "Patients", to: "/admin/patients", icon: Users },
    { title: "Receptionists", to: "/admin/receptionists", icon: UserCog },
    { title: "Lab Technicians", to: "/admin/lab-staff", icon: Microscope },
    { title: "Pharmacists", to: "/admin/pharmacists", icon: Pill },
    { title: "Departments", to: "/admin/departments", icon: Building2 },
    { title: "Medicines", to: "/admin/medicines", icon: Pill },
    { title: "Lab Tests", to: "/admin/lab-tests", icon: FlaskConical },
    { title: "Laboratory", to: "/admin/lab", icon: TestTube },
    { title: "Pharmacy", to: "/admin/pharmacy", icon: Pill },
    { title: "Billing", to: "/admin/billing", icon: Receipt },
    { title: "Reports", to: "/admin/reports", icon: TrendingUp },
    { title: "Clinic Network", to: "/admin/network", icon: Network, group: "Care network" },
    { title: "Referral Analytics", to: "/admin/referral-analytics", icon: Handshake, group: "Care network" },
    { title: "CareLoop Management", to: "/admin/careloop", icon: Route, group: "Care network" },
    { title: "Medicine Network", to: "/admin/medicine-network", icon: Pill, group: "Care network" },
    { title: "Healthcare Impact", to: "/admin/impact", icon: BarChart3, group: "Care network" },
    { title: "Plans & Pricing", to: "/admin/pricing", icon: Tag, group: "Care network" },
    { title: "Notifications", to: "/admin/notifications", icon: Bell },
    { title: "Clinical Records", to: "/admin/clinical", icon: ClipboardList },
    { title: "Activity Log", to: "/admin/activity", icon: Activity },
    { title: "Settings", to: "/admin/settings", icon: Settings },
  ],
  reception: [
    { title: "Dashboard", to: "/reception", icon: LayoutDashboard },
    { title: "Appointment Requests", to: "/reception/requests", icon: Inbox },
    { title: "Appointments", to: "/reception/appointments", icon: CalendarDays },
    { title: "Calendar", to: "/reception/calendar", icon: CalendarRange },
    { title: "Patient Registration", to: "/reception/patients", icon: UserPlus },
    { title: "OPD Queue & Check-in", to: "/reception/queue", icon: ListOrdered },
    { title: "Doctor Schedules", to: "/reception/schedules", icon: CalendarClock },
    { title: "Laboratory", to: "/reception/lab", icon: TestTube, perm: "canUploadLabReports" },
    { title: "Pharmacy", to: "/reception/pharmacy", icon: Pill, perm: "canManagePharmacy" },
    { title: "Billing", to: "/reception/billing", icon: Receipt },
    { title: "Reports", to: "/reception/reports", icon: TrendingUp },
    { title: "CareLoop", to: "/reception/careloop", icon: Route, group: "Care network" },
    { title: "Notifications", to: "/reception/notifications", icon: Bell },
  ],
  doctor: [
    { title: "Dashboard", to: "/doctor", icon: LayoutDashboard },
    { title: "My Appointments", to: "/doctor/appointments", icon: CalendarDays },
    { title: "Waiting Queue", to: "/doctor/queue", icon: ListOrdered },
    { title: "Patient Medical History", to: "/doctor/records", icon: Users },
    { title: "Prescriptions", to: "/doctor/prescriptions", icon: Pill },
    { title: "Lab Orders", to: "/doctor/labs", icon: FlaskConical },
    { title: "Follow-up Management", to: "/doctor/followups", icon: CalendarCheck },
    { title: "My Profile", to: "/doctor/profile", icon: UserCircle },
    { title: "Billing", to: "/doctor/billing", icon: Receipt },
    { title: "My Statistics", to: "/doctor/reports", icon: TrendingUp },
    { title: "Care Passport Scanner", to: "/doctor/scanner", icon: ScanLine, group: "Care network" },
    { title: "Referral Management", to: "/doctor/referrals", icon: Handshake, group: "Care network" },
    { title: "Specialist Network", to: "/doctor/network", icon: Network, group: "Care network" },
    { title: "CareLoop", to: "/doctor/careloop", icon: Route, group: "Care network" },
    { title: "Notifications", to: "/doctor/notifications", icon: Bell },
  ],
  patient: [
    { title: "Dashboard", to: "/patient", icon: LayoutDashboard },
    { title: "Find Doctors", to: "/patient/doctors", icon: Search },
    { title: "My Appointments", to: "/patient/appointments", icon: CalendarDays },
    { title: "Prescriptions", to: "/patient/prescriptions", icon: Pill },
    { title: "Lab Reports", to: "/patient/labs", icon: FlaskConical },
    { title: "Medical History", to: "/patient/history", icon: History },
    { title: "Bills", to: "/patient/bills", icon: Receipt },
    { title: "My Care Passport", to: "/patient/passport", icon: QrCode, group: "Care network" },
    { title: "My Referrals", to: "/patient/referrals", icon: Handshake, group: "Care network" },
    { title: "My CareLoop", to: "/patient/careloop", icon: Route, group: "Care network" },
    { title: "Medicine Finder", to: "/patient/medicines", icon: Pill, group: "Care network" },
    { title: "Privacy & Permissions", to: "/patient/privacy", icon: ShieldCheck, group: "Care network" },
    { title: "Notifications", to: "/patient/notifications", icon: Bell },
    { title: "Profile", to: "/patient/profile", icon: UserCircle },
  ],
  lab: [
    { title: "Dashboard", to: "/lab", icon: LayoutDashboard },
    { title: "Lab Orders", to: "/lab/orders", icon: TestTube },
    { title: "Notifications", to: "/lab/notifications", icon: Bell },
  ],
  pharmacist: [
    { title: "Dashboard", to: "/pharmacist", icon: LayoutDashboard },
    { title: "Medicine Inventory", to: "/pharmacist/pharmacy", icon: Pill },
    { title: "Medicine Availability", to: "/pharmacist/availability", icon: Pill, group: "Care network" },
    { title: "Patient Requests", to: "/pharmacist/requests", icon: Inbox, group: "Care network" },
    { title: "Stock Updates", to: "/pharmacist/stock-updates", icon: ClipboardList, group: "Care network" },
    { title: "Notifications", to: "/pharmacist/notifications", icon: Bell },
  ],
};

export const roleHome = (r: Role) => `/${r}`;
