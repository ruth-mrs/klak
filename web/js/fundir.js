import { T } from './carts.js';

export function suelda(g) {
  if (g.index) return g; const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv?.array, V = p.length / 3; let bits = 4; while (1 << bits < V * 1.6) bits++;
  const S = 1 << bits, mask = S - 1, H = new Int32Array(S).fill(-1), Q = new Int32Array(V * 8), I = new Uint32Array(V), R = new Int32Array(V); let k = 0;
  for (let v = 0; v < V; v++) {
    const a = v * 3, o = k * 8, q0 = Math.round(p[a] * 500), q1 = Math.round(p[a + 1] * 500), q2 = Math.round(p[a + 2] * 500), q3 = Math.round(n[a] * 250), q4 = Math.round(n[a + 1] * 250), q5 = Math.round(n[a + 2] * 250), q6 = u ? Math.round(u[v * 2] * 4096) : 0, q7 = u ? Math.round(u[v * 2 + 1] * 4096) : 0;
    let h = Math.imul(q0, 73856093) ^ Math.imul(q1, 19349663) ^ Math.imul(q2, 83492791) ^ Math.imul(q3, 39916801) ^ Math.imul(q4, 479001599) ^ Math.imul(q5, 6700417) ^ Math.imul(q6, 2654435) ^ Math.imul(q7, 1597334677); h = (h ^ h >>> 15) & mask;
    for (;;) { const j = H[h]; if (j < 0) { H[h] = k; R[k] = v; Q[o] = q0; Q[o + 1] = q1; Q[o + 2] = q2; Q[o + 3] = q3; Q[o + 4] = q4; Q[o + 5] = q5; Q[o + 6] = q6; Q[o + 7] = q7; I[v] = k++; break; } const r = j * 8; if (Q[r] === q0 && Q[r + 1] === q1 && Q[r + 2] === q2 && Q[r + 3] === q3 && Q[r + 4] === q4 && Q[r + 5] === q5 && Q[r + 6] === q6 && Q[r + 7] === q7) { I[v] = j; break; } h = h + 1 & mask; }
  }
  const s = new T.BufferGeometry(); for (const [nombre, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = g.attributes[nombre]?.array; if (!A) continue; const B = new Float32Array(k * t); for (let i = 0; i < k; i++) for (let j = 0; j < t; j++) B[i * t + j] = A[R[i] * t + j]; s.setAttribute(nombre, new T.BufferAttribute(B, t)); }
  s.setIndex(new T.BufferAttribute(k < 65536 ? new Uint16Array(I) : I, 1)); return s;
}
function pega(L) {
  let v = 0, n = 0; for (const [g] of L) { v += g.attributes.position.count; n += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(v * 3), N = new Float32Array(v * 3), U = new Float32Array(v * 2), I = v < 65536 ? new Uint16Array(n) : new Uint32Array(n), nm = new T.Matrix3(); let a = 0, b = 0;
  for (const [g, m] of L) {
    const p = g.attributes.position.array, q = g.attributes.normal.array, u = g.attributes.uv?.array, c = g.attributes.position.count, e = m.elements, f = nm.getNormalMatrix(m).elements;
    for (let i = 0; i < c; i++) { const o = i * 3, d = (a + i) * 3, x = p[o], y = p[o + 1], z = p[o + 2], X = q[o], Y = q[o + 1], Z = q[o + 2]; P[d] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[d + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[d + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const nx = f[0] * X + f[3] * Y + f[6] * Z, ny = f[1] * X + f[4] * Y + f[7] * Z, nz = f[2] * X + f[5] * Y + f[8] * Z, l = Math.hypot(nx, ny, nz) || 1; N[d] = nx / l; N[d + 1] = ny / l; N[d + 2] = nz / l; }
    if (u) U.set(u, a * 2); const J = g.index?.array, w = J ? J.length : c, al = m.determinant() < 0 ? 1 : 0; for (let i = 0; i < w; i += 3) { const x = J ? J[i] : i, y = J ? J[i + 1] : i + 1, z = J ? J[i + 2] : i + 2; I[b++] = a + x; I[b++] = a + (al ? z : y); I[b++] = a + (al ? y : z); } a += c;
  }
  const s = new T.BufferGeometry(); s.setAttribute('position', new T.BufferAttribute(P, 3)); s.setAttribute('normal', new T.BufferAttribute(N, 3)); s.setAttribute('uv', new T.BufferAttribute(U, 2)); s.setIndex(new T.BufferAttribute(I, 1)); return s;
}
function moviles(k, c) {
  const L = [], M = new Set(); k.root.traverse(o => { if (o !== k.root) L.push(o); }); const antes = L.map(o => { o.updateMatrix(); return [o.matrix.clone(), o.visible, o.material, o.position.clone(), o.rotation.clone(), o.scale.clone()]; });
  const mira = () => L.forEach((o, i) => { if (M.has(o)) return; o.updateMatrix(); if (!o.matrix.equals(antes[i][0]) || o.visible !== antes[i][1] || o.material !== antes[i][2]) M.add(o); });
  for (const u of [0, .35, .7, 1]) { c.open?.(u, u); mira(); c.open?.(u, 0); mira(); c.open?.(0, u); mira(); c.unfold?.(u); mira(); c.entra?.(u); mira(); k.lit?.(u); mira(); } if (c.spin) M.add(c.spin);
  L.forEach((o, i) => { if (M.has(o)) { const [, v, , p, r, s] = antes[i]; o.position.copy(p); o.rotation.copy(r); o.scale.copy(s); o.visible = v; } o.updateMatrix(); }); k.lit?.(0); return M;
}
export function funde(k, c) {
  k.jobs.push(function yo() {
    if (k.jobs.length) return void k.jobs.push(yo); const M = moviles(k, c), G = new Map(), hechas = new Map(), sol = g => { let s = hechas.get(g); if (!s) hechas.set(g, s = suelda(g)); return s; };
    k.root.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !o.geometry.attributes.normal || !o.geometry.attributes.position.count) return; const g = o.geometry; if (!M.has(o) && !o.material.transparent && !o.children.length && !g.attributes.color) { let R = o, vis = true; const cad = []; while (R !== k.root && !M.has(R)) { cad.unshift(R); vis &&= R.visible; R = R.parent; }
      if (vis) { const id = [R.id, o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); let b = G.get(id); if (!b) G.set(id, b = { R, L: [] }); b.L.push([o, cad.reduce((m, q) => m.multiply(q.matrix), new T.Matrix4())]); return; } } if (!g.index) k.jobs.push(() => { o.geometry = sol(g); }); });
    for (const { R, L } of G.values()) {
      for (const g of new Set(L.map(x => x[0].geometry))) if (!g.index) k.jobs.push(() => { sol(g); });
      k.jobs.push(() => { const [o] = L[0]; if (L.length === 1) { o.geometry = sol(o.geometry); return; } const m = new T.Mesh(pega(L.map(([q, x]) => [sol(q.geometry), x])), o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; for (const [q] of L) q.removeFromParent(); R.add(m); });
    }
    k.jobs.push(() => k.geo.clear());
  });
}
