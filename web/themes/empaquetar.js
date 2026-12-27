// Revisa los temas de esta carpeta y crea index.json, el catálogo que lee la tienda. Uso: node empaquetar.js ["Nombre del catálogo"]
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { parse, filesOf, limitOf, LIMITS } from './formato.js';
const here = dirname(fileURLToPath(import.meta.url)), themes = [], seen = new Set(); let bad = 0; const kb = n => (n / 1024).toFixed(0) + ' KB';
for (const d of readdirSync(here, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(here, d.name, 'theme.json'))).map(d => d.name).sort()) {
  const errors = [], warnings = []; let m, total = 0; try { m = JSON.parse(readFileSync(join(here, d, 'theme.json'), 'utf8')); } catch (e) { errors.push('theme.json tiene un error de escritura: ' + e.message); }
  if (m) { const r = parse(m); errors.push(...r.errors); warnings.push(...r.warnings); if (m.id !== d) errors.push(`La carpeta debe llamarse igual que «id» (${m.id})`); if (seen.has(m.id)) errors.push('Hay otro tema con el mismo «id»'); seen.add(m.id);
    for (const p of r.theme ? filesOf(r.theme) : []) { const f = join(here, d, p); if (!existsSync(f)) { errors.push('No existe ' + p); continue; } const n = statSync(f).size; total += n; if (n > limitOf(p)) errors.push(`${p} ocupa ${kb(n)} (máximo ${kb(limitOf(p))})`); if (/\.svg$/i.test(p) && /<script|<foreignObject|(?:href|src)\s*=\s*["'](?!#|data:)/i.test(readFileSync(f, 'utf8'))) errors.push(`${p}: los SVG no pueden llevar scripts ni enlaces a otros archivos`); }
    if (total > LIMITS.total) errors.push(`El tema ocupa ${kb(total)} (máximo ${kb(LIMITS.total)})`); }
  console.log(`${errors.length ? 'MAL ' : 'BIEN'}  ${d}${errors.length ? '' : `  (${kb(total)})`}`); errors.forEach(e => console.log('      error: ' + e)); warnings.forEach(w => console.log('      aviso: ' + w)); if (errors.length) bad++; else themes.push(m);
}
if (bad) { console.log(`\n${bad} con errores. No se ha tocado index.json.`); process.exit(1); }
const index = join(here, 'index.json'), old = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')).name : ''; writeFileSync(index, JSON.stringify({ name: process.argv[2] || old || 'Mi catálogo', themes }, null, 1) + '\n'); console.log(`\nindex.json listo con ${themes.length} temas.`);
