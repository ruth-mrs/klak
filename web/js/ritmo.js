import { $t } from './idioma.js';

export const respiro = () => new Promise(ok => { let hecho = false; const f = () => { if (hecho) return; hecho = true; const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); }; requestAnimationFrame(f); setTimeout(f, 90); });

export const turnos = ms => { let t = performance.now(); return async () => { if (performance.now() - t > ms) { await respiro(); t = performance.now(); } }; };

export const FLUIDEZ = { auto: { viva: 60, calma: 30, reposo: 45, nitidez: 2 }, max: { viva: 240, calma: 60, reposo: 1e9, nitidez: 2 }, ahorro: { viva: 30, calma: 30, reposo: 4, nitidez: 1.5 } };
export const GRAFICOS = { auto: $t('Automáticos'), completo: $t('Completos'), ligero: $t('Ligeros'), plano: $t('Sin 3D') };
let gl = true, guardado = {}; try { guardado = localStorage; } catch { /* sin memoria del navegador */ }
const flojo = () => (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 4 || +guardado.bifrostLento > Date.now() - 2592e6;
export const grafico = () => { const g = guardado.bifrostGrafico; return !gl || g === 'plano' ? 'plano' : g === 'ligero' || g !== 'completo' && flojo() ? 'ligero' : 'completo'; }, eligeGrafico = () => GRAFICOS[guardado.bifrostGrafico] ? guardado.bifrostGrafico : 'auto', ponGrafico = v => { guardado.bifrostGrafico = v; delete guardado.bifrostLento; marca(); }, ligero = () => grafico() !== 'completo', sinGl = e => { console.info($t('Sin WebGL 2: se dibuja sin 3D.'), e?.message || ''); gl = false; marca(); };
const marca = () => { if (typeof document === 'object') document.documentElement.dataset.grafico = grafico(); }; marca();
let modo = FLUIDEZ.auto, toque = performance.now(), quieto = false, desde = 0, a0 = 1; const paradas = new Set(), avisos = new Set();
export const fluidez = k => { const m = FLUIDEZ[k] || FLUIDEZ.auto; if (m === modo) return; modo = m; document.documentElement.dataset.fluidez = k; avisos.forEach(f => f()); despierta(); };
const cambia = v => { const n = performance.now(); a0 = animo(n); desde = n; quieto = v; document.body.classList.toggle('dormido', v); };
let otra, aviso = -1e9; export const alDespertar = f => { otra = f; };
export function despierta() { toque = performance.now(); if (quieto) { cambia(false); aviso = -1e9; } if (otra && toque - aviso > 1500) { aviso = toque; otra(); } for (const f of paradas) { paradas.delete(f); requestAnimationFrame(f); } }
export const enCalma = ms => performance.now() - toque > ms;
export const animo = n => quieto ? Math.max(0, a0 - (n - desde) / 2500) : Math.min(1, a0 + Math.max(0, n - desde) / 700);
const mira = n => { if (!quieto && n - toque > modo.reposo * 1000) cambia(true); return quieto && animo(n) <= 0; };
export function bucle(f, { tope = 240, calma = 240, solo } = {}) {
  let antes = performance.now(); const g = n => {
    const q = n - toque, fps = q < 5000 ? Math.min(tope, modo.viva) : Math.min(calma, modo.calma), paso = n - antes; if (mira(n) || q > 2600 && solo?.()) { paradas.add(g); antes = n; return; } if (paso >= 1000 / fps - 6) { antes = n; if (!document.hidden && f(n, Math.min(.05, paso / 1000), fps >= 60 ? paso / 1000 : 0) === false) return; } requestAnimationFrame(g);
  }; requestAnimationFrame(g);
}
if (typeof document === 'object') { document.addEventListener('visibilitychange', () => { if (!document.hidden) despierta(); }); for (const t of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(t, despierta, { capture: true, passive: true }); setInterval(() => mira(performance.now()), 3000); }

const aprendida = nombre => { try { const [v, t] = JSON.parse(guardado['bifrostNitidez.' + nombre] || '[]'); if (v && Date.now() - t < 2592e5) return v; } catch { /* sin datos guardados */ } return 9; }, limite = (base, k) => Math.min(base, k, modo.nitidez, ligero() ? 1.25 : 9);
let choque; export function chocan() {
  if (choque !== undefined) return choque; const K = 'bifrostChoque', quien = navigator.userAgent; try { const [u, v] = JSON.parse(guardado[K] || '[]'); if (u === quien) return choque = v; } catch { /* sin datos guardados */ }
  const hace = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c.getContext('webgl2', { antialias: true, alpha: true }); }; choque = false;
  try { const a = hace(64), b = hace(16), p = new Uint8Array(4); if (a && b) { b.clear(b.COLOR_BUFFER_BIT); a.clearColor(1, 0, 0, 1); a.clear(a.COLOR_BUFFER_BIT); a.readPixels(50, 50, 1, 1, a.RGBA, a.UNSIGNED_BYTE, p); choque = !p[3]; guardado[K] = JSON.stringify([quien, choque]); } for (const g of [a, b]) g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { /* sin 3D o sin sitio donde guardarlo */ }
  return choque;
}
export const nitidez = nombre => limite(Math.min(globalThis.devicePixelRatio || 1, 2), aprendida(nombre));
export class Resolucion {
  constructor(renderer, medir, nombre) {
    this.r = renderer; this.medir = medir; this.agota = 0; this.n = this.lentos = 0; this.base = Math.min(globalThis.devicePixelRatio || 1, 2); this.clave = 'bifrostNitidez.' + nombre; this.k = Math.min(this.base, aprendida(nombre)); this.pon(); this.aviso = () => { this.pon(); this.medir(); }; avisos.add(this.aviso);
  }
  pon() { const k = limite(this.base, this.k) * (this.r.extra || 1); if (k !== this.r.getPixelRatio()) this.r.setPixelRatio(k); } fin() { avisos.delete(this.aviso); }
  fotograma(dt) {
    if (!dt) return; this.n++; if (dt > .025) this.lentos++; if (this.n < 90) return; const mal = this.lentos > 60, k = this.r.getPixelRatio(); this.n = this.lentos = 0;
    const suelo = ligero() ? .75 : 1; if (mal && k <= suelo && !ligero() && ++this.agota > 2) guardado.bifrostLento = Date.now();
    if (mal && k > suelo) { this.k = Math.max(suelo, k - .25); this.pon(); this.medir(); try { localStorage[this.clave] = JSON.stringify([this.k, Date.now()]); } catch { /* sin sitio */ } }
  }
}
