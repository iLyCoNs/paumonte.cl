"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Lock, Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { BRAND_CONFIG } from "@/data/catalog";
import { BrandMark } from "./BrandMark";
import { InstagramIcon } from "./InstagramIcon";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { href: "/#catalogo", label: "Catálogo" },
  { href: "/#duo-promo", label: "Promo 2×$10.000" },
  { href: "/#aromas", label: "Aromas" },
  { href: "/#como-usar", label: "Cómo Usar" },
  { href: "/#ubicacion", label: "Puerto Montt" },
];

export function Navbar() {
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Strip */}
      <div className="bg-[#2D3510] text-[#FCFCE4] px-4 py-2 text-center text-[11px] sm:text-xs tracking-wide border-b border-[#E1BFA6]/20">
        <span className="inline-flex items-center justify-center gap-1.5 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-[#E1BFA6] shrink-0" />
          <span>
            <strong>100% Cera Vegetal</strong> · Promo{" "}
            <strong className="text-[#E1BFA6]">2 Pouches 100 g × $10.000 CLP</strong> · Alerce &amp;
            Puerto Montt
          </span>
        </span>
      </div>

      {/* Main Nav */}
      <div className="bg-[#FAF6EF]/92 backdrop-blur-md border-b border-[#2D3510]/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="focus:outline-none min-w-0 shrink" aria-label="Ir al inicio de Paumonté">
            <BrandMark variant="wordmark" tone="dark" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#3D251E]/85 hover:text-[#2D3510] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#2D3510] hover:after:w-full after:transition-all"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Abrir carrito (${totalItems} productos)`}
              className="relative inline-flex items-center gap-1.5 sm:gap-2.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 sm:px-4 py-2 sm:py-2.5 text-sm font-medium shadow-sm hover:bg-[#3D3A13] transition-all cursor-pointer active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4 text-[#E1BFA6]" />
              <span className="hidden sm:inline">Carrito</span>
              <span className="inline-flex items-center justify-center min-w-[20px] sm:min-w-[22px] h-[20px] sm:h-[22px] px-1.5 rounded-full bg-[#E1BFA6] text-[#2D3510] text-xs font-bold">
                {totalItems}
              </span>
            </button>

            {/* Instagram profile button: Paumonté palette at rest -> original Instagram gradient on hover */}
            <a
              href={BRAND_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={`Instagram ${BRAND_CONFIG.instagramHandle}`}
              aria-label={`Visitar Instagram ${BRAND_CONFIG.instagramHandle}`}
              className="group relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F2E6CD] border border-[#2D3510]/15 text-[#2D3510] hover:border-transparent hover:text-white hover:scale-105 hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                  background:
                    "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)",
                }}
              />
              <InstagramIcon className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:scale-105" />
            </a>

            {/* Discreet circular admin button matching australdrone.cl */}
            <Link
              href="/admin"
              rel="nofollow"
              title="Acceso Privado · Administración"
              aria-label="Acceso Privado"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-[#2D3510]/15 text-[#7A6E61] hover:text-[#2D3510] hover:border-[#2D3510]/40 hover:shadow-xs transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="md:hidden p-2 rounded-full border border-[#2D3510]/15 text-[#2D3510] hover:bg-[#2D3510]/5 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer (includes low-emphasis Portal Administración link matching aerolex.cl) */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t border-[#2D3510]/10 bg-[#FAF6EF] px-4 py-4 space-y-1.5"
            aria-label="Navegación móvil"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#2D3510] hover:bg-[#2D3510]/5"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 mt-2 border-t border-[#2D3510]/10">
              <Link
                href="/admin"
                rel="nofollow"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium text-[#7A6E61] hover:text-[#2D3510] hover:bg-[#2D3510]/5"
              >
                <Lock className="w-3.5 h-3.5" />
                Portal Administración
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
