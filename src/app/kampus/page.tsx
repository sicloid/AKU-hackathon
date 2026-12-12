// Sahibi: Bilgehan. Modüle özel ekran gerekirse buraya eklenir; ortak akış ModulEkrani'nda.
import ModulEkrani from "@/components/ModulEkrani";

export default function Sayfa() {
  return (
    <div className="grid gap-4 py-6">
      <h1 className="text-3xl font-bold">Kampüs atığı</h1>
      <ModulEkrani modul="kampus" ornekMetin="Tepsi fotoğrafı yükleyin veya tarif edin. Örn: Yurt yemekhanesi, günlük 800 porsiyon, tepsilerde pilav artığı ve pet şişeler" />
    </div>
  );
}
