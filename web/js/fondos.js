import { mix as mezcla } from './art.js'; import { bucle, animo } from './ritmo.js'; import { aero } from './aero.js';
const TAU = Math.PI * 2, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const COL = new Map(), una = (k, f) => { let v = COL.get(k); if (v === undefined) { if (COL.size > 3000) COL.clear(); COL.set(k, v = f()); } return v; };
const mix = (a, b, k) => una(a + b + k, () => mezcla(a, b, k)), A = (c, a) => una(c + a, () => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; });
const rng = s => () => { s = (s * 16807) % 2147483647; return (s & 0xfffff) / 0xfffff; }, W = '#ffffff', K = '#000000';
const LUZ = new Map(), luz = c => { let k = LUZ.get(c); if (!k) { if (LUZ.size > 40) LUZ.clear(); k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), f = q.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, A(c, 1)); f.addColorStop(1, A(c, 0)); q.fillStyle = f; q.fillRect(0, 0, 128, 128); LUZ.set(c, k); } return k; };
const blob = (g, x, y, r, c, a) => { const q = g.globalAlpha; g.globalAlpha = q * Math.min(1, a); g.drawImage(luz(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = q; };
const fill = (g, w, h, ...s) => { const f = g.createLinearGradient(0, 0, 0, h); s.forEach(([p, c]) => f.addColorStop(p, c)); g.fillStyle = f; g.fillRect(0, 0, w, h); };

const ORB = (() => { const r = rng(77); return Array.from({ length: 13 }, () => [r(), r(), .06 + r() * r() * .16, r() * TAU, .4 + r() * .8, r()]); })();
const TORRES = (() => { const r = rng(2000), o = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const d = Math.hypot(i, j); if (d < 1.1 || d > 5.3 || r() < .3) continue; o.push({ x: i + (r() - .5) * .3, z: j + (r() - .5) * .3, h: .5 + r() * 2.7, d }); } return o; })();
const STARS = (() => { const r = rng(1994); return Array.from({ length: 150 }, () => [r(), r(), r(), r() * TAU]); })();
const WATER = {};

export const SCENES = { aero,
  figuras: { w: 480, fps: 24, draw(g, w, h, t, c) {
    const f = g.createRadialGradient(w * .5, h * .46, 0, w * .5, h * .46, Math.max(w, h) * .74); f.addColorStop(0, mix(c.base, W, .16)); f.addColorStop(.42, c.base); f.addColorStop(1, mix(c.base, K, .8)); g.fillStyle = f; g.fillRect(0, 0, w, h);
    for (const [x, y, s, p, v, k] of ORB) { const r = s * h, X = (x + Math.sin(t * .09 * v + p) * .09) * w, Y = (y + Math.cos(t * .11 * v + p * 2) * .1) * h, hue = mix(c.base, k > .5 ? c.accent2 : '#4a6cff', .52), q = g.createRadialGradient(X - r * .34, Y - r * .38, r * .04, X, Y, r); q.addColorStop(0, A(mix(hue, W, .72), .95)); q.addColorStop(.3, A(mix(hue, W, .16), .8)); q.addColorStop(.75, A(mix(hue, K, .36), .78)); q.addColorStop(.97, A(mix(hue, K, .66), .7)); q.addColorStop(1, A(hue, 0)); g.fillStyle = q; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); }
  } },
  niebla: { w: 640, fps: 30, draw(g, w, h, t, c, top) {
    g.fillStyle = c.base; g.fillRect(0, 0, w, h); const u = Math.max(w, h), cx = w * .5, cy = h * .47; g.globalCompositeOperation = 'lighter';
    [[.2, .3, .55, c.accent], [.78, .28, .5, c.accent2], [.56, .8, .62, c.accent], [.1, .86, .4, c.accent2]].forEach(([x, y, r, k], i) => blob(g, (x + Math.sin(t * .06 + i * 2) * .07) * w, (y + Math.cos(t * .05 + i) * .08) * h, r * u * .8, mix(k, '#1b2f9a', .55), top ? .3 : .17)); g.globalCompositeOperation = 'source-over';
    if (top) { const a = t * .035, ca = Math.cos(a), sa = Math.sin(a), E = 4.1, F = h * .52, P = (x, z, y) => { const X = x * ca - z * sa, Z = x * sa + z * ca, k = F / (E - y); return [cx + X * k, cy + Z * k]; }, L = TORRES.map(o => ({ ...o, X: o.x * ca - o.z * sa, Z: o.x * sa + o.z * ca })).sort((p, q) => q.d - p.d), r = .31;
      for (const o of L) { const Q = [[-r, -r], [r, -r], [r, r], [-r, r]], B = Q.map(([x, z]) => P(o.x + x, o.z + z, 0)), T = Q.map(([x, z]) => P(o.x + x, o.z + z, o.h)), fade = Math.max(.12, 1 - o.d / 6.2), k = o.h / 3.2;
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, mx = (T[i][0] + T[j][0]) / 2, my = (T[i][1] + T[j][1]) / 2, tx = (T[0][0] + T[2][0]) / 2, ty = (T[0][1] + T[2][1]) / 2; if ((mx - tx) * (cx - tx) + (my - ty) * (cy - ty) <= 0) continue; const f = g.createLinearGradient((B[i][0] + B[j][0]) / 2, (B[i][1] + B[j][1]) / 2, mx, my), s = i % 2 ? .1 : 0; f.addColorStop(0, A(mix(c.base, c.accent, .12), .15)); f.addColorStop(1, A(mix(mix(c.base, c.accent, .52 + s), W, .06 + s), (.35 + .5 * k) * fade)); g.fillStyle = f; g.beginPath(); [B[i], B[j], T[j], T[i]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); }
        g.fillStyle = A(mix(c.accent, W, .2 + .3 * k), (.3 + .42 * k) * fade); g.beginPath(); T.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.strokeStyle = A(mix(c.accent, W, .7), .5 * fade * (.4 + k)); g.lineWidth = 1; g.stroke(); }
      blob(g, cx, cy, h * .42, mix(c.accent, W, .3), .26); }
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const p = t * (.16 + i * .017) + i * 1.7, x = cx + Math.cos(p) * w * (.24 + .19 * Math.sin(t * .05 + i)), y = cy + Math.sin(p * 1.31) * h * .4; blob(g, x, y, h * .055, i % 3 ? c.accent : c.accent2, top ? .7 : .3); blob(g, x, y, h * .014, W, top ? 1 : .5); } g.globalCompositeOperation = 'source-over';
  } },
  ondas: { w: 620, fps: 30, draw(g, w, h, t, c) {
    fill(g, w, h, [0, mix(c.base, K, .5)], [.42, c.base], [1, mix(c.base, W, .34)]); blob(g, w * .78, h * .94, h * .9, mix(c.base, W, .6), .4);
    const Y = (x, k, i) => h * (.56 + i * .035) + Math.sin(x * 2.3 + t * .34 * k + i * 1.9) * h * .075 + Math.sin(x * 4.1 - t * .22 * k + i) * h * .032 + (x - .5) * h * (i ? .16 : -.1);
    for (let i = 0; i < 2; i++) { const f = g.createLinearGradient(0, h * .42, 0, h); f.addColorStop(0, A(W, i ? .2 : .26)); f.addColorStop(.5, A(W, .06)); f.addColorStop(1, A(W, 0)); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= 1.001; x += .02) g.lineTo(x * w, Y(x, i ? -1 : 1, i)); g.lineTo(w, h); g.closePath(); g.fillStyle = f; g.fill(); for (let n = 0; n < 9; n++) { g.beginPath(); for (let x = 0; x <= 1.001; x += .02) g.lineTo(x * w, Y(x, i ? -1 : 1, i) + n * n * h * .0016 * (1 + Math.sin(x * 3 + t * .3 + i * 2))); g.strokeStyle = A(W, .3 * (1 - n / 9)); g.lineWidth = n ? .8 : 1.5; g.stroke(); } }
  } },
  espiral: { w: 72, fps: 20, soft: true, draw(g, w, h, t, c) {
    w |= 0; h |= 0; const k = w + 'x' + h, im = WATER[k] ||= g.createImageData(w, h), d = im.data, a = rgb(c.base), b = rgb(mix(c.base, c.accent2, .5)), s = 7 / w; let i = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * s, Y = y * s, q = Math.sin(X * 1.7 + t * .23 + Math.sin(Y * 1.3 - t * .17) * 1.5) + Math.sin(Y * 2.3 - t * .19 + Math.sin(X * 1.1 + t * .13) * 1.7) + Math.sin((X + Y) * 1.2 + t * .11), v = Math.min(1, Math.max(0, .42 + q * .16 + (y / h - .5) * .3)), l = Math.max(0, .1 - Math.abs(q - .3) * .35) * 8; for (let n = 0; n < 3; n++) d[i++] = a[n] + (b[n] - a[n]) * v + (255 - a[n]) * l; d[i++] = 255; } g.putImageData(im, 0, 0);
  } },
  estrellas: { w: 720, fps: 15, draw(g, w, h, t, c) {
    g.fillStyle = mix(c.base, K, .45); g.fillRect(0, 0, w, h); [[.27, .3, .34, '#2f4bff', .5], [.24, .34, .14, '#9db8ff', .5], [.8, .2, .42, c.base, .9], [.7, .74, .5, '#1b2f9a', .5], [.1, .9, .4, '#3a1b7a', .4]].forEach(([x, y, r, k, a], i) => { g.save(); g.translate(x * w, y * h); g.rotate(-.7 + i); g.scale(1, .42); blob(g, 0, 0, r * w, k, a * (.85 + Math.sin(t * .2 + i) * .15)); g.restore(); });
    for (const [x, y, s, p] of STARS) { const X = ((x + t * .0011 * (.3 + s)) % 1) * w, r = .5 + s * s * 1.5; g.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * .5 * s + p)); g.fillStyle = s > .9 ? '#ffd9a8' : s > .75 ? '#a8c4ff' : W; g.beginPath(); g.arc(X, y * h, r, 0, TAU); g.fill(); } g.globalAlpha = 1;
  } },
};
const colors = e => { const s = getComputedStyle(e), v = k => { const x = s.getPropertyValue('--' + k).trim(); return /^#[0-9a-f]{6}$/i.test(x) ? x : '#223366'; }; return { base: v('base'), accent: v('accent'), accent2: v('accent2') }; };
const canvasIn = (e, S, w, h) => { let c = e.querySelector(':scope>canvas'); if (!c) { c = document.createElement('canvas'); e.append(c); } const W1 = Math.min(S.w, w), k = W1 / w; c.width = Math.max(8, W1); c.height = Math.max(8, Math.round(h * k)); return c; };
let turno = 0, stop = false; export const pauseScene = v => { stop = v; };
export function scene(e, name, colorsOf, move, top) {
  const mio = ++turno, S = SCENES[name]; if (!S) { e.querySelector(':scope>canvas')?.remove(); return; } const c = canvasIn(e, S, innerWidth, innerHeight), g = c.getContext('2d', { alpha: false }), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let T = performance.now();
  const one = t => S.draw(g, c.width, c.height, t / 1000 + 40, colorsOf, top); one(T); if (!move || still) return; bucle((n, dt) => { if (mio !== turno) return false; if (stop) return; T += dt * 1000 * animo(n); one(T); }, { tope: S.fps, calma: S.fps * .66, solo: () => stop });
}
export function still(e, top) { const S = SCENES[e.dataset.wall]; if (!S || e.querySelector('canvas')) return; const c = canvasIn(e, { w: Math.min(S.w, 200) }, 200, 200 * e.offsetHeight / Math.max(1, e.offsetWidth)); S.draw(c.getContext('2d'), c.width, c.height, 40, colors(e), top); }

export function orbs(c, move) {
  const g = c.getContext('2d'), n = 300; c.width = c.height = n; const col = colors(c), draw = t => { g.clearRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; const tilt = .62 + Math.sin(t * .23) * .34, rot = Math.sin(t * .17) * .8, R = n * .32, at = a => { const x = Math.cos(a) * R, y = Math.sin(a) * R * tilt; return [n / 2 + x * Math.cos(rot) - y * Math.sin(rot), n / 2 + x * Math.sin(rot) + y * Math.cos(rot), Math.sin(a)]; };
    for (let i = 0; i < 7; i++) { const a = t * 1.15 + i * TAU / 7 * (.86 + .14 * Math.sin(t * .31)); for (let k = 15; k >= 0; k--) { const [x, y, z] = at(a - k * .045), q = (1 - k / 16) ** 1.7, r = n * (.022 + .011 * z) * (.5 + q * .6); blob(g, x, y, r * 2.9, col.accent, .19 * q); if (!k) { blob(g, x, y, r * 2.2, mix(col.accent, W, .5), .85); blob(g, x, y, r * 1.1, W, 1); } } } g.globalCompositeOperation = 'source-over'; };
  let T = performance.now() / 1000; draw(T); if (!move) return; bucle((n, dt) => { if (!c.isConnected) return false; if (stop) return; T += dt * animo(n); draw(T); }, { tope: 30, solo: () => stop });
}
