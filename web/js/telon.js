import { escenaDe } from './state.js'; import { sysName } from './data.js'; import { pintaEscena } from './escena.js'; import { ligero } from './ritmo.js';
const espera = ms => new Promise(r => setTimeout(r, ms)), CADA = 9000, PASES = 26;
export class Telon {
  constructor(el) { this.el = el; this.id = ''; this.turno = this.n = 0; this.pase = 0; this.creditos = document.createElement('p'); this.creditos.className = 'creditos'; el.append(this.creditos); }
  medida() { const w = this.el.clientWidth || innerWidth, h = this.el.clientHeight || innerHeight, k = Math.min(devicePixelRatio || 1, (ligero() ? 800 : 1200) / Math.max(w, h)); return [w * k, h * k]; }
  async pon(g, o, veces = 0) {
    const [W, H] = this.medida(), id = g ? [g.id, o.rev || 0, (W / H).toFixed(1), veces].join('|') : ''; if (id === this.id) return; this.id = id; const yo = ++this.turno; clearTimeout(this.otra); if (!g) { this.el.querySelectorAll('.toma').forEach(e => e.remove()); return; }
    if (this.n && !o.ya) await espera(110); if (yo !== this.turno) return;
    const tarda = setTimeout(() => { if (yo === this.turno) this.el.classList.add('tarda'); }, 380), e = await escenaDe(g, o.online).catch(() => ({ clase: 'dibujo' })); clearTimeout(tarda); if (yo !== this.turno) return;
    const d = document.createElement('div'); d.className = `toma ${e.clase} v${this.n++ % 3}${o.motion && !ligero() ? ' pasea' : ''}`; d.append(pintaEscena(document.createElement('canvas'), g, e, W, H)); for (const v of this.el.querySelectorAll('.toma')) { clearTimeout(v.fin); v.fin = setTimeout(() => v.remove(), 900); } this.creditos.before(d); this.el.classList.remove('tarda');
    if (e.retry && navigator.onLine !== false && veces < 2) this.otra = setTimeout(() => { if (yo === this.turno) this.pon(g, o, veces + 1); }, 7000 * (veces + 1));
  }
  empieza(lista, o) {
    if (this.pase || lista.length < 2) return; document.body.classList.add('proyeccion'); let i = 0; const sigue = () => { if (i >= PASES) return this.acaba(); const g = lista[i++ % lista.length]; this.pon(g, { ...o, ya: true }); this.creditos.classList.remove('se'); clearTimeout(this.letra); this.letra = setTimeout(() => { this.creditos.innerHTML = ''; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = g.title; s.textContent = [sysName(g), g.year].filter(Boolean).join(' · '); this.creditos.append(b, s); this.creditos.classList.add('se'); }, 900); };
    this.pase = setInterval(sigue, CADA); sigue();
  }
  acaba() { if (!this.pase) return false; clearInterval(this.pase); clearTimeout(this.letra); this.pase = 0; this.creditos.classList.remove('se'); document.body.classList.remove('proyeccion'); return true; }
  fin() { this.acaba(); this.turno++; clearTimeout(this.otra); this.id = ''; this.el.querySelectorAll('.toma').forEach(e => e.remove()); }
}
