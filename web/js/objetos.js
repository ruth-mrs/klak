import { $t } from './idioma.js';
import { T, studio, makeRenderer, apaga, aligera } from './carts.js'; import { Kit, MAT, PI, gloss } from './piezas.js';
import { NIN_SEGA as A } from './mandos.js'; import { OTROS as B } from './mandos-otros.js'; import { ADORNOS } from './adornos.js'; import { MODELS } from './consoles.js'; import { VERSIONES, montaje, versionOf } from './versiones.js'; import { tam } from './moulds.js';
import { SYS, SYSTEMS } from './data.js'; import { getImage, putImage, dropImages } from './state.js'; import { turnos, ligero, respiro } from './ritmo.js'; import { fontsReady } from './art.js';

const TR = { transparent: true, opacity: .74, roughness: .16, clearcoat: 1 }, J = (id, n, i, d) => [id, n, A.joycon, { i, d }];
export const MANDOS = {
  nes: [['', $t('Original'), A.nes]], snes: [['', $t('Europa'), A.snes], ['us', $t('América'), A.snes, { c: '#c9c7cc', d: '#9d9aa3', L: [['X', 0, 1, '#9f9bd6'], ['A', 1, 0, '#4d3f97'], ['B', 0, -1, '#4d3f97'], ['Y', -1, 0, '#9f9bd6']], hondos: 'XY' }], ['jp', $t('Japón'), A.snes, { logo: 'jp' }]],
  n64: [['', $t('Gris'), A.n64], ['negro', $t('Negro'), A.n64, { c: '#1d1d1f', tinta: '#8b8c90' }], ['azul', $t('Azul'), A.n64, { c: '#1f4a9c' }], ['rojo', $t('Rojo'), A.n64, { c: '#b3202a' }], ['verde', $t('Verde'), A.n64, { c: '#1f7f4a' }], ['amarillo', $t('Amarillo'), A.n64, { c: '#e8b51c' }], ['uva', $t('Uva'), A.n64, { c: '#6a4aa8', o: TR, tinta: '#e2dcf2' }]],
  gc: [['', $t('Índigo'), A.gc], ['negro', $t('Negro'), A.gc, { c: '#1c1c1f' }], ['naranja', $t('Naranja'), A.gc, { c: '#e07a1c' }], ['plata', $t('Plata'), A.gc, { c: '#b5b7bd', o: { metalness: .4 } }], ['esmeralda', $t('Turquesa'), A.gc, { c: '#2a9aa0' }]],
  wii: [['', $t('Blanco'), A.wii], ['negro', $t('Negro'), A.wii, { c: '#1d1e21' }], ['rojo', $t('Rojo'), A.wii, { c: '#c0232c' }], ['celeste', $t('Celeste'), A.wii, { c: '#4fb6dc' }]], wiiu: [['', $t('Negro'), A.wiiu]],
  switch: [J('', $t('Azul y rojo'), '#0ab4e0', '#ff4a3a'), J('gris', $t('Gris'), '#6f7277', '#6f7277'), J('verde', $t('Verde y rosa'), '#3bdc5a', '#ff3f8e'), J('naranja', $t('Morado y naranja'), '#a02fd8', '#ffa21c'), J('pastel', $t('Verde y azul pastel'), '#8fe0b8', '#9fd3ee'), J('blanco', $t('Blanco'), '#eceef0', '#eceef0')], switch2: [['', $t('Azul y coral'), A.joycon, { dos: 1, i: '#3fb6e8', d: '#ff6a45' }]],
  md: [['', $t('3 botones'), A.md], ['us', $t('América'), A.md, { gen: 'GENESIS' }], ['6', $t('6 botones'), A.md, { seis: 1 }]], sms: [['', $t('Original'), A.sms]], saturn: [['', $t('Negro'), A.saturn], ['jp', $t('Japón'), A.saturn, { b: 1 }]], dc: [['', $t('Original'), A.dc]],
  psx: [['', 'DualShock', B.dualshock], ['digital', 'Digital', B.dualshock, { palancas: false }]], ps2: [['', $t('Negro'), B.dualshock, { n: 2, c: '#1b1b1e', b: '#2c2d32', st: '#2a2a2e', tinta: '#b9bcc4' }], ['plata', $t('Plata'), B.dualshock, { n: 2, c: '#b9bcc3', b: '#5b5e66', st: '#4b4d54' }]], ps3: [['', $t('Negro'), B.dualshock, { n: 3, c: '#17171a', o: { clearcoat: .4 }, b: '#26262a', st: '#232326', tinta: '#a9adb6' }], ['blanco', $t('Blanco'), B.dualshock, { n: 3, c: '#e9eaec', b: '#5b5e66', st: '#4b4d54' }]], ps4: [['', $t('Negro'), B.ds4], ['blanco', $t('Blanco'), B.ds4, { c: '#e6e7ea' }], ['azul', $t('Azul'), B.ds4, { c: '#1f3f8f' }], ['rojo', $t('Rojo'), B.ds4, { c: '#a81f2a' }]],
  xbox: [['', $t('Negro'), B.xbox]], x360: [['', $t('Blanco'), B.x360], ['negro', $t('Negro'), B.x360, { c: '#202124', negro: 1 }]], pce: [['', $t('Original'), B.pce]], neogeo: [['', $t('Original'), B.neogeo]], a2600: [['', $t('Original'), B.a2600]], vsmile: [['', $t('Naranja'), B.vsmile], ['rosa', $t('Rosa'), B.vsmile, { c: '#f49ac0', p: '#7a3fa8' }]], otro: [['', $t('Original'), B.klak]],
};
const PRESTADO = { mcd: 'md', '32x': 'md', fds: 'nes', 'otro-disco': 'otro' }, dueño = sys => PRESTADO[sys] || sys;
export const autoDe = sys => { const s = dueño(sys); return MANDOS[s] ? { id: 'mando:' + s } : { id: 'consola:' + sys }; };
const consolaDe = (sys, ver) => { const L = VERSIONES[sys] || [], v = ver?.[sys] || ''; return { id: 'consola:' + sys, v: MANDOS[dueño(sys)] ? v : L.find((x, i) => i && x.id !== v)?.id || v }; };
export const real = (o, sys, ver) => o.id === 'mando:auto' ? { ...o, ...autoDe(sys), v: o.vs?.[sys] || (MANDOS[dueño(sys)] ? '' : ver?.[sys] || '') } : o.id === 'consola:auto' ? { ...o, ...consolaDe(sys, ver) } : o;
const parte = id => { const i = id.indexOf(':'); return i < 0 ? ['adorno', id] : [id.slice(0, i), id.slice(i + 1)]; };
export const existe = o => { const [t, k] = parte(o.id); return k === 'auto' || (t === 'mando' ? !!MANDOS[k] : t === 'consola' ? !!SYS[k] : !!ADORNOS[k]); };
export const nombre = o => { const [t, k] = parte(o.id); return o.id === 'mando:auto' ? $t('Mando de cada consola') : o.id === 'consola:auto' ? $t('La consola de los juegos') : t === 'mando' ? (k === 'otro' ? $t('Mando Klak') : $t('Mando de {0}', SYS[k].name)) : t === 'consola' ? SYS[k].name : ADORNOS[k]?.[0] || ''; };
export const opciones = o => { const [t, k] = parte(o.id); return k === 'auto' ? {} : t === 'mando' ? { v: MANDOS[k].map(x => [x[0], x[1]]) } : t === 'consola' ? { v: (VERSIONES[k] || []).map((x, i) => [i ? x.id : '', x.name]) } : ADORNOS[k][2]; };
export const GRUPOS = () => [[$t('Mandos'), ['mando:auto', ...SYSTEMS.map(s => s.id).filter(s => MANDOS[s]).map(s => 'mando:' + s)]], [$t('Adornos'), Object.keys(ADORNOS)], [$t('Consolas en miniatura'), ['consola:auto', ...SYSTEMS.map(s => 'consola:' + s.id)]]];

function monta(k, o, foto) {
  const [t, id] = parte(o.id); if (t === 'adorno') { const [, f, q] = ADORNOS[id]; return { giro: -.3, cae: .13, ...f(k, { c: o.c || q.c?.[0], t: o.t ?? q.t, foto }) }; }
  if (t === 'consola') { const mo = versionOf(id, o.v)?.o.mould || SYS[id].mould || id, v = montaje(id, o.v, mo), m = v.o.m || (MODELS[mo] ? mo : MODELS[id] ? id : 'otro'), c = MODELS[m](k, tam(mo), v.o); c.mini = true; return { giro: c.hand ? -.2 : -.42, cae: c.hand ? .08 : .3, ...c }; }
  const L = MANDOS[id], [, , f, op] = L.find(x => x[0] === (o.v || '')) || L[0], pieza = k.group(0, 0, 0), en = k.at; k.at = pieza; const d = f(k, op); k.at = en; pieza.rotation.x = d.pata === 2 ? -PI / 2 : -(d.lean || .2); return { giro: d.pata === 2 ? -.5 : -.3, cae: d.pata === 2 ? .36 : .1, pieza, peana: !d.pata || d.pata === 1, ...d };
}
function prepara(k, d) {
  while (k.jobs.length) k.sigue(); d.open?.(0, 0); d.entra?.(0); d.unfold?.(1); k.lit?.(1); k.screens?.forEach(m => { m.opacity = 1; });
  if (d.peana) { const b = new T.Box3().setFromObject(d.pieza), w = Math.min(120, (b.max.x - b.min.x) * .46), z = (b.min.z + b.max.z) / 2 - 4; d.pieza.position.y -= b.min.y - 9; const N = gloss('#17181c'); k.box(w, 5, 52, 0, 2.5, z, N, 2); const p = k.box(w * .34, 60, 3, 0, 32, z - 16, N, 1.4); p.rotation.x = -(d.lean || .2); while (k.jobs.length) k.sigue(); }
  const b = new T.Box3().setFromObject(k.root); k.root.position.y -= b.min.y;
}

const VER = 'obj:2:'; let S = null, ocio = 0, cola = Promise.resolve(); const memoria = new Map(), pedidas = new Map();
export const claveObj = o => VER + [o.id, o.v || '', o.c || '', o.t ?? '', o.f || '', o.g || 0, ligero() ? 'l' : ''].join('|');
export const olvidaObjetos = () => { memoria.clear(); return dropImages('obj:').catch(() => 0); };
function estudio() {
  clearTimeout(ocio); if (S) return S; const px = ligero() ? 380 : 620, c = document.createElement('canvas'), r = makeRenderer(c, 1, 2); r.setSize(px, px, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; const scene = new T.Scene(); scene.environment = studio(r); scene.environmentIntensity = .84;
  const sol = new T.DirectionalLight('#fff7ec', 1.75), f = new T.DirectionalLight('#dfeaff', .55); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -.0006; sol.shadow.normalBias = .7; scene.add(sol, sol.target, f, f.target); return S = { px, c, r, scene, sol, f, cam: new T.PerspectiveCamera(12, 1, 10, 9000) };
}
const cierra = () => { if (!S) return; apaga(S.r); S = null; };
async function fotografia(o) {
  await fontsReady(); const foto = o.f ? await getImage(o.f).then(b => b && createImageBitmap(b)).catch(() => null) : null, turno = turnos(10), k = new Kit(), { px, c, r, scene, sol, f, cam } = estudio(), d = monta(k, o, foto); while (k.jobs.length) { k.sigue(); await turno(); } prepara(k, d); await turno();
  const eje = new T.Group(); eje.add(k.root); eje.rotation.y = d.giro * ({ '-1': -1, 1: .04, 2: 1.9 }[o.g] ?? 1); scene.add(eje); eje.updateMatrixWorld(true); const b = new T.Box3().setFromObject(eje), m = b.getCenter(new T.Vector3()), R = b.getSize(new T.Vector3()).length() / 2, D = R / Math.sin(6 * PI / 180) * .92, a = d.cae;
  cam.position.set(0, m.y + D * Math.sin(a), D * Math.cos(a)).add(new T.Vector3(m.x, 0, m.z)); cam.lookAt(m); cam.near = Math.max(1, D - R * 2); cam.far = D + R * 2; cam.updateProjectionMatrix(); sol.position.copy(m).add(new T.Vector3(-R * .9, R * 1.9, R * 1.8)); sol.target.position.copy(m); f.position.copy(m).add(new T.Vector3(R * 2, R * .5, R * 1.5)); f.target.position.copy(m); const s = sol.shadow.camera; s.left = s.bottom = -R; s.right = s.top = R; s.near = .1; s.far = R * 6; s.updateProjectionMatrix();
  aligera(eje); await r.compileAsync(eje, cam, scene); await turno(); r.render(scene, cam);
  const n = document.createElement('canvas'); n.width = n.height = px; const g = n.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, px, px); const P = g.getImageData(0, 0, px, px).data; let x0 = px, y0 = px, x1 = 0, y1 = 0; for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) if (P[(y * px + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(px, x1 + 2); y1 = Math.min(px, y1 + 1); const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(n, x0, y0, w, h, 0, 0, w, h); const mm = 2 * D * Math.tan(6 * PI / 180) / px;
  eje.removeFromParent(); const guarda = new Set(MAT.values()); eje.traverse(x => { if (!x.isMesh) return; x.geometry.dispose(); for (const y of [x.material].flat()) if (!guarda.has(y)) { y.map?.dispose(); y.normalMap?.dispose(); y.dispose(); } }); foto?.close?.(); return { img: q, w: w * mm, h: h * mm, brillo: d.brillo || '', alto: d.alto || 0, mini: d.mini ? 1 : 0 };
}
export function recorte(o) {
  const id = claveObj(o), ya = memoria.get(id) || pedidas.get(id); if (ya) return ya instanceof Promise ? ya : Promise.resolve(ya);
  const p = (async () => { const g = await getImage(id); if (g?.b) { const b = await createImageBitmap(g.b).catch(() => null); if (b) { const img = document.createElement('canvas'); img.width = b.width; img.height = b.height; img.getContext('2d').drawImage(b, 0, 0); b.close(); return { ...g, b: null, img }; } /* en un lienzo: WebGL pone del revés los ImageBitmap */ }
    const turno = cola; let libre; cola = new Promise(r => { libre = r; }); await turno; try { const r = await fotografia(o); r.img.toBlob(b => b && putImage(id, { ...r, img: null, b }).catch(() => 0), 'image/webp', .94); return r; } finally { libre(); clearTimeout(ocio); ocio = setTimeout(cierra, 6000); await respiro(); } })();
  pedidas.set(id, p); p.then(r => { memoria.set(id, r); if (memoria.size > 28) memoria.delete(memoria.keys().next().value); }, e => console.error($t('Objeto sin montar'), o.id, e)).finally(() => pedidas.delete(id)); return p;
}
