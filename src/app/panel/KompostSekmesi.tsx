'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { sayi } from '@/components/ui';
import { KOMPOST_ORNEGI, KOMPOST_VARSAYIMLARI, type KompostSonuc } from '@/lib/schemas';
import { katmanYaz } from './bicim';
import { DolanCubuk, Olcu, Sayi } from './hareket';
import {
  gerekliToplamaGunu,
  gunlukKompostTon,
  ilkKompostDozu,
  kompostIhtiyaciTon,
  kompostKatmanCm,
  useTarla,
  yilSayisi,
} from './tarla';
import { SonucAlani, YzNotu, useAI } from './useAI';

export default function KompostSekmesi() {
  const { tarla, kompostKaydet } = useTarla();
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost', 'kompost');
  const otomatikCalisti = useRef(false);
  // Doz ve ihtiyaç toprak ölçümünden gelir.
  const ihtiyac = kompostIhtiyaciTon(tarla);
  const ilkDoz = ilkKompostDozu(tarla) ?? undefined;
  const dozTonDonum = ilkDoz !== undefined && ilkDoz > 0 ? ilkDoz : undefined;
  const katman = kompostKatmanCm(tarla);

  const gonder = async () => {
    const sonuc = await calistir({ ornek: true, dozTonDonum });
    if (sonuc) kompostKaydet(sonuc);
  };

  // Yeniden deneme de ilk gönderim gibi sonucu tarlaya yazar.
  const tekrarDene = async () => {
    const sonuc = await tekrar();
    if (sonuc) kompostKaydet(sonuc);
  };

  // "Örnek tarlayla başla": ilk ölçüm var ve plan yoksa örnek bir kez kendiliğinden çalışır (plan gelince bayrak sıfırlanır).
  useEffect(() => {
    if (tarla.kompost) {
      otomatikCalisti.current = false;
      return;
    }
    if (!tarla.otomatik || tarla.olcumler.length === 0 || otomatikCalisti.current) return;
    otomatikCalisti.current = true;
    void gonder();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca otomatik/ölçüm/plan değişince tetiklenir
  }, [tarla.otomatik, tarla.olcumler.length, tarla.kompost]);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
      <div className="flex flex-col gap-5 lg:col-span-5">
        <p className="text-aku-ink/80">
          Kampüs yemekhanelerinin sebze-meyve artığı ve çay-kahve posası kompost olur; yapay zeka
          karışımı ve olgunlaşma süresini çıkarır.
        </p>
        <div className="relative aspect-video overflow-hidden rounded-2xl">
          <Image
            src="/gorsel/yemekhane.webp"
            alt="Öğle saatinde kalabalık bir üniversite yemekhanesi"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
        <div className="grid grid-cols-2 gap-6">
          <Olcu etiket="kampüs yemekhanesi">
            <Sayi son={KOMPOST_VARSAYIMLARI.ornekYemekhane} />
          </Olcu>
          <Olcu birim="kg" etiket="günlük mutfak artığı">
            <Sayi son={KOMPOST_ORNEGI.gunlukKg} />
          </Olcu>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-7">
        <SonucAlani
          adimlar={['Yemekhane artığı gönderildi', 'Karışım ve olgunlaşma süresi hesaplanıyor']}
          durum={durum}
          tekrar={tekrarDene}
        >
          {(v, sureMs) => {
            const plan = { ...tarla, kompost: v };
            const gun = gerekliToplamaGunu(plan);
            const gunluk = gunlukKompostTon(plan);
            return (
              <div className="flex flex-col gap-6">
                <YzNotu sureMs={sureMs} kayitli={v.kaynak === 'kayitli'} />
                {gun !== null && ihtiyac !== null && (
                  <div className="flex flex-col gap-3">
                    <Olcu
                      buyuk
                      etiket={`toplama gününde tarlanın ${sayi(ihtiyac)} tonluk ihtiyacı dolar${
                        gun >= 365 ? ` (yaklaşık ${yilSayisi(gun / 7)} yıl)` : ''
                      }`}
                    >
                      <Sayi son={gun} />
                    </Olcu>
                    <DolanCubuk oran={100} ton="yesil" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                  {gunluk !== null && (
                    <Olcu birim="ton" etiket="günlük kompost">
                      <Sayi son={gunluk} ondalik={2} />
                    </Olcu>
                  )}
                  <Olcu birim="gün" etiket="olgunlaşma">
                    <Sayi son={v.sureGun} />
                  </Olcu>
                  {katman !== null && (
                    <Olcu birim="cm" etiket="serilecek katman">
                      {katmanYaz(katman)}
                    </Olcu>
                  )}
                </div>
                <div className="flex flex-col gap-4">
                  <h3 className="font-semibold">Karışım</h3>
                  {v.karisim.map((k, i) => (
                    <DolanCubuk
                      key={`${i}-${k.bilesen}`}
                      ad={k.bilesen}
                      deger={`%${sayi(k.oran)}`}
                      oran={k.oran}
                      ton="toprak"
                    />
                  ))}
                </div>
              </div>
            );
          }}
        </SonucAlani>
      </div>
    </div>
  );
}
