import { nintendo } from './marks.js';
import * as T from '../vendor/three/three.module.js';
import { mkCanvas } from './art.js';
import { gpu, maps, apagaGpu } from './relieve.js';

const PI = Math.PI;
export function trace(p, cx, cy, w, h, r = 0) {
  const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r], x = cx - w / 2, y = cy - h / 2;
  p.moveTo(x + d, y); p.lineTo(x + w - c, y); if (c) p.absarc(x + w - c, y + c, c, -PI / 2, 0, false);
  p.lineTo(x + w, y + h - b); if (b) p.absarc(x + w - b, y + h - b, b, 0, PI / 2, false);
  p.lineTo(x + a, y + h); if (a) p.absarc(x + a, y + h - a, a, PI / 2, PI, false);
  p.lineTo(x, y + d); if (d) p.absarc(x + d, y + d, d, PI, PI * 1.5, false); return p;
}
export const rr = (cx, cy, w, h, r) => trace(new T.Shape(), cx, cy, w, h, r);
export function poly(pts) {
  const s = new T.Shape(), n = pts.length, V = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  pts.forEach((p, i) => { const r = p[2] || 0, A = pts[(i + n - 1) % n], B = pts[(i + 1) % n], u = V(p, A), v = V(p, B), a = [p[0] + u[0] * r, p[1] + u[1] * r], b = [p[0] + v[0] * r, p[1] + v[1] * r]; s[i ? 'lineTo' : 'moveTo'](...a); if (r) s.quadraticCurveTo(p[0], p[1], ...b); });
  s.closePath(); return s;
}
export const asHole = s => { const p = new T.Path(); p.curves = s.curves; return p; };
const circle = (x, y, r) => rr(x, y, r * 2, r * 2, r);
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));

export function crease(geo, ang = .62) {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position.array, V = P.length / 3, n = V / 3, cos = Math.cos(ang), F = new Float64Array(n * 6), Q = new Int32Array(P.length), id = new Int32Array(V); let bits = 4; while (1 << bits < V * 2) bits++;
  const S = 1 << bits, mask = S - 1, H = new Int32Array(S).fill(-1), at = new Int32Array(V + 1), rep = []; for (let i = 0; i < P.length; i++) Q[i] = Math.round(P[i] * 200);
  for (let v = 0; v < V; v++) { const a = Q[v * 3], b = Q[v * 3 + 1], c = Q[v * 3 + 2]; let h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); h = (h ^ h >>> 15) & mask; for (;;) { const k = H[h]; if (k < 0) { H[h] = id[v] = rep.length; rep.push(v); break; } const r = rep[k] * 3; if (Q[r] === a && Q[r + 1] === b && Q[r + 2] === c) { id[v] = k; break; } h = h + 1 & mask; } at[id[v] + 1]++; }
  const K = rep.length, fill = new Int32Array(K), L = new Int32Array(V); for (let k = 0; k < K; k++) at[k + 1] += at[k]; for (let v = 0; v < V; v++) { const k = id[v]; L[at[k] + fill[k]++] = v / 3 | 0; }
  for (let i = 0; i < n; i++) { const o = i * 9, f = i * 6, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.sqrt(x * x + y * y + z * z) || 1; F[f] = x; F[f + 1] = y; F[f + 2] = z; F[f + 3] = x / l; F[f + 4] = y / l; F[f + 5] = z / l; }
  const N = new Float32Array(P.length);
  for (let v = 0; v < V; v++) { const f = (v / 3 | 0) * 6, a = F[f + 3], b = F[f + 4], c = F[f + 5], k = id[v]; let x = 0, y = 0, z = 0; for (let j = at[k], e = at[k + 1]; j < e; j++) { const q = L[j] * 6; if (a * F[q + 3] + b * F[q + 4] + c * F[q + 5] > cos) { x += F[q]; y += F[q + 1]; z += F[q + 2]; } } const l = Math.sqrt(x * x + y * y + z * z) || 1, o = v * 3; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l; }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g;
}
export function merge(list) {
  list = list.filter(Boolean).map(g => g.index ? g.toNonIndexed() : g); const n = list.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry();
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(n * s); let o = 0; for (const g of list) { A.set(g.attributes[k].array, o); o += g.attributes[k].count * s; } out.setAttribute(k, new T.BufferAttribute(A, s)); } return out;
}
export function slab(shape, z0, z1, bev = .6, seg = 3, curve = 14) {
  const g = new T.ExtrudeGeometry(shape, { depth: Math.max(.01, z1 - z0 - bev * 2), bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, z0 + bev); return crease(g);
}
export function face(shape, z, curve = 20) {
  const g = new T.ShapeGeometry(shape, curve); g.computeBoundingBox(); const { min, max } = g.boundingBox, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - min.x) / (max.x - min.x), (p.getY(i) - min.y) / (max.y - min.y)); g.translate(0, 0, z); return g;
}
export const flip = g => { g.rotateY(PI); return g; };
export const uvScale = (g, size) => { const u = g.attributes.uv, k = 110 / Math.max(...size); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; };

const pointsOf = (shape, seg) => { let p = shape.getPoints(seg).filter((a, i, l) => !i || a.distanceTo(l[i - 1]) > 1e-3); if (p[0].distanceTo(p[p.length - 1]) < 1e-3) p.pop(); if (T.ShapeUtils.area(p) < 0) p.reverse(); return p; };
function inset(p, D, f) { const n = p.length, o = p.map((b, i) => { const d = f ? D * f(b) : D, a = p[(i + n - 1) % n], c = p[(i + 1) % n], l1 = Math.hypot(b.x - a.x, b.y - a.y) || 1, l2 = Math.hypot(c.x - b.x, c.y - b.y) || 1, x1 = -(b.y - a.y) / l1, y1 = (b.x - a.x) / l1, x2 = -(c.y - b.y) / l2, y2 = (c.x - b.x) / l2, k = Math.min(1.8, 1 / Math.max(.2, 1 + x1 * x2 + y1 * y2)); return new T.Vector2(b.x + (x1 + x2) * k * d, b.y + (y1 + y2) * k * d); });
  for (let v = 0; v < 60; v++) { let mal = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = o[i], b = o[j]; if ((b.x - a.x) * (p[j].x - p[i].x) + (b.y - a.y) * (p[j].y - p[i].y) < -1e-9) { mal = 1; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; a.set(x, y); b.set(x, y); } } if (!mal) break; }
  const lado = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  for (let i = 0; i < n; i++) for (let m = Math.min(16, n >> 2); m > 1; m--) { const a = o[i], b = o[(i + 1) % n], c = o[(i + m) % n], d = o[(i + m + 1) % n], s = lado(a, b, c), t = lado(a, b, d); if (s * t >= 0 || lado(c, d, a) * lado(c, d, b) >= 0) continue; const q = s / (s - t), x = c.x + (d.x - c.x) * q, y = c.y + (d.y - c.y) * q; for (let j = 1; j <= m; j++) o[(i + j) % n].set(x, y); break; }
  return o;
}
const roundTop = (b, z, n = 4) => rep(n + 1, i => { const t = i / n * PI / 2; return [b * (1 - Math.cos(t)), z - b + b * Math.sin(t)]; });

function splitX(P, U, xs) {
  const p = [], u = [], out = t => { p.push(t[0], t[1], t[2], t[5], t[6], t[7], t[10], t[11], t[12]); u.push(t[3], t[4], t[8], t[9], t[13], t[14]); };
  for (let i = 0, j = 0; i < P.length; i += 9, j += 6) {
    const lo = Math.min(P[i], P[i + 3], P[i + 6]) + 1e-4, hi = Math.max(P[i], P[i + 3], P[i + 6]) - 1e-4; let L = null;
    for (const c of xs) { if (c <= lo || c >= hi) continue; L ||= [[P[i], P[i + 1], P[i + 2], U[j], U[j + 1], P[i + 3], P[i + 4], P[i + 5], U[j + 2], U[j + 3], P[i + 6], P[i + 7], P[i + 8], U[j + 4], U[j + 5]]]; const M = [];
      for (const t of L) { const a = t[0] - c, b = t[5] - c, d = t[10] - c; if (a > -1e-4 && b > -1e-4 && d > -1e-4 || a < 1e-4 && b < 1e-4 && d < 1e-4) { M.push(t); continue; }
        for (let g = 1; g > -2; g -= 2) { const q = []; for (let k = 0; k < 3; k++) { const A = k * 5, B = (k + 1) % 3 * 5, sa = (t[A] - c) * g, sb = (t[B] - c) * g; if (sa >= 0) q.push(t[A], t[A + 1], t[A + 2], t[A + 3], t[A + 4]); if (sa * sb < 0) { const e = sa / (sa - sb); for (let m = 0; m < 5; m++) q.push(t[A + m] + (t[B + m] - t[A + m]) * e); } } for (let k = 5; k < q.length - 5; k += 5) M.push([q[0], q[1], q[2], q[3], q[4], q[k], q[k + 1], q[k + 2], q[k + 3], q[k + 4], q[k + 5], q[k + 6], q[k + 7], q[k + 8], q[k + 9]]); } }
      L = M; }
    if (L) L.forEach(out); else { for (let k = 0; k < 9; k++) p.push(P[i + k]); for (let k = 0; k < 6; k++) u.push(U[j + k]); }
  }
  return [p, u];
}
function triangula(out, inn) {
  const all = [...out, ...inn.flat()], A = T.ShapeUtils.area, bien = Math.abs(A(out)) - inn.reduce((q, p) => q + Math.abs(A(p)), 0); let best, err = Infinity;
  for (const a of [0, .37, 1.13, 2.02, 2.71, .71, 1.6]) { const c = Math.cos(a), s = Math.sin(a), g = p => a ? p.map(q => new T.Vector2(q.x * c - q.y * s, q.x * s + q.y * c)) : [...p], t = T.ShapeUtils.triangulateShape(g(out), inn.map(g)), e = Math.abs(t.reduce((q, f) => q + Math.abs(A(f.map(i => all[i]))), 0) - bien); if (e < err) { err = e; best = t; } if (err < .05) break; }
  return best;
}
function loft({ shape, z0, z1, bf = .8, bb = .8, holes = [], backHoles = [], size, seg = 10, nf = 4, warp, edge, full, marcas = [] }) {
  let P = [], U = []; const [W, H] = size, uk = 110 / Math.max(...size), base = marcas.reduce((p, y) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], t = (y - a.y) / (b.y - a.y); return t > .02 && t < .98 ? [a, new T.Vector2(a.x + (b.x - a.x) * t, y)] : [a]; }), pointsOf(shape, seg)), push = (a, z, u, v) => { P.push(a.x, a.y, z); U.push(u, v); };
  const quads = (A, za, B, zb) => { let s = 0; for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, l = A[i].distanceTo(A[j]); push(A[i], za, s * uk, za * uk); push(A[j], za, (s + l) * uk, za * uk); push(B[j], zb, (s + l) * uk, zb * uk); push(A[i], za, s * uk, za * uk); push(B[j], zb, (s + l) * uk, zb * uk); push(B[i], zb, s * uk, zb * uk); s += l; } };
  const cap = (out, inn, z, back) => { const all = [...out, ...inn.flat()]; for (const t of triangula(out, inn)) { let [a, b, c] = t.map(i => all[i]); if (((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > 0) === !!back) [b, c] = [c, b]; for (const p of [a, b, c]) { const u = (p.x + W / 2) / W; push(p, z, back ? 1 - u : u, (p.y + H / 2) / H); } } };
  const rings = [...roundTop(bb, -z0, 3).reverse().map(([i, z]) => [i, -z]), ...roundTop(bf, z1, nf)].map(([i, z]) => [inset(base, i, edge), z]);
  for (let i = full ? 4 : 1; i < (full ? 5 : rings.length); i++) quads(rings[i - 1][0], rings[i - 1][1], rings[i][0], rings[i][1]);
  const canto = (a, b, back) => { if (full) for (let i = a; i < b; i++) { const [A, za] = rings[i - 1], [B, zb] = rings[i], q = (p, z) => push(p, z, back ? .5 - p.x / W : .5 + p.x / W, .5 + p.y / H); for (let j = 0; j < A.length; j++) { const n = (j + 1) % A.length; q(A[j], za); q(A[n], za); q(B[n], zb); q(A[j], za); q(B[n], zb); q(B[j], zb); } } };
  const cut = (list, z, s) => list.map(({ shape: h, depth, ramp }) => { const i0 = P.length, p = pointsOf(h, 10), rim = inset(p, -.18), lo = z - s * depth, a = [...p].reverse(), b = [...rim].reverse(); if (s > 0) { quads(a, lo, a, z - .18); quads(a, z - .18, b, z); } else { quads(b, z, a, z + .18); quads(a, z + .18, a, lo); } return { p, rim, lo, ramp, i0, i1: P.length }; });
  const tilt = (f, a, b) => { for (let i = a; i < b; i += 3) P[i + 2] = z1 - (z1 - P[i + 2]) * Math.max(0, Math.min(1, (P[i + 1] - f.ramp[0]) / (f.ramp[1] - f.ramp[0]))); };
  const F = cut(holes, z1, 1), B = cut(backHoles, z0, -1);
  let n1 = P.length / 3; canto(5, rings.length); cap(rings.at(-1)[0], F.map(f => f.rim), z1, false); F.forEach(f => { const q = P.length; cap(f.p, [], f.lo, false); if (f.ramp) { tilt(f, f.i0, f.i1); tilt(f, q, P.length); } });
  let n2 = P.length / 3; canto(1, 4, true); cap(rings[0][0], B.map(f => f.rim), z0, true); B.forEach(f => cap(f.p, [], f.lo, true));
  if (warp) { const R = [[0, n1], [n1, n2], [n2, P.length / 3]].map(([a, b]) => splitX(P.slice(a * 3, b * 3), U.slice(a * 2, b * 2), warp.xs)).map(([p, u]) => { if (!warp.ys) return [p, u]; const giro = a => { for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a; }, [q, v] = splitX(giro(p), u, warp.ys); return [giro(q), v]; }); P = R.flatMap(r => r[0]); U = R.flatMap(r => r[1]); n1 = R[0][0].length / 3; n2 = n1 + R[1][0].length / 3; for (let i = 0; i < P.length; i += 3) P[i + 2] = warp.z(P[i], P[i + 1], P[i + 2]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); crease(g);
  const part = (a, b) => { if (b <= a) return null; const o = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) o.setAttribute(k, new T.BufferAttribute(g.attributes[k].array.slice(a * s, b * s), s)); return o; };
  return { side: part(0, n1), front: part(n1, n2), back: part(n2, P.length / 3) };
}
export { loft, assemble, flat, hole, ridge, ribbon, disc };
const prism = (shape, y0, y1, bev, seg = 3) => slab(shape, y0, y1, bev, seg, 10).rotateX(-PI / 2);
function ridge(x0, x1, y, h, z0, z1, c = .35, s = 1) { const S = poly([[z0 * s, y - h / 2], [z1 * s - c * s, y - h / 2], [z1 * s, y - h / 2 + c], [z1 * s, y + h / 2 - c], [z1 * s - c * s, y + h / 2], [z0 * s, y + h / 2]]); const g = new T.ExtrudeGeometry(S, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(PI / 2); g.scale(1, 1, -1); g.translate(x0, 0, 0); const p = g.attributes.position.array, u = g.attributes.uv.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } for (let i = 0; i < p.length / 3; i++) { u[i * 2] = p[i * 3]; u[i * 2 + 1] = p[i * 3 + 1] + p[i * 3 + 2]; } return crease(g, .3); }
function ribbon(w, x, y0, yTop, z, r, wrap) {
  const path = [[y0, z]]; rep(6, i => { const t = i / 5 * PI / 2; path.push([yTop - r + r * Math.sin(t), z - r + r * Math.cos(t)]); }); path.push([yTop, z - r - wrap]); const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const T0 = L.at(-1), P = [], U = [];
  for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], u = L[i - 1] / T0, v = L[i] / T0, q = (X, p, s) => { P.push(X, p[0], p[1]); U.push((X - x + w / 2) / w, s); }, l = x - w / 2, R = x + w / 2; q(l, a, u); q(R, a, u); q(R, b, v); q(l, a, u); q(R, b, v); q(l, b, v); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); crease(g, 1.2); return { geo: g, w, h: L[1] + r * PI / 4, wrap: T0 - L[1] - r * PI / 4 };
}

let tile; const noise = () => { if (tile) return tile; const n = 256, a = new Float32Array(n * n).map(() => Math.random()), o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += a[((y + j + n) % n) * n + (x + i + n) % n]; o[y * n + x] = s / 9 - .5; } return tile = o; };
const DEPTH = 100;
class Relief {
  constructor(size, px) { const [W, H] = size, k = px / Math.max(W, H); this.k = k; this.c = mkCanvas(W * k, H * k); const g = this.g = this.c.getContext('2d', { willReadFrequently: !gpu() }); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, this.c.width, this.c.height); g.setTransform(k, 0, 0, k, this.c.width / 2, this.c.height / 2); g.lineCap = 'butt'; g.lineJoin = 'round'; }
  lv(d) { const v = Math.max(0, Math.min(255, Math.round(128 + d * DEPTH))); return `rgb(${v},${v},${v})`; }
  box(x, y, w, h, r, d) { const g = this.g; g.fillStyle = this.lv(d); g.beginPath(); g.roundRect(x - w / 2, -y - h / 2, w, h, r); g.fill(); return this; }
  ring(x, y, w, h, r, t, d) { const g = this.g; g.strokeStyle = this.lv(d); g.lineWidth = t; g.beginPath(); g.roundRect(x - w / 2, -y - h / 2, w, h, r); g.stroke(); return this; }
  line(x0, y0, x1, y1, t, d) { const g = this.g; g.strokeStyle = this.lv(d); g.lineWidth = t; g.beginPath(); g.moveTo(x0, -y0); g.lineTo(x1, -y1); g.stroke(); return this; }
  tri(x, y, w, h, d) { const g = this.g; g.fillStyle = this.lv(d); g.beginPath(); g.moveTo(x - w / 2, -y - h / 2); g.lineTo(x + w / 2, -y - h / 2); g.lineTo(x, -y + h / 2); g.fill(); return this; }
  shape(s, d, stroke) { const g = this.g; g.beginPath(); s.getPoints(16).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, -p.y)); g.closePath(); if (stroke) { g.strokeStyle = this.lv(d); g.lineWidth = stroke; g.stroke(); } else { g.fillStyle = this.lv(d); g.fill(); } return this; }
  grad(s, x0, y0, x1, y1, d0, d1) { const g = this.g, q = g.createLinearGradient(x0, -y0, x1, -y1); q.addColorStop(0, this.lv(d0)); q.addColorStop(1, this.lv(d1)); g.beginPath(); s.getPoints(16).forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x, -p.y)); g.closePath(); g.fillStyle = q; g.fill(); return this; }
  text(t, x, y, s, d, { font = 'Arimo', weight = 700, w, align = 'center', skew = 0, stroke = 0 } = {}) { const g = this.g; if (t === 'Nintendo' && font[0] === 'M') { nintendo(g, x, -y, s, this.lv(d), { w, align }); return this; } g.save(); g.translate(x, -y); if (skew) g.transform(1, 0, skew, 1, 0, 0); g.font = `${weight} ${s}px "${font}",sans-serif`; const m = g.measureText(t).width; if (w) g.scale(w / m, 1); g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = g.strokeStyle = this.lv(d); g.fillText(t, 0, s * .04); if (stroke) { g.lineWidth = stroke; g.strokeText(t, 0, s * .04); } g.restore(); return this; }
  oval(x, y, w, d, lo = 0) { const h = w * .235; return this.ring(x, y, w, h, h / 2, w * .028, d).text('Nintendo', x, y, h * .74, d, { font: 'M PLUS Rounded 1c', weight: 800, w: w * .74 }); }
  shade(s, t, a) { const g = this.g, c = this.sh ||= mkCanvas(this.c.width, this.c.height), q = c.getContext('2d'); if (!this.shOn) { q.fillStyle = '#fff'; q.fillRect(0, 0, c.width, c.height); this.shOn = true; } const P = s.getPoints(24), path = () => { q.beginPath(); P.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p.x, -p.y)); }; q.save(); q.setTransform(g.getTransform()); path(); q.closePath(); q.clip(); q.filter = `blur(${t * this.k * .3}px)`; q.strokeStyle = `rgba(0,0,0,${a})`; q.lineWidth = t; q.beginPath(); P.slice(1).forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p.x, -p.y)); q.stroke(); q.restore(); return this; }
  dibujo(f, d) { this.g.save(); f(this.g, this.lv(d)); this.g.restore(); return this; }
  dimple(x, y, r, d) { const g = this.g, q = g.createRadialGradient(x, -y, 0, x, -y, r); q.addColorStop(0, this.lv(d)); q.addColorStop(.7, this.lv(d * .8)); q.addColorStop(1, this.lv(0)); g.fillStyle = q; g.beginPath(); g.arc(x, -y, r, 0, PI * 2); g.fill(); return this; }
}
const RCACHE = new Map(); export const olvidaMoldes = () => { apagaGpu(); tira([...RCACHE.values()]); RCACHE.clear(); tira(CACHE); for (const k in CACHE) delete CACHE[k]; };
export function tira(x, hondo = 0) { if (!x || typeof x !== 'object' || hondo > 4) return; if (x.isMaterial) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'clearcoatNormalMap']) x[k]?.dispose(); if (x.isMaterial || x.isTexture || x.isBufferGeometry) return x.dispose(); if (Array.isArray(x) || Object.getPrototypeOf(x) === Object.prototype) for (const k in x) tira(x[k], hondo + 1); }
export function reliefMaps(key, M, side, grano) {
  const id = [key, side, grano].join(); if (!M.fresh && RCACHE.has(id)) return RCACHE.get(id);
  const R = new Relief(M.size, M.px || (side === 'front' ? 1000 : 720)), D = M.relief[side]; D?.(R); const { c, k } = R, w = c.width, h = c.height, N = mkCanvas(w, h), A = mkCanvas(w, h), amp = { fino: M.grain ?? .018, liso: .004, escamas: .11 }[grano], t = q => { const x = new T.CanvasTexture(q); x.anisotropy = 8; return x; }, done = () => { const out = { normal: t(N), ao: t(A) }; out.ao.colorSpace = T.SRGBColorSpace; if (!M.fresh) RCACHE.set(id, out); return out; };
  if (gpu()) { maps({ height: c, shade: R.sh, normal: N, ao: A, k, amp, soft: Math.max(.7, k * .07), wide: k * .7, noise: noise() }); return done(); }
  const soft = (px) => { const o = mkCanvas(w, h), g = o.getContext('2d', { willReadFrequently: true }); g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); return g.getImageData(0, 0, w, h).data; };
  const a = soft(Math.max(.7, k * .07)), b = soft(k * .7), n = noise(), sh = R.sh?.getContext('2d').getImageData(0, 0, w, h).data, Z = new Float32Array(w * h), cx = v => v < 0 ? 0 : v; for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) Z[i] = (a[i * 4] - 128) / DEPTH + n[(y & 255) * 256 + (x & 255)] * amp;
  const gn = N.getContext('2d'), ga = A.getContext('2d'), I = gn.createImageData(w, h), J = ga.createImageData(w, h), kk = k / 2;
  for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const dx = (Z[x < w - 1 ? i + 1 : i] - Z[x ? i - 1 : i]) * kk, dy = (Z[y < h - 1 ? i + w : i] - Z[y ? i - w : i]) * kk, l = 127.5 / Math.sqrt(dx * dx + dy * dy + 1), o = i * 4; I.data[o] = 127.5 - dx * l; I.data[o + 1] = 127.5 + dy * l; I.data[o + 2] = 127.5 + l; I.data[o + 3] = 255; const s = (sh ? sh[o] : 255) * Math.max(.35, 1 - cx((b[o] - a[o]) / DEPTH) * 1.9); J.data[o] = J.data[o + 1] = J.data[o + 2] = s; J.data[o + 3] = 255; }
  gn.putImageData(I, 0, 0); ga.putImageData(J, 0, 0); return done();
}

function bend(geo, xs, drop) { const o = geo.index ? geo.toNonIndexed() : geo, [P, U] = splitX([...o.attributes.position.array], [...o.attributes.uv.array], xs), N = []; for (let i = 0; i < P.length; i += 3) { const x = P[i], d = (drop(x + .05) - drop(x - .05)) / .1, l = Math.hypot(d, 1); P[i + 2] -= drop(x); N.push(d / l, 0, 1 / l); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); return g; }
function assemble({ drop, size, lofts, solids = [], label, back, relief, grain, screws = [], pins, extra = {}, inner = true, patches = [], base }) {
  const D = size[2], z1 = D / 2, H = size[1], well = [], dark = [], steel = [], copper = [], gold = [], pcb = [], parts = {};
  const col = k => { const l = lofts.map(o => o[k]).filter(Boolean); return l.length ? merge(l) : null; };
  parts.shell = merge([...lofts.map(o => o.side), ...solids.map(g => uvScale(g, size))]); parts.face = col('front'); parts.rear = col('back');
  if (patches.length) { const f = patches.filter(p => p.side === 'front').map(p => p.geo), b = patches.filter(p => p.side === 'back').map(p => p.geo); if (f.length) parts.face = merge([parts.face, ...f]); if (b.length) parts.rear = merge([parts.rear, ...b]); }
  for (const { x, y, r, z, s = 1, kind = 'gamebit', metal = 'copper' } of screws) {
    const cyl = (R, h, zz) => new T.CylinderGeometry(R, R, h, 24).rotateX(PI / 2).translate(x, y, zz); well.push(cyl(r * .98, .06, z + s * .05)); const M = metal === 'copper' ? copper : steel;
    if (kind === 'gamebit') { M.push(cyl(r * .72, .9, z + s * .5)); dark.push(cyl(r * .5, .06, z + s * .96)); M.push(cyl(r * .3, .9, z + s * .55)); rep(6, i => { const a = i * PI / 3; M.push(new T.CylinderGeometry(r * .1, r * .1, .9, 8).rotateX(PI / 2).translate(x + Math.cos(a) * r * .48, y + Math.sin(a) * r * .48, z + s * .56)); }); }
    else { M.push(cyl(r * .78, .5, z + s * .3)); rep(3, i => dark.push(new T.BoxGeometry(r * .16, r * .62, .06).translate(0, r * .31, 0).rotateZ(i * PI * 2 / 3).translate(x, y, z + s * .57))); }
  }
  if (pins) { const { w, n, d = D * .6, x = 0, z = 0, in: iw = w * .86, y = -H / 2, t = .3 } = pins; dark.push(new T.BoxGeometry(w, .3, d).translate(x, y + .1, z)); pcb.push(new T.BoxGeometry(iw, .3, 1.5).translate(x, y + .05, z)); rep(n, i => { for (const s of [-1, 1]) gold.push(new T.BoxGeometry(iw / n * .62, .34, t).translate(x - iw / 2 + (i + .5) * iw / n, y + .05, z + s * (.67 + t / 2))); }); }
  if (extra.gold) gold.push(...extra.gold); if (extra.dark) dark.push(...extra.dark); if (extra.pcb) pcb.push(...extra.pcb); if (base) parts.base = merge(base);
  if (well.length) parts.well = merge(well); if (dark.length) parts.dark = merge(dark); if (steel.length) parts.steel = merge(steel); if (copper.length) parts.copper = merge(copper); if (gold.length) parts.gold = merge(gold); if (pcb.length) parts.pcb = merge(pcb);
  const out = { drop, size, D, z1, parts, relief, grain, label: label.geo, meta: { w: label.w, h: label.h, wrap: label.wrap || 0, r: label.r ?? 1 } };
  if (back) { out.back = flip(face(rr(back.x || 0, back.y, back.w, back.h, back.r ?? 1), z1 + (back.up ?? .04))); out.backMeta = back; }
  if (inner) {
    const [W] = size, iw = W * .82, ih = H * .74, y0 = -H * .5 + ih / 2 + H * .015, zc = -D * .06; const B = (x, y, w, h, z0, z, r = .3) => slab(rr(x * iw, y0 + y * ih, w * iw, h * ih, r), z0, z, .08, 1);
    out.inner = { pcb: slab(rr(0, y0, iw, ih, 1), zc - .5, zc + .5, .06, 1), pcbA: face(rr(0, y0, iw - .3, ih - .3, 1), zc + .53), pcbB: flip(face(rr(0, y0, iw - .3, ih - .3, 1), -zc + .53)), chip: merge([B(-.16, -.02, .36, .3, zc + .5, zc + Math.min(2, D * .2)), B(.26, .14, .22, .18, zc + .5, zc + Math.min(1.7, D * .18)), B(.28, -.16, .15, .13, zc + .5, zc + Math.min(1.4, D * .16)), B(-.16, -.02, .36, .3, zc - Math.min(2, D * .2), zc - .5)]), gold: merge(rep(pins?.n || 24, i => { const n = pins?.n || 24, w = iw * .92; return new T.BoxGeometry(w / n * .62, ih * .13, 1.16).translate(-w / 2 + (i + .5) * w / n, y0 - ih * .43, zc); })), battery: new T.CylinderGeometry(iw * .13, iw * .13, Math.min(1.8, D * .2), 32).rotateX(PI / 2).translate(iw * .27, y0 + ih * .34, zc + .5 + Math.min(.9, D * .1)) };
  }
  return out;
}
const flat = (shape, z, w, h, r) => ({ geo: face(shape, z), w, h, r, shape });
const hole = (x, y, w, h, r, depth) => ({ shape: rr(x, y, w, h, r), depth });

export const MOULDS = {
  nes() {
    const size = [120, 133, 17], z1 = 8.5, X = -28.3;
    const shape = poly([[-53.5, -66.5, .8], [53.5, -66.5, .8], [53.5, -43.2, .5], [54.4, -42.3, .4], [60, -42.3, .8], [60, 66.5, 1], [55.4, 66.5, .3], [54.9, 65.7, .3], [-54.9, 65.7, .3], [-55.4, 66.5, .3], [-60, 66.5, 1], [-60, -42.3, .8], [-54.4, -42.3, .4], [-53.5, -43.2, .5]]);
    const body = loft({ shape, z0: -z1, z1, bf: .7, bb: 1.5, size, holes: [hole(X, -2.6, 26.4, 103, .5, 1.7), hole(X, 57.2, 25.2, 13.6, .5, 5)], backHoles: [hole(X, 56.6, 26.2, 15.6, .5, 4)] });
    return assemble({
      size, lofts: [body], grain: .026,
      solids: [...rep(31, i => ridge(X - 13, X + 13, -52.3 + i * 3.32, 2.05, z1 - 1.8, z1 - .1, .45)), ...rep(3, i => ridge(X - 12.5, X + 12.5, 53.2 + i * 4.2, 2.7, z1 - 5.1, z1 - 1.7, .7)), ...rep(3, i => ridge(X - 13, X + 13, 51.6 + i * 4.6, 2.9, z1 - 4.1, z1 - 1, .7, -1))],
      label: { ...ribbon(56, 17, -24.2, 65.78, z1 + .05, .75, 11), r: 1.5 },
      relief: {
        front: r => r.box(17, 26, 57.6, 101.6, 1.6, -.4).ring(X, -60.5, 26.2, 11.4, .4, .5, -.4).tri(-1, -36.2, 10.4, 8.4, -.4).dimple(0, 2, 2.2, -.5),
        back: r => r.box(.6, -14.2, 83.4, 35.4, 1.2, -.35).box(.6, -50, 53, 16.4, 1, -.45).text('Nintendo', .6, -46.8, 5.4, -.08, { font: 'M PLUS Rounded 1c', weight: 800, w: 24 }).text('PAT. PEND.  MADE IN JAPAN', .6, -53.4, 2.7, -.1, { w: 34 }).line(-60, -42.4, 60, -42.4, .4, -.2),
      },
      back: { x: .6, y: -14.2, w: 82, h: 34, r: 1, kind: 'nes' },
      screws: [[-.8, 8.5], [54, -34.3], [-54, -34.3]].map(([x, y]) => ({ x, y, r: 2.7, z: -z1, s: -1, kind: 'gamebit' })), pins: { w: 98, d: 10.6, n: 36, in: 88 },
    });
  },
  snes() {
    const size = [128, 88, 20], z1 = 10;
    const top = []; for (let i = 0; i <= 8; i++) { const x = 46 - i * 11.5; top.push([x, 43.1 + .9 * (1 - (x / 46) ** 2), 0]); }
    const shape = poly([[-64, -44, 3.5], [64, -44, 3.5], [64, 42.4, 8], [46.6, 42.4, .2], ...top, [-46.6, 42.4, .2], [-64, 42.4, 8]]);
    const body = loft({ shape, z0: -z1, z1, bf: 3.8, bb: 2.2, nf: 6, size, holes: [hole(0, -14.2, 78, 8.8, 4.35, 2.3), ...[-1, 1].map(s => ({ shape: circle(s * 57, -36, 2.7), depth: 2.6 }))] });
    return assemble({
      size, lofts: [body], grain: .012, solids: [-1, 1].flatMap(s => rep(6, i => prism(rr(s * 57.4, 0, 13.9, 19.9, 4.2), 19.6 + i * 3.15, 21.8 + i * 3.15, .45, 2))),
      label: flat(rr(0, 19.4, 112, 38.8, 4), z1 + .05, 112, 38.8, 4),
      relief: {
        front: r => { for (const s of [-1, 1]) r.line(s * 46.2, -46, s * 46.2, 0, .55, -.55).line(s * 46.2, 38, s * 46.2, 46, .55, -.55); r.box(0, 19.4, 113.2, 39.2, 4.6, -.35).box(0, -14.2, 78, 8.8, 4.35, 0); for (let i = 0; i < 6; i++) r.line(-35.6, -17.2 + i * 1.2, 35.6, -17.2 + i * 1.2, .5, -.4); r.box(0, -14.2, 27.5, 8.8, 0, .22); for (let i = 0; i < 6; i++) r.line(-13.3, -17.2 + i * 1.2, 13.3, -17.2 + i * 1.2, .5, -.12); },
        back: r => { for (const s of [-1, 1]) r.line(s * 46.2, -46, s * 46.2, 46, .55, -.5); r.box(0, 2, 88, 44, 2.4, -.4).oval(0, 16, 34, -.02).text('SUPER NINTENDO ENTERTAINMENT SYSTEM', 0, 7.4, 3, -.08, { w: 72 }); ['MODEL NO. SNSP-006   GAME PAK', 'PAT. PEND.   MADE IN JAPAN', 'DO NOT TOUCH THE CONNECTOR OR EXPOSE TO WATER.', 'KEEP AWAY FROM EXTREME TEMPERATURES.'].forEach((t, i) => r.text(t, 0, 1.6 - i * 4.4, 2.3, -.14, { w: i < 2 ? 52 : 74 })); },
      },
      screws: [-1, 1].map(s => ({ x: s * 57, y: -36, r: 2.6, z: z1 - 2.6, s: 1 })), pins: { w: 92, d: 11, n: 31, in: 84 },
    });
  },
  'snes-us'() {
    const size = [136, 88, 20], z1 = 10, G = [27.2, 12.8, -1, -15.2, -29.4], nick = (x, y, s) => [[x, y - s * .55, 0], [x - Math.sign(x) * .55, y - s * .1, 0], [x - Math.sign(x) * .55, y + s * .1, 0], [x, y + s * .55, 0]];
    const wing = poly([[-68, -44, .8], [68, -44, .8], ...[...G].reverse().flatMap(y => nick(68, y, 1)), [68, 40.2, 1.4], [-68, 40.2, 1.4], ...G.flatMap(y => nick(-68, y, -1))]);
    const wings = loft({ shape: wing, z0: -z1, z1: 5.8, bf: 1, bb: 1, size, holes: [-1, 1].map(s => ({ shape: circle(s * 57, -37, 2.7), depth: 2.4 })) });
    const mid = loft({ shape: poly([[-47.4, -43.9, .3], [47.4, -43.9, .3], [47.4, 44, 1.6], [-47.4, 44, 1.6]]), z0: -z1 + .6, z1: 7.2, bf: .1, bb: .8, size });
    const front = loft({ shape: poly([[-47.4, -44, .5], [-43.6, -44, .3], [-43.6, -9, 2.4], [43.6, -9, 2.4], [43.6, -44, .3], [47.4, -44, .5], [47.4, 44, 1.6], [-47.4, 44, 1.6]]), z0: 6, z1, bf: 1.1, bb: .1, size });
    return assemble({
      size, lofts: [wings, mid, front], grain: .02,
      label: { ...ribbon(87, 0, 5.9, 44.08, z1 + .05, 1.1, 8.5), r: 1.8 },
      relief: {
        front: r => { for (const y of G) for (const s of [-1, 1]) r.line(s * 47.4, y, s * 68, y, .75, -.7); r.box(0, 27, 88.6, 44, 2.2, -.4); r.grad(poly([[-13, -9], [13, -9], [11.4, -31], [-11.4, -31]]), 0, -9, 0, -31, -1.2, 0); },
        back: r => { for (const y of G.slice(0, 5)) r.line(-68, y, 68, y, .6, -.5); r.box(0, 15.5, 82, 32, 1.6, -.4).box(0, -20, 34, 9, 0, 0).oval(0, -20, 30, .4); for (const s of [-1, 1]) r.box(s * 54.5, -38, 5, 14, 1, -1.1); },
      },
      back: { y: 15.5, w: 80, h: 30, r: 1, kind: 'snes-us', up: .04 },
      screws: [-1, 1].map(s => ({ x: s * 57, y: -37, r: 2.6, z: 5.8 - 2.4, s: 1 })), pins: { w: 90, d: 10, n: 23, in: 58 },
    });
  },
  n64() {
    const size = [116, 77, 19], z1 = 9.5;
    const out = notch => { const s = new T.Shape(); s.moveTo(-54.5, -38.5); if (notch) { s.lineTo(-50.5, -38.5); s.lineTo(-50.5, -30.5); s.lineTo(-41.5, -30.5); s.lineTo(-41.5, -38.5); s.lineTo(41.5, -38.5); s.lineTo(41.5, -30.5); s.lineTo(50.5, -30.5); s.lineTo(50.5, -38.5); } s.lineTo(54.5, -38.5); s.quadraticCurveTo(58, -38.5, 58, -34.5); s.lineTo(57, 18); s.bezierCurveTo(56.8, 27, 53, 30.6, 46, 32.2); s.quadraticCurveTo(24, 38.5, 0, 38.5); s.quadraticCurveTo(-24, 38.5, -46, 32.2); s.bezierCurveTo(-53, 30.6, -56.8, 27, -57, 18); s.lineTo(-58, -34.5); s.quadraticCurveTo(-58, -38.5, -54.5, -38.5); return s; };
    const lab = (k = 0) => { const w = 28.4 - k, y0 = -29.6 + k, r = 3.4 - k; const s = new T.Shape(); s.moveTo(-w + r, y0); s.lineTo(w - r, y0); s.quadraticCurveTo(w, y0, w, y0 + r); s.lineTo(w, 30 - k); s.quadraticCurveTo(w, 32.9 - k, w - 3, 33.4 - k); s.quadraticCurveTo(13, 35.2 - k, 0, 35.2 - k); s.quadraticCurveTo(-13, 35.2 - k, -w + 3, 33.4 - k); s.quadraticCurveTo(-w, 32.9 - k, -w, 30 - k); s.lineTo(-w, y0 + r); s.quadraticCurveTo(-w, y0, -w + r, y0); return s; };
    const drop = x => { const a = Math.abs(x); return a < 36 ? .6 * (a / 36) ** 2 : .6 + (a - 36) / 30 + (a - 36) ** 2 * .0112; }, xs = rep(20, i => -57 + i * 6), f = loft({ shape: out(false), z0: -1, z1, bf: 3, bb: .1, nf: 5, size, seg: 9, warp: { xs, z: (x, y, z) => z <= 0 ? z : z - drop(x) * z / z1 } }), b = loft({ shape: out(true), z0: -z1, z1: -.8, bf: .1, bb: 1.4, size, seg: 14, backHoles: [-1, 1].map(s => ({ shape: circle(s * 33.6, 28.2, 2.6), depth: 2.4 })) });
    return assemble({
      drop, size, lofts: [f, b], grain: .016, label: { ...flat(lab(.6), z1 + .06, 55.6, 63.6, 3), geo: bend(face(lab(.6), z1 + .06), xs, drop), arch: true },
      relief: {
        front: r => { r.shape(lab(), -.3); for (const s of [-1, 1]) r.line(s * 35, -40, s * 35, 40, .5, -.45); for (const s of [-1, 1]) { r.shape(poly([[s * 60, -11.2], [s * 51.8, -11.2], [s * 49.2, -14.2], [s * 49.2, -40], [s * 60, -40]]), -.16); r.line(s * 60, -11.2, s * 51.8, -11.2, .26, -.34).line(s * 51.8, -11.2, s * 49.2, -14.2, .26, -.34).line(s * 49.2, -14.2, s * 49.2, -40, .26, -.34); } },
        back: r => { for (const s of [-1, 1]) r.line(s * 37, -40, s * 37, 40, .8, -.6); r.box(0, -3.3, 82.4, 40.4, 1.6, -.35).oval(0, 27.4, 29, .38); r.line(-37, -27.6, 37, -27.6, .5, -.35); },
      },
      back: { y: -3.3, w: 81, h: 39, r: 1, kind: 'n64' },
      screws: [-1, 1].map(s => ({ x: s * 33.6, y: 28.2, r: 2.5, z: -z1 + 2.4, s: -1 })), pins: { w: 72, d: 10.5, n: 25, in: 66, t: 1.5 },
    });
  },
  gb() {
    const size = [57, 65, 7.6], z1 = 3.8, Y = rep(5, i => 17.6 + i * 2.3), nick = (x, y, s) => [[x, y - s * .5, 0], [x - Math.sign(x) * .7, y - s * .32, 0], [x - Math.sign(x) * .7, y + s * .32, 0], [x, y + s * .5, 0]];
    const shape = poly([[-28.5, -32.5, .5], [28.5, -32.5, .5], [28.5, 5.6, .2], [28, 6.2, .2], ...Y.flatMap(y => nick(28, y, 1)), [28, 28.8, .4], [22.6, 28.8, .3], [22.6, 32.5, .8], [-28, 32.5, .8], ...[...Y].reverse().flatMap(y => nick(-28, y, -1)), [-28, 6.2, .2], [-28.5, 5.6, .2]]);
    return assemble({
      size, lofts: [loft({ shape, z0: -z1, z1, bf: .4, bb: .55, nf: 3, size, seg: 5, backHoles: [{ shape: circle(0, -16, 2.1), depth: 1 }] })], grain: .011, label: flat(rr(-.3, -5.3, 43.6, 38.3, 2), z1 + .04, 43.6, 38.3, 2),
      relief: {
        front: r => { for (const y of Y) r.line(-29, y, -25.6, y, .8, -.55).line(20.6, y, 29, y, .8, -.55); r.box(-2.5, 22.8, 45, 11.6, 5.8, -.5).text('Nintendo', -11.6, 22.6, 4, -.14, { font: 'M PLUS Rounded 1c', weight: 800, w: 14.6 }).text('GAME BOY', 7, 22.9, 5.3, -.14, { font: 'Cabin', weight: 'italic 700', w: 20.6 }).text('TM', 18.6, 21.4, 1.3, -.2); r.box(-.3, -5.3, 44.6, 39.3, 2.4, -.3).tri(-.3, -28.4, 8.6, 4.3, -.32); },
        back: r => { r.dimple(0, -.4, 1.9, -.6); for (const s of [-1, 1]) r.box(s * 16.6, 5.6, 5.6, 54.6, 0, -.14); r.line(-29, -21.8, 29, -21.8, .45, -.3).text('Nintendo', 0, 28.6, 2.7, .24, { font: 'M PLUS Rounded 1c', weight: 800, w: 11 }).text('MADE IN JAPAN', 0, 25.6, 1.7, .22, { w: 13.6 }).text('PAT. PEND.', 0, 23.2, 1.5, .22, { w: 8.6 }); },
      },
      screws: [{ x: 0, y: -16, r: 2, z: -z1 + 1, s: -1 }], pins: { w: 48, d: 3.8, n: 32, in: 44 },
    });
  },
  gbc() {
    const size = [57, 65, 7.6], z1 = 3.8, Y = [18.4, 20.4, 22.4], nick = (x, y, s) => [[x, y - s * .55, 0], [x + Math.sign(x) * .45, y - s * .3, 0], [x + Math.sign(x) * .45, y + s * .3, 0], [x, y + s * .55, 0]];
    const shape = poly([[-28, -32.5, .7], [28, -32.5, .7], ...Y.flatMap(y => nick(28, y, 1)), [28, 32.5, 3.8], [-28, 32.5, 3.8], ...[...Y].reverse().flatMap(y => nick(-28, y, -1))]);
    const hump = (() => { const s = new T.Shape(); s.moveTo(-25.4, 13.4); s.lineTo(25.4, 13.4); s.quadraticCurveTo(24.6, 22, 21, 29.6); s.quadraticCurveTo(0, 31, -21, 29.6); s.quadraticCurveTo(-24.6, 22, -25.4, 13.4); return s; })();
    return assemble({
      size, lofts: [loft({ shape, z0: -z1, z1, bf: .7, bb: .7, size, seg: 7, backHoles: [{ shape: circle(0, -10, 2.1), depth: 1 }] })], grain: .004, label: flat(rr(0, -7.8, 43.3, 38, 2), z1 + .04, 43.3, 38, 2),
      relief: {
        front: r => { r.shape(hump, -.35, 1).grad(hump, 0, 30, 0, 13.4, .75, .05).text('GAME BOY', -8.6, 24.2, 5, .86, { font: 'Cabin', weight: 'italic 700', w: 19 }).text('COLOR', 10.8, 24.2, 5, .86, { font: 'Cabin', weight: 'italic 700', w: 14.4 }).line(-17, 18.9, 17, 18.9, .3, -.12).line(-17, 17.4, 17, 17.4, .3, -.12); r.box(0, -7.8, 44.4, 38.8, 2.4, -.22).tri(0, -29.4, 6, 3, -.25); },
        back: r => { r.oval(0, 24, 20, .3).text('CGB-A00', 0, 17.6, 2, .26, { w: 9 }).text('MADE IN JAPAN', 0, 14.6, 1.7, .24, { w: 13.6 }).line(-29, -21.8, 29, -21.8, .4, -.25).dimple(0, 3, 1.8, -.5); },
      },
      screws: [{ x: 0, y: -10, r: 2, z: -z1 + 1, s: -1 }], pins: { w: 48, d: 3.8, n: 32, in: 44 },
    });
  },
  gba() {
    const size = [57.4, 35, 8], z1 = 4, arc = [];
    for (let i = 0; i <= 10; i++) { const x = 24 - i * 4.8; arc.push([x, 16.6 + .9 * (1 - (x / 24) ** 2), 0]); }
    const shape = low => poly([[-26.4, -17.5, .8], ...(low ? [] : [[-23, -17.5, .3], [-22.6, -16.4, .3], [22.6, -16.4, .3], [23, -17.5, .3]]), [26.4, -17.5, .8], [26.4, 7.6, .3], [28.7, 8.8, .5], [28.7, 16.4, 2.2], ...arc, [-28.7, 16.4, 2.2], [-28.7, 8.8, .5], [-26.4, 7.6, .3]]);
    const moon = (() => { const s = new T.Shape(); s.moveTo(-22.8, 9.9); s.lineTo(22.8, 9.9); s.quadraticCurveTo(11, 15.7, 0, 15.7); s.quadraticCurveTo(-11, 15.7, -22.8, 9.9); return s; })();
    return assemble({
      size, lofts: [loft({ shape: shape(false), z0: -.5, z1, bf: .7, bb: .15, size, seg: 7, holes: [{ shape: moon, depth: 1.5, ramp: [9.9, 15.7] }] }), loft({ shape: shape(true), z0: -z1, z1: -.4, bf: .15, bb: .7, size, seg: 7, backHoles: [{ shape: circle(0, 13, 1.9), depth: .9 }] })], grain: .046, label: flat(rr(0, -2.2, 43.2, 22.2, 1.8), z1 + .04, 43.2, 22.2, 1.8),
      relief: {
        front: r => r.text('GAME BOY ADVANCE', 0, 12.1, 2.6, .26, { font: 'Cabin', weight: 'italic 700', w: 26 }).shade(moon, 2.8, .62).box(0, -2.2, 44.6, 23.6, 2.3, -.34).tri(0, -14.95, 10.4, 1.7, -.3),
        back: r => r.oval(0, 6.6, 15, .28).text('AGB-002', 0, 2.2, 1.7, .24, { w: 7.4 }).text('MADE IN JAPAN', 0, -.2, 1.6, .24, { w: 12.4 }).line(-28, -8.6, 28, -8.6, .4, -.3).dimple(0, -4.4, 1.6, -.5),
      },
      screws: [{ x: 0, y: 13, r: 1.8, z: -z1 + .9, s: -1, kind: 'tri', metal: 'steel' }], pins: { w: 47, d: 4, n: 32, in: 44 },
    });
  },
  nds: () => card(false), '3ds': () => card(true),
  md() {
    const size = [104, 71, 18], z1 = 9, sec = cut => { const p = [[-52, -9, 5.4], [52, -9, 5.4], [52, 9, 7.6], ...(cut ? [[37.9, 9, .1], [37.5, 8.6, .1], [-37.5, 8.6, .1], [-37.9, 9, .1]] : []), [-52, 9, 7.6]]; return poly(p.map(([x, z, r]) => [x, -z, r])); };
    const plate = flip(face(rr(0, 2, 82, 48, 1.4), z1 + .02)), uv = (g, back) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const t = (p.getX(i) + size[0] / 2) / size[0]; u.setXY(i, back ? 1 - t : t, (p.getY(i) + size[1] / 2) / size[1]); } return g; };
    return assemble({
      size, lofts: [], grain: .007, solids: [prism(sec(true), -27.4, 35.5, 2.2, 5), prism(sec(false), -35.5, -25.9, .5, 2)], patches: [{ side: 'back', geo: uv(plate, true) }],
      label: { ...ribbon(74.4, 0, -25.4, 35.58, 8.65, 2.2, 5.8), r: 2 },
      relief: { back: r => { r.box(0, 2, 82, 48, 1.4, 0).box(0, 2, 78, 44, 1.6, -.5).text('SEGA', 0, 13.4, 12.6, -.05, { font: 'M PLUS Rounded 1c', weight: 800, w: 34, stroke: .5 }).text('SEGA', 0, 13.4, 12.6, -.3, { font: 'M PLUS Rounded 1c', weight: 500, w: 33 }); ['MEGA DRIVE CARTRIDGE', 'FOR USE WITH THE SEGA MEGA DRIVE SYSTEM ONLY.', 'KEEP AWAY FROM HEAT, WATER AND DUST.', 'MADE IN JAPAN'].forEach((t, i) => r.text(t, 0, 2 - i * 4.6, i ? 2.3 : 3.2, -.2, { w: [44, 66, 52, 20][i] })); } },
      extra: { dark: [new T.BoxGeometry(2.4, 4.6, 5).translate(-51, -21, 0)] },
      screws: [-1, 1].map(s => ({ x: s * 45, y: -8, r: 2.4, z: -z1 - .02, s: -1 })), pins: { w: 84, d: 9, n: 32, in: 78 },
    });
  },
};
function card(tab) {
  const size = [tab ? 37 : 33, 35, 3.8], z1 = 1.9, x = 16.5, y0 = -12.1, n = 17, w = 25.8, [l, R, b, t, e] = tab ? [-13.45, 13.35, -14.45, 14.35, .4] : [-13.65, 13.15, -14.2, 15.4, .55];
  const tag = k => poly([[l - k + 2.15, b - k, .3], [R + k, b - k, .8], [R + k, t + k, .8], [l - k, t + k, .8], [l - k, b - k + 1.95, .3]]), top = tab ? [[x, 10.9, .8], [18.5, 10.9, .7], [18.5, 17.5, .7]] : [[x, 17.5, .8]];
  const front = loft({ shape: poly([[-x, -17.5, 2.9], [x, -17.5, .5], ...top, [-x, 17.5, .8]]), z0: -.1, z1, bf: .35, bb: .05, nf: 3, size, seg: 5 });
  const back = loft({ shape: poly([[-15.1, -17.5, .5], [x, -17.5, .5], ...top, [-x, 17.5, .8], [-x, -.9, .3], [-15, -.9, .3], [-15, -4.3, .3], [-x, -4.3, .3], [-x, -10.3, .4], [-15.1, -11.7, .4]]), z0: -z1, z1: 0, bf: .05, bb: .45, size, seg: 5, backHoles: [hole(0, y0, 27, 9.1, .3, .9)] });
  const step = (r, s, y) => { const X = 16.1; r.line(s * x, y, s * X, y, .3, -.3); if (s > 0) r.line(X, y, X, -17.5, .3, -.3); else { const p = [[-X, y], [-X, -14.9], [-15.75, -16], [-15, -16.8], [-13.9, -17.15]]; for (let i = 1; i < p.length; i++) r.line(...p[i - 1], ...p[i], .3, -.3); } };
  return Object.assign(assemble({
    size, lofts: [front, back], grain: .008, inner: true, solids: rep(n + 1, i => slab(rr(-w / 2 + i * w / n, y0, .5, 9.2, .05), -z1 + .05, -z1 + 1, .04, 1)), label: flat(tag(0), z1 + .03, R - l, t - b, .9),
    relief: { front: r => { r.shape(tag(e), -.22); step(r, -1, tab ? -12.4 : -13.2); step(r, 1, tab ? -12.4 : -14.9); if (!tab) r.tri(0, -15.75, 4, 1.4, -.25); }, back: r => { r.ring(0, 5.2, 25.7, 20.4, 1, .25, tab ? .05 : .1).oval(0, tab ? 9.4 : 8.3, 14.8, .24).text(tab ? 'CTR-005' : 'NTR-005', -5.6, tab ? 5.1 : 4.1, 2.3, .22, { w: 8.6 }).text('PAT. PEND.', 5.5, tab ? 5.1 : 4.1, 2.3, .22, { w: 10.7 }); } },
    back: { y: tab ? .7 : 0, w: 17.4, h: 2.6, r: .2, kind: 'codigo' }, extra: { gold: rep(n, i => new T.BoxGeometry(w / n - .52, 6.4, .1).translate(-w / 2 + (i + .5) * w / n, -12.6, -z1 + .86)) },
  }), { span: [-x, tab ? 35 : 33] });
}

const ringShape = (a, b) => { const s = new T.Shape(); s.absarc(0, 0, a, 0, PI * 2); const p = new T.Path(); p.absarc(0, 0, b, 0, PI * 2, true); s.holes.push(p); return s; };
const disc = (r, th, h, inn, dark) => ({ disc: true, th, darkDisc: dark, size: [r * 2, r * 2, th], z1: th / 2, D: th, meta: { w: r * 2, h: r * 2, wrap: 0, r: 0 }, parts: { clear: slab(ringShape(r, h), -th / 2, th / 2, th * .3, 2, 72) }, label: face(ringShape(r - .9, inn), th / 2 + .04, 72), whole: face(ringShape(r - .9, h + .9), th / 2 + .04, 72), under: flip(face(ringShape(r - 1, inn * 1.18), th / 2 + .04, 72)) });
MOULDS.psx = () => disc(60, 1.8, 7.5, 11.2, true);
MOULDS.gc = () => disc(40, 1.6, 7.5, 12.4, false);
MOULDS.ps2 = () => disc(60, 1.8, 7.5, 11.6, false); MOULDS.ps3 = MOULDS.ps4 = MOULDS.wiiu = MOULDS.ps2; MOULDS.wii = () => disc(60, 1.8, 7.5, 11.6, false);
const ringed = (key, a, b) => () => { const d = disc(60, 1.8, 7.5, 12, false); d.parts[key] = flip(face(ringShape(a, b), d.th / 2 + .1, 72)); return d; };
MOULDS.dc = ringed('steel', 31.1, 30.1); MOULDS.saturn = ringed('steel', 58.6, 56.6);
MOULDS.psp = () => {
  const size = [65, 64.4, 4.2], z1 = 2.1, out = () => { const s = new T.Shape(), a = -.82; s.moveTo(-30.6, -27.4); s.quadraticCurveTo(-31.4, -28.2, -30, -28.7); s.quadraticCurveTo(0, -35.4, 30, -28.7); s.quadraticCurveTo(31.4, -28.2, 31.6, -27); s.lineTo(32.5, -4); s.absarc(0, 0, 32.5, 0, PI, false); s.lineTo(-31.6, -27); s.closePath(); return s; };
  const body = loft({ shape: out(), z0: -z1, z1, bf: .7, bb: .6, size, seg: 40, holes: [{ shape: circle(0, 1.2, 28.4), depth: 1.1 }], backHoles: [{ shape: circle(0, 1.2, 28), depth: 1.1 }] });
  return { size, D: 4.2, z1, umd: true, meta: { w: 56.4, h: 56.4, wrap: 0, r: 0 }, grain: .005, relief: { front: null, back: r => { for (const s of [-1, 1]) r.dimple(s * 21, -26.2, 2.2, -.7); } }, parts: { shell: body.side, face: body.front, rear: body.back, steel: flip(face(ringShape(5.4, 1.8), .9, 32).translate(0, 1.2, 0)) }, label: face(ringShape(28.2, 13.9), z1 - 1.04, 72).translate(0, 1.2, 0), cap: face(circle(0, 1.2, 14.3), z1 - .1, 48), capSide: new T.CylinderGeometry(14.3, 14.3, .9, 48, 1, true).rotateX(PI / 2).translate(0, 1.2, z1 - .56), window: face(circle(0, 1.2, 28.4), z1 - .16, 60), marks: face(rr(0, -25.6, 60, 7, .1), z1 + .03), under: flip(face(ringShape(27.8, 8.2), z1 - 1, 72)).translate(0, 1.2, 0), shutter: flip(face(rr(-15.6, 1.6, 26, 16.8, .5), z1 - .3)) };
};
const nx = two => () => {
  const size = [21, 31, 3.3], z1 = 1.65, n = 5, w = 15.6, edge = poly([[-10.5, -15.5, 2.3], [10.5, -15.5, 2.3], [10.5, 15.5, 2.3], [-10.5, 15.5, 2.3]]), tag = k => rr(0, .75, 17.7 + k * 2, 24 + k * 2, 1 + k);
  const body = loft({ shape: edge, z0: -z1, z1, bf: .45, bb: .4, nf: 3, size, seg: 6, backHoles: rep(n, i => hole(-w / 2 + (i + .5) * w / n, -6.2, w / n - .7, 15.6, .3, .55)) });
  return assemble({ size, lofts: [body], grain: .006, inner: false, label: flat(tag(0), z1 + .02, 17.7, 24, 1),
    relief: { front: r => { r.shape(tag(.3), -.14).box(0, 13.75, 8.4, .75, .2, -.3).tri(0, -13.55, 3.3, 1.2, -.12); }, back: r => { r.text('Nintendo', 0, 11.6, 1.7, .07, { font: 'M PLUS Rounded 1c', weight: 800, w: 8 }).text(two ? 'BEE-008' : 'HAC-008', 0, 9, 1.2, .07, { w: 5.4 }); } },
    back: { y: 5.4, w: 13, h: 2, r: .1, kind: 'codigo' }, extra: { gold: rep(n, i => new T.BoxGeometry(w / n - .9, 14, .1).translate(-w / 2 + (i + .5) * w / n, -6.4, -z1 + .5)) } });
};
MOULDS.switch = nx(false); MOULDS.switch2 = nx(true);
MOULDS.psvita = () => {
  const arco = (x0, x1, y, s, r) => rep(13, i => { const t = i / 12; return [x1 + (x0 - x1) * t, y - s * (2 * t - 1) ** 2, i % 12 ? 0 : r]; }), panel = (x0, x1, y0, y1, s, r) => poly([[x0, y0, r], [x1, y0, r], ...arco(x0, x1, y1, s, r)]);
  const size = [22, 30.8, 2.1], z1 = 1.05, n = 9, w = 15.2, shape = poly([[-8.5, -15.4, .3], [11, -15.4, .5], [11, 7.5, .1], [10.75, 7.3, .1], [10.75, 11.3, .1], [11, 11.1, .1], ...arco(-11, 11, 15.4, 2.1, .5), [-11, 11.1, .1], [-10.75, 11.3, .1], [-10.75, 7.3, .1], [-11, 7.5, .1], [-11, -11.6, .3]]), peg = panel(-8.75, 8.62, -10.8, 12.65, 1.45, .4);
  const body = loft({ shape, z0: -z1, z1, bf: .3, bb: .3, nf: 3, size, seg: 5, backHoles: rep(n, i => hole(-w / 2 + (i + .5) * w / n, -9.4, w / n - .5, 8, .25, .4)) });
  return assemble({ size, lofts: [body], grain: .006, inner: false, label: flat(peg, z1 + .02, 17.37, 23.45, .4),
    relief: { front: r => r.shape(panel(-9.37, 9.2, -11.4, 13.4, 1.6, .7), -.16).tri(-.08, -12.95, 5.6, 1.7, -.18), back: r => r.text('PS VITA', 0, 8.6, 2.2, .06, { font: 'Cabin', weight: 700, w: 10 }).text('MADE IN JAPAN', 0, 5.6, 1.1, .06, { w: 7 }) },
    extra: { gold: rep(n, i => new T.BoxGeometry(w / n - .7, 7.4, .1).translate(-w / 2 + (i + .5) * w / n, -9.4, -z1 + .38)) } });
};
MOULDS.famicom = () => {
  const size = [108, 70, 17.5], z1 = 8.75, shape = poly([[-46, -35, .6], [46, -35, .6], [46, -26.4, .5], [54, -26.4, .8], [54, 33, 1.6], [52, 35, 1.6], [-52, 35, 1.6], [-54, 33, 1.6], [-54, -26.4, .8], [-46, -26.4, .5]]);
  const body = loft({ shape, z0: -z1, z1, bf: 1.8, bb: 1.2, size, seg: 10, backHoles: [hole(0, -1, 78, 40, 1, .7)] });
  return assemble({ size, lofts: [body], grain: .012, solids: rep(24, i => slab(rr(0, 0, .8, 10, .3), 0, 1.1, .3, 1).rotateY(PI / 2).translate(53.6, 22 - i * 1.7 + 6, 0)).slice(0, 0), label: flat(rr(0, 5.4, 92, 46.4, 1.6), z1 + .04, 92, 46.4, 1.6),
    relief: { front: r => r.box(0, 5.4, 93, 47.4, 2, -.35).line(-54, -20.6, 54, -20.6, .5, -.3), back: r => r.text('Nintendo', 0, 8, 6.4, .3, { font: 'M PLUS Rounded 1c', weight: 800, w: 34 }).text('FAMILY COMPUTER', 0, -2, 3.4, .25, { w: 38 }).text('MADE IN JAPAN', 0, -9, 2.4, .22, { w: 22 }).line(-54, -20.6, 54, -20.6, .5, -.3) },
    pins: { w: 86, d: 9, n: 30, in: 76 } });
};
MOULDS.otro = () => {
  const size = [78, 92, 13], z1 = 6.5, shape = poly([[-34, -46, 2], [34, -46, 2], [34, -33, 1], [39, -28, 1], [39, 46, 11], [-39, 46, 11], [-39, -28, 1], [-34, -33, 1]]);
  const body = loft({ shape, z0: -z1, z1, bf: 1.6, bb: 1.6, size, seg: 14, backHoles: [hole(0, -39, 56, 8, 1, 2.4)] });
  return assemble({ size, lofts: [body], grain: .02, solids: rep(4, i => ridge(-15, 15, 38 + i * 1.9 - 1, 1.1, z1 - .3, z1 + .5, .35)), label: flat(rr(0, 2.4, 64, 62, 3), z1 + .05, 64, 62, 3),
    relief: { front: r => r.box(0, 2.4, 65.4, 63.4, 3.6, -.5).text('KLAK', 0, -36.6, 6, -.35, { font: 'Chakra Petch', w: 19 }).tri(0, -42.4, 5, 2.6, -.4), back: r => r.ring(0, 6, 58, 54, 5, .6, -.35).text('KLAK', 0, 12, 10, .3, { font: 'Chakra Petch', w: 32 }).text('CARTUCHO UNIVERSAL', 0, 1, 3.4, .25, { w: 38 }) }, pins: { w: 54, n: 22, d: 5 } });
};
MOULDS['otro-disco'] = () => disc(60, 1.8, 7.5, 12.4, false);
const CACHE = {}; export const mould = k => CACHE[k] || (CACHE[k] = MOULDS[k]());
const DISCO = [120, 120, 1.8]; export const TAM = { nes: [120, 133, 17], famicom: [108, 70, 17.5], snes: [128, 88, 20], 'snes-us': [136, 88, 20], n64: [116, 77, 19], gc: [80, 80, 1.6], wii: DISCO, wiiu: DISCO, switch: [21, 31, 3.3], switch2: [21, 31, 3.3], gb: [57, 65, 7.6], gbc: [57, 65, 7.6], gba: [57.4, 35, 8], nds: [33, 35, 3.8], '3ds': [37, 35, 3.8], md: [104, 71, 18], saturn: DISCO, dc: DISCO, psx: DISCO, ps2: DISCO, ps3: DISCO, ps4: DISCO, psp: [65, 64.4, 4.2], psvita: [22, 30.8, 2.1], otro: [78, 92, 13], 'otro-disco': DISCO };
export const tam = k => TAM[k] || mould(k).size;
