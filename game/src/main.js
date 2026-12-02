// Boot dan satu loop Kebun Nusantara: input dibaca tiap frame, dunia maju
// dalam langkah tetap 1/60 detik, dan renderer melukis apa yang ada. Game
// berpindah antar layar: judul, main, jeda, dan selesai (menang/kalah).
//
// ?seed=N menetapkan pola hujan. ?shot=title|play|kemarau|win (dengan
// &seed=N) menggelar adegan itu, melukisnya dua kali, lalu menandai
// window.__shotReady untuk tangkapan layar.

import { BEST_KEY, STEP, VIEW, YEAR } from './config.js';
import { createRandom } from './random.js';
import { createWorld, bedAt, EVENT_BUY, EVENT_DAY, EVENT_ERROR, EVENT_HARVEST, EVENT_OVER, EVENT_PLANT, EVENT_RAIN, EVENT_REFILL, EVENT_SEASON, EVENT_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_NEXT_DAY, ACTION_PAUSE, ACTION_REFILL, ACTION_SELECT_CAN, ACTION_SELECT_SEED, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createAudio } from './audio.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
// Backing store tetap 1280x720 (area logis); CSS merentangkannya ke jendela.
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

let screen = SCREEN_TITLE;
let best = readBest();
let paused = false;
let muted = false;
let lastTime = 0;
let accumulator = 0;

/** Aksi pemain tertunda sampai langkah simulasi pertama frame itu berjalan. */
let pendingActions = [];

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Penyimpanan bisa mati (jendela privat): skor terbaik hanya bertahan kunjungan ini.
  }
}

function playSound(events) {
  if (events & EVENT_PLANT) audio.plant();
  if (events & EVENT_WATER) audio.water();
  if (events & EVENT_HARVEST) audio.harvest();
  if (events & EVENT_BUY) audio.buy();
  if (events & EVENT_REFILL) audio.refill();
  if (events & EVENT_DAY) audio.day();
  if (events & EVENT_RAIN) audio.rain();
  if (events & EVENT_SEASON) audio.season();
  if (events & EVENT_ERROR) audio.error();
  if (events & EVENT_OVER) {
    if (world.state.over === 'win') audio.win();
    else audio.lose();
  }
}

function doAction(action) {
  let events = 0;
  if (action.type === 'click') {
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
      return 0;
    }
    if (screen === SCREEN_OVER) {
      world.reset();
      screen = SCREEN_TITLE;
      return 0;
    }
    if (screen === SCREEN_PAUSED) {
      paused = false;
      screen = SCREEN_PLAY;
      return 0;
    }
    const hit = input.classifyClick(action.x, action.y);
    if (!hit) return 0;
    if (hit.can) events = world.act(() => world.selectTool('can'));
    else if (hit.seedRow) events = world.act(() => world.selectTool(hit.seedRow));
    else if (hit.buy) events = world.act(() => world.buySeed(hit.buy));
    else if (hit.pond) events = world.act(() => world.refill());
    else if (hit.nextDay) events = endDay();
    else if (hit.bed !== undefined) events = world.act(() => world.clickBed(hit.bed));
    return events;
  }
  // Aksi keyboard.
  if (action.action === ACTION_CONFIRM) {
    audio.unlock();
    if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
    else if (screen === SCREEN_OVER) {
      world.reset();
      screen = SCREEN_TITLE;
    } else if (screen === SCREEN_PAUSED) {
      paused = false;
      screen = SCREEN_PLAY;
    }
    return 0;
  }
  if (screen !== SCREEN_PLAY) return 0;
  if (action.action === ACTION_NEXT_DAY) return endDay();
  if (action.action === ACTION_REFILL) return world.act(() => world.refill());
  if (action.action === ACTION_SELECT_CAN) return world.act(() => world.selectTool('can'));
  if (action.action === ACTION_SELECT_SEED) return world.act(() => world.selectTool(action.seed));
  if (action.action === ACTION_PAUSE) {
    paused = true;
    screen = SCREEN_PAUSED;
    return 0;
  }
  if (action.action === ACTION_MUTE) {
    muted = audio.toggleMute();
    return 0;
  }
  return 0;
}

function endDay() {
  const events = world.act(() => world.nextDay());
  if (world.state.rainToday) world.spawnRain();
  if (events & EVENT_OVER) {
    screen = SCREEN_OVER;
    const score = world.score();
    if (score > best) {
      best = score;
      saveBest(score);
    }
  }
  return events;
}

function handleInput() {
  for (const item of input.takeQueue()) {
    if (item.type === 'click' || item.type === 'action') pendingActions.push(item);
  }
}

function step(dt) {
  while (pendingActions.length > 0) {
    const action = pendingActions.shift();
    playSound(doAction(action));
  }
  if (screen === SCREEN_PLAY && !paused) world.step(dt);
  else world.step(0);
}

function frame(time) {
  if (!lastTime) lastTime = time;
  const elapsed = Math.min(MAX_FRAME, (time - lastTime) / 1000);
  lastTime = time;
  handleInput();
  accumulator += elapsed;
  while (accumulator >= STEP) {
    step(STEP);
    accumulator -= STEP;
  }
  renderer.draw(world.state, screen, best, input.mouse, time / 1000);
  status.textContent = world.state.message;
  requestAnimationFrame(frame);
}

function runShot(name) {
  const scene = stageShot(name, world);
  screen = scene.screen;
  best = scene.best;
  const mouse = scene.mouse ?? { x: 0, y: 0, inside: false };
  // Floater hidup 1,4 detik dan mode shot melangkah dengan dt=0, jadi semua
  // floater dari seluruh adegan menumpuk beku di titik yang sama. Di permainan
  // sungguhan satu bedengan nyaris tidak pernah menampilkan dua floater
  // sekaligus — sisakan hanya yang terbaru per bedengan supaya framenya
  // mewakili permainan yang sebenarnya. Slot floater yang tersisa direset
  // ke 0 supaya ia duduk di atas bedengan, jauh dari gambar tanaman.
  const latestByBed = new Map();
  for (const f of world.state.floaters) latestByBed.set(bedAt(f.x, f.y), f);
  world.state.floaters = [...latestByBed.values()];
  for (const f of world.state.floaters) f.slot = 0;
  // Pekebun langsung berdiri di tempat tujuannya: dalam mode shot dunia
  // hanya dilangkah dengan dt=0, jadi ia tidak sempat berjalan ke sana.
  world.state.gardener.x = world.state.gardener.tx;
  world.state.gardener.y = world.state.gardener.ty;
  let painted = 0;
  function paint() {
    world.step(0);
    renderer.draw(world.state, screen, best, mouse, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// Untuk play-test otomatis: dunia + layar bisa dibaca dari konsol.
window.__world = world;
window.__screen = () => screen;

if (shot) runShot(shot);
else requestAnimationFrame(frame);
