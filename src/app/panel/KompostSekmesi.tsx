'use client';

import { useState, type FormEvent } from 'react';
import { BuyukSayi, Cubuk, Etiket, Kart, OranSatiri, sayi, skorTonu } from '@/components/ui';
import { ATIK_TURLERI, type KompostGirdi, type KompostSonuc } from '@/lib/schemas';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

type AtikTuru = (typeof ATIK_TURLERI)[number];

const ATIK_ADI: Record<AtikTuru, string> = {
  'sebze-meyve': 'Sebze ve meyve',
  'pismis-yemek': 'Pişmiş yemek',
  'ekmek-hamur': 'Ekmek ve hamur işi',
  'et-sut': 'Et ve süt ürünü',
  'cay-kahve': 'Çay ve kahve posası',
};

// Orta büyüklükte bir kampüs yemekhanesi.
const ORNEK: { gunlukKg: string; turler: AtikTuru[] } = {
  gunlukKg: '1850',
  turler: ['sebze-meyve', 'pismis-yemek', 'ekmek-hamur', 'cay-kahve'],
};

export default function KompostSekmesi() {
  const { durum, calistir, tekrar } = useAI<KompostSonuc>('/api/ai/kompost');
  const [gunlukKg, setGunlukKg] = useState('');
  const [turler, setTurler] = useState<AtikTuru[]>([]);
  const [uyari, setUyari] = useState<string | null>(null);
  const mesgul = durum.tur === 'yukleniyor';

  const gonder = (kg: string, secili: AtikTuru[]) => {
    if (secili.length === 0) {
      setUyari('En az bir atık türü seç.');
      return;
    }
    setUyari(null);
    const girdi: KompostGirdi = { gunlukKg: Number(kg), atikTurleri: secili };
    void calistir(girdi);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    gonder(gunlukKg, turler);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Kart>
        <form onSubmit={formGonder} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold">Yemekhane atık kaydı</h2>
            <p className="text-sm text-aku-ink/70">
              Günlük atığı gir; yapay zeka kompost miktarını, karışımı ve iyileştireceği alanı
              hesaplar.
            </p>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>
              Günlük yemek atığı <span className="font-normal text-aku-ink/60">(kg)</span>
            </span>
            <input
              type="number"
              required
              inputMode="decimal"
              min={1}
              max={100000}
              value={gunlukKg}
              onChange={(e) => setGunlukKg(e.target.value)}
              className="rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums outline-none focus:border-aku-green"
            />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">Atık türleri</legend>
            <div className="flex flex-wrap gap-2">
              {ATIK_TURLERI.map((t) => {
                const secili = turler.includes(t);
                return (
                  <label
                    key={t}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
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
          </fieldset>
          {uyari && (
            <p role="alert" className="text-sm font-medium text-aku-tomato">
              {uyari}
            </p>
          )}
          <FormDugmeleri
            gonderMetni="Kompost planı çıkar"
            mesgul={mesgul}
            ornek={() => {
              setGunlukKg(ORNEK.gunlukKg);
              setTurler(ORNEK.turler);
              gonder(ORNEK.gunlukKg, ORNEK.turler);
            }}
          />
        </form>
      </Kart>

      <SonucAlani
        durum={durum}
        tekrar={tekrar}
        ipucu="Atık kaydını gönder; kompost miktarı, süre, karışım önerisi ve iyileştirilecek alan burada görünecek."
      >
        {(v) => (
          <Kart className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
              <BuyukSayi
                etiket="Aylık kompost"
                deger={sayi(v.aylikKompostKg)}
                birim="kg"
                ton="toprak"
              />
              <BuyukSayi etiket="İyileşen alan" deger={sayi(v.alanM2)} birim="m²" ton="yesil" />
              <BuyukSayi etiket="Olgunlaşma" deger={sayi(v.sureGun)} birim="gün" />
              <div className="flex flex-col gap-2">
                <BuyukSayi
                  etiket="Verimlilik"
                  deger={sayi(v.verimlilikSkoru)}
                  birim="/ 100"
                  ton={skorTonu(v.verimlilikSkoru)}
                />
                <Cubuk oran={v.verimlilikSkoru} ton={skorTonu(v.verimlilikSkoru)} />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Etiket>Karışım önerisi</Etiket>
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
