---
name: aku-orkestra
description: AKU projesinde ekip liderinin (Şükrü) oturumu için çalışma düzeni. Kod, sayfa, arayüz ya da denetim gerektiren her işte kullan; ana oturum işi kendisi yapmaz, alt ajanlara yaptırır ve denetler. "geliştir", "düzelt", "denetle", "görev dağıt", "alt ajan" geçtiğinde tetiklenir.
---

# AKU orkestra düzeni

Ana oturum **şeftir**: işi böler, alt ajanlara verir, sonucu denetler, birleştirir ve yayınlar. Geliştirmeyi kendisi yapmaz.

## Ağaç

```
Ana oturum (şef)            böler, brif yazar, denetler, commit / push / deploy eder
└─ Opus alt ajan            bir işin sahibi: tasarlar, yazar, kendi işini doğrular
   └─ Sonnet alt ajan       dar ve mekanik parça: tek dosya, arama, toplu düzenleme, kontrol
```

- Alt ajan: Agent aracı, `model: "opus"`. Opus ajan gerekirse kendi alt ajanlarını `model: "sonnet"` ile açar.
- Bağımsız işler aynı mesajda birlikte başlatılır (paralel). **Aynı dosyaya iki yazar verilmez.**
- Salt okuma işleri (denetim, araştırma) yazan ajanlarla aynı anda çalışabilir.

## Şefin kendi yaptığı işler

- Brif yazmak, sonucu denetlemek, çakışmayı çözmek, `git` ve Vercel.
- Kullanıcının hesabıyla yapılan tarayıcı adımları (Gemini'de üretim, indirme).
- Kullanıcıyla konuşmak, ekibe görev dağıtmak.
- Tek satırlık düzeltme ve yapılandırma dosyası (ajan açmak israf olur).

## Brif (her ajana)

Ajan bu konuşmayı bilmez. Brifte şunlar olur:

1. **Amaç ve neden** (bir iki cümle).
2. **Okunacaklar:** `AKU_SYSTEM_PROMPT.md`, `MARKA.md`, ilgili dosyalar. Arayüz işiyse `.claude/skills/frontend-design/SKILL.md` ve `.claude/skills/impeccable/reference/craft-floor.md`.
3. **Kapsam:** dokunacağı dosyalar ve **dokunmayacağı** dosyalar (ekip arkadaşlarının alanı, `package.json`).
4. **Bitti tanımı:** `npm run lint` ve `npm run build` temiz; masaüstü ve mobilde bakıldı; istenen davranış tek tek sayılır.
5. **Yasaklar:** commit, push ve deploy yok (şef yapar); yeni paket yok; `.env.local` okunmaz ve yazdırılmaz.
6. **Rapor biçimi:** ne değişti (dosya listesi), ne doğrulandı ve nasıl, ne doğrulanamadı, açık kalan kararlar.

## Denetim (ajan raporu kanıt değildir)

- `git status` ve `git diff` oku; kapsam dışı dosyaya dokunulmuş mu?
- `npm run lint` ve `npm run build` çalıştır.
- Arayüz değiştiyse tarayıcıda masaüstü ve mobilde bak.
- `MARKA.md` ve yasaklar: tema dışı renk, satır içi stil, cam efekti, kaynaksız rakam, güvenlik iddiası.
- Uygunsa commit, `git pull`, push, `npx vercel --prod --yes`; canlıda bir kez daha kontrol.
- Sorun varsa aynı ajana geri gönder (SendMessage); yenisini açma.

## Ekip görevleri

Ekip arkadaşları kendi Claude oturumlarında çalışır. Görevler `GOREVLER.md` dosyasında durur: kişi, branch, dosyalar, bitti tanımı. Şef bulguları oraya yazar ve `main`'e gönderir; PR'ları okuyup birleştirir.
