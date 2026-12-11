import {
  BRAND_CONFIG,
  isProductPurchasable,
  type CatalogState,
  type Product,
} from "@/data/catalog";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { CANONICAL_ORIGIN, absoluteAssetUrl, absoluteUrl } from "@/lib/seo";

/** Google Product Taxonomy leaf for Home Fragrances (was erroneously 595 = Mirrors). */
export const GOOGLE_HOME_FRAGRANCES_CATEGORY_ID = "592";
export const GOOGLE_HOME_FRAGRANCES_CATEGORY_PATH =
  "Home & Garden > Decor > Home Fragrances";

export interface NormalizedFeedProduct {
  id: string;
  title: string;
  description: string;
  link: string;
  imageLink: string;
  additionalImageLink: string;
  category: string;
  highlights: string[];
  basePriceClp: number;
  livePriceClp: number;
  merchantAvailability: "in_stock" | "out_of_stock" | "preorder";
  openAiAvailability: "in_stock" | "out_of_stock" | "pre_order";
  material: string;
  weightText: string;
  scentSummary: string;
  finishSummary: string;
}

export function resolveFeedImageUrl(image: string): string {
  if (!image || image.startsWith("data:")) {
    return absoluteAssetUrl("/images/pouch-wax-melts.jpg");
  }
  return absoluteAssetUrl(image);
}

function buildRichProductDescription(
  product: Product,
  catalog: CatalogState,
  scentSummary: string,
  finishSummary: string
): string {
  const parts: string[] = [
    product.description || product.subtitle,
    `Formato: ${product.weightOrSize}.`,
  ];

  if (scentSummary) {
    parts.push(`Aromas disponibles: ${scentSummary}.`);
  }
  if (finishSummary) {
    parts.push(`Acabados cerámicos: ${finishSummary}.`);
  }
  if (product.promoEligible2x10k && catalog.siteConfig?.duoPromoEnabled !== false) {
    const duo = catalog.siteConfig?.duoPromoPrice || 10000;
    parts.push(`Califica en promo Dúo 2 × $${duo.toLocaleString("es-CL")} CLP.`);
  }
  parts.push(
    "Presentación artesanal en empaque kraft con cinta satinada listo para regalar. Retiro gratis en Puerto Montt (Av. Presidente Ibáñez #432) y envíos a todo Chile."
  );
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function normalizeCatalogForFeeds(
  catalog: CatalogState
): NormalizedFeedProduct[] {
  const siteConfig = catalog.siteConfig;
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  const activeScents = catalog.fragrances
    .filter((f) => f.available !== false)
    .map((f) => f.name);
  const activeFinishes = catalog.finishes
    .filter((f) => f.available !== false)
    .map((f) => f.name);
  const fallbackImg = absoluteAssetUrl("/images/hero-ritual.jpg");

  return visibleProducts.map((product) => {
    const purchasable = isProductPurchasable(product);
    const merchantAvailability: NormalizedFeedProduct["merchantAvailability"] =
      product.status === "proximamente"
        ? "preorder"
        : !purchasable
          ? "out_of_stock"
          : "in_stock";
    const openAiAvailability: NormalizedFeedProduct["openAiAvailability"] =
      merchantAvailability === "preorder" ? "pre_order" : merchantAvailability;

    const basePriceClp = Math.max(100, Math.round(Number(product.price) || 0));
    const livePriceClp = applyDiscountedPrice(
      basePriceClp,
      siteConfig?.globalDiscountPercent
    );

    const scentSummary = product.requiresScentSelection
      ? activeScents.slice(0, 6).join(", ")
      : "";
    const finishSummary = product.requiresFinishSelection
      ? activeFinishes.slice(0, 4).join(", ")
      : "";

    const material =
      product.id === "quemador-ceramico"
        ? "Cerámica esmaltada artesanal"
        : "Cera 100% vegetal de soya libre de parafina";

    return {
      id: product.id.toUpperCase(),
      title: `${product.name} — ${BRAND_CONFIG.name}`.slice(0, 150),
      description: buildRichProductDescription(
        product,
        catalog,
        scentSummary,
        finishSummary
      ),
      link: absoluteUrl(`/producto/${product.slug}`),
      imageLink: resolveFeedImageUrl(product.image),
      additionalImageLink: fallbackImg,
      category: product.category,
      highlights: (product.highlights || []).slice(0, 5),
      basePriceClp,
      livePriceClp,
      merchantAvailability,
      openAiAvailability,
      material,
      weightText: product.weightOrSize,
      scentSummary,
      finishSummary,
    };
  });
}

export interface OpenAiProductFeedItem {
  item_id: string;
  title: string;
  description: string;
  url: string;
  link: string;
  image_url: string;
  image_link: string;
  additional_image_urls: string[];
  brand: string;
  seller_name: string;
  seller_url: string;
  seller_privacy_policy: string;
  seller_tos: string;
  return_policy: string;
  return_window: number;
  condition: "new";
  availability: "in_stock" | "out_of_stock" | "pre_order";
  price: string;
  sale_price?: string;
  product_category: string;
  material: string;
  is_eligible_search: boolean;
  enable_search: boolean;
  is_eligible_checkout: boolean;
  enable_checkout: boolean;
  shipping: string[];
  pickup_location: string;
}

export function buildOpenAiFeedItems(
  catalog: CatalogState
): OpenAiProductFeedItem[] {
  const pickup =
    catalog.siteConfig?.pickupLocation || BRAND_CONFIG.pickupLocation;
  const returnUrl = absoluteUrl("/politica-de-devoluciones");

  return normalizeCatalogForFeeds(catalog).map((item) => {
    const record: OpenAiProductFeedItem = {
      item_id: item.id,
      title: item.title,
      description: item.description,
      url: item.link,
      link: item.link,
      image_url: item.imageLink,
      image_link: item.imageLink,
      additional_image_urls: [item.additionalImageLink],
      brand: BRAND_CONFIG.name,
      seller_name: BRAND_CONFIG.name,
      seller_url: CANONICAL_ORIGIN,
      seller_privacy_policy: returnUrl,
      seller_tos: returnUrl,
      return_policy: returnUrl,
      return_window: 10,
      condition: "new",
      availability: item.openAiAvailability,
      price: `${item.basePriceClp} CLP`,
      product_category: `${GOOGLE_HOME_FRAGRANCES_CATEGORY_PATH} > ${item.category}`,
      material: item.material,
      is_eligible_search: true,
      enable_search: true,
      is_eligible_checkout: false,
      enable_checkout: false,
      shipping: [
        "CL:Retiro presencial gratis en Puerto Montt (coord.):0 CLP",
      ],
      pickup_location: pickup,
    };

    if (item.livePriceClp < item.basePriceClp) {
      record.sale_price = `${item.livePriceClp} CLP`;
    }

    return record;
  });
}
