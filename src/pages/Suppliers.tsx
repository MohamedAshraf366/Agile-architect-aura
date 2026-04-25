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
import { Card } from "@/components/ui/card";
import { fmtEUR } from "@/lib/pricing";
import { useI18n } from "@/i18n";

const Suppliers = () => {
  const { suppliers, offers, addSupplier, removeSupplier } = useStore();
  const { t, tn } = useI18n();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "", originCity: "", deliveryRatePerKm: 1.0, leadTimeDays: 7, contactEmail: "",
  });

  const submit = () => {
    if (!form.name || !form.originCity) return;
    addSupplier(form);
    setForm({ name: "", originCity: "", deliveryRatePerKm: 1.0, leadTimeDays: 7, contactEmail: "" });
    setOpen(false);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader
        title={t("sup.title")}
        description={t("sup.subtitle")}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover">
                <Plus className="h-4 w-4 me-1.5" /> {t("sup.add")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{t("sup.new")}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("common.name")} full><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label={t("sup.col.origin")}><Input value={form.originCity} onChange={(e) => setForm({ ...form, originCity: e.target.value })} /></Field>
                <Field label={t("common.email")}><Input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></Field>
                <Field label={t("sup.col.rate")}>
                  <Input type="number" step="0.01" value={form.deliveryRatePerKm}
                    onChange={(e) => setForm({ ...form, deliveryRatePerKm: parseFloat(e.target.value) || 0 })} />
                </Field>
                <Field label={t("sup.col.lead")}>
                  <Input type="number" value={form.leadTimeDays}
                    onChange={(e) => setForm({ ...form, leadTimeDays: parseInt(e.target.value) || 0 })} />
                </Field>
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
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("nav.suppliers")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("sup.col.origin")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("sup.col.rate")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("sup.col.lead")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("sup.col.offers")}</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map((s) => (
              <TableRow key={s.id} className="border-border/60">
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-display font-semibold">
                      {s.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div>{tn(`sup.${s.id}`, s.name)}</div>
                      {s.contactEmail && <div className="text-xs text-muted-foreground font-mono">{s.contactEmail}</div>}
                    </div>
                  </div>
                </TableCell>
                <TableCell>{tn(`city.${s.originCity}`, s.originCity)}</TableCell>
                <TableCell className="tabular-nums font-mono text-sm">{fmtEUR(s.deliveryRatePerKm)}</TableCell>
                <TableCell className="tabular-nums font-mono text-sm">{s.leadTimeDays}d</TableCell>
                <TableCell className="tabular-nums font-mono text-sm">{offers.filter((o) => o.supplierId === s.id).length}</TableCell>
                <TableCell>
                  <Button size="icon" variant="ghost" onClick={() => removeSupplier(s.id)}>
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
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

export default Suppliers;
