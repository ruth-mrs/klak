import { canto } from './etiquetas.js';
const ARI = 'Arimo,Arial,sans-serif', CAB = 'Cabin,sans-serif', SER = '"Playfair Display","Times New Roman",serif', C = { align: 'center' };
const luz = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, tinta = c => luz(c) > .45 ? '#111114' : '#ffffff';
const caja = (q, c, x, y, w, h) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
export function escaneo(q, L, T, foto) {
  const v = foto.height > foto.width, l = v ? foto.height : foto.width, t = v ? foto.width : foto.height, r = l / t, R = L / T, k = r / R, pinta = (sa, sb, sl, st, x, y, w, h) => { if (!v) return q.drawImage(foto, sa, sb, sl, st, x, y, w, h); q.save(); q.translate(x, y + h); q.rotate(-Math.PI / 2); q.drawImage(foto, t - sb - st, sa, st, sl, 0, 0, h, w); q.restore(); };
  if (k > .74 && k < 1.36) return pinta(0, 0, l, t, 0, 0, L, T);
  if (k >= 1.36) { const h = L / r, y = (T - h) / 2, b = Math.max(1, t * .03); pinta(0, 0, l, b, 0, 0, L, y + 1); pinta(0, t - b, l, b, 0, y + h - 1, L, T - y - h + 1); return pinta(0, 0, l, t, 0, y, L, h); }
  const w = T * r, x = (L - w) / 2, b = Math.max(1, l * .008); pinta(0, 0, b, t, 0, 0, x + 1, T); pinta(l - b, 0, b, t, x + w - 1, 0, L - x - w + 1, T); pinta(0, 0, l, t, x, 0, w, T);
}
export const AVISOS = new Set(['snes', 'gb', 'gbc', 'gba']);
export function sirve(sys, foto) {
  const v = foto.height > foto.width, r = Math.max(foto.width, foto.height) / Math.min(foto.width, foto.height); if (r < 3.2 || r > 26) return false; if (!AVISOS.has(sys)) return true;
  const L = 480, T = Math.max(16, Math.round(L / r)), A = 16, g = new OffscreenCanvas(L, T).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; if (v) { g.translate(0, T); g.rotate(-Math.PI / 2); g.drawImage(foto, 0, 0, T, L); } else g.drawImage(foto, 0, 0, L, T);
  const d = g.getImageData(0, 0, L, T).data, Y = (x, y) => { const o = (y * L + x) * 4; return (d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11) / 255; }; let s = 0, n = 0;
  for (let y = 1; y < T - 1; y += 2) for (let x = 0; x + A <= L; x += A) { let c = 0, dir = 0, ref = Y(x, y); for (let k = 1; k < A; k++) { const p = Y(x + k, y); if (dir >= 0 && p < ref - .1) { c++; dir = -1; ref = p; } else if (dir <= 0 && p > ref + .1) { c++; dir = 1; ref = p; } else ref = dir > 0 ? Math.max(ref, p) : dir < 0 ? Math.min(ref, p) : ref; } n++; if (c >= 4) s++; } return s / n < .135;
}

const TONOS = new WeakMap();
function contrasta(logo, fondo) { let H = TONOS.get(logo); if (!H) { const w = 64, h = Math.max(4, Math.round(64 * logo.height / logo.width)), g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(logo, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; H = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) H.push((d[i] * .2126 + d[i + 1] * .7152 + d[i + 2] * .0722) / 255); TONOS.set(logo, H); } const b = luz(fondo); return H.length ? H.filter(x => Math.abs(x - b) > .24).length / H.length : 0; }
function letras(q, t, a, b, y, s, c, { font = ARI, weight = 700, est = 1, al = 'left' } = {}) {
  q.save(); q.font = `${weight} ${s}px ${font}`; q.textBaseline = 'middle'; const m = q.measureText(t).width, w = b - a; let k = est, z = 1; if (m * k > w) { k = Math.max(w / m, est * .72); if (m * k > w) z = w / (m * k); } const W = m * k * z; q.translate(al === 'center' ? (a + b - W) / 2 : a, y); q.scale(k * z, z); q.fillStyle = c; q.fillText(t, 0, 0); q.restore();
}
function titulo(q, e, a, b, { c, logo = true, alto = .82, s = .5, al = 'center', y = .52, ...o } = {}) {
  const { T, logo: i, fondo, game } = e, W = (b - a) * e.L, H = T * alto; if (logo && i) { const k = Math.min(W / i.width, H / i.height), w = i.width * k; if (w > W * .3 && contrasta(i, fondo) > .5) { q.drawImage(i, al === 'left' ? a * e.L : a * e.L + (W - w) / 2, (T - i.height * k) / 2, w, i.height * k); return true; } }
  letras(q, o.may ? game.title.toUpperCase() : game.title, a * e.L, b * e.L, T * y, T * s, c || tinta(fondo), { ...o, al }); return false;
}

export function lomo(q, L, T, game, { foto, ...o }) { q.imageSmoothingQuality = 'high'; if (foto) return escaneo(q, L, T, foto); canto(q, { L, T, game, ...o }, titulo); }
