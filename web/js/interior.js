import { T, slab, rr, asHole, piezas } from './carts.js'; import { face, poly } from './moulds.js'; import { mkCanvas, mix } from './art.js'; import * as mk from './marks.js';
const { fixed, tex, add } = piezas, PI = Math.PI, K = 5;

export const DENTRO = {
  switch: { x: -2.1, y: -56, claro: 'arte', marco: { w: 29, h: 35.6, dx: -.4, dy: -.2 }, pinzas: [[-38.5, 54.5], [-38.5, -7]], flecha: 14.5 },
  switch2: { x: -2.1, y: -56, claro: 'arte', marco: { w: 29, h: 35.6, dx: -.4, dy: -.2 }, pinzas: [[-38.5, 54.5], [-38.5, -7]], flecha: 14.5 },
  nds: { x: -9.5, y: -18.5, claro: 'papel', marco: { w: 47, h: 47.5, dx: .4, dy: 0, boca: [2, 17] }, gba: [-37.8, 18.5, 34], logo: ['DS', 35.6, -19, 49] },
  '3ds': { x: -4, y: -24.5, marco: { w: 50, h: 49, dx: 2.4, dy: 0, boca: [-1, 17] }, ventanas: [[-46, 42], [-18, 42], [10.4, 42], [-46, 15], [-18, 15], [10.4, 15], [-46, -13], [-46, -41]], tapa: [-12, 17.5, 46].flatMap(x => [42, 15, -13, -41].map(y => [x, y])), placas: [[39, 41], [39, -35]], logo: ['3DS', 41, 5, 30] },
  psvita: { x: 0, y: -10, marco: { w: 37, h: 66, dx: 0, dy: 14, alto: 60 }, ranura: [0, 20, 15, 21] },
  gc: { x: -5, y: 0, tarjeta: [18, 66] },
  md: { x: 0, y: 9, giro: PI / 2 }, sms: { x: 1, y: -3, giro: -PI / 2 },
};
const marca = (q, x, y, w, h, r) => { q.beginPath(); q.roundRect(x - w / 2, -y - h / 2, w, h, r); };
function hundido(q, x, y, w, h, r, color, f = 1) {
  q.save(); marca(q, x, y, w, h, r); q.fillStyle = color; q.fill(); q.save(); q.clip(); q.strokeStyle = `rgba(0,0,0,${.3 * f})`; q.lineWidth = .7; q.shadowColor = `rgba(0,0,0,${.7 * f})`; q.shadowBlur = K * 1.5; q.shadowOffsetX = K * .5; q.shadowOffsetY = K * .8; marca(q, x, y, w + .6, h + .6, r); q.stroke(); q.stroke(); q.restore();
  q.strokeStyle = `rgba(255,255,255,${.5 * f})`; q.lineWidth = .3; marca(q, x + .15, y - .2, w + .3, h + .3, r); q.stroke(); q.restore();
}
const sombra = (q, x, y, w, h, r, a, b = 2.4) => { q.save(); q.shadowColor = `rgba(0,0,0,${a})`; q.shadowBlur = K * b; q.shadowOffsetX = K * .5; q.shadowOffsetY = K * .9; q.fillStyle = 'rgba(0,0,0,1)'; q.globalAlpha = 1; q.shadowOffsetX += 9000; q.translate(-9000 / K, 0); marca(q, x, y, w, h, r); q.fill(); q.restore(); };
const relieve = (q, claro, f) => { const t = mkCanvas(q.canvas.width, q.canvas.height), g = t.getContext('2d'); g.setTransform(q.getTransform()); f(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; for (const [d, c, a] of [[-.2, '#fff', claro ? .9 : .2], [.2, '#000', claro ? .34 : .65]]) { g.fillStyle = c; g.fillRect(0, 0, t.width, t.height); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = a; q.drawImage(t, d * K, d * K); q.restore(); } };
function limpio(f, alto) { const w = 48, h = 78, c = mkCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(f, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, L = (x, y) => { const i = (y * w + x) * 4; return D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; }, F = Array.from({ length: h }, (_, y) => { let s = 0; if (y < h - 1) for (let x = 0; x < w - 1; x++) s += Math.max(0, Math.abs(L(x, y) - L(x + 1, y)) + Math.abs(L(x, y) - L(x, y + 1)) - 50); return s; }), n = Math.round(alto * h); let mejor = 1e9, en = 0; for (let y = Math.round(h * .14); y + n <= h * .95; y++) { let s = 0; for (let j = 0; j < n; j++) s += F[y + j]; if (s < mejor) { mejor = s; en = y; } } return en / h; }
function hoja(o) {
  if (o.hoja) return o.hoja; const { w, h, d, c } = o, W = (w * 2 + d) * K, H = h * K, q = mkCanvas(W, H), g = q.getContext('2d'), f = c.front, sw = f.width * .82, sh = sw * H / W, y = limpio(f, sh / f.height) * f.height; g.imageSmoothingQuality = 'high'; g.filter = `blur(${K * 1.3}px)`; g.drawImage(f, f.width * .09, y, sw, sh, -12, -12, W + 24, H + 24); g.filter = 'none'; return o.hoja = q;
}
function suelo(o, D, lado, W, H, cx, cw, ch) {
  const c = mkCanvas(W * K, H * K), q = c.getContext('2d'), base = lado === 'base', { game } = o, dos = game.sys === 'switch2', claro = D.claro || /^#[c-f]/i.test(o.color), color = D.claro === 'papel' ? '#c3ccd2' : claro ? mix(o.color, '#4a5560', .17) : o.color;
  if (D.claro === 'arte') { const p = hoja(o), x = base ? p.width - c.width : 0; q.drawImage(p, x, (p.height - c.height) / 2, c.width, c.height, 0, 0, c.width, c.height); if (dos) { q.globalCompositeOperation = 'multiply'; q.fillStyle = '#ff5a60'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; } q.fillStyle = dos ? 'rgba(222,44,54,.42)' : 'rgba(238,243,248,.3)'; q.fillRect(0, 0, c.width, c.height); }
  else { q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); }
  const l = q.createLinearGradient(0, 0, c.width * .3, c.height); l.addColorStop(0, `rgba(255,255,255,${claro ? .22 : .07})`); l.addColorStop(.55, 'rgba(255,255,255,0)'); l.addColorStop(1, `rgba(0,0,0,${claro ? .07 : .2})`); q.fillStyle = l; q.fillRect(0, 0, c.width, c.height);
  q.save(); q.shadowColor = `rgba(0,0,0,${claro ? .32 : .7})`; q.shadowBlur = K * 3; q.shadowOffsetX = K * .5; q.shadowOffsetY = K; q.strokeStyle = 'rgba(0,0,0,.4)'; q.lineWidth = K * .8; q.strokeRect(-K * .4, -K * .4, c.width + K * .8, c.height + K * .8); q.restore();
  q.translate(c.width / 2, c.height / 2); q.scale(K, K); q.translate(-cx, 0); const papel = '#e4e1d8';
  for (const [x, y] of (base ? D.ventanas : D.tapa) || []) hundido(q, x, y, 14, 14, 2.6, papel, .7);
  if (base) {
    for (const [x, y] of D.placas || []) hundido(q, x, y, 17, 22, 4, mix(color, '#ffffff', .3), .28);
    if (D.logo) { const [t, x, y, L] = D.logo, s = L / mk.dsWidth(t); relieve(q, claro, g => { g.translate(x, -y); g.rotate(-PI / 2); mk.dsLogo(g, -L / 2, -175 * s, s, t, '#000'); }); }
    if (D.tarjeta) relieve(q, claro, g => { mk.gamecube(g, D.x - 27, H * .4, 4.6, '#000'); mk.put(g, 'NINTENDO', D.x - 18, H * .4 - 2.7, 3.5, '#000', { font: 'Chakra Petch,sans-serif', w: 34 }); mk.put(g, 'GAMECUBE', D.x - 18, H * .4 + 2.3, 6, '#000', { font: 'Chakra Petch,sans-serif', w: 40 }); });
    if (D.ranura) { const [x, y, a, b] = D.ranura; hundido(q, x, y, a, b, 2, papel, .8); hundido(q, x, y - 1, a - 3, b - 2.4, 1.4, mix(color, '#000000', .12), .6); }
    const m = D.marco; if (m) { const x = D.x + m.dx, y = D.y + m.dy; sombra(q, x, y, m.w, m.h, 4, claro ? .5 : .85); if (D.claro !== 'arte') { marca(q, x, y, m.w - 1, m.h - 1, 4); q.fillStyle = mix(color, '#000000', claro ? .1 : .22); q.fill(); } if (m.boca) hundido(q, x + m.w / 2 + 1.5, D.y + m.boca[0], 15, m.boca[1] - 1, 6, mix(color, '#000000', claro ? .05 : .2), claro ? .45 : .9); marca(q, D.x, D.y, cw + 3, ch + 3, 2); q.fillStyle = 'rgba(0,0,0,.26)'; q.fill(); if (D.ranura) { const [a, b, e, f] = D.ranura; hundido(q, a, b, e, f, 2, papel, .8); hundido(q, a, b - 1, e - 3, f - 2.4, 1.4, mix(color, '#000000', .12), .6); } }
    for (const [x, y] of D.pinzas || []) { sombra(q, x, y, 23, 16, 3, .3, 1.6); hundido(q, x, y, 21, 14, 3, dos ? 'rgba(255,190,190,.5)' : 'rgba(255,255,255,.55)', .5); }
    if (D.flecha) { q.fillStyle = dos ? 'rgba(255,255,255,.35)' : 'rgba(60,70,84,.4)'; q.beginPath(); const x = D.x + D.flecha + 2, y = -D.y; q.moveTo(x, y); q.lineTo(x + 3.6, y - 2.6); q.lineTo(x + 3.6, y + 2.6); q.fill(); }
  }
  return c;
}
const cristal = dos => fixed('cristal' + (dos ? 2 : 1), () => new T.MeshPhysicalMaterial({ color: dos ? '#ff6a70' : '#f4f8fc', transparent: true, opacity: dos ? .5 : .42, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.5, depthWrite: false }));
const DE = o => { const D = DENTRO[o.game.sys]; return D?.claro === 'papel' && !/^#[c-f]/i.test(o.color) ? { ...D, claro: '' } : D; };
export function vesteEstuche(o, tapa, z, plastico, [cw, ch, cd]) {
  const { game, g, w, h, d, own, suelto } = o, D = DE(o); if (!D || D.giro) return; const W = w - 4.1, H = h - 3, claro = D.claro === 'arte', mat = D.claro ? cristal(game.sys === 'switch2') : o.pieza2 || plastico, orden = D.claro ? 5 : 0, mt = q => { const t = tex(q), m = new T.MeshPhysicalMaterial({ map: t, roughness: D.claro ? .3 : .42, clearcoat: D.claro ? .8 : .15, clearcoatRoughness: .12, envMapIntensity: .85 }); own.push(t, m); return m; };
  suelto(face(rr(.55, 0, W, H, [.4, 2, 2, .4]), z + .06), mt(suelo(o, D, 'base', W, H, .55, cw, ch)), g, 1);
  if (D.claro || D.tapa) suelto(face(rr(-.55, 0, W, H, [2, .4, .4, 2]), 0).rotateY(PI).translate(0, 0, d / 2 - 1.66), mt(suelo(o, D, 'tapa', W, H, -.55, cw, ch)), tapa, 1);
  const m = D.marco; if (m) {
    const x = D.x + m.dx, y = D.y + m.dy, e = Math.min(cd * .78, d / 2 - 1), x0 = x - m.w / 2, x1 = x + m.w / 2, y0 = y - m.h / 2, y1 = y + m.h / 2, i0 = D.x - cw / 2 - .5, i1 = D.x + cw / 2 + .5, j0 = D.y - ch / 2 - .5, j1 = m.alto ? j0 + m.alto : D.y + ch / 2 + .5; let s;
    if (m.boca) { const a = D.y + m.boca[0] - m.boca[1] / 2, b = a + m.boca[1]; s = poly([[x0, y0, 4], [x1, y0, 4], [x1, a, 1.5], [i1, a, 1.2], [i1, j0, .6], [i0, j0, .6], [i0, j1, .6], [i1, j1, .6], [i1, b, 1.2], [x1, b, 1.5], [x1, y1, 4], [x0, y1, 4]]); } else { s = rr(x, y, m.w, m.h, 3.2); s.holes.push(asHole(rr((i0 + i1) / 2, (j0 + j1) / 2, i1 - i0, j1 - j0, 1))); }
    suelto(slab(s, z, z + e, .55, 3, 8), mat, g, orden);
    for (const t of [-1, 1]) suelto(slab(rr(i0 - .6, D.y + t * ch * .24, 3.4, claro ? 5 : 6, .9), z + cd + .35, z + cd + 1.1, .25, 2, 6), mat, g, orden);
  }
  if (D.gba) { const [a, b, y] = D.gba; for (const x of [a, b]) suelto(slab(rr(x, y, 2.4, 17, .7), z, z + 6.5, .4, 2, 6), mat, g, orden); suelto(slab(rr((a + b) / 2, y - 13.5, b - a, 1.5, .6), z, z + 1.8, .4, 2, 6), mat, g, orden); for (const x of [a, b]) suelto(slab(rr(x, y - 10.5, 1.5, 6, .6), z, z + 1.8, .4, 2, 6), mat, g, orden); }
  if (D.tarjeta) for (const s of [-1, 1]) { const [a, y] = D.tarjeta; suelto(slab(rr(D.x + s * a, y, 2.6, 13, .8), z, z + 6, .4, 2, 6), plastico); suelto(slab(rr(D.x + s * (a - 3), y - 7.5, 8, 1.6, .6), z, z + 2.2, .4, 2, 6), plastico); }
  for (const [x, y] of D.pinzas || []) { const s = rr(x, y, 23, 16, 3.4); s.holes.push(asHole(rr(x, y, 20, 13, 2.4))); suelto(slab(s, z, z + 1.8, .4, 2, 8), mat, g, orden); suelto(slab(rr(x - 2.5, y, 15, 6.4, 2.6), z + 1, z + 2.6, .5, 3, 8), mat, g, orden); }
}

const BANDEJA = { snes: 'marco', n64: 'n64', gb: 'u', gbc: 'u', gba: 'u', vb: 'u', nes: 'corcho' };
const blanco = () => fixed('bandeja-blanca', () => new T.MeshStandardMaterial({ color: '#cdc8bd', roughness: .86 })), pardo = () => fixed('bandeja-parda', () => new T.MeshStandardMaterial({ color: '#a8997e', roughness: .92 }));
function cartulina(W, H, traza) {
  const k = 4, c = mkCanvas(W * k, H * k), q = c.getContext('2d'), l = q.createLinearGradient(0, 0, c.width * .4, c.height); l.addColorStop(0, '#e6e3dc'); l.addColorStop(1, '#c9c4b9'); q.fillStyle = l; q.fillRect(0, 0, c.width, c.height);
  q.translate(c.width / 2, c.height / 2); q.scale(k, -k); q.strokeStyle = 'rgba(90,80,60,.3)'; q.lineWidth = .4; q.strokeRect(-W / 2 + 1.1, -H / 2 + 1.1, W - 2.2, H - 2.2); q.save(); q.beginPath(); traza(q); q.shadowColor = 'rgba(60,50,30,.6)'; q.shadowBlur = k * 3; q.strokeStyle = 'rgba(70,60,40,.5)'; q.lineWidth = .8; q.stroke(); q.restore(); return c;
}
function corcho(W, H) { const k = 5, c = mkCanvas(W * k, H * k), q = c.getContext('2d'); q.fillStyle = '#d3d5d6'; q.fillRect(0, 0, c.width, c.height); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < W * H * .55; i++) { const x = r() * c.width, y = r() * c.height, a = (1 + r() * .9) * k * .62, t = q.createRadialGradient(x - a * .3, y - a * .3, 0, x, y, a); t.addColorStop(0, 'rgba(240,241,241,.95)'); t.addColorStop(.75, 'rgba(218,220,221,.6)'); t.addColorStop(1, 'rgba(140,144,148,.55)'); q.fillStyle = t; q.beginPath(); q.arc(x, y, a, 0, 7); q.fill(); } return c; }
export function enBandeja({ game, w, h, d, pieza, obj, cw, ch, cd, own, suelto }) {
  const tipo = BANDEJA[game.sys]; if (!tipo) return null; const W = Math.max(w - 3, cw + 8), H = Math.max(h - 3, ch + 6), D = Math.max(d - 5, cd + 1), t = D / 2, tapa = (s, z, q, r = .85) => { const x = tex(q), m = new T.MeshStandardMaterial({ map: x, roughness: r }); own.push(x, m); suelto(face(s, z), m, pieza, 1); };
  if (tipo === 'corcho') { const alto = Math.min(46, Math.max(14, H - ch - 3)), total = ch + 2 + alto, y = -total / 2 + alto / 2, W2 = Math.min(W, w - 5), s = () => rr(0, y, W2, alto, .8); suelto(slab(s(), -t, t, .5, 1), blanco(), pieza); tapa(rr(0, y, W2 - 1, alto - 1, .6), t + .05, corcho(W2, alto), .95); obj.position.set(0, total / 2 - ch / 2, t - cd / 2 - .5); return { w: Math.max(cw, W2), h: total, z: 1.3 }; }
  const a = cw / 2 + 1.1, cy = tipo === 'marco' ? 0 : -H / 2 + ch / 2 + 2.5, y1 = cy + ch / 2 + 1.1, y0 = -H / 2, x = W / 2, hondo = t - cd - .4; let borde, hueco;
  if (tipo === 'marco') { hueco = [[-a, cy - ch / 2 - 1.1], [a, cy - ch / 2 - 1.1], [a, y1], [-a, y1]]; borde = () => { const s = rr(0, 0, W, H, .8); s.holes.push(asHole(rr(0, cy, a * 2, ch + 2.2, .4))); return s; }; }
  else {
    const m = tipo === 'n64' ? [[-a, y1 - 30], [-a - 7, y1 - 15, .5], [-a + 13, y1 + 1.5, .5], [a - 13, y1 + 1.5, .5], [a + 7, y1 - 15, .5], [a, y1 - 30]] : [[-a, y1, .4], [-9, y1, 1.5], [-6.5, y1 + 5.5, 3], [6.5, y1 + 5.5, 3], [9, y1, 1.5], [a, y1, .4]]; hueco = [[-a, y0], ...m, [a, y0]];
    borde = () => poly([[-x, y0, .8], [-a, y0], ...m, [a, y0], [x, y0, .8], [x, H / 2, .8], [-x, H / 2, .8]]);
  }
  suelto(slab(borde(), -t, t, .4, 1, 6), blanco(), pieza); tapa(borde(), t + .05, cartulina(W, H, q => hueco.forEach(([px, py], i) => q[i ? 'lineTo' : 'moveTo'](px, py))));
  suelto(slab(rr(0, tipo === 'marco' ? 0 : -1, W - 2, H - 3, .3), hondo - .7, hondo, .1, 1), pardo(), pieza); obj.position.set(0, cy, t - cd / 2 - (tipo === 'marco' ? .6 : .2)); return { w: W, h: H, z: d / 2 - t - 1 };
}
