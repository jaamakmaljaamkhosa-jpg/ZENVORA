"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types/marketplace";
import { useCart } from "@/components/CartProvider";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [saved, setSaved] = useState(false);

  function toggleWishlist() {
    const next = !saved;
    setSaved(next);
    const key = "zenvora-wishlist";
    const current = JSON.parse(window.localStorage.getItem(key) ?? "[]") as string[];
    window.localStorage.setItem(key, JSON.stringify(next
      ? [...new Set([...current, product.id])]
      : current.filter((id) => id !== product.id)));
  }

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[4/4.7] overflow-hidden rounded-2xl bg-stone-100">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 260px" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
        </Link>
        {product.badge && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-forest">{product.badge}</span>}
        <button onClick={toggleWishlist} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"} className="absolute right-3 top-3 rounded-full bg-white/90 p-2.5 text-ink shadow-sm hover:text-rose-600">
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </button>
        <button disabled={product.inventory === 0} onClick={() => add(product)} className="absolute inset-x-3 bottom-3 rounded-full bg-white px-3 py-2.5 text-xs font-bold text-ink opacity-0 shadow-card transition hover:bg-forest hover:text-white group-hover:opacity-100 focus:opacity-100 disabled:cursor-not-allowed disabled:opacity-50">
          {product.inventory === 0 ? "Sold out" : "Add to bag"}
        </button>
      </div>
      <div className="pt-3">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${product.slug}`} className="line-clamp-1 text-sm font-semibold text-ink hover:text-forest">{product.name}</Link>
          <span className="shrink-0 text-sm font-bold">${product.price.toFixed(2)}</span>
        </div>
        <p className="mt-1 text-xs text-stone-500">by {product.seller} · {product.country}</p>
        {product.reviewCount > 0 && <div className="mt-2 flex items-center gap-1 text-xs text-stone-500">
          <Star size={13} fill="#d8a84e" stroke="#d8a84e" /><span className="font-semibold text-ink">{product.rating}</span><span>({product.reviewCount})</span>
          {product.previousPrice && <span className="ml-auto text-stone-400 line-through">${product.previousPrice.toFixed(2)}</span>}
        </div>}
      </div>
    </article>
  );
}
