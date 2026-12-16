// Synthesized WebAudio chimes for Koi & Clockwork: a koto-like pluck on a
// find, a low wooden knock on a miss, a little gear-whirr arpeggio on a win.
// No sound files; the context is created on the first user gesture.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function pluck(freq, when, gain = 0.16, decay = 0.55) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const overtone = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  overtone.type = 'sine';
  overtone.frequency.value = freq * 3.01;
  const t = ac.currentTime + when;
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  osc.connect(amp);
  overtone.connect(amp);
  amp.connect(ac.destination);
  osc.start(t);
  overtone.start(t);
  osc.stop(t + decay + 0.05);
  overtone.stop(t + decay + 0.05);
}

// Pentatonic ladder so a streak literally climbs in pitch.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
export function findChime(streak) {
  pluck(LADDER[Math.min(streak, LADDER.length - 1)], 0);
  pluck(LADDER[Math.min(streak, LADDER.length - 1)] * 2, 0.05, 0.05, 0.35);
}
export function missKnock() { pluck(138.59, 0, 0.2, 0.22); }
export function hintBell() { pluck(1567.98, 0, 0.1, 0.9); }
export function winArpeggio() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => pluck(f, i * 0.11, 0.15, 0.8));
}
export function tickSecond() { pluck(2093, 0, 0.03, 0.08); }
