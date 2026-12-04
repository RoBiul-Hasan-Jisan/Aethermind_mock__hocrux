import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Stethoscope, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { findDoctorByPhoneOrBmdc, findPatientByPhone, selfRegisterDoctor, selfRegisterPatient } from "@/services/hospital/accounts";
import { setSession, useHospital } from "@/services/hospital/store";
import { useT } from "@/lib/i18n";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

/** Patient & Doctor sign-in / registration card (in-browser demo store). */
export function PatientAuthCard() {
  const t = useT();
  const navigate = useNavigate();
  const departments = useHospital((s) => s.departments).filter((d) => d.active);
  const doctors = useHospital((s) => s.doctors).filter((d) => d.active);

  const [accountType, setAccountType] = useState<"patient" | "doctor">("patient");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [phone, setPhone] = useState("");
  const [pForm, setPForm] = useState({ name: "", age: "30", gender: "Male", bloodGroup: "B+", email: "" });
  const [dForm, setDForm] = useState({
    name: "",
    bmdcNumber: "",
    departmentId: departments[0]?.id ?? "dept-1",
    qualification: "MBBS, FCPS",
    email: "",
  });

  const setP = (k: keyof typeof pForm, val: string) => setPForm((p) => ({ ...p, [k]: val }));
  const setD = (k: keyof typeof dForm, val: string) => setDForm((d) => ({ ...d, [k]: val }));

  const enterPatient = (id: string) => {
    setSession({ role: "patient", userId: id });
    navigate({ to: "/patient" as never });
  };
  const enterDoctor = (id: string) => {
    setSession({ role: "doctor", userId: id });
    navigate({ to: "/doctor" as never });
  };

  const signInPatient = () => {
    const p = findPatientByPhone(phone);
    if (!p) {
      toast.error(t("No patient account with that phone number. Create an account instead."));
      return;
    }
    toast.success(`${t("Welcome back")}, ${p.name}`);
    enterPatient(p.id);
  };

  const signUpPatient = () => {
    if (!pForm.bloodGroup.trim()) {
      toast.error(t("Please select a blood group."));
      return;
    }
    if (!Number(pForm.age) || Number(pForm.age) <= 0) {
      toast.error(t("Please enter a valid age."));
      return;
    }
    try {
      const p = selfRegisterPatient({
        name: pForm.name,
        phone,
        age: Number(pForm.age),
        gender: pForm.gender as "Male" | "Female" | "Other",
        bloodGroup: pForm.bloodGroup,
        email: pForm.email,
      });
      toast.success(`${t("Account created")} · ${t("your patient ID is")} ${p.id}`);
      enterPatient(p.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("Could not create the account"));
    }
  };

  const signInDoctor = () => {
    const d = findDoctorByPhoneOrBmdc(phone);
    if (!d) {
      toast.error(t("No doctor account found for this phone or BMDC number."));
      return;
    }
    toast.success(`${t("Welcome back")}, ${d.name}`);
    enterDoctor(d.id);
  };

  const signUpDoctor = () => {
    try {
      const d = selfRegisterDoctor({
        name: dForm.name,
        phone,
        bmdcNumber: dForm.bmdcNumber,
        departmentId: dForm.departmentId,
        qualification: dForm.qualification,
        email: dForm.email,
      });
      toast.success(`${t("Doctor account created")} · ${d.bmdcNumber}`);
      enterDoctor(d.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("Could not create the account"));
    }
  };

  const demoDoctorPhone = doctors[0]?.phone ?? "+880 1711-000001";

  return (
    <div className="space-y-4">
      {/* Patient vs Doctor switch */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setAccountType("patient")}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
            accountType === "patient"
              ? "border-primary bg-teal-soft text-teal-soft-foreground shadow-sm"
              : "border-border bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          <UserRound className="size-4" aria-hidden />
          {t("Patient")}
        </button>
        <button
          type="button"
          onClick={() => setAccountType("doctor")}
          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all ${
            accountType === "doctor"
              ? "border-primary bg-teal-soft text-teal-soft-foreground shadow-sm"
              : "border-border bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          <Stethoscope className="size-4" aria-hidden />
          {t("Doctor")}
        </button>
      </div>

      {/* Sign in vs Create account */}
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <div className="mb-4 flex gap-1 rounded-xl border border-border bg-background p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                mode === m ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "signin" ? t("Sign in") : t("Create account")}
            </button>
          ))}
        </div>

        <div className="grid gap-3">
          {accountType === "patient" ? (
            <>
              {mode === "signup" && (
                <div className="grid gap-1.5">
                  <Label className="text-xs">{t("Full name")}</Label>
                  <Input placeholder="e.g. Rahim Uddin" value={pForm.name} onChange={(e) => setP("name", e.target.value)} />
                </div>
              )}

              <div className="grid gap-1.5">
                <Label className="text-xs">{t("Phone number")}</Label>
                <Input inputMode="tel" placeholder="+880 1XXX-XXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              {mode === "signin" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="grid gap-1.5">
                    <Label className="text-xs">{t("Full name")}</Label>
                    <Input placeholder={t("Optional for demo")} value={pForm.name} onChange={(e) => setP("name", e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Age")}</Label>
                      <Input type="number" min={1} max={120} value={pForm.age} onChange={(e) => setP("age", e.target.value)} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Blood group")}</Label>
                      <Select value={pForm.bloodGroup} onValueChange={(bg) => setP("bloodGroup", bg)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {BLOOD_GROUPS.map((bg) => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {mode === "signup" && (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Age")}</Label>
                      <Input type="number" min={1} max={120} value={pForm.age} onChange={(e) => setP("age", e.target.value)} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Blood group")}</Label>
                      <Select value={pForm.bloodGroup} onValueChange={(bg) => setP("bloodGroup", bg)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {BLOOD_GROUPS.map((bg) => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Gender")}</Label>
                      <Select value={pForm.gender} onValueChange={(g) => setP("gender", g)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["Male", "Female", "Other"].map((g) => <SelectItem key={g} value={g}>{t(g)}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs">{t("Email (optional)")}</Label>
                    <Input type="email" placeholder="patient@example.com" value={pForm.email} onChange={(e) => setP("email", e.target.value)} />
                  </div>
                </>
              )}

              <Button className="mt-1 h-10 font-semibold" onClick={mode === "signin" ? signInPatient : signUpPatient}>
                {mode === "signin" ? t("Sign in as Patient") : t("Create patient Care Passport")}
              </Button>

              {mode === "signin" && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{t("Demo patient:")}</span>
                  <button
                    type="button"
                    className="rounded-md border border-border bg-background px-2 py-0.5 font-mono font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-teal-soft"
                    onClick={() => {
                      setPhone("+880 1800-000011");
                      setPForm((prev) => ({ ...prev, name: "Demo Patient", age: "32", bloodGroup: "B+" }));
                    }}
                  >
                    +880 1800-000011
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              {mode === "signup" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label className="text-xs">{t("Doctor full name")}</Label>
                    <Input placeholder="Dr. Nusrat Jahan" value={dForm.name} onChange={(e) => setD("name", e.target.value)} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs">{t("BMDC Reg. No.")}</Label>
                    <Input className="font-mono uppercase" placeholder="A-48291" value={dForm.bmdcNumber} onChange={(e) => setD("bmdcNumber", e.target.value)} />
                  </div>
                </div>
              )}

              <div className="grid gap-1.5">
                <Label className="text-xs">{mode === "signin" ? t("Phone or BMDC Reg. No.") : t("Phone number")}</Label>
                <Input
                  inputMode={mode === "signin" ? "text" : "tel"}
                  placeholder={mode === "signin" ? "+880 1711-000001 or A-48291" : "+880 1XXX-XXXXXX"}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {mode === "signup" && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Specialty / Department")}</Label>
                      <Select value={dForm.departmentId} onValueChange={(v) => setD("departmentId", v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {departments.map((dept) => <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-1.5">
                      <Label className="text-xs">{t("Qualification")}</Label>
                      <Input placeholder="MBBS, FCPS" value={dForm.qualification} onChange={(e) => setD("qualification", e.target.value)} />
                    </div>
                  </div>
                  <div className="grid gap-1.5">
                    <Label className="text-xs">{t("Email (optional)")}</Label>
                    <Input type="email" placeholder="doctor@clinic.org" value={dForm.email} onChange={(e) => setD("email", e.target.value)} />
                  </div>
                </>
              )}

              <Button className="mt-1 h-10 font-semibold" onClick={mode === "signin" ? signInDoctor : signUpDoctor}>
                {mode === "signin" ? t("Sign in as Doctor") : t("Register with BMDC")}
              </Button>

              {mode === "signin" && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>{t("Demo doctor:")}</span>
                  <button
                    type="button"
                    className="rounded-md border border-border bg-background px-2 py-0.5 font-mono font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-teal-soft"
                    onClick={() => setPhone(demoDoctorPhone)}
                  >
                    {demoDoctorPhone}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
