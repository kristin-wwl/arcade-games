// farm.js: the farmhouse. New twist: sheep.
// Hop on a woolly back and ride: the farmer only sees cats down on the floor. Meow to hurry the sheep along.
import * as A from './art.js';
import { FLOOR_Y, CEIL_Y, windowAt, decor as D } from './levels.js';
import { P, F_, at, portrait, rug, ROSE } from './grandma.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, heart, star, txt, flower, dots, plaid, within, scallop, leaf } = A;
const G = FLOOR_Y, HAY = '#f6cf73', HAYD = '#d99b3f', RED = '#dd5f68', REDD = '#b9434f';
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

export const FARM_MESS = {
  milk: 'There goes the milk. ALL of the milk!', horseshoe: 'My lucky horseshoe! That is bad luck!',
  eggs: 'Who has been bowling with the eggs?!', feather: 'Why is that hen missing a tail feather?',
  jam: 'Jam paw prints! On the CEILING!', muffin: 'Every muffin has one bite in it!',
  quilt: 'That quilt took me nine winters!', boot: 'There is a cat hair in my good boot!',
  cheese: 'My prize cheese has whisker marks!', honey: 'Why is the honey dipper stuck to the wall?',
  dinner: 'Who rang the dinner bell at midnight?!', scarecrow: 'The scarecrow has no pants!',
};

/* ---------- animals (drawn live) ---------- */
function sheepBody(c, x, y, dir, ph, s = 1, squash = 0, happy = false) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  ell(c, 0, 1, 46, 7, 'rgba(110,60,90,.22)', 0);
  [[-24, 0], [-10, Math.PI], [12, Math.PI], [26, 0]].forEach(([d, o]) => { const k = Math.sin(ph + o) * 5; V(c, R(d - 5 + k, -22, 11, 22, 5), '#7a5566', 4.4); });
  c.save(); c.translate(0, -44); c.scale(1 + squash * .1, 1 - squash * .16);
  V(c, scallop(0, 0, 45, 25, 11), '#fffaf0', 5, { d: 8 });
  for (const [a, b] of [[-22, -4], [-4, 6], [10, -8], [-12, -14]]) { c.beginPath(); c.arc(a, b, 6, .3, 2.8); A.st(c, 2.4); }
  c.restore(); V(c, E(-50, -46, 9, 8), '#fffaf0', 4.4);
  V(c, E(33, -62, 8, 5, .5), '#9a7083', 4); V(c, SVG('M36 -72C52 -78 66 -66 64 -50C62 -38 44 -36 37 -46C32 -54 30 -68 36 -72Z', 24), '#9a7083', 4.8);
  V(c, scallop(43, -73, 14, 8, 6), '#fffaf0', 4.2);
  if (happy) { c.beginPath(); c.arc(54, -58, 4, Math.PI, 0); A.st(c, 3.4); } else { ell(c, 54, -58, 3.8, 4.8, '#35161c', 0); ell(c, 55.4, -59.6, 1.5, 1.5, '#fff', 0); }
  ell(c, 48, -49, 5, 3.6, '#f59a9c', 0); c.beginPath(); c.arc(59, -48, 3.4, .2, 2.4); A.st(c, 2.6);
  c.restore();
}
export function drawSheep(c, w, now) {
  sheepBody(c, w.at, G, w.go, w.ph, 1, w.sq > 0 ? Math.sin(w.sq / .3 * Math.PI) : 0, w.fast > 0);
  if (w.fast > 0) for (const k of [0, 1, 2]) line(c, [[w.at - w.go * (64 + k * 5), G - 20 - k * 16], [w.at - w.go * (84 + k * 9), G - 20 - k * 16]], 3.4, '#fffaf0');
}
export function drawGoose(c, g, now) {
  const up = g.warn > 0 || g.honk > 0, sh = g.honk > 0 ? Math.sin(now * 50) * 2 : 0;
  c.save(); c.translate(g.x + sh, G); c.scale(g.dir * .92, .92);
  ell(c, 0, 1, 36, 6, 'rgba(110,60,90,.22)', 0);
  for (const d of [-6, 10]) { line(c, [[d, -18], [d, -3]], 5, '#ef9a3e'); V(c, E(d + 4, -2, 8, 3.5), '#f7ac50', 3.4); }
  V(c, SVG('M-44 -44C-34 -40 -30 -56 -6 -56C22 -56 34 -44 30 -28C26 -12 -14 -10 -28 -22C-36 -28 -40 -36 -44 -44Z', 40), '#fffdf8', 5);
  V(c, SVG('M-24 -36C-14 -48 10 -46 12 -34C6 -22 -14 -24 -24 -36Z', 16), '#f1e6ee', 4);
  const ny = up ? -104 : -92;
  V(c, SVG(`M12 -44C24 -58 12 -72 18 ${ny}L34 ${ny}C32 -72 40 -52 28 -36Z`, 16), '#fffdf8', 4.8); ell(c, 24, -46, 10, 7, '#fffdf8', 0);
  V(c, E(28, ny - 2, 15, 13), '#fffdf8', 4.8);
  if (up) { V(c, SVG(`M40 ${ny - 8}L62 ${ny - 12}L42 ${ny - 1}Z`, 6), '#f7ac50', 3.8); V(c, SVG(`M40 ${ny + 2}L58 ${ny + 9}L38 ${ny + 7}Z`, 6), '#f7ac50', 3.8); } else V(c, SVG(`M41 ${ny - 7}Q60 ${ny - 2} 58 ${ny + 2}Q48 ${ny + 5} 40 ${ny + 4}Z`, 8), '#f7ac50', 3.8);
  ell(c, 32, ny - 5, 3, 3.8, '#35161c', 0); ell(c, 33, ny - 6.4, 1.2, 1.2, '#fff', 0); ell(c, 28, ny + 4, 4, 2.8, '#f59a9c', 0);
  V(c, SVG('M22 -66L8 -74L10 -56Z', 6), C.sky, 3.6); V(c, SVG('M24 -66L38 -74L37 -56Z', 6), C.sky, 3.6); ell(c, 23, -65, 4, 4, C.sky, 3);
  c.restore();
  if (g.warn > 0) A.meterBubble(c, g.x + 10, G - 140, Math.min(.9, g.warn * 3), false);
}

/* ---------- mischief ---------- */
export function bell(c, x, y, s = 1) { at(c, x, y, s, () => { ell(c, 0, -5, 6, 6, C.gold, 3.6); V(c, SVG('M-24 -10C-16 -18 -18 -46 0 -48C18 -46 16 -18 24 -10Q0 -2 -24 -10Z', 30), C.gold, 4.8); ell(c, 0, -51, 6, 5, C.gold, 3.6); heart(c, 0, -26, 6, C.coral, 2.5); }); }
const pail = c => { V(c, SVG('M-24 -40L24 -40L18 0L-18 0Z', 30), '#d5dcec', 4.8); V(c, E(0, -40, 24, 7), C.white, 4.4); c.beginPath(); c.arc(0, -42, 23, Math.PI, 0); A.st(c, 3.4); heart(c, 0, -18, 6, C.sky, 2.5); };
const jamJar = c => { V(c, R(-18, -38, 36, 38, 9), '#cf4a6a', 4.8); V(c, SVG('M-24 -42Q0 -56 24 -42L20 -32Q0 -38 -20 -32Z', 10), C.cream, 4.2, { pat: within(-26, -56, 52, 26, plaid('rgba(236,113,128,.55)', 9, 3)) }); V(c, R(-10, -26, 20, 14, 3), C.cream, 3); heart(c, 0, -18, 4, C.coral, 0); };
const wheel = (c, bit) => { V(c, E(0, -30, 44, 31), C.butter, 5); V(c, E(0, -30, 34, 23), '#fce9a6', 3.6); for (const [a, b, r] of [[-14, -36, 6], [12, -40, 4.5], [8, -20, 7], [-10, -18, 4]]) ell(c, a, b, r, r * .8, '#ecb947', 2.6); if (bit) { V(c, E(40, -40, 13, 13), '#f9d9b4', 0); for (const [a, b] of [[30, -48], [27, -38], [32, -29]]) { c.beginPath(); c.arc(a, b, 6, -1, 1.6); A.st(c, 3); } } };
export const FARM_FALL = { milk: pail, jam: jamJar };
const PROPS = {
  milk(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => pail(c)); else { V(c, E(t.x + 20, G + 3, 74, 8), '#fffdf8', 4); } },
  horseshoe(c, t) { if (t.done) return; at(c, t.x, t.y - 30, 1, () => { c.beginPath(); c.arc(0, 0, 15, 2.2, 7.2); c.lineWidth = 15; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#aab4cf'; c.stroke(); }); },
  eggs(c, t) { at(c, t.x, t.y, 1, () => { if (!t.done) for (const [a, b, f] of [[-15, -12, '#fff4e2'], [13, -12, '#f6d2b8'], [0, -20, '#d8ecf6']]) V(c, E(a, b, 10, 13), f, 4); V(c, SVG('M-34 -14Q0 -2 34 -14Q30 2 18 2L-18 2Q-30 2 -34 -14Z', 14), HAY, 4.4); }); if (t.done) for (const [a, f] of [[-70, '#fff4e2'], [-20, '#f6d2b8'], [60, '#d8ecf6']]) { V(c, E(t.x + a, G - 9, 13, 10), f, 4); ell(c, t.x + a + 20, G - 2, 12, 3, C.butter, 2.4); } },
  feather(c, t) { if (!t.done) { at(c, t.x, t.y, 1, () => leaf(c, 0, 0, 40, .5, C.coral)); } },
  jam(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => jamJar(c)); else for (const [a, b] of [[-40, 60], [-10, 80], [24, 66]]) { ell(c, t.x + a, t.y - b, 6, 5, '#cf4a6a', 0); for (const q of [-6, 0, 6]) ell(c, t.x + a + q, t.y - b - 8, 2.4, 2.8, '#cf4a6a', 0); } },
  muffin(c, t) { at(c, t.x, t.y, 1, () => { for (const d of [-20, 4, 28]) { V(c, SVG(`M${d - 11} -14L${d + 11} -14L${d + 8} 0L${d - 8} 0Z`, 10), C.pink, 3.6); V(c, scallop(d, -18, 13, 8, 6), '#d99a5e', 3.8); if (t.done) ell(c, d + 9, -23, 6, 6, '#fbe3a4', 0); else ell(c, d, -28, 3.6, 3.6, C.coral, 2.6); } }); },
  quilt(c, t) { at(c, t.x, t.y, 1, () => { for (const d of [-44, 38]) rr(c, d, -92, 8, 92, 4, C.terra, 4.4); rr(c, -52, -98, 104, 9, 4, C.terra, 4.4); const n = t.done ? 1 : 3; for (let r = 0; r < n; r++) for (let k = 0; k < 4; k++) V(c, R(-40 + k * 20, -92 + r * 22, 20, 22, 2), [C.pink, C.butter, C.mint, C.sky, C.lilac][(k + r * 2) % 5], 3, { pat: within(-40 + k * 20, -92 + r * 22, 20, 22, (k + r) % 2 ? dots('rgba(255,255,255,.8)', 8, 1.5) : plaid('rgba(255,255,255,.5)', 10, 3)) }); if (t.done) { c.beginPath(); c.moveTo(-30, -70); c.bezierCurveTo(-60, -20, 30, -40, 10, -10); c.bezierCurveTo(0, 10, 60, 4, 96, 2); c.lineWidth = 7; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 3.4; c.strokeStyle = C.pink; c.stroke(); } }); },
  boot(c, t) { at(c, t.x, t.y, 1, () => { V(c, SVG('M-14 -46L10 -46L10 -18Q32 -18 32 -4L32 0L-14 0Z', 22), C.coral, 4.8); rr(c, -17, -50, 30, 10, 4, C.cream, 3.8); if (t.done) for (const m of [-6, 4]) poly(c, [[m - 5, -50], [m, -62], [m + 5, -50]], '#f2a05a', 3); }); },
  cheese(c, t) { at(c, t.x, t.y, 1, () => wheel(c, t.done)); },
  honey(c, t) { at(c, t.x, t.y, 1, () => { V(c, SVG('M-20 -34C-30 -20 -24 0 -14 0L14 0C24 0 30 -20 20 -34Z', 26), C.gold, 4.8); rr(c, -22, -42, 44, 11, 5, C.cream, 4); heart(c, 0, -17, 6, '#fff', 2.4); if (!t.done) line(c, [[4, -42], [16, -66]], 5, C.terraD); }); if (t.done) { line(c, [[t.x + 60, t.y - 70], [t.x + 84, t.y - 92]], 5, C.terraD); ell(c, t.x + 56, t.y - 66, 9, 8, C.gold, 3.6); } },
  dinner(c, t, now) { const sw = t.done ? Math.sin(now * 14) * .3 : 0; at(c, t.x, t.y, 1, () => { rr(c, -34, -104, 8, 104, 3, C.terra, 4.4); rr(c, -36, -106, 56, 9, 4, C.terra, 4.4); c.save(); c.translate(6, -98); c.rotate(sw); bell(c, 0, 54, .95); c.restore(); }); },
  scarecrow(c, t) { at(c, t.x, t.y, 1, () => { line(c, [[0, 0], [0, -84]], 7, C.terraD); line(c, [[-38, -78], [38, -78]], 7, C.terraD); V(c, SVG('M-34 -88L34 -88L34 -68L18 -66L20 -36L-20 -36L-18 -66L-34 -68Z', 26), C.coral, 4.6, { pat: within(-36, -90, 72, 56, plaid('rgba(255,255,255,.45)', 13, 4)) }); if (!t.done) V(c, SVG('M-20 -38L20 -38L22 -4L4 -4L0 -22L-4 -4L-22 -4Z', 18), C.blue, 4.6); ell(c, 0, -108, 21, 19, '#f7dba8', 4.8); for (const m of [-1, 1]) { ell(c, m * 7, -109, 2.6, 3.4, INK, 0); ell(c, m * 13, -102, 4, 3, '#f59a9c', 0); } c.beginPath(); c.arc(0, -104, 5, .3, 2.8); A.st(c, 2.8); V(c, E(0, -122, 32, 7), HAY, 4.4); V(c, SVG('M-16 -124C-16 -144 16 -144 16 -124Z', 14), HAY, 4.4); }); },
};
const T = (id, type, x, y, verb, o = {}) => ({ id, type, x, y, art: 'own', draw: PROPS[id], verb, noise: 0, word: '!', sound: 'swat', ...o });

/* ---------- farm furniture ---------- */
const bale = (c, x, y, w, h) => { V(c, R(x, y, w, h, 8), HAY, 5); for (let k = 12; k < w - 8; k += 15) line(c, [[x + k, y + 10 + (k * 7) % 14], [x + k + 7, y + 13 + (k * 7) % 14]], 2.6, HAYD); for (let k = 18; k < w - 8; k += 19) line(c, [[x + k, y + h - 12 - (k * 5) % 10], [x + k + 7, y + h - 14 - (k * 5) % 10]], 2.6, HAYD); for (const d of [.26, .74]) line(c, [[x + w * d, y + 2], [x + w * d, y + h - 2]], 4, C.coral); };
Object.assign(F_, {
  bales(c, p) { for (let y = p.y, i = 0; y < G - 8; y += 62, i++) bale(c, p.x + (i % 2 ? -5 : 0), y, p.w + (i % 2 ? 10 : 0), Math.min(62, G - y)); },
  loft(c, p) { const { x, y, w } = p; for (const d of [16, w - 24]) line(c, [[x + d + 4, y], [x + d + 4, CEIL_Y + 4]], 5, C.terraD); rr(c, x, y, w, 15, 5, C.wood, 5); for (let k = 26; k < w - 14; k += 40) line(c, [[x + k, y + 7], [x + k + 18, y + 7]], 2.4, C.terra); for (let k = 12; k < w - 10; k += 24) line(c, [[x + k, y + 15], [x + k - 4, y + 25]], 3, HAYD); },
  stool(c, p) { const { x, y, w } = p; for (const [a, b] of [[12, 4], [w - 12, w - 4]]) line(c, [[x + a, y + 8], [x + b, G - 2]], 9, INK), line(c, [[x + a, y + 8], [x + b, G - 4]], 5, C.terra); rr(c, x, y, w, 16, 8, C.wood, 5); },
  nest(c, p) { const { x, y, w } = p; rr(c, x, y, w, 50, 8, C.terra, 5); rr(c, x + 8, y + 12, w - 16, 32, 6, '#7d5a66', 3.6); V(c, SVG(`M${x + 12} ${y + 42}Q${x + w / 2} ${y + 14} ${x + w - 12} ${y + 42}Z`, 10), HAY, 3.8); if (p.hen !== 0) { const hx = x + w / 2; V(c, SVG(`M${hx - 22} ${y + 38}C${hx - 26} ${y + 12} ${hx + 2} ${y + 22} ${hx + 6} ${y + 14}C${hx + 22} ${y + 10} ${hx + 24} ${y + 38} ${hx} ${y + 40}Z`, 18), C.white, 4); ell(c, hx + 12, y + 20, 2, 2.6, INK, 0); poly(c, [[hx + 19, y + 20], [hx + 27, y + 23], [hx + 19, y + 26]], C.gold, 2.6); ell(c, hx + 9, y + 11, 4, 4, C.coral, 2.8); } },
  churn(c, p) { const { x, y, w } = p, h = G - y; V(c, SVG(`M${x + 8} ${y + 8}L${x + w - 8} ${y + 8}L${x + w} ${G}L${x} ${G}Z`, 40), C.wood, 5); for (const q of [.3, .75]) rr(c, x + 1, y + h * q, w - 2, 10, 3, '#aab4cf', 3.8); for (let k = 26; k < w - 10; k += 22) line(c, [[x + k, y + 14], [x + k, G - 4]], 2.4, C.terra); rr(c, x, y, w, 14, 6, C.terra, 5); },
  table(c, p) { const { x, y, w } = p; for (const d of [14, w - 28]) rr(c, x + d, y + 10, 14, G - y - 10, 5, C.terra, 4.8); V(c, SVG(`M${x} ${y}L${x + w} ${y}L${x + w - 6} ${y + 32}${Array.from({ length: 8 }, () => `q${-(w - 12) / 16} 12 ${-(w - 12) / 8} 0`).join('')}Z`, 26), C.white, 5, { pat: within(x, y, w, 46, plaid('rgba(236,113,128,.5)', 22, 9)) }); },
  hutch(c, p) { const { x, y, w } = p, h = G - y; rr(c, x, y, w, h, 9, p.col || C.teal, 5); for (let yy = y + 14; yy < G - 60; yy += 48) { rr(c, x + 10, yy, w - 20, 38, 5, '#5c4a5a', 3.6); for (let k = 0; k * 26 < w - 44; k++) ell(c, x + 26 + k * 26, yy + 22, 10, 12, [C.cream, C.pink, C.sky][k % 3], 3.4); } rr(c, x + 10, G - 44, w - 20, 34, 5, 'rgba(255,255,255,.3)', 3.6); rr(c, x - 5, y, w + 10, 12, 5, C.cream, 4.6); },
  barrel(c, p) { const { x, y, w } = p, h = G - y; V(c, SVG(`M${x + 6} ${y}L${x + w - 6} ${y}Q${x + w + 6} ${y + h / 2} ${x + w - 6} ${G}L${x + 6} ${G}Q${x - 6} ${y + h / 2} ${x + 6} ${y}Z`, 44), '#d99a5e', 5); for (const q of [.18, .72]) rr(c, x - 1, y + h * q, w + 2, 10, 3, '#aab4cf', 3.8); for (let k = 24; k < w - 8; k += 22) line(c, [[x + k, y + 5], [x + k, G - 5]], 2.4, C.terraD); if (p.apples) for (const [a, b] of [[24, 0], [46, -7], [68, 0]]) ell(c, x + a * w / 92, y + b, 12, 11, RED, 4); },
});
export const hayTufts = (c, xs) => { for (const x of xs) for (const [a, r] of [[-12, -.5], [-5, -.1], [3, .2], [10, .6]]) line(c, [[x + a * .4, G], [x + a + r * 6, G - 15]], 3.4, HAYD); };
const cans = (c, x) => { V(c, SVG(`M${x - 20} ${G}L${x - 20} ${G - 40}Q${x - 18} ${G - 52} ${x - 10} ${G - 56}L${x - 10} ${G - 66}L${x + 10} ${G - 66}L${x + 10} ${G - 56}Q${x + 18} ${G - 52} ${x + 20} ${G - 40}L${x + 20} ${G}Z`, 36), '#cfd8ea', 4.8); rr(c, x - 13, G - 72, 26, 9, 4, C.sky, 4); heart(c, x, G - 26, 6, C.pink, 2.6); };
const stall = (c, x, w, who) => { rr(c, x, 210, w, 206, [40, 40, 0, 0], '#7d5a66', 5); if (who === 'cow') { ell(c, x + w / 2, 300, 40, 34, C.white, 5); ell(c, x + w / 2 - 20, 288, 14, 12, '#9a7083', 0); ell(c, x + w / 2, 318, 27, 17, C.pink, 4.4); for (const m of [-1, 1]) { ell(c, x + w / 2 + m * 46, 288, 14, 8, C.white, 4.4); ell(c, x + w / 2 + m * 15, 296, 3.8, 4.8, '#35161c', 0); ell(c, x + w / 2 + m * 9, 316, 3, 4, '#c96f83', 0); } flower(c, x + w / 2 + 22, 268, 11, C.butter, C.coral, 3.4); } if (who === 'horse') { V(c, SVG(`M${x + w / 2 - 24} 262Q${x + w / 2} 244 ${x + w / 2 + 24} 262L${x + w / 2 + 20} 330Q${x + w / 2} 348 ${x + w / 2 - 20} 330Z`, 40), '#d99a5e', 5); for (const m of [-1, 1]) { poly(c, [[x + w / 2 + m * 22, 264], [x + w / 2 + m * 27, 238], [x + w / 2 + m * 8, 254]], '#d99a5e', 4.4); ell(c, x + w / 2 + m * 13, 288, 3.8, 5, '#35161c', 0); ell(c, x + w / 2 + m * 8, 326, 3, 3.6, C.terraD, 0); ell(c, x + w / 2 + m * 14, 304, 5, 3.6, '#f59a9c', 0); } V(c, SVG(`M${x + w / 2 - 10} 250Q${x + w / 2} 232 ${x + w / 2 + 10} 250L${x + w / 2 + 4} 284L${x + w / 2 - 6} 280Z`, 12), C.cream, 4); } rr(c, x - 6, 340, w + 12, 76, 5, RED, 5); line(c, [[x, 346], [x + w, 410]], 8, C.cream); line(c, [[x + w, 346], [x, 410]], 8, C.cream); rr(c, x - 6, 340, w + 12, 76, 5, null, 5); };
const beams = (c, W) => { for (let x = 70; x < W; x += 420) { line(c, [[x, 416], [x, CEIL_Y]], 17, INK); line(c, [[x, 416], [x, CEIL_Y]], 11, C.terraD); line(c, [[x, 120], [x + 58, CEIL_Y + 2]], 12, INK); line(c, [[x, 120], [x + 58, CEIL_Y + 2]], 7, C.terraD); line(c, [[x, 120], [x - 58, CEIL_Y + 2]], 12, INK); line(c, [[x, 120], [x - 58, CEIL_Y + 2]], 7, C.terraD); } };
export const lantern = (c, x, y) => { line(c, [[x, CEIL_Y], [x, y - 34]], 3); A.glow(c, x, y, 90, 'rgba(255,232,150,.5)'); rr(c, x - 15, y - 20, 30, 38, 8, '#ffe9a0', 4.4); rr(c, x - 18, y - 28, 36, 10, 4, C.coral, 4); rr(c, x - 18, y + 14, 36, 9, 4, C.coral, 4); heart(c, x, y, 6, C.gold, 0); };
const tools = (c, x) => { rr(c, x, 150, 150, 11, 5, C.terra, 4.4); line(c, [[x + 28, 156], [x + 28, 280]], 6, C.terraD); for (const d of [16, 28, 40]) line(c, [[x + d, 280], [x + d, 306]], 4.4); line(c, [[x + 16, 280], [x + 40, 280]], 4.4); line(c, [[x + 78, 156], [x + 78, 262]], 6, C.terraD); V(c, SVG(`M${x + 62} 258L${x + 94} 258L${x + 90} 296Q${x + 78} 308 ${x + 66} 296Z`, 20), '#aab4cf', 4.6); c.beginPath(); c.arc(x + 124, 186, 20, 0, 7); c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = HAY; c.stroke(); };
const barnWall = ['#f0b9a4', '#e39c88', '#dd7a78', '#c25f62'], strawWall = ['#fbe7b4', '#f0cd84', '#f2a98c', '#d98868'];

/* ---------- the three-picture rule card ---------- */
export function drawSheepCard(c) {
  c.fillStyle = '#cdbfe0'; c.fillRect(0, 0, 960, 430); A.sparkles(c, 960, 430, 18);
  rr(c, 24, 18, 912, 394, 30, '#fffaf0', 5);
  txt(c, 'Hop on a sheep and ride right by!', 480, 58, 32, INK, 'center', 700);
  const now = performance.now() / 1000;
  [['Riding high: nobody looks!', '#e3f6ee'], ['Meow to make it hurry!', '#e3f6ee'], ['Goose! Sneak behind her.', '#ffe4ea']].forEach(([t, f], i) => {
    const x = 50 + i * 294, cx = x + 140;
    rr(c, x, 92, 280, 256, 20, f, 4.5); rr(c, x, 300, 280, 48, [0, 0, 20, 20], C.wood, 4.5);
    if (i === 0) { A.chibi(c, x + 214, 304, .66, -1, 'smile', A.FARMER); sheepBody(c, x + 92, 304, 1, 0, .9); A.catSide(c, x + 92, 241, .62, A.CATS.leader, 1, 'stand'); }
    if (i === 1) { sheepBody(c, cx, 304, 1, now * 14, .95, 0, true); A.catSide(c, cx - 18, 238, .52, A.CATS.follower, 1, 'stand'); A.catSide(c, cx + 12, 238, .58, A.CATS.leader, 1, 'stand'); txt(c, 'mrrp! giddy-up!', cx, 150, 21, INK, 'center', 700); for (const k of [0, 1, 2]) line(c, [[cx - 66 - k * 5, 284 - k * 16], [cx - 92 - k * 8, 284 - k * 16]], 3.6, INK); }
    if (i === 2) { c.save(); c.translate(cx + 34, 304 - G); drawGoose(c, { x: 0, dir: 1, honk: 0, warn: 0 }, now); c.restore(); A.catSide(c, cx - 62, 304, .6, A.CATS.leader, 1, 'crouch'); txt(c, 'In front of her: HONK!', cx, 128, 19, '#6d5560', 'center', 700); }
    txt(c, t, cx, 380, 20, INK, 'center', 700);
  });
}

export function makeFarmFloors() {
  return [
    {
      name: 'Floor 1: The Barn', W: 2300,
      entry: { x: 90, dir: 1 }, exit: { x0: 2140, x1: 2290, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs' },
      jobLabel: 'Tip over the milk pail',
      rooms: [{ x0: 0, x1: 1240, style: barnWall, pat: 'stripes' }, { x0: 1240, x1: 2300, style: strawWall, pat: 'stripes' }],
      platforms: [P('bales', 300, 110, 386), P('bales', 420, 110, 324), P('loft', 560, 150, 224), P('stool', 1740, 100, 386)],
      hides: [], boxes: [{ x: 730, kind: 'hay' }, { x: 1620, kind: 'hay' }, { x: 1980, kind: 'hay' }],
      sheep: [{ x: 1000, a: 800, b: 1560, dir: -1 }],
      squeaks: [{ x0: 1870, x1: 1920 }], glows: [[460, 160, 260], [1500, 160, 280]],
      treats: fishes([[355, 340], [475, 278], [600, 178], [670, 178], [730, 336], [980, 330], [1160, 330], [1340, 330], [1620, 336], [1980, 336]]),
      things: [T('horseshoe', 'bonus', 640, 224, 'swat the lucky horseshoe', { word: 'clink!', sound: 'swat', noise: 100 }), T('milk', 'job', 1800, 386, 'tip over the milk', { fall: 1, noise: 500, word: 'SPLOOOSH!', sound: 'crash', col: '#fff' })],
      guards: [{ type: 'farmer', x: 1300, dir: 1, a: 1080, b: 1380 }],
      decorate(c) { beams(c, 2300); stall(c, 850, 150, 'cow'); stall(c, 1040, 150, 'horse'); windowAt(c, 180, 110, 110, 106); tools(c, 1330); lantern(c, 770, 130); lantern(c, 1560, 130); windowAt(c, 1880, 110, 120, 110); stall(c, 1650, 130); cans(c, 2070); hayTufts(c, [220, 560, 1210, 1530, 2120]); D.mushroom(c, 620, G); },
    },
    {
      name: 'Floor 2: The Hen House', W: 2300,
      entry: { x: 2190, dir: -1 }, exit: { x0: 30, x1: 150, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Go bowling with the eggs',
      rooms: [{ x0: 0, x1: 1150, style: ['#cfe5f6', '#ffffff', '#fbe3a4', '#eec46a'], pat: 'dots' }, { x0: 1150, x1: 2300, style: strawWall, pat: 'stripes' }],
      platforms: [P('nest', 1880, 120, 336), P('nest', 1730, 110, 250), P('bales', 1400, 110, 360), P('nest', 1230, 140, 262, { hen: 0 }), P('barrel', 290, 96, 334, { apples: 1 }), P('loft', 176, 104, 236), { x: 30, w: 120, y: 140, kind: 'ledge' }],
      hides: [], boxes: [{ x: 2040, kind: 'hay' }, { x: 1120, kind: 'hay' }, { x: 440, kind: 'basket' }],
      sheep: [{ x: 760, a: 470, b: 1110, dir: 1 }],
      squeaks: [], glows: [[1800, 160, 280], [600, 160, 260]],
      treats: fishes([[2040, 336], [1940, 290], [1785, 204], [1455, 314], [1300, 216], [1120, 336], [900, 330], [760, 330], [620, 330], [338, 288], [228, 190], [90, 94]]),
      things: [T('feather', 'bonus', 1785, 250, 'borrow a feather', { word: 'BAWK!', sound: 'yoink', noise: 200 }), T('eggs', 'job', 1300, 262, 'roll the eggs', { noise: 500, word: 'roll roll SPLAT!', sound: 'fwip' })],
      guards: [{ type: 'goose', x: 1610, dir: 1 }, { type: 'farmer', x: 780, dir: -1, a: 690, b: 880 }],
      decorate(c) { windowAt(c, 2060, 110, 120, 110); lantern(c, 1640, 120); windowAt(c, 1450, 110, 110, 100); A.bunting(c, 700, 1010, 72); windowAt(c, 780, 120, 130, 110); portrait(c, 420, 110, 80, 90, 'leader'); D.hook(c, 600, 170); cans(c, 2130); hayTufts(c, [1960, 1680, 1360, 1190, 1020, 520]); D.mushroom(c, 2230, G); D.bunny(c, 1210, G, .8); },
    },
    {
      name: 'Floor 3: The Farm Kitchen', W: 2400,
      entry: { x: 120, dir: 1, drop: true }, exit: { x0: 2250, x1: 2390, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: 'Spill the strawberry jam',
      rooms: [{ x0: 0, x1: 1080, style: ['#fdeeb4', '#f8d987', '#a9dcc6', '#7fc0a8'], pat: 'hearts' }, { x0: 1080, x1: 2400, style: ['#fbd6dc', '#f4bcc8', '#fdf1d0', '#efc79b'], pat: 'dots' }],
      platforms: [P('table', 380, 240, 372), P('hutch', 690, 120, 292), P('shelf', 850, 150, 200, { stuff: 0 }), P('churn', 1860, 92, 352)],
      hides: [{ x0: 380, x1: 620, y0: 400, y1: G + 2, what: 'under the tablecloth' }], boxes: [{ x: 240, kind: 'basket' }, { x: 1080, kind: 'basket' }, { x: 2130, kind: 'box' }],
      cukes: [{ x: 650 }],
      sheep: [{ x: 1500, a: 1160, b: 1800, dir: -1 }],
      squeaks: [{ x0: 1455, x1: 1525 }], glows: [[500, 170, 260], [1600, 170, 280]],
      treats: fishes([[240, 336], [430, 326], [560, 326], [750, 246], [890, 154], [1080, 336], [1300, 330], [1480, 330], [1660, 330], [1906, 306], [2130, 336]]),
      things: [T('muffin', 'bonus', 500, 372, 'bite every muffin', { word: 'nom nom nom!', sound: 'lick' }), T('jam', 'job', 960, 200, 'push the jam off', { fall: 1, noise: 700, word: 'SPLAT!', sound: 'crash', col: '#cf4a6a' })],
      guards: [{ type: 'farmer', x: 1500, dir: 1, a: 1390, b: 1590 }, { type: 'goose', x: 2010, dir: 1 }],
      decorate(c) { windowAt(c, 440, 100, 130, 116); A.bunting(c, 170, 400, 70); D.hook(c, 180, 190); rug(c, 500, 170, ROSE); D.teapot(c, 420, 372); windowAt(c, 1200, 104, 120, 110); A.clock(c, 1420, 150); portrait(c, 1540, 110, 80, 90, 'follower'); D.pennants(c, 1680, 2000, 74); windowAt(c, 2060, 110, 120, 106); D.stack(c, 1010, G, 3); A.plant(c, 2210, G, .8); D.yarn(c, 1160, G, C.teal); D.bunny(c, 1810, G, .8); cans(c, 1990 - 990); },
    },
    {
      name: 'Floor 4: Quilt Room & Bedroom', W: 2400, halfway: true,
      entry: { x: 2300, dir: -1 }, exit: { x0: 20, x1: 170, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs', gateRight: true },
      jobLabel: 'Unravel the big quilt',
      rooms: [{ x0: 0, x1: 1230, style: ['#cfd3f0', '#ffffff', '#f6a9ba', '#e58a9f'], pat: 'stars' }, { x0: 1230, x1: 2400, style: ['#dcecc8', '#b9d79c', '#fdf1d0', '#efc79b'], pat: 'hearts' }],
      platforms: [P('quiltbed', 1800, 260, 390, { bounce: true }), P('shelf', 1600, 130, 196, { stuff: 0 }), P('dresser', 1440, 110, 316, { col: C.mint })],
      hides: [], boxes: [{ x: 2130, kind: 'basket' }, { x: 1330, kind: 'hay' }, { x: 330, kind: 'basket' }],
      sheep: [{ x: 1100, a: 860, b: 1220, dir: 1 }],
      squeaks: [{ x0: 930, x1: 1010 }, { x0: 1090, x1: 1180 }], glows: [[1900, 180, 260], [650, 180, 280]],
      treats: fishes([[2130, 336], [1930, 300], [1840, 220], [1700, 150], [1630, 150], [1495, 270], [1330, 336], [1160, 330], [1040, 330], [920, 330], [480, 400], [330, 336]]),
      things: [T('boot', 'bonus', 1660, 196, 'nap in the boot', { word: 'purrrr', sound: 'lick' }), T('quilt', 'job', 520, G, 'unravel the quilt', { noise: 420, word: 'riiiiip!', sound: 'fwip' })],
      guards: [{ type: 'grandma', x: 720, dir: 1, look: A.FARMER }],
      decorate(c) { rr(c, 2190, G - 64, 100, 64, 6, '#e8b27a', 5); rr(c, 2212, G - 40, 56, 40, [28, 28, 0, 0], '#5c5470', 4); txt(c, 'CAVE 2', 2240, G - 52, 13, INK, 'center', 700); windowAt(c, 1880, 104, 130, 116); portrait(c, 2070, 120, 80, 90, 'midnight'); A.lamp(c, 1590, G); A.bunting(c, 1270, 1560, 70); windowAt(c, 860, 104, 120, 110); portrait(c, 640, 110, 90, 100, 'stuck'); rug(c, 700, 200, ROSE); D.pennants(c, 260, 580, 74); windowAt(c, 330, 130, 110, 106); D.slippers(c, 800, G); D.yarn(c, 430, G, C.coral); D.yarn(c, 620, G, C.butter); D.bunny(c, 1700, G, .8); D.stack(c, 1270, G, 3); },
    },
    {
      name: 'Floor 5: The Cheese Cellar', W: 2400,
      entry: { x: 90, dir: 1 }, exit: { x0: 2250, x1: 2370, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Nibble the giant cheese',
      rooms: [{ x0: 0, x1: 1680, style: ['#d9d3ee', '#ffffff', '#c3a5b5', '#a98898'], pat: 'dots' }, { x0: 1680, x1: 2400, style: ['#f9d9b4', '#eebf8c', '#4fa9ad', '#3d9094'], pat: 'stripes' }],
      platforms: [P('barrel', 250, 100, 360), P('shelf', 390, 130, 256, { stuff: 0 }), P('shelf', 1060, 170, 268, { stuff: 0 }), P('barrel', 1800, 100, 336, { apples: 1 }), P('shelf', 1930, 120, 240), P('shelf', 2090, 110, 184, { stuff: 0 }), { x: 2250, w: 120, y: 140, kind: 'ledge' }],
      hides: [], boxes: [{ x: 730, kind: 'box' }, { x: 1660, kind: 'basket' }],
      cukes: [{ x: 1740 }],
      sheep: [{ x: 1000, a: 820, b: 1590, dir: 1 }],
      squeaks: [], glows: [[450, 160, 260], [1140, 200, 300], [1950, 170, 260]],
      treats: fishes([[300, 314], [430, 210], [490, 210], [730, 336], [930, 330], [1100, 222], [1195, 222], [1330, 330], [1470, 330], [1660, 336], [1850, 280], [1990, 194], [2145, 138], [2310, 94]]),
      things: [T('honey', 'bonus', 460, 256, 'stick your paw in the honey', { word: 'shlorp!', sound: 'lick' }), T('cheese', 'job', 1145, 268, 'nibble the cheese', { noise: 250, word: 'CHOMP!', sound: 'lick' })],
      guards: [{ type: 'goose', x: 590, dir: -1 }, { type: 'farmer', x: 1250, dir: 1, a: 1090, b: 1340 }],
      decorate(c) { for (const [x, y] of [[640, 190], [880, 150], [1330, 170]]) { rr(c, x, y, 130, 12, 5, C.terra, 4.4); for (const d of [28, 74]) { ell(c, x + d, y - 18, 21, 17, d > 50 ? C.butter : '#f2a05a', 4.4); ell(c, x + d - 5, y - 20, 4, 3, '#e3a83c', 0); ell(c, x + d + 7, y - 13, 3, 2.4, '#e3a83c', 0); } } lantern(c, 580, 110); lantern(c, 1270, 100); lantern(c, 1560, 120); windowAt(c, 120, 110, 100, 96); windowAt(c, 1760, 104, 110, 100); cans(c, 1580); cans(c, 830); hayTufts(c, [200, 520, 1700]); D.mushroom(c, 2230, G); D.jar(c, 2000, 240, C.coral); A.plant(c, 2060, G, .8); },
    },
    {
      name: 'Floor 6: The Hayloft', W: 2400,
      entry: { x: 2300, dir: -1, drop: true }, exit: { x0: 20, x1: 160, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb to the roof' },
      jobLabel: 'Ring the dinner bell',
      rooms: [{ x0: 0, x1: 1000, style: strawWall, pat: 'stripes' }, { x0: 1000, x1: 2400, style: barnWall, pat: 'stripes' }],
      platforms: [P('bales', 2060, 120, 386), P('loft', 1340, 180, 266), P('bales', 860, 110, 386), P('bales', 740, 120, 324), P('bales', 360, 130, 324), P('bales', 490, 100, 386)],
      hides: [], boxes: [{ x: 1790, kind: 'hay' }, { x: 1040, kind: 'hay' }, { x: 260, kind: 'box' }],
      sheep: [{ x: 1500, a: 1110, b: 1740, dir: 1 }],
      cukes: [{ x: 960 }],
      squeaks: [{ x0: 1395, x1: 1450 }], glows: [[1500, 170, 300], [420, 200, 260]],
      treats: fishes([[2120, 340], [1790, 336], [1640, 330], [1390, 220], [1470, 220], [1270, 330], [1040, 336], [915, 340], [800, 278], [540, 340], [260, 336]]),
      things: [T('scarecrow', 'bonus', 1430, 266, 'steal the scarecrow pants', { word: 'yoink!', sound: 'yoink', noise: 100 }), T('dinner', 'job', 425, 324, 'ring the dinner bell', { noise: 1300, word: 'DING DING DING!', sound: 'bell' })],
      guards: [{ type: 'goose', x: 1930, dir: 1 }, { type: 'farmer', x: 1400, dir: -1, a: 1330, b: 1520 }, { type: 'dog', x: 650, bed: 650, dir: 1, a: 610, b: 900 }],
      decorate(c) { beams(c, 2400); windowAt(c, 2150, 104, 120, 110); lantern(c, 1900, 120); lantern(c, 1180, 120); windowAt(c, 1610, 104, 130, 116); tools(c, 560); windowAt(c, 180, 104, 110, 106); A.dogBed(c, 650, G, .6); hayTufts(c, [2220, 1990, 1860, 1100, 1300, 700, 200]); D.bunny(c, 2010, G, .8); D.mushroom(c, 990, G); cans(c, 1720 + 140); },
    },
  ];
}
