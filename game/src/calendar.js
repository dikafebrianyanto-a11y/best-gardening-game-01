// Senja Kebun — the season calendar.
// One job: turn a day number (1..28) into season, season-day and names,
// and build the 7-cell calendar strip the HUD shows.

import { DAYS_PER_SEASON, TOTAL_DAYS, SEASONS, SEASON_BY_ID, DAY_NAMES } from './config.js';

export function seasonOfDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function seasonDayOf(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonById(id) {
  return SEASON_BY_ID[id];
}

export function dayNameOf(day) {
  return DAY_NAMES[(day - 1) % DAY_NAMES.length];
}

// The calendar strip: one cell per day of the current season.
// The day is clamped to the campaign's last day so the strip never
// shows a phantom week after the final day.
export function calendarStrip(day) {
  const shown = Math.min(day, TOTAL_DAYS);
  const season = seasonOfDay(shown);
  const firstDay = Math.floor((shown - 1) / DAYS_PER_SEASON) * DAYS_PER_SEASON + 1;
  const cells = [];
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    const d = firstDay + i;
    cells.push({ day: d, name: dayNameOf(d), today: d === shown, season: season.id });
  }
  return { season, cells };
}
