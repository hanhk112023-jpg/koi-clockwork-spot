// Koi & Clockwork — a spot-the-difference hunt across three hand-painted
// scenes. Click a difference in either twin (or steer the brass cursor
// with the arrow keys and press Enter): a numbered gold ring stamps both
// pictures, the remaining counter drops, streaks climb in pitch and
// points, a wrong click costs five seconds, and three hint bells per
// scene pulse around a difference still hiding. ?scene=pond|tearoom|
// greenhouse|win&found=N stages the moments used for the screenshots.
import { LEVELS, PANEL } from './levels.js';
import { paintScene } from './scenes.js';
import { findChime, missKnock, hintBell, winArpeggio, tickSecond, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;
const LEFT = { x: 24, y: 118 };
const RIGHT = { x: W - 24 - PANEL.w, y: 118 };
const GOLD = '#e8c578';
const CREAM = '#f6ecd7';

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  hints: 3,
  timeLeft: LEVELS[0].seconds,
  phase: 'playing', // playing | cleared | timeup | won
  message: '',
  messageUntil: 0,
  hintPulse: null, // {id, until}
  missMark: null, // {x, y, until}
  cursor: { x: PANEL.w / 2, y: PANEL.h / 2, visible: false },
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().differences.length - state.found.size; }

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.hints = 3;
  state.timeLeft = LEVELS[index].seconds;
  state.phase = 'playing';
  state.hintPulse = null;
  state.missMark = null;
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  say(`${LEVELS[index].title} — find ${LEVELS[index].differences.length} differences`, 2600);
}
function say(text, ms = 1800) {
  state.message = text;
  state.messageUntil = performance.now() + ms;
}

function registerFind(diff) {
  state.found.add(diff.id);
  state.streak += 1;
  const points = 100 + (state.streak - 1) * 25;
  state.score += points;
  findChime(state.streak - 1);
  if (remaining() === 0) {
    const bonus = Math.round(state.timeLeft) * 2 + state.hints * 50;
    state.score += bonus;
    winArpeggio();
    if (state.levelIndex === LEVELS.length - 1) {
      state.phase = 'won';
      say(`Every difference found. Final score ${state.score}.`, 6000);
    } else {
      state.phase = 'cleared';
      say(`Scene clear! +${bonus} time & hint bonus. Press Enter for the next scene.`, 6000);
    }
  } else {
    say(`Found: ${diff.label} (+${points}) — ${remaining()} to go`, 2000);
  }
}
function registerMiss(x, y) {
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.missMark = { x, y, until: performance.now() + 650 };
  missKnock();
  say('Not there — minus 5 seconds', 1400);
}
function guess(panelX, panelY) {
  if (state.phase === 'cleared') { startLevel(state.levelIndex + 1); return; }
  if (state.phase === 'won' || state.phase === 'timeup') { startLevel(0, false); return; }
  const diff = level().differences.find((d) =>
    !state.found.has(d.id) &&
    Math.hypot(d.x - panelX, d.y - panelY) <= d.r);
  if (diff) registerFind(diff);
  else registerMiss(panelX, panelY);
}
function useHint() {
  if (state.phase !== 'playing' || state.hints <= 0) return;
  const hidden = level().differences.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  state.hints -= 1;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintPulse = { id: pick.id, until: performance.now() + 2400 };
  hintBell();
  say(`A hint bell rings… ${state.hints} left`, 1600);
}

/* ---------------- input ---------------- */
function toPanel(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * W;
  const y = (event.clientY - rect.top) / rect.height * H;
  for (const origin of [LEFT, RIGHT]) {
    const px = x - origin.x;
    const py = y - origin.y;
    if (px >= 0 && px <= PANEL.w && py >= 0 && py <= PANEL.h) return { px, py };
  }
  return null;
}
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const hit = toPanel(event);
  if (hit) guess(hit.px, hit.py);
});
canvas.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 42 : 16;
  const c = state.cursor;
  if (event.key.startsWith('Arrow')) {
    c.visible = true;
    if (event.key === 'ArrowLeft') c.x = Math.max(8, c.x - step);
    if (event.key === 'ArrowRight') c.x = Math.min(PANEL.w - 8, c.x + step);
    if (event.key === 'ArrowUp') c.y = Math.max(8, c.y - step);
    if (event.key === 'ArrowDown') c.y = Math.min(PANEL.h - 8, c.y + step);
    event.preventDefault();
  } else if (event.key === 'Enter' || event.key === ' ') {
    if (state.phase !== 'playing') guess(c.x, c.y);
    else if (c.visible) guess(c.x, c.y);
    event.preventDefault();
  } else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') startLevel(state.levelIndex);
  else if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    say(isMuted() ? 'Sound off' : 'Sound on', 1100);
  } else if (['1', '2', '3'].includes(event.key)) {
    startLevel(Number(event.key) - 1);
  }
});

/* ---------------- drawing ---------------- */
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(str, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function drawHeader(now) {
  const lv = level();
  text('Koi & Clockwork', 24, 34, 'bold 34px Georgia, serif', GOLD);
  text(`${lv.title} · ${lv.subtitle}`, 24, 72, '19px Georgia, serif', '#bcd6cf');
  // Remaining counter: the number the whole hunt turns on.
  roundRect(W / 2 - 118, 14, 236, 76, 14, 'rgba(10,38,44,0.85)', GOLD);
  text(String(remaining()), W / 2 - 52, 52, 'bold 52px Georgia, serif', '#ffd98a', 'center');
  text(remaining() === 1 ? 'difference' : 'differences', W / 2 + 30, 40, 'bold 18px Georgia, serif', CREAM);
  text('still hiding', W / 2 + 30, 64, '16px Georgia, serif', '#bcd6cf');
  // Timer bar that drains and reddens.
  const frac = Math.max(0, state.timeLeft / lv.seconds);
  roundRect(W - 330, 22, 306, 18, 9, 'rgba(255,255,255,0.14)');
  roundRect(W - 330, 22, 306 * frac, 18, 9, frac < 0.18 ? '#e4572e' : '#7fd1ae');
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(`Time ${clock}`, W - 330, 62, 'bold 21px Georgia, serif',
    frac < 0.18 && Math.floor(now / 400) % 2 ? '#ff9d7a' : CREAM);
  text(`Score ${state.score}`, W - 222, 62, 'bold 21px Georgia, serif', CREAM);
  text(`Bells × ${state.hints}`, W - 24, 62, 'bold 21px Georgia, serif', CREAM, 'right');
  if (state.streak >= 2) {
    text(`Streak ×${state.streak}`, W - 24, 100, 'bold 18px Georgia, serif', '#ffb26b', 'right');
  }
}
function drawMarkers(origin, now) {
  let n = 0;
  for (const diff of level().differences) {
    if (!state.found.has(diff.id)) continue;
    n += 1;
    const x = origin.x + diff.x;
    const y = origin.y + diff.y;
    ctx.beginPath(); ctx.arc(x, y, diff.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,40,40,0.55)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, diff.r * 0.82, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - diff.r * 0.82, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
    text(String(n), x, y - diff.r * 0.82 + 1, 'bold 16px Georgia, serif', '#3a2a12', 'center');
  }
  if (state.hintPulse && now < state.hintPulse.until) {
    const diff = level().differences.find((d) => d.id === state.hintPulse.id);
    if (diff) {
      const pulse = 1 + Math.sin(now / 130) * 0.22;
      ctx.beginPath();
      ctx.arc(origin.x + diff.x, origin.y + diff.y, diff.r * 1.25 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(140,240,255,0.9)'; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
function drawPanel(origin, altIds, now) {
  roundRect(origin.x - 5, origin.y - 5, PANEL.w + 10, PANEL.h + 10, 14, null, 'rgba(232,197,120,0.75)');
  paintScene(ctx, level().key, origin.x, origin.y, altIds);
  drawMarkers(origin, now);
}
function drawFooter(now) {
  text('Click a difference in either picture · H hint bell · R restart · M sound · 1–3 scenes · arrows + Enter',
    24, H - 26, '17px Georgia, serif', '#9fc4ba');
  // Found checklist pips.
  level().differences.forEach((diff, i) => {
    const x = W - 24 - (level().differences.length - i) * 34;
    ctx.beginPath(); ctx.arc(x, H - 26, 12, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(diff.id) ? '#ffd166' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    text(state.found.has(diff.id) ? '✓' : '?', x, H - 25,
      'bold 14px Georgia, serif', state.found.has(diff.id) ? '#3a2a12' : '#9fc4ba', 'center');
  });
  if (state.message && now < state.messageUntil) {
    ctx.font = 'bold 21px Georgia, serif';
    const w = ctx.measureText(state.message).width + 44;
    roundRect(W / 2 - w / 2, H - 92, w, 42, 21, 'rgba(8,30,36,0.88)', GOLD);
    text(state.message, W / 2, H - 70, 'bold 21px Georgia, serif', CREAM, 'center');
  }
  if (state.phase !== 'playing') {
    const titles = {
      cleared: '✦ Scene Clear ✦',
      won: '✦ Every Difference Found ✦',
      timeup: 'Time Up',
    };
    roundRect(W / 2 - 330, 252, 660, 190, 20, 'rgba(8,30,36,0.9)', GOLD);
    text(titles[state.phase], W / 2, 306, 'bold 44px Georgia, serif', '#ffd98a', 'center');
    text(state.phase === 'won'
      ? `Final score ${state.score} — a flawless eye for koi and clockwork.`
      : state.phase === 'cleared'
        ? `Score ${state.score}. The next scene hides seven more.`
        : `${remaining()} still hiding. Score ${state.score}.`,
    W / 2, 356, '22px Georgia, serif', CREAM, 'center');
    text(state.phase === 'cleared' ? 'Press Enter for the next scene' : 'Press Enter to play again',
      W / 2, 402, 'bold 20px Georgia, serif', '#7fd1ae', 'center');
  }
}
function drawCursor() {
  if (!state.cursor.visible || state.phase !== 'playing') return;
  for (const origin of [LEFT, RIGHT]) {
    const x = origin.x + state.cursor.x;
    const y = origin.y + state.cursor.y;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill();
  }
}
function drawMiss(now) {
  if (!state.missMark || now > state.missMark.until) return;
  for (const origin of [LEFT, RIGHT]) {
    const x = origin.x + state.missMark.x;
    const y = origin.y + state.missMark.y;
    ctx.strokeStyle = 'rgba(255,90,80,0.95)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
  }
}
function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  if (state.phase === 'playing') {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs <= 10 && secs > 0 && secs !== state.lastTickSecond) {
      state.lastTickSecond = secs;
      tickSecond();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.phase = 'timeup';
      say('Time up — the differences keep their secrets', 4000);
    }
  }
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#123b3f');
  bg.addColorStop(1, '#081e24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  drawHeader(now);
  const altIds = new Set(level().differences.map((d) => d.id));
  drawPanel(LEFT, new Set(), now);
  drawPanel(RIGHT, altIds, now);
  drawMiss(now);
  drawCursor();
  drawFooter(now);
  requestAnimationFrame(frame);
}

/* ---------------- screenshot staging ---------------- */
function stageFromQuery() {
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  if (!scene) return;
  if (scene === 'win') {
    startLevel(LEVELS.length - 1);
    state.score = 2875;
    for (const diff of level().differences) state.found.add(diff.id);
    state.timeLeft = 74;
    state.phase = 'won';
    state.message = '';
    return;
  }
  const index = LEVELS.findIndex((lv) => lv.key === scene);
  if (index < 0) return;
  startLevel(index);
  state.score = 350 + index * 725;
  state.timeLeft = LEVELS[index].seconds - 47;
  const foundCount = Math.min(Number(params.get('found') ?? 3), level().differences.length - 1);
  level().differences.slice(0, foundCount).forEach((d) => state.found.add(d.id));
  state.streak = foundCount;
  state.message = '';
}
stageFromQuery();
if (!new URLSearchParams(location.search).get('scene')) {
  say('Find 7 differences between the twins', 3000);
}
canvas.focus();
requestAnimationFrame(frame);
