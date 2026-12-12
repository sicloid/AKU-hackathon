import type { ComponentType } from 'react';

/** 'zincir': kareler önceki sahnenin devamı, efekt yok. 'kesme': kısa çapraz geçiş. */
export type Gecis = 'zincir' | 'kesme';

export type Bolum = 'moloz' | 'yemek' | 'toprak';

/** Her sahnenin `scene.ts` dosyasının dışa aktardığı nesne. */
export interface SceneConfig {
  /** İki haneli sahne numarası: '01' … '12' */
  id: string;
  /** Kısa sahne başlığı (en fazla 6 kelime) */
  baslik: string;
  /** Tek cümle. Az hareket (reduced motion) görünümünde başlığın altında gösterilir. */
  aciklama: string;
  /** Karelerin public altındaki yolu: '/film/01' */
  kareKlasoru: string;
  /** Sahnenin scroll uzunluğu, ekran yüksekliği cinsinden (1.5 = 150svh) */
  scrollUzunlugu: number;
  gecis: Gecis;
}

/** `src/scenes/index.ts` içindeki sıralı listenin elemanı. */
export interface Scene extends SceneConfig {
  bolum: Bolum;
  Overlay: ComponentType;
}

/** `npm run film:kareler` betiğinin yazdığı `public/film/NN/manifest.json`. */
export interface FilmManifest {
  kareSayisi: number;
  masaustu: { genislik: number; yukseklik: number };
  mobil: { genislik: number; yukseklik: number };
}

/** Sahne numarası → manifest. Kareleri olmayan sahne `null` (yer tutucu çizilir). */
export type Manifestler = Record<string, FilmManifest | null>;

export const BOLUM_ETIKETI: Record<Bolum, string> = {
  moloz: 'Moloz',
  yemek: 'Yemekten komposta',
  toprak: 'Toprak',
};
