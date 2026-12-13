'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Bekleme, gelis } from './hareket';
import { useTarlaVarsa } from './tarla';

export type Durum<T> =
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

/** Yanıtın kaynağı: yapay zekanın devrede olduğu yer yeşil. */
export function YzNotu({ sureMs, kayitli }: { sureMs?: number; kayitli?: boolean }) {
  return (
    <p className="text-sm font-medium text-aku-green-dark">
      {kayitli
        ? 'Kayıtlı örnek yanıt'
        : sureMs !== undefined
          ? `Yapay zeka yanıtı, ${Math.max(1, Math.round(sureMs / 1000))} sn`
          : 'Yapay zeka yanıtı'}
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

interface SonucAlaniProps<T> {
  durum: Durum<T>;
  tekrar: () => void;
  /** Beklerken: ilki gönderim (kesin), ikincisi modelin işi. */
  adimlar: [string, string];
  children: (veri: T, sureMs: number) => ReactNode;
}

/** Sonuç yeri: beklerken ilerleme, hatada "Tekrar dene", gelince sonuç. İstek yokken boş. */
export function SonucAlani<T>({ durum, tekrar, adimlar, children }: SonucAlaniProps<T>) {
  if (durum.tur === 'yukleniyor') return <Bekleme adimlar={adimlar} />;
  if (durum.tur === 'hata') return <Hata mesaj={durum.mesaj} tekrar={tekrar} />;
  if (durum.tur === 'sonuc') {
    return (
      <div aria-live="polite" className={`min-w-0 ${gelis}`}>
        {children(durum.veri, durum.sureMs)}
      </div>
    );
  }
  return null;
}
