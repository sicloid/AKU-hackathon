'use client';

import { useRef } from 'react';
import { SceneCaption, SceneOverlay, metinAkisi, sayac, useSceneTimeline } from '@/components/film';
import scene from './scene';

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
    tl.from('[data-el="sayac-kutu"]', { opacity: 0, y: 30 }, 0.16).to(
      '[data-el="sayac-kutu"]',
      { opacity: 0, y: -30, duration: 0.1, ease: 'power2.in' },
      0.88,
    );
    sayac(tl, root.current?.querySelector('[data-el="sayac"]'), {
      son: 1850,
      konum: 0.18,
      sure: 0.62,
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
        <div data-el="sayac-kutu" className="flex flex-wrap items-baseline gap-x-3">
          <span
            data-el="sayac"
            className="font-mono text-5xl font-semibold tabular-nums md:text-7xl"
          >
            0
          </span>
          <span className="text-base text-white/85 md:text-xl">
            kg yemek, tek kampüste, her gün çöpe gidiyor
          </span>
        </div>
      </SceneCaption>
    </SceneOverlay>
  );
}
