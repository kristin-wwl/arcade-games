// game.js: Sneaky Cat. Runs every house, and hands over to map.js in the neighborhood.
// Imports run first, but none of them add key listeners. The first thing this file does is
// install the switch-bounce filter, BEFORE any other key listener exists.
import { installDebounce } from './debounce.js';
import { initInput, held, clearHeld, labelFor, colorFor, toggleFullscreen, currentDevice } from './controls.js';
import { sfx, unlockAudio, setMusic, isMusicOn, duckMusic } from './audio.js';
import * as A from './art.js';
import { skyBG, titleHouse, roofTop, caveRoom, bubbleTitle } from './scenes.js';
import { buildBG, FLOOR_Y, CEIL_Y } from './levels.js';
import { HOUSES } from './houses.js';
import { openMap, stepMap, drawMap, mapPress, mapPoint, mapInfo, wearing } from './map.js';
import { cuckooClock, FALL } from './grandma.js';
import { drawSheep, drawGoose, FARM_FALL } from './farm.js';
import { drawChandelier, drawDot, FANCY_FALL, BUTLER } from './fancy.js';
import { TOWER_FALL } from './tower.js';
import { drawWave, drawCrab, BEACH_FALL, SURFER } from './beach.js';
import { save, persist, eraseSave, hasProgress } from './save.js';

installDebounce(window);

const VW = 960, VH = 540;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const DPR = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
cv.width = VW * DPR; cv.height = VH * DPR;

const { INK, rr, ell, txt, line, poly, star, heart, glow, CATS } = A;
const JUMP_V = 760, GRAV = 2000, RUN = 235, ZOOM = 400, TIP = 100, SPACING = 58, BOX_W = 96, BOX_H = 66;
const GUARD = {
  mom:    { speed: 74, range: 320, band: 400, rate: 1.0, pauseT: 1.6 },   // band 400: only cats down on the floor can be seen. Up on anything = safe
  dog:    { speed: 115, range: 220, band: 340, rate: 1.25, pauseT: 0.8 },   // short sight, but sees cats on low furniture too
  kid:    { range: 0, band: 385, rate: 1.2 },                            // only sees what's in the flashlight spot
  grandma:{ speed: 0, range: 250, band: 400, rate: 1.0 },               // asleep until a noise wakes her
  nana:   { speed: 56, range: 250, band: 400, rate: 0.95, pauseT: 1.8 },  // Grandma on her feet: slow, and she can't see very far
  farmer: { speed: 66, range: 250, band: 400, rate: 0.95, pauseT: 1.7 },  // walks the barn, never looks at what's riding the sheep
  surfer: { speed: 72, range: 260, band: 400, rate: 0.95, pauseT: 1.6 },  // beach house: a wave in the face means no peeking for a bit
  butler: { speed: 68, range: 250, band: 400, rate: 0.95, pauseT: 1.6 },   // fancy house: never looks up at the chandeliers
  crab:   { speed: 105, range: 0, band: 9999, rate: 0, pauseT: 0.7 },    // pinchy! Jump over it, like the Roomba
  goose:  { range: 0, band: 9999, rate: 0 },                             // can't catch you, but step in front of her and HONK!
  roomba: { speed: 95, range: 0, band: 9999, rate: 0, pauseT: 0.5 },     // can't see at all: just don't bump into it
};
const caveFloor = i => i - i % 3;   // there is a Cave every three floors: floor 1, 4, and in the tower also 7 and 10
const CAUGHT = {
  mom:    { say: 'Sneaky Cat, go back to your cave!', back: caveFloor, caption: 'Back to the Cave!' },
  grandma:{ say: 'Oh my! Sneaky Cat, go back to your cave!', back: caveFloor, caption: 'Back to the Cave!' },
  nana:   { say: 'Sneaky Cat, go back to your cave, dearie!', back: caveFloor, caption: 'Back to the Cave!' },
  surfer: { say: 'Duuude! Sneaky Cat, go back to your cave!', back: caveFloor, caption: 'Back to the Cave!' },
  butler: { say: 'Ahem. Sneaky Cat, kindly return to your cave!', back: caveFloor, caption: 'Back to the Cave!' },
  farmer: { say: 'Well, I never! Sneaky Cat, go back to your cave!', back: caveFloor, caption: 'Back to the Cave!' },
  kid:    { say: 'KITTIES!! COME CUDDLE!', back: i => i, caption: 'Back to the start of this floor!' },
  dog:    { say: 'WOOF! WOOF!', back: i => i, caption: 'Back to the start of this floor!' },
  roomba: { say: 'BEEP BOOP! INTRUDER!', back: i => Math.max(0, i - 1), caption: 'Bonk! Back down 1 floor.' },
};
const MESS = {
  vase: 'My vase! It is in a hundred pieces!', butter: 'Why are there tongue marks in the butter?!',
  tp: 'The toilet paper is EVERYWHERE!', sock: 'Where is my other sock?!',
  laptop: 'My work email just says jjjjjjjjjj!', plant: 'There is dirt all over the bedroom!',
  blocks: 'Who knocked over the block tower?!', crayons: 'Crayons! All over the floor!',
  piano: 'Who was playing the piano at midnight?!', globe: 'The globe rolled under the couch!',
  bigplant: 'My fern! Somebody dug it up!', flowers: 'Something ate my flowers!',
};

const WAVE = { every: 9, warn: 2.4, speed: 850, wipe: 3.2 };   // calm seconds, 'here it comes' seconds, how fast it rolls, how long wet eyes last
const BUMPERS = ['roomba', 'crab'];                            // can't see you, but don't bump into them
const CUCKOO = { every: 9, warn: 1.6, len: 5.5 };   // quiet seconds, wiggle warning, loud seconds
const NANA = { hair: '#ebe7f2', robe: '#f6bccb', belt: '#e79ab0', noMug: true, glasses: true };
const LOOK = { farmer: A.FARMER, surfer: SURFER, butler: BUTLER };
const FALLS = { ...FALL, ...FARM_FALL, ...BEACH_FALL, ...FANCY_FALL, ...TOWER_FALL };
const PEOPLE = ['mom', 'grandma', 'nana', 'farmer', 'surfer', 'butler'];   // caught by a person = back to a Cave
const SHEEP = { w: 92, y: FLOOR_Y - 70, speed: 80, hurry: 185, rest: 1.3 };
const KEYS = Object.keys(CATS);

let S = null;          // game state
let mode = 'title';    // title | howto | card | play | trans | caught | paused | roof | win
let menuIdx = 0, pauseFrom = 'play', toastMsg = null, lastT = performance.now();
let fontsReady = false;

// The neighborhood. at = which house to stand next to, unlock = house whose padlock pops off.
const mapHost = { enter(i) { S.trans = { t: 0, to: 'house', house: i, swapped: false }; mode = 'trans'; }, toast, drawCave: () => { drawCave(); A.prompt(ctx, VW / 2, 484, colorFor('main'), labelFor('main'), 'back outside'); } };
function startHub(at = -1, unlock = -1) {
  S = { hub: true, crew: save.crew.map(k => CATS[k]), parts: [], stats: {}, trans: null, banner: 0 };
  toastMsg = null; menuIdx = 0; duckMusic(false); mode = 'map'; openMap(mapHost, at, unlock);
}
function saveHouse() {   // remember which floor you reached, so leaving never loses your place
  const s = S.stats; save.at[S.id] = { fi: S.fi, open: S.floors.map(F => F.done), stats: { ...s, done: [...s.done] } }; persist();
}
function beatHouse() {
  const first = !save.beaten.includes(S.id);
  if (first) save.beaten.push(S.id);
  S.firstWin = first; save.treats += S.stats.treats; save.best[S.id] = Math.max(save.best[S.id] || 0, score().total); delete save.at[S.id]; persist();
}

function newGame(h, resume = false) {
  const H = HOUSES[h], floors = H.floors();
  for (const F of floors) F.things = F.things.filter(t => t.type !== 'rescue' || !save.crew.includes(t.cat));   // cats you already freed stay in your crew
  S = {
    h, id: H.id, floors, fi: 0, F: null, camX: 0, parts: [], fallers: [], trail: [],
    crew: save.crew.map(k => CATS[k]),
    L: { x: 0, y: FLOOR_Y, vx: 0, vy: 0, dir: 1, onGround: true, onPlat: false, crouch: false, coyote: 0, buf: 0, drop: 0, ph: 0, sq: 0 },
    stats: { caught: 0, time: 0, bonus: 0, rescued: 0, jobs: 0, done: [] },
    caughtBy: null, timer: 0, trans: null, roofT: 0,
  };
  for (const F of floors) { F.done = false; F.mess = []; for (const t of F.things) t.done = false; setupFloor(F); }
  S.stats.treats = 0; S.snug = 0;
  const at = resume && save.at[H.id];
  if (at && floors[at.fi]) {
    S.stats = { ...S.stats, ...at.stats };
    floors.forEach((F, i) => { F.done = !!(at.open && at.open[i]); for (const t of F.things) t.done = S.stats.done.includes(t.id); });
    enterFloor(at.fi);
    if (at.fi > 0) toast(`Welcome back! Picking up on floor ${at.fi + 1}.`, 3);
  } else { delete save.at[H.id]; enterFloor(0); }
}

// boxes become a hide spot AND something to hop on; fish treats go over every perch and along the floor
function setupFloor(F) {
  if (!F.setup) {
    F.setup = true;
    for (const b of F.boxes || []) {
      b.x0 = b.x - BOX_W / 2; b.x1 = b.x + BOX_W / 2;
      F.platforms.push({ x: b.x0, w: BOX_W, y: FLOOR_Y - BOX_H, kind: 'none' });
      F.hides.push({ x0: b.x0 - 14, x1: b.x1 + 14, y0: FLOOR_Y - BOX_H - 2, y1: FLOOR_Y + 2, what: b.kind === 'basket' ? 'in the laundry basket' : b.kind === 'hay' ? 'in the haystack' : 'in the box', box: b });
    }
    for (const w of F.sheep || []) { w.plat = { x: w.x - SHEEP.w / 2, w: SHEEP.w, y: SHEEP.y, kind: 'none', sheep: w }; F.platforms.push(w.plat); }
    for (const w of F.swings || []) { w.w = w.w || 124; w.at = w.x; w.plat = { x: w.x - w.w / 2, w: w.w, y: w.y, kind: 'none', swing: w }; F.platforms.push(w.plat); }
  }
  F.keysWalk = 0;
  F.treats = F.treats.map(t => ({ x: t.x, y: t.y, got: false }));
}

function enterFloor(i) {
  S.fi = i; S.F = S.floors[i];
  const F = S.F;
  if (!F.bg) F.bg = buildBG(F, DPR);
  F.clk = F.clock ? { t: 5, on: false, warn: false } : null;
  F.guardsLive = F.guards.map(g => ({ ...g, ...(GUARD[g.type] || {}), state: g.type === 'dog' || g.type === 'grandma' ? 'sleep' : g.desk ? 'busy' : 'patrol', sus: 0, t: g.desk ? 3.2 : 0, cyc: 0, spot: g.mid || 0, phase: 0, hold: 0, tx: 0, ph: 0, flip: 0, cry: 0, cryT: 0, awake: 0, alerted: false }));
  if (F.done) for (const g of F.guardsLive) if (g.rate) g.rate *= 0.55;   // sent back through a floor you already finished: everyone there is slower to notice you
  for (const w of F.sheep || []) Object.assign(w, { at: w.x, go: w.dir || 1, rest: 0, fast: 0, dx: 0, ph: 0, sq: 0 });
  for (const w of F.swings || []) Object.assign(w, { t: 0, at: w.x, dx: 0 });
  for (const d of F.dots || []) Object.assign(d, { t: 0, at: d.a, zip: 0 });
  S.ride = 0; S.L.chase = 0;
  F.wv = F.wave ? { t: 6, on: false, warn: false, x: 0, dir: Math.sign(F.entry.x - F.exit.x0) } : null;   // the wave always rolls against you
  F.spr = (F.sprinklers || []).map(s => ({ ...s, t: 1.5, on: false }));
  const L = S.L;
  Object.assign(L, { x: F.entry.x, y: F.entry.drop ? 200 : FLOOR_Y, vx: 0, vy: 0, dir: F.entry.dir, onGround: !F.entry.drop, crouch: false, buf: 0, drop: 0, stun: 0, safe: 0 });
  S.trail = [{ x: L.x, y: L.y, dir: L.dir, crouch: false, air: false, cum: 0 }];
  S.camX = clamp(L.x - VW / 2, 0, F.W - VW);
  S.fallers = []; S.parts = [];
  S.banner = 3.6;
  saveHouse();
}

// ---------- input ----------
initInput({
  onPress: a => { unlockAudio(); press(a); },
  onFocusLost: () => { if (['play', 'trans', 'map'].includes(mode)) pause(); },
});

function pause() { if (mode === 'paused') return; pauseFrom = mode; mode = 'paused'; menuIdx = 0; clearHeld(); duckMusic(true); }
function resume() { mode = pauseFrom; duckMusic(false); lastT = performance.now(); }

async function fullscreen() { const ok = await toggleFullscreen(); if (!ok) toast('Full screen is not allowed here. Open the game in its own tab.', 3); }
// Escape / COIN on the title screen: tell the Williams Arcade page (if we are inside it) to close the game
function exitToArcade() { window.parent.postMessage({ type: 'williams-arcade:exit' }, '*'); }
function music() { setMusic(!isMusicOn()); toast(isMusicOn() ? 'Music on' : 'Music off', 1.2); }

function menuMove(a, n) { if (a === 'up') { menuIdx = (menuIdx + n - 1) % n; sfx.move(); } if (a === 'down') { menuIdx = (menuIdx + 1) % n; sfx.move(); } }

let eraseAsk = false;
const TITLE_ITEMS = () => ['Play', 'How to play', 'Full screen', ...(hasProgress() ? [eraseAsk ? 'Really erase it all?' : 'Start over'] : [])];
const PAUSE_ITEMS = () => ['Keep playing', ...(S.hub ? [] : ['Restart the house', 'Go outside']), document.fullscreenElement ? 'Leave full screen' : 'Full screen', isMusicOn() ? 'Music: on' : 'Music: off', 'Quit to title'];

function press(a) {
  if (a === 'fullscreen') { fullscreen(); return; }
  if (a === 'music') { music(); return; }
  switch (mode) {
    case 'title':
      menuMove(a, TITLE_ITEMS().length); if (a === 'up' || a === 'down') eraseAsk = false;
      if (a === 'main' || a === 'start') {
        sfx.choose();
        const it = a === 'start' ? 'Play' : TITLE_ITEMS()[menuIdx];
        if (it === 'Start over') { eraseAsk = true; break; }
        if (/^Really/.test(it)) { eraseSave(); S = null; menuIdx = 0; }
        eraseAsk = false;
        if (it === 'Play') startHub();
        if (it === 'How to play') mode = 'howto';
        if (it === 'Full screen') fullscreen();
      }
      if (a === 'coin') exitToArcade();
      break;
    case 'howto':
      if (a === 'second' || a === 'coin' || a === 'main' || a === 'start') { sfx.choose(); mode = 'title'; }
      break;
    case 'card':
      if (a === 'main' || a === 'start') { sfx.choose(); if (!nextCard()) mode = 'play'; }
      if (a === 'second' || a === 'coin') startHub(S.h);
      break;
    case 'play': playPress(a); break;
    case 'map': if (!mapPress(a)) pause(); break;
    case 'trans': case 'caught':
      if (a === 'start' || a === 'coin') pause();
      break;
    case 'roof':
      if (a === 'start' || a === 'coin') pause();
      if (a === 'main') { if (S.roofT < 7.2) S.roofT = 7.2; else mode = 'win'; }
      break;
    case 'paused': {
      const items = PAUSE_ITEMS();
      menuMove(a, items.length);
      if (a === 'second' || a === 'coin' || a === 'start') { resume(); break; }
      if (a === 'main') {
        sfx.choose();
        const it = items[menuIdx];
        if (it === 'Keep playing') resume();
        else if (it === 'Restart the house') { newGame(S.h); mode = 'play'; duckMusic(false); }
        else if (it === 'Go outside') startHub(S.h);
        else if (/full screen/i.test(it)) fullscreen();
        else if (/^Music/.test(it)) music();
        else if (it === 'Quit to title') { mode = 'title'; menuIdx = 0; duckMusic(false); }
      }
      break;
    }
    case 'win':
      if (a === 'main' || a === 'start' || a === 'coin') { sfx.choose(); const all = S.firstWin && save.beaten.length === HOUSES.length; startHub(S.h, S.firstWin ? S.h + 1 : -1); if (all) toast('All six houses! The sneakiest cats in the whole neighborhood!', 7); }
      if (a === 'second') { sfx.choose(); newGame(S.h); mode = 'play'; }
      break;
  }
}
// one-time picture cards that explain a rule, shown before the first sneak into a house that uses it
let card = null;
function nextCard() {
  const list = [['sight', A.drawG]]; if (HOUSES[S.h].card) list.push([HOUSES[S.h].id, HOUSES[S.h].card]);
  const c = list.find(([k]) => !save.seen[k]);
  if (!c) return false;
  save.seen[c[0]] = true; persist(); card = c[1]; mode = 'card'; return true;
}

function playPress(a) {
  const L = S.L;
  if (a === 'start' || a === 'coin') { pause(); return; }
  if (L.stun > 0 && a !== 'start' && a !== 'coin') return;   // dizzy from the Roomba
  if (a === 'main') L.buf = 0.12;
  if (a === 'second') { interact(); }
  if (a === 'meow' && L.onPlat && L.plat && L.plat.sheep) { const w = L.plat.sheep; w.fast = 2.6; w.rest = 0; sfx.meow(); sfx.baa(); word(L.x, L.y - 70, 'giddy-up!', true); return; }   // riders steer clear of trouble: this meow is just for the sheep
  if (a === 'meow') { sfx.meow(); word(L.x + L.dir * 30, L.y - 70, 'mrrp?'); makeNoise(L.x, 260); }
  if (a === 'up') { tryExit(); }
}

// ---------- mouse / trackpad: click any menu item or button ----------
let hits = [];
function addHit(x, y, w, h, fn, i) { hits.push({ x, y, w, h, fn, i }); }
function hitAt(e) {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
  for (let k = hits.length - 1; k >= 0; k--) { const h = hits[k]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h; }
  return null;
}
cv.addEventListener('pointermove', e => {
  const h = hitAt(e);
  cv.style.cursor = h || mode === 'map' || ['card', 'howto', 'roof'].includes(mode) ? 'pointer' : 'default';
  if (h && h.i !== undefined && h.i !== menuIdx) { menuIdx = h.i; sfx.move(); }
});
cv.addEventListener('pointerdown', e => {
  unlockAudio();
  const h = hitAt(e);
  if (h) { if (h.i !== undefined) menuIdx = h.i; h.fn(); return; }
  if (mode === 'map') { const r = cv.getBoundingClientRect(); mapPoint((e.clientX - r.left) / r.width * 1600, (e.clientY - r.top) / r.height * 900); return; }
  if (['card', 'howto', 'roof'].includes(mode)) press('main');
});

// ---------- helpers ----------
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function toast(text, t = 2) { toastMsg = { text, t }; }
function word(x, y, text, big) { S.parts.push({ x, y, vy: -40, t: 0, life: 1.4, text, big }); }
function puff(x, y, n = 8) { for (let i = 0; i < n; i++) S.parts.push({ x, y, vx: (Math.random() - .5) * 220, vy: -Math.random() * 220, t: 0, life: .9, star: Math.random() < .5 }); }

function dust(x, y, n) { for (let i = 0; i < n; i++) S.parts.push({ x: x + (Math.random() - .5) * 20, y: y - 4, vx: (Math.random() - .5) * 120, vy: -Math.random() * 90, t: 0, life: .45, dust: true }); }
function hideAt(x, y) { return S.F.hides.find(h => x > h.x0 && x < h.x1 && y >= h.y0 && y <= h.y1); }
function inHide(x, y) { return S.F.hides.some(h => x > h.x0 && x < h.x1 && y >= h.y0 && y <= h.y1); }

function trailPoint(d) {
  const T = S.trail, target = T[T.length - 1].cum - d;
  for (let i = T.length - 1; i >= 0; i--) if (T[i].cum <= target) return T[i];
  return T[0];
}
function crewMembers() {
  const L = S.L, list = [{ x: L.x, y: L.y, dir: L.dir, crouch: L.crouch, air: !L.onGround, col: S.crew[0], ph: L.ph }];
  for (let i = 1; i < S.crew.length; i++) { const p = trailPoint(i * SPACING); list.push({ x: p.x, y: p.y, dir: p.dir, crouch: p.crouch, air: p.air, col: S.crew[i], ph: L.ph + i }); }
  if (S.ride > 0) for (let i = 1; i < list.length; i++) { const m = list[i]; m.x += (L.x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 22 - m.x) * S.ride; if (S.ride > .4) { m.y = L.y; m.air = !L.onGround; } }   // the whole crew piles onto the sheep
  const leadHidden = list[0].crouch && inHide(L.x, L.y);
  for (let i = 1; i < list.length; i++) { const m = list[i]; m.x += (L.x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 14 - m.x) * S.snug; if (S.snug > 0.5) { m.y = L.y; m.crouch = true; m.air = false; } }
  for (const m of list) m.hidden = leadHidden || (m.crouch && inHide(m.x, m.y));
  return list;
}

function nearThing() {
  const L = S.L; let best = null, bd = 1e9;
  for (const t of S.F.things) {
    if (t.done || t.auto) continue;
    const dx = Math.abs(t.x - L.x), dy = Math.abs(t.y - L.y);
    if (dx < 70 && dy < 74 && dx < bd) { best = t; bd = dx; }
  }
  return best;
}
function inExit() { const e = S.F.exit, L = S.L; return L.x > e.x0 && L.x < e.x1 && L.y >= e.yMin && L.y <= e.yMax && L.onGround; }

function interact() {
  const t = nearThing();
  if (!t) { sfx.swat(); return; }
  const F = S.F, L = S.L;
  if (t.needsMomAway && momAtDesk()) { sfx.nope(); toast('Mom is using it! Wait for her coffee break.', 2.4); return; }
  t.done = true;
  if (t.type === 'rescue') {
    if (S.crew.length < 4) { S.crew.push(CATS[t.cat]); save.crew = S.crew.map(c => KEYS.find(k => CATS[k] === c)); persist(); }
    S.stats.rescued++; sfx.rescue(); puff(t.x, t.y - 40, 14);
    toast('A Sneaky Cat joined your crew!', 2.4); return;
  }
  sfx.swat();
  if (t.fall) {
    const plat = F.platforms.find(p => Math.abs(p.y - t.y) < 2 && t.x >= p.x && t.x <= p.x + p.w);
    const dir = plat ? (t.x > plat.x + plat.w / 2 ? 1 : -1) : L.dir;
    S.fallers.push({ t, x: t.x, y: t.y, vx: dir * 170, vy: -240, rot: 0, vr: dir * 6, y0: t.y, quiet: cuckooing() });
  } else {
    if (sfx[t.sound]) sfx[t.sound]();
    word(t.x, t.y - 80, t.word, true);
    if (t.noise) makeNoise(t.x, t.noise);
    finishThing(t);
  }
}
function finishThing(t) {
  S.stats.done.push(t.id);
  if (t.type === 'job') {
    S.F.done = true; S.stats.jobs++;
    setTimeout(() => { sfx.gate(); toast('The way up is open!', 2.4); }, 500);
  } else S.stats.bonus++;
  saveHouse();
}

function tryExit() {
  if (!inExit()) return;
  const F = S.F;
  if (!F.done) { sfx.nope(); toast('Mischief first: ' + F.jobLabel, 2.4); return; }
  sfx.climb();
  if (S.fi === S.floors.length - 1) { beatHouse(); S.trans = { t: 0, to: 'roof', swapped: false }; }
  else S.trans = { t: 0, to: S.fi + 1, swapped: false };
  mode = 'trans';
}

function wakeGran(g) { g.state = 'wake'; g.t = 0.9; sfx.wake(); word(g.x, FLOOR_Y - 190, 'hm? who\'s there?'); }
function momAtDesk() { return S.F.guardsLive.some(g => g.desk !== undefined && ['busy', 'warn', 'dlookL', 'dlookR'].includes(g.state)); }
function cuckooing() { return !!(S.F.clk && S.F.clk.on); }
function makeNoise(x, r) {
  if (cuckooing()) return;   // nobody can hear a thing over the cuckoo clock
  for (const g of S.F.guardsLive) {
    if (Math.abs((g.type === 'kid' ? g.mid : g.x) - x) > r + (g.type === 'kid' ? g.amp : 0)) continue;
    if (g.type === 'kid') { if (r < 200) continue; g.hold = 2.6; g.tx = clamp(x, g.mid - g.amp - 90, g.mid + g.amp + 90); continue; }
    if (g.type === 'grandma') { if (g.state === 'sleep') wakeGran(g); continue; }
    if (g.type === 'baby') { if (g.cry <= 0) { g.cry = 5; g.cryT = 0; } continue; }
    if (BUMPERS.includes(g.type) || g.type === 'goose' || g.wipe > 0) continue;
    if (g.type === 'dog' && g.state === 'sleep') { g.state = 'wake'; g.t = 0.9; g.awake = 9; g.heard = true; g.tx = clamp(x, g.a, g.b); sfx.wake(); continue; }   // a woken dog trots over to check the noise
    if (g.type === 'dog' && g.state === 'wake') continue;
    if (g.type === 'dog') g.awake = Math.max(g.awake, 7);
    g.state = 'investigate'; g.tx = g.type === 'dog' ? clamp(x, g.a, g.b) : clamp(x, 80, S.F.W - 80);   // the dog never leaves his own part of the floor
  }
}

function caught(g) {
  if (mode !== 'play') return;
  mode = 'caught'; S.caughtBy = g; S.timer = 2.9; S.stats.caught++;
  if (g.type === 'kid') { sfx.meow(); setTimeout(() => sfx.caught(), 400); }
  if (PEOPLE.includes(g.type)) { sfx.alert(); setTimeout(() => sfx.caught(), 350); }
  if (g.type === 'dog') { sfx.woof(); setTimeout(() => sfx.caught(), 450); }
  if (g.type === 'roomba') { sfx.beep(); setTimeout(() => sfx.caught(), 400); }
  duckMusic(true);
}

// ---------- update ----------
function update(dt) {
  if (toastMsg) { toastMsg.t -= dt; if (toastMsg.t <= 0) toastMsg = null; }
  if (mode === 'play' && S.banner > 0) S.banner -= dt;
  if (mode === 'map') stepMap(dt);
  else if (mode === 'play') { S.stats.time += dt; stepLeader(dt); stepWorld(dt); }
  else if (mode === 'caught') {
    stepParts(dt);
    S.timer -= dt;
    if (S.timer <= 0) { const to = CAUGHT[S.caughtBy.type].back(S.fi); enterFloor(to); if (PEOPLE.includes(S.caughtBy.type)) toast(to === 0 ? 'Back in the Cave. Try again!' : (S.floors.length > 6 ? `Back to Cave ${to / 3 + 1} on floor ${to + 1}. Try again!` : 'Back to the halfway Cave. Try again!'), 2.4); if (S.caughtBy.type === 'kid') toast('Too many cuddles! Back to the start of the floor.', 2.6); if (S.caughtBy.type === 'dog') toast('The dog chased you back to the start of the floor!', 2.6); mode = 'play'; duckMusic(false); }
  } else if (mode === 'trans') {
    const T = S.trans; T.t += dt;
    if (T.t > 0.5 && !T.swapped) { T.swapped = true; if (T.to === 'roof') { S.roofT = 0; } else if (T.to === 'house') { newGame(T.house, true); S.trans = T; } else enterFloor(T.to); }
    if (T.t > 1.1) { mode = T.to === 'roof' ? 'roof' : 'play'; if (mode === 'roof') sfx.win(); if (T.to === 'house') nextCard(); }
  } else if (mode === 'roof') {
    S.roofT += dt;
    if (S.roofT > 11) mode = 'win';
  }
}

function stepLeader(dt) {
  const L = S.L, F = S.F;
  stepSheep(dt);
  L.chase = Math.max(0, (L.chase || 0) - dt);
  const chasing = L.chase > 0 && L.dot && L.stun <= 0;   // the red dot! Paws have a mind of their own for a moment
  const mv = L.stun > 0 ? 0 : chasing ? (Math.abs(L.dot.at - L.x) > 6 ? Math.sign(L.dot.at - L.x) : 0) : (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
  const down = L.stun > 0 ? false : held('down');
  L.crouch = down && L.onGround;
  L.stun = Math.max(0, (L.stun || 0) - dt); L.safe = Math.max(0, (L.safe || 0) - dt);
  const stunned = L.stun > 0;
  const zoom = held('zoom') && !L.crouch && !stunned;
  const target = chasing ? mv * 300 : mv * (L.crouch ? TIP : zoom ? ZOOM : RUN);
  L.vx += (target - L.vx) * Math.min(1, dt * (L.onGround ? 18 : 8));
  if (mv) L.dir = mv;
  L.coyote = L.onGround ? 0.09 : L.coyote - dt;
  L.buf -= dt; L.drop -= dt; L.sq -= dt;
  if (L.buf > 0 && L.coyote > 0) {
    L.buf = 0; L.coyote = 0;
    if (down && L.onPlat) { L.drop = 0.25; L.onGround = false; }
    else { L.vy = -(JUMP_V + Math.max(0, Math.abs(L.vx) - RUN) * 0.45); L.onGround = false; sfx.jump(); dust(L.x, L.y, 4); }
  }
  if (L.vy < 0 && !held('main')) L.vy += GRAV * 1.4 * dt;   // let go early for a little hop
  L.vy = Math.min(L.vy + GRAV * dt, 1100);
  L.x = clamp(L.x + L.vx * dt, 24, F.W - 24);
  const prev = L.y; L.y += L.vy * dt;
  const wasGround = L.onGround; L.onGround = false; L.onPlat = false;
  if (L.vy >= 0) {
    if (L.y >= FLOOR_Y) { L.y = FLOOR_Y; land(wasGround); }
    else if (L.drop <= 0) for (const p of F.platforms) {
      if (L.x > p.x - 6 && L.x < p.x + p.w + 6 && prev <= p.y + 1 && L.y >= p.y) {
        L.y = p.y;
        if (p.bounce && L.stun <= 0) { L.vy = -(held('main') ? 1090 : 720); sfx.boing(); dust(L.x, L.y, 5); word(L.x, L.y - 50, 'boing!'); break; }   // bouncy bed: hold jump to go sky high
        if (p.sheep && !wasGround) { p.sheep.sq = .3; sfx.baa(); word(p.sheep.at, L.y - 60, 'baa!'); }
        land(wasGround); L.onPlat = true; L.plat = p; break;
      }
    }
  }
  if (L.y - 34 < CEIL_Y) { L.y = CEIL_Y + 34; L.vy = Math.max(L.vy, 0); }
  function land(was) { if (!was && L.vy > 520) { sfx.land(); dust(L.x, L.y, 6); } L.vy = 0; L.onGround = true; }
  if (L.onGround && Math.abs(L.vx) > 30) L.ph += dt * Math.abs(L.vx) * 0.06;
  // squeaky floorboards (tiptoe is quiet)
  if (L.onGround && L.y === FLOOR_Y && !L.crouch && Math.abs(L.vx) > 60 && L.sq <= 0 && F.squeaks.some(s => L.x > s.x0 && L.x < s.x1)) {
    L.sq = 0.6; sfx.squeak(); word(L.x, L.y - 70, 'squeak!'); makeNoise(L.x, 350);
  }
  // piano keys: every few steps plays a note. Walk far enough and that's the mischief job done.
  if (L.onPlat && L.plat && L.plat.keys && Math.abs(L.vx) > 30) {
    const before = Math.floor(F.keysWalk / 34); F.keysWalk += Math.abs(L.vx) * dt;
    if (Math.floor(F.keysWalk / 34) !== before) { sfx.key(before); word(L.x, L.y - 60, '\u266A'); makeNoise(L.x, 560); }
    const job = F.things.find(t => t.auto && !t.done);
    if (job && F.keysWalk >= 200) { job.done = true; word(L.x, L.y - 90, job.word, true); finishThing(job); }
  }
  // zooming is fast but noisy: pitter-patter wakes things up
  L.pat = (L.pat || 0) - dt;
  if (zoom && L.onGround && Math.abs(L.vx) > RUN + 40 && L.pat <= 0) { L.pat = 0.45; sfx.land(); word(L.x - L.dir * 20, L.y - 60, 'pat pat'); makeNoise(L.x, 170); dust(L.x - L.dir * 14, L.y, 2); }
  // fish treats
  for (const t of F.treats) if (!t.got && Math.abs(t.x - L.x) < 30 && Math.abs(t.y - (L.y - 30)) < 40) {
    t.got = true; S.stats.treats++; sfx.treat(); S.parts.push({ x: t.x, y: t.y, vy: -60, t: 0, life: .7, text: '+1' });
  }
  // hiding: when the Leader hides, the whole crew piles in
  S.snug += ((L.crouch && inHide(L.x, L.y) ? 1 : 0) - S.snug) * Math.min(1, dt * 10);
  const riding = !!(L.onPlat && L.plat && (L.plat.sheep || L.plat.swing));
  if (riding) { if (L.plat.sheep) S.rode = true; S.ride = Math.min(1, S.ride + dt * 5); if (S.ride >= 1) S.trail = [{ x: L.x, y: L.y, dir: L.dir, crouch: false, air: false, cum: 0 }]; } else if (L.onGround || S.trail.length > 12) S.ride = Math.max(0, S.ride - dt * 4);
  // trail for the followers
  const T = S.trail, last = T[T.length - 1];
  const d = Math.hypot(L.x - last.x, L.y - last.y);
  if (d >= 3) { T.push({ x: L.x, y: L.y, dir: L.dir, crouch: L.crouch, air: !L.onGround, cum: last.cum + d }); if (T.length > 800) T.splice(0, T.length - 800); }
  else { last.crouch = L.crouch; last.dir = L.dir; }
  // camera
  const want = clamp(L.x - VW * 0.45 + L.dir * 70, 0, F.W - VW);
  S.camX += (want - S.camX) * Math.min(1, dt * 4);
}

// woolly sheep amble back and forth. Stand on one and it carries you.
function stepSheep(dt) {
  const L = S.L;
  for (const w of S.F.swings || []) {   // chandeliers swing like a slow pendulum and carry you along
    w.t += dt; const nx = w.x + w.amp * Math.sin(w.t / w.per * Math.PI * 2); w.dx = nx - w.at; w.at = nx; w.plat.x = nx - w.w / 2;
    if (L.onPlat && L.plat === w.plat) L.x += w.dx;
  }
  for (const w of S.F.sheep || []) {
    w.sq = Math.max(0, w.sq - dt); w.fast = Math.max(0, w.fast - dt); w.dx = 0;
    if (w.rest > 0) { w.rest -= dt; if (w.rest <= 0) w.go *= -1; }
    else { const end = w.go > 0 ? w.b : w.a, sp = (w.fast > 0 ? SHEEP.hurry : SHEEP.speed) * dt; w.dx = Math.abs(end - w.at) <= sp ? end - w.at : w.go * sp; w.at += w.dx; w.ph += Math.abs(w.dx) * .09; if (w.at === end) { w.rest = SHEEP.rest; w.fast = 0; } }
    w.plat.x = w.at - SHEEP.w / 2;
    if (L.onPlat && L.plat === w.plat) L.x += w.dx;
  }
}

function stepWorld(dt) {
  const F = S.F;
  // falling mischief
  for (const f of S.fallers) {
    f.vy += 1600 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
    let landY = null;
    if (f.y >= FLOOR_Y) landY = FLOOR_Y;
    else if (f.vy > 0) for (const p of F.platforms) if (p.kind !== 'none' && f.y > f.y0 + 10 && f.x > p.x && f.x < p.x + p.w && f.y >= p.y && f.y - f.vy * dt < p.y) { landY = p.y; break; }
    if (landY !== null) {
      f.dead = true; const t = f.t;
      F.mess.push({ x: f.x, y: landY, col: t.col });
      sfx[t.sound](); word(f.x, landY - 70, t.word, true); puff(f.x, landY - 10, 10);
      if (!f.quiet) makeNoise(f.x, t.noise);
      finishThing(t);
    }
  }
  S.fallers = S.fallers.filter(f => !f.dead);
  for (const g of F.guardsLive) { updGuard(g, dt); if (mode !== 'play') return; }
  // the cuckoo clock: quiet, then a wiggle, then loud (that's when noisy mischief is safe)
  if (F.clk) {
    const k = F.clk, b = k.t; k.t -= dt;
    k.warn = !k.on && k.t < CUCKOO.warn;
    if (k.warn && Math.floor(b * 2.5) !== Math.floor(k.t * 2.5)) sfx.tick();
    if (k.on && Math.floor(b / 0.9) !== Math.floor(k.t / 0.9) && k.t > 0.3) { sfx.cuckoo(); word(F.clock.x + (Math.random() - .5) * 60, F.clock.y - 60, 'CUCKOO!', true); }
    if (k.t <= 0) { k.on = !k.on; k.t = k.on ? CUCKOO.len : CUCKOO.every; if (k.on) sfx.cuckoo(); }
  }
  // cucumbers: every cat's worst nightmare. Touch one and you go straight up, yowling.
  for (const q of F.cukes || []) {
    const Lq = S.L; q.wob = Math.max(0, (q.wob || 0) - dt);
    if (Lq.safe <= 0 && Lq.y > FLOOR_Y - 20 && Math.abs(Lq.x - q.x) < 36) {
      Lq.safe = 1; Lq.stun = 0.7; Lq.vy = -640; Lq.vx = Math.sign(Lq.x - q.x || -Lq.dir) * 420; Lq.onGround = false; Lq.crouch = false; q.wob = .6;
      sfx.meow(); sfx.boing(); word(q.x, FLOOR_Y - 120, 'CUCUMBER!!', true); makeNoise(q.x, 420);
    }
  }
  // sprinklers: cats hate water! A soak makes you yowl (noise) and hop back.
  for (const sp of F.spr) {
    sp.t -= dt; if (sp.t <= 0) { sp.on = !sp.on; sp.t = sp.on ? 1.8 : 2.6; }
    const Lr = S.L;
    if (sp.on && Lr.safe <= 0 && Math.abs(Lr.x - sp.x) < sp.w) {
      Lr.safe = 1.2; Lr.vx = Math.sign(Lr.x - sp.x || 1) * 320; Lr.vy = -300; Lr.onGround = false;
      sfx.meow(); word(Lr.x, Lr.y - 80, 'MROW! WET!', true); makeNoise(Lr.x, 560);
    }
  }
  // the Roomba can't see you, but if it bumps you, you're dizzy for 2 seconds. Jump over it!
  const L = S.L;
  for (const g of F.guardsLive) if (BUMPERS.includes(g.type) && L.stun <= 0 && L.safe <= 0 && !(L.crouch && inHide(L.x, L.y)) && L.y > FLOOR_Y - 26 && Math.abs(L.x - g.x) < 40) {
    L.stun = 2; L.safe = 3.2; L.vx = Math.sign(L.x - g.x || 1) * 260; L.vy = -260; L.onGround = false;
    const crab = g.type === 'crab'; if (crab) { L.stun = 1.2; L.safe = 2.6; sfx.meow(); } else sfx.beep();
    word(L.x, L.y - 80, crab ? 'PINCH!' : 'BONK!', true); puff(L.x, L.y - 40, 6); toast(crab ? 'Pinchy! Jump over the crab.' : 'Bonk! Dizzy for 2 seconds. Jump over the Roomba!', 2.4);
  }
  // the red laser dot: touch it and the whole crew chases it. Jump over!
  for (const d of F.dots || []) {
    const Ld = S.L;
    if (d.zip > 0) { d.zip -= dt; d.at = clamp(d.at + d.go * 330 * dt, d.a, d.b); if (d.zip <= 0) d.t = Math.acos(clamp(1 - 2 * (d.at - d.a) / (d.b - d.a), -1, 1)) / 1.1; }
    else { d.t += dt; d.at = d.a + (d.b - d.a) * (1 - Math.cos(d.t * 1.1)) / 2; }
    if (d.zip <= 0 && Ld.safe <= 0 && Ld.stun <= 0 && Ld.y > FLOOR_Y - 20 && !(Ld.crouch && inHide(Ld.x, Ld.y)) && Math.abs(Ld.x - d.at) < 30) {
      d.go = d.at - d.a > d.b - d.at ? -1 : 1; d.zip = 1.5; Ld.chase = 1.4; Ld.safe = 3.4; Ld.dot = d; S.chases = (S.chases || 0) + 1;
      sfx.meow(); word(Ld.x, Ld.y - 90, 'OOH! RED DOT!', true);
    }
  }
  if (F.wv) stepWave(dt);
  stepParts(dt);
}

// the big wave: a rumble, then it rolls across the whole floor. Up high or in a hide spot = dry.
function stepWave(dt) {
  const F = S.F, w = F.wv, L = S.L;
  if (!w.on) {
    const b = w.t; w.t -= dt; const was = w.warn; w.warn = w.t < WAVE.warn;
    if (w.warn && !was) sfx.rumble();
    if (w.warn && Math.floor(b * 2) !== Math.floor(w.t * 2)) sfx.tick();
    if (w.t <= 0) { w.on = true; w.warn = false; w.x = w.dir > 0 ? -140 : F.W + 140; sfx.wave(); }
    return;
  }
  const x0 = w.x; w.x += w.dir * WAVE.speed * dt;
  const hit = x => (x - x0) * w.dir >= 0 && (x - w.x) * w.dir < 0;
  for (const g of F.guardsLive) if (PEOPLE.includes(g.type) && hit(g.x)) { g.wipe = WAVE.wipe; g.sus = 0; word(g.x, FLOOR_Y - 190, 'pfft! my eyes!'); puff(g.x, FLOOR_Y - 60, 6); }
  if (hit(L.x) && L.y > FLOOR_Y - 34 && L.safe <= 0 && !(L.crouch && inHide(L.x, L.y))) {
    L.safe = 1.6; L.stun = .8; L.vx = w.dir * 640; L.vy = -340; L.onGround = false; L.crouch = false; S.splashed = (S.splashed || 0) + 1;
    sfx.meow(); word(L.x, L.y - 90, 'SPLOOSH!', true); puff(L.x, L.y - 20, 12); toast('Soggy kitty! Hop up on something when the wave comes.', 2.4);
  }
  if (w.x < -760 || w.x > F.W + 760) { w.on = false; w.t = WAVE.every; }
}
function stepParts(dt) {
  for (const p of S.parts) { p.t += dt; if (p.vx !== undefined) { p.vy += 500 * dt; p.x += p.vx * dt; } p.y += p.vy * dt; }
  S.parts = S.parts.filter(p => p.t < p.life);
}

function updGuard(g, dt) {
  if (g.wipe > 0) { g.wipe -= dt; g.sus = 0; g.blind = g.wipe > 0; return; }   // splashed: too busy wiping their eyes to look
  if (g.type === 'goose') {   // looks one way, then the other. Walk in front of her beak and she honks and shoos you back.
    const L = S.L; g.honk = Math.max(0, (g.honk || 0) - dt);
    const near = L.safe <= 0 && L.y > FLOOR_Y - 30 && !(L.crouch && inHide(L.x, L.y)) && (L.x - g.x) * g.dir > -8 && Math.abs(L.x - g.x) < 118;
    g.warn = near ? (g.warn || 0) + dt : 0;
    if (g.warn > 0.32) {
      g.warn = 0; g.honk = 1; L.safe = 1; L.vx = g.dir * 330; L.vy = -330; L.onGround = false; L.crouch = false;
      sfx.honk(); word(g.x, FLOOR_Y - 120, 'HONK! HONK!', true); puff(L.x, L.y - 30, 5); makeNoise(g.x, 380);
    }
    if (g.warn <= 0) { g.flip -= dt; if (g.flip <= 0) { g.dir *= -1; g.flip = 2.3; } }
    return;
  }
  if (g.type === 'baby') {
    if (g.cry > 0) { g.cry -= dt; g.cryT -= dt; if (g.cryT <= 0) { g.cryT = 1.2; sfx.cry(); word(g.x, 240, 'WAAAH!'); makeNoise(g.x, 800); } }
    return;
  }
  if (g.type === 'kid') {
    // the flashlight spot sweeps the floor; a noise makes it snap over there for a moment
    if (g.hold > 0) { g.hold -= dt; g.spot += (g.tx - g.spot) * Math.min(1, dt * 5); }
    else { g.phase += dt * 0.85; g.spot += (g.mid + g.amp * Math.sin(g.phase) - g.spot) * Math.min(1, dt * 6); }
    const lit = crewMembers().some(m => !m.hidden && m.y >= g.band && Math.abs(m.x - g.spot) < 70);
    if (lit) { if (g.sus === 0) sfx.huh(); g.sus += dt * g.rate; } else g.sus = Math.max(0, g.sus - dt * 0.7);
    if (g.sus >= 1) { g.sus = 1; caught(g); }
    return;
  }
  if (g.type === 'grandma') {
    const L = S.L;
    if (g.state === 'sleep') {   // a light sleeper: running right past her wakes her up. Tiptoe!
      g.sus = 0;
      if (L.onGround && !L.crouch && L.y > FLOOR_Y - 5 && Math.abs(L.vx) > 60 && Math.abs(L.x - g.x) < 150 && !cuckooing()) wakeGran(g);
      return;
    }
    if (g.state === 'wake') { g.t -= dt; if (g.t <= 0) { g.state = 'look'; g.t = 3.9; g.flip = 1.3; g.dir = L.x > g.x ? -1 : 1; } return; }
    g.t -= dt; g.flip -= dt; if (g.flip <= 0) { g.dir *= -1; g.flip = 1.3; }
    const seesG = crewMembers().some(m => !m.hidden && m.y >= g.band && Math.abs(m.x - g.x) < g.range && (m.x - g.x) * g.dir > -14);
    if (seesG) { if (g.sus === 0) sfx.huh(); g.sus += dt * g.rate; } else g.sus = Math.max(0, g.sus - dt * 0.7);
    if (g.sus >= 1) { g.sus = 1; caught(g); return; }
    if (g.t <= 0 && g.sus <= 0) { g.state = 'sleep'; g.dir = 1; }
    return;
  }
  g.blind = false;
  if (g.desk !== undefined) {
    // Mom at her desk: busy typing (sees nothing), then "hm?", then a look left and right. Every second round: coffee break.
    if (g.state === 'patrol') g.state = 'deskBack';
    const walkTo = (tx, next) => { const d = tx - g.x, sp = g.speed * dt; if (Math.abs(d) <= sp + 1) { g.x = tx; next(); } else if (g.sus <= 0.02) { g.dir = Math.sign(d); g.x += g.dir * sp; g.ph += dt * 9; } };
    if (g.state === 'busy') { g.blind = true; g.dir = 1; g.t -= dt; if (g.t <= 0) { g.state = 'warn'; g.t = 0.8; g.cyc++; if (g.cyc % 2 === 0) word(g.x, FLOOR_Y - 190, 'coffee time!'); else sfx.huh(); } }
    else if (g.state === 'warn') { g.blind = true; g.t -= dt; if (g.t <= 0) { if (g.cyc % 2 === 0) g.state = 'coffeeGo'; else { g.state = 'dlookL'; g.t = 1.05; g.dir = -1; } } }
    else if (g.state === 'dlookL') { g.dir = -1; g.t -= dt; if (g.t <= 0) { g.state = 'dlookR'; g.t = 1.05; } }
    else if (g.state === 'dlookR') { g.dir = 1; g.t -= dt; if (g.t <= 0) { g.state = 'busy'; g.t = 3.4; } }
    else if (g.state === 'coffeeGo') walkTo(g.coffee, () => { g.state = 'coffeeSip'; g.t = 3.2; g.dir = 1; word(g.x, FLOOR_Y - 190, 'sluuurp'); });
    else if (g.state === 'coffeeSip') { g.blind = true; g.t -= dt; if (g.t <= 0) g.state = 'deskBack'; }
    else if (g.state === 'deskBack') walkTo(g.desk, () => { g.state = 'busy'; g.t = 3.4; g.dir = 1; });
  }
  if (g.type === 'dog') {
    if (g.state === 'sleep') { g.sus = 0; return; }
    if (g.state === 'wake') { g.t -= dt; if (g.t <= 0) { g.state = g.heard ? 'investigate' : 'patrol'; g.heard = false; } }
    else { g.awake -= dt; if (g.awake <= 0 && g.state !== 'home') g.state = 'home'; }
  }
  const sees = !BUMPERS.includes(g.type) && !g.blind && g.state !== 'wake' && crewMembers().some(m => !m.hidden && m.y >= g.band && Math.abs(m.x - g.x) < g.range && (m.x - g.x) * g.dir > -14);
  if (sees) { if (g.sus === 0) sfx.huh(); g.sus += dt * g.rate; } else g.sus = Math.max(0, g.sus - dt * 0.7);
  if (g.sus >= 1) { g.sus = 1; caught(g); return; }
  const frozen = g.sus > 0.02 || g.state === 'wake';
  let target = null, spd = g.speed;
  if (g.state === 'patrol') target = g.dir > 0 ? g.b : g.a;
  else if (g.state === 'pause') { g.t -= dt; if (g.t <= 0) { g.state = 'patrol'; g.dir *= -1; } }
  else if (g.state === 'investigate') { target = g.tx; spd *= 1.6; }
  else if (g.state === 'look') { g.t -= dt; g.flip -= dt; if (g.flip <= 0) { g.dir *= -1; g.flip = 0.8; } if (g.t <= 0) g.state = 'patrol'; }
  else if (g.state === 'home') target = g.bed;
  if (target !== null && !frozen) {
    const d = target - g.x;
    if (Math.abs(d) <= spd * dt + 1) {
      g.x = target;
      if (g.state === 'patrol') { g.state = 'pause'; g.t = g.pauseT; }
      else if (g.state === 'investigate') { g.state = 'look'; g.t = 2.4; g.flip = 0.8; }
      else if (g.state === 'home') { g.state = 'sleep'; g.dir = 1; }
    } else { g.dir = Math.sign(d); g.x += g.dir * spd * dt; g.ph += dt * 9; }
  }
}

// ---------- drawing ----------
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, VW, VH);
  hits = [];
  if (!fontsReady) { ctx.fillStyle = '#cdbfe0'; ctx.fillRect(0, 0, VW, VH); return; }
  if (mode === 'title' || (mode === 'paused' && pauseFrom === 'title')) drawTitle();
  else if (mode === 'howto') drawHowto();
  else if (mode === 'card') drawCard();
  else if (mode === 'win') drawWin();
  else if (mode === 'roof' || (mode === 'trans' && S.trans.to === 'roof' && S.trans.swapped) || (mode === 'paused' && pauseFrom === 'roof')) drawRoof();
  else drawPlay();
  if (mode === 'trans') { const t = S.trans.t; ctx.fillStyle = `rgba(42,33,64,${t < .5 ? t / .5 : Math.max(0, 1 - (t - .5) / .6)})`; ctx.fillRect(0, 0, VW, VH); }
  if (mode === 'paused') drawPause();
  if (toastMsg && !['title', 'howto', 'card', 'win', 'paused'].includes(mode)) {
    ctx.font = '700 20px Fredoka, sans-serif'; const w = ctx.measureText(toastMsg.text).width + 48;
    ctx.globalAlpha = Math.min(1, toastMsg.t * 3);
    const ty = S && S.banner > 0 ? 268 : 92;
    rr(ctx, VW / 2 - w / 2, ty, w, 44, 22, '#fffaf0', 4.5); txt(ctx, toastMsg.text, VW / 2, ty + 23, 20, INK, 'center', 700);
    ctx.globalAlpha = 1;
  }
  // the floor's mischief job, big, the moment you arrive
  if (S && S.banner > 0 && ['play', 'trans'].includes(mode) && !(mode === 'trans' && !S.trans.swapped)) {
    const F = S.F, a = Math.min(1, S.banner * 2.5, (3.6 - S.banner) * 5 + .2);
    ctx.font = '700 38px Fredoka, sans-serif'; const w = Math.max(420, ctx.measureText(F.jobLabel).width + 150);
    ctx.globalAlpha = Math.max(0, a);
    rr(ctx, VW / 2 - w / 2, 96, w, 150, 34, '#fffaf0', 6);
    txt(ctx, F.name, VW / 2, 126, 18, '#6d5560', 'center', 700);
    txt(ctx, 'YOUR MISCHIEF', VW / 2, 156, 16, '#e8697d', 'center', 700);
    star(ctx, VW / 2 - w / 2 + 48, 198, 20, '#fbd97c', 5); star(ctx, VW / 2 + w / 2 - 48, 198, 20, '#fbd97c', 5);
    txt(ctx, F.jobLabel, VW / 2, 200, 38, INK, 'center', 700);
    ctx.globalAlpha = 1;
  }
}

function drawPlay() {
  if (S.hub) { drawMap(ctx, VW, DPR); if (mode === 'map' && !['cave', 'shop', 'pond'].includes(mapInfo().mode)) { rr(ctx, 110, 9.6, 46, 32.4, 16, '#fffaf0', 3.6); rr(ctx, 126, 18, 5, 16, 2, INK, 0); rr(ctx, 136, 18, 5, 16, 2, INK, 0); addHit(110, 9, 46, 34, () => pause()); } return; }
  const F = S.F, cam = Math.round(S.camX);
  ctx.drawImage(F.bg, cam * DPR, 0, VW * DPR, VH * DPR, 0, 0, VW, VH);
  ctx.save(); ctx.translate(-cam, 0);
  // exits
  const e = F.exit;
  if (e.kind === 'stairs') { if (!F.done) { for (let x = e.x0 - 14; x < e.x0 + 2; x += 0) break; const gx = e.gateRight ? e.x1 + 2 : e.x0 - 18; rr(ctx, gx, FLOOR_Y - 90, 16, 90, 5, '#fff', 4); for (let y = FLOOR_Y - 80; y < FLOOR_Y; y += 16) line(ctx, [[gx + 2, y], [gx + 14, y]], 3); } else { rr(ctx, e.gateRight ? e.x1 + 24 : e.x0 - 40, FLOOR_Y - 90, 16, 90, 5, '#fff', 4); } }
  if (e.kind === 'vent' && !F.done) { rr(ctx, e.x0 + 2, 70, e.x1 - e.x0 - 4, 60, 6, '#dfe2f6', 4); for (let x = e.x0 + 14; x < e.x1 - 8; x += 14) line(ctx, [[x, 78], [x, 122]], 3); }
  if (e.kind === 'ladder') {
    if (!F.done) { rr(ctx, e.x0 + 10, CEIL_Y - 2, e.x1 - e.x0 - 20, 14, 4, '#efb891', 4); line(ctx, [[e.x0 + 70, 52], [e.x0 + 70, 120]], 2.5); ell(ctx, e.x0 + 70, 126, 6, 6, '#f6a9ba', 3); }
    else { line(ctx, [[e.x0 + 40, CEIL_Y], [e.x0 + 40, FLOOR_Y]], 5); line(ctx, [[e.x0 + 100, CEIL_Y], [e.x0 + 100, FLOOR_Y]], 5); for (let y = 70; y < FLOOR_Y; y += 34) line(ctx, [[e.x0 + 40, y], [e.x0 + 100, y]], 4); }
  }
  if (F.done && inExitZoneNear()) star(ctx, (e.x0 + e.x1) / 2, (e.kind === 'vent' ? 60 : 200) + Math.sin(performance.now() / 250) * 6, 12, '#fbd97c', 3.5);
  // mess
  for (const m of F.mess) A.shards(ctx, m.x, m.y, m.col || '#5b9fd6');
  // things
  const now = performance.now() / 1000;
  for (const t of F.things) drawThing(t, now);
  for (const f of S.fallers) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); if (f.t.art === 'vase') A.vase(ctx, 0, 30, .62); else if (f.t.art === 'blocks') A.blocks(ctx, 0, 34, 1); else if (f.t.art === 'globe') A.globe(ctx, 0, 30, .9); else if (FALLS[f.t.id]) { ctx.translate(0, 26); FALLS[f.t.id](ctx); } else A.plant(ctx, 0, 24, .45); ctx.restore(); }
  // hide spots: a soft dashed outline when you are close, so you can see where to duck
  for (const h of F.hides) if (!h.box && Math.abs(h.x0 / 2 + h.x1 / 2 - S.L.x) < 420) {
    ctx.save(); ctx.setLineDash([10, 9]); ctx.globalAlpha = .55 + .25 * Math.sin(now * 3);
    rr(ctx, h.x0 + 6, Math.max(h.y0, FLOOR_Y - 60) - 6, h.x1 - h.x0 - 12, Math.min(FLOOR_Y + 2, h.y1) - Math.max(h.y0, FLOOR_Y - 60) + 4, 14, null, 3);
    ctx.restore();
    if (h.y1 < FLOOR_Y) { ctx.save(); ctx.setLineDash([10, 9]); ctx.globalAlpha = .6; rr(ctx, h.x0 + 6, h.y0 - 4, h.x1 - h.x0 - 12, h.y1 - h.y0 + 6, 14, null, 3); ctx.restore(); }
  }
  if (F.clk) cuckooClock(ctx, F.clock.x, F.clock.y, F.clk, now);
  for (const q of F.cukes || []) A.cucumber(ctx, q.x + (q.wob ? Math.sin(now * 50) * 3 : 0), FLOOR_Y + 3, .78);
  for (const sp of F.spr) A.sprinkler(ctx, sp.x, sp.on, sp.t < 0.8, now);
  for (const b of F.boxes || []) A.hideBox(ctx, b.x, FLOOR_Y, BOX_W, BOX_H, b.kind);
  // fish treats
  for (const t of F.treats) if (!t.got) A.fish(ctx, t.x, t.y + Math.sin(now * 4 + t.x * .05) * 4, 1);
  for (const w of F.sheep || []) drawSheep(ctx, w, now);
  for (const w of F.swings || []) drawChandelier(ctx, w);
  for (const d of F.dots || []) drawDot(ctx, d, now);
  if (!S.rode) for (const w of F.sheep || []) if (S.L.onGround && Math.abs(w.at - S.L.x) < 260) { const hy = SHEEP.y - 40 + Math.sin(now * 5) * 4; rr(ctx, w.at - 46, hy - 15, 92, 30, 15, '#fffaf0', 4); txt(ctx, 'hop on!', w.at, hy + 1, 18, INK, 'center', 700); }   // until you've had your first ride
  // guards
  for (const g of F.guardsLive) drawGuard(g, now);
  drawCrew(now);
  if (F.wv) drawWave(ctx, F.wv, S.camX, S.camX + VW, now);
  // caught moment
  if (mode === 'caught' && S.caughtBy) speech(S.caughtBy);
  drawParts();
  ctx.restore();
  drawHUD();
}
function drawCrew(now) {
  // cats (back of the line first)
  const crew = crewMembers();
  const inBox = crew[0].hidden ? (hideAt(S.L.x, S.L.y) || {}).box : null;
  for (let i = crew.length - 1; i >= 0; i--) {
    const m = crew[i];
    if (inBox) continue;
    const pose = m.air ? 'jump' : m.crouch ? 'crouch' : (i === 0 ? (Math.abs(S.L.vx) > 30 ? 'walk' : 'stand') : 'walk');
    ctx.globalAlpha = m.hidden ? 0.45 : 1;
    A.catSide(ctx, m.x - m.dir * 6, m.y, i === 0 ? .78 : .7, m.col, m.dir, pose, m.ph * 3);
    if (!i && save.worn) { const [hx, hy] = pose === 'jump' ? [6, 78] : pose === 'crouch' ? [20, 52] : [20, 69]; wearing(ctx, save.worn, m.x + (hx * .78 - 6) * m.dir, m.y - hy * .78, .64); }
    ctx.globalAlpha = 1;
  }
  if (S.L.stun > 0) for (let k = 0; k < 3; k++) { const a = now * 5 + k * 2.1; star(ctx, S.L.x + Math.cos(a) * 26, S.L.y - 74 + Math.sin(a) * 7, 7, '#fbd97c', 2.5); }
  if (inBox) {
    A.hideBox(ctx, inBox.x, FLOOR_Y, BOX_W, BOX_H, inBox.kind);
    const n = Math.min(3, crew.length), bob = Math.sin(now * 2) * 1.5;
    crew.slice(0, n).forEach((m, i) => A.peekEyes(ctx, inBox.x + (i - (n - 1) / 2) * 28, FLOOR_Y - BOX_H - 9 + bob, m.col));
  }
  if (crew[0].hidden) { ctx.font = '700 16px Fredoka, sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.textAlign = 'center'; ctx.strokeText('hidden!', crew[0].x, crew[0].y - (inBox ? 96 : 70)); txt(ctx, 'hidden!', crew[0].x, crew[0].y - (inBox ? 96 : 70), 16, '#6d5560', 'center', 700); }
}
function drawParts() {
  // particles
  for (const p of S.parts) {
    const a = 1 - p.t / p.life; ctx.globalAlpha = Math.max(0, a);
    if (p.text) { ctx.font = `700 ${p.big ? 30 : 18}px Fredoka, sans-serif`; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.textAlign = 'center'; ctx.strokeText(p.text, p.x, p.y); txt(ctx, p.text, p.x, p.y, p.big ? 30 : 18, INK, 'center', 700); }
    else if (p.dust) ell(ctx, p.x, p.y, 6 * a + 2, 5 * a + 2, '#f4ecf8', 2);
    else if (p.star) star(ctx, p.x, p.y, 7, '#fbd97c', 2.5); else heart(ctx, p.x, p.y, 6, '#f6a9ba', 2);
    ctx.globalAlpha = 1;
  }
}

function inExitZoneNear() { const e = S.F.exit; return Math.abs(S.L.x - (e.x0 + e.x1) / 2) < 600; }

function drawThing(t, now) {
  const bob = Math.sin(now * 4 + t.x) * 4;
  if (t.draw) t.draw(ctx, t, now);
  if (!t.done && t.type !== 'rescue') star(ctx, t.x + 24, t.y - (t.art === 'vase' || t.art === 'blocks' ? 96 : t.art === 'bigplant' ? 150 : 70) + bob, t.type === 'job' ? 11 : 8, t.type === 'job' ? '#fbd97c' : '#fff', 3);
  switch (t.art) {
    case 'vase': if (!t.done) A.vase(ctx, t.x, t.y, .62); break;
    case 'butter': A.butter(ctx, t.x, t.y, .8, t.done); break;
    case 'tp': rr(ctx, t.x - 26, t.y - 4, 52, 8, 4, '#dfe2f6', 3); A.tp(ctx, t.x, t.y - 2, .6); if (t.done) A.tpRibbon(ctx, t.x, t.y); break;
    case 'sock': if (!t.done) A.sock(ctx, t.x, t.y, .8); break;
    case 'laptop': A.laptop(ctx, t.x, t.y, .8, t.done); break;
    case 'plant': if (!t.done) A.plant(ctx, t.x, t.y, .45); break;
    case 'blocks': if (!t.done) A.blocks(ctx, t.x, t.y, 1); break;
    case 'crayons': A.crayons(ctx, t.x, t.y, .9, t.done); break;
    case 'globe': if (!t.done) A.globe(ctx, t.x, t.y, .9); break;
    case 'bigplant': A.bigPlant(ctx, t.x, t.y, .8, t.done); break;
    case 'flowers': A.flowers(ctx, t.x, t.y, .9, t.done); break;
    case 'basket':
      if (!t.done) { A.cat(ctx, t.x, t.y - 26, .55, CATS[t.cat], 'sad'); A.bubble(ctx, t.x + 40, t.y - 110, '!', .7); }
      A.basket(ctx, t.x, t.y, .8); break;
    case 'closet':
      if (!t.done) { A.cat(ctx, t.x, t.y, .6, CATS[t.cat], 'sad'); A.bubble(ctx, t.x + 40, t.y - 90, '!', .7); }
      break;
  }
}

function drawGuard(g, now) {
  const y = FLOOR_Y;
  if (g.type === 'baby') { A.baby(ctx, g.x, 316, .85, g.cry > 0); if (g.cry <= 0) txt(ctx, 'z', g.x + 30, 284 + Math.sin(now * 2) * 4, 18); return; }
  if (g.type === 'goose') { drawGoose(ctx, g, now); return; }
  if (g.type === 'crab') { drawCrab(ctx, g, now); return; }
  if (g.type === 'kid') {
    // flashlight: a soft cone from the top bunk down to a bright spot on the floor
    const hx = g.x + 30, hy = 262, hot = g.sus > 0;
    ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = hot ? '#ffc98a' : '#fff3b0'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(g.spot - 70, y); ctx.lineTo(g.spot + 70, y); ctx.closePath(); ctx.fill(); ctx.restore();
    ell(ctx, g.spot, y + 2, 74, 10, hot ? 'rgba(255,190,120,.75)' : 'rgba(255,243,176,.8)', 0);
    A.kid(ctx, g.x, 290, .5, g.spot > g.x ? 1 : -1, g.sus >= 1 ? 'shout' : 'smile');
    rr(ctx, g.x + 14, 250, 22, 10, 4, '#b9c0d6', 3);
    if (g.sus > 0) A.meterBubble(ctx, g.x + 20, 200, g.sus, false);
    return;
  }
  if (g.type === 'grandma') {
    const asleep = g.state === 'sleep';
    if (!asleep && g.state !== 'wake') { const cx = g.x + g.dir * g.range * 0.5, r = g.range * 0.55; const gg = ctx.createRadialGradient(cx, y, 4, cx, y, r); gg.addColorStop(0, g.sus > 0 ? 'rgba(255,190,120,.5)' : 'rgba(255,236,150,.42)'); gg.addColorStop(1, 'rgba(255,236,150,0)'); ctx.save(); ctx.translate(cx, y); ctx.scale(1, .14); ctx.translate(-cx, -y); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    A.grandma(ctx, g.x, y, .74, asleep ? 0 : g.dir, asleep, g.sus >= 1 ? 'shout' : 'smile', asleep ? Math.sin(now * 1.6) * .05 : 0, g.look);
    if (asleep) { txt(ctx, 'z', g.x + 44, y - 170 + Math.sin(now * 2) * 4, 20); txt(ctx, 'z', g.x + 60, y - 192 + Math.sin(now * 2 + 1) * 4, 15); }
    else A.meterBubble(ctx, g.x + 24, y - 170, g.state === 'wake' ? 0.3 : g.sus, g.sus <= 0 && g.state !== 'wake');
    return;
  }
  // where they are looking: a soft glow on the floor ahead
  if (!(g.type === 'dog' && g.state === 'sleep') && g.type !== 'roomba' && !g.blind) {
    const cx = g.x + g.dir * g.range * 0.5, r = g.range * 0.55;
    const gg = ctx.createRadialGradient(cx, y, 4, cx, y, r);
    gg.addColorStop(0, g.sus > 0 ? 'rgba(255,190,120,.5)' : 'rgba(255,236,150,.42)'); gg.addColorStop(1, 'rgba(255,236,150,0)');
    ctx.save(); ctx.translate(cx, y); ctx.scale(1, .14); ctx.translate(-cx, -y); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  const walking = ['patrol', 'investigate', 'home', 'coffeeGo', 'deskBack'].includes(g.state) && g.sus <= 0.02;
  let headY = y - 150;
  if (g.type === 'nana') { A.chibi(ctx, g.x, y - (walking ? Math.abs(Math.sin(g.ph)) * 3 : 0), .74, g.dir, g.sus >= 1 ? 'shout' : 'smile', NANA); headY = y - 150; }
  if (LOOK[g.type]) { A.chibi(ctx, g.x, y - (walking && !(g.wipe > 0) ? Math.abs(Math.sin(g.ph)) * 4 : 0), .78, g.wipe > 0 ? 0 : g.dir, g.sus >= 1 || g.wipe > 0 ? 'shout' : 'smile', LOOK[g.type]); headY = y - 172; }
  if (g.type === 'mom') { A.chibi(ctx, g.x, y - (walking ? Math.abs(Math.sin(g.ph)) * 4 : 0), .8, g.dir, g.sus >= 1 ? 'shout' : 'smile'); headY = y - 160; }
  if (g.type === 'dog') {
    if (g.state === 'sleep') { A.dog(ctx, g.x, y - 4, .5, true); return; }
    A.dogSide(ctx, g.x, y, .8, g.dir, walking ? g.ph : 0); headY = y - 100;
  }
  if (g.type === 'roomba') { A.roomba(ctx, g.x, y + 4, .6); headY = y - 50; }
  const calm = g.sus <= 0;
  if (g.blind && calm) txt(ctx, g.wipe > 0 ? 'wipe wipe' : g.state === 'warn' ? 'hm?' : g.state === 'coffeeSip' ? '\u2615' : 'tap tap', g.x + 34, headY - 4 + Math.sin(now * 6) * 2, 16, INK, 'center', 700);
  else if (!calm || (['mom', 'nana', 'farmer', 'surfer', 'butler'].includes(g.type) && ['pause', 'dlookL', 'dlookR'].includes(g.state))) A.meterBubble(ctx, g.x + 20, headY, g.sus, calm);
  if (g.type === 'dog' && g.state === 'wake') A.meterBubble(ctx, g.x + 20, headY, 0.5, false);
}

function speech(g) {
  const s = CAUGHT[g.type].say;
  ctx.font = '700 20px Fredoka, sans-serif';
  const w = ctx.measureText(s).width + 40, x = clamp(g.x, S.camX + w / 2 + 10, S.camX + VW - w / 2 - 10), y = PEOPLE.includes(g.type) ? 210 : g.type === 'kid' ? 170 : 300;
  rr(ctx, x - w / 2, y - 26, w, 52, 26, '#fff', 4.5); txt(ctx, s, x, y + 1, 20, INK, 'center', 700);
}

function catHead(x, y, col) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.clip(); A.cat(ctx, x, y + 30, .46, col, 'happy'); ctx.restore(); }

function drawHUD() {
  const F = S.F;
  // crew
  rr(ctx, 14, 14, 186, 52, 26, '#fffaf0', 4.5);
  for (let i = 0; i < 4; i++) { const x = 44 + i * 42; if (S.crew[i]) catHead(x, 40, S.crew[i]); else ell(ctx, x, 40, 14, 14, null, 3); }
  // treats
  rr(ctx, 208, 20, 104, 36, 18, '#fffaf0', 4); A.fish(ctx, 236, 38, .9); txt(ctx, `x ${S.stats.treats}`, 258, 39, 18, INK, 'left', 700);
  // pause button (clickable)
  rr(ctx, 320, 20, 60, 36, 18, '#fffaf0', 4); rr(ctx, 339, 29, 7, 18, 2, INK, 0); rr(ctx, 352, 29, 7, 18, 2, INK, 0);
  if (mode === 'play') addHit(320, 20, 60, 36, () => pause());
  // floor
  rr(ctx, 388, 18, 132, 40, 20, '#fffaf0', 4.5); txt(ctx, `Floor ${S.fi + 1} of ${S.floors.length}`, 454, 39, S.fi > 8 ? 15.5 : 17, INK, 'center', 700);
  // cuckoo clock countdown: how long until you can be loud
  if (F.clk) {
    const k = F.clk; rr(ctx, 527, 18, 116, 40, 20, k.on ? '#fbd97c' : '#fffaf0', 4.5);
    const f = k.on ? k.t / CUCKOO.len : 1 - k.t / CUCKOO.every; ell(ctx, 548, 38, 12, 12, '#fff', 3.5);
    ctx.beginPath(); ctx.moveTo(548, 38); ctx.arc(548, 38, 9.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(f, 0, 1)); ctx.closePath(); ctx.fillStyle = k.on ? '#ff8a8a' : '#5b9fd6'; ctx.fill();
    txt(ctx, k.on ? 'Be loud!' : k.warn ? 'Ready...' : 'Shhh!', 600, 39, 16, INK, 'center', 700);
    if (k.on) { ctx.save(); ctx.globalAlpha = .55 + .3 * Math.sin(performance.now() / 120); rr(ctx, 4, 4, VW - 8, VH - 8, 22, null, 0); ctx.lineWidth = 8; ctx.strokeStyle = '#fbd97c'; ctx.stroke(); ctx.restore(); }
  }
  // wave countdown
  if (F.wv) {
    const w = F.wv, hot = w.on || w.warn; rr(ctx, 527, 18, 116, 40, 20, hot ? '#9fd0ee' : '#fffaf0', 4.5);
    const f = w.on ? 1 : 1 - w.t / WAVE.every; ell(ctx, 548, 38, 12, 12, '#fff', 3.5);
    ctx.beginPath(); ctx.moveTo(548, 38); ctx.arc(548, 38, 9.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(f, 0, 1)); ctx.closePath(); ctx.fillStyle = '#5b9fd6'; ctx.fill();
    txt(ctx, w.on ? 'SPLOOSH!' : w.warn ? 'Get up!' : 'Calm sea', 600, 39, 15, INK, 'center', 700);
    if (w.warn && mode === 'play') { const wob = Math.sin(performance.now() / 70) * 3 + (toastMsg ? 54 : 0); rr(ctx, VW / 2 - 150, 82 + wob, 300, 44, 22, '#9fd0ee', 4.5); txt(ctx, 'Here comes the wave! Hop up!', VW / 2, 105 + wob, 19, INK, 'center', 700); }
  }
  // job
  ctx.font = '600 16px Fredoka, sans-serif';
  const jw = Math.max(F.clk || F.wv ? 200 : 220, ctx.measureText(F.jobLabel).width + 70);
  rr(ctx, VW - 14 - jw, 14, jw, 52, 18, '#fffaf0', 4.5);
  rr(ctx, VW - jw + 2, 24, 18, 18, 4, '#fff', 3); if (F.done) line(ctx, [[VW - jw + 5, 33], [VW - jw + 10, 38], [VW - jw + 19, 27]], 3.5, '#ff5a5f');
  txt(ctx, F.jobLabel, VW - jw + 30, 34, 16, F.done ? '#a8949a' : INK, 'left', 700);
  txt(ctx, `Bonus mischief ${S.stats.bonus} of ${S.floors.length}`, VW - jw + 30, 54, 13, '#6d5560', 'left', 600);
  // prompts
  if (mode !== 'play') return;
  const t = nearThing();
  const L = S.L, h = hideAt(L.x, L.y);
  if (!t && L.onPlat && L.plat && L.plat.sheep) A.prompt(ctx, VW / 2, 446, colorFor('meow'), labelFor('meow'), 'giddy-up!');
  else if (t) A.prompt(ctx, VW / 2, 446, colorFor('second'), labelFor('second'), t.verb);
  else if (inExit()) A.prompt(ctx, VW / 2, 446, '#d9d4e8', labelFor('up'), S.F.done ? S.F.exit.verb : 'mischief first!');
  else if (h && !L.crouch) A.prompt(ctx, VW / 2, 446, '#d9d4e8', 'Hold ' + labelFor('down'), 'to hide ' + h.what);
  drawControlsBar();
}

// always-on reminder of what every button does, in the names of whatever you're playing with
function moveName() { const d = currentDevice(); return d === 'keys' ? 'Arrows' : d === 'stick' ? 'Stick' : 'Stick / arrows'; }
function drawControlsBar() {
  const items = [
    [null, moveName(), 'walk'], [colorFor('main'), labelFor('main'), 'jump'], [colorFor('second'), labelFor('second'), 'swat'],
    [colorFor('zoom'), 'Hold ' + labelFor('zoom'), 'zoom'], [colorFor('meow'), labelFor('meow'), 'meow'],
    [null, currentDevice() === 'keys' ? 'Down' : 'Down', 'hide'], [null, currentDevice() === 'keys' ? 'Up' : 'Up', 'climb'], ['#fff', labelFor('start'), 'pause'],
  ];
  ctx.font = '700 13px Fredoka, sans-serif';
  const parts = items.map(([c, k, f]) => ({ c, k, f, w: (c ? 16 : 0) + ctx.measureText(k + ' ' + f).width + 18 }));
  const total = parts.reduce((a, p) => a + p.w, 0) + 20;
  const sc = Math.min(1, (VW - 20) / total);
  ctx.save(); ctx.translate(VW / 2, 0); ctx.scale(sc, 1); ctx.translate(-total / 2, 0);
  rr(ctx, 0, 500, total, 30, 15, 'rgba(255,250,240,.92)', 3.5);
  let x = 12;
  for (const p of parts) {
    if (p.c) { ell(ctx, x + 7, 515, 6.5, 6.5, p.c, 2.5); x += 16; }
    txt(ctx, p.k, x, 516, 13, INK, 'left', 700); const kw = ctx.measureText(p.k + ' ').width;
    txt(ctx, p.f, x + kw, 516, 13, '#7a6670', 'left', 600); x += p.w - (p.c ? 16 : 0);
  }
  ctx.restore();
}

function menu(items, x, y, w = 300, gap = 58) {
  items.forEach((it, i) => {
    const sel = i === menuIdx, yy = y + i * gap;
    rr(ctx, x - w / 2, yy, w, 46, 23, sel ? '#f6a9ba' : '#fffaf0', sel ? 5 : 3.5);
    if (sel) { A.catSide(ctx, x - w / 2 - 34, yy + 40, .45, CATS.leader, 1, 'stand'); }
    txt(ctx, it, x, yy + 24, 21, INK, 'center', sel ? 700 : 600);
    addHit(x - w / 2, yy, w, 46, () => press('main'), i);
  });
}

function nightBG() { skyBG(ctx, VW, VH); }

function drawTitle() {
  nightBG();
  titleHouse(ctx, VW, VH);
  bubbleTitle(ctx, 'Sneaky', 50, 92, 92); bubbleTitle(ctx, 'Cat', 50, 178, 92, '#ffd9df');
  A.catSide(ctx, 505, 484, 1.15, CATS.leader, 1, 'stand'); A.catSide(ctx, 412, 486, 1.0, CATS.follower, 1, 'stand');
  menu(TITLE_ITEMS(), 230, 240, 280);
  txt(ctx, `${labelFor('main')} to choose   ·   ${labelFor('start')} to start   ·   or click`, 30, 512, 16, INK, 'left', 700);
}

function stickButton(x, y, col, label, fn) { ell(ctx, x, y, 22, 22, col, 4.5); ell(ctx, x - 6, y - 7, 6, 4, 'rgba(255,255,255,.5)', 0); if (fn) txt(ctx, fn, x, y + 38, 14, INK, 'center', 700); }
function drawHowto() {
  ctx.fillStyle = '#cdbfe0'; ctx.fillRect(0, 0, VW, VH); A.sparkles(ctx, VW, VH, 16);
  txt(ctx, 'How to play', VW / 2, 44, 36, INK, 'center', 700);
  rr(ctx, 30, 80, 900, 300, 26, '#c9cbd6', 5);
  ell(ctx, 150, 250, 40, 40, '#333', 0); ell(ctx, 150, 214, 32, 32, '#ff5a5f', 5); ell(ctx, 140, 202, 9, 6, 'rgba(255,255,255,.6)', 0);
  txt(ctx, 'Stick: walk', 150, 318, 15, INK, 'center', 700); txt(ctx, 'down: tiptoe & hide', 150, 338, 14, INK, 'center', 600); txt(ctx, 'up: climb', 150, 358, 14, INK, 'center', 600);
  stickButton(260, 130, '#fff', 'Player', 'Pause'); stickButton(340, 120, '#fff', 'COIN', 'Pause / back');
  txt(ctx, 'COIN', 340, 121, 11, INK, 'center', 700); ell(ctx, 260, 130, 6, 10, INK, 0);
  const top = [['#ff5a5f', 'Music'], ['#5b8def', ''], ['#3fcfb4', ''], ['#ffd23f', 'Full screen']];
  const bot = [['#ff5a5f', 'Jump'], ['#5b8def', 'Swat / free'], ['#3fcfb4', 'Meow'], ['#ffd23f', 'Zoom (hold)']];
  top.forEach(([c, f], i) => stickButton(470 + i * 100, 170 - i * 12, c, '', f));
  bot.forEach(([c, f], i) => stickButton(440 + i * 100, 270 - i * 12, c, '', f));
  txt(ctx, 'Top row', 880, 175, 13, '#5a4a52', 'right', 700); txt(ctx, 'Bottom row', 880, 275, 13, '#5a4a52', 'right', 700);
  rr(ctx, 60, 388, 840, 34, 17, '#fffaf0', 3.5);
  txt(ctx, 'On a keyboard:  Arrows walk  ·  A jump  ·  S swat  ·  D meow  ·  hold F zoom  ·  Enter pause', VW / 2, 406, 16, INK, 'center', 700);
  const lines = ['Sneak to the roof. Each floor has one gold-star mischief job that opens the way up.', 'Hold down in a box, basket or dashed hide spot to hide. Grab fish treats. Free stuck cats.', 'People only see cats on the floor. The dog can reach low furniture too. Meow to lure them away!'];
  lines.forEach((l, i) => txt(ctx, l, VW / 2, 444 + i * 24, 16, INK, 'center', 600));
  txt(ctx, `${labelFor('second')} or click: back`, VW / 2, 522, 15, '#6d5560', 'center', 700);
}

function drawCard() {
  ctx.fillStyle = '#cdbfe0'; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(0, 20); (card || A.drawG)(ctx); ctx.restore();
  A.prompt(ctx, VW / 2, 474, colorFor('main'), labelFor('main'), "let's sneak!");
}

function balloon(x, y) {
  line(ctx, [[x - 30, y + 20], [x - 26, y + 84]], 3); line(ctx, [[x + 30, y + 20], [x + 26, y + 84]], 3);
  ell(ctx, x, y - 40, 78, 86, '#f6a9ba', 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y - 40, 78, 86, 0, 0, Math.PI * 2); ctx.clip();
  [['#fbd97c', -52], ['#a9dcc6', 0], ['#fbd97c', 52]].forEach(([c, dx]) => ell(ctx, x + dx, y - 40, 14, 90, c, 0));
  ctx.restore(); ell(ctx, x, y - 40, 78, 86, null, 5);
  heart(ctx, x, y - 50, 14, '#fff', 3);
  rr(ctx, x - 40, y + 80, 80, 40, 10, '#efb891', 5); line(ctx, [[x - 40, y + 94], [x + 40, y + 94]], 3, '#e39a76');
}
function catsInBasket(x, y) { const n = S.crew.length; S.crew.forEach((c, i) => A.cat(ctx, x - (n - 1) * 15 + i * 30, y + 96, .36, c, 'happy')); }
function drawRoof() {
  const t = S.roofT;
  if (t < 7.2) {
    nightBG();
    roofTop(ctx, VW, VH);
    // balloon comes down, picks up the crew, floats away
    const by = t < 3.2 ? -200 : t < 4.4 ? -200 + (t - 3.2) / 1.2 * 340 : 140 - Math.pow(Math.max(0, t - 5.2), 2) * 70;
    const bx = 540 + Math.max(0, t - 5.2) * 120;
    if (t >= 3.2) balloon(bx, by);
    if (t < 4.6) {
      for (let i = S.crew.length - 1; i >= 0; i--) {
        const p = Math.min(1, t / 3.2), x = 60 + p * 430 - i * 50, y = 560 - (x + 20) * (300 / 580);
        A.catSide(ctx, x, y, .8, S.crew[i], 1, p < 1 ? 'walk' : 'stand', t * 10 + i);
      }
    } else catsInBasket(bx, by);
    if (t > 4.4) txt(ctx, 'Next stop: the Cave!', VW / 2, 470, 34, '#fffaf0', 'center', 700);
    if (t < 3.2) txt(ctx, 'You made it to the roof!', VW / 2, 110, 40, '#fffaf0', 'center', 700);
  } else {
    drawCave(S.h, t);
    txt(ctx, 'Home sweet Cave', VW / 2, 500, 30, INK, 'center', 700);
  }
  txt(ctx, `${labelFor('main')}: ${S.roofT < 7.2 ? 'skip' : 'next'}`, VW - 20, 524, 14, t < 7.2 ? '#fffaf0' : '#6d5560', 'right', 700);
}

// home in the garage Cave with the trophy shelf. won = the house you just beat
function drawCave(won = -1, t = 0) {
  caveRoom(ctx, VW, VH);
  rr(ctx, 560, 150, 340, 16, 6, '#e39a76', 5); rr(ctx, 560, 260, 340, 16, 6, '#e39a76', 5);
  txt(ctx, 'Trophy shelf', 730, 70, 22, INK, 'center', 700);
  for (let i = 0; i < 6; i++) { const x = 600 + (i % 3) * 110, y = i < 3 ? 150 : 260; const H = HOUSES[i]; if (save.beaten.includes(H.id) && H.trophy) { H.trophy(ctx, x, y, .6 + (i === won ? Math.min(.1, Math.max(0, t - 8) * .1) : 0)); if (i === won) star(ctx, x + 26, y - 60, 9, '#fbd97c', 3); } else rr(ctx, x - 22, y - 40, 44, 40, 10, null, 3); }
  txt(ctx, won >= 0 ? `New on the shelf: ${HOUSES[won].trophyName}` : `${save.beaten.length} of ${HOUSES.length} houses beaten`, 730, 300, 15, '#6d5560', 'center', 600);
  // cardboard box bed
  rr(ctx, 90, 300, 300, 140, 10, '#e2b783', 5); poly(ctx, [[90, 300], [60, 250], [200, 250], [210, 300]], '#efb891', 5); poly(ctx, [[390, 300], [420, 250], [280, 250], [270, 300]], '#efb891', 5);
  rr(ctx, 110, 290, 260, 30, 14, '#f6a9ba', 4.5); txt(ctx, 'THE CAVE', 240, 380, 26, '#8a5a3a', 'center', 700);
  const n = S.crew.length; S.crew.forEach((k, i) => { const x = 240 - (n - 1) * 40 + i * 80; A.cat(ctx, x, 300, .6, k, 'happy'); if (!i && save.worn) wearing(ctx, save.worn, x, 300 - 53, .6); });
}

function score() {
  const s = S.stats;
  const timeBonus = Math.max(0, Math.round(900 - s.time));
  return { total: Math.max(0, s.treats * 10 + s.jobs * 100 + s.bonus * 75 + s.rescued * 150 - s.caught * 50 + timeBonus), timeBonus };
}
function drawWin() {
  ctx.fillStyle = '#fde4ec'; ctx.fillRect(0, 0, VW, VH); A.sparkles(ctx, VW, VH, 20);
  A.chibi(ctx, 150, 470, 1.35, 0, 'shout', HOUSES[S.h].scolder);
  ctx.font = '700 58px Fredoka, sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeText('WHO DID THIS?!', 560, 76); txt(ctx, 'WHO DID THIS?!', 560, 76, 58, '#fbd97c', 'center', 700);
  const s = S.stats, M = { ...MESS, ...HOUSES[S.h].mess }, all = [...new Set(s.done)].filter(id => M[id]).map(id => M[id]);
  const lines = all.length > 5 ? [...all.slice(0, 4), `...and ${all.length - 4} more messes!`] : all;
  if (s.rescued) lines.push('And why are there MORE cats in this house now?!');
  rr(ctx, 300, 108, 600, Math.max(64, lines.length * 26 + 22), 20, '#fffaf0', 4.5);
  lines.forEach((l, i) => txt(ctx, '• ' + l, 322, 132 + i * 26, 17, INK, 'left', 600));
  const sc = score(), y0 = 136 + Math.max(64, lines.length * 26 + 22);
  const rows = [['Fish treats', s.treats * 10], ['Mischief jobs', s.jobs * 100], ['Bonus mischief', s.bonus * 75], ['Sneaky Cats freed', s.rescued * 150], [`Times caught (${s.caught})`, -s.caught * 50], ['Speed bonus', sc.timeBonus]];
  rows.forEach(([k, v], i) => { txt(ctx, k, 360, y0 + i * 21, 16, '#6d5560', 'left', 600); txt(ctx, (v >= 0 ? '+' : '') + v, 700, y0 + i * 21, 16, INK, 'right', 700); });
  const rating = sc.total >= 1300 ? 'Legendary Sneaky Cats' : sc.total >= 800 ? 'Certified Menaces' : 'Tiny Troublemakers';
  txt(ctx, `Score ${sc.total}: ${rating}`, 560, y0 + rows.length * 21 + 10, 24, INK, 'center', 700);
  S.crew.forEach((c, i) => A.cat(ctx, 760 + i * 56 - (S.crew.length - 1) * 28 + 70, 500, .6, c, 'happy'));
  const b1 = `${labelFor('main')}: back outside`, b2 = `${labelFor('second')}: play again`;
  ctx.font = '700 16px Fredoka, sans-serif'; const w1 = ctx.measureText(b1).width + 36, w2 = ctx.measureText(b2).width + 36;
  rr(ctx, 560 - w1 - 8, 504, w1, 32, 16, '#f6a9ba', 4); txt(ctx, b1, 560 - 8 - w1 / 2, 520, 16, INK, 'center', 700);
  rr(ctx, 568, 504, w2, 32, 16, '#fffaf0', 4); txt(ctx, b2, 568 + w2 / 2, 520, 16, INK, 'center', 700);
  addHit(560 - w1 - 8, 504, w1, 32, () => press('main')); addHit(568, 504, w2, 32, () => press('second'));
}

function drawPause() {
  ctx.fillStyle = 'rgba(42,33,64,.55)'; ctx.fillRect(0, 0, VW, VH);
  rr(ctx, VW / 2 - 200, 70, 400, 400, 28, '#fffaf0', 5);
  txt(ctx, 'Paused', VW / 2, 112, 32, INK, 'center', 700);
  menu(PAUSE_ITEMS(), VW / 2, 140, 300, 51);
  txt(ctx, `${labelFor('second')}, ${labelFor('start')} or ${labelFor('coin')}: keep playing`, VW / 2, 457, 14, '#6d5560', 'center', 700);
}

// ---------- loop ----------
let acc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (mode !== 'paused') { acc += dt; while (acc >= 1 / 120) { update(1 / 120); acc -= 1 / 120; } }
  draw();
  requestAnimationFrame(frame);
}
Promise.race([document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('600 20px Fredoka')), new Promise(r => setTimeout(r, 2500))])
  .finally(() => { fontsReady = true; });
requestAnimationFrame(frame);

// for automated testing
window.__sneaky = { map: mapInfo, get mode() { return mode; }, get S() { return S; }, press, save, startHub, newGame, enterFloor, set mode(m) { mode = m; } };
