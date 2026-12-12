'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { LoaderCircle, RotateCcw, Sparkles, TriangleAlert } from 'lucide-react';
import { Kart } from '@/components/ui';

type Durum<T> =
  | { tur: 'bos' }
  | { tur: 'yukleniyor' }
  | { tur: 'hata'; mesaj: string }
  | { tur: 'sonuc'; veri: T };

type Govde = FormData | object;

const GENEL_HATA = 'Yapay zeka şu an yanıt veremedi.';

/** Bir AI route'una istek atar; yükleniyor, hata ve sonuç durumlarını yönetir. */
export function useAI<T>(yol: string) {
  const [durum, setDurum] = useState<Durum<T>>({ tur: 'bos' });
  const sonGovde = useRef<Govde | null>(null);

  const calistir = useCallback(
    async (govde: Govde): Promise<T | null> => {
      sonGovde.current = govde;
      setDurum({ tur: 'yukleniyor' });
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
          return null;
        }
        setDurum({ tur: 'sonuc', veri: veri as T });
        return veri as T;
      } catch {
        setDurum({ tur: 'hata', mesaj: 'Bağlantı kurulamadı.' });
        return null;
      }
    },
    [yol],
  );

  const tekrar = useCallback(() => {
    if (sonGovde.current) void calistir(sonGovde.current);
  }, [calistir]);

  return { durum, calistir, tekrar };
}

interface SonucAlaniProps<T> {
  durum: Durum<T>;
  tekrar: () => void;
  /** Henüz istek yokken gösterilen ipucu */
  ipucu: string;
  children: (veri: T) => ReactNode;
}

/** Sonuç sütunu: boş, yükleniyor, "Tekrar dene" ve sonuç durumları. */
export function SonucAlani<T>({ durum, tekrar, ipucu, children }: SonucAlaniProps<T>) {
  if (durum.tur === 'sonuc') return <div aria-live="polite">{children(durum.veri)}</div>;

  if (durum.tur === 'yukleniyor') {
    return (
      <Kart className="flex flex-col gap-5" mesgul>
        <p role="status" className="flex items-center gap-2 text-sm font-medium text-aku-green">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Yapay zeka analiz ediyor…
        </p>
        <div className="h-14 w-40 animate-pulse rounded-xl bg-aku-ink/10" />
        <div className="flex flex-col gap-3">
          <div className="h-3 w-full animate-pulse rounded-full bg-aku-ink/10" />
          <div className="h-3 w-5/6 animate-pulse rounded-full bg-aku-ink/10" />
          <div className="h-3 w-2/3 animate-pulse rounded-full bg-aku-ink/10" />
        </div>
      </Kart>
    );
  }

  if (durum.tur === 'hata') {
    return (
      <Kart className="flex flex-col items-start gap-4">
        <p role="alert" className="flex items-center gap-2 font-medium text-aku-tomato">
          <TriangleAlert className="h-5 w-5" />
          {durum.mesaj}
        </p>
        <p className="text-sm text-aku-ink/70">
          Girdiğin veri duruyor; aynı istek yeniden gönderilir.
        </p>
        <button
          type="button"
          onClick={tekrar}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-aku-green px-4 py-2 font-medium text-white transition-colors hover:bg-aku-green-dark"
        >
          <RotateCcw className="h-4 w-4" />
          Tekrar dene
        </button>
      </Kart>
    );
  }

  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-aku-ink/20 p-6 text-center">
      <Sparkles className="h-6 w-6 text-aku-rubble" />
      <p className="max-w-xs text-sm text-aku-ink/70">{ipucu}</p>
    </div>
  );
}

/** Formların ortak düğmeleri: gönder ve "Örnek veriyle dene". */
export function FormDugmeleri({
  gonderMetni,
  mesgul,
  ornek,
}: {
  gonderMetni: string;
  mesgul: boolean;
  ornek: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        disabled={mesgul}
        className="flex cursor-pointer items-center gap-2 rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white transition-colors hover:bg-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Sparkles className="h-4 w-4" />
        {gonderMetni}
      </button>
      <button
        type="button"
        disabled={mesgul}
        onClick={ornek}
        className="cursor-pointer rounded-xl border border-aku-ink/20 px-5 py-2.5 font-medium transition-colors hover:bg-aku-ink/5 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Örnek veriyle dene
      </button>
    </div>
  );
}
