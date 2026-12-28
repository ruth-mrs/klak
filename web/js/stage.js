import { T, buildCart, buildBox, previa, studio, makeRenderer, lights, release, apaga, aligera, vacia } from './carts.js'; import { frente } from './plano.js';
import { dorsoOf } from './covers.js'; import { imagesFor, getImage, putImage, dropImages } from './state.js';
import { respiro, turnos, Resolucion, bucle, animo, despierta, enCalma, ligero, grafico, sinGl, nitidez } from './ritmo.js';
import { mkCanvas } from './art.js'; import { pausa } from './covers.js'; import { cajaDe } from './data.js'; import { buildAbierta } from './caja.js'; import { Mueble } from './mueble.js';

let shadowTex; const shadow = () => { if (!shadowTex) { const c = mkCanvas(256, 256), g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 126); q.addColorStop(0, 'rgba(20,24,44,.62)'); q.addColorStop(.45, 'rgba(20,24,44,.26)'); q.addColorStop(1, 'rgba(20,24,44,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); shadowTex = new T.CanvasTexture(c); } return new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); };
const NORM = 2.35;
export const fit = (size, real, box) => { const [w, h] = size, k = NORM / Math.max(w * .8, h); return real ? k * Math.pow(Math.max(w, h) / 135, .55) * 1.06 : k * (box ? 1.06 : 1); };

const BAJO = new Set(['saturn', 'md', 'n64']);
const SUELO = -1.36, MEDIA = 3.86, escala = ([w, h], real) => Math.min(2.86 / h, real ? .0143 : .0142 * Math.pow(160 / Math.sqrt(w * h), .45));

export class Stage {
  constructor(canvas) {
    this.r = makeRenderer(canvas, nitidez('juegos')); this.scene = new T.Scene(); this.scene.environment = studio(this.r); lights(this.scene); this.cam = new T.PerspectiveCamera(26, 16 / 9, 3, 40); this.items = new Map(); this.s = null; this.yaw = this.pitch = this.vy = 0; this.t = 0; this.launchT = -1;
    this.shelf = new T.Group(); this.scene.add(this.shelf); this.mu = new Mueble(this, shadow); this.calidad = new Resolucion(this.r, () => this.resize(), 'juegos'); this.resize(); this.mide = () => { this.resize(); if (this.s) this.mu.set(this.s); despierta(); }; addEventListener('resize', this.mide); this.jobs = []; this.vida = 1;
    bucle((n, dt, real) => { if (this.muerto) return false; if (this.paused) return; this.vida = animo(n); this.frame(dt); this.calidad.fotograma(real); if (this.gira()) despierta(); }, { solo: () => this.paused || this.s && !this.s.motion });
  }
  fin() { this.muerto = true; this.jobs.length = 0; for (const t of [this.luego, this.vuelta]) clearTimeout(t); this.calidad.fin(); removeEventListener('resize', this.mide); for (const it of this.items.values()) this.drop(it); this.items.clear(); this.mu.acaba(); this.shelf.clear(); shadowTex = null; apaga(this.r); }
  gira() { const v = Math.PI * 2; return this.drag || this.ab && !this.ab.quieta || this.launchT >= 0 && this.launchT < 1.2 || Math.abs(this.vy) > .02 || Math.abs(this.yaw - Math.round(this.yaw / v) * v) > .004 || Math.abs(this.pitch) > .004 || [...this.items.values()].some(i => i.flip); }
  resize() { const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, t = [w, h, this.r.getPixelRatio()].join(); if (t !== this.talla) { this.talla = t; this.r.setSize(w, h, false); } this.cam.aspect = w / h;
    const s = this.s, pide = s && !s.zoom && (s.caja || /estante|lomos/.test(s.view)) ? s.caja ? 1.6 : this.mu.pide : 1.04; const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, R = document.documentElement, solo = R.classList.contains('solo') && !R.classList.contains('ancha'), gb = R.dataset.skin === 'gb', mueble = s && !s.zoom && !s.caja && /estante|lomos/.test(s.view) && (solo ? [3.1, 6.2] : gb && [5.1, 5.2]), baja = s?.zoom || mueble ? 0 : Math.max(0, 27 - h / rem);
    this.cam.fov = 2 * Math.atan(Math.tan(13 * Math.PI / 180) * Math.max(1, pide * h / w) * (mueble ? Math.max(1, .44 * w / Math.max(60, h - (mueble[0] + mueble[1]) * rem)) : 1 + baja * .024)) * 180 / Math.PI; /* con el texto debajo o dentro de un marco, el mueble entero cabe entre la cabecera y el nombre */ if (mueble) this.cam.setViewOffset(w, h, 0, (mueble[1] - mueble[0]) / 2 * rem, w, h); else if (baja) this.cam.setViewOffset(w, h, 0, baja * .17 * rem, w, h); else if (this.cam.view) this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); }
  set(s) {
    const prev = this.s; this.s = s; const plano = [s.view, s.zoom, !!s.caja, document.documentElement.dataset.skin === 'gb'].join(); if (this.plano !== plano) { this.plano = plano; this.resize(); } const lom = s.view === 'lomos', near = s.view === 'estante' ? 12 : s.view === 'cine' && !s.zoom && !s.caja ? +!ligero() : ligero() ? 3 : 4, want = new Set(), X = lom && this.fila(); s.list.forEach((g, i) => { if (lom ? Math.abs(X[i]) < 4.8 : Math.abs(this.off(i)) <= near) want.add(g.id); }); this.lejos = lom ? want.size >> 1 : near;
    for (const [id, it] of this.items) if (!want.has(id)) { this.drop(it); this.items.delete(id); }
    s.list.map((g, i) => [g, i]).sort((a, b) => Math.abs(this.off(a[1])) - Math.abs(this.off(b[1]))).forEach(([g, i]) => { if (!want.has(g.id)) return; const look = s.looks[g.id]; let it = this.items.get(g.id);
      const lomo = lom && !s.zoom && !s.caja && Math.abs(this.off(i)) > (it?.lomo === false ? 7 : 1), key = JSON.stringify([look, s.accents, s.rev?.[g.id] || 0, lomo]); if (!it) { const o = new T.Group(), body = new T.Group(); o.add(body); this.scene.add(o); it = { g, root: o, body, show: look.show, spin: 0, key: '', x: 0, fresh: true, sh: shadow() }; this.scene.add(it.sh); this.items.set(g.id, it); } it.i = i; it.lomo = lomo; if (it.key !== key) { const swap = it.key && JSON.parse(it.key)[0].show !== look.show; it.key = key; this.queue(it, look, swap); } });
    if (prev?.list[prev.index]?.id !== s.list[s.index]?.id) { this.yaw = this.pitch = this.vy = 0; clearTimeout(this.vuelta); this.vuelta = setTimeout(() => this.dorso(), 1200); }
    this.mu.set(s);
  }
  async abreCaja(it) {
    const s = this.s, g = it.g, ab = this.ab = { it, p: 0 }, look = { ...s.looks[g.id], show: 'box' }, dentro = { ...look, show: 'cart' }, turno = turnos(8), pagina = s.caja.portada; let o;
    try {
      const [caja, cart, hoja] = await Promise.all([Promise.all([imagesFor(g, look), look.online === false ? null : dorsoOf(g)]).then(([i, dorso]) => ({ ...i, dorso: i.box ? dorso : null })), imagesFor(g, dentro), pagina ? fetch(pagina).then(r => r.ok ? r.blob() : null).then(b => b && createImageBitmap(b)).catch(() => null) : null]); await previa(g, dentro, turno); if (this.ab !== ab) return;
      o = aligera(buildAbierta(g, look, { caja, cart, pagina: hoja }, s.accents)); await turno(); await this.r.compileAsync(o, this.cam, this.scene); for (const x of o.userData.own) if (x.isTexture) { this.r.initTexture(x); await turno(); } if (this.ab !== ab) return release(o); ab.o = o; despierta();
    } catch (e) { console.error('No se pudo abrir la caja', g.id, e); if (o) release(o); if (this.ab === ab) ab.fallo = ab.quieta = true; }
  }
  quitaCaja() { const ab = this.ab; if (!ab) return; this.ab = null; if (ab.o) release(ab.o); if (ab.it.obj) ab.it.obj.visible = true; }
  caja(dt) {
    const s = this.s, ab = this.ab, it = [...this.items.values()].find(i => i.i === s.index), abrir = s.caja && this.launchT < 0; if (!ab) { if (abrir && it?.obj) this.abreCaja(it); return; }
    if (!ab.o || !ab.puesta) { if (!abrir || ab.it !== it) return this.quitaCaja(); if (!ab.o || !it.caja || it.flip) return; ab.puesta = true; it.obj.visible = false; it.body.add(ab.o); }
    const va = abrir && ab.it === it, p = s.motion ? Math.min(1, Math.max(0, ab.p + dt / (va ? 1.7 : -.8))) : va ? 1 : 0; ab.quieta = va && p === 1 && ab.p === 1; if (!ab.quieta) ab.o.userData.abre(p); ab.p = p; if (!va && p <= 0) this.quitaCaja();
  }
  fila() {
    const s = this.s, n = s.list.length, at = Math.min(Math.max(s.index, 0), n - 1); if (!n) return []; const X = new Float32Array(n), M = i => { const g = s.list[i], z = this.items.get(g.id)?.obj?.userData.size || cajaDe(g.sys).boxSize; return [z, escala(z, s.real)]; }, t = i => { const [z, k] = M(i); return z[2] * k + .014; };
    const [z, k] = M(at), medio = (z[0] * .9 + z[2] * .42) * k / 2 * 1.08 + .12, tope = Math.max(0, 3.42 - medio); let a = medio + z[2] * k * .4, b = medio;
    const total = s.total ?? n, de = s.desde || 0, O = this.mu.entre(total), mete = (j, lado, d) => { let w = 0; const l = O.get(de + j); if (l) for (const o of lado < 0 ? [...l].reverse() : l) { o.lx = lado * (d + w + o.w / 2 + .06); w += o.w + .12; } return w; }; for (const o of this.mu.obj.values()) o.lx = null;
    for (let i = at - 1; i >= 0; i--) { a += mete(i + 1, -1, a); const e = t(i); X[i] = -a - e / 2; a += e; } for (let i = at + 1; i < n; i++) { b += mete(i, 1, b); const e = t(i); X[i] = b + e / 2; b += e; } if (de + n >= total) b += mete(n, 1, b);
    const v = a + b <= MEDIA * 2 ? (a - b) / 2 : a < MEDIA ? Math.max(-tope, a - MEDIA) : b < MEDIA ? Math.min(tope, MEDIA - b) : 0; X[at] = 0; for (const o of this.mu.obj.values()) if (o.lx != null) o.lx += v; return X.map(x => x + v);
  }
  async queue(it, look, swap) {
    const key = it.key, load = imagesFor(it.g, look), quick = await Promise.race([load, new Promise(r => setTimeout(r, 450))]); if (it.key !== key || it.dead) return; const pide = (imgs, swap) => { this.jobs.push({ it, key, look, imgs: it.lomo ? { ...imgs, px: 300, lomo: 720 } : imgs, swap }); this.trabaja(); };
    pide(quick || {}, swap); if (!quick || quick.retry) load.then(i => { if (i.retry) { if (!quick && it.key === key && !it.dead && (i.box || i.label || i.art || i.canto)) pide(i); /* falta algo, pero lo que ya ha llegado se enseña */ if (navigator.onLine !== false && (it.tries = (it.tries || 0) + 1) < 3) setTimeout(() => { if (it.key === key && !it.dead) this.queue(it, look, false); }, Math.max(4000 * it.tries, pausa() + 500)); } else if (it.key === key && !it.dead) pide(i); });
  }
  async trabaja() {
    if (this.activo || this.muerto) return; this.activo = true;
    while (this.jobs.length) {
      const L = this.jobs; let n = 0; for (let i = 1; i < L.length; i++) if (Math.abs(this.off(L[i].it.i)) < Math.abs(this.off(L[n].it.i))) n = i; const { it, key, look, imgs, swap } = L.splice(n, 1)[0], sobra = () => it.key !== key || it.dead; if (sobra()) continue; let o;
      try {
        const turno = turnos(8); await previa(it.g, look, turno); if (sobra()) continue; o = aligera((look.show === 'box' ? buildBox : buildCart)(it.g, look, imgs, this.s.accents)); await turno(); await this.r.compileAsync(o, this.cam, this.scene); for (const x of o.userData.own) if (x.isTexture) { this.r.initTexture(x); await turno(); }
        if (sobra()) { release(o); continue; } const pon = () => { if (it.dead || it.key !== key) return release(o); if (this.ab?.it === it && !this.s.caja) this.quitaCaja(); if (it.obj) release(it.obj); it.obj = o; it.caja = look.show === 'box'; if (this.ab?.it === it && this.ab.puesta) o.visible = false; it.k = fit(o.userData.size, this.s.real, look.show === 'box'); it.body.add(o); despierta(); };
        if (it.flip && !it.flip.done) { it.flip.done = true; it.flip.make(); } if (swap && it.obj && this.s.motion) it.flip = { t: 0, make: pon, done: false }; else pon();
      } catch (e) { console.error('No se pudo montar', it.g.id, e); if (o) release(o); }
      await respiro();
    }
    this.activo = false; if (this.muerto) return; clearTimeout(this.luego); this.luego = setTimeout(() => this.adelanta(), 600);
  }
  async adelanta() {
    this.dorso(); const s = this.s; if (!s || /vitrina|cine/.test(s.view)) return; const near = this.lejos;
    for (let d = near + 1; d <= near + 4; d++) for (const g of s.list.filter((_, i) => Math.abs(this.off(i)) === d)) { if (this.s !== s && this.s.index !== s.index || this.jobs.length || this.paused) return; await imagesFor(g, s.looks[g.id]).catch(() => 0); }
  }
  async dorso() {
    const s = this.s, it = [...this.items.values()].find(i => i.i === s?.index), o = it?.obj, pon = o?.userData.dorso; if (!pon || this.activo || this.paused || s.looks[it.g.id]?.online === false) return; o.userData.dorso = null;
    const img = await dorsoOf(it.g); if (img && !it.dead && !this.muerto && it.obj === o) { this.r.initTexture(pon(img)); despierta(); }
  }
  drop(it) { it.dead = true; if (this.ab?.it === it) this.quitaCaja(); if (it.flip && !it.flip.done) it.flip.make(); if (it.obj) release(it.obj); it.root.removeFromParent(); it.sh.removeFromParent(); }
  off(i) { const s = this.s, n = s.list.length; let d = i - s.index; if (s.view === 'carrusel' && !s.zoom && n > 3) { if (d > n / 2) d -= n; else if (d < -n / 2) d += n; if (n % 2 === 0 && d === -n / 2) d = n / 2; } return d; }
  target(d, i, it) {
    const s = this.s, a = Math.abs(d), sg = Math.sign(d), size = it.obj?.userData.size || [100, 100, 10]; if (s.zoom) return d ? [sg * 7, 0, -2, 0, .5] : [0, .08, 0, -.38, 1.3];
    if (s.caja) { const m = this.ab?.it === it && this.ab.puesta && this.ab.o.userData.marco; if (d) return [sg * 7.5, 0, -2, 0, .5]; if (!m) return [0, .2, .3, -.26, 1.06]; const q = this.ab.p * this.ab.p * (3 - 2 * this.ab.p), K = Math.min(6.5 / m.w, 2.95 / m.h); return [-m.x * K * q, .2 - m.y * K * q, .3 - .3 * q, -.26 * (1 - q), 1.06 + (K / it.k - 1.06) * q]; }
    if (s.view === 'vitrina') { const n = s.list.length, q = ((d % n) + n) % n - 1, w = (size[0] * .92 + size[2] * .4) * it.k; if (!d) return [-1.98, -.12, .2, .42, Math.min(1.1, 2.8 / w)]; const k = q < 4 ? Math.min(.34, .84 / w) : 0; return [.66 + q % 4 * .98, -1.46 + size[1] * it.k * k / 2, -.4, .22, k]; }
    if (s.view === 'cine') { const hw = 2.1 * this.cam.aspect, w = (size[0] * .95 + size[2] * .3) * it.k, h = size[1] * it.k, [X, Y, m, W, H] = this.cam.aspect < .95 ? [0, .82, 1, 1.5, 2.1] : this.cam.aspect < 1.5 ? [.46, .7, .86, .9, 1.85] : [.54, .16, 1, .68, 2.7], k = Math.min(m, hw * W / w, H / h); return d ? [hw * X, -sg * 5.4, -1, -.3, k] : [hw * X, Y, .4, X ? -.4 : -.26, k]; }
    if (s.view === 'estante') return this.mu.sitio(d, i, size, it.k, s.list.length, s);
    if (s.view === 'lomos') { const e = escala(size, s.real), x = this.X[i], k = e / it.k, y = SUELO + size[1] * e / 2; return d ? [x, y + .003, .16 - size[0] * e / 2, Math.PI / 2, k] : [x, y + .1, .62, .44, k]; }
    let x = this.half + .3; for (let j = 1; j < a; j++) x += (this.wide[sg * j] || .5) * 2 + .3; const bajo = BAJO.has(s.theme?.skin); return d === 0 ? [0, bajo ? .22 : .3, .5, -.26, bajo ? 1.02 : 1.06] : [sg * (x + (this.wide[d] || .5)), .2 - a * .02, -1 - a * .55, -sg * .62, .74];
  }
  launch() { this.quitaCaja(); this.launchT = 0; }
  arrive() { this.launchT = -1; for (const it of this.items.values()) if (it.i === this.s.index) { it.y = 4; } }
  frame(dt) {
    const s = this.s; if (!s) return; this.t += dt; const dist = 9.6; this.cam.position.set(-(this.tx || 0) * .7, .15 + (this.ty || 0) * .4 + this.mu.alza, dist); this.cam.lookAt(0, 0, 0); if (!this.drag) { this.yaw += this.vy * dt; this.vy *= Math.exp(-2.2 * dt); if (Math.abs(this.vy) < .3) { const w = Math.round(this.yaw / (Math.PI * 2)) * Math.PI * 2; this.yaw += (w - this.yaw) * (1 - Math.exp(-3.2 * dt)); this.pitch *= Math.exp(-3.2 * dt); } }
    if (this.launchT >= 0) this.launchT += dt; this.caja(dt); const e = s.motion ? 1 - Math.exp(-9.5 * dt) : 1;
    { const m = [...this.items.values()].find(i => i.i === s.index), o = m?.obj?.userData.size; this.half = o ? Math.min(1.75, o[0] * m.k * .53) : 1.2; }
    if (s.view === 'lomos' && !s.zoom) this.X = this.fila(); this.shelf.position.y += ((s.caja ? -4.8 : 0) - this.shelf.position.y) * e; this.mu.frame(dt, e, this.t); this.wide = {}; for (const it of this.items.values()) if (it.obj) this.wide[this.off(it.i)] = Math.max(.42, it.obj.userData.size[0] * it.k * .74 * .42);
    for (const it of this.items.values()) {
      if (!it.k) { it.root.visible = it.sh.visible = false; continue; } const d = this.off(it.i), [x, y, z, ry, k] = this.target(d, it.i, it), K = k * it.k, canto = d && s.view === 'lomos' && !s.zoom && !s.caja; if (it.d != null && Math.abs(d - it.d) > 2 && s.view === 'carrusel') it.fresh = true; it.d = d; if (it.fresh) { it.fresh = false; it.x = x + Math.sign(d) * 1.2; it.y = y - .5; it.z = z - 1; it.ry = ry; it.s = K * .6; if (canto) { it.x = x; it.y = y + .5; it.z = z; it.s = K; } if (s.view === 'cine' && !s.zoom && !s.caja) { it.x = x + .5; it.y = y; it.z = z; it.s = K * .86; } }
      it.x += (x - it.x) * e; it.y += (y - it.y) * e; it.z += (z - it.z) * e; it.ry += (ry - it.ry) * e; it.s += (K - it.s) * e; const sel = d === 0, posado = !s.caja && this.mu.activo; let fy = 0, fr = 0, lift = 0;
      if (it.flip) { const f = it.flip; f.t += dt / .52; const p = Math.min(1, f.t), q = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2; if (p >= .5 && !f.done) { f.done = true; f.make(); } fr = p < .5 ? q * Math.PI : (q - 1) * Math.PI; lift = Math.sin(p * Math.PI) * .22; if (p >= 1) it.flip = null; }
      if (sel && s.motion && this.launchT < 0) { if (!posado) fy = Math.sin(this.t * 1.5) * .035 * this.vida; fr += Math.sin(this.t * .7) * (posado ? .06 : .1) * this.vida; } let ly = 0, lr = 0; if (this.launchT >= 0) { if (sel) { const p = Math.min(1, this.launchT / .75); ly = p < .4 ? Math.sin(p / .4 * Math.PI / 2) * .32 : .32 - ((p - .4) / .6) ** 2 * 6.4; lr = -it.ry * Math.min(1, p * 2.2); } }
      it.root.position.set(it.x, it.y + fy + lift + ly, it.z); it.root.rotation.set((sel ? this.pitch : 0) + (s.zoom ? .1 : canto || posado ? 0 : .07), it.ry + lr + fr + (sel ? this.yaw : 0), 0); it.root.scale.setScalar(Math.max(.0001, it.s)); it.root.visible = !!it.obj && it.s > .0008 && Math.abs(it.x) < 5.4 && Math.abs(it.y) < 5;
      const size = it.obj?.userData.size || [100, 100, 10], fl = s.caja ? -1.62 : s.view === 'lomos' && !s.zoom ? SUELO + .012 : s.view === 'estante' && !s.zoom ? it.y - size[1] * it.s / 2 + .01 : s.view === 'vitrina' && !sel ? it.y - size[1] * it.s / 2 - .03 : s.zoom ? -1.75 : -1.18; it.sh.visible = it.root.visible && !canto && !(s.caja && this.ab?.puesta); it.sh.position.set(it.x, fl, it.z - .05); it.sh.rotation.x = -Math.PI / 2 + .12; it.sh.scale.set(size[0] * it.s * (posado ? 1.12 : 1.35), posado ? .5 : .95 * Math.min(1, it.s * size[0] * .5), 1); if (posado) it.sh.rotation.x = -Math.PI / 2; it.sh.material.opacity = (posado ? .8 : s.view === 'cine' && !s.caja && !s.zoom ? .5 : s.dark ? .85 : .62) * Math.max(0, 1 - Math.abs(ly) * .5);
    }
    this.mu.sombrea(); this.r.render(this.scene, this.cam);
  }
}

const MINIS = globalThis.parent === globalThis ? 'mini:12:' : 'mini:13:', MAX = 2500, clave = j => { let a = 5381, b = 52711; for (const c of JSON.stringify([j.look, j.accents])) { a = Math.imul(a, 33) ^ c.charCodeAt(0); b = Math.imul(b, 31) + c.charCodeAt(0) | 0; } return MINIS + j.game.id + '|' + (grafico() === 'plano' ? 'p' : '') + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
export const olvidaMinis = id => dropImages(id ? MINIS + id + '|' : 'mini:').catch(() => 0);
if (typeof localStorage === 'object' && localStorage.bifrostMinis !== MINIS) olvidaMinis().then(() => { localStorage.bifrostMinis = MINIS; localStorage.bifrostMinisN = 0; });
export class Thumbs {
  prepara() { clearTimeout(this.ocio); if (this.r) return; const px = this.px; this.c = document.createElement('canvas'); this.r = makeRenderer(this.c, 1, 2); this.r.setSize(px, px, false); this.scene = new T.Scene(); this.scene.environment = studio(this.r); lights(this.scene); this.cam = new T.PerspectiveCamera(20, 1, 3, 30); this.cam.position.set(0, 0, 8.4); }
  constructor(px = 240) { this.px = px; this.cache = new Map(); this.q = []; this.busy = false; this.wait = new WeakMap(); this.io = new IntersectionObserver(es => { for (const e of es) { if (!e.target.isConnected) this.io.unobserve(e.target); else if (e.isIntersecting) { this.io.unobserve(e.target); const j = this.wait.get(e.target); if (j && j.el.dataset.k === j.key) this.busca(j); } } }, { rootMargin: '400px', scrollMargin: '400px' }); }
  get(game, look, accents, rev, el, ya) { const key = JSON.stringify([game.id, look, accents, rev || 0]); el.dataset.k = key; const hit = this.cache.get(key); if (hit) { this.paint(el, hit); return; } this.q = this.q.filter(j => j.el.isConnected); const j = { key, game, look, accents, el }; if (ya) return void this.busca(j); this.wait.set(el, j); this.io.observe(el); }
  paint(el, bmp) { if (el.dataset.cartel) { el.width = bmp.width; el.height = bmp.height; el.style.setProperty('--a', (bmp.width / bmp.height).toFixed(3)); } else el.width = el.height = this.px; el.getContext('2d').drawImage(bmp, 0, 0); el.classList.add('on'); }
  guarda(key, b) { this.cache.set(key, b); if (this.cache.size > (ligero() ? 110 : 260)) this.cache.delete(this.cache.keys().next().value); }
  suelta(todo) { clearTimeout(this.ocio); if (todo) this.cache.clear(); if (this.busy) { this.luego = todo ? 2 : 1; return; } this.luego = 0; if (!this.r) return; apaga(this.r); this.r = this.scene = this.cam = this.c = null; vacia(); }
  async busca(j) {
    j.id = clave(j); const f = await getImage(j.id), b = f && await createImageBitmap(f).catch(() => null); if (b) { this.guarda(j.key, b); if (j.el.dataset.k === j.key) this.paint(j.el, b); return; }
    j.p = imagesFor(j.game, j.look).then(i => (j.imgs = i), () => (j.imgs = {})); this.q.push(j); this.pump();
  }
  async pump() {
    if (this.busy) return; this.busy = true; const turno = turnos(8); while (this.q.length) { const n = this.q.findIndex(j => j.imgs); if (n < 0) { await Promise.race(this.q.map(j => j.p)); continue; }
      const j = this.q.splice(n, 1)[0]; if (!j.el.isConnected || j.el.dataset.k !== j.key) continue; try { let b = this.cache.get(j.key), plano = grafico() === 'plano'; if (!b && !plano && !j.look.cartel) try { this.prepara(); } catch (e) { sinGl(e); plano = true; } if (!b && (plano || j.look.cartel)) { b = this.llano(j); await turno(); } if (!b) { await previa(j.game, j.look, turno); const imgs = { ...j.imgs, px: this.px * 1.7 | 0 }, box = j.look.show === 'box', o = aligera((box ? buildBox : buildCart)(j.game, j.look, imgs, j.accents)); const [w, h] = o.userData.size; o.scale.setScalar(2.5 / Math.max(w * (box ? 1.04 : .98), h)); o.rotation.set(.1, box ? .42 : -.32, 0); await turno(); await this.r.compileAsync(o, this.cam, this.scene); this.scene.add(o); this.r.render(this.scene, this.cam); b = document.createElement('canvas'); b.width = b.height = this.px; const g = b.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(this.c, 0, 0, this.px, this.px); release(o); if (!imgs.retry) this.archiva(j, b); } if (j.el.dataset.k === j.key) this.paint(j.el, b); } catch (e) { console.error('Miniatura sin pintar', j.game.id, e); } await turno(); }
    this.busy = false; if (this.luego) this.suelta(this.luego > 1); else this.ocio = setTimeout(() => this.suelta(), 15000);
  }
  archiva(j, b) { const { imgs } = j; this.guarda(j.key, b); if (imgs.label || imgs.art || imgs.box) this.porGuardar(b, f => { const N = +localStorage.bifrostMinisN || 0; if (!f) return; if (N > MAX) olvidaMinis(); localStorage.bifrostMinisN = N > MAX ? 1 : N + 1; putImage(j.id, f).catch(() => 0); }); }
  porGuardar(b, f) { const C = this.cola2 ||= []; C.push([b, f]); if (C.length > 60) C.shift(); if (this.guardando) return; this.guardando = true; const sigue = () => { if (!C.length) { this.guardando = false; return; } if (!enCalma(900) || document.hidden) { setTimeout(sigue, 500); return; } const [c, g] = C.shift(); c.toBlob(x => { g(x); setTimeout(sigue, 40); }, 'image/webp', .92); }; setTimeout(sigue, 900); }
  llano(j) { if (j.look.cartel) { const c = frente(j.game, j.look, j.imgs, ligero() ? 230 : 330); if (!j.imgs.retry) this.archiva(j, c); return c; } const c = frente(j.game, j.look, j.imgs, this.px * .86 | 0), b = document.createElement('canvas'), g = b.getContext('2d'); b.width = b.height = this.px; g.shadowColor = '#0006'; g.shadowBlur = this.px * .04; g.shadowOffsetY = this.px * .015; g.drawImage(c, (this.px - c.width) / 2, (this.px - c.height) / 2); if (!j.imgs.retry) this.archiva(j, b); return b; }
}

