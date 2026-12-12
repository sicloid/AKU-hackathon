import type { ReactNode } from 'react';

type Ton = 'yesil' | 'toprak' | 'domates' | 'moloz';

const DOLGU: Record<Ton, string> = {
  yesil: 'fill-aku-green',
  toprak: 'fill-aku-soil',
  domates: 'fill-aku-tomato',
  moloz: 'fill-aku-rubble',
};

const ROZET: Record<Ton, string> = {
  yesil: 'bg-aku-green text-white',
  toprak: 'bg-aku-soil text-white',
  domates: 'bg-aku-tomato text-white',
  moloz: 'bg-aku-rubble text-white',
};

/** Seviye → renk tonu: düşük risk yeşil, yüksek risk domates. */
export function seviyeTonu(seviye: 'dusuk' | 'orta' | 'yuksek'): Ton {
  return seviye === 'dusuk' ? 'yesil' : seviye === 'orta' ? 'toprak' : 'domates';
}

/** Skor → renk tonu: yüksek skor yeşil. */
export function skorTonu(skor: number): Ton {
  return skor >= 70 ? 'yesil' : skor >= 40 ? 'toprak' : 'domates';
}

export function Kart({
  children,
  className = '',
  mesgul,
}: {
  children: ReactNode;
  className?: string;
  mesgul?: boolean;
}) {
  return (
    <div
      aria-busy={mesgul}
      className={`rounded-2xl border border-aku-ink/10 bg-white p-5 shadow-sm md:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function Etiket({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-xs tracking-widest text-aku-ink/60 uppercase">{children}</p>
  );
}

export function Rozet({ ton, children }: { ton: Ton; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-medium ${ROZET[ton]}`}
    >
      {children}
    </span>
  );
}

/** Yatay oran çubuğu (0–100). Genişlik SVG özniteliğiyle verilir; satır içi stil yok. */
export function Cubuk({ oran, ton = 'yesil' }: { oran: number; ton?: Ton }) {
  const deger = Math.min(100, Math.max(0, oran));
  return (
    <svg
      viewBox="0 0 100 4"
      preserveAspectRatio="none"
      role="img"
      aria-label={`%${Math.round(deger)}`}
      className="h-2 w-full overflow-hidden rounded-full"
    >
      <rect width="100" height="4" className="fill-aku-ink/10" />
      <rect width={deger} height="4" className={DOLGU[ton]} />
    </svg>
  );
}

/** Etiketli oran satırı: ad, değer, çubuk ve isteğe bağlı alt not. */
export function OranSatiri({
  ad,
  deger,
  oran,
  ton,
  alt,
}: {
  ad: string;
  deger: string;
  oran: number;
  ton?: Ton;
  alt?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{ad}</span>
        <span className="font-mono text-sm font-semibold tabular-nums">{deger}</span>
      </div>
      <Cubuk oran={oran} ton={ton} />
      {alt && <div className="text-xs text-aku-ink/70">{alt}</div>}
    </div>
  );
}

const SAYI_RENGI: Record<Ton, string> = {
  yesil: 'text-aku-green',
  toprak: 'text-aku-soil',
  domates: 'text-aku-tomato',
  moloz: 'text-aku-rubble',
};

/** Büyük sayı: skor ve ana metrikler için. */
export function BuyukSayi({
  deger,
  birim,
  etiket,
  ton,
}: {
  deger: string;
  birim?: string;
  etiket: string;
  ton?: Ton;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Etiket>{etiket}</Etiket>
      <p
        className={`font-mono text-4xl font-semibold tabular-nums md:text-5xl ${ton ? SAYI_RENGI[ton] : ''}`}
      >
        {deger}
        {birim && <span className="ml-1 text-base font-normal text-aku-ink/60">{birim}</span>}
      </p>
    </div>
  );
}

export const sayi = (n: number, ondalik = 0) =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
