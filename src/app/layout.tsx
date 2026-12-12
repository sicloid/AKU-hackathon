import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

// Başlık yazı tipi: dar, ağır, şantiye tabelası karakterinde.
const buyukYazi = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin", "latin-ext"],
});

const baslik = "Atıktan Kaynağa · AKU";
const aciklama =
  "Deprem molozunu belediye ürünlerine, kampüs mutfağının artığını toprağı iyileştiren komposta dönüştüren, her adımı yapay zekayla yönetilen döngü.";

export const metadata: Metadata = {
  title: { default: baslik, template: "%s · AKU" },
  description: aciklama,
  openGraph: {
    title: baslik,
    description: aciklama,
    type: "website",
    locale: "tr_TR",
    siteName: "Atıktan Kaynağa",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} ${buyukYazi.variable} antialiased`}
    >
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
