import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/Logo';
import TarlaKamerasi from './TarlaKamerasi';

export const metadata: Metadata = {
  title: 'Tarla Kamerası Simülasyonu',
  description:
    'Yemekhane atığından yapılan komposttan toprağın nasıl etkilendiğini, tarlaya konmuş bir kamera gibi izle.',
};

export default function SimulasyonSayfasi() {
  return (
    <main className="min-h-svh bg-aku-sand text-aku-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 md:px-8 md:py-10">
        <header className="flex flex-col gap-4">
          <Link
            href="/panel"
            className="flex items-center gap-2 self-start text-sm font-medium text-aku-green hover:text-aku-green-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Panele dön
          </Link>
          <Logo />
          <h1 className="font-display text-5xl leading-none font-extrabold tracking-tight uppercase md:text-7xl">
            Tarlayı canlı izle
          </h1>
          <p className="max-w-2xl text-aku-ink/70 md:text-lg">
            Yemekhane atığından yapılan kompostu azalt ya da artır. Toprağın nemi, sağlığı ve
            görüntüsü birkaç saniye içinde nasıl değişiyor, kamerada gör.
          </p>
        </header>
        <TarlaKamerasi />
      </div>
    </main>
  );
}
