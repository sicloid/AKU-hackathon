'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, TriangleAlert } from 'lucide-react';
import { Kart } from '@/components/ui';
import { useTarlaVarsa, type Adim } from './tarla';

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

const VARSAYILAN_ADIMLAR = ['Veri gönderildi', 'Yapay zeka yanıtı hazırlıyor'];

/**
 * Bekleme: yalnızca bilinenleri söyler. İsteğin gönderildiği kesindir; modelin içinde ne kadar
 * ilerlediği bilinmez, bu yüzden sahte ilerleme yok: sadece geçen süre.
 */
function Bekleme({ adimlar }: { adimlar: string[] }) {
  const [saniye, setSaniye] = useState(0);
  useEffect(() => {
    const sayac = window.setInterval(() => setSaniye((s) => s + 1), 1000);
    return () => window.clearInterval(sayac);
  }, []);
  const [gonderildi, ...bekleyen] = adimlar;

  return (
    <Kart className="flex flex-col gap-3 border-t border-aku-ink/10 pt-5 lg:border-t-0 lg:pt-0" mesgul>
      <p role="status" className="font-semibold">
        Yanıt bekleniyor
      </p>
      <ul className="flex flex-col gap-1.5 text-sm">
        {gonderildi && (
          <li className="flex items-center gap-2">
            <Check aria-hidden className="h-4 w-4 text-aku-green" />
            {gonderildi}
          </li>
        )}
        {bekleyen.map((adim) => (
          <li key={adim} className="pl-6 text-aku-ink/60">
            {adim}
          </li>
        ))}
      </ul>
      <p className="text-sm text-aku-ink/70">
        <span className="font-mono tabular-nums">{saniye}</span> saniye geçti. Yanıt genelde 10–20
        saniyede gelir.
      </p>
    </Kart>
  );
}

interface SonucAlaniProps<T> {
  durum: Durum<T>;
  tekrar: () => void;
  /** Beklerken gösterilen adımlar: ilki gönderimdir (kesin), kalanlar modelin işi (süreye bağlanmaz). */
  adimlar?: string[];
  /** Henüz istek yokken gösterilen tek satır yönerge */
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
      <div
        aria-live="polite"
        className="flex min-w-0 flex-col gap-4 border-t border-aku-ink/10 pt-5 lg:border-t-0 lg:pt-0"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-sm text-aku-ink/70">
            {kaynak === 'yz'
              ? `Yapay zeka tahmini, ${Math.max(1, Math.round(durum.sureMs / 1000))} saniyede geldi.`
              : 'Kayıtlı örnek yanıt; model bu kez çağrılmadı.'}
          </p>
          <button
            type="button"
            onClick={tekrar}
            className="cursor-pointer text-sm font-medium text-aku-green-dark underline underline-offset-4 hover:text-aku-ink"
          >
            Yeniden üret
          </button>
        </div>
        {children(durum.veri)}
        {sonraki && (
          <button
            type="button"
            onClick={() => {
              if (git) git(sonraki.adim);
              else window.location.hash = sonraki.adim;
            }}
            className="cursor-pointer self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark"
          >
            {sonraki.etiket}
          </button>
        )}
      </div>
    );
  }

  if (durum.tur === 'yukleniyor') return <Bekleme adimlar={adimlar} />;

  if (durum.tur === 'hata') {
    return (
      <Kart className="flex flex-col items-start gap-3 border-t border-aku-ink/10 pt-5 lg:border-t-0 lg:pt-0">
        <p role="alert" className="flex items-start gap-2 font-semibold">
          <TriangleAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-aku-soil" />
          {durum.mesaj}
        </p>
        <p className="text-sm text-aku-ink/70">Girdiğin değerler silinmedi; aynı isteği yeniden gönder.</p>
        <button
          type="button"
          onClick={tekrar}
          className="cursor-pointer rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark"
        >
          Tekrar dene
        </button>
      </Kart>
    );
  }

  return (
    <p className="max-w-prose border-t border-aku-ink/10 pt-5 text-aku-ink/70 lg:border-t-0 lg:pt-0">
      {ipucu}
    </p>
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
        className="cursor-pointer rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {gonderMetni}
      </button>
      <button
        type="button"
        disabled={mesgul}
        onClick={ornek}
        className="cursor-pointer rounded-xl border border-aku-ink/25 bg-white px-5 py-2.5 font-medium hover:border-aku-ink/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Örnek veriyle dene
      </button>
    </div>
  );
}
