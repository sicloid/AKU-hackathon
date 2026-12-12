import Image from 'next/image';
import Link from 'next/link';
import { Donusum } from '@/components/Donusum';
import { Logo } from '@/components/Logo';
import { manifestOku } from '@/lib/film-manifest';

interface Durak {
  baslik: string;
  metin: string;
  yz?: boolean;
}

const HATLAR: {
  ad: string;
  kaynak: string;
  renk: string;
  /** Hattın başı ve sonu: kaynak ve ortaya çıkan şey */
  gorseller: { src: string; alt: string }[];
  duraklar: Durak[];
}[] = [
  {
    ad: 'Moloz hattı',
    kaynak: 'Araziyi kaplayan enkazdan başlar',
    renk: 'border-aku-rubble',
    gorseller: [
      { src: '/gorsel/moloz.webp', alt: 'Beton parçaları ve tuğlalarla kaplı bir tarla' },
      {
        src: '/gorsel/urunler.webp',
        alt: 'Tarla kenarında istiflenmiş inşaat demiri, tuğla paleti ve plastik borular',
      },
    ],
    duraklar: [
      { baslik: 'Enkaz kaldırılır', metin: 'Moloz araziden alınır, tesise taşınır.' },
      {
        baslik: 'Yapay zeka ayrıştırır',
        metin: 'Fotoğraftan malzeme oranlarını ve asbest riskini çıkarır.',
        yz: true,
      },
      { baslik: 'Hatlara yönlenir', metin: 'Demir, tuğla ve plastik ayrı hatlara gider.' },
      {
        baslik: 'Belediye ürünü olur',
        metin: 'İnşaat demiri, parke taşı, yol dolgusu, plastik boru.',
      },
    ],
  },
  {
    ad: 'Toprak hattı',
    kaynak: 'Yemekhanede çöpe giden yemekten başlar',
    renk: 'border-aku-soil',
    gorseller: [
      { src: '/gorsel/kompost.webp', alt: 'Kuru toprağın üzerine serilen koyu renkli kompost' },
      { src: '/gorsel/fide.webp', alt: 'Koyu toprakta sıra sıra büyüyen domates fideleri' },
    ],
    duraklar: [
      { baslik: 'Yemek atığı toplanır', metin: 'Üniversite yemekhaneleri ve yurtlardan, her gün.' },
      {
        baslik: 'Yapay zeka reçeteyi yazar',
        metin: 'Atık kaydından karışımı, süreyi ve verimi hesaplar.',
        yz: true,
      },
      { baslik: 'Kompost olgunlaşır', metin: 'Atık, toprağı onaran bir katkıya dönüşür.' },
      {
        baslik: 'Toprak iyileşir',
        metin: 'Yapay zeka ölçümleri kaydeder, sağlık skorunu izler.',
        yz: true,
      },
    ],
  },
];

const ARACLAR = [
  {
    sekme: 'moloz',
    ad: 'Moloz Analizi',
    metin:
      'Bir moloz fotoğrafı yükle. Malzeme oranlarını, asbest riskini ve her parçanın hangi hatta gideceğini söyler.',
  },
  {
    sekme: 'toprak',
    ad: 'Toprak Sağlığı',
    metin:
      'Sahadaki ölçümü gir. Toprağa 100 üzerinden skor verir, kompost dozunu ve ekime ne zaman hazır olacağını hesaplar.',
  },
  {
    sekme: 'kompost',
    ad: 'Kompost Planlayıcı',
    metin:
      'Yemekhanenin günlük atığını gir. Ne kadar kompost çıkacağını, karışımı ve kaç metrekare toprağı onaracağını planlar.',
  },
];

// Klipte molozun kalktığı, kompostun serildiği ve fidelerin büyüdüğü anlar.
const ESIKLER = [0.1, 0.24, 0.45];

const EKIP = ['Şükrü', 'Bilgehan', 'Mert', 'Barış'];

const buyukBaslik =
  'font-display text-6xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-8xl';

function Asama({ baslik, metin }: { baslik: string; metin: string }) {
  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <h2 className={buyukBaslik}>{baslik}</h2>
      <p className="max-w-xl text-lg text-white/85 md:text-2xl">{metin}</p>
    </div>
  );
}

export default function AnaSayfa() {
  const manifest = manifestOku();

  return (
    <main>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-5 text-white md:px-12">
        <Logo />
        <Link href="/panel" className="font-medium underline underline-offset-4">
          Yapay zeka paneli
        </Link>
      </header>

      <Donusum
        manifest={manifest}
        esikler={ESIKLER}
        asamalar={[
          <div key="acilis" className="flex max-w-6xl flex-col gap-6">
            <h1 className={buyukBaslik}>
              Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.
            </h1>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-xl text-lg text-white/85 md:text-xl">
                Deprem molozunu belediyelerin kullanacağı ürünlere, yemekhane atığını zehirlenen
                tarım toprağını onaran komposta dönüştürüyoruz.
              </p>
              <div className="flex items-center gap-6">
                <Link
                  href="/panel"
                  className="rounded-xl bg-aku-tomato px-6 py-3 font-semibold transition-opacity hover:opacity-90"
                >
                  Yapay zekayı dene
                </Link>
                <p className="text-white/70">Dönüşümü görmek için kaydır</p>
              </div>
            </div>
          </div>,
          <Asama
            key="moloz"
            baslik="Moloz kalkar, ürüne dönüşür."
            metin="Yapay zeka fotoğraftan malzemeyi tanır; demiri, tuğlayı ve plastiği kendi hattına ayırır."
          />,
          <Asama
            key="kompost"
            baslik="Yemek atığı toprağın ilacı olur."
            metin="Yemekhanede çöpe giden yemek komposta dönüşür ve zehirlenen toprağa verilir."
          />,
          <Asama
            key="tarla"
            baslik="Tarla geri döner."
            metin="Molozun olduğu yerde yeniden domates yetişir."
          />,
        ]}
      />

      {/* ── Döngü: iki hat, tek tarla ── */}
      <section className="bg-aku-sand px-6 py-24 text-aku-ink md:px-12 md:py-36">
        <div className="flex flex-col gap-16">
          <div className="flex flex-col gap-5">
            <h2 className={buyukBaslik}>İki hat, tek tarla.</h2>
            <p className="max-w-2xl text-lg text-aku-ink/75 md:text-xl">
              Moloz geri dönüşümü de kompost da yeni değil. Yeni olan, birinin açtığı yarayı
              diğeriyle kapatmak.
            </p>
          </div>

          <div className="flex flex-col gap-14">
            {HATLAR.map((hat) => (
              <div key={hat.ad} className="flex flex-col gap-6">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-3xl font-extrabold tracking-tight uppercase md:text-4xl">
                    {hat.ad}
                  </h3>
                  <p className="text-aku-ink/60">{hat.kaynak}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {hat.gorseller.map((g) => (
                    <div
                      key={g.src}
                      className="relative aspect-video overflow-hidden rounded-2xl md:aspect-[2/1]"
                    >
                      <Image
                        src={g.src}
                        alt={g.alt}
                        fill
                        unoptimized
                        loading="eager"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <ol className="grid gap-y-8 md:grid-cols-4">
                  {hat.duraklar.map((durak, i) => (
                    <li key={durak.baslik} className={`relative border-t-4 pt-6 pr-6 ${hat.renk}`}>
                      <span
                        className={`absolute -top-3 left-0 flex h-5 w-5 items-center justify-center rounded-full border-4 ${
                          durak.yz ? 'border-aku-green bg-aku-green' : `bg-aku-sand ${hat.renk}`
                        }`}
                      />
                      <p className="text-sm text-aku-ink/50">
                        {i + 1}. durak
                        {durak.yz && (
                          <span className="ml-2 font-semibold text-aku-green">yapay zeka</span>
                        )}
                      </p>
                      <h4 className="mt-1 text-xl leading-snug font-semibold">{durak.baslik}</h4>
                      <p className="mt-2 max-w-xs text-aku-ink/70">{durak.metin}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <div className="relative flex min-h-96 flex-col justify-end gap-3 overflow-hidden rounded-2xl bg-aku-green-dark p-8 text-white md:flex-row md:items-end md:justify-between md:p-12">
              <Image
                src="/gorsel/domates.webp"
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-aku-ink/85 to-aku-ink/10" />
              <p className={`relative ${buyukBaslik}`}>Son durak: tarla.</p>
              <p className="relative max-w-sm text-lg text-white/85">
                Enkazı kalkmış arazi ile komposta kavuşmuş toprak burada buluşur.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Yapay zeka araçları ── */}
      <section className="bg-aku-ink px-6 py-24 text-white md:px-12 md:py-36">
        <div className="flex flex-col gap-14">
          <div className="flex flex-col gap-5">
            <h2 className={buyukBaslik}>Üç araç da şu an çalışıyor.</h2>
            <p className="max-w-2xl text-lg text-white/75 md:text-xl">
              Fotoğraf yükle ya da ölçüm gir; yanıtı yapay zeka o anda üretir.
            </p>
          </div>
          <ul>
            {ARACLAR.map((arac) => (
              <li key={arac.sekme} className="border-t border-white/20 last:border-b">
                <Link
                  href={`/panel#${arac.sekme}`}
                  className="group grid gap-3 py-8 transition-colors hover:bg-white/5 md:grid-cols-12 md:items-baseline md:gap-8 md:px-4 md:py-10"
                >
                  <h3 className="font-display text-4xl font-extrabold tracking-tight uppercase md:col-span-5 md:text-5xl">
                    {arac.ad}
                  </h3>
                  <p className="text-lg text-white/75 md:col-span-5">{arac.metin}</p>
                  <span className="font-semibold text-aku-sand underline underline-offset-4 md:col-span-2 md:text-right">
                    Dene
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Kapanış ── */}
      <section className="flex flex-col gap-20 bg-aku-green-dark px-6 pt-24 pb-10 text-white md:px-12 md:pt-36">
        <div className="flex flex-col items-start gap-8">
          <h2 className={buyukBaslik}>Molozdan domatese.</h2>
          <p className="max-w-xl text-lg text-white/80 md:text-2xl">
            Atık yoktur; yanlış yere konmuş kaynak vardır.
          </p>
          <Link
            href="/panel"
            className="rounded-xl bg-aku-tomato px-6 py-3 font-semibold transition-opacity hover:opacity-90"
          >
            Yapay zekayı dene
          </Link>
        </div>
        <footer className="flex flex-col gap-2 border-t border-white/20 pt-6 text-white/70 md:flex-row md:items-center md:justify-between">
          <p>Takım AKU, Gençlik 2053 Hackathon</p>
          <p>{EKIP.join(', ')}</p>
        </footer>
      </section>
    </main>
  );
}
