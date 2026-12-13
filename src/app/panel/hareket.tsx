'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { yaz } from './bicim';
import { YuklemeAnimasyonu, type YuklemeAnimasyonTuru } from './YuklemeAnimasyonu';

/**
 * Panelin hareketleri. Yanıt gelince sayı sayar, adım yumuşakça açılır, beklerken çubuk ilerler.
 * Cihazın az hareket ayarına bakmaz: demo her makinede aynı görünür.
 */

/** Yeni beliren ya da `hidden`dan çıkan öğe için yumuşak giriş (CSS @starting-style). */
export const gelis =
  'transition-[opacity,translate] duration-500 ease-out starting:translate-y-3 starting:opacity-0';

/**
 * Öğe görünüme girince `fn` bir kez çalışır. Gözlemci hiç tetiklenmezse (sekme arka plandaysa)
 * `yedekMs` sonra `bitir` çağrılır; dönen işlev ikisini de kapatır.
 */
function gorununce(el: Element, fn: () => void, bitir: () => void, yedekMs = 1800) {
  const yedek = window.setTimeout(() => {
    io.disconnect();
    bitir();
  }, yedekMs);
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      window.clearTimeout(yedek);
      fn();
    },
    { threshold: 0.2 },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    window.clearTimeout(yedek);
  };
}

/**
 * Görünüme girince `bas`tan `son`a sayar; ondalıklı sayılar için de çalışır (ondalık kısmı sıfırsa yazılmaz).
 * Animasyon çalışmazsa (arka plan sekmesinde rAF durur) son değere atlar: ekranda başlangıç değeri kalmaz.
 */
export function Sayi({
  son,
  bas = 0,
  ondalik = 0,
  sure = 1200,
}: {
  son: number;
  bas?: number;
  ondalik?: number;
  sure?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let bitisYedegi = 0;
    const bitir = () => {
      cancelAnimationFrame(raf);
      el.textContent = yaz(son, ondalik);
    };
    el.textContent = yaz(bas, ondalik);
    const iptal = gorununce(
      el,
      () => {
        const t0 = performance.now();
        const kare = (t: number) => {
          const p = Math.min(1, Math.max(0, (t - t0) / sure));
          el.textContent = yaz(bas + (son - bas) * (1 - Math.pow(1 - p, 3)), ondalik);
          if (p < 1) raf = requestAnimationFrame(kare);
        };
        raf = requestAnimationFrame(kare);
        bitisYedegi = window.setTimeout(bitir, sure + 300);
      },
      bitir,
    );
    return () => {
      iptal();
      window.clearTimeout(bitisYedegi);
      bitir();
    };
  }, [son, bas, ondalik, sure]);

  return (
    <span ref={ref} className="tabular-nums">
      {yaz(son, ondalik)}
    </span>
  );
}

const DOLGU = {
  yesil: 'bg-aku-green',
  toprak: 'bg-aku-soil',
  moloz: 'bg-aku-rubble',
  murekkep: 'bg-aku-ink',
};

/** Etiketli oran çubuğu; görünüme girince 0'dan dolar, gözlemci tetiklenmezse dolu görünür. */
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
    const gel = () => {
      d.dataset.durum = 'gel';
    };
    return gorununce(el, gel, gel);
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

/** Sonuç: önce büyük sayı, altında kısa etiket. */
export function Olcu({
  children,
  birim,
  etiket,
  buyuk = false,
}: {
  children: ReactNode;
  birim?: string;
  etiket: ReactNode;
  buyuk?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p
        className={`font-mono leading-none font-semibold whitespace-nowrap tabular-nums ${
          buyuk ? 'text-5xl lg:text-6xl' : 'text-2xl md:text-3xl'
        }`}
      >
        {children}
        {birim && <span className="ml-1 font-sans text-base font-normal text-aku-ink/70">{birim}</span>}
      </p>
      <p className="text-sm text-aku-ink/70">{etiket}</p>
    </div>
  );
}

/** Yanıt beklenirken: geçen süre, adım animasyonu ve yavaşlayarak dolan çubuk. */
export function Bekleme({ animasyon }: { animasyon?: YuklemeAnimasyonTuru }) {
  const [gecenMs, setGecenMs] = useState(0);
  useEffect(() => {
    const basla = performance.now();
    const sayac = window.setInterval(() => setGecenMs(performance.now() - basla), 250);
    return () => window.clearInterval(sayac);
  }, []);
  const saniye = Math.floor(gecenMs / 1000);
  // Yanıt genelde 10–20 saniyede gelir; çubuk ve sahne o sürede çoğunu tamamlar, hiç bitmez.
  const oran = Math.min(94, 100 * (1 - Math.exp(-(gecenMs / 1000 + 0.8) / 8.5)));

  return (
    <div aria-busy className={`flex flex-col gap-3 ${gelis}`}>
      <p role="status" className="flex items-baseline justify-between gap-4 font-semibold text-aku-green-dark">
        Yapay zeka çalışıyor
        <span className="font-mono text-sm font-normal tabular-nums">{saniye} sn</span>
      </p>
      {animasyon && <YuklemeAnimasyonu tur={animasyon} oran={oran} />}
      <div aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-aku-ink/10">
        <div
          style={{ width: `${oran}%` }}
          className="h-full rounded-full bg-aku-green transition-[width] duration-300 ease-linear"
        />
      </div>
    </div>
  );
}
