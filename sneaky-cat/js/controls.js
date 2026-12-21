// controls.js
// THE ONE PLACE for button mapping. If a button gets rewired, change only this table.
// code (KeyboardEvent.code)  ->  physical position on the stick  ->  game action
// Rows read left to right as the player sees them. The top row is the one nearer the two white buttons.
export const CONTROLS = [
  // ---- arcade stick (GP2040-CE shows up as a keyboard). The arrows and Player/COIN also work on a normal keyboard.
  { code: 'ArrowUp',    pos: 'stickUp',      label: 'Stick up',      key: 'Up arrow',    action: 'up' },         // climb stairs / vent / ladder; menu up
  { code: 'ArrowDown',  pos: 'stickDown',    label: 'Stick down',    key: 'Down arrow',  action: 'down' },       // tiptoe & hide; menu down
  { code: 'ArrowLeft',  pos: 'stickLeft',    label: 'Stick left',    key: 'Left arrow',  action: 'left' },
  { code: 'ArrowRight', pos: 'stickRight',   label: 'Stick right',   key: 'Right arrow', action: 'right' },
  { code: 'Space',      pos: 'bottomRed',    label: 'Bottom red',    action: 'main' },       // jump; "choose" in menus
  { code: 'KeyZ',       pos: 'bottomBlue',   label: 'Bottom blue',   action: 'second' },     // swat / mischief / free a cat; "back" in menus
  { code: 'Digit2',     pos: 'bottomTeal',   label: 'Bottom teal',   action: 'meow' },       // meow (makes a little noise!)
  { code: 'Digit1',     pos: 'bottomYellow', label: 'Bottom yellow', action: 'zoom' },       // hold to zoom (run fast, but noisy)
  { code: 'KeyX',       pos: 'topRed',       label: 'Top red',       action: 'music' },      // music on / off
  { code: 'KeyC',       pos: 'topBlue',      label: 'Top blue',      action: null },
  { code: 'KeyB',       pos: 'topTeal',      label: 'Top teal',      action: null },
  { code: 'KeyV',       pos: 'topYellow',    label: 'Top yellow',    action: 'fullscreen' }, // full screen on / off
  { code: 'Enter',      pos: 'player',       label: 'Player',        key: 'Enter',       action: 'start' },      // start, pause
  { code: 'Escape',     pos: 'coin',         label: 'COIN',          key: 'Esc',         action: 'coin' },       // back, pause
  // ---- normal keyboard only: A S D F sit where the bottom row of buttons would be
  { code: 'KeyA',       pos: 'keyboard',     label: 'A',             action: 'main' },       // same as Bottom red
  { code: 'KeyS',       pos: 'keyboard',     label: 'S',             action: 'second' },     // same as Bottom blue
  { code: 'KeyD',       pos: 'keyboard',     label: 'D',             action: 'meow' },       // same as Bottom teal
  { code: 'KeyF',       pos: 'keyboard',     label: 'F',             action: 'zoom' },       // same as Bottom yellow
  { code: 'KeyM',       pos: 'keyboard',     label: 'M',             action: 'music' },      // same as Top red
];

// Which names to show: 'both' until the player presses a button only one device has.
// A stick button press shows stick names ("Bottom red"); an A S D F press shows keyboard names.
let device = 'both';
export function currentDevice() { return device; }

const BY_CODE = new Map(CONTROLS.map(c => [c.code, c]));
const heldActions = new Map(); // action -> set of codes currently held

// Button name to show on screen for an action, e.g. labelFor('main') -> 'Bottom red' (stick) or 'A' (keyboard).
export function labelFor(action) {
  const stick = CONTROLS.find(c => c.action === action && c.pos !== 'keyboard');
  const kb = CONTROLS.find(c => c.action === action && c.pos === 'keyboard');
  const stickName = stick ? stick.label : '';
  const keyName = kb ? kb.label : stick && stick.key ? stick.key : '';
  if (device === 'stick') return stickName || keyName;
  if (device === 'keys') return keyName || stickName;
  return stickName && keyName ? `${stickName} / ${keyName}` : stickName || keyName;
}
export function colorFor(action) {
  const pos = (CONTROLS.find(c => c.action === action && c.pos !== 'keyboard') || {}).pos || '';
  if (/Red/.test(pos)) return '#ff5a5f';
  if (/Blue/.test(pos)) return '#5b8def';
  if (/Teal/.test(pos)) return '#3fcfb4';
  if (/Yellow/.test(pos)) return '#ffd23f';
  if (pos === 'player' || pos === 'coin') return '#ffffff';
  return '#e33';
}

export function held(action) {
  const s = heldActions.get(action);
  return !!(s && s.size);
}

export function clearHeld() { heldActions.clear(); }

// Call once, AFTER installDebounce(window).
export function initInput({ onPress, onFocusLost }) {
  window.addEventListener('keydown', e => {
    const c = BY_CODE.get(e.code);
    if (!c) return;
    e.preventDefault();
    if (!c.action) return;
    if (!e.repeat) {
      if (c.pos === 'keyboard') device = 'keys';
      else if (/^(bottom|top)/.test(c.pos) && c.code !== 'Space') device = 'stick'; // Space is on both, so it doesn't decide
    }
    if (!heldActions.has(c.action)) heldActions.set(c.action, new Set());
    heldActions.get(c.action).add(c.code);
    if (e.repeat) return;           // held keys never count as new presses (menus move one step per push)
    onPress(c.action);
  });
  window.addEventListener('keyup', e => {  // keyup only ends a hold; it is never a press
    const c = BY_CODE.get(e.code);
    if (!c || !c.action) return;
    e.preventDefault();
    heldActions.get(c.action)?.delete(c.code);
  });
  const lost = () => { clearHeld(); onFocusLost(); };
  window.addEventListener('blur', lost);
  document.addEventListener('visibilitychange', () => { if (document.hidden) lost(); });
}

// Full screen. COIN (Escape) is locked so it does not kick the player out.
export async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      try { await navigator.keyboard?.lock?.(['Escape']); } catch (e) { /* not supported */ }
      return true;
    }
    try { navigator.keyboard?.unlock?.(); } catch (e) {}
    await document.exitFullscreen();
    return true;
  } catch (e) {
    return false;
  }
}
