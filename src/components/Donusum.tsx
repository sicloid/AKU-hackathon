'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

export interface DonusumManifest {
  kareSayisi: number;
  masaustu: { genislik: number; yukseklik: number };
  mobil: { genislik: number; yukseklik: number };
}

interface DonusumProps {
  /** `npm run kareler` çıktısı; yoksa sahne düz zeminle çalışır. */
  manifest: DonusumManifest | null;
  /** Filmin başında görünen içerik: başlık, kısa metin ve eylem. İlk aşamadan sonra kaybolur. */
  children: ReactNode;
  /** Film ilerledikçe sırayla değişen kısa cümleler. */
  asamalar: string[];
  /** Aşamaların başladığı film oranları (0–1), ilk aşama hariç. Klipteki anlara göre ayarlanır. */
  esikler: number[];
}

/** Kimse dokunmazsa akış bu kadar bekledikten sonra başlar (ms). */
const BEKLEME = 3000;
/** Kendi kendine akarken filmin baştan sona süresi (ms). */
const AKIS_SURESI = 13000;
/** Akışın tam hıza çıkma süresi (ms); sarsıntısız başlasın diye. */
const HIZLANMA = 700;

const kareYolu = (varyant: string, k: number) =>
  `/film/${varyant}/${String(k + 1).padStart(4, '0')}.webp`;

/**
 * Açılış sahnesi: sayfaya yapışık tam ekran film. Scroll ilerledikçe klibin kareleri ileri-geri oynar,
 * alttaki cümle filmin o anki aşamasını gösterir. Kimse sayfaya dokunmazsa film kendi kendine,
 * yavaşça sonuna kadar akar; her dokunuşta denetim hemen kullanıcıya geçer. Sayfadaki tek hareketli an budur.
 * Az hareket tercih edenlerde kendiliğinden akış hiç başlamaz; film yalnızca scroll ile ilerler.
 */
export function Donusum({ manifest, children, asamalar, esikler }: DonusumProps) {
  const iz = useRef<HTMLElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const cizgi = useRef<HTMLCanvasElement>(null);
  const durdurulduRef = useRef(false);
  const akisDenetimi = useRef<{ durdur: () => void; planla: (gecikme?: number) => void } | null>(null);
  const [asama, setAsama] = useState(0);
  const [durduruldu, setDurduruldu] = useState(false);
  const [akisVar, setAkisVar] = useState(false);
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
    const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
    const kareler: (HTMLImageElement | undefined)[] = [];
    const sinirlar = [0, ...esikler, 1];
    let hedef = 0;
    let konum = 0;
    let sonKare = -1;
    let bekleyen = 0;

    // ── Film ──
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

    // İlerleme çizgisi: her aşama bir parça, parça film o aşamada ilerledikçe dolar.
    const cizgiCiz = () => {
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

    const adim = () => {
      bekleyen = 0;
      const fark = hedef - konum;
      konum = !azHareket.matches && Math.abs(fark) > 0.0005 ? konum + fark * 0.14 : hedef;
      ciz();
      cizgiCiz();
      if (konum !== hedef) bekleyen = requestAnimationFrame(adim);
    };
    const iste = () => {
      if (!bekleyen) bekleyen = requestAnimationFrame(adim);
    };

    const filmiIzle = () => {
      const r = izEl.getBoundingClientRect();
      const mesafe = r.height - window.innerHeight;
      hedef = mesafe > 0 ? Math.min(1, Math.max(0, -r.top / mesafe)) : 0;
      setAsama(Math.min(adet - 1, esikler.filter((e) => hedef >= e).length));
      iste();
    };

    // ── Kendi kendine akış ──
    // Kimse dokunmadığı sürece sayfayı sahnenin sonuna kadar yavaşça kaydırır. Sahnenin dışına çıkmaz.
    let zamanlayici = 0;
    let akisKare = 0;
    let y = 0;
    let onceki = 0;
    let baslangic = 0;

    const akabilir = () => !azHareket.matches && !durdurulduRef.current && !document.hidden;
    // Sahne ekrana yapışık ve film henüz bitmemiş mi?
    const sahnede = () => {
      const r = izEl.getBoundingClientRect();
      const mesafe = r.height - window.innerHeight;
      return mesafe > 0 && r.top <= 1 && -r.top < mesafe - 1;
    };

    const durdur = () => {
      window.clearTimeout(zamanlayici);
      cancelAnimationFrame(akisKare);
      akisKare = 0;
    };

    const akis = (t: number) => {
      // Sayfa bizim bıraktığımız yerde değilse kullanıcı kaydırmıştır: hemen bırak.
      if (Math.abs(window.scrollY - y) > 3 || !akabilir()) {
        akisKare = 0;
        planla();
        return;
      }
      const r = izEl.getBoundingClientRect();
      const mesafe = r.height - window.innerHeight;
      const son = window.scrollY + r.top + mesafe;
      // Yavaş karede de film hızı korunur; çok uzun bir duraklama tek seferde büyük atlama yapmasın.
      const dt = Math.min(120, t - onceki);
      onceki = t;
      const hiz = (mesafe / AKIS_SURESI) * Math.min(1, (t - baslangic) / HIZLANMA);
      y = Math.min(son, y + hiz * dt);
      window.scrollTo({ top: y, behavior: 'instant' });
      // Film bitti: dur, sayfanın geri kalanına dokunma.
      akisKare = y >= son ? 0 : requestAnimationFrame(akis);
    };

    const basla = () => {
      if (!akabilir() || !sahnede()) return;
      y = window.scrollY;
      onceki = baslangic = performance.now();
      akisKare = requestAnimationFrame(akis);
    };

    function planla(gecikme = BEKLEME) {
      durdur();
      if (akabilir()) zamanlayici = window.setTimeout(basla, gecikme);
    }

    // Tekerlek, dokunuş, tıklama ve tuş: akış o an durur, bekleme baştan sayılır.
    const kullanici = () => planla();
    const scroll = () => {
      filmiIzle();
      if (!akisKare) planla();
    };
    const gorunurluk = () => (document.hidden ? durdur() : planla());
    const hareketTercihi = () => {
      setAkisVar(!azHareket.matches);
      planla();
    };

    akisDenetimi.current = { durdur, planla };
    setAkisVar(!azHareket.matches);

    // ── Kurulum ──
    const boyutla = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      cc.width = Math.round(cc.clientWidth * dpr);
      cc.height = Math.max(1, Math.round(cc.clientHeight * dpr));
      ciz(true);
      cizgiCiz();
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
    gozlemci.observe(cc);
    const secenek = { passive: true } as const;
    window.addEventListener('scroll', scroll, secenek);
    window.addEventListener('wheel', kullanici, secenek);
    window.addEventListener('touchstart', kullanici, secenek);
    window.addEventListener('pointerdown', kullanici, secenek);
    window.addEventListener('keydown', kullanici);
    document.addEventListener('visibilitychange', gorunurluk);
    azHareket.addEventListener('change', hareketTercihi);
    filmiIzle();
    planla();

    return () => {
      durdur();
      akisDenetimi.current = null;
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('wheel', kullanici);
      window.removeEventListener('touchstart', kullanici);
      window.removeEventListener('pointerdown', kullanici);
      window.removeEventListener('keydown', kullanici);
      document.removeEventListener('visibilitychange', gorunurluk);
      azHareket.removeEventListener('change', hareketTercihi);
      gozlemci.disconnect();
      cancelAnimationFrame(bekleyen);
      for (const img of yuklemeler) {
        img.onload = null;
        img.src = '';
      }
    };
  }, [manifest, adet, esikler]);

  const akisiDegistir = () => {
    const yeni = !durdurulduRef.current;
    durdurulduRef.current = yeni;
    setDurduruldu(yeni);
    if (yeni) akisDenetimi.current?.durdur();
    else akisDenetimi.current?.planla(600);
  };

  return (
    <section ref={iz} className="relative h-[520svh] bg-aku-ink">
      <div className="sticky top-0 flex h-svh flex-col justify-end overflow-hidden bg-aku-ink text-white">
        <canvas ref={tuval} aria-hidden className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-linear-to-t from-aku-ink/90 via-aku-ink/30 to-aku-ink/40" />

        <div className="relative flex flex-col gap-5 px-6 pt-20 pb-6 md:gap-8 md:px-12 md:pt-24 md:pb-10">
          <div
            inert={asama !== 0}
            className={`transition-opacity duration-500 ${asama === 0 ? 'opacity-100' : 'opacity-0'}`}
          >
            {children}
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-4">
              <p aria-live="off" className="text-lg font-medium text-white/85 md:text-xl">
                {asamalar[asama]}
              </p>
              {akisVar && (
                <button
                  type="button"
                  onClick={akisiDegistir}
                  className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium text-white/85 underline-offset-4 hover:underline"
                >
                  {durduruldu ? <Play aria-hidden className="h-4 w-4" /> : <Pause aria-hidden className="h-4 w-4" />}
                  {durduruldu ? 'Akışı sürdür' : 'Akışı durdur'}
                </button>
              )}
            </div>
            <canvas ref={cizgi} aria-hidden className="h-0.5 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
