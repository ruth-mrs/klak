import { $t, $n, LOC, bajo, saluda } from './idioma.js';
import { app, N, nav, $, $$, esc, clamp, btn, field, toggle, chips, slider, empty, sysPic } from './kit.js'; import { icon } from './icons.js'; import { play } from './sfx.js'; import { SYS, cajaDe } from './data.js'; import { on, systemsIn, escenaDe, colorOf } from './state.js'; import { tinte } from './color.js'; import { ligero } from './ritmo.js'; import { pintaEscena } from './escena.js';
export const FILAS = { fijos: $t('Fijados'), fav: $t('Favoritos'), carpetas: $t('Tus carpetas'), sin: $t('Sin estrenar'), porque: $t('Porque has jugado a…'), consolas: $t('Tus consolas'), porsis: $t('Una fila por consola'), accesos: $t('Accesos') };
const corto = () => ligero() ? 10 : 16, dia = () => new Date().toLocaleDateString('sv');
let barajado = {}; const hoy = (k, f) => { const L = app.LIB, d = dia(); if (barajado.L !== L || barajado.d !== d) barajado = { L, d }; return barajado[k] ||= (() => { const n = s => { let h = 7; for (const c of d + s) h = Math.imul(h, 33) ^ c.charCodeAt(0); return h >>> 0; }; return f().map(g => [n(g.id), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]); })(); };
const jugado = () => hoy('mas', () => app.LIB).reduce((a, g) => app.minsOf(g) > (a ? app.minsOf(a) : 0) ? g : a, null);

export function filas(accesos) {
  const { P, LIB } = app, ve = k => !P.home.hide.includes(k), n = corto(), F = [], fila = (id, name, l, o = {}) => { if (l.length) F.push({ id, name, l: l.slice(0, o.max || n), total: l.length, tipo: 'cartel', ...o }); }, rec = app.recents();
  fila('seguir', rec.length ? $t('Seguir jugando') : $t('Empieza por aquí'), rec.length ? rec : hoy('todos', () => LIB), { tipo: 'escena', max: 8, ver: rec.length > 8 && 'rec' });
  if (ve('fijos')) fila('fijos', $t('Fijados'), [...new Set(P.pages.flatMap(p => p.items).filter(w => w.t === 'juego').map(w => app.byId(w.id)).filter(Boolean))]);
  if (ve('fav')) fila('fav', $t('Favoritos'), app.favs(), { ver: 'fav' });
  if (ve('carpetas')) for (const f of P.folders) fila('c' + f.id, f.name, f.items.filter(k => k[0] === 'g').map(k => app.byId(k.slice(2))).filter(Boolean));
  if (ve('porque')) { const g = jugado(), l = g?.genre ? hoy('g' + g.genre, () => LIB.filter(x => x.genre === g.genre)).filter(x => x.id !== g.id) : []; if (l.length > 2) fila('porque', $t('Porque has jugado a {0}', g.title), l); }
  if (ve('consolas')) { const S = systemsIn(LIB); if (S.length > 1) F.push({ id: 'consolas', name: $t('Tus consolas'), tipo: 'consolas', l: S }); }
  if (ve('sin')) fila('sin', $t('Sin estrenar'), hoy('todos', () => LIB).filter(g => !app.minsOf(g) && !P.recents.includes(g.id)));
  if (ve('porsis')) { const S = systemsIn(LIB), m = {}; for (const g of LIB) m[g.sys] = (m[g.sys] || 0) + 1 + app.minsOf(g); for (const s of S.sort((a, b) => m[b.id] - m[a.id]).slice(0, ligero() ? 5 : 9)) fila('s' + s.id, s.name, app.listOf(s.id), { ver: s.id }); }
  if (ve('accesos')) F.push({ id: 'accesos', name: $t('Accesos'), tipo: 'accesos', l: accesos }); return F;
}

let F = []; const donde = {}, corrido = {};
const ES = /^z-(.+)\.(\d+)$/, id = (f, i) => `z-${f.id}.${i}`, opc = () => app.P.home.cine, aqui = () => { const m = ES.exec((app.ui.modal ? app.ui.zf : app.ui.focus) || ''); return m ? { f: F.find(f => f.id === m[1]), i: +m[2] } : {}; };
const elegido = (f, i, g) => () => { donde[f.id] = i; app.ui.zf = id(f, i); if (g) app.ui.game = g.id; };
const cuenta = n => $n(n, '1 juego', '{0} juegos');
function ficha(f, g, i) {
  const at = nav(id(f, i), () => app.launch(g), { game: g, focus: elegido(f, i, g) }), u = app.ui, mio = app.P.favs.includes(g.id) && f.id !== 'fav' ? `<i class="fv">${icon('cora')}</i>` : '';
  if (f.tipo === 'escena') { const ra = app.logros?.(g), pausa = u.susp?.id === g.id; return `<button class="carta" ${at}><canvas class="esc" data-e="${esc(g.id)}"></canvas><span><b>${esc(g.title)}</b><small>${esc([SYS[g.sys].name, app.tiempo(app.minsOf(g))].filter(Boolean).join(' · '))}</small></span>${pausa ? `<em>${$t('En pausa')}</em>` : ''}<i class="pl">${icon('play')}</i>${ra?.[1] ? `<u style="--v:${ra[0] / ra[1]}"></u>` : ''}</button>`; }
  const S = cajaDe(g.sys), ob = opc().poster === 'objeto'; return `<button class="cartel ${ob ? 'ob' : ''}" aria-label="${esc(g.title)}" ${at}>${ob ? app.thumb(g) : `<canvas class="th plana" data-g="${esc(g.id)}" data-show="box" data-cartel="1" style="--a:${(S.boxSize[0] / S.boxSize[1]).toFixed(3)}"></canvas>`}${mio}<i class="pl">${icon('play')}</i>${opc().nombres ? `<small>${esc(g.title)}</small>` : ''}</button>`;
}
export function html(accesos) {
  const { P, ui, LIB } = app, h = new Date().getHours(), saludo = h < 6 || h > 20 ? $t('Buenas noches') : h < 13 ? $t('Buenos días') : $t('Buenas tardes'); F = filas(accesos); donde.L === LIB || Object.assign(donde, { L: LIB });
  const a = aqui(); if (a.f?.id === 'seguir' && a.f.l[a.i]?.id !== ui.game) { const j = a.f.l.findIndex(g => g.id === ui.game); if (j >= 0) { ui.focus = ui.zf = id(a.f, j); corrido.seguir = 0; } }
  const tira = f => f.tipo === 'consolas' ? f.l.map((s, i) => `<button class="sala" style="--h:${s.hue}" ${nav(id(f, i), () => app.openStrip(s.id), { focus: () => { elegido(f, i)(); app.peek(s.id); } })}><i>${sysPic(s.id)}</i><b>${s.name}</b></button>`).join('')
    : f.tipo === 'accesos' ? f.l.map((e, i) => `<button class="puerta" ${nav(id(f, i), e.act, { hold: e.pkg && (() => app.openAppSheet(e.pkg)), focus: elegido(f, i) })}><i>${e.pkg ? app.icono(e.pkg) : icon(e.ic)}</i><b>${esc(e.name)}</b></button>`).join('')
    : f.l.map((g, i) => ficha(f, g, i)).join('') + (f.ver ? `<button class="puerta vermas" ${nav(id(f, f.l.length), () => app.openStrip(f.ver), { focus: elegido(f, f.l.length) })}><i>${icon('der')}</i><b>${$t('Ver todo')}</b></button>` : '');
  F.forEach(f => f.ver && N.set('zv-' + f.id, { a: () => app.openStrip(f.ver) }));
  return `<div class="topeC"><h2>${P.home.greet ? saluda(saludo, P.name === 'YO' ? '' : esc(P.name)) : `<span class="clk">${new Date().toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}</span>`}</h2>${btn('zt-lupa', $t('Buscar'), app.openFind, { ic: 'lupa' })}${btn('zt-paleta', '', () => { ui.sub = 'inicio'; app.setTab('taller'); }, { ic: 'paleta', cls: 'sq', aria: $t('Personalizar el inicio') })}</div>${LIB.length ? '' : `<div class="nadaC">${empty([$t('Tu biblioteca está vacía'), $t('Elige la carpeta donde guardas tus juegos.')], $t('Elegir carpeta'), () => { ui.set = 'juegos'; app.setTab('ajustes'); })}</div>`}${F.map(f => `<section class="filaC t-${f.tipo}" data-f="${esc(f.id)}"><h3><span>${esc(f.name)}</span>${f.ver ? `<button data-tap="zv-${esc(f.id)}" aria-label="${$t('Ver todo: {0}', esc(f.name))}">${cuenta(f.total)}${icon('der')}</button>` : ''}</h3><div class="tiraC">${tira(f)}</div></section>`).join('')}`;
}

const HECHAS = new Map(); on('library', () => HECHAS.clear());
async function carta(c) {
  const g = app.byId(c.dataset.e); if (!g) return; const k = g.id + '|' + (app.rev?.(g) || 0) + app.P.online, pon = n => { if (!c.isConnected) return; c.width = n.width; c.height = n.height; c.getContext('2d').drawImage(n, 0, 0); c.classList.add('on'); }; if (HECHAS.has(k)) return pon(HECHAS.get(k));
  const e = await escenaDe(g, app.P.online).catch(() => ({ clase: 'dibujo' })), n = pintaEscena(document.createElement('canvas'), g, e, ligero() ? 320 : 440, ligero() ? 180 : 248, true); if (!e.retry) { HECHAS.set(k, n); if (HECHAS.size > 14) HECHAS.delete(HECHAS.keys().next().value); } pon(n);
}
export function monta(r) {
  r.querySelectorAll('.tiraC').forEach(t => { const k = t.parentElement.dataset.f; if (corrido[k]) t.scrollLeft = corrido[k]; t.onscroll = () => { corrido[k] = t.scrollLeft; }; }); r.querySelectorAll('canvas.esc').forEach(carta);
}
let luz; const ilumina = () => { clearTimeout(luz); luz = setTimeout(async () => { const g = app.byId(app.ui.game) || app.recents()[0], c = g && await colorOf(g).catch(() => null); if (c) { document.body.style.setProperty('--glow', c); document.body.style.setProperty('--g3', tinte(c, 34)); } }, 240); };
export function encuadra() {
  ilumina(); if (!app.ui.pad) return; const m = $('#main'), e = $('#main .f'), f = e?.closest('.filaC'), suave = app.P.layout.motion ? 'smooth' : 'auto'; if (!e) return; if (!f || f === m.querySelector('.filaC')) m.scrollTo({ top: 0, behavior: suave }); else m.scrollTo({ top: f.offsetTop - 6, behavior: suave });
  const t = e.closest('.tiraC'); if (t) t.scrollTo({ left: e.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: suave });
}
export function pulsa(b) {
  const { f, i } = aqui(), ir = (r, j) => { const n = r.l.length + (r.ver ? 1 : 0); app.setFocus(id(r, clamp(j, 0, n - 1)), true); return true; }, k = F.indexOf(f);
  if (f && (b === 'left' || b === 'right')) { const n = f.l.length + (f.ver ? 1 : 0), j = i + (b === 'left' ? -1 : 1); if (j >= 0 && j < n) ir(f, j); return true; }
  if (f && (b === 'l' || b === 'r')) return ir(f, i + (b === 'l' ? -4 : 4)); if (f && b === 'down') { if (F[k + 1]) ir(F[k + 1], donde[F[k + 1].id] || 0); return true; } if (f && b === 'up') { if (k > 0) ir(F[k - 1], donde[F[k - 1].id] || 0); else app.setFocus(N.has('vacio') ? 'vacio' : 'zt-lupa', true); return true; }
  if (N.has('vacio') && !f && app.ui.focus !== 'vacio' && b === 'down') { app.setFocus('vacio', true); return true; } if (app.ui.focus === 'vacio' && b === 'up') { app.setFocus('zt-lupa', true); return true; }
  if (!f && b === 'down' && F[0]) return ir(F[0], donde[F[0].id] || 0); return false;
}
export const primero = () => N.has('vacio') ? 'vacio' : app.ui.zf && N.has(app.ui.zf) ? app.ui.zf : F[0] ? id(F[0], 0) : 'zt-lupa';
export const lista = () => { const { f } = aqui(); return f?.l[0]?.sys && f.tipo !== 'consolas' ? f.l : app.recents(); };
export const rotulo = () => { const { f } = aqui(), u = app.ui; return f && f.tipo !== 'consolas' && f.tipo !== 'accesos' ? f.id === 'seguir' && u.susp?.id === u.game ? $t('En pausa') : f.name : f?.name || $t('Inicio'); };
export function escenario(sys) {
  const o = opc(), u = [...app.recents().slice(0, 5), ...app.favs().slice(0, 5)], pase = o.pase ? [...new Set([...u, ...hoy('todos', () => app.LIB).slice(0, 12)])].slice(0, 14) : []; return { g: sys ? app.recents().find(g => g.sys === sys) || app.favs().find(g => g.sys === sys) || app.listOf(sys)[0] : null, logo: o.logo, objeto: o.objeto, online: app.P.online, pase };
}
export function ajustes(set) {
  const { P } = app, o = opc(), pon = p => { Object.assign(o, p); set({}); app.aspecto(); }, H = P.home;
  return `<div class="field"><h3>${$t('Modo cine')}</h3>${P.theme.skin ? '' : toggle('zc-lu', $t('Luces apagadas'), o.luces, v => pon({ luces: v }), $t('El inicio, oscuro como una sala de cine, aunque el tema sea claro'))}${toggle('zc-ob', $t('El juego en 3D'), o.objeto, v => pon({ objeto: v }), $t('Su cartucho, disco o caja, delante de la escena'))}${toggle('zc-lo', $t('Logotipo del juego'), o.logo, v => pon({ logo: v }), $t('En lugar del nombre escrito, cuando lo hay'))}${toggle('zc-pa', $t('Proyección'), o.pase, v => pon({ pase: v }), $t('Si no tocas nada, pasan escenas de tus juegos'))}${toggle('zc-sa', $t('Saludo'), H.greet, v => set({ greet: v }), $t('Si lo quitas, verás la hora'))}</div>`
    + field($t('Las filas de juegos'), chips('zc-po', { caja: $t('Carátulas'), objeto: $t('Como en la biblioteca') }, o.poster, v => pon({ poster: v })) + slider('zc-ta', $t('Tamaño'), o.talla, .8, 1.4, .1, (v, r) => { o.talla = v; app.save(); r && app.render(); }, v => Math.round(v * 100) + ' %') + toggle('zc-no', $t('Nombres debajo'), o.nombres, v => pon({ nombres: v })))
    + field($t('Qué filas se ven'), Object.entries(FILAS).map(([k, n]) => toggle('zc-f-' + k, n, !H.hide.includes(k), () => { H.hide = H.hide.includes(k) ? H.hide.filter(x => x !== k) : [...H.hide, k]; set({}); })).join(''));
}
