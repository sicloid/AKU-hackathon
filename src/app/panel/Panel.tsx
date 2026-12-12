'use client';

import { useSyncExternalStore } from 'react';
import { Mountain, Recycle, Sprout, type LucideIcon } from 'lucide-react';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import ToprakSekmesi from './ToprakSekmesi';
import { TarlaSaglayici } from './tarla';

type Sekme = 'moloz' | 'toprak' | 'kompost';

const SEKMELER: { ad: Sekme; etiket: string; Ikon: LucideIcon }[] = [
  { ad: 'moloz', etiket: 'Moloz Analizi', Ikon: Mountain },
  { ad: 'toprak', etiket: 'Toprak Sağlığı', Ikon: Sprout },
  { ad: 'kompost', etiket: 'Kompost Planlayıcı', Ikon: Recycle },
];

function hashDinle(degisti: () => void) {
  window.addEventListener('hashchange', degisti);
  return () => window.removeEventListener('hashchange', degisti);
}

/** Aktif sekme adres çubuğundaki #moloz / #toprak / #kompost değerinden okunur. */
function useAktifSekme(): Sekme {
  const hash = useSyncExternalStore(
    hashDinle,
    () => window.location.hash.slice(1),
    () => '',
  );
  return SEKMELER.find((s) => s.ad === hash)?.ad ?? 'moloz';
}

export default function Panel() {
  const aktif = useAktifSekme();

  return (
    <TarlaSaglayici>
      <div className="flex flex-col gap-6">
        <nav aria-label="Yapay zeka özellikleri" className="flex gap-2 overflow-x-auto">
          {SEKMELER.map(({ ad, etiket, Ikon }) => (
            <a
              key={ad}
              href={`#${ad}`}
              aria-current={aktif === ad ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors md:text-base ${
                aktif === ad
                  ? 'border-aku-green bg-aku-green text-white shadow-sm'
                  : 'border-aku-ink/15 bg-white hover:border-aku-green'
              }`}
            >
              <Ikon className="h-4 w-4" />
              {etiket}
            </a>
          ))}
        </nav>
        {/* Sekmeler bellekte kalır: sekme değişince form ve sonuçlar kaybolmaz. */}
        {SEKMELER.map(({ ad, etiket }) => (
          <section key={ad} aria-label={etiket} hidden={aktif !== ad}>
            {ad === 'moloz' && <MolozSekmesi />}
            {ad === 'toprak' && <ToprakSekmesi />}
            {ad === 'kompost' && <KompostSekmesi />}
          </section>
        ))}
      </div>
    </TarlaSaglayici>
  );
}
