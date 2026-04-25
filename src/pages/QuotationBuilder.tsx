import { useMemo, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Download, Plus } from "lucide-react";
import { compareOffersForMaterial, fmtEUR, resolveLine } from "@/lib/pricing";
import { QuotationLineRow } from "@/components/QuotationLineRow";
import { useI18n } from "@/i18n";
import { toast } from "sonner";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";

const QuotationBuilder = () => {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const { t, tn, dir } = useI18n();
  const {
    quotations, materials, suppliers, offers, destinations,
    updateQuotation, addLine, updateLine, removeLine,
  } = useStore();

  const q = quotations.find((x) => x.id === id);
  const [pickerOpen, setPickerOpen] = useState(false);

  const destination = useMemo(
    () => destinations.find((d) => d.id === q?.destinationId),
    [destinations, q?.destinationId],
  );

  const lineComparisons = useMemo(() => {
    if (!q || !destination) return {};
    const map: Record<string, ReturnType<typeof compareOffersForMaterial>> = {};
    for (const line of q.lines) {
      map[line.id] = compareOffersForMaterial({
        materialId: line.materialId,
        quantity: line.quantity,
        destination, offers, suppliers,
      });
    }
    return map;
  }, [q, destination, offers, suppliers]);

  const totals = useMemo(() => {
    if (!q) return { cost: 0, sell: 0, margin: 0 };
    let cost = 0, sell = 0;
    for (const line of q.lines) {
      const r = resolveLine({ line, comparisons: lineComparisons[line.id] ?? [] });
      cost += r.cost; sell += r.sellTotal;
    }
    return { cost, sell, margin: sell - cost };
  }, [q, lineComparisons]);

  if (!q) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">{t("qb.notFound")}</p>
        <Button variant="link" onClick={() => nav("/quotations")}>{t("qb.back")}</Button>
      </div>
    );
  }

  const handleExport = async () => {
    if (!destination) return;
    if (q.lines.some((l) => !l.selectedOfferId)) {
      toast.warning(t("qb.warn.noSupplier"));
    }
    const { exportQuotationPdf } = await import("@/lib/pdf");
    exportQuotationPdf({ quotation: q, destination, materials, suppliers, offers });
    toast.success(t("qb.toast.pdf"));
  };

  const availableMaterials = materials.filter(
    (m) => !q.lines.some((l) => l.materialId === m.id),
  );

  const BackArrow = dir === "rtl"
    ? <ArrowLeft className="h-4 w-4 me-1 ltr-flip" />
    : <ArrowLeft className="h-4 w-4 me-1" />;

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <Button variant="ghost" size="sm" asChild className="mb-3 no-print -ms-2 text-muted-foreground hover:text-foreground">
        <Link to="/quotations">{BackArrow} {t("qb.back")}</Link>
      </Button>

      <PageHeader
        eyebrow={q.reference}
        title={`${t("qb.title")} ${q.reference}`}
        description={t("qb.subtitle")}
        actions={
          <Button size="sm" onClick={handleExport} disabled={q.lines.length === 0} className="bg-primary text-primary-foreground hover:bg-primary-hover shadow-glow">
            <Download className="h-4 w-4 me-1.5" /> {t("qb.export")}
          </Button>
        }
      />

      <Card className="mb-6 bg-card/60 backdrop-blur border-border/60">
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4 p-5">
          <Field label={t("common.reference")}>
            <Input value={q.reference} onChange={(e) => updateQuotation(q.id, { reference: e.target.value })} />
          </Field>
          <Field label={t("common.customer")}>
            <Input value={q.customerName} onChange={(e) => updateQuotation(q.id, { customerName: e.target.value })} />
          </Field>
          <Field label={t("common.destination")}>
            <Select value={q.destinationId} onValueChange={(v) => updateQuotation(q.id, { destinationId: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {destinations.map((d) => <SelectItem key={d.id} value={d.id}>{tn(`dest.${d.id}`, d.name)}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label={t("common.notes")}>
            <Input value={q.notes ?? ""} onChange={(e) => updateQuotation(q.id, { notes: e.target.value })} />
          </Field>
        </CardContent>
      </Card>

      <div className="space-y-3 mb-6">
        {q.lines.map((line) => {
          const mat = materials.find((m) => m.id === line.materialId);
          if (!mat) return null;
          return (
            <QuotationLineRow
              key={line.id}
              line={line}
              materialName={tn(`mat.${mat.id}`, mat.name)}
              unit={tn(`unit.${mat.unit}`, mat.unit)}
              comparisons={lineComparisons[line.id] ?? []}
              onUpdate={(patch) => updateLine(q.id, line.id, patch)}
              onRemove={() => removeLine(q.id, line.id)}
            />
          );
        })}

        <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full border-dashed border-border/60 h-12 text-muted-foreground hover:text-foreground hover:border-primary/50">
              <Plus className="h-4 w-4 me-1.5" /> {t("qb.addLine")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0" align="start">
            <div className="max-h-72 overflow-auto">
              {availableMaterials.length === 0 && (
                <div className="p-4 text-sm text-muted-foreground">{t("qb.allAdded")}</div>
              )}
              {availableMaterials.map((m) => (
                <button
                  key={m.id}
                  onClick={() => { addLine(q.id, m.id); setPickerOpen(false); }}
                  className="w-full text-start px-4 py-2.5 hover:bg-secondary border-b border-border/60 last:border-0 transition-colors"
                >
                  <div className="font-medium text-sm">{tn(`mat.${m.id}`, m.name)}</div>
                  <div className="text-xs text-muted-foreground font-mono">{m.sku} · {tn(`unit.${m.unit}`, m.unit)}</div>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {q.lines.length > 0 && (
        <Card className="bg-gradient-surface border-border/60 overflow-hidden relative">
          <div className="absolute -top-12 -end-12 h-32 w-32 bg-primary/10 rounded-full blur-2xl" />
          <CardContent className="p-6 grid grid-cols-3 gap-6 relative">
            <Stat label={t("qb.cost")} value={fmtEUR(totals.cost)} />
            <Stat label={t("qb.margin")} value={fmtEUR(totals.margin)} accent="warning" />
            <Stat label={t("qb.total")} value={fmtEUR(totals.sell)} accent="primary" big />
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</Label>
    {children}
  </div>
);

const Stat = ({
  label, value, accent, big,
}: { label: string; value: string; accent?: "primary" | "warning"; big?: boolean }) => (
  <div>
    <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono mb-1">{label}</div>
    <div
      className={[
        "tabular-nums font-display font-semibold",
        big ? "text-4xl" : "text-2xl",
        accent === "primary" ? "text-gradient-primary" : "",
        accent === "warning" ? "text-warning" : "",
        !accent ? "text-foreground" : "",
      ].join(" ")}
    >
      {value}
    </div>
  </div>
);

export default QuotationBuilder;
