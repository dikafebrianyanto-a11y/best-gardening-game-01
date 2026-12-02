// Senja Kebun — renderer: everything the garden looks like.
// One job: draw the canvas — sky, beds, soil, plants at every growth stage,
// particles, the watering-can cursor and hover highlights. No game rules.

import { BED_COUNT, PLOTS_PER_BED, CROP_BY_ID, STAGE_NAMES } from './config.js';
import { seasonOfDay } from './calendar.js';

export const CANVAS_W = 960;
export const CANVAS_H = 600;

const BED_X0 = 70;
const BED_Y0 = 150;
const PLOT_W = 132;
const PLOT_H = 92;
const GAP_X = 10;
const GAP_Y = 14;

export function plotRect(bed, slot) {
  return {
    x: BED_X0 + slot * (PLOT_W + GAP_X),
    y: BED_Y0 + bed * (PLOT_H + GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotCenter(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const slot = index % PLOTS_PER_BED;
  const r = plotRect(bed, slot);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function plotAtPoint(x, y) {
  for (let bed = 0; bed < BED_COUNT; bed++) {
    for (let slot = 0; slot < PLOTS_PER_BED; slot++) {
      const r = plotRect(bed, slot);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return bed * PLOTS_PER_BED + slot;
      }
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSeed(ctx, cx, cy) {
  ctx.fillStyle = '#5d4037';
  for (const [dx, dy] of [[-10, 4], [2, -2], [12, 5]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSprout(ctx, cx, cy, crop) {
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 8);
  ctx.lineTo(cx, cy - 6);
  ctx.stroke();
  leaf(ctx, cx, cy - 4, 16, -0.7, crop.leaf);
  leaf(ctx, cx, cy - 4, 16, 0.7, crop.leaf);
}

function drawBush(ctx, cx, cy, crop, s) {
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 10);
  ctx.lineTo(cx, cy - 8 * s);
  ctx.stroke();
  const angles = [-1.1, -0.55, 0, 0.55, 1.1];
  for (const a of angles) leaf(ctx, cx, cy - 6 * s, 26 * s, a, crop.leaf);
  leaf(ctx, cx, cy - 14 * s, 24 * s, -0.3, crop.leaf);
  leaf(ctx, cx, cy - 14 * s, 24 * s, 0.3, crop.leaf);
}

function drawFlowers(ctx, cx, cy, crop, s) {
  drawBush(ctx, cx, cy, crop, s);
  const petals = ['#fff176', '#fff9c4', '#ffffff'];
  for (const [dx, dy, c] of [[-16, -22, petals[0]], [14, -26, petals[1]], [0, -32, petals[2]]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f9a825';
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFruit(ctx, cx, cy, crop) {
  drawBush(ctx, cx, cy, crop, 1.1);
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'selada') {
    for (const [dx, dy, r] of [[-14, -8, 12], [12, -10, 12], [0, -20, 13], [-4, -4, 11], [8, -2, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c5e1a5';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 16, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'wortel') {
    for (const [dx, dy] of [[-14, -2], [0, -6], [14, -2]]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx - 7, cy + dy - 14);
      ctx.lineTo(cx + dx + 7, cy + dy - 14);
      ctx.lineTo(cx + dx, cy + dy + 12);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'cabai') {
    for (const [dx, dy] of [[-16, -6], [0, -12], [16, -6]]) {
      ctx.save();
      ctx.translate(cx + dx, cy + dy);
      ctx.rotate(dx === 0 ? 0 : dx / 40);
      ctx.beginPath();
      ctx.ellipse(0, 6, 5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (crop.id === 'tomat') {
    for (const [dx, dy, r] of [[-15, -8, 9], [13, -12, 9], [0, -24, 10], [-2, -4, 8]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcdd2';
      ctx.beginPath();
      ctx.arc(cx + dx - 3, cy + dy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (crop.id === 'labu') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - 8, 26, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e65100';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * 0.4, cy - 8, 6, 19, 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28);
    ctx.quadraticCurveTo(cx + 6, cy - 36, cx + 12, cy - 32);
    ctx.stroke();
  }
}

export function drawPlant(ctx, cropId, stage, cx, cy, time) {
  const crop = CROP_BY_ID[cropId];
  const sway = Math.sin(time / 900 + cx) * 1.5;
  ctx.save();
  ctx.translate(sway, 0);
  if (stage === 0) drawSeed(ctx, cx, cy);
  else if (stage === 1) drawSprout(ctx, cx, cy, crop);
  else if (stage === 2) drawBush(ctx, cx, cy, crop, 0.8);
  else if (stage === 3) drawFlowers(ctx, cx, cy, crop, 1);
  else drawFruit(ctx, cx, cy, crop);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];
  const floats = [];

  function burst(x, y, color, n, spread = 3) {
    for (let i = 0; i < n; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * spread,
        vy: -Math.random() * 2.5 - 0.5,
        life: 1, decay: 0.02 + Math.random() * 0.02,
        color, r: 2 + Math.random() * 3,
      });
    }
  }

  function floatText(x, y, text, color) {
    floats.push({ x, y, text, color, life: 1 });
  }

  function drawSky(state, time) {
    const season = seasonOfDay(state.day);
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, season.sky[0]);
    grad.addColorStop(0.45, season.sky[1]);
    grad.addColorStop(1, '#e8f5d8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Sun and clouds.
    const sunX = 830;
    const sunY = 62;
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 241, 118, 0.35)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const cloudX = ((time / 60) % (CANVAS_W + 240)) - 120;
    for (const [cx, cy, r] of [[cloudX, 48, 26], [cloudX + 30, 40, 20], [cloudX + 58, 50, 22]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant hills.
    ctx.fillStyle = '#a5d6a7';
    ctx.beginPath();
    ctx.moveTo(0, 150);
    ctx.quadraticCurveTo(240, 100, 480, 140);
    ctx.quadraticCurveTo(720, 175, CANVAS_W, 130);
    ctx.lineTo(CANVAS_W, 170);
    ctx.lineTo(0, 170);
    ctx.closePath();
    ctx.fill();

    // Fence.
    ctx.fillStyle = '#bcaaa4';
    ctx.fillRect(0, 118, CANVAS_W, 8);
    ctx.fillStyle = '#a1887f';
    for (let x = 20; x < CANVAS_W; x += 90) ctx.fillRect(x, 100, 10, 34);
  }

  function drawWellAndScarecrow() {
    // Well, left of the beds.
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(18, 190, 40, 46);
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(14, 182, 48, 10);
    ctx.fillStyle = '#4fc3f7';
    ctx.beginPath();
    ctx.ellipse(38, 192, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, 184);
    ctx.lineTo(38, 158);
    ctx.lineTo(58, 184);
    ctx.stroke();
    ctx.fillStyle = '#a1887f';
    ctx.beginPath();
    ctx.moveTo(28, 158);
    ctx.lineTo(48, 158);
    ctx.lineTo(44, 150);
    ctx.lineTo(32, 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUMUR', 38, 252);

    // Scarecrow, right of the beds.
    const sx = 934;
    const sy = 300;
    ctx.strokeStyle = '#6d4c41';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 40);
    ctx.lineTo(sx, sy + 46);
    ctx.moveTo(sx - 26, sy - 18);
    ctx.lineTo(sx + 26, sy - 18);
    ctx.stroke();
    ctx.fillStyle = '#ffcc80';
    ctx.beginPath();
    ctx.arc(sx, sy - 52, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.moveTo(sx - 15, sy - 64);
    ctx.lineTo(sx + 15, sy - 64);
    ctx.lineTo(sx + 11, sy - 74);
    ctx.lineTo(sx - 11, sy - 74);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ef5350';
    ctx.beginPath();
    ctx.moveTo(sx - 24, sy - 18);
    ctx.lineTo(sx, sy + 30);
    ctx.lineTo(sx + 24, sy - 18);
    ctx.closePath();
    ctx.fill();
  }

  function drawPlot(state, index, time, hover) {
    const bed = Math.floor(index / PLOTS_PER_BED);
    const slot = index % PLOTS_PER_BED;
    const r = plotRect(bed, slot);
    const plot = state.plots[index];
    const season = seasonOfDay(state.day);

    // Wooden bed frame.
    ctx.fillStyle = '#a1887f';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.fill();

    // Soil: untilled grass, tilled earth darkened by moisture.
    if (!plot.tilled) {
      ctx.fillStyle = '#7cb342';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.fillStyle = '#558b2f';
      for (let i = 0; i < 6; i++) {
        const gx = r.x + 14 + i * 20;
        ctx.beginPath();
        ctx.moveTo(gx, r.y + r.h - 12);
        ctx.lineTo(gx + 3, r.y + r.h - 26);
        ctx.lineTo(gx + 6, r.y + r.h - 12);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const wet = plot.moisture / 100;
      const base = [0x8a, 0x5a, 0x3b];
      const dark = [0x4e, 0x32, 0x24];
      const mix = base.map((b, i) => Math.round(b + (dark[i] - b) * wet));
      ctx.fillStyle = `rgb(${mix[0]},${mix[1]},${mix[2]})`;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let fy = r.y + 18; fy < r.y + r.h - 8; fy += 18) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, fy);
        ctx.lineTo(r.x + r.w - 8, fy);
        ctx.stroke();
      }
      // Water sheen when wet.
      if (wet > 0.6) {
        ctx.fillStyle = 'rgba(79,195,247,0.25)';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(r.x + 16 + i * 24, r.y + r.h - 14, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Plant.
    if (plot.crop) {
      const stage = plot.crop.progress >= 1 ? 4
        : plot.crop.progress >= 0.7 ? 3
        : plot.crop.progress >= 0.45 ? 2
        : plot.crop.progress >= 0.2 ? 1 : 0;
      if (stage === 4) {
        const pulse = 0.5 + 0.5 * Math.sin(time / 350);
        ctx.strokeStyle = `rgba(255,213,79,${0.5 + 0.5 * pulse})`;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8);
        ctx.stroke();
      }
      drawPlant(ctx, plot.crop.id, stage, r.x + r.w / 2, r.y + r.h - 22, time);
      // Growth bar under the plant.
      if (stage < 4) {
        const bw = 46;
        const bx = r.x + (r.w - bw) / 2;
        const by = r.y + r.h - 8;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(bx, by, bw, 5);
        ctx.fillStyle = '#aed581';
        ctx.fillRect(bx, by, bw * plot.crop.progress, 5);
      }
    }

    // Hover highlight.
    if (hover === index) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
      ctx.stroke();
    }
  }

  function drawCanCursor(ui, time) {
    if (ui.tool !== 'siram' || ui.hover === null || ui.hover === undefined) return;
    const { x, y } = ui.mouse;
    ctx.save();
    ctx.translate(x + 14, y - 10);
    ctx.rotate(-0.25);
    // Watering can.
    ctx.fillStyle = '#78909c';
    roundRect(ctx, -16, -8, 30, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#607d8b';
    ctx.fillRect(12, -14, 16, 6);
    ctx.fillStyle = '#90a4ae';
    ctx.fillRect(-24, 4, 10, 5);
    ctx.fillStyle = '#eceff1';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💧', 0, 8);
    ctx.restore();
    // Drips while hovering.
    if (Math.floor(time / 200) % 2 === 0) {
      ctx.fillStyle = 'rgba(79,195,247,0.9)';
      ctx.beginPath();
      ctx.arc(x + 34, y + 12, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.y -= 0.7;
      f.life -= 0.015;
      if (f.life <= 0) {
        floats.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function draw(state, ui, time) {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    drawSky(state, time);
    drawWellAndScarecrow();
    for (let i = 0; i < state.plots.length; i++) drawPlot(state, i, time, ui.hover);
    drawParticles();
    drawCanCursor(ui, time);
    // Stage caption under the canvas is DOM; keep the canvas clean.
    void STAGE_NAMES;
  }

  return { draw, burst, floatText, plotAtPoint };
}
