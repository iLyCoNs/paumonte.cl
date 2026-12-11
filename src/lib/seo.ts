import {
  BRAND_CONFIG,
  DEFAULT_SITE_CONFIG,
  formatCLP,
  isProductPurchasable,
  type CatalogState,
  type Product,
  type ProductCategory,
  type SiteConfig,
} from "@/data/catalog";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { buildStoreFaqs } from "@/data/faq";

export const CANONICAL_ORIGIN = "https://www.paumonte.cl";

export interface CategorySeoConfig {
  category: ProductCategory;
  slug: string;
  title: string;
  h1: string;
  metaDescription: string;
  intro: string;
}

export const CATEGORY_SEO: CategorySeoConfig[] = [
  {
    category: "Wax Melts",
    slug: "wax-melts",
    title:
      "Wax Melts y Cera Aromática Chile (Bombones 100 g) | Paumonté",
    h1: "Wax Melts y Cera Aromática 100% Vegetal en Chile",
    metaDescription:
      "Compra cera aromática, wax melts y bombones de cera vegetal (100 g) hechos en Chile con promo Dúo automática. Aromas para el hogar sin humo con envío a todo Chile y retiro gratis en Puerto Montt.",
    intro:
      "Cera aromática, piezas y bombones de cera 100% vegetal moldeados a mano en Alerce, Puerto Montt para todo Chile. Disfruta aromas intensos para el hogar sin parafina, humo ni hollín como alternativa limpia a las velas aromáticas tradicionales, y combina dos pouches de 100 g con descuento automático en tu carrito.",
  },
  {
    category: "Discovery Sets",
    slug: "discovery-sets",
    title:
      "Discovery Sets y Cajas de Aromas para el Hogar en Chile | Paumonté",
    h1: "Discovery Sets y Cajas de Productos Aromáticos para el Hogar",
    metaDescription:
      "Prueba 4 u 8 aromas de bombones de cera y wax melts Paumonté en cajas kraft con cinta satinada. Regalos aromáticos con envío a todo Chile y retiro en Puerto Montt.",
    intro:
      "Cajas de degustación en papel kraft con ventana y lazo satinado ideales para descubrir tus aromas para el hogar favoritos entre familias Gourmand, Floral, Fresco Cítrico y Amaderado.",
  },
  {
    category: "Kits & Quemadores",
    slug: "kits-y-quemadores",
    title:
      "Quemadores Cerámicos y Kits de Wax Melts (Sin Llama Directa) Chile | Paumonté",
    h1: "Kits de Inicio y Quemadores Cerámicos para Bombones de Cera",
    metaDescription:
      "Empieza tu ritual aromático con el Kit de Inicio Completo o quemadores cerámicos esmaltados en Turquesa, Crema y Mostaza. Envío a todo Chile y retiro en Puerto Montt.",
    intro:
      "Quemadores de cerámica esmaltada pensados para fundir suavemente wax melts y bombones de cera vegetal sin quemar las esencias, disponibles solos o en kit completo con pouch de 100 g y velitas tealight.",
  },
  {
    category: "Edición Limitada",
    slug: "edicion-limitada",
    title:
      "Wax Melts y Bombones de Cera Edición Limitada Chile | Paumonté",
    h1: "Wax Melts y Aromas para el Hogar · Edición Limitada",
    metaDescription:
      "Lotes pequeños de wax melts y bombones de cera estacionales en Chile: Manzana Canela & Cookies y Pino, Naranja Dulce & Canela. Califican en promo 2 × $10.000 CLP.",
    intro:
      "Blends aromáticos artesanales de tiraje acotado hechos en Puerto Montt con envíos a regiones de Chile. Combínalos con cualquier pouch en la promo 2 × $10.000 CLP.",
  },
];

export function getCategoryBySlug(slug: string): CategorySeoConfig | undefined {
  return CATEGORY_SEO.find((c) => c.slug === slug);
}

export function getCategoryByName(
  category: ProductCategory
): CategorySeoConfig | undefined {
  return CATEGORY_SEO.find((c) => c.category === category);
}

export function absoluteUrl(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? CANONICAL_ORIGIN : `${CANONICAL_ORIGIN}${clean}`;
}

export function absoluteAssetUrl(imagePath: string): string {
  if (
    imagePath.startsWith("https://") ||
    imagePath.startsWith("http://") ||
    imagePath.startsWith("data:")
  ) {
    return imagePath;
  }
  const clean = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;
  return `${CANONICAL_ORIGIN}${clean}`;
}

export function getSchemaAvailability(product: Product): string {
  if (product.status === "proximamente") {
    return "https://schema.org/PreOrder";
  }
  if (!isProductPurchasable(product)) {
    return "https://schema.org/OutOfStock";
  }
  if (product.status === "ultimas_unidades") {
    return "https://schema.org/LimitedAvailability";
  }
  return "https://schema.org/InStock";
}

export function buildMerchantReturnPolicy() {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "CL",
    returnPolicyCountry: "CL",
    returnPolicyCategory:
      "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 10,
    returnMethod: "https://schema.org/ReturnByMail",
    returnFees: "https://schema.org/ReturnShippingFees",
    refundType: "https://schema.org/FullRefund",
    merchantReturnLink: absoluteUrl("/politica-de-devoluciones"),
  };
}

export function buildOrganizationSchema(
  siteConfig: SiteConfig = DEFAULT_SITE_CONFIG,
  products?: Product[]
) {
  const sameAs = [
    BRAND_CONFIG.instagramUrl,
    ...(siteConfig.googleReviewUrl ? [siteConfig.googleReviewUrl] : []),
  ];

  const visibleProducts = (products || []).filter((p) => p.status !== "oculto");
  const livePrices = visibleProducts
    .map((p) => applyDiscountedPrice(p.price, siteConfig.globalDiscountPercent))
    .filter((n) => Number.isFinite(n) && n > 0);
  const priceRange =
    livePrices.length > 0
      ? `${formatCLP(Math.min(...livePrices))} - ${formatCLP(
          Math.max(...livePrices)
        )} CLP`
      : "$3.490 - $11.990 CLP";

  return {
    "@type": "Store",
    "@id": `${CANONICAL_ORIGIN}/#organization`,
    name: BRAND_CONFIG.name,
    alternateName: "Paumonté Perfumería para el Hogar",
    url: CANONICAL_ORIGIN,
    logo: {
      "@type": "ImageObject",
      url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
    },
    image: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
    description:
      "Tienda online en Chile de cera aromática vegetal, wax melts, bombones de cera, quemadores cerámicos y productos aromáticos para el hogar (alternativa sin humo a velas aromáticas), elaborados en Alerce, Puerto Montt con envíos a todo Chile y retiro coordinado en Puerto Montt.",
    telephone: "+56962461811",
    priceRange,
    currenciesAccepted: "CLP",
    paymentAccepted:
      "Mercado Pago, Tarjeta de Débito, Tarjeta de Crédito, Transferencia Bancaria, Efectivo",
    knowsAbout: [
      "Wax melts",
      "Cera aromática 100% vegetal",
      "Bombones de cera",
      "Quemadores cerámicos",
      "Productos aromáticos para el hogar",
      "Velas aromáticas sin llama",
      "Regalos de Navidad en Puerto Montt",
      "Regalos artesanales listos para entregar en Puerto Montt y Chile",
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Alerce",
      addressLocality: "Puerto Montt",
      addressRegion: "Los Lagos",
      addressCountry: "CL",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: -41.3941802,
      longitude: -72.9145614,
    },
    location: {
      "@type": "Place",
      name: `Punto de retiro oficial Paumonté — ${
        siteConfig.pickupLocation || BRAND_CONFIG.pickupLocation
      }`,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Av. Presidente Ibáñez 432",
        addressLocality: "Puerto Montt",
        addressRegion: "Los Lagos",
        postalCode: "5501898",
        addressCountry: "CL",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: -41.4629103,
        longitude: -72.9289706,
      },
      hasMap: "https://www.google.com/maps/search/?api=1&query=-41.4629103,-72.9289706",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "10:30",
        closes: "19:30",
      },
    ],
    areaServed: [
      { "@type": "City", name: "Puerto Montt" },
      { "@type": "Place", name: "Alerce" },
      { "@type": "City", name: "Puerto Varas" },
      { "@type": "City", name: "Llanquihue" },
      { "@type": "AdministrativeArea", name: "Región de Los Lagos" },
      { "@type": "Country", name: "Chile" },
    ],
    hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
    sameAs,
  };
}

export function buildFaqSchema(siteConfig: SiteConfig = DEFAULT_SITE_CONFIG) {
  return {
    "@type": "FAQPage",
    "@id": `${CANONICAL_ORIGIN}/#faq`,
    mainEntity: buildStoreFaqs(siteConfig).map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildProductSchemaNode(
  product: Product,
  siteConfig?: SiteConfig
) {
  const categoryInfo = getCategoryByName(product.category);
  const productUrl = absoluteUrl(`/producto/${product.slug}`);
  const imgUrl = product.image.startsWith("data:")
    ? `${CANONICAL_ORIGIN}/images/pouch-wax-melts.jpg`
    : absoluteAssetUrl(product.image);
  const livePrice = applyDiscountedPrice(
    product.price,
    siteConfig?.globalDiscountPercent
  );

  const priceValidUntil =
    siteConfig?.countdownEnabled && siteConfig.countdownEndsAt
      ? siteConfig.countdownEndsAt.split("T")[0]
      : `${new Date().getUTCFullYear()}-12-31`;

  const material =
    product.id === "quemador-ceramico"
      ? "Cerámica esmaltada artesanal"
      : "Cera aromática 100% vegetal (soya)";

  return {
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    sku: product.id.toUpperCase(),
    description: product.description || product.subtitle,
    category: categoryInfo?.category || product.category,
    url: productUrl,
    image: [imgUrl],
    brand: {
      "@type": "Brand",
      name: BRAND_CONFIG.name,
    },
    countryOfOrigin: {
      "@type": "Country",
      name: "Chile",
    },
    material,
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Formato",
        value: product.weightOrSize,
      },
      {
        "@type": "PropertyValue",
        name: "Presentación",
        value: "Empaque artesanal kraft con cinta satinada listo para regalar",
      },
    ],
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "CLP",
      price: livePrice,
      priceValidUntil,
      availability: getSchemaAvailability(product),
      itemCondition: "https://schema.org/NewCondition",
      availableDeliveryMethod: [
        "http://purl.org/goodrelations/v1#DeliveryModePickUp",
        "http://purl.org/goodrelations/v1#DeliveryModeParcelService",
      ],
      seller: {
        "@id": `${CANONICAL_ORIGIN}/#organization`,
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingLabel: "Retiro gratis en Puerto Montt (coord.)",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: 0,
          currency: "CLP",
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "CL",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 4,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
    },
  };
}

export function buildHomeGraphSchema(catalog: CatalogState) {
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  const siteConfig = catalog.siteConfig ?? DEFAULT_SITE_CONFIG;
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(siteConfig, visibleProducts),
      {
        "@type": "WebSite",
        "@id": `${CANONICAL_ORIGIN}/#website`,
        url: CANONICAL_ORIGIN,
        name: "Paumonté | Wax Melts, Cera Aromática y Bombones para el Hogar — Chile",
        inLanguage: "es-CL",
        publisher: {
          "@id": `${CANONICAL_ORIGIN}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${CANONICAL_ORIGIN}/?q={search_term_string}#catalogo`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        "@id": `${CANONICAL_ORIGIN}/#catalog`,
        name: "Catálogo de Wax Melts y Kits Paumonté",
        numberOfItems: visibleProducts.length,
        itemListElement: visibleProducts.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/producto/${product.slug}`),
          item: buildProductSchemaNode(product, siteConfig),
        })),
      },
      buildFaqSchema(siteConfig),
    ],
  };
}
