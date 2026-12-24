// tower.js: the Tiny Apartment Tower, the finale. Twelve tiny apartments, and every twist from the street is back.
// Floors are written left to right; every second one is mirrored, so you zigzag up the building.
// There is a Cave every three floors (1, 4, 7 and 10), so getting caught never costs much.
import * as A from './art.js';
import { FLOOR_Y, CEIL_Y, windowAt, decor as D } from './levels.js';
import { P, F_, at, portrait, rug, ROSE, GREEN, SEA, PLUM } from './grandma.js';
import { hayTufts, lantern, drawSheep } from './farm.js';
import { palm, ring, starfish, lights } from './beach.js';
import { drapes, column, oval, topiary, drawChandelier, drawDot } from './fancy.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, heart, star, txt, flower, dots, plaid, within, scallop, leaf } = A;
const G = FLOOR_Y, STEEL = '#cfd8ea', NIGHT = '#5c5470';
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

export const LANDLORD = { hair: '#7d5a66', robe: '#7fc0a8', scrunch: '#fbd97c', noMug: true };
export const TOWER_MESS = {
  buzzers: 'Who rang EVERY buzzer in the building?!', letters: 'My mail has been slept on!',
  puzzle: 'One thousand pieces! I was nearly done!', teeth: 'Has anybody seen my teeth?',
  dominoes: 'It took all day to line those up!', crayonwall: 'There is a cat drawing on the wall!',
  popcorn: 'Popcorn! In my slippers!', sunflower: 'Something ate the middle of my sunflower!',
  plug: 'Who pulled the plug? I was in there!', soap: 'There are teeth marks in the soap!',
  bone: 'The dog is crying. His bone is gone!', squeaky: 'Who squeaked the squeaky toy at midnight?!',
  disco: 'The disco ball will not stop spinning!', headphones: 'My headphones are covered in fur!',
  feathers: 'It is snowing feathers in here!', egg: 'The goose wants her egg back!',
  drums: 'WHO was playing the drums?!', tambourine: 'My tambourine! It ran away jingling!',
  punch: 'The fruit punch is on the ceiling!', sunhat: 'A cat has been napping in my sun hat!',
  allsocks: 'Not ONE of these socks matches!', bubbles: 'The laundry room is full of bubbles!',
  partycake: 'They ate the cake! The WHOLE cake!', balloon: 'POP! I nearly fainted!',
};

/* ---------- mischief ---------- */
export function discoBall(c, x, y, r = 30, turn = 0) {
  const q = E(x, y, r, r); V(c, q, STEEL, 4.8); c.save(); c.clip(q);
  const cols = [C.pink, C.sky, C.butter, C.mint, C.lilac, '#fff'];
  for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) { const k = ((i + 3 + turn) % 7 + 7) % 7 - 3.5; rr(c, x + Math.sin(k / 3.5 * 1.45) * r - r * .16, y + j * r * .4 - r * .17, r * .32 * Math.max(.3, Math.cos(k / 3.5 * 1.3)), r * .34, 2, cols[(i + j * 2 + 14) % 6], 0); }
  c.restore(); V(c, E(x, y, r, r), 'rgba(255,255,255,0)', 4.8);
}
const popMachine = c => { rr(c, -30, -74, 60, 74, 7, C.coral, 4.8); rr(c, -22, -62, 44, 38, 4, '#fff8e2', 4); for (const [a, b] of [[-13, -32], [-3, -36], [8, -31], [15, -36], [-8, -42], [5, -44]]) V(c, scallop(a, b, 6, 5, 5), C.butter, 2.6); V(c, SVG('M-36 -74Q0 -98 36 -74Z', 14), C.butter, 4.6); };
const punchBowl = c => { V(c, SVG('M-38 -40L38 -40Q34 -8 10 -6L16 0L-16 0L-10 -6Q-34 -8 -38 -40Z', 28), '#f58fa0', 4.8); ell(c, 0, -40, 38, 8, '#ffb9c2', 4.4); for (const [a, f] of [[-16, C.gold], [6, C.leaf], [20, C.gold]]) ell(c, a, -42, 7, 5, f, 3); line(c, [[24, -42], [40, -70]], 6, STEEL); };
export const TOWER_FALL = { popcorn: popMachine, punch: punchBowl };
const letter = (c, x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); rr(c, -17, -12, 34, 24, 3, '#fffdf8', 3.8); line(c, [[-16, -10], [0, 3], [16, -10]], 3); heart(c, 0, 4, 4, f, 0); c.restore(); };
const PROPS = {
  buzzers(c, t, now) { at(c, t.x, t.y, 1, () => { rr(c, -46, -168, 92, 112, 10, STEEL, 5); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const on = t.done && Math.sin(now * 12 + i * 2 + j) > 0; if (on) A.glow(c, -26 + i * 26, -150 + j * 25, 20, 'rgba(255,220,110,.7)'); ell(c, -26 + i * 26, -150 + j * 25, 8.5, 8.5, on ? '#ffe066' : [C.coral, C.teal, C.butter][i], 3.6); } }); },
  letters(c, t) { if (!t.done) { letter(c, t.x - 16, t.y - 12, -.15, C.coral); letter(c, t.x + 16, t.y - 12, .12, C.teal); letter(c, t.x, t.y - 28, .05, C.pink); } else [[-50, .5], [-10, -.4], [44, .9]].forEach(([a, r]) => letter(c, t.x + a, G - 12, r, C.coral)); },
  puzzle(c, t) { const n = t.done ? 0 : 1; at(c, t.x, t.y, 1, () => { if (n) { rr(c, -52, -10, 104, 10, 3, C.sky, 4.4); for (let i = 0; i < 5; i++) ell(c, -40 + i * 20, -13, 7, 5, [C.coral, C.butter, C.mint, C.lilac, C.pink][i], 3); } }); if (!n) for (let i = 0; i < 9; i++) { const x = t.x - 90 + i * 23; rr(c, x, G - 11 - (i % 3) * 2, 15, 11, 3, [C.coral, C.butter, C.mint, C.lilac, C.pink][i % 5], 3.2); } },
  teeth(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => { V(c, SVG('M-20 -44L20 -44L15 0L-15 0Z', 20), 'rgba(207,234,246,.9)', 4.6); V(c, SVG('M-11 -22Q0 -34 11 -22L11 -10Q0 -4 -11 -10Z', 10), C.pink, 3.6); for (const a of [-7, -1, 5]) rr(c, a - 2, -20, 5, 7, 1, '#fff', 2); }); },
  dominoes(c, t) { for (let i = 0; i < 7; i++) { c.save(); c.translate(t.x - 66 + i * 22, t.y); c.rotate(t.done ? 1.15 : 0); rr(c, -6, -40, 12, 40, 3, [C.coral, '#fffdf8', C.teal][i % 3], 4); ell(c, 0, -30, 2, 2, INK, 0); ell(c, 0, -12, 2, 2, INK, 0); c.restore(); } },
  crayonwall(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -24, -10, 48, 10, 3, C.butter, 4); for (const [a, f] of [[-14, C.coral], [0, C.teal], [14, C.leaf]]) { rr(c, a - 4, -28, 8, 20, 2, f, 3.4); } if (t.done) { const y = -92; c.beginPath(); c.arc(0, y, 24, 0, 7); A.st(c, 4); line(c, [[-20, y - 14], [-22, y - 36], [-6, y - 24]], 4, C.coral); line(c, [[20, y - 14], [22, y - 36], [6, y - 24]], 4, C.coral); for (const m of [-1, 1]) { ell(c, m * 9, y - 3, 3, 4, INK, 0); line(c, [[m * 14, y + 6], [m * 36, y + 2]], 3, C.tealD || C.teal); } } }); },
  popcorn(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => popMachine(c)); else for (let i = 0; i < 12; i++) V(c, scallop(t.x - 90 + i * 16, G - 5 - (i % 3) * 4, 7, 6, 5), i % 2 ? C.butter : '#fff8e2', 2.8); },
  sunflower(c, t) { at(c, t.x, t.y, 1, () => { V(c, SVG('M-16 -26L16 -26L11 0L-11 0Z', 14), C.coral, 4.4); line(c, [[0, -26], [0, -56]], 5, C.leafD); V(c, scallop(0, -68, 21, 21, 10), C.butter, 4.4); ell(c, 0, -68, 11, 11, t.done ? '#fff6d8' : '#a9705a', 3.4); }); },
  plug(c, t, now) { at(c, t.x, t.y, 1, () => { line(c, [[0, 0], [0, -26], [t.done ? 26 : 10, t.done ? -44 : -14]], 3.4, '#8f8aa8'); V(c, E(t.done ? 26 : 10, t.done ? -48 : -10, 12, 8), C.coral, 4.4); }); if (t.done) for (let i = 0; i < 6; i++) { const k = (now * .7 + i / 6) % 1; ell(c, t.x - 40 + i * 14, t.y - 10 - k * 60, 6, 6, `rgba(180,225,245,${1 - k})`, 0); } },
  soap(c, t) { at(c, t.x, t.y, 1, () => { ell(c, 0, -4, 30, 7, C.sky, 4.4); V(c, R(-20, -24, 40, 20, 9), C.pink, 4.6); if (t.done) for (const m of [-6, 2, 10]) ell(c, m + 8, -24, 4, 4, '#fff4ee', 0); }); },
  bone(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => { for (const m of [-1, 1]) for (const k of [-17, -7]) ell(c, m * 24, k, 9, 8, '#fff6e0', 4.4); rr(c, -24, -19, 48, 14, 5, '#fff6e0', 4.4); rr(c, -22, -17, 44, 10, 3, '#fff6e0', 0); }); },
  squeaky(c, t, now) { at(c, t.x, t.y, 1, () => { const q = t.done ? Math.sin(now * 16) * 2 : 0; V(c, E(0, -20, 21, 20 + q), C.butter, 4.8); for (const m of [-1, 1]) { ell(c, m * 7, -24, 2.6, 3.4, INK, 0); ell(c, m * 13, -16, 4, 3, C.pink, 0); } c.beginPath(); c.arc(0, -17, 5, .2, 2.9); A.st(c, 2.6); rr(c, -6, -46, 12, 8, 3, C.coral, 3.6); }); },
  disco(c, t, now) { const x = t.x, y = t.y - 40; rr(c, x - 26, t.y - 8, 52, 8, 4, NIGHT, 4.4); discoBall(c, x, y + 2, 32, t.done ? now * 5 : 0); if (t.done) for (let i = 0; i < 6; i++) { const a = now * 1.3 + i * 1.05; A.glow(c, x + Math.cos(a) * 170, y + 90 + Math.sin(a * 1.4) * 80, 34, ['rgba(246,169,186,.7)', 'rgba(159,208,238,.7)', 'rgba(251,217,124,.7)'][i % 3]); } },
  headphones(c, t) { at(c, t.x, t.y, 1, () => { c.beginPath(); c.arc(0, -20, 21, Math.PI, 0); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5.4; c.strokeStyle = C.coral; c.stroke(); for (const m of [-1, 1]) V(c, E(m * 21, -13, 9, 13), C.teal, 4.4); if (t.done) for (const m of [-12, 0, 11]) line(c, [[m, -42], [m + 4, -52]], 3, '#f2a05a'); }); },
  feathers(c, t, now) { A.pillow(c, t.x, t.y - 20, 76, 42, t.done ? C.sky : '#fffdf8', t.done ? .3 : 0); if (t.done) for (let i = 0; i < 10; i++) { const k = (now * .16 + i / 10) % 1; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 3); leaf(c, t.x - 130 + i * 28 + Math.sin(now * 2 + i) * 12, 230 + k * 210, 20, Math.sin(now * 2 + i), '#fff', 3); c.restore(); } },
  egg(c, t) { if (!t.done) at(c, t.x, t.y + 2, 1, () => { V(c, E(0, -18, 15, 19), C.gold, 4.8); star(c, -3, -19, 6, '#fff6d8', 0); }); },
  drums(c, t, now) { const q = t.done ? Math.abs(Math.sin(now * 18)) * 5 : 0; at(c, t.x, t.y, 1, () => { V(c, E(0, -38, 42, 38), C.coral, 5); V(c, E(0, -38, 31, 28), '#fff8ec', 4); star(c, 0, -38, 13, C.butter, 3.4); for (const m of [-1, 1]) { line(c, [[m * 58, 0], [m * 58, -94]], 5, '#8f8aa8'); V(c, E(m * 58, -96 + q * m, 28, 6), C.butter, 4.4); rr(c, m * 25 - 21, -98, 42, 24, 5, C.teal, 4.4); ell(c, m * 25, -98, 21, 5, '#fff8ec', 3.6); } }); },
  tambourine(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => { V(c, E(0, -24, 25, 24), C.terra, 4.8); V(c, E(0, -24, 17, 16), '#fff4e2', 3.6); for (const [a, b] of [[-21, -24], [21, -24], [0, -45], [0, -4]]) ell(c, a, b, 5, 5, C.gold, 3); }); },
  punch(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => punchBowl(c)); else V(c, E(t.x + 10, G + 3, 84, 9), '#f58fa0', 4); },
  sunhat(c, t) { at(c, t.x, t.y, 1, () => { ell(c, 0, -7, 38, 9, C.butter, 4.6); V(c, SVG('M-20 -10Q-20 -36 0 -36Q20 -36 20 -10Z', 20), C.butter, 4.6); rr(c, -21, -17, 42, 9, 3, C.coral, 3.6); if (t.done) for (const m of [-1, 1]) poly(c, [[m * 16, -32], [m * 13, -46], [m * 5, -36]], '#f2a05a', 3.6); }); },
  allsocks(c, t) { at(c, t.x, t.y, 1, () => A.basket(c, 0, 0, .95)); const sock = (x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); V(c, SVG('M-7 -26L7 -26L7 -8Q20 -6 19 2L19 5L-7 5Z', 12), f, 4); rr(c, -9, -29, 18, 7, 3, '#fff', 3); c.restore(); }; const fs = [C.coral, C.teal, C.butter, C.lilac, C.pink, C.blue]; for (let i = 0; i < 6; i++) t.done ? sock(t.x - 110 + i * 44, G - 5 - (i % 2) * 6, i * 1.3, fs[i]) : sock(t.x - 34 + i * 13, t.y - 48 - (i % 2) * 8, (i - 2.5) * .25, fs[i]); },
  bubbles(c, t, now) { at(c, t.x, t.y, 1, () => { rr(c, -18, -46, 36, 46, 5, C.butter, 4.8); star(c, 0, -22, 9, '#fff', 3); }); if (t.done) for (let i = 0; i < 9; i++) { const k = (now * .22 + i / 9) % 1; ell(c, t.x - 80 + i * 20 + Math.sin(now + i) * 8, t.y - 20 - k * 150, 9 + i % 3 * 4, 9 + i % 3 * 4, `rgba(200,232,248,${.8 * (1 - k)})`, 2); } },
  partycake(c, t) { at(c, t.x, t.y, 1, () => { ell(c, 0, -2, 66, 8, STEEL, 4.4); const L = t.done ? [[58, -4, C.pink]] : [[58, -4, C.pink], [45, -34, C.butter], [32, -62, C.mint], [19, -88, C.pink]]; for (const [w, y, f] of L) { V(c, R(-w, y - 30, w * 2, 30, 7), f, 4.8); for (let k = -w + 8; k < w - 3; k += 14) ell(c, k, y - 27, 7, 6, '#fff', 0); } if (!t.done) { rr(c, -4, -140, 8, 22, 2, C.coral, 3.4); V(c, SVG('M0 -160Q9 -146 0 -141Q-9 -146 0 -160Z', 8), '#ffb84d', 3); } else for (const [a, b] of [[-30, -40], [0, -44], [28, -39]]) ell(c, a, b, 13, 6, '#fff', 3.4); }); },
  balloon(c, t, now) { if (t.done) return; [[-24, -76, C.coral], [4, -96, C.butter], [28, -72, C.teal]].forEach(([a, b, f], i) => { const x = t.x + a + Math.sin(now * 1.4 + i) * 3, y = t.y + b; line(c, [[t.x, t.y - 4], [x, y + 24]], 2.8); V(c, E(x, y, 19, 24), f, 4.6); }); },
};
const T = (id, type, x, y, verb, o = {}) => ({ id, type, x, y, art: 'own', draw: PROPS[id], verb, noise: 0, word: '!', sound: 'swat', ...o });

/* ---------- a little new furniture ---------- */
Object.assign(F_, {
  mailboxes(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 6, C.teal, 5); const n = Math.floor((w - 12) / 34); for (let yy = y + 14; yy < G - 24; yy += 30) for (let i = 0; i < n; i++) { rr(c, x + 9 + i * (w - 14) / n, yy, (w - 14) / n - 6, 23, 3, '#d9efec', 3.4); ell(c, x + 9 + (i + .5) * (w - 14) / n - 3, yy + 14, 2.4, 2.4, INK, 0); } },
  speaker(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 8, NIGHT, 5); const r = Math.min(w, h) * .32; ell(c, x + w / 2, y + h - r - 9, r, r, '#8f8aa8', 4.4); ell(c, x + w / 2, y + h - r - 9, r * .45, r * .45, C.pink, 3.4); if (h > 90) ell(c, x + w / 2, y + 26, 13, 13, '#8f8aa8', 4); },
  toychest(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y + 12, w, h - 12, 8, C.butter, 5); rr(c, x - 4, y, w + 8, 20, 9, C.coral, 5); star(c, x + w / 2, y + h * .62, 14, '#fff', 4); },
  loftbed(c, p) { const { x, y, w } = p; for (const q of [x, x + w - 16]) V(c, R(q, y - 56, 16, G - y + 56, [8, 8, 3, 3]), C.terra, 4.8); V(c, R(x + 10, y - 16, w - 20, 26, 9), C.white, 4.4); V(c, R(x + 50, y - 20, w - 62, 32, 9), C.teal, 4.6, { pat: within(x + 50, y - 22, w - 60, 36, dots('#fff', 17, 2.2)) }); V(c, R(x + 2, y + 8, w - 4, 16, 5), C.terra, 4.6); for (let k = y + 50; k < G - 20; k += 32) V(c, R(x + w - 44, k, 30, 7, 3), C.terra, 3.6); },
});

/* ---------- wall bits ---------- */
const cave = (c, X, n) => { const x = X(58, 100); rr(c, x, G - 64, 100, 64, 6, '#e8b27a', 5); rr(c, x + 22, G - 40, 56, 40, [28, 28, 0, 0], NIGHT, 4); txt(c, `CAVE ${n}`, x + 50, G - 52, 13, INK, 'center', 700); };
const door = (c, x, n, col) => { rr(c, x, 250, 104, 166, [14, 14, 0, 0], C.terra, 5); rr(c, x + 10, 260, 84, 156, [9, 9, 0, 0], col, 4.4); rr(c, x + 30, 280, 44, 28, 6, '#fffdf8', 3.8); txt(c, n, x + 52, 295, 18, INK, 'center', 700); ell(c, x + 80, 346, 5, 5, C.gold, 3.4); };
const shelfOf = (c, x, y, cols) => { rr(c, x, y, cols.length * 26 + 14, 12, 5, C.terra, 4.4); cols.forEach((f, i) => D.jar(c, x + 20 + i * 26, y, f)); };
const neighbour = (c, x, look) => { A.frame(c, x, 96, 92, 104, C.butter); c.save(); c.beginPath(); c.rect(x + 9, 105, 74, 86); c.clip(); A.chibi(c, x + 46, 214, .62, 0, 'smile', look); c.restore(); };
const S_ = { mint: ['#cfe9dc', '#a6d3bf', '#fdf1d0', '#efc79b'], pink: ['#fbd6dc', '#f4bcc8', '#fdf1d0', '#efc79b'], blue: ['#cfe5f6', '#ffffff', '#fbe3a4', '#eec46a'], lilac: ['#e4d8f3', '#cdb9e8', '#fdf1d0', '#efc79b'], butter: ['#fdeeb4', '#f8d987', '#a9d3e6', '#7fb4cf'], peach: ['#fbdcc4', '#fff3e4', '#a9dcc6', '#7fc0a8'], aqua: ['#bfe4e0', '#ffffff', '#6fb9c9', '#4d9db3'], night: ['#8f86c4', '#a69ed4', '#f6b7c0', '#e08c9c'], straw: ['#fbe7b4', '#f0cd84', '#f2a98c', '#d98868'] };
const rooms = (W, m, a, pa, b, pb) => [{ x0: 0, x1: m, style: S_[a], pat: pa }, { x0: m, x1: W, style: S_[b], pat: pb }];

/* ---------- mirroring: every second floor runs right to left ---------- */
function mirror(F) {
  const W = F.W, x1 = o => ({ ...o, x: W - o.x }), xw = o => ({ ...o, x: W - o.x - o.w }), ab = o => ({ ...o, a: W - o.b, b: W - o.a }), r = o => ({ ...o, x0: W - o.x1, x1: W - o.x0 });
  const g = o => ({ ...x1(o), ...(o.a !== undefined ? { a: W - o.b, b: W - o.a } : {}), dir: -(o.dir || 1), ...(o.bed ? { bed: W - o.bed } : {}), ...(o.mid ? { mid: W - o.mid } : {}) });
  const dec = F.decorate;
  return { ...F, entry: { ...x1(F.entry), dir: -F.entry.dir }, exit: { ...r(F.exit), gateRight: F.exit.kind !== 'vent' && F.exit.kind !== 'ladder' }, rooms: F.rooms.map(r).reverse(), platforms: F.platforms.map(xw), hides: F.hides.map(r), boxes: F.boxes.map(x1), squeaks: F.squeaks.map(r),
    glows: F.glows.map(([x, y, q]) => [W - x, y, q]), treats: F.treats.map(x1), things: F.things.map(x1), guards: F.guards.map(g),
    cukes: (F.cukes || []).map(x1), swings: (F.swings || []).map(x1), dots: (F.dots || []).map(ab), sheep: (F.sheep || []).map(o => ({ ...ab(o), x: W - o.x, dir: -(o.dir || 1) })), clock: F.clock ? x1(F.clock) : undefined,
    decorate: c => dec(c, (x, w = 0) => W - x - w) };
}
const stairs = W => ({ x0: W - 160, x1: W - 10, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs' });
const vent = W => ({ x0: W - 150, x1: W - 30, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' });
const ladder = (W, verb = 'climb the ladder') => ({ x0: W - 150, x1: W - 10, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb });
const ledge = W => ({ x: W - 150, w: 120, y: 140, kind: 'ledge' });
const none = () => ({ hides: [], squeaks: [] });   // fresh lists each time: floors must never share one

export function makeTowerFloors() {
  const floors = [
    { ...none(), name: 'Floor 1: The Lobby', W: 1900, entry: { x: 90, dir: 1 }, exit: stairs(1900), jobLabel: 'Ring every buzzer',
      rooms: rooms(1900, 1010, 'pink', 'hearts', 'mint', 'stripes'),
      platforms: [P('mailboxes', 290, 120, 386), P('gilt', 790, 150, 196)], swings: [{ x: 620, amp: 135, y: 300, per: 4.8 }],
      boxes: [{ x: 620, kind: 'box' }, { x: 1030, kind: 'box' }], glows: [[520, 160, 260], [1350, 160, 280]],
      treats: fishes([[350, 340], [540, 240], [620, 240], [700, 240], [900, 150], [1030, 336], [1420, 330], [1560, 400]]),
      things: [T('letters', 'bonus', 865, 196, 'nap on the mail', { word: 'crinkle!', sound: 'yoink', noise: 60 }), T('buzzers', 'job', 1220, G, 'ring every buzzer', { noise: 240, word: 'BZZZZZZZT!', sound: 'swat' })],
      guards: [{ type: 'butler', x: 600, dir: 1, a: 530, b: 760 }, { type: 'roomba', x: 1450, dir: 1, a: 1330, b: 1640 }],
      decorate(c, X) { A.catDoor(c, X(62), G); topiary(c, X(230)); column(c, X(470)); drapes(c, X(500, 110), 110, C.teal); oval(c, X(1000), 160, 'leader'); door(c, X(1330, 104), '1A', C.coral); door(c, X(1500, 104), '1B', C.sky); rug(c, X(620), 180, ROSE); D.mirror(c, X(400), 120); } },
    { ...none(), name: 'Floor 2: Apartment 2, Shhh!', W: 1900, clock: { x: 700, y: 150 }, entry: { x: 110, dir: 1 }, exit: vent(1900), jobLabel: 'Scatter the giant puzzle',
      rooms: rooms(1900, 1240, 'lilac', 'stars', 'butter', 'stripes'),
      platforms: [P('console', 380, 190, 372), P('dresser', 800, 110, 330, { col: C.pink }), P('shelf', 960, 170, 236, { stuff: 0 }), P('console', 1370, 200, 372), P('shelf', 1580, 120, 252, { stuff: 0 }), ledge(1900)],
      boxes: [{ x: 250, kind: 'basket' }, { x: 1230, kind: 'basket' }], cukes: [{ x: 660 }], squeaks: [{ x0: 900, x1: 960 }], glows: [[480, 160, 240], [1060, 200, 260], [1500, 160, 260]],
      treats: fishes([[250, 336], [440, 326], [510, 326], [855, 284], [1000, 190], [1090, 190], [1230, 336], [1640, 206], [1810, 94]]),
      things: [T('teeth', 'bonus', 1045, 236, 'borrow the teeth', { word: 'chatter chatter!', sound: 'yoink', noise: 60 }), T('puzzle', 'job', 1470, 372, 'scatter the puzzle', { noise: 520, word: 'SKITTER SCATTER!', sound: 'crash' })],
      guards: [{ type: 'grandma', x: 1060, dir: 1 }],
      decorate(c, X) { portrait(c, X(210, 80), 110, 80, 90, 'follower'); windowAt(c, X(420, 120), 100, 120, 110); A.lamp(c, X(620), G); rug(c, X(1060), 170, PLUM); D.yarn(c, X(1170), G, C.teal); windowAt(c, X(1330, 120), 100, 120, 110); D.stack(c, X(1330), G, 3); D.bunny(c, X(1690), G, .8); D.slippers(c, X(1010, 26), G); } },
    { ...none(), name: 'Floor 3: Apartment 3, Lights Out', W: 1900, entry: { x: 120, dir: 1, drop: true }, exit: ladder(1900), jobLabel: 'Topple the dominoes',
      rooms: rooms(1900, 1290, 'blue', 'stars', 'peach', 'dots'),
      platforms: [P('toychest', 640, 140, 376), P('shelf', 820, 120, 256, { stuff: 0 }), P('shelf', 1010, 110, 256, { stuff: 0 })],
      boxes: [{ x: 470, kind: 'basket' }, { x: 930, kind: 'box' }, { x: 1190, kind: 'basket' }], glows: [[300, 200, 200], [1500, 180, 260]],
      treats: fishes([[470, 336], [685, 330], [755, 330], [880, 210], [1065, 210], [1190, 336], [1590, 330], [1680, 400]]),
      things: [T('crayonwall', 'bonus', 720, 376, 'draw a cat on the wall', { word: 'scribble!', sound: 'fwip' }), T('dominoes', 'job', 1450, G, 'topple the dominoes', { noise: 160, word: 'click click CLACK!', sound: 'crash' })],
      guards: [{ type: 'kid', x: 300, mid: 890, amp: 280 }, { type: 'roomba', x: 1620, dir: 1, a: 1570, b: 1730 }],
      decorate(c, X) { F_.loftbed(c, { x: X(200, 210), y: 300, w: 210 }); windowAt(c, X(500, 120), 100, 120, 110); D.pennants(c, X(860, 300), X(860, 300) + 300, 74); rug(c, X(850), 210, SEA); D.bunny(c, X(1330), G, .9); windowAt(c, X(1420, 120), 104, 120, 110); star(c, X(970), 160, 20, C.butter, 4); star(c, X(1080), 210, 13, C.pink, 4); D.socks(c, X(580, 30), G); } },
    { ...none(), name: 'Floor 4: Apartment 4, With Sheep', W: 2000, halfway: true, entry: { x: 100, dir: 1 }, exit: stairs(2000), jobLabel: 'Spill the popcorn',
      rooms: rooms(2000, 1310, 'straw', 'stripes', 'pink', 'dots'),
      platforms: [P('bales', 1440, 110, 386), P('bales', 1560, 110, 324), P('loft', 1690, 130, 224)], sheep: [{ x: 560, a: 420, b: 1240, dir: 1 }],
      boxes: [{ x: 290, kind: 'hay' }, { x: 1340, kind: 'hay' }], glows: [[500, 160, 260], [1000, 160, 280]],
      treats: fishes([[290, 336], [560, 330], [740, 330], [920, 330], [1100, 330], [1340, 336], [1495, 340], [1615, 278]]),
      things: [T('sunflower', 'bonus', 1615, 324, 'eat the sunflower', { word: 'munch munch!', sound: 'lick' }), T('popcorn', 'job', 1755, 224, 'tip the popcorn', { fall: 1, noise: 500, word: 'POP POP POP!', sound: 'crash', col: '#fff3c4' })],
      guards: [{ type: 'farmer', x: 800, dir: 1, a: 720, b: 930 }],
      decorate(c, X) { cave(c, X, 2); lantern(c, X(400), 120); windowAt(c, X(560, 120), 104, 120, 110); lantern(c, X(1160), 120); portrait(c, X(860, 90), 110, 90, 100, 'stuck'); hayTufts(c, [450, 660, 1120, 1400].map(x => X(x))); windowAt(c, X(1440, 120), 100, 120, 110); D.mushroom(c, X(1700), G); } },
    { ...none(), name: 'Floor 5: Apartment 5, Overflowing', W: 2000, wave: 1, entry: { x: 90, dir: 1 }, exit: vent(2000), jobLabel: 'Pull the bath plug',
      rooms: rooms(2000, 1090, 'aqua', 'dots', 'pink', 'dots'),
      platforms: [P('cooler', 270, 110, 392), { x: 500, w: 220, y: 380, kind: 'tub' }, P('shelf', 790, 120, 270, { stuff: 0 }), P('stand', 970, 110, 386), P('driftbox', 1530, 110, 386), P('shelf', 1640, 110, 270, { stuff: 0 }), P('shelf', 1758, 80, 204, { stuff: 0 }), ledge(2000)],
      boxes: [{ x: 440, kind: 'basket' }, { x: 1150, kind: 'basket' }, { x: 1450, kind: 'box' }], glows: [[600, 160, 260], [1350, 160, 260]],
      treats: fishes([[325, 346], [560, 334], [660, 334], [850, 224], [1025, 340], [1150, 336], [1450, 336], [1585, 340], [1695, 224], [1910, 94]]),
      things: [T('soap', 'bonus', 850, 270, 'bite the soap', { word: 'blegh!', sound: 'lick' }), T('plug', 'job', 610, 380, 'pull the plug', { noise: 300, word: 'GLUG GLUG GLUG!', sound: 'fwip' })],
      guards: [{ type: 'surfer', x: 1300, dir: 1, a: 1190, b: 1420 }],
      decorate(c, X) { D.mirror(c, X(320), 120); windowAt(c, X(560, 110), 100, 110, 106); starfish(c, X(740), 170); starfish(c, X(960), 150, C.butter); rug(c, X(610), 170, SEA); ring(c, X(1160), 150); windowAt(c, X(1280, 120), 104, 120, 110); lights(c, X(1420, 220), X(1420, 220) + 220, 66); D.slippers(c, X(800, 26), G); } },
    { ...none(), name: 'Floor 6: Apartment 6, Let Dogs Lie', W: 1900, entry: { x: 120, dir: 1, drop: true }, exit: ladder(1900), jobLabel: "Borrow the dog's best bone",
      rooms: rooms(1900, 1290, 'peach', 'dots', 'blue', 'dots'),
      platforms: [P('dresser', 460, 110, 330, { col: C.mint }), P('shelf', 630, 130, 236, { stuff: 0 }), P('shelf', 840, 130, 236, { stuff: 0 }), P('trunk', 1450, 120, 386)],
      boxes: [{ x: 300, kind: 'box' }, { x: 1230, kind: 'basket' }], cukes: [{ x: 1350 }], glows: [[500, 160, 260], [850, 180, 260], [1550, 180, 260]],
      treats: fishes([[300, 336], [515, 284], [695, 190], [905, 190], [1090, 380], [1230, 336], [1510, 340], [1680, 400]]),
      things: [T('squeaky', 'bonus', 695, 236, 'squeak the squeaky toy', { word: 'SQUEEEAK!', sound: 'yoink', noise: 100 }), T('bone', 'job', 1090, G, 'borrow the bone', { word: 'mine now!', sound: 'yoink' })],
      guards: [{ type: 'dog', x: 800, bed: 800, dir: 1, a: 680, b: 900 }, { type: 'dog', x: 1640, bed: 1640, dir: -1, a: 1480, b: 1700 }],
      decorate(c, X) { A.dogBed(c, X(800), G, .6); A.dogBed(c, X(1640), G, .6); portrait(c, X(250, 90), 110, 90, 100, 'midnight'); windowAt(c, X(1050, 120), 104, 120, 110); D.hook(c, X(440), 160); A.plant(c, X(1140), G, .8); rug(c, X(860), 160, GREEN); windowAt(c, X(1420, 120), 104, 120, 110); D.pennants(c, X(1560, 200), X(1560, 200) + 200, 74); } },
    { ...none(), name: 'Floor 7: Apartment 7, Disco Night', W: 2000, halfway: true, entry: { x: 100, dir: 1 }, exit: stairs(2000), jobLabel: 'Spin the disco ball',
      rooms: rooms(2000, 1250, 'night', 'stars', 'lilac', 'hearts'),
      platforms: [P('speaker', 710, 110, 386), P('speaker', 1230, 110, 386), P('speaker', 1370, 100, 310), P('gilt', 1500, 150, 196)], swings: [{ x: 1010, amp: 130, y: 300, per: 5 }],
      boxes: [{ x: 620, kind: 'box' }, { x: 1010, kind: 'basket' }], dots: [{ a: 290, b: 480 }], glows: [[400, 200, 260], [1010, 180, 300], [1570, 160, 260]],
      treats: fishes([[300, 330], [400, 330], [620, 336], [765, 340], [930, 240], [1010, 240], [1090, 240], [1420, 264], [1640, 150], [1740, 400]]),
      things: [T('headphones', 'bonus', 1285, 386, 'try on the headphones', { word: 'boots n cats!', sound: 'yoink', noise: 60 }), T('disco', 'job', 1575, 196, 'spin the disco ball', { noise: 300, word: 'WOOOOSH!', sound: 'fwip' })],
      guards: [{ type: 'mom', x: 980, dir: 1, a: 900, b: 1110 }],
      decorate(c, X) { cave(c, X, 3); for (const [x, f] of [[330, C.pink], [520, C.sky], [760, C.butter], [1130, C.mint]]) { line(c, [[X(x), CEIL_Y], [X(x), 92]], 3); V(c, E(X(x), 108, 17, 17), f, 4.4); A.glow(c, X(x), 108, 70, 'rgba(255,240,190,.4)'); } rug(c, X(390), 170, PLUM); rug(c, X(1010), 190, ROSE); windowAt(c, X(1330, 120), 100, 120, 110); oval(c, X(880), 170, 'midnight'); } },
    { ...none(), name: 'Floor 8: Apartment 8, Beware of Goose', W: 1900, entry: { x: 110, dir: 1 }, exit: vent(1900), jobLabel: 'Fluff the feather pillow',
      rooms: rooms(1900, 1290, 'mint', 'hearts', 'lilac', 'dots'),
      platforms: [P('nest', 790, 120, 336, { hen: 0 }), P('shelf', 960, 120, 240, { stuff: 0 }), P('shelf', 1130, 120, 240, { stuff: 0 }), P('chaise', 1390, 200, 388), P('shelf', 1560, 110, 270, { stuff: 0 }), P('shelf', 1664, 80, 204, { stuff: 0 }), ledge(1900)],
      boxes: [{ x: 280, kind: 'hay' }, { x: 1300, kind: 'basket' }], cukes: [{ x: 420 }], glows: [[480, 160, 260], [1100, 180, 260], [1500, 160, 260]],
      treats: fishes([[280, 336], [420, 300], [700, 400], [1020, 194], [1190, 194], [1300, 336], [1615, 224], [1704, 158], [1810, 94]]),
      things: [T('egg', 'bonus', 850, 336, 'borrow the golden egg', { word: 'so shiny!', sound: 'yoink', noise: 40 }), T('feathers', 'job', 1500, 388, 'fluff the pillow', { noise: 220, word: 'FLOOF!', sound: 'fwip' })],
      guards: [{ type: 'goose', x: 600, dir: 1 }, { type: 'grandma', x: 1110, dir: -1 }],
      decorate(c, X) { windowAt(c, X(330, 120), 100, 120, 110); hayTufts(c, [520, 690, 760].map(x => X(x))); portrait(c, X(560, 80), 110, 80, 90, 'leader'); A.clock(c, X(870), 140); rug(c, X(1110), 160, ROSE); drapes(c, X(1370, 110), 110, C.coral); A.plant(c, X(1690), G, .8); } },
    { ...none(), name: 'Floor 9: Apartment 9, The Band', W: 2100, clock: { x: 1230, y: 150 }, entry: { x: 120, dir: 1, drop: true }, exit: ladder(2100), jobLabel: 'Play a drum solo',
      rooms: rooms(2100, 1390, 'butter', 'stripes', 'pink', 'stripes'),
      platforms: [P('speaker', 330, 110, 330), P('shelf', 480, 130, 232, { stuff: 0 })], sheep: [{ x: 700, a: 660, b: 1430, dir: 1 }],
      boxes: [{ x: 240, kind: 'basket' }, { x: 1530, kind: 'basket' }, { x: 1830, kind: 'box' }], glows: [[500, 160, 260], [1100, 160, 260], [1680, 200, 280]],
      treats: fishes([[240, 336], [385, 284], [510, 186], [760, 330], [940, 330], [1120, 330], [1300, 330], [1530, 336], [1830, 336]]),
      things: [T('tambourine', 'bonus', 560, 232, 'swat the tambourine', { word: 'jingle!', sound: 'swat', noise: 120 }), T('drums', 'job', 1680, G, 'play a drum solo', { noise: 2000, word: 'BA DUM TSSSS!', sound: 'crash' })],
      guards: [{ type: 'nana', x: 1050, dir: 1, a: 960, b: 1150 }],
      decorate(c, X) { D.pennants(c, X(620, 300), X(620, 300) + 300, 74); windowAt(c, X(1000, 120), 104, 120, 110); [[720, 180], [780, 140], [860, 190]].forEach(([x, y], i) => txt(c, i % 2 ? '\u266B' : '\u266A', X(x), y, 34, [C.coral, C.teal, C.lilac][i], 'center', 700)); rug(c, X(1050), 190, GREEN); rug(c, X(1680), 170, PLUM); drapes(c, X(1610, 120), 120, C.teal); A.lamp(c, X(1470), G); } },
    { ...none(), name: 'Floor 10: Apartment 10, Pool Party', W: 2200, halfway: true, wave: 1, entry: { x: 100, dir: 1 }, exit: stairs(2200), jobLabel: 'Spill the fruit punch',
      rooms: rooms(2200, 1240, 'aqua', 'stripes', 'butter', 'dots'),
      platforms: [P('cooler', 300, 110, 392), P('driftbox', 580, 110, 386), P('driftbox', 1090, 120, 386), P('tiki', 1370, 230, 376), P('cooler', 1880, 110, 392)], swings: [{ x: 890, amp: 130, y: 300, per: 5 }],
      boxes: [{ x: 480, kind: 'basket' }, { x: 1290, kind: 'basket' }], glows: [[500, 160, 260], [900, 160, 280], [1500, 160, 260]],
      treats: fishes([[355, 346], [480, 336], [810, 240], [890, 240], [970, 240], [1290, 336], [1420, 330], [1700, 330], [1935, 346]]),
      things: [T('sunhat', 'bonus', 1150, 386, 'nap in the sun hat', { word: 'purrrr', sound: 'lick' }), T('punch', 'job', 1520, 376, 'spill the punch', { fall: 1, noise: 400, word: 'SPLOOSH!', sound: 'crash', col: '#f58fa0' })],
      guards: [{ type: 'surfer', x: 860, dir: 1, a: 790, b: 990 }, { type: 'crab', x: 1750, dir: 1, a: 1660, b: 1850 }],
      decorate(c, X) { cave(c, X, 4); palm(c, X(230), 200); lights(c, X(320, 300), X(320, 300) + 300, 66); windowAt(c, X(680, 120), 104, 120, 110); ring(c, X(1060), 150); lights(c, X(1300, 320), X(1300, 320) + 320, 66); starfish(c, X(1180), 200, C.butter); palm(c, X(1800), 210); windowAt(c, X(1640, 110), 104, 110, 106); } },
    { ...none(), name: 'Floor 11: The Laundry Room', W: 2150, entry: { x: 90, dir: 1 }, exit: vent(2150), jobLabel: 'Mix up ALL the socks',
      rooms: rooms(2150, 1290, 'blue', 'dots', 'mint', 'dots'),
      platforms: [P('washer', 560, 112, 340), P('washer', 680, 112, 340), P('plinth', 1430, 110, 386), P('gilt', 1870, 110, 210), ledge(2150)], swings: [{ x: 1700, amp: 130, y: 300, per: 5 }],
      boxes: [{ x: 440, kind: 'basket' }, { x: 900, kind: 'box' }, { x: 1330, kind: 'basket' }], cukes: [{ x: 1060 }], glows: [[600, 160, 260], [1180, 160, 240], [1700, 160, 280]],
      treats: fishes([[440, 336], [616, 294], [820, 300], [900, 336], [1060, 300], [1330, 336], [1485, 340], [1620, 240], [1700, 240], [1780, 240], [1925, 164], [2060, 94]]),
      things: [T('bubbles', 'bonus', 736, 340, 'spill the soap', { word: 'bloop bloop!', sound: 'fwip', noise: 60 }), T('allsocks', 'job', 1200, G, 'mix up the socks', { noise: 120, word: 'wheeeee!', sound: 'yoink' })],
      guards: [{ type: 'kid', x: 290, mid: 780, amp: 190 }, { type: 'farmer', x: 1680, dir: 1, a: 1610, b: 1800 }],
      decorate(c, X) { F_.loftbed(c, { x: X(190, 210), y: 300, w: 210 }); shelfOf(c, X(560, 118), 220, [C.pink, C.butter, C.teal, C.lilac]); windowAt(c, X(860, 120), 104, 120, 110); [[1120, C.pink], [1180, C.mint], [1240, C.butter]].forEach(([x, f]) => { rr(c, X(x, 44), 82, 44, 62, 6, f, 4.4); }); line(c, [[X(1100), 78], [X(1300), 78]], 4); windowAt(c, X(1500, 120), 104, 120, 110); D.socks(c, X(1550, 30), G); D.stack(c, X(2060), G, 3); } },
    { ...none(), name: 'Floor 12: The Party at the Top', W: 2700, clock: { x: 1180, y: 150 }, entry: { x: 120, dir: 1, drop: true }, exit: ladder(2700, 'climb to the roof'), jobLabel: 'Dive into the party cake',
      rooms: rooms(2700, 1390, 'lilac', 'stars', 'pink', 'hearts'),
      platforms: [P('plinth', 1500, 110, 386), P('gilt', 1980, 140, 196), P('banquet', 2240, 230, 372)], sheep: [{ x: 620, a: 580, b: 1290, dir: 1 }], swings: [{ x: 1800, amp: 130, y: 300, per: 5 }],
      hides: [{ x0: 2240, x1: 2470, y0: 400, y1: G + 2, what: 'under the tablecloth' }], boxes: [{ x: 260, kind: 'box' }, { x: 1390, kind: 'basket' }, { x: 2170, kind: 'box' }], dots: [{ a: 360, b: 480 }],
      glows: [[450, 180, 260], [950, 180, 280], [1800, 180, 280], [2350, 200, 300]],
      treats: fishes([[260, 336], [450, 330], [720, 330], [880, 330], [1040, 330], [1200, 330], [1390, 336], [1555, 340], [1720, 240], [1800, 240], [1880, 240], [2170, 336], [2280, 326], [2430, 326]]),
      things: [T('balloon', 'bonus', 2060, 196, 'pop a balloon', { word: 'POP!', sound: 'crash', noise: 120 }), T('partycake', 'job', 2355, 372, 'dive into the cake', { noise: 420, word: 'SPLAAAT! NOM NOM!', sound: 'lick' })],
      guards: [{ type: 'farmer', x: 930, dir: 1, a: 850, b: 1040 }, { type: 'butler', x: 1800, dir: 1, a: 1700, b: 1890 }],
      decorate(c, X) { neighbour(c, X(260, 92), { hair: '#ebe7f2', robe: '#f6bccb', noMug: true, glasses: true }); neighbour(c, X(560, 92), A.FARMER); neighbour(c, X(860, 92), { hair: '#f2c04e', robe: '#4fa9ad', scrunch: '#ec7180', noMug: true, noBun: true }); D.pennants(c, X(370, 170), X(370, 170) + 170, 74); D.pennants(c, X(670, 170), X(670, 170) + 170, 74); rug(c, X(450), 160, ROSE); drapes(c, X(1480, 120), 120, C.teal); drapes(c, X(1760, 110), 110, C.coral); lights(c, X(2130, 420), X(2130, 420) + 420, 66); neighbour(c, X(2300, 92), LANDLORD); rug(c, X(2355), 200, PLUM); column(c, X(1420)); topiary(c, X(2520)); } },
  ];
  return floors.map((F, i) => i % 2 ? mirror(F) : { ...F, decorate: c => F.decorate(c, x => x) });
}

/* ---------- the three-picture rule card ---------- */
export function drawTowerCard(c) {
  c.fillStyle = '#cdbfe0'; c.fillRect(0, 0, 960, 430); A.sparkles(c, 960, 430, 18);
  rr(c, 24, 18, 912, 394, 30, '#fffaf0', 5);
  txt(c, 'Twelve floors, and every trick you know!', 480, 58, 32, INK, 'center', 700);
  const now = performance.now() / 1000;
  [['All your neighbors live here!', '#ffe4ea'], ['A Cave every 3 floors!', '#e3f6ee'], ['Party at the top!', '#e3f6ee']].forEach(([t, f], i) => {
    const x = 50 + i * 294, cx = x + 140;
    rr(c, x, 92, 280, 256, 20, f, 4.5); rr(c, x, 300, 280, 48, [0, 0, 20, 20], C.wood, 4.5);
    if (i === 0) { A.chibi(c, x + 72, 304, .56, 1, 'smile', A.FARMER); A.grandma(c, x + 206, 302, .5, 0, true, 'smile', 0); A.catSide(c, cx, 304, .55, A.CATS.leader, 1, 'crouch'); }
    if (i === 1) { rr(c, cx - 66, 218, 132, 84, 7, '#e8b27a', 5); rr(c, cx - 36, 250, 72, 52, [36, 36, 0, 0], NIGHT, 4.4); txt(c, 'CAVE 2', cx, 235, 17, INK, 'center', 700); A.cat(c, cx, 300, .5, A.CATS.leader, 'happy'); txt(c, 'Floors 4, 7 and 10', cx, 140, 21, '#6d5560', 'center', 700); }
    if (i === 2) { PROPS.partycake(c, { x: cx - 30, y: 304, done: false }); PROPS.balloon(c, { x: x + 226, y: 250, done: false }, now); A.catSide(c, x + 224, 304, .6, A.CATS.follower, -1, 'stand'); }
    txt(c, t, cx, 380, 20, INK, 'center', 700);
  });
}
