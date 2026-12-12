'use client';

import { useRef } from 'react';
import { FlaskConical, TriangleAlert } from 'lucide-react';
import { SceneCaption, SceneOverlay, metinAkisi, sayac, useSceneTimeline } from '@/components/film';
import scene from './scene';

// Ölçüm kartı: değerler scroll ile "temiz toprak"tan sahadaki numuneye kayar.
const OLCUMLER = [
  { anahtar: 'asbest', ad: 'Asbest', birim: '%', bas: 0, son: 0.8, ondalik: 2, doluluk: 0.9, sinir: 'sınır %0,10' },
  { anahtar: 'ph', ad: 'pH', birim: '', bas: 6.8, son: 8.6, ondalik: 1, doluluk: 0.75, sinir: 'ideal 6,0–7,0' },
  { anahtar: 'organik', ad: 'Organik madde', birim: '%', bas: 3.5, son: 0.9, ondalik: 1, doluluk: 0.2, sinir: 'ideal %3 üzeri' },
];

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
    tl.from('[data-el="kart"]', { opacity: 0, y: 30 }, 0.14);
    for (const o of OLCUMLER) {
      sayac(tl, root.current?.querySelector(`[data-el="deger-${o.anahtar}"]`), {
        bas: o.bas,
        son: o.son,
        ondalik: o.ondalik,
        konum: 0.24,
        sure: 0.4,
      });
      tl.fromTo(
        `[data-el="cubuk-${o.anahtar}"]`,
        { scaleX: 0.05 },
        { scaleX: o.doluluk, duration: 0.4, ease: 'none' },
        0.24,
      );
    }
    tl.from('[data-el="sonuc"]', { opacity: 0, scale: 0.9, duration: 0.1 }, 0.66).to(
      '[data-el="kart"]',
      { opacity: 0, y: -30, duration: 0.1, ease: 'power2.in' },
      0.88,
    );
  });

  return (
    <SceneOverlay ref={root}>
      <div
        data-el="kart"
        className="absolute top-20 right-14 left-6 flex flex-col gap-3 rounded-2xl border border-white/20 bg-aku-ink/90 p-4 shadow-md md:top-28 md:right-48 md:left-auto md:w-96 md:gap-4 md:p-6"
      >
        <p className="flex items-center gap-2 font-mono text-xs tracking-widest text-white/70 uppercase">
          <FlaskConical className="h-4 w-4" />
          Toprak numunesi · ölçüm
        </p>
        {OLCUMLER.map((o) => (
          <div key={o.anahtar} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-white/85">{o.ad}</span>
              <span className="font-mono text-xl font-semibold tabular-nums md:text-2xl">
                {o.birim}
                <span data-el={`deger-${o.anahtar}`}>0</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
              <div
                data-el={`cubuk-${o.anahtar}`}
                className="h-full origin-left rounded-full bg-aku-tomato"
              />
            </div>
            <span className="font-mono text-xs text-white/60">{o.sinir}</span>
          </div>
        ))}
        <p
          data-el="sonuc"
          className="flex items-center gap-2 self-start rounded-xl bg-aku-tomato px-3 py-2 text-sm font-medium"
        >
          <TriangleAlert className="h-4 w-4" />
          Ekime uygun değil
        </p>
      </div>
      <SceneCaption
        no={scene.id}
        bolum="Yemekten komposta"
        baslik={scene.baslik}
        aciklama={scene.aciklama}
      />
    </SceneOverlay>
  );
}
