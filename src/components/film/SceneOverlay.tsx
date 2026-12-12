'use client';

import { useContext, useSyncExternalStore, type ReactNode, type Ref } from 'react';
import { FilmContext, SceneContext } from './context';

const bosAbone = () => () => {};

interface SceneOverlayProps {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
  /** Okunurluk için alttan yukarı karartma. Varsayılan açık. */
  karartma?: boolean;
}

/**
 * Sahne katmanının kökü. Canvas'ın üstüne tam ekran oturur; sahne aktif değilken
 * görünmez ve tıklanamaz. Tıklanabilir öğelere `pointer-events-auto` ver.
 */
export function SceneOverlay({ ref, children, karartma = true }: SceneOverlayProps) {
  const film = useContext(FilmContext);
  const sahneId = useContext(SceneContext);
  const aktifId = useSyncExternalStore(
    film ? film.abone : bosAbone,
    () => (film ? film.aktifId() : null),
    () => (film ? film.ilkId() : null),
  );
  const aktif = aktifId === sahneId;

  return (
    <div
      ref={ref}
      data-sahne={sahneId}
      aria-hidden={!aktif}
      className={`pointer-events-none absolute inset-0 text-white ${aktif ? 'visible' : 'invisible'}`}
    >
      {karartma && (
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-aku-ink/85 to-transparent" />
      )}
      {children}
    </div>
  );
}

interface SceneCaptionProps {
  /** Sahne numarası: '03' */
  no: string;
  /** Bölüm etiketi: 'Moloz' */
  bolum: string;
  baslik: string;
  aciklama: string;
  children?: ReactNode;
}

/** Standart sol alt başlık bloğu. `metinAkisi(tl)` ile birlikte kullanılır. */
export function SceneCaption({ no, bolum, baslik, aciklama, children }: SceneCaptionProps) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 px-6 pr-14 pb-10 md:gap-4 md:px-16 md:pr-48 md:pb-16">
      <p data-el="etiket" className="font-mono text-xs tracking-widest text-white/70 uppercase">
        {no} · {bolum}
      </p>
      <h2
        data-el="baslik"
        className="max-w-3xl text-3xl leading-tight font-semibold tracking-tight text-balance md:text-6xl"
      >
        {baslik}
      </h2>
      <p data-el="aciklama" className="max-w-xl text-base text-white/85 md:text-xl">
        {aciklama}
      </p>
      {children}
    </div>
  );
}
