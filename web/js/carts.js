import * as T from '../vendor/three/three.module.js';
import { SYS, folderOf, cajaDe, plasticoDe } from './data.js';
import { drawLabel, drawBox, drawDorso, drawBack, drawSticker, drawUmd, drawPcb, mkCanvas, mix, lum } from './art.js';
import { gastaPlastico, amarillo, rayasDisco, rayasTapa } from './desgaste.js';
import { mould, reliefMaps, slab, rr, asHole, face, flip, tira, olvidaMoldes } from './moulds.js'; import { ligero, chocan } from './ritmo.js';
import { CORTES } from './moldes.js';
import { metalDe, difracta } from './metal.js';

const PI = Math.PI;
let grain, sparkle;
function noiseTex(n, blur, strength) { const c = mkCanvas(n, n), g = c.getContext('2d'), I = g.createImageData(n, n), H = new Float32Array(n * n).map(() => Math.random()); const at = (x, y) => H[((y + n) % n) * n + (x + n) % n]; const S = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, k = 0; for (let j = -blur; j <= blur; j++) for (let i = -blur; i <= blur; i++) { s += at(x + i, y + j); k++; } S[y * n + x] = s / k; } const q = (x, y) => S[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (q(x + 1, y) - q(x - 1, y)) * strength, dy = (q(x, y + 1) - q(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), o = (y * n + x) * 4; I.data[o] = (-dx / l * .5 + .5) * 255; I.data[o + 1] = (dy / l * .5 + .5) * 255; I.data[o + 2] = (1 / l * .5 + .5) * 255; I.data[o + 3] = 255; } g.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; }
function textures() {
  if (grain) return; grain = noiseTex(128, 1, 1.6); grain.repeat.set(.085, .085); sparkle = noiseTex(128, 0, 3.2); sparkle.repeat.set(.05, .05);
}
function holo(mat, strength, scale) {
  mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float hf=dot(normalize(vViewPosition),normal); float hp=(1.-hf)*5.+(vViewPosition.x+vViewPosition.y)*${scale.toFixed(3)}; vec3 hc=.5+.5*cos(6.2831*(hp+vec3(0.,.33,.67))); outgoingLight=mix(outgoingLight,outgoingLight*(.55+hc*.9)+hc*.16,${strength.toFixed(2)});\n#include <opaque_fragment>`); };
  mat.customProgramCacheKey = () => 'holo' + strength + scale; return mat;
}
export const FINISHES = { original: 'Original', satinado: 'Satinado', brillante: 'Brillante', translucido: 'Translúcido', metalico: 'Metálico', purpurina: 'Purpurina', holografico: 'Holográfico' };
export const LABEL_FINISHES = { brillo: 'Brillo', mate: 'Mate', foil: 'Metalizada', holo: 'Holográfica' };
const FIX = new Map(), fixed = (k, f) => FIX.get(k) || FIX.set(k, f()).get(k);
const MATS = new Map(), keep = (k, f) => { let m = MATS.get(k); if (m) { MATS.delete(k); MATS.set(k, m); return m; } m = f(); MATS.set(k, m); if (MATS.size > 260) { const [o, x] = MATS.entries().next().value; x.dispose(); MATS.delete(o); } return m; };
const satOf = c => { const h = {}; new T.Color(c).getHSL(h, T.SRGBColorSpace); return h.s * (1 - Math.abs(h.l * 2 - 1)); };
function shellMat(color, finish, yellow, M, key, side, uso = 0, sem = '') {
  if (yellow || uso) return usado(color, finish, yellow, M, key, side, uso, sem); textures(); return keep([color, finish, yellow, key, side].join(), () => {
    const c = color, R = key && reliefMaps(key, M, side, finish === 'purpurina' ? 'escamas' : ['original', 'metalico'].includes(finish) ? 'fino' : 'liso');
    const base = { color: c, normalMap: R ? R.normal : grain, normalScale: R ? new T.Vector2(1, 1) : new T.Vector2(.2, .2), roughness: .56, metalness: 0, envMapIntensity: .95, ...(R ? { map: R.ao } : {}) }, soft = n => R ? {} : { normalScale: new T.Vector2(n, n) }, none = R ? {} : { normalMap: null }, coat = r => ({ clearcoat: 1, clearcoatRoughness: r, ...(R ? { clearcoatNormalMap: R.normal } : {}) });
    const m = new T.MeshPhysicalMaterial({
      original: base, satinado: { ...base, roughness: .36, ...soft(.08) }, brillante: { ...base, ...none, roughness: .22, ...coat(.05) },
      translucido: { ...base, ...none, roughness: .2, transparent: true, opacity: Math.min(.8, .24 + (1 - lum(c)) * .4 + satOf(c) * .36), side: R ? T.FrontSide : T.DoubleSide, ...coat(.08), clearcoat: .5, envMapIntensity: .95 },
      metalico: { ...base, color: mix(c, '#ffffff', .1), metalness: .66, roughness: .4, ...soft(.12), envMapIntensity: 1.5 }, purpurina: { ...base, ...(R ? {} : { normalMap: sparkle, normalScale: new T.Vector2(1.1, 1.1) }), color: mix(c, '#ffffff', .14), metalness: .55, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.5 },
      holografico: { ...base, ...none, metalness: .75, roughness: .24, envMapIntensity: 1.2 },
    }[finish] || base); if (finish === 'holografico') holo(m, .85, .35); return m;
  });
}
const USADOS = new Map(), quarto = id => [...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) & 3;
function usado(color, finish, yellow, M, key, side, uso, sem) {
  const id = [color, finish, yellow, key, side, uso, sem].join(); let m = USADOS.get(id); if (m) { USADOS.delete(id); USADOS.set(id, m); return m; }
  m = shellMat(color, finish, 0, M, key, side).clone(); if (finish === 'holografico') holo(m, .85, .35); const R = key && reliefMaps(key, M, side, finish === 'purpurina' ? 'escamas' : ['original', 'metalico'].includes(finish) ? 'fino' : 'liso'), [c, s] = gastaPlastico('#' + m.color.getHexString(), uso, yellow, [key, side, sem].join(), { ao: R ? R.ao.image : null }), S = new T.CanvasTexture(s); m.map = tex(c); m.roughnessMap = S; S.anisotropy = 4; m.color.set('#ffffff'); m.roughness = Math.min(1, m.roughness / .56 + uso * .12);
  if (m.clearcoat) { m.clearcoat *= 1 - uso * .4; m.clearcoatRoughness += uso * .16; } if (!R) for (const t of [m.map, S]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / 64, 1 / 64); }
  USADOS.set(id, m); if (USADOS.size > 15) { const [o, x] = USADOS.entries().next().value; x.map.dispose(); x.roughnessMap.dispose(); x.dispose(); USADOS.delete(o); } return m;
}
const metal = (k, color, r) => fixed(k, () => new T.MeshStandardMaterial({ color, metalness: 1, roughness: r, side: T.DoubleSide }));
const PART = { gold: () => fixed('gold', () => new T.MeshStandardMaterial({ color: '#e9b553', metalness: .7, roughness: .4 })), steel: () => metal('steel', '#b9bdc4', .32), copper: () => metal('copper', '#9a7350', .4), dark: () => fixed('dark', () => new T.MeshStandardMaterial({ color: '#0d0e11', roughness: .85 })), pcb: () => fixed('pcb', () => new T.MeshStandardMaterial({ color: '#1d6b43', roughness: .45 })), base: () => fixed('base', () => new T.MeshPhysicalMaterial({ color: '#1a1a1d', roughness: .5, clearcoat: .2, clearcoatRoughness: .5 })) };
const acrylic = () => fixed('acrylic', () => new T.MeshPhysicalMaterial({ color: '#f3f7fb', transparent: true, opacity: .2, roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.7, depthWrite: false }));
const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function labelMat(map, finish, cut, uso) {
  const m = new T.MeshPhysicalMaterial({ map, roughness: finish === 'mate' ? .82 : .38, clearcoat: finish === 'mate' ? 0 : .6, clearcoatRoughness: .12, metalness: finish === 'holo' ? .25 : finish === 'foil' ? .5 : 0, envMapIntensity: finish === 'foil' ? 1.7 : .8, alphaTest: cut ? .5 : 0 }); if (finish === 'holo') holo(m, .7, .22); if (finish === 'foil') { m.roughness = .3; holo(m, .3, .1); } return conUso(m, uso, .38);
}

function conUso(m, uso, base) { if (!uso) return m; const t = new T.CanvasTexture(uso); t.anisotropy = 4; m.roughnessMap = m.clearcoatMap = m.bumpMap = t; m.roughness = Math.min(1.6, m.roughness / base); m.bumpScale = .9; m.addEventListener('dispose', () => t.dispose()); return m; }

function aMetal(lt, lm, img, key, px, holo) { const X = metalDe(img, key, px ? 256 : 640), c = lt.image; if (X.espejo) { const q = c.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.drawImage(X.plata, 0, 0, c.width, c.height); q.restore(); } const t = new T.CanvasTexture(X.mapa); t.anisotropy = 4; lm.metalnessMap = lm.roughnessMap = t; lm.metalness = lm.roughness = 1; lm.envMapIntensity = 1.15; if (!holo) { lm.clearcoat = .35; difracta(lm, .68); } return t; }

const add = (grp, geo, mat, order) => { const m = new T.Mesh(geo, mat); if (order) m.renderOrder = order; grp.add(m); return m; };
export function mouldOf(g, look = {}) {
  const from = `${g.file || ''} ${g.box || ''}`; if (g.sys === 'snes') return (look.region || (/\(USA\)|\(USA, Canada|\(Canada/.test(from) ? 'us' : 'pal')) === 'us' ? 'snes-us' : 'snes';
  if (g.sys === 'pce') return (look.region || (/\(USA\)|\(USA, Canada/.test(from) ? 'us' : 'jp')) === 'us' ? 'pce-us' : 'pce';
  if (g.sys === 'otro') return /^otro/.test(look.mould) ? look.mould : folderOf(g)?.disc || /\.(cue|chd|iso|cso|gdi|cdi|m3u|rvz|wbfs)$/i.test(g.path || g.file || '') ? 'otro-disco' : 'otro';
  if (g.sys === 'nes') return look.mould === 'famicom' || (!look.mould && /\(Japan\)/.test(from) && /HVC|FDS/.test(g.code || '')) ? 'famicom' : 'nes'; if (g.sys === 'gbc') return ((/^gb/.test(look.mould) && look.mould) || g.mould || (/GB Compatible/.test(from) ? 'gb' : 'gbc')); return g.sys;
}
const FICHAS = ['#d8202a', '#f08a1c', '#f0cf22', '#17935a', '#2a62c0', '#ecebe6', '#7a2f8f', '#26262a', '#e56a9a', '#5cb6d8'];
const wsc = g => g.sys === 'ws' && (/\.wsc$/i.test(g.path || g.file || decodeURIComponent(g.uri || '')) || !!g.wsc);
export function originalOf(g, look) { const S = SYS[g.sys], k = mouldOf(g, look), dual = g.sys === 'gbc' && k === 'gb'; return { shell: g.shell || (k === 'famicom' ? FICHAS[[...g.title].reduce((a, c) => a + c.charCodeAt(0), 0) % FICHAS.length] : dual ? '#1d1d20' : k === 'snes-us' ? '#8e8b95' : wsc(g) ? '#cfdde8' : S.shell), finish: g.finish || (wsc(g) ? 'translucido' : dual ? 'original' : S.finish || 'original') }; }
export const labelFits = key => { const { w, h, wrap = 0 } = mould(key).meta, near = a => r => Math.abs(Math.log(r / a)) < .13, A = near(w / h), B = near(w / (h + wrap)); return r => A(r) || (wrap && B(r)); };
const RECORTES = new WeakMap();
export function labelFromCart(img, key) { const m = RECORTES.get(img) || new Map(); RECORTES.set(img, m); if (!m.has(key)) m.set(key, recorta(img, key)); return m.get(key); }
function recorta(img, key) {
  const M = mould(key), n = 160, k = n / Math.max(img.width, img.height), c = mkCanvas(Math.max(1, img.width * k), Math.max(1, img.height * k)), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data, at = i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]], bg = at(0), solid = bg[3] > 200; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const p = at(y * c.width + x); if (solid ? Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 40 : p[3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } }
  const C = CORTES[key]; if (C?.entera || x1 - x0 < c.width * .3 || y1 - y0 < c.height * .3) { x0 = y0 = 0; x1 = c.width; y1 = c.height; }
  if (C) {
    const R = C.f((u, v) => at(Math.min(c.height - 1, Math.round(y0 + v * (y1 - y0))) * c.width + Math.min(c.width - 1, Math.round(x0 + u * (x1 - x0))))); if (!R) return null; const { w, h, wrap = 0 } = M.meta, q = 1000 / Math.max(w, h), o = mkCanvas(w * q, h * q), p = o.getContext('2d'), X = u => (x0 + u * (x1 - x0)) / k, Y = v => (y0 + v * (y1 - y0)) / k; p.imageSmoothingQuality = 'high'; p.drawImage(img, X(R[0]), Y(R[1]), X(R[2]) - X(R[0]), Y(R[3]) - Y(R[1]), 0, 0, o.width, o.height); return o;
  }
  M.label.computeBoundingBox(); const { min, max } = M.label.boundingBox, H = M.size[1], [L, W] = M.span || [-M.size[0] / 2, M.size[0]], m = M.disc ? 0 : .012, fx = X => (x0 + (X - L) / W * (x1 - x0)) / k, fy = Y => (y0 + (H / 2 - Y) / H * (y1 - y0)) / k, w = max.x - min.x, h = max.y - min.y, sx = fx(min.x + w * m), sy = fy(max.y - h * m), sw = fx(max.x - w * m) - sx, sh = fy(min.y + h * m) - sy, q = 1000 / Math.max(w, h), o = mkCanvas(w * q, h * q), p = o.getContext('2d', { willReadFrequently: !!M.disc }); p.imageSmoothingQuality = 'high'; p.drawImage(img, sx, sy, sw, sh, 0, 0, o.width, o.height); if (M.disc) hub(p, o.width, M.size[0] / 2 - .9); return o;
}
function hub(p, n, R) {
  const d = p.getImageData(0, 0, n, n), D = d.data, c = n / 2, k = c / R; let end = 0;
  for (let r = 8; r < 23; r += .4) { let s = 0, q = 0, sat = 0; const m = 48; for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2, o = (Math.round(c + Math.sin(a) * r * k) * n + Math.round(c + Math.cos(a) * r * k)) * 4, A = D[o + 3] / 255, [x, y, z] = [0, 1, 2].map(j => D[o + j] * A + 235 * (1 - A)), l = (x + y + z) / 3; s += l; q += l * l; sat += Math.max(x, y, z) - Math.min(x, y, z); } s /= m; if (s > 176 && Math.sqrt(q / m - s * s) < 24 && sat / m < 26) end = r; else if (r - end > 2.2) break; }
  if (end < 9) return; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + .5 - c, y + .5 - c) / k; if (r < end + .6) { const o = (y * n + x) * 4 + 3; D[o] *= .16 + .84 * Math.min(1, Math.max(0, (r - end + .6) / 1.2)); } } p.putImageData(d, 0, 0);
}
export async function previa(game, look, pausa) {
  if (look.show === 'box') return; const key = mouldOf(game, look), M = mould(key), O = originalOf(game, look), color = look.shell || O.shell, finish = look.finish || O.finish, y = look.yellow || 0, uso = look.wear || 0, sem = quarto(game.id); await pausa();
  for (const [k, side] of [['face', 'front'], ['rear', 'back']]) if (M.parts[k]) { shellMat(color, finish, y, M, key, side, uso, sem); await pausa(); }
}
export function buildCart(game, look, imgs = {}, accents = ['#ff4f7b', '#2cc4e0']) {
  const key = mouldOf(game, look), M = mould(key), O = originalOf(game, look), P = M.parts, g = new T.Group(), own = [], color = look.shell || O.shell, finish = look.finish || O.finish, clear = finish === 'translucido', yellow = look.yellow || 0, uso = look.wear || 0, sem = quarto(game.id);
  const lt = tex(drawLabel(game, { ...M.meta, key, disc: M.disc }, { img: imgs.label, art: imgs.art, logo: imgs.logo, wear: look.wear || 0, fy: look.fy, px: imgs.px })), lm = labelMat(lt, look.labelFinish || game.lf || 'brillo', M.meta.wrap, lt.image.uso); own.push(lt, lm); const real = M.disc && imgs.label; if (M.disc && !real && !look.labelFinish) { lm.metalness = key === 'gc' ? .42 : .2; lm.roughness = .32; lm.envMapIntensity = 1.25; } if (real) own.push(aMetal(lt, lm, imgs.label, key, imgs.px, look.labelFinish === 'holo')); add(g, real ? M.whole : M.label, lm, 2);
  if (P.shell) add(g, P.shell, shellMat(color, finish, yellow, null, '', '', uso, sem), clear ? 1 : 0);
  if (P.face) add(g, P.face, shellMat(color, finish, yellow, M, key, 'front', uso, sem), clear ? 1 : 0); if (P.rear) add(g, P.rear, shellMat(color, finish, yellow, M, key, 'back', uso, sem), clear ? 1 : 0);
  if (P.well && !clear) add(g, P.well, PART.dark()); for (const k in PART) if (P[k]) add(g, P[k], PART[k]());
  if (M.disc) add(g, P.clear, fixed('disc' + !!M.darkDisc, () => new T.MeshPhysicalMaterial({ color: M.darkDisc ? '#0c0c12' : '#dfe6ee', roughness: .12, transparent: true, opacity: M.darkDisc ? .93 : .55, clearcoat: 1 })));
  if (M.under) add(g, M.under, fixed('under' + !!M.darkDisc + !!M.umd, () => difracta(new T.MeshPhysicalMaterial({ color: M.darkDisc ? '#0d0d16' : M.umd ? '#b59a5c' : '#c9d0dc', metalness: 1, roughness: .2, clearcoat: 1 }), M.darkDisc ? .3 : .8)));
  if (M.under && uso && !imgs.px) { const t = tex(rayasDisco(uso, game.id)), m = new T.MeshPhysicalMaterial({ map: t, transparent: true, depthWrite: false, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); own.push(t, m); add(g, M.under, m, 3); }
  if (M.umd) { const u = fixed('umd', () => ({ cap: new T.MeshPhysicalMaterial({ map: tex(drawUmd('cap')), roughness: .4, clearcoat: .4 }), marks: new T.MeshStandardMaterial({ map: tex(drawUmd('marks')), transparent: true, roughness: .6 }), side: new T.MeshStandardMaterial({ color: '#eceef0', roughness: .5 }) })); add(g, M.cap, u.cap); add(g, M.capSide, u.side); add(g, M.marks, u.marks, 3); add(g, M.window, acrylic(), 5); add(g, M.shutter, acrylic(), 5); }
  if (M.back && !imgs.px) { const b = M.backMeta, bt = tex(drawBack(b, color, game)), bm = new T.MeshPhysicalMaterial({ map: bt, roughness: .6, transparent: b.kind === 'codigo' }); own.push(bt, bm); add(g, M.back, bm, 2); }
  if (clear && M.inner) { add(g, M.inner.pcb, PART.pcb()); const pm = fixed('pcbmap', () => new T.MeshStandardMaterial({ map: tex(drawPcb()), roughness: .4, metalness: .1 })); add(g, M.inner.pcbA, pm); add(g, M.inner.pcbB, pm); add(g, M.inner.chip, PART.dark()); add(g, M.inner.gold, PART.gold()); if (M.size[1] > 50) add(g, M.inner.battery, PART.steel()); }
  if (look.sticker && look.sticker !== 'ninguna' && !M.disc && !M.umd) { const c = drawSticker(look.sticker, look.stickerName, ...accents), st = tex(c), [W, H] = M.size, s = Math.min(W, H) * .26, sm = new T.MeshPhysicalMaterial({ map: st, transparent: true, roughness: .3, clearcoat: 1 }); own.push(st, sm); const geo = new T.PlaneGeometry(s, s * c.height / c.width, 12, 1).rotateZ(-.22).translate(W * .33, -H * .33, M.z1 + .14); if (M.drop) { const q = geo.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - M.drop(q.getX(i))); geo.computeVertexNormals(); } add(g, geo, sm, 4); own.push(geo); }
  g.userData = { size: M.size, own, disc: !!M.disc }; return g;
}
const BOXGEO = {};
const OLAS = (() => { const arriba = [[42, 53], [83, 25], [125, 9], [167, 1], [208, 0], [250, 4], [292, 14], [333, 26], [375, 22], [417, 9], [458, 1], [500, 0], [542, 1], [583, 9], [625, 22], [667, 26], [708, 14], [750, 4], [792, 0], [833, 0], [875, 9], [917, 25], [958, 53]], lado = [[975, 71], [995, 107], [999, 143], [989, 179], [972, 214], [952, 250], [942, 286], [941, 321], [948, 357], [965, 393], [985, 429], [996, 464]], gira = l => l.map(([x, y]) => [x, 1000 - y]).reverse(); return [[0, 160], [5, 107], [25, 71], ...arriba, ...lado, [1000, 500], ...gira(lado), ...gira(arriba), [25, 929], [5, 893], [0, 840]]; })();
const ondas = (w, h) => new T.Shape(new T.SplineCurve(OLAS.map(([x, y]) => new T.Vector2((x / 1000 - .5) * w, (.5 - y / 1000) * h))).getPoints(200));
function boxOndas(w, h, d) { const z = d / 2, m = 2.6, W = w - m * 2, H = h - m * 2, S = ondas(W, H), sp = d - 5; const marco = ondas(w, h); marco.holes.push(asHole(new T.Shape(ondas(W - 1, H - 1).getPoints(1).reverse()))); return { body: slab(marco, -z, z, .9, 3), core: slab(S, -z + .8, z - .8, .1, 1), front: face(S, z - .72), back: flip(face(espejo(S), z - .72)), spine: face(rr(0, 0, sp, H * .66, .3), W / 2 + .06).rotateY(-PI / 2) }; }
const espejo = s => new T.Shape(s.getPoints(1).map(p => new T.Vector2(-p.x, p.y)).reverse());
const boxGeo = (kind, w, h, d) => { const id = [kind, w, h, d].join(); if (BOXGEO[id]) return BOXGEO[id]; if (kind === 'ondas') return BOXGEO[id] = boxOndas(w, h, d); const z = d / 2, est = kind === 'estuche', jew = kind === 'jewel', i = est ? 3 : jew ? 1.6 : .35, sp = d - (kind === 'carton' ? .8 : 2.6), hinge = 13; return BOXGEO[id] = {
  body: jew ? slab(rr(0, 0, w, h, .8), -z, z, .5, 2) : slab(rr(0, 0, w, h, est ? [1.5, 3.5, 3.5, 1.5] : .3), -z, z, est ? 1.5 : .3, est ? 4 : 1), core: jew ? slab(rr(0, 0, w - 2.4, h - 2.4, .3), -z + 1, z - 1.4, .1, 1) : null,
  front: jew ? face(rr(hinge / 2, 0, w - hinge - 3, h - 3.4, .2), z - 1.2) : face(rr(est ? -1 : 0, 0, w - i * 2, h - i * 2, est ? 1 : .2), z + .05), ribs: jew ? slab(rr(-w / 2 + 7.2, 0, 6, h - 4, .3), z - 1.5, z - .7, .2, 1) : null,
  back: flip(face(rr(0, 0, w - i * 2, h - i * 2, .4), z + .05 - (jew ? 1 : 0))), spine: face(rr(0, 0, sp, h - i * 2, .2), w / 2 + .05).rotateY(-PI / 2), spine2: kind === 'carton' ? face(rr(0, 0, sp, h - i * 2, .2), w / 2 + .05).rotateY(PI / 2) : null, lid: kind === 'carton' ? face(rr(0, 0, w - .8, sp, .2), h / 2 + .05).rotateX(-PI / 2) : null }; };
export function buildBox(game, look, imgs = {}) {
  const im = imgs.box, S = cajaDe(game.sys, im || imgs.art); let [w, h, d] = S.boxSize;
  if (im && S.box === 'carton') { const a = im.width / im.height; if (a > .5 && a < 2) { const A = w * h; h = Math.round(Math.sqrt(A / a)); w = Math.round(h * a); } }
  const own = [], g = new T.Group(), G = boxGeo(S.box, w, h, d), c = drawBox(game, [w, h, d], { img: im, art: imgs.art, logo: imgs.logo, canto: imgs.canto, dorso: imgs.dorso, wear: look.wear || 0, px: imgs.px, lomo: imgs.lomo }), film = S.box === 'carton' ? { roughness: .42, clearcoat: .5, clearcoatRoughness: .25 } : { roughness: .3, clearcoat: 1, clearcoatRoughness: .06 };
  const M = q => { const t = tex(q), m = new T.MeshPhysicalMaterial({ map: t, envMapIntensity: .85, ...film }); conUso(m, q.uso, film.roughness); own.push(t, m); return m; }, front = M(c.front); if (look.labelFinish === 'holo') holo(front, .55, .1);
  if (S.box === 'ondas') { add(g, G.core, fixed('card', () => new T.MeshStandardMaterial({ color: '#cfc6b4', roughness: .85 }))); add(g, G.body, acrylic(), 5); if (look.wear && !imgs.px) { const t = tex(rayasTapa(w, h, look.wear, game.id)), m = new T.MeshPhysicalMaterial({ map: t, transparent: true, depthWrite: false, roughness: .5 }), geo = face(ondas(w - 5, h - 5), d / 2 - .6); own.push(t, m, geo); add(g, geo, m, 6); } }
  else if (S.box === 'jewel') { add(g, G.core, PART.dark()); add(g, G.ribs, fixed('ribs', () => new T.MeshStandardMaterial({ color: '#17181c', roughness: .35 }))); } else add(g, G.body, S.box === 'estuche' ? shellMat(plasticoDe(game, S), 'satinado', 0, null, '', '', look.wear || 0, quarto(game.id)) : fixed('card', () => new T.MeshStandardMaterial({ color: '#cfc6b4', roughness: .85 })));
  add(g, G.front, front, 1); const atras = c.back && add(g, G.back, M(c.back), 1); const sm = M(c.spine); add(g, G.spine, sm, 1); if (G.spine2) add(g, G.spine2, sm, 1); if (G.lid) add(g, G.lid, M(c.lid), 1); if (S.box === 'jewel') { add(g, G.body, acrylic(), 5); if (look.wear && !imgs.px) { const t = tex(rayasTapa(w, h, look.wear, game.id)), m = new T.MeshPhysicalMaterial({ map: t, transparent: true, depthWrite: false, roughness: .5 }), geo = face(rr(0, 0, w - 1.4, h - 1.4, .5), d / 2 + .04); own.push(t, m, geo); add(g, geo, m, 6); } }
  g.userData = { size: [w, h, d], own, dorso: atras && !imgs.dorso && (im || imgs.art) ? img => { atras.material = M(drawDorso(game, [w, h, d], { img, arte: im || imgs.art, wear: look.wear || 0 })); return atras.material.map; } : null }; return g;
}
export function vacia() { for (const M of [MATS, USADOS, FIX]) { tira([...M.values()]); M.clear(); } tira(BOXGEO); for (const k in BOXGEO) delete BOXGEO[k]; grain?.dispose(); sparkle?.dispose(); grain = sparkle = null; olvidaMoldes(); }
export function apaga(r) { const c = r.domElement; r.dispose(); r.forceContextLoss(); c.width = c.height = 1; }
export function aligera(o) { if (ligero()) o.traverse(x => { for (const m of [x.material].flat()) if (m?.clearcoat) { m.clearcoat = 0; m.clearcoatMap = m.clearcoatNormalMap = null; if (m.roughness < .2) m.roughness = .2; } }); return o; }
export const release = g => { g.userData.own?.forEach(x => x.dispose()); g.removeFromParent(); };

export function studio(renderer) {
  const s = new T.Scene(), box = (x, y, z, w, h, d, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float t=normalize(p).y*.5+.5;gl_FragColor=vec4(mix(vec3(.16,.17,.2),vec3(.78,.82,.9),smoothstep(.1,.95,t)),1.);}' })));
  box(-7, 7, 8, 7, 4, .1, '#fff6ea', 7); box(9, 4, 6, 2, 9, .1, '#eaf3ff', 5); box(0, 12, 0, 9, 9, .1, '#ffffff', 3); box(-10, 0, -3, 1.4, 10, .1, '#cfe6ff', 5); box(3, -7, 9, 8, 1, .1, '#ffe6ee', 1.6);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
export function makeRenderer(canvas, dpr, extra) { const choca = chocan(), suave = !extra || !choca; if (canvas.clientWidth) { canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight; } const r = new T.WebGLRenderer({ canvas, antialias: suave, alpha: true, powerPreference: 'high-performance' }); r.extra = suave ? 1 : extra; r.setPixelRatio(dpr * r.extra); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.setClearColor(0, 0); r.debug.checkShaderErrors = false; canvas.addEventListener('webglcontextrestored', () => globalThis.__rehacer?.()); return r; }
export function lights(scene) { const k = new T.DirectionalLight('#fff4e6', 1.7); k.position.set(-3, 5, 6); const f = new T.DirectionalLight('#dfeaff', .7); f.position.set(5, 1, 4); scene.add(k, f); }
export const grainTex = () => { textures(); return grain; };
export { T, slab, rr, asHole }; export const piezas = { shellMat, acrylic, PART, fixed, tex, conUso, add, boxGeo, ondas, quarto };
