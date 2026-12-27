import { $t } from './idioma.js';
import { call } from './state.js'; import { toHsl, toHex, legible } from './color.js';
export const MODOS = { tema: $t('El del tema'), claro: $t('Claro'), oscuro: $t('Oscuro'), auto: $t('Automático') };
export const oscuroYa = () => { const n = call('nightMode'); return typeof n === 'boolean' ? n : matchMedia('(prefers-color-scheme:dark)').matches; };
export function pareja(t) {
  const a = t.alt, dark = !t.dark; if (a?.base) return { ...t, ink: '', paper: '', ...a, dark, alt: null }; const [h, s] = toHsl(t.base), [ah, as] = toHsl(t.accent), gris = s < 7, tono = gris ? ah : h, base = toHex([tono, gris ? Math.min(as, dark ? 12 : 22) : Math.min(s, dark ? 34 : 46), dark ? 8 : 95]);
  return { ...t, base, dark, ink: '', paper: '', accent: legible(t.accent, base), accent2: legible(t.accent2, base), alt: null };
}
export const conModo = t => !t.skin && t.wall !== 'imagen';
export function viste(t, P, color) {
  let o = { ...t, manifest: undefined }; const m = P.modo, x = P.texto || {};
  if (conModo(t) && m && m !== 'tema') { const d = m === 'auto' ? oscuroYa() : m === 'oscuro'; if (d !== !!t.dark) o = pareja(o); }
  if (o.follow && color) { const [h, s, l] = toHsl(color); o.accent = legible(color, o.base, 4); o.accent2 = legible(toHex([(h + 38) % 360, Math.min(90, s), l]), o.base, 4); }
  o.txt = { font: x.font || t.font, title: x.title || (x.font ? '' : t.title) || '', weight: x.weight || t.weight || '', caps: x.caps ? x.caps === 'si' : !!t.caps, space: x.space ?? t.space ?? 0, size: x.size || 1, propia: x.propia || null }; return o;
}
export function sala(t) { const [h, s] = toHsl(t.base), [ah] = toHsl(t.accent), base = toHex([s < 7 ? ah : h, Math.min(s < 7 ? 8 : s, 24), 5]); return { ...t, base, dark: true, ink: '', paper: '', accent: legible(t.accent, base, 4.5), accent2: legible(t.accent2, base, 4.5), wall: 'liso', skin: '', panel: /cristal|tono|contorno/.test(t.panel) ? t.panel : 'nube', focus: 'anillo', radius: Math.max(6, Math.min(20, t.radius)), files: t.skin ? null : { icons: t.files?.icons }, alt: null }; }
export const conTexto = (t, P) => { const { txt: x } = viste(t, { ...P, modo: 'tema' }), si = k => k === 'propia' ? '' : k; return { ...t, font: si(x.font) || t.font, title: si(x.title), weight: x.weight, caps: x.caps, space: x.space }; };
