// Los que vinieron («La piedra boca abajo», 24 dic 2026; los textos, en mundo/piedra.ts). Al final de las Escaleras, antes de la bajada al trono,
// hay una fogata y medio corro de gente que subió por ti: cada uno está si te lo ganaste, te dice lo suyo y te acompaña hasta que cierres el juego.
// En el sitio de quien no vino queda algo suyo, que se lee. Con bastantes detrás (o con Odrán), la primera vez que el dios te tumba te levantan.
// Nada de esto se guarda: sale de lo que decidiste y vive en la partida abierta. `__sinPiedra` lo apaga.
import { DEL_DIOS, LEVANTAN, LEVANTATE, VINIERON, type Par, type Viene } from '../mundo/piedra';
import { lineaLibre, pasable, puntoSalida, type ObjZ, type Zona } from '../mundo/zona';
import { cubierta, profDe, regionCuerpo, siluetaToda } from '../mundo/siluetas';
import { NPCS } from '../datos/npcs';
import { Sonido } from '../audio/sonido';
import { dirDe, efecto, msg, nuevoNpc, particulas, recalc, type Juego, type Monstruo } from './mundo';
import type { DatosHeroe } from './heroe';
import { decisionDe, eleccionDe, estadoMision, vozMarca } from './historia';
import { estadoDe } from './jefes';
import { sinPiedra } from './piedra';
import { defPieza, ponerGrupo, terrenoDe } from './sitios';

const ESCALERAS = 'a7_escaleras'; export const TRONO = 'a7_trono';
/** Su nombre corto, el de la fila del HUD. */
export const NOMBRE_CORTO: Record<string, Par> = { odran: ['Odrán', 'Odran'], tomas: ['Tomás', 'Tomas'], nahla: ['Nahla', 'Nahla'], vigdis: ['Vigdis', 'Vigdis'], oya: ['Oyá', 'Oya'] };
export const vieneDe = (id: string): Viene | undefined => VINIERON.find((v) => v.id === id);

// ------------------------------------------------------------------ quién vino
const cumple = (d: DatosHeroe, si: Viene['si']) => (!si.mision || eleccionDe(d, si.mision[0]) === si.mision[1]) && (!si.decision || decisionDe(d, si.decision[0]) === si.decision[1]) && (!si.hecha || estadoMision(d, si.hecha) === 3);
export const presentes = (d: DatosHeroe): string[] => (sinPiedra() ? [] : VINIERON.filter((v) => cumple(d, v.si)).map((v) => v.id));
/** ¿Alcanza para levantarlo? Tres o más, o el que lo sacó una vez de la tierra. */
export const teLevantan = (d: DatosHeroe): boolean => { const p = presentes(d); return p.length >= LEVANTAN || p.includes('odran'); };

interface Fogata { x: number; y: number; faltas: Record<string, ObjZ>; /** Dónde va cada uno, desde el fuego. */ puestos: Record<string, [number, number]> }
export interface Levanta { /** Segundos de reloj desde que cayó. */ t: number; /** Los que están alrededor. */ n: string[] }
interface Final { /** Con quién habló: su mejora sigue hasta cerrar el juego. */ contigo: string[]; /** Ya lo levantaron en esta pelea. */ levanto: boolean; /** Lo que ya dijo el dios en esta pelea. */ dicho: Record<number, boolean>; /** En qué fase estaba al llegar tú: si vuelves a la misma pelea la conserva, y lo que ya pasó no lo dice otra vez. */ desde: number; levanta: Levanta | null }
export const finalPiedra = (j: Juego): Final => ((j as unknown as { piedraFinal?: Final }).piedraFinal ??= { contigo: [], levanto: false, dicho: {}, desde: 0, levanta: null });
const fogataDe = (z: Zona): Fogata | undefined => (z as unknown as { fogataPiedra?: Fogata }).fogataPiedra;

// ------------------------------------------------------------------ la última fogata
/** Medio corro detrás del fuego, de izquierda a derecha, por el ángulo en que se ve en la pantalla (90 es detrás). Este lado queda abierto, que es el tuyo. */
const CORRO = 3.7, ANGULO: [string, number][] = [['nahla', 180], ['tomas', 122], ['odran', 90], ['vigdis', 58], ['oya', 0]];
const enCorro = (g: number, r: number): [number, number] => { const a = (g * Math.PI) / 180, c = Math.cos(a) * r * Math.SQRT1_2, s = Math.sin(a) * r * Math.SQRT1_2; return [c - s, -c - s]; };
/** El puesto de cada uno en un corro limpio (casillas desde el medio). */
export const puestoDe = (id: string, r = CORRO): [number, number] => enCorro(ANGULO.find(([n]) => n === id)![1], r);
/** De este lado, tu sitio: el banquito vacío que te guardan y, al lado, donde queda el libro cerrado si Odrán no vino (lo que cuesta va al final). */
const TUYO: [[number, number], [number, number], number][] = [[[3.2, 1.4], [2.3, 2.4], 0], [[1.4, 3.2], [2.4, 2.3], 0.3], [[2.4, 2.4], [3.2, 1.3], 0.5], [[2.4, 2.4], [1.3, 3.2], 0.6]];
/** Cuánto de algo chico apoyado en el piso queda detrás de otra cosa, contando el escombro bajo (que a una persona no la tapa y a un libro sí). */
function pisoTapado(os: ObjZ[]): (x: number, y: number) => number {
  const r = os.flatMap((o) => { const s = siluetaToda(o.id, o.v); if (!s) return []; const X = (o.cx - o.cy) * 16 + s.x0 * 12, Y = (o.cx + o.cy + 1) * 8 + s.y0 * 12; return [{ s, X, Y, X1: X + s.w * 12, Y1: Y + s.h * 12, prof: profDe(o) }]; });
  return (x, y) => {
    const X = (x - y) * 16, Y = (x + y) * 8, van = r.filter((q) => q.prof > x + y && q.X < X + 14 && q.X1 > X - 14 && q.Y < Y + 3 && q.Y1 > Y - 15); let n = 0, tot = 0; if (!van.length) return 0;
    for (let v = -15; v <= 3; v += 6) for (let u = -14; u <= 14; u += 7) { tot++; if (van.some((q) => { const i = Math.floor((X + u - q.X) / 12), j = Math.floor((Y + v - q.Y) / 12); return i >= 0 && j >= 0 && i < q.s.w && j < q.s.h && q.s.b[j * q.s.w + i]; })) n++; }
    return n / tot;
  };
}
interface Sitio { x: number; y: number; /** Ángulo y radio de cada uno, en el orden de `ANGULO`. */ corro: [number, number][]; /** Cuál de `TUYO`. */ tuyo: number }
/**
 * Dónde va: en lo abierto, cerca de la bajada al trono sin taparla, y sin nada alto delante de nadie. Cada uno se corre en su aro si donde le toca hay una
 * columna, pero siempre en el mismo orden y sin encimarse. Sin azar: en la misma zona, siempre el mismo sitio.
 */
function sitioFogata(z: Zona): Sitio | null {
  const sa = z.salidas.find((s) => s.destino === TRONO); if (!sa) return null;
  const [sx, sy] = puntoSalida(z, sa), t = terrenoDe(z), { W, H } = z, X0 = (sx - sy) * 16, Y0 = (sx + sy) * 8, puertas = Object.values(z.entradas), [bx, by] = z.entradas['salida_' + TRONO] ?? [sx, sy + 2];
  const usan = z.objetos.filter((o) => o.tag || o.id === 'com_piedra_viaje' || o.capa === 'trampa'), cerca = z.objetos.filter((o) => Math.abs(o.cx - sx) < 52 && Math.abs(o.cy - sy) < 52 && !defPieza(o.id)?.plano), nunca = () => false, alPiso = pisoTapado(cerca);
  const pisa = (x: number, y: number) => { const a = Math.floor(x), b = Math.floor(y), i = b * W + a; return a > 1 && b > 1 && a < W - 2 && b < H - 2 && (z.bloq[i] === 0 || z.bloq[i] === 3) && t.pasos[i] >= 0 && !z.hueco?.[i]; };
  /** Lo que cuesta pararse en la celda de (px, py): `Infinity` si no se puede (pared, bajada, puerta, algo que se usa, algo alto delante). Se saca una vez por celda. */
  const cuesta = new Map<number, number>(), pararse = (px: number, py: number): number => {
    const a = Math.floor(px), b = Math.floor(py), c = b * W + a, ya = cuesta.get(c); if (ya !== undefined) return ya; const x = a + 0.5, y = b + 0.5; let k = 0;
    if (!pisa(x, y) || Math.hypot(x - sx, y - sy) < 3.2 || puertas.some(([u, v]) => Math.hypot(x - u - 0.5, y - v - 0.5) < 2) || usan.some((o) => Math.hypot(x - o.cx - o.hw / 2, y - o.cy - o.hh / 2) < 1.2 + Math.max(o.hw, o.hh) / 2)) k = Infinity;
    else {
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!pisa(x + u, y + v)) { k = 0.25; break; }
      const X = (x - y) * 16, Y = (x + y) * 8; if (Math.abs(X - X0) < 62 && Y - 78 < Y0 + 26 && Y > Y0 - 33) k += 0.8; // (la bajada tiene que verse)
      const tapan = cubierta(regionCuerpo(x, y), x + y, cerca, nunca), piso = alPiso(x, y); k += tapan > 0.3 || piso > 0.5 ? Infinity : tapan * 4 + piso * 2.5;
    }
    cuesta.set(c, k); return k;
  };
  let mejor: Sitio | null = null, km = Infinity;
  for (const [cerca0, lejos] of [[5.5, 14], [14, 26]]) {
    for (let b = -26; b <= 26; b++) for (let a = -26; a <= 26; a++) {
      const d = Math.hypot(a, b); if (d < cerca0 || d >= lejos) continue; const x = Math.floor(sx) + a, y = Math.floor(sy) + b, fx = x + 0.5, fy = y + 0.5;
      let k = d < 9 ? (9 - d) * 0.24 : (d - 9) * 0.14; if (k >= km || !pisa(fx, fy)) continue;
      // el fuego ocupa dos por dos: libre él y todo su borde
      let cabe = Math.hypot(fx + 0.5 - sx, fy + 0.5 - sy) > 4 && !puertas.some(([u, v]) => Math.hypot(fx - u, fy - v) < 3) && !usan.some((o) => Math.hypot(fx + 0.5 - o.cx - o.hw / 2, fy + 0.5 - o.cy - o.hh / 2) < 2.2 + Math.max(o.hw, o.hh) / 2);
      for (let v = -1; v <= 2 && cabe; v++) for (let u = -1; u <= 2; u++) if (!pisa(fx + u, fy + v)) { cabe = false; break; }
      if (!cabe) continue; k += lineaLibre(z, fx + 2, fy + 2, bx + 0.5, by + 0.5) || lineaLibre(z, fx + 0.5, fy + 2.4, bx + 0.5, by + 0.5) ? 0 : 1.5; // (quien llega a la bajada la ve)
      for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) if (Math.hypot(u, v) <= 5.4 && !pisa(fx + 0.5 + u, fy + 0.5 + v)) k += 0.03; // (mejor en lo abierto)
      if (usan.some((o) => Math.hypot(fx + 0.5 - o.cx - o.hw / 2, fy + 0.5 - o.cy - o.hh / 2) < 6)) k += 0.6; if (k >= km) continue;
      const tuyo = TUYO.findIndex(([q, l]) => pararse(fx + q[0], fy + q[1]) < 9 && pararse(fx + l[0], fy + l[1]) < 9); if (tuyo < 0) continue; k += TUYO[tuyo][2] + pararse(fx, fy); if (k >= km) continue;
      // de izquierda a derecha, cada uno donde menos se corre sin encimarse con el de al lado
      const filas: { g: number; r: number; k: number; de: number }[][] = [];
      for (const [id, g0] of ANGULO) {
        const antes = filas[filas.length - 1], fila: { g: number; r: number; k: number; de: number }[] = [];
        for (let e = -60; e <= 60; e += 10) for (const r of [CORRO, 3.2, 4.2]) {
          const g = g0 + e; if (g < -40 || g > 220) continue; const [dx, dy] = enCorro(g, r); let q = pararse(fx + dx, fy + dy) + Math.abs(e) * 0.012 + Math.abs(r - CORRO) * 0.4 + (id !== 'odran' && Math.abs(g - 90) < 26 ? 0.7 : 0), de = -1; // (lo que deja en el piso no va detrás de la llama)
          if (k + q >= km) continue;
          let ve = true; for (let u = 0.45; u < 1; u += 0.15) if (!pisa(fx + dx * u, fy + dy * u)) ve = false; if (!ve) continue;
          if (antes) { let m = Infinity; antes.forEach((p, n) => { if (p.g - g >= 28 && p.k < m) { m = p.k; de = n; } }); if (de < 0) continue; q += m; }
          fila.push({ g, r, k: q, de });
        }
        if (!fila.length) break; filas.push(fila);
      }
      if (filas.length < 5) continue; let n = 0; filas[4].forEach((p, i) => { if (p.k < filas[4][n].k) n = i; }); k += filas[4][n].k; if (k >= km) continue;
      const corro: [number, number][] = []; for (let i = 4; i >= 0; i--) { const p = filas[i][n]; corro.unshift([p.g, p.r]); n = p.de; }
      km = k; mejor = { x, y, corro, tuyo };
    }
    if (mejor) break;
  }
  return mejor;
}
/** La arma una vez por zona viva: el fuego, la leña, el sitio que te guardan y lo de quien no vino (se ve o no según quién esté). */
function ponerFogata(j: Juego): Fogata | null {
  const z = j.zona, s = sitioFogata(z); if (!s) return null;
  const { x, y } = s, fx = x + 0.5, fy = y + 0.5, f: Fogata = { x: fx, y: fy, faltas: {}, puestos: {} }, [banco, libro] = TUYO[s.tuyo];
  ANGULO.forEach(([id], n) => { f.puestos[id] = enCorro(...s.corro[n]); });
  // el que prende un fuego barre primero: lo suelto que había ahí sale
  z.objetos = z.objetos.filter((o) => {
    if (o.bloquea || o.tag || Math.hypot(o.cx + 0.5 - fx, o.cy + 0.5 - fy) > 4.6) return true;
    for (let b = Math.round(o.cy - (o.hh - 1) / 2), Y = b + o.hh; b < Y; b++) for (let a = Math.round(o.cx - (o.hw - 1) / 2), X = a + o.hw; a < X; a++) if (z.bloq[b * z.W + a] === 3) z.bloq[b * z.W + a] = 0;
    return false;
  });
  const t = terrenoDe(z), cabe = (dx: number, dy: number, r: number) => {
    for (let a = -Math.ceil(r); a <= r; a++) for (let b = -Math.ceil(r); b <= r; b++) if (Math.hypot(a, b) <= r + 0.5 && z.bloq[Math.floor(fy + dy + b) * z.W + Math.floor(fx + dx + a)] !== 0) return false;
    return ![banco, libro, ...Object.values(f.puestos)].some(([a, b]) => Math.hypot(a - dx, b - dy) < r + 0.9) && !z.objetos.some((o) => o.tag && Math.hypot(o.cx + 0.5 - fx - dx, o.cy + 0.5 - fy - dy) < 3);
  };
  ponerGrupo(t, [
    { id: 'camp_fogata', v: 'grande', dx: 0, dy: 0 }, { id: 'mue_taburete', v: 'tres_patas', dx: banco[0], dy: banco[1] }, ...(cabe(-1, 4, 1.6) ? [{ id: 'camp_lena', v: 'chica', dx: -1, dy: 4 }] : []),
    ...ANGULO.map(([id], n) => { const [dx, dy] = id === 'odran' ? libro : enCorro(s.corro[n][0], s.corro[n][1] - 0.35); return { id: 'a2_cuerdas_pozo', v: 'rollo', dx, dy, de: id }; }),
  ], x, y, (o, p) => {
    const de = (p as { de?: string }).de; o.capa = de ? 'huella' : 'fogata'; (o as unknown as { tibio?: boolean }).tibio = true;
    if (de) { o.dato = { falta: de }; f.faltas[de] = o; }
  });
  // el último rato tranquilo: lo que está a unos pasos (caminando) o los ve desde donde duerme, no está. Y los merodeadores de más allá se quedan en su sitio
  const { W, H } = z, pasos = new Int32Array(W * H).fill(-1), cola = [Math.floor(fy + 2) * W + Math.floor(fx + 2)]; pasos[cola[0]] = 0;
  for (let n = 0; n < cola.length; n++) { const i = cola[n], a = i % W, b = (i / W) | 0; if (pasos[i] >= 44) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + u, Y = b + v, c = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && pasos[c] < 0 && z.bloq[c] !== 1 && z.bloq[c] !== 2) { pasos[c] = pasos[i] + 1; cola.push(c); } } }
  const aPasos = (m: Monstruo) => { const n = pasos[Math.floor(m.y) * W + Math.floor(m.x)]; return n < 0 ? 999 : n; }, rondaDe = (m: Monstruo) => (m as unknown as { ronda?: object }).ronda;
  // (los verían desde alrededor del fuego a donde duerme o hasta donde se pasea, que son tres casillas para cada lado)
  const corro = [[1, 2.4], [2.6, 2.6], [-2, 2.6], [2.6, -2], [-1, -1.6]].filter(([a, b]) => pasable(z, fx + a, fy + b)), pasea = [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]];
  const alaVista = (m: Monstruo) => { const d = Math.hypot(m.x - fx, m.y - fy); return d < 12 || (d < 19 && pasea.some(([a, b]) => pasable(z, m.x + a, m.y + b) && corro.some(([u, v]) => lineaLibre(z, fx + u, fy + v, m.x + a, m.y + b)))); };
  j.monstruos = j.monstruos.filter((m) => m.dueno || m.misionUnico || (aPasos(m) > 27 && !alaVista(m)));
  { const cerca = new Set(j.monstruos.filter((m) => aPasos(m) < 999).map(rondaDe)); for (const m of j.monstruos) if (rondaDe(m) && cerca.has(rondaDe(m))) delete (m as unknown as { ronda?: object }).ronda; }
  return ((z as unknown as { fogataPiedra: Fogata }).fogataPiedra = f);
}
/** Al entrar a una zona (historia.ts): la gente en su puesto, o lo suyo si no vino. Y cada llegada al trono es una pelea nueva. */
export function entrarFinal(j: Juego) {
  const z = j.zona, e = finalPiedra(j), dios = elDios(j); e.levanto = false; e.dicho = {}; e.desde = (dios && estadoDe(dios)?.fase) ?? 0; e.levanta = null; (j.heroe as unknown as { intocable?: number }).intocable = 0;
  // (si la historia volvió a empezar, los que iban contigo ya no van: esa gente todavía no te debe nada)
  const p = presentes(j.heroe.d), seVan = e.contigo.filter((id) => !p.includes(id)); if (seVan.length) { e.contigo = e.contigo.filter((id) => p.includes(id)); for (const id of seVan) delete j.heroe.buffs['vino_' + id]; recalc(j); }
  if (sinPiedra() || z.id !== ESCALERAS) return;
  const f = fogataDe(z) ?? ponerFogata(j); if (!f) return;
  for (const v of VINIERON) {
    const o = f.faltas[v.id] as (ObjZ & { alfaCine?: number }) | undefined, vino = p.includes(v.id); if (o) { o.tag = vino ? undefined : 'huella'; o.alfaCine = vino ? 0 : undefined; }
    if (!vino) continue;
    const [dx, dy] = f.puestos[v.id], n = nuevoNpc(v.npc, f.x + dx, f.y + dy, dirDe(-dx, -dy)); (n as unknown as { miraA: [number, number] }).miraA = [f.x, f.y]; j.npcs.push(n);
  }
}
/** Los cuerpos que hay que tener a mano en esta zona (main.ts, `atlasZona`): los que vinieron, y arriba los que van a levantarlo. */
export const cuerposPiedra = (j: Juego, zid: string): string[] => (zid === ESCALERAS || (zid === TRONO && teLevantan(j.heroe.d)) ? presentes(j.heroe.d).map((id) => { const n = vieneDe(id)!.npc; return NPCS[n]?.sprite ?? n; }) : []);

// ------------------------------------------------------------------ hablarles
/** Lo que se lee en el sitio de quien no vino. */
export function leerFalta(o: ObjZ): { titulo: Par; texto: Par } | null { const v = vieneDe(o.dato?.falta); return v ? { titulo: ['Un sitio junto al fuego', 'A place by the fire'], texto: v.falta } : null; }
/** Le hablaste a uno de los que vinieron: lo que te dice. La primera vez, además, se viene contigo. Null si no es de ellos. */
export function hablaVino(j: Juego, npc: string): Par | null {
  if (j.zona.id !== ESCALERAS || sinPiedra()) return null; const v = VINIERON.find((q) => q.npc === npc); if (!v || !presentes(j.heroe.d).includes(v.id)) return null;
  const e = finalPiedra(j);
  if (!e.contigo.includes(v.id)) {
    e.contigo.push(v.id); ponerMejoras(j); const n = NOMBRE_CORTO[v.id]; Sonido.efecto('curar', { vol: 0.5, tono: 0.8 }); Sonido.susurro();
    msg(j, [`${n[0]} está contigo: ${v.que[0]}.`, `${n[1]} is with you: ${v.que[1]}.`], '#ffc870');
    for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, r = Math.random() * 0.5; j.particulas.push({ x: j.heroe.x + Math.cos(a) * r, y: j.heroe.y + Math.sin(a) * r, z: Math.random() * 20, vx: 0, vy: 0, vz: 24 + Math.random() * 30, t: 0, dur: 0.8 + Math.random() * 0.7, color: i % 3 ? '#ffb050' : '#fff0c0', tam: 1.4, tipo: 'brasa', grav: 0 }); }
  }
  return v.texto;
}
/** Las mejoras de los que van contigo: se ponen, y vuelven si algo las cortó (morir, el sin rostro). */
function ponerMejoras(j: Juego) {
  const h = j.heroe; let cambio = false;
  for (const id of finalPiedra(j).contigo) { const v = vieneDe(id), k = 'vino_' + id, b = h.buffs[k]; if (v && (!b || b.t < 600)) { h.buffs[k] = { t: 8999, bonos: { ...v.bono }, hab: '' }; cambio ||= !b; } }
  if (cambio) recalc(j);
}

// ------------------------------------------------------------------ «Levántate»
const elDios = (j: Juego): Monstruo | undefined => (j.zona.id === TRONO ? j.monstruos.find((m) => m.def.id === 'aun_saar' && !m.muerto) : undefined);
/** Cuándo pasa cada cosa (segundos de reloj): toca el piso, vuelve, está de pie, habla la Marca, se acaba. Y cuánto dura sin que nada lo toque. */
export const TOCA_PISO = 0.34, EN_PIE = 0.6, DE_PIE = 1.25, DICE_MARCA = 2.5, SE_VAN = 3.2, INTOCABLE = 3;
/**
 * El héroe acaba de caer (primera línea de `morirHeroe`): true si no cayó. Una vez por pelea con Aun-Saar, si vinieron bastantes o vino Odrán, todo se
 * para un momento, los que vinieron están alrededor y lo levantan con más de media vida.
 */
export function levantarse(j: Juego): boolean {
  const h = j.heroe, x = h as unknown as { intocable?: number; quema?: number; quemaDps?: number; matador?: string }, e = finalPiedra(j);
  if ((x.intocable ?? 0) > j.t) { h.vida = Math.max(1, h.vida); return true; } // (recién levantado no se vuelve a caer)
  if (sinPiedra() || e.levanto || !teLevantan(h.d)) return false; const dios = elDios(j); if (!dios || dios.estado !== 'perseguir') return false;
  e.levanto = true; e.levanta = { t: 0, n: presentes(h.d) }; x.intocable = j.t + INTOCABLE + 0.1;
  h.vida = 1; h.veneno = h.venenoDps = h.sangrado = h.frio = h.congelado = h.aturdido = h.miedo = 0; x.quema = x.quemaDps = 0; x.matador = undefined;
  h.acc = 'quieto'; h.t = 0; h.camino = null; h.destino = null; h.objetivo = null; h.recoger = null; h.usar = null; h.salto = null; h.torbellino = 0;
  j.congela = EN_PIE; j.proyectiles = j.proyectiles.filter((p) => p.deHeroe);
  // (todo calla hasta que se pone de pie, y lo de ponerse de pie se oye entero)
  Sonido.latido(false); Sonido.corte(EN_PIE); Sonido.efecto('campana', { vol: 0.5, tono: 0.55 }); Sonido.susurro();
  return true;
}
/** Qué parte de la caída lleva (1 en el piso, 0 de pie), o null si no está cayendo ni levantándose. Mientras tanto no obedece. */
export function caido(j: Juego): number | null {
  const L = finalPiedra(j).levanta; if (!L || L.t >= DE_PIE) return null; if (L.t < TOCA_PISO) return Math.pow(L.t / TOCA_PISO, 1.3); if (L.t < EN_PIE) return 1;
  const u = (L.t - EN_PIE) / (DE_PIE - EN_PIE); return 1 - u * u * (3 - 2 * u);
}
function pasoLevanta(j: Juego, dt: number) {
  const e = finalPiedra(j), L = e.levanta; if (!L) return; const h = j.heroe, t0 = L.t; L.t += Math.min(dt, 0.1); const pasa = (s: number) => t0 < s && L.t >= s;
  if (h.muerto) { e.levanta = null; return; }
  if (pasa(EN_PIE)) {
    h.vida = h.vidaMax * 0.6; j.sacudida = Math.max(j.sacudida, 0.6); efecto(j, 'onda_aterrizaje', h.x, h.y, 0, 2.2); particulas(j, h.x, h.y, 26, 'brasa', '#ffb050', 2, 16);
    Sonido.efecto('grito_guerra', { vol: 0.45, tono: 0.8 }); Sonido.efecto('campana', { vol: 0.6, tono: 0.8 });
    // lo que tenía encima sale despedido (el dios no se mueve: solo da un paso atrás en lo que estaba haciendo)
    for (const m of j.monstruos) {
      if (m.muerto || m.dueno) continue; const dx = m.x - h.x, dy = m.y - h.y, l = Math.hypot(dx, dy) || 1; if (l > 4.6 + m.radio || m.def.jefe) continue;
      for (let k = 0; k < 14; k++) { const nx = m.x + (dx / l) * 0.2, ny = m.y + (dy / l) * 0.2; if (!pasable(j.zona, nx, ny)) break; m.x = nx; m.y = ny; }
      m.aturdido = Math.max(m.aturdido, 1.2); m.sacud = { dx: dx / l, dy: dy / l, t: j.t, k: 1.6, f: 0.3, crit: true };
    }
  }
  if (pasa(DICE_MARCA)) vozMarca(j, LEVANTATE.marca, 0);
  if (L.t > SE_VAN) e.levanta = null;
}

// ------------------------------------------------------------------ lo que dice el dios
/** Al empezar su segunda y su tercera fase, una vez por pelea, cuando ya pasó el cartel y no está diciendo otra cosa. */
function dicePiedra(j: Juego) {
  const m = elDios(j); if (!m || m.habla || m.estado !== 'perseguir') return; const k = estadoDe(m), e = finalPiedra(j), d = j.heroe.d; if (!k || k.trans || k.fase <= e.desde || k.tFase < 1.4 || e.dicho[k.fase] || e.levanta || j.heroe.muerto) return;
  const q = DEL_DIOS.find((l) => l.fase === k.fase && (!l.si || decisionDe(d, l.si.decision[0]) === l.si.decision[1]) && (!l.pocos || !teLevantan(d))); e.dicho[k.fase] = true; if (!q) return;
  msg(j, q.texto, '#ff6040'); { const u = j.mensajes[j.mensajes.length - 1]; if (u) (u as unknown as { jefe?: boolean }).jefe = true; }
  m.habla = q.texto[j.idi]; (m as unknown as { hablaT?: number }).hablaT = Math.max(4.5, Math.min(9, q.texto[j.idi].length / 14));
}

/** Cada cuadro (desde `pasoPiedra`). `dt` va en segundos de reloj aunque el mundo esté casi parado. */
export function pasoFinal(j: Juego, dt: number) { pasoLevanta(j, dt); if (!j.heroe.muerto) ponerMejoras(j); dicePiedra(j); }
