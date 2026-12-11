"use client";

import React from "react";
import { Flame, Leaf, MapPin, MessageCircle, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "@/data/catalog";
import { useCatalog } from "@/context/CatalogContext";
import { InstagramIcon } from "./InstagramIcon";
import { OptimizedImage } from "./OptimizedImage";

export function RitualGuide() {
  const { siteConfig } = useCatalog();
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-20">
      {/* Cómo usar & Comparativa */}
      <div id="como-usar" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl overflow-hidden aspect-square bg-[#3D251E] shadow-xl">
            <OptimizedImage
              src="/images/kit-inicio.jpg"
              alt="Ritual de uso de wax melts en quemador cerámico"
              fill
              sizes="(max-width: 1024px) 92vw, 480px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D3510]/85 via-transparent to-transparent flex items-end p-6">
              <div className="text-[#FCFCE4]">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
                  ¿Wax melts o vela aromática?
                </span>
                <p className="font-serif text-2xl mt-1 leading-snug">
                  Mayor intensidad olfativa, sin mecha ni hollín, y cambias de aroma cuando
                  quieras.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7A5E48]">
              Ritual Paumonté
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl text-[#2D3510] font-semibold mt-2">
              ¿Cómo usar tu cera aromática y wax melts?
            </h2>
            <p className="text-[#5E5247] mt-2 text-sm sm:text-base">
              Solo necesitas un quemador cerámico y una velita tealight sin aroma para
              fundir tu cera aromática vegetal y transformar cualquier espacio sin humo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                step: "01",
                title: "Coloca 1 o 2 piezas",
                desc: "Pon una flor o corazón de cera vegetal directamente en el plato superior seco de tu quemador (no agregues agua).",
                icon: Leaf,
              },
              {
                step: "02",
                title: "Enciende el calor",
                desc: "Coloca una velita tealight sin aroma en la base del quemador. En minutos la cera comenzará a fundirse.",
                icon: Flame,
              },
              {
                step: "03",
                title: "Reutiliza y renueva",
                desc: "Cuando la cera pierda su perfume después de varios encendidos, retírala fácil con un algodón tibio y prueba otro aroma.",
                icon: Sparkles,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-[#2D3510]/10 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-3xl font-semibold text-[#8A6547]">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#2D3510]" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5E5247] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Puerto Montt & Punto de Venta */}
      <div
        id="ubicacion"
        className="rounded-3xl bg-[#F2E6CD]/75 border border-[#2D3510]/12 p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7A5E48]">
            Hecho en el sur de Chile
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2D3510] font-semibold">
            Encuéntranos en Alerce y Puerto Montt
          </h2>
          <p className="text-sm sm:text-base text-[#3D251E]/85 leading-relaxed">
            Elaboramos cada lote de{" "}
            <strong>cera aromática 100% vegetal y wax melts</strong> de forma
            artesanal en Alerce, Puerto Montt. Coordinamos despachos locales en Puerto
            Montt, envíos a todo Chile y también contamos con{" "}
            <strong>punto de retiro presencial</strong> para que retires o elijas tus
            aromas en persona.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="bg-white/90 rounded-2xl p-4 border border-[#2D3510]/10 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-semibold text-[#2D3510]">Punto de Venta Físico</div>
                <div className="text-[#5E5247] mt-0.5">{siteConfig.pickupLocation}</div>
                <div className="text-[11px] text-[#7A5E48] mt-1">{siteConfig.pickupHours}</div>
              </div>
            </div>

            <div className="bg-white/90 rounded-2xl p-4 border border-[#2D3510]/10 flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-semibold text-[#2D3510]">Pedidos &amp; Regalos</div>
                <div className="text-[#5E5247] mt-0.5">
                  WhatsApp directo: {BRAND_CONFIG.whatsappDisplay}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
          <a
            href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
              "¡Hola Paumonté! Quisiera consultar por sus wax melts y kits aromáticos 🌿"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-3.5 px-6 text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3D3A13] transition-colors shadow-sm"
          >
            <MessageCircle className="w-4 h-4 text-[#E1BFA6]" />
            Escribir por WhatsApp
          </a>
          <a
            href={BRAND_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full rounded-full bg-white text-[#2D3510] border border-[#2D3510]/20 py-3.5 px-6 text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#FAF6EF] transition-colors"
          >
            <InstagramIcon className="w-4 h-4 text-[#7A5E48]" />
            Seguir a {BRAND_CONFIG.instagramHandle}
          </a>
        </div>
      </div>
    </section>
  );
}
