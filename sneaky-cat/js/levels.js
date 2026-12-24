// levels.js: the house. One floor per screen height; each floor scrolls sideways.
import * as A from './art.js';
const { INK, C, V, R, E, SVG, rr, ell, line, poly, heart, star, txt, glow, st, leaf, flower, within, dots, plaid } = A;

export const FLOOR_Y = 448;   // where feet stand on the floor
export const CEIL_Y = 40;

// Fish treats are placed by hand: a trail of fish always points at a path worth taking.
const fishes = pts => pts.map(([x, y]) => ({ x, y }));

// Fresh copy of the whole house for a new game.
export function makeFloors() {
  return [
    {
      name: 'Floor 1: Kitchen & Living Room', W: 2400, decor: 'f1',
      entry: { x: 90, dir: 1 },
      exit: { x0: 2240, x1: 2390, yMin: FLOOR_Y - 4, yMax: FLOOR_Y + 1, kind: 'stairs', verb: 'climb the stairs' },
      jobLabel: 'Knock the vase off the fridge',
      rooms: [{ x0: 0, x1: 1040, pat: 'stripes' }, { x0: 1040, x1: 2400, pat: 'hearts' }],
      platforms: [
        { x: 230, w: 112, y: 260, kind: 'fridge' },
        { x: 360, w: 280, y: 362, kind: 'counter' },
        { x: 720, w: 110, y: 280, kind: 'shelf' },
        { x: 1128, w: 264, y: FLOOR_Y - 62, kind: 'sofa', sx: 1150, sw: 220 },
        { x: 1150, w: 220, y: FLOOR_Y - 110, kind: 'none' },
        { x: 1400, w: 92, y: 230, kind: 'bookshelf' },
        { x: 1876, w: 88, y: FLOOR_Y - 62, kind: 'sidetable' },
      ],
      hides: [{ x0: 1128, x1: 1392, y0: 330, y1: FLOOR_Y + 2, what: 'behind the couch' }, { x0: 1862, x1: 1978, y0: 380, y1: FLOOR_Y + 2, what: 'by the little table' }],
      boxes: [{ x: 1035, kind: 'box' }, { x: 1560, kind: 'basket' }, { x: 2110, kind: 'box' }],
      squeaks: [{ x0: 860, x1: 980 }, { x0: 1690, x1: 1810 }],
      glows: [[690, 170, 220], [1650, 240, 260], [2050, 180, 200]],
      treats: fishes([[420, 316], [480, 316], [540, 316], [262, 214], [775, 234], [1035, 336], [1200, 340], [1260, 296], [1320, 340], [1446, 184], [1920, 340], [2110, 336]]),
      things: [
        { id: 'vase', type: 'job', x: 316, y: 260, art: 'vase', verb: 'swat the vase off', fall: 1, noise: 2400, word: 'CRASH!', sound: 'crash', col: '#8ec9f5' },
        { id: 'butter', type: 'bonus', x: 600, y: 362, art: 'butter', verb: 'lick the butter', noise: 0, word: 'slurp!', sound: 'lick' },
      ],
      guards: [
        { type: 'mom', x: 1700, dir: 1, a: 1190, b: 2060 },   // stays in the living room until a crash calls her over
        { type: 'roomba', x: 760, dir: 1, a: 680, b: 1000 },   // alone in the kitchen: practice jumping over it
      ],
    },
    {
      name: 'Floor 2: Bathroom & Nursery', W: 2300, decor: 'f2',
      entry: { x: 2190, dir: -1 },
      exit: { x0: 30, x1: 150, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Unroll the toilet paper',
      rooms: [{ x0: 0, x1: 1290, pat: 'hearts', style: ['#fbd6dc','#f4bcc8','#fdf1d0','#efc79b'] }, { x0: 1290, x1: 2300, pat: 'dots', style: ['#cdeae0','#ffffff','#e8f5fb','#a9d3e6'] }],
      platforms: [
        { x: 30, w: 120, y: 140, kind: 'ledge' },
        { x: 150, w: 110, y: 240, kind: 'dresser' },
        { x: 300, w: 130, y: 360, kind: 'changing' },
        { x: 600, w: 180, y: 330, kind: 'crib' },
        { x: 850, w: 110, y: 300, kind: 'shelf' },      // a path of shelves over the dog's patrol
        { x: 1010, w: 110, y: 310, kind: 'shelf' },
        { x: 1890, w: 220, y: 380, kind: 'tub' },
      ],
      hides: [{ x0: 600, x1: 780, y0: 400, y1: FLOOR_Y + 2, what: 'under the crib' }],
      boxes: [{ x: 205, kind: 'box' }, { x: 1822, kind: 'basket' }, { x: 1160, kind: 'box' }],
      squeaks: [{ x0: 1530, x1: 1600 }, { x0: 860, x1: 960 }],
      glows: [[690, 150, 220], [1650, 150, 240]],
      treats: fishes([[2000, 334], [1822, 336], [1160, 336], [1065, 264], [905, 254], [752, 284], [628, 284], [365, 314], [205, 194], [90, 94]]),
      things: [
        { id: 'tp', type: 'job', x: 1730, y: 400, art: 'tp', verb: 'unroll the toilet paper', noise: 800, word: 'fwip fwip fwip!', sound: 'fwip' },
        { id: 'sock', type: 'bonus', x: 470, y: FLOOR_Y, art: 'sock', verb: 'steal the sock', noise: 150, word: 'yoink!', sound: 'yoink' },
        { id: 'cat1', type: 'rescue', x: 1460, y: FLOOR_Y, art: 'basket', cat: 'stuck', verb: 'free the Sneaky Cat' },
      ],
      guards: [
        { type: 'baby', x: 690 },
        { type: 'dog', x: 1050, bed: 1050, dir: 1, a: 230, b: 1140 },
      ],
    },
    {
      name: 'Floor 3: Office & Bedroom', W: 2400, decor: 'f3',
      entry: { x: 120, dir: 1, drop: true },
      exit: { x0: 2250, x1: 2390, yMin: FLOOR_Y - 4, yMax: FLOOR_Y + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: "Sit on Mom's laptop",
      rooms: [{ x0: 0, x1: 1210, pat: 'stars', style: ['#dce8c6','#f4f8e6','#f9d3b4','#e6ab82'] }, { x0: 1210, x1: 2400, pat: 'dots', style: ['#dcd2ef','#ffffff','#fdf1d0','#efc79b'] }],
      platforms: [
        { x: 760, w: 240, y: 368, kind: 'desk' },
        { x: 1010, w: 90, y: 250, kind: 'bookshelf' },
        { x: 1350, w: 300, y: 380, kind: 'bed' },
        { x: 1680, w: 84, y: 380, kind: 'nightstand' },
      ],
      hides: [{ x0: 760, x1: 1000, y0: 400, y1: FLOOR_Y + 2, what: 'under the desk' }, { x0: 1350, x1: 1650, y0: 340, y1: 384, what: 'under the blanket' }],
      boxes: [{ x: 340, kind: 'box' }, { x: 1840, kind: 'basket' }, { x: 620, kind: 'box' }],
      squeaks: [{ x0: 1230, x1: 1330 }, { x0: 2080, x1: 2190 }],
      glows: [[560, 170, 220], [1500, 200, 260]],
      treats: fishes([[340, 336], [620, 336], [800, 322], [1055, 204], [1450, 334], [1500, 318], [1550, 334], [1840, 336], [2150, 400], [2200, 400]]),
      things: [
        { id: 'laptop', type: 'job', x: 930, y: 368, art: 'laptop', verb: 'sit on the laptop', noise: 150, word: 'jjjjjjjjjj', sound: 'typing', needsMomAway: true },
        { id: 'plant', type: 'bonus', x: 1722, y: 380, art: 'plant', verb: 'push the plant off', fall: 1, noise: 600, word: 'THUD!', sound: 'crash', col: '#ff9fb0' },
        { id: 'cat2', type: 'rescue', x: 1990, y: FLOOR_Y, art: 'closet', cat: 'midnight', verb: 'free the Sneaky Cat' },
      ],
      guards: [
        { type: 'mom', x: 880, dir: 1, desk: 880, coffee: 1170 },   // works at her desk, turns around now and then, takes coffee breaks
        { type: 'roomba', x: 1800, dir: 1, a: 1250, b: 2200 },
      ],
    },
    {
      name: "Floor 4: Kids' Bedroom & Craft Room", W: 2400, decor: 'f4', halfway: true,
      entry: { x: 2300, dir: -1 },
      exit: { x0: 20, x1: 170, yMin: FLOOR_Y - 4, yMax: FLOOR_Y + 1, kind: 'stairs', verb: 'climb the stairs', gateRight: true },
      jobLabel: 'Topple the block tower',
      rooms: [{ x0: 0, x1: 1210, pat: 'stars', style: ['#cfe5f6','#ffffff','#fbe3a4','#eec46a'] }, { x0: 1210, x1: 2400, pat: 'dots', style: ['#fbdcc4','#fff3e4','#a9dcc6','#7fc0a8'] }],
      platforms: [
        { x: 1800, w: 240, y: 372, kind: 'desk' },
        { x: 1500, w: 110, y: 290, kind: 'shelf' },
        { x: 980, w: 150, y: 400, kind: 'bouncebed', bounce: true },
        { x: 750, w: 176, y: 200, kind: 'ledge' },
      ],
      hides: [{ x0: 590, x1: 730, y0: FLOOR_Y - 2, y1: FLOOR_Y + 2, what: 'in the blanket fort', fort: 660 }],
      boxes: [{ x: 2080, kind: 'box' }, { x: 1400, kind: 'basket' }, { x: 880, kind: 'box' }],
      squeaks: [{ x0: 2160, x1: 2230 }],
      glows: [[1900, 200, 260], [300, 200, 200]],
      treats: fishes([[2080, 336], [1850, 326], [1990, 326], [1555, 244], [1400, 336], [1062, 330], [1045, 262], [1010, 204], [960, 164], [900, 150], [760, 154], [660, 400], [300, 400], [250, 400]]),
      things: [
        { id: 'blocks', type: 'job', x: 820, y: 200, art: 'blocks', verb: 'topple the tower', fall: 1, noise: 1200, word: 'CLATTER!', sound: 'crash', col: '#ffe59a' },
        { id: 'crayons', type: 'bonus', x: 1920, y: 372, art: 'crayons', verb: 'scatter the crayons', noise: 200, word: 'skitter!', sound: 'fwip' },
      ],
      guards: [
        { type: 'kid', x: 370, mid: 850, amp: 330 },   // awake in the top bunk, sweeping a flashlight over the floor
      ],
    },
    {
      name: 'Floor 5: Library & Music Room', W: 2400, decor: 'f5',
      entry: { x: 90, dir: 1 },
      exit: { x0: 2250, x1: 2370, yMin: 120, yMax: 141, kind: 'vent', verb: 'crawl into the vent' },
      jobLabel: 'Walk across the piano keys',
      rooms: [{ x0: 0, x1: 1200, pat: 'stripes', style: ['#fae0b8','#eebf8c','#e9a68c','#cc7a5a'] }, { x0: 1200, x1: 2400, pat: 'stars', style: ['#cfd3f0','#ffffff','#fbd0d8','#f1a9b8'] }],
      platforms: [
        { x: 300, w: 92, y: 300, kind: 'bookshelf' },
        { x: 460, w: 92, y: 230, kind: 'bookshelf' },
        { x: 620, w: 92, y: 160, kind: 'bookshelf' },
        { x: 760, w: 320, y: 160, kind: 'ledge' },
        { x: 1450, w: 260, y: 360, kind: 'piano', keys: true },
        { x: 1760, w: 110, y: 290, kind: 'shelf' },
        { x: 1920, w: 92, y: 220, kind: 'bookshelf' },
        { x: 2080, w: 110, y: 180, kind: 'shelf' },
        { x: 2250, w: 120, y: 140, kind: 'ledge' },
      ],
      hides: [],
      boxes: [{ x: 200, kind: 'box' }, { x: 1300, kind: 'basket' }, { x: 1130, kind: 'box' }],
      squeaks: [{ x0: 980, x1: 1070 }],
      glows: [[900, 250, 260], [1580, 200, 260]],
      treats: fishes([[200, 336], [346, 254], [506, 184], [666, 114], [820, 114], [900, 114], [1300, 336], [1500, 314], [1580, 314], [1660, 314], [1815, 244], [1966, 174], [2135, 134], [2310, 94]]),
      things: [
        { id: 'piano', type: 'job', x: 1580, y: 360, art: 'none', auto: true, word: 'PLINK PLONK!' },
        { id: 'globe', type: 'bonus', x: 1030, y: 160, art: 'globe', verb: 'push the globe off', fall: 1, noise: 700, word: 'BONK!', sound: 'crash', col: '#cfe8f7' },
      ],
      guards: [
        { type: 'grandma', x: 880, dir: 1 },                           // dozing in her rocking chair: tiptoe past, or go over
        { type: 'dog', x: 2100, bed: 2100, dir: -1, a: 1260, b: 2200 },
      ],
    },
    {
      name: 'Floor 6: Greenhouse & Sunroom', W: 2400, decor: 'f6',
      entry: { x: 2300, dir: -1, drop: true },
      exit: { x0: 20, x1: 160, yMin: FLOOR_Y - 4, yMax: FLOOR_Y + 1, kind: 'ladder', verb: 'climb to the roof' },
      jobLabel: 'Dig up the big plant',
      rooms: [{ x0: 0, x1: 1200, pat: 'panes' }, { x0: 1200, x1: 2400, pat: 'hearts', style: ['#fdeeb4','#f8d987','#cfe8b8','#9fcb8c'] }],
      platforms: [
        { x: 2050, w: 110, y: 300, kind: 'shelf' },
        { x: 1876, w: 88, y: FLOOR_Y - 62, kind: 'sidetable' },
        { x: 1478, w: 264, y: FLOOR_Y - 62, kind: 'sofa', sx: 1500, sw: 220 },
        { x: 1500, w: 220, y: FLOOR_Y - 110, kind: 'none' },
        { x: 920, w: 220, y: 370, kind: 'bench' },
        { x: 600, w: 110, y: 290, kind: 'shelf' },
      ],
      hides: [{ x0: 1478, x1: 1742, y0: 330, y1: FLOOR_Y + 2, what: 'behind the couch' }, { x0: 1862, x1: 1978, y0: 380, y1: FLOOR_Y + 2, what: 'by the little table' }],
      boxes: [{ x: 2180, kind: 'basket' }, { x: 1250, kind: 'box' }, { x: 660, kind: 'box' }],
      squeaks: [{ x0: 1000, x1: 1090 }],
      sprinklers: [{ x: 820, w: 70 }],
      glows: [[1700, 200, 260], [500, 160, 240]],
      treats: fishes([[2180, 336], [2105, 254], [1920, 340], [1560, 292], [1610, 278], [1660, 292], [1250, 336], [980, 324], [1080, 324], [660, 336], [655, 244], [240, 400], [200, 400]]),
      things: [
        { id: 'bigplant', type: 'job', x: 380, y: FLOOR_Y, art: 'bigplant', verb: 'dig up the plant', noise: 320, word: 'dig dig dig!', sound: 'fwip' },
        { id: 'flowers', type: 'bonus', x: 1030, y: 370, art: 'flowers', verb: 'nibble the flowers', noise: 0, word: 'nom nom!', sound: 'lick' },
      ],
      guards: [
        { type: 'mom', x: 1800, dir: -1, a: 1290, b: 1860 },   // b stops short so she can never see the spot where you drop in
        { type: 'roomba', x: 1500, dir: 1, a: 1300, b: 2000 },
        { type: 'dog', x: 520, bed: 520, dir: 1, a: 520, b: 1100 },
      ],
    },
  ];
}

// ---------- background (drawn once per floor) ----------
const wallStyle = {   // plank / paper colors: [wall, line or motif, lower panel, panel line]
  stripes: ['#fdf1d0', '#f3cfa2', '#a9dcc6', '#7fc0a8'], hearts: ['#fbd6dc', '#f4bcc8', '#fdf1d0', '#efc79b'], dots: ['#d9e8f6', '#ffffff', '#fdf1d0', '#efc79b'],
  stars: ['#dcd2ef', '#ffffff', '#f9d3b4', '#e6ab82'], panes: ['#cfeadf', '#ffffff', '#fdf1d0', '#efc79b'],
};
function walls(c, F) {
  for (const r of F.rooms) {
    const [wall, mot, low, lowL] = r.style || wallStyle[r.pat] || wallStyle.stripes, w = r.x1 - r.x0, PY = 312;
    c.save(); c.beginPath(); c.rect(r.x0, CEIL_Y, w, 380); c.clip();
    c.fillStyle = wall; c.fillRect(r.x0, CEIL_Y, w, 380);
    if (r.pat === 'stripes') for (let x = r.x0 + 52; x < r.x1; x += 52) { c.fillStyle = 'rgba(243,190,140,.28)'; c.fillRect(x - 7, CEIL_Y, 7, 380); line(c, [[x, CEIL_Y], [x, 420]], 3, mot); }
    if (r.pat === 'hearts') { for (let x = r.x0; x < r.x1; x += 76) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, CEIL_Y, 38, 380); } for (let y = 78, j = 0; y < PY; y += 46, j++) for (let x = r.x0 + 19 + (j % 2) * 38; x < r.x1; x += 76) heart(c, x, y, 5, mot, 0); }
    if (r.pat === 'dots') for (let y = 62, j = 0; y < PY; y += 26, j++) for (let x = r.x0 + 14 + (j % 2) * 17; x < r.x1; x += 34) ell(c, x, y, 3, 3, mot, 0);
    if (r.pat === 'panes') {
      const g = c.createLinearGradient(0, 40, 0, PY); g.addColorStop(0, '#b9c6ea'); g.addColorStop(1, '#f5dbe0'); c.fillStyle = g; c.fillRect(r.x0, CEIL_Y, w, 380);
      for (let x = r.x0 - 60, i = 0; x < r.x1; x += 130, i++) { c.fillStyle = i % 2 ? '#a9cfae' : '#97c4a2'; c.beginPath(); c.ellipse(x + 60, 330, 120, 70 + (i % 3) * 14, 0, 0, 7); c.fill(); }
      for (let i = 0; i < 26; i++) A.twinkle(c, r.x0 + (i * 137) % w, 70 + (i * 53) % 120, 5);
      for (let x = r.x0 + 60; x < r.x1; x += 150) rr(c, x - 5, CEIL_Y - 6, 10, 400, 0, C.white, 4.4); rr(c, r.x0 - 10, 160, w + 20, 10, 0, C.white, 4.4);
      for (let x = r.x0 + 60; x < r.x1; x += 150) { c.beginPath(); c.moveTo(x + 5, 120); c.quadraticCurveTo(x + 75, 30, x + 145, 120); c.lineWidth = 4; c.strokeStyle = C.white; c.stroke(); }
    }
    if (r.pat === 'stars') for (let y = 70, j = 0; y < PY; y += 40, j++) for (let x = r.x0 + 20 + (j % 2) * 29; x < r.x1; x += 58) (j + (x / 58 | 0)) % 3 ? ell(c, x, y, 2.6, 2.6, mot, 0) : star(c, x, y, 6, mot, 0);
    // lower wall panel with a little rail
    c.fillStyle = low; c.fillRect(r.x0, PY, w, 120);
    for (let x = r.x0 + 26; x < r.x1; x += 34) line(c, [[x, PY], [x, 420]], 2.6, lowL);
    V(c, R(r.x0 - 10, PY - 8, w + 20, 13, 0), C.white, 4.2);
    const g = c.createLinearGradient(0, CEIL_Y, 0, 130); g.addColorStop(0, 'rgba(190,110,110,.22)'); g.addColorStop(1, 'rgba(190,110,110,0)'); c.fillStyle = g; c.fillRect(r.x0, CEIL_Y, w, 100);
    c.restore();
  }
  // baseboard, then the wooden floor with a tiled rim like the edge of a dollhouse
  V(c, R(-10, 416, F.W + 20, 28, 0), C.white, 4.6);
  V(c, R(-10, 440, F.W + 20, 46, 0), C.wood, 5, { matte: 1, d: 5 });
  line(c, [[0, 462], [F.W, 462]], 2.8, C.terra);
  for (let x = 40; x < F.W; x += 170) { line(c, [[x, 444], [x, 462]], 2.8, C.terra); line(c, [[x + 85, 462], [x + 85, 482]], 2.8, C.terra); }
  V(c, R(-10, 484, F.W + 20, 14, 0), C.terra, 5);
  for (let x = -10, i = 0; x < F.W; x += 74, i++) V(c, R(x, 498, 74, 60, 0), [C.cream, C.mint][i % 2], 4.6, { d: 6 });
  // archways between rooms
  for (const r of F.rooms.slice(0, -1)) {
    const x = r.x1; for (const dx of [-46, 26]) { V(c, R(x + dx, CEIL_Y, 20, 404, 0), C.terra, 5); V(c, R(x + dx - 4, 426, 28, 18, 4), C.terra, 4.4); }
    V(c, SVG(`M${x - 50} ${CEIL_Y}L${x + 50} ${CEIL_Y}L${x + 50} 74Q${x + 24} 62 ${x} 62Q${x - 24} 62 ${x - 50} 74Z`, 20), C.terra, 5); heart(c, x, 52, 6, C.coral, 3);
  }
  // ceiling beam and outer walls
  V(c, R(-10, -10, F.W + 20, 52, 0), C.terra, 5); for (let x = 60; x < F.W; x += 150) line(c, [[x, 4], [x, 38]], 3, C.terraD); line(c, [[0, 30], [F.W, 30]], 2.6, C.terraD);
  V(c, R(-10, CEIL_Y, 22, 404, 0), C.terra, 5); V(c, R(F.W - 12, CEIL_Y, 22, 404, 0), C.terra, 5);
}
export function windowAt(c, x, y, w = 120, h = 110) {
  V(c, R(x, y, w, h, 10), C.blue, 5); const p = R(x + 10, y + 10, w - 20, h - 20, 5);
  c.save(); c.clip(p); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8f97d3'); g.addColorStop(1, '#f1c3d3'); c.fillStyle = g; c.fillRect(x, y, w, h);
  ell(c, x + w - 32, y + h * .5, 10, 10, '#fff3b8', 0); A.twinkle(c, x + 26, y + h * .52, 6); A.twinkle(c, x + 52, y + h * .62, 4);
  c.fillStyle = C.leafD; c.beginPath(); c.ellipse(x + w * .7, y + h, w * .5, h * .22, 0, 0, 7); c.fill(); c.fillStyle = C.leaf; c.beginPath(); c.ellipse(x + w * .2, y + h, w * .5, h * .26, 0, 0, 7); c.fill();
  for (let i = 0; i < 7; i++) ell(c, x + 14 + i * (w - 28) / 6, y + h - 17 - (i % 2) * 5, 2.8, 2.8, [C.butter, C.pink, '#fff'][i % 3], 0); c.restore(); V(c, p, null, 4);
  // roll-up blind
  const n = 6, bw = (w - 14) / n; let d = `M${x + 7} ${y + 2}L${x + w - 7} ${y + 2}L${x + w - 7} ${y + h * .34}`; for (let i = 0; i < n; i++) d += `q${-bw / 2} 9 ${-bw} 0`;
  V(c, SVG(d + 'Z', 30), C.butter, 4.4, { pat: within(x, y, w, h * .5, dots('#fff', 15, 2)) }); line(c, [[x + 10, y + h * .2], [x + w - 10, y + h * .2]], 2.6, C.gold);
  V(c, R(x - 9, y - 9, w + 18, 14, 7), C.blue, 4.8); line(c, [[x + w - 24, y + h * .36], [x + w - 24, y + h * .56]], 2.6); ell(c, x + w - 24, y + h * .6, 4, 4, C.coral, 2.6);
  V(c, R(x - 8, y + h - 5, w + 16, 11, 5), C.white, 4.4);
}
export function books(c, x, y, w, cols) {
  for (let bx = x + 8, i = 0; bx < x + w - 16; i++) { const bw = 9 + (i * 5) % 6, bh = 25 + (i * 7) % 13; if (i % 5 === 4 && bx < x + w - 30) { c.save(); c.translate(bx + 5, y); c.rotate(.22); rr(c, 0, -bh, bw, bh, 2, cols[i % cols.length], 3.4); c.restore(); bx += bw + 8; continue; } rr(c, bx, y - bh, bw, bh, 2, cols[i % cols.length], 3.4); line(c, [[bx + 3, y - bh + 7], [bx + bw - 3, y - bh + 7]], 2, 'rgba(255,255,255,.9)'); bx += bw + 1; }
}

/* small cozy clutter, origin at the bottom center */
const D = {
  fishbowl(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); const p = SVG('M-20 -44Q-32 -30 -30 -16Q-28 0 -14 0L14 0Q28 0 30 -16Q32 -30 20 -44q-5 5 -10 0q-5 5 -10 0q-5 5 -10 0q-5 5 -10 0Z', 40); V(c, p, '#bfe4f4', 4.6, { pat: c => { c.fillStyle = '#8fcdea'; c.fillRect(-40, -32, 80, 40); c.fillStyle = '#f2c790'; c.beginPath(); c.ellipse(0, 2, 32, 11, 0, 0, 7); c.fill(); leaf(c, -14, -4, 20, -.1, C.leafD, 0); leaf(c, -9, -4, 15, .3, C.leaf, 0); } }); A.fish(c, 6, -20, .7, '#f08a4c'); c.restore(); },
  bunny(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (const m of [-1, 1]) { V(c, E(m * 7, -52, 5.5, 14, m * .15), C.white, 4); V(c, E(m * 7, -51, 2.4, 9, m * .15), C.pink, 0); } V(c, E(0, -11, 15, 12), C.white, 4.2); V(c, E(0, -32, 17, 14), C.white, 4.2); for (const m of [-1, 1]) { ell(c, m * 7, -31, 1.8, 2.2, INK, 0); ell(c, m * 11, -26, 3.2, 2.4, A.BL, 0); V(c, E(m * 9, -2, 6, 4), C.white, 3.6); } heart(c, 0, -12, 5, C.coral, 0); c.restore(); },
  yarn(c, x, y, col = C.coral) { const p = E(x, y - 14, 15, 14); V(c, p, col, 4.4); c.save(); c.clip(p); for (const k of [-8, -2, 4]) { c.beginPath(); c.arc(x + k - 10, y - 14, 17, -.8, .8); c.lineWidth = 1.8; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); } c.restore(); c.stroke(new Path2D(`M${x + 12} ${y - 5}q14 8 26 2t18 2`)); },
  mug(c, x, y, col = C.blue) { c.beginPath(); c.arc(x + 11, y - 10, 5.5, -1.5, 1.6); st(c, 5); rr(c, x - 11, y - 21, 22, 21, [3, 3, 8, 8], col, 4); heart(c, x, y - 10, 4, '#fff', 0); },
  jar(c, x, y, col = C.pink) { rr(c, x - 12, y - 30, 24, 30, 7, '#e3f1f5', 4); c.save(); c.clip(R(x - 12, y - 30, 24, 30, 7)); for (let i = 0; i < 8; i++) ell(c, x - 8 + (i % 4) * 5.5, y - 5 - (i / 4 | 0) * 7, 3.6, 3.6, i % 2 ? '#c98a52' : '#e0a868', 0); c.restore(); rr(c, x - 14, y - 36, 28, 9, 4, col, 4); },
  teapot(c, x, y) { c.beginPath(); c.arc(x - 21, y - 15, 9, 1.2, 5); st(c, 6); V(c, SVG(`M${x + 16} ${y - 18}Q${x + 30} ${y - 18} ${x + 32} ${y - 32}L${x + 38} ${y - 30}Q${x + 36} ${y - 6} ${x + 14} ${y - 7}Z`, 10), C.teal, 4.2); V(c, E(x, y - 14, 21, 15), C.teal, 4.6); V(c, E(x, y - 28, 11, 4.5), C.teal, 4); ell(c, x, y - 34, 3.4, 3.4, C.butter, 3); flower(c, x, y - 13, 7, '#fff', C.gold, 0); },
  cactus(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); V(c, R(12, -44, 11, 20, 6), C.leaf, 4); V(c, R(-11, -58, 22, 44, 11), C.leaf, 4.4); for (const [a, b] of [[-4, -46], [4, -38], [-4, -30]]) line(c, [[a, b], [a, b + 4]], 2.6, '#fff'); flower(c, 0, -58, 7, C.pink); A.pot(c, 14, 18, C.butter, false); c.restore(); },
  stack(c, x, y, n = 3) { const k = [C.coral, C.butter, C.teal, C.lilac]; for (let i = 0; i < n; i++) { const w = 44 - i * 5, o = (i % 2) * 5 - 2; rr(c, x - w / 2 + o, y - 11 * (i + 1), w, 11, 3, k[(i + (x | 0)) % 4], 4); line(c, [[x - w / 2 + o + 6, y - 11 * i - 5.5], [x - w / 2 + o + 14, y - 11 * i - 5.5]], 2.4, '#fff'); } },
  mushroom(c, x, y) { V(c, SVG(`M${x - 9} ${y - 22}L${x + 9} ${y - 22}Q${x + 7} ${y - 8} ${x + 12} ${y}L${x - 12} ${y}Q${x - 7} ${y - 8} ${x - 9} ${y - 22}Z`, 18), C.cream, 4.2); const p = SVG(`M${x - 27} ${y - 22}C${x - 26} ${y - 56} ${x + 26} ${y - 56} ${x + 27} ${y - 22}Q${x} ${y - 14} ${x - 27} ${y - 22}Z`, 26); V(c, p, C.coral, 4.6, { pat: c => { for (const [a, b, r] of [[-12, -34, 5], [6, -40, 6], [17, -28, 4], [-1, -25, 3]]) ell(c, x + a, y + b, r, r, '#fff', 0); } }); },
  slippers(c, x, y) { for (const m of [0, 26]) { V(c, E(x + m, y - 5, 14, 7), C.pink, 4); ell(c, x + m + 5, y - 6, 1.4, 1.6, INK, 0); ell(c, x + m + 10, y - 6, 1.4, 1.6, INK, 0); } },
  rug(c, x, y, rx, col = C.gold, col2 = C.butter) { V(c, E(x, y, rx, 17), col, 4.6, { d: 3, matte: 1 }); V(c, E(x, y, rx * .86, 11.5), col2, 3, { d: 2, matte: 1 }); const n = Math.round(rx / 9); for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2; ell(c, x + Math.cos(a) * rx * .93, y + Math.sin(a) * 14.2, 2.6, 1.5, '#fff', 0); } },
  hook(c, x, y) { V(c, R(x - 40, y, 80, 12, 6), C.terra, 4.4); for (const k of [-24, 0, 24]) ell(c, x + k, y + 14, 4, 4, C.teal, 3.4); V(c, SVG(`M${x - 34} ${y + 18}Q${x - 24} ${y + 10} ${x - 14} ${y + 18}L${x - 8} ${y + 74}q-8 6 -16 0q-8 6 -16 0Z`, 26), C.butter, 4.4); c.beginPath(); c.arc(x + 24, y + 26, 9, Math.PI, 0); st(c, 5); rr(c, x + 6, y + 26, 36, 40, 6, C.lilac, 4.4); flower(c, x + 24, y + 47, 9, C.white, C.gold, 0); },
  mirror(c, x, y) { V(c, SVG(`M${x - 40} ${y + 110}L${x - 40} ${y + 40}C${x - 40} ${y - 16} ${x + 40} ${y - 16} ${x + 40} ${y + 40}L${x + 40} ${y + 110}Q${x} ${y + 122} ${x - 40} ${y + 110}Z`, 60), C.pink, 5); V(c, SVG(`M${x - 28} ${y + 100}L${x - 28} ${y + 42}C${x - 28} ${y + 2} ${x + 28} ${y + 2} ${x + 28} ${y + 42}L${x + 28} ${y + 100}Q${x} ${y + 108} ${x - 28} ${y + 100}Z`, 40), '#e6f2f6', 4, { matte: 1 }); line(c, [[x - 14, y + 70], [x + 10, y + 34]], 6, '#fff'); line(c, [[x - 6, y + 84], [x + 16, y + 52]], 3, '#fff'); heart(c, x, y - 2, 9, C.coral, 4); },
  pennants(c, x1, x2, y) { c.beginPath(); c.moveTo(x1, y); c.quadraticCurveTo((x1 + x2) / 2, y + 30, x2, y); st(c, 3.6); const n = Math.round((x2 - x1) / 40); for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, yy = y + 60 * t * (1 - t); V(c, SVG(`M${x - 13} ${yy}L${x + 13} ${yy}L${x} ${yy + 26}Z`, 16), [C.coral, C.butter, C.teal, C.lilac, C.mint][i % 5], 4); } },
  socks(c, x, y) { for (const [d, r] of [[0, -.3], [30, .5]]) { c.save(); c.translate(x + d, y); c.rotate(r); V(c, SVG('M-7 -26L7 -26L7 -10Q20 -10 20 -3Q20 3 12 3L-3 3Q-7 2 -7 -4Z', 12), C.peri, 4); line(c, [[-6, -20], [6, -20]], 3, '#fff'); c.restore(); } },
};
export { D as decor };

function furniture(c, p) {
  const y = p.y, x = p.x, w = p.w, h = FLOOR_Y - y;
  const legs = (col = C.terraD, a = 12, b = w - 26) => { for (const l of [a, b]) V(c, R(x + l, y + 10, 14, h - 10, [2, 2, 6, 6]), col, 4.4); };
  const shelfTop = (col = C.terra) => { V(c, R(x - 4, y, w + 8, 13, 6), col, 4.8); for (const l of [16, w - 16]) V(c, SVG(`M${x + l - 5} ${y + 13}L${x + l + 5} ${y + 13}L${x + l + 5} ${y + 19}Q${x + l} ${y + 30} ${x + l - 5} ${y + 19}Z`, 8), col, 4); };
  switch (p.kind) {
    case 'fridge':
      for (const l of [10, w - 24]) V(c, R(x + l, FLOOR_Y - 8, 14, 8, 3), C.terraD, 4);
      V(c, R(x, y, w, h - 5, [24, 24, 12, 12]), C.teal, 5); line(c, [[x + 2, y + 66], [x + w - 2, y + 66]], 4.6);
      for (const [a, b] of [[24, 28], [82, 40]]) V(c, R(x + w - 18, y + a, 7, b, 3.5), C.butter, 3.8);
      rr(c, x + 16, y + 84, 36, 30, 3, C.white, 3.6); heart(c, x + 34, y + 98, 8, C.coral, 0); ell(c, x + 34, y + 84, 3.4, 3.4, C.butter, 2.6); rr(c, x + 50, y + 122, 28, 32, 3, C.blush, 3.4); star(c, x + 64, y + 138, 8, C.gold, 0); ell(c, x + 64, y + 122, 3.4, 3.4, C.coral, 2.6);
      flower(c, x + 28, y + 36, 11, C.white, C.gold, 3.6); flower(c, x + 58, y + 28, 8, C.pink, C.butter, 3.4); heart(c, x + 26, y + 142, 6, C.butter, 3); break;
    case 'counter': {
      V(c, R(x + 4, y + 10, w - 8, h - 10, 5), C.pink, 5); const n = Math.max(2, Math.round((w - 20) / 84)), dw = (w - 20) / n;
      for (let i = 0; i < n; i++) {
        const dx = x + 10 + i * dw;
        if (i === 1) { V(c, R(dx + 4, y + 20, dw - 8, h - 28, 6), C.cream, 4.6); V(c, R(dx + 13, y + 34, dw - 26, 28, 6), '#7d5a66', 4); ell(c, dx + dw / 2, y + 48, 9, 6, '#f2b655', 0); line(c, [[dx + 14, y + 27], [dx + dw - 14, y + 27]], 4.4, C.coral); }
        else { V(c, R(dx + 4, y + 20, dw - 8, 18, 5), C.blush, 4); V(c, R(dx + 4, y + 42, dw - 8, h - 50, 5), C.blush, 4); ell(c, dx + dw / 2, y + 29, 3.6, 3.6, C.butter, 3); ell(c, dx + dw - 16, y + 56, 3.6, 3.6, C.butter, 3); }
      }
      V(c, R(x - 3, y, w + 6, 15, 7), C.cream, 4.8); break; }
    case 'shelf': shelfTop(); D.cactus(c, x + 20, y, .62); D.stack(c, x + w - 32, y, 2); break;
    case 'sofa': A.sofa(c, p.sx, FLOOR_Y, p.sw); break;
    case 'bookshelf':
      V(c, R(x, y, w, h, [12, 12, 4, 4]), C.terra, 5); V(c, R(x + 8, y + 13, w - 16, h - 22, 4), '#b8715a', 4, { matte: 1 });
      for (let yy = y + 60, i = 0; yy < FLOOR_Y + 4; yy += 54, i++) {
        const by = Math.min(yy, FLOOR_Y - 9);
        if (by - (yy - 54) < 40) break;
        if (i % 3 === 1) { D.stack(c, x + 32, by, 2); (i % 2 ? D.bunny : D.mug)(c, x + w - 28, by, i % 2 ? .62 : C.blue); } else books(c, x + 4, by, w - 6, [[C.coral, C.butter, C.teal, C.lilac], [C.blue, C.pink, C.cream], [C.mint, C.coral, C.peri, C.butter]][i % 3]);
        V(c, R(x + 5, by, w - 10, 8, 2), C.terra, 4);
      } break;
    case 'sidetable': A.sideTable(c, x + w / 2, FLOOR_Y); break;
    case 'ledge': shelfTop(); break;
    case 'dresser':
      for (const l of [8, w - 22]) V(c, R(x + l, FLOOR_Y - 10, 14, 10, 3), C.terraD, 4); V(c, R(x, y + 6, w, h - 12, 8), C.lilac, 5); V(c, R(x - 5, y, w + 10, 13, 6), C.lilac, 4.8);
      for (let yy = y + 24; yy < FLOOR_Y - 48; yy += 56) { V(c, R(x + 10, yy, w - 20, 46, 7), '#dfd2f1', 4.2); heart(c, x + w / 2, yy + 22, 6, C.butter, 3.4); }
      D.jar(c, x + w - 24, y, C.coral); break;
    case 'changing':
      legs(); V(c, R(x + 6, y + 48, w - 12, 11, 4), C.terra, 4.2); V(c, R(x + 22, y + 26, 38, 22, 6), C.white, 3.8); V(c, R(x + 66, y + 22, 36, 26, 5), C.butter, 3.8, { pat: within(x + 60, y + 20, 50, 30, plaid('rgba(255,255,255,.6)', 10, 3)) });
      V(c, R(x - 4, y, w + 8, 18, 9), C.mint, 4.8, { pat: within(x - 4, y, w + 8, 18, dots('#fff', 14, 2)) }); break;
    case 'crib':
      V(c, R(x + 6, FLOOR_Y - 46, w - 12, 26, 6), C.butter, 4.2, { pat: within(x, FLOOR_Y - 48, w, 30, dots('#fff', 14, 2.2)) });
      for (let bx = x + 14; bx < x + w - 10; bx += 19) V(c, R(bx, y + 8, 7, h - 30, 3), C.white, 3.4); V(c, R(x + 2, FLOOR_Y - 26, w - 4, 12, 5), C.white, 4.4);
      for (const l of [-4, w - 12]) { V(c, R(x + l, y - 12, 16, h + 12, [8, 8, 4, 4]), C.white, 4.8); ell(c, x + l + 8, y - 14, 8, 8, C.coral, 4); }
      V(c, R(x - 4, y - 4, w + 8, 14, 7), C.pink, 4.8);
      line(c, [[x + w / 2, CEIL_Y], [x + w / 2, 116]], 3.4); V(c, SVG(`M${x + w / 2 - 44} 126Q${x + w / 2} 98 ${x + w / 2 + 44} 126Q${x + w / 2} 118 ${x + w / 2 - 44} 126Z`, 12), C.white, 4.4);
      [[-36, 0], [-12, 1], [12, 2], [36, 0]].forEach(([d, k], i) => { const ly = 148 + (i % 2) * 12; line(c, [[x + w / 2 + d, 122], [x + w / 2 + d, ly - 8]], 2.6); if (k === 0) star(c, x + w / 2 + d, ly, 9, C.butter, 3.6); if (k === 1) heart(c, x + w / 2 + d, ly, 8, C.coral, 3.6); if (k === 2) ell(c, x + w / 2 + d, ly, 8, 8, C.mint, 3.6); }); break;
    case 'tub':
      for (const l of [26, w - 40]) V(c, E(x + l + 7, FLOOR_Y - 5, 11, 7), C.butter, 4.2);
      V(c, R(x + w - 34, y - 62, 10, 66, 4), '#dfe2f6', 4.2); V(c, R(x + w - 60, y - 68, 38, 13, 6), '#dfe2f6', 4.2); ell(c, x + w - 29, y - 72, 6, 5, C.coral, 3.6);
      [[34, 13], [60, 18], [88, 14], [112, 17], [136, 11]].forEach(([a, r]) => V(c, E(x + a, y - r * .35, r, r), '#eaf6fb', 3.8));
      V(c, SVG(`M${x + 4} ${y + 10}L${x + w - 4} ${y + 10}Q${x + w - 6} ${FLOOR_Y - 8} ${x + w - 40} ${FLOOR_Y - 8}L${x + 40} ${FLOOR_Y - 8}Q${x + 6} ${FLOOR_Y - 8} ${x + 4} ${y + 10}Z`, 60), C.white, 5); V(c, R(x - 6, y, w + 12, 16, 8), C.white, 5); heart(c, x + w / 2, y + 36, 9, C.pink, 0); break;
    case 'desk':
      legs(); V(c, R(x + w - 96, y + 12, 74, h - 30, 5), C.butter, 4.6); for (const k of [20, 44]) if (y + k < FLOOR_Y - 40) V(c, R(x + w - 89, y + k, 60, 20, 4), '#fde7ab', 4) || ell(c, x + w - 59, y + k + 10, 3.4, 3.4, C.coral, 2.8);
      V(c, R(x - 5, y, w + 10, 15, 7), C.butter, 4.8); D.mug(c, x + 30, y, C.coral); line(c, [[x + 26, y - 20], [x + 20, y - 38]], 5, C.blue); line(c, [[x + 33, y - 20], [x + 38, y - 36]], 5, C.leafD); D.stack(c, x + 74, y, 2); break;
    case 'bed':
      V(c, SVG(`M${x - 18} ${FLOOR_Y}L${x - 18} ${y - 56}Q${x - 16} ${y - 84} ${x + 4} ${y - 84}Q${x + 20} ${y - 84} ${x + 20} ${y - 56}L${x + 20} ${FLOOR_Y}Z`, 34), C.teal, 5, { pat: within(x - 20, y - 90, 44, 160, dots('rgba(255,255,255,.7)', 14, 2)) });
      V(c, R(x + 6, y + 26, w - 6, h - 36, 6), C.teal, 5); V(c, R(x + 10, y - 2, w - 16, 34, 10), C.white, 4.6);
      A.pillow(c, x + 46, y - 20, 62, 42, C.butter, -.25, within(-40, -30, 80, 60, dots('#fff', 12, 2))); A.pillow(c, x + 78, y - 12, 46, 32, C.pink, .12, within(-30, -30, 60, 60, plaid('rgba(255,255,255,.55)', 11, 3)));
      V(c, SVG(`M${x + 88} ${y - 4}Q${x + 170} ${y - 14} ${x + w - 6} ${y - 4}Q${x + w + 6} ${y} ${x + w + 4} ${y + 40}q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0q-9 8 -18 0Q${x + 92} ${y + 20} ${x + 88} ${y - 4}Z`, 44), C.butter, 4.8, { pat: within(x + 80, y - 20, w, 80, dots('#fff', 20, 2.4)) });
      V(c, SVG(`M${x + 196} ${y - 9}L${x + 246} ${y - 8}L${x + 252} ${y + 52}l-7 5l-7 -5l-7 5l-7 -5l-7 5l-7 -5l-7 5l-7 -5Z`, 40), C.coral, 4.4, { pat: within(x + 190, y - 14, 70, 76, plaid('rgba(255,255,255,.55)', 15, 3)) });
      V(c, R(x + w - 6, y - 26, 20, h + 26, [10, 10, 4, 4]), C.teal, 5); break;
    case 'bouncebed':
      for (let sx = x + 20; sx < x + w - 10; sx += 28) { c.beginPath(); c.moveTo(sx, y + 14); c.lineTo(sx + 8, y + 22); c.lineTo(sx - 4, y + 30); c.lineTo(sx + 8, y + 38); A.st(c, 4); }
      V(c, R(x + 4, y + 37, w - 8, 11, 5), C.terra, 4.4); V(c, R(x, y, w, 19, 9), C.coral, 5); for (let hx = x + 20; hx < x + w - 10; hx += 27) star(c, hx, y + 9.5, 6, '#fff', 0); break;
    case 'piano':
      V(c, R(x + 6, y - 66, w - 12, 72, [12, 12, 4, 4]), C.terra, 5); V(c, R(x, y - 72, w, 14, 6), C.terra, 4.8); V(c, R(x + w / 2 - 44, y - 52, 88, 36, 4), C.white, 4); for (const k of [-40, -30]) line(c, [[x + w / 2 - 34, y + k], [x + w / 2 + 34, y + k]], 2.4, '#d9b9a4'); A.txt(c, '\u266A \u266B', x + w / 2, y - 34, 18, C.coral, 'center', 700);
      D.mug(c, x + 34, y - 72, C.butter); flower(c, x + 38, y - 28, 9, C.pink); flower(c, x + w - 38, y - 28, 9, C.pink);
      for (const l of [12, w - 30]) V(c, R(x + l, y + 16, 18, h - 16, [3, 3, 7, 7]), C.terra, 4.6); V(c, R(x + 22, y + 18, w - 44, 26, 3), C.terra, 4.4);
      V(c, R(x - 2, y, w + 4, 21, 5), C.white, 5, { matte: 1 }); for (let kx = x + 14, i = 1; kx < x + w - 6; kx += 14, i++) { line(c, [[kx, y + 2], [kx, y + 19]], 2.6); if (i % 7 !== 3 && i % 7 !== 0) rr(c, kx - 4, y + 1, 8, 11, 2, INK, 0); } break;
    case 'bench':
      legs(); V(c, R(x + 4, y + 46, w - 8, 11, 4), C.terra, 4.2); V(c, R(x + 34, y + 24, 26, 22, [2, 2, 7, 7]), C.coral, 4); V(c, R(x + 66, y + 24, 26, 22, [2, 2, 7, 7]), C.butter, 4);
      V(c, R(x - 5, y, w + 10, 15, 6), C.terra, 4.8); D.cactus(c, x + 28, y, .85); A.plant(c, x + w - 34, y, .42); break;
    case 'nightstand': for (const l of [6, w - 18]) V(c, R(x + l, FLOOR_Y - 10, 12, 10, 3), C.terraD, 4); V(c, R(x, y + 6, w, h - 13, 6), C.pink, 5); V(c, R(x + 10, y + 21, w - 20, 26, 5), C.blush, 4); heart(c, x + w / 2, y + 33, 5, C.coral, 3); V(c, R(x - 5, y, w + 10, 13, 6), C.pink, 4.8); break;
    default: if (p.draw) p.draw(c, p);
  }
}

function exitArt(c, F) {
  const e = F.exit, w = e.x1 - e.x0;
  if (e.kind === 'stairs') { for (let i = 8; i >= 0; i--) { const sx = e.x0 + 10 + i * 4, sw = w - 20 - i * 8, sy = FLOOR_Y - 14 - i * 44; V(c, R(sx + 5, sy + 8, sw - 10, 40, 2), C.white, 4); V(c, R(sx, sy, sw, 15, 5), i % 2 ? C.terra : C.wood, 4.6); V(c, R(sx + sw * .28, sy - 1, sw * .44, 12, 3), C.coral, 0); } }
  if (e.kind === 'vent') { V(c, R(e.x0 - 6, 60, w + 12, 78, 12), '#dfe2f6', 5); V(c, R(e.x0 + 6, 72, w - 12, 54, 7), '#6d5678', 4.4); }
  if (e.kind === 'ladder') V(c, R(e.x0, CEIL_Y - 6, w, 22, 5), C.terraD, 4.8);
}

export function buildBG(F, dpr) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(F.W * dpr); cv.height = Math.ceil(540 * dpr);
  const c = cv.getContext('2d'); c.scale(dpr, dpr);
  walls(c, F);
  // leafy garlands along the ceiling, drooping down beside the arches and corners
  const vines = F.vines || [[14, 300, 7], [F.rooms[0].x1 - 330, F.rooms[0].x1 - 60, 0], [F.rooms[0].x1 + 60, F.rooms[0].x1 + 300, 0], [F.W - 330, F.W - 20, 0]];
  vines.forEach(([a, b, d], i) => A.vine(c, a, b, 42, i + 3 + F.W % 7, [C.pink, C.coral, C.butter, '#fff'][i % 4], d));
  const picture = (x, y, w, h, bg, f) => { A.frame(c, x, y, w, h, bg); f(x + w / 2, y + h / 2); };
  if (F.decor === 'f1') {
    A.catDoor(c, 58, FLOOR_Y); D.hook(c, 160, 170); windowAt(c, 470, 112, 130, 116); A.bunting(c, 330, 460, 90);
    // plate rack by the window, clock, jars
    V(c, R(612, 196, 92, 11, 5), C.terra, 4.6); D.jar(c, 632, 196, C.coral); D.mug(c, 662, 196, C.mint); D.mug(c, 688, 196, C.butter); A.clock(c, 660, 134);
    D.teapot(c, 400, 362); D.jar(c, 446, 362, C.teal); D.mushroom(c, 500, 362);
    picture(850, 130, 84, 74, C.sky, (x, y) => { flower(c, x, y, 15, C.white, C.gold, 3); }); 
    D.rug(c, 540, 460, 150, C.coral, C.pink);
    picture(1190, 130, 96, 100, C.mint, (x, y) => heart(c, x, y, 20, C.coral, 4)); picture(1304, 146, 66, 76, C.butter, (x, y) => star(c, x, y, 16, '#fff', 4));
    D.rug(c, 1260, 460, 190, C.gold, C.butter); D.bunny(c, 1520, FLOOR_Y, .95); A.lamp(c, 1650, FLOOR_Y); A.clock(c, 1895, 170); D.mirror(c, 1780, 150); D.yarn(c, 1720, FLOOR_Y, C.coral);
    windowAt(c, 1990, 112, 140, 116); D.pennants(c, 1420, 1700, 76); A.plant(c, 2185, FLOOR_Y, .95); D.slippers(c, 2030, FLOOR_Y);
  }
  if (F.decor === 'f2') {
    windowAt(c, 400, 122); windowAt(c, 1500, 112, 120, 106); A.bunting(c, 820, 1170, 74); D.hook(c, 1385, 170);
    // toilet
    V(c, R(1600, 318, 50, 58, 9), C.white, 5); V(c, R(1596, 312, 58, 13, 6), C.pink, 4.6); ell(c, 1640, 336, 4, 3.4, C.butter, 3); V(c, SVG(`M1604 392L1658 392Q1656 418 1640 426L1642 ${FLOOR_Y}L1610 ${FLOOR_Y}L1612 426Q1604 414 1604 392Z`, 40), C.white, 4.8); V(c, E(1633, 388, 34, 11), C.pink, 4.8);
    V(c, R(1702, 384, 44, 9, 4), '#dfe2f6', 4); D.mirror(c, 2060, 134); D.rug(c, 1990, 462, 130, C.sky, '#cdeaf6'); D.cactus(c, 2235, FLOOR_Y, 1);
    picture(960, 156, 78, 84, C.butter, (x, y) => heart(c, x, y, 16, C.coral, 4)); A.dogBed(c, 1050, FLOOR_Y, .72); D.bunny(c, 520, FLOOR_Y, 1); D.rug(c, 690, 460, 130, C.pink, C.blush); D.stack(c, 940, FLOOR_Y, 2);
  }
  if (F.decor === 'f3') {
    windowAt(c, 300, 112, 130, 114); A.clock(c, 640, 150); picture(470, 140, 90, 80, C.sky, (x, y) => D.fishbowl(c, x, y + 22, .8)); D.hook(c, 170, 170); D.stack(c, 700, FLOOR_Y, 4); D.pennants(c, 740, 980, 76); D.rug(c, 860, 460, 170, C.teal, '#8fcfcf');
    windowAt(c, 1780, 112, 120, 110); picture(1430, 124, 100, 96, C.butter, (x, y) => star(c, x, y, 20, '#fff', 4)); A.lamp(c, 1306, FLOOR_Y); D.mirror(c, 1722, 160); D.rug(c, 1500, 460, 190, C.gold, C.butter); D.socks(c, 1590, FLOOR_Y); D.bunny(c, 2160, FLOOR_Y, .95);
    // wardrobe with a cat inside
    V(c, R(1920, 146, 142, 302, [22, 22, 6, 6]), C.pink, 5); V(c, R(1934, 162, 114, 278, [14, 14, 4, 4]), '#6d5678', 4.4, { matte: 1 }); line(c, [[1936, 186], [2046, 186]], 5, C.terra);
    [[1956, C.coral], [1984, C.butter], [2012, C.teal], [2034, C.lilac]].forEach(([x, k]) => V(c, SVG(`M${x - 6} 190L${x + 6} 190L${x + 15} 206L${x + 12} 268q-6 6 -12 0q-6 6 -12 0L${x - 15} 206Z`, 20), k, 4)); heart(c, 1991, 152, 7, C.coral, 3);
    // desk chair and coffee corner
    V(c, R(864, FLOOR_Y - 64, 12, 64, 4), C.terraD, 4); V(c, R(902, FLOOR_Y - 64, 12, 64, 4), C.terraD, 4); V(c, R(854, FLOOR_Y - 74, 70, 18, 9), C.coral, 4.6);
    V(c, R(1134, FLOOR_Y - 62, 72, 62, 6), C.butter, 4.8); V(c, R(1128, FLOOR_Y - 68, 84, 13, 6), C.butter, 4.6); V(c, R(1148, FLOOR_Y - 112, 44, 44, 8), C.coral, 4.6); V(c, R(1158, FLOOR_Y - 94, 24, 26, 4), '#7d5a66', 3.8); D.mug(c, 1168, FLOOR_Y - 68, C.white);
  }
  if (F.decor === 'f4') {
    windowAt(c, 1300, 112); windowAt(c, 560, 104, 110, 104); A.bunting(c, 1690, 2090, 72); picture(2150, 132, 86, 90, C.blush, (x, y) => star(c, x, y, 18, C.butter, 4));
    D.pennants(c, 190, 520, 72); D.pennants(c, 920, 1140, 72); D.rug(c, 860, 460, 190, C.blue, C.sky); D.yarn(c, 1480, FLOOR_Y, C.teal); D.yarn(c, 1770, FLOOR_Y, C.butter); D.rug(c, 1920, 460, 180, C.lilac, '#e4d8f3');
    // craft wall: thread rack
    V(c, R(1450, 128, 130, 12, 5), C.terra, 4.4); [C.coral, C.butter, C.teal, C.lilac, C.leaf].forEach((k, i) => { V(c, R(1460 + i * 24, 102, 16, 24, 3), k, 3.8); V(c, R(1457 + i * 24, 98, 22, 6, 3), C.cream, 3.4); });
    // bunk bed (the kid is up top)
    for (const px of [246, 486]) V(c, R(px, 214, 18, 234, [9, 9, 3, 3]), C.terra, 4.8);
    for (const [yy, k] of [[290, C.blue], [400, C.coral]]) { V(c, R(262, yy - 20, 226, 24, 9), C.white, 4.4); A.pillow(c, 292, yy - 26, 48, 26, C.butter, -.05); V(c, R(322, yy - 24, 166, 30, 9), k, 4.6, { pat: within(320, yy - 26, 170, 36, dots('#fff', 17, 2.2)) }); V(c, R(248, yy + 2, 254, 17, 5), C.terra, 4.8); }
    for (let ly = 324; ly < 400; ly += 24) V(c, R(462, ly, 26, 7, 3), C.terra, 3.6);
    A.fort(c, 660, FLOOR_Y, 156); D.bunny(c, 1165, FLOOR_Y, .9);
    // the halfway Cave
    V(c, R(2186, FLOOR_Y - 68, 108, 68, 5), '#e9b273', 5); V(c, R(2210, FLOOR_Y - 42, 60, 42, [30, 30, 0, 0]), '#6d5678', 4.4); A.txt(c, 'CAVE 2', 2240, FLOOR_Y - 54, 14, INK, 'center', 700);
  }
  if (F.decor === 'f5') {
    windowAt(c, 90, 112, 120, 106); A.lamp(c, 990, FLOOR_Y); A.clock(c, 1300, 160); picture(1352, 134, 84, 92, C.butter, (x, y) => A.txt(c, '\u266A', x, y, 42, C.coral, 'center', 700));
    windowAt(c, 1580, 96, 130, 106); D.rug(c, 880, 460, 160, C.coral, C.pink); A.dogBed(c, 2100, FLOOR_Y, .72); D.stack(c, 742, FLOOR_Y, 4); D.yarn(c, 800, FLOOR_Y, C.blue); D.rug(c, 1580, 460, 170, C.lilac, '#e4d8f3'); D.pennants(c, 1740, 2040, 72); D.mushroom(c, 1400, FLOOR_Y); D.bunny(c, 860, 160, .7);
    D.fishbowl(c, 960, 160, .7); picture(820, 214, 100, 80, C.mint, (x, y) => flower(c, x, y, 18, C.white, C.gold, 3));
  }
  if (F.decor === 'f6') {
    windowAt(c, 1620, 110, 150, 114); windowAt(c, 2210, 112, 110, 104); A.lamp(c, 1800, FLOOR_Y); A.dogBed(c, 520, FLOOR_Y, .72); D.rug(c, 1610, 460, 190, C.leafD, C.leaf); D.pennants(c, 1300, 1560, 76); picture(1400, 160, 90, 84, C.sky, (x, y) => flower(c, x, y, 18, C.pink, C.butter, 3));
    for (const [hx, hy] of [[200, 150], [470, 130], [1050, 140], [760, 120]]) { line(c, [[hx - 14, hy], [hx, CEIL_Y + 6], [hx + 14, hy]], 3); A.plant(c, hx, hy + 24, .62); }
    A.plant(c, 190, FLOOR_Y, 1.05); A.plant(c, 2350, FLOOR_Y, .9); D.cactus(c, 760, FLOOR_Y, 1.2); D.mushroom(c, 1140, FLOOR_Y); D.stack(c, 1990, FLOOR_Y, 3); D.bunny(c, 1460, FLOOR_Y, .9);
  }
  if (F.decorate) F.decorate(c);
  for (const p of F.platforms) if (p.kind !== 'none') { ell(c, p.x + p.w / 2, FLOOR_Y + 1, p.y > 150 && !['shelf', 'ledge'].includes(p.kind) ? p.w * .56 : 0, 6, 'rgba(150,70,70,.25)', 0); furniture(c, p); }
  for (const s of F.squeaks) { V(c, R(s.x0, 440, s.x1 - s.x0, 23, 3), C.terraD, 4.4); line(c, [[s.x0 + 14, 450], [s.x0 + 40, 452]], 2.4, '#a85a44'); line(c, [[s.x1 - 46, 453], [s.x1 - 16, 451]], 2.4, '#a85a44'); for (const e of [s.x0 + 6, s.x1 - 6]) ell(c, e, 446, 1.8, 1.8, INK, 0); A.squeak(c, (s.x0 + s.x1) / 2, 440); }
  exitArt(c, F);
  // warm pools of lamp light
  c.save(); c.globalCompositeOperation = 'soft-light'; for (const [x, y, r] of F.glows) glow(c, x, y, r, 'rgba(255,240,190,.75)'); c.restore();
  return cv;
}
