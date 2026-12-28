/* Los WebView anteriores al 111 no conocen color-mix() y hay consolas que se quedan en el 109. Solo en ellos, aquí se reescriben los estilos
   para que cada mezcla sea una cuenta con calc(). Para eso, cada color de V lleva al lado sus canales: --h → --h_r, --h_g, --h_b y --h_a. */
(function () {
  if (!window.CSS || CSS.supports('color', 'color-mix(in srgb, red, blue)')) return;
  var V = ['accent', 'accent2', 'base', 'ink', 'h', 'fi', 'p1', 'p2', 'az', 've', 'fill', 't', 'glow', 'g'], C = ['r', 'g', 'b', 'a'], lienzo, hechos = {};
  function num(s) {
    if (s === 'transparent') return [0, 0, 0, 0];
    var m = /^#([0-9a-f]{3,8})$/i.exec(s), h = m && m[1], i, o = [];
    if (h && h.length < 5) h = h.replace(/./g, '$&$&');
    if (h && (h.length === 6 || h.length === 8)) { for (i = 0; i < 6; i += 2) o.push(parseInt(h.substr(i, 2), 16)); o.push(h.length === 8 ? parseInt(h.substr(6), 16) / 255 : 1); return o; }
    if (!CSS.supports('color', s) || /currentcolor|inherit|initial|unset|revert/i.test(s)) return null;
    lienzo = lienzo || document.createElement('canvas').getContext('2d'); lienzo.fillStyle = '#000'; lienzo.fillStyle = s; s = lienzo.fillStyle;
    if (s[0] === '#') return num(s); m = s.match(/[\d.]+/g); return m && m.length === 4 ? m.map(Number) : null;
  }
  /** Los cuatro canales de un color, como números o como texto para calc(). */
  function canales(s) {
    s = s.trim(); if (hechos[s] !== undefined) return hechos[s];
    var m = /^var\(--([\w-]+)\s*(?:,([\s\S]*))?\)$/.exec(s), f, r;
    if (/^color-mix\(/.test(s)) r = mezcla(s);
    else if (!m) r = s.indexOf('var(') < 0 ? num(s) : null;
    else if (V.indexOf(m[1]) < 0) r = null;
    else { f = m[2] && canales(m[2]); r = C.map(function (c, i) { return 'var(--' + m[1] + '_' + c + (f ? ',' + f[i] : '') + ')'; }); }
    return hechos[s] = r;
  }
  function partes(s) { var o = [], n = 0, a = 0, i; for (i = 0; i < s.length; i++) { if (s[i] === '(') n++; if (s[i] === ')') n--; if (s[i] === ',' && !n) { o.push(s.slice(a, i)); a = i + 1; } } o.push(s.slice(a)); return o; }
  function mezcla(s) {
    var p = partes(s.slice(10, -1)), q = p.slice(1).map(function (x) { var m = /^\s*([\s\S]*?)(?:\s+([\d.]+)%)?\s*$/.exec(x); return { c: canales(m[1]), p: m[2] === undefined ? null : m[2] / 100 }; }), A = q[0], B = q[1], t, k;
    if (!/^in srgb$/.test(p[0].trim()) || q.length !== 2 || !A.c || !B.c) return null;
    if (A.p === null) A.p = B.p === null ? .5 : 1 - B.p; if (B.p === null) B.p = 1 - A.p;
    t = A.p + B.p; k = Math.min(1, t); A.p = +(A.p / t).toFixed(4); B.p = +(B.p / t).toFixed(4);
    if (B.c[3] === 0) return A.c.slice(0, 3).concat('calc(' + A.c[3] + '*' + A.p * k + ')'); if (A.c[3] === 0) return B.c.slice(0, 3).concat('calc(' + B.c[3] + '*' + B.p * k + ')');
    // Con transparencia, cada color pesa según lo opaco que sea.
    var a = '(' + A.c[3] + '*' + A.p + ' + ' + B.c[3] + '*' + B.p + ')';
    return [0, 1, 2].map(function (i) { return 'calc((' + A.c[i] + '*' + A.c[3] + '*' + A.p + ' + ' + B.c[i] + '*' + B.c[3] + '*' + B.p + ')/' + a + ')'; }).concat('calc(' + a + '*' + k + ')');
  }
  function cierre(s, i) { var n = 0; for (; i < s.length; i++) { if (s[i] === '(') n++; if (s[i] === ')' && !--n) return i + 1; } return s.length; }
  function traduce(css) {
    css = css.replace(new RegExp('([{;\\s])--(' + V.join('|') + ')\\s*:([^;{}]*)', 'g'), function (todo, antes, v, valor) {
      var imp = /!important\s*$/.test(valor) ? '!important' : '', c = canales(valor.replace(/!important\s*$/, ''));
      return c ? todo + C.map(function (k, i) { return ';--' + v + '_' + k + ':' + c[i] + imp; }).join('') : todo;
    });
    var o = '', i = 0, j, f, c;
    while ((j = css.indexOf('color-mix(', i)) >= 0) { f = cierre(css, j); c = canales(css.slice(j, f)); o += css.slice(i, j) + (c ? 'rgba(' + c.join(',') + ')' : css.slice(j, f)); i = f; }
    return o + css.slice(i);
  }
  [].slice.call(document.querySelectorAll('link[rel=stylesheet]')).forEach(function (l) {
    var x = new XMLHttpRequest(), e, m; try { x.open('GET', l.href, false); x.send(); } catch (_) { return; }
    if (!x.responseText || !/color-mix\(|@property/.test(x.responseText) && !new RegExp('--(' + V.join('|') + ')\\s*:').test(x.responseText)) return;
    e = document.createElement('style'); e.textContent = traduce(x.responseText);
    // Los colores registrados con @property tienen un valor de partida: sus canales también.
    m = /@property\s+--([\w-]+)\s*\{[^}]*initial-value:\s*([^;}]+)/.exec(x.responseText); m = m && V.indexOf(m[1]) >= 0 && [m[1], num(m[2].trim())];
    if (m && m[1]) e.textContent = ':root{' + C.map(function (k, i) { return '--' + m[0] + '_' + k + ':' + m[1][i]; }).join(';') + '}' + e.textContent;
    l.parentNode.replaceChild(e, l);
  });
  /** Los colores que la app pone en el style de un elemento: el tema, el de cada consola… */
  function pon(el) {
    var st = el.style; if (!st) return; var k = V.map(function (v) { return st.getPropertyValue('--' + v); }), clave = k.join('|'); if ((el.__mezcla || '') === clave) return; var viejas = (el.__mezcla || '').split('|'); el.__mezcla = clave;
    V.forEach(function (v, i) { if (k[i] === (viejas[i] || '')) return; var c = k[i] && canales(k[i]); C.forEach(function (n, j) { if (c) st.setProperty('--' + v + '_' + n, c[j]); else st.removeProperty('--' + v + '_' + n); }); });
  }
  function mira(n) { if (n.nodeType !== 1) return; pon(n); [].forEach.call(n.querySelectorAll('[style*="--"]'), pon); }
  new MutationObserver(function (L) { L.forEach(function (m) { if (m.type === 'attributes') pon(m.target); else [].forEach.call(m.addedNodes, mira); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'], childList: true, subtree: true });
  mira(document.documentElement);
})();
