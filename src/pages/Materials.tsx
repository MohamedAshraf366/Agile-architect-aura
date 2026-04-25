import { useState } from "react";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Unit } from "@/types/domain";
import { useI18n } from "@/i18n";

const UNITS: Unit[] = ["pcs", "kg", "m", "m²", "m³", "ton", "box"];

const Materials = () => {
  const { materials, offers, addMaterial, removeMaterial } = useStore();
  const { t, tn } = useI18n();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ sku: "", name: "", category: "", unit: "pcs" as Unit, description: "" });

  const submit = () => {
    if (!form.sku || !form.name) return;
    addMaterial(form);
    setForm({ sku: "", name: "", category: "", unit: "pcs", description: "" });
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader
        title={t("mat.title")}
        description={t("mat.subtitle")}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover">
                <Plus className="h-4 w-4 me-1.5" /> {t("mat.add")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{t("mat.new")}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("common.sku")}><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></Field>
                <Field label={t("common.unit")}>
                  <Select value={form.unit} onValueChange={(v) => setForm({ ...form, unit: v as Unit })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{UNITS.map((u) => <SelectItem key={u} value={u}>{tn(`unit.${u}`, u)}</SelectItem>)}</SelectContent>
                  </Select>
                </Field>
                <Field label={t("common.name")} full><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label={t("common.category")} full><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
                <Field label={t("common.description")} full><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
              </div>
              <DialogFooter><Button onClick={submit}>{t("common.save")}</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="bg-card/60 backdrop-blur border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.sku")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.name")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.category")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.unit")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("mat.col.offers")}</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {materials.map((m) => {
              const count = offers.filter((o) => o.materialId === m.id).length;
              return (
                <TableRow key={m.id} className="border-border/60">
                  <TableCell className="font-mono text-xs text-muted-foreground">{m.sku}</TableCell>
                  <TableCell className="font-medium">{tn(`mat.${m.id}`, m.name)}</TableCell>
                  <TableCell className="text-muted-foreground">{tn(`cat.${m.category}`, m.category)}</TableCell>
                  <TableCell className="font-mono text-xs">{tn(`unit.${m.unit}`, m.unit)}</TableCell>
                  <TableCell>
                    <Badge variant={count > 0 ? "default" : "secondary"} className={count > 0 ? "bg-primary/15 text-primary hover:bg-primary/15 border border-primary/30" : ""}>{count}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button size="icon" variant="ghost" onClick={() => removeMaterial(m.id)}>
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {materials.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-12">{t("mat.empty")}</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

const Field = ({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) => (
  <div className={full ? "col-span-2 space-y-1.5" : "space-y-1.5"}>
    <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</Label>
    {children}
  </div>
);

export default Materials;
