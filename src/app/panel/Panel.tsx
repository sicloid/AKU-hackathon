'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, TriangleAlert } from 'lucide-react';
import { sayi } from '@/components/ui';
import { KOMPOST_ORNEGI, KOMPOST_VARSAYIMLARI } from '@/lib/schemas';
import TarlaKamerasi from '../simulasyon/TarlaKamerasi';
import { ALANLAR, degerBicimle, katmanYaz, skorRengi, tonOndalik, yaz } from './bicim';
import { Bekleme, DolanCubuk, Olcu, Sayi, gelis } from './hareket';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import ToprakSekmesi from './ToprakSekmesi';
import {
  TarlaSaglayici,
  bertarafTon,
  beklenenSaglik,
  donguIlerleme,
  ekimeKalanHafta,
  yilSayisi,
  gerekliToplamaGunu,
  ilkOlcum,
  kompostIhtiyaciTon,
  kompostKatmanCm,
  sonOlcum,
  urunTonlari,
  uruneGidenTon,
  useTarla,
  type Adim,
  type Tarla,
} from './tarla';

// ───────── Adımlar ─────────

/** Adımların tek adı: bölüm başlığında ve özet bağlantılarında aynı kelimeler. Adım adı aynı zamanda bölümün #adresidir. */
const ADIMLAR: { ad: Adim; no: number; etiket: string }[] = [
  { ad: 'moloz', no: 1, etiket: 'Moloz analizi' },
  { ad: 'toprak', no: 2, etiket: 'Toprak ölçümü' },
  { ad: 'kompost', no: 3, etiket: 'Kompost planı' },
  { ad: 'dongu', no: 4, etiket: 'Döngü özeti' },
];

const HAT_ADI: Record<string, string> = {
  demir: 'Demir hattı',
  'tugla-agrega': 'Tuğla / agrega hattı',
  plastik: 'Plastik hattı',
  bertaraf: 'Bertaraf',
};

/** Ton değeri: 10 tonun altında bir ondalık. Birim ("ton") yanına düz yazıyla eklenir. */
const tonSayisi = (n: number) => yaz(n, tonOndalik(n));

// ───────── Ana eylem ─────────

/** Paneldeki tek domates rengi öğe. yenile: adım bileşenlerini sıfırdan kurar. */
function Baslat({ yenile }: { yenile: () => void }) {
  const { tarla, ornekBaslat } = useTarla();
  const calisiyor = Object.values(tarla.durum).includes('calisiyor');

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <button
        type="button"
        disabled={calisiyor}
        onClick={() => {
          ornekBaslat();
          yenile();
          bolumeKaydir('moloz');
        }}
        className="min-h-12 cursor-pointer self-start rounded-xl bg-aku-tomato px-6 py-3 font-semibold text-white hover:bg-aku-tomato/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Örnek tarlayla başla
      </button>
      <p className="text-sm text-aku-ink/70">
        Örnek tarla: {sayi(tarla.alanDonum)} dönüm, {sayi(tarla.molozTon)} ton moloz.
      </p>
    </div>
  );
}

// ───────── Adım başlıkları ─────────

type IstasyonDurumu = 'bos' | 'calisiyor' | 'hazir' | 'hata';

/** Başlıktaki değer: sayı eşaralıklı (ölçüm), sözcükler düz yazı. */
interface Deger {
  on?: string;
  sayi: string;
  son?: string;
}

interface Istasyon {
  adim: Adim;
  durum: IstasyonDurumu;
  deger: Deger | null;
}

function istasyonlar(t: Tarla): Istasyon[] {
  const ilerleme = donguIlerleme(t);
  const durumu = (adim: 'moloz' | 'toprak' | 'kompost', dolu: boolean): IstasyonDurumu =>
    t.durum[adim] === 'calisiyor' || t.durum[adim] === 'hata'
      ? t.durum[adim]
      : dolu
        ? 'hazir'
        : 'bos';

  const urune = uruneGidenTon(t);
  const ilk = ilkOlcum(t);
  const son = sonOlcum(t);
  const ihtiyac = kompostIhtiyaciTon(t);
  const katman = kompostKatmanCm(t);
  const hafta = ekimeKalanHafta(t);

  const skor: Deger | null =
    ilk && son && t.olcumler.length > 1
      ? { on: 'skor', sayi: `${sayi(ilk.sonuc.saglikSkoru)} → ${sayi(son.sonuc.saglikSkoru)}` }
      : ilk
        ? { on: 'skor', sayi: sayi(ilk.sonuc.saglikSkoru), son: '/ 100' }
        : null;

  return [
    {
      adim: 'moloz',
      durum: durumu('moloz', t.moloz !== null),
      deger: urune !== null ? { sayi: tonSayisi(urune), son: 'ton ürüne' } : null,
    },
    {
      adim: 'toprak',
      durum: durumu('toprak', t.olcumler.length > 0),
      deger: skor,
    },
    {
      adim: 'kompost',
      durum: durumu('kompost', t.kompost !== null),
      deger:
        ihtiyac !== null
          ? {
              sayi: tonSayisi(ihtiyac),
              son: katman !== null ? `ton · ${katmanYaz(katman)} cm kat` : 'ton kompost',
            }
          : null,
    },
    {
      adim: 'dongu',
      durum:
        ilerleme === 4
          ? 'hazir'
          : ilerleme === 3 && t.durum.toprak === 'calisiyor'
            ? 'calisiyor'
            : 'bos',
      deger: hafta !== null ? { on: 'ekime', sayi: yilSayisi(hafta), son: 'yıl' } : null,
    },
  ];
}

const DURUM_METNI: Record<IstasyonDurumu, string> = {
  bos: 'sırada',
  calisiyor: 'yanıt bekleniyor',
  hazir: 'tamam',
  hata: 'yanıt gelmedi',
};

/** Henüz değeri olmayan adımın başlık yanındaki kısa metni. */
const BEKLEME_METNI: Record<Adim, string> = {
  moloz: 'fotoğraf bekleniyor',
  toprak: 'moloz analizinden sonra',
  kompost: 'toprak ölçümünden sonra',
  dongu: 'kompost planından sonra',
};

/** Adım işareti: boşken numara, beklerken yeşil numara, bitince onay, hatada uyarı. */
function IstasyonIsareti({ durum, no }: { durum: IstasyonDurumu; no: number }) {
  if (durum === 'hata') {
    return <TriangleAlert aria-hidden className="h-8 w-8 shrink-0 text-aku-soil" />;
  }
  if (durum === 'hazir') {
    return (
      <span
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-aku-green text-white"
      >
        <Check className="h-5 w-5" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold tabular-nums ${
        durum === 'calisiyor' ? 'border-aku-green text-aku-green-dark' : 'border-aku-ink/25 text-aku-ink/70'
      }`}
    >
      {no}
    </span>
  );
}

/** Adımın başlığı: durum işareti, adı ve anahtar değeri. */
function AdimBasligi({ ist, no, etiket }: { ist: Istasyon; no: number; etiket: string }) {
  return (
    <div className="flex items-center gap-3">
      <IstasyonIsareti durum={ist.durum} no={no} />
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2
          id={`${ist.adim}-baslik`}
          className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase md:text-4xl"
        >
          <span className="sr-only">{no}. adım: </span>
          {etiket}
        </h2>
        <p
          aria-live="polite"
          className={`text-sm ${ist.durum === 'calisiyor' ? 'font-medium text-aku-green-dark' : 'text-aku-ink/70'}`}
        >
          <span className="sr-only">{DURUM_METNI[ist.durum]}. </span>
          {ist.deger ? (
            <>
              {ist.deger.on && <>{ist.deger.on} </>}
              <span className="font-mono text-base font-semibold text-aku-ink tabular-nums">
                {ist.deger.sayi}
              </span>
              {ist.deger.son && <> {ist.deger.son}</>}
            </>
          ) : ist.durum === 'bos' ? (
            BEKLEME_METNI[ist.adim]
          ) : (
            DURUM_METNI[ist.durum]
          )}
        </p>
      </div>
    </div>
  );
}

// ───────── Döngü özeti (4. adım) ─────────

/** Döngünün bir hattı; logodaki gibi moloz gri, toprak yeşil. İki hat aynı ağırlıkta. */
function Hat({
  renk,
  baslik,
  children,
}: {
  renk: 'moloz' | 'toprak';
  baslik: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`flex min-w-0 flex-col gap-5 border-t-4 pt-5 ${
        renk === 'moloz' ? 'border-aku-rubble' : 'border-aku-green'
      }`}
    >
      <h3 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase md:text-3xl">
        {baslik}
      </h3>
      {children}
    </section>
  );
}

/** Hattın satırı: ad (ve altında ayrıntı) solda, sayı sağda. */
function Satir({ ad, alt, deger }: { ad: string; alt?: string; deger: ReactNode }) {
  return (
    <li className="flex items-baseline justify-between gap-4 py-2.5">
      <span className="min-w-0">
        <span className="font-medium">{ad}</span>
        {alt && <span className="block text-sm text-aku-ink/70">{alt}</span>}
      </span>
      <span className="shrink-0 font-mono font-semibold whitespace-nowrap tabular-nums">{deger}</span>
    </li>
  );
}

function DonguOzeti() {
  const { tarla } = useTarla();
  const ilk = ilkOlcum(tarla);
  const sonrasi = tarla.olcumler.find((o) => o.asama === 'kompost-sonrasi');
  const beklenen = beklenenSaglik(tarla);

  if (donguIlerleme(tarla) < 4 || !ilk || !sonrasi || !beklenen) {
    return <Bekleme adimlar={['Kompost sonrası ölçüm gönderildi', 'Yeni skor hesaplanıyor']} />;
  }

  const satirlar = urunTonlari(tarla) ?? [];
  const hatlar = Object.entries(
    satirlar
      .filter((s) => s.hat !== 'bertaraf')
      .reduce<Record<string, { ton: number; urunler: string[] }>>((acc, s) => {
        const h = (acc[s.hat] ??= { ton: 0, urunler: [] });
        h.ton += s.ton;
        if (!h.urunler.includes(s.urun)) h.urunler.push(s.urun);
        return acc;
      }, {}),
  ).sort((a, b) => b[1].ton - a[1].ton);
  const urune = uruneGidenTon(tarla) ?? 0;
  const bertaraf = bertarafTon(tarla) ?? 0;
  const ihtiyac = kompostIhtiyaciTon(tarla) ?? 0;
  const gun = gerekliToplamaGunu(tarla);
  const katman = kompostKatmanCm(tarla);
  const yil = Number(yilSayisi(beklenen.hafta).replace(',', '.'));

  return (
    <div className="flex flex-col gap-12">
      <div className="grid gap-8 sm:grid-cols-2">
        <Olcu buyuk birim="yıl" etiket="sonra tarla ekime hazır">
          <Sayi son={yil} ondalik={1} />
        </Olcu>
        <div className="flex flex-col gap-3">
          <Olcu buyuk birim="/ 100" etiket="toprak sağlığı">
            {sayi(beklenen.once)} → <Sayi bas={beklenen.once} son={beklenen.sonra} />
          </Olcu>
          <DolanCubuk oran={beklenen.sonra} ton={skorRengi(beklenen.sonra)} />
        </div>
      </div>

      <div className="grid gap-10 md:grid-cols-2 md:gap-8">
        <Hat renk="moloz" baslik="Moloz ürüne döner.">
          <Olcu birim="ton" etiket={`${sayi(tarla.molozTon)} ton molozdan belediyeye ürün`}>
            <Sayi son={urune} ondalik={tonOndalik(urune)} />
          </Olcu>
          <ul className="flex flex-col divide-y divide-aku-ink/10">
            {hatlar.map(([hat, h]) => (
              <Satir
                key={hat}
                ad={HAT_ADI[hat] ?? hat}
                alt={h.urunler.join(', ')}
                deger={`${tonSayisi(h.ton)} ton`}
              />
            ))}
            {bertaraf > 0 && (
              <Satir ad="Bertaraf" deger={`${tonSayisi(bertaraf)} ton`} />
            )}
          </ul>
        </Hat>

        <Hat renk="toprak" baslik="Kampüs artığı toprağa döner.">
          <Olcu birim="ton" etiket="kampüs yemekhanelerinden tarlaya kompost">
            <Sayi son={ihtiyac} ondalik={tonOndalik(ihtiyac)} />
          </Olcu>
          <ul className="flex flex-col divide-y divide-aku-ink/10">
            <Satir
              ad="Kampüs yemekhanesi"
              alt={`günde ${sayi(KOMPOST_ORNEGI.gunlukKg)} kg mutfak artığı`}
              deger={sayi(KOMPOST_VARSAYIMLARI.ornekYemekhane)}
            />
            {gun !== null && <Satir ad="Toplama" deger={`${sayi(gun)} gün`} />}
            {katman !== null && <Satir ad="Serilecek katman" deger={`${katmanYaz(katman)} cm`} />}
          </ul>
        </Hat>
      </div>

      <section className="flex flex-col gap-4">
        <h3 className="text-lg font-semibold">Toprak, önce ve sonra</h3>
        <dl className="flex flex-col divide-y divide-aku-ink/10">
          <div className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="font-medium">Sağlık skoru</dt>
            <dd className="font-mono font-semibold tabular-nums">
              {sayi(ilk.sonuc.saglikSkoru)} → {sayi(sonrasi.sonuc.saglikSkoru)}
            </dd>
          </div>
          {ALANLAR.map((a) => (
            <div key={a.ad} className="flex items-baseline justify-between gap-4 py-2.5">
              <dt>{a.etiket}</dt>
              <dd className="font-mono tabular-nums">
                {degerBicimle(a, ilk.girdi[a.ad])} → {degerBicimle(a, sonrasi.girdi[a.ad])}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <TarlaKamerasi kompakt />
        <Link
          href="/simulasyon"
          className="inline-flex min-h-11 items-center self-start font-semibold underline underline-offset-4 hover:text-aku-green-dark"
        >
          Kompostun etkisini canlı izle
        </Link>
      </section>
    </div>
  );
}

// ───────── Panel ─────────

/** Bölümü başlığından başlayarak görünür alana getirir. */
function bolumeKaydir(adim: Adim) {
  document.getElementById(adim)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function PanelIcerigi() {
  const { tarla } = useTarla();
  const durumlar = istasyonlar(tarla);
  const ilerleme = donguIlerleme(tarla);
  const onceki = useRef(tarla);
  const [nesil, setNesil] = useState(0);

  // Her yeni sonuç (ve her hata) geldiğinde sayfa o adıma kayar. Kompost sonrası ölçüm döngüyü bitirir;
  // sonucu Döngü özetinde görünür, o yüzden oraya kayar.
  useEffect(() => {
    const o = onceki.current;
    onceki.current = tarla;
    let hedef: Adim | null = null;
    if (tarla.moloz && tarla.moloz !== o.moloz) hedef = 'moloz';
    if (tarla.olcumler.length > 0 && tarla.olcumler !== o.olcumler) {
      hedef = tarla.otomatik && ilerleme === 4 ? 'dongu' : 'toprak';
    }
    if (tarla.kompost && tarla.kompost !== o.kompost) hedef = 'kompost';
    for (const a of ['moloz', 'toprak', 'kompost'] as const) {
      if (tarla.durum[a] === 'hata' && o.durum[a] !== 'hata') hedef = a;
    }
    if (hedef) bolumeKaydir(hedef);
  }, [tarla, ilerleme]);

  return (
    <div className="flex flex-col gap-10">
      <Baslat yenile={() => setNesil((n) => n + 1)} />

      {/* Dört adım alt alta; hepsi bellekte kalır (otomatik akış çalışsın, sonuçlar kaybolmasın).
          Gövde, adım çalışmaya başlayınca açılır; moloz adımı (fotoğraf yükleme) hep açık. */}
      <ol>
        {ADIMLAR.map(({ ad, no, etiket }) => {
          const ist = durumlar.find((d) => d.adim === ad);
          if (!ist) return null;
          const acik = ad === 'moloz' || ist.durum !== 'bos';
          return (
            <li key={`${ad}-${nesil}`} className="border-t border-aku-ink/20">
              <section
                id={ad}
                aria-labelledby={`${ad}-baslik`}
                className="flex scroll-mt-4 flex-col gap-6 py-8 md:py-10"
              >
                <AdimBasligi ist={ist} no={no} etiket={etiket} />
                <div hidden={!acik} className={gelis}>
                  {ad === 'moloz' && <MolozSekmesi />}
                  {ad === 'toprak' && <ToprakSekmesi />}
                  {ad === 'kompost' && <KompostSekmesi />}
                  {ad === 'dongu' && <DonguOzeti />}
                </div>
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Panel() {
  return (
    <TarlaSaglayici>
      <PanelIcerigi />
    </TarlaSaglayici>
  );
}
