export type MaterialCategory =
  | "Ceras y Aditivos"
  | "Esencias y Aromas"
  | "Envases y Empaque"
  | "Quemadores y Velas"
  | "Etiquetas y Decoración"
  | "Otro";

export type MaterialPurchaseStatus =
  | "por_comprar"
  | "comprado"
  | "en_stock"
  | "agotado";

export interface WorkshopMaterial {
  id: string;
  name: string;
  category: MaterialCategory;
  purchaseStatus: MaterialPurchaseStatus;
  currentQty: number;
  minQty: number;
  unit: string;
  qtyToBuy: number;
  totalPurchaseCost: number;
  supplier: string;
  notes: string;
  lastPurchasedAt?: string;
  updatedAt: string;
}

export interface WorkshopState {
  materials: WorkshopMaterial[];
  updatedAt: string;
}

export const MATERIAL_CATEGORIES: MaterialCategory[] = [
  "Ceras y Aditivos",
  "Esencias y Aromas",
  "Envases y Empaque",
  "Quemadores y Velas",
  "Etiquetas y Decoración",
  "Otro",
];

export const MATERIAL_UNITS = [
  "unidades",
  "kg",
  "g",
  "L",
  "ml",
  "rollos",
  "cajas",
  "bolsas",
] as const;

export const MATERIAL_STATUS_META: Record<
  MaterialPurchaseStatus,
  { label: string; bg: string; text: string }
> = {
  por_comprar: {
    label: "Por comprar",
    bg: "bg-[#E29242]/20",
    text: "text-[#8A4D10]",
  },
  comprado: {
    label: "Comprado",
    bg: "bg-[#3182A1]/18",
    text: "text-[#1E5C75]",
  },
  en_stock: {
    label: "En stock",
    bg: "bg-[#485C34]/20",
    text: "text-[#1F350B]",
  },
  agotado: {
    label: "Agotado",
    bg: "bg-[#E1725D]/22",
    text: "text-[#9C3321]",
  },
};

export const DEFAULT_WORKSHOP_MATERIALS: WorkshopMaterial[] = [
  {
    id: "mat-cera-soya",
    name: "Cera de soya vegetal (alto punto de fusión)",
    category: "Ceras y Aditivos",
    purchaseStatus: "en_stock",
    currentQty: 5,
    minQty: 2,
    unit: "kg",
    qtyToBuy: 5,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Base principal para wax melts moldeados a mano",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-pouch-kraft",
    name: "Bolsas Pouch Kraft Doypack con ventana",
    category: "Envases y Empaque",
    purchaseStatus: "por_comprar",
    currentQty: 25,
    minQty: 20,
    unit: "unidades",
    qtyToBuy: 100,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Formato 100 g para Pouches clásicos y edición limitada",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-cajas-discovery",
    name: "Cajas kraft con ventana para Discovery Sets",
    category: "Envases y Empaque",
    purchaseStatus: "en_stock",
    currentQty: 30,
    minQty: 15,
    unit: "unidades",
    qtyToBuy: 50,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Para sets de 4 y 8 aromas",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-cinta-crema",
    name: "Cinta satinada crema (terminación regalo)",
    category: "Etiquetas y Decoración",
    purchaseStatus: "en_stock",
    currentQty: 2,
    minQty: 1,
    unit: "rollos",
    qtyToBuy: 3,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Para moños en pouches y cajas Discovery",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-esencias",
    name: "Esencias aromáticas concentradas (Mandarina, Rosa, Café, Ámbar)",
    category: "Esencias y Aromas",
    purchaseStatus: "por_comprar",
    currentQty: 250,
    minQty: 100,
    unit: "ml",
    qtyToBuy: 500,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Reponer aromas de mayor rotación y blends navideños",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-velitas-tealight",
    name: "Velitas Tealight sin aroma",
    category: "Quemadores y Velas",
    purchaseStatus: "en_stock",
    currentQty: 40,
    minQty: 20,
    unit: "unidades",
    qtyToBuy: 100,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "2 velitas incluidas por cada Kit de Inicio y Quemador",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-quemadores-ceramica",
    name: "Quemadores cerámicos (Turquesa, Crema, Mostaza)",
    category: "Quemadores y Velas",
    purchaseStatus: "en_stock",
    currentQty: 18,
    minQty: 8,
    unit: "unidades",
    qtyToBuy: 20,
    totalPurchaseCost: 0,
    supplier: "Por definir",
    notes: "Base cerámica para Kits de Inicio y venta individual",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "mat-etiquetas-paumonte",
    name: "Etiquetas circulares / adhesivos logo Paumonté",
    category: "Etiquetas y Decoración",
    purchaseStatus: "por_comprar",
    currentQty: 40,
    minQty: 30,
    unit: "unidades",
    qtyToBuy: 200,
    totalPurchaseCost: 0,
    supplier: "Imprenta local",
    notes: "Sellos frontales para bolsas y cajas kraft",
    updatedAt: "2026-12-01T00:00:00.000Z",
  },
];

export const DEFAULT_WORKSHOP_STATE: WorkshopState = {
  materials: DEFAULT_WORKSHOP_MATERIALS,
  updatedAt: "2026-12-01T00:00:00.000Z",
};
