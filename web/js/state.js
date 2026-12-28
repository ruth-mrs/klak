import { $t, hoja } from './idioma.js';
import { DEMO, SYSTEMS, SYS, dress } from './data.js';
import { artOf, escenaOf, stickerOf, lomoOf, clearCovers, olvidaFotos } from './covers.js';
import { mkCanvas, drawArt } from './art.js';
import { labelFromCart, mouldOf, labelFits } from './carts.js';
import { versionOf } from './versiones.js';
import { esBios, tituloDe } from './neogeo.js'; import { DE_SALIDA, vacio } from './estante.js';
import * as F from '../themes/formato.js'; import { vivo } from './color.js';
F.enIdioma($t); export { clearCovers }; export const WALLS = hoja(F.WALLS), PANELS = hoja(F.PANELS), FONTS = hoja(F.FONTS), TITLES = hoja(F.TITLES), WEIGHTS = hoja(F.WEIGHTS), PACKS = hoja(F.PACKS), FOCUS = hoja(F.FOCUS), LAYOUTS = hoja(F.LAYOUTS);

export const native = window.Bifrost || null;
const call = (m, ...a) => { try { return native?.[m]?.(...a); } catch (e) { console.warn(m, e); } };
export { call };

export const solo = (() => { try { return parent !== window && parent.__solo || null; } catch { return null; } })();
const chan = native ? null : new BroadcastChannel('bifrost'), subs = {};
const deliver = m => (subs[m.t] || []).forEach(f => f(m.d));
if (chan) chan.onmessage = e => deliver(e.data);
window.__bus = s => deliver(typeof s === 'string' ? JSON.parse(s) : s);
export const send = (t, d) => { const m = { t, d }; if (solo && !/^pausa/.test(t)) return solo.manda(m, window); chan ? chan.postMessage(m) : call('post', JSON.stringify(m)); };
export const on = (t, f) => { (subs[t] ||= []).push(f); };

const M = (name, dark, accent, accent2, base, alt, o) => ({ name: $t(name), dark, accent, accent2, base, alt: { base: alt[0], accent: alt[1], accent2: alt[2] }, wall: 'seda', panel: 'nube', font: 'moderna', title: '', weight: '', caps: false, space: 0, follow: false, radius: 18, blur: 18, move: true, skin: '', home: '', sound: '', focus: 'anillo', ink: '', paper: '', files: null, src: '', ...o });
export const PRESETS = {
  perla:     M('Perla',      false, '#e0365f', '#2a93cf', '#f2f3f7', ['#111218', '#ff6d8c', '#62c5f0'], { radius: 20 }),
  camaleon:  M('Camaleón',   true,  '#8fa8ff', '#6fd6c8', '#121317', ['#f4f4f6', '#3659d9', '#0f8a7c'], { wall: 'foco', panel: 'cristal', font: 'limpia', follow: true, radius: 18 }),
  obsidiana: M('Obsidiana',  true,  '#ffb224', '#ff7a45', '#000000', ['#f8f6f2', '#a86200', '#c2431b'], { wall: 'foco', panel: 'tono', font: 'ancha', radius: 16 }),
  indigo:    M('Índigo',     true,  '#ab97ff', '#54e0d0', '#17123b', ['#efedfc', '#5a3fd2', '#0c857c'], { panel: 'cristal', font: 'moderna', radius: 22 }),
  cine:      M('Cine',       true,  '#ffffff', '#9ad7ff', '#0b0c10', ['#f3f4f6', '#1b1f29', '#22729c'], { wall: 'arte', panel: 'cristal', font: 'limpia', radius: 14 }),
  aero:      M('Aero',       false, '#0b6fc0', '#5aa81c', '#c6ecfb', ['#06203c', '#6ccbff', '#a6e04e'], { ink: '#0a2338', wall: 'aero', panel: 'gel', font: 'legible', radius: 16, blur: 14, home: 'iconos', sound: 'cristal', focus: 'brillo' }),
  fiordo:    M('Fiordo',     true,  '#93c7e8', '#eabd8e', '#1a2430', ['#e8eef4', '#235f8b', '#96531a'], { wall: 'horizonte', font: 'legible', radius: 16 }),
  sakura:    M('Sakura',     false, '#d1356a', '#e98154', '#fff0f3', ['#241219', '#ff92b3', '#ffb48c'], { wall: 'horizonte', font: 'suave', radius: 26 }),
  menta:     M('Menta',      false, '#0a806c', '#e0653a', '#e8f5f0', ['#0c1e19', '#54d8bb', '#ff9f79'], { wall: 'franjas', panel: 'tono', font: 'moderna', radius: 18 }),
  atardecer: M('Atardecer',  true,  '#ff8d69', '#ffd07a', '#25132e', ['#fff0e7', '#bd4220', '#96680a'], { wall: 'horizonte', panel: 'cristal', font: 'ancha', radius: 20 }),
  editorial: M('Editorial',  false, '#a5341f', '#2c5f64', '#f5efe4', ['#1a1613', '#ff9073', '#92cac6'], { wall: 'grano', panel: 'contorno', font: 'limpia', title: 'libro', focus: 'borde', radius: 5 }),
  voltaje:   M('Voltaje',    true,  '#caff33', '#f4f6ec', '#0c0d0b', ['#eef0e5', '#4b6800', '#24271c'], { wall: 'franjas', panel: 'tono', font: 'grotesca', caps: true, focus: 'borde', radius: 6 }),
  dmg:       M('Verde DMG',  false, '#365418', '#7f2850', '#cbd4a4', ['#151b0e', '#b9d45e', '#eb97b6'], { wall: 'grano', panel: 'tono', font: 'grotesca', title: 'pixel', radius: 7 }),
};
const C = (name, dark, accent, accent2, base, o) => ({ name: $t(name), dark, accent, accent2, base, blur: 16, move: true, focus: 'anillo', panel: 'plano', radius: 12, font: 'redonda', wall: 'liso', ink: '', paper: '', sound: '', files: null, src: '', ...o });
export const CONSOLES = {
  'c-nes':    C('NES',              false, '#b3122a', '#4b494c', '#d3d0cb', { skin: 'nes', wall: 'crt', font: 'neutra', radius: 4, home: 's-mini', sound: 'pixel', focus: 'borde', ink: '#1d1b1e', paper: '#eeece7' }),
  'c-snes':   C('Super Nintendo',   false, '#4b3f9e', '#c8364a', '#cfccda', { skin: 'snes', wall: 'botones', panel: 'relieve', font: 'neutra', radius: 9, home: 's-mini', sound: 'burbuja', focus: 'borde', ink: '#1b1a26', paper: '#f1f0f6' }),
  'c-n64':    C('Nintendo 64',      true,  '#ffd23a', '#2fb45c', '#15182c', { skin: 'n64', wall: 'bloques', panel: 'relieve', radius: 12, home: 's-n64', sound: 'burbuja' }),
  'c-gc':     C('GameCube',         true,  '#b9a7ff', '#3cf27f', '#07070d', { skin: 'gc', wall: 'cubos', panel: 'cristal', font: 'neutra', radius: 10, home: 's-gc', sound: 'cristal', focus: 'borde' }),
  'c-wii':    C('Wii',              false, '#1a9fd4', '#8794a0', '#eceff1', { skin: 'wii', wall: 'lineas', panel: 'perla', radius: 20, home: 'canales', sound: 'canal', ink: '#3d454f', paper: '#ffffff' }),
  'c-switch': C('Nintendo Switch',  false, '#0a7fc4', '#e60012', '#ebebeb', { skin: 'switch', wall: 'liso', font: 'neutra', radius: 3, home: 'fila', sound: 'consola', focus: 'borde', ink: '#2d2d2d', paper: '#ffffff' }),
  'c-gb':     C('Game Boy',         false, '#1f4a1c', '#4c6b1e', '#9caf36', { skin: 'gb', wall: 'lcd', font: 'pixel', radius: 4, home: 's-gb', sound: 'pixel', focus: 'relleno', ink: '#14300f', paper: '#aebf4c' }),
  'c-ds':     C('Nintendo DS',      false, '#2f67c9', '#e0603a', '#f1f2f6', { skin: 'ds', wall: 'cuadros', panel: 'marco', font: 'pixel', radius: 6, home: 's-ds', sound: 'consola', focus: 'esquinas', ink: '#23252d', paper: '#ffffff' }),
  'c-3ds':    C('Nintendo 3DS',     false, '#0c8aa5', '#cf2838', '#e4e6eb', { skin: '3ds', wall: 'crema', panel: 'relieve', radius: 18, home: 's-3ds', sound: 'canal', ink: '#3c414b', paper: '#f7f8fa' }),
  'c-ps1':    C('PlayStation',      true,  '#34cfd6', '#8a5bff', '#1722a8', { skin: 'ps1', wall: 'figuras', panel: 'relieve', font: 'neutra', radius: 5, home: 's-ps1', sound: 'consola', focus: 'borde' }),
  'c-psone':  C('PS one',           false, '#5b2ea6', '#c8102e', '#a9adb8', { skin: 'psone', wall: 'losetas', panel: 'relieve', font: 'neutra', radius: 5, home: 's-psone', sound: 'consola', focus: 'borde', ink: '#17171d', paper: '#d9dce3' }),
  'c-ps2':    C('PlayStation 2',    true,  '#62c4ff', '#7a6bff', '#03040c', { skin: 'ps2', wall: 'niebla', panel: 'cristal', font: 'neutra', radius: 4, home: 's-ps2', sound: 'cristal', focus: 'brillo' }),
  'c-psp':    C('PSP',              true,  '#ffffff', '#ffd37a', '#1a62b0', { skin: 'psp', wall: 'ondas', panel: 'cristal', font: 'neutra', radius: 6, home: 'cruz', sound: 'consola', focus: 'brillo' }),
  'c-md':     C('Mega Drive',       true,  '#ff4a42', '#3f62f0', '#0b1046', { skin: 'md', wall: 'malla', font: 'neutra', radius: 3, home: 's-md', sound: 'consola', focus: 'borde' }),
  'c-saturn': C('Saturn',           true,  '#3cf27f', '#19c9de', '#0a0f38', { skin: 'saturn', wall: 'estrellas', panel: 'cristal', font: 'tecnica', radius: 12, home: 's-saturn', sound: 'cristal', focus: 'brillo' }),
  'c-dc':     C('Dreamcast',        false, '#c9590a', '#2a9fd0', '#d9effa', { skin: 'dc', wall: 'espiral', panel: 'perla', radius: 22, home: 's-dc', sound: 'canal', ink: '#1d3f5c', paper: '#ffffff' }),
};
export const BUILTIN = { ...PRESETS, ...CONSOLES };
export const VIEWS = { carrusel: $t('Carrusel'), vitrina: $t('Destacado'), estante: $t('Estantería'), lomos: $t('Lomos') };

export const BLANCO = { ink: '', paper: '', skin: '', home: '', sound: '', focus: 'anillo', files: null, src: '', title: '', weight: '', caps: false, space: 0, follow: false, alt: null, de: '' };
const BOARD = [{ t: 'seguir', s: 'l' }, { t: 'reloj', s: 'm' }, { t: 'azar', s: 's' }, { t: 'coleccion', s: 's' }, { t: 'consolas', s: 'w' }, { t: 'fav', s: 's', i: 0 }, { t: 'fav', s: 's', i: 1 }, { t: 'recientes', s: 'm' }];
const DEF = () => ({
  v: 7, online: false, theme: { id: 'cine', ...PRESETS.cine }, modo: 'tema', texto: { font: '', title: '', size: 1, weight: '', caps: '', space: null, propia: null }, saved: [], installed: {}, catalogs: [], layout: { view: 'carrusel', cols: 4, names: true, hints: true, real: false, motion: true, fluidez: 'auto', order: 'titulo' },
  sound: { on: true, vol: .5, pack: 'auto', music: true, mvol: .35, noche: 'hora', desde: 22, hasta: 8, suave: .7 }, look: { all: { show: 'cart', wear: 0, yellow: 0 }, sys: {}, game: {} }, pages: [{ items: BOARD }], folders: [], log: {}, name: 'YO', home: { layout: 'auto', cols: 4, rows: 3, icons: 'real', fondo: 'consola', labels: true, greet: true, hide: [], cine: { luces: true, objeto: true, logo: true, pase: true, poster: 'caja', talla: 1, nombres: false } }, dock: { names: true, apps: [] }, apps: { hidden: [], pins: [], bottom: {} },
  ra: { user: '', ids: {}, got: {} }, discord: { server: '', name: '', say: true, done: true, app: '', show: true, art: true }, scrape: { order: 'ss', region: 'eu', user: '' },
  favs: ['n64/mecano-k-7', 'gb/colmena', 'snes/bosque-susurro'], recents: ['snes/bosque-susurro', 'gba/neon-88', 'psx/ciudad-cobalto', 'md/rally-polar', 'gc/nova-errante'], mins: {}, emu: {}, swapAB: false, freeBottom: true, demo: true, consolas: {}, idioma: '', partida: { boton: 'home', oscuro: 0 }, album: [], diario: {}, notas: {}, estante: DE_SALIDA(),
});
const merge = (d, s) => { for (const k in s) d[k] = s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && d[k] && typeof d[k] === 'object' ? merge(d[k], s[k]) : s[k]; return d; };
export function loadProfile() { let raw = null; try { raw = call('loadProfile') || localStorage.getItem('bifrost'); } catch {} try { const s = JSON.parse(raw || '{}'); if (s.v === 1) { for (const k of ['favs', 'recents', 'mins', 'v']) delete s[k]; if (s.look) delete s.look.game; } if ((s.v || 0) < 3 && Object.keys(s).length) { if (s.board) s.pages = [{ items: s.board }]; if (s.sound?.pack === 'burbuja') s.sound.pack = 'auto'; delete s.board; s.v = 3; }
  if (s.v < 4) { if (CONSOLES[s.theme?.id]) s.theme = { id: s.theme.id, ...CONSOLES[s.theme.id] }; s.v = 4; }
  if (s.v < 5) { if (PRESETS[s.theme?.id]) s.theme = { id: s.theme.id, ...PRESETS[s.theme.id] }; s.v = 5; }
  if (s.v < 6) { if (s.home?.icons === 'color') s.home.icons = 'real'; s.v = 6; }
  if (s.v < 7) { const i = s.home?.icons; if (i && i !== 'real') Object.assign(s.home, { icons: 'color', fondo: { acento: 'tema', linea: 'nada' }[i] || 'consola' }); s.v = 7; } const p = merge(DEF(), s); if (s.theme) p.theme = { ...BLANCO, ...s.theme }; if (s.estante?.v === 2 || s.estante?.all?.peg?.length) p.estante = { v: 2, all: { ...vacio(), ...s.estante.all }, sys: s.estante.sys || {} }; if (!Array.isArray(p.pages) || !p.pages.length) p.pages = DEF().pages;
  if (/^c-/.test(p.theme.id) && !CONSOLES[p.theme.id]) p.theme = DEF().theme; if (p.home.layout !== 'auto' && !LAYOUTS[p.home.layout]) p.home.layout = 'auto'; return p; } catch { return DEF(); } }
let timer; export const escribe = p => { clearTimeout(timer); const s = JSON.stringify(p); try { localStorage.setItem('bifrost', s); } catch {} call('saveProfile', s); };
export function saveProfile(p) { clearTimeout(timer); timer = setTimeout(() => { const s = JSON.stringify(p); try { localStorage.setItem('bifrost', s); } catch {} call('saveProfile', s); }, 250); }
export const resetProfile = DEF;

const delCon = (p, sys) => { const id = p.consolas?.[sys], v = id && versionOf(sys, id); return v ? { con: id, ...(v.o.region ? { region: v.o.region } : {}), ...(v.o.mould && !v.o.region ? { mould: v.o.mould } : {}) } : {}; };
export const lookOf = (p, g) => ({ show: 'cart', finish: undefined, labelFinish: g.lf || 'brillo', labelSrc: 'auto', sticker: 'ninguna', stickerName: p.name, online: p.online, ...delCon(p, g.sys), ...p.look.all, ...p.look.sys[g.sys], ...p.look.game[g.id] });

const MOVED = { dreamcast: 'dc', dc: 'dc', saturn: 'saturn', segasaturn: 'saturn', saturnjp: 'saturn', ps2: 'ps2', playstation2: 'ps2', wii: 'wii', wiiu: 'wiiu', nintendowiiu: 'wiiu', ps3: 'ps3', playstation3: 'ps3', ps4: 'ps4', playstation4: 'ps4', psvita: 'psvita', vita: 'psvita', ...Object.fromEntries('sms:mastersystem sms|gg:gamegear gg|mcd:segacd megacd megacdjp|vb:virtualboy vb|xbox:xbox|x360:xbox360|neogeo:neogeo|ngpc:ngp neogeopocket ngpc neogeopocketcolor|pce:pcengine tg16 pce turbografx16|ws:wonderswan ws wonderswancolor wsc|lynx:atarilynx lynx|a2600:atari2600|vsmile:vsmile vtechvsmile vsmilemotion'.split('|').flatMap(l => { const [s, k] = l.split(':'); return k.split(' ').map(x => [x, s]); })) };
export function library(p) { let real = []; try { real = JSON.parse(call('library') || '[]'); } catch {} for (const g of real) if (g.sys === 'otro') g.sys = MOVED[(g.folder || '').toLowerCase().replace(/[^a-z0-9]/g, '')] || g.sys; real = real.filter(g => g.sys !== 'neogeo' || !esBios(g)).map(g => g.sys === 'neogeo' ? tituloDe(g) : g); const list = real.length ? real.map(dress) : p.demo ? DEMO : []; return list.filter(g => SYS[g.sys]); }
export const systemsIn = lib => SYSTEMS.filter(s => lib.some(g => g.sys === s.id));

let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('bifrost', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
export async function putImage(key, blob) { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('img', 'readwrite'); blob ? t.objectStore('img').put(blob, key) : t.objectStore('img').delete(key); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
export async function getImage(key) { try { const d = await db(); return await new Promise(ok => { const r = d.transaction('img').objectStore('img').get(key); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch { return null; } }
const shrink = async (src, max) => { const b = await createImageBitmap(src), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/webp', .9)); };
let picking; on('picked', async () => { try { const b = await (await fetch('/media/picked?' + Date.now())).blob(); picking?.ok(picking.raw ? b : await shrink(b, picking.max)); } catch { picking?.ok(null); } }); on('nopick', () => picking?.ok(null));
export function pickImage(max = 1024) { if (native) return new Promise(ok => { picking = { ok, max }; call('pickImage'); }); return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.oncancel = () => ok(null); i.onchange = async () => { try { ok(await shrink(i.files[0], max)); } catch { ok(null); } }; i.click(); }); }
export function pickFile(accept) { if (native) return new Promise(ok => { picking = { ok, raw: true }; call('pickFile'); }); return new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.oncancel = () => ok(null); i.onchange = () => ok(i.files[0] || null); i.click(); }); }
export const saveFile = async (name, blob) => { if (native) { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return call('saveFile', name, btoa(s)); } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
export async function allImages() { const d = await db(), pide = m => new Promise((ok, no) => { const r = d.transaction('img').objectStore('img')[m](); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), [k, v] = await Promise.all([pide('getAllKeys'), pide('getAll')]); return k.map((x, i) => [x, v[i]]); }
export async function dropImages(prefix) { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('img', 'readwrite'); t.objectStore('img').delete(IDBKeyRange.bound(prefix, prefix + '\uffff')); t.oncomplete = ok; t.onerror = () => no(t.error); }); }
export { shrink };
const lee = async u => { try { const r = await fetch(u); return r.ok ? await createImageBitmap(await r.blob()) : null; } catch { return null; } };
const FOTOS = new Map(); on('library', () => FOTOS.clear()); export const olvidaImagenes = () => { FOTOS.clear(); olvidaFotos(); };
const loadUrl = u => { let p = FOTOS.get(u); if (p) FOTOS.delete(u); else p = lee(u).then(b => { if (!b) FOTOS.delete(u); return b; }); FOTOS.set(u, p); if (FOTOS.size > 24) FOTOS.delete(FOTOS.keys().next().value); return p; };
const scraped = async k => { const b = await getImage(k); return b ? createImageBitmap(b).catch(() => null) : null; };
export async function imagesFor(g, look) {
  const own = async k => { const b = await getImage(k + ':' + g.id); return b ? createImageBitmap(b).catch(() => null) : null; }, isBox = look.show === 'box';
  const auto = look.labelSrc === 'auto'; let [ol, ob, cov, lab, cart] = await Promise.all([look.labelSrc === 'propia' ? own('label') : null, look.ownBox ? own('box') : null, g.cover ? loadUrl(g.cover) : scraped('scr-box:' + g.id), g.label && auto ? loadUrl(g.label) : null, g.cart && !g.label && auto && !isBox ? loadUrl(g.cart) : null]);
  if (cart && !lab) lab = labelFromCart(cart, mouldOf(g, look));
  let again = false; if (auto && !ol && !lab && !isBox) { const b = await scraped('scr-label:' + g.id); if (b) lab = SYS[g.sys].disc || mouldOf(g, look) === 'otro-disco' ? labelFromCart(b, mouldOf(g, look)) : b; }
  if (auto && !ol && !lab && !isBox) { const key = mouldOf(g, look), s = await stickerOf(g, labelFits(key), key, look.online !== false); lab = s.img && s.whole ? labelFromCart(s.img, key) : s.img; again = !!s.retry; }
  const need = isBox ? !ob : !(ol || lab) && look.labelSrc !== 'dibujo', [net, lom] = await Promise.all([need ? artOf(cov ? { ...g, id: g.id + '+' } : g, look.online !== false) : {}, isBox ? lomoOf(g, look.online !== false) : {}]), art = cov || net.box || null;
  return { label: ol || lab, art: look.labelSrc === 'dibujo' ? null : art, logo: look.labelSrc === 'dibujo' && !isBox ? null : net.logo || null, box: ob || art, canto: lom.img || null, retry: net.retry || again || lom.retry };
}
const TONOS = new Map(); on('library', () => TONOS.clear());
export async function colorOf(g) { let c = TONOS.get(g.id); if (c === undefined) { const b = g.cover ? await loadUrl(g.cover) : await scraped('scr-box:' + g.id) || (await artOf(g, false)).box; c = (b && vivo(b)) || SYS[g.sys]?.hue || null; if (b) TONOS.set(g.id, c); } return c; }
export async function escenaDe(g, online) {
  const own = await scraped('hero:' + g.id) || (g.fondo ? await loadUrl(g.fondo) : null); if (own) return { img: own, clase: 'foto' }; if (g.captura) { const c = await loadUrl(g.captura); if (c) return { img: c, clase: 'juego' }; }
  const s = await escenaOf(g, online); if (s.img) return { img: s.img, clase: 'juego' }; const box = g.cover ? await loadUrl(g.cover) : await scraped('scr-box:' + g.id) || (await artOf(g, online)).box; return { img: box || null, clase: box ? 'caja' : 'dibujo', retry: s.retry };
}
export async function wallOf(g, w, h, online) { const hero = await scraped('hero:' + g.id), cov = hero || (g.cover ? await loadUrl(g.cover) : await scraped('scr-box:' + g.id) || (await artOf(g, online)).box), c = mkCanvas(w, h); drawArt(c.getContext('2d'), 0, 0, w, h, g, cov || null, false); return c.toDataURL('image/jpeg', .85); }
