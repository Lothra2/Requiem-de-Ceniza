// Pueblo vivo (1 dic 2026): la gente de los campamentos trabaja, camina y te mira. Antes cada PNJ se quedaba en su reposo
// donde lo ponía el anillo alrededor del fuego. Ahora:
//  - el que tiene oficio (datos/pueblo_vivo.ts) trabaja en bucle: el herrero en el yunque del pueblo (o en uno que se le pone
//    al lado si el pueblo no tiene), la curandera en la olla, Odrán con su libro, la vidente con la esfera, Hald de guardia;
//  - uno o dos por pueblo caminan entre dos lugares (el fuego, el pozo, una carpa), con paradas, por un camino de celdas libres
//    que se arma una vez al entrar: nunca se van lejos, nunca se meten en nada;
//  - cuando el héroe se acerca el PNJ termina lo que hacía, se da vuelta y lo mira; mientras le habla (o el héroe va hacia él)
//    se queda quieto mirándolo, y cuando se va vuelve a lo suyo.
// Nada se guarda: todo vive en el PNJ mientras se está en el pueblo. `__puebloQuieto` vuelve a lo de antes (todos en su
// reposo, en el anillo, y solo giran la cabeza hacia el héroe).
import { FACTOR as FACTOR_PUEBLO } from '../mundo/pueblo_grande';
import { NPCS } from '../datos/npcs';
import { OFICIO_PNJ, CAMINANTES, RUMBOS_OFICIO, type Taller } from '../datos/pueblo_vivo';
import { FPS_ALDEA } from '../datos/aldeas';
import { buscarCamino, pasable, type Zona, type ObjZ } from '../mundo/zona';
import { girarHacia, dirDe, DIR_VEC, sonarEn, ZANCADA, type Juego, type Npc } from './mundo';
import type { Dir } from '../../../src/engine/gotico/figura';
import { GOLPE_FORJA, CUADROS_OFICIO } from '../../../src/engine/gotico/catalogo/oficios';
import { cuadrosMonstruo, objetoMeta, manifiesto } from '../motor/assets';
import { andarA, encararA, para, enPaso, cuerpoDePies, pasoViejo, vistaPaso, type Andante } from './pasos';
import { prepararAldea, pasoAldea, rutinaPnj, atiende, dejaDeAtender, llamando, aldeaDe, desvia, ocupadoAhi } from './aldea';

export const puebloQuieto = () => !!(globalThis as { __puebloQuieto?: boolean }).__puebloQuieto;

/** Ritmo de cada oficio en el juego (cuadros por segundo). */
export const FPS_OFICIO: Record<string, number> = { of_forjar: 8, of_leer: 6, of_rezar: 6, of_remover: 7, of_orbe: 7, of_vigilar: 6, of_cantar: 6, of_azotar: 7, correr: 14, quieto: 2.2, p_quieto: 2.2, ...FPS_ALDEA };
/** Qué piezas del pueblo sirven de taller a cada oficio, y cuál se pone si no hay ninguna cerca. */
const TALLERES: Record<Taller, { es: RegExp; poner: [string, string]; hu: [number, number] }> = {
  // (solo piezas bajas: detrás de una fragua o una forja de piedra el herrero quedaba tapado entero)
  yunque: { es: /yunque/, poner: ['camp_yunque', 'solo'], hu: [1, 1] },
  olla: { es: /^camp_asador$|^mue_caldero$/, poner: ['camp_asador', 'con_olla'], hu: [3, 2] },
  bote: { es: /^ahg_bote_roto$/, poner: ['ahg_bote_roto', 'volcado'], hu: [4, 3] },
};
/** Hasta dónde se va a buscar el taller (celdas). Más lejos, se le pone uno al lado. */
const LEJOS_TALLER = 20;
/** A esta distancia el PNJ deja lo suyo y mira al héroe; pasado `SUELTA` (y 2,5 s) vuelve a su trabajo. */
const CERCA = 4.5, SUELTA = 6;
/** Paso de los que caminan (celdas por segundo) y paradas en cada punta (s). */
const PASO = 1.15;

interface Vivo {
  sprite: string;
  /** El oficio y hacia dónde lo hace (uno de los rumbos horneados). */
  acc?: string; dirTrabajo?: Dir;
  /** El taller (para las chispas y el sonido del golpe). */
  taller?: [number, number];
  /** El que camina: su ruta de ida (celdas) y dónde va. */
  ruta?: [number, number][]; i?: number; sentido?: 1 | -1; pausa?: number; mira?: [number, number];
  /** Mirando al héroe, desde cuándo y cuándo dejó de estar cerca. */
  conHeroe?: boolean; tLejos?: number;
  /** El cuadro del oficio que ya sonó (para que el golpe suene una vez). */
  golpeVisto?: number; tOficio: number;
  /** Lo que se dibuja: la acción y su reloj. */
  accVis: string;
}
const vivo = (n: Npc) => (n as unknown as { vivo?: Vivo }).vivo;

// (7 dic 2026, t2500 en el B: al hacer clic en Mira el juego agarraba a Eskel. La cuenta de "no se tapan" iba en celdas, con un
//  rombo de 1,7 x 4,6 que era de los cuerpos chicos de antes: los del B miden 52 x 85 puntos y Eskel, al caminar, pasaba por
//  delante de Mira con la esfera. Ahora se mide en la pantalla con las cajas de los cuadros de verdad (cada acción que puede
//  hacer: el reposo en los 8 rumbos, su oficio y, si camina, el caminar), contra los demás, el baúl, la piedra de viaje y las
//  salidas, en el sitio de cada uno y en cada punto de la ruta del que camina. `__solapeViejo` vuelve a la cuenta de antes.)
/** Caja en pantalla alrededor de los pies (izquierda, arriba, derecha, abajo), en puntos del mundo. */
export type Caja = [number, number, number, number];
const MARGEN = 4;
const solapeViejo = () => !!(globalThis as { __solapeViejo?: boolean }).__solapeViejo;
const RUMBOS8: Dir[] = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
function unirCajas(c: Caja | null, l: number, u: number, r: number, b: number): Caja { return c ? [Math.min(c[0], l), Math.min(c[1], u), Math.max(c[2], r), Math.max(c[3], b)] : [l, u, r, b]; }
/** La silueta que puede ocupar un PNJ: todas sus acciones y rumbos (o, sin cuadros todavía, la de una persona del B). */
function cajaPnj(n: Npc): Caja {
  const sp = NPCS[n.npc]?.sprite ?? n.npc, of = OFICIO_PNJ[sp], camina = Object.values(CAMINANTES).some((l) => l.includes(n.npc));
  const accs = ['quieto', ...(of ? [of.acc] : []), ...(camina ? ['caminar'] : [])], e = (n as unknown as { escala?: number }).escala ?? 1;
  let c: Caja | null = null;
  for (const a of accs) for (const d of RUMBOS8) for (const q of cuadrosMonstruo(sp, a, d)) c = unirCajas(c, -q.ax * e, -q.ay * e, (q.w - q.ax) * e, (q.h - q.ay) * e);
  // (11 dic 2026: si los cuadros todavía no bajaron cuando se arma el pueblo, la caja de antes, de 56 x 98, era más chica que la de
  //  la gente del B con lo que lleva en la mano: Hald, con la espada colgada, quedaba encima del baúl o de la salida de a3_muelle una
  //  vez de cada cuatro. Sin cuadros va una caja holgada. `__cajaPnjVieja` lo de antes)
  if (!c && !(globalThis as { __cajaPnjVieja?: boolean }).__cajaPnjVieja) return [-40 * e, -104 * e, 40 * e, 10 * e];
  return c ?? [-28 * e, -90 * e, 28 * e, 8 * e];
}
/** Lo fijo que una persona no puede tapar ni tener encima: el baúl, la piedra de viaje y cada salida (su pieza y el umbral). */
export function fijosPueblo(z: Zona): { x: number; y: number; c: Caja }[] {
  const out: { x: number; y: number; c: Caja }[] = [];
  const deObj = (o: ObjZ) => { const f = objetoMeta(o.id, o.v ?? '')?.f?.[0]; if (f) out.push({ x: o.cx + 0.5, y: o.cy + 0.5, c: [-f.ax, -f.ay, f.w - f.ax, f.h - f.ay] }); };
  for (const o of z.objetos) if (o.tag === 'baul' || /piedra_viaje/.test(o.id)) deObj(o);
  for (const s of z.salidas) { out.push({ x: s.cx + 0.5, y: s.cy + 0.5, c: [-34, -74, 34, 12] }); if (s.obj && !/muro|empaliz|palizad|muralla/.test(s.obj.id)) deObj(s.obj); }
  return out;
}
const pantX = (x: number, y: number) => (x - y) * 16, pantY = (x: number, y: number) => (x + y) * 8;
/** ¿Se pisan en la pantalla la caja A en (x1, y1) y la B en (x2, y2)? */
export function seTapan(a: Caja, x1: number, y1: number, b: Caja, x2: number, y2: number, m = MARGEN) {
  const ax = pantX(x1, y1), ay = pantY(x1, y1), bx = pantX(x2, y2), by = pantY(x2, y2);
  return ax + a[0] < bx + b[2] + m && bx + b[0] < ax + a[2] + m && ay + a[1] < by + b[3] + m && by + b[1] < ay + a[3] + m;
}
/** Para las pruebas (t2500): las cajas de cada PNJ y de lo fijo, en celdas y puntos del mundo. */
export function cajasPueblo(j: Juego) {
  return { gente: j.npcs.map((n) => ({ id: n.npc, x: (vivo(n) as any)?.rut?.x0 ?? n.x, y: (vivo(n) as any)?.rut?.y0 ?? n.y, c: cajaPnj(n), ruta: vivo(n)?.ruta ?? null })), fijos: fijosPueblo(j.zona) };
}

/** La celda libre más cercana a (x, y) con un anillo de vecinos pasables (para que nadie quede pegado a nada). */
function celdaHolgada(z: Zona, x: number, y: number, ocupadas: Set<number>, radio = 6): [number, number] | null {
  let mejor: [number, number] | null = null, md = 1e9;
  for (let dy = -radio; dy <= radio; dy++) for (let dx = -radio; dx <= radio; dx++) {
    const X = Math.round(x) + dx, Y = Math.round(y) + dy;
    if (!libre(z, X, Y, ocupadas)) continue;
    let ok = true;
    for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1; b++) if (!pasable(z, X + a, Y + b)) { ok = false; break; }
    if (!ok) continue;
    const d = Math.hypot(dx, dy); if (d < md) { md = d; mejor = [X, Y]; }
  }
  return mejor;
}
const libre = (z: Zona, x: number, y: number, ocupadas: Set<number>) => pasable(z, x, y) && !ocupadas.has(y * z.W + x);

/** El taller de un oficio para un PNJ: el del pueblo más cercano (sin dueño) o uno nuevo a su lado. */
function tallerDe(z: Zona, n: Npc, t: Taller, usados: Set<ObjZ>, ocupadas: Set<number>): ObjZ | null {
  const def = TALLERES[t];
  // el que ya se le puso la otra vez que entró al pueblo (la zona queda viva)
  const suyo = z.objetos.find((o) => o.tag === 'taller' && o.dato?.npc === n.npc);
  if (suyo) return suyo;
  let mejor: ObjZ | null = null, md = LEJOS_TALLER;
  for (const o of z.objetos) if (def.es.test(o.id) && !usados.has(o) && !(o.tag && o.tag !== 'taller')) { const d = Math.hypot(o.cx - n.x, o.cy - n.y); if (d < md) { md = d; mejor = o; } }
  if (mejor) return mejor;
  // uno nuevo: a 2 celdas del PNJ, hacia la cámara (así queda delante de él), en piso con todo el anillo libre
  const [hw, hh] = def.hu;
  for (const [dx, dy] of [[1, 1], [2, 1], [1, 2], [2, 0], [0, 2], [2, 2], [-1, 2], [2, -1], [3, 1], [1, 3], [3, 2], [2, 3], [-2, 2], [2, -2], [3, 3], [-1, 3], [3, -1]]) {
    // (la pieza entera, con un anillo libre alrededor, a ese lado del PNJ: así queda delante de él)
    const X = Math.floor(n.x) + dx + (hw - 1) / 2 * Math.sign(dx || 1), Y = Math.floor(n.y) + dy + (hh - 1) / 2 * Math.sign(dy || 1);
    const cx = Math.round(X), cy = Math.round(Y), x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2);
    let ok = true;
    for (let b = y0 - 1; b <= y0 + hh && ok; b++) for (let a = x0 - 1; a <= x0 + hw; a++) if (!pasable(z, a, b) || ocupadas.has(b * z.W + a)) { ok = false; break; }
    if (!ok) continue;
    const o: ObjZ = { id: def.poner[0], v: def.poner[1], cx, cy, hw, hh, bloquea: true, tag: 'taller', dato: { npc: n.npc } };
    z.objetos.push(o);
    for (let b = y0; b < y0 + hh; b++) for (let a = x0; a < x0 + hw; a++) z.bloq[b * z.W + a] = 1;
    return o;
  }
  return null;
}

/** Al entrar al pueblo: a cada PNJ su oficio, su taller y su lugar, y a los que caminan su ruta. */
export function prepararPueblo(j: Juego) {
  if (puebloQuieto() || j.zona.tipo !== 'pueblo') return;
  const z = j.zona, usados = new Set<ObjZ>(), ocupadas = new Set<number>();
  const camina = new Set(CAMINANTES[z.acto] ?? []);
  /** ¿Hay otro PNJ a menos de 2,6 celdas de (x, y), o uno delante o detrás en la pantalla que lo tape? (se leen pegados y el
   *  de adelante se queda con el clic del de atrás) */
  const viejo = solapeViejo(), cajas = new Map(j.npcs.map((n) => [n, cajaPnj(n)] as [Npc, Caja])), fijos = viejo ? [] : fijosPueblo(z);
  /** ¿Se pisa en la pantalla con alguien (salvo los que caminan, que se ponen al final con su ruta) o con lo fijo? */
  const enPantalla = (x: number, y: number, yo: Npc, conCaminantes = false) => !viejo && (j.npcs.some((m) => m !== yo && (conCaminantes || !camina.has(m.npc)) && seTapan(cajas.get(yo)!, x, y, cajas.get(m)!, m.x, m.y)) || fijos.some((f) => seTapan(cajas.get(yo)!, x, y, f.c, f.x, f.y)));
  const gente = (x: number, y: number, yo: Npc, conCaminantes = false) => enPantalla(x, y, yo, conCaminantes) || j.npcs.some((m) => { if (m === yo || (!viejo && !conCaminantes && camina.has(m.npc))) return false; const dx = m.x - x, dy = m.y - y; return Math.hypot(dx, dy) < 2.6 || (Math.abs(dx - dy) < 1.7 && Math.abs(dx + dy) < 4.6); });
  // 1) nadie encima de otro ni detrás de algo: en los actos 6 y 7 hay más gente que lugares en el anillo y Hald quedaba
  //    parado sobre Lys, y Hollin quedaba detrás de un estandarte
  /** ¿Algo que bloquea justo delante, del lado de la cámara (un estandarte, una carpa)? Lo taparía. */
  const altos = z.objetos.filter((o) => !/decal|charco|planta|flores|sendero|escalon|alfombra|sangre|mancha|huella|charca|toldo/.test(o.id));
  const tapado = (x: number, y: number) => !pasable(z, Math.floor(x) + 1, Math.floor(y) + 1) || !pasable(z, Math.floor(x) + 1, Math.floor(y)) || !pasable(z, Math.floor(x), Math.floor(y) + 1) || !pasable(z, Math.floor(x) + 2, Math.floor(y) + 2)
    // (y lo alto que no bloquea pero se pinta delante: un estandarte, una barricada de tablas)
    || altos.some((o) => { const dp = o.cx + o.cy - x - y, dl = Math.abs(o.cx - o.cy - x + y); return dp > 0.3 && dp < 6 + (o.hw + o.hh) / 2 && dl < 1.1 + (o.hw + o.hh) / 2; });
  /** Lo corre a la celda más cercana donde no se pisa con nadie ni lo tapa nada (hasta `R` celdas). */
  const correr = (n: Npc, R: number, conCaminantes = false) => {
    let mejor: [number, number] | null = null, md = 1e9;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d = Math.hypot(dx, dy); if (d >= md) continue; const X = Math.floor(n.x) + dx, Y = Math.floor(n.y) + dy; if (!holgada(z, X, Y) || gente(X + 0.5, Y + 0.5, n, conCaminantes) || tapado(X + 0.5, Y + 0.5)) continue; md = d; mejor = [X, Y]; }
    if (mejor) { n.x = mejor[0] + 0.5; n.y = mejor[1] + 0.5; }
    return !!mejor;
  };
  for (const n of j.npcs) if (!(!viejo && camina.has(n.npc)) && (gente(n.x, n.y, n) || tapado(n.x, n.y))) correr(n, 7) || (!viejo && correr(n, 14));
  for (const n of j.npcs) ocupadas.add(Math.floor(n.y) * z.W + Math.floor(n.x));
  const vivos: [Npc, Vivo][] = j.npcs.map((n) => { const v: Vivo = { sprite: NPCS[n.npc]?.sprite ?? n.npc, tOficio: 0, accVis: 'quieto' }; (n as unknown as { vivo: Vivo }).vivo = v; return [n, v]; });
  // 2) los que trabajan: a su taller
  for (const [n, v] of vivos) {
    if (camina.has(n.npc)) continue;
    const of = OFICIO_PNJ[v.sprite]; if (!of) continue;
    v.acc = of.acc;
    if (of.taller) {
      const o = tallerDe(z, n, of.taller, usados, ocupadas);
      if (!o) { v.acc = undefined; continue; }
      usados.add(o);
      // se para detrás del taller (del lado contrario a la cámara) mirándolo en uno de los rumbos horneados
      const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), xm = x0 + Math.floor(o.hw / 2), ym = y0 + Math.floor(o.hh / 2);
      const opciones: [number, number, Dir][] = [[x0 - 1, y0 - 1, 's'], [xm, y0 - 1, 'so'], [x0 - 1, ym, 'se'], [xm - 1, y0 - 1, 's'], [x0 - 1, ym - 1, 's']];
      ocupadas.delete(Math.floor(n.y) * z.W + Math.floor(n.x));
      let puesto: [number, number, Dir] | null = null, md = 1e9;
      for (const q of opciones) { if (!libre(z, q[0], q[1], ocupadas) || gente(q[0] + 0.5, q[1] + 0.5, n)) continue; const d = Math.hypot(q[0] - n.x, q[1] - n.y); if (d < md) { md = d; puesto = q; } }
      if (!puesto) { v.acc = undefined; ocupadas.add(Math.floor(n.y) * z.W + Math.floor(n.x)); continue; }
      n.x = puesto[0] + 0.5; n.y = puesto[1] + 0.5; v.dirTrabajo = puesto[2]; v.taller = [o.cx + 0.5, o.cy + 0.5];
      ocupadas.add(puesto[1] * z.W + puesto[0]);
    } else v.dirTrabajo = (RUMBOS_OFICIO as readonly string[]).includes(n.dir) ? n.dir : 's';
    n.dir = v.dirTrabajo!; (n as unknown as { dir0: Dir }).dir0 = n.dir;
    v.accVis = v.acc!; v.tOficio = Math.random() * 3;
  }
  // 3) los que caminan, con todos los demás ya en su lugar (la ruta no pasa por encima de nadie)
  for (const [n, v] of vivos) if (camina.has(n.npc)) {
    armarRuta(z, n, v, ocupadas, j.npcs.filter((m) => m !== n).map((m) => [m.x, m.y] as [number, number]), viejo ? undefined : (x, y) => enPantalla(x, y, n, true));
    // (sin ruta se queda parado: también lejos de todos en la pantalla)
    if (!v.ruta && !viejo && (gente(n.x, n.y, n, true) || tapado(n.x, n.y))) correr(n, 7, true) || correr(n, 14, true);
  }
  prepararAldea(j); // (24 dic 2026: la gente sin nombre y los animales, juego/aldea.ts; `__aldeaVieja` los saca)
}

/** Los lugares a donde va el que camina: el fuego, el pozo, la fuente, una carpa, los puestos. */
const LUGAR = /fogata|brasero|pozo|fuente|aljibe|carpa|tienda|puesto|asador|carreta|casco_pueblo|estatua_rey|mesa_guerra/;
function armarRuta(z: Zona, n: Npc, v: Vivo, ocupadas: Set<number>, otros: [number, number][], estorba?: (x: number, y: number) => boolean) {
  // (dos vueltas: la segunda más floja, en los pueblos apretados, para que siempre haya alguien que camine)
  for (const flojo of [false, true]) { if (v.ruta) return; rutaEntre(z, n, v, ocupadas, otros, flojo, estorba); }
}
function rutaEntre(z: Zona, n: Npc, v: Vivo, ocupadas: Set<number>, otros: [number, number][], flojo: boolean, estorba?: (x: number, y: number) => boolean) {
  // dos lugares del pueblo a menos de 16 celdas de su sitio, separados entre sí 6 a 20, y un camino libre entre ellos: sale
  // de la orilla de uno (del lado del otro) y llega a la orilla del otro
  // (en el pueblo grande, pueblo_grande.ts, todo está FACTOR veces más lejos: las distancias de la ruta crecen igual)
  const K = z.objetos.some((o) => /_g$/.test(o.id)) ? FACTOR_PUEBLO : 1;
  const cand = z.objetos.filter((o) => LUGAR.test(o.id) && Math.hypot(o.cx - n.x, o.cy - n.y) < (flojo ? 26 : 20) * K);
  let mejor: [number, number][] | null = null, mlen = 0;
  const orilla = (A: ObjZ, B: ObjZ) => { const dx = B.cx - A.cx, dy = B.cy - A.cy, l = Math.hypot(dx, dy) || 1, r = Math.max(A.hw, A.hh) / 2 + 1.5; return celdaHolgada(z, A.cx + (dx / l) * r, A.cy + (dy / l) * r, ocupadas, flojo ? 5 : 3); };
  // (en las puntas se queda parado 3 a 7 s: ni cerca de otro ni delante o detrás de él en la pantalla, que se roba el clic)
  const tapa = (q: [number, number]) => otros.some(([a, b]) => { const dx = a - q[0] - 0.5, dy = b - q[1] - 0.5; return Math.hypot(dx, dy) < (flojo ? 2 : 2.6) || (!flojo && Math.abs(dx - dy) < 1.7 && Math.abs(dx + dy) < 4.6); });
  for (let a = 0; a < cand.length; a++) for (let b = a + 1; b < cand.length; b++) {
    const A = cand[a], B = cand[b], d = Math.hypot(A.cx - B.cx, A.cy - B.cy);
    if (d < 6 * K || d > (flojo ? 24 : 20) * K) continue;
    const pa = orilla(A, B), pb = orilla(B, A);
    if (!pa || !pb || Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) < 4 || tapa(pa) || tapa(pb) || estorba?.(pa[0] + 0.5, pa[1] + 0.5) || estorba?.(pb[0] + 0.5, pb[1] + 0.5)) continue;
    const c = buscarCamino(z, pa[0] + 0.5, pa[1] + 0.5, pb[0] + 0.5, pb[1] + 0.5, 3000);
    if (!c || (c as { parcial?: boolean }).parcial) continue;
    // (el camino viene en tramos rectos: se mide y se revisa a media celda)
    const pts: [number, number][] = [[pa[0] + 0.5, pa[1] + 0.5], ...c.map(([x, y]) => [x, y] as [number, number])];
    let L = 0, holg = true;
    for (let k = 1; k < pts.length && holg; k++) {
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], l = Math.hypot(x1 - x0, y1 - y0); L += l;
      // que no pase rozando las cosas: cada celda con 6 de sus 8 vecinas libres
      for (let q = 0; q <= Math.ceil(l * 2); q++) { const t = q / Math.max(1, Math.ceil(l * 2)), X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t; if (!holgada(z, Math.floor(X), Math.floor(Y), flojo ? 3 : 2) || otros.some(([a, b]) => Math.hypot(a - X, b - Y) < (flojo ? 1.8 : 2.4)) || estorba?.(X, Y)) { holg = false; break; } }
    }
    if (!holg || L < 4 * K || L > (flojo ? 28 : 22) * K) continue;
    const len = L + Math.hypot(pa[0] - n.x, pa[1] - n.y) * 0.5;
    if (!mejor || Math.abs(len - 11 * K) < Math.abs(mlen - 11 * K)) { mejor = pts; mlen = len; }
  }
  if (!mejor) return;
  // (sin el punto repetido del final del camino)
  mejor = mejor.filter((q, k) => !k || q[0] !== mejor![k - 1][0] || q[1] !== mejor![k - 1][1]);
  v.ruta = mejor; v.i = 0; v.sentido = 1; v.pausa = 1 + Math.random() * 3;
  ocupadas.delete(Math.floor(n.y) * z.W + Math.floor(n.x));
  n.x = mejor[0][0]; n.y = mejor[0][1];
  v.mira = [mejor[1][0], mejor[1][1]];
}
/** Anda de a pasos enteros (juego/pasos.ts). */
const conPasos = (n: Npc) => { const v = vivo(n); return !!v && !pasoViejo() && !!cuerpoDePies(v.sprite); };
/** Se queda en reposo (si está a mitad de un paso, lo termina él). */
const reposa = (n: Npc, v: Vivo) => { if (enPaso(n as unknown as Andante) && !pasoViejo()) return; if (v.accVis !== 'quieto') { v.accVis = 'quieto'; v.tOficio = 0; } else v.tOficio += 0; };
/** Se da vuelta hacia (dx, dy): marcando el paso, o como antes. true si ya mira para ahí. */
function mirarA(n: Npc, dx: number, dy: number, dt: number, antes: number, paso?: number): boolean {
  if (!dx && !dy) return true; if (!conPasos(n)) { girarHacia(n, dx, dy, dt * antes, paso); return true; }
  // (no se da vuelta por un pelo: a menos de 34° de lo que mira ya está mirando)
  const [ux, uy] = DIR_VEC[n.dir], l = Math.hypot(dx, dy) || 1; if (!enPaso(n as unknown as Andante) && (ux * dx + uy * dy) / l > 0.83) return true; return encararA(n as unknown as Andante, enPaso(n as unknown as Andante) ? n.dir : dirDe(dx, dy), dt);
}
const holgada = (z: Zona, x: number, y: number, tope = 2) => { if (!pasable(z, x, y)) return false; let k = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && !pasable(z, x + a, y + b)) k++; return k <= tope; };

/** Cada cuadro: trabajar, caminar o mirar al héroe. Devuelve false si el pueblo vivo está apagado (va lo de antes). */
export function actualizarPueblo(j: Juego, dt: number): boolean {
  if (puebloQuieto()) return false;
  const t0 = performance.now();
  pasoPueblo(j, dt);
  // (para las pruebas: lo que cuesta el paso, `__puebloMs`)
  const m = (globalThis as { __puebloMs?: { s: number; n: number; max: number } }).__puebloMs; if (m) { const d = performance.now() - t0; m.s += d; m.n++; m.max = Math.max(m.max, d); }
  return true;
}
function pasoPueblo(j: Juego, dt: number) {
  const h = j.heroe, viva = !!aldeaDe(j);
  for (const n of j.npcs) {
    n.t += dt;
    const v = vivo(n);
    if (!v) { quietoMirando(j, n, dt); continue; }
    const d = Math.hypot(n.x - h.x, n.y - h.y);
    const llama = h.hablar === n || n.hablando;
    if ((v as any).charla && !llama) { v.conHeroe = false; continue; } // (conversa con otro: lo mueve aldea.ts)
    if (d > SUELTA + 1.5) dejaDeAtender(v);
    if (llama || (d < CERCA && atiende(j, n, v, d))) { v.conHeroe = true; v.tLejos = j.t; }
    else if (v.conHeroe && (d > SUELTA || j.t - (v.tLejos ?? 0) > (viva ? 0.3 : 2.5)) && j.t - (v.tLejos ?? 0) > (viva ? 0.25 : 1.2)) v.conHeroe = false;
    if (v.conHeroe) {
      // termina el golpe que estaba dando (el oficio sigue hasta volver al reposo) y se da vuelta hacia el héroe
      if (v.acc && v.accVis === v.acc) { const N = CUADROS_OFICIO[v.acc as keyof typeof CUADROS_OFICIO] ?? 12, k = Math.floor(v.tOficio * (FPS_OFICIO[v.acc] ?? 7)) % N; if (k !== 0 && !llama && (N - k) / (FPS_OFICIO[v.acc] ?? 7) < 0.9) { avanzarOficio(j, n, v, dt); continue; } }
      if (conPasos(n)) { v.tOficio += dt; if (!mirarA(n, h.x - n.x, h.y - n.y, dt, 0.6)) continue; }
      const manos = !llama && llamando(j, n, v); if (!manos) { if (conPasos(n)) reposa(n, v); else v.accVis = 'quieto'; } else { if (v.accVis !== 'of_charla') { v.accVis = 'of_charla'; v.tOficio = 0; } v.tOficio += dt; }
      if (!conPasos(n)) girarHacia(n, h.x - n.x, h.y - n.y, dt * 0.6);
      continue;
    }
    if (rutinaPnj(j, n, v, dt)) continue; // (se estira, va al fuego a calentarse las manos y vuelve: juego/aldea.ts)
    if (v.ruta) { caminar(j, n, v, dt); continue; }
    if (v.acc && v.dirTrabajo) {
      if (conPasos(n) && (enPaso(n as unknown as Andante) || n.dir !== v.dirTrabajo)) { v.tOficio += dt; if (encararA(n as unknown as Andante, v.dirTrabajo, dt)) { reposa(n, v); v.tOficio = 0; } else reposa(n, v); continue; }
      if (n.dir !== v.dirTrabajo) { v.accVis = 'quieto'; const [vx, vy] = DIR_VEC[v.dirTrabajo]; girarHacia(n, vx, vy, dt * 0.45); if (n.dir === v.dirTrabajo) v.tOficio = 0; continue; }
      if (v.accVis !== v.acc) { v.accVis = v.acc; v.tOficio = 0; v.golpeVisto = -1; }
      avanzarOficio(j, n, v, dt);
    } else quietoMirando(j, n, dt);
  }
  pasoAldea(j, dt);
}

function avanzarOficio(j: Juego, n: Npc, v: Vivo, dt: number) {
  v.tOficio += dt;
  if (v.acc !== 'of_forjar' || !v.taller) return;
  // el martillo en el yunque: chispas que saltan del golpe y el sonido del metal (más bajo de lejos)
  const N = CUADROS_OFICIO.of_forjar, k = Math.floor(v.tOficio * FPS_OFICIO.of_forjar);
  if (k % N === GOLPE_FORJA && v.golpeVisto !== k) {
    v.golpeVisto = k;
    const [tx, ty] = v.taller, sx = (n.x + tx) / 2 + (tx - n.x) * 0.25, sy = (n.y + ty) / 2 + (ty - n.y) * 0.25;
    if (Math.hypot(sx - j.heroe.x, sy - j.heroe.y) < 22) {
      sonarEn(j, 'golpe_metal', sx, sy, 0.32, 1.15 + Math.random() * 0.15);
      for (let i = 0; i < 9 && j.particulas.length < 900; i++) {
        const a = Math.random() * Math.PI * 2, vel = 1.2 + Math.random() * 2.6;
        j.particulas.push({ x: sx, y: sy, z: 14 + Math.random() * 3, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, vz: 50 + Math.random() * 90, t: 0, dur: 0.25 + Math.random() * 0.35, color: Math.random() < 0.4 ? '#fff0b0' : '#ffa030', tam: 1 + Math.random(), grav: 260, tipo: 'chispa' });
      }
    }
  }
}

/** El que pasea entre dos lugares, de a pasos enteros. */
function pasear(j: Juego, n: Npc, v: Vivo, dt: number) {
  const r = v.ruta!, e = n as unknown as Andante; v.tOficio += dt; v.sentido ??= 1;
  if ((n as unknown as { encima?: boolean }).encima) { para(e, dt); return; }
  if ((v.pausa ?? 0) > 0) { v.pausa! -= dt; if (v.mira) mirarA(n, v.mira[0] - n.x, v.mira[1] - n.y, dt, 0.4); else para(e, dt); reposa(n, v); return; }
  const k = v.sentido > 0 ? r.length - 1 : 0, [x, y] = r[k], q = andarA(j.zona, e, x, y, { cerca: 0.35 }, dt); if (q === 0) return; reposa(n, v);
  // llegó (o hay alguien ahí): se queda un rato mirando lo que vino a ver
  const antes = r[Math.max(0, Math.min(r.length - 1, k - v.sentido))]; v.i = k; v.sentido = -v.sentido as 1 | -1; v.pausa = q < 0 ? 1.5 + Math.random() * 2 : 3 + Math.random() * 4; v.mira = [x + (x - antes[0]) * 2, y + (y - antes[1]) * 2];
}
function caminar(j: Juego, n: Npc, v: Vivo, dt: number) {
  if (conPasos(n)) { pasear(j, n, v, dt); return; }
  const r = v.ruta!;
  // con el puntero encima se queda donde está (y te mira de reojo si estás cerca)
  if ((n as unknown as { encima?: boolean }).encima) { v.accVis = 'quieto'; return; }
  if ((v.pausa ?? 0) > 0) {
    v.pausa! -= dt; v.accVis = 'quieto';
    // en la parada mira hacia lo que vino a ver (el fuego, el pozo) y respira
    if (v.mira) girarHacia(n, v.mira[0] - n.x, v.mira[1] - n.y, dt * 0.4);
    return;
  }
  const sig = (v.i ?? 0) + (v.sentido ?? 1);
  if (sig < 0 || sig >= r.length) {
    // llegó a una punta: se da vuelta y para de 3 a 7 s
    v.sentido = (v.sentido === 1 ? -1 : 1); v.pausa = 3 + Math.random() * 4;
    const fin = r[v.i!], antes = r[Math.max(0, Math.min(r.length - 1, v.i! - (v.sentido ?? 1) * -1))];
    v.mira = [fin[0] + (fin[0] - antes[0]) * 2, fin[1] + (fin[1] - antes[1]) * 2];
    return;
  }
  const [tx, ty] = r[sig], dx = tx - n.x, dy = ty - n.y, l = Math.hypot(dx, dy);
  const paso = Math.min(l, PASO * dt);
  // (24 dic 2026: con las aldeas vivas ya no se queda mirando al héroe mientras no se vaya: sigue su camino y le da la vuelta a quien se le cruce)
  if (aldeaDe(j) && l > 1e-4) {
    const [ux, uy] = desvia(j, n, dx / l, dy / l), x = n.x + ux * paso, y = n.y + uy * paso, m = Math.hypot(ux, uy) * paso; if (pasable(j.zona, x, y)) { n.x = x; n.y = y; n.recorrido = (n.recorrido ?? 0) + m; if (m > 1e-5) (n as unknown as { rumbo: number }).rumbo = Math.atan2(uy, ux); }
    if (l > 0.05 && m > paso * 0.2) { const quiere = dirDe(ux, uy); if (quiere !== n.dir) girarHacia(n, ux, uy, dt, 0.09); } v.accVis = m > paso * 0.25 ? 'caminar' : 'quieto'; if (Math.hypot(tx - n.x, ty - n.y) < 0.03 || (l < 1 && ocupadoAhi(n, tx, ty))) v.i = sig; return;
  }
  if (l > 1e-4) { n.x += (dx / l) * paso; n.y += (dy / l) * paso; n.recorrido = (n.recorrido ?? 0) + paso; (n as unknown as { rumbo: number }).rumbo = Math.atan2(dy, dx); }
  // gira de a un sector, como todos (sin saltar de rumbo en cada celda)
  if (l > 0.05) { const quiere = dirDe(dx, dy); if (quiere !== n.dir) girarHacia(n, dx, dy, dt, 0.09); }
  v.accVis = 'caminar';
  if (l - paso < 0.02) v.i = sig;
}

/** Lo de antes (y lo de los que no tienen oficio): te siguen con la mirada cuando te acercas y vuelven a su rumbo. */
export function quietoMirando(j: Juego, n: Npc, dt: number) {
  const h = j.heroe, o = n as unknown as { dir0?: Dir; tCerca?: number; miraA?: [number, number] };
  // (los de la última fogata miran el fuego, y a ti solo si te les acercas a hablar: juego/piedra_final.ts)
  if (o.miraA) { const ati = n.hablando || h.hablar === n || Math.hypot(n.x - h.x, n.y - h.y) < 1.7; girarHacia(n, (ati ? h.x : o.miraA[0]) - n.x, (ati ? h.y : o.miraA[1]) - n.y, dt * 0.45); return; }
  o.dir0 ??= n.dir;
  if (Math.hypot(n.x - h.x, n.y - h.y) < 5) { o.tCerca = j.t; mirarA(n, h.x - n.x, h.y - n.y, dt, 0.45); }
  else if (j.t - (o.tCerca ?? -9) > 2.5 && (n.dir !== o.dir0 || enPaso(n as unknown as Andante))) { const [vx, vy] = DIR_VEC[o.dir0] ?? [0, 1]; if (conPasos(n)) encararA(n as unknown as Andante, o.dir0, dt); else girarHacia(n, vx, vy, dt * 0.3); }
  else if (enPaso(n as unknown as Andante) && conPasos(n)) para(n as unknown as Andante, dt);
}

/** Lo que dibuja escena.ts: la acción visible del PNJ y su cuadro (o null: el reposo de siempre). */
export function vistaPnj(n: Npc): { sprite: string; acc: string; t: number; k?: number; ox?: number; oy?: number } | null {
  const v = vivo(n); if (!v) return null; if (!pasoViejo()) { const q = vistaPaso(n as unknown as Andante); if (q) return q; }
  // (el reposo de la gente respira despacio, y el de los que tienen nombre tiene los pies como los deja el paso)
  if (v.accVis === 'quieto') { const C = pasoViejo() || (n as any).a?.bicho ? null : cuerpoDePies(v.sprite); if (!C) return null; const p = cuadrosMonstruo(C.sp, 'p_quieto', n.dir).length ? 'p_quieto' : 'quieto'; return { sprite: C.sp, acc: p, t: n.t + (n.id % 7) * 0.31 }; }
  // (los animales de las aldeas: su paso medido en el horneado, `zb`; la gente lleva la tabla de sus pies y la usa escena.ts)
  if ((n as any).vecino && (v.accVis === 'caminar' || v.accVis === 'correr')) { const m = manifiesto() as any, zb = m.pies?.[v.sprite] ? 0 : m.zb?.[v.sprite]?.[v.accVis]; if (zb) { const ciclos = ((n.recorrido ?? 0) * 16) / zb; return { sprite: v.sprite, acc: v.accVis, t: v.accVis === 'caminar' ? ciclos * ZANCADA.caminar : (ciclos * 8) / FPS_OFICIO.correr }; } }
  return { sprite: v.sprite, acc: v.accVis, t: v.accVis === 'caminar' ? n.recorrido ?? 0 : v.tOficio };
}
/** Para las pruebas: el estado de cada PNJ. */
export function estadoPueblo(j: Juego) {
  return j.npcs.map((n) => { const v = vivo(n); return { id: n.npc, x: n.x, y: n.y, dir: n.dir, acc: v?.accVis ?? 'quieto', oficio: v?.acc ?? null, dirTrabajo: v?.dirTrabajo ?? null, taller: v?.taller ?? null, ruta: v?.ruta ? [v.ruta[0], v.ruta[v.ruta.length - 1], v.ruta.length] : null, conHeroe: !!v?.conHeroe, rutina: (v as any)?.rut?.q ?? ((v as any)?.charla ? 'charla' : null) }; });
}
