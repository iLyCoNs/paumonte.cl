import React from "react";
import { Building2, Lock, ShieldCheck, Wallet } from "lucide-react";

type StripVariant = "banner" | "compact" | "dark";

interface PaymentMethodsStripProps {
  variant?: StripVariant;
  align?: "center" | "start";
  className?: string;
}

function VisaBadge() {
  return (
    <span
      title="Tarjetas de crédito y débito Visa"
      className="inline-flex items-center justify-center h-7 px-2.5 rounded-md bg-white border border-[#2D3510]/15 shadow-2xs shrink-0"
    >
      <svg viewBox="0 0 48 16" className="h-3.5 w-auto" aria-label="Visa" role="img">
        <text
          x="2"
          y="13"
          fill="#1A1F71"
          fontFamily="Georgia, serif"
          fontWeight="800"
          fontStyle="italic"
          fontSize="14"
          letterSpacing="0.5"
        >
          VISA
        </text>
      </svg>
    </span>
  );
}

function MastercardBadge() {
  return (
    <span
      title="Tarjetas Mastercard"
      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-white border border-[#2D3510]/15 shadow-2xs shrink-0"
    >
      <svg viewBox="0 0 34 22" className="h-4 w-auto" aria-label="Mastercard" role="img">
        <circle cx="12" cy="11" r="8.5" fill="#EB001B" />
        <circle cx="22" cy="11" r="8.5" fill="#F79E1B" />
        <path
          d="M17 4.25a8.47 8.47 0 0 1 0 13.5 8.47 8.47 0 0 1 0-13.5Z"
          fill="#FF5F00"
        />
      </svg>
      <span className="text-[10px] font-bold tracking-tight text-[#222222]">
        Mastercard
      </span>
    </span>
  );
}

function AmexBadge() {
  return (
    <span
      title="American Express"
      className="inline-flex items-center justify-center h-7 px-2.5 rounded-md bg-[#016FD0] border border-[#016FD0] shadow-2xs shrink-0"
    >
      <span className="text-[10px] font-extrabold tracking-wider text-white">
        AMEX
      </span>
    </span>
  );
}

function DebitBadge() {
  return (
    <span
      title="Tarjetas de débito bancarias, CuentaRUT y prepago"
      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-white border border-[#2D3510]/15 shadow-2xs shrink-0"
    >
      <span className="w-2 h-2 rounded-full bg-[#2E7D32]" />
      <span className="text-[10px] font-bold text-[#2D3510] tracking-tight">
        Débito · CuentaRUT
      </span>
    </span>
  );
}

function MercadoPagoBadge() {
  return (
    <span
      title="Procesado con Mercado Pago Checkout Pro"
      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-[#EAF7FD] border border-[#009EE3]/30 shadow-2xs shrink-0"
    >
      <svg viewBox="0 0 24 18" className="h-3.5 w-auto" aria-hidden="true">
        <ellipse
          cx="12"
          cy="9"
          rx="10.5"
          ry="7.5"
          fill="#FFFFFF"
          stroke="#009EE3"
          strokeWidth="1.6"
        />
        <path
          d="M6.5 9.5c1.7-1.6 3.5-1.6 5.5 0 2-1.6 3.8-1.6 5.5 0"
          fill="none"
          stroke="#009EE3"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[10px] font-bold text-[#0073A8] tracking-tight">
        Mercado Pago
      </span>
    </span>
  );
}

function TransferBadge() {
  return (
    <span
      title="Transferencia bancaria y efectivo al retirar"
      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#FAF6EF] border border-[#2D3510]/15 shadow-2xs shrink-0"
    >
      <Building2 className="w-3 h-3 text-[#7A5E48]" />
      <span className="text-[10px] font-semibold text-[#2D3510]">
        Transferencia
      </span>
    </span>
  );
}

function CashBadge() {
  return (
    <span
      title="Efectivo al retirar o recibir en Puerto Montt"
      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#FAF6EF] border border-[#2D3510]/15 shadow-2xs shrink-0"
    >
      <Wallet className="w-3 h-3 text-[#7A5E48]" />
      <span className="text-[10px] font-semibold text-[#2D3510]">
        Efectivo retiro
      </span>
    </span>
  );
}

export function PaymentMethodsStrip({
  variant = "banner",
  align = "center",
  className = "",
}: PaymentMethodsStripProps) {
  if (variant === "compact") {
    const alignClass =
      align === "start" ? "justify-start" : "justify-center";
    return (
      <div className={`space-y-1.5 ${className}`}>
        <div className={`flex items-center ${alignClass} gap-1.5 text-[11px] text-[#6F6255]`}>
          <Lock className="w-3 h-3 text-[#485C34]" />
          <span>Aceptamos crédito, débito, prepago y transferencia</span>
        </div>
        <div className={`flex flex-wrap items-center ${alignClass} gap-1.5`}>
          <VisaBadge />
          <MastercardBadge />
          <DebitBadge />
          <AmexBadge />
          <MercadoPagoBadge />
        </div>
      </div>
    );
  }

  if (variant === "dark") {
    return (
      <div
        className={`flex flex-wrap items-center justify-center md:justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2 text-xs text-[#FCFCE4]/85">
          <ShieldCheck className="w-4 h-4 text-[#E1BFA6] shrink-0" />
          <span className="font-medium">
            Medios de pago aceptados en CLP (compra online segura):
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <VisaBadge />
          <MastercardBadge />
          <DebitBadge />
          <AmexBadge />
          <MercadoPagoBadge />
          <TransferBadge />
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Medios de pago y compra segura"
      className={`bg-white/85 border-y border-[#2D3510]/10 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#2D3510] text-[#E1BFA6] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2D3510] leading-tight">
              Compra 100% segura con todos los medios de pago
            </h2>
            <p className="text-xs text-[#5E5247] mt-0.5">
              Paga en línea en pesos chilenos con Visa, Mastercard, Débito o
              CuentaRUT vía Mercado Pago, o coordina transferencia y efectivo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <VisaBadge />
          <MastercardBadge />
          <DebitBadge />
          <AmexBadge />
          <MercadoPagoBadge />
          <TransferBadge />
          <CashBadge />
        </div>
      </div>
    </section>
  );
}
