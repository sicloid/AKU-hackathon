'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, LoaderCircle, RotateCcw, Sparkles, TriangleAlert } from 'lucide-react';
import { Kart } from '@/components/ui';
import { useTarlaVarsa, type Adim } from './tarla';

type Durum<T> =
  | { tur: 'bos' }
  | { tur: 'yukleniyor' }
  | { tur: 'hata'; mesaj: string }
  | { tur: 'sonuc'; veri: T; sureMs: number };

type Govde = FormData | object;

const GENEL_HATA = 'Yapay zeka şu an yanıt veremedi.';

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
        setDurum({ tur: 'hata', mesaj: 'Bağlantı kurulamadı.' });
        bildir('hata');
        return null;
      }
    },
    [yol, bildir],
  );

  const tekrar = useCallback(() => {
    if (sonGovde.current) void calistir(sonGovde.current);
  }, [calistir]);

  return { durum, calistir, tekrar };
}

const VARSAYILAN_ADIMLAR = [
  'Veri yapay zekaya gönderildi',
  'Model veriyi inceliyor',
  'Yanıt hazırlanıyor ve doğrulanıyor',
];

/** Bekleme: yapay zekanın ne yaptığını adım adım ve geçen süreyle gösterir. */
function Bekleme({ adimlar }: { adimlar: string[] }) {
  const [saniye, setSaniye] = useState(0);
  useEffect(() => {
    const sayac = window.setInterval(() => setSaniye((s) => s + 1), 1000);
    return () => window.clearInterval(sayac);
  }, []);
  // Yanıtlar genelde 10–20 saniyede gelir; adım 5 saniyede bir ilerler, son adım yanıt gelene kadar açık kalır.
  const aktif = Math.min(adimlar.length - 1, Math.floor(saniye / 5));

  return (
    <Kart className="flex flex-col gap-5" mesgul>
      <div className="flex items-baseline justify-between gap-3">
        <p role="status" className="font-semibold text-aku-green">
          Yapay zeka çalışıyor
        </p>
        <p className="font-mono text-sm text-aku-ink/60 tabular-nums">{saniye} sn</p>
      </div>
      <ol className="flex flex-col gap-3">
        {adimlar.map((adim, i) => (
          <li
            key={adim}
            className={`flex items-center gap-3 ${i > aktif ? 'text-aku-ink/40' : ''}`}
          >
            {i < aktif ? (
              <Check className="h-4 w-4 text-aku-green" />
            ) : i === aktif ? (
              <LoaderCircle className="h-4 w-4 animate-spin text-aku-green" />
            ) : (
              <span className="h-4 w-4 rounded-full border border-aku-ink/20" />
            )}
            {adim}
          </li>
        ))}
      </ol>
      <p className="text-sm text-aku-ink/60">Yanıt genelde 10–20 saniyede gelir.</p>
    </Kart>
  );
}

interface SonucAlaniProps<T> {
  durum: Durum<T>;
  tekrar: () => void;
  /** Beklerken gösterilen adımlar; verilmezse genel adımlar kullanılır. */
  adimlar?: string[];
  /** Henüz istek yokken gösterilen ipucu */
  ipucu: string;
  children: (veri: T) => ReactNode;
  /** Sonucun sonunda gösterilen "sonraki adım" düğmesi; tıklanınca o adıma gider. */
  sonraki?: { etiket: string; adim: Adim };
  /** 'yz' (varsayılan): yanıt süresi gösterilir. 'kayitli': kayıtlı örnek yanıt, süre iddiası yok. */
  kaynak?: 'yz' | 'kayitli';
}

/** Sonuç sütunu: boş, yükleniyor, "Tekrar dene" ve sonuç durumları. */
export function SonucAlani<T>({
  durum,
  tekrar,
  adimlar = VARSAYILAN_ADIMLAR,
  ipucu,
  children,
  sonraki,
  kaynak = 'yz',
}: SonucAlaniProps<T>) {
  const git = useTarlaVarsa()?.git;

  if (durum.tur === 'sonuc') {
    return (
      <div aria-live="polite" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {kaynak === 'yz' ? (
            <p className="flex items-center gap-2 text-sm font-medium text-aku-green">
              <Sparkles className="h-4 w-4" />
              Yapay zeka {(durum.sureMs / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}{' '}
              saniyede yanıtladı
            </p>
          ) : (
            <p className="text-sm font-medium text-aku-ink/70">Kayıtlı örnek yanıt</p>
          )}
          <button
            type="button"
            onClick={tekrar}
            className="flex cursor-pointer items-center gap-1.5 text-sm font-medium underline underline-offset-4"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Yeniden üret
          </button>
        </div>
        {children(durum.veri)}
        <p className="text-xs text-aku-ink/60">
          Bu bir yapay zeka tahminidir. Sahada karar vermeden önce ölçümle ve uzmanla doğrulayın.
        </p>
        {sonraki && (
          <button
            type="button"
            onClick={() => {
              if (git) git(sonraki.adim);
              else window.location.hash = sonraki.adim;
            }}
            className="flex cursor-pointer items-center gap-2 self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white transition-colors hover:bg-aku-green-dark"
          >
            {sonraki.etiket}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  if (durum.tur === 'yukleniyor') return <Bekleme adimlar={adimlar} />;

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
