// El guardián de la página en 3D (29 dic 2026, Rick: «puedo jugarlo sin conexión a internet?»): sirve del equipo lo que ya bajó, y así el juego abre y se juega en el avión.
// Solo se instala cuando alguien toca «Sin internet» en Opciones (src/nucleo/sin_red.ts), que es quien baja y comprueba cada archivo. Acá no se baja ni se borra nada. acto1.config.ts lo deja en /acto1/sw.js.
//  - Cada archivo se guarda por su contenido (`<ruta>?h=<huella>`): lo que no cambió de una versión a otra no se vuelve a bajar, y dos versiones conviven mientras la nueva termina.
//  - `entera`: la última versión que está COMPLETA en el equipo. Es la que sale sin internet: si la nueva quedó a medio bajar, sigue saliendo la anterior.
//  - `ahora`: la lista de la página que está abierta. Con red es la del sitio, sin red la entera. Vacía: todo de la red.
//  - Las cajas son `acto1-*`. El juego de pixel tiene las suyas (`prueba-*`) y ninguno toca las del otro.
const JUEGO = 'acto1-juego', META = 'acto1-meta', CASA = self.registration.scope, SITIO = new URL('../', CASA).href, RAIZ = new URL(SITIO).pathname, PAGINA = CASA + 'index.html';
const mem = {}, faltan = new Set(), clave = (rel, h) => SITIO + rel + '?h=' + h;
async function saca(n) {
  if (n in mem) return mem[n];
  let l = null; try { const r = await (await caches.open(META)).match(SITIO + n); l = r ? await r.json() : null; } catch (e) { /* sin caja */ }
  return (mem[n] = l);
}
async function pon(n, l) {
  mem[n] = l;
  try { const c = await caches.open(META); if (l) await c.put(SITIO + n, new Response(JSON.stringify(l), { headers: { 'content-type': 'application/json' } })); else await c.delete(SITIO + n); } catch (e) { /* sin lugar: queda en la memoria */ }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.tipo === 'entera') delete mem.entera; // (terminó de bajar otra: se vuelve a leer)
  if (d.tipo === 'faltan' && e.ports[0]) e.ports[0].postMessage([...faltan]); // (para las pruebas: lo que se pidió sin red y no estaba)
});
const plazo = (p, ms) => new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error('plazo')), ms); p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); mal(e); }); });
/** La página: primero la del sitio con su lista, y sin red (o con una que no sirve) la última que está entera. */
async function pagina(req) {
  const e = await saca('entera');
  try {
    const [t, l] = await plazo(Promise.all([
      fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.text(); }),
      fetch(CASA + 'lista.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]), e ? 7000 : 40000);
    // (la lista vale si es la de esta misma página: recién publicada una versión, el sitio puede dar la página nueva con la lista vieja)
    const m = /acto1\/assets\/(acto1-[\w-]+\.js)/.exec(t); await pon('ahora', l && l.f && m && l.f['acto1/assets/' + m[1]] ? l : null);
    return new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (x) { /* sin red */ }
  if (e) { const g = await (await caches.open(JUEGO)).match(PAGINA + '?v=' + e.v); if (g) { await pon('ahora', e); return g; } }
  return fetch(req.url, { cache: 'no-store' });
}
async function archivo(rel, req) {
  const c = await caches.open(JUEGO), l = await saca('ahora'), h = l && l.f[rel];
  if (h) { const g = await c.match(clave(rel, h)); if (g) return g; }
  let r = null; try { r = await fetch(req); } catch (x) { /* sin red */ }
  if (r && r.status < 500 && r.status !== 429) return r;
  const e = await saca('entera'), k = e && e.f[rel], g = k && (await c.match(clave(rel, k))); if (g) return g;
  if (r) return r; faltan.add(rel); return Response.error();
}
self.addEventListener('fetch', (ev) => {
  const q = ev.request; if (q.method !== 'GET' || q.headers.get('x-requiem')) return; // (lo que baja la página va directo a la red)
  const u = new URL(q.url); if (u.origin !== self.location.origin || !u.pathname.startsWith(RAIZ)) return;
  let rel; try { rel = decodeURIComponent(u.pathname.slice(RAIZ.length)); } catch (e) { return; }
  if (q.mode === 'navigate') { if (rel === 'acto1/' || rel === 'acto1/index.html') ev.respondWith(pagina(q)); return; }
  if (/(^|\/)(version|lista)\.json$|(^|\/)sw\.js$/.test(rel)) return;
  ev.respondWith(archivo(rel, q));
});
