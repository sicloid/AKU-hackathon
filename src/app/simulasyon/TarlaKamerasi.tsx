'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Etiket, Rozet, Cubuk, skorTonu, sayi } from '@/components/ui';
import { hedefler, KOMPOST_SONRASI, MOLOZ_SONRASI, type Kontrol } from './model';

const W = 640;
const H = 359;
// Fide kırpığı (tarla-kamera-fide.png) görüntü içindeki yeri.
const FX = 212;
const FY = 26;
const FW = 216;
const FH = 250;
// Fide yatay şeritlere bölünür; her şerit boyuna göre ağırlıkla yana kayar (SVG filtresi yok, her tarayıcıda çalışır).
const NB = 60;
const BH = FH / NB;
const OV = 1; // şeritler 1 birim bindirir: dikiş boşluğu kalmaz
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const SERITLER = Array.from({ length: NB }, (_, i) => {
  const y = (i + 0.5) * BH;
  return {
    y: FY + i * BH,
    egilme: Math.pow(Math.min(1, Math.max(0, (240 - y) / 230)), 1.6), // taban (y≈240) 0, tepe 1
    yaprak: 1 - smooth(90, 110, y), // yalnız yapraklar titrer
  };
});
const ONAYARLAR = [
  { ad: 'Moloz sonrası', k: MOLOZ_SONRASI },
  { ad: 'Kompost sonrası', k: KOMPOST_SONRASI },
];
// Tarama aşamaları; her biri 2 sn (toplam 4 sn).
const ASAMALAR = ['Moloz kalıntısı taranıyor', 'Toprak okunuyor'];
const ASAMA_MS = 2000;

// Sayı hedefe yumuşak bir geçişle yaklaşır (varsayılan ≈2 sn); ani sıçrama yok.
function useAkis(hedef: number, sure = 2200, bas = hedef) {
  const [g, setG] = useState(bas);
  const ref = useRef(bas);
  useEffect(() => {
    const b = ref.current;
    const t0 = performance.now();
    let raf = 0;
    const f = (t: number) => {
      const p = Math.min(1, (t - t0) / sure);
      ref.current = b + (hedef - b) * (1 - (1 - p) ** 3);
      setG(ref.current);
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [hedef, sure]);
  return g;
}

export default function TarlaKamerasi({ kompakt = false }: { kompakt?: boolean }) {
  const [k, setK] = useState<Kontrol>(kompakt ? KOMPOST_SONRASI : MOLOZ_SONRASI); // tam görünüm bozuk toprakla açılır, ≈1 sn sonra kompostlanır
  const [simdi, setSimdi] = useState<Date | null>(null);
  const kRef = useRef(k);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const fide = useRef<SVGGElement>(null);
  const kuru = useRef<SVGRectElement>(null);
  const nemli = useRef<SVGRectElement>(null);
  const cizgi = useRef<HTMLDivElement>(null);
  const tarakutu = useRef<HTMLDivElement>(null);
  const bant = useRef<HTMLDivElement>(null);
  const bantEtiket = useRef<HTMLParagraphElement>(null);
  const elle = useRef(false); // kullanıcı bir şeye dokundu: açılış geçişi iptal
  const [tarama, setTarama] = useState(-1); // -1: beklemede, 0..3: aşama
  const [bitti, setBitti] = useState(false);
  const d = hedefler(k);

  useEffect(() => {
    kRef.current = k;
  }, [k]);

  // Açılış: 1 sn sonra toprak kendiliğinden kompostlu duruma geçer; kullanıcı dokunduysa geçilmez.
  useEffect(() => {
    if (kompakt) return;
    const id = window.setTimeout(() => {
      if (!elle.current) setK(KOMPOST_SONRASI);
    }, 1000);
    return () => window.clearTimeout(id);
  }, [kompakt]);

  // Kullanıcı kontrolü değiştirince eski tarama sonucu kalkar.
  const degistir = (yeni: Kontrol) => {
    elle.current = true;
    setBitti(false);
    setK(yeni);
  };

  // Saat: saniyede bir.
  useEffect(() => {
    const tik = () => setSimdi(new Date());
    const ilk = window.setTimeout(tik, 0);
    const id = window.setInterval(tik, 1000);
    return () => {
      window.clearTimeout(ilk);
      window.clearInterval(id);
    };
  }, []);

  // Tarama: aşamalar sırayla ilerler; bitince sonuç gösterilir ve görünüme kayar.
  useEffect(() => {
    if (tarama < 0) return;
    const id = window.setTimeout(() => {
      if (tarama < ASAMALAR.length - 1) setTarama(tarama + 1);
      else {
        setBitti(true);
        setTarama(-1);
        setK(KOMPOST_SONRASI); // tarama bitince toprak canlanır
      }
    }, ASAMA_MS);
    return () => window.clearTimeout(id);
  }, [tarama]);

  useEffect(() => {
    if (bitti) tarakutu.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [bitti]);

  const taraBaslat = () => {
    elle.current = true;
    setK(MOLOZ_SONRASI); // önce bozulmuş toprak görünür, tarama sonunda kompostlu duruma geçilir
    setBitti(false);
    setTarama(0);
    // Tarama çizgisi: yukarıdan aşağı ve geri, toplam 4 sn. Demo her makinede aynı görünsün diye cihazın az hareket ayarına bakılmaz.
    cizgi.current?.animate([{ top: '0%', opacity: 1 }, { top: '100%', opacity: 1 }], { duration: (ASAMA_MS * ASAMALAR.length) / 2, iterations: 2, direction: 'alternate', easing: 'linear' });
  };

  // Görüntü döngüsü: fidenin rüzgârda sallanması ve rüzgârla savrulan toz.
  useEffect(() => {
    const cv = kanvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const renk = getComputedStyle(cv).getPropertyValue('--color-aku-sand').trim() || 'white';
    const parcalar = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), h: 0.5 + Math.random(), r: 0.6 + Math.random() * 1.6,
    }));
    const boyut = () => {
      const dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
    };
    boyut();
    const bantlar = Array.from(fide.current?.querySelectorAll('image') ?? []);
    const ro = new ResizeObserver(boyut);
    ro.observe(cv);
    let raf = 0;
    let onceki = performance.now();
    let ruz = kRef.current.ruzgar; // kaydırıcı değerinin yumuşatılmış hâli
    // Görüntü değerleri skorla (useAkis) aynı süre ve eğriyle akar: hedef değişince mevcut değerden 2,2 sn'lik ease-out.
    const akis = (v: number) => ({ cur: v, from: v, to: v, t0: 0 });
    const ilerle = (a: ReturnType<typeof akis>, hedef: number, t: number) => {
      if (hedef !== a.to) { a.from = a.cur; a.to = hedef; a.t0 = t; }
      const p = Math.min(1, (t - a.t0) / 2200);
      a.cur = a.from + (a.to - a.from) * (1 - (1 - p) ** 3);
      return a.cur;
    };
    const kA = akis(kRef.current.kompost); // kompost yüzdesi (katman bandı ve cm)
    const sA = akis(hedefler(kRef.current).saglik / 100); // toprak sağlığı (görüntü)
    let faz = 0; // salınım fazları: hız rüzgârla artar, faz birikir (hız değişince sıçrama olmaz)
    let faz2 = 0;
    const kare = (t: number) => {
      const dt = Math.min(0.05, (t - onceki) / 1000);
      onceki = t;
      ruz += (kRef.current.ruzgar - ruz) * (1 - Math.exp(-dt)); // zaman sabiti ~1 sn
      const r = Math.min(1, ruz / 60);
      const sg = ilerle(sA, hedefler(kRef.current).saglik / 100, t);
      const kg = ilerle(kA, kRef.current.kompost, t);
      const yuk = Math.min(24, kg * 0.3).toFixed(2); // kamera yüksekliğinin %'si: kompost %80 → %24 (fidenin dibine kadar)
      if (bant.current) bant.current.style.height = `${yuk}%`;
      if (bantEtiket.current) {
        bantEtiket.current.style.bottom = `max(calc(${yuk}% + 0.25rem), 2.5rem)`;
        bantEtiket.current.textContent = `${Math.round((kg / 80) * 91)} cm`;
      }
      const elEk = svg.current;
      if (elEk) {
        elEk.style.setProperty('--doygunluk', (0.2 + sg * 0.95).toFixed(3));
        elEk.style.setProperty('--solgun', ((1 - sg) * 0.7).toFixed(3));
      }
      kuru.current?.setAttribute('opacity', ((1 - sg) * 0.4).toFixed(3));
      nemli.current?.setAttribute('opacity', (sg * 0.2).toFixed(3));
      // Fide: sağlık düştükçe küçülür ve yana yatar.
      fide.current?.setAttribute('transform', `translate(${FX + FW / 2} ${FY + 240}) scale(${(0.72 + 0.28 * sg).toFixed(3)} ${(0.5 + 0.5 * sg).toFixed(3)}) translate(${-(FX + FW / 2)} ${-(FY + 240)})`);
      const egim = (1 - sg) * 0.9;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (w && h) ctx.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0); // CSS px birimiyle çiz, bitmap dpr kadar büyük
      ctx.clearRect(0, 0, w, h);
      if (r > 0) {
        ctx.fillStyle = renk;
        ctx.globalAlpha = 0.12 + 0.16 * r;
        const n = Math.round(r * parcalar.length);
        for (let i = 0; i < n; i++) {
          const p = parcalar[i];
          p.x += (0.04 + r * 0.7) * p.h * dt;
          p.y += Math.sin(t / 700 + i) * 0.02 * dt * (0.5 + r);
          if (p.x > 1.02) { p.x = -0.02; p.y = Math.random(); }
          // Yalnız küçük, sönük yuvarlak benekler: çizgi/şerit gibi görünen dikdörtgen yok.
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r * 0.6, 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const sal = Math.sqrt(r); // düşük rüzgârda da hareket görünsün; 0'da tamamen durur, 60'ta değişmez
      // Yalnız fide sallanır: şeritler tabandan tepeye doğru artan oranda yana kayar.
      faz += dt * (1.1 + sal * 1.9); // sarkaç: düşük rüzgârda ~5 sn, yüksekte ~2 sn periyot
      faz2 += dt * (2.6 + sal * 3.4);
      const esinti = (Math.sin(t / 3100) + 0.6 * Math.sin(t / 1900 + 2) + 0.3 * Math.sin(t / 1300 + 4)) / 1.9; // yavaş, düzensiz
      const yat = sal * (0.55 + 0.35 * esinti + 0.3 * Math.sin(faz)); // tepe sapması oranı
      const titre = sal * (0.7 * Math.sin(faz2) + 0.3 * Math.sin(faz2 * 1.7 + 1));
      for (let i = 0; i < bantlar.length; i++) {
        const b = SERITLER[i];
        bantlar[i].setAttribute('transform', `translate(${(22 * (yat + egim) * b.egilme + 3.75 * titre * b.yaprak).toFixed(2)} 0)`);
      }
      raf = requestAnimationFrame(kare);
    };
    const baslat = () => { onceki = performance.now(); raf = requestAnimationFrame(kare); };
    const gorunurluk = () => (document.hidden ? cancelAnimationFrame(raf) : baslat());
    baslat();
    document.addEventListener('visibilitychange', gorunurluk);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener('visibilitychange', gorunurluk);
    };
  }, []);

  const durum = ONAYARLAR.find((o) => o.k.kompost === k.kompost && o.k.sulama === k.sulama && o.k.ruzgar === k.ruzgar)?.ad;
  const tarih = simdi?.toLocaleDateString('tr-TR') ?? '';
  const saat = simdi?.toLocaleTimeString('tr-TR') ?? '';

  const kamera = (
    <div className={`relative aspect-video w-full overflow-hidden rounded-2xl bg-aku-ink shadow-sm ${kompakt ? '' : 'max-h-[32svh] lg:max-h-[52svh]'}`}>
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Simülasyon: tarladaki fide kamera görüntüsü" className="absolute inset-0 h-full w-full [filter:saturate(var(--doygunluk,1))_sepia(var(--solgun,0))]">
        <defs>
          {SERITLER.map((b, i) => (
            <clipPath key={i} id={`fide-bant-${i}`}>
              <rect x={FX - 40} y={b.y} width={FW + 80} height={BH + OV} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${W / 2} ${H / 2}) scale(1.06) translate(${-W / 2} ${-H / 2})`}>
          {/* Sabit zemin: fidesi silinmiş plaka. Kuru toprak açılır, kompostlu toprak koyulaşır; üstte yalnız fide şeritleri sallanır. */}
          <image href="/panel/tarla-kamera-zemin.png" width={W} height={H} preserveAspectRatio="xMidYMid slice" />
          <rect ref={kuru} width={W} height={H} className="fill-aku-sand" opacity={0} />
          <rect ref={nemli} width={W} height={H} className="fill-aku-soil" opacity={0} />
          <g ref={fide}>
            {SERITLER.map((b, i) => (
              <g key={i} clipPath={`url(#fide-bant-${i})`}>
                <image href="/panel/tarla-kamera-fide.png" x={FX} y={FY} width={FW} height={FH} />
              </g>
            ))}
          </g>
        </g>
      </svg>
      <div ref={bant} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-0 border-t-2 border-aku-sand/60 bg-aku-soil" />
      {!kompakt && <p ref={bantEtiket} aria-hidden className="pointer-events-none absolute right-5 z-10 rounded-md bg-aku-ink/60 px-1.5 py-0.5 font-mono text-xs text-aku-sand" />}
      <div ref={cizgi} aria-hidden className="pointer-events-none absolute z-[1] inset-x-0 top-0 h-0.5 bg-aku-sand opacity-0" />
      <canvas ref={kanvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-5 font-mono text-xs leading-tight text-aku-sand uppercase">
        <div className="flex justify-between gap-2">
          <p className="font-semibold">TARLA-01</p>
          <p className="flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-2 rounded-full bg-aku-tomato animate-pulse" />
            REC
          </p>
        </div>
        <div className="flex flex-col gap-1">
          {!kompakt && durum && <p className="font-semibold">{durum}</p>}
          <div className="flex items-end justify-between gap-2">
            <p className="tabular-nums">{tarih} {saat}</p>
            <p className="tabular-nums">Rüzgâr {sayi(k.ruzgar)} km/sa</p>
          </div>
        </div>
      </div>
      {['top-1.5 left-1.5 border-t-2 border-l-2', 'top-1.5 right-1.5 border-t-2 border-r-2', 'bottom-1.5 left-1.5 border-b-2 border-l-2', 'bottom-1.5 right-1.5 border-b-2 border-r-2'].map((c) => (
        <span key={c} aria-hidden className={`pointer-events-none absolute h-3 w-3 border-aku-sand/80 ${c}`} />
      ))}
    </div>
  );

  if (kompakt) return kamera;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-x-8 lg:gap-y-6">
      {/* Mobilde kamera üstte yapışık kalır: kaydırıcıyı oynatırken görüntü değişir. */}
      <div className="sticky top-0 z-20 -mx-6 bg-aku-sand px-6 py-2 md:-mx-12 md:px-12 lg:static lg:m-0 lg:p-0">{kamera}</div>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="grid grid-cols-2 gap-3">
          {ONAYARLAR.map((o) => (
            <button key={o.ad} type="button" disabled={tarama >= 0} onClick={() => degistir(o.k)} aria-pressed={k.kompost === o.k.kompost && k.sulama === o.k.sulama && k.ruzgar === o.k.ruzgar} className="min-h-14 rounded-xl border-2 border-aku-ink/15 px-3 text-base font-semibold hover:border-aku-green/50 disabled:opacity-50 disabled:hover:border-aku-ink/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aku-green-dark aria-pressed:border-aku-green aria-pressed:text-aku-green">
              {o.ad}
            </button>
          ))}
        </div>
        <SaglikKarti saglik={d.saglik} />
        <div className="flex flex-col gap-1">
          <Kaydirici ad="Kompost" pasif={tarama >= 0} deger={k.kompost} birim="%" max={100} onDegis={(v) => degistir({ ...k, kompost: v })} />
          <Kaydirici ad="Sulama" pasif={tarama >= 0} deger={k.sulama} birim="%" max={100} onDegis={(v) => degistir({ ...k, sulama: v })} />
          <Kaydirici ad="Rüzgâr" pasif={tarama >= 0} deger={k.ruzgar} birim="km/sa" max={60} onDegis={(v) => degistir({ ...k, ruzgar: v })} />
        </div>
      </div>

      <div className="grid min-w-0 gap-6 border-t border-aku-ink/10 pt-6 lg:col-span-2 lg:pt-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-x-8">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:self-start">
          <Olcum ad="Nem" deger={d.nem} ondalik={0} yuzde />
          <Olcum ad="Sıcaklık" deger={d.sicaklik} ondalik={0} birim="°C" />
          <Olcum ad="Organik madde" deger={d.organik} ondalik={1} yuzde />
          <Olcum ad="pH" deger={d.ph} ondalik={1} />
        </div>
        <div ref={tarakutu} className="flex scroll-mb-6 flex-col gap-4 lg:self-start">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <button type="button" onClick={taraBaslat} disabled={tarama >= 0} className="min-h-11 rounded-xl bg-aku-green px-5 text-sm font-semibold text-aku-sand hover:bg-aku-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aku-green-dark disabled:opacity-50">
              Araziyi tara
            </button>
            {tarama >= 0 && (
              <p role="status" aria-live="polite" className="text-sm text-aku-ink/70">
                {tarama + 1}/{ASAMALAR.length} · {ASAMALAR[tarama]}
              </p>
            )}
            {bitti && (
              <dl className="flex gap-6">
                <Sonuc ad="Tarlaya kompost" deger={sayi(2500)} birim="ton" />
                <Sonuc ad="Katman" deger={sayi(91)} birim="cm" />
              </dl>
            )}
          </div>
          {tarama >= 0 && <TaramaIlerleme asama={tarama} />}
        </div>
      </div>
    </div>
  );
}

function SaglikKarti({ saglik }: { saglik: number }) {
  const g = useAkis(saglik);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <Etiket>Toprak sağlığı</Etiket>
        <Rozet ton={skorTonu(g)}>{g >= 70 ? 'Tarıma elverişli' : 'Tarıma elverişli değil'}</Rozet>
      </div>
      <p className="font-mono text-6xl leading-none font-semibold tabular-nums">{sayi(g)}<span className="ml-1.5 text-base font-normal text-aku-ink/60">/ 100</span></p>
      <Cubuk oran={g} ton={skorTonu(g)} />
    </div>
  );
}

function TaramaIlerleme({ asama }: { asama: number }) {
  const oran = useAkis(((asama + 1) / ASAMALAR.length) * 100, ASAMA_MS, 0);
  return <Cubuk oran={oran} />;
}

function Sonuc({ ad, deger, birim }: { ad: string; deger: string; birim: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-sm text-aku-ink/70">{ad}</dt>
      <dd className="font-mono text-3xl leading-none font-semibold tabular-nums">{deger}<span className="ml-1 text-sm font-normal text-aku-ink/60">{birim}</span></dd>
    </div>
  );
}

// Tutamak 44 px dokunma alanı (saydam kenarlık), görünen daire 16 px; ray ince. Sınıflar tam yazılır (Tailwind dinamik sınıf bulamaz).
const KAYDIRICI = [
  'h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aku-green-dark',
  '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-aku-ink/15',
  '[&::-webkit-slider-thumb]:-mt-[19px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[14px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-transparent [&::-webkit-slider-thumb]:bg-aku-green [&::-webkit-slider-thumb]:hover:bg-aku-green-dark [&::-webkit-slider-thumb]:bg-clip-padding',
  '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-aku-ink/15',
  '[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[14px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-transparent [&::-moz-range-thumb]:bg-aku-green [&::-moz-range-thumb]:hover:bg-aku-green-dark [&::-moz-range-thumb]:bg-clip-padding',
].join(' ');

function Kaydirici({ ad, deger, birim, max, onDegis, pasif }: { ad: string; deger: number; birim: string; max: number; onDegis: (v: number) => void; pasif: boolean }) {
  const id = useId();
  return (
    <div className={`flex flex-col ${pasif ? 'opacity-50' : ''}`}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{ad}</label>
        <span className="font-mono text-sm font-semibold tabular-nums">{birim === '%' ? `%${deger}` : `${deger} ${birim}`}</span>
      </div>
      <input
        id={id}
        disabled={pasif}
        type="range"
        min={0}
        max={max}
        step={1}
        value={deger}
        onChange={(e) => onDegis(Number(e.target.value))}
        className={KAYDIRICI}
      />
    </div>
  );
}

function Olcum({ ad, deger, ondalik, birim, yuzde }: { ad: string; deger: number; ondalik: number; birim?: string; yuzde?: boolean }) {
  const g = useAkis(deger);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-sm text-aku-ink/70">{ad}</p>
      <p className="font-mono text-2xl leading-none font-semibold tabular-nums">{yuzde && '%'}{g.toLocaleString('tr-TR', { maximumFractionDigits: ondalik })}{birim && <>{' '}<span className="text-sm font-normal text-aku-ink/60">{birim}</span></>}</p>
    </div>
  );
}
