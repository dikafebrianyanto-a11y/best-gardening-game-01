// Senja Kebun — tuning data: crops, seasons, weather, economy.
// One job: every number the game balances on lives here, nowhere else.

export const GAME_NAME = 'Senja Kebun';
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 1200;
export const START_COINS = 40;
export const WATER_PER_DAY = 12;
export const PLOTS_PER_BED = 6;
export const BED_COUNT = 4;

// Moisture bands: how fast a crop grows in a day, by soil wetness.
export const GROWTH_WET = 1.0; // moisture > 60
export const GROWTH_DAMP = 0.5; // moisture 26..60
export const GROWTH_DRY = 0.15; // moisture <= 25
export const MOISTURE_DAILY_LOSS = 35;
export const MOISTURE_CLOUDY_LOSS = 15;
export const MOISTURE_RAIN_MIN = 70;

// Growth stage cut-offs on progress 0..1.
export const STAGE_CUTS = [0.2, 0.45, 0.7, 0.95];
export const STAGE_NAMES = ['Benih', 'Tunas', 'Tumbuh', 'Berbunga', 'Siap panen'];

// Crops: days to mature, seed price, base sell price, favourite season.
export const CROPS = [
  {
    id: 'selada', name: 'Selada', days: 1, seedPrice: 4, sellPrice: 5,
    season: 'semi', blurb: 'Cepat panen, untung kecil tapi pasti.',
    leaf: '#7ec850', fruit: '#a8e063', stem: '#4c9a2a',
  },
  {
    id: 'wortel', name: 'Wortel', days: 2, seedPrice: 6, sellPrice: 9,
    season: 'dingin', blurb: 'Tahan dingin, akarnya manis.',
    leaf: '#3f9e4d', fruit: '#ff7f2a', stem: '#2f7d32',
  },
  {
    id: 'cabai', name: 'Cabai', days: 3, seedPrice: 10, sellPrice: 16,
    season: 'panas', blurb: 'Pedasnya naik di musim panas.',
    leaf: '#2e7d32', fruit: '#e53935', stem: '#1b5e20',
  },
  {
    id: 'tomat', name: 'Tomat', days: 4, seedPrice: 14, sellPrice: 24,
    season: 'panas', blurb: 'Raja musim panas, panen berlimpah.',
    leaf: '#388e3c', fruit: '#ef5350', stem: '#2e7d32',
  },
  {
    id: 'labu', name: 'Labu', days: 6, seedPrice: 20, sellPrice: 38,
    season: 'gugur', blurb: 'Lambat tapi besar: panen musim gugur.',
    leaf: '#558b2f', fruit: '#fb8c00', stem: '#33691e',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Favourite-season bonus: growth x1.25 and sell price x1.5.
export const SEASON_GROWTH_BONUS = 1.25;
export const SEASON_SELL_BONUS = 1.5;
export const DEMAND_SELL_BONUS = 1.5;

export const SEASONS = [
  { id: 'semi', name: 'Semi', icon: '🌸', sky: ['#ffd9a0', '#ffeecf'], soil: '#8a5a3b', bonus: 'selada' },
  { id: 'panas', name: 'Panas', icon: '☀️', sky: ['#ffe082', '#fff3c4'], soil: '#9c6b43', bonus: 'tomat' },
  { id: 'gugur', name: 'Gugur', icon: '🍂', sky: ['#ffb74d', '#ffe0b2'], soil: '#7d4e2d', bonus: 'labu' },
  { id: 'dingin', name: 'Dingin', icon: '❄️', sky: ['#b3d9ff', '#e3f2fd'], soil: '#6d4c41', bonus: 'wortel' },
];

export const SEASON_BY_ID = Object.fromEntries(SEASONS.map((s) => [s.id, s]));

// Weather: weight, overnight moisture effect, growth multiplier.
export const WEATHER = {
  cerah: { name: 'Cerah', icon: '☀️', weight: 55, growth: 1.0 },
  mendung: { name: 'Mendung', icon: '⛅', weight: 30, growth: 0.9 },
  hujan: { name: 'Hujan', icon: '🌧️', weight: 15, growth: 1.1 },
};

export const DAY_NAMES = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export const TOOL_IDS = ['cangkul', 'selada', 'wortel', 'cabai', 'tomat', 'labu', 'siram', 'panen'];
export const TOOL_LABELS = {
  cangkul: 'Cangkul', selada: 'Benih Selada', wortel: 'Benih Wortel',
  cabai: 'Benih Cabai', tomat: 'Benih Tomat', labu: 'Benih Labu',
  siram: 'Penyiram', panen: 'Panen',
};
export const TOOL_KEYS = { 1: 'cangkul', 2: 'selada', 3: 'wortel', 4: 'cabai', 5: 'tomat', 6: 'labu', 7: 'siram', 8: 'panen' };
