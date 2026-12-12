# AKU — KURULUM

## 1) Araçlar

Node.js 22 veya üstü yeterli. Kontrol: `node -v`.

```bash
# Windows
winget install OpenJS.NodeJS
# macOS
brew install node
# Arch / CachyOS
sudo pacman -S --needed nodejs npm
```

## 2) Proje

```bash
git clone https://github.com/sicloid/AKU-hackaton
cd AKU-hackaton
npm install
cp .env.example .env.local   # değerleri Şükrü iletir
npm run dev                  # http://localhost:3000
```

`.env.local` commit edilmez. Anahtar olmadan da site açılır; panel "Tekrar dene" durumunu gösterir.

## 3) Çalışma

1. Claude Code'u repoda aç, ilk mesaj olarak `AKU_SYSTEM_PROMPT.md` dosyasını okut ve kim olduğunu söyle.
2. Kendi branch'ini aç: `git checkout -b feature/<isim>-<iş>`.
3. Bitince `npm run lint` ve `npm run build` çalıştır, `main`'e PR aç. Sadece Şükrü merge eder.
