import { NextResponse } from "next/server";
import { BRAND_CONFIG, formatCLP, isProductPurchasable } from "@/data/catalog";
import { STORE_FAQS } from "@/data/faq";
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

  const sections: string[] = [
    "# Paumonté — Guía Completa de Catálogo y Tienda Online (llms-full.txt)",
    "",
    `URL canónica: ${CANONICAL_ORIGIN}/`,
    `Resumen corto: ${CANONICAL_ORIGIN}/llms.txt`,
    `Sitemap XML: ${CANONICAL_ORIGIN}/sitemap.xml`,
    "",
    "## 1. Sobre Paumonté",
    `${BRAND_CONFIG.name} es un emprendimiento artesanal de perfumería para el hogar ubicado en ${BRAND_CONFIG.location}.`,
    "Elabora wax melts (ceras aromáticas sin mecha para quemador cerámico) con cera 100% vegetal, moldes botánicos hechos a mano, empaques en papel kraft natural con cinta satinada crema y kits listos para regalar.",
    `Pilares de marca: ${BRAND_CONFIG.pillars.join(" · ")}.`,
    "",
    "## 2. Cómo comprar, pagos y entregas en Chile",
    "- Carrito de compras integrado con cálculo automático de promociones y validación de stock en tiempo real.",
    "- Pago en línea: Mercado Pago Checkout Pro en pesos chilenos (CLP) — tarjetas de débito, crédito y medios habilitados por Mercado Pago.",
    `- Pedido asistido por WhatsApp: ${BRAND_CONFIG.whatsappDisplay} (https://wa.me/${BRAND_CONFIG.whatsappNumber}) con transferencia bancaria o efectivo al retirar.`,
    `- Retiro presencial gratuito: ${BRAND_CONFIG.pickupLocation}.`,
    "- Despacho local: Alerce y Puerto Montt (coordinado vía WhatsApp tras el pedido).",
    "- Envíos a regiones de Chile: Por pagar vía Starken o Chilexpress.",
    "- Promoción automática vigente: Cualquier combinación de 2 Pouches de 100 g por $10.000 CLP (ahorro de $1.980 sobre el precio lanzamiento de $5.990 c/u y $5.980 sobre precio normal).",
    "",
    "## 3. Categorías de la tienda",
    ...CATEGORY_SEO.map(
      (cat) =>
        `### ${cat.category}\n- URL: ${absoluteUrl(`/categoria/${cat.slug}`)}\n- Resumen: ${cat.intro}`
    ),
    "",
    "## 4. Ficha completa de productos",
    ...visibleProducts.map((p) => {
      const cat = getCategoryByName(p.category);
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
        `- Precio actual: ${formatCLP(p.price)} CLP${
          p.compareAtPrice ? ` (precio normal tachado: ${formatCLP(p.compareAtPrice)} CLP)` : ""
        }`,
        `- Disponibilidad: ${statusText}`,
        `- Formato / Contenido: ${p.weightOrSize}`,
        `- Familias olfativas: ${p.families.join(", ")}`,
        `- Aplica promo 2 × $10.000: ${p.promoEligible2x10k ? "Sí" : "No"}`,
        `- Descripción: ${p.description || p.subtitle}`,
        ...(p.highlights.length > 0
          ? [`- Atributos destacados: ${p.highlights.join(" | ")}`]
          : []),
      ].join("\n");
    }),
    "",
    "## 5. Catálogo de aromas disponibles",
    ...activeFragrances.map(
      (f) =>
        `- **${f.name}** | Familia: ${f.family} | Notas: ${f.notes.join(", ")} | Intensidad: ${
          f.intensity
        }/5${f.limitedEdition ? " | Edición Limitada" : ""} — ${f.mood}`
    ),
    "",
    "## 6. Acabados de quemadores cerámicos",
    ...activeFinishes.map((w) => `- **${w.name}**: ${w.note}`),
    "",
    "## 7. Preguntas Frecuentes (FAQ)",
    ...STORE_FAQS.map((q) => `### ${q.question}\n${q.answer}`),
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
