'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Bekleme, gelis } from './hareket';
import { useTarlaVarsa } from './tarla';
import type { YuklemeAnimasyonTuru } from './YuklemeAnimasyonu';

type Durum<T> =
  | { tur: 'bos' }
  | { tur: 'yukleniyor' }
  | { tur: 'hata'; mesaj: string }
  | { tur: 'sonuc'; veri: T; sureMs: number };

type Govde = FormData | object;

const GENEL_HATA = 'Yapay zekadan yanıt alınamadı.';

/**
 * Bir AI route'una istek atar; yükleniyor, hata ve sonuç durumlarını yönetir.
 * `adim` verilirse durum tarla bağlamına da bildirilir (calisiyor / hazir / hata).
 */
export function useAI<T>(yol: string, adim?: 'moloz' | 'toprak' | 'kompost') {
  const [durum, setDurum] = useState<Durum<T>>({ tur: 'bos' });
  const sonGovde = useRef<Govde | null>(null);
  const durumBildir = useTarlaVarsa()?.durumBildir;
  const bildir = useCallback(
    (d: 'calisiyor' | 'hazir' | 'hata') => {
      if (adim && durumBildir) durumBildir(adim, d);
    },
    [adim, durumBildir],
  );

  const calistir = useCallback(
    async (govde: Govde): Promise<T | null> => {
      sonGovde.current = govde;
      const basla = performance.now();
      setDurum({ tur: 'yukleniyor' });
      bildir('calisiyor');
      try {
        const yanit = await fetch(yol, {
          method: 'POST',
          ...(govde instanceof FormData
            ? { body: govde }
            : { body: JSON.stringify(govde), headers: { 'Content-Type': 'application/json' } }),
        });
        const veri: unknown = await yanit.json().catch(() => null);
        if (!yanit.ok || veri === null) {
          const mesaj =
            veri && typeof veri === 'object' && 'hata' in veri && typeof veri.hata === 'string'
              ? veri.hata
              : GENEL_HATA;
          setDurum({ tur: 'hata', mesaj });
          bildir('hata');
          return null;
        }
        setDurum({ tur: 'sonuc', veri: veri as T, sureMs: performance.now() - basla });
        bildir('hazir');
        return veri as T;
      } catch {
        setDurum({ tur: 'hata', mesaj: 'Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.' });
        bildir('hata');
        return null;
      }
    },
    [yol, bildir],
  );

  const tekrar = useCallback(
    (): Promise<T | null> => (sonGovde.current ? calistir(sonGovde.current) : Promise.resolve(null)),
    [calistir],
  );

  return { durum, calistir, tekrar };
}

/** Canlı yapay zeka yanıtı: küçük yeşil işaret ve süre. Kayıtlı örnekte gösterilmez. */
export function YzNotu({ sureMs }: { sureMs?: number }) {
  if (sureMs === undefined) return null;
  return (
    <p className="flex items-center gap-2 text-xs font-medium text-aku-green-dark">
      <span aria-hidden className="h-2 w-2 rounded-full bg-aku-green" />
      yapay zeka · {Math.max(1, Math.round(sureMs / 1000))} sn
    </p>
  );
}

/** Hata: ne olduğu ve tek düğme. */
export function Hata({ mesaj, tekrar }: { mesaj: string; tekrar: () => void }) {
  return (
    <div className={`flex flex-col items-start gap-3 ${gelis}`}>
      <p role="alert" className="flex items-start gap-2 font-semibold">
        <TriangleAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-aku-soil" />
        {mesaj}
      </p>
      <button
        type="button"
        onClick={tekrar}
        className="min-h-11 cursor-pointer rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark"
      >
        Tekrar dene
      </button>
    </div>
  );
}

/**
 * Adımın sonuç yeri: beklerken ilerleme, hatada "Tekrar dene"; altında sonuç (tarladaki veri).
 * soluk: sonuç önceki çalıştırmadan ya da henüz analiz edilmemiş bir seçimden; yenisi gelince netleşir.
 */
export function Durumlu<T>({
  durum,
  tekrar,
  soluk = false,
  animasyon,
  children,
}: {
  durum: Durum<T>;
  tekrar: () => void;
  soluk?: boolean;
  animasyon?: YuklemeAnimasyonTuru;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      {durum.tur === 'yukleniyor' && <Bekleme animasyon={animasyon} />}
      {durum.tur === 'hata' && <Hata mesaj={durum.mesaj} tekrar={tekrar} />}
      {children && (
        <div className={`transition-opacity duration-500 ${soluk ? 'opacity-35' : ''}`}>{children}</div>
      )}
    </div>
  );
}

/** Canlı yanıtın süresi; kayıtlı örnekte yok. */
export const yanitSuresi = <T,>(durum: Durum<T>) => (durum.tur === 'sonuc' ? durum.sureMs : undefined);
