import Link from 'next/link';
import { Logo } from '@/components/Logo';

const SAYFALAR = [
  { id: 'panel', ad: 'Panel', yol: '/panel' },
  { id: 'simulasyon', ad: 'Simülasyon', yol: '/simulasyon' },
] as const;

/**
 * Ortak üst çubuk: solda logo (ana sayfaya), sağda Panel ve Simülasyon.
 * `koyu`: açılış filminin üstüne biner, yazı beyaz. `acik`: normal akışta, yazı mürekkep rengi.
 */
export function UstCubuk({
  sayfa,
  zemin = 'acik',
}: {
  sayfa: 'ana' | 'panel' | 'simulasyon';
  zemin?: 'acik' | 'koyu';
}) {
  const koyu = zemin === 'koyu';
  const odak = koyu ? 'focus-visible:outline-white' : '';
  return (
    <header
      className={`flex items-center justify-between gap-2 px-6 py-5 md:px-12 ${
        koyu ? 'absolute inset-x-0 top-0 z-10 text-white' : 'text-aku-ink'
      }`}
    >
      <Link href="/" aria-label="AKU ana sayfa" className={`inline-flex min-h-11 items-center ${odak}`}>
        <span className="sm:hidden">
          <Logo />
        </span>
        <span className="hidden sm:inline">
          <Logo tamAd />
        </span>
      </Link>
      <nav aria-label="Sayfalar" className="flex items-center sm:gap-4">
        {SAYFALAR.map((s) => (
          <Link
            key={s.id}
            href={s.yol}
            aria-current={s.id === sayfa ? 'page' : undefined}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center px-3 underline-offset-4 hover:underline hover:decoration-2 ${odak} ${
              s.id === sayfa ? 'font-semibold underline' : 'font-medium opacity-80 hover:opacity-100'
            }`}
          >
            {s.ad}
          </Link>
        ))}
      </nav>
    </header>
  );
}
