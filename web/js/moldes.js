import * as T from '../vendor/three/three.module.js';
import { vtech } from './marcas.js';
import { MOULDS, TAM, assemble, flat, hole, ridge, ribbon, disc, loft, slab, face, rr, poly } from './moulds.js';

const PI = Math.PI, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)), RD = 'M PLUS Rounded 1c';
const luz = ([r, g, b]) => (r + g + b) / 3, media = (n, f) => rep(n, f).reduce((a, b) => a + b, 0) / n;
const caja = (x, y, w, h, d, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);

MOULDS.sms = () => {
  const size = [108, 69.6, 17], z1 = 8.5, X = 54, Y = 34.8, muesca = s => [[s * X, 17.1, .2], [s * (X - 1.7), 17.1, .2], [s * (X - 1.7), 15.7, .2], [s * X, 15.7, .2], [s * X, 14.6, .2], [s * (X - 1.7), 14.6, .2], [s * (X - 1.7), 13, .2], [s * X, 13, .2]];
  const body = loft({ shape: poly([[-X, -Y, 1.4], [X, -Y, 1.4], ...muesca(1).reverse(), [X, Y, 2.4], [-X, Y, 2.4], ...muesca(-1)]), z0: -z1, z1, bf: 1.6, bb: 1.4, size, seg: 8, backHoles: [hole(0, 2, 84, 40, 1.4, .5)] });
  return assemble({ size, lofts: [body], grain: .012, label: { ...ribbon(103, 0, Y - 16.7, Y + .06, z1 + .05, 1.6, 9), r: 1 },
    relief: { front: r => { r.box(0, Y - 8, 104.4, 18.4, 1, -.3); for (const y of [16.4, 14.8, 13.1]) r.line(-X, y, X, y, .7, -.6); r.text('SEGA', 0, -27.6, 5.4, -.12, { font: RD, weight: 800, w: 15 }); }, back: r => { r.text('SEGA', 0, 10, 10, .3, { font: RD, weight: 800, w: 28 }).text('MASTER SYSTEM', 0, 0, 3.4, .25, { w: 36 }).text('FOR USE ONLY WITH THE SEGA MASTER SYSTEM', 0, -6, 1.8, .22, { w: 48 }).text('MADE IN JAPAN', 0, -10.6, 1.8, .22, { w: 18 }); } },
    screws: [{ x: 0, y: -25, r: 2.2, z: -z1 - .02, s: -1, kind: 'tri', metal: 'steel' }], pins: { w: 86, d: 8, n: 25, in: 76 } });
};
const tiraSms = p => media(12, i => luz(p(.1 + i * .07, .6))) > 70 ? null : [.02, .02, .978, .242];

MOULDS.gg = () => {
  const size = [67, 68.2, 8.4], z1 = 4.2, Y = 34.1, arco = rep(9, i => { const x = 29 - i * 7.25; return [x, Y - .9 * (x / 29) ** 2, i && i < 8 ? 0 : 1.6]; });
  const body = loft({ shape: poly([[-32.7, -33.6, 1.4], [0, -Y, 0], [32.7, -33.6, 1.4], [32.7, 5, .3], [33.5, 6.4, .5], [33.1, 31.8, 3], ...arco, [-33.1, 31.8, 3], [-33.5, 6.4, .5], [-32.7, 5, .3]]), z0: -z1, z1, bf: 1.1, bb: 1, size, seg: 8 });
  const alto = rr(0, 1.2, 60.4, 53.2, [11.5, 11.5, 2, 2]), peg = rr(0, 1.35, 55, 39.7, [8.6, 8.6, 1.2, 1.2]);
  return assemble({ size, lofts: [body], grain: .03, solids: [28.1, 26.5].map(y => ridge(-17, 17, y - 2.4, .8, z1 - .6, z1 + .1, .3)), label: flat(peg, z1 + .03, 55, 39.7, 2),
    relief: { front: r => { r.grad(alto, 0, 27, 0, -10, -.6, 0).shape(rr(0, 1.35, 55.8, 40.5, [9, 9, 1.6, 1.6]), -.5).box(0, -26.8, 26.4, 7.4, 3.7, -.2).text('SEGA', 0, -26.8, 5.6, .06, { font: RD, weight: 800, w: 16.6, stroke: .3 }).text('SEGA', 0, -26.8, 5.6, -.2, { font: RD, weight: 500, w: 16 }); for (let i = 0; i < 9; i++) r.dimple(-9 + i * 2.25, 32.4, .8, -.2); },
      back: r => r.ring(0, 5, 52, 34, 3, .4, -.2).text('SEGA', 0, 12, 8, .22, { font: RD, weight: 800, w: 24 }).text('GAME GEAR', 0, 3.4, 3.6, .2, { w: 24 }).text('MADE IN JAPAN', 0, -3, 1.8, .2, { w: 16 }) },
    screws: [{ x: 0, y: -14, r: 1.9, z: -z1 - .02, s: -1, kind: 'tri', metal: 'steel' }], pins: { w: 56, d: 4, n: 45, in: 52 } });
};

const hucard = (e, a, b) => () => {
  const size = [54, 85.5, 2.2], z1 = 1.1, Y = 42.75, H = 85.5, y = f => Y - f * H, w = 48.4, h = (b - a) * H, cy = y((a + b) / 2), n = 38;
  const body = loft({ shape: rr(0, 0, 54, 85.5, 3.2), z0: -z1, z1, bf: .5, bb: .5, nf: 3, size, seg: 8 }), negro = poly([[-25.3, y(e), 3.4], [25.3, y(e), 3.4], [25.3, Y - 1.2, .4], [-25.3, Y - 1.2, .4]]);
  return assemble({ size, lofts: [body], grain: .006, inner: false, label: flat(rr(0, cy, w, h, .3), z1 + .02, w, h, .3),
    relief: { front: r => { r.shape(negro, -.08, .35).tri(0, -36.4, 0, 0, 0); r.shape(poly([[-7.4, -37.3, 0], [0, -35.2, 0], [7.4, -37.3, 0]]), -.2); for (let i = 0; i < 3; i++) r.box(0, -38.1 - i * 1.05, 14.8, .55, .2, -.2); }, back: r => { r.text('HuCARD', 0, 9, 5.4, .1, { font: 'Cabin', weight: 'italic 700', w: 24 }).text('NEC HOME ELECTRONICS', 0, 1.6, 2.2, .1, { w: 32 }).text('MADE IN JAPAN', 0, -3, 1.8, .1, { w: 16 }); } },
    extra: { dark: [face(negro, z1 + .02, 12), caja(0, Y - .1, 47, .3, 1.4, 0)], gold: rep(n, i => caja(-23.2 + (i + .5) * 46.4 / n, Y - 3.7, 46.4 / n - .42, 4, .05, z1 + .04)) } });
};
MOULDS.pce = hucard(.315, .342, .912); MOULDS['pce-us'] = hucard(.39, .42, .915);
const cartaPce = p => { let e = 0; for (let y = .2; y < .55; y += .006) if (luz(p(.5, y)) > 150) { e = y; break; } return e > .27 && e < .45 ? [.05, e + .028, .945, .911] : null; };

MOULDS.neogeo = () => {
  const size = [190, 146, 30], z1 = 15, X = 95, Y = 73, sh = poly([[-X, -Y, 6], [X, -Y, 6], [X, 68.6, 6], [65.7, 68.6, 4], [46.5, Y, 4], [-46.5, Y, 4], [-65.7, 68.6, 4], [-X, 68.6, 6]]);
  const body = loft({ shape: sh, z0: -z1, z1, bf: 3, bb: 3, size, seg: 12, holes: [-1, 1].map(s => ({ ...hole(s * 66, 60.4, 30, 5, 2.4, 1.6) })), backHoles: [hole(0, 6, 120, 70, 2, .8)] });
  return assemble({ size, lofts: [body], grain: .02, solids: rep(4, i => ridge(-93.6, 93.6, -47.6 - i * 5.6, 1.6, z1 - .5, z1 + .8, .5)), label: { ...ribbon(85, -.9, 9.6, Y + .06, z1 + .06, 3, 12), r: 2 },
    relief: { front: r => { r.shape(rr(-.9, 40, 88, 68.4, [0, 0, 4, 4]), -.4).line(-X, -43.6, X, -43.6, .8, -.6).line(-X, -66.8, X, -66.8, .8, -.6); }, back: r => { r.text('NEO•GEO', 0, 22, 13, .4, { font: 'Playfair Display', weight: 700, w: 66 }).text('ADVANCED ENTERTAINMENT SYSTEM', 0, 9, 4, .3, { w: 78 }).text('SNK CORPORATION OF JAPAN', 0, 1, 3, .3, { w: 52 }).text('MADE IN JAPAN', 0, -6, 2.8, .3, { w: 28 }); } },
    screws: [-1, 1].flatMap(s => [[s * 82, 52], [s * 82, -52]]).map(([x, y]) => ({ x, y, r: 2.8, z: -z1 - .02, s: -1, kind: 'tri', metal: 'steel' })), pins: { w: 168, d: 18, n: 60, in: 158 } });
};

MOULDS.ngpc = () => {
  const size = [53.6, 46.4, 6.8], z1 = 3.4, X = 26.8, Y = 23.2, sh = poly([[-25.8, -Y, 1], [25.8, -Y, 1], [26.2, 16.9, .2], [X, 16.4, .3], [X, Y, 1.4], [-X, Y, 1.4], [-X, 16.4, .3], [-26.2, 16.9, .2]]);
  const body = loft({ shape: sh, z0: -z1, z1, bf: .8, bb: .8, size, seg: 8 });
  return assemble({ size, lofts: [body], grain: .03, solids: rep(7, i => ridge(-21.8, 21.8, 21.2 - i * 1.18, .62, z1 - .3, z1 + .5, .22)), label: flat(rr(.05, 1.4, 42.4, 22.7, 1.8), z1 + .03, 42.4, 22.7, 1.8),
    relief: { front: r => { r.box(.05, 1.4, 43.4, 23.7, 2.2, -.26).box(0, 17.6, 44.6, 8.8, .4, -.3).line(-X, -13.9, X, -13.9, .4, -.35); r.box(-15.1, -18.1, 15, 4.9, .6, -.24).text('SNK', -15.1, -18.1, 3.6, .02, { font: 'Audiowide', weight: 400, w: 11.4 }); r.shape(poly([[-4.2, -15.7, .3], [4.2, -15.7, .3], [0, -20.6, .3]]), -.24); r.box(15.1, -18.1, 15, 4.9, .6, -.24).text('NEOGEO POCKET', 15.1, -18.9, 1.8, .02, { font: RD, weight: 800, w: 13 }); }, back: r => r.ring(0, 2, 40, 24, 2, .3, -.2).text('SNK', 0, 6, 7, .2, { font: 'Audiowide', weight: 400, w: 22 }).text('NEOGEO POCKET', 0, -1, 2.6, .2, { font: RD, weight: 800, w: 26 }).text('MADE IN JAPAN', 0, -5.4, 1.6, .2, { w: 14 }) },
    screws: [{ x: 0, y: -14.6, r: 1.7, z: -z1 - .02, s: -1, kind: 'tri', metal: 'steel' }], pins: { w: 44, d: 3.4, n: 30, in: 40 } });
};

MOULDS.ws = () => {
  const size = [57, 35.8, 6.2], z1 = 3.1, X = 28.5, Y = 17.9, lado = s => [[s * X, -7.4, .4], [s * (X - 1.3), -8.6, .5], [s * (X - 1.3), -12.2, .5], [s * X, -13.6, .4], [s * X, -14.4, .5], [s * (X - 2.2), -Y, .7]];
  const sh = poly([...lado(1).reverse(), [X, Y, 1.3], [-X, Y, 1.3], ...lado(-1)]), n = 48, w = 49.4, zp = z1 - 2.3;
  const body = loft({ shape: sh, z0: -z1, z1, bf: .7, bb: .7, size, seg: 6, holes: [hole(0, -11.7, 50.6, 8.8, .4, 2.3)] });
  return assemble({ size, lofts: [body], grain: .008, inner: false, label: flat(rr(.2, 2.5, 52.6, 20.2, 1.3), z1 + .03, 52.6, 20.2, 1.3),
    relief: { front: r => r.box(.2, 2.5, 53.3, 20.9, 1.6, -.16).box(0, 15.1, 50, 3, .5, -.22).box(0, 15.1, 25, 2.9, 1, .05).text('WonderSwan', 0, 15.1, 2.3, .3, { font: 'Cabin', weight: 'italic 700', w: 19 }), back: r => r.box(0, 0, 44, 16, 1, -.16).text('WonderSwan', 0, 3, 3.4, .2, { font: 'Cabin', weight: 'italic 700', w: 26 }).text('BANDAI  MADE IN JAPAN', 0, -2.4, 1.5, .18, { w: 20 }) },
    extra: { pcb: [caja(0, -11.7, 50.4, 8.6, .3, zp + .1), caja(0, 2, 50.4, 19, .9, -.9)], dark: [caja(-9, 4, 15, 13, 1, -2), caja(13, 5, 11, 9, 1, -2)], gold: rep(n, i => caja(-w / 2 + (i + .5) * w / n, -13, w / n * .72, 5.4, .1, zp + .28)) }, screws: [-1, 1].map(s => ({ x: s * 21, y: -9, r: 1.3, z: -z1 - .02, s: -1, kind: 'tri', metal: 'steel' })) });
};

MOULDS.a2600 = () => {
  const size = [81, 98.4, 20], z1 = 10, Y = 49.2, w = 69, h = 86;
  const body = loft({ shape: poly([[-39.6, -Y, 2.4], [39.6, -Y, 2.4], [40.5, Y, 3], [-40.5, Y, 3]]), z0: -z1, z1, bf: 2, bb: 2, size, seg: 10 });
  return assemble({ size, lofts: [body], grain: .05, label: flat(rr(0, 0, w, h, 1.6), z1 + .03, w, h, 1.6),
    relief: { front: r => r.box(0, 0, w + 1.6, h + 1.6, 2, -.42), back: r => { r.box(0, 0, 66, 84, 2, -.3).text('ATARI', 0, 10, 11, -.02, { font: 'Cabin', weight: 700, w: 36 }).text('GAME PROGRAM', 0, -2, 4, -.02, { w: 36 }).text('MADE IN TAIWAN', 0, -34, 2.2, -.05, { w: 22 }); } },
    screws: [{ x: 0, y: -14, r: 2.4, z: -z1 - .3, s: -1, kind: 'tri', metal: 'steel' }], pins: { w: 64, d: 10, n: 12, in: 40 } });
};
const caraA2600 = p => { const c = rep(14, i => p(.075, .22 + i * .045)), v = media(14, i => Math.max(...c[i].slice(0, 3))), s = media(14, i => Math.max(...c[i].slice(0, 3)) - Math.min(...c[i].slice(0, 3))); return v > 92 || s > 34 ? [.058, .02, .932, .985] : [.082, .066, .924, .938]; };

MOULDS.lynx = () => {
  const size = [56.4, 57.6, 3.4], z1 = 1.7, X = 28.2, Y = 28.8, n = 34, w = 52.6;
  const body = loft({ shape: poly([[-X, -Y, 3.4], [X, -Y, 3.4], [X, Y, .8], [-X, Y, .8]]), z0: -z1, z1, bf: .4, bb: .4, nf: 3, size, seg: 7 });
  const S = poly([[-1.2, 20.4, .3], [-1.2, Y, .8], [-5.4, Y - .4, 1], [-5.8, 26, 1.6], [-2.6, 21.6, 2]]), labio = slab(S, -X + .02, X - .02, .4, 2, 8).rotateY(PI / 2);
  return assemble({ size, lofts: [body], solids: [labio], grain: .03, inner: false, label: flat(rr(0, -1.7, 54.6, 37.4, .5), z1 + .02, 54.6, 37.4, .5),
    relief: { front: r => r.box(0, -1.7, 55.2, 38, .7, -.12).box(0, -23.6, 54.6, 5.6, .4, -.14), back: r => r.text('ATARI', 0, 8, 6, .12, { font: 'Cabin', weight: 700, w: 20 }).text('LYNX', 0, 0, 4.4, .12, { font: 'Audiowide', weight: 'italic 400', w: 22 }).text('MADE IN CHINA', 0, -6, 1.6, .1, { w: 14 }) },
    extra: { gold: rep(n, i => caja(-w / 2 + (i + .5) * w / n, -23.6, w / n * .62, i < 2 || i > n - 2 ? 5.4 : 4.6, .06, z1 + .02)) } });
};
const caraLynx = p => { for (let y = .17; y < .4; y += .006) { let n = 0; for (let x = .1; x < .8; x += .012) { const [r, g, b] = p(x, y); if (r > 165 && g > 75 && b < 120 && r - b > 85) n++; } if (n > 9) return [.02, Math.max(.19, y - .036), .98, pieLynx(p)]; } return [.02, .205, .98, pieLynx(p)]; };
const pieLynx = p => { for (let y = .8; y < .93; y += .004) { let n = 0; for (let x = .08; x < .92; x += .006) { const [r, g, b] = p(x, y); if (r > 120 && g > 85 && r - b > 40 && r >= g) n++; } if (n > 55) return y - .008; } return .862; };
const bordes = (a, m = .05) => p => { const [x0, y0, x1, y1] = a, B = p(.5, .775), dif = c => Math.abs(c[0] - B[0]) + Math.abs(c[1] - B[1]) + Math.abs(c[2] - B[2]), va = f => { for (let d = -m; d < m; d += .004) if (media(24, i => dif(f(d, .14 + i * .03)) > 90 ? 1 : 0) > .55) return d; return 0; }, mx = t => x0 + (x1 - x0) * t, my = t => y0 + (y1 - y0) * t; const l = va((d, t) => p(x0 + d, my(t))), r = va((d, t) => p(x1 - d, my(t))), u = va((d, t) => p(mx(t), y0 + d)), b = va((d, t) => p(mx(t), y1 - d)); return [x0 + l + .004, y0 + u + .004, x1 - r - .004, y1 - b - .004]; };

MOULDS.vb = () => {
  const size = [66, 64.4, 9], z1 = 4.5, X = 33, Y = 32.2, corte = -22.2, bajo = rep(9, i => { const x = -29 + i * 7.25; return [x, -Y + .9 * (x / 29) ** 2, i && i < 8 ? 0 : 1.4]; });
  const gris = loft({ shape: poly([[-X, corte, .4], [X, corte, .4], [X, Y, 5.4], [-X, Y, 5.4]]), z0: -.6, z1, bf: 1.6, bb: .1, size, seg: 9 }), abajo = loft({ shape: poly([[-32.4, corte - .3, .3], [-32.4, -28, 4], ...bajo, [32.4, -28, 4], [32.4, corte - .3, .3]].reverse()), z0: -.6, z1: z1 - .5, bf: 1.6, bb: .1, size, seg: 9 }), atras = loft({ shape: poly([...bajo, [32.4, -28, 4], [32.4, Y - .5, 5], [-32.4, Y - .5, 5], [-32.4, -28, 4]]), z0: -z1, z1: -.6, bf: .1, bb: 1.4, size, seg: 9 });
  const base = []; for (const l of [abajo, atras]) base.push(l.side, l.front, l.back);
  return assemble({ size, lofts: [gris], base, grain: .02, label: flat(rr(0, 7.4, 44.8, 36.4, .8), z1 + .02, 44.8, 36.4, .8),
    relief: { front: r => { r.box(0, 7.4, 46.2, 37.8, 1.4, -.3); for (const s of [-1, 1]) r.line(s * 25.2, Y, s * 25.2, corte, .9, -.45); r.tri(0, -17.4, 4.2, 3, -.5); }, back: r => r },
    pins: { w: 48, d: 5, n: 30, in: 44, y: -Y + .4 } });
};

const crestas = [[0, 179], [2, 143], [10, 107], [32, 71], [42, 60], [83, 28], [125, 10], [167, 2], [208, 3], [250, 12], [292, 27], [333, 33], [375, 29], [417, 17], [458, 5], [500, 1], [542, 4], [583, 15], [625, 28], [667, 32], [708, 27], [750, 13], [792, 2], [833, 0], [875, 6], [917, 24], [958, 53], [974, 71], [994, 107], [1000, 143], [1000, 179]];
const curva = (pts, W, H, n) => new T.SplineCurve(pts.map(([x, y]) => new T.Vector2((x / 1000 - .5) * W, (.5 - y / 1000) * H))).getPoints(n);
MOULDS.vsmile = () => {
  const size = [100, 100.3, 15], z1 = 7.5, Y = 50.15, H = 100.3, y = f => Y - f * H, b = y(.872), arr = poly([[-44.2, b, 0], [44.2, b, 0], [44.2, y(.706), 5.6], [-44.2, y(.706), 5.6]]);
  const sh = new T.Shape([...curva(crestas, 100, H, 96), ...[[49.7, b + 1.4], [49.3, b + .5], [48.4, b], [-48.4, b], [-49.3, b + .5], [-49.7, b + 1.4]].map(p => new T.Vector2(...p))]);
  const body = loft({ shape: sh, z0: -z1, z1, bf: 2, bb: 2, size, seg: 8, backHoles: [{ shape: rr(0, y(.485), 87, .69 * H, [4, 4, 3, 3]), depth: .7 }] }), lengua = loft({ shape: poly([[-43.2, -Y, .8], [43.2, -Y, .8], [43.2, b + 3, 0], [-43.2, b + 3, 0]]), z0: -5.2, z1: 5.2, bf: .8, bb: .8, size, seg: 5 });
  return assemble({ size, lofts: [body, lengua], grain: .014, label: flat(rr(-.2, y(.4008), 93.4, 53.4, [1.6, 1.6, 9.2, 9.2]), z1 + .03, 93.4, 53.4, 2),
    relief: { front: r => { r.shape(rr(-.2, y(.4008), 94.6, 54.6, [2, 2, 9.8, 9.8]), -.34).shape(arr, -.5); r.dibujo((g, c) => vtech(g, 0, -y(.755), 18.8, c), -.1); r.shape(poly([[-34.9, y(.795), .2], [-31.3, y(.795), .2], [-31.3, y(.822), .1], [-29.6, y(.822), .2], [-33.1, y(.849), .3], [-36.6, y(.822), .2], [-34.9, y(.822), .1]]), .3); },
      back: r => { const L = ['THIS DEVICE COMPLIES WITH PART 15 OF THE FCC RULES. OPERATION IS SUBJECT', 'TO THE FOLLOWING TWO CONDITIONS: (1) THIS DEVICE MAY NOT CAUSE HARMFUL', 'INTERFERENCE, AND (2) THIS DEVICE MUST ACCEPT ANY INTERFERENCE RECEIVED,', 'INCLUDING INTERFERENCE THAT MAY CAUSE UNDESIRED OPERATION.', 'THIS CLASS B DIGITAL APPARATUS COMPLIES WITH CANADIAN ICES-003.', 'CET APPAREIL NUMÉRIQUE DE LA CLASSE B EST CONFORME', 'À LA NORME NMB-003 DU CANADA.', '© VTECH    MADE IN CHINA / FABRIQUÉ EN CHINE']; L.forEach((t, i) => r.text(t, -41, y(.548) - i * 2.75 - (i > 3 ? 1.4 : 0), 1.85, .16, { align: 'left', w: Math.min(82, t.length * 1.12) })); r.text('CE', 24, y(.79), 6, .2, { w: 9 }).ring(36, y(.782), 4.4, 5.4, .6, .35, .2).line(33, y(.755), 39.4, y(.815), .35, .2).line(39.4, y(.755), 33, y(.815), .35, .2).box(36, y(.822), 5.4, .7, .2, .2); } },
    back: { y: y(.327), w: 86, h: 37.6, r: 3, kind: 'vsmile', up: -.62 }, pins: { w: 80, d: 7, n: 31, in: 74 } });
};

MOULDS.mcd = () => disc(60, 1.8, 7.5, 21.5, false); MOULDS.xbox = MOULDS.x360 = () => disc(60, 1.8, 7.5, 21, false);
const D = [120, 120, 1.8]; Object.assign(TAM, { sms: [108, 69.6, 17], gg: [67, 68.2, 8.4], pce: [54, 85.5, 2.2], 'pce-us': [54, 85.5, 2.2], neogeo: [190, 146, 30], ngpc: [53.6, 46.4, 6.8], ws: [57, 35.8, 6.2], a2600: [81, 98.4, 20], lynx: [56.4, 57.6, 3.4], vb: [66, 64.4, 9], vsmile: [100, 100.3, 15], mcd: D, xbox: D, x360: D });
export const CORTES = { sms: { f: tiraSms }, pce: { f: cartaPce, entera: true }, 'pce-us': { f: cartaPce, entera: true }, a2600: { f: caraA2600 }, lynx: { f: caraLynx }, ngpc: { f: bordes([.105, .23, .895, .715]) }, vsmile: { f: () => [.037, .141, .96, .66] } };
