import React from "react";

interface BrandMarkProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "seal" | "wordmark";
  tone?: "light" | "dark";
}

export function BrandMark({
  className = "",
  size = "md",
  variant = "seal",
  tone = "dark",
}: BrandMarkProps) {
  const dimensions = {
    sm: "h-9 w-9 sm:h-10 sm:w-10",
    md: "h-12 w-12",
    lg: "h-20 w-20",
  }[size];

  const titleColor = tone === "light" ? "text-[#FCFCE4]" : "text-[#2D3510]";
  const subtitleColor = tone === "light" ? "text-[#E1BFA6]" : "text-[#7A5E48]";

  if (variant === "wordmark") {
    return (
      <div className={`inline-flex items-center gap-2 sm:gap-3 min-w-0 ${className}`}>
        <div
          className={`${dimensions} shrink-0 rounded-full bg-[#2D3510] border border-[#E1BFA6]/45 flex flex-col items-center justify-center shadow-sm p-1.5`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Minimalist double-curved flame / scent wisp inspired by Paumonté seal */}
            <path
              d="M32 10C29.2 17.5 23.5 23.2 23.5 31.2C23.5 37.3 27.6 41.5 32 42.6C36.4 41.5 40.5 37.3 40.5 31.2C40.5 24.4 35.8 18.8 32 10Z"
              stroke="#E1BFA6"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M31.8 20.5C30.2 25.2 28.4 28.8 28.4 33C28.4 36.2 30.2 38.6 32.2 39.4"
              stroke="#E1BFA6"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M22 49.5H42"
              stroke="#E1BFA6"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="flex flex-col leading-none min-w-0">
          <span
            className={`font-serif text-[17px] sm:text-2xl tracking-[0.12em] sm:tracking-[0.18em] font-semibold truncate ${titleColor}`}
          >
            PAUMONTÉ
          </span>
          <span
            className={`text-[7.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.26em] uppercase mt-0.5 sm:mt-1 font-medium whitespace-nowrap ${subtitleColor}`}
          >
            Perfumería para el hogar
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${dimensions} rounded-full bg-[#2D3510] border border-[#E1BFA6]/50 flex flex-col items-center justify-center p-2 shadow-md ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Paumonté - Perfumería para el hogar"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke="#E1BFA6"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <path
          d="M50 15C46.4 24.2 39.2 31.2 39.2 40.6C39.2 47.9 44.3 53 50 54.4C55.7 53 60.8 47.9 60.8 40.6C60.8 32.2 54.9 25.4 50 15Z"
          stroke="#E1BFA6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M49.6 27.6C47.8 33.4 45.4 37.6 45.4 42.6C45.4 46.6 47.5 49.4 50.2 50.6"
          stroke="#E1BFA6"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <text
          x="50"
          y="71"
          textAnchor="middle"
          fill="#FCFCE4"
          fontSize="11.5"
          fontWeight="500"
          letterSpacing="2.2"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          PAUMONTÉ
        </text>
        <text
          x="50"
          y="80"
          textAnchor="middle"
          fill="#E1BFA6"
          fontSize="3.8"
          letterSpacing="1.3"
          style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
        >
          PERFUMERÍA PARA EL HOGAR
        </text>
      </svg>
    </div>
  );
}
