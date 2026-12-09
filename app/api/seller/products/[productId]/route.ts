import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { productInputSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "SELLER") return NextResponse.json({ error: "Approved seller access required." }, { status: 403 });

  const parsed = productInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Product details are invalid." }, { status: 400 });
  if (parsed.data.imageUrl && new URL(parsed.data.imageUrl).protocol !== "https:") {
    return NextResponse.json({ error: "Product image URLs must use HTTPS." }, { status: 400 });
  }

  const { productId } = await params;
  try {
    const seller = await prisma.seller.findUnique({ where: { userId: user.id }, select: { id: true, status: true, shop: { select: { id: true, isActive: true } } } });
    if (!seller || seller.status !== "APPROVED" || !seller.shop?.isActive) {
      return NextResponse.json({ error: "Your shop must be approved and active to manage products." }, { status: 403 });
    }

    const existing = await prisma.product.findFirst({
      where: { id: productId, shopId: seller.shop.id },
      select: { id: true },
    });
    if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    const category = await prisma.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } });
    if (!category) return NextResponse.json({ error: "Choose an existing category." }, { status: 400 });

    const product = await prisma.$transaction(async (transaction) => {
      const updated = await transaction.product.update({
        where: { id: existing.id },
        data: {
          name: parsed.data.name,
          description: parsed.data.description,
          categoryId: category.id,
          price: parsed.data.price,
          inventory: parsed.data.inventory,
          status: "DRAFT",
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
      if (parsed.data.imageUrl) {
        const image = await transaction.productImage.findFirst({
          where: { productId: updated.id },
          orderBy: { position: "asc" },
          select: { id: true },
        });
        if (image) {
          await transaction.productImage.update({ where: { id: image.id }, data: { url: parsed.data.imageUrl, altText: parsed.data.name } });
        } else {
          await transaction.productImage.create({ data: { productId: updated.id, url: parsed.data.imageUrl, altText: parsed.data.name } });
        }
      }
      return updated;
    });
    return NextResponse.json({ product, message: "Changes saved as a draft for administrator review." });
  } catch (error) {
    console.error("Seller product update failed.", error);
    return NextResponse.json({ error: "Product could not be updated right now." }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "SELLER") return NextResponse.json({ error: "Approved seller access required." }, { status: 403 });
  const { productId } = await params;

  try {
    const seller = await prisma.seller.findUnique({ where: { userId: user.id }, select: { id: true, status: true, shop: { select: { id: true, isActive: true } } } });
    if (!seller || seller.status !== "APPROVED" || !seller.shop?.isActive) {
      return NextResponse.json({ error: "Your shop must be approved and active to manage products." }, { status: 403 });
    }
    const result = await prisma.product.updateMany({
      where: { id: productId, shopId: seller.shop.id, status: { not: "ARCHIVED" } },
      data: { status: "ARCHIVED" },
    });
    if (!result.count) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ message: "Product archived." });
  } catch (error) {
    console.error("Seller product archive failed.", error);
    return NextResponse.json({ error: "Product could not be archived right now." }, { status: 503 });
  }
}
