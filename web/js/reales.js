import { folderOf } from './data.js'; import { norm } from './nombres.js';
const OWN = new Set(['psx', 'ps2', 'psp', 'gc', 'wii', 'dc', 'saturn', '3ds', 'switch', 'switch2', 'wiiu', 'ps3', 'ps4', 'psvita', 'sms', 'gg', 'mcd', 'pce', 'neogeo', 'ngpc', 'ws', 'a2600', 'lynx', 'vb', 'xbox', 'x360', 'vsmile']), OTHER = new Set(['3do', 'pcenginecd']), HOST = 'https://images.launchbox-app.com/', LIST = new Map(), CAJAS = new Set(['ps4', 'psvita', 'switch', 'switch2', 'x360', 'neogeo', 'vsmile']);
const setOf = g => { const k = g.sys === 'otro' ? folderOf(g)?.key : g.sys; return OWN.has(k) || OTHER.has(k) ? k : ''; };
export const hasPhotos = g => !!setOf(g);
const list = (s, dir = 'fotos') => { const q = dir + '/' + s; if (!LIST.has(q)) LIST.set(q, fetch(`./data/${q}.json`).then(r => r.ok ? r.json() : { v: [], k: {} }).catch(() => { LIST.delete(q); return { v: [], k: {} }; })); return LIST.get(q); };
const ORDER = n => /\((?:[^)]*, ?)?(USA|Canada)/i.test(n) && !/Europe|Spain/i.test(n) ? 'uwesgfij-x' : /\((?:[^)]*, ?)?(Japan|Asia|Korea)/i.test(n) && !/Europe|USA/i.test(n) ? 'jwuesgfi-x' : /\(France/i.test(n) ? 'fewsguij-x' : /\(Germany/i.test(n) ? 'gewsfuij-x' : /\(Italy/i.test(n) ? 'iewsfguj-x' : 'sewugfij-x';
const discNo = n => +(/\((?:Disc|Disco|Disk|CD|DVD) ?(\d)/i.exec(n || '')?.[1] || 1);
function match(d, names) {
  for (const n of names) { const i = d.k[norm(n)]; if (i !== undefined) return d.v[i]; }
  for (const n of names) { const k = norm(n); if (k.length < 12) continue; const hit = Object.keys(d.k).filter(x => x.length >= 12 && (x.endsWith(k) || k.endsWith(x))).sort((a, b) => Math.abs(a.length - k.length) - Math.abs(b.length - k.length))[0]; if (hit) return d.v[d.k[hit]]; } return null;
}
export async function photosOf(g, name) { const s = setOf(g); return s ? elige(await list(s), g, name) : []; }
export const hasBoxes = g => CAJAS.has(g.sys);
export async function cajasOf(g, name) { const s = g.sys === 'otro' ? setOf(g) : g.sys; if (!s || s === 'otro') return { box: [], logo: [] }; const L = elige(await list(s, 'cajas'), g, name); return { box: L.filter(x => x.r !== 'l'), logo: L.filter(x => x.r === 'l') }; }
const SIN = new Set(['vsmile', 'otro']); export async function lomosOf(g, name) { const s = g.sys === 'otro' ? setOf(g) : g.sys; return !s || SIN.has(s) ? [] : elige(await list(s, 'lomos'), g, name); }
export async function traserasOf(g) { const s = g.sys === 'otro' ? setOf(g) : g.sys; return !s || s === 'otro' ? [] : elige(await list(s, 'traseras'), g); }
function elige(d, g, name) {
  const file = (g.file || '').replace(/^.*[\\/]/, '').replace(/\.\w{2,4}$/, ''), names = (name ? [name] : [g.st, g.box, file, g.title]).filter(x => x && x !== '0'), v = match(d, names) || [], tag = [g.box, file].find(x => /\(/.test(x || '')) || '', o = ORDER(tag), no = discNo(file) - 1;
  const L = [...v].map((x, i) => ({ r: x[0], u: HOST + x.slice(1), i, jpg: /jpe?g$/i.test(x) })).sort((a, b) => o.indexOf(a.r) - o.indexOf(b.r) || a.jpg - b.jpg || a.i - b.i);
  if (no > 0 && L.length) { const same = L.filter(x => x.r === L[0].r); if (same[no]) return [same[no], ...L.filter(x => x !== same[no])]; } return L;
}
export const REGION = { s: 'España', e: 'Europa', w: 'Mundial', u: 'América', j: 'Japón', f: 'Francia', g: 'Alemania', i: 'Italia', x: 'Otra', '-': '' };
export const photo = async u => (await import('./net.js')).netImage(u);
