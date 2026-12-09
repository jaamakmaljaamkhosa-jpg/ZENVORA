import assert from "node:assert/strict";
import test from "node:test";
import { Prisma } from "@prisma/client";
import { calculateCommissionAmounts } from "@/lib/commission";
import { isPaymentMethodAvailable } from "@/lib/payment-methods";
import { addressInputSchema, checkoutInputSchema } from "@/lib/validation";

test("commission splits gross at exactly ten percent with cent rounding", () => {
  const breakdown = calculateCommissionAmounts(new Prisma.Decimal("19.99"));
  assert.equal(breakdown.grossAmount.toFixed(2), "19.99");
  assert.equal(breakdown.platformAmount.toFixed(2), "2.00");
  assert.equal(breakdown.sellerAmount.toFixed(2), "17.99");
  assert.equal(breakdown.rate.toFixed(2), "0.10");
});

test("commission splits a $100 order item into $10 platform and $90 seller shares", () => {
  const breakdown = calculateCommissionAmounts(new Prisma.Decimal("100.00"));
  assert.equal(breakdown.platformAmount.toFixed(2), "10.00");
  assert.equal(breakdown.sellerAmount.toFixed(2), "90.00");
});

test("commission split rejects negative and non-finite amounts", () => {
  assert.throws(() => calculateCommissionAmounts(new Prisma.Decimal("-0.01")));
  assert.throws(() => calculateCommissionAmounts(new Prisma.Decimal("NaN")));
});

test("country payment methods are visible only after country, method, and provider are configured", () => {
  const configured = {
    countryEnabled: true,
    methodEnabled: true,
    methodStatus: "CONFIGURED" as const,
    providerStatus: "CONFIGURED" as const,
  };
  assert.equal(isPaymentMethodAvailable(configured), true);
  assert.equal(isPaymentMethodAvailable({ ...configured, countryEnabled: false }), false);
  assert.equal(isPaymentMethodAvailable({ ...configured, methodStatus: "PENDING_REVIEW" }), false);
  assert.equal(isPaymentMethodAvailable({ ...configured, providerStatus: "NOT_CONFIGURED" }), false);
});

test("checkout input rejects duplicate items and invalid quantities", () => {
  assert.equal(checkoutInputSchema.safeParse({
    addressId: "address-1",
    items: [{ productId: "product-1", quantity: 1 }, { productId: "product-1", quantity: 2 }],
  }).success, false);
  assert.equal(checkoutInputSchema.safeParse({
    addressId: "address-1",
    items: [{ productId: "product-1", quantity: 100 }],
  }).success, false);
});

test("address input accepts optional blank fields and a boolean default flag", () => {
  const parsed = addressInputSchema.safeParse({
    fullName: "A Buyer",
    line1: "12 Market Street",
    line2: "",
    city: "London",
    region: "",
    postalCode: "",
    country: "United Kingdom",
    phone: "",
    isDefault: false,
  });
  assert.equal(parsed.success, true);
  if (parsed.success) {
    assert.equal(parsed.data.line2, undefined);
    assert.equal(parsed.data.isDefault, false);
  }
});
