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
// 0,10: moloz kalkmaya başlar (~15. kare) · 0,24: koyu kompost serilir (~36. kare)
// · 0,45: fideler büyür (~67. kare). Klip değişirse kareleri inceleyip yeniden ayarla.
const ESIKLER = [0.1, 0.24, 0.45];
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
  'inline-flex min-h-11 items-center self-start font-semibold underline underline-offset-4';

// Kayıtlı sonuç: malzeme oranları (yüzde).
const MALZEMELER = [
  { ad: 'Beton', oran: 58 },
  { ad: 'Tuğla', oran: 17 },
  { ad: 'Diğer', oran: 13 },
  { ad: 'Demir', oran: 5 },
  { ad: 'Ahşap', oran: 4 },
  { ad: 'Plastik', oran: 3 },
];

function Gorsel({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl">
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
    </div>
  );
}

function Olcu({ etiket, children }: { etiket: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-mono text-2xl font-semibold tabular-nums md:text-3xl">{children}</p>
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

/** Döngünün bir adımı: numaralı başlık ve bağlantı solda, görsel ya da sayılar sağda. */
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
        <div className="flex flex-col gap-4 lg:col-span-5">
          <h3 className={adimBasligi}>
            {no}. {baslik}
          </h3>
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
              Paneli aç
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
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <Olcu etiket="geri kazanım">
                      %<Sayac son={83} />
                    </Olcu>
                    <Olcu etiket="ürüne dönen">
                      332<Birim>ton</Birim>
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
                    <Olcu etiket="toprak sağlık skoru">
                      <Sayac son={20} />
                      <Birim>/ 100</Birim>
                    </Olcu>
                    <Rozet ton="toprak">Ekime uygun değil</Rozet>
                  </div>
                  <DolanCubuk oran={20} ton="toprak" />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <dl className="flex flex-col gap-1 text-base">
                      <div className="flex gap-2">
                        <dt className="text-aku-ink/70">pH</dt>
                        <dd className="font-semibold tabular-nums">8,4</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-aku-ink/70">Nem</dt>
                        <dd className="font-semibold tabular-nums">%12</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-aku-ink/70">Organik madde</dt>
                        <dd className="font-semibold tabular-nums">%0,9</dd>
                      </div>
                    </dl>
                    <Olcu etiket="kompost dozu">
                      500<Birim>ton / dönüm</Birim>
                    </Olcu>
                    <Olcu etiket="5 dönüm">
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
                  <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
                    <Olcu etiket="yemekhane">10</Olcu>
                    <Olcu etiket="günlük artık">
                      18,5<Birim>ton</Birim>
                    </Olcu>
                    <Olcu etiket="günlük kompost">
                      6,48<Birim>ton</Birim>
                    </Olcu>
                    <Olcu etiket="olgunlaşma">
                      75<Birim>gün</Birim>
                    </Olcu>
                    <Olcu etiket="toplama">
                      387<Birim>gün</Birim>
                    </Olcu>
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
                  <Link href="/simulasyon" aria-label="Kompostun etkisini canlı izle">
                    <TarlaKamerasi kompakt />
                  </Link>
                  <div className="flex flex-col gap-3">
                    <Olcu etiket="toprak sağlığı, 2,5 yıl">
                      20 → <Sayac son={94} bas={20} />
                      <Birim>/ 100</Birim>
                    </Olcu>
                    <DolanCubuk oran={94} ton="yesil" />
                  </div>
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
              Paneli aç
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
