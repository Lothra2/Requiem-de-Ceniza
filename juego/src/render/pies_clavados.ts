// Pies sin deslizar (rama movimiento, 4 dic 2026). Rick: "que respeten físicas al caminar, no quiero deslizamientos".
//
// Antes el cuadro de caminar salía de lo recorrido con una zancada fija (`zancadaDe`) y el cuerpo se corría medio cuadro para
// "clavar" el pie (`resto`, en escena.ts; los monstruos solo a medias). Eso supone que el pie apoyado retrocede parejo, una
// zancada por ciclo y siempre en el rumbo en que se camina. No es así: el pie de la captura (B) y del motor retrocede a
// distinto ritmo en cada cuadro, se queda quieto en la punta al despegar, la zancada medida (`zb`, dos veces lo que va y viene
// el tobillo) no es lo que avanza el cuerpo, al correr el pie apoyado retrocede el doble que lo que se pensaba, el cuerpo
// camina hasta 11° cruzado respecto del rumbo que se dibuja (16 rumbos) y a los monstruos se los clavaba a medias.
//
// Ahora, para cada cuerpo, acción y cuadro se sabe dónde está cada pie en el marco del cuerpo (del 3D: `pies` del manifiesto
// del B; del motor: `datos/pies_motor.json`, que escribe t2900_pies_motor.mts; del héroe: su esqueleto en vivo). Con eso:
//  - el cuadro sale de la distancia recorrida por una tabla (`D`): lo que avanza el cuerpo entre un cuadro y el siguiente es lo
//    que retrocede el pie apoyado en esos dos cuadros (y en el vuelo, lo de un paso medio);
//  - el pie apoyado queda clavado: el cuerpo se dibuja donde tiene que estar para que ese pie no se mueva del piso mientras
//    sigue apoyado (también al girar: el cuerpo gira sobre ese pie). Al pasar el peso de un pie al otro con los dos apoyados
//    no salta nada; la diferencia con donde está el cuerpo de verdad (el rumbo cruzado, el paso que no cuadra) se corrige solo
//    cuando un pie aterriza sin que el otro siga apoyado (o en el vuelo de la carrera), que es cuando nada apoyado se mueve.
//  - lo que queda corrido al pararse se queda (no se ve volver el cuerpo deslizando): se corrige en el próximo paso.
// Nada de esto toca la lógica ni se guarda: es dónde se dibuja el cuerpo. `__piesViejos` vuelve a lo de antes.
import PIES_MOTOR from '../datos/pies_motor.json';
import { manifiesto } from '../motor/assets';
import { esqueleto } from '../../../src/engine/gotico/cuerpo';
import { cuerpoDe, equipoVisual } from '../juego/heroe';
import { claveCuerpo, cuadrosClase } from './partes_heroe';

type C = number[]; // [id, adelante, derecha, alto] en unidades del juego (16 por casilla) a escala 1
interface Tabla { n: number; fr: Map<number, C>[]; plant: Set<number>[]; D: number[]; Z: number; dMax: number; /** en qué parte del ciclo (0 a 1) pasa cada pie bajo el cuerpo, yendo hacia atrás */ bajo: Map<number, number> }

export const viejo = () => !!(globalThis as any).__piesViejos;
const tablas = new Map<string, Tabla | null>();

/** Arma la tabla de un ciclo (n cuadros) con los pies de cada cuadro. */
function armar(frames: C[][]): Tabla | null {
  const n = frames.length; if (n < 4) return null;
  const fr = frames.map((f) => new Map(f.map((c) => [c[0], c] as [number, C])));
  // lo apoyado: hasta 0,35 sobre el cuarto más bajo de los pies más bajos de cada cuadro (el vuelo de la carrera queda afuera)
  const bajos = frames.map((f) => Math.min(...f.map((c) => c[3]))).sort((a, b) => a - b);
  if (!Number.isFinite(bajos[0]) || bajos[0] > 4) return null; // (lo que flota no pisa)
  // apoyado: cerca del piso (a 0,35 de lo más bajo que llega ese pie, y no más de 1,3 sobre el cuarto más bajo de los pies de
  // cada cuadro: el vuelo de la carrera queda afuera) y sin ir hacia adelante (el pie que se arrastra, el zombi, no apoya: se
  // desliza, y clavarlo hacía retroceder el cuerpo)
  // (lo más bajo de cada pie: el cuarto más bajo de sus altos, no el mínimo, que a veces es un cuadro que se hunde de más)
  const tope = bajos[Math.floor(n * 0.25)] + 1.3, alturas = new Map<number, number[]>(), propio = new Map<number, number>();
  for (const f of frames) for (const c of f) { let a = alturas.get(c[0]); if (!a) alturas.set(c[0], (a = [])); a.push(c[3]); }
  for (const [id, a] of alturas) { a.sort((x, y) => x - y); propio.set(id, a[Math.floor(a.length * 0.25)]); }
  // (lo que no va y viene no es un pie: la panza o las mandíbulas de la araña tocan el piso pero van con el cuerpo)
  const rango = new Map<number, [number, number]>();
  for (const f of frames) for (const c of f) { const r = rango.get(c[0]) ?? [Infinity, -Infinity]; rango.set(c[0], [Math.min(r[0], c[1]), Math.max(r[1], c[1])]); }
  const quieto = (id: number) => { const r = rango.get(id)!; return r[1] - r[0] < 1.5; };
  const plant = frames.map((f, k) => new Set(f.filter((c) => {
    if (quieto(c[0]) || c[3] > Math.min(tope, (propio.get(c[0]) ?? 0) + 0.35)) return false;
    const a = fr[(k + n - 1) % n].get(c[0]), b = fr[(k + 1) % n].get(c[0]);
    return !(a && b && b[1] - a[1] > 0.4);
  }).map((c) => c[0])));
  // (dos pies, los dos apoyados de un cuadro al otro pero uno retrocede menos: es el de atrás, que ya rueda sobre la punta para
  // despegar (la alquimista caminando). Clavado, el otro se corría hasta 2 px; ese ya no cuenta como apoyado en el cuadro que
  // sigue y el peso pasa al de adelante. Solo en los de dos pies. `__dobleViejo` lo de antes)
  if (!(globalThis as any).__dobleViejo && frames.every((f) => f.length === 2)) for (let k = 0; k < n; k++) {
    const k1 = (k + 1) % n, ids = [...plant[k]].filter((id) => plant[k1].has(id)); if (ids.length < 2) continue;
    const r = ids.map((id) => fr[k].get(id)![1] - fr[k1].get(id)![1]), m = Math.max(...r);
    ids.forEach((id, i) => { if (m - r[i] > 0.4) plant[k1].delete(id); });
  }
  // el pie que manda en cada cuadro (el que se clava): sigue el mismo mientras está apoyado; si se levanta, el más bajo apoyado
  const cont: (number | null)[] = new Array(n).fill(null); let cur: number | null = null;
  for (let v = 0; v < 2 * n; v++) { const k = v % n; if (cur === null || !plant[k].has(cur)) { let mejor: number | null = null, z = Infinity; for (const id of plant[k]) { const c = fr[k].get(id)!; if (c[3] < z) { z = c[3]; mejor = id; } } cur = mejor; } if (v >= n) cont[k] = cur; }
  const d: number[] = [];
  for (let k = 0; k < n; k++) {
    const k1 = (k + 1) % n; let v = NaN;
    for (const id of [cont[k], cont[k1]]) if (id !== null && plant[k].has(id) && plant[k1].has(id)) { v = fr[k].get(id)![1] - fr[k1].get(id)![1]; break; }
    d.push(v);
  }
  const vale = d.filter((x) => Number.isFinite(x) && x > 0); if (vale.length < 2) return null;
  const medio = vale.reduce((a, b) => a + b, 0) / vale.length;
  const dd = d.map((x) => (Number.isFinite(x) ? Math.max(0, x) : medio));
  const D = [0]; for (const x of dd) D.push(D[D.length - 1] + x);
  const Z = D[n]; if (!(Z > 1)) return null;
  const bajo = new Map<number, number>(); for (const id of rango.keys()) { let a = 0, b = 0; for (let k = 0; k < n; k++) { const c = fr[k].get(id); if (!c) continue; const g = (D[k] / Z) * 2 * Math.PI; a += c[1] * Math.cos(g); b += c[1] * Math.sin(g); } if (Math.hypot(a, b) > 0.2 * n) bajo.set(id, ((Math.atan2(b, a) / (2 * Math.PI) + 0.25) % 1 + 1) % 1); }
  return { n, fr, plant, D, Z, dMax: Math.max(...dd), bajo };
}
export const armarTabla = armar; // (t5000)
/** Pasa los pies a la lista que se ve: igual, con los medios cuadros intercalados (el héroe: el del motor y el del medio), o a ojo. */
function aLista(f: C[][], nV: number): C[][] {
  const n = f.length; if (nV === n) return f;
  if (nV === 2 * n) { const out: C[][] = []; for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n]; out.push(a, a.map((c) => { const q = b.find((x) => x[0] === c[0]); return q ? [c[0], (c[1] + q[1]) / 2, (c[2] + q[2]) / 2, (c[3] + q[3]) / 2] : c; })); } return out; }
  // (la carrera de 48: el cuadro, el cuarto, el medio y los tres cuartos, render/carrera_fina.ts)
  if (nV === 4 * n) { const out: C[][] = []; for (let i = 0; i < n; i++) { const a = f[i], b = f[(i + 1) % n]; for (const u of [0, 0.25, 0.5, 0.75]) out.push(u === 0 ? a : a.map((c) => { const q = b.find((x) => x[0] === c[0]); return q ? [c[0], c[1] + (q[1] - c[1]) * u, c[2] + (q[2] - c[2]) * u, c[3] + (q[3] - c[3]) * u] : c; })); } return out; }
  return Array.from({ length: nV }, (_, k) => f[Math.floor((k * n) / nV) % n]);
}
/** Los pies del 3D (B) de un cuerpo: la punta (bola) de cada pie. */
function deB(id: string, acc: string): C[][] | null {
  const m = manifiesto() as any; if (m.zb?.[id]?.[acc] === 0) return null; // (lo que se desliza en el 3D no pisa)
  const pb = m.pies?.[id]?.[acc] as number[][][] | undefined; if (!pb?.length) return null;
  return pb.map((fr) => fr.map((p, s) => [s, p[3], p[4], p[5]]));
}
/** Las patas de una bestia, del motor. (24 dic: el Thor del B es más grande que el del motor y trota con la zancada más larga, `boxer` en catalogo/thor.ts: con las patas del otro, el piso se le corría.) */
const deMotor = (id: string, acc: string): C[][] | null => ((PIES_MOTOR as any)[id.startsWith('thor') && (manifiesto() as any).pies && !(globalThis as any).__thorViejo ? 'thor_b' : id]?.[acc] as C[][] | undefined) ?? null;
/** La tabla de un cuerpo (monstruo, gente, bestia, Thor, la forma del druida) y acción, para la lista que se ve. */
export function tablaCuerpo(id: string, acc: string, nV: number): Tabla | null {
  const k = id + '|' + acc + '|' + nV + '|' + ((manifiesto() as any).pies ? 'b' : 'm') + ((globalThis as any).__dobleViejo ? '|v' : '');
  let t = tablas.get(k);
  if (t === undefined) { const f = deB(id, acc) ?? deMotor(id, acc); t = f ? armar(aLista(f, nV)) : null; tablas.set(k, t); }
  return t;
}
/** La tabla del héroe: en el B la del 3D; si no, su esqueleto (cuerpo con su aspecto y su arma) cuadro a cuadro. */
export function tablaHeroe(d: any, acc: string, nV: number): Tabla | null {
  const b = deB(d.clase, acc);
  const eq = equipoVisual(d) as any, arma = eq.arma?.tipo ?? 'nada', izq = eq.izq?.tipo;
  const k = 'H|' + (b ? 'b|' + d.clase : claveCuerpo(d) + '|' + arma + '|' + izq) + '|' + acc + '|' + nV + ((globalThis as any).__dobleViejo ? '|v' : '') + (b ? '|' + ((globalThis as any).__pasosV?.ver ?? 0) : ''); // (con el andar propio de la clase la tabla se mide al armar el cuerpo: motor/andares_b.ts)
  let t = tablas.get(k);
  if (t === undefined) {
    let f: C[][] | null = b ? aLista(b, nV) : null;
    if (!f) try {
      const cu = cuerpoDe(d), nc = cuadrosClase(d.clase, acc);
      f = Array.from({ length: nV }, (_, i) => { const e: any = esqueleto(cu as any, 'se' as any, acc as any, (i * nc) / nV, arma, izq); const F = e.F, R = e.R;
        return e.piernas.map((p: any, s: number) => [s, p.punta[0] * F[0] + p.punta[1] * F[1], p.punta[0] * R[0] + p.punta[1] * R[1], Math.min(p.talon[2], p.punta[2])]); });
    } catch { f = null; }
    t = f ? armar(f) : null; tablas.set(k, t);
  }
  return t;
}

/**
 * (24 dic 2026) Lo andado, para saber en qué parte del paso va: suma lo que avanza el cuerpo, pero cuando cambia el paso (de caminar a correr, más rápido o más lento)
 * sigue en el mismo momento de la zancada, con el mismo pie en el piso (antes el ciclo nuevo caía en cualquier parte y las piernas saltaban), y al arrancar sale del
 * pie que está bajo el cuerpo, una vez con cada uno. `__faseSuelta` lo de antes.
 */
interface Andado { r: number; x: number; t: Tabla | null; parado: boolean; alterna: number }
const andados = new WeakMap<object, Andado>();
export function andado(e: any, t: Tabla, esc: number): number {
  const r = e.recorrido ?? 0; if ((globalThis as any).__faseSuelta) return r; let s = andados.get(e); const k = Math.max(0.05, esc) / 16;
  if (!s) { s = { r, x: r, t: null, parado: true, alterna: ((e.id ?? 0) & 1) * 0.5 }; andados.set(e, s); }
  const d = r - s.r; s.r = r; s.x += Math.abs(d) < 3 ? d : 0; if (Math.abs(d) >= 3) s.parado = true;
  const id = t.bajo.has(1) ? 1 : [...t.bajo.keys()][0], m = id === undefined ? null : t.bajo.get(id)!;
  if (s.parado) { s.parado = false; s.t = t; if (m !== null) { s.alterna = 0.5 - s.alterna; s.x = (m + s.alterna) * t.Z * k; } }
  else if (s.t && s.t !== t) { const f = ((s.x / k / s.t.Z) % 1 + 1) % 1, m0 = id === undefined ? undefined : s.t.bajo.get(id); s.x = ((f - (m0 ?? 0) + (m0 === undefined || m === null ? 0 : m) + 2) % 1) * t.Z * k; s.t = t; }
  return s.x;
}
/** Dejó de andar: la próxima vez arranca desde parado. */
export const sePara = (e: any) => { const s = andados.get(e); if (s) { s.parado = true; s.r = e.recorrido ?? 0; } };
/** El cuadro que toca por lo recorrido (casillas) y la escala del dibujo: el más cercano en la tabla. */
export function cuadroPorDistancia(t: Tabla, recorrido: number, esc: number): number {
  const fi = (((recorrido * 16) / Math.max(0.05, esc)) % t.Z + t.Z) % t.Z;
  let lo = 0, hi = t.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t.D[m] <= fi) lo = m; else hi = m; }
  return fi - t.D[lo] > t.D[lo + 1] - fi ? (lo + 1) % t.n : lo;
}
/** Cuánto le falta al cuerpo (unidades, a escala 1) para estar donde corresponde al cuadro k, adelante (+) o atrás. */
function falta(t: Tabla, recorrido: number, esc: number, k: number): number {
  const fi = (((recorrido * 16) / Math.max(0.05, esc)) % t.Z + t.Z) % t.Z; let x = fi - t.D[k];
  if (x > t.Z / 2) x -= t.Z; else if (x < -t.Z / 2) x += t.Z; return x;
}

interface Estado { clave: string; k: number; cid: number | null; F: [number, number]; ox: number; oy: number; ux: number; uy: number; tx: number; ty: number; vuelo?: boolean; bx?: number; by?: number; cx?: number; cy?: number }
/** El cuerpo entre cuadros (rama movimiento, 4 dic 2026): `__pasoSeco` vuelve al paso de antes, a saltos de un cuadro. */
const seco = () => !!(globalThis as any).__pasoSeco;
/** Lo que el pie apoyado puede correrse para que el cuerpo no avance a saltos: 0,45 puntos de pantalla a 720 (en celdas, por el rumbo
 * que más estira en la pantalla). Así el pie se queda dentro de su punto y el cuerpo reparte el salto entre los cuadros. */
const ROCE = 0.45 / 30.2;
const estados = new WeakMap<object, Estado>();
/** Medidas para las pruebas: cuántas veces se corrigió el cuerpo al aterrizar un pie y cuántas se soltó por pasarse. */
export const medidasPies = { aterriza: 0, sueltas: 0, correccion: 0, giros: 0 };
(globalThis as any).__medidasPies = medidasPies;

/** Donde está el pie c del cuadro (casillas, respecto del cuerpo), con el rumbo que se dibuja (u) y la escala. */
const offPie = (c: C, ux: number, uy: number, esc: number): [number, number] => { const k = esc / 16; return [(c[1] * ux - c[2] * uy) * k, (c[1] * uy + c[2] * ux) * k]; };

/**
 * El corrimiento (casillas del mundo) con que se dibuja este cuerpo para que el pie apoyado no se mueva del piso.
 * `t`: la tabla (o null: no camina con pies medidos); `k0` el cuadro que eligió la distancia, `k` el que se ve (el puente puede
 * correrlo); `ang` el rumbo que se dibuja (radianes del mundo); `rumbo` hacia donde va el cuerpo de verdad.
 */
export function clavar(e: any, t: Tabla | null, clave: string, k0: number, k: number, ang: number, rumbo: number | undefined, esc: number, rec: number = e.recorrido ?? 0): [number, number] {
  let s = estados.get(e);
  if (!s) { s = { clave: '', k: -1, cid: null, F: [0, 0], ox: 0, oy: 0, ux: 1, uy: 0, tx: e.x, ty: e.y }; estados.set(e, s); }
  // (se teletransportó o lo empujaron lejos: lo corrido ya no vale)
  if (Math.hypot(e.x - s.tx, e.y - s.ty) > 1.2) { s.ox = 0; s.oy = 0; s.clave = ''; }
  const tx0 = s.tx, ty0 = s.ty; s.tx = e.x; s.ty = e.y; const dmov = Math.hypot(e.x - tx0, e.y - ty0);
  if (!t) { s.clave = ''; s.cid = null; return [s.ox, s.oy]; }
  const ux = Math.cos(ang), uy = Math.sin(ang), wa = rumbo ?? ang, wx = Math.cos(wa), wy = Math.sin(wa);
  // donde iría el cuerpo sin clavar: lo que le falta a lo recorrido para llegar a su cuadro (k0), por donde camina de verdad
  // (el paso que termina del puente no tiene cuadro por distancia: donde iría es donde está)
  const fx = k0 >= 0 ? (falta(t, rec, esc, k0) * esc) / 16 : 0, nx = k0 >= 0 ? -wx * fx : s.ox, ny = k0 >= 0 ? -wy * fx : s.oy;
  const lim = (Math.max(2.4 * t.dMax, 0.18 * t.Z) * esc) / 16;
  const apo = t.plant[k], fr = t.fr[k];
  const masBajo = () => { let m: number | null = null, z = Infinity; for (const id of apo) { const c = fr.get(id)!; if (c[3] < z) { z = c[3]; m = id; } } return m; };
  let ox: number, oy: number;
  const seguir = s.clave === clave && s.k >= 0;
  if (seguir && s.k === k && s.cid !== null && apo.has(s.cid)) {
    // el mismo cuadro: el cuerpo no se mueve (si giró, gira sobre el pie)
    const [px, py] = offPie(fr.get(s.cid)!, ux, uy, esc); ox = s.F[0] - px - e.x; oy = s.F[1] - py - e.y;
  } else if (seguir && s.cid !== null && apo.has(s.cid) && t.plant[s.k]?.has(s.cid)) {
    // sigue apoyado el mismo pie: clavado
    const [px, py] = offPie(fr.get(s.cid)!, ux, uy, esc); ox = s.F[0] - px - e.x; oy = s.F[1] - py - e.y;
  } else if (seguir && apo.size === 0 && !seco()) {
    // en el aire (correr): ningún pie apoyado, el cuerpo sigue el paso de verdad sin saltos y se acerca de a poco a donde va su
    // cuadro, así al caer casi no hay que corregir
    const f = Math.exp(-dmov / 0.25); ox = nx + (s.ox - nx) * f; oy = ny + (s.oy - ny) * f; s.cid = null; s.vuelo = true;
  } else {
    // otro pie: si ya estaba apoyado en el cuadro de antes, se le pasa el peso sin mover nada; si aterriza ahora, el cuerpo va a
    // donde corresponde (nada apoyado se mueve en ese cambio)
    // (si alguno sigue apoyado desde el cuadro de antes, ese: el peso pasa sin mover nada; entre ellos, el más bajo)
    let nuevo = masBajo();
    if (seguir && t.plant[s.k]) { let m: number | null = null, z = Infinity; for (const id of apo) if (t.plant[s.k].has(id)) { const c = fr.get(id)!; if (c[3] < z) { z = c[3]; m = id; } } if (m !== null) nuevo = m; }
    const pasa = seguir && nuevo !== null && t.plant[s.k]?.has(nuevo) && t.fr[s.k].get(nuevo);
    if (pasa) {
      // (donde se dibujó el cuerpo en el cuadro de antes, no lo corrido de ahora: el cuerpo ya avanzó)
      const [ax, ay] = offPie(pasa as C, s.ux, s.uy, esc), F: [number, number] = [tx0 + s.ox + ax, ty0 + s.oy + ay];
      const [px, py] = offPie(fr.get(nuevo!)!, ux, uy, esc); ox = F[0] - px - e.x; oy = F[1] - py - e.y; s.F = F;
    } else if (seguir && nuevo !== null) { medidasPies.aterriza++; medidasPies.correccion += Math.hypot(nx - s.ox, ny - s.oy); ox = nx; oy = ny; }
    else if (seguir) { ox = nx; oy = ny; }
    else { ox = s.ox; oy = s.oy; }
    s.cid = nuevo; s.vuelo = false;
    if (nuevo !== null && !pasa) { const [px, py] = offPie(fr.get(nuevo)!, ux, uy, esc); s.F = [e.x + ox + px, e.y + oy + py]; }
  }
  // (al girar el cuerpo pivota sobre el pie clavado; si con eso se iría lejos de donde está, gira sobre sí mismo: el pie gira con
  // él, como cuando se da la vuelta en el sitio)
  const gira = Math.abs(ux - s.ux) + Math.abs(uy - s.uy) > 1e-3;
  if (gira && seguir && Math.hypot(ox, oy) > lim * 0.5) { medidasPies.giros++; ox = s.ox; oy = s.oy; if (s.cid !== null && fr.get(s.cid)) { const [px, py] = offPie(fr.get(s.cid)!, ux, uy, esc); s.F = [e.x + ox + px, e.y + oy + py]; } }
  // (se fue demasiado lejos de donde está de verdad: lo empujaron, se trabó contra algo; se suelta)
  if (Math.hypot(ox, oy) > lim) { medidasPies.sueltas++; ox = nx; oy = ny; if (s.cid !== null && fr.get(s.cid)) { const [px, py] = offPie(fr.get(s.cid)!, ux, uy, esc); s.F = [e.x + ox + px, e.y + oy + py]; } }
  s.clave = clave; s.k = k; s.ox = ox; s.oy = oy; s.ux = ux; s.uy = uy;
  if ((globalThis as any).__piesLog) (e as any).__pies = { cid: s.cid, F: s.F }; // (para las pruebas)
  if (seco()) { s.cx = s.cy = 0; return [ox, oy]; }
  // el cuerpo entre cuadros: lo clavado salta de a un cuadro y la cámara sigue el paso de verdad; el cuerpo se corre hacia su
  // promedio (lo clavado alisado) a lo sumo ROCE, lo que el pie apoyado aguanta sin que se lo vea correrse
  if (s.bx === undefined || !seguir) { s.bx = ox; s.by = oy; }
  const g = 1 - Math.exp(-dmov / 0.5); s.bx += (ox - s.bx) * g; s.by! += (oy - s.by!) * g;
  let cx = s.bx - ox, cy = s.by! - oy; const cl = Math.hypot(cx, cy); if (cl > ROCE) { cx *= ROCE / cl; cy *= ROCE / cl; }
  s.cx = cx; s.cy = cy; return [ox + cx, oy + cy];
}
/** Lo que quedó corrido de un cuerpo que ya no camina (se queda: no se lo ve volver deslizando). */
export function corrido(e: any): [number, number] {
  const s = estados.get(e); if (!s) return [0, 0];
  if (Math.hypot(e.x - s.tx, e.y - s.ty) > 1.2) { s.ox = 0; s.oy = 0; }
  s.tx = e.x; s.ty = e.y; s.clave = ''; return [s.ox + (s.cx ?? 0), s.oy + (s.cy ?? 0)];
}

/** Para las pruebas (t2910): cada cuerpo que camina deja dónde se dibujó y sus pies apoyados en el cuadro que se ve. */
export function anotar(e: any, cu: string, acc: string, t: Tabla | null, k: number, n: number, ang: number, esc: number, dx: number, dy: number) {
  const L = (globalThis as any).__piesLog as any[] | undefined; if (!L || !t) return;
  const apo = [...t.plant[k]].map((id) => { const c = t.fr[k].get(id)!; return [id, +c[1].toFixed(2), +c[2].toFixed(2)]; });
  L.push({ e: e.id, cu, acc, k, n, a: +ang.toFixed(4), esc, x: e.x + dx, y: e.y + dy, ex: e.x, ey: e.y, apo, dbg: e.__pies, tj: (globalThis as any).__juego?.()?.t });
}
