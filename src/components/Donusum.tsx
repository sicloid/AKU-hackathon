'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface DonusumManifest {
  kareSayisi: number;
  masaustu: { genislik: number; yukseklik: number };
  mobil: { genislik: number; yukseklik: number };
}

interface DonusumProps {
  /** `npm run kareler` çıktısı; yoksa sahne düz zeminle çalışır. */
  manifest: DonusumManifest | null;
  /** Scroll boyunca sırayla görünen bölümler. İlki açılıştır. */
  asamalar: ReactNode[];
  /** Aşamaların başladığı scroll oranları (0–1), ilk aşama hariç. Klipteki anlara göre ayarlanır. */
  esikler: number[];
}

const kareYolu = (varyant: string, k: number) =>
  `/film/${varyant}/${String(k + 1).padStart(4, '0')}.webp`;

/**
 * Sayfaya yapışık tam ekran sahne: scroll ilerledikçe klibin kareleri ileri-geri oynar
 * ve aşama metinleri sırayla değişir. Sayfadaki tek hareketli an budur.
 */
export function Donusum({ manifest, asamalar, esikler }: DonusumProps) {
  const iz = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [asama, setAsama] = useState(0);
  const adet = asamalar.length;

  useEffect(() => {
    const izEl = iz.current;
    const c = tuval.current;
    const ctx = c?.getContext('2d');
    if (!izEl || !c || !ctx) return;

    const n = manifest?.kareSayisi ?? 0;
    const varyant = window.matchMedia('(max-width: 767px)').matches ? 'mobil' : 'masaustu';
    const yumusak = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kareler: (HTMLImageElement | undefined)[] = [];
    let hedef = 0;
    let konum = 0;
    let sonKare = -1;
    let bekleyen = 0;

    const enYakin = (k: number) => {
      for (let d = 0; d < n; d++) {
        if (kareler[k - d]) return kareler[k - d];
        if (kareler[k + d]) return kareler[k + d];
      }
      return undefined;
    };

    const ciz = (zorla = false) => {
      if (n === 0) return;
      const k = Math.round(konum * (n - 1));
      const img = enYakin(k);
      if (!img || (!zorla && k === sonKare && kareler[k])) return;
      sonKare = kareler[k] ? k : -1;
      // object-fit: cover
      const olcek = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * olcek;
      const h = img.naturalHeight * olcek;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };

    const adim = () => {
      bekleyen = 0;
      const fark = hedef - konum;
      konum = yumusak && Math.abs(fark) > 0.0005 ? konum + fark * 0.14 : hedef;
      ciz();
      if (konum !== hedef) bekleyen = requestAnimationFrame(adim);
    };
    const iste = () => {
      if (!bekleyen) bekleyen = requestAnimationFrame(adim);
    };

    const scroll = () => {
      const r = izEl.getBoundingClientRect();
      const mesafe = r.height - window.innerHeight;
      hedef = mesafe > 0 ? Math.min(1, Math.max(0, -r.top / mesafe)) : 0;
      setAsama(Math.min(adet - 1, esikler.filter((e) => hedef >= e).length));
      iste();
    };

    const boyutla = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      ciz(true);
    };

    const yuklemeler: HTMLImageElement[] = [];
    for (let k = 0; k < n; k++) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        kareler[k] = img;
        ciz(true);
      };
      img.src = kareYolu(varyant, k);
      yuklemeler.push(img);
    }

    const gozlemci = new ResizeObserver(boyutla);
    gozlemci.observe(c);
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();

    return () => {
      window.removeEventListener('scroll', scroll);
      gozlemci.disconnect();
      cancelAnimationFrame(bekleyen);
      for (const img of yuklemeler) {
        img.onload = null;
        img.src = '';
      }
    };
  }, [manifest, adet, esikler]);

  return (
    <section ref={iz} data-asama={asama} className="group relative h-[520svh] bg-aku-ink">
      <div className="sticky top-0 h-svh overflow-hidden bg-aku-ink text-white transition-colors duration-700 group-data-[asama=1]:bg-aku-rubble group-data-[asama=2]:bg-aku-soil group-data-[asama=3]:bg-aku-green-dark">
        <canvas ref={tuval} aria-hidden className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-linear-to-t from-aku-ink/90 via-aku-ink/25 to-aku-ink/40" />
        {asamalar.map((icerik, i) => (
          <div
            key={i}
            aria-hidden={asama !== i}
            className={`absolute inset-x-0 bottom-0 px-6 pb-16 transition-opacity duration-500 md:px-12 md:pb-20 ${
              asama === i ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            {icerik}
          </div>
        ))}
        <ol aria-hidden className="absolute inset-x-6 bottom-6 flex gap-2 md:inset-x-12 md:bottom-8">
          {asamalar.map((_, i) => (
            <li
              key={i}
              className={`h-0.5 flex-1 transition-colors duration-500 ${i <= asama ? 'bg-white' : 'bg-white/25'}`}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
