"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types/marketplace";

export function ProductCatalog({ products, initialQuery = "", initialCategory = "" }: {
  products: Product[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("featured");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products
      .filter((product) => !category || product.category === category)
      .filter((product) => !normalized || `${product.name} ${product.category} ${product.seller} ${product.country}`.toLowerCase().includes(normalized))
      .sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : sort === "rating" ? b.rating - a.rating : 0);
  }, [products, query, category, sort]);

  return (
    <div>
      <div className="mb-7 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-xl bg-paper px-4 py-3">
          <SlidersHorizontal size={17} className="text-forest" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find your next favorite..." aria-label="Filter products" className="w-full bg-transparent text-sm outline-none" />
        </label>
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm">
          <option value="">All categories</option>
          {[...new Set(products.map((product) => product.category))].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select aria-label="Sort products" value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm">
          <option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option>
        </select>
      </div>
      <p className="mb-5 text-sm text-stone-500">{filtered.length} thoughtfully chosen {filtered.length === 1 ? "find" : "finds"}</p>
      {filtered.length
        ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        : <div className="rounded-2xl bg-white py-20 text-center text-stone-500">No finds match just yet. Try another search or category.</div>}
    </div>
  );
}
