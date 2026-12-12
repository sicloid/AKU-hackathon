'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import type { KompostSonuc, MolozSonuc, ToprakGirdi, ToprakSonuc } from '@/lib/schemas';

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

export interface TarlaApi {
  tarla: Tarla;
  molozKaydet(s: MolozSonuc): void;
  /** yerine: değiştirilecek ölçümün `no` değeri ("Yeniden üret" için). */
  olcumEkle(o: Omit<Olcum, 'no' | 'saat'>, yerine?: number): void;
  kompostKaydet(s: KompostSonuc): void;
  durumBildir(a: 'moloz' | 'toprak' | 'kompost', d: AdimDurumu): void;
  ayarla(p: Partial<Pick<Tarla, 'alanDonum' | 'molozTon'>>): void;
  /** Sonuçları sıfırlar, otomatik = true yapar. */
  ornekBaslat(): void;
  sifirla(): void;
  /** window.location.hash değerini adıma çevirir. */
  git(a: Adim): void;
}

// ───────── Durum ─────────

const BOS_DURUM: Tarla['durum'] = { moloz: 'bos', toprak: 'bos', kompost: 'bos' };

const BASLANGIC: Tarla = {
  ad: 'Örnek tarla',
  alanDonum: 5,
  molozTon: 400,
  moloz: null,
  olcumler: [],
  kompost: null,
  otomatik: false,
  durum: BOS_DURUM,
};

const TarlaBaglami = createContext<TarlaApi | null>(null);

function simdi(): string {
  return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function TarlaSaglayici({ children }: { children: ReactNode }): JSX.Element {
  const [tarla, setTarla] = useState<Tarla>(BASLANGIC);

  const molozKaydet = useCallback((s: MolozSonuc) => {
    setTarla((t) => ({ ...t, moloz: s, durum: { ...t.durum, moloz: 'hazir' } }));
  }, []);

  const olcumEkle = useCallback((o: Omit<Olcum, 'no' | 'saat'>, yerine?: number) => {
    const saat = simdi();
    setTarla((t) => {
      const durum = { ...t.durum, toprak: 'hazir' as const };
      if (yerine !== undefined && t.olcumler.some((x) => x.no === yerine)) {
        return {
          ...t,
          durum,
          olcumler: t.olcumler.map((x) => (x.no === yerine ? { ...o, no: yerine, saat } : x)),
        };
      }
      const no = t.olcumler.reduce((enBuyuk, x) => Math.max(enBuyuk, x.no), 0) + 1;
      return { ...t, durum, olcumler: [{ ...o, no, saat }, ...t.olcumler] };
    });
  }, []);

  const kompostKaydet = useCallback((s: KompostSonuc) => {
    setTarla((t) => ({ ...t, kompost: s, durum: { ...t.durum, kompost: 'hazir' } }));
  }, []);

  const durumBildir = useCallback((a: 'moloz' | 'toprak' | 'kompost', d: AdimDurumu) => {
    setTarla((t) => (t.durum[a] === d ? t : { ...t, durum: { ...t.durum, [a]: d } }));
  }, []);

  const ayarla = useCallback((p: Partial<Pick<Tarla, 'alanDonum' | 'molozTon'>>) => {
    setTarla((t) => ({ ...t, ...p }));
  }, []);

  const ornekBaslat = useCallback(() => {
    setTarla((t) => ({
      ...t,
      moloz: null,
      olcumler: [],
      kompost: null,
      otomatik: true,
      durum: BOS_DURUM,
    }));
  }, []);

  const sifirla = useCallback(() => setTarla(BASLANGIC), []);

  const git = useCallback((a: Adim) => {
    window.location.hash = a;
  }, []);

  const api = useMemo<TarlaApi>(
    () => ({
      tarla,
      molozKaydet,
      olcumEkle,
      kompostKaydet,
      durumBildir,
      ayarla,
      ornekBaslat,
      sifirla,
      git,
    }),
    [tarla, molozKaydet, olcumEkle, kompostKaydet, durumBildir, ayarla, ornekBaslat, sifirla, git],
  );

  return <TarlaBaglami.Provider value={api}>{children}</TarlaBaglami.Provider>;
}

/** Tarla durumu ve eylemleri. Sadece <TarlaSaglayici> içinde kullanılır. */
export function useTarla(): TarlaApi {
  const api = useContext(TarlaBaglami);
  if (!api) {
    throw new Error('useTarla, <TarlaSaglayici> içinde kullanılmalı (src/app/panel/Panel.tsx).');
  }
  return api;
}

/** Sağlayıcı yoksa null döner; useAI gibi sağlayıcısız da çalışması gereken yerler için. */
export function useTarlaVarsa(): TarlaApi | null {
  return useContext(TarlaBaglami);
}

// ───────── Saf hesaplar (yapay zeka değil, kod) ─────────
// Gereken girdi yoksa null döner.

const pozitif = (n: number) => Number.isFinite(n) && n > 0;

/** En eski ölçüm. */
export const ilkOlcum = (t: Tarla): Olcum | null => t.olcumler.at(-1) ?? null;

/** En yeni ölçüm. */
export const sonOlcum = (t: Tarla): Olcum | null => t.olcumler[0] ?? null;

/** Malzeme başına ton: molozTon × oran / 100. */
export function urunTonlari(t: Tarla): { hat: string; urun: string; ton: number }[] | null {
  if (!t.moloz || !pozitif(t.molozTon)) return null;
  return t.moloz.malzemeler.map((m) => ({
    hat: m.hat,
    urun: m.urun,
    ton: (t.molozTon * m.oran) / 100,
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

/** İlk ölçümün kompost dozu (ton/dönüm) × alan (dönüm). */
export function kompostIhtiyaciTon(t: Tarla): number | null {
  const ilk = ilkOlcum(t);
  if (!ilk || !pozitif(t.alanDonum)) return null;
  return ilk.sonuc.kompostDozu.tonDonum * t.alanDonum;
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

/** max(ilk ölçümün ekime hazır haftası, (toplama günü + olgunlaşma günü) / 7), yukarı yuvarlanır. */
export function ekimeKalanHafta(t: Tarla): number | null {
  const ilk = ilkOlcum(t);
  const gun = gerekliToplamaGunu(t);
  if (!ilk || gun === null || !t.kompost) return null;
  return Math.ceil(Math.max(ilk.sonuc.ekimeHazir.hafta, (gun + t.kompost.sureGun) / 7));
}

/** Döngüde sırayla tamamlanan adım sayısı: 1 moloz, 2 ilk ölçüm, 3 kompost planı, 4 kompost sonrası ölçüm. */
export function donguIlerleme(t: Tarla): 0 | 1 | 2 | 3 | 4 {
  if (!t.moloz) return 0;
  if (t.olcumler.length === 0) return 1;
  if (!t.kompost) return 2;
  if (!t.olcumler.some((o) => o.asama === 'kompost-sonrasi')) return 3;
  return 4;
}
