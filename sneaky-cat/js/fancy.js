// fancy.js: the fancy house. New twists: chandeliers you can swing on, and the red laser dot.
// Swing over the butler's head. If the dot touches your paws, the whole crew has to chase it!
import * as A from './art.js';
import { FLOOR_Y, CEIL_Y, windowAt, decor as D } from './levels.js';
import { P, F_, at, portrait, rug } from './grandma.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, heart, star, txt, flower, dots, plaid, within, scallop, leaf } = A;
const G = FLOOR_Y, GOLD = '#f5cb5c', GOLDD = '#d99b3f', PLUM = '#8d6fb8', PLUML = '#b79bdc', GEM = ['#ec7180', '#9fd0ee', '#a9dcc6', '#f6a9ba'];
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

export const BUTLER = { hair: '#6b5a78', robe: '#5a5584', scrunch: '#ec7180', noMug: true, noBun: true };
export const FANCY_MESS = {
  ming: 'That vase was older than the house!', tiara: 'Madam, a cat is wearing your tiara.',
  perfume: 'The whole house smells like roses. And cat.', slipper: 'One glass slipper. Only one!',
  cake: 'Seven layers! There were seven layers!', candy: 'The candies are all licked. All of them.',
  pearls: 'Pearls! Pearls down the stairs!', bonbed: 'There is a cat-shaped dent in the royal pillow!',
  harp: 'Who was playing the harp with their claws?', wig: 'My best wig has been... groomed.',
  jewel: 'The crown jewel is under the sofa again!', bust: 'Somebody drew whiskers on Grandfather!',
};

/* ---------- drawn live ---------- */
export function drawChandelier(c, s) {
  const x = s.at, y = s.y, w = s.w;
  c.save(); line(c, [[s.x, CEIL_Y + 2], [x, y - 44]], 6, INK); line(c, [[s.x, CEIL_Y + 2], [x, y - 44]], 2.6, GOLD); ell(c, s.x, CEIL_Y + 6, 15, 8, GOLD, 4);
  c.translate(x, y); c.rotate((x - s.x) / s.amp * .07);
  A.glow(c, 0, 0, 130, 'rgba(255,232,150,.45)');
  for (const m of [-1, 1]) { line(c, [[0, -46], [m * (w / 2 - 8), 4]], 5, INK); line(c, [[0, -46], [m * (w / 2 - 8), 4]], 2.4, GOLD); }
  ell(c, 0, -46, 8, 8, GEM[0], 4);
  for (let i = 0, n = 5; i < n; i++) { const gx = -w / 2 + 16 + i * (w - 32) / (n - 1); line(c, [[gx, 14], [gx, 24]], 2.6, GOLDD); V(c, SVG(`M${gx} 22L${gx + 7} 32L${gx} 44L${gx - 7} 32Z`, 8), GEM[i % 4], 3.6); }
  V(c, R(-w / 2, 0, w, 17, 8), GOLD, 5); for (let k = -w / 2 + 16; k < w / 2 - 8; k += 20) ell(c, k, 8.5, 3, 3, '#fff6d8', 0);
  for (const m of [-1, 1]) { rr(c, m * (w / 2 - 6) - 5, -20, 10, 20, 3, '#fffdf8', 3.6); V(c, SVG(`M${m * (w / 2 - 6)} -38Q${m * (w / 2 - 6) + 8} -26 ${m * (w / 2 - 6)} -21Q${m * (w / 2 - 6) - 8} -26 ${m * (w / 2 - 6)} -38Z`, 8), '#ffb84d', 3.2); }
  c.restore();
}
export function drawDot(c, d, now) {
  const r = 8 + Math.sin(now * 14) * 1.5; A.glow(c, d.at, G + 2, 46, 'rgba(255,70,90,.6)'); ell(c, d.at, G + 2, r * 1.7, r * .75, '#ff4a62', 0); ell(c, d.at - 2, G, r * .6, r * .28, '#ffd0d6', 0);
}

/* ---------- mischief ---------- */
const ming = c => { V(c, SVG('M-10 -58L10 -58Q8 -46 14 -40Q28 -26 18 -8L12 0L-12 0L-18 -8Q-28 -26 -14 -40Q-8 -46 -10 -58Z', 28), '#fffdf8', 4.8); flower(c, 0, -22, 10, C.blue, C.sky, 2.6); for (const m of [-1, 1]) leaf(c, m * 8, -14, 12, m * 1.2, C.blue, 0); rr(c, -13, -62, 26, 7, 3, C.blue, 3.6); };
const cake = c => { for (const [w, y, f] of [[42, 0, C.pink], [32, -24, C.cream], [21, -46, C.pink]]) { V(c, R(-w, y - 26, w * 2, 26, 6), f, 4.8); for (let k = -w + 9; k < w - 3; k += 13) ell(c, k, y - 22, 6, 6, '#fff', 0); } heart(c, 0, -82, 9, C.coral, 4); };
const pearlBox = c => { rr(c, -28, -28, 56, 28, 7, PLUM, 4.8); rr(c, -28, -44, 56, 18, [10, 10, 3, 3], PLUML, 4.6); for (let k = -20; k <= 20; k += 10) ell(c, k, -27 + Math.abs(k) * -.1, 5, 5, '#fffdf8', 3); heart(c, 0, -10, 5, GOLD, 2.4); };
export const FANCY_FALL = { ming, cake, pearls: pearlBox };
export const jewel = (c, x, y, s = 1) => at(c, x, y, s, () => { V(c, SVG('M-22 -30L-12 -44L12 -44L22 -30L0 0Z', 24), C.sky, 4.8); for (const p of [[[-22, -30], [22, -30]], [[-12, -44], [-6, -30], [0, 0]], [[12, -44], [6, -30], [0, 0]]]) line(c, p, 2.8, '#fff'); });
const PROPS = {
  ming(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => ming(c)); },
  tiara(c, t) { if (t.done) return; at(c, t.x, t.y, 1, () => { V(c, SVG('M-28 0L-30 -26L-14 -14L0 -38L14 -14L30 -26L28 0Z', 20), GOLD, 4.8); ell(c, 0, -14, 6, 6, GEM[0], 3); for (const m of [-1, 1]) ell(c, m * 16, -8, 4, 4, GEM[1], 2.6); }); },
  perfume(c, t, now) { at(c, t.x, t.y, 1, () => { V(c, E(0, -20, 22, 20), C.pink, 4.8); rr(c, -7, -48, 14, 12, 3, GOLD, 4); ell(c, 0, -54, 9, 8, C.coral, 4); heart(c, 0, -20, 7, '#fff', 2.4); }); if (t.done) for (let i = 0; i < 7; i++) { const k = (now * .2 + i / 7) % 1; heart(c, t.x - 60 + i * 20, t.y - 30 - k * 90, 6, `rgba(246,169,186,${1 - k})`, 0); } },
  slipper(c, t) { if (t.done) return; at(c, t.x, t.y, 1, () => { rr(c, -30, -12, 60, 12, 6, C.coral, 4.4); V(c, SVG('M-20 -14L-22 -38Q-14 -34 -8 -26Q4 -18 20 -20Q28 -18 24 -14Z', 14), '#d8f0fa', 4.4); ell(c, 14, -22, 4, 4, GEM[0], 2.4); }); },
  cake(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => cake(c)); },
  candy(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -5, -20, 10, 20, 3, GOLD, 4); V(c, SVG('M-34 -34L34 -34Q28 -14 0 -14Q-28 -14 -34 -34Z', 14), '#e3f1f5', 4.6); if (!t.done) for (const [a, b, f] of [[-20, -38, 0], [-7, -41, 1], [7, -40, 2], [20, -38, 3], [0, -50, 0]]) ell(c, a, b, 8, 7, GEM[f], 3.4); }); },
  pearls(c, t) { if (!t.done) at(c, t.x, t.y, 1, () => pearlBox(c)); },
  bonbed(c, t) { at(c, t.x, t.y, 1, () => { A.pillow(c, 0, -20, 74, 42, C.coral, 0); if (t.done) { ell(c, 0, -26, 24, 9, 'rgba(110,40,60,.3)', 0); for (const m of [-1, 1]) poly(c, [[m * 18, -32], [m * 13, -42], [m * 8, -33]], 'rgba(110,40,60,.3)', 0); } else star(c, 0, -20, 9, GOLD, 3); }); },
  harp(c, t, now) { const q = t.done ? Math.sin(now * 40) * 1.6 : 0; at(c, t.x, t.y, 1, () => { rr(c, -44, -14, 88, 14, 6, GOLDD, 4.8); for (let k = 0; k < 6; k++) line(c, [[-22 + k * 11 + q, -112 + k * 8], [-26 + k * 11, -14]], 2.4, '#fffdf8'); c.beginPath(); c.moveTo(-38, -12); c.quadraticCurveTo(-56, -90, -30, -124); c.quadraticCurveTo(4, -96, 42, -84); c.quadraticCurveTo(34, -40, 34, -12); c.lineWidth = 15; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.lineWidth = 8.5; c.strokeStyle = GOLD; c.stroke(); heart(c, -30, -126, 9, C.coral, 4); }); },
  wig(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -6, -20, 12, 20, 3, C.terra, 4); V(c, scallop(0, -44, t.done ? 34 : 25, 27, 10), '#fbeef5', 4.8); for (const [a, b] of [[-10, -50], [8, -44], [-4, -34]]) { c.beginPath(); c.arc(a, b, 6, .3, 4.6); A.st(c, 2.4); } if (!t.done) V(c, SVG('M0 -68L-12 -76L-11 -60ZM0 -68L12 -76L11 -60Z', 6), C.sky, 3.6); }); },
  jewel(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -28, -14, 56, 14, 7, PLUM, 4.4); if (!t.done) { jewel(c, 0, -14, 1); c.save(); rr(c, -34, -72, 68, 60, [30, 30, 4, 4], 'rgba(225,244,250,.4)', 4); c.restore(); } }); },
  bust(c, t) { at(c, t.x, t.y, 1, () => { rr(c, -18, -10, 36, 10, 3, '#e9e3f2', 4.4); V(c, SVG('M-26 -10Q-26 -30 -9 -32L-9 -40Q-20 -48 -18 -64Q-14 -82 2 -82Q20 -80 19 -62Q18 -46 9 -40L9 -32Q26 -30 26 -10Z', 40), '#f4f0fa', 4.8); for (const m of [-1, 1]) ell(c, m * 7, -62, 2.2, 2.8, INK, 0); c.beginPath(); c.arc(0, -53, 5, .2, 2.9); A.st(c, 2.6); if (t.done) { for (const m of [-1, 1]) for (const k of [-3, 1, 5]) line(c, [[m * 9, -55 + k], [m * 24, -57 + k * 2]], 2.6, C.coral); for (const m of [-1, 1]) poly(c, [[m * 15, -78], [m * 12, -94], [m * 3, -82]], C.coral, 3.4); } }); },
};
const T = (id, type, x, y, verb, o = {}) => ({ id, type, x, y, art: 'own', draw: PROPS[id], verb, noise: 0, word: '!', sound: 'swat', ...o });

/* ---------- fancy furniture ---------- */
Object.assign(F_, {
  plinth(c, p) { const { x, y, w } = p; rr(c, x + 12, y + 12, w - 24, G - y - 20, 3, '#efe8f7', 5); for (let k = x + 28; k < x + w - 18; k += 16) line(c, [[k, y + 18], [k, G - 12]], 3, '#d3c6e4'); rr(c, x, y, w, 14, 6, '#fbf8ff', 5); rr(c, x + 2, G - 12, w - 4, 12, 4, '#fbf8ff', 4.6); },
  gilt(c, p) { const { x, y, w } = p; rr(c, x - 4, y, w + 8, 14, 7, GOLD, 5); for (let k = x + 14; k < x + w - 6; k += 24) ell(c, k, y + 7, 3, 3, '#fff6d8', 0); for (const l of [20, w - 20]) V(c, SVG(`M${x + l - 9} ${y + 14}Q${x + l} ${y + 40} ${x + l + 9} ${y + 14}Z`, 10), GOLD, 4); V(c, SVG(`M${x + w / 2 - 14} ${y + 14}Q${x + w / 2} ${y + 34} ${x + w / 2 + 14} ${y + 14}Z`, 10), C.coral, 3.6); },
  chaise(c, p) { const { x, y, w } = p; for (const l of [16, w - 30]) V(c, SVG(`M${x + l} ${y + 34}L${x + l + 15} ${y + 34}L${x + l + 11} ${G}L${x + l + 4} ${G}Z`, 8), GOLD, 4.4); V(c, SVG(`M${x} ${y + 14}Q${x - 16} ${y - 44} ${x + 10} ${y - 50}Q${x + 34} ${y - 48} ${x + 34} ${y + 6}Z`, 26), PLUML, 5); V(c, R(x - 2, y, w + 4, 38, 15), PLUML, 5, { pat: within(x, y, w, 38, dots('#fff', 22, 2.2)) }); line(c, [[x + 8, y + 27], [x + w - 8, y + 27]], 3, PLUM); },
  banquet(c, p) { const { x, y, w } = p; for (const l of [18, w - 32]) rr(c, x + l, y + 20, 14, G - y - 20, 4, GOLD, 4.4); V(c, SVG(`M${x} ${y}L${x + w} ${y}L${x + w - 4} ${y + 40}${Array.from({ length: 7 }, () => `q${-(w - 8) / 14} 18 ${-(w - 8) / 7} 0`).join('')}Z`, 30), '#fffdf8', 5); V(c, R(x + w / 2 - 34, y, 68, 50, 3), C.coral, 4.2, { pat: within(x + w / 2 - 34, y, 68, 50, dots('#fff', 14, 2)) }); for (const m of [40, w - 40]) { rr(c, x + m - 3, y - 34, 6, 34, 2, GOLD, 3.4); V(c, SVG(`M${x + m} ${y - 52}Q${x + m + 7} ${y - 40} ${x + m} ${y - 35}Q${x + m - 7} ${y - 40} ${x + m} ${y - 52}Z`, 8), '#ffb84d', 3); } },
  curio(c, p) { const { x, y, w } = p, h = G - y; for (const l of [10, w - 22]) rr(c, x + l, G - 12, 12, 12, 3, GOLD, 4); rr(c, x, y + 6, w, h - 14, 10, '#f3b9c6', 5); rr(c, x + 10, y + 22, w - 20, h - 70, [22, 22, 4, 4], '#fff4e6', 4.2); line(c, [[x + w / 2, y + 22], [x + w / 2, G - 50]], 3.4); for (const [a, b, i] of [[.28, .42, 0], [.72, .42, 1], [.28, .75, 2], [.72, .75, 3]]) ell(c, x + w * a, y + 22 + (h - 70) * b, 9, 8, GEM[i], 3.4); rr(c, x + 10, G - 44, w - 20, 26, 5, '#fbd0d8', 4); ell(c, x + w / 2, G - 31, 4, 4, GOLD, 3); rr(c, x - 5, y, w + 10, 13, 6, GOLD, 4.8); },
  royalbed(c, p) { const { x, y, w } = p; for (const l of [-16, w + 2]) { rr(c, x + l, 170, 14, G - 170, 6, GOLD, 5); ell(c, x + l + 7, 164, 10, 10, GOLD, 4.4); } V(c, SVG(`M${x - 22} 190Q${x + w / 2} 150 ${x + w + 22} 190L${x + w + 22} 214${Array.from({ length: 8 }, () => `q${-(w + 44) / 16} 18 ${-(w + 44) / 8} 0`).join('')}Z`, 26), C.coral, 5); V(c, SVG(`M${x} 214Q${x + 30} 300 ${x + 2} 380Z`, 10), C.pink, 4.2); V(c, SVG(`M${x + w} 214Q${x + w - 30} 300 ${x + w - 2} 380Z`, 10), C.pink, 4.2); rr(c, x, y + 28, w, 22, 5, GOLDD, 4.6); rr(c, x, y, w, 32, 13, '#fffdf8', 5); V(c, R(x + 60, y - 2, w - 66, 36, 11), PLUML, 4.8, { pat: within(x + 60, y - 2, w - 66, 36, dots('#fff', 20, 2.4)) }); },
});

export const drapes = (c, x, w, col = C.coral) => { windowAt(c, x, 96, w, 130); for (const m of [0, 1]) { const q = m ? x + w + 16 : x - 16, d = m ? -1 : 1; V(c, SVG(`M${q} 82L${q + d * 52} 82Q${q + d * 46} 160 ${q + d * 14} 186L${q + d * 26} 252L${q - d * 6} 252Z`, 26), col, 4.8); line(c, [[q - d * 2, 186], [q + d * 18, 186]], 6, GOLD); } V(c, SVG(`M${x - 26} 76L${x + w + 26} 76L${x + w + 26} 92${Array.from({ length: 5 }, () => `q${-(w + 52) / 10} 20 ${-(w + 52) / 5} 0`).join('')}Z`, 16), col, 4.8); };
export const column = (c, x) => { rr(c, x - 17, 74, 34, 342, 2, '#f4effa', 5); for (const d of [-8, 0, 8]) line(c, [[x + d, 90], [x + d, 402]], 2.8, '#d8cce8'); rr(c, x - 27, 58, 54, 18, 6, GOLD, 4.8); rr(c, x - 25, 402, 50, 16, 5, GOLD, 4.8); };
export const oval = (c, x, y, who) => { V(c, E(x, y, 44, 54), GOLD, 5); V(c, E(x, y, 33, 43), '#cfe3f2', 4); c.save(); c.beginPath(); c.ellipse(x, y, 32, 42, 0, 0, 7); c.clip(); A.cat(c, x, y + 46, .66, A.CATS[who], 'happy'); c.restore(); V(c, SVG(`M${x} ${y - 52}L${x - 16} ${y - 64}L${x - 13} ${y - 44}ZM${x} ${y - 52}L${x + 16} ${y - 64}L${x + 13} ${y - 44}Z`, 6), C.coral, 3.8); };
export const topiary = (c, x) => { line(c, [[x, G - 30], [x, G - 120]], 7, C.terraD); for (const [y, r] of [[-60, 24], [-98, 20], [-130, 15]]) V(c, scallop(x, G + y, r, r * .9, 9), C.leaf, 4.6); V(c, SVG(`M${x - 22} ${G - 32}L${x + 22} ${G - 32}L${x + 16} ${G}L${x - 16} ${G}Z`, 20), GOLD, 4.8); };
const carpet = (c, x, rx) => rug(c, x, rx, [C.coral, C.pink]);
const royal = ['#e4d8f3', '#cdb9e8', '#fdf1d0', '#efc79b'], rose = ['#fbd6dc', '#f4bcc8', '#f3e6f7', '#cdb9e8'], emerald = ['#cfe9dc', '#a6d3bf', '#fdf1d0', '#efc79b'], sky = ['#d3e3f6', '#ffffff', '#f6b7c0', '#e08c9c'];

/* ---------- the three-picture rule card ---------- */
export function drawFancyCard(c) {
  c.fillStyle = '#cdbfe0'; c.fillRect(0, 0, 960, 430); A.sparkles(c, 960, 430, 18);
  rr(c, 24, 18, 912, 394, 30, '#fffaf0', 5);
  txt(c, 'So fancy! Swing on the chandeliers!', 480, 58, 32, INK, 'center', 700);
  const now = performance.now() / 1000;
  [['Hop on and swing across!', '#e3f6ee'], ['The red dot! Must... chase...', '#ffe4ea'], ['Jump over the dot!', '#e3f6ee']].forEach(([t, f], i) => {
    const x = 50 + i * 294, cx = x + 140;
    rr(c, x, 92, 280, 256, 20, f, 4.5); rr(c, x, 300, 280, 48, [0, 0, 20, 20], C.wood, 4.5);
    c.save(); c.beginPath(); c.rect(x + 3, 95, 274, 250); c.clip();
    if (i === 0) { const q = Math.sin(now * 2) * 40; A.chibi(c, cx + 20, 304, .5, 1, 'smile', BUTLER); drawChandelier(c, { x: cx, at: cx + q, y: 190, w: 116, amp: 50 }); A.catSide(c, cx + q, 190, .55, A.CATS.leader, 1, 'stand'); }
    else { const dx = i === 1 ? 210 : 150; c.save(); c.translate(0, 312 - G); drawDot(c, { at: x + dx }, now); c.restore(); if (i === 1) { A.catSide(c, x + 74, 306, .5, A.CATS.follower, 1, 'walk', now * 24); A.catSide(c, x + 140, 306, .6, A.CATS.leader, 1, 'walk', now * 24); txt(c, 'ooh! ooh! ooh!', cx, 170, 21, INK, 'center', 700); } else { A.catSide(c, x + 150, 224, .68, A.CATS.leader, 1, 'jump'); } }
    c.restore(); txt(c, t, cx, 380, 20, INK, 'center', 700);
  });
}

export function makeFancyFloors() {
  return [
    {
      name: 'Floor 1: The Grand Hall', W: 2300,
      entry: { x: 90, dir: 1 }, exit: { x0: 2140, x1: 2290, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs' },
      jobLabel: 'Push the fancy vase',
      rooms: [{ x0: 0, x1: 1150, style: royal, pat: 'stripes' }, { x0: 1150, x1: 2300, style: rose, pat: 'hearts' }],
      platforms: [P('plinth', 300, 110, 386), P('gilt', 790, 150, 196), P('chaise', 1010, 200, 388), P('plinth', 1535, 120, 386), P('gilt', 1960, 130, 196)],
      swings: [{ x: 620, amp: 120, y: 300, per: 4.8 }, { x: 1830, amp: 110, y: 300, per: 4.6 }],
      hides: [], boxes: [{ x: 1350, kind: 'basket' }], dots: [{ a: 640, b: 960 }],
      squeaks: [], glows: [[500, 160, 260], [1700, 160, 280]],
      treats: fishes([[355, 340], [540, 240], [620, 240], [700, 240], [830, 150], [900, 150], [1110, 342], [1350, 336], [1615, 340], [1780, 240], [1870, 240], [2025, 336]]),
      things: [T('tiara', 'bonus', 865, 196, 'try on the tiara', { word: 'so royal!', sound: 'yoink', noise: 60 }), T('ming', 'job', 2030, 196, 'push the fancy vase', { fall: 1, noise: 500, word: 'CRASH!', sound: 'crash', col: '#cfe3f2' })],
      guards: [{ type: 'butler', x: 1300, dir: 1, a: 1170, b: 1480 }],
      decorate(c) { drapes(c, 170, 120); column(c, 470); oval(c, 1000, 170, 'leader'); column(c, 1240); oval(c, 1390, 170, 'midnight'); drapes(c, 1530, 120, PLUML); topiary(c, 230); topiary(c, 980); topiary(c, 1500); carpet(c, 640, 190); carpet(c, 1840, 200); },
    },
    {
      name: 'Floor 2: The Powder Room', W: 2300,
      entry: { x: 2190, dir: -1 }, exit: { x0: 30, x1: 150, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Spritz all the perfume',
      rooms: [{ x0: 0, x1: 1150, style: rose, pat: 'dots' }, { x0: 1150, x1: 2300, style: sky, pat: 'dots' }],
      platforms: [P('plinth', 1980, 110, 386), { x: 1400, w: 220, y: 380, kind: 'tub' }, P('gilt', 890, 130, 190), P('curio', 598, 130, 330), { x: 30, w: 120, y: 140, kind: 'ledge' }],
      swings: [{ x: 1160, amp: 120, y: 290, per: 4.8 }, { x: 350, amp: 126, y: 230, per: 4.8 }],
      hides: [], boxes: [{ x: 1780, kind: 'basket' }, { x: 1060, kind: 'basket' }, { x: 490, kind: 'box' }], dots: [{ a: 1660, b: 1940 }],
      squeaks: [], glows: [[1500, 160, 280], [600, 160, 260]],
      treats: fishes([[2035, 300], [1780, 336], [1470, 334], [1560, 334], [1240, 230], [1160, 230], [1080, 230], [930, 144], [663, 284], [420, 170], [310, 170], [90, 94]]),
      things: [T('slipper', 'bonus', 2035, 386, 'hide one slipper', { word: 'mine!', sound: 'yoink', noise: 60 }), T('perfume', 'job', 955, 190, 'spritz the perfume', { noise: 420, word: 'spritz spritz achoo!', sound: 'fwip' })],
      guards: [{ type: 'butler', x: 800, dir: -1, a: 640, b: 960 }],
      decorate(c) { drapes(c, 2050, 110, C.sky); D.mirror(c, 1900, 110); oval(c, 1690, 170, 'follower'); D.mirror(c, 1500, 110); column(c, 1330); drapes(c, 640, 120, PLUML); oval(c, 520, 160, 'stuck'); topiary(c, 1300); topiary(c, 230); rug(c, 1500, 180, [C.blue, C.sky]); D.slippers(c, 1880, G); },
    },
    {
      name: 'Floor 3: The Banquet Room', W: 2400,
      entry: { x: 120, dir: 1, drop: true }, exit: { x0: 2250, x1: 2390, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: 'Topple the tall cake',
      rooms: [{ x0: 0, x1: 1180, style: emerald, pat: 'stripes' }, { x0: 1180, x1: 2400, style: royal, pat: 'stars' }],
      platforms: [P('banquet', 350, 260, 372), P('gilt', 980, 150, 165), P('chaise', 1290, 230, 388), P('plinth', 1640, 110, 386), P('banquet', 1880, 220, 376)],
      swings: [{ x: 800, amp: 130, y: 270, per: 5 }, { x: 1500, amp: 110, y: 300, per: 4.6 }],
      hides: [{ x0: 350, x1: 610, y0: 400, y1: G + 2, what: 'under the tablecloth' }, { x0: 1880, x1: 2100, y0: 400, y1: G + 2, what: 'under the tablecloth' }], boxes: [{ x: 230, kind: 'box' }, { x: 1130, kind: 'basket' }], dots: [{ a: 1660, b: 1860 }],
      squeaks: [], glows: [[500, 170, 260], [1600, 170, 280]],
      treats: fishes([[230, 336], [430, 320], [540, 320], [710, 210], [800, 210], [890, 210], [1020, 119], [1130, 336], [1420, 240], [1500, 240], [1580, 240], [1695, 340], [1940, 326], [2040, 326]]),
      things: [T('candy', 'bonus', 480, 372, 'lick every candy', { word: 'lick lick lick!', sound: 'lick' }), T('cake', 'job', 1065, 165, 'topple the cake', { fall: 1, noise: 700, word: 'SPLORCH!', sound: 'crash', col: '#f6a9ba' })],
      guards: [{ type: 'butler', x: 1400, dir: 1, a: 1280, b: 1500 }],
      decorate(c) { drapes(c, 400, 130); oval(c, 230, 160, 'midnight'); column(c, 660); column(c, 1260); drapes(c, 1380, 120, PLUML); oval(c, 1620, 170, 'leader'); D.pennants(c, 1740, 2060, 74); topiary(c, 940); topiary(c, 1580); topiary(c, 2170); carpet(c, 800, 200); },
    },
    {
      name: 'Floor 4: The Royal Bedroom', W: 2400, halfway: true,
      entry: { x: 2300, dir: -1 }, exit: { x0: 20, x1: 170, yMin: G - 4, yMax: G + 1, kind: 'stairs', verb: 'climb the stairs', gateRight: true },
      jobLabel: 'Spill the pearls',
      rooms: [{ x0: 0, x1: 1200, style: royal, pat: 'stars' }, { x0: 1200, x1: 2400, style: rose, pat: 'hearts' }],
      platforms: [P('royalbed', 1770, 250, 390, { bounce: true }), P('gilt', 1560, 130, 196), P('curio', 1400, 110, 316), P('gilt', 690, 130, 196), P('plinth', 470, 110, 386)],
      swings: [{ x: 990, amp: 130, y: 300, per: 5 }],
      hides: [], boxes: [{ x: 2110, kind: 'basket' }, { x: 1250, kind: 'box' }, { x: 330, kind: 'basket' }], dots: [{ a: 220, b: 440 }],
      squeaks: [], glows: [[1900, 180, 260], [650, 180, 280]],
      treats: fishes([[2110, 336], [1895, 300], [1720, 230], [1650, 150], [1590, 150], [1455, 270], [1250, 336], [1070, 240], [990, 240], [900, 240], [525, 340], [330, 336]]),
      things: [T('bonbed', 'bonus', 1625, 196, 'nap on the royal pillow', { word: 'purrrr', sound: 'lick' }), T('pearls', 'job', 755, 196, 'push the pearls off', { fall: 1, noise: 600, word: 'plinkplinkplink!', sound: 'crash', col: '#fffdf8' })],
      guards: [{ type: 'butler', x: 900, dir: 1, a: 740, b: 1090 }],
      decorate(c) { rr(c, 2190, G - 64, 100, 64, 6, '#e8b27a', 5); rr(c, 2212, G - 40, 56, 40, [28, 28, 0, 0], '#5c5470', 4); txt(c, 'CAVE 2', 2240, G - 52, 13, INK, 'center', 700); drapes(c, 2110, 110); oval(c, 1460, 160, 'stuck'); column(c, 1290); oval(c, 600, 160, 'leader'); drapes(c, 330, 120, PLUML); column(c, 830); topiary(c, 1170); topiary(c, 620); carpet(c, 960, 200); D.slippers(c, 1700, G); },
    },
    {
      name: 'Floor 5: The Music Salon', W: 2400,
      entry: { x: 90, dir: 1 }, exit: { x0: 2250, x1: 2370, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Strum the golden harp',
      rooms: [{ x0: 0, x1: 1200, style: sky, pat: 'stripes' }, { x0: 1200, x1: 2400, style: emerald, pat: 'dots' }],
      platforms: [P('plinth', 260, 110, 386), P('gilt', 750, 120, 185), P('plinth', 930, 110, 386), P('plinth', 1420, 110, 386), P('plinth', 1660, 110, 386), P('gilt', 2030, 120, 200), { x: 2250, w: 120, y: 140, kind: 'ledge' }],
      swings: [{ x: 560, amp: 130, y: 290, per: 5 }, { x: 1190, amp: 130, y: 300, per: 5 }, { x: 1850, amp: 120, y: 290, per: 4.6 }],
      hides: [], boxes: [{ x: 860, kind: 'basket' }], dots: [{ a: 490, b: 690 }],
      squeaks: [], glows: [[450, 160, 260], [1320, 200, 300], [1950, 170, 260]],
      treats: fishes([[315, 340], [480, 230], [560, 230], [640, 230], [810, 139], [985, 340], [1110, 240], [1190, 240], [1270, 240], [1475, 340], [1715, 340], [1790, 230], [1910, 230], [2090, 154], [2310, 94]]),
      things: [T('wig', 'bonus', 810, 185, 'groom the wig', { word: 'lick lick fluff!', sound: 'lick' }), T('harp', 'job', 1590, G, 'strum the golden harp', { noise: 200, word: 'PLINGGG!', sound: 'fwip' })],
      guards: [{ type: 'butler', x: 1250, dir: 1, a: 1080, b: 1330 }, { type: 'dog', x: 1850, bed: 1850, dir: -1, a: 1640, b: 2050 }],
      decorate(c) { drapes(c, 130, 110, C.sky); column(c, 400); oval(c, 920, 160, 'follower'); drapes(c, 1040, 110); oval(c, 1310, 160, 'midnight'); drapes(c, 1450, 120, PLUML); column(c, 1700); topiary(c, 210); topiary(c, 1080); topiary(c, 2120); A.dogBed(c, 1850, G, .6); carpet(c, 560, 180); },
    },
    {
      name: 'Floor 6: The Treasure Gallery', W: 2400,
      entry: { x: 2300, dir: -1, drop: true }, exit: { x0: 20, x1: 160, yMin: G - 4, yMax: G + 1, kind: 'ladder', verb: 'climb to the roof' },
      jobLabel: 'Bat the crown jewel',
      rooms: [{ x0: 0, x1: 1200, style: rose, pat: 'stars' }, { x0: 1200, x1: 2400, style: royal, pat: 'stripes' }],
      platforms: [P('plinth', 2070, 110, 386), P('plinth', 1430, 120, 386), P('gilt', 790, 130, 196), P('plinth', 350, 120, 386)],
      swings: [{ x: 1810, amp: 140, y: 300, per: 5 }, { x: 1150, amp: 152, y: 300, per: 5 }, { x: 620, amp: 120, y: 300, per: 4.6 }],
      hides: [], boxes: [{ x: 1290, kind: 'box' }, { x: 560, kind: 'basket' }, { x: 240, kind: 'box' }], dots: [{ a: 1000, b: 1200 }],
      squeaks: [], glows: [[1500, 170, 300], [420, 200, 260]],
      treats: fishes([[2125, 340], [1900, 240], [1810, 240], [1720, 240], [1490, 340], [1290, 336], [1240, 240], [1150, 240], [1060, 240], [855, 150], [690, 240], [620, 240], [550, 240], [240, 336]]),
      things: [T('bust', 'bonus', 865, 196, 'draw whiskers on the statue', { word: 'heehee!', sound: 'swat', noise: 60 }), T('jewel', 'job', 410, 386, 'bat the crown jewel', { noise: 500, word: 'DING! ALARM!', sound: 'swat' })],
      guards: [{ type: 'butler', x: 1700, dir: -1, a: 1580, b: 1840 }, { type: 'butler', x: 760, dir: 1, a: 640, b: 860 }],
      decorate(c) { drapes(c, 2150, 110); oval(c, 1980, 160, 'leader'); column(c, 1630); drapes(c, 1450, 120, PLUML); oval(c, 1300, 170, 'stuck'); oval(c, 990, 160, 'follower'); drapes(c, 560, 120); oval(c, 420, 160, 'midnight'); topiary(c, 2230); topiary(c, 1360); topiary(c, 690); carpet(c, 1800, 200); carpet(c, 420, 170); },
    },
  ];
}
