import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { LocaleProvider } from "@/components/LocaleProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Zenvora — Find your kind of wonderful", template: "%s | Zenvora" },
  description: "A global marketplace for thoughtful finds from independent makers and small businesses.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><LocaleProvider><CartProvider><Header />{children}</CartProvider></LocaleProvider></body></html>;
}
