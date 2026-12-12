'use client';

import { useRef } from 'react';
import { SceneCaption, SceneOverlay, metinAkisi, useSceneTimeline } from '@/components/film';
import scene from './scene';

export default function Overlay() {
  const root = useRef<HTMLDivElement>(null);

  useSceneTimeline(root, (tl) => {
    metinAkisi(tl);
  });

  return (
    <SceneOverlay ref={root}>
      <SceneCaption no={scene.id} bolum="Yemekten komposta" baslik={scene.baslik} aciklama={scene.aciklama} />
    </SceneOverlay>
  );
}
