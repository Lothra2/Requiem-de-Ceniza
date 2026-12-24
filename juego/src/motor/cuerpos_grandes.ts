// Los cuerpos grandes, por rumbos (24 dic 2026). Un jefe del B trae más de mil cuadros de casi 400 puntos: el de Ozmaren son 56 atlas de
// 2048 x 2048, 801 MB ya decodificados (y el triple con sus relieves), y como vienen ordenados por alto, para verlo andar hacia un solo lado hacían
// falta casi todos. En el teléfono eso cierra la página y en el PC llena la tarjeta. Al leer el manifiesto, los cuerpos que pasan de `LIM` se
// parten en atlas chicos por rumbo: lo de pelear (`base`: reposo, golpes y herido), el andar, la carrera y la caída, cada uno aparte. No hay
// archivos nuevos: cada atlas chico es una receta de recortes de los grandes, que arma un obrero (motor/mini.worker.ts) cuando se pide. Para el
// resto del juego son atlas como cualquiera (motor/assets.ts), así que se sueltan solos cuando no se usan. Ozmaren peleando queda en unos 150 MB.
// Qué se tiene a mano de cada uno lo decide render/jefe_cuadro.ts. `__cuerposEnteros` (antes de cargar) lo de antes.
import { Taller, bajaBitmap, type Pedido, type Pegue } from './mini_obra';
import { memoriaJusta } from './memoria_tactil';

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
/** ¿El atlas (o el relieve) se arma aquí en vez de bajarse? */
export const esReceta = (n: string) => RECETAS.has(n);
/** De qué atlas grandes salen los recortes de uno por rumbo. */
export const fuentesDe = (n: string): string[] => RECETAS.get(n)?.de.map(([a]) => a) ?? [];

let obrero: Worker | null | undefined; let local: Taller | null = null; const espera = new Map<string, (b: ImageBitmap | null) => void>();
const taller = () => (local ??= new Taller(memoriaJusta() ? 1 : 2, memoriaJusta() ? 1 : 3, (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, bajaBitmap));
/** (pruebas) cuántos se armaron, en cuánto tiempo y cuántos en la página en vez del obrero. */
export const grandesMedidas = { n: 0, ms: 0, peor: 0, enPagina: 0, mal: 0 };
function hilo(): Worker | null {
  if (obrero !== undefined) return obrero;
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || G.__grandesEnPagina) return (obrero = null);
  try {
    obrero = new Worker(new URL('./mini.worker.ts', import.meta.url), { type: 'module' }); const M = memoriaJusta(); obrero.postMessage({ max: M ? 2 : 3, quedan: M ? 1 : 4 });
    obrero.onmessage = (e) => { const f = espera.get(e.data.id); espera.delete(e.data.id); f?.(e.data.b); };
    // (un navegador sin lienzo en los obreros: lo pendiente y lo que venga se arma en la página)
    obrero.onerror = () => { obrero?.terminate(); obrero = null; for (const f of [...espera.values()]) f(null); espera.clear(); };
  } catch { obrero = null; }
  return obrero;
}
/** Arma el atlas chico `n`. `url` da la dirección de cada atlas grande (de color o de relieve) por su nombre. */
export async function armarReceta(n: string, url: (a: string) => string): Promise<ImageBitmap | null> {
  const r = RECETAS.get(n)!, t0 = performance.now(); const p: Pedido = { id: n, w: r.w, h: r.h, de: r.de.map(([a, q]) => ({ u: new URL(url(a), location.href).href, p: q })) };
  const h = hilo(); let b = h ? await new Promise<ImageBitmap | null>((ok) => { espera.set(n, ok); h.postMessage(p); }) : null;
  if (!b) { grandesMedidas.enPagina++; b = await taller().pedir(p); }
  const ms = performance.now() - t0; grandesMedidas.n++; grandesMedidas.ms += ms; grandesMedidas.peor = Math.max(grandesMedidas.peor, ms); if (!b) grandesMedidas.mal++; return b;
}
if (typeof window !== 'undefined') G.__grandes = () => ({ ...grandesMedidas, ids: [...GRANDES], obrero: !!obrero });
