'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Görünüme girince bir kez çalışan hafif hareketler: giriş, sayı sayacı, dolan çubuk.
 * SSR'da ve JS kapalıyken içerik görünür, sayılar son değerindedir; gizleme yalnızca tarayıcıda,
 * öğe ekranın altındayken yapılır. Cihazın az hareket ayarına bakmaz: demo her makinede aynı görünür.
 */


/** Öğe ekrana girince `fn` bir kez çalışır; dönen işlev gözlemciyi kapatır. */
function gorununce(el: Element, fn: () => void) {
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        fn();
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Yumuşak giriş: opacity ve küçük yukarı kayma, 500 ms. */
export function Gorunur({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // zaten ekranda: gizleme
    el.dataset.durum = 'bekle';
    return gorununce(el, () => {
      el.dataset.durum = 'gel';
    });
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-500 ease-out data-[durum=bekle]:translate-y-4 data-[durum=bekle]:opacity-0 data-[durum=bekle]:transition-none ${className}`}
    >
      {children}
    </div>
  );
}

const bicim = (n: number) => Math.round(n).toLocaleString('tr-TR');

/** Sayı sayacı: `bas` değerinden `son` değerine ≈1,2 sn sayar. Tam sayılar için. */
export function Sayac({ son, bas = 0, sure = 1200 }: { son: number; bas?: number; sure?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let emniyet = 0;
    el.textContent = bicim(bas);
    const iptal = gorununce(el, () => {
      const t0 = performance.now();
      // Kare gelmezse (arka plan sekmesi) sayı başlangıçta kalmasın.
      emniyet = window.setTimeout(() => {
        cancelAnimationFrame(raf);
        el.textContent = bicim(son);
      }, sure + 400);
      const kare = (t: number) => {
        const p = Math.min(1, (t - t0) / sure);
        el.textContent = bicim(bas + (son - bas) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(kare);
      };
      raf = requestAnimationFrame(kare);
    });
    return () => {
      iptal();
      cancelAnimationFrame(raf);
      window.clearTimeout(emniyet);
      el.textContent = bicim(son);
    };
  }, [son, bas, sure]);

  return (
    <span ref={ref} className="tabular-nums">
      {bicim(son)}
    </span>
  );
}

const DOLGU = {
  yesil: 'bg-aku-green',
  toprak: 'bg-aku-soil',
  moloz: 'bg-aku-rubble',
  murekkep: 'bg-aku-ink',
};

/** Etiketli oran çubuğu; görünüme girince soldan 0'dan dolar. */
export function DolanCubuk({
  ad,
  deger,
  oran,
  ton = 'yesil',
}: {
  ad?: string;
  deger?: string;
  oran: number;
  ton?: keyof typeof DOLGU;
}) {
  const iz = useRef<HTMLDivElement>(null);
  const dolgu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = iz.current;
    const d = dolgu.current;
    if (!el || !d) return;
    d.dataset.durum = 'bekle';
    return gorununce(el, () => {
      d.dataset.durum = 'gel';
    });
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      {(ad || deger) && (
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium">{ad}</span>
          <span className="font-mono text-sm font-semibold tabular-nums">{deger}</span>
        </div>
      )}
      <div ref={iz} aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-aku-ink/10">
        <div
          ref={dolgu}
          style={{ width: `${Math.min(100, Math.max(0, oran))}%` }}
          className={`h-full origin-left rounded-full transition-transform duration-1000 ease-out data-[durum=bekle]:scale-x-0 data-[durum=bekle]:transition-none ${DOLGU[ton]}`}
        />
      </div>
    </div>
  );
}
