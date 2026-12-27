// El director de tomas: las cinemáticas de cierre de acto hechas con el mismo arte con que se juega (Rick, 23 nov 2026:
// "están muy flojas", eran diapositivas 3D con zoom). Un guion por acto (ui/cine_acto1.ts...) es una lista de tomas como
// datos: la zona real (generada con la semilla con que el héroe la jugó), el ancla dentro de ella, la cámara por claves
// con su curva y su acercamiento a puntos enteros, los actores (el héroe con su equipo, Thor, monstruos y jefes con sus
// animaciones horneadas, la muerte de 22 o 29 cuadros incluida) con sus recorridos, la brasa que vuela, luces, textos,
// sonidos y fundidos. Cada toma puede traer además su `paso` (lo que no cabe en claves: sangre que se abre, chispas, el
// golpe de cámara) y su `pantalla` (lo que va sobre la imagen: un primer plano, el cartel del acto).
//
// Todo lo que se ve sale de lo que ya pinta el juego: dibujarMundo con un Juego propio de la película (no toca el de la
// partida), la luz de luces.ts con las luces de la toma, el clima, la niebla, los fuegos y la oscuridad de la zona. Nada se
// guarda. Se evalúa por tiempo (las posiciones y las animaciones salen del instante, así se puede saltar a cualquier
// segundo para las pruebas: `__cineT`); lo que vuela suelto (chispas, partículas) se integra cuadro a cuadro.
import { vesperioPropio } from '../datos/vesperio';
import { ctx, W, H, E, RES, ZM, ALTO_HUD, enMundoA, MW, MH, pasoVista } from '../nucleo/lienzo';
import { dibujarMundo, camCine, aPant, cam } from '../render/escena';
import { crearJuego, crearMonstruo, spriteThor, aspectoThor, particulas as soltarParticulas, type Juego, type Monstruo, type Dir, DIR_VEC } from '../juego/mundo';
import { generarZona, type Zona } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import { MONSTRUOS } from '../datos/monstruos';
import { nuevoHeroe, type DatosHeroe } from '../juego/heroe';
import { hist } from '../juego/historia';
import { hashTxt } from '../nucleo/azar';
import { manifiesto, atlasDe, clavesCon, asegurar, atlasListo, tenerAMano, traerSinAbrir, faltantes, relDe, relBajando } from '../motor/assets';
import { lab } from '../render/luz_gpu';
import { memoriaJusta } from '../motor/memoria_tactil';
import { esperarAun, aunListo } from '../render/aun_vivo';
import { Sonido } from '../audio/sonido';
import { IDI, T } from './comun';
import { textoGotico, medirGotico } from './texto_gotico';
import type { TonoGotico } from './letra_gotica';
import { dibujarBrasa, reiniciarBrasa, type EstadoBrasa } from '../render/brasa_cine';
import { soltarLenguas } from '../render/fuego';
import { acc } from '../nucleo/accesible';
import { capturarCorte, dibujarCorte, hayCorte, soltarCorte } from './cortes';
import { adelantarCuadro } from './cuadro_vivo';
import { adelantarSuelo, sueloNuevo } from '../render/suelo_vivo';
import { sangreCuadro } from '../render/sangre_suelo';
import { k16De } from '../render/giro_vista';
import * as Pintor from '../motor/pintor';
import { objetoMeta, dibujarTenido, conLaminas, laminaExtra } from '../motor/assets';
import { claveAtlas } from '../render/lumbre_viva';
import { claveSombra } from '../render/capa_sombras';

// ------------------------------------------------------------------ el guion
export type Curva = 'suave' | 'lineal' | 'entra' | 'sale' | 'corte';
/** La cámara: el punto (x, y) relativo al ancla de la toma, en casillas; `alt` sube la mira en puntos del dibujo; `zoom` es cuántas veces la vista de siempre (se redondea a puntos enteros del aparato y no se interpola: cambia en seco en su clave); `fx`, `fy` dónde cae el punto en la pantalla. */
export interface CamClave { t: number; x: number; y: number; alt?: number; zoom?: number; fx?: number; fy?: number; c?: Curva }
export type AccActor = 'quieto' | 'caminar' | 'correr' | 'atacar' | 'lanzar' | 'herido' | 'morir' | 'especial';
/** Una clave de un actor: dónde está a ese segundo (si se da), qué hace desde ahí (`acc`) y a qué ritmo corre su animación (`ritmo`, 1 el del juego), hacia dónde mira (`dir`, o `mira` un punto) y su alfa. */
export interface ActorClave { t: number; x?: number; y?: number; acc?: AccActor; dur?: number; ritmo?: number; bucle?: boolean; dir?: Dir; mira?: [number, number]; alfa?: number; c?: Curva }
export interface Actor { id: string; tipo: 'heroe' | 'thor' | 'mon' | 'sprite'; mon?: string; /** 'sprite': un cuerpo horneado cualquiera (la gente del campamento, que no son monstruos). */ sprite?: string; claves: ActorClave[]; /** Sin el tinte de su ficha (Vesperio pálido): lo pinta la luz de la toma. */ sinTinte?: boolean; /** Un tinte propio (la sombra que le baja lo pálido), con su fuerza. */ sombra?: [string, number] }
/**
 * La luz de cine: todo se hunde (`hundir`, 0 a 1) menos un pozo de luz sobre lo que importa (un actor por su id, la brasa o
 * un punto relativo al ancla), a `z` puntos del dibujo sobre el piso y de radio `r` puntos del dibujo.
 */
export interface Foco { de: string | [number, number]; z?: number; r: number; k?: number }
/**
 * El primer término: algo cerca de la cámara que pasa por delante (una columna, una lápida, ramas), en silueta casi negra,
 * más grande que el mundo (a puntos más gruesos: está más cerca) y que corre más que la cámara (`par`). `fx`, `fy` es dónde
 * caen sus pies en la pantalla al empezar la toma (fracción del ancho y el alto). `id` es una pieza del catálogo
 * ('id|variante') o una función que la elige entre lo que hay en la zona.
 */
export interface PrimerTermino { id: string | ((z: Zona) => string | null); fx: number; fy: number; par?: number; mas?: number; alfa?: number; espejo?: boolean; canto?: string }
/** La brasa: dónde va (relativo al ancla), su altura sobre el piso en puntos del dibujo, su fuerza (0 a 1) y su tamaño. */
export interface BrasaClave { t: number; x?: number; y?: number; z?: number; k?: number; tam?: number; c?: Curva }
export interface LuzClave { t: number; x?: number; y?: number; z?: number; r?: number; k?: number; c?: Curva }
export interface LuzToma { id: string; color: [number, number, number]; claves: LuzClave[]; sombra?: boolean; titila?: number }
/** Un texto: aparece en t0, se va en t1. `voz` es quien habla (va en su color y entre comillas latinas). */
export interface Texto { t0: number; t1: number; es: string; en: string; tono?: TonoGotico; voz?: boolean; arriba?: boolean }
/** `desde`: la pista grabada ya viene sonando de la toma de antes; si se cortó (pasaron la toma con un toque), entra en ese segundo suyo. */
export interface SonidoToma { t: number; id: string; vol?: number; tono?: number; cine?: boolean; desde?: number }
export interface Toma {
  id: string; dur: number;
  /** La zona (id de ZONAS). Sin zona la toma no pinta mundo (un primer plano o un cartel, con su `pantalla`). */
  zona?: string;
  /** Piezas que la toma pone en la zona (`id|v`): se bajan con lo demás. */
  objetos?: string[];
  /** Cuerpos que la toma pinta a mano, fuera de sus actores (claves del manifiesto, `sprite/acción/rumbo`): se piden con lo suyo. */
  cuerpos?: string[];
  /** Lo que la toma decide mirando la zona (para qué lado va), antes de pedir lo que pinta y al montarla: puede cambiar su cámara y sus actores. */
  acomoda?: (z: Zona, ax: number, ay: number) => void;
  /** El ancla dentro de la zona (casillas): todo lo de la toma es relativo a ella. */
  ancla?: (z: Zona) => [number, number];
  cam?: CamClave[];
  actores?: Actor[];
  brasa?: BrasaClave[];
  luces?: LuzToma[];
  textos?: Texto[];
  sonidos?: SonidoToma[];
  /** Fundido de entrada y de salida (segundos), a negro o al color. */
  entra?: number; sale?: number; colorEntra?: string; colorSale?: string;
  /** Oscuridad de la zona en esta toma (la de la zona si no). */
  oscuridad?: number;
  /** Sacudidas de cámara: [t, dur, fuerza en puntos]. */
  temblores?: [number, number, number][];
  /** La luz de cine de la toma (ver Foco) y cuánto se hunde lo demás. */
  focos?: Foco[]; hundir?: number;
  primer?: PrimerTermino[];
  /** Se llama una vez al montar la toma (sacar lo que tapa, preparar lo que se va a pintar). */
  preparar?: (e: EstadoToma) => void;
  /** Si devuelve true al llegar, la toma no se ve (lo que necesita no está pintado): la película sigue con la siguiente. */
  omitir?: (e: EstadoToma) => boolean;
  /** Efectos de clima que esta toma no lleva (p. ej. 'fx_luciernagas'). Las criaturas de ambiente (fuegos fatuos, murciélagos) nunca van: salen al azar. */
  sinClima?: string[];
  /** Sin la neblina baja de la zona (los jirones del aire): en un plano cerrado lavaba la figura. */
  sinBruma?: boolean;
  /** Cuánto filo de luz llevan los cuerpos (1 el del juego): de cerca, con una luz al lado, recortaba la silueta entera. */
  filo?: number;
  /** Lo que no cabe en claves: se llama cada cuadro con el estado de la toma. */
  paso?: (e: EstadoToma, tl: number, dt: number) => void;
  /** Cuánto alumbra la brasa el mundo en esta toma (1 la de siempre): junto a una cara pálida la tiñe de rosado. */
  luzBrasa?: number;
  /** Cuánto alumbran los fuegos y faroles de la zona (1 lo de siempre): un farol tibio al lado tiñe de rosado lo pálido. */
  lucesZona?: number;
  /** La película se queda quieta al final de esta toma hasta que main.ts la suelta (la elección de la revelación, ver `pausaEn`). */
  pausa?: boolean;
  /** Lo plano del piso de la toma (huellas): se pinta con las manchas, debajo de todo lo que está de pie. */
  suelo?: (e: EstadoToma, tl: number, dt: number) => void;
  /** Lo que se dibuja dentro del pase del mundo, después de él (en puntos del dibujo: `aPant` vale). */
  mundo?: (e: EstadoToma, tl: number, dt: number) => void;
  /** Lo que se dibuja encima del mundo, ya en la pantalla (o en vez del mundo, si la toma no tiene zona). */
  pantalla?: (e: EstadoToma, tl: number, dt: number) => void;
  /** La antorcha del héroe como en el juego (la llegada al campamento: el corte al juego no cambia la luz). */
  antorcha?: boolean;
  /**
   * Los últimos `alJuego` segundos de la toma las franjas y la viñeta se van (la película termina en lo que ve el juego: la
   * llegada al campamento). Con `zoom: 0` en la cámara el acercamiento es el de la vista del jugador.
   */
  alJuego?: number;
  /** El cuadro vivo de la toma (ui/cuadro_vivo.ts), o cuál según el héroe. */
  cuadro?: string | ((d: DatosHeroe) => string);
  /** Cómo se entra desde la toma anterior en vez del fundido a negro: se funde con ella, la quema o la quiebra como un vidrio (ui/cortes.ts), en `t` segundos. */
  corte?: { como: 'funde' | 'quema' | 'vidrio'; t: number };
  /** Un clic o una tecla (no Esc) pasan a la toma siguiente en vez de saltar la película (las láminas del prólogo de la intro). */
  clicPasa?: boolean;
}
export interface Guion {
  id: string; acto: number; tomas: Toma[]; musica?: string;
  /** No espera al pintor del héroe (la llegada: el héroe sale recién en la última toma, y mientras tanto se pinta). */
  sinEsperarPintor?: boolean;
  /** Lo propio que se pide al empezar a prepararla (los cuadros vivos). */
  prepara?: (d: DatosHeroe) => void;
  /** Lo propio que tiene que estar antes de arrancar (las pinturas del prólogo, los cuadros). */
  espera?: () => boolean;
  /** Al terminar o saltarla: suelta lo propio. */
  alTerminar?: () => void;
  /** Envuelve la pregunta de si una toma se omite cuando la película llega a ella: lo que se conteste ahí queda (qué tomas van en 3D, ui/escenas3d/toma.ts). Las demás veces que se pregunta es solo para adelantar trabajo. */
  alLlegar?: (tm: Toma, pregunta: () => boolean) => boolean;
  /** Una vez por cuadro, ya pintada la toma `tm`: ir haciendo de a poco lo que las que siguen necesitan la primera vez (armar los cuerpos 3D). */
  adelanta?: (tm: Toma, sigue: Toma[], d: DatosHeroe) => void;
}

// ------------------------------------------------------------------ el estado
export interface EstadoToma {
  toma: Toma; j: Juego | null; z: Zona | null; ax: number; ay: number;
  actores: Map<string, Monstruo | Juego['heroe']>;
  brasa: EstadoBrasa;
  /** Lo que la toma quiere guardar entre cuadros (su `paso`). */
  mem: Record<string, any>;
  heroe: DatosHeroe;
}
interface Escena { z: Zona; j: Juego }
let guionVivo: Guion | null = null, heroeVivo: DatosHeroe | null = null;
const escenas = new Map<string, Escena>();
const omitidas = new Set<number>(), evaluadas = new Set<number>();
let listo = false, cargando = false, tomaViva = -1, estado: EstadoToma | null = null, tAnt = -1;
const sonados = new Set<string>();

/** El héroe de muestra (sin partida: desde el menú o una prueba). */
export function heroeMuestra(): DatosHeroe {
  // (las pruebas: `__muestraCine = { clase, genero, id, decide: { brasa, vigdis, corona } }`)
  const q = (window as any).__muestraCine ?? {}, d = nuevoHeroe(q.clase || 'templario', 'Muestra'); (d as any).id = q.id || 'muestra_cine'; d.nivel = 14; if (q.genero) (d as any).aspecto = { ...((d as any).aspecto ?? {}), genero: q.genero };
  if (q.decide) { const { brasa, ...r } = q.decide, h = hist(d) as any; if (brasa) h.finalElegido = brasa; if (Object.keys(r).length) h.decisiones = { ...(h.decisiones ?? {}), ...r }; } return d;
}
/** La semilla con que el héroe ve esa zona (la misma que en entrarZona). */
const semillaDe = (d: DatosHeroe, zid: string) => (hashTxt(d.id + zid) % 100000) + (hashTxt(zid + d.id + (d.ciclo ?? 0)) % 1000);

/** Lo que hay que bajar para una zona y sus cuerpos (`poses`: de cada uno solo las acciones y los rumbos que se le ven, ver `posesDe`; los jefes van en atlas por rumbo, motor/cuerpos_grandes.ts). */
function atlasDeEscena(z: Zona, poses: ['m' | 'h', string][], extra: string[] = []): Set<string> {
  const m: any = manifiesto(), s = new Set<string>();
  const ids = new Set<string>(extra);
  for (const o of z.objetos) { ids.add(`${o.id}|${o.v}`); ids.add(claveAtlas(o)); const som = claveSombra(o); if (som) ids.add(som); } // (de lo que arde, el dibujo sin su llama)
  for (const sa of z.salidas) for (const o of sa.piezas ?? []) ids.add(`${o.id}|${o.v}`);
  if (conLaminas()) { for (const k of Object.keys(m.o ?? {})) if (k.startsWith('gore_') && !k.startsWith('gore_pared')) ids.add(k); for (const a of laminaExtra('cine~' + z.id, ids)) s.add(a); } else for (const k of ids) for (const e of m.o?.[k]?.f ?? []) s.add(e[0]); // (las piezas del mapa van en láminas, motor/assets.ts)
  for (const a of atlasDe('p', Object.keys(m.p ?? {}))) s.add(a);
  for (const a of atlasDe('w', Object.keys(m.w ?? {}))) s.add(a);
  for (const [c, k] of poses) for (const e of m[c]?.[k] ?? []) s.add(e[0]);
  if (!conLaminas()) for (const k of Object.keys(m.o ?? {})) if (k.startsWith('gore_') && !k.startsWith('gore_pared')) for (const e of m.o[k].f) s.add(e[0]);
  return s;
}
const spriteDe = (a: Actor, d: DatosHeroe) => a.tipo === 'thor' ? spriteThor(aspectoThor(d)).sprite : a.tipo === 'mon' ? MONSTRUOS[a.mon!]?.sprite : a.tipo === 'sprite' ? a.sprite! : null;

/**
 * Prepara una película: genera sus zonas (de a una, sin trabar el cuadro) y baja lo que pinta. Se puede llamar de antemano
 * (al caer el jefe) y otra vez al empezar: no repite lo hecho.
 */
export function prepararPelicula(g: Guion, d: DatosHeroe) {
  if (guionVivo === g && heroeVivo?.id === d.id && (listo || cargando)) return;
  Sonido.prepararCine([...new Set(g.tomas.flatMap((t) => (t.sonidos ?? []).filter((q) => (q as any).cine).map((q) => q.id as string)))]);
  Sonido.preparar([...new Set(g.tomas.flatMap((t) => (t.sonidos ?? []).filter((q) => !q.cine).map((q) => q.id)))]);
  guionVivo = g; heroeVivo = d; g.prepara?.(d); listo = false; cargando = true; tPide = performance.now(); omitidas.clear(); evaluadas.clear(); escenas.clear(); deToma.clear(); anclas.clear(); tPiso = 0; tibio = 0; letras = null; tomaViva = -1; estado = null;
  const zonas = [...new Set(g.tomas.map((t) => t.zona).filter(Boolean) as string[])];
  const extra = new Map<string, string[]>();
  for (const t of g.tomas) if (t.zona && t.objetos) extra.set(t.zona, [...(extra.get(t.zona) ?? []), ...t.objetos]);
  const yo = g;
  (async () => {
    const todo = new Set<string>();
    if (g.tomas.some((t) => t.zona && t.actores?.some((a) => spriteDe(a, d) === 'jefe_aun_saar'))) await esperarAun(9000); // (Aun-Saar es un cuerpo en vivo: se calienta antes de arrancar y sus cuadros horneados no se bajan, ver `posesDe`)
    for (const id of zonas) {
      await new Promise((r) => setTimeout(r, 0));
      if (guionVivo !== yo) return;
      const z = generarZona(ZONAS[id], semillaDe(d, id));
      z.explorado.fill(1);
      const j = crearJuego(JSON.parse(JSON.stringify(d)), IDI);
      j.zona = z; (j as any).sinAntorcha = true; (j as any).lucesCine = [];
      j.heroe.x = -500; j.heroe.y = -500;
      escenas.set(id, { z, j });
      for (const a of atlasDeEscena(z, g.tomas.flatMap((tm, k) => (tm.zona === id ? posesDe(tm, anclaDe(g, k, z), d) : [])), extra.get(id))) todo.add(a);
    }
    // (con los retratos del primer plano)
    for (const a of atlasDe('r' as any, clavesCon('r' as any, `${d.clase}/`))) todo.add(a);
    // (24 dic 2026, teléfono: abrir todo de una eran 500 a 700 MB de imágenes justo al caer el jefe, y con menos que eso Safari cierra la página. Se abre lo de los primeros 8 s, lo demás baja al caché
    //  sin abrirse y cada toma abre lo suyo 7 s antes, ver `aMano`. `__peliTodoDeUna` lo de antes)
    const w = window as any, ya = new Set<string>(), luego = new Set<string>(); let t = 0; if (!w.__sinAdelanto) g.tomas.forEach((q, k) => { if (omite(q, d)) return; if (q.zona) for (const a of pintaDe(g, k, d)) (t < 8 ? ya : luego).add(a); t += q.dur; });
    if (memoriaJusta() && !w.__peliTodoDeUna && !w.__sinAdelanto) {
      if (sueloNuevo()) for (const a of atlasDe('p', Object.keys((manifiesto() as any).p ?? {}))) todo.delete(a);
      await asegurar(ya); void traerSinAbrir(new Set([...luego, ...todo]), () => guionVivo === yo);
    } else await asegurar(new Set([...ya, ...luego, ...todo]));
    relieves(ya);
    if (guionVivo === yo) { listo = true; cargando = false; }
  })().catch(() => { cargando = false; listo = true; });
}
let tPide = 0;
// ------------------------------------------------------------------ (24 dic 2026) lo que la toma que sigue va a pintar, a mano
/**
 * En el teléfono el cuidado de la memoria suelta los dibujos que llevan 4 s sin verse (main.ts, `cuidarMemoria`), y entre dos tomas del motor pasan más: la que seguía arrancaba con el piso
 * pelado y las casas le aparecían de a una. Aquí se guarda qué pinta cada toma del motor y se vuelve a pedir 7 s antes. Solo lo suyo, que la memoria del teléfono es poca: las piezas que caen en
 * alguna de sus vistas (con el tamaño de su dibujo), las que ella pone, y de cada cuerpo lo que hace en la toma.
 */
const deToma = new Map<number, Set<string>>(), anclas = new Map<number, [number, number]>(); let aManoT = 0, sinBrasa: EstadoToma['brasa'] | null = null;
const anclaDe = (g: Guion, k: number, z: Zona): [number, number] => { let a = anclas.get(k); if (!a) { anclas.set(k, (a = g.tomas[k].ancla?.(z) ?? [0, 0])); g.tomas[k].acomoda?.(z, a[0], a[1]); } return a; };
/** La vista de una toma del motor en el segundo `t`: dónde cae la celda (0, 0) en el mundo que se ve y cuánto mundo entra (la misma cuenta de `camCine` en escena.ts, sin el temblor ni la respiración). */
function vistaEn(tm: Toma, [ax, ay]: [number, number], t: number): [number, number, number, number] {
  const cl = tm.cam ?? [{ t: 0, x: 0, y: 0 }], de = (f: (q: CamClave) => number | undefined, si: number) => entre(cl, t, f) ?? si, zk = ultima(cl, t, (q) => q.zoom)?.zoom ?? 1;
  const zm = Math.max(1, Math.round(zk <= 0 ? ZM * RES : (zk * H * RES) / 640)) / RES, w = Math.ceil(W / zm), h = Math.ceil(H / zm), x = ax + de((q) => q.x, 0), y = ay + de((q) => q.y, 0);
  return [w * de((q) => q.fx, 0.5) - (x - y) * 16, h * (zk <= 0 ? 0.5 - ALTO_HUD / (2 * zm * h) : de((q) => q.fy, 0.5)) - (x + y) * 8 + de((q) => q.alt, 0), w, h];
}
/**
 * Lo que hace cada cuerpo de la toma y hacia dónde mira, como claves del manifiesto: un jefe del B pesa de 100 a 200 MB por acción con sus ocho rumbos, y en una toma se le ven uno o dos. Sale de mover
 * a los actores de mentira por toda la toma (`moverActores`, lo mismo que se va a ver). El que gira pasa por los rumbos de en medio (render/giro_vista.ts), caminando también por los finos.
 */
const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'], SUPLE: Record<string, string> = { correr: 'caminar', lanzar: 'atacar' }; // (sin cuadros de una acción van los de la otra, como `framesMonstruo`)
function posesDe(tm: Toma, [ax, ay]: [number, number], d: DatosHeroe): ['m' | 'h', string][] {
  const as = (tm.actores ?? []).map((a) => ({ id: a.id, h: a.tipo === 'heroe', sp: a.tipo === 'heroe' ? d.clase as string : spriteDe(a, d), acc: new Set<string>(['quieto']), k: new Set<number>(), u: -1 }));
  const e = { toma: tm, ax, ay, actores: new Map(as.map((q) => [q.id, { dir: 'se' }])) } as unknown as EstadoToma, r: ['m' | 'h', string][] = [];
  for (let t = 0; t <= tm.dur + 0.05; t += 0.1) { moverActores(e, t); for (const q of as) {
    const m = e.actores.get(q.id) as any, k = k16De(m.dir), f = q.u < 0 ? 0 : ((k - q.u + 24) % 16) - 8; q.acc.add(m.acc);
    if (f === -8) for (let n = 0; n < 16; n++) q.k.add(n); else for (let n = 0; n <= Math.abs(f); n++) q.k.add(((q.u < 0 ? k : q.u) + Math.sign(f) * n + 16) % 16); q.u = k; } }
  const M: any = manifiesto().m; for (const q of as) if (!q.h && q.sp) for (const c of [...q.acc]) if (SUPLE[c] && !M[`${q.sp}/${c}/s`]) q.acc.add(SUPLE[c]);
  for (const q of as) if (q.sp && !(q.sp === 'jefe_aun_saar' && aunListo())) for (const c of q.acc) for (const k of q.k) { if (k % 2 === 0) r.push([q.h ? 'h' : 'm', `${q.sp}/${c}/${D8[k / 2]}`]); if (q.h) r.push(['h', `${q.sp}/${c}@${k}`]); else if (k % 2) r.push(['m', `${q.sp}/${c}/r${k * 22.5}`]); }
  for (const k of tm.cuerpos ?? []) r.push(['m', k]);
  return r;
}
function pintaDe(g: Guion, i: number, d: DatosHeroe): Set<string> {
  let s = deToma.get(i); if (s) return s; s = new Set<string>(); const tm = g.tomas[i], z = escenas.get(tm.zona!)?.z; if (!z) return s; deToma.set(i, s);
  const m: any = manifiesto(), a = anclaDe(g, i, z), ids = new Set<string>(tm.objetos ?? []), vistas: [number, number, number, number][] = []; for (let t = 0; t <= tm.dur; t += 0.6) vistas.push(vistaEn(tm, a, t));
  const ve = (o: { id: string; v: string; cx: number; cy: number }) => { const k = `${o.id}|${o.v}`, q = m.o?.[k]?.f?.[0]; if (!q || ids.has(k)) return; const X = (o.cx - o.cy) * 16 - q[5], Y = (o.cx + o.cy) * 8 - q[6]; if (vistas.some(([ox, oy, w, h]) => X + ox < w + 48 && X + q[3] + ox > -48 && Y + oy < h + 48 && Y + q[4] + oy > -48)) { ids.add(k); ids.add(claveAtlas(o)); const som = claveSombra(o); if (som) ids.add(som); } };
  for (const [c, k] of posesDe(tm, a, d)) for (const e of m[c]?.[k] ?? []) s.add(e[0]); // (los cuerpos primero: si en el teléfono no caben todos los relieves, que sean los suyos)
  for (const o of z.objetos) ve(o); for (const sa of z.salidas) for (const o of sa.piezas ?? []) ve(o as any); for (const p of tm.primer ?? []) { const k = typeof p.id === 'function' ? p.id(z) : p.id; if (k) ids.add(k); }
  if (conLaminas()) for (const q of atlasDe('o', [...ids])) s.add(q); else for (const k of ids) { const q = m.o?.[k]; for (const e of [...(q?.f ?? []), ...(q?.caras ?? [])]) s.add(e[0]); }
  // (las baldosas de siempre, solo si el piso vivo no va: son 48 MB)
  if (!sueloNuevo()) { const pisos = new Set<string>(); for (let ty = Math.max(0, Math.floor(a[1] / 5) - 7); ty < Math.min(z.th, a[1] / 5 + 8); ty++) for (let tx = Math.max(0, Math.floor(a[0] / 5) - 7); tx < Math.min(z.tw, a[0] / 5 + 8); tx++) { const q = z.pisos[ty * z.tw + tx]; if (q) pisos.add(q.id); }
    for (const q of atlasDe('p', Object.keys(m.p ?? {}).filter((k) => pisos.has(k.slice(0, k.lastIndexOf('|')))))) s.add(q); }
  return s;
}
const omite = (q: Toma, d: DatosHeroe) => !!q.omitir?.({ toma: q, j: null, z: null, ax: 0, ay: 0, actores: new Map(), brasa: (sinBrasa ??= reiniciarBrasa()), mem: {}, heroe: d });
/**
 * El piso vivo (suelo_vivo.ts) es de una zona a la vez y lo pinta su hilo: al cortar de una pintura a otra tierra, la toma arrancaba sobre negro (un segundo o dos en el teléfono). Con una pintura en
 * pantalla se adelanta el de la toma del motor que sigue, con la cámara con que arranca. Devuelve true si ya está pintado. `__sinAdelanto` apaga esto y lo de `aMano`.
 */
function pisoDe(g: Guion, k: number): boolean {
  const tm = g.tomas[k], es = tm.zona ? escenas.get(tm.zona) : null; if (!es) return true;
  sangreCuadro(es.j); // (la sangre seca de esa zona se estampa al llegar cada trozo: tiene que ser la suya)
  return adelantarSuelo(es.z, ...vistaEn(tm, anclaDe(g, k, es.z), 0));
}
/** El de la primera toma, antes de que corra la película (vista otra vez desde el Códice la zona es otra), y sus dibujos (entre la muerte del jefe y la película el teléfono pudo soltarlos): a lo sumo 4 s en negro. */
let tPiso = 0;
function pisoPrimera(): boolean {
  if (tPiso < 0 || !guionVivo || !heroeVivo || (window as any).__sinAdelanto) return true; const g = guionVivo, d = heroeVivo, k = g.tomas.findIndex((q) => !omite(q, d)); if (!tPiso) tPiso = performance.now();
  if (k >= 0 && g.tomas[k].zona && performance.now() - tPiso < 4000) { const s = [...pintaDe(g, k, d)]; tenerAMano(s); if (!pisoDe(g, k) || !relieves(s)) return false; }
  tPiso = -1; return true;
}
/** Los relieves de la luz avanzada de esos atlas: pedidos recién al dibujar, la luz de la toma se acomodaba a la vista. Devuelve si no falta nada de lo que cabe (en el teléfono `relDe` respeta el tope). */
function relieves(s: Iterable<string>): boolean {
  const f = faltantes.n; let ok = true; for (const a of s) if (!atlasListo(a)) ok = false; else if (lab.on) for (const e of ['_n', '_h']) { relDe(a + e); if (relBajando(a + e)) ok = false; }
  faltantes.n = f; return ok;
}
function aMano(g: Guion, d: DatosHeroe, i: number, falta: number) {
  const n = performance.now(); if (n - aManoT < 800 || (window as any).__sinAdelanto) return; aManoT = n; let libre = !g.tomas[i].zona; const pide = (k: number) => { const s = pintaDe(g, k, d); tenerAMano(s); relieves(s); }; if (!libre) pide(i);
  for (let k = i + 1, t = falta; k < g.tomas.length && t < 7; k++) { const q = g.tomas[k]; if (omite(q, d)) continue; if (q.zona) { pide(k); if (libre) { pisoDe(g, k); libre = false; } } t += q.dur; }
}
/**
 * ¿Puede correr? Las zonas generadas, lo que pinta bajado y el héroe de la partida pintado con su equipo (si el pintor está
 * en medio, se espera: nunca la silueta de mientras se pinta). Con 30 s de espera sigue igual (algo se trabó).
 */
export const peliculaLista = () => listo && pisoPrimera() && (guionVivo?.espera?.() ?? true) && (tibio < 0 || !conAdelanto()) && (!!guionVivo?.sinEsperarPintor || Pintor.progresoPintura >= 1 || performance.now() - tPide > 60000);
// ------------------------------------------------------------------ (27 dic 2026) el primer cuadro de cada toma, hecho antes
// Lo que una toma hace la primera vez que se pinta (armar los cuerpos 3D y correr su segundo y medio previo, subir la pintura, encender sus pinceles) caía junto en su primer cuadro: un tirón de 0,1 a 1 s justo en
// el corte. Ahora se hace de a poco mientras se ve la de antes, y lo de la primera en el negro del arranque. `__sinAdelanto3` lo de antes.
const conAdelanto = () => !(window as any).__sinAdelanto3, suelta = (toma: Toma, d: DatosHeroe): EstadoToma => ({ toma, j: null, z: null, ax: 0, ay: 0, actores: new Map(), brasa: (sinBrasa ??= reiniciarBrasa()), mem: {}, heroe: d });
const pinturaDe = (q: Toma | undefined, d: DatosHeroe): string | null => { const c = (q as any)?.cuadro ?? (q as any)?.cuadros?.[0]; return typeof c === 'function' ? c(d) : c ?? null; };
/**
 * Los pasos del negro, uno por cuadro (el negro va encima): forjar las letras de los textos, que se puede mientras todavía baja lo demás, y ya con todo (`todo`) pintar una vez la toma que abre (si no es del motor)
 * y la primera pintura, que enciende los pinceles de todas, y armar la quema de los cortes. `tibio` en -1: hecho.
 */
let tibio = 0, letras: Texto[] | null = null;
function calentar(g: Guion, d: DatosHeroe, todo: boolean) {
  try {
    letras ??= g.tomas.flatMap((t) => t.textos ?? []); const tx = letras.shift(); if (tx) return dibujarTexto(tx, (tx.t0 + tx.t1) / 2); if (!todo) return;
    const abre = g.tomas.find((t) => !omite(t, d)), pinta = (q?: Toma) => q?.pantalla?.(suelta(q, d), 0, 1 / 60);
    if (tibio === 0) { tibio = 1; if (abre && !abre.zona) return pinta(abre); }
    if (tibio === 1) { tibio = 2; const q = g.tomas.find((t) => pinturaDe(t, d) && !omite(t, d)); if (q !== abre) return pinta(q); }
    if (tibio === 2) { tibio = 3; if (g.tomas.some((t) => t.corte?.como === 'quema')) { capturarCorte(franja()); dibujarCorte('quema', 0.4, 0.1); return soltarCorte(); } }
  } catch (e) { console.warn('calentar', String(e).slice(0, 200)); }
  tibio = -1;
}
/** Una vez por cuadro, con el de ahora ya pintado. */
function adelantarTomas(g: Guion, d: DatosHeroe, i: number, tl: number) {
  const sigue: Toma[] = []; for (let k = i + 1; k < g.tomas.length && sigue.length < 3; k++) if (!omite(g.tomas[k], d)) sigue.push(g.tomas[k]);
  if (tl < Math.min(0.6, g.tomas[i].dur * 0.2)) return; const t0 = performance.now(); g.adelanta?.(g.tomas[i], sigue, d); if (performance.now() - t0 > 3) return; // (el corte primero, y una cosa por cuadro)
  const id = pinturaDe(sigue[0], d); if (id) adelantarCuadro(id);
}
export const duracionPelicula = (g: Guion) => g.tomas.reduce((a, t) => a + t.dur, 0);

// ------------------------------------------------------------------ curvas e interpolación
const suave = (k: number) => k * k * (3 - 2 * k);
const curva = (c: Curva | undefined, k: number) => (c === 'lineal' ? k : c === 'entra' ? k * k * k : c === 'sale' ? 1 - (1 - k) ** 3 : c === 'corte' ? (k < 1 ? 0 : 1) : suave(k));
/** Interpola claves de tiempo: la curva de la clave de llegada manda en el tramo. */
function entre<K extends { t: number; c?: Curva }>(cl: K[], t: number, campo: (k: K) => number | undefined): number | undefined {
  const xs = cl.filter((k) => campo(k) !== undefined);
  if (!xs.length) return undefined;
  if (t <= xs[0].t) return campo(xs[0]);
  for (let i = 1; i < xs.length; i++) if (t <= xs[i].t) { const a = xs[i - 1], b = xs[i]; const k = b.t > a.t ? curva(b.c, (t - a.t) / (b.t - a.t)) : 1; return campo(a)! + (campo(b)! - campo(a)!) * k; }
  return campo(xs[xs.length - 1]);
}
/** La última clave con ese campo antes de t. */
function ultima<K extends { t: number }>(cl: K[], t: number, campo: (k: K) => unknown, antes = true): K | undefined { let r: K | undefined; for (const k of cl) if (k.t <= t && campo(k) !== undefined) r = k; return r ?? (antes ? cl.find((k) => campo(k) !== undefined) : undefined); }
const dirDeVec = (dx: number, dy: number): Dir => {
  let mejor: Dir = 's', v = -9; for (const [d, [x, y]] of Object.entries(DIR_VEC)) { const p = x * dx + y * dy; if (p > v) { v = p; mejor = d as Dir; } } return mejor;
};

// ------------------------------------------------------------------ montar y mover la toma
function montar(i: number): EstadoToma | null {
  const g = guionVivo!, tm = g.tomas[i], d = heroeVivo!;
  const es = tm.zona ? escenas.get(tm.zona) ?? null : null;
  const j = es?.j ?? null, z = es?.z ?? null;
  const [ax, ay] = z && tm.ancla ? tm.ancla(z) : [0, 0]; if (z) tm.acomoda?.(z, ax, ay);
  const actores = new Map<string, any>();
  if (j && z) {
    j.monstruos = []; j.particulas = []; j.efectos = []; j.manchas = []; j.numeros = []; j.proyectiles = []; j.areas = [];
    (j as any).lucesCine = []; (j as any).lucesZonaCine = tm.lucesZona; (j as any).sinAntorcha = !tm.antorcha; j.heroe.x = -500; j.heroe.y = -500; j.sacudida = 0;
    z.oscuridad = tm.oscuridad ?? (ZONAS[z.id].oscuridad ?? z.oscuridad);
    for (const a of tm.actores ?? []) {
      if (a.tipo === 'heroe') { actores.set(a.id, j.heroe); continue; }
      const def0 = a.tipo === 'thor' ? { ...MONSTRUOS.lobo_sombrio, id: 'thor', sprite: spriteThor(aspectoThor(d)).sprite, nombre: ['Thor', 'Thor'] as [string, string], jefe: false } : a.tipo === 'sprite' ? { ...MONSTRUOS.lobo_sombrio, id: 'cine_' + a.sprite, sprite: a.sprite!, tinte: undefined, escala: 1, jefe: false } : MONSTRUOS[a.mon!];
      if (!def0) continue;
      const m = crearMonstruo(def0 as any, 10, ax, ay, 0, 0);
      m.estado = 'dormido'; (m as any).cine = true;
      if (a.tipo === 'thor') { m.tipo = 'invocado'; m.dueno = true; m.invocaId = 'thor'; const sp = spriteThor(aspectoThor(d)); m.tinte = sp.tinte; m.escala = sp.escala; }
      if (a.sinTinte) m.tinte = undefined;
      if (a.sombra && !(vesperioPropio() && (a.mon === 'heraldo' || a.mon === 'campana_ahoga'))) { // (en el B los dos tienen su cuerpo con su color: el velo de sal dejaba la campana de un verde agua liso)
        m.tinte = a.sombra[0]; (m as any).tinteK = a.sombra[1]; }
      j.monstruos.push(m); actores.set(a.id, m);
    }
  }
  soltarLenguas();
  const e: EstadoToma = { toma: tm, j, z, ax, ay, actores, brasa: reiniciarBrasa(), mem: {}, heroe: d };
  tm.preparar?.(e);
  return e;
}
function moverActores(e: EstadoToma, tl: number) {
  for (const a of e.toma.actores ?? []) {
    const m = e.actores.get(a.id) as any; if (!m) continue;
    const cl = a.claves;
    const x = entre(cl, tl, (k) => k.x), y = entre(cl, tl, (k) => k.y);
    const px = (x ?? 0) + e.ax, py = (y ?? 0) + e.ay;
    // lo caminado hasta acá: la suma de los tramos entre claves de posición (los pies no patinan)
    let rec = 0, mov = false, vx = 0, vy = 0; const pos = cl.filter((k) => k.x !== undefined);
    for (let i = 1; i < pos.length; i++) {
      const p0 = pos[i - 1], p1 = pos[i]; if (tl <= p0.t) break;
      const k = Math.min(1, (tl - p0.t) / Math.max(1e-3, p1.t - p0.t)), kk = curva(p1.c, k);
      const L = Math.hypot(p1.x! - p0.x!, (p1.y ?? p0.y!) - p0.y!); rec += L * kk;
      if (k < 1 && L > 0.01) { mov = true; vx = p1.x! - p0.x!; vy = (p1.y ?? p0.y!) - p0.y!; }
    }
    m.x = px; m.y = py; m.recorrido = rec;
    const ka = ultima(cl, tl, (k) => k.acc, false), aact = (ka?.acc ?? (mov ? 'caminar' : 'quieto')) as string;
    const accion = mov && (aact === 'quieto') ? 'caminar' : aact;
    m.acc = accion; m.t = (tl - (ka && ka.acc ? ka.t : 0)) * (ka?.ritmo ?? 1); m.dur = ka?.dur ?? 0.9; m.golpeEn = m.dur * 0.55;
    m.t = Math.max(0, m.t); if (ka?.bucle) m.t = m.t % m.dur;
    if (accion === 'quieto') m.t = tl;
    const muere = accion === 'morir';
    m.muerto = muere; m.tMuerto = muere ? Math.min(5, tl - (ka?.t ?? 0)) : 0; if (m.tipo !== 'heroe') m.vida = muere ? 0 : m.vidaMax;
    const kd = ultima(cl, tl, (k) => k.dir ?? k.mira);
    if (mov && !(kd && kd.t > tl - 0.01 && kd.dir)) m.dir = dirDeVec(vx, vy);
    else if (kd?.mira) m.dir = dirDeVec(kd.mira[0] + e.ax - px, kd.mira[1] + e.ay - py);
    else if (kd?.dir) m.dir = kd.dir;
    if (mov && kd?.dir && kd.t <= tl) m.dir = kd.dir; // (un paso atrás: anda mirando a otro lado)
    const al = entre(cl, tl, (k) => k.alfa); (m as any).alfaCine = al ?? 1;
  }
}
function moverLuces(e: EstadoToma, tl: number) {
  if (!e.j) return;
  const L: any[] = [];
  for (const l of e.toma.luces ?? []) {
    const g = (f: (k: LuzClave) => number | undefined) => entre(l.claves, tl, f) ?? 0;
    const tit = l.titila ? 1 + l.titila * (Math.sin(tl * 13.1) * 0.5 + Math.sin(tl * 7.3 + 1) * 0.5) : 1;
    L.push({ id: l.id, x: g((k) => k.x) + e.ax, y: g((k) => k.y) + e.ay, z: g((k) => k.z), r: g((k) => k.r), c: l.color, k: Math.max(0, g((k) => k.k) * tit), sinSombra: !l.sombra });
  }
  // la brasa alumbra donde va, con sombra
  const b = brasaEn(e, tl);
  if (b && b.k > 0.02) L.push({ id: 'brasa', x: b.x, y: b.y, z: b.z, r: 150 + 120 * b.k * (b.tam ?? 1), c: [255, 70, 30], k: Math.min(1, 0.45 + 0.6 * b.k) * (e.toma.luzBrasa ?? 1) * (0.88 + 0.12 * Math.sin(tl * 17)), sinSombra: false });
  (e.j as any).lucesCine = L;
}
export function brasaEn(e: EstadoToma, tl: number) {
  const cl = e.toma.brasa; if (!cl?.length || tl < cl[0].t || tl > cl[cl.length - 1].t + 0.001) return null;
  return { x: entre(cl, tl, (k) => k.x)! + e.ax, y: entre(cl, tl, (k) => k.y)! + e.ay, z: entre(cl, tl, (k) => k.z)!, k: entre(cl, tl, (k) => k.k) ?? 1, tam: entre(cl, tl, (k) => k.tam) ?? 1 };
}
/** Lo suelto del mundo de la película: partículas, efectos y manchas que crecen (lo que en el juego hace actualizar). */
function moverSuelto(j: Juego, dt: number) {
  for (const p of j.particulas) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.grav * dt; if (p.z < 0) { p.z = 0; p.vx *= 0.5; p.vy *= 0.5; p.vz = 0; } }
  j.particulas = j.particulas.filter((p) => p.t < p.dur);
  for (const f of j.efectos) f.t += dt;
  j.efectos = j.efectos.filter((f) => f.t < (f.dur ?? 3));
  for (const mc of j.manchas) { if (mc.forma === 'charco' && mc.t < 10) mc.t += dt; if (mc.rmax && mc.r < mc.rmax) mc.r = Math.min(mc.rmax, mc.r + (mc.rmax - mc.r) * dt * 0.45 + dt * 0.02); }
  j.t += dt; if (j.sacudida > 0) j.sacudida = Math.max(0, j.sacudida - dt * 2);
}

// ------------------------------------------------------------------ dibujar
/** Dónde está un foco en el mundo (casillas) y su altura. */
function puntoFoco(e: EstadoToma, f: Foco, tl: number): [number, number, number] | null {
  if (Array.isArray(f.de)) return [f.de[0] + e.ax, f.de[1] + e.ay, f.z ?? 40];
  if (f.de === 'brasa') { const b = brasaEn(e, tl); return b ? [b.x, b.y, b.z] : null; }
  const m = e.actores.get(f.de) as any; return m ? [m.x, m.y, f.z ?? 40] : null;
}
/** La luz de cine: un velo oscuro sobre todo con un pozo blando en cada foco (en el pase del mundo, antes de la viñeta). */
let velo: { c: HTMLCanvasElement; g: CanvasRenderingContext2D } | null = null;
function hundirMenos(e: EstadoToma, tl: number) {
  const k = (e.toma.hundir ?? 0.62) * (1 - 0.85 * Math.min(1, e.brasa.flash) ** 0.7), q = 4, w = Math.ceil(W / q), h = Math.ceil(H / q);
  if (!velo) { const c = document.createElement('canvas'); velo = { c, g: c.getContext('2d')! }; }
  const { c, g } = velo; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = `rgba(2,1,3,${k})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const f of e.toma.focos ?? []) {
    const p = puntoFoco(e, f, tl); if (!p) continue;
    const [sx, sy] = aPant(p[0], p[1]), x = sx / q, y = (sy - p[2]) / q, r = f.r / q;
    const gr = g.createRadialGradient(x, y, r * 0.15, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${f.k ?? 1})`); gr.addColorStop(0.55, `rgba(0,0,0,${(f.k ?? 1) * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.translate(x, y); g.scale(1, 0.85); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - r, y - r * 1.3, r * 2, r * 2.6); g.restore();
  }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, w * q, h * q); ctx.restore();
}
/** El primer término: piezas en silueta, más grandes y corriendo más que la cámara, delante de todo. */
function primerTermino(e: EstadoToma, tl: number, Tz: number) {
  const z = e.z; if (!z) return;
  // cuánto se movió la cámara desde el principio de la toma (en puntos lógicos de la pantalla)
  const cx = (camCine.x - camCine.y) * 16 * Tz / RES, cy = ((camCine.x + camCine.y) * 8 - camCine.alt) * Tz / RES;
  e.mem.cam0 ??= [cx, cy];
  const dx = cx - e.mem.cam0[0], dy = cy - e.mem.cam0[1];
  for (const [n, p] of (e.toma.primer ?? []).entries()) {
    const id = (e.mem['pt' + n] ??= typeof p.id === 'function' ? p.id(z) ?? '' : p.id) as string; if (!id) continue;
    const [oid, v] = id.split('|'), q = objetoMeta(oid, v ?? '')?.f[0]; if (!q) continue;
    const T2 = Tz + (p.mas ?? 1), esc = T2 / RES, par = p.par ?? 1.6;
    const x = Math.round((W * p.fx - dx * par) * RES) / RES, y = Math.round((H * p.fy - dy * par) * RES) / RES;
    ctx.save(); ctx.imageSmoothingEnabled = false;
    if (p.espejo) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    // el canto que mira a la luz de la toma (hacia el medio de la pantalla) se enciende un punto: sin eso, negro sobre negro
    const lado = (p.fx < 0.5 ? 1 : -1) * (p.espejo ? -1 : 1), u = T2 / RES;
    dibujarTenido(ctx, q, x + lado * u, y - u, p.canto ?? '#5a4a58', 0.85, esc);
    dibujarTenido(ctx, q, x, y, '#040306', p.alfa ?? 0.92, esc);
    ctx.restore();
  }
}
const franja = () => Math.round(H * 0.105);
/** La viñeta de cine: los bordes se hunden (el ojo va al medio). */
let vin: { c: HTMLCanvasElement; w: number; h: number } | null = null;
function vineta(kv = 1) {
  if (kv <= 0.01) return;
  if (!vin || vin.w !== W || vin.h !== H) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W / 4)); c.height = Math.max(1, Math.round(H / 4));
    const g = c.getContext('2d')!, R = Math.hypot(c.width, c.height) / 2, gr = g.createRadialGradient(c.width / 2, c.height * 0.5, R * 0.42, c.width / 2, c.height * 0.5, R);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0.78)');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); vin = { c, w: W, h: H };
  }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = kv; ctx.drawImage(vin.c, 0, 0, W, H); ctx.restore();
}
/** Las franjas de cine (con `k` < 1 se van: se encogen hacia los bordes). */
/**
 * (27 dic 2026) Mientras la película se termina de armar, el negro no está muerto: a los 0,4 s aparece en el medio la brasa de la Marca, con su latido de corazón y unas chispas que suben. `__negroMudo` lo de antes.
 */
let negroDe = 0;
function latidoEspera(s: number) {
  if (s < 0.4 || (window as any).__negroMudo) return; const k = Math.min(1, (s - 0.4) / 0.8), u = (s % 1.1) / 1.1, la = Math.exp(-(((u - 0.10) / 0.05) ** 2)) + 0.6 * Math.exp(-(((u - 0.34) / 0.065) ** 2)), x = W / 2, y = H / 2, z = (1.6 * Math.min(W, H)) / 720;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const disco = (r: number, c: [number, string][]) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); for (const [q, v] of c) g.addColorStop(q, v); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  disco(150 * z * (0.85 + 0.3 * la), [[0, `rgba(255,96,34,${(0.10 + 0.17 * la) * k})`], [0.35, `rgba(190,44,14,${(0.045 + 0.075 * la) * k})`], [1, 'rgba(90,14,4,0)']]);
  disco(11 * z * (0.9 + 0.35 * la), [[0, `rgba(255,232,178,${(0.62 + 0.38 * la) * k})`], [0.34, `rgba(255,140,48,${(0.5 + 0.4 * la) * k})`], [1, 'rgba(170,30,8,0)']]);
  for (let i = 0; i < 9; i++) { const v = (s * (0.32 + (i % 4) * 0.07) + i * 0.37) % 1, a = Math.sin(v * Math.PI) ** 0.7 * k * 0.8, p = Math.max(1, Math.round((2.2 - v * 1.4) * z)); ctx.fillStyle = `rgba(255,${Math.round(190 - 110 * v)},${Math.round(90 - 70 * v)},${a})`; ctx.fillRect(Math.round(x + (Math.sin(i * 5.3 + s * 1.3) * (5 + 16 * v) + (i - 4) * 1.6) * z), Math.round(y - (6 + v * 74) * z), p, p); }
  ctx.restore();
}
function franjas(k = 1) { if (k <= 0.001) return; ctx.save(); ctx.fillStyle = '#000'; const b = Math.round(franja() * k); ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b + 1); ctx.restore(); }
/** Cuánto queda de las franjas y la viñeta en la toma (1, salvo en los últimos segundos de una toma `alJuego`). */
const kCine = (tm: Toma, tl: number) => (tm.alJuego ? Math.min(1, Math.max(0, (tm.dur - tl) / tm.alJuego)) ** 1.5 : 1);
const RENGLONES = new Map<string, { ren: string[]; tam: number }>();
/** Un texto en la letra gótica de pixel, centrado en la franja de abajo (o arriba), con su entrada y salida. */
function dibujarTexto(tx: Texto, tl: number) {
  const k = Math.min(1, Math.max(0, (tl - tx.t0) / 0.7), Math.max(0, (tx.t1 - tl) / 0.6)); if (k <= 0) return;
  let s = IDI ? tx.en : tx.es; if (tx.voz) s = IDI ? `“${s}”` : `«${s}»`;
  const b = franja(), max = W * 0.86;
  // en uno o dos renglones parejos, partido donde respira la frase (una línea larga, como las de la intro, baja la letra hasta caber en dos)
  const cl = `${Math.round(max)}|${H}|${s}`; let q = RENGLONES.get(cl);
  if (!q) {
    let tam = Math.max(E.tactil ? 18 : 17, Math.round(H / 29)), ren: string[] = []; const ps = s.split(' '), an = (t: string) => medirGotico(t, tam).w;
    const partir = () => { ren = []; if (an(s) <= max) { ren.push(s); return; } let a = ''; for (const p of ps) { const n = a ? a + ' ' + p : p; if (an(n) > max && a) { ren.push(a); a = p; } else a = n; } if (a) ren.push(a); };
    partir(); while (ren.length > 2 && tam > 12) { tam--; partir(); }
    if (ren.length === 2) { let mejor = 1e9; for (let i = 1; i < ps.length; i++) { const u = ps.slice(0, i).join(' '), v = ps.slice(i).join(' '), wu = an(u), wv = an(v); if (wu > max || wv > max) continue; const c = (Math.abs(wu - wv) + max * 0.12) * (/[.!?…»”]$/.test(ps[i - 1]) ? 0.3 : /[,;:]$/.test(ps[i - 1]) ? 0.6 : /^(a|al|and|con|de|del|el|en|her|his|in|la|las|los|of|on|que|se|so|su|the|to|tu|un|una|with|y|your)$/i.test(ps[i - 1]) || (/^\p{Lu}/u.test(ps[i - 1]) && /^\p{Lu}/u.test(ps[i])) ? 1.8 : 1); if (c < mejor) { mejor = c; ren = [u, v]; } } }
    if (RENGLONES.size > 60) RENGLONES.clear(); RENGLONES.set(cl, (q = { ren, tam }));
  }
  const { ren, tam } = q;
  const lh = Math.round(tam * 1.25), y0 = tx.arriba ? Math.round(b * 0.5 - ((ren.length - 1) * lh) / 2 + tam * 0.36) : Math.round(H - b * 0.5 - ((ren.length - 1) * lh) / 2 + tam * 0.36);
  ctx.save(); ctx.globalAlpha = k;
  ren.forEach((r, i) => textoGotico(r, W / 2, y0 + i * lh, tam, { alin: 'center', tono: tx.tono ?? [242, 230, 204], max, brillo: tx.voz ? 0.1 : 0.2 }));
  ctx.restore();
}

/**
 * Dibuja la película en el instante t (segundos desde que empezó). Devuelve true cuando terminó. Mientras la toma que toca
 * no está lista (zona o atlas bajando) dibuja negro con la brasa latiendo y no avanza: `esperando()` lo dice.
 */
const costo = { n: 0, ms: 0, max: 0, por: {} as Record<string, { n: number; ms: number; max: number }> };
(window as any).__peliCosto = () => costo;
export function dibujarPelicula(g: Guion, d: DatosHeroe, t: number): boolean {
  const c0 = performance.now();
  // (27 dic 2026: la vista que se abre con el jefe se empieza a cerrar en el último cuadro de su caída y acá nadie la terminaba: quedaba a medio cerrar toda la película y las tomas del motor salían encogidas en
  //  el medio de la pantalla. `__vistaTrabada` lo de antes)
  if (!(window as any).__vistaTrabada) pasoVista();
  const r = dibujarPeli(g, d, t);
  const ms = performance.now() - c0, id = (window as any).__cineToma?.id ?? '-', q = (costo.por[id] ??= { n: 0, ms: 0, max: 0 });
  costo.n++; costo.ms += ms; costo.max = Math.max(costo.max, ms); q.n++; q.ms += ms; q.max = Math.max(q.max, ms);
  return r;
}
function dibujarPeli(g: Guion, d: DatosHeroe, t: number): boolean {
  prepararPelicula(g, d); tomaPasa = null; const antes = tomaViva;
  const dt = tAnt < 0 || t < tAnt ? 1 / 30 : Math.min(0.1, t - tAnt); tAnt = t;
  let t0 = 0, i = 0;
  const durDe = (k: number) => (omitidas.has(k) ? 0 : g.tomas[k].dur);
  // (27 dic 2026: mientras la película todavía espera no se le pregunta nada a ninguna toma. La primera en 3D que seguía bajando quedaba anotada como omitida para siempre y salía la vieja aunque la nueva
  //  llegara a tiempo. `__tomas3dDecideAntes` lo de antes)
  let arranca = listo && (tomaViva >= 0 || !!(window as any).__tomas3dDecideAntes || (pisoPrimera() && (g.espera?.() ?? true)));
  if (tomaViva < 0 && tibio >= 0 && conAdelanto()) { calentar(g, d, arranca); arranca = false; }
  const seVa = (k: number) => { const tm = g.tomas[k], f = () => !!tm.omitir?.({ toma: tm, j: null, z: null, ax: 0, ay: 0, actores: new Map(), brasa: reiniciarBrasa(), mem: {}, heroe: d }); return g.alLlegar ? g.alLlegar(tm, f) : f(); };
  // (cada toma que se alcanza decide si se omite, también las que un salto pasa de largo: si no, el salto caía corrido)
  const decide = (k: number) => { if (!arranca || evaluadas.has(k)) return; evaluadas.add(k); if (seVa(k)) omitidas.add(k); };
  while (i < g.tomas.length) { decide(i); if (t < t0 + durDe(i)) break; t0 += durDe(i); i++; }
  // (la toma que no tiene lo que necesita se salta sin aviso: la que sigue empieza en su lugar)
  if (arranca && i < g.tomas.length && i !== tomaViva && seVa(i)) { omitidas.add(i); return dibujarPeli(g, d, t); }
  // (la que termina en lo que ve el juego no deja un cuadro negro al cortar: el último cuadro queda hasta que el juego pinta)
  if (i >= g.tomas.length) { const ult = g.tomas[g.tomas.length - 1]; terminar(ult.alJuego ? 0.8 : 2.5); if (ult.alJuego) (window as any).__finCineJuego = performance.now(); if (!ult.alJuego) { ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); } return true; }
  const tm = g.tomas[i], tl = t - t0;
  if (arranca && i !== tomaViva) { if (tm.corte && antes >= 0 && i > antes && tl < 0.4) capturarCorte(franja()); else soltarCorte(); }
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (!arranca || (tomaViva < 0 && !pisoPrimera())) { negroDe ||= performance.now(); latidoEspera((performance.now() - negroDe) / 1000); franjas(); if (!saltarViejo()) pistaSaltar(t); return false; }
  negroDe = 0;
  if (i !== tomaViva || !estado) {
    tomaViva = i; estado = montar(i);
    // los sonidos se rearman al volver atrás (las pruebas saltan)
    for (const k of [...sonados]) if (!k.startsWith(tm.id + '@')) sonados.delete(k);
  }
  const e = estado!; aMano(g, d, i, tm.dur - tl);
  // sonidos de la toma a su tiempo
  for (const s of tm.sonidos ?? []) { const k = `${tm.id}@${s.t}@${s.id}`; if (s.t <= tl && tl - s.t < 0.5 && !sonados.has(k)) { sonados.add(k); sonar(s); } }
  if (e.j && e.z) {
    moverActores(e, tl); moverLuces(e, tl);
    tm.paso?.(e, tl, dt);
    moverSuelto(e.j, dt);
    // la cámara
    const cl = tm.cam ?? [{ t: 0, x: 0, y: 0 }];
    camCine.on = true;
    camCine.x = (entre(cl, tl, (k) => k.x) ?? 0) + e.ax; camCine.y = (entre(cl, tl, (k) => k.y) ?? 0) + e.ay;
    camCine.alt = entre(cl, tl, (k) => k.alt) ?? 0; camCine.fx = entre(cl, tl, (k) => k.fx) ?? 0.5; camCine.fy = entre(cl, tl, (k) => k.fy) ?? 0.5;
    const zk = ultima(cl, tl, (k) => k.zoom)?.zoom ?? 1;
    // (con la vista del jugador el héroe queda donde lo pone el juego: en el medio de lo que se ve arriba del HUD)
    if (zk <= 0) camCine.fy = 0.5 - ALTO_HUD / (2 * ZM * MH);
    // (zoom 0: el de la vista del jugador, para terminar en lo que ve el juego)
    // el temblor: corrido entero de puntos del dibujo
    let sx = 0, sy = 0;
    for (const [ts, td, f] of tm.temblores ?? []) if (tl >= ts && tl < ts + td) { const q = f * (1 - (tl - ts) / td) * acc.temblor; sx += Math.round((Math.random() - 0.5) * 2 * q); sy += Math.round((Math.random() - 0.5) * 2 * q); }
    camCine.x += (sx + sy * 2) / 32; camCine.y += (sy * 2 - sx) / 32;
    // la cámara nunca está quieta del todo: respira (como una cámara en mano muy leve)
    if (!(window as any).__camaraQuieta) { camCine.x += Math.sin(tl * 0.41 + i) * 0.1 + Math.sin(tl * 0.17) * 0.06; camCine.y += Math.cos(tl * 0.33 + i * 2) * 0.08; camCine.alt += Math.sin(tl * 0.27 + i) * 2; }
    // (el acercamiento es respecto de la pantalla, no de la vista del jugador: zoom 1 deja unos 640 puntos del dibujo de
    //  alto, en cualquier pantalla; siempre a puntos enteros del aparato)
    const Tz = zk <= 0 ? Math.max(1, Math.round(ZM * RES)) : Math.max(1, Math.round((zk * H * RES) / 640));
    const w0 = (window as any).__sinBarras, a0 = (window as any).__sinAmbientePfx, c0 = (window as any).__climaFuera;
    (window as any).__sinBarras = true; (window as any).__sinAmbientePfx = true; (window as any).__climaFuera = tm.sinClima; (window as any).__sinBruma = !!tm.sinBruma; (window as any).__filoK = tm.filo; (window as any).__barridoCorte = Tz > 2 ? 0.26 : undefined;
    try {
      enMundoA(Tz, () => {
        (e.j as any).sueloCine = tm.suelo ? () => tm.suelo!(e, tl, dt) : undefined;
        dibujarMundo(e.j!, dt, t);
        // la brasa, en el aire (después de la luz: es la luz)
        const b = brasaEn(e, tl);
        tm.mundo?.(e, tl, dt);
        dibujarBrasa(ctx, e.brasa, b ? { ...b, sx: (b.x - b.y) * 16, sy: (b.x + b.y) * 8 - b.z } : null, aPant(0, 0), Tz, dt, tl);
        if (tm.focos?.length) hundirMenos(e, tl);
        (window as any).__cineMundo = { MW, MH, cam: { ...cam } };
      });
    } finally { (window as any).__sinBarras = w0; (window as any).__sinAmbientePfx = a0; (window as any).__climaFuera = c0; (window as any).__sinBruma = false; (window as any).__filoK = undefined; (window as any).__barridoCorte = undefined; camCine.on = false; }
    if (tm.primer?.length) primerTermino(e, tl, Tz);
    vineta(kCine(tm, tl));
  } else tm.paso?.(e, tl, dt);
  tm.pantalla?.(e, tl, dt);
  // fundidos (o el corte desde la toma anterior)
  if (tm.corte && tl < tm.corte.t) dibujarCorte(tm.corte.como, tl / tm.corte.t, tl);
  const fe = tm.corte && hayCorte() ? 0 : tm.entra ?? 0.6, fs = tm.sale ?? 0.6;
  const kE = fe > 0 ? Math.min(1, tl / fe) : 1, kS = fs > 0 ? Math.min(1, Math.max(0, (tm.dur - tl) / fs)) : 1;
  if (kE < 1) { ctx.save(); ctx.globalAlpha = 1 - kE; ctx.fillStyle = tm.colorEntra ?? '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (kS < 1) { ctx.save(); ctx.globalAlpha = 1 - kS; ctx.fillStyle = tm.colorSale ?? '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  franjas(kCine(tm, tl));
  for (const tx of tm.textos ?? []) dibujarTexto(tx, tl);
  // (los primeros 10 minutos: la pista se ve desde el primer instante, más clara al principio; `__saltarViejo` la de antes)
  if (saltarViejo() ? t > 1.2 && !tm.pausa && kCine(tm, tl) > 0.5 : !tm.pausa) pistaSaltar(t, tm.clicPasa);
  (window as any).__cineToma = { id: tm.id, i, tl };
  tomaPasa = tm.clicPasa ? { t0, dur: tm.dur, sale: tm.sale ?? 0.6 } : null;
  if (conAdelanto()) adelantarTomas(g, d, i, tl);
  return false;
}
const saltarViejo = () => !!(window as any).__saltarViejo || !!(window as any).__primeros10Viejo;
/** La toma viva si un clic la pasa (las láminas del prólogo): dónde empieza, cuánto dura y su fundido de salida. */
let tomaPasa: { t0: number; dur: number; sale: number } | null = null;
export const tomaQuePasa = () => tomaPasa;
function pistaSaltar(t = 9, pasa = false) {
  const s = pasa ? (E.tactil ? T('Toca para seguir', 'Tap to continue') : T('Clic para seguir, Esc para saltar', 'Click to continue, Esc to skip')) : E.tactil ? T('Toca para saltar', 'Tap to skip') : T('Clic o Esc para saltar', 'Click or Esc to skip');
  if (saltarViejo()) { ctx.save(); ctx.globalAlpha = 0.5; textoGotico(s, W - 14, H - 8, 9, { alin: 'right', tono: 'ceniza', talla: 'menuda' }); ctx.restore(); return; }
  // los primeros 5 s en hueso y más grande, después baja a ceniza (no estorba la película); siempre en la franja de arriba: abajo, en el
  // teléfono, le caía encima al final de los textos largos
  const k = Math.max(0, Math.min(1, (t - 4) / 1.5)), tam = E.tactil ? 14 : 12;
  const y = Math.round(franja() * 0.5 + tam * 0.36);
  ctx.save(); ctx.globalAlpha = 0.95 - 0.4 * k; textoGotico(s, W - 16, y, tam, { alin: 'right', tono: k < 0.5 ? 'hueso' : 'ceniza' }); ctx.restore();
  (window as any).__pistaSaltar = { t, s };
}
function sonar(s: SonidoToma) {
  if (s.cine) Sonido.cine(s.id, { vol: s.vol, tono: s.tono }); else if (/^(in|fv|fc|fr|ff|fe)_/.test(s.id)) Sonido.pista(s.id, { vol: s.vol, tono: s.tono, desde: s.desde }); else Sonido.efecto(s.id, { vol: s.vol ?? 1, tono: s.tono });
  ((window as any).__cineSonados ??= []).push(s.id);
}
/** Al terminar o saltar: suelta lo de la película. */
export function terminar(fundido = 0.5) {
  tomaPasa = null; soltarCorte(); camCine.on = false; tomaViva = -1; estado = null; tAnt = -1; negroDe = 0; sonados.clear();
  Sonido.cineCortar(fundido); guionVivo?.alTerminar?.();
}
/** Suelta las zonas y el guion (para que una película nueva arme de cero). */
export function soltarPelicula() { terminar(); escenas.clear(); guionVivo = null; heroeVivo = null; listo = false; cargando = false; }
/** El estado de la toma viva (las pruebas). */
/**
 * Dónde se queda quieta la película (segundos desde su principio): al final de la primera toma con `pausa` que no se omite, o
 * null si no hay. Mira `omitir` de las tomas de antes en este momento (las que todavía no llegaron también), así un salto
 * cae justo en la pausa.
 */
export function pausaEn(g: Guion, d: DatosHeroe): number | null {
  let t0 = 0;
  for (let k = 0; k < g.tomas.length; k++) {
    const tm = g.tomas[k], fuera = omitidas.has(k) || !!tm.omitir?.({ toma: tm, j: null, z: null, ax: 0, ay: 0, actores: new Map(), brasa: reiniciarBrasa(), mem: {}, heroe: d });
    if (fuera) continue;
    if (tm.pausa) return t0 + tm.dur - 0.02;
    t0 += tm.dur;
  }
  return null;
}
(window as any).__peliJ = () => estado?.j;
(window as any).__peliEstado = () => ({ listo, cargando, toma: tomaViva, escenas: [...escenas.keys()], dur: guionVivo ? guionVivo.tomas.reduce((a, q, i) => a + (omitidas.has(i) ? 0 : q.dur), 0) : 0 });
(window as any).__peliE = () => estado;
/** Las pruebas: vuelve a decidir qué tomas se omiten (después de que llegó lo que faltaba). */
(window as any).__peliOlvidar = () => { omitidas.clear(); evaluadas.clear(); tomaViva = -1; };
export { soltarParticulas };
(window as any).__peliLista = () => peliculaLista();
/** Las pruebas: qué atlas abre la toma k (los que pide `aMano`). */
(window as any).__peliPinta = (k: number) => (guionVivo && heroeVivo && guionVivo.tomas[k]?.zona ? [...pintaDe(guionVivo, k, heroeVivo)] : null);
