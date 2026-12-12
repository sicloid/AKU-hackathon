# Atıktan Kaynağa

**Atık değil, yanlış yerde duran kaynak.**

Gençlik 2053 Hackathon (Karabük Üniversitesi YZ Kulübü) projesi. Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*.

## Ne yapıyor?

Deprem molozu, ithal atık balyası veya yemekhane fazlası: üçünde de aynı soru var. Bu yığının içinde ne var, ne kadar var, nereye gitmeli?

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
| Kaptan | Proje yöneticisi: motor, veritabanı, entegrasyon, yayın |
| Mert | Fikir sahibi: YZ çekirdeği, moloz modülü, şehir haritası |
| Barış | İçerik ve veri: kaynaklar, ithal ve gıda istemleri, demo verisi |
| Bilgehan | Arayüz ve sunum: ekranlar, test seti, video |

Görevler: [GOREVLER.md](GOREVLER.md) · Ekip kuralları ve Claude talimatı: [CLAUDE.md](CLAUDE.md)

