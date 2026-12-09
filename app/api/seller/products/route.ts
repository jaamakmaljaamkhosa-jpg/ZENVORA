import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { productInputSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "SELLER" && user.role !== "ADMIN") return NextResponse.json({ error: "Approved seller access required." }, { status: 403 });

  try {
    const seller = await prisma.seller.findUnique({ where: { userId: user.id }, include: { shop: { include: { products: { include: { category: true, images: { orderBy: { position: "asc" }, take: 1 } }, orderBy: { createdAt: "desc" } } } } } });
    if (user.role !== "ADMIN" && seller?.status !== "APPROVED") return NextResponse.json({ error: "Approved seller access required." }, { status: 403 });
    return NextResponse.json({ products: seller?.shop?.products ?? [] });
  } catch (error) {
    console.error("Seller product query failed.", error);
    return NextResponse.json({ error: "Seller products are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "SELLER") return NextResponse.json({ error: "Approved seller access required." }, { status: 403 });

  const parsed = productInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Product details are invalid." }, { status: 400 });
  if (parsed.data.imageUrl && new URL(parsed.data.imageUrl).protocol !== "https:") {
    return NextResponse.json({ error: "Product image URLs must use HTTPS." }, { status: 400 });
  }

  try {
    const seller = await prisma.seller.findUnique({ where: { userId: user.id }, include: { shop: true } });
    if (!seller || seller.status !== "APPROVED" || !seller.shop?.isActive) {
      return NextResponse.json({ error: "Your shop must be approved and active before publishing products." }, { status: 403 });
    }
    const category = await prisma.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } });
    if (!category) return NextResponse.json({ error: "Choose an existing category." }, { status: 400 });
    const slugBase = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 100);
    const product = await prisma.product.create({
      data: {
        shopId: seller.shop.id,
        categoryId: category.id,
        name: parsed.data.name,
        slug: `${slugBase || "product"}-${crypto.randomUUID().slice(0, 8)}`,
        description: parsed.data.description,
        price: parsed.data.price,
        inventory: parsed.data.inventory,
        status: "DRAFT",
        ...(parsed.data.imageUrl ? { images: { create: { url: parsed.data.imageUrl, altText: parsed.data.name } } } : {}),
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        categoryId: true,
        price: true,
        inventory: true,
        status: true,
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      },
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Seller product creation failed.", error);
    return NextResponse.json({ error: "Product could not be saved right now." }, { status: 503 });
  }
}
