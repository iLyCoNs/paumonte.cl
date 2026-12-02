import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getCatalogState } from "@/lib/catalogStore";
import { calculateOrder, type RawCartLine } from "@/lib/pricing";
import {
  buildOrderLineItems,
  generateExternalReference,
  getOrders,
  type OrderRecord,
  updateOrderByAdmin,
  upsertOrder,
  validateCustomerAndDeliveryInput,
  type FulfillmentStatus,
  type PaymentStatus,
  type RawCustomerDeliveryInput,
} from "@/lib/orderStore";

interface WhatsAppOrderBody extends RawCustomerDeliveryInput {
  items?: RawCartLine[];
  whatsappPaymentPreference?: string;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  let body: WhatsAppOrderBody;
  try {
    body = (await req.json()) as WhatsAppOrderBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Tu carrito está vacío." },
      { status: 400 }
    );
  }

  try {
    const liveCatalog = await getCatalogState();
    const calculated = calculateOrder(body.items, liveCatalog, {
      enforceStock: true,
    });
    if (calculated.items.length === 0 || calculated.finalTotal <= 0) {
      return NextResponse.json(
        { error: "No hay productos válidos en tu pedido." },
        { status: 400 }
      );
    }

    const { customer, delivery } = validateCustomerAndDeliveryInput(
      body,
      liveCatalog.siteConfig
    );

    const externalReference = generateExternalReference();
    const now = new Date().toISOString();

    const order: OrderRecord = {
      id: externalReference,
      externalReference,
      createdAt: now,
      updatedAt: now,
      paymentChannel: "whatsapp",
      paymentStatus: "whatsapp_pending",
      fulfillmentStatus: "nuevo",
      campaignId: liveCatalog.siteConfig.activeCampaignId,
      customer,
      delivery,
      items: buildOrderLineItems(calculated),
      subtotal: calculated.subtotal,
      promoDiscount: calculated.promoDiscount,
      total: calculated.finalTotal,
      whatsappPaymentPreference:
        body.whatsappPaymentPreference === "efectivo"
          ? "Efectivo contra entrega"
          : "Transferencia bancaria",
      stockDeducted: false,
    };

    const saved = await upsertOrder(order);

    return NextResponse.json({
      order: {
        externalReference: saved.externalReference,
        total: saved.total,
        promoDiscount: saved.promoDiscount,
        deliveryLabel: saved.delivery.label,
        deliveryAddress: saved.delivery.address,
        deliveryCommune: saved.delivery.commune,
        preferredSchedule: saved.delivery.preferredSchedule,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudo registrar el pedido.",
      },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: {
    id?: string;
    fulfillmentStatus?: FulfillmentStatus;
    paymentStatus?: PaymentStatus;
  };
  try {
    body = (await req.json()) as {
      id?: string;
      fulfillmentStatus?: FulfillmentStatus;
      paymentStatus?: PaymentStatus;
    };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json(
      { error: "Se requiere el ID del pedido." },
      { status: 400 }
    );
  }

  try {
    const updated = await updateOrderByAdmin({
      id: body.id,
      fulfillmentStatus: body.fulfillmentStatus,
      paymentStatus: body.paymentStatus,
    });
    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudo actualizar el pedido.",
      },
      { status: 400 }
    );
  }
}
