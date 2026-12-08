import {
  CampaignPresetId,
  DEFAULT_SITE_CONFIG,
  HeroLayoutOrder,
  HeroPaddingSize,
  HeroShowcaseAspect,
  HeroShowcaseMode,
  HeroShowcaseShape,
  HeroShowcaseTransition,
  HeroTextAlign,
  SeasonalEffect,
  SiteConfig,
  formatCLP,
  type Product,
} from "@/data/catalog";

export interface CampaignThemeVisuals {
  announcementBgHex: string;
  announcementTextHex: string;
  announcementAccentHex: string;
  heroBgHex: string;
  heroBgCss: string;
  heroEyebrowBgCss: string;
  heroEyebrowTextHex: string;
  heroEyebrowBorderHex: string;
  heroTitleHex: string;
  heroHighlightHex: string;
  heroSubtitleHex: string;
  heroPrimaryBtnBgHex: string;
  heroPrimaryBtnTextHex: string;
  heroSecondaryBtnBgCss: string;
  heroSecondaryBtnBorderHex: string;
  heroSecondaryBtnTextHex: string;
  heroTrustHex: string;
  heroShowcaseBorderHex: string;
  duoBannerBgHex: string;
  isDarkHero: boolean;
}

export interface CampaignPreset {
  id: CampaignPresetId;
  name: string;
  shortLabel: string;
  description: string;
  previewSwatch: string;
  recommendedDaysDuration: number;
  dateRuleLabel: string;
  patch: Omit<
    SiteConfig,
    | "pickupLocation"
    | "pickupHours"
    | "localDispatchNote"
    | "regionShippingNote"
    | "googleReviewUrl"
    | "countdownEndsAt"
    | "heroEyebrowVisible"
    | "heroPrimaryBtnTarget"
    | "heroSecondaryBtnVisible"
    | "heroPillarsVisible"
    | "heroShowPillarsStrip"
    | "heroShowcaseMode"
    | "heroShowcaseImages"
    | "heroShowcaseIntervalSec"
    | "heroShowcaseTransition"
    | "heroShowcaseAspect"
    | "heroShowcaseShape"
    | "heroShowcaseShowOverlay"
    | "heroShowSeal"
    | "heroTextAlign"
    | "heroLayoutOrder"
    | "heroPaddingY"
    | "heroBgOverrideHex"
    | "heroBgBlurGlow"
    | "heroVideoEnabled"
    | "heroVideoUrl"
    | "heroMobileVideoUrl"
    | "heroVideoOpacity"
  >;
  visuals: CampaignThemeVisuals;
}

export const CHILE_TIMEZONE = "America/Santiago";

const chileDatePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: CHILE_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const chileReadableDateFormatter = new Intl.DateTimeFormat("es-CL", {
  timeZone: CHILE_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getChileDateParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  const parts = chileDatePartsFormatter.formatToParts(date);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = Number(part.value);
    }
  }
  return {
    year: map.year || date.getUTCFullYear(),
    month: map.month || date.getUTCMonth() + 1,
    day: map.day || date.getUTCDate(),
    hour: map.hour ?? 0,
    minute: map.minute ?? 0,
    second: map.second ?? 0,
  };
}

export function chileLocalToUtcMs(
  year: number,
  month: number,
  day: number,
  hour = 23,
  minute = 59,
  second = 59
): number {
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  let utcMs = targetAsUtc;
  for (let i = 0; i < 2; i++) {
    const parts = getChileDateParts(new Date(utcMs));
    const wallAsUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      0
    );
    const diff = targetAsUtc - wallAsUtc;
    utcMs += diff;
    if (diff === 0) break;
  }
  return utcMs;
}

function nthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number
): number {
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  daysToAdd: number
): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(year, month - 1, day + daysToAdd));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

function getCampaignEndUtcMsForYear(
  campaignId: CampaignPresetId,
  year: number
): number | null {
  switch (campaignId) {
    case "normal":
      return null;
    case "san_valentin":
      return chileLocalToUtcMs(year, 2, 14, 23, 59, 59);
    case "dia_mama": {
      // Chile comercial: 2do domingo de mayo (2026: 10 mayo, 2027: 9 mayo)
      const day = nthWeekdayOfMonth(year, 5, 0, 2);
      return chileLocalToUtcMs(year, 5, day, 23, 59, 59);
    }
    case "otono_invierno":
      // Equinoccio de primavera / fin de invierno en Chile
      return chileLocalToUtcMs(year, 9, 21, 23, 59, 59);
    case "cyber_monday": {
      // CyberMonday Chile (CCS): 1er lunes de octubre + 2 días (lunes a miércoles, 72h)
      const firstMonday = nthWeekdayOfMonth(year, 10, 1, 1);
      const end = addCalendarDays(year, 10, firstMonday, 2);
      return chileLocalToUtcMs(end.year, end.month, end.day, 23, 59, 59);
    }
    case "black_friday": {
      // Black Friday Chile: viernes posterior al 4to jueves de noviembre hasta el lunes (4 días)
      const fourthThursday = nthWeekdayOfMonth(year, 11, 4, 4);
      const end = addCalendarDays(year, 11, fourthThursday, 4);
      return chileLocalToUtcMs(end.year, end.month, end.day, 23, 59, 59);
    }
    case "navidad":
      // Navidad termina el 25 de diciembre a las 23:59:59 hora de Chile
      return chileLocalToUtcMs(year, 12, 25, 23, 59, 59);
    default:
      return null;
  }
}

export function getExactCampaignEndIso(
  campaignId: CampaignPresetId,
  referenceDate: Date = new Date()
): string {
  if (campaignId === "normal") return "";
  const refMs = referenceDate.getTime();
  const { year } = getChileDateParts(referenceDate);
  const currentYearEndMs = getCampaignEndUtcMsForYear(campaignId, year);
  if (currentYearEndMs !== null && refMs <= currentYearEndMs) {
    return new Date(currentYearEndMs).toISOString();
  }
  const nextYearEndMs = getCampaignEndUtcMsForYear(campaignId, year + 1);
  return nextYearEndMs !== null ? new Date(nextYearEndMs).toISOString() : "";
}

export function toChileDatetimeLocalValue(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = getChileDateParts(d);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

export function fromChileDatetimeLocalValue(localStr: string): string {
  if (!localStr) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(
    localStr.trim()
  );
  if (!match) {
    const parsed = new Date(localStr);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : hour === 23 && minute === 59 ? 59 : 0;
  return new Date(
    chileLocalToUtcMs(year, month, day, hour, minute, second)
  ).toISOString();
}

export function formatChileDateTimeLabel(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return chileReadableDateFormatter.format(d);
}

export const SEASONAL_EFFECT_OPTIONS: Array<{
  id: SeasonalEffect;
  label: string;
  description: string;
}> = [
  {
    id: "none",
    label: "Sin efecto especial",
    description: "Estética botánica limpia sin partículas superpuestas",
  },
  {
    id: "sparkles",
    label: "Destellos dorados",
    description: "Chispas cálidas doradas flotando sutilmente en la portada",
  },
  {
    id: "snow",
    label: "Nieve navideña",
    description: "Copos suaves de invierno ideales para Navidad o Año Nuevo",
  },
  {
    id: "cyber_glow",
    label: "Neón Cyber / Black",
    description: "Destellos luminosos ámbar y cian de evento especial",
  },
  {
    id: "petals",
    label: "Pétalos botánicos",
    description: "Pétalos rosa coral y crema ideales para Mamá o San Valentín",
  },
  {
    id: "autumn",
    label: "Hojas de otoño",
    description: "Hojas ocres y terracota suaves evocando bosque del sur",
  },
];

export const CAMPAIGN_PRESETS: Record<CampaignPresetId, CampaignPreset> = {
  normal: {
    id: "normal",
    name: "Clásico Paumonté",
    shortLabel: "Normal",
    description:
      "Identidad botánica habitual en tonos oliva profundo, crema y champaña.",
    previewSwatch: "linear-gradient(135deg, #2D3510 0%, #9E7B42 100%)",
    recommendedDaysDuration: 0,
    dateRuleLabel: "Sin vencimiento automático",
    patch: {
      activeCampaignId: "normal",
      seasonalEffect: DEFAULT_SITE_CONFIG.seasonalEffect,
      announcementVisible: DEFAULT_SITE_CONFIG.announcementVisible,
      announcementBadge: DEFAULT_SITE_CONFIG.announcementBadge,
      announcementText: DEFAULT_SITE_CONFIG.announcementText,
      announcementHighlight: DEFAULT_SITE_CONFIG.announcementHighlight,
      headerBadgeText: DEFAULT_SITE_CONFIG.headerBadgeText,
      heroEyebrow: DEFAULT_SITE_CONFIG.heroEyebrow,
      heroTitle: DEFAULT_SITE_CONFIG.heroTitle,
      heroTitleHighlight: DEFAULT_SITE_CONFIG.heroTitleHighlight,
      heroSubtitle: DEFAULT_SITE_CONFIG.heroSubtitle,
      heroPrimaryCta: DEFAULT_SITE_CONFIG.heroPrimaryCta,
      heroSecondaryCta: DEFAULT_SITE_CONFIG.heroSecondaryCta,
      heroPillars: DEFAULT_SITE_CONFIG.heroPillars,
      heroShowcaseBadge: DEFAULT_SITE_CONFIG.heroShowcaseBadge,
      heroShowcaseTitle: DEFAULT_SITE_CONFIG.heroShowcaseTitle,
      heroShowcaseSubtitle: DEFAULT_SITE_CONFIG.heroShowcaseSubtitle,
      countdownEnabled: false,
      countdownLabel: "Oferta termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 10000,
      duoPromoTitle: DEFAULT_SITE_CONFIG.duoPromoTitle,
      duoPromoSubtitle: DEFAULT_SITE_CONFIG.duoPromoSubtitle,
      globalDiscountPercent: 0,
    },
    visuals: {
      announcementBgHex: "#2D3510",
      announcementTextHex: "#FCFCE4",
      announcementAccentHex: "#E1BFA6",
      heroBgHex: "#2D3510",
      heroBgCss: "#2D3510",
      heroEyebrowBgCss: "rgba(250, 246, 239, 0.12)",
      heroEyebrowTextHex: "#E1BFA6",
      heroEyebrowBorderHex: "rgba(225, 191, 166, 0.32)",
      heroTitleHex: "#FCFCE4",
      heroHighlightHex: "#E1BFA6",
      heroSubtitleHex: "rgba(252, 252, 228, 0.86)",
      heroPrimaryBtnBgHex: "#FCFCE4",
      heroPrimaryBtnTextHex: "#2D3510",
      heroSecondaryBtnBgCss: "rgba(255, 255, 255, 0.1)",
      heroSecondaryBtnBorderHex: "rgba(225, 191, 166, 0.45)",
      heroSecondaryBtnTextHex: "#FCFCE4",
      heroTrustHex: "#E1BFA6",
      heroShowcaseBorderHex: "rgba(225, 191, 166, 0.35)",
      duoBannerBgHex: "#2D3510",
      isDarkHero: true,
    },
  },
  black_friday: {
    id: "black_friday",
    name: "Black Friday Paumonté",
    shortLabel: "Black Friday",
    description:
      "Portada oscura de lujo en obsidiana y oro con contador activo, destellos elegantes y 15% DCTO global sugerido.",
    previewSwatch: "linear-gradient(135deg, #12100E 0%, #E29242 100%)",
    recommendedDaysDuration: 4,
    dateRuleLabel: "Hasta el lunes tras Black Friday (23:59 Chile)",
    patch: {
      activeCampaignId: "black_friday",
      seasonalEffect: "cyber_glow",
      announcementVisible: true,
      announcementBadge: "BLACK FRIDAY",
      announcementText:
        "Solo por pocos días · 15% DCTO automático en todo el catálogo +",
      announcementHighlight: "Duo 2 × $8.990 CLP",
      headerBadgeText: "Edición Black Friday",
      heroEyebrow: "BLACK FRIDAY CHILE · WAX MELTS Y AROMAS EN OFERTA",
      heroTitle: "Wax Melts y aromas para el hogar con",
      heroTitleHighlight: "precios Black Friday",
      heroSubtitle:
        "Aprovecha descuentos exclusivos en bombones de cera vegetal, kits de inicio con quemador cerámico y regalos aromáticos más limpios que las velas aromáticas comunes. Envíos a todo Chile y retiro gratis en Puerto Montt.",
      heroPrimaryCta: "Ver ofertas Black Friday",
      heroSecondaryCta: "Armar Duo 2 × $8.990",
      heroPillars: [
        "15% DCTO automático en tienda",
        "Stock artesanal limitado",
        "Mercado Pago y retiro gratis",
      ],
      heroShowcaseBadge: "Black Friday Exclusive",
      heroShowcaseTitle: "Tu ritual aromático al mejor precio del año",
      heroShowcaseSubtitle: "Aplica directo al carrito · Sin cupones",
      countdownEnabled: true,
      countdownLabel: "Black Friday termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 8990,
      duoPromoTitle: "Especial Black Friday: 2 Pouches 100 g",
      duoPromoSubtitle:
        "Combina dos pouches artesanales por solo $8.990 CLP mientras dure el evento.",
      globalDiscountPercent: 15,
    },
    visuals: {
      announcementBgHex: "#14110F",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#F4B560",
      heroBgHex: "#15120F",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(226, 146, 66, 0.28), transparent 52%), linear-gradient(135deg, #15120F 0%, #241C16 58%, #1A210B 100%)",
      heroEyebrowBgCss: "rgba(226, 146, 66, 0.18)",
      heroEyebrowTextHex: "#F7C67E",
      heroEyebrowBorderHex: "rgba(226, 146, 66, 0.45)",
      heroTitleHex: "#FBF7EE",
      heroHighlightHex: "#F4B560",
      heroSubtitleHex: "rgba(239, 234, 224, 0.88)",
      heroPrimaryBtnBgHex: "#E29242",
      heroPrimaryBtnTextHex: "#1A140F",
      heroSecondaryBtnBgCss: "rgba(255, 255, 255, 0.08)",
      heroSecondaryBtnBorderHex: "rgba(242, 230, 205, 0.4)",
      heroSecondaryBtnTextHex: "#FBF7EE",
      heroTrustHex: "#F4B560",
      heroShowcaseBorderHex: "rgba(226, 146, 66, 0.45)",
      duoBannerBgHex: "#15120F",
      isDarkHero: true,
    },
  },
  navidad: {
    id: "navidad",
    name: "Navidad Botánica",
    shortLabel: "Navidad",
    description:
      "Atmósfera festiva de pino, rojo vino y nieve cayendo suavemente para regalos y kits navideños.",
    previewSwatch: "linear-gradient(135deg, #6E1E19 0%, #233818 100%)",
    recommendedDaysDuration: 14,
    dateRuleLabel: "Hasta el 25 de diciembre (23:59 Chile)",
    patch: {
      activeCampaignId: "navidad",
      seasonalEffect: "snow",
      announcementVisible: true,
      announcementBadge: "NAVIDAD PAUMONTÉ",
      announcementText: "Ediciones festivas listas para regalar ·",
      announcementHighlight: "10% DCTO + Promo Dúo $9.500",
      headerBadgeText: "Colección Navidad",
      heroEyebrow: "WAX MELTS NAVIDAD · CERA AROMÁTICA CHILE Y PUERTO MONTT",
      heroTitle: "Wax Melts, cera aromática y regalos para esta",
      heroTitleHighlight: "Navidad mágica",
      heroSubtitle:
        "Sorprende con cera aromática y bombones de cera vegetal para quemador, productos aromáticos para el hogar y kits sin humo ni hollín en todo Chile y Puerto Montt.",
      heroPrimaryCta: "Elegir regalos de Navidad",
      heroSecondaryCta: "Armar Duo Regalo",
      heroPillars: [
        "Listo para regalar con cinta satinada",
        "Blends exclusivos de temporada",
        "Retiro sin costo en Puerto Montt",
      ],
      heroShowcaseBadge: "Edición Festiva",
      heroShowcaseTitle: "Aromas de pino, especias y repostería tibia",
      heroShowcaseSubtitle: "100% cera vegetal · Envoltura artesanal",
      countdownEnabled: true,
      countdownLabel: "Campaña navideña termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 9500,
      duoPromoTitle: "Dúo Navideño: 2 Pouches 100 g",
      duoPromoSubtitle:
        "Lleva dos pouches artesanales (incluye Edición Limitada festiva) para regalar o disfrutar en casa.",
      globalDiscountPercent: 10,
    },
    visuals: {
      announcementBgHex: "#6E1E19",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#F7C97E",
      heroBgHex: "#FBF7EE",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(156, 37, 32, 0.16), transparent 48%), radial-gradient(circle at bottom left, rgba(45, 53, 16, 0.12), transparent 52%), linear-gradient(180deg, #FBF7EE 0%, #F5EAE2 100%)",
      heroEyebrowBgCss: "rgba(138, 35, 30, 0.1)",
      heroEyebrowTextHex: "#7A1D18",
      heroEyebrowBorderHex: "rgba(138, 35, 30, 0.3)",
      heroTitleHex: "#233312",
      heroHighlightHex: "#8A231E",
      heroSubtitleHex: "#5E5247",
      heroPrimaryBtnBgHex: "#7A1D18",
      heroPrimaryBtnTextHex: "#FBF7EE",
      heroSecondaryBtnBgCss: "rgba(35, 51, 18, 0.05)",
      heroSecondaryBtnBorderHex: "rgba(35, 51, 18, 0.35)",
      heroSecondaryBtnTextHex: "#233312",
      heroTrustHex: "#5E5247",
      heroShowcaseBorderHex: "rgba(138, 35, 30, 0.3)",
      duoBannerBgHex: "#5D1915",
      isDarkHero: false,
    },
  },
  cyber_monday: {
    id: "cyber_monday",
    name: "CyberMonday Chile",
    shortLabel: "CyberMonday",
    description:
      "Campaña digital de alto impacto en azul petróleo profundo y ámbar con contador en vivo.",
    previewSwatch: "linear-gradient(135deg, #102B38 0%, #3182A1 100%)",
    recommendedDaysDuration: 3,
    dateRuleLabel: "Hasta el miércoles del 1° lunes de oct (23:59 Chile)",
    patch: {
      activeCampaignId: "cyber_monday",
      seasonalEffect: "cyber_glow",
      announcementVisible: true,
      announcementBadge: "CYBERMONDAY",
      announcementText: "Solo 72 horas online · 15% DCTO en tienda +",
      announcementHighlight: "Duo 2 × $8.990 CLP",
      headerBadgeText: "Cyber Oficial",
      heroEyebrow: "CYBERMONDAY CHILE · WAX MELTS Y KITS AROMÁTICOS",
      heroTitle: "Wax Melts y bombones de cera con precios",
      heroTitleHighlight: "CyberMonday",
      heroSubtitle:
        "Perfuma tu casa con productos aromáticos para el hogar 100% cera vegetal (más duraderos y limpios que velas aromáticas con mecha). Envíos a todo Chile desde Puerto Montt con Mercado Pago.",
      heroPrimaryCta: "Aprovechar Cyber",
      heroSecondaryCta: "Armar Duo Cyber",
      heroPillars: [
        "15% DCTO automático sin código",
        "Pago seguro con Mercado Pago",
        "Despachos rápidos desde Puerto Montt",
      ],
      heroShowcaseBadge: "Cyber Offer",
      heroShowcaseTitle: "Renueva tus aromas con descuento Cyber",
      heroShowcaseSubtitle: "Promoción válida por tiempo limitado",
      countdownEnabled: true,
      countdownLabel: "Cyber termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 8990,
      duoPromoTitle: "Cyber Dúo: 2 Pouches 100 g",
      duoPromoSubtitle:
        "Combina tus fragancias favoritas y aprovecha el precio Cyber automático en el carrito.",
      globalDiscountPercent: 15,
    },
    visuals: {
      announcementBgHex: "#133544",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#7AD3EC",
      heroBgHex: "#0F2430",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(49, 130, 161, 0.34), transparent 52%), linear-gradient(135deg, #0F2430 0%, #173949 55%, #1D2912 100%)",
      heroEyebrowBgCss: "rgba(49, 130, 161, 0.25)",
      heroEyebrowTextHex: "#9CE4FA",
      heroEyebrowBorderHex: "rgba(122, 211, 236, 0.4)",
      heroTitleHex: "#FBF7EE",
      heroHighlightHex: "#7AD3EC",
      heroSubtitleHex: "rgba(239, 234, 224, 0.88)",
      heroPrimaryBtnBgHex: "#3182A1",
      heroPrimaryBtnTextHex: "#FBF7EE",
      heroSecondaryBtnBgCss: "rgba(255, 255, 255, 0.08)",
      heroSecondaryBtnBorderHex: "rgba(122, 211, 236, 0.45)",
      heroSecondaryBtnTextHex: "#FBF7EE",
      heroTrustHex: "#7AD3EC",
      heroShowcaseBorderHex: "rgba(122, 211, 236, 0.4)",
      duoBannerBgHex: "#133544",
      isDarkHero: true,
    },
  },
  dia_mama: {
    id: "dia_mama",
    name: "Día de la Mamá",
    shortLabel: "Día Mamá",
    description:
      "Acentos en rosa coral y crema cálida con pétalos botánicos flotantes para regalar a mamá.",
    previewSwatch: "linear-gradient(135deg, #E1725D 0%, #F2E6CD 100%)",
    recommendedDaysDuration: 10,
    dateRuleLabel: "Hasta el 2° domingo de mayo (23:59 Chile)",
    patch: {
      activeCampaignId: "dia_mama",
      seasonalEffect: "petals",
      announcementVisible: true,
      announcementBadge: "ESPECIAL MAMÁ",
      announcementText: "Regalos listos con lazo satinado ·",
      announcementHighlight: "10% DCTO + Promo Dúo $9.500",
      headerBadgeText: "Especial Mamá",
      heroEyebrow: "DÍA DE LA MAMÁ · WAX MELTS Y AROMAS DESDE PUERTO MONTT",
      heroTitle: "Wax Melts y aromas para",
      heroTitleHighlight: "celebrar a mamá",
      heroSubtitle:
        "Regala bombones de cera vegetal, kits con quemador cerámico y fragancias florales más limpias que las velas aromáticas comunes. Despacho a todo Chile y retiro gratis en Puerto Montt.",
      heroPrimaryCta: "Ver regalos para mamá",
      heroSecondaryCta: "Armar Duo Regalo",
      heroPillars: [
        "Presentación regalo lista para entregar",
        "Notas florales y cálidas envolventes",
        "Retiro coordinado en Puerto Montt",
      ],
      heroShowcaseBadge: "Regalo Especial",
      heroShowcaseTitle: "Bienestar y perfume botánico en cada rincón",
      heroShowcaseSubtitle: "Incluye lazo satinado en cada caja y pouch",
      countdownEnabled: true,
      countdownLabel: "Especial Mamá termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 9500,
      duoPromoTitle: "Dúo Especial Mamá: 2 Pouches 100 g",
      duoPromoSubtitle:
        "Combina dos fragancias a elección para consentir a mamá o complementar su kit cerámico.",
      globalDiscountPercent: 10,
    },
    visuals: {
      announcementBgHex: "#9C3B2B",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#FAD4C9",
      heroBgHex: "#FBF7EE",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(225, 114, 93, 0.22), transparent 50%), linear-gradient(180deg, #FBF7EE 0%, #F7EAE4 100%)",
      heroEyebrowBgCss: "rgba(225, 114, 93, 0.15)",
      heroEyebrowTextHex: "#9C3B2B",
      heroEyebrowBorderHex: "rgba(225, 114, 93, 0.35)",
      heroTitleHex: "#2D3510",
      heroHighlightHex: "#B84A36",
      heroSubtitleHex: "#5E5247",
      heroPrimaryBtnBgHex: "#B84A36",
      heroPrimaryBtnTextHex: "#FBF7EE",
      heroSecondaryBtnBgCss: "rgba(225, 114, 93, 0.08)",
      heroSecondaryBtnBorderHex: "rgba(184, 74, 54, 0.35)",
      heroSecondaryBtnTextHex: "#9C3B2B",
      heroTrustHex: "#5E5247",
      heroShowcaseBorderHex: "rgba(225, 114, 93, 0.35)",
      duoBannerBgHex: "#7A2F23",
      isDarkHero: false,
    },
  },
  san_valentin: {
    id: "san_valentin",
    name: "San Valentín",
    shortLabel: "San Valentín",
    description:
      "Edición romántica con pétalos suaves, fragancias florales/gourmand y promo especial en parejas.",
    previewSwatch: "linear-gradient(135deg, #8B293B 0%, #E1725D 100%)",
    recommendedDaysDuration: 7,
    dateRuleLabel: "Hasta el 14 de febrero (23:59 Chile)",
    patch: {
      activeCampaignId: "san_valentin",
      seasonalEffect: "petals",
      announcementVisible: true,
      announcementBadge: "SAN VALENTÍN",
      announcementText: "Enamora con aromas inolvidables ·",
      announcementHighlight: "10% DCTO + Promo Dúo $9.500",
      headerBadgeText: "San Valentín",
      heroEyebrow: "SAN VALENTÍN · WAX MELTS Y AROMAS PARA EL HOGAR",
      heroTitle: "Wax Melts y aromas románticos para",
      heroTitleHighlight: "compartir de a dos",
      heroSubtitle:
        "Bombones de cera 100% vegetal desde Vainilla & Rosa Búlgara hasta Café Caramelo: la alternativa sin hollín a las velas aromáticas para sorprender en todo Chile o retirar en Puerto Montt.",
      heroPrimaryCta: "Ver regalos románticos",
      heroSecondaryCta: "Armar Duo Pareja",
      heroPillars: [
        "Notas de Rosa Búlgara y Café Caramelo",
        "Empaque delicado con cinta crema",
        "Envíos a todo Chile y retiro local",
      ],
      heroShowcaseBadge: "Edición Romántica",
      heroShowcaseTitle: "Enciende un momento especial sin llama directa",
      heroShowcaseSubtitle: "100% cera vegetal · Hecho a mano",
      countdownEnabled: true,
      countdownLabel: "San Valentín termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 9500,
      duoPromoTitle: "Dúo Romántico: 2 Pouches 100 g",
      duoPromoSubtitle:
        "Elige dos aromas que se complementen y disfruten juntos la promoción de temporada.",
      globalDiscountPercent: 10,
    },
    visuals: {
      announcementBgHex: "#6D1F2D",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#F8C6D0",
      heroBgHex: "#FBF7EE",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(194, 65, 91, 0.16), transparent 50%), linear-gradient(180deg, #FBF7EE 0%, #F6E8EA 100%)",
      heroEyebrowBgCss: "rgba(139, 41, 59, 0.1)",
      heroEyebrowTextHex: "#7A2131",
      heroEyebrowBorderHex: "rgba(139, 41, 59, 0.3)",
      heroTitleHex: "#2D3510",
      heroHighlightHex: "#8B293B",
      heroSubtitleHex: "#5E5247",
      heroPrimaryBtnBgHex: "#8B293B",
      heroPrimaryBtnTextHex: "#FBF7EE",
      heroSecondaryBtnBgCss: "rgba(139, 41, 59, 0.05)",
      heroSecondaryBtnBorderHex: "rgba(139, 41, 59, 0.35)",
      heroSecondaryBtnTextHex: "#8B293B",
      heroTrustHex: "#5E5247",
      heroShowcaseBorderHex: "rgba(139, 41, 59, 0.25)",
      duoBannerBgHex: "#6D1F2D",
      isDarkHero: false,
    },
  },
  otono_invierno: {
    id: "otono_invierno",
    name: "Otoño / Invierno del Sur",
    shortLabel: "Otoño/Invierno",
    description:
      "Tonos especiados y hojas de otoño cayendo para días lluviosos y acogedores en casa.",
    previewSwatch: "linear-gradient(135deg, #8A4D10 0%, #5B381B 100%)",
    recommendedDaysDuration: 21,
    dateRuleLabel: "Fin del invierno: 21 de septiembre (23:59 Chile)",
    patch: {
      activeCampaignId: "otono_invierno",
      seasonalEffect: "autumn",
      announcementVisible: true,
      announcementBadge: "TEMPORADA SUR",
      announcementText: "Blends tibios para días de lluvia ·",
      announcementHighlight: "2 Pouches 100 g × $10.000 CLP",
      headerBadgeText: "Otoño / Invierno",
      heroEyebrow: "OTOÑO E INVIERNO CHILE · WAX MELTS Y BOMBONES DE CERA",
      heroTitle: "Wax Melts y aromas para el hogar",
      heroTitleHighlight: "en días de lluvia",
      heroSubtitle:
        "Productos aromáticos para el hogar hechos en Alerce, Puerto Montt para todo Chile: disfruta notas de Café Caramelo y Manzana Canela sin humo ni hollín.",
      heroPrimaryCta: "Ver aromas de temporada",
      heroSecondaryCta: "Armar Duo Promo",
      heroPillars: [
        "Especiales para ambientes cálidos",
        "Larga fijación con cera vegetal",
        "Retiro local y despacho regional",
      ],
      heroShowcaseBadge: "Calidez Sureña",
      heroShowcaseTitle: "Canela, maderas y café tostado en tu hogar",
      heroShowcaseSubtitle: "Fusión limpia y duradera sin humo",
      countdownEnabled: false,
      countdownLabel: "Temporada termina en",
      duoPromoEnabled: true,
      duoPromoPrice: 10000,
      duoPromoTitle: "Combina 2 Pouches de Temporada",
      duoPromoSubtitle:
        "Arma tu dúo otoñal e invernal con cualquier fragancia clásica o de edición limitada.",
      globalDiscountPercent: 0,
    },
    visuals: {
      announcementBgHex: "#5B381B",
      announcementTextHex: "#FBF7EE",
      announcementAccentHex: "#F0B46C",
      heroBgHex: "#FBF7EE",
      heroBgCss:
        "radial-gradient(circle at top right, rgba(193, 111, 35, 0.2), transparent 50%), linear-gradient(180deg, #FBF7EE 0%, #F3E6D8 100%)",
      heroEyebrowBgCss: "rgba(193, 111, 35, 0.15)",
      heroEyebrowTextHex: "#8A4D10",
      heroEyebrowBorderHex: "rgba(193, 111, 35, 0.3)",
      heroTitleHex: "#3D251E",
      heroHighlightHex: "#A75914",
      heroSubtitleHex: "#5E5247",
      heroPrimaryBtnBgHex: "#8A4D10",
      heroPrimaryBtnTextHex: "#FBF7EE",
      heroSecondaryBtnBgCss: "rgba(193, 111, 35, 0.08)",
      heroSecondaryBtnBorderHex: "rgba(138, 77, 16, 0.35)",
      heroSecondaryBtnTextHex: "#8A4D10",
      heroTrustHex: "#5E5247",
      heroShowcaseBorderHex: "rgba(193, 111, 35, 0.3)",
      duoBannerBgHex: "#5B381B",
      isDarkHero: false,
    },
  },
};

export function getCampaignPreset(
  campaignId?: CampaignPresetId | string | null
): CampaignPreset {
  if (campaignId && campaignId in CAMPAIGN_PRESETS) {
    return CAMPAIGN_PRESETS[campaignId as CampaignPresetId];
  }
  return CAMPAIGN_PRESETS.normal;
}

export function applyDiscountedPrice(
  basePrice: number,
  discountPercent?: number
): number {
  const safeBase = Math.max(100, Math.round(Number(basePrice) || 0));
  const pct = Math.min(80, Math.max(0, Math.round(Number(discountPercent) || 0)));
  if (pct <= 0) return safeBase;
  const discounted = Math.round((safeBase * (100 - pct)) / 100 / 10) * 10;
  return Math.max(100, discounted);
}

export function formatProductBadge(
  product: Pick<Product, "badge" | "promoEligible2x10k">,
  duoPromoEnabled: boolean,
  duoPromoPrice: number
): string | undefined {
  if (!product.badge) return undefined;
  if (product.promoEligible2x10k && /2\s*[×x]\s*\$/i.test(product.badge)) {
    return duoPromoEnabled
      ? `Promo 2 × ${formatCLP(duoPromoPrice)}`
      : "100% Cera Vegetal";
  }
  return product.badge;
}

export function formatProductHighlight(
  text: string,
  duoPromoEnabled: boolean,
  duoPromoPrice: number
): string {
  if (/2\s+(pouches\s+por\s+|×\s+)\$10\.000/i.test(text) || /\$10\.000\s*CLP/i.test(text)) {
    if (!duoPromoEnabled) {
      return text.replace(/\$10\.000/g, formatCLP(duoPromoPrice));
    }
    return text.replace(/\$10\.000/g, formatCLP(duoPromoPrice));
  }
  return text;
}

const VALID_CAMPAIGN_IDS = new Set<string>(Object.keys(CAMPAIGN_PRESETS));
const VALID_EFFECT_IDS = new Set<string>(
  SEASONAL_EFFECT_OPTIONS.map((opt) => opt.id)
);

function cleanText(value: unknown, fallback: string, maxLen = 260): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function cleanAllowEmpty(value: unknown, fallback: string, maxLen = 260): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLen);
}

function cleanMediaUrl(value: unknown, fallback: string): string {
  const rawUrl = cleanAllowEmpty(value, fallback, 300);
  if (rawUrl && (rawUrl.startsWith("https://") || rawUrl.startsWith("/"))) {
    return rawUrl;
  }
  return fallback;
}

function cleanHttpsUrl(value: unknown, fallback = ""): string {
  const rawUrl = cleanAllowEmpty(value, fallback, 300);
  if (!rawUrl) return "";
  if (rawUrl.startsWith("https://")) {
    return rawUrl;
  }
  return fallback;
}

function cleanHexColor(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  return fallback;
}

function cleanActionTarget(value: unknown, fallback = "#catalogo"): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim().slice(0, 140);
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#") || trimmed.startsWith("/")) {
    return trimmed;
  }
  return fallback;
}

function cleanShowcaseImageList(
  value: unknown,
  fallback: string[] = ["/images/hero-ritual.jpg"]
): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const out: string[] = [];
  for (const item of value.slice(0, 8)) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("data:image/") && trimmed.length <= 450_000) {
      out.push(trimmed);
    } else if (
      (trimmed.startsWith("https://") || trimmed.startsWith("/")) &&
      trimmed.length <= 500
    ) {
      out.push(trimmed);
    }
  }
  return out;
}

export function isDarkHexColor(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean;
  if (full.length !== 6) return true;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return true;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.56;
}

export function resolveHeroVisuals(
  siteConfig: Pick<SiteConfig, "activeCampaignId" | "heroBgOverrideHex">
): CampaignThemeVisuals {
  const base = getCampaignPreset(siteConfig.activeCampaignId).visuals;
  const overrideHex = cleanHexColor(siteConfig.heroBgOverrideHex, "");
  if (!overrideHex) return base;

  const isDark = isDarkHexColor(overrideHex);
  return {
    ...base,
    heroBgHex: overrideHex,
    heroBgCss: overrideHex,
    isDarkHero: isDark,
    heroEyebrowBgCss: isDark
      ? "rgba(252, 252, 228, 0.12)"
      : "rgba(45, 53, 16, 0.08)",
    heroEyebrowTextHex: isDark ? "#E1BFA6" : "#2D3510",
    heroEyebrowBorderHex: isDark
      ? "rgba(225, 191, 166, 0.34)"
      : "rgba(45, 53, 16, 0.25)",
    heroTitleHex: isDark ? "#FCFCE4" : "#2D3510",
    heroHighlightHex: isDark ? "#E1BFA6" : "#7A1D18",
    heroSubtitleHex: isDark ? "rgba(252, 252, 228, 0.86)" : "#5E5247",
    heroPrimaryBtnBgHex: isDark ? "#FCFCE4" : "#2D3510",
    heroPrimaryBtnTextHex: isDark ? "#2D3510" : "#FCFCE4",
    heroSecondaryBtnBgCss: isDark
      ? "rgba(255, 255, 255, 0.1)"
      : "rgba(45, 53, 16, 0.06)",
    heroSecondaryBtnBorderHex: isDark
      ? "rgba(225, 191, 166, 0.45)"
      : "rgba(45, 53, 16, 0.32)",
    heroSecondaryBtnTextHex: isDark ? "#FCFCE4" : "#2D3510",
    heroTrustHex: isDark ? "#E1BFA6" : "#5E5247",
    heroShowcaseBorderHex: isDark
      ? "rgba(225, 191, 166, 0.35)"
      : "rgba(45, 53, 16, 0.2)",
  };
}

export function sanitizeSiteConfig(
  raw: Partial<SiteConfig> | null | undefined,
  fallback: SiteConfig = DEFAULT_SITE_CONFIG
): SiteConfig {
  const base = fallback || DEFAULT_SITE_CONFIG;
  if (!raw || typeof raw !== "object") {
    return { ...base };
  }

  const activeCampaignId =
    raw.activeCampaignId && VALID_CAMPAIGN_IDS.has(raw.activeCampaignId)
      ? (raw.activeCampaignId as CampaignPresetId)
      : base.activeCampaignId;

  const seasonalEffect =
    raw.seasonalEffect && VALID_EFFECT_IDS.has(raw.seasonalEffect)
      ? (raw.seasonalEffect as SeasonalEffect)
      : base.seasonalEffect;

  const parsedPromoPrice = Math.round(Number(raw.duoPromoPrice));
  const duoPromoPrice =
    Number.isFinite(parsedPromoPrice) && parsedPromoPrice >= 1000
      ? Math.min(500000, parsedPromoPrice)
      : base.duoPromoPrice;

  const parsedDiscount = Math.round(Number(raw.globalDiscountPercent));
  const globalDiscountPercent = Number.isFinite(parsedDiscount)
    ? Math.min(80, Math.max(0, parsedDiscount))
    : base.globalDiscountPercent;

  const rawPillars = Array.isArray(raw.heroPillars) ? raw.heroPillars : [];
  const heroPillars: [string, string, string] = [
    cleanText(rawPillars[0], base.heroPillars[0], 60),
    cleanText(rawPillars[1], base.heroPillars[1], 60),
    cleanText(rawPillars[2], base.heroPillars[2], 60),
  ];

  let countdownEndsAt = cleanAllowEmpty(
    raw.countdownEndsAt,
    base.countdownEndsAt,
    40
  );
  if (countdownEndsAt && Number.isNaN(Date.parse(countdownEndsAt))) {
    countdownEndsAt = base.countdownEndsAt;
  }

  const parsedVideoOpacity = Math.round(Number(raw.heroVideoOpacity));
  const heroVideoOpacity = Number.isFinite(parsedVideoOpacity)
    ? Math.min(80, Math.max(10, parsedVideoOpacity))
    : base.heroVideoOpacity;

  const heroVideoUrl = cleanMediaUrl(raw.heroVideoUrl, base.heroVideoUrl);
  const heroMobileVideoUrl = cleanMediaUrl(
    raw.heroMobileVideoUrl,
    base.heroMobileVideoUrl
  );

  return {
    activeCampaignId,
    seasonalEffect,
    announcementVisible:
      raw.announcementVisible === undefined
        ? base.announcementVisible
        : Boolean(raw.announcementVisible),
    announcementBadge: cleanAllowEmpty(
      raw.announcementBadge,
      base.announcementBadge,
      40
    ),
    announcementText: cleanText(
      raw.announcementText,
      base.announcementText,
      140
    ),
    announcementHighlight: cleanAllowEmpty(
      raw.announcementHighlight,
      base.announcementHighlight,
      100
    ),
    headerBadgeText: cleanAllowEmpty(
      raw.headerBadgeText,
      base.headerBadgeText,
      48
    ),
    heroEyebrow: cleanText(raw.heroEyebrow, base.heroEyebrow, 100),
    heroEyebrowVisible:
      raw.heroEyebrowVisible === undefined
        ? base.heroEyebrowVisible ?? true
        : Boolean(raw.heroEyebrowVisible),
    heroTitle: cleanText(raw.heroTitle, base.heroTitle, 90),
    heroTitleHighlight: cleanAllowEmpty(
      raw.heroTitleHighlight,
      base.heroTitleHighlight,
      60
    ),
    heroSubtitle: cleanText(raw.heroSubtitle, base.heroSubtitle, 320),
    heroPrimaryCta: cleanText(raw.heroPrimaryCta, base.heroPrimaryCta, 48),
    heroPrimaryBtnTarget: cleanActionTarget(
      raw.heroPrimaryBtnTarget,
      base.heroPrimaryBtnTarget || "#catalogo"
    ),
    heroSecondaryCta: cleanAllowEmpty(
      raw.heroSecondaryCta,
      base.heroSecondaryCta,
      48
    ),
    heroSecondaryBtnVisible:
      raw.heroSecondaryBtnVisible === undefined
        ? base.heroSecondaryBtnVisible ?? true
        : Boolean(raw.heroSecondaryBtnVisible),
    heroPillars,
    heroPillarsVisible:
      raw.heroPillarsVisible === undefined
        ? base.heroPillarsVisible ?? true
        : Boolean(raw.heroPillarsVisible),
    heroShowPillarsStrip:
      raw.heroShowPillarsStrip === undefined
        ? base.heroShowPillarsStrip ?? true
        : Boolean(raw.heroShowPillarsStrip),
    heroShowcaseBadge: cleanAllowEmpty(
      raw.heroShowcaseBadge,
      base.heroShowcaseBadge,
      48
    ),
    heroShowcaseTitle: cleanAllowEmpty(
      raw.heroShowcaseTitle,
      base.heroShowcaseTitle,
      100
    ),
    heroShowcaseSubtitle: cleanAllowEmpty(
      raw.heroShowcaseSubtitle,
      base.heroShowcaseSubtitle,
      120
    ),
    heroShowcaseMode: (["single", "carousel", "hidden"].includes(
      String(raw.heroShowcaseMode)
    )
      ? raw.heroShowcaseMode
      : base.heroShowcaseMode || "single") as HeroShowcaseMode,
    heroShowcaseImages: cleanShowcaseImageList(
      raw.heroShowcaseImages,
      base.heroShowcaseImages || ["/images/hero-ritual.jpg"]
    ),
    heroShowcaseIntervalSec: Number.isFinite(Number(raw.heroShowcaseIntervalSec))
      ? Math.min(15, Math.max(2, Math.round(Number(raw.heroShowcaseIntervalSec))))
      : base.heroShowcaseIntervalSec || 4,
    heroShowcaseTransition: (["fade", "slide"].includes(
      String(raw.heroShowcaseTransition)
    )
      ? raw.heroShowcaseTransition
      : base.heroShowcaseTransition || "fade") as HeroShowcaseTransition,
    heroShowcaseAspect: (["portrait", "square", "landscape"].includes(
      String(raw.heroShowcaseAspect)
    )
      ? raw.heroShowcaseAspect
      : base.heroShowcaseAspect || "portrait") as HeroShowcaseAspect,
    heroShowcaseShape: (["rounded", "arch", "sharp"].includes(
      String(raw.heroShowcaseShape)
    )
      ? raw.heroShowcaseShape
      : base.heroShowcaseShape || "rounded") as HeroShowcaseShape,
    heroShowcaseShowOverlay:
      raw.heroShowcaseShowOverlay === undefined
        ? base.heroShowcaseShowOverlay ?? true
        : Boolean(raw.heroShowcaseShowOverlay),
    heroShowSeal:
      raw.heroShowSeal === undefined
        ? base.heroShowSeal ?? true
        : Boolean(raw.heroShowSeal),
    heroTextAlign: (["left", "center"].includes(String(raw.heroTextAlign))
      ? raw.heroTextAlign
      : base.heroTextAlign || "left") as HeroTextAlign,
    heroLayoutOrder: (["text_first", "media_first"].includes(
      String(raw.heroLayoutOrder)
    )
      ? raw.heroLayoutOrder
      : base.heroLayoutOrder || "text_first") as HeroLayoutOrder,
    heroPaddingY: (["compact", "normal", "spacious"].includes(
      String(raw.heroPaddingY)
    )
      ? raw.heroPaddingY
      : base.heroPaddingY || "normal") as HeroPaddingSize,
    heroBgOverrideHex: cleanHexColor(
      raw.heroBgOverrideHex,
      base.heroBgOverrideHex || ""
    ),
    heroBgBlurGlow:
      raw.heroBgBlurGlow === undefined
        ? base.heroBgBlurGlow ?? true
        : Boolean(raw.heroBgBlurGlow),
    heroVideoEnabled:
      raw.heroVideoEnabled === undefined
        ? base.heroVideoEnabled
        : Boolean(raw.heroVideoEnabled),
    heroVideoUrl,
    heroMobileVideoUrl,
    heroVideoOpacity,
    countdownEnabled:
      raw.countdownEnabled === undefined
        ? base.countdownEnabled
        : Boolean(raw.countdownEnabled),
    countdownLabel: cleanText(raw.countdownLabel, base.countdownLabel, 60),
    countdownEndsAt,
    duoPromoEnabled:
      raw.duoPromoEnabled === undefined
        ? base.duoPromoEnabled
        : Boolean(raw.duoPromoEnabled),
    duoPromoPrice,
    duoPromoTitle: cleanText(raw.duoPromoTitle, base.duoPromoTitle, 80),
    duoPromoSubtitle: cleanText(
      raw.duoPromoSubtitle,
      base.duoPromoSubtitle,
      200
    ),
    globalDiscountPercent,
    pickupLocation: cleanText(raw.pickupLocation, base.pickupLocation, 140),
    pickupHours: cleanText(raw.pickupHours, base.pickupHours, 120),
    localDispatchNote: cleanText(
      raw.localDispatchNote,
      base.localDispatchNote,
      160
    ),
    regionShippingNote: cleanText(
      raw.regionShippingNote,
      base.regionShippingNote,
      160
    ),
    googleReviewUrl: cleanHttpsUrl(
      raw.googleReviewUrl,
      base.googleReviewUrl || ""
    ),
  };
}

// Legacy cutoff before exact calendar dates replaced Date.now() + recommendedDaysDuration
const LEGACY_PRESET_FIX_CUTOFF_MS = Date.UTC(2026, 11, 3, 5, 0, 0);

export function upgradeLegacyCampaignConfig(
  siteConfig: SiteConfig,
  updatedAtIso?: string
): SiteConfig {
  let nextConfig = siteConfig;

  // Upgrade unmodified legacy Hero copy so live national keywords ("Wax Melts", "cera aromática", "bombones de cera") apply cleanly without overwriting custom user edits
  if (
    nextConfig.activeCampaignId === "navidad" &&
    (nextConfig.heroTitle === "Regala calidez artesanal esta" ||
      nextConfig.heroTitle === "Wax Melts y regalos para esta") &&
    nextConfig.heroTitleHighlight === "Navidad mágica"
  ) {
    nextConfig = {
      ...nextConfig,
      heroEyebrow: CAMPAIGN_PRESETS.navidad.patch.heroEyebrow,
      heroTitle: CAMPAIGN_PRESETS.navidad.patch.heroTitle,
      heroTitleHighlight: CAMPAIGN_PRESETS.navidad.patch.heroTitleHighlight,
      heroSubtitle: CAMPAIGN_PRESETS.navidad.patch.heroSubtitle,
    };
  } else if (
    nextConfig.activeCampaignId === "normal" &&
    ((nextConfig.heroTitle === "Cera vegetal artesanal que" &&
      nextConfig.heroTitleHighlight === "transforma tu hogar") ||
      (nextConfig.heroTitle === "Wax Melts y bombones de cera que" &&
        nextConfig.heroTitleHighlight === "perfuman tu hogar"))
  ) {
    nextConfig = {
      ...nextConfig,
      heroEyebrow: DEFAULT_SITE_CONFIG.heroEyebrow,
      heroTitle: DEFAULT_SITE_CONFIG.heroTitle,
      heroTitleHighlight: DEFAULT_SITE_CONFIG.heroTitleHighlight,
      heroSubtitle: DEFAULT_SITE_CONFIG.heroSubtitle,
    };
  }

  if (
    nextConfig.activeCampaignId === "normal" ||
    !nextConfig.countdownEnabled ||
    !nextConfig.countdownEndsAt
  ) {
    return nextConfig;
  }

  const endMs = Date.parse(nextConfig.countdownEndsAt);
  const updatedMs = updatedAtIso ? Date.parse(updatedAtIso) : NaN;
  if (Number.isNaN(endMs)) return nextConfig;

  const preset = getCampaignPreset(nextConfig.activeCampaignId);
  const refDate =
    !Number.isNaN(updatedMs) && updatedMs > 0 ? new Date(updatedMs) : new Date();
  const exactEndIso = getExactCampaignEndIso(nextConfig.activeCampaignId, refDate);
  const exactEndMs = exactEndIso ? Date.parse(exactEndIso) : NaN;
  if (Number.isNaN(exactEndMs)) return nextConfig;

  const matchesOldFormula =
    !Number.isNaN(updatedMs) &&
    preset.recommendedDaysDuration > 0 &&
    Math.abs(endMs - updatedMs - preset.recommendedDaysDuration * 86400 * 1000) <
      300_000;

  const isLegacyPrematureChristmas =
    nextConfig.activeCampaignId === "navidad" &&
    !Number.isNaN(updatedMs) &&
    updatedMs < LEGACY_PRESET_FIX_CUTOFF_MS &&
    endMs < exactEndMs;

  if (matchesOldFormula || isLegacyPrematureChristmas) {
    return {
      ...nextConfig,
      countdownEndsAt: exactEndIso,
    };
  }

  return nextConfig;
}

export function isCampaignExpired(
  siteConfig: Pick<
    SiteConfig,
    "activeCampaignId" | "countdownEnabled" | "countdownEndsAt"
  >,
  nowMs: number = Date.now()
): boolean {
  if (siteConfig.activeCampaignId === "normal") return false;
  if (!siteConfig.countdownEnabled || !siteConfig.countdownEndsAt) {
    return false;
  }
  const endMs = Date.parse(siteConfig.countdownEndsAt);
  if (Number.isNaN(endMs)) return false;
  return nowMs >= endMs;
}

export function resolveEffectiveSiteConfig(
  siteConfig: SiteConfig,
  nowMs: number = Date.now()
): SiteConfig {
  if (!isCampaignExpired(siteConfig, nowMs)) {
    return siteConfig;
  }
  return {
    ...siteConfig,
    ...CAMPAIGN_PRESETS.normal.patch,
    countdownEndsAt: "",
  };
}
