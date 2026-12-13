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
  /** Filmin başında görünen içerik: başlık, kısa metin ve eylem. Sahne biraz kaydırılınca kaybolur. */
  children: ReactNode;
  /** Film ilerledikçe sırayla değişen kısa cümleler. */
  asamalar: string[];
  /** Aşamaların başladığı film oranları (0–1), ilk aşama hariç. Klipteki anlara göre ayarlanır. */
  esikler: number[];
}

/**
 * Zaman haritası: [zaman (ms), film oranı (0–1)]. Film başta yavaş, sonda hızlı akar ki her alt yazı
 * en az ≈2 sn okunsun. Ara düğümler alt yazı eşikleriyle (page.tsx) aynı; arası yumuşak eğriyle
 * (monoton kübik) geçilir, parça sınırında hız sıçramaz. Son satırın zamanı oynatma süresidir.
 */
const ZAMAN_HARITASI: [number, number][] = [
  [0, 0],
  [1800, 0.08],
  [4000, 0.195],
  [6400, 0.36],
  [10000, 1],
];
/** Son karede (olgun tarla) bekleme süresi (ms). */
const SON_BEKLEME = 1200;
/** Son kareden ilk kareye çapraz geçiş süresi (ms). */
const GECIS = 800;
/** Kaydırma itmesinin yumuşatma süresi (ms); küçüldükçe itme daha sert. */
const ITME_YUMUSATMA = 140;
/** Sabit alanın bu oranı kaydırılınca açılış içeriği solar. */
const ACILIS_ESIGI = 0.12;
/** Bu süreden uzun kare aralığı (sekme dönüşü, takılma) zamana eklenmez (ms). */
const AZAMI_ADIM = 100;

/** Filmin baştan sona oynama süresi (ms). */
const OYNATMA = ZAMAN_HARITASI[ZAMAN_HARITASI.length - 1][0];
const DONGU = OYNATMA + SON_BEKLEME + GECIS;

// Düğümlerdeki eğimler (Fritsch–Butland): eğri düğümlerden geçer ve hiç geri gitmez.
const egimler = (() => {
  const h = ZAMAN_HARITASI.slice(1).map(([t], i) => t - ZAMAN_HARITASI[i][0]);
  const d = ZAMAN_HARITASI.slice(1).map(([, y], i) => (y - ZAMAN_HARITASI[i][1]) / h[i]);
  return ZAMAN_HARITASI.map((_, i) => {
    if (i === 0) return d[0];
    if (i === d.length) return d[i - 1];
    const [h0, h1, d0, d1] = [h[i - 1], h[i], d[i - 1], d[i]];
    if (d0 * d1 <= 0) return 0;
    return (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
  });
})();

/** Oynatma zamanından (ms) film oranına (0–1). */
const filmKonumu = (t: number) => {
  let i = 0;
  while (i < ZAMAN_HARITASI.length - 2 && t > ZAMAN_HARITASI[i + 1][0]) i++;
  const [t0, y0] = ZAMAN_HARITASI[i];
  const [t1, y1] = ZAMAN_HARITASI[i + 1];
  const h = t1 - t0;
  const s = Math.min(1, Math.max(0, (t - t0) / h));
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * y0 +
    (s3 - 2 * s2 + s) * h * egimler[i] +
    (-2 * s3 + 3 * s2) * y1 +
    (s3 - s2) * h * egimler[i + 1]
  );
};

const kareYolu = (varyant: string, k: number) =>
  `/film/${varyant}/${String(k + 1).padStart(4, '0')}.webp`;

const yumusak = (x: number) => x * x * (3 - 2 * x);

/**
 * Açılış sahnesi: sayfaya yapışık tam ekran film. Film zamana bağlı, kendi hızında sürekli akar ve
 * döngüye girer; son karede kısa bekler, ilk kareye çapraz geçişle döner. Sahne yapışıkken kaydırma
 * filmi ileri iter, yukarı kaydırma geri sarar; sayfa hiçbir zaman programla kaydırılmaz.
 * Film içeriğin kendisidir: cihazda az hareket ayarı açık olsa da akar.
 */
export function Donusum({ manifest, children, asamalar, esikler }: DonusumProps) {
  const iz = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const cizgi = useRef<HTMLCanvasElement>(null);
  const [asama, setAsama] = useState(0);
  const [acilis, setAcilis] = useState(true);
  const adet = asamalar.length;

  useEffect(() => {
    const izEl = iz.current;
    const c = tuval.current;
    const cc = cizgi.current;
    const ctx = c?.getContext('2d');
    const cctx = cc?.getContext('2d');
    if (!izEl || !c || !ctx || !cc || !cctx) return;

    const n = manifest?.kareSayisi ?? 0;
    const varyant = window.matchMedia('(max-width: 767px)').matches ? 'mobil' : 'masaustu';
    const kareler: (HTMLImageElement | undefined)[] = [];
    const sinirlar = [0, ...esikler, 1];

    /** Döngü içindeki an (ms, 0–DONGU). */
    let faz = 0;
    /** Kaydırmadan gelen, henüz uygulanmamış itme (ms). */
    let itme = 0;
    let oncekiOran = 0;
    let sonAsama = 0;
    let sonAcilis = true;
    let sonCizim = '';
    let kare = 0;
    let onceki = 0;
    let tekKare = 0;
    let gorunur = true;

    // ── Çizim ──
    const enYakin = (k: number) => {
      for (let d = 0; d < n; d++) {
        if (kareler[k - d]) return kareler[k - d];
        if (kareler[k + d]) return kareler[k + d];
      }
      return undefined;
    };

    // object-fit: cover
    const kapla = (img: HTMLImageElement, alfa: number) => {
      const olcek = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * olcek;
      const h = img.naturalHeight * olcek;
      ctx.globalAlpha = alfa;
      ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    };

    // Alttaki kare tam, üstteki kare `alfa` ile bindirilir: kareler arası karıştırma.
    const ciz = (alt: number, ust: number, alfa: number, zorla: boolean) => {
      if (n === 0) return;
      const a = enYakin(alt);
      if (!a) return;
      const u = alfa > 0.004 ? kareler[ust] : undefined;
      const anahtar = `${alt}:${u ? ust : -1}:${Math.round(alfa * 200)}`;
      if (!zorla && anahtar === sonCizim) return;
      sonCizim = anahtar;
      kapla(a, 1);
      if (u) kapla(u, alfa);
      ctx.globalAlpha = 1;
    };

    // İlerleme çizgisi: her aşama bir parça, parça film o aşamada ilerledikçe dolar.
    const cizgiCiz = (konum: number) => {
      const bosluk = 8 * (cc.width / Math.max(1, cc.clientWidth));
      const parca = (cc.width - bosluk * (adet - 1)) / adet;
      cctx.clearRect(0, 0, cc.width, cc.height);
      for (let i = 0; i < adet; i++) {
        const x = i * (parca + bosluk);
        const bas = sinirlar[i] ?? 1;
        const son = sinirlar[i + 1] ?? 1;
        const dolu = Math.min(1, Math.max(0, (konum - bas) / Math.max(0.001, son - bas)));
        cctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        cctx.fillRect(x, 0, parca, cc.height);
        cctx.fillStyle = 'rgb(255, 255, 255)';
        cctx.fillRect(x, 0, parca * dolu, cc.height);
      }
    };

    // Fazı ekrana döker: kare, çizgi ve aşama cümlesi.
    const goster = (zorla = false) => {
      let film = 1;
      if (faz < OYNATMA) {
        film = Math.min(1, Math.max(0, filmKonumu(faz)));
        const x = film * (n - 1);
        const k = Math.floor(x);
        ciz(k, k + 1, x - k, zorla);
        cizgiCiz(film);
      } else if (faz < OYNATMA + SON_BEKLEME) {
        ciz(n - 1, 0, 0, zorla);
        cizgiCiz(1);
      } else {
        // Son kareden ilk kareye çapraz geçiş; çizgi de aynı sürede boşalır.
        const e = yumusak(Math.min(1, (faz - OYNATMA - SON_BEKLEME) / GECIS));
        ciz(n - 1, 0, e, zorla);
        cizgiCiz(1 - e);
      }
      const yeni = Math.min(adet - 1, esikler.filter((e) => film >= e).length);
      if (yeni !== sonAsama) {
        sonAsama = yeni;
        setAsama(yeni);
      }
    };

    // ── Akış ──
    const dongu = (t: number) => {
      const fark = onceki ? t - onceki : 0;
      onceki = t;
      const dt = fark > AZAMI_ADIM ? 0 : fark;
      faz += dt;
      if (itme !== 0) {
        const pay = Math.abs(itme) < 0.5 ? itme : itme * (1 - Math.exp(-dt / ITME_YUMUSATMA));
        itme -= pay;
        faz += pay;
      }
      faz = ((faz % DONGU) + DONGU) % DONGU;
      goster();
      kare = requestAnimationFrame(dongu);
    };

    const akabilir = () => gorunur && !document.hidden;

    const durdur = () => {
      cancelAnimationFrame(kare);
      kare = 0;
      onceki = 0;
    };
    const surdur = () => {
      if (!kare && akabilir()) kare = requestAnimationFrame(dongu);
    };
    const durumuUygula = () => (akabilir() ? surdur() : durdur());

    // Akış yokken (ekran dışı, gizli sekme) tek seferlik çizim.
    const tekCiz = () => {
      if (kare || tekKare) return;
      tekKare = requestAnimationFrame(() => {
        tekKare = 0;
        goster(true);
      });
    };

    // ── Kaydırma ──
    // Sabit alanın ne kadarı kaydırıldı (0–1).
    const oran = () => {
      const r = izEl.getBoundingClientRect();
      const mesafe = r.height - window.innerHeight;
      return mesafe > 0 ? Math.min(1, Math.max(0, -r.top / mesafe)) : 0;
    };

    const acilisIzle = (s: number) => {
      const yeni = s < ACILIS_ESIGI;
      if (yeni !== sonAcilis) {
        sonAcilis = yeni;
        setAcilis(yeni);
      }
    };

    const scroll = () => {
      const s = oran();
      acilisIzle(s);
      // Sabit alanın tamamı ≈ bir film turu; yalnızca sahne yapışıkken değişir.
      itme += (s - oncekiOran) * OYNATMA;
      oncekiOran = s;
    };

    // ── Kurulum ──
    const boyutla = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      cc.width = Math.round(cc.clientWidth * dpr);
      cc.height = Math.max(1, Math.round(cc.clientHeight * dpr));
      goster(true);
    };

    const yuklemeler: HTMLImageElement[] = [];
    for (let k = 0; k < n; k++) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        kareler[k] = img;
        if (kare) sonCizim = '';
        else tekCiz();
      };
      img.src = kareYolu(varyant, k);
      yuklemeler.push(img);
    }

    const gozlemci = new ResizeObserver(boyutla);
    gozlemci.observe(c);
    gozlemci.observe(cc);
    const ekranGozlemci = new IntersectionObserver(([giris]) => {
      gorunur = giris?.isIntersecting ?? true;
      durumuUygula();
    });
    ekranGozlemci.observe(izEl);
    window.addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('visibilitychange', durumuUygula);

    oncekiOran = oran();
    acilisIzle(oncekiOran);
    surdur();

    return () => {
      durdur();
      cancelAnimationFrame(tekKare);
      window.removeEventListener('scroll', scroll);
      document.removeEventListener('visibilitychange', durumuUygula);
      gozlemci.disconnect();
      ekranGozlemci.disconnect();
      for (const img of yuklemeler) {
        img.onload = null;
        img.src = '';
      }
    };
  }, [manifest, adet, esikler]);

  return (
    <section ref={iz} className="relative h-[220svh] bg-aku-ink">
      <div className="sticky top-0 flex h-svh flex-col justify-end overflow-hidden bg-aku-ink text-white">
        <canvas ref={tuval} aria-hidden className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-linear-to-t from-aku-ink/90 via-aku-ink/30 to-aku-ink/40" />
        {/* Üst çubuktaki yazılar açık gökyüzünde okunsun diye üstten karartma. */}
        <div className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-aku-ink/55 to-transparent" />

        <div className="relative flex flex-col gap-5 px-6 pt-20 pb-6 md:gap-8 md:px-12 md:pt-24 md:pb-10">
          <div
            inert={!acilis}
            className={`transition-opacity duration-500 ${acilis ? 'opacity-100' : 'opacity-0'}`}
          >
            {children}
          </div>
          <div className="flex flex-col gap-4 md:gap-3">
            <p aria-live="off" className="text-lg font-medium text-white/85 md:text-xl">
              {asamalar[asama]}
            </p>
            <canvas ref={cizgi} aria-hidden className="h-0.5 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
