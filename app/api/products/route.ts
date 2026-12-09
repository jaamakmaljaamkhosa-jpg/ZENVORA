import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim().slice(0, 100);
  const category = url.searchParams.get("category")?.trim().slice(0, 80);

  try {
    const products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        inventory: { gt: 0 },
        shop: { isActive: true, seller: { status: "APPROVED" } },
        ...(query ? { OR: [{ name: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] } : {}),
        ...(category ? { category: { name: category } } : {}),
      },
      select: {
        id: true, name: true, slug: true, description: true, price: true, currency: true, inventory: true,
        category: { select: { name: true } },
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true, altText: true } },
        shop: { select: { name: true, country: true } },
      },
      take: 60,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Product catalog query failed.", error);
    return NextResponse.json({ error: "Product catalog is temporarily unavailable." }, { status: 503 });
  }
}
