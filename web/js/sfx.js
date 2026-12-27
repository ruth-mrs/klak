let ctx, conf = { on: true, vol: .5, pack: 'burbuja' }, own = {}, song = null, songUrl = '';
const franja = (h, a, b) => a < b ? h >= a && h < b : h >= a || h < b;
export const deNoche = (c = conf, d = new Date()) => c.noche === 'si' || c.noche === 'hora' && franja(d.getHours() + d.getMinutes() / 60, c.desde ?? 22, c.hasta ?? 8);
let S = 0, bus, antes;
const sale = () => { if (!S) return ctx.destination; if (!bus) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .5; bus = ctx.createGain(); bus.filtro = f; bus.connect(f).connect(ctx.destination); } bus.gain.value = 10 ** (-(3 + 14 * S) / 20); bus.filtro.frequency.value = 7000 * Math.pow(1 / 7, S); return bus; };
export const revisa = () => { const v = deNoche(); if (v === antes) return false; setSound(conf); return true; };
export const setSound = c => { conf = c; antes = deNoche(); if (song) { song.volume = (c.mvol ?? .35) * (antes ? 1 - .75 * (c.suave ?? .7) : 1); c.on && c.music !== false && !quiet ? song.play().catch(() => 0) : song.pause(); } };
let quiet = false; export const hush = q => { quiet = q; setSound(conf); };
export async function setSamples(urls, music) { own = {}; if (music !== songUrl) { song?.pause(); song = null; songUrl = music || ''; if (music) { song = new Audio(music); song.loop = true; setSound(conf); } } for (const k in urls) try { ctx ||= new AudioContext(); { const b = own[k] = await ctx.decodeAudioData(await (await fetch(urls[k])).arrayBuffer()); let m = 0; for (const v of b.getChannelData(0)) m = Math.max(m, Math.abs(v)); b.pico = m; } } catch {} }
addEventListener('pointerdown', () => { if (song?.paused) setSound(conf); }, { capture: true, passive: true });
const tone = (f, t0, d, type, g, to) => { if (S && f > 900) { f /= 2; if (to) to /= 2; } const e = Math.min(d * .4, .005 + .022 * S), o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d); a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g * conf.vol, t0 + e); a.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(a).connect(sale()); o.start(t0); o.stop(t0 + d + .02); };
const noise = (t0, d, g, f, q = 1) => { if (S) { f = Math.min(f, 1000); d = Math.max(d, .045); } const n = ctx.sampleRate * d | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), k = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; if (S) { a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(g * conf.vol, t0 + Math.min(d * .3, .018 * S)); } else a.gain.value = g * conf.vol; s.connect(k).connect(a).connect(sale()); s.start(t0); };
const P = {
  burbuja: { mover: t => tone(720, t, .07, 'sine', .16, 940), ok: t => { tone(620, t, .1, 'sine', .2, 1240); tone(1240, t + .06, .14, 'sine', .12); }, atras: t => tone(640, t, .12, 'sine', .18, 340), cambio: t => { tone(500, t, .08, 'triangle', .16, 760); noise(t + .03, .08, .12, 2600); } },
  pixel: { mover: t => tone(660, t, .04, 'square', .06), ok: t => { tone(523, t, .06, 'square', .07); tone(1046, t + .06, .1, 'square', .07); }, atras: t => { tone(440, t, .05, 'square', .07); tone(262, t + .05, .09, 'square', .07); }, cambio: t => { tone(330, t, .05, 'square', .07); tone(494, t + .05, .07, 'square', .07); } },
  madera: { mover: t => noise(t, .035, .7, 1500, 4), ok: t => { noise(t, .05, .9, 900, 5); noise(t + .07, .05, .8, 1500, 5); }, atras: t => noise(t, .07, .9, 520, 5), cambio: t => { noise(t, .05, .7, 1100, 4); noise(t + .05, .05, .7, 1900, 4); } },
  canal: { mover: t => tone(1180, t, .09, 'sine', .1), ok: t => { tone(784, t, .16, 'triangle', .16); tone(1175, t + .07, .24, 'sine', .14); }, atras: t => { tone(880, t, .1, 'triangle', .14); tone(587, t + .06, .18, 'sine', .14); }, cambio: t => { tone(988, t, .08, 'sine', .12); tone(1319, t + .05, .12, 'sine', .1); } },
  cristal: { mover: t => { tone(2093, t, .16, 'sine', .06); tone(3140, t, .1, 'sine', .025); }, ok: t => { tone(1046, t, .5, 'sine', .11); tone(1568, t + .05, .5, 'sine', .08); tone(2349, t + .1, .6, 'sine', .05); }, atras: t => { tone(1175, t, .3, 'sine', .1, 780); }, cambio: t => { tone(1397, t, .3, 'sine', .09); noise(t, .18, .06, 5200, 1); } },
  consola: { mover: t => noise(t, .016, .8, 3200, 3), ok: t => { noise(t, .02, .8, 2600, 3); tone(1480, t + .015, .06, 'triangle', .12); }, atras: t => { noise(t, .02, .8, 1500, 3); tone(620, t + .015, .06, 'triangle', .12); }, cambio: t => { noise(t, .018, .7, 2200, 3); noise(t + .045, .018, .7, 3000, 3); } },
};
const JUEGO = {
  encajar: [t => { noise(t, .05, 1.1, 2400, 2); noise(t + .055, .11, 1.4, 420, 1.4); tone(120, t + .055, .13, 'triangle', .5, 58); }, t => { noise(t, .07, .3, 420, 1.2); tone(104, t + .04, .2, 'sine', .28, 62); }],
  encender: [t => { tone(880, t, .22, 'sine', .12); tone(1318, t + .08, .34, 'sine', .12); }, t => { tone(440, t, .34, 'sine', .11); tone(659, t + .1, .5, 'sine', .09); }],
  abrir: [t => { noise(t, .04, .5, 2100, 2); noise(t + .05, .16, .22, 900, .8); }, t => noise(t, .2, .2, 560, .8)],
  tapa: [t => { noise(t, .05, 1.1, 760, 1.2); tone(150, t, .11, 'triangle', .4, 64); }, t => { noise(t, .07, .24, 380, 1); tone(112, t, .16, 'sine', .21, 64); }],
  disco: [t => { tone(70, t, .95, 'sawtooth', .035, 360); noise(t + .1, .9, .16, 3400, .8); }, t => { tone(70, t, .9, 'sine', .06, 190); noise(t + .1, .8, .06, 800, .7); }],
  caer: [t => noise(t, .28, .3, 700, .7), t => noise(t, .28, .16, 420, .7)],
};
export function play(n, noche) {
  if (!conf.on) return; try {
    ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); const t = ctx.currentTime + .004; S = noche || deNoche() ? conf.suave ?? .7 : 0;
    if (JUEGO[n]) JUEGO[n][S ? 1 : 0](t); else if (own[n]) { const s = ctx.createBufferSource(), a = ctx.createGain(), g = Math.min(1, conf.vol * 1.4); a.gain.value = S ? Math.min(g, .3 * g / Math.max(.05, own[n].pico || 1)) : g; s.buffer = own[n]; s.connect(a).connect(sale()); s.start(t); } else (P[conf.pack] || P.burbuja)[n]?.(t);
  } catch {}
}
