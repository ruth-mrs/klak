const TAU = Math.PI * 2, W = '#ffffff', K = '#000000', rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = (c, a) => `rgba(${rgb(c)},${a})`, mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const azar = s => () => { s = (s * 16807) % 2147483647; return (s & 0xfffff) / 0xfffff; }, lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const serie = (n, semilla, f) => { const r = azar(semilla); return Array.from({ length: n }, (_, i) => f(r, i)); };
const NUBES = serie(5, 2006, (r, i) => ({ x: i / 5 + r() * .1, y: .04 + r() * .26, s: .42 + r() * .5, v: .0014 + r() * .0018, d: i % 2 }));
const BURBUJAS = serie(16, 74, r => ({ x: r(), y: r(), s: .014 + r() ** 3 * .085, v: .012 + r() * .02, p: r() * TAU }));
const BRILLOS = serie(22, 303, r => ({ x: r(), y: r(), s: .02 + r() * .05, p: r() * TAU, v: .5 + r() * .9 }));
const PECES = serie(5, 91, (r, i) => ({ x: r(), y: .17 + i * .15 + r() * .05, s: .026 + r() * .022, v: (.008 + r() * .01) * (i % 2 ? -1 : 1), p: r() * TAU, k: i % 3 }));
const MOLINOS = [[.055, .5, .2], [.135, .56, .14], [.945, .47, .17]];
const HORIZONTE = .66, ORILLA = .775;

const grad = (g, x0, y0, x1, y1, ...s) => { const f = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([p, c]) => f.addColorStop(p, c)); return f; };
const luz = (g, x, y, R, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, A(col, a)); q.addColorStop(.3, A(col, a * .42)); q.addColorStop(1, A(col, 0)); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
const curva = (w, Y, h, y1) => { const p = new Path2D(); p.moveTo(0, y1); for (let x = 0; x <= 1.001; x += .02) p.lineTo(x * w, Y(x) * h); p.lineTo(w, y1); p.closePath(); return p; };

const nube = (semilla, sombra) => {
  const c = lienzo(420, 190), g = c.getContext('2d'), r = azar(semilla);
  for (let i = 0; i < 46; i++) { const u = r(), a = Math.sin(u * Math.PI) ** .7, x = 60 + u * 300, y = 138 - r() * 84 * a, R = 13 + 33 * a * (.5 + r() * .5), f = g.createRadialGradient(x, y, 0, x, y, R); f.addColorStop(0, A(W, .8)); f.addColorStop(.62, A(W, .5)); f.addColorStop(1, A(W, 0)); g.fillStyle = f; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = grad(g, 40, 40, 90, 175, [0, A(W, 0)], [.5, A(sombra, .06)], [1, A(sombra, .34)]); g.fillRect(0, 0, 420, 190); return c;
};
const burbuja = c => {
  const k = lienzo(160, 160), g = k.getContext('2d'), o = 80, R = 76; let f = g.createRadialGradient(o, o, R * .5, o, o, R); f.addColorStop(0, A(W, 0)); f.addColorStop(.72, A(mix(c.accent, W, .55), .16)); f.addColorStop(.93, A(mix(c.accent, W, .72), .5)); f.addColorStop(.985, A(W, .85)); f.addColorStop(1, A(W, 0)); g.fillStyle = f; g.beginPath(); g.arc(o, o, R, 0, TAU); g.fill();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = grad(g, 20, 140, 140, 20, [0, A(c.accent2, .34)], [.3, A('#ffe38a', .12)], [.6, A('#ff9ad5', .1)], [1, A(c.accent, .22)]); g.fillRect(0, 0, 160, 160); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(58, 42); g.rotate(-.5); g.scale(1, .5); luz(g, 0, 0, 34, W, 1); g.restore(); luz(g, 112, 116, 15, W, .8); return k;
};
const pez = col => {
  const k = lienzo(200, 120), g = k.getContext('2d'), cuerpo = new Path2D('M186 60C166 26 112 16 66 48L58 54C44 40 30 26 10 22C22 44 24 74 10 98C30 94 44 80 58 66L66 72C112 104 166 94 186 60Z'), aleta = new Path2D('M128 28C112 4 84 6 74 14C84 22 90 30 92 38Z');
  g.fillStyle = A(mix(col, K, .12), .8); g.fill(aleta); g.fillStyle = grad(g, 0, 20, 0, 102, [0, mix(col, W, .45)], [.5, col], [1, mix(col, W, .7)]); g.fill(cuerpo); g.strokeStyle = A(W, .75); g.lineWidth = 2.5; g.stroke(cuerpo);
  g.save(); g.clip(cuerpo); g.fillStyle = A(W, .5); g.beginPath(); g.ellipse(120, 38, 58, 15, -.04, 0, TAU); g.fill(); g.fillStyle = A(W, .5); g.fillRect(138, 0, 7, 120); g.restore();
  g.fillStyle = W; g.beginPath(); g.arc(162, 54, 8, 0, TAU); g.fill(); g.fillStyle = '#0b2436'; g.beginPath(); g.arc(164, 54, 4.6, 0, TAU); g.fill(); return k;
};

function torre(g, x, y, a, alto, tipo, col, noche) {
  const p = new Path2D(), T = y - alto, m = a / 2;
  if (tipo === 'vela') { p.moveTo(x - m, y); p.quadraticCurveTo(x - m * 1.15, y - alto * .55, x + m * .7, T); p.quadraticCurveTo(x + m * 1.2, y - alto * .5, x + m, y); }
  else if (tipo === 'aguja') { p.moveTo(x - m, y); p.quadraticCurveTo(x - m * .3, y - alto * .4, x, T); p.quadraticCurveTo(x + m * .3, y - alto * .4, x + m, y); }
  else if (tipo === 'huevo') p.ellipse(x, y - alto * .47, m, alto * .53, 0, 0, TAU);
  else { p.moveTo(x - m, y); p.lineTo(x - m, T + m * .9); p.quadraticCurveTo(x - m, T, x, T); p.quadraticCurveTo(x + m, T, x + m, T + m * .9); p.lineTo(x + m, y); }
  p.closePath(); g.save(); g.clip(p); g.fillStyle = grad(g, x - m, 0, x + m, 0, [0, mix(col, W, noche ? .1 : .66)], [.32, mix(col, W, noche ? .24 : .9)], [.5, mix(col, W, noche ? .02 : .42)], [1, mix(col, noche ? K : W, noche ? .3 : .12)]); g.fillRect(x - m * 1.3, T - 2, a * 1.3, alto + 4);
  g.strokeStyle = A(W, noche ? .1 : .28); g.lineWidth = .7; for (let i = 1; i < alto / 5; i++) { g.beginPath(); g.moveTo(x - m * 1.3, y - i * 5); g.quadraticCurveTo(x, y - i * 5 + a * .1, x + m * 1.3, y - i * 5); g.stroke(); }
  if (noche) { const r = azar(Math.round(x * 7 + alto) + 3); g.fillStyle = A('#fff2b8', .85); for (let i = 0; i < alto * a / 90; i++) g.fillRect(x - m + r() * a, T + r() * alto, 1.3, 1.3); }
  g.restore(); g.strokeStyle = A(W, noche ? .3 : .8); g.lineWidth = .9; g.stroke(p);
}
const TORRES = [[.03, .05, .17, 'recta'], [.085, .04, .25, 'vela'], [.15, .055, .13, 'huevo'], [.2, .022, .33, 'aguja'], [.245, .045, .2, 'recta'], [.3, .05, .11, 'vela'], [.62, .05, .12, 'huevo'], [.675, .04, .2, 'vela'], [.725, .024, .36, 'aguja'], [.775, .05, .24, 'recta'], [.83, .06, .15, 'huevo'], [.885, .042, .28, 'vela'], [.94, .05, .17, 'recta'], [.985, .04, .22, 'vela']];
const tubo = x => HORIZONTE - .075 - Math.sin(x * 3.1 + .2) * .035;

function arriba(w, h, c, noche) {
  const k = lienzo(w, h), g = k.getContext('2d', { alpha: false }), r = azar(11), u = Math.max(w, h), Hz = HORIZONTE * h, agua = ORILLA * h, cristal = noche ? mix(c.base, c.accent, .42) : mix(c.accent, '#19c4e8', .45);
  g.fillStyle = noche ? grad(g, 0, 0, 0, Hz, [0, mix(c.base, K, .5)], [.6, c.base], [1, mix(c.base, c.accent, .42)]) : grad(g, 0, 0, 0, Hz, [0, mix(c.accent, c.base, .22)], [.45, mix(c.accent, c.base, .62)], [.8, mix(c.base, W, .35)], [1, W]); g.fillRect(0, 0, w, h);
  if (noche) for (let i = 0; i < 80; i++) { g.fillStyle = A(W, .2 + r() * .6); const s = .5 + r() * 1.1; g.fillRect(r() * w, r() * Hz * .9, s, s); }
  const sx = w * .84, sy = h * .12; luz(g, sx, sy, u * .5, W, noche ? .22 : .85); luz(g, sx, sy, u * .1, W, noche ? .8 : 1);
  for (const [R, a, l] of [[.54, noche ? .16 : .5, u * .012], [.515, noche ? .08 : .25, u * .004]]) { g.strokeStyle = grad(g, 0, 0, w, 0, [0, A(W, 0)], [.2, A(W, a)], [.5, A(cristal, a * .5)], [.8, A(W, a)], [1, A(W, 0)]); g.lineWidth = l; g.beginPath(); g.ellipse(w * .5, Hz + h * .1, R * w, h * R * .92, 0, Math.PI, TAU); g.stroke(); }
  luz(g, w * .5, Hz, u * .5, noche ? c.accent : W, noche ? .3 : .8);
  for (const [x, a, alto, tipo] of TORRES) torre(g, x * w, Hz + h * .02, a * w * .82, alto * h, tipo, cristal, noche);
  for (const [x, R] of [[.12, .05], [.38, .036], [.8, .058]]) { const X = x * w, m = R * w; g.save(); g.beginPath(); g.arc(X, Hz + h * .02, m, Math.PI, TAU); g.closePath(); g.fillStyle = grad(g, X - m, Hz - m, X + m, Hz, [0, A(W, noche ? .35 : .95)], [.5, A(cristal, noche ? .5 : .45)], [1, A(mix(cristal, W, .3), .8)]); g.fill(); g.strokeStyle = A(W, noche ? .35 : .9); g.lineWidth = 1; g.stroke(); g.clip(); g.lineWidth = .7; for (const q of [.35, .7]) { g.beginPath(); g.ellipse(X, Hz + h * .02, m * q, m, 0, Math.PI, TAU); g.stroke(); g.beginPath(); g.ellipse(X, Hz + h * .02, m, m * q, 0, Math.PI, TAU); g.stroke(); } g.restore(); }
  g.strokeStyle = A(W, noche ? .35 : .85); g.lineWidth = 1; for (let i = 0; i <= 12; i++) { const x = i / 12; g.beginPath(); g.moveTo(x * w, tubo(x) * h); g.lineTo(x * w, Hz + h * .03); g.stroke(); }
  for (const [l, col, a] of [[u * .0085, cristal, noche ? .55 : .5], [u * .0034, W, noche ? .5 : .95]]) { g.strokeStyle = A(col, a); g.lineWidth = l; g.beginPath(); for (let x = 0; x <= 1.001; x += .02) g.lineTo(x * w, tubo(x) * h - (col === W ? u * .0016 : 0)); g.stroke(); }
  g.fillStyle = grad(g, 0, Hz - h * .15, 0, Hz + h * .02, [0, A(noche ? c.base : W, 0)], [1, A(noche ? mix(c.base, c.accent, .3) : W, noche ? .5 : .72)]); g.fillRect(0, Hz - h * .15, w, h * .2);
  const v = noche ? mix(c.accent2, c.base, .58) : c.accent2, claro = noche ? mix(v, c.accent, .18) : mix(v, '#dcff6e', .55), loma = (x, m, a) => Math.exp(-(((x - m) / a) ** 2)), Y1 = x => .8 - loma(x, .86, .52) * .14 - loma(x, .3, .3) * .03, Y2 = x => .815 - loma(x, .17, .36) * .165 - loma(x, .62, .16) * .012, p1 = curva(w, Y1, h, h), p2 = curva(w, Y2, h, h);
  g.fillStyle = grad(g, 0, Hz, 0, agua, [0, mix(claro, noche ? c.accent : W, noche ? .2 : .35)], [1, mix(v, c.base, .12)]); g.fill(p1); for (let i = 0; i < 26; i++) { const x = .55 + r() * .45, s = (.006 + r() * .009) * u, X = x * w, y = Y1(x) * h; g.fillStyle = grad(g, 0, y - s * 1.6, 0, y + s, [0, mix(claro, v, .4)], [1, mix(v, K, noche ? .5 : .3)]); g.beginPath(); g.arc(X, y - s * .5, s, 0, TAU); g.fill(); }
  g.fillStyle = grad(g, 0, Hz, w * .25, agua + h * .02, [0, claro], [.55, mix(claro, v, .7)], [1, mix(v, K, noche ? .4 : .14)]); g.fill(p2);
  g.save(); g.clip(p2); g.fillStyle = A(mix(v, K, .5), .16); for (const [x, y, a, b] of [[.3, .74, .17, .014], [.08, .765, .12, .012]]) { g.beginPath(); g.ellipse(x * w, y * h, a * w, b * h, -.03, 0, TAU); g.fill(); } g.fillStyle = grad(g, 0, Hz, 0, Hz + h * .09, [0, A(W, noche ? .22 : .72)], [1, A(W, 0)]); g.beginPath(); g.ellipse(w * .13, Hz + h * .028, w * .24, h * .034, -.02, 0, TAU); g.fill(); g.restore();
  g.lineCap = 'round'; for (let i = 0, n = Math.round(w / 2.6); i < n; i++) { const x = r(), X = x * w, b = Y2(x) * h + 1 + r() * h * .02, l = h * (.006 + r() * .014), d = (r() - .5) * l; g.strokeStyle = mix(claro, v, r()); g.lineWidth = .7 + r() * .7; g.beginPath(); g.moveTo(X, b); g.quadraticCurveTo(X + d * .2, b - l * .6, X + d, b - l); g.stroke(); }
  if (!noche) for (let i = 0; i < 40; i++) { const x = r(), y = Y2(x) + .012 + r() * .06; g.fillStyle = i % 4 ? W : '#ffe14d'; g.beginPath(); g.arc(x * w, y * h, .8 + r() * .9, 0, TAU); g.fill(); }
  const Yo = x => ORILLA + Math.sin(x * 3.6 + .6) * .012, lago = curva(w, Yo, h, h), copia = lienzo(w, h); copia.getContext('2d').drawImage(k, 0, 0);
  g.save(); g.clip(lago); g.fillStyle = noche ? grad(g, 0, agua, 0, h, [0, mix(c.base, c.accent, .4)], [1, mix(c.base, K, .25)]) : grad(g, 0, agua, 0, h, [0, mix(c.base, W, .72)], [.5, mix(c.base, W, .3)], [1, mix(c.base, c.accent, .3)]); g.fillRect(0, agua - h * .03, w, h);
  g.globalAlpha = noche ? .3 : .26; g.translate(0, agua * 2); g.scale(1, -1); g.drawImage(copia, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = grad(g, 0, agua, 0, agua + h * .05, [0, A(W, noche ? .3 : .85)], [1, A(W, 0)]); g.fillRect(0, agua - h * .02, w, h * .08); g.restore();
  g.strokeStyle = A(W, noche ? .4 : .95); g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= 1.001; x += .02) g.lineTo(x * w, Yo(x) * h); g.stroke();
  if (!noche) for (const [d, s, a] of [[.36, .024, .16], [.52, .05, .08], [.74, .016, .18]]) { const x = sx + (w * .3 - sx) * d, y = sy + (h * .7 - sy) * d; g.fillStyle = A(W, a); g.beginPath(); g.arc(x, y, s * u, 0, TAU); g.fill(); g.strokeStyle = A(W, a); g.lineWidth = 1; g.stroke(); }
  return k;
}
function fondoDelLago(w, h, c, noche) {
  const k = lienzo(w, h), g = k.getContext('2d', { alpha: false }), r = azar(29), u = Math.max(w, h), v = noche ? mix(c.accent2, c.base, .6) : mix(c.accent2, c.base, .22), agua = mix(c.accent, '#19c4e8', .5);
  g.fillStyle = noche ? grad(g, 0, 0, 0, h, [0, mix(c.base, c.accent, .46)], [.35, mix(c.base, c.accent, .16)], [1, mix(c.base, K, .35)]) : grad(g, 0, 0, 0, h, [0, W], [.1, mix(c.base, W, .5)], [.5, mix(c.base, agua, .3)], [1, mix(c.base, agua, .62)]); g.fillRect(0, 0, w, h); luz(g, w * .62, 0, u * .62, W, noche ? .24 : .8);
  for (let i = 0; i < 3; i++) { const Y = x => .018 + i * .018 + Math.sin(x * (7 - i) + i * 2) * .008; g.fillStyle = A(W, noche ? .1 : .42); g.fill(curva(w, Y, h, 0)); }
  for (const [y, a, q] of [[.87, .3, .35], [.93, 1.9, 0]]) { const Y = x => y + Math.sin(x * 3.2 + a) * .025, p = curva(w, Y, h, h), q0 = mix(mix(v, '#dcff6e', noche ? .05 : .3), agua, q); g.fillStyle = grad(g, 0, y * h - h * .02, 0, h, [0, q0], [1, mix(q0, K, noche ? .4 : .14)]); g.fill(p); g.lineCap = 'round'; for (let i = 0; i < w / 9; i++) { const x = r(), l = h * (.02 + r() * .05), X = x * w, b = Y(x) * h + 2, d = (r() - .5) * l * .6; g.strokeStyle = A(mix(q0, r() > .5 ? W : v, .3), .75); g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(X, b); g.bezierCurveTo(X - d, b - l * .4, X + d * 1.6, b - l * .7, X + d, b - l); g.stroke(); } }
  return k;
}

const ya = new Map(), pieza = (id, f) => { let p = ya.get(id); if (!p) { if (ya.size > 12) ya.clear(); ya.set(id, p = f()); } return p; };
export const aero = { w: 760, fps: 24, draw(g, w, h, t, c, top) {
  const col = [c.base, c.accent, c.accent2].join(), noche = rgb(c.base).reduce((a, b) => a + b) < 300, u = Math.max(w, h), B = pieza('b' + col, () => burbuja(c));
  if (top) {
    const F = pieza([w, h, col].join(), () => arriba(w, h, c, noche)), N = [5, 19].map(s => pieza(s + col, () => nube(s, mix(c.accent, W, .42)))); g.drawImage(F, 0, 0);
    g.save(); g.beginPath(); g.rect(0, 0, w, h * (HORIZONTE - .1)); g.clip(); if (noche) g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const Y = x => h * (.2 + i * .12) + Math.sin(x * 2.6 + t * .1 * (i ? -1 : 1) + i * 2.1) * h * .08 - (x - .5) * h * .22, G = h * (.12 + .04 * Math.sin(t * .13 + i * 1.7)), a = noche ? (i ? c.accent : c.accent2) : W, q = noche ? .075 : .1; g.fillStyle = grad(g, 0, 0, w, 0, [0, A(a, 0)], [.35, A(a, q)], [.7, A(a, q * .6)], [1, A(a, 0)]); for (const m of [.25, .5, .75, 1]) { g.beginPath(); for (let x = 0; x <= 1.001; x += .05) g.lineTo(x * w, Y(x)); for (let x = 1; x >= -.001; x -= .05) g.lineTo(x * w, Y(x) + G * m * Math.sin(Math.max(0, x) * Math.PI)); g.closePath(); g.fill(); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = noche ? .13 : 1; for (const n of NUBES) { const s = n.s * u * .4, x = ((n.x + t * n.v) % 1.35 - .3) * w; g.drawImage(N[n.d], x, n.y * h, s, s * .452); } g.restore();
    const x = (t * .05) % 1.5 - .1; if (x < 1.05) { const y = tubo(x) * h, l = u * .018, a = Math.atan2((tubo(x + .01) - tubo(x - .01)) * h, .02 * w); g.save(); g.translate(x * w, y); g.rotate(a); g.fillStyle = grad(g, 0, -l * .3, 0, l * .3, [0, W], [.5, mix(c.accent, W, noche ? .5 : .25)], [1, mix(c.accent, W, .6)]); g.beginPath(); g.ellipse(0, 0, l, l * .3, 0, 0, TAU); g.fill(); g.restore(); }
    g.lineCap = 'round'; MOLINOS.forEach(([mx, my, l], i) => { const X = mx * w, Y = my * h, R = l * h * .52, s = noche ? mix(c.base, W, .45) : W; g.strokeStyle = s; g.lineWidth = u * .0032; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + l * h); g.stroke(); g.fillStyle = s; for (let j = 0; j < 3; j++) { const a = t * (.7 + i * .16) + i + j * TAU / 3, cx = Math.cos(a), cy = Math.sin(a), n = R * .07; g.beginPath(); g.moveTo(X - cy * n * .4, Y + cx * n * .4); g.quadraticCurveTo(X + cx * R * .3 - cy * n * 1.7, Y + cy * R * .3 + cx * n * 1.7, X + cx * R, Y + cy * R); g.lineTo(X + cy * n * .4, Y - cx * n * .4); g.fill(); } g.beginPath(); g.arc(X, Y, u * .0036, 0, TAU); g.fill(); });
    for (const b of BRILLOS) { const y = (ORILLA + .025 + b.y * (1 - ORILLA)) * h, a = Math.max(0, Math.sin(t * b.v + b.p)), s = b.s * u * (.6 + b.y); g.fillStyle = A(W, a * (noche ? .3 : .75)); g.beginPath(); g.ellipse(b.x * w, y, s, h * .0022 * (1 + b.y), 0, 0, TAU); g.fill(); }
  } else {
    const F = pieza(['f', w, h, col].join(), () => fondoDelLago(w, h, c, noche)); g.drawImage(F, 0, 0);
    for (let i = 0; i < 5; i++) { const x = w * (.18 + i * .2 + Math.sin(t * .11 + i * 1.8) * .04), a = (noche ? .1 : .3) * (.55 + .45 * Math.sin(t * .23 + i * 2.2)), an = w * (.04 + .025 * (i % 3)); g.fillStyle = grad(g, 0, 0, 0, h * .85, [0, A(W, a)], [1, A(W, 0)]); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + an, 0); g.lineTo(x + an * 2.6 - w * .1, h * .85); g.lineTo(x - w * .16, h * .85); g.closePath(); g.fill(); }
    for (const p of PECES) { const P = pieza('p' + p.k + col, () => pez([c.accent2, '#ff9d2e', mix(c.accent, '#19c4e8', .3)][p.k])), s = p.s * u, x = (((p.x + t * p.v) % 1.3 + 1.3) % 1.3 - .15) * w, y = (p.y + Math.sin(t * .4 + p.p) * .012) * h; g.save(); g.globalAlpha = noche ? .45 : .66; g.translate(x, y); g.scale(p.v < 0 ? -1 : 1, 1 + Math.sin(t * 3 + p.p) * .03); g.drawImage(P, -s, -s * .6, s * 2, s * 1.2); g.restore(); }
  }
  for (const b of BURBUJAS) { const y = 1.08 - (b.y + t * b.v) % 1.2, s = b.s * u * (top ? 1 : .8), x = b.x * w + Math.sin(t * .5 + b.p) * s * .3; g.globalAlpha = Math.min(1, Math.max(0, (y + .1) * 6)) * (noche ? .75 : 1); g.drawImage(B, x - s, y * h - s, s * 2, s * 2); } g.globalAlpha = 1;
} };
