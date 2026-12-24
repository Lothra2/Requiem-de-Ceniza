// Los cuadros del héroe que se pintan aparte y lo que se hace con ellos (flojo del héroe, 30 nov 2026). Antes vivían en
// render/heroe_vivo.ts y quedaban tres huecos: la muerte con intermedios se pintaba solo en el rumbo en que miraba el héroe
// cuando la vida bajaba de la mitad (si caía mirando a otro lado, los 8 cuadros de siempre a saltos), se repintaba al recargar,
// y la primera vez con un aspecto propio se veía el héroe horneado de la clase (otra barba, otro cuerpo) mientras se pintaba.
//
// - **La muerte en los 8 rumbos** (`precalentarMorir`, `__morirSinPrecalentar`): apenas el pintor de siempre termina, se pinta
//   la caída con intermedios en cada rumbo, de a uno, el que mira primero y después los de al lado, en un obrero aparte (nunca a
//   la vez que el pintor del mundo). Se guarda en su propia IndexedDB (`marca_vivo`, la del pintor poda): la segunda vez sale de
//   ahí. Si aun así falta el rumbo al morir: el rumbo de al lado ya pintado (45°) y si no, los intermedios se arman de las 8
//   claves que se ven (`intermedio` de motor/intermedio.ts, el mismo de la vigilia: cada punto sigue su movimiento, pixel
//   entero) en un obrero, y mientras llega va la clave de al lado. Nunca a saltos de 8.
// - **El héroe que no miente** (`sinMentira`, `__heroeMiente`): si el héroe tiene aspecto propio y lo que se va a ver es de otro
//   cuerpo (lo horneado de la clase o el último héroe pintado de la clase), va lo suyo de ese rumbo si ya está pintado, y si no,
//   su silueta oscura con un canto de brasa (`silueta`): nunca otra barba ni otro cuerpo con su ropa.
// - **El cansado respira** (`respirar`, `__respiroViejo`): con poca vida los hombros y la cabeza suben y bajan uno o dos puntos
//   del cuadro (las filas de arriba del pecho, del esqueleto), sin repintar: una copia del cuadro corrida, una vez por cuadro.
import type { Juego, Ent } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { cuadrosHeroe, relDe, siluetaCuadro, cargarAtlas } from '../motor/assets';
let vacioCv: HTMLCanvasElement | null = null;
const vacio = () => (vacioCv ??= document.createElement('canvas'));
import { pintarSuelto, progresoPintura, cuadrosVivos, cuadrosDeFirma } from '../motor/pintor';
import { cuerpoDe, equipoVisual, firmaVisual } from '../juego/heroe';
import { GESTO_CUADROS } from '../../../src/engine/gotico/figura';
import Obrero from '../motor/pintor.worker.ts?worker&inline';
import { anotarMeta, partesDe, cuadrosClase, type MetaCuadro } from './partes_heroe';
import { pisadaHeroe } from './ambiente';
import { vivo, heroeVivo } from '../juego/heroe_vivo';

const W_ = () => window as any;
const VER = 'p' + __PINTOR__;
/** Cuadros de muerte con intermedios: 22 (como los enemigos), sobre las 8 claves del motor. */
export const MORIR_N = 22;
const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const firmaDe = (j: Juego) => (j as any).firma ?? firmaVisual(j.heroe.d);

// ------------------------------------------------------------------ IndexedDB propia
let dbP: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  return (dbP ??= new Promise((ok) => {
    const t = setTimeout(() => ok(null), 1200);
    try { const r = indexedDB.open('marca_vivo', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => { clearTimeout(t); ok(r.result); }; r.onerror = () => { clearTimeout(t); ok(null); }; r.onblocked = () => { clearTimeout(t); ok(null); }; } catch { clearTimeout(t); ok(null); }
  }));
}
async function leer(k: string): Promise<any[] | null> {
  const d = await db(); if (!d) return null;
  return new Promise((ok) => { const tt = setTimeout(() => ok(null), 1500); try { const q = d.transaction('c').objectStore('c').get(k); q.onsuccess = () => { clearTimeout(tt); ok(q.result ?? null); }; q.onerror = () => { clearTimeout(tt); ok(null); }; } catch { clearTimeout(tt); ok(null); } });
}
async function escribir(k: string, v: any[]) {
  const d = await db(); if (!d) return;
  // (los últimos 40: ocho rumbos de morir y unos gestos por cada uno de los últimos héroes o equipos)
  try { const st = d.transaction('c', 'readwrite').objectStore('c'); st.put(v, k); const ks = st.getAllKeys(); ks.onsuccess = () => { const all = (ks.result as string[]).filter((x) => x !== k); if (all.length > 39) for (const x of all.slice(0, all.length - 39)) st.delete(x); }; } catch { /* sin espacio */ }
}
let lector: CanvasRenderingContext2D | null = null;
function datos(im: CanvasImageSource | undefined | null, x: number, y: number, w: number, h: number): Uint8ClampedArray | undefined {
  if (!im) return undefined;
  if (!lector) lector = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const c = lector.canvas; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  try { lector.globalCompositeOperation = 'copy'; lector.drawImage(im, x, y, w, h, 0, 0, w, h); return new Uint8ClampedArray(lector.getImageData(0, 0, w, h).data); } catch { return undefined; }
}
const lienzo = (d: Uint8ClampedArray, w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(d), w, h), 0, 0); return c; };
const aCrudo = (q: Cuadro) => ({ w: q.w, h: q.h, ax: q.ax, ay: q.ay, hoja: q.hoja, data: datos(q.img, q.x, q.y, q.w, q.h), rel: q.rel ? datos(q.rel, 0, 0, q.w, q.h) : undefined, alt: q.alt ? datos(q.alt, 0, 0, q.w, q.h) : undefined });
const deCrudo = (r: any): Cuadro => ({ img: lienzo(r.data, r.w, r.h), atlas: '', x: 0, y: 0, w: r.w, h: r.h, ax: r.ax, ay: r.ay, hoja: r.hoja, rel: r.rel ? lienzo(r.rel, r.w, r.h) : undefined, alt: r.alt ? lienzo(r.alt, r.w, r.h) : undefined });

// ------------------------------------------------------------------ pintados aparte: el gesto y la muerte lenta
const pintados = new Map<string, Cuadro[] | 'pintando' | null>();
export const medidas = { pedidos: 0, deIdb: 0, pintados: 0, msUlt: 0, msTotal: 0 };
const claveDe = (clase: string, firma: string, acc: string, dir: string) => `${clase}|${firma}|${acc}|${dir}${acc === 'gesto' && W_().__gestoSutil ? '|sutil' : ''}`;
/** Lo pintado de esa firma, acción y rumbo (sin pedir nada). */
export function yaPintado(clase: string, firma: string, acc: string, dir: string): Cuadro[] | null { const v = pintados.get(claveDe(clase, firma, acc, dir)); return Array.isArray(v) ? v : null; }
/** Pide pintar (o leer de la IndexedDB) una acción en un rumbo. Solo uno a la vez y nunca mientras trabaja el pintor del mundo. */
export function pedir(j: Juego, acc: 'gesto' | 'morir', dir: string): Cuadro[] | null {
  const d = j.heroe.d, firma = firmaDe(j), k = claveDe(d.clase, firma, acc, dir);
  // (modo B: el gesto y la caída son los del 3D, horneados con el diseño o pintados en vivo con el equipo; nunca el motor)
  if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b') {
    const fs = cuadrosVivos(acc, dir) ?? (firmaVisual(d) === 'base' ? cuadrosHeroe(d.clase, acc, dir) : null);
    return fs?.length ? fs : null;
  }
  const v = pintados.get(k);
  if (v !== undefined) return v === 'pintando' ? null : v;
  // (esperan a que el pintor de siempre termine: los dos a la vez se pelean los núcleos)
  if (progresoPintura < 1) return null;
  for (const x of pintados.values()) if (x === 'pintando') return null;
  pintados.set(k, 'pintando'); medidas.pedidos++;
  if (pintados.size > 72) { const k0 = pintados.keys().next().value; if (k0 !== undefined && pintados.get(k0) !== 'pintando') pintados.delete(k0); }
  const cu = cuerpoDe(d), eq = equipoVisual(d), t0 = performance.now(), kdb = VER + '|' + k;
  void (async () => {
    const ya = await leer(kdb);
    if (ya?.length) { pintados.set(k, ya.map(deCrudo)); medidas.deIdb++; return; }
    const fs = await pintarSuelto(cu, eq, acc, dir, acc === 'morir' ? MORIR_N : GESTO_CUADROS, acc === 'morir' ? 8 : undefined);
    pintados.set(k, fs && fs.length ? fs : null);
    medidas.pintados++; medidas.msUlt = performance.now() - t0; medidas.msTotal += medidas.msUlt;
    if (fs?.length) { try { void escribir(kdb, fs.map(aCrudo)); } catch { /* nada */ } }
  })();
  return null;
}
(window as any).__pintadosVivo = () => [...pintados.entries()].map(([k, v]) => [k, v === 'pintando' ? 'pintando' : v ? v.length : 0]);
(window as any).__pintadosMedidas = medidas;
/** Olvida lo pintado en memoria (las pruebas: que salga de la IndexedDB o se vuelva a pintar). */
(window as any).__olvidarPintados = () => pintados.clear();

/** La muerte con intermedios en los 8 rumbos, de a uno, el que mira primero. */
export function precalentarMorir(j: Juego, dir: string) {
  if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b') return;
  if (W_().__morirSinPrecalentar || W_().__muerteVieja) return;
  const d = j.heroe.d, f = firmaDe(j), i0 = Math.max(0, D8.indexOf(dir));
  for (const n of [0, 1, -1, 2, -2, 3, -3, 4]) { const dd = D8[(i0 + n + 8) % 8]; if (pintados.get(claveDe(d.clase, f, 'morir', dd)) === undefined) { pedir(j, 'morir', dd); return; } }
}

// ------------------------------------------------------------------ la caída cuando el rumbo no está pintado
/**
 * Los intermedios armados de las 8 claves (un arreglo de 22). Se arman en un obrero (el mensaje `entre` de pintor.worker.ts,
 * el mismo `intermedio` de la vigilia: unos 0,1 s cada uno), en orden, apenas hace falta: con la vida bajo la mitad en el rumbo
 * que mira si no hay caída pintada ahí, o al caer. Mientras llega, la clave más cercana.
 */
const armados = new WeakMap<Cuadro[], (Cuadro | null | 'pidiendo')[]>();
export const armadoMedidas = { n: 0, ms: 0, pedidos: 0 };
let obreroArm: Worker | null = null, colaArm: (() => void)[] = [], ocupadoArm = false;
function siguienteArm() { if (ocupadoArm) return; const f = colaArm.shift(); if (f) { ocupadoArm = true; f(); } }
export function armarMuerte(j: Juego, fs: Cuadro[], dir: string, n = MORIR_N) {
  if (W_().__morirSinArmar || fs.length < 2 || fs.length >= n || armados.has(fs)) return;
  // (lo horneado tiene su imagen recién al dibujarse: se pide; si el atlas no está, se vuelve a probar en otro cuadro)
  for (const q of fs) if (!q.img && q.atlas) { siluetaCuadro(q, '#000'); if (!q.img) { void cargarAtlas(q.atlas); return; } }
  const l: (Cuadro | null | 'pidiendo')[] = new Array(n).fill(null); armados.set(fs, l);
  const d = j.heroe.d, cu = cuerpoDe(d), eq = equipoVisual(d), crudos = fs.map((q) => aCrudo(q));
  if (!obreroArm) { try { obreroArm = new Obrero(); obreroArm.postMessage({ tipo: 'modoAnim', modo: (globalThis as any).__modoAnim ?? 'actual' }); } catch { return; } }
  for (let i = 1; i < n - 1; i++) {
    const u = (i * (fs.length - 1)) / (n - 1), k = Math.floor(u), t = u - k;
    if (t < 0.08 || t > 0.92 || k >= fs.length - 1) continue;
    const A = crudos[k], B = crudos[k + 1]; if (!A.data || !B.data) continue;
    l[i] = 'pidiendo'; armadoMedidas.pedidos++;
    colaArm.push(() => {
      const t0 = performance.now(), w = obreroArm!;
      w.onmessage = (ev) => { const m = ev.data; ocupadoArm = false; if (!m.error && m.out?.[0]) { l[i] = deCrudo(m.out[0]); armadoMedidas.n++; armadoMedidas.ms += performance.now() - t0; } else l[i] = null; siguienteArm(); };
      w.onerror = () => { ocupadoArm = false; l[i] = null; siguienteArm(); };
      w.postMessage({ id: -9, cuerpo: cu, equipo: eq, acc: 'morir', dir, entre: { a: A, b: B, K: 1, R: 5, S: t, f: (u * cuadrosClase(d.clase, 'morir')) / fs.length } });
    });
  }
  siguienteArm();
}
/** El cuadro i de la caída de 22 hecho de las claves `fs` (8): la clave si cae justo, si no el armado (o la clave más cercana mientras llega). */
function armadoDe(j: Juego, fs: Cuadro[], dir: string, i: number, n: number): Cuadro {
  const u = (i * (fs.length - 1)) / (n - 1), k = Math.floor(u), t = u - k;
  if (t < 0.08 || k >= fs.length - 1) return fs[Math.min(fs.length - 1, k)];
  if (t > 0.92) return fs[k + 1];
  armarMuerte(j, fs, dir, n);
  const v = armados.get(fs)?.[i];
  return v && v !== 'pidiendo' ? v : fs[t < 0.5 ? k : k + 1];
}
(window as any).__armadoMedidas = armadoMedidas;

/** Si hay caída pintada en ese rumbo o en uno de al lado (de la firma de ahora). */
export function hayCaida(j: Juego, dir: string): boolean {
  const d = j.heroe.d, f = firmaDe(j), i0 = D8.indexOf(dir);
  return !!yaPintado(d.clase, f, 'morir', dir) || (i0 >= 0 && [1, -1].some((s) => !!yaPintado(d.clase, f, 'morir', D8[(i0 + s + 8) % 8])));
}
/** Qué lista de muerte va: la pintada en ese rumbo, la del rumbo de al lado o la armada de las claves. Y cuál fue (para medir). */
export let fuenteMuerte = '';
export function listaMuerte(j: Juego, dir: string, fs: Cuadro[], i: number, n: number): Cuadro {
  const d = j.heroe.d, f = firmaDe(j), exacta = yaPintado(d.clase, f, 'morir', dir);
  if (exacta) { fuenteMuerte = 'pintada'; return exacta[Math.min(exacta.length - 1, i)]; }
  if (!W_().__morirSaltos) {
    const i0 = D8.indexOf(dir);
    if (i0 >= 0) for (const s of [1, -1]) { const v = yaPintado(d.clase, f, 'morir', D8[(i0 + s + 8) % 8]); if (v) { fuenteMuerte = 'vecina'; return v[Math.min(v.length - 1, i)]; } }
    if (fs.length >= 2 && fs.length < n) { fuenteMuerte = 'armada'; return armadoDe(j, fs, dir, i, n); }
  }
  fuenteMuerte = 'claves';
  return fs[Math.min(fs.length - 1, Math.floor((i * (fs.length - 1)) / (n - 1) + 1e-6))];
}
(window as any).__fuenteMuerte = () => fuenteMuerte;

// ------------------------------------------------------------------ el héroe que no miente
const aspectoDe = (firma: string) => { const m = /\|(a:[^|]*)$/.exec(firma); return m ? m[1] : ''; };
const firmasVistas: string[] = [];
const siluetas = new WeakMap<Cuadro, Cuadro>(), silLista = new WeakMap<Cuadro[], Cuadro[]>();
export const mentira = { silueta: 0, propio: 0 };
/** La silueta oscura del cuadro: lo que hay ahí es el héroe, pero todavía sin su cara, su pelo ni su ropa. */
export function silueta(q: Cuadro): Cuadro {
  const ya = siluetas.get(q); if (ya) return ya;
  // (lo horneado recién tiene su imagen cuando se dibuja una vez: se la pide; si el atlas no bajó, nada todavía, nunca el otro)
  if (!q.img && q.atlas) { siluetaCuadro(q, '#000'); if (!q.img) { void cargarAtlas(q.atlas); return { ...q, img: vacio(), atlas: '', x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0 }; } }
  const D = datos(q.img, q.x, q.y, q.w, q.h);
  if (!D) return q;
  const { w, h } = q, O = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = D[i * 4 + 3]; if (a < 40) continue;
    // el canto de arriba prende un hilo de brasa (se forja); adentro, un negro tibio con el grano de la luz de lo pintado
    const arriba = y === 0 || D[(i - w) * 4 + 3] < 40, lado = x === 0 || x === w - 1 || D[(i - 1) * 4 + 3] < 40 || D[(i + 1) * 4 + 3] < 40;
    const l = (D[i * 4] * 0.3 + D[i * 4 + 1] * 0.59 + D[i * 4 + 2] * 0.11) / 255;
    const c = arriba ? [120, 54, 24] : lado ? [58, 30, 20] : [16 + l * 22, 13 + l * 16, 16 + l * 14];
    O[i * 4] = c[0]; O[i * 4 + 1] = c[1]; O[i * 4 + 2] = c[2]; O[i * 4 + 3] = a;
  }
  const r: Cuadro = { img: lienzo(O, w, h), atlas: '', x: 0, y: 0, w, h, ax: q.ax, ay: q.ay, hoja: q.hoja };
  siluetas.set(q, r); return r;
}
/** El último héroe pintado de la clase que el pintor muestra mientras pinta el nuevo (motor/pintor.ts, `ultima`). */
const ultimaDe = (clase: string) => { try { const v = localStorage.getItem('pintor.ultima|' + clase); return v && v.startsWith(VER + '|') ? v.slice((VER + '|' + clase + '|').length) : null; } catch { return null; } };
/**
 * Lo llama escena.ts con los cuadros que eligió para el héroe. Si son de otro cuerpo (el héroe tiene aspecto propio y esto es
 * lo horneado de la clase u otro héroe), los suyos de ese rumbo si están, o su silueta.
 */
// (13 dic 2026, Rick en el iPhone: el héroe entero negro, sin la brasa de la silueta. En Chromium no se repite: lo más probable es que en
// Safari el cuadro que pinta el 3D llegue con el color en negro y la forma bien. Guardia: un cuadro pintado en vivo que sale casi negro no
// se usa, va lo horneado de la clase y se anota una vez en `marca.fallos` para saber de dónde viene. `__negroSinGuardia` lo apaga)
const esNegro = new WeakMap<Cuadro, boolean>();
let negroAnotado = false;
export const heroeNegro = { cuadros: 0, usos: 0 };
export function cuadroNegro(q: Cuadro): boolean {
  if (q.atlas || !q.img) return false;
  let v = esNegro.get(q); if (v !== undefined) return v;
  const D = datos(q.img, q.x, q.y, q.w, q.h); v = false;
  // (14 dic: también el cuadro vacío, el de un lienzo que Safari no pudo crear por su tope de memoria: sale transparente)
  if (D) { let n = 0, s = 0; for (let i = 0; i < D.length; i += 4) if (D[i + 3] > 128) { n++; s += D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11; } v = (n > 40 && s / n < 9) || (n < 12 && q.w * q.h > 600); }
  if (q.w * q.h <= 1) v = true; // (el vacío de 1 x 1 que deja un cuadro que el 3D no pudo pintar: el héroe no se veía)
  esNegro.set(q, v);
  if (v) { heroeNegro.cuadros++; if (!negroAnotado) { negroAnotado = true; try { const a = JSON.parse(localStorage.getItem('marca.fallos') ?? '[]'); a.push({ f: new Date().toISOString(), donde: 'heroe_negro', m: `cuadro pintado negro ${q.w}x${q.h} (${q.img.constructor?.name})`, zona: (W_().__juego?.()?.zona?.id) ?? '' }); localStorage.setItem('marca.fallos', JSON.stringify(a.slice(-12))); } catch { /* nada */ } } }
  return v;
}
/** (18 dic) La guardia también para lo que elige el héroe del B (heroe_veraz.ts): si sale negro o vacío, va lo de antes. */
export function guardiaNegro(fs: Cuadro[], antes: Cuadro[]): Cuadro[] { if (fs === antes || !fs.length || W_().__negroSinGuardia) return fs; if (cuadroNegro(fs[0])) { heroeNegro.usos++; return antes; } return fs; }
export function sinMentira(j: Juego, fs: Cuadro[], acc: string, dir: string): Cuadro[] {
  if (fs.length && !W_().__negroSinGuardia && cuadroNegro(fs[0])) { heroeNegro.usos++; const h = cuadrosHeroe(j.heroe.d.clase, acc, dir); if (h && h.length) fs = h; }
  if (W_().__heroeMiente || !fs.length) return fs;
  const d = j.heroe.d, mia = firmaDe(j), asp = aspectoDe(mia);
  if (!asp) return fs;
  if (!firmasVistas.includes(mia)) { firmasVistas.push(mia); if (firmasVistas.length > 8) firmasVistas.shift(); }
  // (lo horneado trae su atlas; lo pintado en vivo no. Caminando, escena.ts puede tomar el rumbo de al lado del que mira)
  const q0 = fs[0];
  let miente = false, vv: Cuadro[] | null = null;
  if (q0 && q0.atlas) miente = true;
  else for (const dd of [dir, ...D8]) { const v = cuadrosVivos(acc, dd); if (v && v.includes(q0)) { vv = v; dir = dd; break; } }
  if (!miente && vv) {
    // ¿de quién son? de alguna firma que se vio en la sesión o la última de la clase
    let F: string | null = null;
    for (const c of [mia, ...firmasVistas, ultimaDe(d.clase) ?? '']) if (c && cuadrosDeFirma(c, acc, dir) === vv) { F = c; break; }
    miente = F === null ? false : aspectoDe(F) !== asp;
  }
  if (!miente) return fs;
  const propios = cuadrosDeFirma(mia, acc, dir);
  if (propios && propios.length) { mentira.propio++; return propios; }
  // (13 dic 2026, Rick en el iPhone: "me puse un arma y se quedó negro". En el B pintar la ropa nueva tarda minutos y cada pieza vuelve
  // a empezar: la silueta oscura se quedaba todo ese rato. Ahora, mientras se pinta: su mismo cuerpo con el equipo de antes y, si no hay,
  // el cuerpo de la clase, nunca negro. `__siluetaNegra` vuelve a la silueta)
  if (!W_().__siluetaNegra) {
    for (const F of [...firmasVistas].reverse()) if (F !== mia && aspectoDe(F) === asp) { const v = cuadrosDeFirma(F, acc, dir); if (v && v.length) { mentira.propio++; return v; } }
    return fs;
  }
  mentira.silueta++;
  let sl = silLista.get(fs); if (!sl) { sl = fs.map(silueta); if (sl.every((x, i) => x !== fs[i])) silLista.set(fs, sl); }
  return sl;
}
(window as any).__mentira = mentira; (window as any).__heroeNegro = heroeNegro;

// ------------------------------------------------------------------ el cansado respira
const respiros = new WeakMap<Cuadro, Map<string, Cuadro>>();
let ultimoVivo: 'gesto' | 'morir' | '' = '';
/** Lo anota heroe_vivo.ts: qué se está viendo (para saber la pose del cuadro). */
export const anotarVivo = (v: 'gesto' | 'morir' | '') => { ultimoVivo = v; };
/** La pose del cuadro que se ve (para las partes del cuerpo), de lo que anotó escena.ts en `pisadaHeroe`. */
export function metaActual(j: Juego, e: Ent): MetaCuadro {
  const P = pisadaHeroe, d = j.heroe.d;
  const acc = ultimoVivo || P.acc, n = Math.max(1, P.n);
  const base = acc === 'gesto' ? GESTO_CUADROS : cuadrosClase(d.clase, acc);
  const k = (W_().__fino as number | undefined) ?? -1;
  const dir = (acc === 'caminar' || acc === 'correr') && k >= 0 ? 'r' + k * 22.5 : e.dir;
  return { acc, dir, f: (P.i * base) / n };
}
/** Lo llama escena.ts con el cuadro del héroe que va a dibujar: anota su pose y, si está cansado, lo hace respirar. */
export function respirar(j: Juego, e: Ent, q: Cuadro | undefined): Cuadro | undefined {
  if (!q || !heroeVivo() || e.tipo !== 'heroe') return q;
  const meta = metaActual(j, e); anotarMeta(q, meta);
  if (W_().__respiroViejo || W_().__cansancioViejo || e.muerto || vivo.cansado < 0.3 || (meta.acc !== 'quieto' && meta.acc !== 'caminar' && meta.acc !== 'herido')) return q;
  // el ciclo: tomar aire es corto, soltarlo largo; más rápido cuanto más cansado (cada 1,05 a 0,75 s)
  const per = 1.05 - 0.3 * vivo.cansado, u = (j.t % per) / per;
  const sube = u < 0.32 ? Math.sin((u / 0.32) * Math.PI / 2) : u < 0.42 ? 1 : Math.max(0, 1 - (u - 0.42) / 0.5);
  const amp = vivo.cansado > 0.7 && meta.acc !== 'caminar' ? 2 : 1, a = Math.round(sube * amp);
  if (a <= 0) return q;
  const P = partesDe(j.heroe.d, meta); if (!P) return q;
  // el corte: un poco debajo de los hombros (la caja del pecho sube con ellos), y con 2 los hombros y la cabeza suben 2 y el pecho 1
  const hy = (P.hom[0][1] + (P.hom[1]?.[1] ?? P.hom[0][1])) / 2, py = P.pecho[1];
  const corte = Math.round(q.ay + hy + (py - hy) * 0.55), corte2 = Math.round(q.ay + hy - 1);
  if (corte <= 2 || corte >= q.h - 2) return q;
  const kk = `${a}|${corte}`;
  let m = respiros.get(q); if (!m) { m = new Map(); respiros.set(q, m); }
  const ya = m.get(kk); if (ya) { anotarMeta(ya, meta); return ya; }
  const hace = (src: CanvasImageSource | undefined | null, sx: number, sy: number) => {
    if (!src) return undefined;
    const c = document.createElement('canvas'); c.width = q.w; c.height = q.h + 2; const x = c.getContext('2d')!;
    // lo de abajo del corte queda; lo de arriba sube a (con a = 2, la franja entre los hombros y el corte sube 1: el pecho se abre)
    x.drawImage(src, sx, sy + corte, q.w, q.h - corte, 0, corte + 2, q.w, q.h - corte);
    if (a === 2 && corte2 > 1 && corte2 < corte) { x.drawImage(src, sx, sy + corte2, q.w, corte - corte2 + 1, 0, corte2 + 1, q.w, corte - corte2 + 1); x.drawImage(src, sx, sy, q.w, corte2 + 1, 0, 0, q.w, corte2 + 1); }
    else x.drawImage(src, sx, sy, q.w, corte + 1, 0, 2 - a, q.w, corte + 1);
    return c;
  };
  // (el lienzo es 2 más alto: el ancla baja 2 y todo lo de arriba queda en su lugar o sube)
  // (lo horneado trae el relieve en sus atlas gemelos: se corre igual, así la luz avanzada no parpadea al respirar)
  const rn = q.rel ?? (q.atlas ? relDe(q.atlas + '_n') : null), rh = q.alt ?? (q.atlas ? relDe(q.atlas + '_h') : null);
  if (q.atlas && !q.rel && (!rn || !rh)) return q;
  const r: Cuadro = { img: hace(q.img, q.x, q.y) ?? null, atlas: '', x: 0, y: 0, w: q.w, h: q.h + 2, ax: q.ax, ay: q.ay + 2, hoja: q.hoja, rel: hace(rn, q.rel ? 0 : q.x, q.rel ? 0 : q.y), alt: hace(rh, q.alt ? 0 : q.x, q.alt ? 0 : q.y) };
  if (!r.img) return q;
  if (m.size > 6) m.clear();
  m.set(kk, r); anotarMeta(r, meta);
  (W_().__respiros ??= [0])[0]++;
  return r;
}
/** Las claves de morir que se ven en ese rumbo (lo mismo que elige escena.ts: del pintor o lo horneado, sin mentir). */
export function clavesMorir(j: Juego, dir: string): Cuadro[] { const v = cuadrosVivos('morir', dir); return sinMentira(j, v && v.length ? v : cuadrosHeroe(j.heroe.d.clase, 'morir', dir), 'morir', dir); }
export { D8 };
