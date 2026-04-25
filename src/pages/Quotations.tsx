import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n";

const Quotations = () => {
  const { quotations, destinations, createQuotation, removeQuotation } = useStore();
  const { t, tn, dir } = useI18n();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    reference: `Q-${Date.now().toString().slice(-5)}`,
    customerName: "",
    destinationId: destinations[0]?.id ?? "",
    notes: "",
  });

  const submit = () => {
    if (!form.customerName || !form.destinationId) return;
    const id = createQuotation(form);
    nav(`/quotations/${id}`);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <PageHeader
        title={t("qt.title")}
        description={t("qt.subtitle")}
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover shadow-glow">
                <Plus className="h-4 w-4 me-1.5" /> {t("qt.new")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">{t("qt.new.title")}</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t("common.reference")}><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></Field>
                <Field label={t("common.customer")}><Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder={t("qt.placeholder")} /></Field>
                <Field label={t("common.destination")} full>
                  <Select value={form.destinationId} onValueChange={(v) => setForm({ ...form, destinationId: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {destinations.map((d) => <SelectItem key={d.id} value={d.id}>{tn(`dest.${d.id}`, d.name)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={t("common.notes")} full><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
              </div>
              <DialogFooter><Button onClick={submit}>{t("qt.create")}</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <Card className="bg-card/60 backdrop-blur border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.reference")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.customer")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.destination")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("qt.col.lines")}</TableHead>
              <TableHead className="text-[10px] uppercase tracking-wider font-mono">{t("common.created")}</TableHead>
              <TableHead className="w-24"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotations.map((q) => {
              const dest = destinations.find((d) => d.id === q.destinationId);
              const resolved = q.lines.filter((l) => l.selectedOfferId).length;
              const complete = resolved === q.lines.length && q.lines.length > 0;
              return (
                <TableRow key={q.id} className="cursor-pointer border-border/60 hover:bg-secondary/40" onClick={() => nav(`/quotations/${q.id}`)}>
                  <TableCell className="font-mono text-xs text-primary">{q.reference}</TableCell>
                  <TableCell className="font-medium">{q.customerName}</TableCell>
                  <TableCell className="text-muted-foreground">{dest ? tn(`dest.${dest.id}`, dest.name) : "—"}</TableCell>
                  <TableCell>
                    <Badge variant={complete ? "default" : "secondary"} className={complete ? "bg-success/20 text-success border border-success/30 hover:bg-success/20" : ""}>
                      {resolved}/{q.lines.length}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm font-mono">
                    {new Date(q.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-end" onClick={(e) => e.stopPropagation()}>
                    <Button size="icon" variant="ghost" asChild>
                      <Link to={`/quotations/${q.id}`}><ArrowRight className={dir === "rtl" ? "h-4 w-4 ltr-flip" : "h-4 w-4"} /></Link>
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => removeQuotation(q.id)}>
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {quotations.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-12">{t("qt.empty")}</TableCell></TableRow>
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

export default Quotations;
