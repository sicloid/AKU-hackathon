'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SceneOverlay, useSceneTimeline } from '@/components/film';
import scene from './scene';

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    // Kapanış: metin girer ve film bitene kadar ekranda kalır.
    tl.from('[data-el="etiket"]', { opacity: 0, y: 20 }, 0.2)
      .from('[data-el="baslik"]', { opacity: 0, y: 40 }, 0.25)
      .from('[data-el="aciklama"]', { opacity: 0, y: 30 }, 0.35)
      .from('[data-el="buton"]', { opacity: 0, y: 30 }, 0.5);
  });

  return (
    <SceneOverlay ref={root}>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 px-6 pr-14 pb-12 md:gap-6 md:px-16 md:pr-48 md:pb-20">
        <p data-el="etiket" className="font-mono text-xs tracking-widest text-white/70 uppercase">
          {scene.id} · Toprak
        </p>
        <h2
          data-el="baslik"
          className="text-4xl leading-none font-semibold tracking-tight md:text-8xl"
        >
          {scene.baslik}.
        </h2>
        <p data-el="aciklama" className="max-w-2xl text-lg text-white/85 md:text-2xl">
          {scene.aciklama}
        </p>
        <Link
          data-el="buton"
          href="/panel"
          className="pointer-events-auto flex items-center gap-2 rounded-xl bg-aku-tomato px-6 py-3 text-base font-semibold shadow-md md:px-8 md:py-4 md:text-lg"
        >
          Yapay zekayı dene
          <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </SceneOverlay>
  );
}
