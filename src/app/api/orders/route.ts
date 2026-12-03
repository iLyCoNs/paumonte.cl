import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getCatalogState } from "@/lib/catalogStore";
import { calculateOrder, type RawCartLine } from "@/lib/pricing";
import {
  buildOrderLineItems,
  createManualOrderByAdmin,
  deleteOrderByAdmin,
  generateExternalReference,
  getOrders,
  type DeliveryMethod,
  type FulfillmentStatus,
  type OrderLineItem,
  type OrderRecord,
  type PaymentChannel,
  type PaymentStatus,
  type RawCustomerDeliveryInput,
  updateOrderByAdmin,
  upsertOrder,
  validateCustomerAndDeliveryInput,
} from "@/lib/orderStore";

interface WhatsAppOrderBody extends RawCustomerDeliveryInput {
  items?: RawCartLine[];
  whatsappPaymentPreference?: string;
}

interface ManualAdminOrderBody {
  mode: "manual";
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  deliveryMethod?: DeliveryMethod;
  address?: string;
  commune?: string;
  preferredSchedule?: string;
  notes?: string;
  paymentChannel?: PaymentChannel;
  markApproved?: boolean;
  markDelivered?: boolean;
  items?: Array<{
    productId: string;
    quantity: number;
    scentId?: string;
    finishId?: string;
  }>;
  discount?: number;
  totalOverride?: number;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  let body: WhatsAppOrderBody | ManualAdminOrderBody;
  try {
    body = (await req.json()) as WhatsAppOrderBody | ManualAdminOrderBody;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if ("mode" in body && body.mode === "manual") {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }
    try {
      const liveCatalog = await getCatalogState();
      const rawItems = Array.isArray(body.items) ? body.items : [];
      const orderLines: OrderLineItem[] = rawItems
        .map((line) => {
          const prod = liveCatalog.products.find(
            (p) => p.id === line.productId
          );
          if (!prod) return null;
          const qty = Math.max(1, Math.min(100, Math.floor(line.quantity || 1)));
          const scent = line.scentId
            ? liveCatalog.fragrances.find((f) => f.id === line.scentId)
            : undefined;
          const finish = line.finishId
            ? liveCatalog.finishes.find((w) => w.id === line.finishId)
            : undefined;
          return {
            productId: prod.id,
            productName: prod.name,
            quantity: qty,
            baseUnitPrice: prod.price,
            unitPrice: prod.price,
            lineTotal: prod.price * qty,
            scentName: scent?.name,
            finishName: finish?.name,
          } as OrderLineItem;
        })
        .filter((x): x is OrderLineItem => x !== null);

      const saved = await createManualOrderByAdmin({
        customerName: body.customerName || "",
        customerPhone: body.customerPhone || "",
        customerEmail: body.customerEmail,
        deliveryMethod: body.deliveryMethod,
        address: body.address,
        commune: body.commune,
        preferredSchedule: body.preferredSchedule,
        notes: body.notes,
        paymentChannel: body.paymentChannel || "presencial",
        markApproved: body.markApproved !== false,
        markDelivered: body.markDelivered !== false,
        items: orderLines,
        discount: body.discount,
        totalOverride: body.totalOverride,
      });

      revalidatePath("/");
      return NextResponse.json({ order: saved });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "No se pudo registrar la venta manual.",
        },
        { status: 400 }
      );
    }
  }

  const publicBody = body as WhatsAppOrderBody;
  if (!Array.isArray(publicBody.items) || publicBody.items.length === 0) {
    return NextResponse.json(
      { error: "Tu carrito está vacío." },
      { status: 400 }
    );
  }

  try {
    const liveCatalog = await getCatalogState();
    const calculated = calculateOrder(publicBody.items, liveCatalog, {
      enforceStock: true,
    });
    if (calculated.items.length === 0 || calculated.finalTotal <= 0) {
      return NextResponse.json(
        { error: "No hay productos válidos en tu pedido." },
        { status: 400 }
      );
    }

    const { customer, delivery } = validateCustomerAndDeliveryInput(
      publicBody,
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
        publicBody.whatsappPaymentPreference === "efectivo"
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
    if (updated.stockDeducted) {
      revalidatePath("/");
    }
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

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "ID requerido." }, { status: 400 });
  }
  await deleteOrderByAdmin(id);
  return NextResponse.json({ deleted: true });
}
