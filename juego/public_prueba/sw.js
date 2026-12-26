// La prueba del modo B guardada en el equipo para jugar sin internet (Rick, 6 dic 2026: "quiero jugar en el avión").
//
// Es el mismo service worker del juego (public/sw.js) con tres cambios:
// - Cajas propias (prueba-*): las del juego principal se limpian solas con su lista y se llevarían lo de la prueba.
// - La prueba lee los atlas de siempre del juego publicado (../assets/): esos también se guardan, con la huella de la
//   lista del juego principal (../lista.json). La lista que se guarda junta las dos: lo de la prueba con su ruta y lo del
//   juego con '../' adelante.
// - Solo la portada (index.html) va por la página guardada. El pintor del 3D es otra página (un iframe) y va como archivo.
//
// (26 dic 2026) La dirección principal abre este mismo juego (juego/herramientas/puerta.mjs): su página vive una carpeta más
// arriba y lee todo de /prueba/. Este archivo se copia también ahí, con las mismas cajas: lo guardado en una sirve en la otra.
// Lo que guardaba el juego de antes (requiem-*, más de 1 GB) ya no lo lee nadie y se suelta.
const JUEGO = 'prueba-juego', META = 'prueba-meta', FUENTES = 'prueba-fuentes';
let lista = null;
const EXTRAS = ['assets/fx/pfx_base.txt', 'assets/fx/pfx_poderes.txt', 'assets/fx/pfx_extra.txt', 'assets/fx/pfx_clima.txt'];
const PUERTA = !/\/prueba\/$/.test(self.registration.scope), VIEJAS = ['requiem-juego', 'requiem-meta', 'requiem-fuentes'];
const raiz = () => (PUERTA ? new URL('prueba/', self.registration.scope).href : self.registration.scope);
const raizJuego = () => new URL('../', raiz()).href;
const clave = (rel, h) => new URL(rel, raiz()).href + '?h=' + h;

/** Junta la lista de la prueba con los assets del juego principal (con '../' adelante). */
function unir(lp, lm) {
  const f = Object.assign({}, lp.f), s = Object.assign({}, lp.s || {});
  if (lm && lm.f) for (const k of Object.keys(lm.f)) if (k.startsWith('assets/')) { f['../' + k] = lm.f[k]; s['../' + k] = (lm.s || {})[k] || 0; }
  // (la lista del juego no trae los .txt, y los efectos sí se leen de ahí: van con la versión del juego como huella)
  if (lm && lm.v) for (const k of EXTRAS) if (!f['../' + k]) { f['../' + k] = 'v' + lm.v; s['../' + k] = 0; }
  return { v: lp.v, f, s };
}
async function leerLista() {
  if (lista) return lista;
  try { const r = await (await caches.open(META)).match('lista'); lista = r ? await r.json() : { f: {} }; } catch { lista = { f: {} }; }
  return lista;
}
async function fijarLista(l) {
  if (!l || !l.f) return;
  lista = l;
  try { await (await caches.open(META)).put('lista', new Response(JSON.stringify(l), { headers: { 'content-type': 'application/json' } })); } catch { /* sin espacio */ }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(Promise.all([self.clients.claim(), ...(PUERTA ? VIEJAS.map((n) => caches.delete(n).catch(() => false)) : [])])));
self.addEventListener('message', (e) => { if (e.data && e.data.tipo === 'lista') e.waitUntil(fijarLista(e.data.lista)); });

const conPlazo = (p, ms) => new Promise((ok, mal) => { const t = setTimeout(() => mal(new Error('plazo')), ms); p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); mal(e); }); });
const json = (u) => fetch(u, { cache: 'no-store' }).then((x) => (x.ok ? x.json() : null)).catch(() => null);

// (25 dic 2026) Recién publicada una versión, el sitio contesta «ocupado» (503) a ratos: acá se insiste por todos (el programa, sus partes, el 3D del héroe, las piezas), antes de que alguien quede sin lo suyo
const OCUPADO = (r) => r.status >= 500 || r.status === 429, PAUSAS = [400, 1100, 2600];
async function insistir(req) {
  for (let k = 0; ; k++) { const r = await fetch(req); if (!OCUPADO(r) || k >= PAUSAS.length) return r; await new Promise((ok) => setTimeout(ok, PAUSAS[k] * (0.75 + Math.random() * 0.5))); }
}
/** La página del juego (`guardada`: con qué nombre se guarda, la de la dirección principal o la de /prueba/). */
async function pagina(req, guardada) {
  const c = await caches.open(JUEGO);
  try {
    const [r, lp, lm] = await Promise.all([
      conPlazo(fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }), 6000),
      json(raiz() + 'lista.json'),
      json(raizJuego() + 'lista.json'),
    ]);
    if (r && r.ok) {
      const limpia = r.redirected ? new Response(await r.blob(), { status: 200, headers: r.headers }) : r;
      if (lp && lm) await fijarLista(unir(lp, lm));
      await c.put(guardada, limpia.clone()).catch(() => {});
      return limpia;
    }
    if (r && r.status < 500 && r.status !== 429) return r; // (con «ocupado» sale la guardada, aquí abajo)
  } catch { /* sin red: la guardada */ }
  const g = await c.match(guardada);
  return g || insistir(req);
}

async function archivo(rel, req) {
  const l = await leerLista(), h = l.f[rel], c = await caches.open(JUEGO);
  if (h) { const g = await c.match(clave(rel, h)); if (g) return g; }
  try {
    const r = await insistir(req);
    if (r.status === 200) await c.put(h ? clave(rel, h) : new URL(rel, raiz()).href, r.clone()).catch(() => {});
    return r;
  } catch (e) {
    const viejo = await c.match(new URL(rel, raiz()).href, { ignoreSearch: true });
    if (viejo) return viejo;
    throw e;
  }
}

async function fuente(req) {
  const c = await caches.open(FUENTES), g = await c.match(req);
  const red = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()).catch(() => {}); return r; }).catch(() => null);
  return g || (await red) || Response.error();
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { e.respondWith(fuente(req)); return; }
  if (req.headers.get('x-requiem')) return; // la descarga de la página va directo a la red
  const base = new URL(raiz()).pathname, baseJuego = new URL(raizJuego()).pathname;
  let rel;
  if (url.origin === self.location.origin && url.pathname.startsWith(base)) rel = decodeURIComponent(url.pathname.slice(base.length));
  else if (url.origin === self.location.origin && url.pathname.startsWith(baseJuego + 'assets/')) rel = '../' + decodeURIComponent(url.pathname.slice(baseJuego.length));
  else if (PUERTA && url.origin === self.location.origin && (url.pathname === baseJuego || url.pathname === baseJuego + 'index.html')) { e.respondWith(pagina(req, raizJuego() + 'index.html')); return; }
  else return;
  if (rel === 'version.json' || rel === 'lista.json' || rel === 'sw.js') return;
  if (rel === '' || rel === 'index.html') { e.respondWith(pagina(req, raiz() + 'index.html')); return; }
  e.respondWith(archivo(rel, req));
});
