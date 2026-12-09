import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { SignOutButton } from "@/components/SignOutButton";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role === "ADMIN") redirect("/dashboard/admin");
  if (user.role === "SELLER") redirect("/dashboard/seller");

  const orders = await prisma.order.findMany({
    where: { buyerId: user.id },
    select: { id: true, status: true, grandTotal: true, currency: true, createdAt: true, items: { select: { productName: true, quantity: true } } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-12 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Your Zenvora</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Hello, {user.name}</h1><p className="mt-2 text-sm text-stone-500">Your account and recent orders.</p></div><SignOutButton /></div>
    <section className="mt-9 rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-lg font-semibold">Recent orders</h2>{orders.length ? <div className="mt-4 divide-y divide-stone-100">{orders.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm"><div><p className="font-semibold">Order {order.id.slice(-8).toUpperCase()}</p><p className="mt-1 text-xs text-stone-500">{order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}</p></div><div className="text-right"><p className="font-semibold">{order.currency} {order.grandTotal.toString()}</p><p className="mt-1 text-xs capitalize text-stone-500">{order.status.toLowerCase()}</p></div></div>)}</div> : <div className="mt-5 rounded-xl bg-paper p-6 text-sm text-stone-500">No orders yet. When you place an order, its status will appear here.<Link href="/products" className="ml-1 font-semibold text-forest">Explore finds</Link></div>}</section>
  </main>;
}
