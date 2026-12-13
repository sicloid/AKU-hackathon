'use client';

import { useEffect, useRef } from 'react';

export type YuklemeAnimasyonTuru = 'moloz' | 'toprak' | 'kompost' | 'tarla';

const aralik = (bas: number, son: number, adim = 1) => {
  const liste: number[] = [];
  for (let k = bas; k < son; k += adim) liste.push(k);
  return [...liste, son];
};

/**
 * Her tür, ana sayfa filminin bir kesitini oynatır (0 tabanlı kare indeksleri).
 * Moloz: 0–28 neredeyse sabit, bu yüzden yalnızca 0 ve 29 arasında uzun bir çapraz geçiş.
 */
const KESITLER: Record<YuklemeAnimasyonTuru, { kareler: number[]; tarama: boolean }> = {
  moloz: { kareler: [0, 29], tarama: true },
  toprak: { kareler: [29], tarama: true },
  kompost: { kareler: aralik(30, 53), tarama: false },
  tarla: { kareler: aralik(54, 130, 3), tarama: false },
};

/** `oran` bu değere ulaşınca kesit biter (Bekleme en fazla 94 verir). */
const ORAN_SONU = 94;
/** Konumun basamaklı `oran`a yaklaşma süresi (ms). */
const YAKLASMA = 450;
/** Kesit boyunca yakınlaşma: ölçek 1 → 1 + YAKINLASMA. */
const YAKINLASMA = 0.06;
/** Tarama çizgisinin bir gidiş-dönüş süresi (ms). */
const TARAMA_TURU = 2400;
/** Bu süreden uzun kare aralığı zamana eklenmez (ms). */
const AZAMI_ADIM = 100;

const kareYolu = (varyant: string, k: number) =>
  `/film/${varyant}/${String(k + 1).padStart(4, '0')}.webp`;

/**
 * Yapay zeka yanıtı beklenirken ana sayfa filminin ilgili kesitini oynatır. Film konumu bekleme
 * ilerlemesini (`oran`) yumuşakça izler; kareler arası karıştırma ve hafif yakınlaşma ile akar.
 * Görüntüyü ya da ölçümü okuyan adımlarda (moloz, toprak) üstünde ince bir tarama çizgisi gidip gelir.
 */
export function YuklemeAnimasyonu({
  tur,
  oran,
}: {
  tur: YuklemeAnimasyonTuru;
  /** 0–100 arası yükleme ilerlemesi */
  oran: number;
}) {
  const tuval = useRef<HTMLCanvasElement>(null);
  const oranRef = useRef(oran);

  useEffect(() => {
    oranRef.current = oran;
  }, [oran]);

  useEffect(() => {
    const c = tuval.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;

    const { kareler: indeksler, tarama } = KESITLER[tur];
    const n = indeksler.length;
    const varyant = window.matchMedia('(max-width: 767px)').matches ? 'mobil' : 'masaustu';
    const kareler: (HTMLImageElement | undefined)[] = [];
    const hedef = () => Math.min(1, Math.max(0, oranRef.current / ORAN_SONU));

    // Kesit hep baştan açılır, sonra `oran`a yetişir.
    let konum = 0;
    let onceki = 0;
    let gecen = 0;
    let raf = 0;

    const enYakin = (k: number) => {
      for (let d = 0; d < n; d++) {
        if (kareler[k - d]) return kareler[k - d];
        if (kareler[k + d]) return kareler[k + d];
      }
      return undefined;
    };

    // object-fit: cover, ortadan yakınlaşarak.
    const kapla = (img: HTMLImageElement, alfa: number, yakinlik: number) => {
      const olcek = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight) * yakinlik;
      const w = img.naturalWidth * olcek;
      const h = img.naturalHeight * olcek;
      ctx.globalAlpha = alfa;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };

    const ciz = () => {
      ctx.globalAlpha = 1;
      const x = konum * (n - 1);
      const k = Math.floor(x);
      const alt = enYakin(k);
      // İlk kare gelene kadar kabın koyu zemini görünür.
      if (!alt) {
        ctx.clearRect(0, 0, c.width, c.height);
        return;
      }
      const yakinlik = 1 + YAKINLASMA * konum;
      kapla(alt, 1, yakinlik);
      const ust = kareler[k + 1];
      if (ust && x - k > 0.004) kapla(ust, x - k, yakinlik);

      if (tarama) {
        const y = (0.5 - 0.5 * Math.cos((2 * Math.PI * gecen) / TARAMA_TURU)) * c.height;
        const kalinlik = Math.max(1, Math.round(c.height / 220));
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = 'rgb(246, 241, 231)'; // aku-sand
        ctx.fillRect(0, y - kalinlik / 2, c.width, kalinlik);
      }
      ctx.globalAlpha = 1;
    };

    const dongu = (t: number) => {
      const fark = onceki ? t - onceki : 0;
      onceki = t;
      const dt = fark > AZAMI_ADIM ? 0 : fark;
      gecen += dt;
      konum += (hedef() - konum) * (1 - Math.exp(-dt / YAKLASMA));
      ciz();
      raf = requestAnimationFrame(dongu);
    };

    const boyutla = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      ciz();
    };

    const yuklemeler = indeksler.map((kare, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        kareler[i] = img;
      };
      img.src = kareYolu(varyant, kare);
      return img;
    });

    const gozlemci = new ResizeObserver(boyutla);
    gozlemci.observe(c);
    raf = requestAnimationFrame(dongu);

    return () => {
      cancelAnimationFrame(raf);
      gozlemci.disconnect();
      for (const img of yuklemeler) {
        img.onload = null;
        img.src = '';
      }
    };
  }, [tur]);

  return (
    <div
      aria-hidden
      className="relative aspect-video w-full overflow-hidden rounded-2xl bg-aku-ink md:aspect-21/9"
    >
      <canvas ref={tuval} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-aku-ink/40 to-transparent" />
    </div>
  );
}
