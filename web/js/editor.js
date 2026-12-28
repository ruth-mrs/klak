import { $t } from './idioma.js';
import { app, nav, esc, btn, chips, toggle, slider, field, link, choose, toast } from './kit.js'; import { icon } from './icons.js'; import { play } from './sfx.js';
import { WALLS, PANELS, FONTS, TITLES, WEIGHTS, FOCUS, BUILTIN, putImage, getImage, pickImage, pickFile } from './state.js';
import { toHsl, toHex, legible } from './color.js'; import { viste, pareja, conModo, MODOS } from './aspecto.js'; import { familia } from './theme.js'; import * as shop from './tienda.js';
const SKIN = { '': $t('Ninguno'), nes: 'NES', gb: 'Game Boy', md: 'Mega Drive', snes: 'Super Nintendo', ps1: 'PlayStation', psone: 'PS one', saturn: 'Saturn', n64: 'Nintendo 64', dc: 'Dreamcast', ps2: 'PlayStation 2', gc: 'GameCube', ds: 'Nintendo DS', psp: 'PSP', wii: 'Wii', '3ds': 'Nintendo 3DS', switch: 'Switch' };
const TALLAS = [[.9, $t('Pequeño'), .8], [1, $t('Normal'), 1], [1.12, $t('Grande'), 1.2], [1.25, $t('Enorme'), 1.45]], LETRAS = ['moderna', 'limpia', 'suave', 'ancha', 'grotesca', 'legible', 'libro'], FONDOS = ['seda', 'foco', 'horizonte', 'franjas', 'grano', 'liso', 'aurora', 'aero', 'olas', 'burbujas', 'arte', 'imagen'];
export const HUES = ['#e0365f', '#e5484d', '#f2762e', '#f0a800', '#5a9e2f', '#0f9f87', '#22a7d0', '#3b6fe0', '#7a55e0', '#c94fd0', '#1f2430', '#ffffff'], BASES = ['#f2f3f7', '#ffffff', '#f5efe4', '#fff0f3', '#e8f5f0', '#cbd4a4', '#dfe6ee', '#121317', '#000000', '#17123b', '#25132e', '#1a2430'];

export function swatches(id, cols, val, set, live, first = '') {
  const { ui } = app, open = ui.pick?.id === id, base = /^#[0-9a-f]{6}$/i.test(val || '') ? val : '#888888', v = open ? ui.pick.v : toHsl(base), upd = (i, n, r) => { ui.pick.v[i] = n; live(toHex(ui.pick.v)); r && app.render(); };
  return `<div class="sws"><div class="tinta">${first}${cols.map(c => `<button class="swt ${val === c ? 'on' : ''}" style="--c:${c}" aria-label="${$t('Color {0}', c)}" ${nav(id + c.slice(1), () => { ui.pick = null; set(c); })}></button>`).join('')}<button class="swt pick ${open ? 'on' : ''}" aria-label="${$t('Color a medida')}" ${nav(id + 'x', () => { ui.pick = open ? null : { id, v }; app.render(); })}>${icon('mas')}</button></div></div>${open ? `<div class="hsl">${slider(id + 'h', $t('Tono'), v[0], 0, 360, 4, (n, r) => upd(0, n, r), n => n + '°')}${slider(id + 's', $t('Saturación'), v[1], 0, 100, 2, (n, r) => upd(1, n, r), n => n + ' %')}${slider(id + 'l', $t('Luz'), v[2], 0, 100, 2, (n, r) => upd(2, n, r), n => n + ' %')}</div>` : ''}`;
}

function tinta(k, c, quieto) {
  const { P } = app, t = P.theme, v = viste({ ...t, follow: false }, P), otra = !!v.dark !== !!t.dark; let p;
  if (k === 'base') { P.modo = 'tema'; p = { base: c, dark: toHsl(c)[2] < 48, ink: '', paper: '', alt: null, accent: legible(v.accent, c, 2.4), accent2: legible(v.accent2, c, 2.4) }; }
  else { c = legible(c, v.base, 1.9); p = otra ? { [k]: legible(c, t.base), alt: { base: v.base, accent: v.accent, accent2: v.accent2, ...t.alt, [k]: c } } : { [k]: c, alt: t.alt ? { ...t.alt, [k]: legible(c, t.alt.base) } : null }; }
  if (k === 'accent') p.follow = false; app.setTheme(p, quieto);
}
const texto = p => { Object.assign(app.P.texto ||= {}, p); play('cambio'); app.save(); app.aspecto(); app.render(); };
async function traeLetra() {
  const f = await pickFile('.ttf,.otf,.woff,.woff2'); if (!f) return; if (f.size > 12e6) return toast($t('Ese archivo es demasiado grande')); try { await new FontFace('Prueba', await f.arrayBuffer()).load(); } catch { return toast($t('Ese archivo no es un tipo de letra (.ttf, .otf o .woff2)')); }
  await putImage('fuente', f); texto({ font: 'propia', title: '', propia: { n: String(f.name || '').replace(/\.\w+$/, '').slice(0, 24) || $t('La tuya'), r: Date.now() } }); toast($t('Tu letra ya está puesta'));
}
const muestra = (k, on, t, n, a, w) => `<button class="${on ? 'on' : ''}" ${nav(k, a)}><b style="font-family:${esc(t)};--w:${w || 600}">Aa</b><small>${esc(n)}</small></button>`;
const letras = (pre, L, val, set, primero) => `<div class="letras">${primero}${L.map(k => { const f = FONTS[k] || TITLES[k]; return muestra(pre + k, val === k, f[1], f[0], () => set(k), f[2]?.[2] || 700); }).join('')}</div>`;

async function ponFondo(v) { if (v === 'imagen') { const b = await pickImage(1920); if (b) return app.fondoNuevo(b); if (!await getImage('wall')) return; } app.setTheme({ wall: v }); }
const fondo = (t, v, k) => `<button class="${t.wall === k ? 'on' : ''}" ${nav('wa-' + k, () => ponFondo(k))}><s>${/^(arte|imagen)$/.test(k) ? `<i class="otro">${icon(k === 'arte' ? 'biblioteca' : 'foto')}</i>` : `<b class="wl" data-wall="${k}"><i></i></b>`}</s><span>${esc(WALLS[k])}</span></button>`;

function modos(t, P) {
  const o = pareja(t), [c, n] = t.dark ? [o, t] : [t, o], m = (k, a, b, x) => `<button class="${(P.modo || 'tema') === k ? 'on' : ''}" ${nav('mo-' + k, () => { P.modo = k; play('cambio'); app.save(); app.aspecto(); app.render(); })}><u style="--a:${a.base};--b:${b.base};--c:${x}"></u>${MODOS[k]}</button>`;
  return field($t('Claro u oscuro'), `<div class="modos">${m('tema', t, t, t.accent)}${m('claro', c, c, c.accent)}${m('oscuro', n, n, n.accent)}${m('auto', c, n, c.accent)}</div>`);
}

export function vTema() {
  const { P, ui } = app, t = P.theme, x = P.texto || {}, suyo = conModo(t), v = viste({ ...t, follow: false }, P), de = t.id === 'propio' && (BUILTIN[t.de] || P.installed[t.de] || /^u\d+$/.test(t.de || '') && P.saved[+t.de.slice(1)]);
  const seg = `<div class="scope dos"><button class="${ui.adj ? '' : 'on'}" ${nav('tm-pick', () => { ui.adj = false; play('cambio'); app.render(); })}>${$t('Elegir un tema')}</button><button class="${ui.adj ? 'on' : ''}" ${nav('tm-adj', () => { ui.adj = true; play('cambio'); app.render(); })}>${$t('Personalizar')}</button></div>`;
  if (!ui.adj) return seg + shop.vThemes() + `<div class="field">${link('imz', $t('Instalar un tema desde un .zip'), '', shop.fromFile, 'carpeta')}${link('im', $t('Pegar un código de tema'), '', app.importTheme, 'enchufe')}${link('gui', $t('Guía para crear temas'), '', () => app.openModal('ayuda'), 'libro')}</div>`;
  const otras = Object.keys(FONTS).filter(k => !LETRAS.includes(k)), verOtras = ui.masLetras || otras.includes(x.font), base = FONDOS.filter(k => WALLS[k]), resto = Object.keys(WALLS).filter(k => !base.includes(k)), verResto = ui.masFondos || resto.includes(t.wall), talla = x.size || 1;
  let h = seg + (suyo ? modos(t, P) : '')
    + field($t('Color'), swatches('ac', HUES, v.accent, c => tinta('accent', c), c => tinta('accent', c, true)) + (t.skin ? '' : toggle('fol', $t('El color cambia con cada juego'), t.follow, f => app.setTheme({ follow: f }), $t('Sale de la carátula del juego que tengas elegido'))))
    + field($t('Letra'), letras('lt-', [...LETRAS, ...(verOtras ? otras : [])], x.font || '', k => texto({ font: k }), muestra('lt-', !x.font, familia(t.title || t.font), $t('La del tema'), () => texto({ font: '' }), 700)) + (x.propia ? `<div class="letras">${muestra('lt-propia', x.font === 'propia', familia('propia'), x.propia.n, () => texto({ font: 'propia' }))}</div>` : '') + (verOtras ? '' : link('lt-mas', $t('Ver más letras'), $t('Otras {0}: de píxeles, estrecha, de máquina…', otras.length), () => { ui.masLetras = true; app.render(); }, 'mas')) + link('lt-mia', $t('Usar una letra tuya'), $t('Un archivo .ttf, .otf o .woff2'), traeLetra, 'carpeta'))
    + field($t('Tamaño del texto'), `<div class="tallas">${TALLAS.map(([k, n, e]) => `<button class="${talla === k ? 'on' : ''}" ${nav('ta-' + k * 100, () => texto({ size: k }))}><b style="font-size:${e}rem">A</b>${n}</button>`).join('')}</div>`)
    + field($t('Fondo'), `<div class="fondos">${[...base, ...(verResto ? resto : [])].map(k => fondo(t, v, k)).join('')}${verResto ? '' : `<button ${nav('wa-mas', () => { ui.masFondos = true; app.render(); })}><s><i class="otro">${icon('mas')}</i></s><span>${$t('Más')}</span></button>`}</div>`)
    + `<div class="three">${btn('sv', $t('Guardar'), guarda, { ic: 'ok' })}${de ? btn('dehacer', $t('Volver al original'), () => { shop.use(t.de); toast($t('Tema «{0}» como al principio', de.name)); }, { ic: 'reinicia' }) : ''}</div>`
    + `<div class="field"><button class="row mas ${ui.mas ? 'on' : ''}" ${nav('mas', () => { ui.mas = !ui.mas; play('cambio'); app.render(); })} aria-expanded="${!!ui.mas}"><span>${$t('Más opciones')}<small>${$t('Paneles, títulos, esquinas, compartir…')}</small></span>${icon('der')}</button></div>`;
  if (ui.mas) h += field($t('Color secundario'), swatches('a2', HUES, v.accent2, c => tinta('accent2', c), c => tinta('accent2', c, true))) + field($t('Color de fondo'), swatches('ba', BASES, v.base, c => tinta('base', c), c => tinta('base', c, true)))
    + field($t('Paneles'), chips('pa', PANELS, t.panel, p => app.setTheme({ panel: p }))) + field($t('Cómo se marca lo elegido'), chips('fc', FOCUS, t.focus || 'anillo', f => app.setTheme({ focus: f })))
    + field($t('Letra de los títulos'), letras('ti-', [...Object.keys(TITLES), 'libro', 'pixel', 'grotesca'], x.title || '', k => texto({ title: k }), muestra('ti-', !x.title, familia(x.font || t.title || t.font), $t('La misma'), () => texto({ title: '' }), 700)))
    + field($t('Grosor de la letra'), chips('gr', WEIGHTS, x.weight || t.weight || 'normal', w => texto({ weight: w })))
    + `<div class="field">${toggle('cp', $t('Títulos en mayúsculas'), x.caps ? x.caps === 'si' : t.caps, c => texto({ caps: c ? 'si' : 'no' }))}${slider('es', $t('Separación entre letras'), x.space ?? t.space ?? 0, 0, 12, 1, (n, r) => { P.texto.space = n; app.save(); app.aspecto(); r && app.render(); }, n => n ? '+' + n : $t('Normal'))}</div>`
    + `<div class="field">${choose('sk', $t('Detalles de consola'), SKIN, t.skin || '', s => app.setTheme({ skin: s }), $t('Formas de los botones y los rótulos'))}${toggle('mv', $t('Fondo en movimiento'), t.move, m => app.setTheme({ move: m }))}${slider('ra', $t('Esquinas'), t.radius, 0, 30, 1, (n, r) => { app.setTheme({ radius: n }, true); r && app.render(); }, n => n)}${t.panel === 'cristal' ? slider('bl', $t('Desenfoque del cristal'), t.blur, 0, 40, 2, (n, r) => { app.setTheme({ blur: n }, true); r && app.render(); }) : ''}</div>`
    + field($t('Compartir'), link('exz', $t('Exportar como archivo .zip'), $t('Para compartirlo o publicarlo en la tienda'), shop.exportFile, 'sube') + link('ex', $t('Copiar el código del tema'), $t('Se pega en otra consola, sin archivos'), app.exportTheme, 'enchufe'));
  return h;
}
function guarda() { const { P } = app; app.askText($t('Guardar el tema'), $t('Ponle un nombre'), $t('Mi tema') + ' ' + (P.saved.length + 1), 28, n => { const { de, ...t } = shop.conTexto(P.theme, P); P.saved.push({ ...t, name: n || $t('Mi tema') }); Object.assign(P.theme, { id: 'u' + (P.saved.length - 1), name: n || $t('Mi tema'), de: '' }); play('ok'); app.save(); app.render(); toast($t('Guardado en «Tuyos»')); }); }
