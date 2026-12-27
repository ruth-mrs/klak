import { sysName } from './data.js';
import { mix, lettering, drawArt, tint, wash, discTitle, artIn, fullArt } from './art.js';
import { texto } from './marks.js';
const TAU = Math.PI * 2, F = { font: '"Chakra Petch",sans-serif' };
const color = (art, game) => { const c = tint(art, game); return c[0] === '#' && c.length === 7 ? c : '#5b606c'; };
const oscuro = c => mix(c, '#0d0f16', .74), vivo = c => mix(c, '#ffffff', .18);
function rayas(g, x, y, h, c) { g.fillStyle = c; let X = x; for (const k of [.34, .2, .1]) { const w = h * k, d = h * .3; g.beginPath(); g.moveTo(X + d, y); g.lineTo(X + d + w, y); g.lineTo(X + w, y + h); g.lineTo(X, y + h); g.fill(); X += w + h * .14; } return X - x + h * .3; }
const lema = game => [sysName(game), game.year].filter(Boolean).join('  ·  ');

export function etiqueta(g, game, m, { art, art_, strip }) {
  const { w, h, wrap } = m, c = color(art, game), o = oscuro(c), v = vivo(c), ancho = w / h > 2.1; if (wrap) strip(o, '#f4f5f8');
  if (ancho) {
    const b = Math.min(h * .9, w * .24); art_(b, 0, w - b, h, art ? 'logo' : true); g.fillStyle = o; g.fillRect(0, 0, b, h); g.fillStyle = v; g.fillRect(b - h * .03, 0, h * .03, h); rayas(g, b * .16, h * .2, h * .3, v); texto(g, sysName(game), b * .14, h * .7, Math.min(h * .16, 3), '#f4f5f8', { ...F, max: b * .74 }); if (game.year) texto(g, String(game.year), b * .14, h * .87, Math.min(h * .12, 2.3), '#ffffffa8', { ...F, weight: 500 }); return;
  }
  const b = Math.max(h * .13, Math.min(h * .19, 6.4)), y = h - b; art_(0, 0, w, y, art ? 'logo' : true); g.fillStyle = o; g.fillRect(0, y, w, b); g.fillStyle = v; g.fillRect(0, y, w, b * .07); const x = w * .05 + rayas(g, w * .05, y + b * .3, b * .46, v), z = b * .36, t = art ? game.title : lema(game);
  texto(g, t, x, y + b * .55, z, '#f4f5f8', { ...F, max: w * .95 - x }); if (art && w > 34) { g.save(); g.globalAlpha = .86; g.fillStyle = o; const n = sysName(game), s = b * .3; g.font = `700 ${s}px "Chakra Petch",sans-serif`; const W = g.measureText(n).width + s * 1.2; g.beginPath(); g.roundRect(w - W - w * .035, h * .035, W, s * 1.7, s * .4); g.fill(); g.restore(); texto(g, n, w - W - w * .035 + s * .6, h * .035 + s * .9, s, '#fff', F); }
}

export function disco(g, game, m, art, logo) {
  const s = m.w, hueco = /^(psp|gc)$/.test(m.key) ? .155 : .2, C = s / 2, c = color(art, game), o = oscuro(c), v = vivo(c); if (art) wash(g, 0, 0, s, s, game, art); else artIn(g, 0, 0, s, s, game, null, undefined, false);
  g.save(); g.fillStyle = o; g.globalAlpha = .9; g.beginPath(); g.arc(C, C, C * 1.02, Math.PI * .19, Math.PI * .81); g.closePath(); g.fill(); g.globalAlpha = 1; g.restore(); const y = C + C * 1.02 * Math.sin(Math.PI * .19); g.fillStyle = v; g.fillRect(0, y, s, s * .006);
  if (logo) discTitle(g, game, logo, C, s * (.08 + hueco / 2), s * .52, s * hueco * .9); else lettering(g, game.title, s * .22, s * .08, s * .56, s * hueco, game);
  texto(g, sysName(game), C, y + s * .056, s * .036, '#f4f5f8', { ...F, align: 'center', max: s * .6 }); if (game.year) texto(g, String(game.year), C, y + s * .1, s * .026, '#ffffffa8', { ...F, align: 'center', weight: 500 }); rayas(g, C - s * .028, y + s * .126, s * .04, v);
  for (const [r, a] of [[.215, .8], [.226, .35], [.485, .5]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = s * .0025; g.beginPath(); g.arc(C, C, s * r, 0, TAU); g.stroke(); }
}

export function caja(g, W, H, game, S, limpia) {
  const c = color(limpia, game), o = oscuro(c), v = vivo(c), pie = H > W * 1.05, n = sysName(game);
  if (pie) { const b = H * .078; limpia ? fullArt(g, limpia, 0, b, W, H - b) : drawArt(g, 0, b, W, H - b, game); g.fillStyle = o; g.fillRect(0, 0, W, b); g.fillStyle = v; g.fillRect(0, b * .94, W, b * .06); const x = b * .4 + rayas(g, b * .4, b * .28, b * .42, v); texto(g, n, x, b * .5, b * .36, '#f4f5f8', { ...F, max: W * .7 }); if (game.year) texto(g, String(game.year), W - b * .4, b * .5, b * .28, '#ffffffa8', { ...F, align: 'right', weight: 500 }); return; }
  const b = Math.min(W * .09, H * .12); limpia ? fullArt(g, limpia, b, 0, W - b, H) : drawArt(g, b, 0, W - b, H, game); g.fillStyle = o; g.fillRect(0, 0, b, H); g.fillStyle = v; g.fillRect(b * .94, 0, b * .06, H); g.save(); g.translate(b / 2, H - b * .4); g.rotate(-Math.PI / 2); const x = rayas(g, 0, -b * .2, b * .42, v); texto(g, n, x, b * .02, b * .36, '#f4f5f8', { ...F, max: H * .7 }); g.restore();
}
export function canto(q, e, titulo) {
  const { L, T, game, arte } = e, c = color(arte, game), v = vivo(c); e.fondo = oscuro(c); q.fillStyle = e.fondo; q.fillRect(0, 0, L, T); q.fillStyle = v; q.fillRect(0, 0, T * .16, T); const x = T * .42 + rayas(q, T * .42, T * .28, T * .44, v);
  titulo(q, e, x / L, .77 - T * .4 / L, { s: .48, est: .92, c: '#f4f5f8', al: 'left', font: '"Chakra Petch",sans-serif' }); texto(q, sysName(game), L - T * .4, T * .52, T * .3, '#ffffffb0', { ...F, align: 'right', weight: 500, max: L * .2 });
}

const CUIDADOS = ['Guárdalo seco y lejos del calor.', 'No toques los contactos con los dedos.', 'Límpialo solo con un paño suave.'];
export function dorso(g, w, h, kind, color, game, claro) { if (kind === 'codigo') return; const f = claro ? '#26242c' : '#f3f3f1', z = Math.min(2.4, h * .075), y0 = h * .3; texto(g, 'Cuidados', w * .06, h * .15, z * 1.25, f, F); CUIDADOS.forEach((t, i) => texto(g, t, w * .06, y0 + i * z * 1.75, z, f, { weight: 400, max: w * .88 })); g.globalAlpha = .75; texto(g, game.title, w * .06, h - z * 1.7, z, f, { weight: 400, max: w * .88 }); g.globalAlpha = 1; }
