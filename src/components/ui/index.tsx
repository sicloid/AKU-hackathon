import type { ReactNode } from 'react';

/**
 * Durum tonları. Kırmızı (domates) yalnızca ana eylem düğmesinindir; durum göstermek için kullanılmaz.
 * En ağır seviye mürekkeple gösterilir. `domates` eski çağrılar bozulmasın diye duruyor ve mürekkep gibi görünür.
 */
type Ton = 'yesil' | 'toprak' | 'murekkep' | 'moloz' | 'domates';

const DOLGU: Record<Ton, string> = {
  yesil: 'fill-aku-green',
  toprak: 'fill-aku-soil',
  murekkep: 'fill-aku-ink',
  moloz: 'fill-aku-rubble',
  domates: 'fill-aku-ink',
};

const ROZET: Record<Ton, string> = {
  yesil: 'border-aku-green/50 text-aku-green-dark',
  toprak: 'border-aku-soil/40 text-aku-soil',
  murekkep: 'border-aku-ink/60 text-aku-ink',
  moloz: 'border-aku-rubble text-aku-ink/70',
  domates: 'border-aku-ink/60 text-aku-ink',
};

const SAYI_RENGI: Record<Ton, string> = {
  yesil: 'text-aku-green',
  toprak: 'text-aku-soil',
  murekkep: 'text-aku-ink',
  moloz: 'text-aku-ink/70',
  domates: 'text-aku-ink',
};

/** Seviye → renk tonu: düşük yeşil, orta toprak, yüksek mürekkep. */
export function seviyeTonu(seviye: 'dusuk' | 'orta' | 'yuksek'): Ton {
  return seviye === 'dusuk' ? 'yesil' : seviye === 'orta' ? 'toprak' : 'murekkep';
}

/** Skor → renk tonu: 70 ve üstü yeşil, 40–69 toprak, altı mürekkep. */
export function skorTonu(skor: number): Ton {
  return skor >= 70 ? 'yesil' : skor >= 40 ? 'toprak' : 'murekkep';
}

/**
 * İçerik grubu. Kutu değil: kenarlık, zemin ve gölge yok. Adımın beyaz yaprağını Panel çizer;
 * bunun içinde gruplar boşlukla ayrılır.
 */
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
    <div aria-busy={mesgul} className={`min-w-0 ${className}`}>
      {children}
    </div>
  );
}

/** Bir grubun adı (ör. "Riskler"). Düz cümle harfi; büyük harf, aralık ve eşaralıklı yazı yok. */
export function Etiket({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold text-aku-ink">{children}</p>;
}

/** Durum rozeti: tek biçim, renk yalnızca seviyeyi söyler; metin her zaman seviyeyi de yazar. */
export function Rozet({ ton, children }: { ton: Ton; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-medium ${ROZET[ton]}`}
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
      className="h-1.5 w-full overflow-hidden rounded-full"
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

/**
 * Ölçülen bir değer: neyi ölçtüğü, sayı ve birimi.
 * Varsayılan boyut ölçülüdür; `ana` yalnızca ekrandaki tek ana ölçüt (toprak sağlık skoru) için verilir.
 */
export function BuyukSayi({
  deger,
  birim,
  etiket,
  ton,
  ana = false,
}: {
  deger: string;
  birim?: string;
  etiket: string;
  ton?: Ton;
  /** Ekranın tek ana ölçütü: daha büyük yazılır. */
  ana?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm text-aku-ink/70">{etiket}</p>
      <p
        className={`font-mono leading-none font-semibold tabular-nums ${
          ana ? 'text-5xl md:text-6xl' : 'text-3xl'
        } ${ton ? SAYI_RENGI[ton] : ''}`}
      >
        {deger}
        {birim && <span className="ml-1.5 text-base font-normal text-aku-ink/60">{birim}</span>}
      </p>
    </div>
  );
}

export const sayi = (n: number, ondalik = 0) =>
  n.toLocaleString('tr-TR', { minimumFractionDigits: ondalik, maximumFractionDigits: ondalik });
