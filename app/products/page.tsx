import type { Metadata } from "next";
import { ProductCatalog } from "@/components/ProductCatalog";
import { getCatalogProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop all finds" };
export const dynamic = "force-dynamic";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const products = await getCatalogProducts();
  return <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 md:px-8 md:py-14">
    <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">A marketplace of good things</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Shop the collection</h1><p className="mt-3 max-w-xl text-sm leading-6 text-stone-500">Discover independent makers, small shops and considered pieces from around the world.</p></div>
    {!process.env.DATABASE_URL && <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Preview catalog: demo products are shown because no database is configured.</p>}
    <ProductCatalog products={products} initialQuery={params.q ?? ""} initialCategory={params.category ?? ""} />
  </main>;
}
