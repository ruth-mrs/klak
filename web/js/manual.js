import { $t } from './idioma.js';
import { app, nav, $, btn, esc, link, note, toast } from './kit.js'; import { call, native, on } from './state.js'; import { ask } from './net.js'; import { SYS, sysName } from './data.js'; import { icon } from './icons.js'; import { play } from './sfx.js'; import { ssOn, manualSS } from './scrape.js';

export const claveDe = g => g ? app.P.manuales?.[g.id] || (g.manual != null ? 'm' + g.manual : '') : '';
export const pagina = (k, n, px) => `/manual/${k}/${n}-${px}`, portada = g => { const k = claveDe(g); return k ? pagina(k, 1, 900) : null; };
const FICHAS = new Map(), AVISO = { clave: $t('Este PDF tiene contraseña y no se puede abrir'), roto: $t('No se ha podido abrir el PDF'), falta: $t('El archivo del manual ya no está') };
const ficha = async k => { if (!FICHAS.has(k)) FICHAS.set(k, fetch(`/manual/${k}/ficha`).then(r => r.json()).catch(() => ({ error: 'falta' }))); const f = await FICHAS.get(k); if (f.error) FICHAS.delete(k); return f; };
export function pliegos(r) { const L = []; let i = 0; if (r[0] <= 1.15) { L.push([0, 1]); i = 1; } while (i < r.length) { if (r[i] > 1.15) L.push([i++ + 1]); else if (i + 1 < r.length && r[i + 1] <= 1.15) { L.push([i + 1, i + 2]); i += 2; } else L.push([i++ + 1, 0]); } return L; }

let V = null;
const guarda = () => { if (!V?.n) return; const H = app.P.leido ||= {}; if (V.p > 1) H[V.id] = V.p; else delete H[V.id]; app.save(); };
export const arriba = () => app.ui.modal === 'manual' && V?.n && V.id === app.ui.sheet ? { k: V.k, p: V.p, n: V.n, hojas: V.L.find(l => l.includes(V.p)), r: V.r[V.p - 1] } : null;
export async function lector(caja, g) {
  const k = claveDe(g), v = V = V?.k === k && V.id === g.id && V.n ? { ...V, caja, cerca: false } : { id: g.id, k, p: app.P.leido?.[g.id] || 1, caja, cerca: false };
  caja.innerHTML = `<div class="hoja-m"><img alt=""><p class="espera">${$t('Abriendo el manual…')}</p></div><div class="pasa"><button data-m="-1" aria-label="${$t('Página anterior')}">${icon('izq')}</button><input type="range" min="1" max="1" value="1" aria-label="${$t('Página')}"><output></output><button data-m="cerca" aria-label="${$t('Acercar')}">${icon('lupa')}</button><button data-m="1" aria-label="${$t('Página siguiente')}">${icon('der')}</button></div>`;
  const h = caja.querySelector('.hoja-m'), im = h.querySelector('img'), R = caja.querySelector('input'); let a = null;
  caja.querySelector('.pasa').onclick = e => { e.stopPropagation(); const m = e.target.closest('[data-m]')?.dataset.m; if (m === 'cerca') acerca(); else if (m) pasa(+m); }; R.oninput = e => { e.stopPropagation(); ve(+R.value, true); }; R.onchange = e => { e.stopPropagation(); ve(+R.value); };
  h.onpointerdown = e => { a = { x: e.clientX, y: e.clientY, t: e.timeStamp }; }; h.onpointercancel = () => { a = null; }; h.onpointerup = e => { if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (!V.cerca && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) pasa(dx < 0 ? 1 : -1); else if (Math.hypot(dx, dy) < 9) { const t = e.timeStamp; if (h.toque && t - h.toque < 330) { h.toque = 0; acerca(e.clientX, e.clientY); } else h.toque = t; } a = null; };
  im.onload = () => { h.classList.add('dibujada'); h.classList.remove('mal'); }; im.onerror = () => { if (im.getAttribute('src')) { h.classList.add('mal'); h.querySelector('p').textContent = $t('No se ha podido dibujar esta página'); } };
  if (!v.n) { const f = await ficha(k); if (V !== v) return; if (f.error || !f.n) { v.error = f.error || 'roto'; h.classList.add('mal'); h.querySelector('p').textContent = AVISO[v.error] || AVISO.roto; return; } Object.assign(v, { n: f.n, r: f.r, L: pliegos(f.r) }); v.p = Math.min(v.p, f.n); }
  R.max = v.n; ve(v.p);
}
function ve(p, tira) {
  const v = V; if (!v?.n || !v.caja.isConnected) return; p = Math.max(1, Math.min(v.n, p)); const antes = v.p; v.p = p; const h = v.caja.querySelector('.hoja-m'), im = h.querySelector('img'), R = v.caja.querySelector('input'); R.value = p; R.style.setProperty('--v', (v.n > 1 ? (p - 1) / (v.n - 1) : 1) * 100 + '%'); v.caja.querySelector('output').textContent = $t('{0} de {1}', p, v.n); for (const b of v.caja.querySelectorAll('[data-m]')) b.disabled = b.dataset.m === '-1' ? p === 1 : b.dataset.m === '1' ? p === v.n : false;
  clearTimeout(v.espera); const pon = () => { if (V !== v) return; const u = pagina(v.k, v.p, v.cerca ? 2600 : 1800); if (im.getAttribute('src') !== u) { h.classList.remove('dibujada', 'mal'); h.querySelector('p').textContent = ''; im.style.aspectRatio = v.r[v.p - 1]; im.src = u; } if (antes !== v.p) h.scrollTo(0, 0); for (const q of [v.p + 1, v.p - 1]) if (q > 0 && q <= v.n) new Image().src = pagina(v.k, q, 1800); guarda(); app.pushTop(); }; if (tira) v.espera = setTimeout(pon, 160); else pon();
}
export const pasa = d => { if (!V?.n) return; const p = V.p + d; if (p < 1 || p > V.n) return play('atras'); play('mover'); ve(p); };
function acerca(x, y) { const v = V; if (!v?.n) return; v.cerca = !v.cerca; const h = v.caja.querySelector('.hoja-m'), c = h.getBoundingClientRect(), fx = x == null ? .5 : (x - c.left + h.scrollLeft) / h.scrollWidth, fy = y == null ? (h.scrollTop + c.height * .3) / h.scrollHeight : (y - c.top + h.scrollTop) / h.scrollHeight; h.classList.toggle('cerca', v.cerca); v.caja.querySelector('[data-m=cerca]').classList.toggle('on', v.cerca); ve(v.p); h.scrollTo(fx * h.scrollWidth - c.width / 2, fy * h.scrollHeight - c.height / 2); play('cambio'); }
export function press(b) {
  const h = V?.caja.querySelector('.hoja-m'), mueve = (x, y) => h?.scrollBy({ left: x * h.clientWidth * .5, top: y * h.clientHeight * .5, behavior: 'smooth' }); if (b === 'b' || b === 'start') return app.closeModal(); if (b === 'a' || b === 'x') return acerca(); if (b === 'up' || b === 'down') return mueve(0, b === 'up' ? -1 : 1);
  if (V?.cerca && (b === 'left' || b === 'right')) return mueve(b === 'left' ? -1 : 1, 0); if (/^(left|l|l2)$/.test(b)) pasa(-1); if (/^(right|r|r2)$/.test(b)) pasa(1);
}
const equis = id => btn(id, '', () => app.closeModal(), { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') });
export function vManual() { const g = app.byId(app.ui.sheet); if (!g || !claveDe(g)) return ''; queueMicrotask(() => { const z = document.querySelector('.m-manual .z-manual'); if (z && !z.firstChild) lector(z, g); }); return `<div class="who"><div><small>${$t('Manual')}</small><h2>${esc(g.title)}</h2></div>${equis('mn-x')}</div><div class="z-manual"></div>`; }

export const abreCaja = g => { app.ui.sheet = g.id; app.openModal('caja'); };
export const leer = g => { app.ui.sheet = g.id; app.openModal('manual'); };
const EN_PC = $t('Los manuales se añaden desde la app instalada en la consola'); let trae = '';
function elige(g) { if (!native) return toast(EN_PC); call('pickManual', g.id); }
on('manual', d => { trae = ''; const g = d && app.byId(d.id); if (g && d.k) { (app.P.manuales ||= {})[g.id] = d.k; delete app.P.leido?.[g.id]; if (V?.id === g.id) V = null; app.save(); play('ok'); toast($t('Manual añadido')); } else if (d?.error) toast(AVISO[d.error] || AVISO.roto); app.render(); });
async function descarga(g) {
  if (trae) return; trae = g.id; app.render(); let mal = ''; try { const m = await manualSS(g); if (!m) mal = $t('ScreenScraper no tiene el manual de este juego'); else if (native) return void call('manualNet', g.id, m); else mal = EN_PC; } catch (e) { mal = $t('No se ha podido descargar'); } trae = ''; app.render(); toast(mal);
}
on('library', () => { FICHAS.clear(); V = null; });
const quita = g => app.confirm($t('¿Quitar este manual?'), $t('Se borra la copia que guardó la aplicación. Tu archivo PDF no se toca.'), $t('Quitar'), () => { call('deleteManual', app.P.manuales[g.id]); delete app.P.manuales[g.id]; delete app.P.leido?.[g.id]; if (V?.id === g.id) V = null; app.save(); app.render(); toast($t('Manual quitado')); });
export const opManual = (g, opt) => claveDe(g) ? opt('man', 'libro', app.P.leido?.[g.id] ? `${$t('Manual, página {0}', app.P.leido[g.id])}` : $t('Leer el manual'), () => leer(g)) : opt('man', 'libro', $t('Añadir el manual'), () => elige(g));
export function vCaja() {
  const g = app.byId(app.ui.sheet); if (!g) return ''; const k = claveDe(g), propio = !!app.P.manuales?.[g.id], disco = SYS[g.sys].disc, p = app.P.leido?.[g.id], opt = (id, ic, t, a) => `<button class="opt" ${nav('ca-' + id, a)}>${icon(ic)}<span>${t}</span></button>`;
  return `<div class="who">${app.thumb(g, 'cart')}<div><small>${esc([sysName(g), g.year].filter(Boolean).join(' · '))}</small><h2>${esc(g.title)}</h2><small>${disco ? k ? $t('El disco y su manual') : $t('El disco') : k ? $t('El cartucho y su manual') : $t('El cartucho')}</small></div>${equis('ca-x')}</div>
  <div class="opts">${k ? opt('leer', 'libro', p ? `${$t('Seguir leyendo')}<small>${$t('Página {0}', p)}</small>` : $t('Leer el manual'), () => leer(g)).replace('<button', '<button data-first') : opt('pon', 'mas', `${$t('Añadir el manual')}<small>${$t('Un PDF tuyo')}</small>`, () => elige(g)).replace('<button', '<button data-first')}${opt('jugar', 'play', $t('Jugar'), () => { app.closeModal(true); app.launch(g); })}</div>
  ${!k && ssOn() ? link('ca-ss', trae === g.id ? $t('Buscando el manual…') : $t('Buscarlo en ScreenScraper'), $t('Se descarga con tu cuenta'), () => descarga(g), 'baja') : ''}${propio ? link('ca-q', $t('Quitar el manual'), $t('O elegir otro PDF después'), () => quita(g), 'papelera') : ''}${k ? '' : note($t('Si tus manuales están en la carpeta «manuals» de cada consola, con el mismo nombre que el juego, salen solos.'))}`;
}
