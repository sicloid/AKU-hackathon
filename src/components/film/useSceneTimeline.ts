'use client';

import { useContext, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { FilmContext, SceneContext } from './context';

gsap.registerPlugin(useGSAP);
gsap.config({ nullTargetWarn: false });

/**
 * Sahnenin scroll aralığına bağlı, scrub'lanan bir GSAP timeline verir.
 *
 * Zaman ekseni sahnenin kendisidir: 0 = sahnenin başı, 1 = sonu.
 * Konum parametresi bu eksendedir (`0.8` = sahnenin %80'i); tween'lerin
 * varsayılan süresi 0.2'dir (sahnenin %20'si). Seçiciler `ref` köküne göre çalışır.
 */
export function useSceneTimeline(
  ref: RefObject<HTMLElement | null>,
  build: (tl: gsap.core.Timeline) => void,
) {
  const film = useContext(FilmContext);
  const sahneId = useContext(SceneContext);

  useGSAP(
    () => {
      if (!film || !sahneId) return;
      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.2, ease: 'power2.out' },
      });
      build(tl);
      // Timeline'ı tam 0–1 aralığına oturt ki konumlar sahne yüzdesi olsun.
      const sure = tl.duration();
      if (sure < 1) tl.to({}, { duration: 1 - sure }, sure);
      return film.timelineKaydet(sahneId, tl);
    },
    { scope: ref, dependencies: [film, sahneId] },
  );
}

interface SayacAyari {
  bas?: number;
  son: number;
  /** Ondalık basamak sayısı */
  ondalik?: number;
  /** Sahne ekseninde başlangıç (0–1) */
  konum?: number;
  /** Sahne ekseninde süre (0–1) */
  sure?: number;
}

/** Scroll ile sayan sayı. `hedef` öğesinin metnini Türkçe biçimli sayıyla günceller. */
export function sayac(
  tl: gsap.core.Timeline,
  hedef: Element | null | undefined,
  { bas = 0, son, ondalik = 0, konum = 0.1, sure = 0.6 }: SayacAyari,
) {
  if (!hedef) return tl;
  const durum = { v: bas };
  const yaz = () => {
    hedef.textContent = durum.v.toLocaleString('tr-TR', {
      minimumFractionDigits: ondalik,
      maximumFractionDigits: ondalik,
    });
  };
  yaz();
  return tl.fromTo(
    durum,
    { v: bas },
    { v: son, duration: sure, ease: 'none', onUpdate: yaz },
    konum,
  );
}

/** Standart başlık akışı: etiket, başlık ve açıklama girer; sahne sonunda çıkar. */
export function metinAkisi(tl: gsap.core.Timeline, { cikis = true } = {}) {
  tl.from('[data-el="etiket"]', { opacity: 0, y: 20 }, 0.04)
    .from('[data-el="baslik"]', { opacity: 0, y: 40 }, 0.07)
    .from('[data-el="aciklama"]', { opacity: 0, y: 30 }, 0.13);
  if (cikis) {
    tl.to(
      '[data-el="etiket"], [data-el="baslik"], [data-el="aciklama"]',
      { opacity: 0, y: -30, duration: 0.1, ease: 'power2.in' },
      0.88,
    );
  }
  return tl;
}
