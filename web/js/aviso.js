import { $t, lengua } from './idioma.js';
import { app, btn, esc, link, nav } from './kit.js'; import { md } from './tienda.js';
const LICENCIAS = [['GPL-3.0.txt', $t('Esta aplicación'), 'GNU GPL 3.0'], ['three-MIT.txt', 'three.js', $t('MIT · dibujo en 3D')], ['letras-OFL-1.1.txt', $t('Los tipos de letra'), 'SIL Open Font License 1.1'], ['Apache-2.0.txt', $t('AndroidX, Kotlin y JSpecify'), $t('Apache 2.0 · piezas de la app de Android')]];
const T = {}; let cual = null;
const trae = f => { if (T[f] === undefined) { T[f] = ''; fetch('legal/' + f).then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { T[f] = t; }).catch(() => { T[f] = $t('No se ha podido abrir el texto.'); }).finally(() => /^(aviso|licencia)$/.test(app.ui.modal) && app.render()); } return T[f]; };
const cabeza = (t, s) => `<div class="who"><div>${s ? `<small>${esc(s)}</small>` : ''}<h2>${esc(t)}</h2></div>${btn('av-x', '', () => app.closeModal(), { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') })}</div>`;
export const openAviso = () => app.openModal('aviso');
export function vAviso() {
  const t = trae(lengua === 'es' ? 'aviso.md' : 'notice.md'), [, titulo = ''] = /^# (.+)/.exec(t) || [];
  return cabeza($t('Acerca de y aviso legal'), titulo) + `<div class="doc">${t ? md(t.replace(/^# .+\n/, '')) : `<p class="espera">${$t('Abriendo…')}</p>`}</div>` + (t ? LICENCIAS.map(l => link('av-' + l[0].slice(0, 4), l[1], l[2], () => { cual = l; app.openModal('licencia'); })).join('') : '');
}
export function vLicencia() { if (!cual) return ''; const t = trae(cual[0]); return cabeza(cual[1], cual[2]) + `<div class="doc lic">${t ? t.split(/\n\s*\n/).filter(p => /\w/.test(p)).map((p, i) => `<p ${nav('li-' + i, () => 0)}>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('') : `<p class="espera">${$t('Abriendo…')}</p>`}</div>`; }
export const conPermiso = hacer => app.P.online ? hacer() : app.confirm($t('¿Buscar imágenes en internet?'), $t('Vienen de webs de terceros, que verán tu dirección IP y el juego que buscas. Los derechos de cada imagen son de sus dueños. Puedes apagarlo en Ajustes > Juegos.'), $t('Buscar'), () => { app.P.online = true; app.save(); hacer(); });
