import {
  DEFAULT_CATALOG_STATE,
  isProductPurchasable,
  type CatalogState,
  type Product,
} from "@/data/catalog";

export interface RawCartLine {
  productId: string;
  quantity: number;
  scentId?: string;
  finishId?: string;
}

export interface ValidatedOrderItem {
  cartKey: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  scentId?: string;
  scentName?: string;
  finishId?: string;
  finishName?: string;
  promoEligible2x10k: boolean;
}

export interface MercadoPagoLineItem {
  id: string;
  title: string;
  description: string;
  category_id: string;
  quantity: number;
  currency_id: "CLP";
  unit_price: number;
}

export interface CalculatedOrder {
  items: ValidatedOrderItem[];
  totalItems: number;
  subtotal: number;
  eligiblePouchCount: number;
  promoPairsCount: number;
  promoDiscount: number;
  remainingForNextPromo: number;
  finalTotal: number;
  mpItems: MercadoPagoLineItem[];
}

export function calculateOrder(
  rawLines: RawCartLine[],
  catalog: Pick<CatalogState, "products" | "fragrances" | "finishes"> = DEFAULT_CATALOG_STATE,
  options: { enforceStock?: boolean } = {}
): CalculatedOrder {
  const { products, fragrances, finishes } = catalog;
  const validatedMap = new Map<string, ValidatedOrderItem>();
  const productTotalQty = new Map<string, number>();

  for (const raw of rawLines) {
    if (!raw || typeof raw.productId !== "string") continue;
    const qty = Math.floor(Number(raw.quantity));
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const boundedQty = Math.min(qty, 50);

    const product = products.find((p) => p.id === raw.productId);
    if (!product) {
      throw new Error(`Producto no encontrado en el catálogo: ${raw.productId}`);
    }

    if (options.enforceStock && !isProductPurchasable(product)) {
      const reason =
        product.status === "proximamente"
          ? "aún está marcado como Próximamente"
          : "se encuentra Agotado";
      throw new Error(`"${product.name}" ${reason}.`);
    }

    const nextProductQty = (productTotalQty.get(product.id) ?? 0) + boundedQty;
    if (
      options.enforceStock &&
      product.stock !== null &&
      nextProductQty > product.stock
    ) {
      throw new Error(
        `Solo quedan ${product.stock} unidades disponibles de "${product.name}".`
      );
    }
    productTotalQty.set(product.id, nextProductQty);

    const activeFragrances = fragrances.filter((f) => f.available !== false);
    const activeFinishes = finishes.filter((w) => w.available !== false);

    const resolvedScent = raw.scentId
      ? fragrances.find((f) => f.id === raw.scentId)
      : product.requiresScentSelection
        ? activeFragrances[0] || fragrances[0]
        : undefined;

    const resolvedFinish = raw.finishId
      ? finishes.find((w) => w.id === raw.finishId)
      : product.requiresFinishSelection
        ? activeFinishes[0] || finishes[0]
        : undefined;

    const cartKey = `${product.id}::${resolvedScent?.id ?? "none"}::${
      resolvedFinish?.id ?? "none"
    }`;

    const existing = validatedMap.get(cartKey);
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + boundedQty);
    } else {
      validatedMap.set(cartKey, {
        cartKey,
        product,
        quantity: boundedQty,
        unitPrice: product.price,
        scentId: resolvedScent?.id,
        scentName: resolvedScent?.name,
        finishId: resolvedFinish?.id,
        finishName: resolvedFinish?.name,
        promoEligible2x10k: Boolean(product.promoEligible2x10k),
      });
    }
  }

  const items = Array.from(validatedMap.values());
  let totalItems = 0;
  let subtotal = 0;

  interface EligibleUnit {
    unitPrice: number;
    label: string;
    productId: string;
  }
  const eligibleUnits: EligibleUnit[] = [];
  const mpItems: MercadoPagoLineItem[] = [];

  for (const item of items) {
    totalItems += item.quantity;
    subtotal += item.unitPrice * item.quantity;

    const variantLabel = [item.scentName, item.finishName]
      .filter(Boolean)
      .join(" · ");

    if (item.promoEligible2x10k) {
      for (let i = 0; i < item.quantity; i++) {
        eligibleUnits.push({
          unitPrice: item.unitPrice,
          label: item.scentName || item.product.name,
          productId: item.product.id,
        });
      }
    } else {
      mpItems.push({
        id: item.product.id,
        title: variantLabel ? `${item.product.name} (${variantLabel})` : item.product.name,
        description: item.product.subtitle,
        category_id: "home",
        quantity: item.quantity,
        currency_id: "CLP",
        unit_price: item.unitPrice,
      });
    }
  }

  eligibleUnits.sort((a, b) => b.unitPrice - a.unitPrice);
  const eligiblePouchCount = eligibleUnits.length;
  const promoPairsCount = Math.floor(eligiblePouchCount / 2);
  let promoDiscount = 0;

  for (let p = 0; p < promoPairsCount; p++) {
    const first = eligibleUnits[p * 2];
    const second = eligibleUnits[p * 2 + 1];
    const pairRegular = first.unitPrice + second.unitPrice;
    const pairPrice = Math.min(pairRegular, 10000);
    if (pairRegular > pairPrice) {
      promoDiscount += pairRegular - pairPrice;
    }

    mpItems.push({
      id: "pack-duo-2x10000",
      title: `Pack Dúo 2×$10.000 (${first.label} + ${second.label})`,
      description: "2 Pouches 100 g de Wax Melts 100% cera vegetal",
      category_id: "home",
      quantity: 1,
      currency_id: "CLP",
      unit_price: pairPrice,
    });
  }

  if (eligiblePouchCount % 2 === 1) {
    const leftover = eligibleUnits[eligiblePouchCount - 1];
    mpItems.push({
      id: leftover.productId,
      title: `Wax Melts Pouch 100 g (${leftover.label})`,
      description: "100% cera vegetal moldeados a mano",
      category_id: "home",
      quantity: 1,
      currency_id: "CLP",
      unit_price: leftover.unitPrice,
    });
  }

  const remainingForNextPromo = eligiblePouchCount % 2 === 1 ? 1 : 0;
  const finalTotal = Math.max(0, subtotal - promoDiscount);

  return {
    items,
    totalItems,
    subtotal,
    eligiblePouchCount,
    promoPairsCount,
    promoDiscount,
    remainingForNextPromo,
    finalTotal,
    mpItems,
  };
}
