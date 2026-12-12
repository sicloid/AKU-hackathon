'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, ShieldAlert, Upload } from 'lucide-react';
import { BuyukSayi, Etiket, Kart, OranSatiri, Rozet, sayi, seviyeTonu } from '@/components/ui';
import { GORSEL_SINIRI, GORSEL_TURLERI, type MolozSonuc } from '@/lib/schemas';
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
const SEVIYE_ADI = { dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' };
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
  const { durum, calistir, tekrar } = useAI<MolozSonuc>('/api/ai/moloz');
  const [dosya, setDosya] = useState<File | null>(null);
  const [onizleme, setOnizleme] = useState<string | null>(null);
  const [uyari, setUyari] = useState<string | null>(null);
  const mesgul = durum.tur === 'yukleniyor';

  // Önizleme adresi dosyayla birlikte yaşar; dosya değişince eskisi bırakılır.
  useEffect(() => () => {
    if (onizleme) URL.revokeObjectURL(onizleme);
  }, [onizleme]);

  const dosyaAyarla = (yeni: File) => {
    setUyari(null);
    setDosya(yeni);
    setOnizleme(URL.createObjectURL(yeni));
  };

  const sec = async (yeni: File | undefined) => {
    if (!yeni) return;
    if (!(GORSEL_TURLERI as readonly string[]).includes(yeni.type)) {
      setUyari('Sadece JPEG, PNG veya WebP yükleyebilirsin.');
      return;
    }
    if (yeni.size > GIRIS_SINIRI) {
      setUyari('Görsel en fazla 25 MB olabilir.');
      return;
    }
    try {
      const kucuk = await kucult(yeni);
      if (kucuk.size > GORSEL_SINIRI) {
        setUyari('Görsel küçültüldükten sonra bile 5 MB üstünde kaldı; daha küçük bir fotoğraf dene.');
        return;
      }
      dosyaAyarla(kucuk);
    } catch {
      setUyari('Görsel açılamadı; dosya bozuk ya da desteklenmeyen bir biçimde olabilir.');
    }
  };

  const gonder = (gorsel: File) => {
    const form = new FormData();
    form.append('gorsel', gorsel);
    void calistir(form);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    if (dosya) gonder(dosya);
    else setUyari('Önce bir moloz fotoğrafı seç.');
  };

  const ornek = async () => {
    try {
      const yanit = await fetch(ORNEK_GORSEL);
      if (!yanit.ok) throw new Error('ornek yok');
      const gorsel = new File([await yanit.blob()], 'ornek-moloz.jpg', { type: 'image/jpeg' });
      dosyaAyarla(gorsel);
      gonder(gorsel);
    } catch {
      setUyari('Örnek görsel yüklenemedi.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart>
        <form onSubmit={formGonder} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold">Moloz fotoğrafı</h2>
            <p className="text-sm text-aku-ink/70">
              Yapay zeka malzemeleri tanır, asbest riskini tahmin eder ve her parçayı doğru hatta
              yönlendirir.
            </p>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-dashed border-aku-ink/30 bg-aku-sand p-4 text-center transition-colors hover:border-aku-green">
            {onizleme ? (
              // Kullanıcının seçtiği yerel dosya (blob adresi); next/image gerekmez.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={onizleme} alt="Seçilen moloz fotoğrafı" className="max-h-64 rounded-xl" />
            ) : (
              <>
                <Upload className="h-6 w-6 text-aku-rubble" />
                <span className="text-sm font-medium">Fotoğraf seç</span>
              </>
            )}
            <span className="text-xs text-aku-ink/60">JPEG, PNG veya WebP · en fazla 25 MB</span>
            <input
              type="file"
              accept={GORSEL_TURLERI.join(',')}
              className="sr-only"
              onChange={(e) => void sec(e.target.files?.[0])}
            />
          </label>
          {uyari && (
            <p role="alert" className="text-sm font-medium text-aku-tomato">
              {uyari}
            </p>
          )}
          <FormDugmeleri gonderMetni="Molozu analiz et" mesgul={mesgul} ornek={ornek} />
        </form>
      </Kart>

      <SonucAlani
        adimlar={['Fotoğraf yapay zekaya gönderildi', 'Malzemeler tanınıyor ve oranlanıyor', 'Asbest riski ve üretim hatları belirleniyor']}
        durum={durum}
        tekrar={tekrar}
        ipucu="Bir fotoğraf yükle; malzeme oranları, asbest riski ve üretim hattı yönlendirmesi burada görünecek."
      >
        {(v) => (
          <Kart className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <BuyukSayi
                etiket="Geri kazanım"
                deger={`%${sayi(v.geriKazanimOrani)}`}
                ton="yesil"
              />
              <div className="flex flex-col items-start gap-1">
                <Etiket>Asbest riski</Etiket>
                <Rozet ton={seviyeTonu(v.asbestRiski.seviye)}>
                  <ShieldAlert className="h-4 w-4" />
                  {SEVIYE_ADI[v.asbestRiski.seviye]}
                </Rozet>
              </div>
            </div>
            <p className="text-sm text-aku-ink/80">{v.ozet}</p>
            <div className="flex flex-col gap-4">
              <Etiket>Malzeme oranları ve yönlendirme</Etiket>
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
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium">{HAT_ADI[m.hat]}</span>
                        <ArrowRight className="h-3 w-3" />
                        {m.urun}
                      </span>
                    }
                  />
                ))}
            </div>
            <p className="text-xs text-aku-ink/60">
              {v.asbestRiski.gerekce} Kesin asbest tespiti laboratuvar analizi gerektirir.
            </p>
          </Kart>
        )}
      </SonucAlani>
    </div>
  );
}
