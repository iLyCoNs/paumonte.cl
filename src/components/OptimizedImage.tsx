"use client";

import React from "react";
import Image from "next/image";
import { assetPath } from "@/data/catalog";

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}

function canUseNextImage(resolvedSrc: string): boolean {
  if (!resolvedSrc) return false;
  if (resolvedSrc.startsWith("data:") || resolvedSrc.startsWith("blob:")) {
    return false;
  }
  if (resolvedSrc.startsWith("/")) {
    return true;
  }
  return resolvedSrc.startsWith("https://www.paumonte.cl/");
}

export function OptimizedImage({
  src,
  alt,
  className = "",
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  quality = 75,
}: OptimizedImageProps) {
  const resolvedSrc = assetPath(src);

  if (!canUseNextImage(resolvedSrc)) {
    return (
      <img
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        className={className}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={resolvedSrc}
        alt={alt}
        fill
        sizes={sizes || "100vw"}
        priority={priority}
        quality={quality}
        className={className}
      />
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width || 800}
      height={height || 800}
      sizes={sizes}
      priority={priority}
      quality={quality}
      className={className}
    />
  );
}
