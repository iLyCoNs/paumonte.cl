"use client";

import React from "react";
import Link from "next/link";
import { Lock, MapPin, MessageCircle } from "lucide-react";
import { BRAND_CONFIG, formatCLP } from "@/data/catalog";
import { CATEGORY_SEO } from "@/lib/seo";
import { useCatalog } from "@/context/CatalogContext";
import { BrandMark } from "./BrandMark";
import { InstagramIcon } from "./InstagramIcon";
import { PaymentMethodsStrip } from "./PaymentMethodsStrip";

export function Footer() {
  const { siteConfig } = useCatalog();
  return (
    <footer className="bg-[#2D3510] text-[#FCFCE4] mt-auto border-t border-[#E1BFA6]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <BrandMark variant="wordmark" tone="light" size="md" />
          <p className="text-xs sm:text-sm text-[#FCFCE4]/75 leading-relaxed max-w-xs">
            Perfumería artesanal para el hogar. Wax melts 100% cera vegetal hechos con
            dedicación en el sur de Chile.
          </p>
          <p className="text-xs italic text-[#E1BFA6] font-serif text-base">
            {BRAND_CONFIG.pillars.join(" · ")}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
            Categorías
          </h3>
          <ul className="space-y-2 text-sm text-[#FCFCE4]/85">
            {CATEGORY_SEO.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/categoria/${cat.slug}`}
                  className="hover:text-[#E1BFA6] transition-colors"
                >
                  {cat.category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
            Tienda y Guía
          </h3>
          <ul className="space-y-2 text-sm text-[#FCFCE4]/85">
            <li>
              <Link href="/#catalogo" className="hover:text-[#E1BFA6] transition-colors">
                Catálogo Completo
              </Link>
            </li>
            {siteConfig.duoPromoEnabled && (
              <li>
                <Link href="/#duo-promo" className="hover:text-[#E1BFA6] transition-colors">
                  Armar Pack 2 × {formatCLP(siteConfig.duoPromoPrice)}
                </Link>
              </li>
            )}
            <li>
              <Link href="/#aromas" className="hover:text-[#E1BFA6] transition-colors">
                Guía de Aromas
              </Link>
            </li>
            <li>
              <Link href="/#como-usar" className="hover:text-[#E1BFA6] transition-colors">
                Cómo usar Wax Melts
              </Link>
            </li>
            <li>
              <Link href="/guias" className="hover:text-[#E1BFA6] transition-colors">
                Guías y Regalos
              </Link>
            </li>
            <li>
              <Link
                href="/#preguntas-frecuentes"
                className="hover:text-[#E1BFA6] transition-colors"
              >
                Preguntas Frecuentes
              </Link>
            </li>
            <li>
              <Link
                href="/politica-de-devoluciones"
                className="hover:text-[#E1BFA6] transition-colors"
              >
                Política de Devoluciones
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
            Contacto y Retiro
          </h3>
          <div className="space-y-2.5 text-sm text-[#FCFCE4]/85">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#E1BFA6] shrink-0 mt-0.5" />
              <span>{siteConfig.pickupLocation}</span>
            </div>
            <a
              href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#E1BFA6] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E1BFA6] shrink-0" />
              <span>WhatsApp {BRAND_CONFIG.whatsappDisplay}</span>
            </a>
            <a
              href={BRAND_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[#E1BFA6] transition-colors"
            >
              <InstagramIcon className="w-4 h-4 text-[#E1BFA6] shrink-0" />
              <span>{BRAND_CONFIG.instagramHandle}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl bg-white/6 border border-[#E1BFA6]/15 px-4 sm:px-5 py-3.5">
          <PaymentMethodsStrip variant="dark" />
        </div>
      </div>

      <div className="border-t border-[#E1BFA6]/15 px-4 py-5 flex flex-col sm:flex-row items-center justify-center gap-3 text-center text-[11px] text-[#FCFCE4]/60">
        <span>
          © {new Date().getFullYear()} Paumonté · Perfumería artesanal para el hogar · Alerce,
          Puerto Montt
        </span>
        <span className="hidden sm:inline opacity-40">·</span>
        <Link
          href="/politica-de-devoluciones"
          className="hover:text-[#E1BFA6] transition-colors"
        >
          Política de Devoluciones
        </Link>
        <span className="hidden sm:inline opacity-40">·</span>
        <a
          href="/llms.txt"
          className="hover:text-[#E1BFA6] transition-colors"
        >
          llms.txt
        </a>
        <span className="hidden sm:inline opacity-40">·</span>
        <Link
          href="/admin"
          rel="nofollow"
          className="inline-flex items-center gap-1 text-[#FCFCE4]/55 hover:text-[#E1BFA6] transition-colors"
        >
          <Lock className="w-3 h-3" />
          Acceso Administración
        </Link>
      </div>
    </footer>
  );
}
