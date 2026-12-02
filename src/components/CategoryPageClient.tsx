"use client";

import React, { useState } from "react";
import { type Product } from "@/data/catalog";
import { ProductCard } from "./ProductCard";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

export function CategoryPageClient({ products }: { products: Product[] }) {
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onInspect={(p) => setInspectProduct(p)}
          />
        ))}
      </div>

      <ProductQuickViewModal
        key={inspectProduct?.id ?? "closed"}
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
      />
    </>
  );
}
