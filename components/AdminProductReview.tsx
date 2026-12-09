"use client";

import { useState } from "react";

type ModerationProduct = {
  id: string;
  name: string;
  description: string;
  price: string | number | { toString(): string };
  currency: string;
  inventory: number;
  status: string;
  createdAt: Date | string;
  category: { name: string };
  images: { url: string }[];
  shop: { name: string; country: string; seller: { status: string } };
};

export function AdminProductReview({ initialProducts }: { initialProducts: ModerationProduct[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  async function review(productId: string, status: "ACTIVE" | "ARCHIVED") {
    setError("");
    setBusyId(productId);
    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Product could not be reviewed.");
      setProducts((current) => current.filter((product) => product.id !== productId));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Product could not be reviewed.");
    } finally {
      setBusyId("");
    }
  }

  return <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
    <h2 className="text-lg font-semibold">Product moderation</h2>
    {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {!products.length && !error ? <p className="mt-3 text-sm text-stone-500">No product drafts or reports need review.</p> : <div className="mt-4 space-y-4">
      {products.map((product) => <article key={product.id} className="rounded-xl border border-stone-100 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold">{product.name}</h3>
            <p className="mt-1 text-xs text-stone-500">{product.category.name} · {product.shop.name} · {product.shop.country} · {product.status.toLowerCase()}</p>
            <p className="mt-2 text-sm text-stone-600">{product.currency} {Number(product.price).toFixed(2)} · {product.inventory} in stock</p>
          </div>
          <div className="flex gap-2">
            <button disabled={busyId === product.id || product.shop.seller.status !== "APPROVED"} onClick={() => review(product.id, "ACTIVE")} className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Publish</button>
            <button disabled={busyId === product.id} onClick={() => review(product.id, "ARCHIVED")} className="rounded-full border border-stone-200 px-4 py-2 text-xs font-bold disabled:opacity-50">Archive</button>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-stone-600">{product.description}</p>
        {product.shop.seller.status !== "APPROVED" && <p className="mt-2 text-xs text-amber-700">Seller approval is required before this product can be published.</p>}
      </article>)}
    </div>}
  </section>;
}
