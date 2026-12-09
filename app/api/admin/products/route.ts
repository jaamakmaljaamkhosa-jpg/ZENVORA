import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  try {
    const products = await prisma.product.findMany({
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
    });
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Product moderation query failed.", error);
    return NextResponse.json({ error: "Product moderation is temporarily unavailable." }, { status: 503 });
  }
}
