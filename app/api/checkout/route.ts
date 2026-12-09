import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { checkoutInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in before checkout." }, { status: 401 });
  if (user.role === "ADMIN") return NextResponse.json({ error: "Administrator accounts cannot place buyer orders." }, { status: 403 });

  const parsed = checkoutInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a shipping address and valid product quantities." }, { status: 400 });

  try {
    const address = await prisma.address.findFirst({
      where: { id: parsed.data.addressId, userId: user.id },
      select: { id: true },
    });
    if (!address) return NextResponse.json({ error: "Choose one of your saved shipping addresses." }, { status: 400 });

    const requestedIds = parsed.data.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: requestedIds },
        status: "ACTIVE",
        shop: { isActive: true, seller: { status: "APPROVED" } },
      },
      select: { id: true, name: true, price: true, currency: true, inventory: true },
    });
    if (products.length !== requestedIds.length) {
      return NextResponse.json({ error: "One or more products are no longer available." }, { status: 409 });
    }

    const productsById = new Map(products.map((product) => [product.id, product]));
    for (const item of parsed.data.items) {
      const product = productsById.get(item.productId);
      if (!product || product.inventory < item.quantity) {
        return NextResponse.json({ error: `${product?.name ?? "A product"} does not have enough inventory.` }, { status: 409 });
      }
    }
    if (new Set(products.map((product) => product.currency)).size > 1) {
      return NextResponse.json({ error: "Products in different currencies cannot be checked out together." }, { status: 409 });
    }

    return NextResponse.json(
      { error: "Payment processing is not configured. No order was placed and no payment was taken." },
      { status: 503 },
    );
  } catch (error) {
    console.error("Checkout validation failed.", error);
    return NextResponse.json({ error: "Checkout is temporarily unavailable." }, { status: 503 });
  }
}
