import { NextResponse } from "next/server";
import { getCatalogState } from "@/lib/catalogStore";
import { buildOpenAiFeedItems } from "@/lib/feeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getCatalogState();
  const items = buildOpenAiFeedItems(catalog);

  return NextResponse.json(
    {
      merchant: "Paumonté",
      country: "CL",
      currency: "CLP",
      updated_at: catalog.updatedAt,
      items,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=1800",
      },
    }
  );
}
