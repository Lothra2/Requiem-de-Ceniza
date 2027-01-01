// La hoja de vida del héroe (30 nov 2026): lo que se cuenta de él. Lo que sale del guardado (horas, muertes, nivel, actos,
// viajes) se lee ahí; lo que no (monstruos muertos, quién lo mató, el mejor hallazgo, las zonas pisadas, dónde cayó) se
// empieza a contar desde ahora en `hoja`, un campo opcional y ACOTADO: nada crece sin tope (las caídas son las últimas 6,
// los que lo mataron los 16 que más, las zonas son a lo sumo las del juego).
//
// Sin DOM y sin importar heroe.ts en tiempo de ejecución (heroe.ts importa este módulo).
import type { DatosHeroe } from './heroe';
import type { Objeto } from './objetos';

export interface CaidaHeroe { z: string; x: number; y: number; t: number; dif?: number; q?: string }
export interface HojaVida {
  /** Desde cuándo se cuenta (ms). */
  desde?: number;
  /** Monstruos muertos: comunes, élites (campeones y únicos) y jefes (de zona y de acto). */
  m?: [number, number, number];
  /** Quién lo mató: id del monstruo (o 'sangre', 'veneno', 'trampa', 'otro') y cuántas veces. A lo sumo 16. */
  q?: Record<string, number>;
  /** Las últimas caídas (a lo sumo 6): zona, dónde, cuándo, en qué dificultad y quién. */
  c?: CaidaHeroe[];
  /** Zonas pisadas (ids): a lo sumo las del juego. */
  z?: string[];
  /** El mejor objeto que encontró: nombre, rareza, nivel, base y cuándo. */
  mejor?: { n: [string, string]; r: string; nv: number; b: string; t: number };
}
export const TOPE_CAIDAS = 6, TOPE_QUIEN = 16;
/** `__hojaVieja`: no se cuenta nada nuevo (la hoja no se crea ni crece). */
const apagada = () => !!(globalThis as any).__hojaVieja;

export function hojaDe(d: DatosHeroe): HojaVida { return (d.hoja ??= { desde: Date.now() }); }

const RANGO: Record<string, number> = { gris: 0, normal: 1, magico: 2, raro: 3, conjunto: 4, unico: 5, legendario: 6 };
export const rangoObjeto = (o: { rareza: string; nivel: number }) => (RANGO[o.rareza] ?? 1) * 1000 + (o.nivel ?? 0);
/** Lo recogido: si es equipo y supera al mejor, pasa a ser el mejor. */
export function notarHallazgo(d: DatosHeroe, o: Objeto) {
  if (apagada() || !o || o.tipo !== 'equipo') return;
  const h = hojaDe(d), m = h.mejor;
  if (m && rangoObjeto({ rareza: m.r, nivel: m.nv }) >= rangoObjeto(o)) return;
  h.mejor = { n: [o.nombre[0], o.nombre[1]], r: o.rareza, nv: o.nivel, b: o.base, t: Date.now() };
}
/** Un monstruo muerto (los invocados, Thor y el Ceniciento no cuentan: no llegan acá). */
export function contarBaja(d: DatosHeroe, m: { calidad: number; def: { jefe?: boolean }; jefeZona?: boolean }) {
  if (apagada()) return;
  (globalThis as any).__codice3d?.baja(d, m); // (cuántos de cada uno, mundo3d/libro_codice.ts)
  const h = hojaDe(d), c = (h.m ??= [0, 0, 0]);
  if (m.def.jefe || m.jefeZona || m.calidad >= 3) c[2]++; else if (m.calidad >= 1) c[1]++; else c[0]++;
}
/** Cayó: dónde, en qué dificultad y quién (id del monstruo o la causa). */
export function anotarCaida(d: DatosHeroe, zona: string, x: number, y: number, quien: string) {
  if (apagada()) return;
  const h = hojaDe(d), q = (h.q ??= {});
  q[quien] = (q[quien] ?? 0) + 1;
  const ks = Object.keys(q);
  if (ks.length > TOPE_QUIEN) { const menos = ks.filter((k) => k !== quien).sort((a, b) => q[a] - q[b])[0]; delete q[menos]; }
  const c = (h.c ??= []);
  c.push({ z: zona, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, t: Date.now(), dif: d.dificultad ?? 0, q: quien });
  if (c.length > TOPE_CAIDAS) c.splice(0, c.length - TOPE_CAIDAS);
}
/** Entró a una zona. */
export function pisarZona(d: DatosHeroe, zona: string, tope = 200) {
  if (apagada()) return;
  const z = (hojaDe(d).z ??= []);
  if (!z.includes(zona) && z.length < tope) z.push(zona);
}
/** Quién lo mató más veces: [id, veces] o null. */
export function quienMas(d: DatosHeroe): [string, number] | null {
  const q = d.hoja?.q; if (!q) return null;
  let mej: [string, number] | null = null;
  for (const [k, v] of Object.entries(q)) if (!mej || v > mej[1]) mej = [k, v];
  return mej;
}
