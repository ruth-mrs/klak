import { native } from './state.js';
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'a', Escape: 'b', Backspace: 'b', x: 'x', y: 'y', c: 'y', q: 'l', e: 'r', z: 'l2', v: 'r2', Tab: 'select', o: 'start', f: 'r3' };
export function bindInput(press, stick) {
  window.__pad = b => press(b); window.__stick = (x, y) => stick?.(x, y);
  addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range') return; const b = KEYS[e.key] || KEYS[e.key.toLowerCase()]; if (b && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (!e.repeat || /left|right|up|down/.test(b)) press(b); } });
  if (native || !navigator.getGamepads) return; const M = ['a', 'b', 'x', 'y', 'l', 'r', 'l2', 'r2', 'select', 'start', , 'r3', 'up', 'down', 'left', 'right'], held = {};
  const poll = t => { if (document.hasFocus()) for (const p of navigator.getGamepads()) if (p) { const st = { ...Object.fromEntries(p.buttons.map((b, i) => [M[i], b.pressed]).filter(x => x[0])) }; if (p.axes[0] < -.5) st.left = 1; if (p.axes[0] > .5) st.right = 1; if (p.axes[1] < -.5) st.up = 1; if (p.axes[1] > .5) st.down = 1; for (const b in st) { if (!st[b]) { delete held[b]; continue; } if (!held[b]) { held[b] = t + 380; press(b); } else if (t > held[b] && /left|right|up|down/.test(b)) { held[b] = t + 95; press(b); } } if (Math.hypot(p.axes[2] || 0, p.axes[3] || 0) > .2) stick?.(p.axes[2], p.axes[3]); } requestAnimationFrame(poll); }; requestAnimationFrame(poll);
}
