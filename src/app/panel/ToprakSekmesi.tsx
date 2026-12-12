'use client';

import { useRef, useState, type FormEvent } from 'react';
import { CalendarCheck, Sprout, Trash2 } from 'lucide-react';
import { BuyukSayi, Cubuk, Etiket, Kart, Rozet, sayi, seviyeTonu, skorTonu } from '@/components/ui';
import { toprakGirdiSchema, type ToprakGirdi, type ToprakSonuc } from '@/lib/schemas';
import { FormDugmeleri, SonucAlani, useAI } from './useAI';

type Alan = keyof ToprakGirdi;

interface AlanTanimi {
  ad: Alan;
  etiket: string;
  kisaEtiket: string;
  birim: string;
  ideal: string;
  ornek: string;
  adim: string;
  min: number;
  max: number;
  ondalik: number;
  idealMi: (deger: number) => boolean;
}

const ALANLAR: AlanTanimi[] = [
  {
    ad: 'ph',
    etiket: 'pH',
    kisaEtiket: 'pH',
    birim: '',
    ideal: 'İdeal: 6,0–7,0',
    ornek: '6.5',
    adim: '0.1',
    min: 0,
    max: 14,
    ondalik: 1,
    idealMi: (v) => v >= 6 && v <= 7,
  },
  {
    ad: 'nem',
    etiket: 'Nem',
    kisaEtiket: 'Nem',
    birim: '%',
    ideal: 'İdeal: %20–40',
    ornek: '30',
    adim: '1',
    min: 0,
    max: 100,
    ondalik: 0,
    idealMi: (v) => v >= 20 && v <= 40,
  },
  {
    ad: 'sicaklik',
    etiket: 'Sıcaklık',
    kisaEtiket: 'Sıcaklık',
    birim: '°C',
    ideal: 'İdeal: 15–28 °C',
    ornek: '22',
    adim: '0.5',
    min: -20,
    max: 60,
    ondalik: 1,
    idealMi: (v) => v >= 15 && v <= 28,
  },
  {
    ad: 'organikMadde',
    etiket: 'Organik madde',
    kisaEtiket: 'Organik',
    birim: '%',
    ideal: 'İdeal: ≥ %3',
    ornek: '3.5',
    adim: '0.1',
    min: 0,
    max: 100,
    ondalik: 1,
    idealMi: (v) => v >= 3,
  },
  {
    ad: 'asbest',
    etiket: 'Asbest',
    kisaEtiket: 'Asbest',
    birim: '%',
    ideal: 'Sınır: < %0,1',
    ornek: '0.05',
    adim: '0.01',
    min: 0,
    max: 100,
    ondalik: 2,
    idealMi: (v) => v < 0.1,
  },
];

const BOS: Record<Alan, string> = { ph: '', nem: '', sicaklik: '', organikMadde: '', asbest: '' };

interface Senaryo {
  id: string;
  etiket: string;
  degerler: Record<Alan, string>;
}

const SENARYOLAR: Senaryo[] = [
  {
    id: 'moloz-sonrasi',
    etiket: 'Moloz sonrası',
    degerler: { ph: '8.4', nem: '12', sicaklik: '31', organikMadde: '0.9', asbest: '0.8' },
  },
  {
    id: 'kompost-sonrasi',
    etiket: 'Kompost sonrası',
    degerler: { ph: '7.4', nem: '24', sicaklik: '25', organikMadde: '2.1', asbest: '0.08' },
  },
  {
    id: 'ekime-yakin',
    etiket: 'Ekime yakın',
    degerler: { ph: '6.6', nem: '32', sicaklik: '22', organikMadde: '4.2', asbest: '0.02' },
  },
];

interface Kayit {
  no: number;
  saat: string;
  girdi: ToprakGirdi;
  sonuc: ToprakSonuc;
}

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

export default function ToprakSekmesi() {
  const { durum, calistir } = useAI<ToprakSonuc>('/api/ai/toprak');
  const [form, setForm] = useState<Record<Alan, string>>(BOS);
  const [uyari, setUyari] = useState<string | null>(null);
  const [kayitlar, setKayitlar] = useState<Kayit[]>([]);
  const [seciliNo, setSeciliNo] = useState<number | null>(null);
  const sonForm = useRef<Record<Alan, string> | null>(null);
  const kayitSayaci = useRef(0);
  const mesgul = durum.tur === 'yukleniyor';

  const gonder = async (degerler: Record<Alan, string>) => {
    const bosVar = ALANLAR.some((a) => degerler[a.ad].trim() === '');
    if (bosVar) {
      setUyari('Tüm ölçüm alanlarını doldur.');
      return;
    }

    const hamGirdi = {
      ph: Number(degerler.ph),
      nem: Number(degerler.nem),
      sicaklik: Number(degerler.sicaklik),
      organikMadde: Number(degerler.organikMadde),
      asbest: Number(degerler.asbest),
    };
    const dogrulama = toprakGirdiSchema.safeParse(hamGirdi);
    if (!dogrulama.success) {
      setUyari('Ölçüm değerleri geçerli aralıklarda olmalı.');
      return;
    }

    setUyari(null);
    sonForm.current = degerler;
    const girdi = dogrulama.data;
    const sonuc = await calistir(girdi);
    if (!sonuc) return;

    kayitSayaci.current += 1;
    const no = kayitSayaci.current;
    const saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    setKayitlar((onceki) => [{ no, saat, girdi, sonuc }, ...onceki]);
    setSeciliNo(no);
  };

  const tekrarDene = () => {
    if (sonForm.current) void gonder(sonForm.current);
  };

  const formGonder = (e: FormEvent) => {
    e.preventDefault();
    void gonder(form);
  };

  const kayitlariTemizle = () => {
    setKayitlar([]);
    setSeciliNo(null);
    kayitSayaci.current = 0;
  };

  const aktifKayit = kayitlar.find((k) => k.no === seciliNo) ?? kayitlar[0] ?? null;
  const aktifIndeks = aktifKayit ? kayitlar.findIndex((k) => k.no === aktifKayit.no) : -1;
  const oncekiKayit = aktifIndeks >= 0 ? (kayitlar[aktifIndeks + 1] ?? null) : null;
  const aktifFark =
    aktifKayit && oncekiKayit
      ? aktifKayit.sonuc.saglikSkoru - oncekiKayit.sonuc.saglikSkoru
      : null;

  const genelFark =
    kayitlar.length >= 2
      ? kayitlar[0].sonuc.saglikSkoru - kayitlar[kayitlar.length - 1].sonuc.saglikSkoru
      : null;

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

            <div className="flex flex-col gap-2">
              <Etiket>Hazır aşama seç</Etiket>
              <div className="flex flex-wrap gap-2">
                {SENARYOLAR.map((s) => {
                  const secili = ALANLAR.every((a) => form[a.ad] === s.degerler[a.ad]);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={mesgul}
                      onClick={() => {
                        setUyari(null);
                        setForm(s.degerler);
                      }}
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                        secili
                          ? 'border-aku-green bg-aku-green text-white'
                          : 'border-aku-ink/20 hover:bg-aku-ink/5'
                      }`}
                    >
                      {s.etiket}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ALANLAR.map((a) => (
                <label
                  key={a.ad}
                  className={`flex flex-col gap-1.5 text-sm font-medium ${
                    a.ad === 'asbest' ? 'sm:col-span-2' : ''
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-2">
                    <span>
                      {a.etiket}
                      {a.birim && (
                        <span className="ml-1 font-normal text-aku-ink/60">({a.birim})</span>
                      )}
                    </span>
                    <span className="text-xs font-normal text-aku-ink/60">{a.ideal}</span>
                  </span>
                  <input
                    type="number"
                    required
                    inputMode="decimal"
                    step={a.adim}
                    min={a.min}
                    max={a.max}
                    placeholder={a.ornek}
                    value={form[a.ad]}
                    onChange={(e) => {
                      setUyari(null);
                      setForm((f) => ({ ...f, [a.ad]: e.target.value }));
                    }}
                    className="rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums outline-none focus:border-aku-green"
                  />
                </label>
              ))}
            </div>

            {uyari && (
              <p role="alert" className="text-sm font-medium text-aku-tomato">
                {uyari}
              </p>
            )}

            <FormDugmeleri
              gonderMetni="Toprağı değerlendir"
              mesgul={mesgul}
              ornek={() => {
                setForm(SENARYOLAR[0].degerler);
                void gonder(SENARYOLAR[0].degerler);
              }}
            />
          </form>
        </Kart>

        <SonucAlani
          adimlar={['Ölçüm yapay zekaya gönderildi', 'Değerler ideal aralıklarla karşılaştırılıyor', 'Skor, kompost dozu ve süre hesaplanıyor']}
          durum={durum}
          tekrar={tekrarDene}
          ipucu="Ölçümü gönder; sağlık skoru, riskler, kompost dozu ve ekime hazır olma tahmini burada görünecek."
        >
          {(v) => {
            const sonuc = aktifKayit ? aktifKayit.sonuc : v;
            const girdi = aktifKayit ? aktifKayit.girdi : null;
            return (
              <Kart className="flex flex-col gap-6">
                {aktifKayit && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-aku-ink/10 pb-3">
                    <Etiket>
                      Kayıt #{aktifKayit.no} · {aktifKayit.saat}
                    </Etiket>
                    {aktifFark !== null && (
                      <span
                        className={`text-xs font-medium ${
                          aktifFark >= 0 ? 'text-aku-green' : 'text-aku-soil'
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
                    etiket="Toprak sağlık skoru"
                    deger={sayi(sonuc.saglikSkoru)}
                    birim="/ 100"
                    ton={skorTonu(sonuc.saglikSkoru)}
                  />
                  <Rozet ton={skorTonu(sonuc.saglikSkoru)}>{sonuc.durum}</Rozet>
                </div>

                <Cubuk oran={sonuc.saglikSkoru} ton={skorTonu(sonuc.saglikSkoru)} />

                {girdi && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {ALANLAR.map((a) => {
                      const deger = girdi[a.ad];
                      const uygun = a.idealMi(deger);
                      return (
                        <div
                          key={a.ad}
                          className={`flex flex-col gap-0.5 rounded-xl border px-2.5 py-2 ${
                            uygun
                              ? 'border-aku-green/30 bg-aku-sand/60'
                              : 'border-aku-ink/10 bg-aku-sand'
                          }`}
                        >
                          <span className="text-xs text-aku-ink/60">{a.kisaEtiket}</span>
                          <span
                            className={`font-mono text-sm font-semibold tabular-nums ${
                              uygun ? 'text-aku-green' : 'text-aku-soil'
                            }`}
                          >
                            {degerBicimle(a, deger)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1 rounded-xl bg-aku-sand p-4">
                    <Sprout className="h-5 w-5 text-aku-green" />
                    <p className="font-mono text-2xl font-semibold tabular-nums">
                      {sayi(sonuc.kompostDozu.tonDonum, 1)}
                      <span className="ml-1 text-sm font-normal text-aku-ink/60">
                        ton / dönüm
                      </span>
                    </p>
                    <p className="text-xs text-aku-ink/70">Kompost dozu. {sonuc.kompostDozu.not}</p>
                  </div>
                  <div className="flex flex-col gap-1 rounded-xl bg-aku-sand p-4">
                    <CalendarCheck className="h-5 w-5 text-aku-green" />
                    <p className="font-mono text-2xl font-semibold tabular-nums">
                      {sayi(sonuc.ekimeHazir.hafta)}
                      <span className="ml-1 text-sm font-normal text-aku-ink/60">hafta</span>
                    </p>
                    <p className="text-xs text-aku-ink/70">Ekime hazır. {sonuc.ekimeHazir.not}</p>
                  </div>
                </div>

                {sonuc.riskler.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <Etiket>Riskler</Etiket>
                    <div className="flex flex-wrap gap-2">
                      {sonuc.riskler.map((r, i) => (
                        <Rozet key={`${r.baslik}-${i}`} ton={seviyeTonu(r.seviye)}>
                          {r.baslik}
                        </Rozet>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <Etiket>İyileştirme adımları</Etiket>
                  <ol className="flex flex-col gap-2 text-sm">
                    {sonuc.adimlar.map((adim, i) => (
                      <li key={`${adim}-${i}`} className="flex gap-3">
                        <span className="font-mono font-semibold text-aku-green">{i + 1}</span>
                        <span>{adim}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <p className="border-t border-aku-ink/10 pt-3 text-xs text-aku-ink/60">
                  Bu değerlendirme risk tahmini sunar; kesin asbest tespiti laboratuvar analizi
                  gerektirir.
                </p>
              </Kart>
            );
          }}
        </SonucAlani>
      </div>

      <Kart>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-lg font-semibold">Ölçüm kayıtları</h2>
              {genelFark !== null && (
                <span
                  className={`text-xs font-medium ${
                    genelFark >= 0 ? 'text-aku-green' : 'text-aku-soil'
                  }`}
                >
                  İlk → Son:{' '}
                  <span className="font-mono font-semibold tabular-nums">
                    {sayi(kayitlar[kayitlar.length - 1].sonuc.saglikSkoru)} →{' '}
                    {sayi(kayitlar[0].sonuc.saglikSkoru)} ({farkBicimle(genelFark)})
                  </span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Etiket>Bu oturum · {kayitlar.length} kayıt</Etiket>
              {kayitlar.length > 0 && (
                <button
                  type="button"
                  onClick={kayitlariTemizle}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-aku-ink/15 px-3 py-1 text-xs font-medium text-aku-ink/70 transition-colors hover:border-aku-ink/30 hover:text-aku-ink"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Temizle
                </button>
              )}
            </div>
          </div>

          {kayitlar.length === 0 ? (
            <p className="text-sm text-aku-ink/60">
              Gönderdiğin her ölçüm buraya eklenir; toprağın iyileşmesini kayıt kayıt izlersin.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-2xl text-left text-sm">
                <thead>
                  <tr className="border-b border-aku-ink/10 font-mono text-xs tracking-widest text-aku-ink/60 uppercase">
                    <th className="py-2 pr-3 font-normal">#</th>
                    <th className="py-2 pr-3 font-normal">Saat</th>
                    {ALANLAR.map((a) => (
                      <th key={a.ad} className="py-2 pr-3 font-normal">
                        {a.kisaEtiket}
                      </th>
                    ))}
                    <th className="py-2 pr-3 font-normal">Skor</th>
                    <th className="py-2 pr-3 font-normal">Değişim</th>
                    <th className="py-2 pr-3 font-normal">Durum</th>
                    <th className="py-2 font-normal text-right">Detay</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {kayitlar.map((k, indeks) => {
                    const onceki = kayitlar[indeks + 1];
                    const fark = onceki ? k.sonuc.saglikSkoru - onceki.sonuc.saglikSkoru : null;
                    const secili = aktifKayit?.no === k.no;
                    return (
                      <tr
                        key={k.no}
                        className={`border-b border-aku-ink/5 transition-colors ${
                          secili ? 'bg-aku-sand' : 'hover:bg-aku-sand/50'
                        }`}
                      >
                        <td className="py-2.5 pr-3 pl-2 whitespace-nowrap">{k.no}</td>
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
                                ? 'text-aku-green'
                                : 'text-aku-soil'
                          }`}
                        >
                          {fark === null ? '—' : farkBicimle(fark)}
                        </td>
                        <td className="py-2.5 pr-3 font-sans whitespace-nowrap">
                          <Rozet ton={skorTonu(k.sonuc.saglikSkoru)}>{k.sonuc.durum}</Rozet>
                        </td>
                        <td className="py-2.5 pr-2 text-right font-sans whitespace-nowrap">
                          <button
                            type="button"
                            disabled={durum.tur !== 'sonuc'}
                            onClick={() => setSeciliNo(k.no)}
                            aria-pressed={secili}
                            className={`cursor-pointer rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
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
        </div>
      </Kart>
    </div>
  );
}
