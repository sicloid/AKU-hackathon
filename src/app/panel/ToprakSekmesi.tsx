'use client';

import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { BuyukSayi, Cubuk, Kart, Rozet, sayi, seviyeTonu, skorTonu } from '@/components/ui';
import { dozuSinirla } from '@/app/simulasyon/model';
import type { ToprakGirdi, ToprakSonuc } from '@/lib/schemas';
import {
  ilkOlcum,
  kompostIhtiyaciTon,
  useTarla,
  yilSayisi,
  type Olcum,
  type OlcumAsamasi,
} from './tarla';
import { SonucAlani, useAI } from './useAI';

type Alan = keyof ToprakGirdi;

interface AlanTanimi {
  ad: Alan;
  kisaEtiket: string;
  birim: string;
  ondalik: number;
}

const ALANLAR: AlanTanimi[] = [
  { ad: 'ph', kisaEtiket: 'pH', birim: '', ondalik: 1 },
  { ad: 'nem', kisaEtiket: 'Nem', birim: '%', ondalik: 0 },
  { ad: 'sicaklik', kisaEtiket: 'Sıcaklık', birim: '°C', ondalik: 1 },
  { ad: 'organikMadde', kisaEtiket: 'Organik', birim: '%', ondalik: 1 },
  { ad: 'asbest', kisaEtiket: 'Asbest', birim: '%', ondalik: 2 },
];

const MOLOZ_SONRASI: ToprakGirdi = { ph: 8.4, nem: 12, sicaklik: 31, organikMadde: 0.9, asbest: 0.8 };
const KOMPOST_SONRASI: ToprakGirdi = { ph: 6.7, nem: 30, sicaklik: 23, organikMadde: 3.8, asbest: 0.06 };

const ASAMA_ADI: Record<OlcumAsamasi, string> = {
  'moloz-sonrasi': 'Moloz sonrası',
  'kompost-sonrasi': 'Plan sonrası beklenen durum',
  serbest: 'Serbest ölçüm',
};

const SEVIYE_KUCUK = { dusuk: 'düşük', orta: 'orta', yuksek: 'yüksek' } as const;

const BEKLEME_ADIMLARI = [
  'Ölçüm gönderildi',
  'Değerler inceleniyor; skor, kompost dozu ve süre hesaplanıyor',
];

function degerBicimle(alan: AlanTanimi, deger: number): string {
  const metin = sayi(deger, alan.ondalik);
  if (alan.birim === '%') return `%${metin}`;
  if (alan.birim) return `${metin} ${alan.birim}`;
  return metin;
}

function farkBicimle(fark: number): string {
  if (fark > 0) return `+${sayi(fark)}`;
  if (fark < 0) return sayi(fark);
  return '0';
}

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
  const [seciliNo, setSeciliNo] = useState<number | null>(null);
  const [incelemeModu, setIncelemeModu] = useState(false);

  const sonIstekRef = useRef<SonIstek | null>(null);
  const otomatikIlkRef = useRef(false);
  const otomatikIkinciRef = useRef(false);
  const mesgul = durum.tur === 'yukleniyor';

  const olcumler = tarla.olcumler;
  const ilk = ilkOlcum(tarla);
  const kompostSonrasiVar = olcumler.some((o) => o.asama === 'kompost-sonrasi');

  const gonder = async (girdi: ToprakGirdi, asama: OlcumAsamasi, yerineNo?: number) => {
    const yerine = yerineNo ?? olcumler.find((x) => ayniGirdi(x.girdi, girdi))?.no;

    setIncelemeModu(false);
    sonIstekRef.current = { girdi, asama, yerine };

    const sonuc = await calistir(girdi);
    if (!sonuc) return;

    olcumEkle({ asama, girdi, sonuc }, yerine);
    setSeciliNo(yerine ?? null);
  };

  const gonderRef = useRef(gonder);
  useEffect(() => {
    gonderRef.current = gonder;
  });

  // Otomatik akış ("Örnek tarlayla başla"):
  // 1) Moloz analizi bitmiş ve ölçüm yoksa "moloz sonrası" gönder.
  // 2) Kompost planı varsa ve "kompost sonrası" ölçümü yoksa ikinci senaryoyu gönder.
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

  const aktifKayit: Olcum | null = olcumler.find((k) => k.no === seciliNo) ?? olcumler[0] ?? null;
  const aktifIndeks = aktifKayit ? olcumler.findIndex((k) => k.no === aktifKayit.no) : -1;
  const oncekiKayit = aktifIndeks >= 0 ? (olcumler[aktifIndeks + 1] ?? null) : null;
  const aktifFark =
    aktifKayit && oncekiKayit && !ayniGirdi(aktifKayit.girdi, oncekiKayit.girdi)
      ? aktifKayit.sonuc.saglikSkoru - oncekiKayit.sonuc.saglikSkoru
      : null;

  const genelFark =
    olcumler.length >= 2 && !ayniGirdi(olcumler[0].girdi, olcumler[olcumler.length - 1].girdi)
      ? olcumler[0].sonuc.saglikSkoru - olcumler[olcumler.length - 1].sonuc.saglikSkoru
      : null;

  const tekrarDene = () => {
    if (durum.tur === 'sonuc' && aktifKayit) {
      void gonder(aktifKayit.girdi, aktifKayit.asama, aktifKayit.no);
      return;
    }
    if (sonIstekRef.current) {
      const { girdi, asama, yerine } = sonIstekRef.current;
      void gonder(girdi, asama, yerine);
    }
  };

  const ornekCalistir = () => {
    if (olcumler.length > 0 && !kompostSonrasiVar) void gonder(KOMPOST_SONRASI, 'kompost-sonrasi');
    else void gonder(MOLOZ_SONRASI, 'moloz-sonrasi');
  };

  const sonucBolumuCiz = (sonuc: ToprakSonuc, kayit: Olcum | null) => {
    const ilkTarlaIhtiyaci = kompostIhtiyaciTon(tarla);
    const doz = dozuSinirla(sonuc.kompostDozu.tonDonum);
    const buTarlaIhtiyaci =
      kayit && ilk && kayit.no === ilk.no && ilkTarlaIhtiyaci !== null
        ? ilkTarlaIhtiyaci
        : doz * tarla.alanDonum;

    return (
      <div className="flex flex-col gap-6">
        {kayit && (
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-aku-ink/10 pb-3 text-sm text-aku-ink/70">
            <p>
              Ölçüm {kayit.no}, saat <span className="font-mono tabular-nums">{kayit.saat}</span>
            </p>
            {aktifFark !== null && (
              <span
                className={`text-xs font-medium ${
                  aktifFark >= 0 ? 'text-aku-green-dark' : 'text-aku-soil'
                }`}
              >
                <span className="font-mono font-semibold tabular-nums">
                  {farkBicimle(aktifFark)}
                </span>{' '}
                puan önceki ölçüme göre
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <BuyukSayi
            ana
            etiket="Toprak sağlık skoru"
            deger={sayi(sonuc.saglikSkoru)}
            birim="/ 100"
            ton={skorTonu(sonuc.saglikSkoru)}
          />
          <Rozet ton={skorTonu(sonuc.saglikSkoru)}>{sonuc.durum}</Rozet>
        </div>

        <Cubuk oran={sonuc.saglikSkoru} ton={skorTonu(sonuc.saglikSkoru)} />

        {kayit?.asama !== 'kompost-sonrasi' && (
        <div className="grid grid-cols-1 gap-5 border-t border-aku-ink/10 pt-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-aku-ink/70">Kompost dozu</p>
            <p className="text-base font-medium">
              <span className="font-mono text-xl font-semibold tabular-nums">
                {sayi(doz, 1)}
              </span>{' '}
              ton/dönüm
            </p>
            <p className="text-xs text-aku-ink">
              Bu tarla için:{' '}
              <span className="font-mono tabular-nums">
                {sayi(doz, 1)} × {sayi(tarla.alanDonum)} ={' '}
                {sayi(buTarlaIhtiyaci)}
              </span>{' '}
              ton kompost
            </p>
            <p className="text-xs text-aku-ink/70">{sonuc.kompostDozu.not}</p>
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm text-aku-ink/70">Ekime hazır olma süresi</p>
            <p className="text-base font-medium">
              {sonuc.ekimeHazir.hafta <= 2 ? (
                'Şimdi hazır'
              ) : (
                <>
                  yaklaşık{' '}
                  <span className="font-mono text-xl font-semibold tabular-nums">
                    {yilSayisi(sonuc.ekimeHazir.hafta)}
                  </span>{' '}
                  yıl
                </>
              )}
            </p>
            <p className="text-xs text-aku-ink/70">{sonuc.ekimeHazir.not}</p>
          </div>
        </div>
        )}

        {sonuc.riskler.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">Riskler</h3>
            <ul className="flex flex-col gap-1.5 text-sm">
              {sonuc.riskler.map((r, i) => (
                <li key={`${r.baslik}-${i}`}>
                  <span className="font-medium">{r.baslik}</span>, {SEVIYE_KUCUK[r.seviye]} risk
                </li>
              ))}
            </ul>
          </div>
        )}

        {kayit?.asama !== 'kompost-sonrasi' && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">İyileştirme adımları</h3>
          <ol className="flex flex-col gap-2 text-sm">
            {sonuc.adimlar.map((adim, i) => (
              <li key={`${adim}-${i}`} className="flex gap-3">
                <span className="font-mono font-semibold text-aku-green-dark">{i + 1}</span>
                <span>{adim}</span>
              </li>
            ))}
          </ol>
        </div>
        )}

        <p className="border-t border-aku-ink/10 pt-3 text-xs text-aku-ink/60">
          Kesin asbest tespiti laboratuvar analizi gerektirir.
        </p>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      {tarla.moloz && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-aku-ink/10 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold">Moloz analizinden</p>
            <Rozet ton={seviyeTonu(tarla.moloz.asbestRiski.seviye)}>
              Asbest riski: {SEVIYE_KUCUK[tarla.moloz.asbestRiski.seviye]}
            </Rozet>
          </div>
          <p className="text-xs text-aku-ink/70">
            {tarla.moloz.asbestRiski.gerekce} Toprak ölçümünde uzman temizliği önceliklidir.
          </p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        <Kart>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h3 className="text-xl font-semibold">Toprak ölçümü</h3>
              <p className="text-sm text-aku-ink/70">
                Moloz analizinden sonra bu adım kendiliğinden çalışır: örnek tarlanın örnek ölçümü
                (fotoğraftan okunmaz) modele gönderilir, skor ve kompost dozunu model verir.
              </p>
            </div>
            <button
              type="button"
              disabled={mesgul}
              onClick={ornekCalistir}
              className="cursor-pointer self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Örnek veriyle çalıştır
            </button>
          </div>
        </Kart>

        {incelemeModu && aktifKayit && durum.tur !== 'yukleniyor' ? (
          <div className="flex flex-col gap-4">
            {durum.tur === 'hata' && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-aku-ink/10 pb-3 text-sm">
                <p role="alert" className="font-medium text-aku-soil">
                  {durum.mesaj}
                </p>
                <button
                  type="button"
                  onClick={tekrarDene}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-aku-green px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-aku-green-dark"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Tekrar dene
                </button>
              </div>
            )}
            {sonucBolumuCiz(aktifKayit.sonuc, aktifKayit)}
          </div>
        ) : (
          <SonucAlani
            adimlar={BEKLEME_ADIMLARI}
            durum={durum}
            tekrar={tekrarDene}
            ipucu="Henüz ölçüm yok. Örnek veriyle çalıştır."
          >
            {(v) => sonucBolumuCiz(aktifKayit ? aktifKayit.sonuc : v, aktifKayit)}
          </SonucAlani>
        )}
      </div>

      <section className="flex flex-col gap-4 border-t border-aku-ink/10 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-3">
            <h3 className="text-lg font-semibold">Tarla izleme</h3>
            {genelFark !== null && (
              <span
                className={`text-xs font-medium ${
                  genelFark >= 0 ? 'text-aku-green-dark' : 'text-aku-soil'
                }`}
              >
                İlkten sona:{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {sayi(olcumler[olcumler.length - 1].sonuc.saglikSkoru)} →{' '}
                  {sayi(olcumler[0].sonuc.saglikSkoru)} ({farkBicimle(genelFark)})
                </span>
              </span>
            )}
          </div>
          <p className="text-sm text-aku-ink/70">{olcumler.length} ölçüm</p>
        </div>

        {olcumler.length === 0 ? (
          <p className="text-sm text-aku-ink/60">
            Gönderilen her farklı ölçüm buraya eklenir; toprağın uzman temizliği ve kompostla
            iyileşmesi satır satır izlenir.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-2xl text-left text-sm">
              <thead>
                <tr className="border-b border-aku-ink/10 text-xs font-medium text-aku-ink/70">
                  <th className="py-2 pr-3 font-medium">#</th>
                  <th className="py-2 pr-3 font-medium">Aşama</th>
                  <th className="py-2 pr-3 font-medium">Saat</th>
                  {ALANLAR.map((a) => (
                    <th key={a.ad} className="py-2 pr-3 font-medium">
                      {a.kisaEtiket}
                    </th>
                  ))}
                  <th className="py-2 pr-3 font-medium">Skor</th>
                  <th className="py-2 pr-3 font-medium">Değişim</th>
                  <th className="py-2 pr-3 font-medium">Durum</th>
                  <th className="py-2 text-right font-medium">Detay</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {olcumler.map((k, indeks) => {
                  const onceki = olcumler[indeks + 1];
                  const fark =
                    onceki && !ayniGirdi(k.girdi, onceki.girdi)
                      ? k.sonuc.saglikSkoru - onceki.sonuc.saglikSkoru
                      : null;
                  const secili = aktifKayit?.no === k.no;
                  return (
                    <tr
                      key={k.no}
                      className={`border-b border-aku-ink/5 ${secili ? 'bg-aku-sand' : ''}`}
                    >
                      <td className="py-2.5 pr-3 pl-2 whitespace-nowrap">{k.no}</td>
                      <td className="py-2.5 pr-3 font-sans text-xs text-aku-ink/80 whitespace-nowrap">
                        {ASAMA_ADI[k.asama]}
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">{k.saat}</td>
                      {ALANLAR.map((a) => (
                        <td key={a.ad} className="py-2.5 pr-3 whitespace-nowrap">
                          {degerBicimle(a, k.girdi[a.ad])}
                        </td>
                      ))}
                      <td className="py-2.5 pr-3 font-semibold whitespace-nowrap">
                        {sayi(k.sonuc.saglikSkoru)}
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-xs font-semibold whitespace-nowrap ${
                          fark === null
                            ? 'text-aku-ink/40'
                            : fark >= 0
                              ? 'text-aku-green-dark'
                              : 'text-aku-soil'
                        }`}
                      >
                        {fark === null ? '—' : farkBicimle(fark)}
                      </td>
                      <td className="py-2.5 pr-3 font-sans text-sm whitespace-nowrap">
                        {k.sonuc.durum}
                      </td>
                      <td className="py-2.5 pr-2 text-right font-sans whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSeciliNo(k.no);
                            setIncelemeModu(durum.tur !== 'sonuc');
                          }}
                          aria-pressed={secili}
                          className={`cursor-pointer rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors ${
                            secili
                              ? 'border-aku-green bg-aku-green text-white'
                              : 'border-aku-ink/20 hover:bg-aku-ink/5'
                          }`}
                        >
                          {secili ? 'Seçili' : 'Göster'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
