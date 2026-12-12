import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Donusum } from '@/components/Donusum';
import { Logo } from '@/components/Logo';
import { Cubuk, OranSatiri, Rozet } from '@/components/ui';
import { manifestOku } from '@/lib/film-manifest';

// Açılış filmindeki anlar (film oranı 0–1; 150 karelik sette kare numarası = oran × 149).
// 0,12: kepçeler molozu kaldırıyor (~18. kare) · 0,23: moloz kalktı, koyu toprak serildi (~34. kare)
// · 0,52: sıralar ve fideler çıkıyor (~78. kare). Klip değişirse kareleri inceleyip yeniden ayarla.
const ESIKLER = [0.12, 0.23, 0.52];
const ASAMALAR = [
  'Bugün: tarım arazisinin yanında gerçek bir moloz sahası.',
  'Moloz kalkar, ürüne dönüşür.',
  'Yemekhane atığı kompost olur, toprağa verilir.',
  'Tarla geri döner.',
];

const EKIP = ['Şükrü', 'Bilgehan', 'Mert', 'Barış'];

const buyukBaslik =
  'font-display text-6xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-8xl';
const bolumBasligi =
  'font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-6xl';

// Döngüye kim ne verir, ne alır.
const TARAFLAR = [
  {
    kim: 'Belediye',
    verir: 'Tarlayı kaplayan molozu verir.',
    alir: 'İnşaat demiri, parke taşı, yol dolgusu ve plastik boru alır.',
  },
  {
    kim: 'Üniversiteler, yurtlar ve okullar',
    verir: 'Yemekhanede tabakta kalan yemeği ayrı toplar.',
    alir: 'Çöpe giden atığın toprağa dönüştüğünü kayıt kayıt görür.',
  },
  {
    kim: 'Çiftçi',
    verir: 'Ekemediği tarlayı açar.',
    alir: 'Enkazı kalkmış, toprağı iyileşmiş, ekime hazır arazi alır.',
  },
];

const ATIK_KAYNAKLARI = [
  { yer: 'Üniversite yemekhaneleri', metin: 'Mutfaktaki sebze ve meyve artığı ayrı kovaya gider.' },
  { yer: 'Öğrenci yurtları', metin: 'Çay ve kahve posası her gün ayrı toplanır.' },
  { yer: 'Okullar', metin: 'Kantin ve yemekhane atığı günlük kaydedilir.' },
];

// Aşağıdaki yanıtlar, paneldeki örnek verilerle yapılan gerçek model çağrılarından alındı.
const MOLOZ_YANITI = [
  { ad: 'Beton', oran: 65, hat: 'Tuğla / agrega hattı', urun: 'yol dolgusu ve agrega' },
  { ad: 'Tuğla', oran: 15, hat: 'Tuğla / agrega hattı', urun: 'parke taşı ve agrega' },
  { ad: 'Demir', oran: 5, hat: 'Demir hattı', urun: 'inşaat demiri' },
  { ad: 'Plastik', oran: 3, hat: 'Plastik hattı', urun: 'plastik boru' },
  { ad: 'Ahşap ve diğer', oran: 12, hat: 'Bertaraf', urun: 'geri kazanılamayan kısım' },
];
const KOMPOST_KARISIMI = [
  { ad: 'Sebze ve meyve hazırlık artığı', oran: 50 },
  { ad: 'Kuru yaprak', oran: 35 },
  { ad: 'Çay ve kahve posası', oran: 15 },
];
const TOPRAK_RISKLERI = [
  'Yüksek asbest riski',
  'pH yüksekliği',
  'Nem düşüklüğü',
  'Organik madde düşüklüğü',
];
const OLCUMLER = [
  { ad: 'Asbest', bugun: '%0,80', hedef: '%0,10 altı' },
  { ad: 'pH', bugun: '8,4', hedef: '6,0 – 7,0' },
  { ad: 'Organik madde', bugun: '%0,9', hedef: '%3 ve üzeri' },
  { ad: 'Nem', bugun: '%12', hedef: '%20 – 40' },
  { ad: 'Sağlık skoru', bugun: '22 / 100', hedef: '70 ve üzeri' },
];

function Gorsel({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl">
      <Image src={src} alt={alt} fill unoptimized loading="eager" className="object-cover" />
    </div>
  );
}

/** Yapay zekanın örnek veriye verdiği gerçek yanıt. */
function Yanit({
  arac,
  sekme,
  not = 'Paneldeki örnek veriyle yapılan gerçek model çağrısının sonucu. Model her çağrıda küçük farklarla yanıt verir.',
  children,
}: {
  arac: string;
  sekme: string;
  not?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-aku-ink/15 bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-aku-green">Yapay zekanın yanıtı: {arac}</p>
        <Link
          href={`/panel#${sekme}`}
          className="text-sm font-semibold underline underline-offset-4"
        >
          Kendi verinle dene
        </Link>
      </div>
      {children}
      <p className="text-xs text-aku-ink/60">{not}</p>
    </div>
  );
}

function Sayi({ deger, birim, etiket }: { deger: string; birim: string; etiket: string }) {
  return (
    <div>
      <p className="font-mono text-3xl font-semibold tabular-nums md:text-4xl">
        {deger}
        <span className="ml-1 text-sm font-normal text-aku-ink/60">{birim}</span>
      </p>
      <p className="text-sm text-aku-ink/70">{etiket}</p>
    </div>
  );
}

/** Hikâyenin bir adımı: numara, başlık, metin ve yanında görsel ya da yanıt. */
function Adim({
  no,
  baslik,
  children,
  yan,
}: {
  no: number;
  baslik: string;
  children: ReactNode;
  yan: ReactNode;
}) {
  return (
    <li className="grid gap-8 border-t border-aku-ink/20 py-14 md:grid-cols-12 md:gap-10 md:py-20">
      <div className="flex flex-col gap-5 md:col-span-5">
        <p className="font-display text-3xl font-extrabold text-aku-ink/40">
          {String(no).padStart(2, '0')}
        </p>
        <h3 className={bolumBasligi}>{baslik}</h3>
        <div className="flex max-w-md flex-col gap-4 text-lg text-aku-ink/75">{children}</div>
      </div>
      <div className="flex flex-col gap-4 md:col-span-7">{yan}</div>
    </li>
  );
}

export default function AnaSayfa() {
  return (
    <main>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-5 text-white md:px-12">
        <Logo />
        <Link href="/panel" className="font-medium underline underline-offset-4">
          Yapay zeka paneli
        </Link>
      </header>

      <Donusum manifest={manifestOku()} asamalar={ASAMALAR} esikler={ESIKLER}>
        <div className="flex max-w-6xl flex-col gap-6">
          <h1 className={buyukBaslik}>
            Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.
          </h1>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-lg text-white/85 md:text-xl">
              Deprem molozunu belediyelerin kullanacağı ürünlere, yemekhane atığını zehirlenen
              tarım toprağını onaran komposta dönüştürüyoruz.
            </p>
            <Link
              href="/panel"
              className="self-start rounded-xl bg-aku-tomato px-6 py-3 font-semibold transition-opacity hover:opacity-90 md:self-auto"
            >
              Yapay zekayı dene
            </Link>
          </div>
        </div>
      </Donusum>

      {/* ── Sorun ve taraflar ── */}
      <section className="bg-aku-ink px-6 py-24 text-white md:px-12 md:py-36">
        <div className="flex flex-col gap-16">
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <h2 className={`md:col-span-7 ${buyukBaslik}`}>Moloz kalksa da toprak iyileşmiyor.</h2>
            <div className="flex flex-col gap-5 text-lg text-white/75 md:col-span-5 md:text-xl">
              <p>
                Depremden sonra enkaz tarım arazilerine döküldü. İçindeki asbest ve benzeri
                maddeler toprağa karıştı; tarlalar üretimden çıktı.
              </p>
              <p>
                Aynı şehirde, üniversite yemekhanelerinde ve okullarda her gün tabakta kalan yemek
                çöpe gidiyor. Toprağın ihtiyacı olan organik madde tam olarak orada.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                src: '/gorsel/gercek-moloz.webp',
                alt: 'Havadan görünüm: zeytinliklerin ve tarlaların yanına dökülmüş geniş bir moloz sahası',
                baslik: 'Bugün',
                not: 'Gerçek görüntü: deprem sonrası tarım arazilerinin yanına dökülen moloz.',
              },
              {
                src: '/gorsel/hedef.webp',
                alt: 'Aynı yamaç: moloz yerine sıra sıra ekili tarla ve zeytin ağaçları',
                baslik: 'Hedef',
                not: 'Aynı yerin yapay zekayla canlandırması: moloz kalkmış, toprak iyileşmiş, yamaç ekilmiş.',
              },
            ].map((g) => (
              <figure key={g.src} className="flex flex-col gap-3">
                <div className="relative aspect-video overflow-hidden rounded-2xl">
                  <Image src={g.src} alt={g.alt} fill unoptimized className="object-cover" />
                </div>
                <figcaption className="text-white/60">
                  <span className="mr-2 font-display text-2xl font-extrabold text-white uppercase">
                    {g.baslik}
                  </span>
                  {g.not}
                </figcaption>
              </figure>
            ))}
          </div>

          <ul>
            {TARAFLAR.map((t) => (
              <li
                key={t.kim}
                className="grid gap-2 border-t border-white/20 py-6 last:border-b md:grid-cols-12 md:gap-10 md:py-8"
              >
                <h3 className="font-display text-3xl font-extrabold tracking-tight uppercase md:col-span-4 md:text-4xl">
                  {t.kim}
                </h3>
                <p className="text-lg text-white/75 md:col-span-4">{t.verir}</p>
                <p className="text-lg text-white md:col-span-4">{t.alir}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Hikâye: sekiz adım ── */}
      <section className="bg-aku-sand px-6 py-24 text-aku-ink md:px-12 md:py-36">
        <div className="flex flex-col gap-16">
          <div className="flex flex-col gap-5">
            <h2 className={buyukBaslik}>Molozdan domatese sekiz adım.</h2>
            <p className="max-w-2xl text-lg text-aku-ink/75 md:text-xl">
              İki hat ayrı başlar, aynı tarlada biter. Yapay zeka üç yerde karar verir; her birini
              aşağıda gerçek yanıtıyla görüyorsun.
            </p>
          </div>

          <ol>
            <Adim
              no={1}
              baslik="Enkaz tarladan kalkar."
              yan={
                <Gorsel
                  src="/gorsel/moloz.webp"
                  alt="Beton parçaları ve tuğlalarla kaplı bir tarla"
                />
              }
            >
              <p>
                Kepçeler molozu araziden alır, kamyonlar ayrıştırma tesisine taşır. Tarla ilk kez
                yeniden görünür.
              </p>
            </Adim>

            <Adim
              no={2}
              baslik="Yapay zeka molozu ayrıştırır."
              yan={
                <Yanit arac="Moloz Analizi" sekme="moloz">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <Sayi deger="%85" birim="" etiket="geri kazanılabilir" />
                    <Rozet ton="toprak">Asbest riski: orta</Rozet>
                  </div>
                  <div className="flex flex-col gap-4">
                    {MOLOZ_YANITI.map((m) => (
                      <OranSatiri
                        key={m.ad}
                        ad={m.ad}
                        deger={`%${m.oran}`}
                        oran={m.oran}
                        ton={m.hat === 'Bertaraf' ? 'moloz' : 'toprak'}
                        alt={`${m.hat}: ${m.urun}`}
                      />
                    ))}
                  </div>
                </Yanit>
              }
            >
              <p>
                Tek bir fotoğraftan malzeme oranlarını çıkarır, asbest riskini tahmin eder ve her
                parçayı gideceği hatta yönlendirir.
              </p>
              <p>
                Kesin asbest tespiti laboratuvarda yapılır; yapay zeka neye öncelik verileceğini
                söyler.
              </p>
            </Adim>

            <Adim
              no={3}
              baslik="Moloz üç ürüne dönüşür."
              yan={
                <Gorsel
                  src="/gorsel/urunler.webp"
                  alt="Tarla kenarında istiflenmiş inşaat demiri, tuğla paleti ve plastik borular"
                />
              }
            >
              <p>
                Demir hattından inşaat demiri, tuğla ve agrega hattından parke taşı ile yol
                dolgusu, plastik hattından boru çıkar.
              </p>
              <p>Hepsi belediyenin zaten satın aldığı malzemeler.</p>
            </Adim>

            <Adim
              no={4}
              baslik="Toprak ölçülür."
              yan={
                <>
                  <Gorsel
                    src="/gorsel/toprak.webp"
                    alt="Molozu kalkmış, çatlamış ve kurumuş toprak"
                  />
                  <Yanit arac="Toprak Sağlığı" sekme="toprak">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <Sayi deger="22" birim="/ 100" etiket="toprak sağlık skoru" />
                      <Rozet ton="domates">Ekime uygun değil</Rozet>
                    </div>
                    <Cubuk oran={22} ton="domates" />
                    <ul className="flex flex-wrap gap-2">
                      {TOPRAK_RISKLERI.map((r) => (
                        <li key={r}>
                          <Rozet ton="toprak">{r}</Rozet>
                        </li>
                      ))}
                    </ul>
                    <div className="grid grid-cols-2 gap-4">
                      <Sayi deger="4" birim="ton / dönüm" etiket="önerilen kompost" />
                      <Sayi deger="12" birim="hafta" etiket="ekime hazır olma tahmini" />
                    </div>
                  </Yanit>
                </>
              }
            >
              <p>
                Enkaz gitti ama geride zehirlenmiş, kurumuş bir toprak kaldı. Sahadan gelen pH,
                nem, sıcaklık, organik madde ve asbest ölçümleri sisteme girilir.
              </p>
              <p>
                Yapay zeka toprağa 100 üzerinden skor verir, riskleri sıralar ve ne kadar kompost
                gerektiğini hesaplar.
              </p>
            </Adim>

            <Adim
              no={5}
              baslik="Yemek atığı toplanır."
              yan={
                <>
                  <Gorsel
                    src="/gorsel/yemekhane.webp"
                    alt="Öğle saatinde kalabalık bir üniversite yemekhanesi, masalarda tepsiler"
                  />
                  <ul className="border-t border-aku-ink/20">
                  {ATIK_KAYNAKLARI.map((k) => (
                    <li
                      key={k.yer}
                      className="flex flex-col gap-1 border-b border-aku-ink/20 py-5 md:flex-row md:items-baseline md:gap-8"
                    >
                      <h4 className="font-display text-2xl font-extrabold tracking-tight uppercase md:w-1/2 md:text-3xl">
                        {k.yer}
                      </h4>
                      <p className="text-aku-ink/75 md:w-1/2">{k.metin}</p>
                    </li>
                  ))}
                  </ul>
                </>
              }
            >
              <p>
                Her gün binlerce tabak hazırlanıyor. Mutfakta çıkan sebze ve meyve artığı ile çay
                ve kahve posası çöpe gitmek yerine kaynağında ayrılır ve kilosuyla kaydedilir.
              </p>
              <p>Kurum, atığının ne kadar toprağı iyileştirdiğini kendi kaydından görür.</p>
            </Adim>

            <Adim
              no={6}
              baslik="Atık komposta dönüşür."
              yan={
                <>
                  <Gorsel
                    src="/gorsel/kompost.webp"
                    alt="Kuru toprağın üzerine serilen koyu renkli kompost"
                  />
                  <Yanit
                    arac="Kompost Planlayıcı"
                    sekme="kompost"
                    not="Günde 1.850 kg ayrılmış atık için gerçek model çağrısının sonucu. Karışım, süre ve verimlilik modelden; miktar ve alan sabit dönüşüm oranlarıyla hesaplanır."
                  >
                    <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
                      <Sayi deger="1.850" birim="kg" etiket="günlük yemek atığı" />
                      <Sayi deger="14.245" birim="kg" etiket="aylık kompost" />
                      <Sayi deger="75" birim="gün" etiket="olgunlaşma süresi" />
                      <Sayi deger="4.748" birim="m²" etiket="iyileşecek toprak" />
                    </div>
                    <div className="flex flex-col gap-4">
                      {KOMPOST_KARISIMI.map((k) => (
                        <OranSatiri
                          key={k.ad}
                          ad={k.ad}
                          deger={`%${k.oran}`}
                          oran={k.oran}
                          ton="toprak"
                        />
                      ))}
                      <OranSatiri ad="Verimlilik" deger="80 / 100" oran={80} ton="yesil" />
                    </div>
                  </Yanit>
                </>
              }
            >
              <p>
                Yapay zeka atık kaydına bakar; karışımı, olgunlaşma süresini ve çıkacak kompostla
                kaç metrekare toprağın onarılacağını planlar.
              </p>
            </Adim>

            <Adim
              no={7}
              baslik="Kompost toprağa verilir, fide dikilir."
              yan={
                <Gorsel
                  src="/gorsel/fide.webp"
                  alt="Koyu toprakta sıra sıra büyüyen domates fideleri"
                />
              }
            >
              <p>
                Olgun kompost, molozun kalktığı tarlaya serilir. Toprak koyulaşır, su tutmaya
                başlar; ilk fideler dikilir.
              </p>
            </Adim>

            <Adim
              no={8}
              baslik="Yapay zeka tarlayı izler."
              yan={
                <div className="overflow-x-auto rounded-2xl border border-aku-ink/15 bg-white p-5 md:p-6">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-aku-ink/20 text-sm text-aku-ink/60">
                        <th className="py-2 pr-4 font-normal">Ölçüm</th>
                        <th className="py-2 pr-4 font-normal">Bugün</th>
                        <th className="py-2 font-normal">Ekim için hedef</th>
                      </tr>
                    </thead>
                    <tbody>
                      {OLCUMLER.map((o) => (
                        <tr key={o.ad} className="border-b border-aku-ink/10 last:border-0">
                          <td className="py-3 pr-4 font-medium">{o.ad}</td>
                          <td className="py-3 pr-4 font-mono font-semibold text-aku-tomato tabular-nums">
                            {o.bugun}
                          </td>
                          <td className="py-3 font-mono font-semibold text-aku-green tabular-nums">
                            {o.hedef}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              }
            >
              <p>
                Her yeni ölçüm kayda eklenir. Skor yükseldikçe sistem dozu ve bekleme süresini
                yeniden hesaplar; tarla hedefe ulaştığında ekime açılır.
              </p>
              <p>
                Saha ölçümleri elle girilebilir; dron ve sensör verisi aynı kayda bağlanabilir.
              </p>
            </Adim>
          </ol>

          <div className="relative flex min-h-96 flex-col justify-end gap-3 overflow-hidden rounded-2xl bg-aku-green-dark p-8 text-white md:flex-row md:items-end md:justify-between md:p-12">
            <Image src="/gorsel/domates.webp" alt="" fill unoptimized className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-aku-ink/85 to-aku-ink/10" />
            <p className={`relative ${buyukBaslik}`}>Son durak: tarla.</p>
            <p className="relative max-w-sm text-lg text-white/85">
              Enkazı kalkmış arazi ile komposta kavuşmuş toprak burada buluşur.
            </p>
          </div>
        </div>
      </section>

      {/* ── Neden farklı ── */}
      <section className="bg-aku-ink px-6 py-24 text-white md:px-12 md:py-36">
        <div className="grid gap-10 md:grid-cols-12">
          <h2 className={`md:col-span-7 ${buyukBaslik}`}>İki atık, tek döngü, sıfır çöp.</h2>
          <div className="flex flex-col gap-6 text-lg text-white/75 md:col-span-5 md:text-xl">
            <p>
              Moloz geri dönüşümü de kompost da yeni değil. Yeni olan, birinin açtığı yarayı
              diğeriyle kapatmak ve bunu baştan sona yapay zekayla yönetmek.
            </p>
            <p>
              Başarının tek ölçütü var: tarla yeniden ekilebilir hale geldi mi? Skor bunu her
              ölçümde söyler.
            </p>
            <Link
              href="/panel"
              className="self-start rounded-xl bg-aku-tomato px-6 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90"
            >
              Üç aracı kendin dene
            </Link>
          </div>
        </div>
      </section>

      {/* ── Kapanış ── */}
      <section className="flex flex-col gap-20 bg-aku-green-dark px-6 pt-24 pb-10 text-white md:px-12 md:pt-36">
        <div className="flex flex-col items-start gap-8">
          <h2 className={buyukBaslik}>Molozdan domatese.</h2>
          <p className="max-w-xl text-lg text-white/80 md:text-2xl">
            Atık yoktur; yanlış yere konmuş kaynak vardır.
          </p>
        </div>
        <footer className="flex flex-col gap-2 border-t border-white/20 pt-6 text-white/70 md:flex-row md:items-center md:justify-between">
          <p>Takım AKU, Gençlik 2053 Hackathon</p>
          <p>{EKIP.join(', ')}</p>
        </footer>
      </section>
    </main>
  );
}
