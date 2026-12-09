import type { Language } from "@/lib/locale-store";

export const messages = {
  en: {
    announcement: "A world of good finds, from makers worth knowing",
    discover: "Discover something meaningful",
    search: "Search thoughtful finds...",
    account: "Account",
    bag: "Bag",
    shopAll: "Shop all",
    fashion: "Fashion",
    homeLiving: "Home & living",
    handmade: "Handmade",
    sell: "Sell on Zenvora",
    heroEyebrow: "A marketplace with a little more meaning",
    heroFirst: "Find your kind of",
    heroLast: "wonderful.",
    heroDescription: "Good things, made with care. Meet independent makers and discover pieces that make everyday feel a little more yours.",
    explore: "Explore the marketplace",
    meetSellers: "Meet our sellers",
  },
  ur: {
    announcement: "دنیا بھر کے ہنرمند بنانے والوں کی بہترین دریافتیں",
    discover: "معنی خیز چیزیں دریافت کریں",
    search: "اپنی پسند کی چیزیں تلاش کریں...",
    account: "اکاؤنٹ",
    bag: "تھیلا",
    shopAll: "تمام مصنوعات",
    fashion: "فیشن",
    homeLiving: "گھر اور رہن سہن",
    handmade: "دستکاری",
    sell: "زینوورا پر فروخت کریں",
    heroEyebrow: "ایک ایسی مارکیٹ پلیس جہاں ہر چیز میں معنی ہو",
    heroFirst: "اپنی پسند کی",
    heroLast: "خوبصورت چیزیں۔",
    heroDescription: "محبت سے بنی اچھی چیزیں۔ آزاد ہنرمندوں سے ملیں اور ایسی مصنوعات دریافت کریں جو روزمرہ کو خاص بنائیں۔",
    explore: "مارکیٹ پلیس دیکھیں",
    meetSellers: "ہمارے فروخت کنندگان",
  },
} as const;

export type MessageKey = keyof typeof messages.en;

export function translate(language: Language, key: MessageKey) {
  return messages[language][key];
}
