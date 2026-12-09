import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { SignOutButton } from "@/components/SignOutButton";
import { AdminSellerReview } from "@/components/AdminSellerReview";
import { AdminProductReview } from "@/components/AdminProductReview";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "ADMIN") redirect("/dashboard");

  const [buyers, sellers, pendingSellers, pendingProducts, products, orders, completedOrders] = await Promise.all([
    prisma.user.count({ where: { role: "BUYER" } }),
    prisma.seller.count({ where: { status: "APPROVED" } }),
    prisma.seller.findMany({
      where: { status: "PENDING" },
      select: { id: true, country: true, description: true, createdAt: true, shop: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
      take: 100,
    }),
    prisma.product.findMany({
      where: { status: { in: ["DRAFT", "REPORTED"] } },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        currency: true,
        inventory: true,
        status: true,
        createdAt: true,
        category: { select: { name: true } },
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        shop: { select: { name: true, country: true, seller: { select: { status: true } } } },
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    }),
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: "COMPLETED" } }),
  ]);
  const reviewProducts = pendingProducts.map((product) => ({ ...product, price: product.price.toString() }));
  return <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-12 md:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Restricted workspace</p><h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Marketplace overview</h1><p className="mt-2 text-sm text-stone-500">Platform operational counts and seller review.</p></div><SignOutButton /></div>
    <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
      {[["Buyers", buyers], ["Approved sellers", sellers], ["Pending applications", pendingSellers.length], ["Products awaiting review", pendingProducts.length], ["Products", products], ["Orders", orders], ["Completed orders", completedOrders]].map(([label, value]) => <div key={label} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-stone-500">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>)}
    </div>
    <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Admin accounts must be granted by a trusted operator directly in the database. Payment handling and order fulfillment remain unavailable until a payment provider is configured.</p>
    <AdminSellerReview initialSellers={pendingSellers} />
    <AdminProductReview initialProducts={reviewProducts} />
  </main>;
}
