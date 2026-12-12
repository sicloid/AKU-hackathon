'use client';

import { useState } from 'react';
import { Mountain, Recycle, Sprout, type LucideIcon } from 'lucide-react';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import ToprakSekmesi from './ToprakSekmesi';

type Sekme = 'moloz' | 'toprak' | 'kompost';

const SEKMELER: { ad: Sekme; etiket: string; Ikon: LucideIcon }[] = [
  { ad: 'moloz', etiket: 'Moloz Analizi', Ikon: Mountain },
  { ad: 'toprak', etiket: 'Toprak Sağlığı', Ikon: Sprout },
  { ad: 'kompost', etiket: 'Kompost Planlayıcı', Ikon: Recycle },
];

export default function Panel() {
  const [aktif, setAktif] = useState<Sekme>('moloz');

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Yapay zeka özellikleri" className="flex gap-2 overflow-x-auto">
        {SEKMELER.map(({ ad, etiket, Ikon }) => (
          <button
            key={ad}
            type="button"
            role="tab"
            id={`sekme-${ad}`}
            aria-selected={aktif === ad}
            aria-controls={`panel-${ad}`}
            onClick={() => setAktif(ad)}
            className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors md:text-base ${
              aktif === ad
                ? 'border-aku-green bg-aku-green text-white shadow-sm'
                : 'border-aku-ink/15 bg-white hover:border-aku-green'
            }`}
          >
            <Ikon className="h-4 w-4" />
            {etiket}
          </button>
        ))}
      </div>
      {/* Sekmeler bellekte kalır: sekme değişince form ve sonuçlar kaybolmaz. */}
      {SEKMELER.map(({ ad }) => (
        <div
          key={ad}
          role="tabpanel"
          id={`panel-${ad}`}
          aria-labelledby={`sekme-${ad}`}
          hidden={aktif !== ad}
        >
          {ad === 'moloz' && <MolozSekmesi />}
          {ad === 'toprak' && <ToprakSekmesi />}
          {ad === 'kompost' && <KompostSekmesi />}
        </div>
      ))}
    </div>
  );
}
