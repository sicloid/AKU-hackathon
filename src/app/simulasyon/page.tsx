import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import TarlaKamerasi from './TarlaKamerasi';

export const metadata: Metadata = {
  title: 'Kompost simülasyonu',
  description:
    'Kampüs yemekhanelerinin artığından yapılan kompostu ve sulamayı değiştir; toprağın nasıl iyileştiğini izle.',
};

export default function SimulasyonSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-col gap-3 md:gap-4">
          <Link
            href="/panel"
            className="flex min-h-11 items-center gap-2 self-start text-sm font-medium text-aku-green hover:text-aku-green-dark"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Panele dön
          </Link>
          <Logo />
          <h1 className="font-display text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl md:text-7xl">
            Kompost toprağı nasıl değiştirir.
          </h1>
          <p className="max-w-2xl text-aku-ink/70 md:text-lg">
            Kampüs yemekhanelerinin artığından yapılan kompostu ve sulamayı değiştir; toprağın nasıl iyileştiğini izle.
          </p>
        </header>
        <TarlaKamerasi />
      </div>
    </main>
  );
}
