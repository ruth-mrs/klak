// Escribe en top.html y bottom.html la lista de módulos que usa cada pantalla, para que se pidan todos a la vez y no uno detrás de otro.
// Hay que pasarlo cuando se añade o se quita un import: node tools/precarga.mjs   (con --mirar solo avisa si falta alguno)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const web = process.env.WEB || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'web'), mirar = process.argv.includes('--mirar'); let mal = 0;
function modulos(entrada) {
  const vistos = new Set(), sigue = f => { if (vistos.has(f)) return; vistos.add(f); const s = fs.readFileSync(path.join(web, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); for (const m of s.matchAll(/(?:^|[;}\n])\s*(?:import|export)\b[^'"`;()]*?from\s*['"](\.[^'"]+)['"]|(?:^|[;\n])\s*import\s*['"](\.[^'"]+)['"]/g)) sigue(path.posix.join(path.posix.dirname(f), m[1] || m[2])); };
  sigue(entrada); return [...vistos];
}
for (const [pagina, entrada] of [['top.html', 'js/top.js'], ['bottom.html', 'js/bottom.js']]) {
  const f = path.join(web, pagina), s = fs.readFileSync(f, 'utf8'), L = modulos(entrada).map(m => `<link rel="modulepreload" href="${m}">`).join(''), sin = s.replace(/<link rel="modulepreload"[^>]*>/g, ''), n = sin.replace(/(<link rel="stylesheet")/, L + '$1');
  if (n !== s) { mal = 1; if (!mirar) fs.writeFileSync(f, n); } console.log(pagina, L.split('modulepreload').length - 1, 'módulos', n === s ? 'al día' : mirar ? 'DESACTUALIZADO' : 'escritos');
}
if (mirar && mal) process.exitCode = 1;

// Los scripts corrientes (sin type="module") no admiten import ni export: el navegador los descarta enteros, sin que nada más avise.
for (const p of fs.readdirSync(web).filter(f => f.endsWith('.html'))) for (const [, js] of fs.readFileSync(path.join(web, p), 'utf8').matchAll(/<script src="([^"]+)"/g))
  if (/^\s*(import|export)\b/m.test(fs.readFileSync(path.join(web, js), 'utf8'))) { console.error(`${p}: ${js} se carga como script corriente y lleva import o export`); process.exitCode = 1; }
