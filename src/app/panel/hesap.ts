import { sayi } from '@/components/ui';
import { dozuSinirla, katmanKalinligiCm } from '@/app/simulasyon/model';
import type { KompostSonuc, MolozSonuc, ToprakGirdi, ToprakSonuc } from '@/lib/schemas';

// Tarlanın tipi ve saf hesapları. 'use client' değil: sunucuda da (ana sayfa, kayıtlı örnek) çalışır.

// ───────── Sözleşme ─────────

export type Adim = 'moloz' | 'toprak' | 'kompost' | 'dongu';
export type AdimDurumu = 'bos' | 'calisiyor' | 'hazir' | 'hata';
export type OlcumAsamasi = 'moloz-sonrasi' | 'kompost-sonrasi' | 'serbest';

export interface Olcum {
  no: number;
  saat: string;
  asama: OlcumAsamasi;
  girdi: ToprakGirdi;
  sonuc: ToprakSonuc;
}

export interface Tarla {
  /** Senaryo girdileri; arayüzde "Örnek tarla" olarak etiketlenir. */
  ad: string;
  alanDonum: number;
  molozTon: number;
  moloz: MolozSonuc | null;
  /** En yeni ölçüm başta. */
  olcumler: Olcum[];
  kompost: KompostSonuc | null;
  /** "Örnek tarlayla başla" ile açılır. */
  otomatik: boolean;
  durum: Record<'moloz' | 'toprak' | 'kompost', AdimDurumu>;
}

// ───────── Saf hesaplar (yapay zeka değil, kod) ─────────
// Gereken girdi yoksa null döner.

const pozitif = (n: number) => Number.isFinite(n) && n > 0;

/** En eski ölçüm. */
export const ilkOlcum = (t: Tarla): Olcum | null => t.olcumler.at(-1) ?? null;

/** En yeni ölçüm. */
export const sonOlcum = (t: Tarla): Olcum | null => t.olcumler[0] ?? null;

/** Malzeme başına ton: tahminiTon × oran / 100. */
export function urunTonlari(t: Tarla): { hat: string; urun: string; ton: number }[] | null {
  if (!t.moloz) return null;
  const toplamTon =
    Number.isFinite(t.moloz.tahminiTon) && t.moloz.tahminiTon >= 0
      ? t.moloz.tahminiTon
      : t.molozTon;
  if (!Number.isFinite(toplamTon) || toplamTon < 0) return null;
  return t.moloz.malzemeler.map((m) => ({
    hat: m.hat,
    urun: m.urun,
    ton: (toplamTon * m.oran) / 100,
  }));
}

/** Ürüne giden toplam ton: bertaraf hattı hariç `urunTonlari` toplamı. */
export function uruneGidenTon(t: Tarla): number | null {
  const satirlar = urunTonlari(t);
  if (!satirlar) return null;
  return satirlar.filter((s) => s.hat !== 'bertaraf').reduce((top, s) => top + s.ton, 0);
}

/** Bertaraf hattına giden ton. */
export function bertarafTon(t: Tarla): number | null {
  const satirlar = urunTonlari(t);
  if (!satirlar) return null;
  return satirlar.filter((s) => s.hat === 'bertaraf').reduce((top, s) => top + s.ton, 0);
}

/** İlk ölçümün kompost dozu (ton/dönüm), 50–100 cm katmana karşılık gelen 275–550 aralığına çekilmiş. */
export function ilkKompostDozu(t: Tarla): number | null {
  const doz = ilkOlcum(t)?.sonuc.kompostDozu.tonDonum;
  return doz !== undefined && Number.isFinite(doz) ? dozuSinirla(doz) : null;
}

/** İlk ölçümün kompost dozu (ton/dönüm) × alan (dönüm). */
export function kompostIhtiyaciTon(t: Tarla): number | null {
  const doz = ilkKompostDozu(t);
  if (doz === null || !pozitif(t.alanDonum)) return null;
  return doz * t.alanDonum;
}

/** İlk ölçümün dozundan serilecek kompost katmanı (cm); simülasyon modelinin yoğunluğuyla. */
export function kompostKatmanCm(t: Tarla): number | null {
  const doz = ilkKompostDozu(t);
  return doz !== null ? katmanKalinligiCm(doz) : null;
}

/** Katman kalınlığı (cm), Türkçe ondalıkla: ince katmanlarda iki basamak. */
export const katmanSayisi = (cm: number): string => sayi(cm, cm < 1 ? 2 : 1);

/** Planın beklenen sonucu: ilk skor → plan sonrası örnek ölçümün skoru, süre `ekimeKalanHafta`. */
export function beklenenSaglik(t: Tarla): { once: number; sonra: number; hafta: number } | null {
  const ilk = ilkOlcum(t);
  const sonra = t.olcumler.find((o) => o.asama === 'kompost-sonrasi');
  const hafta = ekimeKalanHafta(t);
  if (!ilk || !sonra || hafta === null) return null;
  return { once: ilk.sonuc.saglikSkoru, sonra: sonra.sonuc.saglikSkoru, hafta };
}

/** Aylık kompost (kg) / toplama günü / 1000. */
export function gunlukKompostTon(t: Tarla): number | null {
  if (!t.kompost || !pozitif(t.kompost.girdi.toplamaGunu)) return null;
  return t.kompost.aylikKompostKg / t.kompost.girdi.toplamaGunu / 1000;
}

/** Tarlanın ihtiyacını karşılamak için gereken toplama günü: ceil(ihtiyaç / günlük). */
export function gerekliToplamaGunu(t: Tarla): number | null {
  const ihtiyac = kompostIhtiyaciTon(t);
  const gunluk = gunlukKompostTon(t);
  if (ihtiyac === null || gunluk === null || !pozitif(gunluk)) return null;
  return Math.ceil(ihtiyac / gunluk);
}

const EN_AZ_IYILESME_HAFTA = 52;

/** Süre (hafta) → yıl, en yakın yarım yıla yuvarlanmış, en az 1. */
export const yilYuvarla = (hafta: number): number => Math.max(1, Math.round((hafta / 52) * 2) / 2);

/** Süreyi yıl olarak, en yakın yarım yıla yuvarlayıp Türkçe yazar: 1, 1,5, 2 (en az 1). */
export function yilSayisi(hafta: number): string {
  const yil = yilYuvarla(hafta);
  return sayi(yil, Number.isInteger(yil) ? 0 : 1);
}

/** Gün sayısı; bir yılı aşınca yanında yıl karşılığı da yazılır. */
export const gunMetni = (gun: number): string =>
  gun >= 365 ? `${sayi(gun)} gün (yaklaşık ${yilSayisi(gun / 7)} yıl)` : `${sayi(gun)} gün`;

/** max(ilk ölçümün ekime hazır haftası, (toplama günü + olgunlaşma günü) / 7), yukarı yuvarlanır, en az 52. */
export function ekimeKalanHafta(t: Tarla): number | null {
  const ilk = ilkOlcum(t);
  const gun = gerekliToplamaGunu(t);
  if (!ilk || gun === null || !t.kompost) return null;
  // Molozdan zarar görmüş toprak bir yıldan kısa sürede sağlığına kavuşmaz; model kısa söylese de alt sınır.
  return Math.ceil(
    Math.max(EN_AZ_IYILESME_HAFTA, ilk.sonuc.ekimeHazir.hafta, (gun + t.kompost.sureGun) / 7),
  );
}

/** Döngüde sırayla tamamlanan adım sayısı: 1 moloz, 2 ilk ölçüm, 3 kompost planı, 4 kompost sonrası ölçüm. */
export function donguIlerleme(t: Tarla): 0 | 1 | 2 | 3 | 4 {
  if (!t.moloz) return 0;
  if (t.olcumler.length === 0) return 1;
  if (!t.kompost) return 2;
  if (!t.olcumler.some((o) => o.asama === 'kompost-sonrasi')) return 3;
  return 4;
}
