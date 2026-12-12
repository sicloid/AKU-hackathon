# AKU — ARAÇ VE YETENEK KURULUMU

Herkes bir kez yapar. Sıra önemli değil; hepsi bitince Claude Code'u yeniden başlat.

> Topluluk yetenekleri makinede betik çalıştırabilir. Kurmadan önce `SKILL.md` ve `scripts/` klasörüne göz at.

## 1) Sistem araçları
```bash
# Arch / CachyOS
sudo pacman -S --needed ffmpeg libwebp nodejs npm python

# macOS
brew install ffmpeg webp node

# Windows
winget install Gyan.FFmpeg OpenJS.NodeJS
```
Kontrol: `ffmpeg -version`, `node -v` (22 veya üstü).

## 2) Claude Code eklentileri (Claude Code içinde yazılır)
```
/plugin install frontend-design@claude-plugins-official
/plugin marketplace add greensock/gsap-skills
/plugin
```
Son komutla açılan menüden GSAP eklentisini kur ve ikisinin de etkin olduğunu doğrula. Sonra `/reload-plugins`.

## 3) Playwright MCP (Claude sayfayı açıp kendi işini görsün)
```bash
claude mcp add playwright -s user -- npx @playwright/mcp@latest
```

## 4) Scroll filmi yetenekleri
Proje düzeyinde, repoda `.claude/skills/` altında gelir; `git pull` yeterli. Şükrü ilk kurulumda şunlardan seçip ekler:

| Yetenek | Ne işe yarar | Kurulum |
|---|---|---|
| `moh4696/open-3d-skills` | 9 yetenek: scroll filmi, three.js sahnesi, kare yakalama, site kontrolü | `npx claudepluginhub moh4696/open-3d-skills --plugin open-3d-skills` |
| `SyedBahjat/cinematic-scroll-sites` | AI video → kare kare scroll; klip zincirleme (son kare → sonraki klibin ilk karesi); Next.js'e route olarak takılır | `git clone https://github.com/SyedBahjat/cinematic-scroll-sites .claude/skills/cinematic-scroll-sites` |
| `roeea2/scroll-site-claude` | Tek sürekli çekim scroll filmi; birleşim yerlerinde benzerlik kontrolü | repoyu `.claude/skills/` altına klonla |
| `scrolltide/ai-studio-skill` | 9 hazır scroll şablonu (kare dizisi film, çok katmanlı parallax, WebGL) | Claude Code marketplace üzerinden |

İsteğe bağlı, gerçek zamanlı 3B sahne yazılacaksa:
```bash
npx skills add freshtechbro/claudedesignskills --skill react-three-fiber --agent claude-code
```

## 5) Blender + MCP (ücretsiz 3B: araçlar, tesis, dron sahneleri)
```bash
# Arch / CachyOS
sudo pacman -S --needed blender uv
# macOS: brew install --cask blender && brew install uv
# Windows: winget install BlenderFoundation.Blender astral-sh.uv

uvx mcp-for-blender setup        # istemciyi ayarlar ve Blender eklentisini kurar
# elle: claude mcp add blender uvx mcp-for-blender  &&  uvx mcp-for-blender install-addon
```
Blender'da Edit → Preferences → Add-ons → "MCP for Blender" etkin olsun; Claude Code'da `/mcp` ile `blender` bağlantısını doğrula. Aynı anda tek MCP sunucusu çalışsın. Eklenti yerelde kimlik doğrulamasız bir soket açar ve Blender içinde kod çalıştırır; sadece kendi makinende, güvendiğin ağda kullan.

Kullanım: Claude'a sahneyi tarif et → Blender'da modeli, ışığı, kamerayı ve animasyonu kurar → viewport ekran görüntüsüyle kontrol eder → `blender/NN/render/` altına PNG dizisi veya mp4 render alır → `npm run film:kareler -- NN <render>`.
- Ortak modeller (kamyon, kepçe, tır, arazi, ışık ve kamera ayarı) `blender/_ortak/ortak.blend` dosyasındadır; kendi sahnende **link/append** ile kullan, yeniden modelleme.
- Render: Eevee, 1600×900, 24 fps, 5 saniye (120 kare). Cycles kullanma; süre yok.

## 6) Görsel ve video üretimi
- **Görseller: ChatGPT.** Anahtar kareler; her üretimde `public/film/_stil/referans.png` yüklenir ve `STIL.md`'deki stil cümlesi kullanılır.
- **Video: Gemini (Veo).** Anahtar kareden image-to-video, 5–8 saniye. Kota sınırlı: her klipten önce promptu Claude ile netleştir, deneme-yanılma yapma. Gemini uygulamasındaki hak biterse Flow'daki kredileri kullan.
- **Hangi sahne nereden:** araç ve mekanik sahneler Blender'dan (kota harcamaz), insanlı sahneler ChatGPT + Gemini'den. Liste `AKU_SYSTEM_PROMPT.md` içinde.

Akış:
1. Anahtar kare (ChatGPT) veya Blender sahnesi.
2. Klip (Gemini) veya Blender render'ı.
3. `npm run film:kareler -- NN <klip.mp4 | render klasörü>`
4. Zincir sahnesinde sonraki klibin başlangıç görseli: `public/film/NN/son-kare.png`.

## 7) Proje
```bash
git clone <repo>
cd <repo>
npm install
cp .env.example .env.local   # değerleri Şükrü WhatsApp'tan gönderir
npm run dev
```
Claude Code'u repoda aç ve ilk mesaj olarak `AKU_SYSTEM_PROMPT.md` dosyasını oku dedirt, ardından kim olduğunu söyle.
