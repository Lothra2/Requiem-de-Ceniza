// Los cuerpos grandes, por rumbos (24 dic 2026). Un jefe del B trae más de mil cuadros de casi 400 puntos: el de Ozmaren son 56 atlas de
// 2048 x 2048, 801 MB ya decodificados (y el triple con sus relieves), y como vienen ordenados por alto, para verlo andar hacia un solo lado hacían
// falta casi todos. En el teléfono eso cierra la página y en el PC llena la tarjeta. Al leer el manifiesto, los cuerpos que pasan de `LIM` se
// parten en atlas chicos por rumbo: lo de pelear (`base`: reposo, golpes y herido), el andar, la carrera y la caída, cada uno aparte. No hay
// archivos nuevos: cada atlas chico es una receta de recortes de los grandes, que arma un obrero (motor/mini.worker.ts) cuando se pide. Para el
// resto del juego son atlas como cualquiera (motor/assets.ts), así que se sueltan solos cuando no se usan. Ozmaren peleando queda en unos 150 MB.
// Qué se tiene a mano de cada uno lo decide render/jefe_cuadro.ts. `__cuerposEnteros` (antes de cargar) lo de antes.
import { Taller, bajaBlob, type Pedido, type Pegue } from './mini_obra';
import { memoriaJusta } from './memoria_tactil';
import { capasDisco } from './discos';

const G = globalThis as any;
/** Desde cuántos bytes decodificados se parte un cuerpo (en el teléfono también los medianos: el gigante helado, el trol, el ogro). */
const LIM = () => (memoriaJusta() ? 60e6 : 90e6);
interface Receta { w: number; h: number; de: [string, Pegue[]][] }
const RECETAS = new Map<string, Receta>(); const GRANDES = new Set<string>();
/** ¿Este cuerpo va por rumbos? */
export const esGrande = (id: string | undefined) => !!id && GRANDES.has(id);
const PARTE: Record<string, string> = { caminar: 'caminar', correr: 'correr', morir: 'morir' };
/** El nombre del atlas chico donde vive una acción de un cuerpo grande en un rumbo ('se', 'r22.5'...). */
export const atlasGrande = (id: string, acc: string, dir: string) => `${id}~${PARTE[acc] ?? 'base'}~${dir}`;
/** Parte los cuerpos que pasan del límite: cambia sus cuadros y sus atlas en el manifiesto ya junto. */
export function partirGrandes(M: any) {
  if (G.__cuerposEnteros || typeof createImageBitmap !== 'function') return; const de = new Map<string, Set<string>>(), claves = new Map<string, string[]>();
  for (const k of Object.keys(M.m)) { const id = k.slice(0, k.indexOf('/')), a0 = M.m[k][0]?.[0]; if (!a0 || String(a0).startsWith('bv_') || k.split('/').length !== 3) continue; let s = de.get(id); if (!s) { de.set(id, (s = new Set())); claves.set(id, []); } claves.get(id)!.push(k); for (const e of M.m[k]) s.add(e[0]); }
  for (const [id, s] of de) {
    let b = 0; for (const a of s) { const v = M.atlas[a]; if (v) b += v[1] * v[2] * 4; } if (b < LIM()) continue;
    const grupos = new Map<string, any[]>(); for (const k of claves.get(id)!) { const [, acc, dir] = k.split('/'), n = atlasGrande(id, acc!, dir!); M.m[k] = M.m[k].map((e: any[]) => e.slice()); let l = grupos.get(n); if (!l) grupos.set(n, (l = [])); l.push(...M.m[k]); }
    const rel = [...s].every((a) => M.rel?.[a + '_n'] && M.rel?.[a + '_h']);
    for (const [n, L] of grupos) {
      // (en repisas, de los más altos a los más bajos, en un ancho que lo deja casi cuadrado)
      const ord = L.slice().sort((p, q) => q[4] - p[4]); let area = 0, ancho = 0; for (const e of ord) { area += (e[3] + 1) * (e[4] + 1); ancho = Math.max(ancho, e[3] + 1); }
      const W = Math.min(2048, Math.max(ancho, Math.ceil(Math.sqrt(area * 1.04) / 4) * 4)); let x = 0, y = 0, al = 0, w = 0; const por = new Map<string, Pegue[]>();
      for (const e of ord) { if (x + e[3] > W) { x = 0; y += al + 1; al = 0; } let p = por.get(e[0]); if (!p) por.set(e[0], (p = [])); p.push([e[1], e[2], e[3], e[4], x, y]); e[0] = n; e[1] = x; e[2] = y; x += e[3] + 1; w = Math.max(w, x); al = Math.max(al, e[4]); }
      const h = y + al; M.atlas[n] = ['#', w, h]; RECETAS.set(n, { w, h, de: [...por] }); if (rel) for (const q of ['_n', '_h']) { M.rel[n + q] = ['#', w, h]; RECETAS.set(n + q, { w, h, de: [...por].map(([a, p]) => [a + q, p]) }); }
    }
    GRANDES.add(id);
  }
}
/**
 * (24 dic 2026, entrar más rápido) Las piezas del mapa, cada una en su archivo chico (`mov/extra/pz/`, juego/hornear/piezas_sueltas.py): una zona bajaba 13 MB de hojas de 2048 y abría 84 millones de puntos
 * para usar 2. `pz.json` dice en qué archivo y dónde quedó cada cuadro, por hoja y esquina. Lo que no esté ahí sale de su hoja de siempre. `__hojasEnteras` (antes de cargar) lo de antes.
 */
let sueltas: { f: string[]; a: Map<string, Map<number, [number, number, number]>> } | null = null;
export function ponerSueltas(d: { f: string[]; a: Record<string, number[]> } | null) {
  if (!d?.f || G.__hojasEnteras || G.__pielVieja || G.__discosEnteros || G.__discosViejos) return; const a = new Map<string, Map<number, [number, number, number]>>();
  for (const k in d.a) { const v = d.a[k]!, m = new Map<number, [number, number, number]>(); for (let i = 0; i < v.length; i += 5) m.set(v[i]! * 4096 + v[i + 1]!, [v[i + 2]!, v[i + 3]!, v[i + 4]!]); a.set(k, m); } sueltas = { f: d.f, a };
}
/** ¿Ese cuadro viaja en su archivo chico? */
export const enSuelta = (atlas: string, x: number, y: number) => !!sueltas?.a.get(atlas)?.has(x * 4096 + y);
/** La dirección de un archivo chico de piezas, o nada si el nombre es el de una hoja de siempre. */
export const urlSuelta = (n: string) => (n.startsWith('pz/') ? './mov/extra/' + n + '.webp' : null);
function desdeSueltas(de: [string, Pegue[]][]): [string, Pegue[]][] {
  if (!sueltas) return de; const out = new Map<string, Pegue[]>();
  for (const [a, ps] of de) { const m = sueltas.a.get(a); for (const p of ps) { const q = m?.get(p[0] * 4096 + p[1]), n = q ? 'pz/' + sueltas.f[q[0]] : a; let l = out.get(n); if (!l) out.set(n, (l = [])); l.push(q ? [q[1], q[2], p[2], p[3], p[4], p[5]] : p); } }
  return [...out];
}
/**
 * (24 dic 2026) Las láminas de las piezas del mapa. Una zona usa cien piezas regadas en veinte o treinta atlas de 2048: eran unos 200 MB abiertos (el triple con sus
 * relieves) para pintar 10. Acá se juntan los cuadros que se piden (`[atlas, x, y, w, h]`, sin repetir) en láminas propias, en repisas, y se anota la receta de cada una con la de
 * sus relieves. Devuelve dónde quedó cada cuadro.
 */
export function juntarEnLaminas(M: any, L: any[][], nombre: (i: number) => string): [string, number, number][] {
  const LADO = 2048, G2 = 2, orden = L.map((_, i) => i).sort((p, q) => L[q]![4] - L[p]![4] || L[q]![3] - L[p]![3]), out: [string, number, number][] = new Array(L.length); let area = 0, ancho = 0; for (const e of L) { area += (e[3] + G2) * (e[4] + G2); ancho = Math.max(ancho, e[3] + G2); }
  const W = Math.min(LADO, Math.max(ancho, 128, Math.ceil(Math.sqrt(area * 1.08) / 4) * 4)); interface Hoja { r: { y: number; h: number; x: number }[]; y: number; w: number; de: Map<string, Pegue[]> } const hojas: Hoja[] = [];
  for (const i of orden) {
    const e = L[i]!, w = e[3] + G2, h = e[4] + G2; let puesto: [number, number, number] | null = null;
    // (en la repisa donde sobra menos alto; si no entra en ninguna, una nueva; si no hay sitio, otra lámina)
    for (let k = 0; k < hojas.length && !puesto; k++) { const H = hojas[k]!; let mejor = -1, s = 1e9; H.r.forEach((q, n) => { if (q.x + w <= W && q.h >= h && q.h - h < s) { s = q.h - h; mejor = n; } }); if (mejor >= 0 && s <= h) { const q = H.r[mejor]!; puesto = [k, q.x, q.y]; q.x += w; } else if (H.y + h <= LADO) { puesto = [k, 0, H.y]; H.r.push({ y: H.y, h, x: w }); H.y += h; } }
    if (!puesto) { hojas.push({ r: [{ y: 0, h, x: w }], y: h, w: 0, de: new Map() }); puesto = [hojas.length - 1, 0, 0]; }
    const H = hojas[puesto[0]]!; H.w = Math.max(H.w, puesto[1] + w); let p = H.de.get(e[0]); if (!p) H.de.set(e[0], (p = [])); p.push([e[1], e[2], e[3], e[4], puesto[1], puesto[2]]); out[i] = [nombre(puesto[0]), puesto[1], puesto[2]];
  }
  hojas.forEach((H, k) => {
    const n = nombre(k), w = H.w, h = H.y, de = [...H.de]; M.atlas[n] = ['#', w, h]; RECETAS.set(n, { w, h, de: desdeSueltas(de) }); LAMINAS.add(n);
    if (de.every(([a]) => M.rel?.[a + '_n'] && M.rel?.[a + '_h'])) for (const q of ['_n', '_h']) { M.rel[n + q] = ['#', w, h]; RECETAS.set(n + q, { w, h, de: de.map(([a, p]) => [a + q, p]) }); }
  });
  return out;
}
const LAMINAS = new Set<string>();
/** ¿Es una lámina de piezas del mapa? (esas no se sueltan con los cuerpos grandes) */
export const esLamina = (n: string) => LAMINAS.has(n);
/** ¿El atlas (o el relieve) se arma aquí en vez de bajarse? */
export const esReceta = (n: string) => RECETAS.has(n);
/** De qué atlas grandes salen los recortes de uno por rumbo. */
export const fuentesDe = (n: string): string[] => RECETAS.get(n)?.de.map(([a]) => a) ?? [];

let obrero: Worker | null | undefined; let local: Taller | null = null; const espera = new Map<string, (b: ImageBitmap | null) => void>();
const avances = new Map<string, number>();
/** Cuánto lleva armada una receta (0 a 1), para la barra de carga. */
export const avanceDe = (n: string) => avances.get(n) ?? 0;
const taller = () => { if (!local) { local = new Taller(memoriaJusta() ? 1 : 2, memoriaJusta() ? 1 : 3, (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, bajaBlob); local.falto = faltaArchivo; } return local; };
/** (25 dic 2026) Un archivo que ya no está en el sitio: casi siempre es que salió otra versión con el juego abierto. main.ts lo escucha y busca la nueva. */
export function faltaArchivo(u: string) { console.warn('ya no está', u); try { window.dispatchEvent(new CustomEvent('falta_archivo', { detail: u })); } catch { /* sin página */ } }
/** (pruebas) cuántos se armaron, en cuánto tiempo y cuántos en la página en vez del obrero. */
export const grandesMedidas = { n: 0, ms: 0, peor: 0, enPagina: 0, mal: 0 };
function hilo(): Worker | null {
  if (obrero !== undefined) return obrero;
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || G.__grandesEnPagina) return (obrero = null);
  try {
    obrero = new Worker(new URL('./mini.worker.ts', import.meta.url), { type: 'module' }); const M = memoriaJusta(); obrero.postMessage({ max: M ? 3 : (navigator.hardwareConcurrency || 4) >= 8 ? 6 : 4, quedan: M ? 1 : 4, red: 12 });
    obrero.onmessage = (e) => { if (e.data.falto) { faltaArchivo(e.data.falto); return; } if (e.data.k !== undefined) { avances.set(e.data.id, e.data.k); return; } const f = espera.get(e.data.id); espera.delete(e.data.id); f?.(e.data.b); };
    // (un navegador sin lienzo en los obreros: lo pendiente y lo que venga se arma en la página)
    obrero.onerror = () => { obrero?.terminate(); obrero = null; for (const f of [...espera.values()]) f(null); espera.clear(); };
  } catch { obrero = null; }
  return obrero;
}
/** Arma el atlas chico `n`. `url` da la dirección de cada atlas grande (de color o de relieve) por su nombre. */
export async function armarReceta(n: string, url: (a: string) => string): Promise<ImageBitmap | null> {
  const r = RECETAS.get(n)!, t0 = performance.now(); const ab = (u: string) => new URL(u, document.baseURI).href, p: Pedido = { id: n, w: r.w, h: r.h, de: r.de.map(([a, q]) => ({ u: ab(url(a)), p: q })) };
  if (LAMINAS.has(n)) for (let i = 0; i < r.de.length; i++) { const c = await capasDisco(r.de[i]![0]); if (c) p.de[i]!.c = c.map(ab); } // (el borde de los discos de tierra, como al bajar el atlas entero)
  const h = hilo(); let b = h ? await new Promise<ImageBitmap | null>((ok) => { espera.set(n, ok); h.postMessage(p); }) : null;
  if (!b) { grandesMedidas.enPagina++; b = await taller().pedir(p); }
  avances.delete(n); const ms = performance.now() - t0; grandesMedidas.n++; grandesMedidas.ms += ms; grandesMedidas.peor = Math.max(grandesMedidas.peor, ms); if (!b) grandesMedidas.mal++; return b;
}
if (typeof window !== 'undefined') G.__grandes = () => ({ ...grandesMedidas, ids: [...GRANDES], obrero: !!obrero });
