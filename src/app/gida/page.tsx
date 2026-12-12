// Sahibi: Arayüz rolü. Modüle özel ekran gerekirse buraya eklenir; ortak akış ModulEkrani'nda.
import ModulEkrani from "@/components/ModulEkrani";

export default function Sayfa() {
  return (
    <div className="grid gap-4 py-6">
      <h1 className="text-3xl font-bold">Gıda ve organik</h1>
      <ModulEkrani modul="gida" ornekMetin="Fazla yemeği veya organik atığı tarif edin. Örn: Yemekhanede 120 porsiyon pilav ve sebze yemeği kaldı, ayrıca 80 kg sebze kabuğu var" />
    </div>
  );
}
