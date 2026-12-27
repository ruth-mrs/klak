export const IDIOMAS = { es: 'Español', en: 'English', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português', ja: '日本語', zh: '简体中文' };
const REGION = { es: 'es', en: 'en-GB', fr: 'fr', de: 'de', it: 'it', pt: 'pt-BR', ja: 'ja', zh: 'zh-CN' }, PRIMAS = { ca: 'es', gl: 'es', eu: 'es', ast: 'es' };
const guardado = () => { try { return /"idioma":"(\w\w)"/.exec(globalThis.Bifrost?.loadProfile?.() || localStorage.getItem('bifrost') || '')?.[1]; } catch { return ''; } };
export const delSistema = () => { for (const x of globalThis.navigator?.languages || []) { const l = x.toLowerCase().split('-')[0], k = PRIMAS[l] || l; if (IDIOMAS[k]) return k; } return 'en'; };
const g = guardado(); export const lengua = IDIOMAS[g] ? g : delSistema(), LOC = REGION[lengua];
let D = {}; if (lengua !== 'es') try { D = await (await fetch(new URL(`../idiomas/${lengua}.json`, import.meta.url))).json(); } catch { /* sin el archivo, en español */ }
export const $t = (k, ...a) => { const s = D[k] || k; return a.length ? s.replace(/\{(\d)\}/g, (_, i) => a[i] ?? '') : s; };
export const $n = (n, uno, varios) => (lengua === 'fr' ? n < 2 && n > 0 : n === 1) ? $t(uno) : $t(varios, num(n)), num = (n, o) => n.toLocaleString(LOC, o);
export const bajo = s => lengua === 'de' ? s : s.toLowerCase(), hoja = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? [$t(v[0]), ...v.slice(1)] : $t(v)]));
export const saluda = (frase, nombre) => !nombre ? frase : lengua === 'ja' ? `${frase}、${nombre}さん` : lengua === 'zh' ? `${frase}\uff0c${nombre}` : `${frase}, ${nombre}`;
if (globalThis.document) document.documentElement.lang = lengua === 'zh' ? 'zh-Hans' : lengua;
