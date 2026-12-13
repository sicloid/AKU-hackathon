'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Upload } from 'lucide-react';
import { GORSEL_SINIRI, GORSEL_TURLERI, type MolozSonuc } from '@/lib/schemas';
import { tonOndalik, yaz } from './bicim';
import { DolanCubuk, Olcu, Sayi, gelis } from './hareket';
import { bertarafTon, urunTonlari, uruneGidenTon } from './hesap';
import { useTarla } from './tarla';
import { Durumlu, YzNotu, useAI, yanitSuresi } from './useAI';

const MALZEME_ADI: Record<MolozSonuc['malzemeler'][number]['ad'], string> = {
  beton: 'Beton',
  tugla: 'Tuğla',
  demir: 'Demir',
  plastik: 'Plastik',
  ahsap: 'Ahşap',
  diger: 'Diğer',
};
const GORSEL_MB = GORSEL_SINIRI / (1024 * 1024);
const ORNEK_GORSEL = '/panel/ornek-moloz.jpg';
const GIRIS_SINIRI = 25 * 1024 * 1024;
const EN_UZUN_KENAR = 1600;

// Telefon fotoğraflarını sunucu sınırına sığdırmak için tarayıcıda küçültüp JPEG'e çevirir.
async function kucult(dosya: File): Promise<File> {
  const bitmap = await createImageBitmap(dosya);
  try {
    const olcek = Math.min(1, EN_UZUN_KENAR / Math.max(bitmap.width, bitmap.height));
    if (olcek === 1 && dosya.size <= GORSEL_SINIRI) return dosya;
    const tuval = document.createElement('canvas');
    tuval.width = Math.round(bitmap.width * olcek);
    tuval.height = Math.round(bitmap.height * olcek);
    const baglam = tuval.getContext('2d');
    if (!baglam) throw new Error('canvas yok');
    baglam.fillStyle = 'white'; // şeffaf PNG JPEG'de siyaha dönmesin
    baglam.fillRect(0, 0, tuval.width, tuval.height);
    baglam.drawImage(bitmap, 0, 0, tuval.width, tuval.height);
    const blob = await new Promise<Blob | null>((coz) => tuval.toBlob(coz, 'image/jpeg', 0.85));
    if (!blob) throw new Error('kodlanamadı');
    return new File([blob], `${dosya.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
  } finally {
    bitmap.close();
  }
}

export default function MolozSekmesi() {
  const { tarla, onceki, secimVar, secimBildir, molozKaydet, ornekBaslat } = useTarla();
  const { durum, calistir, tekrar } = useAI<MolozSonuc>('/api/ai/moloz', 'moloz');
  const [dosya, setDosya] = useState<File | null>(null);
  // İlk açılışta kayıtlı örneğin fotoğrafı görünür.
  const [onizleme, setOnizleme] = useState<string>(ORNEK_GORSEL);
  const [uyari, setUyari] = useState<string | null>(null);
  const [hazirlaniyor, setHazirlaniyor] = useState(false);
  const mesgul = durum.tur === 'yukleniyor' || hazirlaniyor;
  const onizlemeRef = useRef<string | null>(null);
  const otomatikCalisti = useRef(false);

  // Önizleme adresi: dosya değişince eskisi dosyaAyarla içinde, sekme kapanınca burada bırakılır.
  useEffect(
    () => () => {
      if (onizlemeRef.current) URL.revokeObjectURL(onizlemeRef.current);
    },
    [],
  );

  const dosyaAyarla = (yeni: File) => {
    if (onizlemeRef.current) URL.revokeObjectURL(onizlemeRef.current);
    const adres = URL.createObjectURL(yeni);
    onizlemeRef.current = adres;
    setUyari(null);
    setDosya(yeni);
    setOnizleme(adres);
  };

  const sec = async (yeni: File | undefined) => {
    if (!yeni) return;
    if (!(GORSEL_TURLERI as readonly string[]).includes(yeni.type)) {
      setUyari('Sadece JPEG, PNG ya da WebP yükleyebilirsin.');
      return;
    }
    if (yeni.size > GIRIS_SINIRI) {
      setUyari('Görsel en fazla 25 MB olabilir.');
      return;
    }
    try {
      const kucuk = await kucult(yeni);
      if (kucuk.size > GORSEL_SINIRI) {
        setUyari(
          `Görsel küçültüldükten sonra bile ${GORSEL_MB} MB üstünde kaldı; daha küçük bir fotoğraf dene.`,
        );
        return;
      }
      dosyaAyarla(kucuk);
      secimBildir(true); // diğer adımlar da analiz bitene kadar soluk
    } catch {
      setUyari('Görsel açılamadı; dosya bozuk ya da desteklenmeyen bir biçimde olabilir.');
    }
  };

  const gonder = async (gorsel: File) => {
    const form = new FormData();
    form.append('gorsel', gorsel);
    const sonuc = await calistir(form);
    if (sonuc) molozKaydet(sonuc);
  };

  // Yeniden deneme de ilk gönderim gibi sonucu tarlaya yazar.
  const tekrarDene = async () => {
    const sonuc = await tekrar();
    if (sonuc) molozKaydet(sonuc);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    if (!dosya) return;
    // Yeni fotoğraf yeni bir döngü başlatır: önceki sonuçlar silinir, örnek fotoğraf kendiliğinden gönderilmez.
    otomatikCalisti.current = true;
    ornekBaslat();
    setDosya(null); // analize gitti: düğme gizlenir, önizleme kalır
    void gonder(dosya);
  };

  const ornek = async () => {
    setHazirlaniyor(true);
    try {
      const yanit = await fetch(ORNEK_GORSEL);
      if (!yanit.ok) throw new Error('ornek yok');
      const gorsel = new File([await yanit.blob()], 'ornek-moloz.jpg', { type: 'image/jpeg' });
      if (onizlemeRef.current) URL.revokeObjectURL(onizlemeRef.current);
      onizlemeRef.current = null;
      setDosya(null);
      setOnizleme(ORNEK_GORSEL);
      void gonder(gorsel);
    } catch {
      setUyari('Örnek fotoğraf açılamadı. Sayfayı yenileyip yeniden dene.');
    } finally {
      setHazirlaniyor(false);
    }
  };

  // "Örnek tarlayla başla": sonuç yoksa örnek bir kez kendiliğinden çalışır (sonuç gelince bayrak sıfırlanır).
  useEffect(() => {
    if (tarla.moloz) {
      otomatikCalisti.current = false;
      return;
    }
    if (!tarla.otomatik || otomatikCalisti.current) return;
    otomatikCalisti.current = true;
    void ornek();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca otomatik/moloz değişince tetiklenir
  }, [tarla.otomatik, tarla.moloz]);

  // Yeni sonuç gelene kadar önceki çalıştırmanın sonucu soluk durur.
  const kaynak = tarla.moloz ? tarla : (onceki ?? tarla);
  const v = kaynak.moloz;
  const soluk = kaynak !== tarla || secimVar;
  const urune = uruneGidenTon(kaynak) ?? 0;
  const bertaraf = bertarafTon(kaynak) ?? 0;
  const satirlar = urunTonlari(kaynak) ?? [];
  const malzemeler = (v?.malzemeler ?? [])
    .map((m, i) => ({ ...m, ton: satirlar[i]?.ton ?? 0 }))
    .sort((a, b) => b.oran - a.oran);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
      <form onSubmit={formGonder} className="flex flex-col gap-4 lg:col-span-5">
        <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-aku-ink/30 bg-white p-3 text-center hover:border-aku-green focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aku-green-dark">
          {/* Örnek fotoğraf ya da kullanıcının seçtiği yerel dosya (blob adresi); next/image gerekmez. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={onizleme} alt="Moloz fotoğrafı" className="max-h-36 rounded-lg lg:max-h-64" />
          <span className="flex min-h-11 items-center gap-2 font-medium text-aku-green-dark">
            <Upload aria-hidden className="h-5 w-5" />
            {onizleme === ORNEK_GORSEL ? 'Kendi fotoğrafını yükle' : 'Başka fotoğraf seç'}
          </span>
          <input
            type="file"
            accept={GORSEL_TURLERI.join(',')}
            className="sr-only"
            onChange={(e) => {
              const secilen = e.target.files?.[0];
              e.target.value = ''; // aynı dosya yeniden seçilebilsin
              void sec(secilen);
            }}
          />
        </label>
        {uyari && (
          <p role="alert" className="text-sm font-medium text-aku-soil">
            {uyari}
          </p>
        )}
        {dosya && (
          <button
            type="submit"
            disabled={mesgul}
            className={`min-h-11 cursor-pointer self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50 ${gelis}`}
          >
            Molozu analiz et
          </button>
        )}
      </form>

      <div className="min-w-0 lg:col-span-7">
        <Durumlu durum={durum} tekrar={tekrarDene} soluk={soluk} animasyon="moloz">
          {v && (
            <div aria-live="polite" className="flex flex-col gap-6">
              {!soluk && <YzNotu sureMs={yanitSuresi(durum)} />}
              {v.ozet && <p className="text-sm leading-relaxed text-aku-ink/80">{v.ozet}</p>}
              <Olcu buyuk birim="ton" etiket="belediyeye ürün">
                <Sayi son={urune} ondalik={tonOndalik(urune)} />
              </Olcu>
              <div className="grid grid-cols-2 gap-6">
                <Olcu etiket="geri kazanım">
                  %<Sayi son={v.geriKazanimOrani} />
                </Olcu>
                <Olcu birim="ton" etiket="bertaraf">
                  <Sayi son={bertaraf} ondalik={tonOndalik(bertaraf)} />
                </Olcu>
              </div>
              <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {malzemeler.map((m) => (
                  <DolanCubuk
                    key={m.ad}
                    ad={MALZEME_ADI[m.ad]}
                    deger={`${yaz(m.ton, tonOndalik(m.ton))} ton`}
                    oran={m.ton > 0 ? m.oran : 0}
                    ton={m.hat === 'bertaraf' ? 'moloz' : 'toprak'}
                  />
                ))}
              </div>
            </div>
          )}
        </Durumlu>
      </div>
    </div>
  );
}
