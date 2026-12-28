import { $t, $n, LOC, bajo } from './idioma.js';
import { app, nav, btn, $, $$, esc, field, link, note, chips, toast } from './kit.js'; import { call, native, solo, send, on } from './state.js'; import { ask } from './net.js';
import { SYS, sysName } from './data.js'; import { icon, sysIcon } from './icons.js'; import { play, hush } from './sfx.js'; import { pauseScene } from './fondos.js';
import { logPlay } from './inicio.js'; import * as ra from './ra.js'; import * as dc from './discord.js'; import { libreta } from './notas.js'; import { lector, claveDe } from './manual.js';
const ahora = () => Date.now(), propio = native && call('uptime') > 0, reloj = () => propio ? call('uptime') : ahora(), ms = s => s.ms + (s.t ? Math.max(0, reloj() - s.t) : 0);
const apunta = s => { if (propio) { app.P.enCurso = { id: s.id, emu: s.emu, esRetro: s.esRetro, ms: s.ms, t: s.t, boot: sesion().boot }; app.save(); } }, sesion = () => { try { return JSON.parse(call('session')) || {}; } catch { return {}; } };
const corre = s => { s.t ||= reloj(); apunta(s); }, para = s => { s.ms = ms(s); s.t = 0; apunta(s); };
export function recupera() {
  const c = app.P.enCurso; if (!c) return; delete app.P.enCurso; if (!propio || !app.byId(c.id)) return app.save(); const S = sesion(), mismo = Math.abs(S.boot - c.boot) < 6e4; if (c.t && (!mismo || c.t > reloj())) c.t = 0;
  const s = { id: c.id, emu: c.emu, esRetro: c.esRetro, t: c.t, ms: c.ms || 0, tab: 'partida', pausa: false }; if (S.playing && S.out) { para(s); app.ui.susp = s; return; } app.ui.playing = s; if (S.playing) { apunta(s); encierra(); send('pause', true); return; } if (s.t) s.t = Math.max(s.t, reloj() - 144e5); acaba(true);
}
const rato = x => { const m = Math.floor(x / 6e4); return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h ${m % 60 ? m % 60 + ' min' : ''}`; }, juego = s => app.byId(s.id), total = s => app.tiempo((app.P.mins[s.id] || 0) + (juego(s)?.mins || 0) + Math.floor(ms(s) / 6e4)) || '0 min';
const conf = () => (app.P.partida ||= { boton: 'home', oscuro: 0 }); let tecla = null; const llave = nueva => { if (nueva || !tecla) try { tecla = JSON.parse(call('pauseKey') || 'null'); } catch {} return tecla || { on: false, button: conf().boton, launcher: false }; };

export function empieza(g, emu, retro) {
  app.ui.susp = null; const s = app.ui.playing = { id: g.id, emu, esRetro: retro, t: reloj(), ms: 0, tab: 'partida', pausa: false }; apunta(s); encierra(); if (retro && native) setTimeout(() => sondea(s, 9), 5000);
}
function encierra() { setTimeout(() => app.suelta(), 1600); pauseScene(true); hush(true); document.body.classList.add('playing'); toca = ahora(); panel(); }
function suelta() { hush(false); pauseScene(false); document.body.classList.remove('playing'); $('#over').hidden = true; send('pausa', null); send('pause', false); send('home'); }
async function sondea(s, veces) { if (app.ui.playing !== s || s.retro === 1) return; if (!s.pausa) { const r = await ask('retroStatus'); if (app.ui.playing !== s) return; s.retro = r.status === 200 ? 1 : 0; panel(); if (s.retro) return; veces--; } if (veces > 0) setTimeout(() => sondea(s, veces), 7000); }
export const pausa = () => { if (native) call('pauseGame'); else send('pausa-ver'); };
export function sigue(orden = '') {
  const s = app.ui.playing || app.ui.susp; if (!s) return;
  if (s.duda && app.ui.susp === s) { const g = juego(s), listo = () => { s.duda = false; }; return app.confirm(`${$t('Seguir con {0}', g?.title || $t('el juego'))}`, $t('Volviste aquí sin pasar por el menú de pausa. ¿Cerraste el juego en el emulador o sigue abierto?'), $t('Sigue abierto'), () => { listo(); sigue(orden); }, g && [$t('Lo cerré: abrirlo'), () => { listo(); acaba(true); app.launch(g); }]); }
  const volvia = !!app.ui.susp || s.fuera; app.ui.playing = s; app.ui.susp = null; s.pausa = s.fuera = false; s.pide = null; corre(s); send('pausa', null); if (volvia) send('pause', true);
  if (native) call('resumeGame', orden); encierra(); if (volvia) app.render();
}
const alInicio = d => { const s = app.ui.playing; if (!s) return; para(s); s.pausa = s.fuera = false; s.duda = !!d?.duda; app.ui.susp = s; app.ui.playing = null; suelta(); app.ui.tab = 'inicio'; app.ui.focus = null; app.render(); };
export function acaba(callado) {
  const s = app.ui.playing || app.ui.susp; if (!s) return; para(s); const m = Math.round(s.ms / 6e4), g = juego(s), { P } = app; P.mins[s.id] = (P.mins[s.id] || 0) + m; logPlay(m, s.id); if (g && !g.demo) { dc.ended(g, m); ra.news(g); }
  app.ui.playing = app.ui.susp = null; delete P.enCurso; suelta(); if (!callado) play('atras'); app.save(); app.render();
}
export const cierra = () => { const s = app.ui.playing || app.ui.susp; if (s && native) call('quitGame', s.retro === 1); acaba(); };

function filas(s) {
  const r = s.retro === 1, B = [...(r ? [['guardar', 'guardar', $t('Guardar estado')], ['cargar', 'cargar', $t('Cargar estado')], ['rapido', 'rapido', s.ff ? $t('Velocidad normal') : $t('Avance rápido')], ['reinicia', 'reinicia', $t('Reiniciar')]] : []), ...(s.foto ? [['foto', s.guardada ? 'ok' : 'foto', s.guardada ? $t('Captura guardada') : $t('Guardar captura')]] : [])];
  return [[['seguir', 'play', $t('Continuar')]], B, r || llave().on ? [['menu', 'ajustes', $t('Menú de {0}', s.emu)]] : [], [['inicio', 'inicio', $t('Ir al inicio'), $t('El juego se queda en pausa')]], [['salir', 'cerrar', $t('Cerrar el juego')]]].filter(f => f.length);
}
const pregunta = (t, p, si, hace) => { const s = app.ui.playing; s.pide = { t, p, si, hace, k: 0 }; pinta(); }, HACE = {
  seguir: () => sigue(), guardar: () => { sigue('SAVE_STATE'); toast($t('Guardando el estado…')); }, rapido: s => { s.ff = !s.ff; sigue('FAST_FORWARD'); }, menu: s => sigue(s.retro === 1 ? 'MENU_TOGGLE' : 'menu'),
  cargar: () => pregunta($t('¿Cargar el estado guardado?'), $t('Volverás a ese momento y perderás lo que hayas avanzado desde entonces.'), $t('Cargar'), () => { sigue('LOAD_STATE'); toast($t('Cargando el estado…')); }),
  reinicia: () => pregunta($t('¿Empezar de nuevo?'), $t('El juego se reiniciará, como al pulsar RESET. Perderás lo que no hayas guardado.'), $t('Reiniciar'), () => sigue('RESET')),
  foto: s => guardaFoto(s), inicio: () => { if (native) call('goHome'); alInicio(); }, salir: s => pregunta(`${$t('¿Cerrar {0}?', juego(s)?.title || $t('el juego'))}`, $t('Perderás lo que no hayas guardado dentro del juego.'), $t('Cerrar'), cierra),
};
function guardaFoto(s) { if (s.guardada) return; const id = call('saveShot', juego(s)?.title || $t('Juego')); if (!id) return toast($t('No se ha podido guardar la captura')); (app.P.album ||= []).unshift({ id, g: s.id, t: ahora() }); s.guardada = true; app.save(); play('ok'); pinta(); toast($t('Captura guardada en el álbum')); }
const hace = id => { const s = app.ui.playing; if (!s?.pausa) return; if (s.pide) { const p = s.pide; if (id !== 'si' && id !== 'no') return; s.pide = null; if (id === 'si') p.hace(); else { play('atras'); pinta(); } return; } if (HACE[id]) { s.f = id; if (id !== 'foto') play('ok'); HACE[id](s); } };
const ICO = id => `<i>${icon(id)}</i>`, boton = (s, [id, ic, t, sub]) => `<button data-p="${id}" class="${s.f === id ? 'f' : ''}">${ICO(ic)}<span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
function pinta() {
  const s = app.ui.playing, g = s && juego(s); if (!s?.pausa || !g) return; const F = filas(s); if (!F.flat().some(x => x[0] === s.f)) s.f = 'seguir'; const root = document.documentElement;
  const cuerpo = s.pide ? `<div class="pide"><h2>${esc(s.pide.t)}</h2><p>${esc(s.pide.p)}</p><div>${[['no', $t('Cancelar')], ['si', s.pide.si]].map(([id, t], i) => `<button data-p="${id}" class="${i ? 'go' : ''} ${s.pide.k === i ? 'f' : ''}"><span>${esc(t)}</span></button>`).join('')}</div></div>`
    : F.map(f => f.length > 1 || /^(guardar|foto)$/.test(f[0][0]) ? `<div class="losas">${f.map(x => boton(s, x)).join('')}</div>` : boton(s, f[0])).join('');
  send('pausa', { css: root.getAttribute('style'), data: { ...root.dataset }, fuera: !!s.fuera, clave: s.pide ? 'pide' : 'menu',
    html: `<section class="menu"><header>${sysIcon(g.sys)}<div><small>${$t('En pausa')}</small><h1>${esc(g.title)}</h1></div></header>${cuerpo}</section><aside>${s.art && (!s.fuera || solo) ? `<img alt="" src="${s.art}">` : ''}<p><b>${rato(s.ms)}</b><small>${$t('Esta partida')}</small></p><p><b>${total(s)}</b><small>${$t('En total')}</small></p></aside><footer><span class="hint"><b class="k kA">A</b>${$t('Elegir')}</span><span class="hint"><b class="k kB">B</b>${s.pide ? $t('Cancelar') : $t('Continuar')}</span>${app.ui.libre || s.pide || solo ? '' : '<span class="hint"><b class="k w">L</b><b class="k w">R</b>' + $t('Panel de abajo') + '</span>'}</footer>` });
}
export function press(b) {
  const s = app.ui.playing; if (!s.pausa) { if (/^(a|b|start)$/.test(b)) pausa(); return; }
  if (s.pide) { if (b === 'a') return hace(s.pide.k ? 'si' : 'no'); if (b === 'b') return hace('no'); if (/left|right|up|down/.test(b)) { s.pide.k ^= 1; play('mover'); pinta(); } return; }
  if (b === 'b' || b === 'start') return hace('seguir'); if (b === 'a') return hace(s.f); if (b === 'l' || b === 'r') { const T = pestañas(juego(s)).map(x => x[0]), n = T.length; s.tab = T[(T.indexOf(s.tab) + (b === 'l' ? n - 1 : 1)) % n]; play('cambio'); return panel(); }
  const F = filas(s), i = F.findIndex(f => f.some(x => x[0] === s.f)), j = F[i].findIndex(x => x[0] === s.f); let to; if (b === 'left' || b === 'right') to = F[i][j + (b === 'left' ? -1 : 1)]; if (b === 'up' || b === 'down') { const f = F[(i + (b === 'up' ? F.length - 1 : 1)) % F.length]; s.col = F[i].length > 1 ? j : s.col || 0; to = f[Math.min(s.col, f.length - 1)]; } if (to) { s.f = to[0]; play('mover'); pinta(); }
}

const TODAS = [['partida', $t('Partida')], ['logros', $t('Logros')], ['notas', $t('Notas')], ['manual', $t('Manual')]], pestañas = g => claveDe(g) ? TODAS : TODAS.slice(0, 3), pon = (e, h) => { if (e && e.puesto !== h) { e.puesto = h; e.innerHTML = h; return true; } }; let toca = 0;
export function panel() {
  const s = app.ui.playing, g = s && juego(s), o = $('#over'); if (!g) return; o.hidden = false; if (!$('.comp')) { o.innerHTML = '<div class="comp"><header></header><div class="tabs"></div><section></section></div><button class="apagada" data-p="luz" aria-label="' + $t('Encender la pantalla') + '" hidden></button>'; }
  const c = $('.comp'), [h, t, z] = c.children; c.classList.toggle('pausa', s.pausa); if (h.dataset.g !== g.id) { h.dataset.g = g.id; h.puesto = null; }
  if (pon(h, `${app.thumb(g)}<div><small>${s.pausa ? $t('En pausa') : $t('Jugando ahora')}</small><h2>${esc(g.title)}</h2><small>${esc([sysName(g), s.emu].filter(Boolean).join(' · '))}</small></div><button class="btn sq" data-p="oscuro" aria-label="${$t('Oscurecer esta pantalla')}">${icon('luna')}</button><button class="btn go" data-p="${s.pausa ? 'seguir' : 'pausa'}">${icon(s.pausa ? 'play' : 'pausa')}${s.pausa ? $t('Continuar') : $t('Pausa')}</button>`)) { app.fillThumbs([h.querySelector('canvas')]); retrata(s, h.querySelector('canvas')); }
  pon(t, pestañas(g).map(([k, n]) => `<button class="${s.tab === k ? 'on' : ''}" data-p="t-${k}">${n}</button>`).join('')); if (z.dataset.t !== s.tab + g.id) { z.dataset.t = s.tab + g.id; z.className = 'z-' + s.tab; z.puesto = null; z.innerHTML = ''; if (s.tab === 'notas') libreta(z, g); if (s.tab === 'manual') lector(z, g); } if (s.tab === 'partida') vPartida(s, g, z); if (s.tab === 'logros') vLogros(s, g, z);
}
const orden = (id, ic, t) => `<button class="opt" data-p="r-${id}">${icon(ic)}<span>${t}</span></button>`;
function vPartida(s, g, z) {
  const L = ra.raOn() && ra.known(g); pon(z, `<div class="cifras"><p><b id="el">${rato(ms(s))}</b><small>${$t('Esta partida')}</small></p><p><b>${total(s)}</b><small>${$t('En total')}</small></p><p><b>${L && L[1] ? `${L[0]}/${L[1]}` : '–'}</b><small>${$t('Logros')}</small></p></div>`
    + (s.retro === 1 ? `<div class="opts">${orden('SAVE_STATE', 'guardar', $t('Guardar estado'))}${orden('LOAD_STATE', 'cargar', s.seguro ? $t('Toca otra vez para cargar') : $t('Cargar estado'))}${orden('FAST_FORWARD', 'rapido', s.ff ? $t('Velocidad normal') : $t('Avance rápido'))}${orden('MENU_TOGGLE', 'ajustes', $t('Menú de RetroArch'))}</div>`
      : s.esRetro && s.retro === 0 ? note($t('RetroArch deja guardar y cargar estados desde aquí. En RetroArch, activa Ajustes › Red › Comandos de red y vuelve a abrir el juego.')) : note(native ? llave().on ? $t('Guarda la partida dentro del juego o desde el menú de {0}, que tienes en la pausa.', esc(s.emu)) : $t('Guarda la partida dentro del juego.') : $t('Es un juego de muestra: con uno tuyo, aquí se abriría el emulador.')))
    + (native && !llave().on ? note($t('También puedes abrir la pausa con un botón del mando: se enciende en Ajustes › Consola.')) : ''));
}
function vLogros(s, g, z) {
  if (!ra.raOn()) return pon(z, note($t('Conecta tu cuenta de RetroAchievements en Ajustes › Conexiones para ver aquí los logros mientras juegas.'))); const L = s.lg ||= { wait: true }; if (!L.pedido) { L.pedido = 1; ra.progress(g, L.otra).then(v => { L.v = v; }).catch(() => { L.err = 1; }).finally(() => { L.wait = false; panel(); }); }
  pon(z, L.wait ? '<p class="espera">' + $t('Consultando RetroAchievements…') + '</p>' : L.err || !L.v ? `<p class="espera">${L.err ? $t('No hay conexión con RetroAchievements') : $t('No he reconocido este juego. Puedes elegirlo a mano en sus opciones, en Logros.')}</p>` : `<div class="logros">${[...L.v.list].sort((a, b) => !!a.at - !!b.at).map(ra.ficha).join('')}</div><button class="btn wide" data-p="lg">${icon('reinicia')}${$t('Actualizar')}</button>`);
}
function retrata(s, c, n = 0) { if (s.art || app.ui.playing !== s || !c?.isConnected) return; if (c.classList.contains('on')) { try { s.art = c.toDataURL('image/webp', .9); pinta(); } catch {} } else if (n < 40) setTimeout(() => retrata(s, c, n + 1), 250); }
$('#over').addEventListener('click', e => {
  const id = e.target.closest('[data-p]')?.dataset.p, s = app.ui.playing; toca = ahora(); if (!id || !s) return; if (id === 'luz' || id === 'oscuro') return luz(id === 'oscuro'); if (id === 'pausa') { play('ok'); return pausa(); } if (id === 'seguir') return hace('seguir'); if (id === 'lg') { s.lg = { wait: true, otra: true }; return panel(); }
  if (id.startsWith('t-')) { s.tab = id.slice(2); play('cambio'); return panel(); } if (id.startsWith('r-')) { const k = id.slice(2); if (k === 'LOAD_STATE' && !s.seguro) { s.seguro = setTimeout(() => { s.seguro = 0; panel(); }, 3500); play('mover'); return panel(); } clearTimeout(s.seguro); s.seguro = 0; if (k === 'FAST_FORWARD') s.ff = !s.ff; call('vibrate', 14); if (s.pausa) sigue(k); else call('retro', k); panel(); toast({ SAVE_STATE: $t('Guardando el estado…'), LOAD_STATE: $t('Cargando el estado…'), FAST_FORWARD: s.ff ? $t('Avance rápido') : $t('Velocidad normal'), MENU_TOGGLE: $t('Menú de RetroArch') }[k]); }
}); $('#over').addEventListener('pointerdown', () => { toca = ahora(); }, true);
const luz = apagar => { const a = $('.apagada'); if (!a) return; a.hidden = !apagar; if (apagar) hora(); }, hora = () => { const a = $('.apagada'); if (a && !a.hidden) pon(a, `<b>${new Date().toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}</b><small>${$t('Toca para encender')}</small>`); };
let antes = ahora(); export function tic() { const d = ahora() - antes, s = app.ui.playing; antes = ahora(); if (!s) return; if (d > 9e4 && s.t && !propio) s.t = Math.min(ahora(), s.t + d - 5000); const e = $('#el'); if (e) e.textContent = rato(ms(s)); hora(); const q = conf().oscuro; if (q && !s.pausa && !/notas|manual/.test(s.tab) && ahora() - toca > q * 1000) luz(true); }

on('pausa-hola', () => { const s = app.ui.playing; if (!s) { send('pausa', null); if (native) call('goHome'); return; } para(s); s.pausa = true; s.pide = null; s.f = 'seguir'; s.foto = !!call('hasShot'); s.guardada = false; app.ui.libre = !!(native && app.P.freeBottom && /^(nds|3ds)$/.test(juego(s)?.sys)); luz(false); play('abrir'); panel(); pinta(); });
on('pausa-toca', id => hace(id)); on('captura', () => { const s = app.ui.playing; if (s?.pausa && !s.foto) { s.foto = true; pinta(); } });
on('lejos', () => { const s = app.ui.playing; if (!s || s.pausa) return; para(s); s.pausa = true; s.pide = null; s.f = 'seguir'; panel(); }); on('seguir', () => { if (app.ui.playing?.pausa) hace('seguir'); });
on('fuera', () => { const s = app.ui.playing; if (!s) return; s.fuera = true; para(s); send('pause', false); send('home'); app.pushTop(); }); on('inicio', alInicio); on('fin', () => acaba());
on('boton', () => { llave(true); if (app.ui.modal === 'boton' || app.ui.tab === 'ajustes') app.render(); });
on('tecla', d => { if (!esperando) return; if (!d?.ok) return toast($t('Ese lo usan los juegos: prueba con otro')); llave(true); conf().boton = tecla.button; esperando = false; app.save(); play('ok'); app.render(); });
export const arranca = () => { call('setPauseKey', conf().boton); llave(true); if (native) addEventListener('visibilitychange', () => llave(true)); };

const BOTONES = { home: $t('Inicio'), select: $t('Mantener SELECT'), start: 'SELECT + START', sticks: $t('Pulsar los dos sticks') }, nombre = k => BOTONES[k] || $t('Botón') + ' ' + String(k).slice(2); let esperando = false;
export const vAjustes = () => field($t('Mientras juegas'), link('pz-b', $t('Botón de pausa'), llave().on ? $t('Encendido') + ' · ' + nombre(conf().boton) : $t('Apagado · abre el menú de pausa con el mando'), () => { llave(true); app.openModal('boton'); }, 'pausa') + link('pz-r', $t('Guardar y cargar estados'), $t('Con los juegos de RetroArch'), () => app.openModal('estados'), 'guardar')) + field($t('Oscurecer la pantalla inferior al jugar'), chips('pz-o', { 0: $t('Nunca'), 20: $t('A los 20 s'), 60: $t('Al minuto') }, String(conf().oscuro), v => { conf().oscuro = +v; play('cambio'); app.save(); app.render(); }));
const cabeza = (t, s) => `<div class="who"><div><small>${s}</small><h2>${t}</h2></div>${btn('pz-x', '', () => { esperando && call('learnPauseKey', false); esperando = false; app.closeModal(); }, { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') })}</div>`, pasos = l => `<ol class="pasos">${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
export function vBoton() {
  const k = llave(), elige = v => { esperando = v === 'otro'; if (esperando) call('learnPauseKey', true); else { conf().boton = v; call('setPauseKey', v); app.save(); } play('cambio'); app.render(); }, mio = conf().boton;
  return cabeza($t('Botón de pausa'), k.on ? $t('Encendido') : $t('Apagado')) + `<p>${$t('Abre el menú de pausa encima de cualquier juego, también en los de DS y 3DS, que ocupan las dos pantallas. Además hace una foto del juego por si quieres guardarla.')}</p>`
    + (k.on ? '' : pasos([$t('Pulsa «Abrir accesibilidad» y entra en {0}.', `<b>${$t('Klak: botón de pausa')}</b>`), $t('Actívalo. Android enseña a todas las aplicaciones el mismo aviso; aquí solo se usan los botones, durante la partida, y la foto.'), $t('Si dice que es un ajuste restringido, abre la ficha de la aplicación, toca los tres puntos de arriba, elige «Permitir ajustes restringidos» y repite.')]) + `<div class="three">${btn('pz-a', $t('Abrir accesibilidad'), () => native ? call('accessibility') : toast($t('Se abre en la consola')), { cls: 'go' })}${btn('pz-i', $t('Ficha de la aplicación'), () => native ? call('myInfo') : toast($t('Se abre en la consola')))}</div>`)
    + field($t('Qué botón'), chips('pz-k', { ...BOTONES, ...(k.on ? { otro: esperando ? $t('Pulsa ahora el botón…') : mio.startsWith('k:') ? nombre(mio) : $t('Otro botón') } : {}) }, esperando || mio.startsWith('k:') ? 'otro' : mio, elige)) + (k.on ? link('pz-a', $t('Accesibilidad de Android'), $t('Para apagarlo'), () => call('accessibility'), 'ajustes') : note($t('Sin encenderlo, la pausa se abre con el botón de la pantalla inferior. Si usas Klak como pantalla de inicio, también con el botón Inicio.')));
}
export const vEstados = () => cabeza($t('Guardar y cargar estados'), 'RetroArch') + `<p>${$t('Con esto salen en la pausa guardar, cargar, avance rápido y reiniciar. Se activa una vez.')}</p>` + pasos([$t('En RetroArch, entra en {0}.', `<b>${$t('Ajustes › Red')}</b>`), $t('Activa {0} y deja el puerto en {1}.', `<b>${$t('Comandos de red')}</b>`, '<b>55355</b>'), $t('Sal por el menú de RetroArch, para que lo recuerde, y abre un juego desde aquí.')]) + note($t('Los demás emuladores no dejan que otra aplicación guarde por ellos. Con el botón de pausa encendido, «Menú del emulador» te lleva al suyo.')) + `<div class="foot">${btn('pz-ok', $t('Entendido'), () => app.closeModal(), { cls: 'go' })}</div>`;
