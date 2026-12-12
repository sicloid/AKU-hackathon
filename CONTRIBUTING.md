# Çalışma kuralları

## Roller ve dosyalar

Herkes yalnızca kendi dosyalarına dokunur. Böylece çakışma olmaz.

| Rol | Dal | Dosyalar | İlk görev |
|---|---|---|---|
| Kaptan | `feat/entegrasyon` | `src/lib/types.ts`, `README.md`, sunum | PR incelemek, birleştirmek, Vercel |
| YZ | `feat/yz` | `src/lib/ai/*`, `src/app/api/analyze/*`, `src/data/ornekler.ts` | Görsel okuyan modeli bağlamak, istemleri iyileştirmek, 20-30 örnekle doğruluk ölçmek |
| Motor | `feat/motor` | `src/lib/engine/*`, `src/app/api/plan/*`, `src/data/tesisler.ts`, `src/data/katsayilar.ts` | Gerçek en düşük ton-km dağıtımı, gıdada orantılı paylaşım, testler |
| Arayüz | `feat/arayuz` | `src/app/**/page.tsx`, `src/app/layout.tsx`, `src/components/*` | Harita, etki sayacı, modül ekranlarını güzelleştirmek |

Her dosyanın en üstünde sahibi yazar. Başkasının dosyasında değişiklik gerekiyorsa sahibine yaz.

`src/lib/types.ts` ortak sözleşmedir. Yalnızca kaptan değiştirir.

## Akış

```bash
git checkout main && git pull
git checkout -b feat/yz          # kendi dalın
# ... çalış ...
npm run lint && npm test && npm run build
git add <dosyaların> && git commit -m "yz: görsel model bağlandı"
git push -u origin feat/yz
gh pr create --base main          # veya GitHub'dan PR aç
```

- PR küçük olsun, sık gönder. Kaptan inceler ve birleştirir.
- Birleştirmeden sonra `git checkout main && git pull`, sonra kendi dalına `git merge main`.
- Commit öncesi `npm run build` hatasız geçmeli.

## Asla commit etme

- `.env.local` ve içindeki API anahtarları.
- Kişisel bilgiler, giriş kodları.
- Gerçek kişi veya şirket adı içeren veri. Demo tesisler "Demo Tesis A" gibi adlandırılır.
