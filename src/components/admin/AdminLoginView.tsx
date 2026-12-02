"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
  Unlock,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

interface AdminLoginViewProps {
  onSuccess: () => void;
  isDefaultPassword: boolean;
}

export function AdminLoginView({
  onSuccess,
  isDefaultPassword,
}: AdminLoginViewProps) {
  const [darkMode, setDarkMode] = useState(true);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("Ingresa tu clave de administración.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Clave incorrecta.");
        return;
      }

      onSuccess();
    } catch {
      setError("No se pudo validar la sesión. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-4 py-10 transition-colors duration-300 relative overflow-hidden ${
        darkMode
          ? "bg-gradient-to-br from-[#171D08] via-[#232B0D] to-[#111506] text-[#FCFCE4]"
          : "bg-[#FAF6EF] text-[#2D3510]"
      }`}
    >
      {/* Subtle Ambient Botanical Glow */}
      <div
        className={`absolute -top-40 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          darkMode ? "bg-[#E1BFA6]/10" : "bg-[#2D3510]/6"
        }`}
        aria-hidden="true"
      />
      <div
        className={`absolute -bottom-40 -right-32 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
          darkMode ? "bg-[#E29242]/10" : "bg-[#E1BFA6]/25"
        }`}
        aria-hidden="true"
      />

      {/* Top-right Day/Night Theme Toggle (matching aerolex.cl) */}
      <button
        type="button"
        onClick={() => setDarkMode((d) => !d)}
        className={`absolute top-5 right-5 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium border transition-all cursor-pointer ${
          darkMode
            ? "bg-white/8 border-[#E1BFA6]/25 text-[#FCFCE4] hover:bg-white/15"
            : "bg-white border-[#2D3510]/15 text-[#2D3510] shadow-2xs hover:bg-[#F2E6CD]/40"
        }`}
      >
        {darkMode ? (
          <>
            <Sun className="w-3.5 h-3.5 text-[#E1BFA6]" />
            <span>Tema día</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-[#2D3510]" />
            <span>Tema noche</span>
          </>
        )}
      </button>

      {/* Center Luxury Brand Header + Card */}
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <span
            className={`text-[11px] uppercase tracking-[0.28em] font-semibold ${
              darkMode ? "text-[#E1BFA6]" : "text-[#7A5E48]"
            }`}
          >
            Espacio Privado
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
            Cada aroma,{" "}
            <em className="italic font-normal text-[#E1BFA6] brightness-95">
              bajo control.
            </em>
          </h1>
          <p
            className={`text-sm ${
              darkMode ? "text-[#FCFCE4]/70" : "text-[#5E5247]"
            }`}
          >
            Tu taller. Tu catálogo. Un solo lugar.
          </p>
        </div>

        {/* Elevated Login Card (australdrone.cl layout + aerolex.cl gold top accent) */}
        <div
          className={`rounded-3xl border shadow-2xl overflow-hidden transition-colors ${
            darkMode
              ? "bg-[#1C230A]/90 border-[#E1BFA6]/20 backdrop-blur-md"
              : "bg-white border-[#2D3510]/12"
          }`}
        >
          <div className="h-1 w-full bg-gradient-to-r from-[#2D3510] via-[#E1BFA6] to-[#2D3510]" />

          <div className="p-6 sm:p-8 space-y-6">
            {/* Header Row: Brand Left + ACCESO PRIVADO Pill Right */}
            <div
              className={`flex items-center justify-between gap-3 pb-5 border-b ${
                darkMode ? "border-[#E1BFA6]/15" : "border-[#2D3510]/10"
              }`}
            >
              <BrandMark
                variant="wordmark"
                tone={darkMode ? "light" : "dark"}
                size="sm"
              />
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] border ${
                  darkMode
                    ? "bg-[#E1BFA6]/12 text-[#E1BFA6] border-[#E1BFA6]/30"
                    : "bg-[#F2E6CD] text-[#7A5E48] border-[#E1BFA6]/60"
                }`}
              >
                Acceso Privado
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="font-serif text-2xl font-semibold">
                Taller Paumonté
              </h2>
              <p
                className={`text-xs leading-relaxed ${
                  darkMode ? "text-[#FCFCE4]/70" : "text-[#5E5247]"
                }`}
              >
                Área restringida. Ingresa tu clave de administración para gestionar
                productos, fotos y stock.
              </p>
            </div>

            {isDefaultPassword && (
              <div
                className={`rounded-2xl p-3 text-xs border ${
                  darkMode
                    ? "bg-[#E29242]/12 border-[#E29242]/35 text-[#F6D3A8]"
                    : "bg-[#F2E6CD]/75 border-[#E29242]/45 text-[#78420E]"
                }`}
              >
                Clave inicial: <code className="font-bold">paumonte2026</code>{" "}
                (puedes cambiarla en Vercel con <code>ADMIN_PASSWORD</code>).
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className={`block text-[11px] uppercase tracking-[0.18em] font-semibold mb-2 ${
                    darkMode ? "text-[#E1BFA6]" : "text-[#5E5247]"
                  }`}
                >
                  Clave de Administración
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    autoFocus
                    className={`w-full rounded-xl border px-4 py-3 pr-11 text-sm focus:outline-none transition-colors ${
                      darkMode
                        ? "bg-black/25 border-[#E1BFA6]/25 text-[#FCFCE4] placeholder:text-[#FCFCE4]/35 focus:border-[#E1BFA6]"
                        : "bg-[#FAF6EF] border-[#2D3510]/15 text-[#2D3510] placeholder:text-[#9D8E80] focus:border-[#2D3510]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Ocultar clave" : "Ver clave"}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer ${
                      darkMode
                        ? "text-[#E1BFA6]/70 hover:text-[#E1BFA6]"
                        : "text-[#7A5E48] hover:text-[#2D3510]"
                    }`}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[#E1725D]/15 border border-[#E1725D]/40 px-3.5 py-2.5 text-xs text-[#E1725D] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-xl py-3.5 px-5 text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-[0.99] disabled:opacity-60 ${
                  darkMode
                    ? "bg-[#485C34] hover:bg-[#556E3E] text-[#FCFCE4]"
                    : "bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4]"
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verificando acceso...
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4 text-[#E1BFA6]" />
                    Ingresar al Taller
                  </>
                )}
              </button>
            </form>

            <div
              className={`pt-4 border-t flex items-center justify-between text-xs ${
                darkMode
                  ? "border-[#E1BFA6]/15 text-[#FCFCE4]/60"
                  : "border-[#2D3510]/10 text-[#7A5E48]"
              }`}
            >
              <span>Paumonté · Puerto Montt</span>
              <Link
                href="/"
                className={`inline-flex items-center gap-1 font-medium transition-colors ${
                  darkMode
                    ? "text-[#E1BFA6] hover:text-[#FCFCE4]"
                    : "text-[#2D3510] hover:underline"
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Volver al Sitio
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
