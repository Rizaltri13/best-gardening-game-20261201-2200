// Input Kebun Nusantara: mouse dan keyboard.
// Klik bedengan menanam/menyiram/memanen menurut alat yang dipilih; klik
// panel benih memilih benih atau membelinya; klik kolam mengisi gembor.
// Keyboard: 1-6 pilih benih, Q gembor, N akhiri hari, R isi gembor,
// Enter mulai/ulang, P jeda, M bisu. Semua aksi diteruskan sebagai fungsi
// yang sama bentuknya dengan yang dipakai autopilot tangkapan layar.

import { BUY_BTN, CAN_ROW, CROPS, NEXT_DAY_BTN, SEED_ROWS } from './config.js';
import { bedAt, pondHit } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_NEXT_DAY = 2;
export const ACTION_REFILL = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;
export const ACTION_RESTART = 32;
export const ACTION_SELECT_CAN = 64;
export const ACTION_SELECT_SEED = 128;

export function createInput(canvas) {
  let queue = [];
  let mouse = { x: 0, y: 0, inside: false };
  const keys = new Set();

  function seedRowAt(x, y) {
    if (x < SEED_ROWS.x || x >= SEED_ROWS.x + SEED_ROWS.w) return -1;
    const rel = y - SEED_ROWS.y;
    if (rel < 0) return -1;
    const stride = SEED_ROWS.h + SEED_ROWS.gap;
    const row = Math.floor(rel / stride);
    if (row < 0 || row >= CROPS.length) return -1;
    if (rel - row * stride >= SEED_ROWS.h) return -1;
    return row;
  }

  function buyHit(x, y, row) {
    const rowY = SEED_ROWS.y + row * (SEED_ROWS.h + SEED_ROWS.gap);
    const bx = SEED_ROWS.x + SEED_ROWS.w - BUY_BTN.w - 8;
    const by = rowY + SEED_ROWS.h - BUY_BTN.h - 6;
    return x >= bx && x < bx + BUY_BTN.w && y >= by && y < by + BUY_BTN.h;
  }

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function onClick(event) {
    const p = canvasPos(event);
    mouse = { ...p, inside: true };
    queue.push({ type: 'click', x: p.x, y: p.y });
  }

  function onMove(event) {
    const p = canvasPos(event);
    mouse = { ...p, inside: true };
  }

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    keys.add(key);
    if (key === 'enter' || key === ' ') queue.push({ type: 'action', action: ACTION_CONFIRM });
    else if (key === 'n') queue.push({ type: 'action', action: ACTION_NEXT_DAY });
    else if (key === 'r') queue.push({ type: 'action', action: ACTION_REFILL });
    else if (key === 'p') queue.push({ type: 'action', action: ACTION_PAUSE });
    else if (key === 'm') queue.push({ type: 'action', action: ACTION_MUTE });
    else if (key === 'q' || key === '0') queue.push({ type: 'action', action: ACTION_SELECT_CAN });
    else if (key >= '1' && key <= '6') {
      queue.push({ type: 'action', action: ACTION_SELECT_SEED, seed: CROPS[Number(key) - 1].id });
    }
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);

  return {
    get mouse() {
      return mouse;
    },
    /** Ambil antrean klik/aksi sejak panggilan terakhir. */
    takeQueue() {
      const taken = queue;
      queue = [];
      return taken;
    },
    /**
     * Terjemahkan satu klik menjadi aksi dunia: kembalikan objek yang
     * dipakai main.js — { bed } | { seedRow } | { buy } | { can } |
     * { pond } | { nextDay } | null (klik kosong).
     */
    classifyClick(x, y) {
      if (x >= CAN_ROW.x && x < CAN_ROW.x + CAN_ROW.w && y >= CAN_ROW.y && y < CAN_ROW.y + CAN_ROW.h) {
        return { can: true };
      }
      const row = seedRowAt(x, y);
      if (row >= 0) {
        if (buyHit(x, y, row)) return { buy: CROPS[row].id };
        return { seedRow: CROPS[row].id };
      }
      if (x >= NEXT_DAY_BTN.x && x < NEXT_DAY_BTN.x + NEXT_DAY_BTN.w && y >= NEXT_DAY_BTN.y && y < NEXT_DAY_BTN.y + NEXT_DAY_BTN.h) {
        return { nextDay: true };
      }
      if (pondHit(x, y)) return { pond: true };
      const bed = bedAt(x, y);
      if (bed >= 0) return { bed };
      return null;
    },
  };
}
