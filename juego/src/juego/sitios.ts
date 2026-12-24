// Dónde poner algo en una zona ya hecha (24 dic 2026, para «La piedra boca abajo»): el sitio más cercano a donde se quiere donde un grupo de
// piezas cabe entero sobre piso libre al que se llega caminando, sin quedar detrás de un muro, sin caer encima de otra cosa y sin cerrarle el
// paso a nadie. Nada de esto toca la generación: se llama al entrar, sin azar, así la misma zona da siempre el mismo sitio.
import { REGISTRO, huellaDe } from '../../../src/engine/gotico/index';
import { cubierta, type Region } from '../mundo/siluetas';
import CAJAS_J from '../mundo/cajas_sprite.json';
import { puntoSalida, type ObjZ, type Zona } from '../mundo/zona';
import { datosLuz } from '../render/luz_forma';
import { queSeVe, S, type DatosLuz } from '../render/luz_pintor';

type Def = (typeof REGISTRO)[number];
let porId: Map<string, Def> | null = null;
export const defPieza = (id: string): Def | undefined => { if (!porId) { porId = new Map(); for (const d of REGISTRO) if (!porId.has(d.id)) porId.set(d.id, d); } return porId.get(id); };
const CAJAS = CAJAS_J as unknown as Record<string, [number, number, number, number]>;

/** Una pieza del grupo: su sitio respecto del centro (casillas) y, si no se dibuja todavía, `guarda` (solo reserva el lugar). */
export interface PiezaSitio { id: string; v: string; dx: number; dy: number; guarda?: boolean; /** Es la que hay que ver: nada le puede tapar más que un canto. */ ver?: boolean }
interface Puesta extends PiezaSitio { cx: number; cy: number; hw: number; hh: number; bloquea: boolean }

/** Todo lo que hace falta saber de la zona para buscar sitio (se arma una vez por entrada). */
export interface Terreno { z: Zona; /** Pasos caminando desde la puerta más cercana (-1 si no se llega). */ pasos: Int32Array; /** Celdas donde no va nada: puertas, jefe, lo que se usa. */ veda: Uint8Array; /** Las matas y piedritas sueltas: ceden su lugar (salen si algo se pone encima). */ matas: Map<number, ObjZ>; /** Lo alto de cada celda, como lo ve la luz (se arma si hace falta). */ luz?: DatosLuz }
const MATA = /pasto|matorral|arbusto|helecho|flores|cardos|_planta|ventisquero|guijarro|hojarasca/;
export function terrenoDe(z: Zona, extra: [number, number, number][] = []): Terreno {
  const { W, H } = z, pasos = new Int32Array(W * H).fill(-1), veda = new Uint8Array(W * H), cola: number[] = [];
  const pisa = (i: number) => z.bloq[i] === 0 || z.bloq[i] === 3;
  for (const [x, y] of Object.values(z.entradas)) { const i = Math.floor(y) * W + Math.floor(x); if (x >= 0 && y >= 0 && x < W && y < H && pisa(i) && pasos[i] < 0) { pasos[i] = 0; cola.push(i); } }
  for (let k = 0; k < cola.length; k++) { const i = cola[k], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = Y * W + X; if (pasos[n] < 0 && pisa(n)) { pasos[n] = pasos[i] + 1; cola.push(n); } } }
  const redondo = (x: number, y: number, r: number) => { for (let b = Math.max(0, Math.floor(y - r)); b <= Math.min(H - 1, Math.ceil(y + r)); b++) for (let a = Math.max(0, Math.floor(x - r)); a <= Math.min(W - 1, Math.ceil(x + r)); a++) if (Math.hypot(a - x, b - y) <= r) veda[b * W + a] = 1; };
  for (const [x, y] of Object.values(z.entradas)) redondo(x, y, 5);
  for (const s of z.salidas) { const [x, y] = puntoSalida(z, s); redondo(x, y, 6); }
  for (const s of z.spawns) if (s.tipo === 'jefe') redondo(s.cx, s.cy, 13);
  for (const o of z.objetos) if (o.tag || o.id === 'com_piedra_viaje' || o.capa === 'trampa') redondo(o.cx + (o.hw - 1) / 2, o.cy + (o.hh - 1) / 2, 1.2 + Math.max(o.hw, o.hh) / 2);
  for (const [x, y, r] of extra) redondo(x, y, r);
  const matas = new Map<number, ObjZ>();
  for (const o of z.objetos) if (!o.bloquea && !o.tag && o.hw * o.hh === 1 && MATA.test(o.id) && z.bloq[Math.round(o.cy) * W + Math.round(o.cx)] === 3) matas.set(Math.round(o.cy) * W + Math.round(o.cx), o);
  return { z, pasos, veda, matas };
}

const caja0 = (o: { cx: number; hw: number }) => Math.round(o.cx - (o.hw - 1) / 2), cajaY = (o: { cy: number; hh: number }) => Math.round(o.cy - (o.hh - 1) / 2);
/** Las piezas con el centro en (x, y): lo que bloquea o mide más de una celda va a celda entera; lo chico guarda su corrimiento. */
function poner(ps: PiezaSitio[], x: number, y: number): Puesta[] {
  return ps.map((p) => {
    const d = defPieza(p.id), [hw, hh] = d ? huellaDe(d, p.v) : [1, 1], bloquea = !!d?.bloquea && !d.plano, entera = bloquea || hw * hh > 1;
    return { ...p, hw, hh, bloquea, cx: entera ? Math.round(x + p.dx) : x + p.dx, cy: entera ? Math.round(y + p.dy) : y + p.dy };
  });
}
/** El dibujo de una pieza en puntos de la pantalla del mundo (como escena.ts), o null si no se sabe. */
function rect(id: string, v: string, cx: number, cy: number): [number, number, number, number] | null { const c = CAJAS[id + '|' + v]; if (!c) return null; const X = (cx - cy) * 16 - c[2], Y = (cx + cy + 1) * 8 - c[3]; return [X, Y, X + c[0], Y + c[1]]; }
const dentroDe = (r: [number, number, number, number], x: number, y: number) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
function region(r: [number, number, number, number]): Region { const xs: number[] = [], ys: number[] = []; for (let y = r[1] + 4; y < r[3] - 3; y += 6) for (let x = r[0] + 6; x < r[2] - 9; x += 6) { xs.push(x); ys.push(y); } return { x: Float32Array.from(xs), y: Float32Array.from(ys), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; }

/** Lo que alumbra: su charco de luz se corta a plomo contra lo alto que tiene delante (la luz con forma, luz_pintor.ts, trata hasta un monte ralo como un bloque). Cuánto se pierde, de 0 a 1. */
const ARDE = /velas|farol|linterna/;
function cortada(t: Terreno, cx: number, cy: number): number {
  const D = (t.luz ??= datosLuz(t.z)), X = (cx - cy) * 16, Y = (cx + cy + 1) * 8; let m = 0;
  for (let a = 0; a < 12; a++) for (const r of [18, 34, 50]) { queSeVe(D, X + Math.cos(a * Math.PI / 6) * r, Y + Math.sin(a * Math.PI / 6) * r * 0.5); if (S.cara && S.x + S.y > cx + cy + 1.2) m++; }
  return m / 36;
}
/** La vela del grupo que más luz pierde si el grupo va en (x, y). */
export const luzCortada = (t: Terreno, ps: PiezaSitio[], x: number, y: number) => Math.max(0, ...poner(ps, x, y).filter((p) => ARDE.test(p.id + p.v)).map((p) => cortada(t, p.cx, p.cy)));
/** Desde aquí una pieza ya no se reconoce detrás de lo que tiene delante. */
export const TAPADA = 0.35;
/** La pieza del grupo que más tapada queda si va en (x, y), de 0 a 1. */
export function masTapada(t: Terreno, ps: PiezaSitio[], x: number, y: number): number {
  const cerca = t.z.objetos.filter((o) => Math.abs(o.cx - x) < 24 && Math.abs(o.cy - y) < 24), mata = new Set<ObjZ>(t.matas.values());
  return Math.max(0, ...poner(ps, x, y).map((p) => { const r = rect(p.id, p.v, p.cx, p.cy); return r ? tapan(p, r, cerca, mata) : 0; }));
}
const tapan = (p: Puesta, r: [number, number, number, number], cerca: ObjZ[], mata: Set<ObjZ>) => cubierta(region(r), p.cx + p.cy + (p.hw + p.hh) / 2 - 1, cerca, (o) => !!defPieza(o.id)?.plano || mata.has(o as ObjZ));
/** ¿Entra el grupo con el centro en (x, y)? Devuelve cuánto molesta (0 nada) o null si no entra. */
function molesta(t: Terreno, ps: Puesta[], cerca: ObjZ[]): number | null {
  const { z } = t, { W, H } = z, suyas = new Set<number>();
  for (const p of ps) if (p.bloquea) for (let b = cajaY(p); b < cajaY(p) + p.hh; b++) for (let a = caja0(p); a < caja0(p) + p.hw; a++) suyas.add(b * W + a);
  for (const p of ps) {
    const x0 = caja0(p), y0 = cajaY(p);
    if (x0 < 2 || y0 < 2 || x0 + p.hw > W - 2 || y0 + p.hh > H - 2) return null;
    for (let b = y0; b < y0 + p.hh; b++) for (let a = x0; a < x0 + p.hw; a++) { const i = b * W + a; if ((z.bloq[i] !== 0 && !t.matas.has(i)) || t.pasos[i] < 0 || t.veda[i] || z.hueco?.[i]) return null; }
    // lo que bloquea va con todo su anillo pisable: se le da la vuelta, así no puede cerrar ningún paso
    if (p.bloquea) for (let b = y0 - 1; b <= y0 + p.hh; b++) for (let a = x0 - 1; a <= x0 + p.hw; a++) { const i = b * W + a; if (z.bloq[i] === 1 || z.bloq[i] === 2 || t.pasos[i] < 0) return null; if (suyas.has(i) && !(a >= x0 && a < x0 + p.hw && b >= y0 && b < y0 + p.hh)) return null; }
  }
  // lo que se ve: ni detrás de algo alto ni encima de otra cosa
  let k = 0;
  const mata = new Set<ObjZ>(t.matas.values());
  for (const p of ps) {
    const r = rect(p.id, p.v, p.cx, p.cy); if (!r) continue;
    const c = tapan(p, r, cerca, mata);
    if (p.ver && c > 0.2) return null;
    if (c > 0.02) k += c * 6 + (c > TAPADA ? 3 : 0);
    if (ARDE.test(p.id + p.v)) { const q = cortada(t, p.cx, p.cy); if (q > 0.04) k += q * 5; }
    const a = (r[2] - r[0]) * (r[3] - r[1]);
    for (const o of cerca) {
      if (defPieza(o.id)?.plano || mata.has(o)) continue; const q = rect(o.id, o.v, o.cx, o.cy); if (!q) continue;
      // (lo que se usa, un cofre o un santuario: ni él encima del centro de la pieza ni ella encima del suyo, o el clic se lo lleva el otro)
      if (o.tag && (dentroDe(q, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2) || dentroDe(r, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2))) return null;
      const w = Math.min(r[2], q[2]) - Math.max(r[0], q[0]), h = Math.min(r[3], q[3]) - Math.max(r[1], q[1]), b = (q[2] - q[0]) * (q[3] - q[1]);
      // (lo grande tiene la caja casi vacía: si tapa ya lo dijo `cubierta`, y si queda detrás es fondo)
      if (w <= 0 || h <= 0 || b > Math.max(a * 2.5, 9000)) continue;
      const f = (w * h) / Math.min(a, b); if (f > 0.06) k += (f - 0.06) * 5;
    }
  }
  return k;
}
/** El mejor sitio para el grupo a `R` casillas o menos de (x, y): lo que menos molesta y, si empatan, lo más cercano. */
export function buscarSitio(t: Terreno, ps: PiezaSitio[], x: number, y: number, R: number): { x: number; y: number; k: number } | null {
  const cerca = t.z.objetos.filter((o) => Math.abs(o.cx - x) < R + 20 && Math.abs(o.cy - y) < R + 20), cand: [number, number, number][] = [];
  const x0 = Math.round(x), y0 = Math.round(y);
  for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const d = Math.hypot(a, b); if (d <= R) cand.push([x0 + a, y0 + b, d]); }
  cand.sort((p, q) => p[2] - q[2]);
  let mejor: { x: number; y: number; k: number } | null = null;
  for (const [a, b, d] of cand) { const c = d * 0.1; if (mejor && c >= mejor.k) break; const m = molesta(t, poner(ps, a, b), cerca); if (m !== null && (!mejor || m + c < mejor.k)) mejor = { x: a, y: b, k: m + c }; }
  return mejor;
}
/** Pone el grupo de verdad en la zona. `hacer` recibe cada pieza ya puesta (para su tag y su dato). Lo que bloquea bloquea y lo demás queda como ocupado. */
export function ponerGrupo(t: Terreno, ps: PiezaSitio[], x: number, y: number, hacer: (o: ObjZ, p: PiezaSitio) => void): ObjZ[] {
  const z = t.z, out: ObjZ[] = [], van = poner(ps, x, y), fuera = new Set<ObjZ>();
  // las matas que quedan debajo o que el dibujo taparía a medias salen
  for (const p of van) {
    const r = rect(p.id, p.v, p.cx, p.cy);
    for (const [i, o] of t.matas) {
      const a = i % z.W, b = (i / z.W) | 0, dentro = a >= caja0(p) && a < caja0(p) + p.hw && b >= cajaY(p) && b < cajaY(p) + p.hh, q = r && rect(o.id, o.v, o.cx, o.cy);
      const w = r && q ? Math.min(r[2], q[2]) - Math.max(r[0], q[0]) : 0, h = r && q ? Math.min(r[3], q[3]) - Math.max(r[1], q[1]) : 0;
      if (dentro || (w > 0 && h > 0 && w * h > 0.35 * Math.min((r![2] - r![0]) * (r![3] - r![1]), (q![2] - q![0]) * (q![3] - q![1])))) { fuera.add(o); t.matas.delete(i); z.bloq[i] = 0; }
    }
  }
  if (fuera.size) z.objetos = z.objetos.filter((o) => !fuera.has(o));
  for (const p of van) {
    if (p.guarda) continue;
    const o: ObjZ = { id: p.id, v: p.v, cx: p.cx, cy: p.cy, hw: p.hw, hh: p.hh, bloquea: p.bloquea };
    for (let b = cajaY(p); b < cajaY(p) + p.hh; b++) for (let a = caja0(p); a < caja0(p) + p.hw; a++) { const i = b * z.W + a; if (p.bloquea) z.bloq[i] = 1; else if (!z.bloq[i]) z.bloq[i] = 3; }
    hacer(o, p); z.objetos.push(o); out.push(o);
  }
  return out;
}
/** Los lugares de la zona (los de los grupos y las marcas) del más lejos al más cerca de toda puerta, caminando. */
export function lejosDePuertas(t: Terreno): [number, number][] {
  const { z, pasos } = t, W = z.W;
  const c: [number, number][] = [...z.spawns.filter((s) => s.tipo !== 'jefe').map((s) => [s.cx, s.cy] as [number, number]), ...z.marcas.map((m) => [m.cx, m.cy] as [number, number])];
  const de = ([x, y]: [number, number]) => { let m = -1; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = Math.round(x) + a, Y = Math.round(y) + b; if (X >= 0 && Y >= 0 && X < W && Y < z.H) m = Math.max(m, pasos[Y * W + X]); } return m; };
  const l = c.map((p) => ({ p, d: de(p) })).filter((q) => q.d > 0).sort((a, b) => b.d - a.d || a.p[0] - b.p[0] || a.p[1] - b.p[1]).map((q) => q.p);
  if (l.length) return l;
  // (sin lugares: la celda más lejos de todas)
  let mi = -1; for (let i = 0; i < pasos.length; i++) if (pasos[i] > (mi < 0 ? 0 : pasos[mi])) mi = i;
  return mi < 0 ? [] : [[mi % W, Math.floor(mi / W)]];
}
