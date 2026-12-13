'use client';

import { useEffect, useRef, useState } from 'react';
import { Rozet, skorTonu } from '@/components/ui';
import type { ToprakGirdi, ToprakSonuc } from '@/lib/schemas';
import { ALANLAR, degerBicimle, durumEtiketi, skorRengi, yaz } from './bicim';
import { Bekleme, DolanCubuk, Olcu, Sayi } from './hareket';
import { ilkKompostDozu, ilkOlcum, yilSayisi, type OlcumAsamasi } from './hesap';
import { useTarla } from './tarla';
import { Hata, YzNotu, useAI } from './useAI';

const MOLOZ_SONRASI: ToprakGirdi = { ph: 8.4, nem: 12, sicaklik: 31, organikMadde: 0.9, asbest: 0.8 };
const KOMPOST_SONRASI: ToprakGirdi = { ph: 6.7, nem: 30, sicaklik: 23, organikMadde: 3.8, asbest: 0.06 };

function ayniGirdi(a: ToprakGirdi, b: ToprakGirdi): boolean {
  return (
    a.ph === b.ph &&
    a.nem === b.nem &&
    a.sicaklik === b.sicaklik &&
    a.organikMadde === b.organikMadde &&
    a.asbest === b.asbest
  );
}

interface SonIstek {
  girdi: ToprakGirdi;
  asama: OlcumAsamasi;
  yerine?: number;
}

export default function ToprakSekmesi() {
  const { tarla, onceki, secimVar, olcumEkle } = useTarla();
  const { durum, calistir } = useAI<ToprakSonuc>('/api/ai/toprak', 'toprak');
  const sonIstekRef = useRef<SonIstek | null>(null);
  const [ilkSure, setIlkSure] = useState<number>();
  const otomatikIlkRef = useRef(false);
  const otomatikIkinciRef = useRef(false);

  const olcumler = tarla.olcumler;
  const ilk = ilkOlcum(tarla);
  const kompostSonrasiVar = olcumler.some((o) => o.asama === 'kompost-sonrasi');

  const gonder = async (girdi: ToprakGirdi, asama: OlcumAsamasi, yerineNo?: number) => {
    const yerine = yerineNo ?? olcumler.find((x) => ayniGirdi(x.girdi, girdi))?.no;
    sonIstekRef.current = { girdi, asama, yerine };
    const basla = performance.now();
    const sonuc = await calistir(girdi);
    if (!sonuc) return;
    if (asama === 'moloz-sonrasi') setIlkSure(performance.now() - basla);
    olcumEkle({ asama, girdi, sonuc }, yerine);
  };

  const gonderRef = useRef(gonder);
  useEffect(() => {
    gonderRef.current = gonder;
  });

  // Otomatik akış: moloz analizi bitince "moloz sonrası" ölçümü, kompost planı gelince
  // "kompost sonrası" ölçümü kendiliğinden gönderilir.
  useEffect(() => {
    if (!tarla.otomatik) {
      otomatikIlkRef.current = false;
      otomatikIkinciRef.current = false;
      return;
    }

    if (olcumler.length > 0) otomatikIlkRef.current = false;
    if (kompostSonrasiVar || tarla.kompost === null) otomatikIkinciRef.current = false;

    if (
      tarla.moloz !== null &&
      olcumler.length === 0 &&
      tarla.durum.toprak === 'bos' &&
      !otomatikIlkRef.current
    ) {
      otomatikIlkRef.current = true;
      void Promise.resolve().then(() => {
        void gonderRef.current(MOLOZ_SONRASI, 'moloz-sonrasi');
      });
      return;
    }

    if (
      tarla.kompost !== null &&
      !kompostSonrasiVar &&
      tarla.durum.toprak !== 'calisiyor' &&
      !otomatikIkinciRef.current
    ) {
      otomatikIkinciRef.current = true;
      void Promise.resolve().then(() => {
        void gonderRef.current(KOMPOST_SONRASI, 'kompost-sonrasi');
      });
    }
  }, [tarla.otomatik, tarla.moloz, tarla.kompost, tarla.durum.toprak, olcumler.length, kompostSonrasiVar]);

  const tekrarDene = () => {
    if (!sonIstekRef.current) return;
    const { girdi, asama, yerine } = sonIstekRef.current;
    void gonder(girdi, asama, yerine);
  };

  // İlk ölçüm gösterilir; yenisi gelene kadar önceki çalıştırmanınki soluk durur. Kompost sonrası ölçüm
  // Döngü özetinde beklenir; burada yalnızca hatası çıkar.
  const kaynak = ilk ? tarla : (onceki ?? tarla);
  const goster = ilkOlcum(kaynak);
  const doz = ilkKompostDozu(kaynak);

  return (
    <div className="flex flex-col gap-6">
      {!ilk && durum.tur === 'yukleniyor' && (
        <div className="max-w-xl">
          <Bekleme />
        </div>
      )}
      {durum.tur === 'hata' && <Hata mesaj={durum.mesaj} tekrar={tekrarDene} />}
      {goster && (
        <div
          aria-live="polite"
          className={`grid gap-8 transition-opacity duration-500 lg:grid-cols-12 lg:gap-x-10 ${
            ilk && !secimVar ? '' : 'opacity-35'
          }`}
        >
          <div className="lg:col-span-5">
            <dl className="grid grid-cols-4 gap-x-3 gap-y-5 lg:grid-cols-2">
              {ALANLAR.map((a) => (
                <div key={a.ad} className="flex flex-col-reverse gap-0.5">
                  <dt className="text-sm text-aku-ink/70">{a.etiket}</dt>
                  <dd className="font-mono text-lg font-semibold tabular-nums">
                    {degerBicimle(a, goster.girdi[a.ad])}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            {ilk && <YzNotu sureMs={ilkSure} />}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <Olcu buyuk birim="/ 100" etiket="toprak sağlığı">
                  <Sayi son={goster.sonuc.saglikSkoru} />
                </Olcu>
                <Rozet ton={skorTonu(goster.sonuc.saglikSkoru)}>
                  {durumEtiketi(goster.sonuc.saglikSkoru)}
                </Rozet>
              </div>
              <DolanCubuk oran={goster.sonuc.saglikSkoru} ton={skorRengi(goster.sonuc.saglikSkoru)} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              {goster.sonuc.ekimeHazir.hafta <= 2 ? (
                <Olcu birim="hafta" etiket="ekime kalan">
                  {yaz(goster.sonuc.ekimeHazir.hafta)}
                </Olcu>
              ) : (
                <Olcu birim="yıl" etiket="ekime kalan">
                  {yilSayisi(goster.sonuc.ekimeHazir.hafta)}
                </Olcu>
              )}
              {doz !== null && (
                <Olcu birim="ton/dönüm" etiket="kompost dozu">
                  <Sayi son={doz} ondalik={1} />
                </Olcu>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
