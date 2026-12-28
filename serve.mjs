// Servidor para probar el frontend: node serve.mjs → http://localhost:5178. Con --red, también desde el móvil o la consola, en la misma wifi: node serve.mjs --red
import { createServer } from 'node:http'; import { connect, isIPv4 } from 'node:net'; import { createSocket } from 'node:dgram'; import { readFile } from 'node:fs/promises'; import { join, extname, normalize, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), 'web'), port = +process.env.PORT || 5178;
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
/* /net/<servicio>/… hace en el PC lo mismo que Net.kt en la consola: añade las claves y habla solo con estos servidores.
   Las claves viajan desde la propia página en una cabecera; aquí no se guarda ninguna. */
const BASE = { ra: 'https://retroachievements.org/API/', sgdb: 'https://www.steamgriddb.com/api/v2/', ss: 'https://api.screenscraper.fr/api2/', discord: 'https://discord.com/api/' }, IMG = /(^|\.)(steamgriddb\.com|screenscraper\.fr|launchbox-app\.com)$/;
/* «Jugando a…» con el Discord de escritorio, por su canal local. El estado dura mientras el canal sigue abierto. */
const pipes = () => process.env.DISCORD_IPC ? [process.env.DISCORD_IPC] : Array.from({ length: 10 }, (_, i) => process.platform === 'win32' ? `\\\\?\\pipe\\discord-ipc-${i}` : join(process.env.XDG_RUNTIME_DIR || process.env.TMPDIR || '/tmp', 'discord-ipc-' + i)); let rpc = null;
const frame = (op, o) => { const b = Buffer.from(JSON.stringify(o)), h = Buffer.alloc(8); h.writeInt32LE(op, 0); h.writeInt32LE(b.length, 4); return Buffer.concat([h, b]); };
const dial = path => new Promise(ok => { const s = connect(path, () => ok(s)); s.on('error', () => ok(null)); });
function exchange(s, op, o, done) { return new Promise(ok => { let buf = Buffer.alloc(0); const end = v => { clearTimeout(t); s.off('data', take); s.off('close', gone); ok(v); }, gone = () => end([400, 'Discord ha cerrado la conexión']), t = setTimeout(() => end([202, '']), 6000);
  const take = d => { buf = Buffer.concat([buf, d]); while (buf.length >= 8 && buf.length >= 8 + buf.readInt32LE(4)) { const k = buf.readInt32LE(0), m = JSON.parse(buf.subarray(8, 8 + buf.readInt32LE(4))); buf = buf.subarray(8 + buf.readInt32LE(4)); if (k === 2) return end([400, m.message || '']); if (m.evt === 'ERROR') return end([400, m.data?.message || '']); if (done(m)) return end([200, '']); } }; s.on('data', take); s.on('close', gone); s.write(frame(op, o)); }); }
async function presence(id, activity) {
  if (rpc && (!activity || rpc.id !== id || rpc.s.destroyed)) { rpc.s.destroy(); rpc = null; } if (!activity) return [200, '']; if (!/^\d{17,20}$/.test(id)) return [400, 'Número no válido'];
  if (!rpc) { let s; for (const p of pipes()) if ((s = await dial(p))) break; if (!s) return [404, '']; const a = await exchange(s, 0, { v: 1, client_id: id }, m => m.evt === 'READY'); if (a[0] !== 200) { s.destroy(); return a[0] === 202 ? [504, ''] : a; } rpc = { id, s }; }
  const nonce = String(Date.now()); return exchange(rpc.s, 1, { cmd: 'SET_ACTIVITY', args: { pid: process.pid, activity }, nonce }, m => m.nonce === nonce);
}
async function net(q, r, url) {
  let keys = {}; try { keys = JSON.parse(decodeURIComponent(q.headers['x-bifrost'] || '%7B%7D')); } catch {} const [, , service, ...rest] = url.pathname.split('/'), path = rest.join('/'), head = { 'user-agent': 'Klak/1.1.1' }; let to, body;
  // La cabecera propia impide que otra web abierta en el navegador use este servicio.
  if (service === 'presence') { if (q.method !== 'POST' || !q.headers['x-bifrost']) throw 403; const c = []; for await (const x of q) c.push(x); const b = JSON.parse(Buffer.concat(c)), [s, t] = await presence(String(b.app), b.activity); r.writeHead(s, { 'content-type': 'text/plain; charset=utf-8' }); return r.end(t); }
  if (service === 'img') { to = new URL(url.searchParams.get('u')); if (to.protocol !== 'https:' || !IMG.test(to.hostname)) throw 400; }
  else if (service === 'hook') { if (!/^\d{15,21}\/[\w-]{40,100}$/.test(keys.discord || '') || !/^\d*$/.test(path)) throw 400; to = new URL(`https://discord.com/api/webhooks/${keys.discord}${path ? '/messages/' + path : '?wait=true'}`); const c = []; for await (const x of q) c.push(x); body = Buffer.concat(c); head['content-type'] = 'application/json'; }
  else { if (!BASE[service] || !/^[\w./%-]*$/.test(path) || path.includes('..')) throw 400; to = new URL(BASE[service] + path + url.search); if (service === 'ra') to.searchParams.set('y', keys.ra || ''); if (service === 'sgdb') head.authorization = 'Bearer ' + (keys.sgdb || ''); if (service === 'ss') { const [d, p] = (keys.ssdev || '').split('\n'), [u, w] = (keys.ssuser || '').split('\n'); for (const [k, v] of Object.entries({ devid: d, devpassword: p, softname: 'Bifrost', output: 'json', ssid: u, sspassword: w })) if (v) to.searchParams.set(k, v); } }
  const a = await fetch(to, { method: body ? q.method : 'GET', headers: head, body, redirect: service === 'img' ? 'error' : 'follow', signal: AbortSignal.timeout(40000) }), b = Buffer.from(await a.arrayBuffer()); r.writeHead(a.status, { 'content-type': a.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b);
}
const atiende = async (q, r, red) => {
  const url = new URL(q.url, 'http://x'); if (red && (url.pathname.startsWith('/net/') || !/^(GET|HEAD)$/.test(q.method))) { r.writeHead(403); return r.end(); } if (url.pathname.startsWith('/net/')) { try { await net(q, r, url); } catch (e) { r.writeHead(typeof e === 'number' ? e : 502); r.end(); } return; }
  const p = normalize(decodeURIComponent(url.pathname)).replace(/^([\\/]|\.\.)+/, '') || 'index.html'; try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': mime[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { r.writeHead(404); r.end('No encontrado'); }
};
// Solo para este PC, por sus dos direcciones: Windows prueba «localhost» primero por ::1 y, si nadie contesta ahí, se pierde un rato en cada conexión.
createServer((q, r) => atiende(q, r)).listen(port, '127.0.0.1', () => console.log('Klak: http://localhost:' + port));
createServer((q, r) => atiende(q, r)).on('error', () => {}).listen(port, '::1');
/* Para los demás equipos de casa: solo la dirección de este PC en su red y solo los archivos de web/. Las conexiones (/net/) se quedan en el PC: las claves irían por la wifi sin cifrar y cualquiera podría cambiar el estado de Discord. */
if (process.argv.includes('--red')) {
  const ip = await new Promise(ok => { const s = createSocket('udp4'); s.on('error', () => ok('')); s.connect(9, '192.0.2.1', () => { ok(s.address().address); s.close(); }); }); // no envía nada: solo pregunta por qué dirección se sale a la red
  if (isIPv4(ip) && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) createServer((q, r) => atiende(q, r, true)).on('error', e => console.log('No se puede abrir a la red:', e.message)).listen(port, ip, () => console.log(`Desde el móvil o la consola, en la misma red: http://${ip}:${port}`)); else console.log('Este PC no está en una red de casa: solo se abre aquí.');
}
