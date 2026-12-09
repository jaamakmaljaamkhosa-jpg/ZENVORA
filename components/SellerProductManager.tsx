"use client";

import { useState } from "react";

type ManagedProduct = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: string | number | { toString(): string };
  inventory: number;
  status: string;
  images: { url: string }[];
};

export function SellerProductManager({ categories, initialProducts }: {
  categories: { id: string; name: string }[];
  initialProducts: ManagedProduct[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<ManagedProduct | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setMessage("");
    const form = new FormData(formElement);
    const payload = {
      name: form.get("name"),
      description: form.get("description"),
      categoryId: form.get("categoryId"),
      price: Number(form.get("price")),
      inventory: Number(form.get("inventory")),
      imageUrl: form.get("imageUrl") || undefined,
    };
    try {
      const response = await fetch(editing ? `/api/seller/products/${editing.id}` : "/api/seller/products", {
        method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: string; message?: string; product?: ManagedProduct };
      if (!response.ok) throw new Error(result.error ?? "Product could not be saved.");
      const savedProduct = result.product;
      if (savedProduct) {
        setProducts((current) => editing
          ? current.map((product) => product.id === savedProduct.id ? { ...product, ...savedProduct } : product)
          : [savedProduct, ...current]);
      }
      setMessage(editing ? result.message ?? "Changes saved as a draft for administrator review." : `${result.product?.name} saved as a draft. An administrator must review it before it appears in the catalog.`);
      formElement.reset();
      setEditing(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Product could not be saved.");
    } finally {
      setBusy(false);
    }
  }
  async function archive(product: ManagedProduct) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/seller/products/${product.id}`, { method: "DELETE" });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error ?? "Product could not be archived.");
      setProducts((current) => current.map((item) => item.id === product.id ? { ...item, status: "ARCHIVED" } : item));
      setMessage(result.message ?? "Product archived.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Product could not be archived.");
    } finally {
      setBusy(false);
    }
  }
  return <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
    <h2 className="text-lg font-semibold">Your product listings</h2>
    {products.length > 0 && <ul className="mt-4 divide-y divide-stone-100">{products.map((product) => <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
      <div><p className="font-semibold">{product.name}</p><p className="mt-1 text-xs text-stone-500">{product.status.toLowerCase()} · ${Number(product.price).toFixed(2)} · {product.inventory} in stock</p></div>
      <div className="flex gap-2"><button type="button" disabled={busy || product.status === "ARCHIVED"} onClick={() => { setEditing(product); setMessage(""); }} className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Edit</button><button type="button" disabled={busy || product.status === "ARCHIVED"} onClick={() => archive(product)} className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Archive</button></div>
    </li>)}</ul>}
    {!products.length && <p className="mt-2 text-sm text-stone-500">No product drafts yet.</p>}
    <h3 className="mt-7 font-semibold">{editing ? `Edit ${editing.name}` : "Add a product draft"}</h3>
    <p className="mt-1 text-sm text-stone-500">{editing ? "Changes return the listing to draft status for administrator review." : "New listings are private drafts and must be approved before they appear in the catalog."}</p>
    <form key={editing?.id ?? "new-product"} onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">Product name<input name="name" defaultValue={editing?.name} required minLength={3} maxLength={140} className="form-input" /></label>
      <label className="text-sm font-medium">Category<select name="categoryId" defaultValue={editing?.categoryId ?? ""} required className="form-input"><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label className="text-sm font-medium">Price (USD)<input name="price" defaultValue={editing?.price.toString()} type="number" min="0.01" step="0.01" required className="form-input" /></label>
      <label className="text-sm font-medium">Inventory<input name="inventory" defaultValue={editing?.inventory} type="number" min="0" step="1" required className="form-input" /></label>
      <label className="text-sm font-medium sm:col-span-2">Image URL (optional)<input name="imageUrl" defaultValue={editing?.images[0]?.url} type="url" placeholder="https://..." className="form-input" /></label>
      <label className="text-sm font-medium sm:col-span-2">Description<textarea name="description" defaultValue={editing?.description} rows={4} required minLength={10} maxLength={5000} className="form-input" /></label>
      {message && <p role="status" className="text-sm text-forest sm:col-span-2">{message}</p>}
      <div className="flex gap-3 sm:col-span-2"><button disabled={busy || categories.length === 0} className="rounded-full bg-forest px-6 py-3 text-sm font-bold text-white disabled:opacity-60">{busy ? "Saving..." : editing ? "Save changes" : "Save product draft"}</button>{editing && <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-stone-200 px-6 py-3 text-sm font-semibold">Cancel</button>}</div>
    </form>
  </section>;
}
