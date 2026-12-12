import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';

const SORUN = [
  {
    baslik: 'Moloz tarlayı kapladı.',
    metin: 'Depremden sonra enkaz, kentin çevresindeki tarım arazilerine döküldü.',
  },
  {
    baslik: 'Asbest toprağa karıştı.',
    metin: 'Molozun içindeki zararlı maddeler toprağa sızdı; arazi ekilemez hale geldi.',
  },
  {
    baslik: 'Üretim durdu.',
    metin: 'Moloz kalksa bile zehirlenen toprak kendi kendine iyileşmiyor.',
  },
];

interface Adim {
  baslik: string;
  metin: string;
  yz?: boolean;
}

const KOLLAR: { ad: string; kaynak: string; adimlar: Adim[] }[] = [
  {
    ad: 'Moloz kolu',
    kaynak: 'Araziyi kaplayan enkaz',
    adimlar: [
      { baslik: 'Enkaz kaldırılır', metin: 'Moloz araziden alınır ve tesise taşınır.' },
      {
        baslik: 'Yapay zeka ayrıştırır',
        metin: 'Fotoğraftan malzeme oranlarını ve asbest riskini çıkarır.',
        yz: true,
      },
      { baslik: 'Hatlara yönlenir', metin: 'Demir, tuğla / agrega ve plastik ayrı hatlara gider.' },
      {
        baslik: 'Belediye ürünü olur',
        metin: 'İnşaat demiri, parke taşı, yol dolgusu, plastik boru.',
      },
    ],
  },
  {
    ad: 'Toprak kolu',
    kaynak: 'Yemekhanede çöpe giden yemek',
    adimlar: [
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
    girdi: 'Moloz fotoğrafı',
    cikti: 'Malzeme oranları, asbest riski, üretim hattı ve çıkacak ürün',
  },
  {
    sekme: 'toprak',
    ad: 'Toprak Sağlığı',
    girdi: 'pH, nem, sıcaklık, organik madde, asbest',
    cikti: '0–100 sağlık skoru, kompost dozu, ekime hazır olma tahmini',
  },
  {
    sekme: 'kompost',
    ad: 'Kompost Planlayıcı',
    girdi: 'Günlük atık miktarı ve türleri',
    cikti: 'Kompost miktarı, karışım önerisi, iyileşecek alan',
  },
];

const FARK = [
  {
    baslik: 'İki atık, tek döngü',
    metin: 'Biri sorunu kaldırır, diğeri hasarı onarır. İkisi aynı tarlada buluşur.',
  },
  {
    baslik: 'Çöp çıkmaz',
    metin: 'Moloz depolama sahasına değil üretim hattına, yemek çöpe değil toprağa gider.',
  },
  {
    baslik: 'Ölçülür',
    metin: 'Tek başarı ölçütü var: arazi yeniden ekilebilir hale geldi mi?',
  },
];

const EKIP = ['Şükrü', 'Bilgehan', 'Mert', 'Barış'];

function Etiket({ no, children }: { no: string; children: string }) {
  return (
    <p className="font-mono text-xs tracking-widest uppercase opacity-60">
      {no} · {children}
    </p>
  );
}

export default function AnaSayfa() {
  return (
    <main>
      {/* ── Açılış ── */}
      <section className="flex min-h-svh flex-col bg-aku-ink text-white">
        <header className="flex items-center justify-between px-6 py-5 md:px-12">
          <p className="font-mono text-xs tracking-widest uppercase">AKU · Atıktan Kaynağa</p>
          <Link
            href="/panel"
            className="flex items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
          >
            Yapay zeka paneli
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </header>

        <div className="flex flex-1 flex-col justify-end gap-10 px-6 pt-16 pb-12 md:px-12 md:pb-16">
          <h1 className="max-w-6xl text-4xl leading-none font-semibold tracking-tight text-balance md:text-7xl lg:text-8xl">
            Bir atık toprağı zehirledi.{' '}
            <span className="text-aku-rubble">Başka bir atık onu iyileştirecek.</span>
          </h1>
          <div className="flex flex-col gap-8 border-t border-white/20 pt-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-lg text-white/80 md:text-xl">
              Deprem molozunu belediyelerin kullanacağı ürünlere, yemekhane atığını zehirlenen
              tarım toprağını onaran komposta dönüştürüyoruz. Her adımda kararı yapay zeka
              destekliyor.
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link
                href="/panel"
                className="flex items-center gap-2 rounded-xl bg-aku-tomato px-6 py-3 font-semibold transition-opacity hover:opacity-90"
              >
                Yapay zekayı dene
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="#dongu"
                className="flex items-center gap-2 font-medium underline-offset-4 hover:underline"
              >
                Döngüyü gör
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Sorun ── */}
      <section className="bg-aku-ink px-6 pb-24 text-white md:px-12 md:pb-32">
        <div className="flex flex-col gap-10 border-t border-white/20 pt-8">
          <Etiket no="01">Sorun</Etiket>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-12">
            {SORUN.map((s, i) => (
              <li key={s.baslik} className="flex flex-col gap-3">
                <span className="font-mono text-sm text-aku-rubble">0{i + 1}</span>
                <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{s.baslik}</h2>
                <p className="text-white/70">{s.metin}</p>
              </li>
            ))}
          </ol>
          <p className="max-w-4xl text-2xl leading-snug font-medium tracking-tight text-balance md:text-4xl">
            Aynı günlerde, birkaç kilometre ötede, üniversite yemekhanelerinde yenmeyen yemek
            çöpe gidiyor. <span className="text-aku-rubble">Toprağın aradığı şey tam olarak bu.</span>
          </p>
        </div>
      </section>

      {/* ── Döngü ── */}
      <section id="dongu" className="scroll-mt-0 bg-aku-sand px-6 py-24 text-aku-ink md:px-12 md:py-32">
        <div className="flex flex-col gap-12">
          <div className="flex flex-col gap-4">
            <Etiket no="02">Döngü</Etiket>
            <h2 className="max-w-4xl text-3xl leading-tight font-semibold tracking-tight text-balance md:text-6xl">
              İki kol aynı tarlada buluşur.
            </h2>
          </div>

          <div className="flex flex-col gap-10">
            {KOLLAR.map((kol) => (
              <div key={kol.ad} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-semibold md:text-2xl">{kol.ad}</h3>
                  <p className="font-mono text-xs tracking-widest text-aku-soil uppercase">
                    Kaynak: {kol.kaynak}
                  </p>
                </div>
                <ol className="grid gap-px overflow-hidden rounded-2xl border border-aku-ink/15 bg-aku-ink/15 md:grid-cols-4">
                  {kol.adimlar.map((adim, i) => (
                    <li key={adim.baslik} className="flex flex-col gap-3 bg-aku-sand p-5 md:p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm text-aku-ink/50">0{i + 1}</span>
                        {adim.yz && (
                          <span className="rounded-xl bg-aku-green px-2 py-0.5 font-mono text-xs tracking-widest text-white uppercase">
                            Yapay zeka
                          </span>
                        )}
                      </div>
                      <h4 className="text-lg leading-snug font-semibold">{adim.baslik}</h4>
                      <p className="text-sm text-aku-ink/70">{adim.metin}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <div className="flex flex-col items-center gap-4">
              <ArrowDown className="h-6 w-6 text-aku-ink/40" />
              <div className="flex w-full flex-col gap-2 rounded-2xl bg-aku-green-dark p-6 text-white md:flex-row md:items-end md:justify-between md:p-10">
                <p className="text-3xl leading-none font-semibold tracking-tight md:text-5xl">
                  Yeniden ekilen tarla
                </p>
                <p className="max-w-md text-white/80">
                  Enkazı kalkmış arazi, komposta kavuşmuş toprak. Molozun olduğu yerde yeniden
                  domates yetişir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Yapay zeka ── */}
      <section className="bg-white px-6 py-24 text-aku-ink md:px-12 md:py-32">
        <div className="flex flex-col gap-12">
          <div className="flex flex-col gap-4">
            <Etiket no="03">Yapay zeka</Etiket>
            <h2 className="max-w-4xl text-3xl leading-tight font-semibold tracking-tight text-balance md:text-6xl">
              Sunum değil, çalışan üç araç.
            </h2>
            <p className="max-w-2xl text-lg text-aku-ink/70">
              Üçü de canlı. Fotoğraf yükle ya da ölçüm gir; yanıtı yapay zeka o anda üretir.
            </p>
          </div>

          <ul className="border-t border-aku-ink/15">
            {ARACLAR.map((arac, i) => (
              <li key={arac.sekme} className="border-b border-aku-ink/15">
                <Link
                  href={`/panel#${arac.sekme}`}
                  className="group grid gap-3 py-6 transition-colors hover:bg-aku-sand md:grid-cols-12 md:items-baseline md:gap-6 md:px-4 md:py-8"
                >
                  <span className="font-mono text-sm text-aku-ink/50 md:col-span-1">0{i + 1}</span>
                  <h3 className="text-2xl font-semibold tracking-tight md:col-span-3 md:text-3xl">
                    {arac.ad}
                  </h3>
                  <p className="text-aku-ink/70 md:col-span-3">
                    <span className="font-mono text-xs tracking-widest text-aku-soil uppercase">
                      Girdi
                    </span>
                    <br />
                    {arac.girdi}
                  </p>
                  <p className="text-aku-ink/70 md:col-span-4">
                    <span className="font-mono text-xs tracking-widest text-aku-green uppercase">
                      Yapay zekanın çıktısı
                    </span>
                    <br />
                    {arac.cikti}
                  </p>
                  <span className="flex items-center gap-2 font-medium text-aku-tomato md:col-span-1 md:justify-end">
                    Dene
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Neden farklı ── */}
      <section className="bg-aku-sand px-6 py-24 text-aku-ink md:px-12 md:py-32">
        <div className="flex flex-col gap-12">
          <Etiket no="04">Neden farklı</Etiket>
          <ul className="grid gap-10 md:grid-cols-3 md:gap-12">
            {FARK.map((f) => (
              <li key={f.baslik} className="flex flex-col gap-3 border-t border-aku-ink pt-5">
                <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">{f.baslik}</h3>
                <p className="text-aku-ink/70">{f.metin}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Kapanış ── */}
      <section className="flex flex-col gap-16 bg-aku-green-dark px-6 pt-24 pb-10 text-white md:px-12 md:pt-32">
        <div className="flex flex-col items-start gap-8">
          <h2 className="text-5xl leading-none font-semibold tracking-tight md:text-8xl">
            Molozdan domatese.
          </h2>
          <p className="max-w-xl text-lg text-white/80 md:text-xl">
            Atık yoktur; yanlış yere konmuş kaynak vardır.
          </p>
          <Link
            href="/panel"
            className="flex items-center gap-2 rounded-xl bg-aku-tomato px-6 py-3 font-semibold transition-opacity hover:opacity-90"
          >
            Yapay zekayı dene
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
        <footer className="flex flex-col gap-3 border-t border-white/20 pt-6 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-xs tracking-widest uppercase">
            Takım AKU · Gençlik 2053 Hackathon
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {EKIP.map((kisi) => (
              <li key={kisi}>{kisi}</li>
            ))}
          </ul>
        </footer>
      </section>
    </main>
  );
}
