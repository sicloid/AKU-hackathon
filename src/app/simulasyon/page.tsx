import type { Metadata } from 'next';
import { UstCubuk } from '@/components/UstCubuk';
import TarlaKamerasi from './TarlaKamerasi';

export const metadata: Metadata = {
  title: 'Kompost simülasyonu',
  description: 'Kampüs yemekhanelerinin artığı, molozun bozduğu toprağı böyle onarır.',
};

export default function SimulasyonSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <UstCubuk sayfa="simulasyon" />
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-8 md:gap-8 md:px-8 md:pb-12">
        <header className="flex flex-col gap-3 pt-12 md:pt-20">
          <h1 className="font-display text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl md:text-6xl">
            Kompost toprağı nasıl değiştirir.
          </h1>
          <p className="max-w-2xl text-aku-ink/70 md:text-lg">
            Kampüs yemekhanelerinin artığı, molozun bozduğu toprağı böyle onarır.
          </p>
        </header>
        <TarlaKamerasi />
      </div>
    </main>
  );
}
