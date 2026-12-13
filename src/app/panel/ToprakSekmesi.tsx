'use client';

import { useEffect, useRef, useState } from 'react';
import { Rozet, sayi, seviyeTonu, skorTonu } from '@/components/ui';
import type { ToprakGirdi, ToprakSonuc } from '@/lib/schemas';
import { ALANLAR, degerBicimle, skorRengi } from './bicim';
import { DolanCubuk, Olcu, Sayi, gelis } from './hareket';
import {
  ilkKompostDozu,
  ilkOlcum,
  kompostIhtiyaciTon,
  useTarla,
  yilSayisi,
  type OlcumAsamasi,
} from './tarla';
import { Hata, SonucAlani, YzNotu, useAI } from './useAI';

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
  const { tarla, olcumEkle } = useTarla();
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

  const aciklama = (
    <p className="text-aku-ink/80 lg:col-span-5">
      Molozu kalkan toprağın ölçümü yapay zekaya gider; sağlık skoru ve kompost dozu döner.
    </p>
  );

  // İlk ölçüm yoksa beklenir; varsa o gösterilir. Kompost sonrası ölçümün sonucu Döngü özetinde görünür,
  // burada yalnızca hatası çıkar.
  if (!ilk) {
    return (
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
        {aciklama}
        <div className="min-w-0 lg:col-span-7">
          <SonucAlani
            adimlar={['Ölçüm gönderildi', 'Skor ve kompost dozu hesaplanıyor']}
            durum={durum}
            tekrar={tekrarDene}
          >
            {() => null}
          </SonucAlani>
        </div>
      </div>
    );
  }

  const sonuc = ilk.sonuc;
  const doz = ilkKompostDozu(tarla) ?? 0;
  const ihtiyac = kompostIhtiyaciTon(tarla) ?? 0;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-10">
      <div className="flex flex-col gap-6 lg:col-span-5">
        {aciklama}
        <dl className="grid grid-cols-3 gap-x-4 gap-y-4">
          {ALANLAR.map((a) => (
            <div key={a.ad} className="flex flex-col-reverse gap-0.5">
              <dt className="text-sm text-aku-ink/70">{a.etiket}</dt>
              <dd className="font-mono text-lg font-semibold tabular-nums">
                {degerBicimle(a, ilk.girdi[a.ad])}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div aria-live="polite" className={`flex min-w-0 flex-col gap-6 lg:col-span-7 ${gelis}`}>
        <YzNotu sureMs={ilkSure} />
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Olcu buyuk birim="/ 100" etiket="toprak sağlık skoru">
              <Sayi son={sonuc.saglikSkoru} />
            </Olcu>
            <Rozet ton={skorTonu(sonuc.saglikSkoru)}>
              {sonuc.durum}
            </Rozet>
          </div>
          <DolanCubuk oran={sonuc.saglikSkoru} ton={skorRengi(sonuc.saglikSkoru)} />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <Olcu birim="ton/dönüm" etiket={`kompost dozu; ${sayi(tarla.alanDonum)} dönüme ${sayi(ihtiyac)} ton`}>
            <Sayi son={doz} ondalik={1} />
          </Olcu>
          {sonuc.ekimeHazir.hafta <= 2 ? (
            <Olcu etiket="ekime hazır">Şimdi</Olcu>
          ) : (
            <Olcu birim="yıl" etiket="ekime hazır olma">
              {yilSayisi(sonuc.ekimeHazir.hafta)}
            </Olcu>
          )}
        </div>

        {sonuc.riskler.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {sonuc.riskler.map((r, i) => (
              <li key={`${r.baslik}-${i}`}>
                <Rozet ton={seviyeTonu(r.seviye)}>
                  {r.baslik}
                </Rozet>
              </li>
            ))}
          </ul>
        )}

        <ol className="flex flex-col gap-2">
          {sonuc.adimlar.map((adim, i) => (
            <li key={`${adim}-${i}`} className="flex gap-3">
              <span className="font-mono font-semibold text-aku-green-dark tabular-nums">{i + 1}</span>
              <span>{adim}</span>
            </li>
          ))}
        </ol>

        {durum.tur === 'hata' && <Hata mesaj={durum.mesaj} tekrar={tekrarDene} />}
      </div>
    </div>
  );
}
