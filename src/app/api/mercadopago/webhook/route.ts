import { NextRequest, NextResponse } from "next/server";

interface WebhookBody {
  type?: string;
  topic?: string;
  action?: string;
  data?: { id?: string | number };
  resource?: string;
}

export async function POST(req: NextRequest) {
  const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();

  let body: WebhookBody = {};
  try {
    body = (await req.json()) as WebhookBody;
  } catch {
    // Some IPN notifications send query params without JSON body
  }

  const topic = body.type || body.topic || req.nextUrl.searchParams.get("type") || req.nextUrl.searchParams.get("topic");
  const paymentId =
    body.data?.id ||
    req.nextUrl.searchParams.get("data.id") ||
    req.nextUrl.searchParams.get("id");

  if (topic === "payment" && paymentId && accessToken) {
    try {
      const verifyRes = await fetch(
        `https://api.mercadopago.com/v1/payments/${encodeURIComponent(String(paymentId))}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (verifyRes.ok) {
        const payment = await verifyRes.json();
        console.info("[MercadoPago Webhook]", {
          paymentId: payment.id,
          status: payment.status,
          statusDetail: payment.status_detail,
          externalReference: payment.external_reference,
          amount: payment.transaction_amount,
        });
      }
    } catch (err) {
      console.error("[MercadoPago Webhook Verification Error]", err);
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}

export async function GET() {
  return NextResponse.json({ status: "ok" });
}
