'use client';

import { useRef } from 'react';
import { Droplets, HeartPulse, Radio, ShieldAlert, Thermometer } from 'lucide-react';
import { SceneCaption, SceneOverlay, metinAkisi, sayac, useSceneTimeline } from '@/components/film';
import scene from './scene';

// Dron HUD'u: değerler scroll ile hasta topraktan sağlıklı toprağa iyileşir.
const GOSTERGELER = [
  { anahtar: 'sicaklik', ad: 'Toprak sıcaklığı', on: '', arka: ' °C', bas: 31, son: 22, ondalik: 0, dolulukBas: 0.9, dolulukSon: 0.55, Ikon: Thermometer },
  { anahtar: 'skor', ad: 'Sağlık skoru', on: '', arka: ' / 100', bas: 34, son: 86, ondalik: 0, dolulukBas: 0.34, dolulukSon: 0.86, Ikon: HeartPulse },
  { anahtar: 'asbest', ad: 'Asbest', on: '%', arka: '', bas: 0.8, son: 0.05, ondalik: 2, dolulukBas: 0.9, dolulukSon: 0.06, Ikon: ShieldAlert },
  { anahtar: 'nem', ad: 'Nem', on: '%', arka: '', bas: 12, son: 38, ondalik: 0, dolulukBas: 0.12, dolulukSon: 0.38, Ikon: Droplets },
];

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
    tl.from('[data-el="hud"]', { opacity: 0, duration: 0.1 }, 0.1).from(
      '[data-el="gosterge"]',
      { opacity: 0, y: 20, stagger: 0.04, duration: 0.12 },
      0.12,
    );
    for (const g of GOSTERGELER) {
      sayac(tl, root.current?.querySelector(`[data-el="deger-${g.anahtar}"]`), {
        bas: g.bas,
        son: g.son,
        ondalik: g.ondalik,
        konum: 0.3,
        sure: 0.5,
      });
      tl.fromTo(
        `[data-el="cubuk-${g.anahtar}"]`,
        { scaleX: g.dolulukBas },
        { scaleX: g.dolulukSon, duration: 0.5, ease: 'none' },
        0.3,
      );
    }
    tl.from('[data-el="durum"]', { opacity: 0, duration: 0.08 }, 0.8).to(
      '[data-el="hud"]',
      { opacity: 0, duration: 0.1, ease: 'power2.in' },
      0.88,
    );
  });

  return (
    <SceneOverlay ref={root}>
      <div
        data-el="hud"
        className="absolute top-20 right-14 left-6 flex flex-col gap-2 md:top-28 md:right-48 md:left-auto md:w-96 md:gap-3"
      >
        <div className="flex items-center justify-between font-mono text-xs tracking-widest uppercase">
          <span className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-aku-tomato" />
            Dron · canlı veri
          </span>
          <span data-el="durum" className="rounded-xl bg-aku-green px-2 py-1">
            Ekime hazır
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2 md:gap-3">
          {GOSTERGELER.map(({ anahtar, ad, on, arka, Ikon }) => (
            <li
              key={anahtar}
              data-el="gosterge"
              className="flex flex-col gap-1 rounded-xl border border-white/20 bg-aku-ink/90 p-3 shadow-md md:gap-2 md:rounded-2xl md:p-4"
            >
              <span className="flex items-center gap-2 text-xs text-white/70">
                <Ikon className="h-4 w-4" />
                {ad}
              </span>
              <span className="font-mono text-xl font-semibold tabular-nums md:text-3xl">
                {on}
                <span data-el={`deger-${anahtar}`}>0</span>
                <span className="text-xs font-normal text-white/60 md:text-sm">{arka}</span>
              </span>
              <div className="h-1 overflow-hidden rounded-full bg-white/15">
                <div
                  data-el={`cubuk-${anahtar}`}
                  className="h-full origin-left rounded-full bg-aku-green"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <SceneCaption no={scene.id} bolum="Toprak" baslik={scene.baslik} aciklama={scene.aciklama} />
    </SceneOverlay>
  );
}
