// beach.js: the beach house. New twist: the big wave.
// A wave rolls through the whole floor. Be up on something (or in a hide spot) when it comes.
// Everyone it splashes has to wipe their eyes, so right after a wave is the time to sneak by.
import * as A from './art.js';
import { FLOOR_Y, CEIL_Y, windowAt, decor as D } from './levels.js';
import { P, F_, at, portrait, rug } from './grandma.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, heart, star, txt, flower, dots, plaid, within, scallop, leaf } = A;
const G = FLOOR_Y, SAND = '#f7dfab', SANDD = '#dfb873', SEA = '#6fc3d8', FOAM = '#fffdf8', DRIFT = '#d8b08c';
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

export const SURFER = { hair: '#f2c04e', robe: '#4fa9ad', scrunch: '#ec7180', noMug: true, noBun: true };
export const BEACH_MESS = {
  boards: 'My surfboards went down like dominoes!', shades: 'Why are my sunglasses on a seagull?',
  shampoo: 'Bubbles! Bubbles EVERYWHERE!', duck: 'Where did Captain Ducky go?',
  icecream: 'Somebody licked ALL the ice cream!', coconut: 'Who has been bowling with coconuts?',
  shells: 'My whole shell collection! On the floor!', pillow: 'There is sand AND fur in my pillow!',
  fishtank: 'The fish says a cat made faces at him!', snorkel: 'My snorkel has tiny teeth marks!',
  castle: 'My sandcastle! It took ALL summer!', horn: 'Who blew the boat horn at midnight?!',
};

/* ---------- drawn live ---------- */
export function drawCrab(c, g, now) {
  const k = Math.sin(now * 16) * 4;
  c.save(); c.translate(g.x, G); c.scale(.95, .95);
  ell(c, 0, 1, 40, 6, 'rgba(110,60,90,.22)', 0);
  for (const m of [-1, 1]) for (const j of [0, 1, 2]) line(c, [[m * (16 + j * 6), -14], [m * (30 + j * 7), -16 + j * 3], [m * (30 + j * 8) + k * (j % 2 ? 1 : -1), 0]], 5, '#c94f5c');
  for (const m of [-1, 1]) { line(c, [[m * 24, -26], [m * 42, -40]], 8, INK); line(c, [[m * 24, -26], [m * 42, -40]], 5, C.coral); V(c, SVG(`M${m * 36} -40C${m * 28} -62 ${m * 46} -70 ${m * 50} -64L${m * 46} -54L${m * 60} -60C${m * 64} -46 ${m * 50} -34 ${m * 36} -40Z`, 14), C.coral, 4.4); }
  V(c, E(0, -20, 34, 20), C.coral, 5);
  for (const m of [-1, 1]) { line(c, [[m * 10, -36], [m * 11, -48]], 4); ell(c, m * 11, -51, 7, 7.5, '#fff', 3.8); ell(c, m * 11 + g.dir * 2, -51, 3.2, 4, '#35161c', 0); ell(c, m * 20, -18, 5, 3.4, '#ffd0c8', 0); }
  c.beginPath(); c.arc(0, -20, 6, .2, 2.9); A.st(c, 3); c.restore();
}
// the wave: a curly white crest with shallow water behind it
export function drawWave(c, w, x0, x1, now) {
  if (!w.on) return;
  const f = w.x, d = w.dir, tail = f - d * 620, a = Math.max(x0 - 60, Math.min(f, tail)), b = Math.min(x1 + 60, Math.max(f, tail));
  if (b > a) {
    c.save(); c.globalAlpha = .72; c.beginPath(); c.moveTo(a, 486);
    for (let x = a; x <= b; x += 14) { const t = Math.max(0, 1 - Math.abs(x - f) / 620); c.lineTo(x, 462 - 46 * t - Math.sin(x * .05 + now * 9) * 4 * t); }
    c.lineTo(b, 486); c.closePath(); c.fillStyle = SEA; c.fill(); c.globalAlpha = .9;
    c.beginPath(); for (let x = a; x <= b; x += 14) { const t = Math.max(0, 1 - Math.abs(x - f) / 620); c.lineTo(x, 462 - 46 * t - Math.sin(x * .05 + now * 9) * 4 * t); } c.lineWidth = 6; c.strokeStyle = FOAM; c.stroke(); c.restore();
  }
  if (f > x0 - 160 && f < x1 + 160) {
    c.save(); c.translate(f, 484); c.scale(d, 1);
    V(c, SVG('M-110 0C-80 -40 -60 -112 6 -112C44 -112 62 -84 52 -66C44 -54 26 -58 26 -72C6 -62 8 -20 40 0Z', 70), SEA, 5.4);
    V(c, SVG('M-34 -88C-14 -118 46 -124 58 -84C62 -66 44 -54 32 -64C28 -78 40 -80 42 -88C30 -104 -10 -104 -34 -88Z', 20), FOAM, 4.6);
    for (const [px, py, r] of [[-60, -10, 10], [-20, -4, 13], [16, -6, 11], [44, -4, 9], [70, -30 + Math.sin(now * 20) * 6, 6], [66, -96 + Math.cos(now * 17) * 7, 5]]) V(c, E(px, py, r, r), FOAM, 3.6);
    for (const m of [0, 16]) ell(c, -14 + m, -58, 2.8, 3.6, '#35161c', 0); c.beginPath(); c.arc(-6, -50, 5, .2, 2.9); A.st(c, 2.8); ell(c, -22, -50, 5, 3.4, '#f59a9c', 0); ell(c, 10, -50, 5, 3.4, '#f59a9c', 0);
    c.restore();
  }
}

/* ---------- mischief ---------- */
const boardShape = (c, x, y, h, col, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); V(c, SVG(`M0 ${-h}C22 ${-h * .8} 22 ${-h * .2} 8 0L-8 0C-22 ${-h * .2} -22 ${-h * .8} 0 ${-h}Z`, 26), col, 4.8); line(c, [[0, -h + 14], [0, -10]], 3, '#fff'); flower(c, 0, -h * .55, 9, '#fff', C.gold, 3); c.restore(); };
const shell = (c, x, y, s, col) => at(c, x, y, s, () => { V(c, SVG('M-5 0L5 0Q26 -12 20 -26Q12 -38 0 -36Q-12 -38 -20 -26Q-26 -12 -5 0Z', 24), col, 4.4); for (const d of [-10, 0, 10]) line(c, [[d * .3, -4], [d, -28]], 2.6, '#fff'); });
export const shellTrophy = (c, x, y, s) => shell(c, x, y, s * 1.5, C.pink);
const scoop = c => { V(c, SVG('M-22 -26L22 -26L14 0L-14 0Z', 18), '#fff', 4.8); for (const [a, b, f] of [[-12, -34, C.pink], [12, -34, C.mint], [0, -50, C.cream]]) V(c, E(a, b, 14, 13), f, 4.4); ell(c, 0, -66, 5, 5, C.coral, 3.2); };
const shellBox = c => { rr(c, -34, -30, 68, 30, 6, DRIFT, 4.8); shell(c, -16, -20, .7, C.pink); shell(c, 14, -20, .8, C.butter); shell(c, 0, -26, .6, C.lilac); };
export const BEACH_FALL = { icecream: scoop, shells: shellBox };
const PROPS = {
  boards(c, t) { [C.coral, C.butter, C.teal].forEach((f, i) => t.done ? boardShape(c, t.x + 52, G - 6 - i * 15, 150, f, -Math.PI / 2 + .04 * i) : boardShape(c, t.x - 40 + i * 40, G, 156 - i * 10, f, .06)); },
  shades(c, t) { if (t.done) return; at(c, t.x, t.y - 10, 1, () => { for (const m of [-1, 1]) V(c, E(m * 14, 0, 12, 10), '#5c4a7a', 4.4); line(c, [[-3, -2], [3, -2]], 4); for (const m of [-1, 1]) line(c, [[m * 14 - 4, -4], [m * 14, -6]], 2.6, '#fff'); }); },
  shampoo(c, t, now) { at(c, t.x, t.y, 1, () => { rr(c, -15, -44, 30, 44, 9, C.lilac, 4.8); rr(c, -7, -56, 14, 13, 4, C.butter, 4); heart(c, 0, -20, 6, '#fff', 2.4); }); if (t.done) for (let i = 0; i < 9; i++) { const k = (now * .25 + i * .13) % 1; ell(c, t.x - 90 + i * 24 + Math.sin(now * 2 + i) * 8, t.y - 10 - k * 130, 9 + i % 3 * 5, 9 + i % 3 * 5, `rgba(234,246,251,${.8 - k * .6})`, 2.6); } },
  duck(c, t) { if (t.done) return; at(c, t.x, t.y, 1, () => { V(c, SVG('M-24 -14C-14 -20 0 -14 6 -18C20 -18 26 -4 14 0L-12 0C-22 0 -28 -6 -24 -14Z', 20), C.butter, 4.6); V(c, E(8, -28, 13, 12), C.butter, 4.6); ell(c, 11, -30, 2.4, 3, '#35161c', 0); poly(c, [[19, -29], [30, -25], [19, -22]], '#f7ac50', 3.4); }); },
  icecream(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => scoop(c)); },
  coconut(c, t) { const p = t.done ? [[-80, G - 13], [36, G - 13], [90, G - 13]] : [[-15, t.y - 13], [15, t.y - 13], [0, t.y - 34]]; for (const [a, y] of p) { V(c, E(t.x + a, y, 15, 14), '#a9705a', 4.6); for (const [q, z] of [[-4, -4], [4, -4], [0, 3]]) ell(c, t.x + a + q, y + z, 2, 2.4, '#5c3a34', 0); } },
  shells(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => shellBox(c)); },
  pillow(c, t) { A.pillow(c, t.x, t.y - 18, 58, 40, t.done ? C.pink : C.sky, t.done ? .5 : -.1); if (t.done) for (const m of [-60, -40, 50]) leaf(c, t.x + m, t.y - 8, 16, m, '#fff', 3); },
  fishtank(c, t, now) { at(c, t.x, t.y, 1, () => { rr(c, -62, -84, 124, 84, 8, '#bfe6f2', 5); c.fillStyle = SAND; c.fillRect(-58, -16, 116, 13); leaf(c, -40, -14, 34, 0, C.leafD, 3); leaf(c, 38, -14, 28, .2, C.leaf, 3); const m = Math.sin(now * (t.done ? 6 : 1.4)) * 30; A.fish(c, m, -46, 1.2, '#f08a4c'); if (t.done) txt(c, '!', m, -70, 20, INK, 'center', 700); rr(c, -66, -92, 132, 12, 5, C.teal, 4.4); }); },
  snorkel(c, t) { if (t.done) return; at(c, t.x, t.y, 1, () => { rr(c, -28, -32, 46, 26, 11, C.sky, 4.8); line(c, [[24, -4], [28, -54]], 9, INK); line(c, [[24, -4], [28, -54]], 5.4, C.coral); }); },
  castle(c, t) { at(c, t.x, t.y, 1, () => { if (t.done) { V(c, scallop(0, -10, 74, 20, 10), SAND, 4.8); poly(c, [[-20, -20], [-20, -50], [4, -42]], C.coral, 3.6); return; } for (const m of [-1, 1]) { rr(c, m * 44 - 18, -74, 36, 74, 4, SAND, 4.8); for (const d of [-13, 0, 13]) rr(c, m * 44 + d - 5, -84, 10, 13, 2, SAND, 4); } rr(c, -34, -56, 68, 56, 4, SAND, 4.8); rr(c, -12, -30, 24, 30, [12, 12, 0, 0], SANDD, 4); shell(c, 0, -36, .4, C.pink); line(c, [[0, -56], [0, -96]], 4); poly(c, [[0, -96], [24, -88], [0, -78]], C.coral, 3.8); }); },
  horn(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -8, -22, 40, 10, 5, C.gold, 4.4); V(c, SVG('M-6 -28L-6 -6Q-20 -4 -32 6L-32 -40Q-20 -30 -6 -28Z', 14), C.gold, 4.6); V(c, E(36, -17, 11, 11), C.coral, 4.4); rr(c, -4, -12, 26, 12, 3, C.terra, 4); if (t.done) for (const d of [-14, 0, 14]) line(c, [[-42, -17 + d], [-60, -17 + d * 1.6]], 3.6); }); },
};
const T = (id, type, x, y, verb, o = {}) => ({ id, type, x, y, art: 'own', draw: PROPS[id], verb, noise: 0, word: '!', sound: 'swat', ...o });

/* ---------- beach furniture ---------- */
Object.assign(F_, {
  driftbox(c, p) { for (let y = p.y, i = 0; y < G - 8; y += 62, i++) { const h = Math.min(62, G - y), x = p.x + (i % 2 ? -5 : 0), w = p.w + (i % 2 ? 10 : 0); rr(c, x, y, w, h, 5, DRIFT, 5); for (let q = y + 18; q < y + h - 8; q += 18) line(c, [[x + 4, q], [x + w - 4, q]], 2.8, C.terraD); rr(c, x + 8, y + 2, 10, h - 4, 2, C.terra, 3.4); rr(c, x + w - 18, y + 2, 10, h - 4, 2, C.terra, 3.4); if (i === 0 && h > 40) star(c, x + w / 2, y + h / 2, 12, C.butter, 3.6); } },
  lounger(c, p) { const { x, y, w } = p; for (const d of [24, w - 40]) rr(c, x + d, y + 12, 12, G - y - 12, 4, DRIFT, 4.4); line(c, [[x + 18, y + 6], [x - 14, y - 54]], 15, INK); line(c, [[x + 18, y + 6], [x - 14, y - 54]], 10, C.teal); V(c, R(x, y, w, 20, 9), C.teal, 5, { pat: within(x, y, w, 20, c => { for (let k = x + 16; k < x + w; k += 32) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(k, y, 14, 20); } }) }); },
  tiki(c, p) { const { x, y, w } = p; rr(c, x + 6, y + 12, w - 12, G - y - 12, 5, '#e9c48a', 5); for (let k = x + 20; k < x + w - 8; k += 17) line(c, [[k, y + 26], [k, G - 6]], 3, SANDD); rr(c, x - 5, y, w + 10, 16, 7, C.terra, 5); for (let k = x + 4, i = 0; k < x + w - 6; k += 20, i++) V(c, SVG(`M${k} ${y + 15}L${k + 20} ${y + 15}L${k + 10} ${y + 36}Z`, 8), i % 2 ? C.mint : C.leaf, 3.4); },
  ball(c, p) { const cx = p.x + p.w / 2, r = (G - p.y) / 2 + 2, cy = G - r; const q = E(cx, cy, p.w / 2, r); V(c, q, C.white, 5); c.save(); c.clip(q); [C.coral, C.butter, C.blue].forEach((f, i) => { c.beginPath(); c.moveTo(cx, cy - r * .5); const a = i * 2.1 + .3; c.arc(cx, cy, p.w, a, a + 1.05); c.closePath(); c.fillStyle = f; c.fill(); }); c.restore(); V(c, q, null, 5); ell(c, cx, cy - r * .5, 8, 6, '#fff', 3.6); },
  hammock(c, p) { const { x, y, w } = p; for (const d of [-30, w + 18]) { rr(c, x + d, y - 90, 14, G - y + 90, 5, DRIFT, 5); } line(c, [[x - 22, y - 76], [x + 6, y]], 4); line(c, [[x + w + 24, y - 76], [x + w - 6, y]], 4); V(c, SVG(`M${x} ${y - 6}Q${x + w / 2} ${y + 10} ${x + w} ${y - 6}Q${x + w * .85} ${y + 42} ${x + w / 2} ${y + 42}Q${x + w * .15} ${y + 42} ${x} ${y - 6}Z`, 40), C.butter, 5, { pat: c => { for (let k = x + 14; k < x + w; k += 34) { c.fillStyle = k % 68 < 34 ? C.coral : C.teal; c.fillRect(k, y - 10, 13, 60); } } }); },
  net(c, p) { const { x, y, w } = p; for (const d of [16, w - 20]) line(c, [[x + d, y], [x + d, CEIL_Y + 4]], 5, SANDD); rr(c, x, y, w, 15, 7, DRIFT, 5); for (let k = 10; k < w - 14; k += 20) { line(c, [[x + k, y + 15], [x + k + 10, y + 30]], 2.6, SANDD); line(c, [[x + k + 20, y + 15], [x + k + 10, y + 30]], 2.6, SANDD); } },
  stand(c, p) { const { x, y, w } = p; rr(c, x + 5, y + 8, w - 10, G - y - 8, 6, C.sky, 5); for (const d of [.27, .73]) rr(c, x + w * d - w * .19, y + 24, w * .38, G - y - 38, 5, '#d6edf6', 4); rr(c, x - 3, y, w + 6, 14, 6, C.white, 5); shell(c, x + w * .27, G - 16, .55, C.pink); star(c, x + w * .73, G - 28, 9, C.butter, 3.4); },
  cooler(c, p) { const { x, y, w } = p; rr(c, x + 3, y + 12, w - 6, G - y - 12, 8, C.blue, 5); rr(c, x + 3, y + 30, w - 6, 10, 0, '#fff', 3.6); rr(c, x, y, w, 18, 7, C.white, 5); },
});

export const palm = (c, x, h = 210) => { V(c, SVG(`M${x - 9} ${G}Q${x + 14} ${G - h * .5} ${x + 2} ${G - h}L${x + 14} ${G - h}Q${x + 30} ${G - h * .5} ${x + 13} ${G}Z`, 16), DRIFT, 4.8); for (const a of [-2.7, -2.1, -1.2, -.5, .1, 3.3]) { c.save(); c.translate(x + 8, G - h); c.rotate(a); V(c, SVG('M0 -4Q44 -26 84 6Q42 0 0 8Z', 16), a < -1.5 ? C.leafD : C.leaf, 4.2); c.restore(); } for (const m of [0, 14]) ell(c, x + 2 + m, G - h + 8, 7, 7, '#a9705a', 3.6); };
export const ring = (c, x, y) => { V(c, E(x, y, 34, 34), C.white, 5); for (const a of [0, 1.57, 3.14, 4.71]) { c.beginPath(); c.arc(x, y, 25, a + .45, a + 1.1); c.lineWidth = 15; c.strokeStyle = C.coral; c.stroke(); } ell(c, x, y, 34, 34, null, 5); ell(c, x, y, 16, 16, '#e6f2f6', 4.4); };
const sandpile = (c, xs) => { for (const x of xs) { V(c, SVG(`M${x - 34} ${G + 2}Q${x - 8} ${G - 20} ${x + 34} ${G + 2}Z`, 10), SAND, 4); } };
export const starfish = (c, x, y, col = C.coral) => { star(c, x, y, 17, col, 4.4); for (const m of [-4, 4]) ell(c, x + m, y - 1, 1.6, 2, INK, 0); };
const paddle = (c, x, y) => { for (const m of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(m * .7); line(c, [[0, -56], [0, 40]], 8, INK); line(c, [[0, -56], [0, 40]], 4.6, DRIFT); V(c, R(-11, 28, 22, 40, 10), C.teal, 4.4); c.restore(); } };
export const lights = (c, x1, x2, y) => { c.beginPath(); c.moveTo(x1, y); c.quadraticCurveTo((x1 + x2) / 2, y + 40, x2, y); A.st(c, 3); const n = Math.round((x2 - x1) / 52); for (let i = 1; i < n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, yy = y + 80 * t * (1 - t); A.glow(c, x, yy + 12, 34, 'rgba(255,232,150,.5)'); V(c, E(x, yy + 12, 9, 11), [C.butter, C.pink, C.mint][i % 3], 3.6); } };
const sea = ['#cfeaf2', '#a8d8e8', '#fdf1d0', '#e9c48a'], aqua = ['#bfe4e0', '#ffffff', '#6fb9c9', '#4d9db3'], coral = ['#fbd6cc', '#f4b9ab', '#fdf1d0', '#efc79b'], drift = ['#fdf1d0', '#f3d6a2', '#a9d8dc', '#7fbcc6'], dusk = ['#dcd2ef', '#ffffff', '#f6b7b0', '#e59689'];

/* ---------- the three-picture rule card ---------- */
export function drawWaveCard(c) {
  c.fillStyle = '#cdbfe0'; c.fillRect(0, 0, 960, 430); A.sparkles(c, 960, 430, 18);
  rr(c, 24, 18, 912, 394, 30, '#fffaf0', 5);
  txt(c, 'Here comes the big wave!', 480, 58, 32, INK, 'center', 700);
  const now = performance.now() / 1000;
  [['Hop up high: stay dry!', '#e3f6ee'], ['On the floor: SPLOOSH!', '#ffe4ea'], ['Wet eyes? Sneak by!', '#e3f6ee']].forEach(([t, f], i) => {
    const x = 50 + i * 294, cx = x + 140;
    rr(c, x, 92, 280, 256, 20, f, 4.5); rr(c, x, 300, 280, 48, [0, 0, 20, 20], C.wood, 4.5);
    c.save(); c.beginPath(); c.rect(x + 3, 95, 274, 250); c.clip();
    if (i < 2) { c.save(); c.translate(x + (i ? 92 : 78), 316 - 484 * .8); c.scale(.8, .8); drawWave(c, { on: true, x: 0, dir: 1 }, -200, 300, now); c.restore(); }
    if (i === 0) { rr(c, x + 156, 244, 100, 58, 5, DRIFT, 4.6); line(c, [[x + 158, 264], [x + 254, 264]], 3, C.terraD); line(c, [[x + 158, 282], [x + 254, 282]], 3, C.terraD); A.catSide(c, x + 206, 244, .66, A.CATS.leader, -1, 'stand'); }
    if (i === 1) A.catSide(c, x + 204, 236 + Math.sin(now * 6) * 5, .7, A.CATS.leader, -1, 'jump');
    if (i === 2) { A.chibi(c, x + 196, 304, .66, -1, 'shout', SURFER); txt(c, 'my eyes!', x + 196, 150, 20, INK, 'center', 700); for (const [a, b] of [[-46, -96], [48, -90], [-54, -50], [56, -44]]) ell(c, x + 196 + a * .8, 304 + b * .8, 4, 6, SEA, 2.6); A.catSide(c, x + 74, 304, .62, A.CATS.leader, 1, 'crouch'); }
    c.restore(); txt(c, t, cx, 380, 20, INK, 'center', 700);
  });
}

export function makeBeachFloors() {
  return [
    {
      name: 'Floor 1: The Surf Shack', W: 2300, wave: 1,
      entry: { x: 90, dir: 1 }, exit: { x0: 2140, x1: 2290, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs' },
      jobLabel: 'Topple the surfboards',
      rooms: [{ x0: 0, x1: 1150, style: sea, pat: 'stripes' }, { x0: 1150, x1: 2300, style: coral, pat: 'hearts' }],
      platforms: [P('driftbox', 290, 120, 386), P('net', 440, 150, 270), P('cooler', 760, 120, 392), P('lounger', 1010, 230, 390), P('driftbox', 1500, 110, 386), P('shelf', 1640, 140, 276, { stuff: 0 }), P('cooler', 2010, 100, 392)],
      hides: [], boxes: [{ x: 640, kind: 'box' }, { x: 1370, kind: 'basket' }],
      squeaks: [], glows: [[500, 160, 260], [1500, 160, 280]],
      treats: fishes([[350, 340], [480, 224], [550, 224], [640, 336], [820, 346], [1090, 344], [1170, 344], [1370, 336], [1555, 340], [1680, 230], [1740, 230], [2060, 346]]),
      things: [T('shades', 'bonus', 520, 270, 'swipe the sunglasses', { word: 'so cool!', sound: 'yoink', noise: 60 }), T('boards', 'job', 1880, G, 'topple the surfboards', { noise: 600, word: 'CLACK CLACK CLACK!', sound: 'crash' })],
      guards: [{ type: 'surfer', x: 1200, dir: 1, a: 1080, b: 1420 }],
      decorate(c) { palm(c, 200); windowAt(c, 640, 110, 120, 110); ring(c, 900, 150); lights(c, 960, 1130, 70); paddle(c, 1290, 170); windowAt(c, 1420, 104, 120, 110); lights(c, 1180, 1400, 62); portrait(c, 2030, 120, 80, 90, 'leader'); sandpile(c, [240, 700, 950, 1790, 2100]); starfish(c, 1000, 200); starfish(c, 1840, 150, C.butter); },
    },
    {
      name: 'Floor 2: The Seashell Bathroom', W: 2300, wave: 1,
      entry: { x: 2190, dir: -1 }, exit: { x0: 30, x1: 150, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Make a bubble party',
      rooms: [{ x0: 0, x1: 1150, style: aqua, pat: 'dots' }, { x0: 1150, x1: 2300, style: coral, pat: 'dots' }],
      platforms: [P('stand', 1900, 120, 382), P('shelf', 1740, 130, 270, { stuff: 0 }), { x: 1330, w: 220, y: 380, kind: 'tub' }, P('shelf', 1160, 120, 290, { stuff: 0 }), P('stand', 800, 130, 386), P('driftbox', 330, 110, 386), P('shelf', 440, 110, 268, { stuff: 0 }), P('shelf', 230, 120, 188, { stuff: 0 }), { x: 30, w: 120, y: 140, kind: 'ledge' }],
      hides: [], boxes: [{ x: 2060, kind: 'basket' }, { x: 1650, kind: 'basket' }, { x: 1040, kind: 'basket' }, { x: 560, kind: 'box' }],
      squeaks: [], glows: [[1800, 160, 280], [600, 160, 260]],
      treats: fishes([[2060, 336], [1960, 336], [1805, 224], [1650, 336], [1400, 334], [1490, 334], [1220, 244], [1040, 336], [865, 340], [560, 336], [385, 340], [495, 222], [290, 142], [90, 94]]),
      things: [T('duck', 'bonus', 1805, 270, 'borrow Captain Ducky', { word: 'squeaky!', sound: 'yoink', noise: 100 }), T('shampoo', 'job', 1220, 290, 'squirt ALL the shampoo', { noise: 420, word: 'blub blub blub!', sound: 'fwip' })],
      guards: [{ type: 'crab', x: 1500, dir: -1, a: 1130, b: 1620 }, { type: 'surfer', x: 760, dir: -1, a: 600, b: 930 }],
      decorate(c) { windowAt(c, 2060, 110, 120, 110); D.mirror(c, 1960, 120); windowAt(c, 1560, 104, 120, 110); starfish(c, 1420, 160); starfish(c, 1480, 210, C.butter); D.hook(c, 1060, 150); ring(c, 710, 150); windowAt(c, 790, 110, 130, 110); portrait(c, 560, 104, 80, 90, 'follower'); rug(c, 1440, 170, [C.blue, C.sky]); sandpile(c, [2130, 1250, 700, 250]); D.slippers(c, 960, G); },
    },
    {
      name: 'Floor 3: The Smoothie Kitchen', W: 2400, wave: 1,
      entry: { x: 120, dir: 1, drop: true }, exit: { x0: 2250, x1: 2390, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: 'Tip over the ice cream',
      rooms: [{ x0: 0, x1: 1180, style: drift, pat: 'stripes' }, { x0: 1180, x1: 2400, style: coral, pat: 'hearts' }],
      platforms: [P('tiki', 370, 250, 372), P('shelf', 680, 120, 270, { stuff: 0 }), P('net', 850, 160, 180), P('stand', 1130, 120, 386), P('tiki', 1480, 210, 376), P('ball', 1830, 104, 384, { bounce: true }), P('shelf', 1970, 130, 240)],
      hides: [], boxes: [{ x: 240, kind: 'box' }, { x: 1360, kind: 'basket' }, { x: 2120, kind: 'box' }],
      squeaks: [], glows: [[500, 170, 260], [1600, 170, 280]],
      treats: fishes([[240, 336], [430, 326], [560, 326], [740, 224], [890, 134], [970, 134], [1190, 340], [1360, 336], [1540, 330], [1630, 330], [1882, 230], [2035, 194], [2120, 336]]),
      things: [T('coconut', 'bonus', 500, 372, 'bowl with the coconuts', { word: 'bonk bonk!', sound: 'swat', noise: 260 }), T('icecream', 'job', 960, 180, 'tip the ice cream', { fall: 1, noise: 600, word: 'SPLAT!', sound: 'crash', col: '#f6a9ba' })],
      guards: [{ type: 'surfer', x: 1500, dir: 1, a: 1330, b: 1600 }, { type: 'crab', x: 1950, dir: 1, a: 1790, b: 2100 }],
      decorate(c) { windowAt(c, 430, 104, 130, 116); lights(c, 60, 400, 66); D.hook(c, 210, 170); windowAt(c, 1230, 104, 120, 110); A.clock(c, 1430, 150); portrait(c, 1530, 116, 80, 90, 'midnight'); D.pennants(c, 1660, 1940, 74); palm(c, 2200, 200); sandpile(c, [760, 1060, 1740]); starfish(c, 1110, 180); D.jar(c, 2070, 240, C.coral); },
    },
    {
      name: 'Floor 4: The Hammock Room', W: 2400, halfway: true, wave: 1,
      entry: { x: 2300, dir: -1 }, exit: { x0: 20, x1: 170, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs', gateRight: true },
      jobLabel: 'Spill the shell collection',
      rooms: [{ x0: 0, x1: 1200, style: dusk, pat: 'stars' }, { x0: 1200, x1: 2400, style: drift, pat: 'dots' }],
      platforms: [P('hammock', 1700, 230, 384, { bounce: true }), P('net', 1480, 150, 196), P('stand', 1330, 110, 330), P('driftbox', 1000, 110, 386), P('stand', 640, 120, 386), P('shelf', 480, 130, 270, { stuff: 0 })],
      hides: [], boxes: [{ x: 2110, kind: 'basket' }, { x: 1230, kind: 'box' }, { x: 340, kind: 'basket' }],
      squeaks: [], glows: [[1900, 180, 260], [650, 180, 280]],
      treats: fishes([[2110, 336], [1815, 300], [1720, 210], [1600, 150], [1520, 150], [1385, 284], [1230, 336], [1055, 340], [700, 340], [545, 224], [340, 336]]),
      things: [T('pillow', 'bonus', 1560, 196, 'fluff the sandy pillow', { word: 'POOF!', sound: 'fwip' }), T('shells', 'job', 545, 270, 'push the shells off', { fall: 1, noise: 600, word: 'CLATTER!', sound: 'crash', col: '#fbd0d8' })],
      guards: [{ type: 'surfer', x: 900, dir: 1, a: 760, b: 1090 }],
      decorate(c) { rr(c, 2190, G - 64, 100, 64, 6, '#e8b27a', 5); rr(c, 2212, G - 40, 56, 40, [28, 28, 0, 0], '#5c5470', 4); txt(c, 'CAVE 2', 2240, G - 52, 13, INK, 'center', 700); windowAt(c, 1940, 104, 130, 116); lights(c, 1250, 1460, 66); paddle(c, 1385, 180); palm(c, 1620, 190); windowAt(c, 980, 104, 130, 116); ring(c, 860, 160); portrait(c, 690, 116, 90, 100, 'stuck'); D.pennants(c, 220, 460, 74); sandpile(c, [1160, 900, 240]); starfish(c, 420, 190); },
    },
    {
      name: 'Floor 5: The Aquarium', W: 2400, wave: 1,
      entry: { x: 90, dir: 1 }, exit: { x0: 2250, x1: 2370, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Make faces at the fish',
      rooms: [{ x0: 0, x1: 1200, style: aqua, pat: 'dots' }, { x0: 1200, x1: 2400, style: sea, pat: 'stripes' }],
      platforms: [P('stand', 260, 110, 386), P('net', 420, 140, 266), P('cooler', 860, 110, 392), P('stand', 1220, 200, 386), P('ball', 1700, 104, 384, { bounce: true }), P('shelf', 1840, 120, 268, { stuff: 0 }), P('shelf', 2030, 120, 200, { stuff: 0 }), { x: 2250, w: 120, y: 140, kind: 'ledge' }],
      hides: [], boxes: [{ x: 680, kind: 'box' }, { x: 1080, kind: 'basket' }],
      squeaks: [], glows: [[450, 160, 260], [1320, 200, 300], [1950, 170, 260]],
      treats: fishes([[315, 340], [460, 220], [520, 220], [680, 336], [915, 346], [1080, 336], [1250, 340], [1560, 330], [1752, 240], [1900, 222], [2090, 154], [2310, 94]]),
      things: [T('snorkel', 'bonus', 490, 266, 'chew the snorkel', { word: 'nom!', sound: 'lick' }), T('fishtank', 'job', 1340, 386, 'make faces at the fish', { noise: 260, word: 'bloop?!', sound: 'lick' })],
      guards: [{ type: 'crab', x: 800, dir: 1, a: 560, b: 980 }, { type: 'surfer', x: 1340, dir: 1, a: 1190, b: 1480 }, { type: 'surfer', x: 2000, dir: -1, a: 1850, b: 2080 }],
      decorate(c) { windowAt(c, 120, 110, 110, 106); ring(c, 640, 150); for (const [x, f] of [[760, '#f08a4c'], [980, C.pink]]) { rr(c, x, 120, 130, 100, 50, '#a8dbe8', 5); A.fish(c, x + 50, 164, 1.3, f); A.fish(c, x + 92, 188, .8, C.butter); leaf(c, x + 26, 214, 30, 0, C.leafD, 3); } windowAt(c, 1440, 104, 120, 110); portrait(c, 1620, 116, 80, 90, 'leader'); lights(c, 1700, 2000, 62); sandpile(c, [200, 600, 1160, 1480, 1980]); starfish(c, 1260, 170); palm(c, 2170, 190); },
    },
    {
      name: 'Floor 6: The Lookout', W: 2400, wave: 1,
      entry: { x: 2300, dir: -1, drop: true }, exit: { x0: 20, x1: 160, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb to the roof' },
      jobLabel: 'Honk the boat horn',
      rooms: [{ x0: 0, x1: 1150, style: sea, pat: 'stripes' }, { x0: 1150, x1: 2400, style: dusk, pat: 'stars' }],
      platforms: [P('driftbox', 2060, 110, 386), P('net', 1880, 150, 266), P('lounger', 1500, 230, 390), P('driftbox', 1130, 110, 386), P('net', 960, 140, 266), P('cooler', 720, 100, 392), P('tiki', 330, 190, 376)],
      hides: [], boxes: [{ x: 1810, kind: 'basket' }, { x: 1360, kind: 'box' }, { x: 580, kind: 'box' }],
      squeaks: [], cukes: [{ x: 1290 }], glows: [[1500, 170, 300], [420, 200, 260]],
      treats: fishes([[2115, 340], [1920, 220], [1990, 220], [1810, 336], [1580, 344], [1660, 344], [1360, 336], [1185, 340], [1030, 220], [870, 330], [755, 346], [580, 336], [380, 330]]),
      things: [T('castle', 'bonus', 1030, 266, 'squish the sandcastle', { word: 'FLOMP!', sound: 'fwip', noise: 100 }), T('horn', 'job', 440, 376, 'honk the boat horn', { noise: 1300, word: 'BWOOOOMP!', sound: 'honk' })],
      guards: [{ type: 'surfer', x: 1600, dir: -1, a: 1400, b: 1760 }, { type: 'crab', x: 1200, dir: -1, a: 960, b: 1420 }, { type: 'surfer', x: 700, dir: 1, a: 540, b: 860 }],
      decorate(c) { windowAt(c, 2150, 104, 120, 110); windowAt(c, 1640, 104, 130, 116); paddle(c, 1480, 170); lights(c, 1180, 1440, 62); ring(c, 1250, 170); windowAt(c, 700, 104, 130, 116); portrait(c, 560, 120, 80, 90, 'midnight'); D.pennants(c, 200, 480, 74); sandpile(c, [2220, 1440, 920, 640, 240]); starfish(c, 880, 180, C.butter); palm(c, 230, 200); },
    },
  ];
}
