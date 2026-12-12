interface KareSeti {
  kareler: HTMLImageElement[];
  hazir: boolean[];
  /** Yüklenen veya hata veren kare sayısı */
  biten: number;
}

/**
 * Sahne karelerini yükler ve bellekte tutar.
 * `pencere()` ile verilen sahneler yüklenir, geri kalanı bırakılır.
 */
export class KareDeposu {
  private setler = new Map<number, KareSeti>();

  constructor(
    private kareSayisi: (sahne: number) => number,
    private yol: (sahne: number, kare: number) => string,
    private degisti: (sahne: number) => void,
  ) {}

  pencere(tut: number[]) {
    for (const i of [...this.setler.keys()]) {
      if (!tut.includes(i)) this.birak(i);
    }
    for (const i of tut) {
      if (!this.setler.has(i)) this.yukle(i);
    }
  }

  private yukle(i: number) {
    const n = this.kareSayisi(i);
    if (n <= 0) return;
    const set: KareSeti = { kareler: [], hazir: new Array<boolean>(n).fill(false), biten: 0 };
    this.setler.set(i, set);
    for (let k = 0; k < n; k++) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        set.hazir[k] = true;
        set.biten++;
        this.degisti(i);
      };
      img.onerror = () => {
        set.biten++;
        this.degisti(i);
      };
      img.src = this.yol(i, k);
      set.kareler.push(img);
    }
  }

  private birak(i: number) {
    const set = this.setler.get(i);
    if (!set) return;
    for (const img of set.kareler) {
      img.onload = null;
      img.onerror = null;
      img.src = '';
    }
    this.setler.delete(i);
  }

  /** İstenen kare hazır değilse en yakın hazır kareyi verir. */
  al(i: number, k: number): HTMLImageElement | null {
    const set = this.setler.get(i);
    if (!set) return null;
    const n = set.kareler.length;
    for (let d = 0; d < n; d++) {
      if (k - d >= 0 && set.hazir[k - d]) return set.kareler[k - d];
      if (k + d < n && set.hazir[k + d]) return set.kareler[k + d];
    }
    return null;
  }

  durum(i: number): { biten: number; toplam: number; ilkHazir: boolean } {
    const set = this.setler.get(i);
    if (!set) return { biten: 0, toplam: this.kareSayisi(i), ilkHazir: false };
    return { biten: set.biten, toplam: set.kareler.length, ilkHazir: set.hazir[0] };
  }

  bosalt() {
    for (const i of [...this.setler.keys()]) this.birak(i);
  }
}
