// cozy.js: the cozy coloring-book look. Brush kit, characters and furniture. All original art, drawn with canvas.
// The look: thin warm maroon outlines, a darker "second marker" shade on the lower right of every shape,
// a small white gloss line on the upper left, and patterns (dots, plaid, scallops) on fabric.
export const INK = '#4a2027', BL = '#f59a9c';
export const PI2 = Math.PI * 2;
const LW = 0.66;                        // old line weights are scaled down to the thinner cozy outline
export const C = {
  cream: '#fdf1d0', peach: '#f9cfae', terra: '#e39a76', terraD: '#cc7a5a', wood: '#efb891', coral: '#ec7180', pink: '#f6a9ba', blush: '#fbd0d8',
  butter: '#fbd97c', gold: '#f2b655', teal: '#4fa9ad', mint: '#a9dcc6', sky: '#9fd0ee', blue: '#5b9fd6', peri: '#a7abdc', lilac: '#cdbbe6', leaf: '#7fc561', leafD: '#3f9c62', white: '#fffdf8',
};

/* ---------- brush kit ---------- */
const shadeCache = {};
export function shade(hex, k = 1) {
  const key = hex + k; if (shadeCache[key]) return shadeCache[key];
  let h = hex.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join('');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let m = mx - mn < 26 && mx > 215 ? [.92, .86, .9] : b > r ? [.78, .84, .93] : g > r ? [.7, .86, .74] : [.94, .77, .72];
  m = m.map(v => 1 - (1 - v) * k);
  return shadeCache[key] = `rgb(${r * m[0] | 0},${g * m[1] | 0},${b * m[2] | 0})`;
}
export function R(x, y, w, h, r = 8) { const p = new Path2D(); p.roundRect(x, y, w, h, r); p.s = Math.min(w, h); p.len = w * .5; return p; }
export function E(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, Math.PI, Math.PI * 3); p.s = Math.min(rx, ry) * 2; p.len = (rx + ry) * .62; return p; }
export function PG(pts) { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); p.s = 14; p.len = 0; return p; }
export function SVG(d, s = 20, len = 0) { const p = new Path2D(d); p.s = s; p.len = len; return p; }
const ink = (c, lw, col = INK) => { c.lineWidth = lw * LW; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round'; };
// V: one finished shape = flat color + shade + gloss + optional pattern + outline
export function V(c, p, f, lw = 5, o = {}) {
  if (f) { c.fillStyle = f; c.fill(p); }
  if (f && f[0] === '#' && lw && p.s >= 9 && !o.flat) {
    c.save(); c.clip(p); const ga = c.globalAlpha;
    if (o.pat) o.pat(c);
    const d = o.d ?? Math.min(9, Math.max(1.8, p.s * .11));
    for (const [k, a] of [[1, .8], [2.1, .3]]) {
      const q = new Path2D(); q.rect(-9000, -9000, 18000, 18000); q.addPath(p, new DOMMatrix([1, 0, 0, 1, -d * k * .8, -d * k]));
      c.globalAlpha = ga * a * (o.sh ?? 1); c.fillStyle = shade(f); c.fill(q, 'evenodd');
    }
    if (p.len && !o.matte) {
      const g = Math.min(6, 2.6 + p.s * .035), q = new Path2D(); q.addPath(p, new DOMMatrix([1, 0, 0, 1, g, g]));
      c.globalAlpha = ga * .75; c.strokeStyle = '#fff'; c.lineWidth = Math.min(2.6, 1.1 + p.s * .018); c.lineCap = 'round'; c.setLineDash([p.len, 6, 3, 9999]); c.stroke(q); c.setLineDash([]);
    }
    c.restore();
  }
  if (lw) { ink(c, lw, o.ink); c.stroke(p); }
}
export const st = (c, lw) => { ink(c, lw); c.stroke(); };
export const fs = (c, f, lw = 5) => {      // for free-form current paths: soft shaded edge
  if (f) { c.fillStyle = f; c.fill(); if (f[0] === '#' && lw) { c.save(); c.clip(); c.globalAlpha = .35; c.strokeStyle = shade(f); c.lineWidth = 12; c.stroke(); c.restore(); } }
  if (lw) st(c, lw);
};
export const ell = (c, x, y, rx, ry, f, lw = 5) => V(c, E(x, y, rx, ry), f, lw);
export const rr = (c, x, y, w, h, r, f, lw = 5) => V(c, R(x, y, w, h, r), f, lw);
export const poly = (c, p, f, lw = 5) => V(c, PG(p), f, lw);
export const line = (c, p, lw = 4, col = INK) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = lw * (col === INK ? LW : .8); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
const curve = (c, d, lw = 4, col = INK) => { ink(c, lw, col); c.stroke(new Path2D(d)); };
function tube(c, d, col, w, lw = 5, tip) {
  const p = new Path2D(d); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = INK; c.lineWidth = w + lw * LW * 2; c.stroke(p);
  c.strokeStyle = shade(col); c.lineWidth = w; c.stroke(p);
  c.save(); c.translate(-w * .1, -w * .1); c.strokeStyle = col; c.lineWidth = w * .74; c.stroke(p); c.restore();
  if (tip) { c.save(); c.setLineDash([w * .22, w * .75]); c.lineCap = 'butt'; c.strokeStyle = tip; c.lineWidth = w; c.stroke(p); c.restore(); }
}
export function heart(c, x, y, s, f, lw = 3) { const p = SVG(`M${x} ${y + s * .9}C${x - s * 1.6} ${y - s * .1} ${x - s * .7} ${y - s * 1.2} ${x} ${y - s * .35}C${x + s * .7} ${y - s * 1.2} ${x + s * 1.6} ${y - s * .1} ${x} ${y + s * .9}Z`, s * 1.4); V(c, p, f, lw); }
export function star(c, x, y, r, f, lw = 4) {   // puffy star
  let d = ''; const pt = (k, q) => { const a = -Math.PI / 2 + k * Math.PI / 5; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; };
  for (let k = 0; k < 10; k += 2) { const [ax, ay] = pt(k - .28, r * .9), [tx, ty] = pt(k, r * 1.14), [bx, by] = pt(k + .28, r * .9), [ix, iy] = pt(k + 1, r * .58); d += `${k ? 'L' : 'M'}${ax} ${ay}Q${tx} ${ty} ${bx} ${by}L${ix} ${iy}`; }
  V(c, SVG(d + 'Z', r * 1.3), f, lw);
}
export function twinkle(c, x, y, s, col = '#fff', a = .9) { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(1.2, s * .2); c.beginPath(); c.moveTo(x, y - s); c.lineTo(x, y - s * .3); c.moveTo(x, y + s); c.lineTo(x, y + s * .3); c.moveTo(x - s, y); c.lineTo(x - s * .3, y); c.moveTo(x + s, y); c.lineTo(x + s * .3, y); c.stroke(); c.restore(); }
export function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export function sparkles(c, w, h, n) {
  const r = rng(11);
  for (let i = 0; i < n * 2; i++) { const x = r() * w, y = r() * h, k = r(); if (k < .4) twinkle(c, x, y, 5 + r() * 8); else if (k < .85) ell(c, x, y, 1.5 + r() * 2, 1.5 + r() * 2, 'rgba(255,255,255,.8)', 0); else star(c, x, y, 7, C.butter, 3); }
}
// patterns
export const dots = (col, step = 14, r = 2) => c => { c.fillStyle = col; const t = c.__b || [-400, -400, 800, 800]; for (let y = t[1], i = 0; y < t[1] + t[3]; y += step * .8, i++) for (let x = t[0] + (i % 2) * step / 2; x < t[0] + t[2]; x += step) { c.beginPath(); c.arc(x, y, r, 0, PI2); c.fill(); } };
export const within = (x, y, w, h, f) => c => { c.__b = [x, y, w, h]; f(c); c.__b = null; };
export const plaid = (col, step = 16, w = 5) => c => { const t = c.__b || [-400, -400, 800, 800]; c.fillStyle = col; for (let x = t[0] + step / 2; x < t[0] + t[2]; x += step) c.fillRect(x, t[1], w, t[3]); for (let y = t[1] + step / 2; y < t[1] + t[3]; y += step) c.fillRect(t[0], y, t[2], w); };
export function scallop(x, y, rx, ry, n) { let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * PI2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; if (!i) d = `M${px} ${py}`; else { const m = (i - .5) / n * PI2; d += `Q${x + Math.cos(m) * rx * 1.13} ${y + Math.sin(m) * ry * 1.13} ${px} ${py}`; } } return SVG(d + 'Z', Math.min(rx, ry)); }

/* ---------- plants ---------- */
export function leaf(c, x, y, len, a, col = C.leaf, lw = 4) {
  c.save(); c.translate(x, y); c.rotate(a); const w = len * .36;
  V(c, SVG(`M0 0C${w * 1.5} ${-len * .2} ${w * 1.2} ${-len * .75} 0 ${-len}C${-w * 1.2} ${-len * .75} ${-w * 1.5} ${-len * .2} 0 0Z`, w * 1.8), col, lw);
  curve(c, `M0 ${-len * .1}Q${len * .06} ${-len * .5} 0 ${-len * .78}`, 2.2, shade(shadeHex(col), 1)); c.restore();
}
function shadeHex(col) { return col === C.leafD ? '#2f7f50' : '#5da848'; }
export function flower(c, x, y, r, col = C.pink, mid = C.butter, lw = 3) {
  let d = ''; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - .5) * PI2 / 5, b = a + PI2 / 5, m = (a + b) / 2, q = r * .62; if (!k) d = `M${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; d += `C${x + Math.cos(m - .55) * r * 1.35} ${y + Math.sin(m - .55) * r * 1.35} ${x + Math.cos(m + .55) * r * 1.35} ${y + Math.sin(m + .55) * r * 1.35} ${x + Math.cos(b) * q} ${y + Math.sin(b) * q}`; }
  V(c, SVG(d + 'Z', r * 1.5), col, lw); ell(c, x, y, r * .26, r * .26, mid, lw > 2 ? 2 : 0);
}
// a leafy garland hanging along the ceiling
export function vine(c, x0, x1, y, seed = 5, fl = C.pink, drop = 0) {
  const r = rng(seed * 991 + 7), n = Math.round((x1 - x0) / 15), L = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, yy = y + Math.sin(t * Math.PI) * 10 + (r() - .5) * 14; L.push([x, yy, 24 + r() * 13, Math.PI + (r() - .5) * 2.3, r() < .5 ? C.leaf : C.leafD]); }
  for (let i = 0; i < drop; i++) { const s = i % 2 ? 1 : -1; L.push([x0 + 12 + s * 5 + Math.sin(i * .7) * 6, y + 14 + i * 14, 25 - i * .5, Math.PI + s * .9 * (1 + (r() - .5) * .4), r() < .5 ? C.leaf : C.leafD]); }
  L.forEach(l => leaf(c, l[0], l[1], l[2], l[3], l[4]));
  for (let i = 0; i < n / 3.4; i++) flower(c, x0 + r() * (x1 - x0), y + 14 + r() * 14, 10 + r() * 3, fl);
}
export function pot(c, w, h, col, face = true) {
  V(c, SVG(`M${-w} ${-h}L${w} ${-h}L${w * .74} -4Q${w * .72} 0 ${w * .6} 0L${-w * .6} 0Q${-w * .72} 0 ${-w * .74} -4Z`, w), col, 4.8);
  rr(c, -w * 1.14, -h - 7, w * 2.28, 14, 6, col, 4.8);
  if (face && w > 20) { ell(c, -7, -h * .5, 1.8, 2.2, INK, 0); ell(c, 7, -h * .5, 1.8, 2.2, INK, 0); curve(c, `M-3 ${-h * .42}Q0 ${-h * .32} 3 ${-h * .42}`, 2.4); ell(c, -13, -h * .4, 3.6, 2.6, 'rgba(255,255,255,.5)', 0); ell(c, 13, -h * .4, 3.6, 2.6, 'rgba(255,255,255,.5)', 0); }
}
export function plant(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  [[-12, -44, 50, -.95, C.leafD], [12, -44, 50, .95, C.leafD], [-6, -44, 62, -.45, C.leaf], [8, -44, 60, .5, C.leaf], [0, -44, 66, 0, C.leafD]].forEach(l => leaf(c, ...l, 4.6));
  pot(c, 25, 42, C.coral); c.restore();
}
export function bigPlant(c, x, y, s = 1, dug) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const all = [[-14, -76, 66, -1.1, C.leafD], [14, -76, 66, 1.1, C.leafD], [-10, -78, 80, -.62, C.leaf], [10, -78, 80, .62, C.leaf], [-4, -78, 88, -.2, C.leafD], [6, -78, 86, .25, C.leaf]];
  if (dug) { ell(c, 50, -6, 36, 11, '#a8734f', 4); ell(c, 74, -14, 11, 7, '#a8734f', 3.5); c.save(); c.translate(-46, -2); c.rotate(-1.35); all.slice(2).forEach(l => leaf(c, l[0], l[1] + 76, l[2], l[3], l[4], 4.6)); c.restore(); }
  else { all.forEach(l => leaf(c, ...l, 4.6)); flower(c, -26, -118, 11, C.pink); flower(c, 24, -134, 10, C.butter, C.coral); }
  pot(c, 34, 72, C.blue); if (dug) ell(c, 0, -78, 28, 5, '#a8734f', 3); c.restore();
}

/* ---------- cats ---------- */
export const CATS = {
  leader:   { fur: '#f8ab5c', belly: '#fff3dc', ear: '#f59aa0', stripe: '#dd7f38', band: '#e9505f' },
  follower: { fur: '#bcc3dc', belly: '#f7f5fc', ear: '#f59aa0', stripe: '#8890b6' },
  stuck:    { fur: '#fffaf2', belly: '#ffffff', ear: '#f59aa0', patch: '#6b4a4a' },
  midnight: { fur: '#7d7494', belly: '#c4bbd6', ear: '#f59aa0', stripe: '#5d5575' },
};
const headPath = (x, y, w, h) => SVG(`M${x - w} ${y + h * .22}C${x - w} ${y - h * .72} ${x - w * .58} ${y - h} ${x} ${y - h}C${x + w * .58} ${y - h} ${x + w} ${y - h * .72} ${x + w} ${y + h * .22}C${x + w} ${y + h * .82} ${x + w * .58} ${y + h} ${x} ${y + h}C${x - w * .58} ${y + h} ${x - w} ${y + h * .82} ${x - w} ${y + h * .22}Z`, h * 2, w * .8);
const earPath = (ax, ay, tx, ty, bx, by) => { const m = (a, b, t) => a + (b - a) * t; return SVG(`M${ax} ${ay}L${m(ax, tx, .8)} ${m(ay, ty, .8)}Q${tx} ${ty} ${m(bx, tx, .8)} ${m(by, ty, .8)}L${bx} ${by}Z`, 16); };
// A cat's whole head. w = half width. look = -1..1 turns the face.
function catHead(c, x, y, w, o, mood = 'happy', look = 0, back = 0) {
  const h = w * .8, k = w / 36, fx = x + look * w * .24, t = performance.now() / 1000;
  for (const s of [-1, 1]) {
    const sx = s * (1 - look * s * .1);
    V(c, earPath(x + sx * w * .86, y - h * .3, x + sx * w * (.84 + back * .3), y - h * (1.62 - back * .5), x + sx * w * .2, y - h * .86), o.patch && s < 0 ? o.patch : o.fur, 5.4 * k);
    c.save(); c.globalAlpha = .95; V(c, earPath(x + sx * w * .74, y - h * .5, x + sx * w * (.77 + back * .28), y - h * (1.36 - back * .5), x + sx * w * .36, y - h * .84), o.ear, 0); c.restore();
  }
  const hp = headPath(x, y, w, h);
  V(c, hp, o.fur, 5.6 * k, { pat: c => {
    if (o.patch) { V(c, E(x - w * .72, y - h * .62, w * .62, h * .66, .3), o.patch, 0); }
    if (o.stripe) {
      c.fillStyle = o.stripe; const S = (d) => c.fill(new Path2D(d));
      for (const [dx, l] of [[-9, 11], [0, 15], [9, 11]]) S(`M${fx + (dx - 2.8) * k} ${y - h - 2}L${fx + (dx + 2.8) * k} ${y - h - 2}Q${fx + (dx + 1.6) * k} ${y - h + l * .7 * k} ${fx + dx * .9 * k} ${y - h + l * k}Q${fx + (dx - 1.6) * k} ${y - h + l * .7 * k} ${fx + (dx - 2.8) * k} ${y - h - 2}Z`);
      for (const s of [-1, 1]) for (const yy of [2, 11]) S(`M${x + s * (w + 2)} ${y + (yy - 2.4) * k}L${x + s * (w + 2)} ${y + (yy + 2.8) * k}Q${x + s * (w - 6 * k)} ${y + (yy + 1.4) * k} ${x + s * (w - 9 * k)} ${y + yy * k}Z`);
    }
    c.fillStyle = o.belly; c.beginPath(); c.ellipse(fx, y + h * .56, w * .36, h * .36, 0, 0, PI2); c.fill();
  } });
  // big round blush, wide-set shiny eyes, tiny nose
  const ey = y + h * .16, ex = w * .45;
  c.save(); c.clip(hp); for (const s of [-1, 1]) ell(c, fx + s * w * .69, y + h * .5, 6.2 * k, 5 * k, BL, 0); c.restore();
  const blink = mood !== 'sad' && (t + x * .01) % 4.2 < .13;
  for (const s of [-1, 1]) {
    const px = fx + s * ex;
    if (mood === 'sleep' || blink) curve(c, `M${px - 5 * k} ${ey}Q${px} ${ey + 5 * k} ${px + 5 * k} ${ey}`, 4 * k);
    else { ell(c, px, ey, 4.6 * k, 5.6 * k, '#35161c', 0); ell(c, px + 1.5 * k, ey - 2 * k, 1.9 * k, 1.9 * k, '#fff', 0); ell(c, px - 1.4 * k, ey + 2.2 * k, 1 * k, 1 * k, '#fff', 0); }
    if (mood === 'sad') curve(c, `M${px - s * 2 * k} ${ey - 11 * k}L${px + s * 5 * k} ${ey - 8.5 * k}`, 3 * k);
  }
  if (mood === 'sad') ell(c, fx - ex - 5 * k, ey + 9 * k, 3 * k, 4.6 * k, '#9fd6f5', 2.6);
  const ny = y + h * .4;
  V(c, SVG(`M${fx - 3.4 * k} ${ny}Q${fx} ${ny - 1.6 * k} ${fx + 3.4 * k} ${ny}Q${fx + 2 * k} ${ny + 3.6 * k} ${fx} ${ny + 3.8 * k}Q${fx - 2 * k} ${ny + 3.6 * k} ${fx - 3.4 * k} ${ny}Z`, 4), '#e8707f', 2.4 * k);
  if (mood === 'sad') curve(c, `M${fx - 4 * k} ${ny + 10 * k}Q${fx} ${ny + 6 * k} ${fx + 4 * k} ${ny + 10 * k}`, 3 * k);
  else curve(c, `M${fx - 6 * k} ${ny + 5.4 * k}Q${fx - 3 * k} ${ny + 9.6 * k} ${fx} ${ny + 4.6 * k}Q${fx + 3 * k} ${ny + 9.6 * k} ${fx + 6 * k} ${ny + 5.4 * k}`, 3 * k);
  for (const s of [-1, 1]) if (look * s > -.5) { curve(c, `M${x + s * w * .93} ${y + h * .34}L${x + s * w * 1.22} ${y + h * .28}`, 2.4 * k); curve(c, `M${x + s * w * .9} ${y + h * .5}L${x + s * w * 1.18} ${y + h * .56}`, 2.4 * k); }
}
function bandana(c, x, y, k, side = 0) {
  const p = SVG(`M${x - 21 * k} ${y - 4 * k}Q${x} ${y + 5 * k} ${x + 21 * k} ${y - 4 * k}Q${x + 12 * k} ${y + 9 * k} ${x + side * 5 * k} ${y + 17 * k}Q${x - 12 * k} ${y + 9 * k} ${x - 21 * k} ${y - 4 * k}Z`, 14 * k);
  V(c, p, CATS.leader.band, 4.6 * k, { pat: within(x - 24 * k, y - 8 * k, 48 * k, 30 * k, dots('rgba(255,255,255,.9)', 9 * k, 1.5 * k)) });
}
// front-facing sitting cat, origin at the feet
export function cat(c, x, y, s, o, mood = 'happy') {
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(performance.now() / 600 + x) * 4;
  ell(c, 2, 1, 34, 6, 'rgba(110,60,90,.2)', 0);
  tube(c, `M18 -10C46 -8 ${50 + sw} -30 ${38 + sw} -44`, o.fur, 11, 5, o.stripe);
  V(c, SVG('M-17 -42C-30 -30 -32 0 -20 0L20 0C32 0 30 -30 17 -42Z', 40), o.fur, 5.2, { pat: c => { if (o.patch) V(c, E(22, -14, 14, 13), o.patch, 0); if (o.stripe) { c.fillStyle = o.stripe; for (const m of [-1, 1]) for (const yy of [-22, -12]) c.fill(new Path2D(`M${m * 34} ${yy - 2.6}L${m * 34} ${yy + 2.6}L${m * 17} ${yy}Z`)); } c.fillStyle = o.belly; c.beginPath(); c.ellipse(0, -20, 12, 15, 0, 0, PI2); c.fill(); } });
  for (const m of [-1, 1]) { V(c, E(m * 9, -4, 9, 6.4), o.stripe && !o.band ? o.belly : o.fur, 4.6); curve(c, `M${m * 9 - 2.6} -3L${m * 9 - 2.6} 0M${m * 9 + 2.6} -3L${m * 9 + 2.6} 0`, 2.4); }
  if (o.band) bandana(c, 0, -34, 1);
  catHead(c, 0, -60, 36, o, mood); c.restore();
}
// side-view cat for gameplay, face turned to the camera a little
export function catSide(c, x, y, s, o, dir = 1, pose = 'stand', ph = 0) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  const t = performance.now() / 1000, low = pose === 'crouch', jump = pose === 'jump', walk = pose === 'walk';
  if (!jump) ell(c, 0, 1, 33, 5, 'rgba(110,60,90,.22)', 0);
  if (jump) { c.translate(0, -8); c.rotate(-.16); }
  const bob = walk ? Math.abs(Math.sin(ph)) * 2 : Math.sin(t * 2.4) * .5;
  const by = (low ? -17 : -25) - bob, ry = low ? 13 : 17, sw = Math.sin(t * 2.2 + (walk ? ph * .4 : 0)) * 4;
  tube(c, jump ? `M-24 ${by}C-40 ${by - 2} -48 ${by - 14} -54 ${by - 30}` : low ? `M-24 ${by + 2}C-42 ${by + 4} -50 ${by - 6 + sw} -46 ${by - 20 + sw}` : `M-24 ${by - 2}C-42 ${by} ${-47 + sw} ${by - 26} ${-34 + sw} ${by - 41}`, o.fur, 11, 5, o.stripe);
  const leg = (lx, a, far) => { c.save(); c.translate(lx, by + ry * .4); c.rotate(a); const L = -by - ry * .4 + (jump ? 2 : 0) + bob * .2; V(c, R(-6, -6, 12, L + 6, 6), far ? shade(o.fur, .8) : o.fur, 4.6, { matte: 1 }); if (o.belly && !far) { c.save(); c.clip(R(-6, -6, 12, L + 6, 6)); ell(c, 0, L + 1, 8, 6, o.belly, 0); c.restore(); V(c, R(-6, -6, 12, L + 6, 6), null, 4.6); } c.restore(); };
  const k = walk ? Math.sin(ph) * .5 : 0;
  if (jump) { leg(-10, .95, 1); leg(20, -1.05, 1); } else { leg(-11, -k, 1); leg(20, k, 1); }
  V(c, SVG(`M-31 ${by + 2}C-32 ${by - ry} -14 ${by - ry - 2} 4 ${by - ry + 1}C22 ${by - ry} 32 ${by - 8} 31 ${by + 4}C30 ${by + ry} 14 ${by + ry} 0 ${by + ry}C-16 ${by + ry} -30 ${by + ry} -31 ${by + 2}Z`, 30), o.fur, 5.2, { pat: c => {
    if (o.patch) V(c, E(-14, by - 8, 13, 10), o.patch, 0);
    c.fillStyle = o.belly; c.beginPath(); c.ellipse(4, by + ry, 22, 8, 0, 0, PI2); c.fill();
    if (o.stripe) { c.fillStyle = o.stripe; for (const sx of [-21, -11, -1]) c.fill(new Path2D(`M${sx - 3} ${by - ry - 4}L${sx + 3} ${by - ry - 4}Q${sx + 2} ${by - 3} ${sx - 1} ${by + 1}Q${sx - 2} ${by - 5} ${sx - 3} ${by - ry - 4}Z`)); }
  } });
  if (jump) { leg(-19, 1.15); leg(12, -1.2); } else if (low) { leg(-19, .15); leg(12, -.35); } else { leg(-20, k); leg(12, -k); }
  const hy = by - (low ? 13 : 22) - (walk ? Math.sin(ph * 2) * .8 : 0);
  if (o.band) bandana(c, 17, hy + 20, .86, .4);
  catHead(c, 20, hy, 27.5, o, 'happy', .75, low ? .35 : 0);
  c.restore();
}
export function peekEyes(c, x, y, col) { c.save(); c.beginPath(); c.rect(x - 40, y - 60, 80, 68); c.clip(); catHead(c, x, y - 4, 19, col, 'happy'); c.restore(); }

/* ---------- people ---------- */
// chubby storybook person, origin at the feet. o changes hair / robe / extras.
export function chibi(c, x, y, s, dir = 0, mouth = 'smile', o = {}) {
  const HAIR = o.hair || '#a9684c', SKIN = '#ffe0c6', ROBE = o.robe || '#c3b0e4', TRIM = '#fff6e2';
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 1, 42, 7, 'rgba(110,60,90,.22)', 0);
  // bunny slippers
  for (const m of [-1, 1]) { const sx = m * 16 + dir * 5; V(c, E(sx - 4, -14, 3.4, 7, -.3), C.blush, 3.6); V(c, E(sx + 4, -14, 3.4, 7, .3), C.blush, 3.6); V(c, E(sx, -6, 15, 8.5), C.blush, 4.6); ell(c, sx - 4 + dir * 4, -6, 1.5, 1.8, INK, 0); ell(c, sx + 4 + dir * 4, -6, 1.5, 1.8, INK, 0); }
  // fluffy robe with little dots
  V(c, SVG('M-42 -12C-40 -34 -34 -72 0 -72C34 -72 40 -34 42 -12Q0 -4 -42 -12Z', 60), ROBE, 5, { pat: within(-44, -74, 90, 74, dots('rgba(255,255,255,.65)', 14, 1.9)) });
  V(c, SVG('M-42 -19Q0 -10 42 -19Q47 -9 40 -8Q0 0 -40 -8Q-47 -9 -42 -19Z', 10), TRIM, 4.2);
  V(c, SVG('M-24 -72Q-22 -56 -9 -57Q0 -46 9 -57Q22 -56 24 -72Z', 14), TRIM, 4.2);
  const mx = dir * 12;
  for (const m of [-1, 1]) V(c, SVG(`M${m * 27} -66C${m * 46} -48 ${m * 36 + mx * .5} -35 ${m * 15 + mx} -38L${m * 15 + mx} -50C${m * 21 + mx} -49 ${m * 24} -54 ${m * 21} -61Z`, 14), ROBE, 4.4);
  if (!o.noMug) {
    const wv = Math.sin(performance.now() / 500) * 2;
    curve(c, `M${mx - 5} -66q${-5 + wv} -6 0 -11M${mx + 5} -66q${-5 - wv} -7 0 -13`, 3, 'rgba(255,255,255,.95)');
    rr(c, mx - 13, -61, 26, 26, [4, 4, 10, 10], C.coral, 4.4); ell(c, mx, -60, 11, 2.6, '#8a5140', 0); heart(c, mx, -47, 5, '#fff', 0);
  }
  for (const m of [-1, 1]) V(c, E(mx + m * 15, -44, 7.5, 7), SKIN, 4.2);
  // head
  if (!o.noBun) { V(c, E(-dir * 14, -157, 19, 16), HAIR, 5); curve(c, `M${-dir * 14 - 9} -160Q${-dir * 14} -169 ${-dir * 14 + 9} -160`, 2.6, shade(HAIR)); V(c, R(-dir * 13 - 12, -148, 24, 8, 4), o.scrunch || C.coral, 3.8); }
  V(c, SVG('M-50 -98C-56 -154 -30 -160 0 -160C30 -160 56 -154 50 -98C50 -84 44 -76 40 -76L-40 -76C-44 -76 -50 -84 -50 -98Z', 60), HAIR, 5);
  const hp = headPath(0, -106, 45, 38); V(c, hp, SKIN, 4.8, { matte: 1, sh: .8 });
  if (dir) V(c, E(-dir * 37, -98, 7, 8), SKIN, 4);
  const b = dir * 7;
  V(c, SVG(`M-49 -104C-52 -148 -30 -160 0 -160C30 -160 52 -148 49 -104Q42 -108 ${38 + b * .3} -124Q${26 + b} -112 ${16 + b} -128Q${6 + b} -114 ${-6 + b} -128Q${-16 + b} -112 ${-26 + b} -125Q${-36 + b * .3} -110 -49 -104Z`, 30), HAIR, 5);
  curve(c, 'M-30 -146Q-16 -154 0 -153', 4.4, 'rgba(255,255,255,.5)'); curve(c, `M${8 + b} -152Q${10 + b} -142 ${8 + b} -134M${-18 + b} -148Q${-20 + b} -140 ${-17 + b} -132`, 2.6, shade(HAIR));
  if (o.hat) {   // straw hat with a ribbon
    V(c, SVG('M-30 -146C-32 -184 -18 -190 0 -190C18 -190 32 -184 30 -146Z', 30), '#f3cf7d', 5, { pat: within(-34, -192, 68, 50, plaid('rgba(214,160,70,.35)', 9, 2)) });
    V(c, SVG('M-31 -158Q0 -148 31 -158L31 -146Q0 -136 -31 -146Z', 8), o.scrunch || C.coral, 4);
    V(c, E(0, -143, 62, 12), '#f3cf7d', 5);
  }
  // face
  const fx = dir * 14, sp = dir ? 15 : 18, ey = -98;
  for (const m of [-1, 1]) {
    const px = fx + m * sp; c.save(); c.clip(hp); ell(c, px + m * 10, -86, 8, 6.4, BL, 0); c.restore();
    if (o.sleep) curve(c, `M${px - 6} ${ey}Q${px} ${ey + 6} ${px + 6} ${ey}`, 4);
    else { ell(c, px, ey, 4.4, 5.4, '#35161c', 0); ell(c, px + 1.4, ey - 1.9, 1.7, 1.7, '#fff', 0); if (mouth === 'shout') curve(c, `M${px - 6} ${ey - 13 + (m > 0 ? 1 : -1)}L${px + 6} ${ey - 13 - (m > 0 ? 1 : -1)}`, 3.4, shade(HAIR)); }
    if (o.glasses) V(c, E(px, ey, 11.5, 10.5), 'rgba(255,255,255,.35)', 3.6);
  }
  if (o.glasses) curve(c, `M${fx - sp + 11.5} ${ey}L${fx + sp - 11.5} ${ey}`, 3.4);
  if (mouth === 'shout') V(c, E(fx, -83, 7, 7.5), '#d9556a', 3.6); else curve(c, `M${fx - 5} -88Q${fx} -82 ${fx + 5} -88`, 3.8);
  c.restore();
}
export function baby(c, x, y, s, crying) {
  c.save(); c.translate(x, y); c.scale(s, s); const SK = '#ffe0c6';
  V(c, headPath(0, 0, 28, 22), SK, 4.8, { matte: 1 });
  V(c, SVG('M-27 -4C-26 -26 -12 -30 0 -30C12 -30 26 -26 27 -4Q0 -16 -27 -4Z', 20), C.mint, 4.6, { pat: within(-30, -32, 60, 34, dots('rgba(255,255,255,.9)', 11, 2)) }); V(c, E(0, -31, 6, 6), '#ffffff', 3.8);
  for (const m of [-1, 1]) { ell(c, m * 18, 9, 5.4, 4, BL, 0); if (crying) { curve(c, `M${m * 14} -1L${m * 7} 2L${m * 14} 5`, 3.6); V(c, E(m * 19, 6, 3, 5.4), '#9fd6f5', 2.6); } else curve(c, `M${m * 10 - 4.5} 1Q${m * 10} 5.5 ${m * 10 + 4.5} 1`, 3.4); }
  if (crying) V(c, E(0, 12, 7, 6), '#d9556a', 3.4); else V(c, E(0, 9, 4.6, 3.6), C.coral, 3);
  c.restore();
}

/* ---------- dog and Roomba ---------- */
const DOG = { fur: '#f6dcae', ear: '#c08050', muz: '#fff8e8' };
function dogHead(c, x, y, k, look = 0, sleep) {
  const fx = x + look * 9 * k;
  V(c, headPath(x, y, 35 * k, 28 * k), DOG.fur, 5 * k, { pat: c => { V(c, E(x + 20 * k + look * 6 * k, y - 8 * k, 13 * k, 13 * k), '#e2b27c', 0); c.fillStyle = DOG.muz; c.beginPath(); c.ellipse(fx, y + 14 * k, 17 * k, 13 * k, 0, 0, PI2); c.fill(); } });
  V(c, SVG(`M${x - 5 * k} ${y - 29 * k}q${3 * k} ${-9 * k} ${7 * k} ${-1 * k}q${6 * k} ${-6 * k} ${6 * k} ${3 * k}Z`, 6), DOG.fur, 4 * k);
  for (const m of [-1, 1]) V(c, SVG(`M${x + m * 23 * k} ${y - 24 * k}C${x + m * 44 * k} ${y - 26 * k} ${x + m * 52 * k} ${y + 6 * k} ${x + m * 43 * k} ${y + 18 * k}C${x + m * 34 * k} ${y + 25 * k} ${x + m * 27 * k} ${y + 6 * k} ${x + m * 23 * k} ${y - 24 * k}Z`, 18 * k), DOG.ear, 5 * k);
  for (const m of [-1, 1]) { const px = fx + m * 14 * k; if (sleep) curve(c, `M${px - 5 * k} ${y}Q${px} ${y + 5 * k} ${px + 5 * k} ${y}`, 4 * k); else { ell(c, px, y, 4.2 * k, 5 * k, '#35161c', 0); ell(c, px + 1.3 * k, y - 1.8 * k, 1.6 * k, 1.6 * k, '#fff', 0); } ell(c, px + m * 8 * k, y + 11 * k, 5.6 * k, 4.4 * k, BL, 0); }
  V(c, E(fx, y + 8 * k, 6 * k, 4.4 * k), '#5a2c2c', 3 * k); ell(c, fx - 2 * k, y + 6.6 * k, 1.8 * k, 1.1 * k, 'rgba(255,255,255,.8)', 0);
  if (!sleep) V(c, SVG(`M${fx - 4 * k} ${y + 18 * k}L${fx + 4 * k} ${y + 18 * k}L${fx + 4 * k} ${y + 24 * k}Q${fx} ${y + 30 * k} ${fx - 4 * k} ${y + 24 * k}Z`, 6), C.pink, 3.2 * k);
  curve(c, `M${fx - 7 * k} ${y + 15 * k}Q${fx - 3 * k} ${y + 20 * k} ${fx} ${y + 13 * k}Q${fx + 3 * k} ${y + 20 * k} ${fx + 7 * k} ${y + 15 * k}`, 3.2 * k);
}
export function dog(c, x, y, s, sleep = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (sleep) {
    const br = Math.sin(performance.now() / 700) * 1.2;
    tube(c, 'M50 -22C74 -24 78 -44 66 -52', DOG.fur, 13, 5);
    V(c, SVG(`M-40 -4C-52 -40 -20 ${-58 - br} 16 ${-57 - br}C58 -56 72 -20 58 -4Z`, 50), DOG.fur, 5, { pat: c => V(c, E(34, -44, 20, 15), '#e2b27c', 0) });
    V(c, E(36, -7, 19, 9), DOG.fur, 4.6); dogHead(c, -22, -30, 1, 0, true); V(c, E(-40, -3, 13, 7), DOG.fur, 4.6); V(c, E(-6, -3, 13, 7), DOG.fur, 4.6);
    c.font = '700 26px Fredoka, sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; const b = Math.sin(performance.now() / 500) * 3; c.fillText('z', 40, -78 + b); c.font = '700 20px Fredoka, sans-serif'; c.fillText('z', 58, -100 - b);
  } else { V(c, SVG('M-24 -52C-40 -30 -36 0 -24 0L24 0C36 0 40 -30 24 -52Z', 40), DOG.fur, 5); V(c, E(-13, -4, 12, 7), DOG.fur, 4.6); V(c, E(13, -4, 12, 7), DOG.fur, 4.6); dogHead(c, 0, -74, 1, 0); }
  c.restore();
}
export function dogSide(c, x, y, s, dir = 1, ph = 0) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  ell(c, 0, 2, 46, 7, 'rgba(110,60,90,.22)', 0);
  const k = Math.sin(ph) * .5, wag = Math.sin(performance.now() / 110) * 5;
  const leg = (lx, a, far) => { c.save(); c.translate(lx, -24); c.rotate(a); V(c, R(-7.5, -4, 15, 28, 7), far ? shade(DOG.fur, .7) : DOG.fur, 4.6, { matte: 1 }); c.restore(); };
  leg(-14, -k, 1); leg(24, k, 1);
  tube(c, `M-34 -44C-52 -50 ${-58 + wag} -66 ${-50 + wag} -78`, DOG.fur, 13, 5);
  V(c, SVG('M-41 -36C-42 -60 -20 -61 4 -60C32 -60 42 -48 41 -34C40 -16 18 -15 0 -15C-22 -15 -40 -16 -41 -36Z', 44), DOG.fur, 5, { pat: c => V(c, E(-16, -56, 18, 13), '#e2b27c', 0) });
  leg(-26, k); leg(13, -k);
  V(c, SVG('M8 -48Q28 -36 50 -48L50 -40Q28 -27 8 -40Z', 9), C.blue, 4.2); V(c, E(30, -34, 5.5, 5.5), C.butter, 3.4);
  dogHead(c, 30, -72, .92, .8);
  c.restore();
}
export function dogBed(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); V(c, SVG('M-98 0C-112 -44 -80 -54 -60 -46L60 -46C80 -54 112 -44 98 0Z', 44), C.teal, 5, { pat: within(-110, -60, 220, 64, dots('rgba(255,255,255,.75)', 20, 2.6)) }); V(c, E(0, -34, 74, 17), C.cream, 4.6); c.restore(); }
export function roomba(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 2, 44, 9, 'rgba(110,60,90,.25)', 0);
  V(c, SVG('M-42 -24L-42 -12C-38 8 38 8 42 -12L42 -24Z', 24), C.peri, 5); V(c, E(0, -25, 42, 16), '#dfe2f6', 5); V(c, E(0, -27, 23, 8), C.mint, 3.8); V(c, E(0, -30, 5, 3), C.coral, 2.6);
  for (const m of [-1, 1]) { ell(c, m * 11, -7, 3.6, 4.4, '#35161c', 0); ell(c, m * 11 + 1, -8.6, 1.4, 1.4, '#fff', 0); ell(c, m * 20, -2, 5, 3.4, BL, 0); curve(c, `M${m * 40} 0l${m * 8} 3M${m * 38} 2l${m * 6} 6`, 2.8); }
  curve(c, 'M-4 -3Q0 1 4 -3', 3); c.restore();
}

/* ---------- things ---------- */
export function vase(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  curve(c, 'M-2 -58L-12 -76M2 -58L10 -82M0 -58L24 -70', 4, '#4f9a56'); leaf(c, -4, -58, 22, -1.1, C.leaf, 3.4); flower(c, -14, -80, 12, C.pink); flower(c, 11, -90, 13, C.butter, C.coral); flower(c, 26, -72, 10, '#fff');
  V(c, SVG('M-11 -60L11 -60C8 -48 24 -40 24 -20C24 -6 16 0 10 0L-10 0C-16 0 -24 -6 -24 -20C-24 -40 -8 -48 -11 -60Z', 40), C.blue, 4.8); rr(c, -14, -65, 28, 8, 4, C.sky, 4); heart(c, 0, -20, 9, '#fff', 0); curve(c, 'M-17 -26Q-16 -34 -11 -38', 4, 'rgba(255,255,255,.8)');
  c.restore();
}
export function basket(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); weave(c, -52, -54, 104, 54, '#e8aa6e', '#c9824c'); c.restore(); }
function weave(c, x, y, w, h, col, dk) {
  const p = SVG(`M${x} ${y}L${x + w} ${y}L${x + w - 7} ${y + h - 6}Q${x + w - 9} ${y + h} ${x + w - 16} ${y + h}L${x + 16} ${y + h}Q${x + 9} ${y + h} ${x + 7} ${y + h - 6}Z`, h);
  V(c, p, col, 5, { pat: c => { c.strokeStyle = dk; c.lineWidth = 2.4; c.lineCap = 'round'; for (let j = 0, yy = y + 16; yy < y + h; yy += 10, j++) for (let xx = x + 10 + (j % 2) * 9; xx < x + w; xx += 18) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 7, yy); c.stroke(); } } });
  V(c, R(x - 5, y - 6, w + 10, 13, 6.5), col, 4.8);
}
export function hideBox(c, x, y, w, h, kind) {
  if (kind === 'hay') {   // a soft round haystack
    V(c, SVG(`M${x - w / 2 - 6} ${y}C${x - w / 2 - 12} ${y - h * .7} ${x - w * .3} ${y - h} ${x} ${y - h - 3}C${x + w * .3} ${y - h} ${x + w / 2 + 12} ${y - h * .7} ${x + w / 2 + 6} ${y}Z`, h), '#f6cf73', 5);
    for (const [a, b, r] of [[-34, -14, -.5], [-14, -30, .3], [10, -12, -.2], [32, -26, .5], [-26, -44, .2], [18, -48, -.4], [0, -52, .1], [40, -8, .2]]) curve(c, `M${x + a} ${y + b}q${r * 10} -7 ${r * 16} -13`, 3, '#d99b3f');
    for (const [a, b] of [[-46, -30], [48, -36], [-12, -h - 1], [14, -h]]) curve(c, `M${x + a} ${y + b}l${a > 0 ? 9 : -9} -8`, 3.4, '#d99b3f');
    flower(c, x + 24, y - h * .72, 8, C.white, C.gold, 3); return;
  }
  if (kind === 'basket') {
    V(c, SVG(`M${x - 36} ${y - h + 4}C${x - 44} ${y - h - 18} ${x - 18} ${y - h - 22} ${x - 10} ${y - h - 14}C${x + 2} ${y - h - 26} ${x + 40} ${y - h - 22} ${x + 38} ${y - h + 4}Z`, 24), C.butter, 4.4, { pat: within(x - 50, y - h - 30, 100, 40, plaid('rgba(255,255,255,.7)', 13, 3)) });
    V(c, E(x - 20, y - h - 6, 17, 11), C.sky, 4.2);
    weave(c, x - w / 2, y - h, w, h, C.coral, '#c24d62');
    V(c, SVG(`M${x + 22} ${y - h - 5}L${x + 34} ${y - h - 5}L${x + 34} ${y - h + 16}Q${x + 44} ${y - h + 17} ${x + 43} ${y - h + 25}L${x + 27} ${y - h + 25}Q${x + 22} ${y - h + 24} ${x + 22} ${y - h + 17}Z`, 10), C.lilac, 3.8);
  } else {
    V(c, SVG(`M${x - w / 2} ${y - h}L${x - w / 2 - 15} ${y - h - 15}L${x - 8} ${y - h - 15}L${x - 2} ${y - h}Z`, 14), '#f6cd94', 4.4); V(c, SVG(`M${x + w / 2} ${y - h}L${x + w / 2 + 15} ${y - h - 15}L${x + 8} ${y - h - 15}L${x + 2} ${y - h}Z`, 14), '#f6cd94', 4.4);
    V(c, R(x - w / 2, y - h, w, h, 4), '#e9b273', 5); rr(c, x - 9, y - h, 18, h * .36, 2, C.cream, 3.2);
    // paw print
    ell(c, x + 22, y - 19, 7, 5.6, '#c9824c', 0); for (const [a, b] of [[-8, -8], [-3, -12], [4, -12], [9, -7]]) ell(c, x + 22 + a, y - 19 + b, 2.7, 3.2, '#c9824c', 0);
    curve(c, `M${x - 36} ${y - 14}l14 0M${x - 36} ${y - 21}l9 0`, 3, '#c9824c');
  }
}
export function fort(c, x, y, w) {
  V(c, SVG(`M${x - w / 2} ${y}Q${x - w / 2 + 12} ${y - 50} ${x} ${y - 98}Q${x + w / 2 - 12} ${y - 50} ${x + w / 2} ${y}Z`, 70), C.butter, 5, { pat: within(x - w / 2, y - 100, w, 104, plaid('rgba(240,150,110,.45)', 22, 7)) });
  V(c, SVG(`M${x - 30} ${y}Q${x - 8} ${y - 30} ${x} ${y - 70}Q${x + 8} ${y - 30} ${x + 30} ${y}Z`, 20), '#6d5678', 4.6);
  V(c, SVG(`M${x} ${y - 70}Q${x + 8} ${y - 30} ${x + 30} ${y}L${x + 42} ${y}Q${x + 22} ${y - 40} ${x} ${y - 70}Z`, 10), '#fff3d0', 4);
  line(c, [[x, y - 98], [x, y - 118]], 4); poly(c, [[x, y - 118], [x + 22, y - 111], [x, y - 103]], C.coral, 4);
  for (let k = -2; k <= 2; k++) if (k) star(c, x + k * w * .19, y - 76 + Math.abs(k) * 22, 6, '#fff', 3);
}
export function frame(c, x, y, w, h, f) { V(c, R(x, y, w, h, 9), C.terra, 4.8); V(c, R(x + 8, y + 8, w - 16, h - 16, 4), f, 3.6, { matte: 1 }); }
export function clock(c, x, y) {   // sleepy bunny clock
  for (const m of [-1, 1]) { V(c, E(x + m * 11, y - 36, 8, 20, m * .18), C.mint, 4.8); V(c, E(x + m * 11, y - 36, 3.6, 13, m * .18), C.pink, 0); }
  V(c, E(x, y, 31, 29), C.mint, 5); V(c, E(x, y + 1, 21, 20), C.white, 3.8); line(c, [[x, y + 1], [x, y - 11]], 4); line(c, [[x, y + 1], [x + 8, y + 5]], 4); ell(c, x - 11, y + 8, 3.4, 2.4, BL, 0); ell(c, x + 11, y + 10, 3.4, 2.4, BL, 0);
}
export function bunting(c, x1, x2, y) {   // little photos pegged on a string
  curve(c, `M${x1} ${y}Q${(x1 + x2) / 2} ${y + 30} ${x2} ${y}`, 3.6); ell(c, x1, y, 5, 5, C.coral, 3); ell(c, x2, y, 5, 5, C.coral, 3);
  const n = Math.max(3, Math.round((x2 - x1) / 62));
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), x = x1 + (x2 - x1) * t, yy = y + 60 * t * (1 - t);
    c.save(); c.translate(x, yy); c.rotate((i % 2 ? 1 : -1) * .08); rr(c, -17, 2, 34, 38, 4, C.white, 3.8); const bg = [C.sky, C.blush, C.mint, C.butter][i % 4]; rr(c, -12, 7, 24, 22, 2, bg, 0);
    if (i % 4 === 0) { ell(c, 5, 13, 3.6, 3.6, C.butter, 0); c.fillStyle = C.leaf; c.beginPath(); c.ellipse(-2, 30, 14, 8, 0, Math.PI, 0); c.fill(); } else if (i % 4 === 1) heart(c, 0, 18, 7, C.coral, 0); else if (i % 4 === 2) flower(c, 0, 18, 7, '#fff', C.gold, 0); else star(c, 0, 18, 7, '#fff', 0);
    rr(c, -3, -4, 6, 12, 2, [C.gold, C.blue, C.coral][i % 3], 2.6); c.restore();
  }
}
export function catDoor(c, x, y) {
  V(c, R(x - 36, y - 66, 72, 66, [34, 34, 4, 4]), C.teal, 5); V(c, R(x - 25, y - 54, 50, 54, [25, 25, 2, 2]), C.cream, 4.4);
  c.font = '700 13px Fredoka, sans-serif'; c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAVE', x, y - 13);
  ell(c, x, y - 30, 7, 5.4, C.coral, 0); for (const [a, b] of [[-8, -7], [-3, -11], [3, -11], [8, -7]]) ell(c, x + a, y - 30 + b, 2.6, 3, C.coral, 0);
}

/* ---------- furniture ---------- */
export function pillow(c, x, y, w, h, col, rot = 0, pat) { c.save(); c.translate(x, y); c.rotate(rot); const a = w / 2, b = h / 2; V(c, SVG(`M${-a} ${-b}Q0 ${-b * .72} ${a} ${-b}Q${a * .82} 0 ${a} ${b}Q0 ${b * .72} ${-a} ${b}Q${-a * .82} 0 ${-a} ${-b}Z`, h), col, 4.4, { pat }); c.restore(); }
export function sofa(c, x, y, w) {
  for (const lx of [x + 4, x + w - 18]) V(c, R(lx, y - 14, 14, 14, [2, 2, 6, 6]), C.terraD, 4.2);
  const sp = within(x - 30, y - 114, w + 60, 114, dots('rgba(255,255,255,.55)', 22, 2.4));
  V(c, SVG(`M${x} ${y - 30}L${x} ${y - 90}Q${x + 2} ${y - 112} ${x + 26} ${y - 111}Q${x + w / 2} ${y - 118} ${x + w - 26} ${y - 111}Q${x + w - 2} ${y - 112} ${x + w} ${y - 90}L${x + w} ${y - 30}Z`, 70), C.teal, 5, { pat: sp });
  line(c, [[x + w / 2, y - 112], [x + w / 2, y - 66]], 3.4); for (const bx of [.25, .75]) ell(c, x + w * bx, y - 90, 3.4, 3.4, C.butter, 2.8);
  V(c, R(x + 6, y - 66, w / 2 - 6, 30, 12), '#79c5c4', 4.8); V(c, R(x + w / 2, y - 66, w / 2 - 6, 30, 12), '#79c5c4', 4.8);
  V(c, R(x - 10, y - 40, w + 20, 32, 12), C.teal, 5, { pat: sp });
  // plaid throw over the back
  V(c, SVG(`M${x + w - 78} ${y - 114}L${x + w - 34} ${y - 113}L${x + w - 30} ${y - 48}l-6 5l-6 -5l-6 5l-6 -5l-6 5l-6 -5l-6 5l-6 -5Z`, 40), C.coral, 4.4, { pat: within(x + w - 84, y - 118, 60, 80, plaid('rgba(255,255,255,.55)', 14, 3)) });
  pillow(c, x + 44, y - 76, 42, 38, C.butter, -.14, within(-30, -30, 60, 60, dots('#fff', 12, 2))); flower(c, x + 84, y - 72, 19, C.white, C.gold, 4.4);
  for (const ax of [x - 24, x + w - 8]) V(c, R(ax, y - 80, 32, 70, [16, 16, 10, 10]), C.teal, 5);
}
export function lamp(c, x, y) {
  V(c, E(x, y - 3, 25, 8), C.coral, 4.6); V(c, R(x - 4, y - 150, 8, 148, 3), C.coral, 4.2);
  V(c, SVG(`M${x - 22} ${y - 204}Q${x} ${y - 210} ${x + 22} ${y - 204}L${x + 40} ${y - 152}q-6.6 8 -13.3 0q-6.6 8 -13.3 0q-6.6 8 -13.4 0q-6.6 8 -13.3 0q-6.6 8 -13.3 0q-6.6 8 -13.4 0Z`, 40), '#ffe9a0', 5, { pat: within(x - 44, y - 210, 90, 70, dots('rgba(240,150,110,.55)', 15, 2.4)) });
  line(c, [[x + 14, y - 148], [x + 14, y - 126]], 3); ell(c, x + 14, y - 123, 3.4, 3.4, C.butter, 2.6);
}
export function sideTable(c, x, y) {
  V(c, SVG(`M${x - 9} ${y - 56}L${x + 9} ${y - 56}Q${x + 6} ${y - 28} ${x + 13} ${y - 8}L${x - 13} ${y - 8}Q${x - 6} ${y - 28} ${x - 9} ${y - 56}Z`, 18), C.pink, 4.6); V(c, E(x, y - 5, 29, 8), C.coral, 4.6);
  V(c, SVG(`M${x - 46} ${y - 62}L${x + 46} ${y - 62}q0 14 -11.5 12q-5.7 9 -11.5 2q-5.7 8 -11.5 2q-5.7 8 -11.5 1q-5.7 7 -11.5 -1q-5.7 6 -11.5 -2q-5.7 7 -11.5 -2q-11.5 2 -11.5 -12Z`, 14), C.coral, 4.8);
}
