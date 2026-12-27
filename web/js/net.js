import { $t } from './idioma.js';
import { native, call, on, getImage, putImage } from './state.js';
const LS = 'bifrost-claves', mine = () => { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch { return {}; } };
export const secret = {
  has: n => native ? !!call('hasSecret', n) : !!mine()[n],
  set: (n, v) => { v = String(v || '').trim(); if (native) return call('setSecret', n, v); const m = mine(); v ? m[n] = v : delete m[n]; localStorage.setItem(LS, JSON.stringify(m)); },
};
const head = () => native ? {} : { 'x-bifrost': encodeURIComponent(JSON.stringify(mine())) };
const bad = (status, body = '') => Object.assign(new Error('HTTP ' + status), { status, body });
export async function net(service, path, params = {}, blob) {
  const q = new URLSearchParams(params).toString(); if (native) { const a = await ask('net', service, path, q); if (!a.at) throw bad(a.status); const r = await fetch('/net/' + a.at); return blob ? r.blob() : r.json(); }
  const r = await fetch(`/net/${service}/${path}${q ? '?' + q : ''}`, { headers: head(), cache: 'no-store', signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw bad(r.status, await r.text().catch(() => '')); return blob ? r.blob() : r.json();
}
export const netImage = u => net('img', '', { u }, true);
let seq = location.pathname.includes('bottom') ? 1e6 : 0; const waiting = new Map(); on('reply', d => { waiting.get(d.id)?.(d); waiting.delete(d.id); });
export const ask = (method, ...a) => new Promise(ok => { const id = ++seq; waiting.set(id, ok); call(method, ...a, id); setTimeout(() => { if (waiting.delete(id)) ok({ status: 0 }); }, 90000); });
export async function hook(method, message, body) { if (native) return ask('webhook', method, message || '', JSON.stringify(body)); try { const r = await fetch(`/net/hook${message ? '/' + message : ''}`, { method, headers: { ...head(), 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.text() }; } catch { return { status: 0 }; } }
export async function presence(id, activity) { if (native) { if (activity) return ask('presence', id, JSON.stringify(activity)); call('presence', '', '', 0); return { status: 200 }; } try { const r = await fetch('/net/presence', { method: 'POST', headers: { ...head(), 'content-type': 'application/json' }, body: JSON.stringify({ app: id, activity: activity || null }) }); return { status: r.status, body: await r.text() }; } catch { return { status: 0 }; } }
const live = new Map(); export async function remember(key, ms, f, force) {
  const hit = await getImage(key); if (hit && !force && Date.now() - hit.t < ms) return hit.v; if (live.has(key)) return live.get(key);
  const p = f().then(async v => { await putImage(key, { t: Date.now(), v }); return v; }).catch(e => { if (hit && ![401, 403].includes(e.status)) return hit.v; throw e; }).finally(() => live.delete(key)); live.set(key, p); return p;
}
export const why = e => ({ 401: $t('La clave no es válida'), 403: $t('El servicio no permite el acceso con esa clave'), 404: $t('No se ha encontrado'), 423: $t('El servicio está cerrado por mantenimiento'), 429: $t('Demasiadas peticiones: espera un minuto'), 430: $t('Has gastado las descargas de hoy'), 431: $t('Demasiados juegos sin reconocer por hoy') })[e?.status] || (e?.status >= 500 ? $t('El servicio no responde ahora') : $t('No hay conexión'));
