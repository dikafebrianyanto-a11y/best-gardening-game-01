// Senja Kebun — bootstrap: HUD, day flow, tool use, modals, game loop.
// One job: wire the state, the renderer and the page together. The rules
// live in state.js / growth.js / economy.js; this file only calls them.

import {
  GAME_NAME, CROPS, CROP_BY_ID, TOOL_IDS, TOOL_LABELS, TOTAL_DAYS,
  GOAL_COINS, WEATHER,
} from './config.js';
import { mulberry32 } from './random.js';
import { calendarStrip, seasonOfDay } from './calendar.js';
import {
  newGame, tillPlot, plantSeed, waterPlot, harvestPlot, buySeed,
  isMature, logLine,
} from './state.js';
import { advanceDay } from './growth.js';
import { sellBasket, sellPrice, basketValue, basketCount } from './economy.js';
import { createRenderer, plotAtPoint, plotCenter, CANVAS_W, CANVAS_H } from './render.js';
import { createInput } from './input.js';
import { sfx, toggleMute, toggleMusic, isMuted } from './audio.js';
import { stageShot } from './autopilot.js';

window.__error = null;
window.addEventListener('error', (event) => {
  window.__error = String(event.message || event.error || 'unknown error');
});

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647);
const shotKind = params.get('shot');
const rng = mulberry32(seed);

let state;
let selectedTool = 'siram';
if (shotKind === 'start' || shotKind === 'play' || shotKind === 'end') {
  const staged = stageShot(shotKind, seed);
  state = staged.state;
  selectedTool = staged.tool;
} else {
  state = newGame(seed);
  state.weatherTomorrow = 'mendung';
  logLine(state, 'Selamat datang di Senja Kebun! Cangkul, tanam, siram, panen.');
}

const canvas = document.getElementById('gardenCanvas');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const renderer = createRenderer(canvas);
const input = { hover: null, mouse: { x: 0, y: 0 } };

const $ = (id) => document.getElementById(id);
let toastTimer = null;

function toast(message, good = true) {
  const el = $('toast');
  el.textContent = message;
  el.className = good ? 'toast ok' : 'toast bad';
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.textContent = ''; }, 2600);
}

function refreshTools() {
  const bar = $('toolBar');
  bar.innerHTML = '';
  TOOL_IDS.forEach((id, i) => {
    const btn = document.createElement('button');
    btn.className = 'tool' + (selectedTool === id ? ' active' : '');
    btn.dataset.tool = id;
    const key = i + 1;
    btn.innerHTML = `<span class="key">${key}</span> ${TOOL_LABELS[id]}`;
    btn.addEventListener('click', () => selectTool(id));
    bar.appendChild(btn);
  });
}

function refreshCalendar() {
  const { season, cells } = calendarStrip(state.day);
  $('seasonLabel').textContent = `${season.icon} Musim ${season.name}`;
  $('dayLabel').textContent = `Hari ${Math.min(state.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`;
  const strip = $('calendarStrip');
  strip.innerHTML = '';
  for (const cell of cells) {
    const div = document.createElement('div');
    div.className = 'cal-cell' + (cell.today ? ' today' : '');
    div.innerHTML = `<span>${cell.name}</span><b>${cell.day}</b>`;
    strip.appendChild(div);
  }
  $('weatherToday').textContent = `${WEATHER[state.weatherToday].icon} ${WEATHER[state.weatherToday].name}`;
  $('weatherTomorrow').textContent = `Besok: ${WEATHER[state.weatherTomorrow].icon} ${WEATHER[state.weatherTomorrow].name}`;
  const demand = CROP_BY_ID[state.demandToday];
  $('demandBanner').textContent = `🔥 Permintaan hari ini: ${demand.name} — harga jual x1,5!`;
}

function refreshShop() {
  const shop = $('seedShop');
  shop.innerHTML = '';
  for (const crop of CROPS) {
    const season = seasonOfDay(state.day);
    const fav = crop.season === season.id;
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML = `
      <span class="crop-dot" style="background:${crop.fruit}"></span>
      <span class="shop-name">${crop.name}${fav ? ' ⭐' : ''}</span>
      <span class="shop-meta">${crop.days} hari · jual ${sellPrice(state, crop.id)}</span>
      <span class="shop-owned">x${state.seeds[crop.id] || 0}</span>`;
    const buy = document.createElement('button');
    buy.className = 'buy';
    buy.textContent = `Beli ${crop.seedPrice}🪙`;
    buy.disabled = state.coins < crop.seedPrice || state.over;
    buy.addEventListener('click', () => {
      const res = buySeed(state, crop.id);
      toast(res.message, res.ok);
      if (res.ok) sfx.coin();
      refreshAll();
    });
    row.appendChild(buy);
    shop.appendChild(row);
  }
}

function refreshBasket() {
  const panel = $('basketList');
  panel.innerHTML = '';
  let any = false;
  for (const crop of CROPS) {
    const n = state.basket[crop.id] || 0;
    if (n === 0) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'basket-row';
    row.innerHTML = `<span class="crop-dot" style="background:${crop.fruit}"></span>
      <span>${crop.name}</span><span>x${n}</span><span>${n * sellPrice(state, crop.id)}🪙</span>`;
    panel.appendChild(row);
  }
  if (!any) panel.innerHTML = '<div class="empty">Keranjang masih kosong — panen dulu.</div>';
  $('basketValue').textContent = `${basketValue(state)}🪙`;
  $('sellBtn').disabled = basketCount(state) === 0 || state.over;
}

function refreshLog() {
  const list = $('logList');
  list.innerHTML = '';
  for (const line of state.log) {
    const li = document.createElement('li');
    li.textContent = line;
    list.appendChild(li);
  }
}

function refreshHeader() {
  $('coins').textContent = `${state.coins}🪙`;
  $('waterLabel').textContent = `💧 Air: ${state.water}/${state.waterMax}`;
  const pct = Math.min(100, Math.round((state.coins / GOAL_COINS) * 100));
  $('goalBar').style.width = `${pct}%`;
  $('goalText').textContent = `Target ${GOAL_COINS}🪙 — ${state.coins}🪙 (${pct}%)`;
  $('endDayBtn').disabled = state.over;
}

function refreshAll() {
  refreshHeader();
  refreshCalendar();
  refreshShop();
  refreshBasket();
  refreshLog();
  refreshTools();
}

function selectTool(id) {
  selectedTool = id;
  refreshTools();
}

function useTool(index) {
  if (state.over) {
    toast('Musim sudah berakhir — main lagi untuk musim baru.', false);
    return;
  }
  let res;
  const center = plotCenter(index);
  if (selectedTool === 'cangkul') {
    res = tillPlot(state, index);
    if (res.ok) {
      sfx.till();
      renderer.burst(center.x, center.y + 10, '#8d6e63', 8);
    }
  } else if (selectedTool === 'siram') {
    res = waterPlot(state, index);
    if (res.ok) {
      sfx.water();
      renderer.burst(center.x, center.y - 6, '#4fc3f7', 14, 4);
    }
  } else if (selectedTool === 'panen') {
    res = harvestPlot(state, index);
    if (res.ok) {
      sfx.harvest();
      renderer.burst(center.x, center.y - 10, '#ffd54f', 12);
      renderer.floatText(center.x, center.y - 24, '+1 panen', '#2e7d32');
    }
  } else {
    res = plantSeed(state, index, selectedTool);
    if (res.ok) {
      sfx.plant();
      renderer.burst(center.x, center.y + 6, '#81c784', 10);
    }
  }
  toast(res.message, res.ok);
  if (!res.ok) sfx.error();
  refreshAll();
}

function showModal(title, bodyHtml, buttonLabel, onClose) {
  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = bodyHtml;
  $('modalClose').textContent = buttonLabel;
  $('modal').classList.remove('hidden');
  $('modalClose').onclick = () => {
    $('modal').classList.add('hidden');
    if (onClose) onClose();
  };
}

function endDay() {
  if (state.over) return;
  const day = state.day;
  const report = advanceDay(state, rng);
  sfx.day();
  refreshAll();
  if (state.over) {
    const verdict = state.won
      ? `🎉 Musim selesai — target ${GOAL_COINS}🪙 tercapai!`
      : `Musim selesai — target ${GOAL_COINS}🪙 belum tercapai.`;
    showModal(
      `${GAME_NAME} — Hasil Akhir (Nilai ${state.grade})`,
      `<p>${verdict}</p>
       <p>Koin akhir: <b>${state.coins}🪙</b> · Tanaman ditanam: ${state.stats.planted} · Disiram: ${state.stats.watered} · Dipanen: ${state.stats.harvested} · Koin dari jualan: ${state.stats.earned}🪙</p>
       <p>${state.won ? 'Kebunmu juara! Coba lagi untuk nilai S (2200🪙).' : 'Tips: tanam favorit musim (⭐) dan jual saat permintaan naik (🔥).'}</p>`,
      'Main Lagi',
      () => resetGame(),
    );
    return;
  }
  const matured = [...new Set(report.matured)].map((id) => CROP_BY_ID[id].name).join(', ');
  showModal(
    `Hari ${day} selesai — selamat pagi, Hari ${state.day}!`,
    `<p>${report.rained ? '🌧️ Hujan semalam membasahi semua bedengan.' : 'Malam yang tenang di kebun.'}</p>
     <p>${report.matured.length > 0 ? `Siap panen: <b>${matured}</b>.` : 'Belum ada yang siap panen.'}</p>
     <p>Cuaca hari ini: ${WEATHER[state.weatherToday].icon} ${WEATHER[state.weatherToday].name} · Besok: ${WEATHER[state.weatherTomorrow].icon} ${WEATHER[state.weatherTomorrow].name}</p>
     <p>Permintaan hari ini: <b>${CROP_BY_ID[state.demandToday].name}</b> (harga jual x1,5).</p>`,
    'Lanjut Berkebun',
    null,
  );
}

function resetGame() {
  state = newGame(seed);
  state.weatherTomorrow = 'mendung';
  selectedTool = 'siram';
  logLine(state, 'Musim baru dimulai! Cangkul, tanam, siram, panen.');
  refreshAll();
}

createInput(canvas, {
  plotAt: (x, y) => plotAtPoint(x, y),
  useTool,
  selectTool,
  endDay,
  toggleMute: () => {
    const muted = toggleMute();
    $('muteBtn').textContent = muted ? '🔇 Suara Mati' : '🔊 Suara';
  },
});

// Canvas hover tracking lives on the renderer side via the input module's
// own mouse state; mirror it here for the watering-can cursor.
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  input.mouse = {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
  input.hover = plotAtPoint(input.mouse.x, input.mouse.y);
});
canvas.addEventListener('mouseleave', () => { input.hover = null; });

// In a staged screenshot there is no mouse, so park the watering can over
// a plot: the can-in-hand is part of what the screenshots must show.
if (shotKind === 'start' || shotKind === 'play') {
  const hoverPlot = shotKind === 'start' ? 9 : 13;
  const centre = plotCenter(hoverPlot);
  input.mouse = { x: centre.x, y: centre.y };
  input.hover = hoverPlot;
}

$('endDayBtn').addEventListener('click', endDay);
$('sellBtn').addEventListener('click', () => {
  const res = sellBasket(state);
  toast(res.message, res.ok);
  if (res.ok) {
    sfx.coin();
    renderer.floatText(CANVAS_W / 2, 120, `+${res.coins}🪙`, '#f9a825');
  } else {
    sfx.error();
  }
  refreshAll();
});
$('muteBtn').addEventListener('click', () => {
  const muted = toggleMute();
  $('muteBtn').textContent = muted ? '🔇 Suara Mati' : '🔊 Suara';
});
$('musicBtn').addEventListener('click', () => {
  const on = toggleMusic();
  $('musicBtn').textContent = on ? '🎵 Musik Nyala' : '🎵 Musik';
});
$('restartBtn').addEventListener('click', resetGame);

document.title = `${GAME_NAME} — game berkebun 28 hari`;

// In the staged 'end' shot the final summary is already up.
if (shotKind === 'end') {
  refreshAll();
  showModal(
    `${GAME_NAME} — Hasil Akhir (Nilai ${state.grade})`,
    `<p>${state.won ? `🎉 Musim selesai — target ${GOAL_COINS}🪙 tercapai!` : `Musim selesai — target ${GOAL_COINS}🪙 belum tercapai.`}</p>
     <p>Koin akhir: <b>${state.coins}🪙</b> · Tanaman ditanam: ${state.stats.planted} · Disiram: ${state.stats.watered} · Dipanen: ${state.stats.harvested} · Koin dari jualan: ${state.stats.earned}🪙</p>`,
    'Main Lagi',
    () => resetGame(),
  );
} else {
  refreshAll();
}

window.__senja = { state: () => state, selectTool, endDay };

let last = 0;
function loop(time) {
  renderer.draw(state, { tool: selectedTool, hover: input.hover, mouse: input.mouse }, time);
  void last;
  window.requestAnimationFrame(loop);
}
window.requestAnimationFrame(loop);
