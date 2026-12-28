(function () {
  var A = document.getElementById('alta'), B = document.getElementById('baja'), zona = document.getElementById('zona'), K = 'bifrostDisposicion', antes = '';
  var s = { pref: 'auto', plena: false, mirar: false, previa: false, fija: false, llena: false }, tarde = 0; try { s.pref = localStorage[K] || 'auto'; } catch (e) { /* sin sitio donde guardarlo */ }
  function modo(W, H) { return s.pref === 'una' && !s.previa ? 'una' : s.pref === 'lado' || s.pref === 'pila' ? s.pref : W / H >= 1.2 ? 'lado' : 'pila'; }
  function cuentas() {
    var r = zona.getBoundingClientRect(), k = r.width > r.height * .95 ? Math.min(1, r.height / 400, r.width / 500) : 1, X = r.left / k, Y = r.top / k, W = r.width / k, H = r.height / k, m = modo(W, H), p = [X, Y, W, H], a = [X, Y, W, H], n;
    if (m === 'lado') { n = Math.round(Math.min(W * .6, Math.max(Math.min(H / 33.75, W * .6 / 38.75) * 38.75, 400))); a[2] = W - n; p[0] += W - n; p[2] = n; }
    if (m === 'pila') { n = Math.round(s.fija ? H - Math.min(H * .62, W * .9) : Math.min(H * .42, Math.max(H * .3, W * .62))); a[3] = n; p[1] += n; p[3] = H - n; }
    if (s.mirar) a = [X, Y, W, H]; if (s.llena) p = [0, 0, innerWidth / k, innerHeight / k];
    return { k: k, modo: m, p: p, a: a, tapada: s.llena || m === 'una' && !s.mirar, panel: s.llena || !s.mirar };
  }
  function viste(w, c) { var d = w && w.document && w.document.documentElement; if (!d) return; d.classList.add('solo'); d.dataset.modo = c.modo; d.dataset.mirar = s.mirar; d.classList.toggle('plena', s.llena); d.classList.toggle('tapada', c.tapada); d.classList.toggle('estrecha', c.a[2] < 352); d.classList.toggle('ancha', c.a[2] / Math.max(11, Math.min(c.a[3] / 27, c.a[2] / 32)) >= 43); if (w === A.contentWindow) ['--ax', '--ay', '--aw', '--ah'].forEach(function (k, i) { d.style.setProperty(k, c.a[i] + 'px'); }); }
  function coloca() {
    var c = cuentas(), k = JSON.stringify([c, innerWidth, innerHeight]); if (k === antes) return; antes = k;
    var z = c.k < 1 ? ';transform-origin:0 0;transform:scale(' + c.k + ')' : ''; A.style.cssText = z && 'right:auto;bottom:auto;width:' + innerWidth / c.k + 'px;height:' + innerHeight / c.k + 'px' + z;
    B.style.cssText = 'left:' + c.p[0] * c.k + 'px;top:' + c.p[1] * c.k + 'px;width:' + c.p[2] + 'px;height:' + c.p[3] + 'px;visibility:' + (c.panel ? 'visible' : 'hidden') + z;
    viste(A.contentWindow, c); viste(B.contentWindow, c); if (A.contentWindow.__tapa) A.contentWindow.__tapa(c.tapada); A.contentWindow.dispatchEvent(new Event('resize'));
  }
  window.__solo = {
    nace: function (w) { viste(w, cuentas()); },
    get estado() { var c = cuentas(); return { pref: s.pref, modo: c.modo, mirar: s.mirar, tapada: c.tapada }; },
    pon: function (o) { var suave = o.suave && !s.mirar; for (var k in o) s[k] = o[k]; if (o.pref) try { localStorage[K] = o.pref; } catch (e) { /* sin sitio */ }
      if (!s.plena) { clearTimeout(tarde); tarde = 0; s.llena = false; } else if (!s.llena && !tarde) { if (suave) tarde = setTimeout(function () { tarde = 0; s.llena = true; coloca(); }, 240); else s.llena = true; } coloca(); },
    manda: function (m, de) { var w = de === A.contentWindow ? B.contentWindow : A.contentWindow; if (w.__bus) w.__bus(structuredClone(m)); }
  };
  window.__bus = function (m) { [A, B].forEach(function (f) { if (f.contentWindow.__bus) f.contentWindow.__bus(m); }); };
  window.__pad = function (b) { var w = B.contentWindow; if (w.__pad) w.__pad(b); }; window.__stick = function (x, y) { var w = A.contentWindow; if (w.__stick) w.__stick(x, y); };
  if (!window.Bifrost && window.BroadcastChannel) new BroadcastChannel('bifrost').onmessage = function (e) {
    var f = document.getElementById('pz'); if (e.data.t === 'pausa-ver' && !f) { f = document.createElement('iframe'); f.id = 'pz'; f.title = 'Klak'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9;background:none;color-scheme:normal'; f.onload = function () { f.contentWindow.focus(); }; f.src = 'pausa.html'; document.body.appendChild(f); }
    if (e.data.t === 'pausa' && !e.data.d && f) setTimeout(function () { f.remove(); B.contentWindow.focus(); }, 160);
  };
  window.__rehacer = function () { location.reload(); }; window.__suelta = function () { [A, B].forEach(function (f) { if (f.contentWindow.__suelta) f.contentWindow.__suelta(); }); };
  addEventListener('resize', coloca); addEventListener('focus', function () { B.contentWindow.focus(); }); A.onload = B.onload = function () { antes = ''; coloca(); if (this === B) B.contentWindow.focus(); };
  A.src = 'top.html'; B.src = 'bottom.html';
})();
