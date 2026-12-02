// Senja Kebun — game state: creation, plots, and the actions a tool does.
// One job: the shape of a garden and the rules for changing one plot.
// Pure data, no DOM: the Node self-test imports this file directly.

import {
  BED_COUNT, PLOTS_PER_BED, START_COINS, WATER_PER_DAY,
  CROP_BY_ID, TOTAL_DAYS,
} from './config.js';
import { seasonOfDay } from './calendar.js';

export function emptyPlot() {
  return { tilled: false, moisture: 0, crop: null };
}

export function newGame(seed) {
  const plots = [];
  for (let i = 0; i < BED_COUNT * PLOTS_PER_BED; i++) plots.push(emptyPlot());
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { selada: 6, wortel: 4, cabai: 2, tomat: 0, labu: 0 },
    basket: { selada: 0, wortel: 0, cabai: 0, tomat: 0, labu: 0 },
    plots,
    water: WATER_PER_DAY,
    waterMax: WATER_PER_DAY,
    weatherToday: 'cerah',
    weatherTomorrow: 'cerah',
    demandToday: 'tomat',
    log: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, spent: 0 },
    over: false,
    won: false,
    grade: '',
    overnight: null,
  };
}

export function plotIndex(bed, slot) {
  return bed * PLOTS_PER_BED + slot;
}

export function cropStage(crop) {
  if (!crop) return -1;
  if (crop.progress >= 1) return 4;
  if (crop.progress >= 0.95) return 3;
  if (crop.progress >= 0.7) return 3;
  if (crop.progress >= 0.45) return 2;
  if (crop.progress >= 0.2) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.crop.progress >= 1;
}

export function seasonOf(state) {
  return seasonOfDay(state.day);
}

export function daysLeft(state) {
  return TOTAL_DAYS - state.day + 1;
}

export function logLine(state, text) {
  state.log.unshift(text);
  if (state.log.length > 6) state.log.length = 6;
}

// --- Tool actions. Each returns { ok, message } and mutates the state. ---

export function tillPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false, message: 'Petak tidak ada.' };
  if (plot.tilled) return { ok: false, message: 'Sudah dicangkul.' };
  if (plot.crop) return { ok: false, message: 'Ada tanaman di sini.' };
  plot.tilled = true;
  plot.moisture = 20;
  return { ok: true, message: 'Tanah dicangkul.' };
}

export function plantSeed(state, index, cropId) {
  const plot = state.plots[index];
  const crop = CROP_BY_ID[cropId];
  if (!crop) return { ok: false, message: 'Benih tidak dikenal.' };
  if (!plot) return { ok: false, message: 'Petak tidak ada.' };
  if (!plot.tilled) return { ok: false, message: 'Cangkul dulu tanahnya.' };
  if (plot.crop) return { ok: false, message: 'Petak sudah ditanami.' };
  if ((state.seeds[cropId] || 0) <= 0) return { ok: false, message: `Benih ${crop.name} habis — beli di toko.` };
  state.seeds[cropId] -= 1;
  plot.crop = { id: cropId, progress: 0, matureDays: 0 };
  state.stats.planted += 1;
  return { ok: true, message: `${crop.name} ditanam.` };
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false, message: 'Petak tidak ada.' };
  if (state.water <= 0) return { ok: false, message: 'Air habis — tunggu besok pagi.' };
  if (!plot.tilled) return { ok: false, message: 'Cangkul dulu tanahnya.' };
  if (plot.moisture >= 100) return { ok: false, message: 'Tanah sudah basah.' };
  state.water -= 1;
  plot.moisture = 100;
  state.stats.watered += 1;
  return { ok: true, message: 'Disiram sampai basah.' };
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return { ok: false, message: 'Petak tidak ada.' };
  if (!plot.crop) return { ok: false, message: 'Tidak ada tanaman.' };
  if (!isMature(plot)) return { ok: false, message: 'Belum siap panen.' };
  const crop = CROP_BY_ID[plot.crop.id];
  state.basket[plot.crop.id] = (state.basket[plot.crop.id] || 0) + 1;
  plot.crop = null;
  state.stats.harvested += 1;
  return { ok: true, message: `${crop.name} dipanen → keranjang.` };
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return { ok: false, message: 'Benih tidak dikenal.' };
  if (state.coins < crop.seedPrice) return { ok: false, message: `Koin kurang untuk ${crop.name}.` };
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.stats.spent += crop.seedPrice;
  return { ok: true, message: `Beli 1 benih ${crop.name}.` };
}
