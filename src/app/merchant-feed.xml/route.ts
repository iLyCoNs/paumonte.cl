import { NextResponse } from "next/server";
import { BRAND_CONFIG, isProductPurchasable } from "@/data/catalog";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN, absoluteAssetUrl, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveMerchantAvailability(status: string, purchasable: boolean): string {
  if (status === "proximamente") return "preorder";
  if (!purchasable) return "out_of_stock";
  return "in_stock";
}

export async function GET() {
  const catalog = await getCatalogState();
  const siteConfig = catalog.siteConfig;
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");

  const itemsXml = visibleProducts
    .map((product) => {
      const link = absoluteUrl(`/producto/${product.slug}`);
      const imageLink = product.image.startsWith("data:")
        ? absoluteAssetUrl("/images/pouch-wax-melts.jpg")
        : absoluteAssetUrl(product.image);
      const basePrice = Math.max(100, Math.round(Number(product.price) || 0));
      const livePrice = applyDiscountedPrice(
        basePrice,
        siteConfig?.globalDiscountPercent
      );
      const availability = resolveMerchantAvailability(
        product.status,
        isProductPurchasable(product)
      );

      const salePriceLine =
        livePrice < basePrice
          ? `      <g:sale_price>${livePrice} CLP</g:sale_price>\n`
          : "";

      return [
        "    <item>",
        `      <g:id>${escapeXml(product.id.toUpperCase())}</g:id>`,
        `      <g:title>${escapeXml(`${product.name} — ${BRAND_CONFIG.name}`)}</g:title>`,
        `      <g:description>${escapeXml(
          product.description || product.subtitle
        )}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        `      <g:image_link>${escapeXml(imageLink)}</g:image_link>`,
        "      <g:condition>new</g:condition>",
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${basePrice} CLP</g:price>`,
        ...(salePriceLine ? [salePriceLine.trimEnd()] : []),
        `      <g:brand>${escapeXml(BRAND_CONFIG.name)}</g:brand>`,
        `      <g:product_type>${escapeXml(
          `Perfumería para el Hogar > ${product.category}`
        )}</g:product_type>`,
        "      <g:google_product_category>595</g:google_product_category>",
        "      <g:identifier_exists>no</g:identifier_exists>",
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    `    <title>${escapeXml(
      `${BRAND_CONFIG.name} — Catálogo Oficial de Wax Melts y Kits en Chile`
    )}</title>`,
    `    <link>${escapeXml(CANONICAL_ORIGIN)}</link>`,
    `    <description>${escapeXml(
      "Wax melts artesanales 100% cera vegetal, Discovery Sets y quemadores cerámicos hechos en Puerto Montt, Chile."
    )}</description>`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800",
    },
  });
}
