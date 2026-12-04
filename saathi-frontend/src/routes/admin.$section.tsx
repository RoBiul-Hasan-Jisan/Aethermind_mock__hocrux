import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import { PageContainer, PageHeader } from "@/components/common/page";
import { ActiveBadge } from "@/components/common/badges";
import { EntityManager, type FieldDef } from "@/components/hospital/entity-manager";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatBDT, formatTime12 } from "@/lib/format";
import { ClinicalRecordsPage } from "@/components/hospital/doctor-clinical-pages";
import { AppointmentsPage, SchedulesPage } from "@/components/hospital/reception-pages";
import { CalendarPage } from "@/components/hospital/calendar-page";
import { PERMISSIONS, type Permission } from "@/services/hospital/permissions";
import { staffService } from "@/services/hospital/staff";
import { crud, useHospital } from "@/services/hospital/store";
import type { HDoctor, HPatient, Receptionist, Department, Medicine, LabTest, StaffUser } from "@/types/hospital";
import { LabManagementPage, PharmacyPage } from "@/components/hospital/ops-pages";
import { BillingPage } from "@/components/hospital/billing-pages";
import { NotificationsPage } from "@/components/hospital/notification-ui";
import { ReportsPage, SettingsPage } from "@/components/hospital/reports-pages";
import { ClinicNetworkPage, ReferralAnalyticsPage } from "@/components/network/referral-pages";
import { CareLoopBoard } from "@/components/network/careloop-pages";
import { MedicineNetworkPage } from "@/components/network/medicine-pages";
import { ImpactDashboardPage, PricingPage } from "@/components/network/impact-pages";

export const Route = createFileRoute("/admin/$section")({
  ssr: false,
  component: AdminSection,
});

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const activeCol = <T extends { active: boolean }>() => ({ header: "Status", cell: (r: T) => <ActiveBadge active={r.active} /> });

function AdminSection() {
  const { section } = Route.useParams();
  switch (section) {
    case "lab": return <LabManagementPage />;
    case "pharmacy": return <PharmacyPage />;
    case "billing": return <BillingPage role="admin" />;
    case "reports": return <ReportsPage role="admin" />;
    case "notifications": return <NotificationsPage />;
    case "settings": return <SettingsPage />;
    case "appointments": return <AppointmentsPage role="admin" />;
    case "schedules": return <SchedulesPage role="admin" />;
    case "clinical": return <ClinicalRecordsPage />;
    case "calendar": return <CalendarPage role="admin" />;
    case "doctors": return <DoctorsAdmin />;
    case "lab-staff": return <StaffAdmin collection="labTechs" title="Lab Technicians" singular="Technician" />;
    case "pharmacists": return <StaffAdmin collection="pharmacists" title="Pharmacists" singular="Pharmacist" />;
    case "patients": return <PatientsAdmin />;
    case "receptionists": return <ReceptionistsAdmin />;
    case "departments": return <DepartmentsAdmin />;
    case "medicines": return <MedicinesAdmin />;
    case "lab-tests": return <LabTestsAdmin />;
    case "activity": return <ActivityLog />;
    case "network": return <ClinicNetworkPage />;
    case "referral-analytics": return <ReferralAnalyticsPage />;
    case "careloop": return <CareLoopBoard audience="admin" />;
    case "medicine-network": return <MedicineNetworkPage />;
    case "impact": return <ImpactDashboardPage />;
    case "pricing": return <PricingPage />;
    default:
      return (
        <PageContainer>
          <PageHeader title="Not found" demo={false} />
          <Link to={"/admin" as never} className="text-sm text-teal underline">Back to dashboard</Link>
        </PageContainer>
      );
  }
}

function DoctorsAdmin() {
  const rows = useHospital((s) => s.doctors);
  const departments = useHospital((s) => s.departments);
  const depName = (id: string) => departments.find((d) => d.id === id)?.name ?? "—";
  const fields: FieldDef[] = [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "departmentId", label: "Department", type: "select", required: true, options: departments.map((d) => ({ value: d.id, label: d.name })) },
    { name: "qualification", label: "Qualification", type: "text" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "email", label: "Email", type: "text" },
    { name: "fee", label: "Consultation fee (BDT)", type: "number" },
    { name: "workingDays", label: "Working days", type: "days" },
    { name: "startTime", label: "Visiting from", type: "time" },
    { name: "endTime", label: "Visiting until", type: "time" },
    { name: "maxSerials", label: "Max serials per day", type: "number" },
  ];
  return (
    <EntityManager<HDoctor>
      title="Doctors" singular="Doctor" subtitle="Profiles, visiting days/hours and serial limits. Changing the schedule notifies patients who already booked."
      rows={rows} searchText={(r) => `${r.name} ${depName(r.departmentId)} ${r.email}`}
      defaults={{ fee: 500, workingDays: [1, 2, 3, 4], startTime: "16:00", endTime: "20:00", maxSerials: 15 }}
      columns={[
        { header: "Doctor", cell: (r) => <div><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.qualification}</div></div> },
        { header: "Department", cell: (r) => depName(r.departmentId) },
        { header: "Schedule", cell: (r) => <span className="text-xs">{r.workingDays.map((d) => DAY[d]).join(", ")}<br />{formatTime12(r.startTime)} – {formatTime12(r.endTime)}</span> },
        { header: "Fee", cell: (r) => formatBDT(r.fee) },
        { header: "Serials/day", cell: (r) => r.maxSerials },
        activeCol<HDoctor>(),
      ]}
      fields={fields}
      onCreate={(v) => crud.create("doctors", "Doctor", v, String(v["name"]))}
      onUpdate={(id, v) => staffService.updateDoctor(id, v as Partial<HDoctor>)}
      onToggle={(r) => staffService.setDoctorActive(r.id, !r.active)}
    />
  );
}

function PatientsAdmin() {
  const rows = useHospital((s) => s.patients);
  const fields: FieldDef[] = [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "phone", label: "Phone", type: "text", required: true },
    { name: "age", label: "Age", type: "number" },
    { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"].map((g) => ({ value: g, label: g })) },
    { name: "bloodGroup", label: "Blood group", type: "text" },
    { name: "email", label: "Email", type: "text" },
    { name: "address", label: "Address", type: "text" },
    { name: "allergies", label: "Allergies", type: "textarea" },
    { name: "currentMedications", label: "Current medications", type: "textarea" },
  ];
  return (
    <EntityManager<HPatient>
      title="Patients" singular="Patient" subtitle="Patient records. Records are archived, never permanently deleted."
      rows={rows} searchText={(r) => `${r.id} ${r.name} ${r.phone}`}
      defaults={{ gender: "Male", age: 30, registeredAt: new Date().toISOString() }}
      columns={[
        { header: "ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
        { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Age / Sex", cell: (r) => `${r.age} · ${r.gender}` },
        { header: "Phone", cell: (r) => r.phone },
        { header: "Allergies", cell: (r) => r.allergies || "—" },
        activeCol<HPatient>(),
      ]}
      fields={fields}
      onCreate={(v) => crud.create("patients", "Patient", { ...v, registeredAt: new Date().toISOString() }, String(v["name"]))}
      onUpdate={(id, v) => crud.update("patients", "Patient", id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive("patients", "Patient", r.id, !r.active, r.name)}
    />
  );
}

/** Older saved data may lack the newer switches; they default to ON (billing defaults to OFF). */
const withPermissions = (r: Receptionist): Receptionist => ({
  ...r, ...Object.fromEntries(PERMISSIONS.map((p) => [p.key, r[p.key] ?? p.key !== "canManageBilling"])),
});

function ReceptionistsAdmin() {
  const rows = useHospital((s) => s.receptionists);
  const resolved = useMemo(() => rows.map(withPermissions), [rows]);
  return (
    <EntityManager<Receptionist>
      title="Receptionists" singular="Receptionist" subtitle="Accounts and per-feature permissions. Switch features off to restrict a receptionist."
      rows={resolved} searchText={(r) => `${r.name} ${r.email}`}
      defaults={{ canManageBilling: false, canUploadLabReports: true, canManagePharmacy: true, canRegisterPatients: true, canManageAppointments: true }}
      columns={[
        { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Phone", cell: (r) => r.phone },
        { header: "Permissions", cell: (r) => {
          const on = PERMISSIONS.filter((p) => r[p.key as Permission]);
          return <span className="text-xs" title={on.map((p) => p.label).join("\n")}>{on.length} of {PERMISSIONS.length} on{PERMISSIONS.filter((p) => !r[p.key as Permission]).length > 0 && <span className="text-muted-foreground"> · off: {PERMISSIONS.filter((p) => !r[p.key as Permission]).map((p) => p.label.split(" ")[0]).join(", ")}</span>}</span>;
        } },
        activeCol<Receptionist>(),
      ]}
      fields={[
        { name: "name", label: "Full name", type: "text", required: true },
        { name: "phone", label: "Phone", type: "text" },
        { name: "email", label: "Email", type: "text" },
        ...PERMISSIONS.map((p) => ({ name: p.key, label: p.label, type: "switch" as const })),
      ]}
      onCreate={(v) => crud.create("receptionists", "Receptionist", v, String(v["name"]))}
      onUpdate={(id, v) => crud.update("receptionists", "Receptionist", id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive("receptionists", "Receptionist", r.id, !r.active, r.name)}
    />
  );
}

/** Lab technicians and pharmacists. */
function StaffAdmin({ collection, title, singular }: { collection: "labTechs" | "pharmacists"; title: string; singular: string }) {
  const rows = useHospital((s) => s[collection]);
  return (
    <EntityManager<StaffUser>
      title={title} singular={singular} subtitle={collection === "labTechs" ? "Staff who move lab orders through sampling, processing and report upload." : "Staff who dispense prescriptions and manage medicine stock."}
      rows={rows} searchText={(r) => `${r.name} ${r.email}`} defaults={{}}
      columns={[
        { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Phone", cell: (r) => r.phone },
        { header: "Email", cell: (r) => r.email },
        activeCol<StaffUser>(),
      ]}
      fields={[
        { name: "name", label: "Full name", type: "text", required: true },
        { name: "phone", label: "Phone", type: "text" },
        { name: "email", label: "Email", type: "text" },
      ]}
      onCreate={(v) => crud.create(collection, singular, v, String(v["name"]))}
      onUpdate={(id, v) => crud.update(collection, singular, id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive(collection, singular, r.id, !r.active, r.name)}
    />
  );
}

function DepartmentsAdmin() {
  const rows = useHospital((s) => s.departments);
  return (
    <EntityManager<Department>
      title="Departments" singular="Department" subtitle="Medicine, Cardiology, Neurology, Dermatology, Orthopedics…"
      rows={rows} searchText={(r) => r.name} defaults={{}}
      columns={[
        { header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Description", cell: (r) => r.description },
        activeCol<Department>(),
      ]}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "description", label: "Description", type: "textarea" },
      ]}
      onCreate={(v) => crud.create("departments", "Department", v, String(v["name"]))}
      onUpdate={(id, v) => crud.update("departments", "Department", id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive("departments", "Department", r.id, !r.active, r.name)}
    />
  );
}

function MedicinesAdmin() {
  const rows = useHospital((s) => s.medicines);
  return (
    <EntityManager<Medicine>
      title="Medicines" singular="Medicine" subtitle="Demo medicine catalogue and stock. Names are demo data only."
      rows={rows} searchText={(r) => r.name} defaults={{ stock: 50, lowStockAt: 10, form: "Tablet", price: 5 }}
      columns={[
        { header: "Medicine", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Strength", cell: (r) => r.strength },
        { header: "Form", cell: (r) => r.form },
        { header: "Price", cell: (r) => formatBDT(r.price ?? 0) },
        { header: "Stock", cell: (r) => <span className={r.stock <= r.lowStockAt ? "font-medium text-danger" : ""}>{r.stock}{r.stock <= r.lowStockAt && " · low"}</span> },
        activeCol<Medicine>(),
      ]}
      fields={[
        { name: "name", label: "Name", type: "text", required: true },
        { name: "strength", label: "Strength", type: "text", placeholder: "500 mg" },
        { name: "form", label: "Form", type: "text", placeholder: "Tablet" },
        { name: "price", label: "Price per unit (BDT)", type: "number" },
        { name: "stock", label: "Stock", type: "number" },
        { name: "lowStockAt", label: "Low-stock alert at", type: "number" },
      ]}
      onCreate={(v) => crud.create("medicines", "Medicine", v, String(v["name"]))}
      onUpdate={(id, v) => crud.update("medicines", "Medicine", id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive("medicines", "Medicine", r.id, !r.active, r.name)}
    />
  );
}

function LabTestsAdmin() {
  const rows = useHospital((s) => s.labTests);
  const cats = ["Blood", "Urine", "X-ray", "ECG", "Ultrasound", "CT", "MRI", "Other"];
  return (
    <EntityManager<LabTest>
      title="Lab Tests" singular="Test" subtitle="Available diagnostic tests and prices."
      rows={rows} searchText={(r) => `${r.name} ${r.category}`} defaults={{ category: "Blood", price: 500 }}
      columns={[
        { header: "Test", cell: (r) => <span className="font-medium">{r.name}</span> },
        { header: "Category", cell: (r) => r.category },
        { header: "Price", cell: (r) => formatBDT(r.price) },
        activeCol<LabTest>(),
      ]}
      fields={[
        { name: "name", label: "Test name", type: "text", required: true },
        { name: "category", label: "Category", type: "select", options: cats.map((c) => ({ value: c, label: c })) },
        { name: "price", label: "Price (BDT)", type: "number" },
      ]}
      onCreate={(v) => crud.create("labTests", "Lab test", v, String(v["name"]))}
      onUpdate={(id, v) => crud.update("labTests", "Lab test", id, v, String(v["name"]))}
      onToggle={(r) => crud.setActive("labTests", "Lab test", r.id, !r.active, r.name)}
    />
  );
}

function ActivityLog() {
  const log = useHospital((s) => s.activity);
  const rows = useMemo(() => log.slice(0, 200), [log]);
  return (
    <PageContainer>
      <PageHeader title="Activity Log" subtitle="Who created, changed, confirmed or cancelled a record." />
      <div className="overflow-x-auto rounded-xl border bg-card/60 backdrop-blur-xl shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>Action</TableHead><TableHead>Record</TableHead><TableHead>Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">No activity yet — create or edit a record to see it here.</TableCell></TableRow>
            )}
            {rows.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="text-xs whitespace-nowrap">{format(new Date(e.at), "dd MMM, h:mm a")}</TableCell>
                <TableCell>{e.actor}</TableCell>
                <TableCell className="capitalize">{e.action}</TableCell>
                <TableCell>{e.entity} <span className="font-mono text-xs text-muted-foreground">{e.entityId}</span></TableCell>
                <TableCell>{e.detail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </PageContainer>
  );
}
