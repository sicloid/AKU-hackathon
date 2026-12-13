'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BuyukSayi, Kart, OranSatiri, Rozet, sayi, seviyeTonu } from '@/components/ui';
import { GORSEL_SINIRI, GORSEL_TURLERI, type MolozSonuc } from '@/lib/schemas';
import { bertarafTon, urunTonlari, uruneGidenTon, useTarla } from './tarla';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

const MALZEME_ADI: Record<MolozSonuc['malzemeler'][number]['ad'], string> = {
  beton: 'Beton',
  tugla: 'Tuğla',
  demir: 'Demir',
  plastik: 'Plastik',
  ahsap: 'Ahşap',
  diger: 'Diğer',
};
const HAT_ADI: Record<MolozSonuc['malzemeler'][number]['hat'], string> = {
  demir: 'Demir hattı',
  'tugla-agrega': 'Tuğla / agrega hattı',
  plastik: 'Plastik hattı',
  bertaraf: 'Bertaraf',
};
const SEVIYE_ADI = { dusuk: 'düşük', orta: 'orta', yuksek: 'yüksek' };
const GORSEL_MB = GORSEL_SINIRI / (1024 * 1024);
const ton = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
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
  const { tarla, molozKaydet } = useTarla();
  const { durum, calistir, tekrar } = useAI<MolozSonuc>('/api/ai/moloz', 'moloz');
  const [dosya, setDosya] = useState<File | null>(null);
  const [onizleme, setOnizleme] = useState<string | null>(null);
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
    if (dosya) void gonder(dosya);
    else setUyari('Önce bir moloz fotoğrafı seç.');
  };

  const ornek = async () => {
    setHazirlaniyor(true);
    try {
      const yanit = await fetch(ORNEK_GORSEL);
      if (!yanit.ok) throw new Error('ornek yok');
      const gorsel = new File([await yanit.blob()], 'ornek-moloz.jpg', { type: 'image/jpeg' });
      dosyaAyarla(gorsel);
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

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart>
        <form onSubmit={formGonder} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-semibold">Moloz fotoğrafı</h3>
            <p className="text-sm text-aku-ink/70">Tarladaki molozun net bir fotoğrafını yükle.</p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-aku-ink/25 bg-white p-4 text-center hover:border-aku-ink/50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aku-green-dark">
            {onizleme ? (
              // Kullanıcının seçtiği yerel dosya (blob adresi); next/image gerekmez.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={onizleme} alt="Seçilen moloz fotoğrafı" className="max-h-64 rounded-xl" />
            ) : (
              <span className="text-sm font-medium">Fotoğraf seç</span>
            )}
            <span className="text-xs text-aku-ink/60">JPEG, PNG ya da WebP; en fazla 25 MB</span>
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
          <FormDugmeleri gonderMetni="Molozu analiz et" mesgul={mesgul} ornek={ornek} />
        </form>
      </Kart>

      <SonucAlani
        adimlar={[
          'Fotoğraf gönderildi',
          'Malzemeler tanınıyor; asbest riski ve hatlar belirleniyor',
        ]}
        durum={durum}
        tekrar={tekrarDene}
        ipucu="Henüz analiz yok. Fotoğraf seç ya da örnek fotoğrafla dene."
      >
        {(v) => {
          const hatlar = urunTonlari(tarla);
          const giden = hatlar?.filter((h) => h.hat !== 'bertaraf') ?? [];
          const bertaraf = bertarafTon(tarla);
          return (
            <div className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <BuyukSayi
                  etiket="Geri kazanım"
                  deger={`%${sayi(v.geriKazanimOrani)}`}
                  ton="yesil"
                />
                <Rozet ton={seviyeTonu(v.asbestRiski.seviye)}>
                  Asbest riski: {SEVIYE_ADI[v.asbestRiski.seviye]}
                </Rozet>
              </div>
              <p className="text-sm text-aku-ink/80">{v.ozet}</p>
              <div className="flex flex-col gap-4">
                <h3 className="font-semibold">Malzeme ve gideceği hat</h3>
                {[...v.malzemeler]
                  .sort((a, b) => b.oran - a.oran)
                  .map((m) => (
                    <OranSatiri
                      key={m.ad}
                      ad={MALZEME_ADI[m.ad]}
                      deger={`%${sayi(m.oran)}`}
                      oran={m.oran}
                      ton={m.hat === 'bertaraf' ? 'moloz' : 'toprak'}
                      alt={
                        <span>
                          <span className="font-medium">{HAT_ADI[m.hat]}:</span> {m.urun}
                        </span>
                      }
                    />
                  ))}
              </div>
              {hatlar && (
                <div className="flex flex-col gap-3">
                  <p className="font-semibold">Tarla temizlendi</p>
                  <h3 className="text-sm font-semibold">Belediyeye giden</h3>
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {giden.map((h, i) => (
                      <li key={`${i}-${h.hat}-${h.urun}`} className="flex justify-between gap-3">
                        <span>
                          <span className="font-medium">
                            {HAT_ADI[h.hat as keyof typeof HAT_ADI]}:
                          </span>{' '}
                          {h.urun}
                        </span>
                        <span className="shrink-0 font-mono tabular-nums">{ton(h.ton)} ton</span>
                      </li>
                    ))}
                  </ul>
                  <p className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm">
                    <span>
                      Ürüne giden:{' '}
                      <span className="font-mono text-xl font-semibold tabular-nums">
                        {ton(uruneGidenTon(tarla) ?? 0)} ton
                      </span>
                    </span>
                    <span>
                      Bertarafa giden:{' '}
                      <span className="font-mono text-xl font-semibold tabular-nums">
                        {ton(bertaraf ?? 0)} ton
                      </span>
                    </span>
                  </p>
                  {v.asbestRiski.seviye !== 'dusuk' && (
                    <p className="text-sm font-medium">
                      Toprak ölçümünde öncelik: asbest riski {SEVIYE_ADI[v.asbestRiski.seviye]}.
                    </p>
                  )}
                </div>
              )}
              <p className="text-xs text-aku-ink/60">
                {v.asbestRiski.gerekce} Kesin asbest tespiti laboratuvar analizi gerektirir.
              </p>
            </div>
          );
        }}
      </SonucAlani>
    </div>
  );
}
