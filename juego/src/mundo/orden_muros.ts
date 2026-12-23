// El orden de las piezas grandes contra los muros (23 dic 2026: en la Galería de los Dormidos una duna de relleno, detrás del muro, se pintaba encima de los
// nichos). Un muro se pinta en franjas de una celda, cada una con el número de su celda; lo demás de varias celdas iba entero con el número de su punta de
// adelante. Una pieza de 6 x 4 que está detrás de un muro largo puede tener esa punta más adelante que la celda del muro que la tapa. Acá, una vez por zona,
// se mira cada pieza grande contra las franjas que su dibujo pisa: cuáles le quedan delante de verdad y cuáles detrás (por la celda de su huella en esa misma
// diagonal), y se elige un solo número que cumpla con todas. Si no hay ninguno (un muro delante de una punta y otro detrás de la otra) la pieza va partida en
// tiras (orden_piezas.ts), que siempre caen bien. No cuesta nada por cuadro. Sin DOM: lo usan escena.ts y la prueba t4147. `__ordenSinMuros` lo de antes.
import { siluetaToda as silueta, profDe } from './siluetas';
export type ObjM = { id: string; v: string; cx: number; cy: number; hw: number; hh: number; capa?: string };
export interface OrdenMuros { prof: Map<ObjM, number>; partir: Set<ObjM>; n: number; malos: number; ver: string[] }
const P = 12;
/** (los monumentos y la catedral van armados en piezas con su propio orden, probado aparte) */
const MONUMENTO = /^(mon_|abo_catedral)/;
interface Franja { x: number; y: number; X: number; p: number; b: number[] } // (b: las filas de 12 puntos, en pantalla, donde el muro es opaco)
/** ¿Va en franjas? (lo mismo que franjasDe en escena.ts: largo de 3 o más y angosto) */
export const enFranjas = (o: ObjM) => { const L = Math.max(o.hw, o.hh), C = Math.min(o.hw, o.hh); return L >= 3 && C * 2 <= L; };
export function ordenMuros(z: { objetos: ObjM[] }, plano: (o: ObjM) => boolean, pisable: (o: ObjM) => boolean, muro: (id: string) => boolean): OrdenMuros {
  const out: OrdenMuros = { prof: new Map(), partir: new Set(), n: 0, malos: 0, ver: [] }, cubo = new Map<number, Franja[]>();
  // las franjas de todo lo largo, por columnas de 64 puntos y bandas de 32 celdas de fondo
  const pon = (f: Franja) => { const k = Math.floor(f.X / 64) * 4096 + ((f.x + f.y) >> 4); let l = cubo.get(k); if (!l) cubo.set(k, (l = [])); l.push(f); };
  for (const o of z.objetos) {
    if (!enFranjas(o) || !muro(o.id) || plano(o) || pisable(o)) continue; const s = silueta(o.id, o.v); if (!s) continue;
    const enX = o.hw > o.hh, L = Math.max(o.hw, o.hh), a0 = enX ? Math.round(o.cx - (o.hw - 1) / 2) : Math.round(o.cy - (o.hh - 1) / 2), X0 = (o.cx - o.cy) * 16 + s.x0 * P, Y0 = (o.cx + o.cy + 1) * 8 + s.y0 * P;
    for (let k = 0; k < L; k++) {
      const x = enX ? a0 + k : o.cx, y = enX ? o.cy : a0 + k, X = (x - y) * 16, b: number[] = [], i = Math.floor((X - X0) / P); if (i < 0 || i >= s.w) continue;
      for (let j = 0; j < s.h; j++) if (s.b[j * s.w + i]) b.push(Math.round((Y0 + j * P) / P));
      if (b.length) pon({ x, y, X, b, p: (enX ? x + o.cy + (1 + o.hh) / 2 : o.cx + y + (o.hw + 1) / 2) - 1.1 });
    }
  }
  if (!cubo.size) return out;
  for (const o of z.objetos) {
    if (o.hw * o.hh < 2 || enFranjas(o) || MONUMENTO.test(o.id) || o.capa === 'monumento' || plano(o) || pisable(o)) continue; const s = silueta(o.id, o.v); if (!s) continue; out.n++;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), x1 = x0 + o.hw - 1, y1 = y0 + o.hh - 1, dmin = x0 - y1, dmax = x1 - y0;
    const adelante = (d: number) => { const e = Math.max(dmin, Math.min(dmax, d)), x = Math.min(x1, y1 + e); return 2 * x - e; }, atras = (d: number) => { const e = Math.max(dmin, Math.min(dmax, d)), x = Math.max(x0, y0 + e); return 2 * x - e; };
    const X0 = (o.cx - o.cy) * 16 + s.x0 * P, Y0 = (o.cx + o.cy + 1) * 8 + s.y0 * P, S = o.cx + o.cy; let lo = -Infinity, hi = Infinity, peor = 0; const p0 = profDe(o);
    for (let c = Math.floor((X0 - 8) / 64); c <= Math.floor((X0 + s.w * P + 8) / 64); c++) for (let f = (S - 40) >> 4; f <= (S + 40) >> 4; f++) for (const q of cubo.get(c * 4096 + f) ?? []) {
      const i = Math.floor((q.X - X0) / P); if (i < 0 || i >= s.w) continue; let n = 0; for (const b of q.b) { const j = Math.floor((b * P - Y0) / P); if (j >= 0 && j < s.h && s.b[j * s.w + i]) n++; }
      if (n < 1) continue; const d = q.x - q.y, t = q.x + q.y;
      if (t > adelante(d)) { hi = Math.min(hi, q.p); if (p0 >= q.p) peor += n; } else if (t < atras(d)) { lo = Math.max(lo, q.p); if (p0 <= q.p) peor += n; }
    }
    if (p0 > lo && p0 < hi) continue; out.malos++; if (out.ver.length < 400) out.ver.push(`${o.id}|${o.v} ${o.cx},${o.cy} ${o.hw}x${o.hh} ${o.capa ?? '-'} ${peor}`);
    if (lo + 0.04 < hi) out.prof.set(o, Math.max(lo + 0.02, Math.min(hi - 0.02, p0))); else out.partir.add(o);
  }
  return out;
}
