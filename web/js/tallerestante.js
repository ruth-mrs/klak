import { $t, $n, bajo } from './idioma.js';
import { app, N, nav, esc, btn, chips, field, note, link, text, toast, clamp, lrTabs, $, $$ } from './kit.js'; import { icon, sysIcon } from './icons.js'; import { play } from './sfx.js'; import { swatches } from './editor.js';
import { MUEBLES, PAREDES, TONOS, TINTES, FONDOS_VITRINA, LUCES, LISTAS, HUECOS, FILA, PASO, LIBRES, MAXPEG, GROSOR, Y, TECHO, vacio, DE_SALIDA, estanteDe, marcoDe, conPuertas, conFondo, proy, nHuecos, sinPared } from './estante.js';
import { GRUPOS, nombre, opciones, real, recorte, existe } from './objetos.js'; import { GRUPOS_PEGA, PROPIAS, COLORES_TEXTO, nombrePega, hayPega, pegatina } from './pegas.js'; import { retrato } from './mueble.js';
import { pickImage, putImage, getImage, imagesFor, VIEWS } from './state.js'; import { viste } from './aspecto.js'; import { SYS } from './data.js'; import { grafico, respiro } from './ritmo.js';

const copia = x => JSON.parse(JSON.stringify(x)), pasos = []; let donde = null, sel = null, lleva = null, mueve = false, grupo = { cosas: 0, pegas: 0 }, turno = 0, decora = false, pes = 'cosas', ficha = false;
export const editando = () => app.ui.tab === 'taller' && app.ui.sub === 'estante', moviendo = () => mueve && decorando() && !app.ui.modal, decorando = () => decora && editando();
const sis = () => app.cur()?.sys || 'otro', solo1 = () => { const s = sis(); if (donde?.[0] !== s) donde = [s, app.P.estante.sys[s] ? 'sys' : 'all']; return donde[1] === 'sys'; }, actual = () => { const P = app.P.estante; return solo1() && P.sys[sis()] || P.all; };
const tema = () => viste(app.P.theme, app.P);
export function arriba(sys) {
  const ed = editando(), E = ed ? actual() : estanteDe(app.P, sys), peg = E.peg.some(p => p.g) ? E.peg.map(p => p.g ? { ...p, juego: app.byId(p.g) } : p) : E.peg; return { ...E, peg, ver: app.P.consolas, ...(ed ? { sel: sel?.h ?? null } : {}) };
}
export const vista = v => editando() && v !== 'lomos' ? 'estante' : v;

function edita(f, quieto) {
  const P = app.P.estante; if (!quieto) { pasos.push(JSON.stringify(P)); if (pasos.length > 20) pasos.shift(); } if (solo1()) f(P.sys[sis()] ||= copia(P.all)); else f(P.all);
  app.save(); if (quieto) app.pushTop(); else app.render();
}
const marca = () => { pasos.push(JSON.stringify(app.P.estante)); if (pasos.length > 20) pasos.shift(); };
function deshaz() { const s = pasos.pop(); if (!s) return toast($t('No hay nada que deshacer')); app.P.estante = JSON.parse(s); sel = lleva = null; mueve = ficha = false; play('atras'); app.save(); app.render(); }
const lienzo = (t, k) => `<canvas data-${t}="${esc(JSON.stringify(k))}"></canvas>`, vistos = new Map();
const pinta = (c, img, max = 260) => { const e = Math.min(1, max / Math.max(img.width, img.height)); c.width = Math.max(1, Math.round(img.width * e)); c.height = Math.max(1, Math.round(img.height * e)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.classList.add('ya'); };
async function fotoDe(p) { if (p.f) return getImage(p.f).then(b => b && createImageBitmap(b)).catch(() => null); const g = p.id === 'poster' && p.g && app.byId(p.g); if (!g) return null; const i = await imagesFor(g, { show: 'box', labelSrc: 'auto', online: app.P.online }).catch(() => ({})); return i.box || i.art || i.label || null; }
const clave = p => [p.id, p.t, p.c, p.f, p.g].join('|'); async function dibuja(p) { const k = clave(p); let c = vistos.get(k); if (!c) { c = pegatina(p, await fotoDe(p), 1.7).c; vistos.set(k, c); if (vistos.size > 90) vistos.delete(vistos.keys().next().value); } return c; }
const rueda = new Map(), rellena = () => queueMicrotask(async () => {
  const yo = ++turno, t = tema(); for (const e of $$('[data-tira]')) { const k = e.dataset.tira; e.scrollLeft = rueda.get(k) || 0; e.addEventListener('scroll', () => rueda.set(k, e.scrollLeft), { passive: true }); }
  await Promise.all($$('canvas[data-peg]').map(async c => { const i = await dibuja(JSON.parse(c.dataset.peg)); if (!c.isConnected) return; pinta(c, i, 520); const e = c.closest('.peg'); if (e) { const p = JSON.parse(c.dataset.peg); for (const x of [e, e.dataset.v && $(`.mesa [data-p="${e.dataset.v}"]`)]) if (x) coloca(x, p); } }));
  const mue = (async () => { for (const c of $$('canvas[data-mue]')) { if (yo !== turno) return; const [E, w] = JSON.parse(c.dataset.mue), m = await retrato(E, t, w).catch(() => null); if (m && c.isConnected) { c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); c.classList.add('ya'); } } })();
  for (const c of $$('canvas[data-obj]')) { if (yo !== turno) return; if (!c.isConnected) continue; try { const r = await recorte(JSON.parse(c.dataset.obj)); if (c.isConnected) pinta(c, r.img); } catch { c.closest('button')?.classList.add('falla'); } }
  await mue;
});

const PZ = -.1, sitio = (x, y, z = PZ) => { const [a, b] = proy(x, y, z); return [50 + a * 50, 50 - b * 50]; }, UNI = sitio(1, 0, 0)[0] - 50, medida = p => { const c = vistos.get(clave(p)); return c ? [c.width, c.height] : [187, 187]; };
const estilo = p => { const [w, h] = medida(p); return { left: 50 + p.x * 50 + '%', top: 50 - p.y * 50 + '%', width: w / 1.7 * .0092 * (p.k || 1) * UNI + '%', rotate: (p.r || 0) + 'rad', aspectRatio: w + '/' + h }; }, coloca = (e, p) => Object.assign(e.style, estilo(p)), css = p => Object.entries(estilo(p)).map(([k, v]) => (k === 'aspectRatio' ? 'aspect-ratio' : k) + ':' + v).join(';');
function plano(E, fija) {
  const s = sis(), P = E.peg.map((p, i) => [p, i]).filter(([p]) => hayPega(p.id)), dib = d => P.filter(([p]) => !!p.d === d).map(([p, i]) => `<span class="peg ${!fija && sel?.p === i ? 'on' : ''}" ${fija ? '' : `data-v="${i}"`} style="${css(p)}">${lienzo('peg', p)}</span>`).join('');
  let h = `<div class="maq ${fija ? 'quieta' : lleva != null ? 'lleva' : ''} ${!fija && mueve ? 'mueve' : ''}"><canvas class="fon" data-mue="${esc(JSON.stringify([parteDe(E), fija ? 480 : 960]))}"></canvas>${dib(false)}`;
  for (let i = 0; i < HUECOS; i++) {
    const o = E.obj[i], f = i / FILA | 0, y = Y[f] + GROSOR / 2, x = (i % FILA - 2) * PASO, [x0, y0] = sitio(x - PASO * .47, y), [x1, y1] = sitio(x + PASO * .47, (f ? Y[0] : TECHO) - GROSOR / 2 - .06), st = `style="left:${x0}%;width:${x1 - x0}%;top:${y1}%;height:${y0 - y1}%"`, dentro = o && existe(o) ? lienzo('obj', real(o, s, app.P.consolas)) : '';
    if (fija) { if (dentro) h += `<span class="hue con" ${st}>${dentro}</span>`; continue; } const on = sel?.h === i;
    h += `<button class="hue ${o ? 'con' : ''} ${on ? 'on' : ''}" data-h="${i}" aria-label="${o ? esc(nombre(o)) : $t('Hueco {0}, para un juego', i + 1)}" ${st} ${nav('hu-' + i, () => toca(i))}>${dentro || `<i>${on ? icon('mas') : sysIcon(s)}</i>`}</button>`;
  }
  return h + dib(true) + (fija ? '' : P.map(([p, i]) => `<button class="peg toca" data-p="${i}" aria-label="${$t('Pegatina {0}', esc(nombrePega(p)))}" style="${css(p)}" ${nav('pg-' + i, () => tocaPega(i))}></button>`).join('')) + '</div>';
}
function toca(i) {
  app.ui.pick = null; const E = actual(); if (lleva != null && lleva !== i) { const de = lleva; lleva = null; sel = { h: i }; play('encajar'); return edita(e => { const a = e.obj[de], b = e.obj[i]; delete e.obj[de]; delete e.obj[i]; if (a) e.obj[i] = a; if (b) e.obj[de] = b; }); }
  if (lleva === i) lleva = null; else if (app.ui.pad && ficha && sel?.h === i && E.obj[i]) { lleva = i; toast($t('Elige el hueco donde va')); } else { sel = { h: i }; pes = 'cosas'; ficha = !!E.obj[i]; if (ficha) grupo.cosas = Math.max(0, GRUPOS().findIndex(g => g[1].includes(E.obj[i].id))); } mueve = false; app.render();
}
function tocaPega(i) { app.ui.pick = null; lleva = null; if (app.ui.pad && ficha && sel?.p === i) mueve = true; else { sel = { p: i }; pes = 'pegas'; ficha = true; mueve = false; } app.render(); }

const libre = E => [4, 9, 5, 0, 7, 2, 8, 6, 1, 3].find(h => !E.obj[h]), lleno = () => toast($t('Deja al menos {0} huecos para los juegos', LIBRES));
function pone(id, h = sel?.h ?? libre(actual())) { const E = actual(); if (h == null || !E.obj[h] && nHuecos(E) <= LIBRES) return lleno(); sel = { h }; ficha = false; play('encajar'); edita(E => { E.obj[h] = { id }; }); }
const SITIOS = [[0, .5], [-.4, .5], [.4, .5], [-.2, -.25], [.2, -.25], [-.62, -.25], [.62, -.25], [0, .7]];
function pega(id, xy) {
  const E = actual(), n = E.peg.length; if (n >= MAXPEG) return toast($t('No caben más pegatinas')); const [x, y] = xy || SITIOS[n % SITIOS.length]; sel = { p: n }; ficha = id === 'texto' || id === 'poster'; play('encajar');
  edita(E => E.peg.push({ id, x, y, r: +((Math.random() - .5) * .24).toFixed(2), k: .8, ...(id === 'texto' ? { t: $t('Mi rincón') } : id === 'poster' ? { g: app.cur()?.id } : {}) })); if (id === 'foto' || id === 'polaroid') unaFoto((E, k) => { if (E.peg[n]) E.peg[n].f = k; });
}
const quita = (h, p) => { play('atras'); ficha = false; if (h != null) edita(E => { delete E.obj[h]; }); else { sel = null; edita(E => E.peg.splice(p, 1)); } };

let tira = null, saca = null, callado = false; const tope = (v, m = .97) => clamp(v, -m, m), sobre = (e, menos) => $$('.mesa .hue').find(q => { if (q === menos) return false; const R = q.getBoundingClientRect(); return e.clientX > R.left && e.clientX < R.right && e.clientY > R.top && e.clientY < R.bottom; }), cae = (t, d) => { if (d !== t.d) { t.d?.classList.remove('cae'); d?.classList.add('cae'); t.d = d; } };
const calla = () => { callado = true; setTimeout(() => { callado = false; }, 60); };
document.addEventListener('pointerdown', e => {
  callado = false; if (!decorando() || app.ui.modal) return; const z = e.target.closest('.pieza[data-saca]'); if (z && !saca && !tira) { saca = { id: e.pointerId, z, x: e.clientX, y: e.clientY }; return; }
  if (tira?.p != null && tira.id !== e.pointerId && !tira.otro) { tira.otro = { id: e.pointerId, x: e.clientX, y: e.clientY }; const dx = e.clientX - tira.ux, dy = e.clientY - tira.uy; tira.d0 = Math.hypot(dx, dy) || 1; tira.a0 = Math.atan2(dy, dx); tira.k0 = tira.v.k; tira.r0 = tira.v.r; if (!tira.va) { tira.va = true; marca(); } return; }
  const m = e.target.closest('.mesa .maq'), b = m && !tira && e.target.closest('.peg.toca,.hue.con'); if (!b) return; tira = { id: e.pointerId, b, r: m.getBoundingClientRect(), x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, p: b.dataset.p, h: b.dataset.h, va: false, t: 0 }; if (tira.p != null) { const p = actual().peg[tira.p]; tira.x0 = p.x; tira.y0 = p.y; tira.v = { x: p.x, y: p.y, k: p.k || 1, r: p.r || 0 }; }
}, true);
document.addEventListener('pointermove', e => {
  if (saca?.id === e.pointerId) {
    const dx = e.clientX - saca.x, dy = e.clientY - saca.y; if (!saca.g) { if (Math.abs(dx) > 14 && Math.abs(dx) > -dy) { saca = null; return; } if (dy > -14 || -dy < Math.abs(dx)) return; const c = saca.z.querySelector('canvas'), R = c.getBoundingClientRect(), g = saca.g = document.createElement('canvas'); g.width = c.width; g.height = c.height; g.className = 'llevada'; if (c.width) g.getContext('2d').drawImage(c, 0, 0); g.style.width = R.width + 'px'; document.body.append(g); }
    e.preventDefault(); saca.g.style.left = e.clientX + 'px'; saca.g.style.top = e.clientY + 'px'; if (saca.z.dataset.saca === 'cosas') cae(saca, sobre(e)); return;
  }
  if (!tira || e.pointerId !== tira.id && e.pointerId !== tira.otro?.id) return; const { b, r, v } = tira; if (tira.otro?.id === e.pointerId) { tira.otro.x = e.clientX; tira.otro.y = e.clientY; } else { tira.ux = e.clientX; tira.uy = e.clientY; } const dx = tira.ux - tira.x, dy = tira.uy - tira.y;
  if (!tira.va) { if (Math.hypot(dx, dy) < 7) return; tira.va = true; b.classList.add('va'); if (tira.p != null) marca(); lleva = null; } e.preventDefault();
  if (tira.p != null) {
    v.x = tope(tira.x0 + dx / r.width * 2); v.y = tope(tira.y0 - dy / r.height * 2); if (tira.otro) { const ox = tira.otro.x - tira.ux, oy = tira.otro.y - tira.uy; v.k = clamp(tira.k0 * Math.hypot(ox, oy) / tira.d0, .3, 2.4); v.r = tira.r0 + Math.atan2(oy, ox) - tira.a0; }
    const q = { ...actual().peg[tira.p], ...v }; for (const x of $$(`.mesa [data-p="${tira.p}"],.mesa [data-v="${tira.p}"]`)) coloca(x, q); if (performance.now() - tira.t > 45) { tira.t = performance.now(); mide(); }
  } else { b.style.translate = `${dx}px ${dy}px`; cae(tira, sobre(e, b)); }
}, true);
const mide = () => { const { p, v } = tira; edita(E => { const q = E.peg[p]; if (q) Object.assign(q, { x: +v.x.toFixed(3), y: +v.y.toFixed(3), k: +v.k.toFixed(2), r: +v.r.toFixed(3) }); }, true); };
const acaba = e => {
  if (saca?.id === e.pointerId) { const { g, z, d } = saca; saca = null; if (!g) return; g.remove(); calla(); d?.classList.remove('cae'); if (e.type !== 'pointerup') return; const id = z.dataset.id; if (z.dataset.saca === 'cosas') { if (d) pone(id, +d.dataset.h); return; } const r = $('.mesa .maq').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; if (Math.abs(x) < 1 && Math.abs(y) < 1) pega(id, [+tope(x).toFixed(3), +tope(y).toFixed(3)]); return; }
  if (tira?.otro?.id === e.pointerId) { tira.otro = null; return; } if (tira?.id !== e.pointerId) return; const t = tira; if (!t.va) { tira = null; return; } calla(); if (t.p != null) { mide(); tira = null; sel = { p: +t.p }; pes = 'pegas'; play('encajar'); return app.render(); } tira = null; if (t.d && e.type === 'pointerup') { lleva = +t.h; ficha = false; return toca(+t.d.dataset.h); } app.render();
};
document.addEventListener('pointerup', acaba, true); document.addEventListener('pointercancel', acaba, true); document.addEventListener('click', e => { if (callado) { callado = false; e.stopPropagation(); e.preventDefault(); } }, true);

const va = k => { pes = k; app.ui.pick = null; sel = lleva = null; ficha = mueve = false; app.ui.focus = null; play('cambio'); app.render(); };
const sal = () => { app.ui.pick = null; decora = ficha = mueve = false; sel = lleva = null; app.ui.focus = 'es-abre'; play('atras'); app.render(); }, vuelve = () => { ficha = false; play('atras'); app.render(); };
const abre = () => { decora = true; sel = lleva = null; ficha = mueve = false; app.ui.focus = null; play('ok'); app.render(); };
export function teclas() { if (moviendo()) return [['LR', $t('Girar')], ['X', $t('Más grande')], ['Y', $t('Más pequeña')], ['A', $t('Pegar')]]; if (!decorando()) return null; return lleva != null ? [['A', $t('Dejar aquí')], ['B', $t('Cancelar')]] : [['A', $t('Elegir')], ['LR', $t('Pestaña')], ['X', $t('Quitar')], ['Y', $t('Deshacer')], ['B', ficha || sel ? $t('Atrás') : $t('Listo')]]; }
export function press(b) {
  if (moviendo()) {
    const p = sel?.p != null && actual().peg[sel.p]; if (!p || /^(a|b|start)$/.test(b)) { mueve = false; play('encajar'); app.render(); return true; }
    const d = { left: [-.02, 0], right: [.02, 0], up: [0, .035], down: [0, -.035] }[b], f = d ? q => { q.x = +tope(q.x + d[0]).toFixed(3); q.y = +tope(q.y + d[1]).toFixed(3); } : b === 'l' || b === 'r' ? q => { q.r = +((q.r || 0) + (b === 'l' ? -.08 : .08)).toFixed(3); } : b === 'x' || b === 'y' ? q => { q.k = clamp(+((q.k || 1) + (b === 'x' ? .08 : -.08)).toFixed(2), .3, 2.4); } : null; if (!f) return true;
    edita(E => f(E.peg[sel.p]), true); const q = actual().peg[sel.p]; for (const e of $$(`.mesa [data-p="${sel.p}"],.mesa [data-v="${sel.p}"]`)) coloca(e, q); return true;
  }
  if (!decorando() || app.ui.modal) return false;
  if (app.ui.pick && (b === 'b' || b === 'start')) { sinColor(); return true; }
  if (b === 'b' || b === 'start') { if (lleva != null) { lleva = null; play('atras'); app.render(); } else if (ficha) vuelve(); else if (sel) { sel = null; play('atras'); app.render(); } else sal(); return true; }
  if (b === 'l' || b === 'r') { const L = PES.map(x => x[0]); va(L[(L.indexOf(pes) + (b === 'l' ? L.length - 1 : 1)) % L.length]); return true; }
  if (b === 'x') { const m = /^(hu|pg)-(\d+)$/.exec(app.ui.focus), h = m ? m[1] === 'hu' ? +m[2] : null : sel?.h, p = m ? m[1] === 'pg' ? +m[2] : null : sel?.p; if (h != null && actual().obj[h]) quita(h); else if (p != null) quita(null, p); return true; }
  if (b === 'y') { deshaz(); return true; } if (b === 'l2' || b === 'r2') decora = false; return false;
}

async function unaFoto(f) { const b = await pickImage(900); if (!b) return; const k = 'est:' + Date.now().toString(36); await putImage(k, b); edita(E => f(E, k)); }
const PES = [['cosas', $t('Cosas')], ['pegas', $t('Pegatinas')], ['mueble', $t('Mueble')], ['pared', $t('Pared')], ['luz', $t('Luces')]];
let medida0 = ''; const tintas = (...a) => { const h = swatches(...a), i = h.indexOf('<div class="hsl">'); if (i < 0) return h; medida0 = h.slice(i); return h.slice(0, i); };
const dos = (a, b, k = pes, cls = '') => medida0 ? `<div class="uno">${btn('co-ok', $t('Listo'), sinColor, { ic: 'ok' })}<b>${$t('Color a medida')}</b></div><div class="filaE medida">${medida0}</div>` : `<div class="uno">${a}</div><div class="filaE desliza ${cls}" data-tira="${k}">${b}</div>`, gr = (t, h, cls = '') => `<div class="grupoE ${cls}"><small>${t}</small>${h}</div>`;
const sinColor = () => { app.ui.pick = null; play('atras'); app.render(); }, paso = (id, t, v, min, max, st, fmt, set) => { const pon = d => () => { const n = clamp(+(v + d * st).toFixed(3), min, max); if (n === v) return; play('mover'); edita(E => set(E, n)); }; return gr(t, `<div class="paso"><button aria-label="${t}: −" ${nav(id + '-m', pon(-1))}>${icon('menos')}</button><output>${fmt(v)}</output><button aria-label="${t}: +" ${nav(id + '-p', pon(1))}>${icon('mas')}</button></div>`); }, pc = v => Math.round(v * 100) + ' %';
const titulo = (t, sub, bs) => `${btn('fi-ok', '', vuelve, { ic: 'izq', cls: 'sq', aria: $t('Atrás') })}<b>${t}${sub ? `<small>${sub}</small>` : ''}</b>${bs}`;
function deHueco(E, h) {
  const o = E.obj[h], s = sis(), r = real(o, s, app.P.consolas), q = opciones(r), auto = o.id === 'mando:auto', suya = o.id === 'consola:auto', pon = f => edita(E => f(E.obj[h]));
  return dos(titulo(esc(nombre(o)), auto || suya ? $t('ahora, {0}', esc(nombre(r))) : '', btn('ob-cam', $t('Cambiar'), () => { ficha = false; play('cambio'); app.render(); }, { ic: 'giro' }) + btn('ob-mov', lleva === h ? $t('Toca otro hueco') : $t('Mover'), () => { lleva = lleva === h ? null : h; if (lleva != null) { app.ui.focus = 'hu-' + h; toast($t('Elige el hueco donde va')); } app.render(); }, { ic: 'der', cls: lleva === h ? 'on' : '' }) + btn('ob-fue', $t('Quitar'), () => quita(h), { ic: 'papelera' })),
    paso('ob-k', $t('Tamaño'), o.k || 1, .6, 1.5, .1, pc, (E, v) => { E.obj[h].k = v; }) + gr($t('Postura'), chips('ob-g', { 0: $t('De lado'), '-1': $t('Al otro lado'), 1: $t('De frente') }, String(o.g || 0), v => pon(o => { o.g = +v; })))
    + (!suya && q.v?.length > 1 ? gr($t('Versión'), chips('ob-v', Object.fromEntries(q.v), r.v || '', v => pon(o => { if (auto) (o.vs ||= {})[s] = v; else o.v = v; }))) : '') + (q.c?.length ? gr($t('Color'), tintas('ob-c', q.c, o.c || q.c[0], c => pon(o => { o.c = c; }), c => edita(E => { E.obj[h].c = c; }, true))) : '')
    + (q.t != null ? gr($t('Lo que pone'), text('ob-t', '', '', o.t ?? q.t, v => pon(o => { o.t = v.trim() || undefined; }), { max: 14 }), 'escribe') : '') + (q.f ? gr($t('Foto'), btn('ob-f', o.f ? $t('Cambiar la foto') : $t('Poner una foto mía'), () => unaFoto((E, k) => { E.obj[h].f = k; }), { ic: 'foto' })) : ''), 'ficha-' + o.id);
}
function dePega(E, i) {
  const p = E.peg[i], pon = f => edita(E => f(E.peg[i])), g = p.g && app.byId(p.g), otra = () => { if (E.peg.length >= MAXPEG) return toast($t('No caben más pegatinas')); sel = { p: E.peg.length }; edita(E => E.peg.push({ ...copia(p), x: tope(p.x + .12), y: tope(p.y - .1) })); };
  return dos(titulo(esc(nombrePega(p)), '', btn('pg-dup', $t('Otra igual'), otra, { ic: 'mas' }) + (E.peg.length > 1 && i < E.peg.length - 1 ? btn('pg-enc', $t('Encima'), () => { sel = { p: E.peg.length - 1 }; edita(E => E.peg.push(...E.peg.splice(i, 1))); }, { ic: 'sube' }) : '') + btn('pg-fue', $t('Despegar'), () => quita(null, i), { ic: 'papelera' })),
    (p.id === 'texto' || p.id === 'polaroid' ? gr($t('Lo que pone'), text('pg-t', '', '', (p.t || '').replace(/\n/g, ' / '), v => pon(p => { p.t = v.trim().replace(/\s*\/\s*/g, '\n'); }), { max: p.id === 'texto' ? 40 : 18, ph: p.id === 'texto' ? $t('Con / se cambia de línea') : $t('Verano 94') }), 'escribe') : '')
    + (/foto|polaroid/.test(p.id) ? gr($t('Foto'), btn('pg-f', p.f ? $t('Cambiar la foto') : $t('Elegir una foto'), () => unaFoto((E, k) => { E.peg[i].f = k; }), { ic: 'foto' })) : '') + (p.id === 'poster' ? gr($t('Juego del póster'), btn('pg-g', g ? esc(g.title) : $t('Sin elegir'), () => app.openModal('posters'), { ic: 'foto', cls: 'corta' })) : '')
    + paso('pg-k', $t('Tamaño'), p.k || 1, .3, 2.4, .1, pc, (E, v) => { E.peg[i].k = v; }) + paso('pg-r', $t('Inclinación'), Math.round((p.r || 0) * 180 / Math.PI), -180, 180, 5, v => v + '°', (E, v) => { E.peg[i].r = +(v * Math.PI / 180).toFixed(3); })
    + gr($t('Dónde va'), chips('pg-d', { 0: $t('Detrás de los juegos'), 1: conPuertas(E) ? $t('En el cristal') : $t('Delante') }, p.d ? '1' : '0', v => pon(p => { p.d = +v || undefined; }))) + (p.id === 'texto' ? gr($t('Color'), tintas('pg-c', COLORES_TEXTO, p.c || COLORES_TEXTO[0], c => pon(p => { p.c = c; }), c => edita(E => { E.peg[i].c = c; }, true))) : ''), 'ficha-' + p.id);
}
const elegir = (k, G, on, hace, dib, extra = '') => dos(`<div class="chips">${G.map(([n], i) => `<button class="chip ${i === grupo[k] ? 'on' : ''}" ${nav('eg-' + i, () => { grupo[k] = i; rueda.delete(k + i); play('cambio'); app.render(); })}>${n}</button>`).join('')}</div>${extra}`, G[grupo[k]][1].map((id, i) => `<button class="pieza ${on === id ? 'on' : ''}" data-saca="${k}" data-id="${esc(id)}" ${on === id || !i ? 'data-first' : ''} ${nav('ez-' + i, () => hace(id))}>${dib(id)}</button>`).join(''), k + grupo[k]);
const corto = id => id.startsWith('mando:') && SYS[id.slice(6)]?.name && id !== 'mando:otro' ? SYS[id.slice(6)].name : nombre({ id }), ajusta = (h, p) => `<span class="aireE"></span>${btn('fi-abre', $t('Ajustar'), () => { ficha = true; play('ok'); app.render(); }, { ic: 'ajustes' })}${btn('fi-fue', '', () => quita(h, p), { ic: 'papelera', cls: 'sq', aria: $t('Quitar') })}`;
const PANEL = {
  cosas: E => { const G = GRUPOS(), o = sel?.h != null && E.obj[sel.h], s = sis(); if (!G[grupo.cosas]) grupo.cosas = 0; return elegir('cosas', G, o?.id, id => pone(id), id => `${lienzo('obj', real({ id }, s, app.P.consolas))}<span>${esc(corto(id))}</span>`, o ? ajusta(sel.h) : ''); },
  pegas: () => { const G = GRUPOS_PEGA(); if (!G[grupo.pegas]) grupo.pegas = 0; return elegir('pegas', G, null, id => pega(id), id => `${lienzo('peg', { id, t: id === 'texto' ? $t('Tu texto') : '' })}<span>${esc(PROPIAS[id] || nombrePega({ id }))}</span>`, sel?.p != null ? ajusta(null, sel.p) : ''); },
  mueble: E => {
    const M = marcoDe(E), l = E.mueble === 'vitrina' ? FONDOS_VITRINA : /pintado/.test(E.mueble) ? TINTES : null, si = (id, t, v, f) => `<button class="chip sinoE ${v ? 'on' : ''}" aria-pressed="${!!v}" ${nav(id, () => { play('cambio'); edita(f); })}>${v ? icon('ok') : ''}${t}</button>`;
    return dos((M ? si('mu-pu', $t('Puertas de cristal'), conPuertas(E), E => { E.puertas = !conPuertas(E); }) + si('mu-fo', $t('Con trasera'), conFondo(E), E => { E.fondo = !conFondo(E); }) : '') + (l ? `<div class="colores desliza">${tintas('ti', l, E.tinte || l[0], c => edita(E => { E.tinte = c; }), c => edita(E => { E.tinte = c; }, true))}</div>` : ''),
      Object.entries(MUEBLES).map(([k, [n]]) => muestra('mu-' + k, E.mueble === k, { ...vacio(), mueble: k, tinte: k === E.mueble ? E.tinte : '' }, n, () => edita(E => { if (E.mueble !== k) { E.tinte = ''; delete E.puertas; delete E.fondo; } E.mueble = k; }))).join(''));
  },
  pared: E => sinPared(tema()) ? note($t('Con este tema la pared es la de su consola. Elige un tema moderno para poner la tuya.')) : dos(E.pared && TONOS[E.pared].length > 1 ? `<div class="colores desliza">${tintas('co', TONOS[E.pared], E.color || TONOS[E.pared][0], c => edita(E => { E.color = c; }), c => edita(E => { E.color = c; }, true))}</div>` : note($t('El color o el dibujo que se ve detrás del mueble')),
    Object.entries(PAREDES).map(([k, n]) => muestra('pa-' + (k || '0'), E.pared === k, { ...vacio(), mueble: 'nada', luz: 'no', pared: k, color: k === E.pared ? E.color : '' }, n, () => edita(E => { if (E.pared !== k) E.color = ''; E.pared = k; }))).join('')),
  luz: E => dos(note($t('La luz de dentro del mueble')), Object.entries(LUCES).map(([k, [n, c]]) => `<button class="pieza foco ${E.luz === k ? 'on' : ''}" ${E.luz === k ? 'data-first' : ''} style="--c:${k === 'tema' ? tema().accent : c || 'transparent'}" ${nav('lu-' + k, () => { play('cambio'); edita(E => { E.luz = k; }); })}><i></i><span>${n}</span></button>`).join('')),
};
const muestra = (id, on, e, n, a) => `<button class="mst ${on ? 'on' : ''}" ${on ? 'data-first' : ''} ${nav(id, () => { play('cambio'); a(); })}><canvas data-mue="${esc(JSON.stringify([parteDe(e), 320]))}"></canvas><span>${n}</span></button>`;
function vDecora(E) {
  medida0 = ''; const s = sis(); $('#head').innerHTML = `${btn('de-ok', $t('Listo'), sal, { ic: 'ok', cls: 'go' })}<h2>${$t('Decorar')}<small>${solo1() ? $t('Solo {0}', esc(SYS[s].name)) : $t('Para todas las consolas')}</small></h2>${btn('de-des', $t('Deshacer'), deshaz, { ic: 'deshacer', cls: pasos.length ? '' : 'nada2' })}`; for (const [k] of PES) N.set('de-' + k, { a: () => va(k) });
  return `<div class="mesa">${plano(E)}</div>${lrTabs(PES, pes, 'de-')}<div class="panel">${ficha && sel?.h != null && E.obj[sel.h] ? deHueco(E, sel.h) : ficha && sel?.p != null ? dePega(E, sel.p) : PANEL[pes](E)}</div>`;
}

export function vEstante() {
  const { P } = app, s = sis(), uno = solo1(), E = actual(), L = P.layout, usa = /estante|lomos/.test(L.view); if (sel?.p != null && !E.peg[sel.p]) sel = null; if (sel?.p == null) mueve = false; if (!sel) ficha = false; rellena(); if (decora) return vDecora(E);
  return (grafico() === 'plano' ? note($t('Los gráficos están en «sin 3D», así que la estantería no se verá. Puedes cambiarlo en Pantallas.')) : '')
    + `<div class="field"><div class="scope baja">${[['all', $t('Para todas')], ['sys', $t('Solo {0}', SYS[s].name)]].map(([k, n]) => `<button class="${(k === 'sys') === uno ? 'on' : ''}" ${nav('es-' + k, () => { donde = [s, k]; sel = lleva = null; play('mover'); app.render(); })}>${esc(n)}</button>`).join('')}</div>${uno && !P.estante.sys[s] ? note(`${$t('Parte de la de todas. En cuanto cambies algo, {0} tendrá la suya.', esc(SYS[s].name))}`) : !uno && P.estante.sys[s] ? note(`${$t('{0} tiene su propia estantería y no usa esta.', esc(SYS[s].name))}`) : ''}</div>`
    + `<div class="vista"><button class="lam" data-first aria-label="${$t('Decorar')}" ${nav('es-abre', abre)}>${plano(E, true)}</button><div class="alado">${btn('es-dec', $t('Decorar'), abre, { ic: 'lapiz', cls: 'go alto' })}${usa ? `<p class="puesta">${icon('ok')}<span>${$t('Tus juegos se ven aquí')}</span></p>` : btn('es-usa', $t('Ver mis juegos aquí'), () => { L.view = 'estante'; play('ok'); app.save(); app.render(); toast($t('Tu biblioteca ya se ve en la estantería')); }, { ic: 'ok' })}${pasos.length ? btn('es-des', $t('Deshacer'), deshaz, { ic: 'deshacer' }) : ''}${uno && P.estante.sys[s] ? btn('es-quita', $t('Usar la de todas'), () => { marca(); delete P.estante.sys[s]; donde = [s, 'all']; sel = null; play('atras'); app.save(); app.render(); toast($t('Se borra la de {0}', SYS[s].name)); }, { ic: 'papelera' }) : ''}</div></div>`
    + field($t('O empieza con una ya hecha'), `<div class="msts">${Object.entries(LISTAS).map(([k, [n, e]]) => `<button class="mst" ${nav('li-' + k, () => { sel = null; play('encajar'); edita(E => { for (const q in E) delete E[q]; Object.assign(E, vacio(), copia(e)); }); $('#main').scrollTo({ top: 0, behavior: 'smooth' }); toast($t('{0}. Con Deshacer vuelve la tuya', n)); })}>${plano({ ...vacio(), ...e }, true)}<span>${n}</span></button>`).join('')}</div>`)
    + `<button class="btn wide" ${nav('es-cero', () => { sel = null; play('atras'); edita(E => { for (const q in E) delete E[q]; Object.assign(E, DE_SALIDA().all); }); toast($t('Como al principio')); })}>${$t('Volver a la vitrina de salida')}</button>`;
}
const parteDe = E => ({ mueble: E.mueble, tinte: E.tinte, pared: E.pared, color: E.color, luz: E.luz, puertas: E.puertas, fondo: E.fondo });
const cab = (t, sub) => `<div class="who"><div><small>${sub}</small><h2>${t}</h2></div>${btn('el-x', '', () => app.closeModal(), { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') })}</div>`;
export function vPosters() {
  const L = [...new Map([app.cur(), ...app.favs(), ...app.recents(), ...app.listOf(sis())].filter(Boolean).map(g => [g.id, g])).values()].slice(0, 60); queueMicrotask(app.fillThumbs); return cab($t('¿De qué juego?'), $t('Póster')) + `<div class="cosas">${L.map((g, i) => `<button class="cosa jg" ${i ? '' : 'data-first'} ${nav('eg-' + i, () => { marca(); edita(E => { E.peg[sel.p].g = g.id; }, true); play('ok'); app.closeModal(); })}>${app.thumb(g, 'box')}<span>${esc(g.title)}</span></button>`).join('')}</div>`;
}
