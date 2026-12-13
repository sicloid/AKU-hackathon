import {
  bertarafTon,
  beklenenSaglik,
  gerekliToplamaGunu,
  gunlukKompostTon,
  ilkKompostDozu,
  kompostIhtiyaciTon,
  kompostKatmanCm,
  urunTonlari,
  uruneGidenTon,
  yilYuvarla,
  type Tarla,
} from '@/app/panel/hesap';
import { KOMPOST_ORNEGI, KOMPOST_VARSAYIMLARI, type KompostSonuc } from '@/lib/schemas';

/**
 * Kayıtlı örnek döngü: panel bununla dolu açılır, ana sayfa sayılarını buradan alır.
 * Model çağrılmaz; yanıtlar şemalara uyan sabit değerlerdir. Ton, gün ve cm panelin hesaplarından türer.
 */

const DOZ_TON_DONUM = 500;

// Kompost route'unun hesabıyla aynı: aylık atık × dönüşüm oranı aralığının ortası.
const aylikAtikKg = KOMPOST_ORNEGI.gunlukKg * KOMPOST_ORNEGI.toplamaGunu;
const enAzKg = (aylikAtikKg * KOMPOST_VARSAYIMLARI.donusumOrani[0]) / 100;
const enCokKg = (aylikAtikKg * KOMPOST_VARSAYIMLARI.donusumOrani[1]) / 100;
const ortaKg = (enAzKg + enCokKg) / 2;

const KOMPOST: KompostSonuc = {
  sureGun: 75,
  karisim: [
    { bilesen: 'Sebze ve meyve artığı', oran: 50 },
    { bilesen: 'Kuru yaprak', oran: 35 },
    { bilesen: 'Çay ve kahve posası', oran: 15 },
  ],
  verimlilikSkoru: 80,
  oneriler: ['Yemekhane artığını kaynağında ayrı topla.'],
  kaynak: 'kayitli',
  girdi: { ...KOMPOST_ORNEGI, dozTonDonum: DOZ_TON_DONUM },
  aylikKompostKg: ortaKg,
  alanDonumAylik: ortaKg / 1000 / DOZ_TON_DONUM,
  aylikKompostAraligiKg: [enAzKg, enCokKg],
  alanAraligiDonumAylik: [enAzKg / 1000 / DOZ_TON_DONUM, enCokKg / 1000 / DOZ_TON_DONUM],
};

export const ORNEK_TARLA: Tarla = {
  ad: 'Örnek tarla',
  alanDonum: 5,
  molozTon: 400,
  moloz: {
    ozet: 'Fotoğrafta ağırlıklı beton ve tuğla molozu var.',
    malzemeler: [
      { ad: 'beton', oran: 58, hat: 'tugla-agrega', urun: 'Yol dolgusu' },
      { ad: 'tugla', oran: 17, hat: 'tugla-agrega', urun: 'Parke taşı' },
      { ad: 'diger', oran: 13, hat: 'bertaraf', urun: 'Bertaraf' },
      { ad: 'demir', oran: 5, hat: 'demir', urun: 'Hurda demir' },
      { ad: 'ahsap', oran: 4, hat: 'bertaraf', urun: 'Bertaraf' },
      { ad: 'plastik', oran: 3, hat: 'plastik', urun: 'Plastik boru' },
    ],
    asbestRiski: { seviye: 'orta', gerekce: 'Eski yapı malzemesi görülüyor.' },
    geriKazanimOrani: 83,
    tahminiTon: 400,
  },
  // En yeni ölçüm başta.
  olcumler: [
    {
      no: 2,
      saat: '10:30',
      asama: 'kompost-sonrasi',
      girdi: { ph: 6.7, nem: 30, sicaklik: 23, organikMadde: 3.8, asbest: 0.06 },
      sonuc: {
        saglikSkoru: 94,
        durum: 'Tarıma elverişli',
        riskler: [],
        adimlar: ['Fideleri dik.'],
        kompostDozu: { tonDonum: 275, not: 'Bakım dozu.' },
        ekimeHazir: { hafta: 0, not: 'Tarıma elverişli.' },
      },
    },
    {
      no: 1,
      saat: '10:00',
      asama: 'moloz-sonrasi',
      girdi: { ph: 8.4, nem: 12, sicaklik: 31, organikMadde: 0.9, asbest: 0.8 },
      sonuc: {
        saglikSkoru: 20,
        durum: 'Tarıma elverişli değil',
        riskler: [],
        adimlar: ['Kompost ser.'],
        kompostDozu: { tonDonum: DOZ_TON_DONUM, not: 'Organik madde çok düşük.' },
        ekimeHazir: { hafta: 130, not: 'Toprağın toparlanması zaman alır.' },
      },
    },
  ],
  kompost: KOMPOST,
  otomatik: false,
  durum: { moloz: 'bos', toprak: 'bos', kompost: 'bos' },
};

const t = ORNEK_TARLA;
const beklenen = beklenenSaglik(t);

/** Ana sayfanın kullandığı sayılar; hepsi panelin hesaplarından gelir. */
export const ORNEK_OZET = {
  alanDonum: t.alanDonum,
  molozTon: t.molozTon,
  geriKazanim: t.moloz?.geriKazanimOrani ?? 0,
  urunTon: uruneGidenTon(t) ?? 0,
  bertarafTon: bertarafTon(t) ?? 0,
  skorIlk: beklenen?.once ?? 0,
  skorSon: beklenen?.sonra ?? 0,
  dozTonDonum: ilkKompostDozu(t) ?? 0,
  kompostTon: kompostIhtiyaciTon(t) ?? 0,
  yemekhane: KOMPOST_VARSAYIMLARI.ornekYemekhane,
  gunlukArtikKg: KOMPOST_ORNEGI.gunlukKg,
  toplamaGunu: gerekliToplamaGunu(t) ?? 0,
  gunlukKompostTon: gunlukKompostTon(t) ?? 0,
  olgunlasmaGun: KOMPOST.sureGun,
  katmanCm: kompostKatmanCm(t) ?? 0,
  /** Ekime kalan süre, yıl (yarım yıla yuvarlanmış). */
  yil: beklenen ? yilYuvarla(beklenen.hafta) : 0,
  malzemeler: (urunTonlari(t) ?? []).map((s, i) => ({
    ad: t.moloz?.malzemeler[i].ad ?? '',
    oran: t.moloz?.malzemeler[i].oran ?? 0,
    ton: s.ton,
  })),
};
