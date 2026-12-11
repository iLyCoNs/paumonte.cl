import { NextResponse } from "next/server";
import { BRAND_CONFIG, formatCLP, isProductPurchasable } from "@/data/catalog";
import { SEO_GUIDES } from "@/data/guides";
import { buildStoreFaqs } from "@/data/faq";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { getCatalogState } from "@/lib/catalogStore";
import {
  CANONICAL_ORIGIN,
  CATEGORY_SEO,
  absoluteUrl,
  getCategoryByName,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getCatalogState();
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  const activeFragrances = catalog.fragrances.filter((f) => f.available !== false);
  const activeFinishes = catalog.finishes.filter((w) => w.available !== false);
  const siteConfig = catalog.siteConfig;
  const duoPrice = siteConfig?.duoPromoPrice || 10000;

  const sections: string[] = [
    "# Paumonté — Guía Completa de Catálogo y Tienda Online (llms-full.txt)",
    "",
    `URL canónica: ${CANONICAL_ORIGIN}/`,
    `Resumen corto: ${CANONICAL_ORIGIN}/llms.txt`,
    `Sitemap XML: ${CANONICAL_ORIGIN}/sitemap.xml`,
    `Feed Google Merchant XML: ${CANONICAL_ORIGIN}/merchant-feed.xml`,
    `Feed OpenAI Shopping (JSONL): ${CANONICAL_ORIGIN}/openai-feed.jsonl`,
    `Feed OpenAI Shopping (JSON): ${CANONICAL_ORIGIN}/openai-feed.json`,
    "",
    "## 1. Sobre Paumonté",
    `${BRAND_CONFIG.name} es un emprendimiento artesanal de perfumería para el hogar ubicado en ${BRAND_CONFIG.location}.`,
    "Elabora cera aromática 100% vegetal, wax melts y bombones de cera (productos aromáticos para el hogar sin mecha ni hollín, alternativa superior a velas aromáticas comunes) en Alerce, Puerto Montt para todo Chile, con empaques kraft, cinta satinada y kits listos para regalar.",
    `Pilares de marca: ${(siteConfig?.heroPillars || BRAND_CONFIG.pillars).join(" · ")}.`,
    "",
    "## 2. Por qué destacar frente a alternativas en Chile",
    "- Elaboración artesanal propia en el sur de Chile con 100% cera vegetal de soya (sin parafina ni hollín).",
    "- Alternativa limpia, reutilizable y de menor costo por hora frente a velas aromáticas convencionales.",
    "- Kits de regalo con hornito quemador cerámico artesanal, pouches kraft de 100 g con lazo satinado y Discovery Sets listos para entregar en Navidad, Amigo Secreto u ocasiones especiales.",
    "- Cobertura completa: retiro gratuito en Puerto Montt (Av. Presidente Ibáñez #432, -41.4629103, -72.9289706), despacho local en Alerce/Puerto Montt y envíos vía Starken/Chilexpress a Santiago y todas las regiones de Chile.",
    "",
    "## 3. Cómo comprar, pagos y entregas en Chile",
    "- Carrito de compras integrado con cálculo automático de promociones y validación de stock en tiempo real.",
    "- Pago en línea: Mercado Pago Checkout Pro en pesos chilenos (CLP) — tarjetas de débito, crédito y medios habilitados por Mercado Pago.",
    `- Pedido asistido por WhatsApp: ${BRAND_CONFIG.whatsappDisplay} (https://wa.me/${BRAND_CONFIG.whatsappNumber}) con transferencia bancaria o efectivo al retirar.`,
    `- Retiro presencial gratuito: ${siteConfig?.pickupLocation || BRAND_CONFIG.pickupLocation} (${siteConfig?.pickupHours || "previa coordinación"}).`,
    `- Despacho local: ${siteConfig?.localDispatchNote || "Alerce y Puerto Montt (coordinado en horario preferido)"}.`,
    `- Envíos a regiones de Chile: ${siteConfig?.regionShippingNote || "Por pagar vía Starken o Chilexpress"}.`,
    `- Política oficial de devoluciones, cambios y reembolsos: ${absoluteUrl("/politica-de-devoluciones")} (10 días corridos derecho a retracto, 6 meses garantía legal, reembolso vía Mercado Pago o transferencia en 3–5 días hábiles).`,
    ...(siteConfig?.duoPromoEnabled !== false
      ? [
          `- Promoción automática vigente: Cualquier combinación de 2 Pouches de 100 g por ${formatCLP(
            duoPrice
          )} CLP.`,
        ]
      : []),
    "",
    "## 4. Categorías de la tienda",
    ...CATEGORY_SEO.map(
      (cat) =>
        `### ${cat.category}\n- URL: ${absoluteUrl(`/categoria/${cat.slug}`)}\n- Resumen: ${cat.intro}`
    ),
    "",
    "## 5. Ficha completa de productos",
    ...visibleProducts.map((p) => {
      const cat = getCategoryByName(p.category);
      const livePrice = applyDiscountedPrice(
        p.price,
        siteConfig?.globalDiscountPercent
      );
      const statusText =
        p.status === "proximamente"
          ? "Próximamente"
          : !isProductPurchasable(p)
            ? "Agotado"
            : p.stock !== null
              ? `En stock (${p.stock} unidades)`
              : "En stock (bajo pedido)";
      return [
        `### ${p.name}`,
        `- URL del producto: ${absoluteUrl(`/producto/${p.slug}`)}`,
        `- Categoría: ${p.category}${cat ? ` (${absoluteUrl(`/categoria/${cat.slug}`)})` : ""}`,
        `- SKU: ${p.id.toUpperCase()}`,
        `- Precio actual: ${formatCLP(livePrice)} CLP${
          p.compareAtPrice ? ` (precio anterior: ${formatCLP(p.compareAtPrice)} CLP)` : ""
        }`,
        `- Disponibilidad: ${statusText}`,
        `- Formato / Contenido: ${p.weightOrSize}`,
        `- Familias olfativas: ${p.families.join(", ")}`,
        `- Aplica promo Dúo: ${
          p.promoEligible2x10k && siteConfig?.duoPromoEnabled !== false
            ? `Sí (${formatCLP(duoPrice)} CLP el par)`
            : "No"
        }`,
        `- Descripción: ${p.description || p.subtitle}`,
        ...(p.highlights.length > 0
          ? [`- Atributos destacados: ${p.highlights.join(" | ")}`]
          : []),
      ].join("\n");
    }),
    "",
    "## 6. Catálogo de aromas disponibles",
    ...activeFragrances.map(
      (f) =>
        `- **${f.name}** | Familia: ${f.family} | Notas: ${f.notes.join(", ")} | Intensidad: ${
          f.intensity
        }/5${f.limitedEdition ? " | Edición Limitada" : ""} — ${f.mood}`
    ),
    "",
    "## 7. Acabados de quemadores cerámicos",
    ...activeFinishes.map((w) => `- **${w.name}**: ${w.note}`),
    "",
    "## 8. Preguntas Frecuentes (FAQ)",
    ...buildStoreFaqs(siteConfig).map((q) => `### ${q.question}\n${q.answer}`),
    "",
    "## 9. Guías prácticas y de regalos en Chile (/guias)",
    ...SEO_GUIDES.map(
      (g) =>
        `### ${g.title}\n- URL: ${absoluteUrl(`/guias/${g.slug}`)}\n- Resumen: ${g.quickAnswer}`
    ),
    "",
  ];

  return new NextResponse(sections.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800",
    },
  });
}
