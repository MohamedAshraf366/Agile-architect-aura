// Domain types for the Supply-to-Quotation system.
// One material → many supplier offers. Delivery resolved per destination by distance.

export type Unit = "pcs" | "kg" | "m" | "m²" | "m³" | "ton" | "box";

export interface Material {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: Unit;
  description?: string;
}

export interface Supplier {
  id: string;
  name: string;
  /** Origin city — distance to destination is derived from here */
  originCity: string;
  /** Cost per km of delivery for this supplier */
  deliveryRatePerKm: number;
  /** Lead time in days */
  leadTimeDays: number;
  contactEmail?: string;
}

export interface SupplierOffer {
  id: string;
  supplierId: string;
  materialId: string;
  /** Net unit price from supplier (excl. delivery) */
  unitPrice: number;
  /** Currency assumed SAR everywhere for prototype */
  minOrderQty: number;
  /** Validity date (ISO) */
  validUntil: string;
}

export interface Destination {
  id: string;
  name: string;
  /** Map of supplierId -> distance (km) for prototype simplicity */
  distancesKm: Record<string, number>;
}

/** A single line on a customer quotation */
export interface QuotationLine {
  id: string;
  materialId: string;
  quantity: number;
  /** The supplier offer the user chose for this line */
  selectedOfferId: string | null;
  /** Optional margin % applied on top of effective cost */
  marginPct: number;
}

export interface Quotation {
  id: string;
  reference: string;
  customerName: string;
  destinationId: string;
  createdAt: string;
  lines: QuotationLine[];
  notes?: string;
}

/** Resolved view of an offer for comparison */
export interface OfferComparison {
  offer: SupplierOffer;
  supplier: Supplier;
  distanceKm: number;
  /** delivery cost per unit, allocated linearly over the line quantity */
  deliveryCostTotal: number;
  deliveryPerUnit: number;
  effectiveUnitCost: number; // unitPrice + deliveryPerUnit
  lineSubtotal: number; // effectiveUnitCost * quantity
  leadTimeDays: number;
}
