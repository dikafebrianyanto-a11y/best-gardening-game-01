// Senja Kebun — autopilot: a sensible self-play policy, and the staged
// states the screenshots are taken from.
// One job: play a day well (harvest, till, plant the best seed, water),
// and build the three screenshot states from a fixed seed. The Node
// self-test imports this file to prove a full 28-day game is winnable.

import { CROPS, CROP_BY_ID, TOTAL_DAYS } from './config.js';
import { seasonOfDay } from './calendar.js';
import { newGame, tillPlot, plantSeed, waterPlot, harvestPlot, isMature } from './state.js';
import { advanceDay } from './growth.js';
import { sellBasket, sellPrice } from './economy.js';
import { mulberry32 } from './random.js';

// Pick what to plant in an empty plot: the season favourite when it still
// has time to mature, else the fastest crop that pays back before day 28.
// Ranked best-first so the autopilot can rotate through the top three:
// the garden then shows crops on different schedules, not one monoculture.
export function rankedCropsFor(state) {
  const season = seasonOfDay(state.day);
  const daysLeft = TOTAL_DAYS - state.day + 1;
  const candidates = CROPS.filter((c) => daysLeft >= c.days + 1);
  if (candidates.length === 0) return [];
  const scored = candidates.map((c) => {
    const value = sellPrice(state, c.id) - c.seedPrice;
    const seasonBoost = c.season === season.id ? 1.6 : 1;
    const speedBoost = c.days <= 2 ? 1.15 : 1;
    return { crop: c, score: (value / c.days) * seasonBoost * speedBoost };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.crop);
}

export function bestCropFor(state) {
  return rankedCropsFor(state)[0] || null;
}

// Play one full day: harvest, till, plant, water, sell, end day.
export function autoplayDay(state, rng) {
  for (let i = 0; i < state.plots.length; i++) {
    if (isMature(state.plots[i])) harvestPlot(state, i);
  }
  for (let i = 0; i < state.plots.length; i++) {
    if (!state.plots[i].tilled && !state.plots[i].crop) tillPlot(state, i);
  }
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (!plot.tilled || plot.crop) continue;
    const ranked = rankedCropsFor(state);
    if (ranked.length === 0) continue;
    // Rotate through the top three by plot and day: near-optimal, but the
    // beds show several crops on different schedules instead of one.
    const pick = ranked[(i + state.day) % Math.min(3, ranked.length)];
    if ((state.seeds[pick.id] || 0) <= 0) {
      // Buy the seed when it is worth it, else fall back to a seed on hand.
      const onHand = CROPS.find((c) => (state.seeds[c.id] || 0) > 0 && TOTAL_DAYS - state.day + 1 >= c.days + 1);
      if (onHand) {
        plantSeed(state, i, onHand.id);
        continue;
      }
      if (state.coins >= pick.seedPrice) {
        state.coins -= pick.seedPrice;
        state.seeds[pick.id] = (state.seeds[pick.id] || 0) + 1;
        state.stats.spent += pick.seedPrice;
      } else {
        continue;
      }
    }
    plantSeed(state, i, pick.id);
  }
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    if (plot.crop && !isMature(plot) && plot.moisture < 70 && state.water > 0) {
      waterPlot(state, i);
    }
  }
  sellBasket(state);
  if (!state.over) advanceDay(state, rng);
}

// Play a whole campaign from a seed. Returns the finished state.
export function simulateGame(seed) {
  const rng = mulberry32(seed);
  const state = newGame(seed);
  state.weatherToday = 'cerah';
  state.weatherTomorrow = 'mendung';
  state.demandToday = 'tomat';
  while (!state.over) autoplayDay(state, rng);
  return state;
}

// Staged states for the screenshots (real renders of the game's own code).
export function stageShot(kind, seed) {
  const rng = mulberry32(seed);
  if (kind === 'start') {
    const state = newGame(seed);
    state.weatherToday = 'cerah';
    state.weatherTomorrow = 'hujan';
    state.demandToday = 'cabai';
    // A lively first morning: some beds tilled, mixed growth stages.
    const plan = [
      ['selada', 0.95], ['wortel', 0.6], ['cabai', 0.35], ['tomat', 0.15],
      ['selada', 0.8], ['labu', 0.5], ['wortel', 1.0], ['tomat', 0.7],
    ];
    plan.forEach(([id, progress], k) => {
      const plot = state.plots[k];
      plot.tilled = true;
      plot.moisture = 80;
      plot.crop = { id, progress, matureDays: 0 };
    });
    for (let k = 8; k < 14; k++) {
      state.plots[k].tilled = true;
      state.plots[k].moisture = 45;
    }
    state.seeds = { selada: 4, wortel: 3, cabai: 2, tomat: 1, labu: 1 };
    state.basket = { selada: 2, wortel: 1, cabai: 0, tomat: 0, labu: 0 };
    return { state, tool: 'siram' };
  }
  if (kind === 'play') {
    // Play 11 real days, then hand the player a full can on day 12.
    const state = newGame(seed);
    state.weatherToday = 'cerah';
    state.weatherTomorrow = 'hujan';
    state.demandToday = 'tomat';
    while (state.day < 12 && !state.over) autoplayDay(state, rng);
    state.water = state.waterMax;
    return { state, tool: 'siram' };
  }
  // 'end': a finished campaign, on the final summary screen.
  const state = simulateGame(seed);
  return { state, tool: 'panen' };
}

export { CROP_BY_ID };
