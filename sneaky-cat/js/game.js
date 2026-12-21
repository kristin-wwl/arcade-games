// game.js: Sneaky Cat, first playable house.
// Imports run first, but none of them add key listeners. The first thing this file does is
// install the switch-bounce filter, BEFORE any other key listener exists.
import { installDebounce } from './debounce.js';
import { initInput, held, clearHeld, labelFor, colorFor, toggleFullscreen, currentDevice } from './controls.js';
import { sfx, unlockAudio, setMusic, isMusicOn, duckMusic } from './audio.js';
import * as A from './art.js';
import { makeFloors, buildBG, FLOOR_Y, CEIL_Y } from './levels.js';

installDebounce(window);

const VW = 960, VH = 540;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const DPR = Math.min(2, window.devicePixelRatio || 1);
cv.width = VW * DPR; cv.height = VH * DPR;

const { INK, rr, ell, txt, line, poly, star, heart, glow, CATS } = A;
const JUMP_V = 760, GRAV = 2000, RUN = 235, ZOOM = 400, TIP = 100, SPACING = 58, BOX_W = 96, BOX_H = 66;
const GUARD = {
  mom:    { speed: 70, range: 320, band: 400, rate: 1.15, pauseT: 2.0 },   // band 400: only cats down on the floor can be seen. Up on anything = safe
  dog:    { speed: 115, range: 220, band: 400, rate: 1.25, pauseT: 0.8 },   // short sight
  kid:    { range: 0, band: 385, rate: 1.5 },                            // only sees what's in the flashlight spot
  grandma:{ speed: 0, range: 280, band: 400, rate: 1.15 },               // asleep until a noise wakes her
  roomba: { speed: 95, range: 0, band: 9999, rate: 0, pauseT: 0.5 },     // can't see at all: just don't bump into it
};
const CAUGHT = {
  mom:    { say: 'Sneaky Cat, go back to your cave!', back: i => (i >= 3 ? 3 : 0), caption: 'Back to the Cave!' },   // floors 4 to 6: the halfway Cave on floor 4
  grandma:{ say: 'Oh my! Sneaky Cat, go back to your cave!', back: i => (i >= 3 ? 3 : 0), caption: 'Back to the Cave!' },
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

let S = null;          // game state
let mode = 'title';    // title | howto | card | play | trans | caught | paused | roof | win
let menuIdx = 0, pauseFrom = 'play', toastMsg = null, lastT = performance.now();
let fontsReady = false;

function newGame() {
  const floors = makeFloors();
  S = {
    floors, fi: 0, F: null, camX: 0, parts: [], fallers: [], trail: [],
    crew: [CATS.leader, CATS.follower],
    L: { x: 0, y: FLOOR_Y, vx: 0, vy: 0, dir: 1, onGround: true, onPlat: false, crouch: false, coyote: 0, buf: 0, drop: 0, ph: 0, sq: 0 },
    stats: { caught: 0, time: 0, bonus: 0, rescued: 0, jobs: 0, done: [] },
    caughtBy: null, timer: 0, trans: null, roofT: 0,
  };
  for (const F of floors) { F.done = false; F.mess = []; for (const t of F.things) t.done = false; setupFloor(F); }
  S.stats.treats = 0; S.snug = 0;
  enterFloor(0);
}

// boxes become a hide spot AND something to hop on; fish treats go over every perch and along the floor
function setupFloor(F) {
  if (!F.setup) {
    F.setup = true;
    for (const b of F.boxes || []) {
      b.x0 = b.x - BOX_W / 2; b.x1 = b.x + BOX_W / 2;
      F.platforms.push({ x: b.x0, w: BOX_W, y: FLOOR_Y - BOX_H, kind: 'none' });
      F.hides.push({ x0: b.x0 - 14, x1: b.x1 + 14, y0: FLOOR_Y - BOX_H - 2, y1: FLOOR_Y + 2, what: b.kind === 'basket' ? 'in the laundry basket' : 'in the box', box: b });
    }
  }
  F.keysWalk = 0;
  F.treats = F.treats.map(t => ({ x: t.x, y: t.y, got: false }));
}

function enterFloor(i) {
  S.fi = i; S.F = S.floors[i];
  const F = S.F;
  if (!F.bg) F.bg = buildBG(F, DPR);
  F.guardsLive = F.guards.map(g => ({ ...g, ...(GUARD[g.type] || {}), state: g.type === 'dog' || g.type === 'grandma' ? 'sleep' : g.desk ? 'busy' : 'patrol', sus: 0, t: g.desk ? 3.2 : 0, cyc: 0, spot: g.mid || 0, phase: 0, hold: 0, tx: 0, ph: 0, flip: 0, cry: 0, cryT: 0, awake: 0, alerted: false }));
  F.spr = (F.sprinklers || []).map(s => ({ ...s, t: 1.5, on: false }));
  const L = S.L;
  Object.assign(L, { x: F.entry.x, y: F.entry.drop ? 200 : FLOOR_Y, vx: 0, vy: 0, dir: F.entry.dir, onGround: !F.entry.drop, crouch: false, buf: 0, drop: 0, stun: 0, safe: 0 });
  S.trail = [{ x: L.x, y: L.y, dir: L.dir, crouch: false, air: false, cum: 0 }];
  S.camX = clamp(L.x - VW / 2, 0, F.W - VW);
  S.fallers = []; S.parts = [];
  S.banner = 3.6;
}

// ---------- input ----------
initInput({
  onPress: a => { unlockAudio(); press(a); },
  onFocusLost: () => { if (['play', 'trans'].includes(mode)) pause(); },
});

function pause() { if (mode === 'paused') return; pauseFrom = mode; mode = 'paused'; menuIdx = 0; clearHeld(); duckMusic(true); }
function resume() { mode = pauseFrom; duckMusic(false); lastT = performance.now(); }

async function fullscreen() { const ok = await toggleFullscreen(); if (!ok) toast('Full screen is not allowed here. Open the game in its own tab.', 3); }
// Escape / COIN on the title screen: tell the Williams Arcade page (if we are inside it) to close the game
function exitToArcade() { window.parent.postMessage({ type: 'williams-arcade:exit' }, '*'); }
function music() { setMusic(!isMusicOn()); toast(isMusicOn() ? 'Music on' : 'Music off', 1.2); }

function menuMove(a, n) { if (a === 'up') { menuIdx = (menuIdx + n - 1) % n; sfx.move(); } if (a === 'down') { menuIdx = (menuIdx + 1) % n; sfx.move(); } }

const TITLE_ITEMS = ['Play', 'How to play', 'Full screen'];
const PAUSE_ITEMS = () => ['Keep playing', 'Restart the house', document.fullscreenElement ? 'Leave full screen' : 'Full screen', isMusicOn() ? 'Music: on' : 'Music: off', 'Quit to title'];

function press(a) {
  if (a === 'fullscreen') { fullscreen(); return; }
  if (a === 'music') { music(); return; }
  switch (mode) {
    case 'title':
      menuMove(a, TITLE_ITEMS.length);
      if (a === 'main' || a === 'start') {
        sfx.choose();
        const it = a === 'start' ? 'Play' : TITLE_ITEMS[menuIdx];
        if (it === 'Play') { newGame(); mode = 'card'; }
        if (it === 'How to play') mode = 'howto';
        if (it === 'Full screen') fullscreen();
      }
      if (a === 'coin') exitToArcade();
      break;
    case 'howto':
      if (a === 'second' || a === 'coin' || a === 'main' || a === 'start') { sfx.choose(); mode = 'title'; }
      break;
    case 'card':
      if (a === 'main' || a === 'start') { sfx.choose(); mode = 'play'; }
      if (a === 'second' || a === 'coin') { mode = 'title'; menuIdx = 0; }
      break;
    case 'play': playPress(a); break;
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
        else if (it === 'Restart the house') { newGame(); mode = 'play'; duckMusic(false); }
        else if (/full screen/i.test(it)) fullscreen();
        else if (/^Music/.test(it)) music();
        else if (it === 'Quit to title') { mode = 'title'; menuIdx = 0; duckMusic(false); }
      }
      break;
    }
    case 'win':
      if (a === 'main' || a === 'start') { sfx.choose(); newGame(); mode = 'play'; }
      if (a === 'second' || a === 'coin') { sfx.choose(); mode = 'title'; menuIdx = 0; }
      break;
  }
}

function playPress(a) {
  const L = S.L;
  if (a === 'start' || a === 'coin') { pause(); return; }
  if (L.stun > 0 && a !== 'start' && a !== 'coin') return;   // dizzy from the Roomba
  if (a === 'main') L.buf = 0.12;
  if (a === 'second') interact();
  if (a === 'meow') { sfx.meow(); word(L.x + L.dir * 30, L.y - 70, 'mrrp?'); makeNoise(L.x, 260); }
  if (a === 'up') tryExit();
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
  cv.style.cursor = h || ['card', 'howto', 'roof'].includes(mode) ? 'pointer' : 'default';
  if (h && h.i !== undefined && h.i !== menuIdx) { menuIdx = h.i; sfx.move(); }
});
cv.addEventListener('pointerdown', e => {
  unlockAudio();
  const h = hitAt(e);
  if (h) { if (h.i !== undefined) menuIdx = h.i; h.fn(); return; }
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
    if (S.crew.length < 4) S.crew.push(CATS[t.cat]);
    S.stats.rescued++; sfx.rescue(); puff(t.x, t.y - 40, 14);
    toast('A Sneaky Cat joined your crew!', 2.4); return;
  }
  sfx.swat();
  if (t.fall) {
    const plat = F.platforms.find(p => Math.abs(p.y - t.y) < 2 && t.x >= p.x && t.x <= p.x + p.w);
    const dir = plat ? (t.x > plat.x + plat.w / 2 ? 1 : -1) : L.dir;
    S.fallers.push({ t, x: t.x, y: t.y, vx: dir * 170, vy: -240, rot: 0, vr: dir * 6, y0: t.y });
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
}

function tryExit() {
  if (!inExit()) return;
  const F = S.F;
  if (!F.done) { sfx.nope(); toast('Mischief first: ' + F.jobLabel, 2.4); return; }
  sfx.climb();
  if (S.fi === S.floors.length - 1) S.trans = { t: 0, to: 'roof', swapped: false };
  else S.trans = { t: 0, to: S.fi + 1, swapped: false };
  mode = 'trans';
}

function wakeGran(g) { g.state = 'wake'; g.t = 0.9; sfx.wake(); word(g.x, FLOOR_Y - 190, 'hm? who\'s there?'); }
function momAtDesk() { return S.F.guardsLive.some(g => g.desk !== undefined && ['busy', 'warn', 'dlookL', 'dlookR'].includes(g.state)); }
function makeNoise(x, r) {
  for (const g of S.F.guardsLive) {
    if (Math.abs((g.type === 'kid' ? g.mid : g.x) - x) > r + (g.type === 'kid' ? g.amp : 0)) continue;
    if (g.type === 'kid') { g.hold = 2.6; g.tx = clamp(x, g.mid - g.amp - 160, g.mid + g.amp + 160); continue; }
    if (g.type === 'grandma') { if (g.state === 'sleep') wakeGran(g); continue; }
    if (g.type === 'baby') { if (g.cry <= 0) { g.cry = 5; g.cryT = 0; } continue; }
    if (g.type === 'roomba') continue;
    if (g.type === 'dog' && g.state === 'sleep') { g.state = 'wake'; g.t = 0.9; g.awake = 9; g.heard = true; g.tx = clamp(x, g.a, g.b); sfx.wake(); continue; }   // a woken dog trots over to check the noise
    if (g.type === 'dog' && g.state === 'wake') continue;
    if (g.type === 'dog') g.awake = Math.max(g.awake, 7);
    g.state = 'investigate'; g.tx = clamp(x, 80, S.F.W - 80);
  }
}

function caught(g) {
  if (mode !== 'play') return;
  mode = 'caught'; S.caughtBy = g; S.timer = 2.9; S.stats.caught++;
  if (g.type === 'kid') { sfx.meow(); setTimeout(() => sfx.caught(), 400); }
  if (g.type === 'mom' || g.type === 'grandma') { sfx.alert(); setTimeout(() => sfx.caught(), 350); }
  if (g.type === 'dog') { sfx.woof(); setTimeout(() => sfx.caught(), 450); }
  if (g.type === 'roomba') { sfx.beep(); setTimeout(() => sfx.caught(), 400); }
  duckMusic(true);
}

// ---------- update ----------
function update(dt) {
  if (toastMsg) { toastMsg.t -= dt; if (toastMsg.t <= 0) toastMsg = null; }
  if (mode === 'play' && S.banner > 0) S.banner -= dt;
  if (mode === 'play') { S.stats.time += dt; stepLeader(dt); stepWorld(dt); }
  else if (mode === 'caught') {
    stepParts(dt);
    S.timer -= dt;
    if (S.timer <= 0) { const to = CAUGHT[S.caughtBy.type].back(S.fi); enterFloor(to); if (['mom', 'grandma'].includes(S.caughtBy.type)) toast(to === 0 ? 'Back in the Cave. Try again!' : 'Back to the halfway Cave. Try again!', 2.4); if (S.caughtBy.type === 'kid') toast('Too many cuddles! Back to the start of the floor.', 2.6); if (S.caughtBy.type === 'dog') toast('The dog chased you back to the start of the floor!', 2.6); mode = 'play'; duckMusic(false); }
  } else if (mode === 'trans') {
    const T = S.trans; T.t += dt;
    if (T.t > 0.5 && !T.swapped) { T.swapped = true; if (T.to === 'roof') { S.roofT = 0; } else enterFloor(T.to); }
    if (T.t > 1.1) { mode = T.to === 'roof' ? 'roof' : 'play'; if (mode === 'roof') sfx.win(); }
  } else if (mode === 'roof') {
    S.roofT += dt;
    if (S.roofT > 11) mode = 'win';
  }
}

function stepLeader(dt) {
  const L = S.L, F = S.F;
  const mv = L.stun > 0 ? 0 : (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
  const down = L.stun > 0 ? false : held('down');
  L.crouch = down && L.onGround;
  L.stun = Math.max(0, (L.stun || 0) - dt); L.safe = Math.max(0, (L.safe || 0) - dt);
  const stunned = L.stun > 0;
  const zoom = held('zoom') && !L.crouch && !stunned;
  const target = mv * (L.crouch ? TIP : zoom ? ZOOM : RUN);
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
  // trail for the followers
  const T = S.trail, last = T[T.length - 1];
  const d = Math.hypot(L.x - last.x, L.y - last.y);
  if (d >= 3) { T.push({ x: L.x, y: L.y, dir: L.dir, crouch: L.crouch, air: !L.onGround, cum: last.cum + d }); if (T.length > 800) T.splice(0, T.length - 800); }
  else { last.crouch = L.crouch; last.dir = L.dir; }
  // camera
  const want = clamp(L.x - VW * 0.45 + L.dir * 70, 0, F.W - VW);
  S.camX += (want - S.camX) * Math.min(1, dt * 4);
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
      makeNoise(f.x, t.noise); finishThing(t);
    }
  }
  S.fallers = S.fallers.filter(f => !f.dead);
  for (const g of F.guardsLive) { updGuard(g, dt); if (mode !== 'play') return; }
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
  for (const g of F.guardsLive) if (g.type === 'roomba' && L.stun <= 0 && L.safe <= 0 && !(L.crouch && inHide(L.x, L.y)) && L.y > FLOOR_Y - 26 && Math.abs(L.x - g.x) < 40) {
    L.stun = 2; L.safe = 3.2; L.vx = Math.sign(L.x - g.x || 1) * 260; L.vy = -260; L.onGround = false;
    sfx.beep(); word(L.x, L.y - 80, 'BONK!', true); puff(L.x, L.y - 40, 6); toast('Bonk! Dizzy for 2 seconds. Jump over the Roomba!', 2.4);
  }
  stepParts(dt);
}
function stepParts(dt) {
  for (const p of S.parts) { p.t += dt; if (p.vx !== undefined) { p.vy += 500 * dt; p.x += p.vx * dt; } p.y += p.vy * dt; }
  S.parts = S.parts.filter(p => p.t < p.life);
}

function updGuard(g, dt) {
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
      if (L.onGround && !L.crouch && L.y > FLOOR_Y - 5 && Math.abs(L.vx) > 60 && Math.abs(L.x - g.x) < 150) wakeGran(g);
      return;
    }
    if (g.state === 'wake') { g.t -= dt; if (g.t <= 0) { g.state = 'look'; g.t = 5; g.flip = 1.3; g.dir = L.x > g.x ? -1 : 1; } return; }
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
    else if (g.state === 'warn') { g.blind = true; g.t -= dt; if (g.t <= 0) { if (g.cyc % 2 === 0) g.state = 'coffeeGo'; else { g.state = 'dlookL'; g.t = 1.3; g.dir = -1; } } }
    else if (g.state === 'dlookL') { g.dir = -1; g.t -= dt; if (g.t <= 0) { g.state = 'dlookR'; g.t = 1.3; } }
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
  const sees = g.type !== 'roomba' && !g.blind && g.state !== 'wake' && crewMembers().some(m => !m.hidden && m.y >= g.band && Math.abs(m.x - g.x) < g.range && (m.x - g.x) * g.dir > -14);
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
  if (!fontsReady) { ctx.fillStyle = '#e9dcf7'; ctx.fillRect(0, 0, VW, VH); return; }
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
    star(ctx, VW / 2 - w / 2 + 48, 198, 20, '#ffe27a', 5); star(ctx, VW / 2 + w / 2 - 48, 198, 20, '#ffe27a', 5);
    txt(ctx, F.jobLabel, VW / 2, 200, 38, INK, 'center', 700);
    ctx.globalAlpha = 1;
  }
}

function drawPlay() {
  const F = S.F, cam = Math.round(S.camX);
  ctx.drawImage(F.bg, cam * DPR, 0, VW * DPR, VH * DPR, 0, 0, VW, VH);
  ctx.save(); ctx.translate(-cam, 0);
  // exits
  const e = F.exit;
  if (e.kind === 'stairs') { if (!F.done) { for (let x = e.x0 - 14; x < e.x0 + 2; x += 0) break; const gx = e.gateRight ? e.x1 + 2 : e.x0 - 18; rr(ctx, gx, FLOOR_Y - 90, 16, 90, 5, '#fff', 4); for (let y = FLOOR_Y - 80; y < FLOOR_Y; y += 16) line(ctx, [[gx + 2, y], [gx + 14, y]], 3); } else { rr(ctx, e.gateRight ? e.x1 + 24 : e.x0 - 40, FLOOR_Y - 90, 16, 90, 5, '#fff', 4); } }
  if (e.kind === 'vent' && !F.done) { rr(ctx, e.x0 + 2, 70, e.x1 - e.x0 - 4, 60, 6, '#d7dbe8', 4); for (let x = e.x0 + 14; x < e.x1 - 8; x += 14) line(ctx, [[x, 78], [x, 122]], 3); }
  if (e.kind === 'ladder') {
    if (!F.done) { rr(ctx, e.x0 + 10, CEIL_Y - 2, e.x1 - e.x0 - 20, 14, 4, '#f3c79d', 4); line(ctx, [[e.x0 + 70, 52], [e.x0 + 70, 120]], 2.5); ell(ctx, e.x0 + 70, 126, 6, 6, '#ffb7c5', 3); }
    else { line(ctx, [[e.x0 + 40, CEIL_Y], [e.x0 + 40, FLOOR_Y]], 5); line(ctx, [[e.x0 + 100, CEIL_Y], [e.x0 + 100, FLOOR_Y]], 5); for (let y = 70; y < FLOOR_Y; y += 34) line(ctx, [[e.x0 + 40, y], [e.x0 + 100, y]], 4); }
  }
  if (F.done && inExitZoneNear()) star(ctx, (e.x0 + e.x1) / 2, (e.kind === 'vent' ? 60 : 200) + Math.sin(performance.now() / 250) * 6, 12, '#ffe27a', 3.5);
  // mess
  for (const m of F.mess) A.shards(ctx, m.x, m.y, m.col || '#8ec9f5');
  // things
  const now = performance.now() / 1000;
  for (const t of F.things) drawThing(t, now);
  for (const f of S.fallers) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); if (f.t.art === 'vase') A.vase(ctx, 0, 30, .62); else if (f.t.art === 'blocks') A.blocks(ctx, 0, 34, 1); else if (f.t.art === 'globe') A.globe(ctx, 0, 30, .9); else A.plant(ctx, 0, 24, .45); ctx.restore(); }
  // hide spots: a soft dashed outline when you are close, so you can see where to duck
  for (const h of F.hides) if (!h.box && Math.abs(h.x0 / 2 + h.x1 / 2 - S.L.x) < 420) {
    ctx.save(); ctx.setLineDash([10, 9]); ctx.globalAlpha = .55 + .25 * Math.sin(now * 3);
    rr(ctx, h.x0 + 6, Math.max(h.y0, FLOOR_Y - 60) - 6, h.x1 - h.x0 - 12, Math.min(FLOOR_Y + 2, h.y1) - Math.max(h.y0, FLOOR_Y - 60) + 4, 14, null, 3);
    ctx.restore();
    if (h.y1 < FLOOR_Y) { ctx.save(); ctx.setLineDash([10, 9]); ctx.globalAlpha = .6; rr(ctx, h.x0 + 6, h.y0 - 4, h.x1 - h.x0 - 12, h.y1 - h.y0 + 6, 14, null, 3); ctx.restore(); }
  }
  for (const sp of F.spr) A.sprinkler(ctx, sp.x, sp.on, sp.t < 0.8, now);
  for (const b of F.boxes || []) A.hideBox(ctx, b.x, FLOOR_Y, BOX_W, BOX_H, b.kind);
  // fish treats
  for (const t of F.treats) if (!t.got) A.fish(ctx, t.x, t.y + Math.sin(now * 4 + t.x * .05) * 4, 1);
  // guards
  for (const g of F.guardsLive) drawGuard(g, now);
  // cats (back of the line first)
  const crew = crewMembers();
  const inBox = crew[0].hidden ? (hideAt(S.L.x, S.L.y) || {}).box : null;
  for (let i = crew.length - 1; i >= 0; i--) {
    const m = crew[i];
    if (inBox) continue;
    const pose = m.air ? 'jump' : m.crouch ? 'crouch' : (i === 0 ? (Math.abs(S.L.vx) > 30 ? 'walk' : 'stand') : 'walk');
    ctx.globalAlpha = m.hidden ? 0.45 : 1;
    A.catSide(ctx, m.x - m.dir * 6, m.y, i === 0 ? .78 : .7, m.col, m.dir, pose, m.ph * 3);
    ctx.globalAlpha = 1;
  }
  if (S.L.stun > 0) for (let k = 0; k < 3; k++) { const a = now * 5 + k * 2.1; star(ctx, S.L.x + Math.cos(a) * 26, S.L.y - 74 + Math.sin(a) * 7, 7, '#ffe27a', 2.5); }
  if (inBox) {
    A.hideBox(ctx, inBox.x, FLOOR_Y, BOX_W, BOX_H, inBox.kind);
    const n = Math.min(3, crew.length), bob = Math.sin(now * 2) * 1.5;
    crew.slice(0, n).forEach((m, i) => A.peekEyes(ctx, inBox.x + (i - (n - 1) / 2) * 28, FLOOR_Y - BOX_H - 9 + bob, m.col));
  }
  if (crew[0].hidden) { ctx.font = '700 16px Fredoka, sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.textAlign = 'center'; ctx.strokeText('hidden!', crew[0].x, crew[0].y - (inBox ? 96 : 70)); txt(ctx, 'hidden!', crew[0].x, crew[0].y - (inBox ? 96 : 70), 16, '#6d5560', 'center', 700); }
  // caught moment
  if (mode === 'caught' && S.caughtBy) speech(S.caughtBy);
  // particles
  for (const p of S.parts) {
    const a = 1 - p.t / p.life; ctx.globalAlpha = Math.max(0, a);
    if (p.text) { ctx.font = `700 ${p.big ? 30 : 18}px Fredoka, sans-serif`; ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.textAlign = 'center'; ctx.strokeText(p.text, p.x, p.y); txt(ctx, p.text, p.x, p.y, p.big ? 30 : 18, INK, 'center', 700); }
    else if (p.dust) ell(ctx, p.x, p.y, 6 * a + 2, 5 * a + 2, '#f4ecf8', 2);
    else if (p.star) star(ctx, p.x, p.y, 7, '#ffe27a', 2.5); else heart(ctx, p.x, p.y, 6, '#ffb7c5', 2);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  drawHUD();
}
function inExitZoneNear() { const e = S.F.exit; return Math.abs(S.L.x - (e.x0 + e.x1) / 2) < 600; }

function drawThing(t, now) {
  const bob = Math.sin(now * 4 + t.x) * 4;
  if (!t.done && t.type !== 'rescue') star(ctx, t.x + 24, t.y - (t.art === 'vase' || t.art === 'blocks' ? 96 : t.art === 'bigplant' ? 150 : 70) + bob, t.type === 'job' ? 11 : 8, t.type === 'job' ? '#ffe27a' : '#fff', 3);
  switch (t.art) {
    case 'vase': if (!t.done) A.vase(ctx, t.x, t.y, .62); break;
    case 'butter': A.butter(ctx, t.x, t.y, .8, t.done); break;
    case 'tp': rr(ctx, t.x - 26, t.y - 4, 52, 8, 4, '#d7dbe8', 3); A.tp(ctx, t.x, t.y - 2, .6); if (t.done) A.tpRibbon(ctx, t.x, t.y); break;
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
    A.grandma(ctx, g.x, y, .74, asleep ? 0 : g.dir, asleep, g.sus >= 1 ? 'shout' : 'smile', asleep ? Math.sin(now * 1.6) * .05 : 0);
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
  if (g.type === 'mom') { A.chibi(ctx, g.x, y - (walking ? Math.abs(Math.sin(g.ph)) * 4 : 0), .8, g.dir, g.sus >= 1 ? 'shout' : 'smile'); headY = y - 160; }
  if (g.type === 'dog') {
    if (g.state === 'sleep') { A.dog(ctx, g.x, y - 4, .5, true); return; }
    A.dogSide(ctx, g.x, y, .8, g.dir, walking ? g.ph : 0); headY = y - 100;
  }
  if (g.type === 'roomba') { A.roomba(ctx, g.x, y + 4, .6); headY = y - 50; }
  const calm = g.sus <= 0;
  if (g.blind && calm) txt(ctx, g.state === 'warn' ? 'hm?' : g.state === 'coffeeSip' ? '\u2615' : 'tap tap', g.x + 34, headY - 4 + Math.sin(now * 6) * 2, 16, INK, 'center', 700);
  else if (!calm || (g.type === 'mom' && ['pause', 'dlookL', 'dlookR'].includes(g.state))) A.meterBubble(ctx, g.x + 20, headY, g.sus, calm);
  if (g.type === 'dog' && g.state === 'wake') A.meterBubble(ctx, g.x + 20, headY, 0.5, false);
}

function speech(g) {
  const s = CAUGHT[g.type].say;
  ctx.font = '700 20px Fredoka, sans-serif';
  const w = ctx.measureText(s).width + 40, x = clamp(g.x, S.camX + w / 2 + 10, S.camX + VW - w / 2 - 10), y = g.type === 'mom' || g.type === 'grandma' ? 210 : g.type === 'kid' ? 170 : 300;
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
  rr(ctx, 388, 18, 132, 40, 20, '#fffaf0', 4.5); txt(ctx, `Floor ${S.fi + 1} of ${S.floors.length}`, 454, 39, 17, INK, 'center', 700);
  // job
  ctx.font = '600 16px Fredoka, sans-serif';
  const jw = Math.max(220, ctx.measureText(F.jobLabel).width + 70);
  rr(ctx, VW - 14 - jw, 14, jw, 52, 18, '#fffaf0', 4.5);
  rr(ctx, VW - jw + 2, 24, 18, 18, 4, '#fff', 3); if (F.done) line(ctx, [[VW - jw + 5, 33], [VW - jw + 10, 38], [VW - jw + 19, 27]], 3.5, '#ff5a5f');
  txt(ctx, F.jobLabel, VW - jw + 30, 34, 16, F.done ? '#a8949a' : INK, 'left', 700);
  txt(ctx, `Bonus mischief ${S.stats.bonus} of ${S.floors.length}`, VW - jw + 30, 54, 13, '#6d5560', 'left', 600);
  // prompts
  if (mode !== 'play') return;
  const t = nearThing();
  const L = S.L, h = hideAt(L.x, L.y);
  if (t) A.prompt(ctx, VW / 2, 446, colorFor('second'), labelFor('second'), t.verb);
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

function menu(items, x, y, w = 300) {
  items.forEach((it, i) => {
    const sel = i === menuIdx, yy = y + i * 58;
    rr(ctx, x - w / 2, yy, w, 46, 23, sel ? '#ffb7c5' : '#fffaf0', sel ? 5 : 3.5);
    if (sel) { A.catSide(ctx, x - w / 2 - 34, yy + 40, .45, CATS.leader, 1, 'stand'); }
    txt(ctx, it, x, yy + 24, 21, INK, 'center', sel ? 700 : 600);
    addHit(x - w / 2, yy, w, 46, () => press('main'), i);
  });
}

function nightBG() {
  const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#5f63a8'); g.addColorStop(1, '#d9c8f0');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); A.sparkles(ctx, VW, 300, 30);
  ell(ctx, 840, 80, 38, 38, '#fff3b0', 5);
}

function drawTitle() {
  nightBG();
  rr(ctx, -10, 470, VW + 20, 80, 0, '#9fdc9a', 5);
  // tall silly house
  poly(ctx, [[560, 150], [720, 60], [880, 150]], '#ff9fb0', 5);
  rr(ctx, 580, 150, 280, 330, 0, '#f3c79d', 5);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const x = 606 + k * 140, y = 170 + r * 74; rr(ctx, x, y, 90, 56, 8, r % 2 ? '#ffe59a' : '#fff3b0', 4); line(ctx, [[x + 45, y], [x + 45, y + 56]], 3); }
  rr(ctx, 610, 440, 40, 40, [20, 20, 0, 0], '#ffe9c9', 4);
  ctx.font = '700 64px Fredoka, sans-serif'; ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  ctx.font = '700 84px Fredoka, sans-serif'; ctx.lineWidth = 14;
  ctx.strokeText('Sneaky', 60, 100); ctx.strokeText('Cat', 60, 180);
  txt(ctx, 'Sneaky', 60, 100, 84, '#fffaf0', 'left', 700); txt(ctx, 'Cat', 60, 180, 84, '#ffb7c5', 'left', 700);
  A.catSide(ctx, 500, 476, 1.05, CATS.leader, 1, 'stand'); A.catSide(ctx, 410, 476, .95, CATS.follower, 1, 'stand');
  menu(TITLE_ITEMS, 230, 240, 280);
  txt(ctx, `${labelFor('main')} to choose   ·   ${labelFor('start')} to start   ·   or click`, 30, 512, 16, INK, 'left', 700);
}

function stickButton(x, y, col, label, fn) { ell(ctx, x, y, 22, 22, col, 4.5); ell(ctx, x - 6, y - 7, 6, 4, 'rgba(255,255,255,.5)', 0); if (fn) txt(ctx, fn, x, y + 38, 14, INK, 'center', 700); }
function drawHowto() {
  ctx.fillStyle = '#e9dcf7'; ctx.fillRect(0, 0, VW, VH); A.sparkles(ctx, VW, VH, 16);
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
  const lines = ['Sneak to the roof. Each floor has one gold-star mischief job that opens the way up.', 'Hold down in a box, basket or dashed hide spot to hide. Grab fish treats. Free stuck cats.', 'Humans only see cats on the floor in front of them. Meow to lure them somewhere else!'];
  lines.forEach((l, i) => txt(ctx, l, VW / 2, 444 + i * 24, 16, INK, 'center', 600));
  txt(ctx, `${labelFor('second')} or click: back`, VW / 2, 522, 15, '#6d5560', 'center', 700);
}

function drawCard() {
  ctx.fillStyle = '#e9dcf7'; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(0, 20); A.drawG(ctx); ctx.restore();
  A.prompt(ctx, VW / 2, 474, colorFor('main'), labelFor('main'), "let's sneak!");
}

function balloon(x, y) {
  line(ctx, [[x - 30, y + 20], [x - 26, y + 84]], 3); line(ctx, [[x + 30, y + 20], [x + 26, y + 84]], 3);
  ell(ctx, x, y - 40, 78, 86, '#ffb7c5', 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y - 40, 78, 86, 0, 0, Math.PI * 2); ctx.clip();
  [['#ffe59a', -52], ['#b5e6d3', 0], ['#ffe59a', 52]].forEach(([c, dx]) => ell(ctx, x + dx, y - 40, 14, 90, c, 0));
  ctx.restore(); ell(ctx, x, y - 40, 78, 86, null, 5);
  heart(ctx, x, y - 50, 14, '#fff', 3);
  rr(ctx, x - 40, y + 80, 80, 40, 10, '#ecc196', 5); line(ctx, [[x - 40, y + 94], [x + 40, y + 94]], 3, '#d9a777');
}
function catsInBasket(x, y) { const n = S.crew.length; S.crew.forEach((c, i) => A.cat(ctx, x - (n - 1) * 15 + i * 30, y + 96, .36, c, 'happy')); }
function drawRoof() {
  const t = S.roofT;
  if (t < 7.2) {
    nightBG();
    poly(ctx, [[-20, 560], [560, 260], [1000, 480], [1000, 560]], '#ff9fb0', 5);
    for (let i = 1; i < 8; i++) line(ctx, [[-20 + i * 70, 560 - i * 36], [-20 + i * 70 + 40, 560 - i * 36 + 30]], 3, '#ff7f98');
    rr(ctx, 700, 250, 70, 130, 6, '#e6b48a', 5); rr(ctx, 690, 236, 90, 22, 6, '#f3c79d', 5);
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
    // home in the garage Cave with the trophy shelf
    ctx.fillStyle = '#e9d6c0'; ctx.fillRect(0, 0, VW, VH);
    for (let x = 0; x < VW; x += 80) line(ctx, [[x, 0], [x, 420]], 3, '#d9bfa1');
    rr(ctx, -10, 420, VW + 20, 140, 0, '#bfb3a6', 5);
    glow(ctx, 480, 120, 320, 'rgba(255,230,170,.45)');
    line(ctx, [[480, 0], [480, 60]], 3.5); poly(ctx, [[452, 90], [508, 90], [496, 60], [464, 60]], '#ffe59a', 4.5);
    // trophy shelf
    rr(ctx, 560, 150, 340, 16, 6, '#d9a777', 5); rr(ctx, 560, 260, 340, 16, 6, '#d9a777', 5);
    txt(ctx, 'Trophy shelf', 730, 70, 22, INK, 'center', 700);
    for (let i = 0; i < 6; i++) { const x = 600 + (i % 3) * 110, y = i < 3 ? 150 : 260; if (i === 0) { A.vase(ctx, x, y, .6 + Math.min(.1, Math.max(0, t - 8) * .1)); star(ctx, x + 26, y - 60, 9, '#ffe27a', 3); } else rr(ctx, x - 22, y - 40, 44, 40, 10, null, 3); }
    txt(ctx, 'The vase from House 1 (what is left of it)', 730, 196, 15, '#6d5560', 'center', 600);
    // cardboard box bed
    rr(ctx, 90, 300, 300, 140, 10, '#e2b783', 5); poly(ctx, [[90, 300], [60, 250], [200, 250], [210, 300]], '#ecc196', 5); poly(ctx, [[390, 300], [420, 250], [280, 250], [270, 300]], '#ecc196', 5);
    rr(ctx, 110, 290, 260, 30, 14, '#ffb7c5', 4.5); txt(ctx, 'THE CAVE', 240, 380, 26, '#8a5a3a', 'center', 700);
    const n = S.crew.length; S.crew.forEach((c, i) => A.cat(ctx, 240 - (n - 1) * 40 + i * 80, 300, .6, c, 'happy'));
    txt(ctx, 'Home sweet Cave', VW / 2, 500, 30, INK, 'center', 700);
  }
  txt(ctx, `${labelFor('main')}: ${S.roofT < 7.2 ? 'skip' : 'next'}`, VW - 20, 524, 14, t < 7.2 ? '#fffaf0' : '#6d5560', 'right', 700);
}

function score() {
  const s = S.stats;
  const timeBonus = Math.max(0, Math.round(900 - s.time));
  return { total: Math.max(0, s.treats * 10 + s.jobs * 100 + s.bonus * 75 + s.rescued * 150 - s.caught * 50 + timeBonus), timeBonus };
}
function drawWin() {
  ctx.fillStyle = '#fde4ec'; ctx.fillRect(0, 0, VW, VH); A.sparkles(ctx, VW, VH, 20);
  A.chibi(ctx, 150, 470, 1.35, 0, 'shout');
  ctx.font = '700 58px Fredoka, sans-serif'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeText('WHO DID THIS?!', 560, 76); txt(ctx, 'WHO DID THIS?!', 560, 76, 58, '#ffe59a', 'center', 700);
  const s = S.stats, all = s.done.filter(id => MESS[id]).map(id => MESS[id]);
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
  const b1 = `${labelFor('main')}: play again`, b2 = `${labelFor('second')}: title`;
  ctx.font = '700 16px Fredoka, sans-serif'; const w1 = ctx.measureText(b1).width + 36, w2 = ctx.measureText(b2).width + 36;
  rr(ctx, 560 - w1 - 8, 504, w1, 32, 16, '#ffb7c5', 4); txt(ctx, b1, 560 - 8 - w1 / 2, 520, 16, INK, 'center', 700);
  rr(ctx, 568, 504, w2, 32, 16, '#fffaf0', 4); txt(ctx, b2, 568 + w2 / 2, 520, 16, INK, 'center', 700);
  addHit(560 - w1 - 8, 504, w1, 32, () => press('main')); addHit(568, 504, w2, 32, () => press('second'));
}

function drawPause() {
  ctx.fillStyle = 'rgba(42,33,64,.55)'; ctx.fillRect(0, 0, VW, VH);
  rr(ctx, VW / 2 - 200, 70, 400, 400, 28, '#fffaf0', 5);
  txt(ctx, 'Paused', VW / 2, 112, 32, INK, 'center', 700);
  menu(PAUSE_ITEMS(), VW / 2, 145, 300);
  txt(ctx, `${labelFor('second')}, ${labelFor('start')} or ${labelFor('coin')}: keep playing`, VW / 2, 450, 14, '#6d5560', 'center', 700);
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
window.__sneaky = { get mode() { return mode; }, get S() { return S; }, press };
