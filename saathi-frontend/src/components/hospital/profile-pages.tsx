import { useState } from "react";
import { PageContainer, PageHeader, Panel } from "@/components/common/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { run, useNames } from "./appt-ui";
import { formatBDT } from "@/lib/format";
import { scheduleText, staffService } from "@/services/hospital/staff";
import { useHospital, useSession } from "@/services/hospital/store";

/** A doctor edits their own contact details, qualification and public bio. Schedule and fee stay with admin. */
export function DoctorProfilePage() {
  const session = useSession();
  return <DoctorProfileForm key={session?.userId} />;
}

function DoctorProfileForm() {
  const session = useSession();
  const n = useNames();
  const doc = useHospital((s) => s.doctors.find((d) => d.id === session?.userId));
  const [v, setV] = useState(() => ({ phone: doc?.phone ?? "", email: doc?.email ?? "", qualification: doc?.qualification ?? "", bio: doc?.bio ?? "" }));
  if (!doc) return <PageContainer><PageHeader title="Profile not found" demo={false} /></PageContainer>;
  const set = (k: keyof typeof v, val: string) => setV((p) => ({ ...p, [k]: val }));
  return (
    <PageContainer>
      <PageHeader title="My profile" subtitle={`${doc.name} · ${n.dept(doc.departmentId)}`} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Public profile" description="Patients see your qualification and bio when they browse doctors.">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5"><Label className="text-xs">Phone</Label><Input value={v.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div className="grid gap-1.5"><Label className="text-xs">Email</Label><Input value={v.email} onChange={(e) => set("email", e.target.value)} /></div>
            <div className="grid gap-1.5 sm:col-span-2"><Label className="text-xs">Qualification</Label><Input value={v.qualification} onChange={(e) => set("qualification", e.target.value)} /></div>
            <div className="grid gap-1.5 sm:col-span-2"><Label className="text-xs">Short bio</Label><Textarea rows={4} value={v.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Areas of interest, experience…" /></div>
          </div>
          <Button className="mt-4" onClick={() => run(() => staffService.updateOwnProfile(v), "Profile updated")}>Save profile</Button>
        </Panel>
        <Panel title="Set by admin" description="Ask an admin to change these.">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Visiting</dt><dd className="text-right">{scheduleText(doc)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Fee</dt><dd>{formatBDT(doc.fee)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Serials per day</dt><dd>{doc.maxSerials}</dd></div>
          </dl>
        </Panel>
      </div>
    </PageContainer>
  );
}
