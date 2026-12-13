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
import { ORNEK_TARLA } from '@/lib/ornek-dongu';
import type { KompostSonuc, MolozSonuc } from '@/lib/schemas';
import type { Adim, AdimDurumu, Olcum, Tarla } from './hesap';

// ───────── Sözleşme ─────────

export interface TarlaApi {
  tarla: Tarla;
  /** Son "canlı çalıştır" öncesindeki tarla: yeni sonuçlar gelene kadar soluk gösterilir. */
  onceki: Tarla | null;
  /** Kullanıcı yeni fotoğraf seçti, henüz analiz edilmedi: mevcut sonuçlar soluk gösterilir. */
  secimVar: boolean;
  secimBildir(var_: boolean): void;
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

/** İlk açılış: kayıtlı örnek döngü, dört adım da sonuçlu (model çağrılmaz). */
const BASLANGIC: Tarla = ORNEK_TARLA;

const TarlaBaglami = createContext<TarlaApi | null>(null);

function simdi(): string {
  return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export function TarlaSaglayici({ children }: { children: ReactNode }): JSX.Element {
  const [tarla, setTarla] = useState<Tarla>(BASLANGIC);
  const [onceki, setOnceki] = useState<Tarla | null>(null);
  const [secimVar, secimBildir] = useState(false);

  const molozKaydet = useCallback((s: MolozSonuc) => {
    // otomatik: başarılı moloz analizi (yüklenen ya da örnek foto) kalan adımları kendiliğinden başlatır.
    setTarla((t) => ({
      ...t,
      moloz: s,
      molozTon: s.tahminiTon,
      otomatik: true,
      durum: { ...t.durum, moloz: 'hazir' },
    }));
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
    setOnceki(tarla);
    secimBildir(false);
    setTarla((t) => ({
      ...t,
      moloz: null,
      olcumler: [],
      kompost: null,
      otomatik: true,
      durum: BOS_DURUM,
    }));
  }, [tarla]);

  const sifirla = useCallback(() => setTarla(BASLANGIC), []);

  const git = useCallback((a: Adim) => {
    window.location.hash = a;
  }, []);

  const api = useMemo<TarlaApi>(
    () => ({
      tarla,
      onceki,
      secimVar,
      secimBildir,
      molozKaydet,
      olcumEkle,
      kompostKaydet,
      durumBildir,
      ayarla,
      ornekBaslat,
      sifirla,
      git,
    }),
    [tarla, onceki, secimVar, molozKaydet, olcumEkle, kompostKaydet, durumBildir, ayarla, ornekBaslat, sifirla, git],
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
