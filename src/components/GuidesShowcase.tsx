import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { SEO_GUIDES } from "@/data/guides";
import { OptimizedImage } from "./OptimizedImage";

export function GuidesShowcase() {
  const featured = SEO_GUIDES.filter((g) => g.featuredOnHome).slice(0, 4);

  return (
    <section
      id="guias"
      aria-labelledby="guias-home-heading"
      className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-[#F2E6CD]/45 border-t border-[#2D3510]/10"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#7A5E48] font-semibold">
              <BookOpen className="w-3.5 h-3.5" />
              Guías Botánicas Paumonté
            </div>
            <h2
              id="guias-home-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D3510] tracking-tight"
            >
              Aprende a elegir, usar y regalar wax melts en Chile
            </h2>
            <p className="text-sm sm:text-base text-[#5E5247]">
              Consejos prácticos desde nuestro taller en Alerce, Puerto Montt para sacarle
              el máximo rendimiento a tu quemador cerámico y acertar con cada regalo.
            </p>
          </div>

          <Link
            href="/guias"
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors self-start md:self-auto"
          >
            Ver todas las guías ({SEO_GUIDES.length})
            <ArrowRight className="w-4 h-4 text-[#E1BFA6]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              className="group bg-white rounded-3xl border border-[#2D3510]/12 overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-[#2D3510]/30 transition-all"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#EFEAE0] overflow-hidden">
                  <OptimizedImage
                    src={guide.coverImage}
                    alt={guide.coverImageAlt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 290px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 sm:p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#7A5E48]">
                    <span className="uppercase tracking-wider">
                      {guide.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 font-normal text-[#6F6255]">
                      <Clock className="w-3 h-3" />
                      {guide.readTimeMinutes} min
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#2D3510] leading-snug group-hover:text-[#485C34] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-[#5E5247] line-clamp-3 leading-relaxed">
                    {guide.quickAnswer}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-4 pt-1 flex items-center gap-1.5 text-xs font-semibold text-[#2D3510]">
                <span>Leer guía completa</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
