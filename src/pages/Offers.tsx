import { useState, useMemo } from "react";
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
import { Card } from "@/components/ui/card";
import { fmtEUR } from "@/lib/pricing";
import { useI18n } from "@/i18n";

const Offers = () => {
  const { offers, materials, suppliers, addOffer, removeOffer } = useStore();
  const { t, tn } = useI18n();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [form, setForm] = useState({
    supplierId: suppliers[0]?.id ?? "",
    materialId: materials[0]?.id ?? "",
    unitPrice: 0,
    minOrderQty: 1,
    validUntil: "2026-12-31",
  });

  const visible = useMemo(
    () => (filter === "all" ? offers : offers.filter((o) => o.materialId === filter)),
    [offers, filter],
  );

  const submit = () => {
    if (!form.supplierId || !form.materialId || form.unitPrice <= 0) return;
    addOffer(form);
    setOpen(false);
  };

  const matName = (id: string) => {
    const m = materials.find((x) => x.id === id);
    return m ? tn(`mat.${m.id}`, m.name) : "—";
  };
  const matUnit = (id: string) => {
    const m = materials.find((x) => x.id === id);
    return m ? tn(`unit.${m.unit}`, m.unit) : "";
  };
  const supName = (id: string) => {
    const s = suppliers.find((x) => x.id === id);
    return s ? tn(`sup.${s.id}`, s.name) : "—";
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader
        title={t("off.title")}
        description={t("off.subtitle")}
        actions={
          <div className="flex gap-2">
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("off.allMaterials")}</SelectItem>
                {materials.map((m) => <SelectItem key={m.id} value={m.id}>{tn(`mat.${m.id}`, m.name)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover">
                  <Plus className="h-4 w-4 me-1.5" /> {t("off.intake")}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle className="font-display">{t("off.intake.title")}</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-4">
                  <Field label={t("nav.suppliers")} full>
                    <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {suppliers.map((s) => <SelectItem key={s.id} value={s.id}>{tn(`sup.${s.id}`, s.name)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label={t("nav.materials")} full>
                    <Select value={form.materialId} onValueChange={(v) => setForm({ ...form, materialId: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {materials.map((m) => <SelectItem key={m.id} value={m.id}>{tn(`mat.${m.id}`, m.name)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label={t("off.col.unit")}>
                    <Input type="number" step="0.01" value={form.unitPrice}
                      onChange={(e) => setForm({ ...form, unitPrice: parseFloat(e.target.value) || 0 })} />
                  </Field>
                  <Field label={t("off.col.moq")}>
                    <Input type="number" value={form.minOrderQty}
                      onChange={(e) => setForm({ ...form, minOrderQty: parseFloat(e.target.value) || 0 })} />
                  </Field>
                  <Field label={t("off.col.valid")} full>
                    <Input type="date" value={form.validUntil}
                      onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
                  </Field>
                </div>
                <DialogFooter><Button onClick={submit}>{t("common.save")}</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <Card className="bg-card/60 backdrop-blur border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("nav.materials")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("nav.suppliers")}</TableHead>
              <TableHead className="text-end text-[10px] uppercase tracking-wider font-mono">{t("off.col.unit")}</TableHead>
              <TableHead className="text-end text-[10px] uppercase tracking-wider font-mono">{t("off.col.moq")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("off.col.valid")}</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((o) => (
              <TableRow key={o.id} className="border-border/60">
                <TableCell className="font-medium">{matName(o.materialId)}</TableCell>
                <TableCell className="text-muted-foreground">{supName(o.supplierId)}</TableCell>
                <TableCell className="text-end tabular-nums font-mono text-sm">
                  {fmtEUR(o.unitPrice)}<span className="text-muted-foreground"> /{matUnit(o.materialId)}</span>
                </TableCell>
                <TableCell className="text-end tabular-nums font-mono text-sm">{o.minOrderQty}</TableCell>
                <TableCell className="text-muted-foreground font-mono text-xs">{o.validUntil}</TableCell>
                <TableCell>
                  <Button size="icon" variant="ghost" onClick={() => removeOffer(o.id)}>
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {visible.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-12">{t("off.empty")}</TableCell></TableRow>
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

export default Offers;
