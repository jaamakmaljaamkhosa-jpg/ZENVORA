import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isPaymentMethodAvailable } from "@/lib/payment-methods";

export async function GET(request: Request) {
  const countryCode = new URL(request.url).searchParams.get("country")?.toUpperCase();
  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) {
    return NextResponse.json({ error: "Provide a two-letter country code." }, { status: 400 });
  }

  try {
    const country = await prisma.country.findUnique({
      where: { code: countryCode },
      select: { code: true, name: true, enabled: true },
    });
    if (!country || !country.enabled) return NextResponse.json({ country: null, methods: [] });

    const methods = await prisma.paymentMethod.findMany({
      where: { countryCode },
      select: {
        code: true,
        displayName: true,
        methodType: true,
        currencyCodes: true,
        supportsCollection: true,
        supportsPayout: true,
        requiresHostedSetup: true,
        enabled: true,
        configurationStatus: true,
        provider: { select: { configurationStatus: true } },
      },
      orderBy: { displayName: "asc" },
    });
    const availableMethods = methods
      .filter((method) => isPaymentMethodAvailable({
        countryEnabled: country.enabled,
        methodEnabled: method.enabled,
        methodStatus: method.configurationStatus,
        providerStatus: method.provider.configurationStatus,
      }))
      .map((method) => ({
        code: method.code,
        displayName: method.displayName,
        methodType: method.methodType,
        currencyCodes: method.currencyCodes,
        supportsCollection: method.supportsCollection,
        supportsPayout: method.supportsPayout,
        requiresHostedSetup: method.requiresHostedSetup,
      }));
    return NextResponse.json({ country: { code: country.code, name: country.name }, methods: availableMethods });
  } catch (error) {
    console.error("Payment method query failed.", error);
    return NextResponse.json({ error: "Payment methods are temporarily unavailable." }, { status: 503 });
  }
}
