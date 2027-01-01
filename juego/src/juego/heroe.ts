// El héroe que se guarda: clase, atributos, habilidades, equipo, bolsa y progreso. Y el cálculo de sus números.
import { equipoDeInventario, type Puesto } from '../../../src/engine/gotico/apariencia';
import { formaCasco } from '../../../src/engine/gotico/iconos3d';
import { tinte, metalTraje } from '../../../src/engine/gotico/tintes';
import { afinidadDe, BONO_AFINIDAD } from '../datos/arsenal';
import { aLoot, arma3dDe } from '../ui/loot';
import { HEROES } from '../../../src/engine/gotico/catalogo/personajes';
import type { Equipo } from '../../../src/engine/gotico/cuerpo';
import { CLASES, HABILIDADES, habilidad, type Habilidad } from '../datos/clases';
import { BASES, CONJUNTOS } from '../datos/objetos_datos';
import type { Clase, Elemento } from './tipos_objetos';
import { crearBase, crearPocion, crearPergamino, baseDe, nuevoUid, type Objeto } from './objetos';
import { efectivo } from './identificar';
import { cuerpoConAspecto, claveAspecto } from './aspecto';
import { notarHallazgo } from './hoja';

export type Casilla = 'cabeza' | 'torso' | 'arma' | 'izq' | 'manos' | 'cinturon' | 'pies' | 'amuleto' | 'anillo1' | 'anillo2' | 'talisman';
export const CASILLAS: Casilla[] = ['cabeza', 'torso', 'arma', 'izq', 'manos', 'cinturon', 'pies', 'amuleto', 'anillo1', 'anillo2', 'talisman'];
export interface EnBolsa { o: Objeto; x: number; y: number; /** bolsa 0, 1 o 2 */ b?: number }
export interface DatosHeroe {
  v: 1;
  id: string;
  nombre: string;
  clase: Clase;
  nivel: number; xp: number;
  fue: number; des: number; vit: number; ene: number;
  puntosAtrib: number; puntosHab: number;
  habs: Record<string, number>;
  izq: string; der: string;
  atajos: (string | null)[];
  equipo: Partial<Record<Casilla, Objeto>>;
  bolsa: EnBolsa[];
  cinturon: (Objeto | null)[];
  oro: number;
  acto: number;
  zona: string;
  viajes: string[];
  misiones: Record<string, number>;
  /** Thor, el perro de la familia: segundos que le faltan para volver si cayó, y su barda propia (tramo 0 a 5) si tiene. */
  thor?: { /** cuántos tesoros ha desenterrado (3D) */ tesoros?: number; descanso?: number; barda?: number; collar?: Objeto; bardaObj?: Objeto };
  muertes: number;
  creado: number;
  jugado: number;
  /** Actos derrotados (jefe de acto muerto). */
  actosHechos: number[];
  vidaActual?: number; manaActual?: number;
  dificultad: number;
  /** Veces que volvió a empezar la historia con todo lo suyo (Nueva Partida+). */
  ciclo?: number;
  /** Aura activa (solo una a la vez). Opcional: las partidas viejas no la tienen. */
  aura?: string;
  /** Tipo de poción de cada columna del cinturón (con eso se rellena). Opcional: las partidas viejas no lo tienen. */
  tiposCinturon?: TipoPocion[];
  // ---- reglas de Diablo 2 (29 nov 2026), todo opcional: las partidas viejas no lo tienen (ver juego/armas2.ts, cadaveres.ts, merc.ts)
  /** El otro juego de armas (W cambia): lo que no está en la mano. El activo es siempre `equipo.arma` y `equipo.izq`. */
  armas2?: { arma?: Objeto; izq?: Objeto };
  /** Cuál de los dos juegos está en la mano: 0 el I, 1 el II. */
  juegoArmas?: 0 | 1;
  /** Los cuerpos que dejó al morir en Pesadilla o Infierno, con el equipo puesto. */
  cadaveres?: CadaverGuardado[];
  /** Una sola vida: la Marca se apaga al morir. */
  extremo?: boolean;
  /** Héroe de una sola vida que murió: no se juega más, se ve en la vigilia. */
  apagado?: { t: number; zona: string; nivel: number };
  /** El Ceniciento contratado. */
  merc?: MercGuardado;
  // ---- héroe propio (30 nov 2026), todo opcional (ver juego/aspecto.ts, reinicio.ts, titulos.ts y hoja.ts)
  /** Lo que eligió al crearlo y difiere de su clase (piel, pelo, peinado, barba, cuerpo). Sin esto, el de la clase. */
  aspecto?: import('./aspecto').Aspecto;
  /** Las dificultades (0, 1, 2) en que ya gastó el reinicio gratis de la curandera. */
  reinicios?: number[];
  /** La vitalidad que le dieron las misiones (no se devuelve al reiniciar los puntos). */
  vitDon?: number;
  /** La hoja de vida: lo que no sale del guardado, contado desde que existe (juego/hoja.ts, todo acotado). */
  /** (3D) las vistas que ya se le mostraron una vez, para no repetirlas */
  visto3d?: string[];
  /** (3D) la gente de Oyá que se sacó viva del Nido de la Araña, y los que no (mundo3d/nido_gente.ts) */
  nido3d?: { vivos: string[]; perdidos: string[]; dicho?: Record<string, string> };
  hoja?: import('./hoja').HojaVida;
}
export interface CadaverGuardado { zona: string; x: number; y: number; t: number; equipo: Partial<Record<Casilla, Objeto>>; armas2?: { arma?: Objeto; izq?: Objeto } }
export interface MercGuardado { tipo: 'tirador' | 'lancero' | 'vela'; nombre: [string, string]; equipo: { arma?: Objeto; cabeza?: Objeto; torso?: Objeto }; muerto?: boolean; vida?: number }
export type TipoPocion = NonNullable<Objeto['pocion']>;
/** Columnas del cinturón por defecto: dos de vida, una de maná y una de rejuvenecer. */
export const CINTURON_DEF: TipoPocion[] = ['vida', 'vida', 'mana', 'rejuv'];
/** Cuántas pociones caben apiladas en una casilla de la bolsa y en una del cinturón. */
export const PILA_BOLSA = 20, PILA_CINTURON = 4;
/**
 * (sexta pasada) Filas del cinturón según el cinto puesto, como en Diablo 2: cuántas pociones apila cada columna. No hay
 * dato propio en los cintos, así que va por la base: la faja de tela 2, el cinturón de cuero y el tahalí 3, el de malla,
 * el cinto del verdugo y el ceñidor de placas 4 (PILA_CINTURON, el tope de siempre). Sin cinto 2 (en Diablo 2 es 1: acá
 * el héroe de salida no lleva cinto y sería castigo). Una base sin fila (una reliquia nueva sobre otra base) va con 3.
 * Lo que ya está en el cinturón no se toca nunca: si hay más que las filas, se queda; solo no entra más.
 */
export const FILAS_CINTO: Record<string, number> = { faja_tela: 2, cinturon_cuero: 3, tahali_cazador: 3, cinturon_malla: 4, cinto_verdugo: 4, cenidor_placas: 4 };
/** Rick (21 nov 2026): "es Diablo 2 amigo, 4 pociones": toda columna del cinturón apila 4, lleve o no cinto. La regla por cinto
 * (`FILAS_CINTO`) queda solo para comparar con `__cinturonPorCinto`. */
export function pilaCinturon(h: DatosHeroe): number { if (!(globalThis as any).__cinturonPorCinto) return PILA_CINTURON; const o = (h.equipo as any)?.cinturon as Objeto | undefined; return o ? Math.min(PILA_CINTURON, FILAS_CINTO[o.base] ?? 3) : 2; }
export const BOLSA_W = 10, BOLSA_H = 5, BOLSAS = 3;

export function nuevoHeroe(clase: Clase, nombre: string): DatosHeroe {
  const c = CLASES.find((x) => x.id === clase)!;
  const h: DatosHeroe = {
    v: 1, id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`, nombre, clase, nivel: 1, xp: 0,
    fue: c.base.fue, des: c.base.des, vit: c.base.vit, ene: c.base.ene, puntosAtrib: 0, puntosHab: 1, habs: {},
    izq: 'ataque', der: 'ataque', atajos: Array(10).fill(null), equipo: {}, bolsa: [], cinturon: [null, null, null, null], oro: 80, acto: 1, zona: 'a1_refugio',
    viajes: ['a1_refugio'], misiones: {}, muertes: 0, creado: Date.now(), jugado: 0, actosHechos: [], dificultad: 0,
  };
  // arma inicial con el aspecto del novato
  const nov = HEROES.find((x) => x.id === clase)!.niveles[0];
  const tipo = nov.arma?.tipo;
  const b = BASES.filter((x) => x.arma === tipo && x.escalon === 0 && (!x.clase || x.clase === clase)).sort((a, b) => a.nivel - b.nivel)[0];
  if (b) { const o = crearBase(b, 1); o.vis = nov.arma; o.durab = o.durabMax; h.equipo.arma = o; }
  // la habilidad de clase con que arranca (como un don): la primera de la primera rama
  const primera = HABILIDADES.find((x) => x.clase === clase && x.nivelReq === 1 && x.tipo !== 'pasiva' && x.tipo !== 'aura' && x.tipo !== 'buff');
  if (primera) { h.habs[primera.id] = 1; h.der = primera.id; h.atajos[0] = primera.id; }
  // para empezar: tres de vida y una de maná en el cinturón, y otras cuatro de vida en la bolsa
  h.tiposCinturon = [...CINTURON_DEF];
  h.cinturon = [pila(crearPocion('vida', 0), 2), pila(crearPocion('vida', 0), 2), pila(crearPocion('mana', 0), 1), null];
  meterEnBolsa(h, pila(crearPocion('vida', 0), 3));
  meterEnBolsa(h, crearPergamino('portal'));
  meterEnBolsa(h, crearPergamino('portal'));
  return h;
}

// ------------------------------------------------------------------ bolsa
export function lugarLibre(h: DatosHeroe, w: number, hh: number, bolsa = h.bolsa, BW = BOLSA_W, BH = BOLSA_H, bolsas = BOLSAS): [number, number, number] | null {
  for (let b = 0; b < bolsas; b++) for (let x = 0; x <= BW - w; x++) for (let y = 0; y <= BH - hh; y++) if (libre(bolsa, x, y, w, hh, undefined, b)) return [x, y, b];
  return null;
}
export function libre(bolsa: EnBolsa[], x: number, y: number, w: number, h: number, salvo?: Objeto, bb = 0): boolean {
  return !bolsa.some((b) => (b.b ?? 0) === bb && b.o !== salvo && x < b.x + b.o.w && x + w > b.x && y < b.y + b.o.h && y + h > b.y);
}
export function meterEnBolsa(h: DatosHeroe, o: Objeto): boolean {
  // las pociones primero se apilan con las iguales que ya hay
  if (apilar(h.bolsa.map((e) => e.o), o, PILA_BOLSA)) return true;
  const p = lugarLibre(h, o.w, o.h);
  if (!p) return false;
  h.bolsa.push({ o, x: p[0], y: p[1], b: p[2] });
  return true;
}

// ------------------------------------------------------------------ pilas de pociones y cinturón
/** Cuántas hay en la pila (las partidas viejas no tienen cantidad: es una). */
export const cant = (o: Objeto) => Math.max(1, o.cantidad ?? 1);
export function pila(o: Objeto, n: number): Objeto { o.cantidad = n; return o; }
/** Dos pociones se apilan si son la misma (tipo y tamaño). Las llaves y los trofeos también (objetos de Diablo 2). */
const APILA = new Set(['pocion', 'llave']);
export const apilable = (a: Objeto, b: Objeto) => APILA.has(a.tipo) && a.tipo === b.tipo && a.base === b.base;
/** Pasa todo lo que quepa de o a las pilas iguales de la lista. Devuelve true si o quedó vacía. */
export function apilar(lista: Objeto[], o: Objeto, max: number): boolean {
  if (!APILA.has(o.tipo)) return false;
  for (const x of lista) {
    if (x === o || !apilable(x, o) || cant(x) >= max) continue;
    const n = Math.min(max - cant(x), cant(o));
    x.cantidad = cant(x) + n; o.cantidad = cant(o) - n;
    if (o.cantidad <= 0) return true;
  }
  return false;
}
/** Separa n de la pila: devuelve un objeto nuevo con esas n (o el mismo si se lleva todo). */
export function partir(o: Objeto, n: number): Objeto {
  if (n >= cant(o)) return o;
  o.cantidad = cant(o) - n;
  return { ...o, uid: nuevoUid(), cantidad: n, stats: [], engarces: [] };
}
export function tiposCinturon(h: DatosHeroe): TipoPocion[] {
  if (!h.tiposCinturon || h.tiposCinturon.length !== h.cinturon.length) h.tiposCinturon = h.cinturon.map((_, i) => CINTURON_DEF[i] ?? 'vida');
  return h.tiposCinturon;
}
/**
 * Mete la poción en el cinturón: primero en pilas iguales, después en columnas vacías de su tipo.
 * Devuelve true si entró entera (si entró una parte, o queda con lo que sobró).
 */
export function alCinturon(h: DatosHeroe, o: Objeto): boolean {
  if (o.tipo !== 'pocion') return false;
  if (apilar(h.cinturon.filter((x): x is Objeto => !!x), o, pilaCinturon(h))) return true;
  const tipos = tiposCinturon(h);
  for (let i = 0; i < h.cinturon.length; i++) if (!h.cinturon[i] && tipos[i] === o.pocion) {
    const n = Math.min(pilaCinturon(h), cant(o));
    if (n >= cant(o)) { h.cinturon[i] = o; return true; }
    h.cinturon[i] = { ...o, uid: nuevoUid(), cantidad: n }; o.cantidad = cant(o) - n;
  }
  return false;
}
/**
 * Rellena la columna i desde la bolsa con pociones de su tipo (la misma poción si ya hay una, si no la más grande).
 * Devuelve true si movió algo.
 */
export function rellenarColumna(h: DatosHeroe, i: number): boolean {
  const tipo = tiposCinturon(h)[i];
  let actual = h.cinturon[i];
  if (actual && (actual.pocion !== tipo || cant(actual) >= pilaCinturon(h))) return false;
  let movio = false;
  while (!actual || cant(actual) < pilaCinturon(h)) {
    const cands = h.bolsa.filter((e) => e.o.tipo === 'pocion' && (actual ? apilable(e.o, actual) : e.o.pocion === tipo));
    if (!cands.length) break;
    // si la columna está vacía, la poción más fuerte. Entre iguales, la pila más chica primero (así se liberan casillas)
    cands.sort((a, b) => (b.o.tam ?? 0) - (a.o.tam ?? 0) || cant(a.o) - cant(b.o));
    const e = cands[0];
    const falta = actual ? pilaCinturon(h) - cant(actual) : pilaCinturon(h);
    const n = Math.min(falta, cant(e.o));
    if (!actual) {
      if (n >= cant(e.o)) { h.bolsa.splice(h.bolsa.indexOf(e), 1); actual = e.o; }
      else { actual = { ...e.o, uid: nuevoUid(), cantidad: n }; e.o.cantidad = cant(e.o) - n; }
      h.cinturon[i] = actual;
    } else {
      actual.cantidad = cant(actual) + n; e.o.cantidad = cant(e.o) - n;
      if ((e.o.cantidad ?? 1) <= 0) h.bolsa.splice(h.bolsa.indexOf(e), 1);
    }
    movio = true;
  }
  return movio;
}
/** Las pociones van primero al cinturón (a su columna), y lo que sobre a la bolsa. */
export function recoger(h: DatosHeroe, o: Objeto): boolean {
  notarHallazgo(h, o);
  if (o.tipo === 'pocion' && alCinturon(h, o)) return true;
  return meterEnBolsa(h, o);
}

// ------------------------------------------------------------------ números
export interface Calc {
  vidaMax: number; manaMax: number;
  fue: number; des: number; vit: number; ene: number;
  dano: [number, number]; elem: Partial<Record<Elemento, number>>;
  precision: number; def: number; bloqueo: number; critico: number; esquiva: number;
  res: Record<Elemento, number>;
  robo_vida: number; robo_mana: number;
  vel_ataque: number; vel_lanzar: number; vel_mover: number; vel_recuperar: number;
  regen_vida: number; regen_mana: number;
  hallazgo: number; oro_extra: number; radio_luz: number; espinas: number; reduc_dano: number;
  mas_habilidades: number;
  golpe_aplastante: number; herida_abierta: number; ralentizar: number; aturdir: number; perforar: number;
  vida_por_muerte: number; mana_por_muerte: number;
  distancia: boolean; dosManos: boolean; tipoArma: string;
  fuego_pct: number; invocados_pct: number;
  vivo?: Elemento;
  valor: number;
  conjuntos: Record<string, number>;
  /** Todos los bonos sumados (objetos, buffs y pasivas): para las mecánicas de clase que leen claves propias. */
  st: Record<string, number>;
}

/** Nivel máximo del héroe. */
export const NIVEL_MAX = 100;
/**
 * Experiencia para llegar al nivel n: rápida hasta 30, media hasta 70 y larga hasta 100. La base es la curva de
 * siempre; después de 30 y después de 70 se le suman tramos que crecen de a poco.
 */
export const xpPara = (n: number) => {
  if (n <= 1) return 0;
  const base = 220 * Math.pow(n - 1, 2.5);
  const medio = n > 30 ? 1 + Math.pow((n - 30) / 40, 2) * 1.6 : 1;
  const largo = n > 70 ? 1 + Math.pow((n - 70) / 30, 2) * 1.4 : 1;
  return Math.round(base * medio * largo);
};
/**
 * Nivel de los monstruos de una zona según la dificultad: Normal como está (2 a 62), Pesadilla arranca donde termina Normal
 * (59 a 86) e Infierno donde termina Pesadilla (81 a 100). Así el que viene de cerrar Normal no cae en zonas 30 niveles más bajas.
 */
export const nivelEnDificultad = (nivel: number, dif: number) => (dif >= 2 ? Math.min(100, Math.round(80 + nivel * 0.33)) : dif === 1 ? Math.round(58 + nivel * 0.45) : nivel);
export const nivelHab = (h: DatosHeroe, id: string, c?: Calc) => (h.habs[id] ? h.habs[id] + (c?.mas_habilidades ?? 0) : 0);
const v2 = (b: [number, number] | undefined, n: number) => (b ? b[0] + b[1] * (n - 1) : 0);

/**
 * El elemento que se ve vivo en un arma única, legendaria o de conjunto que no lo trae escrito: el del daño elemental
 * más alto que da. Es solo lo que se ve (la llama, el derrame): no cambia ningún número ni toca lo guardado.
 */
const ELEM_STAT: [string, Elemento][] = [['dano_fuego', 'fuego'], ['dano_frio', 'frio'], ['dano_rayo', 'rayo'], ['dano_veneno', 'veneno'], ['dano_sombra', 'sombra'], ['dano_luz', 'luz'], ['dano_sangre', 'sangre']];
function vivoPorStats(arma: Objeto | null | undefined): Elemento | undefined {
  if (!arma || !(arma.rareza === 'unico' || arma.rareza === 'legendario' || arma.rareza === 'conjunto')) return undefined;
  let mejor: Elemento | undefined, v = 0;
  for (const [st, n] of arma.stats) for (const [k, e] of ELEM_STAT) if (st === k && n > v) { v = n; mejor = e; }
  return mejor;
}
/** La curva de daño de las garras (sus bases) al nivel `n`, a tres cuartos: el piso de los puños del monje (ver calcular). */
const CURVA_GARRAS = BASES.filter((b) => b.ranura === 'arma' && b.familia === 'garras' && b.dano && !(b as any).arsenal && b.id.startsWith('garras_')).sort((a, b) => a.nivel - b.nivel);
function pisoGarras(n: number): [number, number] {
  const c = CURVA_GARRAS; if (!c.length) return [1, 3];
  let i = c.findIndex((b) => b.nivel > n); if (i < 0) i = c.length;
  const a = c[Math.max(0, i - 1)]!, b = c[Math.min(c.length - 1, i)]!, t = b.nivel === a.nivel ? 0 : Math.min(1, Math.max(0, (n - a.nivel) / (b.nivel - a.nivel)));
  return [Math.round((a.dano![0] + (b.dano![0] - a.dano![0]) * t) * 0.75), Math.round((a.dano![1] + (b.dano![1] - a.dano![1]) * t) * 0.75)];
}
export function calcular(h0: DatosHeroe, buffs: Record<string, number> = {}): Calc {
  // (objetos de Diablo 2) lo puesto sin identificar da solo lo de su base (identificar.ts, `__sinIdViejo`)
  const eq0 = h0.equipo, eqv: DatosHeroe['equipo'] = {}; let hayId = false;
  for (const k of Object.keys(eq0) as Casilla[]) { const o = eq0[k]; const e = efectivo(o); if (e !== o) hayId = true; eqv[k] = e; }
  const h: DatosHeroe = hayId ? { ...h0, equipo: eqv } : h0;
  const cl = CLASES.find((x) => x.id === h.clase)!;
  const st: Record<string, number> = {};
  const add = (k: string, v: number) => { st[k] = (st[k] ?? 0) + v; };
  const conjuntos: Record<string, number> = {};
  let defItems = 0;
  const arma = h.equipo.arma, ba = arma ? baseDe(arma) : undefined;
  for (const c of Object.keys(h.equipo) as Casilla[]) {
    const o = h.equipo[c]; if (!o || (o.durabMax > 0 && o.durab <= 0)) continue;
    for (const [k, v] of o.stats) add(k, v);
    if (o.def && c !== 'arma') defItems += o.def;
    if (o.conjunto) conjuntos[o.conjunto] = (conjuntos[o.conjunto] ?? 0) + 1;
  }
  let pctSet = 0;
  for (const [cid, n] of Object.entries(conjuntos)) { const cj = CONJUNTOS.find((x) => x.id === cid); for (const b of cj?.bonos ?? []) if (n >= b.piezas) for (const s of b.stats) { add(s.stat, s.max); if (s.stat === 'dano_pct') pctSet += s.max; } }
  for (const [k, v] of Object.entries(buffs)) add(k, v);
  const mas = (st.mas_habilidades ?? 0) + (st.mas_clase ?? 0);
  // pasivas
  for (const hb of HABILIDADES) if (hb.clase === h.clase && hb.tipo === 'pasiva' && h.habs[hb.id]) for (const [k, b] of Object.entries(hb.bonos ?? {})) add(k, v2(b, h.habs[hb.id] + mas));
  const todos = st.todos_atributos ?? 0;
  const fue = h.fue + (st.fue ?? 0) + todos, des = h.des + (st.des ?? 0) + todos, vit = h.vit + (st.vit ?? 0) + todos, ene = h.ene + (st.ene ?? 0) + todos;
  let vidaMax = cl.base.vida + (h.nivel - 1) * cl.vidaNivel + (vit - cl.base.vit) * cl.porVit + (st.vida ?? 0);
  vidaMax *= 1 + (st.vida_pct ?? 0) / 100;
  let manaMax = cl.base.mana + (h.nivel - 1) * cl.manaNivel + (ene - cl.base.ene) * cl.porEne + (st.mana ?? 0);
  manaMax *= 1 + (st.mana_pct ?? 0) / 100;
  // la familia manda en el juego (las armas épicas de la Forja tienen forma propia pero juegan como su familia)
  const fam = ba?.ranura === 'arma' ? ba.familia : ba?.arma;
  const distancia = !!ba?.distancia || fam === 'arco' || fam === 'ballesta';
  const bonoAtr = distancia || fam === 'daga' || fam === 'garras' ? des * 1 + fue * 0.25 : fue * 1 + (fam === 'lanza' ? des * 0.5 : 0);
  const base: [number, number] = arma?.dano && !(arma.durabMax > 0 && arma.durab <= 0) ? [arma.dano[0], arma.dano[1]] : [1, 3];
  // (jefes flojo, 18 dic) los puños del monje: las garras saltan del nivel 3 (2 a 7) al 24 (14 a 30), y entre medio el monje peleaba con
  // las de cuero (contra Khamer-Ul, nivel 21, tardaba cuatro veces lo de la arcanista). Con garras el puño pega como mínimo tres cuartos
  // de lo que pegan las garras de su nivel (la curva de las bases); con unas mejores no cambia nada. `__punosViejos` lo de antes
  if (h.clase === 'monje' && fam === 'garras' && !(globalThis as any).__punosViejos) { const p = pisoGarras(h.nivel); base[0] = Math.max(base[0], p[0]); base[1] = Math.max(base[1], p[1]); }
  // dano_pct de objetos ya está en el arma; dano_pct de otras cosas (buffs, pasivas, auras) suma aquí
  // (lo roto no cuenta, igual que arriba: un guante roto seguía sumando su daño)
  let pctExtra = 0; for (const c of Object.keys(h.equipo) as Casilla[]) { const o = h.equipo[c]; if (c === 'arma' || !o || (o.durabMax > 0 && o.durab <= 0)) continue; for (const [k, v] of o.stats) if (k === 'dano_pct') pctExtra += v; }
  pctExtra += (buffs.dano_pct ?? 0) + pctSet;
  // afinidad de la clase con la familia del arma: afín pega más y más rápido, torpe pega menos
  const afin = BONO_AFINIDAD[afinidadDe(ba, h.clase)];
  pctExtra += afin.dano;
  for (const hb of HABILIDADES) if (hb.clase === h.clase && hb.tipo === 'pasiva' && h.habs[hb.id]) pctExtra += v2(hb.bonos?.dano_pct, h.habs[hb.id] + mas);
  const mult = 1 + (bonoAtr + pctExtra) / 100;
  const dano: [number, number] = [Math.max(1, Math.round(base[0] * mult)), Math.max(1, Math.round(base[1] * mult))];
  const elem: Partial<Record<Elemento, number>> = {};
  for (const [k, e] of [['dano_fuego', 'fuego'], ['dano_frio', 'frio'], ['dano_rayo', 'rayo'], ['dano_veneno', 'veneno'], ['dano_sombra', 'sombra'], ['dano_luz', 'luz'], ['dano_sangre', 'sangre']] as [string, Elemento][]) if (st[k]) elem[e] = st[k];
  const resTodo = st.res_todo ?? 0;
  const pen = [0, -30, -60][h.dificultad] ?? 0;
  const res = {
    fisico: 0, fuego: Math.min(75, (st.res_fuego ?? 0) + resTodo + pen), frio: Math.min(75, (st.res_frio ?? 0) + resTodo + pen), rayo: Math.min(75, (st.res_rayo ?? 0) + resTodo + pen),
    veneno: Math.min(75, (st.res_veneno ?? 0) + resTodo + pen), sombra: Math.min(75, (st.res_sombra ?? 0) + resTodo + pen), luz: Math.min(75, resTodo + pen), sangre: 0,
  } as Record<Elemento, number>;
  const izq = h.equipo.izq, bi = izq ? baseDe(izq) : undefined;
  const bloqueo = bi?.bloqueo ? Math.min(75, bi.bloqueo + (st.bloqueo ?? 0) + Math.floor((des - 15) / 4)) : (st.bloqueo ?? 0) > 0 ? Math.min(30, st.bloqueo) : 0;
  let defPct = buffs.def_pct ?? 0;
  for (const hb of HABILIDADES) if (hb.clase === h.clase && hb.tipo === 'pasiva' && h.habs[hb.id]) defPct += v2(hb.bonos?.def_pct, h.habs[hb.id] + mas);
  const def = Math.round((defItems + Math.floor(des / 4)) * (1 + defPct / 100));
  return {
    vidaMax: Math.round(vidaMax), manaMax: Math.round(manaMax), fue, des, vit, ene, dano, elem,
    precision: Math.round(des * 5 - 35 + h.nivel * 6 + (st.precision ?? 0)), def, bloqueo,
    // topes (auditoría del 18 nov 2026): sin techo, 100 de esquiva era inmune a lo físico y el robo de vida de cuatro
    // piezas de la Lamprea y un único pasaba de 50 % (casi inmortal). Una partida normal no llega a ninguno
    critico: Math.min(75, st.critico ?? 0), esquiva: Math.min(60, st.esquiva ?? 0),
    res, robo_vida: Math.min(30, st.robo_vida ?? 0), robo_mana: Math.min(30, st.robo_mana ?? 0),
    vel_ataque: (st.vel_ataque ?? 0) - (ba?.vel ?? 0) + afin.vel, vel_lanzar: st.vel_lanzar ?? 0, vel_mover: st.vel_mover ?? 0, vel_recuperar: st.vel_recuperar ?? 0,
    regen_vida: st.regen_vida ?? 0, regen_mana: st.regen_mana ?? 0, hallazgo: (st.hallazgo ?? 0) + 25 * (h.ciclo ?? 0), oro_extra: st.oro_extra ?? 0, radio_luz: st.radio_luz ?? 0,
    espinas: st.espinas ?? 0, reduc_dano: Math.min(50, st.reduc_dano ?? 0), mas_habilidades: mas,
    golpe_aplastante: st.golpe_aplastante ?? 0, herida_abierta: st.herida_abierta ?? 0, ralentizar: st.ralentizar ?? 0, aturdir: st.aturdir ?? 0, perforar: st.perforar ?? 0,
    vida_por_muerte: st.vida_por_muerte ?? 0, mana_por_muerte: st.mana_por_muerte ?? 0,
    distancia, dosManos: !!ba?.dosManos, tipoArma: fam ?? 'puno', fuego_pct: st.fuego_pct ?? 0, invocados_pct: st.invocados_pct ?? 0,
    vivo: arma?.vivo ?? vivoPorStats(arma), conjuntos, valor: Math.min(100, st.valor ?? 0), st,
  };
}

/** Cuánto puede llevar: requisitos de nivel, fuerza y destreza. */
export function cumpleReq(h: DatosHeroe, c: Calc, o: Objeto): boolean {
  const b = baseDe(o); if (!b) return true;
  const red = 1 - (o.stats.find((s) => s[0] === 'reduc_req')?.[1] ?? 0) / 100;
  if (b.clase && b.clase !== h.clase) return false;
  if ((b.req.fue ?? 0) * red > c.fue) return false;
  if ((b.req.des ?? 0) * red > c.des) return false;
  if (Math.max(b.req.nivel ?? 1, reqNivel(o)) > h.nivel) return false;
  return true;
}
export const reqNivel = (o: Objeto) => (o.req ? Math.max(o.req, baseDe(o)?.req.nivel ?? 1) : o.rareza === 'normal' || o.rareza === 'gris' ? (baseDe(o)?.req.nivel ?? 1) : Math.max(baseDe(o)?.req.nivel ?? 1, Math.floor(o.nivel * (o.rareza === 'magico' ? 0.6 : o.rareza === 'raro' ? 0.75 : 0.85))));

// ------------------------------------------------------------------ cómo se ve
// La Forja traduce lo equipado en el inventario a lo que se ve en el cuerpo (mismo diseño, línea y colores que el ícono).
const CAS_PUESTO: Record<string, Casilla> = { casco: 'cabeza', pecho: 'torso', arma: 'arma', mano_libre: 'izq', guantes: 'manos', cinturon: 'cinturon', botas: 'pies' };
/** Las casillas equipadas en el formato de la Forja ({it, arma3d}). */
export function puestosDe(h: DatosHeroe): Record<string, Puesto> {
  const out: Record<string, Puesto> = {};
  for (const [k, c] of Object.entries(CAS_PUESTO)) { const o = h.equipo[c]; if (o) out[k] = { it: aLoot(o), arma3d: arma3dDe(o) }; }
  return out;
}
/** Lo que lleva debajo cuando una casilla está vacía: la ropa de novato de su clase, sin armas. */
export function ropaBase(clase: Clase): Equipo { const e: Equipo = JSON.parse(JSON.stringify(HEROES.find((x) => x.id === clase)!.niveles[0])); delete e.arma; delete e.izq; return e; }
export function equipoVisual(h: DatosHeroe): Equipo {
  const eq = equipoDeInventario(puestosDe(h), ropaBase(h.clase));
  if (!eq.arma) eq.arma = { tipo: 'puno' };
  // capa de los únicos y legendarios (no hay casilla de capa en el inventario)
  const t = h.equipo.torso;
  if (t && !eq.capa && (t.rareza === 'unico' || t.rareza === 'legendario' || t.rareza === 'conjunto')) eq.capa = { mat: t.rareza === 'conjunto' ? 'cu_tela_verde' : t.rareza === 'legendario' ? 'cu_tela_roja' : 'cu_tela_negra', largo: 1, forro: t.rareza === 'legendario' ? 'cu_oro' : 'cu_tela_negra' };
  return eq;
}
/** JSON con las claves ordenadas: dos equipos iguales dan la misma firma aunque se armen en otro orden. */
const canon = (v: any): string => (Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',')}}` : JSON.stringify(v));
const firmaSalida = new Map<string, string>();
/**
 * Modo B: el equipo con que se pinta el modelo 3D. La base es el diseño de la clase (lo horneado); cada casilla donde el héroe
 * lleva algo distinto de lo de salida toma lo que lleva (así una armadura nueva se ve puesta y la de salida no borra el diseño).
 */
/** El casco que cae, en las palabras del B: la forma de su ícono (`formaCasco`) y su ribete. */
function cabezaB(c: any): any {
  const ic = c.icono, f = formaCasco(ic);
  const rb = ic.ribete ? (ic.ribete.startsWith('#') ? tinte(ic.ribete, 'tela') : metalTraje(ic.ribete)) : undefined;
  if (c.tipo === 'corona') return { tipo: 'corona', mat: c.mat, ...(ic.gema ? { mat2: 'magia' } : {}) };
  if (f === 'capucha' || f === 'turbante') return { tipo: f, mat: c.mat, ...(rb ? { mat2: rb } : {}) };
  if (f === 'calavera') return { tipo: 'calavera', mat: 'cu_hueso' };
  return { tipo: 'casco', forma: f ?? 'celada', mat: c.mat, ...(rb ? { mat2: rb } : {}) };
}
const TIPO_ARMA_B: Record<string, string> = { katana: 'cimitarra', falcata: 'cimitarra', estoque: 'espada', katar: 'daga', tridente: 'lanza', lanza_dragon: 'lanza', jabalina: 'lanza', maza_estrella: 'mangual', arco_largo: 'arco', arco_corto: 'arco', gran_baculo: 'baculo', orbe_mano: 'varita', cestus: 'garras' };
/** Versión del 3D vivo de los héroes (4 dic: los escudos que caen, parados en el brazo; r4, 12 dic: garras, hoz y calaveras de la matriz del equipo). */
const REV_B = 'r7'; // (r7, 26 dic: el arma que cae por fuera de la ropa, `llevaDir`, y el arco vivo de punta a punta; r6, 23 dic: las armas con la forma de su nivel; r5, 13 dic: el metal de lo que cae en el B, `metalEquipoB` en pintor_b.ts, las hojas con forma y la piel de lobo que se queda)
/** El escalón de forja (1 a 5) de un arma que no lo trae: por el nivel de su base, y uno más si es única, legendaria o de conjunto. */
export function nivelForja(o?: Objeto | null): number {
  const b = o && BASES.find((x) => x.id === o.base); if (!o || !b) return 1;
  const n = b.nivel < 16 ? 1 : b.nivel < 34 ? 2 : b.nivel < 54 ? 3 : b.nivel < 74 ? 4 : 5;
  return Math.min(5, n + (/unico|legendario|conjunto/.test(o.rareza) ? 1 : 0));
}
export function equipoParaB(h: DatosHeroe): Equipo {
  const dis = (globalThis as any).__capaB?.disenos?.[h.clase] ?? {};
  const vis = equipoVisual(h) as any, sal = equipoVisual(nuevoHeroe(h.clase, 'x')) as any, out: any = { ...dis };
  for (const k of new Set([...Object.keys(vis), ...Object.keys(sal)])) if (vis[k] !== undefined && canon(vis[k]) !== canon(sal[k])) out[k] = vis[k];
  // (berserker B13) lo del diseño que es de la pieza que se cambia se va con ella: las correas del jubón con el pecho, las pieles de la bota y los brazales con las suyas
  // (nigromante B, 14 dic) el puñado de huesos del novato va en el hombro desnudo: con unas hombreras que caen se va con ellas. `__hombrosNgQuedan` lo de antes
  if (dis.hombrosNg && vis.hombros && !(globalThis as any).__hombrosNgQuedan) delete out.hombrosNg;
  if (dis.jubon && !(globalThis as any).__berserkerB13) { if (out.torso !== dis.torso) delete out.jubon; if (out.pies !== dis.pies) delete out.botasB13; if (out.manos !== dis.manos) delete out.brazalesB13; }
  // un pecho que cae reemplaza el traje del diseño: fuera su sobretodo, su tabardo y lo que era de su armadura; va el tabardo del traje
  if (vis.torso && canon(vis.torso) !== canon(sal.torso)) {
    // (templario B15) el diseño que lo pide (`sobretodoFijo`) deja su sobreveste con la cruz encima de cualquier pecho que caiga: se ven
    // las mangas y las hombreras del pecho, no un bandido cualquiera. Un poco más afuera para que la placa no lo atraviese.
    // `__sobretodoCae` lo de antes
    const fijo = dis.sobretodoFijo && dis.sobretodo && !(globalThis as any).__sobretodoCae;
    delete out.sobretodo; delete out.tabardo;
    if (fijo) out.sobretodo = { ...dis.sobretodo, hondo: /placas/.test(vis.torso.tipo ?? '') ? 0.05 : 0.036 };
    else if (vis.tabardo) out.tabardo = vis.tabardo;
    // (berserker B13, vuelta 2) la piel de lobo del diseño no es equipo: se queda con el pecho que cae (como la barba, el woad y la falda). `__pielSeVa` lo de antes
    if (!vis.hombros && !(dis.hombros?.tipo === 'piel_lobo' && !(globalThis as any).__berserkerB13 && !(globalThis as any).__pielSeVa)) delete out.hombros;
    if (!/placas|malla/.test(vis.torso.tipo ?? '')) { delete out.gorguera; delete out.codales; delete out.rodilleras; delete out.faldon_pieles; }
    // (HB3) el vestido del diseño (la arcanista) era también las piernas: con un pecho que cae quedaban desnudas; van calzas de su tela
    if (!out.piernas && /vestido|tunica_larga/.test(dis.torso?.tipo ?? '') && !(globalThis as any).__piernasDesnudas) out.piernas = { tipo: 'calzas', mat: dis.torso.mat };
  }
  // (4 dic) el escudo del diseño es del héroe de salida: en cuanto lleva algo propio, la izquierda es lo que de verdad lleva (Rick:
  // el templario con vara y nada en la izquierda salía con escudo). `__izqDiseno` lo de antes
  if (vis.izq === undefined && out.izq && canon(out) !== canon(dis) && !(globalThis as any).__izqDiseno) delete out.izq;
  // (4 dic) las armas del arsenal que el 3D no tiene por su nombre van con la forma de su familia (antes salían como una barra);
  // la rodela es un escudo redondo chico. `__armaTipoCrudo` lo de antes
  // (la forja del B, 23 dic) el arma que cae con la forma de su nivel (`forjaB` en b3d/pintar_b.html): las del arsenal y las reliquias ya
  // traen `nivel`; las bases clásicas lo toman de su nivel (y un escalón más lo único, legendario o de conjunto). `forma` es el arma
  // de verdad antes de pasarla a su familia (katana, tridente...). `__armasSinForja` (desde el arranque) lo de antes
  if (out.arma && out.arma !== dis.arma && !(globalThis as any).__armasSinForja) out.arma = { ...out.arma, nivel: out.arma.nivel ?? nivelForja(h.equipo.arma), forma: out.arma.tipo };
  if (!(globalThis as any).__armaTipoCrudo) {
    if (out.arma?.tipo && TIPO_ARMA_B[out.arma.tipo]) out.arma = { ...out.arma, tipo: TIPO_ARMA_B[out.arma.tipo], golpe: out.arma.tipo }; // (`golpe`: con qué movimientos pega, motor/golpes_b.ts: un estoque se dibuja como espada pero entra a fondo)
    if (out.izq?.tipo === 'rodela') out.izq = { ...out.izq, tipo: 'escudo_rodela' };
  }
  if (out.cabeza?.icono) out.cabeza = cabezaB(out.cabeza);
  // (templario B17) el diseño que lo pide (`emblemaEscudo`) pinta su emblema en cualquier escudo que caiga. `__escudoSinEmblema` lo de antes
  if (dis.emblemaEscudo && out.izq && /escudo/.test(out.izq.tipo ?? '') && out.izq !== dis.izq && out.izq.tipo !== 'escudo_calavera' && !(globalThis as any).__escudoSinEmblema) out.izq = { ...out.izq, emblema: dis.emblemaEscudo };
  // (12 dic) el hierro oxidado del botín (la espada corta, el hacha de mano, el puñal...) en el 3D del B es toda la rampa parda de
  // `hierro_oxido` y la hoja se leía como un palo de madera: va el hierro viejo (gris con lo hondo tibio) y el filo de acero.
  // `__espadaBVieja` lo de antes
  if (/oxido/.test(out.arma?.mat ?? '') && !(globalThis as any).__espadaBVieja) out.arma = { ...out.arma, mat: 'b_hierro_viejo', filoMat: 'acero' };
  // (matriz del equipo, 12 dic) lo mismo con el acero elemental del arsenal de fuego, sangre y veneno: en la rampa del motor el metal es
  // pardo, rojizo o verdoso, y la hoja de canto (el golpe, de espaldas) se leía como un palo de madera. Va su rampa del B: el metal gris
  // y el brillo del elemento solo en lo que mira a la luz (b3d/materiales.json). `__arsenalBViejo` lo de antes
  if (/^ar_(fuego|sangre|veneno)_\d$/.test(out.arma?.mat ?? '') && !(globalThis as any).__arsenalBViejo) out.arma = { ...out.arma, mat: 'b_' + out.arma.mat };
  // (matriz del equipo, 12 dic) las calzas de cuero que trae un traje: la rampa de `cu_cuero` es casi la de la piel y la pierna se leía
  // desnuda (el pecho de cuero tachonado del nigromante, la alquimista, el monje...). Va el cuero de calzas del B, más oscuro.
  // Solo lo que cae (no el diseño). `__calzasPiel` lo de antes
  if (out.piernas?.mat === 'cu_cuero' && out.piernas !== dis.piernas && !(globalThis as any).__calzasPiel) out.piernas = { ...out.piernas, mat: 'b_cuero_calzas' };
  // (arcanista B11) la vara del diseño se queda si el arma de salida solo lleva un encanto (el fuego o la escarcha los pinta el juego sobre
  // su tramo vivo); con otra arma, la que lleva. Solo el diseño que lo pide (`arma.conEncanto`); `__varaSinEncanto` lo de antes
  if (dis.arma?.conEncanto && vis.arma && sal.arma && !(globalThis as any).__varaSinEncanto) { const sin = (a: any) => { const { encanto, ...r } = a; return canon(r); };
    if (sin(vis.arma) === sin(sal.arma)) out.arma = vis.arma.encanto ? { ...dis.arma, encanto: vis.arma.encanto } : dis.arma; }
  // (arcanista B11, vuelta 2) otro báculo se lleva igual que la vara del diseño (bajo y adelante): parado le pasaba por delante de la cara
  if (dis.arma?.conEncanto && out.arma?.tipo === 'baculo' && out.arma !== dis.arma && !out.arma.cristal && !(globalThis as any).__varaSinEncanto) { // (vuelta 5) con la vara corta de la hoja (`arma.corta`, que va hacia abajo con el cristal al pie) un báculo largo así atravesaría el
    // piso: va tomado por el medio, casi parado al costado y un poco adelante (`arma.baculoCae`), con la gema arriba y lejos de la cara
    const bc = dis.arma.baculoCae; out.arma = bc ? { ...out.arma, abre: bc.abre, adelante: bc.adelante, ...(bc.bajar ? { bajar: bc.bajar } : {}) } : { ...out.arma, abre: dis.arma.abre, adelante: dis.arma.adelante, ...(dis.arma.bajarBaculo ? { bajar: dis.arma.bajarBaculo } : {}) }; }
  // (druida B12, 13 dic) el báculo que cae en el druida se lleva de pie como su bastón (apoyado, la gema arriba y lejos de la cara), tomado
  // un poco más abajo y más grueso para que se lea a la escala del juego. `__baculoDruViejo` lo de antes
  if (dis.arma?.raiz && out.arma?.tipo === 'baculo' && out.arma !== dis.arma && !out.arma.raiz && !(globalThis as any).__baculoDruViejo) out.arma = { ...out.arma, raizCae: true, grueso: dis.arma.grueso ?? 1.6, bajar: dis.arma.bajarCae ?? 0.42, abreParada: dis.arma.abreParada };
  // (26 dic 2026) el arma que cae y no es de asta se lleva por fuera de la ropa: colgando derecha atravesaba la falda, el faldón o el muslo y asomaba por abajo
  // (el video de Rick: el cetro con su fuego entre las piernas). `__armaAdentro` lo de antes
  const LL = LLEVA_ARMA[h.clase]; if (LL && out.arma && out.arma !== dis.arma && !out.arma.corta && !out.arma.cuelgaDir && NO_ASTA.test(out.arma.tipo) && !(globalThis as any).__armaAdentro) out.arma = { ...out.arma, llevaDir: LL };
  const LM = LLEVA_MANO[h.clase]; if (LM && (h.clase !== 'arcanista' || out.arma?.tipo === 'garras') && (h.clase !== 'druida' || ASTA.test(out.arma?.tipo ?? '')) && out.arma && out.arma !== dis.arma && !out.arma.corta && !out.arma.cuelgaDir && out.arma.tipo !== 'arco' && !(globalThis as any).__armaAdentro) out.arma = { ...out.arma, llevaMano: LM };
  const PL = PLANTADA[h.clase]; if (PL && out.arma && out.arma !== dis.arma && ASTA.test(out.arma.tipo) && !out.arma.raizCae && !(globalThis as any).__astaCruzada) out.arma = { ...out.arma, plantada: PL };
  return out;
}
/** Hacia dónde apunta en reposo y al andar el arma que cae, en las clases en que colgando derecha se metía en la ropa: [afuera, abajo, adelante] del cuerpo (la arcanista, como su vara del diseño). */
const LLEVA_ARMA: Partial<Record<Clase, [number, number, number]>> = { arcanista: [0.85, 1, 1.05], druida: [0.85, 1, 0.95], templario: [0.7, 1, 0.8], berserker: [0.55, 1, 1] };
/** El puño del arma que cae, afuera y adelante del hombro (en largos de brazo): en estas clases colgaba detrás de la cadera, adentro del faldón. */
const LLEVA_MANO: Partial<Record<Clase, [number, number]>> = { berserker: [0.4, 0.14], arcanista: [0.36, 0.2], druida: [0.36, 0.2] };
/** El arma de asta que cae, de pie en la mano con el pie en el piso: [cuánto se echa afuera, cuánto adelante, cuánto de eso conserva al andar]. */
const PLANTADA: Partial<Record<Clase, [number, number, number?]>> = { nigromante: [0.1, 0.04, 0.9], templario: [0.16, 0.1], berserker: [0.16, 0.08], monje: [0.14, 0.06], alquimista: [0.14, 0.06], druida: [0.14, 0.06] };
const ASTA = /^(lanza|alabarda|guadana|hoz|baculo)$/, NO_ASTA = /^(espada|cimitarra|mandoble|hacha|hacha_doble|maza|martillo|mangual|cetro|varita|daga|ballesta)$/;
/** El equipo que se dibuja: en el modo B el de equipoParaB, si no el visual de siempre. */
export const equipoDibujo = (h: DatosHeroe): Equipo => ((globalThis as { __modoAnim?: string }).__modoAnim === 'b' ? equipoParaB(h) : equipoVisual(h));
// (27 dic 2026: se armaba entera, el equipo ordenado y escrito como texto, unas diez veces por cuadro. Mientras corre un cuadro (`__enCuadro`, main.ts) vale la primera; fuera de él se cuenta siempre de nuevo,
// así ponerse algo se ve en el acto)
let firmaMemo: { n: number; h: DatosHeroe; r: string } | null = null;
export function firmaVisual(h: DatosHeroe): string { const n = (globalThis as any).__enCuadro as number | undefined; if (!n) return firmaVisual0(h); if (firmaMemo && firmaMemo.n === n && firmaMemo.h === h) return firmaMemo.r; const r = firmaVisual0(h); firmaMemo = { n, h, r }; return r; }
function firmaVisual0(h: DatosHeroe): string {
  // (prueba de movimiento, modo B: 'base' es el diseño horneado; con equipo propio o aspecto propio se pinta en vivo con el 3D)
  if ((globalThis as { __modoAnim?: string }).__modoAnim === 'b') {
    const dis = (globalThis as any).__capaB?.disenos?.[h.clase]; if (!dis) return 'base';
    const e = canon(equipoParaB(h)), a = claveAspecto(cuerpoClase(h.clase), h.aspecto);
    // (REV_B: sube cuando cambia cómo pinta el 3D vivo lo que cae, mov/b3d/pintar_b.html; el héroe guardado en IndexedDB se repinta)
    return e === canon(dis) && !a ? 'base' : 'b' + ((globalThis as any).__capaB?.version ?? '') + REV_B + '|' + e + (a ? '|' + a : '');
  }
  // 'base' = lo que lleva un héroe recién creado de esa clase, que es lo que está horneado (hornear.mts usa esta misma cuenta)
  const s = canon(equipoVisual(h));
  let b = firmaSalida.get(h.clase); if (b === undefined) { b = canon(equipoVisual(nuevoHeroe(h.clase, 'x'))); firmaSalida.set(h.clase, b); }
  // (el aspecto propio va en la firma: un héroe con otra piel, pelo o barba nunca es el horneado y lo pinta el aparato)
  const a = claveAspecto(cuerpoClase(h.clase), h.aspecto);
  return s === b ? (a ? 'base|' + a : 'base') : a ? s + '|' + a : s;
}
const cuerpoClase = (clase: Clase) => HEROES.find((x) => x.id === clase)!.cuerpo;
/** El cuerpo que se pinta: el de la clase, o el del héroe con su aspecto propio encima (juego/aspecto.ts). */
export const cuerpoDe = (q: Clase | DatosHeroe) => (typeof q === 'string' ? cuerpoClase(q) : cuerpoConAspecto(cuerpoClase(q.clase), q.aspecto));

// ------------------------------------------------------------------ habilidades
export function puedeAprender(h: DatosHeroe, hb: Habilidad): boolean {
  if (h.puntosHab <= 0 || hb.clase !== h.clase) return false;
  if (h.nivel < hb.nivelReq + (h.habs[hb.id] ?? 0)) return false;
  if ((h.habs[hb.id] ?? 0) >= 20) return false;
  return (hb.req ?? []).every((r) => (h.habs[r] ?? 0) > 0);
}
export const habDe = (id: string) => (id === 'ataque' ? null : habilidad(id));

/** Ciclos más allá del Infierno: los monstruos se endurecen un 15 % por cada uno. */
export const cicloExtra = (d: DatosHeroe) => (d.dificultad >= 2 ? Math.max(0, (d.ciclo ?? 0) - 2) : 0);
/** Nombre de lo que viene al volver a empezar. */
export function siguienteCiclo(d: DatosHeroe): [string, string] {
  const dif = d.dificultad ?? 0;
  if (dif === 0) return ['Pesadilla', 'Nightmare'];
  if (dif === 1) return ['Infierno', 'Hell'];
  const n = cicloExtra(d) + 1;
  return [`Infierno, ciclo ${n + 1}`, `Hell, cycle ${n + 1}`];
}
/**
 * Nueva Partida+: la historia vuelve al acto 1 y sube un escalón (Normal, Pesadilla, Infierno y luego ciclos del Infierno).
 * Se conserva todo lo demás: nivel, equipo, bolsa, oro, Thor, talismanes, habilidades y el baúl compartido.
 */
export function volverAEmpezar(d: DatosHeroe) {
  d.ciclo = (d.ciclo ?? 0) + 1;
  d.dificultad = Math.min(2, (d.dificultad ?? 0) + 1);
  d.acto = 1; d.zona = 'a1_refugio'; d.misiones = {}; d.actosHechos = []; d.viajes = ['a1_refugio'];
  delete (d as any).mapas; // el mundo del ciclo nuevo se descubre otra vez
}
