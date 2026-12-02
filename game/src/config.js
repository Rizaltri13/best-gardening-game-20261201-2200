// KEBUN NUSANTARA — Empat Musim.
// Semua angka tuning, tanaman, dan musim di satu tempat. Kebunnya satu
// layar tetap 1280x720: tidak ada kamera, tidak ada aturan yang bergantung
// pada ukuran jendela, jadi tangkapan layar selalu membingkai kebun yang sama.

export const VIEW = { width: 1280, height: 720 };

/** Langkah simulasi tetap, dalam detik: 60 update per detik. */
export const STEP = 1 / 60;

/** Satu musim 7 hari; setahun 4 musim, 28 hari. Menang bila koin mencapai target di akhir hari ke-28. */
export const YEAR = { daysPerSeason: 7, seasons: 4, totalDays: 28, winCoins: 400 };

/** Musim di Nusantara: hujan menyiram gratis, kemarau mengeringkan tanah, panen menaikkan harga jual. */
export const SEASONS = [
  { id: 'hujan', name: 'Musim Hujan', short: 'HUJAN', color: '#3f7fb8', sky: '#bcd8ea', rainChance: 1.0, dryRate: 0, priceBonus: 0, blurb: 'Hujan menyiram semua bedengan setiap pagi.' },
  { id: 'pancaroba', name: 'Musim Pancaroba', short: 'PANCAROBA', color: '#7a9a4d', sky: '#d8e2b8', rainChance: 0.45, dryRate: 25, priceBonus: 0, blurb: 'Hujan kadang datang, kadang tidak. Siram yang kering.' },
  { id: 'kemarau', name: 'Musim Kemarau', short: 'KEMARAU', color: '#c98a2e', sky: '#f2dfae', rainChance: 0.0, dryRate: 50, priceBonus: 0, blurb: 'Tanah cepat kering. Air adalah segalanya.' },
  { id: 'panen', name: 'Musim Panen', short: 'PANEN', color: '#b8543f', sky: '#f6cfa8', rainChance: 0.25, dryRate: 25, priceBonus: 0.5, blurb: 'Pasar ramai! Harga jual panen naik 50%.' },
];

/**
 * Tanaman: tiap tanaman punya jadwal panennya sendiri, harga benih dan jual,
 * musim favorit (tumbuh 1 tahap ekstra per hari bila ditanam di musim itu),
 * dan warna khas tiap tahap tumbuhnya.
 */
export const CROPS = [
  { id: 'wortel', name: 'Wortel', days: 3, seedCost: 5, sell: 14, fav: 'pancaroba', color: '#e07b39', leaf: '#4d8a3a', emoji: '🥕' },
  { id: 'tomat', name: 'Tomat', days: 4, seedCost: 8, sell: 22, fav: 'hujan', color: '#d94f3d', leaf: '#3f7a33', emoji: '🍅' },
  { id: 'padi', name: 'Padi', days: 4, seedCost: 6, sell: 18, fav: 'hujan', color: '#e8c85a', leaf: '#7aa03a', emoji: '🌾' },
  { id: 'cabai', name: 'Cabai', days: 5, seedCost: 10, sell: 30, fav: 'kemarau', color: '#c22f2f', leaf: '#2f6b2a', emoji: '🌶️' },
  { id: 'matahari', name: 'Bunga Matahari', days: 5, seedCost: 9, sell: 26, fav: 'panen', color: '#f2b705', leaf: '#4d7a2e', emoji: '🌻' },
  { id: 'jagung', name: 'Jagung', days: 6, seedCost: 12, sell: 38, fav: 'kemarau', color: '#f2d13d', leaf: '#5d8a2e', emoji: '🌽' },
];

/** Tahap tumbuh: 0 benih, 1 tunas, 2 tumbuh, 3 siap panen. */
export const STAGES = 4;
export const STAGE_NAMES = ['Benih', 'Tunas', 'Tumbuh', 'Siap Panen'];

/** Bedengan: 6 kolom x 4 baris. */
export const BEDS = { cols: 6, rows: 4, x: 236, y: 118, w: 158, h: 108, gapX: 10, gapY: 12 };

/** Kolam di sudut kebun: klik untuk mengisi ulang gembor. */
export const POND = { x: 1064, y: 600, w: 190, h: 100 };

/** Gembor: kapasitas air, sekali siram memakai 1 air dan menambah kelembapan tanah. */
export const CAN = { capacity: 10, waterPerUse: 1, moisturePerUse: 60 };

/** Tanah: kelembapan 0-100. Di bawah 25 tanaman tidak tumbuh; 2 hari kering berturut-turut layu, 3 hari mati. */
export const SOIL = { max: 100, dryThreshold: 25, wiltDays: 2, deathDays: 3 };

export const START = { coins: 60, seeds: { wortel: 3, tomat: 2, padi: 2, cabai: 1, matahari: 1, jagung: 1 } };

/** Bintang di layar menang: koin akhir 400 / 600 / 900. */
export const STARS = [400, 600, 900];

/** Kunci penyimpanan skor terbaik di localStorage. */
export const BEST_KEY = 'kebun-nusantara-best';

/** Panel kiri: daftar benih + hasil panen. */
export const PANEL = { x: 12, y: 76, w: 212, h: 624 };
/** Baris gembor di atas panel benih (klik = pilih gembor). */
export const CAN_ROW = { x: 12, y: 76, w: 212, h: 40 };
/** Baris benih: mulai di bawah baris gembor, 6 baris. */
export const SEED_ROWS = { x: 12, y: 130, w: 212, h: 54, gap: 4 };
/** Tombol beli di tiap baris benih (kanan). */
export const BUY_BTN = { w: 52, h: 24 };
/** Strip bawah: pesan + tombol akhiri hari. */
export const NEXT_DAY_BTN = { x: 625, y: 644, w: 220, h: 48 };
export const MESSAGE = { x: 236, y: 600, w: 800, h: 36 };

/** Warna tanah menurut kelembapan: kering pucat, lembap cokelat gelap. */
export function soilColor(moisture) {
  if (moisture >= 70) return '#5a3d22';
  if (moisture >= 40) return '#6e4a28';
  if (moisture >= 25) return '#8a6136';
  return '#b08a52';
}
