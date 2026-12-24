// Dónde está cada parte del héroe en el cuadro que se ve (flojo del héroe, 30 nov 2026). El motor arma el cuerpo sobre un
// esqueleto (`esqueleto` de cuerpo.ts: pelvis, torso, cabeza, brazos y piernas) y lo proyecta con `aPantalla`: el ancla del
// cuadro es el origen del mundo (entre los pies), así que cada articulación cae en (ax + sx, ay + sy) del cuadro, a puntos del
// cuadro. Con esto la sangre va en el torso y los brazos, el barro en las piernas, el desgaste de la armadura no toca la cara
// ni las manos, la respiración del cansado sabe dónde está el pecho y nada salta al girar: todo sigue a su hueso.
// Lo usan render/heroe_vivo.ts, render/desgaste.ts (por `metaDe`) y render/ambiente.ts (las huellas con el cuerpo de verdad).
import { esqueleto } from '../../../src/engine/gotico/cuerpo';
import type { Cuadro } from '../motor/assets';
import { cuerpoDe, equipoVisual, type DatosHeroe } from '../juego/heroe';
import { accionesClase } from '../juego/anim';
import { claveAspecto } from '../juego/aspecto';

type V3 = [number, number, number];
const KZ = Math.sqrt(1.5), VL = Math.hypot(1, 1, 1 / KZ);
/** Hacia dónde mira la cámara (lo mismo que en motor/hoja.ts): una cara se ve si su normal va contra esto. */
export const VISTA: V3 = [-1 / VL, -1 / VL, -1 / KZ / VL];
export const aPant = (p: V3): [number, number] => [p[0] - p[1], (p[0] + p[1]) / 2 - p[2] * KZ];

/** Lo que el cuadro muestra: la acción del motor, el rumbo (los ocho o 'rN') y el cuadro (con medios). */
export interface MetaCuadro { acc: string; dir: string; f: number }
const metas = new WeakMap<object, MetaCuadro>();
/** Lo anota quien elige el cuadro (render/heroe_vivo.ts): así las capas que se arman una vez por cuadro saben qué pose es. */
export const anotarMeta = (q: Cuadro, m: MetaCuadro) => { const v = metas.get(q); if (!v || v.acc !== m.acc || v.dir !== m.dir || Math.abs(v.f - m.f) > 1e-3) metas.set(q, m); };
export const metaDe = (q: Cuadro) => metas.get(q) ?? null;
/** Cuántos cuadros tiene la acción en el motor para esta clase (lo que pinta el pintor con f = 0..n-1). */
export const cuadrosClase = (clase: string, acc: string) => accionesClase(clase).find((a) => a[0] === acc)?.[1] ?? ({ quieto: 4, caminar: 8, correr: 8, atacar: 8, lanzar: 8, herido: 4, morir: 8 } as Record<string, number>)[acc] ?? 8;

/** Las partes del héroe a puntos del cuadro, desde el ancla. Lo 3D va también (las manchas miran hacia dónde da su cara). */
export interface Partes {
  e: any; S: number;
  cab: [number, number]; rCab: number;
  cuello: [number, number]; pecho: [number, number]; cadera: [number, number];
  hom: [number, number][]; codo: [number, number][]; mano: [number, number][];
  rod: [number, number][]; tob: [number, number][]; punta: [number, number][]; cad: [number, number][];
}
const cache = new Map<string, Partes | null>();
/** La clave del cuerpo: la clase y su aspecto (él o ella cambia el ancho y el paso). */
export const claveCuerpo = (d: DatosHeroe) => d.clase + '|' + claveAspecto(cuerpoDe(d.clase), (d as any).aspecto);

export function partesDe(d: DatosHeroe, m: MetaCuadro): Partes | null {
  const eq: any = equipoVisual(d), arma = eq.arma?.tipo ?? 'nada', izq = eq.izq?.tipo;
  const k = `${claveCuerpo(d)}|${arma}|${izq}|${m.dir}|${m.acc}|${m.f.toFixed(2)}`;
  const v = cache.get(k); if (v !== undefined) return v;
  let r: Partes | null = null;
  try {
    const e: any = esqueleto(cuerpoDe(d) as any, m.dir as any, m.acc as any, m.f, arma as any, izq as any);
    const P = (p: V3) => aPant(p);
    const cabC: V3 = e.cab(0, 0, e.cz), hz = e.hombroZ ?? e.zc + 18 * e.S;
    r = {
      e, S: e.S,
      cab: P(cabC), rCab: 4.6 * e.S,
      cuello: P(e.T(0, 0, hz + 1.5 * e.S)), pecho: P(e.T(1.5 * e.S, 0, (e.zc + hz) / 2 + 3 * e.S)), cadera: P(e.T(0, 0, e.zc)),
      hom: e.brazos.map((b: any) => P(b.hom)), codo: e.brazos.map((b: any) => P(b.codo)), mano: e.brazos.map((b: any) => P(b.mano)),
      cad: e.piernas.map((p: any) => P(p.cad)), rod: e.piernas.map((p: any) => P(p.rod)), tob: e.piernas.map((p: any) => P(p.tob)), punta: e.piernas.map((p: any) => P(p.punta)),
    };
  } catch { r = null; }
  if (cache.size > 3000) cache.clear();
  cache.set(k, r);
  return r;
}

/** Distancia del punto (x, y) al tramo a-b y dónde cae a lo largo (0 en a, 1 en b). */
export function aTramo(x: number, y: number, a: [number, number], b: [number, number]): [number, number] {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L));
  return [Math.hypot(a[0] + dx * u - x, a[1] + dy * u - y), u];
}

/**
 * Qué parte es cada punto de la silueta del cuadro (una vez por cuadro): 0 nada sabido, 1 cabeza, 2 cara (lo de abajo y
 * adelante de la cabeza), 3 manos, 4 brazos, 5 torso, 6 piernas, 7 pies; y `pierna` (0 en la cadera, 1 en el tobillo, 1,2
 * la punta del pie) para lo que sube por las botas. Lo que no cae cerca de ningún hueso (el arma, la capa al vuelo) queda 0.
 */
export interface MapaPartes { parte: Uint8Array; pierna: Float32Array }
const mapas = new WeakMap<object, MapaPartes>();
export function mapaPartes(q: Cuadro, P: Partes, a: Uint8Array | Uint8ClampedArray, w: number, h: number): MapaPartes {
  const ya = mapas.get(q); if (ya && ya.parte.length === w * h) return ya;
  const parte = new Uint8Array(w * h), pierna = new Float32Array(w * h).fill(-1), S = P.S;
  const off = (p: [number, number]): [number, number] => [q.ax + p[0], q.ay + p[1]];
  const cab = off(P.cab), cue = off(P.cuello), pec = off(P.pecho), cad = off(P.cadera);
  const hom = P.hom.map(off), codo = P.codo.map(off), mano = P.mano.map(off), cadP = P.cad.map(off), rod = P.rod.map(off), tob = P.tob.map(off), pun = P.punta.map(off);
  // la cara: el lado de la cabeza que mira hacia F (hacia la cámara si F va contra VISTA)
  const F = P.e.F as V3, cara = aPant([F[0] * 2.4 * S, F[1] * 2.4 * S, -1.2 * S]), mira = F[0] * VISTA[0] + F[1] * VISTA[1] < 0.05;
  const rC = P.rCab;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!a[i]) continue;
    let best = 0, dB = 1e9;
    const prueba = (p: number, d: number) => { if (d < dB) { dB = d; best = p; } };
    const dc = Math.hypot(x - cab[0], y - cab[1]);
    if (dc < rC) prueba(mira && Math.hypot(x - cab[0] - cara[0], y - cab[1] - cara[1]) < rC * 0.72 ? 2 : 1, dc * 0.6);
    for (let s = 0; s < mano.length; s++) {
      prueba(3, Math.hypot(x - mano[s][0], y - mano[s][1]) * 0.8 - 1.2 * S);
      prueba(4, aTramo(x, y, hom[s], codo[s])[0] - 0.4 * S); prueba(4, aTramo(x, y, codo[s], mano[s])[0] - 0.3 * S);
    }
    prueba(5, Math.min(aTramo(x, y, cue, pec)[0], aTramo(x, y, pec, cad)[0]) - 4.2 * S);
    for (let s = 0; s < cadP.length; s++) {
      const [d1, u1] = aTramo(x, y, cadP[s], rod[s]), [d2, u2] = aTramo(x, y, rod[s], tob[s]), [d3] = aTramo(x, y, tob[s], pun[s]);
      if (d3 - 1.2 * S < dB && d3 < 2.4 * S) { dB = d3 - 1.2 * S; best = 7; pierna[i] = 1.15; }
      if (d2 - 1.6 * S < dB) { dB = d2 - 1.6 * S; best = 6; pierna[i] = 0.5 + 0.5 * u2; }
      if (d1 - 2.4 * S < dB) { dB = d1 - 2.4 * S; best = 6; pierna[i] = 0.5 * u1; }
    }
    // lejos de todo hueso (el arma, la capa que vuela, el escudo): sin parte
    parte[i] = dB < 2.6 * S ? best : 0;
    if (parte[i] !== 6 && parte[i] !== 7) pierna[i] = -1;
  }
  const r = { parte, pierna }; mapas.set(q, r); return r;
}

/** Las partes a K veces (el muñeco del inventario se pinta a K veces el alto: el esqueleto escala igual). */
export function escalarPartes(P: Partes, K: number): Partes {
  if (K === 1) return P;
  const e2 = (p: [number, number]): [number, number] => [p[0] * K, p[1] * K], l = (ps: [number, number][]) => ps.map(e2);
  return { e: P.e, S: P.S * K, cab: e2(P.cab), rCab: P.rCab * K, cuello: e2(P.cuello), pecho: e2(P.pecho), cadera: e2(P.cadera), hom: l(P.hom), codo: l(P.codo), mano: l(P.mano), rod: l(P.rod), tob: l(P.tob), punta: l(P.punta), cad: l(P.cad) };
}
const fueras = new WeakMap<object, { k: string; m: Uint8Array }>();
/**
 * Lo que no es armadura en el cuadro (la cara, la cabeza sin casco, las manos sin guantes), para el desgaste
 * (render/desgaste.ts). `__desgasteCara`: como antes (el desgaste apagaba también la cara). `q` lleva su máscara de silueta.
 */
export function fueraArmadura(d: DatosHeroe, q: Cuadro, meta: MetaCuadro | null, a: Uint8Array | null, w: number, h: number, K = 1): Uint8Array | null {
  if ((window as any).__desgasteCara || !meta || !a) return null;
  const eq = d.equipo, k = `${eq.cabeza ? 1 : 0}${eq.manos ? 1 : 0}|${meta.acc}|${meta.dir}|${meta.f}|${K}`, ya = fueras.get(q); if (ya && ya.k === k) return ya.m;
  const P0 = partesDe(d, meta); if (!P0) return null;
  const MP = mapaPartes(q, escalarPartes(P0, K), a, w, h);
  const m = new Uint8Array(w * h), pa = MP.parte;
  for (let i = 0; i < m.length; i++) { const p = pa[i]; if (p === 2 || (p === 1 && !eq.cabeza) || (p === 3 && !eq.manos)) m[i] = 1; }
  fueras.set(q, { k, m }); return m;
}
