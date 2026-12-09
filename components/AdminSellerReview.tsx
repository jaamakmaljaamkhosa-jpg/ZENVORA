"use client";

import { useState } from "react";

type PendingSeller = { id: string; country: string; description: string; createdAt: Date | string; shop: { name: string } | null };

export function AdminSellerReview({ initialSellers }: { initialSellers: PendingSeller[] }) {
  const [sellers, setSellers] = useState(initialSellers);
  const [error, setError] = useState("");

  async function refresh() {
    const response = await fetch("/api/admin/sellers");
    const data = await response.json() as { sellers?: PendingSeller[]; error?: string };
    if (!response.ok) throw new Error(data.error ?? "Could not load applications.");
    setSellers(data.sellers ?? []);
  }

  async function review(sellerId: string, decision: "approve" | "reject") {
    setError("");
    try {
      const response = await fetch(`/api/admin/sellers/${sellerId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ decision }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Application could not be reviewed.");
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Application could not be reviewed.");
    }
  }

  return <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Seller applications</h2>
    {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {!sellers.length && !error ? <p className="mt-3 text-sm text-stone-500">No pending applications.</p> : <div className="mt-4 space-y-4">{sellers.map((seller) => <article key={seller.id} className="rounded-xl border border-stone-100 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{seller.shop?.name ?? "Unnamed shop"}</h3>      <p className="mt-1 text-xs text-stone-500">{seller.country} · Applied {new Date(seller.createdAt).toLocaleDateString()}</p></div><div className="flex gap-2"><button onClick={() => review(seller.id, "approve")} className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-white">Approve</button><button onClick={() => review(seller.id, "reject")} className="rounded-full border border-stone-200 px-4 py-2 text-xs font-bold">Reject</button></div></div>
      <p className="mt-3 text-sm leading-6 text-stone-600">{seller.description}</p>
    </article>)}</div>}
  </section>;
}
