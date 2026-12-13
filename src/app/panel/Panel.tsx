'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, TriangleAlert } from 'lucide-react';
import { ALANLAR, degerBicimle, skorRengi, tonOndalik, yaz } from './bicim';
import { Bekleme, DolanCubuk, Olcu, Sayi, gelis } from './hareket';
import {
  beklenenSaglik,
  donguIlerleme,
  ilkOlcum,
  kompostIhtiyaciTon,
  uruneGidenTon,
  yilYuvarla,
  type Adim,
  type Tarla,
} from './hesap';
import KompostSekmesi from './KompostSekmesi';
import MolozSekmesi from './MolozSekmesi';
import { TarlaSaglayici, useTarla } from './tarla';
import ToprakSekmesi from './ToprakSekmesi';

// ───────── Adımlar ─────────

/** Adımların tek adı; adım adı aynı zamanda bölümün #adresidir. */
const ADIMLAR: { ad: Adim; no: number; etiket: string }[] = [
  { ad: 'moloz', no: 1, etiket: 'Moloz analizi' },
  { ad: 'toprak', no: 2, etiket: 'Toprak ölçümü' },
  { ad: 'kompost', no: 3, etiket: 'Kompost planı' },
  { ad: 'dongu', no: 4, etiket: 'Döngü özeti' },
];

type IstasyonDurumu = 'bos' | 'calisiyor' | 'hazir' | 'hata';

interface Istasyon {
  adim: Adim;
  durum: IstasyonDurumu;
}

function istasyonlar(t: Tarla): Istasyon[] {
  const ilerleme = donguIlerleme(t);
  const durumu = (adim: 'moloz' | 'toprak' | 'kompost', dolu: boolean): IstasyonDurumu =>
    t.durum[adim] === 'calisiyor' || t.durum[adim] === 'hata' ? t.durum[adim] : dolu ? 'hazir' : 'bos';

  return [
    { adim: 'moloz', durum: durumu('moloz', t.moloz !== null) },
    { adim: 'toprak', durum: durumu('toprak', t.olcumler.length > 0) },
    { adim: 'kompost', durum: durumu('kompost', t.kompost !== null) },
    {
      adim: 'dongu',
      durum:
        ilerleme === 4 ? 'hazir' : ilerleme === 3 && t.durum.toprak === 'calisiyor' ? 'calisiyor' : 'bos',
    },
  ];
}

const DURUM_METNI: Record<IstasyonDurumu, string> = {
  bos: 'sırada',
  calisiyor: 'yanıt bekleniyor',
  hazir: 'tamam',
  hata: 'yanıt gelmedi',
};

/** Adım işareti: numara; canlı akışta beklerken yeşil halka, bitince onay; hatada uyarı. */
function IstasyonIsareti({ durum, no, canli }: { durum: IstasyonDurumu; no: number; canli: boolean }) {
  if (durum === 'hata') {
    return <TriangleAlert aria-hidden className="h-8 w-8 shrink-0 text-aku-soil" />;
  }
  if (durum === 'hazir' && canli) {
    return (
      <span
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-aku-green text-white"
      >
        <Check className="h-5 w-5" strokeWidth={3} />
      </span>
    );
  }
  if (durum === 'calisiyor') {
    return (
      <span
        aria-hidden
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-aku-green font-mono text-sm font-semibold text-aku-green-dark tabular-nums"
      >
        {no}
      </span>
    );
  }
  // Kayıtlı örnekte ve sırada bekleyen adımda: yalnızca küçük adım numarası.
  return (
    <span aria-hidden className="w-8 shrink-0 text-center font-mono text-xl font-semibold text-aku-ink/50 tabular-nums">
      {no}
    </span>
  );
}

/** Adımın başlığı: durum işareti ve adı (ana sayfadaki adım başlığıyla aynı ölçek). */
function AdimBasligi({
  ist,
  no,
  etiket,
  canli,
}: {
  ist: Istasyon;
  no: number;
  etiket: string;
  canli: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <IstasyonIsareti durum={ist.durum} no={no} canli={canli} />
      <h2
        id={`${ist.adim}-baslik`}
        className="min-w-0 font-display text-3xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-4xl"
      >
        <span className="sr-only">{no}. adım: </span>
        {etiket}
        <span aria-live="polite" className="sr-only">
          , {DURUM_METNI[ist.durum]}
        </span>
      </h2>
    </div>
  );
}

// ───────── Döngü özeti (4. adım) ─────────

/** Döngünün bir hattı; logodaki gibi moloz gri, toprak yeşil. İki hat aynı ağırlıkta: başlık, tek sayı. */
function Hat({ renk, baslik, children }: { renk: 'moloz' | 'toprak'; baslik: string; children: ReactNode }) {
  return (
    <section
      className={`flex min-w-0 flex-col gap-4 border-t-4 pt-4 ${
        renk === 'moloz' ? 'border-aku-rubble' : 'border-aku-green'
      }`}
    >
      <h3 className="font-semibold">{baslik}</h3>
      {children}
    </section>
  );
}

function DonguOzeti() {
  const { tarla, onceki, secimVar } = useTarla();
  // Yeni döngü bitene kadar önceki çalıştırmanın özeti soluk durur.
  const kaynak = donguIlerleme(tarla) === 4 ? tarla : onceki;
  const bekliyor = donguIlerleme(tarla) === 3 && tarla.durum.toprak === 'calisiyor';
  const ilk = kaynak && ilkOlcum(kaynak);
  const sonrasi = kaynak?.olcumler.find((o) => o.asama === 'kompost-sonrasi');
  const beklenen = kaynak && beklenenSaglik(kaynak);
  const bekleme = bekliyor && (
    <div className="max-w-xl">
      <Bekleme />
    </div>
  );

  if (!kaynak || !ilk || !sonrasi || !beklenen) return bekleme || null;

  const urune = uruneGidenTon(kaynak) ?? 0;
  const ihtiyac = kompostIhtiyaciTon(kaynak) ?? 0;
  const yil = yilYuvarla(beklenen.hafta);

  return (
    <div className="flex flex-col gap-6">
      {bekleme}
      <div
        className={`flex flex-col gap-10 transition-opacity duration-500 ${kaynak === tarla && !secimVar ? '' : 'opacity-35'}`}
      >
        <div className="grid gap-8 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <Olcu buyuk birim="/ 100" etiket="toprak sağlığı">
              {yaz(beklenen.once)} → <Sayi bas={beklenen.once} son={beklenen.sonra} />
            </Olcu>
            <DolanCubuk oran={beklenen.sonra} ton={skorRengi(beklenen.sonra)} />
          </div>
          <Olcu buyuk birim="yıl" etiket="tarıma kalan">
            <Sayi son={yil} ondalik={1} />
          </Olcu>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <Hat renk="moloz" baslik="Moloz hattı">
            <Olcu birim="ton" etiket="belediyeye ürün">
              <Sayi son={urune} ondalik={tonOndalik(urune)} />
            </Olcu>
          </Hat>
          <Hat renk="toprak" baslik="Kampüs hattı">
            <Olcu birim="ton" etiket="tarlaya kompost">
              <Sayi son={ihtiyac} ondalik={tonOndalik(ihtiyac)} />
            </Olcu>
          </Hat>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">Toprak, önce ve sonra</h3>
          <dl className="flex flex-col divide-y divide-aku-ink/10">
            {ALANLAR.map((a) => (
              <div key={a.ad} className="flex items-baseline justify-between gap-4 py-2">
                <dt>{a.etiket}</dt>
                <dd className="font-mono tabular-nums">
                  {degerBicimle(a, ilk.girdi[a.ad])} → {degerBicimle(a, sonrasi.girdi[a.ad])}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-4 border-t border-aku-ink/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-2xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-3xl">
            Kompostun etkisini canlı izle.
          </h3>
          <Link
            href="/simulasyon"
            className="inline-flex min-h-11 shrink-0 items-center self-start rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark sm:self-auto"
          >
            Simülasyonu aç
          </Link>
        </section>
      </div>
    </div>
  );
}

// ───────── Panel ─────────

/** Canlı akışta bir adımın sonucu, sıradaki adıma kaymadan önce en az bu süre ekranda kalır. */
const SONUC_BEKLEME_MS = 5000;

function bolumeKaydir(adim: Adim, behavior: ScrollBehavior = 'smooth') {
  document.getElementById(adim)?.scrollIntoView({ block: 'start', behavior });
}

function PanelIcerigi() {
  const { tarla, onceki, ornekBaslat } = useTarla();
  const durumlar = istasyonlar(tarla);
  const ilerleme = donguIlerleme(tarla);
  const sonDurum = useRef(tarla);
  const elleKaydirdi = useRef(false);
  const [nesil, setNesil] = useState(0);
  const calisiyor = Object.values(tarla.durum).includes('calisiyor');

  // #moloz, #toprak, #kompost, #dongu ile gelindiyse o bölüme in (içerik ilk açılışta dolu).
  useEffect(() => {
    const hedef = window.location.hash.slice(1);
    if (ADIMLAR.some((a) => a.ad === hedef)) bolumeKaydir(hedef as Adim, 'auto');
  }, []);

  // Kullanıcı elle kaydırırsa o akışta otomatik kaydırma bırakılır.
  useEffect(() => {
    const dur = () => {
      elleKaydirdi.current = true;
    };
    window.addEventListener('wheel', dur, { passive: true });
    window.addEventListener('touchmove', dur, { passive: true });
    return () => {
      window.removeEventListener('wheel', dur);
      window.removeEventListener('touchmove', dur);
    };
  }, []);

  // Canlı akışta kaydırma sırası. Sonuç gelince o adıma hizalanır ve sonuç SONUC_BEKLEME_MS boyunca ekranda
  // kalır; sıradaki adımın çağrısı arka planda hemen başlar, yalnızca ona kaydırma bu süre dolunca yapılır.
  // Bekleyen tek kaydırma tutulur (en yenisi geçerli). Hata hemen gösterilir; elle kaydırma sırayı iptal eder.
  const kilitBitisi = useRef(0);
  const bekleyen = useRef<{ hedef: Adim; sonuc: boolean } | null>(null);
  const zamanlayici = useRef(0);
  const siraSifirla = () => {
    window.clearTimeout(zamanlayici.current);
    bekleyen.current = null;
    kilitBitisi.current = 0;
  };
  const kaydirVeKilitle = (hedef: Adim, sonuc: boolean) => {
    bolumeKaydir(hedef);
    if (sonuc) kilitBitisi.current = Date.now() + SONUC_BEKLEME_MS;
  };
  const sirala = (hedef: Adim, sonuc: boolean) => {
    const kalan = kilitBitisi.current - Date.now();
    if (kalan <= 0 && !bekleyen.current) {
      kaydirVeKilitle(hedef, sonuc);
      return;
    }
    bekleyen.current = { hedef, sonuc };
    window.clearTimeout(zamanlayici.current);
    zamanlayici.current = window.setTimeout(() => {
      const b = bekleyen.current;
      bekleyen.current = null;
      if (b && !elleKaydirdi.current) kaydirVeKilitle(b.hedef, b.sonuc);
    }, Math.max(0, kalan));
  };
  useEffect(() => () => window.clearTimeout(zamanlayici.current), []);

  useEffect(() => {
    const o = sonDurum.current;
    sonDurum.current = tarla;
    if (tarla.durum.moloz === 'calisiyor' && o.durum.moloz !== 'calisiyor') {
      elleKaydirdi.current = false;
      siraSifirla();
    }
    if (!tarla.otomatik) return;
    if (elleKaydirdi.current) {
      siraSifirla();
      return;
    }
    // Sonuçlar: o adımda kal.
    if (tarla.moloz && tarla.moloz !== o.moloz) sirala('moloz', true);
    if (tarla.olcumler.length > 0 && o.olcumler.length === 0) sirala('toprak', true);
    if (tarla.kompost && tarla.kompost !== o.kompost) sirala('kompost', true);
    if (ilerleme === 4 && donguIlerleme(o) < 4) sirala('dongu', true);
    // Yeni başlayan adım: sonuç süresi dolunca oraya geç. Kompost sonrası ölçüm Döngü özetinde beklenir.
    for (const a of ['toprak', 'kompost'] as const) {
      if (tarla.durum[a] === 'calisiyor' && o.durum[a] !== 'calisiyor') {
        sirala(a === 'toprak' && tarla.kompost ? 'dongu' : a, false);
      }
    }
    // Hata: bekletmeden göster.
    for (const a of ['moloz', 'toprak', 'kompost'] as const) {
      if (tarla.durum[a] === 'hata' && o.durum[a] !== 'hata') {
        siraSifirla();
        bolumeKaydir(a);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sıra işlevleri yalnızca ref kullanır
  }, [tarla, ilerleme]);

  // Canlı akış bitti ama özet ekran dışındaysa altta "Özete git" çıkar; özet görülünce ya da tıklanınca kalkar.
  // Kayıtlı ilk açılışta (otomatik değil) görünmez.
  const bitenOlcum = tarla.otomatik ? tarla.olcumler.find((o) => o.asama === 'kompost-sonrasi') : undefined;
  const [gorulen, setGorulen] = useState<object | null>(null);
  useEffect(() => {
    const ozet = document.getElementById('dongu');
    if (!ozet || !bitenOlcum) return;
    // Gözlemci ilk bağlanışta da bir kez haber verir: özet zaten ekrandaysa düğme hiç çıkmaz.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setGorulen(bitenOlcum);
      },
      { rootMargin: '0px 0px -40% 0px' },
    );
    io.observe(ozet);
    return () => io.disconnect();
  }, [bitenOlcum, nesil]);
  const ozeteGitGorunur = bitenOlcum !== undefined && gorulen !== bitenOlcum;

  return (
    <div className="flex flex-col gap-10">
      {/* Paneldeki tek domates rengi öğe. */}
      <button
        type="button"
        disabled={calisiyor}
        onClick={() => {
          ornekBaslat();
          setNesil((n) => n + 1); // adım bileşenleri sıfırdan kurulur
          bolumeKaydir('moloz');
        }}
        className="min-h-12 cursor-pointer self-start rounded-xl bg-aku-tomato px-6 py-3 font-semibold text-white hover:bg-aku-tomato/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {tarla.otomatik && ilerleme === 4 ? 'Yeniden çalıştır' : 'Yapay zekayla canlı çalıştır'}
      </button>

      {/* Dört adım alt alta; hepsi bellekte kalır (otomatik akış çalışsın). Gövde, adımın sonucu varken
          ya da adım çalışırken açıktır; moloz adımı (fotoğraf yükleme) hep açık. */}
      <ol>
        {ADIMLAR.map(({ ad, no, etiket }) => {
          const ist = durumlar.find((d) => d.adim === ad);
          if (!ist) return null;
          // Canlı çalıştırmada önceki sonuçlar soluk durduğu için gövdeler kapanmaz, sayfa kısalmaz.
          const acik = ad === 'moloz' || ist.durum !== 'bos' || onceki !== null;
          return (
            <li key={`${ad}-${nesil}`} className="border-t border-aku-ink/20">
              <section
                id={ad}
                aria-labelledby={`${ad}-baslik`}
                className="flex scroll-mt-4 flex-col gap-6 py-8 md:py-10"
              >
                <AdimBasligi ist={ist} no={no} etiket={etiket} canli={tarla.otomatik} />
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

      {ozeteGitGorunur && (
        <button
          type="button"
          onClick={() => {
            setGorulen(bitenOlcum);
            bolumeKaydir('dongu');
          }}
          className={`fixed inset-x-0 bottom-4 z-20 mx-auto flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white shadow-sm hover:bg-aku-green-dark ${gelis}`}
        >
          <Check aria-hidden className="h-4 w-4" strokeWidth={3} />
          Döngü tamam · Özete git
        </button>
      )}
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
