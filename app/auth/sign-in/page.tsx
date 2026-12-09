import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return <main className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:px-8">
    <div className="hidden rounded-[2rem] bg-forest p-12 text-white md:block"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c8dfce]">A little more meaning</p><h1 className="mt-4 text-5xl font-semibold leading-tight tracking-[-.05em]">Welcome back to your kind of wonderful.</h1><p className="mt-5 leading-7 text-white/70">Sign in to find your saved favorites and keep up with the independent shops you love.</p><Link href="/products" className="mt-8 inline-block text-sm font-semibold underline underline-offset-4">Browse as a guest</Link></div>
    <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-7 shadow-card sm:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Good to see you</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em]">Sign in</h2><p className="mb-7 mt-2 text-sm text-stone-500">Your marketplace, right where you left it.</p><AuthForm mode="sign-in" /></div>
  </main>;
}
