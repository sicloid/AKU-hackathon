import type { ToprakGirdi } from '@/lib/schemas';

/** Panelde sayıların ve ölçüm adlarının yazımı. */

/** Sayı, en çok `enCok` ondalıkla; ondalık kısmı sıfırsa yazılmaz (100 cm, 90,9 cm). */
export const yaz = (n: number, enCok = 0) =>
  n.toLocaleString('tr-TR', { maximumFractionDigits: enCok });

/** Katman kalınlığı (cm): tam sayı (simülasyonla aynı); 1 cm altında iki ondalık. */
export const katmanYaz = (cm: number) => yaz(cm, cm < 1 ? 2 : 0);

/** Ton: 10'un altında ondalık basamak sayısı (küçük nesnelerde 0,05 gibi değerler kaybolmaz). */
export const tonOndalik = (n: number) =>
  n > 0 && n < 0.1 ? 3 : n > 0 && n < 1 ? 2 : n > 0 && n < 10 ? 1 : 0;

/** Skor → durum etiketi (üç sayfada aynı). */
export const durumEtiketi = (skor: number) => (skor >= 70 ? 'Tarıma elverişli' : 'Tarıma elverişli değil');

/** Skor → dolan çubuğun rengi: 70 ve üstü yeşil, 40–69 toprak, altı mürekkep. */
export const skorRengi = (skor: number): 'yesil' | 'toprak' | 'murekkep' =>
  skor >= 70 ? 'yesil' : skor >= 40 ? 'toprak' : 'murekkep';

export interface AlanTanimi {
  ad: keyof ToprakGirdi;
  etiket: string;
  birim: string;
  ondalik: number;
}

/** Ekranda gösterilen ölçümler. Asbest yalnızca moloz adımında risk olarak görünür. */
export const ALANLAR: AlanTanimi[] = [
  { ad: 'ph', etiket: 'pH', birim: '', ondalik: 1 },
  { ad: 'nem', etiket: 'Nem', birim: '%', ondalik: 0 },
  { ad: 'sicaklik', etiket: 'Sıcaklık', birim: '°C', ondalik: 1 },
  { ad: 'organikMadde', etiket: 'Organik madde', birim: '%', ondalik: 1 },
];

export function degerBicimle(alan: AlanTanimi, deger: number): string {
  const metin = yaz(deger, alan.ondalik);
  if (alan.birim === '%') return `%${metin}`;
  if (alan.birim) return `${metin} ${alan.birim}`;
  return metin;
}
