import { NextResponse } from "next/server";
import { getCatalogState } from "@/lib/catalogStore";
import { buildOpenAiFeedItems } from "@/lib/feeds";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getCatalogState();
  const items = buildOpenAiFeedItems(catalog);
  const body = items.map((item) => JSON.stringify(item)).join("\n") + "\n";

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800",
    },
  });
}
