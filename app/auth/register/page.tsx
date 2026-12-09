import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return <main className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-8">
    <div className="hidden rounded-[2rem] bg-[#f0ede6] p-12 md:block"><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">A marketplace with heart</p><h1 className="mt-4 text-5xl font-semibold leading-tight tracking-[-.05em]">The best finds come with a story.</h1><p className="mt-5 leading-7 text-stone-600">Create an account to save favorites, follow independent makers and keep your orders together.</p><Link href="/sell" className="mt-8 inline-block text-sm font-semibold text-forest underline underline-offset-4">Are you a seller? Apply to join</Link></div>
    <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-card sm:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Make yourself at home</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em]">Create an account</h2><p className="mb-7 mt-2 text-sm text-stone-500">One account for a world of thoughtful finds.</p><AuthForm mode="register" /></div>
  </main>;
}
