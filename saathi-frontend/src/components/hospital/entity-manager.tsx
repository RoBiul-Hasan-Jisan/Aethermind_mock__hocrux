import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Power } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, PageContainer, PageHeader } from "@/components/common/page";
import { SearchableSelect } from "@/components/common/searchable-select";
import { cn } from "@/lib/utils";

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "number" | "textarea" | "select" | "switch" | "days" | "time";
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
};

export type ColumnDef<T> = { header: string; cell: (row: T) => ReactNode; className?: string };
type Values = Record<string, unknown>;
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function EntityManager<T extends { id: string; active?: boolean }>({
  title, subtitle, singular, rows, columns, fields, searchText, onCreate, onUpdate, onToggle, defaults,
}: {
  title: string;
  subtitle: string;
  singular: string;
  rows: T[];
  columns: ColumnDef<T>[];
  fields: FieldDef[];
  searchText: (row: T) => string;
  onCreate: (v: Values) => void;
  onUpdate: (id: string, v: Values) => void;
  onToggle: (row: T) => void;
  defaults: Values;
}) {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const [values, setValues] = useState<Values>({});

  const filtered = useMemo(
    () => rows.filter((r) => searchText(r).toLowerCase().includes(q.toLowerCase())),
    [rows, q, searchText],
  );

  const open = (row: T | "new") => {
    setValues(row === "new" ? { ...defaults } : { ...(row as unknown as Values) });
    setEditing(row);
  };

  const save = () => {
    const missing = fields.find((f) => f.required && (values[f.name] === undefined || String(values[f.name]).trim() === ""));
    if (missing) {
      toast.error(`${missing.label} is required`);
      return;
    }
    if (editing === "new") onCreate(values);
    else if (editing) onUpdate(editing.id, values);
    toast.success(editing === "new" ? `${singular} created` : `${singular} updated`);
    setEditing(null);
  };

  const set = (name: string, v: unknown) => setValues((p) => ({ ...p, [name]: v }));

  return (
    <PageContainer>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} className="h-9 w-56" />
            <Button className="gap-1.5" onClick={() => open("new")}><Plus className="size-4" /> Add {singular}</Button>
          </>
        }
      />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        {filtered.length === 0 ? (
          <EmptyState icon={Plus} title={`No ${title.toLowerCase()} found`} description="Try a different search or add a new record." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => <TableHead key={c.header} className={c.className}>{c.header}</TableHead>)}
                <TableHead className="w-[110px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id} className={cn(row.active === false && "opacity-55")}>
                  {columns.map((c) => <TableCell key={c.header} className={c.className}>{c.cell(row)}</TableCell>)}
                  <TableCell className="text-right">
                    <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => open(row)}><Pencil className="size-4" /></Button>
                    {row.active !== undefined && (
                      <Button
                        size="icon" variant="ghost" onClick={() => onToggle(row)}
                        aria-label={row.active ? "Deactivate" : "Activate"} title={row.active ? "Deactivate" : "Activate"}
                      ><Power className="size-4" /></Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? `Add ${singular}` : `Edit ${singular}`}</DialogTitle>
            <DialogDescription>Changes are saved to the shared demo data and logged.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {fields.map((f) => (
              <div key={f.name} className="grid gap-1.5">
                <Label htmlFor={f.name}>{f.label}{f.required && " *"}</Label>
                {f.type === "textarea" ? (
                  <Textarea id={f.name} value={String(values[f.name] ?? "")} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} />
                ) : f.type === "select" ? (
                  (f.options?.length ?? 0) > 4 ? (
                    <SearchableSelect
                      value={String(values[f.name] ?? "")}
                      onValueChange={(v) => set(f.name, v)}
                      placeholder="Search…"
                      options={f.options ?? []}
                    />
                  ) : (
                    <Select value={String(values[f.name] ?? "")} onValueChange={(v) => set(f.name, v)}>
                      <SelectTrigger id={f.name}><SelectValue placeholder="Select…" /></SelectTrigger>
                      <SelectContent>
                        {f.options?.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )
                ) : f.type === "switch" ? (
                  <Switch checked={Boolean(values[f.name])} onCheckedChange={(v) => set(f.name, v)} />
                ) : f.type === "days" ? (
                  <div className="flex flex-wrap gap-1.5">
                    {DAY.map((d, i) => {
                      const cur = (values[f.name] as number[]) ?? [];
                      const on = cur.includes(i);
                      return (
                        <Button
                          key={d} type="button" size="sm" variant={on ? "default" : "outline"} className="h-8 px-3 text-xs"
                          onClick={() => set(f.name, on ? cur.filter((x) => x !== i) : [...cur, i].sort())}
                        >{d}</Button>
                      );
                    })}
                  </div>
                ) : (
                  <Input
                    id={f.name}
                    type={f.type === "number" ? "number" : f.type === "time" ? "time" : "text"}
                    value={String(values[f.name] ?? "")}
                    placeholder={f.placeholder}
                    onChange={(e) => set(f.name, f.type === "number" ? Number(e.target.value) : e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
