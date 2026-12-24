// El cuerpo caído con su equipo de verdad (pulido visual, 30 nov 2026). El cadáver de Pesadilla e Infierno (juego/cadaveres.ts)
// guarda lo que el héroe llevaba puesto: el cuerpo se ve con eso, no con la muerte horneada del equipo de salida. Se pinta en
// vivo con el mismo motor que el héroe con equipo (`pintarSuelto`, un obrero aparte, solo el último cuadro de morir en su
// rumbo, unos 0,2 a 0,4 s) y se guarda: en memoria y en su propia base de IndexedDB (`marca_cadaver`, los últimos 8), así la
// segunda vez sale al toque. Mientras se pinta va el horneado de salida. Con el equipo de salida, lo horneado tal cual.
// `__cadaverSalida` vuelve a lo de antes (siempre lo horneado).
import type { Cuadro } from '../motor/assets';
import { pintarSuelto, pintarSueltoB, cuadrosDeFirma, progresoPintura } from '../motor/pintor';
const modoB = () => (globalThis as { __modoAnim?: string }).__modoAnim === 'b';
/** El último cuadro de morir pintado aparte: en el modo B con el 3D (su último cuadro), si no con el motor. */
const ultimoMorir = (d: DatosHeroe, cu: any, firma: string, dir: string) => (modoB() ? pintarSueltoB(d.clase, cu, equipoDibujo(d), firma, 'morir', dir, [-1]) : pintarSuelto(cu, equipoVisual(d), 'morir', dir, 1, undefined, [ULTIMO_MORIR]));
import { cuerpoDe, equipoVisual, equipoDibujo, firmaVisual, type CadaverGuardado, type DatosHeroe } from '../juego/heroe';

const VER = 'p' + __PINTOR__;
/** El último cuadro de morir en el motor (las 8 claves, `CUADROS.morir`). */
const ULTIMO_MORIR = 7;
const listos = new Map<string, Cuadro | 'pintando' | null>();
let pintando = 0;

// ---------------- IndexedDB propia (la del pintor poda y se llevaría los héroes pintados)
let dbP: Promise<IDBDatabase | null> | null = null;
function db(): Promise<IDBDatabase | null> {
  return (dbP ??= new Promise((ok) => {
    const t = setTimeout(() => ok(null), 1200);
    try { const r = indexedDB.open('marca_cadaver', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => { clearTimeout(t); ok(r.result); }; r.onerror = () => { clearTimeout(t); ok(null); }; r.onblocked = () => { clearTimeout(t); ok(null); }; } catch { clearTimeout(t); ok(null); }
  }));
}
async function leer(k: string): Promise<any | null> {
  const d = await db(); if (!d) return null;
  return new Promise((ok) => { const tt = setTimeout(() => ok(null), 1500); try { const q = d.transaction('c').objectStore('c').get(k); q.onsuccess = () => { clearTimeout(tt); ok(q.result ?? null); }; q.onerror = () => { clearTimeout(tt); ok(null); }; } catch { clearTimeout(tt); ok(null); } });
}
async function escribir(k: string, v: any) {
  const d = await db(); if (!d) return;
  try {
    const st = d.transaction('c', 'readwrite').objectStore('c'); st.put(v, k);
    const ks = st.getAllKeys(); ks.onsuccess = () => { const all = (ks.result as string[]).filter((x) => x !== k); if (all.length > 7) for (const x of all.slice(0, all.length - 7)) st.delete(x); };
  } catch { /* sin espacio */ }
}
const aLienzo = (data: Uint8ClampedArray, w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(data), w, h), 0, 0); return c; };
const deCrudo = (r: any): Cuadro => ({ img: aLienzo(r.data, r.w, r.h), atlas: '', x: 0, y: 0, w: r.w, h: r.h, ax: r.ax, ay: r.ay } as Cuadro);

function guardar(k: string, q: Cuadro) { try { const cv = q.img as HTMLCanvasElement, data = cv.getContext('2d')!.getImageData(q.x, q.y, q.w, q.h).data; void escribir(k, { w: q.w, h: q.h, ax: q.ax, ay: q.ay, data }); } catch { /* nada */ } }

/**
 * Al caer (render/heroe_vivo.ts, una vez por muerte): el cuerpo que va a quedar es el de ahora, con lo puesto. Se guarda ya el
 * último cuadro de morir de cada rumbo que el pintor del mundo tenga pintado (el rumbo del cuerpo sale al revivir), y los que
 * falten se pintan de a uno mientras dura la muerte: al volver a la zona el cuerpo ya está.
 */
export async function precalentarCadaver(d: DatosHeroe) {
  if ((window as any).__cadaverSalida || (window as any).__cadaverEspera) return;
  const firma = firmaVisual(d); if (firma === 'base') return;
  const faltan: string[] = [];
  for (const dir of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']) {
    const k = `${VER}|${d.clase}|${firma}|${dir}`; if (listos.get(k)) continue;
    const ya = cuadrosDeFirma(firma, 'morir', dir);
    if (ya?.length) { listos.set(k, ya[ya.length - 1]); guardar(k, ya[ya.length - 1]); } else faltan.push(dir);
  }
  for (const dir of faltan) {
    const k = `${VER}|${d.clase}|${firma}|${dir}`; if (listos.get(k)) continue;
    const vieja = await leer(k); if (vieja) { listos.set(k, deCrudo(vieja)); continue; }
    const fs = await ultimoMorir(d, cuerpoDe(d), firma, dir);
    if (fs?.[0]) { listos.set(k, fs[0]); guardar(k, fs[0]); }
  }
}

/** El equipo visible de un cadáver (sus casillas, como si lo llevara puesto un héroe de esa clase). */
// (flojo del héroe: con el aspecto del héroe; antes salía con el cuerpo y la barba de la clase)
const datosDe = (clase: string, c: CadaverGuardado, h?: DatosHeroe | null) => ({ clase, equipo: c.equipo, armas2: c.armas2, aspecto: (h as any)?.aspecto } as unknown as DatosHeroe);

/**
 * El último cuadro de morir del cuerpo con lo que llevaba, si ya está pintado. Null: usar el horneado (equipo de salida,
 * mientras se pinta, o con la bandera). Pide pintarlo cuando el pintor de siempre terminó (no se pelean los núcleos).
 */
export function cuadroCadaver(clase: string, c: CadaverGuardado, dir: string, h?: DatosHeroe | null): Cuadro | null {
  if ((window as any).__cadaverSalida) return null;
  const d = datosDe(clase, c, (window as any).__cadaverEspera ? null : h), firma = firmaVisual(d);
  if (firma === 'base') return null;
  const k = `${VER}|${clase}|${firma}|${dir}`, v = listos.get(k);
  if (v !== undefined) return v === 'pintando' ? null : v;
  // (flojo del héroe) el último cuadro de morir que ya pintó el pintor del mundo con ese mismo equipo, si está
  const ya = cuadrosDeFirma(firma, 'morir', dir);
  if (ya?.length && !(window as any).__cadaverEspera) { listos.set(k, ya[ya.length - 1]); guardar(k, ya[ya.length - 1]); return ya[ya.length - 1]; }
  // (antes esperaba a que el pintor del mundo terminara: con el equipo recién cambiado, hasta un minuto con el de salida. Un
  // cuadro solo cuesta poco: va ya, en su propio obrero. `__cadaverEspera` vuelve a lo de antes)
  if (pintando || ((window as any).__cadaverEspera && progresoPintura < 1)) return null;
  listos.set(k, 'pintando'); pintando++;
  const fin = (q: Cuadro | null) => { listos.set(k, q); pintando--; (window as any).__cadaverPintados = ((window as any).__cadaverPintados ?? 0) + (q ? 1 : 0); };
  void (async () => {
    const t0 = performance.now();
    const ya = await leer(k);
    if (ya) { fin(deCrudo(ya)); (window as any).__cadaverMs = { idb: performance.now() - t0 }; return; }
    const fs = await ultimoMorir(d, (window as any).__cadaverEspera ? cuerpoDe(clase as any) : cuerpoDe(d), firma, dir);
    const q = fs?.[0] ?? null;
    (window as any).__cadaverMs = { pinta: performance.now() - t0 };
    if (q) guardar(k, q);
    fin(q);
  })();
  return null;
}
(window as any).__cadaverVivo = () => [...listos.entries()].map(([k, v]) => [k.slice(-40), v === 'pintando' ? 'pintando' : v ? `${v.w}x${v.h}` : null]);
/** Las pruebas: olvida lo listo en memoria (lo de la IndexedDB queda). */
(window as any).__olvidarCadaver = () => listos.clear();
