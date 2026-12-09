import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, ShieldCheck, Star } from "lucide-react";
import { AddToBagButton } from "@/components/ProductCardActions";
import { getCatalogProduct } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getCatalogProduct(slug);
  if (!product) notFound();

  return <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8 md:px-8 md:py-12">
    <Link href="/products" className="mb-7 inline-flex items-center gap-2 text-sm text-stone-500 hover:text-forest"><ArrowLeft size={16} /> Back to finds</Link>
    <div className="grid gap-8 md:grid-cols-2 md:gap-14">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-stone-100"><Image src={product.image} alt={product.name} fill unoptimized sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
      <div className="flex flex-col justify-center py-2">
        {!process.env.DATABASE_URL && <p className="mb-4 text-xs text-stone-500">Demonstration product · no database is connected.</p>}
        <p className="text-xs font-bold uppercase tracking-[.18em] text-forest">{product.category}</p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-5xl">{product.name}</h1>
        {product.reviewCount > 0 ? <div className="mt-4 flex items-center gap-2 text-sm text-stone-500"><Star size={16} fill="#d8a84e" stroke="#d8a84e" /><span className="font-semibold text-ink">{product.rating}</span><span>({product.reviewCount} reviews)</span></div> : <p className="mt-4 text-sm text-stone-500">No reviews yet.</p>}
        <div className="mt-6 flex items-baseline gap-3"><span className="text-3xl font-semibold">${product.price.toFixed(2)}</span>{product.previousPrice && <span className="text-stone-400 line-through">${product.previousPrice.toFixed(2)}</span>}<span className="text-xs text-stone-500">USD · before shipping and applicable taxes</span></div>
        <p className="mt-6 max-w-lg leading-7 text-stone-600">{product.description}</p>
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Meet the maker</p><p className="mt-2 font-semibold">{product.seller}</p><p className="mt-1 flex items-center gap-1 text-sm text-stone-500"><MapPin size={14} /> Based in {product.country}</p>
          <p className="mt-4 flex items-start gap-2 border-t border-stone-100 pt-4 text-xs leading-5 text-stone-500"><ShieldCheck size={16} className="shrink-0 text-forest" />Independent seller storefronts and international delivery details are being onboarded.</p>
        </div>
        <AddToBagButton product={product} />
        <p className="mt-4 text-center text-xs text-stone-400">Shipping, taxes and payment are confirmed when checkout integrations are configured.</p>
      </div>
    </div>
  </main>;
}
