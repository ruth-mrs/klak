import { FONTS, TITLES, getImage } from './state.js'; import { legible, tinte } from './color.js'; import { MEZCLAS } from './mezclas.js'; import { mix } from './art.js'; import { contrast } from '../themes/formato.js'; import { setIcons } from './icons.js'; import { scene } from './fondos.js'; import { ligero } from './ritmo.js';
const root = document.documentElement, half = !root.classList.contains('b') ? ['top', 'bottom'] : ['bottom', 'top']; let urls = [], last = 0;
export const themeFile = async (t, path) => { if (!path) return null; if (t.remote) return new URL(path, t.remote).href; const b = await getImage(`tema/${t.src || t.id}/${path}`); return b ? URL.createObjectURL(b) : null; };
export function palette(t, L = MEZCLAS) {
  const d = t.dark, ink = t.ink || (d ? '#f5f6fb' : mix('#1d212d', t.base, .06)), W = '#ffffff', p = t.paper, nuevo = /nube|tono|contorno/.test(t.panel), p1 = p || (t.panel === 'tono' ? mix(t.base, ink, d ? .1 : .06) : t.panel === 'contorno' ? mix(t.base, W, d ? .03 : .35) : mix(t.base, W, d ? nuevo ? .085 : .13 : .92));
  const ink2 = [.34, .27, .2, .13, .06].map(k => mix(ink, p || t.base, k)).find(c => Math.min(contrast(c, p1), contrast(c, t.base)) >= 4.5) || ink;
  const on = contrast(t.accent, W) < 2.7 ? '#1b1d26' : W, fill = on !== W ? t.accent : [0, .08, .16, .24, .32, .4].map(k => mix(t.accent, '#000000', k)).find(c => contrast(c, W) >= 4.5) || t.accent;
  const sel = mix(p1, t.accent, d ? .24 : .14);
  const edge = d ? mix(t.base, '#000000', .55) : mix(p ? mix(p, t.base, .5) : t.base, '#5a6a96', .24);
  const C = { sel, 'sel-ink': contrast(ink, t.accent) < 1.6 ? ink : legible(t.accent, sel, 4.5), base: t.base, ink, ink2, accent: t.accent, accent2: t.accent2, fill, 'on-accent': on, p1, p2: p ? mix(p, d ? '#000000' : t.base, .3) : mix(t.base, W, d ? .07 : .55), line: p ? mix(p, W, d ? .14 : .6) : d ? mix(t.base, W, .2) : W, edge, well: nuevo ? mix(p1, ink, d ? .09 : .06) : d ? mix(t.base, '#000000', .3) : mix(p || t.base, '#6b7aa5', .12) };
  C.aviso = tinte('#e0344a', 82, ink); for (const n of L) { const [, a, p, wk, b] = /^([a-z]+\d?)-(\d+)([wk])?(?:-(\w+))?$/.exec(n); C[n] = tinte(C[a], +p, wk ? wk === 'w' ? '#fff' : '#000' : b ? C[b] || '#' + b : undefined); }
  return C;
}
const FIJA = [500, 700, 800], PROPIA = '"Letra propia"'; let miLetra = 0;
async function propia(p) { if (!p || miLetra === p.r) return; miLetra = p.r; const b = await getImage('fuente'); if (!b) return; for (const f of document.fonts) if (f.family.replace(/"/g, '') === 'Letra propia') document.fonts.delete(f); try { document.fonts.add(await new FontFace('Letra propia', await b.arrayBuffer(), { weight: '100 900' }).load()); } catch { /* el archivo no es una letra */ } }
export const familia = k => k === 'propia' ? PROPIA : (FONTS[k] || TITLES[k] || FONTS.redonda)[1];
async function letra(t, S, vale) {
  const x = t.txt || { font: t.font, title: t.title, weight: t.weight, caps: t.caps, space: t.space, size: 1 }, grosor = k => { const w = FONTS[k]?.[2], v = !!w || k === 'propia'; return (w || FIJA).map((n, i) => x.weight === 'fina' ? v ? Math.max(300, n - 120) : [500, 500, 700][i] : x.weight === 'gruesa' ? v ? Math.min(900, n + 130) : [700, 800, 800][i] : n); }, w = grosor(x.font), w9 = grosor(x.title || x.font)[2], f = familia(x.font), f2 = x.title ? familia(x.title) : f, cola = ',"M PLUS Rounded 1c",system-ui,sans-serif';
  if (x.font === 'propia' || x.title === 'propia') await propia(x.propia);
  await Promise.race([Promise.all([`${w[0]} 16px ${f}`, `${w9} 16px ${f2}`].map(q => document.fonts.load(q).catch(() => 0))), new Promise(r => setTimeout(r, 600))]); if (!vale()) return;
  S('font', f + cola); S('font2', f2 + (x.title ? ',' + f : '') + cola); w.forEach((n, i) => S(['w5', 'w7', 'w8'][i], n)); S('w9', w9); S('esp', (x.space || 0) / 100 + 'em'); S('txt', x.size || 1); root.dataset.caps = !!x.caps;
}
export async function applyTheme(t, art) {
  const me = ++last, S = (k, v) => root.style.setProperty('--' + k, v), keep = []; for (const [k, v] of Object.entries(palette(t))) S(k, v);
  S('r', t.radius / 16 + 'rem'); S('blur', t.blur + 'px'); const texto = letra(t, S, () => me === last);
  Object.assign(root.dataset, { panel: t.panel, dark: t.dark, move: t.move, skin: t.skin || '', focus: t.focus || 'anillo', font: t.font, suave: /^(liso|seda|foco|horizonte|grano|aurora|arte|niebla|espiral)$/.test(t.wall) }); const w = document.getElementById('wall'); w.className = 'wl'; w.dataset.wall = t.wall; scene(w, t.wall, { base: t.base, accent: t.accent, accent2: t.accent2 }, t.move !== false && !ligero(), half[0] === 'top');
  let img = 'none'; const f = t.files || {}, own = f[half[0]] || f[half[1]]; if (t.wall === 'imagen') { let u = own && await themeFile(t, own); if (!u && !own) { const b = await getImage('wall'); if (b) u = URL.createObjectURL(b); } if (u) { keep.push(u); img = `url("${u}")`; } } if (t.wall === 'arte' && art) img = `url(${art})`;
  const icons = {}; for (const k in f.icons || {}) { const u = await themeFile(t, f.icons[k]); if (u) { keep.push(u); icons[k] = u; } } if (me !== last) { keep.forEach(u => u.startsWith('blob:') && URL.revokeObjectURL(u)); return false; }
  S('wallimg', img); await texto; if (me !== last) return false; const changed = setIcons(icons); urls.forEach(u => u.startsWith('blob:') && URL.revokeObjectURL(u)); urls = keep; return changed;
}
