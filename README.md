# Atıktan Kaynağa

**Atık değil, yanlış yerde duran kaynak.**

Gençlik 2053 Hackathon (Karabük Üniversitesi YZ Kulübü) projesi. Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*.

## Sorun

6 Şubat 2023 depremleri 100 milyon tonu aşkın moloz bıraktı. Çoğu ayrıştırılmadan döküm sahalarına gitti. Hatay'daki moloz döküm sahalarından alınan 7 örneğin 5'inde asbest bulundu; demir, bakır ve yol dolgusu olabilecek beton çöpe karıştı. Kentsel dönüşüm yıkımlarında aynı sorun her gün yaşanıyor.

Yıkım sahasındaki sorumlunun sorusu basit: **Bu yığının içinde ne var, nereye gitmeli, nerede durmalıyım?** Bugün bunu hızlıca söyleyen bir araç yok.

## Ne yapıyor?

Saha sorumlusu bir fotoğraf çeker, il ve bina yaşını seçer. 30 saniyede **Yıkım Fişi** çıkar:

- Asbest riski varsa önce kırmızı uyarı: "Dökme, uzman çağır."
- Ayrıştırma talimatı: hangi malzeme hangi yığına.
- Her kamyonun gideceği tesis, mesafe ve ton.
- Kurtarılan değer (TL) ve önlenen CO₂.

Aynı Atık Pasaportu ve aynı motor, gümrükteki ithal atık balyasında ve kampüs yemekhanesinin fazlasında da çalışır.

## Nasıl karar veriyor?

1. Kullanıcı fotoğraf yükler veya kısa bir açıklama yazar.
2. **YZ** atığı tanır: malzemeler, kilogram aralığı, tehlike riski (asbest, kirli balya, gıda güvenliği).
3. **Yetkili insan** uygunluğu onaylar. YZ hiçbir zaman "güvenli" kararı vermez.
4. **Motor** onaylı atığı, kabul ettiği malzemeye ve kapasitesine göre en yakın tesislere dağıtır.
5. Ekranda transfer planı, plan dışında kalanların nedeni, değer (TL) ve önlenen CO₂ görünür. Plan, "ilk bulduğuna gönder" yöntemiyle karşılaştırılır.

| Modül | Girdi | Çıktı |
|---|---|---|
| Moloz (ana hikâye) | Yıkıntı fotoğrafı, il, bina yaşı | Malzeme dağılımı, tonaj, asbest uyarısı, kırıcı ve hurda tesislerine plan |
| İthal atık | Balya fotoğrafı ve beyan | Beyan-içerik uyuşmazlığı, denetim işareti, temiz kısmın tesise eşleşmesi |
| Gıda ve organik | Yemekhane fazlası açıklaması | Yardım kuruluşuna ve kompost/biyogaza dağıtım |

## Nasıl çalışıyor?

```
fotoğraf / metin ─▶ /api/analyze (YZ) ─▶ Atık Pasaportu ─▶ insan onayı ─▶ /api/plan (motor) ─▶ plan + etki
```

- `src/lib/types.ts`: herkesin uyduğu ortak sözleşme.
- `src/lib/ai/`: istemler ve YZ çağrısı. Anahtar yoksa örnek veri döner.
- `src/lib/engine/`: uygunluk kapısı, dağıtım, etki hesabı. YZ yok, test edilebilir saf kod.
- `src/data/`: sentetik demo tesisleri, örnek katsayılar, örnek pasaportlar.
- `src/app/`: sayfalar ve API rotaları.

Tesisler, fiyatlar ve CO₂ katsayıları **sentetik demo verisidir**. Mesafeler kuş uçuşudur.

## Çalıştırma

```bash
npm install
# ekipten aldığınız .env.local dosyasını proje köküne koyun (yoksa örnek veriyle çalışır)
npm run dev                  # http://localhost:3000
npm test                     # motor testleri
```

## Ekip

| Kişi | Rol |
|---|---|
| Kaptan | Proje yöneticisi: motor, Yıkım Fişi, veritabanı, yayın, sunum ve video |
| Mert | Fikir sahibi: YZ çekirdeği, moloz ekranı, şehir haritası, doğruluk ölçümü |
| Barış | İçerik ve veri: kaynaklar, mevzuat, ithal ve gıda istemleri, ana sayfa |
| Bilgehan | Tema ve kalite: ortak tema, tema kontrolü, etiketli test seti, telefon testi |

Görevler: [GOREVLER.md](GOREVLER.md) · Ekip kuralları ve Claude talimatı: [CLAUDE.md](CLAUDE.md)

