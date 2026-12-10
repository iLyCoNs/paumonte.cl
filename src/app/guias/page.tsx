import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, Clock, Sparkles } from "lucide-react";
import { BRAND_CONFIG, assetPath } from "@/data/catalog";
import { SEO_GUIDES, type GuideCategoryLabel } from "@/data/guides";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN, absoluteAssetUrl, absoluteUrl, buildOrganizationSchema } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guías de Wax Melts, Regalos y Aromas en Chile | Paumonté",
  description:
    "Aprende qué son los wax melts de cera vegetal, cómo usar un quemador cerámico sin agua, cuánto dura cada pouch y qué regalar en Navidad, eventos o Puerto Montt.",
  alternates: {
    canonical: absoluteUrl("/guias"),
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
    type: "website",
    locale: "es_CL",
    siteName: "Paumonté",
    title: "Guías de Wax Melts, Uso y Regalos Artesanales | Paumonté",
    description:
      "Biblioteca práctica de perfumería para el hogar en Chile: comparativas, cuidados de cera vegetal, ideas de regalo en Puerto Montt y recuerdos para eventos.",
    url: absoluteUrl("/guias"),
    images: [
      {
        url: absoluteAssetUrl("/images/hero-ritual.jpg"),
        alt: "Guías de perfumería artesanal y wax melts Paumonté Chile",
      },
    ],
  },
};

const GROUP_ORDER: GuideCategoryLabel[] = [
  "Regalos y Eventos",
  "Guías de Compra",
  "Uso y Cuidado",
  "Aromas del Sur",
];

export default async function GuidesIndexPage() {
  const catalog = await getCatalogState();
  const canonical = absoluteUrl("/guias");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(catalog.siteConfig, catalog.products),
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
            name: "Guías Paumonté",
            item: canonical,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Guías de Wax Melts, Regalos y Aromas en Chile | Paumonté",
        description:
          "Guías prácticas sobre wax melts 100% cera vegetal, quemadores cerámicos y regalos artesanales desde Alerce, Puerto Montt para todo Chile.",
        inLanguage: "es-CL",
        isPartOf: { "@id": `${CANONICAL_ORIGIN}/#website` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#guides-list`,
        name: "Guías editoriales Paumonté",
        numberOfItems: SEO_GUIDES.length,
        itemListElement: SEO_GUIDES.map((guide, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/guias/${guide.slug}`),
          name: guide.title,
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <SeasonalEffects />
      <Navbar />

      <main className="flex-1 bg-[#FAF6EF]">
        <section className="bg-[#2D3510] text-[#FCFCE4] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E1BFA6]/20">
          <div className="max-w-7xl mx-auto space-y-5">
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs text-[#E1BFA6]"
            >
              <Link href="/" className="hover:underline underline-offset-4">
                Inicio
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCFCE4] font-semibold">Guías</span>
            </nav>

            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#E1BFA6]/30 px-3.5 py-1 text-xs uppercase tracking-[0.18em] text-[#E1BFA6]">
                <BookOpen className="w-3.5 h-3.5" />
                Centro de Conocimiento · Chile
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
                Guías de Wax Melts, Aromas y Regalos Artesanales
              </h1>
              <p className="text-sm sm:text-base text-[#FCFCE4]/85 leading-relaxed">
                Todo lo que necesitas saber para elegir entre cera vegetal y velas comunes,
                aprovechar al máximo tu quemador cerámico y encontrar regalos listos para
                entregar en Puerto Montt o enviar a cualquier región de Chile.
              </p>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
          {GROUP_ORDER.map((group) => {
            const guides = SEO_GUIDES.filter((g) => g.categoryLabel === group);
            if (guides.length === 0) return null;

            return (
              <section key={group} className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#2D3510]/12 pb-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510]">
                    {group}
                  </h2>
                  <span className="text-xs font-medium text-[#7A5E48]">
                    {guides.length} {guides.length === 1 ? "guía" : "guías"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {guides.map((guide) => (
                    <Link
                      key={guide.slug}
                      href={`/guias/${guide.slug}`}
                      className="group bg-white rounded-3xl border border-[#2D3510]/12 overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-[#2D3510]/30 transition-all"
                    >
                      <div>
                        <div className="aspect-[16/10] bg-[#EFEAE0] overflow-hidden">
                          <img
                            src={assetPath(guide.coverImage)}
                            alt={guide.coverImageAlt}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-5 sm:p-6 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#7A5E48]">
                            <span className="uppercase tracking-wider">
                              {guide.categoryLabel}
                            </span>
                            <span className="inline-flex items-center gap-1 font-normal text-[#6F6255]">
                              <Clock className="w-3 h-3" />
                              {guide.readTimeMinutes} min lectura
                            </span>
                          </div>
                          <h3 className="font-serif text-xl font-semibold text-[#2D3510] leading-snug group-hover:text-[#485C34] transition-colors">
                            {guide.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#5E5247] leading-relaxed line-clamp-3">
                            {guide.quickAnswer}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 pt-1 flex items-center gap-1.5 text-xs font-semibold text-[#2D3510]">
                        <span>Leer guía completa</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}

          <section className="rounded-3xl bg-[#2D3510] text-[#FCFCE4] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#E1BFA6] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Asesoría Directa desde Puerto Montt
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
                ¿Cotizas recuerdos de eventos o regalos por volumen?
              </h2>
              <p className="text-xs sm:text-sm text-[#FCFCE4]/80">
                Te ayudamos a elegir aromas, cintas y formatos para matrimonios, baby showers,
                empresas o pedidos de regalo.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/#catalogo"
                className="rounded-full bg-[#FCFCE4] text-[#2D3510] hover:bg-[#E1BFA6] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                Ver catálogo completo
              </Link>
              <a
                href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  "¡Hola Paumonté! Leí sus guías en paumonte.cl y quisiera hacer una consulta ✨"
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#E1BFA6]/50 text-[#FCFCE4] hover:bg-white/10 px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                Escribir por WhatsApp
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
