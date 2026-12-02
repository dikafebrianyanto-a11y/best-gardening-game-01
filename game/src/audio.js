// Senja Kebun — sound: tiny WebAudio synth, no audio files.
// One job: short blips for plant / water / harvest / coin / error, plus a
// quiet generative pentatonic loop the player can mute.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicOn = false;

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

function audioCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

function blip(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  plant() { blip(392, 0.12, 'triangle', 0.12); blip(523.25, 0.15, 'triangle', 0.1, 0.06); },
  water() { blip(880, 0.08, 'sine', 0.08); blip(659.25, 0.1, 'sine', 0.07, 0.05); blip(523.25, 0.12, 'sine', 0.06, 0.1); },
  harvest() { blip(523.25, 0.1, 'triangle', 0.12); blip(659.25, 0.1, 'triangle', 0.12, 0.07); blip(783.99, 0.16, 'triangle', 0.12, 0.14); },
  coin() { blip(987.77, 0.09, 'square', 0.05); blip(1318.5, 0.14, 'square', 0.05, 0.07); },
  till() { blip(180, 0.08, 'sawtooth', 0.06); },
  error() { blip(160, 0.15, 'square', 0.06); },
  day() { blip(392, 0.15, 'triangle', 0.1); blip(523.25, 0.2, 'triangle', 0.1, 0.12); },
};

export function toggleMusic() {
  if (musicOn) {
    stopMusic();
    return false;
  }
  musicOn = true;
  let step = 0;
  const tick = () => {
    if (!musicOn) return;
    const note = PENTA[Math.floor(Math.random() * PENTA.length)];
    blip(note, 0.5, 'sine', 0.035);
    if (step % 4 === 0) blip(note / 2, 0.6, 'sine', 0.03);
    step += 1;
    musicTimer = window.setTimeout(tick, 420);
  };
  tick();
  return true;
}

export function stopMusic() {
  musicOn = false;
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
}
