'use client';

import { useEffect, useRef, useState } from 'react';

export type YuklemeAnimasyonTuru = 'moloz' | 'toprak' | 'kompost';

interface Tugla {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  aci: number;
  donus: number;
  renk: string;
  koyuRenk: string;
  satir: number;
  sira: number;
  durum: 'sabit' | 'dusuyor' | 'yerde';
  yerOmru: number;
  catlakSeed: number;
}

interface Kirinti {
  x: number;
  y: number;
  vx: number;
  vy: number;
  boyut: number;
  aci: number;
  donus: number;
  renk: string;
  omur: number;
  maxOmur: number;
  sekil: 'tas' | 'toz';
}

interface ToprakTopagi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  boyut: number;
  aci: number;
  donus: number;
  renk: string;
  omur: number;
  maxOmur: number;
  tozMu: boolean;
}

interface OrganikAtik {
  x: number;
  y: number;
  vx: number;
  vy: number;
  boyut: number;
  aci: number;
  donus: number;
  omur: number;
  maxOmur: number;
  tur: 'yaprak' | 'domates' | 'havuc' | 'kabuk' | 'posa';
  ton: number;
}

interface Buhar {
  x: number;
  y: number;
  faz: number;
  omur: number;
  maxOmur: number;
  yaricap: number;
}

const ETIKET: Record<YuklemeAnimasyonTuru, string> = {
  moloz: 'Moloz ayrıştırılıyor',
  toprak: 'Toprak örneği alınıyor',
  kompost: 'Organik atık hazırlanıyor',
};

/** Ortak doğal gün ışığı arka planı ve ufuk zemini. */
function sahneZeminiCiz(ctx: CanvasRenderingContext2D, w: number, h: number, zeminY: number) {
  const gok = ctx.createLinearGradient(0, 0, 0, zeminY);
  gok.addColorStop(0, '#ebe3d3');
  gok.addColorStop(0.7, '#f5efe3');
  gok.addColorStop(1, '#ede5d5');
  ctx.fillStyle = gok;
  ctx.fillRect(0, 0, w, zeminY);

  const zemin = ctx.createLinearGradient(0, zeminY, 0, h);
  zemin.addColorStop(0, '#ded4c1');
  zemin.addColorStop(1, '#cfc3ad');
  ctx.fillStyle = zemin;
  ctx.fillRect(0, zeminY, w, h - zeminY);

  ctx.fillStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.fillRect(0, zeminY, w, 1.5);
}

/** Düzensiz, doğal taş/toprak topağı çokgeni. */
function topakYolu(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, -r * 0.35);
  ctx.lineTo(-r * 0.25, -r * 0.9);
  ctx.lineTo(r * 0.65, -r * 0.65);
  ctx.lineTo(r * 0.95, r * 0.15);
  ctx.lineTo(r * 0.35, r * 0.85);
  ctx.lineTo(-r * 0.55, r * 0.7);
  ctx.closePath();
}

/**
 * Analiz sürerken yükleme barı mantığıyla çalışan gerçekçi Canvas 2D sahneleri:
 * - moloz: dokulu tuğla duvarı oluşur, çatlayıp tuğla tuğla toz bulutlarıyla yıkılır
 * - toprak: katmanlı toprak yığını oluşur, metal kürek kazıyıp savurarak yığını kaldırır
 * - kompost: 3B gölgeli kaptan organik atıklar dökülüp dumanı tüten kompost yığınını doldurur
 */
export function YuklemeAnimasyonu({
  tur,
  oran,
}: {
  tur: YuklemeAnimasyonTuru;
  /** 0–100 arası yükleme ilerlemesi */
  oran: number;
}) {
  const kanvasRef = useRef<HTMLCanvasElement | null>(null);
  // Gerçek video oynamaya hazır olana kadar (ya da yüklenemezse) alttaki çizim görünür.
  const [videoHazir, setVideoHazir] = useState(false);
  const oranRef = useRef(oran);

  useEffect(() => {
    oranRef.current = oran;
  }, [oran]);

  useEffect(() => {
    const kanvas = kanvasRef.current;
    if (!kanvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const olc = () => {
      const rect = kanvas.getBoundingClientRect();
      const w = Math.max(260, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      kanvas.width = Math.round(w * dpr);
      kanvas.height = Math.round(h * dpr);
      return { w, h };
    };

    let { w, h } = olc();
    const ctx = kanvas.getContext('2d');
    if (!ctx) return;

    const ro = new ResizeObserver(() => {
      const rect = kanvas.getBoundingClientRect();
      const nw = Math.max(260, Math.round(rect.width));
      const nh = Math.max(180, Math.round(rect.height));
      if (nw === w && nh === h) return;
      w = nw;
      h = nh;
      kanvas.width = Math.round(w * dpr);
      kanvas.height = Math.round(h * dpr);
    });
    ro.observe(kanvas);

    let raf = 0;
    const baslangic = performance.now();
    let oncekiZaman = baslangic;
    let gorunenOran = 0;

    if (tur === 'moloz') {
      // ─── 1. GERÇEKÇİ TUĞLA DUVAR OLUŞUR VE İLERLEMEYLE ÇATLAYIP YIKILIR ───
      const satirSayisi = 6;
      const sutunSayisi = 9;
      const palet: [string, string][] = [
        ['#b83c24', '#852514'],
        ['#c9492e', '#912e1a'],
        ['#a43722', '#702213'],
        ['#8e4832', '#5f2d1e'],
        ['#9c3f29', '#6b2718'],
        ['#7a5443', '#4f3327'],
      ];
      const tuglalar: Tugla[] = [];
      const kirintilar: Kirinti[] = [];
      let sarsintiGucu = 0;

      const duvarW = Math.min(w - 56, 360);
      const tuglaW = duvarW / sutunSayisi;
      const tuglaH = Math.min(20, (h - 62) / satirSayisi);
      const basX = (w - duvarW) / 2;
      const zeminY = h - 24;

      // Üst merkezden dışa ve aşağı doğru gerçekçi yıkım sırası
      const siraListesi: { r: number; c: number; skor: number }[] = [];
      for (let r = 0; r < satirSayisi; r++) {
        for (let c = 0; c < sutunSayisi; c++) {
          const merkezFarki = Math.abs(c - (sutunSayisi - 1) / 2);
          siraListesi.push({
            r,
            c,
            skor: r * 9.5 + merkezFarki * 1.35 + ((r * 11 + c * 7) % 5) * 0.35,
          });
        }
      }
      siraListesi.sort((a, b) => a.skor - b.skor);
      const siraHarita = new Map<string, number>();
      siraListesi.forEach((item, idx) => siraHarita.set(`${item.r}-${item.c}`, idx));

      for (let r = 0; r < satirSayisi; r++) {
        const yarimKayma = r % 2 === 1 ? tuglaW * 0.42 : 0;
        for (let c = 0; c < sutunSayisi; c++) {
          const [ana, koyu] = palet[(r * 5 + c * 3) % palet.length];
          const hx = basX + c * tuglaW + yarimKayma - (r % 2 === 1 ? tuglaW * 0.21 : 0);
          const hy = zeminY - (satirSayisi - r) * tuglaH;
          tuglalar.push({
            homeX: hx,
            homeY: hy,
            x: hx,
            y: hy,
            w: tuglaW - 3.5,
            h: tuglaH - 3,
            vx: ((c - (sutunSayisi - 1) / 2) / sutunSayisi) * 180 + (Math.random() - 0.5) * 95,
            vy: -45 - Math.random() * 65,
            aci: 0,
            donus: (Math.random() - 0.5) * 9,
            renk: ana,
            koyuRenk: koyu,
            satir: r,
            sira: siraHarita.get(`${r}-${c}`) ?? 0,
            durum: 'sabit',
            yerOmru: 0,
            catlakSeed: ((r * 17 + c * 31) % 10) / 10,
          });
        }
      }

      const tuglaCiz = (t: Tugla, cx: number, cy: number, aci: number, catlakli: boolean) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(aci);

        // Tuğla ana gövde gölgelendirmesi (3B derinlik hissi)
        const grad = ctx.createLinearGradient(0, -t.h / 2, 0, t.h / 2);
        grad.addColorStop(0, t.renk);
        grad.addColorStop(1, t.koyuRenk);
        ctx.fillStyle = grad;
        ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h);

        // Üst sol sıcak ışık kenarı + alt sağ gölge kenarı
        ctx.fillStyle = 'rgba(255, 240, 220, 0.22)';
        ctx.fillRect(-t.w / 2, -t.h / 2, t.w, 2);
        ctx.fillStyle = 'rgba(28, 20, 16, 0.32)';
        ctx.fillRect(-t.w / 2, t.h / 2 - 2, t.w, 2);

        // Gözenekli pişmiş kil dokusu (mikro benekler)
        ctx.fillStyle = 'rgba(28, 18, 14, 0.22)';
        ctx.fillRect(-t.w * 0.28, -t.h * 0.15, 2, 1.5);
        ctx.fillRect(t.w * 0.16, t.h * 0.08, 2.5, 1.5);
        ctx.fillStyle = 'rgba(246, 236, 220, 0.15)';
        ctx.fillRect(t.w * 0.05, -t.h * 0.22, 2, 1.5);

        // Kırılmak üzere olan tuğlada ince çatlak çizgisi
        if (catlakli) {
          ctx.strokeStyle = 'rgba(28, 25, 23, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-t.w * 0.1 + t.catlakSeed * 6, -t.h / 2);
          ctx.lineTo(t.catlakSeed * 4 - 2, 0);
          ctx.lineTo(-t.w * 0.05 + t.catlakSeed * 8, t.h / 2);
          ctx.stroke();
        }
        ctx.restore();
      };

      const cizMoloz = (simdi: number) => {
        const gecen = (simdi - baslangic) / 1000;
        const dt = Math.min((simdi - oncekiZaman) / 1000, 0.05);
        oncekiZaman = simdi;

        const hedef = Math.min(0.96, oranRef.current / 100);
        gorunenOran += (hedef - gorunenOran) * Math.min(1, dt * 4.2);
        sarsintiGucu = Math.max(0, sarsintiGucu - dt * 5);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const sarsX = sarsintiGucu > 0 ? Math.sin(simdi * 0.09) * sarsintiGucu : 0;
        const sarsY = sarsintiGucu > 0 ? Math.cos(simdi * 0.11) * sarsintiGucu * 0.6 : 0;
        ctx.translate(sarsX, sarsY);

        sahneZeminiCiz(ctx, w, h, zeminY);

        // Duvar tabanındaki yumuşak temas gölgesi
        const kalanOran = Math.max(0.15, 1 - gorunenOran * 0.85);
        const golge = ctx.createRadialGradient(
          w / 2,
          zeminY + 4,
          10,
          w / 2,
          zeminY + 4,
          duvarW * 0.62,
        );
        golge.addColorStop(0, `rgba(28, 25, 23, ${(0.24 * kalanOran).toFixed(3)})`);
        golge.addColorStop(1, 'rgba(28, 25, 23, 0)');
        ctx.fillStyle = golge;
        ctx.fillRect(basX - 30, zeminY - 6, duvarW + 60, 20);

        const kurulum = Math.min(1, gecen / 0.45);
        const yikimLimiti = gecen > 0.5 ? Math.floor(gorunenOran * tuglalar.length) : 0;

        // Harç arka katmanı (kalan sabit tuğlaların arkasında)
        for (const t of tuglalar) {
          if (t.durum !== 'sabit') continue;
          const satirEsigi = (satirSayisi - 1 - t.satir) / satirSayisi;
          const gorunurluk = Math.min(1, Math.max(0, (kurulum - satirEsigi * 0.65) / 0.35));
          if (gorunurluk <= 0) continue;
          ctx.fillStyle = `rgba(196, 187, 173, ${(gorunurluk * 0.85).toFixed(2)})`;
          ctx.fillRect(t.homeX - 1.5, t.homeY - 1.5, t.w + 3, t.h + 3);
        }

        // Tuğlaları güncelle ve çiz
        for (const t of tuglalar) {
          if (t.durum === 'sabit' && t.sira < yikimLimiti) {
            t.durum = 'dusuyor';
            sarsintiGucu = Math.min(2.2, sarsintiGucu + 0.5);
            for (let k = 0; k < 4; k++) {
              kirintilar.push({
                x: t.x + t.w / 2 + (Math.random() - 0.5) * t.w * 0.6,
                y: t.y + t.h / 2,
                vx: (Math.random() - 0.5) * 110,
                vy: -30 - Math.random() * 80,
                boyut: 2 + Math.random() * 3.5,
                aci: Math.random() * Math.PI,
                donus: (Math.random() - 0.5) * 10,
                renk: k % 2 === 0 ? t.renk : '#a89f91',
                omur: 0,
                maxOmur: 0.7 + Math.random() * 0.4,
                sekil: 'tas',
              });
            }
            for (let k = 0; k < 2; k++) {
              kirintilar.push({
                x: t.x + t.w / 2,
                y: t.y + t.h / 2,
                vx: (Math.random() - 0.5) * 45,
                vy: -12 - Math.random() * 25,
                boyut: 10 + Math.random() * 14,
                aci: 0,
                donus: 0,
                renk: '#bfb5a4',
                omur: 0,
                maxOmur: 0.9 + Math.random() * 0.4,
                sekil: 'toz',
              });
            }
          }

          if (t.durum === 'dusuyor') {
            t.vy += 1080 * dt;
            t.x += t.vx * dt;
            t.y += t.vy * dt;
            t.aci += t.donus * dt;

            if (t.y + t.h >= zeminY + 4) {
              t.y = zeminY + 4 - t.h;
              if (Math.abs(t.vy) > 95) {
                t.vy = -t.vy * 0.28;
                t.vx *= 0.62;
                t.donus *= 0.55;
                kirintilar.push({
                  x: t.x + t.w / 2,
                  y: zeminY,
                  vx: (Math.random() - 0.5) * 60,
                  vy: -18 - Math.random() * 24,
                  boyut: 11 + Math.random() * 12,
                  aci: 0,
                  donus: 0,
                  renk: '#b8ae9c',
                  omur: 0,
                  maxOmur: 0.85,
                  sekil: 'toz',
                });
              } else {
                t.durum = 'yerde';
              }
            }
          } else if (t.durum === 'yerde') {
            t.yerOmru += dt;
          }

          if (t.durum === 'yerde' && t.yerOmru > 2.2) continue;

          if (t.durum === 'sabit') {
            const satirEsigi = (satirSayisi - 1 - t.satir) / satirSayisi;
            const gorunurluk = Math.min(1, Math.max(0, (kurulum - satirEsigi * 0.65) / 0.35));
            if (gorunurluk <= 0) continue;
            const yakinda = gecen > 0.5 && t.sira >= yikimLimiti && t.sira < yikimLimiti + 5;
            const titreme = yakinda ? Math.sin(simdi * 0.055 + t.sira) * 1.1 : 0;
            ctx.save();
            ctx.globalAlpha = gorunurluk;
            tuglaCiz(
              t,
              t.homeX + t.w / 2 + titreme,
              t.homeY - (1 - gorunurluk) * 24 + t.h / 2,
              0,
              yakinda,
            );
            ctx.restore();
          } else {
            const saydamlik = t.durum === 'yerde' ? Math.max(0, 1 - t.yerOmru / 2.2) : 1;
            ctx.save();
            ctx.globalAlpha = saydamlik;
            tuglaCiz(t, t.x + t.w / 2, t.y + t.h / 2, t.aci, true);
            ctx.restore();
          }
        }

        // Yükselen toz bulutları ve kırıntı parçaları
        for (let i = kirintilar.length - 1; i >= 0; i--) {
          const p = kirintilar[i];
          p.omur += dt;
          if (p.omur >= p.maxOmur) {
            kirintilar.splice(i, 1);
            continue;
          }
          const tOran = p.omur / p.maxOmur;
          if (p.sekil === 'toz') {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const r = p.boyut * (0.7 + tOran * 1.4);
            const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
            g.addColorStop(0, `rgba(182, 173, 158, ${((1 - tOran) * 0.42).toFixed(3)})`);
            g.addColorStop(1, 'rgba(182, 173, 158, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.vy += 680 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.aci += p.donus * dt;
            if (p.y > zeminY + 4) {
              p.y = zeminY + 4;
              p.vy *= -0.2;
              p.vx *= 0.5;
            }
            ctx.save();
            ctx.globalAlpha = 1 - tOran;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.aci);
            ctx.fillStyle = p.renk;
            topakYolu(ctx, p.boyut);
            ctx.fill();
            ctx.restore();
          }
        }

        raf = requestAnimationFrame(cizMoloz);
      };

      raf = requestAnimationFrame(cizMoloz);
    } else if (tur === 'toprak') {
      // ─── 2. GERÇEKÇİ TOPRAK YIĞINI VE METAL KÜREKLE KALDIRMA ───
      const parcalar: ToprakTopagi[] = [];
      let sonDalisDongusu = -1;
      let sonAtimDongusu = -1;

      const tepeGirinti = Array.from({ length: 21 }, (_, i) => {
        const u = i / 20;
        const can = Math.sin(u * Math.PI);
        const puruz = Math.sin(i * 2.7) * 0.08 + Math.cos(i * 4.3) * 0.05;
        return Math.max(0, can * (1 + puruz));
      });

      const dokular = Array.from({ length: 85 }, (_, i) => ({
        u: ((i * 37 + 11) % 100) / 100,
        v: ((i * 53 + 7) % 100) / 100,
        r: 1.5 + (i % 4) * 0.9,
        renk:
          i % 5 === 0
            ? '#24150c'
            : i % 5 === 1
              ? '#785035'
              : i % 5 === 2
                ? '#3d2415'
                : i % 5 === 3
                  ? '#8a8275'
                  : '#5b3a24',
      }));

      const filizler = Array.from({ length: 7 }, (_, i) => ({
        oran: 0.14 + i * 0.11,
        boy: 8 + (i % 3) * 3,
      }));

      const cizToprak = (simdi: number) => {
        const gecen = (simdi - baslangic) / 1000;
        const dt = Math.min((simdi - oncekiZaman) / 1000, 0.05);
        oncekiZaman = simdi;

        const hedef = Math.min(0.95, oranRef.current / 100);
        gorunenOran += (hedef - gorunenOran) * Math.min(1, dt * 3.8);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const zeminY = h - 26;
        sahneZeminiCiz(ctx, w, h, zeminY);

        const merkezX = w * 0.42;
        const yariW = Math.min(130, w * 0.34);
        const maxH = Math.min(92, h * 0.5);

        const olusum = Math.min(1, gecen / 0.45);
        const kalan = Math.max(0.05, 1 - gorunenOran * 0.92);
        const yiginH = maxH * olusum * kalan;

        // Temizlenen alanda ortaya çıkan verimli koyu şerit ve minik filizler
        const temizW = (w - 40) * gorunenOran;
        ctx.fillStyle = 'rgba(46, 125, 50, 0.22)';
        ctx.fillRect(20, zeminY - 2, temizW, 5);
        for (const f of filizler) {
          if (gorunenOran < f.oran) continue;
          const fx = 24 + f.oran * (w - 48);
          const fBuyume = Math.min(1, (gorunenOran - f.oran) / 0.12);
          ctx.save();
          ctx.translate(fx, zeminY);
          ctx.strokeStyle = '#2e7d32';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(2, -f.boy * fBuyume * 0.6, 0, -f.boy * fBuyume);
          ctx.stroke();
          ctx.fillStyle = '#2e7d32';
          ctx.beginPath();
          ctx.ellipse(3.5, -f.boy * fBuyume * 0.8, 3.5 * fBuyume, 1.8 * fBuyume, -0.5, 0, Math.PI * 2);
          ctx.ellipse(-3.5, -f.boy * fBuyume * 0.65, 3 * fBuyume, 1.6 * fBuyume, 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Yığın altındaki yumuşak gölge
        const golge = ctx.createRadialGradient(
          merkezX,
          zeminY + 4,
          12,
          merkezX,
          zeminY + 4,
          yariW * 1.15,
        );
        golge.addColorStop(0, `rgba(28, 20, 14, ${(0.28 * kalan).toFixed(3)})`);
        golge.addColorStop(1, 'rgba(28, 20, 14, 0)');
        ctx.fillStyle = golge;
        ctx.fillRect(merkezX - yariW * 1.2, zeminY - 6, yariW * 2.4, 22);

        // Girintili çıkıntılı gerçekçi toprak yığını
        if (yiginH > 2) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(merkezX - yariW, zeminY);
          for (let i = 0; i < tepeGirinti.length; i++) {
            const u = i / (tepeGirinti.length - 1);
            const px = merkezX - yariW + u * yariW * 2;
            const py = zeminY - tepeGirinti[i] * yiginH;
            ctx.lineTo(px, py);
          }
          ctx.lineTo(merkezX + yariW, zeminY);
          ctx.closePath();

          const toprakGrad = ctx.createLinearGradient(
            merkezX - yariW * 0.6,
            zeminY - yiginH,
            merkezX + yariW * 0.5,
            zeminY,
          );
          toprakGrad.addColorStop(0, '#785035');
          toprakGrad.addColorStop(0.45, '#5b3a24');
          toprakGrad.addColorStop(1, '#331e11');
          ctx.fillStyle = toprakGrad;
          ctx.fill();

          ctx.clip();
          for (const d of dokular) {
            const dx = merkezX - yariW * 0.85 + d.u * yariW * 1.7;
            const dy = zeminY - 4 - d.v * yiginH * 0.92;
            ctx.save();
            ctx.translate(dx, dy);
            ctx.fillStyle = d.renk;
            topakYolu(ctx, d.r);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }

        // 3B gölgeli metal kürek (4 fazlı gerçekçi kazı döngüsü)
        if (gecen > 0.35) {
          const donguSure = 1.4;
          const donguNo = Math.floor((gecen - 0.35) / donguSure);
          const faz = ((gecen - 0.35) % donguSure) / donguSure;
          const yuzeyY = zeminY - yiginH * 0.62;

          let kx = merkezX + yariW * 0.45;
          let ky = yuzeyY - 12;
          let aci = -0.5;
          let toprakTasiyor = false;

          if (faz < 0.27) {
            const t = faz / 0.27;
            const e = t * t * (3 - 2 * t);
            kx = merkezX + yariW * (0.72 - 0.44 * e);
            ky = yuzeyY - 26 + 28 * e;
            aci = -0.28 - 0.4 * e;
            if (faz > 0.2 && sonDalisDongusu !== donguNo) {
              sonDalisDongusu = donguNo;
              for (let k = 0; k < 5; k++) {
                parcalar.push({
                  x: kx - 14,
                  y: ky + 4,
                  vx: (Math.random() - 0.5) * 65,
                  vy: -30 - Math.random() * 45,
                  boyut: 8 + Math.random() * 8,
                  aci: 0,
                  donus: 0,
                  renk: '#785035',
                  omur: 0,
                  maxOmur: 0.55,
                  tozMu: true,
                });
              }
            }
          } else if (faz < 0.6) {
            const t = (faz - 0.27) / 0.33;
            const e = 1 - Math.pow(1 - t, 2);
            kx = merkezX + yariW * (0.28 + 0.56 * e);
            ky = yuzeyY + 2 - 48 * e;
            aci = -0.68 + 0.56 * e;
            toprakTasiyor = true;
          } else if (faz < 0.78) {
            const t = (faz - 0.6) / 0.18;
            kx = merkezX + yariW * (0.84 + 0.18 * t);
            ky = yuzeyY - 46 - 8 * t;
            aci = -0.12 + 0.72 * t;
            if (sonAtimDongusu !== donguNo) {
              sonAtimDongusu = donguNo;
              for (let k = 0; k < 15; k++) {
                parcalar.push({
                  x: kx - 8,
                  y: ky - 4,
                  vx: 115 + Math.random() * 145,
                  vy: -75 - Math.random() * 95,
                  boyut: 2.8 + Math.random() * 5,
                  aci: Math.random() * Math.PI,
                  donus: (Math.random() - 0.5) * 10,
                  renk: k % 3 === 0 ? '#331e11' : k % 3 === 1 ? '#5b3a24' : '#785035',
                  omur: 0,
                  maxOmur: 0.8 + Math.random() * 0.25,
                  tozMu: false,
                });
              }
              for (let k = 0; k < 3; k++) {
                parcalar.push({
                  x: kx - 4,
                  y: ky - 6,
                  vx: 70 + Math.random() * 50,
                  vy: -35 - Math.random() * 35,
                  boyut: 12 + Math.random() * 10,
                  aci: 0,
                  donus: 0,
                  renk: '#8f6c52',
                  omur: 0,
                  maxOmur: 0.7,
                  tozMu: true,
                });
              }
            }
          } else {
            const t = (faz - 0.78) / 0.22;
            const e = t * t * (3 - 2 * t);
            kx = merkezX + yariW * (1.02 - 0.3 * e);
            ky = yuzeyY - 54 + 28 * e;
            aci = 0.6 - 0.88 * e;
          }

          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(aci);

          // Ahşap sap (silindirik ışık-gölge)
          const sapGrad = ctx.createLinearGradient(0, -4, 0, 4);
          sapGrad.addColorStop(0, '#9e6b43');
          sapGrad.addColorStop(0.5, '#6e4527');
          sapGrad.addColorStop(1, '#3d2413');
          ctx.strokeStyle = sapGrad;
          ctx.lineWidth = 5.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(4, -1);
          ctx.lineTo(64, -26);
          ctx.stroke();

          // D-tutamak (koyu metal)
          ctx.strokeStyle = '#1c1917';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(64, -26);
          ctx.lineTo(74, -33);
          ctx.lineTo(79, -25);
          ctx.lineTo(68, -19);
          ctx.closePath();
          ctx.stroke();

          // Metal bilezik (sap bağlantısı)
          ctx.strokeStyle = '#6c727a';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(14, -5);
          ctx.stroke();

          // 3B metal kepçe ucu
          const celikGrad = ctx.createLinearGradient(-28, -12, 4, 12);
          celikGrad.addColorStop(0, '#b9c0c9');
          celikGrad.addColorStop(0.45, '#868d96');
          celikGrad.addColorStop(1, '#4c5158');
          ctx.fillStyle = celikGrad;
          ctx.strokeStyle = '#262321';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(4, -5);
          ctx.lineTo(-24, -12);
          ctx.quadraticCurveTo(-36, 0, -22, 12);
          ctx.lineTo(4, 5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Keskin metal parlama kenarı
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-22, -10);
          ctx.quadraticCurveTo(-32, -1, -21, 9);
          ctx.stroke();

          // Kürek içindeki gerçekçi toprak topakları
          if (toprakTasiyor) {
            ctx.fillStyle = '#5b3a24';
            ctx.beginPath();
            ctx.moveTo(-24, -4);
            ctx.quadraticCurveTo(-15, -20, -2, -4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#382113';
            topakYolu(ctx, 5);
            ctx.fill();
            ctx.save();
            ctx.translate(-15, -9);
            ctx.fillStyle = '#734b30';
            topakYolu(ctx, 4.5);
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }

        // Savrulan toprak topakları ve toz bulutları
        for (let i = parcalar.length - 1; i >= 0; i--) {
          const p = parcalar[i];
          p.omur += dt;
          if (p.omur >= p.maxOmur) {
            parcalar.splice(i, 1);
            continue;
          }
          const tOran = p.omur / p.maxOmur;
          if (p.tozMu) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const r = p.boyut * (0.7 + tOran * 1.2);
            const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
            g.addColorStop(0, `rgba(128, 92, 66, ${((1 - tOran) * 0.38).toFixed(3)})`);
            g.addColorStop(1, 'rgba(128, 92, 66, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.vy += 760 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.aci += p.donus * dt;
            ctx.save();
            ctx.globalAlpha = 1 - tOran;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.aci);
            ctx.fillStyle = p.renk;
            topakYolu(ctx, p.boyut);
            ctx.fill();
            ctx.restore();
          }
        }

        raf = requestAnimationFrame(cizToprak);
      };

      raf = requestAnimationFrame(cizToprak);
    } else {
      // ─── 3. 3B KAPTAN GERÇEKÇİ ORGANİK ATIKLAR DÖKÜLÜR VE KOMPOST YIĞINI BÜYÜR ───
      const atiklar: OrganikAtik[] = [];
      const buharlar: Buhar[] = [];
      let eklemeBirikim = 0;
      let buharBirikim = 0;
      let sayac = 0;
      const turler: OrganikAtik['tur'][] = ['yaprak', 'domates', 'havuc', 'posa', 'kabuk', 'yaprak', 'posa'];

      const tepeGirinti = Array.from({ length: 19 }, (_, i) => {
        const u = i / 18;
        return Math.max(0, Math.sin(u * Math.PI) * (1 + Math.sin(i * 3.1) * 0.08));
      });

      const cizKompost = (simdi: number) => {
        const gecen = (simdi - baslangic) / 1000;
        const dt = Math.min((simdi - oncekiZaman) / 1000, 0.05);
        oncekiZaman = simdi;

        const hedef = Math.min(0.95, oranRef.current / 100);
        gorunenOran += (hedef - gorunenOran) * Math.min(1, dt * 3.8);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const zeminY = h - 24;
        sahneZeminiCiz(ctx, w, h, zeminY);

        const kapX = Math.max(72, w * 0.25);
        const kapY = 58;
        const hedefX = Math.min(w - 86, w * 0.6);

        const maxH = Math.min(78, h * 0.44);
        const yiginH = Math.max(5, maxH * gorunenOran);
        const yiginYariW = Math.min(125, w * 0.31) * (0.55 + 0.45 * gorunenOran);

        const golge = ctx.createRadialGradient(
          hedefX,
          zeminY + 4,
          10,
          hedefX,
          zeminY + 4,
          yiginYariW * 1.15,
        );
        golge.addColorStop(0, 'rgba(28, 20, 14, 0.25)');
        golge.addColorStop(1, 'rgba(28, 20, 14, 0)');
        ctx.fillStyle = golge;
        ctx.fillRect(hedefX - yiginYariW * 1.2, zeminY - 6, yiginYariW * 2.4, 22);

        // Aktif komposttan yükselen hafif ılık buhar izleri
        buharBirikim += dt;
        if (gorunenOran > 0.22 && buharBirikim > 0.35) {
          buharBirikim = 0;
          buharlar.push({
            x: hedefX + (Math.random() - 0.5) * yiginYariW * 0.7,
            y: zeminY - yiginH * 0.85,
            faz: Math.random() * Math.PI * 2,
            omur: 0,
            maxOmur: 1.6,
            yaricap: 6 + Math.random() * 6,
          });
        }
        for (let i = buharlar.length - 1; i >= 0; i--) {
          const b = buharlar[i];
          b.omur += dt;
          if (b.omur >= b.maxOmur) {
            buharlar.splice(i, 1);
            continue;
          }
          const tOran = b.omur / b.maxOmur;
          const bx = b.x + Math.sin(gecen * 2.4 + b.faz) * 8;
          const by = b.y - tOran * 34;
          const r = b.yaricap * (0.8 + tOran * 1.1);
          const g = ctx.createRadialGradient(bx, by, 1, bx, by, r);
          g.addColorStop(0, `rgba(255, 250, 240, ${(Math.sin(tOran * Math.PI) * 0.32).toFixed(3)})`);
          g.addColorStop(1, 'rgba(255, 250, 240, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Büyüyen kompost yığını
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(hedefX - yiginYariW, zeminY);
        for (let i = 0; i < tepeGirinti.length; i++) {
          const u = i / (tepeGirinti.length - 1);
          ctx.lineTo(hedefX - yiginYariW + u * yiginYariW * 2, zeminY - tepeGirinti[i] * yiginH);
        }
        ctx.lineTo(hedefX + yiginYariW, zeminY);
        ctx.closePath();

        const kompostGrad = ctx.createLinearGradient(
          hedefX - yiginYariW * 0.5,
          zeminY - yiginH,
          hedefX + yiginYariW * 0.5,
          zeminY,
        );
        kompostGrad.addColorStop(0, '#66432b');
        kompostGrad.addColorStop(0.5, '#472c1a');
        kompostGrad.addColorStop(1, '#26170d');
        ctx.fillStyle = kompostGrad;
        ctx.fill();

        ctx.clip();
        for (let i = 0; i < 34; i++) {
          const ux = ((i * 29 + 5) % 100) / 100;
          const uv = ((i * 47 + 13) % 100) / 100;
          const px = hedefX - yiginYariW * 0.8 + ux * yiginYariW * 1.6;
          const py = zeminY - 4 - uv * yiginH * 0.88;
          ctx.fillStyle =
            i % 4 === 0
              ? '#2e7d32'
              : i % 4 === 1
                ? '#c9381e'
                : i % 4 === 2
                  ? '#c97428'
                  : '#1c140e';
          ctx.beginPath();
          ctx.ellipse(px, py, i % 4 === 3 ? 2 : 4.2, i % 4 === 3 ? 1.8 : 2.3, i, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Kaptan yeni organik atıklar dök
        eklemeBirikim += dt;
        while (eklemeBirikim > 0.05) {
          eklemeBirikim -= 0.05;
          const parcaTuru = turler[sayac % turler.length];
          sayac += 1;
          atiklar.push({
            x: kapX + 28 + (Math.random() - 0.5) * 10,
            y: kapY + 10 + (Math.random() - 0.5) * 9,
            vx: 72 + Math.random() * 64,
            vy: 25 + Math.random() * 48,
            boyut: parcaTuru === 'posa' ? 2 + Math.random() * 2.5 : 7 + Math.random() * 4.5,
            aci: Math.random() * Math.PI * 2,
            donus: (Math.random() - 0.5) * 7,
            omur: 0,
            maxOmur: 1.35,
            tur: parcaTuru,
            ton: sayac % 2,
          });
        }

        // Dökülen organik parçaları çiz
        for (let i = atiklar.length - 1; i >= 0; i--) {
          const p = atiklar[i];
          p.omur += dt;
          p.vy += 450 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.aci += p.donus * dt;

          if (p.y >= zeminY - yiginH * 0.5 || p.omur >= p.maxOmur) {
            atiklar.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.aci);
          if (p.tur === 'yaprak') {
            const b = p.boyut;
            ctx.fillStyle = p.ton === 0 ? '#3a8f3e' : '#2e7d32';
            ctx.beginPath();
            ctx.moveTo(-b, 0);
            ctx.quadraticCurveTo(0, -b * 0.85, b, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#1b5e20';
            ctx.beginPath();
            ctx.moveTo(-b, 0);
            ctx.quadraticCurveTo(0, b * 0.85, b, 0);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(246, 241, 231, 0.75)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(-b * 0.8, 0);
            ctx.lineTo(b * 0.8, 0);
            ctx.stroke();
          } else if (p.tur === 'domates') {
            const r = p.boyut * 0.82;
            ctx.fillStyle = '#b82914';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e0482e';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f6df9e';
            for (let k = 0; k < 4; k++) {
              const a = (k * Math.PI) / 2 + 0.4;
              ctx.beginPath();
              ctx.arc(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38, r * 0.14, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (p.tur === 'havuc') {
            const r = p.boyut * 0.65;
            ctx.fillStyle = '#c9651e';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e68c3a';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.tur === 'kabuk') {
            ctx.strokeStyle = p.ton === 0 ? '#2e7d32' : '#d48c28';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, p.boyut * 0.65, 0.15, Math.PI * 1.15);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.ton === 0 ? '#24160d' : '#4a2e1b';
            topakYolu(ctx, p.boyut);
            ctx.fill();
          }
          ctx.restore();
        }

        // 3B gölgeli metalik/emaye organik atık kovası
        const egim = 1.02 + Math.sin(gecen * 3.8) * 0.055;
        ctx.save();
        ctx.translate(kapX, kapY);
        ctx.rotate(egim);

        const kapGrad = ctx.createLinearGradient(-24, 0, 24, 0);
        kapGrad.addColorStop(0, '#143d18');
        kapGrad.addColorStop(0.32, '#3b8f40');
        kapGrad.addColorStop(0.55, '#2e7d32');
        kapGrad.addColorStop(1, '#123615');
        ctx.fillStyle = kapGrad;
        ctx.beginPath();
        ctx.moveTo(-24, -28);
        ctx.lineTo(24, -28);
        ctx.lineTo(17, 25);
        ctx.lineTo(-17, 25);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-21, -8);
        ctx.lineTo(21, -8);
        ctx.moveTo(-19, 8);
        ctx.lineTo(19, 8);
        ctx.stroke();

        ctx.fillStyle = '#123615';
        ctx.beginPath();
        ctx.ellipse(0, 25, 17, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1b1612';
        ctx.beginPath();
        ctx.ellipse(0, -28, 24, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const icDoluluk = Math.max(0.1, 1 - gorunenOran * 0.88);
        ctx.fillStyle = '#4f321e';
        ctx.beginPath();
        ctx.ellipse(0, -28 + (1 - icDoluluk) * 3, 21 * icDoluluk, 5.5 * icDoluluk, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#b4bac2';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -28, 24.5, 7.8, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#737982';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -24, 27, 0.15, Math.PI - 0.15);
        ctx.stroke();

        ctx.restore();

        raf = requestAnimationFrame(cizKompost);
      };

      raf = requestAnimationFrame(cizKompost);
    }

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [tur]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-aku-ink/15 bg-aku-sand shadow-sm">
      <canvas
        ref={kanvasRef}
        role="img"
        aria-label={ETIKET[tur]}
        className="block h-52 w-full sm:h-56"
      />
      <video
        key={tur}
        src={`/panel/bekleme/${tur}.mp4`}
        poster={`/panel/bekleme/${tur}.webp`}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
        onPlaying={() => setVideoHazir(true)}
        onError={() => setVideoHazir(false)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          videoHazir ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
