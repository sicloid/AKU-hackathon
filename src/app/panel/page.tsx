import type { Metadata } from 'next';
import { UstCubuk } from '@/components/UstCubuk';
import Panel from './Panel';

export const metadata: Metadata = {
  title: 'Tarla paneli',
  description:
    'Bir tarlanın döngüsü: moloz ürüne döner, toprak ölçülür, kampüs yemekhanelerinin artığı kompost olur.',
};

export default function PanelSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <UstCubuk sayfa="panel" />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-10 md:px-8">
        <div className="flex flex-col gap-4 pt-12 md:pt-20">
          <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-7xl">
            Bir tarla, tek döngü.
          </h1>
          <p className="max-w-2xl text-lg text-pretty text-aku-ink/80">
            İki atık aynı tarlada buluşur: moloz belediyeye ürün, kampüs yemekhanesi artığı
            toprağa kompost olur.
          </p>
        </div>
        <Panel />
      </div>
    </main>
  );
}
