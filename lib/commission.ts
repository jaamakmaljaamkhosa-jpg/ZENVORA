import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

const PLATFORM_COMMISSION_RATE = new Prisma.Decimal("0.10");

export function calculateCommissionAmounts(amount: Prisma.Decimal.Value) {
  const grossAmount = new Prisma.Decimal(amount).toDecimalPlaces(2);
  if (!grossAmount.isFinite() || grossAmount.isNegative()) {
    throw new Error("Commission gross amount must be a non-negative finite value.");
  }
  const platformAmount = grossAmount.mul(PLATFORM_COMMISSION_RATE).toDecimalPlaces(2);
  return {
    grossAmount,
    rate: PLATFORM_COMMISSION_RATE,
    platformAmount,
    sellerAmount: grossAmount.sub(platformAmount).toDecimalPlaces(2),
  };
}

export async function calculateOrderCommissions(orderId: string) {
  return prisma.$transaction(async (transaction) => {
    const order = await transaction.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order) throw new Error("Order not found.");
    if (order.status !== "COMPLETED") throw new Error("Commissions can only be calculated for completed orders.");

    const commissions = [];
    for (const item of order.items) {
      const { grossAmount, rate, platformAmount, sellerAmount } =
        calculateCommissionAmounts(item.unitPrice.mul(item.quantity));
      commissions.push(await transaction.commission.upsert({
        where: { orderItemId: item.id },
        update: {},
        create: {
          orderItemId: item.id,
          grossAmount,
          rate,
          platformAmount,
          sellerAmount,
          currency: item.currency,
        },
      }));
    }
    return commissions;
  });
}
