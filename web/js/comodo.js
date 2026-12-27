import { app, btn, chips, field, link, toast } from './kit.js'; import { $t, IDIOMAS, lengua, delSistema } from './idioma.js'; import { unzip, zip } from './temas.js'; import { allImages, escribe, pickFile, putImage, resetProfile, saveFile, send, solo } from './state.js'; import { play } from './sfx.js';
const reabre = () => { play('ok'); if (solo) return setTimeout(() => parent.location.reload(), 250); send('reabre'); setTimeout(() => location.reload(), 250); };
export const cambiaIdioma = l => { if (l === lengua) return; app.P.idioma = l === delSistema() ? '' : l; escribe(app.P); reabre(); };
export const vIdioma = id => chips(id, IDIOMAS, lengua, cambiaIdioma);
const TOPE = 40 * 1024 * 1024;
async function guarda() {
  try {
    const F = [], tipos = {}; let n = 0; for (const [k, b] of await allImages()) if (b instanceof Blob && (n += b.size) < TOPE) { tipos[k] = b.type; F.push(['img/' + encodeURIComponent(k), b]); } else if (b?.b instanceof Blob && (n += b.b.size) < TOPE) { const { b: blob, ...resto } = b; tipos[k] = [blob.type, resto]; F.push(['img/' + encodeURIComponent(k), blob]); }
    const f = 'klak-' + new Date().toISOString().slice(0, 10) + '.zip'; await saveFile(f, await zip([['ajustes.json', new Blob([JSON.stringify({ klak: 1, perfil: app.P, tipos })])], ...F])); toast(app.native ? $t('Elige dónde guardarlo') : $t('{0} descargado', f));
  } catch (e) { console.warn(e); toast($t('No se ha podido guardar la copia')); }
}
async function recupera() {
  const f = await pickFile('.zip'); if (!f) return; let d, Z;
  try { Z = await unzip(f, TOPE * 1.2); d = JSON.parse(await Z.get('ajustes.json').text()); if (d.klak !== 1 || !d.perfil?.theme || !d.perfil.layout) throw 0; } catch { return toast($t('Ese archivo no es una copia de Klak')); }
  app.confirm($t('¿Recuperar esta copia?'), $t('Se cambiarán tus ajustes, tus favoritos y tus notas por los de la copia.'), $t('Recuperar'), async () => { try { for (const [k, t] of Object.entries(d.tipos || {})) { const b = Z.get('img/' + encodeURIComponent(k)); if (!b) continue; const [tipo, resto] = [t].flat(), v = new Blob([b], { type: tipo }); await putImage(k, resto ? { ...resto, b: v } : v); } escribe(d.perfil); reabre(); } catch (e) { console.warn(e); toast($t('No se ha podido recuperar la copia')); } });
}
const MIO = 'favs recents mins notas album diario emu emuGame ra discord scrape manuales leido installed catalogs name idioma online seen log'.split(' ');
const restablece = () => app.confirm($t('¿Volver a los ajustes del principio?'), $t('Cambian el tema, el inicio, los sonidos y el aspecto de los juegos. Tus favoritos, notas, horas y cuentas no se tocan.'), $t('Restablecer'), () => { const n = resetProfile(); for (const k of MIO) if (app.P[k] !== undefined) n[k] = app.P[k]; escribe(n); reabre(); });
export const vCopias = () => field($t('Copia de seguridad'), link('cp-g', $t('Guardar una copia de mis ajustes'), $t('Tema, estantería, favoritos, notas e imágenes, en un archivo'), guarda, 'baja') + link('cp-r', $t('Recuperar una copia'), $t('También sirve para pasar todo a otra consola'), recupera, 'sube') + link('cp-0', $t('Volver a los ajustes del principio'), '', restablece, 'reinicia'));
const tecla = ([b, t]) => `<div><b class="k ${b.length > 1 ? 'w' : 'k' + b}">${b}</b><span>${t}</span></div>`;
export const BOTONES = () => `<div class="keys2">${[['A', $t('Abrir o jugar')], ['B', $t('Volver')], ['X', $t('Cartucho o carátula')], ['Y', $t('Personalizar')], ['L R', $t('Cambiar de consola')], ['L2 R2', $t('Cambiar de sección')], ['START', $t('Opciones del juego')], [$t('Stick dcho.'), $t('Girar en 3D')]].map(tecla).join('')}</div>`;
export const vBotones = () => `<div class="who"><div><h2>${$t('Botones y gestos')}</h2></div>${btn('bt-x', '', () => app.closeModal(), { ic: 'cerrar', cls: 'sq', aria: $t('Cerrar') })}</div>`
  + field($t('Con el mando'), BOTONES() + `<div class="keys2 mas">${tecla(['SELECT', $t('Buscar, y en el inicio, organizarlo')])}${tecla(['R3', $t('Ver los juegos a pantalla completa')])}</div>`)
  + field($t('Con el dedo'), `<ul class="gestos">${[$t('Toca un juego para elegirlo y vuelve a tocarlo para jugar.'), $t('Mantén pulsado un juego, una aplicación o una carpeta para ver sus opciones.'), $t('Arrastra el cartucho o la consola para girarlos. Con dos toques vuelven a su sitio.')].map(x => `<li>${x}</li>`).join('')}</ul>`)
  + field($t('Durante la partida'), `<ul class="gestos"><li>${$t('Con el botón de pausa encendido puedes guardar, cargar, hacer capturas o salir sin tocar el emulador. Se enciende en Ajustes › Consola.')}</li></ul>`);
export function sinJuegos() {
  app.confirm($t('No he encontrado juegos en esa carpeta'), $t('Dentro debe haber una carpeta por consola, como «snes», «gba» o «ps2», y en cada una sus juegos. ¿Quieres que cree las carpetas? No se borra ni se cambia nada de lo que haya.'), $t('Crear las carpetas'), () => { let n = -1; try { n = +app.native.makeFolders(); } catch { /* app antigua */ } if (n < 0) return toast($t('No he podido crearlas: elige otra vez la carpeta')); app.P.espera = true; app.save(); app.avisa(n ? $t('{0} carpetas creadas', n) : $t('Las carpetas ya estaban'), $t('Copia tus juegos dentro, cada uno en la de su consola. Al volver aquí aparecerán solos.')); });
}
