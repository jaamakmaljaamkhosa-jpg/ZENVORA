import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { addressInputSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  try {
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        fullName: true,
        line1: true,
        line2: true,
        city: true,
        region: true,
        postalCode: true,
        country: true,
        phone: true,
        isDefault: true,
      },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ addresses });
  } catch (error) {
    console.error("Address query failed.", error);
    return NextResponse.json({ error: "Addresses are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const parsed = addressInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid shipping address." }, { status: 400 });

  try {
    const address = await prisma.$transaction(async (transaction) => {
      const existingCount = await transaction.address.count({ where: { userId: user.id } });
      const isDefault = existingCount === 0 || parsed.data.isDefault === true;
      if (isDefault) {
        await transaction.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      }
      return transaction.address.create({
        data: {
          ...parsed.data,
          line2: parsed.data.line2 || null,
          region: parsed.data.region || null,
          postalCode: parsed.data.postalCode || null,
          phone: parsed.data.phone || null,
          isDefault,
          userId: user.id,
        },
        select: { id: true, fullName: true, line1: true, city: true, country: true, isDefault: true },
      });
    });
    return NextResponse.json({ address }, { status: 201 });
  } catch (error) {
    console.error("Address creation failed.", error);
    return NextResponse.json({ error: "Address could not be saved right now." }, { status: 503 });
  }
}
