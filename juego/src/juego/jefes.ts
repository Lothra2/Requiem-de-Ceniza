// Jefes con pelea propia (rama jefes-abadesa, 13 dic 2026). La auditoría de dinámicas dijo que los siete jefes de acto eran el mismo
// jefe con otro dibujo (pisotón, abanico y charcos por igual) y que se les ganaba tomando pociones, no esquivando. Esto es el molde
// para que cada jefe tenga su kit: fases de verdad (con transición y arena que cambia), ataques con aviso largo y sello propio,
// ventanas de castigo, y lo que avisa pega fuerte mientras el golpe básico baja (eso último va en mundo.ts, `__avisoBlando`).
//
// El molde: un `KitJefe` es DATOS. Lleva las fases (en qué vida entra cada una, cuánto dura su transición, qué pasa al entrar) y
// los ataques (en qué fases salen, cuánto avisan, cuánto duran, cuánto pegan, cuánto queda vulnerable, cómo se arman y se
// resuelven). El motor de este archivo corre cualquiera: elige el ataque, lo avisa, lo resuelve, lo deja vulnerable, cambia de fase.
// Para armar otro jefe: una fila nueva en `KITS` con su `KitJefe`. Lo que se ve (sellos, barra de canto, pozo, banner de fase) lo
// dibuja `render/jefes_mundo.ts` leyendo `m.kit`, y los sonidos están en `audio/sonido.ts` (`jefe_*`).
//
// Nada se guarda en la partida: todo vive en `m.kit` (el monstruo), que se rehace al entrar a la zona. `__abadesaVieja` vuelve a
// las maniobras de siempre para la Abadesa (y `__jefesViejos` para todos los kits).
import type { Juego, Monstruo, Ent, Golpe } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';

type Deps = {
  sonar: (j: Juego, id: string, x?: number, y?: number, vol?: number) => void;
  particulas: (j: Juego, x: number, y: number, n: number, tipo: any, color: string, fuerza?: number, z?: number) => void;
  efecto: (j: Juego, id: string, x: number, y: number, dir?: number, escala?: number, z?: number, dur?: number) => void;
  letrero: (j: Juego, e: Ent, txt: [string, string], color: string) => void;
  msg: (j: Juego, txt: [string, string], color?: string) => void;
  danar: (j: Juego, v: Ent, g: Golpe) => number;
  golpe: (j: Juego, m: Monstruo, k: number, aturdir?: number) => Golpe;
  enemigos: (j: Juego) => Ent[];
  crear: (j: Juego, id: string, nivel: number, x: number, y: number) => Monstruo | null;
  lejos: (j: Juego, m: Monstruo) => [number, number];
  pelear: (j: Juego, m: Monstruo, obj: Ent, dt: number, lento: number) => void;
  presentar: (j: Juego, m: Monstruo) => void;
  mover: (j: Juego, e: Ent, tx: number, ty: number, vel: number, dt: number, ultimo?: boolean) => boolean;
  girar: (e: Ent, dx: number, dy: number, dt: number) => void;
};
let D: Deps | null = null;
export function depsJefes(d: Deps) { D = d; }
/** Lo que el juego le presta al molde (para los kits que viven en su propio archivo, como `jefe_khamer.ts`). */
export const depsJ = (): Deps => D!;
const G = globalThis as any;
export const R = () => Math.random();
export const entre = (a: number, b: number) => a + R() * (b - a);
export const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
export const TAU = Math.PI * 2;
/** Cómo sube lo que llama cada jefe (render/pfx_nuevos.ts). Con los efectos viejos o en el modo A, el aro violeta de siempre. */
export const surge = (que: 'brasa' | 'ceniza' | 'arena' | 'escarcha' | 'marea' | 'gloria'): string => ((globalThis as any).__modoAnim !== 'b' || (globalThis as any).__pfxViejos || (globalThis as any).__fxMundoViejos ? 'circulo_invocacion' : 'surge_' + que);
export const angDif = (a: number, b: number) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
/** ¿El punto está dentro del sector (centro, radio y ángulos de a0 a a1, con a0 < a1)? */
export const enSector = (x: number, y: number, cx: number, cy: number, r: number, a0: number, a1: number) => {
  if (dist(x, y, cx, cy) > r) return false;
  const c = (a0 + a1) / 2, w = (a1 - a0) / 2;
  return Math.abs(angDif(Math.atan2(y - cy, x - cx), c)) <= w;
};

// ------------------------------------------------------------------ los datos del molde
/** Lo que se ve en el piso mientras un ataque avisa: el render lo dibuja sin saber de qué ataque es. */
export interface Marca {
  f: 'disco' | 'sector' | 'linea';
  /** El aspecto: brasa (sello de fuego), incienso (humo), sombra (lo que cae del techo), nova (todo el cuarto), seguro (el sector a salvo), barrido (el rayo), llamada. */
  est: string;
  x: number; y: number; r: number; a0?: number; a1?: number;
  /** Segundos del ataque (desde que empieza el aviso) en que se enciende y en que pega (para los que van de a una). */
  ini: number; cae: number;
  /** El que ya pegó (se apaga y deja su ceniza). */
  hecho?: boolean;
  /** Lo que pega más de la cuarta parte de la vida lleva el borde blanco que late al final. */
  fuerte?: boolean;
  seguro?: boolean;
  /** Dirección del barrido (+1 sube el ángulo) para los cheurones. */
  sentido?: number;
  /** La línea (`f: 'linea'`): sale de (x, y) con rumbo `ang`, mide `r` de largo y `w` de medio ancho. */
  ang?: number; w?: number;
  /** Lo dibuja el kit en su propio archivo (render/jefe_madre_mundo.ts), no el sello de siempre. `r0`: el radio de adentro (un anillo). */
  propio?: boolean; r0?: number; golpe?: number; ox?: number; oy?: number;
}
export interface Ataque {
  def: AtaqueDef;
  fase: 'ir' | 'aviso' | 'accion' | 'recupera';
  t: number; aviso: number; accion: number; recupera: number;
  marcas: Marca[];
  /** Datos propios del ataque (a dónde va, qué pegó ya...). */
  d: Record<string, any>;
}
export interface AtaqueDef {
  id: string;
  nombre: [string, string];
  fases: number[];
  /** Pausa después de usarlo, por fase (el último vale para las demás). */
  cd: (fase: number) => number;
  /** Cuánto tarda en poder salir la primera vez que entra su fase. */
  cd0: number;
  aviso: number; accion: number; recupera: number;
  /** Segundos que queda vulnerable al terminar, y cuánto daño de más recibe (1,5 = la mitad más). */
  vulnerable?: number; vulK?: number;
  /** El cuerpo: de rodillas mientras queda vulnerable. */
  rodillas?: boolean;
  anim: 'lanzar' | 'atacar' | 'especial';
  sonidoAviso: string;
  /** Más alto sale primero si hay varios listos. */
  prioridad?: number;
  cuando?: (j: Juego, m: Monstruo, e: Estado) => boolean;
  /** Antes del aviso: a dónde tiene que ir (el borde del pozo), o null si ya está. */
  acerca?: (j: Juego, m: Monstruo, e: Estado) => [number, number] | null;
  arma: (j: Juego, m: Monstruo, e: Estado, a: Ataque) => void;
  avisa?: (j: Juego, m: Monstruo, e: Estado, a: Ataque, dt: number) => void;
  /** Si devuelve true el ataque se corta (el canto que se interrumpe): pasa a la recuperación. */
  corta?: (j: Juego, m: Monstruo, e: Estado, a: Ataque) => boolean;
  alCortar?: (j: Juego, m: Monstruo, e: Estado, a: Ataque) => void;
  alEmpezar?: (j: Juego, m: Monstruo, e: Estado, a: Ataque) => void;
  enAccion?: (j: Juego, m: Monstruo, e: Estado, a: Ataque, dt: number) => void;
  alTerminar?: (j: Juego, m: Monstruo, e: Estado, a: Ataque) => void;
  /** A dónde sale el que esquiva (solo para el simulador de pruebas). Por omisión, fuera de todo disco. */
  fuga?: (j: Juego, m: Monstruo, e: Estado, a: Ataque, h: Ent) => [number, number] | null;
}
export interface FaseDef {
  nombre: [string, string];
  /** La vida (fracción) por debajo de la cual entra. La primera fase entra en 1. */
  entra: number;
  /** Segundos de transición: no ataca, grita, cambia la arena. 0 para la primera. */
  dur: number;
  alEntrar?: (j: Juego, m: Monstruo, e: Estado) => void;
  /** Qué se dice y qué suena al cambiar. */
  banner?: [string, string]; sonido?: string; luz?: number;
}
export interface KitJefe {
  id: string;
  /** La bandera `__xxxViejo` que vuelve a las maniobras de siempre. */
  bandera: string;
  /** Cuánto se multiplica su vida (el kit trae sus propias fases y su ritmo). */
  vidaK: number;
  fases: FaseDef[];
  ataques: AtaqueDef[];
  /** Si sigue llegando la escolta por oleadas de siempre. */
  escolta: boolean;
  /** Tope de su resistencia al fuego mientras pelea con el kit (el fuego del jefe no lo vuelve un muro para los que queman). */
  resFuego?: number;
  /** Tope suave de daño por segundo (fracción de su vida): lo que pasa de ahí cuenta a la mitad. Así la clase más rápida no la derrite. */
  tope?: number;
  /** Pausa mínima entre el fin de un ataque y el comienzo del siguiente. */
  hueco: number;
  /** Las brasas del techo de la Abadesa (desde la fase 2). */
  techo?: boolean;
  /** Lo que se abre en el medio de la sala desde la fase 2: el pozo de brasa (la Abadesa) o el ojo del sol (Khamer-Ul). */
  pozo?: 'brasa' | 'sol' | 'tambor' | 'herida' | 'marea' | 'gloria';
  /** Lo propio del kit en cada cuadro (después de los hijos y las brasas del techo). */
  paso?: (j: Juego, m: Monstruo, e: Estado, dt: number) => void;
  /** Solo para el simulador (t3500): a dónde va el que esquiva cuando no hay nada que esquivar (los huevos de la Madre Ciénaga). */
  meta?: (j: Juego, m: Monstruo, e: Estado, h: Ent) => [number, number] | null;
  /** (jefes flojo, 18 dic) Cómo se ve y se llama el manto del tope en este jefe (sin esto, el manto de brasa de la Abadesa): el letrero,
   *  los colores de las lenguas que le suben por el cuerpo (de la punta a la base) y la luz. */
  manto?: { nombre: [string, string]; col: [string, string, string]; aro: [string, string]; luz: [number, number, number]; part: string; tipo?: string; k?: number };
  /** (jefes flojo, 18 dic) Tope de resistencias mientras pelea con el kit, como `resFuego` pero de cualquier elemento. */
  resTope?: Record<string, number>;
  /** Los colores propios de la transición de fase (las chispas del grito y el mensaje). Sin esto, las brasas naranjas de siempre. */
  trans?: { colores: string[]; tipo?: string; msg?: string };
  /** (jefes 6 y 7, 18 dic) Lo que el jefe recibe de verdad (después de su aguante), para lo que el kit cuenta: Aun-Saar derrama su copa. */
  recibe?: (j: Juego, m: Monstruo, e: Estado, vale: number) => void;
  /** (jefes 6 y 7, 18 dic) Que el daño que corre solo (veneno, sangrado, quemadura) también pase por su aguante: el racimo del alquimista
   *  dejaba fuego que le quitaba a Aun-Saar dos tercios de la vida sin pasar por el tope. Solo los kits que lo piden (los otros cinco no). */
  dotTope?: boolean;
  /** (jefes 6 y 7, 18 dic) Lo que recibe el héroe mientras pelea con él: la copa de Aun-Saar se llena con eso. */
  herido?: (j: Juego, m: Monstruo, e: Estado, g: Golpe, total: number) => void;
}
export interface Hijo {
  k: 'sombra' | 'charco' | 'acecho';
  x: number; y: number; r: number; t: number; aviso: number; dur: number; tick: number; prox: number; kd: number; hecho?: boolean;
  /** El que persigue (`acecho`, la sombra de Khamer-Ul): casillas por segundo. */
  vel?: number;
  /** El aspecto del charco (sin nada, el de brasa de la Abadesa; `barro`, el de la Madre Ciénaga). */
  est?: string;
}
export interface Humo { x: number; y: number; r: number; t: number; dur: number }
export interface Estado {
  k: KitJefe; fase: number; t: number; tFase: number;
  trans: { t: number; dur: number; f: FaseDef } | null;
  cd: Record<string, number>;
  at: Ataque | null;
  hueco: number;
  vul: number; vulK: number;
  hijos: Hijo[]; humos: Humo[];
  ult: string;
  pozo: [number, number];
  /** Cuánto de la luz de la sala queda (los braseros que se apagan) y cuánto del pozo está abierto (0 a 1). */
  luz: number; pozoK: number; brasa: boolean;
  techoCd: number;
  /** El banner de la fase que se muestra (render/jefes_mundo.ts). */
  banner: { txt: [string, string]; t: number; dur: number; sub?: boolean } | null;
  /** El daño recibido en el segundo en curso (para el tope suave). */
  buc: { t0: number; suma: number };
  /** El manto de brasa (segundos que le quedan) y la espera antes de poder echarse otro. */
  manto: number; mantoRef: number;
  /** La sala con los braseros apagados (fase 2) y dónde humean. */
  apaga: boolean; zid: string; humean: [number, number][];
  /** Lo que pasó (solo para las pruebas): cómo terminó cada canto. */
  log?: string[];
  /** Datos propios del kit (no los usa el motor). */
  d: Record<string, any>;
}

/** (jefes flojo, 18 dic) El aguante de cada jefe con kit (fracción de su vida por segundo antes de que se cubra; ver `tope` en KitJefe).
 *  Se calibró con t3500 para que la razón entre la clase más lenta y la más rápida quede en 2,5 o menos. `__topeJefe = {...}` lo cambia. */
/** Lo que vale de lo que pasa del aguante (0,3). */
export const KTOPE = () => G.__kTope ?? 0.3;
export const TOPE_JEFE: Record<string, number> = new Proxy({ khamer: 0.013, madre: 0.013, hjaldur: 0.013, ozmaren: 0.009, campana: 0.0085, aunsaar: 0.0085 } as Record<string, number>, { get: (o, k: string) => G.__topeJefe?.[k] ?? o[k] });
/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500 para que lo que avisa pegue del 30 al 45 % de la vida). */
export const KD: Record<string, number> = { cuenta: 2.6, incensario: 4.7, brasa: 2.2, nova: 5.6, barrido: 5.7, salto: 4.6, charco: 0.6 };
/** Lo que se le tiene que quitar de vida a la Abadesa mientras canta para que se le corte (fracción de su vida). */
export const CORTE_CANTO = () => G.__corteCanto ?? 0.032;

// ------------------------------------------------------------------ la Abadesa
const monjas = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'monja_hueca' && dist(o.x, o.y, m.x, m.y) < 16).length;
const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);

/** Pega a todo lo del héroe dentro de un disco, con el golpe marcado como avisado (las pruebas lo cuentan aparte). */
export function pegaDisco(j: Juego, m: Monstruo, id: string, x: number, y: number, r: number, k: number, aturdir = 0): number {
  let n = 0;
  for (const en of D!.enemigos(j)) if (dist(en.x, en.y, x, y) < r + en.radio * 0.5) { const g = D!.golpe(j, m, k, aturdir); (g as any).avisado = id; D!.danar(j, en, g); n++; }
  return n;
}

const ROSARIO: AtaqueDef = {
  id: 'rosario', nombre: ['Rosario de brasas', 'Ember rosary'], fases: [0, 1],
  cd: (f) => (f === 0 ? entre(6, 8) : 9), cd0: 2.5,
  aviso: 1.0, accion: 0.7, recupera: 0.5, anim: 'lanzar', sonidoAviso: 'jefe_rosario_aviso', prioridad: 2,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 2 && d < 9.5 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const h = j.heroe, ang = Math.atan2(h.y - m.y, h.x - m.x), dh = dist(m.x, m.y, h.x, h.y);
    const sp = Math.max(1.1, Math.min(1.8, (dh + 1.5) / 4.4)), ux = Math.cos(ang), uy = Math.sin(ang);
    a.d.ang = ang;
    for (let i = 0; i < 5; i++) {
      const s = 1.6 + i * sp, off = i % 2 ? 0.55 : -0.2;
      const x = m.x + ux * s - uy * off, y = m.y + uy * s + ux * off;
      a.marcas.push({ f: 'disco', est: 'brasa', x, y, r: 1.1, ini: 0.1 + i * 0.17, cae: i * 0.12, fuerte: false });
    }
  },
  enAccion: (j, m, e, a) => {
    for (const mk of a.marcas) if (!mk.hecho && a.t >= mk.cae) {
      mk.hecho = true;
      pegaDisco(j, m, 'rosario', mk.x, mk.y, mk.r, KD.cuenta);
      D!.efecto(j, 'explosion_fuego', mk.x, mk.y, 0, 0.5); D!.particulas(j, mk.x, mk.y, 6, 'brasa', '#ff8030', 1.1, 8); D!.sonar(j, 'jefe_cuenta', mk.x, mk.y, 0.6);
    }
  },
};

const INCENSARIO: AtaqueDef = {
  id: 'incensario', nombre: ['Incensario', 'Censer'], fases: [0, 1],
  cd: () => entre(7, 9), cd0: 1.5,
  aviso: 0.95, accion: 0.2, recupera: 1.2, vulnerable: 1.2, vulK: 1.5, rodillas: false, anim: 'atacar', sonidoAviso: 'jefe_incensario_aviso', prioridad: 3,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 2.7 + m.radio,
  arma: (j, m, e, a) => { a.marcas.push({ f: 'disco', est: 'incienso', x: m.x, y: m.y, r: 2.6, ini: 0, cae: 0.95, fuerte: true }); },
  alEmpezar: (j, m, e, a) => {
    pegaDisco(j, m, 'incensario', m.x, m.y, 2.6, KD.incensario, 30);
    e.humos.push({ x: m.x, y: m.y, r: 2.6, t: 0, dur: 3 });
    D!.efecto(j, 'onda_aterrizaje', m.x, m.y, 0, 1.7); D!.particulas(j, m.x, m.y, 16, 'humo', '#b8b0a0', 1.6, 10); j.sacudida = Math.max(j.sacudida, 0.35); D!.sonar(j, 'jefe_incensario', m.x, m.y, 0.8);
  },
};

const LLAMADA: AtaqueDef = {
  id: 'llamada', nombre: ['Llamada de las hermanas', 'Call of the sisters'], fases: [0, 1],
  cd: () => 12, cd0: 5,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => monjas(j, m) < 2,
  arma: (j, m, e, a) => { const q = D!.lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const q = a.d.q as [number, number], nm = D!.crear(j, 'monja_hueca', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D!.efecto(j, surge('ceniza'), q[0] + 0.5, q[1] + 0.5, 0, 0.9);
  },
};

/** El sector a salvo del canto: nunca donde ya está el héroe (hay que moverse), a unos 90° de él, y donde hay algo que tape la línea desde ella (una columna, un muro) si lo hay. */
function sectorSalvo(j: Juego, m: Monstruo, e: Estado): number {
  const h = j.heroe, ah = Math.atan2(h.y - m.y, h.x - m.x);
  let mejor = ah + 1.6, nota = -1e9;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, px = m.x + Math.cos(a) * 5.5, py = m.y + Math.sin(a) * 5.5, dif = Math.abs(angDif(a, ah));
    if (!pasable(j.zona, px, py) || dif < 0.85) continue; // (el sector mide 60°: con menos de 49° el héroe ya estaría adentro)
    const tapado = !lineaLibre(j.zona, m.x, m.y, m.x + Math.cos(a) * 8, m.y + Math.sin(a) * 8);
    // el centro del pozo: no se mete a su borde
    if (dist(px, py, e.pozo[0], e.pozo[1]) < 1.8) continue;
    const n = (tapado ? 2.2 : 0) + 2 * (1 - Math.abs(dif - 1.6) / 1.6) - R() * 0.2;
    if (n > nota) { nota = n; mejor = a; }
  }
  return mejor;
}
const CANTO: AtaqueDef = {
  id: 'canto', nombre: ['Canto de la brasa', 'Song of the ember'], fases: [1],
  cd: () => 14, cd0: 6,
  aviso: 2.6, accion: 0.55, recupera: 0.7, anim: 'especial', sonidoAviso: 'jefe_canto', prioridad: 5,
  acerca: (j, m, e) => { const d = dist(m.x, m.y, e.pozo[0], e.pozo[1]); if (d < 3.4) return null; const a = Math.atan2(m.y - e.pozo[1], m.x - e.pozo[0]); return [e.pozo[0] + Math.cos(a) * 2.8, e.pozo[1] + Math.sin(a) * 2.8]; },
  arma: (j, m, e, a) => {
    const sa = sectorSalvo(j, m, e), ancho = Math.PI / 6;
    a.d.sa = sa; a.d.vida0 = m.vida; a.d.ult = m.vida; a.d.acum = 0; a.d.R = 12;
    a.marcas.push({ f: 'disco', est: 'nova', x: m.x, y: m.y, r: 12, ini: 0, cae: 2.6, fuerte: true });
    a.marcas.push({ f: 'sector', est: 'seguro', x: m.x, y: m.y, r: 12, a0: sa - ancho, a1: sa + ancho, ini: 0, cae: 2.6, seguro: true });
  },
  corta: (j, m, e, a) => {
    if (a.fase !== 'aviso') return false;
    // el daño que corta es el que recibe fuera del manto de brasa (con el manto puesto el canto no se corta con daño, solo con una parada)
    const dv = Math.max(0, (a.d.ult as number) - m.vida); a.d.ult = m.vida; if (e.manto <= 0) a.d.acum = (a.d.acum as number) + dv;
    const dano = (a.d.acum as number) / m.vidaMax >= CORTE_CANTO(), par = m.aturdido > 0 || m.congelado > 0;
    if (dano || par) a.d.motivo = dano ? 'daño' : 'parada';
    return dano || par;
  },
  alCortar: (j, m, e, a) => {
    a.d.cortado = true; (e.log ??= []).push('canto cortado por ' + (a.d.motivo ?? 'parada')); a.marcas.length = 0; e.vul = 2.5; e.vulK = 1.5; a.recupera = 2.5;
    D!.letrero(j, m, ['¡Callada!', 'Silenced!'], '#ffe080'); D!.sonar(j, 'jefe_canto_corta', m.x, m.y, 0.9);
    D!.efecto(j, 'onda_aterrizaje', m.x, m.y, 0, 1.3); D!.particulas(j, m.x, m.y, 14, 'chispa', '#ffd890', 1.4, 20); j.sacudida = Math.max(j.sacudida, 0.4);
  },
  alEmpezar: (j, m, e, a) => {
    const sa = a.d.sa as number, ancho = Math.PI / 6;
    for (const en of D!.enemigos(j)) {
      if (dist(en.x, en.y, m.x, m.y) > a.d.R) continue;
      if (enSector(en.x, en.y, m.x, m.y, a.d.R, sa - ancho, sa + ancho)) continue;
      const g = D!.golpe(j, m, KD.nova, 40); (g as any).avisado = 'canto'; D!.danar(j, en, g);
      (e.log ??= []).push('nova pega');
    }
    // la onda es materia de brasa que sale en corro (no un fogonazo): cuentas encendidas que corren por el piso y suben, sin luz sumada grande
    for (let i = 0; i < 70; i++) { const an = (i / 70) * TAU + R() * 0.1, v = entre(8, 12); j.particulas.push({ x: m.x, y: m.y, z: 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(4, 14), t: 0, dur: entre(0.8, 1.3), color: i % 3 ? '#ff7a30' : '#ffc060', tam: 3, tipo: 'brasa', grav: 14 }); }
    D!.particulas(j, m.x, m.y, 16, 'humo', '#4a3a30', 1.5, 12); j.sacudida = Math.max(j.sacudida, 0.55); D!.sonar(j, 'jefe_nova', m.x, m.y, 1);
  },
  fuga: (j, m, e, a, h) => {
    if (a.d.cortado) return null; const sa = a.d.sa as number, ancho = Math.PI / 6;
    if (enSector(h.x, h.y, m.x, m.y, a.d.R, sa - ancho, sa + ancho)) return null;
    const d = Math.max(3, Math.min(9, dist(h.x, h.y, m.x, m.y)));
    return [m.x + Math.cos(sa) * d, m.y + Math.sin(sa) * d];
  },
};

const BARRIDO: AtaqueDef = {
  id: 'barrido', nombre: ['Barrido de la brasa', 'Sweep of the ember'], fases: [2],
  cd: () => 7, cd0: 3,
  aviso: 1.1, accion: 0.8, recupera: 2.0, vulnerable: 2.0, vulK: 1.5, rodillas: true, anim: 'lanzar', sonidoAviso: 'jefe_barrido_aviso', prioridad: 4,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d < 7.6 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => { const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); a.d.ang = ang; a.marcas.push({ f: 'sector', est: 'barrido', x: m.x, y: m.y, r: 7.5, a0: ang - 0.87, a1: ang + 0.87, ini: 0, cae: 1.1, fuerte: true, sentido: 1 }); },
  avisa: (j, m, e, a) => {
    // sigue al héroe el primer tramo y se clava: el último medio segundo es lo que se esquiva
    if (a.t < a.aviso * 0.55) { const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); a.d.ang = ang; const mk = a.marcas[0]!; mk.a0 = ang - 0.87; mk.a1 = ang + 0.87; }
  },
  alEmpezar: (j, m, e, a) => { a.d.hit = new Set<Ent>(); D!.sonar(j, 'jefe_barrido', m.x, m.y, 0.9); D!.efecto(j, 'grito_guerra', m.x, m.y, 0, 1.2); },
  enAccion: (j, m, e, a) => {
    const k = Math.min(1, a.t / a.accion), mk = a.marcas[0]!, th = (mk.a0 as number) + ((mk.a1 as number) - (mk.a0 as number)) * k;
    a.d.th = th;
    for (const en of D!.enemigos(j)) {
      if ((a.d.hit as Set<Ent>).has(en)) continue;
      if (dist(en.x, en.y, m.x, m.y) > 7.6) continue;
      if (Math.abs(angDif(Math.atan2(en.y - m.y, en.x - m.x), th)) > 0.16) continue;
      (a.d.hit as Set<Ent>).add(en); const g = D!.golpe(j, m, KD.barrido, 40); (g as any).avisado = 'barrido'; D!.danar(j, en, g);
      D!.efecto(j, 'onda_aterrizaje', en.x, en.y, 0, 0.9); j.sacudida = Math.max(j.sacudida, 0.35);
    }
    for (let i = 0; i < 2; i++) { const r = entre(1, 7.2); D!.particulas(j, m.x + Math.cos(th) * r, m.y + Math.sin(th) * r, 1, 'brasa', '#ffa040', 0.9, 6); }
  },
  alTerminar: (j, m, e, a) => { D!.letrero(j, m, ['¡Le quema!', 'It burns her!'], '#ffd890'); D!.sonar(j, 'jefe_quema', m.x, m.y, 0.6); },
  fuga: (j, m, e, a, h) => {
    const mk = a.marcas[0]; if (!mk || !enSector(h.x, h.y, m.x, m.y, 7.6, (mk.a0 as number) - 0.1, (mk.a1 as number) + 0.1)) return null;
    // sale por el lado donde el rayo termina (adelante de la barrida): ángulo final y un poco más
    const ang = (mk.a1 as number) + 0.35, r = Math.max(2.5, Math.min(7, dist(h.x, h.y, m.x, m.y)));
    return [m.x + Math.cos(ang) * r, m.y + Math.sin(ang) * r];
  },
};

const SALTO: AtaqueDef = {
  id: 'salto', nombre: ['Salto al rescoldo', 'Leap to the embers'], fases: [2],
  cd: () => 8, cd0: 5,
  aviso: 0.95, accion: 0.5, recupera: 0.7, vulnerable: 0.7, vulK: 1.25, anim: 'lanzar', sonidoAviso: 'jefe_salto_aviso', prioridad: 3,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 5 && d < 14; },
  arma: (j, m, e, a) => {
    let x = j.heroe.x, y = j.heroe.y; if (!pasable(j.zona, x, y)) { x = m.x; y = m.y; }
    a.d.x = x; a.d.y = y; a.d.x0 = m.x; a.d.y0 = m.y;
    a.marcas.push({ f: 'disco', est: 'sombra', x, y, r: 1.8, ini: 0, cae: 0.95, fuerte: true });
  },
  alEmpezar: (j, m, e, a) => { a.d.x0 = m.x; a.d.y0 = m.y; D!.sonar(j, 'jefe_salto', m.x, m.y, 0.8); },
  enAccion: (j, m, e, a) => {
    const k = Math.min(1, a.t / a.accion); m.x = a.d.x0 + (a.d.x - a.d.x0) * k; m.y = a.d.y0 + (a.d.y - a.d.y0) * k; (m as any).alto = Math.sin(k * Math.PI) * 34;
    m.t = Math.min(m.t, m.dur * 0.5);
    if (k >= 1 && !a.d.cayo) {
      a.d.cayo = true; (m as any).alto = 0;
      pegaDisco(j, m, 'salto', a.d.x, a.d.y, 1.8, KD.salto, 60);
      e.hijos.push({ k: 'charco', x: a.d.x, y: a.d.y, r: 1.6, t: 0, aviso: 0, dur: 4, tick: 0.5, prox: 0.3, kd: KD.charco });
      D!.efecto(j, 'explosion_fuego', a.d.x, a.d.y, 0, 1.4); D!.efecto(j, 'onda_aterrizaje', a.d.x, a.d.y, 0, 1.4); D!.particulas(j, a.d.x, a.d.y, 14, 'brasa', '#ff8030', 1.5, 10); j.sacudida = Math.max(j.sacudida, 0.6); D!.sonar(j, 'explosion', a.d.x, a.d.y, 0.8);
    }
  },
  alTerminar: (j, m) => { (m as any).alto = 0; },
};

/** Los braseros de la sala se apagan de verdad (no se dibuja su llama ni su luz) y humean; la brasa de la fase 3 los vuelve a encender. */
function apagarSala(j: Juego, m: Monstruo, e: Estado) {
  e.apaga = true; e.humean = [];
  for (const o of j.zona.objetos) if (kitApagado(j, o)) { e.humean.push([o.cx + 0.5, o.cy + 0.5]); D!.particulas(j, o.cx + 0.5, o.cy + 0.5, 10, 'humo', '#8a8478', 0.8, 26); }
  D!.sonar(j, 'jefe_apaga', m.x, m.y, 0.8);
}
function encenderSala(j: Juego, m: Monstruo, e: Estado) {
  for (const [x, y] of e.humean) D!.particulas(j, x, y, 10, 'brasa', '#ffa040', 1.2, 26);
  e.apaga = false; e.humean = []; D!.sonar(j, 'fuego_lanzar', m.x, m.y, 0.8);
}
const FASES_ABADESA: FaseDef[] = [
  { nombre: ['La misa', 'The mass'], entra: 1, dur: 0, banner: ['La misa', 'The mass'] },
  { nombre: ['El pozo se abre', 'The well opens'], entra: 0.66, dur: 2.2, banner: ['El pozo se abre', 'The well opens'], sonido: 'jefe_fase', luz: 0.6,
    alEntrar: (j, m, e) => { e.techoCd = 2.5; apagarSala(j, m, e); } },
  { nombre: ['La brasa en las manos', 'The ember in her hands'], entra: 0.33, dur: 2.2, banner: ['La brasa en las manos', 'The ember in her hands'], sonido: 'jefe_fase', luz: 0.75,
    alEntrar: (j, m, e) => { e.brasa = true; m.vel *= 1.1; e.techoCd = 3; encenderSala(j, m, e); } },
];
export const KITS: Record<string, KitJefe> = {
  abadesa: { id: 'abadesa', bandera: '__abadesaVieja', techo: true, pozo: 'brasa', vidaK: 2.3, resFuego: 30, tope: 0.017, escolta: false, hueco: 1.3, fases: FASES_ABADESA, ataques: [ROSARIO, INCENSARIO, LLAMADA, CANTO, BARRIDO, SALTO] },
};

// ------------------------------------------------------------------ el motor del molde
/** El kit de este monstruo, o null si no tiene o está apagado. */
export function kitDe(m: Monstruo): KitJefe | null {
  const k = KITS[m.def.id]; if (!k || m.dueno || G.__jefesViejos || G[k.bandera]) return null;
  return k;
}
/** Cuánto se multiplica la vida del jefe al crearlo (1 si no tiene kit). */
export function kitVidaK(def: { id: string }): number { const k = KITS[def.id]; return !k || G.__jefesViejos || G[k.bandera] ? 1 : k.vidaK; }
export const estadoDe = (m: Monstruo): Estado | null => ((m as any).kit as Estado | undefined) ?? null;
/** Cuánto daño de más recibe el jefe ahora (de rodillas, con la brasa quemándole las manos). */
export function kitVul(v: Ent): number { const e = (v as any).kit as Estado | undefined; return e && e.vul > 0 ? e.vulK : 1; }
/** El manto de brasa (en vez de un tope invisible): si recibe más de `tope` de su vida en un segundo, se envuelve en brasa 1,5 s (se ve,
 *  suena y dice «Manto de brasa») y mientras dura lo que pasa de ahí cuenta a la mitad. Después no se lo echa otra vez 1,5 s. Devuelve el daño que vale. */
export function kitTope(j: Juego, v: Ent, total: number): number {
  const vale = topeDe(j, v, total), e = (v as any).kit as Estado | undefined;
  if (e?.k.recibe && vale > 0 && D && kitDe(v as Monstruo)) e.k.recibe(j, v as Monstruo, e, vale); // (jefes 6 y 7: la copa de Aun-Saar)
  return vale;
}
/** (jefes 6 y 7) El daño que corre solo (veneno, sangrado, quemadura) contra un jefe con kit que pide `dotTope` pasa por su aguante. */
export function kitDot(j: Juego, m: Monstruo, dano: number): number {
  { const pi = (m as any).piso3d as number | undefined; if (pi && m.vida - dano < pi) return Math.max(0, m.vida - pi); } // (ver `piso3d` en mundo.ts)
  const e = (m as any).kit as Estado | undefined; if (!e?.k.dotTope || dano <= 0 || G.__dotLibre || !kitDe(m)) return dano;
  return kitTope(j, m, dano);
}
/** (jefes 6 y 7) Lo que recibe el héroe pasa por el kit del jefe que pelea (la copa de Aun-Saar se llena con eso). Una línea en `danar`. */
export function kitHerido(j: Juego, g: Golpe, total: number) {
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto || total <= 0 || !D) return;
  const e = estadoDe(m); if (!e?.k.herido || !kitDe(m) || !j.monstruos.includes(m)) return;
  e.k.herido(j, m, e, g, total);
}
function topeDe(j: Juego, v: Ent, total: number): number {
  const e = (v as any).kit as Estado | undefined; if (!e || !e.k.tope || total <= 0 || !D) return total;
  const m = v as Monstruo, b = e.buc; if (j.t - b.t0 >= 1) { b.t0 = j.t; b.suma = 0; }
  const cupo = Math.max(0, e.k.tope * m.vidaMax - b.suma);
  // (jefes flojo, 18 dic) el aguante de los otros cuatro (los que traen `manto`): sin pausa entre uno y otro, mientras lo que recibe en el
  // segundo pase del tope se cubre (se ve) y lo que pasa cuenta 0,3. El de la Abadesa (on 1,5 s, pausa 1,5 s) no cambia
  if (e.k.manto) {
    if (total > cupo) {
      if (e.manto <= 0 && e.mantoRef <= 0) { const mt = e.k.manto; D.sonar(j, 'jefe_manto', m.x, m.y, 0.7); D.letrero(j, m, mt.nombre, mt.col[0]); D.particulas(j, m.x, m.y, 14, (mt.tipo ?? 'brasa') as any, mt.part, 1.3, 30); e.mantoRef = (e.k.manto as { ref?: number }).ref ?? 2.5; }
      e.manto = Math.max(e.manto, 0.7);
    }
    const vale = total > cupo ? cupo + (total - cupo) * (G.__kTope ?? e.k.manto.k ?? KTOPE()) : total; b.suma += vale; return vale;
  }
  if (total > cupo && e.manto <= 0 && e.mantoRef <= 0) {
    e.manto = 1.5; D.sonar(j, 'jefe_manto', m.x, m.y, 0.9); D.letrero(j, m, ['¡Manto de brasa!', 'Ember mantle!'], '#ffb050');
    D.particulas(j, m.x, m.y, 18, 'brasa', '#ff8030', 1.4, 30);
  }
  const vale = e.manto > 0 && total > cupo ? cupo + (total - cupo) * 0.5 : total;
  b.suma += vale; return vale;
}
/** ¿Este objeto es un brasero de la sala del jefe que está apagado ahora? (los apaga la transición a la fase 2 y los enciende la brasa de la 3) */
const BRASERO = /brasero|antorcha|candelabro|farol/;
export function kitApagado(j: Juego, o: { id: string; cx: number; cy: number }): boolean {
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto) return false;
  const e = estadoDe(m); if (!e || !e.apaga || e.zid !== j.zona.id) return false;
  return BRASERO.test(o.id) && dist(o.cx, o.cy, e.pozo[0], e.pozo[1]) < 24;
}
/** Cuánto queda de la luz de la sala (los braseros que se apagan): 1 sin jefe con kit. */
export function kitLuz(j: Juego): number {
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto) return 1; return j.monstruos.includes(m) ? (estadoDe(m)?.luz ?? 1) : 1;
}
/** ¿El héroe está ciego por el humo del incensario? (solo mientras el jefe sigue vivo en la zona) */
export function kitCiego(j: Juego): boolean {
  if (!(j as any).kitCiego) return false;
  const m = (j as any).kitM as Monstruo | undefined; return !!m && !m.muerto && j.monstruos.includes(m);
}
/** Lo que corta el canto además del daño: lo aturdieron o lo congelaron (se mira antes de que el cuerpo se pare). */
export function kitInterrumpe(m: Monstruo) { const e = estadoDe(m); if (e?.at && e.at.def.corta && (m.aturdido > 0 || m.congelado > 0)) e.at.d.parado = true; }

function iniciar(j: Juego, m: Monstruo, k: KitJefe): Estado {
  const e: Estado = { k, fase: 0, t: 0, tFase: 0, trans: null, cd: {}, at: null, hueco: 1.2, vul: 0, vulK: 1, hijos: [], humos: [], ult: '', pozo: [m.ox, m.oy], luz: 1, pozoK: 0, brasa: false, techoCd: 0, banner: null, buc: { t0: 0, suma: 0 }, manto: 0, mantoRef: 0, apaga: false, zid: j.zona.id, humean: [], d: {} };
  for (const a of k.ataques) e.cd[a.id] = a.cd0 + R();
  (m as any).kit = e; (j as any).kitM = m;
  // su fuego no la hace inmune a los que queman: el 60 % de resistencia dejaba a la arcanista y al alquimista el doble de lentos que al resto
  if (k.resFuego !== undefined && (m.res.fuego ?? 0) > k.resFuego && (m.res.fuego ?? 0) < 100) m.res.fuego = k.resFuego; // (una inmunidad de dificultad, 100 o más, no se toca)
  for (const [el, tope] of Object.entries(k.resTope ?? {})) { const r0 = (m.res as any)[el] ?? 0; if (r0 > tope && r0 < 100) (m.res as any)[el] = tope; }
  e.banner = (m as any).armando !== undefined ? null : { txt: k.fases[0]!.banner ?? ['', ''], t: 0, dur: 2.4, sub: true }; // (Aun-Saar acaba de pasar su retrato con ese mismo título)
  return e;
}
function limpiar(j: Juego, m: Monstruo, e: Estado) { e.at = null; e.trans = null; e.hijos.length = 0; e.humos.length = 0; (j as any).kitCiego = false; (m as any).alto = 0; }

function avanzarHijos(j: Juego, m: Monstruo, e: Estado, dt: number) {
  for (const hj of e.hijos) {
    hj.t += dt;
    if (hj.k === 'sombra') {
      if (!hj.hecho && hj.t >= hj.aviso) {
        hj.hecho = true; pegaDisco(j, m, 'brasas', hj.x, hj.y, hj.r, hj.kd);
        D!.efecto(j, 'explosion_fuego', hj.x, hj.y, 0, 0.7); D!.particulas(j, hj.x, hj.y, 8, 'brasa', '#ff8030', 1.3, 18); D!.sonar(j, 'jefe_brasa_cae', hj.x, hj.y, 0.6); j.sacudida = Math.max(j.sacudida, 0.12);
      }
    } else if (hj.k === 'acecho') {
      // la sombra que camina: va hacia el héroe a su paso (más lento que él) y quema lo que pisa cada `tick`
      const h = j.heroe, d = dist(hj.x, hj.y, h.x, h.y), v = hj.hecho ? 0 : (hj.vel ?? 1.4) * dt;
      if (d > 0.05) { const nx = hj.x + ((h.x - hj.x) / d) * Math.min(v, d), ny = hj.y + ((h.y - hj.y) / d) * Math.min(v, d); if (pasable(j.zona, nx, ny)) { hj.x = nx; hj.y = ny; } else if (pasable(j.zona, nx, hj.y)) hj.x = nx; else if (pasable(j.zona, hj.x, ny)) hj.y = ny; }
      // cuando alcanza al héroe lo agarra una vez y se hunde en el piso (vuelve a salir del jefe al rato): se esquiva rodeándola
      if (!hj.hecho && hj.t > hj.aviso && d < hj.r * 0.75 + h.radio * 0.5) {
        hj.hecho = true; hj.dur = hj.t + 0.5; pegaDisco(j, m, 'acecho', hj.x, hj.y, hj.r, hj.kd);
        D!.particulas(j, hj.x, hj.y, 12, 'humo', '#2a1838', 1.1, 14); D!.particulas(j, hj.x, hj.y, 5, 'chispa', '#b890ff', 1, 16); D!.sonar(j, 'jefe_sombra', hj.x, hj.y, 0.7);
      }
    } else {
      hj.prox -= dt;
      if (hj.prox <= 0 && hj.t < hj.dur) { hj.prox = hj.tick; pegaDisco(j, m, 'charco', hj.x, hj.y, hj.r, hj.kd); if (R() < 0.6) D!.particulas(j, hj.x + entre(-hj.r, hj.r), hj.y + entre(-hj.r, hj.r), 1, 'brasa', '#ff7020', 0.7, 6); }
    }
  }
  e.hijos = e.hijos.filter((hj) => hj.k === 'sombra' ? hj.t < hj.aviso + 0.6 : hj.t < hj.dur + 0.4);
  // el humo del incensario: cuando el héroe está dentro no ve bien y los números se esconden
  let ciego = false;
  for (const hu of e.humos) { hu.t += dt; if (dist(j.heroe.x, j.heroe.y, hu.x, hu.y) < hu.r + 0.4 && hu.t < hu.dur) ciego = true; }
  e.humos = e.humos.filter((hu) => hu.t < hu.dur + 0.8);
  (j as any).kitCiego = ciego;
}
/** Las brasas del techo: tres a cinco sombras a la vez, una sobre el héroe, el resto alrededor. */
function brasasDelTecho(j: Juego, m: Monstruo, e: Estado, dt: number) {
  if (!e.k.techo || e.fase < 1 || e.trans) return;
  e.techoCd -= dt; if (e.techoCd > 0) return;
  e.techoCd = e.fase === 1 ? 3 : 4;
  const h = j.heroe, n = e.fase === 1 ? 3 + (R() < 0.5 ? 1 : 0) : 4 + (R() < 0.5 ? 1 : 0), pts: [number, number][] = [];
  pts.push([h.x + entre(-0.4, 0.4), h.y + entre(-0.4, 0.4)]);
  for (let i = 0, t = 0; pts.length < n && t < 40; t++) {
    const a = R() * TAU, r = entre(1.8, 5), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r;
    if (!pasable(j.zona, x, y) || pts.some((p) => dist(p[0], p[1], x, y) < 1.9) || dist(x, y, e.pozo[0], e.pozo[1]) < 1.2) continue; void i;
    pts.push([x, y]);
  }
  for (const [x, y] of pts) e.hijos.push({ k: 'sombra', x, y, r: 1.1, t: 0, aviso: 1.15, dur: 0, tick: 0, prox: 0, kd: KD.brasa });
  D!.sonar(j, 'jefe_brasas_aviso', h.x, h.y, 0.55);
}

function empezarTransicion(j: Juego, m: Monstruo, e: Estado) {
  const f = e.k.fases[e.fase + 1]!;
  e.trans = { t: 0, dur: f.dur, f }; e.hijos.length = 0; e.humos.length = 0; (j as any).kitCiego = false;
  m.acc = 'especial' as any; m.t = 0; m.dur = 1.2; (m as any).alto = 0;
  e.banner = { txt: f.banner ?? f.nombre, t: 0, dur: Math.max(2.4, f.dur + 0.4) };
  if (f.sonido) D!.sonar(j, f.sonido, m.x, m.y, 1);
  D!.efecto(j, 'grito_guerra', m.x, m.y, 0, 2.2); j.sacudida = Math.max(j.sacudida, 0.9);
  const tc = e.k.trans;
  if (tc) for (const col of tc.colores) D!.particulas(j, m.x, m.y, Math.ceil(24 / tc.colores.length), tc.tipo ?? 'brasa', col, 2, 14);
  else D!.particulas(j, m.x, m.y, 24, 'brasa', '#ff8030', 2, 14);
  D!.msg(j, f.banner ?? f.nombre, tc?.msg ?? '#ff9a50');
}
function terminarTransicion(j: Juego, m: Monstruo, e: Estado) {
  const f = e.trans!.f; e.trans = null; e.fase++; m.fase = e.fase; e.tFase = 0; e.hueco = 0.8; // (m.fase: el filo rojo de la furia y la barra del jefe la leen)
  for (const a of e.k.ataques) if (a.fases.includes(e.fase)) e.cd[a.id] = a.cd0 + R();
  f.alEntrar?.(j, m, e); m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.6);
}
function empezarAtaque(j: Juego, m: Monstruo, e: Estado, def: AtaqueDef) {
  const a: Ataque = { def, fase: 'aviso', t: 0, aviso: def.aviso, accion: def.accion, recupera: def.recupera, marcas: [], d: {} };
  e.at = a; e.ult = def.id; e.cd[def.id] = 1e9;
  const q = def.acerca?.(j, m, e); if (q) { a.fase = 'ir'; a.d.q = q; return; }
  empezarAviso(j, m, e, a);
}
function empezarAviso(j: Juego, m: Monstruo, e: Estado, a: Ataque) {
  const def = a.def; a.fase = 'aviso'; a.t = 0; def.arma(j, m, e, a);
  m.acc = def.anim as any; m.t = 0; m.dur = def.anim === 'especial' ? 1.1 : a.aviso / 0.5; m.golpeo = true; m.camino = null;
  D!.sonar(j, def.sonidoAviso, m.x, m.y, 0.85);
}
function avanzarAtaque(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const a = e.at!, def = a.def, h = j.heroe;
  a.t += dt;
  if (a.fase === 'ir') {
    const q = a.d.q as [number, number];
    if (dist(m.x, m.y, q[0], q[1]) < 0.7 || a.t > 3) { empezarAviso(j, m, e, a); return; }
    D!.mover(j, m, q[0], q[1], m.vel * 1.5, dt); m.acc = 'caminar'; return;
  }
  // mira al héroe mientras prepara (el cuerpo se prepara de frente)
  if (a.fase === 'aviso' || a.fase === 'accion') D!.girar(m, h.x - m.x, h.y - m.y, dt);
  if (def.anim === 'especial') { if (m.t >= m.dur) m.t = 0; }
  if (a.fase === 'aviso') {
    def.avisa?.(j, m, e, a, dt);
    m.destello = Math.max(m.destello, a.t > a.aviso * 0.8 ? 0.05 : 0);
    if (def.corta?.(j, m, e, a) || a.d.parado) { def.alCortar?.(j, m, e, a); a.fase = 'recupera'; a.t = 0; (m as any).vulCortado = true; return; }
    if (a.t >= a.aviso) { a.fase = 'accion'; a.t = 0; def.alEmpezar?.(j, m, e, a); if (def.anim === 'lanzar' || def.anim === 'atacar') { m.acc = def.anim as any; m.t = Math.max(m.t, m.dur * 0.5); } }
    return;
  }
  if (a.fase === 'accion') {
    def.enAccion?.(j, m, e, a, dt);
    if (a.t >= a.accion) {
      a.fase = 'recupera'; a.t = 0; def.alTerminar?.(j, m, e, a);
      if (def.vulnerable) { e.vul = def.vulnerable; e.vulK = def.vulK ?? 1.5; a.recupera = Math.max(a.recupera, def.vulnerable); }
    }
    return;
  }
  // recupera: queda vulnerable (de rodillas si lo pide) y después otra vez a pelear
  if (def.rodillas || a.d.cortado) { m.acc = 'herido'; m.dur = 0.8; m.t = 0.35; } else if (m.acc !== 'quieto' && (m.acc === 'atacar' || m.acc === 'lanzar') && m.t >= m.dur) { m.acc = 'quieto'; m.t = 0; }
  if (a.t >= a.recupera) {
    e.at = null; e.cd[def.id] = def.cd(e.fase); e.hueco = e.k.hueco; m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.5); (m as any).alto = 0;
  }
}

/** El paso de cada cuadro del jefe con kit (antes de sus maniobras de siempre): devuelve true si él se ocupó del cuadro. */
export function kitPaso(j: Juego, m: Monstruo, dt: number): boolean {
  const k = kitDe(m); if (!k || !D) return false;
  if (m.estado !== 'perseguir') return false;
  let e = estadoDe(m); if (!e) e = iniciar(j, m, k);
  if (j.heroe.muerto) { limpiar(j, m, e); return false; }
  if (j.t - ((m as any).armando ?? -9) < 0.25 && j.t >= (m as any).armando) { m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.35); return true; } // (Aun-Saar se está armando, render/aun_escena.ts: los pedazos suben y recién después pelea)
  e.t += dt; e.tFase += dt;
  if (e.vul > 0) e.vul = Math.max(0, e.vul - dt);
  if (e.k.manto) { if (e.manto > 0) e.manto -= dt; if (e.mantoRef > 0) e.mantoRef -= dt; } // (el aguante de los otros cuatro: el letrero como mucho cada 2,5 s)
  else if (e.manto > 0) { e.manto -= dt; if (e.manto <= 0) e.mantoRef = 1.5; } else if (e.mantoRef > 0) e.mantoRef -= dt;
  if (e.apaga) for (const [x, y] of e.humean) if (R() < dt * 1.6) D.particulas(j, x, y, 1, 'humo', '#7a746a', 0.5, 34);
  if (e.banner) { e.banner.t += dt; if (e.banner.t > e.banner.dur) e.banner = null; }
  // la arena que cambia: la luz de la sala baja y el pozo se abre
  const luzMeta = e.trans ? e.trans.f.luz ?? 1 : e.k.fases[e.fase]?.luz ?? 1;
  e.luz += (luzMeta - e.luz) * Math.min(1, dt * 1.4);
  e.pozoK = !e.k.pozo ? 0 : e.fase >= 1 ? 1 : e.trans ? Math.min(1, e.trans.t / Math.max(0.5, e.trans.dur)) : 0;
  avanzarHijos(j, m, e, dt);
  brasasDelTecho(j, m, e, dt);
  e.k.paso?.(j, m, e, dt);
  if (!e.trans && !e.at && e.fase + 1 < e.k.fases.length && m.vida < m.vidaMax * e.k.fases[e.fase + 1]!.entra && e.tFase > 3) empezarTransicion(j, m, e);
  if (e.trans) {
    e.trans.t += dt; m.acc = 'especial' as any; if (m.t >= m.dur) m.t = 0; D!.girar(m, j.heroe.x - m.x, j.heroe.y - m.y, dt);
    if (R() < dt * 16) { const tc = e.k.trans; D!.particulas(j, m.x + entre(-1, 1), m.y + entre(-1, 1), 1, tc?.tipo ?? 'brasa', tc ? tc.colores[Math.floor(R() * tc.colores.length)]! : '#ff8030', 0.8, 20); }
    if (e.trans.t >= e.trans.dur) terminarTransicion(j, m, e);
    return true;
  }
  if (e.at) { avanzarAtaque(j, m, e, dt); return true; }
  return false;
}
/** Elige el ataque que sigue (si ya puede) y si no deja que pelee como siempre. Devuelve true: el jefe con kit no usa las maniobras de siempre. */
export function kitDecide(j: Juego, m: Monstruo, dt: number, lento: number): boolean {
  const k = kitDe(m); const e = estadoDe(m); if (!k || !e || !D) return false;
  const obj = m.objetivo && !m.objetivo.muerto ? m.objetivo : j.heroe;
  if (dist(m.x, m.y, j.heroe.x, j.heroe.y) < 14) { if (!j.jefe || j.jefe.muerto) j.jefe = m; D.presentar(j, m); }
  for (const id of Object.keys(e.cd)) if (e.cd[id]! < 1e8) e.cd[id] = Math.max(0, e.cd[id]! - dt);
  e.hueco -= dt;
  // (pruebas, jefes flojo 18 dic: `__forzarAtaque = 'id'` hace salir ese ataque en cuanto el jefe puede, aunque su `cuando` no se cumpla
  //  (el barro de la Madre pide más de 2,2 casillas y ella se pegaba al héroe: t3530 fallaba según el azar). Se borra solo al salir)
  if (G.__forzarAtaque && !e.at && !e.trans) {
    const def = k.ataques.find((a) => a.id === G.__forzarAtaque && a.fases.includes(e.fase));
    if (def) { G.__forzarAtaque = null; empezarAtaque(j, m, e, def); return true; }
  }
  if (e.hueco <= 0 && !e.at && !e.trans) {
    const ok = k.ataques.filter((a) => a.fases.includes(e.fase) && e.cd[a.id]! <= 0 && (a.cuando?.(j, m, e) ?? true));
    if (ok.length) {
      const top = Math.max(...ok.map((a) => a.prioridad ?? 0));
      let pool = ok.filter((a) => (a.prioridad ?? 0) >= top - 1); if (pool.length > 1) pool = pool.filter((a) => a.id !== e.ult);
      empezarAtaque(j, m, e, pool[Math.floor(R() * pool.length)]!);
      return true;
    }
  }
  D.pelear(j, m, obj, dt, lento);
  return true;
}
/** Un jefe con kit no llama la escolta de siempre (el kit trae a sus hermanas). */
export const kitSinEscolta = (m: Monstruo): boolean => { const k = kitDe(m); return !!k && !k.escolta; };

// ------------------------------------------------------------------ para las pruebas (t3500): a dónde sale el que esquiva
export function peligroKit(j: Juego, h: Ent): [number, number] | null {
  if (!D) return null;
  for (const m of j.monstruos) {
    const e = estadoDe(m); if (!e || m.muerto) continue;
    const a = e.at;
    if (a && (a.fase === 'aviso' || a.fase === 'accion')) {
      if (a.def.fuga) { const q = a.def.fuga(j, m, e, a, h); if (q) return q; }
      else for (const mk of a.marcas) if (mk.f === 'disco' && !mk.seguro && !mk.hecho && mk.est !== 'nova') {
        const d = dist(h.x, h.y, mk.x, mk.y); if (d > mk.r + 0.4) continue;
        const an = d > 0.05 ? Math.atan2(h.y - mk.y, h.x - mk.x) : R() * TAU; return [mk.x + Math.cos(an) * (mk.r + 1.5), mk.y + Math.sin(an) * (mk.r + 1.5)];
      }
    }
    for (const hj of e.hijos) {
      if ((hj.k === 'sombra' && hj.hecho) || (hj.k === 'acecho' && hj.hecho) || (hj.k === 'charco' && hj.t > hj.dur)) continue;
      const d = dist(h.x, h.y, hj.x, hj.y); if (d > hj.r + 0.4) continue;
      const an = d > 0.05 ? Math.atan2(h.y - hj.y, h.x - hj.x) : R() * TAU; return [hj.x + Math.cos(an) * (hj.r + 1.5), hj.y + Math.sin(an) * (hj.r + 1.5)];
    }
    if (e.k.meta) { const q = e.k.meta(j, m, e, h); if (q) return q; }
  }
  return null;
}
