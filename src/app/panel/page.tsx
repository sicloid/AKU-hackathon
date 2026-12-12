import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Panel from './Panel';

export const metadata: Metadata = {
  title: 'Yapay Zeka Paneli',
  description:
    'Bir tarlanın döngüsü: moloz kalkar, toprak ölçülür, kompost planlanır, tarla ekime hazırlanır.',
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
            <Logo />
            <h1 className="mt-4 font-display text-5xl leading-none font-extrabold tracking-tight uppercase md:text-7xl">
              Bir tarla, tek döngü
            </h1>
            <p className="max-w-2xl text-aku-ink/70 md:text-lg">
              Moloz kalkar, toprak ölçülür, toprağın istediği kompost planlanır, tarla ekime
              açılır. Tanıma, skor ve dozu yapay zeka verir; ton, gün ve haftayı kod hesaplar.
            </p>
          </div>
        </header>
        <Panel />
      </div>
    </main>
  );
}
