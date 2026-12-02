// Senja Kebun — overnight growth: weather, moisture and the day rollover.
// One job: turn "end day" into tomorrow's garden, and report what changed.

import {
  CROPS, CROP_BY_ID, WEATHER, TOTAL_DAYS, GOAL_COINS, WATER_PER_DAY,
  GROWTH_WET, GROWTH_DAMP, GROWTH_DRY, MOISTURE_DAILY_LOSS,
  MOISTURE_CLOUDY_LOSS, MOISTURE_RAIN_MIN, SEASON_GROWTH_BONUS,
} from './config.js';
import { seasonOfDay } from './calendar.js';
import { pickWeighted, pickOne } from './random.js';
import { isMature, logLine } from './state.js';

export function rollWeather(rng) {
  const table = Object.entries(WEATHER).map(([id, w]) => ({ id, weight: w.weight }));
  return pickWeighted(rng, table);
}

export function rollDemand(rng) {
  return pickOne(rng, CROPS).id;
}

function growthRate(plot, weatherId, season) {
  const crop = CROP_BY_ID[plot.crop.id];
  const moisture = plot.moisture;
  const base = moisture > 60 ? GROWTH_WET : moisture > 25 ? GROWTH_DAMP : GROWTH_DRY;
  const seasonBonus = crop.season === season.id ? SEASON_GROWTH_BONUS : 1;
  const weatherBonus = WEATHER[weatherId].growth;
  return (base * seasonBonus * weatherBonus) / crop.days;
}

// Advance one day. Returns the overnight report for the summary panel.
export function advanceDay(state, rng) {
  const report = { grew: [], matured: [], rained: false, day: state.day };
  const season = seasonOfDay(state.day);
  const weather = state.weatherToday;

  if (weather === 'hujan') {
    report.rained = true;
    for (const plot of state.plots) {
      if (plot.tilled) plot.moisture = Math.max(plot.moisture, MOISTURE_RAIN_MIN);
    }
  }

  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const wasMature = isMature(plot);
    plot.crop.progress = Math.min(1, plot.crop.progress + growthRate(plot, weather, season));
    if (plot.crop.progress >= 1 && !wasMature) {
      report.matured.push(plot.crop.id);
    } else if (plot.crop.progress > 0) {
      report.grew.push(plot.crop.id);
    }
    if (isMature(plot)) plot.crop.matureDays += 1;
  }

  // Soil dries overnight; rain already topped it up above.
  const loss = weather === 'mendung' ? MOISTURE_CLOUDY_LOSS : MOISTURE_DAILY_LOSS;
  for (const plot of state.plots) {
    if (plot.tilled) plot.moisture = Math.max(0, plot.moisture - loss);
  }

  state.day += 1;
  state.water = WATER_PER_DAY;
  state.weatherToday = state.weatherTomorrow;
  state.weatherTomorrow = rollWeather(rng);
  state.demandToday = rollDemand(rng);
  state.overnight = report;

  if (report.matured.length > 0) {
    const names = [...new Set(report.matured)].map((id) => CROP_BY_ID[id].name).join(', ');
    logLine(state, `Siap panen: ${names}.`);
  }
  if (report.rained) logLine(state, 'Hujan semalam — tanah basah semua.');

  if (state.day > TOTAL_DAYS) finishGame(state);
  return report;
}

export function gradeFor(coins) {
  if (coins >= 2200) return 'S';
  if (coins >= 1700) return 'A';
  if (coins >= GOAL_COINS) return 'B';
  if (coins >= 700) return 'C';
  return 'D';
}

export function finishGame(state) {
  state.over = true;
  state.won = state.coins >= GOAL_COINS;
  state.grade = gradeFor(state.coins);
}
