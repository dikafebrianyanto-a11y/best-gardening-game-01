// Senja Kebun — economy: sell prices, the basket, and the season goal.
// One job: turn harvested crops into coins, with season and demand bonuses.

import { CROPS, CROP_BY_ID, SEASON_SELL_BONUS, DEMAND_SELL_BONUS } from './config.js';
import { seasonOfDay } from './calendar.js';
import { logLine } from './state.js';

// Price of one unit of a crop today: season favourite x1.5, demand x1.5.
export function sellPrice(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  let price = crop.sellPrice;
  if (crop.season === seasonOfDay(state.day).id) price = Math.round(price * SEASON_SELL_BONUS);
  if (state.demandToday === cropId) price = Math.round(price * DEMAND_SELL_BONUS);
  return price;
}

export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) {
    total += (state.basket[crop.id] || 0) * sellPrice(state, crop.id);
  }
  return total;
}

export function basketCount(state) {
  return CROPS.reduce((n, c) => n + (state.basket[c.id] || 0), 0);
}

// Sell everything in the basket. Returns the coins earned (0 when empty).
export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return { ok: false, coins: 0, message: 'Keranjang kosong.' };
  const count = basketCount(state);
  for (const crop of CROPS) state.basket[crop.id] = 0;
  state.coins += value;
  state.stats.earned += value;
  logLine(state, `Jual ${count} panen: +${value} koin.`);
  return { ok: true, coins: value, message: `Terjual ${count} panen: +${value} koin.` };
}

// The cheapest seed the player can still afford (for the autopilot's fallback).
export function cheapestAffordableSeed(state) {
  const affordable = CROPS.filter((c) => state.coins >= c.seedPrice);
  if (affordable.length === 0) return null;
  return affordable.reduce((a, b) => (a.seedPrice <= b.seedPrice ? a : b));
}
