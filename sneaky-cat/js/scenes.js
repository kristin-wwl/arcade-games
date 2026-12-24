// scenes.js: big backdrops outside the floors (title street, roof, the garage Cave).
import * as A from './art.js';
const { INK, C, V, R, E, SVG, rr, ell, line, star, heart, vine, flower, leaf, twinkle, within, dots, plaid, rng } = A;

export function skyBG(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#b3a3d3'); g.addColorStop(.6, '#cfc0e4'); g.addColorStop(1, '#efd0dc');
  c.fillStyle = g; c.fillRect(0, 0, W, H); A.sparkles(c, W, 330, 26);
}
export function bubbleTitle(c, s, x, y, size, col = '#fffdf8') {
  c.save(); c.font = `700 ${size}px Fredoka, sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.letterSpacing = size * .07 + 'px';
  c.strokeStyle = INK; c.lineWidth = size * .19; c.strokeText(s, x, y); c.strokeStyle = col; c.lineWidth = size * .055; c.strokeText(s, x, y);
  c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
function litWindow(c, x, y, w, h, i) {
  V(c, R(x, y, w, h, [w / 2.4, w / 2.4, 6, 6]), C.blue, 5); const p = R(x + 8, y + 8, w - 16, h - 14, [w / 3, w / 3, 3, 3]); V(c, p, '#ffe9a0', 4, { matte: 1 });
  c.save(); c.clip(p); const k = [C.coral, C.teal, C.pink, C.lilac][i % 4];
  for (const m of [-1, 1]) V(c, E(x + w / 2 + m * w * .42, y + 10, w * .3, h * .62), k, 4, { pat: within(x, y - 40, w, h + 40, dots('rgba(255,255,255,.7)', 10, 1.6)) }); c.restore();
  if (i === 1) { c.save(); c.beginPath(); c.rect(x + 8, y, w - 16, h - 8); c.clip(); A.cat(c, x + w / 2, y + h + 8, .6, A.CATS.stuck, 'happy'); c.restore(); }
  if (i === 2) { c.save(); c.beginPath(); c.rect(x + 8, y, w - 16, h - 8); c.clip(); A.chibi(c, x + w / 2, y + h + 26, .46, -1, 'smile'); c.restore(); }
  V(c, R(x - 6, y + h - 6, w + 12, 14, 4), C.terra, 4.6);
  if (i !== 2) for (let k = 0; k < 4; k++) { const fx = x + 8 + k * (w - 16) / 3; leaf(c, fx, y + h - 2, 15, (k - 1.5) * .4, k % 2 ? C.leaf : C.leafD, 3.4); if (k % 2) flower(c, fx, y + h - 14, 7, [C.pink, C.coral, C.butter][(i + k) % 3], '#fff', 2.8); }
}
export function titleHouse(c, W, H) {
  V(c, E(850, 78, 38, 38), '#fff0b8', 5); ell(c, 838, 82, 2.6, 3.2, INK, 0); ell(c, 860, 82, 2.6, 3.2, INK, 0); ell(c, 830, 91, 5, 3.4, A.BL, 0); ell(c, 868, 91, 5, 3.4, A.BL, 0);
  // hills
  c.fillStyle = '#a9cfae'; c.beginPath(); c.ellipse(150, 540, 420, 130, 0, 0, 7); c.fill(); c.fillStyle = '#97c4a2'; c.beginPath(); c.ellipse(900, 540, 380, 150, 0, 0, 7); c.fill();
  V(c, SVG(`M-20 474Q240 462 480 474T980 472L980 580L-20 580Z`, 60), '#8ccb78', 5);
  // tall cozy house, six floors squeezed into four
  const x = 590, w = 262, y = 150;
  V(c, R(790, 40, 38, 90, 4), C.coral, 5); V(c, R(783, 34, 52, 16, 5), C.terra, 4.8);
  V(c, R(x, y, w, 330, 6), C.cream, 5, { pat: c => { c.strokeStyle = '#efc79b'; c.lineWidth = 2.4; for (let k = x + 26; k < x + w; k += 26) { c.beginPath(); c.moveTo(k, y); c.lineTo(k, y + 330); c.stroke(); } } });
  V(c, SVG(`M${x - 34} ${y + 8}Q${x + w / 2 - 60} 90 ${x + w / 2} 34Q${x + w / 2 + 60} 90 ${x + w + 34} ${y + 8}q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0q-16.5 18 -33 0Z`, 90), C.coral, 5, { sh: .5, d: 4, pat: c => { c.strokeStyle = '#c9485c'; c.lineWidth = 2.6; for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(x - 30 + k * 25 + (r % 2) * 12, 58 + r * 21, 12, .1, Math.PI - .1); c.stroke(); } } });
  V(c, E(x + w / 2, 102, 24, 22), C.blue, 5); V(c, E(x + w / 2, 102, 16, 14), '#ffe9a0', 4); heart(c, x + w / 2, 102, 6, C.coral, 0);
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], i) => litWindow(c, x + 30 + a * 120, 176 + b * 102, 82, 76, i));
  V(c, R(x + 26, 390, 78, 92, [39, 39, 4, 4]), C.teal, 5); V(c, R(x + 48, 408, 34, 26, 13), '#ffe9a0', 4); ell(c, x + 92, 440, 4, 4, C.butter, 3); V(c, R(x + 48, 448, 34, 34, [17, 17, 2, 2]), C.cream, 4); ell(c, x + 65, 468, 4, 3.2, C.coral, 0); for (const [a, b] of [[-5, -5], [0, -7], [5, -5]]) ell(c, x + 65 + a, 468 + b, 1.7, 2, C.coral, 0);
  litWindow(c, x + 150, 386, 82, 62, 3);
  vine(c, x + 4, x + w - 4, 160, 9); 
  for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1; leaf(c, x + 8 + s * 3, 190 + k * 17, 24, Math.PI + s * .9, k % 3 ? C.leaf : C.leafD); leaf(c, x + w - 8 + s * 3, 186 + k * 20, 24, Math.PI + s * .9, k % 3 ? C.leafD : C.leaf); if (k % 3 === 1) { flower(c, x + 10, 200 + k * 17, 9, C.pink); flower(c, x + w - 6, 198 + k * 20, 9, C.pink); } }
  V(c, R(x + 14, 478, 102, 14, 5), C.terra, 4.6);
  for (const [bx, s] of [[574, 1], [876, 1.25], [930, .9]]) { c.save(); c.translate(bx, 484); c.scale(s, s); V(c, A.scallop(0, -20, 30, 24, 9), C.leafD, 4.8); flower(c, -10, -26, 7, C.pink); flower(c, 10, -16, 7, C.butter, C.coral); flower(c, 4, -34, 6, '#fff'); c.restore(); }
  const r = rng(77); for (let i = 0; i < 22; i++) { const gx = r() * W, gy = 498 + r() * 38; if (r() < .45) flower(c, gx, gy, 5.5, ['#fff', C.pink, C.butter][i % 3], C.gold, 2.4); else line(c, [[gx - 4, gy - 5], [gx, gy], [gx + 4, gy - 6]], 3, '#5da848'); }
}
export function roofTop(c, W, H) {
  V(c, R(700, 240, 74, 150, 5), C.coral, 5); V(c, R(690, 226, 94, 24, 7), C.terra, 5); line(c, [[702, 280], [772, 280]], 3); line(c, [[702, 316], [772, 316]], 3); line(c, [[736, 252], [736, 280]], 3); line(c, [[720, 280], [720, 316]], 3);
  const p = SVG('M-20 560L560 260L1000 480L1000 600L-20 600Z', 90);
  V(c, p, '#ee8f94', 5, { pat: c => { c.strokeStyle = '#cf6574'; c.lineWidth = 3; for (let r = 0; r < 14; r++) for (let k = -1; k < 26; k++) { c.beginPath(); c.arc(k * 40 + (r % 2) * 20, 270 + r * 24, 20, .1, Math.PI - .1); c.stroke(); } } });
  for (let k = 0; k < 9; k++) { leaf(c, 930 + k * 7, 448 + k * 5, 26, -.8 + k * .2, k % 2 ? C.leaf : C.leafD); } flower(c, 950, 440, 10, C.pink); flower(c, 930, 456, 8, C.butter, C.coral);
}
export function caveRoom(c, W, H) {
  c.fillStyle = C.cream; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 60) line(c, [[x, 0], [x, 420]], 3.4, '#efc79b');
  V(c, R(-10, 420, W + 20, 160, 0), C.wood, 5); for (const y of [452, 486]) line(c, [[0, y], [W, y]], 3, C.terra);
  A.glow(c, 480, 120, 340, 'rgba(255,232,170,.6)');
  line(c, [[480, 0], [480, 52]], 4); V(c, SVG('M462 54L498 54L522 92q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0q-7 8 -14 0Z', 30), C.teal, 4.8);
  vine(c, 0, 400, 6, 3); vine(c, 600, 960, 6, 8); A.bunting(c, 130, 420, 70);
  V(c, E(470, 452, 330, 24), C.lilac, 4.6, { matte: 1, d: 3 }); V(c, E(470, 452, 296, 17), '#e4d8f3', 3, { matte: 1, d: 2 }); A.plant(c, 455, 446, .8);
}
