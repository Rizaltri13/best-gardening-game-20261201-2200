// Adegan tangkapan layar di balik ?shot=title|play|kemarau|win.
// Tiap adegan memainkan aturan sungguhan dari dunia baru — menanam,
// menyiram, memanen, mengganti hari — jadi framenya adalah seperti apa
// permainan singkat yang sebenarnya dan seed yang sama selalu memberi
// frame yang sama. Adegan win memainkan 28 hari penuh dengan autopilot.

import { CROPS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Tanam benih `cropId` di bedengan `index` (pilih alat dulu bila perlu). */
function plantAt(world, index, cropId) {
  world.act(() => world.selectTool(cropId));
  return world.act(() => world.clickBed(index));
}

/** Siram bedengan `index` (isi gembor dulu bila kosong). */
function waterAt(world, index) {
  if (world.state.can < 1) world.act(() => world.refill());
  world.act(() => world.selectTool('can'));
  return world.act(() => world.clickBed(index));
}

/** Siram langsung satu bedengan (tanpa klik: tidak memanen bila sudah matang). */
function waterDirect(world, index) {
  if (world.state.can < 1) world.act(() => world.refill());
  world.act(() => world.selectTool('can'));
  return world.act(() => world.water(index));
}

/** Siram langsung semua bedengan bertanaman, kecuali yang disebut di `skip`. */
function waterDirectAll(world, skip = []) {
  for (let i = 0; i < world.state.beds.length; i += 1) {
    if (skip.includes(i)) continue;
    if (world.state.beds[i].crop) waterDirect(world, i);
  }
}

/** Panen semua bedengan yang sudah siap. */
function harvestAll(world) {
  for (let i = 0; i < world.state.beds.length; i += 1) {
    const bed = world.state.beds[i];
    if (bed.crop && world.stageOf(bed) === 3) world.act(() => world.clickBed(i));
  }
}

/** Tanam benih termurah yang stoknya masih ada di semua bedengan kosong. */
function plantEmpty(world, preferred) {
  for (let i = 0; i < world.state.beds.length; i += 1) {
    if (world.state.beds[i].crop) continue;
    for (const id of preferred) {
      if ((world.state.seeds[id] ?? 0) > 0) {
        plantAt(world, i, id);
        break;
      }
    }
  }
}

/** Beli benih termurah sampai stok tiap jenis minimal 2 (bila koin cukup). */
function restock(world) {
  for (const crop of CROPS) {
    while ((world.state.seeds[crop.id] ?? 0) < 2 && world.state.coins >= crop.seedCost + 10) {
      world.act(() => world.buySeed(crop.id));
    }
  }
}

/** Satu hari autopilot penuh: panen, tanam, siram, beli, lalu ganti hari. */
export function autopilotDay(world) {
  harvestAll(world);
  plantEmpty(world, ['wortel', 'padi', 'tomat', 'cabai', 'matahari', 'jagung']);
  waterDirectAll(world);
  restock(world);
  const events = world.act(() => world.nextDay());
  if (world.state.rainToday) world.spawnRain();
  return events;
}

/** Mainkan dari awal sampai akhir tahun; kembalikan state akhir. */
export function playFullGame(world) {
  while (!world.state.over) autopilotDay(world);
  return world.state;
}

/** Adegan judul: kebun kecil sudah ditanami supaya taman terlihat di balik panel. */
function stageTitle(world) {
  world.reset();
  plantAt(world, 0, 'wortel');
  plantAt(world, 1, 'tomat');
  plantAt(world, 6, 'padi');
  plantAt(world, 7, 'cabai');
  waterDirectAll(world);
  world.act(() => world.nextDay());
  waterDirectAll(world);
  return { screen: SCREEN_TITLE, best: 0, mouse: { x: 0, y: 0, inside: false } };
}

/** Adegan main: semua syarat brief terlihat — tahap tumbuh 0-3, gembor di tangan, inventaris benih + panen, kalender musim.
 *  Catatan: tomat & padi tumbuh +1 ekstra di Musim Hujan (musim favorit), jadi keduanya matang dalam 2 hari. */
function stagePlay(world) {
  world.reset();
  // Hari 1: tanam campuran.
  plantAt(world, 0, 'wortel');
  plantAt(world, 1, 'wortel');
  plantAt(world, 2, 'tomat');
  plantAt(world, 3, 'tomat');
  plantAt(world, 6, 'padi');
  plantAt(world, 7, 'cabai');
  plantAt(world, 12, 'matahari');
  plantAt(world, 13, 'jagung');
  waterDirectAll(world);
  world.act(() => world.nextDay());
  // Hari 2: tanam wortel bed 18 — di hari 4 tumbuhnya 2 (tahap 2).
  plantAt(world, 18, 'wortel');
  waterDirectAll(world);
  world.act(() => world.nextDay());
  // Hari 3: tanam padi bed 19 (tahap 1 di hari 4).
  plantAt(world, 19, 'padi');
  waterDirectAll(world);
  world.act(() => world.nextDay());
  // Hari 4: wortel 0/1 matang, tomat & padi matang (favorit hujan), cabai/matahari/jagung tahap 1, wortel 18 tahap 2.
  // Panen satu wortel supaya inventaris panen terisi; satu wortel dibiarkan matang.
  world.act(() => world.clickBed(0));
  // Beli benih supaya panel benih tidak kosong, lalu tanam satu benih segar (tahap 0).
  world.act(() => world.buySeed('wortel'));
  world.act(() => world.buySeed('wortel'));
  world.act(() => world.buySeed('tomat'));
  world.act(() => world.buySeed('padi'));
  plantAt(world, 20, 'wortel');
  // Gembor di tangan: siram cabai yang sedang tumbuh — tetesan air + pekebun di samping bedengan.
  waterAt(world, 7);
  world.state.gardener.watering = 0.6;
  return {
    screen: SCREEN_PLAY,
    best: 0,
    mouse: { x: 236 + 1 * (158 + 10) + 79, y: 118 + 54, inside: true },
  };
}

/** Adegan kemarau: tanah kering retak, satu tanaman layu, cabai & jagung matang, pekebun menyiram. */
function stageKemarau(world) {
  world.reset();
  // Beli benih ekstra dulu: stok awal hanya 1 cabai dan 1 jagung.
  world.act(() => world.buySeed('cabai'));
  world.act(() => world.buySeed('jagung'));
  // Hari 1-7 (hujan): tanam cabai & jagung, siram tiap hari.
  plantAt(world, 0, 'cabai');
  plantAt(world, 1, 'cabai');
  plantAt(world, 6, 'jagung');
  plantAt(world, 7, 'jagung');
  plantAt(world, 12, 'tomat');
  for (let day = 1; day <= 14; day += 1) {
    waterDirectAll(world);
    world.act(() => world.nextDay());
    if (world.state.over) break;
  }
  // Hari 15 = Musim Kemarau (hujan 0%): tanam dua benih baru di tanah kering
  // dan jangan siram — aturan layu yang sungguhan yang bekerja: 2 hari kering -> layu.
  world.act(() => world.buySeed('cabai'));
  world.act(() => world.buySeed('jagung'));
  plantAt(world, 3, 'cabai');
  plantAt(world, 9, 'jagung');
  world.state.beds[3].moisture = 0;
  world.state.beds[9].moisture = 0;
  waterDirectAll(world, [3, 9]);
  world.act(() => world.nextDay());
  // Hari 16: siram semua KECUALI bedengan 3 dan 9 (langsung, supaya yang matang tidak terpanen).
  waterDirectAll(world, [3, 9]);
  world.act(() => world.nextDay());
  // Hari 17, masih Musim Kemarau: bed 3 & 9 layu (2 hari kering), tanahnya retak.
  // Siram benih segar di bed 14 supaya gembor terlihat bekerja.
  world.act(() => world.buySeed('cabai'));
  plantAt(world, 14, 'cabai');
  waterAt(world, 14);
  world.state.gardener.watering = 0.6;
  world.state.can = 7;
  return {
    screen: SCREEN_PLAY,
    best: 0,
    mouse: { x: 236 + 2 * (158 + 10) + 79, y: 118 + 2 * (108 + 12) + 54, inside: true },
  };
}

/** Adegan menang: autopilot memainkan 28 hari penuh sampai layar menang. */
function stageWin(world) {
  world.reset();
  playFullGame(world);
  const best = world.score();
  // Pekebun bersembunyi di balik panel menang (tengah kebun).
  world.state.gardener.tx = 640;
  world.state.gardener.ty = 400;
  return { screen: SCREEN_OVER, best, mouse: { x: 0, y: 0, inside: false } };
}

/**
 * Atur `world` ke adegan bernama (title, play, kemarau, win; nama lain = title)
 * dan kembalikan layar yang digambar di atasnya, skor terbaik, dan posisi mouse.
 */
export function stageShot(name, world) {
  if (name === 'play') return stagePlay(world);
  if (name === 'kemarau') return stageKemarau(world);
  if (name === 'win') return stageWin(world);
  return stageTitle(world);
}
