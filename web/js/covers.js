import { folderOf } from './data.js'; import { ligero } from './ritmo.js'; import { norm } from './nombres.js'; import { hasPhotos, photosOf, photo, hasBoxes, cajasOf, lomosOf, traserasOf } from './reales.js'; import { sirve, AVISOS } from './lomos.js';
export const REPO = { nes: 'Nintendo_-_Nintendo_Entertainment_System', snes: 'Nintendo_-_Super_Nintendo_Entertainment_System', n64: 'Nintendo_-_Nintendo_64', gb: 'Nintendo_-_Game_Boy', gbc: 'Nintendo_-_Game_Boy_Color', gba: 'Nintendo_-_Game_Boy_Advance', nds: 'Nintendo_-_Nintendo_DS', '3ds': 'Nintendo_-_Nintendo_3DS', md: 'Sega_-_Mega_Drive_-_Genesis', psx: 'Sony_-_PlayStation', gc: 'Nintendo_-_GameCube', psp: 'Sony_-_PlayStation_Portable', dc: 'Sega_-_Dreamcast', saturn: 'Sega_-_Saturn', ps2: 'Sony_-_PlayStation_2', wii: 'Nintendo_-_Wii', wiiu: 'Nintendo_-_Wii_U', ps3: 'Sony_-_PlayStation_3', ps4: 'Sony_-_PlayStation_4', psvita: 'Sony_-_PlayStation_Vita', sms: 'Sega_-_Master_System_-_Mark_III', gg: 'Sega_-_Game_Gear', mcd: 'Sega_-_Mega-CD_-_Sega_CD', pce: 'NEC_-_PC_Engine_-_TurboGrafx_16', neogeo: 'SNK_-_Neo_Geo', ngpc: 'SNK_-_Neo_Geo_Pocket_Color', ws: 'Bandai_-_WonderSwan_Color', a2600: 'Atari_-_2600', lynx: 'Atari_-_Lynx', vb: 'Nintendo_-_Virtual_Boy', vsmile: 'VTech_-_V.Smile', xbox: 'Microsoft_-_Xbox', x360: 'Microsoft_-_Xbox_360', 'ngpc-1': 'SNK_-_Neo_Geo_Pocket', 'ws-1': 'Bandai_-_WonderSwan' };
const RAW = 'https://raw.githubusercontent.com/libretro-thumbnails/', API = 'https://api.github.com/repos/libretro-thumbnails/', BOX = 'Named_Boxarts', LOGO = 'Named_Logos', DAYS = 14 * 864e5;
const ALMACEN = !!(globalThis.caches || globalThis.indexedDB), CAJA = globalThis.parent === globalThis ? 'bifrost-art-1' : 'bifrost-art-2', store = () => globalThis.caches ? caches.open(CAJA) : ARMARIO;
let base; const armario = async (modo, f) => { const db = await (base ||= new Promise((ok, no) => { const q = indexedDB.open('klak-art', 1); q.onupgradeneeded = () => q.result.createObjectStore('a'); q.onsuccess = () => ok(q.result); q.onerror = () => { base = null; no(q.error); }; })); return new Promise((ok, no) => { const q = f(db.transaction('a', modo).objectStore('a')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
const ARMARIO = { match: async u => { const x = await armario('readonly', a => a.get(u)); return x && new Response(x.b, { headers: x.h }); }, put: async (u, r) => { const b = await r.blob(), h = [...r.headers].filter(([k]) => /^(x-|content-type$)/.test(k)); await armario('readwrite', a => a.put({ b, h }, u)); } };
let busy = 0; const wait = []; const slot = async f => { if (busy >= 6) await new Promise(r => wait.push(r)); busy++; try { return await f(); } finally { busy--; wait.shift()?.(); } };
const safe = n => n.replace(/[&*/:`<>?\\|"]/g, '_'), urlOf = (sys, kind, name) => `${RAW}${REPO[sys]}/master/${kind}/${encodeURIComponent(safe(name))}.png`;
const freno = new Map(); export const pausa = () => Math.max(0, ...[...freno.values()].map(t => t - Date.now()));
const pide = async u => { const h = new URL(u).host; if ((freno.get(h) || 0) > Date.now()) throw Object.assign(new Error('En pausa: ' + h), { status: 429 }); const r = await fetch(u, opt()); if (r.status === 429 || (r.status === 403 && h === 'api.github.com')) freno.set(h, Date.now() + Math.min(900, Math.max(15, +r.headers.get('retry-after') || 60)) * 1e3); return r; };
const opt = () => ({ credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000) });
async function fetched(u, online, get) {
  const c = await store(); let r = await c.match(u); if (r?.headers.get('x-vacio')) { if (Date.now() - r.headers.get('x-vacio') < DAYS || !online) return null; r = null; }
  if (!r) { if (!online) return null; r = await slot(get ? () => get(u).then(b => new Response(b), e => { if (e.status === 404) return new Response('', { status: 404 }); throw e; }) : () => pide(u)); if (r.status === 404) { await c.put(u, new Response('', { headers: { 'x-vacio': String(Date.now()) } })); return null; } if (!r.ok) throw new Error('HTTP ' + r.status); await c.put(u, r.clone()); }
  return r.blob();
}
const FROM = new WeakMap(), WEB = new Map();
async function blobOf(sys, kind, name, online, hops = 0) {
  const u = urlOf(sys, kind, name), b = await fetched(u, online); if (!b) return null; FROM.set(b, u); if (b.size < 400) { const t = (await b.text()).trim(); return /\.png$/i.test(t) && hops < 4 ? blobOf(sys, kind, t.split('/').pop().slice(0, -4), online, hops + 1) : null; } return b;
}
const LISTS = new Map();
const listOf = (sys, kind, online) => indexAt(sys + kind, `${API}${REPO[sys]}/git/trees/master:${kind}`, online);
const indexAt = (id, url, online) => { if (!LISTS.has(id)) LISTS.set(id, (async () => { const key = `https://bifrost.invalid/${id}`, c = await store(), hit = await c.match(key); if (hit && (!online || Date.now() - hit.headers.get('x-fecha') < DAYS * 3)) return hit.json(); if (!online) return []; let r; try { r = await slot(() => pide(url)); if (!r.ok) throw new Error('HTTP ' + r.status); } catch (e) { if (hit) return hit.json(); throw e; } const l = (await r.json()).tree.filter(x => x.path.endsWith('.png') && !/\[|\((Beta|Proto|Demo|Sample|Pirate|Hack)/.test(x.path)).map(x => x.path.slice(0, -4)); await c.put(key, new Response(JSON.stringify(l), { headers: { 'x-fecha': String(Date.now()) } })); return l; })().catch(e => { LISTS.delete(id); throw e; })); return LISTS.get(id); };
export { norm };
const RANK = [/Spain/, /Europe/, /World/, /USA/, /Japan/], rank = n => { const i = RANK.findIndex(r => r.test(n)); return (i < 0 ? 9 : i) + (/Rev|Virtual Console|Collection|Promo|Alt|Mini|Switch/.test(n) ? .5 : 0) + n.length / 1000; };
export const pick = (list, name) => { const k = norm(name); return k ? list.filter(n => norm(n) === k).sort((a, b) => rank(a) - rank(b))[0] : null; };
export async function boxesOf(sys, name) { if (REPO[sys + '-1']) { const [a, b] = await Promise.all([edicionesDe(sys, name), edicionesDe(sys + '-1', name)]); return [...a, ...b].slice(0, 18); } return edicionesDe(sys, name); }
async function edicionesDe(sys, name) { if (!REPO[sys]) return []; const k = norm(name), W = String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2), l = await listOf(sys, BOX, true), same = l.filter(n => norm(n) === k), like = same.length > 3 || !W.length ? [] : l.filter(n => !same.includes(n) && W.every(w => n.toLowerCase().includes(w))); return [...same, ...like].sort((a, b) => rank(a) - rank(b)).slice(0, 18).map(n => ({ name: n, url: urlOf(sys, BOX, n) })); }
async function exacto(sys, kind, names, online) { for (const n of names) { const b = n && await blobOf(sys, kind, n, online); if (b) return b; } return null; }
async function find(sys, kind, names, online) { const base = names.filter(Boolean).at(-1), m = base && pick(await listOf(sys, kind, online), base); return m && !names.includes(m) ? blobOf(sys, kind, m, online) : null; }
const abreImagen = async (b, max) => { let i = await createImageBitmap(b); const m = Math.max(i.width, i.height); if (m > max) { const s = await createImageBitmap(i, { resizeWidth: Math.round(i.width * max / m), resizeQuality: 'high' }); i.close(); i = s; } return i; };
let obrero, encargo = 0; const encargos = new Map(), sinObrero = () => { obrero = null; for (const f of encargos.values()) f(null); encargos.clear(); };
function hilo() {
  if (obrero !== undefined) return obrero; try { const u = URL.createObjectURL(new Blob([`const abre=${abreImagen};onmessage=async({data:{n,b,max}})=>{try{const i=await abre(b,max);postMessage({n,i},[i])}catch{postMessage({n})}}`], { type: 'text/javascript' })); obrero = new Worker(u); obrero.onmessage = ({ data: { n, i } }) => { encargos.get(n)?.(i || null); encargos.delete(n); }; obrero.onerror = sinObrero; } catch { obrero = null; }
  return obrero;
}
const bitmap = async (b, max = 1100) => { const h = hilo(), i = h && await new Promise(ok => { encargos.set(++encargo, ok); h.postMessage({ n: encargo, b, max }); }); return i || abreImagen(b, max); };
async function deSwitch(i) {
  const cuadrada = i.width / i.height > .8, g = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true }), rojo = x => { g.drawImage(i, i.width * x, i.height * .02, i.width * .03, i.height * .02, 0, 0, 1, 1); const [r, v, a] = g.getImageData(0, 0, 1, 1).data; return r > 140 && r - Math.max(v, a) > 75; }; if (!cuadrada && rojo(.03) && rojo(.16)) return i;
  if (cuadrada) { const m = Math.round(i.width * .05), c = await createImageBitmap(i, m, m, i.width - m * 2, i.height - m * 2); i.close(); i = c; } i.clean = true; return i;
}
const WIKI = new Set(['switch', 'switch2', 'otro']);
let turn = Promise.resolve(); const gently = f => { const r = turn.then(f); turn = r.catch(() => 0).then(() => new Promise(k => setTimeout(k, 250))); return r; };
async function wikiOf(title, online) {
  const k = norm(title); if (k.length < 3) return null; const c = await store(), key = 'https://bifrost.invalid/wiki/' + k; let hit = await c.match(key); if (hit && online && Date.now() - hit.headers.get('x-fecha') > DAYS * 6) hit = null; let u;
  if (hit) u = await hit.text(); else {
    if (!online) return null; const q = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: title + ' video game', gsrlimit: 5, prop: 'pageimages', piprop: 'original', pilicense: 'any', format: 'json', origin: '*' }), r = await gently(() => pide('https://en.wikipedia.org/w/api.php?' + q)); if (!r.ok) throw new Error('HTTP ' + r.status);
    const P = Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index), same = P.filter(p => { const t = norm(p.title); return t === k || (Math.min(t.length, k.length) >= 6 && (t.includes(k) || k.includes(t))); }), m = same.find(p => norm(p.title) === k) || same[0]; u = (m?.original?.source || '').replace(/\?.*/, ''); if (!/^https:\/\/upload\.wikimedia\.org\/.+\.(png|jpe?g|webp)$/i.test(u)) u = '';
    await c.put(key, new Response(u, { headers: { 'x-fecha': String(Date.now()) } }));
  }
  if (!u) return null; const b = await fetched(u, false) || (online ? await gently(() => fetched(u, true)) : null); if (b) FROM.set(b, u); return b;
}
async function sueltaOf(g, clases, primero, online) {
  const dir = folderOf(g), at = dir?.repo ? 'x-' + dir.key : g.sys; if (dir?.repo) REPO[at] = dir.repo; const D = [at, at + '-1'].filter(d => REPO[d]); if (!D.length) return null;
  const file = (g.file || '').replace(/^.*[\\/]/, '').replace(/\.\w{2,4}$/, ''), names = [...new Set([primero, g.box, file, g.title].filter(Boolean))], k = norm(names.at(-1));
  for (const c of clases) { for (const d of D) { const b = await exacto(d, c, names, online); if (b) return b; } for (const d of D) { const l = k ? (await listOf(d, BOX, online)).filter(n => norm(n) === k && !names.includes(n)).sort((a, b) => rank(a) - rank(b)).slice(0, 4) : [], b = await exacto(d, c, l, online); if (b) return b; } } return null;
}
const guarda1 = (M, max, id, f) => { if (M.has(id)) { const v = M.get(id); M.delete(id); M.set(id, v); return v; } const p = f().catch(() => { M.delete(id); return { retry: true }; }); M.set(id, p); if (M.size > max) M.delete(M.keys().next().value); return p; }, ESCENAS = new Map(), LOGOS = new Map();
export const escenaOf = (g, online = true) => !ALMACEN ? Promise.resolve({}) : guarda1(ESCENAS, ligero() ? 4 : 10, g.id + online, async () => { const b = await sueltaOf(g, ['Named_Snaps', 'Named_Titles'], null, online); return { img: b && await bitmap(b) }; });
export const logoOf = (g, online = true) => !ALMACEN || g.logo === false ? Promise.resolve({}) : guarda1(LOGOS, ligero() ? 8 : 24, g.id + online, async () => { let b = g.sys === 'psp' ? null : await sueltaOf(g, [LOGO], g.logo, online); if (!b) for (const x of (await cajasOf(g)).logo.slice(0, 2)) if (b = await fetched(x.u, online, photo)) break; return { img: b && await bitmap(b) }; });
const MEM = new Map();
export function artOf(g, online = true) {
  const dir = folderOf(g), at = dir?.repo ? 'x-' + dir.key : g.sys, wiki = WIKI.has(g.sys); if (dir?.repo) REPO[at] = dir.repo; if (!(REPO[at] || wiki) || !ALMACEN) return Promise.resolve({}); const id = g.id + online; if (MEM.has(id)) { const v = MEM.get(id); MEM.delete(id); MEM.set(id, v); return v; }
  const file = (g.file || '').replace(/^.*[\\/]/, '').replace(/\.\w{2,4}$/, ''), names = [g.box, file, g.title], p = (async () => { let retry = false; const real = hasBoxes(g) || /\(World/.test(g.box || file) ? await cajasOf(g) : null, /* de las ediciones mundiales, la colección suele tener la carátula japonesa */ get = async (k, l) => { try { let b = null; if (real) for (const x of real[k === BOX ? 'box' : 'logo'].slice(0, 2)) if (b = await fetched(x.u, online, photo)) { FROM.set(b, x.u); break; } l = l.filter(Boolean); const D = [at, at + '-1'].filter(d => REPO[d]); for (const d of D) b ||= await exacto(d, k, l, online); if (!b && !real) for (const x of (await cajasOf(g))[k === BOX ? 'box' : 'logo'].slice(0, 2)) if (b = await fetched(x.u, online, photo)) { FROM.set(b, x.u); break; } for (const d of D) b ||= await find(d, k, l, online); if (b && k === BOX) WEB.set(g.id, FROM.get(b)); const i = b && await bitmap(b); return i && real && wiki && k === BOX ? deSwitch(i) : i; } catch { retry = true; return null; } }; let [box, logo] = REPO[at] || real ? await Promise.all([get(BOX, names), g.sys === 'psp' || g.logo === false ? null : get(LOGO, [g.logo, ...names])]) : [null, null];
    if (wiki && !box) try { const b = await wikiOf(g.title, online); if (b) WEB.set(g.id, FROM.get(b)); box = b && await bitmap(b); if (box) box.clean = true; } catch { retry = true; } if (retry) MEM.delete(id); return { box, logo, retry }; })();
  MEM.set(id, p); if (MEM.size > (ligero() ? 12 : 26)) MEM.delete(MEM.keys().next().value); return p;
}
export const coverNow = g => WEB.get(g.id) || ''; export const coverUrl = async g => { await artOf(g, true); return coverNow(g); };
const ART = 'https://raw.githubusercontent.com/nelynes/slotPlus-art/main/', FOLD = { nes: ['NES'], snes: ['SNES'], n64: ['N64'], gb: ['GB', 'GBC'], gbc: ['GBC', 'GB'], gba: ['GBA'], nds: ['NDS'], md: ['Genesis'] };
export const hasStickers = g => !!FOLD[g.sys] || hasPhotos(g);
async function photoOf(g, online) { for (const p of (await photosOf(g)).slice(0, 3)) { const b = await fetched(p.u, online, photo), i = b && await bitmap(b).catch(() => null); if (i) return i; } return null; }
const DISCS = 'UnluckyForSome/PSX1G1B1C1D', bare = n => norm(n.replace(/ - Dual Shock Ver\.?/i, '')), discNo = n => +(/\((?:Disc|Disco|Disk|CD) ?(\d)/i.exec(n || '')?.[1] || 0);
async function discOf(names, online) {
  const list = await indexAt('discos', `https://api.github.com/repos/${DISCS}/git/trees/main:library%2Fdisc`, online), no = discNo(names.find(n => discNo(n))) || 1;
  for (const n of names) { const same = list.filter(x => bare(x) === bare(n) && (discNo(x) || 1) === no), m = pick(same, n) || same[0], b = m && await fetched(`https://raw.githubusercontent.com/${DISCS}/main/library/disc/${encodeURIComponent(m)}.png`, online); if (b) return createImageBitmap(b); } return null;
}
export const titleKey = n => { let t = n.split(/\s*[([]/)[0].trim().toLowerCase(); for (const a of ['the', 'a', 'an']) { if (t.endsWith(', ' + a)) t = t.slice(0, -a.length - 2); t = t.split(`, ${a} - `).join(' - '); if (t.startsWith(a + ' ')) t = t.slice(a.length + 1); } return t.replace(/[^\p{L}\p{N}]/gu, ''); };
const namesOf = (dir, online) => { if (!LISTS.has('st' + dir)) LISTS.set('st' + dir, (async () => { const key = 'https://bifrost.invalid/st' + dir, c = await store(), hit = await c.match(key); if (hit && (!online || Date.now() - hit.headers.get('x-fecha') < DAYS)) return hit.json(); if (!online) return {}; let j; try { const r = await slot(() => pide(`${ART}names/${dir}.json`)); if (!r.ok) throw new Error('HTTP ' + r.status); j = await r.json(); } catch (e) { if (hit) return hit.json(); throw e; } await c.put(key, new Response(JSON.stringify(j), { headers: { 'x-fecha': String(Date.now()) } })); return j; })().catch(e => { LISTS.delete('st' + dir); throw e; })); return LISTS.get('st' + dir); };
const NEAR = { eu: [/Spain/, /Europe/, /World/, /Australia|United Kingdom/, /France|Germany|Italy|Netherlands|Sweden/, /USA|Canada/], us: [/USA/, /Canada/, /World/, /Europe/, /Australia/], jp: [/Japan/, /Asia|Korea|World/, /USA/] };
export function byRegion(regs, name) { const own = /\(([^)]*)\)/.exec(name || '')?.[1] || '', zone = /Japan|Asia|Korea/.test(own) && !/USA|Europe/.test(own) ? 'jp' : /USA|Canada/.test(own) && !/Europe/.test(own) ? 'us' : 'eu', mine = own.split(/,\s*/).filter(Boolean); const score = r => zone !== 'jp' && /Japan/.test(r) ? 20 : r === own ? 0 : mine.some(x => r.split(/,\s*/).includes(x)) ? 1 : 2 + (i => i < 0 ? 9 : i)(NEAR[zone].findIndex(q => q.test(r))); return Object.keys(regs).sort((a, b) => score(a) - score(b)).map(r => regs[r]); }
const SMEM = new Map();
export function stickerOf(g, fits, tag, online = true) {
  if (!hasStickers(g) || g.st === '0' || !ALMACEN) return Promise.resolve({}); const id = [g.id, tag, online].join('|'); if (SMEM.has(id)) return SMEM.get(id);
  const file = (g.file || (g.box ? '' : g.id) || '').replace(/^.*[\\/]/, '').replace(/\.\w{2,4}$/, ''), p = (async () => { try {
    if (g.sys === 'psx') { const i = await discOf([g.st, g.box, file, g.title].filter(Boolean), online).catch(() => null); if (i) return { img: i, whole: true }; } if (!FOLD[g.sys]) return { img: await photoOf(g, online), whole: true };
    const seen = new Set(), attempt = async names => { for (const n of names) for (const dir of FOLD[g.sys]) { const regs = n && (await namesOf(dir, online))[titleKey(n)]; if (!regs) continue; for (const crc of byRegion(regs, [g.st, g.box, file, n].find(x => /\(/.test(x || ''))).slice(0, 5)) { const u = `${ART}${dir}/support-texture/${crc}.png`; if (seen.has(u)) continue; seen.add(u); const b = await fetched(u, online), i = b && await createImageBitmap(b).catch(() => null); if (!i) continue; if (fits(i.width / i.height)) return i; i.close(); } } return null; };
    const base = [g.st, g.box, file, g.title], moved = base.map(n => n && n.replace(/^(El|La|Los|Las|Le|Les|Der|Die|Das|Il|Lo|Gli|De|Het) (.+?)(?=\s*\(|$)/i, '$2, $1')).filter((n, i) => n && n !== base[i]);
    let img = await attempt([...base, ...moved]); if (!img) { const m = pick(await listOf(g.sys, BOX, online), file || g.title); if (m) img = await attempt([m]); } return { img }; } catch { SMEM.delete(id); return { retry: true }; } })();
  SMEM.set(id, p); if (SMEM.size > 30) SMEM.delete(SMEM.keys().next().value); return p;
}
const LMEM = new Map(), NO = new Set();
export function lomoOf(g, online = true) {
  if (!ALMACEN || g.lomo === '0') return Promise.resolve({}); const id = g.id + online + (g.lomo || ''); if (LMEM.has(id)) { const v = LMEM.get(id); LMEM.delete(id); LMEM.set(id, v); return v; }
  const p = (async () => { try { const L = await lomosOf(g, g.lomo); if (AVISOS.has(g.sys)) L.sort((a, b) => (b.r === 'u') - (a.r === 'u')); /* las cajas americanas llevan el título en todos los cantos */ for (const x of L.slice(0, 4)) { if (NO.has(x.u)) continue; const b = await fetched(x.u, online, photo), i = b && await bitmap(b).catch(() => null); if (!i) continue; if (sirve(g.sys, i)) return { img: i }; NO.add(x.u); i.close(); } return {}; } catch { LMEM.delete(id); return { retry: true }; } })();
  LMEM.set(id, p); if (LMEM.size > (ligero() ? 34 : 70)) LMEM.delete(LMEM.keys().next().value); return p;
}
let ultimas = [];
export function dorsoOf(g, online = true) {
  if (!ALMACEN) return Promise.resolve(null); const id = g.id + online, ya = ultimas.find(x => x[0] === id); if (ya) return ya[1];
  const p = (async () => { try { for (const x of (await traserasOf(g)).slice(0, 2)) { const b = await fetched(x.u, online, photo), i = b && await bitmap(b).catch(() => null); if (i) return i; } } catch { ultimas = ultimas.filter(x => x[0] !== id); } return null; })();
  ultimas = [...ultimas.slice(-5), [id, p]]; return p;
}
export const olvidaFotos = () => { ESCENAS.clear(); LOGOS.clear(); MEM.clear(); LMEM.clear(); SMEM.clear(); };
export const clearCovers = () => { ultimas = []; ESCENAS.clear(); LOGOS.clear(); MEM.clear(); LMEM.clear(); SMEM.clear(); LISTS.clear(); return globalThis.caches ? caches.delete(CAJA) : armario('readwrite', a => a.clear()); };
