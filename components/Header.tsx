"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, ShoppingBag, UserRound, Menu, X, Globe2 } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { useLocale } from "@/components/LocaleProvider";
import type { Language } from "@/lib/locale-store";

export function Header() {
  const { count } = useCart();
  const { language, setLanguage, t } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/95 backdrop-blur">
      <div className="bg-forest px-4 py-2 text-center text-xs tracking-wide text-white">
        {t("announcement")} <span className="mx-2 text-gold">✦</span> {t("discover")}
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 lg:px-8">
        <button aria-label="Toggle navigation" className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
        <Link href="/" className="shrink-0 text-[1.7rem] font-black tracking-[-0.09em] text-forest">
          zenvora<span className="text-gold">.</span>
        </Link>
        <form action="/products" className="hidden max-w-xl flex-1 md:flex">
          <label className="flex w-full items-center gap-3 rounded-full border border-stone-200 bg-paper px-5 py-3 focus-within:border-forest">
            <Search size={18} className="text-stone-500" />
            <input name="q" aria-label={t("search")} placeholder={t("search")} className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400" />
            <button type="submit" className="text-xs font-bold text-forest">{t("search")}</button>
          </label>
        </form>
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <label className="hidden items-center gap-1 text-xs text-stone-600 sm:flex">
            <Globe2 size={15} />
            <span className="sr-only">Language</span>
            <select aria-label="Choose language" value={language} onChange={(event) => setLanguage(event.target.value as Language)} className="bg-transparent font-semibold outline-none">
              <option value="en">EN</option>
              <option value="ur">اردو</option>
            </select>
          </label>
          <Link href="/auth/sign-in" aria-label="Sign in" className="flex items-center gap-2 rounded-full p-2 text-sm text-ink hover:bg-paper">
            <UserRound size={19} /><span className="hidden lg:inline">{t("account")}</span>
          </Link>
          <Link href="/cart" aria-label={`${t("bag")}, ${count} items`} className="relative flex items-center gap-2 rounded-full p-2 text-sm text-ink hover:bg-paper">
            <ShoppingBag size={19} /><span className="hidden lg:inline">{t("bag")}</span>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">{count}</span>}
          </Link>
        </div>
      </div>
      <div className={`${open ? "block" : "hidden"} border-t border-stone-100 px-4 py-4 md:block`}>
        <nav className="mx-auto flex max-w-7xl flex-col gap-4 text-sm font-medium text-stone-600 md:flex-row md:items-center md:gap-8 lg:px-4">
          <Link href="/products" onClick={() => setOpen(false)} className="hover:text-forest">{t("shopAll")}</Link>
          <Link href="/products?category=Fashion" onClick={() => setOpen(false)} className="hover:text-forest">{t("fashion")}</Link>
          <Link href="/products?category=Home%20%26%20Living" onClick={() => setOpen(false)} className="hover:text-forest">{t("homeLiving")}</Link>
          <Link href="/products?category=Handmade" onClick={() => setOpen(false)} className="hover:text-forest">{t("handmade")}</Link>
          <Link href="/sell" onClick={() => setOpen(false)} className="hover:text-forest">{t("sell")}</Link>
          <form action="/products" className="flex items-center gap-2 md:hidden">
            <Search size={16} /><input name="q" aria-label="Search products" placeholder="Search products" className="min-w-0 flex-1 border-b border-stone-200 py-2 outline-none" />
          </form>
        </nav>
      </div>
    </header>
  );
}
