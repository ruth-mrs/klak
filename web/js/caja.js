import { $t } from './idioma.js';
import { T, slab, rr, asHole, buildCart, release, piezas } from './carts.js'; import { face } from './moulds.js'; import { cajaDe, plasticoDe } from './data.js'; import { DENTRO, vesteEstuche, enBandeja } from './interior.js'; import { drawBox, mkCanvas, mix } from './art.js'; import { rayasTapa } from './desgaste.js';

const { shellMat, acrylic, PART, fixed, tex, conUso, add, boxGeo, ondas, quarto } = piezas, PI = Math.PI;
const tramo = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); }, entre = (a, b, t) => a + (b - a) * t, circulo = (x, y, r) => rr(x, y, r * 2, r * 2, r);
const conHueco = (fuera, dentro) => { fuera.holes.push(asHole(dentro)); return fuera; }, papel = () => fixed('papel', () => new T.MeshStandardMaterial({ color: '#f3efe6', roughness: .8 })), carton = () => fixed('card', () => new T.MeshStandardMaterial({ color: '#cfc6b4', roughness: .85 }));
const SIN_MANUAL = new Set(['switch', 'switch2', 'ps4', 'psvita']);
const gozne = (padre, x, y, z) => { const g = new T.Group(), dentro = new T.Group(); g.position.set(x, y, z); dentro.position.set(-x, -y, -z); g.add(dentro); padre.add(g); return [g, dentro]; };
function acomoda([w, h], W, H) { const recto = Math.min(1, W / w, H / h), tumbado = Math.min(1, W / h, H / w); return tumbado > recto + .05 ? [tumbado, PI / 2] : [recto, 0]; }

function librito(game, W, H, pagina, frente, own) {
  let w = W, h = H; if (pagina) { const a = pagina.width / pagina.height; w = Math.min(W, H * a); h = w / a; }
  const k = 760 / Math.max(w, h), c = mkCanvas(w * k, h * k), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  if (pagina) x.drawImage(pagina, 0, 0, c.width, c.height); else {
    const b = c.height * .1, a = c.width / (c.height - b), f = frente.width / frente.height, sw = f > a ? frente.height * a : frente.width, sh = f > a ? frente.height : frente.width / a; x.drawImage(frente, (frente.width - sw) / 2, 0, sw, sh, 0, 0, c.width, c.height - b);
    x.fillStyle = mix(game.pal?.[3] || '#22252f', '#101218', .45); x.fillRect(0, c.height - b, c.width, b); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${b * .36}px "M PLUS Rounded 1c",sans-serif`; x.letterSpacing = b * .05 + 'px'; x.fillText($t('MANUAL DE INSTRUCCIONES'), c.width / 2, c.height - b * .47, c.width * .9);
  }
  const q = x.createLinearGradient(0, 0, c.width * .07, 0); q.addColorStop(0, 'rgba(0,0,0,.34)'); q.addColorStop(.5, 'rgba(0,0,0,.06)'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(0, 0, c.width * .07, c.height);
  const t = tex(c), m = new T.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .4, clearcoatRoughness: .3 }), hojas = slab(rr(0, 0, w, h, .8), 0, 1.7, .2, 1), tapa = face(rr(0, 0, w - .2, h - .2, .8), 1.75), g = new T.Group(); own.push(t, m, hojas, tapa); add(g, hojas, papel()); add(g, tapa, m, 1); g.userData.size = [w, h]; return g;
}

export function buildAbierta(game, look, { caja = {}, cart = {}, pagina = null }, accents) {
  const im = caja.box, S = cajaDe(game.sys, im || caja.art); let [w, h, d] = S.boxSize; if (im && S.box === 'carton') { const a = im.width / im.height; if (a > .5 && a < 2) { const A = w * h; h = Math.round(Math.sqrt(A / a)); w = Math.round(h * a); } }
  const g = new T.Group(), own = [], uso = look.wear || 0, G = boxGeo(S.box, w, h, d), c = drawBox(game, [w, h, d], { img: im, art: caja.art, logo: caja.logo, canto: caja.canto, dorso: caja.dorso, wear: uso }), film = S.box === 'carton' ? { roughness: .42, clearcoat: .5, clearcoatRoughness: .25 } : { roughness: .3, clearcoat: 1, clearcoatRoughness: .06 };
  const cubre = q => { const t = tex(q), m = new T.MeshPhysicalMaterial({ map: t, envMapIntensity: .85, ...film }); conUso(m, q.uso, film.roughness); own.push(t, m); return m; }, suelto = (geo, mat, padre = g, orden) => { own.push(geo); return add(padre, geo, mat, orden); };
  const obj = buildCart(game, { ...look, show: 'cart' }, cart, accents), pieza = new T.Group(), [cw, ch, cd] = obj.userData.size; pieza.add(obj); g.add(pieza); own.push({ dispose: () => release(obj) });
  const portada = () => { if (im || caja.art) { if (!c.tira) return c.front; const y = c.front.height * c.tira, q = mkCanvas(c.front.width, c.front.height - y); q.getContext('2d').drawImage(c.front, 0, -y); return q; } const f = drawBox({ ...game, players: 0 }, [w, h, d], { logo: caja.logo, px: 760 }).front, x = S.box === 'carton' && h <= w || S.box === 'jewel' || S.box === 'estuche' && h <= w ? f.width * .1 : 0, y = !x && S.box !== 'ondas' ? f.height * .078 : 0, q = mkCanvas(f.width - x, f.height - y); q.getContext('2d').drawImage(f, -x, -y); return q; };
  const libro = (W, H) => !pagina && SIN_MANUAL.has(game.sys) ? null : librito(game, W, H, pagina, pagina ? null : portada(), own), o = { g, w, h, d, S, G, c, cubre, suelto, pieza, obj, cw, ch, cd, libro, uso, game, own };
  const { abre, marco } = S.box === 'carton' ? deCarton(o) : S.box === 'jewel' ? deCd(o) : dePlastico(o);
  g.userData = { size: [w, h, d], own, marco, abre: p => { pieza.visible = p > .03; if (o.manual) o.manual.visible = p > .03; abre(p); } }; g.userData.abre(0); return g;
}
function encaje({ suelto, pieza, obj, cw, ch, cd, game }, mat, padre, x, y, z, W, H, alto, D) {
  if (obj.userData.disc) { suelto(slab(circulo(x, y, 17), z - .2, z + 1.5, .3, 1, 40), mat, padre); suelto(slab(circulo(x, y, 6.9), z, z + 4.4, .7, 2, 28), mat, padre); const r = cw / 2; if (r + 2.4 < Math.min(W, H) / 2) suelto(slab(conHueco(circulo(x, y, r + 2.2), circulo(x, y, r + .9)), z - .2, z + 2.2, .3, 1, 60), mat, padre); return [x, y, z + 1.6 + cd / 2]; }
  if (D?.marco) return [x, y, z + cd / 2 + .3];
  const [k, giro] = D?.giro ? [Math.min(1, (W - 5) / ch, (H - 5) / cw), D.giro] : acomoda([cw, ch], W - 5, H - 5), a = (giro ? ch : cw) * k, b = (giro ? cw : ch) * k; obj.scale.setScalar(k); obj.rotation.z = giro; const e = Math.max(1.2, Math.min(cd * k * .6, alto)); if (a + 5 < W && b + 5 < H) suelto(slab(conHueco(rr(x, y, a + 5, b + 5, 2.4), rr(x, y, a + 1.2, b + 1.2, 1)), z - .2, z + e, .5, 2), mat, padre); return [x, y, z + cd * k / 2 + .3];
}

function dePlastico(o) {
  const { g, w, h, d, S, G, c, cubre, suelto, pieza, libro, uso, game, own } = o, olas = S.box === 'ondas', z = d / 2, color = o.color = plasticoDe(game, S), plastico = olas ? shellMat('#f1ece1', 'satinado', 0, null, '', '') : shellMat(color, 'satinado', 0, null, '', '', uso, quarto(game.id)), borde = olas ? acrylic() : plastico;
  const claro = /^#[c-f]/i.test(color), una = o.pieza2 = claro ? shellMat(mix(color, '#4a5560', .13), 'satinado', 0, null, '', '') : plastico, forma = m => olas ? ondas(w - m, h - m) : rr(.55, 0, w - 1.1 - m, h - m, [1.5, Math.max(.4, 3.5 - m / 2), Math.max(.4, 3.5 - m / 2), 1.5]), hueco = m => olas ? new T.Shape(ondas(w - m, h - m).getPoints(1).reverse()) : forma(m), pared = () => conHueco(forma(0), hueco(olas ? 5 : 3));
  const [gL, L] = gozne(g, -w / 2, 0, -z), [gT, tapa] = gozne(L, -w / 2, 0, z), orden = olas ? 5 : 0;
  suelto(slab(pared(), -z, -.12, .5, 2), borde, g, orden); suelto(slab(forma(1.4), -z + .16, -z + 1.6, .1, 1), plastico); add(g, G.back, cubre(c.back), 1);
  suelto(slab(pared(), .12, z, .5, 2), borde, tapa, orden); suelto(slab(forma(1.4), z - 1.6, z - .16, .1, 1), plastico, tapa); add(tapa, G.front, cubre(c.front), 1);
  suelto(slab(rr(0, 0, d - .5, olas ? h * .7 : h - .6, .5), 0, 1, .2, 1).rotateY(-PI / 2).translate(-w / 2 + 1, 0, 0), plastico, L); add(L, G.spine, cubre(c.spine), 1);
  if (olas) { suelto(slab(forma(3), z - 1.2, z - .74, .1, 1), carton(), tapa); suelto(slab(forma(3), -z + .74, -z + 1.2, .1, 1), carton()); }
  const alto = z - 2, D = DENTRO[game.sys], [x, y, pz] = encaje(o, plastico, g, D ? D.x : w * .01, D ? D.y : 0, -z + 1.6, w - 5, h - 5, alto, D); pieza.position.set(x, y, pz); vesteEstuche(o, tapa, -z + 1.6, plastico, [o.cw, o.ch, o.cd]);
  const m = o.manual = libro(w * .86, h * .88), mz = z - 1.9; if (m) { const [mw] = m.userData.size; m.rotation.y = PI; m.position.set(0, 0, mz); tapa.add(m); if (!olas) for (const t of [-1, 1]) { suelto(slab(rr(mw / 2 + 1.5, t * h * .27, 11, 11, [4.4, 1, 1, 4.4]), z - 4.9, z - 4, .4, 2, 8), una, tapa); suelto(slab(rr(mw / 2 + 5, t * h * .27, 4, 18, 1), z - 4.6, z - 1.5, .4, 2, 6), una, tapa); } }
  return { marco: { w: w * 2 + d, h, x: -(w + d) / 2, y: 0 }, abre: p => { const a = tramo(p, 0, .82) * 2.9; gL.rotation.y = gT.rotation.y = -a / 2; } };
}

function deCd(o) {
  const { g, w, h, d, G, c, cubre, suelto, pieza, libro, uso, game, own } = o, z = d / 2, fondo = PART.dark(), bisagra = 13, tope = z - 3.6, [gT, tapa] = gozne(g, -w / 2 + 1.5, 0, z - 3);
  suelto(slab(rr(0, 0, w, h, .8), -z, z - 2.7, .5, 2), acrylic(), g, 5); suelto(slab(rr(0, 0, w - 2.4, h - 2.4, .3), -z + 1, tope, .1, 1), fondo); suelto(slab(rr(-w / 2 + 7.2, 0, 6, h - 4, .3), tope, z - 2.9, .2, 1), fixed('ribs', () => new T.MeshStandardMaterial({ color: '#17181c', roughness: .35 }))); add(g, G.back, cubre(c.back), 1); add(g, G.spine, cubre(c.spine), 1);
  suelto(slab(rr(0, 0, w, h, .8), z - 2.5, z, .5, 2), acrylic(), tapa, 5); if (uso) { const t = tex(rayasTapa(w, h, uso, game.id)), m = new T.MeshPhysicalMaterial({ map: t, transparent: true, depthWrite: false, roughness: .5 }); own.push(t, m); suelto(face(rr(0, 0, w - 1.4, h - 1.4, .5), z + .04), m, tapa, 6); }
  const [x, y, pz] = encaje(o, fixed('bandeja', () => new T.MeshStandardMaterial({ color: '#1c1e24', roughness: .5 })), g, bisagra / 2, 0, tope, w - bisagra - 3, h - 3, 2.4); pieza.position.set(x, y, pz);
  const frente = add(tapa, G.front, cubre(c.front), 1), m = o.manual = libro(w - bisagra - 4, h - 6); suelto(face(rr(bisagra / 2, 0, w - bisagra - 3, h - 3.4, .2), 0).rotateY(PI).translate(bisagra, 0, z - 1.5), papel(), tapa, 1); if (m) { m.rotation.y = PI; m.position.set(bisagra / 2, 0, z - 1.8); tapa.add(m); }
  return { marco: { w: w * 2, h, x: -w / 2, y: 0 }, abre: p => { const a = tramo(p, 0, .8) * 2.86, s = tramo(p, .7, 1); gT.rotation.y = -a; if (m) { m.position.z = z - 1.8 - s * 9; m.rotation.z = s * -.04; m.position.x = bisagra / 2 - s * 5; } frente.visible = true; } };
}

function deCarton(o) {
  const { g, w, h, d, G, c, cubre, suelto, pieza, libro } = o, B0 = enBandeja(o), cw = B0?.w || o.cw, ch = B0?.h || o.ch, atras = B0 ? 1.2 - d / 2 : -o.cd / 2 - 1, lado = w > h * 1.08, dentro = carton(), eje = q => lado ? q.rotateY(PI / 2) : q.rotateX(-PI / 2), [A, B, L] = lado ? [d, h, w] : [w, d, h], cuerpo = new T.Group(), z = d / 2; g.add(cuerpo);
  suelto(eje(slab(conHueco(rr(0, 0, A, B, .3), rr(0, 0, A - 1.2, B - 1.2, .2)), -L / 2, L / 2, .2, 1)), dentro, cuerpo); suelto(eje(slab(rr(0, 0, A - 1, B - 1, .2), -L / 2 + .2, -L / 2 + .9, .1, 1)), dentro, cuerpo);
  add(cuerpo, G.front, cubre(c.front), 1); add(cuerpo, G.back, cubre(c.back), 1); const canto = cubre(c.spine), techo = cubre(c.lid); add(cuerpo, G.spine, canto, 1); if (lado) add(cuerpo, G.lid, techo, 1); else add(cuerpo, G.spine2, canto, 1);
  const [gS, solapa] = lado ? gozne(cuerpo, w / 2, 0, -z) : gozne(cuerpo, 0, h / 2, -z); suelto(eje(slab(rr(0, 0, A - .6, B - .6, .4), L / 2 - .6, L / 2, .15, 1)), dentro, solapa); add(solapa, lado ? G.spine2 : G.lid, lado ? canto : techo, 1);
  const M = Math.min((lado ? h : w) * .3, d * 1.3), aletas = [-1, 1].map(s => { const [a, q] = lado ? gozne(cuerpo, w / 2 - .7, s * (h / 2 - .4), 0) : gozne(cuerpo, s * (w / 2 - .4), h / 2 - .7, 0); suelto(lado ? slab(rr(0, 0, d * .86, M, 1.6), -.25, .25, .1, 1).rotateY(PI / 2).translate(w / 2 - .7, s * (h / 2 - .4 - M / 2), 0) : slab(rr(0, 0, M, d * .86, 1.6), -.25, .25, .1, 1).rotateX(-PI / 2).translate(s * (w / 2 - .4 - M / 2), h / 2 - .7, 0), dentro, q); return [a, s]; });
  const m = o.manual = libro(w * .84, h * .84), [mw, mh] = m?.userData.size || [0, 0], sep = 11; if (m) g.add(m); const ancho = w + sep + cw + (m ? sep + mw : 0), sitios = [[pieza, w / 2 + sep + cw / 2, 0, cw, ch, B0 ? B0.z : 1.5, 0], ...(m ? [[m, w / 2 + sep * 2 + cw + mw / 2, 0, mw, mh, atras, .09]] : [])];
  const pico = lado ? 0 : Math.max(d, M) * .85, H = Math.max(h, ch) + pico;
  return { marco: { w: ancho, h: H, x: (ancho - w) / 2, y: pico / 2 }, abre: p => {
    const f = tramo(p, 0, .24), cae = lado ? 0 : 1.32 * tramo(p, .06, .3) * (1 - tramo(p, .56, .92)); gS.rotation[lado ? 'y' : 'x'] = (lado ? 1 : -1) * f * 2.2; for (const [a, s] of aletas) a.rotation.z = (lado ? s : -s) * tramo(p, .06, .28) * 2; cuerpo.rotation.z = -cae;
    sitios.forEach(([q, X, Y, qw, qh, zi, ry], i) => { const r = Math.max(0, p - i * .07) / (1 - i * .07), sale = (lado ? w / 2 + qw / 2 : h / 2 + qh / 2) + 5, n = sale * tramo(r, .2, .6), e = tramo(r, .54, 1), x0 = lado ? n : Math.sin(cae) * n, y0 = lado ? 0 : Math.cos(cae) * n; q.position.set(entre(x0, X, e), entre(y0, Y, e), entre(zi, 6, e) + Math.sin(e * PI) * 26); q.rotation.set(0, -ry * 2.2 * e, entre(-cae, ry * .5, e)); });
  } };
}
