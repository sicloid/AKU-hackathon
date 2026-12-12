# Atıktan Kaynağa

**Atık değil, yanlış yerde duran kaynak.**

Gençlik 2053 Hackathon (Karabük Üniversitesi YZ Kulübü) projesi. Tema: *Yapay Zeka ile Sürdürülebilir Gelecek Tasarlamak*.

## Sorun

6 Şubat 2023 depremleri, UNDP'nin erken tahminine göre 116-210 milyon ton moloz bıraktı. Büyük kısmı ayrıştırılmadan döküm sahalarına gitti; Hatay'da döküm sahalarından alınan 7 örneğin 5'inde asbest bulundu (TEMA). Aynı anda Avrupa'dan gelen atığın bir kısmı Adana'da yakılıp dökülüyor; yurt ve yemekhanelerde her gün yemek ve plastik atığı oluşuyor.

Üçünde de soru aynı: **Bu yığının içinde ne var, ne kadar, nereye gitmeli?**

## Ne yapıyor?

Fotoğraftan atığın cinsini, miktarını ve tehlikesini tahmin eder; geri kazanılabilir kısmı en yakın uygun alıcıya yönlendirir. Ana hikâye deprem molozu; aynı çekirdek ithal atıkta ve kampüs yemekhanesinde de çalışır.

`foto → malzeme ve oran → ton aralığı → tehlike işareti → değer ve CO₂ → en yakın alıcı → insan onayı`

| Mod | Girdi | Çıktı |
|---|---|---|
| Deprem molozu | Fotoğraf, il, bina yaşı, yığın ölçüsü | Malzeme oranları, ton aralığı, asbest uyarısı, değer ve CO₂, alıcı ve ilan metni |
| İthal atık | Balya fotoğrafı, beyan | Beyan-görüntü uyuşmazlığı, denetim işareti, temiz kısmın alıcıya eşleşmesi |
| Kampüs atığı | Yemekhane tepsi fotoğrafı, günlük porsiyon | İsraf oranı, plastik türü, azaltma önerisi, kompost ve geri dönüşüm eşleşmesi |

Yapay zekâ "asbest yok" ya da "güvenli" demez; yalnızca risk seviyesi verir. Asbest şüpheli parti alıcıya gitmez, uzmana yönlenir. Kararı her zaman insan verir.

## Nasıl çalışıyor?

```
fotoğraf / metin ─▶ /api/analyze (YZ) ─▶ Atık Pasaportu ─▶ insan onayı ─▶ /api/plan (motor) ─▶ plan + etki
```

- `src/lib/types.ts`: herkesin uyduğu ortak sözleşme.
- `src/lib/ai/`: istemler ve YZ çağrısı. Anahtar yoksa örnek veri döner.
- `src/lib/engine/`: uygunluk kapısı, alıcı eşleştirme, etki hesabı. YZ yok, test edilebilir saf kod.
- `src/data/`: sentetik demo alıcıları, örnek katsayılar, örnek pasaportlar.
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
| Kaptan | Proje yöneticisi: motor, etki sayfası, yayın, sunum ve video |
| Mert | Fikir sahibi: YZ çekirdeği, mod ekranı, doğruluk ölçümü |
| Barış | Veri ve içerik: kaynaklar, katsayılar, ithal ve kampüs istemleri, ana sayfa |
| Bilgehan | Tema ve test verisi: ortak tema, etiketli test seti, demo fotoğrafları |

Görevler: [GOREVLER.md](GOREVLER.md) · Ekip kuralları ve Claude talimatı: [CLAUDE.md](CLAUDE.md)

