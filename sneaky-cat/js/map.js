// map.js: the neighborhood. You stand in the middle, see every house at once, and walk a path to each one.
// Also the fun spots: pet shop, goldfish pond (mini game), singing stage, catnip patch, box castle.
// game.js owns the buttons and the loop; it calls openMap, stepMap, drawMap, mapPress and mapPoint.
import { held, clearHeld, labelFor, colorFor, currentDevice } from './controls.js';
import * as A from './art.js';
import { FACADE, cave, padlock, tree } from './buildings.js';
import { sfx } from './audio.js';
import { HOUSES } from './houses.js';
import { save, persist } from './save.js';

const { INK, C, V, R, E, SVG, rr, ell, line, poly, star, heart, txt, leaf, flower, scallop, within, dots, rng, CATS } = A;
const W = 1600, H = 900, TAU = Math.PI * 2;   // the map is drawn on a 1600 x 900 sheet and shrunk to fit the screen
const MID = [800, 560], PLAZA = [172, 92];
let host = null;   // { enter(i), toast(text, seconds), drawCave(ctx) } from game.js

// 'beaten' | 'open' | 'soon' (next up, but not built yet) | 'locked'
export function houseState(i) {
  if (save.beaten.includes(HOUSES[i].id)) return 'beaten';
  if (i > 0 && !save.beaten.includes(HOUSES[i - 1].id)) return 'locked';
  return HOUSES[i].floors ? 'open' : 'soon';
}

/* ---------- places ---------- */
// at = where you stand to go in. path = the walk from the plaza to there. k = picture size.
const PLOTS = [
  { id: 'family', x: 172, y: 722, k: .56, at: [172, 744], path: [[660, 612], [470, 676], [320, 716], [172, 744]] },
  { id: 'grandma', x: 180, y: 404, k: .56, at: [180, 426], path: [[640, 520], [470, 440], [330, 424], [180, 426]] },
  { id: 'farm', x: 488, y: 326, k: .56, at: [488, 350], path: [[690, 490], [600, 416], [520, 392], [488, 350]] },
  { id: 'beach', x: 1112, y: 326, k: .56, at: [1112, 350], path: [[910, 490], [1000, 416], [1080, 392], [1112, 350]] },
  { id: 'fancy', x: 1420, y: 404, k: .56, at: [1420, 426], path: [[960, 520], [1130, 440], [1270, 424], [1420, 426]] },
  { id: 'tower', x: 800, y: 336, k: .62, at: [800, 362], path: [[800, 470], [800, 362]] },
];
const SPOTS = [
  { id: 'cave', name: 'The Cave', act: 'Peek inside', x: 1428, y: 722, k: .6, at: [1428, 744], path: [[940, 612], [1130, 676], [1280, 716], [1428, 744]] },
  { id: 'shop', name: 'Purrfect Pet Shop', act: 'Go shopping', x: 452, y: 626, at: [452, 648], path: [[660, 612], [540, 652], [452, 648]] },
  { id: 'stage', name: 'Meow Stage', act: 'Sing a song', x: 1148, y: 626, at: [1148, 648], path: [[940, 612], [1060, 652], [1148, 648]] },
  { id: 'pond', name: 'Goldfish Pond', act: 'Go fishing', x: 440, y: 794, at: [578, 772], path: [[690, 640], [620, 712], [578, 772]] },
  { id: 'nip', name: 'Catnip Patch', act: 'Roll around', x: 800, y: 780, at: [800, 772], path: [[800, 660], [800, 772]] },
  { id: 'boxes', name: 'Box Castle', act: 'Hop in', x: 1160, y: 818, at: [1022, 778], path: [[910, 640], [980, 712], [1022, 778]] },
];
PLOTS.forEach(p => { p.i = HOUSES.findIndex(h => h.id === p.id); p.name = p.id === 'tower' ? 'Apartment Tower' : HOUSES[p.i].name; p.house = true; });
const PLACES = [...PLOTS, ...SPOTS];
// solid things: [left, top, right, bottom]
const WALLS = [
  ...PLOTS.map(h => h.id === 'tower' ? [724, 60, 876, 332] : [h.x - 112, h.y - 220, h.x + 112, h.y]),
  [1300, 520, 1556, 722], [350, 490, 554, 626], [1052, 500, 1244, 626], [1040, 740, 1262, 826],
];

// a house whose padlock is popping off right now still counts as locked until it pops
const stateOf = p => U && U.i === p.i && U.t < 2 ? 'locked' : houseState(p.i) === 'locked' && peek[p.i] ? 'open' : houseState(p.i);

/* ---------- player state ---------- */
let CREW = ['leader', 'follower'];
const lead = { x: MID[0], y: MID[1] + 16, dir: 1, ph: 0, moving: false };
let trail = [], crewPos = [], rolling = false, mode = 'walk', now = 0, near = null, route = [], nipT = 0, sel = 0, hello = 0, puffs = [], ripples = [], U = null, peek = {}, knocks = 0, push = 0, pushed = false;

// at = which house to stand next to (-1 = the middle), unlock = house whose padlock pops off
export function openMap(h, at = -1, unlock = -1) {
  host = h; CREW = [...save.crew]; const p = PLOTS.find(q => q.i === at);
  [lead.x, lead.y] = p ? p.at : [MID[0], MID[1] + 16]; lead.dir = lead.x > 1000 ? -1 : 1; lead.moving = false;
  trail = Array.from({ length: 110 }, (_, i) => [lead.x - i * 2 * lead.dir, lead.y, lead.dir]);
  U = unlock >= 0 && unlock < HOUSES.length ? { i: unlock, t: 0 } : null;
  crewPos = CREW.map(() => ({ x: 0, y: 0, dir: 1, moving: false })); mode = 'walk'; route = []; puffs = []; ripples = []; nipT = 0; rolling = false; hello = at < 0 ? 6 : 0; pushed = true; clearHeld(); follow(false); findNear();
}

const GOODS = [
  { id: 'bow', name: 'Pink bow', cost: 20, kind: 'wear' }, { id: 'party', name: 'Party hat', cost: 30, kind: 'wear' }, { id: 'crown', name: 'Royal crown', cost: 100, kind: 'wear' },
  { id: 'yarn', name: 'Yarn ball', cost: 25, kind: 'toy' }, { id: 'balloon', name: 'Fish balloon', cost: 40, kind: 'toy' }, { id: 'nip', name: 'Catnip pouch', cost: 10, kind: 'nip' },
];
export function wearing(c, id, x, y, s) {   // x, y = top of the head
  c.save(); c.translate(x, y); c.scale(s, s);
  if (id === 'bow') { for (const m of [-1, 1]) V(c, SVG(`M0 0Q${m * 12} -15 ${m * 21} -10Q${m * 25} 0 ${m * 21} 10Q${m * 12} 13 0 0Z`, 18), '#f77fa0', 4); ell(c, 0, 0, 5.5, 6, '#fbd97c', 3.6); }
  if (id === 'party') { V(c, SVG('M-15 5Q0 11 15 5L1 -34L-1 -34Z', 26), C.teal, 4.4, { pat: within(-20, -40, 40, 50, dots('#fff', 10, 2.2)) }); star(c, 0, -35, 8, '#fbd97c', 3.2); }
  if (id === 'crown') { V(c, SVG('M-19 7L-22 -17L-10 -6L0 -23L10 -6L22 -17L19 7Q0 12 -19 7Z', 24), '#fbd044', 4.4); heart(c, 0, 0, 5, C.coral, 2.4); for (const a of [-22, 0, 22]) ell(c, a, a ? -18 : -24, 3, 3, C.sky, 2.4); }
  c.restore();
}
function yarnBall(c, x, y, r, a = 0) { ell(c, x, y, r, r, '#a98fd4', 4.4); c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.arc(0, 0, r - 2, 0, TAU); c.clip(); c.strokeStyle = '#7d62b0'; c.lineWidth = 2; for (const q of [-.55, 0, .55]) { c.beginPath(); c.ellipse(0, r * q, r, r * .3, .5, 0, TAU); c.stroke(); } c.restore(); }
function fishy(c, x, y, s, f = '#f7a04e', dir = 1) { c.save(); c.translate(x, y); c.scale(s * dir, s); V(c, SVG('M-16 0L-32 -13Q-27 0 -32 13Z', 14), f, 4); V(c, E(0, 0, 21, 13), f, 4.4); ell(c, 10, -3, 2.6, 3.2, '#35161c', 0); ell(c, 11, -4.2, 1, 1, '#fff', 0); c.restore(); }
function goods(c, id, x, y, s) {
  if (id === 'yarn') { yarnBall(c, x, y - 4 * s, 21 * s); line(c, [[x + 16 * s, y + 10 * s], [x + 30 * s, y + 16 * s], [x + 38 * s, y + 12 * s]], 3.4, '#7d62b0'); }
  else if (id === 'balloon') { line(c, [[x, y + 6 * s], [x - 4 * s, y + 24 * s], [x + 2 * s, y + 36 * s]], 2.6); fishy(c, x, y - 8 * s, 1.15 * s); }
  else if (id === 'nip') { V(c, SVG(`M${x - 20 * s} ${y - 12 * s}Q${x - 30 * s} ${y + 24 * s} ${x} ${y + 24 * s}Q${x + 30 * s} ${y + 24 * s} ${x + 20 * s} ${y - 12 * s}Z`, 34 * s), '#a9dcc6', 4.4); rr(c, x - 23 * s, y - 19 * s, 46 * s, 9 * s, 4, C.coral, 3.6); leaf(c, x, y + 18 * s, 24 * s, 0, C.leaf, 3.2); }
  else wearing(c, id, x, y + 4 * s, s * 1.15);
}

/* ---------- ground: drawn once ---------- */
let ground = null, pics = {}, scale = 1;   // pictures are drawn once, then reused
function smooth(pts) { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const m = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; p.quadraticCurveTo(...pts[i], ...m); } if (pts.length === 2) p.lineTo(...pts[1]); return p; }
function layer(w, h, f) { const o = document.createElement('canvas'); o.width = Math.ceil(w * scale); o.height = Math.ceil(h * scale); const c = o.getContext('2d'); c.scale(scale, scale); f(c); return o; }
function onPath(x, y, pad) {
  if (((x - MID[0]) / (PLAZA[0] + pad)) ** 2 + ((y - MID[1]) / (PLAZA[1] + pad)) ** 2 < 1) return true;
  return PLACES.some(p => [MID, ...p.path].some((a, i, all) => { const b = all[i + 1]; if (!b) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 30 + pad; }));
}
const TREES = [[52, 470, .8], [330, 262, .62], [646, 268, .6], [954, 268, .6], [1270, 262, .62], [1552, 470, .8], [40, 860, .8], [1566, 862, .8], [320, 560, .62], [1282, 575, .5]];
function paintGround(c) {
  const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#a9a0dc'); g.addColorStop(.6, '#dcc2e4'); g.addColorStop(1, '#fbd6cf'); c.fillStyle = g; c.fillRect(0, 0, W, H); A.sparkles(c, W, 130, 16);
  A.glow(c, 1300, 74, 130, 'rgba(255,243,190,.7)'); ell(c, 1300, 74, 36, 36, '#fff0b8', 5); for (const m of [-1, 1]) { ell(c, 1300 + m * 11, 72, 3, 3.8, INK, 0); ell(c, 1300 + m * 19, 82, 5, 3.4, A.BL, 0); } c.beginPath(); c.arc(1300, 78, 6, .3, Math.PI - .3); A.st(c, 3);
  for (const [y, f, n, h] of [[178, '#a9b9dd', 330, 90], [214, '#a4d0ac', 260, 74]]) { c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y); for (let x = -10; x < W + n; x += n) c.quadraticCurveTo(x + n / 2, y - h * (1 + ((x + 10) / n % 2) * .3), x + n, y); c.lineTo(W + n, H); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(74,32,39,.2)'; c.stroke(); }
  // white picket fence along the back, then the lawn
  for (let x = 0; x < W; x += 27) poly(c, [[x + 3, 250], [x + 3, 206], [x + 12, 195], [x + 21, 206], [x + 21, 250]], '#fff', 3.4); rr(c, -10, 217, W + 20, 8, 0, '#fff', 3.2);
  c.beginPath(); c.moveTo(-10, H + 10); c.lineTo(-10, 246); for (let x = -10; x < W + 20; x += 26) c.quadraticCurveTo(x + 13, 236, x + 26, 246); c.lineTo(W + 20, H + 10); c.closePath(); A.fs(c, '#8ccb78', 5);
  // soft mown patches, sand by the beach house, straw by the farm
  c.globalAlpha = .5; for (const [x, y, a, b] of [[300, 520, 230, 60], [1290, 520, 230, 60], [800, 420, 220, 60], [690, 760, 150, 50], [1420, 850, 200, 44], [230, 850, 190, 44]]) ell(c, x, y, a, b, '#a2d98c', 0); c.globalAlpha = 1;
  V(c, scallop(1112, 338, 172, 40, 18), '#f7e2b0', 4); V(c, scallop(488, 338, 160, 34, 18), '#e6d79a', 4);
  // paths: outline, edge, stone fill, then cobbles
  const ps = PLACES.map(p => smooth([MID, ...p.path])), pl = (d) => E(MID[0], MID[1], PLAZA[0] + d, PLAZA[1] + d);
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col, d] of [[62, INK, 6], [56, '#e8b98e', 3], [45, C.cream, -4]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; ps.forEach(p => c.stroke(p)); c.fill(pl(d)); }
  const clip = r => rng(r); const r = clip(97);
  for (let y = 340; y < 800; y += 15) for (let x = 120, k = (y / 15) % 2 * 13; x < 1490; x += 26) { const a = x + k + r() * 6, b = y + r() * 4; if (onPath(a, b, -15)) { c.globalAlpha = .75; ell(c, a, b, 7 + r() * 4, 4 + r() * 2, r() < .5 ? '#f6dcb4' : '#f3cfae', 0); c.globalAlpha = 1; } }
  // the plaza: a ring of petals and one big paw print in the middle
  V(c, scallop(MID[0], MID[1], 118, 62, 20), C.blush, 4.6); ell(c, MID[0], MID[1], 98, 49, C.cream, 4);
  ell(c, MID[0], MID[1] + 14, 32, 19, C.coral, 4.4); for (const [a, b] of [[-46, -2], [-18, -24], [18, -24], [46, -2]]) ell(c, MID[0] + a, MID[1] + b, 13, 11, C.coral, 4.2);
  // the pond
  const P = SPOTS.find(s => s.id === 'pond'); V(c, scallop(P.x, P.y, 128, 58, 16), '#d9cbd8', 5); V(c, E(P.x, P.y, 112, 47), '#8fd0ee', 4.6); c.globalAlpha = .6; ell(c, P.x - 34, P.y - 15, 42, 9, '#c9ecfb', 0); c.globalAlpha = 1;
  for (const [a, b, q] of [[-66, 14, 17], [60, -20, 14]]) { ell(c, P.x + a, P.y + b, q, q * .5, C.leaf, 3.6); flower(c, P.x + a, P.y + b - 5, 8, C.pink, C.butter, 2.8); }
  for (const a of [-116, -104, 110]) { line(c, [[P.x + a, P.y + 26], [P.x + a - 3, P.y - 24]], 4, '#3f9c62'); rr(c, P.x + a - 7, P.y - 42, 8, 20, 4, C.terraD, 3.4); }
  // dock where you fish from
  for (const d of [0, 1, 2, 3, 4]) rr(c, 520 + d * 13, 756, 12, 34, 3, C.wood, 3.6);
  // catnip patch
  const N = SPOTS.find(s => s.id === 'nip'); V(c, scallop(N.x, N.y + 12, 136, 46, 16), '#6fb95a', 4.6); { const q = rng(23); for (let k = 0; k < 44; k++) { const a = q() * TAU, d = Math.sqrt(q()), x = N.x + Math.cos(a) * d * 116, y = N.y + 14 + Math.sin(a) * d * 32; for (const m of [-.7, 0, .7]) leaf(c, x, y, 18, m, k % 2 ? C.leaf : C.mint, 3); if (k % 3 === 0) for (const j of [0, 5, 10]) ell(c, x, y - 18 - j, 3.4 - j * .12, 3, C.lilac, 1.8); } }
  // little flowers on the grass, never on a path
  const q = rng(41); for (let k = 0; k < 420; k++) { const x = q() * W, y = 268 + q() * 590, t = q(); if (onPath(x, y, 14) || Math.hypot((x - P.x) / 140, (y - P.y) / 70) < 1 || Math.hypot((x - N.x) / 146, (y - N.y - 12) / 56) < 1) continue; if (t < .3) flower(c, x, y, 5.5, ['#fff', C.pink, C.butter][k % 3], C.gold, 2.4); else line(c, [[x - 4, y - 5], [x, y], [x + 4, y - 6]], 2.8, '#5da848'); }
}
function lampPost(c, x, y) { line(c, [[x, y], [x, y - 92]], 7); ell(c, x, y - 1, 10, 4, '#6b6577', 3.4); rr(c, x - 12, y - 120, 24, 30, 8, '#fff3b0', 4.4); poly(c, [[x - 17, y - 118], [x + 17, y - 118], [x, y - 134]], '#6b6577', 4); }
const LAMPS = [[608, 510], [992, 510], [590, 712], [1010, 712], [330, 392], [1270, 392]];
const pic = (key, w, h, f) => pics[key + scale] || (pics[key + scale] = layer(w, h, f));

/* ---------- fun spot buildings ---------- */
function shopPic(c) {   // 230 x 170, stands on y = 165
  const g = 165; rr(c, 18, 44, 194, g - 44, 6, '#cfeadf', 5); rr(c, 10, 24, 210, 24, 6, C.coral, 5);
  c.save(); c.translate(115, 20); ell(c, 0, 0, 40, 18, C.cream, 4.6); fishy(c, 5, 0, .8); c.restore();
  let x = 12; for (let k = 0; k < 9; k++) V(c, SVG(`M${x + k * 23} 48L${x + (k + 1) * 23} 48L${x + (k + 1) * 23} 68Q${x + (k + .5) * 23} 84 ${x + k * 23} 68Z`, 18), k % 2 ? '#fff' : C.pink, 3.8);
  rr(c, 30, 92, 64, 48, 5, '#ffe9a0', 4.4); rr(c, 136, 92, 64, 48, 5, '#ffe9a0', 4.4); yarnBall(c, 48, 127, 11); wearing(c, 'party', 76, 132, .7); wearing(c, 'crown', 156, 131, .7); wearing(c, 'bow', 184, 128, .62);
  rr(c, 24, 140, 76, 10, 3, C.terra, 4); rr(c, 130, 140, 76, 10, 3, C.terra, 4);
  rr(c, 98, 96, 34, g - 96, [17, 17, 0, 0], C.teal, 4.6); heart(c, 115, 116, 6, C.cream, 2.6); ell(c, 125, 138, 2.6, 2.6, C.butter, 2);
}
function stagePic(c) {   // 220 x 170, floor on y = 165
  V(c, SVG('M20 52Q110 -34 200 52L200 60L20 60Z', 60), C.peri, 5, { pat: within(10, 0, 200, 70, dots('rgba(255,255,255,.7)', 22, 3)) }); rr(c, 28, 60, 164, 74, 0, '#7a5a92', 4.4);
  for (const [a, m] of [[28, 1], [192, -1]]) V(c, SVG(`M${a} 60L${a + m * 46} 60Q${a + m * 36} 104 ${a + m * 8} 134L${a} 134Z`, 40), C.coral, 4.4);
  for (const a of [16, 192]) rr(c, a, 50, 12, 90, 3, '#fff', 4.4); rr(c, 6, 132, 208, 32, 6, C.wood, 5); for (let k = 0; k < 7; k++) star(c, 24 + k * 29, 149, 8, C.butter, 2.8); for (let k = 0; k < 8; k++) ell(c, 24 + k * 24.6, 60, 5, 5, ['#fff3b0', C.pink, C.sky][k % 3], 3);
}
const BOX = [[1078, 824], [1138, 830], [1198, 830], [1254, 824]];
const pop = [0, 0, 0, 0], sing = [0, 0, 0, 0], stageX = i => 1149 + (i - (CREW.length - 1) / 2) * 38;
function carton(c, x, y, w, h, f = '#e8b27a') { rr(c, x - w / 2, y - h, w, h, 4, f, 4.8); rr(c, x - 7, y - h, 14, h * .45, 0, '#f7d9ac', 0); poly(c, [[x - w / 2, y - h], [x - w / 2 - 11, y - h + 13], [x - 6, y - h + 8], [x - 2, y - h]], '#f0c592', 4); poly(c, [[x + w / 2, y - h], [x + w / 2 + 11, y - h + 13], [x + 6, y - h + 8], [x + 2, y - h]], '#f0c592', 4); }
function drawBoxes(c) {
  for (const [x, y, w, h] of [[1108, 794, 60, 48], [1168, 794, 60, 52], [1226, 794, 58, 46], [1138, 744, 54, 44], [1198, 742, 54, 46]]) carton(c, x, y, w, h);
  poly(c, [[1144, 700], [1168, 668], [1192, 700]], C.coral, 4.6); star(c, 1168, 664, 10, C.butter, 3.4);
  BOX.forEach(([x, y], i) => { if (mode === 'boxes' && CREW[i]) { const up = pop[i] > 0 ? Math.sin(Math.min(1, (1 - pop[i]) * 3.2) * Math.PI / 2) * Math.min(1, pop[i] * 4) : .12; c.save(); c.beginPath(); c.rect(x - 60, y - 190, 120, 152); c.clip(); A.cat(c, x, y + 10 - up * 54, .66, CATS[CREW[i]], 'happy'); if (!i && save.worn) wearing(c, save.worn, x, y - 49 - up * 54, .7); c.restore(); } carton(c, x, y, 52, 40, i % 2 ? '#efc08a' : '#e8b27a'); heart(c, x, y - 15, 5, C.coral, 2.4); });
}

/* ---------- walking ---------- */
const blocked = (x, y) => x < 40 || x > W - 40 || y < 300 || y > 838 || WALLS.some(([a, b, c, d]) => x > a - 16 && x < c + 16 && y > b && y < d + 8) || Math.hypot((x - 440) / 124, (y - 794) / 56) < 1;
function walkTo(p) { const out = [MID, ...p.path], here = near && near !== p ? near : null; route = here ? [...here.path].reverse().concat(out) : [...(((lead.x - MID[0]) / 190) ** 2 + ((lead.y - MID[1]) / 105) ** 2 < 1 ? p.path : out)]; }
function step(dt) {
  let dx = (held('right') ? 1 : 0) - (held('left') ? 1 : 0), dy = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
  if (dx || dy) route = [];
  else if (route.length) { dx = route[0][0] - lead.x; dy = route[0][1] - lead.y; if (Math.hypot(dx, dy) < 8) { route.shift(); dx = dy = 0; } }
  const d = Math.hypot(dx, dy); lead.moving = d > 0 || route.length > 0;
  if (d) {
    const v = (held('zoom') || nipT > 0 ? 400 : 245) * dt, vx = dx / d * v, vy = dy / d * v * .86, ox = lead.x, oy = lead.y;
    if (!blocked(lead.x + vx, lead.y)) lead.x += vx; if (!blocked(lead.x, lead.y + vy)) lead.y += vy;
    if (Math.abs(dx) > .15 * d) lead.dir = dx > 0 ? 1 : -1; const m = Math.hypot(lead.x - ox, lead.y - oy); lead.ph += m * .085;
    if (m > v * .02) { trail.unshift([lead.x, lead.y, lead.dir]); if (trail.length > 1500) trail.pop(); } else if (route.length) route = [];
  }
  follow(d > 0);
  if (d) rolling = false; if (rolling && nipT > 0) crewPos.forEach((p, i) => Object.assign(p, { x: 716 + i * 56, y: 802 + (i % 2) * 14, moving: false }));
  findNear();
  // walking up into a door goes in too
  if (!held('up')) { push = 0; pushed = false; } else if (near && (near.house || near.id === 'cave' || near.id === 'shop') && !pushed && Math.abs(lead.x - near.at[0]) < 34 && blocked(lead.x, lead.y - 4)) { push += dt; if (push > .16) { pushed = true; enter(); } }
}
function follow(going) {
  let k = 0, dist = 0; crewPos[0] = { ...lead };
  for (let i = 1; i < CREW.length; i++) { const want = i * 56; while (k < trail.length - 1 && dist < want) { dist += Math.hypot(trail[k + 1][0] - trail[k][0], trail[k + 1][1] - trail[k][1]); k++; } const t = trail[k]; crewPos[i] = { x: t[0], y: t[1], dir: t[2], moving: lead.moving && going }; }
}
function findNear() {
  near = PLACES.find(p => Math.hypot(p.at[0] - lead.x, (p.at[1] - lead.y) * 1.3) < 50) || null;
}
function drawCat(c, i, p, hop = 0) {
  const s = .74, walk = p.moving, ph = lead.ph + i * .9; ell(c, p.x, p.y + 1, 24, 5, 'rgba(74,32,39,.18)', 0);
  if (nipT > 0 && !walk) { c.save(); c.translate(p.x, p.y - 22 - Math.abs(Math.sin(now * 5 + i)) * 12); c.rotate(now * 5 * p.dir + i); c.translate(0, 22); A.catSide(c, 0, 0, s, CATS[CREW[i]], p.dir, 'crouch', 0); c.restore(); return; }
  A.catSide(c, p.x, p.y - hop, s, CATS[CREW[i]], p.dir, hop > 4 ? 'jump' : walk ? 'walk' : 'stand', ph);
  if (!i && save.worn) wearing(c, save.worn, p.x + (hop > 4 ? 6 : 20) * s * p.dir, p.y - hop - (hop > 4 ? 78 : 69) * s, .62);
}

/* ---------- the world ---------- */
const ribbon = (c, h, x, y) => {
  const st = h.house ? stateOf(h) : 'fun'; c.font = '700 21px Fredoka, sans-serif'; const w = c.measureText(h.name).width + (st === 'open' || st === 'soon' ? 30 : 62);
  if (st === 'fun') { c.font = '700 21px Fredoka, sans-serif'; const q = c.measureText(h.name).width + 30; rr(c, x - q / 2, y, q, 34, 17, '#fff', 4.4); txt(c, h.name, x, y + 18, 21, INK, 'center', 700); return; }
  rr(c, x - w / 2, y, w, 34, 17, st === 'beaten' ? '#ffe9a8' : st === 'locked' ? '#e4dcf2' : '#fff', 4.4); txt(c, h.name, x + (st === 'open' || st === 'soon' ? 0 : 14), y + 18, 21, INK, 'center', 700);
  if (st === 'beaten') star(c, x - w / 2 + 21, y + 17, 11, C.gold, 3.4); if (st === 'locked') padlock(c, x - w / 2 + 21, y + 19, .36, 0);
};
function button(c, x, y, act, label, al = 'center') {
  c.font = '700 23px Fredoka, sans-serif'; const k = labelFor(act), a = c.measureText(k).width, b = c.measureText(label).width, w = a + b + 72, l = al === 'center' ? x - w / 2 : x;
  rr(c, l, y, w, 46, 23, '#fffaf0', 4.8); ell(c, l + 25, y + 23, 11, 11, colorFor(act), 3.6); txt(c, k, l + 44, y + 24, 23, '#a8455a', 'left', 700); txt(c, label, l + 54 + a, y + 24, 23, INK, 'left', 700); return w;
}
function drawWorld(c) {
  if (!ground) ground = layer(W, H, paintGround);
  c.drawImage(ground, 0, 0, W, H);
  // fish under the pond surface
  for (let i = 0; i < 4; i++) { const a = now * (.35 + i * .06) + i * 1.7; fishy(c, 440 + Math.cos(a) * (50 + i * 11), 796 + Math.sin(a) * (14 + i * 4), .42, ['#f7a04e', '#fff', '#f77f66', '#fbd97c'][i], Math.sin(a) > 0 ? -1 : 1); }
  const L = [];
  for (const h of PLOTS) L.push([h.y, () => {
    const st = stateOf(h), key = h.id + (st === 'locked' ? 'z' : ''), im = pic(key, 480 * h.k, 470 * h.k, g => { g.scale(h.k, h.k); g.translate(0, 26); FACADE[h.id](g, st !== 'locked'); if (st === 'locked') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(120,104,178,.34)'; g.fillRect(0, -30, 480, 500); } });
    c.drawImage(im, h.x - 240 * h.k, h.y - 462 * h.k, 480 * h.k, 470 * h.k);
    if (st === 'locked') { const w = U && U.i === h.i ? U.t : 0; padlock(c, h.x, h.y - 26, .62 + Math.max(0, w - .9) * .2, w > .9 ? Math.sin(now * 38) * .16 : 0); } if (st === 'open' && !U) { const b = Math.sin(now * 4) * 5; poly(c, [[h.x - 13, h.y - 98 + b], [h.x + 13, h.y - 98 + b], [h.x, h.y - 80 + b]], C.butter, 4.4); }
    if (st === 'beaten' && HOUSES[h.i].trophy) { rr(c, h.x + 36, h.y - 16, 38, 20, 5, C.cream, 4); HOUSES[h.i].trophy(c, h.x + 55, h.y - 16, .5); }
  }]);
  L.push([722, () => { c.drawImage(pic('cave', 280, 200, g => { g.scale(.6, .6); g.translate(-18, -126); cave(g); }), 1428 - 139, 722 - 186, 280, 200);
    HOUSES.forEach((h, i) => { if (save.beaten.includes(h.id) && h.trophy) h.trophy(c, 1428 - 139 + (264 + (i % 3) * 38) * .6, 722 - 186 + ((i < 3 ? 344 : 396) - 126) * .6, .25); }); }]);
  L.push([626, () => c.drawImage(pic('shop', 230, 170, shopPic), 452 - 115, 626 - 165, 230, 170)]);
  L.push([626, () => { c.drawImage(pic('stage', 220, 170, stagePic), 1148 - 110, 626 - 165, 220, 170); if (mode === 'stage') CREW.forEach((k, i) => { const x = stageX(i), hop = Math.max(0, sing[i]) * 26; A.cat(c, x, 598 - hop, .5, CATS[k], 'happy'); if (!i && save.worn) wearing(c, save.worn, x, 598 - hop - 44, .55); if (sing[i] > 0) ell(c, x, 598 - hop - 21, 4, 4.6, '#d9556a', 2.6); }); }]);
  L.push([830, () => drawBoxes(c)]);
  for (const [x, y, s] of TREES) L.push([y, () => c.drawImage(pic('t' + s, 170 * s, 200 * s, g => { g.scale(s, s); tree(g, 85, 193, 1); }), x - 85 * s, y - 193 * s, 170 * s, 200 * s)]);
  for (const [x, y] of LAMPS) L.push([y, () => { c.drawImage(pic('lamp', 44, 150, g => lampPost(g, 22, 142)), x - 22, y - 142, 44, 150); A.glow(c, x, y - 104, 60, 'rgba(255,238,170,.55)'); }]);
  if (!['stage', 'boxes'].includes(mode)) crewPos.forEach((p, i) => L.push([p.y + (4 - i) * .01, () => drawCat(c, i, p, mode === 'walk' ? Math.max(0, meowT - i * .12) * 34 * (i ? 1 : .0) : 0)]));
  if (save.toy === 'yarn' && !['stage', 'boxes'].includes(mode)) { const x = lead.x + lead.dir * 44; L.push([lead.y + 1, () => yarnBall(c, x, lead.y - 9, 11, lead.ph * lead.dir * .7)]); }
  if (save.toy === 'balloon' && !['stage', 'boxes'].includes(mode)) L.push([lead.y + 2, () => { const x = lead.x - lead.dir * 24 + Math.sin(now * 1.6) * 6, y = lead.y - 118 + Math.sin(now * 2.1) * 5; line(c, [[lead.x - lead.dir * 16, lead.y - 26], [x - 3, lead.y - 66], [x, y + 12]], 2.6); fishy(c, x, y, .95, '#f7a04e', lead.dir); }]);
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  for (const p of puffs) { c.globalAlpha = Math.min(1, p.t * 1.6); p.kind === 'heart' ? heart(c, p.x, p.y, 9, C.coral, 3) : p.kind === 'star' ? star(c, p.x, p.y, 9, C.butter, 3) : txt(c, '\u266a', p.x, p.y, 38, p.col, 'center', 700); c.globalAlpha = 1; }
  for (let k = 0; k < 18; k++) { const x = 90 * k + 30 + Math.sin(now * .6 + k * 2) * 30, y = 300 + (k * 137) % 520 + Math.sin(now + k) * 16; c.globalAlpha = .3 + .5 * Math.abs(Math.sin(now * 1.5 + k * 1.7)); ell(c, x, y, 3.2, 3.2, '#fffad0', 0); } c.globalAlpha = 1;
  const RY = { family: 494, grandma: 164, farm: 60, beach: 88, fancy: 164, tower: 14 }; PLOTS.forEach(h => ribbon(c, h, h.x, RY[h.id]));
  ribbon(c, SPOTS[0], 1428, 508); ribbon(c, SPOTS[1], 452, 430); ribbon(c, SPOTS[2], 1148, 430); ribbon(c, SPOTS[3], 440, 828); ribbon(c, SPOTS[4], 800, 828); ribbon(c, SPOTS[5], 1166, 828);
}
function hud(c) {
  rr(c, 18, 16, 150, 54, 27, '#fffaf0', 4.8); fishy(c, 56, 43, .82); txt(c, String(save.treats), 118, 45, 30, INK, 'center', 700);
  rr(c, 1452, 16, 130, 54, 27, '#fffaf0', 4.8); star(c, 1484, 43, 14, C.butter, 4); txt(c, `${save.beaten.length} of ${HOUSES.length}`, 1536, 45, 25, INK, 'center', 700);
  if (mode === 'walk') {
    if (U) return bar(c); if (near && nipT <= 0) { const st = near.house ? stateOf(near) : 'open', at = near.house && save.at[near.id], y = near.at[1] + 12; button(c, Math.max(170, Math.min(W - 170, near.at[0])), y, 'main', !near.house ? near.act : st === 'locked' ? 'Locked!' : st === 'soon' ? 'Coming soon' : at && at.fi > 0 ? `Back to floor ${at.fi + 1}` : st === 'beaten' ? 'Sneak in again' : 'Sneak in'); }
    else if (hello > 0) { c.globalAlpha = Math.min(1, hello); rr(c, 560, 380, 480, 96, 34, '#fffaf0', 5); txt(c, 'Where to, Sneaky Cats?', 800, 412, 33, INK, 'center', 700); txt(c, 'Walk with the arrows or stick, or tap a place', 800, 449, 21, '#8a4a5a', 'center', 600); c.globalAlpha = 1; }
  }
  if (mode === 'stage' || mode === 'boxes') { const t = mode === 'stage' ? 'Every button is a different cat. Sing!' : 'Press buttons to pop out!'; rr(c, 520, 664, 510, 98, 26, '#fffaf0', 5); txt(c, t, 775, 696, 27, INK, 'center', 700); txt(c, `${currentDevice() === 'stick' ? 'Four bottom buttons' : currentDevice() === 'keys' ? 'A  S  D  F' : 'Bottom buttons or A S D F'}, or tap. Down to leave.`, 775, 734, 20, '#8a4a5a', 'center', 600); }
  bar(c);
}

// always there along the bottom: what every button does here
function bar(c) {
  if (mode !== 'walk') return; const dev = currentDevice(), move = dev === 'stick' ? 'Stick' : dev === 'keys' ? 'Arrows' : 'Stick / Arrows';
  const it = [[null, move, 'walk'], [colorFor('main'), labelFor('main'), 'go in'], [colorFor('zoom'), 'Hold ' + labelFor('zoom'), 'zoom'], [colorFor('meow'), labelFor('meow'), 'meow'], ['#fff', labelFor('start'), 'pause']];
  c.font = '700 21px Fredoka, sans-serif'; const ws = it.map(([k, a, b]) => (k ? 26 : 0) + c.measureText(a + ' ' + b).width + 30), w = ws.reduce((a, b) => a + b, 0) + 16; let x = 800 - w / 2; rr(c, x, 865, w, 33, 16, 'rgba(255,250,240,.94)', 4); x += 22;
  it.forEach(([k, a, b], i) => { let q = x; if (k) { ell(c, q + 8, 882, 9, 9, k, 3); q += 26; } txt(c, a, q, 883, 21, INK, 'left', 700); txt(c, b, q + c.measureText(a + ' ').width, 883, 21, '#7a6670', 'left', 600); x += ws[i]; });
}

/* ---------- cards ---------- */
const PX = 300, PY = 130, PW = 1000, PH = 640;
function panel(c, title, col) { c.fillStyle = 'rgba(58,36,72,.5)'; c.fillRect(0, 0, W, H); rr(c, PX, PY, PW, PH, 40, '#fff6e2', 6); rr(c, 800 - 260, PY - 32, 520, 70, 35, col, 5.6); txt(c, title, 800, PY + 5, 37, INK, 'center', 700); }
let shopMsg = '';
const slot = i => [652 + (i % 3) * 232, 270 + (i / 3 | 0) * 208];
function drawShop(c) {
  panel(c, 'Purrfect Pet Shop', C.pink);
  rr(c, 330, 196, 190, 470, 18, C.teal, 5, 0); for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) flower(c, 372 + x * 104, 236 + y * 92, 12, '#79c5c4', '#a9dcc6', 0);
  // Mrs. Biscuit runs the counter
  A.cat(c, 426, 590, 1.9, { fur: '#e6cfc0', belly: '#fff8ee', ear: '#f59aa0', stripe: '#b98d7c' }); for (const m of [-1, 1]) V(c, E(426 + m * 31, 487, 20, 18), 'rgba(255,255,255,.3)', 5); line(c, [[415, 487], [437, 487]], 5); wearing(c, 'bow', 426, 408, 1.2);
  rr(c, 326, 578, 200, 92, 10, C.wood, 5); txt(c, 'Mrs. Biscuit', 426, 625, 26, INK, 'center', 700);
  GOODS.forEach((g, i) => { const [x, y] = slot(i), on = i === sel, own = save.owned.includes(g.id); rr(c, x - 106, y - 82, 212, 190, 22, on ? '#ffe9a8' : '#fff', on ? 8 : 4.4); goods(c, g.id, x, y - 14, 1.5); txt(c, g.name, x, y + 48, 24, INK, 'center', 700); if (own) txt(c, save.worn === g.id || save.toy === g.id ? 'Using it!' : 'Yours', x, y + 80, 21, '#2f7f50', 'center', 700); else { fishy(c, x - 16, y + 80, .55); txt(c, String(g.cost), x + 18, y + 81, 25, save.treats >= g.cost ? INK : '#c0405a', 'center', 700); } });
  txt(c, shopMsg, 884, 632, 25, '#8a4a5a', 'center', 700); button(c, 600, 688, 'main', save.owned.includes(GOODS[sel].id) ? 'Use it' : 'Buy it', 'left'); button(c, 940, 688, 'second', 'All done', 'left');
}
function buy() {
  const g = GOODS[sel];
  if (!save.owned.includes(g.id)) { if (save.treats < g.cost) { shopMsg = 'Not enough fish. Try the Goldfish Pond!'; sfx.nope(); return; } save.treats -= g.cost; if (g.kind === 'nip') { nipT = 9; mode = 'walk'; host.toast('ZOOMIES!'); sfx.rescue(); persist(); return; } save.owned.push(g.id); sfx.rescue(); shopMsg = 'Purrfect choice, dearie!'; }
  else { sfx.choose(); shopMsg = ''; }
  if (g.kind === 'wear') save.worn = save.worn === g.id ? null : g.id; else save.toy = save.toy === g.id ? null : g.id;
  persist();
}

/* ---------- mini game: Goldfish Pond ---------- */
let F = null;
const newFish = () => { const d = Math.random() < .5 ? 1 : -1, r = Math.random(); return { d, x: d > 0 ? 330 : 1270, y: 430 + Math.random() * 230, v: 90 + Math.random() * 110 + (r > .82 ? 100 : 0), kind: r > .82 ? 'gold' : r < .16 ? 'sock' : 'fish', w: Math.random() * 6 }; };
const bank = () => { save.treats += F.got; persist(); };
function startPond() { F = { t: 25, got: 0, paw: 800, swat: 0, aim: 540, fish: Array.from({ length: 6 }, newFish), msg: '', msgT: 0, over: false }; F.fish.forEach((f, i) => f.x = 380 + i * 150); mode = 'pond'; }
function swat() {
  if (F.swat > 0) return; F.swat = .42; sfx.swat(); ripples.push({ x: F.paw, y: 545, t: 1 });
  const hit = F.fish.filter(f => Math.abs(f.x - F.paw) < 62).sort((a, b) => Math.abs(a.x - F.paw) - Math.abs(b.x - F.paw))[0];
  if (!hit) { F.msg = 'Splash!'; F.msgT = .8; return; }
  F.aim = hit.y; F.fish.splice(F.fish.indexOf(hit), 1, newFish()); F.msgT = 1.1; F.pull = { ...hit, t: .7 };
  if (hit.kind === 'sock') { F.msg = 'Eww, a soggy sock!'; sfx.fwip(); } else { const n = hit.kind === 'gold' ? 3 : 1; F.got += n; F.msg = n > 1 ? 'Golden fish! +3' : 'Got one! +1'; sfx.treat(); }
}
function stepPond(dt) {
  if (F.over) return; F.t -= dt; F.swat = Math.max(0, F.swat - dt); F.msgT -= dt; if (F.pull && (F.pull.t -= dt) <= 0) F.pull = null; if (F.swat < .01) F.aim = 540;
  F.paw = Math.max(350, Math.min(1250, F.paw + ((held('right') ? 1 : 0) - (held('left') ? 1 : 0)) * 620 * dt));
  F.fish.forEach((f, i) => { f.x += f.v * f.d * dt; if (f.x < 310 || f.x > 1290) F.fish[i] = newFish(); });
  if (F.t <= 0) { F.over = true; bank(); clearHeld(); sfx.win(); }
}
function drawPond(c) {
  panel(c, 'Goldfish Pond', C.sky); c.save(); const w = R(PX + 22, 350, PW - 44, 396, [20, 20, 30, 30]); V(c, w, '#8fd0ee', 5, { matte: 1 }); c.clip(w);
  for (let k = 0; k < 9; k++) { c.globalAlpha = .4; ell(c, 360 + k * 118 + Math.sin(now + k) * 12, 385 + (k * 83) % 330, 40, 6, '#d9f3fd', 0); } c.globalAlpha = 1;
  for (const [x, y, q] of [[380, 700, 44], [1220, 420, 38], [1140, 712, 34]]) { ell(c, x, y, q, q * .5, C.leaf, 4.6); flower(c, x, y - 9, 16, C.pink, C.butter, 4); }
  for (const f of F.fish) { const y = f.y + Math.sin(now * 3 + f.w) * 9; if (f.kind === 'sock') A.sock(c, f.x, y, 1.3); else { fishy(c, f.x, y, f.kind === 'gold' ? 1.5 : 1.3, f.kind === 'gold' ? '#ffd23f' : '#f7a04e', f.d); if (f.kind === 'gold') A.twinkle(c, f.x + 26, y - 22, 9); } }
  for (const r of ripples) { c.globalAlpha = r.t; ell(c, r.x, r.y, 90 - r.t * 60, 30 - r.t * 18, null, 5); c.globalAlpha = 1; } c.restore();
  CREW.slice(1).forEach((k, i) => A.cat(c, 396 + i * 74, 350, .8, CATS[k])); rr(c, PX + 14, 342, PW - 28, 20, 8, C.wood, 5);
  if (!F.over) {
    const reach = F.swat > 0 ? Math.sin((1 - F.swat / .42) * Math.PI) : 0, y = 404 + reach * (F.aim - 390), o = CATS.leader;
    c.globalAlpha = .25; ell(c, F.paw, 560, 60, 14, INK, 0); c.globalAlpha = 1; A.cat(c, F.paw - 48, 350, .95, o); if (save.worn) wearing(c, save.worn, F.paw - 48, 350 - 85, .95);
    rr(c, F.paw - 15, 318, 30, y - 318, 14, o.fur, 5); for (let q = 340; q < y - 40; q += 34) line(c, [[F.paw - 13, q], [F.paw + 2, q + 3]], 7, o.stripe); ell(c, F.paw, y, 27, 21, o.belly, 5); ell(c, F.paw, y + 5, 9, 6, o.ear, 0); for (const a of [-14, 0, 14]) ell(c, F.paw + a, y - 7 + Math.abs(a) * .2, 4, 4, o.ear, 0);
    if (F.pull) { const q = 1 - F.pull.t / .7; F.pull.kind === 'sock' ? A.sock(c, F.paw, F.pull.y - q * 260, 1.3) : fishy(c, F.paw, F.pull.y - q * 260, 1.4, F.pull.kind === 'gold' ? '#ffd23f' : '#f7a04e'); }
    rr(c, 1010, 200, 250, 104, 22, '#fff', 4.8); fishy(c, 1060, 252, 1.1); txt(c, String(F.got), 1118, 255, 42, INK, 'center', 700); txt(c, `${Math.ceil(F.t)}s`, 1200, 255, 34, F.t < 6 ? '#c0405a' : INK, 'center', 700);
    if (F.msgT > 0) { rr(c, 800 - 180, 200, 360, 60, 30, '#ffe9a8', 5); txt(c, F.msg, 800, 231, 30, INK, 'center', 700); } else txt(c, 'Line up your paw, then swat!', 800, 224, 28, INK, 'center', 700);
    button(c, 800, 698, 'main', 'Swat!');
  } else { rr(c, 540, 400, 520, 220, 34, '#fffaf0', 6); txt(c, `${F.got} fish treats!`, 800, 462, 46, INK, 'center', 700); txt(c, 'Spend them at the Pet Shop.', 800, 516, 27, INK, 'center', 600); button(c, 670, 556, 'main', 'Again'); button(c, 930, 556, 'second', 'All done'); }
}

/* ---------- buttons ---------- */
let meowT = 0, tune = 0;
function puff(kind, x, y, col) { puffs.push({ kind, x, y, t: 1.3, vx: (Math.random() - .5) * 60, col }); }
function voice(i) {   // with fewer than four cats, they take turns
  const k = i % CREW.length; if (mode === 'stage') { sing[k] = .5; sfx.key([0, 2, 4, 7][i]); puff('note', stageX(k), 530, ['#ec5a68', '#5b7fd6', '#2f8f60', '#8a5fc0'][i]); if (++tune === 12) { host.toast('The whole neighborhood is clapping!'); sfx.win(); for (let k = 0; k < 8; k++) puff('star', 1050 + k * 28, 560); } } else { pop[k] = 1; sfx.boing(); if (Math.random() < .4) sfx.meow(); } }
function enter() {
  const p = near; if (!p) { sfx.meow(); return; } route = [];
  if (p.house) {
    const st = stateOf(p);
    if (st === 'locked') { sfx.nope(); host.toast(`Locked! Beat ${HOUSES[p.i - 1].short} first.`, 2.6); } else if (st === 'soon') { sfx.nope(); host.toast(`${HOUSES[p.i].name} is still being built. Come back soon!`, 2.6); } else { sfx.climb(); host.enter(p.i); }
  } else if (p.id === 'cave') { mode = 'cave'; sfx.choose(); }
  else if (p.id === 'shop') { mode = 'shop'; sel = 0; shopMsg = 'Welcome, my little sneakies!'; sfx.bell(); }
  else if (p.id === 'pond') { sfx.choose(); startPond(); }
  else if (p.id === 'nip') { nipT = 6; rolling = true; sfx.yoink(); sfx.meow(); host.toast('Wheeeee! Catnip!'); }
  else { mode = p.id; tune = 0; sfx.boing(); }
}
// five meows at a locked door lets you peek inside early (for play-testing)
function knock() { if (!near || !near.house || stateOf(near) !== 'locked' || !HOUSES[near.i].floors) return; if (++knocks >= 5) { peek[near.i] = true; knocks = 0; sfx.gate(); for (let k = 0; k < 8; k++) puff('star', near.x, near.y - 50); host.toast('Somebody heard you! The cat door is open.', 3); } }
const leave = () => { mode = 'walk'; pushed = true; sfx.move(); };
// returns true when the map used the button; false lets game.js pause
export function mapPress(a) {
  hello = Math.min(hello, 1);
  if (a === 'start' && mode !== 'cave') return false;
  if (mode === 'walk') { if (a === 'coin') return false; if (U) return true; if (a === 'main' || a === 'second') enter(); if (a === 'meow') { sfx.meow(); meowT = .5; puff('note', lead.x + lead.dir * 24, lead.y - 70, '#ec5a68'); knock(); } return true; }
  if (mode === 'cave') { if (['main', 'second', 'coin', 'start'].includes(a)) leave(); return true; }
  if (mode === 'shop') { const m = { left: -1, right: 1, up: -3, down: 3 }[a]; if (m) { sel = (sel + m + 6) % 6; shopMsg = ''; sfx.move(); } else if (a === 'main') buy(); else if (['second', 'coin'].includes(a)) leave(); return true; }
  if (mode === 'pond') { if (a === 'coin' || (F.over && a === 'second')) { if (!F.over) bank(); leave(); } else if (a === 'main') F.over ? startPond() : swat(); return true; }
  const i = ['main', 'second', 'meow', 'zoom'].indexOf(a); if (i >= 0) voice(i); else if (['down', 'coin'].includes(a)) leave();
  return true;
}
// a click or tap, in map coordinates
export function mapPoint(x, y) {
  hello = Math.min(hello, 1); if (U) return;
  if (mode === 'walk') {
    if (near && Math.abs(x - Math.max(170, Math.min(W - 170, near.at[0]))) < 170 && y > near.at[1] + 6 && y < near.at[1] + 64) return enter();
    const hit = PLACES.find(p => p.house || p.id === 'cave' ? Math.abs(x - p.x) < 135 && y < p.y + 40 && y > p.y - 250 : Math.abs(x - p.x) < 125 && y < p.y + 76 && y > p.y - (p.id === 'shop' || p.id === 'stage' ? 200 : p.id === 'boxes' ? 180 : 60));
    if (hit) hit === near ? enter() : walkTo(hit); else route = [[x, Math.max(306, Math.min(832, y))]]; return;
  }
  if (mode === 'cave') return leave();
  if (mode === 'shop') { const i = GOODS.findIndex((g, i) => { const [a, d] = slot(i); return Math.abs(x - a) < 108 && y > d - 84 && y < d + 110; }); if (i >= 0) { sel = i; buy(); } else if ((x > 930 && y > 680) || x < PX || x > PX + PW || y < PY) mapPress('second'); return; }
  if (mode === 'pond') { if (F.over) return mapPress(x > 800 ? 'second' : 'main'); F.paw = Math.max(350, Math.min(1250, x)); return swat(); }
  const xs = mode === 'stage' ? CREW.map((_, i) => stageX(i)) : BOX.map(q => q[0]), i = xs.findIndex(q => Math.abs(x - q) < (mode === 'stage' ? 19 : 30)); if (i >= 0 && y > (mode === 'stage' ? 440 : 700)) voice(i); else mapPress('down');
}

/* ---------- loop: called by game.js ---------- */
export function stepMap(dt) {
  now += dt;
  if (mode === 'walk' && U) { const b = U.t; U.t += dt; if (b < .9 && U.t >= .9) sfx.squeak(); if (b < 2 && U.t >= 2) { const p = PLOTS.find(q => q.i === U.i); sfx.gate(); for (let k = 0; k < 10; k++) puff(k % 2 ? 'star' : 'heart', p.x + (k - 5) * 14, p.y - 40); host.toast(`${HOUSES[U.i].name} is open!`, 3.4); } if (U.t > 2.8) U = null; }
  else if (mode === 'walk') { step(dt); hello -= dt; if (nipT > 0) { nipT -= dt; if (Math.random() < dt * 9) { const p = crewPos[Math.random() * CREW.length | 0]; puff(Math.random() < .5 ? 'heart' : 'star', p.x, p.y - 50); } } } else if (mode === 'pond') stepPond(dt);
  meowT = Math.max(0, meowT - dt); for (let i = 0; i < 4; i++) { sing[i] = Math.max(0, sing[i] - dt); pop[i] = Math.max(0, pop[i] - dt); }
  puffs = puffs.filter(p => (p.t -= dt, p.y -= 60 * dt, p.x += p.vx * dt, p.t > 0)); ripples = ripples.filter(r => (r.t -= dt * 1.6) > 0);
}
// w = how wide the map is on the game's 960-wide screen, dpr = sharpness
export function drawMap(c, w, dpr) {
  if (mode === 'cave') { host.drawCave(c); return; }
  scale = w / W * dpr; c.save(); c.scale(w / W, w / W); drawWorld(c); hud(c); if (mode === 'shop') drawShop(c); if (mode === 'pond') drawPond(c); c.restore();
}
export const mapInfo = () => ({ mode, near: near && near.id, lead, route, crewPos, F, unlock: U, walkTo: id => walkTo(PLACES.find(p => p.id === id)), places: PLACES.map(p => p.id) });
