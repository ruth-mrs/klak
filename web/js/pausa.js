(() => {
  const n = window.Bifrost, p = document.getElementById('p'), R = document.documentElement, chan = n ? null : new BroadcastChannel('bifrost'); let clave = '', vivo = false;
  const send = (t, d) => { const m = { t, d }; chan ? chan.postMessage(m) : n.post(JSON.stringify(m)); };
  const recibe = m => {
    if (m.t !== 'pausa') return; vivo = true; const d = m.d; if (!d) { p.className = 'fuera'; clave = ''; return; }
    R.setAttribute('style', d.css || ''); Object.assign(R.dataset, d.data); p.innerHTML = d.html; p.className = (clave === d.clave ? 'ya' : clave ? 'ya cambia' : 'entra') + (d.fuera ? ' sobre' : ''); clave = d.clave;
  };
  if (chan) chan.onmessage = e => recibe(e.data); window.__bus = s => recibe(typeof s === 'string' ? JSON.parse(s) : s); window.__stick = () => 0;
  const TX = { es: ['En pausa', 'Continuar', 'Ir al inicio'], en: ['Paused', 'Continue', 'Go to Home'], fr: ['En pause', 'Continuer', 'Aller à l’accueil'], de: ['Pausiert', 'Weiter', 'Zum Startbildschirm'], it: ['In pausa', 'Continua', 'Vai alla Home'], pt: ['Em pausa', 'Continuar', 'Ir para o início'], ja: ['ポーズ中', '続ける', 'ホームへ'], zh: ['已暂停', '继续', '返回主页'] };
  const solo = () => { let l; try { l = /"idioma":"(\w\w)"/.exec(n?.loadProfile?.() || localStorage.getItem('bifrost') || '')?.[1]; } catch { /* sin perfil, el del sistema */ } const [a, b, c] = TX[l] || TX[(navigator.language || '').slice(0, 2)] || TX.en; p.className = 'entra'; p.innerHTML = `<section class="menu"><header><div><h1>${a}</h1></div></header><button data-s="1" class="f"><span>${b}</span></button><button data-s="2"><span>${c}</span></button></section>`; };
  const vuelve = k => { if (n) k === '2' ? n.goHome() : n.resumeGame(''); };
  window.__pad = b => vivo ? send('input', { b }) : /^(a|b|start)$/.test(b) && vuelve('1');
  p.onclick = e => { const b = e.target.closest('button'); if (!b) return; b.dataset.s ? vuelve(b.dataset.s) : send('pausa-toca', b.dataset.p); };
  const T = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'a', Escape: 'b', q: 'l', e: 'r' }; addEventListener('keydown', e => { const b = T[e.key]; if (b) { e.preventDefault(); window.__pad(b); } }); addEventListener('contextmenu', e => e.preventDefault());
  send('pausa-hola'); setTimeout(() => vivo || send('pausa-hola'), 700); setTimeout(() => vivo || solo(), 1600);
})();
