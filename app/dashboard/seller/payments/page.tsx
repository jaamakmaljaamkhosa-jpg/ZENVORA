import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { isPaymentMethodAvailable } from "@/lib/payment-methods";

export default async function SellerPaymentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "SELLER") redirect("/dashboard");

  const seller = await prisma.seller.findUnique({
    where: { userId: user.id },
    select: { id: true, country: true, status: true },
  });
  if (seller?.status !== "APPROVED") redirect("/sell");

  const country = await prisma.country.findFirst({
    where: { name: seller.country },
    select: { code: true, name: true, enabled: true },
  });
  const [methods, payoutAccounts, payouts, transactions] = await Promise.all([
    country?.enabled
      ? prisma.paymentMethod.findMany({
          where: { countryCode: country.code, supportsPayout: true },
          select: {
            id: true,
            displayName: true,
            currencyCodes: true,
            requiresHostedSetup: true,
            enabled: true,
            configurationStatus: true,
            provider: { select: { configurationStatus: true } },
          },
          orderBy: { displayName: "asc" },
        })
      : Promise.resolve([]),
    prisma.sellerPayoutAccount.findMany({
      where: { sellerId: seller.id },
      select: {
        id: true,
        countryCode: true,
        status: true,
        verifiedAt: true,
        paymentMethod: { select: { displayName: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payout.findMany({
      where: { sellerId: seller.id },
      select: { id: true, status: true, amount: true, feeAmount: true, currency: true, requestedAt: true },
      orderBy: { requestedAt: "desc" },
      take: 50,
    }),
    prisma.transaction.findMany({
      where: { sellerId: seller.id },
      select: { id: true, kind: true, status: true, amount: true, currency: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);
  const eligibleMethods = methods
    .filter((method) => isPaymentMethodAvailable({
      countryEnabled: country?.enabled ?? false,
      methodEnabled: method.enabled,
      methodStatus: method.configurationStatus,
      providerStatus: method.provider.configurationStatus,
    }))
    .map((method) => ({
      id: method.id,
      displayName: method.displayName,
      currencyCodes: method.currencyCodes,
      requiresHostedSetup: method.requiresHostedSetup,
    }));

  return <main className="mx-auto min-h-[70vh] max-w-5xl px-4 py-12 md:px-8">
    <Link href="/dashboard/seller" className="text-sm font-semibold text-forest underline">Back to seller workspace</Link>
    <p className="mt-8 text-xs font-bold uppercase tracking-[.18em] text-forest">Seller workspace</p>
    <h1 className="mt-2 text-4xl font-semibold tracking-[-.05em]">Payment settings</h1>
    <p className="mt-2 text-sm text-stone-500">Payout country: {country?.name ?? seller.country}</p>
    <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
      This workspace cannot add payout accounts or initiate transfers yet. Do not submit bank passwords, PINs, OTPs, card security codes, or bank details here.
    </p>

    <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Eligible payout methods</h2>
      {eligibleMethods.length ? <ul className="mt-3 divide-y divide-stone-100">{eligibleMethods.map((method) => <li key={method.id} className="py-3 text-sm">
        <p className="font-medium">{method.displayName}</p>
        <p className="mt-1 text-stone-500">Currencies: {method.currencyCodes.join(", ") || "Provider-defined"}{method.requiresHostedSetup ? " · Provider-hosted setup required" : ""}</p>
      </li>)}</ul> : <p className="mt-3 text-sm text-stone-500">There are no verified, enabled payout methods for this country.</p>}
    </section>

    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Payout accounts</h2>
      {payoutAccounts.length ? <ul className="mt-3 divide-y divide-stone-100">{payoutAccounts.map((account) => <li key={account.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
        <span>{account.paymentMethod.displayName} · {account.countryCode}</span>
        <span className="text-stone-500">{account.status.toLowerCase()}{account.verifiedAt ? ` · verified ${account.verifiedAt.toLocaleDateString()}` : ""}</span>
      </li>)}</ul> : <p className="mt-3 text-sm text-stone-500">No provider-verified payout accounts are linked.</p>}
    </section>

    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Payout history</h2>
      {payouts.length ? <ul className="mt-3 divide-y divide-stone-100">{payouts.map((payout) => <li key={payout.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
        <span>{payout.currency} {payout.amount.toFixed(2)} · {payout.status.toLowerCase()}</span>
        <span className="text-stone-500">{payout.requestedAt.toLocaleDateString()} · fee {payout.currency} {payout.feeAmount.toFixed(2)}</span>
      </li>)}</ul> : <p className="mt-3 text-sm text-stone-500">No payouts have been processed.</p>}
    </section>

    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Transaction history</h2>
      {transactions.length ? <ul className="mt-3 divide-y divide-stone-100">{transactions.map((transaction) => <li key={transaction.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
        <span>{transaction.kind.toLowerCase()} · {transaction.currency} {transaction.amount.toFixed(2)} · {transaction.status.toLowerCase()}</span>
        <span className="text-stone-500">{transaction.createdAt.toLocaleDateString()}</span>
      </li>)}</ul> : <p className="mt-3 text-sm text-stone-500">No financial transactions have been recorded.</p>}
    </section>
  </main>;
}
