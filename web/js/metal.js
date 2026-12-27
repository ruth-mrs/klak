import { mkCanvas } from './art.js';
const sube = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const GRIS = { psx: .85, ps2: .85, gc: 1, wii: .8, dc: 1, saturn: 1, mcd: 1, xbox: .9, x360: .35, ps3: .2, ps4: .12, wiiu: .12, 'otro-disco': .8 };

export function mide(d, n) {
  const c = n / 2, H = new Float32Array(12); let blanco = 0, gris = 0, pastel = 0, medio = 0, hay = 0;
  for (let y = 1; y < n; y += 2) for (let x = 1; x < n; x += 2) {
    const r = Math.hypot(x - c, y - c) / c; if (r < .42 || r > .95) continue; const o = (y * n + x) * 4; if (d[o + 3] < 200) continue; hay++;
    const R = d[o] / 255, G = d[o + 1] / 255, A = d[o + 2] / 255, M = Math.max(R, G, A), C = M - Math.min(R, G, A), Y = .3 * R + .59 * G + .11 * A; if (C < .12 && Y > .13 && Y < .34) medio++; if (Y > .9 && C < .07) blanco++; else if (C < .09 && Y > .36) gris++;
    if (Y > .45 && Y < .97 && C >= .07 && C < .4) { pastel++; const h = (M === R ? ((G - A) / C + 6) % 6 : M === G ? (A - R) / C + 2 : (R - G) / C + 4) * 2; H[Math.floor(h) % 12]++; }
  }
  const s = H.reduce((a, b) => a + b, 0) || 1, tonos = -H.reduce((a, b) => a + (b ? b / s * Math.log(b / s) : 0), 0) / Math.log(12); hay ||= 1; return { blanco: blanco / hay, gris: gris / hay, pastel: pastel / hay, medio: medio / hay, tonos };
}
const HECHOS = new WeakMap();
export function metalDe(img, key, n = 640) {
  const m = HECHOS.get(img) || new Map(); HECHOS.set(img, m); if (m.has(n)) return m.get(n);
  const lee = mkCanvas(n, n), g = lee.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, n, n); const I = g.getImageData(0, 0, n, n), d = I.data, F = mide(d, n), vieja = GRIS[key] ?? .5, E = vieja < .5 ? 0 : 1 - sube(.015, .05, F.blanco), W = vieja * Math.max(E, sube(.28, .42, F.gris)), arco = sube(.4, .62, F.tonos);
  const A = new ImageData(n, n), B = new ImageData(n, n), a = A.data, b = B.data;
  let suma = 0, peso = 1e-6; for (let o = 0; o < d.length; o += 28) { const r = d[o] / 255, v = d[o + 1] / 255, z = d[o + 2] / 255, Y = .3 * r + .59 * v + .11 * z; if (d[o + 3] > 200 && Y > .3 && Math.max(r, v, z) - Math.min(r, v, z) < .2) { suma += Y; peso++; } } const media = Math.max(.4, suma / peso);
  const foto = sube(.05, .13, F.medio), hondo = E > .5 ? 1 - foto : 0, u0 = .2 - .1 * hondo, u1 = .36 - .15 * hondo, dibujo = E > .5 ? .4 + .75 * foto : 1.15;
  for (let o = 0; o < d.length; o += 4) {
    a[o + 3] = 255; if (d[o + 3] < 128) { a[o + 1] = 56; a[o + 2] = 235; continue; }
    const r = d[o] / 255, v = d[o + 1] / 255, z = d[o + 2] / 255, C = Math.max(r, v, z) - Math.min(r, v, z), Y = .3 * r + .59 * v + .11 * z;
    const liso = W * sube(u0, u1, Y) * (1 - sube(.12, .24, C)) * (E > .5 ? 1 : 1 - sube(.84, .92, Y)), claro = E * sube(.4, .56, Y) * (1 - sube(.32, .5, C)), tinta = E * .62 * sube(.05, .24, Y), M = Math.max(liso, claro, tinta), p = Math.max(liso, claro * arco);
    a[o + 1] = 255 * (.42 - .2 * M); a[o + 2] = 235 * M; const f = Math.min(1.1, Math.max(.16, 1 + (Y / media - 1) * dibujo)); b[o] = 218 * f; b[o + 1] = 223 * f; b[o + 2] = 231 * f; b[o + 3] = 255 * .8 * p;
  }
  const lienzo = D => { const c = mkCanvas(n, n); c.getContext('2d').putImageData(D, 0, 0); return c; }, R = { mapa: lienzo(A), plata: lienzo(B), espejo: Math.max(E, W) }; m.set(n, R); return R;
}

export function difracta(mat, fuerza = 1, clave = '') {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRadio;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRadio = normalMatrix * vec3(position.xy, 0.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vRadio;
vec3 tono(float l) { vec3 x = 4. * (vec3(l) - vec3(.74, .47, .22)); return clamp(1. - x * x, 0., 1.); }
vec3 abanico(vec3 luz, vec3 v, vec3 r, vec3 t) { vec3 h = luz + v; float u = abs(dot(h, r)) * 1.55, w = dot(h, t); vec3 c = vec3(0.); for (int n = 1; n < 5; n++) c += tono((u / float(n) - .38) / .4) / (.7 + .3 * float(n)); return c * exp(-w * w * 9.); }`)
      .replace('#include <opaque_fragment>', `{ vec3 nn = normalize(normal), vv = normalize(vViewPosition), rr = normalize(vRadio + vec3(1e-5)), tt = cross(nn, rr); float me = smoothstep(.25, .95, metalnessFactor);
vec3 ab = abanico(normalize(vec3(.55, .75, .6)), vv, rr, tt) + abanico(normalize(vec3(-.7, .3, .65)), vv, rr, tt) * .8 + abanico(normalize(vec3(.15, -.85, .5)), vv, rr, tt) * .6; outgoingLight += ab * me * (.35 + .65 * diffuseColor.rgb) * ${fuerza.toFixed(2)}; }
#include <opaque_fragment>`);
  }; mat.customProgramCacheKey = () => 'difracta' + fuerza + clave; return mat;
}
