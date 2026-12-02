import React from "react";
import type { Metadata } from "next";
import { ArrowDownRight, Flame, Gift, Leaf, MapPin, Sparkles } from "lucide-react";
import { BRAND_CONFIG, assetPath } from "@/data/catalog";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN, buildHomeGraphSchema } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { BrandMark } from "@/components/BrandMark";
import { CatalogSection } from "@/components/CatalogSection";
import { BundleBuilder } from "@/components/BundleBuilder";
import { FragranceGuide } from "@/components/FragranceGuide";
import { RitualGuide } from "@/components/RitualGuide";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar — Chile",
  description:
    "Compra wax melts 100% cera vegetal hechos a mano en Alerce, Puerto Montt. Discovery Sets desde $3.490, Kits con quemador cerámico y promo 2 × $10.000 CLP con envío a todo Chile.",
  alternates: {
    canonical: CANONICAL_ORIGIN,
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
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Flores que inspiran · Hojas que renuevan · Aromas que acompañan. Arma tu pack 2 × $10.000 CLP con Mercado Pago o WhatsApp.",
    locale: "es_CL",
    siteName: "Paumonté",
    type: "website",
    url: CANONICAL_ORIGIN,
    images: [
      {
        url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
        alt: "Quemador cerámico turquesa Paumonté junto a cajas kraft Discovery Set",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Wax melts 100% cera vegetal hechos a mano en Puerto Montt. Promo 2 × $10.000 CLP.",
    images: [`${CANONICAL_ORIGIN}/images/hero-ritual.jpg`],
  },
};

export default async function HomePage() {
  const catalog = await getCatalogState();
  const homeSchema = buildHomeGraphSchema(catalog);

  return (
    <>
      <JsonLd data={homeSchema} />
      <Navbar />

      <main className="flex-1">
        {/* Hero Editorial Section */}
        <section
          id="inicio"
          className="relative bg-[#2D3510] text-[#FCFCE4] overflow-hidden"
        >
          {/* Ambient warm glow */}
          <div
            className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-[#E1BFA6]/10 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF6EF]/12 backdrop-blur-xs border border-[#E1BFA6]/30 px-4 py-1.5 text-xs tracking-[0.16em] uppercase text-[#E1BFA6]">
                <Leaf className="w-3.5 h-3.5" />
                Alerce · Puerto Montt · Envíos a Chile
              </div>

              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.03] tracking-tight text-[#FCFCE4]">
                Wax melts y fragancias que{" "}
                <em className="italic font-normal text-[#E1BFA6]">transforman</em>{" "}
                tu hogar
              </h1>

              <p className="text-base sm:text-lg text-[#FCFCE4]/85 max-w-xl leading-relaxed">
                Wax melts artesanales 100% cera vegetal hechos en Puerto Montt. Sin mecha ni
                hollín, moldeados a mano para perfumar cada rincón con calidez botánica.
              </p>

              <p className="font-serif italic text-lg sm:text-xl text-[#E1BFA6]">
                {BRAND_CONFIG.pillars.join(" · ")}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#catalogo"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FCFCE4] text-[#2D3510] px-7 py-3.5 text-sm font-semibold hover:bg-[#E1BFA6] transition-colors shadow-lg"
                >
                  Explorar Catálogo
                  <ArrowDownRight className="w-4 h-4" />
                </a>
                <a
                  href="#duo-promo"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-xs border border-[#E1BFA6]/45 text-[#FCFCE4] px-6 py-3.5 text-sm font-medium hover:bg-white/20 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#E1BFA6]" />
                  Arma tu 2 × $10.000
                </a>
              </div>
            </div>

            {/* Editorial Portrait Showcase Frame */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md">
                <div className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-[#E1BFA6]/35 shadow-2xl bg-[#1D2309]">
                  <img
                    src={assetPath("/images/hero-ritual.jpg")}
                    alt="Quemador cerámico turquesa artesanal Paumonté junto a caja regalo Discovery Set y flores secas"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2309]/80 via-transparent to-transparent flex items-end p-6">
                    <div className="space-y-1">
                      <div className="text-[11px] uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
                        Edición Lanzamiento
                      </div>
                      <p className="font-serif text-2xl text-[#FCFCE4]">
                        Discovery Sets desde $3.490
                      </p>
                      <p className="text-xs text-[#FCFCE4]/80">
                        Kits con quemador cerámico, pouches 100 g y presentación regalo.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block absolute -top-5 -left-5 shadow-xl rounded-full">
                  <BrandMark variant="seal" size="lg" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Pillars Strip */}
        <section className="bg-[#F2E6CD]/65 border-b border-[#2D3510]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Leaf,
                title: "100% Cera Vegetal",
                desc: "Ecológica, limpia y libre de parafina",
              },
              {
                icon: Flame,
                title: "Sin Llama Directa",
                desc: "Más duración y menos hollín en tu hogar",
              },
              {
                icon: Gift,
                title: "Listo para Regalar",
                desc: "Kraft natural y cinta satinada crema",
              },
              {
                icon: MapPin,
                title: "Retiro Puerto Montt",
                desc: "Salón de Belleza Nicole o despacho local",
              },
            ].map((pill) => {
              const Icon = pill.icon;
              return (
                <div key={pill.title} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2D3510] text-[#E1BFA6] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xs sm:text-sm font-semibold text-[#2D3510]">
                      {pill.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#5E5247] mt-0.5">
                      {pill.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <CatalogSection />
        <BundleBuilder />
        <FragranceGuide />
        <RitualGuide />
        <FaqSection />
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
