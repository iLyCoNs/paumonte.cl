import { NextResponse } from "next/server";
import { BRAND_CONFIG } from "@/data/catalog";
import { getCatalogState } from "@/lib/catalogStore";
import {
  GOOGLE_HOME_FRAGRANCES_CATEGORY_ID,
  normalizeCatalogForFeeds,
} from "@/lib/feeds";
import { CANONICAL_ORIGIN } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const catalog = await getCatalogState();
  const items = normalizeCatalogForFeeds(catalog);

  const itemsXml = items
    .map((item) => {
      const highlightLines = item.highlights.map(
        (h) => `      <g:product_highlight>${escapeXml(h)}</g:product_highlight>`
      );

      return [
        "    <item>",
        `      <g:id>${escapeXml(item.id)}</g:id>`,
        `      <g:title>${escapeXml(item.title)}</g:title>`,
        `      <g:description>${escapeXml(item.description)}</g:description>`,
        `      <g:link>${escapeXml(item.link)}</g:link>`,
        `      <g:image_link>${escapeXml(item.imageLink)}</g:image_link>`,
        `      <g:additional_image_link>${escapeXml(
          item.additionalImageLink
        )}</g:additional_image_link>`,
        "      <g:condition>new</g:condition>",
        `      <g:availability>${item.merchantAvailability}</g:availability>`,
        `      <g:price>${item.basePriceClp} CLP</g:price>`,
        ...(item.livePriceClp < item.basePriceClp
          ? [`      <g:sale_price>${item.livePriceClp} CLP</g:sale_price>`]
          : []),
        `      <g:brand>${escapeXml(BRAND_CONFIG.name)}</g:brand>`,
        `      <g:product_type>${escapeXml(
          `Perfumería para el Hogar > ${item.category}`
        )}</g:product_type>`,
        `      <g:google_product_category>${GOOGLE_HOME_FRAGRANCES_CATEGORY_ID}</g:google_product_category>`,
        `      <g:material>${escapeXml(item.material)}</g:material>`,
        "      <g:identifier_exists>no</g:identifier_exists>",
        ...highlightLines,
        "      <g:shipping>",
        "        <g:country>CL</g:country>",
        "        <g:service>Retiro gratis en Puerto Montt (coord.)</g:service>",
        "        <g:price>0 CLP</g:price>",
        "      </g:shipping>",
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
