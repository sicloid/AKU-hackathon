// Sahibi: Bilgehan.
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atıktan Kaynağa",
  description: "Atığı YZ tanır, motor hesaplar, doğru yere gönderir.",
};

const MODULLER = [
  { href: "/moloz", ad: "Moloz" },
  { href: "/ithal", ad: "İthal atık" },
  { href: "/gida", ad: "Gıda ve organik" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="min-h-full">
        <header className="border-b">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 p-4">
            <Link href="/" className="text-lg font-bold">Atıktan Kaynağa</Link>
            {MODULLER.map((m) => <Link key={m.href} href={m.href} className="hover:underline">{m.ad}</Link>)}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl p-4">{children}</main>
      </body>
    </html>
  );
}
