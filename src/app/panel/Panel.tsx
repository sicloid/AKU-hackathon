'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, LoaderCircle, TriangleAlert } from 'lucide-react';
import { BuyukSayi, sayi } from '@/components/ui';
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

const SEVIYE_ADI = { dusuk: 'düşük', orta: 'orta', yuksek: 'yüksek' } as const;

/** Ton değeri: 10 tonun altında bir ondalık. Birim ("ton") yanına düz yazıyla eklenir. */
const tonSayisi = (n: number) => sayi(n, n > 0 && n < 10 ? 1 : 0);

// ───────── Tarla girdileri ─────────

/** yenile: adım bileşenlerini sıfırdan kurar; yoksa önceki yanıtları kendi içlerinde tutmaya devam ederler. */
function TarlaGirdileri({ yenile }: { yenile: () => void }) {
  const { tarla, ornekBaslat, sifirla, git } = useTarla();
  const calisiyor = Object.values(tarla.durum).includes('calisiyor');
  const sonucVar = tarla.moloz !== null || tarla.olcumler.length > 0 || tarla.kompost !== null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase">
          {tarla.ad}
        </h2>
        <p className="text-sm text-aku-ink/70">
          Moloz fotoğrafından başla; tonlar ve günler buna göre hesaplanır.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Paneldeki tek domates rengi öğe: ana eylem. */}
        <button
          type="button"
          disabled={calisiyor}
          onClick={() => {
            ornekBaslat();
            yenile();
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
            onClick={() => {
              sifirla();
              yenile();
            }}
            className="cursor-pointer text-sm font-medium underline underline-offset-4 hover:text-aku-green-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tarlayı sıfırla
          </button>
        )}
      </div>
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

/** Henüz değeri olmayan adımın başlık yanındaki kısa bekleme metni. */
const BEKLEME_METNI: Record<Adim, string> = {
  moloz: 'fotoğraf bekleniyor',
  toprak: 'moloz analizinden sonra çalışır',
  kompost: 'toprak ölçümünden sonra çalışır',
  dongu: 'önceki adımlar bitince hazırlanır',
};

/**
 * Bölümün başlığı: logodaki iki yay gibi kalın, yuvarlak uçlu hat (moloz adımı gri, toprak adımları
 * yeşil; biten adımın hattı koyulaşır), durum işareti, adın kendisi ve adımın anahtar değeri.
 */
function AdimBasligi({ ist, no, etiket }: { ist: Istasyon; no: number; etiket: string }) {
  const dolu = ist.durum === 'hazir';
  const hatRengi =
    ist.hat === 'moloz'
      ? dolu
        ? 'bg-aku-rubble'
        : 'bg-aku-rubble/30'
      : dolu
        ? 'bg-aku-green'
        : 'bg-aku-green/20';
  return (
    <div className="flex flex-col gap-3">
      <span aria-hidden className={`h-1.5 w-full rounded-full ${hatRengi}`} />
      <div className="flex items-center gap-3">
        <IstasyonIsareti durum={ist.durum} no={no} />
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
          <h2 id={`${ist.adim}-baslik`} className="text-xl font-semibold">
            <span className="sr-only">{no}. adım: </span>
            {etiket}
          </h2>
          <p aria-live="polite" className="text-sm text-aku-ink/70">
            <span className="sr-only">{DURUM_METNI[ist.durum]}. </span>
            {ist.deger ? (
              <>
                {ist.deger.on && <>{ist.deger.on} </>}
                <span
                  className={`font-mono font-semibold text-aku-ink tabular-nums ${
                    ist.adim === 'toprak' ? 'text-lg' : 'text-base'
                  }`}
                >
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
    </div>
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
  const sonrasi = tarla.olcumler.find((o) => o.asama === 'kompost-sonrasi');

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
      <section className="flex flex-col gap-5 pb-6">
        <h3 className="font-display text-3xl leading-none font-extrabold tracking-tight uppercase md:text-4xl">
          Beklenen durum
        </h3>
        {beklenen !== null && sonrasi ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <BuyukSayi ana etiket="Ekime kalan" deger={sayi(beklenen.hafta)} birim="hafta" ton="yesil" />
              <BuyukSayi
                ana
                etiket="Toprak sağlığı"
                deger={`${sayi(beklenen.once)} → ${sayi(beklenen.sonra)}`}
                birim="/ 100"
                ton="yesil"
              />
              <BuyukSayi
                ana
                etiket="Asbest düzeyi"
                deger={`%${sayi(ilk?.girdi.asbest ?? 0, 2)} → %${sayi(sonrasi.girdi.asbest, 2)}`}
                ton="yesil"
              />
            </div>
            <p className="text-lg font-medium">
              Bu plan uygulanırsa yaklaşık {sayi(beklenen.hafta)} hafta sonra toprak sağlığının{' '}
              {sayi(beklenen.sonra)}, asbest düzeyinin %{sayi(sonrasi.girdi.asbest, 2)} olması
              bekleniyor.
            </p>
            <p className="text-sm text-aku-ink/70">
              Süre, kompostun toplanıp olgunlaşması ile toprağın tahmini hazır olma süresinden uzun
              olanıdır. {sayi(beklenen.once)}, ilk ölçümün skorudur; {sayi(beklenen.sonra)}, temizlik
              ve kompost sonrası için girilen örnek değerlerin skorudur. Tahmindir, ölçüm değildir.
              Asbesti uzman temizliği düşürür, kompost değil; kesin asbest tespiti laboratuvar
              analizi gerektirir.
            </p>
          </>
        ) : (
          <Eksik
            metin="Beklenen durum, toprak ölçümü ve kompost planı tamamlanınca hesaplanır."
            dugme={ilk ? 'Kompostu planla' : 'Toprağı ölç'}
            adim={ilk ? 'kompost' : 'toprak'}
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

/** Bölümü başlığından başlayarak görünür alana getirir; sistem "hareketi azalt" diyorsa animasyonsuz. */
function bolumeKaydir(adim: Adim) {
  const azalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document
    .getElementById(adim)
    ?.scrollIntoView({ block: 'start', behavior: azalt ? 'auto' : 'smooth' });
}

function PanelIcerigi() {
  const { tarla } = useTarla();
  const durumlar = istasyonlar(tarla);
  const ilerleme = donguIlerleme(tarla);
  const onceki = useRef(tarla);
  const [nesil, setNesil] = useState(0);

  // Her yeni sonuç (ve her hata) geldiğinde sayfa o adıma kayar. Yalnızca geçişte çalışır: ilk yüklemede,
  // sıfırlamada ve gelen bir şey olmadan yeniden çizimde kaymaz. Kompost sonrası ölçüm döngüyü bitirir;
  // o değer Döngü özetinde de görünür, o yüzden doğrudan oraya kayar.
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
      <TarlaGirdileri yenile={() => setNesil((n) => n + 1)} />

      {/* Dört adım alt alta; hepsi bellekte kalır (otomatik akış çalışsın, sonuçlar kaybolmasın).
          Adım gövdesi: moloz hep açık; toprak ve kompost henüz çalışmadıysa yalnızca elle çalıştırmak için
          (otomatik akış başlamamışsa) açık; döngü özeti dört adım bitince açılır. Tek yüzey: beyaz yaprak. */}
      {ADIMLAR.map(({ ad, no, etiket }) => {
        const ist = durumlar.find((d) => d.adim === ad);
        if (!ist) return null;
        const acik =
          ad === 'moloz' ||
          (ad === 'dongu' ? ilerleme === 4 : ist.durum !== 'bos' || !tarla.otomatik);
        return (
          <section
            key={`${ad}-${nesil}`}
            id={ad}
            aria-labelledby={`${ad}-baslik`}
            className="flex scroll-mt-4 flex-col gap-4"
          >
            <AdimBasligi ist={ist} no={no} etiket={etiket} />
            <div
              hidden={!acik}
              className="rounded-2xl border border-aku-ink/10 bg-white p-5 md:p-8"
            >
              {ad === 'moloz' && <MolozSekmesi />}
              {ad === 'toprak' && <ToprakSekmesi />}
              {ad === 'kompost' && <KompostSekmesi />}
              {ad === 'dongu' && <DonguOzeti />}
            </div>
          </section>
        );
      })}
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
