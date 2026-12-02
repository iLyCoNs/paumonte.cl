import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  findOrderByReference,
  type MercadoPagoPaymentPayload,
  type OrderRecord,
  reconcileMercadoPagoPayment,
} from "@/lib/orderStore";

function toPublicReceipt(order: OrderRecord) {
  return {
    externalReference: order.externalReference,
    createdAt: order.createdAt,
    paymentChannel: order.paymentChannel,
    paymentStatus: order.paymentStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    customerName: order.customer.name,
    deliveryLabel: order.delivery.label,
    deliveryAddress: order.delivery.address,
    deliveryCommune: order.delivery.commune,
    preferredSchedule: order.delivery.preferredSchedule,
    deliveryNotes: order.delivery.notes,
    items: order.items,
    subtotal: order.subtotal,
    promoDiscount: order.promoDiscount,
    total: order.total,
    mpPaymentId: order.mpPaymentId,
    mpPaymentMethod: order.mpPaymentMethod,
    mpPaidAt: order.mpPaidAt,
  };
}

export async function POST(req: NextRequest) {
  let body: { paymentId?: string; externalReference?: string } = {};
  try {
    body = (await req.json()) as {
      paymentId?: string;
      externalReference?: string;
    };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const paymentId = String(body.paymentId || "").trim();
  const externalReference = String(body.externalReference || "").trim();
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();

  if (paymentId && accessToken) {
    try {
      const mpRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        }
      );

      if (mpRes.ok) {
        const payment = (await mpRes.json()) as MercadoPagoPaymentPayload;
        if (
          externalReference &&
          payment.external_reference &&
          payment.external_reference !== externalReference
        ) {
          return NextResponse.json(
            { error: "La referencia de pago no coincide." },
            { status: 403 }
          );
        }
        const reconciled = await reconcileMercadoPagoPayment(
          payment,
          externalReference
        );
        if (reconciled) {
          if (reconciled.paymentStatus === "approved") {
            revalidatePath("/");
          }
          return NextResponse.json({
            verified: true,
            order: toPublicReceipt(reconciled),
          });
        }
      }
    } catch (err) {
      console.error("[Orders Verify Error]", err);
    }
  }

  if (externalReference) {
    const existing = await findOrderByReference(externalReference);
    if (existing) {
      return NextResponse.json({
        verified: false,
        order: toPublicReceipt(existing),
      });
    }
  }

  return NextResponse.json({ verified: false, order: null });
}
