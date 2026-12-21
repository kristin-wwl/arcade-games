// debounce.js
export const BOUNCE_MS = 40;
export function installDebounce(win = globalThis, ms = BOUNCE_MS) {
  if (typeof win.KeyboardEvent !== 'function' || !win.addEventListener) return false;
  const pending = new Map(), ours = new WeakSet();
  const typing = el => el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
  win.addEventListener('keydown', e => {
    if (ours.has(e) || typing(e.target) || !pending.has(e.code)) return;
    clearTimeout(pending.get(e.code).timer);
    pending.delete(e.code);
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  win.addEventListener('keyup', e => {
    if (ours.has(e) || typing(e.target)) return;
    e.stopImmediatePropagation();
    const target = e.target, old = pending.get(e.code);
    if (old) clearTimeout(old.timer);
    const timer = setTimeout(() => {
      pending.delete(e.code);
      const late = new win.KeyboardEvent('keyup', { code: e.code, key: e.key, bubbles: true, cancelable: true });
      ours.add(late);
      (target && target.isConnected !== false && target.dispatchEvent ? target : win).dispatchEvent(late);
    }, ms);
    pending.set(e.code, { timer });
  }, true);
  win.addEventListener('blur', () => {
    for (const [code, p] of pending) {
      clearTimeout(p.timer);
      const late = new win.KeyboardEvent('keyup', { code, bubbles: true });
      ours.add(late); win.dispatchEvent(late);
    }
    pending.clear();
  }, true);
  return true;
}
