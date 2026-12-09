import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { LocalizedText } from "@/components/LocaleProvider";
import { getCatalogProducts } from "@/lib/catalog";
import { categories } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getCatalogProducts();
  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-14 pt-8 md:grid-cols-[1.03fr_.97fr] md:items-center md:px-8 md:pb-20 md:pt-12">
        <div className="py-5 md:py-12">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-forest/10 bg-mint px-4 py-2 text-xs font-bold uppercase tracking-[.15em] text-forest"><Sparkles size={14} /> <LocalizedText en="A marketplace with a little more meaning" ur="ایک ایسی مارکیٹ پلیس جہاں ہر چیز میں معنی ہو" /></p>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.04] tracking-[-.06em] text-ink sm:text-6xl lg:text-7xl"><LocalizedText en="Find your kind of" ur="اپنی پسند کی" /> <span className="font-serif font-normal italic text-forest"><LocalizedText en="wonderful." ur="خوبصورت چیزیں۔" /></span></h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-stone-600 sm:text-lg"><LocalizedText en="Good things, made with care. Meet independent makers and discover pieces that make everyday feel a little more yours." ur="محبت سے بنی اچھی چیزیں۔ آزاد ہنرمندوں سے ملیں اور ایسی مصنوعات دریافت کریں جو روزمرہ کو خاص بنائیں۔" /></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className="inline-flex items-center gap-3 rounded-full bg-forest px-6 py-3.5 text-sm font-bold text-white transition hover:bg-ink"><LocalizedText en="Explore the marketplace" ur="مارکیٹ پلیس دیکھیں" /> <ArrowRight size={17} /></Link>
            <Link href="/sell" className="rounded-full border border-stone-300 px-6 py-3.5 text-sm font-semibold hover:border-forest hover:text-forest"><LocalizedText en="Meet our sellers" ur="ہمارے فروخت کنندگان" /></Link>
          </div>
          <div className="mt-10 flex items-center gap-5 text-xs text-stone-500">
            <span className="flex -space-x-2">{["photo-1534528741775-53994a69daeb", "photo-1500648767791-00dcc994a43e", "photo-1531123897727-8f129e1688ce"].map((id) => <Image key={id} src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=80&h=80&q=80`} alt="" width={32} height={32} className="h-8 w-8 rounded-full border-2 border-paper object-cover" />)}</span>
            <span><strong className="text-ink">Small shops. Big heart.</strong><br />Independent by nature</span>
          </div>
        </div>
        <div className="relative min-h-[410px] overflow-hidden rounded-[2rem] bg-[#dfe8df] md:min-h-[550px]">
          <Image src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=90" alt="Warm, thoughtfully designed home filled with natural textures" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white sm:bottom-8 sm:left-8 sm:right-8">
            <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-white/75">The considered home edit</p><p className="mt-2 text-2xl font-semibold tracking-tight">Made to feel like you.</p></div>
            <Link href="/products?category=Home%20%26%20Living" aria-label="Shop the home collection" className="rounded-full bg-white p-3 text-ink transition hover:bg-gold"><ArrowUpRight size={20} /></Link>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200/70 bg-white py-7">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 sm:grid-cols-4 md:px-8">
          {[
            { icon: HeartHandshake, title: "Independent sellers", text: "Real people, thoughtful shops" },
            { icon: ShieldCheck, title: "Shop with confidence", text: "Care in every detail" },
            { icon: Globe2, title: "A world of makers", text: "Discover across borders" },
            { icon: Sparkles, title: "Curated with care", text: "Finds worth keeping" },
          ].map(({ icon: Icon, title, text }) => <div key={title} className="flex items-center gap-3"><span className="rounded-full bg-mint p-2.5 text-forest"><Icon size={17} /></span><div><p className="text-xs font-bold text-ink sm:text-sm">{title}</p><p className="mt-1 hidden text-[11px] text-stone-500 sm:block">{text}</p></div></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <div className="mb-7 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">A good place to start</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Browse by feeling</h2></div><Link href="/products" className="hidden items-center gap-2 text-sm font-semibold text-forest sm:flex">All categories <ArrowRight size={16} /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category, index) => <Link key={category.name} href={`/products?category=${encodeURIComponent(category.name)}`} className={`group rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-card sm:p-7 ${index % 2 === 0 ? "bg-mint" : "bg-[#f0ede6]"}`}><span className="text-3xl text-forest">{category.icon}</span><h3 className="mt-8 text-base font-semibold">{category.name}</h3><p className="mt-1 text-xs text-stone-500">{category.count}</p></Link>)}
        </div>
      </section>

      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-8 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-forest">Picked for you</p><h2 className="mt-2 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">The good stuff, lately</h2><p className="mt-2 text-sm text-stone-500">Little things with a lovely story behind them.</p></div><Link href="/products" className="hidden items-center gap-2 text-sm font-semibold text-forest sm:flex">Shop all <ArrowRight size={16} /></Link></div>
          {!process.env.DATABASE_URL && <p className="mb-5 text-xs text-stone-500">Demonstration catalog · connect a database to show approved seller listings.</p>}
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <div className="grid overflow-hidden rounded-[2rem] bg-forest text-white md:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-16"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#c8dfce]">For the people behind the product</p><h2 className="mt-4 max-w-md text-4xl font-semibold leading-tight tracking-[-.04em] sm:text-5xl">Your craft deserves a bigger world.</h2><p className="mt-5 max-w-md leading-7 text-white/75">Bring your independent shop to a community that cares about how things are made. Start with an application; our team reviews every seller.</p><Link href="/sell" className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-forest hover:bg-gold hover:text-ink">Open your shop <ArrowRight size={17} /></Link></div>
          <div className="relative min-h-[300px]"><Image src="https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1200&q=85" alt="Maker working carefully in a creative studio" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" /></div>
        </div>
      </section>

      <footer className="bg-[#13201d] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:px-8">
          <div><Link href="/" className="text-3xl font-black tracking-[-.09em]">zenvora<span className="text-gold">.</span></Link><p className="mt-4 max-w-xs text-sm leading-6 text-white/60">A little more meaning in the things we find, make and share.</p></div>
          <div><h3 className="font-semibold">Discover</h3><div className="mt-4 grid gap-3 text-sm text-white/60"><Link href="/products">Shop all</Link><Link href="/products?category=Handmade">Handmade</Link><Link href="/products?category=Home%20%26%20Living">Home & living</Link></div></div>
          <div><h3 className="font-semibold">Your account</h3><div className="mt-4 grid gap-3 text-sm text-white/60"><Link href="/auth/sign-in">Sign in</Link><Link href="/auth/register">Join Zenvora</Link><Link href="/sell">Sell with us</Link></div></div>
          <div><h3 className="font-semibold">Made for everyone</h3><p className="mt-4 text-sm leading-6 text-white/60">A marketplace connecting independent sellers and curious shoppers around the world.</p></div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-white/45">© {new Date().getFullYear()} Zenvora Marketplace. Thoughtfully made for everyone.</div>
      </footer>
    </main>
  );
}
