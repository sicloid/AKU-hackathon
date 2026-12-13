'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { KOMPOST_YOGUNLUGU } from '@/app/simulasyon/model';
import { Kart, OranSatiri, sayi } from '@/components/ui';
import {
  KOMPOST_ORNEGI,
  KOMPOST_PLAN_TURLERI,
  KOMPOST_VARSAYIMLARI,
  type KompostGirdi,
  type KompostSonuc,
} from '@/lib/schemas';
import { gerekliToplamaGunu, ilkOlcum, kompostIhtiyaciTon, kompostKatmanCm, katmanSayisi, useTarla } from './tarla';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

type AtikTuru = (typeof KOMPOST_PLAN_TURLERI)[number];

const ATIK_ADI: Record<AtikTuru, string> = {
  'sebze-meyve': 'Sebze ve meyve hazırlık artığı',
  'cay-kahve': 'Çay ve kahve posası',
};

const aralik = ([alt, ust]: [number, number]) =>
  [alt, ust].map((deger) => sayi(deger, ust < 1 ? 2 : ust < 10 ? 1 : 0)).join(' – ');

export default function KompostSekmesi() {
  const { tarla, kompostKaydet } = useTarla();
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost', 'kompost');
  const onceki = tarla.kompost?.girdi;
  const [gunlukKg, setGunlukKg] = useState(onceki ? String(onceki.gunlukKg) : '');
  const [toplamaGunu, setToplamaGunu] = useState(
    String(onceki?.toplamaGunu ?? KOMPOST_VARSAYIMLARI.toplamaGunu),
  );
  const [turler, setTurler] = useState<AtikTuru[]>([...KOMPOST_PLAN_TURLERI]);
  const [uyari, setUyari] = useState<string | null>(null);
  const mesgul = durum.tur === 'yukleniyor';
  const otomatikCalisti = useRef(false);
  // Doz ve ihtiyaç toprak ölçümünden gelir (Toprak adımı tarlaya yazınca burada görünür).
  const ihtiyac = kompostIhtiyaciTon(tarla);
  const ilkDoz = ilkOlcum(tarla)?.sonuc.kompostDozu.tonDonum;
  const dozTonDonum = ilkDoz !== undefined && ilkDoz > 0 ? ilkDoz : undefined;
  const katman = kompostKatmanCm(tarla);

  const gonder = async (girdi: KompostGirdi | { ornek: true; dozTonDonum?: number }) => {
    const sonuc = await calistir(girdi);
    if (sonuc) kompostKaydet(sonuc);
  };

  // Yeniden deneme de ilk gönderim gibi sonucu tarlaya yazar.
  const tekrarDene = async () => {
    const sonuc = await tekrar();
    if (sonuc) kompostKaydet(sonuc);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    if (turler.length === 0) {
      setUyari('En az bir atık türü seç.');
      return;
    }
    setUyari(null);
    const girdi: KompostGirdi = {
      gunlukKg: Number(gunlukKg),
      toplamaGunu: Number(toplamaGunu),
      atikTurleri: turler,
      dozTonDonum,
    };
    void gonder(girdi);
  };

  const ornekGoster = () => {
    setGunlukKg(String(KOMPOST_ORNEGI.gunlukKg));
    setToplamaGunu(String(KOMPOST_ORNEGI.toplamaGunu));
    setTurler(KOMPOST_ORNEGI.atikTurleri);
    setUyari(null);
    void gonder({ ornek: true, dozTonDonum });
  };

  // "Örnek tarlayla başla": ilk ölçüm var ve plan yoksa örnek bir kez kendiliğinden çalışır (plan gelince bayrak sıfırlanır).
  useEffect(() => {
    if (tarla.kompost) {
      otomatikCalisti.current = false;
      return;
    }
    if (!tarla.otomatik || tarla.olcumler.length === 0 || otomatikCalisti.current) return;
    otomatikCalisti.current = true;
    ornekGoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnızca otomatik/ölçüm/plan değişince tetiklenir
  }, [tarla.otomatik, tarla.olcumler.length, tarla.kompost]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart className="self-start">
        <div className="flex flex-col gap-4">
        <p className="text-sm text-aku-ink/70">
          Toprak ölçümü bitince bu adım kendiliğinden çalışır: örnek mutfak artığı değerleriyle
          karışım ve süre modele hesaplatılır, doz toprak ölçümünden gelir. Değer girmen gerekmez.
        </p>
        <details>
          <summary className="cursor-pointer text-sm font-medium text-aku-green-dark underline underline-offset-4">
            Değerleri elle gir
          </summary>
          <div className="pt-5">
        <form onSubmit={formGonder} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold">Mutfak artığı</h2>
            <p className="text-sm text-aku-ink/70">
              Yemekhane mutfağında kaynağında ayrılan sebze-meyve artığı ve çay-kahve posası.
            </p>
            <p className="text-sm text-aku-ink/70">
              {ihtiyac !== null ? (
                <>
                  Bu tarlanın ihtiyacı:{' '}
                  <span className="font-mono tabular-nums">{sayi(ihtiyac, 1)}</span> ton (Toprak
                  Sağlığı&apos;ndan).
                </>
              ) : (
                'Kompost dozu toprak ölçümünden gelir; Toprak adımında ölçüm yapınca bu tarlanın ihtiyacı burada görünür.'
              )}
            </p>
          </div>
          <fieldset disabled={mesgul} className="grid gap-4 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              <span>Günlük mutfak artığı (kg)</span>
              <input
                type="number"
                required
                inputMode="decimal"
                min={1}
                max={100000}
                step="any"
                value={gunlukKg}
                onChange={(e) => setGunlukKg(e.target.value)}
                className="w-full rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums focus:border-aku-green"
              />
            </label>
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              <span>Ayda kaç gün toplanır</span>
              <input
                type="number"
                required
                inputMode="numeric"
                min={1}
                max={31}
                value={toplamaGunu}
                onChange={(e) => setToplamaGunu(e.target.value)}
                className="w-full rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums focus:border-aku-green"
              />
            </label>
          </fieldset>
          <fieldset disabled={mesgul} className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Atık türleri</legend>
            <div className="flex flex-wrap gap-2">
              {KOMPOST_PLAN_TURLERI.map((t) => {
                const secili = turler.includes(t);
                return (
                  <label
                    key={t}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-aku-green ${
                      secili
                        ? 'border-aku-green bg-aku-green text-white'
                        : 'border-aku-ink/20 hover:bg-aku-ink/5'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={secili}
                      onChange={() =>
                        setTurler((o) => (secili ? o.filter((x) => x !== t) : [...o, t]))
                      }
                    />
                    {ATIK_ADI[t]}
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-aku-ink/70">
              Pişmiş yemek ve tabak artığı ayrı tesise gider.
            </p>
          </fieldset>
          {uyari && (
            <p role="alert" className="text-sm font-medium text-aku-soil">
              {uyari}
            </p>
          )}
          <FormDugmeleri
            gonderMetni="Kompostu planla"
            mesgul={mesgul}
            ornek={ornekGoster}
          />
        </form>
          </div>
        </details>
        </div>
      </Kart>

      <SonucAlani
        adimlar={['Atık bilgisi gönderildi', 'Karışım, miktar ve süre hesaplanıyor']}
        durum={durum}
        tekrar={tekrarDene}
        ipucu="Henüz plan yok. Günlük artığı ve türünü gir ya da örnekle dene."
        sonraki={{ etiket: 'Plan sonrası beklenen durum', adim: 'toprak' }}
        kaynak={durum.tur === 'sonuc' && durum.veri.kaynak === 'kayitli' ? 'kayitli' : 'yz'}
      >
        {(v) => {
          const gun = gerekliToplamaGunu({ ...tarla, kompost: v });
          const doz = v.girdi.dozTonDonum;
          return (
            <div className="flex flex-col gap-6">
              <p className="text-sm text-aku-ink/75">
                Girdi: günde{' '}
                <span className="font-mono tabular-nums">
                  {sayi(v.girdi.gunlukKg, Number.isInteger(v.girdi.gunlukKg) ? 0 : 2)}
                </span>{' '}
                kg, ayda <span className="font-mono tabular-nums">{v.girdi.toplamaGunu}</span> toplama günü.
              </p>
              {v.kaynak === 'kayitli' && (
                <p className="text-sm text-aku-soil">
                  Model yanıt vermedi; karışım ve süre kayıtlı örnekten alındı, miktar ve alan senin girdinden hesaplandı.
                </p>
              )}
              {ihtiyac !== null && katman !== null && ilkDoz !== undefined && (
                <div className="flex flex-col gap-1 rounded-xl bg-aku-green/10 p-4">
                  <h3 className="font-semibold">Bu tarlaya serilecek kompost</h3>
                  <p>
                    <span className="font-mono text-2xl font-semibold tabular-nums">{sayi(ihtiyac, 1)}</span>{' '}
                    ton, yaklaşık{' '}
                    <span className="font-mono text-2xl font-semibold tabular-nums">{katmanSayisi(katman)}</span>{' '}
                    cm kalınlığında
                  </p>
                  <p className="text-xs text-aku-ink/70">
                    {sayi(ilkDoz, 1)} ton/dönüm × {sayi(tarla.alanDonum)} dönüm; kalınlık, kompostun
                    yaklaşık {sayi(KOMPOST_YOGUNLUGU)} kg/m³ yoğunluğuyla (örnek değer) hesaplanır.
                  </p>
                </div>
              )}
              <dl className="flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Aylık kompost</dt>
                  <dd>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {v.aylikKompostAraligiKg.map((kg) => sayi(kg / 1000, 1)).join(' – ')}
                    </span>{' '}
                    ton
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Uygulanabilecek alan</dt>
                  <dd>
                    <span className="font-mono text-lg font-semibold tabular-nums">
                      {aralik(v.alanAraligiDonumAylik)}
                    </span>{' '}
                    dönüm
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Olgunlaşma</dt>
                  <dd>
                    <span className="font-mono tabular-nums">{sayi(v.sureGun)}</span> gün (yaklaşık{' '}
                    <span className="font-mono tabular-nums">{sayi(v.sureGun / 7, 1)}</span> hafta)
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <dt>Karışım verimi</dt>
                  <dd>
                    <span className="font-mono tabular-nums">{sayi(v.verimlilikSkoru)}</span> / 100
                  </dd>
                </div>
                {gun !== null && ihtiyac !== null && (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <dt>Tarlanın ihtiyacı için gereken toplama</dt>
                      <dd>
                        <span className="font-mono tabular-nums">{sayi(gun)}</span> gün
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <dt>Kompost hazır</dt>
                      <dd>
                        <span className="font-mono tabular-nums">{sayi(gun + v.sureGun)}</span>. gün
                      </dd>
                    </div>
                  </>
                )}
              </dl>
              {gun === null && (
                <p className="text-sm text-aku-ink/70">
                  Tarlanın ihtiyacı ve hazır olma günü, Toprak adımında ölçüm yapılınca hesaplanır.
                </p>
              )}
              <p className="text-xs leading-relaxed text-aku-ink/70">
                Hesap: atığın %{KOMPOST_VARSAYIMLARI.donusumOrani.join('–')}&apos;ı komposta döner; dönüme{' '}
                {doz ? `${sayi(doz, 1)} ton (toprak ölçümünün önerisi)` : KOMPOST_VARSAYIMLARI.dozKgDonum.map((kg) => kg / 1000).join('–') + ' ton'}{' '}
                uygulanır. Araziye uygulamadan önce toprak ve kompost analizi yapılır.
              </p>
              <div className="flex flex-col gap-4">
                <h3 className="font-semibold">Başlangıç karışımı</h3>
                {v.karisim.map((k, i) => (
                  <OranSatiri
                    key={`${i}-${k.bilesen}`}
                    ad={k.bilesen}
                    deger={`%${sayi(k.oran)}`}
                    oran={k.oran}
                    ton="toprak"
                  />
                ))}
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-semibold">Öneriler</h3>
                <ul className="list-disc pl-5 text-sm marker:text-aku-ink/40">
                  {v.oneriler.map((o, i) => (
                    <li key={`${i}-${o}`}>{o}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        }}
      </SonucAlani>
    </div>
  );
}
