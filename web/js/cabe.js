const R = document.createRange(), raizCss = document.documentElement;
const ancho = e => { R.selectNodeContents(e); return R.getBoundingClientRect().width / (e.currentCSSZoom || 1); };
const mide = (L, aire) => { const rem = parseFloat(getComputedStyle(raizCss).fontSize); return Math.min(1, ...L.map(b => (b.clientWidth - aire * rem) / (ancho(b) || 1))); };
let antes = new WeakMap(); export const olvida = () => { antes = new WeakMap(); };
const pon = (e, k) => { const v = Math.max(.62, Math.floor(k * 50) / 50); if (v < 1) e.style.setProperty('--cabe', v); else e.style.setProperty('--cabe', 1); };
export function ajusta(que = '#dock,.tabs,.mini,.nave,#bar,.tallas,.modos,[data-cabe]') {
  const toca = [], st = raizCss.style, letra = ['--font', '--font2', '--w7', '--txt', '--esp'].map(k => st.getPropertyValue(k)).join() + raizCss.dataset.caps;
  for (const e of document.querySelectorAll(que)) {
    const k = [letra, e.clientWidth, e.querySelectorAll('button').length, e.textContent].join(); if (!e.clientWidth || antes.get(e) === k) continue;
    antes.set(e, k); e.style.setProperty('--cabe', 1); e.classList.toggle('alzada', false); e.classList.remove('corta', 'sigla', 'nada'); toca.push(e);
  }
  for (const e of toca) {
    if (e.id === 'dock') { const L = [...e.querySelectorAll('[data-k]')]; if (!L.length || e.classList.contains('sin')) continue; let k = mide(L, .5); if (k < .84) { e.classList.toggle('alzada', true); k = mide(L, .2); } pon(e, k); }
    else if (e.dataset.cabe === 'uno') { const L = [...e.querySelectorAll('small,em')], rem = parseFloat(getComputedStyle(raizCss).fontSize); L.forEach(x => x.style.removeProperty('--cabe')); const k = L.map(x => (e.clientWidth / L.length - .85 * rem) / (ancho(x) || 1)); L.forEach((x, i) => { if (k[i] < 1) x.style.setProperty('--cabe', Math.max(.62, k[i]).toFixed(2)); }); }
    else if (e.dataset.cabe) { const L = [...e.querySelectorAll('small')], c = getComputedStyle(e), rem = parseFloat(getComputedStyle(raizCss).fontSize); if (L.length) pon(e, Math.min(1, (e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - L.length * e.dataset.cabe * rem) / L.reduce((n, x) => n + Math.max(ancho(x), (+e.dataset.min || 0) * rem), 0))); }
    else if (e.classList.contains('mini')) { const k = Math.min(1, ...[...e.children].map(c => c.scrollWidth > c.clientWidth + 1 ? c.clientWidth / c.scrollWidth : 1), (e.parentElement.clientWidth - 6) / (e.scrollWidth || 1)); if (k < 1) pon(e, k); }
    else if (e.classList.contains('nave') || e.id === 'bar') { const b = e.querySelector(e.id ? 'b' : '.cur span'), sale = () => b.scrollWidth > b.clientWidth + 1; if (b && sale()) { e.classList.add('corta'); if (sale()) e.classList.add(e.id ? b.clientWidth < 6 * parseFloat(getComputedStyle(raizCss).fontSize) ? 'nada' : 'corta' : 'sigla'); } }
    else if (e.classList.contains('tabs')) { const L = [...e.querySelectorAll('button')], rem = parseFloat(getComputedStyle(raizCss).fontSize), lr = [...e.querySelectorAll('.lr')].reduce((n, x) => n + x.offsetWidth + .7 * rem, 0), k = x => (e.clientWidth - .56 * rem - x - L.length * .9 * rem) / L.reduce((n, b) => n + ancho(b), 0); if (L.length) { const c = k(lr) < .72; e.classList.toggle('corta', c); pon(e, k(c ? 0 : lr)); } }
    else { const L = [...e.querySelectorAll('button')]; if (L.length) pon(e, mide(L, .35)); }
  }
}
