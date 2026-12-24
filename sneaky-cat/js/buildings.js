// buildings.js: the approved house pictures, copied out of the game's street so the mockup never touches the game.
import * as A from './art.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, star, heart, txt, st, fs, leaf, flower, vine, dots, plaid, within, scallop, rng } = A;
const BASE = 436, G = 470;
const CREAM = C.cream, WOODD = C.terra, PINK = C.pink, MINT = C.mint, BUT = C.butter, LILAC = C.lilac, SKY = '#bfe0f4';
const SW = 480;
/* ---------- little things on the street ---------- */
function trampoline(c, p) { const { x, y, w } = p; for (const d of [10, w - 16]) line(c, [[x + d, y + 8], [x + d - 4, G]], 6); line(c, [[x + w / 2, y + 8], [x + w / 2, G]], 6); ell(c, x + w / 2, y + 5, w / 2 + 6, 11, '#5b9fd6', 5); ell(c, x + w / 2, y + 4, w / 2 - 10, 6, '#5c5470', 3); }
function bench(c, p) { const { x, y, w } = p; for (const d of [12, w - 20]) rr(c, x + d, y, 8, G - y, 3, '#6b6577', 4); rr(c, x + 4, y - 32, w - 8, 12, 5, '#efb891', 4.5); rr(c, x + 4, y - 16, w - 8, 10, 5, '#efb891', 4.5); rr(c, x, y, w, 12, 5, '#efb891', 4.5); }
function hay(c, p) { const bale = (x, y, w, h) => { rr(c, x, y, w, h, 10, '#ffe08a', 5); for (const d of [.28, .72]) line(c, [[x + w * d, y + 3], [x + w * d, y + h - 3]], 4, '#c9485c'); for (let k = 0; k < 5; k++) line(c, [[x + 10 + k * w / 5, y + 14 + (k % 2) * 14], [x + 20 + k * w / 5, y + 12 + (k % 2) * 14]], 2.5, '#d9a93f'); }; bale(p.x, p.y, p.w, G - p.y); bale(p.x + 32, p.y - 62, 66, 60); }
function castle(c, p) { const { x, y } = p, S = '#f3d9a0'; ell(c, x + 50, G, 74, 10, '#f3d9a0', 0); rr(c, x + 6, y, 88, G - y, 4, S, 4.5); for (let k = 0; k < 4; k++) rr(c, x + 6 + k * 24, y - 10, 15, 12, 2, S, 3.5); rr(c, x + 40, G - 28, 20, 28, [10, 10, 0, 0], '#e39a76', 3.5); line(c, [[x + 50, y - 4], [x + 50, y - 46]], 3.5); poly(c, [[x + 50, y - 46], [x + 74, y - 38], [x + 50, y - 30]], PINK, 3.5); }
function fountain(c, p) { const { x, y, w } = p; rr(c, x + w / 2 - 9, y - 40, 18, 44, 4, '#e8e4f2', 4); ell(c, x + w / 2, y - 42, 30, 9, '#e8e4f2', 4); rr(c, x, y, w, G - y, [6, 6, 22, 22], '#e8e4f2', 5); rr(c, x - 6, y - 2, w + 12, 13, 6, '#fff', 4.5); }
function hydrantBin(c, p) { const { x, y, w } = p; rr(c, x + 4, y + 8, w - 8, G - y - 8, 6, '#a9c7b6', 5); for (let d = 18; d < w - 10; d += 12) line(c, [[x + d, y + 22], [x + d, G - 8]], 3); rr(c, x, y, w, 14, 7, '#c9ddd1', 4.5); }
function streetLamp(c, x) { line(c, [[x, G - 6], [x, 214]], 8); rr(c, x - 13, G - 18, 26, 14, 4, '#6b6577', 4); rr(c, x - 16, 176, 32, 40, 9, '#fff3b0', 5); poly(c, [[x - 22, 178], [x + 22, 178], [x, 158]], '#6b6577', 4.5); }
function tree(c, x, y, s, f = C.leaf) { c.save(); c.translate(x, y); c.scale(s, s); V(c, SVG('M-12 0Q-8 -40 -12 -86L12 -86Q8 -40 14 0Z', 20), C.terraD, 5); V(c, scallop(0, -122, 74, 62, 11), f, 5, { d: 9 }); for (const [a, b, k] of [[-40, -128, 0], [-8, -158, 1], [34, -140, 2], [14, -106, 0], [-28, -92, 2], [48, -104, 1]]) flower(c, a, b, 8, [PINK, '#fff', BUT][k], C.gold, 3); c.restore(); }
function bush(c, x, y, s, f = C.leafD) { c.save(); c.translate(x, y); c.scale(s, s); V(c, scallop(0, -20, 44, 27, 10), f, 4.8); flower(c, -18, -24, 7, PINK, BUT, 3); flower(c, 6, -34, 7, '#fff', C.gold, 3); flower(c, 22, -14, 7, BUT, C.coral, 3); c.restore(); }
function mailbox(c, x, n, f) { rr(c, x - 4, G - 56, 8, 50, 2, WOODD, 4); rr(c, x - 24, G - 84, 48, 30, [15, 15, 4, 4], f, 4.5); txt(c, String(n), x, G - 67, 18, INK, 'center', 700); line(c, [[x + 26, G - 70], [x + 26, G - 90]], 3.5); poly(c, [[x + 26, G - 90], [x + 38, G - 85], [x + 26, G - 80]], '#ec5a68', 3); }

/* ---------- house pictures: drawn in a 480 x 450 box, middle 240, ground at BASE ---------- */
const X = SW / 2;
function win(c, x, y, w, h, lit, f = C.blue) {
  V(c, R(x, y, w, h, [w / 3, w / 3, 6, 6]), f, 4.8); const p = R(x + 7, y + 7, w - 14, h - 13, [w / 4, w / 4, 3, 3]); V(c, p, lit ? '#ffe9a0' : '#7378b0', 3.8, { matte: 1 });
  c.save(); c.clip(p); for (const m of [-1, 1]) V(c, E(x + w / 2 + m * w * .44, y + 8, w * .27, h * .6), lit ? C.coral : '#8a84bd', 3.6, { pat: within(x, y - 30, w, h + 40, dots('rgba(255,255,255,.7)', 9, 1.4)) }); c.restore();
  line(c, [[x + w / 2, y + 9], [x + w / 2, y + h - 8]], 3); V(c, R(x - 5, y + h - 6, w + 10, 10, 4), C.white, 4);
}
function flowerbox(c, x, y, w) { for (let k = 0, d = 8; d < w - 2; d += 13, k++) { leaf(c, x + d, y + 3, 17, (k % 3 - 1) * .5, k % 2 ? C.leaf : C.leafD, 3.2); if (k % 2) flower(c, x + d, y - 9, 6.5, [PINK, BUT, '#fff', C.coral][(k >> 1) % 4], C.gold, 2.6); } rr(c, x, y, w, 13, 4, WOODD, 4); }
function ivy(c, x, y, n, seed = 3) { const r = rng(seed * 77 + 5); for (let k = 0; k < n; k++) { const m = k % 2 ? 1 : -1; leaf(c, x + m * 3, y + k * 14, 23, Math.PI + m * (.6 + r() * .6), r() < .5 ? C.leaf : C.leafD, 3.6); if (k % 4 === 2) flower(c, x + 5, y + k * 14 + 8, 8, PINK, BUT, 2.8); } }
function door(c, f, frame = CREAM, h = 124) { rr(c, X - 44, BASE - h, 88, h, [44, 44, 0, 0], frame, 5); rr(c, X - 34, BASE - h + 10, 68, h - 10, [34, 34, 0, 0], f, 4.5); ell(c, X + 24, BASE - 64, 4, 4, BUT, 2.5); heart(c, X, BASE - h + 36, 8, CREAM, 3); rr(c, X - 24, BASE - 46, 48, 46, [24, 24, 3, 3], CREAM, 4.5); rr(c, X - 16, BASE - 37, 32, 37, [16, 16, 2, 2], '#6b5a7a', 3.5); ell(c, X, BASE - 19, 6, 5, PINK, 0); for (const d of [-8, -3, 3, 8]) ell(c, X + d, BASE - 27 + (Math.abs(d) > 5 ? 3 : 0), 2.4, 2.8, PINK, 0); }
function shingles(c, pts, f, lineCol, step = 21) {
  const p = A.PG(pts); p.s = 60; const ys = pts.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  V(c, p, f, 5.4, { sh: .6, d: 5, pat: c => { c.strokeStyle = lineCol; c.lineWidth = 2.6; for (let y = y0 + 4, r = 0; y < y1 + step; y += step, r++) for (let x = -10 + (r % 2) * 13; x < SW + 20; x += 26) { c.beginPath(); c.arc(x, y, 13, .1, Math.PI - .1); c.stroke(); } } });
  const l = Math.min(...pts.map(q => q[0])), w = Math.max(...pts.map(q => q[0])) - l, n = Math.round(w / 26), sw = w / n; let d = `M${l} ${y1 - 6}L${l + w} ${y1 - 6}L${l + w} ${y1}`; for (let k = 0; k < n; k++) d += `q${-sw / 2} 17 ${-sw} 0`; V(c, SVG(d + 'Z', 14), f, 4.6);
}

const FACADE = {
  family(c, lit) {
    rr(c, 70, 206, 340, BASE - 206, 6, '#fde3b8', 5.5); for (let y = 228; y < BASE; y += 22) line(c, [[74, y], [406, y]], 2, '#efc79b');
    rr(c, 330, 92, 40, 76, 4, '#f0a58f', 5); rr(c, 324, 84, 52, 14, 4, CREAM, 4.5);
    shingles(c, [[44, 212], [140, 104], [340, 104], [436, 212]], '#ec7180', '#c9485c');
    poly(c, [[176, 190], [240, 118], [304, 190]], '#fde3b8', 5); win(c, 214, 146, 52, 42, lit);
    win(c, 94, 236, 74, 66, lit); win(c, 312, 236, 74, 66, lit); flowerbox(c, 90, 304, 82); flowerbox(c, 308, 304, 82);
    win(c, 94, 344, 74, 60, lit); win(c, 312, 344, 74, 60, lit); door(c, C.teal); vine(c, 78, 404, 222, 9); ivy(c, 80, 240, 11); ivy(c, 402, 240, 8, 5);
    // a kid's drawing and a kite stuck on the roof
    poly(c, [[112, 96], [134, 72], [150, 100], [128, 122]], BUT, 4); line(c, [[128, 122], [116, 140], [130, 150]], 3);
  },
  grandma(c, lit) {
    rr(c, 84, 250, 312, BASE - 250, 8, '#fbdfe2', 5.5); for (let k = 0; k < 9; k++) { const x = 104 + (k * 83) % 270, y = 268 + (k * 47) % 140; rr(c, x, y, 26, 11, 4, '#f3c3cb', 0); }
    rr(c, 110, 116, 40, 80, 4, '#d9b6a4', 5); rr(c, 104, 108, 52, 14, 4, CREAM, 4.5); for (const [a, b, r] of [[132, 88, 10], [146, 66, 13], [136, 42, 9]]) { c.globalAlpha = .8; ell(c, a, b, r, r * .85, '#fff', 3); c.globalAlpha = 1; }
    shingles(c, [[48, 262], [100, 178], [180, 132], [300, 132], [380, 178], [432, 262]], '#a98fd4', '#8468b4');
    ell(c, X, 200, 34, 34, CREAM, 5); ell(c, X, 200, 24, 24, lit ? '#ffe58f' : '#7378b0', 4); line(c, [[X, 176], [X, 224]], 3); line(c, [[X - 24, 200], [X + 24, 200]], 3);
    win(c, 104, 290, 76, 72, lit); win(c, 300, 290, 76, 72, lit); for (const x of [104, 300]) { c.beginPath(); c.moveTo(x + 8, 298); c.quadraticCurveTo(x + 24, 318, x + 8, 340); c.closePath(); fs(c, PINK, 3); c.beginPath(); c.moveTo(x + 68, 298); c.quadraticCurveTo(x + 52, 318, x + 68, 340); c.closePath(); fs(c, PINK, 3); } flowerbox(c, 98, 364, 88); flowerbox(c, 294, 364, 88);
    door(c, C.coral); vine(c, 92, 390, 272, 4, BUT); ivy(c, 92, 288, 9, 8); ivy(c, 390, 288, 8, 2); bush(c, 74, BASE, .8, C.leaf); bush(c, 410, BASE, .8, C.leaf);
    // garden gnome
    ell(c, 432, BASE - 12, 11, 12, '#5b9fd6', 3.5); ell(c, 432, BASE - 28, 10, 9, '#ffe3cf', 3.5); poly(c, [[421, BASE - 32], [443, BASE - 32], [434, BASE - 60]], '#ec5a68', 3.5); poly(c, [[423, BASE - 25], [441, BASE - 25], [432, BASE - 8]], '#fff', 3);
  },
  farm(c, lit) {
    rr(c, 372, 190, 62, BASE - 190, 6, '#d7dbe8', 5); for (let y = 220; y < BASE; y += 34) line(c, [[374, y], [432, y]], 3, '#aab0c8'); c.beginPath(); c.arc(403, 192, 31, Math.PI, 0); c.closePath(); fs(c, '#ff9f8f', 5);
    poly(c, [[70, BASE], [70, 252], [104, 170], [216, 100], [328, 170], [362, 252], [362, BASE]].map(([a, b]) => [a + 24, b]), '#e2606c', 5.5);
    for (let x = 118; x < 386; x += 24) line(c, [[x, 262], [x, BASE - 4]], 2, '#c04a58');
    c.beginPath(); [[82, 262], [122, 166], [240, 92], [358, 166], [398, 262]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); st(c, 22); c.strokeStyle = CREAM; c.lineWidth = 12; c.stroke();
    rr(c, 204, 176, 72, 64, 6, CREAM, 5); rr(c, 212, 184, 56, 48, 3, lit ? '#ffe58f' : '#7378b0', 3.5); line(c, [[212, 184], [268, 232]], 4); line(c, [[268, 184], [212, 232]], 4);
    win(c, 118, 290, 60, 56, lit); win(c, 302, 290, 60, 56, lit); door(c, C.gold); ivy(c, 98, 300, 9, 6); ivy(c, 384, 330, 6, 4);
    line(c, [[X, 92], [X, 48]], 4.5); line(c, [[X - 22, 66], [X + 22, 66]], 3.5); ell(c, X, 40, 13, 9, '#fff', 3.5); poly(c, [[X + 8, 36], [X + 20, 28], [X + 16, 42]], '#fff', 3); poly(c, [[X - 12, 38], [X - 22, 42], [X - 12, 45]], '#ffc36b', 2.5); ell(c, X - 6, 30, 4, 4, '#ec5a68', 2.5);
    for (const [a, r] of [[84, 17], [114, 13]]) { ell(c, a, BASE - r * .8, r, r * .85, '#f2a05a', 4); line(c, [[a, BASE - r * 1.6], [a + 3, BASE - r * 2]], 4, '#5aa15a'); }
  },
  beach(c, lit) {
    ell(c, X, BASE + 4, 220, 16, '#f7e2b0', 0);
    for (const x of [104, 164, 306, 366]) rr(c, x, 356, 14, BASE - 356, 3, '#e6c49a', 4.5);
    rr(c, 90, 206, 300, 152, 6, '#a9dcdc', 5.5); for (let x = 112; x < 388; x += 22) line(c, [[x, 210], [x, 354]], 2, '#83c4c6');
    shingles(c, [[62, 212], [150, 122], [330, 122], [418, 212]], C.butter, '#dfae4c');
    win(c, 110, 238, 78, 74, lit); win(c, 292, 238, 78, 74, lit);
    rr(c, 72, 350, 336, 14, 5, '#fff', 4.5); for (let x = 84; x < 196; x += 18) line(c, [[x, 322], [x, 350]], 4, '#fff'), line(c, [[x + 210, 322], [x + 210, 350]], 4, '#fff'); line(c, [[78, 322], [198, 322]], 5); line(c, [[284, 322], [402, 322]], 5);
    door(c, C.coral, '#fff', 130); vine(c, 100, 380, 228, 7, C.coral);
    ell(c, X, 176, 26, 26, '#ec7180', 5); ell(c, X, 176, 13, 13, '#fff1c9', 4); for (const a of [.8, 2.35, 3.95, 5.5]) line(c, [[X + Math.cos(a) * 14, 176 + Math.sin(a) * 14], [X + Math.cos(a) * 24, 176 + Math.sin(a) * 24]], 7, '#fff');
    c.save(); c.translate(424, BASE - 62); c.rotate(.1); ell(c, 0, 0, 17, 64, PINK, 5); line(c, [[0, -60], [0, 60]], 4, '#fff'); star(c, 0, -20, 9, BUT, 3); c.restore();
    c.beginPath(); c.moveTo(42, BASE); c.quadraticCurveTo(60, 330, 40, 270); st(c, 18); c.strokeStyle = '#d9b07a'; c.lineWidth = 9; c.stroke(); for (const r of [-2.7, -2.1, -1.2, -.5, .1]) { c.save(); c.translate(40, 268); c.rotate(r); ell(c, 26, 0, 28, 10, '#8fd8a8', 4); c.restore(); } ell(c, 40, 274, 7, 7, '#cc7a5a', 3);
  },
  fancy(c, lit) {
    rr(c, 56, 196, 368, BASE - 196, 4, '#f7f3ff', 5.5); rr(c, 48, 180, 384, 22, 5, '#fff', 5);
    poly(c, [[134, 182], [X, 96], [346, 182]], '#fff', 5.5); ell(c, X, 152, 17, 17, BUT, 4.5); heart(c, X, 152, 8, PINK, 2.5);
    for (const x of [82, 366]) { rr(c, x - 22, 124, 76, 58, [38, 38, 0, 0], C.peri, 5); line(c, [[x + 16, 124], [x + 16, 98]], 4); poly(c, [[x + 16, 98], [x + 36, 105], [x + 16, 112]], BUT, 3.5); }
    for (const x of [76, 336]) { win(c, x, 222, 68, 70, lit); win(c, x, 326, 68, 76, lit); poly(c, [[x - 5, 222], [x + 34, 206], [x + 73, 222]], C.peri, 4); }
    for (const x of [158, 298]) { rr(c, x, 206, 24, BASE - 218, 3, '#fff', 5); line(c, [[x + 8, 214], [x + 8, BASE - 20]], 2, '#d5cdec'); line(c, [[x + 16, 214], [x + 16, BASE - 20]], 2, '#d5cdec'); rr(c, x - 6, 198, 36, 13, 4, BUT, 4); rr(c, x - 6, BASE - 14, 36, 14, 4, BUT, 4); }
    win(c, 204, 214, 72, 76, lit); door(c, '#8f7fd0', BUT); vine(c, 66, 158, 212, 3); vine(c, 322, 416, 212, 6);
    for (const x of [30, 450]) { rr(c, x - 14, BASE - 24, 28, 24, 4, '#ffb7c5', 4); line(c, [[x, BASE - 24], [x, BASE - 40]], 5); ell(c, x, BASE - 58, 23, 21, '#8ed0a0', 4.5); ell(c, x, BASE - 92, 17, 16, '#8ed0a0', 4.5); ell(c, x, BASE - 118, 11, 11, '#8ed0a0', 4); }
  },
  tower(c, lit) {   // twelve little floors, so tall that the top pokes into the clouds
    rr(c, 132, 38, 216, BASE - 38, 6, C.cream, 5.5);
    const cols = [PINK, MINT, BUT, SKY, LILAC, '#ffc9a3'];
    for (let f = 0; f < 11; f++) { const y = BASE - 126 - 24 - f * 24; rr(c, 135, y, 210, 24, 0, cols[f % 6], 0); line(c, [[135, y], [345, y]], 3); for (let k = 0; k < 5; k++) { const on = lit && (k * 3 + f * 5) % 4; rr(c, 146 + k * 40, y + 6, 26, 15, 3, on ? '#ffe58f' : '#7378b0', 3); if ((k + f * 2) % 5 === 0) { rr(c, 143 + k * 40, y + 19, 32, 6, 2, '#fff', 2.5); } } }
    rr(c, 122, 28, 236, 20, 5, '#fff', 5); rr(c, 288, 2, 40, 27, 4, '#e39a76', 4); poly(c, [[282, 4], [308, -14], [334, 4]], '#cc7a5a', 4); line(c, [[170, 28], [170, 4]], 4); ell(c, 170, 4, 5, 5, '#ec5a68', 3);
    line(c, [[196, 26], [276, 16]], 2.5); [[212, PINK], [236, MINT], [256, BUT]].forEach(([x, f]) => rr(c, x, 21 - (x - 196) * .1, 13, 13, 2, f, 2.5));
    rr(c, 132, BASE - 126, 216, 126, 0, '#f0a58f', 5); for (const x of [146, 290]) win(c, x, BASE - 98, 46, 58, lit); door(c, C.teal, CREAM, 112); ivy(c, 138, 318, 7, 9); ivy(c, 342, 318, 7, 4);
    c.beginPath(); for (let k = 0; k < 6; k++) { const x = 180 + k * 20; c.moveTo(x, BASE - 122); c.lineTo(x + 20, BASE - 122); c.lineTo(x + 20, BASE - 110); c.quadraticCurveTo(x + 10, BASE - 98, x, BASE - 110); c.closePath(); } fs(c, PINK, 3.5);
  },
};

function padlock(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.beginPath(); c.arc(0, -22, 15, Math.PI, 0); c.lineTo(15, -8); c.moveTo(-15, -22); c.lineTo(-15, -8); st(c, 12); c.strokeStyle = '#d7dbe8'; c.lineWidth = 5; c.stroke(); rr(c, -25, -12, 50, 42, 11, '#ffd23f', 5); ell(c, -8, 5, 3, 3.6, INK, 0); ell(c, 8, 5, 3, 3.6, INK, 0); c.beginPath(); c.arc(0, 11, 4, .3, Math.PI - .3); st(c, 2.5); ell(c, -15, 11, 4, 2.5, A.BL, 0); ell(c, 15, 11, 4, 2.5, A.BL, 0); c.restore(); }
function cave(c) {
    // garage: the Cave
    rr(c, 60, 230, 380, BASE - 230, 6, '#fbe3bd', 5.5); for (let y = 254; y < BASE; y += 24) line(c, [[64, y], [436, y]], 2, '#efc79b');
    poly(c, [[34, 238], [250, 134], [466, 238]], C.teal, 5.5); for (let k = 1; k < 4; k++) line(c, [[34 + k * 54 + 16, 238 - k * 26 + 14], [466 - k * 54 - 16, 238 - k * 26 + 14]], 2.5, '#3d9094');
    rr(c, 94, 262, 312, BASE - 262, [10, 10, 0, 0], CREAM, 5); rr(c, 106, 274, 288, BASE - 274, [6, 6, 0, 0], '#7a6684', 4.5);
    c.save(); c.beginPath(); c.rect(108, 276, 284, BASE - 277); c.clip(); A.glow(c, 250, 330, 190, 'rgba(255,225,150,.75)'); c.restore();
    for (let k = 0; k < 3; k++) { rr(c, 106, 274 + k * 11, 288, 12, 3, '#fff', 3.5); }
    rr(c, 262, 344, 116, 8, 3, WOODD, 3.5); rr(c, 262, 396, 116, 8, 3, WOODD, 3.5);
    rr(c, 122, 372, 122, BASE - 372, 5, '#e8b27a', 5); poly(c, [[122, 372], [106, 350], [170, 350], [180, 372]], '#efb891', 4.5); poly(c, [[244, 372], [258, 350], [200, 350], [190, 372]], '#efb891', 4.5); rr(c, 134, 366, 98, 15, 7, PINK, 4); txt(c, 'CAVE', 183, 408, 22, '#8a5a3a', 'center', 700);
    rr(c, 168, 178, 164, 40, 12, CREAM, 5); txt(c, 'THE CAVE', 250, 199, 23, INK, 'center', 700); vine(c, 66, 434, 246, 5); ivy(c, 74, 262, 11, 2); ivy(c, 428, 262, 9, 7);
}
export { FACADE, cave, padlock, tree, bush, trampoline, fountain, flowerbox, win, ivy };
