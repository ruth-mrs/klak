import { cabe } from './rotulos.js';
const SANS = 'Arimo,Arial,sans-serif', nada = () => {}, cero = () => 0;
export function texto(g, t, x, y, s, color, { font = SANS, weight = 700, w, max, align = 'left', base = 'middle' } = {}) {
  g.save(); g.font = `${weight} ${s * 10}px ${font}`; g.translate(x, y); g.scale(.1, .1); const m = g.measureText(t).width / 10, k = w && m ? w / m : max && m > max ? max / m : 1; g.scale(k, w ? 1 : k); g.textAlign = align; g.textBaseline = base; g.fillStyle = color; g.fillText(t, 0, 0); g.restore(); return m * k;
}
export function put(g, t, x, y, s, color, o) { return cabe(t) ? texto(g, t, x, y, s, color, o) : 0; }
export function vert(g, t, x, y, s, c, max, down, o = {}) { g.save(); g.translate(x, y); g.rotate(down ? Math.PI / 2 : -Math.PI / 2); put(g, t, 0, 0, s, c, { align: 'center', max, ...o }); g.restore(); }
export { cero as nintendo, nada as oval, nada as snesDots, cero as nesWord, nada as superNes, nada as superFamicom, nada as superNintendo, nada as n64, cero as gbWord, cero as gbColor, cero as gbAdvance, cero as gameboy, nada as dsLogo, cero as code, nada as sealUs, nada as ce, nada as n64Box, nada as sega, nada as megaDrive, nada as psn, nada as psVita, nada as wiiU, nada as ps, nada as gamecube, nada as seal, nada as joycons, nada as switchLogo, nada as sony, nada as swirl, nada as dreamcast, nada as planet, cero as saturn, nada as ps2, cero as playstation2, nada as wii };
export const dsWidth = () => 1;
export const BANDS = ['#ff5a36', '#ff9a3c', '#ffd166', '#f2ead8', '#1fae9d', '#2d5f8b'];
export function bands(g, x, y, w, h, vert) { BANDS.forEach((c, i) => { g.fillStyle = c; vert ? g.fillRect(x + w * i / 6, y, w / 6 + .05, h) : g.fillRect(x, y + h * i / 6, w, h / 6 + .05); }); }
export function klak(g, cx, cy, r, c = '#f4f5f8') {
  g.save(); g.translate(cx, cy); g.scale(r, r); g.fillStyle = '#ff5a36'; g.beginPath(); g.moveTo(-.54, -.3); g.lineTo(-.54, -1.36); g.arcTo(-.54, -1.5, -.4, -1.5, .14); g.lineTo(.28, -1.5); g.lineTo(.54, -1.24); g.lineTo(.54, -.3); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-.35, -1.22, .7, .5, .07); g.fill(); g.strokeStyle = c; g.lineWidth = .24; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-.86, -.66); g.lineTo(-.86, -.12); g.lineTo(.86, -.12); g.lineTo(.86, -.66); g.stroke(); g.restore();
}
export function pad(g, cx, cy, s, c) { g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(cx - s * .55, cy - s * .42); g.lineTo(cx + s * .55, cy - s * .42); g.quadraticCurveTo(cx + s, cy - s * .3, cx + s, cy + s * .5); g.quadraticCurveTo(cx + s * .8, cy + s * .72, cx + s * .46, cy + s * .2); g.lineTo(cx - s * .46, cy + s * .2); g.quadraticCurveTo(cx - s * .8, cy + s * .72, cx - s, cy + s * .5); g.quadraticCurveTo(cx - s, cy - s * .3, cx - s * .55, cy - s * .42); g.fill(); g.restore(); }
