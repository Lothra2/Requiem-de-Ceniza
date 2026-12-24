// La gente y los animales de las aldeas andan de a pasos enteros (24 dic 2026, Rick: "No quiero que los personajes patinen, que si corren sean proporcional a sus zancadas. Por
// favor quiero perfección").
//
// Antes el cuerpo iba en línea recta a cualquier ángulo y el dibujo lo seguía en uno de sus 8 rumbos: cruzado hasta 22°, con el pie corrigiéndose a tirones; al arrancar, al
// pararse, al darse vuelta y cuando el héroe lo apartaba, los pies resbalaban. Aquí es al revés: el paso manda y el cuerpo va adonde el paso lo lleva.
//  - De cada cuerpo se sabe dónde tiene cada pie en cada cuadro (`pies` del horneado para la gente, datos/pies_aldea.json para los animales: las patas en diagonal son un apoyo).
//  - Un cuerpo es una fila de cuadros por venir. De un cuadro al siguiente hay un pie que no se mueve del piso y el cuerpo queda donde ese pie lo deja; cuando el peso pasa de un
//    pie al otro, el que cae cae donde haga falta. La posición del cuerpo (e.x, e.y) sale de ahí: nadie la empuja.
//  - Se anda solo por los 8 rumbos en que el cuerpo está dibujado, en tramos rectos, y se dobla sobre el pie apoyado en la pose de pasada (los pies juntos). Se arranca y se frena
//    en esa misma pose. Para darse vuelta en el sitio se marca el paso. Para apartarse se da un paso de verdad.
//  - Para llegar justo adonde se va, el paso se alarga o se acorta como en la vida: hasta un 4 % repartido en todo el apoyo (una décima de punto por cuadro) y, si hace falta más,
//    con un paso corto que se saltea el estirón. Corriendo, lo que cambia es el vuelo.
//  - La cadencia es la de un cuerpo de verdad (el ciclo de un adulto dura 1,2 a 1,4 s) y la velocidad es la que da su zancada, la de ESE cuerpo a su tamaño.
// Nada de esto se guarda. `__pasoAldeaViejo` vuelve al andar de antes.
import PIES_ALDEA from '../datos/pies_aldea.json';
import { manifiesto, cuadrosMonstruo, atlasListo, tenerAMano } from '../motor/assets';
import { pasable, type Zona } from '../mundo/zona';
import type { Dir } from '../../../src/engine/gotico/figura';
import type { Ent } from './mundo';

type V2 = [number, number];
const G = globalThis as any, R2 = Math.SQRT1_2;
/** Los rumbos en orden de giro (hacia la derecha del que anda) y hacia dónde va cada uno en el mundo. */
export const GIRO: Dir[] = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
const U: V2[] = [[1, 0], [R2, R2], [0, 1], [-R2, R2], [-1, 0], [-R2, -R2], [0, -1], [R2, -R2]];
/** Cuántos rumbos hay que girar de `a` a `b` (-3 a 4; más es a la derecha). */
const vuelta = (a: number, b: number) => { const d = ((b - a + 12) % 8) - 4; return d === -4 ? 4 : d; };
/** (adelante, derecha) del cuerpo que mira a `d`, en el mundo. */
const mundo = (d: number, f: number, r: number): V2 => [U[d][0] * f - U[d][1] * r, U[d][1] * f + U[d][0] * r];

export const pasoViejo = () => !!(G.__pasoAldeaViejo || G.__piesViejos);

// ------------------------------------------------------------------ lo que se sabe de cada cuerpo
/** Una marcha (caminar o correr) de un cuerpo. Los dos apoyos son 0 y 1; las medidas van en unidades del juego (16 por casilla) a escala 1. */
export interface Marcha {
  n: number;
  /** dónde toca el piso cada apoyo en cada cuadro (null: en el aire) */
  c: (V2 | null)[][];
  /** lo mismo, también en el aire (para las costuras del paso corto) */
  todo: V2[][];
  /** el apoyo que sostiene de cada cuadro al siguiente (-1: en vuelo) y lo que avanza el cuerpo */
  sost: number[]; av: V2[];
  /** el cuadro en que el otro pie pasa al lado del apoyado */
  pas: [number, number];
  /** cuadros y avance de una pasada a la otra (medio ciclo), saliendo con cada apoyo */
  T: [number, number]; medio: [number, number]; med: number; vuela: boolean;
  cortos: [Corto[], Corto[]];
  /** el paso corto más largo que se puede dar saliendo con cada apoyo (parte del medio ciclo) */
  maxCorto: [number, number];
  /** lo que dura el ciclo a su paso natural (segundos), si vino con el horneado */
  t: number;
  /** cada apoyo son dos patas en diagonal: plantadas las dos no puede dar la vuelta */
  cuatro: boolean;
  /** con qué nombre están sus cuadros (`p_caminar` los de quien ya caminaba en su atlas de siempre) */
  dib: string;
}
/** Un paso corto: del cuadro `i` (sostiene el de atrás) se cae directo en el `j` (ya sostiene el de adelante). `base`: lo que avanza sin contar el salto. */
interface Corto { i: number; j: number; ni: number; nj: number; base: number; atras: number; adel: number }
/** Quien anda con cuadros guardados con otro nombre: el hermano Ciro lleva el cuerpo de un monstruo, y su paso y su reposo del pueblo son suyos. */
const COMO: Record<string, string> = { penitente: 'al1_ciro' };
export interface Cuerpo { /** con qué nombre están sus cuadros */ sp: string; cam: Marcha | null; cor: Marcha | null; /** dónde tiene cada apoyo parado */ g: [V2, V2]; /** el apoyo de la izquierda */ izq: number; patas: number }
const memo = new Map<string, Cuerpo | null>();

/** Al caer un paso corto el cuerpo avanza de un cuadro al otro hasta esto (en cuadros de andar): el pie de adelante todavía está en el aire, así que cae donde haga falta. */
const SALTO = 2.6;
interface Apoyos { c: (V2 | null)[][]; todo: V2[][]; t?: number }
const med = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
/** Los apoyos de la gente: el talón cuando cae, la planta mientras sostiene, hasta que despega la punta. */
function deGente(fr: number[][][]): Apoyos {
  const n = fr.length, c: (V2 | null)[][] = [[], []], todo: V2[][] = [[], []];
  for (const s of [0, 1]) {
    const q = fr.map((f) => f[s]), bm = Math.min(...q.map((x) => x[5])), am = Math.min(...q.map((x) => x[2])), plano = q.map((x) => x[5] <= bm + 0.5), talon = q.map((x, k) => !plano[k] && x[2] <= am + 0.5);
    // el tramo más largo seguido en el piso
    let ini = 0, largo = 0; for (let k = 0; k < n; k++) { if (!(plano[k] || talon[k]) || plano[(k + n - 1) % n] || talon[(k + n - 1) % n]) continue; let l = 0; while (l < n && (plano[(k + l) % n] || talon[(k + l) % n])) l++; if (l > largo) { largo = l; ini = k; } }
    let p0 = ini; while (!plano[p0 % n] && p0 < ini + largo) p0++; const f0 = q[p0 % n], ex = f0[3] - f0[0], el = f0[4] - f0[1];
    for (let k = 0; k < n; k++) { const en = ((k - ini + n) % n) < largo; todo[s][k] = [q[k][3], q[k][4]]; c[s][k] = !en ? null : plano[k] ? [q[k][3], q[k][4]] : [q[k][0] + ex, q[k][1] + el]; }
  }
  return { c, todo };
}
/** Con el paso firme del horneado (`pies.firme`: zancada, parte del ciclo apoyado, medio de cada apoyo y dónde cae): el pie que pisa barre parejo lo que avanza el cuerpo. */
function deFirme(fr: number[][][], [z, be, m0, m1, a0, d0, a1, d1, t]: number[]): Apoyos {
  const n = fr.length, c: (V2 | null)[][] = [[], []], todo: V2[][] = [[], []]; for (const s of [0, 1]) for (let k = 0; k < n; k++) { const d = ((((k / n - (s ? m1 : m0) + 0.5) % 1) + 1) % 1) - 0.5, en = Math.abs(d) <= be / 2 + 1e-3, p: V2 = en ? [(s ? a1 : a0) - z * d, s ? d1 : d0] : [fr[k][s][3], fr[k][s][4]]; todo[s][k] = p; c[s][k] = en ? p : null; }
  return { c, todo, t };
}
/** Los de los animales: dos patas, o las cuatro de a pares en diagonal. */
function deBicho(fr: number[][][]): Apoyos {
  const par = fr[0].length === 4 ? [[0, 3], [1, 2]] : [[0], [1]], c: (V2 | null)[][] = [[], []], todo: V2[][] = [[], []];
  par.forEach((ids, s) => fr.forEach((f, k) => { const p = ids.map((i) => f.find((x) => x[0] === i)!), m: V2 = [med(p.map((x) => x[1])), med(p.map((x) => x[2]))]; todo[s][k] = m; c[s][k] = p.every((x) => x[3] <= 0.16) ? m : null; }));
  return { c, todo };
}
function armar({ c, todo, t }: Apoyos): Marcha | null {
  const n = c[0].length, sost: number[] = [], av: V2[] = [], cayo = (a: number, k: number) => { let l = 0; while (l < n && c[a][(k - l + 2 * n) % n]) l++; return l; };
  for (let k = 0; k < n; k++) { const k1 = (k + 1) % n, l = [0, 1].filter((a) => c[a][k] && c[a][k1]); const h = l.length === 2 ? (cayo(0, k) <= cayo(1, k) ? 0 : 1) : l.length ? l[0] : -1; sost.push(h); av.push(h < 0 ? [0, 0] : [c[h][k]![0] - c[h][k1]![0], c[h][k]![1] - c[h][k1]![1]]); }
  const md = med(av.filter((_, k) => sost[k] >= 0).map((v) => v[0])); if (!(md > 0.05)) return null; av.forEach((v, k) => { if (sost[k] < 0) v[0] = md; });
  const pas = [0, 1].map((a) => { let m = -1, d = 1e9; for (let k = 0; k < n; k++) { if (!c[a][k] || c[1 - a][k]) continue; const x = Math.abs(todo[1 - a][k][0] - c[a][k]![0]); if (x < d) { d = x; m = k; } } return m; }) as [number, number]; if (pas[0] < 0 || pas[1] < 0) return null;
  const T = [0, 1].map((a) => (pas[1 - a] - pas[a] + n) % n) as [number, number], medio = [0, 1].map((a) => { let s = 0; for (let t = 0; t < T[a]; t++) s += av[(pas[a] + t) % n][0]; return s; }) as [number, number];
  const cortos = [0, 1].map((a) => { const b = 1 - a, L: Corto[] = []; let ai = 0; for (let ni = 0; ni < T[a]; ni++) { const i = (pas[a] + ni) % n; if (!c[a][i] || c[b][i]) break; let bj = 0; for (let nj = 0; nj < T[a]; nj++) { const j = (pas[b] - nj + n) % n; if (!c[b][j] || c[a][j]) break; if (ni + nj < T[a] - 1) L.push({ i, j, ni, nj, base: ai + bj, atras: todo[a][j][0] - c[a][i]![0], adel: c[b][j]![0] - todo[b][i][0] }); bj += av[(j - 1 + n) % n][0]; } ai += av[i][0]; } return L; }) as [Corto[], Corto[]];
  const maxCorto = [0, 1].map((a) => Math.min(0.94, Math.max(0.5, ...cortos[a].map((o) => (o.base + SALTO * md) / medio[a])))) as [number, number];
  return { n, c, todo, sost, av, pas, T, medio, maxCorto, med: md, vuela: sost.includes(-1), cortos, t: t ?? 0, dib: '', cuatro: false };
}
/** Lo que se sabe de un cuerpo (null: no camina, o todavía no se horneó dónde pisa). */
export function cuerpoDePies(sp0: string): Cuerpo | null {
  let q = memo.get(sp0); if (q !== undefined) return q; const sp = COMO[sp0] && cuadrosMonstruo(COMO[sp0], 'p_quieto', 's').length ? COMO[sp0] : sp0; const m = (manifiesto() as any)?.pies?.[sp], b = (PIES_ALDEA as any)[sp]; if (!manifiesto()) return null;
  const mar = (acc: string): Marcha | null => { if (cuadrosMonstruo(sp, 'p_' + acc, 's').length) acc = 'p_' + acc; const f = b?.[acc] ? deBicho(b[acc]) : m?.[acc]?.length ? (m.firme?.[acc] ? deFirme(m[acc], m.firme[acc]) : deGente(m[acc])) : null, nV = cuadrosMonstruo(sp, acc, 's').length, M = f && nV === f.c[0].length ? armar(f) : null; if (M) { M.dib = acc; M.cuatro = b?.[acc]?.[0]?.length === 4; } return M; };
  const cam = mar('caminar'), cor = mar('correr'), M = cam ?? cor; if (!M) { q = null; } else {
    const qb = b?.quieto?.[0] as number[][] | undefined, qm = m?.quieto?.[0] as number[][] | undefined, g: [V2, V2] = qb ? ((): [V2, V2] => { const f = deBicho([qb]); return [f.todo[0][0], f.todo[1][0]]; })() : qm ? [[qm[0][3], qm[0][4]], [qm[1][3], qm[1][4]]] : [M.c[0][M.pas[0]]!, M.c[1][M.pas[1]]!];
    q = { sp, cam, cor, g, izq: g[0][1] <= g[1][1] ? 0 : 1, patas: b?.caminar?.[0]?.length ?? 2 };
  }
  memo.set(sp0, q); return q;
}

// ------------------------------------------------------------------ el estado de cada uno
export type Acc = 'quieto' | 'caminar' | 'correr';
interface Cuadro { acc: Acc; k: number; d: number; a: number; x: number; y: number; dur: number }
/** Un tramo recto de la ruta: rumbo y adónde llega. */
interface Tramo { d: number; x: number; y: number }
interface Ruta { L: Tramo[]; i: number; gx: number; gy: number; /** los pasos que le quedan antes de pensarlo de nuevo (nadie se va caminando sin fin) */ n: number }
export interface Paso { acc: Acc; k: number; d: number; a: number; x: number; y: number; t: number; dur: number; cola: Cuadro[]; sp: string; r: Ruta | null; pide: Pide | null; espera: number; veces: number; rodeos: number; /** ya terminó de ir a ese punto, o supo que no se puede */ fue: V2 | null; no: boolean; /** con qué pie sostuvo la última vez que marcó el paso */ ult: number; /** lo que lleva esperando que bajen los cuadros de su paso */ baja: number }
/** Quien anda: un vecino, un animal o uno con nombre. */
export interface Andante extends Ent { pz?: Paso; vivo: { sprite: string; accVis: string; tOficio: number } }
/** Los cuerpos de los que hay que apartarse, con su paso (los junta juego/aldea.ts una vez por cuadro). */
export interface Bulto { x: number; y: number; r: number; e: Ent; vx: number; vy: number }
export const bultos: { L: Bulto[] } = { L: [] };

/** Los cuadros del paso van en su propia hoja (`alp_*`) y el teléfono la suelta cuando nadie anda: sin ella el cuerpo se correría con la última figura que se vio. El primer paso espera a que esté. */
const hojas = new Map<string, string[]>();
function aMano(sp: string, acc: string): boolean {
  if (typeof Image === 'undefined') return true; const C = cuerpoDePies(sp); acc = (C && marchaDe(C, acc as Acc).dib) || acc; sp = C?.sp ?? sp; const k = sp + '/' + acc; let l = hojas.get(k); if (!l) { l = [...new Set(GIRO.flatMap((d) => cuadrosMonstruo(sp, acc, d).map((q) => q.atlas)))]; if (l.length) hojas.set(k, l); }
  tenerAMano(l); return l.every(atlasListo);
}
const idx = (d: Dir) => Math.max(0, GIRO.indexOf(d)), esc = (e: Ent) => ((e as any).escala ?? 1) / 16;
/** Al día con el cuerpo: si lo movieron de afuera (entró al pueblo, bajó volando) empieza parado donde está. */
function estado(e: Andante): Paso {
  let p = e.pz; if (!p || Math.abs(p.x - e.x) > 1e-6 || Math.abs(p.y - e.y) > 1e-6) p = e.pz = { acc: 'quieto', k: 0, d: idx(e.dir), a: -1, x: e.x, y: e.y, t: 0, dur: 0, cola: [], sp: e.vivo.sprite, r: null, pide: null, espera: 0, veces: 0, rodeos: 0, fue: null, no: false, ult: 0, baja: 0 };
  if (p.acc === 'quieto' && !p.cola.length) p.d = idx(e.dir); p.sp = e.vivo.sprite; return p;
}
function poner(e: Andante, p: Paso, q: Cuadro) {
  if (G.__piesLog && q.acc !== 'quieto') { const C = cuerpoDePies(p.sp), M = C && marchaDe(C, q.acc as Acc), z = ((p as any).alz ??= [0, 0]); if (M) for (const a of [0, 1]) if (!M.c[a][q.k]) z[a]++; } // (para t5152: cuántas veces levantó cada pie, también en los cuadros que no llegó a verse)
  e.recorrido = (e.recorrido ?? 0) + Math.hypot(q.x - p.x, q.y - p.y); if (q.acc !== 'quieto' && q.d !== undefined) (e as any).rumbo = q.d * (Math.PI / 4);
  p.acc = q.acc; p.k = q.k; p.d = q.d; p.a = q.a; p.dur = q.dur; e.x = p.x = q.x; e.y = p.y = q.y; e.dir = GIRO[q.d]; if (q.a >= 0) p.ult = q.a; const W = e.vivo; if (W.accVis !== q.acc) { W.accVis = q.acc; W.tOficio = 0; }
}
/** Pasa el tiempo: muestra los cuadros que tocan. true si no queda ninguno por venir. */
function tic(e: Andante, p: Paso, dt: number): boolean { p.t += dt; while (p.cola.length && p.t >= p.dur) { p.t -= p.dur; poner(e, p, p.cola.shift()!); } if (!p.cola.length && p.t > p.dur) p.t = p.acc === 'quieto' ? 0 : p.dur; return !p.cola.length; }
export const enPaso = (e: Andante) => !!e.pz && (e.pz.cola.length > 0 || e.pz.acc !== 'quieto');
/** Se olvida de por dónde iba (cambió de plan). Lo que ya empezó a dar lo termina. */
export function olvida(e: Andante) { const p = e.pz; if (!p) return; p.r = null; p.espera = 0; p.veces = 0; p.rodeos = 0; p.fue = null; p.no = false; if (p.pide) { p.pide.fuera = true; p.pide = null; } }
export const descarta = (e: Andante) => { olvida(e); e.pz = undefined; };

/** El último cuadro previsto: desde ahí se decide lo que sigue. */
const fin = (p: Paso): Cuadro => p.cola[p.cola.length - 1] ?? p;
/** Dónde está plantado, o dónde queda al terminar lo que está dando. Al girar el cuerpo se mece sobre un pie: con la posición de cada cuadro, el rumbo hacia algo que cae justo entre dos bailaría de uno a otro sin parar. */
export const plantado = (e: { x: number; y: number; pz?: any }): { x: number; y: number } => (e.pz ? fin(e.pz as Paso) : e);
const marchaDe = (C: Cuerpo, acc: Acc) => (acc === 'correr' ? C.cor ?? C.cam : C.cam ?? C.cor)!;
/** Dónde está en el mundo el apoyo `a` del cuadro `k`. */
const pieDe = (M: Marcha, q: { x: number; y: number; d: number }, a: number, k: number, s: number): V2 => { const [f, r] = M.c[a]?.[k] ?? M.todo[a]?.[k] ?? [0, 0], m = mundo(q.d, f * s, r * s); return [q.x + m[0], q.y + m[1]]; };

/** Queda parado: el pie apoyado no se mueve y el otro cae a su lado. */
function cerrar(C: Cuerpo, p: Paso, s: number, dur: number) { const q = fin(p); if (q.acc === 'quieto') return; const F = pieDe(marchaDe(C, q.acc), q, q.a, q.k, s), m = mundo(q.d, C.g[q.a][0] * s, C.g[q.a][1] * s); p.cola.push({ acc: 'quieto', k: 0, d: q.d, a: -1, x: F[0] - m[0], y: F[1] - m[1], dur }); }
/**
 * Marca el paso hasta mirar a `d`: cada pie cae girado mientras el otro está en el aire, y al final queda exactamente donde estaba. Con (dx, dy) además se corre ese poquito: es como se
 * acomoda uno en su sitio, un pie y después el otro.
 */
function marcarPaso(C: Cuerpo, p: Paso, d: number, s: number, dur: number, dx = 0, dy = 0) {
  const q = fin(p), M = C.cam ?? C.cor!, D = vuelta(q.d, d), l = Math.hypot(dx, dy); if (!D && l < 1e-4) return; const sg = Math.sign(D), x0 = q.x, y0 = q.y, n = Math.max(Math.abs(D), Math.ceil(l / 0.34)), derecha = -dx * U[q.d][1] + dy * U[q.d][0] > 0; let a = D ? (sg > 0 ? C.izq : 1 - C.izq) : derecha ? C.izq : 1 - C.izq, dd = q.d;
  for (let i = 0; i <= n; i++) { if (i) { if (i <= Math.abs(D)) dd = (dd + sg + 8) % 8; a = 1 - a; } const [cf, cr] = M.c[a][M.pas[a]]!, m = mundo(dd, (C.g[a][0] - cf) * s, (C.g[a][1] - cr) * s), u = i / n; p.cola.push({ acc: M === C.cam ? 'caminar' : 'correr', k: M.pas[a], d: dd, a, x: x0 + dx * u + m[0], y: y0 + dy * u + m[1], dur }); }
  p.cola.push({ acc: 'quieto', k: 0, d: dd, a: -1, x: x0 + dx, y: y0 + dy, dur });
}
/**
 * Medio ciclo: de la pose de pasada con un pie a la pose de pasada con el otro, girando `D` rumbos al salir (sobre el pie apoyado) y avanzando `largo` (unidades, sobre el rumbo
 * nuevo, contado desde donde quedaría el cuerpo ya girado) y `lado` a la derecha.
 */
function medioPaso(M: Marcha, acc: Acc, p: Paso, D: number, largo: number, lado: number, s: number, dur: number) {
  const q0 = fin(p), a = q0.a, b = 1 - a, n = M.n, T = M.T[a], full = M.medio[a]; let x = q0.x, y = q0.y, d = q0.d, k = q0.k, t = 0; const sg = Math.sign(D), D0 = Math.abs(D);
  if (M.cuatro && D && !M.vuela) { medioGiro(M, acc, p, sg, largo, lado, s, dur); return; } let giros = 0;
  const uno = (ex: number, la: number) => { const k1 = (k + 1) % n, h = M.sost[k], gira = giros < D0 && (!M.cuatro || h < 0), d1 = gira ? (d + sg + 8) % 8 : d; if (gira) giros++; let nx = x, ny = y; if (h >= 0) { const f = mundo(d, M.c[h][k]![0] * s, M.c[h][k]![1] * s), g = mundo(d1, M.c[h][k1]![0] * s, M.c[h][k1]![1] * s); nx += f[0] - g[0]; ny += f[1] - g[1]; } else { const m = mundo(d1, M.av[k][0] * s, 0); nx += m[0]; ny += m[1]; } const m = mundo(d1, ex * s, la * s); x = nx + m[0]; y = ny + m[1]; k = k1; d = d1; t++; p.cola.push({ acc, k, d, a: M.c[b][k] && !M.c[a][k] ? b : M.c[a][k] ? a : -1, x, y, dur }); };
  if (M.vuela) { const aire: number[] = []; for (let i = 0; i < T; i++) if (M.sost[(q0.k + i) % n] < 0) aire.push(i); const cu = aire.length || T, ex = (largo - full) / cu, la = lado / cu; for (let i = 0; i < T; i++) { const v = aire.length ? aire.includes(i) : true; uno(v ? ex : 0, v ? la : 0); } }
  else if (Math.abs(largo - full) <= full * TOPE + 1e-6) { for (let i = 0; i < T; i++) uno((largo - full) / T, lado / T); }
  else {
    // el paso corto: se eligen los cuadros que dan ese largo con la costura más disimulada
    let me: Corto | null = null, mh = 0, mc = 1e9; for (const o of M.cortos[a]) { const h = largo - o.base; if (h < -0.1 || h > SALTO * M.med + 0.01) continue; const at = o.atras + h, ad = o.adel + h, co = Math.max(0, D0 - o.ni) * 5 + (h - M.med) ** 2 * 0.6 + (at < 0 ? at * at : (at * 0.4) ** 2) + (ad * 0.7) ** 2; if (co < mc) { mc = co; me = o; mh = h; } }
    if (!me) { for (let i = 0; i < T; i++) uno((largo - full) / T, lado / T); }
    else { for (let i = 0; i < me.ni; i++) uno(0, 0); while (giros < D0) { d = (d + sg + 8) % 8; giros++; } const m = mundo(d, mh * s, lado * s); x += m[0]; y += m[1]; k = me.j; p.cola.push({ acc, k, d, a: b, x, y, dur }); for (let i = 0; i < me.nj; i++) uno(0, 0); }
  }
  const u = fin(p); u.a = b; // (en la pasada sostiene el otro)
}
/** El medio paso de un animal de cuatro patas que dobla: con dos patas en diagonal plantadas no puede girar, así que el par que viene en el aire cae ya girado (de a un rumbo por paso). */
function medioGiro(M: Marcha, acc: Acc, p: Paso, sg: number, largo: number, lado: number, s: number, dur: number) {
  const q0 = fin(p), a = q0.a, b = 1 - a, n = M.n, dn = (q0.d + sg + 8) % 8, me = mundo(dn, Math.max(0.35 * M.medio[a], largo) * s, lado * s), X = q0.x + me[0], Y = q0.y + me[1], suma = (k: number, m: number) => { let t = 0; for (let i = 0; i < m; i++) t += M.av[(k + i + n) % n][0]; return t; }; let mejor: Corto | null = null, mc = 1e9, jx = 0, jy = 0;
  for (const o of M.cortos[a]) { const A = mundo(q0.d, suma(q0.k, o.ni) * s, 0), B = mundo(dn, suma(o.j, o.nj) * s, 0), x = X - B[0] - q0.x - A[0], y = Y - B[1] - q0.y - A[1], l = Math.hypot(x, y) / s, co = (l - M.med) ** 2 + (o.ni + o.nj < 2 ? 4 : 0); if (co < mc) { mc = co; mejor = o; const t = Math.min(1, (3 * M.med) / Math.max(1e-6, l)); jx = x * t; jy = y * t; } }
  if (!mejor) return; let x = q0.x, y = q0.y, k = q0.k; const uno = (d: number, sosten: number) => { const m = mundo(d, M.av[k][0] * s, 0); x += m[0]; y += m[1]; k = (k + 1) % n; p.cola.push({ acc, k, d, a: sosten, x, y, dur }); };
  for (let i = 0; i < mejor.ni; i++) uno(q0.d, a); x += jx; y += jy; k = mejor.j; p.cola.push({ acc, k, d: dn, a: b, x, y, dur }); for (let i = 0; i < mejor.nj; i++) uno(dn, b);
}
/** Lo que un paso entero se estira, se encoge o se corre a un lado, repartido en todo el apoyo: a lo sumo 2,5 % de la zancada en todo el apoyo (una décima de punto por cuadro). */
const TOPE = 0.038;
/** Lo que además puede correrse de costado un paso entero (unidades) si ya va estirado `ro`. */
const ladoDe = (M: Marcha, a: number, ro: number) => Math.sqrt(Math.max(0, (TOPE * M.medio[a]) ** 2 - (M.medio[a] * (ro - 1)) ** 2));

// ------------------------------------------------------------------ por dónde
const libreCel = (z: Zona, x: number, y: number) => pasable(z, x, y);
/** Se puede andar derecho de un punto al otro (y si estorba alguien parado). */
function recto(z: Zona, ax: number, ay: number, bx: number, by: number, yo: Ent | null, gente: boolean): boolean {
  const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l * 4)), wx = l ? (-(by - ay) / l) * 0.16 : 0, wy = l ? ((bx - ax) / l) * 0.16 : 0;
  for (let i = 1; i <= n; i++) { const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n, t = (l * i) / n; if (!libreCel(z, x, y)) return false; if (t > 0.4 && l - t > 0.4 && (!libreCel(z, x + wx, y + wy) || !libreCel(z, x - wx, y - wy))) return false; } // (con el ancho de los pies: que no raspe las esquinas)
  if (gente) for (const o of bultos.L) { if (o.e === yo || o.vx || o.vy) continue; if (cercaDe(o, ax, ay, bx, by) < Math.min(o.r + 0.36, Math.hypot(o.x - ax, o.y - ay) - 0.03)) return false; } return true;
}
/** Lo más cerca que pasa de `o` el tramo de a hasta b. */
export function cercaDe(o: { x: number; y: number }, ax: number, ay: number, bx: number, by: number) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((o.x - ax) * dx + (o.y - ay) * dy) / l2)); return Math.hypot(ax + dx * t - o.x, ay + dy * t - o.y); }
/** Un corrimiento partido en los dos rumbos que lo encierran. */
function partir(dx: number, dy: number): [number, number, number, number] { const g = ((Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8, d1 = Math.floor(g + 1e-9) % 8, d2 = (d1 + 1) % 8, L = Math.hypot(dx, dy), t = (g - Math.floor(g + 1e-9)) * (Math.PI / 4), b = (L * Math.sin(t)) / R2, a = L * Math.cos(t) - b * R2; return [d1, Math.max(0, a), d2, Math.max(0, b)]; }
/** Lo que un paso puede caer de costado sin que se note (casillas): el pie que viene en el aire cae donde haga falta. */
const COSTADO = 0.14;
/** Los tramos de dos rumbos (o uno) que llevan derecho, en el orden que menos gira y que esté libre. `hp`: lo que avanza en medio ciclo (casillas): un trayecto de pocos pasos va en un solo rumbo y lo que sobra de costado lo reparten los pies al caer. */
function directo(z: Zona, x: number, y: number, gx: number, gy: number, mira: number, yo: Ent | null, gente = true, hp = 1.3): Tramo[] | null {
  const [d1, a, d2, b] = partir(gx - x, gy - y), op: Tramo[][] = [], D = Math.hypot(gx - x, gy - y);
  if (D < 3.2 * hp) { let m = -1, mc = 1e9; for (const d of [d1, d2]) { const c = Math.abs(-(gx - x) * U[d][1] + (gy - y) * U[d][0]) + Math.abs(vuelta(mira, d)) * 0.02; if (c < mc) { mc = c; m = d; } } const al = (gx - x) * U[m][0] + (gy - y) * U[m][1], co = Math.abs(-(gx - x) * U[m][1] + (gy - y) * U[m][0]); if (co <= COSTADO * Math.max(1, Math.floor(al / hp + 0.35)) && recto(z, x, y, gx, gy, yo, gente)) return [{ d: m, x: gx, y: gy }]; }
  if (b < 0.14) op.push([{ d: d1, x: gx, y: gy }]); else if (a < 0.14) op.push([{ d: d2, x: gx, y: gy }]);
  else { op.push([{ d: d1, x: x + U[d1][0] * a, y: y + U[d1][1] * a }, { d: d2, x: gx, y: gy }], [{ d: d2, x: x + U[d2][0] * b, y: y + U[d2][1] * b }, { d: d1, x: gx, y: gy }]); if (Math.abs(vuelta(mira, d2)) < Math.abs(vuelta(mira, d1)) || (Math.abs(vuelta(mira, d2)) === Math.abs(vuelta(mira, d1)) && b > a)) op.reverse(); }
  for (const L of op) { let px = x, py = y, ok = true; for (const t of L) { if (!recto(z, px, py, t.x, t.y, yo, gente)) { ok = false; break; } px = t.x; py = t.y; } if (ok) return L; } return null;
}
/** Un pedido de ruta: se busca de a poco, entre cuadros, mientras el que va a salir lo piensa. */
interface Pide { z: Zona; ax: number; ay: number; bx: number; by: number; mira: number; yo: Ent; L: Tramo[] | null; listo: boolean; fuera: boolean; gente: boolean }
const cola: Pide[] = [];
const CX = [1, 1, 0, -1, -1, -1, 0, 1], CY = [0, 1, 1, 1, 0, -1, -1, -1], LADOM = 72, NEST = LADOM * LADOM * 8;
let ge: Float32Array, pa: Int32Array, se: Int32Array, ce: Uint8Array, sello = 0; const mf: number[] = [], mi: number[] = [];
const mete = (f: number, i: number) => { let c = mf.length; mf.push(f); mi.push(i); while (c) { const p = (c - 1) >> 1; if (mf[p] <= f) break; mf[c] = mf[p]; mi[c] = mi[p]; c = p; } mf[c] = f; mi[c] = i; };
const saca = () => { const r = mi[0], f = mf.pop()!, i = mi.pop()!, n = mf.length; if (n) { let c = 0; for (;;) { let h = 2 * c + 1; if (h >= n) break; if (h + 1 < n && mf[h + 1] < mf[h]) h++; if (mf[h] >= f) break; mf[c] = mf[h]; mi[c] = mi[h]; c = h; } mf[c] = f; mi[c] = i; } return r; };
interface Busca { p: Pide; x0: number; y0: number; w: number; h: number; tx: number; ty: number; n: number; pen: Float32Array }
let viva: Busca | null = null;
function empezarBusca(p: Pide): Busca | null {
  const sx = Math.floor(p.ax), sy = Math.floor(p.ay), tx = Math.floor(p.bx), ty = Math.floor(p.by), z = p.z; ge ??= new Float32Array(NEST); pa ??= new Int32Array(NEST); se ??= new Int32Array(NEST); ce ??= new Uint8Array(NEST);
  const ma = Math.max(6, Math.min(12, Math.floor((LADOM - Math.max(Math.abs(sx - tx), Math.abs(sy - ty))) / 2) - 1)), x0 = Math.min(sx, tx) - ma, y0 = Math.min(sy, ty) - ma, w = Math.abs(sx - tx) + 2 * ma + 1, h = Math.abs(sy - ty) + 2 * ma + 1; if (w > LADOM || h > LADOM || !libreCel(z, tx, ty)) return null;
  // lo que cuesta pisar cada celda: rozar las cosas, pasar pegado a alguien parado (o por encima: no)
  const pen = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y; if (!libreCel(z, X, Y)) { pen[y * w + x] = -1; continue; } let k = 0; for (let i = 0; i < 8; i++) if (!libreCel(z, X + CX[i], Y + CY[i])) k++; pen[y * w + x] = Math.min(1.6, k * 0.32); }
  if (p.gente) for (const o of bultos.L) { if (o.e === p.yo || o.vx || o.vy) continue; const R = o.r + 1.1, no = Math.min(o.r + 0.5, Math.hypot(o.x - p.ax, o.y - p.ay) - 0.25); for (let Y = Math.floor(o.y - R); Y <= o.y + R; Y++) for (let X = Math.floor(o.x - R); X <= o.x + R; X++) { const x = X - x0, y = Y - y0; if (x < 0 || y < 0 || x >= w || y >= h || pen[y * w + x] < 0) continue; const d = Math.hypot(X + 0.5 - o.x, Y + 0.5 - o.y); if (d < no && !(X === tx && Y === ty) && !(X === sx && Y === sy)) pen[y * w + x] = -1; else if (d < R) pen[y * w + x] += 1.4 * (1 - d / R); } }
  if (++sello > 2e9) { se.fill(0); sello = 1; } mf.length = 0; mi.length = 0; const B: Busca = { p, x0, y0, w, h, tx: tx - x0, ty: ty - y0, n: 0, pen };
  // (de salida mira a donde mira: girar cuesta)
  { const c = (sy - y0) * w + (sx - x0); for (let d = 0; d < 8; d++) { const i = c * 8 + d; se[i] = sello; ce[i] = 0; ge[i] = Math.abs(vuelta(p.mira, d)) * 0.16; pa[i] = -1; mete(ge[i] + oct(sx - tx, sy - ty), i); } } return B;
}
const oct = (dx: number, dy: number) => { dx = Math.abs(dx); dy = Math.abs(dy); return Math.max(dx, dy) + 0.4142 * Math.min(dx, dy); };
/** Avanza la búsqueda a lo sumo `max` nodos por cuadro (unas décimas de milisegundo). */
export function pensarRutas(max: number) {
  while (max > 0) {
    if (viva && viva.p.fuera) viva = null; if (!viva) { let p: Pide | undefined; while ((p = cola.shift()) && p.fuera); if (!p) return; max -= 60; viva = empezarBusca(p); if (!viva) { p.listo = true; p.L = null; continue; } }
    const B = viva, { w, h, pen, tx, ty } = B; let hallo = -1;
    while (max-- > 0) {
      if (!mf.length || B.n > 9000) { hallo = -2; break; } const i = saca(); if (ce[i]) continue; ce[i] = 1; B.n++; const c = i >> 3, d = i & 7, x = c % w, y = (c / w) | 0; if (x === tx && y === ty) { hallo = i; break; }
      for (let g = -2; g <= 2; g++) { const e = (d + g + 8) & 7, X = x + CX[e], Y = y + CY[e]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const c1 = Y * w + X, pp = pen[c1]; if (pp < 0) continue; const di = e & 1; if (di && (pen[y * w + X] < 0 || pen[Y * w + x] < 0)) continue; const j = c1 * 8 + e, co = ge[i] + (di ? 1.4142 : 1) * (1 + pp) + Math.abs(g) * 0.62; if (se[j] === sello && ge[j] <= co) continue; se[j] = sello; ce[j] = 0; ge[j] = co; pa[j] = i; mete(co + oct(X - tx, Y - ty), j); }
    }
    if (hallo === -1) return; const p = B.p; p.listo = true; viva = null; if (hallo === -2) { p.L = null; continue; }
    const dirs: number[] = []; for (let i = hallo; pa[i] >= 0; i = pa[i]) dirs.push(i & 7); dirs.reverse(); p.L = tramos(p, dirs);
  }
}
/** De celdas a tramos de largo justo: que empiecen donde está parado y terminen exactamente adonde va. */
function tramos(p: Pide, dirs: number[]): Tramo[] | null {
  const L: [number, number][] = []; for (const d of dirs) { const l = d & 1 ? Math.SQRT2 : 1, u = L[L.length - 1]; if (u && u[0] === d) u[1] += l; else L.push([d, l]); }
  if (!L.length) return directo(p.z, p.ax, p.ay, p.bx, p.by, p.mira, p.yo, false); const sale = (Q: [number, number][]): Tramo[] | null => { let x = p.ax, y = p.ay; const T: Tramo[] = []; for (const [d, l] of Q) { const X = x + U[d][0] * l, Y = y + U[d][1] * l; if (!recto(p.z, x, y, X, Y, p.yo, p.gente)) return null; T.push({ d, x: X, y: Y }); x = X; y = Y; } return T; };
  const Q = ajustar(L.map(([d, l]) => [d, l]), p.bx - p.ax, p.by - p.ay); if (Q) { const t = sale(Q); if (t) return t; }
  // (el ajuste roza algo: por el centro de las celdas, con un paso chico al salir y otro al llegar)
  const T: Tramo[] = [], cx = Math.floor(p.ax) + 0.5, cy = Math.floor(p.ay) + 0.5; let x = cx, y = cy; for (const t of directo(p.z, p.ax, p.ay, cx, cy, L[0][0], null, false) ?? []) T.push(t); for (const [d, l] of L) { x += U[d][0] * l; y += U[d][1] * l; T.push({ d, x, y }); } for (const t of directo(p.z, x, y, p.bx, p.by, L[L.length - 1][0], null, false) ?? []) T.push(t); return T;
}
/** Los largos más parecidos a los pedidos que dan justo el corrimiento (dx, dy); si hace falta agrega un tramo corto en otro rumbo. null si no hay cómo. */
function ajustar(L: [number, number][], dx: number, dy: number, hp = 1.3): [number, number][] | null {
  for (let v = 0; v < 4; v++) {
    let a = 0, b = 0, c = 0, ex = dx, ey = dy; for (const [d, l] of L) { const [ux, uy] = U[d]; a += ux * ux; b += ux * uy; c += uy * uy; ex -= ux * l; ey -= uy * l; } const det = a * c - b * b;
    if (Math.hypot(ex, ey) < 0.02) return L;
    if (det < 1e-3) { // todos van para el mismo lado: lo que sobra de costado
      const d = L[0][0], [ux, uy] = U[d], al = ex * ux + ey * uy, co = -ex * uy + ey * ux, tot = L.reduce((q, w) => q + w[1], 0) + al; if (Math.abs(co) < Math.max(0.1, COSTADO * Math.min(3, Math.floor(tot / hp + 0.35)))) { L[0][1] += al; return L[0][1] > 0.05 ? L : null; } const d2 = (d + (co > 0 ? 1 : -1) + 8) % 8, l2 = Math.abs(co) / R2; L[0][1] += al - Math.abs(co); if (L[0][1] < 0.1) return null; return [[d2, l2], ...L]; }
    const lx = (c * ex - b * ey) / det, ly = (a * ey - b * ex) / det; let peor = -1, mn = 0.25; L.forEach((q, i) => { q[1] += U[q[0]][0] * lx + U[q[0]][1] * ly; if (q[1] < mn) { mn = q[1]; peor = i; } }); if (peor < 0) return L; if (L.length < 2) return null; L.splice(peor, 1); for (let i = 1; i < L.length; i++) if (L[i][0] === L[i - 1][0]) { L[i - 1][1] += L[i][1]; L.splice(i--, 1); }
  }
  return null;
}

// ------------------------------------------------------------------ andar
/** Cuánto dura un ciclo de caminar o de correr según el cuerpo: los chicos y los animales van más seguido. */
const CICLO: Record<string, [number, number]> = { nino: [0.92, 0.62], viejo: [1.72, 1], cargado: [1.34, 0.8], muleta: [1.9, 1.2], borracho: [1.62, 1], normal: [1.26, 0.72] };
function ciclo(e: Andante, C: Cuerpo, acc: Acc, ritmo: number): number {
  const M = marchaDe(C, acc), Z = M.medio[0] + M.medio[1]; if (C.patas === 4) return Math.max(0.3, (acc === 'correr' ? 0.34 : 0.5) + Z * 0.0105) / ritmo; if ((PIES_ALDEA as any)[e.vivo.sprite]?.caminar) return Math.max(0.16, acc === 'correr' ? 0.2 + Z * 0.008 : 0.6 + Z * 0.012) / ritmo;
  if (M.t) return M.t / ritmo; const k = (e as any).a?.def ? modo((e as any).a) : 'normal', c = CICLO[k] ?? CICLO.normal; return c[acc === 'correr' ? 1 : 0] / ritmo;
}
const modo = (a: any): string => (a.rol === 'nino' ? 'nino' : a.rol === 'muleta' ? 'muleta' : a.rol === 'borracho' ? 'borracho' : a.def?.viejo || a.rol === 'sentado' || a.rol === 'marcada' ? 'viejo' : a.dato?.cargado ? 'cargado' : 'normal');
export interface Como { corre?: boolean; ritmo?: number; /** con llegar cerca alcanza (casillas) */ cerca?: number; /** no espera ni rodea a nadie */ ciego?: boolean }

const ruta = (L: Tramo[], q: { x: number; y: number }, gx: number, gy: number, hp: number): Ruta => { let l = 0, x = q.x, y = q.y; for (const t of L) { l += Math.hypot(t.x - x, t.y - y); x = t.x; y = t.y; } return { L, i: 0, gx, gy, n: 8 + L.length * 2 + Math.ceil((l / hp) * 1.6) }; };
/** Dónde quedaría el cuerpo si gira ya a `d` sobre el pie que sostiene. */
function girado(C: Cuerpo, M: Marcha, q: Cuadro, a: number, d: number, s: number): V2 { const quieto = q.acc === 'quieto', c0 = quieto ? C.g[a] : M.c[a][q.k]!, f = mundo(q.d, c0[0] * s, c0[1] * s), g = mundo(d, M.c[a][M.pas[a]]![0] * s, M.c[a][M.pas[a]]![1] * s); return [q.x + f[0] - g[0], q.y + f[1] - g[1]]; }
/** Alguien se cruza en los próximos pasos de `d`: quién (y si está parado). */
function cruza(e: Andante, x: number, y: number, d: number, l: number, seg: number, q: { x: number; y: number }): Bulto | null {
  const X = x + U[d][0] * l, Y = y + U[d][1] * l; let m: Bulto | null = null, md = 1e9; for (const o of bultos.L) { if (o.e === e) continue; const dx = o.x - x, dy = o.y - y, dd = Math.hypot(dx, dy); if (dd > l + 2.2 || dx * U[d][0] + dy * U[d][1] < -0.12) continue; { const ya = Math.hypot(o.x - q.x, o.y - q.y); if (ya < o.r + 0.36 && cercaDe(o, q.x, q.y, X, Y) > ya - 0.08) continue; } // (lo tiene encima y se está yendo: que se vaya)
    let c = cercaDe(o, x, y, X, Y); if (o.vx || o.vy) { const fx = o.x + o.vx * seg, fy = o.y + o.vy * seg; c = Math.min(c, cercaDe({ x: fx, y: fy }, x, y, X, Y), Math.hypot(fx - X, fy - Y)); } if (c < o.r + (o.vx || o.vy ? 0.34 : 0.26) && dd < md) { md = dd; m = o; } } return m;
}
/**
 * Va hacia (x, y). 0: en camino, 1: llegó y está parado, -1: no hay manera (o hay alguien justo ahí). Se llama una vez por cuadro mientras quiera ir.
 */
export function andarA(z: Zona, e: Andante, x: number, y: number, o: Como, dt: number): 0 | 1 | -1 {
  const p = estado(e), C = cuerpoDePies(p.sp); if (!C) return -1; const s = esc(e), acc: Acc = o.corre && C.cor ? 'correr' : C.cam ? 'caminar' : 'correr', M = marchaDe(C, acc), TC = ciclo(e, C, acc, o.ritmo ?? 1), dur = TC / M.n, tol = Math.max(0.02, o.cerca ?? 0);
  if (p.espera > 0) p.espera -= dt; if (!tic(e, p, dt)) return 0;
  // otro destino: se piensa de nuevo desde donde deja el paso
  if (p.r && Math.hypot(p.r.gx - x, p.r.gy - y) > 0.03) { p.r = null; if (p.pide) { p.pide.fuera = true; p.pide = null; } }
  const q = fin(p), listo = aMano(p.sp, acc); if (q.acc === 'quieto') {
    const falta = Math.hypot(x - q.x, y - q.y); if (falta <= tol) { olvida(e); return 1; }
    // (a un pelo de su sitio: se acomoda, un pie y después el otro, y queda justo)
    if (falta < 0.52 && listo && recto(z, q.x, q.y, x, y, e, !o.ciego)) { marcarPaso(C, p, q.d, s, Math.min(0.095, TC / 14), x - q.x, y - q.y); return 0; }
    if (falta <= tol || (p.fue && falta < 0.5 && Math.hypot(p.fue[0] - x, p.fue[1] - y) < 0.03)) { olvida(e); return 1; } if (p.no || p.rodeos > 4) { olvida(e); return -1; }
    if (!listo) { p.baja += dt; if (p.baja < 8) return 0; p.baja = 0; olvida(e); return -1; } p.baja = 0; }
  if (p.espera > 0) { cerrar(C, p, s, dur * 1.2); return 0; }
  if (!p.r) {
    if (p.pide) { if (!p.pide.listo) { cerrar(C, p, s, dur * 1.2); return 0; } const L = p.pide.L; p.pide = null; if (!L || !L.length) { p.rodeos++; if (p.rodeos > 2) p.no = true; p.espera = 0.7 + Math.random() * 0.6; cerrar(C, p, s, dur * 1.2); return 0; } p.r = ruta(L, q, x, y, M.medio[0] * s); }
    else { const L = directo(z, q.x, q.y, x, y, q.d, e, !o.ciego, M.medio[0] * s); if (L) p.r = ruta(L, q, x, y, M.medio[0] * s); else { if (!pasable(z, x, y)) { cerrar(C, p, s, dur); p.no = true; return 0; } if (q.acc !== 'quieto') { cerrar(C, p, s, dur * 1.2); return 0; } p.pide = { z, ax: q.x, ay: q.y, bx: x, by: y, mira: q.d, yo: e, L: null, listo: false, fuera: false, gente: p.rodeos < 2 }; cola.push(p.pide); return 0; } }
  }
  decidir(z, e, p, C, M, acc, o, s, dur, TC); return 0;
}
/** En la pose de pasada (o parado): qué paso sigue. */
function decidir(z: Zona, e: Andante, p: Paso, C: Cuerpo, M: Marcha, acc: Acc, o: Como, s: number, dur: number, TC: number) {
  const r = p.r!, quieto = fin(p).acc === 'quieto', n0 = p.cola.length;
  // (el que corre frena caminando: el último trecho, más corto que una zancada de carrera, lo anda)
  if (acc === 'correr' && C.cam && Math.hypot(r.gx - fin(p).x, r.gy - fin(p).y) < M.medio[0] * s * 1.2) { acc = 'caminar'; M = C.cam; TC = ciclo(e, C, acc, (o.ritmo ?? 1) * 1.2); dur = TC / M.n; }
  // (venía caminando y ahora corre, o al revés: la misma pose de pasada en la otra marcha)
  { const q = fin(p); if (!quieto && q.acc !== acc) { const N = marchaDe(C, q.acc), F = pieDe(N, q, q.a, q.k, s), c = M.c[q.a][M.pas[q.a]]!, m = mundo(q.d, c[0] * s, c[1] * s); p.cola.push({ acc, k: M.pas[q.a], d: q.d, a: q.a, x: F[0] - m[0], y: F[1] - m[1], dur }); } }
  const frena = (w: Bulto, ult: boolean) => { const parado = !w.vx && !w.vy, llega = Math.hypot(w.x - r.gx, w.y - r.gy) < w.r + 0.42; if (fin(p).acc !== 'quieto') cerrar(C, p, s, dur * 1.2); if (parado && llega && ult) { p.r = null; p.espera = 0.8; if (++p.rodeos > 2) p.no = true; return; } p.veces++; if (parado || p.veces > 2) { p.r = null; p.veces = 0; p.espera = parado ? 0.05 : 0.35; p.rodeos++; } else p.espera = 0.3 + Math.random() * 0.35; };
  for (let v = 0; v < 6; v++) {
    const q = fin(p), L = r.L[r.i], ult = r.i === r.L.length - 1, D = vuelta(q.d, L.d), S = M.vuela ? 0.25 : TOPE;
    // (parado y con el camino tapado: ni se da vuelta; si no, giraba para un lado y para el otro probando por dónde salir)
    if (D && q.acc === 'quieto' && !o.ciego) { const w = cruza(e, q.x, q.y, L.d, Math.min(M.medio[0] * s, Math.hypot(L.x - q.x, L.y - q.y)) + 0.55, TC * 0.5, q); if (w) { frena(w, ult); return; } }
    // (una esquina se toma medio paso antes o después, lo que caiga mejor, si por los dos lados se pasa holgado; si no, justa)
    const sg = r.L[r.i + 1], hx = U[L.d][0] * M.medio[0] * s * 0.5, hy = U[L.d][1] * M.medio[0] * s * 0.5, apretado = !ult && r.i < r.L.length - 2 && (!recto(z, L.x + hx, L.y + hy, sg.x + hx, sg.y + hy, e, !o.ciego) || !recto(z, L.x - hx, L.y - hy, sg.x - hx, sg.y - hy, e, !o.ciego));
    if (Math.abs(D) > 2) { if (q.acc !== 'quieto') cerrar(C, p, s, dur); marcarPaso(C, p, (L.d - Math.sign(D) + 8) % 8, s, dur); continue; }
    // con qué pie se sostiene la salida: andando, el que está; parado, el de afuera del giro (o el que mejor llega)
    let me: { a: number; N: number; ro: number; lat: number } | null = null, mc = 1e9; const pies = q.acc === 'quieto' ? [0, 1] : [q.a];
    for (const a of pies) {
      const P0 = girado(C, M, q, a, L.d, s), [ux, uy] = U[L.d], sig = r.L[r.i + 1], crit = ult || r.i === r.L.length - 2 || apretado;
      // adónde tiene que caer la pasada con el pie `f`: para quedar parado justo ahí, o para doblar justo ahí
      const falta = (f: number): V2 => { const c = M.c[f][M.pas[f]]!, m = ult ? mundo(L.d, (c[0] - C.g[f][0]) * s, (c[1] - C.g[f][1]) * s) : (() => { const A = mundo(sig.d, c[0] * s, c[1] * s), B = mundo(L.d, c[0] * s, c[1] * s); return [A[0] - B[0], A[1] - B[1]] as V2; })(), gx = (ult ? L.x - m[0] : L.x + m[0]) - P0[0], gy = (ult ? L.y - m[1] : L.y + m[1]) - P0[1]; return [(gx * ux + gy * uy) / s, (-gx * uy + gy * ux) / s]; };
      const cero = falta(a)[0], h = M.medio[a]; let N = 0, ro = 1, lat = 0;
      if (cero <= h * (crit ? (ult && o.cerca ? Math.min(0.5, Math.max(0.12, (o.cerca / s) / h)) : 0.05) : 0.5)) N = 0;
      else if (!crit) { N = 1; while (N < 200 && falta((a + N) & 1)[0] > N * h * 1.02) N++; const f = falta((a + N) & 1); N = Math.max(1, Math.round(f[0] / h)); if (N === 1) ro = Math.max(1 - S, Math.min(1 + S, f[0] / h)); lat = f[1] / N; }
      else { // hay que caer justo: todos los pasos enteros un pelo más largos o más cortos, o uno corto al final (dos, si para uno solo es mucho y para uno entero es poco)
        const C1 = M.vuela ? 1 - S : M.maxCorto[a]; for (N = 1; N < 200; N++) { const rem = falta((a + N) & 1)[0] / h; if (rem > N * (1 + S)) continue; if (N === 1 && rem > C1 && rem < 1 - S) continue; break; }
        const f = falta((a + N) & 1), rem = f[0] / h; lat = f[1] / N; if (N === 1) ro = Math.max(0.05, rem); else if (rem / N >= 1 - S) ro = rem / N; else if (N === 2 && rem < 1 - S) ro = rem / 2; else ro = Math.max(1 - S, Math.min(1 + S, (rem - C1) / (N - 1), 1)); if (N === 2 && rem - ro > C1 && rem - ro < 1 - S) ro = Math.min(1 + S, rem - C1);
        // (si sobra de costado más de lo que aguanta un paso entero, los que quedan caen libres: un pelo más cortos)
        if (!M.vuela && ro > C1 && Math.abs(lat) > ladoDe(M, a, ro)) { if (N === 1) { N = 2; ro = rem / 2; lat = f[1] / 2; } else if (N <= 3) ro = Math.min(C1, rem - (N - 1) * 0.3); } }
      let co = N === 0 ? 0 : Math.abs(1 - ro) * 3 + (D && q.acc === 'quieto' && (a === C.izq) !== D > 0 ? 1.2 : 0) + (q.acc === 'quieto' && a === p.ult ? 0.15 : 0);
      // (parado puede salir con cualquiera de los dos pies: con el que lo deja sobre la línea y sin rozar nada; lo que sobra de costado se va repartiendo muy de a poco)
      if (N && q.acc === 'quieto') { const f = falta(a), co1 = f[1] * s, al = f[0] * s; co += Math.abs(co1) * 4 + (recto(z, P0[0], P0[1], P0[0] + ux * al - uy * co1, P0[1] + uy * al + ux * co1, e, false) ? 0 : 3); }
      if (co < mc) { mc = co; me = { a, N, ro, lat }; }
    }
    if (!me) return;
    if (me.N === 0) { // terminó el tramo
      if (ult) { if (q.acc !== 'quieto') cerrar(C, p, s, dur * 1.2); p.fue = [r.gx, r.gy]; p.r = null; return; }
      r.i++; const P0 = girado(C, M, q, me.a, r.L[r.i].d, s), Q = ajustar(r.L.slice(r.i).map((t, i, l): [number, number] => { const [x0, y0] = i ? [l[i - 1].x, l[i - 1].y] : P0; return [t.d, Math.max(0, (t.x - x0) * U[t.d][0] + (t.y - y0) * U[t.d][1])]; }), r.gx - P0[0], r.gy - P0[1], M.medio[0] * s);
      if (Q) { let [x, y] = P0; const T: Tramo[] = []; let ok = true; for (const [d, l] of Q) { const X = x + U[d][0] * l, Y = y + U[d][1] * l; if (!recto(z, x, y, X, Y, null, false)) { ok = false; break; } T.push({ d, x: X, y: Y }); x = X; y = Y; } if (ok) { r.L = T; r.i = 0; } } continue;
    }
    // ¿hay alguien por donde va a pisar?
    const a = me.a, P0 = girado(C, M, q, a, L.d, s), l = M.medio[a] * me.ro * s; if (!o.ciego) { const w = cruza(e, P0[0], P0[1], L.d, l + 0.55, TC * 0.5, q); if (w) { frena(w, ult); return; } }
    p.veces = 0;
    if (q.acc === 'quieto') { const d1 = M.cuatro ? q.d : (q.d + Math.sign(D) + 8) % 8, F = mundo(q.d, C.g[a][0] * s, C.g[a][1] * s), c = M.c[a][M.pas[a]]!, m = mundo(d1, c[0] * s, c[1] * s); p.cola.push({ acc, k: M.pas[a], d: d1, a, x: q.x + F[0] - m[0], y: q.y + F[1] - m[1], dur: dur * 1.15 }); }
    const D1 = vuelta(fin(p).d, L.d), corto = Math.abs(me.ro - 1) > S + 1e-6; const lim = corto || M.vuela ? 2.6 : ladoDe(M, a, me.ro); if (--r.n < 0) { p.r = null; p.rodeos++; cerrar(C, p, s, dur * 1.2); return; } medioPaso(M, acc, p, D1, M.medio[a] * me.ro, Math.max(-lim, Math.min(lim, me.lat)), s, dur); return;
  }
  // (los tramos que quedan son más cortos que un paso y se acomodan unos a otros sin fin: hasta aquí llega, o lo piensa de nuevo parado)
  if (p.cola.length === n0) { cerrar(C, p, s, dur * 1.2); const u = fin(p); p.r = null; if (Math.hypot(r.gx - u.x, r.gy - u.y) < 0.5) p.fue = [r.gx, r.gy]; else { p.rodeos++; p.espera = 0.1; } }
}
/** Se da vuelta hasta mirar a `d`, marcando el paso en el sitio. true cuando ya está. */
export function encararA(e: Andante, d: Dir, dt: number, ritmo = 1): boolean {
  const p = estado(e), C = cuerpoDePies(p.sp), D = idx(d); if (!C) return e.dir === d; const s = esc(e); if (!tic(e, p, dt)) return false; const dur = Math.min(0.095, ciclo(e, C, 'caminar', ritmo) / 14);
  if (p.acc !== 'quieto') { cerrar(C, p, s, dur); return false; } if (p.d === D) return true;
  if (!aMano(p.sp, C.cam ? 'caminar' : 'correr') && (p.baja += dt) < 1.5) return false; if (p.baja >= 1.5) { p.baja = 0; poner(e, p, { acc: 'quieto', k: 0, d: D, a: -1, x: p.x, y: p.y, dur: 0 }); return true; } p.baja = 0;
  marcarPaso(C, p, D, s, dur); return false;
}
/** Termina el paso que estaba dando y se queda parado. true cuando los dos pies están en el piso. */
export function para(e: Andante, dt: number): boolean { const p = estado(e), C = cuerpoDePies(p.sp); if (!C) return true; if (!tic(e, p, dt)) return false; if (p.acc === 'quieto') return true; cerrar(C, p, esc(e), 0.09); return false; }
/** Unos pasos hacia donde haga falta (apartarse, huir): elige el mejor de los 8 rumbos según `nota` y da medio ciclo. */
export function pasoLibre(z: Zona, e: Andante, nota: (d: number, x: number, y: number) => number, o: Como, dt: number, tope = 2): boolean {
  const p = estado(e), C = cuerpoDePies(p.sp); if (!C) return true; const s = esc(e), acc: Acc = o.corre && C.cor ? 'correr' : C.cam ? 'caminar' : 'correr', M = marchaDe(C, acc), dur = ciclo(e, C, acc, o.ritmo ?? 1) / M.n; if (!tic(e, p, dt)) return false; p.r = null; if (p.pide) { p.pide.fuera = true; p.pide = null; }
  const q = fin(p); if (q.acc !== 'quieto' && q.acc !== acc) { cerrar(C, p, s, dur); return false; } if (!aMano(p.sp, acc) && q.acc === 'quieto') return false;
  let md = -1, mn = -1e9; const a = q.acc === 'quieto' ? 1 - p.ult : q.a, l = M.medio[a] * s; for (let d = 0; d < 8; d++) { const g = Math.abs(vuelta(q.d, d)); if (g > (q.acc === 'quieto' ? 4 : tope)) continue; const P0 = girado(C, M, q, a, d, s), X = P0[0] + U[d][0] * (l + 0.3), Y = P0[1] + U[d][1] * (l + 0.3); if (!recto(z, q.x, q.y, X, Y, null, false)) continue; const v = nota(d, X, Y) - g * 0.12; if (v > mn) { mn = v; md = d; } }
  if (md < 0 || mn < -3) { if (q.acc !== 'quieto') cerrar(C, p, s, dur); return true; } const D = vuelta(q.d, md);
  if (q.acc === 'quieto') { if (Math.abs(D) > 2) { marcarPaso(C, p, (md - 2 * Math.sign(D) + 8) % 8, s, Math.min(dur * 1.3, 0.07)); } const u = fin(p), D2 = vuelta(u.d, md), b = D2 > 0 ? C.izq : D2 < 0 ? 1 - C.izq : a, d1 = M.cuatro ? u.d : (u.d + Math.sign(D2) + 8) % 8, F = mundo(u.d, C.g[b][0] * s, C.g[b][1] * s), c = M.c[b][M.pas[b]]!, m = mundo(d1, c[0] * s, c[1] * s); p.cola.push({ acc, k: M.pas[b], d: d1, a: b, x: u.x + F[0] - m[0], y: u.y + F[1] - m[1], dur }); }
  const u = fin(p); medioPaso(M, acc, p, vuelta(u.d, md), M.medio[u.a], 0, s, dur); return false;
}
/** Lo que va a avanzar por segundo a su paso (para calcular tiempos). */
export function velDe(e: Andante, acc: Acc = 'caminar', ritmo = 1): number { const C = cuerpoDePies(e.vivo.sprite); if (!C) return 1.15; const M = marchaDe(C, acc); return ((M.medio[0] + M.medio[1]) * esc(e)) / ciclo(e, C, acc, ritmo); }
/** Hacia dónde y a cuánto va (para que los demás sepan por dónde va a pasar). */
export function llevaPaso(e: Andante): V2 { const p = e.pz; if (!p || p.acc === 'quieto' || !p.r && Math.hypot(fin(p).x - p.x, fin(p).y - p.y) < 0.25) return [0, 0]; const v = velDe(e, p.acc); return [U[p.d][0] * v, U[p.d][1] * v]; }

// ------------------------------------------------------------------ lo que se ve
/** Lo que el pie apoyado aguanta sin que se note para que el cuerpo no avance a saltos: 0,45 puntos, y nunca más de 0,6 % de la zancada (las patas chicas). */
const ROCE = 0.45, ROCE_Z = 0.006;
export interface VistaPaso { sprite: string; acc: string; t: number; k?: number; ox?: number; oy?: number }
/** El cuadro que toca y lo que se corre el dibujo (casillas). null: que lo dibuje el camino de siempre. */
export function vistaPaso(e: Andante): VistaPaso | null {
  const p = e.pz; if (!p || p.acc === 'quieto' || pasoViejo() || p.sp !== e.vivo.sprite) return null; const W = e.vivo; if (W.accVis !== p.acc) return null; const q = p.cola[0]; let ox = 0, oy = 0;
  if (q && p.dur > 0) { const u = Math.max(-0.5, Math.min(0.5, p.t / p.dur - 0.5)), hx = (q.x - p.x) * u, hy = (q.y - p.y) * u, l = Math.hypot((hx - hy) * 16, (hx + hy) * 8), C = cuerpoDePies(p.sp), M = C && marchaDe(C, p.acc), L = Math.hypot(hx, hy), z = M ? (M.medio[0] + M.medio[1]) * esc(e) * ROCE_Z : 0, k = Math.min(1, l > ROCE ? ROCE / l : 1, L > z ? z / L : 1); ox = hx * k; oy = hy * k; }
  if (G.__piesLog) { const C = cuerpoDePies(p.sp), M = C && marchaDe(C, p.acc); if (M) G.__piesLog.push({ e: e.id, z: [...((p as any).alz ?? [0, 0])], Z: ((M.medio[0] + M.medio[1]) * esc(e)), cu: p.sp, acc: p.acc, k: p.k, n: M.n, a: +(p.d * (Math.PI / 4)).toFixed(4), esc: (e as any).escala ?? 1, x: e.x + ox, y: e.y + oy, ex: e.x, ey: e.y, apo: [0, 1].filter((a) => M.c[a][p.k]).map((a) => [a, +M.c[a][p.k]![0].toFixed(2), +M.c[a][p.k]![1].toFixed(2)]), tj: G.__juego?.()?.t }); }
  const CC = cuerpoDePies(p.sp); return { sprite: CC?.sp ?? p.sp, acc: CC ? marchaDe(CC, p.acc).dib || p.acc : p.acc, t: W.tOficio, k: p.k, ox, oy };
}
