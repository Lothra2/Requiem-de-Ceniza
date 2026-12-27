// Carga de los atlas horneados y dibujo de cuadros. Los atlas se bajan cuando hacen falta (por zona).
export interface Cuadro {
  img: CanvasImageSource | null;
  atlas: string;
  x: number; y: number; w: number; h: number;
  /** Ancla: el pixel que va sobre el punto del piso. */
  ax: number; ay: number;
  /** Hoja del arma (de la mano a la punta) relativa al ancla, si es personaje. */
  /** de la mano a la punta, y (si lo pintó el aparato) la máscara de tramos que se ven (ver motor/hoja.ts) */
  hoja?: [number, number, number, number] | number[];
  /** Luz por GPU: relieve y alto del cuadro pintado en vivo (los horneados los traen en sus atlas gemelos). */
  rel?: CanvasImageSource; alt?: CanvasImageSource;
}
export interface ObjMeta { f: Cuadro[]; /** (muertos del mapa, 23 dic 2026) varias caras de la misma pieza: cada una sale en un sitio, y en algunos actos solo unas. */ caras?: Cuadro[]; /** cuántos cuadros tiene cada cara (las que se mecen) */ cn?: number; porActo?: Record<string, number[]>; t: number; hu: [number, number]; b: number; tema: string; luz: [number, string, number] | 0; plano: number }
interface Manifiesto { atlas: Record<string, [string, number, number]>; h: Record<string, any[]>; m: Record<string, any[]>; o: Record<string, any>; p: Record<string, any[]>; i?: Record<string, any[]>; w?: Record<string, any[]>; wm?: Record<string, any>; r?: Record<string, any[]>; za?: Record<string, number> }

let man: Manifiesto | null = null;
const imgs = new Map<string, HTMLImageElement | ImageBitmap | HTMLCanvasElement>();
/** La imagen de un atlas si ya bajó (sin pedirla). */
export const imagenDe = (n: string) => imgs.get(n) ?? null;
const cargando = new Map<string, Promise<void>>();
const cuadros = new Map<string, Cuadro[]>();
const objetos = new Map<string, ObjMeta>();
// (en la prueba de movimiento, /prueba/, los atlas de siempre se leen del juego publicado, uno arriba)
export const BASE = typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? '../assets/' : './assets/';

const aCuadro = (e: any[]): Cuadro => ({ img: null, atlas: e[0], x: e[1], y: e[2], w: e[3], h: e[4], ax: e[5], ay: e[6], hoja: e.length >= 12 ? e.slice(7) : e.length >= 11 ? [e[7], e[8], e[9], e[10]] : undefined });

declare const __VERSION__: string;
/** (24 dic 2026) Los manifiestos van con la versión en la dirección: al abrir otra vez salen de lo que guardó el navegador (antes cada arranque volvía a bajar 2 MB). En desarrollo, siempre de nuevo. */
const datos = (u: string): Promise<any> => ((import.meta as any).env?.DEV ? fetch(`${u}?t=${Date.now()}`, { cache: 'no-store' }) : fetch(`${u}?v=${__VERSION__}`)).then((r) => (r.ok ? r.json() : null)).catch(() => null);
/** Los que faltan leer, ya pedidos: salen todos a la vez en vez de uno detrás de otro. */
const enCamino = new Map<string, Promise<any>>(), trae = (u: string) => { const p = enCamino.get(u) ?? datos(u); enCamino.delete(u); return p; };
export async function cargarManifiesto(): Promise<void> {
  const modo = (globalThis as { __modoAnim?: string }).__modoAnim, pide = (u: string) => { enCamino.set(u, datos(u)); }; pide(BASE + 'manifiesto.json'); pide('./mov/extra/pz/pz.json');
  if (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__) pide('./mov/extra/manifiesto.json'); if (modo && modo !== 'actual') pide(`./mov/${modo}/manifiesto.json`); if (modo === 'b' && !(globalThis as any).__posesViejas) pide('./mov/b/poses_poder.json');
  man = (await trae(BASE + 'manifiesto.json')) ?? (await (await fetch(BASE + 'manifiesto.json')).json());
  await capaExtra();
  // las cosas del mapa sin el plato de debajo (herramientas/disolver_discos.py): con `__discosViejos` vuelven los cuadros de antes
  if ((globalThis as any).__discosViejos) try { const v = await (await fetch('./mov/discos_viejos.json')).json(); for (const k in v) if ((man as any).o[k]) Object.assign((man as any).o[k], v[k]); } catch { /* sin lo de antes */ }
  await capaDeModo();
  ponerSueltas(await trae('./mov/extra/pz/pz.json')); // (las piezas del mapa, cada una en su archivo chico)
  if (man) partirGrandes(man); // (los jefes enormes, por rumbos: motor/cuerpos_grandes.ts)
}
/**
 * Prueba de movimiento: lo horneado en esta rama que el juego publicado todavía no tiene (piezas nuevas de películas, pisos,
 * muros) viaja en ./mov/extra/ con su propio manifiesto (`juego/herramientas/capa_extra.py`). Va en todos los modos, debajo
 * de la capa del modo.
 */
async function capaExtra() {
  if (!man || !(typeof __PRUEBA__ !== 'undefined' && __PRUEBA__)) return;
  let c: any = null;
  c = await trae('./mov/extra/manifiesto.json');
  if (!c) return;
  const M = man as any;
  // (23 dic: `piel` son los atlas de objetos que solo cambiaron la textura (hornear/textura): con `__pielVieja` quedan los publicados, lisos)
  const lisos = new Set<string>((window as any).__pielVieja ? c.piel ?? [] : []);
  for (const k of ['atlas', 'rel']) for (const [n, v] of Object.entries(c[k] ?? {})) { if (k === 'atlas' && lisos.has(n)) continue; (M[k] ??= {})[n] = ['@extra/' + (v as any)[0], ...(v as any).slice(1)]; }
  for (const [k, v] of Object.entries(c)) if (k !== 'atlas' && k !== 'rel' && v && typeof v === 'object' && !Array.isArray(v)) Object.assign((M[k] ??= {}), v);
}
/** La dirección de un archivo de atlas: los de la capa de la prueba de movimiento empiezan con '@' y viven en ./mov/. */
const urlDe = (archivo: string) => (archivo.startsWith('@') ? './mov/' + archivo.slice(1) : BASE + archivo);
/**
 * Prueba de movimiento: en el modo A o B se lee la capa del modo (./mov/<modo>/manifiesto.json, mismo formato) encima de
 * la de siempre. Lo que la capa trae (héroes y cuerpos) manda; lo demás sale igual. Si la capa trae una acción, se borran
 * los rumbos finos de siempre de esa acción (no se mezclan los dos movimientos).
 */
async function capaDeModo() {
  const modo = (globalThis as { __modoAnim?: string }).__modoAnim;
  if (!man || !modo || modo === 'actual') return;
  let c: any = null;
  c = await trae(`./mov/${modo}/manifiesto.json`);
  if (!c) return;
  const M = man as any;
  // (23 dic: `piel` son los atlas de objetos que solo cambiaron la textura (hornear/textura): con `__pielVieja` quedan los publicados, lisos)
  const lisos = new Set<string>((window as any).__pielVieja ? c.piel ?? [] : []);
  for (const k of ['atlas', 'rel']) for (const [n, v] of Object.entries(c[k] ?? {})) { if (k === 'atlas' && lisos.has(n)) continue; (M[k] ??= {})[n] = ['@' + modo + '/' + (v as any)[0], ...(v as any).slice(1)]; }
  for (const k of ['h', 'm']) {
    const capa = c[k] ?? {}, base = M[k] ?? {};
    const acciones = new Set(Object.keys(capa).map((q) => q.split('/').slice(0, 2).join('/')));
    for (const q of Object.keys(base)) { const [id, acc, dir] = q.split('/'); const a0 = acc?.split('@')[0]; if ((acc?.includes('@') || /^r[\d.]+$/.test(dir ?? '')) && acciones.has(id + '/' + a0)) delete base[q]; }
    Object.assign(base, capa); M[k] = base;
  }
  for (const k of ['za', 'zb', 'pies', 'llama']) if (c[k]) Object.assign((M[k] ??= {}), c[k]); // (`llama`: dónde arde la antorcha de la ronda, render/vida_mundo.ts)
  // (modo B: las recetas y los diseños de los héroes para pintarlos en vivo con su equipo, motor/pintor_b.ts)
  if (c.recetas) (globalThis as any).__capaB = { recetas: c.recetas, disenos: c.disenos ?? {}, version: c.versionB ?? '' };
  // (el peso de los poderes, 4 dic 2026: las recetas nuevas de atacar y lanzar de los héroes, horneadas aparte con PODER_B y juntadas en
  // mov/b/poses_poder.json, van encima de las del empaque; la versión cambia para que el héroe pintado en vivo se repinte. render/poses_b.ts
  // repinta solo esas acciones del héroe de salida. `__posesViejas` lo de antes)
  if (c.recetas && modo === 'b' && !(globalThis as any).__posesViejas) {
    try { const pp = await trae('./mov/b/poses_poder.json'); if (pp) { const B = (globalThis as any).__capaB;
      for (const [cl, accs] of Object.entries(pp.recetas ?? {})) for (const [acc, rc] of Object.entries(accs as any)) if (B.recetas[cl]) B.recetas[cl][acc] = rc;
      B.version += '~p' + (pp.v ?? 1); B.poses = pp.recetas ?? {}; } } catch { /* sin poses nuevas */ }
  }
  (globalThis as any).__capaModo = { modo, h: Object.keys(c.h ?? {}).length, m: Object.keys(c.m ?? {}).length };
}
export const manifiesto = () => man!;

// Descargas: como mucho MAX_DESCARGAS a la vez, con reintentos de espera creciente.
// Si un atlas falla del todo, se borra de `cargando` y se vuelve a pedir pasado un rato
// (antes la promesa resuelta quedaba ahí y el atlas no volvía a bajar nunca: jefe sin cuerpo).
const MAX_DESCARGAS = 4;
const REINTENTOS = 5;
let activas = 0;
const cola: (() => void)[] = [];
const fallo = new Map<string, number>();
const usado = new Map<string, number>();
/** Hora del cuadro actual, para el LRU sin llamar a performance.now() en cada dibujo. */
let ahoraCuadro = 0;
export const marcarCuadro = (t: number) => { ahoraCuadro = t; };
const maxDescargas = () => (memoriaJusta() && !(window as any).__bajarViejo ? 2 : MAX_DESCARGAS);
const turno = () => new Promise<void>((ok) => { if (activas < maxDescargas()) { activas++; ok(); } else cola.push(() => { activas++; ok(); }); });
const soltarTurno = () => { activas--; const s = cola.shift(); if (s) s(); };
// Los atlas van como ImageBitmap: se decodifican UNA vez y quedan listos. Como <img>, Chrome los guarda en un caché de
// imágenes decodificadas con tope; con el relieve (color, normales y altura por atlas) una zona pasaba ese tope y Chrome
// volvía a descomprimir los WebP en cada cuadro: 900 ms de "mundo" y 9 mil llamadas en la RTX 2080 de Rick (19 nov 2026).
const aBitmap = (im: HTMLImageElement): Promise<ImageBitmap | HTMLImageElement> =>
  typeof createImageBitmap === 'function' ? createImageBitmap(im).catch(() => im) : Promise.resolve(im);
// En un PC con tarjeta gráfica de verdad cada atlas se pega UNA vez en un lienzo, que vive en la tarjeta: dibujar desde un
// ImageBitmap le costaba a Chrome entre 0,5 y 3,5 ms por cuadro y por atlas grande (lo que el medidor F3 de Rick mostraba
// arriba de todo: "drawImage pantalla <- ImageBitmap 2044x1144"); desde un lienzo de la tarjeta es una copia de textura.
// Sale punto por punto igual (el mismo dibujo, sin escalar). Si la tarjeta se reinicia, el lienzo queda vacío: se suelta
// y se vuelve a bajar (del caché del navegador). En el teléfono y el iPad queda el ImageBitmap (la memoria es justa).
// `__atlasBitmap` lo apaga, `__atlasLienzo` lo fuerza (pruebas en la nube, donde no hay tarjeta).
let lienzoAtlas: boolean | null = null;
const atlasEnLienzo = (): boolean => {
  const w = window as any; if (w.__atlasBitmap) return false; if (w.__atlasLienzo) return true;
  if (lienzoAtlas === null) lienzoAtlas = !!w.__gpu?.ok && !(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
  return lienzoAtlas;
};
const alPerder = new Set<() => void>();
/** Lo que hay que soltar si la tarjeta gráfica se reinicia (los lienzos guardados quedan vacíos). */
export const siSePierdeLaTarjeta = (f: () => void) => { alPerder.add(f); };
function aLienzo(b: ImageBitmap | HTMLImageElement, perder: () => void, leible = false): HTMLCanvasElement | ImageBitmap | HTMLImageElement {
  try {
    const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; (c as any).__rv = 0; // (`__rv`: es una lámina, no cambia; render/relieve_lote.ts la sube una vez)
    const g = c.getContext('2d'); if (!g) return b;
    g.drawImage(b, 0, 0);
    c.addEventListener('contextlost', perder);
    if (b instanceof ImageBitmap && !(leible && leerEnHilo(c, b))) b.close(); // (los cuerpos: antes de soltarlo lo lee un hilo aparte, motor/lectura.ts)
    return c;
  } catch { return b; }
}
// (27 dic 2026, Rick: «no es fluido ni en el PC») Una lámina de 2048 x 2048 son 16 MB: subirla de una vez a la tarjeta paraba uno o dos cuadros, y al llegar a un sitio nuevo son varias (con la de su relieve
// y la de su alto, tres por cada una). Entra de a franjas de 256 filas, unas pocas por cuadro, y recién se usa cuando está entera. Los mismos puntos. `__laminaEntera` lo de antes.
const FRANJA = 256; /** Con la pantalla de viaje puesta no hay nada que se trabe: ahí entran enteras y todas las que quepan (main.ts la prende y la apaga). */ export const subida = { deCorrido: false };
function enLienzo(b: ImageBitmap | HTMLImageElement, leible = false): Promise<HTMLCanvasElement | ImageBitmap | HTMLImageElement> {
  const entera = () => new Promise<any>((ok) => porTurno(() => ok(aLienzo(b, tarjetaPerdida, leible))));
  if (subida.deCorrido || (window as any).__laminaEntera || !(b instanceof ImageBitmap) || b.width * b.height < 900000) return entera();
  const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; (c as any).__rv = 0; const g = c.getContext('2d'); if (!g) return Promise.resolve(b);
  return new Promise((ok) => {
    let mal = false, hechas = 0; const n = Math.ceil(b.height / FRANJA); c.addEventListener('contextlost', () => { mal = true; tarjetaPerdida(); });
    const lista = () => { if (++hechas < n) return; if (mal) { c.width = 0; void entera().then(ok); return; } if (!(leible && leerEnHilo(c, b))) b.close(); ok(c); };
    for (let i = 0; i < n; i++) { const y = i * FRANJA, h = Math.min(FRANJA, b.height - y); porTurno(() => { createImageBitmap(b, 0, y, b.width, h).then((f) => { g.drawImage(f, 0, y); f.close(); }).catch(() => { mal = true; }).then(lista); }); }
  });
}
let perdida = false;
function tarjetaPerdida() {
  if (perdida) return; perdida = true;
  setTimeout(() => { perdida = false; }, 0);
  // los atlas en lienzo se sueltan (se vuelven a pedir al dibujar) y lo guardado por otros (trozos del piso, mapa) también
  for (const [n, im] of imgs) if (im instanceof HTMLCanvasElement) { imgs.delete(n); usado.delete(n); }
  for (const [n, r] of rels) if (r instanceof HTMLCanvasElement) rels.delete(n);
  const limpiar = (q: Cuadro) => { if (q.img instanceof HTMLCanvasElement) q.img = null; };
  for (const l of cuadros.values()) l.forEach(limpiar);
  deMetas(limpiar);
  for (const f of alPerder) f();
}
// (iPhone, 13 dic 2026: Safari cerró la página de Rick cargando la Cueva del Pastor con solo 152 MB de atlas a la vista. Con <img> y
// después createImageBitmap, cada atlas vive dos veces decodificado mientras baja (unos 34 MB), y de a 4 a la vez el pico de la carga
// pasaba los 130 MB por encima de lo que cuenta el tope. En el teléfono se decodifica de una vez desde el archivo, de a 2.
// `__bajarViejo` vuelve a lo de antes)
async function bajarDirecto(url: string): Promise<ImageBitmap | null> {
  try { const r = await fetch(url); if (!r.ok) return null; const b = await r.blob(); return await createImageBitmap(b); } catch { return null; }
}
/** (`yaBajo`: avisa apenas la lámina está bajada y descomprimida, antes de subirla a la tarjeta) */
function bajar(url: string, leible = false, relieve = false, yaBajo?: () => void): Promise<HTMLImageElement | ImageBitmap | HTMLCanvasElement | null> {
  if (memoriaJusta() && !(window as any).__bajarViejo && typeof createImageBitmap === 'function') return bajarDirecto(url).then((b) => b ?? bajarImagen(url));
  // (27 dic 2026, Rick: «no es fluido ni en el PC») En PC cada lámina bajaba con <img> y se descomprimía en el hilo del juego: 20 a 60 ms parado por cada una, y al llegar a un sitio nuevo son varias
  // seguidas. Del archivo directo la descomprime un hilo del navegador, y a la tarjeta suben de a una por cuadro. `__bajarEnElHilo` lo de antes.
  if (!(window as any).__bajarEnElHilo && !(window as any).__bajarViejo && typeof createImageBitmap === 'function') return bajarDirecto(url).then((b) => {
    if (!b) return bajarImagen(url, leible, relieve); yaBajo?.(); if (!atlasEnLienzo() || (relieve && (window as any).__loteUsa)) return b; return enLienzo(b, leible) as any; });
  return bajarImagen(url, leible, relieve);
}
/** Lo que sube a la tarjeta, de a uno por cuadro (varios si hay cola larga: en la pantalla del viaje no se nota y así no tarda). */
const porSubir: (() => void)[] = []; let subiendo = false;
function porTurno(f: () => void) { porSubir.push(f); if (!subiendo) { subiendo = true; setTimeout(subirUna, 0); } }
function subirUna() {
  const ini = performance.now(), n = subida.deCorrido ? porSubir.length : (window as any).__laminaEntera ? Math.max(1, Math.ceil(porSubir.length / 5)) : Math.min(10, Math.max(2, Math.ceil(porSubir.length / 16)));
  for (let i = 0; i < n && porSubir.length && (!subida.deCorrido || i < 1 || performance.now() - ini < 10); i++) try { porSubir.shift()!(); } catch (e) { console.warn('lámina:', e); }
  if (porSubir.length) setTimeout(subirUna, subida.deCorrido ? 0 : 14); else subiendo = false;
}
function bajarImagen(url: string, leible = false, relieve = false): Promise<HTMLImageElement | ImageBitmap | HTMLCanvasElement | null> {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => { aBitmap(im).then((b) => { if (b !== im) im.src = ''; ok(atlasEnLienzo() && !(relieve && (window as any).__loteUsa) ? (aLienzo(b, tarjetaPerdida, leible) as any) : b); }); };
    im.onerror = () => ok(null);
    im.src = url;
  });
}
/** (24 dic 2026) Lo que alguien quiso pintar y todavía no había bajado (atlas y relieves), desde que se puso en 0: con esto se sabe si un cuadro salió entero (la vuelta de las películas, main.ts). */
export const faltantes = { n: 0 };
/** El atlas de un cuerpo (héroe, gente, monstruos, bestias, jefes): de esos se leen puntos en pelea (motor/lectura.ts). */
const esCuerpo = (n: string): boolean => (esReceta(n) ? fuentesDe(n).some((a) => man!.atlas[a]?.[0].startsWith('@b/')) : !!man!.atlas[n]?.[0].startsWith('@b/') || /^[hmnbjfg]_/.test(n));
export function cargarAtlas(nombre: string): Promise<void> {
  if (imgs.has(nombre)) return Promise.resolve();
  let p = cargando.get(nombre);
  if (p) { faltantes.n++; return p; }
  const archivo = man!.atlas[nombre]?.[0];
  if (!archivo) return Promise.resolve();
  const f = fallo.get(nombre);
  if (f && performance.now() - f < 4000) return Promise.resolve(); // (lo que no existe o acaba de fallar no cuenta como faltante: no hay qué esperar)
  faltantes.n++;
  if (esReceta(nombre)) p = armarReceta(nombre, (a) => urlSuelta(a) ?? urlDe(man!.atlas[a]![0])).then(async (b) => { if (!b) { cargando.delete(nombre); console.warn('no se armó', nombre); fallo.set(nombre, performance.now()); return; } const l = atlasEnLienzo() ? ((await enLienzo(b, esCuerpo(nombre))) as any) : b; cargando.delete(nombre); imgs.set(nombre, l); usado.set(nombre, performance.now()); fallo.delete(nombre); });
  else p = (async () => {
    for (let i = 0; i < REINTENTOS; i++) {
      if (i) await new Promise((r) => setTimeout(r, 300 * 2 ** i));
      await turno(); let dado = false; const soltar = () => { if (!dado) { dado = true; soltarTurno(); } }; // (el turno es para bajar: mientras esta sube a la tarjeta de a franjas, la que sigue ya viene en camino)
      let im = await bajar(urlDe(archivo) + (i ? `?r=${i}` : ''), esCuerpo(nombre), false, soltar);
      if (im) im = (await fundirDiscos(nombre, im)) as typeof im; // (el borde de los discos de tierra, motor/discos.ts)
      soltar();
      if (im) { imgs.set(nombre, im); usado.set(nombre, performance.now()); fallo.delete(nombre); cargando.delete(nombre); return; }
    }
    console.warn('no cargó', archivo); faltaArchivo(archivo);
    fallo.set(nombre, performance.now());
    cargando.delete(nombre);
  })();
  cargando.set(nombre, p);
  return p;
}
const bytesAtlas = (n: string) => { const a = man?.atlas[n]; return a ? a[1] * a[2] * 4 : 0; };
/** Memoria de atlas decodificados en MB (aprox.). */
export const memoriaAtlas = () => { let t = 0; for (const n of imgs.keys()) t += bytesAtlas(n); return t / 1e6; };
/** (pruebas) Los atlas vivos con su peso en MB y hace cuánto se dibujaron. */
if (typeof window !== 'undefined') (window as any).__objetoMeta = (id: string, v: string) => objetoMeta(id, v); // (t4146: qué pieza pinta un punto)
if (typeof window !== 'undefined') (window as any).__atlasVivos = () => [...imgs.keys()].map((n) => [n, Math.round(bytesAtlas(n) / 1e5) / 10, Math.round(performance.now() - (usado.get(n) ?? 0))]).sort((a: any, b: any) => b[1] - a[1]);
/** Libera atlas que no están en `mantener`, del menos usado al más reciente, hasta quedar bajo el tope (MB).
 *  Lo de la zona anterior suele sobrevivir si cabe, así volver atrás no recarga nada. */
export function liberarAtlas(mantener: Set<string>, topeMB = 500, edadMs = 5000, conRel = false): string[] {
  // (teléfono, 5 dic 2026: `conRel` cuenta también los relieves de la luz avanzada, que antes no se soltaban nunca: con la luz encendida
  // en el iPhone pasaban de 1 GB. Un relieve se suelta con su atlas o cuando lleva un rato sin dibujarse. En el PC no se pasa: igual que antes)
  let total = memoriaAtlas() * 1e6 + (conRel ? memoriaRel() * 1e6 : 0);
  const tope = topeMB * 1e6;
  if (conRel) total -= soltarRelieves(mantener, tope, total, edadMs);
  if (total <= tope) return [];
  const ahora = performance.now();
  const cand = [...imgs.keys()].filter((n) => !mantener.has(n) && ahora - (usado.get(n) ?? 0) > edadMs).sort((a, b) => (usado.get(a) ?? 0) - (usado.get(b) ?? 0));
  const fuera = new Set<string>();
  for (const n of cand) { if (total <= tope) break; total -= bytesAtlas(n) + (conRel ? bytesRel(n + '_n') + bytesRel(n + '_h') : 0); fuera.add(n); }
  return echar(fuera, conRel);
}
/** Pasa por todos los cuadros de las piezas del mapa que alguien puede tener (las sueltas, las de la zona y las de las zonas de antes). */
function deMetas(f: (q: Cuadro) => void) { const m = (o: ObjMeta) => { o.f.forEach(f); o.caras?.forEach(f); }; for (const o of objetos.values()) m(o); for (const z of laminas.values()) for (const o of z.metas.values()) m(o); }
function echar(fuera: Set<string>, conRel: boolean): string[] {
  if (!fuera.size) return [];
  if (conRel) for (const n of fuera) { soltarRel(n + '_n'); soltarRel(n + '_h'); }
  for (const n of fuera) { const im = imgs.get(n); imgs.delete(n); usado.delete(n); if (im instanceof HTMLImageElement) im.src = ''; else if (im instanceof HTMLCanvasElement) im.width = im.height = 0; else (im as ImageBitmap)?.close?.(); }
  // los cuadros guardan la imagen: soltarla para que se pueda recoger y se vuelva a pedir al dibujar
  const limpiar = (q: Cuadro) => { if (q.img && fuera.has(q.atlas)) q.img = null; };
  for (const l of cuadros.values()) l.forEach(limpiar);
  deMetas(limpiar);
  return [...fuera];
}
/**
 * (24 dic 2026) En el PC no se cuida la memoria, pero un cuerpo grande por rumbos (motor/cuerpos_grandes.ts) va juntando los de todos los lados hacia
 * donde miró: si entre todos pasan del tope, los que llevan rato sin dibujarse se sueltan (vuelven a armarse si hacen falta).
 */
export function soltarGrandes(topeMB = 700, edadMs = 12000): string[] {
  let total = 0; const L: string[] = []; for (const n of imgs.keys()) if (esReceta(n) && !esLamina(n)) { L.push(n); total += bytesAtlas(n) + bytesRel(n + '_n') + bytesRel(n + '_h'); }
  const tope = topeMB * 1e6; if (total <= tope) return []; const ahora = performance.now(), fuera = new Set<string>();
  for (const n of L.filter((n) => ahora - (usado.get(n) ?? 0) > edadMs).sort((a, b) => (usado.get(a) ?? 0) - (usado.get(b) ?? 0))) { if (total <= tope) break; total -= bytesAtlas(n) + bytesRel(n + '_n') + bytesRel(n + '_h'); fuera.add(n); }
  return echar(fuera, true);
}
/** Pide atlas en segundo plano (p. ej. el jefe de la zona siguiente). */
export function precargar(nombres: Iterable<string>) { for (const n of nombres) if (!imgs.has(n)) cargarAtlas(n); }
export const atlasListo = (n: string) => imgs.has(n);
/** (24 dic 2026, las películas en el teléfono) Baja unos atlas al caché del navegador SIN abrirlos (abierto un atlas son 17 MB, su archivo uno o dos): cuando hagan falta, tenerlos es cosa de un instante. De a uno. */
export async function traerSinAbrir(nombres: Iterable<string>, sigue: () => boolean) {
  const ya = new Set<string>(); // (uno por rumbo de un cuerpo grande no es un archivo: se traen los atlas de donde se recorta)
  for (const n of nombres) for (const q of esReceta(n) ? fuentesDe(n) : [n]) { if (!sigue()) return; const a = imgs.has(n) || cargando.has(n) || ya.has(q) ? null : urlSuelta(q) ?? man?.atlas[q]?.[0]; if (!a || a[0] === '#') continue; ya.add(q); try { const r = await fetch(q.startsWith('pz/') ? a : urlDe(a)); if (r.ok) await r.arrayBuffer(); } catch { /* se pide otra vez al dibujarlo */ } }
}
/** (tanda 4) Lo que se quiere tener a mano aunque no se dibuje (los atlas del jefe que se acerca): cuenta como usado ahora, así el cuidado de la memoria del táctil no lo suelta. */
export function tenerAMano(nombres: Iterable<string>) { const t = performance.now(); for (const n of nombres) { if (!imgs.has(n)) { const f = faltantes.n; cargarAtlas(n); faltantes.n = f; /* (nadie lo está pintando todavía) */ } else usado.set(n, t); } }
export async function asegurar(nombres: Iterable<string>, progreso?: (h: number, t: number) => void) {
  const ns = [...new Set(nombres)].filter((n) => !imgs.has(n)); if (!progreso) { await Promise.all(ns.map((n) => cargarAtlas(n))); return; }
  // (una lámina pesa en la barra lo que pesan los atlas de donde se recorta, y avanza con cada uno)
  const peso = new Map(ns.map((n) => [n, esReceta(n) ? Math.max(1, fuentesDe(n).length) : 1])), total = [...peso.values()].reduce((a, b) => a + b, 0), listos = new Set<string>(), dice = () => { let h = 0; for (const [n, p] of peso) h += listos.has(n) ? p : p * avanceDe(n); progreso(h, total); };
  dice(); const reloj = setInterval(dice, 90); try { await Promise.all(ns.map((n) => cargarAtlas(n).then(() => { listos.add(n); dice(); }))); } finally { clearInterval(reloj); }
}

function lista(grupo: 'h' | 'm' | 'p' | 'i' | 'r' | 'sel', clave: string): Cuadro[] {
  const k = grupo + ':' + clave;
  let c = cuadros.get(k);
  if (!c) { const raw = (man as any)?.[grupo]?.[clave]; c = raw ? raw.map(aCuadro) : []; cuadros.set(k, c!); }
  return c!;
}
/**
 * El paso fino horneado del héroe con su equipo de salida (rumbo k de 16, o 'k~' los medios cuadros). Solo si sus
 * atlas ya bajaron: si no, los pide y devuelve null (el héroe sigue en sus 8 rumbos un instante, no desaparece).
 */
export function cuadrosHeroeFinos(clase: string, acc: string, k: number | string): Cuadro[] | null {
  const fs = lista('h', `${clase}/${acc}@${k}`); if (!fs.length) return null;
  let listo = true; for (const q of fs) if (!q.img && !imgs.has(q.atlas)) { listo = false; void cargarAtlas(q.atlas); }
  return listo ? fs : null;
}
export const hayFinosHorneados = (clase: string) => lista('h', `${clase}/caminar@1`).length > 0;
export const cuadrosHeroe = (clase: string, acc: string, dir: string) => lista('h', `${clase}/${acc}/${dir}`);
/** (hornear2, 5 dic 2026) Los humanoides del B que ahora corren con su carrera propia (32 cuadros por ciclo). `__correrCaminando` vuelve a
 *  lo de antes: corren con su andar (sin cuadros de correr, el juego toma los de caminar). */
const CORRER_B_NUEVO = new Set('ogro,trol_pantano,gigante_helado,carcelero,hombre_cienaga,jefe_ozmaren,jefe_verdugo,jefe_rey_escarcha,demonio_alado,bandido,saqueador,desollado,satiro,guardia_corrupto,escarchado,ballestero_oscuro,chacal,caballero_abismo,caballero_muerto,jefe_rey_sin_sombra,esqueleto,esqueleto_arquero,marinero_percebe,monja_hueca,sin_rostro,cultista,sacerdote_caido,vesperio,hechicera_sangre,lich,brujo_diablillo,bruja,penitente,espectro,aparecida,segador,caballero_espectral,jefe_abadesa'.split(','));
export const cuadrosMonstruo = (id: string, acc: string, dir: string) => (acc === 'correr' && (globalThis as any).__correrCaminando && CORRER_B_NUEVO.has(id) && id !== 'chacal' ? [] : lista('m', `${id}/${acc}/${dir}`));
export const cuadrosPiso = (id: string, v: number) => lista('p', `${id}|${v}`);
/** Pisos cuya textura se repite cada dos baldosas (ver pisos.ts de la Forja): la variante sale de la posición de la baldosa. */
const PISO_DOBLE = new Set(['a1_hojarasca', 'a1_paja', 'a1_roida', 'a1_roca_honda', 'a1_claustro', 'a1_brasa_caida', 'a5_ceniza', 'a5_basalto', 'a5_vacio_piedra', 'a5_hierro', 'a5_herida', 'a5_brasa_viva', 'a4_nieve_pizarra', 'a4_hielo_glaciar', 'a4_socavon', 'a4_veta_madre', 'a4_losas_tumulo', 'a4_grieta_hielo', 'a4_escarcha_roca', 'a4_tablas_heladas', 'a3_hojarasca', 'a3_agua_negra', 'a3_lodo', 'a3_cueva_agua', 'a3_telarana', 'a3_mosaico', 'a3_escalones', 'a3_carne', 'pasto', 'pasto_seco', 'tierra', 'empedrado', 'lajas', 'lajas_musgo', 'baldosa_catedral', 'madera', 'cueva', 'arena', 'arenisca', 'ladrillo_cloaca', 'nieve', 'hielo', 'selva', 'hueso', 'tierra_infierno',
  // los del acto 2 (catalogo/acto2_pisos.ts)
  'a2_arena_duna', 'a2_barro_seco', 'a2_barro_orilla', 'a2_losa_calle', 'a2_losa_pozo', 'a2_agua_negra', 'a2_losa_sol', 'a2_losa_rey', 'a2_losa_dormidos', 'a2_cueva_quitina',
  'a6_arena_gris', 'a6_coral', 'a6_adoquin', 'a6_plaza', 'a6_agua_cripta', 'a6_tablas', 'a6_piedra_faro',
  'a7_astros', 'a7_relicario', 'a7_peldanos', 'a7_sed', 'a7_ceniza_marmol', 'a7_musgo_oro', 'a7_oro_losas', 'a7_losas_ceniza']);
export const variantePiso = (id: string, v: number, bx: number, by: number) => (PISO_DOBLE.has(id) ? (bx & 1) + 2 * (by & 1) + 4 * (v & 1) : v);
/** Retrato grande de la clase en su pose de presentación (nivel 0 novato, 2 leyenda). */
/** Alto en pixeles del héroe de la presentación (horneado a 2,25 veces el del juego): se dibuja a puntos enteros. */
export const RETRATO_ALTO = 225;
export const cuadrosRetrato = (id: string, nivel: number) => lista('r', `${id}/${nivel}`);
/** Presentación de la selección de personaje (grupo 'sel' de la Forja): 48 cuadros, los 12 primeros son la entrada. */
export const cuadrosSel = (id: string, nivel: number) => lista('sel', `${id}/${nivel}`);
export const metaSel = (): { cuadros: number; entrada: number; fps: number; escala: number } | null => (man as any)?.selm ?? null;
export const cuadrosIcono = (id: string) => lista('i', id);
export function objetoMeta(id: string, v: string): ObjMeta | null {
  const k = `${id}|${v}`;
  let o = objetos.get(k);
  if (o) return o;
  const raw = man?.o[k];
  if (!raw) return null;
  o = conLaminas() ? suelta(k, raw) : metaDe(raw, aCuadro);
  objetos.set(k, o);
  return o;
}
const metaDe = (raw: any, c: (e: any[]) => Cuadro): ObjMeta => { const o = { ...raw, f: raw.f.map(c) } as ObjMeta; if (raw.caras) o.caras = raw.caras.map(c); return o; };

// ------------------------------------------------------------------ la lámina de la zona
/**
 * (24 dic 2026) Las piezas del mapa vienen regadas: una zona usa unas cien, que viven en veinte o treinta atlas de 2048. Eran unos 200 MB abiertos en cada zona (más el doble
 * con sus relieves) para pintar 10, y cada atlas que entra a la tarjeta es un tirón. Al entrar a una zona sus piezas se juntan en una o dos láminas propias (`laminaZona`), y la que
 * aparece después (un cofre que se abre, un arma en el piso) lleva la suya, chica (`suelta`). Las arma el obrero de motor/cuerpos_grandes.ts recortando de los atlas de siempre:
 * no hay archivos nuevos y cada cuadro es punto por punto el de antes. `__laminasViejas` (antes de cargar) los atlas enteros.
 */
export const conLaminas = () => !!man && !(globalThis as any).__laminasViejas && typeof createImageBitmap === 'function' && typeof document !== 'undefined';
interface Lamina { metas: Map<string, ObjMeta>; n: number }
const laminas = new Map<string, Lamina>(); let laminaViva = '';
const rectos = (k: string): any[][] => { const r = (man as any).o[k]; return r.caras ? [...r.f, ...r.caras] : r.f; };
/** Junta unas piezas en láminas nuevas y devuelve cómo queda cada una. */
function empacar(claves: string[], nombre: (i: number) => string): Map<string, ObjMeta> {
  const L: any[][] = [], de = new Map<string, number>(), id = (e: any[]) => e[0] + ',' + e[1] + ',' + e[2] + ',' + e[3] + ',' + e[4];
  for (const k of claves) for (const e of rectos(k)) { const q = id(e); if (!de.has(q)) { de.set(q, L.length); L.push(e); } }
  const en = juntarEnLaminas(man, L, nombre), out = new Map<string, ObjMeta>();
  for (const k of claves) out.set(k, metaDe((man as any).o[k], (e) => { const [n, x, y] = en[de.get(id(e))!]!; return aCuadro([n, x, y, ...e.slice(3)]); }));
  return out;
}
/** Una pieza que no está en la lámina de la zona: la suya propia, si con eso se ahorra más de la mitad de sus atlas (y si esos atlas no están ya abiertos). */
function suelta(k: string, raw: any): ObjMeta {
  let usa = 0, pesa = 0; const at = new Set<string>(); for (const e of rectos(k)) { usa += e[3] * e[4]; at.add(e[0]); }
  let abiertos = true; for (const a of at) { const v = man!.atlas[a]; if (!v || v[0] === '#') return metaDe(raw, aCuadro); pesa += v[1] * v[2]; if (!imgs.has(a) && !cargando.has(a)) abiertos = false; }
  return abiertos || (usa > pesa * 0.5 && !rectos(k).every((e: any[]) => enSuelta(e[0], e[1], e[2]))) ? metaDe(raw, aCuadro) : empacar([k], (i) => `u~${k}~${i}`).get(k)!;
}
/** Al entrar a una zona: sus piezas (`claves` del manifiesto) quedan en su lámina. Devuelve los atlas que hay que tener. Volver a una zona usa la misma. */
export function laminaZona(zona: string, claves: Iterable<string>): Set<string> {
  const ks = [...new Set(claves)].filter((k) => (man as any).o[k]), s = new Set<string>(); let z = laminas.get(zona); if (!z) laminas.set(zona, (z = { metas: new Map(), n: 0 }));
  const faltan = ks.filter((k) => !z!.metas.has(k)); if (faltan.length) { const n0 = z.n; for (const [k, m] of empacar(faltan, (i) => { z!.n = Math.max(z!.n, n0 + i + 1); return `z~${zona}~${n0 + i}`; })) z.metas.set(k, m); }
  if (laminaViva && laminaViva !== zona) { const v = laminas.get(laminaViva); if (v) for (const [k, m] of v.metas) if (objetos.get(k) === m) objetos.delete(k); } laminaViva = zona;
  for (const k of ks) { const m = z.metas.get(k)!; objetos.set(k, m); for (const q of m.f) s.add(q.atlas); if (m.caras) for (const q of m.caras) s.add(q.atlas); }
  return s;
}
/** Lo que pinta una película: lo que no esté ya en la lámina de la zona se junta en una de la película, sin tocar lo demás. Devuelve los atlas de todo. */
export function laminaExtra(nombre: string, claves: Iterable<string>): Set<string> {
  const ks = [...new Set(claves)].filter((k) => (man as any).o[k]), v = laminas.get(laminaViva), puestas = (k: string) => v?.metas.get(k) === objetos.get(k) && objetos.has(k), n = 'x-' + nombre, z = laminas.get(n) ?? { metas: new Map<string, ObjMeta>(), n: 0 }; laminas.set(n, z);
  const faltan = ks.filter((k) => !puestas(k) && !z.metas.has(k)); if (faltan.length) { const n0 = z.n; for (const [k, m] of empacar(faltan, (i) => { z.n = Math.max(z.n, n0 + i + 1); return `z~${n}~${n0 + i}`; })) z.metas.set(k, m); }
  const s = new Set<string>(); for (const k of ks) { if (!puestas(k)) objetos.set(k, z.metas.get(k)!); const m = objetos.get(k)!; for (const q of m.f) s.add(q.atlas); if (m.caras) for (const q of m.caras) s.add(q.atlas); } return s;
}
/** Las láminas de la zona donde se está (el cuidado de la memoria no las suelta: volver a armarlas pide veinte atlas). */
export function laminasVivas(): Set<string> { const s = new Set<string>(), z = laminas.get(laminaViva); if (z) for (let i = 0; i < z.n; i++) s.add(`z~${laminaViva}~${i}`); return s; }
/** La cara que le toca a esta pieza en su sitio (`caras` del manifiesto): siempre la misma en el mismo punto, y según el acto. `__unaCara` la primera en todas partes. */
export function caraDe(m: ObjMeta, o: { cx: number; cy: number }, zona: string, paso = 0): Cuadro {
  const c = m.caras, cn = m.cn ?? 1; if (!c || (globalThis as any).__unaCara) return m.f[paso % m.f.length]; const nc = c.length / cn; const acto = zona[0] === 'a' ? zona[1] : '1', q = m.porActo; let L: number[] | null = q ? q[acto] ?? null : null;
  if (q && !L) { const fuera = new Set(Object.values(q).flat()); L = Array.from({ length: nc }, (_, i) => i).filter((i) => !fuera.has(i)); }
  const h = Math.sin(o.cx * 12.9898 + o.cy * 78.233 + 4.7) * 43758.5453, u = h - Math.floor(h); return c[(L ? L[Math.floor(u * L.length)] : Math.floor(u * nc)) * cn + (paso % cn)];
}
/** Atlas que usa una lista de claves. */
export function atlasDe(grupo: 'h' | 'm' | 'p' | 'o' | 'i' | 'w', claves: string[]): Set<string> {
  const s = new Set<string>();
  const g = (man as any)?.[grupo] ?? {};
  for (const k of claves) {
    const v = g[k]; if (!v) continue;
    if (grupo === 'o' && conLaminas()) { const i = k.indexOf('|'), m = objetoMeta(k.slice(0, i), k.slice(i + 1)); if (m) { for (const q of m.f) s.add(q.atlas); if (m.caras) for (const q of m.caras) s.add(q.atlas); } continue; }
    const fs = grupo === 'o' ? v.f : v;
    for (const e of fs) s.add(e[0]);
  }
  return s;
}
/** Todas las claves de un grupo que empiezan con un prefijo (p. ej. 'zombi/'). */
export function clavesCon(grupo: 'h' | 'm' | 'p' | 'o' | 'i' | 'w', prefijo: string): string[] {
  return Object.keys((man as any)?.[grupo] ?? {}).filter((k) => k.startsWith(prefijo));
}

/** Dibuja un cuadro con el ancla en (x, y). Devuelve si se pudo (el atlas puede estar bajando). */
// ---------------- laboratorio de luz: los atlas gemelos de relieve (_n) y alto (_h), y el gancho que los dibuja en paralelo
const rels = new Map<string, ImageBitmap | HTMLImageElement | HTMLCanvasElement | 'bajando' | null>();
/** La imagen de un atlas de relieve si ya está bajada (la pide la primera vez). */
/** Hay atlas o relieves bajando o decodificándose (la guardia de la luz no cuenta esos cuadros). */
export const bajandoAlgo = () => cargando.size > 0 || [...rels.values()].some((r) => r === 'bajando');
export const relBajando = (nombre: string) => rels.get(nombre) === 'bajando';
/** Memoria de los relieves decodificados en MB (aprox.; pruebas de memoria del teléfono, t3010). */
export const memoriaRel = () => { let t = 0; for (const r of rels.values()) if (r && r !== 'bajando') t += (r as any).width * (r as any).height * 4; return t / 1e6; };
const relUsado = new Map<string, number>();
const bytesRel = (n: string) => { const r = rels.get(n); return r && r !== 'bajando' ? (r as any).width * (r as any).height * 4 : 0; };
function soltarRel(n: string) { const r = rels.get(n); if (!r || r === 'bajando') return; rels.delete(n); relUsado.delete(n); if (r instanceof HTMLImageElement) r.src = ''; else if (r instanceof HTMLCanvasElement) r.width = r.height = 0; else (r as ImageBitmap).close?.(); }
/** (teléfono) Suelta los relieves sin su atlas de color, y los que llevan `edadMs` sin dibujarse si todavía se pasa del tope. Devuelve lo soltado (bytes). */
function soltarRelieves(mantener: Set<string>, tope: number, total: number, edadMs: number): number {
  let fuera = 0; const ahora = performance.now();
  for (const n of [...rels.keys()]) { const a = n.slice(0, -2); if (!imgs.has(a) && !cargando.has(a) && !mantener.has(a)) { fuera += bytesRel(n); soltarRel(n); } }
  if (total - fuera <= tope) return fuera;
  const cand = [...rels.keys()].filter((n) => bytesRel(n) && !mantener.has(n.slice(0, -2)) && ahora - (relUsado.get(n) ?? 0) > edadMs).sort((a, b) => (relUsado.get(a) ?? 0) - (relUsado.get(b) ?? 0));
  for (const n of cand) { if (total - fuera <= tope) break; fuera += bytesRel(n); soltarRel(n); }
  return fuera;
}
/** (27 dic 2026, Rick: «no es fluido ni en el PC») En el PC los relieves no se soltaban nunca: cada sitio nuevo sumaba unos 100 MB y una partida larga pasaba de varios GB, con el navegador entero apretado.
 *  Lo de los sitios de antes que lleva rato sin dibujarse se suelta cuando entre todos pasan del tope (si vuelven a hacer falta, bajan del caché). `__relSinPoda` lo de antes. */
export function podarRelieves(mantener: Set<string>, topeMB: number, edadMs: number): number { if ((window as any).__relSinPoda) return 0; const t = memoriaRel() * 1e6; return t > topeMB * 1e6 ? soltarRelieves(mantener, topeMB * 1e6, t, edadMs) : 0; }
let uso = 0, usoDe = -1;
export function relDe(nombre: string): ImageBitmap | HTMLImageElement | HTMLCanvasElement | null {
  relUsado.set(nombre, ahoraCuadro);
  const r = rels.get(nombre); if (r === 'bajando') faltantes.n++; if (r !== undefined) return r === 'bajando' ? null : r;
  const a = (man as any)?.rel?.[nombre]; if (!a) { rels.set(nombre, null); return null; }
  // (iPhone, 7 dic 2026: el páramo se cerró con 372 MB de atlas y 308 de relieves. Lo que está en pantalla no se puede soltar, así que el
  // tope no alcanzaba: en el teléfono un relieve nuevo no se baja si con él se pasa del tope; ese sprite va con la luz de siempre.
  // No se anota como nulo: se vuelve a probar cuando haya sitio. `__relSinTope` lo de antes)
  // (27 dic 2026: con el tope lleno esta cuenta se hacía entera por cada pieza dibujada, en cada cuadro: casi un quinto del tiempo del juego en el teléfono. Se saca una vez por cuadro)
  if (memoriaJusta() && !(globalThis as any).__relSinTope) {
    if (usoDe !== ahoraCuadro) { usoDe = ahoraCuadro; let pend = 0; for (const [n, r] of rels) if (r === 'bajando') pend += bytesAtlas(n.slice(0, -2)); uso = memoriaAtlas() * 1e6 + memoriaRel() * 1e6 + pend; }
    const mas = bytesAtlas(nombre.slice(0, -2)); if (uso + mas > topeImagenes() * 1e6) return null; uso += mas;
  }
  rels.set(nombre, 'bajando'); void (esReceta(nombre) ? armarReceta(nombre, (q) => urlDe((man as any).rel[q][0])).then((b) => (b && atlasEnLienzo() && !(window as any).__loteUsa ? (enLienzo(b) as any) : b)) : bajar(urlDe(a[0]), false, true)).then((b) => { if (b) rels.set(nombre, b); else rels.delete(nombre); }); return null;
}
let gancho: ((c: CanvasRenderingContext2D, q: Cuadro, im: CanvasImageSource, x: number, y: number, escala: number) => void) | null = null;
export const fijarGanchoRelieve = (f: typeof gancho) => { gancho = f; };
/** El relieve de un cuadro sin pintar su color (lo que se pintó aparte, como la pieza recortada alrededor del héroe). */
export function relieveDe(c: CanvasRenderingContext2D, q: Cuadro, x: number, y: number) { const im = imagenViva(q); if (gancho && im) gancho(c, q, im, x, y, 1); }
/** La imagen del cuadro si su atlas ya bajó (sin pedirlo): para leerlo o armar una copia antes de dibujarlo. */
export function imgDe(q: Cuadro): CanvasImageSource | null { return imagenViva(q); }
// (11 dic 2026, revisión jugando en el teléfono: el cuidado de la memoria cierra el ImageBitmap de un atlas y limpia los cuadros que
//  conoce, pero copias de cuadros guardadas en otros lados (el modo B, los rumbos finos, las sombras) seguían con la imagen cerrada:
//  "The image source is detached" cortaba el cuadro entero. Un ImageBitmap cerrado mide 0: si es así se suelta y se vuelve a pedir.
//  `__atlasCerradoViejo` lo de antes)
const cerrado = (im: unknown): boolean => (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap || im instanceof HTMLCanvasElement) && (im as ImageBitmap).width === 0 && !(window as any).__atlasCerradoViejo;
/** La imagen del cuadro si sigue viva (si el atlas se soltó, la suelta del cuadro y la vuelve a pedir). */
export function imagenViva(q: Cuadro): CanvasImageSource | null {
  if (q.img && cerrado(q.img)) q.img = null;
  if (!q.img) { const im = imgs.get(q.atlas) ?? null; if (im && cerrado(im)) { imgs.delete(q.atlas); usado.delete(q.atlas); return null; } q.img = im; }
  return q.img;
}
export function dibujar(c: CanvasRenderingContext2D, q: Cuadro | undefined, x: number, y: number, escala = 1): boolean {
  if (!q) return false;
  if (q.img && cerrado(q.img)) q.img = null;
  let im = q.img;
  if (!im) { im = imgs.get(q.atlas) ?? null; if (!im) { cargarAtlas(q.atlas); return false; } q.img = im; }
  usado.set(q.atlas, ahoraCuadro);
  if (escala === 1) c.drawImage(im, q.x, q.y, q.w, q.h, Math.round(x - q.ax), Math.round(y - q.ay), q.w, q.h);
  else c.drawImage(im, q.x, q.y, q.w, q.h, x - q.ax * escala, y - q.ay * escala, q.w * escala, q.h * escala);
  if (gancho) gancho(c, q, im, x, y, escala);
  return true;
}

// lienzo de trabajo para teñir sprites (golpe, hielo, veneno, campeones)
import { fundirDiscos } from './discos';
import { memoriaJusta, topeImagenes } from './memoria_tactil';
import { partirGrandes, esReceta, faltaArchivo, armarReceta, fuentesDe, juntarEnLaminas, esLamina, avanceDe, ponerSueltas, enSuelta, urlSuelta } from './cuerpos_grandes';
import { lienzoTrabajo } from './lienzos';
import { leerEnHilo } from './lectura';
/** Quien guarda los cuerpos teñidos (render/guardado_luz.ts se anota solo). */
let guardaTinte: ((q: Cuadro, k: number, pinta: (c: CanvasRenderingContext2D) => boolean) => HTMLCanvasElement | null) | null = null;
export const conGuardaTinte = (f: NonNullable<typeof guardaTinte>) => { guardaTinte = f; };
export function dibujarTenido(c: CanvasRenderingContext2D, q: Cuadro | undefined, x: number, y: number, color: string, k: number, escala = 1): boolean {
  if (!q) return false;
  if (q.img && cerrado(q.img)) q.img = null;
  let im = q.img;
  if (!im) { im = imgs.get(q.atlas) ?? null; if (!im) { cargarAtlas(q.atlas); return false; } q.img = im; }
  usado.set(q.atlas, ahoraCuadro);
  // (27 dic 2026) el teñido de un estado (veneno, frío, la mejora de un campeón) es el mismo mientras dura el dibujo del cuerpo: se guarda con su color y su fuerza en treintaidosavos (render/guardado_luz.ts)
  const cl = guardaTinte && color.length === 7 && color.charCodeAt(0) === 35 ? parseInt(color.slice(1), 16) : NaN, k32 = cl === cl ? Math.round(k * 32) : 0, fu = cl === cl ? k32 / 32 : k, im2 = im;
  const tinta = (tctx: CanvasRenderingContext2D) => { tctx.globalCompositeOperation = 'copy'; tctx.drawImage(im2, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); tctx.globalCompositeOperation = 'source-atop'; tctx.globalAlpha = fu; tctx.fillStyle = color; tctx.fillRect(0, 0, q.w, q.h); tctx.globalAlpha = 1; tctx.globalCompositeOperation = 'source-over'; return true; };
  let tmp = cl === cl ? guardaTinte!(q, 5 * 4294967296 + cl * 64 + k32, tinta) : null; if (!tmp) { const t = lienzoTrabajo(q.w, q.h); tinta(t.c); tmp = t.cv; } // (uno distinto cada vez: ver motor/lienzos.ts)
  c.drawImage(tmp, 0, 0, q.w, q.h, x - q.ax * escala, y - q.ay * escala, q.w * escala, q.h * escala);
  if (gancho) gancho(c, { ...q, atlas: '' }, im, x - 1e-6, y, escala === 1 ? 1.000001 : escala);
  return true;
}
/** La silueta del cuadro de un color en un lienzo de la rueda (sin pintarla): para el canto de color de las mejoras. */
export function siluetaCuadro(q: Cuadro | undefined, color: string): HTMLCanvasElement | null {
  if (!q) return null;
  if (q.img && cerrado(q.img)) q.img = null;
  let im = q.img;
  if (!im) { im = imgs.get(q.atlas) ?? null; if (!im) return null; q.img = im; }
  const { cv, c } = lienzoTrabajo(q.w, q.h);
  c.globalCompositeOperation = 'copy'; c.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = color; c.fillRect(0, 0, q.w, q.h); c.globalCompositeOperation = 'source-over';
  return cv;
}
/** Silueta para sombras y fantasmas: todo el sprite de un color. */
export function dibujarSilueta(c: CanvasRenderingContext2D, q: Cuadro | undefined, x: number, y: number, color: string, escala = 1): boolean {
  return dibujarTenido(c, q, x, y, color, 1, escala);
}
/** (pruebas, t5100) lo que hace falta para mirar los atlas desde la página. */
if (typeof window !== 'undefined') (window as any).__assets = { cuadrosMonstruo, cargarAtlas, imagenDe, relDe, memoriaAtlas, memoriaRel, manifiesto, objetoMeta, laminas: () => [...laminas].map(([k, z]) => [k, z.metas.size, z.n]), viva: () => laminaViva }, (window as any).__enLamina = (k: string) => laminas.get(laminaViva)?.metas.has(k);
