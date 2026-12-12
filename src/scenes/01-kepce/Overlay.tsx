'use client';

import { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { SceneOverlay, useSceneTimeline } from '@/components/film';
import scene from './scene';

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    // Açılış: metin ilk karede görünür, scroll başlayınca ipucu kaybolur.
    tl.to('[data-el="kaydir"]', { opacity: 0, duration: 0.08 }, 0.04).to(
      '[data-el="hero"]',
      { opacity: 0, y: -40, duration: 0.12, ease: 'power2.in' },
      0.86,
    );
  });

  return (
    <SceneOverlay ref={root}>
      <div
        data-el="hero"
        className="absolute inset-x-0 bottom-0 flex flex-col gap-4 px-6 pr-14 pb-24 md:gap-6 md:px-16 md:pr-48 md:pb-28"
      >
        <p className="font-mono text-xs tracking-widest text-white/70 uppercase">
          Takım AKU · Gençlik 2053 Hackathon
        </p>
        <h1 className="text-5xl leading-none font-semibold tracking-tight md:text-8xl">
          {scene.baslik}
        </h1>
        <p className="max-w-2xl text-lg text-white/85 md:text-2xl">{scene.aciklama}</p>
      </div>
      <p
        data-el="kaydir"
        className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2 font-mono text-xs tracking-widest text-white/70 uppercase md:bottom-10"
      >
        <ChevronDown className="h-4 w-4" />
        Filmi başlatmak için kaydır
      </p>
    </SceneOverlay>
  );
}
