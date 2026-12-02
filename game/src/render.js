// Renderer Kebun Nusantara: semua gambar digambar vektor di canvas —
// bedengan, tanaman di 4 tahap tumbuh, pekebun dengan gembor, kolam,
// panel benih & panen, dan kalender musim di bar atas. Tidak ada aset luar.

import { BUY_BTN, CAN_ROW, CROPS, MESSAGE, NEXT_DAY_BTN, PANEL, POND, SEASONS, SEED_ROWS, SOIL, STAGES, STAGE_NAMES, VIEW, YEAR, soilColor } from './config.js';
import { bedRect, cropById, seasonOf, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const INK = '#2c2113';
const PANEL_BG = '#fff6dd';
const PANEL_LINE = '#c9a86a';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Ikon tanaman kecil (untuk panel benih & panen): siluet tahap matang. */
export function drawCropIcon(ctx, crop, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (crop.id === 'wortel') {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.1);
    ctx.lineTo(s * 0.32, -s * 0.1);
    ctx.lineTo(0, s * 0.55);
    ctx.closePath();
    ctx.fill();
    leaf(ctx, 0, -s * 0.15, s * 0.7, -0.5, crop.leaf);
    leaf(ctx, 0, -s * 0.15, s * 0.7, 0.5, crop.leaf);
  } else if (crop.id === 'tomat') {
    leaf(ctx, 0, s * 0.1, s * 0.8, -0.9, crop.leaf);
    leaf(ctx, 0, s * 0.1, s * 0.8, 0.9, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(-s * 0.22, s * 0.22, s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.24, s * 0.26, s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.24, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'padi') {
    ctx.strokeStyle = '#c9a83a';
    ctx.lineWidth = Math.max(2, s * 0.06);
    for (const dx of [-s * 0.3, 0, s * 0.3]) {
      ctx.beginPath();
      ctx.moveTo(dx, s * 0.5);
      ctx.quadraticCurveTo(dx + s * 0.08, 0, dx, -s * 0.45);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8c85a';
    for (const [gx, gy] of [[-s * 0.3, -s * 0.45], [0, -s * 0.45], [s * 0.3, -s * 0.45]]) {
      ctx.beginPath(); ctx.arc(gx, gy, s * 0.12, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'cabai') {
    leaf(ctx, 0, s * 0.15, s * 0.85, -0.8, crop.leaf);
    leaf(ctx, 0, s * 0.15, s * 0.85, 0.8, crop.leaf);
    ctx.fillStyle = crop.color;
    for (const [cx, cy, a] of [[-s * 0.2, s * 0.25, 0.5], [s * 0.22, s * 0.28, -0.5]]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.09, s * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (crop.id === 'matahari') {
    ctx.strokeStyle = '#4d7a2e';
    ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.5);
    ctx.lineTo(0, -s * 0.15);
    ctx.stroke();
    leaf(ctx, 0, s * 0.2, s * 0.5, -0.9, crop.leaf);
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.32, -s * 0.15 + Math.sin(a) * s * 0.32, s * 0.16, s * 0.09, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath(); ctx.arc(0, -s * 0.15, s * 0.22, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#5d8a2e';
    ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.5);
    ctx.lineTo(0, -s * 0.35);
    ctx.stroke();
    leaf(ctx, 0, s * 0.1, s * 0.6, -0.7, crop.leaf);
    leaf(ctx, 0, s * 0.25, s * 0.6, 0.7, crop.leaf);
    ctx.fillStyle = crop.color;
    ctx.save();
    ctx.translate(s * 0.14, -s * 0.05);
    ctx.rotate(0.25);
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.13, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Tanaman di bedengan pada tahap tumbuhnya (0 benih .. 3 siap panen). */
function drawCrop(ctx, crop, stage, cx, baseY, s, wilted) {
  const wilt = wilted ? 0.45 : 1;
  ctx.save();
  ctx.globalAlpha = wilt;
  if (stage === 0) {
    ctx.fillStyle = '#e8d9a8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    leaf(ctx, cx, baseY, s * 0.5, -0.6, crop.leaf);
    leaf(ctx, cx, baseY, s * 0.5, 0.6, crop.leaf);
    ctx.strokeStyle = '#4d7a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - s * 0.3);
    ctx.stroke();
  } else if (stage === 2) {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(0.62, 0.62);
    ctx.translate(-cx, -baseY);
    drawCropIcon(ctx, crop, cx, baseY - s * 0.35, s);
    ctx.restore();
  } else {
    drawCropIcon(ctx, crop, cx, baseY - s * 0.42, s * 1.05);
    if (!wilted) {
      ctx.strokeStyle = 'rgba(255, 217, 77, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, baseY - s * 0.42, s * 0.62, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (wilted) {
    ctx.strokeStyle = '#7a5a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 16, baseY - s * 0.5);
    ctx.lineTo(cx + 16, baseY - s * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Gembor: badan, cerat, gagang, dan tetesan air saat menyiram. */
function drawWateringCan(ctx, x, y, s, watering, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f7fb8';
  rr(ctx, -s * 0.55, -s * 0.35, s * 1.1, s * 0.75, s * 0.18);
  ctx.fill();
  ctx.fillStyle = '#356a9c';
  ctx.fillRect(-s * 0.55, -s * 0.35, s * 1.1, s * 0.16);
  ctx.strokeStyle = '#356a9c';
  ctx.lineWidth = s * 0.09;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, -s * 0.1);
  ctx.lineTo(s * 1.05, s * 0.28);
  ctx.stroke();
  ctx.fillStyle = '#5d9bd1';
  ctx.beginPath();
  ctx.arc(s * 1.08, s * 0.3, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#356a9c';
  ctx.lineWidth = s * 0.08;
  ctx.beginPath();
  ctx.arc(-s * 0.62, -s * 0.05, s * 0.3, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  if (watering > 0) {
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let i = 0; i < 6; i += 1) {
      const dx = x + s * 1.15 + (i % 3) * 10 - 8;
      const dy = y + s * 0.45 + Math.floor(i / 3) * 16 + ((watering * 60) % 12);
      ctx.beginPath();
      ctx.ellipse(dx, dy, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPond(ctx, x, y, w, h, t) {
  ctx.save();
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = '#7ec3e8';
  ctx.fill();
  ctx.strokeStyle = '#4a90b8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const yy = y + 22 + i * 26;
    const off = Math.sin(t * 1.4 + i * 2) * 8;
    ctx.beginPath();
    ctx.moveTo(x + 24 + off, yy);
    ctx.quadraticCurveTo(x + w / 2, yy + 8, x + w - 24 - off, yy);
    ctx.stroke();
  }
  ctx.fillStyle = '#eaf6ff';
  ctx.beginPath();
  ctx.arc(x + w - 34, y + 22, 10, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'KOLAM — klik: isi gembor', x + w / 2, y + h - 16, 13, '#174a6b', 'bold', 'center');
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  const x0 = 600;
  const y0 = 10;
  const bw = 126;
  const bh = 44;
  text(ctx, 'KALENDER MUSIM', x0, y0 + 2, 10, '#7a5a2a', 'bold', 'left');
  for (let s = 0; s < SEASONS.length; s += 1) {
    const x = x0 + s * (bw + 6);
    const current = s === season.index;
    rr(ctx, x, y0 + 10, bw, bh, 8);
    ctx.fillStyle = current ? SEASONS[s].color : '#efe3c2';
    ctx.fill();
    ctx.lineWidth = current ? 3 : 1.5;
    ctx.strokeStyle = current ? '#fff3c4' : '#c9a86a';
    ctx.stroke();
    text(ctx, SEASONS[s].short, x + bw / 2, y0 + 22, 11, current ? '#fff8d6' : '#6b4a1f', 'bold', 'center');
    for (let d = 0; d < YEAR.daysPerSeason; d += 1) {
      const dx = x + 14 + d * 16;
      const dy = y0 + 40;
      const done = s < season.index || (s === season.index && d < season.dayInSeason - 1);
      const today = s === season.index && d === season.dayInSeason - 1;
      ctx.beginPath();
      ctx.arc(dx, dy, today ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = done ? '#fff3c4' : today ? '#ffd94d' : 'rgba(255,255,255,0.45)';
      ctx.fill();
      if (today) {
        ctx.strokeStyle = '#7a4a00';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  text(ctx, `Hari ${state.day} / ${YEAR.totalDays}`, x0 + 4 * (bw + 6) + 8, y0 + 32, 15, INK, 'bold', 'left');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawTopBar(state) {
    ctx.fillStyle = '#f7e8b8';
    ctx.fillRect(0, 0, VIEW.width, 64);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(0, 64, VIEW.width, 3);
    text(ctx, 'KEBUN NUSANTARA', 16, 24, 24, '#4a6b1f', 'bold');
    text(ctx, 'Empat Musim • tanam, siram, panen', 16, 48, 12, '#7a5a2a');
    ctx.fillStyle = '#e8a800';
    ctx.beginPath();
    ctx.arc(312, 32, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a00';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, 'K', 312, 33, 13, '#8a5a00', 'bold', 'center');
    text(ctx, `${state.coins} koin`, 330, 32, 20, INK, 'bold', 'left');
    text(ctx, `Target ${YEAR.winCoins}`, 326, 50, 11, '#7a5a2a');
    const season = seasonOf(state.day);
    text(ctx, season.name, 460, 26, 15, season.color, 'bold', 'left');
    text(ctx, `Hari ke-${season.dayInSeason} dari ${YEAR.daysPerSeason}`, 460, 46, 11, '#7a5a2a');
    drawCalendar(ctx, state);
  }

  function drawPanel(state) {
    rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
    ctx.fillStyle = PANEL_BG;
    ctx.fill();
    ctx.strokeStyle = PANEL_LINE;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Baris gembor.
    const selected = state.tool === 'can';
    rr(ctx, CAN_ROW.x + 4, CAN_ROW.y + 4, CAN_ROW.w - 8, CAN_ROW.h - 8, 8);
    ctx.fillStyle = selected ? '#dcefff' : '#f3e6c2';
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#3f7fb8';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    drawWateringCan(ctx, CAN_ROW.x + 34, CAN_ROW.y + 22, 26, 0, 0);
    text(ctx, 'Gembor [Q]', CAN_ROW.x + 62, CAN_ROW.y + 15, 13, INK);
    const frac = state.can / 10;
    rr(ctx, CAN_ROW.x + 62, CAN_ROW.y + 26, 120, 8, 4);
    ctx.fillStyle = '#d8c49a';
    ctx.fill();
    rr(ctx, CAN_ROW.x + 62, CAN_ROW.y + 26, Math.max(8, 120 * frac), 8, 4);
    ctx.fillStyle = '#3f7fb8';
    ctx.fill();
    text(ctx, `${state.can}/10 air`, CAN_ROW.x + 188, CAN_ROW.y + 30, 11, '#356a9c', 'bold', 'right');

    // Daftar benih.
    text(ctx, 'BENIH  (klik: pilih • +Beli: beli 1)', SEED_ROWS.x + 4, SEED_ROWS.y - 8, 11, '#7a5a2a', 'bold');
    for (let i = 0; i < CROPS.length; i += 1) {
      const crop = CROPS[i];
      const y = SEED_ROWS.y + i * (SEED_ROWS.h + SEED_ROWS.gap);
      const isSel = state.tool === crop.id;
      rr(ctx, SEED_ROWS.x, y, SEED_ROWS.w, SEED_ROWS.h, 9);
      ctx.fillStyle = isSel ? '#e8f3d8' : '#fffdf2';
      ctx.fill();
      ctx.strokeStyle = isSel ? '#4a6b1f' : '#d8c49a';
      ctx.lineWidth = isSel ? 2.5 : 1.5;
      ctx.stroke();
      drawCropIcon(ctx, crop, SEED_ROWS.x + 26, y + SEED_ROWS.h / 2, 26);
      text(ctx, crop.name, SEED_ROWS.x + 52, y + 15, 14, INK);
      text(ctx, `${crop.days} hari • ${crop.sell} koin`, SEED_ROWS.x + 52, y + 33, 11, '#7a5a2a');
      text(ctx, `x${state.seeds[crop.id] ?? 0}`, SEED_ROWS.x + 52, y + 47, 11, '#4a6b1f', 'bold');
      const bx = SEED_ROWS.x + SEED_ROWS.w - BUY_BTN.w - 8;
      const by = y + SEED_ROWS.h - BUY_BTN.h - 6;
      rr(ctx, bx, by, BUY_BTN.w, BUY_BTN.h, 6);
      ctx.fillStyle = '#e8f3d8';
      ctx.fill();
      ctx.strokeStyle = '#4a6b1f';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      text(ctx, `+${crop.seedCost}`, bx + BUY_BTN.w / 2 + 5, by + BUY_BTN.h / 2 + 1, 11, '#4a6b1f', 'bold', 'center');
      ctx.fillStyle = '#e8a800';
      ctx.beginPath();
      ctx.arc(bx + 9, by + BUY_BTN.h / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `[${i + 1}]`, SEED_ROWS.x + SEED_ROWS.w - 10, y + 14, 11, '#a88a55', 'bold', 'right');
    }

    // Hasil panen.
    const hy = SEED_ROWS.y + CROPS.length * (SEED_ROWS.h + SEED_ROWS.gap) + 14;
    text(ctx, 'HASIL PANEN', SEED_ROWS.x + 4, hy, 12, '#7a5a2a', 'bold');
    let row = 0;
    let any = false;
    for (const crop of CROPS) {
      const n = state.harvest[crop.id] ?? 0;
      if (n <= 0) continue;
      any = true;
      const y = hy + 16 + row * 24;
      drawCropIcon(ctx, crop, SEED_ROWS.x + 14, y + 10, 18);
      text(ctx, `${crop.name} x${n}`, SEED_ROWS.x + 30, y + 11, 13, INK);
      row += 1;
    }
    if (!any) text(ctx, 'Belum ada panen —', SEED_ROWS.x + 4, hy + 26, 12, '#a88a55');
    text(ctx, `Panen: ${state.harvested} • Ditanam: ${state.planted}`, SEED_ROWS.x + 4, hy + 16 + Math.max(row, 1) * 24 + 12, 12, '#7a5a2a');
  }

  function drawBeds(state, mouse, time) {
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      const r = bedRect(i);
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fillStyle = soilColor(bed.moisture);
      ctx.fill();
      ctx.strokeStyle = '#4a3419';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Alur tanah.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let line = 1; line <= 3; line += 1) {
        const y = r.y + (r.h / 4) * line;
        ctx.beginPath();
        ctx.moveTo(r.x + 10, y);
        ctx.lineTo(r.x + r.w - 10, y);
        ctx.stroke();
      }
      // Indikator kelembapan: tetes biru bila basah, retak bila kering.
      // Tetes dipindah ke sudut kanan BAWAH: di kanan atas ia menimpa ekor
      // teks floater ("...ditanam") yang lahir di atas bedengan.
      if (bed.moisture >= 70) {
        ctx.fillStyle = 'rgba(120, 190, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 16, r.y + r.h - 16, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (bed.moisture < SOIL.dryThreshold && bed.crop) {
        // Retak tanah kering — hanya di bedengan bertanaman: di bedengan
        // kosong retaknya terbaca seperti panah ">" di semua bedengan.
        // Garis zig-zag selebar bedengan supaya terbaca retakan tanah,
        // bukan panah; digambar di bawah pita floater supaya tidak
        // menyentuh teks floater yang lahir di atas bedengan.
        ctx.strokeStyle = 'rgba(60, 35, 10, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x + 14, r.y + 26);
        ctx.lineTo(r.x + 44, r.y + 20);
        ctx.lineTo(r.x + 74, r.y + 28);
        ctx.lineTo(r.x + 104, r.y + 21);
        ctx.lineTo(r.x + 134, r.y + 27);
        ctx.stroke();
        // Cabang pendek ke bawah supaya terbaca retakan.
        ctx.beginPath();
        ctx.moveTo(r.x + 74, r.y + 28);
        ctx.lineTo(r.x + 80, r.y + 38);
        ctx.stroke();
      }
      if (bed.crop) {
        const crop = cropById(bed.crop);
        const grown = stageOf(bed);
        drawCrop(ctx, crop, grown, r.x + r.w / 2, r.y + r.h - 12, 44, bed.wilted);
        // Label tahap di BAWAH bedengan: floater (+air / +koin) melayang dari atas, jadi tidak bertabrakan.
        if (grown === STAGES - 1) {
          text(ctx, 'SIAP PANEN', r.x + r.w / 2, r.y + r.h - 8, 11, '#ffd94d', 'bold', 'center');
        } else {
          text(ctx, STAGE_NAMES[grown], r.x + 10, r.y + r.h - 8, 11, 'rgba(255,248,220,0.9)', 'bold', 'left');
        }
        if (bed.wilted) text(ctx, 'LAYU!', r.x + r.w - 10, r.y + r.h - 8, 12, '#ff9a3d', 'bold', 'right');
      } else {
        text(ctx, 'kosong', r.x + r.w / 2, r.y + r.h / 2, 12, 'rgba(255,248,220,0.55)', 'bold', 'center');
      }
      // Sorot bedengan di bawah mouse.
      if (mouse.inside && mouse.x >= r.x && mouse.x < r.x + r.w && mouse.y >= r.y && mouse.y < r.y + r.h) {
        rr(ctx, r.x, r.y, r.w, r.h, 10);
        ctx.strokeStyle = 'rgba(255, 243, 196, 0.95)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
  }

  function drawGardener(state, time) {
    const g = state.gardener;
    // Goyangan memakai `time` yang diteruskan (di mode shot nilainya tetap),
    // bukan performance.now(), supaya render deterministik.
    const bob = Math.sin(time * 2) * 1.5;
    ctx.save();
    ctx.translate(g.x, g.y + bob);
    // Bayangan.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 26, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Badan: baju hijau, topi caping kuning.
    ctx.fillStyle = '#4a6b1f';
    rr(ctx, -14, -22, 28, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#f2c98a';
    ctx.beginPath();
    ctx.arc(0, -28, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.moveTo(-20, -34);
    ctx.lineTo(20, -34);
    ctx.lineTo(0, -50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a83a';
    ctx.fillRect(-20, -36, 40, 3);
    // Tangan memegang gembor di depan.
    const watering = g.watering > 0;
    drawWateringCan(ctx, 26, -6, 30, watering ? 1 : 0, watering ? 0.5 : 0.15);
    ctx.restore();
  }

  function drawBottom(state) {
    rr(ctx, MESSAGE.x, MESSAGE.y, MESSAGE.w, MESSAGE.h, 8);
    ctx.fillStyle = 'rgba(255, 246, 221, 0.92)';
    ctx.fill();
    ctx.strokeStyle = PANEL_LINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, state.message, MESSAGE.x + 12, MESSAGE.y + MESSAGE.h / 2, 13, INK, 'bold');
    rr(ctx, NEXT_DAY_BTN.x, NEXT_DAY_BTN.y, NEXT_DAY_BTN.w, NEXT_DAY_BTN.h, 10);
    ctx.fillStyle = state.over ? '#c9a86a' : '#4a6b1f';
    ctx.fill();
    ctx.strokeStyle = '#2c4a12';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, state.over ? 'SELESAI' : 'Akhiri Hari  [N]', NEXT_DAY_BTN.x + NEXT_DAY_BTN.w / 2, NEXT_DAY_BTN.y + NEXT_DAY_BTN.h / 2 + 1, 16, '#fff8d6', 'bold', 'center');
    text(ctx, 'Klik bedengan: tanam / siram / panen  •  1-6 benih  •  Q gembor', MESSAGE.x, 660, 11, '#6b4a1f');
    text(ctx, 'R isi air di kolam  •  N akhiri hari  •  P jeda  •  M bisu', MESSAGE.x, 680, 11, '#6b4a1f');
  }

  function drawFloaters(state) {
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.min(1, f.life / 0.6);
      // Floater menumpuk ke bawah per slot (world.js) lalu melayang naik
      // 30px selama hidupnya — dua floater satu bedengan tidak bertabrakan.
      text(ctx, f.text, f.x, f.y + (f.slot ?? 0) * 20 - (1.4 - f.life) * 30, 15, f.color, 'bold', 'center');
      ctx.globalAlpha = 1;
    }
  }

  function drawRain(state) {
    if (!state.rainToday || state.rainDrops.length === 0) return;
    ctx.strokeStyle = 'rgba(140, 190, 230, 0.55)';
    ctx.lineWidth = 2;
    for (const d of state.rainDrops) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 3, d.y + 12);
      ctx.stroke();
    }
  }

  function overlay(alpha) {
    ctx.fillStyle = `rgba(20, 26, 12, ${alpha})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  function panelBox(x, y, w, h) {
    rr(ctx, x, y, w, h, 16);
    ctx.fillStyle = 'rgba(255, 246, 221, 0.94)';
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function drawTitle(state, best) {
    overlay(0.42);
    panelBox(290, 110, 700, 500);
    text(ctx, 'KEBUN NUSANTARA', 640, 168, 44, '#4a6b1f', 'bold', 'center');
    text(ctx, '— Empat Musim —', 640, 206, 20, '#7a5a2a', 'bold', 'center');
    text(ctx, 'Tanam benih di bedengan, siram dengan gembor,', 640, 258, 17, INK, 'bold', 'center');
    text(ctx, 'dan panen sebelum musim berganti.', 640, 284, 17, INK, 'bold', 'center');
    text(ctx, 'Hujan menyiram gratis di Musim Hujan; tanah mengering', 640, 318, 15, '#5a4a2a', 'bold', 'center');
    text(ctx, 'di Musim Kemarau; harga panen naik 50% di Musim Panen.', 640, 342, 15, '#5a4a2a', 'bold', 'center');
    text(ctx, `Raih ${YEAR.winCoins} koin dalam ${YEAR.totalDays} hari untuk menang!`, 640, 382, 17, '#8a5a00', 'bold', 'center');
    text(ctx, 'Klik / 1-6: pilih benih  •  Q: gembor  •  Klik kolam: isi air', 640, 428, 14, INK, 'bold', 'center');
    text(ctx, 'N: akhiri hari  •  P: jeda  •  M: bisu', 640, 452, 14, INK, 'bold', 'center');
    text(ctx, 'TEKAN ENTER ATAU KLIK UNTUK MULAI', 640, 512, 20, '#b8543f', 'bold', 'center');
    if (best > 0) text(ctx, `Skor terbaik: ${best}`, 640, 552, 14, '#7a5a2a', 'bold', 'center');
  }

  function drawPaused() {
    overlay(0.5);
    panelBox(440, 260, 400, 200);
    text(ctx, 'JEDA', 640, 320, 36, INK, 'bold', 'center');
    text(ctx, 'Tekan P atau klik untuk lanjut', 640, 380, 16, '#5a4a2a', 'bold', 'center');
    text(ctx, 'P: lanjut  •  M: bisu', 640, 412, 14, '#7a5a2a', 'bold', 'center');
  }

  function drawOver(state, best) {
    overlay(0.5);
    const win = state.over === 'win';
    panelBox(340, 130, 600, 460);
    text(ctx, win ? 'PANEN RAYA!' : 'MUSIM BERAKHIR', 640, 190, 38, win ? '#4a6b1f' : '#8a5a00', 'bold', 'center');
    text(ctx, win
      ? `Kebunmu menghasilkan ${state.coins} koin — target ${YEAR.winCoins} tercapai!`
      : `Koin akhir ${state.coins} — target ${YEAR.winCoins} belum tercapai. Coba lagi musim depan!`,
    640, 236, 16, INK, 'bold', 'center');
    const stars = win ? [400, 600, 900].filter((t) => state.coins >= t).length : 0;
    let starLine = '';
    for (let i = 0; i < 3; i += 1) starLine += i < stars ? '★ ' : '☆ ';
    text(ctx, starLine.trim(), 640, 292, 40, '#e8a800', 'bold', 'center');
    text(ctx, `Skor: ${state.coins + state.harvested * 5 + state.planted * 2}`, 640, 348, 18, INK, 'bold', 'center');
    text(ctx, `Hari: ${YEAR.totalDays}  •  Ditanam: ${state.planted}  •  Disiram: ${state.watered}  •  Dipanen: ${state.harvested}`, 640, 384, 15, '#5a4a2a', 'bold', 'center');
    text(ctx, `Koin dari panen: ${state.earned}`, 640, 412, 15, '#5a4a2a', 'bold', 'center');
    text(ctx, `Skor terbaik: ${best}`, 640, 448, 14, '#7a5a2a', 'bold', 'center');
    text(ctx, 'TEKAN ENTER ATAU KLIK UNTUK MAIN LAGI', 640, 512, 18, '#b8543f', 'bold', 'center');
  }

  function draw(state, screen, best, mouse, time) {
    const season = seasonOf(state.day);
    // Langit & rumput mengikuti musim.
    ctx.fillStyle = season.sky;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#8fb85a';
    ctx.fillRect(0, 67, VIEW.width, VIEW.height - 67);
    // Petak rumput dekoratif.
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 12; i += 1) {
      ctx.fillRect(240 + ((i * 97) % 980), 90 + ((i * 53) % 480), 60, 26);
    }
    drawBeds(state, mouse, time);
    drawPond(ctx, POND.x, POND.y, POND.w, POND.h, time);
    drawGardener(state, time);
    drawRain(state);
    drawFloaters(state);
    drawTopBar(state);
    drawPanel(state);
    drawBottom(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER };
}
