'use client';

import { useState, type FormEvent } from 'react';
import { BuyukSayi, Cubuk, Etiket, Kart, OranSatiri, Rozet, sayi, skorTonu } from '@/components/ui';
import {
  KOMPOST_ORNEGI,
  KOMPOST_PLAN_TURLERI,
  KOMPOST_VARSAYIMLARI,
  type KompostGirdi,
  type KompostSonuc,
} from '@/lib/schemas';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

type AtikTuru = (typeof KOMPOST_PLAN_TURLERI)[number];

const ATIK_ADI: Record<AtikTuru, string> = {
  'sebze-meyve': 'Sebze ve meyve hazırlık artığı',
  'cay-kahve': 'Çay ve kahve posası',
};

const aralik = ([alt, ust]: [number, number]) =>
  [alt, ust].map((deger) => sayi(deger, ust < 1 ? 2 : ust < 10 ? 1 : 0)).join(' – ');

export default function KompostSekmesi() {
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost');
  const [gunlukKg, setGunlukKg] = useState('');
  const [toplamaGunu, setToplamaGunu] = useState(String(KOMPOST_VARSAYIMLARI.toplamaGunu));
  const [turler, setTurler] = useState<AtikTuru[]>([]);
  const [uyari, setUyari] = useState<string | null>(null);
  const mesgul = durum.tur === 'yukleniyor';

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
    };
    void calistir(girdi);
  };

  const ornekGoster = () => {
    setGunlukKg(String(KOMPOST_ORNEGI.gunlukKg));
    setToplamaGunu(String(KOMPOST_ORNEGI.toplamaGunu));
    setTurler(KOMPOST_ORNEGI.atikTurleri);
    setUyari(null);
    void calistir({ ornek: true });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart className="self-start">
        <form onSubmit={formGonder} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold">Yemekhane atık kaydı</h2>
            <p className="text-sm text-aku-ink/70">
              Ayrı toplanan atığı gir. Tahmini kompost miktarını ve karışım önerisini gör.
            </p>
          </div>
          <fieldset disabled={mesgul} className="grid gap-4 sm:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
              <span>Günlük atık (kg)</span>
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
              <span>Aylık toplama günü</span>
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
              Pişmiş yemek, yağ, et ve süt ürünleri için tesisin kabul koşullarına bak.
            </p>
          </fieldset>
          {uyari && (
            <p role="alert" className="text-sm font-medium text-aku-tomato">
              {uyari}
            </p>
          )}
          <FormDugmeleri
            gonderMetni="Kompost planı çıkar"
            mesgul={mesgul}
            ornek={ornekGoster}
          />
        </form>
      </Kart>

      <SonucAlani
        adimlar={['Atık kaydı yapay zekaya gönderildi', 'Karışım ve karbon dengesi kuruluyor', 'Süre ve verimlilik değerlendiriliyor']}
        durum={durum}
        tekrar={tekrar}
        ipucu="Atığı kaydet veya örnek veriyi kullan. Kompost tahmini ve karışım önerisi burada görünecek."
      >
        {(v) => (
          <Kart className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Rozet ton={v.kaynak === 'ornek' ? 'toprak' : 'yesil'}>
                {v.kaynak === 'ornek' ? 'Örnek senaryo' : 'Yapay zeka önerisi'}
              </Rozet>
              <p className="text-sm text-aku-ink/75">
                {sayi(v.girdi.gunlukKg, Number.isInteger(v.girdi.gunlukKg) ? 0 : 2)} kg/gün · ayda {v.girdi.toplamaGunu} gün
              </p>
            </div>
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <div className="min-w-0">
                <Etiket>Aylık kompost tahmini</Etiket>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-aku-soil">
                  {aralik(v.aylikKompostAraligiKg)} <span className="text-base">kg</span>
                </p>
              </div>
              <div className="min-w-0">
                <Etiket>Tahmini uygulama alanı</Etiket>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-aku-green">
                  {aralik(v.alanAraligiM2)} <span className="text-base">m²</span>
                </p>
              </div>
            </div>
            <p className="rounded-xl bg-aku-sand p-3 text-xs leading-relaxed text-aku-ink/80">
              Hesapta günlük atık ve toplama günüyle birlikte %{KOMPOST_VARSAYIMLARI.donusumOrani.join('–')}
              {' '}dönüşüm ve dönüm başına {KOMPOST_VARSAYIMLARI.dozKgDonum.map((kg) => kg / 1000).join('–')} ton uygulama varsayılır.
              Araziye uygulamadan önce toprak ve kompost analizi değerlendirilir.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <BuyukSayi etiket="Tahmini olgunlaşma" deger={sayi(v.sureGun)} birim="gün" />
              <div className="flex flex-col gap-2">
                <BuyukSayi
                  etiket={v.kaynak === 'ornek' ? 'Örnek skor' : 'Model skoru'}
                  deger={sayi(v.verimlilikSkoru)}
                  birim="/ 100"
                  ton={skorTonu(v.verimlilikSkoru)}
                />
                <Cubuk oran={v.verimlilikSkoru} ton={skorTonu(v.verimlilikSkoru)} />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Etiket>Başlangıç karışımı</Etiket>
              {v.karisim.map((k) => (
                <OranSatiri
                  key={k.bilesen}
                  ad={k.bilesen}
                  deger={`%${sayi(k.oran)}`}
                  oran={k.oran}
                  ton="toprak"
                />
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <Etiket>Öneriler</Etiket>
              <ul className="flex flex-col gap-2 text-sm">
                {v.oneriler.map((o) => (
                  <li key={o} className="flex gap-3">
                    <span className="font-semibold text-aku-green">·</span>
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </Kart>
        )}
      </SonucAlani>
    </div>
  );
}
