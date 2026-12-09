import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function DELETE(_request: Request, { params }: { params: Promise<{ addressId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { addressId } = await params;

  try {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId: user.id },
      select: { id: true },
    });
    if (!address) return NextResponse.json({ error: "Address not found." }, { status: 404 });

    const hasOrders = await prisma.order.findFirst({
      where: { buyerId: user.id, shippingAddressId: address.id },
      select: { id: true },
    });
    if (hasOrders) return NextResponse.json({ error: "Addresses used for previous orders cannot be removed." }, { status: 409 });

    await prisma.address.delete({ where: { id: address.id } });
    return NextResponse.json({ message: "Address removed." });
  } catch (error) {
    console.error("Address deletion failed.", error);
    return NextResponse.json({ error: "Address could not be removed right now." }, { status: 503 });
  }
}
