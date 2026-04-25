import { useMemo, useState } from "react";
import type { OfferComparison, QuotationLine } from "@/types/domain";
import { fmtEUR } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check, ChevronDown, ChevronUp, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n";

interface Props {
  line: QuotationLine;
  materialName: string;
  unit: string;
  comparisons: OfferComparison[];
  onUpdate: (patch: Partial<QuotationLine>) => void;
  onRemove: () => void;
}

export const QuotationLineRow = ({
  line, materialName, unit, comparisons, onUpdate, onRemove,
}: Props) => {
  const { t, tn } = useI18n();
  const [expanded, setExpanded] = useState(line.selectedOfferId === null);

  const chosen = useMemo(
    () => comparisons.find((c) => c.offer.id === line.selectedOfferId) ?? null,
    [comparisons, line.selectedOfferId],
  );

  const best = comparisons[0] ?? null;
  const sellTotal = chosen ? chosen.lineSubtotal * (1 + line.marginPct / 100) : 0;

  return (
    <div className="border border-border/60 rounded-lg bg-card/60 backdrop-blur overflow-hidden hover:border-primary/30 transition-colors">
      <div className="grid grid-cols-12 gap-3 p-4 items-center">
        <div className="col-span-12 md:col-span-4">
          <div className="font-medium text-sm">{materialName}</div>
          <div className="text-xs text-muted-foreground font-mono">
            {comparisons.length} {t("qb.suppliersAvail")}
          </div>
        </div>

        <div className="col-span-4 md:col-span-2">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{t("common.qty")} ({unit})</label>
          <Input
            type="number" min="0" step="0.01" value={line.quantity}
            onChange={(e) => onUpdate({ quantity: parseFloat(e.target.value) || 0 })}
            className="h-9 mt-1"
          />
        </div>

        <div className="col-span-4 md:col-span-2">
          <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{t("qb.margin")} %</label>
          <Input
            type="number" min="0" step="1" value={line.marginPct}
            onChange={(e) => onUpdate({ marginPct: parseFloat(e.target.value) || 0 })}
            className="h-9 mt-1"
          />
        </div>

        <div className="col-span-4 md:col-span-3 text-end">
          {chosen ? (
            <>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{t("qb.lineTotal")}</div>
              <div className="text-lg font-display font-semibold tabular-nums">{fmtEUR(sellTotal)}</div>
              <div className="text-[11px] text-muted-foreground">{t("qb.via")} {tn(`sup.${chosen.supplier.id}`, chosen.supplier.name)}</div>
            </>
          ) : (
            <Badge variant="secondary" className="text-xs">{t("qb.noSelected")}</Badge>
          )}
        </div>

        <div className="col-span-12 md:col-span-1 flex md:justify-end gap-1">
          <Button size="icon" variant="ghost" onClick={() => setExpanded((e) => !e)}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={onRemove}>
            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive transition-colors" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border/60 bg-secondary/30 p-4">
          {comparisons.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("qb.noOffers")}</p>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
                  {t("qb.compare")}
                </div>
                {best && line.selectedOfferId !== best.offer.id && (
                  <Button size="sm" variant="outline" onClick={() => onUpdate({ selectedOfferId: best.offer.id })}>
                    <Sparkles className="h-3.5 w-3.5 me-1.5" /> {t("qb.useBest")}
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                {comparisons.map((c, idx) => {
                  const selected = c.offer.id === line.selectedOfferId;
                  const isBest = idx === 0;
                  return (
                    <button
                      key={c.offer.id}
                      onClick={() => onUpdate({ selectedOfferId: c.offer.id })}
                      className={cn(
                        "w-full text-start grid grid-cols-12 gap-2 items-center px-3 py-2.5 rounded-md border bg-card/80 transition-all",
                        selected
                          ? "border-primary ring-amber-soft"
                          : "border-border/60 hover:border-primary/50",
                      )}
                    >
                      <div className="col-span-12 md:col-span-3">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "h-5 w-5 rounded-full border flex items-center justify-center shrink-0",
                            selected ? "bg-primary border-primary" : "border-border",
                          )}>
                            {selected && <Check className="h-3 w-3 text-primary-foreground" />}
                          </div>
                          <span className="font-medium text-sm">{tn(`sup.${c.supplier.id}`, c.supplier.name)}</span>
                          {isBest && (
                            <Badge className="bg-primary/15 text-primary border border-primary/40 hover:bg-primary/15 text-[9px] px-1.5 py-0 font-mono tracking-wider">
                              {t("qb.best")}
                            </Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground ms-7 font-mono">
                          {t("qb.from")} {tn(`city.${c.supplier.originCity}`, c.supplier.originCity)} · {c.distanceKm} km · {c.leadTimeDays}d
                        </div>
                      </div>
                      <Stat label={t("qb.unitPrice")} value={fmtEUR(c.offer.unitPrice)} />
                      <Stat label={t("qb.deliveryPerUnit")} value={fmtEUR(c.deliveryPerUnit)} muted />
                      <Stat label={t("qb.effective")} value={fmtEUR(c.effectiveUnitCost)} strong />
                      <Stat label={t("qb.subtotal")} value={fmtEUR(c.lineSubtotal)} strong align="end" />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const Stat = ({
  label, value, muted, strong, align = "start",
}: { label: string; value: string; muted?: boolean; strong?: boolean; align?: "start" | "end" }) => (
  <div className={cn("col-span-6 md:col-span-2", align === "end" && "md:text-end")}>
    <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
    <div className={cn(
      "tabular-nums text-sm",
      strong && "font-semibold",
      muted && "text-muted-foreground",
    )}>{value}</div>
  </div>
);
