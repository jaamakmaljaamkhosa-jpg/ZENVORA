import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { SellerApplicationForm } from "@/components/SellerApplicationForm";
import { prisma } from "@/lib/db";

export default async function SellPage() {
  const user = await getCurrentUser();
  const countries = user ? await prisma.country.findMany({ select: { code: true, name: true }, orderBy: { name: "asc" } }) : [];
  return <main className="mx-auto min-h-[70vh] max-w-4xl px-4 py-12 md:px-8">
    <div className="rounded-[2rem] bg-forest px-7 py-12 text-white sm:px-12"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c8dfce]">For independent makers</p><h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-[-.05em] sm:text-6xl">Bring your shop to a bigger world.</h1><p className="mt-5 max-w-xl leading-7 text-white/75">Zenvora is building a thoughtful home for independent businesses. Seller access is reviewed by our team before products can be published.</p></div>
    <div className="mt-8 rounded-3xl bg-white p-7 shadow-card sm:p-10">
      {!user ? <><h2 className="text-xl font-semibold">Start with an account</h2><p className="mt-2 text-sm text-stone-500">Sign in or create a buyer account first, then submit your seller application.</p><div className="mt-6 flex gap-3"><Link href="/auth/register" className="rounded-full bg-forest px-5 py-3 text-sm font-bold text-white">Create account</Link><Link href="/auth/sign-in" className="rounded-full border border-stone-200 px-5 py-3 text-sm font-semibold">Sign in</Link></div></> : <SellerApplicationForm countries={countries} />}
    </div>
  </main>;
}
