import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Donusum } from '@/components/Donusum';
import { DolanCubuk, Gorunur, Sayac } from '@/components/Gorunur';
import { Rozet } from '@/components/ui';
import { UstCubuk } from '@/components/UstCubuk';
import { manifestOku } from '@/lib/film-manifest';
import TarlaKamerasi from './simulasyon/TarlaKamerasi';

// Açılış filmindeki anlar (film oranı 0–1; 150 karelik sette kare numarası = oran × 149).
// Klip gerçek bir saha değil: düz bir tarlada yer seviyesinden çekim, sonu olgun domates tarlası.
// 0,08: moloz kalkmaya başlar · 0,195: moloz kalkmış, koyu kompost serilir
// · 0,36: fideler çıkar (0,362). Klip değişirse kareleri inceleyip yeniden ayarla.
const ESIKLER = [0.08, 0.195, 0.36];
const ASAMALAR = [
  'Tarla molozun altında.',
  'Moloz ürüne döner.',
  'Kampüs artığı kompost olur.',
  'Tarla geri döner.',
];

const EKIP = ['Şükrü', 'Bilgehan', 'Mert', 'Barış'];

// Yazı ölçeği: açılış başlığı, bölüm başlığı, adım başlığı. Başka büyük harfli boyut yok.
const acilisBasligi =
  'font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase max-md:[@media(max-height:700px)]:text-[2.6rem] md:text-7xl lg:text-8xl';
const bolumBasligi =
  'max-w-full font-display text-5xl leading-none font-extrabold tracking-tight wrap-break-word text-balance uppercase md:text-6xl lg:text-7xl';
const adimBasligi =
  'font-display text-3xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-4xl';
const anaEylem =
  'self-start rounded-xl bg-aku-tomato px-6 py-3 font-semibold text-white hover:bg-aku-tomato/90';
const sessizBaglanti =
  'inline-flex min-h-11 items-center self-start font-semibold underline decoration-1 underline-offset-4 hover:decoration-4';

// Kayıtlı sonuç: malzeme oranları (yüzde).
const MALZEMELER = [
  { ad: 'Beton', oran: 58 },
  { ad: 'Tuğla', oran: 17 },
  { ad: 'Diğer', oran: 13 },
  { ad: 'Demir', oran: 5 },
  { ad: 'Ahşap', oran: 4 },
  { ad: 'Plastik', oran: 3 },
];

const OLCUMLER = [
  { ad: 'pH', deger: '8,4' },
  { ad: 'nem', deger: '%12' },
  { ad: 'organik madde', deger: '%0,9' },
];

function Gorsel({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl">
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
    </div>
  );
}

function Olcu({
  etiket,
  children,
  buyuk = false,
}: {
  etiket: string;
  children: ReactNode;
  /** Adımın sonucu: tek büyük sayı. Diğerleri orta boyda. */
  buyuk?: boolean;
}) {
  return (
    <div>
      <p
        className={`font-mono font-semibold tabular-nums ${buyuk ? 'text-5xl md:text-6xl' : 'text-2xl'}`}
      >
        {children}
      </p>
      <p className="text-sm text-aku-ink/70">{etiket}</p>
    </div>
  );
}

function Birim({ children }: { children: ReactNode }) {
  return <span className="ml-1 text-sm font-normal text-aku-ink/70">{children}</span>;
}

/** Yapay zekanın devrede olduğu sonuç bloklarının işareti (panelle aynı). */
function YapayZeka() {
  return (
    <p className="flex items-center gap-2 text-sm font-semibold text-aku-green-dark">
      <span aria-hidden className="h-2 w-2 rounded-full bg-aku-green" />
      yapay zeka
    </p>
  );
}

/** Döngünün bir adımı: büyük numara, başlık ve bağlantı solda, görsel ya da sayılar sağda. */
function Adim({
  no,
  baslik,
  baglanti,
  eylem,
  yan,
}: {
  no: number;
  baslik: string;
  baglanti: string;
  eylem: string;
  yan: ReactNode;
}) {
  return (
    <li className="border-t border-aku-ink/20">
      <Gorunur className="grid gap-6 py-10 md:py-12 lg:grid-cols-12 lg:gap-x-10">
        <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <div className="flex items-baseline gap-3 lg:flex-col lg:gap-2">
            <span
              aria-hidden
              className="font-display leading-none font-extrabold text-aku-rubble text-4xl lg:text-9xl"
            >
              {no}
            </span>
            <h3 className={adimBasligi}>{baslik}</h3>
          </div>
          <Link href={baglanti} className={`${sessizBaglanti} max-lg:hidden`}>
            {eylem}
          </Link>
        </div>
        <div className="flex flex-col gap-5 lg:col-span-7">{yan}</div>
        <Link href={baglanti} className={`${sessizBaglanti} lg:hidden`}>
          {eylem}
        </Link>
      </Gorunur>
    </li>
  );
}

export default function AnaSayfa() {
  return (
    <>
      <UstCubuk sayfa="ana" zemin="koyu" />

      <main>
        <Donusum manifest={manifestOku()} asamalar={ASAMALAR} esikler={ESIKLER}>
          <div className="flex max-w-6xl flex-col gap-4 md:gap-6">
            <h1 className={acilisBasligi}>
              Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.
            </h1>
            <p className="max-w-2xl text-base text-pretty text-white/90 md:text-xl">
              6 Şubat depremlerinin molozu Hatay&apos;da tarlaların yanına döküldü. Molozu
              belediyeye ürün, kampüs yemekhanelerinin artığını o tarlaya kompost yapıyoruz.
            </p>
            <Link href="/panel" className={anaEylem}>
              Örnek tarlayı aç
            </Link>
          </div>
        </Donusum>

        {/* ── Sorun ── */}
        <section className="bg-aku-ink px-6 py-20 text-white md:px-12 md:py-24">
          <Gorunur className="flex max-w-4xl flex-col gap-6">
            <h2 className={bolumBasligi}>Moloz kalksa da toprak iyileşmiyor.</h2>
            <p className="max-w-2xl text-lg text-pretty text-white/85 md:text-xl">
              Moloz toprağı bozdu, tarlalar üretimden çıktı. Aynı şehirde üniversite
              yemekhanelerinin sebze-meyve artığı çöpe gidiyor; toprağın ihtiyacı olan organik madde
              o artıkta.
            </p>
          </Gorunur>

          <Gorunur>
            <figure className="mt-10 flex flex-col gap-3 md:mt-12">
              <div className="relative aspect-video overflow-hidden rounded-2xl md:aspect-21/9">
                <Image
                  src="/gorsel/gercek-moloz.webp"
                  loading="eager"
                  alt="Havadan görünüm: zeytinliklerin ve tarlaların yanına dökülmüş geniş bir moloz sahası"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              <figcaption className="text-white/75">
                Hatay, dron görüntüsü.
              </figcaption>
            </figure>
          </Gorunur>
        </section>

        {/* ── Döngü: dört adım ── */}
        <section className="bg-aku-sand px-6 pt-20 pb-12 text-aku-ink md:px-12 md:pt-24 md:pb-16">
          <Gorunur>
            <h2 className={bolumBasligi}>Molozdan domatese dört adım.</h2>
          </Gorunur>

          <ol className="mt-10 md:mt-12">
            <Adim
              no={1}
              baslik="Moloz ürüne döner."
              baglanti="/panel#moloz"
              eylem="Molozunu analiz et"
              yan={
                <>
                  <YapayZeka />
                  <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
                    <Olcu etiket="belediyeye ürün" buyuk>
                      <Sayac son={332} />
                      <Birim>ton</Birim>
                    </Olcu>
                    <Olcu etiket="geri kazanım">
                      %<Sayac son={83} />
                    </Olcu>
                    <Olcu etiket="bertaraf">
                      68<Birim>ton</Birim>
                    </Olcu>
                  </div>
                  <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {MALZEMELER.map((m) => (
                      <DolanCubuk
                        key={m.ad}
                        ad={m.ad}
                        deger={`%${m.oran}`}
                        oran={m.oran}
                        ton={m.ad === 'Diğer' ? 'moloz' : 'toprak'}
                      />
                    ))}
                  </div>
                </>
              }
            />

            <Adim
              no={2}
              baslik="Toprak ölçülür."
              baglanti="/panel#toprak"
              eylem="Toprak ölçümünü gör"
              yan={
                <>
                  <YapayZeka />
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <Olcu etiket="toprak sağlığı" buyuk>
                      <Sayac son={20} />
                      <Birim>/ 100</Birim>
                    </Olcu>
                    <Rozet ton="toprak">Ekime uygun değil</Rozet>
                  </div>
                  <DolanCubuk oran={20} ton="toprak" />
                  <div className="grid grid-cols-3 gap-4">
                    {OLCUMLER.map((o) => (
                      <div key={o.ad}>
                        <p className="font-mono text-lg font-semibold tabular-nums">{o.deger}</p>
                        <p className="text-sm text-aku-ink/70">{o.ad}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-10 gap-y-4">
                    <Olcu etiket="kompost dozu">
                      500<Birim>ton / dönüm</Birim>
                    </Olcu>
                    <Olcu etiket="tarlaya kompost">
                      2.500<Birim>ton</Birim>
                    </Olcu>
                  </div>
                </>
              }
            />

            <Adim
              no={3}
              baslik="Kampüs artığı kompost olur."
              baglanti="/panel#kompost"
              eylem="Kompost planını gör"
              yan={
                <>
                  <Gorsel
                    src="/gorsel/yemekhane.webp"
                    alt="Öğle saatinde kalabalık bir üniversite yemekhanesi, masalarda tepsiler"
                  />
                  <YapayZeka />
                  <Olcu etiket="tarlaya kompost" buyuk>
                    2.500<Birim>ton</Birim>
                  </Olcu>
                  <div className="grid grid-cols-3 gap-x-4 gap-y-4">
                    <Olcu etiket="kampüs yemekhanesi">10</Olcu>
                    <Olcu etiket="günlük artık">
                      18,5<Birim>ton</Birim>
                    </Olcu>
                    <Olcu etiket="toplama günü">387</Olcu>
                  </div>
                </>
              }
            />

            <Adim
              no={4}
              baslik="Tarla ekime açılır."
              baglanti="/simulasyon"
              eylem="Kompostun etkisini canlı izle"
              yan={
                <>
                  <Link
                    href="/simulasyon"
                    aria-label="Kompostun etkisini canlı izle"
                    className="group relative block overflow-hidden rounded-2xl"
                  >
                    <TarlaKamerasi kompakt />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-aku-ink/0 transition-colors group-hover:bg-aku-ink/20 group-focus-visible:bg-aku-ink/20"
                    />
                    <span
                      aria-hidden
                      className="absolute right-3 bottom-3 rounded-md bg-aku-ink px-3 py-1 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      İzle
                    </span>
                  </Link>
                  <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
                    <Olcu etiket="toprak sağlığı" buyuk>
                      20 → <Sayac son={94} bas={20} />
                      <Birim>/ 100</Birim>
                    </Olcu>
                    <Olcu etiket="ekime kalan">
                      2,5<Birim>yıl</Birim>
                    </Olcu>
                  </div>
                  <DolanCubuk oran={94} ton="yesil" />
                </>
              }
            />
          </ol>
        </section>

        {/* ── Kapanış ── */}
        <section className="relative flex min-h-[85svh] flex-col justify-end overflow-hidden bg-aku-green-dark px-6 pt-32 pb-16 text-white md:px-12 md:pb-20">
          <Image
            src="/gorsel/domates.webp"
            alt="Molozun kalktığı tarlada olgunlaşmış domatesler"
            fill
            unoptimized
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-aku-ink/90 via-aku-ink/40 to-transparent" />
          <Gorunur className="relative flex flex-col items-start gap-6">
            <h2 className="font-display text-6xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-8xl">
              İki atık, tek tarla.
            </h2>
            <p className="max-w-2xl text-lg text-pretty text-white/90 md:text-2xl">
              Moloz belediyeye ürün olur, kampüs artığı toprağı onarır.
            </p>
            <Link href="/panel" className={anaEylem}>
              Örnek tarlayı aç
            </Link>
          </Gorunur>
        </section>
      </main>

      <footer className="bg-aku-green-dark px-6 py-8 text-white/80 md:px-12">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <p>Takım AKU, Gençlik 2053 Hackathon</p>
            <p>{EKIP.join(', ')}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
