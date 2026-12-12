'use client';

import { useState, type FormEvent } from 'react';
import { CalendarCheck, Sprout } from 'lucide-react';
import { BuyukSayi, Cubuk, Etiket, Kart, Rozet, sayi, seviyeTonu, skorTonu } from '@/components/ui';
import type { ToprakGirdi, ToprakSonuc } from '@/lib/schemas';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

type Alan = keyof ToprakGirdi;

const ALANLAR: { ad: Alan; etiket: string; birim: string; adim: string; min: number; max: number }[] = [
  { ad: 'ph', etiket: 'pH', birim: '', adim: '0.1', min: 0, max: 14 },
  { ad: 'nem', etiket: 'Nem', birim: '%', adim: '1', min: 0, max: 100 },
  { ad: 'sicaklik', etiket: 'Sıcaklık', birim: '°C', adim: '0.5', min: -20, max: 60 },
  { ad: 'organikMadde', etiket: 'Organik madde', birim: '%', adim: '0.1', min: 0, max: 100 },
  { ad: 'asbest', etiket: 'Asbest', birim: '%', adim: '0.01', min: 0, max: 100 },
];

const BOS: Record<Alan, string> = { ph: '', nem: '', sicaklik: '', organikMadde: '', asbest: '' };
// Molozun kalktığı, henüz iyileştirilmemiş bir arazi.
const ORNEK: Record<Alan, string> = {
  ph: '8.4',
  nem: '12',
  sicaklik: '31',
  organikMadde: '0.9',
  asbest: '0.8',
};

interface Kayit {
  no: number;
  saat: string;
  girdi: ToprakGirdi;
  skor: number;
  durum: string;
}

export default function ToprakSekmesi() {
  const { durum, calistir, tekrar } = useAI<ToprakSonuc>('/api/ai/toprak');
  const [form, setForm] = useState(BOS);
  const [kayitlar, setKayitlar] = useState<Kayit[]>([]);
  const mesgul = durum.tur === 'yukleniyor';

  const gonder = async (degerler: Record<Alan, string>) => {
    const girdi: ToprakGirdi = {
      ph: Number(degerler.ph),
      nem: Number(degerler.nem),
      sicaklik: Number(degerler.sicaklik),
      organikMadde: Number(degerler.organikMadde),
      asbest: Number(degerler.asbest),
    };
    const sonuc = await calistir(girdi);
    if (!sonuc) return;
    setKayitlar((onceki) => [
      {
        no: onceki.length + 1,
        saat: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        girdi,
        skor: sonuc.saglikSkoru,
        durum: sonuc.durum,
      },
      ...onceki,
    ]);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    void gonder(form);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Kart>
          <form onSubmit={formGonder} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold">Toprak ölçümü</h2>
              <p className="text-sm text-aku-ink/70">
                Sahadan gelen ölçümü gir; yapay zeka sağlık skorunu ve iyileştirme planını çıkarır.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {ALANLAR.map((a) => (
                <label key={a.ad} className="flex flex-col gap-1.5 text-sm font-medium">
                  <span>
                    {a.etiket}
                    {a.birim && (
                      <span className="ml-1 font-normal text-aku-ink/60">({a.birim})</span>
                    )}
                  </span>
                  <input
                    type="number"
                    required
                    inputMode="decimal"
                    step={a.adim}
                    min={a.min}
                    max={a.max}
                    value={form[a.ad]}
                    onChange={(e) => setForm((f) => ({ ...f, [a.ad]: e.target.value }))}
                    className="rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums outline-none focus:border-aku-green"
                  />
                </label>
              ))}
            </div>
            <FormDugmeleri
              gonderMetni="Toprağı değerlendir"
              mesgul={mesgul}
              ornek={() => {
                setForm(ORNEK);
                void gonder(ORNEK);
              }}
            />
          </form>
        </Kart>

        <SonucAlani
          durum={durum}
          tekrar={tekrar}
          ipucu="Ölçümü gönder; sağlık skoru, riskler, kompost dozu ve ekime hazır olma tahmini burada görünecek."
        >
          {(v) => (
            <Kart className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <BuyukSayi
                  etiket="Toprak sağlık skoru"
                  deger={sayi(v.saglikSkoru)}
                  birim="/ 100"
                  ton={skorTonu(v.saglikSkoru)}
                />
                <Rozet ton={skorTonu(v.saglikSkoru)}>{v.durum}</Rozet>
              </div>
              <Cubuk oran={v.saglikSkoru} ton={skorTonu(v.saglikSkoru)} />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 rounded-xl bg-aku-sand p-4">
                  <Sprout className="h-5 w-5 text-aku-green" />
                  <p className="font-mono text-2xl font-semibold tabular-nums">
                    {sayi(v.kompostDozu.tonDonum, 1)}
                    <span className="ml-1 text-sm font-normal text-aku-ink/60">ton / dönüm</span>
                  </p>
                  <p className="text-xs text-aku-ink/70">Kompost dozu. {v.kompostDozu.not}</p>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-aku-sand p-4">
                  <CalendarCheck className="h-5 w-5 text-aku-green" />
                  <p className="font-mono text-2xl font-semibold tabular-nums">
                    {sayi(v.ekimeHazir.hafta)}
                    <span className="ml-1 text-sm font-normal text-aku-ink/60">hafta</span>
                  </p>
                  <p className="text-xs text-aku-ink/70">Ekime hazır. {v.ekimeHazir.not}</p>
                </div>
              </div>
              {v.riskler.length > 0 && (
                <div className="flex flex-col gap-2">
                  <Etiket>Riskler</Etiket>
                  <div className="flex flex-wrap gap-2">
                    {v.riskler.map((r) => (
                      <Rozet key={r.baslik} ton={seviyeTonu(r.seviye)}>
                        {r.baslik}
                      </Rozet>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-2">
                <Etiket>İyileştirme adımları</Etiket>
                <ol className="flex flex-col gap-2 text-sm">
                  {v.adimlar.map((adim, i) => (
                    <li key={adim} className="flex gap-3">
                      <span className="font-mono font-semibold text-aku-green">{i + 1}</span>
                      {adim}
                    </li>
                  ))}
                </ol>
              </div>
            </Kart>
          )}
        </SonucAlani>
      </div>

      <Kart>
        <div className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Ölçüm kayıtları</h2>
            <Etiket>Bu oturum · {kayitlar.length} kayıt</Etiket>
          </div>
          {kayitlar.length === 0 ? (
            <p className="text-sm text-aku-ink/60">
              Gönderdiğin her ölçüm buraya eklenir; toprağın iyileşmesini kayıt kayıt izlersin.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-xl text-left text-sm">
                <thead>
                  <tr className="border-b border-aku-ink/10 font-mono text-xs tracking-widest text-aku-ink/60 uppercase">
                    <th className="py-2 pr-3 font-normal">#</th>
                    <th className="py-2 pr-3 font-normal">Saat</th>
                    {ALANLAR.map((a) => (
                      <th key={a.ad} className="py-2 pr-3 font-normal">
                        {a.etiket}
                      </th>
                    ))}
                    <th className="py-2 pr-3 font-normal">Skor</th>
                    <th className="py-2 font-normal">Durum</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {kayitlar.map((k) => (
                    <tr key={k.no} className="border-b border-aku-ink/5">
                      <td className="py-2 pr-3">{k.no}</td>
                      <td className="py-2 pr-3">{k.saat}</td>
                      {ALANLAR.map((a) => (
                        <td key={a.ad} className="py-2 pr-3">
                          {sayi(k.girdi[a.ad], a.ad === 'asbest' ? 2 : 1)}
                        </td>
                      ))}
                      <td className="py-2 pr-3 font-semibold">{sayi(k.skor)}</td>
                      <td className="py-2 font-sans">
                        <Rozet ton={skorTonu(k.skor)}>{k.durum}</Rozet>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Kart>
    </div>
  );
}
