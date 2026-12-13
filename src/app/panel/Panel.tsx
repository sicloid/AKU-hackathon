'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Check, TriangleAlert } from 'lucide-react';
import TarlaKamerasi from '../simulasyon/TarlaKamerasi';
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

/** Adımın başlığı: durum işareti ve adı (ana sayfadaki adım başlığıyla aynı ölçek). */
function AdimBasligi({ ist, no, etiket }: { ist: Istasyon; no: number; etiket: string }) {
  return (
    <div className="flex items-center gap-3">
      <IstasyonIsareti durum={ist.durum} no={no} />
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
      <h3 className="font-display text-2xl leading-none font-extrabold tracking-tight uppercase">
        {baslik}
      </h3>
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
          <Olcu buyuk birim="yıl" etiket="ekime kalan">
            <Sayi son={yil} ondalik={1} />
          </Olcu>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <Hat renk="moloz" baslik="Moloz ürüne döner.">
            <Olcu birim="ton" etiket="belediyeye ürün">
              <Sayi son={urune} ondalik={tonOndalik(urune)} />
            </Olcu>
          </Hat>
          <Hat renk="toprak" baslik="Kampüs artığı toprağa döner.">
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

        <section className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <Link
            href="/simulasyon"
            aria-label="Kompostun etkisini canlı izle"
            className="block overflow-hidden rounded-2xl hover:opacity-90"
          >
            <TarlaKamerasi kompakt />
          </Link>
          <div className="flex flex-col items-start gap-4">
            <h3 className="font-display text-3xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-4xl">
              Kompostun etkisini canlı izle.
            </h3>
            <Link
              href="/simulasyon"
              className="inline-flex min-h-11 items-center rounded-xl bg-aku-green px-5 py-2.5 font-medium text-white hover:bg-aku-green-dark"
            >
              Simülasyonu aç
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

// ───────── Panel ─────────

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

  // Canlı akışta yalnızca çalışmaya başlayan (ya da hata veren) adıma kayar; akış bitince özete iner.
  useEffect(() => {
    const o = sonDurum.current;
    sonDurum.current = tarla;
    if (tarla.durum.moloz === 'calisiyor' && o.durum.moloz !== 'calisiyor') elleKaydirdi.current = false;
    if (!tarla.otomatik || elleKaydirdi.current) return;
    let hedef: Adim | null = null;
    for (const a of ['moloz', 'toprak', 'kompost'] as const) {
      const yeni = tarla.durum[a];
      if ((yeni === 'calisiyor' || yeni === 'hata') && o.durum[a] !== yeni) {
        // Kompost sonrası ölçüm Döngü özetinde beklenir.
        hedef = a === 'toprak' && yeni === 'calisiyor' && tarla.kompost ? 'dongu' : a;
      }
    }
    if (ilerleme === 4 && donguIlerleme(o) < 4) hedef = 'dongu';
    if (hedef) bolumeKaydir(hedef);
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
