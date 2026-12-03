import fs from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_SITE_CONFIG,
  type CatalogState,
  type ProductStatus,
  type SiteConfig,
} from "@/data/catalog";
import {
  getCatalogState,
  getKvConfig,
  saveCatalogState,
  type StorageMode,
} from "@/lib/catalogStore";
import { type CalculatedOrder } from "@/lib/pricing";
import {
  ORDER_FULFILLMENT_META,
  PAYMENT_STATUS_META,
  SCHEDULE_OPTIONS,
  type DeliveryMethod,
  type FulfillmentStatus,
  type OrderCustomerInfo,
  type OrderDeliveryInfo,
  type OrderLineItem,
  type OrderRecord,
  type PaymentChannel,
  type PaymentStatus,
} from "@/lib/orderTypes";

export {
  ORDER_FULFILLMENT_META,
  PAYMENT_STATUS_META,
  SCHEDULE_OPTIONS,
  type DeliveryMethod,
  type FulfillmentStatus,
  type OrderCustomerInfo,
  type OrderDeliveryInfo,
  type OrderLineItem,
  type OrderRecord,
  type PaymentChannel,
  type PaymentStatus,
};

export interface RawCustomerDeliveryInput {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  deliveryMethod?: DeliveryMethod;
  address?: string;
  commune?: string;
  preferredSchedule?: string;
  notes?: string;
}

export interface MercadoPagoPaymentPayload {
  id?: string | number;
  status?: string;
  status_detail?: string;
  payment_method_id?: string;
  payment_type_id?: string;
  transaction_amount?: number;
  date_approved?: string | null;
  external_reference?: string | null;
  payer?: {
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    phone?: { number?: string | null } | null;
  } | null;
  metadata?: Record<string, unknown> | null;
}

const KV_ORDERS_KEY = "paumonte:orders:v1";
const LOCAL_ORDERS_PATH = path.join(process.cwd(), "data", "orders-store.json");
const MAX_STORED_ORDERS = 500;

let memoryOrders: OrderRecord[] = [];

export function getDeliveryLabel(method: DeliveryMethod): string {
  switch (method) {
    case "retiro":
      return "Retiro presencial sin costo (Puerto Montt)";
    case "puerto-montt":
      return "Despacho domicilio Puerto Montt / Alerce";
    case "regiones":
      return "Envío a regiones (Starken / Chilexpress por pagar)";
  }
}

export function validateCustomerAndDeliveryInput(
  raw: RawCustomerDeliveryInput,
  siteConfig: SiteConfig = DEFAULT_SITE_CONFIG
): { customer: OrderCustomerInfo; delivery: OrderDeliveryInfo } {
  const name = String(raw.customerName || "").trim();
  if (name.length < 2) {
    throw new Error("Ingresa tu nombre completo para registrar tu pedido.");
  }

  const rawPhone = String(raw.customerPhone || "").trim();
  const phoneDigits = rawPhone.replace(/\D/g, "");
  if (phoneDigits.length < 8) {
    throw new Error("Ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).");
  }

  const email = String(raw.customerEmail || "").trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Ingresa un correo electrónico válido para tu comprobante.");
  }

  const method: DeliveryMethod =
    raw.deliveryMethod === "puerto-montt" || raw.deliveryMethod === "regiones"
      ? raw.deliveryMethod
      : "retiro";

  const addressInput = String(raw.address || "").trim();
  const communeInput = String(raw.commune || "").trim();

  if (method !== "retiro" && addressInput.length < 5) {
    throw new Error(
      "Ingresa la dirección exacta de entrega (calle, número y depto/casa)."
    );
  }

  if (method === "regiones" && communeInput.length < 2) {
    throw new Error("Ingresa tu ciudad o comuna para el envío a regiones.");
  }

  const preferredSchedule =
    String(raw.preferredSchedule || "").trim() || SCHEDULE_OPTIONS[0];
  const notes = String(raw.notes || "").trim().slice(0, 300);

  return {
    customer: {
      name: name.slice(0, 100),
      phone: rawPhone.slice(0, 30),
      email: email.slice(0, 120),
    },
    delivery: {
      method,
      label: getDeliveryLabel(method),
      address:
        method === "retiro"
          ? siteConfig.pickupLocation
          : addressInput.slice(0, 220),
      commune:
        method === "retiro"
          ? "Puerto Montt (Punto de retiro)"
          : method === "puerto-montt"
            ? communeInput.slice(0, 80) || "Puerto Montt / Alerce"
            : communeInput.slice(0, 80),
      preferredSchedule: preferredSchedule.slice(0, 120),
      notes,
    },
  };
}

export function generateExternalReference(): string {
  return `PAU-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;
}

export function buildOrderLineItems(order: CalculatedOrder): OrderLineItem[] {
  return order.items.map((item) => ({
    productId: item.product.id,
    productName: item.product.name,
    quantity: item.quantity,
    baseUnitPrice: item.baseUnitPrice,
    unitPrice: item.unitPrice,
    lineTotal: item.unitPrice * item.quantity,
    scentName: item.scentName,
    finishName: item.finishName,
  }));
}

export async function getOrders(): Promise<OrderRecord[]> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_ORDERS_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          const parsedFirst = JSON.parse(json.result) as unknown;
          const list =
            typeof parsedFirst === "string"
              ? (JSON.parse(parsedFirst) as OrderRecord[])
              : (parsedFirst as OrderRecord[]);
          if (Array.isArray(list)) {
            return list;
          }
        }
      }
    } catch (err) {
      console.error("[OrderStore KV Read Error]", err);
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_ORDERS_PATH, "utf-8");
    const parsed = JSON.parse(raw) as OrderRecord[];
    if (Array.isArray(parsed)) {
      memoryOrders = parsed;
      return parsed;
    }
  } catch {
    // No local orders file yet
  }

  return memoryOrders;
}

async function saveOrdersList(orders: OrderRecord[]): Promise<StorageMode> {
  const trimmed = [...orders]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, MAX_STORED_ORDERS);

  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", KV_ORDERS_KEY, JSON.stringify(trimmed)]),
    });
    if (!res.ok) {
      throw new Error("No se pudo guardar el registro de pedidos en Upstash Redis.");
    }
    memoryOrders = trimmed;
    return "kv";
  }

  memoryOrders = trimmed;
  try {
    await fs.mkdir(path.dirname(LOCAL_ORDERS_PATH), { recursive: true });
    await fs.writeFile(LOCAL_ORDERS_PATH, JSON.stringify(trimmed, null, 2), "utf-8");
    return "file";
  } catch {
    return "memory";
  }
}

export async function findOrderByReference(
  externalReference: string
): Promise<OrderRecord | null> {
  const orders = await getOrders();
  return (
    orders.find((o) => o.externalReference === externalReference) ?? null
  );
}

export async function upsertOrder(order: OrderRecord): Promise<OrderRecord> {
  const orders = await getOrders();
  const idx = orders.findIndex(
    (o) =>
      o.id === order.id || o.externalReference === order.externalReference
  );
  const nextList = [...orders];
  if (idx >= 0) {
    nextList[idx] = { ...order, updatedAt: new Date().toISOString() };
  } else {
    nextList.unshift(order);
  }
  await saveOrdersList(nextList);
  return idx >= 0 ? nextList[idx] : order;
}

async function deductStockForOrder(
  order: OrderRecord,
  catalogOverride?: CatalogState
): Promise<boolean> {
  if (order.stockDeducted) return false;
  const catalog = catalogOverride ?? (await getCatalogState());
  let changed = false;

  const qtyByProduct = new Map<string, number>();
  for (const item of order.items) {
    qtyByProduct.set(
      item.productId,
      (qtyByProduct.get(item.productId) ?? 0) + item.quantity
    );
  }

  const nextProducts = catalog.products.map((product) => {
    const boughtQty = qtyByProduct.get(product.id);
    if (!boughtQty || product.stock === null) return product;
    const remaining = Math.max(0, product.stock - boughtQty);
    changed = true;
    const nextStatus: ProductStatus =
      remaining === 0
        ? "agotado"
        : remaining <= 3 && product.status === "disponible"
          ? "ultimas_unidades"
          : product.status;
    return {
      ...product,
      stock: remaining,
      status: nextStatus,
    };
  });

  if (changed) {
    await saveCatalogState({
      ...catalog,
      products: nextProducts,
    });
  }
  return true;
}

export function mapMercadoPagoStatus(status?: string): PaymentStatus {
  if (status === "approved") return "approved";
  if (status === "rejected") return "rejected";
  if (
    status === "cancelled" ||
    status === "refunded" ||
    status === "charged_back"
  ) {
    return "cancelled";
  }
  return "pending";
}

export async function reconcileMercadoPagoPayment(
  payment: MercadoPagoPaymentPayload,
  expectedRef?: string | null
): Promise<OrderRecord | null> {
  const ref = String(
    payment.external_reference || expectedRef || ""
  ).trim();
  if (!ref) return null;

  const orders = await getOrders();
  const existing = orders.find((o) => o.externalReference === ref);
  const mappedPaymentStatus = mapMercadoPagoStatus(payment.status);
  const paymentIdStr = payment.id !== undefined ? String(payment.id) : undefined;
  const now = new Date().toISOString();

  const methodReadable = [payment.payment_method_id, payment.payment_type_id]
    .filter(Boolean)
    .join(" · ");

  if (!existing) {
    const meta = (payment.metadata || {}) as Record<string, unknown>;
    const payerName = [payment.payer?.first_name, payment.payer?.last_name]
      .filter(Boolean)
      .join(" ")
      .trim();

    const recovered: OrderRecord = {
      id: ref,
      externalReference: ref,
      createdAt: now,
      updatedAt: now,
      paymentChannel: "mercadopago",
      paymentStatus: mappedPaymentStatus,
      fulfillmentStatus:
        mappedPaymentStatus === "cancelled" || mappedPaymentStatus === "rejected"
          ? "cancelado"
          : "nuevo",
      customer: {
        name:
          String(meta.customer_name || payerName || "Cliente Mercado Pago").trim(),
        phone: String(
          meta.customer_phone || payment.payer?.phone?.number || "Sin teléfono"
        ),
        email: String(meta.customer_email || payment.payer?.email || ""),
      },
      delivery: {
        method:
          meta.delivery_method === "puerto-montt" ||
          meta.delivery_method === "regiones"
            ? meta.delivery_method
            : "retiro",
        label: getDeliveryLabel(
          meta.delivery_method === "puerto-montt" ||
            meta.delivery_method === "regiones"
            ? meta.delivery_method
            : "retiro"
        ),
        address: String(
          meta.delivery_address ||
            meta.address_or_note ||
            DEFAULT_SITE_CONFIG.pickupLocation
        ),
        commune: String(meta.delivery_commune || "Puerto Montt"),
        preferredSchedule: String(
          meta.preferred_schedule || SCHEDULE_OPTIONS[0]
        ),
        notes: String(meta.delivery_notes || ""),
      },
      items: [],
      subtotal: Number(payment.transaction_amount || meta.total_clp || 0),
      promoDiscount: Number(meta.promo_discount_clp || 0),
      total: Number(payment.transaction_amount || meta.total_clp || 0),
      mpPaymentId: paymentIdStr,
      mpStatus: payment.status,
      mpStatusDetail: payment.status_detail,
      mpPaymentMethod: methodReadable || undefined,
      mpPaymentType: payment.payment_type_id,
      mpTransactionAmount:
        typeof payment.transaction_amount === "number"
          ? payment.transaction_amount
          : undefined,
      mpPaidAt: payment.date_approved || undefined,
      stockDeducted: false,
    };

    return upsertOrder(recovered);
  }

  let stockDeducted = Boolean(existing.stockDeducted);
  if (mappedPaymentStatus === "approved" && !stockDeducted) {
    stockDeducted = await deductStockForOrder(existing);
  }

  const nextFulfillment: FulfillmentStatus =
    mappedPaymentStatus === "cancelled" || mappedPaymentStatus === "rejected"
      ? existing.fulfillmentStatus === "nuevo"
        ? "cancelado"
        : existing.fulfillmentStatus
      : existing.fulfillmentStatus === "cancelado"
        ? "nuevo"
        : existing.fulfillmentStatus;

  const updated: OrderRecord = {
    ...existing,
    updatedAt: now,
    paymentStatus: mappedPaymentStatus,
    fulfillmentStatus: nextFulfillment,
    mpPaymentId: paymentIdStr || existing.mpPaymentId,
    mpStatus: payment.status || existing.mpStatus,
    mpStatusDetail: payment.status_detail || existing.mpStatusDetail,
    mpPaymentMethod: methodReadable || existing.mpPaymentMethod,
    mpPaymentType: payment.payment_type_id || existing.mpPaymentType,
    mpTransactionAmount:
      typeof payment.transaction_amount === "number"
        ? payment.transaction_amount
        : existing.mpTransactionAmount,
    mpPaidAt: payment.date_approved || existing.mpPaidAt,
    stockDeducted,
  };

  return upsertOrder(updated);
}

export async function updateOrderByAdmin(params: {
  id: string;
  fulfillmentStatus?: FulfillmentStatus;
  paymentStatus?: PaymentStatus;
}): Promise<OrderRecord> {
  const orders = await getOrders();
  const target = orders.find((o) => o.id === params.id);
  if (!target) {
    throw new Error("Pedido no encontrado.");
  }

  const now = new Date().toISOString();
  const nextPaymentStatus = params.paymentStatus ?? target.paymentStatus;
  const nextFulfillmentStatus =
    params.fulfillmentStatus ?? target.fulfillmentStatus;

  let stockDeducted = Boolean(target.stockDeducted);
  if (
    (nextPaymentStatus === "approved" || nextFulfillmentStatus === "entregado") &&
    !stockDeducted
  ) {
    stockDeducted = await deductStockForOrder(target);
  }

  const deliveredAt =
    nextFulfillmentStatus === "entregado"
      ? target.deliveredAt || now
      : params.fulfillmentStatus !== undefined
        ? undefined
        : target.deliveredAt;

  const updated: OrderRecord = {
    ...target,
    updatedAt: now,
    paymentStatus: nextPaymentStatus,
    fulfillmentStatus: nextFulfillmentStatus,
    deliveredAt,
    mpPaidAt:
      nextPaymentStatus === "approved" && !target.mpPaidAt
        ? now
        : target.mpPaidAt,
    stockDeducted,
  };

  return upsertOrder(updated);
}

export async function createManualOrderByAdmin(params: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryMethod?: DeliveryMethod;
  address?: string;
  commune?: string;
  preferredSchedule?: string;
  notes?: string;
  paymentChannel: PaymentChannel;
  markApproved: boolean;
  markDelivered: boolean;
  items: OrderLineItem[];
  discount?: number;
  totalOverride?: number;
}): Promise<OrderRecord> {
  const name = params.customerName.trim();
  if (name.length < 2) {
    throw new Error("Ingresa el nombre del comprador.");
  }
  if (!Array.isArray(params.items) || params.items.length === 0) {
    throw new Error("Agrega al menos un producto a la venta.");
  }

  const catalog = await getCatalogState();
  const subtotal = params.items.reduce((sum, i) => sum + i.lineTotal, 0);
  const promoDiscount = Math.max(0, Math.round(Number(params.discount) || 0));
  const total =
    params.totalOverride !== undefined && params.totalOverride > 0
      ? Math.round(params.totalOverride)
      : Math.max(0, subtotal - promoDiscount);

  const method: DeliveryMethod = params.deliveryMethod || "retiro";
  const now = new Date().toISOString();
  const ref = generateExternalReference();

  const baseOrder: OrderRecord = {
    id: ref,
    externalReference: ref,
    createdAt: now,
    updatedAt: now,
    deliveredAt: params.markDelivered ? now : undefined,
    paymentChannel: params.paymentChannel,
    paymentStatus: params.markApproved ? "approved" : "whatsapp_pending",
    fulfillmentStatus: params.markDelivered ? "entregado" : "nuevo",
    campaignId: catalog.siteConfig?.activeCampaignId,
    customer: {
      name,
      phone: params.customerPhone.trim() || "Sin teléfono",
      email: (params.customerEmail || "").trim(),
    },
    delivery: {
      method,
      label: getDeliveryLabel(method),
      address:
        method === "retiro"
          ? catalog.siteConfig?.pickupLocation ||
            DEFAULT_SITE_CONFIG.pickupLocation
          : (params.address || "").trim() || "Coordinado directo",
      commune:
        method === "retiro"
          ? "Puerto Montt (Punto de retiro)"
          : (params.commune || "Puerto Montt").trim(),
      preferredSchedule:
        (params.preferredSchedule || "").trim() || SCHEDULE_OPTIONS[0],
      notes: (params.notes || "").trim(),
    },
    items: params.items,
    subtotal,
    promoDiscount,
    total,
    mpPaidAt: params.markApproved ? now : undefined,
    stockDeducted: false,
  };

  if (params.markApproved || params.markDelivered) {
    baseOrder.stockDeducted = await deductStockForOrder(baseOrder, catalog);
  }

  return upsertOrder(baseOrder);
}

export async function deleteOrderByAdmin(id: string): Promise<void> {
  const orders = await getOrders();
  const next = orders.filter((o) => o.id !== id);
  await saveOrdersList(next);
}
