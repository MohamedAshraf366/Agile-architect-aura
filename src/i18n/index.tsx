import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, string>;

const en: Dict = {
  // Brand
  "brand.name": "Quote Studio",
  "brand.tag": "Construction Supply OS",

  // Nav
  "nav.dashboard": "Dashboard",
  "nav.materials": "Materials",
  "nav.suppliers": "Suppliers",
  "nav.offers": "Supplier Offers",
  "nav.quotations": "Quotations",
  "nav.footer": "Prototype · localStorage",

  // Common
  "common.add": "Add",
  "common.save": "Save",
  "common.delete": "Delete",
  "common.edit": "Edit",
  "common.close": "Close",
  "common.search": "Search",
  "common.all": "All",
  "common.actions": "Actions",
  "common.created": "Created",
  "common.notes": "Notes",
  "common.reference": "Reference",
  "common.customer": "Customer",
  "common.destination": "Destination",
  "common.qty": "Qty",
  "common.unit": "Unit",
  "common.category": "Category",
  "common.name": "Name",
  "common.email": "Email",
  "common.sku": "SKU",
  "common.description": "Description",
  "common.loading": "Loading…",

  // Dashboard
  "dash.title": "Quote Studio",
  "dash.subtitle": "Intake supplier offers, compare with delivery cost, and generate professional construction quotations.",
  "dash.reset": "Reset demo",
  "dash.new": "New quotation",
  "dash.materials": "Materials",
  "dash.suppliers": "Suppliers",
  "dash.offers": "Supplier offers",
  "dash.quotations": "Quotations",
  "dash.flow.title": "How the flow works",
  "dash.flow.s1.t": "Maintain catalog",
  "dash.flow.s1.b": "Add construction materials with SKU, unit, category. Add suppliers with origin city, lead time and delivery rate (SAR/km).",
  "dash.flow.s2.t": "Intake supplier offers",
  "dash.flow.s2.b": "For each material, capture one or more supplier offers (unit price, MOQ, validity).",
  "dash.flow.s3.t": "Compare with delivery in mind",
  "dash.flow.s3.b": "Effective unit cost = price + (distance × SAR/km) ÷ qty. The system ranks suppliers automatically per project site.",
  "dash.flow.s4.t": "Select & generate",
  "dash.flow.s4.b": "Choose a supplier per line, set margin, then export the customer quotation as a branded PDF.",
  "dash.coverage.title": "Catalog coverage",
  "dash.coverage.body": "of materials have at least one supplier offer.",
  "dash.hero.eyebrow": "Built for construction procurement",

  // Materials
  "mat.title": "Materials",
  "mat.subtitle": "The catalog of items you sell. Each one can have multiple supplier offers.",
  "mat.add": "Add material",
  "mat.new": "New material",
  "mat.empty": "No materials yet.",
  "mat.col.offers": "Offers",

  // Suppliers
  "sup.title": "Suppliers",
  "sup.subtitle": "Each supplier has an origin city, a delivery rate (SAR/km) and a lead time. These drive the comparison logic.",
  "sup.add": "Add supplier",
  "sup.new": "New supplier",
  "sup.col.origin": "Origin",
  "sup.col.rate": "Delivery SAR/km",
  "sup.col.lead": "Lead time",
  "sup.col.offers": "Offers",

  // Offers
  "off.title": "Supplier Offers",
  "off.subtitle": "One row per (supplier, material) offer. The same material can have many offers across suppliers.",
  "off.intake": "Intake offer",
  "off.intake.title": "Intake supplier offer",
  "off.allMaterials": "All materials",
  "off.col.unit": "Unit price",
  "off.col.moq": "MOQ",
  "off.col.valid": "Valid until",
  "off.empty": "No offers.",

  // Quotations
  "qt.title": "Quotations",
  "qt.subtitle": "Build a quote: pick a destination, add lines, compare suppliers with delivery factored in, choose, and export.",
  "qt.new": "New quotation",
  "qt.new.title": "New quotation",
  "qt.create": "Create & open",
  "qt.col.lines": "Lines",
  "qt.empty": "No quotations yet. Create one to start.",
  "qt.placeholder": "ACME Construction",

  // Builder
  "qb.back": "All quotations",
  "qb.title": "Quotation",
  "qb.subtitle": "Add lines, compare suppliers with delivery factored in, choose, and export.",
  "qb.export": "Export PDF",
  "qb.addLine": "Add line",
  "qb.allAdded": "All materials already added.",
  "qb.warn.noSupplier": "Some lines have no supplier selected — they will be skipped.",
  "qb.toast.pdf": "PDF generated",
  "qb.notFound": "Quotation not found.",
  "qb.cost": "Cost (incl. delivery)",
  "qb.margin": "Margin",
  "qb.total": "Customer total",
  "qb.lineTotal": "Line total",
  "qb.via": "via",
  "qb.noSelected": "No supplier selected",
  "qb.suppliersAvail": "supplier(s) available",
  "qb.compare": "Supplier comparison · ranked by effective unit cost",
  "qb.useBest": "Use best",
  "qb.best": "BEST",
  "qb.from": "from",
  "qb.unitPrice": "Unit price",
  "qb.deliveryPerUnit": "Delivery /unit",
  "qb.effective": "Effective /unit",
  "qb.subtotal": "Subtotal",
  "qb.noOffers": "No supplier offers exist for this material yet.",

  // Currency labels (used inside text)
  "currency.perKm": "SAR/km",

  // Units
  "unit.pcs": "pcs",
  "unit.kg": "kg",
  "unit.m": "m",
  "unit.m²": "m²",
  "unit.m³": "m³",
  "unit.ton": "ton",
  "unit.box": "bag",

  // Categories
  "cat.Cement": "Cement",
  "cat.Concrete": "Concrete",
  "cat.Bricks & Blocks": "Bricks & Blocks",
  "cat.Reinforcement Steel": "Reinforcement Steel",
  "cat.Aggregates": "Aggregates",
  "cat.Finishing": "Finishing",

  // Cities
  "city.Cairo": "Riyadh",
  "city.Alexandria": "Jeddah",
  "city.Suez": "Dammam",

  // Suppliers (seed)
  "sup.sup_alarabia": "Al-Arabia Building Materials",
  "sup.sup_delta": "Delta Cement & Concrete",
  "sup.sup_nile": "Nile Steel & Bricks",

  // Materials (seed)
  "mat.mat_cement": "Portland Cement 50kg Bag",
  "mat.mat_cement.desc": "CEM I 42.5N — 50kg sack",
  "mat.mat_concrete": "Ready-Mix Concrete C30/37",
  "mat.mat_concrete.desc": "Pumpable, slump 120mm",
  "mat.mat_redbrick": "Red Clay Brick 25×12×6cm",
  "mat.mat_hollowblock": "Hollow Concrete Block 20cm",
  "mat.mat_rebar": "Steel Rebar Ø12mm",
  "mat.mat_rebar.desc": "B500B deformed bar",
  "mat.mat_sand": "Washed Building Sand",
  "mat.mat_gravel": "Crushed Gravel 20mm",
  "mat.mat_tiles": "Ceramic Floor Tiles 60×60",

  // Destinations (seed)
  "dest.dest_giza": "Riyadh North Site",
  "dest.dest_newcairo": "Riyadh Compound",
  "dest.dest_alex": "Jeddah Project",
  "dest.dest_sokhna": "NEOM Resort",
};

const ar: Dict = {
  "brand.name": "كوت ستوديو",
  "brand.tag": "نظام توريد الإنشاءات",

  "nav.dashboard": "لوحة التحكم",
  "nav.materials": "المواد",
  "nav.suppliers": "الموردون",
  "nav.offers": "عروض الموردين",
  "nav.quotations": "عروض الأسعار",
  "nav.footer": "نموذج أولي · تخزين محلي",

  "common.add": "إضافة",
  "common.save": "حفظ",
  "common.delete": "حذف",
  "common.edit": "تعديل",
  "common.close": "إغلاق",
  "common.search": "بحث",
  "common.all": "الكل",
  "common.actions": "إجراءات",
  "common.created": "تاريخ الإنشاء",
  "common.notes": "ملاحظات",
  "common.reference": "المرجع",
  "common.customer": "العميل",
  "common.destination": "الوجهة",
  "common.qty": "الكمية",
  "common.unit": "الوحدة",
  "common.category": "الفئة",
  "common.name": "الاسم",
  "common.email": "البريد",
  "common.sku": "كود الصنف",
  "common.description": "الوصف",
  "common.loading": "جارٍ التحميل…",

  "dash.title": "كوت ستوديو",
  "dash.subtitle": "استقبل عروض الموردين، قارن بينها مع حساب تكلفة التوصيل، وأنشئ عروض أسعار احترافية لقطاع الإنشاءات.",
  "dash.reset": "إعادة تعيين",
  "dash.new": "عرض سعر جديد",
  "dash.materials": "المواد",
  "dash.suppliers": "الموردون",
  "dash.offers": "عروض الموردين",
  "dash.quotations": "عروض الأسعار",
  "dash.flow.title": "خطوات سير العمل",
  "dash.flow.s1.t": "أنشئ كتالوج المواد",
  "dash.flow.s1.b": "أضف مواد البناء بالكود والوحدة والفئة. أضف الموردين بمدينة المصدر ومدة التوريد وسعر التوصيل (ريال/كم).",
  "dash.flow.s2.t": "استقبل عروض الموردين",
  "dash.flow.s2.b": "لكل مادة، سجّل عرضًا أو أكثر من الموردين (السعر، أقل كمية، تاريخ الصلاحية).",
  "dash.flow.s3.t": "قارن مع حساب التوصيل",
  "dash.flow.s3.b": "التكلفة الفعلية للوحدة = السعر + (المسافة × ريال/كم) ÷ الكمية. النظام يرتب الموردين تلقائيًا حسب موقع المشروع.",
  "dash.flow.s4.t": "اختر وأصدر",
  "dash.flow.s4.b": "اختر المورد لكل بند، حدد هامش الربح، ثم صدّر عرض السعر كملف PDF احترافي.",
  "dash.coverage.title": "تغطية الكتالوج",
  "dash.coverage.body": "من المواد لها عرض واحد على الأقل من المورد.",
  "dash.hero.eyebrow": "مصمم لإدارة مشتريات الإنشاءات",

  "mat.title": "المواد",
  "mat.subtitle": "كتالوج الأصناف اللي بتبيعها. كل صنف يقدر يكون له أكثر من عرض من موردين مختلفين.",
  "mat.add": "إضافة مادة",
  "mat.new": "مادة جديدة",
  "mat.empty": "لا توجد مواد بعد.",
  "mat.col.offers": "العروض",

  "sup.title": "الموردون",
  "sup.subtitle": "كل مورد له مدينة مصدر، سعر توصيل (ريال/كم) ومدة توريد. هذي البيانات بتحدد منطق المقارنة.",
  "sup.add": "إضافة مورد",
  "sup.new": "مورد جديد",
  "sup.col.origin": "المصدر",
  "sup.col.rate": "سعر التوصيل ريال/كم",
  "sup.col.lead": "مدة التوريد",
  "sup.col.offers": "العروض",

  "off.title": "عروض الموردين",
  "off.subtitle": "صف لكل (مورد، مادة). نفس المادة ممكن يكون لها عروض كتيرة من موردين مختلفين.",
  "off.intake": "إضافة عرض",
  "off.intake.title": "تسجيل عرض مورد",
  "off.allMaterials": "كل المواد",
  "off.col.unit": "سعر الوحدة",
  "off.col.moq": "أقل كمية",
  "off.col.valid": "صالح حتى",
  "off.empty": "لا توجد عروض.",

  "qt.title": "عروض الأسعار",
  "qt.subtitle": "أنشئ عرض سعر: حدد الوجهة، أضف بنود، قارن الموردين مع التوصيل، اختر، وصدّر.",
  "qt.new": "عرض جديد",
  "qt.new.title": "عرض سعر جديد",
  "qt.create": "إنشاء وفتح",
  "qt.col.lines": "البنود",
  "qt.empty": "لا توجد عروض. أنشئ واحدًا للبدء.",
  "qt.placeholder": "مثال: شركة المقاولون العرب",

  "qb.back": "كل العروض",
  "qb.title": "عرض سعر",
  "qb.subtitle": "أضف البنود، قارن الموردين مع تكلفة التوصيل، اختر، وصدّر.",
  "qb.export": "تصدير PDF",
  "qb.addLine": "إضافة بند",
  "qb.allAdded": "كل المواد تم إضافتها.",
  "qb.warn.noSupplier": "بعض البنود ليس لها مورد محدد — سيتم تخطيها.",
  "qb.toast.pdf": "تم إنشاء ملف PDF",
  "qb.notFound": "عرض السعر غير موجود.",
  "qb.cost": "التكلفة (شاملة التوصيل)",
  "qb.margin": "هامش الربح",
  "qb.total": "إجمالي العميل",
  "qb.lineTotal": "إجمالي البند",
  "qb.via": "عن طريق",
  "qb.noSelected": "لم يتم اختيار مورد",
  "qb.suppliersAvail": "مورد متاح",
  "qb.compare": "مقارنة الموردين · مرتبة حسب التكلفة الفعلية للوحدة",
  "qb.useBest": "اختر الأفضل",
  "qb.best": "الأفضل",
  "qb.from": "من",
  "qb.unitPrice": "سعر الوحدة",
  "qb.deliveryPerUnit": "التوصيل/وحدة",
  "qb.effective": "الفعلي/وحدة",
  "qb.subtotal": "الإجمالي الفرعي",
  "qb.noOffers": "لا توجد عروض موردين لهذه المادة بعد.",

  "currency.perKm": "ريال/كم",

  // Units
  "unit.pcs": "قطعة",
  "unit.kg": "كجم",
  "unit.m": "متر",
  "unit.m²": "م²",
  "unit.m³": "م³",
  "unit.ton": "طن",
  "unit.box": "شيكارة",

  // Categories
  "cat.Cement": "أسمنت",
  "cat.Concrete": "خرسانة",
  "cat.Bricks & Blocks": "طوب وبلوك",
  "cat.Reinforcement Steel": "حديد تسليح",
  "cat.Aggregates": "ركام ورمل",
  "cat.Finishing": "تشطيبات",

  // Cities
  "city.Cairo": "الرياض",
  "city.Alexandria": "جدة",
  "city.Suez": "الدمام",

  // Suppliers (seed)
  "sup.sup_alarabia": "العربية لمواد البناء",
  "sup.sup_delta": "دلتا للأسمنت والخرسانة",
  "sup.sup_nile": "النيل للحديد والطوب",

  // Materials (seed)
  "mat.mat_cement": "شيكارة أسمنت بورتلاندي ٥٠ كجم",
  "mat.mat_cement.desc": "أسمنت CEM I 42.5N — شيكارة ٥٠ كجم",
  "mat.mat_concrete": "خرسانة جاهزة C30/37",
  "mat.mat_concrete.desc": "قابلة للضخ، هبوط ١٢٠مم",
  "mat.mat_redbrick": "طوب أحمر طفلي ٢٥×١٢×٦ سم",
  "mat.mat_hollowblock": "بلوك خرساني مفرغ ٢٠ سم",
  "mat.mat_rebar": "حديد تسليح Ø١٢ مم",
  "mat.mat_rebar.desc": "حديد مشرشر B500B",
  "mat.mat_sand": "رمل بناء مغسول",
  "mat.mat_gravel": "زلط مكسر ٢٠ مم",
  "mat.mat_tiles": "بلاط سيراميك أرضيات ٦٠×٦٠",

  // Destinations (seed)
  "dest.dest_giza": "موقع شمال الرياض",
  "dest.dest_newcairo": "مجمع الرياض السكني",
  "dest.dest_alex": "مشروع جدة",
  "dest.dest_sokhna": "منتجع نيوم",
};

const dictionaries: Record<Lang, Dict> = { en, ar };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  tn: (key: string, fallback: string) => string;
  dir: "ltr" | "rtl";
}

const Ctx = createContext<I18nCtx | null>(null);

const STORAGE_KEY = "qs_lang";

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    return saved === "ar" || saved === "en" ? saved : "en";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback((key: string) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key, [lang]);

  /** Translate a dynamic name (material/supplier/destination/category/city/unit).
   *  Returns the dictionary value for the key if it exists in the *current* language,
   *  otherwise the provided fallback (typically the raw seed/English value). */
  const tn = useCallback(
    (key: string, fallback: string) => dictionaries[lang][key] ?? fallback,
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t, tn, dir }), [lang, setLang, t, tn, dir]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
