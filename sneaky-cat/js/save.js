// save.js: remembers progress on this device. If the browser blocks storage, the game still plays, it just forgets.
const KEY = 'sneaky-cat-save-v1';
const fresh = () => ({ beaten: [], crew: ['leader', 'follower'], treats: 0, best: {}, at: {}, seen: {}, owned: [], worn: null, toy: null });   // owned, worn, toy: from the pet shop
export let save = read();
function read() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.beaten) && Array.isArray(d.crew)) return { ...fresh(), ...d };
  } catch (e) { /* storage blocked or damaged: start fresh */ }
  return fresh();
}
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* no storage here */ } }
export function eraseSave() { save = fresh(); persist(); }
export function hasProgress() { return save.beaten.length > 0 || Object.keys(save.at).length > 0 || save.treats > 0 || save.owned.length > 0; }
