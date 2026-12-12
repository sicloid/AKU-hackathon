'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  ArrowRight,
  Check,
  LoaderCircle,
  Play,
  RotateCcw,
  TriangleAlert,
} from 'lucide-react';
import { Rozet, sayi } from '@/components/ui';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import ToprakSekmesi from './ToprakSekmesi';
import {
  TarlaSaglayici,
  bertarafTon,
  donguIlerleme,
  ekimeKalanHafta,
  gerekliToplamaGunu,
  gunlukKompostTon,
  ilkOlcum,
  kompostIhtiyaciTon,
  sonOlcum,
  urunTonlari,
  uruneGidenTon,
  useTarla,
  type Adim,
  type Tarla,
} from './tarla';

// ───────── Adımlar ve adres çubuğu ─────────

const ADIMLAR: { ad: Adim; no: number; etiket: string; bolum: string }[] = [
  { ad: 'moloz', no: 1, etiket: 'Moloz', bolum: 'Moloz analizi' },
  { ad: 'toprak', no: 2, etiket: 'Toprak', bolum: 'Toprak sağlığı' },
  { ad: 'kompost', no: 3, etiket: 'Kompost', bolum: 'Kompost planı' },
  { ad: 'dongu', no: 4, etiket: 'Döngü', bolum: 'Döngü özeti' },
];

function hashDinle(degisti: () => void) {
  window.addEventListener('hashchange', degisti);
  return () => window.removeEventListener('hashchange', degisti);
}

/** Aktif adım adres çubuğundaki #moloz / #toprak / #kompost / #dongu değerinden okunur. */
function useAktifAdim(): Adim {
  const hash = useSyncExternalStore(
    hashDinle,
    () => window.location.hash.slice(1),
    () => '',
  );
  return ADIMLAR.find((a) => a.ad === hash)?.ad ?? 'moloz';
}

const HAT_ADI: Record<string, string> = {
  demir: 'Demir hattı',
  'tugla-agrega': 'Tuğla / agrega hattı',
  plastik: 'Plastik hattı',
  bertaraf: 'Bertaraf',
};

const SEVIYE_ADI = { dusuk: 'düşük', orta: 'orta', yuksek: 'yüksek' } as const;

const ton = (n: number) => `${sayi(n, n > 0 && n < 10 ? 1 : 0)} t`;

// ───────── Tarla girdileri ─────────

function SayiGirdisi({
  id,
  etiket,
  birim,
  deger,
  min,
  max,
  adim,
  degisti,
}: {
  id: string;
  etiket: string;
  birim: string;
  deger: number;
  min: number;
  max: number;
  adim: number;
  degisti: (n: number) => void;
}) {
  // Yazarken boş ya da sınır dışı değerler tarlaya yazılmaz; odak çıkınca son geçerli değer görünür.
  const [taslak, setTaslak] = useState<string | null>(null);
  const gorunen = taslak ?? String(deger);
  const n = Number(gorunen);
  const gecersiz = gorunen === '' || !Number.isFinite(n) || n < min || n > max;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {etiket} <span className="font-normal text-aku-ink/60">({birim})</span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={adim}
        value={gorunen}
        aria-invalid={gecersiz || undefined}
        aria-describedby={`${id}-sinir`}
        onChange={(e) => {
          const metin = e.target.value;
          setTaslak(metin);
          const yeni = Number(metin);
          if (metin !== '' && Number.isFinite(yeni) && yeni >= min && yeni <= max) degisti(yeni);
        }}
        onBlur={() => setTaslak(null)}
        className="w-full rounded-xl border border-aku-ink/20 bg-white px-3 py-2 font-mono tabular-nums aria-invalid:border-aku-soil"
      />
      <p id={`${id}-sinir`} className="text-xs text-aku-ink/60">
        {sayi(min)}–{sayi(max)} {birim}
      </p>
    </div>
  );
}

function TarlaGirdileri() {
  const { tarla, ayarla, ornekBaslat, sifirla, git } = useTarla();
  const calisiyor = Object.values(tarla.durum).includes('calisiyor');
  const sonucVar = tarla.moloz !== null || tarla.olcumler.length > 0 || tarla.kompost !== null;

  return (
    <div className="flex flex-col gap-4 xl:w-72 xl:shrink-0">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase">
          {tarla.ad}
        </h2>
        <p className="text-sm text-aku-ink/70">
          Örnek senaryo. Değerleri değiştir; tonlar ve günler yeniden hesaplanır.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SayiGirdisi
          id="tarla-alan"
          etiket="Alan"
          birim="dönüm"
          deger={tarla.alanDonum}
          min={1}
          max={500}
          adim={1}
          degisti={(n) => ayarla({ alanDonum: n })}
        />
        <SayiGirdisi
          id="tarla-moloz"
          etiket="Moloz"
          birim="ton"
          deger={tarla.molozTon}
          min={10}
          max={20000}
          adim={10}
          degisti={(n) => ayarla({ molozTon: n })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Paneldeki tek domates rengi öğe: ana eylem. */}
        <button
          type="button"
          disabled={calisiyor}
          onClick={() => {
            ornekBaslat();
            git('moloz');
          }}
          className="flex cursor-pointer items-center gap-2 rounded-xl bg-aku-tomato px-5 py-3 font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          Örnek tarlayla başla
        </button>
        {sonucVar && (
          <button
            type="button"
            disabled={calisiyor}
            onClick={sifirla}
            className="flex cursor-pointer items-center gap-1.5 text-sm font-medium underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sıfırla
          </button>
        )}
      </div>
    </div>
  );
}

// ───────── Döngü şeridi ─────────

type IstasyonDurumu = 'bos' | 'calisiyor' | 'hazir' | 'hata';

interface Istasyon {
  adim: Adim;
  ad: string;
  /** Logodaki gibi: moloz hattı gri, toprak hattı yeşil. */
  hat: 'moloz' | 'toprak';
  durum: IstasyonDurumu;
  deger: string | null;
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
  const gun = gerekliToplamaGunu(t);
  const hafta = ekimeKalanHafta(t);

  const skor =
    ilk && son && t.olcumler.length > 1
      ? `${sayi(ilk.sonuc.saglikSkoru)} → ${sayi(son.sonuc.saglikSkoru)}`
      : ilk
        ? `${sayi(ilk.sonuc.saglikSkoru)} / 100`
        : null;

  const kompost =
    ihtiyac !== null && gun !== null
      ? `${ton(ihtiyac)} · ${sayi(gun)} gün`
      : ihtiyac !== null
        ? `${ton(ihtiyac)} gerekli`
        : null;

  return [
    {
      adim: 'moloz',
      ad: 'Moloz kalkar',
      hat: 'moloz',
      durum: durumu('moloz', t.moloz !== null),
      deger: urune !== null ? `${ton(urune)} ürüne` : null,
    },
    {
      adim: 'toprak',
      ad: 'Toprak ölçülür',
      hat: 'toprak',
      durum: durumu('toprak', t.olcumler.length > 0),
      deger: skor,
    },
    {
      adim: 'kompost',
      ad: 'Kompost planlanır',
      hat: 'toprak',
      durum: durumu('kompost', t.kompost !== null),
      deger: kompost,
    },
    {
      adim: 'dongu',
      ad: 'Ekime hazır',
      hat: 'toprak',
      durum:
        ilerleme === 4
          ? 'hazir'
          : ilerleme === 3 && t.durum.toprak === 'calisiyor'
            ? 'calisiyor'
            : 'bos',
      deger: hafta !== null ? `${sayi(hafta)} hafta` : null,
    },
  ];
}

const DURUM_METNI: Record<IstasyonDurumu, string> = {
  bos: 'bekliyor',
  calisiyor: 'çalışıyor',
  hazir: 'tamam',
  hata: 'yanıt gelmedi',
};

function IstasyonIsareti({ durum, hat }: { durum: IstasyonDurumu; hat: Istasyon['hat'] }) {
  if (durum === 'calisiyor') return <LoaderCircle className="h-5 w-5 animate-spin text-aku-green" />;
  if (durum === 'hata') return <TriangleAlert className="h-5 w-5 text-aku-soil" />;
  if (durum === 'hazir') {
    return (
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-white ${
          hat === 'moloz' ? 'bg-aku-ink/60' : 'bg-aku-green'
        }`}
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  return <span className="h-5 w-5 rounded-full border-2 border-aku-ink/25" />;
}

/**
 * Panelin imza öğesi: logodaki iki yay gibi kalın, yuvarlak uçlu bir hat.
 * Moloz istasyonu gri hatta, toprak istasyonları yeşil hatta; dolan istasyonun hattı koyulaşır.
 * Telefonda hat dikey (solda), geniş ekranda yatay (üstte) akar.
 */
function DonguSeridi({ aktif }: { aktif: Adim }) {
  const { tarla, git } = useTarla();

  return (
    <ol aria-label="Döngü" className="grid flex-1 md:grid-cols-4 md:gap-2 xl:self-center">
      {istasyonlar(tarla).map((s, i) => {
        const dolu = s.durum === 'hazir';
        const hatRengi =
          s.hat === 'moloz'
            ? dolu
              ? 'bg-aku-rubble'
              : 'bg-aku-rubble/30'
            : dolu
              ? 'bg-aku-green'
              : 'bg-aku-green/20';
        return (
          <li key={s.adim} className="flex">
            <button
              type="button"
              onClick={() => git(s.adim)}
              aria-current={aktif === s.adim ? 'step' : undefined}
              className={`group flex w-full cursor-pointer gap-3 rounded-xl text-left transition-colors md:flex-col md:gap-3 ${
                aktif === s.adim ? 'bg-aku-sand' : 'hover:bg-aku-sand/60'
              }`}
            >
              <span
                aria-hidden
                className={`w-2 shrink-0 rounded-full md:h-2 md:w-full ${hatRengi}`}
              />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2.5 pr-3 md:flex-col md:items-start md:justify-start md:gap-1.5 md:px-3 md:pt-0 md:pb-3">
                <span className="flex items-center gap-2">
                  <IstasyonIsareti durum={s.durum} hat={s.hat} />
                  <span className="font-medium">
                    <span className="sr-only">{i + 1}. adım: </span>
                    {s.ad}
                  </span>
                  {s.deger && <span className="sr-only">, {DURUM_METNI[s.durum]}</span>}
                </span>
                {s.deger ? (
                  <span className="font-mono text-base font-semibold whitespace-nowrap tabular-nums md:text-lg xl:text-xl">
                    {s.deger}
                  </span>
                ) : (
                  <span className="text-sm text-aku-ink/60">{DURUM_METNI[s.durum]}</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// ───────── Döngü özeti (4. adım) ─────────

function YzRozet() {
  return <Rozet ton="yesil">yapay zeka</Rozet>;
}
function HesapRozet() {
  return <Rozet ton="toprak">hesap</Rozet>;
}

function OzetBolumu({
  baslik,
  rozetler,
  children,
}: {
  baslik: string;
  rozetler: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">{baslik}</h3>
        <div className="flex flex-wrap gap-2">{rozetler}</div>
      </div>
      {children}
    </section>
  );
}

function Eksik({
  metin,
  dugme,
  adim,
}: {
  metin: string;
  dugme: string;
  adim: Adim;
}) {
  const { git } = useTarla();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-aku-ink/25 px-4 py-3">
      <p className="text-sm text-aku-ink/70">{metin}</p>
      <button
        type="button"
        onClick={() => git(adim)}
        className="flex cursor-pointer items-center gap-2 rounded-xl border border-aku-green px-4 py-2 text-sm font-medium text-aku-green transition-colors hover:bg-aku-green hover:text-white"
      >
        {dugme}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

export function DonguOzeti() {
  const { tarla } = useTarla();
  const ilk = ilkOlcum(tarla);
  const son = sonOlcum(tarla);
  const ikinciVar = ilk !== null && son !== null && tarla.olcumler.length > 1;
  const kompostSonrasiVar = tarla.olcumler.some((o) => o.asama === 'kompost-sonrasi');

  const satirlar = urunTonlari(tarla);
  const hatlar = satirlar
    ? Object.entries(
        satirlar
          .filter((s) => s.hat !== 'bertaraf')
          .reduce<Record<string, { ton: number; urunler: string[] }>>((acc, s) => {
            const h = (acc[s.hat] ??= { ton: 0, urunler: [] });
            h.ton += s.ton;
            if (!h.urunler.includes(s.urun)) h.urunler.push(s.urun);
            return acc;
          }, {}),
      ).sort((a, b) => b[1].ton - a[1].ton)
    : null;
  const urune = uruneGidenTon(tarla);
  const bertaraf = bertarafTon(tarla);

  const ihtiyac = kompostIhtiyaciTon(tarla);
  const gunluk = gunlukKompostTon(tarla);
  const gun = gerekliToplamaGunu(tarla);
  const hafta = ekimeKalanHafta(tarla);

  // Olanların sırası: moloz, ilk ölçüm, kompost planı, sonraki ölçümler.
  const sonrakiOlcumler = tarla.olcumler.filter((o) => o !== ilk).reverse();
  const zaman: { metin: string; saat?: string }[] = [];
  if (tarla.moloz) {
    zaman.push({
      metin: `Moloz tanındı: %${sayi(tarla.moloz.geriKazanimOrani)} geri kazanılır, asbest riski ${SEVIYE_ADI[tarla.moloz.asbestRiski.seviye]}.`,
    });
  }
  if (ilk) {
    zaman.push({
      saat: ilk.saat,
      metin: `Toprak ölçüldü: skor ${sayi(ilk.sonuc.saglikSkoru)}, doz ${sayi(ilk.sonuc.kompostDozu.tonDonum, 1)} t/dönüm.`,
    });
  }
  if (tarla.kompost) {
    zaman.push({
      metin: `Kompost planlandı: ${sayi(tarla.kompost.sureGun)} günde olgunlaşır.`,
    });
  }
  for (const o of sonrakiOlcumler) {
    zaman.push({
      saat: o.saat,
      metin: `${o.asama === 'kompost-sonrasi' ? 'Kompost sonrası ölçüm' : 'Yeni ölçüm'}: skor ${sayi(o.sonuc.saglikSkoru)}.`,
    });
  }

  return (
    <div className="flex flex-col rounded-2xl border border-aku-ink/10 bg-white px-5 shadow-sm md:px-8">
      <section className="flex flex-col gap-4 py-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase md:text-4xl">
            Toprak sağlık skoru
          </h2>
          {ilk && <YzRozet />}
        </div>
        {ilk ? (
          <div className="flex flex-col gap-2">
            <p className="font-mono text-6xl font-semibold tabular-nums md:text-7xl">
              <span className={ikinciVar ? 'text-aku-ink/50' : ''}>{sayi(ilk.sonuc.saglikSkoru)}</span>
              {ikinciVar && son && (
                <>
                  <span aria-hidden className="mx-3 text-aku-ink/40">
                    →
                  </span>
                  <span className="sr-only">sonra</span>
                  <span className="text-aku-green">{sayi(son.sonuc.saglikSkoru)}</span>
                </>
              )}
              <span className="ml-2 text-xl font-normal text-aku-ink/60">/ 100</span>
            </p>
            <p className="text-sm text-aku-ink/70">
              {ikinciVar && son
                ? `İlk ölçümden son ölçüme ${son.sonuc.saglikSkoru >= ilk.sonuc.saglikSkoru ? '+' : ''}${sayi(son.sonuc.saglikSkoru - ilk.sonuc.saglikSkoru)} puan. Asbesti uzman temizliği kaldırır; kompost organik maddeyi, nemi ve pH'ı düzeltir.`
                : 'İlk ölçüm. Kompost sonrası ölçüm, iyileşmeyi bu sayının yanına yazar.'}
            </p>
          </div>
        ) : (
          <p className="text-aku-ink/70">Skor, toprak ölçülünce burada görünür.</p>
        )}
        {!ilk && (
          <Eksik metin="Toprak henüz ölçülmedi." dugme="Toprağı ölç" adim="toprak" />
        )}
        {ilk && !kompostSonrasiVar && (
          <Eksik
            metin={
              tarla.kompost
                ? 'İyileşmeyi görmek için kompost sonrası ölçüm gerekiyor.'
                : 'İkinci ölçüm, kompost planından sonra yapılır.'
            }
            dugme={tarla.kompost ? 'Kompost sonrası ölç' : 'Kompostu planla'}
            adim={tarla.kompost ? 'toprak' : 'kompost'}
          />
        )}
      </section>

      <div className="divide-y divide-aku-ink/10 border-t border-aku-ink/10">
        <OzetBolumu
          baslik="Molozdan ürüne"
          rozetler={
            hatlar && (
              <>
                <YzRozet />
                <HesapRozet />
              </>
            )
          }
        >
          {hatlar && urune !== null ? (
            <>
              <p className="text-sm text-aku-ink/70">
                Malzeme oranları yapay zekadan; tonlar {sayi(tarla.molozTon)} ton moloz üzerinden
                hesap.
              </p>
              <ul className="flex flex-col divide-y divide-aku-ink/10">
                {hatlar.map(([hat, h]) => (
                  <li key={hat} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="min-w-0">
                      <span className="font-medium">{HAT_ADI[hat] ?? hat}</span>
                      <span className="block text-sm text-aku-ink/60">{h.urunler.join(', ')}</span>
                    </span>
                    <span className="font-mono font-semibold whitespace-nowrap tabular-nums">
                      {ton(h.ton)}
                    </span>
                  </li>
                ))}
                {bertaraf !== null && bertaraf > 0 && (
                  <li className="flex items-baseline justify-between gap-4 py-2 text-aku-ink/60">
                    <span>Bertaraf</span>
                    <span className="font-mono whitespace-nowrap tabular-nums">{ton(bertaraf)}</span>
                  </li>
                )}
              </ul>
              <p className="flex items-baseline justify-between gap-4 font-semibold">
                <span>Ürüne giden</span>
                <span className="font-mono text-xl tabular-nums">{ton(urune)}</span>
              </p>
            </>
          ) : (
            <Eksik metin="Moloz henüz analiz edilmedi." dugme="Molozu analiz et" adim="moloz" />
          )}
        </OzetBolumu>

        <OzetBolumu
          baslik="Kompost"
          rozetler={
            ihtiyac !== null && (
              <>
                <YzRozet />
                <HesapRozet />
              </>
            )
          }
        >
          {ihtiyac !== null ? (
            <div className="flex flex-col gap-2">
              <p className="flex items-baseline justify-between gap-4">
                <span>Tarlanın ihtiyacı</span>
                <span className="font-mono text-xl font-semibold tabular-nums">{ton(ihtiyac)}</span>
              </p>
              <p className="text-sm text-aku-ink/70">
                Doz ({sayi(ilk?.sonuc.kompostDozu.tonDonum ?? 0, 1)} t/dönüm) yapay zekadan; ×{' '}
                {sayi(tarla.alanDonum)} dönüm hesap.
              </p>
              {gun !== null && gunluk !== null ? (
                <>
                  <p className="flex items-baseline justify-between gap-4">
                    <span>Toplama süresi</span>
                    <span className="font-mono text-xl font-semibold tabular-nums">
                      {sayi(gun)} gün
                    </span>
                  </p>
                  <p className="text-sm text-aku-ink/70">
                    Mutfakta ayrılan sebze-meyve artığı ve çay-kahve posasından günde{' '}
                    {sayi(gunluk, 2)} t kompost çıkar; ihtiyaç {sayi(gun)} toplama gününde dolar.
                  </p>
                </>
              ) : (
                <Eksik
                  metin="Kaç günlük mutfak artığı gerektiği, kompost planıyla hesaplanır."
                  dugme="Kompostu planla"
                  adim="kompost"
                />
              )}
            </div>
          ) : (
            <Eksik
              metin="Kompost ihtiyacı, toprağın önerdiği dozla hesaplanır. Önce toprak ölçülmeli."
              dugme="Toprağı ölç"
              adim="toprak"
            />
          )}
        </OzetBolumu>

        <OzetBolumu baslik="Ekime kalan" rozetler={hafta !== null && <HesapRozet />}>
          {hafta !== null ? (
            <>
              <p className="font-mono text-4xl font-semibold tabular-nums">
                {sayi(hafta)} <span className="text-base font-normal text-aku-ink/60">hafta</span>
              </p>
              <p className="text-sm text-aku-ink/70">
                Toplama ve olgunlaşma süresi ile toprağın tahmini hazır olma süresinden uzun olanı.
              </p>
            </>
          ) : (
            <Eksik
              metin="Ekime kalan süre, toprak ölçümü ve kompost planı birlikte olunca hesaplanır."
              dugme={ilk ? 'Kompostu planla' : 'Toprağı ölç'}
              adim={ilk ? 'kompost' : 'toprak'}
            />
          )}
        </OzetBolumu>

        <OzetBolumu baslik="Ne oldu" rozetler={null}>
          {zaman.length > 0 ? (
            <ol className="flex flex-col gap-2">
              {zaman.map((z, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-5 shrink-0 font-mono text-aku-ink/50 tabular-nums">{i + 1}</span>
                  <span className="flex-1">{z.metin}</span>
                  {z.saat && (
                    <span className="shrink-0 font-mono text-aku-ink/50 tabular-nums">{z.saat}</span>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-aku-ink/70">
              Henüz bir adım tamamlanmadı. &quot;Örnek tarlayla başla&quot; dört adımı sırayla
              yürütür; adımları tek tek de çalıştırabilirsin.
            </p>
          )}
        </OzetBolumu>
      </div>
    </div>
  );
}

// ───────── Panel ─────────

function PanelIcerigi() {
  const aktif = useAktifAdim();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 rounded-2xl border border-aku-ink/10 bg-white p-5 shadow-sm md:p-6 xl:flex-row xl:gap-8">
        <TarlaGirdileri />
        <div className="hidden w-px bg-aku-ink/10 xl:block" aria-hidden />
        <DonguSeridi aktif={aktif} />
      </div>

      <nav aria-label="Döngünün adımları" className="grid grid-cols-4 gap-1.5 md:gap-2">
        {ADIMLAR.map(({ ad, no, etiket }) => (
          <a
            key={ad}
            href={`#${ad}`}
            aria-current={aktif === ad ? 'page' : undefined}
            className={`flex min-w-0 items-center justify-center gap-1 rounded-xl border px-1 py-2.5 text-sm font-medium transition-colors md:justify-start md:gap-2.5 md:px-4 md:text-base ${
              aktif === ad
                ? 'border-aku-green bg-aku-green text-white shadow-sm'
                : 'border-aku-ink/15 bg-white hover:border-aku-green'
            }`}
          >
            <span
              className={`font-mono tabular-nums ${aktif === ad ? 'text-white/80' : 'text-aku-ink/50'}`}
            >
              {no}
            </span>
            <span className="truncate">{etiket}</span>
          </a>
        ))}
      </nav>

      {/* Adımlar bellekte kalır: adım değişince form ve sonuçlar kaybolmaz. */}
      {ADIMLAR.map(({ ad, bolum }) => (
        <section key={ad} aria-label={bolum} hidden={aktif !== ad}>
          {ad === 'moloz' && <MolozSekmesi />}
          {ad === 'toprak' && <ToprakSekmesi />}
          {ad === 'kompost' && <KompostSekmesi />}
          {ad === 'dongu' && <DonguOzeti />}
        </section>
      ))}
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
