import { mouldOf, originalOf } from './carts.js'; import { mould, reliefMaps } from './moulds.js'; import { drawBox, drawLabel, mkCanvas } from './art.js'; import { cajaDe, plasticoDe } from './data.js'; import { imagesFor } from './state.js'; import { retrato } from './icons.js'; import { VERSIONES, versionOf } from './versiones.js';

function silueta(geo, X, Y) { const p = new Path2D(), a = geo.attributes.position, ix = geo.index, n = ix ? ix.count : a.count, at = i => { const j = ix ? ix.getX(i) : i; return [X(a.getX(j)), Y(a.getY(j))]; }; for (let i = 0; i < n; i += 3) { const [A, B, C] = [at(i), at(i + 1), at(i + 2)], s = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(s) < .02) continue; p.moveTo(...A); p.lineTo(...(s > 0 ? B : C)); p.lineTo(...(s > 0 ? C : B)); /* todos en el mismo sentido: si no, delante y detrás se anulan */ p.closePath(); } return p; }
const llena = (g, p, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .8; g.lineJoin = 'round'; g.fill(p); g.stroke(p); };
const redonda = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

export function frente(game, look, imgs = {}, px = 520, accents) {
  if (look.show === 'box') {
    const im = imgs.box, S = cajaDe(game.sys, im || imgs.art); let [w, h, d] = S.boxSize; if (im && S.box === 'carton') { const a = im.width / im.height; if (a > .5 && a < 2) { const A = w * h; h = Math.sqrt(A / a); w = h * a; } }
    const k = px / Math.max(w, h), c = mkCanvas(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d'), jew = S.box === 'jewel', est = S.box === 'estuche', b = est ? 3 : jew ? 1.6 : 0, x = jew ? 13 : b, f = drawBox(game, [w, h, d], { img: im, art: imgs.art, logo: imgs.logo, wear: look.wear || 0, px }).front;
    redonda(g, 0, 0, c.width, c.height, (est ? 4 : 1.4) * k); g.save(); g.clip(); g.fillStyle = jew ? '#17181c' : est ? plasticoDe(game, S) || '#1c1d22' : '#cfc6b4'; g.fillRect(0, 0, c.width, c.height); g.drawImage(f, x * k, b * k, c.width - (x + b) * k, c.height - b * 2 * k);
    const q = g.createLinearGradient(0, 0, c.width, c.height); q.addColorStop(0, '#ffffff26'); q.addColorStop(.42, '#ffffff00'); q.addColorStop(1, '#00000024'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.restore(); return c;
  }
  const key = mouldOf(game, look), M = mould(key), O = originalOf(game, look), P = M.parts, [w, h] = M.size, k = px / Math.max(w, h), c = mkCanvas(Math.round(w * k), Math.round(h * k)), g = c.getContext('2d'), X = x => x * k + c.width / 2, Y = y => c.height / 2 - y * k, l = drawLabel(game, { ...M.meta, key, disc: M.disc }, { img: imgs.label, art: imgs.art, logo: imgs.logo, wear: look.wear || 0, fy: look.fy, px });
  if (M.disc && !M.umd) { g.beginPath(); g.arc(c.width / 2, c.height / 2, c.width / 2 - .5, 0, 7); g.fillStyle = M.darkDisc ? '#15151d' : '#d5dce4'; g.fill(); }
  const color = look.shell || O.shell, F = [P.shell, P.face].filter(Boolean).map(x => silueta(x, X, Y)); for (const f of F) llena(g, f, color);
  if (P.face && M.relief?.front) { const R = reliefMaps(key, { ...M, px: Math.min(M.px || 1000, px) }, 'front', 'liso').ao.image; g.save(); g.globalCompositeOperation = 'multiply'; g.clip(F.at(-1)); g.drawImage(R, 0, 0, c.width, c.height); g.restore(); }
  M.label.computeBoundingBox(); const B = M.label.boundingBox; g.save(); g.clip(silueta(M.label, X, Y)); const wrap = M.meta.wrap ? l.height * M.meta.wrap / (M.meta.h + M.meta.wrap) : 0; g.drawImage(l, 0, wrap, l.width, l.height - wrap, X(B.min.x), Y(B.max.y), (B.max.x - B.min.x) * k, (B.max.y - B.min.y) * k); g.restore();
  if (M.disc && !M.umd) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(c.width / 2, c.height / 2, 7.5 * k, 0, 7); g.fill(); g.restore(); }
  if (F.length) { g.save(); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, 0, c.height); q.addColorStop(0, '#ffffff2e'); q.addColorStop(.3, '#ffffff00'); q.addColorStop(1, '#0000002b'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.restore(); } return c;
}

export class Plano {
  constructor(canvas) { canvas.style.pointerEvents = 'auto'; this.el = document.createElement('div'); this.el.id = 'plano'; canvas.after(this.el); this.items = new Map(); this.s = null; this.yaw = this.pitch = this.vy = 0; this.mide = () => this.resize(); addEventListener('resize', this.mide); }
  resize() { if (this.s) this.coloca(); }
  off(i) { const s = this.s, n = s.list.length; let d = i - s.index; if (n > 3 && !s.zoom) { if (d > n / 2) d -= n; else if (d < -n / 2) d += n; } return d; }
  set(s) {
    this.s = s; const quiere = new Set(s.list.filter((_, i) => Math.abs(this.off(i)) <= (s.zoom || s.caja ? 0 : 3)).map(g => g.id)); for (const [id, it] of this.items) if (!quiere.has(id)) { it.fuera = true; it.el.remove(); this.items.delete(id); }
    s.list.forEach((g, i) => { if (!quiere.has(g.id)) return; const look = s.looks[g.id], key = JSON.stringify([look, s.rev?.[g.id] || 0]); let it = this.items.get(g.id); if (!it) { it = { g, el: document.createElement('div') }; it.el.className = 'nuevo'; this.items.set(g.id, it); this.el.append(it.el); } it.i = i; if (it.key !== key) { it.key = key; this.pinta(it, look); } }); this.coloca();
  }
  async pinta(it, look, otra = 0) {
    const key = it.key, vale = () => it.key === key && !it.fuera, i = await imagesFor(it.g, look).catch(() => ({})); if (!vale()) return; const c = frente(it.g, look, i, Math.abs(this.off(it.i)) ? 420 : 560); it.r = c.width / c.height; it.el.replaceChildren(c); this.coloca(); if (i.retry && otra < 2) setTimeout(() => vale() && this.pinta(it, look, otra + 1), 5000 * (otra + 1));
  }
  coloca() {
    const s = this.s, W = this.el.clientWidth, H = this.el.clientHeight; if (!s || !W) return; const solo = s.zoom || s.caja, alto = Math.min(H * (solo ? .74 : .5), W * .62), cine = s.view === 'cine' && !solo, [X, Y, w1, h1] = W / H < .95 ? [0, -.17, .74, .42] : W / H < 1.5 ? [.23, -.15, .46, .44] : [.27, -.02, .34, .58];
    for (const it of this.items.values()) { if (!it.r) continue; const d = this.off(it.i), a = Math.abs(d), k = d ? .62 : 1, h = Math.min(alto, W * .66 / it.r) * k, paso = Math.min(W * .3, alto * 1.12), x = d ? Math.sign(d) * (alto * .34 + paso * (a - .35)) : 0; if (cine) { const q = Math.min(H * h1, W * w1 / it.r); Object.assign(it.el.style, { height: q + 'px', width: q * it.r + 'px', transform: `translate(-50%,-50%) translate(${(W * X).toFixed(1)}px,${(H * Y + Math.sign(d) * H).toFixed(1)}px)`, zIndex: 9 - a, opacity: d ? 0 : 1 }); it.el.classList.toggle('sel', !d); requestAnimationFrame(() => it.el.classList.remove('nuevo')); continue; } Object.assign(it.el.style, { height: h + 'px', width: h * it.r + 'px', transform: `translate(-50%,-50%) translateX(${x.toFixed(1)}px)`, zIndex: 9 - a, opacity: a > 2 ? 0 : 1 }); it.el.classList.toggle('sel', !d); requestAnimationFrame(() => it.el.classList.remove('nuevo')); }
  }
  launch() { this.el.classList.add('cae'); } arrive() { this.el.classList.remove('cae'); }
  fin() { removeEventListener('resize', this.mide); for (const it of this.items.values()) it.fuera = true; this.items.clear(); this.el.remove(); }
}

export class Salon {
  constructor(canvas) { this.el = document.createElement('div'); this.el.id = 'salon'; canvas.after(this.el); this.yaw = this.pitch = this.vy = 0; }
  show(sys, dir, motion, ready, look = {}) { const v = versionOf(sys, look.con); this.el.innerHTML = retrato(sys, v && v !== VERSIONES[sys][0] ? v.id : ''); this.el.classList.add('on'); ready?.(); }
  hide() { this.el.classList.remove('on'); } size() {} vecinas() {} fin() { this.el.remove(); }
}
