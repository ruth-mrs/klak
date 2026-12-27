export function hondo(mueve) {
  let on = false, centro = null, x = 0, y = 0, dx = 0, dy = 0, antes = 0; const tope = v => Math.max(-1, Math.min(1, v));
  const lee = e => {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; const giro = (screen.orientation?.angle || 0) / 90 & 3, [h, v] = [[a.x, a.y], [-a.y, a.x], [-a.x, -a.y], [a.y, -a.x]][giro], lado = Math.asin(tope(h / 9.81)), alto = Math.atan2(v, a.z), t = e.timeStamp, dt = Math.min(.1, (t - antes) / 1000 || .016); antes = t;
    if (!centro) centro = [lado, alto]; const c = 1 - Math.exp(-dt / 2.2), dif = Math.atan2(Math.sin(alto - centro[1]), Math.cos(alto - centro[1])); centro[0] += (lado - centro[0]) * c; centro[1] += dif * c;
    const s = 1 - Math.exp(-dt * 7); x += (tope((lado - centro[0]) * 2.6) - x) * s; y += (tope(dif * 2.6) - y) * s; if (Math.abs(x - dx) + Math.abs(y - dy) < .006) return; dx = x; dy = y; mueve(x, y);
  };
  return quiere => { if (quiere === on) return; on = quiere; centro = null; if (on) addEventListener('devicemotion', lee); else { removeEventListener('devicemotion', lee); x = y = dx = dy = 0; mueve(0, 0); } };
}
