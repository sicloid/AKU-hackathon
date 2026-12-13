import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Donusum } from '@/components/Donusum';
import { Logo } from '@/components/Logo';
import { Cubuk, OranSatiri, Rozet } from '@/components/ui';
import { manifestOku } from '@/lib/film-manifest';

// Açılış filmindeki anlar (film oranı 0–1; 150 karelik sette kare numarası = oran × 149).
// Klip gerçek bir saha değil: düz bir tarlada yer seviyesinden çekim, sonu olgun domates tarlası.
// 0,10: moloz kalkmaya başlar (~15. kare) · 0,24: koyu kompost serilir (~36. kare)
// · 0,45: fideler büyür (~67. kare). Klip değişirse kareleri inceleyip yeniden ayarla.
const ESIKLER = [0.1, 0.24, 0.45];
const ASAMALAR = [
  'Bugün: tarla molozun altında.',
  'Moloz kalkar, ürüne dönüşür.',
  'Mutfak artığı kompost olur, toprağa verilir.',
  'Tarla geri döner.',
];

const EKIP = ['Şükrü', 'Bilgehan', 'Mert', 'Barış'];

// Yazı ölçeği: açılış başlığı, bölüm başlığı, adım başlığı. Başka büyük harfli boyut yok.
const acilisBasligi =
  'font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase max-md:[@media(max-height:700px)]:text-[2.6rem] md:text-7xl lg:text-8xl';
const bolumBasligi =
  'font-display text-5xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-7xl';
const adimBasligi =
  'font-display text-3xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-4xl';
const anaEylem =
  'self-start rounded-xl bg-aku-tomato px-6 py-3 font-semibold text-white hover:bg-aku-tomato/90';
const sessizBaglanti = 'self-start font-semibold underline underline-offset-4';

// Döngüye kim ne verir, ne alır; her biri kendi aracına gider.
const TARAFLAR = [
  {
    kim: 'Belediye',
    verir: 'Tarlayı kaplayan molozu verir.',
    alir: 'İnşaat demiri, parke taşı, yol dolgusu ve plastik boru alır.',
    arac: '/panel#moloz',
    eylem: 'Molozunu analiz et',
  },
  {
    kim: 'Üniversiteler, yurtlar ve okullar',
    verir: 'Mutfakta ayrılan sebze-meyve artığını ve çay-kahve posasını verir.',
    alir: 'Atığının hangi tarlayı ne kadar iyileştirdiğini görür.',
    arac: '/panel#kompost',
    eylem: 'Atığının kompost planını çıkar',
  },
  {
    kim: 'Çiftçi',
    verir: 'Ekemediği tarlasını ölçtürür.',
    alir: 'Enkazı kalkmış, toprağı iyileşmiş, ekime hazır arazi alır.',
    arac: '/panel#toprak',
    eylem: 'Toprağını ölç',
  },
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
// Ekim için hedef değerler. İlk ölçümün değerleri 4. adımın metninde, skoru yanıtta durur.
const HEDEFLER = [
  { ad: 'Asbest', hedef: '%0,10 altı', not: 'uzman temizliği sonrası' },
  { ad: 'pH', hedef: '6,0 – 7,0' },
  { ad: 'Organik madde', hedef: '%3 ve üzeri' },
  { ad: 'Nem', hedef: '%20 – 40' },
  { ad: 'Sağlık skoru', hedef: '70 ve üzeri' },
];

function Gorsel({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl">
      <Image src={src} alt={alt} fill unoptimized className="object-cover" />
    </div>
  );
}

/**
 * Yapay zekanın örnek veriye verdiği, kaydedilmiş gerçek yanıt.
 * Kutu değil: üstte çizgi, altta kaynak notu. Canlı bir araç gibi görünmesin diye zemin ve çerçeve yok.
 */
function Yanit({
  arac,
  sekme,
  dene,
  not = 'Paneldeki örnek veriyle yapılmış bir model çağrısından kaydedildi. Model her çağrıda biraz farklı sayılar verir.',
  children,
}: {
  arac: string;
  sekme: string;
  dene: string;
  not?: string;
  children: ReactNode;
}) {
  return (
    <figure className="flex flex-col gap-5 border-t-2 border-aku-ink pt-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-semibold text-aku-green-dark">{arac} kayıtlı yanıtı</span>
        <Link href={`/panel#${sekme}`} className="text-sm font-semibold underline underline-offset-4">
          {dene}
        </Link>
      </figcaption>
      {children}
      <p className="text-sm text-aku-ink/70">{not}</p>
    </figure>
  );
}

function Sayi({ deger, birim, etiket }: { deger: string; birim: string; etiket: string }) {
  return (
    <div>
      <p className="font-mono text-2xl font-semibold tabular-nums md:text-3xl">
        {deger}
        {birim && <span className="ml-1 text-sm font-normal text-aku-ink/70">{birim}</span>}
      </p>
      <p className="text-sm text-aku-ink/70">{etiket}</p>
    </div>
  );
}

/** Hikâyenin bir adımı: numaralı başlık ve metin; yanında görsel, kayıtlı yanıt ya da hedefler. */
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
    <li className="grid gap-6 border-t border-aku-ink/20 py-12 md:py-16 lg:grid-cols-12 lg:gap-x-10">
      <div className="flex flex-col gap-4 lg:col-span-5">
        <h3 className={adimBasligi}>
          {no}. {baslik}
        </h3>
        <div className="flex max-w-2xl flex-col gap-4 text-lg lg:max-w-md text-pretty text-aku-ink/80">
          {children}
        </div>
      </div>
      <div className="flex flex-col gap-6 lg:col-span-7">{yan}</div>
    </li>
  );
}

export default function AnaSayfa() {
  return (
    <>
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-6 py-5 text-white md:px-12">
        <Logo tamAd />
        <Link href="/panel" className="shrink-0 font-medium underline underline-offset-4">
          <span className="sm:hidden">Panel</span>
          <span className="hidden sm:inline">Tarla paneli</span>
        </Link>
      </header>

      <main>
        <Donusum manifest={manifestOku()} asamalar={ASAMALAR} esikler={ESIKLER}>
          <div className="flex max-w-6xl flex-col gap-4 md:gap-6">
            <h1 className={acilisBasligi}>
              Bir atık toprağı zehirledi. Başka bir atık onu iyileştirecek.
            </h1>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
              <p className="max-w-2xl text-base text-pretty text-white/90 md:text-xl">
                6 Şubat depremlerinin molozu Hatay&apos;da tarlaların yanına döküldü. Molozu
                belediyenin kullanacağı ürüne, kampüs mutfaklarının artığını o tarlanın kompostuna
                çeviriyoruz. Molozun nereye gideceğini ve toprağın ne kadar kompost istediğini yapay
                zeka belirliyor.
              </p>
              <Link href="/panel" className={`${anaEylem} shrink-0 md:self-auto`}>
                Örnek tarlayla paneli aç
              </Link>
            </div>
          </div>
        </Donusum>

        {/* ── Sorun: kanıt ve taraflar ── */}
        <section className="bg-aku-ink px-6 pt-24 pb-24 text-white md:px-12 md:pt-32 md:pb-32">
          <div className="flex max-w-4xl flex-col gap-6">
            <h2 className={bolumBasligi}>Moloz kalksa da toprak iyileşmiyor.</h2>
            <p className="max-w-2xl text-lg text-pretty text-white/85 md:text-xl">
              Enkazın içindeki asbest ve benzeri maddeler toprağa karıştı; tarlalar üretimden
              çıktı. Aynı şehirde üniversite ve okul mutfaklarında her gün sebze-meyve artığı ve
              çay-kahve posası çöpe gidiyor. Yorgun toprağın ihtiyacı olan organik madde bu artıkta
              var.
            </p>
          </div>

          <figure className="mt-12 flex flex-col gap-3 md:mt-16">
            <div className="relative aspect-video overflow-hidden rounded-2xl md:aspect-21/9">
              <Image
                src="/gorsel/gercek-moloz.webp"
                alt="Havadan görünüm: zeytinliklerin ve tarlaların yanına dökülmüş geniş bir moloz sahası"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <figcaption className="text-white/75">
              Hatay&apos;da tarlaların yanına dökülmüş moloz. Gerçek dron görüntüsü.
            </figcaption>
          </figure>

          <div className="mt-24 flex flex-col gap-8 md:mt-32">
            <h3 className={adimBasligi}>Kim ne verir, ne alır.</h3>
            <ul className="border-t border-white/20">
              {TARAFLAR.map((t) => (
                <li
                  key={t.kim}
                  className="grid gap-x-10 gap-y-3 border-b border-white/20 py-6 md:py-8 lg:grid-cols-12 lg:items-baseline"
                >
                  <h4 className="text-xl font-semibold text-balance lg:col-span-4">{t.kim}</h4>
                  <p className="max-w-xl text-lg text-pretty text-white/85 lg:col-span-5">
                    {t.verir} {t.alir}
                  </p>
                  <Link href={t.arac} className={`${sessizBaglanti} lg:col-span-3 lg:justify-self-end`}>
                    {t.eylem}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Hikâye: sekiz adım ── */}
        <section className="bg-aku-sand px-6 pt-24 text-aku-ink md:px-12 md:pt-32">
          <div className="flex max-w-3xl flex-col gap-6">
            <h2 className={bolumBasligi}>Molozdan domatese sekiz adım.</h2>
            <p className="max-w-2xl text-lg text-pretty text-aku-ink/80 md:text-xl">
              İki hat ayrı başlar, aynı tarlada biter. Yapay zeka dört yerde karar verir: moloz
              fotoğrafından malzeme oranlarını çıkarır, toprağa skor verir, kompost karışımını
              planlar ve her yeni ölçümde skoru günceller.
            </p>
          </div>

          <ol className="mt-12 md:mt-16">
            <Adim
              no={1}
              baslik="Enkaz tarladan kalkar."
              yan={
                <Gorsel src="/gorsel/moloz.webp" alt="Beton parçaları ve tuğlalarla kaplı bir tarla" />
              }
            >
              <p>
                Kepçeler molozu araziden alır, kamyonlar ayrıştırma tesisine taşır. Tarla ilk kez
                yeniden görünür.
              </p>
            </Adim>

            <Adim
              no={2}
              baslik="Yapay zeka molozu tanır."
              yan={
                <Yanit arac="Moloz analizinin" sekme="moloz" dene="Panelde kendi fotoğrafınla dene">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <Sayi deger="%88" birim="" etiket="geri kazanılabilir" />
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
                Demir hurda olarak çelik fabrikasına gider, inşaat demiri olarak döner. Tuğla ve
                agrega hattından parke taşı ile yol dolgusu, plastik hattından boru çıkar. Hepsini
                belediye altyapıda kullanır.
              </p>
            </Adim>

            <Adim
              no={4}
              baslik="Toprak ölçülür."
              yan={
                <>
                  <Gorsel src="/gorsel/toprak.webp" alt="Molozu kalkmış, çatlamış ve kurumuş toprak" />
                  <Yanit arac="Toprak ölçümünün" sekme="toprak" dene="Panelde kendi ölçümünle dene">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <Sayi deger="22" birim="/ 100" etiket="toprak sağlık skoru" />
                      <Rozet ton="toprak">Ekime uygun değil</Rozet>
                    </div>
                    <Cubuk oran={22} ton="toprak" />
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
                Molozu kalkan tarlada pH, nem, sıcaklık, organik madde ve asbest ölçülür. Paneldeki
                örnek tarlada pH 8,4, nem %12, organik madde %0,9, asbest %0,80 çıktı.
              </p>
              <p>
                Yapay zeka toprağa 100 üzerinden skor verir, riskleri sıralar ve ne kadar kompost
                gerektiğini hesaplar. Asbestli üst toprağı uzman ekip kaldırır; kompost geride kalan
                toprağa organik maddeyi, nemi ve doğru pH&apos;ı geri verir.
              </p>
            </Adim>

            <Adim
              no={5}
              baslik="Mutfak artığı toplanır."
              yan={
                <Gorsel
                  src="/gorsel/yemekhane.webp"
                  alt="Öğle saatinde kalabalık bir üniversite yemekhanesi, masalarda tepsiler"
                />
              }
            >
              <p>
                Üniversite yemekhanelerinde mutfakta ayrılan sebze-meyve artığı ayrı kovaya gider,
                yurtlarda çay-kahve posası her gün ayrı toplanır, okullarda artık kaynağında ayrılıp
                günlük tartılır. Her kurum atığını kilosuyla kaydeder ve ne kadar toprağı
                iyileştirdiğini bu kayıttan görür.
              </p>
              <p>
                Pişmiş yemek ve tabak artığı ayrı tesise gider; kompost hattına yalnızca temiz
                organik artık girer.
              </p>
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
                    arac="Kompost planının"
                    sekme="kompost"
                    dene="Panelde kendi atık miktarınla dene"
                    not="Günde 1.850 kg mutfak artığı için yapılmış bir model çağrısından kaydedildi. Karışım, süre ve verimlilik modelden gelir; miktar ve alan sabit dönüşüm oranlarıyla hesaplanır."
                  >
                    <div className="grid grid-cols-2 gap-x-4 gap-y-5 xl:grid-cols-4">
                      <Sayi deger="1.850" birim="kg" etiket="günlük mutfak artığı" />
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
                Yapay zeka mutfak artığı kaydına bakar; karışımı, olgunlaşma süresini ve çıkacak
                kompostla kaç metrekare toprağın onarılacağını planlar.
              </p>
            </Adim>

            <Adim
              no={7}
              baslik="Kompost toprağa verilir, fide dikilir."
              yan={
                <Gorsel src="/gorsel/fide.webp" alt="Koyu toprakta sıra sıra büyüyen domates fideleri" />
              }
            >
              <p>
                Olgun kompost, molozun kalktığı tarlaya serilir. Toprak koyulaşır, su tutmaya
                başlar; ilk fideler dikilir.
              </p>
            </Adim>

            <Adim
              no={8}
              baslik="Toprak yeniden ölçülür."
              yan={
                <figure className="flex flex-col gap-3">
                  <figcaption className="font-semibold">Ekim için hedef değerler</figcaption>
                  <dl className="divide-y divide-aku-ink/15 border-y border-aku-ink/15">
                    {HEDEFLER.map((h) => (
                      <div key={h.ad} className="flex items-baseline justify-between gap-4 py-3">
                        <dt>{h.ad}</dt>
                        <dd className="text-right font-semibold tabular-nums">
                          {h.hedef}
                          {'not' in h && (
                            <span className="block text-sm font-normal text-aku-ink/70">
                              {h.not}
                            </span>
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </figure>
              }
            >
              <p>
                Her yeni ölçüm kayda eklenir. Skor yükseldikçe sistem dozu ve bekleme süresini
                yeniden hesaplar; tarla hedefe ulaştığında ekime açılır.
              </p>
              <p>Ölçümler bugün elle giriliyor; dron ve sensör verisi aynı kayda bağlanabilir.</p>
            </Adim>
          </ol>

          {/* ── Fark: tek cümlelik duruş, adımlardan sonra nefes ── */}
          <div className="flex max-w-4xl flex-col gap-8 border-t border-aku-ink/20 pt-24 pb-32 md:pt-32 md:pb-48">
            <h2 className={bolumBasligi}>İki atık, tek tarla.</h2>
            <p className="max-w-3xl text-2xl leading-snug text-pretty md:text-3xl">
              Moloz geri dönüşümü de kompost da yeni değil. Yeni olan, ikisini aynı tarlada
              buluşturmak: moloz kalkınca açılan toprağı mutfak artığından yapılan kompost onarır.
              Tarlanın yeniden ekilebilir olup olmadığını her ölçümdeki skor söyler.
            </p>
          </div>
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
          <div className="relative flex flex-col items-start gap-6">
            <h2 className="font-display text-6xl leading-none font-extrabold tracking-tight text-balance uppercase md:text-8xl">
              Molozdan domatese.
            </h2>
            <p className="max-w-2xl text-lg text-pretty text-white/90 md:text-2xl">
              Molozun kalktığı tarlada domates yetiştiğinde iş biter.
            </p>
            <Link href="/panel" className={anaEylem}>
              Örnek tarlayla paneli aç
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-aku-green-dark px-6 py-8 text-white/80 md:px-12">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <p>Takım AKU, Gençlik 2053 Hackathon</p>
            <p>{EKIP.join(', ')}</p>
          </div>
          <p className="text-sm">
            Dron fotoğrafı gerçek; açılış filmi ve diğer görseller Gemini ile üretildi. Kod Claude
            Code ile yazıldı.
          </p>
        </div>
      </footer>
    </>
  );
}
