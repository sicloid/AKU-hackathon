import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Panel from './Panel';

export const metadata: Metadata = {
  title: 'Yapay Zeka Paneli',
  description:
    'Moloz fotoğrafını analiz et, toprak sağlığını ölç, yemekhane atığından kompost planı çıkar.',
};

export default function PanelSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-col gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 self-start text-sm font-medium text-aku-green hover:text-aku-green-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana sayfaya dön
          </Link>
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs tracking-widest text-aku-soil uppercase">
              AKU · Atıktan Kaynağa
            </p>
            <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Yapay zeka her adımda
            </h1>
            <p className="max-w-2xl text-aku-ink/70 md:text-lg">
              Molozu tanır, toprağı ölçer, kompostu planlar. Üç araç da canlı yapay zeka
              yanıtıyla çalışır.
            </p>
          </div>
        </header>
        <Panel />
      </div>
    </main>
  );
}
