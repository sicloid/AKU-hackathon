'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { FilmContext, SceneContext } from './context';
import { FilmMotoru } from './motor';
import { KareDeposu } from './kareler';
import { FilmProgress } from './FilmProgress';
import { BOLUM_ETIKETI, type Bolum, type Manifestler, type Scene } from './types';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** 'kesme' geçişinde çapraz geçişin sahne içindeki payı */
const GECIS_PAYI = 0.08;
/** Yükleme ekranı kapanmadan önce beklenen kare sayısı */
const ILK_KARE = 24;

const BOLUM_RENGI: Record<Bolum, string> = {
  moloz: 'rubble',
  yemek: 'soil',
  toprak: 'green',
};

function useMedya(sorgu: string) {
  return useSyncExternalStore(
    (degisti) => {
      const m = window.matchMedia(sorgu);
      m.addEventListener('change', degisti);
      return () => m.removeEventListener('change', degisti);
    },
    () => window.matchMedia(sorgu).matches,
    () => false,
  );
}

function kareAdi(k: number) {
  return `${String(k + 1).padStart(4, '0')}.webp`;
}

interface FilmStageProps {
  sahneler: Scene[];
  manifestler: Manifestler;
}

/**
 * Scroll filminin sahnesi: sayfaya yapışık tam ekran canvas ve üstünde sahne katmanları.
 * `prefers-reduced-motion` açıksa film yerine sade bir sayfa gösterir.
 */
export function FilmStage(props: FilmStageProps) {
  const azHareket = useMedya('(prefers-reduced-motion: reduce)');
  return azHareket ? <SadeFilm {...props} /> : <HareketliFilm {...props} />;
}

function HareketliFilm({ sahneler, manifestler }: FilmStageProps) {
  const mobil = useMedya('(max-width: 767px)');
  const iz = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [motor] = useState(() => new FilmMotoru(sahneler));
  const [yukleme, setYukleme] = useState<number | null>(() =>
    manifestler[sahneler[0].id] ? 0 : null,
  );
  const toplam = sahneler.reduce((t, s) => t + s.scrollUzunlugu, 0);

  useGSAP(
    () => {
      const c = tuval.current;
      const izEl = iz.current;
      const ctx = c?.getContext('2d');
      if (!c || !izEl || !ctx) return;

      motor.izBagla(izEl);
      const varyant = mobil ? 'mobil' : 'masaustu';
      const kok = getComputedStyle(document.documentElement);
      const renk = (ad: string) => kok.getPropertyValue(`--color-aku-${ad}`).trim();
      const yazi = getComputedStyle(c).fontFamily;
      const kareSayisi = (i: number) => manifestler[sahneler[i]?.id]?.kareSayisi ?? 0;

      let kirli = true;
      let acildi = kareSayisi(0) === 0;

      const depo = new KareDeposu(
        kareSayisi,
        (i, k) => `${sahneler[i].kareKlasoru}/${varyant}/${kareAdi(k)}`,
        (i) => {
          kirli = true;
          if (i !== 0 || acildi) return;
          const d = depo.durum(0);
          const hedef = Math.min(d.toplam, ILK_KARE);
          if (d.biten >= hedef) {
            acildi = true;
            setYukleme(null);
          } else {
            setYukleme(Math.round((100 * d.biten) / hedef));
          }
        },
      );
      // Ağ takılırsa yükleme ekranı sonsuza kadar kalmasın.
      const emniyet = window.setTimeout(() => {
        acildi = true;
        setYukleme(null);
      }, 8000);

      const boyutla = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = Math.round(c.clientWidth * dpr);
        c.height = Math.round(c.clientHeight * dpr);
        kirli = true;
      };
      const gozlemci = new ResizeObserver(boyutla);
      gozlemci.observe(c);
      boyutla();

      const yerTutucu = (s: Scene, yerel: number) => {
        const w = c.width;
        const h = c.height;
        const a = ctx.globalAlpha;
        const vurgu = renk(BOLUM_RENGI[s.bolum]);
        ctx.fillStyle = renk('ink');
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = a * 0.3;
        ctx.fillStyle = vurgu;
        ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = a * 0.18;
        ctx.fillStyle = renk('sand');
        ctx.font = `700 ${Math.round(Math.min(w, h) * 0.55)}px ${yazi}`;
        ctx.fillText(s.id, w / 2, h * 0.45);
        ctx.globalAlpha = a * 0.75;
        ctx.font = `500 ${Math.round(Math.max(13, w * 0.012))}px ${yazi}`;
        ctx.fillText(`Yer tutucu · ${s.baslik}`, w / 2, h * 0.5);
        const cubukW = w * 0.3;
        const cubukH = Math.max(3, h * 0.004);
        const x = (w - cubukW) / 2;
        const y = h * 0.54;
        ctx.globalAlpha = a * 0.25;
        ctx.fillRect(x, y, cubukW, cubukH);
        ctx.globalAlpha = a;
        ctx.fillRect(x, y, cubukW * yerel, cubukH);
      };

      const sahneCiz = (i: number, yerel: number) => {
        const n = kareSayisi(i);
        if (n === 0) {
          yerTutucu(sahneler[i], yerel);
          return;
        }
        const w = c.width;
        const h = c.height;
        const img = depo.al(i, Math.round(yerel * (n - 1)));
        if (!img) {
          ctx.fillStyle = renk('ink');
          ctx.fillRect(0, 0, w, h);
          return;
        }
        // object-fit: cover
        const olcek = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const cw = img.naturalWidth * olcek;
        const ch = img.naturalHeight * olcek;
        ctx.drawImage(img, (w - cw) / 2, (h - ch) / 2, cw, ch);
      };

      const ciz = (i: number, yerel: number) => {
        ctx.globalAlpha = 1;
        if (i > 0 && sahneler[i].gecis === 'kesme' && yerel < GECIS_PAYI) {
          sahneCiz(i - 1, 1);
          ctx.globalAlpha = yerel / GECIS_PAYI;
          sahneCiz(i, yerel);
          ctx.globalAlpha = 1;
        } else {
          sahneCiz(i, yerel);
        }
      };

      const tetik = ScrollTrigger.create({
        trigger: izEl,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          motor.ilerlemeAyarla(self.progress);
          kirli = true;
        },
      });
      motor.ilerlemeAyarla(tetik.progress);

      let sonAktif = -1;
      const tik = () => {
        if (!kirli) return;
        kirli = false;
        const { i, yerel } = motor.konum();
        if (i !== sonAktif) {
          sonAktif = i;
          depo.pencere([i - 1, i, i + 1].filter((x) => x >= 0 && x < sahneler.length));
        }
        ciz(i, yerel);
      };
      gsap.ticker.add(tik);

      return () => {
        window.clearTimeout(emniyet);
        gsap.ticker.remove(tik);
        gozlemci.disconnect();
        depo.bosalt();
        motor.izBagla(null);
      };
    },
    { dependencies: [mobil, motor, sahneler, manifestler] },
  );

  return (
    <FilmContext value={motor}>
      <div
        ref={iz}
        data-film-iz
        data-sahneler={JSON.stringify(motor.araliklar)}
        // Motorun tek satır içi stili: filmin toplam scroll uzunluğu sahnelerden hesaplanır.
        style={{ height: `${(toplam + 1) * 100}svh` }}
        className="relative bg-aku-ink"
      >
        <div className="sticky top-0 h-svh w-full overflow-hidden">
          <canvas ref={tuval} aria-hidden className="absolute inset-0 h-full w-full" />
          {sahneler.map((s) => (
            <SceneContext key={s.id} value={s.id}>
              <s.Overlay />
            </SceneContext>
          ))}
          <header className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-4 text-white md:px-16 md:py-6">
            <p className="font-mono text-xs tracking-widest uppercase">AKU · Atıktan Kaynağa</p>
            <Link
              href="/panel"
              className="flex items-center gap-2 rounded-xl border border-white/30 bg-aku-ink/70 px-3 py-2 text-xs font-medium transition-colors hover:bg-aku-ink md:text-sm"
            >
              Yapay zekayı dene
              <ArrowRight className="h-4 w-4" />
            </Link>
          </header>
          <FilmProgress sahneler={sahneler} />
          {yukleme !== null && (
            <div
              role="status"
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-aku-ink text-white"
            >
              <p className="font-mono text-xs tracking-widest text-white/70 uppercase">
                Film yükleniyor
              </p>
              <p className="font-mono text-5xl font-semibold tabular-nums">%{yukleme}</p>
            </div>
          )}
        </div>
      </div>
    </FilmContext>
  );
}

/** Az hareket tercih edenler için: her sahnenin orta karesi ve metni alt alta. */
function SadeFilm({ sahneler, manifestler }: FilmStageProps) {
  return (
    <main className="bg-aku-ink text-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-16 px-6 py-16">
        <header className="flex flex-col gap-3">
          <p className="font-mono text-xs tracking-widest text-white/70 uppercase">
            AKU · Atıktan Kaynağa
          </p>
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Atıktan Kaynağa</h1>
        </header>
        {sahneler.map((s) => {
          const m = manifestler[s.id];
          return (
            <section key={s.id} className="flex flex-col gap-3">
              {m && (
                // Kareler zaten boyutlandırılmış WebP; next/image gerekmez.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${s.kareKlasoru}/masaustu/${kareAdi(Math.floor(m.kareSayisi / 2))}`}
                  width={m.masaustu.genislik}
                  height={m.masaustu.yukseklik}
                  alt=""
                  loading="lazy"
                  className="w-full rounded-2xl border border-white/10"
                />
              )}
              <p className="font-mono text-xs tracking-widest text-white/70 uppercase">
                {s.id} · {BOLUM_ETIKETI[s.bolum]}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">{s.baslik}</h2>
              <p className="text-base text-white/85 md:text-lg">{s.aciklama}</p>
            </section>
          );
        })}
        <Link
          href="/panel"
          className="flex items-center gap-2 self-start rounded-xl bg-aku-tomato px-5 py-3 font-medium"
        >
          Yapay zekayı dene
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </main>
  );
}
