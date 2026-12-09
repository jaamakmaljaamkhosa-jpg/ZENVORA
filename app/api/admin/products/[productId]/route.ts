import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const moderationSchema = z.object({ status: z.enum(["ACTIVE", "ARCHIVED", "REPORTED"]) });

export async function PATCH(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  const parsed = moderationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose an allowed product status." }, { status: 400 });
  const { productId } = await params;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, shop: { select: { isActive: true, seller: { select: { status: true } } } } },
    });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    if (parsed.data.status === "ACTIVE" && (!product.shop.isActive || product.shop.seller.status !== "APPROVED")) {
      return NextResponse.json({ error: "Approve and activate the seller shop before publishing products." }, { status: 409 });
    }

    await prisma.product.update({ where: { id: productId }, data: { status: parsed.data.status } });
    return NextResponse.json({ message: `Product ${parsed.data.status.toLowerCase()}.` });
  } catch (error) {
    console.error("Product moderation update failed.", error);
    return NextResponse.json({ error: "Product could not be moderated right now." }, { status: 503 });
  }
}
