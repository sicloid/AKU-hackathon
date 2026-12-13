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
      <div className="flex max-w-6xl flex-col gap-4 px-6 pb-8 md:gap-8 md:px-12 md:pb-12">
        <h1 className="pt-12 font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase md:pt-14 md:text-6xl xl:pt-20">
          Kampüs artığı toprağı onarır.
        </h1>
        <TarlaKamerasi />
      </div>
    </main>
  );
}
