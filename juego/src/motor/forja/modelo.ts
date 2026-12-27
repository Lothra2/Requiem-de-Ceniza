// El cuerpo que baja (mov/forja/<id>.fj, lo escribe herramientas/forja3d/exportar.py): puntos, triángulos, esqueleto y los nodos de su tela.
import { BASE } from './base';
export interface HuesoF { n: string; p: number; a: [number, number, number] }
export interface TelaF { n: string; base: number; nu: number; nv: number; ce: number; /** cuántas filas van pegadas al cuerpo (sin física) */ fi?: number; b: number[][]; w: number[][] }
export interface CabF { v: number; id: string; nv: number; ni: number; /** los de la malla liviana (la pelea) */ ni2: number; c: number[]; e: number; ua: number[]; ue: number[]; partes: { n: string; i: number; c: number; v: number; k: number }[]; huesos: HuesoF[]; telas: TelaF[]; [k: string]: any }
export interface ModeloF { cab: CabF; vert: Uint8Array; ind: Uint32Array }
/** Bytes por punto. */
export const PASO = 32;
const vivos = new Map<string, Promise<ModeloF>>();
async function abre(b: ArrayBuffer): Promise<ArrayBuffer> { const u = new Uint8Array(b, 0, 2); if (u[0] !== 0x1f || u[1] !== 0x8b) return b; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
/** Baja un cuerpo (una vez). */
export function bajarModelo(id: string): Promise<ModeloF> {
  let p = vivos.get(id); if (p) return p;
  p = (async () => { const r = await fetch(`${BASE}mov/forja/${id}.fj`); if (!r.ok) throw new Error(`${id}.fj ${r.status}`); const b = await abre(await r.arrayBuffer()), n = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) as CabF, o = 4 + n; return { cab, vert: new Uint8Array(b, o, cab.nv * PASO), ind: new Uint32Array(b, o + cab.nv * PASO, cab.ni + cab.ni2) }; })();
  vivos.set(id, p); p.catch(() => vivos.delete(id)); return p;
}
export const soltarModelo = (id: string) => { vivos.delete(id); };
/** Los puntos de una parte que cumplen algo (para sacar brasas de ahí): su lugar en reposo y su hueso más fuerte. */
export function puntosDe(m: ModeloF, partes: string[], vale: (calor: number, ao: number, curva: number, vari: number, v: number) => boolean): { p: [number, number, number]; h: number }[] {
  const { cab, vert } = m, d = new DataView(vert.buffer, vert.byteOffset, vert.byteLength), L: { p: [number, number, number]; h: number }[] = [];
  for (const q of cab.partes) { if (!partes.includes(q.n)) continue; for (let i = q.v; i < q.v + q.k; i++) { const o = i * PASO; if (!vale(vert[o + 24]! / 255, vert[o + 25]! / 255, vert[o + 26]! / 255, vert[o + 27]! / 255, d.getUint16(o + 30, true) / 65535 * cab.ue[1]! + cab.ua[1]!)) continue; let h = 0, w = -1; for (let k = 0; k < 4; k++) if (vert[o + 20 + k]! > w) { w = vert[o + 20 + k]!; h = d.getUint16(o + 12 + k * 2, true); } const f = (k: number) => (d.getInt16(o + k * 2, true) / 32767) * cab.e + cab.c[k]!; L.push({ p: [f(0), f(1), f(2)], h }); } } return L;
}
