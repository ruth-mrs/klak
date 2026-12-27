import { $t } from './idioma.js'; import { SYS, sysName, cajaDe } from './data.js';
import { gastaPapel, gastaDisco } from './desgaste.js';
import * as mk from './marks.js';
import { etiqueta, disco, caja, dorso } from './etiquetas.js';
import { lomo as pintaLomo } from './lomos.js';

export const LETTERING = ['Titan One', 'Bungee', 'Bowlby One', 'Black Ops One', 'Audiowide', 'Bangers', 'Cinzel Decorative', 'Press Start 2P', 'Monoton', 'Pixelify Sans'];
const LOAD = [...LETTERING.map(f => `${f === 'Cinzel Decorative' ? 900 : 400} 40px "${f}"`), 'italic 700 40px Cabin', '700 40px Cabin', '400 40px Arimo', '700 40px Arimo', '800 40px "M PLUS Rounded 1c"', '500 40px "M PLUS Rounded 1c"', '700 40px "Chakra Petch"', '500 40px "Chakra Petch"', '400 40px "Jersey 15"'];
export const fontsReady = () => Promise.all(LOAD.map(f => document.fonts.load(f, 'Áñ A').catch(() => 0)));

const TAU = Math.PI * 2;
function rng(str) { let a = 1779033703; for (const c of str) a = Math.imul(a ^ c.charCodeAt(0), 3432918353); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; }
export function mix(a, b, t) {
  const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');
export const lum = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return .2126 * r + .7152 * g + .0722 * b; };

const sat = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); };

function sky(g, w, h, ...stops) { const q = g.createLinearGradient(0, 0, 0, h); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, w, h); }
function glow(g, x, y, r, c, a = 1) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, alpha(c, a)); q.addColorStop(1, alpha(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
function disc(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ridge(g, w, h, y, amp, color, r, sharp = 1) {
  const n = 9 + Math.floor(r() * 5), pts = []; for (let i = 0; i <= n; i++) pts.push([i / n * w, y + (r() - .5) * amp * (i % 2 ? 1.5 : .6) * sharp]);
  g.fillStyle = color; g.beginPath(); g.moveTo(0, h); pts.forEach(p => g.lineTo(...p)); g.lineTo(w, h); g.fill(); return pts;
}
function stars(g, w, h, r, n, c) { for (let i = 0; i < n; i++) { g.globalAlpha = .3 + r() * .7; const s = (r() ** 3) * w * .006 + w * .0012; disc(g, r() * w, r() * h, s, c); } g.globalAlpha = 1; }
function burst(g, x, y, R, n, c) { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, a, a + TAU / n / 2); g.fill(); } }
function halftone(g, w, h, c, dir = 1) { g.fillStyle = c; const s = w / 34; for (let y = 0; y < h; y += s) for (let x = (Math.round(y / s) % 2) * s / 2; x < w; x += s) { const t = dir > 0 ? y / h : 1 - y / h, R = s * .5 * Math.max(0, t - .35) * 1.4; if (R > .3) { g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } } }

const SCENE = {
  cumbres(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, a, mix(a, b, .6), b); const m = Math.min(w, h), sx = w * (.3 + r() * .4), sy = h * .42;
    glow(g, sx, sy, m * .7, e, .7); disc(g, sx, sy, m * .2, e);
    [[.52, .3, mix(b, c, .35)], [.62, .28, mix(b, c, .7)], [.74, .22, c], [.87, .16, mix(c, d, .55)]].forEach(([y, k, col]) => {
      const p = ridge(g, w, h, h * y, h * k, col, r); g.fillStyle = alpha(e, .16);
      for (let i = 1; i < p.length - 1; i += 2) { g.beginPath(); g.moveTo(...p[i]); g.lineTo((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[i][0] - w * .01, p[i][1] + h * .1); g.fill(); }
    });
    g.fillStyle = d; for (let i = 0; i < 16; i++) { const x = r() * w, k = m * (.05 + r() * .09), y = h * (.96 + r() * .06); for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x, y - k * (1.7 - j * .35)); g.lineTo(x + k * (.28 + j * .1), y - k * (.9 - j * .4)); g.lineTo(x - k * (.28 + j * .1), y - k * (.9 - j * .4)); g.fill(); } }
  },
  ciudad(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, d, a, b); const m = Math.min(w, h); disc(g, w * .72, h * .3, m * .17, e); glow(g, w * .72, h * .3, m * .45, e, .4);
    [[.42, mix(a, b, .35), .1], [.56, mix(a, d, .4), .13], [.7, d, .17]].forEach(([y, col, bw], L) => {
      for (let x = -w * .05; x < w;) { const W = m * bw * (.7 + r() * .9), H = h * (1 - y) * (1 + r() * .75); g.fillStyle = col; g.fillRect(x, h - H, W, H); if (r() > .6) g.fillRect(x + W * .45, h - H - m * .07, W * .06, m * .07);
        if (L) { const u = m * .022; for (let yy = h - H + u; yy < h; yy += u * 1.9) for (let xx = x + u * .7; xx < x + W - u; xx += u * 1.7) if (r() > .62) { g.fillStyle = r() > .35 ? alpha(e, .9) : c; g.fillRect(xx, yy, u * .8, u); } } x += W * 1.03; }
    });
    g.fillStyle = c; g.fillRect(0, h * .93, w, h * .012);
  },
  espacio(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, d, a, mix(a, b, .5)); const m = Math.min(w, h); stars(g, w, h, r, 130, '#ffffff'); glow(g, w * .2, h * .8, m * .8, b, .55); glow(g, w * .85, h * .15, m * .5, c, .4);
    const x = w * .66, y = h * .42, R = m * .27; g.save(); g.translate(x, y); g.rotate(-.35);
    const ring = f => { g.save(); g.scale(1, .28); g.lineWidth = m * .035; g.strokeStyle = alpha(e, .85); g.beginPath(); g.arc(0, 0, R * 1.62, f ? 0 : Math.PI, f ? Math.PI : TAU); g.stroke(); g.lineWidth = m * .012; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, R * 1.88, f ? 0 : Math.PI, f ? Math.PI : TAU); g.stroke(); g.restore(); };
    ring(false); const q = g.createRadialGradient(-R * .4, -R * .45, R * .1, 0, 0, R * 1.05); q.addColorStop(0, e); q.addColorStop(.35, c); q.addColorStop(1, mix(c, d, .85)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); ring(true); g.restore();
    g.save(); g.translate(w * .27, h * .66); g.rotate(-.5); const s = m * .13; const t = g.createLinearGradient(-s * 4, 0, 0, 0); t.addColorStop(0, alpha(b, 0)); t.addColorStop(1, e); g.fillStyle = t; g.beginPath(); g.moveTo(-s * 4.5, 0); g.lineTo(-s * .4, -s * .16); g.lineTo(-s * .4, s * .16); g.fill();
    g.fillStyle = '#eef3ff'; g.beginPath(); g.moveTo(s * 1.4, 0); g.lineTo(-s * .2, -s * .3); g.lineTo(-s * .8, -s * .95); g.lineTo(-s * .6, 0); g.lineTo(-s * .8, s * .95); g.lineTo(-s * .2, s * .3); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(s * .75, 0); g.lineTo(-s * .1, -s * .14); g.lineTo(-s * .1, s * .14); g.fill(); g.restore();
  },
  castillo(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, a, b, c); const m = Math.min(w, h); disc(g, w * .5, h * .36, m * .29, alpha(e, .95)); glow(g, w * .5, h * .36, m * .62, e, .5);
    ridge(g, w, h, h * .72, h * .14, mix(b, d, .55), r); const X = w * .5, Y = h * .82, u = m * .06; g.fillStyle = d;
    const tower = (x, W, H, roof) => { g.fillRect(x - W / 2, Y - H, W, H + h * .2); if (roof) { g.beginPath(); g.moveTo(x - W * .72, Y - H); g.lineTo(x, Y - H - W * 1.9); g.lineTo(x + W * .72, Y - H); g.fill(); } else for (let i = 0; i < 4; i++) g.fillRect(x - W / 2 + i * W * .27, Y - H - u * .4, W * .17, u * .45); };
    tower(X, u * 2, u * 5.4, 1); tower(X - u * 2.6, u * 1.5, u * 3.6, 1); tower(X + u * 2.4, u * 1.6, u * 4.3, 1); tower(X - u * 4.6, u * 1.3, u * 2.3, 0); tower(X + u * 4.5, u * 1.3, u * 2.7, 1); g.fillRect(X - u * 5, Y - u * 1.5, u * 10, u * 3);
    g.fillStyle = e; [[0, 4.3], [0, 2.8], [-2.6, 2.6], [2.4, 3.2], [4.5, 1.8], [-1.2, .8], [1.2, .8]].forEach(([x, y]) => { g.beginPath(); g.arc(X + x * u, Y - y * u, u * .17, Math.PI, 0); g.lineTo(X + x * u + u * .17, Y - y * u + u * .42); g.lineTo(X + x * u - u * .17, Y - y * u + u * .42); g.fill(); });
    ridge(g, w, h, h * .88, h * .07, d, r); for (let i = 0; i < 7; i++) { const x = w * (.12 + r() * .76), y = h * (.1 + r() * .35), s = m * (.016 + r() * .02); g.strokeStyle = d; g.lineWidth = s * .5; g.beginPath(); g.moveTo(x - s * 2, y - s); g.quadraticCurveTo(x - s, y - s * 1.6, x, y); g.quadraticCurveTo(x + s, y - s * 1.6, x + s * 2, y - s); g.stroke(); }
  },
  arrecife(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, b, a, d); const m = Math.min(w, h); g.save(); g.globalAlpha = .22; for (let i = 0; i < 7; i++) { const x = w * (.05 + i * .15); g.fillStyle = e; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w * .06, 0); g.lineTo(x + w * (.02 - .3 * (r() - .3)), h); g.lineTo(x - w * .12, h); g.fill(); } g.restore();
    for (let i = 0; i < 26; i++) { g.strokeStyle = alpha(e, .55); g.lineWidth = m * .004; g.beginPath(); g.arc(r() * w, r() * h, m * (.005 + r() * .018), 0, TAU); g.stroke(); }
    const x = w * .52, y = h * .42, R = m * .2; g.fillStyle = c; for (let i = 0; i < 7; i++) { const t = (i - 3) / 3; g.beginPath(); g.moveTo(x + t * R * .8 - R * .16, y + R * .3); g.bezierCurveTo(x + t * R * 1.2, y + R * 1.3, x + t * R * 2.4, y + R * 1.1, x + t * R * 2 + R * .1, y + R * 2.1); g.bezierCurveTo(x + t * R * 2.7, y + R * 1.3, x + t * R * 1.5, y + R * 1.1, x + t * R * .8 + R * .2, y + R * .3); g.fill(); }
    const q = g.createRadialGradient(x - R * .3, y - R * .5, R * .1, x, y, R * 1.2); q.addColorStop(0, mix(c, '#ffffff', .45)); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.ellipse(x, y - R * .1, R * 1.02, R * 1.1, 0, 0, TAU); g.fill();
    [-1, 1].forEach(s => { disc(g, x + s * R * .38, y, R * .27, '#ffffff'); disc(g, x + s * R * .34, y + R * .04, R * .14, d); disc(g, x + s * R * .28, y - R * .04, R * .05, '#ffffff'); }); g.strokeStyle = d; g.lineWidth = R * .07; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + R * .28, R * .18, .2, Math.PI - .2); g.stroke();
    for (let i = 0; i < 9; i++) { const X = r() * w, H = h * (.1 + r() * .2), col = [c, mix(d, a, .4), e][i % 3]; g.strokeStyle = alpha(col, .9); g.lineWidth = m * .03; for (let j = -1; j < 2; j++) { g.beginPath(); g.moveTo(X, h * 1.02); g.quadraticCurveTo(X, h - H * .5, X + j * H * .4, h - H); g.stroke(); } }
  },
  dunas(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, mix(a, d, .15), a, b); const m = Math.min(w, h); disc(g, w * .68, h * .36, m * .19, e); glow(g, w * .68, h * .36, m * .6, e, .6);
    [[.32, .46, .23], [.52, .56, .15]].forEach(([x, y, s]) => { const X = w * x, Y = h * (y + .22), S = m * s * 1.5; g.fillStyle = mix(c, b, .25); g.beginPath(); g.moveTo(X - S, Y); g.lineTo(X, Y - S * 1.15); g.lineTo(X + S * .3, Y); g.fill(); g.fillStyle = mix(c, d, .4); g.beginPath(); g.moveTo(X, Y - S * 1.15); g.lineTo(X + S, Y); g.lineTo(X + S * .3, Y); g.fill(); });
    [[.64, mix(a, b, .4), c], [.75, a, mix(c, d, .3)], [.88, c, mix(c, d, .7)]].forEach(([y, l, s], i) => { const k = i % 2 ? 1 : -1, y0 = h * y; g.fillStyle = l; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0 + k * h * .05); g.bezierCurveTo(w * .3, y0 - h * .13, w * .6, y0 + h * .13, w, y0 - k * h * .05); g.lineTo(w, h); g.fill(); g.fillStyle = s; g.beginPath(); g.moveTo(w * .3, y0 - h * .024); g.bezierCurveTo(w * .5, y0 + h * .03, w * .7, y0 + h * .05, w, y0 - k * h * .05); g.lineTo(w, h); g.lineTo(w * .55, h); g.quadraticCurveTo(w * .25, y0 + h * .12, w * .3, y0 - h * .024); g.fill(); });
  },
  robot(g, w, h, [a, b, c, d, e]) {
    sky(g, w, h, a, b); const m = Math.min(w, h), x = w / 2, y = h * .5, u = m * .09; burst(g, x, y, Math.hypot(w, h), 26, alpha('#ffffff', .2)); halftone(g, w, h, alpha(d, .22));
    const box = (X, Y, W, H, col, rad = .3) => { g.fillStyle = col; g.beginPath(); g.roundRect(x + X * u, y + Y * u, W * u, H * u, rad * u); g.fill(); };
    box(-4.6, 2.1, 9.2, 6, d, 1); box(-4.3, 2.4, 8.6, 6, mix(c, '#ffffff', .12), .9); box(-6, 1.6, 2.6, 3.4, c, .9); box(3.4, 1.6, 2.6, 3.4, mix(c, d, .35), .9); box(-1.3, 1.2, 2.6, 1.6, d); box(-1.1, 3.4, 2.2, 1.5, e, .5);
    box(-3.1, -3.7, 6.2, 5.4, d, 1.2); box(-2.8, -3.4, 5.6, 4.8, mix(c, '#ffffff', .28), 1); box(.3, -3.4, 2.5, 4.8, mix(c, '#ffffff', .08), 1); box(-2.4, -2.2, 4.8, 1.7, d, .5); g.save(); g.shadowColor = e; g.shadowBlur = u * 1.4; box(-2.05, -1.8, 1.6, .9, e, .4); box(.45, -1.8, 1.6, .9, e, .4); g.restore();
    box(-1.2, .3, 2.4, .25, d, .1); box(-1.2, .75, 2.4, .25, d, .1); g.fillStyle = a; g.beginPath(); g.moveTo(x, y - 2.6 * u); g.lineTo(x - 2.6 * u, y - 5.6 * u); g.lineTo(x - .5 * u, y - 3.9 * u); g.lineTo(x + .5 * u, y - 3.9 * u); g.lineTo(x + 2.6 * u, y - 5.6 * u); g.fill(); box(-3.8, -2.2, .9, 2, mix(c, d, .4)); box(2.9, -2.2, .9, 2, mix(c, d, .6));
  },
  carrera(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h * .6, c, a, b); const m = Math.min(w, h), H = h * .52, x = w / 2; disc(g, x, H, m * .3, e); g.fillStyle = a; for (let i = 0; i < 6; i++) g.fillRect(x - m * .31, H - m * .03 - i * m * .045, m * .62, m * (.019 - i * .0025)); ridge(g, w, H + 1, H * .86, h * .13, mix(c, d, .4), r);
    g.fillStyle = c; g.fillRect(0, H, w, h - H); for (let i = 0; i < 9; i++) { const t = (i / 9) ** 2, T = ((i + .5) / 9) ** 2; g.fillStyle = mix(c, a, .35); g.fillRect(0, H + t * (h - H), w, (T - t) * (h - H)); }
    const road = (k, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w * .012 * k, H); g.lineTo(x + w * .012 * k, H); g.lineTo(x + w * .46 * k, h); g.lineTo(x - w * .46 * k, h); g.fill(); }; road(1.12, e); road(1, d); g.fillStyle = e; for (let i = 0; i < 7; i++) { const t = (i / 7) ** 2, T = ((i + .55) / 7) ** 2, y = H + t * (h - H), Y = H + T * (h - H); g.beginPath(); g.moveTo(x - w * .012 * t, y); g.lineTo(x + w * .012 * t, y); g.lineTo(x + w * .012 * T, Y); g.lineTo(x - w * .012 * T, Y); g.fill(); }
    const s = m * .2, y = h * .82; const B = (X, Y, W, HH, col, R = .06) => { g.fillStyle = col; g.beginPath(); g.roundRect(x + X * s, y + Y * s, W * s, HH * s, R * s); g.fill(); }; B(-1.05, .28, .42, .42, '#08080c', .1); B(.63, .28, .42, .42, '#08080c', .1); B(-1.1, -.12, 2.2, .56, a, .16); g.fillStyle = mix(a, '#ffffff', .25); g.beginPath(); g.moveTo(x - .82 * s, y - .1 * s); g.lineTo(x - .55 * s, y - .62 * s); g.lineTo(x + .55 * s, y - .62 * s); g.lineTo(x + .82 * s, y - .1 * s); g.fill(); g.fillStyle = d; g.beginPath(); g.moveTo(x - .66 * s, y - .12 * s); g.lineTo(x - .47 * s, y - .52 * s); g.lineTo(x + .47 * s, y - .52 * s); g.lineTo(x + .66 * s, y - .12 * s); g.fill(); B(-1.18, -.36, 2.36, .13, mix(a, d, .35)); B(-.96, .04, .46, .16, e); B(.5, .04, .46, .16, e); glow(g, x - .73 * s, y + .12 * s, s * .5, e, .7); glow(g, x + .73 * s, y + .12 * s, s * .5, e, .7);
  },
  bosque(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, mix(a, b, .5), b, a); const m = Math.min(w, h); glow(g, w * .5, h * .4, m * .75, e, .95);
    [[mix(b, a, .5), .03, 13], [mix(a, c, .5), .055, 9], [d, .1, 6]].forEach(([col, k, n], L) => { for (let i = 0; i < n; i++) { const x = (i + r() * .8) / n * w, W = m * k * (.7 + r() * .6); if (L === 2 && Math.abs(x - w / 2) < w * .16) continue; g.fillStyle = col; g.beginPath(); g.moveTo(x - W * .5, 0); g.quadraticCurveTo(x - W * .2, h * .6, x - W * 1.1, h); g.lineTo(x + W * 1.1, h); g.quadraticCurveTo(x + W * .2, h * .6, x + W * .5, 0); g.fill(); g.lineWidth = W * .3; g.strokeStyle = col; g.beginPath(); g.moveTo(x, h * (.15 + r() * .3)); g.quadraticCurveTo(x + W * 2 * (r() - .5) * 2, h * .15, x + W * 4 * (r() - .5) * 2, h * .02); g.stroke(); } });
    ridge(g, w, h, h * .9, h * .07, d, r); g.save(); g.globalAlpha = .16; g.fillStyle = e; for (let i = 0; i < 5; i++) { const x = w * (.25 + i * .12); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w * .05, 0); g.lineTo(x - w * .05, h); g.lineTo(x - w * .2, h); g.fill(); } g.restore();
    const X = w * .5, Y = h * .9, s = m * .1; g.fillStyle = d; g.beginPath(); g.moveTo(X - s * .55, Y); g.quadraticCurveTo(X - s * .5, Y - s * 1.6, X, Y - s * 1.7); g.quadraticCurveTo(X + s * .5, Y - s * 1.6, X + s * .55, Y); g.fill(); disc(g, X, Y - s * 1.75, s * .36, d); g.fillRect(X + s * .62, Y - s * 2.3, s * .09, s * 2.3); disc(g, X + s * .66, Y - s * 2.4, s * .17, e); glow(g, X + s * .66, Y - s * 2.4, s * 1.2, e, .8);
    for (let i = 0; i < 22; i++) { const x = r() * w, y = h * (.35 + r() * .6); glow(g, x, y, m * .025, e, .9); }
  },
  tormenta(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, d, a, b); const m = Math.min(w, h), x = w * .64, y = h * .3, u = m * .05; g.save(); g.globalAlpha = .55; g.fillStyle = e; g.beginPath(); g.moveTo(x, y); g.lineTo(0, h * .02); g.lineTo(0, h * .36); g.fill(); g.globalAlpha = .3; g.beginPath(); g.moveTo(x, y); g.lineTo(w, h * .1); g.lineTo(w, h * .34); g.fill(); g.restore();
    glow(g, x, y, m * .4, e, .9); g.fillStyle = '#f7f3ea'; g.beginPath(); g.moveTo(x - u * .8, y + u); g.lineTo(x + u * .8, y + u); g.lineTo(x + u * 1.5, h * .78); g.lineTo(x - u * 1.5, h * .78); g.fill(); g.fillStyle = mix(b, '#e02020', .55); for (let i = 0; i < 3; i++) { const Y = y + u * (2 + i * 2.6), k = .8 + (Y - y) / (h * .5) * .7; g.fillRect(x - u * k, Y, u * 2 * k, u * 1.2); } g.fillStyle = d; g.fillRect(x - u * 1.15, y + u * .7, u * 2.3, u * .4); g.fillRect(x - u * .6, y - u * .7, u * 1.2, u * 1.5); g.beginPath(); g.arc(x, y - u * .6, u * .8, Math.PI, 0); g.fill(); disc(g, x, y, u * .45, e);
    g.fillStyle = d; g.beginPath(); g.moveTo(x - u * 5, h * .84); g.quadraticCurveTo(x - u * 2, h * .7, x, h * .73); g.quadraticCurveTo(x + u * 3, h * .7, x + u * 6, h * .86); g.fill();
    [[.74, mix(a, b, .35)], [.82, mix(a, c, .5)], [.91, c]].forEach(([k, col], L) => { const n = 5 + L, W = w / n; for (let i = -1; i <= n; i++) { const X = (i + (L % 2) * .5) * W, Y = h * k; g.fillStyle = col; g.beginPath(); g.moveTo(X, h); g.lineTo(X, Y + h * .05); g.bezierCurveTo(X + W * .3, Y + h * .05, X + W * .5, Y - h * .02, X + W * .62, Y - h * .055); g.bezierCurveTo(X + W * .95, Y - h * .05, X + W * .95, Y + h * .03, X + W * .75, Y + h * .02); g.bezierCurveTo(X + W * .8, Y + h * .05, X + W, Y + h * .05, X + W * 1.02, Y + h * .05); g.lineTo(X + W * 1.02, h); g.fill(); g.strokeStyle = alpha('#ffffff', .75); g.lineWidth = m * .008; g.beginPath(); g.moveTo(X + W * .1, Y + h * .045); g.bezierCurveTo(X + W * .35, Y + h * .045, X + W * .5, Y - h * .02, X + W * .62, Y - h * .055); g.bezierCurveTo(X + W * .95, Y - h * .05, X + W * .95, Y + h * .03, X + W * .75, Y + h * .02); g.stroke(); } });
    g.strokeStyle = alpha('#ffffff', .25); g.lineWidth = m * .003; for (let i = 0; i < 50; i++) { const X = r() * w, Y = r() * h; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - m * .02, Y + m * .06); g.stroke(); }
  },
  bloques(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, d, mix(d, c, .5)); const s = Math.min(w, h) / 6.4, cols = [a, b, c, e, mix(a, b, .5), mix(c, e, .4)]; const cube = (x, y, col) => { const k = s * .5, q = s * .29; const f = (p, cc) => { g.fillStyle = cc; g.beginPath(); p.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](x + v[0], y + v[1])); g.closePath(); g.fill(); g.strokeStyle = alpha(d, .35); g.lineWidth = s * .02; g.stroke(); }; f([[0, -q], [k, 0], [0, q], [-k, 0]], mix(col, '#ffffff', .35)); f([[-k, 0], [0, q], [0, q + k * 1.15], [-k, k * 1.15]], col); f([[k, 0], [0, q], [0, q + k * 1.15], [k, k * 1.15]], mix(col, d, .4)); };
    for (let y = -1; y < h / (s * .29) + 2; y++) for (let x = -1; x < w / s + 1; x++) { const X = (x + (y % 2 ? .5 : 0)) * s, Y = y * s * .29 * 3; if (Y > h + s) continue; cube(X, Y + (r() > .7 ? -s * .57 : 0), cols[Math.floor(r() * cols.length)]); }
  },
  bicho(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h, b, a); const m = Math.min(w, h), x = w / 2, y = h * .58, R = m * .3; burst(g, x, y, Math.hypot(w, h), 20, alpha('#ffffff', .28)); halftone(g, w, h, alpha(c, .4)); g.fillStyle = alpha(d, .25); g.beginPath(); g.ellipse(x, y + R * 1.02, R * 1.05, R * .16, 0, 0, TAU); g.fill();
    g.lineWidth = R * .08; g.strokeStyle = d; g.lineJoin = 'round'; [-1, 1].forEach(s => { g.fillStyle = c; g.beginPath(); g.ellipse(x + s * R * .62, y - R * .86, R * .24, R * .42, s * .45, 0, TAU); g.fill(); g.stroke(); });
    const q = g.createRadialGradient(x - R * .35, y - R * .5, R * .1, x, y, R * 1.2); q.addColorStop(0, mix(c, '#ffffff', .6)); q.addColorStop(.6, c); q.addColorStop(1, mix(c, d, .35)); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, R, R * .95, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = mix(e, c, .15); g.beginPath(); g.ellipse(x, y + R * .42, R * .56, R * .42, 0, 0, TAU); g.fill();
    [-1, 1].forEach(s => { disc(g, x + s * R * .38, y - R * .12, R * .2, d); disc(g, x + s * R * .33, y - R * .2, R * .075, '#ffffff'); g.fillStyle = alpha('#ff5577', .55); g.beginPath(); g.ellipse(x + s * R * .66, y + R * .14, R * .13, R * .08, 0, 0, TAU); g.fill(); }); g.lineWidth = R * .06; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + R * .06, R * .16, .25, Math.PI - .25); g.stroke();
    for (let i = 0; i < 9; i++) { const X = r() * w, Y = r() * h * .5, s = m * (.015 + r() * .025); g.fillStyle = e; g.beginPath(); for (let j = 0; j < 8; j++) { const A = j / 8 * TAU, k = j % 2 ? s * .4 : s; g.lineTo(X + Math.cos(A) * k, Y + Math.sin(A) * k); } g.fill(); }
  },
  filo(g, w, h, [a, b, c, d], r) {
    g.fillStyle = a; g.fillRect(0, 0, w, h); const m = Math.min(w, h), x = w * .54, y = h * .46; disc(g, x, y, m * .33, b); g.fillStyle = alpha(c, .08); for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, m * .004, m * (.05 + r() * .15));
    const s = m * .16, Y = h * .8; g.fillStyle = c; g.beginPath(); g.moveTo(x - s * .9, h); g.quadraticCurveTo(x - s * 1.1, Y - s, x - s * .35, Y - s * 1.7); g.lineTo(x + s * .4, Y - s * 1.7); g.quadraticCurveTo(x + s * 1.15, Y - s * .8, x + s * 1.1, h); g.fill(); g.fillStyle = d; g.beginPath(); g.moveTo(x - s * 1.25, Y - s * 1.85); g.quadraticCurveTo(x, Y - s * 3.1, x + s * 1.25, Y - s * 1.85); g.quadraticCurveTo(x, Y - s * 1.45, x - s * 1.25, Y - s * 1.85); g.fill(); g.fillStyle = b; g.beginPath(); g.moveTo(x + s * .3, Y - s * 1.6); g.quadraticCurveTo(x + s * 1.6, Y - s * 1.9, x + s * 2.6, Y - s * 1.1); g.quadraticCurveTo(x + s * 1.5, Y - s * 1.3, x + s * .4, Y - s * 1.2); g.fill();
    g.strokeStyle = d; g.lineCap = 'round'; g.lineWidth = m * .012; g.beginPath(); g.moveTo(x - s * 2.7, Y + s * .3); g.quadraticCurveTo(x, Y - s * .7, x + s * 2.4, Y - s * 2.4); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = m * .004; g.beginPath(); g.moveTo(x + s * .4, Y - s * .95); g.quadraticCurveTo(x + s * 1.4, Y - s * 1.55, x + s * 2.4, Y - s * 2.4); g.stroke();
    g.fillStyle = alpha(d, .9); for (let i = 0; i < 16; i++) disc(g, r() * w, h * (.05 + r() * .9), m * r() ** 4 * .03, i % 3 ? d : b);
  },
  estadio(g, w, h, [a, b, c, d, e], r) {
    sky(g, w, h * .5, d, c, a); const m = Math.min(w, h); [-1, 1].forEach(s => { const x = w * (.5 + s * .36); glow(g, x, h * .14, m * .4, '#ffffff', .8); for (let i = 0; i < 6; i++) disc(g, x + (i % 3 - 1) * m * .045, h * .12 + (i > 2 ? m * .045 : 0), m * .017, '#ffffff'); }); g.fillStyle = d; g.fillRect(0, h * .32, w, h * .2); for (let i = 0; i < 260; i++) disc(g, r() * w, h * (.33 + r() * .15), m * .007, [b, e, a, mix(c, e, .5)][i % 4]);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : mix(a, c, .4); g.beginPath(); const q = (k, y) => w / 2 + (k - 4) * w * (y ? .42 : .14); g.moveTo(q(i, 0), h * .5); g.lineTo(q(i + 1, 0), h * .5); g.lineTo(q(i + 1, 1), h); g.lineTo(q(i, 1), h); g.fill(); } g.strokeStyle = e; g.lineWidth = m * .012; g.beginPath(); g.ellipse(w / 2, h * .74, w * .26, h * .09, 0, 0, TAU); g.moveTo(0, h * .74); g.lineTo(w, h * .74); g.stroke();
    const x = w * .5, y = h * .5, R = m * .19; g.save(); g.globalAlpha = .5; const t = g.createLinearGradient(x - R * 5, y + R * 2, x, y); t.addColorStop(0, alpha(b, 0)); t.addColorStop(1, b); g.fillStyle = t; g.beginPath(); g.moveTo(x - R * 5, y + R * 3.4); g.lineTo(x - R * .5, y - R * .86); g.lineTo(x + R * .5, y + R * .86); g.fill(); g.restore(); const q = g.createRadialGradient(x - R * .4, y - R * .4, R * .1, x, y, R * 1.1); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#b9c2cf'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
    g.save(); g.clip(); g.fillStyle = d; for (let i = 0; i < 6; i++) { const A = i / 5 * TAU - .3, X = i < 5 ? x + Math.cos(A) * R * .92 : x, Y = i < 5 ? y + Math.sin(A) * R * .92 : y; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(X + Math.cos(j / 5 * TAU + A) * R * .34, Y + Math.sin(j / 5 * TAU + A) * R * .34); g.fill(); } g.restore();
  },
};

function paintScene(g, w, h, game) { const r = rng(game.id); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); (SCENE[game.scene] || SCENE.cumbres)(g, w, h, game.pal, r); g.restore(); }

export function lettering(g, text, x, y, w, h, game, align = 'center') {
  const f = game.font, wgt = f === 'Cinzel Decorative' ? 900 : 400, words = text.split(' ').reduce((l, t) => { if (l.length && (t.length < 4 && !/\d/.test(t))) l[l.length - 1] += ' ' + t; else l.push(t); return l; }, []);
  let best = { s: 0 }; for (let n = 1; n <= Math.min(3, words.length); n++) { const lines = []; let k = 0; const per = Math.ceil(text.length / n); let cur = ''; for (const t of words) { if (cur && (cur + ' ' + t).length > per * 1.15 && k < n - 1) { lines.push(cur); cur = t; k++; } else cur = cur ? cur + ' ' + t : t; } lines.push(cur); g.font = `${wgt} 100px "${f}"`; const W = Math.max(...lines.map(l => g.measureText(l).width)) + 16; const s = Math.min(w / W, h / (lines.length * 104)) * 100; if (s > best.s) best = { s, lines }; }
  const { s, lines } = best, [p0, p1, p2, d, e] = game.pal, pop = [p0, p1, p2].sort((a, b) => sat(b) - sat(a))[0]; g.save(); g.font = `${wgt} ${s}px "${f}"`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; const X = align === 'center' ? x + w / 2 : x + s * .12, y0 = y + h / 2 - (lines.length - 1) * s * .52;
  lines.forEach((l, i) => { const Y = y0 + i * s * 1.04; g.lineWidth = s * .3; g.strokeStyle = d; g.strokeText(l, X, Y + s * .08); g.strokeText(l, X, Y); if (f !== 'Monoton') { g.lineWidth = s * .17; g.strokeStyle = pop; g.strokeText(l, X, Y); g.lineWidth = s * .06; g.strokeStyle = d; g.strokeText(l, X, Y); } const q = g.createLinearGradient(0, Y - s * .45, 0, Y + s * .45); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, e); q.addColorStop(1, mix(e, pop, .28)); g.fillStyle = q; g.fillText(l, X, Y); }); g.restore();
}

export function cover(g, img, x, y, w, h) { const k = Math.max(w / img.width, h / img.height), W = img.width * k, H = img.height * k; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(img, x + (w - W) / 2, y + (h - H) / 2, W, H); g.restore(); }

export function drawArt(g, x, y, w, h, game, img, title = true) {
  if (img) return cover(g, img, x, y, w, h);
  g.save(); g.translate(x, y); paintScene(g, w, h, game); if (title) { const wide = w > h * 1.25; const th = h * (wide ? .36 : .3); const q = g.createLinearGradient(0, 0, 0, th * 1.5); q.addColorStop(0, alpha(game.pal[3], .55)); q.addColorStop(1, alpha(game.pal[3], 0)); g.fillStyle = q; g.fillRect(0, 0, w, th * 1.5); lettering(g, game.title, w * .06, h * .04, w * .88, th, game); } g.restore();
}

const UI = '"M PLUS Rounded 1c",sans-serif';
function chip(g, t, x, y, s, fg, bg, align = 'left') { g.save(); g.font = `800 ${s}px ${UI}`; const W = g.measureText(t).width + s * 1.1; const X = align === 'right' ? x - W : align === 'center' ? x - W / 2 : x; g.fillStyle = bg; g.beginPath(); g.roundRect(X, y, W, s * 1.55, s * .78); g.fill(); g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(t, X + s * .55, y + s * .82); g.restore(); return W; }

const regionOf = g => { const n = `${g.box || ''} ${g.file || ''}`; return /\(USA\)|\(USA, Canada/.test(n) ? 'us' : /\(Japan\)/.test(n) ? 'jp' : 'eu'; };
const CROP = {
  nes: { eu: [0, 0, 1, 1, .3] }, snes: { eu: [.004, .01, .996, .74, .4], us: [0, 0, .765, .815, .3], jp: [0, 0, 1, 1, .3] }, n64: { eu: [.15, .18, .865, .865, .45], us: [0, 0, .86, 1, .45], jp: [0, 0, 1, 1, .4] },
  gb: { eu: [.205, 0, 1, 1, .08] }, gbc: { eu: [.215, 0, 1, 1, .08] }, gba: { eu: [.205, .035, 1, 1, .04] }, nds: { eu: [.17, 0, 1, 1, .5] }, '3ds': { eu: [0, 0, .885, 1, .5] },
  md: { eu: [.01, .1, .99, .9, .4], us: [.02, .1, .98, .97, .4], jp: [0, 0, 1, 1, .3] }, psx: { eu: [.165, 0, 1, .82, .3], us: [.12, 0, 1, 1, .4], jp: [0, 0, 1, 1, .4] }, gc: { eu: [0, .09, 1, .88, .3] }, psp: { eu: [0, .075, 1, .96, .3] }, switch: { eu: [0, .13, 1, 1, 0] }, switch2: { eu: [.015, .14, .985, 1, 0] }, otro: { eu: [0, .16, 1, .95, .1] },
  dc: { eu: [0, .165, 1, .925, .3], us: [.12, 0, 1, 1, .3], jp: [0, 0, 1, 1, .4] }, saturn: { eu: [.225, 0, 1, .945, .3], us: [.2, .02, 1, .96, .3], jp: [.165, 0, 1, .94, .4] }, ps2: { eu: [0, .13, 1, .87, .3] }, ps3: { eu: [0, .1, 1, .95, .3] }, ps4: { eu: [0, .125, 1, .95, .3] }, psvita: { eu: [0, .12, 1, .95, .3] }, wiiu: { eu: [0, .125, 1, .93, .3] }, wii: { eu: [0, .165, 1, .9, .3] },
  sms: { eu: [.03, .34, .97, .97, .5] }, gg: { eu: [0, .02, 1, .82, .3], us: [.13, .02, 1, .84, .3] }, mcd: { eu: [.08, .04, 1, .9, .3], us: [.15, .02, 1, .9, .3] }, pce: { eu: [0, 0, 1, 1, .3] }, neogeo: { eu: [.02, .02, .98, .74, .2] }, ngpc: { eu: [0, .02, 1, .88, .3] }, ws: { eu: [0, .13, 1, .95, .3] }, a2600: { eu: [.06, .3, .94, .88, .4] }, lynx: { eu: [0, .16, 1, .95, .3] }, vb: { eu: [0, .03, 1, .7, .3] }, vsmile: { eu: [.02, .02, .93, .7, .3] }, xbox: { eu: [0, .12, 1, .95, .3] }, x360: { eu: [0, .12, 1, .95, .3] },
};
const sample = (img, x, y, w, h) => { const c = mkCanvas(2, 2), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, x * img.width, y * img.height, Math.max(1, w * img.width), Math.max(1, h * img.height), 0, 0, 2, 2); const d = g.getImageData(0, 0, 2, 2).data; return '#' + [0, 1, 2].map(i => Math.round((d[i] + d[i + 4] + d[i + 8] + d[i + 12]) / 4).toString(16).padStart(2, '0')).join(''); };
export function artIn(g, x, y, w, h, game, art, fy, title = true) {
  if (!art) { const k = 520 / Math.max(w, h), c = mkCanvas(w * k, h * k); drawArt(c.getContext('2d'), 0, 0, c.width, c.height, game, null, title); g.drawImage(c, x, y, w, h); return; }
  const C = CROP[game.sys]; let [x0, y0, x1, y1, f] = C[regionOf(game)] || C.eu; if (art.clean) x0 = y0 = 0, x1 = y1 = 1; x0 = game.x0 ?? x0; const fx = game.fx ?? .5, W = (x1 - x0) * art.width, H = (y1 - y0) * art.height, a = w / h; let sw = W, sh = W / a; if (sh > H) { sh = H; sw = H * a; } const F = fy ?? game.fy ?? f; g.drawImage(art, x0 * art.width + (W - sw) * fx, y0 * art.height + (H - sh) * F, sw, sh, x, y, w, h);
}
const cropOf = (game, art) => { const C = CROP[game.sys], [x0, y0, x1, y1] = art.clean ? [0, 0, 1, 1] : C[regionOf(game)] || C.eu, X = game.x0 ?? x0; return [X * art.width, y0 * art.height, (x1 - X) * art.width, (y1 - y0) * art.height]; };
const FOUND = new Map();
export function findLogo(game, art, logo) {
  const id = game.id + art.width + 'x' + art.height; if (FOUND.has(id)) return FOUND.get(id);
  const [sx, sy, sw, sh] = cropOf(game, art), N = 64, M = Math.round(N * sh / sw), px = (img, w, h, ...src) => { const c = mkCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, ...src, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const A = px(art, N, M, sx, sy, sw, sh); let best = { s: 0 };
  for (let w = 26; w <= 64; w += 3) {
    const h = Math.round(w * logo.height / logo.width); if (h < 5 || h > M) continue; const L = px(logo, w, h, 0, 0, logo.width, logo.height), P = []; for (let i = 0; i < w * h; i++) if (L[i * 4 + 3] > 200) P.push(i); if (P.length < w * h * .2 || P.length < 60) continue;
    const V = new Float32Array(P.length * 3); let m = 0, n = 0; P.forEach((i, j) => { for (let k = 0; k < 3; k++) m += V[j * 3 + k] = L[i * 4 + k]; }); m /= V.length; for (let j = 0; j < V.length; j++) n += (V[j] -= m) ** 2; if (n < 1) continue; const O = P.map(i => ((i / w | 0) * N + i % w) * 4);
    const at = (x, y) => { if (x < 0 || y < 0 || x > N - w || y > M - h) return; const o = (y * N + x) * 4; let c = 0, s = 0, q = 0; for (let j = 0; j < O.length; j++) for (let k = 0; k < 3; k++) { const v = A[o + O[j] + k]; s += v; q += v * v; c += v * V[j * 3 + k]; } const r = c / Math.sqrt(n * Math.max(1, q - s * s / V.length)); if (r > best.s) best = { s: r, x, y, w, h, top: y / M, bottom: (y + h) / M }; };
    const was = best.s; for (let y = 0; y <= M - h; y += 2) for (let x = 0; x <= N - w; x += 2) at(x, y); if (best.s > was) { const { x, y } = best; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) at(x + i, y + j); }
  }
  const r = best.s > .66 ? best : null; FOUND.set(id, r); return r;
}
function plain(img, sx, sy, sw, sh) { const c = mkCanvas(24, 4), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, sx, sy, sw, sh * .05, 0, 0, 24, 2); g.drawImage(img, sx, sy + sh * .95, sw, sh * .05, 0, 2, 24, 2); const d = g.getImageData(0, 0, 24, 4).data; let m = 0; for (const r of [0, 2]) { const v = []; for (let i = 0; i < 48; i++) { const o = (r * 24 + i) * 4; v.push(d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11); } const a = v.reduce((p, q) => p + q, 0) / 48; m = Math.max(m, Math.sqrt(v.reduce((p, q) => p + (q - a) ** 2, 0) / 48)); } return m < 34; }
function artWide(g, x, y, w, h, game, art, fy) {
  if (!art) return artIn(g, x, y, w, h, game, art, fy); const C = CROP[game.sys], [x0, y0, x1, y1, f] = C[regionOf(game)] || C.eu, sx = x0 * art.width, sy = y0 * art.height, sw = (x1 - x0) * art.width, sh = (y1 - y0) * art.height, H = w * sh / sw; if (H >= h * .97 || !(game.fit === 'w' || (game.fit !== 'c' && plain(art, sx, sy, sw, sh)))) return artIn(g, x, y, w, h, game, art, fy);
  const k = 12, b = mkCanvas(w * k / 3, h * k / 3), q = b.getContext('2d'); q.filter = 'blur(9px)'; const z = Math.max(b.width / sw, b.height / sh) * 1.12; q.drawImage(art, sx, sy, sw, sh, (b.width - sw * z) / 2, (b.height - sh * z) / 2, sw * z, sh * z); g.drawImage(b, x, y, w, h);
  const m = mkCanvas(w * k, H * k), p = m.getContext('2d'), e = Math.min(.16, (h - H) / H * .7); p.imageSmoothingQuality = 'high'; p.drawImage(art, sx, sy, sw, sh, 0, 0, m.width, m.height); p.globalCompositeOperation = 'destination-in'; const l = p.createLinearGradient(0, 0, 0, m.height); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(e, '#000'); l.addColorStop(1 - e, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); p.fillStyle = l; p.fillRect(0, 0, m.width, m.height); g.drawImage(m, x, y + (h - H) * (fy ?? game.fy ?? f), w, H);
}
function arcText(g, t, cx, cy, r, s, color, max = 2.4, bottom = true) { g.save(); g.translate(cx, cy); g.font = `700 ${s * 10}px Arimo,Arial`; const W = [...t].map(c => g.measureText(c).width / 10 + s * .06), A = W.reduce((a, b) => a + b, 0) / r, k = Math.min(1, max / A), R = r; let a = -A * k / 2; [...t].forEach((c, i) => { const d = W[i] / R * k; a += d / 2; g.save(); g.rotate(bottom ? -a : a); g.translate(0, bottom ? R : -R); g.scale(.1 * k, .1 * k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * 2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,8,12,.7)'; g.strokeText(c, 0, 0); g.fillStyle = color; g.fillText(c, 0, 0); g.restore(); a += d / 2; }); g.restore(); }
const fitImg = (g, img, cx, cy, w, h) => { const k = Math.min(w / img.width, h / img.height); g.drawImage(img, cx - img.width * k / 2, cy - img.height * k / 2, img.width * k, img.height * k); };
const grid = (g, x, y, w, h, s) => { g.save(); g.fillStyle = '#0c0c0f'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(214,220,230,.34)'; g.lineWidth = .16; g.beginPath(); for (let i = x + s / 2; i < x + w; i += s) { g.moveTo(i, y); g.lineTo(i, y + h); } for (let j = y + s / 2; j < y + h; j += s) { g.moveTo(x, j); g.lineTo(x + w, j); } g.stroke(); g.restore(); };
const fade = (g, x, y, w, h, c, right) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(right ? 1 : 0, c); q.addColorStop(right ? 0 : 1, alpha(c, 0)); g.fillStyle = q; g.fillRect(x, y, w, h); };
const pixel = (g, k, x, y) => { const t = g.getTransform(), n = Math.round(k * 2), d = g.getImageData(Math.max(0, t.e + x * k - n / 2), Math.max(0, t.f + y * k - n / 2), n, n).data; let r = 0, v = 0, b = 0, c = 0; for (let i = 0; i < d.length; i += 64) { r += d[i]; v += d[i + 1]; b += d[i + 2]; c++; } return '#' + [r, v, b].map(q => Math.round(q / c).toString(16).padStart(2, '0')).join(''); };
const inkOn = c => lum(c) > .45 ? '#111114' : '#ffffff';

export function drawLabel(game, m, { img, art, logo, wear: amt = 0, fy, px = 1000 } = {}) {
  const { w, h, wrap } = m, k = px / Math.max(w, h + wrap), c = mkCanvas(w * k, (h + wrap) * k), g = c.getContext('2d', { willReadFrequently: !img && !!(m.disc || /^gb/.test(m.key)) }), code = game.code || '', T = game.title.toUpperCase(); g.imageSmoothingQuality = 'high'; g.scale(k, k);
  if (wrap) { g.beginPath(); g.roundRect(0, 0, w, h + wrap, m.r); g.clip(); } g.translate(0, wrap);
  const fyLogo = (W, H) => { if (fy != null || game.fy != null || !art || !logo) return fy; const at = findLogo(game, art, logo), [, , cw, ch] = cropOf(game, art), v = H / W * cw / ch; if (!at || v >= .98) return fy; return Math.min(1, Math.max(0, ((at.top + at.bottom) / 2 - v * (at.top < .4 ? .42 : .6)) / (1 - v))); };
  const art_ = (x, y, W, H, t) => artIn(g, x, y, W, H, game, art, t === 'logo' ? fyLogo(W, H) : fy, t === 'logo' ? undefined : t);
  const strip = (bg, fg) => { g.fillStyle = bg; g.fillRect(0, -wrap - 1, w, wrap + 1.05); mk.texto(g, T, w / 2, -wrap / 2, wrap * .36, fg, { max: w * .9, align: 'center' }); };
  if (img && m.disc) { const q = g.createConicGradient ? g.createConicGradient(.6, w / 2, h / 2) : g.createLinearGradient(0, 0, w, h); [0, .13, .25, .38, .5, .63, .75, .88, 1].forEach((p, i) => q.addColorStop(p, i % 2 ? '#eef1f5' : '#b4bac4')); g.fillStyle = q; g.fillRect(0, 0, w, h); cover(g, img, 0, 0, w, h); }
  else if (img) { const r = img.width / img.height, far = a => Math.abs(Math.log(r / a)), all = wrap && far(w / (h + wrap)) < far(w / h), H = all ? h + wrap : h, z = .012;
    if (far(w / H) < .06) g.drawImage(img, img.width * z, img.height * z, img.width * (1 - 2 * z), img.height * (1 - 2 * z), 0, h - H, w, H); else cover(g, img, 0, h - H, w, H); if (wrap && !all) { const q = sample(img, .1, 0, .8, .03); strip(q, inkOn(q)); } }
  else if (m.disc || m.key === 'psp') disco(g, game, m, art, logo); else etiqueta(g, game, m, { art, art_, strip });
  g.setTransform(1, 0, 0, 1, 0, 0); if (m.disc || m.key === 'psp') gastaDisco(c, amt, game.id); else c.uso = gastaPapel(c, amt, game.id, { r: (m.r || 0) * k, fino: px < 900 }); return c;
}
function brillo(img, ...src) { const c = mkCanvas(24, 24), q = c.getContext('2d', { willReadFrequently: true }); src.length ? q.drawImage(img, ...src, 0, 0, 24, 24) : q.drawImage(img, 0, 0, 24, 24); const d = q.getImageData(0, 0, 24, 24).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; s += (d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722) / 255 * a; n += a; } return n ? s / n : 1; }
export function discTitle(g, game, logo, cx, cy, w, h) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 16; if (logo) { const t = g.getTransform(), k = t.a; if (brillo(logo) < .16 && brillo(g.canvas, (cx - w / 2) * k + t.e, (cy - h / 2) * k + t.f, w * k, h * k) < .4) { g.filter = 'brightness(0) invert(1)'; g.shadowColor = 'transparent'; } fitImg(g, logo, cx, cy, w, h); } else { const [t, ...r] = game.title.split(/\s*[:–]\s*/), sub = r.join(': '), o = { align: 'center', font: 'Cabin,sans-serif' }; mk.texto(g, t.toUpperCase(), cx, cy - (sub ? h * .16 : 0), h * .62, '#fff', { ...o, max: w }); if (sub) mk.texto(g, sub.toUpperCase(), cx, cy + h * .34, h * .27, '#fff', { ...o, max: w * 1.1 }); } g.restore();
}
export function tint(art, game) {
  if (!art) return game.pal[0]; const n = 28, c = mkCanvas(n, n), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(art, 0, 0, n, n); const d = q.getImageData(0, 0, n, n).data, H = Array.from({ length: 18 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < d.length; i += 4) { const [r, v, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, v, b), m = Math.min(r, v, b), D = M - m; if (D < 24) continue; const h = (M === r ? (v - b) / D + 6 : M === v ? (b - r) / D + 2 : (r - v) / D + 4) % 6, w = D * D / 255, k = H[Math.floor(h * 3) % 18]; k[0] += r * w; k[1] += v * w; k[2] += b * w; k[3] += w; }
  const k = H.sort((a, b) => b[3] - a[3])[0]; return k[3] < 40 ? '#5b606c' : '#' + k.slice(0, 3).map(x => Math.round(x / k[3]).toString(16).padStart(2, '0')).join('');
}
export function wash(g, x, y, w, h, game, art) {
  const c = mkCanvas(16, 16), q = c.getContext('2d'); if (art) { const [sx, sy, sw, sh] = cropOf(game, art); q.drawImage(art, sx + sw * .06, sy + sh * .2, sw * .88, sh * .7, 0, 0, 16, 16); } else { const r = q.createLinearGradient(0, 0, 0, 16); r.addColorStop(0, game.pal[2]); r.addColorStop(1, game.pal[0]); q.fillStyle = r; q.fillRect(0, 0, 16, 16); }
  const b = mkCanvas(96, 96), p = b.getContext('2d'); p.imageSmoothingQuality = 'high'; p.filter = 'blur(7px) saturate(1.25)'; p.drawImage(c, -14, -14, 124, 124); g.imageSmoothingQuality = 'high'; g.drawImage(b, x, y, w, h);
}
export function drawBack(b, color, game) {
  const k = 640 / b.w, c = mkCanvas(b.w * k, b.h * k), g = c.getContext('2d'), claro = lum(color) > .45, F = { n64: '#4a4d57', 'snes-us': mix(color, '#ffffff', .22), nes: mix(color, '#000000', .06), vsmile: mix(color, '#ffffff', .1) }[b.kind]; g.scale(k, k); if (F) { g.fillStyle = F; g.fillRect(0, 0, b.w, b.h); }
  if (!/^switch/.test(game.sys)) dorso(g, b.w, b.h, b.kind, color, game, b.kind !== 'n64' && claro); return c;
}
export function drawUmd(part) { const cap = part === 'cap', c = cap ? mkCanvas(256, 256) : mkCanvas(840, 98), g = c.getContext('2d'); if (cap) { g.fillStyle = '#f3f4f5'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#c3c8cf'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.stroke(); } else { mk.pad(g, 780, 44, 34, '#7f848c'); } return c; }

export function drawPcb() { const c = mkCanvas(512, 512), g = c.getContext('2d'), r = rng('placa'); g.fillStyle = '#1b6a40'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#2f8d5a'; g.lineWidth = 5; for (let i = 0; i < 46; i++) { const x = 20 + i * 10.6, m = 330 - r() * 220; g.beginPath(); g.moveTo(x, 440); g.lineTo(x, m); const d = (r() - .5) * 120; g.lineTo(x + d, m - Math.abs(d)); g.lineTo(x + d, Math.max(18, m - Math.abs(d) - r() * 160)); g.stroke(); } for (let i = 0; i < 90; i++) { const x = r() * 500, y = r() * 400; disc(g, x, y, 5, '#c9a24a'); disc(g, x, y, 2, '#0e3b24'); } g.strokeStyle = 'rgba(240,246,240,.7)'; g.lineWidth = 2; [[60, 180, 190, 150], [330, 110, 120, 90]].forEach(q => g.strokeRect(...q)); return c; }

export function fullArt(g, img, x, y, w, h) {
  const a = img.width / img.height; if (a / (w / h) < 1.24) return cover(g, img, x, y, w, h); const H = w / a, Y = y + (h - H) * .42, f = h * .05; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.filter = `blur(${w * .045}px) saturate(1.15)`; g.drawImage(img, x - w * .08, y - h * .02, w * 1.16, h * .62); g.drawImage(img, x - w * .08, y + h * .46, w * 1.16, h * .62); g.filter = 'none';
  const c = mkCanvas(w, H), q = c.getContext('2d'); q.drawImage(img, 0, 0, c.width, c.height); const m = q.createLinearGradient(0, 0, 0, H); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(f / H, '#000'); m.addColorStop(1 - f / H, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, x, Y, w, H); g.restore();
}
const BORDES = new WeakMap();
function sinFondo(img) {
  if (BORDES.has(img)) return BORDES.get(img); const n = 200, k = n / Math.max(img.width, img.height), a = Math.round(img.width * k), b = Math.round(img.height * k), c = mkCanvas(a, b), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, a, b); const d = g.getImageData(0, 0, a, b).data, P = (x, y) => { const o = (y * a + x) * 4; return d[o + 3] < 100 ? null : [d[o], d[o + 1], d[o + 2]]; }, E = [[1, 1], [a - 2, 1], [1, b - 2], [a - 2, b - 2]].map(p => P(...p)), oscuro = p => p && Math.max(...p) < 96, claro = p => p && Math.min(...p) > 222; let R = [0, 0, img.width, img.height];
  const fondo = [oscuro, claro, p => !p].find(f => E.every(f)); if (fondo) { const fila = y => { let s = 0; for (let x = 0; x < a; x++) if (!fondo(P(x, y))) s++; return s > a * .2; }, col = x => { let s = 0; for (let y = 0; y < b; y++) if (!fondo(P(x, y))) s++; return s > b * .3; }; let x0 = 0, x1 = a - 1, y0 = 0, y1 = b - 1; while (x0 < a * .2 && !col(x0)) x0++; while (x1 > a * .8 && !col(x1)) x1--; while (y0 < b * .2 && !fila(y0)) y0++; while (y1 > b * .8 && !fila(y1)) y1--; if (x1 - x0 > a * .7 && y1 - y0 > b * .7) R = [x0 / k, y0 / k, (x1 - x0 + 1) / k, (y1 - y0 + 1) / k]; }
  BORDES.set(img, R); return R;
}
export function drawBox(game, size, { art, img, logo, canto, dorso, wear: amt = 0, px = 900, lomo = px } = {}) {
  const S = cajaDe(game.sys, img || art), [w, h, d] = size, k = px / Math.max(w, h), W = w * k, H = h * k, D = d * k, front = mkCanvas(W, H), g = front.getContext('2d'), u = Math.min(W, H) / 100, real = img || art; g.imageSmoothingQuality = 'high';
  const tira = game.sys === 'ps3' && real ? H * .092 : 0, plastico = (q, a, b) => { const f = q.createLinearGradient(0, 0, 0, b); f.addColorStop(0, mix(S.plastic, '#ffffff', .45)); f.addColorStop(.75, S.plastic); f.addColorStop(1, mix(S.plastic, '#4a5560', .35)); q.fillStyle = f; q.fillRect(0, 0, a, b); };
  const limpia = game.sys === 'otro' || real?.clean; if (!real || limpia) { caja(g, W, H, game, S, real); if (game.players) chip(g, game.players + ' JUG.', W - u * 4, H - u * 11, u * 4.6, '#fff', 'rgba(10,10,14,.75)', 'right');
  } else if (real) { if (S.box === 'jewel' && Math.abs(real.width / real.height - 1) > .14) cover(g, real, 0, 0, W, H); else if (S.box === 'ondas') g.drawImage(real, ...sinFondo(real), 0, 0, W, H); else { g.drawImage(real, 0, tira, W, H - tira); if (tira) { plastico(g, W, tira); } } }
  const gasta = (q, id) => { q.uso = gastaPapel(q, amt, id + game.id, { tipo: S.box === 'carton' ? 'carton' : 'funda', base: S.box === 'carton' ? .42 : .3, fino: px < 900 }); return q; }; gasta(front, 'b');
  const bg = real && !limpia ? sample(real, .0, .02, .06, .3) : mix(game.pal[3], game.pal[0], .25), run = (q, len, th) => pintaLomo(q, len, th, game, { foto: canto, logo, arte: real, bg });
  const e = lomo / px, spine = mkCanvas(D * e, H * e), s = spine.getContext('2d'); s.save(); s.translate(D * e, tira * e); s.rotate(Math.PI / 2); run(s, (H - tira) * e, D * e); s.restore(); if (tira) plastico(s, D * e, tira * e); gasta(spine, 's');
  const lid = mkCanvas(W, D); run(lid.getContext('2d'), W, D); if (S.box === 'carton') gasta(lid, 't');
  if (px < 900) return { front, spine, lid, back: lomo > px ? drawDorso(game, size, { arte: real, logo, px: 260 }) : null };
  return { front, spine, back: drawDorso(game, size, { img: dorso, arte: real, logo, wear: amt, px: Math.min(px, 760) }), lid, tira: tira / H };
}

export function drawDorso(game, size, { img, arte, logo, wear: amt = 0, px = 760 } = {}) {
  const S = cajaDe(game.sys, arte), [w, h] = size, k = px / Math.max(w, h), W = w * k, H = h * k, c = mkCanvas(W, H), g = c.getContext('2d'), v = Math.min(W, H) / 100; g.imageSmoothingQuality = 'high';
  if (img) {
    const y = game.sys === 'ps3' ? H * .092 : 0, r = img.width / img.height, R = W / (H - y), sw = S.box === 'jewel' && r > R * 1.07 ? img.height * R : img.width; if (y) { g.fillStyle = S.plastic; g.fillRect(0, 0, W, y + 1); } g.drawImage(img, (img.width - sw) / 2, 0, sw, img.height, 0, y, W, H - y);
  } else {
    if (arte) { g.filter = `blur(${v * 3}px)`; g.drawImage(arte, -v * 6, -v * 6, W + v * 12, H + v * 12); g.filter = 'none'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 0, W, H); if (logo) fitImg(g, logo, W / 2, H * .24, W * .74, H * .3); else mk.texto(g, game.title, W / 2, H * .24, v * 10, '#fff', { max: W * .84, align: 'center' }); }
    else { g.fillStyle = mix(game.pal[3], game.pal[2], .35); g.fillRect(0, 0, W, H); lettering(g, game.title, W * .08, H * .05, W * .84, H * .2, game); for (let i = 0; i < 3; i++) { const x = W * (.07 + i * .3), a = W * .26, b = a * .72; g.fillStyle = '#fff'; g.fillRect(x - v, H * .34 - v, a + v * 2, b + v * 2); g.save(); g.translate(x, H * .34); paintScene(g, a, b, { ...game, id: game.id + i }); g.restore(); } }
    [[sysName(game), 5.4, 800], [[game.genre, game.year].filter(Boolean).join(' · '), 4.6, 400], [game.players ? (game.players === '1' || game.players === 1 ? '1 jugador' : game.players + ' jugadores') : '', 4.6, 400]].filter(x => x[0]).forEach(([t, z, weight], i) => mk.texto(g, t, W * .07, H * .8 + i * v * 7.4, v * z, '#fff', { weight, max: W * .6 }));
    g.fillStyle = '#fff'; g.fillRect(W * .74, H * .8, W * .19, H * .12); g.fillStyle = '#111'; const r = rng(game.id); for (let x = W * .755; x < W * .915;) { const t = 1 + r() * 4; g.fillRect(x, H * .81, t, H * .1); x += t + 1 + r() * 4; }
  }
  c.uso = gastaPapel(c, amt, 'k' + game.id, { tipo: S.box === 'carton' ? 'carton' : 'funda', base: S.box === 'carton' ? .42 : .3, fino: false }); return c;
}

export const STICKERS = { ninguna: 'Ninguna', estrella: 'Estrella', corazon: 'Corazón', rayo: 'Rayo', nombre: 'Mi nombre' };
export function drawSticker(kind, name, a, b) {
  const c = mkCanvas(256, kind === 'nombre' ? 96 : 256), g = c.getContext('2d'); g.lineJoin = 'round'; if (kind === 'nombre') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(4, 4, 248, 88, 14); g.fill(); g.fillStyle = a; g.beginPath(); g.roundRect(4, 4, 248, 26, [14, 14, 0, 0]); g.fill(); g.font = `800 44px ${UI}`; g.fillStyle = '#22252e'; g.textAlign = 'center'; g.fillText((name || 'YO').slice(0, 10), 128, 76, 230); return c; }
  g.translate(128, 128); g.beginPath(); if (kind === 'estrella') for (let i = 0; i < 10; i++) { const A = i / 10 * TAU - Math.PI / 2, R = i % 2 ? 46 : 100; g.lineTo(Math.cos(A) * R, Math.sin(A) * R); } else if (kind === 'corazon') { g.moveTo(0, 88); g.bezierCurveTo(-130, 0, -90, -100, 0, -42); g.bezierCurveTo(90, -100, 130, 0, 0, 88); } else [[20, -104], [-62, 18], [-8, 18], [-22, 104], [62, -24], [8, -24]].forEach(p => g.lineTo(...p)); g.closePath(); g.lineWidth = 34; g.strokeStyle = '#fff'; g.stroke(); const q = g.createLinearGradient(-90, -90, 90, 90); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(); return c;
}
