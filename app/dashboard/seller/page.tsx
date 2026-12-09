import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { SignOutButton } from "@/components/SignOutButton";
import { SellerProductManager } from "@/components/SellerProductManager";

export default async function SellerDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "SELLER" && user.role !== "ADMIN") redirect("/dashboard");

  const seller = await prisma.seller.findUnique({
    where: { userId: user.id },
    include: { shop: { include: { products: { select: { id: true, name: true, description: true, categoryId: true, status: true, price: true, inventory: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } } } } } },
  });
  if (user.role !== "ADMIN" && seller?.status !== "APPROVED") redirect("/sell");
  const categories = await prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  const orderItems = seller?.shop ? await prisma.orderItem.findMany({
    where: { shopId: seller.shop.id },
    select: {
      id: true,
      productName: true,
      quantity: true,
      unitPrice: true,
      currency: true,
      commission: { select: { sellerAmount: true, currency: true } },
      order: { select: { id: true, status: true, createdAt: true } },
    },
    orderBy: { order: { createdAt: "desc" } },
    take: 50,
  }) : [];
  const earnings = orderItems.reduce((totals, item) => {
    if (item.order.status === "COMPLETED" && item.commission) {
      const currency = item.commission.currency;
      totals.set(currency, (totals.get(currency) ?? 0) + Number(item.commission.sellerAmount));
    }
    return totals;
  }, new Map<string, number>());
  const managedProducts = (seller?.shop?.products ?? []).map((product) => ({ ...product, price: product.price.toString() }));

  return <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-12 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Seller workspace</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">{seller?.shop?.name ?? "Your shop"}</h1><p className="mt-2 text-sm text-stone-500">Manage product drafts and your storefront.</p></div><div className="flex items-center gap-4">{user.role === "SELLER" && <Link className="text-sm font-semibold text-forest underline" href="/dashboard/seller/payments">Payment settings</Link>}<SignOutButton /></div></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      {[["Products", String(seller?.shop?.products.length ?? 0)], ["Order items", String(orderItems.length)], ["Completed earnings", earnings.size ? [...earnings].map(([currency, amount]) => `${currency} ${amount.toFixed(2)}`).join(", ") : "—"]].map(([label, value]) => <div key={label} className="rounded-2xl bg-white p-5"><p className="text-sm text-stone-500">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>)}
    </div>
    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Completed earnings are calculated after an order is marked complete; no seller payout or payment transfer is processed by this app.</p>
    <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Recent order items</h2>{orderItems.length ? <ul className="mt-4 divide-y divide-stone-100">{orderItems.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><span>{item.productName} × {item.quantity}</span><span className="text-right text-stone-500">Order {item.order.id.slice(-8).toUpperCase()} · {item.order.status.toLowerCase()}</span></li>)}</ul> : <p className="mt-3 text-sm text-stone-500">No order items yet.</p>}</section>
    <SellerProductManager categories={categories} initialProducts={managedProducts} />
  </main>;
}
