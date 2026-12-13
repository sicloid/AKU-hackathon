import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Panel from './Panel';

export const metadata: Metadata = {
  title: 'Tarla paneli',
  description:
    'Bir tarlanın döngüsü: moloz ürüne döner, toprak ölçülür, kampüs yemekhanelerinin artığı kompost olur.',
};

export default function PanelSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-4 md:px-8 md:py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 font-medium text-aku-green-dark hover:text-aku-ink"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" />
            Ana sayfaya dön
          </Link>
        </header>
        <section className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-7xl">
              Bir tarla, tek döngü.
            </h1>
            <p className="max-w-2xl text-lg text-pretty text-aku-ink/80">
              Moloz ürüne döner, toprak ölçülür, kampüs yemekhanelerinin artığı kompost olur ve
              toprak yeniden ölçülür.
            </p>
          </div>
          <Panel />
        </section>
      </div>
    </main>
  );
}
