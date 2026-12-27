// Qué textos hay que traducir y cuáles faltan en cada idioma.   node tools/idiomas.mjs [carpeta web] [--lista] [--faltan en]
// Las claves son los propios textos en español: salen de $t('…') y $n(n, '…', '…') y de unas pocas listas (temas, fondos, géneros).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const A = process.argv.slice(2), web = A.find((x, i) => !x.startsWith('--') && A[i - 1] !== '--faltan') || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web');
const lee = f => fs.readFileSync(path.join(web, f), 'utf8'), K = new Set(), T = `'((?:[^'\\\\\\n]|\\\\.)*)'`, mete = s => { s = s.replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c); if (/\p{L}{2}/u.test(s)) K.add(s); };
for (const f of fs.readdirSync(path.join(web, 'js')).filter(f => f.endsWith('.js') && f !== 'idioma.js').map(f => 'js/' + f).concat('themes/formato.js')) {
  const s = lee(f); for (const m of s.matchAll(new RegExp(`\\$t\\(${T}`, 'g'))) mete(m[1]);
  for (const m of s.matchAll(new RegExp(`'[^']*'|\\$n\\(`, 'g'))) if (m[0] === '$n(') { let i = m.index + 3, p = 1; const c = []; let q = i; for (; p; i++) { const x = s[i]; if (x === "'") { let j = i + 1; while (s[j] !== "'" || s[j - 1] === '\\') j++; i = j; } else if (/[([{]/.test(x)) p++; else if (/[)\]}]/.test(x)) p--; if (p === 1 && x === ',' || !p) { c.push(s.slice(q, i).trim()); q = i + 1; } } c.slice(1).forEach(x => mete(x.replace(/^'|'$/g, ''))); }
}
const { default: _, ...F } = await import('file://' + path.resolve(web, 'themes/formato.js').replaceAll('\\', '/')); for (const k of ['WALLS', 'PANELS', 'FONTS', 'TITLES', 'WEIGHTS', 'PACKS', 'FOCUS', 'LAYOUTS']) for (const v of Object.values(F[k])) mete(Array.isArray(v) ? v[0] : v);
for (const m of lee('js/state.js').matchAll(new RegExp(`\\b[MC]\\(${T}`, 'g'))) mete(m[1]); for (const g of lee('js/data.js').matchAll(/^\w+\|[^|\n]+\|\d{4}\|([^|\n]+)\|/gm)) mete(g[1]);
for (const m of lee('js/data.js').matchAll(/"t":"([^"]+)"|"genre":"([^"]+)"/g)) mete(m[1] || m[2]); // los juegos de muestra de la edición pública
const I = JSON.parse(lee('themes/index.json')); mete(I.name); for (const t of I.themes) { mete(t.name); mete(t.description); }
export const claves = [...K]; const dir = path.join(web, 'idiomas');
if (A.includes('--lista')) console.log(claves.map(k => JSON.stringify(k)).join('\n'));
else { let mal = 0; console.log(claves.length + ' textos'); for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) { const D = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), l = f.slice(0, 2), falta = claves.filter(k => !(k in D)), sobra = Object.keys(D).filter(k => !K.has(k)), hueco = s => (s.match(/\{\d\}/g) || []).sort().join(), roto = claves.filter(k => D[k] !== undefined && hueco(k) !== hueco(D[k])); mal += falta.length + roto.length; console.log(`${l}: faltan ${falta.length}, sobran ${sobra.length}, con huecos distintos ${roto.length}`); if (A.includes('--faltan') && A[A.indexOf('--faltan') + 1] === l) console.log([...falta, ...roto.map(k => 'HUECOS ' + k)].join('\n')); } if (mal) process.exitCode = 1; }
