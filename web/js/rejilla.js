const MARGEN = 3; let R = null;
const viva = () => R && R.el.isConnected ? R : (R = null);

export function rejilla(caja, el, n, cols, ficha, nuevas) {
  R = { caja, el, n, cols, ficha, nuevas, a: 0, b: 0, fila: 0 }; pon(0, Math.min(n, cols * 2)); const [x, y] = [el.children[0], el.children[cols]]; if (!y) return pon(0, n);
  R.fila = y.offsetTop - x.offsetTop; R.top = x.offsetTop; asoma(); if (!caja.dataset.rej) { caja.dataset.rej = 1; caja.addEventListener('scroll', asoma, { passive: true }); }
}
function pon(a, b) {
  const { el, ficha } = R, hechas = [], crea = (i, j) => { const t = document.createElement('template'); let h = ''; for (let k = i; k < j; k++) h += ficha(k); t.innerHTML = h; hechas.push(...t.content.children); return t.content; };
  if (a >= R.b || b <= R.a) { el.replaceChildren(crea(a, b)); } else {
    for (let k = R.a; k < a; k++) el.firstElementChild.remove(); for (let k = R.b; k > b; k--) el.lastElementChild.remove(); if (a < R.a) el.prepend(crea(a, R.a)); if (b > R.b) el.append(crea(R.b, b));
  }
  R.a = a; R.b = b; if (R.fila) { const T = Math.ceil(R.n / R.cols); el.style.paddingTop = a / R.cols * R.fila + 'px'; el.style.paddingBottom = Math.max(0, T - Math.ceil(b / R.cols)) * R.fila + 'px'; } if (hechas.length) R.nuevas(hechas);
}
export function asoma() {
  if (!viva() || !R.fila) return; const { caja, cols, n, fila } = R, y = caja.scrollTop - R.top, a = Math.max(0, Math.floor(y / fila) - MARGEN), b = Math.ceil((y + caja.clientHeight) / fila) + MARGEN, i = Math.min(a * cols, Math.max(0, n - cols)), j = Math.min(n, Math.max(b, 1) * cols); if (i !== R.a || j !== R.b) pon(i - i % cols, Math.max(j, Math.min(n, i + cols)));
}
export function trae(j) {
  if (!viva() || !R.fila || j >= R.n || (j >= R.a && j < R.b)) return; const y = R.top + Math.floor(j / R.cols) * R.fila; R.caja.scrollTo({ top: Math.max(0, y - (R.caja.clientHeight - R.fila) / 2), behavior: 'instant' }); asoma();
}
