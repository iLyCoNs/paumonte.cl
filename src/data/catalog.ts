export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function assetPath(path: string): string {
  if (!path) return "";
  if (path.startsWith("data:") || path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_PATH}${normalized}`;
}

export type ScentFamily = "Gourmand" | "Floral" | "Fresco Cítrico" | "Amaderado";

export type ProductStatus =
  | "disponible"
  | "ultimas_unidades"
  | "agotado"
  | "proximamente"
  | "oculto";

export interface Fragrance {
  id: string;
  name: string;
  family: ScentFamily;
  notes: string[];
  mood: string;
  waxColor: string;
  intensity: number; // 1 to 5
  limitedEdition?: boolean;
  available?: boolean;
}

export type ProductCategory =
  | "Wax Melts"
  | "Discovery Sets"
  | "Kits & Quemadores"
  | "Edición Limitada";

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  families: ScentFamily[];
  price: number;
  compareAtPrice?: number;
  badge?: string;
  weightOrSize: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  status: ProductStatus;
  stock: number | null; // null means unlimited / made-to-order
  requiresScentSelection?: boolean;
  scentIds?: string[];
  requiresFinishSelection?: boolean;
  finishIds?: string[];
  promoEligible2x10k?: boolean;
  featured?: boolean;
  isReferential?: boolean;
}

export interface WarmerFinish {
  id: string;
  name: string;
  hex: string;
  note: string;
  available?: boolean;
}

export type CampaignPresetId =
  | "normal"
  | "black_friday"
  | "navidad"
  | "cyber_monday"
  | "dia_mama"
  | "san_valentin"
  | "otono_invierno";

export type SeasonalEffect =
  | "none"
  | "sparkles"
  | "snow"
  | "cyber_glow"
  | "petals"
  | "autumn";

export type HeroShowcaseMode = "single" | "carousel" | "hidden";
export type HeroShowcaseTransition = "fade" | "slide";
export type HeroShowcaseAspect = "portrait" | "square" | "landscape";
export type HeroShowcaseShape = "rounded" | "arch" | "sharp";
export type HeroTextAlign = "left" | "center";
export type HeroLayoutOrder = "text_first" | "media_first";
export type HeroPaddingSize = "compact" | "normal" | "spacious";

export interface SiteConfig {
  activeCampaignId: CampaignPresetId;
  seasonalEffect: SeasonalEffect;
  announcementVisible: boolean;
  announcementBadge: string;
  announcementText: string;
  announcementHighlight: string;
  headerBadgeText: string;
  heroEyebrow: string;
  heroEyebrowVisible?: boolean;
  heroTitle: string;
  heroTitleHighlight: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroPrimaryBtnTarget?: string;
  heroSecondaryCta: string;
  heroSecondaryBtnVisible?: boolean;
  heroPillars: [string, string, string];
  heroPillarsVisible?: boolean;
  heroShowPillarsStrip?: boolean;
  heroShowcaseBadge: string;
  heroShowcaseTitle: string;
  heroShowcaseSubtitle: string;
  heroShowcaseMode?: HeroShowcaseMode;
  heroShowcaseImages?: string[];
  heroShowcaseIntervalSec?: number;
  heroShowcaseTransition?: HeroShowcaseTransition;
  heroShowcaseAspect?: HeroShowcaseAspect;
  heroShowcaseShape?: HeroShowcaseShape;
  heroShowcaseShowOverlay?: boolean;
  heroShowSeal?: boolean;
  heroTextAlign?: HeroTextAlign;
  heroLayoutOrder?: HeroLayoutOrder;
  heroPaddingY?: HeroPaddingSize;
  heroBgOverrideHex?: string;
  heroBgBlurGlow?: boolean;
  heroVideoEnabled: boolean;
  heroVideoUrl: string;
  heroMobileVideoUrl: string;
  heroVideoOpacity: number;
  countdownEnabled: boolean;
  countdownLabel: string;
  countdownEndsAt: string;
  duoPromoEnabled: boolean;
  duoPromoPrice: number;
  duoPromoTitle: string;
  duoPromoSubtitle: string;
  globalDiscountPercent: number;
  pickupLocation: string;
  pickupHours: string;
  localDispatchNote: string;
  regionShippingNote: string;
  googleReviewUrl?: string;
}

export interface CatalogState {
  products: Product[];
  fragrances: Fragrance[];
  finishes: WarmerFinish[];
  siteConfig: SiteConfig;
  updatedAt: string;
}

export const PRODUCT_STATUS_META: Record<
  ProductStatus,
  { label: string; description: string; badgeBg: string; badgeText: string }
> = {
  disponible: {
    label: "Disponible",
    description: "Visible y habilitado para agregar al carrito",
    badgeBg: "bg-[#485C34]/15",
    badgeText: "text-[#2D3510]",
  },
  ultimas_unidades: {
    label: "Últimas unidades",
    description: "En venta con aviso de stock limitado",
    badgeBg: "bg-[#E29242]/20",
    badgeText: "text-[#8A4D10]",
  },
  agotado: {
    label: "Agotado",
    description: "Visible en tienda pero bloqueado para compra",
    badgeBg: "bg-[#E1725D]/20",
    badgeText: "text-[#9C3321]",
  },
  proximamente: {
    label: "Próximamente",
    description: "Visible como adelanto con aviso por WhatsApp",
    badgeBg: "bg-[#3182A1]/15",
    badgeText: "text-[#1E5C75]",
  },
  oculto: {
    label: "Oculto / Borrador",
    description: "Solo visible en el panel de administración",
    badgeBg: "bg-[#3D251E]/10",
    badgeText: "text-[#5E5247]",
  },
};

export const BRAND_CONFIG = {
  name: "Paumonté",
  tagline: "Perfumería artesanal para el hogar",
  location: "Alerce, Puerto Montt · Región de Los Lagos, Chile",
  pickupLocation: "Salón de Belleza Nicole — Av. Presidente Ibáñez #432, Puerto Montt",
  whatsappNumber: "56962461811",
  whatsappDisplay: "+56 9 6246 1811",
  instagramHandle: "@paumonte.cl",
  instagramUrl: "https://www.instagram.com/paumonte.cl/",
  pillars: [
    "Flores que inspiran",
    "Hojas que renuevan",
    "Aromas que acompañan",
  ],
};

export const WARMER_FINISHES: WarmerFinish[] = [
  {
    id: "turquesa-ceramico",
    name: "Turquesa Glaseado",
    hex: "#3182A1",
    note: "Cerámica esmaltada azul petróleo protagonista de Paumonté",
    available: true,
  },
  {
    id: "crema-ceramico",
    name: "Crema Cerámico",
    hex: "#EFEAE0",
    note: "Acabado cerámico luminoso ideal para espacios cálidos y minimalistas",
    available: true,
  },
  {
    id: "mostaza-ambar",
    name: "Mostaza / Ámbar Glaseado",
    hex: "#A77C20",
    note: "Esmalte ocre cálido de estilo artesanal y acogedor",
    available: true,
  },
];

export const FRAGRANCES: Fragrance[] = [
  {
    id: "mandarina-cake",
    name: "Mandarina Cake",
    family: "Gourmand",
    notes: ["Mandarina dulce", "Bizcocho tibio", "Vainilla suave"],
    mood: "Luminoso, cítrico-dulce y alegre para tardes en casa",
    waxColor: "#E59647",
    intensity: 4,
    available: true,
  },
  {
    id: "vainilla-rosa-bulgara",
    name: "Vainilla & Rosa Búlgara",
    family: "Floral",
    notes: ["Rosa búlgara", "Vainilla cremosa", "Almizcle limpio"],
    mood: "Envolvente, delicado y romántico con estética botánica",
    waxColor: "#E1725D",
    intensity: 4,
    available: true,
  },
  {
    id: "cafe-caramelo",
    name: "Café Caramelo",
    family: "Gourmand",
    notes: ["Espresso tostado", "Caramelo dorado", "Crema tibia"],
    mood: "Intenso y reconfortante como cafetería artesanal en día lluvioso",
    waxColor: "#6B442E",
    intensity: 5,
    available: true,
  },
  {
    id: "ambre-sandal",
    name: "Ambre Sandal",
    family: "Amaderado",
    notes: ["Ámbar dorado", "Sándalo cremoso", "Maderas nobles"],
    mood: "Sofisticado, sereno y cálido para rituales nocturnos",
    waxColor: "#D6B78D",
    intensity: 4,
    available: true,
  },
  {
    id: "manzana-canela-cookies",
    name: "Manzana Canela & Cookies",
    family: "Gourmand",
    notes: ["Manzana horneada", "Canela molida", "Galleta artesanal"],
    mood: "Hogareño y festivo; aroma a repostería recién salida del horno",
    waxColor: "#C16F23",
    intensity: 5,
    limitedEdition: true,
    available: true,
  },
  {
    id: "pino-naranja-canela",
    name: "Pino, Naranja Dulce & Canela",
    family: "Fresco Cítrico",
    notes: ["Pino del sur", "Naranja dulce", "Especias cálidas"],
    mood: "Bosque húmedo del sur equilibrado con cítricos especiados",
    waxColor: "#485C34",
    intensity: 4,
    limitedEdition: true,
    available: true,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "pouch-100g",
    slug: "wax-melts-pouch-100g",
    name: "Wax Melts Pouch 100 g",
    subtitle: "100% cera vegetal · Moldeados a mano",
    category: "Wax Melts",
    families: ["Gourmand", "Floral", "Fresco Cítrico", "Amaderado"],
    price: 5990,
    compareAtPrice: 7990,
    badge: "Promo 2 × $10.000",
    weightOrSize: "100 g (12–16 piezas aprox.)",
    description:
      "Nuestra presentación estrella en bolsa kraft doypack sellada con cinta satinada. Figuras botánicas y artesanales de cera de soya sin llama directa ni hollín.",
    highlights: [
      "100% cera vegetal ecológica de larga duración",
      "Aroma intenso desde los primeros minutos",
      "Combina 2 pouches por $10.000 CLP automáticamente en tu carrito",
    ],
    image: "/images/pouch-wax-melts.jpg",
    imageAlt: "Pouch kraft 100g de wax melts artesanales Paumonté con cinta satinada",
    status: "disponible",
    stock: 25,
    requiresScentSelection: true,
    promoEligible2x10k: true,
    featured: true,
  },
  {
    id: "discovery-set-4",
    slug: "discovery-set-4-aromas",
    name: "Discovery Set · 4 Aromas",
    subtitle: "Explora nuestras 4 familias olfativas",
    category: "Discovery Sets",
    families: ["Gourmand", "Floral", "Fresco Cítrico", "Amaderado"],
    price: 3490,
    compareAtPrice: 4990,
    badge: "Favorito para regalar",
    weightOrSize: "4 sobrecitos de ~20 g c/u",
    description:
      "Caja kraft con ventana y lazo satinado pensada para descubrir cuál es tu firma aromática antes de elegir tu pouch grande.",
    highlights: [
      "Incluye muestras de Gourmand, Floral, Fresco Cítrico y Amaderado",
      "Empaque listo para regalar con cinta satinada crema",
      "Más de 30 horas combinadas de aromatización",
    ],
    image: "/images/discovery-set-4.jpg",
    imageAlt: "Caja regalo Discovery Set de 4 aromas en papel kraft con cinta crema",
    status: "disponible",
    stock: 18,
    featured: true,
  },
  {
    id: "discovery-set-8",
    slug: "discovery-set-8-aromas",
    name: "Discovery Set Deluxe · 8 Aromas",
    subtitle: "Experiencia completa de la colección Paumonté",
    category: "Discovery Sets",
    families: ["Gourmand", "Floral", "Fresco Cítrico", "Amaderado"],
    price: 6490,
    compareAtPrice: 8990,
    badge: "Colección Completa",
    weightOrSize: "8 sobrecitos de ~20 g c/u",
    description:
      "Nuestra caja de degustación extendida con ocho mini formatos surtidos incluyendo aromas clásicos y ediciones de temporada.",
    highlights: [
      "Recorre todas las notas de la marca en una sola caja",
      "Ideal para regalos corporativos, cumpleaños y anfitrionas",
      "Incluye guía impresa de notas olfativas",
    ],
    image: "/images/discovery-set-8.jpg",
    imageAlt: "Caja Discovery Set Deluxe de 8 aromas surtidos en papel kraft",
    status: "disponible",
    stock: 12,
    featured: true,
    isReferential: true,
  },
  {
    id: "kit-inicio",
    slug: "kit-de-inicio-completo",
    name: "Kit de Inicio Completo",
    subtitle: "Quemador cerámico + Pouch 100 g + 2 velitas tealight",
    category: "Kits & Quemadores",
    families: ["Gourmand", "Floral", "Fresco Cítrico", "Amaderado"],
    price: 9990,
    compareAtPrice: 12990,
    badge: "Más Vendido",
    weightOrSize: "Set completo listo para usar",
    description:
      "Todo lo que necesitas para empezar tu ritual aromático hoy mismo: elige el acabado de tu quemador cerámico y tu fragancia favorita.",
    highlights: [
      "Quemador cerámico artesanal a elección",
      "Pouch de 100 g de cera vegetal con aroma a elección",
      "Incluye 2 velitas tealight sin aroma de regalo",
    ],
    image: "/images/kit-inicio.jpg",
    imageAlt: "Kit de inicio Paumonté con quemador cerámico, pouch kraft y velitas tealight",
    status: "disponible",
    stock: 10,
    requiresScentSelection: true,
    requiresFinishSelection: true,
    featured: true,
  },
  {
    id: "quemador-ceramico",
    slug: "quemador-ceramico-artesanal",
    name: "Quemador Cerámico Artesanal",
    subtitle: "Diseño esmaltado con difusor de calor uniforme",
    category: "Kits & Quemadores",
    families: ["Amaderado", "Floral"],
    price: 5490,
    compareAtPrice: 6990,
    badge: "3 Acabados",
    weightOrSize: "10,5 cm alto · Incluye 2 tealights",
    description:
      "Quemador de cerámica esmaltada pensado para fundir suavemente tus wax melts sin quemar los aceites aromáticos.",
    highlights: [
      "Disponible en Turquesa Glaseado, Crema Cerámico y Mostaza Glaseado",
      "Plato superior amplio de fácil limpieza en frío",
      "Compatible con todo formato de wax melts",
    ],
    image: "/images/quemadores-ceramicos.jpg",
    imageAlt: "Quemador cerámico turquesa Paumonté junto a cajas kraft",
    status: "disponible",
    stock: 14,
    requiresFinishSelection: true,
  },
  {
    id: "pouch-navidad-edicion",
    slug: "wax-melts-edicion-limitada",
    name: "Wax Melts · Edición Limitada",
    subtitle: "Fragancias estacionales de invierno y festivas",
    category: "Edición Limitada",
    families: ["Gourmand", "Fresco Cítrico"],
    price: 5990,
    compareAtPrice: 7990,
    badge: "Stock Limitado",
    weightOrSize: "100 g · Moldes temáticos",
    description:
      "Lote pequeño hecho a mano con nuestros blends especiales de temporada: Manzana Canela & Cookies o Pino, Naranja Dulce & Canela.",
    highlights: [
      "Cera vegetal con pigmentos minerales suaves",
      "También califica en la promo 2 × $10.000 CLP",
      "Presentación con lazo satinado crema",
    ],
    image: "/images/edicion-limitada.jpg",
    imageAlt: "Pouch Edición Limitada de wax melts artesanales Paumonté",
    status: "ultimas_unidades",
    stock: 6,
    requiresScentSelection: true,
    promoEligible2x10k: true,
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  activeCampaignId: "normal",
  seasonalEffect: "none",
  announcementVisible: true,
  announcementBadge: "Alerce, Puerto Montt",
  announcementText: "Retiro gratis en Puerto Montt ·",
  announcementHighlight: "Promo 2 Pouches 100 g × $10.000 CLP",
  headerBadgeText: "Perfumería artesanal",
  heroEyebrow: "Envíos a todo Chile · Retiro gratis Puerto Montt",
  heroEyebrowVisible: true,
  heroTitle: "Wax Melts y bombones de cera que",
  heroTitleHighlight: "perfuman tu hogar",
  heroSubtitle:
    "Productos aromáticos para el hogar en 100% cera vegetal: la alternativa limpia a las velas aromáticas, sin humo ni hollín. Aromas intensos para todo Chile desde nuestro taller en Alerce, Puerto Montt.",
  heroPrimaryCta: "Explorar catálogo",
  heroPrimaryBtnTarget: "#catalogo",
  heroSecondaryCta: "Armar Duo Promo",
  heroSecondaryBtnVisible: true,
  heroPillars: [
    "Flores que inspiran",
    "Hojas que renuevan",
    "Aromas que acompañan",
  ],
  heroPillarsVisible: true,
  heroShowPillarsStrip: true,
  heroShowcaseBadge: "Ritual Botánico",
  heroShowcaseTitle: "Funde suavemente, perfuma por horas",
  heroShowcaseSubtitle: "Sin llama directa · Sin hollín · 100% cera vegetal",
  heroShowcaseMode: "single",
  heroShowcaseImages: ["/images/hero-ritual.jpg"],
  heroShowcaseIntervalSec: 4,
  heroShowcaseTransition: "fade",
  heroShowcaseAspect: "portrait",
  heroShowcaseShape: "rounded",
  heroShowcaseShowOverlay: true,
  heroShowSeal: true,
  heroTextAlign: "left",
  heroLayoutOrder: "text_first",
  heroPaddingY: "normal",
  heroBgOverrideHex: "",
  heroBgBlurGlow: true,
  heroVideoEnabled: true,
  heroVideoUrl:
    "https://github.com/iLyCoNs/paumonte.cl/releases/download/videos/wax_navidad.mp4",
  heroMobileVideoUrl:
    "https://github.com/iLyCoNs/paumonte.cl/releases/download/videos/vertical_navida.mp4",
  heroVideoOpacity: 40,
  countdownEnabled: false,
  countdownLabel: "Oferta termina en",
  countdownEndsAt: "",
  duoPromoEnabled: true,
  duoPromoPrice: 10000,
  duoPromoTitle: "Combina 2 Pouches 100 g",
  duoPromoSubtitle:
    "Mezcla dos fragancias (o repite tu favorita) y llévate el par a precio especial de campaña.",
  globalDiscountPercent: 0,
  pickupLocation: BRAND_CONFIG.pickupLocation,
  pickupHours: "Martes a Sábado · 10:30 a 19:30 hrs (previa coordinación)",
  localDispatchNote:
    "Puerto Montt y Alerce · Coordinamos horario exacto de entrega",
  regionShippingNote:
    "Todo Chile · Despacho vía Starken / Chilexpress desde Puerto Montt",
  googleReviewUrl: "",
};

export const DEFAULT_CATALOG_STATE: CatalogState = {
  products: PRODUCTS,
  fragrances: FRAGRANCES,
  finishes: WARMER_FINISHES,
  siteConfig: DEFAULT_SITE_CONFIG,
  updatedAt: "2026-12-01T00:00:00.000Z",
};

export function formatCLP(value: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function isProductPurchasable(product: Product): boolean {
  if (
    product.status === "agotado" ||
    product.status === "proximamente" ||
    product.status === "oculto"
  ) {
    return false;
  }
  if (product.stock !== null && product.stock <= 0) {
    return false;
  }
  return true;
}

export function getProductScentOptions(
  product: Pick<Product, "category" | "scentIds"> | null | undefined,
  fragrances: Fragrance[]
): Fragrance[] {
  const active = fragrances.filter((f) => f.available !== false);
  const basePool = active.length > 0 ? active : fragrances;
  if (!product) return basePool;

  if (Array.isArray(product.scentIds) && product.scentIds.length > 0) {
    const allowed = new Set(product.scentIds);
    const matched = basePool.filter((f) => allowed.has(f.id));
    if (matched.length > 0) return matched;
  }

  if (product.category === "Edición Limitada") {
    const limited = basePool.filter((f) => f.limitedEdition);
    if (limited.length > 0) return limited;
  }

  return basePool;
}

export function getProductFinishOptions(
  product: Pick<Product, "finishIds"> | null | undefined,
  finishes: WarmerFinish[]
): WarmerFinish[] {
  const active = finishes.filter((w) => w.available !== false);
  const basePool = active.length > 0 ? active : finishes;
  if (!product) return basePool;

  if (Array.isArray(product.finishIds) && product.finishIds.length > 0) {
    const allowed = new Set(product.finishIds);
    const matched = basePool.filter((w) => allowed.has(w.id));
    if (matched.length > 0) return matched;
  }

  return basePool;
}
