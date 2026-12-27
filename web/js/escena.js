import { drawArt, mkCanvas } from './art.js';

const PORTATIL = new Set(['gb', 'gbc', 'gba', 'vb', 'nds', '3ds', 'gg', 'ngpc', 'ws', 'lynx', 'psp', 'psvita', 'switch', 'switch2']);

const PRUEBA = mkCanvas(16, 9), prueba = PRUEBA.getContext('2d', { willReadFrequently: true });
function atenua(x, W, H, i, ...corte) { prueba.fillRect(0, 0, 16, 9); prueba.drawImage(i, ...corte, 0, 0, 16, 9); const d = prueba.getImageData(0, 0, 16, 9).data; let l = 0; for (let k = 0; k < d.length; k += 4) l += d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; const v = Math.min(.42, Math.max(0, (l / 144 - 88) / 260)); if (v > .01) { x.fillStyle = `rgba(4,5,12,${v.toFixed(3)})`; x.fillRect(0, 0, W, H); } }

export function pintaEscena(c, g, e, W, H, suelta) {
  c.width = W = Math.round(W); c.height = H = Math.round(H); const x = c.getContext('2d'), i = e.img; x.imageSmoothingQuality = 'high'; if (!i) { drawArt(x, 0, 0, W, H, g, null, false); return c; }
  if (e.clase === 'caja') {
    const n = mkCanvas(48, 27), m = n.getContext('2d'), k = Math.max(48 / i.width, 27 / i.height); m.drawImage(i, (48 - i.width * k) / 2, (27 - i.height * k) * .35, i.width * k, i.height * k); x.filter = `blur(${Math.round(W / 26)}px) saturate(1.25)`; x.drawImage(n, -W * .06, -H * .06, W * 1.12, H * 1.12); x.filter = 'none';
    if (suelta) { const q = Math.min(W * .8 / i.width, H * .84 / i.height); x.shadowColor = '#000a'; x.shadowBlur = H * .08; x.shadowOffsetY = H * .02; x.drawImage(i, (W - i.width * q) / 2, (H - i.height * q) / 2, i.width * q, i.height * q); } return c;
  }
  const w = i.width, h = i.height > i.width * 1.15 ? i.height / 2 : i.height, r = e.clase === 'juego' && !PORTATIL.has(g.sys) && w / h < 1.55 ? 4 / 3 : w / h, R = W / H, sw = r > R ? w * R / r : w, sh = r > R ? h : h * r / R, sx = (w - sw) / 2, sy = (h - sh) * (e.clase === 'foto' ? .3 : .5);
  if (w <= 520 && W > w * 1.4) { const k = Math.ceil(W / w), n = mkCanvas(Math.round(sw * k), Math.round(sh * k)), m = n.getContext('2d'); m.imageSmoothingEnabled = false; m.drawImage(i, sx, sy, sw, sh, 0, 0, n.width, n.height); x.drawImage(n, 0, 0, W, H); } else x.drawImage(i, sx, sy, sw, sh, 0, 0, W, H); atenua(x, W, H, i, sx, sy, sw, sh); return c;
}

export function pintaLogo(i, oscuro = true) {
  const K = 160, k = K / Math.max(i.width, i.height), n = mkCanvas(Math.max(1, Math.round(i.width * k)), Math.max(1, Math.round(i.height * k))), m = n.getContext('2d', { willReadFrequently: true }); m.drawImage(i, 0, 0, n.width, n.height); const d = m.getImageData(0, 0, n.width, n.height).data; let a = n.width, b = n.height, p = -1, q = -1, luz = 0, t = 0;
  for (let y = 0; y < n.height; y++) for (let x = 0; x < n.width; x++) { const o = (y * n.width + x) * 4; if (d[o + 3] < 40) continue; if (x < a) a = x; if (x > p) p = x; if (y < b) b = y; if (y > q) q = y; luz += d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11; t++; }
  if (p < 0 || t > n.width * n.height * .97) return null; const X = Math.max(0, a - 1) / k, Y = Math.max(0, b - 1) / k, w = Math.min(i.width - X, (p - a + 3) / k), h = Math.min(i.height - Y, (q - b + 3) / k), e = Math.min(1, 900 / w, 420 / h), borde = oscuro ? luz / t < 74 : luz / t > 200, M = borde ? Math.round(14 * e) + 4 : 0, c = mkCanvas(Math.round(w * e) + M * 2, Math.round(h * e) + M * 2), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (borde) { g.shadowColor = oscuro ? '#ffffffd0' : '#000000b0'; g.shadowBlur = M * .8; for (let z = 0; z < 3; z++) g.drawImage(i, X, Y, w, h, M, M, w * e, h * e); g.shadowBlur = 0; g.shadowColor = 'transparent'; } g.drawImage(i, X, Y, w, h, M, M, w * e, h * e); return c;
}
