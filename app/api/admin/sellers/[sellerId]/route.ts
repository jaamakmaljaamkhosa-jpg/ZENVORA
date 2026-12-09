import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const reviewSchema = z.object({ decision: z.enum(["approve", "reject"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ sellerId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose approve or reject." }, { status: 400 });
  const { sellerId } = await params;

  try {
    const seller = await prisma.seller.findUnique({ where: { id: sellerId }, select: { id: true, userId: true, status: true } });
    if (!seller) return NextResponse.json({ error: "Seller application not found." }, { status: 404 });
    if (seller.status !== "PENDING") return NextResponse.json({ error: "Only pending applications can be reviewed." }, { status: 409 });
    const approved = parsed.data.decision === "approve";
    await prisma.$transaction([
      prisma.seller.update({
        where: { id: sellerId },
        data: { status: approved ? "APPROVED" : "REJECTED", reviewedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: seller.userId },
        data: { role: approved ? "SELLER" : "BUYER" },
      }),
      ...(approved
        ? [prisma.shop.update({ where: { sellerId }, data: { isActive: true } })]
        : []),
    ]);
    return NextResponse.json({ message: approved ? "Seller approved." : "Seller application rejected." });
  } catch (error) {
    console.error("Seller application review failed.", error);
    return NextResponse.json({ error: "Seller application could not be reviewed." }, { status: 503 });
  }
}
