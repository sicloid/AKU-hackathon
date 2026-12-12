import Link from 'next/link';
import { manifestleriOku } from '@/lib/film-manifest';
import AnaFilm from './AnaFilm';

// Sahne numaraları ve kare klasörleri sabittir: '01' … '12' → /film/NN
const KARE_KLASORLERI = Array.from({ length: 12 }, (_, i) => {
  const id = String(i + 1).padStart(2, '0');
  return { id, kareKlasoru: `/film/${id}` };
});

const EKIP = ['Şükrü (ekip lideri)', 'Bilgehan', 'Mert', 'Barış'];

export default function AnaSayfa() {
  const manifestler = manifestleriOku(KARE_KLASORLERI);

  return (
    <div className="bg-aku-ink">
      <AnaFilm manifestler={manifestler} />
      <footer className="border-t border-white/10 bg-aku-ink px-6 py-10 text-white md:px-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs tracking-widest text-white/60 uppercase">
              Takım AKU · Gençlik 2053 Hackathon
            </p>
            <p className="text-lg font-semibold">Atıktan Kaynağa</p>
            <p className="max-w-xl text-sm text-white/70">
              Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak. Bu sitenin filmi, görselleri ve
              kodu yapay zekayla üretildi.
            </p>
          </div>
          <div className="flex flex-col gap-2 md:items-end">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
              {EKIP.map((kisi) => (
                <li key={kisi}>{kisi}</li>
              ))}
            </ul>
            <Link href="/panel" className="text-sm font-medium underline underline-offset-4">
              Yapay zeka paneli
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
