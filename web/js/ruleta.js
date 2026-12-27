import { Thumbs } from './stage.js'; import { DURA, curva } from './giro.js';
const T = 620; let yo = null, minis, fuera, ocio;
export function ruleta(a, s, send) {
  const e = document.querySelector('#ruleta'), b = document.body; clearTimeout(ocio);
  if (!a) { if (yo) { yo = null; clearTimeout(fuera); b.classList.remove('girando', 'sale'); e.replaceChildren(); ocio = setTimeout(() => { minis?.suelta(true); minis = null; }, 4000); } return; }
  if (yo?.id === a.id) { if (a.hecho && !yo.fin) { yo.fin = true; yo.tira?.children[a.v]?.classList.add('gana'); const este = yo; fuera = setTimeout(() => { if (yo === este) b.classList.add('sale'); }, T); } return; }
  clearTimeout(fuera); b.classList.remove('sale'); yo = { id: a.id, fin: false }; if (a.hecho) { b.classList.remove('girando'); e.replaceChildren(); yo.fin = true; return; }
  const este = yo, d = document.createElement('div'); d.className = 'pista'; d.append(...a.L.map(() => document.createElement('canvas'))); yo.tira = d; const m = document.createElement('i'); e.replaceChildren(d, m); b.classList.add('girando'); minis ||= new Thumbs(300);
  a.L.forEach((k, i) => { const { g, look } = a.G[k]; minis.get(g, look, s.accents, s.rev?.[g.id], d.children[i], true); });
  const nace = performance.now(), va = () => { if (yo !== este) return; if (performance.now() - nace < 3500 && d.querySelectorAll('.on').length < a.L.length) return setTimeout(va, 40);
    const r = e.getBoundingClientRect(), u = Math.min(r.height * .6, r.width * .46), x = v => `translateX(${-(v + .5) * u}px)`; e.style.setProperty('--u', u + 'px'); send('ruleta', { id: a.id });
    d.animate(Array.from({ length: 31 }, (_, i) => ({ transform: x(curva(i / 30) * a.v) })), { duration: DURA, fill: 'both' }); };
  { const r = e.getBoundingClientRect(), u = Math.min(r.height * .6, r.width * .46); e.style.setProperty('--u', u + 'px'); d.style.transform = `translateX(${-u / 2}px)`; } va();
}
