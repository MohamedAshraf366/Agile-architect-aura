import jsPDF from "jspdf";
import type { Material, Quotation, Supplier, SupplierOffer, Destination } from "@/types/domain";
import { compareOffersForMaterial, resolveLine, fmtEUR } from "./pricing";

interface Args {
  quotation: Quotation;
  destination: Destination;
  materials: Material[];
  suppliers: Supplier[];
  offers: SupplierOffer[];
}

export function exportQuotationPdf({ quotation, destination, materials, suppliers, offers }: Args) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = M;

  // Header bar
  doc.setFillColor(20, 36, 64);
  doc.rect(0, 0, W, 70, "F");
  doc.setTextColor(255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("QUOTATION", M, 32);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Supply OS · Quote Studio", M, 50);

  doc.setFontSize(10);
  doc.text(`Ref: ${quotation.reference}`, W - M, 32, { align: "right" });
  doc.text(new Date(quotation.createdAt).toLocaleDateString(), W - M, 50, { align: "right" });

  y = 100;
  doc.setTextColor(0);

  // Customer / destination
  doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("Customer", M, y);
  doc.text("Destination", W / 2, y);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text(quotation.customerName || "—", M, y + 16);
  doc.text(destination.name, W / 2, y + 16);
  y += 44;

  // Table header
  doc.setFillColor(240, 242, 246);
  doc.rect(M, y, W - 2 * M, 22, "F");
  doc.setFont("helvetica", "bold"); doc.setFontSize(9);
  doc.setTextColor(80);
  const cols = [
    { x: M + 8, label: "ITEM" },
    { x: M + 240, label: "SUPPLIER" },
    { x: M + 360, label: "QTY", align: "right" as const },
    { x: M + 410, label: "UNIT SAR", align: "right" as const },
    { x: W - M - 8, label: "TOTAL SAR", align: "right" as const },
  ];
  cols.forEach((c) => doc.text(c.label, c.x, y + 14, { align: c.align }));
  y += 30;
  doc.setTextColor(0);

  // Lines
  let total = 0;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  for (const line of quotation.lines) {
    const material = materials.find((m) => m.id === line.materialId);
    if (!material) continue;
    const comparisons = compareOffersForMaterial({
      materialId: material.id,
      quantity: line.quantity,
      destination, offers, suppliers,
    });
    const { chosen, sellUnit, sellTotal } = resolveLine({ line, comparisons });
    if (!chosen) continue;
    total += sellTotal;

    if (y > 740) { doc.addPage(); y = M; }

    doc.text(material.name, M + 8, y);
    doc.setFontSize(8); doc.setTextColor(120);
    doc.text(material.sku, M + 8, y + 12);
    doc.setFontSize(10); doc.setTextColor(0);
    doc.text(chosen.supplier.name, M + 240, y);
    doc.text(`${line.quantity} ${material.unit}`, M + 360, y, { align: "right" });
    doc.text(fmtEUR(sellUnit), M + 410, y, { align: "right" });
    doc.text(fmtEUR(sellTotal), W - M - 8, y, { align: "right" });

    y += 26;
    doc.setDrawColor(225);
    doc.line(M, y - 6, W - M, y - 6);
  }

  // Total
  y += 10;
  doc.setFillColor(20, 36, 64);
  doc.rect(W - M - 220, y, 220, 32, "F");
  doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("TOTAL", W - M - 210, y + 20);
  doc.setFontSize(13);
  doc.text(fmtEUR(total), W - M - 8, y + 20, { align: "right" });
  y += 50;

  if (quotation.notes) {
    doc.setTextColor(0); doc.setFont("helvetica", "bold"); doc.setFontSize(10);
    doc.text("Notes", M, y);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize(quotation.notes, W - 2 * M), M, y + 16);
  }

  // Footer
  doc.setFont("helvetica", "italic"); doc.setFontSize(8); doc.setTextColor(140);
  doc.text(
    "Prices in SAR. Validity 30 days from date of issue. Delivery to specified destination included.",
    M, doc.internal.pageSize.getHeight() - 24,
  );

  doc.save(`${quotation.reference}.pdf`);
}
