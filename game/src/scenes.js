// Procedural painting of the three Koi & Clockwork scenes. Every scene is
// drawn twice from the same code: the left twin plain, the right twin with
// a set of difference ids switched on (see levels.js). No image assets —
// gradients, ellipses and paths only, so both panels always match except
// exactly where a difference hides.
import { PANEL } from './levels.js';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x0, y0, x1, y1, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,220,150,0)');
  circle(ctx, x, y, r, g);
}
// Deterministic scatter so both twins share every star, ripple and leaf.
function scatter(seed, count, w, h) {
  const out = [];
  let s = seed;
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const x = (s % 10000) / 10000 * w;
    s = (s * 1103515245 + 12345) % 2147483648;
    const y = (s % 10000) / 10000 * h;
    out.push([x, y]);
  }
  return out;
}

/* ---------------- Scene 1: Koi Pond at Dawn ---------------- */
function paintPond(ctx, alt) {
  rect(ctx, 0, 0, PANEL.w, 258, grad(ctx, 0, 0, 0, 258,
    [[0, '#f7c873'], [0.55, '#f2a56b'], [1, '#d97b5f']]));
  // Sun, with rays on the left twin only.
  glow(ctx, 492, 78, 92, 'rgba(255,214,140,0.85)');
  if (!alt.has('sun')) {
    ctx.strokeStyle = 'rgba(255,236,180,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(492 + Math.cos(a) * 42, 78 + Math.sin(a) * 42);
      ctx.lineTo(492 + Math.cos(a) * 58, 78 + Math.sin(a) * 58);
      ctx.stroke();
    }
  }
  circle(ctx, 492, 78, 34, '#fff3c4');
  circle(ctx, 492, 78, 27, '#ffe08a');
  // Layered mountains and pine silhouettes.
  poly(ctx, [[0, 258], [90, 150], [190, 258]], '#7a5a72');
  poly(ctx, [[120, 258], [270, 118], [420, 258]], '#5d4a68');
  poly(ctx, [[330, 258], [470, 158], [600, 258]], '#6d5570');
  poly(ctx, [[238, 152], [270, 118], [302, 152], [284, 144], [270, 156], [254, 144]], '#f6e3d4');
  for (const [x, s] of [[36, 1], [70, 0.7], [540, 0.9], [572, 0.65]]) {
    rect(ctx, x - 3, 258 - 34 * s, 6, 34 * s, '#3c2f42');
    for (let i = 0; i < 3; i++) {
      poly(ctx, [[x - 26 * s + i * 5 * s, 258 - 30 * s - i * 22 * s],
        [x + 26 * s - i * 5 * s, 258 - 30 * s - i * 22 * s],
        [x, 258 - 78 * s - i * 20 * s]], '#2e4a44');
    }
  }
  // Pond water with dawn reflections and ripples.
  rect(ctx, 0, 258, PANEL.w, PANEL.h - 258, grad(ctx, 0, 258, 0, PANEL.h,
    [[0, '#3f8f8a'], [0.4, '#2b6f74'], [1, '#17454f']]));
  ctx.fillStyle = 'rgba(255,205,130,0.35)';
  for (let i = 0; i < 9; i++) {
    const w = 26 + i * 9;
    roundRect(ctx, 492 - w / 2 + (i % 2 ? 7 : -7), 268 + i * 15, w, 5, 3, 'rgba(255,205,130,0.35)');
  }
  ctx.strokeStyle = 'rgba(220,245,240,0.35)'; ctx.lineWidth = 2;
  for (const [x, y] of scatter(41, 26, 580, 210)) {
    ctx.beginPath(); ctx.ellipse(10 + x, 272 + y, 14 + (x % 17), 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Arched bridge with posts, rails and a pennant flag.
  ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.arc(300, 356, 210, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
  ctx.strokeStyle = '#a85f47'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(300, 356, 196, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1.2 + i * 0.075);
    line(ctx, 300 + Math.cos(a) * 196, 356 + Math.sin(a) * 196,
      300 + Math.cos(a) * 222, 356 + Math.sin(a) * 222, '#7c4232', 5);
  }
  line(ctx, 262, 268, 262, 216, '#5d3428', 4);
  poly(ctx, [[262, 216], [296, 226], [262, 238]],
    alt.has('bridge-flag') ? '#2b7f8f' : '#d64541');
  // Stone lantern, lit on the left twin.
  rect(ctx, 74, 282, 20, 44, '#6b6f75');
  rect(ctx, 62, 326, 44, 10, '#565b61');
  roundRect(ctx, 64, 246, 40, 36, 4, '#7d8288');
  roundRect(ctx, 72, 254, 24, 20, 3, alt.has('lantern') ? '#3a3f45' : '#ffd98a');
  if (!alt.has('lantern')) glow(ctx, 84, 264, 52, 'rgba(255,205,120,0.55)');
  poly(ctx, [[56, 246], [112, 246], [84, 222]], '#565b61');
  circle(ctx, 84, 218, 6, '#7d8288');
  // Lily pads and the lotus bloom.
  for (const [x, y, r] of [[120, 330, 30], [206, 452, 36], [356, 330, 24], [470, 430, 32], [430, 352, 34]]) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5); ctx.closePath();
    ctx.fillStyle = '#2f7d5b'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,240,205,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (!alt.has('lotus')) {
    for (const [dx, dy, rot] of [[-14, 2, -0.7], [14, 2, 0.7], [0, -8, 0]]) {
      ellipse(ctx, 430 + dx, 344 + dy, 11, 20, '#f6a8c1', rot);
    }
    circle(ctx, 430, 344, 7, '#ffd166');
  } else {
    ellipse(ctx, 430, 348, 9, 15, '#c96f8e');
  }
  // Koi: body, tail, fins and spots. The gold one pales on the right.
  const koi = (x, y, rot, body, spot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    poly(ctx, [[-34, 0], [-56, -16], [-50, 0], [-56, 16]], body);
    ellipse(ctx, 0, 0, 38, 15, body);
    ellipse(ctx, -6, -4, 13, 8, spot);
    ellipse(ctx, 14, 5, 9, 6, spot);
    circle(ctx, 28, -5, 3, '#22303a');
    ctx.restore();
  };
  koi(168, 398, 0.35, alt.has('koi-gold') ? '#f2ede2' : '#f4a940',
    alt.has('koi-gold') ? '#d8d2c2' : '#d64541');
  koi(330, 438, -0.25, '#f2ede2', '#d64541');
  koi(486, 312, 2.8, '#e4572e', '#fff3e0');
  // Dragonfly over the reeds.
  for (const x of [292, 306, 336, 350]) {
    ctx.strokeStyle = '#2e6b4f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, 300);
    ctx.quadraticCurveTo(x - 6, 240, x + (x % 13) - 6, 196); ctx.stroke();
  }
  if (!alt.has('dragonfly')) {
    ellipse(ctx, 306, 140, 20, 6, 'rgba(210,240,255,0.75)', -0.5);
    ellipse(ctx, 332, 140, 20, 6, 'rgba(210,240,255,0.75)', 0.5);
    line(ctx, 318, 132, 318, 172, '#1f7a8c', 6);
    circle(ctx, 318, 130, 6, '#155e6b');
  }
  // Frog on its rock, or just the rock.
  ellipse(ctx, 528, 462, 44, 18, '#5c666d');
  ellipse(ctx, 528, 454, 34, 13, '#78828a');
  if (!alt.has('frog')) {
    ellipse(ctx, 528, 438, 20, 14, '#58a05c');
    circle(ctx, 516, 426, 7, '#58a05c'); circle(ctx, 540, 426, 7, '#58a05c');
    circle(ctx, 516, 425, 3.4, '#fff'); circle(ctx, 540, 425, 3.4, '#fff');
    circle(ctx, 516, 425, 1.8, '#1d2b1f'); circle(ctx, 540, 425, 1.8, '#1d2b1f');
    ctx.strokeStyle = '#2e5b34'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(528, 440, 9, 0.25, Math.PI - 0.25); ctx.stroke();
  }
}

/* ---------------- Scene 2: The Clockwork Tea Room ---------------- */
function paintTeaRoom(ctx, alt) {
  rect(ctx, 0, 0, PANEL.w, 380, grad(ctx, 0, 0, 0, 380,
    [[0, '#6b4a5e'], [1, '#4a3247']]));
  rect(ctx, 0, 380, PANEL.w, 120, '#3a2a33');
  for (let i = 0; i < 8; i++) line(ctx, i * 86 - 40, 500, i * 86 + 30, 380, 'rgba(0,0,0,0.25)', 3);
  ellipse(ctx, 300, 452, 220, 40, '#7a3b4f');
  ellipse(ctx, 300, 452, 186, 31, '#8f4a5c');
  ellipse(ctx, 300, 452, 150, 23, '#7a3b4f');
  // Framed print: a koi on the left, a gear on the right.
  roundRect(ctx, 72, 92, 112, 116, 4, '#2e2230');
  roundRect(ctx, 80, 100, 96, 100, 3, '#e9dcc3');
  if (!alt.has('picture')) {
    ellipse(ctx, 128, 152, 30, 13, '#e4572e', -0.4);
    poly(ctx, [[102, 162], [86, 150], [88, 172]], '#e4572e');
    circle(ctx, 148, 144, 3, '#22303a');
    ctx.strokeStyle = '#2b7f8f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(128, 182, 30, 7, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    drawGear(ctx, 128, 150, 30, 9, '#b08a3e', '#e9dcc3');
    circle(ctx, 128, 150, 9, '#8a6a2e');
  }
  // Wall clock with brass rim; the hands jump on the right twin.
  glow(ctx, 300, 108, 78, 'rgba(255,220,160,0.28)');
  circle(ctx, 300, 108, 52, '#b08a3e');
  circle(ctx, 300, 108, 45, '#f4ead2');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    line(ctx, 300 + Math.cos(a) * 38, 108 + Math.sin(a) * 38,
      300 + Math.cos(a) * 43, 108 + Math.sin(a) * 43, '#6b4a2e', 3);
  }
  const hourA = (alt.has('clock') ? 5 : 4) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = 10 / 60 * Math.PI * 2 - Math.PI / 2;
  line(ctx, 300, 108, 300 + Math.cos(hourA) * 26, 108 + Math.sin(hourA) * 26, '#3a2a33', 6);
  line(ctx, 300, 108, 300 + Math.cos(minA) * 38, 108 + Math.sin(minA) * 38, '#3a2a33', 4);
  circle(ctx, 300, 108, 5, '#b08a3e');
  // Hanging lamp, amber or teal.
  line(ctx, 492, 0, 492, 58, '#2e2230', 4);
  glow(ctx, 492, 96, 84, alt.has('lamp') ? 'rgba(110,230,220,0.4)' : 'rgba(255,205,120,0.5)');
  poly(ctx, [[462, 104], [522, 104], [504, 62], [480, 62]], alt.has('lamp') ? '#1f7a8c' : '#d98a3d');
  circle(ctx, 492, 106, 11, alt.has('lamp') ? '#bff3ec' : '#ffe6b0');
  // Shelf of teapots; one is gone on the right.
  rect(ctx, 392, 282, 176, 10, '#2e2230');
  rect(ctx, 392, 196, 176, 8, '#2e2230');
  const teapot = (x, y, colour) => {
    ellipse(ctx, x, y, 24, 17, colour);
    poly(ctx, [[x + 20, y - 4], [x + 36, y - 14], [x + 24, y + 4]], colour);
    ctx.strokeStyle = colour; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x - 26, y - 2, 10, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
    circle(ctx, x, y - 18, 5, colour);
  };
  teapot(428, 176, '#2b7f8f');
  teapot(496, 176, '#c9563c');
  teapot(420, 262, '#7a9e43');
  if (!alt.has('teapot')) teapot(452, 262, '#b08a3e');
  teapot(524, 262, '#5d6fb8');
  for (const x of [404, 452, 500, 544]) roundRect(ctx, x, 214, 22, 30, 3, '#e9dcc3');
  // Low table, steam, and the teacups (one missing on the right).
  roundRect(ctx, 196, 392, 208, 14, 5, '#2e2230');
  rect(ctx, 216, 406, 12, 34, '#241a26');
  rect(ctx, 372, 406, 12, 34, '#241a26');
  ellipse(ctx, 300, 386, 34, 12, '#8a4b3a');
  const cup = (x) => {
    poly(ctx, [[x - 16, 372], [x + 16, 372], [x + 11, 390], [x - 11, 390]], '#f4ead2');
    ellipse(ctx, x, 372, 16, 4.5, '#c98a4b');
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 4, 362);
    ctx.quadraticCurveTo(x - 10, 348, x - 2, 336); ctx.stroke();
  };
  cup(232);
  if (!alt.has('cups')) cup(268);
  cup(340);
  teapot(300, 356, '#3a2a33');
  // Cat asleep on its cushion, or an empty cushion.
  ellipse(ctx, 118, 448, 66, 22, '#2b7f8f');
  ellipse(ctx, 118, 442, 56, 18, '#35919f');
  if (!alt.has('cat')) {
    ellipse(ctx, 118, 428, 44, 20, '#e08a4c');
    circle(ctx, 82, 416, 17, '#e08a4c');
    poly(ctx, [[70, 404], [74, 388], [84, 400]], '#e08a4c');
    poly(ctx, [[88, 400], [98, 388], [100, 404]], '#e08a4c');
    ctx.strokeStyle = '#b96a32'; ctx.lineWidth = 3;
    for (const dx of [-8, 6, 20]) {
      ctx.beginPath(); ctx.arc(118 + dx, 424, 12, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
    }
    ctx.strokeStyle = '#e08a4c'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(158, 436, 18, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    line(ctx, 74, 418, 84, 418, '#7a4a24', 2.5);
    circle(ctx, 92, 424, 2.4, '#c96f8e');
  }
  // Floor gear leaning by the wall; its inner ring vanishes on the right.
  drawGear(ctx, 540, 412, 40, 10, '#b08a3e', '#3a2a33');
  if (!alt.has('gear')) {
    ctx.strokeStyle = '#8a6a2e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(540, 412, 22, 0, Math.PI * 2); ctx.stroke();
  }
  circle(ctx, 540, 412, 10, '#6b4a2e');
  // Bunting across the top for warmth.
  ctx.strokeStyle = 'rgba(233,220,195,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(300, 66, 600, 22); ctx.stroke();
  const flagColours = ['#d64541', '#e8c578', '#2b7f8f', '#7a9e43'];
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const x = t * 600;
    const y = 26 + Math.sin(t * Math.PI) * 22 - t * 4;
    poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 20]], flagColours[i % 4]);
  }
}
function drawGear(ctx, x, y, r, teeth, fill, hole) {
  ctx.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    const a = i / teeth * Math.PI * 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillRect(r - 4, -6, 12, 12);
    ctx.restore();
  }
  circle(ctx, x, y, r, fill);
  circle(ctx, x, y, r * 0.42, hole);
}

/* ---------------- Scene 3: Aurora Greenhouse ---------------- */
function paintGreenhouse(ctx, alt) {
  rect(ctx, 0, 0, PANEL.w, PANEL.h, grad(ctx, 0, 0, 0, PANEL.h,
    [[0, '#0d2138'], [0.55, '#14324a'], [1, '#1c463e']]));
  for (const [x, y] of scatter(97, 90, 600, 300)) {
    circle(ctx, x, y, (x % 3) * 0.6 + 0.7, 'rgba(255,255,255,0.8)');
  }
  // Aurora ribbons: green on the left twin, violet on the right.
  const aurora = alt.has('aurora')
    ? ['rgba(178,120,255,0.5)', 'rgba(120,90,230,0.38)', 'rgba(240,140,220,0.3)']
    : ['rgba(90,255,170,0.5)', 'rgba(60,220,200,0.38)', 'rgba(160,255,190,0.3)'];
  aurora.forEach((colour, band) => {
    ctx.beginPath();
    ctx.moveTo(-20, 92 - band * 26);
    for (let x = 0; x <= 620; x += 40) {
      ctx.lineTo(x, 92 - band * 26 + Math.sin(x / 95 + band * 1.7) * 26);
    }
    for (let x = 620; x >= -20; x -= 40) {
      ctx.lineTo(x, 138 - band * 26 + Math.sin(x / 95 + band * 1.7) * 26);
    }
    ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
  });
  // Moon, full or crescent.
  glow(ctx, 516, 84, 70, 'rgba(240,245,255,0.4)');
  circle(ctx, 516, 84, 27, '#f4f1de');
  circle(ctx, 506, 76, 5, '#ddd8c2'); circle(ctx, 526, 94, 4, '#ddd8c2');
  if (alt.has('moon')) circle(ctx, 530, 76, 24, '#10263e');
  // Glass dome arcs and mullions.
  ctx.strokeStyle = 'rgba(190,230,235,0.4)'; ctx.lineWidth = 3;
  for (const r of [150, 230, 310]) {
    ctx.beginPath(); ctx.arc(300, 500, r, Math.PI, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + i / 6 * Math.PI;
    line(ctx, 300 + Math.cos(a) * 150, 500 + Math.sin(a) * 150,
      300 + Math.cos(a) * 310, 500 + Math.sin(a) * 310, 'rgba(190,230,235,0.3)', 2.5);
  }
  rect(ctx, 0, 462, PANEL.w, 38, '#14342c');
  // String of warm bulbs across the dome; one is out on the right.
  ctx.strokeStyle = 'rgba(240,230,200,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(30, 130); ctx.quadraticCurveTo(300, 216, 570, 126); ctx.stroke();
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = 30 + t * 540;
    const y = 130 + Math.sin(t * Math.PI) * 52 - t * 4;
    const out = alt.has('bulb') && i === 7;
    if (!out) glow(ctx, x, y + 10, 26, 'rgba(255,214,140,0.65)');
    line(ctx, x, y, x, y + 7, '#0d2138', 2.5);
    circle(ctx, x, y + 12, 6, out ? '#41525e' : '#ffd98a');
  }
  // Layered plants: ferns, monstera leaves, potted shrubs.
  const fern = (x, y, s, colour) => {
    ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + i * 16 * s, y - 44 * s, x + i * 30 * s, y - 66 * s + Math.abs(i) * 9 * s);
      ctx.stroke();
    }
  };
  fern(70, 470, 1.15, '#2e7d5b');
  fern(540, 472, 1.05, '#35916a');
  fern(170, 478, 0.8, '#256b4e');
  fern(430, 480, 0.85, '#2e7d5b');
  for (const [x, y, rot] of [[120, 330, -0.6], [150, 300, -0.2], [96, 296, -1],
      [470, 286, 0.5], [506, 318, 0.9], [438, 262, 0.15]]) {
    ellipse(ctx, x, y, 17, 40, '#2f8f63', rot);
    line(ctx, x, y + 34, x + Math.sin(rot) * -30, y - 34, 'rgba(200,245,215,0.55)', 2.5);
  }
  // Orchid on its stand: pink blooms, or white on the right.
  rect(ctx, 462, 392, 48, 8, '#0d2138');
  rect(ctx, 482, 400, 8, 62, '#0d2138');
  poly(ctx, [[468, 356], [504, 356], [498, 392], [474, 392]], '#c9563c');
  ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(486, 356); ctx.quadraticCurveTo(478, 316, 492, 288); ctx.stroke();
  const bloom = alt.has('orchid') ? '#f6f2e8' : '#f28bb4';
  for (const [x, y] of [[492, 288], [476, 308], [500, 322], [468, 330], [486, 344]]) {
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 8, 5, bloom, a);
    }
    circle(ctx, x, y, 3.4, '#ffd166');
  }
  // Stone fountain; the jet stops on the right twin.
  ellipse(ctx, 292, 446, 96, 24, '#5c707c');
  ellipse(ctx, 292, 438, 84, 19, '#7fb3b8');
  rect(ctx, 282, 386, 20, 52, '#5c707c');
  ellipse(ctx, 292, 388, 40, 11, '#6d828e');
  ellipse(ctx, 292, 384, 33, 8, '#93c4c9');
  if (!alt.has('fountain')) {
    ctx.strokeStyle = 'rgba(205,240,250,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-26, -12, 0, 12, 26]) {
      ctx.beginPath(); ctx.moveTo(292, 372);
      ctx.quadraticCurveTo(292 + dx * 0.7, 330, 292 + dx * 1.7, 434); ctx.stroke();
    }
    circle(ctx, 292, 368, 6, '#dff6fb');
  }
  // Watering can, sage green or copper.
  const canColour = alt.has('can') ? '#c47b4a' : '#7a9e7e';
  roundRect(ctx, 68, 414, 58, 42, 8, canColour);
  poly(ctx, [[68, 424], [34, 402], [40, 392], [72, 410]], canColour);
  circle(ctx, 36, 396, 9, canColour);
  ctx.strokeStyle = canColour; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(97, 412, 22, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(132, 435, 15, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // Butterfly drifting over the leaves.
  if (!alt.has('butterfly')) {
    ellipse(ctx, 182, 196, 17, 11, '#f2a65a', -0.6);
    ellipse(ctx, 212, 196, 17, 11, '#f2a65a', 0.6);
    ellipse(ctx, 186, 216, 12, 8, '#d97b5f', 0.5);
    ellipse(ctx, 208, 216, 12, 8, '#d97b5f', -0.5);
    line(ctx, 197, 190, 197, 224, '#3a2a33', 5);
    ctx.strokeStyle = '#3a2a33'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(197, 190); ctx.quadraticCurveTo(186, 176, 178, 174); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(197, 190); ctx.quadraticCurveTo(208, 176, 216, 174); ctx.stroke();
  }
  // Fireflies for depth.
  for (const [x, y] of scatter(7, 22, 560, 300)) {
    glow(ctx, 20 + x, 170 + y, 9, 'rgba(255,240,170,0.8)');
    circle(ctx, 20 + x, 170 + y, 1.8, '#fff6c9');
  }
}

const PAINTERS = { pond: paintPond, tearoom: paintTeaRoom, greenhouse: paintGreenhouse };

// Paint one panel of a scene at (ox, oy). `altIds` is the set of difference
// ids switched on for this twin (empty for the left picture).
export function paintScene(ctx, levelKey, ox, oy, altIds) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(ox, oy, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.translate(ox, oy);
  PAINTERS[levelKey](ctx, altIds);
  ctx.restore();
}
