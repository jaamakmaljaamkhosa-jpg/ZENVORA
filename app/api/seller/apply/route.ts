import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const applicationSchema = z.object({
  shopName: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100),
  description: z.string().trim().min(30).max(2000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to apply to become a seller." }, { status: 401 });
  const parsed = applicationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please provide a shop name, country and description of at least 30 characters." }, { status: 400 });

  try {
    const country = await prisma.country.findFirst({
      where: { name: parsed.data.country },
      select: { name: true },
    });
    if (!country) return NextResponse.json({ error: "Choose a country from the available list." }, { status: 400 });

    const existing = await prisma.seller.findUnique({ where: { userId: user.id }, select: { id: true, status: true } });
    if (existing) {
      return NextResponse.json({ message: `Your seller application is ${existing.status.toLowerCase()}.` }, { status: 200 });
    }
    const slugBase = parsed.data.shopName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
    await prisma.seller.create({
      data: {
        userId: user.id,
        country: country.name,
        description: parsed.data.description,
        shop: {
          create: {
            name: parsed.data.shopName,
            slug: `${slugBase || "shop"}-${user.id.slice(-8)}`,
            description: parsed.data.description,
            country: country.name,
          },
        },
      },
    });
    return NextResponse.json({ message: "Application submitted for review." }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "A seller application already exists for this account." }, { status: 409 });
    }
    console.error("Seller application failed.", error);
    return NextResponse.json({ error: "Seller applications are temporarily unavailable." }, { status: 503 });
  }
}
