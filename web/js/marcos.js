const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const bobina = x => `<svg class="bobina ${x}" viewBox="0 0 300 300"><circle cx="150" cy="150" r="146" fill="#2c1f18"/>${rep(9, i => `<circle cx="150" cy="150" r="${142 - i * 7}" fill="none" stroke="#ffffff0d" stroke-width="1.500"/>`)}<g class="giro"><circle cx="150" cy="150" r="76" fill="#d8dadf"/><circle cx="150" cy="150" r="76" fill="none" stroke="#8d929c" stroke-width="3"/>${[0, 120, 240].map(a => `<path d="M150 150L132 84h36z" fill="#23262d" transform="rotate(${a} 150 150)"/>`).join('')}<circle cx="150" cy="150" r="22" fill="#f4f5f7" stroke="#8d929c" stroke-width="2"/><circle cx="150" cy="150" r="9" fill="#23262d"/></g></svg>`;
const M = {
  cinta: () => `${bobina('iz')}${bobina('de')}<i class="cintaT"></i><div class="vuT">${rep(2, () => `<i>${rep(14, k => `<u style="--k:${k}"></u>`)}</i>`)}</div>`,
  estuche: () => '<i class="cremT"></i><i class="costura"></i>',
  dial: () => `<i class="cajaR"></i><i class="fmT">${[88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108].map(x => `<u>${x}</u>`).join('')}</i>`,
  billetes: () => `<i class="dient iz"></i><i class="dient de"></i>`,
  mapa: () => `<i class="borde"></i><svg class="rosaT" viewBox="-52 -52 104 104"><circle r="40" fill="#f3e2b8" stroke="#5b3517" stroke-width="2"/><circle r="33" fill="none" stroke="#5b3517" stroke-width="1" stroke-dasharray="2 4"/><path d="M0-50l9 41 41 9-41 9-9 41-9-41-41-9 41-9z" fill="#d9b26f" stroke="#5b3517" stroke-width="2"/><path d="M0-50l9 41L0 0zM50 0L9 9 0 0zM0 50l-9-41L0 0zM-50 0l41-9L0 0z" fill="#a03322"/></svg>`,
  salon: () => `<div class="bombillas">${rep(34, i => `<u style="--k:${i % 4}"></u>`)}</div><i class="tuboN a"></i><i class="tuboN b"></i>`,
  terminal: () => '<i class="esqT"></i><i class="lineasT"></i>',
  cajon: () => '<i class="tablaT"><u></u></i>',
  mosaico: () => `<svg class="fT a" viewBox="0 0 200 200"><path d="M0 0h200A200 200 0 0 1 0 200z" fill="#ff5a36"/><path d="M0 0h100A100 100 0 0 1 0 100z" fill="#ffc83d"/></svg><svg class="fT b" viewBox="0 0 200 200"><path d="M200 200H0L200 0z" fill="#1f3bd1"/><circle cx="142" cy="142" r="34" fill="#f49ac1"/></svg><svg class="fT c" viewBox="0 0 200 60">${rep(4, i => `<circle cx="${30 + i * 46}" cy="30" r="16" fill="#0e8f6e"/>`)}</svg>`,
  metro: () => '<i class="viaT"><u></u><u></u><u></u><u></u><u></u><u></u><u></u></i>',
};
let last = ''; export function marco(el, s) { const k = s.theme.skin, h = M[k]?.(s) || ''; if (k === last && !!h === !!el.innerHTML) return; last = k; el.innerHTML = h; el.className = 'm-' + k; }
