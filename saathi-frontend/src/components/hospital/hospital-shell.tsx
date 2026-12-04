import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, LogOut, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { toast } from "sonner";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NotificationBell } from "@/components/hospital/notification-ui";
import { SaathiLogo } from "@/components/brand/logo";
import { LangToggle } from "@/components/hospital/lang-toggle";
import { AccessibilityToggle } from "@/components/network/access";
import { DemoGuideButton } from "@/components/network/demo-guide";
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import { useT } from "@/lib/i18n";
import { ROLES, hospitalNav, roleHome } from "@/lib/hospital-nav";
import { receptionistCan } from "@/services/hospital/permissions";
import { runReminders } from "@/services/hospital/reminders";
import {
  defaultUserFor, hydrateHospital, resetHospitalData, setSession, useBooting, useHospital, useSession,
} from "@/services/hospital/store";
import type { Role } from "@/types/hospital";

type DashboardTheme = "dark" | "light";
const DASHBOARD_THEME_KEY = "saathi.dashboard-theme";

export const isHospitalPath = (p: string) => /^\/(admin|reception|doctor|patient|lab|pharmacist)(\/|$)/.test(p);

function NavList({ role }: { role: Role }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname }).replace(/\/$/, "") || "/";
  const { setOpenMobile } = useSidebar();
  const t = useT();
  const session = useSession();
  const receptionists = useHospital((s) => s.receptionists);
  const me = receptionists.find((r) => r.id === session?.userId);
  const items = hospitalNav[role].filter((i) => !i.perm || role !== "reception" || receptionistCan(me, i.perm));
  const renderItems = (list: typeof items) => (
    <SidebarMenu className="gap-0.5">
      {list.map((item) => {
        const active = item.to === roleHome(role) ? pathname === item.to : pathname.startsWith(item.to);
        return (
          <SidebarMenuItem key={item.to}>
            <SidebarMenuButton asChild isActive={active} tooltip={t(item.title)} className="h-9 rounded-lg text-[13px] font-medium transition-colors data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-white">
              <Link to={item.to as never} onClick={() => setOpenMobile(false)}>
                <item.icon className="size-4" />
                <span>{t(item.title)}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
  const plain = items.filter((i) => !i.group);
  const groups = [...new Set(items.filter((i) => i.group).map((i) => i.group as string))];
  return (
    <>
      {renderItems(plain)}
      {groups.map((g) => (
        <div key={g} className="mt-4">
          <div className="px-2 pb-1 text-xs font-bold text-sun group-data-[collapsible=icon]:hidden">{t(g)}</div>
          {renderItems(items.filter((i) => i.group === g))}
        </div>
      ))}
    </>
  );
}

function RoleSwitcher({ role, userId }: { role: Role; userId: string }) {
  const t = useT();
  const navigate = useNavigate();
  const doctors = useHospital((s) => s.doctors);
  const patients = useHospital((s) => s.patients);
  const receptionists = useHospital((s) => s.receptionists);
  const labTechs = useHospital((s) => s.labTechs);
  const pharmacists = useHospital((s) => s.pharmacists);

  const users: { id: string; name: string }[] =
    role === "doctor" ? doctors : role === "patient" ? patients : role === "reception" ? receptionists : role === "lab" ? labTechs : role === "pharmacist" ? pharmacists : [];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={role}
        onValueChange={(r) => {
          setSession({ role: r as Role, userId: defaultUserFor(r as Role) });
          navigate({ to: roleHome(r as Role) as never });
        }}
      >
        <SelectTrigger className="h-8 w-[140px] text-xs" aria-label="Switch role"><SelectValue /></SelectTrigger>
        <SelectContent>
          {ROLES.map((r) => <SelectItem key={r.role} value={r.role}>{t(r.label)}</SelectItem>)}
        </SelectContent>
      </Select>
      {users.length > 0 && (
        <Select value={userId} onValueChange={(id) => setSession({ role, userId: id })}>
          <SelectTrigger className="h-8 w-[180px] text-xs" aria-label="Switch user"><SelectValue /></SelectTrigger>
          <SelectContent>
            {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

export function HospitalShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const t = useT();
  const session = useSession();
  const [ready, setReady] = useState(false);
  const booting = useBooting();
  const [theme, setTheme] = useState<DashboardTheme>("dark");
  const [appearanceOpen, setAppearanceOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem(DASHBOARD_THEME_KEY);
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
    hydrateHospital();
    runReminders(); // follow-up / appointment reminders that are due (each is sent only once)
    setReady(true);
    const timer = setInterval(() => runReminders(), 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const pathRole = pathname.split("/")[1] as Role;

  useEffect(() => {
    if (!ready || booting) return;
    if (!session) navigate({ to: "/login" });
    else if (session.role !== pathRole) navigate({ to: roleHome(session.role) as never });
  }, [ready, booting, session, pathRole, navigate]);

  if (!ready || booting || !session || session.role !== pathRole) {
    return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">{t("Loading…")}</div>;
  }

  return (
    <div className={`hospital-dashboard min-h-screen bg-background text-foreground transition-colors duration-300 ${theme === "dark" ? "dark" : ""}`}>
    <SidebarProvider>
      <Sidebar collapsible="icon" className="border-r border-sidebar-border">
        <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
          <Link to={roleHome(session.role) as never}><SaathiLogo onDark /></Link>
        </SidebarHeader>
        <SidebarContent className="px-2 pt-3">
          <SidebarGroup>
            <SidebarGroupLabel className="mx-1 mb-1.5 w-fit rounded-md bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sidebar-foreground uppercase">
              {t(ROLES.find((r) => r.role === session.role)?.label ?? "")}
            </SidebarGroupLabel>
            <SidebarGroupContent><NavList role={session.role} /></SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-w-0 bg-transparent">
        <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/95 px-3 py-2 backdrop-blur-sm sm:px-5">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <RoleSwitcher role={session.role} userId={session.userId} />
          </div>
          <div className="flex items-center gap-1.5">
            <Sheet open={appearanceOpen} onOpenChange={setAppearanceOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs" aria-label={t("Appearance settings")}>
                  <Palette className="size-3.5" />
                  <span className="hidden sm:inline">{t("Appearance")}</span>
                </Button>
              </SheetTrigger>
              <SheetContent className={theme === "dark" ? "dark" : ""}>
                <SheetHeader className="pr-10">
                  <SheetTitle>{t("Appearance")}</SheetTitle>
                  <SheetDescription>{t("Choose how your dashboard looks.")}</SheetDescription>
                </SheetHeader>
                <div className="grid gap-3 px-6 pb-6">
                  {([
                    { value: "dark", label: t("Dark theme"), description: t("Easy on the eyes in low light."), Icon: Moon },
                    { value: "light", label: t("Light theme"), description: t("A bright, classic workspace."), Icon: Sun },
                  ] as const).map(({ value, label, description, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={theme === value}
                      onClick={() => {
                        setTheme(value);
                        localStorage.setItem(DASHBOARD_THEME_KEY, value);
                        setAppearanceOpen(false);
                      }}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        theme === value ? "border-primary bg-primary/10" : "border-border bg-card"
                      }`}
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{label}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
                      </span>
                      {theme === value && <Check className="size-4 text-primary" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
            <DemoGuideButton />
            <AccessibilityToggle />
            <LangToggle />
            <NotificationBell />
            <Button
              variant="ghost" size="sm" className="gap-1.5 text-xs"
              onClick={() => { resetHospitalData(); toast.success(t("Demo data reset")); }}
            >
              <RotateCcw className="size-3.5" /> <span className="hidden sm:inline">{t("Reset demo")}</span>
            </Button>
            <Button
              variant="outline" size="sm" className="gap-1.5 text-xs"
              onClick={() => { setSession(null); navigate({ to: "/login" }); }}
            >
              <LogOut className="size-3.5" /> <span className="hidden sm:inline">{t("Sign out")}</span>
            </Button>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </SidebarInset>
    </SidebarProvider>
    </div>
  );
}
