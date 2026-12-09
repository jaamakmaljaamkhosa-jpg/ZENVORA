"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { CheckoutForm } from "@/components/CheckoutForm";

export default function CartPage() {
  const { items, subtotal, remove, setQuantity } = useCart();
  return <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-12 md:px-8">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Your considered collection</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Shopping bag</h1>
    {!items.length ? <div className="mt-8 rounded-3xl bg-white px-6 py-16 text-center"><p className="text-lg font-semibold">Your bag is waiting for something lovely.</p><Link href="/products" className="mt-6 inline-block rounded-full bg-forest px-6 py-3 text-sm font-bold text-white">Explore the marketplace</Link></div> :
      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="divide-y divide-stone-200 rounded-2xl bg-white px-5">
          {items.map(({ product, quantity }) => <div key={product.id} className="flex gap-4 py-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100"><Image src={product.image} alt={product.name} fill unoptimized sizes="96px" className="object-cover" /></div>
            <div className="flex min-w-0 flex-1 flex-col"><Link href={`/products/${product.slug}`} className="font-semibold hover:text-forest">{product.name}</Link><span className="mt-1 text-xs text-stone-500">by {product.seller}</span>            <div className="mt-auto flex items-center gap-3"><label className="text-xs text-stone-500">Qty <input aria-label={`Quantity of ${product.name}`} type="number" min={1} max={Math.min(99, product.inventory ?? 99)} value={quantity} onChange={(event) => setQuantity(product.id, Number(event.target.value))} className="ml-1 w-14 rounded-lg border border-stone-200 px-2 py-1 text-ink" /></label><button onClick={() => remove(product.id)} className="text-xs text-stone-400 underline hover:text-rose-600">Remove</button></div></div>
            <span className="shrink-0 font-semibold">${(product.price * quantity).toFixed(2)}</span>
          </div>)}
        </div>
        <aside className="h-fit rounded-2xl bg-white p-6"><h2 className="text-lg font-semibold">Order summary</h2><div className="mt-5 flex justify-between text-sm text-stone-500"><span>Subtotal</span><span className="font-semibold text-ink">${subtotal.toFixed(2)} USD</span></div><p className="mt-3 text-xs leading-5 text-stone-400">Shipping and taxes are not calculated. Checkout validates product availability but does not place an order without a payment provider.</p><CheckoutForm items={items} /><Link href="/products" className="mt-4 block text-center text-xs font-semibold text-forest">Continue shopping</Link></aside>
      </div>}
  </main>;
}
