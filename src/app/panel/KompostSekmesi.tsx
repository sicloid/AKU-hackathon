'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { sayi } from '@/components/ui';
import { KOMPOST_VARSAYIMLARI, type KompostSonuc } from '@/lib/schemas';
import { katmanYaz, tonOndalik } from './bicim';
import { DolanCubuk, Olcu, Sayi } from './hareket';
import {
  gerekliToplamaGunu,
  gunlukKompostTon,
  ilkKompostDozu,
  kompostIhtiyaciTon,
  kompostKatmanCm,
} from './hesap';
import { useTarla } from './tarla';
import { Durumlu, YzNotu, useAI, yanitSuresi } from './useAI';

export default function KompostSekmesi() {
  const { tarla, onceki, secimVar, kompostKaydet } = useTarla();
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost', 'kompost');
  const otomatikCalisti = useRef(false);
  // Doz toprak ölçümünden gelir.
  const ilkDoz = ilkKompostDozu(tarla) ?? undefined;
  const dozTonDonum = ilkDoz !== undefined && ilkDoz > 0 ? ilkDoz : undefined;

  const gonder = async () => {
    const sonuc = await calistir({ ornek: true, dozTonDonum });
    if (sonuc) kompostKaydet(sonuc);
  };

  // Yeniden deneme de ilk gönderim gibi sonucu tarlaya yazar.
  const tekrarDene = async () => {
    const sonuc = await tekrar();
    if (sonuc) kompostKaydet(sonuc);
  };

  // Canlı akış: ilk ölçüm var ve plan yoksa örnek bir kez kendiliğinden çalışır (plan gelince bayrak sıfırlanır).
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

  // Yeni plan gelene kadar önceki çalıştırmanınki soluk durur.
  const kaynak = tarla.kompost ? tarla : (onceki ?? tarla);
  const v = kaynak.kompost;
  const ihtiyac = kompostIhtiyaciTon(kaynak);
  const gun = gerekliToplamaGunu(kaynak);
  const gunluk = gunlukKompostTon(kaynak);
  const katman = kompostKatmanCm(kaynak);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
      <div className="relative aspect-21/9 self-start overflow-hidden rounded-2xl lg:col-span-5 lg:aspect-4/3">
        <Image
          src="/gorsel/yemekhane.webp"
          alt="Öğle saatinde kalabalık bir üniversite yemekhanesi"
          fill
          unoptimized
          className="object-cover"
        />
      </div>

      <div className="min-w-0 lg:col-span-7">
        <Durumlu durum={durum} tekrar={tekrarDene} soluk={kaynak !== tarla || secimVar} animasyon="kompost">
          {v && (
            <div aria-live="polite" className="flex flex-col gap-6">
              {kaynak === tarla && <YzNotu sureMs={yanitSuresi(durum)} />}
              {ihtiyac !== null && (
                <Olcu buyuk birim="ton" etiket="tarlaya kompost">
                  <Sayi son={ihtiyac} ondalik={tonOndalik(ihtiyac)} />
                </Olcu>
              )}
              {/* Tek desen: üç sütun, iki satır. */}
              <div className="grid grid-cols-3 gap-x-4 gap-y-6">
                <Olcu etiket="kampüs yemekhanesi">
                  <Sayi son={KOMPOST_VARSAYIMLARI.ornekYemekhane} />
                </Olcu>
                <Olcu birim="ton" etiket="günlük artık">
                  <Sayi son={v.girdi.gunlukKg / 1000} ondalik={1} />
                </Olcu>
                {gun !== null && (
                  <Olcu etiket="toplama günü">
                    <Sayi son={gun} />
                  </Olcu>
                )}
                {gunluk !== null && (
                  <Olcu birim="ton" etiket="günlük kompost">
                    <Sayi son={gunluk} ondalik={2} />
                  </Olcu>
                )}
                <Olcu birim="gün" etiket="olgunlaşma">
                  <Sayi son={v.sureGun} />
                </Olcu>
                {katman !== null && (
                  <Olcu birim="cm" etiket="katman">
                    {katmanYaz(katman)}
                  </Olcu>
                )}
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="font-semibold">Karışım</h3>
                {[...v.karisim]
                  .sort((a, b) => b.oran - a.oran)
                  .map((k, i) => (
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
          )}
        </Durumlu>
      </div>
    </div>
  );
}
