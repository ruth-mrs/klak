import { T } from './carts.js';
import { mkCanvas } from './art.js';

const { abs, max, min, hypot, sqrt, cos, sin } = Math;
export function plana(shape, paso = .8) {
  const P = shape.getPoints(24), n = P.length, X = P.map(p => p.x), Y = P.map(p => p.y), m = 14, x0 = min(...X) - m, y0 = min(...Y) - m, w = Math.ceil((max(...X) + m - x0) / paso) + 2, h = Math.ceil((max(...Y) + m - y0) / paso) + 2, D = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * paso, y = y0 + j * paso; let d = 1e9, dentro = false;
    for (let a = 0, b = n - 1; a < n; b = a++) { const ex = X[b] - X[a], ey = Y[b] - Y[a], wx = x - X[a], wy = y - Y[a], l = ex * ex + ey * ey, t = l ? max(0, min(1, (wx * ex + wy * ey) / l)) : 0, qx = wx - ex * t, qy = wy - ey * t, q = qx * qx + qy * qy; if (q < d) d = q; if (Y[a] > y !== Y[b] > y && x < (X[b] - X[a]) * (y - Y[a]) / (Y[b] - Y[a]) + X[a]) dentro = !dentro; }
    D[j * w + i] = dentro ? -sqrt(d) : sqrt(d);
  }
  return (x, y) => { let u = (x - x0) / paso, v = (y - y0) / paso, e = 0; const U = max(0, min(w - 1.001, u)), V = max(0, min(h - 1.001, v)); if (U !== u || V !== v) { e = hypot(u - U, v - V) * paso; u = U; v = V; } const i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * w + i; return (D[o] * (1 - a) + D[o + 1] * a) * (1 - b) + (D[o + w] * (1 - a) + D[o + w + 1] * a) * b + e; };
}
export const disco = (cx, cy, r) => (x, y) => hypot(x - cx, y - cy) - r;
export const pildora = (ax, ay, bx, by, r) => { const ex = bx - ax, ey = by - ay, l = ex * ex + ey * ey || 1; return (x, y) => { const t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / l)); return hypot(x - ax - ex * t, y - ay - ey * t) - r; }; };
export const caja2 = (cx, cy, w, h, r = 0) => (x, y) => { const a = abs(x - cx) - w / 2 + r, b = abs(y - cy) - h / 2 + r; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; };
export const plancha = (s, z0, z1, r = 1) => { const c = (z0 + z1) / 2, h = (z1 - z0) / 2 - r; return (x, y, z) => { const a = s(x, y) + r, b = abs(z - c) - h; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - r; }; };
export const cojin = (s, z0, z1, r, q = r) => { const c = z0 + (z1 - z0) * q / (r + q); return (x, y, z) => { const R = z > c ? r : q, a = s(x, y) + R, b = z > c ? z - z1 + R : z0 + R - z; return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0)) - R; }; };
export const elipse3 = (cx, cy, cz, a, b, c) => (x, y, z) => { const X = x - cx, Y = y - cy, Z = z - cz, k = hypot(X / a, Y / b, Z / c), q = hypot(X / (a * a), Y / (b * b), Z / (c * c)); return q < 1e-9 ? -min(a, b, c) : k * (k - 1) / q; };
export const dedo = ([ax, ay, az], [bx, by, bz], ra, rb) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = dx * dx + dy * dy + dz * dz || 1; return (x, y, z) => { const t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l)); return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - ra - (rb - ra) * t; }; };
export const cilindro = (cx, cy, z0, z1, r, e = 1) => plancha(disco(cx, cy, r), z0, z1, e);
export const une = (k, ...F) => F.reduce((a, b) => (x, y, z) => { const p = a(x, y, z), q = b(x, y, z), h = max(k - abs(p - q), 0) / k; return min(p, q) - h * h * k * .25; });
export const quita = (k, a, ...B) => B.reduce((p, b) => (x, y, z) => { const u = p(x, y, z), v = -b(x, y, z), h = max(k - abs(u - v), 0) / k; return max(u, v) + h * h * k * .25; }, a);
export const corta = (k, a, b) => (x, y, z) => { const u = a(x, y, z), v = b(x, y, z), h = max(k - abs(u - v), 0) / k; return max(u, v) + h * h * k * .25; };
export const espejo = f => (x, y, z) => f(abs(x), y, z), mueve = (f, a, b, c = 0) => (x, y, z) => f(x - a, y - b, z - c), crece = (f, e) => (x, y, z) => f(x, y, z) - e;
export const gira3 = (f, eje, a, cx = 0, cy = 0, cz = 0) => { const c = cos(-a), s = sin(-a); return eje === 'z' ? (x, y, z) => f(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, z) : eje === 'x' ? (x, y, z) => f(x, cy + (y - cy) * c - (z - cz) * s, cz + (y - cy) * s + (z - cz) * c) : (x, y, z) => f(cx + (x - cx) * c + (z - cz) * s, y, cz - (x - cx) * s + (z - cz) * c); };
export const delante = z0 => (x, y, z) => z0 - z, detras = z0 => (x, y, z) => z - z0;
export function malla(f, B, paso = 1) {
  const n = [0, 1, 2].map(i => Math.ceil((B[i + 3] - B[i]) / paso) + 1), [nx, ny, nz] = n, G = new Float32Array(nx * ny * nz).fill(NaN), at = (i, j, k) => { const o = (k * ny + j) * nx + i; let v = G[o]; if (v !== v) G[o] = v = f(B[0] + i * paso, B[1] + j * paso, B[2] + k * paso); return v; };
  const L = 4, diag = L * paso * .87 * 1.25, id = new Map(), V = [], I = [], celda = (i, j, k) => (k * ny + j) * nx + i, grupos = [];
  for (let k = 0; k < nz - 1; k += L) for (let j = 0; j < ny - 1; j += L) for (let i = 0; i < nx - 1; i += L) if (abs(f(B[0] + (i + L / 2) * paso, B[1] + (j + L / 2) * paso, B[2] + (k + L / 2) * paso)) < diag) grupos.push([i, j, k]);
  const activa = []; for (const [i0, j0, k0] of grupos) for (let k = k0; k < min(k0 + L, nz - 1); k++) for (let j = j0; j < min(j0 + L, ny - 1); j++) for (let i = i0; i < min(i0 + L, nx - 1); i++) {
    let neg = 0, X = 0, Y = 0, Z = 0, c = 0; const v = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)]; for (const q of v) if (q < 0) neg++; if (!neg || neg === 8) continue;
    for (const [a, b] of ARISTAS) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
    id.set(celda(i, j, k), V.length / 3); V.push(B[0] + (i + X / c) * paso, B[1] + (j + Y / c) * paso, B[2] + (k + Z / c) * paso); activa.push([i, j, k]);
  }
  for (const [i, j, k] of activa) { const o = at(i, j, k) < 0; for (const [e, u, w] of EJES) { if (o === at(i + e[0], j + e[1], k + e[2]) < 0) continue; const a = id.get(celda(i, j, k)), b = id.get(celda(i - u[0], j - u[1], k - u[2])), c = id.get(celda(i - u[0] - w[0], j - u[1] - w[1], k - u[2] - w[2])), d = id.get(celda(i - w[0], j - w[1], k - w[2])); if (b == null || c == null || d == null) continue; o ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); } }
  const N = new Float32Array(V.length), U = new Float32Array(V.length / 3 * 2), e = paso * .3; for (let i = 0; i < V.length; i += 3) { let x = V[i], y = V[i + 1], z = V[i + 2], a, b, c, l; for (let r = 0; r < 2; r++) { a = f(x + e, y, z) - f(x - e, y, z); b = f(x, y + e, z) - f(x, y - e, z); c = f(x, y, z + e) - f(x, y, z - e); l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l; if (r) break; const d = max(-paso, min(paso, f(x, y, z))); x -= a * d; y -= b * d; z -= c * d; } V[i] = x; V[i + 1] = y; V[i + 2] = z; N[i] = a; N[i + 1] = b; N[i + 2] = c; U[i / 3 * 2] = x; U[i / 3 * 2 + 1] = y - z; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(V.length / 3 < 65536 ? new T.BufferAttribute(new Uint16Array(I), 1) : new T.BufferAttribute(new Uint32Array(I), 1)); return g;
}
const ARISTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], EJES = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
export function altura(f, x, y, z = 60) { for (let i = 0; i < 90; i++) { const d = f(x, y, z); if (d < .02) break; z -= max(d * .9, .02); if (z < -60) return null; } return z; }
export function sobre(k, f, x, y, dibuja, { recto, up = 0 } = {}) { const z = altura(f, x, y) ?? 0, e = .8, g = k.group(x, y, z + up, dibuja); if (!recto) { const n = new T.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); } return g; }
export function calca(k, f, w, h, x, y, dibuja, { px = 12, rough = .45, metal = 0, paso = 1.5, sube = .12 } = {}) {
  const c = mkCanvas(w * px, h * px), g = c.getContext('2d'); g.scale(px, px); dibuja(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const geo = new T.PlaneGeometry(w, h, Math.ceil(w / paso), Math.ceil(h / paso)), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y; p.setXYZ(i, X, Y, (altura(f, X, Y) ?? -20) + sube); } geo.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ map: t, transparent: true, roughness: rough, metalness: metal, envMapIntensity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), o = k.mesh(geo, m); o.castShadow = false; o.renderOrder = 2; return o;
}
