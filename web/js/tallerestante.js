import { $t, $n, bajo } from './idioma.js';
import { app, nav, esc, btn, chips, toggle, slider, field, note, link, text, toast, clamp, $, $$ } from './kit.js'; import { icon, sysIcon } from './icons.js'; import { play } from './sfx.js'; import { swatches } from './editor.js';
import { MUEBLES, PAREDES, TONOS, TINTES, FONDOS_VITRINA, LUCES, LISTAS, HUECOS, FILA, PASO, LIBRES, MAXPEG, GROSOR, Y, TECHO, vacio, DE_SALIDA, estanteDe, marcoDe, conPuertas, conFondo, proy, nHuecos, sinPared } from './estante.js';
import { GRUPOS, nombre, opciones, real, recorte, existe } from './objetos.js'; import { GRUPOS_PEGA, PROPIAS, COLORES_TEXTO, nombrePega, hayPega, pegatina } from './pegas.js'; import { retrato } from './mueble.js';
import { pickImage, putImage, getImage, imagesFor, VIEWS } from './state.js'; import { viste } from './aspecto.js'; import { SYS } from './data.js'; import { grafico, respiro } from './ritmo.js';

const copia = x => JSON.parse(JSON.stringify(x)), pasos = []; let donde = null, sel = null, lleva = null, mueve = false, grupo = { objetos: 0, pegas: 0 }, turno = 0;
export const editando = () => app.ui.tab === 'taller' && app.ui.sub === 'estante', moviendo = () => mueve && editando() && !app.ui.modal;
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
const antes = () => { pasos.push(JSON.stringify(app.P.estante)); if (pasos.length > 20) pasos.shift(); };
let tirando = 0; const desliza = f => (v, r) => { if (!tirando) antes(); clearTimeout(tirando); tirando = setTimeout(() => { tirando = 0; }, 900); edita(E => f(E, v), true); if (r) app.render(); };
function deshaz() { const s = pasos.pop(); if (!s) return toast($t('No hay nada que deshacer')); app.P.estante = JSON.parse(s); sel = lleva = null; mueve = false; play('atras'); app.save(); app.render(); }
const sube = () => requestAnimationFrame(() => { const m = $('#main'), e = $('.maq'); if (e) m.scrollTo({ top: Math.max(0, m.scrollTop + e.getBoundingClientRect().top - m.getBoundingClientRect().top - parseFloat(getComputedStyle(m).paddingTop) * .5 - 4), behavior: app.P.layout.motion ? 'smooth' : 'auto' }); });
const elige = s => { lleva = null; mueve = false; sel = s; app.render(); sube(); };

const lienzo = (t, k) => `<canvas data-${t}="${esc(JSON.stringify(k))}"></canvas>`, vistos = new Map();
const pinta = (c, img, max = 260) => { const e = Math.min(1, max / Math.max(img.width, img.height)); c.width = Math.max(1, Math.round(img.width * e)); c.height = Math.max(1, Math.round(img.height * e)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.classList.add('ya'); };
async function fotoDe(p) { if (p.f) return getImage(p.f).then(b => b && createImageBitmap(b)).catch(() => null); const g = p.id === 'poster' && p.g && app.byId(p.g); if (!g) return null; const i = await imagesFor(g, { show: 'box', labelSrc: 'auto', online: app.P.online }).catch(() => ({})); return i.box || i.art || i.label || null; }
async function dibuja(p) { const k = [p.id, p.t, p.c, p.f, p.g].join('|'); let c = vistos.get(k); if (!c) { c = pegatina(p, await fotoDe(p), 1.7).c; vistos.set(k, c); if (vistos.size > 90) vistos.delete(vistos.keys().next().value); } return c; }
const rellena = () => queueMicrotask(async () => {
  const yo = ++turno; const t = tema();
  await Promise.all($$('canvas[data-peg]').map(async c => { const i = await dibuja(JSON.parse(c.dataset.peg)); if (c.isConnected) pinta(c, i, 520); }));
  const mue = (async () => { for (const c of $$('canvas[data-mue]')) { if (yo !== turno) return; const [E, w] = JSON.parse(c.dataset.mue), m = await retrato(E, t, w).catch(() => null); if (m && c.isConnected) { c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); c.classList.add('ya'); } } })();
  for (const c of $$('canvas[data-obj]')) { if (yo !== turno) return; if (!c.isConnected) continue; try { const r = await recorte(JSON.parse(c.dataset.obj)); if (c.isConnected) pinta(c, r.img); } catch { c.closest('button')?.classList.add('falla'); } }
  await mue;
});

const PZ = -.1, sitio = (x, y, z = PZ) => { const [a, b] = proy(x, y, z); return [50 + a * 50, 50 - b * 50]; }, UNI = sitio(1, 0, 0)[0] - 50, anchoDe = p => { const c = vistos.get([p.id, p.t, p.c, p.f, p.g].join('|')); return c ? c.width / 1.7 : 110; };
function plano(E) {
  const s = sis(); let h = `<div class="maq ${lleva != null ? 'lleva' : ''} ${mueve ? 'mueve' : ''}"><canvas class="fon" data-mue="${esc(JSON.stringify([parteDe(E), 800]))}"></canvas>`;
  const pega = d => E.peg.map((p, i) => !!p.d === d && hayPega(p.id) ? `<button class="peg ${sel?.p === i ? 'on' : ''}" data-p="${i}" aria-label="${$t('Pegatina {0}', esc(nombrePega(p)))}" style="left:${50 + p.x * 50}%;top:${50 - p.y * 50}%;width:${anchoDe(p) * .0092 * (p.k || 1) * UNI}%;rotate:${p.r || 0}rad" ${nav('pg-' + i, () => elige({ p: i }))}>${lienzo('peg', p)}</button>` : '').join('');
  h += pega(false); for (let i = 0; i < HUECOS; i++) { const o = E.obj[i], f = i / FILA | 0, y = Y[f] + GROSOR / 2, x = (i % FILA - 2) * PASO, [x0, y0] = sitio(x - PASO * .47, y), [x1, y1] = sitio(x + PASO * .47, (f ? Y[0] : TECHO) - GROSOR / 2 - .06); h += `<button class="hue ${o ? 'con' : ''} ${sel?.h === i ? 'on' : ''}" data-h="${i}" ${i || sel ? sel?.h === i ? 'data-first' : '' : 'data-first'} aria-label="${o ? esc(nombre(o)) : $t('Hueco {0}, para un juego', i + 1)}" style="left:${x0}%;width:${x1 - x0}%;top:${y1}%;height:${y0 - y1}%" ${nav('hu-' + i, () => toca(i))}>${o && existe(o) ? lienzo('obj', real(o, s, app.P.consolas)) : `<i>${sysIcon(s)}</i>`}</button>`; }
  return h + pega(true) + '</div>';
}
function toca(i) {
  const E = actual(); if (lleva == null || lleva === i) { elige({ h: i }); if (!E.obj[i]) nHuecos(E) > LIBRES ? abre('objetos') : lleno(); return; } const de = lleva; lleva = null; sel = { h: i }; play('encajar'); edita(e => { const a = e.obj[de], b = e.obj[i]; delete e.obj[de]; delete e.obj[i]; if (a) e.obj[i] = a; if (b) e.obj[de] = b; }); return E;
}
let tira = null, callado = false; const tope = (v, m = .97) => clamp(v, -m, m);
document.addEventListener('pointerdown', e => {
  const m = editando() && !app.ui.modal && e.target.closest('.maq'); callado = false; if (!m || tira) return; const b = e.target.closest('.peg,.hue.con'); if (!b) return; const r = m.getBoundingClientRect(); tira = { id: e.pointerId, b, r, x: e.clientX, y: e.clientY, p: b.dataset.p, h: b.dataset.h, va: false, t: 0 }; if (b.dataset.p) { const p = actual().peg[b.dataset.p]; tira.x0 = p.x; tira.y0 = p.y; }
}, true);
document.addEventListener('pointermove', e => {
  if (tira?.id !== e.pointerId) return; const { b, r } = tira, dx = e.clientX - tira.x, dy = e.clientY - tira.y; if (!tira.va) { if (Math.hypot(dx, dy) < 7) return; tira.va = true; b.classList.add('va'); if (tira.p) antes(); lleva = null; } e.preventDefault();
  if (tira.p) { const x = tope(tira.x0 + dx / r.width * 2), y = tope(tira.y0 - dy / r.height * 2); b.style.left = 50 + x * 50 + '%'; b.style.top = 50 - y * 50 + '%'; tira.v = [x, y]; if (performance.now() - tira.t > 45) { tira.t = performance.now(); mide(); } }
  else { b.style.translate = $t('{0}px {1}px', dx, dy); const d = $$('.maq .hue').find(q => { if (q === b) return false; const R = q.getBoundingClientRect(); return e.clientX > R.left && e.clientX < R.right && e.clientY > R.top && e.clientY < R.bottom; }); if (d !== tira.d) { tira.d?.classList.remove('cae'); d?.classList.add('cae'); tira.d = d; } }
}, true);
const mide = () => { const { p, v } = tira; edita(E => { const q = E.peg[p]; q.x = +v[0].toFixed(3); q.y = +v[1].toFixed(3); }, true); };
const acaba = e => { if (tira?.id !== e.pointerId) return; const t = tira; if (t.va) { callado = true; setTimeout(() => { callado = false; }, 60); if (t.p) { if (t.v) mide(); sel = { p: +t.p }; tira = null; play('encajar'); app.render(); return sube(); } tira = null; if (t.d && e.type === 'pointerup') { lleva = +t.h; return toca(+t.d.dataset.h); } return app.render(); } tira = null; };
document.addEventListener('pointerup', acaba, true); document.addEventListener('pointercancel', acaba, true); document.addEventListener('click', e => { if (callado) { callado = false; e.stopPropagation(); e.preventDefault(); } }, true);

export function press(b) {
  if (!moviendo()) { if (b === 'b' && lleva != null && editando() && !app.ui.modal) { lleva = null; play('atras'); app.render(); return true; } return false; } const p = sel?.p != null && actual().peg[sel.p]; if (!p || /^(a|b|start)$/.test(b)) { mueve = false; play('encajar'); app.render(); return true; }
  const d = { left: [-.02, 0], right: [.02, 0], up: [0, .035], down: [0, -.035] }[b], f = d ? q => { q.x = +tope(q.x + d[0]).toFixed(3); q.y = +tope(q.y + d[1]).toFixed(3); } : b === 'l' || b === 'r' ? q => { q.r = +((q.r || 0) + (b === 'l' ? -.08 : .08)).toFixed(3); } : b === 'x' || b === 'y' ? q => { q.k = clamp(+((q.k || 1) + (b === 'x' ? .08 : -.08)).toFixed(2), .3, 2.4); } : null; if (!f) return true;
  edita(E => f(E.peg[sel.p]), true); const q = actual().peg[sel.p], e = $(`.maq [data-p="${sel.p}"]`); if (e) { e.style.left = 50 + q.x * 50 + '%'; e.style.top = 50 - q.y * 50 + '%'; e.style.rotate = (q.r || 0) + 'rad'; e.style.width = anchoDe(q) * .0092 * (q.k || 1) * UNI + '%'; } return true;
}

async function unaFoto(f) { const b = await pickImage(900); if (!b) return; const k = 'est:' + Date.now().toString(36); await putImage(k, b); edita(E => f(E, k)); }
function deHueco(E, h) {
  const o = E.obj[h], s = sis(); if (!o) return field($t('Hueco libre'), `<p class="note">${$t('Aquí va un juego. Si quieres, pon un mando, una consola pequeña o un adorno.')}</p>`);
  const r = real(o, s, app.P.consolas), q = opciones(r), auto = o.id === 'mando:auto', suya = o.id === 'consola:auto', pon = f => edita(E => f(E.obj[h])); return field(esc(nombre(o)) + (auto || suya ? ` <small>${$t('ahora, {0}', esc(nombre(r)))}</small>` : ''),
    `<div class="duo tri">${btn('ob-cam', $t('Cambiar'), () => abre('objetos'), { ic: 'giro' })}${btn('ob-mov', lleva === h ? $t('Toca otro hueco') : $t('Mover'), () => { lleva = lleva === h ? null : h; app.render(); if (lleva != null) { app.setFocus('hu-' + h); toast($t('Elige el hueco donde va')); } }, { ic: 'der', cls: lleva === h ? 'on' : '' })}${btn('ob-fue', $t('Quitar'), () => { play('atras'); edita(E => { delete E.obj[h]; }); }, { ic: 'papelera' })}</div>`
    + (suya ? note($t('Cambia con los juegos que estés viendo. Su modelo es el que tengas puesto en Consola.')) : q.v?.length > 1 ? chips('ob-v', Object.fromEntries(q.v), r.v || '', v => pon(o => { if (auto) (o.vs ||= {})[s] = v; else o.v = v; })) : '') + (q.c?.length ? swatches('ob-c', q.c, o.c || q.c[0], c => pon(o => { o.c = c; }), c => edita(E => { E.obj[h].c = c; }, true)) : '')
    + (q.t != null ? text('ob-t', $t('Lo que pone'), '', o.t ?? q.t, v => pon(o => { o.t = v.trim() || undefined; }), { max: 14 }) : '') + (q.f ? link('ob-f', o.f ? $t('Cambiar la foto') : $t('Poner una foto mía'), '', () => unaFoto((E, k) => { E.obj[h].f = k; }), 'foto') : '')
    + slider('ob-k', $t('Tamaño'), o.k || 1, .6, 1.5, .05, desliza((E, v) => { E.obj[h].k = v; }), v => Math.round(v * 100) + ' %') + chips('ob-g', { 0: $t('De lado'), '-1': $t('Al otro lado'), 1: $t('De frente') }, String(o.g || 0), v => pon(o => { o.g = +v; })));
}
function dePega(E, i) {
  const p = E.peg[i], pon = f => edita(E => f(E.peg[i])), g = p.g && app.byId(p.g); return field(esc(nombrePega(p)), `<div class="duo tri">${btn('pg-dup', $t('Otra igual'), () => { if (E.peg.length >= MAXPEG) return toast($t('No caben más pegatinas')); sel = { p: E.peg.length }; edita(E => E.peg.push({ ...copia(p), x: tope(p.x + .12), y: tope(p.y - .1) })); }, { ic: 'mas' })}${btn('pg-enc', $t('Encima'), () => { sel = { p: E.peg.length - 1 }; edita(E => E.peg.push(...E.peg.splice(i, 1))); }, { ic: 'sube' })}${btn('pg-fue', $t('Despegar'), () => { sel = null; play('atras'); edita(E => E.peg.splice(i, 1)); }, { ic: 'papelera' })}</div>`
    + (p.id === 'texto' || p.id === 'polaroid' ? text('pg-t', $t('Lo que pone'), '', (p.t || '').replace(/\n/g, ' / '), v => pon(p => { p.t = v.trim().replace(/\s*\/\s*/g, '\n'); }), { max: p.id === 'texto' ? 40 : 18, ph: p.id === 'texto' ? $t('Con / se cambia de línea') : $t('Verano 94') }) : '') + (p.id === 'texto' ? swatches('pg-c', COLORES_TEXTO, p.c || COLORES_TEXTO[0], c => pon(p => { p.c = c; }), c => edita(E => { E.peg[i].c = c; }, true)) : '')
    + (/foto|polaroid/.test(p.id) ? link('pg-f', p.f ? $t('Cambiar la foto') : $t('Elegir una foto'), '', () => unaFoto((E, k) => { E.peg[i].f = k; }), 'foto') : '') + (p.id === 'poster' ? link('pg-g', $t('Juego del póster'), g ? esc(g.title) : $t('Sin elegir'), () => abre('posters'), 'foto') : '')
    + link('pg-m', $t('Mover con los botones'), $t('La cruceta la mueve, L y R la giran, X e Y cambian su tamaño'), () => { mueve = true; app.render(); sube(); }, 'pantalla')
    + slider('pg-k', $t('Tamaño'), p.k || 1, .3, 2.4, .05, desliza((E, v) => { E.peg[i].k = v; }), v => Math.round(v * 100) + ' %') + slider('pg-r', $t('Inclinación'), Math.round((p.r || 0) * 180 / Math.PI), -90, 90, 2, desliza((E, v) => { E.peg[i].r = +(v * Math.PI / 180).toFixed(3); }), v => v + '°')
    + toggle('pg-d', conPuertas(E) ? $t('Pegada en el cristal') : $t('Por delante de los juegos'), !!p.d, v => pon(p => { p.d = v || undefined; }), $t('Si no, va detrás, en el fondo del mueble o en la pared')));
}
const abre = k => app.openModal(k);

export function vEstante() {
  const { P } = app, s = sis(), uno = solo1(), E = actual(), L = P.layout, t = tema(), usa = /estante|lomos/.test(L.view); if (sel?.p != null && !E.peg[sel.p]) sel = null; if (sel?.p == null) mueve = false; rellena();
  const muestra = (id, on, e, n, a) => `<button class="mst ${on ? 'on' : ''}" ${nav(id, a)}><canvas data-mue="${esc(JSON.stringify([parteDe(e), 320]))}"></canvas><span>${n}</span></button>`, M = marcoDe(E);
  return (grafico() === 'plano' ? note($t('Los gráficos están en «sin 3D», así que la estantería no se verá. Puedes cambiarlo en Pantallas.')) : '') + `<div class="field"><div class="scope baja">${[['all', $t('Para todas')], ['sys', $t('Solo {0}', SYS[s].name)]].map(([k, n]) => `<button class="${(k === 'sys') === uno ? 'on' : ''}" ${nav('es-' + k, () => { donde = [s, k]; sel = lleva = null; play('mover'); app.render(); })}>${esc(n)}</button>`).join('')}</div>` + (uno && P.estante.sys[s] ? link('es-quita', $t('Volver a usar la de todas'), `${$t('Se borra la de {0}', esc(SYS[s].name))}`, () => { antes(); delete P.estante.sys[s]; donde = [s, 'all']; sel = null; play('atras'); app.save(); app.render(); }, 'deshacer') : uno ? note(`${$t('Parte de la de todas. En cuanto cambies algo, {0} tendrá la suya.', esc(SYS[s].name))}`) : P.estante.sys[s] ? note(`${$t('{0} tiene su propia estantería y no usa esta.', esc(SYS[s].name))}`) : '') + `${plano(E)}<div class="duo tri">${btn('es-obj', $t('Poner algo'), () => { if (sel?.h == null || E.obj[sel.h]) { const l = [4, 9, 5, 0, 7, 2, 8, 6, 1, 3].find(h => !E.obj[h]); if (l == null || nHuecos(E) <= LIBRES) return lleno(); sel = { h: l }; } abre('objetos'); }, { ic: 'mas', cls: 'go' })}${btn('es-peg', $t('Pegar pegatina'), () => E.peg.length >= MAXPEG ? toast($t('No caben más pegatinas')) : abre('pegas'), { ic: 'cora', cls: 'go' })}${btn('es-des', $t('Deshacer'), deshaz, { ic: 'deshacer' })}</div></div>`
    + (usa ? '' : `<div class="field">${link('es-usa', $t('Ver mis juegos en esta estantería'), `${$t('Ahora se ven en {0}', esc(bajo([VIEWS[L.view]].flat()[0])))}`, () => { L.view = 'estante'; play('ok'); app.save(); app.render(); toast($t('Tu biblioteca ya se ve en la estantería')); }, 'ok')}</div>`)
    + (sel?.h != null ? deHueco(E, sel.h) : sel?.p != null ? dePega(E, sel.p) : note($t('Toca un hueco para poner un mando o un adorno. Las pegatinas se arrastran.')))
    + field($t('Mueble'), `<div class="msts">${Object.entries(MUEBLES).map(([k, [n]]) => muestra('mu-' + k, E.mueble === k, { ...vacio(), mueble: k, tinte: k === E.mueble ? E.tinte : '' }, n, () => edita(E => { if (E.mueble !== k) { E.tinte = ''; delete E.puertas; delete E.fondo; } E.mueble = k; }))).join('')}</div>` + (/pintado|vitrina/.test(E.mueble) ? (l => (E.mueble === 'vitrina' ? '<p class="note">' + $t('Color del fondo') + '</p>' : '') + swatches('ti', l, E.tinte || l[0], c => edita(E => { E.tinte = c; }), c => edita(E => { E.tinte = c; }, true)))(E.mueble === 'vitrina' ? FONDOS_VITRINA : TINTES) : '') + (M ? toggle('mu-pu', $t('Puertas de cristal'), conPuertas(E), v => edita(E => { E.puertas = v; })) + toggle('mu-fo', $t('Con trasera'), conFondo(E), v => edita(E => { E.fondo = v; }), $t('Sin ella se ve la pared a través del mueble')) : ''))
    + field($t('Pared'), sinPared(t) ? note($t('Con este tema la pared es la de su consola. Elige un tema moderno para poner la tuya.')) : `<div class="msts">${Object.entries(PAREDES).map(([k, n]) => muestra('pa-' + (k || '0'), E.pared === k, { ...vacio(), mueble: 'nada', luz: 'no', pared: k, color: k === E.pared ? E.color : '' }, n, () => edita(E => { if (E.pared !== k) E.color = ''; E.pared = k; }))).join('')}</div>` + (E.pared && TONOS[E.pared].length > 1 ? swatches('co', TONOS[E.pared], E.color || TONOS[E.pared][0], c => edita(E => { E.color = c; }), c => edita(E => { E.color = c; }, true)) : ''))
    + field($t('Luz'), `<div class="chips">${Object.entries(LUCES).map(([k, [n, c]]) => `<button class="chip luz ${E.luz === k ? 'on' : ''}" style="--c:${k === 'tema' ? t.accent : c || 'transparent'}" ${nav('lu-' + k, () => edita(E => { E.luz = k; }))}>${k === 'no' ? '' : '<i></i>'}${n}</button>`).join('')}</div>`)
    + field($t('Estanterías preparadas'), `<div class="msts">${Object.entries(LISTAS).map(([k, [n, e]]) => muestra('li-' + k, false, { ...vacio(), ...e }, n, () => { sel = null; play('encajar'); edita(E => { for (const q in E) delete E[q]; Object.assign(E, vacio(), copia(e)); }); $('#main').scrollTo({ top: 0, behavior: 'smooth' }); toast($t('{0}. Con Deshacer vuelve la tuya', n)); })).join('')}</div>`)
    + `<button class="btn wide" ${nav('es-cero', () => { sel = null; play('atras'); edita(E => { for (const q in E) delete E[q]; Object.assign(E, DE_SALIDA().all); }); toast($t('Como al principio')); })}>${$t('Volver a la vitrina de salida')}</button>`;
}
const parteDe = E => ({ mueble: E.mueble, tinte: E.tinte, pared: E.pared, color: E.color, luz: E.luz, puertas: E.puertas, fondo: E.fondo });
const lleno = () => toast($t('Deja al menos {0} huecos para los juegos', LIBRES));

const cab = (t, sub, G, k) => `<div class="who"><div><small>${sub}</small><h2>${t}</h2></div>${btn('el-x', '', () => app.closeModal(), { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') })}</div>${G ? `<div class="chips">${G.map(([n], i) => `<button class="chip ${i === grupo[k] ? 'on' : ''}" ${nav('eg-' + i, () => { grupo[k] = i; app.render(); })}>${n}</button>`).join('')}</div>` : ''}`;
export function vObjetos() {
  const G = GRUPOS(), E = actual(), h = sel?.h, o = E.obj[h], s = sis(); if (!G[grupo.objetos]) grupo.objetos = 0; rellena(); return cab($t('¿Qué pongo?'), $t('Estantería'), G, 'objetos') + `<div class="cosas">${G[grupo.objetos][1].map((id, i) => `<button class="cosa ${o?.id === id ? 'on' : ''}" ${i ? '' : 'data-first'} ${nav('eo-' + i, () => { if (!o && nHuecos(E) <= LIBRES) { app.closeModal(); return lleno(); } antes(); edita(E => { E.obj[h] = { id }; }, true); play('encajar'); app.closeModal(true); app.setFocus('hu-' + h); sube(); })}>${lienzo('obj', real({ id }, s, app.P.consolas))}<span>${esc(nombre({ id }))}</span></button>`).join('')}</div>`;
}
const SITIOS = [[0, .5], [-.4, .5], [.4, .5], [-.2, -.25], [.2, -.25], [-.62, -.25], [.62, -.25], [0, .7]];
export function vPegas() {
  const G = GRUPOS_PEGA(), E = actual(); if (!G[grupo.pegas]) grupo.pegas = 0; rellena(); return cab($t('Elige una pegatina'), $t('Estantería'), G, 'pegas') + `<div class="cosas pgs">${G[grupo.pegas][1].map((id, i) => `<button class="cosa" ${i ? '' : 'data-first'} ${nav('ep-' + i, () => { const n = E.peg.length, [x, y] = SITIOS[n % SITIOS.length], p = { id, x, y, r: +((Math.random() - .5) * .24).toFixed(2), k: .8, ...(id === 'texto' ? { t: $t('Mi rincón') } : id === 'poster' ? { g: app.cur()?.id } : {}) }; antes(); edita(E => E.peg.push(p), true); sel = { p: n }; play('encajar'); app.closeModal(true); app.setFocus('pg-' + n); sube(); if (id === 'foto' || id === 'polaroid') unaFoto((E, k) => { E.peg[n].f = k; }); })}>${lienzo('peg', { id, t: id === 'texto' ? $t('Tu texto') : '' })}<span>${esc(PROPIAS[id] || nombrePega({ id }))}</span></button>`).join('')}</div>`;
}
export function vPosters() {
  const L = [...new Map([app.cur(), ...app.favs(), ...app.recents(), ...app.listOf(sis())].filter(Boolean).map(g => [g.id, g])).values()].slice(0, 60); queueMicrotask(app.fillThumbs); return cab($t('¿De qué juego?'), $t('Póster'), null) + `<div class="cosas">${L.map((g, i) => `<button class="cosa jg" ${i ? '' : 'data-first'} ${nav('eg-' + i, () => { antes(); edita(E => { E.peg[sel.p].g = g.id; }, true); play('ok'); app.closeModal(); })}>${app.thumb(g, 'box')}<span>${esc(g.title)}</span></button>`).join('')}</div>`;
}
