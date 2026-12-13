'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';
import { ORNEK_TARLA } from '@/lib/ornek-dongu';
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
const BAGLANTI_HATASI = 'Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.';

/** Bir adım için en çok deneme; aradaki beklemeler (429'da daha uzun). */
const DENEME = 3;
const ARA_MS = [1000, 2000];
const KOTA_ARA_MS = 4000;
/**
 * Bu süre geçtikten sonra yeni deneme başlatılmaz. Sunucuda tek deneme en çok ≈46 sn sürer
 * (src/lib/ai.ts); böylece bir adımın en kötü toplam süresi ≈60 sn'nin altında kalır.
 */
const YENI_DENEME_SINIRI_MS = 13000;

/** Ağ hatası (durum yok), zaman aşımı, kota ve 5xx yeniden denenir; 4xx doğrulama hataları denenmez. */
const yenidenDenenir = (durum: number | undefined) =>
  durum === undefined || durum === 408 || durum === 429 || durum >= 500;

type Deneme<T> = { ok: true; veri: T } | { ok: false; durum?: number; mesaj: string };

async function istekAt<T>(yol: string, govde: Govde): Promise<Deneme<T>> {
  try {
    const yanit = await fetch(yol, {
      method: 'POST',
      ...(govde instanceof FormData
        ? { body: govde }
        : { body: JSON.stringify(govde), headers: { 'Content-Type': 'application/json' } }),
    });
    const veri: unknown = await yanit.json().catch(() => null);
    if (yanit.ok && veri !== null) return { ok: true, veri: veri as T };
    const mesaj =
      veri && typeof veri === 'object' && 'hata' in veri && typeof veri.hata === 'string'
        ? veri.hata
        : GENEL_HATA;
    // 200 ama okunamayan gövde: geçersiz yanıt gibi yeniden denenir.
    return { ok: false, durum: yanit.ok ? 502 : yanit.status, mesaj };
  } catch {
    return { ok: false, mesaj: BAGLANTI_HATASI };
  }
}

/**
 * Örnek akışın kayıtlı yedeği: denemeler tükenirse hata yerine bu kullanılır. Yalnızca örnek veriyle
 * yapılan isteklerde: örnek moloz fotoğrafı, örnek toprak ölçümleri, örnek yemekhane artığı.
 * Kullanıcının kendi fotoğrafı için yedek yok (sonuç fotoğrafla ilgisiz olurdu).
 */
function ornekYedek(yol: string, govde: Govde): unknown {
  if (yol.endsWith('/moloz')) {
    const gorsel = govde instanceof FormData ? govde.get('gorsel') : null;
    return gorsel instanceof File && gorsel.name === ORNEK_MOLOZ_DOSYASI ? ORNEK_TARLA.moloz : null;
  }
  if (yol.endsWith('/toprak') && !(govde instanceof FormData)) {
    const g = govde as Record<string, unknown>;
    const olcum = ORNEK_TARLA.olcumler.find((o) =>
      (Object.keys(o.girdi) as (keyof typeof o.girdi)[]).every((k) => o.girdi[k] === g[k]),
    );
    return olcum?.sonuc ?? null;
  }
  if (yol.endsWith('/kompost') && !(govde instanceof FormData) && 'ornek' in govde) {
    return ORNEK_TARLA.kompost;
  }
  return null;
}

/** MolozSekmesi'nin örnek fotoğrafı bu adla gönderir. */
const ORNEK_MOLOZ_DOSYASI = 'ornek-moloz.jpg';

const bekle = (ms: number) => new Promise((coz) => window.setTimeout(coz, ms));

/**
 * Bir AI route'una istek atar; yükleniyor, hata ve sonuç durumlarını yönetir.
 * Başarısız istek sessizce yeniden denenir (bekleme göstergesi kesilmez). Denemeler tükenirse örnek
 * veriyle yapılan istekte kayıtlı örnek sonuç döner (durum 'bos': "yapay zeka" işareti çıkmaz);
 * değilse hata gösterilir. `adim` verilirse durum tarla bağlamına da bildirilir.
 */
export function useAI<T>(yol: string, adim?: 'moloz' | 'toprak' | 'kompost') {
  const [durum, setDurum] = useState<Durum<T>>({ tur: 'bos' });
  const sonGovde = useRef<Govde | null>(null);
  /** Son sonuç kayıtlı yedekten mi geldi. */
  const yedekMi = useRef(false);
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
      yedekMi.current = false;
      const basla = performance.now();
      setDurum({ tur: 'yukleniyor' });
      bildir('calisiyor');

      let son: Deneme<T> = { ok: false, mesaj: GENEL_HATA };
      for (let i = 0; i < DENEME; i++) {
        son = await istekAt<T>(yol, govde);
        if (son.ok) {
          setDurum({ tur: 'sonuc', veri: son.veri, sureMs: performance.now() - basla });
          bildir('hazir');
          return son.veri;
        }
        if (!yenidenDenenir(son.durum) || i === DENEME - 1) break;
        const ara = son.durum === 429 ? KOTA_ARA_MS : ARA_MS[i];
        if (performance.now() - basla + ara > YENI_DENEME_SINIRI_MS) break;
        await bekle(ara);
      }

      const yedek = !son.ok && yenidenDenenir(son.durum) ? (ornekYedek(yol, govde) as T | null) : null;
      if (yedek) {
        yedekMi.current = true;
        setDurum({ tur: 'bos' });
        bildir('hazir');
        return yedek;
      }
      setDurum({ tur: 'hata', mesaj: son.ok ? GENEL_HATA : son.mesaj });
      bildir('hata');
      return null;
    },
    [yol, bildir],
  );

  const tekrar = useCallback(
    (): Promise<T | null> => (sonGovde.current ? calistir(sonGovde.current) : Promise.resolve(null)),
    [calistir],
  );

  return { durum, calistir, tekrar, yedekMi };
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
