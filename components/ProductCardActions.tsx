"use client";

import { useCart } from "@/components/CartProvider";
import type { Product } from "@/types/marketplace";

export function AddToBagButton({ product }: { product: Product }) {
  const { add } = useCart();
  return <button disabled={product.inventory === 0} onClick={() => add(product)} className="mt-8 w-full rounded-full bg-forest px-6 py-4 text-sm font-bold text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-stone-300">
    {product.inventory === 0 ? "Sold out" : `Add to bag · $${product.price.toFixed(2)}`}
  </button>;
}
