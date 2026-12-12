'use client';

import { useRef } from 'react';
import { SceneCaption, SceneOverlay, metinAkisi, sayac, useSceneTimeline } from '@/components/film';
import scene from './scene';

const ASAMALAR = ['Toplama', 'Ayrıştırma', 'Olgunlaşma'];

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
    tl.from('[data-el="donusum"]', { opacity: 0, y: 30 }, 0.16)
      .fromTo(
        '[data-el="cubuk"]',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.6, ease: 'none' },
        0.2,
      )
      .to(
        '[data-el="donusum"]',
        { opacity: 0, y: -30, duration: 0.1, ease: 'power2.in' },
        0.88,
      );
    sayac(tl, root.current?.querySelector('[data-el="yuzde"]'), {
      son: 100,
      konum: 0.2,
      sure: 0.6,
    });
  });

  return (
    <SceneOverlay ref={root}>
      <SceneCaption
        no={scene.id}
        bolum="Yemekten komposta"
        baslik={scene.baslik}
        aciklama={scene.aciklama}
      >
        <div data-el="donusum" className="flex max-w-xl flex-col gap-2">
          <div className="flex items-baseline justify-between text-sm text-white/85 md:text-base">
            <span>Yemek atığı</span>
            <span className="font-mono text-2xl font-semibold tabular-nums md:text-3xl">
              %<span data-el="yuzde">0</span>
            </span>
            <span>Kompost</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div data-el="cubuk" className="h-full origin-left rounded-full bg-aku-green" />
          </div>
          <ul className="flex justify-between font-mono text-xs tracking-widest text-white/60 uppercase">
            {ASAMALAR.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </SceneCaption>
    </SceneOverlay>
  );
}
