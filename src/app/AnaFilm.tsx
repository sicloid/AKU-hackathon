'use client';

import { FilmStage, SmoothScroll, type Manifestler } from '@/components/film';
import { sahneler } from '@/scenes';

/** Sahne listesini (client bileşenleri) film motoruna bağlar. */
export default function AnaFilm({ manifestler }: { manifestler: Manifestler }) {
  return (
    <SmoothScroll>
      <FilmStage sahneler={sahneler} manifestler={manifestler} />
    </SmoothScroll>
  );
}
