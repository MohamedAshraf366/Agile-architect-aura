import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Material,
  Supplier,
  SupplierOffer,
  Destination,
  Quotation,
  QuotationLine,
} from "@/types/domain";

const uid = () => Math.random().toString(36).slice(2, 10);

// ---------- Seed data (Construction industry) ----------
const seedSuppliers: Supplier[] = [
  { id: "sup_alarabia", name: "Al-Arabia Building Materials", originCity: "Cairo", deliveryRatePerKm: 1.2, leadTimeDays: 3, contactEmail: "sales@alarabia.example" },
  { id: "sup_delta", name: "Delta Cement & Concrete", originCity: "Alexandria", deliveryRatePerKm: 1.05, leadTimeDays: 5, contactEmail: "quotes@delta.example" },
  { id: "sup_nile", name: "Nile Steel & Bricks", originCity: "Suez", deliveryRatePerKm: 0.9, leadTimeDays: 6, contactEmail: "hello@nilesteel.example" },
];

const seedMaterials: Material[] = [
  { id: "mat_cement", sku: "CMT-OPC-50", name: "Portland Cement 50kg Bag", category: "Cement", unit: "box", description: "CEM I 42.5N — 50kg sack" },
  { id: "mat_concrete", sku: "CNC-C30", name: "Ready-Mix Concrete C30/37", category: "Concrete", unit: "m³", description: "Pumpable, slump 120mm" },
  { id: "mat_redbrick", sku: "BRK-RED-25", name: "Red Clay Brick 25×12×6cm", category: "Bricks & Blocks", unit: "pcs" },
  { id: "mat_hollowblock", sku: "BLK-HOL-20", name: "Hollow Concrete Block 20cm", category: "Bricks & Blocks", unit: "pcs" },
  { id: "mat_rebar", sku: "STL-RB-12", name: "Steel Rebar Ø12mm", category: "Reinforcement Steel", unit: "ton", description: "B500B deformed bar" },
  { id: "mat_sand", sku: "AGG-SND-WS", name: "Washed Building Sand", category: "Aggregates", unit: "m³" },
  { id: "mat_gravel", sku: "AGG-GRV-20", name: "Crushed Gravel 20mm", category: "Aggregates", unit: "m³" },
  { id: "mat_tiles", sku: "FIN-CRT-60", name: "Ceramic Floor Tiles 60×60", category: "Finishing", unit: "m²" },
];

const seedOffers: SupplierOffer[] = [
  // Cement
  { id: "off_1", supplierId: "sup_alarabia", materialId: "mat_cement", unitPrice: 145, minOrderQty: 50, validUntil: "2026-12-31" },
  { id: "off_2", supplierId: "sup_delta", materialId: "mat_cement", unitPrice: 138, minOrderQty: 100, validUntil: "2026-12-31" },
  { id: "off_3", supplierId: "sup_nile", materialId: "mat_cement", unitPrice: 142, minOrderQty: 80, validUntil: "2026-12-31" },
  // Ready-mix concrete
  { id: "off_4", supplierId: "sup_delta", materialId: "mat_concrete", unitPrice: 1850, minOrderQty: 6, validUntil: "2026-12-31" },
  { id: "off_5", supplierId: "sup_alarabia", materialId: "mat_concrete", unitPrice: 1920, minOrderQty: 4, validUntil: "2026-12-31" },
  // Red bricks
  { id: "off_6", supplierId: "sup_nile", materialId: "mat_redbrick", unitPrice: 2.1, minOrderQty: 1000, validUntil: "2026-12-31" },
  { id: "off_7", supplierId: "sup_alarabia", materialId: "mat_redbrick", unitPrice: 2.25, minOrderQty: 500, validUntil: "2026-12-31" },
  // Hollow blocks
  { id: "off_8", supplierId: "sup_nile", materialId: "mat_hollowblock", unitPrice: 11.5, minOrderQty: 200, validUntil: "2026-12-31" },
  { id: "off_9", supplierId: "sup_delta", materialId: "mat_hollowblock", unitPrice: 12, minOrderQty: 150, validUntil: "2026-12-31" },
  // Rebar
  { id: "off_10", supplierId: "sup_nile", materialId: "mat_rebar", unitPrice: 41500, minOrderQty: 1, validUntil: "2026-12-31" },
  { id: "off_11", supplierId: "sup_alarabia", materialId: "mat_rebar", unitPrice: 42200, minOrderQty: 1, validUntil: "2026-12-31" },
  // Sand & gravel
  { id: "off_12", supplierId: "sup_delta", materialId: "mat_sand", unitPrice: 280, minOrderQty: 10, validUntil: "2026-12-31" },
  { id: "off_13", supplierId: "sup_nile", materialId: "mat_gravel", unitPrice: 340, minOrderQty: 10, validUntil: "2026-12-31" },
  // Tiles
  { id: "off_14", supplierId: "sup_alarabia", materialId: "mat_tiles", unitPrice: 185, minOrderQty: 20, validUntil: "2026-12-31" },
];

const seedDestinations: Destination[] = [
  {
    id: "dest_giza",
    name: "Giza Site",
    distancesKm: { sup_alarabia: 25, sup_delta: 230, sup_nile: 145 },
  },
  {
    id: "dest_newcairo",
    name: "New Cairo Compound",
    distancesKm: { sup_alarabia: 35, sup_delta: 245, sup_nile: 120 },
  },
  {
    id: "dest_alex",
    name: "Alexandria Project",
    distancesKm: { sup_alarabia: 220, sup_delta: 15, sup_nile: 350 },
  },
  {
    id: "dest_sokhna",
    name: "Ain Sokhna Resort",
    distancesKm: { sup_alarabia: 130, sup_delta: 320, sup_nile: 55 },
  },
];

interface State {
  materials: Material[];
  suppliers: Supplier[];
  offers: SupplierOffer[];
  destinations: Destination[];
  quotations: Quotation[];

  // Materials
  addMaterial: (m: Omit<Material, "id">) => void;
  updateMaterial: (id: string, patch: Partial<Material>) => void;
  removeMaterial: (id: string) => void;

  // Suppliers
  addSupplier: (s: Omit<Supplier, "id">) => void;
  updateSupplier: (id: string, patch: Partial<Supplier>) => void;
  removeSupplier: (id: string) => void;

  // Offers
  addOffer: (o: Omit<SupplierOffer, "id">) => void;
  removeOffer: (id: string) => void;

  // Destinations
  addDestination: (d: Omit<Destination, "id">) => void;

  // Quotations
  createQuotation: (q: Omit<Quotation, "id" | "createdAt" | "lines"> & { lines?: QuotationLine[] }) => string;
  updateQuotation: (id: string, patch: Partial<Quotation>) => void;
  addLine: (qid: string, materialId: string) => void;
  updateLine: (qid: string, lineId: string, patch: Partial<QuotationLine>) => void;
  removeLine: (qid: string, lineId: string) => void;
  removeQuotation: (id: string) => void;

  resetSeed: () => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      materials: seedMaterials,
      suppliers: seedSuppliers,
      offers: seedOffers,
      destinations: seedDestinations,
      quotations: [],

      addMaterial: (m) => set((s) => ({ materials: [...s.materials, { ...m, id: uid() }] })),
      updateMaterial: (id, patch) =>
        set((s) => ({ materials: s.materials.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeMaterial: (id) =>
        set((s) => ({
          materials: s.materials.filter((x) => x.id !== id),
          offers: s.offers.filter((o) => o.materialId !== id),
        })),

      addSupplier: (sup) => set((s) => ({ suppliers: [...s.suppliers, { ...sup, id: uid() }] })),
      updateSupplier: (id, patch) =>
        set((s) => ({ suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeSupplier: (id) =>
        set((s) => ({
          suppliers: s.suppliers.filter((x) => x.id !== id),
          offers: s.offers.filter((o) => o.supplierId !== id),
        })),

      addOffer: (o) => set((s) => ({ offers: [...s.offers, { ...o, id: uid() }] })),
      removeOffer: (id) => set((s) => ({ offers: s.offers.filter((x) => x.id !== id) })),

      addDestination: (d) => set((s) => ({ destinations: [...s.destinations, { ...d, id: uid() }] })),

      createQuotation: (q) => {
        const id = uid();
        const newQ: Quotation = {
          id,
          reference: q.reference,
          customerName: q.customerName,
          destinationId: q.destinationId,
          notes: q.notes,
          createdAt: new Date().toISOString(),
          lines: q.lines ?? [],
        };
        set((s) => ({ quotations: [newQ, ...s.quotations] }));
        return id;
      },
      updateQuotation: (id, patch) =>
        set((s) => ({ quotations: s.quotations.map((q) => (q.id === id ? { ...q, ...patch } : q)) })),
      addLine: (qid, materialId) =>
        set((s) => ({
          quotations: s.quotations.map((q) =>
            q.id === qid
              ? {
                  ...q,
                  lines: [
                    ...q.lines,
                    { id: uid(), materialId, quantity: 1, selectedOfferId: null, marginPct: 15 },
                  ],
                }
              : q,
          ),
        })),
      updateLine: (qid, lineId, patch) =>
        set((s) => ({
          quotations: s.quotations.map((q) =>
            q.id === qid
              ? { ...q, lines: q.lines.map((l) => (l.id === lineId ? { ...l, ...patch } : l)) }
              : q,
          ),
        })),
      removeLine: (qid, lineId) =>
        set((s) => ({
          quotations: s.quotations.map((q) =>
            q.id === qid ? { ...q, lines: q.lines.filter((l) => l.id !== lineId) } : q,
          ),
        })),
      removeQuotation: (id) => set((s) => ({ quotations: s.quotations.filter((q) => q.id !== id) })),

      resetSeed: () =>
        set({
          materials: seedMaterials,
          suppliers: seedSuppliers,
          offers: seedOffers,
          destinations: seedDestinations,
          quotations: [],
        }),
    }),
    { name: "supply-quote-store-v2-construction" },
  ),
);
