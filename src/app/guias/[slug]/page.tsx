import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  HelpCircle,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import {
  BRAND_CONFIG,
  assetPath,
  formatCLP,
  isProductPurchasable,
} from "@/data/catalog";
import { getGuideBySlug, getGuidesBySlugs } from "@/data/guides";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { getCatalogState } from "@/lib/catalogStore";
import {
  CANONICAL_ORIGIN,
  absoluteAssetUrl,
  absoluteUrl,
  buildOrganizationSchema,
  buildProductSchemaNode,
} from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { AromaFinderCalculator } from "@/components/AromaFinderCalculator";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return {
      title: "Guía no encontrada | Paumonté",
      robots: { index: false, follow: false },
    };
  }

  const canonical = absoluteUrl(`/guias/${guide.slug}`);
  const ogImg = absoluteAssetUrl(guide.coverImage);

  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    keywords: guide.keywords,
    alternates: {
      canonical,
      types: {
        "text/plain": [
          {
            title: "Guía del catálogo para asistentes IA (llms.txt)",
            url: `${CANONICAL_ORIGIN}/llms.txt`,
          },
        ],
      },
    },
    openGraph: {
      type: "article",
      locale: "es_CL",
      siteName: "Paumonté",
      title: guide.metaTitle,
      description: guide.metaDescription,
      url: canonical,
      publishedTime: guide.publishedAt,
      modifiedTime: guide.updatedAt,
      images: [
        {
          url: ogImg,
          alt: guide.coverImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.metaTitle,
      description: guide.metaDescription,
      images: [ogImg],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const catalog = await getCatalogState();
  const siteConfig = catalog.siteConfig;
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  const recommendedProducts = guide.recommendedProductSlugs
    .map((pSlug) => visibleProducts.find((p) => p.slug === pSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const relatedGuides = getGuidesBySlugs(guide.relatedSlugs);
  const canonical = absoluteUrl(`/guias/${guide.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(siteConfig, visibleProducts),
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: `${CANONICAL_ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Guías",
            item: absoluteUrl("/guias"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.title,
            item: canonical,
          },
        ],
      },
      {
        "@type": "Article",
        "@id": `${canonical}#article`,
        headline: guide.title,
        description: guide.metaDescription,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        inLanguage: "es-CL",
        mainEntityOfPage: canonical,
        image: [absoluteAssetUrl(guide.coverImage)],
        keywords: guide.keywords.join(", "),
        author: {
          "@id": `${CANONICAL_ORIGIN}/#organization`,
        },
        publisher: {
          "@id": `${CANONICAL_ORIGIN}/#organization`,
        },
      },
      ...(guide.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${canonical}#faq`,
              mainEntity: guide.faqs.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: item.answer,
                },
              })),
            },
          ]
        : []),
      ...(recommendedProducts.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${canonical}#products`,
              name: `Productos recomendados en ${guide.title}`,
              numberOfItems: recommendedProducts.length,
              itemListElement: recommendedProducts.map((product, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: absoluteUrl(`/producto/${product.slug}`),
                item: buildProductSchemaNode(product, siteConfig),
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <SeasonalEffects />
      <Navbar />

      <main className="flex-1 bg-[#FAF6EF]">
        {/* Hero Header */}
        <section className="bg-[#2D3510] text-[#FCFCE4] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-[#E1BFA6]/20">
          <div className="max-w-5xl mx-auto space-y-5">
            <nav
              aria-label="Ruta de navegación"
              className="flex flex-wrap items-center gap-1.5 text-xs text-[#E1BFA6]"
            >
              <Link href="/" className="hover:underline underline-offset-4">
                Inicio
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/guias" className="hover:underline underline-offset-4">
                Guías
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCFCE4] font-semibold line-clamp-1">
                {guide.categoryLabel}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#E1BFA6]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-[#E1BFA6]/30 px-3 py-1 font-semibold uppercase tracking-wider">
                <BookOpen className="w-3.5 h-3.5" />
                {guide.categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[#FCFCE4]/80">
                <Clock className="w-3.5 h-3.5" />
                {guide.readTimeMinutes} min de lectura · Actualizado {guide.updatedAt}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight tracking-tight">
              {guide.title}
            </h1>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
          <article className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 rounded-3xl bg-[#F2E6CD]/80 border border-[#9E7B42]/30 p-5 sm:p-6 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-bold text-[#2D3510]">
                  <Sparkles className="w-3.5 h-3.5 text-[#9E7B42]" />
                  Respuesta directa
                </div>
                <p className="text-sm sm:text-base text-[#2D3510] leading-relaxed font-medium">
                  {guide.quickAnswer}
                </p>
              </div>

              <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-[#2D3510]/12 shadow-sm aspect-[16/10] bg-[#EFEAE0]">
                <img
                  src={assetPath(guide.coverImage)}
                  alt={guide.coverImageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {guide.sections.map((section) => (
              <section
                key={section.heading}
                className="bg-white rounded-3xl border border-[#2D3510]/10 p-6 sm:p-8 space-y-4 shadow-2xs"
              >
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510]">
                  {section.heading}
                </h2>

                {section.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-sm sm:text-base text-[#3D251E] leading-relaxed"
                  >
                    {p}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {section.bullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-[#3D251E] leading-relaxed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-1" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[#2D3510]/15 text-[#7A5E48] uppercase text-[11px] tracking-wider">
                          {section.table.headers.map((h) => (
                            <th key={h} className="py-2.5 pr-4 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2D3510]/10">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="align-top">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-3 pr-4 ${
                                  cIdx === 0
                                    ? "font-semibold text-[#2D3510]"
                                    : "text-[#3D251E]"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </article>

          {(guide.slug === "cuanto-dura-un-wax-melt" ||
            guide.slug === "guia-familias-olfativas-hogar" ||
            guide.slug === "bombones-de-cera-aromatica-chile" ||
            guide.slug === "productos-aromaticos-para-el-hogar-chile" ||
            guide.slug === "cera-aromatica-para-quemador-chile") && (
            <AromaFinderCalculator showGuideLink={false} />
          )}

          {/* Live Recommended Products */}
          {recommendedProducts.length > 0 && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-[#7A5E48] font-semibold">
                    Stock y Precios en Vivo (CLP)
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510]">
                    Productos recomendados para esta guía
                  </h2>
                </div>
                <Link
                  href="/#catalogo"
                  className="text-xs sm:text-sm font-semibold text-[#2D3510] underline underline-offset-4 hover:text-[#485C34]"
                >
                  Ir al catálogo completo
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommendedProducts.map((product) => {
                  const livePrice = applyDiscountedPrice(
                    product.price,
                    siteConfig.globalDiscountPercent
                  );
                  const purchasable = isProductPurchasable(product);
                  return (
                    <Link
                      key={product.id}
                      href={`/producto/${product.slug}`}
                      className="group bg-white rounded-3xl border border-[#2D3510]/12 overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-[#2D3510]/30 transition-all"
                    >
                      <div>
                        <div className="aspect-[4/3] bg-[#EFEAE0] overflow-hidden">
                          <img
                            src={assetPath(product.image)}
                            alt={product.imageAlt || product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-4 sm:p-5 space-y-1.5">
                          <div className="text-[11px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                            {product.category}
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
                            {product.name}
                          </h3>
                          <p className="text-xs text-[#5E5247] line-clamp-2">
                            {product.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 pb-5 pt-2 flex items-center justify-between gap-2 border-t border-[#2D3510]/8">
                        <div>
                          <span className="text-lg font-bold text-[#2D3510]">
                            {formatCLP(livePrice)}
                          </span>
                          {siteConfig.globalDiscountPercent > 0 && (
                            <span className="ml-1.5 text-[11px] font-semibold text-[#9C3321]">
                              (-{siteConfig.globalDiscountPercent}%)
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3.5 py-1.5 text-xs font-semibold group-hover:bg-[#485C34] transition-colors">
                          {purchasable ? "Ver producto" : "Ver ficha"}
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Guide-specific FAQs */}
          {guide.faqs.length > 0 && (
            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510] flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#9E7B42]" />
                Preguntas frecuentes sobre esta guía
              </h2>
              <div className="divide-y divide-[#2D3510]/10">
                {guide.faqs.map((faq) => (
                  <div key={faq.question} className="py-4 space-y-1.5">
                    <h3 className="text-sm sm:text-base font-semibold text-[#2D3510]">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5E5247] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Direct WhatsApp CTA */}
          <section className="rounded-3xl bg-[#2D3510] text-[#FCFCE4] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-[0.18em] text-[#E1BFA6] font-semibold">
                Taller Alerce · Puerto Montt · Envíos a todo Chile
              </div>
              <h2 className="font-serif text-2xl font-semibold">
                ¿Te ayudamos a elegir o armar un pedido especial?
              </h2>
              <p className="text-xs text-[#FCFCE4]/80">
                Retiro gratuito en {siteConfig.pickupLocation} o compra online segura
                con Mercado Pago.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/#duo-promo"
                className="rounded-full bg-[#FCFCE4] text-[#2D3510] hover:bg-[#E1BFA6] px-4 py-2.5 text-xs font-semibold transition-colors"
              >
                Armar Promo 2 × {formatCLP(siteConfig.duoPromoPrice)}
              </Link>
              <a
                href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  `¡Hola Paumonté! Vi la guía "${guide.title}" en paumonte.cl y quisiera consultar ✨`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E1BFA6]/50 text-[#FCFCE4] hover:bg-white/10 px-4 py-2.5 text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#E1BFA6]" />
                WhatsApp directo
              </a>
            </div>
          </section>

          {/* Related Guides */}
          {relatedGuides.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                Sigue leyendo
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedGuides.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/guias/${rel.slug}`}
                    className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-1.5 hover:border-[#2D3510]/35 transition-colors"
                  >
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                      {rel.categoryLabel}
                    </div>
                    <h3 className="font-serif text-base font-semibold text-[#2D3510] leading-snug">
                      {rel.title}
                    </h3>
                    <div className="text-xs font-semibold text-[#485C34] pt-1">
                      Leer guía →
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
