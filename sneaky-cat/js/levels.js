// levels.js: the house. One floor per screen height; each floor scrolls sideways.
import * as A from './art.js';
const { INK, rr, ell, line, poly, heart, star, txt, glow } = A;

export const FLOOR_Y = 448;   // where feet stand on the floor
export const CEIL_Y = 40;

const CREAM = '#fff6e6', PEACH = '#ffe7cf', WOOD = '#ecc196', WOODD = '#d9a777', PINK = '#ffb7c5', MINT = '#b5e6d3', BUT = '#ffe59a', LAV = '#e8e0fa', SKY = '#cfe8f7';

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
      rooms: [{ x0: 0, x1: 1040, wall: PEACH, pat: 'stripes' }, { x0: 1040, x1: 2400, wall: LAV, pat: 'hearts' }],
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
      rooms: [{ x0: 0, x1: 1290, wall: '#fde4ec', pat: 'hearts' }, { x0: 1290, x1: 2300, wall: '#e3f6ee', pat: 'dots' }],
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
      squeaks: [{ x0: 1240, x1: 1350 }, { x0: 860, x1: 960 }],
      glows: [[690, 150, 220], [1650, 150, 240]],
      treats: fishes([[2000, 334], [1822, 336], [1160, 336], [1065, 264], [905, 254], [752, 284], [628, 284], [365, 314], [205, 194], [90, 94]]),
      things: [
        { id: 'tp', type: 'job', x: 1730, y: 400, art: 'tp', verb: 'unroll the toilet paper', noise: 800, word: 'fwip fwip fwip!', sound: 'fwip' },
        { id: 'sock', type: 'bonus', x: 470, y: FLOOR_Y, art: 'sock', verb: 'steal the sock', noise: 150, word: 'yoink!', sound: 'yoink' },
        { id: 'cat1', type: 'rescue', x: 1460, y: FLOOR_Y, art: 'basket', cat: 'stuck', verb: 'free the Sneaky Cat' },
      ],
      guards: [
        { type: 'baby', x: 690 },
        { type: 'dog', x: 1050, bed: 1050, dir: 1, a: 230, b: 1260 },
      ],
    },
    {
      name: 'Floor 3: Office & Bedroom', W: 2400, decor: 'f3',
      entry: { x: 120, dir: 1, drop: true },
      exit: { x0: 2250, x1: 2390, yMin: FLOOR_Y - 4, yMax: FLOOR_Y + 1, kind: 'ladder', verb: 'climb the ladder' },
      jobLabel: "Sit on Mom's laptop",
      rooms: [{ x0: 0, x1: 1210, wall: PEACH, pat: 'stars' }, { x0: 1210, x1: 2400, wall: LAV, pat: 'dots' }],
      platforms: [
        { x: 760, w: 240, y: 368, kind: 'desk' },
        { x: 1010, w: 90, y: 250, kind: 'bookshelf' },
        { x: 1350, w: 300, y: 380, kind: 'bed' },
        { x: 1680, w: 84, y: 380, kind: 'nightstand' },
      ],
      hides: [{ x0: 760, x1: 1000, y0: 400, y1: FLOOR_Y + 2, what: 'under the desk' }, { x0: 1350, x1: 1650, y0: 340, y1: 384, what: 'under the blanket' }],
      boxes: [{ x: 340, kind: 'box' }, { x: 1840, kind: 'basket' }, { x: 560, kind: 'box' }],
      squeaks: [{ x0: 1230, x1: 1330 }, { x0: 2080, x1: 2190 }],
      glows: [[560, 170, 220], [1500, 200, 260]],
      treats: fishes([[340, 336], [560, 336], [800, 322], [1055, 204], [1450, 334], [1500, 318], [1550, 334], [1840, 336], [2150, 400], [2200, 400]]),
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
      rooms: [{ x0: 0, x1: 1210, wall: '#dff0fb', pat: 'stars' }, { x0: 1210, x1: 2400, wall: '#fff0d6', pat: 'dots' }],
      platforms: [
        { x: 1800, w: 240, y: 372, kind: 'desk' },
        { x: 1500, w: 110, y: 290, kind: 'shelf' },
        { x: 980, w: 150, y: 400, kind: 'bouncebed', bounce: true },
        { x: 750, w: 140, y: 200, kind: 'ledge' },
      ],
      hides: [{ x0: 590, x1: 730, y0: FLOOR_Y - 2, y1: FLOOR_Y + 2, what: 'in the blanket fort', fort: 660 }],
      boxes: [{ x: 2080, kind: 'box' }, { x: 1400, kind: 'basket' }, { x: 880, kind: 'box' }],
      squeaks: [{ x0: 1620, x1: 1720 }],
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
      rooms: [{ x0: 0, x1: 1200, wall: '#f3e6d3', pat: 'stripes' }, { x0: 1200, x1: 2400, wall: '#e6e0f7', pat: 'stars' }],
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
      rooms: [{ x0: 0, x1: 1200, wall: '#dff5e6', pat: 'panes' }, { x0: 1200, x1: 2400, wall: '#fff3cf', pat: 'hearts' }],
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
      squeaks: [{ x0: 1300, x1: 1400 }],
      sprinklers: [{ x: 820, w: 70 }],
      glows: [[1700, 200, 260], [500, 160, 240]],
      treats: fishes([[2180, 336], [2105, 254], [1920, 340], [1560, 292], [1610, 278], [1660, 292], [1250, 336], [980, 324], [1080, 324], [660, 336], [655, 244], [240, 400], [200, 400]]),
      things: [
        { id: 'bigplant', type: 'job', x: 380, y: FLOOR_Y, art: 'bigplant', verb: 'dig up the plant', noise: 320, word: 'dig dig dig!', sound: 'fwip' },
        { id: 'flowers', type: 'bonus', x: 1030, y: 370, art: 'flowers', verb: 'nibble the flowers', noise: 0, word: 'nom nom!', sound: 'lick' },
      ],
      guards: [
        { type: 'mom', x: 1800, dir: -1, a: 1290, b: 1960 },   // b stops short so she can never see the spot where you drop in
        { type: 'roomba', x: 1500, dir: 1, a: 1300, b: 2000 },
        { type: 'dog', x: 520, bed: 520, dir: 1, a: 250, b: 1100 },
      ],
    },
  ];
}

// ---------- background (drawn once per floor) ----------
function walls(c, F) {
  for (const r of F.rooms) {
    rr(c, r.x0, CEIL_Y, r.x1 - r.x0, 380, 0, r.wall, 0);
    c.save(); c.beginPath(); c.rect(r.x0, CEIL_Y, r.x1 - r.x0, 380); c.clip();
    if (r.pat === 'stripes') for (let x = r.x0; x < r.x1; x += 48) rr(c, x, CEIL_Y, 24, 380, 0, 'rgba(255,255,255,.45)', 0);
    if (r.pat === 'hearts') for (let y = 70; y < 410; y += 40) for (let x = r.x0 + 20 + ((y / 40 | 0) % 2) * 20; x < r.x1; x += 40) heart(c, x, y, 3.5, 'rgba(160,130,200,.18)', 0);
    if (r.pat === 'dots') for (let y = 66; y < 410; y += 30) for (let x = r.x0 + 14 + ((y / 30 | 0) % 2) * 15; x < r.x1; x += 30) ell(c, x, y, 3, 3, 'rgba(120,150,170,.16)', 0);
    if (r.pat === 'panes') { for (let x = r.x0 + 60; x < r.x1; x += 150) line(c, [[x, CEIL_Y], [x, 418]], 5, 'rgba(255,255,255,.9)'); for (const y of [150, 280]) line(c, [[r.x0, y], [r.x1, y]], 5, 'rgba(255,255,255,.9)'); }
    if (r.pat === 'stars') for (let y = 66; y < 410; y += 34) for (let x = r.x0 + 16 + ((y / 34 | 0) % 2) * 17; x < r.x1; x += 34) star(c, x, y, 4, 'rgba(230,180,90,.25)', 0);
    c.restore();
  }
  // archways between rooms
  for (const r of F.rooms.slice(0, -1)) { const x = r.x1; rr(c, x - 44, CEIL_Y, 16, 380, 0, CREAM, 5); rr(c, x + 28, CEIL_Y, 16, 380, 0, CREAM, 5); rr(c, x - 44, CEIL_Y, 88, 26, 0, CREAM, 5); }
  // ceiling, baseboard, floor
  rr(c, -10, -10, F.W + 20, 52, 0, WOOD, 5); for (let x = 30; x < F.W; x += 120) line(c, [[x, 0], [x, 40]], 2.5, WOODD);
  rr(c, -10, 418, F.W + 20, 24, 0, CREAM, 5);
  rr(c, -10, 440, F.W + 20, 110, 0, WOOD, 5);
  for (let y = 470; y < 540; y += 30) line(c, [[0, y], [F.W, y]], 2.5, WOODD);
  for (let x = 60; x < F.W; x += 160) { line(c, [[x, 442], [x, 470]], 2.5, WOODD); line(c, [[x + 80, 470], [x + 80, 500]], 2.5, WOODD); }
  // outer walls
  rr(c, -10, CEIL_Y, 22, 410, 0, CREAM, 5); rr(c, F.W - 12, CEIL_Y, 22, 410, 0, CREAM, 5);
}
function windowAt(c, x, y, w = 120, h = 110) {
  rr(c, x, y, w, h, 12, CREAM, 5); rr(c, x + 12, y + 12, w - 24, h - 24, 8, '#7b7fc4', 4);
  ell(c, x + w - 34, y + 36, 11, 11, '#fff3b0', 3); star(c, x + 30, y + 40, 5, BUT, 2); star(c, x + 50, y + h - 28, 4, BUT, 2); line(c, [[x + w / 2, y + 12], [x + w / 2, y + h - 12]], 4);
  c.beginPath(); c.moveTo(x - 4, y - 6); c.quadraticCurveTo(x + 14, y + h / 2, x - 4, y + h + 6); c.lineTo(x - 10, y + h + 6); c.lineTo(x - 10, y - 6); A.fs(c, PINK, 4.5);
  c.beginPath(); c.moveTo(x + w + 4, y - 6); c.quadraticCurveTo(x + w - 14, y + h / 2, x + w + 4, y + h + 6); c.lineTo(x + w + 10, y + h + 6); c.lineTo(x + w + 10, y - 6); A.fs(c, PINK, 4.5);
  rr(c, x - 14, y - 12, w + 28, 12, 6, CREAM, 4);
}
function books(c, x, y, w, cols) { for (let bx = x + 6, i = 0; bx < x + w - 14; bx += 14, i++) rr(c, bx, y - 30 + (i % 3) * 3, 11, 30 - (i % 3) * 3, 3, cols[i % cols.length], 3); }

function furniture(c, p) {
  const y = p.y, x = p.x, w = p.w, h = FLOOR_Y - y;
  switch (p.kind) {
    case 'fridge':
      rr(c, x, y, w, h, 16, SKY, 5); line(c, [[x + 4, y + 64], [x + w - 4, y + 64]], 4); line(c, [[x + w - 16, y + 16], [x + w - 16, y + 50]], 4); line(c, [[x + w - 16, y + 80], [x + w - 16, y + 130]], 4);
      rr(c, x + 20, y + 86, 28, 22, 4, PINK, 3); heart(c, x + 34, y + 97, 4, '#fff', 2); ell(c, x + 66, y + 26, 9, 9, BUT, 3); break;
    case 'counter':
      rr(c, x + 6, y + 12, w - 12, h - 10, 8, CREAM, 5); rr(c, x, y, w, 16, 8, PINK, 4.5);
      for (let i = 0; i < 3; i++) { const dx = x + 20 + i * (w - 40) / 3; rr(c, dx, y + 26, (w - 40) / 3 - 12, h - 44, 8, PEACH, 3.5); rr(c, dx + ((w - 40) / 3 - 12) / 2 - 8, y + 38, 16, 5, 2.5, WOODD, 0); }
      ell(c, x + 50, y - 14, 22, 14, MINT, 4.5); rr(c, x + 44, y - 34, 12, 10, 3, MINT, 3.5); line(c, [[x + 68, y - 18], [x + 80, y - 28]], 4); break;
    case 'shelf':
      rr(c, x, y, w, 12, 6, WOODD, 4.5); A.plant(c, x + 24, y, .42); rr(c, x + 56, y - 24, 18, 24, 4, PINK, 3.5); rr(c, x + 78, y - 18, 16, 18, 4, SKY, 3.5); break;
    case 'sofa': A.sofa(c, p.sx, FLOOR_Y, p.sw); break;
    case 'bookshelf':
      rr(c, x, y, w, h, 10, '#f3c79d', 5); for (let yy = y + 60, i = 0; yy < FLOOR_Y - 10; yy += 56, i++) { line(c, [[x + 4, yy], [x + w - 4, yy]], 4); books(c, x, yy, w, [[PINK, MINT, BUT], ['#c9b6f2', SKY, PINK], [MINT, BUT, '#c9b6f2']][i % 3]); } break;
    case 'sidetable': A.sideTable(c, x + w / 2, FLOOR_Y); break;
    case 'ledge': rr(c, x - 10, y, w + 20, 14, 6, WOODD, 4.5); break;
    case 'dresser':
      rr(c, x, y, w, h, 10, '#c9b6f2', 5); for (let yy = y + 20; yy < FLOOR_Y - 30; yy += 52) { rr(c, x + 10, yy, w - 20, 40, 6, '#ddd0fa', 3.5); ell(c, x + w / 2, yy + 20, 4, 4, INK, 0); }
      rr(c, x + 30, y - 26, 22, 26, 5, MINT, 3.5); heart(c, x + 41, y - 13, 4, '#fff', 2); break;
    case 'changing':
      rr(c, x + 8, y + 10, 12, h - 10, 4, WOODD, 4); rr(c, x + w - 20, y + 10, 12, h - 10, 4, WOODD, 4); rr(c, x, y, w, 16, 8, MINT, 4.5); rr(c, x + 14, y + 44, w - 28, 12, 4, WOODD, 3.5); rr(c, x + 24, y + 56, 36, 24, 6, '#fff', 3); break;
    case 'crib':
      rr(c, x, y + 8, w, h - 8, 10, CREAM, 5); for (let bx = x + 16; bx < x + w; bx += 18) line(c, [[bx, y + 12], [bx, FLOOR_Y - 30]], 3);
      rr(c, x - 8, y - 4, w + 16, 14, 7, PINK, 4.5); rr(c, x + 6, FLOOR_Y - 34, w - 12, 18, 6, '#ffd1dc', 3.5);
      line(c, [[x + w / 2, CEIL_Y], [x + w / 2, 120]], 2.5); [[-30, BUT], [0, MINT], [30, PINK]].forEach(([d, f]) => { line(c, [[x + w / 2 + d, 120], [x + w / 2 + d, 140]], 2); star(c, x + w / 2 + d, 148, 8, f, 3); }); line(c, [[x + w / 2 - 36, 120], [x + w / 2 + 36, 120]], 3); break;
    case 'tub':
      rr(c, x, y, w, h - 4, [12, 12, 40, 40], '#fff', 5); ell(c, x + 60, y - 4, 16, 10, MINT, 3); ell(c, x + 100, y - 10, 11, 8, MINT, 3); ell(c, x + 80, y - 18, 8, 6, MINT, 3);
      rr(c, x + w - 30, y - 70, 10, 70, 4, '#d7dbe8', 3.5); rr(c, x + w - 50, y - 76, 30, 12, 6, '#d7dbe8', 3.5); break;
    case 'desk':
      rr(c, x + 10, y + 10, 14, h - 10, 4, WOODD, 4); rr(c, x + w - 24, y + 10, 14, h - 10, 4, WOODD, 4); rr(c, x + w - 90, y + 14, 66, 50, 6, '#f3c79d', 4); rr(c, x, y, w, 16, 8, '#f3c79d', 4.5);
      rr(c, x + 20, y - 28, 30, 28, 6, MINT, 3.5); line(c, [[x + 26, y - 28], [x + 22, y - 42]], 3); line(c, [[x + 36, y - 28], [x + 38, y - 44]], 3, PINK); break;
    case 'bed':
      rr(c, x - 16, y - 60, 30, h + 60, 12, '#f3c79d', 5); rr(c, x + w - 14, y - 20, 26, h + 20, 12, '#f3c79d', 5);
      rr(c, x, y, w, h - 14, 10, '#fff', 5); rr(c, x + 12, y - 22, 80, 30, 14, '#fff6e6', 4.5);
      rr(c, x + 70, y - 6, w - 80, h - 6, 12, '#ffd1dc', 5); for (let hx = x + 100; hx < x + w - 20; hx += 40) heart(c, hx, y + 26, 6, '#fff', 0); break;
    case 'bouncebed':
      for (let sx = x + 20; sx < x + w - 10; sx += 28) { c.beginPath(); c.moveTo(sx, y + 14); c.lineTo(sx + 8, y + 22); c.lineTo(sx - 4, y + 30); c.lineTo(sx + 8, y + 38); A.st(c, 3); }
      rr(c, x + 4, y + 38, w - 8, 10, 5, WOODD, 4); rr(c, x, y, w, 18, 9, '#c9b6f2', 5); for (let hx = x + 24; hx < x + w - 10; hx += 34) star(c, hx, y + 9, 5, '#fff', 0); break;
    case 'piano':
      rr(c, x + 6, y - 60, w - 12, 60, 10, '#6b5a7a', 5); rr(c, x + 30, y - 50, w - 60, 30, 6, '#fff6e6', 3.5); line(c, [[x + 50, y - 40], [x + w - 50, y - 40]], 2); line(c, [[x + 50, y - 32], [x + w - 70, y - 32]], 2);
      rr(c, x + 12, y + 16, 16, h - 16, 4, '#6b5a7a', 4.5); rr(c, x + w - 28, y + 16, 16, h - 16, 4, '#6b5a7a', 4.5);
      rr(c, x, y, w, 20, 5, '#fff', 5); for (let kx = x + 14; kx < x + w - 6; kx += 14) { line(c, [[kx, y + 2], [kx, y + 18]], 2); if (((kx - x) / 14 | 0) % 7 !== 3 && ((kx - x) / 14 | 0) % 7 !== 0) rr(c, kx - 4, y + 1, 8, 11, 2, INK, 0); } break;
    case 'bench':
      rr(c, x + 10, y + 10, 14, h - 10, 4, WOODD, 4); rr(c, x + w - 24, y + 10, 14, h - 10, 4, WOODD, 4); rr(c, x + 6, y + 50, w - 12, 10, 4, WOODD, 3.5); rr(c, x, y, w, 16, 6, WOOD, 4.5);
      A.plant(c, x + 30, y, .4); rr(c, x + 60, y - 20, 22, 20, [3, 3, 8, 8], '#ff9fb0', 3.5); rr(c, x + w - 50, y - 14, 30, 14, 4, '#b9c0d6', 3.5); break;
    case 'nightstand':
      rr(c, x, y, w, h, 8, '#c9b6f2', 5); rr(c, x + 10, y + 16, w - 20, 26, 5, '#ddd0fa', 3.5); ell(c, x + w / 2, y + 29, 3.5, 3.5, INK, 0); break;
  }
}

function exitArt(c, F) {
  const e = F.exit;
  if (e.kind === 'stairs') for (let i = 0; i < 9; i++) rr(c, e.x0 + 10 + i * 4, FLOOR_Y - 14 - i * 44, e.x1 - e.x0 - 20 - i * 8, 16, 4, i % 2 ? WOODD : WOOD, 4);
  if (e.kind === 'vent') { rr(c, e.x0 - 4, 64, e.x1 - e.x0 + 8, 72, 10, '#d7dbe8', 5); rr(c, e.x0 + 6, 74, e.x1 - e.x0 - 12, 52, 6, '#5c5470', 4); }
  if (e.kind === 'ladder') { rr(c, e.x0, CEIL_Y - 4, e.x1 - e.x0, 20, 4, WOODD, 4.5); }
}

export function buildBG(F, dpr) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(F.W * dpr); cv.height = Math.ceil(540 * dpr);
  const c = cv.getContext('2d'); c.scale(dpr, dpr);
  walls(c, F);
  // per-floor decorations
  if (F.decor === 'f1') {
    A.catDoor(c, 50, FLOOR_Y); windowAt(c, 470, 110); A.bunting(c, 120, 330, 70);
    rr(c, 400, 90, 60, 80, 10, MINT, 5); rr(c, 590, 90, 60, 80, 10, MINT, 5); ell(c, 445, 150, 4, 4, INK, 0); ell(c, 605, 150, 4, 4, INK, 0);
    line(c, [[690, CEIL_Y], [690, 90]], 3.5); poly(c, [[664, 118], [716, 118], [704, 90], [676, 90]], BUT, 4.5);
    A.frame(c, 1180, 130, 90, 100, MINT); heart(c, 1225, 180, 11, PINK, 3); A.frame(c, 1290, 150, 60, 70, BUT); star(c, 1320, 185, 10, '#fff', 2.5);
    A.lamp(c, 1650, FLOOR_Y); windowAt(c, 1990, 110, 130, 110); A.clock(c, 1560, 120); ell(c, 1250, 452, 170, 14, '#f6c6d4', 4.5);
    A.plant(c, 2150, FLOOR_Y, .8);
  }
  if (F.decor === 'f2') {
    windowAt(c, 400, 120); windowAt(c, 1500, 110, 110, 100); A.bunting(c, 860, 1180, 70);
    rr(c, 1600, 330, 44, 44, 8, '#fff', 4.5); ell(c, 1622, 384, 30, 14, '#fff', 4.5); rr(c, 1614, 390, 16, 58, 4, '#fff', 4); rr(c, 1700, 384, 40, 8, 4, '#d7dbe8', 3);
    rr(c, 2010, 160, 90, 120, 14, SKY, 5); rr(c, 2020, 170, 70, 100, 10, '#eaf6fd', 3);
    A.frame(c, 940, 150, 70, 80, BUT); heart(c, 975, 190, 9, PINK, 3); ell(c, 1050, FLOOR_Y + 6, 70, 12, '#f6c6d4', 4);
    A.dogBed(c, 1050, FLOOR_Y, .6);
  }
  if (F.decor === 'f3') {
    windowAt(c, 300, 110); A.clock(c, 640, 120); A.frame(c, 1100, 120, 70, 80, MINT); heart(c, 1135, 160, 9, PINK, 3);
    windowAt(c, 1820, 110, 130, 110); A.frame(c, 1420, 120, 90, 100, BUT); star(c, 1465, 170, 12, '#fff', 3); A.lamp(c, 1300, FLOOR_Y);
    rr(c, 1930, 150, 130, 300, [16, 16, 0, 0], '#f3c79d', 5); rr(c, 1942, 162, 106, 288, [10, 10, 0, 0], '#7a6a8a', 4);
    ell(c, 2060, FLOOR_Y + 6, 0, 0, null, 0);
    rr(c, 860, FLOOR_Y - 76, 60, 76, 12, PINK, 4.5); rr(c, 852, FLOOR_Y - 110, 76, 40, 12, PINK, 4.5);
  }
  if (F.decor === 'f3') { rr(c, 1140, FLOOR_Y - 60, 64, 60, 8, CREAM, 4.5); rr(c, 1152, FLOOR_Y - 96, 40, 38, 8, '#6b5a7a', 4.5); rr(c, 1160, FLOOR_Y - 72, 24, 14, 4, '#fff', 3); }
  if (F.decor === 'f4') {
    windowAt(c, 1300, 110); windowAt(c, 560, 100, 110, 100); A.bunting(c, 1700, 2100, 70); A.frame(c, 2150, 130, 80, 90, PINK); star(c, 2190, 175, 12, '#fff', 3);
    // bunk bed (the kid is up top)
    rr(c, 250, 220, 14, 228, 5, WOODD, 4.5); rr(c, 486, 220, 14, 228, 5, WOODD, 4.5); rr(c, 250, 290, 250, 22, 8, '#fff', 5); rr(c, 264, 276, 222, 18, 8, '#a9d8f5', 4.5);
    rr(c, 250, 400, 250, 22, 8, '#fff', 5); rr(c, 264, 386, 222, 18, 8, PINK, 4.5); for (let ly = 320; ly < 400; ly += 24) line(c, [[470, ly], [486, ly]], 4);
    A.fort(c, 660, FLOOR_Y, 150);
    // the halfway Cave
    rr(c, 2190, FLOOR_Y - 64, 100, 64, 6, '#e8b27a', 5); rr(c, 2212, FLOOR_Y - 40, 56, 40, [28, 28, 0, 0], '#5c5470', 4); txt(c, 'CAVE 2', 2240, FLOOR_Y - 52, 13, INK, 'center', 700);
    ell(c, 1100, 452, 150, 12, '#c9e6f7', 4);
  }
  if (F.decor === 'f5') {
    windowAt(c, 100, 110, 110, 100); A.clock(c, 1250, 120); A.lamp(c, 980, FLOOR_Y); A.frame(c, 1330, 130, 80, 90, BUT); txt(c, '\u266A', 1370, 176, 34, INK, 'center', 700);
    windowAt(c, 1560, 90, 120, 100); ell(c, 880, 454, 120, 12, '#f6c6d4', 4); A.dogBed(c, 2100, FLOOR_Y, .6);
    for (const bx of [130]) { rr(c, bx - 10, 250, 60, 198, 8, '#f3c79d', 5); books(c, bx - 10, 310, 60, [PINK, MINT, BUT]); books(c, bx - 10, 370, 60, ['#c9b6f2', SKY, PINK]); books(c, bx - 10, 430, 60, [MINT, BUT, SKY]); }
  }
  if (F.decor === 'f6') {
    windowAt(c, 1620, 100, 140, 110); windowAt(c, 2180, 110, 110, 100); A.lamp(c, 1800, FLOOR_Y); A.dogBed(c, 520, FLOOR_Y, .6);
    for (const [hx, hy] of [[200, 150], [470, 130], [1050, 140], [720, 120]]) { line(c, [[hx, CEIL_Y], [hx, hy - 20]], 2.5); A.plant(c, hx, hy + 20, .5); }
    A.plant(c, 120, FLOOR_Y - 0, .9); ell(c, 1610, 452, 170, 14, '#cdeccf', 4.5); A.plant(c, 2330, FLOOR_Y, .8);
  }
  for (const p of F.platforms) if (p.kind !== 'none') furniture(c, p);
  for (const s of F.squeaks) { rr(c, s.x0, 440, s.x1 - s.x0, 12, 3, WOODD, 3.5); A.squeak(c, (s.x0 + s.x1) / 2, 440); }
  exitArt(c, F);
  // soft night tint + warm light pools
  c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ece5fb'; c.fillRect(0, 0, F.W, 540); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; for (const [x, y, r] of F.glows) glow(c, x, y, r, 'rgba(255,230,170,.5)'); c.restore();
  return cv;
}
