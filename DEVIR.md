# AKU devir notu (13 Aralık, ~02:00)

Şükrü'nün Claude oturumundan Mert'in Claude oturumuna. Teslim **bugün 13:00**, kod donması 11:30.

## Önce oku

1. `AKU_SYSTEM_PROMPT.md` (kurallar, yasaklar, sahiplik), `MARKA.md` (marka), `GOREVLER.md` (görevler, ortak kararlar, sözleşme, temizlik listeleri).
2. Bu dosya.

## İki çalışma kuralı (kullanıcı açıkça istedi)

- **Kendi alanında kal.** Bu oturum kimin adına çalışıyorsa yalnızca onun dosyalarına dokun. Başkasının alanındaki sorun için bulguyu ve öneriyi yaz; kimin yapacağına Şükrü karar verir. Sahipliği, ekip görevlerini ya da kapsamı değiştirmeden ve ekibe talimat yayınlamadan önce sor. (Önceki oturum üç sekmeyi ve simülasyonu ajanlarla devralmaya kalktı; kullanıcı durdurdu.)
- **Geliştirmeyi alt ajanlara yaptır, denetle.** Şef oturum brif yazar, farkı okur, lint/build ve tarayıcıyla denetler, sonra commit eder. Düzen: `.claude/skills/aku-orkestra/SKILL.md`. Aynı dosyaya iki yazar verme; ajanlar aynı klasörde aynı anda `npm run build` ya da ikinci bir `next dev` çalıştırmasın.

## Şu an ne durumda

- **Canlı:** https://aku-hackathon.vercel.app. Vercel projesi GitHub reposuna bağlı: **`main`'e giren her commit kendiliğinden yayınlanır.** Mert'in simülasyonu (PR #7) dahil `main`'deki her şey canlıda.
- **Yayın:** Vercel projesi Şükrü'nün hesabında (`aku-hackathon`). Akış: PR açılır, Şükrü birleştirir, Vercel yayınlar. Elle yayın gerekmez (gerekirse Şükrü'nün makinesinde `npx vercel --prod --yes`). **Bozuk bir commit `main`'e girerse doğrudan canlıya çıkar;** PR'da `npm run lint` ve `npm run build` temiz olmadan birleştirmeyin. Ortam değişkenleri Vercel'de tanımlı (`AI_PROVIDER`, `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`).
- **Yerel:** `.env.local` gerekir (`.env.example`'ı kopyala, yalnızca `AI_API_KEY` satırını doldur). Anahtarı Şükrü verir; dosyayı okuma, yazdırma, commit etme.
- **Sağlayıcı:** Experiential Labs, `deepseek-v4.1-flash-1017`, OpenAI uyumlu. Yanıtlar 10–25 sn. Ücretsiz planda dakikada ~10 istek, anahtar ortak. Denemelerde canlı çağrıyı az tut.

## Sitede ne var

- **Ana sayfa** (`src/app/page.tsx`, `src/components/Donusum.tsx`, `Gorunur.tsx`, `UstCubuk.tsx`): açılış filmi (150 kare; kendi kendine döngüyle akar, başı yavaş sonu hızlı, kaydırma filmi iter, durdur düğmesi yok; alt yazı eşikleri `ESIKLER`, zaman tablosu `Donusum.tsx` içinde `ZAMAN_HARITASI`, ikisi birlikte değişir), sorun, "Molozdan domatese dört adım" (her adımda büyük numara, tek büyük sonuç sayısı, bir bağlantı; gövde cümlesi yok), kapanış "İki atık, tek tarla."
- **Panel** (`/panel`): kayıtlı örnek döngüyle dolu açılır (`src/lib/ornek-dongu.ts`; hesaplar `panel/hesap.ts`). Kırmızı "Yapay zekayla canlı çalıştır" dört adımı gerçek modelle yürütür; eski değerler soluk kalır, kullanıcı kaydırırsa otomatik kaydırma durur, bitince "Döngü tamam · Özete git". Kendi fotoğrafını yükleme moloz adımında. Modelin yazdığı cümleler ve asbest etiketi gösterilmez; yalnızca sayılar ve çubuklar.
- **Simülasyon** (`/simulasyon`): iki hazır ayar ("Moloz sonrası" skor 20, "Kompost sonrası" skor 94) ≈2 sn'de oturur; "Araziyi tara" önce/sonra hikâyesini tek tıkla oynatır. Sayfa "Moloz sonrası" ile açılıp ≈1 sn sonra kendiliğinden "Kompost sonrası"na geçer; kamerada kompost katmanı kaydırıcıyla yükselir. `<TarlaKamerasi kompakt />` ana sayfanın 4. adımında kullanılır.
- **Tek örnek tarla:** üç sayfa aynı sayıları gösterir: 5 dönüm, 400 ton moloz, 332 ton ürün (%83), skor 20 → 94, 500 ton/dönüm, 2.500 ton kompost, 10 kampüs yemekhanesi günde 18,5 ton, 387 toplama günü, 2,5 yıl. Canlı çalıştırmada model biraz farklı sayı verir; sunumda önce kayıtlı örnek gösterilir.
- **Etiket sözlüğü (üç sayfada aynı):** toprak sağlığı, tarıma kalan, kampüs yemekhanesi, günlük artık, toplama günü, tarlaya kompost, belediyeye ürün, geri kazanım, bertaraf, kompost dozu; durum "Tarıma elverişli değil" / "Tarıma elverişli".
- **13 Aralık 2026:** proje tek elden yürütülüyor; panel ve simülasyon dahil bütün dosyalar Şükrü'nün oturumundan değiştirildi. Animasyonlar cihazın az hareket ayarına bakmaz. Metin ölçütü: her ekranda başlık, sayı ve tek eylem; açıklama cümlesi, dipnot ve model metni yok.
- **Ortak sözleşme:** `src/app/panel/tarla.tsx` (`useTarla`, hesaplar) ve `useAI.tsx` (`useAI(yol, adim)`, `SonucAlani` `sonraki` / `kaynak`). İmzalar ve kullanım örneği `GOREVLER.md` sonunda.
- **Yapay zeka çekirdeği** (`src/lib/ai.ts`): ilk deneme 28 sn, ikinci 18 sn ve yalnızca 400/422'de; 429'da ayrı kota mesajı; modelin metninde "asbest yok / güvenli" hükmü varsa yanıt reddedilir.

## En büyük açık: döngü boş

Üç sekme hâlâ tarlaya bağlı değil; "Örnek tarlayla başla" adımları doldurmuyor. Yapılacaklar sahibine göre `GOREVLER.md`'de:

- **Mert** (`MolozSekmesi.tsx`, `api/ai/moloz`): M1 tarlaya yaz ve otomatik çalış, M2 tonlar, M3 dosya içeriği doğrulama, M4 4 MB sınırı, M5 küçükler, MS1–MS12 temizlik.
- **Bilgehan** (`ToprakSekmesi.tsx`, `api/ai/toprak`): B0 asbest atfı, B0b, B1 ölçümler tarlada ve iki aşama, B2, TS1–TS12.
- **Barış** (`KompostSekmesi.tsx`, `api/ai/kompost`, README): K0 örnek gerçek model çağrısı olsun, K1 toprağın dozuyla ihtiyaç, K2, KS1–KS12, README.
- **Şükrü** (`page.tsx`, `components/*`, `Panel.tsx`, `tarla.tsx`, `useAI.tsx`, `lib/ai.ts`, yayın): PR'ları oku ve birleştir; döngü bağlanınca ana sayfadaki "yapay zekanın yanıtı" kutularını gerçek çıktıyla eşitle (Ş5).

Sıra: sekmeler bağlanır → uçtan uca "Örnek tarlayla başla" gerçek modelle denenir → ana sayfa sayıları eşitlenir → yayın.

## Karar bekleyenler (Şükrü)

1. **Simülasyonun sunumu.** Simülasyon şu an canlıda; "canlı kamera" gibi sunuluyor ama ölçüm ya da yapay zeka değil; panelin en üstünde ve asıl ürünü aşağı itiyor. Nasıl sunulacağı (yeri, adı, "simülasyon" etiketi) Mert ile kararlaştırılmalı.
2. **`ornek-moloz.jpg` kaynağı.** Ana sayfada "Dron görüntüsü, Hatay" diye gerçek görüntü olarak kullanılıyor; kaynağı ve kullanım hakkı belli değil.
3. **Yemekhane görseli** (5. adım) masalarda tepsiler gösteriyor; metin artık "mutfak artığı" diyor.
4. `main` için dal koruması yok; PR #7 sahibi tarafından birleştirildi.

## Bilinen riskler

- Ortak bileşenler sadeleşti (`Kart` kutusuz, `Etiket` düz, `Rozet` çerçeveli, `BuyukSayi` küçük, kırmızı durum rengi yok). Sekmeler temizlik listeleri uygulanana kadar yer yer yarım görünebilir.
- Toprak çağrıları 21–24 sn sürdü; sınır 28 sn. Sağlayıcı yavaşlarsa zaman aşımı olur.
- Güvenlik süzgeci katı: model masum bir "daha güvenli" yazarsa yanıt reddedilir. Sık olursa `src/lib/ai.ts` içindeki `guvenlikIddiasiVar`'da "güvenli" kısmı gevşetilebilir.
- Kendi kendine akış gerçek bir tarayıcıda gözle doğrulanmadı (denetim tarayıcısında "hareketi azalt" açıktı; o ayarda akış bilerek kapalı).
- Yeni ana sayfa ve panel telefonda yalnızca 390 px genişlikte kontrol edildi.

## Sunum günü

- Sunumu **mobil veri ya da ayrı hotspot** üzerinden yapın: salon Wi-Fi'ında herkes aynı IP'den çıkar, IP başına dakikada 10 istek sınırı dolabilir.
- Sunum bilgisayarında Windows "Animasyon efektleri" **açık** olsun; kapalıysa film kendi kendine akmaz.
- Demo sırasında yapay zeka yanıt vermezse ana sayfadaki kayıtlı gerçek yanıtlar gösterilebilir.

## Nerede ne var

- Açılış filmini yeniden üretmek: `npm run kareler -- <klip.mp4>` (ffmpeg gerekir). Ham klipler repoda değil; Şükrü'nün makinesinde `Downloads\gemini_generated_video_aefb7fcb.mp4` (kullanılan) ve `…_91add4b8.mp4` (gerçek fotoğraftan üretilen ikinci klip).
- Görseller Gemini'de Şükrü'nün hesabıyla üretildi; istem kalıbı `MARKA.md`'de.
- Tasarım yetenekleri `.claude/skills/` altında (`frontend-design`, `impeccable`, `gsap-*`); `impeccable`'ın betikleri bilerek alınmadı, yalnızca yönergeleri var.
