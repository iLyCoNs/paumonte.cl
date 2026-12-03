import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getCatalogState } from "@/lib/catalogStore";
import { collectAllPublicUrls, submitIndexNowUrls } from "@/lib/indexnow";

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const catalog = await getCatalogState();
  const urls = collectAllPublicUrls(catalog);
  const result = await submitIndexNowUrls(urls);

  return NextResponse.json({
    ...result,
    urls,
  });
}
