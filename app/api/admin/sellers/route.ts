import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  try {
    const sellers = await prisma.seller.findMany({
      where: { status: "PENDING" },
      select: { id: true, country: true, description: true, createdAt: true, shop: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    return NextResponse.json({ sellers });
  } catch (error) {
    console.error("Pending seller query failed.", error);
    return NextResponse.json({ error: "Seller applications are temporarily unavailable." }, { status: 503 });
  }
}
