// grandma.js: Grandma's house. New twist: the cuckoo clock.
// While it cuckoos nobody can hear a thing, so that is the time for noisy mischief.
import * as A from './art.js';
import { FLOOR_Y, CEIL_Y, windowAt, books, decor as D } from './levels.js';
const { INK, C, V, R, SVG, rr, ell, line, poly, heart, star, txt, st, flower, dots, plaid, within } = A;
const G = FLOOR_Y;
const CREAM = C.cream, WOOD = C.wood, WOODD = C.terra, PINK = C.pink, MINT = C.mint, BUT = C.butter, LILAC = C.lilac, SKY = '#bfe0f4';
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

export const GRANDMA_MESS = {
  yarn: 'My yarn! It goes around the whole house!', candy: 'Who sneezed on the butterscotch?!',
  pie: 'There is a FACE print in my pie!', pots: 'Every single pot is on the floor!',
  buttons: 'Buttons! Buttons everywhere!', spools: 'My thread is one giant knot!',
  teapot: 'Not the good teapot!', slipper: 'Where is my other slipper?!',
  record: 'Who is having a dance party up there?!', cookies: 'The cookie tin is full of... whiskers?',
  lights: 'It is not even Christmas!', hat: 'Something has been sleeping in my hat!',
};

/* ---------- small props (origin at the bottom middle) ---------- */
export function at(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s, s); f(); c.restore(); }
export function yarn(c, x, y, s = 1) {
  at(c, x, y, s, () => {
    ell(c, 0, -24, 25, 24, '#ec7180', 4.5);
    c.save(); c.beginPath(); c.ellipse(0, -24, 23, 22, 0, 0, Math.PI * 2); c.clip();
    for (const [a, b, r] of [[-22, -6, 26], [-30, -14, 40], [24, -44, 28], [30, -50, 42]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#c9485c'; c.stroke(); }
    c.restore();
  });
}
const PROPS = {
  yarn(c, t) {
    if (!t.done) { rr(c, t.x - 34, t.y - 22, 68, 24, [4, 4, 14, 14], WOOD, 4.5); yarn(c, t.x - 2, t.y - 10, .9); line(c, [[t.x + 10, t.y - 50], [t.x + 32, t.y - 66]], 4, '#8a6a4a'); line(c, [[t.x + 2, t.y - 50], [t.x + 34, t.y - 50]], 4, '#8a6a4a'); return; }
    rr(c, t.x - 34, t.y - 22, 68, 24, [4, 4, 14, 14], WOOD, 4.5);
    c.beginPath(); c.moveTo(t.x, t.y - 16); c.bezierCurveTo(t.x + 60, t.y - 60, t.x + 90, t.y + 30, t.x + 150, t.y + 4); c.bezierCurveTo(t.x + 200, t.y - 30, t.x + 210, t.y + 24, t.x + 260, t.y + 6);
    c.lineWidth = 9; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#ec7180'; c.stroke(); yarn(c, t.x + 270, t.y + 4, .55);
  },
  candy(c, t) { at(c, t.x, t.y, 1, () => { c.beginPath(); c.moveTo(-22, -20); c.quadraticCurveTo(0, 14, 22, -20); c.closePath(); A.fs(c, SKY, 4); if (!t.done) for (const [a, b] of [[-12, -24], [0, -28], [12, -24]]) ell(c, a, b, 7, 6, '#ffc36b', 3); else ell(c, 0, -20, 8, 4, '#f7a3b5', 0); }); },
  pie(c, t) { at(c, t.x, t.y, 1, () => { poly(c, [[-34, -20], [34, -20], [24, 0], [-24, 0]], '#d7dbe8', 4); ell(c, 0, -20, 36, 11, '#f3c27a', 4); if (t.done) { ell(c, 0, -21, 17, 6, '#c2475e', 3); ell(c, -11, -27, 4, 3, '#c2475e', 0); ell(c, 11, -27, 4, 3, '#c2475e', 0); } else { heart(c, 0, -21, 6, '#c9485c', 2.5); for (const d of [-14, 0, 14]) { c.beginPath(); c.moveTo(d, -36); c.quadraticCurveTo(d - 8, -44, d, -52); c.quadraticCurveTo(d + 8, -60, d, -68); A.st(c, 2.5); } } }); },
  pots(c, t) {
    if (t.done) { [[-40, '#d7dbe8', .5], [4, PINK, -.4], [46, MINT, 1.2]].forEach(([d, f, r]) => { c.save(); c.translate(t.x + d, G - 12); c.rotate(r); rr(c, -18, -12, 36, 24, [3, 3, 10, 10], f, 4); line(c, [[18, -6], [34, -8]], 5); c.restore(); }); return; }
    at(c, t.x, t.y, 1, () => { rr(c, -26, -24, 52, 24, [3, 3, 10, 10], '#d7dbe8', 4); rr(c, -21, -44, 42, 20, [3, 3, 8, 8], PINK, 4); rr(c, -16, -62, 32, 18, [3, 3, 8, 8], MINT, 4); line(c, [[26, -18], [42, -20]], 5); line(c, [[-21, -38], [-34, -40]], 5); ell(c, 0, -66, 4, 4, INK, 0); });
  },
  buttons(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => jar(c)); },
  spools(c, t) { const put = (x, y, f) => { rr(c, x - 10, y - 22, 20, 22, 3, f, 3.5); rr(c, x - 13, y - 25, 26, 6, 2, WOODD, 3); rr(c, x - 13, y - 4, 26, 6, 2, WOODD, 3); }; if (!t.done) { put(t.x - 22, t.y, PINK); put(t.x + 6, t.y, MINT); put(t.x - 8, t.y - 26, BUT); } else { put(t.x - 40, t.y, PINK); put(t.x + 30, t.y, MINT); c.beginPath(); c.moveTo(t.x - 36, t.y - 10); c.bezierCurveTo(t.x - 10, t.y - 50, t.x + 10, t.y + 20, t.x + 28, t.y - 12); A.st(c, 3); } },
  teapot(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => teapot(c)); },
  slipper(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => { c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.quadraticCurveTo(34, -20, 12, -22); c.quadraticCurveTo(-2, -22, -6, -8); c.lineTo(-26, -8); c.closePath(); A.fs(c, PINK, 4); ell(c, 14, -22, 8, 7, '#fff', 3); }); },
  record(c, t, now) { at(c, t.x, t.y, 1, () => { rr(c, -34, -20, 68, 20, 5, '#d9a777', 4); ell(c, 0, -22, 26, 7, '#4a3a4e', 3.5); ell(c, 0, -22, 8, 2.5, '#ec7180', 0); c.beginPath(); c.moveTo(24, -20); c.quadraticCurveTo(40, -44, 26, -52); A.st(c, 5); poly(c, [[26, -46], [-8, -80], [30, -98], [44, -62]], BUT, 4.5); if (t.done) for (let k = 0; k < 3; k++) { const p = (now * .8 + k / 3) % 1; c.globalAlpha = 1 - p; txt(c, k % 2 ? '\u266a' : '\u266b', 4 - p * 40 + k * 14, -96 - p * 50, 24, INK, 'center', 700); c.globalAlpha = 1; } }); },
  cookies(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -26, -26, 52, 26, 6, SKY, 4); heart(c, 0, -12, 6, '#fff', 2.5); if (t.done) { ell(c, 0, -28, 22, 5, '#5c5470', 3); ell(c, 40, -4, 6, 3, '#d9a777', 2.5); ell(c, 54, -3, 4, 2, '#d9a777', 2); } else { ell(c, -10, -30, 10, 7, '#e8b27a', 3); ell(c, 8, -31, 10, 7, '#e8b27a', 3); ell(c, 8, -32, 2, 2, INK, 0); ell(c, -12, -31, 2, 2, INK, 0); } }); },
  lights(c, t, now) {
    const cols = ['#ec7180', '#fbd97c', '#8fe3b0', '#5b9fd6', '#ffb7c5'], n = 13, pts = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); pts.push(t.done ? [t.x - 90 + u * 180 + Math.sin(i * 2.4) * 22, G - 6 - Math.abs(Math.sin(i * 1.9)) * 24] : [t.x - 200 + u * 400, 92 + Math.sin((u * 3 % 1) * Math.PI) * 34]); }
    line(c, pts, 3.5, '#5aa15a'); pts.forEach(([x, y], i) => { const on = (Math.floor(now * 2) + i) % 3; c.globalAlpha = on ? 1 : .55; ell(c, x, y + 9, 6, 8, cols[i % 5], 3); c.globalAlpha = 1; });
    if (!t.done) { line(c, [[t.x, 100], [t.x, t.y - 34]], 3, '#5aa15a'); rr(c, t.x - 6, t.y - 40, 12, 14, 3, '#fff', 3); }
  },
  hat(c, t) { at(c, t.x, t.y, 1, () => { if (!t.done) rr(c, -32, -20, 64, 20, 6, LILAC, 4); const y = t.done ? 0 : -20; ell(c, 0, y - 4, 36, 8, '#ec7180', 4); c.beginPath(); c.moveTo(-22, y - 6); c.quadraticCurveTo(-22, y - 36, 0, y - 36); c.quadraticCurveTo(22, y - 36, 22, y - 6); c.closePath(); A.fs(c, '#ffb7c5', 4); star(c, 14, y - 14, 8, BUT, 2.5); }); },
};
function jar(c) { rr(c, -20, -44, 40, 44, 9, '#eaf6fd', 4.5); [[-9, -10, PINK], [6, -9, BUT], [-2, -20, MINT], [10, -24, LILAC], [-11, -27, '#ec7180']].forEach(([a, b, f]) => { ell(c, a, b, 6, 6, f, 2); ell(c, a, b, 1.3, 1.3, INK, 0); }); rr(c, -22, -54, 44, 12, 4, PINK, 4); }
function teapot(c) { ell(c, 0, -24, 28, 24, '#fff', 4.5); c.beginPath(); c.moveTo(24, -22); c.quadraticCurveTo(40, -26, 42, -44); A.st(c, 8); c.beginPath(); c.moveTo(24, -22); c.quadraticCurveTo(40, -26, 42, -44); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(-30, -26, 12, 1.2, 5); A.st(c, 5); ell(c, 0, -47, 14, 5, PINK, 3.5); ell(c, 0, -54, 4, 4, PINK, 3); heart(c, 0, -22, 8, PINK, 2.5); }
export const FALL = { buttons: jar, teapot };

function T(id, type, x, y, verb, o = {}) { return { id, type, x, y, art: 'own', draw: PROPS[id], verb, noise: 0, word: '!', sound: 'swat', ...o }; }

/* ---------- the cuckoo clock (drawn live) ---------- */
export function cuckooClock(c, x, y, k, now) {   // k: { on, warn }
  c.save(); c.translate(x, y); if (k.warn) c.rotate(Math.sin(now * 40) * .05); if (k.on) c.scale(1 + Math.sin(now * 14) * .03, 1 + Math.sin(now * 14) * .03);
  const sw = Math.sin(now * 3) * 12; line(c, [[0, 40], [sw, 92]], 3.5); ell(c, sw, 96, 9, 9, BUT, 3.5);
  for (const d of [-20, 20]) { line(c, [[d, 40], [d, 74]], 2.5); ell(c, d, 80, 5, 9, '#cc7a5a', 3); }
  rr(c, -36, -28, 72, 70, 8, '#e39a76', 5); poly(c, [[-50, -22], [0, -66], [50, -22]], '#cc7a5a', 5);
  for (const d of [-34, 34]) heart(c, d, -18, 7, PINK, 2.5);
  ell(c, 0, 14, 20, 20, CREAM, 4); line(c, [[0, 14], [0, 2]], 3); line(c, [[0, 14], [8, 18]], 3);
  rr(c, -13, -44, 26, 24, [12, 12, 2, 2], '#5c4a5a', 3.5);
  if (k.on) { const o = 16 + Math.abs(Math.sin(now * 9)) * 12; line(c, [[0, -28], [o, -28]], 5, WOODD); ell(c, o + 8, -32, 15, 13, '#5b9fd6', 4); ell(c, o + 13, -35, 2.6, 3.2, INK, 0); poly(c, [[o + 22, -35], [o + 35, -31], [o + 22, -27]], '#ffc36b', 3); ell(c, o + 6, -28, 4, 2.5, A.BL, 0); }
  else rr(c, -11, -42, 11, 21, 2, '#e8b27a', 3);
  c.restore();
}
export function drawCuckooCard(c) {
  c.fillStyle = '#cdbfe0'; c.fillRect(0, 0, 960, 430); A.sparkles(c, 960, 430, 18);
  rr(c, 24, 18, 912, 394, 30, '#fffaf0', 5);
  txt(c, "Grandma's cuckoo clock hides your noise!", 480, 58, 32, INK, 'center', 700);
  const now = performance.now() / 1000;
  [['Quiet clock: tiptoe!', '#ffe4ea'], ['CUCKOO! Be loud now!', '#e3f6ee'], ['Cucumber! Jump over it!', '#ffe4ea']].forEach(([t, f], i) => {
    const x = 50 + i * 294, cx = x + 140;
    rr(c, x, 92, 280, 256, 20, f, 4.5); rr(c, x, 300, 280, 48, [0, 0, 20, 20], WOOD, 4.5);
    if (i < 2) { cuckooClock(c, x + 66, 178, { on: i === 1 }, now); }
    if (i === 0) { A.grandma(c, x + 206, 302, .5, 0, true, 'smile', 0); txt(c, 'z z', x + 250, 180, 20, INK, 'center', 700); A.catSide(c, x + 96, 302, .6, A.CATS.leader, 1, 'crouch'); }
    if (i === 1) { A.grandma(c, x + 206, 302, .5, 0, true, 'smile', 0); PROPS.pots(c, { x: x + 90, y: 300, done: false }); A.catSide(c, x + 36, 302, .5, A.CATS.leader, 1, 'stand'); txt(c, 'CLANG!', x + 96, 226, 20, '#d8344a', 'center', 700); }
    if (i === 2) { A.cucumber(c, cx, 304, .8); A.catSide(c, cx - 6, 240, .62, A.CATS.leader, 1, 'jump'); txt(c, 'Cats HATE these.', cx, 126, 19, '#6d5560', 'center', 700); }
    txt(c, t, cx, 380, 20, INK, 'center', 700);
  });
}

/* ---------- furniture ---------- */
const doily = (c, x, y, w) => { for (let k = 0; k < w; k += 16) ell(c, x + k + 8, y + 9, 8, 7, '#fff', 2.5); rr(c, x, y - 2, w, 9, 4, '#fff', 3); };
export const F_ = {
  console(c, p) { const { x, y, w } = p; for (const d of [12, w - 24]) rr(c, x + d, y + 10, 12, G - y - 10, 4, WOODD, 4); rr(c, x + 8, y + 12, w - 16, 26, 5, '#efb891', 4); ell(c, x + w / 2, y + 25, 4, 4, INK, 0); rr(c, x, y, w, 15, 7, '#efb891', 4.5); doily(c, x + w / 2 - 32, y + 1, 64); A.plant(c, x + 26, y, .42); },
  mantel(c, p) { const { x, y, w } = p, h = G - y; rr(c, x + 14, y + 12, w - 28, h - 12, 6, '#f0a58f', 5); for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) line(c, [[x + 24 + k * 44 + (r % 2) * 20, y + 30 + r * 28], [x + 44 + k * 44 + (r % 2) * 20, y + 30 + r * 28]], 2.5, '#cc7a5a'); rr(c, x + 54, G - 124, w - 108, 124, [60, 60, 0, 0], '#5c4a5a', 5); [[0, 34, '#ff9f6b'], [0, 20, BUT]].forEach(([d, s, f]) => { c.beginPath(); c.moveTo(x + w / 2 - s, G - 14); c.quadraticCurveTo(x + w / 2 - s, G - 40, x + w / 2 + d, G - 28 - s * 1.7); c.quadraticCurveTo(x + w / 2 + s, G - 40, x + w / 2 + s, G - 14); c.closePath(); A.fs(c, f, 4); }); rr(c, x + w / 2 - 46, G - 16, 92, 14, 7, '#cc7a5a', 4); rr(c, x, y, w, 16, 7, CREAM, 5); A.frame(c, x + 24, y - 54, 44, 54, MINT); heart(c, x + 46, y - 28, 7, PINK, 2); },
  dresser(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 10, p.col || LILAC, 5); for (let yy = y + 18; yy < G - 34; yy += 46) { rr(c, x + 10, yy, w - 20, 36, 6, 'rgba(255,255,255,.45)', 3.5); ell(c, x + w / 2 - 14, yy + 18, 3.5, 3.5, INK, 0); ell(c, x + w / 2 + 14, yy + 18, 3.5, 3.5, INK, 0); } doily(c, x + w / 2 - 24, y + 1, 48); },
  sill(c, p) { const { x, y, w } = p; windowAt(c, x + 14, y - 134, w - 28, 124); rr(c, x, y, w, 14, 6, CREAM, 5); for (const d of [20, w - 30]) poly(c, [[x + d, y + 14], [x + d + 12, y + 14], [x + d + 2, y + 32]], WOODD, 3.5); },
  stove(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 10, '#fff', 5); rr(c, x + 14, y + 34, w - 28, h - 58, 8, '#5c5470', 4); ell(c, x + w / 2, G - 34, 16, 10, '#ff9f6b', 0); for (let k = 0; k < 3; k++) ell(c, x + 26 + k * (w - 52) / 2, y + 18, 5, 5, PINK, 3); rr(c, x + 12, y - 8, 36, 8, 3, '#6b6577', 3); rr(c, x + w - 48, y - 8, 36, 8, 3, '#6b6577', 3); },
  washer(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 12, '#fff', 5); line(c, [[x + 4, y + 24], [x + w - 4, y + 24]], 3.5); ell(c, x + 18, y + 13, 4, 4, PINK, 2.5); ell(c, x + 34, y + 13, 4, 4, MINT, 2.5); ell(c, x + w / 2, y + 24 + (h - 24) / 2, 30, 30, '#d7dbe8', 4.5); ell(c, x + w / 2, y + 24 + (h - 24) / 2, 21, 21, SKY, 3.5); ell(c, x + w / 2 - 4, y + 32 + (h - 24) / 2, 12, 7, PINK, 2.5); },
  sewing(c, p) { const { x, y, w } = p; for (const d of [14, w - 26]) rr(c, x + d, y + 10, 12, G - y - 10, 4, '#6b6577', 4); line(c, [[x + 24, G - 26], [x + w - 24, G - 26]], 4); rr(c, x, y, w, 16, 7, '#efb891', 4.5); const m = x + w - 96; rr(c, m, y - 12, 80, 12, 4, LILAC, 4); rr(c, m + 54, y - 58, 22, 48, 6, LILAC, 4); rr(c, m, y - 60, 76, 22, 9, LILAC, 4); rr(c, m + 4, y - 42, 14, 18, 3, LILAC, 3.5); line(c, [[m + 11, y - 24], [m + 11, y - 13]], 2.5); ell(c, m + 80, y - 48, 8, 11, BUT, 3.5); heart(c, m + 38, y - 49, 5, '#fff', 0); },
  shelf(c, p) { const { x, y, w } = p; rr(c, x, y, w, 12, 6, WOODD, 4.5); for (const d of [14, w - 22]) poly(c, [[x + d, y + 12], [x + d + 10, y + 12], [x + d + 2, y + 26]], WOODD, 3); if (p.stuff !== 0) { rr(c, x + 14, y - 22, 16, 22, 4, MINT, 3.5); ell(c, x + 46, y - 10, 11, 10, PINK, 3.5); } },
  tallbook(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 10, '#d9a777', 5); for (let yy = y + 56, i = 0; yy < G - 6; yy += 54, i++) { line(c, [[x + 4, yy], [x + w - 4, yy]], 4); books(c, x, yy, w, [[PINK, MINT, BUT], [LILAC, SKY, PINK], [MINT, BUT, LILAC]][i % 3]); } },
  quiltbed(c, p) { const { x, y, w } = p, h = G - y; for (const d of [6, w - 14]) { rr(c, x + d - 6, y - (d < 20 ? 64 : 24), 14, h + (d < 20 ? 64 : 24), 6, '#d9a777', 4.5); ell(c, x + d + 1, y - (d < 20 ? 68 : 28), 9, 9, BUT, 4); } if (p.bounce) for (let sx = x + 36; sx < x + w - 20; sx += 32) { c.beginPath(); c.moveTo(sx, y + 14); c.lineTo(sx + 9, y + 22); c.lineTo(sx - 4, y + 29); c.lineTo(sx + 9, y + 36); A.st(c, 3); } rr(c, x + 4, y + (p.bounce ? 36 : 4), w - 8, h - (p.bounce ? 52 : 20), 8, '#fff', 4.5); rr(c, x, y, w, p.bounce ? 20 : 34, 9, '#fff', 5); const cs = [PINK, BUT, MINT, SKY, LILAC]; for (let k = 0, q = x + 70; q < x + w - 24; q += 22, k++) for (let r = 0; r < (p.bounce ? 1 : 3); r++) V(c, R(q, y + r * 20, 22, 20, 2), cs[(k + r * 2) % 5], 2.8, { pat: within(q, y + r * 20, 22, 20, (k + r) % 2 ? dots('rgba(255,255,255,.8)', 9, 1.5) : plaid('rgba(255,255,255,.5)', 11, 3)) }); rr(c, x + 14, y - 16, 56, 22, 11, CREAM, 4); },
  cabinet(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 9, '#e39a76', 5); for (const d of [10, w / 2 + 3]) { rr(c, x + d, y + 22, w / 2 - 13, h - 36, 6, '#e8b27a', 3.5); for (let yy = y + 34; yy < G - 26; yy += 10) line(c, [[x + d + 7, yy], [x + d + w / 2 - 20, yy]], 2, '#e39a76'); } rr(c, x - 6, y, w + 12, 14, 6, '#d9a777', 4.5); },
  organ(c, p) { const { x, y, w } = p; rr(c, x + 8, y - 70, w - 16, 70, 10, '#e39a76', 5); for (let k = 0; k < 7; k++) rr(c, x + 26 + k * (w - 60) / 7, y - 94 - Math.sin(k / 6 * Math.PI) * 26, 16, 60 + Math.sin(k / 6 * Math.PI) * 26, [8, 8, 0, 0], BUT, 3.5); rr(c, x + 16, y + 16, w - 32, G - y - 18, 6, '#e39a76', 4.5); rr(c, x, y, w, 20, 5, '#fff', 5); for (let kx = x + 14; kx < x + w - 6; kx += 14) line(c, [[kx, y + 2], [kx, y + 18]], 2); },
  trunk(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, [18, 18, 5, 5], p.col || '#e39a76', 5); line(c, [[x + 3, y + 26], [x + w - 3, y + 26]], 4); for (const d of [18, w - 30]) rr(c, x + d, y, 12, h, 0, '#cc7a5a', 3); rr(c, x + w / 2 - 9, y + 18, 18, 20, 4, BUT, 3.5); },
  crates(c, p) { const { x, y, w } = p; for (let yy = y, i = 0; yy < G - 10; yy += 60, i++) { const h = Math.min(60, G - yy); rr(c, x + (i % 2) * 4, yy, w - (i % 2) * 4, h, 4, i % 2 ? '#efb891' : '#e8b27a', 5); rr(c, x + w / 2 - 12, yy, 24, h * .4, 2, '#f6d9a8', 3); txt(c, ['XMAS', 'HATS', 'YARN', 'MISC'][(i + (p.lab || 0)) % 4], x + w / 2, yy + h * .7, 14, '#8a5a3a', 'center', 700); } },
  beam(c, p) { const { x, y, w } = p; rr(c, x, y, w, 18, 4, '#e39a76', 5); for (let k = 20; k < w; k += 46) line(c, [[x + k, y + 6], [x + k + 22, y + 6]], 2, '#cc7a5a'); line(c, [[x + 24, y], [x + 24, CEIL_Y]], 6, '#cc7a5a'); line(c, [[x + w - 24, y], [x + w - 24, CEIL_Y]], 6, '#cc7a5a'); },
};
export const P = (kind, x, w, y, o = {}) => ({ x, w, y, kind: 'own', draw: F_[kind], ...o });

/* ---------- wall decorations ---------- */
export const portrait = (c, x, y, w, h, who) => { A.frame(c, x, y, w, h, BUT); c.save(); c.beginPath(); c.rect(x + 9, y + 9, w - 18, h - 18); c.clip(); A.cat(c, x + w / 2, y + h - 2, w / 110, A.CATS[who], 'happy'); c.restore(); };
export const rug = (c, x, rx, f) => D.rug(c, x, 456, rx, ...f);
export const ROSE = [C.coral, C.pink], GREEN = ['#7fc0a8', C.mint], SEA = [C.blue, C.sky], PLUM = ['#a58fd0', C.lilac];
const curtainRod = (c, x, w) => { line(c, [[x, 66], [x + w, 66]], 4); };
const bed = (c, x) => A.dogBed(c, x, G, .6);

export function makeGrandmaFloors() {
  return [
    {
      name: 'Floor 1: Front Hall & Sitting Room', W: 2300, clock: { x: 1240, y: 150 },
      entry: { x: 90, dir: 1 },
      exit: { x0: 2140, x1: 2290, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs' },
      jobLabel: 'Unravel the yarn ball',
      rooms: [{ x0: 0, x1: 960, style: ['#f6dff0','#e9bfe0','#f9d3b4','#e6ab82'], pat: 'stripes' }, { x0: 960, x1: 2300, style: ['#dcecc8','#b9d79c','#fdf1d0','#efc79b'], pat: 'hearts' }],
      platforms: [P('console', 240, 190, 372), P('shelf', 500, 120, 282),
        P('mantel', 660, 230, 236),
        { x: 1778, w: 264, y: G - 62, kind: 'sofa', sx: 1800, sw: 220 }, { x: 1800, w: 220, y: G - 110, kind: 'none' },
      ],
      hides: [{ x0: 1778, x1: 2042, y0: 330, y1: G + 2, what: 'behind the couch' }],
      boxes: [{ x: 1060, kind: 'basket' }],
      cukes: [{ x: 620 }],
      squeaks: [{ x0: 1190, x1: 1290 }, { x0: 1650, x1: 1740 }],
      glows: [[775, 380, 240], [1450, 180, 280]],
      treats: fishes([[300, 326], [370, 326], [560, 236], [720, 190], [830, 190], [1060, 336], [1240, 400], [1850, 292], [1910, 280], [1970, 292]]),
      things: [T('candy', 'bonus', 590, 282, 'lick the butterscotch', { word: 'slurp!', sound: 'lick' }), T('yarn', 'job', 1580, G, 'unravel the yarn', { noise: 420, word: 'wheeeee!', sound: 'yoink' })],
      guards: [{ type: 'grandma', x: 1440, dir: 1 }],
      decorate(c) {
        A.lamp(c, 180, G); D.hook(c, 90, 210); D.slippers(c, 40, G);
        portrait(c, 300, 110, 90, 100, 'leader'); portrait(c, 420, 140, 64, 74, 'follower'); windowAt(c, 520, 90, 110, 110);
        windowAt(c, 1030, 100, 120, 120); portrait(c, 1370, 90, 80, 90, 'midnight'); portrait(c, 1480, 110, 64, 74, 'stuck'); windowAt(c, 1830, 90, 140, 120);
        rug(c, 1450, 200, ROSE); A.lamp(c, 1330, G); A.plant(c, 2090, G, .8); A.bunting(c, 1600, 1800, 70); D.stack(c, 1108, G, 4); D.yarn(c, 1645, G, C.teal); D.bunny(c, 2058, G, .8); D.mushroom(c, 960 - 60, G);
      },
    },
    {
      name: 'Floor 2: Kitchen & Laundry', W: 2300, clock: { x: 1090, y: 150 },
      entry: { x: 2190, dir: -1 },
      exit: { x0: 30, x1: 150, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Stick your face in the pie',
      rooms: [{ x0: 0, x1: 960, style: ['#cfe5f6','#ffffff','#fbd0d8','#f1a9b8'], pat: 'dots' }, { x0: 960, x1: 2300, style: ['#fdeeb4','#f8d987','#a9d3e6','#7fb4cf'], pat: 'stripes' }],
      platforms: [{ x: 1640, w: 280, y: 362, kind: 'counter' }, P('stove', 1500, 130, 362), P('sill', 1330, 170, 252), P('washer', 470, 112, 340), P('washer', 590, 112, 340), P('shelf', 330, 120, 248), P('dresser', 170, 100, 330, { col: MINT }), { x: 30, w: 120, y: 140, kind: 'ledge' }, P('shelf', 190, 100, 218, { stuff: 0 })],
      hides: [], boxes: [{ x: 2030, kind: 'box' }, { x: 1230, kind: 'basket' }, { x: 390, kind: 'basket' }],
      cukes: [{ x: 1440 }, { x: 772 }],
      squeaks: [{ x0: 930, x1: 1010 }],
      glows: [[1700, 170, 260], [600, 180, 220]],
      treats: fishes([[2030, 336], [1860, 316], [1780, 316], [1565, 316], [1230, 336], [1000, 400], [646, 294], [526, 294], [390, 202], [240, 172], [90, 94]]),
      things: [T('pie', 'job', 1390, 252, 'stick your face in the pie', { noise: 200, word: 'SPLORCH!', sound: 'lick' }), T('pots', 'bonus', 1870, 362, 'knock down the pots', { noise: 2000, word: 'CLANG CLANG!', sound: 'crash' }),
        { id: 'cat1', type: 'rescue', x: 850, y: G, art: 'basket', cat: 'stuck', verb: 'free the Sneaky Cat' }],
      guards: [{ type: 'nana', x: 1500, dir: -1, a: 1130, b: 1940 }],
      decorate(c) {
        A.bunting(c, 1660, 1930, 70); for (const x of [1680, 1790]) rr(c, x, 112, 90, 90, 8, C.teal, 5), rr(c, x + 12, 124, 66, 66, 5, '#6cbcbf', 4), heart(c, x + 45, 156, 9, C.cream, 0), ell(c, x + 82, 160, 3.6, 3.6, BUT, 3); portrait(c, 1990, 120, 90, 100, 'follower');
        curtainRod(c, 420, 480); [[440, PINK], [500, MINT], [560, BUT], [640, LILAC], [710, SKY], [790, PINK]].forEach(([x, f], i) => { V(c, R(x, 70, 44, 50 + (i % 3) * 14, 6), f, 4.4, { pat: within(x, 68, 50, 90, i % 2 ? dots('rgba(255,255,255,.75)', 13, 2) : plaid('rgba(255,255,255,.5)', 14, 4)) }); for (const d of [9, 35]) rr(c, x + d - 3, 62, 6, 14, 2, C.gold, 3); });
        windowAt(c, 680, 170, 110, 100); rug(c, 1300, 150, GREEN); D.mushroom(c, 2100, G); D.socks(c, 940, G - 4); D.jar(c, 1520, 354, C.coral); A.plant(c, 2130, G, .8);
      },
    },
    {
      name: 'Floor 3: Sewing Room & Bathroom', W: 2400, clock: { x: 900, y: 140 },
      entry: { x: 120, dir: 1, drop: true },
      exit: { x0: 2250, x1: 2390, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: 'Spill the jar of buttons',
      rooms: [{ x0: 0, x1: 1270, style: ['#e6dbf5','#ffffff','#fbe3a4','#eec46a'], pat: 'stars' }, { x0: 1270, x1: 2400, style: ['#bfe4e0','#ffffff','#fdf1d0','#efc79b'], pat: 'dots' }],
      platforms: [P('sewing', 380, 240, 368), P('dresser', 700, 110, 300, { col: PINK }), P('shelf', 960, 150, 200, { stuff: 0 }), P('shelf', 850, 90, 250, { stuff: 0 }), { x: 1620, w: 220, y: 380, kind: 'tub' }, P('shelf', 1890, 120, 300)],
      hides: [{ x0: 380, x1: 620, y0: 400, y1: G + 2, what: 'under the sewing table' }],
      boxes: [{ x: 240, kind: 'basket' }, { x: 1390, kind: 'basket' }, { x: 2090, kind: 'box' }],
      cukes: [{ x: 660 }, { x: 1520 }],
      squeaks: [{ x0: 1290, x1: 1340 }],
      glows: [[500, 170, 240], [1730, 180, 260]],
      treats: fishes([[240, 336], [430, 322], [755, 254], [895, 204], [990, 154], [1390, 336], [1690, 334], [1780, 334], [1950, 254], [2090, 336]]),
      things: [T('buttons', 'job', 1080, 200, 'spill the buttons', { fall: 1, noise: 1000, word: 'PLINKA PLINKA!', sound: 'crash', col: BUT }), T('spools', 'bonus', 440, 368, 'tangle the thread', { word: 'tangle!', sound: 'fwip', noise: 100 })],
      guards: [{ type: 'dog', x: 1180, bed: 1180, dir: 1, a: 760, b: 1330 }, { type: 'grandma', x: 1985, dir: -1 }],
      decorate(c) {
        windowAt(c, 300, 100, 120, 110); portrait(c, 560, 110, 80, 90, 'stuck'); A.lamp(c, 340, G);
        [[PINK, 0], [BUT, 1], [MINT, 2], [SKY, 3], [LILAC, 4], [PINK, 5]].forEach(([f, i]) => { V(c, R(1130 + (i % 2) * 44, 90 + (i / 2 | 0) * 44, 44, 44, 3), f, 4, { pat: within(1130 + (i % 2) * 44, 90 + (i / 2 | 0) * 44, 44, 44, i % 2 ? dots('rgba(255,255,255,.8)', 12, 2) : plaid('rgba(255,255,255,.5)', 14, 4)) }); if (i % 3 === 1) flower(c, 1152 + (i % 2) * 44, 112 + (i / 2 | 0) * 44, 9, '#fff'); });
        windowAt(c, 1440, 100, 110, 110); D.mirror(c, 1715, 140); rug(c, 1950, 110, SEA); bed(c, 1180); rug(c, 560, 150, ROSE); D.yarn(c, 660 - 330, G, C.blue); D.yarn(c, 835, G, C.butter); D.stack(c, 1240, G, 3); D.slippers(c, 1870, G); D.bunny(c, 2140, G, .7);
        rr(c, 2170, 392, 60, 56, 8, '#fff', 4.5); ell(c, 2200, 388, 34, 12, PINK, 4.5); rr(c, 2174, 330, 52, 54, 8, '#fff', 4.5);
      },
    },
    {
      name: 'Floor 4: Guest Room & Library', W: 2400, halfway: true, clock: { x: 1150, y: 140 },
      entry: { x: 2300, dir: -1 },
      exit: { x0: 20, x1: 170, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs', gateRight: true },
      jobLabel: 'Knock over the good teapot',
      rooms: [{ x0: 0, x1: 1290, style: ['#f9d9b4','#eebf8c','#4fa9ad','#3d9094'], pat: 'stripes' }, { x0: 1290, x1: 2400, style: ['#fbd6dc','#f4bcc8','#dcd2ef','#bba6da'], pat: 'hearts' }],
      platforms: [P('quiltbed', 1760, 260, 390, { bounce: true }), P('shelf', 1540, 130, 200, { stuff: 0 }), P('dresser', 1380, 120, 310), P('tallbook', 900, 100, 320), P('tallbook', 740, 100, 220), P('shelf', 560, 120, 200, { stuff: 0 }), P('tallbook', 400, 96, 310)],
      hides: [{ x0: 1040, x1: 1140, y0: G - 2, y1: G + 2, what: 'in the blanket tent', fort: 1 }],
      boxes: [{ x: 2130, kind: 'basket' }, { x: 640, kind: 'box' }, { x: 300, kind: 'basket' }],
      cukes: [{ x: 1700 }, { x: 860 }],
      squeaks: [{ x0: 1240, x1: 1340 }],
      glows: [[1900, 200, 260], [700, 200, 260]],
      treats: fishes([[2130, 336], [1890, 320], [1800, 230], [1690, 160], [1600, 154], [1440, 264], [1090, 400], [950, 274], [790, 174], [448, 264], [300, 336], [240, 400]]),
      things: [T('teapot', 'job', 620, 200, 'knock over the teapot', { fall: 1, noise: 1500, word: 'CRASH!', sound: 'crash', col: '#fff' }), T('slipper', 'bonus', 1650, G, 'steal a slipper', { word: 'yoink!', sound: 'yoink', noise: 100 })],
      guards: [{ type: 'nana', x: 760, dir: -1, a: 560, b: 1180 }],
      decorate(c) {
        rr(c, 2190, G - 64, 100, 64, 6, '#e8b27a', 5); rr(c, 2212, G - 40, 56, 40, [28, 28, 0, 0], '#5c5470', 4); txt(c, 'CAVE 2', 2240, G - 52, 13, INK, 'center', 700);
        windowAt(c, 1850, 100, 130, 120); portrait(c, 2070, 120, 80, 90, 'leader'); A.lamp(c, 1580, G); rug(c, 1890, 190, SEA); A.bunting(c, 1320, 1520, 70);
        A.fort(c, 1090, G, 110); windowAt(c, 250, 100, 110, 110); portrait(c, 900, 120, 76, 86, 'midnight'); rug(c, 640, 220, ROSE); D.stack(c, 1025, G, 4); D.slippers(c, 2040, G); D.bunny(c, 1525, G, .8); D.cactus(c, 1440, 310, .8); D.stack(c, 530, G, 3);
      },
    },
    {
      name: 'Floor 5: Music Room & Sunroom', W: 2400, clock: { x: 760, y: 140 },
      entry: { x: 90, dir: 1 },
      exit: { x0: 2250, x1: 2370, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Turn on the record player',
      rooms: [{ x0: 0, x1: 1250, style: ['#cfd3f0','#ffffff','#f6a9ba','#e58a9f'], pat: 'stars' }, { x0: 1250, x1: 2400, wall: '#fff3cf', pat: 'panes' }],
      platforms: [P('organ', 280, 260, 360), P('cabinet', 1080, 120, 376), P('shelf', 900, 120, 280), { x: 1560, w: 220, y: 370, kind: 'bench' }, P('shelf', 1830, 120, 290), P('shelf', 2020, 130, 210), { x: 2250, w: 120, y: 140, kind: 'ledge' }],
      hides: [], boxes: [{ x: 610, kind: 'box' }, { x: 1320, kind: 'basket' }, { x: 2160, kind: 'box' }],
      cukes: [{ x: 1260 }, { x: 1500 }, { x: 1820 }],
      squeaks: [{ x0: 690, x1: 760 }, { x0: 980, x1: 1050 }],
      glows: [[420, 180, 240], [1700, 170, 280]],
      treats: fishes([[340, 314], [410, 314], [480, 314], [610, 336], [960, 234], [1320, 336], [1620, 324], [1720, 324], [1890, 244], [2085, 164], [2310, 94]]),
      things: [T('record', 'job', 1140, 376, 'turn on the music', { noise: 700, word: 'la la LAAA!', sound: 'record' }), T('cookies', 'bonus', 1660, 370, 'climb in the cookie tin', { noise: 100, word: 'crunch!', sound: 'lick' }),
        { id: 'cat2', type: 'rescue', x: 1420, y: G, art: 'basket', cat: 'midnight', verb: 'free the Sneaky Cat' }],
      guards: [{ type: 'grandma', x: 860, dir: 1 }, { type: 'dog', x: 2020, bed: 2020, dir: -1, a: 1500, b: 2200 }],
      decorate(c) {
        windowAt(c, 110, 100, 110, 110); portrait(c, 600, 110, 80, 90, 'leader'); A.lamp(c, 580, G); rug(c, 860, 170, ROSE); A.bunting(c, 980, 1210, 70); txt(c, '\u266a', 960, 150, 40, INK, 'center', 700); txt(c, '\u266b', 1100, 190, 34, INK, 'center', 700);
        windowAt(c, 1420, 90, 150, 130); windowAt(c, 1640, 90, 150, 130); for (const x of [1330, 1600, 1950]) { line(c, [[x, CEIL_Y], [x, 100]], 2.5); A.plant(c, x, 140, .5); } bed(c, 2020); A.plant(c, 1900, G, .9); D.stack(c, 700 - 24, G, 3); D.cactus(c, 1235, G, .8); D.mushroom(c, 1470 + 340, G); D.bunny(c, 2210, G, .8);
      },
    },
    {
      name: 'Floor 6: The Attic', W: 2400, clock: { x: 1420, y: 150 },
      entry: { x: 2300, dir: -1, drop: true },
      exit: { x0: 20, x1: 160, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb to the roof' },
      jobLabel: 'Pull down the Christmas lights',
      rooms: [{ x0: 0, x1: 1200, style: ['#eccba4','#d9a877','#e39a76','#cc7a5a'], pat: 'stripes' }, { x0: 1200, x1: 2400, style: ['#ead4c4','#fff3e4','#d9a184','#bd7c5e'], pat: 'stars' }],
      platforms: [P('crates', 1900, 120, 328), P('beam', 1660, 170, 226), P('trunk', 1500, 130, 372), P('crates', 1020, 110, 328, { lab: 1 }), P('beam', 680, 260, 210), P('trunk', 480, 130, 372, { col: LILAC }), P('crates', 360, 100, 328, { lab: 2 })],
      hides: [], boxes: [{ x: 2100, kind: 'box' }, { x: 1300, kind: 'basket' }, { x: 640, kind: 'box' }, { x: 220, kind: 'box' }],
      cukes: [{ x: 1840 }, { x: 960 }, { x: 420 }],
      squeaks: [{ x0: 1100, x1: 1180 }, { x0: 800, x1: 900 }],
      glows: [[1600, 160, 260], [810, 160, 300]],
      treats: fishes([[2100, 336], [1960, 282], [1790, 180], [1700, 180], [1565, 326], [1300, 336], [1075, 282], [900, 164], [720, 164], [545, 326], [410, 282], [220, 336]]),
      things: [T('lights', 'job', 810, 210, 'pull down the lights', { noise: 900, word: 'JINGLE CRASH!', sound: 'crash' }), T('hat', 'bonus', 1740, 226, "curl up in Grandma's hat", { word: 'purrrr', sound: 'lick' })],
      guards: [{ type: 'nana', x: 1500, dir: 1, a: 1230, b: 1900 }, { type: 'dog', x: 720, bed: 720, dir: 1, a: 250, b: 1140 }],
      decorate(c) {
        for (let x = 60; x < 2400; x += 380) { line(c, [[x, 410], [x + 90, CEIL_Y]], 14, INK); line(c, [[x, 410], [x + 90, CEIL_Y]], 7, '#e39a76'); }
        ell(c, 1140, 130, 46, 46, C.blue, 6); ell(c, 1140, 130, 36, 36, '#8f97d3', 4); line(c, [[1140, 84], [1140, 176]], 4); line(c, [[1094, 130], [1186, 130]], 4); ell(c, 1158, 112, 9, 9, '#fff3b0', 2.5);
        windowAt(c, 2130, 100, 110, 100); portrait(c, 1560, 110, 70, 80, 'follower'); bed(c, 720); rug(c, 1550, 150, GREEN);
        // dress form and an old rocking horse
        rr(c, 2214, 300, 8, 148, 3, WOODD, 4); ell(c, 2218, 300, 32, 40, PINK, 5); ell(c, 2218, G, 26, 7, WOODD, 4); A.lamp(c, 1180, G); D.stack(c, 1480, G, 3); D.yarn(c, 1870, G, C.lilac); D.bunny(c, 620 + 340, G, .8); D.fishbowl(c, 1545, 372, .7); D.mushroom(c, 180, G);
      },
    },
  ];
}
