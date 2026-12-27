import { $t } from './idioma.js';
export const MUEBLES = { vitrina: [$t('Vitrina de cristal'), '#1b1c20'], nogal: [$t('Nogal'), '#6a4127'], roble: [$t('Roble'), '#c08a52'], pino: [$t('Pino claro'), '#dfbd8c'], blanco: [$t('Lacado blanco'), '#efeeea'], negro: [$t('Lacado negro'), '#1e1f23'], pintado: [$t('Lacado a color'), ''], industrial: [$t('Hierro y madera'), '#8f5d35'], cristal: [$t('Balda sencilla'), '#f4f6fb'] };
export const PAREDES = { '': $t('El fondo del tema'), lisa: $t('Pintada'), papel: $t('Papel retro'), madera: $t('Listones'), ladrillo: $t('Ladrillo'), perforado: $t('Panel perforado'), corcho: $t('Corcho'), azulejo: $t('Azulejos'), noche: $t('Estrellas') };
export const TONOS = { lisa: ['#cfc6b8', '#efece5', '#b9c9c4', '#d9a692', '#7f97ab', '#d8ab4a', '#3d5a4c', '#2f3a56', '#6b2f3a', '#2b2c32'], papel: ['#e08a3c', '#b8543f', '#5f7f5a', '#3f6c8f', '#8a5f9e', '#d9a441'], madera: ['#b98452', '#d9bd94', '#7a4f33', '#e9e4da', '#4a4d55', '#3c5a5a'], ladrillo: ['#a4553c', '#c98f6c', '#eae5dc', '#6d6f78', '#3a3b42'], perforado: ['#efece4', '#c9a97a', '#1f8f86', '#e8653a', '#2f3036', '#f0c04a'], corcho: ['#c2965f'], azulejo: ['#eef1f2', '#7fb8b0', '#e9a9b2', '#3f6fa8', '#2c2e35'], noche: ['#141a3c', '#2a1440', '#0d2a33'] };
export const TINTES = ['#b8432f', '#a92e4c', '#d9a02c', '#2f7d58', '#1f6f7e', '#2b579f', '#5d4796', '#d98fa6', '#86b9aa'], FONDOS_VITRINA = ['#d8dade', '#f3f2ee', '#3a3d45', '#6a4127', '#2b3a5c', '#6b2f3a', '#2f5146'];
export const LUCES = { no: [$t('Sin luz'), ''], calida: [$t('Cálida'), '#ffc98a'], blanca: [$t('Blanca'), '#f4f7ff'], tema: [$t('La del tema'), ''], rosa: [$t('Rosa'), '#ff5fa8'], azul: [$t('Azul'), '#4fa8ff'], verde: [$t('Verde'), '#4fe08a'], violeta: [$t('Violeta'), '#9a6bff'] };
export const HUECOS = 10, FILA = 5, PASO = 1.42, LIBRES = 2, MAXPEG = 24;

export const ANCHO = 7.5, GROSOR = .12, FONDO = -1.02, FRENTE = .54, PARED = -1.1, Y = [.1, -1.47], TECHO = 1.65;
export const marcoDe = E => !/^(cristal|industrial|nada)$/.test(E.mueble), conPuertas = E => marcoDe(E) && (E.puertas ?? E.mueble === 'vitrina'), conFondo = E => marcoDe(E) && E.fondo !== false;
export const ALZA = .95, PIDE = 1.86; const D = 9.6, TY = Math.tan(13 * Math.PI / 180) * PIDE * .5625, TX = TY * 16 / 9, CY = .15 + ALZA, L = Math.hypot(CY, D), F = [0, -CY / L, -D / L], U = [0, D / L, -CY / L];
export const proy = (x, y, z) => { const dy = y - CY, dz = z - D, f = dy * F[1] + dz * F[2]; return [x / f / TX, (dy * U[1] + dz * U[2]) / f / TY]; };
export const rayo = (nx, ny, z) => { const d = [nx * TX, F[1] + ny * TY * U[1], F[2] + ny * TY * U[2]], t = (z - D) / d[2]; return [d[0] * t, CY + d[1] * t]; };
export const escalaEn = z => (D - z) / D;

export const vacio = () => ({ mueble: 'vitrina', tinte: '', pared: 'lisa', color: '', luz: 'calida', obj: {}, peg: [] });
export const DE_SALIDA = () => ({ v: 2, all: { ...vacio(), obj: { 4: { id: 'mando:auto' }, 5: { id: 'consola:auto' } } }, sys: {} });
export const estanteDe = (P, sys) => P.estante.sys[sys] || P.estante.all;
export const sinPared = tema => !!tema?.skin;
export const huecosLibres = E => { const l = []; for (let i = 0; i < HUECOS; i++) if (!E.obj[i]) l.push(i); return l; };
export const nHuecos = E => HUECOS - Object.keys(E.obj).length, porPagina = nHuecos;
export const trasLomo = (hueco, total) => Math.min(total, (hueco + 1) * 2);
export const claro = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
export const colorPared = E => E.color || TONOS[E.pared]?.[0] || '';
export const tintaDe = E => !E.pared ? '' : /noche/.test(E.pared) || claro(colorPared(E)) < .56 ? 'oscura' : 'clara';

const o = (id, x = {}) => ({ id, ...x }), p = (id, x, y, r = 0, k = 1, e = {}) => ({ id, x, y, r, k, ...e });
export const LISTAS = {
  coleccion: [$t('Vitrina de coleccionista'), { mueble: 'vitrina', pared: 'lisa', color: '#2b2c32', luz: 'calida', obj: { 4: o('mando:auto'), 5: o('consola:auto') }, peg: [] }],
  salon: [$t('Mueble del salón'), { mueble: 'nogal', puertas: true, pared: 'lisa', color: '#3d5a4c', luz: 'calida', obj: { 0: o('consola:auto'), 4: o('mando:auto'), 9: o('planta', { c: '#f1ede4' }) }, peg: [] }],
  noventa: [$t('Cuarto de los 90'), { mueble: 'pino', fondo: false, pared: 'papel', color: '#e08a3c', luz: 'calida', obj: { 0: o('tele'), 4: o('mando:auto'), 7: o('casete'), 9: o('planta') }, peg: [p('arcoiris', -.4, .56, -.1, .55), p('texto', .3, .58, .06, .45, { t: $t('UNA MÁS Y LO DEJO') }), p('corazon', .52, -.12, .15, .45), p('klak', -.93, .69, -.12, .4, { d: 1 })] }],
  arcade: [$t('Salón recreativo'), { mueble: 'negro', fondo: false, pared: 'ladrillo', color: '#3a3b42', luz: 'rosa', obj: { 0: o('recreativa'), 2: o('neon', { t: 'ARCADE', c: '#ff4f9a' }), 5: o('mando:auto'), 9: o('bicho', { c: '#5cf08a' }) }, peg: [p('insertcoin', .2, .58, -.05, .5), p('calavera', -.2, -.12, .1, .45), p('rayo', .34, -.12, .2, .45), p('gameover', .87, .7, .08, .42, { d: 1 }), p('jugador1', -.92, -.7, -.1, .36, { d: 1 })] }],
  bosque: [$t('Rincón verde'), { mueble: 'roble', pared: 'lisa', color: '#3d5a4c', luz: 'calida', obj: { 0: o('planta', { c: '#f1ede4' }), 3: o('bombilla'), 5: o('cactus'), 9: o('mando:auto') }, peg: [p('gato', .36, .56, .08, .5), p('seta', -.52, -.12, -.1, .45)] }],
  taller: [$t('Banco de trabajo'), { mueble: 'industrial', pared: 'perforado', color: '#efece4', luz: 'no', obj: { 1: o('radio'), 4: o('mando:auto'), 8: o('libros') }, peg: [p('mando', -.7, .58, -.1, .6), p('pressstart', .02, .62, -.03, .62), p('cartucho', .4, .58, .12, .5), p('cien', -.46, -.1, -.08, .5), p('fuego', .2, -.1, .1, .42)] }],
};
