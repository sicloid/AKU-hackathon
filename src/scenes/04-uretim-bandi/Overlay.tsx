'use client';

import { useRef } from 'react';
import { BrickWall, Cylinder, Hammer, Sparkles } from 'lucide-react';
import { SceneCaption, SceneOverlay, metinAkisi, useSceneTimeline } from '@/components/film';
import scene from './scene';

// Klipteki bant sırası: solda inşaat demiri, ortada tuğla, sağda plastik boru.
const BANTLAR = [
  { ad: 'İnşaat demiri', hat: 'Demir hattı', Ikon: Hammer },
  { ad: 'Tuğla ve parke taşı', hat: 'Tuğla / agrega hattı', Ikon: BrickWall },
  { ad: 'Plastik boru', hat: 'Plastik hattı', Ikon: Cylinder },
];

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
    tl.from('[data-el="bant"]', { opacity: 0, y: 30, stagger: 0.06 }, 0.2)
      .from('[data-el="rozet"]', { opacity: 0, scale: 0.8 }, 0.45)
      .to(
        '[data-el="bant"], [data-el="rozet"]',
        { opacity: 0, y: -20, duration: 0.1, ease: 'power2.in' },
        0.88,
      );
  });

  return (
    <SceneOverlay ref={root}>
      <div className="absolute inset-x-0 top-20 flex flex-col items-center gap-4 px-4 pr-12 md:top-28 md:gap-6 md:px-16 md:pr-48">
        <p
          data-el="rozet"
          className="flex items-center gap-2 rounded-xl bg-aku-green px-4 py-2 text-sm font-medium shadow-md md:text-base"
        >
          <Sparkles className="h-4 w-4" />
          Yapay zeka ayrıştırdı
        </p>
        <ul className="grid w-full grid-cols-3 gap-2 md:gap-6">
          {BANTLAR.map(({ ad, hat, Ikon }) => (
            <li
              key={ad}
              data-el="bant"
              className="flex flex-col items-center gap-1 rounded-xl border border-white/20 bg-aku-ink/85 px-2 py-3 text-center shadow-md md:rounded-2xl md:px-4 md:py-4"
            >
              <Ikon className="h-5 w-5 text-white/70 md:h-6 md:w-6" />
              <span className="text-xs leading-tight font-semibold md:text-lg">{ad}</span>
              <span className="hidden font-mono text-xs text-white/70 md:block">{hat}</span>
            </li>
          ))}
        </ul>
      </div>
      <SceneCaption no={scene.id} bolum="Moloz" baslik={scene.baslik} aciklama={scene.aciklama} />
    </SceneOverlay>
  );
}
