import { NextRequest, NextResponse } from "next/server";
import { calculateOrder, type RawCartLine } from "@/lib/pricing";
import { getCatalogState } from "@/lib/catalogStore";

interface CheckoutRequestBody {
  items?: RawCartLine[];
  customerName?: string;
  deliveryMethod?: "retiro" | "puerto-montt" | "regiones";
  addressOrNote?: string;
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

  let order;
  try {
    const liveCatalog = await getCatalogState();
    order = calculateOrder(body.items, liveCatalog, { enforceStock: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudieron validar los productos del carrito.",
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

  const origin = resolveSiteOrigin(req);
  const isHttps = origin.startsWith("https://");
  const externalReference = `PAU-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;

  const preferencePayload: Record<string, unknown> = {
    items: order.mpItems,
    external_reference: externalReference,
    statement_descriptor: "PAUMONTE",
    back_urls: {
      success: `${origin}/pago/exito`,
      pending: `${origin}/pago/pendiente`,
      failure: `${origin}/pago/fallo`,
    },
    metadata: {
      customer_name: (body.customerName || "").slice(0, 100),
      delivery_method: body.deliveryMethod || "retiro",
      address_or_note: (body.addressOrNote || "").slice(0, 200),
      promo_pairs: order.promoPairsCount,
      promo_discount_clp: order.promoDiscount,
      total_clp: order.finalTotal,
    },
  };

  // Mercado Pago requires HTTPS back_urls when auto_return is enabled
  if (isHttps) {
    preferencePayload.auto_return = "approved";
    preferencePayload.notification_url = `${origin}/api/mercadopago/webhook`;
  }

  if (body.customerName?.trim()) {
    preferencePayload.payer = {
      name: body.customerName.trim().slice(0, 80),
    };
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
