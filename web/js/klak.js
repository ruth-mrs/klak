import { T, slab, rr } from './carts.js';
import * as mk from './marks.js';
import { PI, rep, once, plastic, gloss, dark, pit, steel, circle, cut, poly, relief, seam, roundLid, clamp, sm, Q, tomas } from './piezas.js';

const TEC = 'Chakra Petch,sans-serif', C = { align: 'center', font: TEC, weight: 600 }, W = 125, F = 98, NARANJA = '#e8512c';
const TONOS = { c: '#c8c5bd', bajo: '#454448', p: '#2b2b2e', tinta: '#4a4944' };
const perfil = (k, P, x0, x1, m, b = .5) => k.mesh(() => slab(poly(P.map(([z, y, r]) => [z, y, r || 0])), -x1, -x0, b, 4, 14).rotateY(-PI / 2), m);
const plano = (k, x, y, z, a, f) => k.group(x, y, z, g => { g.rotation.x = a; f(g); });
const rotulo = (k, t, w, x, y, z, s, c, o = {}) => k.print(w, s * 2.4, x, y, z, (g, a, d) => mk.put(g, t, a / 2, d / 2, s, c, { ...C, ...o }), { axis: 'y', px: 18 });

function chasis(k, H, h, v) {
  const M = plastic(v.c, .5, v.o), B = plastic(v.bajo, .55), P = plastic(v.p, .42), J = 20, X = 98.4;
  k.soft(i => rr(0, 0, 2 * W - 3 - 2 * i, 2 * F - 3 - 2 * i, 12 - i * .6), 4, J - 1, .6, 6, B); k.top(rr(0, 0, 2 * W - 6, 2 * F - 6, 11), J - 2, J + 2, dark(), .2);
  for (const [x, z] of [[-98, 72], [98, 72], [-98, -72], [98, -72]]) { k.cyl(11, 1.6, x, 4, z, B, 'y', .4); k.cyl(8.6, 4, x, 2, z, plastic('#1a1a1c', .9), 'y', .8); }
  for (const s of [-1, 1]) {
    const a = s < 0 ? -W : X, b = s < 0 ? -X : W; perfil(k, [[-F, J, 1], [F, J, 1], [F, h + 6, 9], [F - 34, h + 15, 60], [6, H, 46], [-F, H, 7]], a, b, M, 3.2);
    k.box(1.2, 17, 95, s * (W - .1), J + 18, -34, dark(), .5); for (let i = 0; i < 17; i++) k.box(1.6, 17.4, 2.8, s * (W - .2), J + 18, -80 + i * 5.75, M, .7);
  }
  k.box(2 * X - .8, 10, 2 * F - 6, 0, J + 5, 0, dark(), .4); const pz = F - 1.4, alto = h - J - 6.2, cy = J + 1.2 + alto / 2;
  k.front(rr(0, cy, 2 * X - 1.4, alto, 2.2), pz - 12, pz, plastic('#141416', .2, { clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .7 }), 1.1, 4);
  for (const s of [0, 1]) k.group(-66 + s * 42, cy, pz, () => {
    k.front(cut(rr(0, 0, 33, 15.4, 6.6), rr(0, 0, 28.6, 11, 4.4)), -2, 1.5, plastic('#3a3a3e', .4), .8, 4); k.front(rr(0, 0, 28.6, 11, 4.4), -9, -5, dark(), .1); k.box(23, 4.6, 6, 0, 0, -3.6, plastic('#1b1b1e', .55), .8); k.box(5, 1.8, 5, 0, 4.7, -2.4, plastic('#3a3a3e', .4), .3);
    for (let i = 0; i < 8; i++) k.cyl(.62, 1, -9.1 + i * 2.6, 0, -.4, once('oro', () => new T.MeshStandardMaterial({ color: '#d9b45a', metalness: 1, roughness: .3 })), 'z', .2);
    k.print(8, 5, 21.6, 0, .08, (g, w, d) => { g.fillStyle = '#b9b7b0'; for (let i = 0; i <= s; i++) { g.beginPath(); g.arc(w / 2 - s * 1.1 + i * 2.2, d / 2, .72, 0, 7); g.fill(); } }, { px: 24 });
  });
  k.front(rr(37, cy, 46, 13, 1.6), pz - 2, pz + .55, plastic('#1c1c1f', .5), .5); k.print(47.4, 14.4, 37, cy, pz + .08, (g, w, d) => { g.strokeStyle = '#000'; g.lineWidth = .7; g.beginPath(); g.roundRect(.6, .6, w - 1.2, d - 1.2, 2); g.stroke(); }, { px: 14 });
  k.print(44, 11, 37, cy, pz + .6, (g, w, d) => { const q = g.createLinearGradient(0, d - 4.6, 0, d - 1); q.addColorStop(0, '#000'); q.addColorStop(1, '#2d2d31'); g.fillStyle = q; g.beginPath(); g.roundRect(w / 2 - 7, d - 4.4, 14, 3.6, 1.8); g.fill(); mk.put(g, 'MEMORY', w / 2, 3.5, 2.7, '#8f8d87', C); }, { px: 18 });
  k.led(80, cy + 2.2, pz + .1, 1.35, '#ff7a3c', '#40160c'); const luz = k.lit, halo = k.print(16, 12, 80, cy + 2.2, pz + .55, (g, w, d) => { const q = g.createRadialGradient(w / 2, d / 2, 0, w / 2, d / 2, 6); q.addColorStop(0, 'rgba(255,140,70,.75)'); q.addColorStop(.3, 'rgba(255,100,40,.24)'); q.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = q; g.fillRect(0, 0, w, d); }, { glow: true, px: 10 }); k.lit = u => { luz(u); halo.material.opacity = u; };
  k.print(20, 5, 80, cy - 3.4, pz + .1, (g, w, d) => mk.put(g, 'POWER', w / 2, d / 2, 2.3, '#8f8d87', C), { px: 18 });
  k.box(2 * X, H - J - 8, 3, 0, (H + J) / 2 - 1, -F + 1.6, P, .8); tomas(k, 190, H - J - 10, 0, (H + J) / 2 - 1, -F - .1, [['jack', -76, 14, 9, 9, 'DC IN 9V'], ['av', -44, 14, 24, 9, 'AV OUT'], ['rca', -12, 14, 8, 8, 'RF OUT'], ['tapa', 46, (H - J - 10) / 2, 70, H - J - 18, 'EXPANSION']], { c: 'rgba(255,255,255,.5)' });
  for (const x of [-112, 112]) for (const y of [J + 8, H - 9]) k.cyl(2.4, 1, x, y, -F + .1, steel(), 'z', .3);
  return { M, B, P, J, X, cy, pz };
}
const rampa = (k, z0, y1, h, X, m) => perfil(k, [[z0, 24, .3], [F - 16, 24, .3], [F - 16, h - 4.4, .3], [F - .6, h - 4.4, .8], [F - .6, h, 3.4], [z0 + 40, h + 5.4, 30], [z0 + 15, y1 - 6, 20], [z0, y1, .4]], -X + .7, X - .7, m, .7);
const deslizante = (k, x, y, z, a) => plano(k, x, y, z, a, () => {
  k.box(33, 1.2, 14, 0, -.3, 0, plastic('#0f0f11', .7), 3); k.box(29, .8, 9.4, 0, .22, 0, dark(), 1.6); k.box(15.4, 5.2, 8.8, -6, 2, 0, plastic(NARANJA, .42), 1.4); for (let i = 0; i < 5; i++) k.box(.9, 1, 7.4, -10 + i * 2, 4.7, 0, plastic('#c23f1e', .5), .3); k.print(12, 8, 8.4, .68, 0, (g, w, d) => { g.fillStyle = '#e9e7e0'; g.fillRect(w / 2 - .35, d / 2 - 2, .7, 4); }, { axis: 'y', px: 18 });
});
const tecla = (k, x, y, z, a, w, d, m) => plano(k, x, y, z, a, () => { k.box(w + 2.2, 1.4, d + 2.2, 0, -.4, 0, dark(), 2.4); k.box(w, 6, d, 0, 1.2, 0, m, 2.2); });
const placa = (k, w, x, y, z, a, c, pie) => plano(k, x, y, z, a, () => k.print(w, w * .3, 0, .12, 0, (g, W, d) => { mk.klak(g, W * .13, d * .66, W * .078, c); mk.put(g, 'KLAK', W * .245, d * .42, W * .135, c, { font: TEC, weight: 700 }); mk.put(g, pie, W * .25, d * .74, W * .043, c, { font: TEC, weight: 600, w: W * .4 }); }, { axis: 'y', px: 15 }));

function otro(k, [cw, ch, cd], ver = {}) {
  const v = { ...TONOS, ...ver }, H = 62, h = 41, Z = -40, R = 8, { M, P, X } = chasis(k, H, h, v), a = Math.atan2(5.4, 34), ze = 4;
  const hueco = e => rr(0, -Z, cw + 5 + 2 * e, cd + 8 + 2 * e, 2 + e); k.top(cut(rr(0, F - 53 + 1.8, 2 * X - 1.6, 100.4, 3), hueco(7.6)), 24, H + .6, M, 2.4, 5);
  k.top(cut(hueco(7), hueco(0)), 28, H + 3.6, P, 2.2, 5); k.top(cut(hueco(1), rr(0, -Z, cw + 1.6, cd + 1.8, 1.4)), 26, H - 4.5, plastic('#1d1d20', .6), .4); k.box(cw + 4, 1, cd + 5, 0, 31, Z, dark(), .2);
  k.box(58, 5, 5.4, 0, 39, Z, plastic('#101012', .6), .6); for (const s of [-1, 1]) k.box(1.6, 12, cd + 1, s * (cw / 2 + 2.2), 52, Z, plastic('#111113', .6), .4);
  const hoja = s => k.group(0, H - 3.4, Z + s * (cd / 2 + 1.6), () => { k.box(cw + 3.4, 1.4, cd / 2 + 1.2, 0, 0, -s * (cd / 4 + .7), plastic('#26262a', .5), .4); k.box(cw - 14, .7, .9, 0, .8, -s * (cd / 2 - .4), plastic('#34343a', .5), .2); }), tras = hoja(-1), del = hoja(1);
  for (const s of [-1, 1]) { k.box(33, 1, 52, s * 72.5, H + .3, -48, dark(), 1.6); for (let i = 0; i < 9; i++) k.box(33.6, 2, 3.2, s * 72.5, H + .3, -71.6 + i * 5.9, M, .8); }
  rampa(k, ze + .8, H - 1.6, h, X, M); const sube = z => h + (F - z) * Math.tan(a) + .5, pz = 60, py = sube(pz) - .5; plano(k, 0, py, pz, a, () => { k.top(rr(0, 0, 176, 31, 5), -1, .55, P, .5, 3); k.print(178, 33, 0, .08, 0, (g, w, d) => { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.beginPath(); g.roundRect(.8, .8, w - 1.6, d - 1.6, 5.6); g.stroke(); }, { axis: 'y', px: 8 }); });
  const enc = (x, z) => [x, py - (z) * Math.sin(a) + .6, pz + z * Math.cos(a)]; deslizante(k, ...enc(-58, -2.6), a); tecla(k, ...enc(0, -2.6), a, 54, 13, plastic('#8d8b86', .45)); tecla(k, ...enc(58, -2.6), a, 25, 13, plastic('#8d8b86', .45));
  plano(k, 0, py, pz, a, () => { for (const [x, t] of [[-58, 'POWER'], [0, 'EJECT'], [58, 'RESET']]) rotulo(k, t, 30, x, .66, 10.4, 3, '#c9c6be'); k.print(9, 5, -78.6, .66, -2.6, (g, w, d) => mk.put(g, 'ON', w / 2, d / 2, 2.4, '#8f8d87', C), { axis: 'y', px: 18 }); });
  k.box(30, .5, .8, 0, py + 4.9, pz - 2.4, plastic('#6d6b67', .5), .2);
  placa(k, 74, -57, sube(86.6) - .46, 86.6, a, v.tinta, 'UNIVERSAL SYSTEM');
  k.group(63, sube(86) - .42, 86, g => { g.rotation.x = a; k.print(54, 4.2, 0, .12, 0, (q, w, d) => mk.BANDS.forEach((c, i) => { q.fillStyle = c; q.beginPath(); q.moveTo(i * 9 + 2, 0); q.lineTo(i * 9 + 9.4, 0); q.lineTo(i * 9 + 7.4, d); q.lineTo(i * 9, d); q.fill(); }), { axis: 'y', px: 14 }); });
  const y0 = 41; return { from: [-150, 330, 560], at: [0, 74, 0], q: Q.up, hover: [0, H + 22 + ch / 2, Z], seat: [0, y0 + ch / 2, Z], entra: u => { const t = sm(.36, .74, u) * 1.45; tras.rotation.x = t; del.rotation.x = -t; }, view: { from: [-190, 290, 560], at: [0, 40, 0] } };
}

function disco(k, s, ver = {}) {
  const v = { ...TONOS, ...ver }, H = 54, h = 40, Zc = -22.6, RL = 66.4, { M, P, X } = chasis(k, H, h, v), a = Math.atan2(5.4, 34), T0 = 46.6;
  const base = rr(0, F - 74.6 + 1.6, 2 * X - 1.6, 144, 3); k.top(cut(base, roundLid(RL + 1.4, 58, Zc, 97, .62)), 24, H + .4, M, 2.2, 5); k.top(cut(rr(0, 24, 2 * X - 4, 142, 3), circle(0, -Zc, 62.8)), 24, T0, P, .6); k.mesh(() => new T.CylinderGeometry(62.6, 62.6, 13, 70, 1, true), pit(), 0, 40.4, Zc);
  k.cyl(62.4, 1, 0, 34, Zc, plastic('#2f2f33', .6), 'y', .1); for (const r of [58, 44]) k.mesh(() => new T.TorusGeometry(r, .5, 6, 80).rotateX(PI / 2), plastic('#26262a', .6), 0, 34.6, Zc); k.cyl(18, 3, 0, 35, Zc, plastic('#1b1b1e', .5), 'y', .8);
  const hub = k.group(0, 38, Zc, () => { k.cyl(7.2, 7, 0, 0, 0, plastic('#9b9b9f', .35), 'y', 1.8); for (let i = 0; i < 3; i++) { const q = i * PI * 2 / 3; k.cyl(1.1, 1.4, Math.cos(q) * 5.6, 1.9, Math.sin(q) * 5.6, steel(), 'y', .5); } });
  k.box(22, 1.6, 40, 0, 34.8, Zc + 36, steel(), 1.6); k.box(13, 3, 12, 0, 36, Zc + 31, plastic('#141416', .5), 1.4); k.cyl(3.4, 1.2, 0, 38, Zc + 31, gloss('#3d2f6b'), 'y', .4); for (const x of [-9.4, 9.4]) k.cyl(.9, 40, x, 36.2, Zc + 36, steel(), 'z', .2);
  const bz = -90, lid = k.group(0, H - 6, bz, () => {
    const o = -bz; k.mesh(() => slab(cut(roundLid(RL, 57, Zc, 96, .62), circle(0, -Zc, 33)), 0, 8.4, 2.6, 6, 48).rotateX(-PI / 2).translate(0, 0, o), M); k.mesh(() => slab(circle(0, -Zc, 60), -1.6, .2, .3, 1, 60).rotateX(-PI / 2).translate(0, 0, o), P); k.mesh(() => slab(circle(0, -Zc, 32.7), 4, 8.1, .8, 3, 60).rotateX(-PI / 2).translate(0, 0, o), plastic('#17171a', .16, { clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .8 }));
    k.print(60, 60, 0, 8.2, o + Zc, (g, w) => { const c = w / 2; g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = .3; for (const r of [27.6, 28.6]) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } mk.klak(g, c, c + 3, 8.6, '#d8d5cc'); mk.put(g, 'KLAK', c, c + 9.6, 7, '#d8d5cc', { ...C, weight: 700 }); mk.put(g, 'UNIVERSAL SYSTEM', c, c + 15.4, 2.5, '#8f8d87', { ...C, w: 27 }); }, { axis: 'y', px: 13 });
    k.print(64, 12, 0, 8.52, o + Zc + 50, (g, w, d) => { const q = g.createRadialGradient(w / 2, d, 0, w / 2, d, 17); q.addColorStop(0, 'rgba(0,0,0,.34)'); q.addColorStop(1, 'rgba(0,0,0,.05)'); g.fillStyle = q; g.beginPath(); g.ellipse(w / 2, d, 17, 8, 0, 0, 7); g.fill(); relief(g, (t, c) => { t.fillStyle = c; t.beginPath(); t.moveTo(w / 2 - 3, 6.2); t.lineTo(w / 2 + 3, 6.2); t.lineTo(w / 2, 9); t.fill(); }, .2, 1.4); }, { axis: 'y', px: 14 });
    for (const x of [-44, 44]) k.box(18, 5, 7, x, 3, 1.5, P, 2);
  });
  const ze = 50; rampa(k, ze - 10, H - 4, h, X, M); const sube = z => h + (F - z) * Math.tan(a) * .9 + .5;
  for (const [x, t, m] of [[-76, 'POWER', plastic(NARANJA, .42)], [76, 'OPEN', plastic('#8d8b86', .45)]]) plano(k, x, sube(80), 80, a, () => { k.cyl(11.4, 1.2, 0, -.3, 0, dark(), 'y', .2); k.cyl(10.2, 5, 0, 1.4, 0, m, 'y', 1.6); k.print(24, 6, 0, .2, 14, (g, w, d) => mk.put(g, t, w / 2, d / 2, 2.9, v.tinta, C), { axis: 'y', px: 18 }); });
  tecla(k, 0, sube(84), 84, a, 38, 9, plastic('#8d8b86', .45)); plano(k, 0, sube(84) + 4.3, 84, a, () => k.print(30, 7, 0, .06, 0, (g, w, d) => mk.put(g, 'RESET', w / 2, d / 2, 3, '#3a3936', C), { axis: 'y', px: 18 }));
  return { from: [-120, 400, 560], at: [0, 66, 0], q: Q.flat, hover: [0, 104, Zc], seat: [0, 41.6, Zc], spin: hub, open: u => { lid.rotation.x = -1.18 * u; }, view: { from: [-190, 300, 540], at: [0, 32, 0] } };
}
export const KLAK = { otro, 'otro-disco': disco };
