"use client";

import React from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { buildStoreFaqs } from "@/data/faq";
import { useCatalog } from "@/context/CatalogContext";

export function FaqSection({
  heading = "Preguntas frecuentes sobre tu compra",
}: {
  heading?: string;
}) {
  const { siteConfig } = useCatalog();
  const faqs = buildStoreFaqs(siteConfig);

  return (
    <section
      id="preguntas-frecuentes"
      aria-labelledby="faq-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
    >
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#7A5E48]">
          <HelpCircle className="w-3.5 h-3.5" />
          Resolvemos tus dudas
        </span>
        <h2
          id="faq-heading"
          className="font-serif text-3xl sm:text-5xl text-[#2D3510] font-semibold"
        >
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-[#5E5247]">
          Información clara sobre uso, promociones, pagos con Mercado Pago y
          despachos desde Puerto Montt a todo Chile.
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((item) => (
          <details
            key={item.id}
            className="group bg-white rounded-2xl border border-[#2D3510]/12 px-5 sm:px-6 py-4 shadow-2xs open:shadow-md transition-all"
          >
            <summary className="list-none flex items-center justify-between gap-4 cursor-pointer font-serif text-xl sm:text-2xl font-semibold text-[#2D3510] select-none">
              <span>{item.question}</span>
              <ChevronDown className="w-5 h-5 text-[#7A5E48] shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <p className="mt-3 pt-3 border-t border-[#2D3510]/10 text-sm text-[#5E5247] leading-relaxed">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
