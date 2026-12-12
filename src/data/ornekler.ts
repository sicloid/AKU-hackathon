// Örnek pasaportlar: YZ anahtarı yokken /api/analyze bunları döndürür, arayüz bunlarla geliştirilir.
// SENTETİK. Sahibi: Barış.
import type { AtikPasaportu, Modul } from "../lib/types";

export const ORNEKLER: Record<Modul, AtikPasaportu> = {
  moloz: {
    id: "ornek-moloz",
    modul: "moloz",
    baslik: "Hatay, 1980 öncesi bina yıkıntısı",
    ham_aciklama: "fotoğraf (örnek)",
    konum: { il: "Hatay", lat: 36.20, lng: 36.16 },
    kalemler: [
      { malzeme: "beton", oran: 50, kg_min: 17000, kg_max: 30000, oneri: "Kırılıp yol alt temeli agregası" },
      { malzeme: "tugla", oran: 25, kg_min: 8500, kg_max: 15000 },
      { malzeme: "insaat_demiri", oran: 7, kg_min: 2400, kg_max: 4200, oneri: "Hurda çeliğe" },
      { malzeme: "ahsap", oran: 5, kg_min: 1700, kg_max: 3000 },
      { malzeme: "kablo_bakir", oran: 1, kg_min: 300, kg_max: 600 },
      { malzeme: "karisik_diger", oran: 12, kg_min: 4000, kg_max: 7000 },
    ],
    tehlikeler: [{ tur: "asbest", seviye: "orta", gerekce: "1980 öncesi bina; eternit benzeri dalgalı gri levha parçaları görünüyor." }],
    uygunluk: "inceleme",
    guven: "orta",
    veri_kaynagi: "sentetik",
    yz_notlari: ["Tonaj fotoğraftan tahmindir, ölçü girilirse daralır."],
  },
  ithal: {
    id: "ornek-ithal",
    modul: "ithal",
    baslik: "Beyan: temiz PET balya, 30 ton",
    ham_aciklama: "Almanya menşeli 30 ton PET şişe balyası",
    konum: { il: "Adana", lat: 36.98, lng: 35.30 },
    mense_ulke: "Almanya",
    kalemler: [
      { malzeme: "pet", oran: 70, kg_min: 19000, kg_max: 23000 },
      { malzeme: "karisik_plastik", oran: 30, kg_min: 7000, kg_max: 11000 },
    ],
    tehlikeler: [{ tur: "kirli_balya", seviye: "yuksek", gerekce: "Beyan 'temiz PET' ama görüntüde yaklaşık %30 karışık plastik ve film var." }],
    uygunluk: "inceleme",
    guven: "orta",
    veri_kaynagi: "sentetik",
    yz_notlari: ["Beyan ile görüntü uyuşmuyor: denetime işaretlenmeli."],
  },
  kampus: {
    id: "ornek-kampus",
    modul: "kampus",
    baslik: "KYK yurdu yemekhanesi, öğle tepsileri",
    ham_aciklama: "Tepsi fotoğrafı (örnek), günlük 800 porsiyon",
    konum: { il: "Karabük", lat: 41.21, lng: 32.66 },
    kalemler: [
      { malzeme: "organik_atik", oran: 80, kg_min: 70, kg_max: 110, oneri: "Kompost veya biyogaz" },
      { malzeme: "pet", oran: 12, kg_min: 8, kg_max: 14, oneri: "Su şişeleri ayrı toplanmalı" },
      { malzeme: "karton_kagit", oran: 8, kg_min: 5, kg_max: 9 },
    ],
    tehlikeler: [],
    uygunluk: "inceleme",
    guven: "orta",
    veri_kaynagi: "sentetik",
    yz_notlari: ["Tabakta kalan oran yaklaşık %15; ertesi gün pilav üretimi %10 azaltılabilir.", "Porsiyon başı 120 g artık varsayıldı."],
  },
};
