// Pure logic: comparison, effective cost, totals.
// Kept framework-free for testability.

import type {
  Destination,
  OfferComparison,
  QuotationLine,
  Supplier,
  SupplierOffer,
} from "@/types/domain";

/**
 * Format a number as Saudi Riyal (SAR). Locale follows the current
 * <html lang> attribute so Arabic UI gets Arabic numerals automatically.
 */
export const fmtMoney = (n: number) => {
  const lang =
    typeof document !== "undefined" ? document.documentElement.lang || "en" : "en";
  const locale = lang === "ar" ? "ar-SA" : "en-SA";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 2,
  }).format(n);
};

/** @deprecated kept as alias for backwards compatibility */
export const fmtEUR = fmtMoney;

/**
 * Compare all supplier offers for a given material, factoring delivery
 * (per-supplier €/km × distance to destination) allocated over the line qty.
 * Returns a list ranked by effective unit cost ascending.
 */
export function compareOffersForMaterial(args: {
  materialId: string;
  quantity: number;
  destination: Destination;
  offers: SupplierOffer[];
  suppliers: Supplier[];
}): OfferComparison[] {
  const { materialId, quantity, destination, offers, suppliers } = args;
  const qty = Math.max(quantity, 0.0001);

  return offers
    .filter((o) => o.materialId === materialId)
    .map<OfferComparison | null>((offer) => {
      const supplier = suppliers.find((s) => s.id === offer.supplierId);
      if (!supplier) return null;
      const distanceKm = destination.distancesKm[supplier.id] ?? 0;
      const deliveryCostTotal = distanceKm * supplier.deliveryRatePerKm;
      const deliveryPerUnit = deliveryCostTotal / qty;
      const effectiveUnitCost = offer.unitPrice + deliveryPerUnit;
      return {
        offer,
        supplier,
        distanceKm,
        deliveryCostTotal,
        deliveryPerUnit,
        effectiveUnitCost,
        lineSubtotal: effectiveUnitCost * qty,
        leadTimeDays: supplier.leadTimeDays,
      };
    })
    .filter((c): c is OfferComparison => c !== null)
    .sort((a, b) => a.effectiveUnitCost - b.effectiveUnitCost);
}

/** Suggest the best (cheapest effective) offer */
export function suggestBestOffer(comparisons: OfferComparison[]) {
  return comparisons[0] ?? null;
}

/** Compute customer-facing line total (cost + margin) */
export function resolveLine(args: {
  line: QuotationLine;
  comparisons: OfferComparison[];
}) {
  const { line, comparisons } = args;
  const chosen =
    comparisons.find((c) => c.offer.id === line.selectedOfferId) ?? null;
  if (!chosen) {
    return {
      chosen: null as OfferComparison | null,
      cost: 0,
      sellUnit: 0,
      sellTotal: 0,
      marginAmount: 0,
    };
  }
  const cost = chosen.lineSubtotal;
  const sellTotal = cost * (1 + line.marginPct / 100);
  const sellUnit = chosen.effectiveUnitCost * (1 + line.marginPct / 100);
  return { chosen, cost, sellUnit, sellTotal, marginAmount: sellTotal - cost };
}
