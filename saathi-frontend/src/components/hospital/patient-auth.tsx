import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { findPatientByPhone, selfRegisterPatient } from "@/services/hospital/accounts";
import { setSession } from "@/services/hospital/store";

/** Patients sign in with their phone number or create their own account. (Demo only: there is no password.) */
export function PatientAuthCard() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [phone, setPhone] = useState("");
  const [v, setV] = useState({ name: "", age: "30", gender: "Male", bloodGroup: "", email: "" });
  const set = (k: keyof typeof v, val: string) => setV((p) => ({ ...p, [k]: val }));
  const enter = (id: string) => { setSession({ role: "patient", userId: id }); navigate({ to: "/patient" as never }); };

  const signIn = () => {
    const p = findPatientByPhone(phone);
    if (!p) return toast.error("No patient account with that phone number. Create an account instead.");
    toast.success(`Welcome back, ${p.name}`);
    enter(p.id);
  };
  const signUp = () => {
    try {
      const p = selfRegisterPatient({ name: v.name, phone, age: Number(v.age) || 0, gender: v.gender as "Male" | "Female" | "Other", bloodGroup: v.bloodGroup, email: v.email });
      toast.success(`Account created · your patient ID is ${p.id}`);
      enter(p.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create the account");
    }
  };

  return (
    <div className="rounded-xl border bg-card/60 backdrop-blur-xl p-4 shadow-card">
      <div className="mb-3 flex gap-1 rounded-lg bg-muted p-1 text-sm">
        {(["signin", "signup"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setMode(m)}
            className={`flex-1 rounded-md px-3 py-1.5 font-medium transition-colors ${mode === m ? "bg-background shadow-sm" : "text-muted-foreground"}`}>
            {m === "signin" ? "Patient sign in" : "Create account"}
          </button>
        ))}
      </div>
      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label className="text-xs">Phone number</Label>
          <Input inputMode="tel" placeholder="+880 1XXX-XXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        {mode === "signup" && (
          <>
            <div className="grid gap-1.5"><Label className="text-xs">Full name</Label><Input value={v.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label className="text-xs">Age</Label><Input type="number" value={v.age} onChange={(e) => set("age", e.target.value)} /></div>
              <div className="grid gap-1.5"><Label className="text-xs">Gender</Label>
                <Select value={v.gender} onValueChange={(g) => set("gender", g)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{["Male", "Female", "Other"].map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5"><Label className="text-xs">Blood group</Label><Input placeholder="B+" value={v.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} /></div>
              <div className="grid gap-1.5"><Label className="text-xs">Email (optional)</Label><Input value={v.email} onChange={(e) => set("email", e.target.value)} /></div>
            </div>
          </>
        )}
        <Button onClick={mode === "signin" ? signIn : signUp}>{mode === "signin" ? "Sign in" : "Create my account"}</Button>
        {mode === "signin" && <p className="text-xs text-muted-foreground">Demo patient: <button type="button" className="font-mono underline" onClick={() => setPhone("+880 1800-000011")}>+880 1800-000011</button></p>}
      </div>
    </div>
  );
}
