// Jugar sin internet la página en 3D (29 dic 2026, Rick: «puedo jugarlo sin conexión a internet?» y «dale ya a lo offline, para el 3D solamente»).
//
// Opciones, Juego, «Sin internet»: baja el juego entero a este aparato, una sola vez, con el canal llenándose de sangre según lo que lleva. Después abre y se juega sin red, en el mismo navegador donde está la partida.
//  - `../acto1/lista.json` (la escribe acto1.config.ts) dice cada archivo de esta versión, lo suyo y lo que comparte con el juego de pixel, con su huella y su peso.
//  - Cada archivo se comprueba contra su huella antes de guardarlo y se guarda con ella en el nombre: si se corta sigue donde quedó, y una versión nueva solo baja lo que cambió.
//  - Recién cuando está TODO se anota como «entera» y se suelta lo viejo: el guardián (juego/acto1_sw.js) sin red abre siempre una versión completa.
//  - Quien no lo pide no tiene guardián ni cajas: para esa persona la página es la de siempre. Una vez pedido, cada versión nueva se completa sola.
//  - La partida no pasa por acá (sigue en localStorage). Quitar lo guardado no la toca.
const G = globalThis as any, LLAVE = 'acto1.sinred', JUEGO = 'acto1-juego', META = 'acto1-meta';
const CASA = () => new URL('../acto1/', document.baseURI).href, SITIO = () => new URL('../', document.baseURI).href;
interface Lista { v: string; f: Record<string, string>; s: Record<string, number> }
export const sinRed = {
  /** este navegador puede */ hay: false, /** alguien lo pidió */ pedido: false, baja: false, /** está todo lo de la última versión */ listo: false,
  /** bytes */ total: 0, hecho: 0, error: '' as '' | 'red' | 'lugar' | 'sitio', /** «¿Quitar?» hasta cuándo */ duda: 0, /** hay una versión entera, aunque la nueva venga bajando: sin internet abre esa */ antes: false,
};
/** Lo llama quien quiera enterarse de que terminó (main.ts lo dice en el registro). */
export const alTerminar: (() => void)[] = [];
const lee = () => { try { return localStorage.getItem(LLAVE) === '1'; } catch { return false; } }, anota = (q: boolean) => { try { if (q) localStorage.setItem(LLAVE, '1'); else localStorage.removeItem(LLAVE); } catch { /* sin memoria */ } };
const clave = (rel: string, h: string) => SITIO() + rel + '?h=' + h, pausa = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
const CRUDA = { cache: 'no-store', headers: { 'x-requiem': '1' } } as RequestInit; // (la marca le dice al guardián que esto va a la red)
let vuelta = 0;
async function lista(): Promise<Lista | null> { try { const r = await fetch(CASA() + 'lista.json?t=' + Date.now(), CRUDA); if (!r.ok) return null; const l = await r.json(); return l && l.f && l.v ? l : null; } catch { return null; } }
async function entera(): Promise<Lista | null> { try { const r = await (await caches.open(META)).match(SITIO() + 'entera'); return r ? await r.json() : null; } catch { return null; } }
const suma = (l: Lista) => Object.values(l.s).reduce((a, b) => a + b, 0);

/** Al abrir la página. Quien ya lo pidió: el guardián al día y, con el juego andando, lo que falte de la versión nueva. */
export function arrancaSinRed() {
  sinRed.hay = !import.meta.env.DEV && typeof caches !== 'undefined' && 'serviceWorker' in navigator && !!globalThis.crypto?.subtle && !G.__sinSinRed; if (!sinRed.hay) return;
  G.__sinRed = Object.assign(sinRed, { pide: pideSinRed, quita: quitaSinRed }); sinRed.pedido = lee(); if (!sinRed.pedido) return;
  void entera().then((e) => { if (e && !sinRed.baja) { sinRed.total = sinRed.hecho = suma(e); sinRed.listo = true; } });
  void guardian().then(() => { setTimeout(() => void bajaTodo(), G.__sinRedYa ? 0 : 9000); }); addEventListener('online', () => { if (sinRed.pedido && !sinRed.listo) void bajaTodo(); });
}
async function guardian() { try { const r = await navigator.serviceWorker.register(CASA() + 'sw.js', { scope: CASA(), updateViaCache: 'none' }); void r.update().catch(() => { /* sin red */ }); await Promise.race([navigator.serviceWorker.ready, pausa(8000)]); } catch { /* no se pudo: igual se baja, y al abrir otra vez se vuelve a intentar */ } }
/** Cuánto pesa, para decirlo antes de bajar nada. */
let midiendo = false;
export async function mideSinRed() { if (!sinRed.hay || sinRed.total || midiendo) return; midiendo = true; const l = await lista(); midiendo = false; if (l && !sinRed.total) sinRed.total = suma(l); }
/** El toque en la fila: baja, sigue, o (ya entero) pregunta y quita. */
export function tocaSinRed() {
  if (sinRed.baja) return; if (sinRed.listo) { if (performance.now() < sinRed.duda) { sinRed.duda = 0; void quitaSinRed(); } else sinRed.duda = performance.now() + 5000; return; } void pideSinRed();
}
async function pideSinRed() { if (!sinRed.hay) return; sinRed.pedido = true; anota(true); try { void navigator.storage?.persist?.(); } catch { /* nada */ } void guardian(); await bajaTodo(); }
/** Suelta lo guardado. La partida queda. */
async function quitaSinRed() {
  vuelta++; hilo?.terminate(); hilo = null; anota(false); void prendida(false); Object.assign(sinRed, { pedido: false, baja: false, listo: false, antes: false, hecho: 0, error: '' });
  for (const n of [JUEGO, META]) await caches.delete(n).catch(() => false);
  try { for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === CASA()) await r.unregister(); } catch { /* nada */ }
}
let hilo: Worker | null = null;
/** Baja estos archivos en su hilo (sin_red.worker.ts) y va sumando lo que lleva. Devuelve por qué paró, o nada si están todos. */
function enHilo(falta: [string, string, number][]): Promise<'' | 'red' | 'lugar' | 'sitio'> {
  return new Promise((ok) => {
    const dedo = matchMedia('(pointer: coarse)').matches, w = (hilo = new Worker(new URL('./sin_red.worker.ts', import.meta.url), { type: 'module' })), fin = (q: '' | 'red' | 'lugar' | 'sitio') => { if (hilo === w) hilo = null; w.terminate(); void prendida(false); ok(q); }; if (!sinRed.antes) void prendida(true);
    w.onmessage = (e: MessageEvent<{ va?: number; cortado?: boolean; fin?: '' | 'red' | 'lugar' | 'sitio' }>) => { const d = e.data; if (d.va !== undefined) { sinRed.hecho += d.va; sinRed.error = d.cortado ? 'red' : ''; if (!sinRed.antes) void prendida(!d.cortado); } if (d.fin !== undefined) fin(d.fin); }; w.onerror = () => fin('sitio');
    w.postMessage({ sitio: SITIO(), caja: JUEGO, falta, grandes: dedo ? 3 : 4, chicos: dedo ? 10 : 14 });
  });
}
/** La primera vez, mientras va bajando de verdad, la pantalla del teléfono no se apaga sola: apagada, el navegador se duerme y la bajada con él. Si se va la red se suelta (no gasta batería esperando), y si
 *  igual se esconde la página, al volver sigue donde quedó. */
let vela: any = null, pidiendo = false, calma = 0;
async function prendida(q: boolean) {
  if (!q) { const w = vela; vela = null; try { await w?.release(); } catch { /* ya se soltó */ } return; }
  if (vela || pidiendo || document.visibilityState !== 'visible' || performance.now() < calma) return; pidiendo = true;
  try { const w = await (navigator as any).wakeLock?.request('screen'); if (w) { if (hilo && !sinRed.error) { vela = w; w.addEventListener('release', () => { if (vela === w) vela = null; }); } else await w.release(); } } catch { calma = performance.now() + 20000; /* con la batería baja no se puede: baja igual */ } finally { pidiendo = false; }
}
document.addEventListener('visibilitychange', () => { if (hilo && !sinRed.antes && !sinRed.error) void prendida(true); });
/** Baja lo que falta de la última versión, de a varios a la vez. Se puede llamar las veces que sea. */
async function bajaTodo() {
  if (sinRed.baja) return; sinRed.baja = true; sinRed.error = ''; const yo = ++vuelta, vale = () => yo === vuelta;
  try {
    for (let intento = 0; vale(); intento++) {
      const l = await lista(); if (!vale()) return;
      if (!l) { if (sinRed.listo) return; /* (sin red y ya entero: nada que hacer) */ sinRed.error = 'red'; await pausa(Math.min(20000, 3000 * (intento + 1))); continue; }
      const e = await entera(), c = await caches.open(JUEGO), ya = new Set((await c.keys()).map((k) => k.url)), todos = Object.entries(l.f), falta = todos.filter(([rel, h]) => !ya.has(new URL(clave(rel, h)).href));
      sinRed.total = suma(l); sinRed.hecho = sinRed.total - falta.reduce((a, [rel]) => a + (l.s[rel] ?? 0), 0); const nada = !falta.length && e?.v === l.v; sinRed.antes = !!e; if (!nada) sinRed.listo = false;
      if (falta.length) { const q = await navigator.storage?.estimate?.().catch(() => null), hace = sinRed.total - sinRed.hecho; if (q?.quota && q.quota - (q.usage ?? 0) < hace * 1.05) { sinRed.error = 'lugar'; return; } }
      const mal = falta.length ? await enHilo(falta.map(([rel, h]) => [rel, h, l.s[rel] ?? 0])) : ''; if (!vale()) return;
      if (mal === 'lugar') { sinRed.error = 'lugar'; return; } if (mal) { sinRed.error = mal; if (mal === 'sitio' && intento >= 6) return; await pausa(Math.min(20000, 4000 * (intento + 1))); continue; } // (se vuelve a pedir la lista: puede haber otra versión)
      if (!nada) {
        // está todo: la página de esta versión, y recién ahí vale como entera
        const t = await fetch(CASA() + '?v=' + encodeURIComponent(l.v), CRUDA).then((r) => (r.ok ? r.text() : '')).catch(() => ''), m = /acto1\/assets\/(acto1-[\w-]+\.js)/.exec(t);
        if (!m || !l.f['acto1/assets/' + m[1]]) { sinRed.error = t ? 'sitio' : 'red'; if (intento >= 6) return; await pausa(Math.min(20000, 4000 * (intento + 1))); continue; }
        if (!vale()) return; await c.put(CASA() + 'index.html?v=' + l.v, new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8' } })); await (await caches.open(META)).put(SITIO() + 'entera', new Response(JSON.stringify(l), { headers: { 'content-type': 'application/json' } }));
        const r = await navigator.serviceWorker.getRegistration(CASA()).catch(() => undefined); for (const w of [r?.active, r?.waiting, r?.installing]) w?.postMessage({ tipo: 'entera' });
      }
      // lo de versiones viejas, fuera. Si la que está abierta es otra, se espera a que se abra la nueva: puede necesitar lo suyo
      if (l.v === __VERSION__ || G.__sinRedLimpia) { const queda = new Set(todos.map(([rel, h]) => new URL(clave(rel, h)).href)); queda.add(new URL(CASA() + 'index.html?v=' + l.v).href); for (const k of await c.keys()) if (!queda.has(k.url)) await c.delete(k); }
      sinRed.error = ''; sinRed.hecho = sinRed.total; sinRed.listo = true; if (!nada) for (const f of alTerminar) { try { f(); } catch { /* nada */ } } return;
    }
  } catch { sinRed.error = 'sitio'; } finally { if (vale()) sinRed.baja = false; }
}
const mb = (b: number) => Math.max(1, Math.round(b / 1e6));
export const avanceSinRed = () => (sinRed.listo ? 1 : sinRed.total && sinRed.pedido ? Math.min(0.99, sinRed.hecho / sinRed.total) : 0);
/** Lo que va a la derecha de la fila. */
export function dichoSinRed(en: boolean): string {
  if (sinRed.listo) return performance.now() < sinRed.duda ? (en ? 'Remove?' : '¿Quitar?') : en ? 'Ready' : 'Listo'; if (sinRed.baja) return Math.floor(avanceSinRed() * 100) + ' %'; return sinRed.pedido && sinRed.hecho ? (en ? 'Resume' : 'Seguir') : en ? 'Get it' : 'Bajar';
}
/** El renglón de abajo. */
export function ayudaSinRed(): [string, string] {
  const t = sinRed.total ? mb(sinRed.total) : 0, h = mb(sinRed.hecho); if (!t) void mideSinRed();
  if (sinRed.listo) return performance.now() < sinRed.duda ? ['Toca otra vez para quitarlo de este aparato. Tu partida no se borra.', 'Tap again to remove it from this device. Your save is not deleted.'] : [`Listo: el juego entero está en este aparato y abre sin internet. Ocupa ${t} MB.`, `Ready: the whole game is on this device and opens offline. It takes ${t} MB.`];
  if (sinRed.error === 'lugar') return [`No hay lugar en este aparato: hacen falta ${t} MB libres.`, `There is no room on this device: it needs ${t} MB free.`];
  if (sinRed.baja && sinRed.error === 'red') return ['Se fue la conexión. Sigue solo, donde quedó, cuando vuelva.', 'The connection dropped. It picks up where it left off when it is back.'];
  if (sinRed.baja && sinRed.antes) return [`Poniéndolo al día: ${h} de ${t} MB. Mientras tanto, sin internet abre la versión de antes.`, `Bringing it up to date: ${h} of ${t} MB. Meanwhile, offline opens the previous version.`];
  if (sinRed.baja) return [`Bajando: ${h} de ${t} MB. Puedes jugar mientras tanto, sin cerrar la página.`, `Downloading: ${h} of ${t} MB. You can play meanwhile, just keep the page open.`];
  if (sinRed.error) return ['El sitio está ocupado. Toca para seguir donde quedó.', 'The site is busy. Tap to pick up where it left off.'];
  return [`Baja el juego entero a este aparato${t ? `: ${t} MB` : ''}, una sola vez. Después abre y se juega sin internet.`, `Downloads the whole game to this device${t ? `: ${t} MB` : ''}, just once. After that it opens and plays offline.`];
}
