'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Check, LoaderCircle, TriangleAlert } from 'lucide-react';
import { sayi } from '@/components/ui';
import { KOMPOST_YOGUNLUGU } from '@/app/simulasyon/model';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import ToprakSekmesi from './ToprakSekmesi';
import {
  TarlaSaglayici,
  bertarafTon,
  beklenenSaglik,
  donguIlerleme,
  ekimeKalanHafta,
  gerekliToplamaGunu,
  gunlukKompostTon,
  ilkOlcum,
  kompostIhtiyaciTon,
  kompostKatmanCm,
  katmanSayisi,
  sonOlcum,
  urunTonlari,
  uruneGidenTon,
  useTarla,
  type Adim,
  type Tarla,
} from './tarla';

// ───────── Adımlar ve adres çubuğu ─────────

/** Adımların tek adı: şeritte, bölüm etiketinde ve özet bağlantılarında aynı kelimeler. */
const ADIMLAR: { ad: Adim; no: number; etiket: string }[] = [
  { ad: 'moloz', no: 1, etiket: 'Moloz analizi' },
  { ad: 'toprak', no: 2, etiket: 'Toprak ölçümü' },
  { ad: 'kompost', no: 3, etiket: 'Kompost planı' },
  { ad: 'dongu', no: 4, etiket: 'Döngü özeti' },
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

/** Ton değeri: 10 tonun altında bir ondalık. Birim ("ton") yanına düz yazıyla eklenir. */
const tonSayisi = (n: number) => sayi(n, n > 0 && n < 10 ? 1 : 0);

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
          Alanı ya da moloz miktarını değiştirince tonlar ve günler yeniden hesaplanır.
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
          className="cursor-pointer rounded-xl bg-aku-tomato px-5 py-3 font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Örnek tarlayla başla
        </button>
        {sonucVar && (
          <button
            type="button"
            disabled={calisiyor}
            onClick={sifirla}
            className="cursor-pointer text-sm font-medium underline underline-offset-4 hover:text-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tarlayı sıfırla
          </button>
        )}
      </div>
    </div>
  );
}

// ───────── Döngü şeridi (adım gezintisi) ─────────

type IstasyonDurumu = 'bos' | 'calisiyor' | 'hazir' | 'hata';

/** Şeritteki değer: sayı eşaralıklı (ölçüm), sözcükler düz yazı. */
interface Deger {
  on?: string;
  sayi: string;
  son?: string;
}

interface Istasyon {
  adim: Adim;
  /** Logodaki gibi: moloz hattı gri, toprak hattı yeşil. */
  hat: 'moloz' | 'toprak';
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
      hat: 'moloz',
      durum: durumu('moloz', t.moloz !== null),
      deger: urune !== null ? { sayi: tonSayisi(urune), son: 'ton ürüne' } : null,
    },
    {
      adim: 'toprak',
      hat: 'toprak',
      durum: durumu('toprak', t.olcumler.length > 0),
      deger: skor,
    },
    {
      adim: 'kompost',
      hat: 'toprak',
      durum: durumu('kompost', t.kompost !== null),
      deger:
        ihtiyac !== null
          ? {
              sayi: tonSayisi(ihtiyac),
              son: katman !== null ? `ton · ${katmanSayisi(katman)} cm kat` : 'ton kompost',
            }
          : null,
    },
    {
      adim: 'dongu',
      hat: 'toprak',
      durum:
        ilerleme === 4
          ? 'hazir'
          : ilerleme === 3 && t.durum.toprak === 'calisiyor'
            ? 'calisiyor'
            : 'bos',
      deger: hafta !== null ? { on: 'ekime', sayi: sayi(hafta), son: 'hafta' } : null,
    },
  ];
}

const DURUM_METNI: Record<IstasyonDurumu, string> = {
  bos: 'yapılmadı',
  calisiyor: 'yanıt bekleniyor',
  hazir: 'tamam',
  hata: 'yanıt gelmedi',
};

/** Adım işareti: boşken adım numarası, bitince onay, beklerken dönen halka, hatada uyarı. */
function IstasyonIsareti({ durum, no }: { durum: IstasyonDurumu; no: number }) {
  if (durum === 'calisiyor') {
    return <LoaderCircle aria-hidden className="h-6 w-6 shrink-0 animate-spin text-aku-green" />;
  }
  if (durum === 'hata') {
    return <TriangleAlert aria-hidden className="h-6 w-6 shrink-0 text-aku-soil" />;
  }
  if (durum === 'hazir') {
    return (
      <span
        aria-hidden
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-aku-green text-white"
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-aku-ink/30 text-xs font-semibold tabular-nums"
    >
      {no}
    </span>
  );
}

/**
 * Panelin imza öğesi ve tek gezintisi: logodaki iki yay gibi kalın, yuvarlak uçlu bir hat.
 * Moloz adımı gri hatta, toprak adımları yeşil hatta; biten adımın hattı koyulaşır.
 * Telefonda hat dikey (solda), geniş ekranda yatay (üstte) akar. Seçili adım beyaz zeminle,
 * altındaki beyaz adım yaprağına bağlanır.
 */
function DonguSeridi({ aktif }: { aktif: Adim }) {
  const { tarla } = useTarla();
  const durumlar = istasyonlar(tarla);

  return (
    <nav aria-label="Döngünün adımları" className="flex-1 xl:self-center">
      <ol className="grid gap-1 md:grid-cols-4 md:gap-2">
        {ADIMLAR.map(({ ad, no, etiket }) => {
          const s = durumlar.find((d) => d.adim === ad);
          if (!s) return null;
          const secili = aktif === ad;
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
            <li key={ad} className="flex">
              <a
                href={`#${ad}`}
                aria-current={secili ? 'step' : undefined}
                className={`flex w-full gap-3 rounded-xl md:flex-col ${
                  secili ? 'bg-white ring-1 ring-aku-ink/10' : 'hover:bg-white/60'
                }`}
              >
                <span aria-hidden className={`w-1.5 shrink-0 rounded-full md:h-1.5 md:w-full ${hatRengi}`} />
                <span className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-3 md:items-start md:px-3 md:pt-0 md:pb-3">
                  <IstasyonIsareti durum={s.durum} no={no} />
                  <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 md:flex-col md:items-start md:gap-0.5">
                    <span className={secili ? 'font-semibold' : 'font-medium'}>
                      <span className="sr-only">{no}. adım: </span>
                      {etiket}
                      <span className="sr-only">, {DURUM_METNI[s.durum]}</span>
                    </span>
                    {s.deger ? (
                      <span className="text-sm whitespace-nowrap text-aku-ink/70">
                        {s.deger.on && <>{s.deger.on} </>}
                        <span
                          className={`font-mono font-semibold text-aku-ink tabular-nums ${
                            ad === 'toprak' ? 'text-lg' : 'text-base'
                          }`}
                        >
                          {s.deger.sayi}
                        </span>
                        {s.deger.son && <> {s.deger.son}</>}
                      </span>
                    ) : (
                      <span aria-hidden className="text-sm text-aku-ink/60">
                        {DURUM_METNI[s.durum]}
                      </span>
                    )}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// ───────── Döngü özeti (4. adım) ─────────

function OzetBolumu({ baslik, children }: { baslik: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 py-6">
      <h3 className="text-lg font-semibold">{baslik}</h3>
      {children}
    </section>
  );
}

/** Eksik bir adım: ne eksik, tek cümle; yanında o adıma götüren bağlantı düğmesi. */
function Eksik({ metin, dugme, adim }: { metin: string; dugme: string; adim: Adim }) {
  const { git } = useTarla();
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-aku-ink/70">
      {metin}
      <button
        type="button"
        onClick={() => git(adim)}
        className="cursor-pointer font-medium text-aku-green-dark underline underline-offset-4 hover:text-aku-ink"
      >
        {dugme}
      </button>
    </p>
  );
}

/** Bir ölçüm satırı: ne olduğu solda, sayı ve birimi sağda. */
function Satir({ ad, sayi: deger, birim }: { ad: string; sayi: string; birim: string }) {
  return (
    <p className="flex items-baseline justify-between gap-4">
      <span>{ad}</span>
      <span className="whitespace-nowrap">
        <span className="font-mono text-xl font-semibold tabular-nums">{deger}</span>{' '}
        <span className="text-aku-ink/70">{birim}</span>
      </span>
    </p>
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
  const katman = kompostKatmanCm(tarla);
  const beklenen = beklenenSaglik(tarla);

  // Olanların sırası: moloz, ilk ölçüm, kompost planı, sonraki ölçümler.
  const sonrakiOlcumler = tarla.olcumler.filter((o) => o !== ilk).reverse();
  const zaman: { metin: string; saat?: string }[] = [];
  if (tarla.moloz) {
    zaman.push({
      metin: `Moloz analiz edildi: %${sayi(tarla.moloz.geriKazanimOrani)} geri kazanılır, asbest riski ${SEVIYE_ADI[tarla.moloz.asbestRiski.seviye]}.`,
    });
  }
  if (ilk) {
    zaman.push({
      saat: ilk.saat,
      metin: `Toprak ölçüldü: skor ${sayi(ilk.sonuc.saglikSkoru)}, kompost dozu ${sayi(ilk.sonuc.kompostDozu.tonDonum, 1)} ton/dönüm.`,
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
      metin: `${o.asama === 'kompost-sonrasi' ? 'Plan sonrası beklenen durum (örnek değerler)' : 'Yeni ölçüm'}: skor ${sayi(o.sonuc.saglikSkoru)}.`,
    });
  }

  return (
    <div className="flex flex-col">
      <p aria-live="polite" className="pb-6 font-medium text-aku-green-dark empty:hidden">
        {tarla.otomatik &&
          donguIlerleme(tarla) === 4 &&
          'Örnek tarlanın döngüsü bitti: moloz analiz edildi, toprak ölçüldü, kompost planlandı, plan sonrası beklenen toprak durumu çıkarıldı.'}
      </p>
      <section className="flex flex-col gap-4 pb-6">
        <h2 className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase md:text-4xl">
          Toprak sağlık skoru
        </h2>
        {ilk ? (
          <div className="flex flex-col gap-2">
            <p className="font-mono text-6xl leading-none font-semibold tabular-nums md:text-7xl">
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
              <span className="ml-2 font-sans text-xl font-normal text-aku-ink/60">/ 100</span>
            </p>
            <p className="text-sm text-aku-ink/70">
              {ikinciVar && son
                ? `İlk ölçümden son ölçüme ${son.sonuc.saglikSkoru >= ilk.sonuc.saglikSkoru ? '+' : ''}${sayi(son.sonuc.saglikSkoru - ilk.sonuc.saglikSkoru)} puan. Skoru yapay zeka verir. Asbesti uzman temizliği kaldırır; kompost organik maddeyi, nemi ve pH'ı düzeltir.`
                : 'İlk ölçüm; skoru yapay zeka verir.'}
            </p>
          </div>
        ) : (
          <Eksik metin="Toprak henüz ölçülmedi." dugme="Toprağı ölç" adim="toprak" />
        )}
        {ilk && !kompostSonrasiVar && (
          <Eksik
            metin={
              tarla.kompost
                ? 'Beklenen iyileşmeyi görmek için plan sonrası örnek değerler gerekiyor.'
                : 'Plan sonrası beklenen durum, kompost planından sonra gelir.'
            }
            dugme={tarla.kompost ? 'Beklenen durumu göster' : 'Kompostu planla'}
            adim={tarla.kompost ? 'toprak' : 'kompost'}
          />
        )}
      </section>

      <div className="divide-y divide-aku-ink/10 border-t border-aku-ink/10">
        <OzetBolumu baslik="Molozdan ürüne">
          {hatlar && urune !== null ? (
            <>
              <ul className="flex flex-col divide-y divide-aku-ink/10">
                {hatlar.map(([hat, h]) => (
                  <li key={hat} className="flex items-baseline justify-between gap-4 py-2">
                    <span className="min-w-0">
                      <span className="font-medium">{HAT_ADI[hat] ?? hat}</span>
                      <span className="block text-sm text-aku-ink/70">{h.urunler.join(', ')}</span>
                    </span>
                    <span className="whitespace-nowrap">
                      <span className="font-mono font-semibold tabular-nums">{tonSayisi(h.ton)}</span>{' '}
                      ton
                    </span>
                  </li>
                ))}
                {bertaraf !== null && bertaraf > 0 && (
                  <li className="flex items-baseline justify-between gap-4 py-2 text-aku-ink/70">
                    <span>Bertaraf</span>
                    <span className="whitespace-nowrap">
                      <span className="font-mono tabular-nums">{tonSayisi(bertaraf)}</span> ton
                    </span>
                  </li>
                )}
              </ul>
              <Satir ad="Ürüne giden" sayi={tonSayisi(urune)} birim="ton" />
              <p className="text-sm text-aku-ink/70">
                Malzeme oranlarını yapay zeka verir; tonlar {sayi(tarla.molozTon)} ton moloz
                üzerinden hesaplanır.
              </p>
            </>
          ) : (
            <Eksik metin="Moloz henüz analiz edilmedi." dugme="Molozu analiz et" adim="moloz" />
          )}
        </OzetBolumu>

        <OzetBolumu baslik="Kompost">
          {ihtiyac !== null ? (
            <div className="flex flex-col gap-2">
              <Satir ad="Tarlanın ihtiyacı" sayi={tonSayisi(ihtiyac)} birim="ton" />
              {katman !== null && (
                <Satir ad="Serilecek katman" sayi={katmanSayisi(katman)} birim="cm" />
              )}
              <p className="text-sm text-aku-ink/70">
                Dozu ({sayi(ilk?.sonuc.kompostDozu.tonDonum ?? 0, 1)} ton/dönüm) yapay zeka verir;{' '}
                {sayi(tarla.alanDonum)} dönümle çarpılır
                {katman !== null && `; katman, kompostun yaklaşık ${sayi(KOMPOST_YOGUNLUGU)} kg/m³ yoğunluğuyla (örnek değer) dozdan hesaplanır`}.
              </p>
              {gun !== null && gunluk !== null ? (
                <>
                  <Satir ad="Toplama süresi" sayi={sayi(gun)} birim="gün" />
                  <p className="text-sm text-aku-ink/70">
                    Mutfakta ayrılan sebze-meyve artığı ve çay-kahve posasından günde{' '}
                    {sayi(gunluk, 2)} ton kompost çıkar; ihtiyaç {sayi(gun)} toplama gününde dolar.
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
              metin="Kompost ihtiyacı toprağın dozuyla hesaplanır; önce toprak ölçülmeli."
              dugme="Toprağı ölç"
              adim="toprak"
            />
          )}
        </OzetBolumu>

        <OzetBolumu baslik="Beklenen toprak sağlığı">
          {beklenen !== null ? (
            <>
              <p className="text-lg font-medium">
                Bu plan uygulanırsa yaklaşık{' '}
                <span className="font-mono font-semibold tabular-nums">{sayi(beklenen.hafta)}</span>{' '}
                hafta içinde toprak sağlığı{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {sayi(beklenen.once)} → {sayi(beklenen.sonra)}
                </span>{' '}
                olması bekleniyor.
              </p>
              <p className="text-sm text-aku-ink/70">
                Süre, kompostun toplanıp olgunlaşması ile toprağın tahmini hazır olma süresinden
                uzun olanıdır. {sayi(beklenen.once)}, ilk ölçümün skorudur; {sayi(beklenen.sonra)},
                temizlik ve kompost sonrası için girilen örnek değerlerin skorudur. Tahmindir,
                ölçüm değildir; gerçek durum tarlada yeniden ölçülerek doğrulanır.
              </p>
            </>
          ) : (
            <Eksik
              metin="Beklenen sağlık, toprak ölçümü ve kompost planı tamamlanınca hesaplanır."
              dugme={ilk ? 'Kompostu planla' : 'Toprağı ölç'}
              adim={ilk ? 'kompost' : 'toprak'}
            />
          )}
        </OzetBolumu>

        <OzetBolumu baslik="Ekime kalan">
          {hafta !== null ? (
            <>
              <Satir ad="Ekime hazır olana kadar" sayi={sayi(hafta)} birim="hafta" />
              <p className="text-sm text-aku-ink/70">
                Kompostun toplanıp olgunlaşma süresi ile toprağın tahmini hazır olma süresinden uzun
                olanı.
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

        <OzetBolumu baslik="Yapılanlar">
          {zaman.length > 0 ? (
            <ol className="flex flex-col gap-2">
              {zaman.map((z, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="w-5 shrink-0 text-aku-ink/60 tabular-nums">{i + 1}.</span>
                  <span className="flex-1">{z.metin}</span>
                  {z.saat && (
                    <span className="shrink-0 font-mono text-aku-ink/60 tabular-nums">{z.saat}</span>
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
  const { tarla, git } = useTarla();
  const ozeteGecti = useRef(false);

  // Otomatik akış dört adımı bitirince özete bir kez geçer; ilerleme düşerse (yeni başlangıç, sıfırlama) bayrak sıfırlanır.
  const bitti = tarla.otomatik && donguIlerleme(tarla) === 4;
  useEffect(() => {
    if (!bitti) ozeteGecti.current = false;
    else if (!ozeteGecti.current) {
      ozeteGecti.current = true;
      git('dongu');
    }
  }, [bitti, git]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 xl:flex-row xl:gap-10">
        <TarlaGirdileri />
        <DonguSeridi aktif={aktif} />
      </div>

      {/* Adımlar bellekte kalır: adım değişince form ve sonuçlar kaybolmaz. Tek yüzey: beyaz yaprak. */}
      {ADIMLAR.map(({ ad, etiket }) => (
        <section
          key={ad}
          aria-label={etiket}
          hidden={aktif !== ad}
          className="rounded-2xl border border-aku-ink/10 bg-white p-5 md:p-8"
        >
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
