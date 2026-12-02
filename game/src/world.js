// Dunia Kebun Nusantara: bedengan, tanah, tanaman, musim, dan ekonomi kebun.
// Semua aturan ada di sini; renderer hanya melukis state, input hanya
// memanggil aksi. Tidak ada Math.random di sini — hujan diputuskan dari RNG
// yang di-seed, jadi dunia yang sama selalu memainkan hal yang sama.

import { BEDS, CAN, CROPS, POND, SEASONS, SOIL, STAGES, START, YEAR } from './config.js';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_DAY = 8;
export const EVENT_RAIN = 16;
export const EVENT_SEASON = 32;
export const EVENT_OVER = 64;
export const EVENT_BUY = 128;
export const EVENT_REFILL = 256;
export const EVENT_WILT = 512;
export const EVENT_DEATH = 1024;
export const EVENT_ERROR = 2048;

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / YEAR.daysPerSeason));
  return { ...SEASONS[index], index, dayInSeason: ((day - 1) % YEAR.daysPerSeason) + 1 };
}

/** Kotak satu bedengan ke-i (0..23) dalam koordinat layar. */
export function bedRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
  };
}

export function bedAt(x, y) {
  for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function pondHit(x, y) {
  return x >= POND.x && x < POND.x + POND.w && y >= POND.y && y < POND.y + POND.h;
}

/** Tahap tumbuh (0..3) satu bedengan dari progres harinya. */
export function stageOf(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop);
  if (bed.growth >= crop.days) return STAGES - 1;
  return Math.min(STAGES - 2, Math.floor((bed.growth / crop.days) * (STAGES - 1)));
}

export function createWorld(random) {
  const state = freshState();
  let events = 0;

  function freshState() {
    const beds = [];
    for (let i = 0; i < BEDS.cols * BEDS.rows; i += 1) {
      beds.push({ crop: null, growth: 0, moisture: 55, dryDays: 0, wilted: false });
    }
    return {
      day: 1,
      coins: START.coins,
      seeds: { ...START.seeds },
      harvest: {},
      beds,
      can: CAN.capacity,
      tool: 'can',
      over: null,
      rainToday: false,
      message: 'Selamat datang di kebunmu! Pilih benih, tanam, lalu siram.',
      floaters: [],
      rainDrops: [],
      gardener: { x: BEDS.x - 60, y: BEDS.y + BEDS.h * 2, tx: BEDS.x - 60, ty: BEDS.y + BEDS.h * 2, watering: 0 },
      planted: 0,
      watered: 0,
      harvested: 0,
      earned: 0,
      lost: 0,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(next)) state[key] = next[key];
    events = 0;
  }

  function floater(x, y, text, color) {
    // Satu bedengan bisa menerima dua floater dalam 1,4 detik (tanam lalu
    // siram langsung) — tumpuk ke bawah 20px per floater supaya teksnya
    // tidak saling menimpa; tumpukan dibatasi 3, yang tertua gugur dan
    // sisanya naik satu slot. `slot` dipakai renderer untuk posisi gambar.
    const same = state.floaters.filter((f) => f.x === x && f.y === y);
    if (same.length >= 3) {
      const oldest = same[0];
      state.floaters.splice(state.floaters.indexOf(oldest), 1);
      for (const f of same.slice(1)) f.slot -= 1;
    }
    const slot = Math.min(state.floaters.filter((f) => f.x === x && f.y === y).length, 2);
    state.floaters.push({ x, y, text, color: color ?? '#fff8d6', life: 1.4, slot });
    if (state.floaters.length > 24) state.floaters.shift();
  }

  function selectTool(tool) {
    state.tool = tool;
    return 0;
  }

  function buySeed(id) {
    const crop = cropById(id);
    if (!crop || state.over) return EVENT_ERROR;
    if (state.coins < crop.seedCost) {
      state.message = `Koin tidak cukup untuk benih ${crop.name} (butuh ${crop.seedCost}).`;
      return EVENT_ERROR;
    }
    state.coins -= crop.seedCost;
    state.seeds[id] = (state.seeds[id] ?? 0) + 1;
    state.message = `Membeli 1 benih ${crop.name} (${crop.seedCost} koin).`;
    return EVENT_BUY;
  }

  function plant(index) {
    const bed = state.beds[index];
    if (!bed || state.over) return EVENT_ERROR;
    const crop = cropById(state.tool);
    if (!crop) return EVENT_ERROR;
    if (bed.crop) {
      state.message = 'Bedengan ini sudah ditanami.';
      return EVENT_ERROR;
    }
    if ((state.seeds[crop.id] ?? 0) <= 0) {
      state.message = `Benih ${crop.name} habis — beli dulu di panel Benih.`;
      return EVENT_ERROR;
    }
    state.seeds[crop.id] -= 1;
    bed.crop = crop.id;
    bed.growth = 0;
    bed.dryDays = 0;
    bed.wilted = false;
    state.planted += 1;
    const r = bedRect(index);
    floater(r.x + r.w / 2, r.y + 14, `${crop.name} ditanam`, '#ffe9a8');
    state.message = `${crop.name} ditanam. Siram setiap hari supaya tumbuh (${crop.days} hari).`;
    moveGardenerTo(r.x + r.w / 2, r.y + r.h + 26);
    return EVENT_PLANT;
  }

  function water(index) {
    const bed = state.beds[index];
    if (!bed || state.over) return EVENT_ERROR;
    if (state.can < CAN.waterPerUse) {
      state.message = 'Gembor kosong! Klik kolam untuk mengisi air.';
      return EVENT_ERROR;
    }
    state.can -= CAN.waterPerUse;
    bed.moisture = Math.min(SOIL.max, bed.moisture + CAN.moisturePerUse);
    bed.dryDays = 0;
    bed.wilted = false;
    state.watered += 1;
    const r = bedRect(index);
    floater(r.x + r.w / 2, r.y + 14, '+air', '#9fd8ff');
    state.gardener.watering = 0.6;
    moveGardenerTo(r.x + r.w / 2, r.y + r.h + 26);
    return EVENT_WATER;
  }

  function harvest(index) {
    const bed = state.beds[index];
    if (!bed || state.over || !bed.crop) return EVENT_ERROR;
    if (stageOf(bed) < STAGES - 1) {
      state.message = 'Belum siap panen — tunggu sampai berbunga/berbuah penuh.';
      return EVENT_ERROR;
    }
    const crop = cropById(bed.crop);
    const season = seasonOf(state.day);
    const price = Math.round(crop.sell * (1 + season.priceBonus));
    state.coins += price;
    state.earned += price;
    state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + 1;
    state.harvested += 1;
    const r = bedRect(index);
    floater(r.x + r.w / 2, r.y + 14, `+${price} koin`, '#ffd94d');
    state.message = `Panen ${crop.name}! Dijual ${price} koin${season.priceBonus > 0 ? ' (harga panen +50%)' : ''}.`;
    bed.crop = null;
    bed.growth = 0;
    bed.dryDays = 0;
    bed.wilted = false;
    moveGardenerTo(r.x + r.w / 2, r.y + r.h + 26);
    return EVENT_HARVEST;
  }

  function refill() {
    if (state.over) return EVENT_ERROR;
    if (state.can >= CAN.capacity) {
      state.message = 'Gembor sudah penuh.';
      return EVENT_ERROR;
    }
    state.can = CAN.capacity;
    state.message = 'Gembor diisi penuh dari kolam.';
    return EVENT_REFILL;
  }

  function clickBed(index) {
    const bed = state.beds[index];
    if (!bed || state.over) return EVENT_ERROR;
    if (bed.crop && stageOf(bed) === STAGES - 1) return harvest(index);
    if (state.tool === 'can') return water(index);
    if (cropById(state.tool)) return plant(index);
    return EVENT_ERROR;
  }

  function moveGardenerTo(x, y) {
    state.gardener.tx = Math.max(60, Math.min(1220, x));
    state.gardener.ty = Math.max(150, Math.min(660, y));
  }

  /** Akhiri hari: hujan, tumbuh, layu, ganti musim, dan cek akhir tahun. */
  function nextDay() {
    if (state.over) return EVENT_ERROR;
    const season = seasonOf(state.day);
    const rains = random.next() < season.rainChance;
    state.rainToday = rains;
    let wiltedNow = 0;
    let diedNow = 0;
    for (const bed of state.beds) {
      if (rains) bed.moisture = SOIL.max;
      if (!bed.crop) {
        bed.moisture = Math.max(0, bed.moisture - season.dryRate);
        continue;
      }
      const crop = cropById(bed.crop);
      const wet = bed.moisture >= SOIL.dryThreshold;
      if (wet) {
        bed.growth += 1;
        if (season.id === crop.fav) bed.growth += 1;
        bed.dryDays = 0;
        bed.wilted = false;
      } else {
        bed.dryDays += 1;
        if (bed.dryDays === SOIL.wiltDays) {
          bed.wilted = true;
          wiltedNow += 1;
        }
        if (bed.dryDays >= SOIL.deathDays) {
          bed.crop = null;
          bed.growth = 0;
          bed.dryDays = 0;
          bed.wilted = false;
          diedNow += 1;
        }
      }
      bed.moisture = Math.max(0, bed.moisture - season.dryRate);
    }
    state.day += 1;
    let out = EVENT_DAY;
    if (rains) {
      out |= EVENT_RAIN;
      state.message = 'Hujan turun semalaman — semua bedengan basah kuyup!';
    } else if (wiltedNow > 0) {
      out |= EVENT_WILT;
      state.message = `${wiltedNow} tanaman layu karena kering. Siram segera!`;
    } else if (diedNow > 0) {
      out |= EVENT_DEATH;
      state.message = `${diedNow} tanaman mati kekeringan.`;
    } else {
      state.message = season.blurb;
    }
    if (state.day > YEAR.totalDays) {
      state.over = state.coins >= YEAR.winCoins ? 'win' : 'lose';
      state.day = YEAR.totalDays;
      out |= EVENT_OVER;
      return out;
    }
    const next = seasonOf(state.day);
    if (next.index !== season.index) {
      out |= EVENT_SEASON;
      state.message = `Musim berganti: ${next.name}! ${next.blurb}`;
    }
    state.lost = diedNow;
    return out;
  }

  function score() {
    return state.coins + state.harvested * 5 + state.planted * 2;
  }

  /** Hujan visual: tetes jatuh selama 2 detik setelah hari hujan. */
  function spawnRain() {
    state.rainDrops = [];
    for (let i = 0; i < 90; i += 1) {
      state.rainDrops.push({ x: random.next() * 1280, y: random.next() * 720, speed: 520 + random.next() * 260 });
    }
  }

  function step(dt) {
    const g = state.gardener;
    const dx = g.tx - g.x;
    const dy = g.ty - g.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      const speed = 260 * dt;
      const move = Math.min(d, speed);
      g.x += (dx / d) * move;
      g.y += (dy / d) * move;
    }
    if (g.watering > 0) g.watering = Math.max(0, g.watering - dt);
    for (const f of state.floaters) f.life -= dt;
    state.floaters = state.floaters.filter((f) => f.life > 0);
    if (state.rainToday && state.rainDrops.length > 0) {
      for (const drop of state.rainDrops) {
        drop.y += drop.speed * dt;
        if (drop.y > 720) {
          drop.y = -12;
          drop.x = random.next() * 1280;
        }
      }
    }
    return 0;
  }

  return {
    state,
    reset,
    selectTool,
    buySeed,
    plant,
    water,
    harvest,
    refill,
    clickBed,
    nextDay,
    score,
    stageOf,
    spawnRain,
    step,
    takeEvents() {
      const taken = events;
      events = 0;
      return taken;
    },
    act(fn) {
      const result = fn();
      events |= result;
      return result;
    },
  };
}
