'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Etiket, Rozet, Cubuk, skorTonu, sayi } from '@/components/ui';
import { adim, BASLANGIC, KOMPOST_YOGUNLUGU, NEM_HEDEFI, SICAKLIK_HEDEFI, recete, saglikSeviyesi, type Durum, type Kontrol, type Recete } from './model';

const W = 640;
const H = 359;
const GECMIS = 60;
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
const ONAYARLAR: { ad: string; k: Kontrol }[] = [
  { ad: 'Kompostsuz toprak', k: { kompost: 0, sulama: 40, ruzgar: 20 } },
  { ad: 'Kompostlu toprak', k: { kompost: 80, sulama: 40, ruzgar: 20 } },
];
// Tarama aşamaları (ürün döngüsüyle aynı sıra: moloz, toprak, ölçüm, plan); her biri 1 sn.
const ASAMALAR = ['Moloz kalıntısı taranıyor', 'Toprak yüzeyi okunuyor', 'Sensör verisi eşleştiriliyor', 'Kompost reçetesi hesaplanıyor'];
const ASAMA_MS = 1000;

type Gecmis = { nem: number[]; sicaklik: number[]; saglik: number[]; organik: number[]; ph: number[] };
const BOS: Gecmis = { nem: [], sicaklik: [], saglik: [], organik: [], ph: [] };

// Sayı hedefe kısa bir geçişle yaklaşır; sensör saniyede bir güncellense de ekrandaki değer sıçramaz.
function useAkis(hedef: number, sure = 900, bas = hedef) {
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
  const [k, setK] = useState<Kontrol>({ kompost: 60, sulama: 40, ruzgar: 20 });
  const [d, setD] = useState<Durum>(BASLANGIC);
  const [gecmis, setGecmis] = useState<Gecmis>(BOS);
  const [simdi, setSimdi] = useState<Date | null>(null);
  const kRef = useRef(k);
  const dRef = useRef(d);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const fide = useRef<SVGGElement>(null);
  const cizgi = useRef<HTMLDivElement>(null);
  const [tarama, setTarama] = useState(-1); // -1: beklemede, 0..3: aşama
  const [sonuc, setSonuc] = useState<Recete | null>(null);

  useEffect(() => {
    kRef.current = k;
  }, [k]);

  // Sensör döngüsü: saniyede bir; sekme gizliyken durur.
  useEffect(() => {
    let id: number | undefined;
    const tik = () => {
      const yeni = adim(dRef.current, kRef.current, 1, Math.random);
      dRef.current = yeni;
      setD(yeni);
      setSimdi(new Date());
      if (!kompakt) setGecmis((g) => ({
        nem: [...g.nem, yeni.nem].slice(-GECMIS),
        sicaklik: [...g.sicaklik, yeni.sicaklik].slice(-GECMIS),
        saglik: [...g.saglik, yeni.saglik].slice(-GECMIS),
        organik: [...g.organik, yeni.organik].slice(-GECMIS),
        ph: [...g.ph, yeni.ph].slice(-GECMIS),
      }));
    };
    const baslat = () => {
      if (id === undefined) id = window.setInterval(tik, 1000);
    };
    const durdur = () => {
      window.clearInterval(id);
      id = undefined;
    };
    const gorunurluk = () => (document.hidden ? durdur() : baslat());
    const ilk = window.setTimeout(tik, 0);
    baslat();
    document.addEventListener('visibilitychange', gorunurluk);
    return () => {
      window.clearTimeout(ilk);
      durdur();
      document.removeEventListener('visibilitychange', gorunurluk);
    };
  }, [kompakt]);

  // Tarama: aşamalar sırayla ilerler; bitince reçete o anki sensör durumundan hesaplanır.
  useEffect(() => {
    if (tarama < 0) return;
    const id = window.setTimeout(() => {
      if (tarama < ASAMALAR.length - 1) setTarama(tarama + 1);
      else {
        setSonuc(recete(dRef.current));
        setTarama(-1);
      }
    }, ASAMA_MS);
    return () => window.clearTimeout(id);
  }, [tarama]);

  const taraBaslat = () => {
    setSonuc(null);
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
    let ruz = kRef.current.ruzgar; // kaydırıcı değerinin yumuşatılmış hâli (sensör gürültüsü pozu sıçratmasın)
    let faz = 0; // salınım fazları: hız rüzgârla artar, faz birikir (hız değişince sıçrama olmaz)
    let faz2 = 0;
    const kare = (t: number) => {
      const dt = Math.min(0.05, (t - onceki) / 1000);
      onceki = t;
      ruz += (kRef.current.ruzgar - ruz) * (1 - Math.exp(-dt)); // zaman sabiti ~1 sn
      const r = Math.min(1, ruz / 60);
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
        bantlar[i].setAttribute('transform', `translate(${(15 * yat * b.egilme + 2.5 * titre * b.yaprak).toFixed(2)} 0)`);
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

  const sag = d.saglik / 100;
  const doygunluk = (0.15 + sag * 1.2).toFixed(2);
  // Doygunluk CSS filtresiyle (SVG filtre ilkeli yok); değer CSS değişkeniyle taşınır.
  useEffect(() => {
    svg.current?.style.setProperty('--doygunluk', doygunluk);
  }, [doygunluk]);
  const soluk = ((1 - sag) * 0.45).toFixed(2);
  const tarih = simdi?.toLocaleDateString('tr-TR') ?? '';
  const saat = simdi?.toLocaleTimeString('tr-TR') ?? '';

  const kamera = (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-aku-ink shadow-sm">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Simülasyon: tarladaki fide kamera görüntüsü" className="absolute inset-0 h-full w-full transition-[filter] duration-1000 [filter:saturate(var(--doygunluk,1))]">
        <defs>
          {SERITLER.map((b, i) => (
            <clipPath key={i} id={`fide-bant-${i}`}>
              <rect x={FX - 40} y={b.y} width={FW + 80} height={BH + OV} />
            </clipPath>
          ))}
        </defs>
        <g transform={`translate(${W / 2} ${H / 2}) scale(1.06) translate(${-W / 2} ${-H / 2})`}>
          {/* Sabit zemin: fidesi silinmiş plaka; sensörler fotoğrafın içinde. Üstte yalnız fide şeritleri sallanır. */}
          <image href="/panel/tarla-kamera-zemin.png" width={W} height={H} preserveAspectRatio="xMidYMid slice" />
          <g ref={fide}>
            {SERITLER.map((b, i) => (
              <g key={i} clipPath={`url(#fide-bant-${i})`}>
                <image href="/panel/tarla-kamera-fide.png" x={FX} y={FY} width={FW} height={FH} />
              </g>
            ))}
          </g>
          <rect width={W} height={H} className="fill-aku-sand" opacity={soluk} />
        </g>
      </svg>
      <div ref={cizgi} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-aku-sand opacity-0" />
      <canvas ref={kanvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between p-3 font-mono text-[11px] leading-tight tracking-wider text-aku-sand uppercase sm:p-4 sm:text-xs">
        <div className="flex justify-between gap-2">
          <div>
            <p className="font-semibold">TARLA-01{!kompakt && <span className="hidden sm:inline"> · Parsel A</span>}</p>
            {!kompakt && <p className="mt-1 hidden text-aku-sand/70 sm:block">Kanal 1 · Toprak seviyesi</p>}
          </div>
          <p className="flex items-center gap-1.5 font-semibold">
            <span className="h-2 w-2 rounded-full bg-aku-tomato animate-pulse" />
            REC{!kompakt && <span className="hidden sm:inline"> · Canlı</span>}
          </p>
        </div>
        <div className="flex items-end justify-between gap-2">
          <p className="tabular-nums">{tarih} {saat}</p>
          <p className="tabular-nums">Rüzgâr {sayi(d.ruzgar)} km/sa</p>
        </div>
      </div>
      {['top-2 left-2 border-t-2 border-l-2', 'top-2 right-2 border-t-2 border-r-2', 'bottom-2 left-2 border-b-2 border-l-2', 'bottom-2 right-2 border-b-2 border-r-2'].map((c) => (
        <span key={c} aria-hidden className={`pointer-events-none absolute h-4 w-4 border-aku-sand/80 ${c}`} />
      ))}
    </div>
  );

  if (kompakt) return kamera;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
      {/* Mobilde kamera üstte yapışık kalır: kaydırıcıyı oynatırken görüntü değişir. */}
      <div className="sticky top-0 z-20 -mx-4 bg-aku-sand px-4 py-2 md:-mx-8 md:px-8 lg:static lg:m-0 lg:p-0">{kamera}</div>

      <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-2">
        <Etiket>Kontroller</Etiket>
        <div className="flex flex-wrap gap-2">
          {ONAYARLAR.map((o) => (
            <button key={o.ad} type="button" onClick={() => setK(o.k)} aria-pressed={k.kompost === o.k.kompost && k.sulama === o.k.sulama && k.ruzgar === o.k.ruzgar} className="min-h-11 rounded-xl border border-aku-ink/15 px-4 text-sm font-medium hover:bg-aku-ink/5 aria-pressed:border-aku-green aria-pressed:bg-aku-green aria-pressed:text-aku-sand">
              {o.ad}
            </button>
          ))}
        </div>
        <Kaydirici ad="Kompost" deger={k.kompost} birim="%" max={100} onDegis={(v) => setK({ ...k, kompost: v })} />
        <Kaydirici ad="Sulama" deger={k.sulama} birim="%" max={100} onDegis={(v) => setK({ ...k, sulama: v })} />
        <Kaydirici ad="Rüzgâr hızı" deger={k.ruzgar} birim="km/sa" max={60} onDegis={(v) => setK({ ...k, ruzgar: v })} />
      </div>

      <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <SaglikKarti saglik={d.saglik} veri={gecmis.saglik} />
        <div className="grid grid-cols-2 gap-x-5 gap-y-5">
          <Olcum ad="Toprak nemi" deger={d.nem} ondalik={1} birim="%" veri={gecmis.nem} min={0} max={70} />
          <Olcum ad="Toprak sıcaklığı" deger={d.sicaklik} ondalik={1} birim="°C" veri={gecmis.sicaklik} min={10} max={35} />
          <Olcum ad="Organik madde" deger={d.organik} ondalik={1} birim="%" veri={gecmis.organik} min={0} max={8} />
          <Olcum ad="pH" deger={d.ph} ondalik={2} veri={gecmis.ph} min={4} max={8} />
        </div>
        <div className="flex flex-col gap-4 border-t border-aku-ink/10 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={taraBaslat} disabled={tarama >= 0} className="min-h-11 rounded-xl bg-aku-ink px-5 text-sm font-semibold text-aku-sand hover:bg-aku-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aku-green-dark disabled:opacity-50">
              Araziyi tara
            </button>
            <p role="status" aria-live="polite" className="text-sm text-aku-ink/70">
              {tarama >= 0 ? `${tarama + 1}/${ASAMALAR.length} · ${ASAMALAR[tarama]}` : sonuc ? 'Tarama tamamlandı.' : 'Taramayı başlat, reçeteyi al.'}
            </p>
          </div>
          {tarama >= 0 && <TaramaIlerleme asama={tarama} />}
          {sonuc && <TaramaSonucu r={sonuc} />}
        </div>
      </div>
    </div>
  );
}

function SaglikKarti({ saglik, veri }: { saglik: number; veri: number[] }) {
  const g = useAkis(saglik);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Etiket>Toprak sağlığı</Etiket>
        <Rozet ton={skorTonu(saglik)}>{saglikSeviyesi(saglik)}</Rozet>
      </div>
      <p className="font-mono text-6xl leading-none font-semibold tabular-nums">{sayi(g)}<span className="ml-1.5 text-base font-normal text-aku-ink/60">/ 100</span></p>
      <Cubuk oran={g} ton={skorTonu(saglik)} />
      <Spark veri={veri} min={0} max={100} />
    </div>
  );
}

function TaramaIlerleme({ asama }: { asama: number }) {
  const oran = useAkis(((asama + 1) / ASAMALAR.length) * 100, ASAMA_MS, 0);
  return <Cubuk oran={oran} />;
}

function Satir({ ad, deger, not }: { ad: string; deger: string; not?: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-aku-ink/10 pt-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="text-sm text-aku-ink/70">{ad}</dt>
      <dd className="font-mono text-sm font-semibold tabular-nums sm:text-right">{deger}{not && <span className="block font-sans text-sm font-normal text-aku-ink/60">{not}</span>}</dd>
    </div>
  );
}

const yon = (f: number, birim: string) => (f === 0 ? 'aralıkta' : `hedefin ${sayi(Math.abs(f), 1)} ${birim} ${f < 0 ? 'altında' : 'üstünde'}`);

function TaramaSonucu({ r }: { r: Recete }) {
  return (
    <div aria-live="polite" className="flex flex-col gap-3">
      <Etiket>Tarama sonucu · {sayi(r.alanDonum)} dönüm</Etiket>
      <dl className="flex flex-col gap-2">
        <Satir ad="Toprak sağlığı" deger={`${sayi(r.saglik)} / 100, ${r.seviye}`} />
        <Satir ad="Toprak nemi" deger={`% ${sayi(r.nem, 1)}`} not={`Hedef % ${NEM_HEDEFI[0]}–${NEM_HEDEFI[1]}; ${yon(r.nemFark, 'puan')}`} />
        <Satir ad="Toprak sıcaklığı" deger={`${sayi(r.sicaklik, 1)} °C`} not={`Hedef ${SICAKLIK_HEDEFI[0]}–${SICAKLIK_HEDEFI[1]} °C; ${yon(r.sicaklikFark, '°C')}`} />
        <Satir ad="Kompost dozu" deger={`${sayi(r.dozTonDonum)} ton/dönüm`} />
        <Satir ad="Katman kalınlığı" deger={`${sayi(r.kalinlikCm, 1)} cm`} not={`Kompost yoğunluğu ${KOMPOST_YOGUNLUGU} kg/m³`} />
        <Satir ad="Parsel için toplam" deger={`${sayi(r.toplamTon)} ton`} not={`${sayi(r.dozTonDonum)} × ${sayi(r.alanDonum)} dönüm`} />
      </dl>
      <p className="text-sm font-medium">{r.adim}</p>
    </div>
  );
}

// Tutamak 44 px dokunma alanı (saydam kenarlık), görünen daire 16 px; ray ince. Sınıflar tam yazılır (Tailwind dinamik sınıf bulamaz).
const KAYDIRICI = [
  'h-11 w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-aku-green-dark',
  '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-aku-ink/15',
  '[&::-webkit-slider-thumb]:-mt-[19px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[14px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-transparent [&::-webkit-slider-thumb]:bg-aku-green [&::-webkit-slider-thumb]:bg-clip-padding',
  '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-aku-ink/15',
  '[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[14px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-transparent [&::-moz-range-thumb]:bg-aku-green [&::-moz-range-thumb]:bg-clip-padding',
].join(' ');

function Kaydirici({ ad, deger, birim, max, onDegis }: { ad: string; deger: number; birim: string; max: number; onDegis: (v: number) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{ad}</label>
        <span className="font-mono text-sm font-semibold tabular-nums">{deger} {birim}</span>
      </div>
      <input
        id={id}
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

function Olcum({ ad, deger, ondalik, birim, veri, min, max }: { ad: string; deger: number; ondalik: number; birim?: string; veri: number[]; min: number; max: number }) {
  const g = useAkis(deger);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <Etiket>{ad}</Etiket>
      <p className="font-mono text-2xl font-semibold tabular-nums">{sayi(g, ondalik)}{birim && <span className="ml-1 text-sm font-normal text-aku-ink/60">{birim}</span>}</p>
      <Spark veri={veri} min={min} max={max} />
    </div>
  );
}

function Spark({ veri, min, max }: { veri: number[]; min: number; max: number }) {
  if (veri.length < 4) return <div aria-hidden className="h-6" />;
  const pts = veri.map((v, i) => `${(i / (GECMIS - 1)) * 100},${20 - ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 18 - 1}`).join(' ');
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden className="h-6 w-full">
      <polyline points={pts} fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="stroke-aku-green" />
    </svg>
  );
}
