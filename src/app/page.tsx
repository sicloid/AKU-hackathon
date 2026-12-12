// Ana sayfa — sahibi: Bilgehan. Hikâye: moloz %70, diğer iki modül "aynı motor" kanıtı.
import Link from "next/link";

const KARTLAR = [
  { href: "/moloz", ad: "Moloz", metin: "Yıkıntı fotoğrafından malzeme, tonaj ve asbest riski; kırıcı ve hurda tesislerine plan." },
  { href: "/ithal", ad: "İthal atık", metin: "Beyan ile içerik uyuşmuyor mu? Kirli balyayı denetime işaretle, temiz kısmı tesise eşleştir." },
  { href: "/kampus", ad: "Kampüs atığı", metin: "Yemekhane tepsisinden israf oranı ve plastik; yemek artığı komposta, ambalaj geri dönüşüme." },
];

export default function Ana() {
  return (
    <div className="grid gap-8 py-6">
      <section className="grid gap-3">
        <h1 className="text-4xl font-bold leading-tight">Atık değil, yanlış yerde duran kaynak.</h1>
        <p className="max-w-2xl text-lg opacity-80">Fotoğraftan atığın cinsini, miktarını ve tehlikesini tahmin eder; geri kazanılabilir kısmı en yakın uygun alıcıya yönlendirir. Son kararı her zaman yetkili insan verir.</p>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {KARTLAR.map((k) => (
          <Link key={k.href} href={k.href} className="rounded-lg border p-4 hover:bg-black/5">
            <h2 className="text-xl font-bold">{k.ad}</h2>
            <p className="mt-2 text-sm opacity-80">{k.metin}</p>
          </Link>
        ))}
      </section>
      <p className="text-sm opacity-60">Tesisler, fiyatlar ve CO₂ katsayıları sentetik demo verisidir.</p>
    </div>
  );
}
