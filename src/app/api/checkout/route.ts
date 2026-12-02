import { NextRequest, NextResponse } from "next/server";
import { calculateOrder, type RawCartLine } from "@/lib/pricing";
import { getCatalogState } from "@/lib/catalogStore";
import {
  buildOrderLineItems,
  generateExternalReference,
  type OrderRecord,
  upsertOrder,
  validateCustomerAndDeliveryInput,
  type RawCustomerDeliveryInput,
} from "@/lib/orderStore";

interface CheckoutRequestBody extends RawCustomerDeliveryInput {
  items?: RawCartLine[];
}

function resolveSiteOrigin(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const proto = req.headers.get("x-forwarded-proto") || "https";
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (host) {
    return `${proto}://${host}`;
  }
  return req.nextUrl.origin;
}

export async function POST(req: NextRequest) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!accessToken) {
    return NextResponse.json(
      {
        code: "MP_NOT_CONFIGURED",
        error:
          "Mercado Pago aún no está activado (falta configurar MERCADOPAGO_ACCESS_TOKEN en Vercel). Mientras tanto puedes finalizar tu pedido directo por WhatsApp.",
      },
      { status: 503 }
    );
  }

  let body: CheckoutRequestBody;
  try {
    body = (await req.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida: JSON malformado." },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: "Tu carrito está vacío." },
      { status: 400 }
    );
  }

  let liveCatalog;
  let order;
  let validatedCustomerDelivery;
  try {
    liveCatalog = await getCatalogState();
    order = calculateOrder(body.items, liveCatalog, { enforceStock: true });
    validatedCustomerDelivery = validateCustomerAndDeliveryInput(
      body,
      liveCatalog.siteConfig
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudieron validar los datos del pedido.",
      },
      { status: 400 }
    );
  }

  if (order.mpItems.length === 0 || order.finalTotal <= 0) {
    return NextResponse.json(
      { error: "El carrito no contiene productos válidos para cobrar." },
      { status: 400 }
    );
  }

  const { customer, delivery } = validatedCustomerDelivery;
  const origin = resolveSiteOrigin(req);
  const isHttps = origin.startsWith("https://");
  const externalReference = generateExternalReference();

  const preferencePayload: Record<string, unknown> = {
    items: order.mpItems,
    external_reference: externalReference,
    statement_descriptor: "PAUMONTE",
    back_urls: {
      success: `${origin}/pago/exito`,
      pending: `${origin}/pago/pendiente`,
      failure: `${origin}/pago/fallo`,
    },
    payer: {
      name: customer.name.slice(0, 80),
      email: customer.email,
      phone: {
        number: customer.phone,
      },
    },
    metadata: {
      customer_name: customer.name,
      customer_phone: customer.phone,
      customer_email: customer.email,
      delivery_method: delivery.method,
      delivery_address: delivery.address,
      delivery_commune: delivery.commune,
      preferred_schedule: delivery.preferredSchedule,
      delivery_notes: delivery.notes,
      promo_pairs: order.promoPairsCount,
      promo_discount_clp: order.promoDiscount,
      total_clp: order.finalTotal,
    },
  };

  if (isHttps) {
    preferencePayload.auto_return = "approved";
    preferencePayload.notification_url = `${origin}/api/mercadopago/webhook`;
  }

  try {
    const mpRes = await fetch(
      "https://api.mercadopago.com/checkout/preferences",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(preferencePayload),
      }
    );

    const mpData = await mpRes.json();

    if (!mpRes.ok) {
      return NextResponse.json(
        {
          error:
            mpData?.message ||
            "Mercado Pago rechazó la creación de la preferencia de pago.",
        },
        { status: 502 }
      );
    }

    const isTestToken = accessToken.startsWith("TEST-");
    const checkoutUrl =
      isTestToken && mpData.sandbox_init_point
        ? mpData.sandbox_init_point
        : mpData.init_point;

    const now = new Date().toISOString();
    const record: OrderRecord = {
      id: externalReference,
      externalReference,
      createdAt: now,
      updatedAt: now,
      paymentChannel: "mercadopago",
      paymentStatus: "pending",
      fulfillmentStatus: "nuevo",
      campaignId: liveCatalog.siteConfig.activeCampaignId,
      customer,
      delivery,
      items: buildOrderLineItems(order),
      subtotal: order.subtotal,
      promoDiscount: order.promoDiscount,
      total: order.finalTotal,
      mpPreferenceId: typeof mpData.id === "string" ? mpData.id : undefined,
      stockDeducted: false,
    };
    await upsertOrder(record);

    return NextResponse.json({
      preferenceId: mpData.id,
      checkoutUrl,
      initPoint: mpData.init_point,
      sandboxInitPoint: mpData.sandbox_init_point,
      externalReference,
      total: order.finalTotal,
      promoDiscount: order.promoDiscount,
      isSandbox: isTestToken,
    });
  } catch {
    return NextResponse.json(
      { error: "No pudimos conectarnos con Mercado Pago. Intenta nuevamente." },
      { status: 502 }
    );
  }
}
