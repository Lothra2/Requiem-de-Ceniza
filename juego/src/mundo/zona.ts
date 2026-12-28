/** El atrio de un monumento: lo que se pone alrededor (`marco`, relativo a la pieza del medio), lo que se reserva y el piso bajo la obra. */
export interface Atrio { marco: [string, string, number, number][]; reservar: [number, number, number, number]; tierra: [number, number, number, number]; piso?: string }

// Zonas del mundo: exteriores grandes armados con paisajes del motor como viñetas, mazmorras de cuartos y pasillos
// con muros del tema, y campamentos seguros. Todo con semilla. Celdas de juego de 32x16 (5x5 por baldosa).
import { darAire } from './aire_mapa';
import { AGUA_RIO, PUENTE_RIO, alLargo, cauceDe, podarPuentes, ruidoRio } from './rios';
import './actos67';
import { REGISTRO, huellaDe, generarPaisaje, type ObjetoDef, type Tema, type AmbienteId } from '../../../src/engine/gotico/index';
import { ATRIO_CATEDRAL } from '../../../src/engine/gotico/catalogo/atrio_oria';
import { monumentoDe, PIEZA_MONUMENTO } from './monumentos';
import { ESQUINAS_MURO, PILARES } from '../../../src/engine/gotico/catalogo/muros';
import { FAM_SENDERO } from '../../../src/engine/gotico/catalogo/senderos';
import { FORMA_ESCOMBRO, PIES_MURO } from '../../../src/engine/gotico/catalogo/escombros_tierra';
import { juncosDeTramo } from '../../../src/engine/gotico/agua';
import { pisosParamo, estadoEn } from '../../../src/engine/gotico/suelo_paramo';
import { regarDecalsParamo } from '../../../src/engine/gotico/decals_paramo';
import { rng, clamp } from '../nucleo/azar';
import CAJAS_SPRITE from './cajas_sprite.json';
import { cubierta, profDe, regionPieza, regionCuerpo, regionPortal, tapa, type Region } from './siluetas';
import CAJAS_MURO_J from './cajas_muro.json';
import CAJAS_DECO_J from './cajas_deco.json';
import { varianteDe } from './zonas_propias';
import { puebloGrande, FACTOR as FACTOR_PUEBLO, tamPueblo, agrandarPaisaje, tieneGrande, piezaGrande } from './pueblo_grande';
/** (rendimiento, 22 dic 2026) La pieza del catálogo por su id, con índice: `REGISTRO.find` recorría las miles de piezas en cada consulta
 *  (al generar el Páramo se iban 0,4 s solo en eso). Da la primera con ese id, como `find`; se rehace si el catálogo crece. */
let idxReg: Map<string, (typeof REGISTRO)[number]> | null = null, nReg = -1;
function defPorId(id: string | undefined): (typeof REGISTRO)[number] | undefined {
  if (!idxReg || nReg !== REGISTRO.length) { idxReg = new Map(); for (const d of REGISTRO) if (!idxReg.has(d.id)) idxReg.set(d.id, d); nReg = REGISTRO.length; }
  return id === undefined ? undefined : idxReg.get(id);
}

export interface ObjZ { id: string; v: string; cx: number; cy: number; hw: number; hh: number; bloquea: boolean; tag?: string; dato?: any; /** De qué paso de la generación salió (riego, vida, macabro, relleno, escena, horror, jefe...): lo usa `curarAdornos`. No se guarda. */ capa?: string; }
export interface Salida { cx: number; cy: number; destino: string; entrada: string; nombre: [string, string]; obj?: ObjZ; /** Misión que hay que haber aceptado para pasar (si no, la puerta está sellada). */ sello?: string; /** Misión que, cumplida, deja la pieza herida. */ herida?: string; /** Piezas que cambian de variante con la historia. */ piezas?: ObjZ[] }
export interface Spawn { cx: number; cy: number; tipo: 'grupo' | 'jefe' | 'unico' | 'campeon'; fuerza: number;
  /** Campamento (`acampar`): cuántos grupos de los de antes junta en este sitio. Un grupo suelto no lo trae (vale 1; los de élite, 0 de séquito extra). */
  grupos?: number;
  /** Hacia dónde mira el frente del campamento (de donde suele llegar el héroe): los de cuerpo a cuerpo delante, los de tiro detrás. */
  frente?: [number, number] }
/** Un lugar de un mundo abierto: un claro de pelea (con su campamento y su escena), el hito del acto o una garganta. Se genera, no se guarda. */
export interface Lugar { cx: number; cy: number; r: number; papel: 'claro' | 'hito' | 'garganta' | 'desvio'; escena?: string; nombre?: [string, string]; relato?: [string, string] }
export interface Zona {
  id: string;
  /** Los lugares de un mundo abierto (ver `Lugar`) y las celdas de sus claros (ahí no se riega nada que no sea de su escena). */
  lugares?: Lugar[]; claros?: Uint8Array;
  /** Puentes sobre el río (centro del tablero, que corre en x): el juego sube al que pasa por encima. */
  puentes?: { cx: number; cy: number }[];
  nombre: [string, string];
  acto: number;
  nivel: number;
  tipo: 'pueblo' | 'exterior' | 'mazmorra';
  tw: number; th: number; W: number; H: number;
  pisos: ({ id: string; v: number } | null)[];
  objetos: ObjZ[];
  /** 0 libre, 1 objeto, 2 vacío (fuera del mapa). */
  bloq: Uint8Array;
  ambiente: AmbienteId;
  oscuridad: number;
  salidas: Salida[];
  entradas: Record<string, [number, number]>;
  spawns: Spawn[];
  explorado: Uint8Array;
  /** A cielo abierto: la altura del terreno por celda (0 a 1). El piso se pinta con ella (lomas, sombra de ladera) y donde cambia de terraza van escalones de roca. */
  alturas?: Float32Array;
  /** Los coros del Sueño de Vesperio (zona_secreta.ts): dos bancos y el atril. Se genera, no se guarda. */
  coros?: [number, number][];
  /** Cavernas: celdas de roca maciza dentro de baldosas con piso (se pintan de negro; los peñascos del borde van encima). */
  hueco?: Uint8Array;
  /** Cavernas: baldosas sin piso rellenas de roca encerrada (la niebla no las tapa una vez visto lo de al lado). */
  roca?: Uint8Array;
  /** Celdas del hueco rellenado (rellenarBolsas): su suelo se pinta en penumbra con `rellenoPiso`. Se genera, no se guarda. */
  relleno?: Uint8Array; rellenoPiso?: string;
  semilla: number;
  lluvia?: boolean; niebla?: number; ceniza?: boolean; nieve?: boolean;
  /** Puntos especiales: npc, cofre, santuario, piedra de viaje, baúl... */
  marcas: { tipo: string; cx: number; cy: number; dato?: any }[];
}

export interface DefZona {
  id: string; nombre: [string, string]; acto: number; nivel: number;
  tipo: 'pueblo' | 'exterior' | 'mazmorra';
  tema: string; tam: [number, number];
  /** Salidas: a qué zona y por cuál entrada; lado para exteriores (n, s, e, o) o 'abajo'/'arriba' en mazmorras. */
  salidas: { destino: string; entrada: string; lado: string; nombre: [string, string] }[];
  piedraViaje?: boolean;
  jefe?: string;
  lluvia?: boolean; niebla?: number; ceniza?: boolean; nieve?: boolean;
  densidad?: number;
  /** Paisajes del motor que se estampan como viñetas. */
  vinetas?: string[];
  oscuridad?: number;
  /** Mazmorra lateral: tiene mini jefe y cofre de tesoro. */
  lateral?: boolean;
  /** En las islas sobre el vacío: el lado en baldosas de la isla del jefe (6 si no se dice). */
  islaJefe?: number;
  /** Un río cruza el mapa de norte a sur (de lava o un arroyo): no se pasa, salvo por los puentes (o vados) donde lo corta el camino. */
  rio?: boolean | 'lava' | 'arroyo';
  /** Objetos propios de esta zona, además de los de su tema (el bosque de los ahorcados, el oasis muerto...). */
  extra?: Sel[];
  /**
   * Pieza ancla en el centro del mapa (la catedral del camposanto): `id` entera o en `piezas` de adelante hacia atrás.
   * Su puerta es la salida hacia `salida`; con `sello`, la puerta está sellada hasta aceptar esa misión. `cerca` se riega alrededor.
   */
  ancla?: { piezas: [string, number, number][]; puerta: [number, number]; salida: string; sello?: string; herida?: string; cerca?: Sel[]; /** El atrio de la Forja alrededor (losas, sendero, derrumbes, niebla baja): ATRIO_CATEDRAL; o el de un monumento (monumentos.ts). */ marco?: boolean | Atrio };
  /** Casa abandonada de un mundo abierto: interior chico con muebles, un guardián y el cofre escondido bajo las tablas. */
  casa?: boolean;
  /** Pueblo amurallado: murallas de fortaleza en los bordes de atrás y portones en las salidas. */
  amurallado?: boolean;
}

// ------------------------------------------------------------------ búsqueda en el catálogo
const cacheBusca = new Map<string, ObjetoDef[]>();
export function buscar(temas: string[], palabras?: string[], sin?: string[]): ObjetoDef[] {
  const k = temas.join() + '|' + (palabras ?? []).join() + '|' + (sin ?? []).join();
  let r = cacheBusca.get(k);
  if (!r) { r = REGISTRO.filter((d) => temas.includes(d.tema) && !/^(gore|hor)_/.test(d.id) && !PIEZA_MONUMENTO.test(d.id) && !d.id.endsWith('_sin_llama') && (!palabras || palabras.some((p) => d.id.includes(p))) && !(sin ?? []).some((p) => d.id.includes(p))); cacheBusca.set(k, r); }
  return r;
}

// ------------------------------------------------------------------ temáticas
interface Sel { t: Tema[]; p?: string[]; s?: string[]; v?: (v: string) => boolean }
interface Tematica {
  piso: string; parches: string[]; camino?: string; ambiente: AmbienteId; oscuridad: number;
  borde: Sel[]; disperso: Sel[]; grande?: Sel[]; luces?: Sel[];
  muroX?: [string, string[]]; muroY?: [string, string[]];
  /** Otros pares de muros (x, y) para que no todas las mazmorras del tema se vean iguales: se elige uno por zona. */
  murosAlt?: [[string, string[]], [string, string[]]][];
  deco?: Sel[]; vinetas?: string[];
  /** Caverna orgánica: cámaras irregulares y túneles que serpentean, con peñascos por todo el contorno (en vez de cuartos rectos con muros). */
  organica?: boolean | string;
  /** Mazmorra de islas: sin muros, los cuartos son islas con borde de precipicio y los pasillos son puentes sobre el vacío. */
  islas?: { borde: string; puente: string; vacio?: Sel[]; mapa?: Record<string, string> };
  /** Mazmorra con vías: los pasillos llevan rieles (rectos, curvas y fin de vía) y a veces una vagoneta. */
  rieles?: boolean;
}

const TEMATICAS: Record<string, Tematica> = {
  paramo: {
    piso: 'pasto_seco', parches: ['pasto', 'tierra', 'pasto_seco'], camino: 'camino', ambiente: 'atardecer', oscuridad: 0.45,
    borde: [{ t: ['arboles'], p: ['muert', 'seco', 'torc', 'pino'] }, { t: ['campo'], p: ['roca', 'penasco'] }, { t: ['paramo' as Tema], p: ['par_penasco', 'par_roca', 'par_matorral', 'par_brezo'] }],
    disperso: [{ t: ['arboles'], p: ['arbust', 'zarza', 'tocon', 'tronco', 'hongo', 'pasto'] }, { t: ['campo'], p: ['roca', 'craneo', 'esqueleto', 'mojon', 'letrero', 'cerca_rota', 'muro_ruina', 'menhir'] },
      { t: ['paramo' as Tema], p: ['par_roca', 'par_pedregal', 'par_brezo', 'par_matorral', 'par_pasto', 'par_tronco', 'par_tocon', 'par_cadaver', 'par_restos_batalla', 'par_cuervos', 'par_esqueleto_animal', 'par_huesos', 'par_charco', 'par_estandarte', 'par_botin'] }],
    grande: [{ t: ['arboles'], p: ['roble', 'muert', 'sauce', 'torc'], v: (v) => !/nevad/.test(v) }, { t: ['paramo' as Tema], p: ['par_menhir', 'par_dolmen', 'par_circulo', 'par_torre_vigia', 'par_carreta_rota', 'par_caravana', 'par_molino', 'par_granja', 'par_pozo', 'par_tumulo', 'par_fosa_comun'] }],
    luces: [{ t: ['campo'], p: ['fogata'] }, { t: ['paramo' as Tema], p: ['par_fogata', 'par_farol', 'par_santuario', 'par_rescoldos'] }],
    vinetas: ['pueblo', 'cementerio', 'bosque'],
  },
  cementerio: {
    piso: 'pasto', parches: ['lajas_musgo', 'tierra', 'pasto_seco'], camino: 'lajas_musgo', ambiente: 'noche', oscuridad: 0.62,
    borde: [{ t: ['arboles'], p: ['muert', 'seco', 'torc'] }, { t: ['cementerio'], p: ['muro'] }],
    disperso: [{ t: ['cementerio'], p: ['losa', 'tumba', 'cruz', 'urna', 'velas', 'flores', 'pila', 'ataud', 'fosa'] }, { t: ['arboles'], p: ['tocon', 'zarza', 'hongo'] },
      { t: ['cementerio'], p: ['cem2_cruz_celta', 'cem2_lapida', 'cem2_losa', 'cem2_cruz_', 'cem2_tumba_', 'cem2_ataud', 'cem2_corona', 'cem2_cuervo', 'cem2_doliente', 'cem2_parca', 'cem2_pala', 'cem2_velas', 'cem2_campana', 'cem2_trampilla', 'cem2_banco', 'cem2_jaula', 'cem2_tocon', 'cem2_obelisco'] }],
    grande: [{ t: ['cementerio'], p: ['mausoleo', 'angel', 'sarcofago'] }, { t: ['arboles'], p: ['muert', 'torc'] },
      { t: ['cementerio'], p: ['cem2_mausoleo', 'cem2_capilla', 'cem2_arbol_muerto', 'cem2_osario_aire', 'cem2_cerco', 'cem2_carreta', 'cem2_fosa_comun'], v: (v) => !/_der$/.test(v) }],
    luces: [{ t: ['cementerio'], p: ['farol', 'velas', 'cem2_linterna', 'cem2_farol_cayado'] }],
    vinetas: ['cementerio', 'cementerio'],
  },
  abadia: {
    piso: 'baldosa_catedral', parches: ['lajas', 'baldosa_catedral'], ambiente: 'cripta', oscuridad: 0.72,
    borde: [], disperso: [{ t: ['monasterio'], p: ['banco', 'estatua', 'pila', 'charco', 'campana', 'tapiz', 'pulpito'] }, { t: ['muebles'], p: ['mesa', 'silla', 'estante', 'libro', 'candel', 'vela'] }],
    grande: [{ t: ['monasterio'], p: ['pilar'] }], luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }],
    muroX: ['mon_muro', ['izq', 'izq', 'izq_roto']], muroY: ['mon_muro', ['der', 'der', 'der_roto']],
    deco: [{ t: ['monasterio'], p: ['altar'] }],
  },
  catacumbas: {
    piso: 'lajas', parches: ['hueso', 'lajas', 'lajas_musgo'], ambiente: 'cripta', oscuridad: 0.82,
    borde: [], disperso: [{ t: ['catacumbas'], p: ['osario', 'poste', 'potro', 'jaula', 'banco', 'cama', 'rejilla', 'ataudes', 'monton', 'doncella'] }, { t: ['cementerio'], p: ['pila', 'ataud', 'urna'] },
      { t: ['catacumbas'], p: ['cat2_escombro', 'cat2_gotera', 'cat2_rata', 'cat2_huesos_suelo', 'cat2_carretilla', 'cat2_pozo', 'cat2_columna_derrumbada', 'cat2_ataudes_estante'] }],
    grande: [{ t: ['catacumbas'], p: ['osario', 'cat2_arco_derrumbado', 'cat2_ataudes_estante'] }], luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }],
    muroX: ['cat_nichos', ['izq', 'izq_saqueado']], muroY: ['cat_nichos', ['der', 'der_saqueado']],
    murosAlt: [
      [['cat2_loculos', ['sellados', 'abiertos', 'mixto', 'saqueado']], ['cat2_loculos', ['sellados_der', 'abiertos_der']]],
      [['cat2_pasillo_osario', ['femures', 'banda_calaveras', 'cruz_calaveras']], ['cat2_pasillo_osario', ['femures_der', 'banda_calaveras_der']]],
      [['cat2_pared_toba', ['lisa', 'humeda', 'agrietada', 'con_nicho']], ['cat2_pared_toba', ['lisa_der', 'humeda_der']]],
    ],
  },
  desierto: {
    piso: 'arena', parches: ['arena', 'arenisca', 'tierra'], camino: 'arenisca', ambiente: 'desierto', oscuridad: 0.12,
    borde: [{ t: ['desierto'], p: ['roca', 'duna', 'peña', 'pena', 'acantil', 'cactus', 'palm'], s: ['des2_'] }, { t: ['desierto'], p: ['des2_duna', 'des2_roca_viento', 'des2_palmera', 'des2_cactus'] }],
    disperso: [{ t: ['desierto'], p: ['cactus', 'arbust', 'hueso', 'craneo', 'esquel', 'roca', 'jarr', 'vasij', 'obelis', 'ruina', 'colum'], s: ['des2_'] },
      { t: ['desierto'], p: ['des2_huesos', 'des2_craneo_cuernos', 'des2_camello_muerto', 'des2_buitres', 'des2_escarabajos', 'des2_restos_batalla', 'des2_arbusto', 'des2_cactus', 'des2_estela'] }],
    grande: [{ t: ['desierto'], p: ['palm', 'ruina', 'colum', 'estatua'], s: ['des2_'] }, { t: ['desierto'], p: ['des2_duna', 'des2_roca_viento', 'des2_osamenta', 'des2_tienda', 'des2_caravana', 'des2_pozo_seco', 'des2_obelisco', 'des2_palmera'] }],
    luces: [{ t: ['desierto'], p: ['fuego', 'antorch', 'brasero', 'fogat'], s: ['des2_'] }, { t: ['desierto'], p: ['des2_fogata'] }],
    vinetas: ['desierto', 'tumba'],
  },
  tumba: {
    piso: 'arenisca', parches: ['arenisca', 'arena'], ambiente: 'cripta', oscuridad: 0.78,
    borde: [], disperso: [{ t: ['tumba'], p: ['canopos', 'guardian', 'trampa', 'obelisco', 'altar'] }, { t: ['desierto'], p: ['jarr', 'vasij', 'hueso'] }],
    grande: [{ t: ['tumba'], p: ['columna', 'sarcofago'] }], luces: [{ t: ['tumba'], p: ['antorcha', 'brasero'] }],
    muroX: ['tum_muro', ['liso', 'signos', 'nicho', 'roto']], muroY: ['tum_muro', ['liso_y', 'signos_y', 'nicho_y', 'roto_y']],
  },
  selva: {
    piso: 'selva', parches: ['selva', 'pantano', 'tierra'], camino: 'tierra', ambiente: 'selva', oscuridad: 0.5,
    borde: [{ t: ['selva', 'arboles'], p: ['arbol', 'ceiba', 'palma', 'mangl'], s: ['sel2_'] }, { t: ['selva'], p: ['sel2_arbol_gigante', 'sel2_bambu', 'sel2_helecho'] }],
    disperso: [{ t: ['selva'], p: ['helecho', 'hongo', 'enred', 'flor', 'totem', 'calav', 'capullo', 'raiz', 'tronco', 'planta'], s: ['sel2_'] },
      { t: ['selva'], p: ['sel2_helecho', 'sel2_planta', 'sel2_tronco_podrido', 'sel2_raices', 'sel2_hongos', 'sel2_flor_carnivora', 'sel2_ranas', 'sel2_nido', 'sel2_cadaver', 'sel2_trampa', 'sel2_calaveras_estacas', 'sel2_charca'] }],
    grande: [{ t: ['selva', 'arboles'], p: ['arbol', 'ceiba', 'palma'], s: ['sel2_'] }, { t: ['templo_selva'], p: ['idolo', 'estatua', 'columna', 'muro_musgo'] }, { t: ['selva'], p: ['sel2_arbol_gigante', 'sel2_idolo', 'sel2_cabeza_colosal', 'sel2_ruina', 'sel2_totem', 'sel2_choza', 'sel2_jaula'] }],
    luces: [{ t: ['selva'], p: ['antorcha', 'tiki', 'fuego'], s: ['sel2_'] }, { t: ['templo_selva'], p: ['brasero'] }, { t: ['selva'], p: ['sel2_fogata_tribal', 'sel2_altar'] }],
    vinetas: ['templo'],
  },
  templo: {
    piso: 'arenisca', parches: ['arenisca', 'selva', 'lajas_musgo'], ambiente: 'selva', oscuridad: 0.72,
    borde: [], disperso: [{ t: ['templo_selva'], p: ['idolo', 'estatua', 'altar', 'pedestal', 'calzada'] }, { t: ['selva'], p: ['helecho', 'hongo', 'calav', 'raiz'] }],
    grande: [{ t: ['templo_selva'], p: ['columna'] }], luces: [{ t: ['templo_selva'], p: ['brasero'] }],
    muroX: ['tem_muro_glifos', ['entero', 'roto']], muroY: ['tem_muro_glifos', ['entero_y', 'roto_y']],
  },
  nieve: {
    piso: 'nieve', parches: ['nieve', 'hielo', 'nieve'], camino: 'nieve', ambiente: 'nieve', oscuridad: 0.25,
    borde: [{ t: ['nieve'], p: ['pino', 'arbol', 'roca'] }, { t: ['arboles'], p: ['pino'], v: (v) => /nevad/.test(v) }, { t: ['nieve'], p: ['nie2_pino', 'nie2_bosquecillo', 'nie2_arbol_muerto'] }],
    disperso: [{ t: ['nieve'], p: ['roca', 'ventis', 'tronco', 'poste', 'totem', 'barric', 'estand', 'jaula', 'trineo'] },
      { t: ['nieve'], p: ['nie2_roca', 'nie2_ventisquero', 'nie2_tronco_caido', 'nie2_cadaver', 'nie2_lena', 'nie2_escudos', 'nie2_hito', 'nie2_osamenta', 'nie2_cuerno', 'nie2_piedra_runica', 'nie2_estandarte', 'nie2_trineo', 'nie2_tumulo', 'nie2_soldado_hielo'] }],
    grande: [{ t: ['nieve'], p: ['pino', 'torre', 'catapul', 'altar'] }, { t: ['nieve'], p: ['nie2_pino', 'nie2_mamut', 'nie2_cabana', 'nie2_tienda', 'nie2_totem', 'nie2_secadero', 'nie2_horca'] }],
    luces: [{ t: ['nieve'], p: ['fuego', 'fogat', 'antorch', 'brasero', 'nie2_hoguera', 'nie2_brasero', 'nie2_runa_viva'] }],
    vinetas: ['nieve'],
  },
  hielo: {
    piso: 'hielo', parches: ['hielo', 'nieve', 'cueva'], ambiente: 'cripta', oscuridad: 0.66,
    borde: [], disperso: [{ t: ['hielo'], p: ['puas', 'cristales', 'cuerpo', 'roca', 'estanque'] },
      { t: ['hielo'], p: ['hie2_estalactita', 'hie2_cadaver', 'hie2_escarcha', 'hie2_osamenta', 'hie2_roca', 'hie2_charco', 'hie2_cofre', 'hie2_lago', 'hie2_erupcion'] }],
    grande: [{ t: ['hielo'], p: ['pilar', 'hie2_columna', 'hie2_serac', 'hie2_estatua', 'hie2_pilar_runa', 'hie2_arbol', 'hie2_sarcofago', 'hie2_espejo', 'hie2_pozo'] }],
    luces: [{ t: ['hielo'], p: ['antorcha', 'hie2_cristal', 'hie2_brasero', 'hie2_altar'] }],
    deco: [{ t: ['hielo'], p: ['hie2_trono', 'hie2_barco', 'hie2_cascada', 'hie2_portal'] }],
    organica: 'nieve',
    muroX: ['hie_muro', ['x', 'x_alta']], muroY: ['hie_muro', ['y', 'y_alta']],
  },
  infierno: {
    piso: 'tierra_infierno', parches: ['tierra_infierno', 'lava_grietas', 'hueso'], camino: 'tierra_infierno', ambiente: 'infierno', oscuridad: 0.55,
    borde: [{ t: ['infierno'], p: ['aguja', 'roca', 'espin', 'obsid'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_roca', 'inf2_obsidiana', 'inf2_espina', 'inf2_arbol'] }],
    disperso: [{ t: ['infierno'], p: ['huesos', 'empalados', 'cadenas', 'jaula', 'estatua', 'pentagrama', 'grieta'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_roca', 'inf2_obsidiana', 'inf2_grieta', 'inf2_charca_lava', 'inf2_fumarola', 'inf2_empalado', 'inf2_cadenas', 'inf2_ganchos', 'inf2_pinchos', 'inf2_cuerpos', 'inf2_sangre', 'inf2_espina', 'inf2_caldero', 'inf2_huevo', 'inf2_carne', 'inf2_estandarte'] }],
    grande: [{ t: ['infierno'], p: ['aguja', 'estatua', 'lago'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_coloso', 'inf2_craneo', 'inf2_estatua', 'inf2_ruina', 'inf2_jaula', 'inf2_osario', 'inf2_geiser', 'inf2_obelisco', 'inf2_arbol'] }],
    luces: [{ t: ['infierno'], p: ['brasero', 'pilar_luz', 'forja'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_brasero', 'inf2_pira', 'inf2_columna_fuego'] }],
    vinetas: ['infierno'],
  },
  santuario: {
    piso: 'tierra_infierno', parches: ['hueso', 'tierra_infierno', 'pentagrama'], ambiente: 'infierno', oscuridad: 0.7,
    borde: [], disperso: [{ t: ['infierno'], p: ['huesos', 'empalados', 'cadenas', 'jaula', 'sello', 'pentagrama'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_empalado', 'inf2_cadenas', 'inf2_ganchos', 'inf2_pinchos', 'inf2_cuerpos', 'inf2_sangre', 'inf2_carne', 'inf2_huevo', 'inf2_caldero'] }],
    grande: [{ t: ['infierno'], p: ['estatua', 'aguja'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_jaula', 'inf2_altar', 'inf2_craneo', 'inf2_trono', 'inf2_osario', 'inf2_obelisco'] }],
    luces: [{ t: ['infierno'], p: ['brasero', 'pilar_luz'], s: ['inf2_'] }, { t: ['infierno'], p: ['inf2_brasero', 'inf2_pira', 'inf2_pentaculo'] }],
    muroX: ['inf_muro_carne', ['liso', 'costillas']], muroY: ['inf_muro_carne', ['liso_y', 'costillas_y']],
  },
  cueva: {
    piso: 'cueva', parches: ['cueva', 'tierra'], ambiente: 'cripta', oscuridad: 0.8,
    borde: [], disperso: [{ t: ['cueva'], p: ['estalag', 'roca', 'escomb', 'hueso', 'costill', 'hongo', 'telar', 'raiz', 'cristal', 'poza'], s: ['cue2_'] },
      { t: ['cueva'], p: ['cue2_estalagmitas', 'cue2_estalactitas_caidas', 'cue2_cristales_suelo', 'cue2_charca', 'cue2_nido_huesos', 'cue2_capullos', 'cue2_aventurero', 'cue2_pertrechos', 'cue2_grieta_vapor', 'cue2_gours'] }],
    grande: [{ t: ['cueva'], p: ['columna'], s: ['cue2_'] }, { t: ['cueva'], p: ['cue2_columna', 'cue2_pilar_roca', 'cue2_hongo_gigante', 'cue2_campamento', 'cue2_sima'] }],
    luces: [{ t: ['cueva'], p: ['antorcha', 'hongos'], s: ['cue2_'] }, { t: ['cueva'], p: ['cue2_drusa', 'cue2_cristal_gigante', 'cue2_hongos_luz'] }],
    deco: [{ t: ['cueva'], p: ['cue2_lago_negro'] }],
    organica: true,
    muroX: ['cue_muro', ['x', 'x_alta']], muroY: ['cue_muro', ['y', 'y_alta']],
  },
  // acto 6: la ciudad ahogada (afuera) y su catedral (adentro). Mezclan lo nuevo de la Forja con lo que existe
  ahogada: {
    piso: 'lajas_musgo', parches: ['agua', 'pantano', 'ladrillo_cloaca'], camino: 'empedrado', ambiente: 'noche', oscuridad: 0.6,
    borde: [{ t: ['ahogada' as Tema], p: ['casco', 'ruina', 'muro'], s: ['ahg_'] }, { t: ['ahogada' as Tema], p: ['ahg_roca_percebes', 'ahg_arrecife_huesos', 'ahg_mastil_caido', 'ahg_casco_costillar'] }, { t: ['arboles'], p: ['muert', 'seco'] }],
    disperso: [{ t: ['ahogada' as Tema], p: [''], s: ['ahg_'] }, { t: ['cloaca'], p: ['charco', 'barril', 'desague'] }, { t: ['cementerio'], p: ['losa', 'cruz', 'urna', 'ataud'] }, { t: ['ahogada' as Tema], p: ['ahg_tablones', 'ahg_vela_raida', 'ahg_timon', 'ahg_barril_marino', 'ahg_nasa', 'ahg_cofre_barco', 'ahg_red_huesos', 'ahg_cadena_ancla', 'ahg_charco_marea', 'ahg_coral_hueso', 'ahg_concha_gigante', 'ahg_roca_percebes', 'ahg_peces_muertos', 'ahg_algas_colgantes', 'ahg_tentaculo', 'ahg_marino_ahogado', 'ahg_cruz_marinos', 'ahg_roseton_caido'] }],
    grande: [{ t: ['ahogada' as Tema], p: ['campana', 'casco', 'torre', 'estatua', 'ancla'], s: ['ahg_'] }, { t: ['ahogada' as Tema], p: ['ahg_casco_proa', 'ahg_casco_popa', 'ahg_casco_costillar', 'ahg_mastil_roto', 'ahg_ancla', 'ahg_bote_roto', 'ahg_casco_bote_colgado', 'ahg_campana_caida', 'ahg_torre_campanario', 'ahg_columna_percebes', 'ahg_arco_hundido', 'ahg_estatua_santo', 'ahg_ballena_huesos', 'ahg_pescadora_estatua', 'ahg_columna_caida_algas'] }],
    luces: [{ t: ['ahogada' as Tema], p: ['farol', 'vela'], s: ['ahg_'] }, { t: ['ahogada' as Tema], p: ['ahg_farol_pescador', 'ahg_boya_campana', 'ahg_torre_farol', 'ahg_pila_ahogada'] }],
    vinetas: ['cementerio'],
  },
  catedral_ahogada: {
    piso: 'baldosa_catedral', parches: ['agua', 'lajas_musgo'], ambiente: 'cripta', oscuridad: 0.82,
    borde: [], disperso: [{ t: ['ahogada' as Tema], p: [''], s: ['ahg_'] }, { t: ['monasterio'], p: ['banco', 'estatua', 'pila', 'charco', 'campana'] }, { t: ['cloaca'], p: ['charco', 'reja'] },
      { t: ['ahogada' as Tema], p: ['ahg_charco_marea', 'ahg_roseton_caido', 'ahg_algas_colgantes', 'ahg_peces_muertos', 'ahg_marino_ahogado', 'ahg_cruz_marinos', 'ahg_coral_hueso', 'ahg_tentaculo', 'ahg_red_huesos'] }],
    grande: [{ t: ['ahogada' as Tema], p: ['campana', 'pilar', 'organo'], s: ['ahg_'] }, { t: ['monasterio'], p: ['pilar'] }, { t: ['ahogada' as Tema], p: ['ahg_columna_percebes', 'ahg_campana_caida', 'ahg_campana_colgante', 'ahg_estatua_santo', 'ahg_columna_caida_algas', 'ahg_arco_hundido'] }],
    luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }, { t: ['ahogada' as Tema], p: ['ahg_pila_ahogada', 'ahg_farol_altar'] }],
    muroX: ['mon_muro_vitral', ['izq', 'izq_roto']], muroY: ['mon_muro_vitral', ['der', 'der_roto']],
    deco: [{ t: ['monasterio'], p: ['altar'] }],
  },
  // acto 7: islas de oro sobre el vacío y el interior del trono
  celestial: {
    piso: 'arenisca', parches: ['arcano', 'fortaleza', 'arenisca'], camino: 'fortaleza', ambiente: 'dia', oscuridad: 0.4,
    borde: [{ t: ['celestial' as Tema], p: ['nube', 'roca', 'isla'], s: ['cel_'] }, { t: ['celestial' as Tema], p: ['cel_nube_ceniza', 'cel_isla_roca', 'cel_cadena_dorada'] }, { t: ['arcano'], p: ['pilar_estrella'] }],
    disperso: [{ t: ['celestial' as Tema], p: [''], s: ['cel_'] }, { t: ['arcano'], p: ['atril', 'pasarela', 'brasero'] }, { t: ['celestial' as Tema], p: ['cel_escombros_marmol', 'cel_piso_roto', 'cel_estatua_suplica', 'cel_corona_caida', 'cel_halo_roto', 'cel_anfora_oro', 'cel_lanza_angel', 'cel_arpa_rota', 'cel_relicario', 'cel_ala_piedra', 'cel_mano_estatua', 'cel_pedestal_vacio', 'cel_estandarte', 'cel_fragmento_flotante'] }],
    grande: [{ t: ['celestial' as Tema], p: ['estatua', 'arco', 'trono', 'columna'], s: ['cel_'] }, { t: ['fortaleza'], p: ['estatua_angel'], s: ['for2_'] }, { t: ['celestial' as Tema], p: ['cel_columna_rota', 'cel_arco_triunfal', 'cel_templo_ruina', 'cel_torre_ruina', 'cel_obelisco_oro', 'cel_angel_caido', 'cel_estatua_angel', 'cel_cabeza_coloso', 'cel_fuente_seca', 'cel_esfera_armilar', 'cel_arbol_oro', 'cel_isla_ruinas', 'cel_isla_roca', 'cel_puerta_cielo', 'cel_jardin_estatuas'] }],
    luces: [{ t: ['celestial' as Tema], p: ['luz', 'brasero'], s: ['cel_'] }, { t: ['celestial' as Tema], p: ['cel_brasero_blanco', 'cel_candelabro_oro', 'cel_rayo_luz'] }],
  },
  // las Islas de Oro: mazmorra de islas como el abismo, con bordes de oro y escaleras flotantes entre isla e isla
  celestial_islas: {
    piso: 'arenisca', parches: ['arcano', 'fortaleza', 'arenisca'], ambiente: 'dia', oscuridad: 0.42,
    borde: [], disperso: [{ t: ['celestial' as Tema], p: ['cel_escombros_marmol', 'cel_piso_roto', 'cel_estatua_suplica', 'cel_corona_caida', 'cel_halo_roto', 'cel_anfora_oro', 'cel_lanza_angel', 'cel_arpa_rota', 'cel_relicario', 'cel_ala_piedra', 'cel_mano_estatua', 'cel_pedestal_vacio', 'cel_estandarte', 'cel_fragmento_flotante'] }],
    grande: [{ t: ['celestial' as Tema], p: ['cel_columna_rota', 'cel_arco_triunfal', 'cel_templo_ruina', 'cel_obelisco_oro', 'cel_angel_caido', 'cel_estatua_angel', 'cel_fuente_seca', 'cel_esfera_armilar', 'cel_arbol_oro', 'cel_jardin_estatuas', 'cel_cabeza_coloso'] }],
    luces: [{ t: ['celestial' as Tema], p: ['cel_brasero_blanco', 'cel_candelabro_oro', 'cel_rayo_luz'] }],
    deco: [{ t: ['celestial' as Tema], p: ['cel_puerta_cielo', 'cel_torre_ruina', 'cel_ojo_cielo'] }],
    islas: { borde: 'cel_isla_borde', puente: 'abi_escalones', mapa: { s: 'esquina_s', e: 'esquina_e', n: 'esquina_n', o: 'esquina_o', tramo: 'firmes', tramo_y: 'firmes_y', pilar: 'sueltos', pilar_y: 'sueltos_y', roto: 'sueltos', roto_y: 'sueltos_y' },
      vacio: [{ t: ['celestial' as Tema], p: ['cel_isla_ruinas', 'cel_isla_roca', 'cel_fragmento_flotante', 'cel_cadena_dorada', 'cel_nube_ceniza', 'cel_ojo_cielo', 'cel_torre_ruina'] }, { t: ['abismo' as Tema], p: ['abi_estrellas', 'abi_fragmentos'] }] },
  },
  celestial_interior: {
    piso: 'fortaleza', parches: ['arcano', 'arenisca'], ambiente: 'cripta', oscuridad: 0.68,
    borde: [], disperso: [{ t: ['celestial' as Tema], p: [''], s: ['cel_'] }, { t: ['arcano'], p: ['atril', 'estante', 'cofre'] }, { t: ['celestial' as Tema], p: ['cel_escombros_marmol', 'cel_estatua_suplica', 'cel_corona_caida', 'cel_halo_roto', 'cel_anfora_oro', 'cel_relicario', 'cel_arpa_rota', 'cel_pedestal_vacio', 'cel_grieta_vacio'] }],
    grande: [{ t: ['fortaleza'], p: ['pilar', 'estatua_angel'], s: ['for2_'] }, { t: ['celestial' as Tema], p: ['cel_columna_rota', 'cel_estatua_angel', 'cel_altar_sed', 'cel_fuente_seca', 'cel_esfera_armilar', 'cel_obelisco_oro'] }],
    luces: [{ t: ['fortaleza'], p: ['brasero'], s: ['for2_'] }, { t: ['celestial' as Tema], p: ['cel_brasero_blanco', 'cel_candelabro_oro'] }],
    deco: [{ t: ['celestial' as Tema], p: ['cel_columnata', 'cel_balaustrada', 'cel_escalera_oro'] }],
    muroX: ['for_muro_runas', ['recto', 'roto', 'torre']], muroY: ['for_muro_runas', ['recto_y', 'roto_y', 'torre_y']],
  },
  // temas nuevos de la Forja: cada lista mezcla lo nuevo (cuando llegue) con lo que ya existe, así funcionan desde hoy
  mina: {
    piso: 'cueva', parches: ['cueva', 'tierra'], ambiente: 'cripta', oscuridad: 0.84,
    borde: [], disperso: [{ t: ['mina' as Tema], p: [''], s: ['min_'] }, { t: ['cueva'], p: ['escomb', 'roca', 'hueso', 'cristal', 'estalag'], s: ['cue2_'] },
      { t: ['mina' as Tema], p: ['min_vagoneta_volcada', 'min_vagoneta_rota', 'min_viga_caida', 'min_herramientas', 'min_pico_clavado', 'min_veta', 'min_derrumbe', 'min_polvora', 'min_cajones', 'min_minero_muerto', 'min_carretilla', 'min_mineral', 'min_bomba'] }],
    grande: [{ t: ['mina' as Tema], p: ['vagon', 'grua', 'puntal', 'torno', 'polea'], s: ['min_'] }, { t: ['mina' as Tema], p: ['min_montacargas', 'min_torno', 'min_polea', 'min_tolva', 'min_pozo', 'min_mesa_capataz', 'min_andamio', 'min_escalera'] }],
    luces: [{ t: ['mina' as Tema], p: ['farol', 'lampara', 'antorcha'], s: ['min_'] }, { t: ['mina' as Tema], p: ['min_linterna', 'min_horno'] }],
    muroX: ['cue_muro', ['x', 'x_alta']], muroY: ['cue_muro', ['y', 'y_alta']],
    murosAlt: [[['min_pared_veta', ['oro', 'hierro', 'sangre']], ['min_pared_veta', ['oro_y', 'hierro_y', 'sangre_y']]]],
    rieles: true,
  },
  cripta: {
    piso: 'lajas', parches: ['lajas', 'hueso', 'lajas_musgo'], ambiente: 'cripta', oscuridad: 0.84,
    borde: [], disperso: [{ t: ['cripta' as Tema], p: ['cri_pila_craneos', 'cri_sangre_seca', 'cri_lapida_suelo', 'cri_vasijas', 'cri_telarana', 'cri_cofres_osarios', 'cri_cuerpo_amortajado', 'cri_mesa_embalsamar', 'cri_relicario', 'cri_atril', 'cri_estandarte', 'cri_crucifijo', 'cri_pila_agua', 'cri_tumba_abierta', 'cri_pozo_huesos', 'cri_sello_suelo', 'cri_jaula_colgante'] }, { t: ['catacumbas'], p: ['cat2_huesos_suelo', 'cat2_rata', 'cat2_gotera'] }],
    grande: [{ t: ['cripta' as Tema], p: ['cri_sarcofago', 'cri_estatua_guardian', 'cri_pilar', 'cri_altar_huesos', 'cri_columna_calaveras'] }],
    luces: [{ t: ['cripta' as Tema], p: ['cri_candelabro', 'cri_brasero_huesos', 'cri_lampara_aceite'], v: (v) => !/_der$/.test(v) }],
    deco: [{ t: ['cripta' as Tema], p: ['cri_altar_huesos', 'cri_escalera_caracol'] }],
    muroX: ['cri_muro', ['liso', 'agrietado', 'hornacina']], muroY: ['cri_muro', ['liso_der', 'agrietado_der']],
    murosAlt: [
      [['cri_muro_nichos', ['huesos', 'calaveras', 'mixto', 'saqueado']], ['cri_muro_nichos', ['huesos_der', 'calaveras_der']]],
      [['cri_osario_pared', ['calaveras', 'huesos_cruzados', 'roseton', 'arco']], ['cri_osario_pared', ['calaveras_der', 'huesos_cruzados_der']]],
    ],
  },
  casa: {
    piso: 'madera', parches: ['madera', 'madera', 'lajas'], ambiente: 'cripta', oscuridad: 0.72,
    borde: [], disperso: [{ t: ['muebles' as Tema], p: ['mue_mesa_redonda', 'mue_mesita', 'mue_mesa_rota', 'mue_silla', 'mue_banco', 'mue_taburete', 'mue_jergon', 'mue_catre', 'mue_estante_caido', 'mue_escritorio', 'mue_comoda', 'mue_alfombra', 'mue_barril_mesa', 'mue_caldero'] }, { t: ['catacumbas'], p: ['cat2_rata', 'cat2_huesos_suelo'] }],
    grande: [{ t: ['muebles' as Tema], p: ['mue_cama_dosel', 'mue_armario', 'mue_estante_libros', 'mue_mesa_banquete', 'mue_fogon'] }],
    luces: [{ t: ['muebles' as Tema], p: ['mue_candelabro', 'mue_velas'] }],
    deco: [{ t: ['muebles' as Tema], p: ['mue_mesa_alquimista', 'mue_mesa_mapas', 'mue_repisa_frascos'] }],
  },
  fortaleza: {
    piso: 'lajas', parches: ['lajas', 'fortaleza', 'lajas_musgo'], ambiente: 'cripta', oscuridad: 0.7,
    borde: [], disperso: [{ t: ['fortaleza'], p: ['for2_escombros', 'for2_pertrechos', 'for2_barricada', 'for2_cadaver', 'for2_estandarte', 'for2_caldero_aceite', 'for2_tumba'] }],
    grande: [{ t: ['fortaleza'], p: ['for2_columna', 'for2_armeria', 'for2_catapulta', 'for2_ballesta', 'for2_estatua_rey', 'for2_celda', 'for2_potro', 'for2_horca', 'for2_aljibe', 'for2_campana'] }],
    luces: [{ t: ['fortaleza'], p: ['for2_brasero', 'for2_antorchero'] }],
    deco: [{ t: ['fortaleza'], p: ['for2_trono', 'for2_mesa_guerra', 'for2_torre'] }],
    muroX: ['for2_muralla', ['recta', 'saeteras', 'contrafuerte', 'rota']], muroY: ['for2_muralla', ['recta_y', 'saeteras_y', 'contrafuerte_y']],
    murosAlt: [[['for2_almena', ['recta', 'matacan', 'estandarte', 'rota']], ['for2_almena', ['recta_y', 'matacan_y', 'estandarte_y']]]],
  },
  abismo: {
    piso: 'tierra_infierno', parches: ['hueso', 'tierra_infierno', 'pentagrama'], ambiente: 'infierno', oscuridad: 0.9,
    borde: [], disperso: [{ t: ['abismo' as Tema], p: [''], s: ['abi_'] }, { t: ['infierno'], p: ['huesos', 'cadenas', 'grieta', 'sello'], s: ['inf2_'] },
      { t: ['abismo' as Tema], p: ['abi_runa', 'abi_circulo_runas', 'abi_grieta', 'abi_reliquia', 'abi_jaula', 'abi_farol', 'abi_cristal_vacio', 'abi_almas'] }],
    islas: { borde: 'abi_borde', puente: 'abi_puente', vacio: [{ t: ['abismo' as Tema], p: ['abi_isla', 'abi_islote', 'abi_cadena', 'abi_pilar', 'abi_torre_invertida', 'abi_fragmentos', 'abi_ojos', 'abi_niebla', 'abi_espiral', 'abi_estrellas', 'abi_tentaculos', 'abi_raices', 'abi_estatua', 'abi_costillar', 'abi_mano', 'abi_campana', 'abi_ancla'] }] },
    grande: [{ t: ['abismo' as Tema], p: ['isla', 'roca', 'aguja', 'puente', 'monolito'], s: ['abi_'] }, { t: ['abismo' as Tema], p: ['abi_ruina', 'abi_altar', 'abi_trono', 'abi_puerta', 'abi_obelisco', 'abi_arbol_borde', 'abi_portal', 'abi_plataforma'] }],
    luces: [{ t: ['abismo' as Tema], p: ['brasero', 'cristal', 'luz'], s: ['abi_'] }, { t: ['abismo' as Tema], p: ['abi_runa', 'abi_farol'] }],
    muroX: ['inf_muro_carne', ['liso', 'costillas']], muroY: ['inf_muro_carne', ['liso_y', 'costillas_y']],
  },
};
export const tematica = (t: string) => TEMATICAS[t] ?? TEMATICAS.paramo;
/**
 * La temática de una zona: la de su tema con lo propio de la zona encima (acto2_zonas.ts: piso, muro, lo que se riega). Las
 * zonas sin variante (o con `__acto2Viejo`) son su tema tal cual.
 */
const cacheTemZona = new Map<string, Tematica>();
export function tematicaDe(def: DefZona): Tematica {
  const base = tematica(def.tema), vz = varianteDe(def.id);
  if (!vz) return base;
  let t = cacheTemZona.get(def.id);
  if (!t) {
    t = { ...base } as Tematica;
    for (const k of ['piso', 'parches', 'camino', 'oscuridad', 'borde', 'disperso', 'grande', 'luces', 'deco', 'muroX', 'muroY', 'organica'] as const) if ((vz as any)[k] !== undefined) (t as any)[k] = (vz as any)[k];
    if (vz.muroX) t.murosAlt = [];
    cacheTemZona.set(def.id, t);
  }
  return t;
}

// ------------------------------------------------------------------ construcción
class Constructor {
  z: Zona; r: () => number;
  constructor(z: Zona) { this.z = z; this.r = rng(z.semilla * 9301 + 49297); }
  libre(x0: number, y0: number, w: number, h: number) {
    const z = this.z;
    if (x0 < 0 || y0 < 0 || x0 + w > z.W || y0 + h > z.H) return false;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (z.bloq[y * z.W + x]) return false;
    return true;
  }
  poner(d: ObjetoDef | undefined | string, cx: number, cy: number, v?: string, forzar = false, tag?: string, dato?: any): ObjZ | null {
    if (!d) return null;
    const def = typeof d === 'string' ? defPorId(d) : d;
    if (!def) return null;
    const vv = v && def.variantes.includes(v) ? v : def.variantes[Math.floor(this.r() * def.variantes.length)];
    const [hw, hh] = huellaDe(def, vv);
    const x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2);
    if (!forzar && !this.libre(x0, y0, hw, hh)) return null;
    const z = this.z;
    // dentro de un claro de pelea solo va lo de su escena y lo que pasó ahí (el vacío es parte del diseño)
    if (!forzar && z.claros && !def.plano && this.capa !== 'escena' && this.capa !== 'horror' && this.capa !== 'jefe') for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (z.claros[y * z.W + x]) return null;
    // no tapar las celdas reservadas (caminos, entradas)
    if (!forzar) for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (this.reserva[y * z.W + x]) return null;
    const bloquea = !!def.bloquea && !def.plano;
    if (bloquea) for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && z.bloq[y * z.W + x] !== 2) z.bloq[y * z.W + x] = 1;
    else if (!def.plano) for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) z.bloq[y * z.W + x] = 3; // ocupado sin bloquear (para no apilar)
    const o: ObjZ = { id: def.id, v: vv, cx: Math.round(cx), cy: Math.round(cy), hw, hh, bloquea, tag, dato };
    if (this.capa) o.capa = this.capa;
    z.objetos.push(o);
    return o;
  }
  reserva!: Uint8Array;
  /** El paso de la generación que está poniendo (se anota en cada objeto, ver ObjZ.capa). */
  capa?: string;
  sel(ss: Sel[] | undefined): { d: ObjetoDef; v: (v: string) => boolean }[] {
    const out: { d: ObjetoDef; v: (v: string) => boolean }[] = [];
    for (const s of ss ?? []) for (const d of buscar(s.t, s.p, s.s)) out.push({ d, v: s.v ?? (() => true) });
    return out;
  }
  /** Riega objetos al azar. `separar` > 0: no repite el mismo objeto a menos de esa distancia (nada grande repetido en pantalla). */
  regar(ss: Sel[] | undefined, n: number, x0: number, y0: number, x1: number, y1: number, cerca?: (x: number, y: number) => boolean, separar = 0) {
    const op = this.sel(ss); if (!op.length) return;
    const c0 = this.capa; this.capa ??= 'riego';
    for (let i = 0, k = 0; i < n && k < n * 10; k++) {
      const o = op[Math.floor(this.r() * op.length)];
      const vs = o.d.variantes.filter(o.v); if (!vs.length) continue;
      const x = x0 + Math.floor(this.r() * (x1 - x0)), y = y0 + Math.floor(this.r() * (y1 - y0));
      if (cerca && !cerca(x, y)) continue;
      if (this.z.bloq[clamp(y, 0, this.z.H - 1) * this.z.W + clamp(x, 0, this.z.W - 1)]) continue;
      if (separar && this.z.objetos.some((q) => q.id === o.d.id && Math.abs(q.cx - x) + Math.abs(q.cy - y) < separar)) continue;
      if (this.poner(o.d, x, y, vs[Math.floor(this.r() * vs.length)])) i++;
    }
    this.capa = c0;
  }
  /**
   * Riega en racimos: de 3 a 6 piezas del mismo relato (una sola fila de `ss`, una o dos piezas distintas) en una huella
   * compacta, con vacío hasta el racimo siguiente. Antes cada pieza caía suelta y pareja como confeti.
   */
  racimos(ss: Sel[] | undefined, n: number, x0: number, y0: number, x1: number, y1: number, aparte = 9) {
    if (!ss?.length) return;
    const c0 = this.capa; this.capa ??= 'riego';
    const z = this.z, centros: [number, number][] = [];
    for (let i = 0, k = 0; i < n && k < n * 14; k++) {
      const fila = ss[Math.floor(this.r() * ss.length)], op = this.sel([fila]); if (!op.length) continue;
      const x = x0 + Math.floor(this.r() * (x1 - x0)), y = y0 + Math.floor(this.r() * (y1 - y0)), ci = clamp(y, 0, z.H - 1) * z.W + clamp(x, 0, z.W - 1);
      if (z.bloq[ci] || this.reserva[ci] || (z.claros && z.claros[ci])) continue;
      if (centros.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < aparte)) continue;
      const a = op[Math.floor(this.r() * op.length)], b = op[Math.floor(this.r() * op.length)], m = 3 + Math.floor(this.r() * 4);
      let puestos = 0;
      for (let q = 0, t = 0; q < m && t < m * 5; t++) {
        const o = this.r() < 0.7 ? a : b, vs = o.d.variantes.filter(o.v); if (!vs.length) continue;
        const ang = this.r() * Math.PI * 2, d = 0.6 + this.r() * 2.8;
        if (this.poner(o.d, Math.round(x + Math.cos(ang) * d), Math.round(y + Math.sin(ang) * d), vs[Math.floor(this.r() * vs.length)])) { q++; puestos++; }
      }
      if (puestos) { centros.push([x, y]); i++; }
    }
    this.capa = c0;
  }
  piso(id: string, bx: number, by: number) {
    const z = this.z; if (bx < 0 || by < 0 || bx >= z.tw || by >= z.th) return;
    const n = id === 'camino' ? 2 : id === 'pentagrama' ? 1 : id === 'agua' || id === 'lava' || id === 'arcano' ? 2 : id === 'pantano' || id === 'lava_grietas' || id === 'fortaleza' ? 6 : 8; // (los quietos: 8 variantes, y cuál toca la decide la posición, ver variantePiso)
    z.pisos[by * z.tw + bx] = { id, v: Math.floor(this.r() * n) };
  }
  vaciar(bx: number, by: number) {
    const z = this.z; z.pisos[by * z.tw + bx] = null;
    for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) z.bloq[y * z.W + x] = 2;
  }
}

/**
 * El tamaño real de la zona, en baldosas. Las mazmorras crecen sobre lo que dice `tam` para que quepan las salas grandes: 4
 * baldosas por lado donde hay jefe (su sala mide 40 celdas o más) y 2 donde no. Las islas sobre el vacío y las casas no.
 */
export function tamZona(def: DefZona): [number, number] {
  const t = tematica(def.tema);
  if ((globalThis as any).__acto3d && def.id === 'a1_paramo' && !(globalThis as any).__paramoChico) return [34, 34]; // (en 3D los demás mapas del acto miden de 160 a 255: el primero no podía ser el más chico)
  // (el pueblo grande, 7 dic 2026: la zona crece con el trazado, ver pueblo_grande.ts)
  if (def.tipo === 'pueblo' && puebloGrande()) return tamPueblo(def.tam, (PUEBLOS[def.tema] ?? PUEBLOS.paramo).paisaje);
  // (un mundo abierto con monumento de los actos 2 a 7 crece 4 baldosas por lado: el centro es del monumento y su atrio, y sin
  //  eso en los mapas angostos, como el Manglar Negro, el claro del jefe no tenía dónde caber con su ruedo)
  if (def.tipo === 'exterior' && !def.ancla && monumentoDe(def.id) && !(globalThis as any).__sinMonumentos) return [def.tam[0] + 4, def.tam[1] + 4];
  if (def.tipo !== 'mazmorra' || def.casa || t.islas || (globalThis as any).__salasViejas) return def.tam;
  const mas = def.jefe ? 4 : 2;
  return [def.tam[0] + mas, def.tam[1] + mas];
}
function nuevaZona(def: DefZona, semilla: number): Zona {
  const [tw, th] = tamZona(def), W = tw * 5, H = th * 5;
  const t = tematicaDe(def), vz = varianteDe(def.id);
  return {
    id: def.id, nombre: def.nombre, acto: def.acto, nivel: def.nivel, tipo: def.tipo, tw, th, W, H,
    pisos: Array.from({ length: tw * th }, () => ({ id: t.piso, v: 0 })), objetos: [], bloq: new Uint8Array(W * H),
    ambiente: t.ambiente, oscuridad: vz?.oscuridad ?? def.oscuridad ?? t.oscuridad, salidas: [], entradas: {}, spawns: [], explorado: new Uint8Array(tw * th), semilla,
    lluvia: def.lluvia, niebla: def.niebla, ceniza: def.ceniza, nieve: def.nieve, marcas: [],
  };
}

/** Ruido de valor suave para manchas de piso. */
function ruido2(r: () => number, w: number, h: number, escala: number): Float32Array {
  const gw = Math.ceil(w / escala) + 2, gh = Math.ceil(h / escala) + 2, g = Float32Array.from({ length: gw * gh }, () => r());
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = x / escala, fy = y / escala, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
    const s = (a: number) => a * a * (3 - 2 * a);
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
    out[y * w + x] = (a * (1 - s(u)) + b * s(u)) * (1 - s(v)) + (c * (1 - s(u)) + d * s(u)) * s(v);
  }
  return out;
}

// ------------------------------------------------------------------ exterior
function exterior(def: DefZona, semilla: number): Zona {
  const z = nuevaZona(def, semilla), k = new Constructor(z), t = tematicaDe(def), r = k.r, vz = varianteDe(def.id);
  k.reserva = new Uint8Array(z.W * z.H);
  const { tw, th } = z;
  // forma: un manchón irregular que llena casi todo el rectángulo
  const forma = ruido2(r, tw, th, 4);
  // La silueta: antes era el rectángulo entero con el canto mordido, y un mapa así se recorre en línea recta. Ahora el
  // borde entra en ensenadas grandes (entre cuatro y seis, cada una de un tamaño), quedan penínsulas, gargantas y claros,
  // y adentro hay uno o dos macizos que obligan a rodear. El centro (donde va la obra ancla) queda siempre libre y lo que
  // quede suelto del cuerpo principal se borra. Lleva su propio azar para no correr el del resto de la generación.
  let hz = 0; for (let i = 0; i < def.id.length; i++) hz = (hz * 31 + def.id.charCodeAt(i)) >>> 0;   // cada zona, su silueta
  const rs = rng((semilla ^ 0x5f3a91 ^ hz) >>> 0), ens: [number, number, number, number, number][] = [];
  { const sil = vz?.silueta, n = (sil ? sil.ens[0] : 4) + Math.floor(rs() * (sil ? sil.ens[1] + 1 : 3)), per = 2 * (tw + th), paso = per / n, d0 = rs() * per;
    for (let i = 0; i < n; i++) {
      let d = (d0 + i * paso + (rs() - 0.5) * paso * 0.5 + per) % per, cx: number, cy: number;
      if (d < tw) { cx = d; cy = 0; } else if (d < tw + th) { cx = tw - 1; cy = d - tw; } else if (d < 2 * tw + th) { cx = tw - 1 - (d - tw - th); cy = th - 1; } else { cx = 0; cy = th - 1 - (d - 2 * tw - th); }
      const hondo = (0.16 + rs() * 0.17) * (sil?.hondo ?? 1), ancho = 0.12 + rs() * 0.13, enX = cy === 0 || cy === th - 1;
      ens.push([cx, cy, (enX ? ancho : hondo) * tw, (enX ? hondo : ancho) * th, rs() * 6.28]);
    }
    // macizos de adentro: lejos del centro y del borde
    for (let i = 0, m = (sil ? sil.mac[0] : 1) + Math.floor(rs() * (sil ? sil.mac[1] + 1 : 2)); i < m; i++) { const a = rs() * 6.28, q = 0.24 + rs() * 0.08; ens.push([tw / 2 + Math.cos(a) * tw * q, th / 2 + Math.sin(a) * th * q, tw * (0.05 + rs() * 0.04), th * (0.05 + rs() * 0.04), rs() * 6.28]); }
  }
  const enCuadro = (bx: number, by: number) => {
    const ex = Math.min(bx, tw - 1 - bx), ey = Math.min(by, th - 1 - by), borde = Math.min(ex, ey);
    return borde >= 1 && (borde >= 3 || forma[by * tw + bx] > 0.3 + (3 - borde) * 0.12);
  };
  const silueta = new Uint8Array(tw * th);
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!enCuadro(bx, by)) continue;
    const dc = Math.hypot((bx - tw / 2) / tw, (by - th / 2) / th);
    let ok = true;
    if (dc > 0.15) for (const [cx, cy, rx, ry] of ens) { const d = Math.hypot((bx - cx) / rx, (by - cy) / ry); if (d < 0.82 + (forma[by * tw + bx] - 0.5) * 0.7) { ok = false; break; } }
    if (ok) silueta[by * tw + bx] = 1;
  }
  { // solo el cuerpo unido al centro
    const c0 = Math.floor(th / 2) * tw + Math.floor(tw / 2), cola = [c0], visto = new Uint8Array(tw * th); visto[c0] = 1; silueta[c0] = 1;
    while (cola.length) { const q = cola.pop()!, x = q % tw, y = (q / tw) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= tw || Y >= th) continue; const n = Y * tw + X; if (!visto[n] && silueta[n]) { visto[n] = 1; cola.push(n); } } }
    for (let i = 0; i < tw * th; i++) if (!visto[i]) silueta[i] = 0;
  }
  const dentro = (bx: number, by: number) => silueta[by * tw + bx] === 1;
  const manchas = ruido2(r, tw, th, 3), manchas2 = ruido2(r, tw, th, 5);
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!dentro(bx, by)) { k.vaciar(bx, by); continue; }
    const m = manchas[by * tw + bx], m2 = manchas2[by * tw + bx];
    k.piso(vz?.pisoExt?.(bx, by, tw, th, m, m2) ?? (m > 0.62 ? t.parches[0] : m2 > 0.6 ? t.parches[1] : m < 0.25 ? t.parches[2] ?? t.piso : t.piso), bx, by);
  }
  // salidas en los lados y el camino que las une pasando por el centro
  const puntos: [number, number][] = [];

  const enLado = (lado: string): [number, number] => {
    for (let i = 0; i < 200; i++) {
      const u = 0.3 + r() * 0.4;
      let bx = 0, by = 0;
      if (lado === 'n') { bx = Math.floor(u * tw); by = 0; while (by < th - 1 && !z.pisos[by * tw + bx]) by++; }
      else if (lado === 's') { bx = Math.floor(u * tw); by = th - 1; while (by > 0 && !z.pisos[by * tw + bx]) by--; }
      else if (lado === 'o') { by = Math.floor(u * th); bx = 0; while (bx < tw - 1 && !z.pisos[by * tw + bx]) bx++; }
      else { by = Math.floor(u * th); bx = tw - 1; while (bx > 0 && !z.pisos[by * tw + bx]) bx--; }
      if (z.pisos[by * tw + bx]) return [bx * 5 + 2, by * 5 + 2];
    }
    return [Math.floor(z.W / 2), Math.floor(z.H / 2)];
  };
  // las bocas de mazmorra van adentro del mapa, separadas entre sí y de los bordes
  const conMonumento = !def.ancla && !!monumentoDe(def.id);
  const enInterior = (): [number, number] => {
    for (let i = 0; i < 300; i++) {
      const bx = Math.floor((0.18 + r() * 0.64) * tw), by = Math.floor((0.18 + r() * 0.64) * th);
      if (!z.pisos[by * tw + bx]) continue;
      const p: [number, number] = [bx * 5 + 2, by * 5 + 2];
      if (puntos.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 28)) continue;
      // (lejos del monumento de la zona y de lo que lleva alrededor: monumentos.ts)
      if (conMonumento && Math.hypot(p[0] + 2 - z.W / 2, p[1] + 2 - z.H / 2) < 32) continue;
      // (ni en la cuña de la vista desde la avenida: una casa delante del pórtico de Ysmeral tapaba el monumento)
      if (conMonumento) { const ux = p[0] + 2 - (Math.floor(z.W / 2) + 10), uy = p[1] + 2 - (Math.floor(z.H / 2) + 12), du = (ux + uy) / 2, dv = Math.abs(ux - uy) / 2; if (du > -6 && du < 40 && dv < 8 + du * 0.6) continue; }
      return p;
    }
    return [Math.floor(z.W / 2) + Math.floor((r() - 0.5) * 20), Math.floor(z.H / 2) + Math.floor((r() - 0.5) * 20)];
  };
  // entrada principal (de dónde se llega primero): la primera salida
  for (const s of def.salidas) if (s.lado !== 'abajo' && s.lado !== 'casa') puntos.push(enLado(s.lado)); else puntos.push([-999, -999]);
  def.salidas.forEach((s, i) => { if (s.lado === 'abajo' || s.lado === 'casa') puntos[i] = enInterior(); });
  const centro: [number, number] = [Math.floor(z.W / 2), Math.floor(z.H / 2)];
  // ---- los lugares (Rick, 20 nov 2026: "no quiero solo ensanchar, tiene que haber intención en los mundos"). Antes todo se
  // regaba por densidad pareja sobre el mapa y las escenas armadas pedían un rectángulo libre al final: salían 1 de 54 veces.
  // Ahora la zona se piensa primero como tres o cuatro claros de pelea y el hito del acto, con su propio azar: cada claro
  // queda reservado (nada del riego cae adentro), lleva su escena armada contra el fondo y su campamento en el medio, y una
  // senda sale del camino hasta cada uno. Entre dos de ellos, una garganta.
  const lugares: Lugar[] = []; z.lugares = lugares; z.claros = new Uint8Array(z.W * z.H);
  const sinLugares = !!(globalThis as any).__sinLugares || !ESTILO_BORDE[def.tema];
  if (!sinLugares) {
    const rl = rng((semilla ^ 0x2c1b3f ^ hz) >>> 0);
    const cabe = (x: number, y: number, rad: number) => {
      if (x - rad < 4 || y - rad < 4 || x + rad >= z.W - 4 || y + rad >= z.H - 4) return false;
      // (oleada 2: también el medio. Con solo dos aros de muestra, un macizo de 2 x 2 baldosas cabía entero adentro del claro:
      //  el jefe del arrecife salía parado sobre el vacío)
      for (let Y = Math.floor((y - rad * 0.8) / 5); Y <= Math.floor((y + rad * 0.8) / 5); Y++) for (let X = Math.floor((x - rad * 0.8) / 5); X <= Math.floor((x + rad * 0.8) / 5); X++) if (X < 0 || Y < 0 || X >= tw || Y >= th || !z.pisos[Y * tw + X]) return false;
      for (let a = 0; a < 12; a++) for (const f of [1.15, 0.6]) { const X = Math.floor((x + Math.cos(a * 0.5236) * rad * f) / 5), Y = Math.floor((y + Math.sin(a * 0.5236) * rad * f) / 5); if (X < 0 || Y < 0 || X >= tw || Y >= th || !z.pisos[Y * tw + X]) return false; }
      return true;
    };
    const elegir = (rad: number, lejosSalida: number, lejosLugar: number, extra?: (x: number, y: number) => boolean, n = 260): [number, number] | null => {
      let mejor: [number, number] | null = null, bd = -1;
      // (n = 0: recorre todas las celdas sin tirar el azar, para el último intento del hito)
      const nn = n || (z.W - 16) * (z.H - 16);
      for (let i = 0; i < nn; i++) {
        const x = n ? 8 + Math.floor(rl() * (z.W - 16)) : 8 + (i % (z.W - 16)), y = n ? 8 + Math.floor(rl() * (z.H - 16)) : 8 + Math.floor(i / (z.W - 16));
        if (!cabe(x, y, rad) || (extra && !extra(x, y))) continue;
        if (def.rio && !monumentoDe(def.id) && Math.abs(x - z.W / 2) < z.W * 0.19 + rad) continue;
        if (def.rio && monumentoDe(def.id) && [Math.floor(tw / 2) - 9, Math.ceil(tw / 2) + 8].some((c) => Math.abs(x - (c * 5 + 2.5)) < rad + 9)) continue;
        let d = 1e9;
        for (const [a, b] of puntos) d = Math.min(d, Math.hypot(a - x, b - y) - lejosSalida);
        for (const l of lugares) d = Math.min(d, Math.hypot(l.cx - x, l.cy - y) - l.r - rad - lejosLugar);
        // (un monumento de los actos 2 a 7 se mide por su huella de verdad, la obra y su avenida: con un radio de 36 alrededor
        //  del centro el claro del jefe no cabía en ningún lado y el jefe caía al lado de la avenida, sin ruedo)
        if (!def.ancla && monumentoDe(def.id)) { const ax = centro[0], ay = centro[1] + 2, qx = Math.max(ax - 24, Math.min(ax + 16, x)), qy = Math.max(ay - 24, Math.min(ay + 16, y)), t = Math.max(0, Math.min(1, ((x - ax - 10) + (y - ay - 10)) / 36)), sx = ax + 10 + t * 18, sy = ay + 10 + t * 18; d = Math.min(d, Math.hypot(qx - x, qy - y) - rad * 0.8, Math.hypot(sx - x, sy - y) - rad - 4); const mk = monumentoDe(def.id)!.marco; if (mk && mk !== true) for (const [, , dx, dy] of mk.marco) d = Math.min(d, Math.max(Math.abs(ax + dx - x), Math.abs(ay + dy - y)) - 15); }
        else d = Math.min(d, Math.hypot(centro[0] - x, centro[1] - y) - (def.ancla ?? monumentoDe(def.id) ? 36 : 12) - rad);
        if (d > bd) { bd = d; mejor = [x, y]; }
      }
      return bd >= 0 ? mejor : null;
    };
    // el jefe de un mundo abierto pelea en su propio claro, el más grande y sin escena (antes salía en cualquier rincón, con despeje 2)
    if (def.jefe && !(!def.ancla && monumentoDe(def.id))) { for (const rad of [14, 13, 12]) { const q = elegir(rad, 16, 12); if (q) { lugares.push({ cx: q[0], cy: q[1], r: rad, papel: 'claro', escena: 'jefe' }); break; } } }
    // (con un monumento el mapa queda más apretado: si no cupo, un claro un poco más chico y más cerca de las salidas, nunca
    //  sin claro: sin él el jefe caía junto a la avenida y su ruedo bajaba a 2)
    if (def.jefe && !def.ancla && monumentoDe(def.id) && !lugares.some((l) => l.escena === 'jefe')) for (const [rad, ls] of [[14, 21], [14, 21], [13, 20], [13, 20], [12, 19], [12, 19], [11, 18], [11, 18], [10, 17], [10, 17], [9, 16], [12, 10], [10, 6]]) { const q = elegir(rad, ls, 6); if (q) { lugares.push({ cx: q[0], cy: q[1], r: rad, papel: 'claro', escena: 'jefe' }); break; } }
    const nClaros = z.W * z.H > 12000 ? 4 : 3;
    for (let i = 0; i < nClaros; i++) { for (const rad of [10 + Math.floor(rl() * 4), 10, 9]) { const q = elegir(rad, 14, 12) ?? elegir(rad, 12, 7); if (q) { lugares.push({ cx: q[0], cy: q[1], r: rad, papel: 'claro' }); break; } } }
    // (entrega 6) el hito mira a +x +y (lo que ve la cámara: el relato va adelante y lo alto atrás), así que delante necesita su
    // explanada de piso: antes caía de espaldas al vacío o con la selva encima de la cara (la cruz del páramo y el campanario
    // de cara al borde, el tambor de Yhuantl detrás de 17 celdas de árboles) y el héroe no tenía desde dónde mirarlo entero.
    // La explanada queda reservada como un claro más (nada alto cae ahí). `__hitoViejo` vuelve a lo de antes. Después de los
    // claros no se tira más `rl`, así que esto no mueve ningún otro lugar
    // (23 nov) con un monumento la explanada tampoco cae en su obra: el hito del glaciar salía pegado a la Boca del Aliento con la
    // explanada debajo de la pieza de atrás y el héroe no tenía desde dónde mirarlo (t1030); y el hito no cae en la cuña de la avenida
    // (taparía el monumento; en el último intento sí, antes que quedarse sin explanada). `__hitoContraMon` lo deja
    const lejosMon = (px: number, py: number, m: number, cuna = true) => { if (def.ancla || !monumentoDe(def.id) || (globalThis as any).__hitoContraMon) return true; const ax = centro[0], ay = centro[1] + 2, qx = Math.max(ax - 24, Math.min(ax + 16, px)), qy = Math.max(ay - 24, Math.min(ay + 16, py)); if (Math.hypot(qx - px, qy - py) <= m || !cabe(px - 8, py - 8, 8)) return false; if (!cuna) return true; const du = (px - 8 - ax - 10 + py - 8 - ay - 10) / 2, dv = Math.abs(px - 8 - ax - 10 - (py - 8 - ay - 10)) / 2; return !(du > -2 && du < 21 && dv < 6 + du * 0.4); };
    const viejoH = !!(globalThis as any).__hitoViejo, frente = viejoH ? undefined : (x: number, y: number) => cabe(x + 8, y + 8, 6) && puntos.every(([a, b]) => Math.hypot(a - x - 8, b - y - 8) > 16) && lejosMon(x + 8, y + 8, 8);
    const frente2 = viejoH ? undefined : (x: number, y: number) => cabe(x + 7, y + 7, 4) && puntos.every(([a, b]) => Math.hypot(a - x - 7, b - y - 7) > 12) && lejosMon(x + 7, y + 7, 6);
    const frente5 = viejoH ? undefined : (x: number, y: number) => cabe(x + 8, y + 8, 6) && puntos.every(([a, b]) => Math.hypot(a - x - 8, b - y - 8) > 16);
    const frente4 = viejoH ? undefined : (x: number, y: number) => cabe(x + 7, y + 7, 4) && puntos.every(([a, b]) => Math.hypot(a - x - 7, b - y - 7) > 12);
    const frente3 = viejoH ? undefined : (x: number, y: number) => cabe(x + 7, y + 7, 4) && puntos.every(([a, b]) => Math.hypot(a - x - 7, b - y - 7) > 12) && lejosMon(x + 7, y + 7, 1.5, false);
    { const q = elegir(6, 14, 8, frente) ?? elegir(5, 10, 5, frente) ?? (viejoH ? null : elegir(6, 12, 6, frente2) ?? elegir(5, 8, 4, frente2) ?? elegir(6, 14, 8, frente3) ?? elegir(5, 10, 5, frente3) ?? elegir(5, 8, 4, frente3) ?? elegir(6, 14, 8, frente3) ?? elegir(6, 14, 8, frente3) ?? elegir(5, 10, 5, frente3) ?? elegir(5, 10, 5, frente3) ?? elegir(5, 8, 4, frente3) ?? elegir(6, 14, 8, frente3, 0) ?? elegir(5, 8, 4, frente3, 0) ?? elegir(6, 14, 8, frente5, 0) ?? elegir(5, 8, 4, frente4, 0)) ?? (viejoH ? null : elegir(6, 14, 8) ?? elegir(5, 10, 5) ?? elegir(5, 6, 2)); if (q) lugares.push({ cx: q[0], cy: q[1], r: 6, papel: 'hito' }); }
    for (const l of lugares) { const rr = l.r + 0.5; for (let y = Math.floor(l.cy - rr); y <= l.cy + rr; y++) for (let x = Math.floor(l.cx - rr); x <= l.cx + rr; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && Math.hypot(x - l.cx, y - l.cy) <= rr) z.claros[y * z.W + x] = 1; }
    { const lh = lugares.find((l) => l.papel === 'hito'); if (lh && !viejoH) { const ex = lh.cx + 8, ey = lh.cy + 8, rr = 5.5; for (let y = Math.floor(ey - rr); y <= ey + rr; y++) for (let x = Math.floor(ex - rr); x <= ex + rr; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && Math.hypot(x - ex, y - ey) <= rr) z.claros[y * z.W + x] = 1; } }
  }
  const camino = (a: [number, number], b: [number, number], traza?: [number, number][]) => {
    let x = a[0], y = a[1];
    for (let paso = 0; paso < 2000; paso++) {
      traza?.push([x, y]);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H && z.bloq[Y * z.W + X] !== 2) k.reserva[Y * z.W + X] = 1; }
      if (t.camino && r() < 0.5) k.piso(t.camino, Math.floor(x / 5), Math.floor(y / 5));
      if (Math.abs(x - b[0]) + Math.abs(y - b[1]) < 2) break;
      const dx = Math.sign(b[0] - x), dy = Math.sign(b[1] - y);
      if (r() < 0.25) { if (r() < 0.5) x += r() < 0.5 ? 1 : -1; else y += r() < 0.5 ? 1 : -1; }
      else if (Math.abs(b[0] - x) > Math.abs(b[1] - y) ? r() < 0.75 : r() < 0.25) x += dx; else y += dy;
      x = clamp(x, 2, z.W - 3); y = clamp(y, 2, z.H - 3);
    }
  };
  // la pieza ancla: la catedral en el centro, por piezas con su desplazamiento (la Forja da el ancla de cada una);
  // la puerta es la salida y el pie de la escalinata, el punto de llegada
  let anclaObj: ObjZ | null = null; const anclaPiezas: ObjZ[] = [];
  const anc = def.ancla ?? monumentoDe(def.id), ia = anc ? def.salidas.findIndex((s) => s.destino === anc.salida) : -1;
  if (anc) {
    const [ax, ay] = [centro[0], centro[1] + 2];
    for (const [id, dx, dy] of anc.piezas) {
      const d = defPorId(id); if (!d) continue;
      const v = anc.sello && d.variantes.includes('sellada') ? 'sellada' : d.variantes[0];
      const [hw, hh] = huellaDe(d, v);
      const o = k.poner(d, ax + dx, ay + dy, v, true);
      if (!o) continue;
      anclaPiezas.push(o); anclaObj ??= o;
      for (let yy = Math.floor(ay + dy - hh / 2 - 1); yy <= ay + dy + hh / 2 + 1; yy++) for (let xx = Math.floor(ax + dx - hw / 2 - 1); xx <= ax + dx + hw / 2 + 1; xx++) if (xx >= 0 && yy >= 0 && xx < z.W && yy < z.H) k.reserva[yy * z.W + xx] = 1;
    }
    if (anclaObj && ia >= 0) puntos[ia] = [ax + anc.puerta[0], ay + anc.puerta[1]];
    // el atrio de la Forja: tierra pisada bajo la obra, el marco (plaza, sendero, derrumbes, lápidas, faroles, verja y niebla)
    // y la plaza reservada para que el riego al azar no caiga encima
    if (anclaObj && anc.marco) {
      const A: Atrio = anc.marco === true ? ATRIO_CATEDRAL as unknown as Atrio : anc.marco, [t0, t1, t2, t3] = A.tierra;
      for (let by = Math.floor((ay + t1) / 5); by <= Math.floor((ay + t3) / 5); by++) for (let bx = Math.floor((ax + t0) / 5); bx <= Math.floor((ax + t2) / 5); bx++) if (z.pisos[by * z.tw + bx]) k.piso(A.piso ?? 'tierra', bx, by);
      // (lo suelto de un monumento, colosos y escenas, se pone al final de la generación, `asentarAtrio`: si va acá, el riego, la
      // conexión de pasos y el adorno lo quitaban o lo corrían)
      if (anc.marco === true) for (const [id, v, dx, dy] of A.marco) k.poner(id, ax + dx, ay + dy, v, true);
      else { (z as any).atrioPend = A.marco.map(([id, v, dx, dy]) => [id, v, ax + dx, ay + dy]); (z as any).avenidaPend = [ax + anc.puerta[0], ay + anc.puerta[1]]; }
      const [r0, r1, r2, r3] = A.reservar;
      for (let yy = Math.floor(ay + r1); yy <= ay + r3; yy++) for (let xx = Math.floor(ax + r0); xx <= ax + r2; xx++) if (xx >= 0 && yy >= 0 && xx < z.W && yy < z.H) k.reserva![yy * z.W + xx] = 1;
    }
    // la catedral es un hito: se ve desde lejos, así que su terreno (y lo que tapan las torres detrás) ya cuenta como visto
    if (anclaObj && z.explorado) for (let by = Math.floor((ay - 34) / 5); by <= Math.floor((ay + 30) / 5); by++) for (let bx = Math.floor((ax - 34) / 5); bx <= Math.floor((ax + 34) / 5); bx++) if (bx >= 0 && by >= 0 && bx < tw && by < th) z.explorado[by * tw + bx] = 1;
    if (anclaObj && anc.cerca) k.regar(anc.cerca, 18, ax - 20, ay - 22, ax + 20, ay + 16, undefined, 5);
  }
  // (la avenida sale de la puerta por su eje: la catedral hacia +y, un monumento de cara a la cámara por la diagonal)
  const ejeD = (anc as { eje?: string } | undefined)?.eje === 'diag' ? 1 : 0;
  for (const p of puntos) camino(anclaObj && ia >= 0 && p === puntos[ia] ? [p[0] + ejeD, p[1] + 1] : p, anclaObj && ia >= 0 && p === puntos[ia] ? [p[0] + 8 * ejeD, p[1] + 8] : centro);
  // una senda del camino a cada lugar (hasta la celda de camino más cercana) y, en la más larga, la garganta
  const sendas: { l: Lugar; t: [number, number][] }[] = [];
  for (const l of lugares) {
    let bx = centro[0], by = centro[1], bd = Math.hypot(centro[0] - l.cx, centro[1] - l.cy);
    for (let y = 2; y < z.H - 2; y += 2) for (let x = 2; x < z.W - 2; x += 2) if (k.reserva[y * z.W + x] && !z.claros![y * z.W + x]) { const d = Math.hypot(x - l.cx, y - l.cy); if (d < bd) { bd = d; bx = x; by = y; } }
    const t: [number, number][] = []; camino([l.cx, l.cy], [bx, by], t); sendas.push({ l, t });
  }
  if (def.rio) rioDeLava(k, r, def.rio === 'arroyo');
  if (lugares.length) { escenasLugares(k, def, lugares, centro); gargantaDe(k, t, sendas); }
  const desvio = lugares.length && DESVIO[def.id] && !(globalThis as any).__sinDesvios ? trazarDesvio(k, def, semilla ^ hz, puntos, lugares, centro) : null;
  // viñetas: paisajes del motor estampados donde haya lugar
  const vin = vz?.vinetas ?? def.vinetas ?? t.vinetas ?? [];
  const usadas: [number, number, number, number][] = [];
  // (oleada 2: con lugares, dos viñetas estampadas como mucho, y de sus árboles en pie queda la mitad: eran el 10 % del piso tapado)
  const ralo = !(globalThis as any).__sinLugares && !!ESTILO_BORDE[def.tema] && !(globalThis as any).__sinMacizos;
  for (let i = 0; i < Math.min(ralo ? 2 : 4, vin.length + 1) && vin.length; i++) {
    const id = vin[i % vin.length];
    const m = generarPaisaje(id, semilla * 13 + i);
    for (let intento = 0; intento < 30; intento++) {
      const bx = 2 + Math.floor(r() * (tw - m.ancho - 4)), by = 2 + Math.floor(r() * (th - m.alto - 4));
      if (bx < 1 || by < 1) break;
      if (usadas.some(([x, y, w, h]) => bx < x + w + 1 && bx + m.ancho + 1 > x && by < y + h + 1 && by + m.alto + 1 > y)) continue;
      let ok = true;
      for (let y = by; y < by + m.alto && ok; y++) for (let x = bx; x < bx + m.ancho; x++) if (!z.pisos[y * tw + x]) { ok = false; break; }
      if (!ok) continue;
      usadas.push([bx, by, m.ancho, m.alto]);
      for (let y = 0; y < m.alto; y++) for (let x = 0; x < m.ancho; x++) { const p = m.pisos[y * m.ancho + x]; if (p) z.pisos[(by + y) * tw + bx + x] = { ...p }; }
      k.capa = 'vineta';
      for (const o of m.objetos) {
        // las viñetas no tapan el camino ni las salidas
        const cx = o.cx + bx * 5, cy = o.cy + by * 5;
        if (/portal_azul|piedra_viaje|baul/.test(o.id)) continue;
        if (ralo && /^arb_|_pino|_arbol|palmera/.test(o.id) && r() < 0.5) continue;
        k.poner(o.id, cx, cy, o.v);
      }
      k.capa = undefined;
      break;
    }
  }
  // borde: árboles y rocas pegados al vacío
  // (oleada 2: el borde ya no es una fila de árboles sueltos, uno cada dos celdas, que era de donde salía el "todo montado".
  //  Donde el tema tiene arboleda va por macizos, `arb_macizo`: UNA pieza de 9 x 3 con silueta, a lo largo del filo, o un nudo
  //  de 5 x 5 donde dobla, con claros entre uno y otro; entre macizos, alguna roca suelta del tema y nada más)
  const bordes = k.sel(t.borde);
  const ESPECIE_MACIZO: Record<string, string> = { paramo: 'muerto', cementerio: 'muerto', nieve: 'pinar', selva: 'selva', desierto: 'palmar' };
  const esp = sinLugares || (globalThis as any).__sinMacizos ? undefined : ESPECIE_MACIZO[def.tema], dMac = defPorId('arb_macizo');
  const vacioEn = (x: number, y: number) => x < 0 || y < 0 || x >= z.W || y >= z.H || z.bloq[y * z.W + x] === 2;
  if (esp && dMac) {
    const puestos: [number, number][] = [];
    for (let cy = 3; cy < z.H - 3; cy += 3) for (let cx = 3; cx < z.W - 3; cx += 3) {
      if (vacioEn(cx, cy)) continue;
      // ¿a qué lado queda el vacío? (a 3 o 4 celdas)
      const n = vacioEn(cx, cy - 3) || vacioEn(cx, cy - 4), su = vacioEn(cx, cy + 3) || vacioEn(cx, cy + 4), o = vacioEn(cx - 3, cy) || vacioEn(cx - 4, cy), e = vacioEn(cx + 3, cy) || vacioEn(cx + 4, cy);
      if (!n && !su && !o && !e) continue;
      const azar = r(), nudo = n && o, enX = n;
      // lo alto atrás, lo bajo adelante: un macizo solo donde el vacío queda al norte o al oeste (arriba en pantalla). En el
      // frente (vacío al sur o al este) taparía el piso que tiene detrás: ahí van las rocas bajas del tema
      if (su || e) continue;
      // (el desierto es abierto: palmares contados; la selva y el bosque cierran más)
      if (azar > (def.tema === 'desierto' ? 0.3 : def.tema === 'selva' ? 0.62 : 0.5)) continue;
      if (puestos.some(([a, b]) => Math.abs(a - cx) < (nudo || enX ? 11 : 5) && Math.abs(b - cy) < (nudo || !enX ? 11 : 5))) continue;
      const v = nudo ? `${esp}_nudo` : `${esp}_${enX ? 'x' : 'y'}${azar * 97 % 1 < 0.5 ? '' : '2'}`;
      if (k.poner(dMac, cx, cy, v)) puestos.push([cx, cy]);
    }
  }
  const rocas = esp ? bordes.filter((o) => !/^arb_|arbol|pino|palm|ceiba|mangl|bambu|helecho|bosquecillo/.test(o.d.id)) : bordes;
  if (rocas.length) for (let cy = 1; cy < z.H - 1; cy += 2) for (let cx = 1; cx < z.W - 1; cx += 2) {
    if (z.bloq[cy * z.W + cx] === 2) continue;
    let cercaVacio = false;
    const fr = sinLugares ? 4 : 2; for (let dy = -fr; dy <= fr && !cercaVacio; dy++) for (let dx = -fr; dx <= fr; dx++) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X] === 2) { cercaVacio = true; break; } }
    if (cercaVacio && r() < (esp ? 0.1 : sinLugares ? 0.55 : 0.3)) { const o = rocas[Math.floor(r() * rocas.length)]; const vs = o.d.variantes.filter(o.v); if (vs.length) k.poner(o.d, cx, cy, vs[Math.floor(r() * vs.length)]); }
  }
  // grandes y dispersos
  const area = z.W * z.H, dens = def.densidad ?? 1;
  if (sinLugares) {
    k.regar(t.grande, Math.floor((area / 900) * dens), 3, 3, z.W - 3, z.H - 3, undefined, 26);
    k.regar(t.disperso, Math.floor((area / 260) * dens), 2, 2, z.W - 2, z.H - 2);
  } else {
    // lo grande, la mitad y más separado (son hitos menores); lo disperso, en racimos con vacío entre uno y otro
    k.regar(t.grande, Math.floor((area / 1500) * dens), 3, 3, z.W - 3, z.H - 3, undefined, 30);
    k.racimos(t.disperso, Math.floor((area / 1900) * dens), 3, 3, z.W - 3, z.H - 3);
  }
  k.regar(t.luces, Math.floor(area / 2600), 4, 4, z.W - 4, z.H - 4);
  const extraZ = (vz?.extra as Sel[] | undefined) ?? def.extra;
  if (extraZ) k.regar(extraZ, Math.floor((area / (sinLugares ? 1100 : 1700)) * dens), 4, 4, z.W - 4, z.H - 4, undefined, 12);
  if (def.tipo === 'exterior') k.regar([{ t: ['misterio' as Tema], p: ['arbol_rostros', 'manos', 'ojos', 'estatua', 'pozo'] }], 2 + Math.floor(area / 5000), 4, 4, z.W - 4, z.H - 4);
  // salidas reales
  def.salidas.forEach((s, i) => {
    const [cx, cy] = puntos[i];
    const sal: Salida = { cx, cy, destino: s.destino, entrada: s.entrada, nombre: s.nombre };
    if (i === ia && anclaObj) { sal.obj = anclaObj; sal.piezas = anclaPiezas; if (anc!.sello) sal.sello = anc!.sello; if (anc!.herida) sal.herida = anc!.herida; }
    else if (s.lado === 'abajo') {
      // entrada a una mazmorra: una boca de cripta o cueva
      const boca = def.tema === 'desierto' ? 'tum_entrada' : def.tema === 'cementerio' ? 'cem_entrada_cripta' : def.tema === 'nieve' ? 'cue_entrada' : def.tema === 'selva' ? 'tem_escalinata' : def.tema === 'infierno' ? 'inf_portal_rojo' : 'com_cueva';
      const o = k.poner(boca, cx, cy - 3, undefined, true);
      if (o) sal.obj = o;
    } else if (s.lado === 'casa') {
      // una casa abandonada: la puerta queda de frente, sobre el punto de la salida
      // (entrega 4: el azar iba adentro del `find`, una tirada por cada pieza del catálogo hasta dar con la casa; agregar
      //  cualquier pieza corría el azar de todo lo que venía después. Ahora se tira una vez)
      const ids = CASAS_PIEZA[def.tema] ?? CASAS_PIEZA.paramo, idCasa = ids[Math.floor(r() * ids.length)], d = defPorId(idCasa) ?? defPorId('casa_piedra');
      if (d) { const v = d.variantes[Math.floor(r() * d.variantes.length)], [, hh] = huellaDe(d, v); const o = k.poner(d, cx, cy - Math.ceil(hh / 2) - 1, v, true); if (o) sal.obj = o; }
    }
    z.salidas.push(sal);
    const lk = s.lado === 'abajo' ? 'boca' : s.lado === 'casa' ? 'casa_' + s.destino : s.lado;
    z.entradas[lk] = [cx + (s.lado === 'o' ? 3 : s.lado === 'e' ? -3 : 0), cy + (s.lado === 'n' ? 3 : s.lado === 's' ? -3 : s.lado === 'abajo' || s.lado === 'casa' ? 3 : 0)];
    z.entradas['salida_' + s.destino] = z.entradas[lk];
  });
  // (7 dic) la casa o la boca que cayó en el río se muda ya, antes de regar lo demás alrededor (ver fueraDelAgua)
  if (fueraDelAgua(z) && z.salidas.length === def.salidas.length) z.salidas.forEach((sa, i) => { if (def.salidas[i].lado === 'abajo' || def.salidas[i].lado === 'casa') puntos[i] = [sa.cx, sa.cy]; });
  if (def.piedraViaje) {
    const [cx, cy] = puntos[0];
    const o = ponerPiedra(k, cx, cy);
    if (o) z.marcas.push({ tipo: 'viaje', cx: o.cx, cy: o.cy });
  }
  if (!lugares.length) escenasMundo(k, def, puntos);
  // dos cofres escondidos donde no pasa ningún camino: el premio de quien explora los rincones
  // (oleada 2: el primero, si la zona tiene desvío, va al fondo del desvío; `lejos` se llama igual para no mover el azar)
  { const lejosDe = [...puntos]; for (let i = 0; i < 2; i++) { let q = lejos(k, lejosDe); if (i === 0 && desvio) q = desvio.cofre; lejosDe.push(q); const o = k.poner('cofre_noble', q[0], q[1], 'cerrado', i === 0 && !!desvio, 'cofre'); if (o) { o.dato = { escondido: true }; o.capa = 'escondido'; z.marcas.push({ tipo: 'cofre', cx: q[0], cy: q[1] }); } } }
  if (desvio) vestirDesvio(k, def, desvio);
  relieveMundo(k, def.tema, 0.2);
  // cofres, santuarios y pozos
  colocarInteractivos(k, 2 + Math.floor(area / 6000), 1 + Math.floor(area / 9000), def.tema, vz?.santuarios);
  // dónde salen los monstruos: lejos de las entradas
  // (los monstruos van por el tamaño de siempre: el mundo con monumento crece para el monumento, no para tener más pelea)
  acampar(k, Math.floor(((monumentoDe(def.id) && !def.ancla ? def.tam[0] * def.tam[1] * 25 : area) / 700) * dens), puntos, lugares.filter((l) => l.papel === 'claro' && l.escena !== 'jefe').map((l): [number, number] => [l.cx, l.cy]), (x, y) => lugares.some((l) => (l.escena === 'jefe' && Math.hypot(x - l.cx, y - l.cy) < l.r + 8) || (l.papel === 'desvio' && Math.hypot(x - l.cx, y - l.cy) < 16)));
  if (def.jefe) { const lj = lugares.find((l) => l.escena === 'jefe'), p = lj ? [lj.cx, lj.cy] : lejos(k, puntos); z.spawns.push({ cx: p[0], cy: p[1], tipo: 'jefe', fuerza: 1 }); }
  if (def.tema === 'paramo') sueloParamo(k);
  // la pieza única del acto: una o dos por mundo abierto, lejos de las salidas
  // (oleada 2: los actos 1 y 2 tienen un hito por mundo: la cruz del páramo, el roble de las sogas del bosque, el campanario
  //  caído del camposanto, el coloso de las dunas, el pozo del oasis muerto y el obelisco del sol de las ruinas)
  { const hito = defPorId('acto_hito'), propio = HITO_ZONA[def.id], v = propio && hito?.variantes.includes(propio) ? propio : hito?.variantes.find((q) => q.startsWith(`a${def.acto}_`)), lh = lugares.find((l) => l.papel === 'hito');
    // la pieza única del acto es el hito mayor de la zona: su lugar está reservado desde el principio (antes buscaba sitio al final y faltaba en 22 de 54)
    if (hito && v && lh) { const c0 = k.capa; k.capa = 'escena'; if (!k.poner(hito, lh.cx, lh.cy, v)) k.poner(hito, lh.cx, lh.cy, v, true); k.capa = c0; }
    else if (hito && v) for (let n = z.W * z.H > 12000 ? 2 : 1, i = 0; n > 0 && i < 300; i++) {
      const x = 14 + Math.floor(r() * (z.W - 28)), y = 14 + Math.floor(r() * (z.H - 28));
      if (puntos.some(([a, b]) => Math.hypot(a - x, b - y) < 20) || z.objetos.some((o) => o.id === 'acto_hito' && Math.hypot(o.cx - x, o.cy - y) < 40)) continue;
      if (k.poner(hito, x, y, v)) n--;
    } }
  // las matas: antes 1 cada 230 celdas por todo el mapa. Ahora menos y solo como falda de algo (a 2 celdas de una roca, un árbol o el borde)
  const falda = (x: number, y: number) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H) return true; const b = z.bloq[Y * z.W + X]; if (b === 1 || b === 2) return true; } return false; };
  if (sinLugares) decorarMundo(k, ESTILO_BORDE[def.tema], Math.floor((z.W * z.H) / 230), Math.floor((z.W * z.H) / 2400), Math.floor((z.W * z.H) / 5000));
  else { const fl = (globalThis as any).__sinMacizos ? 1 : 0.6; decorarMundo(k, ESTILO_BORDE[def.tema], 0, Math.floor(((z.W * z.H) / 2800) * fl), Math.floor((z.W * z.H) / 5000)); decorarMundo(k, ESTILO_BORDE[def.tema], Math.floor(((z.W * z.H) / 420) * fl), 0, 0, falda); }
  if (!lugares.length) { delete z.lugares; delete z.claros; }
  costa(k, def.tema);
  return z;
}

const HITO_ZONA: Record<string, string> = { a1_bosque: 'a1_roble', a1_cementerio: 'a1_campanario', a2_oasis_muerto: 'a2_pozo', a2_ruinas: 'a2_obelisco',
  // (entrega 3) los de los actos 3 a 7, uno por mundo abierto (catalogo/hitos_lejanos.ts)
  a3_selva: 'a3_tambor', a3_pantano: 'a3_barco', a4_picos: 'a4_puerta', a4_glaciar: 'a4_gigante', a5_llanuras: 'a5_yunque', a5_rio: 'a5_crisol',
  a6_costa: 'a6_campana', a6_arrecife: 'a6_abadesa', a6_barrio1: 'a6_campanario', a6_barrio2: 'a6_coro', a7_cielo: 'a7_escalera', a7_jardin: 'a7_caliz' };
/** Islas sobre el vacío: cada cuarto es una isla con su borde de precipicio y cada pasillo un puente; en el vacío flota lo que vive ahí. */
function islas(k: Constructor, o: NonNullable<Tematica['islas']>, suelo: Uint8Array, sala: Uint8Array) {
  const z = k.z, { tw, th } = z, r = k.r;
  const borde = defPorId(o.borde), puente = defPorId(o.puente);
  const S = (x: number, y: number) => x >= 0 && y >= 0 && x < tw && y < th && !!suelo[y * tw + x];
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    const i = by * tw + bx;
    if (!suelo[i]) continue;
    const cx = bx * 5 + 2, cy = by * 5 + 2;
    if (!sala[i]) {
      // pasillo: el piso se va y queda un puente; se camina por la franja del medio
      const enX = S(bx - 1, by) || S(bx + 1, by), enY = S(bx, by - 1) || S(bx, by + 1);
      const v = enX && !enY ? 'tramo' : !enX && enY ? 'tramo_y' : r() < 0.5 ? 'pilar' : 'pilar_y';
      z.pisos[i] = null;
      const vp = r() < 0.12 && v.startsWith('tramo') ? v.replace('tramo', 'roto') : v;
      if (puente) k.poner(puente, cx, cy, o.mapa?.[vp] ?? vp, true);
      continue;
    }
    if (!borde) continue;
    // isla: un borde por cada lado que da al vacío (los puentes cuentan como tierra)
    const px = !S(bx + 1, by), py = !S(bx, by + 1), nx = !S(bx - 1, by), ny = !S(bx, by - 1);
    const vs: string[] = [];
    if (px && py) vs.push('s'); else if (nx && ny) vs.push('n'); else if (px && ny) vs.push('e'); else if (py && nx) vs.push('o');
    if (!vs.length) { if (px) vs.push('se'); if (py) vs.push('so'); if (nx) vs.push('no'); if (ny) vs.push('ne'); }
    else {
      // tres lados: punta más el recto que queda
      if (px && py && nx) vs.push('no'); else if (px && py && ny) vs.push('ne'); else if (nx && ny && px) vs.push('se'); else if (nx && ny && py) vs.push('so');
    }
    if (!px && !py && !S(bx + 1, by + 1)) vs.push('is');
    if (!nx && !ny && !S(bx - 1, by - 1)) vs.push('in');
    if (!px && !ny && !S(bx + 1, by - 1)) vs.push('ie');
    if (!nx && !py && !S(bx - 1, by + 1)) vs.push('io');
    for (const v0 of vs) { const v = o.mapa?.[v0] ?? v0; if (borde.variantes.includes(v)) k.poner(borde, cx, cy, v, true); }
  }
  // lo que flota en el vacío (islotes, cadenas, ojos, estrellas abajo...)
  const vacios = k.sel(o.vacio);
  if (vacios.length) for (let n = 0, i = 0; n < Math.floor((tw * th) / 6) && i < 2000; i++) {
    const bx = Math.floor(r() * tw), by = Math.floor(r() * th);
    if (suelo[by * tw + bx]) continue;
    let cerca = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (S(bx + dx, by + dy)) cerca = true;
    if (!cerca && r() < 0.6) continue;
    const q = vacios[Math.floor(r() * vacios.length)], vs = q.d.variantes.filter(q.v);
    if (k.poner(q.d, bx * 5 + 2, by * 5 + 2, vs[Math.floor(r() * vs.length)], true)) n++;
  }
}

/** Vías de mina por los pasillos: rieles rectos, curvas donde dobla, fin de vía en los extremos y alguna vagoneta. */
function rieles(k: Constructor, suelo: Uint8Array, sala: Uint8Array) {
  const z = k.z, { tw, th } = z, r = k.r;
  const P = (x: number, y: number) => x >= 0 && y >= 0 && x < tw && y < th && !!suelo[y * tw + x] && !sala[y * tw + x];
  const S = (x: number, y: number) => x >= 0 && y >= 0 && x < tw && y < th && !!suelo[y * tw + x];
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!P(bx, by)) continue;
    const cx = bx * 5 + 2, cy = by * 5 + 2;
    const px = S(bx + 1, by), nx = S(bx - 1, by), py = S(bx, by + 1), ny = S(bx, by - 1);
    const n = +px + +nx + +py + +ny;
    let id = 'min_riel', v = '';
    if (n >= 3) { id = 'min_riel_cruce'; v = (px && nx) ? 'cruce' : 'cruce_y'; }
    else if ((px || nx) && (py || ny)) { id = 'min_riel_curva'; v = nx && ny ? 'n' : px && ny ? 'e' : px && py ? 's' : 'o'; }
    else if (n === 1) { id = 'min_riel_fin'; v = px || nx ? 'fin' : 'fin_y'; }
    else v = (px || nx ? 'recto' : 'recto_y').replace('recto', r() < 0.7 ? 'recto' : r() < 0.5 ? 'gastado' : 'hundido');
    const d = defPorId(id); if (!d) continue;
    const vv = d.variantes.includes(v) ? v : d.variantes.filter((q) => q.endsWith('_y') === v.endsWith('_y'))[0] ?? d.variantes[0];
    k.poner(d, cx, cy, vv, true);
    if (id === 'min_riel' && r() < 0.12) k.poner('min_vagoneta', cx, cy, undefined, true);
    else if (r() < 0.25) k.poner('min_puntal', cx + (v.endsWith('_y') ? 2 : 0), cy + (v.endsWith('_y') ? 0 : 2), v.endsWith('_y') ? 'entero_y' : 'entero');
  }
}

/** La piedra de viaje: en piso firme y libre cerca de (x, y), buscando en espiral; nunca en el vacío ni en un muro. */
function ponerPiedra(k: Constructor, x: number, y: number): ObjZ | null {
  const z = k.z;
  for (let r = 4; r <= 16; r++) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r, px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r);
    if (px < 3 || py < 3 || px >= z.W - 3 || py >= z.H - 3) continue;
    if (!z.pisos[Math.floor(py / 5) * z.tw + Math.floor(px / 5)]) continue;
    let firme = true;
    for (let dy = -2; dy <= 2 && firme; dy++) for (let dx = -2; dx <= 2; dx++) if (z.bloq[(py + dy) * z.W + px + dx] !== 0) { firme = false; break; }
    if (!firme) continue;
    const o = k.poner('com_piedra_viaje', px, py, 'apagada');
    if (o) return o;
  }
  const [lx, ly] = libreCerca(z, x, y);
  return k.poner('com_piedra_viaje', lx, ly, 'apagada', true);
}

/**
 * Que todo se pueda alcanzar: desde la primera entrada, inunda lo caminable; si una salida, el jefe, la piedra de viaje o un
 * cofre quedan aislados, busca el camino más barato (el piso libre cuesta 1, un objeto que estorba 25, el vacío no se cruza)
 * y despeja solo lo que estorba en ese camino. Los ríos se vuelven vado o puente donde hace falta.
 */
export function conectar(z: Zona) {
  const { W, H } = z, N = W * H;
  const ent = Object.values(z.entradas)[0]; if (!ent) return 0;
  const alcanza = new Uint8Array(N);
  const inundar = (x0: number, y0: number) => {
    const pila = [y0 * W + x0]; alcanza[y0 * W + x0] = 1;
    while (pila.length) { const i = pila.pop()!, x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (alcanza[j]) continue; const b = z.bloq[j]; if (b === 0 || b === 3) { alcanza[j] = 1; pila.push(j); } }
    }
  };
  inundar(ent[0], ent[1]);
  const metas: [number, number][] = [...Object.values(z.entradas), ...z.salidas.map((s) => [s.cx, s.cy] as [number, number]), ...z.spawns.filter((s) => s.tipo === 'jefe').map((s) => [s.cx, s.cy] as [number, number]), ...z.marcas.filter((m) => m.tipo === 'viaje' || m.tipo === 'cofre').map((m) => [m.cx, m.cy] as [number, number])];
  let abiertos = 0;
  // (entrega 6) el hito del acto pesa más que el vacío: el paso lo rodea, o abre una baldosa como último recurso, antes que partirlo (se iba entero en algunas zonas)
  const hitoCel = new Uint8Array(N);
  if (!(globalThis as any).__hitoViejo) for (const o of z.objetos) if (o.id === 'acto_hito') { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let yy = Math.max(0, y0); yy < Math.min(H, y0 + o.hh); yy++) for (let xx = Math.max(0, x0); xx < Math.min(W, x0 + o.hw); xx++) hitoCel[yy * W + xx] = 1; }
  const cerca = (x: number, y: number) => { for (let r = 0; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && alcanza[Y * W + X]) return true; } return false; };
  for (const [mx, my] of metas) {
    if (cerca(mx, my)) continue;
    // Dijkstra desde la meta hasta cualquier celda ya alcanzable
    const dist = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1);
    let s0 = -1;
    for (let r = 0; r <= 3 && s0 < 0; r++) for (let dy = -r; dy <= r && s0 < 0; dy++) for (let dx = -r; dx <= r; dx++) { const X = Math.round(mx) + dx, Y = Math.round(my) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && z.bloq[Y * W + X] !== 2) { s0 = Y * W + X; break; } }
    if (s0 < 0) continue;
    const cola: [number, number][] = [[0, s0]]; dist[s0] = 0; let fin = -1;
    while (cola.length) {
      let bi = 0; for (let i = 1; i < cola.length; i++) if (cola[i][0] < cola[bi][0]) bi = i;
      const [d, i] = cola[bi]; cola[bi] = cola[cola.length - 1]; cola.pop();
      if (d > dist[i]) continue;
      if (alcanza[i]) { fin = i; break; }
      const x = i % W, y = (i / W) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; const b = z.bloq[j]; const nd = d + (b === 2 ? 400 : b === 1 ? (hitoCel[j] ? 450 : 25) : 1); if (nd < dist[j]) { dist[j] = nd; prev[j] = i; cola.push([nd, j]); } }
    }
    if (fin < 0) continue;
    // despejar el camino: quitar lo que estorba (salvo salidas y piezas ancla) y abrir ríos
    const fijos = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) fijos.add(s.obj); for (const o of s.piezas ?? []) fijos.add(o); } for (const o of z.objetos) if (o.capa === 'monumento') fijos.add(o);
    for (let i = fin; i >= 0; i = prev[i]) {
      // último recurso: si el camino cruza el vacío (una isla suelta), esa baldosa se vuelve piso como la de al lado
      if (z.bloq[i] === 2) {
        const tx = Math.floor((i % W) / 5), ty = Math.floor(((i / W) | 0) / 5), tw = z.tw;
        const vecino = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => z.pisos[(ty + b) * tw + tx + a]).find((q) => q) ?? Object.values(z.pisos).find((q) => q);
        if (vecino) z.pisos[ty * tw + tx] = { ...vecino };
        for (let yy = ty * 5; yy < ty * 5 + 5; yy++) for (let xx = tx * 5; xx < tx * 5 + 5; xx++) if (z.bloq[yy * W + xx] === 2) z.bloq[yy * W + xx] = 0;
        abiertos++;
        continue;
      }
      if (z.bloq[i] !== 1) continue;
      const x = i % W, y = (i / W) | 0;
      for (let oi = z.objetos.length - 1; oi >= 0; oi--) {
        const o = z.objetos[oi]; if (fijos.has(o)) continue;
        const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
        if (x < x0 || x >= x0 + o.hw || y < y0 || y >= y0 + o.hh) continue;
        // (donde el paso tiene que cruzar el agua se tiende un puente, nunca un vado que se ve igual que lo hondo)
        if (/rio_lava|arroyo/.test(o.id)) { const arr = /arroyo/.test(o.id); o.id = arr ? 'par_puente' : 'inf2_puente'; o.v = arr ? 'musgoso' : 'piedra'; (z.puentes ??= []).push({ cx: o.cx + 0.5, cy: o.cy + 0.5 }); }
        // (un cofre, un santuario o cualquier cosa con la que se interactúa no se borra por estorbar: se queda y deja pasar)
        else if (o.bloquea && o.tag) o.bloquea = false;
        else if (o.bloquea) z.objetos.splice(oi, 1);
        for (let yy = Math.max(0, y0); yy < Math.min(H, y0 + o.hh); yy++) for (let xx = Math.max(0, x0); xx < Math.min(W, x0 + o.hw); xx++) if (z.bloq[yy * W + xx] === 1) z.bloq[yy * W + xx] = 0;
      }
      if (z.bloq[i] === 1) z.bloq[i] = 0;
      abiertos++;
    }
    alcanza.fill(0); inundar(ent[0], ent[1]);
  }
  return abiertos;
}

/** El río de lava: tramos de la Forja de norte a sur que serpentean, bloquean el paso y dejan puentes donde pasa el camino. */
function rioDeLava(k: Constructor, r: () => number, arroyo = false) {
  const z = k.z, { tw, th } = z;
  const rio = defPorId((arroyo ? 'par_arroyo' : 'inf2_rio_lava')), puente = defPorId((arroyo ? 'par_puente' : 'inf2_puente'));
  if (!rio) return;
  let bx = Math.floor(tw * (0.35 + r() * 0.3));
  // (con un monumento en el centro, la Fragua de Ozmaren en el Río de Lava, el cauce corre por un costado y no se le acerca:
  //  antes cruzaba justo por el medio del mapa)
  const mon = !!monumentoDe(z.id), lejosMon = (x: number) => !mon || Math.abs(x + 0.5 - tw / 2) >= 7;

  const cruzaCamino = (tx: number, ty: number) => { for (let y = ty * 5; y < ty * 5 + 5; y++) for (let x = tx * 5; x < tx * 5 + 5; x++) if (k.reserva[y * z.W + x]) return true; return false; };
  // (y del lado por donde cruza un camino: si no, nadie le ponía puente y lo de más allá quedaba aislado)
  if (mon) { const cand = [Math.max(2, Math.floor(tw / 2) - 9), Math.min(tw - 3, Math.ceil(tw / 2) + 8)], cruces = cand.map((c) => { let n = 0; for (let by = 0; by < th; by++) if (cruzaCamino(c, by)) n++; return n; }); const pref = bx < tw / 2 ? 0 : 1; bx = cruces[pref] ? cand[pref] : cruces[1 - pref] ? cand[1 - pref] : cand[pref]; }
  const bloquear = (tx: number, ty: number, v: number) => { for (let y = ty * 5; y < ty * 5 + 5; y++) for (let x = tx * 5; x < tx * 5 + 5; x++) if (z.bloq[y * z.W + x] !== 2) z.bloq[y * z.W + x] = v; };
  /** Un tramo: recto de norte a sur, o un codo (`codo`) que une dos lados de la baldosa. */
  const tramo = (tx: number, ty: number, codo?: string) => {
    if (!z.pisos[ty * tw + tx]) return;
    const x0 = tx * 5, y0 = ty * 5;
    if (!arroyo) k.piso('lava_grietas', tx, ty);
    if (!codo && cruzaCamino(tx, ty)) {
      // (antes el camino cruzaba a veces por un vado: agua que se pisaba y se veía igual que la honda. Rick lo vio: «¿puedo
      // atravesar ríos?». Ahora el camino cruza siempre por un puente. Se sigue tirando el mismo azar para no mover nada más)
      const vado = arroyo && r() < 0.35;
      if (puente) {
        k.poner(puente, x0 + 2, y0 + 2, vado ? 'musgoso' : arroyo ? (r() < 0.7 ? 'x' : 'musgoso') : r() < 0.7 ? 'piedra' : 'hueso', true);
        // solo se pasa por el tablero: el agua a los lados del puente bloquea (antes la baldosa entera quedaba libre y el
        // héroe cruzaba por el agua, dibujado detrás del puente). El juego sube al que va por el tablero (ver escena.ts)
        bloquear(tx, ty, 1);
        // el tablero mide 6 casillas: la huella del puente se sale de la baldosa y tapaba la salida. Se libera con una casilla de más a cada lado
        for (let y = y0 + 1; y <= y0 + 3; y++) for (let x = x0 - 1; x <= x0 + 5; x++) if (x >= 0 && x < z.W) z.bloq[y * z.W + x] = 0;
        (z.puentes ??= []).push({ cx: x0 + 2.5, cy: y0 + 2.5 });
        return;
      }
    }
    const v = codo ?? (arroyo ? (r() < 0.6 ? 'recto_y' : r() < 0.5 ? 'piedras_y' : 'juncal_y') : r() < 0.6 ? 'recto_y' : r() < 0.5 ? 'ancho_y' : 'meandro_y');
    k.poner(rio, x0 + 2, y0 + 2, v, true);
    // los juncos de la orilla van como objeto aparte: el agua se dibuja como suelo y lo alto tiene que poder tapar
    if (arroyo) for (const j of juncosDeTramo(v, tx * 31 + ty)) k.poner('par_juncos_orilla', x0 + 2 + j.dx, y0 + 2 + j.dy, j.v, true);
    // el camino no se corta: si un codo cae sobre él, se deja pasar
    bloquear(tx, ty, codo && cruzaCamino(tx, ty) ? 0 : 1);
  };
  // de norte a sur; cuando el cauce se corre de columna dobla con dos codos (nunca corre en x hacia atrás más de una baldosa)
  for (let by = 0; by < th; by++) {
    const lado = by > 1 && by < th - 2 && r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0;
    const nx = bx + lado;
    if (lado && nx >= 2 && nx <= tw - 3 && lejosMon(nx) && !cruzaCamino(bx, by) && !cruzaCamino(nx, by)) {
      tramo(bx, by, lado > 0 ? 'codo_e' : 'codo_n');
      tramo(nx, by, lado > 0 ? 'codo_o' : 'codo_s');
      bx = nx;
    } else tramo(bx, by);
  }
}

/**
 * Suelo del páramo de la Forja: cada baldosa de pasto, tierra o camino pasa a `par_suelo` con la variante que empalma con
 * sus vecinas (manchas continuas, sin mosaico), y después se riegan detalles en el piso (raíces, piedras, pisadas, rodadas,
 * charcos, ceniza junto a los fuegos). `humedos`: centros de baldosa donde el suelo va más mojado.
 */
function sueloParamo(k: Constructor, humedos: [number, number][] = []) {
  const z = k.z;
  pisosParamo(z.tw, z.th, (bx, by) => z.pisos[by * z.tw + bx]?.id, z.semilla, { humedos }).forEach((p, i) => { if (p) z.pisos[i] = p; });
  const fuegos = z.objetos.filter((o) => /fogata|hoguera|rescoldos/.test(o.id)).map((o) => [o.cx, o.cy] as [number, number]);
  for (const d of regarDecalsParamo({ W: z.W, H: z.H, semilla: z.semilla, fuegos,
    tipo: (x, y) => (z.bloq[y * z.W + x] ? 'bloqueado' : k.reserva?.[y * z.W + x] ? 'camino' : 'libre'),
    estado: (x, y) => { const p = z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]; return p?.id === 'par_suelo' ? estadoEn(p.v, ((x % 5) + 0.5) / 5, ((y % 5) + 0.5) / 5) : 1; } }))
    k.poner(d.id, d.cx, d.cy, d.v, true);
}

/** Murallas de fortaleza en los bordes de atrás de un pueblo, con portón abierto donde salen los caminos. */
function amurallar(k: Constructor, huecos: [number, number][]) {
  const z = k.z, { tw, th } = z, r = k.r;
  const mur = defPorId('for2_muralla'), alm = defPorId('for2_almena'), por = defPorId('for2_porton');
  if (!mur) return;
  const hueco = (bx: number, by: number) => huecos.some(([x, y]) => Math.abs(Math.floor(x / 5) - bx) <= 1 && Math.abs(Math.floor(y / 5) - by) <= 1);
  const poner = (d: ObjetoDef | undefined, v: string, bx: number, by: number) => { if (!d) return; const [hw, hh] = huellaDe(d, v); k.poner(d, bx * 5 + (hw - 1) / 2, by * 5 + (hh - 1) / 2, v, true); };
  for (let bx = 1; bx < tw - 1; bx++) {
    if (hueco(bx, 1)) { if (Math.abs(Math.floor(huecos.find(([x]) => Math.abs(Math.floor(x / 5) - bx) <= 1)![0] / 5) - bx) === 0) poner(por, 'abierto', bx, 1); continue; }
    poner(bx % 4 === 2 && alm ? alm : mur, bx % 4 === 2 ? 'estandarte' : r() < 0.2 ? 'saeteras' : r() < 0.15 ? 'contrafuerte' : 'almenada', bx, 1);
  }
  for (let by = 1; by < th - 1; by++) {
    if (hueco(1, by)) { if (Math.abs(Math.floor(huecos.find(([, y]) => Math.abs(Math.floor(y / 5) - by) <= 1)![1] / 5) - by) === 0) poner(por, 'abierto_y', 1, by); continue; }
    poner(by % 4 === 2 && alm ? alm : mur, by % 4 === 2 ? 'estandarte_y' : r() < 0.2 ? 'saeteras_y' : r() < 0.15 ? 'contrafuerte_y' : 'almenada_y', 1, by);
  }
}

/** Cofres de la Forja según el lugar: madera y hierro afuera, malditos abajo, relicarios en templos y tumbas. */
function cofresDe(z: Zona, tema: string): string[] {
  if (z.tipo === 'mazmorra') {
    if (/templo|tumba|catedral|abadia/.test(tema)) return ['cofre_sarcofago_tesoro', 'cofre_maldito', 'cofre_hierro', 'cofre_noble'];
    return ['cofre_maldito', 'cofre_maldito', 'cofre_hierro', 'cofre_noble'];
  }
  return ['cofre_madera', 'cofre_madera', 'cofre_hierro', 'cofre_noble'];
}
function colocarInteractivos(k: Constructor, cofres: number, santuarios: number, tema = '', propios?: string[]) {
  const z = k.z, c0 = k.capa; k.capa = 'interactivo';
  const pc = cofresDe(z, tema);
  const ps = propios ?? ['com_santuario_obelisco', 'com_santuario_cuernos', 'com_santuario_estela', 'com_santuario_calaveras', 'com_santuario_caldero', 'com_santuario_monolito'];
  for (let i = 0, n = 0; i < cofres * 20 && n < cofres; i++) {
    const x = 3 + Math.floor(k.r() * (z.W - 6)), y = 3 + Math.floor(k.r() * (z.H - 6));
    if (z.bloq[y * z.W + x]) continue;
    const o = k.poner(pc[Math.floor(k.r() * pc.length)], x, y, k.r() < 0.5 ? 'cerrado' : 'cerrado_y', false, 'cofre');
    if (o) { n++; z.marcas.push({ tipo: 'cofre', cx: x, cy: y }); }
  }
  for (let i = 0, n = 0; i < santuarios * 20 && n < santuarios; i++) {
    const x = 3 + Math.floor(k.r() * (z.W - 6)), y = 3 + Math.floor(k.r() * (z.H - 6));
    if (z.bloq[y * z.W + x]) continue;
    const pozo = k.r() < 0.3;
    const id = pozo ? (k.r() < 0.5 ? 'com_pozo_vida' : 'com_pozo_mana') : ps[Math.floor(k.r() * ps.length)];
    const o = k.poner(id, x, y, pozo ? 'lleno' : 'activo', false, pozo ? 'pozo' : 'santuario');
    if (o) n++;
  }
  // urnas y ataúdes que se rompen
  for (let i = 0, n = 0; i < 200 && n < 4 + Math.floor(z.W * z.H / 3000); i++) {
    const x = 3 + Math.floor(k.r() * (z.W - 6)), y = 3 + Math.floor(k.r() * (z.H - 6));
    if (z.bloq[y * z.W + x]) continue;
    if (k.poner(k.r() < 0.6 ? 'com_urna' : 'com_barril_explosivo', x, y, k.r() < 0.5 ? 'entera' : undefined, false, 'romper')) n++;
  }
  k.capa = c0;
}

function lejos(k: Constructor, de: [number, number][]): [number, number] {
  const z = k.z; let best: [number, number] = [z.W >> 1, z.H >> 1], bd = -1;
  for (let i = 0; i < 400; i++) {
    const x = 4 + Math.floor(k.r() * (z.W - 8)), y = 4 + Math.floor(k.r() * (z.H - 8));
    if (z.bloq[y * z.W + x]) continue;
    let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 2; dx++) if (z.bloq[(y + dy) * z.W + x + dx] === 1 || z.bloq[(y + dy) * z.W + x + dx] === 2) { ok = false; break; }
    if (!ok) continue;
    const d = Math.min(...de.map(([a, b]) => Math.hypot(a - x, b - y)));
    if (d > bd) { bd = d; best = [x, y]; }
  }
  return best;
}

/** Cuántos anillos libres tiene cada celda alrededor (distancia de Chebyshev al primer estorbo): 4 = cabe un 9 x 9 libre centrado ahí. */
export function despejeZona(z: Zona): Int16Array {
  const { W, H } = z, d = new Int16Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (z.bloq[i]) continue; d[i] = x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 1 : Math.min(d[i - 1], d[i - W], d[i - W - 1], d[i - W + 1]) + 1; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (z.bloq[i] || x === 0 || y === 0 || x === W - 1 || y === H - 1) continue; d[i] = Math.min(d[i], d[i + 1] + 1, d[i + W] + 1, d[i + W + 1] + 1, d[i + W - 1] + 1); }
  for (let i = 0; i < d.length; i++) d[i] = Math.max(0, d[i] - 1);
  return d;
}
/** Lo que se alcanza a pie desde la entrada de la zona. */
function alcanzable(z: Zona, desde?: [number, number]): Uint8Array {
  const { W, H } = z, vis = new Uint8Array(W * H), e0 = desde ?? z.entradas.arriba ?? Object.values(z.entradas)[0]; if (!e0) return vis.fill(1);
  // (desde todo lo libre a 6 celdas de la entrada: una sola celda podía ser un hueco encerrado entre la escalera y el muro)
  const pila: number[] = [];
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = Math.floor(e0[0]) + dx, Y = Math.floor(e0[1]) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && (z.bloq[Y * W + X] === 0 || z.bloq[Y * W + X] === 3)) { vis[Y * W + X] = 1; pila.push(Y * W + X); } }
  if (!pila.length) return vis.fill(1);
  while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!vis[j] && (z.bloq[j] === 0 || z.bloq[j] === 3)) { vis[j] = 1; pila.push(j); } } }
  return vis;
}
/**
 * Campamentos (Rick, 20 nov 2026: "espacios abiertos para peleas frenéticas"). Antes `sembrar` regaba un grupo de 3 cada 9
 * celdas en cualquier celda libre: 19 monstruos en pantalla y peleaban 4. Ahora los MISMOS grupos (el mismo presupuesto de
 * cuerpos, únicos y campeones: no sube la experiencia ni el botín) se juntan en campamentos de 6 a 10 con unas 24 celdas de
 * respiro entre uno y otro, parados en lo más abierto que haya (una arena: 4 anillos libres o más) y lejos de las entradas.
 * `n` es la cantidad de grupos de antes. El único junta su séquito (1 + 3 + un grupo), los campeones también (3 + un grupo).
 * `sitios`: lugares que piden campamento primero (los claros de un exterior, la sala mayor de una mazmorra).
 */
function acampar(k: Constructor, n: number, evitar: [number, number][], sitios: [number, number][] = [], prohibido?: (x: number, y: number) => boolean) {
  const z = k.z, r = k.r, { W, H } = z;
  if (n <= 0) return;
  const azar = (x: number) => Math.floor(x) + (r() < x - Math.floor(x) ? 1 : 0);
  let u = azar(n * 0.07), c = azar(n * 0.09), g = Math.max(0, n - u - c);
  const campos: { tipo: Spawn['tipo']; grupos: number }[] = [];
  // los campamentos comunes: 2 o 3 grupos de los de antes (3 o 4 donde los grupos eran de a dos)
  const elite: { tipo: Spawn['tipo']; grupos: number }[] = [];
  for (let i = 0; i < u; i++) { const q = g > 0 ? 1 : 0; g -= q; elite.push({ tipo: 'unico', grupos: q }); }
  for (let i = 0; i < c; i++) { const q = g > 0 ? 1 : 0; g -= q; elite.push({ tipo: 'campeon', grupos: q }); }
  // (oleada 2: en las primeras zonas, nivel menor que 6, los grupos son de a dos y el campamento junta 2 o 3: de 4 a 6 cuerpos.
  //  Con 3 o 4 salían campamentos de 8 a 11 en el páramo, demasiado para un héroe de nivel 2)
  while (g > 0) { let q = Math.min(g, 2 + (r() < 0.55 ? 1 : 0)); if (g - q === 1 && z.nivel >= 6) q++; g -= q; campos.push({ tipo: 'grupo', grupos: q }); }
  // se alternan: campamento, élite, campamento... (los primeros se llevan los mejores sitios)
  const lista: { tipo: Spawn['tipo']; grupos: number }[] = [];
  while (campos.length || elite.length) { if (campos.length) lista.push(campos.shift()!); if (elite.length) lista.push(elite.shift()!); }
  const desp = despejeZona(z), alc = alcanzable(z, evitar.find((p) => p[0] > 0));
  // (a esta altura el mapa puede no estar unido todavía: `conectar` abre pasos después. Si desde la entrada se alcanza poco, no se mira)
  { let libres = 0, llega = 0; for (let i = 0; i < W * H; i++) if (!z.bloq[i]) { libres++; if (alc[i]) llega++; } if (llega < libres * 0.7) alc.fill(1); }
  const azarCelda = new Float32Array(W * H); for (let i = 0; i < azarCelda.length; i++) azarCelda[i] = r();
  const puestos: [number, number][] = z.spawns.map((sp) => [sp.cx, sp.cy]);
  const pedidos = sitios.slice();
  for (const cmp of lista) {
    let mejor = -1, ms = -1;
    // un sitio que lo pidió, si sigue libre y lejos de los demás
    while (pedidos.length && mejor < 0) { const [x, y] = pedidos.shift()!, i = Math.floor(y) * W + Math.floor(x); if (i >= 0 && i < W * H && !z.bloq[i] && alc[i] && !(prohibido && prohibido(x, y)) && !puestos.some(([a, b]) => Math.hypot(a - x, b - y) < 16) && !evitar.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) mejor = i; }
    // si no, lo más abierto que quede: primero a 24 de los demás y en arena, después se afloja
    for (const [sep, dmin, lejosEnt] of [[24, 4, 20], [19, 4, 18], [19, 3, 16], [15, 2, 16], [12, 1, 14], [9, 0, 12]] as const) {
      if (mejor >= 0) break;
      for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
        const i = y * W + x; if (z.bloq[i] || !alc[i] || desp[i] < dmin) continue;
        const s = Math.min(desp[i], 9) + azarCelda[i] * 2.5; if (s <= ms || (prohibido && prohibido(x, y))) continue;
        if (evitar.some(([a, b]) => Math.hypot(a - x, b - y) < lejosEnt) || puestos.some(([a, b]) => Math.hypot(a - x, b - y) < sep)) continue;
        ms = s; mejor = i;
      }
    }
    if (mejor < 0) continue;
    const x = mejor % W, y = (mejor - x) / W;
    z.spawns.push({ cx: x, cy: y, tipo: cmp.tipo, fuerza: 0.85 + r() * 0.3, grupos: cmp.grupos });
    puestos.push([x, y]);
  }
}
/**
 * Al final de la generación (ya con todo el adorno puesto y curado): cada campamento se corre al sitio más abierto que tenga a
 * 5 celdas (sin azar), y se anota su frente (hacia la entrada más cercana, de donde llega el héroe).
 */
function asentarCampamentos(z: Zona) {
  const { W, H } = z, desp = despejeZona(z), alc = alcanzable(z);
  const ent = [...Object.values(z.entradas)];
  for (const sp of z.spawns) {
    if (sp.tipo !== 'jefe' && sp.grupos != null) {
      const x0 = Math.floor(sp.cx), y0 = Math.floor(sp.cy); let bx = x0, by = y0, bs = z.bloq[y0 * W + x0] || !alc[y0 * W + x0] ? -1 : desp[y0 * W + x0] * 4;
      for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
        const X = x0 + dx, Y = y0 + dy; if (X < 2 || Y < 2 || X >= W - 2 || Y >= H - 2) continue; const i = Y * W + X; if (z.bloq[i] || !alc[i]) continue;
        const s = Math.min(desp[i], 8) * 4 - Math.hypot(dx, dy); if (s > bs + 0.001) { bs = s; bx = X; by = Y; }
      }
      sp.cx = bx; sp.cy = by;
    }
    let bd = 1e9; for (const [ex, ey] of ent) { const d = Math.hypot(ex - sp.cx, ey - sp.cy); if (d < bd && d > 0.5) { bd = d; sp.frente = [(ex - sp.cx) / d, (ey - sp.cy) / d]; } }
  }
}

/**
 * La garantía del ruedo (oleada 2). El jefe de una zona pelea con 10 anillos libres alrededor (un 21 x 21). Las salas y los claros
 * ya se lo reservan, pero a cielo abierto quedaban casos en 9 (el filo de la silueta) y alguno parado sobre un macizo (el claro
 * no cupo y cayó a "lo más lejos"). Al final de la generación, sin azar: si a 3 celdas de donde sale no hay un punto con ese
 * despeje, primero se quita el adorno suelto que lo estorba (nunca muros, riscos, lo de su arena ni nada con `tag`) y, si el
 * terreno mismo no da, el jefe se muda al punto con ruedo más cercano que se alcance. Las casas no entran.
 */
function asentarJefe(z: Zona) {
  const sp = z.spawns.find((q) => q.tipo === 'jefe'); if (!sp || (globalThis as any).__salasViejas) return;
  const { W, H } = z, RUEDO = 10, alc = alcanzable(z);
  const mejorCerca = (desp: Int16Array, rad: number): [number, number, number] => {
    let b: [number, number, number] = [Math.floor(sp.cx), Math.floor(sp.cy), -1], bs = -1e9;
    for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
      const X = Math.floor(sp.cx) + dx, Y = Math.floor(sp.cy) + dy; if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue; const i = Y * W + X; if (z.bloq[i] || !alc[i]) continue;
      const s2 = Math.min(desp[i], RUEDO) * 100 - Math.hypot(dx, dy); if (s2 > bs) { bs = s2; b = [X, Y, desp[i]]; }
    }
    return b;
  };
  // (en las zonas con monumento el despeje cuenta como cerrado lo que no se alcanza, el vacío del borde incluido: si no, el ruedo
  //  medía 10 contra la orilla y quedaba en 8 de verdad)
  const despJ = (): Int16Array => { if (!monumentoDe(z.id)) return despejeZona(z); const al = alcanzable(z), b0 = z.bloq; z.bloq = b0.map((v, i) => (v || !al[i] ? 1 : 0)) as typeof b0; const d = despejeZona(z); z.bloq = b0; return d; };
  let desp = despJ(), m = mejorCerca(desp, 3);
  if (m[2] >= RUEDO) { if (z.bloq[Math.floor(sp.cy) * W + Math.floor(sp.cx)]) { sp.cx = m[0]; sp.cy = m[1]; } return; }
  // 1) quitar el adorno suelto del ruedo
  const SUELTO = new Set(['riego', 'vida', 'macabro', 'relleno', 'vineta', 'horror', 'matanza']);
  const cx0 = Math.floor(sp.cx), cy0 = Math.floor(sp.cy);
  const abiertas = new Set<number>();
  for (let i = z.objetos.length - 1; i >= 0; i--) {
    const o = z.objetos[i]; if (!o.bloquea || o.tag || !o.capa || !SUELTO.has(o.capa) || o.id === 'acto_hito') continue;
    if (Math.max(Math.abs(o.cx - cx0) - o.hw / 2, Math.abs(o.cy - cy0) - o.hh / 2) > RUEDO + 3) continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && z.bloq[y * W + x] === 1) { z.bloq[y * W + x] = 0; abiertas.add(y * W + x); }
    z.objetos.splice(i, 1);
  }
  // (lo que otro objeto que se queda seguía tapando vuelve a bloquear)
  // (solo las celdas recién abiertas: volver a bloquear la huella de todo cerraba pasos que otros arreglos habían abierto a
  //  propósito, y en una semilla de 1920 dejaba al jefe del Relicario aislado)
  if (abiertas.size) for (const o of z.objetos) if (o.bloquea) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (abiertas.has(y * W + x)) z.bloq[y * W + x] = 1; }
  desp = despJ(); m = mejorCerca(desp, 4);
  if (m[2] >= RUEDO) { sp.cx = m[0]; sp.cy = m[1]; return; }
  // 2) el terreno no da: al punto con ruedo más cercano que se alcance (si no hay ninguno con 10, el más abierto)
  const alc2 = alcanzable(z); let bi = -1, bs = -1e9;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = y * W + x; if (z.bloq[i] || !alc2[i] || desp[i] < 6) continue;
    const s2 = Math.min(desp[i], RUEDO) * 1000 - Math.hypot(x - sp.cx, y - sp.cy); if (s2 > bs) { bs = s2; bi = i; }
  }
  if (bi >= 0 && Math.min(desp[bi], RUEDO) > Math.max(m[2], 0)) { sp.cx = bi % W; sp.cy = (bi - (bi % W)) / W; } else if (m[2] >= 0) { sp.cx = m[0]; sp.cy = m[1]; }
  // 3) (zonas con monumento: el centro del mapa es del monumento y lo de alrededor queda apretado) si todavía no hay ruedo, el
  //    punto más cercano que lo tendría quitando lo que se puede quitar (adornos, escenas, relatos; nunca salidas, tags,
  //    estructura ni el monumento), y eso se quita
  if (!monumentoDe(z.id) || (globalThis as any).__ruedoViejo) return;
  desp = despJ(); if (desp[Math.floor(sp.cy) * W + Math.floor(sp.cx)] >= RUEDO) return;
  const fijos = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) fijos.add(s.obj); for (const o of s.piezas ?? []) fijos.add(o); }
  const quitable = (o: ObjZ) => o.bloquea && !fijos.has(o) && !o.tag && o.capa !== 'monumento' && o.capa !== 'relleno' && !/muro|macizo|risco|hueco|garganta|casa|acto_hito/.test(o.id); // (23 nov: el hito tampoco, se iba en 1 de 60 de a3_pantano)
  const al = alcanzable(z), b0 = z.bloq, b1 = b0.slice();
  for (const o of z.objetos) if (quitable(o)) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && b1[y * W + x] === 1) b1[y * W + x] = 0; }
  const al2 = (() => { z.bloq = b1; const r2 = alcanzable(z); z.bloq = b0; return r2; })();
  z.bloq = b1.map((v, i) => (v || !al2[i] ? 1 : 0)) as typeof b0; const d2 = despejeZona(z); z.bloq = b0; void al;
  let bj = -1, bsj = 1e9; for (let i = 0; i < W * H; i++) if (d2[i] >= RUEDO && !b0[i]) { const x = i % W, y = (i - x) / W, dd = Math.hypot(x - sp.cx, y - sp.cy); if (dd < bsj) { bsj = dd; bj = i; } }
  if (bj < 0) return;
  const jx = bj % W, jy = (bj - jx) / W;
  for (let i = z.objetos.length - 1; i >= 0; i--) { const o = z.objetos[i]; if (!quitable(o) || Math.max(Math.abs(o.cx - jx) - o.hw / 2, Math.abs(o.cy - jy) - o.hh / 2) > RUEDO + 1) continue; const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && z.bloq[y * W + x] === 1) z.bloq[y * W + x] = 0; z.objetos.splice(i, 1); }
  for (const o of z.objetos) if (o.bloquea) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && Math.max(Math.abs(x - jx), Math.abs(y - jy)) <= RUEDO + 1) z.bloq[y * W + x] = 1; }
  sp.cx = jx; sp.cy = jy;
}

// ------------------------------------------------------------------ cavernas orgánicas
/**
 * Cava una caverna a nivel de celda sobre el esqueleto de cuartos y enlaces: cada cuarto es una cámara de borde irregular
 * (elipse deformada con ruido), cada enlace un túnel curvo de ancho variable con nichos, más algún lazo extra para que no
 * sea un solo pasillo. Dos pasadas de autómata redondean. Reescribe `suelo` y `sala` (por baldosa) y devuelve las celdas abiertas.
 */
function cavarCueva(k: Constructor, cuartos: number[][], enlaces: [number[], number[]][], suelo: Uint8Array, sala: Uint8Array, conJefe: boolean): Uint8Array {
  const z = k.z, r = k.r, { W, H, tw, th } = z;
  let ab = new Uint8Array(W * H); const nuc = new Uint8Array(W * H);
  const n1 = ruido2(r, W, H, 6), n2 = ruido2(r, W, H, 2.5);
  const disco = (m: Uint8Array, cx: number, cy: number, rad: number) => {
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++)
      if (x >= 2 && y >= 2 && x < W - 2 && y < H - 2 && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= rad) m[y * W + x] = 1;
  };
  const centro = (c: number[]): [number, number] => [(c[0] + c[2] / 2) * 5, (c[1] + c[3] / 2) * 5];
  const viejo = !!(globalThis as any).__salasViejas, medio = conJefe || cuartos.length < 3 ? -1 : Math.floor(cuartos.length / 2);
  // (cámaras de 9 de radio como mínimo, una gran caverna a media cadena y la del jefe con 15: antes 5,5 a 13,5 nominal y 4 a 10 real)
  const radios = cuartos.map((c, i) => { const jefe = conJefe && i === cuartos.length - 1; if (viejo) return [Math.max(jefe ? 12.5 : 5.5, c[2] * 2.7), Math.max(jefe ? 12.5 : 5.5, c[3] * 2.7)]; const m = jefe ? 17.5 : i === medio ? 15 : 9; return [Math.max(m, c[2] * 3.1), Math.max(m, c[3] * 3.1)]; });
  cuartos.forEach((c, i) => {
    const [cx, cy] = centro(c), [rx, ry] = radios[i], punta = i === 0 || i === cuartos.length - 1;
    for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++) for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
      if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) continue;
      const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry), n = n1[y * W + x] * 0.65 + n2[y * W + x] * 0.35;
      if (d < (viejo ? 0.8 : 0.9) + (n - 0.5) * (viejo ? 0.8 : 0.6)) ab[y * W + x] = 1;
    }
    // el centro (escalera, piedra de viaje, jefe y su tesoro) siempre queda despejado
    const rn = conJefe && i === cuartos.length - 1 ? (viejo ? 10 : 15.5) : viejo ? (punta ? 4.6 : 3.2) : i === medio ? 9 : 5.5; disco(ab, cx, cy + 1, rn); disco(nuc, cx, cy + 1, rn);
  });
  // lazos: algún cuarto se une además con otro cercano que no era su vecino en la cadena
  const unidos = (a: number[], b: number[]) => enlaces.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  for (const a of cuartos) if (r() < 0.4) {
    let mejor: number[] | null = null, bd = 34;
    for (const b of cuartos) { if (b === a || unidos(a, b)) continue; const [ax, ay] = centro(a), [bx, by] = centro(b), d = Math.hypot(ax - bx, ay - by); if (d < bd) { bd = d; mejor = b; } }
    if (mejor) enlaces.push([a, mejor]);
  }
  for (const [a, b] of enlaces) {
    const [ax, ay] = centro(a), [bx, by] = centro(b), dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    const off = (r() - 0.5) * L * 0.55, mx = (ax + bx) / 2 - (dy / L) * off, my = (ay + by) / 2 + (dx / L) * off;
    const pasos = Math.ceil(L * 2), fase = r() * 6.28, f2 = 5 + r() * 6;
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos, u = 1 - t, x = u * u * ax + 2 * u * t * mx + t * t * bx, y = u * u * ay + 2 * u * t * my + t * t * by;
      disco(ab, x, y, (viejo ? 2.8 : 3.7) + 0.9 * Math.sin(t * f2 + fase)); disco(nuc, x, y, viejo ? 2 : 2.6);
      // nichos y ensanches a los lados del túnel
      if (r() < 0.03) disco(ab, x + (r() - 0.5) * 9, y + (r() - 0.5) * 9, 2.2 + r() * 1.8);
    }
  }
  for (let it = 0; it < 2; it++) {
    const o = ab.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && !ab[(y + dy) * W + x + dx]) c++;
      if (c >= 5) o[y * W + x] = 0; else if (c <= 2) o[y * W + x] = 1;
    }
    ab = o;
  }
  for (let i = 0; i < W * H; i++) if (nuc[i]) ab[i] = 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) ab[y * W + x] = 0;
  suelo.fill(0); sala.fill(0);
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    let hay = false; for (let y = by * 5; y < by * 5 + 5 && !hay; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) if (ab[y * W + x]) { hay = true; break; }
    if (!hay) continue;
    suelo[by * tw + bx] = 1;
    const px = bx * 5 + 2.5, py = by * 5 + 2.5;
    if (cuartos.some((c, i) => { const [cx, cy] = centro(c); return Math.hypot((px - cx) / radios[i][0], (py - cy) / radios[i][1]) < 0.85; })) sala[by * tw + bx] = 1;
  }
  return ab;
}
/** Peñascos por todo el contorno de la caverna: altos donde la roca queda detrás del piso (se ve de frente) y bajos donde queda delante (para no tapar). */
function bordeCueva(k: Constructor, ab: Uint8Array, id = 'cue_penasco', pre = '', puede?: (i: number) => boolean) {
  const z = k.z, r = k.r, { W, H } = z;
  const pen = defPorId(id); if (!pen) return;
  const cub = new Uint8Array(W * H);
  const op = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!ab[y * W + x];
  const de = (talla: string) => { const vs = pen.variantes.filter((v) => v.startsWith(pre + talla)); return vs[Math.floor(r() * vs.length)]; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (ab[y * W + x] || cub[y * W + x] || (puede && !puede(y * W + x))) continue;
    let borde = false; for (let dy = -1; dy <= 1 && !borde; dy++) for (let dx = -1; dx <= 1; dx++) if (op(x + dx, y + dy)) { borde = true; break; }
    if (!borde) continue;
    const atras = op(x + 1, y) || op(x, y + 1) || op(x + 1, y + 1);
    if (atras) {
      k.poner(pen, x - 0.2 + r() * 0.4, y - 0.2 + r() * 0.4, de(r() < (pre ? 0.42 : 0.7) ? 'alta' : 'media'), true);
      for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) if (x + dx < W && y + dy < H && !(dx && dy)) cub[(y + dy) * W + x + dx] = 1;
    } else if (r() < 0.8) {
      k.poner(pen, x + 0.3, y + 0.3, de(r() < 0.12 ? 'media' : 'baja'), true);
      cub[y * W + x] = 1; if (r() < 0.5 && x + 1 < W) cub[y * W + x + 1] = 1;
    }
  }
}

/** Qué pieza hace de casa abandonada en cada mundo (su interior es una zona aparte: ver `casa` en DefZona). */
const CASAS_PIEZA: Record<string, string[]> = { paramo: ['casa_entramado', 'casa_piedra', 'casa_posada', 'casa_dos_pisos', 'casa_alargada'], cementerio: ['casa_capilla', 'casa_caseta_piedra', 'casa_piedra'], desierto: ['des_casa'], nieve: ['nie2_cabana', 'casa_piedra'], selva: ['sel2_choza', 'sel_choza_pilotes'], ahogada: ['casa_piedra', 'casa_torre_guardia'] };
/** Terrazas en que se parte la altura del terreno (para los escalones y la sombra de escalón del piso). */
export const TERRAZAS = 5;
/** El relieve de un mundo abierto: un campo de alturas suave y, en las curvas donde cambia de terraza, escalones de roca del tema. */
function relieveMundo(k: Constructor, tema: string, cuanto: number) {
  const z = k.z, r = k.r, { W, H } = z, est = ESTILO_BORDE[tema];
  const a = ruido2(r, W, H, 9), b = ruido2(r, W, H, 3.6), alt = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) alt[i] = a[i] * 0.75 + b[i] * 0.25;
  z.alturas = alt;
  const esc = defPorId('dec_escalon'); if (!esc || !est) return;
  const T = (x: number, y: number) => Math.floor(alt[y * W + x] * TERRAZAS);
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x += 2) {
    if (z.bloq[y * W + x] || k.reserva[y * W + x] || r() > cuanto) continue;
    // el borde de la terraza corre a lo largo de x (cambia hacia y) o a lo largo de y (cambia hacia x)
    const enX = T(x, y + 1) !== T(x, y), enY = T(x + 1, y) !== T(x, y); if (!enX && !enY) continue;
    k.poner(esc, x, y, `${est}_${'abc'[Math.floor(r() * 3)]}${enX ? '' : '_y'}`);
  }
}
/** El decorado propio del mundo (catalogo/decorado.ts): plantas sueltas, ruinas y algún hito, del estilo de sus riscos. */
function decorarMundo(k: Constructor, estilo: string | undefined, plantas: number, ruinas: number, hitos: number, cerca?: (x: number, y: number) => boolean, sinEstatua = false) {
  if (!estilo) return;
  // (21 nov 2026: en la mina no va la estatua del páramo entre las galerías; la piedra con runas sí)
  const z = k.z, de = (id: string): Sel[] => [{ t: ['comun'], p: [id], v: (v) => v.startsWith(estilo + '_') && !(sinEstatua && v.endsWith('_estatua')) }];
  k.regar(de('dec_ruina'), ruinas, 3, 3, z.W - 3, z.H - 3, cerca, 16);
  k.regar(de('dec_hito'), hitos, 3, 3, z.W - 3, z.H - 3, cerca, 20);
  k.regar(de('dec_planta'), plantas, 2, 2, z.W - 2, z.H - 2, cerca);
}
// ------------------------------------------------------------------ escenas con historia
// En cada mundo abierto, tres o cuatro lugares armados a mano que cuentan algo y dan una razón para desviarse: una
// caravana emboscada con su botín tirado, una guarida con fogata y tiendas, un altar con su ofrenda y un patíbulo.
// Cada una trae su guardia (un grupo fuerte, un campeón o un único) y un cofre. Las piezas salen del tema del mundo.
const PIEZA_ESCENA: Record<string, Record<string, string[]>> = {
  carro: { paramo: ['par_caravana', 'par_carreta_rota'], cementerio: ['par_carreta_rota'], desierto: ['des2_caravana'], nieve: ['nie2_trineo'], selva: ['par_carreta_rota'], infierno: ['inf2_jaula'], ahogada: ['ahg_bote_roto'], celestial: ['cel_columna_rota'] },
  muerto: { paramo: ['par_cadaver'], cementerio: ['par_cadaver'], desierto: ['des_esqueleto'], nieve: ['par_cadaver'], selva: ['par_cadaver'], infierno: ['inf2_cuerpos', 'inf2_empalado'], ahogada: ['ahg_red_huesos'], celestial: ['cel_angel_caido'] },
  tienda: { paramo: ['par_tienda_bandidos'], cementerio: ['par_tienda_bandidos'], desierto: ['des_tienda'], nieve: ['nie2_tienda'], selva: ['sel2_choza'], infierno: ['inf2_jaula'], ahogada: ['ahg_bote_roto'], celestial: ['cel_columna_rota'] },
  altar: { paramo: ['campo_altar'], cementerio: ['campo_altar'], desierto: ['des_santuario'], nieve: ['hie2_altar'], selva: ['sel2_altar'], infierno: ['inf2_altar'], ahogada: ['campo_altar'], celestial: ['cel_altar_sed'] },
  horca: { paramo: ['par_horca', 'pue_horca'], cementerio: ['pue_horca'], desierto: ['des_empalado'], nieve: ['nie2_horca'], selva: ['sel2_jaula'], infierno: ['inf2_empalado'], ahogada: ['pue_horca'], celestial: ['cel_angel_caido'] },
};
function escenasMundo(k: Constructor, def: DefZona, puntos: [number, number][]) {
  const z = k.z, r = k.r, est = ESTILO_BORDE[def.tema]; if (!est) return;
  k.capa = 'escena';
  const hechas: [number, number][] = [];
  const de = (clase: string) => { const ids = PIEZA_ESCENA[clase][est] ?? []; return ids[Math.floor(r() * ids.length)]; };
  const cofre = (x: number, y: number) => { const o = k.poner(cofresDe(z, def.tema)[Math.floor(r() * 2)], x, y, 'cerrado', false, 'cofre'); if (o) z.marcas.push({ tipo: 'cofre', cx: Math.round(x), cy: Math.round(y) }); };
  const recetas: ((x: number, y: number) => void)[] = [
    // la caravana emboscada
    (x, y) => { k.poner(de('carro'), x, y); k.poner(de('carro'), x + 6, y + 3); for (const [dx, dy] of [[-4, 2], [2, 5], [-2, -4], [5, -2]]) k.poner(de('muerto'), x + dx, y + dy); k.poner('camp_cajas', x + 3, y - 3); k.poner('camp_sacos', x - 5, y - 1); cofre(x + 1, y + 3); z.spawns.push({ cx: x, cy: y + 7, tipo: 'campeon', fuerza: 1 }); },
    // la guarida: fogata, tiendas en ronda y cerca de estacas
    (x, y) => { k.poner('camp_fogata', x, y, 'grande'); for (const [dx, dy] of [[-6, -4], [6, -3], [0, -7]]) k.poner(de('tienda'), x + dx, y + dy); k.poner('par_empalizada_bandidos', x - 8, y + 4); k.poner('par_empalizada_bandidos', x + 8, y + 4); k.poner('camp_asador', x + 3, y + 2); k.poner('camp_cajas', x - 3, y + 3); cofre(x - 2, y - 3); z.spawns.push({ cx: x, cy: y + 4, tipo: 'grupo', fuerza: 1.5 }); z.spawns.push({ cx: x + 4, cy: y - 1, tipo: 'campeon', fuerza: 1 }); },
    // el altar: estatua, columnas a los lados, la ofrenda delante y el cofre escondido detrás
    (x, y) => { k.poner('dec_hito', x, y - 3, `${est}_estatua`); k.poner('dec_ruina', x - 7, y, `${est}_columnas`); k.poner('dec_ruina', x + 7, y, `${est}_columnas`); k.poner(de('altar'), x, y + 2); for (const [dx, dy] of [[-3, 4], [3, 4]]) k.poner('dec_planta', x + dx, y + dy, `${est}_${r() < 0.5 ? 'a' : 'b'}`); cofre(x, y - 7); z.spawns.push({ cx: x, cy: y + 6, tipo: 'unico', fuerza: 1 }); },
    // el patíbulo
    (x, y) => { k.poner(de('horca'), x, y); k.poner(de('horca'), x + 6, y - 2); for (const [dx, dy] of [[-3, 3], [3, 4], [-5, -2]]) k.poner(de('muerto'), x + dx, y + dy); k.poner('dec_ruina', x - 7, y - 4, `${est}_pila`); cofre(x + 2, y + 2); z.spawns.push({ cx: x - 1, cy: y + 6, tipo: 'grupo', fuerza: 1.3 }); },
  ];
  // (antes `.sort(() => r() - 0.5)`: con un comparador al azar el resultado depende de cómo ordene el motor, y Chrome ordena
  //  distinto en frío (inserción binaria) que con la función ya compilada (inserción de a uno), así que la misma zona salía
  //  con otras escenas, otros cofres y otro relieve según cuántas zonas se hubieran generado antes en esa sesión. Aquí va,
  //  escrito a mano, lo que hace Chrome en frío: es lo que ve una partida al cargar, cuando se genera la zona donde quedó)
  const orden = recetas.map((_, i) => i);
  for (let i = 1; i < orden.length; i++) {
    const v = orden[i]; let lo = 0, hi = i;
    while (lo < hi) { const m = lo + ((hi - lo) >> 1); if (r() - 0.5 < 0) hi = m; else lo = m + 1; }
    for (let q = i; q > lo; q--) orden[q] = orden[q - 1];
    orden[lo] = v;
  }
  for (let n = z.W * z.H > 12000 ? 4 : 3, i = 0, q = 0; n > 0 && i < 500; i++) {
    const x = 16 + Math.floor(r() * (z.W - 32)), y = 16 + Math.floor(r() * (z.H - 32));
    if (!k.libre(x - 9, y - 8, 19, 17)) continue;
    let reservado = false; for (let yy = y - 8; yy <= y + 8 && !reservado; yy++) for (let xx = x - 9; xx <= x + 9; xx++) if (k.reserva[yy * z.W + xx]) { reservado = true; break; }
    if (reservado || puntos.some(([a, b]) => Math.hypot(a - x, b - y) < 24) || hechas.some(([a, b]) => Math.hypot(a - x, b - y) < 34)) continue;
    recetas[orden[q++ % orden.length]](x, y); hechas.push([x, y]); n--;
  }
  k.capa = undefined;
}

/**
 * Desvíos de los mundos abiertos (oleada 2, etapa B; Rick: "desvíos y secretos"). Un claro chico escondido contra el borde
 * (lo más cerca del vacío del norte o del oeste: detrás de los macizos), al que llega un sendero propio desde el camino o una
 * senda, que se angosta hasta un cuello entre dos peñas. Al fondo, algo que se ve de lejos (una luz, una palmera viva, un
 * ángel, un pórtico), el cofre escondido de la zona (no suma botín: es el primero de los dos que ya había) y su relato, que
 * se anuncia al pisar el claro. Con su propio azar, sin tocar pisos: el sendero y el claro solo se reservan.
 */
interface Desvio { cx: number; cy: number; fondo: number; cofre: [number, number]; cuello: [number, number, number]; traza: [number, number, number][]; lugar: Lugar }
type FilaDesvio = { marca: [string, string][]; cuello: [string, string]; relato: [string, string][]; borde: [string, string][]; nombre: [string, string]; texto: [string, string] };
export const DESVIO: Record<string, FilaDesvio> = {
  a1_paramo: { marca: [['par_santuario', 'capilla']], cuello: ['par_penasco', 'musgo'], relato: [['par_cadaver', 'campesino'], ['par_rescoldos', 'tablas']], borde: [['par_matorral', 'enebro'], ['par_pasto', 'seco'], ['par_matorral', 'espinoso']],
    nombre: ['La capilla del caminante', 'The Wayfarer\'s Chapel'], texto: ['Alguien le encendía velas a este santo todas las noches. Las últimas se consumieron solas.', 'Someone lit candles for this saint every night. The last ones burned out alone.'] },
  a1_bosque: { marca: [['par_santuario', 'nicho']], cuello: ['par_penasco', 'con_brezo'], relato: [['par_cadaver', 'esqueleto'], ['cem2_velas_tumba', 'derretidas']], borde: [['par_matorral', 'seco'], ['par_pasto', 'juncos'], ['par_matorral', 'enebro']],
    nombre: ['El nicho de las cintas', 'The Ribbon Niche'], texto: ['Cada cinta atada aquí es el nombre de un ahorcado. La última quedó sin atar.', 'Every ribbon tied here is the name of a hanged man. The last one was never tied.'] },
  a1_cementerio: { marca: [['cem2_linterna_muertos', 'encendida'], ['cem2_lapida_angel', 'musgo']], cuello: ['cem2_cruz_celta_alta', 'musgo'], relato: [['cem2_tumba_nino', 'muneca'], ['cem2_corona_marchita', 'en_piso'], ['cem2_velas_tumba', 'farolillos']], borde: [['par_pasto', 'seco'], ['par_pasto', 'cardos'], ['par_matorral', 'seco']],
    nombre: ['La tumba apartada', 'The Set-Apart Grave'], texto: ['La enterraron lejos de los otros. Alguien le siguió prendiendo la linterna hasta este invierno.', 'They buried her far from the others. Someone kept her lantern lit until this winter.'] },
  a2_dunas: { marca: [['des2_palmera', 'viva']], cuello: ['des2_roca_viento', 'hongo'], relato: [['des2_camello_muerto', 'con_carga'], ['des2_huesos', 'dispersos']], borde: [['des2_arbusto', 'seco'], ['des2_arbusto', 'espinoso'], ['des2_arbusto', 'tamarisco']],
    nombre: ['La última palmera', 'The Last Palm'], texto: ['Hay agua debajo de esta palmera. El camello la encontró. El que lo guiaba, no.', 'There is water under this palm. The camel found it. The one leading it did not.'] },
  a2_oasis_muerto: { marca: [['des2_obelisco', 'en_pie']], cuello: ['des2_roca_viento', 'ventifacto'], relato: [['des2_fogata', 'apagada'], ['des2_huesos', 'craneos']], borde: [['des2_arbusto', 'seco'], ['des2_arbusto', 'rodante'], ['des2_arbusto', 'espinoso']],
    nombre: ['El escondite del aguador', 'The Water-Bearer\'s Cache'], texto: ['Guardaba agua para los que venían detrás. La sed que cae de arriba llegó primero.', 'He kept water for those coming after. The thirst that falls from above came first.'] },
  a2_ruinas: { marca: [['des2_columnas', 'portico']], cuello: ['des2_roca_viento', 'hongo'], relato: [['des2_estela', 'rota'], ['des2_huesos', 'dispersos']], borde: [['des2_arbusto', 'seco'], ['des2_arbusto', 'tamarisco'], ['des2_arbusto', 'espinoso']],
    nombre: ['El pórtico del vigía', 'The Watcher\'s Portico'], texto: ['El vigía del sol vio caer la brasa desde aquí. Escondió lo suyo y no bajó más.', 'The sun-watcher saw the ember fall from here. He hid his things and never came down.'] },
  // (entrega 4) los de los actos 3 a 7: lo que se ve de lejos, el relato del tema y el cofre escondido de siempre
  a3_selva: { marca: [['sel2_totem', 'plumas'], ['sel2_calaveras_estacas', 'antorcha']], cuello: ['sel2_idolo', 'estela'], relato: [['sel2_fogata_tribal', 'tambores'], ['sel2_cadaver', 'tribal']], borde: [['sel2_helecho', 'mata'], ['sel2_planta', 'taro'], ['sel2_helecho', 'rizado']],
    nombre: ['El tambor callado', 'The Silent Drum'], texto: ['Aquí tocaban para que la selva no se durmiera. El último quedó con las manos sobre el cuero.', 'They drummed here so the jungle would not fall asleep. The last one stayed with his hands on the skin.'] },
  a3_pantano: { marca: [['sel2_calaveras_estacas', 'antorcha'], ['sel2_totem', 'mascara']], cuello: ['sel2_manglar', 'chico'], relato: [['sel2_cadaver', 'enredado'], ['sel2_jaula', 'colgada']], borde: [['sel2_helecho', 'grupo'], ['sel2_planta', 'taro'], ['sel2_helecho', 'mata']],
    nombre: ['El embarcadero de los que esperaban', 'The Landing of Those Who Waited'], texto: ['Esperaron aquí el barco de Ama con la antorcha prendida. El barco llegó sin nadie a bordo.', 'They waited here for Ama\'s ship with the torch lit. The ship came in with no one aboard.'] },
  a4_picos: { marca: [['nie2_piedra_runica', 'alta']], cuello: ['nie2_roca', 'aguja'], relato: [['nie2_hoguera', 'brasas'], ['nie2_cadaver', 'congelado']], borde: [['nie2_roca', 'chica'], ['nie2_ventisquero', 'duna'], ['nie2_pino', 'joven']],
    nombre: ['El vigía del jarl', 'The Jarl\'s Watchman'], texto: ['Hrimgard puso un hombre aquí a mirar el cielo. Miró trescientos inviernos.', 'Hrimgard set a man here to watch the sky. He watched for three hundred winters.'] },
  a4_glaciar: { marca: [['nie2_totem', 'cuervo']], cuello: ['nie2_roca', 'penasco'], relato: [['nie2_trineo', 'volcado'], ['nie2_cadaver', 'congelado']], borde: [['nie2_roca', 'chica'], ['nie2_ventisquero', 'duna'], ['nie2_pino', 'joven']],
    nombre: ['El refugio del cazador', 'The Hunter\'s Shelter'], texto: ['Se metió bajo la nieve a esperar que pasara la tormenta. La tormenta sigue aquí.', 'He dug under the snow to wait out the storm. The storm is still here.'] },
  a5_llanuras: { marca: [['inf2_obelisco', 'apagado']], cuello: ['inf2_roca', 'basalto'], relato: [['inf2_cuerpos', 'calcinado'], ['inf2_caldero', 'restos']], borde: [['inf2_roca', 'chica'], ['inf2_espina', 'espina'], ['inf2_roca', 'chica']],
    nombre: ['La forja del desertor', 'The Deserter\'s Forge'], texto: ['Huyó de la fragua con una hoja sin templar. La templó aquí, en lo único que tenía.', 'He fled the forge with an untempered blade. He tempered it here, in the only thing he had.'] },
  a5_rio: { marca: [['inf2_columna_fuego', 'alta']], cuello: ['inf2_obsidiana', 'entero'], relato: [['inf2_altar', 'velas'], ['inf2_cuerpos', 'arrastrado']], borde: [['inf2_roca', 'chica'], ['inf2_fumarola', 'chica'], ['inf2_espina', 'grupo']],
    nombre: ['La orilla de los que cantaban', 'The Shore of the Singers'], texto: ['Cantaban para que el río no subiera. Una voz se cansó.', 'They sang so the river would not rise. One voice grew tired.'] },
  a6_costa: { marca: [['ahg_farol_pescador', 'doble']], cuello: ['ahg_roca_percebes', 'grande'], relato: [['ahg_marino_ahogado', 'contra_ancla'], ['ahg_peces_muertos', 'pocos']], borde: [['ahg_roca_percebes', 'chica'], ['ahg_peces_muertos', 'pocos'], ['ahg_charco_marea', 'chico']],
    nombre: ['La caleta de las viudas', 'The Widows\' Cove'], texto: ['Prendían faroles para que los suyos encontraran la costa. Ysmeral también los vio.', 'They lit lanterns so their men could find the shore. Ysmeral saw them too.'] },
  a6_arrecife: { marca: [['ahg_coral_hueso', 'con_luz']], cuello: ['ahg_roca_percebes', 'grande'], relato: [['ahg_concha_gigante', 'con_perla'], ['ahg_marino_ahogado', 'enredado']], borde: [['ahg_coral_hueso', 'rama'], ['ahg_roca_percebes', 'chica'], ['ahg_charco_marea', 'con_estrellas']],
    nombre: ['La perla del buzo', 'The Diver\'s Pearl'], texto: ['Bajó tres veces por la perla de la Abadesa. A la cuarta, la Abadesa subió por él.', 'He dove three times for the Abbess\'s pearl. The fourth time, the Abbess came up for him.'] },
  a6_barrio1: { marca: [['ahg_estatua_santo', 'con_llave']], cuello: ['ahg_columna_percebes', 'rota'], relato: [['ahg_pila_ahogada', 'con_velas'], ['ahg_marino_ahogado', 'sentado']], borde: [['ahg_nasa', 'una'], ['ahg_peces_muertos', 'pocos'], ['ahg_charco_marea', 'chico']],
    nombre: ['El patio del sacristán', 'The Sexton\'s Yard'], texto: ['Guardó la llave de la catedral hasta que el agua le llegó al pecho. No la soltó.', 'He kept the cathedral key until the water reached his chest. He never let go.'] },
  a6_barrio2: { marca: [['ahg_pescadora_estatua', 'con_farol']], cuello: ['ahg_columna_percebes', 'entera'], relato: [['ahg_farol_altar', 'velas'], ['ahg_peces_muertos', 'en_cesta']], borde: [['ahg_nasa', 'una'], ['ahg_peces_muertos', 'pocos'], ['ahg_charco_marea', 'chico']],
    nombre: ['El altar de la pescadora', 'The Fisherwoman\'s Altar'], texto: ['Le rezaban para que el mar devolviera a los suyos. Lo que devolvió está en la cesta.', 'They prayed to her for the sea to give their people back. What it gave back is in the basket.'] },
  a7_cielo: { marca: [['cel_brasero_blanco', 'alto'], ['cel_columna_rota', 'partida']], cuello: ['cel_columna_rota', 'corta'], relato: [['cel_estatua_suplica', 'tendiendo'], ['cel_escombros_marmol', 'monton']], borde: [['cel_escombros_marmol', 'monton'], ['cel_columna_rota', 'corta']],
    nombre: ['El último descanso de los siete', 'The Seven\'s Last Rest'], texto: ['Aquí descansaron los siete marcados antes de la escalera. Seis dejaron su nombre en la piedra.', 'Here the seven marked rested before the stair. Six left their names on the stone.'] },
  a7_jardin: { marca: [['cel_columna_rota', 'entera']], cuello: ['cel_columna_rota', 'partida'], relato: [['cel_estatua_suplica', 'abrazados'], ['cel_brasero_blanco', 'apagado']], borde: [['cel_escombros_marmol', 'monton'], ['cel_columna_rota', 'corta']],
    nombre: ['Los que se abrazaron', 'Those Who Embraced'], texto: ['Llegaron juntos hasta aquí y pidieron juntos. El dios le dio de beber a uno solo.', 'They came this far together and asked together. The god gave only one of them to drink.'] },
};
function trazarDesvio(k: Constructor, def: DefZona, sem: number, puntos: [number, number][], lugares: Lugar[], centro: [number, number], holgura = false, floja2 = false): Desvio | null {
  const z = k.z, { W, H, tw, th } = z, rd = rng((sem ^ 0x61d3a7) >>> 0), R = 4;
  const tile = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)];
  const libreEn = (x: number, y: number, r0: number) => { for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) if (dx * dx + dy * dy <= r0 * r0 + 1) { const X = x + dx, Y = y + dy; if (!tile(X, Y) || z.bloq[Y * W + X] || k.reserva[Y * W + X] || z.claros![Y * W + X]) return false; } return true; };
  // el vacío cerca: cuántas baldosas sin piso hay a 2 baldosas, contando doble las del norte y el oeste (lo alto atrás)
  const vacio = (x: number, y: number) => { let n = 0; const bx = Math.floor(x / 5), by = Math.floor(y / 5); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= tw || Y >= th || !z.pisos[Y * tw + X]) n += dx < 0 || dy < 0 ? 2 : 1; } return n; };
  const cands: [number, number, number][] = [];
  for (let i = 0; i < 1500; i++) {
    const x = 6 + Math.floor(rd() * (W - 12)), y = 6 + Math.floor(rd() * (H - 12));
    if (!libreEn(x, y, R)) continue;
    // (entrega 5: en los actos 3 a 7 caían pegados a una boca de mina o a una casa, que son grandes y van al norte de su punto:
    //  ahí la distancia sube a 38 (28 en la vuelta floja y 22 en una tercera, solo si las de antes no dieron) y a las salidas del borde a 26 (14). Los de los actos 1 y 2 quedan como estaban)
    if (puntos.some(([a, b], i) => Math.hypot(a - x, b - y) < (def.acto < 3 ? (holgura ? 14 : 20) : /abajo|casa/.test(def.salidas[i]?.lado ?? '') ? (floja2 ? 22 : holgura ? 28 : 38) : holgura ? 14 : 26)) || lugares.some((l) => Math.hypot(l.cx - x, l.cy - y) < l.r + (holgura ? 7 : 12) + (l.escena === 'jefe' && def.acto >= 3 ? 14 : 0)) || Math.hypot(centro[0] - x, centro[1] - y) < (holgura ? 16 : 26)) continue;
    // a 12 a 30 del camino más cercano (un sendero que se recorre, no un rincón pegado ni uno perdido)
    let dc = 1e9; for (let yy = y - 32; yy <= y + 32; yy += 2) for (let xx = x - 32; xx <= x + 32; xx += 2) if (xx >= 0 && yy >= 0 && xx < W && yy < H && k.reserva[yy * W + xx]) dc = Math.min(dc, Math.hypot(xx - x, yy - y));
    if (dc < (holgura ? 7 : 10) || dc > (holgura ? 44 : 34)) continue;
    cands.push([x, y, vacio(x, y) * 2 - Math.abs(dc - 18) * 0.4 + rd()]);
  }
  cands.sort((a, b) => b[2] - a[2]);
  for (const [cx, cy] of cands.slice(0, 12)) { const d = senderoDesvio(k, def, cx, cy, R, centro, lugares); if (d) return d; }
  // (entrega 4) en los mundos angostos (el Paso del Glaciar) no salía ninguno: una segunda vuelta más floja, solo si la
  // primera no dio (así no mueve los desvíos que ya salían)
  if (holgura) return floja2 || def.acto < 3 ? null : trazarDesvio(k, def, sem ^ 0x2b, puntos, lugares, centro, true, true);
  return trazarDesvio(k, def, sem ^ 0x2b, puntos, lugares, centro, true);
}
function senderoDesvio(k: Constructor, def: DefZona, cx: number, cy: number, R: number, centro: [number, number], lugares: Lugar[]): Desvio | null {
  const z = k.z, { W, H, tw } = z, rd = rng((cx * 7919 + cy * 104729) >>> 0);
  const tile = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)];
  // el sendero: del claro a la celda de camino más cercana, con un poco de vaivén; se reserva de ancho que se angosta
  let bx = centro[0], by = centro[1], bd = 1e9;
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (k.reserva[y * W + x] && !z.claros![y * W + x]) { const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; bx = x; by = y; } }
  const L = Math.hypot(bx - cx, by - cy), ux = (bx - cx) / L, uy = (by - cy) / L, nx = -uy, ny = ux, fase = rd() * 6.28, traza: [number, number, number][] = [];
  for (let t = 0; t <= L; t += 0.5) {
    const f = t / L, w = Math.sin(f * Math.PI) * (2 + rd() * 0.3) * Math.sin(f * 5 + fase), x = cx + ux * t + nx * w, y = cy + uy * t + ny * w;
    const X = Math.round(x), Y = Math.round(y); if (!tile(X, Y) || z.bloq[Y * W + X] === 1 || z.bloq[Y * W + X] === 2) return null;
    traza.push([x, y, f]);
  }
  const reservar = (x: number, y: number, r0: number) => { for (let dy = -Math.ceil(r0); dy <= Math.ceil(r0); dy++) for (let dx = -Math.ceil(r0); dx <= Math.ceil(r0); dx++) if (dx * dx + dy * dy <= r0 * r0 + 0.5) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) k.reserva[Y * W + X] = 1; } };
  // (ancho 2 en el arranque y 1 cerca del claro: el sendero se angosta)
  for (const [x, y, f] of traza) reservar(x, y, f < 0.25 ? 1.2 : 1 + f * 1.2);
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) if (Math.hypot(x - cx, y - cy) <= R + 0.5) z.claros![y * W + x] = 1;
  const fondo = Math.atan2(cy - by, cx - bx), cofre: [number, number] = [Math.round(cx + Math.cos(fondo) * 2), Math.round(cy + Math.sin(fondo) * 2)];
  const c = traza.find((q) => Math.hypot(q[0] - cx, q[1] - cy) >= R + 3.5) ?? traza[Math.min(traza.length - 1, 10)];
  const fila = DESVIO[def.id], lugar: Lugar = { cx, cy, r: R + 1, papel: 'desvio', nombre: fila.nombre, relato: fila.texto };
  lugares.push(lugar);
  return { cx, cy, fondo, cofre, cuello: [c[0], c[1], Math.atan2(c[1] - cy, c[0] - cx)], traza, lugar };
}
function vestirDesvio(k: Constructor, def: DefZona, d: Desvio) {
  const fila = DESVIO[def.id], c0 = k.capa; k.capa = 'escena';
  const ponCerca = (id: string, v: string, x: number, y: number, forzar = false) => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const o = k.poner(id, x + dx, y + dy, v, forzar); if (o) return o; } return null; };
  // al fondo, lo que se ve de lejos (lo alto), del lado del vacío; el relato entre el cofre y el sendero
  fila.marca.forEach(([id, v], i) => { const a = d.fondo + (i ? 0.9 : -0.25); ponCerca(id, v, Math.round(d.cx + Math.cos(a) * 3.6), Math.round(d.cy + Math.sin(a) * 3.6)); });
  fila.relato.forEach(([id, v], i) => { const a = d.fondo + [1.6, -1.5, 2.4][i % 3]; ponCerca(id, v, Math.round(d.cx + Math.cos(a) * 2.6), Math.round(d.cy + Math.sin(a) * 2.6)); });
  // el cuello: dos peñas (o cruces) a los lados del sendero, que dejan pasar de a uno
  k.capa = 'garganta';
  { const [x, y, a] = d.cuello, nx = -Math.sin(a), ny = Math.cos(a); for (const s of [-1, 1]) ponCerca(fila.cuello[0], fila.cuello[1], Math.round(x + nx * s * 3.4), Math.round(y + ny * s * 3.4)); }
  // y el sendero se lee por lo que lo bordea: matas bajas a los lados que se cierran hacia el claro
  k.capa = 'escena';
  const rd = rng((Math.round(d.cx) * 7919 + Math.round(d.cy) * 104729) >>> 0);
  // (entrega 3, Rick: "el sendero se lee poco") el piso propio: tramos pisados del material del piso del tema, uno cada celda
  // y media a lo largo de la traza con su rumbo, las piedras que lo bordean y el mojón donde deja el camino. Azar propio
  // (`rs`), aparte del de las matas, para no mover nada de lo de antes. `__sinSendero` lo apaga
  const fam = FAM_SENDERO[def.tema];
  if (fam && !(globalThis as any).__sinSendero) {
    const rs = rng((Math.round(d.cx) * 104729 + Math.round(d.cy) * 7919 + 77) >>> 0), n = d.traza.length;
    const rumbo = (i: number) => { const [x0, y0] = d.traza[Math.max(0, i - 2)], [x1, y1] = d.traza[Math.min(n - 1, i + 2)], a = ((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 360) % 180; return a < 22.5 || a >= 157.5 ? 'x' : a < 67.5 ? 'd' : a < 112.5 ? 'y' : 'e'; };
    for (let i = 3; i < n; i += 2) { const [x, y] = d.traza[i]; k.poner('sendero_paso', Math.round(x), Math.round(y), `${fam}_${rumbo(i)}${rs() < 0.5 ? '' : '2'}`, true); }
    for (let i = 6; i < n - 3; i += 4) {
      const [x, y, f] = d.traza[i], [x2, y2] = d.traza[i + 1], a = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(a), ny = Math.cos(a), w = (f < 0.25 ? 1.2 : 1 + f * 1.2) + 0.9;
      for (const s of [-1, 1]) if (rs() < 0.8) k.poner('sendero_paso', Math.round(x + nx * s * w), Math.round(y + ny * s * w), `${fam}_piedras${rs() < 0.5 ? '' : '2'}`, true);
    }
    // el mojón, a un costado de la boca del sendero (donde deja el camino)
    { const [x, y] = d.traza[n - 1], [x2, y2] = d.traza[Math.max(0, n - 5)], a = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(a), ny = Math.cos(a);
      let ok = false; for (const u of [1.5, 3, 4.5, 6, 7.5]) { for (const s of [1, -1]) for (const w of [2.2, 3.2]) { if (!ok) ok = !!k.poner('sendero_mojon', Math.round(x + Math.cos(a) * u + nx * s * w), Math.round(y + Math.sin(a) * u + ny * s * w), fam); } if (ok) break; } }
  }
  for (let i = 4; i < d.traza.length - 2; i += 5) {
    const [x, y, f] = d.traza[i], [x2, y2] = d.traza[i + 1], a = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(a), ny = Math.cos(a), w = (f < 0.25 ? 1.2 : 1 + f * 1.2) + 1.2;
    for (const s of [-1, 1]) { if (rd() < 0.35) continue; const [id, v] = fila.borde[Math.floor(rd() * fila.borde.length)]; k.poner(id, Math.round(x + nx * s * w), Math.round(y + ny * s * w), v); }
  }
  k.capa = c0;
}

/** Nombre de cada claro según lo que pasó ahí (se anuncia al entrar, `historiaPaso`). */
const NOMBRE_LUGAR: Record<string, [string, string][]> = {
  caravana: [['La caravana que no llegó', 'The caravan that never arrived'], ['El paso de los carros', 'Cart Crossing']],
  guarida: [['La fogata de los que comen', 'The eaters\' fire'], ['El campamento de la hondonada', 'Hollow Camp']],
  altar: [['El altar de la sed', 'The altar of thirst'], ['El claro de la ofrenda', 'Offering Glade']],
  patibulo: [['El escarmiento', 'The Warning'], ['El claro de las sogas', 'Rope Glade']],
};
/**
 * La escena de cada claro, armada PRIMERO (antes de regar nada): las piezas van contra el fondo del claro (del lado contrario
 * a por donde llega la senda), en arco, y el medio queda libre para la pelea. El campamento lo pone `acampar` en el centro:
 * la escena ya no trae su propia guardia (así no sube el presupuesto de monstruos de la zona).
 */
function escenasLugares(k: Constructor, def: DefZona, lugares: Lugar[], centro: [number, number]) {
  const z = k.z, r = k.r, est = ESTILO_BORDE[def.tema]; if (!est) return;
  const c0 = k.capa; k.capa = 'escena';
  const de = (clase: string) => { const ids = PIEZA_ESCENA[clase][est] ?? []; return ids[Math.floor(r() * ids.length)]; };
  type P = [string, number, number, string?];
  const recetas: [string, () => P[]][] = [
    ['caravana', () => [[de('carro'), 0, 0.84], [de('carro'), 0.8, 0.8], [de('muerto'), -0.55, 0.7], [de('muerto'), 1.35, 0.74], [de('muerto'), -1.25, 0.8], [de('muerto'), 0.3, 0.6], ['camp_cajas', -0.9, 0.9], ['camp_sacos', 0.45, 0.95], ['cofre', 0.22, 0.72]]],
    ['guarida', () => [[de('tienda'), -0.7, 0.88], [de('tienda'), 0, 0.92], [de('tienda'), 0.7, 0.88], ['camp_fogata', 0, 0.5, 'grande'], ['par_empalizada_bandidos', -1.3, 0.95], ['par_empalizada_bandidos', 1.3, 0.95], ['camp_asador', 0.35, 0.64], ['camp_cajas', -0.42, 0.7], ['cofre', -0.2, 0.78]]],
    ['altar', () => [['dec_hito', 0, 0.9, `${est}_estatua`], ['dec_ruina', -0.62, 0.9, `${est}_columnas`], ['dec_ruina', 0.62, 0.9, `${est}_columnas`], [de('altar'), 0, 0.66], ['dec_planta', -0.95, 0.82, `${est}_a`], ['dec_planta', 0.95, 0.82, `${est}_b`], ['cofre', 0.3, 0.93]]],
    ['patibulo', () => [[de('horca'), -0.38, 0.85], [de('horca'), 0.42, 0.88], [de('muerto'), -0.95, 0.75], [de('muerto'), 0.95, 0.7], [de('muerto'), 0.02, 0.6], ['dec_ruina', 1.25, 0.9, `${est}_pila`], ['cofre', 0.05, 0.74]]],
  ];
  const i0 = Math.floor(r() * recetas.length);
  lugares.filter((l) => l.papel === 'claro' && l.escena !== 'jefe').forEach((l, n) => {
    const [nombre, piezas] = recetas[(i0 + n) % recetas.length];
    // el fondo: del lado contrario al centro del mapa (por donde llega la senda)
    const fondo = Math.atan2(l.cy - centro[1], l.cx - centro[0]);
    for (const [id, da, fr, v] of piezas()) {
      if (!id) continue;
      for (let t = 0; t < 5; t++) {
        const a = fondo + da + (t ? (r() - 0.5) * 0.3 : 0), d = l.r * Math.min(0.97, fr + t * 0.03), x = Math.round(l.cx + Math.cos(a) * d), y = Math.round(l.cy + Math.sin(a) * d);
        if (id === 'cofre') { const o = k.poner(cofresDe(z, def.tema)[Math.floor(r() * 2)], x, y, 'cerrado', false, 'cofre'); if (o) { z.marcas.push({ tipo: 'cofre', cx: x, cy: y }); break; } }
        else if (k.poner(id, x, y, v)) break;
      }
    }
    l.escena = nombre; l.nombre = NOMBRE_LUGAR[nombre][Math.floor(r() * NOMBRE_LUGAR[nombre].length)];
  });
  k.capa = c0;
}
/**
 * La garganta: en la senda más larga, a medio camino, dos frentes de roca o de árboles del borde aprietan el paso (queda el
 * ancho de la senda, 5 celdas) por unas 10 celdas. Es el apretón antes del claro. No cierra nada: la senda está reservada.
 */
function gargantaDe(k: Constructor, t: Tematica, sendas: { l: Lugar; t: [number, number][] }[]) {
  // (oleada 2: los frentes de la garganta son de roca del tema, no de árboles altos que tapaban el paso que estrechan)
  const z = k.z, r = k.r, todos = k.sel(t.borde), sinArbol = (globalThis as any).__sinMacizos ? todos : todos.filter((o) => !/^arb_|arbol|pino|palm|ceiba|mangl|bambu|helecho|bosquecillo/.test(o.d.id)), bordes = sinArbol.length ? sinArbol : todos; if (!bordes.length) return;
  const s = sendas.filter((q) => q.l.papel === 'claro').sort((a, b) => b.t.length - a.t.length || a.l.cx - b.l.cx)[0];
  if (!s || s.t.length < 34) return;
  const m = Math.floor(s.t.length / 2), tramo = s.t.slice(m - 7, m + 7), c0 = k.capa; k.capa = 'garganta';
  const cerca = (x: number, y: number) => { let d = 99; for (const [a, b] of tramo) d = Math.min(d, Math.max(Math.abs(a - x), Math.abs(b - y))); return d; };
  let n = 0;
  for (let y = tramo[0][1] - 12; y <= tramo[0][1] + 12; y++) for (let x = tramo[0][0] - 12; x <= tramo[0][0] + 12; x++) {
    if (x < 2 || y < 2 || x >= z.W - 2 || y >= z.H - 2 || (x + y) % 2) continue; const d = cerca(x, y); if (d < 3 || d > 5 || r() > 0.75) continue;
    const o = bordes[Math.floor(r() * bordes.length)], vs = o.d.variantes.filter(o.v); if (vs.length && k.poner(o.d, x, y, vs[Math.floor(r() * vs.length)])) n++;
  }
  k.capa = c0;
  if (n >= 6) z.lugares!.push({ cx: tramo[7][0], cy: tramo[7][1], r: 4, papel: 'garganta' });
}

// ------------------------------------------------------------------ la costa de los mundos abiertos
const ESTILO_BORDE: Record<string, string> = { paramo: 'paramo', cementerio: 'cementerio', desierto: 'desierto', nieve: 'nieve', selva: 'selva', infierno: 'infierno', ahogada: 'ahogada', celestial: 'celestial' };
/**
 * Recorta el contorno de un exterior o un pueblo a nivel de celda: una franja de ancho irregular junto al vacío pasa a
 * ser roca (no se pisa, se pinta negra) y se bordea con los riscos del tema. Caminos, salidas, entradas, piedras de
 * viaje, edificios y grupos quedan protegidos; si aun así algo dejara de alcanzarse, el recorte se deshace entero.
 */
function costa(k: Constructor, tema: string) {
  const e = ESTILO_BORDE[tema]; if (!e) return;
  const z = k.z, r = k.r, { W, H } = z;
  const d = new Int16Array(W * H).fill(99), cola: number[] = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (z.bloq[i] === 2) { d[i] = 0; cola.push(i); } else if (x === 0 || y === 0 || x === W - 1 || y === H - 1) { d[i] = 1; cola.push(i); } }
  for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; if (d[i] >= 8) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (d[j] > d[i] + 1) { d[j] = d[i] + 1; cola.push(j); } } }
  const prot = new Uint8Array(W * H);
  const guarda = (cx: number, cy: number, rad: number) => { for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if (x >= 0 && y >= 0 && x < W && y < H) prot[y * W + x] = 1; };
  for (let i = 0; i < W * H; i++) if (k.reserva[i]) guarda(i % W, Math.floor(i / W), 2);
  for (const sa of z.salidas) guarda(sa.cx, sa.cy, 8);
  for (const p of Object.values(z.entradas)) guarda(p[0], p[1], 8);
  for (const m of z.marcas) guarda(m.cx, m.cy, 5);
  for (const pu of z.puentes ?? []) guarda(pu.cx, pu.cy, 7);
  for (const sp of z.spawns) guarda(sp.cx, sp.cy, 3);
  for (const o of z.objetos) if (o.tag || o.hw >= 4 || o.hh >= 4) guarda(o.cx, o.cy, Math.max(o.hw, o.hh) / 2 + 2);
  const n1 = ruido2(r, W, H, 6), n2 = ruido2(r, W, H, 2.2), fuera = new Uint8Array(W * H);
  let hay = 0;
  for (let i = 0; i < W * H; i++) if (z.bloq[i] !== 2 && !prot[i] && d[i] <= 0.6 + (n1[i] * 0.7 + n2[i] * 0.3) * 4.6) { fuera[i] = 1; hay++; }
  if (!hay) return;
  const bloq0 = z.bloq.slice(), obj0 = z.objetos;
  z.objetos = z.objetos.filter((o) => { const x = Math.floor(o.cx), y = Math.floor(o.cy); return !(x >= 0 && y >= 0 && x < W && y < H && fuera[y * W + x]); });
  for (let i = 0; i < W * H; i++) if (fuera[i]) z.bloq[i] = 1;
  // todo lo importante se sigue alcanzando desde la primera entrada
  const vis = new Uint8Array(W * H), e0 = Object.values(z.entradas)[0];
  if (e0) {
    let ini = -1; for (let rad = 0; rad < 6 && ini < 0; rad++) for (let dy = -rad; dy <= rad && ini < 0; dy++) for (let dx = -rad; dx <= rad; dx++) { const X = Math.floor(e0[0]) + dx, Y = Math.floor(e0[1]) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && !z.bloq[Y * W + X]) { ini = Y * W + X; break; } }
    const pila = ini >= 0 ? [ini] : []; if (ini >= 0) vis[ini] = 1;
    while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (vis[j] || z.bloq[j]) continue; vis[j] = 1; pila.push(j); } }
    const llega = (cx: number, cy: number) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = Math.floor(cx) + dx, Y = Math.floor(cy) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && vis[Y * W + X]) return true; } return false; };
    const antes = (cx: number, cy: number) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = Math.floor(cx) + dx, Y = Math.floor(cy) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && !bloq0[Y * W + X]) return true; } return false; };
    const ptos: [number, number][] = [...z.salidas.map((q): [number, number] => [q.cx, q.cy]), ...Object.values(z.entradas), ...z.spawns.map((q): [number, number] => [q.cx, q.cy]), ...z.marcas.map((q): [number, number] => [q.cx, q.cy])];
    // (solo cuenta lo que antes del recorte tenía piso al lado: una salida sobre el agua no es culpa de la costa)
    const mal = ptos.filter(([x, y]) => antes(x, y) && !llega(x, y));
    if (mal.length) { (globalThis as any).__costaMal = { id: z.id, mal: mal.length, de: ptos.length, ini }; z.bloq.set(bloq0); z.objetos = obj0; return; }
  }
  z.hueco ??= new Uint8Array(W * H);
  const ab = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { if (fuera[i]) z.hueco[i] = 1; else if (z.bloq[i] !== 2) ab[i] = 1; }
  bordeCueva(k, ab, 'bor_risco', e + '_', (i) => !!fuera[i]);
}

/**
 * La arena de cada jefe: la forma de su sala, cuánto mide y qué estorbos la pueblan y en qué figura. Cada pelea se reconoce
 * por el sitio: la columnata del Rey sin Sombra, el ruedo de soldados congelados del Caballero Espectral, las jaulas del Carcelero.
 * (clave `jefe@tema` cuando el mismo jefe pelea en dos mundos distintos)
 */
interface Arena { forma?: 'chaflan' | 'cruz' | 'diamante'; dim?: [number, number]; patron: 'anillo' | 'filas' | 'esquinas' | 'cruz' | 'disperso'; n?: number; piezas: string[] }
const ARENAS: Record<string, Arena> = {
  arana_reina: { patron: 'anillo', n: 8, piezas: ['cue2_capullos', 'cue2_telarana', 'cue_telarana'] },
  ogro: { patron: 'disperso', n: 7, piezas: ['cue2_nido_huesos', 'cue_huesos', 'cue2_pilar_roca'] },
  carcelero: { forma: 'cruz', dim: [6, 6], patron: 'cruz', piezas: ['cat_jaula', 'cat_poste_cadenas'] },
  aparecida: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 6, piezas: ['cem_sarcofago', 'cem_velas'] },
  verdugo: { forma: 'cruz', dim: [6, 6], patron: 'esquinas', piezas: ['for2_horca', 'cat_potro', 'pue_cepo', 'cat_poste_cadenas'] },
  abadesa: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 8, piezas: ['mon_brasero', 'mon_pilar'] },
  escorpion_gigante: { patron: 'disperso', n: 7, piezas: ['des2_huesos', 'cue2_estalagmitas', 'des2_craneo_cuernos'] },
  momia: { forma: 'chaflan', dim: [7, 5], patron: 'filas', piezas: ['tum_sarcofago', 'tum_brasero'] },
  sacerdote_caido: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 6, piezas: ['tum_obelisco', 'tum_brasero'] },
  rey_sin_sombra: { forma: 'chaflan', dim: [7, 5], patron: 'filas', piezas: ['tum_columna'] },
  trol_pantano: { patron: 'disperso', n: 8, piezas: ['sel_charco', 'cue2_pilar_roca', 'cue2_estalagmitas'] },
  hechicera_sangre: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 8, piezas: ['tem_brasero', 'mon_charco_sangre'] },
  madre_cienaga: { forma: 'cruz', dim: [7, 7], patron: 'cruz', piezas: ['tem_columna_serpiente', 'tem_estatua_jaguar'] },
  gigante_helado: { forma: 'chaflan', dim: [6, 6], patron: 'esquinas', piezas: ['hie2_columna', 'hie_pilar'] },
  caballero_muerto: { forma: 'chaflan', dim: [5, 7], patron: 'filas', piezas: ['for2_tumba', 'cem_sarcofago'] },
  caballero_espectral: { patron: 'anillo', n: 8, piezas: ['nie2_soldado_hielo'] },
  rey_escarcha: { patron: 'filas', piezas: ['hie2_pilar_runa', 'hie2_brasero'] },
  caballero_abismo: { patron: 'esquinas', piezas: ['abi_obelisco', 'abi_cristal_vacio'] },
  'caballero_abismo@celestial_interior': { forma: 'chaflan', dim: [7, 5], patron: 'filas', piezas: ['cel_columna_rota', 'cel_brasero_blanco'] },
  segador: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 6, piezas: ['inf_jaula_alma', 'inf2_jaula'] },
  dragon_oseo: { forma: 'diamante', dim: [7, 7], patron: 'disperso', n: 9, piezas: ['inf_huesos', 'inf2_craneo', 'cue2_nido_huesos'] },
  senor_demonio: { forma: 'diamante', patron: 'anillo', n: 8, piezas: ['inf2_columna_fuego', 'inf2_obelisco'] },
  ahogado: { forma: 'cruz', dim: [6, 6], patron: 'cruz', piezas: ['ahg_ancla', 'ahg_campana_caida'] },
  monja_hueca: { forma: 'chaflan', dim: [5, 7], patron: 'filas', piezas: ['ahg_columna_percebes'] },
  campana_ahoga: { forma: 'diamante', patron: 'anillo', n: 6, piezas: ['ahg_campana_caida', 'ahg_boya_campana'] },
  lich: { forma: 'diamante', dim: [6, 6], patron: 'anillo', n: 6, piezas: ['arc_pilar_estrella'] },
  aun_saar: { forma: 'cruz', patron: 'esquinas', piezas: ['cel_obelisco_oro', 'cel_brasero_blanco'] },
};
const arenaDe = (def: DefZona): Arena | undefined => (def.jefe ? ARENAS[`${def.jefe}@${def.tema}`] ?? ARENAS[def.jefe] : undefined);
/** Dónde van los estorbos de una arena, medidos desde su centro (rx, ry: los radios útiles de la sala en celdas). */
function puntosArena(ar: Arena, rx: number, ry: number, r: () => number): [number, number][] {
  const P: [number, number][] = [];
  if (ar.patron === 'anillo') { const n = ar.n ?? 6; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; P.push([Math.cos(a) * rx, Math.sin(a) * ry]); } }
  else if (ar.patron === 'filas') { const largo = rx >= ry; for (const f of [-1, -0.34, 0.34, 1]) for (const l of [-0.82, 0.82]) P.push(largo ? [f * rx, l * ry] : [l * rx, f * ry]); }
  else if (ar.patron === 'esquinas') for (const sx of [-1, 1]) for (const sy of [-1, 1]) P.push([sx * rx * 0.78, sy * ry * 0.78], [sx * rx, sy * ry * 0.3]);
  else if (ar.patron === 'cruz') P.push([rx, 0], [0, ry], [-rx, 0], [0, -ry], [rx * 0.62, ry * 0.62], [-rx * 0.62, ry * 0.62], [-rx * 0.62, -ry * 0.62], [rx * 0.62, -ry * 0.62]);
  else { const n = ar.n ?? 7; for (let i = 0; i < n; i++) { const a = ((i + r() * 0.7) / n) * Math.PI * 2, d = 0.62 + r() * 0.45; P.push([Math.cos(a) * rx * d, Math.sin(a) * ry * d]); } }
  return P;
}
/** Cuántas regiones separadas de piso libre tiene la zona. Si sube después de poner algo, eso partió el mapa. */
function regionesLibres(z: Zona): number {
  const W = z.W, v = new Uint8Array(W * z.H); let n = 0;
  for (let i0 = 0; i0 < v.length; i0++) { if (v[i0] || z.bloq[i0]) continue; n++; const pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= z.H) continue; const j = Y * W + X; if (!v[j] && !z.bloq[j]) { v[j] = 1; pila.push(j); } } } }
  return n;
}
/** Derrubio a lo largo de las dos orillas de cada túnel de mina (la fila del frente de cada baldosa de pasillo), nunca en el centro. */
function orillaTunel(k: Constructor, suelo: Uint8Array, sala: Uint8Array) {
  const z = k.z, r = k.r, { W, tw, th } = z;
  const pen = defPorId('bor_risco'); if (!pen) return;
  const bajas = pen.variantes.filter((v) => v.startsWith('paramo_baja')), medias = pen.variantes.filter((v) => v.startsWith('paramo_media'));
  const puestos: { o: ObjZ; i: number }[] = [];
  const regiones = () => { const v = new Uint8Array(W * z.H); let n = 0; for (let i0 = 0; i0 < v.length; i0++) { if (v[i0] || z.bloq[i0]) continue; n++; const pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= z.H) continue; const j = Y * W + X; if (!v[j] && !z.bloq[j]) { v[j] = 1; pila.push(j); } } } } return n; };
  const antes = regiones();
  const pon = (x: number, y: number) => { const i = y * W + x; if (z.bloq[i] || k.reserva[i] || r() > 0.5) return; const vs = r() < 0.12 ? medias : bajas; const o = k.poner(pen, x + 0.3, y + 0.3, vs[Math.floor(r() * vs.length)], true); if (o) { z.bloq[i] = 1; puestos.push({ o, i }); } };
  const piso = (bx: number, by: number) => bx >= 0 && by >= 0 && bx < tw && by < th && !!suelo[by * tw + bx];
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!suelo[by * tw + bx] || sala[by * tw + bx]) continue;
    // solo las orillas que dan a roca; el centro (3 celdas) queda siempre libre
    if (!piso(bx + 1, by)) for (let y = by * 5; y < by * 5 + 5; y++) pon(bx * 5 + 4, y);
    if (!piso(bx, by + 1)) for (let x = bx * 5; x < bx * 5 + 5; x++) pon(x, by * 5 + 4);
    if (!piso(bx - 1, by)) for (let y = by * 5; y < by * 5 + 5; y++) if (r() < 0.5) pon(bx * 5, y);
    if (!piso(bx, by - 1)) for (let x = bx * 5; x < bx * 5 + 5; x++) if (r() < 0.5) pon(x, by * 5);
  }
  if (regiones() !== antes) { const fuera = new Set(puestos.map((q) => q.o)); z.objetos = z.objetos.filter((o) => !fuera.has(o)); for (const q of puestos) z.bloq[q.i] = 0; }
}
/** El estilo del escombro y del relleno de una mazmorra: el de su tema, o el propio de la zona (acto2_zonas.ts). */
const estiloEscombro = (def: DefZona) => varianteDe(def.id)?.estilo ?? ESCOMBRO_TEMA[def.tema] ?? 'cementerio';
const ESCOMBRO_TEMA: Record<string, string> = { tumba: 'desierto', templo: 'selva', santuario: 'infierno', abismo: 'infierno', celestial_interior: 'celestial', catedral_ahogada: 'ahogada', mina: 'paramo' };
function escombroFrente(k: Constructor, suelo: Uint8Array, estilo: string) {
  const z = k.z, r = k.r, { W, tw, th } = z;
  const pen = defPorId('bor_risco'); if (!pen) return;
  const de = (talla: string) => { const vs = pen.variantes.filter((v) => v.startsWith(estilo + '_' + talla)); return vs[Math.floor(r() * vs.length)]; };
  const puestos: { o: ObjZ; i: number }[] = [];
  // cuántas regiones separadas de piso libre hay (para comprobar que el escombro no parte ninguna)
  const regiones = () => { const v = new Uint8Array(W * z.H); let n = 0; for (let i0 = 0; i0 < v.length; i0++) { if (v[i0] || z.bloq[i0]) continue; n++; const pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= z.H) continue; const j = Y * W + X; if (!v[j] && !z.bloq[j]) { v[j] = 1; pila.push(j); } } } } return n; };
  const antes = regiones();
  const pon = (x: number, y: number) => {
    const i = y * W + x; if (z.bloq[i] || k.reserva[i] || r() > 0.42) return;
    const o = k.poner(pen, x + 0.3, y + 0.3, de(r() < 0.1 ? 'media' : 'baja'), true); if (!o) return; z.bloq[i] = 1; puestos.push({ o, i });
  };
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!suelo[by * tw + bx]) continue;
    if (bx === tw - 1 || !suelo[by * tw + bx + 1]) for (let y = by * 5; y < by * 5 + 5; y++) pon(bx * 5 + 4, y);
    if (by === th - 1 || !suelo[(by + 1) * tw + bx]) for (let x = bx * 5; x < bx * 5 + 5; x++) pon(x, by * 5 + 4);
  }
  // si el escombro partió el piso en más regiones (algún rincón quedó aislado), se quita entero
  if (regiones() !== antes) { const fuera = new Set(puestos.map((q) => q.o)); z.objetos = z.objetos.filter((o) => !fuera.has(o)); for (const q of puestos) z.bloq[q.i] = 0; }
}

// ------------------------------------------------------------------ mazmorra
function mazmorra(def: DefZona, semilla: number): Zona {
  const z = nuevaZona(def, semilla), k = new Constructor(z), t = tematicaDe(def), r = k.r, vz = varianteDe(def.id);
  k.reserva = new Uint8Array(z.W * z.H);
  const { tw, th } = z;
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) k.vaciar(bx, by);
  const suelo = new Uint8Array(tw * th);
  const cuartos: [number, number, number, number][] = [];
  // (una casa son cuatro o cinco cuartos chicos pegados; una mazmorra, un cuarto cada 45 baldosas)
  // Bajo tierra con aire (Rick, 20 nov 2026): antes salas de 10 a 25 celdas unidas por pasillos de 5 (una de cada tres mazmorras
  // sin un solo 9 x 9 libre, y ninguna cueva). Ahora, en las mazmorras de obra: menos salas y de 20 a 35 celdas, una sala mayor
  // por nivel (la del jefe si lo hay, de 40 o más) que se pone primero para que quepa, y pasillos siempre de doble ancho. En las
  // cuevas: cámaras de 3 a 5 baldosas de semilla que `cavarCueva` abre a 18 o más de ancho. Las islas sobre el vacío y las casas
  // siguen como estaban (apretado a propósito).
  const viejo = !!(globalThis as any).__salasViejas, obra = !viejo && !def.casa && !t.organica && !t.islas, cueva = !viejo && !!t.organica && !def.casa;
  const SALA_MAYOR: Record<string, number> = { senor_demonio: 10, aun_saar: 10, dragon_oseo: 9, campana_ahoga: 9, madre_cienaga: 9, rey_escarcha: 9 };
  let mayor: [number, number, number, number] | null = null;
  const viejoCuello = !!(globalThis as any).__pasillosLargos;
  // (oleada 2: en las islas sobre el vacío el jefe también tiene su isla mayor, de 6 x 6 baldosas: Orvan peleaba en una de 23
  //  celdas con los obeliscos, el tesoro y el portal adentro, ruedo libre de 4)
  const islaJefe = !viejo && !!t.islas && !!def.jefe && !def.casa;
  if (obra || islaJefe) {
    const lj = islaJefe ? def.islaJefe ?? 6 : def.jefe ? SALA_MAYOR[def.jefe] ?? 8 : 0, w = Math.min(tw - 2, lj || (vz?.sala?.mayor ? vz.sala.mayor[0] + Math.floor(r() * 2) - 1 : 6 + Math.floor(r() * 2))), h = Math.min(th - 2, lj || (vz?.sala?.mayor ? vz.sala.mayor[1] + Math.floor(r() * 2) - 1 : 5 + Math.floor(r() * 2)));
    mayor = [1 + Math.floor(r() * Math.max(1, tw - w - 1)), 1 + Math.floor(r() * Math.max(1, th - h - 1)), w, h]; cuartos.push(mayor);
  }
  for (let i = 0; i < (def.casa ? 400 : 120) && cuartos.length < (def.casa ? 5 : Math.max(obra ? 4 : 3, Math.floor((tw * th) / (obra ? vz?.sala?.cada ?? 80 : cueva ? 62 : 45)))); i++) {
    let w = obra ? 4 + Math.floor(r() * 3) : cueva ? 3 + Math.floor(r() * 3) : 2 + Math.floor(r() * (def.casa ? 2 : 4)), h = obra ? 4 + Math.floor(r() * 3) : cueva ? 3 + Math.floor(r() * 3) : 2 + Math.floor(r() * (def.casa ? 2 : 4));
    // (acto 2: cada tumba con su trazado; los dados de arriba se tiran igual. La galería de los dormidos va en salas largas y
    //  angostas, a lo largo de x o de y)
    const sv = obra ? vz?.sala : undefined;
    if (sv) { const a0 = sv.w[0] + Math.floor(r() * (sv.w[1] + 1)), b0 = sv.h[0] + Math.floor(r() * (sv.h[1] + 1)); [w, h] = sv.galeria && r() < 0.5 ? [b0, a0] : [a0, b0]; w = Math.min(w, tw - 3); h = Math.min(h, th - 3); }
    let x = 1 + Math.floor(r() * Math.max(1, tw - w - 2)), y = 1 + Math.floor(r() * Math.max(1, th - h - 2));
    // (oleada 2, Rick: "puertas y cuellos cortos, no pasillos eternos"): en las de obra tres de cada cuatro salas nacen junto a
    // otra, a una o dos baldosas y con los centros alineados: se unen por un cuello corto que se lee como puerta
    if (obra && !viejoCuello && cuartos.length && r() < 0.75) {
      const R = cuartos[Math.floor(r() * cuartos.length)], lado = Math.floor(r() * 4), g = r() < 0.7 ? 1 : 2, d = Math.round((r() - 0.5) * 2);
      if (lado < 2) { x = lado === 0 ? R[0] - g - w : R[0] + R[2] + g; y = R[1] + Math.floor((R[3] - h) / 2) + d; }
      else { y = lado === 2 ? R[1] - g - h : R[1] + R[3] + g; x = R[0] + Math.floor((R[2] - w) / 2) + d; }
      if (x < 1 || y < 1 || x + w > tw - 1 || y + h > th - 1) continue;
    }
    if (cuartos.some(([a, b, c, d]) => x < a + c + 1 && x + w + 1 > a && y < b + d + 1 && y + h + 1 > b)) continue;
    cuartos.push([x, y, w, h]);
  }
  // ordenar en cadena (el primero es la entrada, el último el fondo) uniendo cada cuarto con el más cercano ya unido
  // (la entrada: con sala mayor, el cuarto que le queda más lejos; el jefe pelea en la mayor, que se une al final de la cadena)
  let ie = 0;
  if (mayor && cuartos.length > 1) { let bd = -1; cuartos.forEach((c, i) => { if (c === mayor) return; const d = Math.abs(c[0] + c[2] / 2 - mayor![0] - mayor![2] / 2) + Math.abs(c[1] + c[3] / 2 - mayor![1] - mayor![3] / 2); if (d > bd) { bd = d; ie = i; } }); }
  const orden = [cuartos.splice(ie, 1)[0]];
  const enlaces: [number[], number[]][] = [];
  while (cuartos.length) {
    let bi = 0, bj = 0, bd = Infinity;
    cuartos.forEach((c, i) => orden.forEach((o, j) => { if (def.jefe && c === mayor && cuartos.length > 1) return; const d = Math.abs(c[0] + c[2] / 2 - o[0] - o[2] / 2) + Math.abs(c[1] + c[3] / 2 - o[1] - o[3] / 2); if (d < bd) { bd = d; bi = i; bj = j; } }));
    const c = cuartos.splice(bi, 1)[0];
    const o = orden[bj];
    enlaces.push([o, c]);
    // pasillo en L
    let x = Math.floor(o[0] + o[2] / 2), y = Math.floor(o[1] + o[3] / 2);
    const X = Math.floor(c[0] + c[2] / 2), Y = Math.floor(c[1] + c[3] / 2);
    const primeroX = r() < 0.5;
    // el pasillo no es siempre una L: la mitad hace una Z (quiebra a medio camino) y uno de cada cuatro es de doble ancho
    // (oleada 2: entre dos salas a una o dos baldosas el paso es un cuello de una baldosa de ancho: se lee como puerta)
    const hueco = Math.max(0, Math.max(o[0], c[0]) - Math.min(o[0] + o[2], c[0] + c[2])) + Math.max(0, Math.max(o[1], c[1]) - Math.min(o[1] + o[3], c[1] + c[3]));
    const zeta = r() < 0.5, ancho = !t.islas && !t.rieles && (r() < 0.25 || obra) && !(obra && !viejoCuello && hueco <= 2);
    const marca = () => { suelo[y * tw + x] = 1; if (ancho) { const x2 = Math.min(tw - 2, x + 1), y2 = Math.min(th - 2, y + 1); suelo[(primeroX ? y2 : y) * tw + (primeroX ? x : x2)] = 1; } };
    const enX = (hasta: number) => { while (x !== hasta) { marca(); x += Math.sign(hasta - x); } }, enY = (hasta: number) => { while (y !== hasta) { marca(); y += Math.sign(hasta - y); } };
    if (primeroX) { if (zeta) enX(Math.round((x + X) / 2)); else enX(X); enY(Y); enX(X); }
    else { if (zeta) enY(Math.round((y + Y) / 2)); else enY(Y); enX(X); enY(Y); }
    marca();
    orden.push(c);
  }
  // los jefes grandes pelean en una sala con aire: la del fondo crece (en bloques de 5 casillas) alrededor de su centro
  const SALA_JEFE: Record<string, number> = { senor_demonio: 7, aun_saar: 7, dragon_oseo: 6, campana_ahoga: 6, madre_cienaga: 6, rey_escarcha: 6, abadesa: 5, caballero_abismo: 5, verdugo: 5, rey_sin_sombra: 5, gigante_helado: 5 };
  const lado = def.jefe ? (obra ? SALA_MAYOR[def.jefe] ?? 8 : SALA_JEFE[def.jefe] ?? 5) : 0; // (todo jefe pelea en una sala de 5 baldosas por lado como mínimo)
  const ar = arenaDe(def);
  if (lado) {
    const c = orden[orden.length - 1], cx = c[0] + c[2] / 2, cy = c[1] + c[3] / 2;
    const w = Math.min(tw - 2, Math.max(c[2], lado, ar?.dim?.[0] ?? 0)), h = Math.min(th - 2, Math.max(c[3], lado, ar?.dim?.[1] ?? 0));
    c[0] = Math.max(1, Math.min(tw - 1 - w, Math.round(cx - w / 2))); c[1] = Math.max(1, Math.min(th - 1 - h, Math.round(cy - h / 2))); c[2] = w; c[3] = h;
  }
  const sala = new Uint8Array(tw * th);
  // las salas tampoco son siempre rectángulos: algunas van con las esquinas cortadas, otras en L, otras en cruz
  orden.forEach(([x, y, w, h], n) => {
    const libre = !t.organica && n > 0 && w >= 3 && h >= 3, q = r();
    // la sala del jefe es siempre una arena de esquinas cortadas (ochavada): se reconoce al entrar y no tiene rincones donde quedar encerrado
    const arena = !!def.jefe && n === orden.length - 1 && !t.organica && w >= 4 && h >= 4;
    const forma = arena ? ar?.forma ?? 'chaflan' : !libre ? 'rect' : q < 0.34 ? 'chaflan' : q < 0.52 && n < orden.length - 1 ? 'ele' : q < 0.66 && w >= 4 && h >= 4 ? 'cruz' : 'rect';
    const esq = Math.floor(r() * 4), cw = Math.max(1, Math.floor(w / 3)), ch = Math.max(1, Math.floor(h / 3));
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      const dx = Math.min(i - x, x + w - 1 - i), dy = Math.min(j - y, y + h - 1 - j);
      let fuera = false;
      if (forma === 'chaflan') fuera = dx === 0 && dy === 0;
      else if (forma === 'cruz') fuera = arena && obra ? dx < 1 && dy < 1 || (dx < 2 && dy < 2 && dx + dy < 2) : dx < cw && dy < ch;
      else if (forma === 'diamante') fuera = dx + dy < (arena && obra ? 2 : Math.max(1, Math.floor(Math.min(w, h) / 3)));
      else if (forma === 'ele') { const izq = i - x < Math.floor(w / 2), arr = j - y < Math.floor(h / 2); fuera = (esq === 0 && izq && arr) || (esq === 1 && !izq && arr) || (esq === 2 && izq && !arr) || (esq === 3 && !izq && !arr); if (i === Math.floor(x + w / 2) || j === Math.floor(y + h / 2)) fuera = false; }
      if (fuera && !suelo[j * tw + i]) continue;
      suelo[j * tw + i] = 1; sala[j * tw + i] = 1;
    }
  });
  // los nichos secretos (oleada 2, desvíos y secretos): en las mazmorras de obra uno o dos huecos de una baldosa que se abren
  // en el muro de atrás de una sala (al norte o al oeste: lo tapa el muro y no se ve desde el medio), sin luz en la boca.
  // Adentro un cofre noble, huesos y velas: el premio de quien recorre los muros. Azar propio. `__sinNichos` los quita
  const nichos: [number, number][] = [];
  if (obra && !viejoCuello && !(globalThis as any).__sinNichos) {
    const rn = rng(semilla * 977 + 31), S0 = (x: number, y: number) => x >= 0 && y >= 0 && x < tw && y < th && !!suelo[y * tw + x];
    const cand: [number, number][] = [];
    for (let by = 1; by < th - 1; by++) for (let bx = 1; bx < tw - 1; bx++) {
      if (S0(bx, by)) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        // (la sala queda al este o al sur del nicho; por los otros tres lados y las dos esquinas de atrás no hay nada)
        if (!sala[(by + dy) * tw + bx + dx] || S0(bx - dx, by - dy) || S0(bx + dy, by + dx) || S0(bx - dy, by - dx) || S0(bx - dx + dy, by - dy + dx) || S0(bx - dx - dy, by - dy - dx)) continue;
        const c = orden.find((q) => bx + dx >= q[0] && bx + dx < q[0] + q[2] && by + dy >= q[1] && by + dy < q[1] + q[3]);
        if (c && c !== orden[0] && !(def.jefe && c === orden[orden.length - 1])) cand.push([bx, by]);
      }
    }
    for (let i = 0; i < 2 && cand.length; i++) { const q = cand.splice(Math.floor(rn() * cand.length), 1)[0]; if (nichos.some(([a, b]) => Math.abs(a - q[0]) + Math.abs(b - q[1]) < 4)) continue; nichos.push(q); suelo[q[1] * tw + q[0]] = 1; }
  }
  const abierto = t.organica ? cavarCueva(k, orden, enlaces, suelo, sala, !!def.jefe) : null;
  const manchas = ruido2(r, tw, th, 3);
  // (los temas con dos parches no tienen tercero: esas baldosas salían sin piso, negras, y se caminaba por encima de la
  //  nada. Rick las veía en las tumbas, abadías, minas y cuevas. El tercero es el primero, salvo si es agua o lava)
  const parche3 = t.parches[2] ?? (/^(agua|lava|pantano)$/.test(t.parches[0]) ? t.piso : t.parches[0]);
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) if (suelo[by * tw + bx]) {
    const m = manchas[by * tw + bx];
    k.piso(m > 0.66 ? t.parches[1] : m < 0.22 ? parche3 : t.piso, bx, by);
    for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) z.bloq[y * z.W + x] = 0;
  }
  if (abierto) {
    // la roca maciza dentro de las baldosas con piso: no se pasa y se pinta negra; el contorno lleva peñascos
    z.hueco = new Uint8Array(z.W * z.H);
    for (let y = 0; y < z.H; y++) for (let x = 0; x < z.W; x++) if (!abierto[y * z.W + x] && suelo[Math.floor(y / 5) * tw + Math.floor(x / 5)]) { z.bloq[y * z.W + x] = 1; z.hueco[y * z.W + x] = 1; }
    if (typeof t.organica === 'string') bordeCueva(k, abierto, 'bor_risco', t.organica + '_'); else bordeCueva(k, abierto);
  }
  // muros: en los bordes de atrás (hacia -x y -y) de cada baldosa con suelo
  const opcionesMuro: [[string, string[]], [string, string[]]][] = [[t.muroX ?? ['mon_muro', ['izq']], t.muroY ?? ['mon_muro', ['der']]], ...(t.murosAlt ?? [])];
  // la mitad de las mazmorras de obra va con la sillería nueva de la Forja (muro_obra) en el estilo de su tema
  const estObra = estiloEscombro(def), panos = ['liso', 'liso', 'pilastras', 'arco_ciego', 'pilastras', 'roto'];
  if (!t.organica && !t.islas && REGISTRO.some((d) => d.id === 'muro_obra') && r() < 0.5 && !vz?.muroX) opcionesMuro.splice(0, opcionesMuro.length, [['muro_obra', panos.map((q) => `${estObra}_${q}`)], ['muro_obra', panos.map((q) => `${estObra}_${q}_y`)]]);
  // (entrega 8) La mina es roca cortada: la mitad salía con la sillería de obra (muro_obra) y se leía como una mazmorra con
  // farolitos, y la otra mitad podía salir entera de pared con veta. Ahora siempre la roca de la galería (`cue_muro`) y en uno de
  // cada seis tramos la veta que se trabajaba (`min_pared_veta`: oro, hierro o la sangre que brilla), con su propio azar (`rv`, no
  // mueve el de la zona). La misma huella en los dos, así que la veta no cambia el trazado. `__minaObra` vuelve a lo de antes
  const minaRoca = def.tema === 'mina' && !(globalThis as any).__minaObra, rv = rng(z.semilla * 4423 + 29);
  const elegido = opcionesMuro[Math.floor(r() * opcionesMuro.length)];
  const [[mx, vx], [my, vy]] = minaRoca ? [['cue_muro', ['x', 'x_alta']], ['cue_muro', ['y', 'y_alta']]] as [[string, string[]], [string, string[]]] : elegido;
  const dVeta = minaRoca ? defPorId('min_pared_veta') : undefined;
  const conVeta = (d: (typeof REGISTRO)[number], v: string, eje: 'x' | 'y'): [(typeof REGISTRO)[number], string] => {
    if (!dVeta || rv() > 1 / 6) return [d, v];
    const q = rv(), vv = (q < 0.4 ? 'oro' : q < 0.65 ? 'hierro' : 'sangre') + (eje === 'y' ? '_y' : '');
    return dVeta.variantes.includes(vv) && huellaDe(dVeta, vv).join() === huellaDe(d, v).join() ? [dVeta, vv] : [d, v];
  };
  const defX = t.islas || abierto ? undefined : defPorId(mx), defY = t.islas || abierto ? undefined : defPorId(my);
  if (t.islas) islas(k, t.islas, suelo, sala);
  if (t.rieles) rieles(k, suelo, sala);
  // contrafuertes y derrumbes del estilo de la mazmorra, pegados al pie de los muros (cada tanto, no en todos)
  const estMuro = estiloEscombro(def), dMuro = defPorId('dec_muro'); const dRoca = defPorId('cue_escombros');
  const aderezo = (x: number, y: number) => { const q = r(); if (!dMuro || vz?.limpio || q > (obra ? 0.15 : 0.34) || x < 1 || y < 1 || x >= z.W - 1 || y >= z.H - 1 || k.reserva[y * z.W + x]) return; if (minaRoca && dRoca) { k.poner(dRoca, x, y, q < 0.08 ? 'monton' : 'suelto', true); return; } k.poner(dMuro, x, y, `${estMuro}_${q < (obra ? 0.1 : 0.24) && !minaRoca ? 'contrafuerte' : 'derrumbe'}`, true); }; // (21 nov 2026: en la mina, al pie de la roca va piedra suelta, no los bloques labrados del derrumbe del páramo) // (entrega 8: contra la roca de la mina no va un contrafuerte de sillería, va el derrumbe)
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (!suelo[by * tw + bx]) continue;
    if (by === 0 || !suelo[(by - 1) * tw + bx]) if (defX) {
      const v0 = vx[Math.floor(r() * vx.length)], [dX, v] = conVeta(defX, v0, 'x'), [hw, hh] = huellaDe(dX, v);
      // (entrega 8: la roca de la mina tiene dos celdas de grueso: va con una celda metida en la roca de atrás, así la galería y el
      //  túnel conservan el ancho que tenían con el muro de obra (un túnel de 3 lo cerraba un santuario y dejaba una sala aislada),
      //  y con el centro sin redondear: `poner` lo guardaba una celda más adentro que lo que bloquea y la fila de atrás quedaba
      //  libre, encerrada detrás del muro)
      const mY = minaRoca && hh === 2 ? -1 : 0;
      const oX = k.poner(dX, bx * 5 + (hw - 1) / 2, by * 5 + mY + (hh - 1) / 2, v, true);
      if (oX && minaRoca) { oX.cx = bx * 5 + (hw - 1) / 2; oX.cy = by * 5 + mY + (hh - 1) / 2; }
      aderezo(bx * 5 + 2, by * 5 + mY + hh);
    }
    if (bx === 0 || !suelo[by * tw + bx - 1]) if (defY) {
      const v0 = vy[Math.floor(r() * vy.length)], [dY, v] = conVeta(defY, v0, 'y'), [hw, hh] = huellaDe(dY, v);
      const mX = minaRoca && hw === 2 ? -1 : 0;
      const oY = k.poner(dY, bx * 5 + mX + (hw - 1) / 2, by * 5 + (hh - 1) / 2, v, true);
      if (oY && minaRoca) { oY.cx = bx * 5 + mX + (hw - 1) / 2; oY.cy = by * 5 + (hh - 1) / 2; }
      aderezo(bx * 5 + mX + hw, by * 5 + 2);
    }
  }
  // el frente de las mazmorras de obra (hacia la cámara) no lleva muro: en vez de un piso cortado a regla, escombro y roca
  // caída del tema a lo largo de esos bordes, que estrecha y desordena el filo
  // en las minas los túneles rectos llevan derrubio a los dos lados (queda libre el centro, por donde van los rieles)
  if (minaRoca && !(globalThis as any).__rocaVieja) { const cj = def.jefe ? orden[orden.length - 1] : null; lineaMina(z, k.reserva, cj ? [(cj[0] + cj[2] / 2) * 5, (cj[1] + cj[3] / 2) * 5] : null); }
  if (t.rieles && !abierto) orillaTunel(k, suelo, sala);
  if (!abierto && !t.islas && !(globalThis as any).__sinEscombro && !vz?.limpio) escombroFrente(k, sala, estiloEscombro(def)); // (solo en las salas: en un pasillo podría cerrar el paso)
  // las puertas (oleada 2): donde un cuello de una baldosa entra a una sala, dos luces del tema a los lados, contra el muro,
  // hacen de jambas. Se leen de lejos como umbral y alumbran el paso. Capa 'umbral': nada las quita ni las desmonta
  if (obra && !viejoCuello && !(globalThis as any).__sinPuertas) {
    const luz = k.sel(t.luces).filter((q) => /brasero|antorcha/.test(q.d.id)), dl = luz.length ? luz[Math.floor(r() * luz.length)] : null;
    const S = (x: number, y: number) => x >= 0 && y >= 0 && x < tw && y < th && !!suelo[y * tw + x], Sa = (x: number, y: number) => S(x, y) && !!sala[y * tw + x];
    const c0 = k.capa; k.capa = 'umbral';
    if (dl) for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
      if (!S(bx, by) || sala[by * tw + bx]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const rx = bx + dx, ry = by + dy; if (!Sa(rx, ry)) continue;
        if (nichos.some(([a, b]) => a === bx && b === by)) continue; // (el nicho secreto va a oscuras)
        // (solo cuellos de una baldosa: a los lados del cuello no hay piso)
        if (dx ? S(bx, by - 1) || S(bx, by + 1) : S(bx - 1, by) || S(bx + 1, by)) continue;
        const vs = dl.d.variantes.filter(dl.v), v = vs.length ? vs[Math.floor(r() * vs.length)] : undefined;
        if (dx) { const x = dx > 0 ? rx * 5 + 1 : rx * 5 + 3; if (Sa(rx, by - 1)) k.poner(dl.d, x, by * 5 - 1, v); if (Sa(rx, by + 1)) k.poner(dl.d, x, by * 5 + 5, v); }
        else { const y = dy > 0 ? ry * 5 + 1 : ry * 5 + 3; if (Sa(bx - 1, ry)) k.poner(dl.d, bx * 5 - 1, y, v); if (Sa(bx + 1, ry)) k.poner(dl.d, bx * 5 + 5, y, v); }
      }
    }
    k.capa = c0;
  }
  // entrada (primer cuarto) y fondo (último)
  const c0 = orden[0], cN = orden[orden.length - 1];
  const centroDe = (c: [number, number, number, number]): [number, number] => [Math.floor((c[0] + c[2] / 2) * 5), Math.floor((c[1] + c[3] / 2) * 5)];
  const p0 = centroDe(c0), pN = centroDe(cN);
  for (const p of [p0, pN]) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = p[0] + dx, Y = p[1] + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H) k.reserva[Y * z.W + X] = 1; }
  // el ruedo del jefe: 10 anillos libres alrededor de donde sale (un 21 x 21), reservados antes de decorar. Lo que adorna su
  // sala (los estorbos de su arena, las rarezas, el tesoro) va por fuera. Antes Aun-Saar peleaba con despeje 1 y once jefes con 0
  const ruedo = def.jefe && !viejo && (!t.islas || islaJefe) ? 10 : 0;
  if (ruedo) for (let dy = -ruedo; dy <= ruedo; dy++) for (let dx = -ruedo; dx <= ruedo; dx++) { const X = pN[0] + dx, Y = pN[1] + 2 + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H) k.reserva[Y * z.W + X] = 1; }
  // decoración
  const area = orden.reduce((s, c) => s + c[2] * c[3], 0) * 25;
  for (const c of orden) if (def.casa ? c !== orden[0] && c !== orden[orden.length - 1] : c[2] >= 3 && c[3] >= 3 && (r() < 0.6 || (obra && c === mayor && !def.jefe) || !!vz?.hileras)) {
    const gs = k.sel(t.grande); if (!gs.length) continue;
    const g = gs[Math.floor(r() * gs.length)];
    // (antes cuatro piezas en los cuartos de la sala, justo donde se pelea. Ahora en la sala mayor dos filas de columnas que dejan
    //  la nave del medio libre, y en las demás las cuatro esquinas)
    const pts = !obra ? [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]] : c === mayor ? (c[2] >= c[3] ? [[0.2, 0.17], [0.5, 0.17], [0.8, 0.17], [0.2, 0.83], [0.5, 0.83], [0.8, 0.83]] : [[0.17, 0.2], [0.17, 0.5], [0.17, 0.8], [0.83, 0.2], [0.83, 0.5], [0.83, 0.8]]) : [[0.14, 0.14], [0.86, 0.14], [0.14, 0.86], [0.86, 0.86]];
    // (acto 2: en la galería de los dormidos los lechos van en hileras a los dos lados del paso, a lo largo de la galería; y con
    //  variante propia la pieza toma solo las variantes de su fila, de lado según la galería)
    const largoX = c[2] >= c[3];
    let pts2 = pts;
    if (vz?.hileras && obra) { const L = largoX ? c[2] : c[3], n = Math.max(2, Math.floor((L * 5) / 7)); pts2 = []; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; pts2.push(largoX ? [f, 0.17] : [0.17, f], largoX ? [f, 0.83] : [0.83, f]); } }
    const vsG = vz ? g.d.variantes.filter(g.v).filter((q) => !vz.hileras || !g.d.variantes.some((w) => w.endsWith('_y')) || q.endsWith('_y') === !largoX) : null;
    for (const [fx, fy] of pts2) k.poner(g.d, Math.floor((c[0] + c[2] * fx) * 5), Math.floor((c[1] + c[3] * fy) * 5), vsG?.length ? vsG[Math.floor(r() * vsG.length)] : undefined);
  }
  // el medio de cada sala y de cada cámara queda libre: lo que adorna va en una franja de 3 celdas contra el muro o la roca
  // (las columnas de arriba ya están puestas; lo del jefe, las piezas de horror y las matanzas sí entran)
  if ((obra || cueva) && !t.islas) {
    const dentro = (x: number, y: number) => x >= 0 && y >= 0 && x < z.W && y < z.H && (abierto ? !!abierto[y * z.W + x] : !!suelo[Math.floor(y / 5) * tw + Math.floor(x / 5)]);
    z.claros = new Uint8Array(z.W * z.H);
    const F = 3;
    for (let y = 0; y < z.H; y++) for (let x = 0; x < z.W; x++) {
      if (!dentro(x, y) || (!abierto && !sala[Math.floor(y / 5) * tw + Math.floor(x / 5)])) continue;
      let ok = true; for (const [dx, dy] of [[F, 0], [-F, 0], [0, F], [0, -F], [F, F], [-F, F], [F, -F], [-F, -F], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (!dentro(x + dx, y + dy)) { ok = false; break; }
      if (ok) z.claros[y * z.W + x] = 1;
    }
  }
  // con islas o vías, los pasillos (puentes y rieles) quedan libres de adornos
  const enSuelo = abierto ? (x: number, y: number) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!abierto[(Math.floor(y) + dy) * z.W + Math.floor(x) + dx]) return false; return true; }
    : (x: number, y: number) => !!(t.islas || t.rieles ? sala : suelo)[Math.floor(y / 5) * tw + Math.floor(x / 5)];
  const lleno = def.casa ? 3.5 : 1; // (una casa está amoblada: mucho más por metro que una mazmorra)
  // lo disperso de una sala de obra va contra los muros y en los rincones (a 2 celdas del filo de la sala), no por el medio
  const alFilo = (x: number, y: number) => { const bx = Math.floor(x / 5), by = Math.floor(y / 5), lx = Math.floor(x) - bx * 5, ly = Math.floor(y) - by * 5, s0 = (X: number, Y: number) => X >= 0 && Y >= 0 && X < tw && Y < th && !!suelo[Y * tw + X];
    return (lx <= 1 && !s0(bx - 1, by)) || (lx >= 3 && !s0(bx + 1, by)) || (ly <= 1 && !s0(bx, by - 1)) || (ly >= 3 && !s0(bx, by + 1)); };
  if (obra) k.regar(t.disperso, Math.floor(area / 300), 1, 1, z.W - 1, z.H - 1, (x, y) => enSuelo(x, y) && alFilo(x, y));
  else k.regar(t.disperso, Math.floor((area / (cueva ? 230 : 160)) * lleno), 1, 1, z.W - 1, z.H - 1, enSuelo);
  k.regar(t.luces, Math.floor((area / 500) * lleno), 1, 1, z.W - 1, z.H - 1, enSuelo);
  k.regar(t.deco, Math.floor((area / 2500) * lleno * 2), 1, 1, z.W - 1, z.H - 1, enSuelo);
  // estatuas rotas y piedras con runa del tema, solo dentro de las salas (en un pasillo estorbarían)
  if (!t.islas && !vz?.limpio) decorarMundo(k, abierto ? (typeof t.organica === 'string' ? t.organica : 'paramo') : estiloEscombro(def), 0, 0, Math.floor(area / 1700), (x, y) => !!sala[Math.floor(y / 5) * tw + Math.floor(x / 5)] && enSuelo(x, y), def.tema === 'mina' && !(globalThis as any).__minaObra);
  // salidas: la primera en la entrada, las demás al fondo
  def.salidas.forEach((s, i) => {
    const p = i === 0 ? p0 : i === 1 ? pN : centroDe(orden[Math.max(1, Math.floor((orden.length * i) / (def.salidas.length + 1)))]);
    const arriba = s.lado === 'arriba';
    const id = arriba && def.casa ? 'cat2_puerta_madera' : arriba ? (def.tema === 'tumba' ? 'tum_escalera' : 'com_escalera_subida') : def.tema === 'tumba' ? 'tum_escalera' : 'com_escalera';
    const v = arriba && def.casa ? undefined : arriba ? (def.tema === 'tumba' ? 'subida' : 'piedra') : def.tema === 'tumba' ? 'bajada' : 'bajada';
    const o = k.poner(id, p[0], p[1] - 2, v, true);
    z.salidas.push({ cx: p[0], cy: p[1] - 1, destino: s.destino, entrada: s.entrada, nombre: s.nombre, obj: o ?? undefined });
    z.entradas[s.lado] = [p[0], p[1] + 2];
    z.entradas['salida_' + s.destino] = [p[0], p[1] + 2];
  });
  if (!z.entradas.arriba) z.entradas.arriba = [p0[0], p0[1] + 2];
  if (def.piedraViaje) { const o = ponerPiedra(k, p0[0], p0[1]); if (o) z.marcas.push({ tipo: 'viaje', cx: o.cx, cy: o.cy }); }
  // (las salas ahora son más grandes, pero el presupuesto de cofres y de monstruos es el de antes: sale del tamaño de la zona
  //  como si las salas midieran lo de antes, 6,8 celdas de sala por baldosa del mapa)
  const areaP = obra || cueva ? def.tam[0] * def.tam[1] * 6.8 : area;
  colocarInteractivos(k, 2 + Math.floor(areaP / 3500), 1 + Math.floor(areaP / 7000), def.tema, vz?.santuarios);
  // ni la entrada ni la sala del jefe llevan grupos sembrados: la escolta del jefe llega por oleadas
  const enSalaJefe = (x: number, y: number) => !!def.jefe && !abierto && x >= cN[0] * 5 - 2 && y >= cN[1] * 5 - 2 && x < (cN[0] + cN[2]) * 5 + 2 && y < (cN[1] + cN[3]) * 5 + 2;
  acampar(k, Math.floor(areaP / 260), def.jefe ? [p0, [pN[0], pN[1] + 2]] : [p0], [...orden].filter((c) => c !== c0 && !(def.jefe && c === cN) && c[2] >= 4 && c[3] >= 4).sort((a, b) => b[2] * b[3] - a[2] * a[3] || a[0] - b[0] || a[1] - b[1]).map((c) => centroDe(c)), def.jefe ? (x, y) => enSalaJefe(x, y) || (!!abierto && Math.hypot(x - pN[0], y - pN[1] - 2) < 22) : undefined);
  const regAntes = def.jefe ? regionesLibres(z) : 0, objAntes = z.objetos.length;
  k.capa = 'jefe';
  if (def.jefe) {
    z.spawns.push({ cx: pN[0], cy: pN[1] + 2, tipo: 'jefe', fuerza: 1 });
    // la sala del jefe: cosas que no deberían existir
    const mis = ['mis_trono_huesos', 'mis_manos', 'mis_ojos_oscuridad', 'mis_carne_viva', 'mis_estatua_doliente', 'mis_pozo_almas', 'mis_reliquia', 'mis_libro_maldito', 'mis_espejo'];
    // los jefes enormes necesitan la sala despejada: el anillo y el tesoro se abren
    const g = ruedo ? (def.jefe === 'aun_saar' || def.jefe === 'senor_demonio' ? 1.25 : def.jefe === 'campana_ahoga' ? 1.1 : 1) : def.jefe === 'aun_saar' || def.jefe === 'senor_demonio' ? 1.7 : def.jefe === 'campana_ahoga' ? 1.3 : 1;
    // (con el ruedo reservado todo lo de la sala va por fuera de 10 celdas: los radios de antes, 6 a 10, quedaban adentro)
    const RA = ruedo ? (abierto ? [11.5, 11] : [13, 12.5]) : abierto ? [6, 5.5] : [9.5, 8.5];
    const fuera = (dx: number, dy: number): [number, number] => { const m = Math.max(Math.abs(dx), Math.abs(dy)), f = ruedo && m < ruedo + 2.5 ? (ruedo + 2.5) / Math.max(0.01, m) : 1; return [dx * f, dy * f]; };
    const rarezas = () => { for (let i = 0, nm = ar ? 3 : 9, a0 = r() * 6; i < nm; i++) { const a = (i / nm) * Math.PI * 2 + (ar ? a0 : r()); const [qx, qy] = fuera(Math.cos(a) * ((ruedo ? RA[0] + 1.5 : abierto ? 6.5 : ar ? 10.5 : 8.5) + r() * 2) * g, Math.sin(a) * ((ruedo ? RA[1] + 1.5 : abierto ? 6 : ar ? 9.5 : 8) + r() * 2) * g); k.poner(mis[Math.floor(ar ? r() * mis.length : i) % mis.length], pN[0] + qx, pN[1] + 2 + qy); } };
    if (!ar) rarezas();
    // la arena: el centro queda despejado (radio de 7 celdas) y cuatro piedras con runa encendida marcan el ruedo y lo
    // alumbran; son además los únicos estorbos, justo donde sirven para cortar una embestida
    if (ar) {
      // primero se despeja el ruedo: el decorado suelto de la mazmorra no tapa la figura de la arena
      const qx = (abierto ? RA[0] : Math.min(RA[0] * g, cN[2] * 2.5 - 4.5)) + 1.5, qy = (abierto ? RA[1] : Math.min(RA[1] * g, cN[3] * 2.5 - 4.5)) + 1.5;
      for (let i = z.objetos.length - 1; i >= 0; i--) {
        const o = z.objetos[i]; if (o.tag || /muro|pared|muralla|almena|penasco|risco|nichos|reja|puerta|escalera|portal|piedra_viaje|borde|puente|riel|via|isla|mis_|cofre/.test(o.id)) continue;
        if (((o.cx - pN[0]) / qx) ** 2 + ((o.cy - pN[1] - 2) / qy) ** 2 > 1) continue;
        z.objetos.splice(i, 1); if (!o.bloquea) continue;
        const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
        for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && z.bloq[y * z.W + x] === 1 && !(z.hueco && z.hueco[y * z.W + x])) z.bloq[y * z.W + x] = 0;
      }
      // la arena propia del jefe: sus estorbos en su figura; si ninguno alumbra, cada tercero es una piedra con runa encendida
      const estA = abierto ? (typeof t.organica === 'string' ? t.organica : 'paramo') : estiloEscombro(def);
      const rx = abierto ? RA[0] : Math.min(RA[0] * g, cN[2] * 2.5 - 4.5), ry = abierto ? RA[1] : Math.min(RA[1] * g, cN[3] * 2.5 - 4.5);
      const piezas = ar.piezas.filter((id) => REGISTRO.some((d) => d.id === id)), conLuz = /brasero|fuego|pira|velas|luz|estrella/.test(piezas.join());
      puntosArena(ar, rx, ry, r).map(([dx, dy]) => fuera(dx, dy)).forEach(([dx, dy], i) => {
        if (!piezas.length || (!conLuz && i % 3 === 2)) k.poner('dec_hito', pN[0] + dx, pN[1] + 2 + dy, `${estA}_runa`);
        else { const o = k.poner(piezas[i % piezas.length], pN[0] + dx, pN[1] + 2 + dy); if (o && o.v === 'verde') o.v = 'rojo'; } // (27 dic 2026: nada verde en el anillo del jefe de la Brasa. Se cambia después de puesta: el azar gasta lo mismo y no se mueve nada)
      });
    } else { const estA = abierto ? (typeof t.organica === 'string' ? t.organica : 'paramo') : estiloEscombro(def);
      for (const [dx, dy] of ruedo ? [[-11.5, -11], [11.5, -11], [-11.5, 11.5], [11.5, 11.5]] : abierto ? [[-5, -4], [5, -4], [-5, 5], [5, 5]] : [[-7, -5], [7, -5], [-7, 6], [7, 6]]) k.poner('dec_hito', pN[0] + dx * g, pN[1] + 2 + dy * g, `${estA}_runa`); }
    if (ar) rarezas();
    // la sala de Ozmaren: el piso se raja y deja ver la lava
    if (def.jefe === 'senor_demonio') {
      const bx = Math.floor(pN[0] / 5), by = Math.floor((pN[1] + 2) / 5);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = bx + dx, Y = by + dy; if (dx * dx + dy * dy > 5 || X < 0 || Y < 0 || X >= z.tw || Y >= z.th || !z.pisos[Y * z.tw + X]) continue; z.pisos[Y * z.tw + X] = { id: 'lava_grietas', v: Math.floor(r() * 3) }; }
      for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = 2 + r() * 10; z.marcas.push({ tipo: 'lava', cx: Math.round(pN[0] + Math.cos(a) * d), cy: Math.round(pN[1] + 2 + Math.sin(a) * d) }); }
    }
    // y el tesoro que guardaba
    const tesoro: [string, string][] = [['tesoro_pila', 'grande'], ['tesoro_pila', 'chica'], ['saco_monedas', 'derramado'], ['caliz', 'volcado'], ['corona_suelo', 'con_calavera'], ['jarron_oro', 'de_pie'], ['oro_monton', 'mediano'], ['saco_monedas', 'cerrado']];
    tesoro.forEach(([id, v], i) => { const a = (i / tesoro.length) * Math.PI * 2 + 0.3, [qx, qy] = fuera(Math.cos(a) * (ruedo ? RA[0] + 0.8 : abierto ? 8 : 10.5) * g, Math.sin(a) * (ruedo ? RA[1] + 0.8 : abierto ? 7 : 9) * g); k.poner(id, pN[0] + qx, pN[1] + 2 + qy, v); });
    // las mazmorras laterales guardan un cofre de tesoro junto a su mini jefe
    if (def.lateral) { const c = k.poner(def.tema === 'tumba' || def.tema === 'templo' ? 'cofre_sarcofago_tesoro' : 'cofre_noble', pN[0] + (ruedo ? 11 : 4), pN[1] + (ruedo ? 13 : 5), 'cerrado', true, 'cofre'); if (c) z.marcas.push({ tipo: 'cofre', cx: c.cx, cy: c.cy }); }
  }
  if (def.casa) {
    // (el cofre sale siempre: si el centro del cuarto ya está ocupado por otra cosa, va al lado)
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, 1], [2, -1], [-2, -1], [0, 2], [3, 0], [-3, 0]]) {
      const x = pN[0] + dx, y = pN[1] + dy; if ((dx || dy) && z.bloq[y * z.W + x]) continue;
      const c = k.poner('cofre_noble', x, y, 'cerrado', true, 'cofre'); if (c) { c.dato = { casa: true }; z.marcas.push({ tipo: 'cofre', cx: c.cx, cy: c.cy }); break; }
    }
    z.spawns.push({ cx: pN[0] + 2, cy: pN[1] + 3, tipo: r() < 0.5 ? 'unico' : 'campeon', fuerza: 1 });
    for (const [dx, dy, id] of [[-3, 0, 'mue_velas'], [3, 0, 'mue_velas'], [0, -3, 'mue_alfombra']] as [number, number, string][]) k.poner(id, pN[0] + dx, pN[1] + dy);
    // y lo que dejó escrito el que vivía aquí: una página de la historia del acto (se lee como los libros malditos)
    for (const [dx, dy] of [[-2, 3], [2, -2], [-3, -2], [3, 3]]) { const x = pN[0] + dx, y = pN[1] + dy; if (!z.bloq[y * z.W + x] && k.poner('mis_libro_maldito', x, y, undefined, true)) break; }
  }
  k.capa = undefined;
  // red de seguridad: si algo de lo que adorna la sala del jefe tapó un paso (el mapa quedó en más pedazos), se quita
  // de atrás hacia adelante hasta que vuelva a estar entero
  if (def.jefe && regionesLibres(z) > regAntes) for (let i = z.objetos.length - 1; i >= objAntes && regionesLibres(z) > regAntes; i--) {
    const o = z.objetos[i]; if (o.tag || !o.bloquea) continue;
    z.objetos.splice(i, 1);
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && z.bloq[y * z.W + x] === 1 && !(z.hueco && z.hueco[y * z.W + x])) z.bloq[y * z.W + x] = 0;
  }
  // en las mazmorras a veces asoman ojos en la oscuridad
  k.regar([{ t: ['misterio' as Tema], p: ['ojos', 'manos', 'espejo', 'libro', 'arbol_rostros'] }], 2 + Math.floor(area / 3000), 1, 1, z.W - 1, z.H - 1, enSuelo);
  // (el cofre del nicho va al final: así no mueve el azar de lo que se pone antes)
  // (Rick, 21 nov 2026: el cofre del medio del nicho quedaba detrás del muro de la sala de al lado y se leía como un cofre
  // atravesado por la pared. Ahora va contra la boca, del lado que se ve desde la sala (la cámara mira hacia -x -y: lo que
  // queda en la línea de la boca se ve entero), con los huesos al fondo, dos velas a los lados de la boca que la marcan
  // con luz tenue y el rastro de sangre que le pone `curarAdornos`. `__nichoViejo` vuelve al cofre del medio)
  const nichoViejo = !!(globalThis as any).__nichoViejo;
  for (const [bx, by] of nichos) {
    const sur = !!sala[(by + 1) * tw + bx], cap0: string | undefined = k.capa; k.capa = 'escondido';
    // (entrega 8: en la mina, ver abajo)
    const g = 0;
    const [cx, cy] = nichoViejo ? [bx * 5 + 2, by * 5 + 2] : sur ? [bx * 5 + 1 + g, by * 5 + 4] : [bx * 5 + 4, by * 5 + 1 + g];
    // (y en la mina el nicho es un tramo sin salida: `rieles` le tiende el fin de vía y `orillaTunel` le echa piedras, y con la roca
    //  de dos celdas no quedaba dónde poner el cofre. Lo de la vía y las piedras sueltas del nicho salen)
    if (minaRoca) {
      const nx0 = bx * 5 + g, ny0 = by * 5 + g, dentro = (o: ObjZ) => { const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); return a < bx * 5 + 5 && a + o.hw > nx0 && b < by * 5 + 5 && b + o.hh > ny0; };
      z.objetos = z.objetos.filter((o) => { if (o.tag || !/^(min_riel|min_riel_fin|min_puntal|min_vagoneta|bor_risco)$/.test(o.id) || !dentro(o)) return true;
        const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); if (o.bloquea) for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= nx0 && y >= ny0 && x < bx * 5 + 5 && y < by * 5 + 5 && !(z.hueco && z.hueco[y * z.W + x])) z.bloq[y * z.W + x] = 0;
        return false; });
    }
    const o = k.poner('cofre_noble', cx, cy, 'cerrado', false, 'cofre');
    if (o && nichoViejo) { o.dato = { escondido: true }; z.marcas.push({ tipo: 'cofre', cx, cy }); k.poner('cat_monton_huesos', cx - 2, cy + 1, 'de_calaveras'); k.poner('cem2_velas_tumba', cx + 1, cy - 2, 'derretidas'); }
    else if (o) {
      o.dato = { escondido: true }; z.marcas.push({ tipo: 'cofre', cx, cy });
      // los huesos y una vela al fondo, las velas de la boca afuera, a los dos lados del hueco
      if (sur) { k.poner('cat_monton_huesos', bx * 5 + 3, by * 5 + 1 + g, 'de_calaveras'); k.poner('cem2_velas_tumba', bx * 5 + 1 + g, by * 5 + 1 + g, 'derretidas'); k.poner('cem2_velas_tumba', bx * 5, by * 5 + 5, 'derretidas'); k.poner('cem2_velas_tumba', bx * 5 + 4, by * 5 + 5, 'derretidas'); }
      else { k.poner('cat_monton_huesos', bx * 5 + 1 + g, by * 5 + 3, 'de_calaveras'); k.poner('cem2_velas_tumba', bx * 5 + 1 + g, by * 5 + 1 + g, 'derretidas'); k.poner('cem2_velas_tumba', bx * 5 + 5, by * 5, 'derretidas'); k.poner('cem2_velas_tumba', bx * 5 + 5, by * 5 + 4, 'derretidas'); }
    }
    k.capa = cap0;
  }
  return z;
}

// ------------------------------------------------------------------ pueblo
const PUEBLOS: Record<string, { paisaje: string; piso: string; extra: Sel[] }> = {
  paramo: { paisaje: 'campamento', piso: 'pasto_seco', extra: [{ t: ['arboles'], p: ['muert', 'roble', 'torc'] }, { t: ['campo'], p: ['roca'] }, { t: ['paramo' as Tema], p: ['par_brezo', 'par_menhir', 'par_tienda', 'par_pozo', 'par_tronco'] }] },
  desierto: { paisaje: 'desierto', piso: 'arena', extra: [{ t: ['desierto'], p: ['palm', 'cactus', 'roca'], s: ['des2_'] }, { t: ['desierto'], p: ['des2_palmera', 'des2_tienda', 'des2_caravana', 'des2_duna'] }] },
  selva: { paisaje: 'campamento', piso: 'selva', extra: [{ t: ['selva', 'arboles'], p: ['arbol', 'palma', 'ceiba', 'helecho'], s: ['sel2_'] }, { t: ['selva'], p: ['sel2_choza', 'sel2_barca', 'sel2_bambu', 'sel2_arbol_gigante'] }] },
  ahogada: { paisaje: 'campamento', piso: 'lajas_musgo', extra: [{ t: ['ahogada' as Tema], p: ['ahg_barril_marino', 'ahg_nasa', 'ahg_red_huesos', 'ahg_bote_roto', 'ahg_ancla', 'ahg_farol_pescador', 'ahg_cruz_marinos'] }] },
  celestial: { paisaje: 'fortaleza', piso: 'arenisca', extra: [{ t: ['celestial' as Tema], p: ['cel_estatua_suplica', 'cel_columna_rota', 'cel_brasero_blanco', 'cel_escombros_marmol', 'cel_estandarte', 'cel_anfora_oro'] }] },
  nieve: { paisaje: 'campamento', piso: 'nieve', extra: [{ t: ['nieve'], p: ['pino', 'roca'] }, { t: ['nieve'], p: ['nie2_pino', 'nie2_cabana', 'nie2_lena', 'nie2_trineo', 'nie2_secadero', 'nie2_estandarte'] }, { t: ['fortaleza'], p: ['for2_pertrechos', 'for2_barricada', 'for2_catapulta'] }] },
  infierno: { paisaje: 'fortaleza', piso: 'fortaleza', extra: [{ t: ['fortaleza'], p: ['cristal', 'pilar', 'estatua'], s: ['for2_'] }, { t: ['fortaleza'], p: ['for2_armeria', 'for2_ballesta', 'for2_pertrechos', 'for2_estatua_rey', 'for2_campana', 'for2_brasero', 'for2_antorchero', 'for2_estandarte'] }] },
};
/**
 * Lo que vive en el anillo del pueblo grande (7 dic 2026): con el campamento 1,7 veces más ancho, entre la plaza y el borde
 * quedaba tierra pelada (el riego de alrededor solo entra pasadas 34 celdas). Aquí van grupos de cosas del tema, con su propio
 * azar, SOLO en el anillo habitado (16 a 34 celdas del fuego), nunca en la plaza, ni a menos de 5 celdas de la gente, el baúl,
 * la piedra o una entrada, ni en el corredor de 7 celdas hacia cada salida, ni cerrando un paso (la pieza que bloquea necesita
 * 6 de sus 8 vecinas libres). Dos o tres piezas por grupo, de la misma fila, 7 celdas entre grupos. `__puebloPelado` lo apaga.
 */
const VESTIR_PUEBLO: Record<string, Sel[]> = {
  paramo: [{ t: ['campamento'], p: ['camp_cajas', 'camp_sacos', 'camp_heno', 'camp_lena', 'camp_carro_mano'] }, { t: ['campamento'], p: ['camp_armero', 'camp_soporte_armadura', 'camp_muneco', 'camp_estandarte'] }, { t: ['paramo' as Tema], p: ['par_brezo', 'par_tronco', 'par_pozo'] }],
  selva: [{ t: ['campamento'], p: ['camp_cajas', 'camp_sacos', 'camp_heno', 'camp_carro_mano', 'camp_lena'] }, { t: ['campamento'], p: ['camp_armero', 'camp_soporte_armadura', 'camp_estandarte'] }, { t: ['selva'], p: ['sel2_bambu', 'sel2_planta', 'sel2_barca'] }],
  nieve: [{ t: ['campamento'], p: ['camp_cajas', 'camp_sacos', 'camp_lena', 'camp_carro_mano'] }, { t: ['campamento'], p: ['camp_armero', 'camp_soporte_armadura', 'camp_muneco', 'camp_estandarte'] }, { t: ['nieve'], p: ['nie2_lena', 'nie2_trineo', 'nie2_secadero', 'nie2_estandarte'] }],
  ahogada: [{ t: ['campamento'], p: ['camp_cajas', 'camp_sacos', 'camp_heno', 'camp_lena'] }, { t: ['ahogada' as Tema], p: ['ahg_barril_marino', 'ahg_nasa', 'ahg_red_huesos', 'ahg_farol_pescador'] }, { t: ['ahogada' as Tema], p: ['ahg_bote_roto', 'ahg_ancla', 'ahg_cruz_marinos'] }],
  desierto: [{ t: ['desierto'], p: ['des_jarras', 'des_cajas', 'des_alfombras'] }, { t: ['desierto'], p: ['des2_cactus', 'des2_arbusto', 'des2_fogata', 'des2_craneo_cuernos'] }, { t: ['desierto'], p: ['des_puesto', 'des_toldo'] }],
  infierno: [{ t: ['fortaleza'], p: ['for2_pertrechos', 'for2_barricada', 'for2_caldero_aceite'] }, { t: ['fortaleza'], p: ['for2_armeria', 'for2_estandarte', 'for2_antorchero'] }, { t: ['fortaleza'], p: ['for2_escombros', 'for2_ballesta', 'for2_aljibe'] }],
  celestial: [{ t: ['fortaleza'], p: ['for2_pertrechos', 'for2_barricada', 'for2_estandarte'] }, { t: ['celestial' as Tema], p: ['cel_brasero_blanco', 'cel_anfora_oro', 'cel_escombros_marmol'] }, { t: ['celestial' as Tema], p: ['cel_columna_rota', 'cel_estatua_suplica', 'cel_estandarte'] }],
};
function vestirPuebloGrande(k: Constructor, z: Zona, def: DefZona, cx0: number, cy0: number) {
  const ss = VESTIR_PUEBLO[def.tema]; if (!ss || (globalThis as any).__puebloPelado) return;
  const r = rng(z.semilla * 7717 + 991), c0 = k.capa; k.capa = 'pueblo';
  const evita: [number, number][] = [...z.marcas.map((q) => [q.cx, q.cy] as [number, number]), ...Object.values(z.entradas)];
  // el corredor del centro a cada salida queda libre (7 celdas de ancho)
  const corredor = (x: number, y: number) => z.salidas.some((s) => {
    const dx = s.cx - cx0, dy = s.cy - cy0, l = Math.hypot(dx, dy) || 1, t = ((x - cx0) * dx + (y - cy0) * dy) / (l * l);
    if (t < 0 || t > 1) return false;
    return Math.abs((x - cx0) * (dy / l) - (y - cy0) * (dx / l)) < 3.5;
  });
  const libreAlrededor = (x: number, y: number) => { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!(a === 0 && b === 0) && !z.bloq[(y + b) * z.W + x + a]) n++; return n >= 6; };
  const centros: [number, number][] = [];
  const n = Math.round((z.W * z.H) / 1500);
  for (let i = 0, t = 0; i < n && t < n * 16; t++) {
    const ang = r() * Math.PI * 2, d = 16 + r() * 18, x = Math.round(cx0 + Math.cos(ang) * d), y = Math.round(cy0 + Math.sin(ang) * d);
    if (x < 4 || y < 4 || x >= z.W - 4 || y >= z.H - 4) continue;
    if (centros.some(([a, b]) => Math.hypot(a - x, b - y) < 7)) continue;
    if (evita.some(([a, b]) => Math.hypot(a - x, b - y) < 5.5) || corredor(x, y)) continue;
    const fila = ss[Math.floor(r() * ss.length)], op = k.sel([fila]); if (!op.length) continue;
    const a = op[Math.floor(r() * op.length)], b = op[Math.floor(r() * op.length)];
    let puestos = 0;
    for (let q = 0, w = 0; q < 2 + Math.floor(r() * 2) && w < 12; w++) {
      const o = r() < 0.65 ? a : b, vs = o.d.variantes.filter(o.v); if (!vs.length) continue;
      const an = r() * Math.PI * 2, dd = 0.8 + r() * 2.6, X = Math.round(x + Math.cos(an) * dd), Y = Math.round(y + Math.sin(an) * dd);
      if (X < 3 || Y < 3 || X >= z.W - 3 || Y >= z.H - 3) continue;
      if (evita.some(([e, f]) => Math.hypot(e - X, f - Y) < 5) || corredor(X, Y) || !libreAlrededor(X, Y)) continue;
      const puesto = k.poner(o.d, X, Y, vs[Math.floor(r() * vs.length)]);
      if (puesto) { q++; puestos++; if (puesto.bloquea && !libreAlrededor(X, Y)) { /* la siguiente ya lo ve */ } }
    }
    if (puestos) { centros.push([x, y]); i++; }
  }
  k.capa = c0;
}
/** Pueblo grande: una pieza del paisaje que no cupo en su punto agrandado se prueba alrededor (hasta 8 celdas), lo más cerca. */
function ponerCerca(k: Constructor, id: string, cx: number, cy: number, v?: string) {
  for (let r = 1; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    if (k.poner(id, cx + dx, cy + dy, v)) return true;
  }
  return false;
}
/**
 * Pueblo grande: lo que el riego de alrededor puso de las piezas que crecen (la tienda de bandidos, la tienda beduina, la
 * caravana, cajas) pasa a su gemela grande en el mismo centro si cabe (piso, nada debajo, lejos de la gente, las salidas y la
 * piedra); si no cabe, sale (así no queda una chica al lado de las grandes).
 */
function agrandarSueltos(z: Zona) {
  const lejos = (x: number, y: number) => z.marcas.every((q) => Math.hypot(q.cx - x, q.cy - y) > 3) && z.salidas.every((q) => Math.hypot(q.cx - x, q.cy - y) > 6) && Object.values(z.entradas).every((e) => Math.hypot(e[0] - x, e[1] - y) > 3);
  for (let i = z.objetos.length - 1; i >= 0; i--) {
    const o = z.objetos[i]; if (o.tag || !tieneGrande(o.id)) continue;
    const g = defPorId(piezaGrande(o.id)); if (!g || g.id === o.id) continue;
    const [hw, hh] = huellaDe(g, o.v), x0 = Math.round(o.cx - (hw - 1) / 2), y0 = Math.round(o.cy - (hh - 1) / 2);
    const a0 = Math.round(o.cx - (o.hw - 1) / 2), b0 = Math.round(o.cy - (o.hh - 1) / 2), suyo = (x: number, y: number) => x >= a0 && y >= b0 && x < a0 + o.hw && y < b0 + o.hh;
    let cabe = true;
    for (let y = y0 - 1; y <= y0 + hh && cabe; y++) for (let x = x0 - 1; x <= x0 + hw; x++) {
      if (x < 0 || y < 0 || x >= z.W || y >= z.H) { cabe = false; break; }
      const borde = x < x0 || y < y0 || x >= x0 + hw || y >= y0 + hh;
      if (!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] || (z.bloq[y * z.W + x] && !suyo(x, y) && !(borde && z.bloq[y * z.W + x] === 3)) || !lejos(x, y)) { cabe = false; break; }
    }
    const libera = () => { for (let y = b0; y < b0 + o.hh; y++) for (let x = a0; x < a0 + o.hw; x++) if (z.bloq[y * z.W + x] === 1 || z.bloq[y * z.W + x] === 3) z.bloq[y * z.W + x] = 0; };
    libera();
    if (!cabe) { z.objetos.splice(i, 1); continue; }
    o.id = g.id; o.hw = hw; o.hh = hh;
    for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) z.bloq[y * z.W + x] = o.bloquea ? 1 : 3;
  }
}
function pueblo(def: DefZona, semilla: number): Zona {
  const z = nuevaZona(def, semilla), k = new Constructor(z), r = k.r;
  k.reserva = new Uint8Array(z.W * z.H);
  const pu = PUEBLOS[def.tema] ?? PUEBLOS.paramo;
  const { tw, th } = z;
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    const borde = Math.min(bx, by, tw - 1 - bx, th - 1 - by);
    if (borde === 0) k.vaciar(bx, by); else k.piso(pu.piso, bx, by);
  }
  // (el pueblo grande: el mismo paisaje agrandado FACTOR veces con las piezas a la altura de la gente; `__puebloViejo` el chico)
  const G = puebloGrande() ? FACTOR_PUEBLO : 1, m0 = generarPaisaje(pu.paisaje, semilla), m = G > 1 ? agrandarPaisaje(m0, G) : m0;
  const ox = Math.floor((tw - m.ancho) / 2), oy = Math.floor((th - m.alto) / 2);
  // el piso del paisaje (tierra pisada, losas) no entra como un cuadrado: una mancha de borde irregular alrededor del centro
  const nf = ruido2(r, m.ancho, m.alto, 2.2);
  for (let y = 0; y < m.alto; y++) for (let x = 0; x < m.ancho; x++) {
    const p = m.pisos[y * m.ancho + x]; if (!p) continue;
    const d = Math.hypot((x + 0.5 - m.ancho / 2) / (m.ancho / 2), (y + 0.5 - m.alto / 2) / (m.alto / 2));
    if (p.id !== 'agua' && d >= 0.72 + nf[y * m.ancho + x] * 0.42) continue;
    z.pisos[(oy + y) * tw + ox + x] = { ...p };
    // la poza del oasis no se pisa
    if (p.id === 'agua') for (let cy = (oy + y) * 5; cy < (oy + y) * 5 + 5; cy++) for (let cx = (ox + x) * 5; cx < (ox + x) * 5 + 5; cx++) z.bloq[cy * z.W + cx] = 1;
  }
  // lugares para NPC alrededor del centro (se reservan antes de poner objetos)
  const cx0 = (ox + m.ancho / 2) * 5, cy0 = (oy + m.alto / 2) * 5;
  const lugares: [number, number][] = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.4, rr = (m0.ancho >= 12 ? 12 : m0.ancho >= 9 ? 7.5 : 6) * (1 + (G - 1) * 0.15); lugares.push([Math.round(cx0 + Math.cos(a) * rr), Math.round(cy0 + Math.sin(a) * rr)]); }
  for (const [x, y] of lugares) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) k.reserva[(y + dy) * z.W + x + dx] = 1;
  for (const o of m.objetos) {
    const cx = o.cx + ox * 5, cy = o.cy + oy * 5;
    if (/portal_azul/.test(o.id)) continue;
    // (pueblo grande: la piedra y el baúl van junto al centro de llegada, ver más abajo; el espacio de más queda alrededor)
    if (G > 1 && /piedra_viaje|baul|alijo/.test(o.id)) continue;
    if (/piedra_viaje/.test(o.id)) { const q = k.poner(o.id, cx, cy, 'encendida', true); if (q) z.marcas.push({ tipo: 'viaje', cx, cy }); continue; }
    if (/baul|alijo/.test(o.id)) { const q = k.poner('cofre_gg', cx, cy, 'cerrado', true, 'baul'); if (q) z.marcas.push({ tipo: 'baul', cx, cy }); continue; }
    if (!k.poner(o.id, cx, cy, o.v) && G > 1 && /_g$/.test(o.id)) ponerCerca(k, o.id, cx, cy, o.v);
  }
  // la orilla de la poza: piedras del lugar a lo largo del borde del agua, para que no termine en una línea recta
  { const est = ESTILO_BORDE[def.tema], pen = defPorId('bor_risco');
    const agua = (bx: number, by: number) => bx >= 0 && by >= 0 && bx < tw && by < th && z.pisos[by * tw + bx]?.id === 'agua';
    if (est && pen) for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) if (agua(bx, by)) for (let c = 0; c < 5; c++) {
      const bajas = pen.variantes.filter((v) => v.startsWith(est + '_baja'));
      const pon = (x: number, y: number) => { if (r() < 0.55) k.poner(pen, x, y, bajas[Math.floor(r() * bajas.length)], true); };
      if (!agua(bx, by - 1)) pon(bx * 5 + c, by * 5); if (!agua(bx, by + 1)) pon(bx * 5 + c, by * 5 + 4);
      if (!agua(bx - 1, by)) pon(bx * 5, by * 5 + c); if (!agua(bx + 1, by)) pon(bx * 5 + 4, by * 5 + c);
    } }
  if (!z.marcas.some((q) => q.tipo === 'viaje')) { const q = k.poner('com_piedra_viaje', cx0 + (G > 1 ? 7 : 9), cy0 - 7, 'encendida', true); if (q) z.marcas.push({ tipo: 'viaje', cx: q.cx, cy: q.cy }); }
  if (!z.marcas.some((q) => q.tipo === 'baul')) { const q = k.poner('cofre_gg', cx0 - (G > 1 ? 8 : 9), cy0 + (G > 1 ? 2 : 8), 'cerrado', true, 'baul'); if (q) z.marcas.push({ tipo: 'baul', cx: q.cx, cy: q.cy }); }
  lugares.forEach(([x, y], i) => z.marcas.push({ tipo: 'npc', cx: x, cy: y, dato: i }));
  // el Refugio no es un lugar alegre: afuera de la plaza cuelgan los ahorcados, arden los muertos de la peste, hay
  // cabezas en picas mirando al camino y una hilera de tumbas frescas. Todo lejos del ruedo donde se habla y se compra.
  if (def.tema === 'paramo' && m0.ancho >= 12) {
    const T = (id: string, dx: number, dy: number, v?: string) => { dx *= G; dy *= G; for (let i = 0; i < 8; i++) { const o = k.poner(id, Math.round(cx0 + dx + (i ? (r() - 0.5) * 5 : 0)), Math.round(cy0 + dy + (i ? (r() - 0.5) * 5 : 0)), v); if (o) return o; } return null; };
    T('hor_pila_cadaveres', 22, 24); T('pue_fogata', 19, 26); T('hor_cuervos_cadaver', 25, 21); T('camp_carro_mano', 17, 23);
    for (const dx of [-9, -4, 4, 9]) T('hor_cabezas_picas', dx, 27 + Math.abs(dx) * 0.2);
    T('pue_horca', -24, 20); T('hor_colgados', -20, 24); T('par_horca', -27, 15); T('hor_cuervos_cadaver', -22, 27);
    T('pue_jaula', 26, 4); T('hor_jaula', 27, 9); T('pue_cepo', 23, 12);
    for (let i = 0; i < 6; i++) { T('cem_tumba_tierra', -26 + (i % 3) * 3, -2 + Math.floor(i / 3) * 4); } T('cem_velas', -24, 5); T('cem_flores_secas', -21, 1);
    T('hor_crucificado', 12, 27); T('hor_empalado', -14, 27); T('hor_escritura_sangre', 3, 22);
    for (const [dx, dy] of [[-17, -17], [20, -14], [-17, 14], [17, 16]]) T('pue_farol', dx, dy);
  }
  // alrededores
  k.regar(pu.extra, Math.floor((z.W * z.H) / 300), 3, 3, z.W - 3, z.H - 3, (x, y) => Math.hypot(x - cx0, y - cy0) > m0.ancho * 2.8 * G);
  // salida: hacia el lado de la primera salida
  def.salidas.forEach((s) => {
    // (pueblo grande: la salida queda al borde de lo habitado, a 32 celdas del centro, y no al filo del mapa: el espacio de
    //  más es campo alrededor, no camino que cruzar. `__puebloViejo` la deja al filo)
    const B = 8, LEJOS = 26;
    const px0 = G > 1 ? Math.round(Math.min(z.W - B, Math.max(B, cx0 + (s.lado === 'e' ? LEJOS : s.lado === 'o' ? -LEJOS : 0)))) : (s.lado === 'e' ? z.W - 8 : s.lado === 'o' ? 7 : Math.floor(z.W / 2));
    const py0 = G > 1 ? Math.round(Math.min(z.H - B, Math.max(B, cy0 + (s.lado === 's' ? LEJOS : s.lado === 'n' ? -LEJOS : 0)))) : (s.lado === 's' ? z.H - 8 : s.lado === 'n' ? 7 : Math.floor(z.H / 2));
    const p: [number, number] = [G > 1 && (s.lado === 'n' || s.lado === 's') ? Math.round(cx0) : px0, G > 1 && (s.lado === 'e' || s.lado === 'o') ? Math.round(cy0) : py0];
    z.salidas.push({ cx: p[0], cy: p[1], destino: s.destino, entrada: s.entrada, nombre: s.nombre });
    z.entradas[s.lado] = [p[0] + (s.lado === 'e' ? -3 : s.lado === 'o' ? 3 : 0), p[1] + (s.lado === 's' ? -3 : s.lado === 'n' ? 3 : 0)];
    z.entradas['salida_' + s.destino] = z.entradas[s.lado];
  });
  // el Barco Varado: el casco grande hace de pueblo, encallado detrás del campamento
  // (23 dic 2026: y donde ninguna carpa le quede delante: un pabellón le tapaba tres cuartos del casco)
  if (def.tema === 'ahogada') for (let i = 0; i < 40; i++) { const cv = ['chozas', 'faroles', 'mercado'][i % 3], cxC = Math.round(cx0 + (r() - 0.5) * (8 + i) * G), cyC = Math.round(cy0 - (16 + r() * 6) * G), dC = defPorId('ahg_casco_pueblo'), [hwC, hhC] = dC ? huellaDe(dC, cv) : [1, 1], rgC = regionPieza('ahg_casco_pueblo', cv, cxC, cyC); if (rgC && i < 36 && !(globalThis as any).__edificiosSucios && cubierta(rgC, cxC + cyC + (hwC + hhC) / 2 - 1, z.objetos, (q) => q.hw * q.hh < 6) > 0.14) continue; if (k.poner('ahg_casco_pueblo', cxC, cyC, cv)) break; }
  if (def.amurallado) amurallar(k, z.salidas.filter((s) => s.cx < 12 || s.cy < 12).map((s) => [s.cx, s.cy] as [number, number]));
  z.entradas.centro = [Math.round(cx0 + 2 * G), Math.round(cy0 + 3 * G)];
  z.entradas.portal = [Math.round(cx0 - 3 * G), Math.round(cy0 + 5 * G)];
  if (def.tema === 'paramo') sueloParamo(k, [[cx0 / 5, cy0 / 5]]);
  void r;
  if (G > 1) vestirPuebloGrande(k, z, def, cx0, cy0); // (el pueblo grande se vive: grupos de cosas del tema en el anillo habitado)
  z.explorado.fill(1); // el campamento se conoce entero desde que llegas
  // el campamento grande queda entero: ni la costa lo muerde ni le caen escalones o matas en la plaza
  if (m0.ancho >= 12) for (let y = 0; y < z.H; y++) for (let x = 0; x < z.W; x++) if (Math.hypot(x - cx0, y - cy0) < 34 * G) k.reserva[y * z.W + x] = 1;
  relieveMundo(k, def.tema, 0.12);
  decorarMundo(k, ESTILO_BORDE[def.tema], Math.floor((z.W * z.H) / 220), 0, 0, m0.ancho >= 12 ? (x, y) => Math.hypot(x - cx0, y - cy0) > 19 * G : undefined);
  if (G > 1) agrandarSueltos(z);
  costa(k, def.tema);
  return z;
}

/**
 * Red de seguridad final: si un adorno suelto (estatua, ruina, columna, lo que sea que no es muro ni roca de borde) quedó
 * tapando un paso y dejó piso libre sin alcanzar desde la entrada, se quita ese adorno. Repite hasta que no quede ninguno.
 */
function destapar(z: Zona) {
  const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0]; if (!e0) return;
  const W = z.W, H = z.H, propias = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) propias.add(s.obj); for (const q of s.piezas ?? []) propias.add(q); } // (23 dic 2026: la casa, la cripta o la boca de una salida no se quita: en 1 de cada 40 quedaba el letrero "Entrar a Casa" en medio de la nada)
  for (let vuelta = 0; vuelta < 24; vuelta++) {
    const vis = new Uint8Array(W * H), i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]); if (z.bloq[i0]) return;
    const pila = [i0]; vis[i0] = 1;
    while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!vis[j] && !z.bloq[j]) { vis[j] = 1; pila.push(j); } } }
    let quito = false;
    // (entrega 6) el hito del acto sale solo si no hay otra cosa que abra el paso (antes se iba en 1 de cada 10 zonas)
    for (let pasada = 0; pasada < 2 && !quito; pasada++) for (let k = z.objetos.length - 1; k >= 0 && !quito; k--) {
      const o = z.objetos[k]; if (!o.bloquea || o.tag || propias.has(o) || /muro|pared|muralla|almena|penasco|risco|nichos|reja|puerta|escalera|portal|piedra_viaje|borde|puente/.test(o.id)) continue;
      if (o.id === 'acto_hito' && pasada === 0 && !(globalThis as any).__hitoViejo) continue;
      const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
      // ¿toca piso alcanzado por un lado y piso libre sin alcanzar por otro?
      let dentro = false, fuera = false;
      for (let y = y0 - 1; y <= y0 + o.hh; y++) for (let x = x0 - 1; x <= x0 + o.hw; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (z.bloq[i]) continue; if (vis[i]) dentro = true; else fuera = true; }
      if (!dentro || !fuera) continue;
      z.objetos.splice(k, 1); quito = true;
      for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && z.bloq[y * W + x] === 1 && !(z.hueco && z.hueco[y * W + x])) z.bloq[y * W + x] = 0;
    }
    if (!quito) return;
  }
}
/**
 * Lo negro que queda entre lo que se juega. Antes solo en las cavernas, ahora en todo el mundo:
 *  - Cavernas: la roca encerrada entre salas (una isla en medio, una lengua entre dos cámaras, la franja entre dos cuartos
 *    pegados) se pintaba como un hoyo negro con peñascos solo en el contorno. Rick la vio como "espacios en negro" en las
 *    guaridas de los jefes.
 *  - A cielo abierto (y en los pueblos): los macizos de adentro y las ensenadas angostas de la silueta eran baldosas sin
 *    piso, negras, en medio del desierto o del jardín. Y cuando la costa no se podía poner (en una de cada cuatro zonas
 *    cortaba un paso y se deshacía entera) el filo quedaba en escalones de baldosa contra el negro.
 *  - Mazmorras de obra: el hueco entre dos salas, cerrado por los muros de una y el escombro de la otra, era un pozo negro.
 * Ahí va roca maciza del tema: peñascos que lo llenan entero, altos donde nada queda detrás y bajos pegados al piso de
 * atrás (para no tapar al que camina por ahí). A cielo abierto, además, una orilla de roca de tres celdas por todo el filo.
 * Nada de esto bloquea ni toca lo caminable (va sobre celdas que ya no se pisan). Con su propio azar y al final de todo: no
 * mueve nada de una partida guardada. `z.roca` marca las baldosas sin piso rellenas, para que la niebla no las tape.
 * (Las islas del abismo y del cielo no: ahí el vacío es el abismo, con lo que flota en él.)
 */
const EXTRA_FUERA: Record<string, Partial<Record<'alta' | 'media' | 'baja', [string, string, number][]>>> = {
  celestial: { media: [['cel_columna_rota', 'partida', 0.6], ['cel_columna_rota', 'corta', 0.6], ['cel_ala_piedra', 'clavada', 0.5], ['cel_mano_estatua', 'con_halo', 0.25], ['cel_escombros_marmol', 'monton', 0.5]],
    baja: [['cel_columna_rota', 'caida', 0.5], ['cel_ala_piedra', 'rota', 0.4], ['cel_ala_piedra', 'par', 0.3], ['cel_halo_roto', 'monton', 0.3], ['cel_halo_roto', 'partido', 0.3], ['cel_escombros_marmol', 'pocos', 0.5], ['cel_escombros_marmol', 'con_capitel', 0.4]] },
  nieve: { alta: [['nie2_roca', 'aguja', 0.4]], media: [['nie2_roca', 'pila', 0.6], ['nie2_roca', 'grieta', 0.5]], baja: [['nie2_roca', 'chica', 0.5], ['nie2_roca', 'losa', 0.5], ['nie2_roca', 'penasco', 0.6]] },
  paramo: { alta: [['par_menhir', 'inclinado', 0.2], ['par_menhir', 'alto', 0.15]], media: [['par_menhir', 'caido', 0.4]] },
  cementerio: { alta: [['par_menhir', 'inclinado', 0.15]], media: [['par_menhir', 'caido', 0.3]] },
  desierto: { baja: [['des_esqueleto', 'enterrado', 0.2], ['des_esqueleto', 'craneo', 0.15]] },
};
function rellenarBolsas(z: Zona, def: DefZona) {
  const t = tematicaDe(def); if (!t || (globalThis as any).__sinRelleno) return;
  const cueva = !!(z.hueco && t.organica && def.tipo === 'mazmorra');
  if (def.tipo === 'mazmorra' && !cueva && t.islas) return;
  const { W, H, tw, th } = z;
  const pre = cueva ? (typeof t.organica === 'string' ? t.organica + '_' : '') : def.tipo === 'mazmorra' ? (estiloEscombro(def)) + '_' : (ESTILO_BORDE[def.tema] ?? 'paramo') + '_';
  const pen = defPorId((pre ? 'bor_risco' : 'cue_penasco')); if (!pen) return;
  const hu = z.hueco, r = rng(z.semilla * 7919 + 4243);
  const abre = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)] && z.bloq[y * W + x] !== 2 && !(hu && hu[y * W + x]);
  // roca encerrada: desde la celda, en 6 o más de los 8 rumbos se llega a piso abierto antes de 14 celdas
  const R = 14, D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  // (en tres vueltas: lo ya relleno cuenta como lleno, así un pozo ancho entre salas se cierra de afuera hacia adentro en vez
  //  de quedar con el centro negro)
  const bolsa = new Uint8Array(W * H), lleno = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) lleno[i] = abre(i % W, (i / W) | 0) ? 1 : 0;
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    let nuevas = 0; const antes = lleno.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (antes[y * W + x]) continue;
      let n = 0;
      for (const [dx, dy] of D8) for (let s = 1; s <= R; s++) { const X = x + dx * s, Y = y + dy * s; if (X < 0 || Y < 0 || X >= W || Y >= H) break; if (antes[Y * W + X]) { n++; break; } }
      if (n >= 6) { bolsa[y * W + x] = 1; lleno[y * W + x] = 1; nuevas++; }
    }
    if (!nuevas) break;
  }
  // a cielo abierto: la orilla (lo que no es piso a tres celdas o menos del piso) también es roca
  if (def.tipo !== 'mazmorra') {
    const d = new Uint8Array(W * H).fill(9), cola: number[] = [];
    for (let i = 0; i < W * H; i++) if (abre(i % W, (i / W) | 0)) { d[i] = 0; cola.push(i); }
    for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; if (d[i] >= 3) continue; for (const [dx, dy] of D8) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (d[j] > d[i] + 1) { d[j] = d[i] + 1; cola.push(j); } } }
    for (let i = 0; i < W * H; i++) if (d[i] >= 1 && d[i] <= 3) bolsa[i] = 1;
  }
  // Cómo se llena. Antes: un peñasco cada dos celdas, siempre de los mismos nueve, y en la Bóveda salía una montaña de
  // piedras blancas iguales con su pizca de oro. Ahora es un derrumbe compuesto: el suelo del hueco va en penumbra (el piso
  // del tema oscurecido, ver `z.relleno` en escena.ts) y encima piezas sueltas con distancia entre ellas, más juntas y más
  // bajas en la orilla (cascajo, ladrillo, vigas), más raras y más grandes adentro (lienzos de muro caídos, pilas de
  // sillares, columnas rotas, contrafuertes, peñascos), sin repetir la misma pieza cerca y nunca alta si hay piso detrás.
  const atras = (x: number, y: number) => { for (let s = 1; s <= 7; s++) if (abre(x - s, y) || abre(x, y - s) || abre(x - s, y - s)) return s; return 99; };
  // distancia (en celdas, 8 rumbos) a lo abierto
  const dist = new Uint8Array(W * H).fill(255), cola: number[] = [];
  for (let i = 0; i < W * H; i++) if (abre(i % W, (i / W) | 0)) { dist[i] = 0; cola.push(i); }
  for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; if (dist[i] >= 40) continue; for (const [dx, dy] of D8) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (dist[j] > dist[i] + 1) { dist[j] = dist[i] + 1; cola.push(j); } } }
  type Pieza = [string, string, number]; // id, variante, peso
  const est = pre.replace(/_$/, ''), letras = (p: string, ls: string) => ls.split('').map((l) => p + l);
  const ris = (talla: string, ls: string, w: number): Pieza[] => (cueva && !pre ? letras(talla + '_', ls).map((v) => ['cue_penasco', v, w] as Pieza) : letras(pre + talla + '_', ls).map((v) => ['bor_risco', v, w] as Pieza));
  const obra = def.tipo === 'mazmorra' && !cueva, cel = est === 'celestial';
  // (oleada 2: en la orilla de un mundo abierto las matas y el cascajo del relleno eran 220 adornos por zona, la mitad de todo
  //  lo que se contaba, montados sobre el borde. Ahora la orilla es roca del tema y, de vez en cuando, algo que crece)
  const FLOJO = (globalThis as any).__sinMacizos ? 1 : 0.3;
  // tres tallas: alta (más de 100 puntos de alto), media y baja (lo que no tapa a nadie)
  // (21 nov 2026) En la mina el hueco es roca y lo que se vino abajo, no la obra de una mazmorra: con la paleta de obra salían
  // lienzos de sillería, columnas de ladrillo, contrafuertes y estatuas entre las galerías (Rick las vio en los Socavones).
  // `__minaObra` vuelve a lo de antes.
  const minaRelleno = def.tema === 'mina' && !(globalThis as any).__minaObra;
  const PAL: Record<'alta' | 'media' | 'baja', Pieza[]> = minaRelleno ? {
    alta: [...ris('alta', 'abcd', 1), ['min_derrumbe', 'grande', 0.5]],
    media: [...ris('media', 'ab', 1.2), ['min_derrumbe', 'pequeno', 0.8], ['min_derrumbe', 'aplastado', 0.4], ['cue_escombros', 'monton', 0.8]],
    baja: [...ris('baja', 'abc', 1), ['cue_escombros', 'monton', 1], ['cue_escombros', 'suelto', 1], ['cat2_escombro', 'con_viga', 0.8], ['cat2_escombro', 'chico', 0.6]],
  } : obra ? {
    alta: [['muro_obra', `${est}_roto`, 3], ['muro_obra', `${est}_roto_y`, 3], ['dec_ruina', `${est}_muro`, 3], ['dec_ruina', `${est}_columnas`, 1], ['dec_muro', `${est}_contrafuerte`, 1], ['dec_ruina', `${est}_arco`, 0.6], ...ris('alta', 'abcd', 0.5), ...(cel ? [['cel_columna_rota', 'partida', 1.5], ['cel_columna_rota', 'alta', 1]] as Pieza[] : [])],
    media: [['dec_ruina', `${est}_pila`, 3], ['dec_muro', `${est}_derrumbe`, 3], ['for2_escombros', 'muro_caido', 2], ['dec_hito', `${est}_estatua`, 0.5], ...ris('media', 'ab', 0.8), ...(cel ? [['cel_columna_rota', 'corta', 1.5], ['cel_columna_rota', 'caida', 1.5], ['cel_escombros_marmol', 'monton', 1.5], ['cel_escombros_marmol', 'con_capitel', 1]] as Pieza[] : [])],
    baja: [['cat2_escombro', 'chico', 1.5], ['cat2_escombro', 'grande', 2], ['cat2_escombro', 'con_viga', 1], ['cat2_escombro', 'con_huesos', 0.6], ['cat2_escombro', 'con_craneo', 0.4], ['for2_escombros', 'piedras', 2], ['for2_escombros', 'almena', 1.2], ['for2_escombros', 'viga', 0.8], ['campo_escombros', 'ladrillo', 1.5], ['campo_escombros', 'piedra', 1.5], ['campo_escombros', 'con_vigas', 0.8], ...ris('baja', 'abc', 0.8), ...(cel ? [['cel_escombros_marmol', 'pocos', 1.2], ['cel_escombros_marmol', 'con_oro', 0.4]] as Pieza[] : [])],
  } : cueva ? {
    alta: ris('alta', pre ? 'abcd' : 'abcde', 1),
    media: [...ris('media', pre ? 'ab' : 'abc', 1), ['cue_escombros', 'monton', 0.6]],
    baja: [...ris('baja', pre ? 'abc' : 'abcd', 1), ['cue_escombros', 'monton', 0.8], ['cue_escombros', 'suelto', 0.8]],
  } : {
    // a cielo abierto: roca del tema, pero también lo que crece entre las piedras y alguna ruina o pieza propia del mundo
    alta: [...ris('alta', 'abcd', 1), ['dec_ruina', `${est}_muro`, 0.25], ['dec_ruina', `${est}_columnas`, 0.15], ...(EXTRA_FUERA[est]?.alta ?? [])],
    media: [...ris('media', 'ab', 1.2), ['dec_ruina', `${est}_pila`, 0.5], ['dec_muro', `${est}_derrumbe`, 0.5], ['dec_hito', `${est}_estatua`, 0.12], ...(EXTRA_FUERA[est]?.media ?? [])],
    baja: [...ris('baja', 'abc', 1.2), ...letras(`${est}_`, 'abcd').map((v) => ['dec_planta', v, FLOJO * 0.45] as Pieza), ['campo_escombros', 'piedra', FLOJO * 0.3], ['cue_escombros', 'monton', FLOJO * 0.25], ['cue_escombros', 'suelto', FLOJO * 0.25], ...(EXTRA_FUERA[est]?.baja ?? [])],
  };
  const rp = varianteDe(def.id)?.relleno; if (rp) { PAL.alta = rp.alta; PAL.media = rp.media; PAL.baja = rp.baja; }
  const defDe = new Map<string, ObjetoDef>();
  for (const k of Object.keys(PAL) as ('alta' | 'media' | 'baja')[]) PAL[k] = PAL[k].filter(([id, v]) => { const d = defPorId(id); if (!d || !d.variantes.includes(v)) return false; defDe.set(id, d); return true; });
  const elegir = (ps: Pieza[], evita: (k: string) => boolean): Pieza | null => {
    const ok = ps.filter(([id, v]) => !evita(id + '|' + v)), xs = ok.length ? ok : ps; if (!xs.length) return null;
    let t = 0; for (const p of xs) t += p[2]; let u = r() * t; for (const p of xs) { u -= p[2]; if (u <= 0) return p; } return xs[xs.length - 1];
  };
  // a cielo abierto la costa amontona un peñasco por celda en toda su franja y en el Jardín o los Picos salían cerros de la
  // misma piedra. Los que no tocan el piso (a dos celdas o más) se quitan y esa franja se compone como el resto del relleno.
  // Están sobre celdas que ya no se pisan (bloq queda como estaba): es solo lo que se ve
  if (def.tipo !== 'mazmorra') z.objetos = z.objetos.filter((o) => { if (o.id !== pen.id) return true; const i = Math.round(o.cy) * W + Math.round(o.cx); return !(bolsa[i] && dist[i] >= 2); });
  // lo ya puesto (los peñascos del contorno de las cuevas y la costa) cuenta para la distancia
  const puestas: { x: number; y: number; k: string; rad: number }[] = [];
  for (const o of z.objetos) if (o.id === pen.id) puestas.push({ x: o.cx, y: o.cy, k: o.id + '|' + o.v, rad: 1.2 });
  // celdas en orden propio (barajadas con el azar del relleno): así no sale en filas
  const celdas: number[] = []; for (let i = 0; i < W * H; i++) { const x = i % W, y = (i - x) / W; if (bolsa[i] && x > 0 && y > 0 && x < W - 1 && y < H - 1) celdas.push(i); }
  for (let i = celdas.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = celdas[i]; celdas[i] = celdas[j]; celdas[j] = t; }
  const cerca = (x: number, y: number, rad: number) => { for (const p of puestas) { const dx = p.x - x, dy = p.y - y, m = Math.max(rad, p.rad); if (dx * dx + dy * dy < m * m) return true; } return false; };
  const relleno = new Uint8Array(W * H), puestasFill = new Set<ObjZ>();
  for (const i of celdas) {
    relleno[i] = 1;
    const x = i % W, y = (i - x) / W, d = dist[i], tras = atras(x, y);
    // orilla tupida y baja, adentro ralo y grande (cuevas y exteriores: roca más pareja)
    const orilla = d <= 2;
    const talla: 'alta' | 'media' | 'baja' = tras <= 3 ? 'baja' : tras <= 7 ? (orilla || r() < 0.4 ? 'baja' : 'media') : orilla ? (r() < 0.55 ? 'media' : 'baja') : (r() < (obra ? 0.5 : cueva ? 0.7 : 0.4) ? 'alta' : 'media');
    // lo grande pide aire alrededor; la orilla va más tupida (y en las cuevas todo más junto: es roca maciza)
    const rad = (talla === 'alta' ? 3.1 : talla === 'media' ? 2.2 : 1.45) * (cueva ? 0.8 : 1) * (orilla ? 0.9 : 1);
    if (cerca(x, y, rad)) continue;
    const p = elegir(PAL[talla], (k) => puestas.some((q) => q.k === k && (q.x - x) ** 2 + (q.y - y) ** 2 < 49)); if (!p) continue;
    // (a cielo abierto, lo que no es roca del borde sale una de cada tres veces: la regla de no repetir la misma piedra cerca
    //  empujaba a matas y cascajo, 220 por zona)
    if (def.tipo !== 'mazmorra' && FLOJO < 1 && p[0] !== pen.id && r() > 0.12) continue;
    const dd = defDe.get(p[0])!, [hw, hh] = huellaDe(dd, p[1]), x0 = Math.round(x - (hw - 1) / 2), y0 = Math.round(y - (hh - 1) / 2);
    // la huella entera dentro del hueco: nada se monta sobre el piso que se camina
    let dentro = true; for (let yy = y0; yy < y0 + hh && dentro; yy++) for (let xx = x0; xx < x0 + hw; xx++) if (xx < 0 || yy < 0 || xx >= W || yy >= H || !bolsa[yy * W + xx]) { dentro = false; break; }
    if (!dentro) continue;
    const nuevo: ObjZ = { id: p[0], v: p[1], cx: x, cy: y, hw, hh, bloquea: false, capa: 'relleno' }; z.objetos.push(nuevo); puestasFill.add(nuevo);
    puestas.push({ x, y, k: p[0] + '|' + p[1], rad: rad * 0.85 });
  }
  z.relleno = relleno;
  // los peñascos que ya estaban (el contorno de las cuevas, la costa, el escombro al frente de las salas) quedan donde están y
  // con su huella (no se mueve nada de lo que se camina), pero cambian de cara para no repetir la misma piedra al lado: en
  // las mazmorras de obra la mitad del escombro bajo pasa a ser cascajo, ladrillo y vigas
  const vistos: { x: number; y: number; k: string }[] = [];
  const talla0 = (v: string) => (v.includes('alta') ? 'alta' : v.includes('media') ? 'media' : 'baja');
  for (const o of z.objetos) {
    if (o.id !== pen.id || relleno[Math.floor(o.cy) * W + Math.floor(o.cx)] === undefined) continue;
    if (puestasFill.has(o)) continue;
    let ta = talla0(o.v) as 'alta' | 'media' | 'baja'; const rep = (k: string) => vistos.some((q) => q.k === k && (q.x - o.cx) ** 2 + (q.y - o.cy) ** 2 < 10);
    let p: Pieza | null = null;
    // (oleada 2: lo alto atrás, lo bajo adelante. Un risco del borde con piso detrás, o sea arriba en pantalla, tapaba ese piso:
    //  los riscos del filo eran el 21 % del piso tapado a cielo abierto. Con piso a 5 celdas o menos detrás va bajo)
    if (def.tipo !== 'mazmorra' && FLOJO < 1 && ta !== 'baja' && atras(Math.round(o.cx), Math.round(o.cy)) <= 5) { ta = 'baja'; p = elegir(PAL.baja.filter(([id]) => id === pen.id), rep); if (p) { o.id = p[0]; o.v = p[1]; } vistos.push({ x: o.cx, y: o.cy, k: o.id + '|' + o.v }); continue; }
    if (obra && ta === 'baja' && r() < 0.5) p = elegir(PAL.baja.filter(([id]) => id !== pen.id), rep);
    else if (def.tipo !== 'mazmorra' && r() < 0.35 * (FLOJO < 1 ? 0.4 : 1)) p = elegir(PAL[ta].filter(([id]) => id !== pen.id), rep);
    else if (rep(o.id + '|' + o.v) || r() < 0.5) p = elegir(PAL[ta].filter(([id]) => id === pen.id), rep);
    if (p) { o.id = p[0]; o.v = p[1]; }
    vistos.push({ x: o.cx, y: o.cy, k: o.id + '|' + o.v });
  }
  // el suelo del derrumbe: roca y tierra del lugar, no la baldosa de la sala (un damero bajo el cascajo no se lee como derrumbe)
  const SUELO_OBRA: Record<string, string> = { celestial: 'arenisca', infierno: 'tierra_infierno', ahogada: 'lajas_musgo', desierto: 'arenisca', selva: 'lajas_musgo' };
  z.rellenoPiso = obra ? SUELO_OBRA[est] ?? 'cueva' : t.piso === 'fortaleza' ? 'lajas' : t.piso === 'arcano' ? 'arenisca' : t.piso;
  // las baldosas sin piso que quedaron rellenas (casi enteras de roca encerrada) no las tapa la niebla
  const roca = new Uint8Array(tw * th);
  for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
    if (z.pisos[by * tw + bx]) continue;
    let n = 0; for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) n += bolsa[y * W + x];
    if (n >= 10) roca[by * tw + bx] = 1;
  }
  z.roca = roca;
}
const CAMINO_PISO = /empedrado|camino|^lajas|a5_basalto|adoquin|losa_calle/;
/** Los juncos, donde de verdad está la orilla (el cauce hace vueltas y los de cada baldosa quedaban en seco o en el medio del agua). Sin azar de la zona. `__aguaVieja` los deja como estaban. */
function juncosDelRio(z: Zona) {
  if ((globalThis as any).__aguaVieja) return; const C = cauceDe(z); if (!C || C.lava) return; const S = z.semilla | 0, h = (k: number, s: number) => ruidoRio(k * 7.31, s * 3.17, S + 5);
  z.objetos = z.objetos.filter((o) => o.id !== 'par_juncos_orilla');
  // (por manchones, con orilla pelada entre uno y otro; en la de acá, la que mira la cámara, pocos y sueltos: tapaban el agua)
  alLargo(C, S, 14).forEach((p, k) => {
    if (p.q < 0.25) return; const mata = ruidoRio(p.al / 85, 21, S + 7); for (const l of [-1, 1]) {
      const cerca = -p.ty * l + p.tx * l > 0; if (h(k, l + 3) > (mata > 0.52 ? 0.58 : 0.08) * (cerca ? 0.35 : 1)) continue; const e = p.an + (h(k, l + 9) - 0.6) * 7, u = p.u - p.ty * l * e, v = p.v + p.tx * l * e, x = Math.round((u / 16 - 0.5) * 2) / 2, y = Math.round((v / 16 - 0.5) * 2) / 2, t = h(k, l + 15);
      if (x < 1 || y < 1 || x >= z.W - 1 || y >= z.H - 1 || z.bloq[Math.round(y) * z.W + Math.round(x)] === 2) continue;
      z.objetos.push({ id: 'par_juncos_orilla', v: !cerca && mata > 0.62 && t < 0.42 ? (Math.abs(p.ty) > Math.abs(p.tx) ? 'hilera_y' : 'hilera') : t < 0.58 ? 'mata' : t < 0.8 ? 'eneas' : 'seca', cx: x, cy: y, hw: 1, hh: 1, bloquea: false });
    }
  });
}
export function generarZona(def: DefZona, semilla: number): Zona {
  const z = def.tipo === 'pueblo' ? pueblo(def, semilla) : def.tipo === 'mazmorra' ? mazmorra(def, semilla) : exterior(def, semilla);
  for (const o of z.objetos) if (o.id === 'mis_libro_maldito') o.tag = 'libro';
  // los gemelos sin llama del fuego de Doom son solo para dibujar: si el paisaje del motor eligió uno, va el original con su fuego
  for (const o of z.objetos) if (o.id.endsWith('_sin_llama')) o.id = o.id.slice(0, -10);
  // asegurar que toda entrada caiga en celda libre
  for (const k of Object.keys(z.entradas)) z.entradas[k] = libreCerca(z, z.entradas[k][0], z.entradas[k][1]);
  // los pisos 'fortaleza' y 'arcano' parecen de prueba (círculos tachados): se cambian por baldosa de catedral y arenisca
  // (en los pueblos y a cielo abierto el damero de catedral parecía un tablero de ajedrez: ahí van lajas, o arenisca en la Corona)
  const fort = def.tipo === 'mazmorra' ? 'baldosa_catedral' : def.tema === 'celestial' ? 'arenisca' : 'lajas';
  for (const t of z.pisos) if (t && (t.id === 'fortaleza' || t.id === 'arcano')) t.id = t.id === 'fortaleza' ? fort : 'arenisca';
  // red de seguridad: ninguna baldosa con piso queda sin nombre (sin arte se pinta negra y parece un hoyo)
  for (const t of z.pisos) if (t && !t.id) t.id = tematicaDe(def).piso;
  if (def.tipo !== 'pueblo') ambientarHorror(z, def);
  ambientarVida(z, def);
  conectar(z);
  destapar(z);
  rellenarBolsas(z, def);
  // un grupo sembrado en un rincón que no se alcanza desde la entrada no sale (quedaba vivo e inalcanzable)
  const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0];
  if (e0) {
    const vis = new Uint8Array(z.W * z.H), i0 = Math.floor(e0[1]) * z.W + Math.floor(e0[0]);
    if (!z.bloq[i0]) {
      const pila = [i0]; vis[i0] = 1;
      while (pila.length) { const i = pila.pop()!, x = i % z.W, y = (i - x) / z.W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H) continue; const j = Y * z.W + X; if (!vis[j] && !z.bloq[j]) { vis[j] = 1; pila.push(j); } } }
      const llega = (cx: number, cy: number) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = Math.floor(cx) + dx, Y = Math.floor(cy) + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H && vis[Y * z.W + X]) return true; } return false; };
      z.spawns = z.spawns.filter((sp) => sp.tipo === 'jefe' || llega(sp.cx, sp.cy));
    }
  }
  curarAdornos(z, def);
  asentarJefe(z);
  asentarCampamentos(z);
  ponerTrampas(z, def);
  alumbrarVias(z, def);
  unSoloTrono(z, def); fuegoDeSuColor(z); piedraDeSuTierra(z, def);
  desmontarFinal(z, def);
  // (lo que una zona pone por su cuenta, con su propio azar: el coro del Sueño, que va en filas a propósito)
  varianteDe(def.id)?.tras?.(z, def);
  rocaViva(z, def);
  esquinasMuro(z);
  despegarDeMuros(z);
  asentarAtrio(z);
  // (con un monumento, lo suelto de su atrio y su avenida se pone al final: el ruedo del jefe se vuelve a asegurar)
  if (!def.ancla && monumentoDe(def.id)) asentarJefe(z);
  fueraDelAgua(z);
  acomodarSalidas(z, !!def.casa);
  salidasALaVista(z);
  llegadasALaVista(z);
  if (!def.casa) darAire(z, (id) => !!defPorId(id)?.plano, (id) => CAMINO_PISO.test(id) || id === tematicaDe(def).camino);
  pieDeArcos(z);
  pilaresMuro(z);
  if (z.puentes) { podarPuentes(z, CAMINO_PISO, (id, v) => huellaDe(defPorId(id)!, v), (id) => !!defPorId(id)?.plano); juncosDelRio(z); }
  return z;
}
/**
 * Las salidas con pieza de bajo tierra y de las casas, en su sitio (23 dic 2026): la puerta de una casa quedaba parada sola en medio del cuarto, a tres celdas de la pared y
 * tapada a medias por ella, y una escalera de las tumbas detrás del muro de la galería. La puerta va contra la pared de atrás, y la escalera que un muro tapa más de un tercio se
 * corre a lo más cercano que se ve, con su punto y su entrada (los nombres no cambian). Sin azar. `__salidasTapadas` lo deja como antes.
 */
function acomodarSalidas(z: Zona, casa: boolean) {
  if ((globalThis as any).__salidasTapadas || z.tipo !== 'mazmorra') return; const { W, H } = z;
  const x0 = (o: ObjZ, cx = o.cx, hw = o.hw) => Math.round(cx - (hw - 1) / 2), y0 = (o: ObjZ, cy = o.cy, hh = o.hh) => Math.round(cy - (hh - 1) / 2), piso = (x: number, y: number) => x > 0 && y > 0 && x < W && y < H && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)];
  const mover = (s: Salida, o: ObjZ, cx: number, cy: number, hw: number, hh: number, v: string) => {
    for (let y = y0(o); y < y0(o) + o.hh; y++) for (let x = x0(o); x < x0(o) + o.hw; x++) if (z.bloq[y * W + x] === 1 || z.bloq[y * W + x] === 3) z.bloq[y * W + x] = 0;
    const dx = cx - o.cx, dy = cy - o.cy, en = z.entradas['salida_' + s.destino]; o.cx = cx; o.cy = cy; o.hw = hw; o.hh = hh; o.v = v; for (let y = y0(o); y < y0(o) + hh; y++) for (let x = x0(o); x < x0(o) + hw; x++) z.bloq[y * W + x] = 1;
    s.cx += dx; s.cy += dy; if (en) { const [ex, ey] = en; for (const k of Object.keys(z.entradas)) { const e = z.entradas[k]; if (e[0] === ex && e[1] === ey) z.entradas[k] = [ex + dx, ey + dy]; } }
  };
  const e0 = Object.values(z.entradas)[0], ve = () => { const v = new Uint8Array(W * H); if (!e0) return v; for (const e of Object.values(z.entradas)) { const i0 = Math.floor(e[1]) * W + Math.floor(e[0]); if (v[i0] || z.bloq[i0] === 1 || z.bloq[i0] === 2) continue; const p = [i0]; v[i0] = 1; while (p.length) { const i = p.pop()!, x = i % W, y = (i - x) / W; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!v[j] && z.bloq[j] !== 1 && z.bloq[j] !== 2) { v[j] = 1; p.push(j); } } } } return v; };
  for (const s of z.salidas) {
    const o = s.obj; if (!o || s.piezas?.length) continue;
    if (casa && /^cat2_puerta/.test(o.id)) { // (contra la pared: el tramo de atrás más cercano, el de arriba o el de la izquierda, con sitio para la puerta y paso delante)
      const A = ve(); let mejor: { d: number; cx: number; cy: number; der: boolean } | null = null;
      for (const w of z.objetos) {
        if (!/^(muro_obra|mon_muro|.*muro)/.test(w.id) || /esquina|pilar|dec_muro|espolon/.test(w.id) || Math.max(w.hw, w.hh) < 5 || Math.min(w.hw, w.hh) > 2) continue; const der = w.hh > w.hw, cx = der ? w.cx + (w.hw + 1) / 2 : w.cx, cy = der ? w.cy : w.cy + (w.hh + 1) / 2, d = Math.hypot(cx - o.cx, cy - o.cy); if (d > 30) continue;
        let ok = true; for (let q = -2; q <= 1 && ok; q++) for (let f = 0; f < 5; f++) { const x = Math.round(der ? cx + f : cx + q), y = Math.round(der ? cy + q : cy + f); if (!piso(x, y) || z.bloq[y * W + x] === 2 || (f > 1 && !A[y * W + x] && !z.objetos.some((e) => e === o && x >= x0(e) && x < x0(e) + e.hw && y >= y0(e) && y < y0(e) + e.hh))) { ok = false; break; } }
        if (ok) { const X = Math.round(cx), Y = Math.round(cy), r = regionPieza(o.id, der ? 'abierta_der' : 'abierta', X, Y); const k = (r ? cubierta(r, X + Y + 1, z.objetos, (q) => q === o || !MURO_TAPA.test(q.id) || /^dec_muro/.test(q.id) || x0(q as ObjZ) + q.hw <= X - (der ? 0 : 2) || y0(q as ObjZ) + q.hh <= Y - (der ? 2 : 0)) : 1) + d * 0.012; if (!mejor || k < mejor.d) mejor = { d: k, cx: X, cy: Y, der }; } // (y que otro muro no la tape)
      }
      if (!mejor) continue; const base = o.v.replace(/_der$/, ''), M = mejor, hw = M.der ? 1 : 4, hh = M.der ? 4 : 1, en = z.entradas['salida_' + s.destino];
      for (const q of [...z.objetos]) if (q !== o && !q.tag && (/^dec_muro/.test(q.id) || !MURO_TAPA.test(q.id)) && !/pilar|esquina/.test(q.id) && !defPorId(q.id)?.plano && x0(q) < x0(o, M.cx, hw) + hw + (M.der ? 3 : 0) && x0(q) + q.hw > x0(o, M.cx, hw) && y0(q) < y0(o, M.cy, hh) + hh + (M.der ? 0 : 3) && y0(q) + q.hh > y0(o, M.cy, hh)) { z.objetos.splice(z.objetos.indexOf(q), 1); for (let y = y0(q); y < y0(q) + q.hh; y++) for (let x = x0(q); x < x0(q) + q.hw; x++) if (z.bloq[y * W + x] === 1 || z.bloq[y * W + x] === 3) z.bloq[y * W + x] = 0; }
      { const vs: string[] = (defPorId(o.id)?.variantes as string[]) ?? [], vv = M.der ? base + '_der' : base; mover(s, o, M.cx, M.cy, hw, hh, vs.includes(vv) && !/^rota/.test(vv) ? vv : M.der ? 'abierta_der' : 'abierta'); } s.cx = M.der ? M.cx + 1 : M.cx; s.cy = M.der ? M.cy : M.cy + 1; if (en) { const nx = M.der ? M.cx + 4 : M.cx, ny = M.der ? M.cy : M.cy + 4, v0 = z.entradas['salida_' + s.destino]; for (const k of Object.keys(z.entradas)) { const e = z.entradas[k]; if (e[0] === v0[0] && e[1] === v0[1]) z.entradas[k] = [nx, ny]; } }
      continue;
    }
    const tapado = (cx: number, cy: number) => { const r = regionPieza(o.id, o.v, cx, cy), a = x0(o, cx), b = y0(o, cy); return r ? cubierta(r, cx + cy + (o.hw + o.hh) / 2 - 2, z.objetos, (q) => q === o || !MURO_TAPA.test(q.id) || x0(q as ObjZ) + q.hw <= a || y0(q as ObjZ) + q.hh <= b) : 0; }; // (lo que queda entero al norte o al oeste no la tapa: los muros van en franjas)
    if (tapado(o.cx, o.cy) <= 0.3) continue; const A = ve(), en = z.entradas['salida_' + s.destino] ?? [s.cx, s.cy + 3]; let sitio: [number, number] | null = null;
    for (let r = 1; r <= 14 && !sitio; r++) for (let dy = -r; dy <= r && !sitio; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const cx = o.cx + dx, cy = o.cy + dy, a = x0(o, cx), b = y0(o, cy); let ok = true;
      for (let y = b - 1; y <= b + o.hh && ok; y++) for (let x = a - 1; x <= a + o.hw; x++) { const mia = x >= x0(o) && x < x0(o) + o.hw && y >= y0(o) && y < y0(o) + o.hh; if (!piso(x, y) || (!mia && !A[y * W + x])) { ok = false; break; } }
      const ex = Math.floor(en[0] + dx), ey = Math.floor(en[1] + dy); if (!ok || !A[ey * W + ex] || !A[ey * W + ex + 1] || z.salidas.some((q) => q !== s && Math.hypot(q.cx - s.cx - dx, q.cy - s.cy - dy) < 12) || z.spawns.some((q) => q.tipo === 'jefe' && Math.hypot(q.cx - cx, q.cy - cy) < 13)) continue; if (tapado(cx, cy) > 0.08) continue; sitio = [cx, cy];
    }
    if (sitio) mover(s, o, sitio[0], sitio[1], o.hw, o.hh, o.v);
  }
}
/** Al pie del arco de cada salida del borde (render/portal_vivo.ts lo pinta) no queda nada suelto: el arco mide unas cuatro celdas con su derrumbe. Sin azar, al final. `__portalViejo` no lo toca. */
function pieDeArcos(z: Zona) {
  if ((globalThis as any).__portalViejo) return; const mias = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) mias.add(s.obj); for (const p of s.piezas ?? []) mias.add(p); }
  const pies: [number, number][] = z.salidas.filter((s) => !s.obj).map((s) => puntoSalida(z, s)); if (z.tipo === 'pueblo' && z.entradas.portal) pies.push([z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1]);
  for (const [wx, wy] of pies) for (const o of [...z.objetos]) {
    if (o.tag || mias.has(o) || o.capa === 'monumento' || /muro|muralla|almena|empaliz|palizad|reja|puerta|^mon_|^abo_catedral|arroyo|rio_|puente|isla|macizo|^casa_|^des_casa|acto_hito|sendero/.test(o.id) || defPorId(o.id)?.plano) continue;
    if (Math.abs(o.cx + 0.5 - wx) >= o.hw / 2 + 1.4 || Math.abs(o.cy + 0.5 - wy) >= o.hh / 2 + 1.4) continue;
    z.objetos.splice(z.objetos.indexOf(o), 1); const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2);
    for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { if (x < 0 || y < 0 || x >= z.W || y >= z.H) continue; const i = y * z.W + x; if (z.bloq[i] !== 1 && z.bloq[i] !== 3) continue; if (z.hueco && z.hueco[i]) continue; const otro = z.objetos.find((q) => !defPorId(q.id)?.plano && x >= Math.round(q.cx - (q.hw - 1) / 2) && x < Math.round(q.cx - (q.hw - 1) / 2) + q.hw && y >= Math.round(q.cy - (q.hh - 1) / 2) && y < Math.round(q.cy - (q.hh - 1) / 2) + q.hh); z.bloq[i] = otro ? (otro.bloquea ? 1 : 3) : 0; }
  }
}
/**
 * (7 dic 2026, Rick en el iPhone, a1_paramo: "tengo ahora una casa sobre el río, mosca con esos detalles") Nada se planta en el agua.
 * Las casas y las bocas de mazmorra se eligen antes de tender el río (`enInterior`) y se ponen a la fuerza, así que el cauce y sus
 * puentes podían pasar por debajo de su frente; lo que bloquea y se riega después caía en las celdas libres del puente. Ya pasaba
 * antes del pueblo grande: 91 zonas de combate salen iguales en c62b01d, 109a6d2 y ahora (t3203, _m_gen_cmp.mjs).
 * Al final de todo, sin azar: una casa, una boca, el hito o lo de una salida con la huella a menos de 2 celdas de un río (arroyo o lava) o un puente
 * se muda (con su salida, su umbral y su punto de entrada) al sitio más cercano con la huella libre, lejos del agua, sin
 * pisar claros, sitios de grupos ni el ruedo del jefe y con la puerta alcanzable desde la entrada; lo demás que bloquea y pisa el
 * agua o un puente sale. `__casaSobreRio` lo de antes. Prueba: t3203_estructuras_rio.mjs.
 */
// lo suelto que una casa mudada puede quitar de su sitio nuevo: sin tag, chico y de ninguna capa que pese
const sueltoRio = (q: ObjZ) => !q.tag && q.hw * q.hh <= 12 && !AGUA_RIO.test(q.id) && !PUENTE_RIO.test(q.id) && !GRANDE_RIO.test(q.id) && !/muro|muralla|empalizada|reja|^mon_|puerta|escalera|portal|piedra_viaje/.test(q.id) && !['jefe', 'escena', 'relato', 'monumento', 'umbral', 'escondido', 'matanza', 'horror', 'desvio'].includes(q.capa ?? '');
const GRANDE_RIO = /^(casa_|cem_entrada_cripta|tum_entrada|cue_entrada|tem_escalinata|inf_portal_rojo|com_cueva|acto_hito)/;
function fueraDelAgua(z: Zona): boolean {
  if ((globalThis as any).__casaSobreRio) return false;
  const { W, H } = z, N = W * H, x0De = (o: ObjZ) => Math.round(o.cx - (o.hw - 1) / 2), y0De = (o: ObjZ) => Math.round(o.cy - (o.hh - 1) / 2);
  const agua = new Uint8Array(N); // 1 río (arroyo o lava), 2 puente
  for (const o of z.objetos) { const m = AGUA_RIO.test(o.id) ? 1 : PUENTE_RIO.test(o.id) ? 2 : 0; if (!m) continue; const a = x0De(o), b = y0De(o); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) agua[y * W + x] = Math.max(agua[y * W + x], m); }
  // (la lava que corre es el río de lava: `lava_grietas` del piso es roca rajada que se pisa)
  // (23 dic 2026) también se muda lo que tiene puerta y quedó detrás de algo grande (la Cripta detrás de la catedral, la cueva del Rey Bárbaro detrás del
  // monumento) y el hito que le tapa una salida a otro. `__salidasTapadas` lo deja como antes
  const mirar = !(globalThis as any).__salidasTapadas, pesado = (q: ObjZ) => !!defPorId(q.id) && !defPorId(q.id)!.plano && !(q.capa && ['riego', 'vida', 'macabro', 'pie'].includes(q.capa)) && q.hw * q.hh >= 6;
  const escondida = (o: ObjZ, cx: number, cy: number) => { const r = regionPieza(o.id, o.v, cx, cy); return r ? cubierta(r, cx + cy + (o.hw + o.hh) / 2 - 1, z.objetos, (q) => q === o || !pesado(q as ObjZ)) : 0; };
  const bocas = (): Region[] => [...z.salidas.filter((s) => !s.obj).map((s) => regionPortal(...puntoSalida(z, s), true)), ...(z.tipo === 'pueblo' && z.entradas.portal ? [regionPortal(z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1)] : [])];
  // (25 dic 2026, Rick: "que no estén montados sobre otras cosas") lo suelto de un monumento no contaba: en 1 de cada 20 mapas una casa quedaba plantada en el ancla de
  // Ysmeral o en los escudos del glaciar, una torre tapaba medio coro de campanas y el barco de Ama salía detrás de la pirámide. Afuera, una casa o una boca que le tapa más de un
  // décimo a otro edificio o al asiento del jefe (o que otro tapa) se muda igual que la que cae en el río; el hito solo cuando choca con el monumento. En los pueblos no: ahí las casas van puestas a mano.
  // `__casaMontada` lo deja como antes. Prueba: t4142_edificios.mjs
  const montar = !(globalThis as any).__casaMontada && z.tipo === 'exterior';
  const monta = (o: ObjZ, cx: number, cy: number, todo = false): number => {
    if (!montar) return 0; const prof = cx + cy + (o.hw + o.hh) / 2 - 1, hito = o.id === 'acto_hito', yo = regionPieza(o.id, o.v, cx, cy), marca = yo && new Uint8Array(yo.x.length); let peor = 0;
    for (const q of z.objetos) {
      if (q === o || q.hw * q.hh < 9 || q.capa === 'relleno' || Math.abs(q.cx - cx) > 60 || Math.abs(q.cy - cy) > 60 || !(q.capa === 'monumento' || q.capa === 'jefe' || EDIFICIO.test(q.id)) || plano(q.id) || (hito && !todo && q.capa !== 'monumento' && !PIEZA_MONUMENTO.test(q.id))) continue;
      if (prof <= profDe(q)) { if (yo) tapa(q, q.cx, q.cy, yo, marca!); continue; } // (lo que lo tapa a él se suma: dos piezas del mismo monumento de a un décimo eran un quinto)
      const r = regionPieza(q.id, q.v, q.cx, q.cy); if (r) peor = Math.max(peor, tapa(o, cx, cy, r) / r.x.length); }
    if (marca) { let n = 0; for (const v of marca) n += v; peor = Math.max(peor, n / marca.length); } return peor; };
  const encima = (o: ObjZ, cx: number, cy: number, m: number) => { const a = Math.round(cx - (o.hw - 1) / 2) - m, b = Math.round(cy - (o.hh - 1) / 2) - m, w = o.hw + m * 2, h = o.hh + m * 2; return z.objetos.some((q) => q !== o && (EDIFICIO.test(q.id) || (montar && q.capa === 'monumento')) && !plano(q.id) && q.capa !== 'relleno' && !(o.id.slice(0, 4) === 'mon_' && q.id.slice(0, 4) === 'mon_') && x0De(q) < a + w && x0De(q) + q.hw > a && y0De(q) < b + h && y0De(q) + q.hh > b); };
  const mojada = (o: ObjZ, cx: number, cy: number) => { const a = Math.round(cx - (o.hw - 1) / 2), b = Math.round(cy - (o.hh - 1) / 2); let n = 0; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { const p = z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]; if (p && /^agua|agua$|agua_negra|lava_viva/.test(p.id)) n++; } return n / (o.hw * o.hh); };
  const cierra = (o: ObjZ, cx: number, cy: number) => bocas().some((r) => tapa(o, cx, cy, r) > r.x.length * 0.1);
  if (!mirar && !agua.some((v) => v)) return false;
  let movio = false;
  const tocaAgua = (a: number, b: number, hw: number, hh: number, m: number) => { for (let y = b - m; y < b + hh + m; y++) for (let x = a - m; x < a + hw + m; x++) if (x >= 0 && y >= 0 && x < W && y < H && agua[y * W + x]) return true; return false; };
  const salidaDe = new Map<ObjZ, Salida>(); for (const s of z.salidas) { if (s.obj) salidaDe.set(s.obj, s); for (const p of s.piezas ?? []) salidaDe.set(p, s); }
  const plano = (id: string) => !!defPorId(id)?.plano;
  // qué bloquea cada celda sin el objeto `sin` (para devolver su celda a lo que era al quitarlo o mudarlo)
  const rehacer = (celdas: number[], sin: ObjZ) => {
    const c = new Map<number, number>(); for (const i of celdas) c.set(i, 0);
    for (const o of z.objetos) { if (o === sin || plano(o.id)) continue; const a = x0De(o), b = y0De(o); if (a > W || b > H) continue;
      for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { const i = y * W + x; const v = c.get(i); if (v === undefined) continue; c.set(i, Math.max(v, o.bloquea ? 1 : 3)); } }
    for (const [i, v] of c) { if (z.bloq[i] === 2) continue; if (agua[i] === 1 || agua[i] === 3) continue; z.bloq[i] = v; }
  };
  const celdasDe = (o: ObjZ) => { const a = x0De(o), b = y0De(o), out: number[] = []; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) out.push(y * W + x); return out; };
  // lo que se alcanza caminando desde la entrada
  const alcanza = (): Uint8Array => { const v = new Uint8Array(N), e0 = z.entradas.arriba ?? Object.values(z.entradas)[0]; if (!e0) return v; const i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]); if (z.bloq[i0] === 1 || z.bloq[i0] === 2) return v;
    const pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!v[j] && (z.bloq[j] === 0 || z.bloq[j] === 3)) { v[j] = 1; pila.push(j); } } } return v; };
  const jefe = z.spawns.find((s) => s.tipo === 'jefe');
  for (const o of [...z.objetos]) {
    if (AGUA_RIO.test(o.id) || PUENTE_RIO.test(o.id) || plano(o.id)) continue;
    const sal = salidaDe.get(o), asiento = montar && o.capa === 'jefe' && !o.tag && !!o.bloquea && o.hw * o.hh >= 9, grande = !!sal || GRANDE_RIO.test(o.id) || asiento;
    if (!grande && !o.bloquea) continue;
    const vista = mirar && grande && !sal?.piezas?.length && ((sal && escondida(o, o.cx, o.cy) > 0.2) || cierra(o, o.cx, o.cy) || encima(o, o.cx, o.cy, 0) || monta(o, o.cx, o.cy) > 0.1 || (/^casa_/.test(o.id) && mojada(o, o.cx, o.cy) > 0.12));
    if (!vista && !tocaAgua(x0De(o), y0De(o), o.hw, o.hh, grande && !asiento ? 2 : 0)) continue;
    if (sal && sal.piezas?.length) continue; // (un monumento o la catedral no se mudan: su río ya va por un costado)
    if (!grande) { const cs = celdasDe(o); z.objetos.splice(z.objetos.indexOf(o), 1); rehacer(cs, o); continue; }
    // mudarlo: el sitio libre más cercano (por anillos), con la puerta alcanzable
    const viejas = celdasDe(o); rehacer(viejas, o); // (sus celdas, como si no estuviera)
    const ok = alcanza(), ox = o.cx, oy = o.cy, ddx = sal ? o.cx - sal.cx : 0, ddy = sal ? o.cy - sal.cy : 0;
    let dest: [number, number] | null = null;
    // (25 dic) si nada cumple todo, una segunda vuelta que acepta el borde de un claro, un charco chico y rozar apenas a otro: peor es quedar montado
    for (const flojo of montar ? [false, true] : [false]) for (let rr = 1; rr <= (asiento ? 14 : 70) && !dest; rr++) for (let dy = -rr; dy <= rr && !dest; dy++) for (let dx = -rr; dx <= rr; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue;
      const cx = ox + dx, cy = oy + dy, a = Math.round(cx - (o.hw - 1) / 2), b = Math.round(cy - (o.hh - 1) / 2);
      if (a < 4 || b < 4 || a + o.hw > W - 4 || b + o.hh > H - 4 || tocaAgua(a, b, o.hw, o.hh, flojo ? 1 : 2)) continue;
      let libre = true, enClaro = 0;
      for (let y = b - 1; y < b + o.hh + 1 && libre; y++) for (let x = a - 1; x < a + o.hw + 1; x++) { const i = y * W + x, dentro = x >= a && x < a + o.hw && y >= b && y < b + o.hh; if (dentro ? z.bloq[i] === 2 || (z.claros && z.claros[i] && (!flojo || (!asiento && ++enClaro > o.hw * o.hh * 0.3))) || !z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] : z.bloq[i] === 2) { libre = false; break; } }
      if (!libre) continue;
      // lo que ya está ahí: solo lo suelto y chico (se quita); una celda bloqueada sin objeto (roca, agua del pueblo) no se toca
      const enc = z.objetos.filter((q) => q !== o && !plano(q.id) && x0De(q) < a + o.hw && x0De(q) + q.hw > a && y0De(q) < b + o.hh && y0De(q) + q.hh > b);
      if (enc.some((q) => !sueltoRio(q))) continue;
      { let tapado = false; for (let y = b; y < b + o.hh && !tapado; y++) for (let x = a; x < a + o.hw; x++) { const i = y * W + x; if (z.bloq[i] === 1 && !enc.some((q) => x >= x0De(q) && x < x0De(q) + q.hw && y >= y0De(q) && y < y0De(q) + q.hh)) { tapado = true; break; } } if (tapado) continue; }
      if (z.spawns.some((s) => Math.hypot(s.cx - cx, s.cy - cy) < (s.tipo === 'jefe' ? (asiento ? 10.5 : 14) : 6) + Math.max(o.hw, o.hh) / 2)) continue;
      if (jefe && Math.hypot(jefe.cx - cx, jefe.cy - cy) < (asiento ? 10.5 : 14) + Math.max(o.hw, o.hh) / 2) continue; // (el asiento del jefe va al borde de su ruedo)
      if (z.lugares?.some((l) => !(o.id === 'acto_hito' && l.papel === 'hito') && Math.hypot(l.cx - cx, l.cy - cy) < l.r + Math.max(o.hw, o.hh) / 2)) continue;
      // la puerta (el punto de la salida) y el de entrada, libres y alcanzables
      if (sal) { const px = cx - ddx, py = cy - ddy, ex = Math.round(px), ey = Math.round(py + 3); if (ex < 0 || ey < 0 || ex >= W || ey >= H || !ok[ey * W + ex] || agua[ey * W + ex] || tocaAgua(ex, ey, 1, 1, 1)) continue; } // (25 dic: primero esto, que cuesta poco)
      if (montar && o.id === 'acto_hito') { let n = 0, m = 0; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { if (Math.hypot(x, y) > 5.5) continue; const X = Math.round(cx) + 8 + x, Y = Math.round(cy) + 8 + y; n++; if (X < 0 || Y < 0 || X >= W || Y >= H || z.bloq[Y * W + X] === 2 || z.bloq[Y * W + X] === 1 || !z.pisos[Math.floor(Y / 5) * z.tw + Math.floor(X / 5)]) m++; } if (m > n * 0.12) continue; }
      if (mirar && (encima(o, cx, cy, flojo ? 0 : 1) || monta(o, cx, cy, true) > (flojo ? 0.09 : 0.04) || (/^casa_/.test(o.id) && mojada(o, cx, cy) > (flojo ? 0.12 : 0)) || (sal && escondida(o, cx, cy) > 0.12) || cierra(o, cx, cy) || z.salidas.some((q) => q.obj && q.obj !== o && !q.piezas?.length && (() => { const r = regionPieza(q.obj!.id, q.obj!.v, q.obj!.cx, q.obj!.cy); return !!r && cx + cy > q.obj!.cx + q.obj!.cy && tapa(o, cx, cy, r) > r.x.length * 0.2; })()))) continue;
      // y que no corte el paso: lo que se alcanzaba se sigue alcanzando (salvo su huella)
      { const guard = new Map<number, number>(); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { const i = y * W + x; guard.set(i, z.bloq[i]); z.bloq[i] = 1; }
        const ok2 = alcanza(); let perdidas = 0; for (let i = 0; i < N; i++) if (ok[i] && !ok2[i] && !guard.has(i)) perdidas++;
        for (const [i, v] of guard) z.bloq[i] = v;
        if (perdidas > 0) continue; }
      dest = [cx, cy];
    }
    if (!dest) { for (const i of viejas) if (!agua[i] && z.bloq[i] === 0) z.bloq[i] = o.bloquea ? 1 : 3; continue; } // (sin sitio: se queda como estaba)
    o.cx = dest[0]; o.cy = dest[1]; movio = true;
    { const a = x0De(o), b = y0De(o), sueltas: number[] = []; for (const q of [...z.objetos]) { if (q === o || plano(q.id)) continue; const qa = x0De(q), qb = y0De(q); if (qa < a + o.hw && qa + q.hw > a && qb < b + o.hh && qb + q.hh > b) { sueltas.push(...celdasDe(q)); z.objetos.splice(z.objetos.indexOf(q), 1); } } if (sueltas.length) rehacer(sueltas, o); }
    for (const i of celdasDe(o)) if (z.bloq[i] !== 2) z.bloq[i] = o.bloquea ? 1 : 3;
    if (sal) {
      const ncx = dest[0] - ddx, ncy = dest[1] - ddy, ddx2 = ncx - sal.cx, ddy2 = ncy - sal.cy;
      const viejo = z.entradas['salida_' + sal.destino];
      for (const k of Object.keys(z.entradas)) { const e = z.entradas[k]; if (viejo && e[0] === viejo[0] && e[1] === viejo[1]) z.entradas[k] = [Math.round(e[0] + ddx2), Math.round(e[1] + ddy2)]; }
      sal.cx = ncx; sal.cy = ncy;
    }
    // (el hito lleva su explanada delante: se marca otra vez la del sitio nuevo como claro)
    if (o.id === 'acto_hito') { const lh = z.lugares?.find((l) => l.papel === 'hito'); if (lh) { lh.cx = o.cx; lh.cy = o.cy; } }
  }
  return movio;
}
/**
 * (entrega 10, Rick 22 nov 2026: "las paredes de roca de las minas y las cuevas se leen como pared") La roca viva. Va al final
 * de todo, con su propio azar, y solo cambia la roca y lo que la toca: no mueve ningún otro adorno ni el azar de lo de antes.
 * `__rocaVieja` lo apaga entero (las piezas de antes, a regla).
 *
 * En la mina: cada tramo de `cue_muro` (y la pared con veta) pasa a `roca_muro` (roca cortada a pico, ocho perfiles de cresta y
 * dos espejos, sin dos vecinos iguales; la veta guarda su mineral). La línea se rompe en planta: un tramo de cada tantos se mete
 * una celda en la roca (el entrante: la celda de piso que tapaba queda libre) y otros echan un saliente (`roca_muro_espolon`, de
 * 2 o 3 celdas de largo y 1 o 2 de fondo) que entra a la galería. El saliente solo va donde delante quedan 8 celdas o más de
 * galería (nunca en un túnel ni en un paso de una baldosa), 3 libres delante de él, lejos de salidas, campamentos, cofres, la
 * vía y el ruedo del jefe (13), sobre celdas sin nada; y si al final algo de lo que se alcanzaba deja de alcanzarse, el saliente
 * de al lado se va. El entrante no va en las puntas de un tramo (la esquina) ni donde algo está apoyado contra la roca. Al pie de
 * cada tramo, el talud (`roca_pie`, plano).
 *
 * En la cueva: los peñascos del contorno pasan a `roca_penasco` (roca natural: estratos, humedad, musgo o nieve, raíces y
 * goteras). La altura de los de atrás sale de un campo suave (la cresta sube y baja en picos, hombros y caídas) con cinco
 * escalones y tres caras por escalón, sin repetir la misma cara a menos de 4 celdas; los de adelante siguen bajos. Y el talud al
 * pie de la roca de atrás cada 2 a 4 celdas.
 */
/** Lo suelto alrededor de un monumento (monumentos.ts: colosos, el disco caído, campamentos): va al final, cuando ya nada lo
 *  mueve, y saca lo que tenga debajo (menos las salidas y las piezas del monumento). Capa 'monumento'. */
function asentarAtrio(z: Zona) {
  const pend = (z as any).atrioPend as [string, string, number, number][] | undefined; delete (z as any).atrioPend;
  if (!pend) return;
  // la avenida de la puerta (por la diagonal, 18 celdas, 9 de ancho) queda limpia de lo que bloquea: es la vista del monumento
  const av = (z as any).avenidaPend as [number, number] | undefined; delete (z as any).avenidaPend;
  if (av) pend.unshift(['__avenida', '', av[0], av[1]]);
  const W = z.W, fijos = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) fijos.add(s.obj); for (const o of s.piezas ?? []) fijos.add(o); }
  const caja = (cx: number, cy: number, hw: number, hh: number) => [Math.round(cx - (hw - 1) / 2), Math.round(cy - (hh - 1) / 2), hw, hh];
  const k = new Constructor(z); k.reserva = new Uint8Array(z.W * z.H); k.capa = 'monumento';
  for (const [id, v, cx, cy] of pend) {
    if (id === '__avenida') {
      const sacar = z.objetos.filter((o) => { if (fijos.has(o) || o.tag || o.id === 'acto_hito') return false; const du = (o.cx - cx + o.cy - cy) / 2, dv = Math.abs(o.cx - cx - (o.cy - cy)) / 2; if (o.bloquea && du > 0.5 && du < 18 && dv < 4.5 + Math.max(o.hw, o.hh) / 2) return true;
        // (y lo alto que tapa la vista del monumento desde la avenida, en una cuña que se abre: una ruina del borde delante del pórtico
        //  de Ysmeral tapaba a las plañideras. `__vistaTapada` lo deja. El hito del acto nunca: es el otro ancla del mundo y en 1 de
        //  cada 10 semillas caía en la cuña y se iba)
        const cj = (CAJAS_SPRITE as Record<string, number[]>)[`${o.id}|${o.v}`];
        return !(globalThis as any).__vistaTapada && !!cj && cj[3] > 70 && du > 2 && du < 26 && dv < 3 + du * 0.5; });
      for (const o of sacar) { z.objetos.splice(z.objetos.indexOf(o), 1); const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && (z.bloq[y * W + x] === 1 || z.bloq[y * W + x] === 3)) z.bloq[y * W + x] = 0; }
      continue;
    }
    const d = defPorId(id); if (!d) continue;
    const [hw, hh] = huellaDe(d, v), [x0, y0] = caja(cx, cy, hw, hh), m = d.plano ? 0 : 1;
    // lo que estaba debajo sale (lo plano debajo de otro plano, y lo que se para debajo de lo que se para)
    const fuera = z.objetos.filter((o) => { if (fijos.has(o) || o.capa === 'monumento') return false; const oPlano = !!defPorId(o.id)?.plano; if (m && oPlano) return false; const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); return a < x0 + hw + m && a + o.hw > x0 - m && b < y0 + hh + m && b + o.hh > y0 - m; });
    for (const o of fuera) { z.objetos.splice(z.objetos.indexOf(o), 1); const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && (z.bloq[y * W + x] === 1 || z.bloq[y * W + x] === 3)) z.bloq[y * W + x] = 0; }
    // lo que queda alrededor vuelve a marcar sus celdas (la limpieza de arriba no distingue de quién era cada una)
    if (fuera.length) for (const o of z.objetos) { if (/puente|rio_|arroyo/.test(o.id) || defPorId(o.id)?.plano) continue; const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); if (!fuera.some((q) => { const [c, e] = caja(q.cx, q.cy, q.hw, q.hh); return a < c + q.hw && a + o.hw > c && b < e + q.hh && b + o.hh > e; })) continue; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && z.bloq[y * W + x] === 0) z.bloq[y * W + x] = o.bloquea ? 1 : 3; }
    k.poner(d, cx, cy, v, true);
  }
  // (23 nov) nada montado sobre la obra: lo suelto cuyo dibujo queda 60 % dentro del de una pieza del monumento o de su marco (un
  // muerto encima de una estela, una mata sobre un pilar, una columna del tema metida en el coloso) sale. `desmontarFinal` va
  // antes que el atrio y no lo veía. Lo que tiene tag (salvo urnas y barriles), cofres, jefe, umbral y lo del muro se quedan.
  // `__montadosAtrio` lo deja como antes
  if ((globalThis as any).__montadosAtrio) return;
  const kj = (o: ObjZ) => { const c = CAJAS[o.id + '|' + o.v]; if (!c) return null; const sx = (o.cx - o.cy) * 16, sy = (o.cx + o.cy) * 8; return { x0: sx - c[2], y0: sy - c[3], x1: sx - c[2] + c[0], y1: sy - c[3] + c[1], a: c[0] * c[1] }; };
  const mon = z.objetos.filter((o) => PIEZA_MONUMENTO.test(o.id)).map(kj).filter((c): c is NonNullable<typeof c> => !!c);
  if (!mon.length) return;
  const suelto = (o: ObjZ) => !fijos.has(o) && !PIEZA_MONUMENTO.test(o.id) && !(o.tag && o.tag !== 'romper' && o.tag !== 'restos') && !['jefe', 'umbral', 'escondido', 'relleno', 'macizo', 'garganta'].includes(o.capa ?? '') && !MURO_TAPA.test(o.id) && !/^(acto_hito|puente|rio_|arroyo|sendero)/.test(o.id);
  const sale = z.objetos.filter((o) => { if (!suelto(o)) return false; const b = kj(o); if (!b) return false;
    return mon.some((a) => { const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return ix > 0 && iy > 0 && (ix * iy) / Math.min(a.a, b.a) >= 0.6; }); });
  for (const o of sale) { z.objetos.splice(z.objetos.indexOf(o), 1); if (!o.bloquea) continue; const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && z.bloq[y * W + x] === 1 && !(z.hueco && z.hueco[y * W + x])) z.bloq[y * W + x] = 0; }
  // los cofres y los pozos que quedaron dibujados detrás de la obra (no se veían) se mudan al punto más cercano donde se ven, sobre
  // piso que se alcanza y con todo el anillo libre; si no hay, se quedan
  const tapa = (b: NonNullable<ReturnType<typeof kj>>) => mon.some((a) => { const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return ix > 0 && iy > 0 && (ix * iy) / Math.min(a.a, b.a) >= 0.6; });
  const mudar = z.objetos.filter((o) => !fijos.has(o) && !PIEZA_MONUMENTO.test(o.id) && /^(cofre|com_pozo)/.test(o.id) && !!kj(o) && tapa(kj(o)!));
  if (!mudar.length) return;
  const libre = (i: number) => z.bloq[i] === 0 && !(z.hueco && z.hueco[i]) && !!z.pisos[Math.floor(Math.floor(i / W) / 5) * z.tw + Math.floor((i % W) / 5)];
  const vis = new Uint8Array(W * z.H); { const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0]; if (e0) { const i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]); const pila = [i0]; vis[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= z.H) continue; const j = Y * W + X; if (!vis[j] && z.bloq[j] !== 1 && z.bloq[j] !== 2) { vis[j] = 1; pila.push(j); } } } } }
  for (const o of mudar) {
    const [a0, b0] = caja(o.cx, o.cy, o.hw, o.hh);
    if (o.bloquea) for (let y = b0; y < b0 + o.hh; y++) for (let x = a0; x < a0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && z.bloq[y * W + x] === 1) z.bloq[y * W + x] = 0;
    let mejor: [number, number] | null = null, md = 1e9;
    for (let dy = -26; dy <= 26; dy++) for (let dx = -26; dx <= 26; dx++) {
      const d2 = dx * dx + dy * dy; if (d2 >= md || d2 > 676) continue;
      const cx = o.cx + dx, cy = o.cy + dy, [a, b] = caja(cx, cy, o.hw, o.hh); let ok = true;
      for (let y = b - 1; y <= b + o.hh && ok; y++) for (let x = a - 1; x <= a + o.hw && ok; x++) { if (x < 0 || y < 0 || x >= W || y >= z.H) { ok = false; break; } const i = y * W + x; if (!libre(i) || !vis[i]) ok = false; }
      if (!ok) continue;
      const sx = (cx - cy) * 16, sy = (cx + cy) * 8, c = CAJAS[o.id + '|' + o.v]; if (tapa({ x0: sx - c[2], y0: sy - c[3], x1: sx - c[2] + c[0], y1: sy - c[3] + c[1], a: c[0] * c[1] })) continue;
      if (z.objetos.some((q) => q !== o && Math.abs(q.cx - cx) < (q.hw + o.hw) / 2 + 1 && Math.abs(q.cy - cy) < (q.hh + o.hh) / 2 + 1)) continue;
      const yo = { x0: sx - c[2], y0: sy - c[3], x1: sx - c[2] + c[0], y1: sy - c[3] + c[1], a: c[0] * c[1] };
      if (z.objetos.some((q) => { if (q === o || MURO_TAPA.test(q.id) || defPorId(q.id)?.plano) return false; const b = kj(q); if (!b) return false; const ix = Math.min(yo.x1, b.x1) - Math.max(yo.x0, b.x0), iy = Math.min(yo.y1, b.y1) - Math.max(yo.y0, b.y0); return ix > 0 && iy > 0 && (ix * iy) / Math.min(yo.a, b.a) >= 0.5; })) continue;
      mejor = [cx, cy]; md = d2;
    }
    if (mejor) { o.cx = mejor[0]; o.cy = mejor[1]; }
    if (o.bloquea) { const [a, b] = caja(o.cx, o.cy, o.hw, o.hh); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H && z.bloq[y * W + x] === 0) z.bloq[y * W + x] = 1; }
  }
}
function rocaViva(z: Zona, def: DefZona) {
  const G = globalThis as any; if (G.__rocaVieja) return;
  const t = tematicaDe(def);
  if (def.tema === 'mina' && !G.__minaObra) { rocaMina(z); rocaCueva(z, 'm'); }
  else if (t.organica && z.hueco && def.tipo === 'mazmorra' && !def.casa) rocaCueva(z, typeof t.organica === 'string' ? 'h' : 'c');
  else return;
  // (tercera vuelta) nada repetido: lo suelto que no bloquea ni es de una escena (velas, huesos, herramientas) con la misma pieza y la
  // misma cara a menos de 3 celdas de otra igual se lee como copia y pega; la segunda sale
  if (!G.__repetidosRoca) {
    const vistos = new Map<string, ObjZ[]>(), fuera = new Set<ObjZ>();
    for (const o of z.objetos) {
      if (o.bloquea || o.tag || /^roca_/.test(o.id) || ['relato', 'jefe', 'escena', 'escondido', 'umbral', 'interactivo', 'horror'].includes(o.capa ?? '')) continue;
      const k = o.id + '|' + o.v, L = vistos.get(k) ?? []; vistos.set(k, L);
      if (L.some((q) => Math.hypot(q.cx - o.cx, q.cy - o.cy) < Math.max(3, (o.hw + o.hh) / 2 + 1.2))) fuera.add(o); else L.push(o);
    }
    if (fuera.size) z.objetos = z.objetos.filter((o) => !fuera.has(o));
  }
  // (tercera vuelta) el espejo del misterio que se riega en toda mazmorra: en la cueva y la mina quedaba metido entre los peñascos
  // de antes; con los macizos aclarados se veía parado solo en medio del piso, como una puerta negra. Se queda solo si tiene la
  // roca a mano (a dos celdas), como algo que alguien apoyó contra la pared
  if (G.__espejoSuelto) return;
  const W = z.W, piedra = new Uint8Array(W * z.H);
  for (const o of z.objetos) if (ES_TRAMO(o) || o.id === 'roca_muro_espolon') { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H) piedra[y * W + x] = 1; }
  const roca = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= z.H || !!piedra[y * W + x] || !!(z.hueco && z.hueco[y * W + x]) || !z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)];
  for (let k = z.objetos.length - 1; k >= 0; k--) {
    const o = z.objetos[k]; if (o.id !== 'mis_espejo' || o.capa !== 'riego') continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), cel: number[] = [];
    for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) cel.push(y * W + x);
    let junto = false;
    for (const i of cel) { const x = i % W, y = (i - x) / W; for (let dy = -2; dy <= 2 && !junto; dy++) for (let dx = -2; dx <= 2 && !junto; dx++) if (!cel.includes((y + dy) * W + x + dx) && roca(x + dx, y + dy)) junto = true; }
    if (junto) continue;
    z.objetos.splice(k, 1); if (o.bloquea) for (const i of cel) if (z.bloq[i] === 1) z.bloq[i] = 0;
  }
}
const ES_TRAMO = (o: ObjZ) => (o.id === 'cue_muro' || o.id === 'min_pared_veta' || o.id === 'roca_muro') && o.bloquea && ((o.hw === 5 && o.hh === 2) || (o.hw === 2 && o.hh === 5));
/**
 * (entrega 10) La línea de la roca de la mina, rota en planta. Va en `mazmorra` apenas se tiende la roca (antes de vestir nada: lo
 * que se apoya contra la roca después se apoya contra la línea nueva), con su propio azar (`rl`). Un tramo de cada tres o cuatro se
 * mete una celda en la roca (el entrante: la celda de piso que tapaba queda libre; nunca en la punta de una línea, donde dobla la
 * esquina, ni donde atrás hay piso) y otros echan un saliente (`roca_muro_espolon`, 2 o 3 de largo y 1 o 2 de fondo) que entra a la
 * galería: solo donde delante quedan 8 celdas de galería o más (nunca en un túnel ni en un paso de una baldosa), con 3 libres delante
 * del saliente, sin nada debajo (ni la vía) y lejos de la sala del jefe. Lo que no se sabe todavía (salidas, campamentos, que todo se
 * siga alcanzando) lo revisa `rocaMina` al final.
 */
// las celdas que el entrante y el entalle le quitan a la roca (el bolsillo). Al final `rocaMina` las deja ocupadas pero pisables
// (bloq 3): es el pie de la roca con su talud y su cascajo, se camina pero no es sitio de pelea ni de adornos que bloquean
const BOLSILLOS = new WeakMap<Zona, number[]>();
const CAVAR = new WeakMap<Zona, (() => void)[]>();
function lineaMina(z: Zona, reserva: Uint8Array | undefined, jefeC: [number, number] | null) {
  const W = z.W, H = z.H, rl = rng(z.semilla * 5281 + 73), bols: number[] = [], pend: (() => void)[] = [];
  BOLSILLOS.set(z, bols); CAVAR.set(z, pend);
  const ocupada = (i: number) => { const x = i % W, y = (i - x) / W; return z.objetos.some((q) => { if (ES_TRAMO(q)) return false; const [qx, qy] = caja(q); return x >= qx && x < qx + q.hw && y >= qy && y < qy + q.hh; }); };
  const enMapa = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const piso = (x: number, y: number) => enMapa(x, y) && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)];
  const caja = (o: ObjZ) => [Math.round(o.cx - (o.hw - 1) / 2), Math.round(o.cy - (o.hh - 1) / 2)];
  const tramos = z.objetos.filter(ES_TRAMO); if (!tramos.length) return;
  const todo = new Uint8Array(W * H), roca = new Uint8Array(W * H);
  for (const o of z.objetos) { const [x0, y0] = caja(o), es = ES_TRAMO(o); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (enMapa(x, y)) { if (es) roca[y * W + x]++; else todo[y * W + x] = 1; } }
  const libreDe = (x: number, y: number) => enMapa(x, y) && z.bloq[y * W + x] === 0 && !todo[y * W + x];
  const linea = new Map<string, ObjZ[]>();
  for (const o of tramos) { const [x0, y0] = caja(o), ejeY = o.hh === 5, k = ejeY ? 'y' + x0 : 'x' + y0; if (!linea.has(k)) linea.set(k, []); linea.get(k)!.push(o); }
  for (const k of [...linea.keys()].sort()) {
    const L = linea.get(k)!, ejeY = k[0] === 'y'; L.sort((a, b) => (ejeY ? a.cy - b.cy : a.cx - b.cx));
    let prevTipo = '';
    L.forEach((o, n) => {
      const [x0, y0] = caja(o), a0 = ejeY ? y0 : x0, c0 = ejeY ? x0 : y0;
      // (u a lo largo, c de frente: la roca está en c0 y c0 + 1; la galería empieza en c0 + 2)
      const C = (u: number, c: number): [number, number] => (ejeY ? [c, u] : [u, c]);
      const vec = (m: number) => m >= 0 && m < L.length && Math.abs((ejeY ? L[m].cy : L[m].cx) - (ejeY ? o.cy : o.cx)) === 5;
      const q = rl();
      let tipo = q < 0.34 && prevTipo !== 'entra' ? 'entra' : q < 0.56 ? 'sale' : 'nada';
      if (tipo === 'entra' && (globalThis as any).__sinEntrantes) tipo = 'nada';
      if (tipo === 'sale' && (globalThis as any).__sinSalientes) tipo = 'nada';
      if (tipo === 'entra') {
        // (tercera vuelta: también en la punta de una línea corta, si ahí el piso sigue y no dobla la esquina: la esquina deja su
        //  muro encima de la fila de adelante y eso lo frena la cuenta de `roca` de abajo)
        const abre = (u: number) => { const [x, y] = C(u, c0 + 1); return enMapa(x, y) && piso(x, y) && !roca[y * W + x]; };
        let puede = (vec(n - 1) || abre(a0 - 1)) && (vec(n + 1) || abre(a0 + 5));
        for (let u = a0; u < a0 + 5 && puede; u++) { const [bx, by] = C(u, c0 - 1); if (!enMapa(bx, by) || piso(bx, by) || roca[by * W + bx] || todo[by * W + bx]) puede = false; }
        for (let u = a0; u < a0 + 5 && puede; u++) { const [x, y] = C(u, c0 + 1); if (roca[y * W + x] !== 1 || todo[y * W + x] || (reserva && reserva[y * W + x] && z.bloq[y * W + x] !== 1)) puede = false; }
        if (!puede) tipo = 'sale';
        else {
          // (tercera vuelta: se decide aquí pero se cava al final, en `rocaMina`: así todo lo que se arma en el medio, campamentos,
          //  paredes, trampas, sale igual que sin el entrante y la arena no se mueve por el azar de lo de después)
          const fr: number[] = [], at: number[] = [];
          for (let u = a0; u < a0 + 5; u++) { const [x, y] = C(u, c0 + 1), [bx, by] = C(u, c0 - 1); fr.push(y * W + x); at.push(by * W + bx); roca[by * W + bx]++; }
          pend.push(() => {
            if (fr.some((i) => z.bloq[i] !== 1) || at.some((i) => z.bloq[i] === 1 || ocupada(i))) return;
            if (ejeY) o.cx -= 1; else o.cy -= 1;
            o.dato = { ...(o.dato ?? {}), entra: 1 };
            for (const i of fr) { z.bloq[i] = 0; bols.push(i); }
            for (const i of at) z.bloq[i] = 1;
          });
        }
      }
      if (tipo === 'sale') {
        const la = rl() < 0.55 ? 2 : 3, fo = rl() < 0.7 ? 1 : 2, s0 = a0 + Math.floor(rl() * (6 - la)), celdas: number[] = [];
        let puede = !jefeC || Math.hypot(...C(s0 + la / 2, c0 + 2).map((v, i) => v - jefeC[i]) as [number, number]) > 15;
        for (let u = s0; u < s0 + la && puede; u++) {
          for (let c = c0 + 2; c < c0 + 2 + fo && puede; c++) { const [x, y] = C(u, c), i = y * W + x; if (!piso(x, y) || !libreDe(x, y) || roca[i] || (reserva && reserva[i])) puede = false; else celdas.push(i); }
          let hondo = 0; for (let c = c0 + 2; c < c0 + 2 + 12; c++) { const [x, y] = C(u, c); if (!enMapa(x, y) || z.bloq[y * W + x] === 1) break; hondo++; } if (hondo < 10 + fo) puede = false;
          for (let c = c0 + 2 + fo; c < c0 + 5 + fo && puede; c++) for (const du of [-1, 0, 1]) { const [x, y] = C(u + du, c); if (!libreDe(x, y)) puede = false; }
        }
        for (const u of [s0 - 1, s0 + la]) for (let c = c0 + 2; c < c0 + 2 + fo && puede; c++) { const [x, y] = C(u, c); if (enMapa(x, y) && z.bloq[y * W + x] === 1 && !roca[y * W + x]) puede = false; }
        if (puede) {
          const [cx, cy] = C(s0 + (la - 1) / 2, c0 + 2 + (fo - 1) / 2);
          z.objetos.push({ id: 'roca_muro_espolon', v: `e${la}${fo}_${1 + Math.floor(rl() * 2)}${ejeY ? '_y' : ''}`, cx, cy, hw: ejeY ? fo : la, hh: ejeY ? la : fo, bloquea: true, capa: 'roca' });
          for (const i of celdas) { z.bloq[i] = 1; todo[i] = 1; }
        } else tipo = 'nada';
      }
      // el entalle: el medio del tramo (tres celdas) se mete una celda en la roca aunque las puntas sigan (la pieza `n` lo dibuja)
      if (tipo === 'nada' && o.id !== 'min_pared_veta' && !(globalThis as any).__sinEntalles && rl() < 0.85) {
        let puede = true; const celdas: number[] = [];
        for (let u = a0 + 1; u < a0 + 4 && puede; u++) { const [x, y] = C(u, c0 + 1), i = y * W + x; if (roca[i] !== 1 || todo[i] || (reserva && reserva[i] && z.bloq[i] !== 1)) puede = false; else celdas.push(i); }
        if (puede) { pend.push(() => { if (celdas.some((i) => z.bloq[i] !== 1)) return; for (const i of celdas) { z.bloq[i] = 0; bols.push(i); } o.dato = { ...(o.dato ?? {}), entalle: 1 }; }); tipo = 'entalle'; }
      }
      prevTipo = tipo;
    });
  }
}
/**
 * (entrega 10) Lo de la roca de la mina que va al final: la cara de cada tramo (`roca_muro`: la veta guarda su mineral, los demás
 * sin repetir la cara del de al lado), el talud al pie (`roca_pie`, plano) y la revisión de los salientes de `lineaMina`: el que
 * quedó a menos de 7 de una salida, a 6 de una entrada, a 6,5 de un campamento o a 13 del jefe se va, y si algo de lo que se
 * alcanza sin salientes deja de alcanzarse, el saliente de al lado también.
 */
function rocaMina(z: Zona) {
  const W = z.W, H = z.H, rr = rng(z.semilla * 5281 + 71);
  const enMapa = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const caja = (o: ObjZ) => [Math.round(o.cx - (o.hw - 1) / 2), Math.round(o.cy - (o.hh - 1) / 2)];
  for (const f of CAVAR.get(z) ?? []) f();
  const tramos = z.objetos.filter(ES_TRAMO); if (!tramos.length) return;
  const linea = new Map<string, ObjZ[]>();
  for (const o of tramos) { const [x0, y0] = caja(o), ejeY = o.hh === 5, k = ejeY ? 'y' + x0 : 'x' + (y0 + (o.id === 'roca_muro' ? 0 : 0)); if (!linea.has(k)) linea.set(k, []); linea.get(k)!.push(o); }
  const NORMAL = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10'], VETA: Record<string, string> = { oro: 'ov', hierro: 'hv', sangre: 'sv' };
  const pies: ObjZ[] = [];
  // (tercera vuelta) el tramo con piso detrás (el muro entre dos salas: desde la de atrás se ve de frente y tapaba media sala) va bajo
  const pisoEn = (x: number, y: number) => enMapa(x, y) && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] && z.bloq[y * W + x] !== 1;
  // (también con un hueco de roca de por medio: la sala de atrás queda arriba en pantalla y el paredón de la de adelante la tapaba)
  const detras = (o: ObjZ) => { const [x0, y0] = caja(o), ejeY = o.hh === 5; let n = 0; for (let u = 0; u < 5; u++) { let hay = false; for (let k = 1; k <= 9 && !hay; k++) hay = ejeY ? pisoEn(x0 - k, y0 + u) || pisoEn(x0 - k, y0 + u - k) : pisoEn(x0 + u, y0 - k) || pisoEn(x0 + u - k, y0 - k); if (hay) n++; } return n >= 3; };
  // (por eje, en orden a lo largo: así la cara de al lado se ve aunque un entrante esté una celda corrido)
  const porEje = (ejeY: boolean) => tramos.filter((o) => (o.hh === 5) === ejeY).sort((a, b) => (ejeY ? a.cx - b.cx || a.cy - b.cy : a.cy - b.cy || a.cx - b.cx));
  for (const ejeY of [false, true]) {
    let prev: ObjZ | null = null;
    for (const o of porEje(ejeY)) {
      let v: string;
      if (o.id === 'min_pared_veta') v = VETA[o.v.replace(/_y$/, '')] + (1 + Math.floor(rr() * 2));
      else if (o.dato?.entalle) v = (detras(o) && !(globalThis as any).__tramosAltos ? 'q' : 'n') + (1 + Math.floor(rr() * 4));
      else if (detras(o) && !(globalThis as any).__tramosAltos) v = 'b' + (1 + Math.floor(rr() * 6));
      else { const ops = NORMAL.filter((q) => !prev || Math.abs(prev.cx - o.cx) + Math.abs(prev.cy - o.cy) > 6 || q + (ejeY ? '_y' : '') !== prev.v); v = ops[Math.floor(rr() * ops.length)]; }
      o.id = 'roca_muro'; o.v = v + (ejeY ? '_y' : ''); prev = o;
      pies.push({ id: 'roca_pie', v: 'm' + (1 + Math.floor(rr() * 4)) + (ejeY ? '_y' : ''), cx: ejeY ? o.cx + 1 : o.cx, cy: ejeY ? o.cy : o.cy + 1, hw: o.hw, hh: o.hh, bloquea: false, capa: 'roca' });
    }
  }
  // los salientes que estorban
  const pisable = (i: number) => z.bloq[i] === 0 || z.bloq[i] === 3;
  const celdasDe = (o: ObjZ) => { const [x0, y0] = caja(o), out: number[] = []; for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (enMapa(x, y)) out.push(y * W + x); return out; };
  const quitar = (o: ObjZ) => { for (const i of celdasDe(o)) if (z.bloq[i] === 1) z.bloq[i] = 0; z.objetos.splice(z.objetos.indexOf(o), 1); };
  // las celdas de delante del saliente que su dibujo tapa (más cerca de la cámara que su punta de atrás, menos que la de adelante)
  const tapaEspolon = (o: ObjZ) => { const [x0, y0] = caja(o), fondo = x0 + o.hw - 1 + y0 + o.hh - 1, out: number[] = [];
    for (let y = y0 - 1; y <= y0 + o.hh + 1; y++) for (let x = x0 - 1; x <= x0 + o.hw + 1; x++) { const dentro = x >= x0 && x < x0 + o.hw && y >= y0 && y < y0 + o.hh; if (!dentro && enMapa(x, y) && (x >= x0 + o.hw || y >= y0 + o.hh) && x + y < fondo) out.push(y * W + x); }
    return out; };
  const cerca: [number, number, number][] = [];
  for (const s of z.salidas) cerca.push([s.cx, s.cy, 7]);
  for (const e of Object.values(z.entradas)) cerca.push([e[0], e[1], 6]);
  for (const sp of z.spawns) cerca.push([sp.cx, sp.cy, sp.tipo === 'jefe' ? 13 : 6.5]);
  let esp = z.objetos.filter((o) => o.id === 'roca_muro_espolon');
  for (const o of esp) if (cerca.some(([a, b, d]) => Math.hypot(a - o.cx, b - o.cy) < d)) quitar(o);
  // (tercera vuelta) el saliente no se ordena en franjas (es corto): su punta de adelante lo pinta encima de lo que tiene pegado
  // delante en la celda de al lado de la punta de atrás (un cofre quedaba medio tapado, t1015). Con algo así delante, se va
  for (const o of z.objetos.filter((q) => q.id === 'roca_muro_espolon')) {
    if ((globalThis as any).__espolonTapa) break;
    const ocupa = new Set<number>(); for (const q of z.objetos) if (q !== o && !/^roca_/.test(q.id) && q.capa !== 'roca') for (const i of celdasDe(q)) ocupa.add(i);
    if (tapaEspolon(o).some((i) => ocupa.has(i))) quitar(o);
  }
  esp = z.objetos.filter((o) => o.id === 'roca_muro_espolon');
  const alcanza = () => { const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0], vis = new Uint8Array(W * H); if (!e0) return vis; const i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]); if (!pisable(i0)) return vis; const pila = [i0]; vis[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (!enMapa(X, Y)) continue; const j = Y * W + X; if (!vis[j] && pisable(j)) { vis[j] = 1; pila.push(j); } } } return vis; };
  if (esp.length) {
    const guard = esp.map((o) => celdasDe(o).map((i) => [i, z.bloq[i]] as [number, number]));
    for (const g of guard) for (const [i] of g) z.bloq[i] = 0;
    const sin = alcanza();
    guard.forEach((g) => { for (const [i, b] of g) z.bloq[i] = b; });
    for (let vuelta = 0; vuelta < 5 && esp.length; vuelta++) {
      const con = alcanza(), perdidas: number[] = [];
      for (let i = 0; i < W * H; i++) if (sin[i] && !con[i] && pisable(i)) perdidas.push(i);
      if (!perdidas.length) break;
      for (let k = esp.length - 1; k >= 0; k--) if (perdidas.some((i) => Math.hypot((i % W) - esp[k].cx, Math.floor(i / W) - esp[k].cy) < 6)) { quitar(esp[k]); esp.splice(k, 1); }
    }
  }
  // (tercera vuelta) lo suelto que se cayó de la roca: en cada entrante y entalle y al pie de cada saliente, una piedra suelta, unos
  // huesos o las herramientas de alguien (no bloquean). Y el frente de la galería (los bordes de adelante, hacia la cámara, que
  // quedaban cortados a regla contra lo negro) lleva roca baja de la misma mina, afuera del piso: no tapa la pelea ni cierra paso
  {
    const ocup = new Uint8Array(W * H);
    for (const o of [...z.objetos, ...pies]) if (o.id !== 'roca_pie') for (const i of celdasDe(o)) ocup[i] = 1;
    const piso = (x: number, y: number) => enMapa(x, y) && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)];
    const libre = (x: number, y: number) => { for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const X = x + dx, Y = y + dy, i = Y * W + X; if (!piso(X, Y) || z.bloq[i] !== 0 || ocup[i]) return false; } return !cerca.some(([a, b, d]) => Math.hypot(a - x - 0.5, b - y - 0.5) < Math.min(d, 5)); };
    const cajaS = (id: string, v: string, cx: number, cy: number): [number, number, number, number] | null => { const k = CAJAS[id + '|' + v] ?? CAJAS_DECO[id + '|' + v]; if (!k) return null; const sx = (cx - cy) * 16, sy = (cx + cy) * 8; return [sx - k[2], sy - k[3], sx - k[2] + k[0], sy - k[3] + k[1]]; };
    const cajasHay: [number, number, number, number][] = [];
    for (const q of z.objetos) { if (/^roca_/.test(q.id) || q.capa === 'relleno') continue; const k = cajaS(q.id, q.v ?? '', q.cx, q.cy); if (k) cajasHay.push(k); }
    const SUELTO: [string, string[]][] = [['cue_escombros', ['suelto', 'monton']], ['cue_escombros', ['suelto']], ['cue_huesos', ['pequeno', 'grande']], ['min_herramientas', ['tiradas', 'apoyadas']]];
    const poner = (cand: [number, number][]) => {
      for (let k = cand.length - 1; k > 0; k--) { const q = Math.floor(rr() * (k + 1)); [cand[k], cand[q]] = [cand[q], cand[k]]; }
      const [id, vs] = SUELTO[Math.floor(rr() * SUELTO.length)], v = vs[Math.floor(rr() * vs.length)];
      // (nada montado: su dibujo no pisa el de nada de lo que ya está, tampoco lo de la pared, que tiene el dibujo más grande que la huella)
      const c = cand.find(([x, y]) => { if (!libre(x, y) || z.objetos.some((q) => q.id === id && q.v === v && Math.hypot(q.cx - x - 0.5, q.cy - y - 0.5) < 4)) return false; const k = cajaS(id, v, x + 0.5, y + 0.5); return !k || !cajasHay.some((q) => { const ix = Math.min(k[2], q[2]) - Math.max(k[0], q[0]), iy = Math.min(k[3], q[3]) - Math.max(k[1], q[1]); return ix > 0 && iy > 0 && (ix * iy) / Math.min((k[2] - k[0]) * (k[3] - k[1]), (q[2] - q[0]) * (q[3] - q[1])) > 0.3; }); });
      if (!c) return;
      const o: ObjZ = { id, v, cx: c[0] + 0.5, cy: c[1] + 0.5, hw: 2, hh: 2, bloquea: false, capa: 'roca' };
      { const k = cajaS(id, v, o.cx, o.cy); if (k) cajasHay.push(k); }
      z.objetos.push(o); for (const i of celdasDe(o)) ocup[i] = 1;
    };
    if (!(globalThis as any).__rocaSinSuelto) {
      for (const o of tramos) {
        const hueco = o.dato?.entra || o.dato?.entalle;
        if (rr() > (hueco ? 0.9 : 0.5)) continue;
        const [x0, y0] = caja(o), ejeY = o.hh === 5, fr0 = (ejeY ? x0 : y0) + (o.dato?.entalle ? 1 : 2), a0 = ejeY ? y0 : x0, cand: [number, number][] = [];
        for (let u = a0 - 1; u <= a0 + 4; u++) for (let c = fr0; c <= fr0 + 2; c++) cand.push(ejeY ? [c, u] : [u, c]);
        poner(cand);
      }
      for (const e of z.objetos.filter((q) => q.id === 'roca_muro_espolon')) {
        if (rr() > 0.75) continue;
        const [x0, y0] = caja(e), cand: [number, number][] = [], tapa = new Set(tapaEspolon(e));
        for (let y = y0 - 2; y <= y0 + e.hh; y++) for (let x = x0 - 2; x <= x0 + e.hw; x++) if ((x < x0 || y < y0 || x >= x0 + e.hw || y >= y0 + e.hh) && ![0, 1, W, W + 1].some((d) => tapa.has(y * W + x + d))) cand.push([x, y]);
        poner(cand);
      }
    }
    if (!(globalThis as any).__frenteCortado) {
      const { tw, th } = z, P = (bx: number, by: number) => bx >= 0 && by >= 0 && bx < tw && by < th && !!z.pisos[by * tw + bx];
      const cerca2 = (x: number, y: number) => z.objetos.some((q) => Math.abs(q.cx - x) < 1.6 && Math.abs(q.cy - y) < 1.6 && !/roca_pie/.test(q.id));
      for (let by = 0; by < th; by++) for (let bx = 0; bx < tw; bx++) {
        if (!P(bx, by)) continue;
        for (const [dx, dy, dir] of [[1, 0, 4], [0, 1, 6]] as [number, number, number][]) {
          if (P(bx + dx, by + dy)) continue;
          for (let t = 0.5 + rr() * 1.2; t < 5; t += 2.2 + rr() * 1.1) {
            const cx = dx ? bx * 5 + 5 + 0.5 : bx * 5 + t, cy = dx ? by * 5 + t : by * 5 + 5 + 0.5;
            if (!enMapa(Math.floor(cx), Math.floor(cy)) || piso(Math.floor(cx), Math.floor(cy)) || cerca2(cx, cy) || z.salidas.some((q) => Math.hypot(q.cx - cx, q.cy - cy) < 4.5)) continue;
            z.objetos.push({ id: 'roca_penasco', v: `m_b${1 + Math.floor(rr() * 3)}_${dir}`, cx, cy, hw: 2, hh: 2, bloquea: false, capa: 'roca' });
          }
        }
      }
    }
  }
  z.objetos.push(...pies);
  if (!(globalThis as any).__bolsilloLibre) for (const i of BOLSILLOS.get(z) ?? []) if (z.bloq[i] === 0) z.bloq[i] = 3;
}
function rocaCueva(z: Zona, fam: 'c' | 'h' | 'm') {
  const W = z.W, H = z.H, rc = rng(z.semilla * 6029 + 37), campo = ruido2(rc, W, H, 7);
  const id = fam === 'c' ? 'cue_penasco' : 'bor_risco', pre = fam === 'h' ? 'nieve_' : fam === 'm' ? 'paramo_' : '';
  // (segunda vuelta: la primera dejaba un bosque de columnas. Ahora macizos anchos que se funden: de los peñascos del contorno queda
  //  uno cada 2,4 celdas o más (lo bajo cada 2), el resto sale (no bloquean: la roca la pone `hueco` o `bloq`). Cada uno mira al piso
  //  que tiene cerca (ocho rumbos) y solo es alto si la roca le queda atrás (norte u oeste, contra lo negro); adelante y a los
  //  costados va bajo)
  const contorno = z.objetos.filter((o) => o.id === id && o.hw === 2 && o.hh === 2 && o.v.startsWith(pre) && /^(alta|media|baja)/.test(o.v.slice(pre.length)));
  contorno.sort((a, b) => a.cy - b.cy || a.cx - b.cx);
  const piso = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && (z.bloq[y * W + x] === 0 || z.bloq[y * W + x] === 3) && !(z.hueco && z.hueco[y * W + x]);
  const puestos: { x: number; y: number; v: string; bajo: boolean }[] = [], fuera = new Set<ObjZ>();
  for (const o of contorno) {
    const X = Math.round(o.cx), Y = Math.round(o.cy);
    let nx = 0, ny = 0, hay = 0;
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { if (!dx && !dy) continue; if (piso(X + dx, Y + dy)) { const d = Math.hypot(dx, dy); nx += dx / d / d; ny += dy / d / d; hay++; } }
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const atras = hay ? (nx + ny) / Math.SQRT2 : 0.5, talla = o.v.slice(pre.length);
    const q = campo[Math.min(H - 1, Math.max(0, Y)) * W + Math.min(W - 1, Math.max(0, X))] + (rc() - 0.5) * 0.2 - (fam === 'm' ? 0.15 : 0) - (o.capa === 'relleno' ? 0.2 : 0);
    // (tercera vuelta) con piso detrás en diagonal (hacia arriba en pantalla: la roca queda delante de una sala y la tapaba) va baja
    let trasPiso = false; if (!(globalThis as any).__frenteAlto) for (let s2 = 2; s2 <= 7 && !trasPiso; s2++) trasPiso = piso(X - s2, Y - s2);
    const clase = trasPiso || talla.startsWith('baja') || atras < -0.15 ? 'b' : atras < 0.35 ? (q > 0.5 ? 'm' : 'b') : q > (fam === 'm' ? 0.55 : 0.42) ? 'a' : 'm';
    const bajo = clase === 'b', lejos = bajo ? 2 : 2.4;
    // (lo que está sobre una celda de piso, como las piedras de la orilla de los túneles que bloquean su celda, no sale: se queda)
    const sobrePiso = !!z.pisos[Math.floor(Y / 5) * z.tw + Math.floor(X / 5)] && !(z.hueco && z.hueco[Y * W + X]);
    if (!sobrePiso && puestos.some((p) => Math.hypot(p.x - o.cx, p.y - o.cy) < lejos * (p.bajo && !bajo ? 0.8 : 1))) { fuera.add(o); continue; }
    const dir = hay ? (Math.round(Math.atan2(ny, nx) / (Math.PI / 4)) + 8) % 8 : 1;
    const cerca = puestos.filter((p) => Math.hypot(p.x - o.cx, p.y - o.cy) < 5).map((p) => p.v.slice(0, 2));
    const ops = ['1', '2', '3'].map((n) => clase + n).filter((v) => !cerca.includes(v));
    const cv = ops.length ? ops[Math.floor(rc() * ops.length)] : clase + (1 + Math.floor(rc() * 3));
    o.id = 'roca_penasco'; o.v = `${fam}_${cv}_${dir}`; puestos.push({ x: o.cx, y: o.cy, v: cv, bajo });
  }
  if (fuera.size) z.objetos = z.objetos.filter((o) => !fuera.has(o));
  // el talud: al pie de la roca de atrás (la que se ve de frente), cada 2 a 4 celdas
  if (!z.hueco) return;
  const hueco = z.hueco, pies: ObjZ[] = [], vs = fam === 'h' ? ['h1', 'h2', 'h3'] : ['c1', 'c2', 'c3', 'c4'];
  const lejos = (x: number, y: number) => z.salidas.every((s) => Math.hypot(s.cx - x, s.cy - y) > 4) && Object.values(z.entradas).every((e) => Math.hypot(e[0] - x, e[1] - y) > 3);
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const i = y * W + x; if (hueco[i] || !(z.bloq[i] === 0 || z.bloq[i] === 3)) continue;
    if (!(hueco[i - 1] || hueco[i - W] || hueco[i - W - 1])) continue;
    if (!lejos(x, y) || pies.some((p) => Math.abs(p.cx - x) + Math.abs(p.cy - y) < 2.5 + rc() * 2)) continue;
    pies.push({ id: 'roca_pie', v: vs[Math.floor(rc() * vs.length)], cx: x, cy: y, hw: 2, hh: 2, bloquea: false, capa: 'roca' });
  }
  z.objetos.push(...pies);
}
/**
 * (entrega 6) Las vías alumbradas. En las minas los túneles iban pelados (la orilla de piedra y los rieles por el medio: las
 * minas quedaban en 23 a 29 adornos por pantalla, la obra en 39). La mina es un lugar de trabajo: a la orilla de la vía, cada
 * 8 a 11 celdas, un farol de mina en su poste (uno de cada cinco apagado, alguno sobre una roca) donde había una piedra de la
 * orilla (en su celda de atrás: las otras tres de la piedra quedan libres, el túnel se ensancha apenas y no cambia la arena), y
 * alumbra el camino. Azar propio. `__viasOscuras` lo apaga.
 */
function alumbrarVias(z: Zona, def: DefZona) {
  if ((globalThis as any).__viasOscuras || def.tema !== 'mina') return;
  const rv = rng(z.semilla * 7349 + 11), W = z.W;
  // (las piedras de la orilla de los túneles: las de `orillaTunel`, sin capa; las del relleno no)
  const orilla = z.objetos.filter((o) => o.id === 'bor_risco' && !o.capa && /^paramo_baja/.test(o.v));
  orilla.sort((a, b) => a.cx + a.cy - b.cx - b.cy || a.cx - b.cx);
  const ocup = new Uint8Array(W * z.H), celdas = (o: ObjZ) => { const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2), out: number[] = []; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < z.H) out.push(y * W + x); return out; };
  for (const o of z.objetos) if (o.bloquea) for (const i of celdas(o)) ocup[i]++;
  const puestos: ObjZ[] = [];
  for (const o of orilla) {
    const lejos = 8 + rv() * 3;
    if (puestos.some((q) => Math.hypot(q.cx - o.cx, q.cy - o.cy) < lejos)) continue;
    const antes = celdas(o);
    o.id = 'min_linterna'; o.v = rv() < 0.2 ? 'apagada' : rv() < 0.25 ? 'roca' : 'poste'; o.capa = 'via'; o.cx = Math.round(o.cx - (o.hw - 1) / 2); o.cy = Math.round(o.cy - (o.hh - 1) / 2); o.hw = o.hh = 1;
    const queda = o.cy * W + o.cx;
    for (const i of antes) if (i !== queda && !--ocup[i] && z.bloq[i] === 1 && !(z.hueco && z.hueco[i])) z.bloq[i] = 0;
    puestos.push(o);
  }
  // y en las galerías (las minas sin túneles, como las Galerías de Velmora o los Socavones, iban en 23): un farol en su poste al
  // pie del muro de atrás cada 9 a 12 celdas, como lo que cuelga de la pared (no bloquea: se pasa por delante), lejos de las
  // salidas, de otros fuegos y del ruedo del jefe
  const tapa = new Uint8Array(W * z.H); for (const o of z.objetos) if (!defPorId(o.id)?.plano) for (const i of celdas(o)) tapa[i] = 1;
  const fuegos = z.objetos.filter((o) => /linterna|antorcha|brasero|vela|farol|horno|fogata/.test(o.id)).map((o) => [o.cx, o.cy]);
  const jefes = z.spawns.filter((q) => q.tipo === 'jefe'), M = (i: number) => z.bloq[i] === 1;
  let n = 0;
  for (let y = 2; y < z.H - 2 && n < 14; y++) for (let x = 2; x < W - 2 && n < 14; x++) {
    const i = y * W + x; if (z.bloq[i] !== 0 || tapa[i] || (z.claros && z.claros[i]) || (z.hueco && z.hueco[i])) continue;
    const norte = M(i - W) && M(i - W - 1) && M(i - W + 1) && !M(i - 1) && !M(i + 1), oeste = M(i - 1) && M(i - 1 - W) && M(i - 1 + W) && !M(i - W) && !M(i + W);
    if (!norte && !oeste) continue;
    if (z.bloq[i + 1] !== 0 || z.bloq[i + W] !== 0) continue; // (con paso delante)
    // (entrega 8: y con paso ancho: con la roca de dos celdas de la galería, un farol en la boca de un paso de una celda la cerraba
    //  para la cuenta estricta, que cuenta lo ocupado como muro; ahora el cuadro de 3 x 3 de delante tiene que estar libre)
    { let ancho = true; for (let dy = 0; dy <= 2 && ancho; dy++) for (let dx = 0; dx <= 2 && ancho; dx++) if ((dx || dy) && z.bloq[i + dy * W + dx] !== 0) ancho = false; if (!ancho) continue; }
    if (z.salidas.some((s) => Math.hypot(s.cx - x, s.cy - y) < 5) || jefes.some((q) => Math.hypot(q.cx - x, q.cy - y) < 12)) continue;
    const lejos = 9 + rv() * 3;
    if (fuegos.some(([a, b]) => Math.hypot(a - x, b - y) < 5) || puestos.some((q) => Math.hypot(q.cx - x, q.cy - y) < lejos)) continue;
    const o: ObjZ = { id: 'min_linterna', v: rv() < 0.15 ? 'apagada' : 'poste', cx: x, cy: y, hw: 1, hh: 1, bloquea: false, capa: 'pared' } as ObjZ;
    z.objetos.push(o); puestos.push(o); tapa[i] = 1; if (!z.bloq[i]) z.bloq[i] = 3; n++;
  }
}
const CAJAS_DECO = CAJAS_DECO_J as unknown as Record<string, [number, number, number, number]>;
/** (23 dic 2026) La columna de fuego verde chillón no es de la tierra de la Brasa: la misma pieza, con su fuego. Sin azar. `__columnaVerde` la deja. */
/** (25 dic 2026) La escalera de subir es de la piedra de cada acto (en el hielo y en la arena salía la misma caja gris) y las cabañas de los Picos y el Glaciar llevan su nieve. Sin azar: cambia el dibujo, no la planta. */
const ESCALERA_ACTO: Record<string, string> = { a2: 'desierto', a3: 'selva', a4: 'nieve', a5: 'infierno', a6: 'ahogada', a7: 'celestial' };
/** Y lo mismo el derrumbe que llena los huecos de las mazmorras (el sillar gris con musgo salía en el templo de oro y en la fragua: `catalogo/escombros_tierra.ts`) y lo que cuelga de la pared, que traía pegado su
 *  propio lienzo de ladrillo (`obr_*`: la placa va clavada en el muro de la zona; en las cuevas, que no tienen muro, entre dos estacas). `__piedraUnica` vuelve a lo de antes. */
function piedraDeSuTierra(z: Zona, def: DefZona) {
  if ((globalThis as any).__piedraUnica) return; const e = ESCALERA_ACTO[def.id.slice(0, 2)], cueva = !!tematicaDe(def).organica, mina = def.tema === 'mina';
  // (las estatuas eran una sola por tierra y un muñeco: ahora son cuatro cuerpos de piedra, `catalogo/pedestales.ts` y b3d/empacar_estatuas.py; la que llora sangre es de la piedra de cada mundo. `__estatuasViejas`)
  const tierra = e ?? (/cement|cripta|abadia|cata|pozo/.test(def.id) ? 'cementerio' : 'paramo'), estatuas = !(globalThis as any).__estatuasViejas, sitio = (o: ObjZ, n: number) => Math.abs(Math.round(o.cx * 5 + o.cy * 3)) % n;
  const familia = (o: ObjZ) => (o.id === 'muro_obra' ? 'obra_' + o.v.split('_')[0] : o.id), muros = z.objetos.filter((o) => (o.hw >= 4 && o.hh <= 2 || o.hh >= 4 && o.hw <= 2) && CON_PILAR.has(familia(o)));
  const muroDe = (o: ObjZ) => { let f = '', d = 2.6; for (const m of muros) { const q = Math.max(Math.abs(m.cx - o.cx) - m.hw / 2, Math.abs(m.cy - o.cy) - m.hh / 2); if (q < d) { d = q; f = familia(m); } } return f; };
  for (const o of z.objetos) {
    if (o.id === 'dec_hito' && estatuas && o.v?.endsWith('_estatua')) { o.v = (e ?? o.v.slice(0, -8)) + '_' + 'abc'[sitio(o, 3)]; o.id = 'tie_estatua'; continue; } // (la del acto, no la del estilo de la obra: en el Vientre salía un demonio de la fragua)
    if (o.id === 'mis_estatua_doliente' && estatuas) { o.id = 'tie_estatua'; o.v = tierra + '_d'; continue; }
    // (el contrafuerte eran cajas apiladas: va el pilar del muro que tiene al lado, entero, roto o con remate; el derrumbe eran bolas en el aire)
    if (o.id === 'dec_muro' && !o.tag) {
      const est = o.v.slice(0, o.v.lastIndexOf('_')), n = sitio(o, 10); if (o.v.endsWith('_derrumbe')) { o.id = 'tie_escombros'; o.v = (e ?? est) + '_' + PIES_MURO[n % 4]; continue; }
      if (o.v.endsWith('_contrafuerte')) { const f = muroDe(o); if (f) { o.id = 'muro_pilar'; o.v = f + (n < 5 ? '_roto' : n < 7 ? '_remate' : ''); o.capa = 'pilar'; } else if (o.capa === 'relleno') { o.id = 'dec_ruina'; o.v = (e ?? est) + '_columnas'; } else { o.id = 'muro_pilar'; o.v = 'obra_' + (e ?? est) + '_roto'; o.capa = 'pilar'; } continue; }
    }
    if (o.id === 'muro_obra' && o.capa === 'relleno' && /^(infierno|nieve)_roto/.test(o.v)) { o.id = 'dec_ruina'; o.v = o.v.split('_')[0] + '_muro'; continue; } // (la barra amarilla y los puntitos de la fragua y del túmulo)
    if (e && o.id === 'com_escalera_subida') { o.id = 'esc_subida'; o.v = e; } else if (def.tema === 'nieve' && o.id === 'casa_piedra') o.id = 'casa_nevada';
    else if (e && !mina && !o.tag && FORMA_ESCOMBRO[o.id + '|' + o.v]) { o.v = e + '_' + FORMA_ESCOMBRO[o.id + '|' + o.v]; o.id = 'tie_escombros'; }
    else if (o.id === 'cri_cadenas_pared') { o.id = 'obr_cadenas_pared'; if (cueva) o.v = (Math.round(o.cx * 7 + o.cy * 3) & 1 ? 'estaca' : 'estaca2') + (o.v?.endsWith('_der') ? '_der' : ''); }
    else if (o.id === 'cri_candelabro_pared' && !cueva) o.id = 'obr_candelabro_pared';
  }
}
function fuegoDeSuColor(z: Zona) { if (!(globalThis as any).__columnaVerde) for (const o of z.objetos) if (o.id === 'inf2_columna_fuego' && o.v === 'verde') o.v = Math.round(o.cx * 7 + o.cy * 3) & 1 ? 'alta' : 'doble'; }
/**
 * Un solo trono en la sala del jefe (23 dic 2026): el de huesos que el misterio riega ahí caía al lado del asiento propio del jefe (el de la Campana y el de
 * Aun-Saar tenían dos). Sin azar: sale el regado y solo abre paso. Si el asiento propio ya es de huesos queda ese. `__dosTronos` lo deja.
 */
function unSoloTrono(z: Zona, def: DefZona) {
  if (!def.jefe || (globalThis as any).__dosTronos) return; const L = z.objetos.filter((o) => o.id === 'mis_trono_huesos' && o.capa === 'jefe' && !o.tag); if (!L.length) return;
  const foco = (varianteDe(def.id)?.foco ?? FOCO_JEFE[def.tema] ?? FOCO_JEFE.paramo)[0], quedan = foco === 'mis_trono_huesos' ? 1 : z.objetos.some((o) => o.id === foco && o.capa === 'jefe') ? 0 : 1;
  const fuera = new Set(L.slice(0, L.length - quedan)); if (!fuera.size) return; // (el asiento se pone al final: es el último de la lista)
  z.objetos = z.objetos.filter((o) => !fuera.has(o));
  for (const o of fuera) { const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { if (x < 0 || y < 0 || x >= z.W || y >= z.H) continue; const i = y * z.W + x; if (z.bloq[i] === 1 && !(z.hueco && z.hueco[i])) z.bloq[i] = 0; } }
}
/**
 * (entrega 6) Lo montado que queda al final. `desmontar` (dentro de `curarAdornos`) no veía lo que se pone después (las
 * trampas, el asiento del jefe ya asentado), ni lo que cuelga de la pared (no tenía caja), ni los pares de dos piezas que
 * pesan lo mismo: una urna detrás de una columna, el brasero de la puerta encima de la losa de púas o de las cadenas de la
 * pared, la urna pegada al brasero. Ahora, sin azar: de dos adornos cuyas cajas se pisan 55 % del más chico queda el que pesa
 * más (lo que tiene tag, las salidas, columnas y pilares, el asiento y el tesoro del jefe no salen nunca; después la puerta,
 * el cofre escondido y la trampa; el relato, el horror y la escena; lo que se rompe; lo de la pared; lo regado) y el otro se
 * corre a 1 a 4 celdas donde no pise a nadie y se llegue caminando, nunca al ruedo del jefe (lo que bloquea sale, salvo lo que se
 * rompe, que se corre con el anillo libre: correrlo cerraba arena) o sale. Lo de la pared no se corre (va
 * contra el muro): se corre a lo largo de su muro o sale. El rastro al pie de lo que cuelga va con su pieza a propósito. Pueblos y casas no. `__montadosFinal`
 * lo apaga.
 */
function desmontarFinal(z: Zona, def: DefZona) {
  if ((globalThis as any).__montadosFinal || def.tipo === 'pueblo' || def.casa) return;
  const W = z.W, H = z.H;
  const fijos = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) fijos.add(s.obj); for (const o of s.piezas ?? []) fijos.add(o); } for (const o of z.objetos) if (o.capa === 'monumento') fijos.add(o);
  // la explanada del hito (ver `exterior`) es para mirarlo: lo que bloquea y cayó ahí después (una barricada del relato, una pila
  // de la matanza) sale, salvo lo que tiene tag
  if (!(globalThis as any).__hitoViejo) for (const h of z.objetos.filter((o) => o.id === 'acto_hito')) {
    const ex = h.cx + 8, ey = h.cy + 8;
    z.objetos = z.objetos.filter((o) => { if (o === h || !o.bloquea || o.tag || fijos.has(o) || o.capa === 'relleno' || o.capa === 'macizo' || MURO_TAPA.test(o.id) || Math.hypot(o.cx - ex, o.cy - ey) > 4 + Math.max(o.hw, o.hh) / 2) return true;
      const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && z.bloq[y * W + x] === 1 && !(z.hueco && z.hueco[y * W + x])) z.bloq[y * W + x] = 0;
      return false; });
  }
  const peso = (o: ObjZ) => {
    if ((o.tag && o.tag !== 'romper' && o.tag !== 'restos') || fijos.has(o) || DM_FIJO.test(o.id) || o.capa === 'jefe') return 9;
    const c = o.capa ?? '';
    return c === 'umbral' || c === 'escondido' || c === 'trampa' ? 7 : c === 'relato' || c === 'horror' || c === 'escena' || c === 'matanza' ? 5 : o.tag === 'romper' || c === 'interactivo' ? 4 : c === 'pared' ? 3 : 1;
  };
  const esPlano = new Map<string, boolean>(), plano = (id: string) => { let p = esPlano.get(id); if (p === undefined) { p = !!defPorId(id)?.plano; esPlano.set(id, p); } return p; };
  type Caja = { o: ObjZ; k: [number, number, number, number]; x0: number; y0: number; x1: number; y1: number; a: number; p: number };
  const caja = (c: { k: [number, number, number, number]; x0: number; y0: number; x1: number; y1: number }, cx: number, cy: number) => { const sx = (cx - cy) * 16, sy = (cx + cy) * 8; c.x0 = sx - c.k[2]; c.y0 = sy - c.k[3]; c.x1 = c.x0 + c.k[0]; c.y1 = c.y0 + c.k[1]; };
  const L: Caja[] = [];
  for (const o of z.objetos) {
    if (o.capa === 'relleno' || o.capa === 'macizo' || o.capa === 'garganta' || plano(o.id) || MURO_TAPA.test(o.id)) continue;
    const k = CAJAS[o.id + '|' + o.v] ?? CAJAS_DECO[o.id + '|' + o.v]; if (!k) continue;
    const c: Caja = { o, k, x0: 0, y0: 0, x1: 0, y1: 0, a: k[0] * k[1], p: peso(o) }; caja(c, o.cx, o.cy); L.push(c);
  }
  // (lo que cuelga de la pared y su rastro al pie son una sola pieza)
  const juntos = (a: ObjZ, b: ObjZ) => a.capa === 'pared' && b.capa === 'pared' && /pared/.test(a.id) !== /pared/.test(b.id);
  const pisa = (a: { x0: number; y0: number; x1: number; y1: number; a: number }, b: { x0: number; y0: number; x1: number; y1: number; a: number }) => { const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return ix <= 0 || iy <= 0 ? 0 : (ix * iy) / Math.min(a.a, b.a); };
  // lo ocupado (para correr sin pisar nada): huellas de todo lo que no es plano
  const ocup = new Uint8Array(W * H);
  const celdas = (o: ObjZ, cx = o.cx, cy = o.cy) => { const a = Math.round(cx - (o.hw - 1) / 2), b = Math.round(cy - (o.hh - 1) / 2), out: number[] = []; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) out.push(x >= 0 && y >= 0 && x < W && y < H ? y * W + x : -1); return out; };
  for (const o of z.objetos) if (!plano(o.id)) for (const i of celdas(o)) if (i >= 0) ocup[i]++;
  const quitar = new Set<ObjZ>();
  const soltar = (o: ObjZ) => { for (const i of celdas(o)) if (i >= 0) { ocup[i]--; if (!ocup[i] && !(z.hueco && z.hueco[i]) && (z.bloq[i] === 1 || z.bloq[i] === 3)) z.bloq[i] = 0; } };
  const tomar = (o: ObjZ) => { for (const i of celdas(o)) if (i >= 0) { ocup[i]++; z.bloq[i] = o.bloquea ? 1 : z.bloq[i] || 3; } };
  const PASOS: [number, number][] = [];
  for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r) PASOS.push([dx, dy]);
  PASOS.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]) || (b[0] + b[1]) - (a[0] + a[1]));
  const prueba = { k: [0, 0, 0, 0] as [number, number, number, number], x0: 0, y0: 0, x1: 0, y1: 0, a: 0 };
  const g = ((globalThis as any).__montadosFin ??= { corridos: 0, quitados: 0 }), jefes = z.spawns.filter((q) => q.tipo === 'jefe');
  for (let i = 0; i < L.length; i++) { const a = L[i]; if (quitar.has(a.o)) continue;
    for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (quitar.has(b.o) || (a.p === 9 && b.p === 9) || juntos(a.o, b.o) || pisa(a, b) < 0.55) continue;
      const pierde = a.p !== b.p ? (a.p < b.p ? a : b) : a.a < b.a ? a : b;
      if (marcoAnteFondo(a.o, b.o)) continue;
      if (pierde.p === 9) continue;
      const o = pierde.o; soltar(o);
      prueba.k = pierde.k; prueba.a = pierde.a;
      const libre = (cx: number, cy: number) => {
        if (jefes.some((q) => Math.max(Math.abs(q.cx - cx), Math.abs(q.cy - cy)) < 12)) return false;
        const cs = celdas(o, cx, cy); if (cs.some((q) => q < 0 || ocup[q] || z.bloq[q] !== 0 || !z.pisos[Math.floor(q / W / 5) * z.tw + Math.floor((q % W) / 5)] || (z.hueco && z.hueco[q]))) return false;
        // (con el anillo libre, también lo que no bloquea: lo ocupado de un paso de una celda cuenta como muro en t370)
        { const a0 = Math.round(cx - (o.hw - 1) / 2), b0 = Math.round(cy - (o.hh - 1) / 2); for (let y = b0 - 1; y <= b0 + o.hh; y++) for (let x = a0 - 1; x <= a0 + o.hw; x++) if (x < 0 || y < 0 || x >= W || y >= H || z.bloq[y * W + x] !== 0) return false; }
        caja(prueba, cx, cy); return L.every((q) => q === pierde || quitar.has(q.o) || juntos(o, q.o) || pisa(prueba, q) < 0.3);
      };
      // (solo a donde se llega caminando desde donde estaba, sin cruzar un muro de una celda)
      const llega = new Set<number>(); { const x0 = Math.round(o.cx), y0 = Math.round(o.cy), pila = [[x0, y0]]; llega.add(y0 * W + x0); while (pila.length) { const [x, y] = pila.pop()!; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (Math.abs(X - x0) > 5 || Math.abs(Y - y0) > 5 || X < 0 || Y < 0 || X >= W || Y >= H || llega.has(Y * W + X)) continue; const bq = z.bloq[Y * W + X]; if (bq === 1 || bq === 2) continue; llega.add(Y * W + X); pila.push([X, Y]); } } }
      // lo de la pared se corre a lo largo de su muro (sigue colgado: la fila de atrás tiene que ser muro en todo su ancho)
      if (o.capa === 'pared') {
        const a0 = Math.round(o.cx - (o.hw - 1) / 2), b0 = Math.round(o.cy - (o.hh - 1) / 2), M = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && z.bloq[y * W + x] === 1;
        let norte = true, oeste = true; for (let x = a0; x < a0 + o.hw; x++) if (!M(x, b0 - 1)) norte = false; for (let y = b0; y < b0 + o.hh; y++) if (!M(a0 - 1, y)) oeste = false;
        const ok = (dx: number, dy: number) => { const A = a0 + dx, B = b0 + dy; if (jefes.some((q) => Math.max(Math.abs(q.cx - o.cx - dx), Math.abs(q.cy - o.cy - dy)) < 11)) return false;
          for (let y = B; y < B + o.hh; y++) for (let x = A; x < A + o.hw; x++) { if (x < 0 || y < 0 || x >= W || y >= H || ocup[y * W + x] || (z.bloq[y * W + x] !== 0 && z.bloq[y * W + x] !== 3)) return false; }
          if (norte) { for (let x = A; x < A + o.hw; x++) if (!M(x, B - 1)) return false; } else for (let y = B; y < B + o.hh; y++) if (!M(A - 1, y)) return false;
          caja(prueba, o.cx + dx, o.cy + dy); return L.every((q) => q === pierde || quitar.has(q.o) || juntos(o, q.o) || pisa(prueba, q) < 0.3); };
        const d = norte || oeste ? [2, -2, 3, -3, 4, -4, 5, -5, 6, -6].find((k) => (norte ? ok(k, 0) : ok(0, k))) : undefined;
        if (d !== undefined) { if (norte) o.cx += d; else o.cy += d; caja(pierde, o.cx, o.cy); tomar(o); g.corridos++; if (pierde === a) break; continue; }
      }
      const paso = o.capa === 'pared' || (o.bloquea && o.tag !== 'romper') ? null : PASOS.find(([dx, dy]) => llega.has(Math.round(o.cy + dy) * W + Math.round(o.cx + dx)) && libre(o.cx + dx, o.cy + dy));
      if (paso) { o.cx += paso[0]; o.cy += paso[1]; caja(pierde, o.cx, o.cy); tomar(o); g.corridos++; }
      else { quitar.add(o); g.quitados++; }
      if (pierde === a) break;
    } }
  if (quitar.size) z.objetos = z.objetos.filter((o) => !quitar.has(o));
}

/**
 * Trampas con intención (oleada 4, Rick: "trampas visibles que se puedan esquivar o usar contra los enemigos, pocas y donde
 * tengan sentido"). Van al final, ya asentados los campamentos, con su propio azar y sin tocar nada de lo de antes:
 *  - losas de púas en los pasillos de las mazmorras de obra (de 2 a 4, lejos de las entradas y del ruedo del jefe): saltan con
 *    quien las pise, héroe o monstruo; se esquivan, o se espera detrás de una a que vengan;
 *  - un brasero flojo delante de algunos campamentos de obra (entre el frente y el campamento): de un clic se vuelca hacia ellos;
 *  - barriles de aceite delante de los campamentos de los mundos abiertos y las minas (los de siempre, `com_barril_explosivo`);
 *  - grietas que respiran en las tierras del acto 5 (por donde se pasa, no encima de nadie);
 *  - lazos de cazador en la selva, a la vuelta de los campamentos.
 * La lógica va en juego/mundo.ts (`actualizarTrampas`, `volcarBrasero`). Capa `trampa`. `__sinTrampas` las apaga.
 */
function ponerTrampas(z: Zona, def: DefZona) {
  if ((globalThis as any).__sinTrampas || def.tipo === 'pueblo' || def.casa) return;
  const r = rng(z.semilla * 6151 + 97 + def.id.length * 131), { W, H } = z, t = tematicaDe(def), cueva = !!t.organica;
  const obra = def.tipo === 'mazmorra' && !cueva && !t.islas, afuera = def.tipo === 'exterior';
  const piso = (x: number, y: number) => x >= 1 && y >= 1 && x < W - 1 && y < H - 1 && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] && !(z.hueco && z.hueco[y * W + x]);
  const libre = (x: number, y: number, rr: number) => { for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const X = x + dx, Y = y + dy; if (!piso(X, Y) || z.bloq[Y * W + X]) return false; } return true; };
  // (lo que ya hay de pie, en una grilla de una vez: nada de trampas pegadas a un adorno)
  const ocupa = new Uint8Array(W * H), esPlano = new Map<string, boolean>();
  for (const o of z.objetos) { let pl = esPlano.get(o.id); if (pl === undefined) { pl = !!defPorId(o.id)?.plano; esPlano.set(o.id, pl); } if (pl) continue; for (let y = Math.floor(o.cy - o.hh / 2); y <= o.cy + o.hh / 2; y++) for (let x = Math.floor(o.cx - o.hw / 2); x <= o.cx + o.hw / 2; x++) if (x >= 0 && y >= 0 && x < W && y < H) ocupa[y * W + x] = 1; }
  const ocupadoObj = (x: number, y: number, rr: number) => { for (let dy = -Math.ceil(rr); dy <= Math.ceil(rr); dy++) for (let dx = -Math.ceil(rr); dx <= Math.ceil(rr); dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && ocupa[Y * W + X]) return true; } return false; };
  const entradas = [...Object.values(z.entradas), ...z.salidas.map((s): [number, number] => [s.cx, s.cy])];
  const jefe = z.spawns.find((s) => s.tipo === 'jefe'), camps = z.spawns.filter((s) => s.tipo !== 'jefe');
  const puestos: [number, number][] = [];
  const sirve = (x: number, y: number, dEnt: number, dTr: number) => entradas.every(([a, b]) => Math.hypot(a - x, b - y) >= dEnt) && (!jefe || Math.hypot(jefe.cx - x, jefe.cy - y) >= 14) && puestos.every(([a, b]) => Math.hypot(a - x, b - y) >= dTr);
  const poner = (id: string, v: string, x: number, y: number, trampa: string | null, bloquea = false, tag?: string, hw = 1) => {
    const o: ObjZ = { id, v, cx: x, cy: y, hw, hh: hw, bloquea, capa: 'trampa', tag }; if (trampa) o.dato = { trampa };
    z.objetos.push(o); if (bloquea) z.bloq[y * W + x] = 1; puestos.push([x, y]); ocupa[y * W + x] = 1;
  };
  // delante de un campamento: entre su frente (de donde llega el héroe) y él, a d0 a d1 celdas del centro
  const delante = (s: Spawn, d0: number, d1: number, rr: number, ok: (x: number, y: number) => boolean): [number, number] | null => {
    const [fx, fy] = s.frente ?? [0, 1];
    for (let i = 0; i < 40; i++) { const a = Math.atan2(fy, fx) + (r() - 0.5) * 1.6, d = d0 + r() * (d1 - d0), x = Math.round(s.cx + Math.cos(a) * d), y = Math.round(s.cy + Math.sin(a) * d); if (libre(x, y, rr) && !ocupadoObj(x, y, rr) && ok(x, y)) return [x, y]; }
    return null;
  };
  if (obra) {
    // las losas de púas: en los pasillos (muro a los dos lados a menos de 4 celdas, paso libre a lo largo)
    const n = 2 + Math.floor(r() * 3);
    for (let k = 0, i = 0; k < n && i < 3000; i++) {
      const x = 3 + Math.floor(r() * (W - 6)), y = 3 + Math.floor(r() * (H - 6)); if (!libre(x, y, 0) || ocupadoObj(x, y, 0.5)) continue;
      const muro = (dx: number, dy: number) => { for (let s = 1; s <= 3; s++) { const X = x + dx * s, Y = y + dy * s; if (!piso(X, Y) || z.bloq[Y * W + X] === 1 || z.bloq[Y * W + X] === 2) return true; } return false; };
      const enX = muro(0, 1) && muro(0, -1) && libre(x - 2, y, 0) && libre(x + 2, y, 0), enY = muro(1, 0) && muro(-1, 0) && libre(x, y - 2, 0) && libre(x, y + 2, 0);
      if (!(enX || enY) || !sirve(x, y, 12, 14)) continue;
      poner('trampa_puas', 'abajo', x, y, 'puas'); k++;
      // (la sangre vieja de los que la pisaron, corrida a lo largo del paso: avisa antes de que salte. `__puasLimpias` la quita)
      if (!(globalThis as any).__puasLimpias) { const lado = r() < 0.5 ? 1 : -1, [ax, ay] = enX ? [lado, 0] : [0, lado], v = r() < 0.5 ? 'piedra_mancha' : 'piedra_costra';
        z.objetos.push({ id: 'gore_sangre_seca', v, cx: x + ax, cy: y + ay, hw: 3, hh: 3, bloquea: false, capa: 'trampa' });
        z.objetos.push({ id: 'cri_sangre_seca', v: 'salpicadura', cx: x - ax * 2, cy: y - ay * 2, hw: 2, hh: 2, bloquea: false, capa: 'trampa' }); }
    }
    // el brasero flojo delante de uno de cada dos campamentos (no en la cripta del agua ni en el cielo)
    if (!/ahogada|celestial/.test(def.tema)) { let nb = 0; for (const s of camps) { if (nb >= 3 || r() < 0.5) continue; const p = delante(s, 5, 8, 1, (x, y) => sirve(x, y, 8, 8)); if (p) { poner('trampa_brasero', 'en_pie', p[0], p[1], null, true, 'volcar'); nb++; } } }
  }
  // barriles de aceite delante de los campamentos de afuera y de las minas
  if ((afuera && def.tema !== 'celestial') || def.tema === 'mina') { let nb = 0; for (const s of camps) { if (nb >= 4 || r() < 0.45) continue; const p = delante(s, 5, 8, 1, (x, y) => sirve(x, y, 10, 8)); if (p) { poner('com_barril_explosivo', 'entero', p[0], p[1], null, true, 'romper'); nb++; } } }
  // las grietas del acto 5: donde se pasa (a 6 a 14 de un campamento), de a dos o tres por zona
  if (def.acto === 5 && (afuera || def.tema === 'infierno' || def.tema === 'santuario')) {
    const n = afuera ? 3 + Math.floor(r() * 2) : 2;
    for (let k = 0, i = 0; k < n && i < 400; i++) { const s = camps[Math.floor(r() * camps.length)]; if (!s) break; const a = r() * Math.PI * 2, d = 6 + r() * 8, x = Math.round(s.cx + Math.cos(a) * d), y = Math.round(s.cy + Math.sin(a) * d);
      if (!libre(x, y, 1) || !libre(x + 1, y + 1, 0) || ocupadoObj(x, y, 1.5) || !sirve(x, y, 10, 10) || camps.some((c) => Math.hypot(c.cx - x, c.cy - y) < 5)) continue; poner('trampa_grieta', 'quieta', x, y, 'grieta', false, undefined, 2); k++; }
  }
  // los lazos de la selva, a la vuelta de los campamentos
  if (def.tema === 'selva' && afuera) { let nl = 0; for (const s of camps) { if (nl >= 4 || r() < 0.4) continue; const p = delante(s, 4, 9, 0, (x, y) => sirve(x, y, 8, 6)); if (p) { poner('trampa_lazo', 'armado', p[0], p[1], 'lazo'); nl++; } } }
}

/**
 * Las esquinas de los muros (Rick, 19 nov 2026: "plano contra plano, con una rendija que se ve poco profesional"). Donde
 * un muro en x termina justo en la columna donde baja un muro en y que termina en su fila (la V que sale hacia la sala),
 * las dos puntas quedaban separadas por un grueso de muro: se veía el negro de atrás por la rendija y cada cornisa
 * cortada por su lado. Se pone la pieza de esquina de ese muro (`muro_esquina` en muros.ts: los dos paños que doblan a
 * inglete) en la celda del vértice. Va al final de todo, sin azar y sin tocar `bloq` (no bloquea: la celda era de piso y
 * lo sigue siendo), así una partida guardada ve la misma zona, los mismos índices de objetos y el mismo paso.
 * La L del fondo de una sala (los dos muros de la misma baldosa) ya se cierra sola: cada muro se mete en el otro.
 */
function esquinasMuro(z: Zona) {
  const familia = (o: ObjZ) => (o.id === 'muro_obra' ? 'obra_' + o.v.split('_')[0] : o.id);
  const X = new Map<string, ObjZ>(), Y = new Map<string, ObjZ>();
  for (const o of z.objetos) {
    if (!o.bloquea || !ESQUINAS_MURO[familia(o)]) continue;
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    if (o.hw === 5 && o.hh <= 2) X.set(x0 + 5 + ',' + y0, o); // (clave: donde termina, la celda que sigue)
    else if (o.hh === 5 && o.hw <= 2) Y.set(x0 + ',' + (y0 + 5), o);
  }
  const roto = (o: ObjZ) => /rot|derrumb/.test(o.v), n = z.objetos.length;
  for (const [k, ox] of X) {
    const oy = Y.get(k); if (!oy || familia(oy) !== familia(ox) || (roto(ox) && roto(oy))) continue;
    const [c, f] = k.split(',').map(Number), g = Math.max(ox.hh, oy.hw) > 1 ? 1 : 0;
    // lo que se usa (un libro, un cofre, una salida) no se tapa con la esquina: ahí queda como estaba
    if (z.objetos.some((o, i) => i < n && o.tag && Math.abs(o.cx - c - g) <= (o.hw - 1) / 2 + 0.5 && Math.abs(o.cy - f - g) <= (o.hh - 1) / 2 + 0.5)) continue;
    z.objetos.push({ id: 'muro_esquina', v: familia(ox), cx: c + g, cy: f + g, hw: 1, hh: 1, bloquea: false });
  }
}

/** Lo que es edificio o monumento de un mundo: se ve entero y no se monta con nada. */
const EDIFICIO = /^(casa_|cem_entrada_cripta|tum_entrada|cue_entrada|tem_escalinata|inf_portal_rojo|com_cueva|acto_hito|mon_[a-z]+_(atras|medio|izq|der|frente)|abo_catedral|ahg_casco_pueblo|camp_pabellon|camp_carpa|des2_tienda|des_tienda|cem2_capilla|cem_mausoleo|cem2_mausoleo|par_molino|par_torre)/;
/**
 * Nada delante de una salida (23 dic 2026, Rick: "hay un mundo, creo el 2, donde el portal del nivel inicial aparece detrás de una tienda"). En el Oasis la salida a las
 * Dunas quedaba entera debajo de la lona. Al final de todo, sin azar: lo que se pinta después de una salida, del portal del pueblo o de una escalera y le tapa
 * más del 8 % se corre al sitio libre más cercano donde no tape a nadie, y si no hay, sale. La piedra de viaje se corre con su marca. Los muros, las piezas de un
 * monumento y lo que se usa no se tocan. Prueba: t4140_portales.mjs. `__salidasTapadas` lo apaga.
 */
function salidasALaVista(z: Zona) {
  if ((globalThis as any).__salidasTapadas) return;
  const { W, H } = z, x0De = (o: ObjZ, cx = o.cx) => Math.round(cx - (o.hw - 1) / 2), y0De = (o: ObjZ, cy = o.cy) => Math.round(cy - (o.hh - 1) / 2), propias = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) propias.add(s.obj); for (const p of s.piezas ?? []) propias.add(p); }
  const vistas: { r: Region; prof: number; obj?: ObjZ; p: [number, number]; lim: number }[] = [];
  for (const s of z.salidas) { const p = puntoSalida(z, s); if (!s.obj) vistas.push({ r: regionPortal(...p, true), prof: p[0] + p[1], p, lim: 0.06 }); else if (!s.piezas?.length) { const r = regionPieza(s.obj.id, s.obj.v, s.obj.cx, s.obj.cy); if (r) vistas.push({ r, prof: profDe(s.obj), obj: s.obj, p, lim: 0.18 }); } }
  if (z.tipo === 'pueblo' && z.entradas.portal) { const p: [number, number] = [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1]; vistas.push({ r: regionPortal(...p), prof: p[0] + p[1], p, lim: 0.08 }); }
  // (donde aparece el héroe: en el Arrecife llegaba detrás de una torre y parecía parado arriba de ella)
  { const ya = new Set<string>(); for (const e of Object.values(z.entradas)) { const k = e.join(); if (ya.has(k)) continue; ya.add(k); vistas.push({ r: regionCuerpo(e[0] + 0.5, e[1] + 0.5), prof: e[0] + e[1] + 1, p: [e[0] + 0.5, e[1] + 0.5], lim: 0.2 }); } }
  // los edificios especiales del mundo (casas, bocas, hitos, monumentos, la catedral, las carpas grandes): nada suelto metido en su huella ni plantado delante. `__edificiosSucios` lo deja
  const edif = (globalThis as any).__edificiosSucios || z.tipo === 'mazmorra' ? [] : z.objetos.filter((o) => (EDIFICIO.test(o.id) || o.capa === 'monumento') && o.capa !== 'relleno' && o.hw * o.hh >= 9 && !defPorId(o.id)?.plano), esEdif = new Set(edif);
  for (const e of edif) if (!vistas.some((q) => q.obj === e)) { const r = regionPieza(e.id, e.v, e.cx, e.cy); if (r) vistas.push({ r, prof: profDe(e), obj: e, p: [1e6, 1e6], lim: 0.06 }); }
  if (!vistas.length) return;
  const pisa = (o: ObjZ, cx: number, cy: number) => { const a = x0De(o, cx), b = y0De(o, cy); return edif.some((e) => e !== o && a < x0De(e) + e.hw && a + o.hw > x0De(e) && b < y0De(e) + e.hh && b + o.hh > y0De(e)); };
  const estorba = (o: ObjZ, cx: number, cy: number) => { const prof = cx + cy + (o.hw + o.hh) / 2 - 1; return pisa(o, cx, cy) || vistas.some((q) => q.obj !== o && prof > q.prof && tapa(o, cx, cy, q.r) > q.r.x.length * q.lim); };
  const tapaBoca = (o: ObjZ) => { const prof = profDe(o); return vistas.some((q) => q.p[0] < 1e5 && q.obj !== o && prof > q.prof && tapa(o, o.cx, o.cy, q.r) > q.r.x.length * q.lim); }; // (una carpa sobre una salida se muda aunque sea grande)
  const fijo = /muro|muralla|almena|empaliz|palizad|reja|puerta|^mon_|^abo_catedral|^par_arroyo|rio_|puente|isla|riel|^via|cofre_gg/, ocup = (a: number, b: number, o: ObjZ) => { for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2 || !z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]) return true; const v = z.bloq[y * W + x]; if (v === 2 || v === 1) return true; } return false; };
  const libera = (o: ObjZ) => { const a = x0De(o), b = y0De(o); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (z.bloq[i] !== 1 && z.bloq[i] !== 3) continue; if (z.hueco && z.hueco[i]) continue; const otro = z.objetos.find((q) => q !== o && !defPorId(q.id)?.plano && x >= x0De(q) && x < x0De(q) + q.hw && y >= y0De(q) && y < y0De(q) + q.hh); z.bloq[i] = otro ? (otro.bloquea ? 1 : 3) : 0; } };
  // (detrás de un monumento o de una casa la que se corre es la salida, por el mismo borde: su punto y su entrada juntos, al sitio más cercano que se ve y se alcanza)
  const pesa = (o: ObjZ) => propias.has(o) || fijo.test(o.id) || o.id === 'acto_hito', e0 = z.entradas.centro ?? z.entradas.arriba ?? Object.values(z.entradas)[0]; let alc: Uint8Array | null = null;
  const alcanza = () => { if (alc) return alc; alc = new Uint8Array(W * H); const v = alc; for (const e of [e0, ...Object.values(z.entradas)]) { const i0 = Math.floor(e[1]) * W + Math.floor(e[0]); if (v[i0] || z.bloq[i0] === 1 || z.bloq[i0] === 2) continue; const pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!v[j] && (z.bloq[j] === 0 || z.bloq[j] === 3)) { v[j] = 1; pila.push(j); } } } break; } return v; };
  if (z.tipo !== 'mazmorra') for (const s of z.salidas) {
    if (s.obj) continue; const p = puntoSalida(z, s), en = z.entradas['salida_' + s.destino], q0 = vistas.find((q) => !q.obj && q.p[0] === p[0] && q.p[1] === p[1]); if (!en || !q0 || cubierta(q0.r, q0.prof, z.objetos, (o) => !pesa(o as ObjZ)) <= 0.1) continue; const A = alcanza(); let d: [number, number] | null = null;
    for (let r = 2; r <= 40 && !d; r++) for (let dy = -r; dy <= r && !d; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const a = Math.round(s.cx + dx), b = Math.round(s.cy + dy), c = Math.round(en[0] + dx), e = Math.round(en[1] + dy), m0 = Math.floor(p[0] + dx), m1 = Math.floor(p[1] + dy); if ([a, c, m0].some((x) => x < 3 || x >= W - 3) || [b, e, m1].some((y) => y < 3 || y >= H - 3)) continue;
      if (![[c, e], [m0, m1], [m0 + 1, m1], [m0, m1 + 1]].every(([x, y]) => A[y * W + x])) continue; if (z.salidas.some((q) => q !== s && Math.hypot(q.cx - a, q.cy - b) < 18)) continue; const np: [number, number] = [p[0] + dx, p[1] + dy]; if (cubierta(regionPortal(...np, true), np[0] + np[1], z.objetos, (o) => !pesa(o as ObjZ)) > 0.04) continue; d = [dx, dy];
    }
    if (!d) continue; s.cx += d[0]; s.cy += d[1]; const viejo: [number, number] = [en[0], en[1]]; for (const k of Object.keys(z.entradas)) { const e = z.entradas[k]; if (e[0] === viejo[0] && e[1] === viejo[1]) z.entradas[k] = [e[0] + d[0], e[1] + d[1]]; } q0.p = [p[0] + d[0], p[1] + d[1]]; q0.r = regionPortal(...q0.p, true); q0.prof = q0.p[0] + q0.p[1];
  }
  // (y las ruinas y estatuas que el relleno encajó entre dos peñascos: se veían montadas en la roca)
  if (edif.length || z.tipo !== 'mazmorra') for (const o of [...z.objetos]) { if (o.capa !== 'relleno' || !/^dec_(ruina|hito)/.test(o.id)) continue; const a = x0De(o), b = y0De(o), choca = z.objetos.some((q) => q !== o && !defPorId(q.id)?.plano && (q.capa === 'relleno' || /^bor_|^mon_|^casa_/.test(q.id)) && a < x0De(q) + q.hw && a + o.hw > x0De(q) && b < y0De(q) + q.hh && b + o.hh > y0De(q)), r = regionPieza(o.id, o.v, o.cx, o.cy); if (choca || (r && cubierta(r, profDe(o), z.objetos, (q) => q === o) > 0.3)) { libera(o); z.objetos.splice(z.objetos.indexOf(o), 1); } }
  const ent = Object.values(z.entradas), gente = z.marcas.map((m) => [m.cx, m.cy]);
  for (const o of [...z.objetos]) {
    const piedra = o.id === 'com_piedra_viaje'; if (propias.has(o) || (esEdif.has(o) && !tapaBoca(o)) || o.capa === 'monumento' || (o.tag && !piedra) || (fijo.test(o.id) && !piedra) || o.id === 'acto_hito' || !estorba(o, o.cx, o.cy)) continue; libera(o); let sitio: [number, number] | null = null; const seVa = o.capa === 'relleno' || /^(bor_|dec_planta|dec_escalon|campo_penasco|nie_rocas|nie2_roca|cue_escombros)/.test(o.id); // (la roca de relleno y las matas no se mudan: salen)
    for (let r = 2; r <= 26 && !sitio && !seVa; r++) for (let dy = -r; dy <= r && !sitio; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const cx = o.cx + dx, cy = o.cy + dy, a = x0De(o, cx), b = y0De(o, cy); if (ocup(a, b, o) || estorba(o, cx, cy) || (esEdif.has(o) && (() => { const r = regionPieza(o.id, o.v, cx, cy); return !!r && cubierta(r, cx + cy + (o.hw + o.hh) / 2 - 1, z.objetos, (q) => q === o || q.hw * q.hh < 6) > 0.2; })())) continue; const R = Math.max(o.hw, o.hh) / 2;
      if (vistas.some((q) => Math.hypot(q.p[0] - cx, q.p[1] - cy) < R + 4) || ent.some((e) => Math.hypot(e[0] - cx, e[1] - cy) < R + 3) || gente.some((e) => !(piedra && e[0] === o.cx && e[1] === o.cy) && Math.hypot(e[0] - cx, e[1] - cy) < R + 2.5)) continue;
      if (o.bloquea && z.tipo !== 'pueblo') { let cerrado = false; for (let y = b - 1; y <= b + o.hh && !cerrado; y++) for (let x = a - 1; x <= a + o.hw; x++) if (z.bloq[y * W + x] === 1) { cerrado = true; break; } if (cerrado) continue; } sitio = [cx, cy];
    }
    if (!sitio) { if (!piedra) z.objetos.splice(z.objetos.indexOf(o), 1); else for (let y = y0De(o); y < y0De(o) + o.hh; y++) for (let x = x0De(o); x < x0De(o) + o.hw; x++) z.bloq[y * W + x] = 1; continue; }
    if (piedra) for (const m of z.marcas) if (m.tipo === 'viaje' && Math.abs(m.cx - o.cx) < 2 && Math.abs(m.cy - o.cy) < 2) { m.cx += sitio[0] - o.cx; m.cy += sitio[1] - o.cy; }
    o.cx = sitio[0]; o.cy = sitio[1]; const a = x0De(o), b = y0De(o); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) z.bloq[y * W + x] = o.bloquea ? 1 : 3;
  }
}
/** Donde se aparece detrás de algo que no se mueve (el costado de un monumento, la nave de la catedral), el que se corre es el punto: a la celda más cercana que se ve y se alcanza. Sin azar. */
function llegadasALaVista(z: Zona) {
  if ((globalThis as any).__salidasTapadas) return; const { W, H } = z, grande = (o: any) => !!defPorId(o.id)?.plano || o.hw * o.hh < 2, ya = new Map<string, [number, number]>(), bocas = z.salidas.map((s) => puntoSalida(z, s));
  let A: Uint8Array | null = null; const alcanza = () => { if (A) return A; A = new Uint8Array(W * H); const v = A, e0 = z.entradas.centro ?? z.entradas.arriba ?? Object.values(z.entradas)[0], i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]), pila = [i0]; v[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!v[j] && (z.bloq[j] === 0 || z.bloq[j] === 3)) { v[j] = 1; pila.push(j); } } } return v; };
  const tapado = (x: number, y: number) => cubierta(regionCuerpo(x + 0.5, y + 0.5), x + y + 1, z.objetos, grande);
  for (const k of Object.keys(z.entradas)) {
    const e = z.entradas[k], c = e.join(); if (ya.has(c)) { z.entradas[k] = ya.get(c)!; continue; } ya.set(c, e); if (tapado(e[0], e[1]) <= 0.3) continue; const V = alcanza(), d0 = Math.min(3, ...bocas.map((b) => Math.hypot(b[0] - e[0] - 0.5, b[1] - e[1] - 0.5))); let mejor: [number, number] | null = null, m = 1e9;
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) { const x = e[0] + dx, y = e[1] + dy, D = Math.hypot(dx, dy); if (D >= m || D > 9 || x < 2 || y < 2 || x >= W - 2 || y >= H - 2) continue; const i = Math.floor(y) * W + Math.floor(x); if (!V[i] || z.bloq[i] || !V[i + 1] || !V[i + W] || bocas.some((b) => Math.hypot(b[0] - x - 0.5, b[1] - y - 0.5) < Math.max(2.2, d0 - 0.4)) || tapado(x, y) > 0.1) continue; m = D; mejor = [x, y]; }
    if (mejor) { z.entradas[k] = mejor; ya.set(c, mejor); }
  }
}
/**
 * Pilares en las esquinas de verdad (23 dic 2026, Rick: "mosca con las esquinas de los escenarios, si pones esquinas que sean reales"). Donde un muro sale hacia
 * la cámara en V y donde arranca o termina contra la nada va un pilar de su misma piedra (`muro_pilar`, muros.ts): antes la punta quedaba cortada a cuchillo.
 * Va al final de todo, sin azar (el dado sale del sitio) y sin tocar `bloq`: se apoya en la celda del muro. `capa` dice cómo se pinta: 'pilar' entero, 'pilar_x' y
 * 'pilar_y' la punta de atrás de un muro en x o en y (escena.ts lo parte para que el muro siga saliendo de él). `__sinPilares` lo apaga.
 */
const CON_PILAR = new Set(PILARES);
function pilaresMuro(z: Zona) {
  if ((globalThis as any).__sinPilares || z.tipo === 'pueblo') return;
  const familia = (o: ObjZ) => (o.id === 'muro_obra' ? 'obra_' + o.v.split('_')[0] : o.id), dado = (x: number, y: number, k: number) => { let h = (x * 374761393 + y * 668265263 + k * 1442695040 + z.semilla * 97) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  type M = { o: ObjZ; x: number; y: number; f: string }; const X = new Map<string, M>(), Y = new Map<string, M>(), otros = new Set<string>();
  for (const o of z.objetos) {
    if (!o.bloquea || !/muro|muralla|nichos|loculos|osario|almena|pared/.test(o.id)) continue; const x = Math.round(o.cx - (o.hw - 1) / 2), y = Math.round(o.cy - (o.hh - 1) / 2), f = familia(o);
    if (o.hw >= 4 && o.hh <= 2) X.set(x + ',' + y, { o, x, y, f }); else if (o.hh >= 4 && o.hw <= 2) Y.set(x + ',' + y, { o, x, y, f }); for (let b = 0; b < o.hh; b++) for (let a = 0; a < o.hw; a++) otros.add((x + a) + ',' + (y + b));
  }
  const esq = new Map<string, ObjZ>(); for (const o of z.objetos) if (o.id === 'muro_esquina') esq.set(o.cx + ',' + o.cy, o);
  const usados = z.objetos.filter((o) => o.tag || o.capa === 'escondido'), hay = (x: number, y: number, r: number) => usados.some((o) => Math.abs(o.cx - x) <= (o.hw - 1) / 2 + r && Math.abs(o.cy - y) <= (o.hh - 1) / 2 + r), puestos = new Set<string>(), pon: ObjZ[] = [], puertas = z.salidas.flatMap((q) => [[q.cx, q.cy], ...(q.obj ? [[q.obj.cx, q.obj.cy]] : [])]);
  const vistasP = z.salidas.map((q) => { const p = puntoSalida(z, q), r = q.obj ? regionPieza(q.obj.id, q.obj.v, q.obj.cx, q.obj.cy) : regionPortal(...p); return r ? { r, prof: q.obj ? profDe(q.obj) : p[0] + p[1] } : null; }).filter((q) => !!q) as { r: Region; prof: number }[];
  const poner = (f: string, cx: number, cy: number, capa: string) => {
    const k = cx + ',' + cy; if (!CON_PILAR.has(f) || puestos.has(k) || hay(cx, cy, 1) || puertas.some((p) => Math.abs(p[0] - cx) < 3 && Math.abs(p[1] - cy) < 3)) return; puestos.add(k); const d = dado(cx, cy, 1), v = f + (d < 0.24 ? '_roto' : d < 0.42 ? '_remate' : ''); if (vistasP.some((q) => cx + cy > q.prof && tapa({ id: 'muro_pilar', v }, cx, cy, q.r) > q.r.x.length * 0.06)) return; pon.push({ id: 'muro_pilar', v, cx, cy, hw: 1, hh: 1, bloquea: false, capa });
  };
  // la V que sale hacia la cámara: encima de la esquina a inglete
  for (const e of esq.values()) poner(e.v, e.cx, e.cy, 'pilar');
  const muro = (x: number, y: number) => otros.has(x + ',' + y);
  for (const m of X.values()) { // un muro en x: la punta de atrás (izquierda) y la de adelante (derecha)
    const { o, x, y, f } = m, n = o.hw, eje = Math.round(o.cy); let izq = false, der = false; for (let b = 0; b < o.hh; b++) { if (muro(x - 1, y + b)) izq = true; if (muro(x + n, y + b)) der = true; }
    if (!izq && !Y.has(x + ',' + y) && !muro(x, y - 1) && !muro(x, y + o.hh)) poner(f, x, eje, 'pilar_x');
    if (!der && !esq.has((x + n) + ',' + eje) && !esq.has((x + n + 1) + ',' + (eje))) poner(f, x + n - 1, eje, 'pilar');
  }
  for (const m of Y.values()) {
    const { o, x, y, f } = m, n = o.hh, eje = Math.round(o.cx); let arr = false, aba = false; for (let a = 0; a < o.hw; a++) { if (muro(x + a, y - 1)) arr = true; if (muro(x + a, y + n)) aba = true; }
    if (!arr && !X.has(x + ',' + y) && !muro(x - 1, y) && !muro(x + o.hw, y)) poner(f, eje, y, 'pilar_y');
    if (!aba && !esq.has(eje + ',' + (y + n)) && !esq.has(eje + ',' + (y + n + 1))) poner(f, eje, y + n - 1, 'pilar');
  }
  z.objetos.push(...pon);
}

/**
 * Nada metido en un muro (Rick, 21 nov 2026: "mira como salen cofres y otros assets como debajo de las paredes"). Lo suelto
 * cuya huella pisa la de un muro (la esquina a inglete, que va al final y deja su celda de piso, caía encima de las velas,
 * los huesos y los braseros de los rincones; lo regado que se coló en una almena) se corre una o dos celdas hacia la sala, a
 * piso libre, y si no hay sitio o bloquea, sale. Lo que tiene `tag` (cofres, salidas, libros) no se toca. Va al final de todo,
 * sin azar. El escombro del frente y de los muros (el derrumbe es del muro) no se mueve. `__pegadosAlMuro` lo apaga. Lo pegado a la cara del muro sin meterse ya no queda debajo: el muro se pinta en
 * franjas de una celda (`franjasDe` en escena.ts). Prueba: `t1015_tapados.mjs`.
 */
const MURO_TAPA = /muro|muralla|nichos|pared_toba|pared_veta|esquina|almena|reja|tapia/; // (entrega 8: la pared con veta de la mina es muro: `desmontarFinal` la sacaba y abría un hueco en la roca)
const NO_DESPEGA = /escombro|muro|muralla|almena|penasco|risco|nichos|reja|puerta|porton|escalera|portal|piedra_viaje|borde|puente|riel|^via|isla|rio_|arroyo|dec_escalon|^casa_|esquina|macizo|pared_toba/;
function despegarDeMuros(z: Zona) {
  if ((globalThis as any).__pegadosAlMuro) return;
  const W = z.W, H = z.H, muro = new Uint8Array(W * H), ocup = new Uint8Array(W * H), esPlano = new Map<string, boolean>();
  const plano = (id: string) => { let p = esPlano.get(id); if (p === undefined) { p = !!defPorId(id)?.plano; esPlano.set(id, p); } return p; };
  const celdas = (o: ObjZ, dx = 0, dy = 0) => { const a = Math.round(o.cx - (o.hw - 1) / 2) + dx, b = Math.round(o.cy - (o.hh - 1) / 2) + dy, out: number[] = []; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) out.push(x >= 0 && y >= 0 && x < W && y < H ? y * W + x : -1); return out; };
  const esMuro = (o: ObjZ) => MURO_TAPA.test(o.id) && (o.bloquea || o.id === 'muro_esquina');
  for (const o of z.objetos) { if (plano(o.id)) continue; const m = esMuro(o); for (const i of celdas(o)) if (i >= 0) { if (m) muro[i] = 1; else ocup[i]++; } }
  const quitar = new Set<ObjZ>(), propias = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) propias.add(s.obj); for (const q of s.piezas ?? []) propias.add(q); } // (la casa o la cripta de una salida nunca sale: si pisa un muro suelto, sale el muro)
  const soltar = (o: ObjZ) => { for (const i of celdas(o)) if (i >= 0) { ocup[i]--; if (!muro[i] && !ocup[i] && !(z.hueco && z.hueco[i]) && (z.bloq[i] === 1 || z.bloq[i] === 3)) z.bloq[i] = 0; } };
  const PASOS: [number, number][] = [[1, 1], [1, 0], [0, 1], [2, 1], [1, 2], [2, 2], [2, 0], [0, 2]], PASOS_LEJOS: [number, number][] = [[3, 1], [1, 3], [3, 2], [2, 3], [3, 3], [3, 0], [0, 3], [4, 3], [3, 4], [4, 4]];
  for (const o of z.objetos) {
    if (o.tag || plano(o.id) || NO_DESPEGA.test(o.id) || o.capa === 'relleno' || esMuro(o)) continue;
    if (!celdas(o).some((i) => i >= 0 && muro[i])) continue;
    if (propias.has(o)) { const suyas = new Set(celdas(o)); for (const w of z.objetos) if (esMuro(w) && !propias.has(w) && w.capa && celdas(w).some((i) => suyas.has(i))) quitar.add(w); continue; }
    soltar(o);
    const paso = o.bloquea ? null : PASOS.find(([dx, dy]) => celdas(o, dx, dy).every((i) => i >= 0 && !muro[i] && !ocup[i] && z.bloq[i] === 0 && z.pisos[Math.floor(i / W / 5) * z.tw + Math.floor((i % W) / 5)] && !(z.hueco && z.hueco[i])));
    const g1 = ((globalThis as any).__despegados ??= { corridos: 0, quitados: 0 });
    if (!paso) { quitar.add(o); g1.quitados++; continue; }
    o.cx += paso[0]; o.cy += paso[1]; g1.corridos++;
    for (const i of celdas(o)) { ocup[i]++; if (!z.bloq[i]) z.bloq[i] = 3; }
  }
  // 2. lo que no está metido pero cuyo dibujo cae bajo una franja de muro que se pinta después (lo tendido y ancho, como un
  // crucifijo caído o un estandarte en el piso, que pasa de su huella): un paso hacia la sala o sale
  const muros = z.objetos.filter((o) => esMuro(o) && !quitar.has(o) && CAJAS_MURO[o.id + '|' + o.v]);
  // (el mismo orden que `pisable` en escena.ts: lo grande que se pisa por dentro va por su borde de atrás)
  const profDe = (o: ObjZ) => { let libres = 0, total = 0; if (o.hw * o.hh >= 12) for (let y = Math.floor(o.cy - (o.hh - 1) / 2); y <= o.cy + (o.hh - 1) / 2; y++) for (let x = Math.floor(o.cx - (o.hw - 1) / 2); x <= o.cx + (o.hw - 1) / 2; x++) { total++; if (x >= 0 && y >= 0 && x < W && y < H && !z.bloq[y * W + x]) libres++; } return total > 0 && libres / total > 0.33 ? o.cx + o.cy - (o.hw + o.hh) / 2 + 1 : o.cx + o.cy + (o.hw + o.hh) / 2 - 1; };
  const tapado = (o: ObjZ, dx: number, dy: number) => {
    const k = CAJAS[o.id + '|' + o.v]; if (!k) return 0;
    const cx = o.cx + dx, cy = o.cy + dy, sx = (cx - cy) * 16, sy = (cx + cy) * 8, bx0 = sx - k[2], by0 = sy - k[3], bx1 = bx0 + k[0], by1 = by0 + k[1];
    const ox0 = Math.round(cx - (o.hw - 1) / 2), oy0 = Math.round(cy - (o.hh - 1) / 2), ox1 = ox0 + o.hw - 1, oy1 = oy0 + o.hh - 1, p = profDe({ ...o, cx, cy });
    let area = 0;
    for (const w of muros) {
      if (Math.abs(w.cx - cx) > 14 || Math.abs(w.cy - cy) > 14) continue;
      const wx0 = Math.round(w.cx - (w.hw - 1) / 2), wy0 = Math.round(w.cy - (w.hh - 1) / 2);
      if (wy0 > oy1 || wx0 > ox1) continue; // (el muro está delante: tapar es lo justo)
      const c = CAJAS_MURO[w.id + '|' + w.v], wsx = (w.cx - w.cy) * 16, wsy = (w.cx + w.cy) * 8;
      for (const t of franjasMuro(w, c)) {
        if (t.prof <= p) continue;
        const x0 = Math.max(bx0, wsx - c[2] + t.a), x1 = Math.min(bx1, wsx - c[2] + t.b), y0 = Math.max(by0, wsy + t.dy - c[3]), y1 = Math.min(by1, wsy + t.dy + 12);
        if (x1 > x0 && y1 > y0) area += (x1 - x0) * (y1 - y0);
      }
    }
    return area / (k[0] * k[1]);
  };
  for (const o of z.objetos) {
    if (quitar.has(o) || propias.has(o) || (o.tag && o.tag !== 'romper' && o.tag !== 'restos') || plano(o.id) || NO_DESPEGA.test(o.id) || o.capa === 'relleno' || esMuro(o)) continue;
    if (tapado(o, 0, 0) < 0.08) continue;
    soltar(o);
    // (lo que bloquea solo se corre a piso libre rodeado de piso libre: así no cierra un paso; el asiento del jefe se queda)
    const libreAlrededor = (dx: number, dy: number) => { if (!o.bloquea || o.capa === 'jefe') return true; const a = Math.round(o.cx - (o.hw - 1) / 2) + dx, b = Math.round(o.cy - (o.hh - 1) / 2) + dy; for (let y = b - 1; y <= b + o.hh; y++) for (let x = a - 1; x <= a + o.hw; x++) if (x < 0 || y < 0 || x >= W || y >= H || z.bloq[y * W + x] === 1 || z.bloq[y * W + x] === 2 || muro[y * W + x]) return false; return true; };
    const paso = (o.capa === 'jefe' ? [...PASOS, ...PASOS_LEJOS] : PASOS).find(([dx, dy]) => tapado(o, dx, dy) < 0.04 && libreAlrededor(dx, dy) && celdas(o, dx, dy).every((i) => i >= 0 && !muro[i] && !ocup[i] && z.bloq[i] === 0 && z.pisos[Math.floor(i / W / 5) * z.tw + Math.floor((i % W) / 5)] && !(z.hueco && z.hueco[i])));
    const g = ((globalThis as any).__despegados ??= { corridos: 0, quitados: 0 });
    if (!paso) { if (o.capa === 'jefe' || o.capa === 'umbral') { for (const i of celdas(o)) if (i >= 0) { ocup[i]++; if (o.bloquea) z.bloq[i] = 1; } continue; } quitar.add(o); g.quitados++; continue; }
    o.cx += paso[0]; o.cy += paso[1]; g.corridos++;
    for (const i of celdas(o)) { ocup[i]++; z.bloq[i] = o.bloquea ? 1 : z.bloq[i] || 3; }
  }
  if (quitar.size) z.objetos = z.objetos.filter((o) => !quitar.has(o));
}
const CAJAS_MURO = CAJAS_MURO_J as unknown as Record<string, [number, number, number, number]>;
/** Las franjas en que se pinta un muro (las mismas de `franjasDe` en render/escena.ts) con la altura de la base de cada una
 *  respecto del ancla (`dy`). Lo que no va partido es una sola franja de todo el cuadro. */
function franjasMuro(o: ObjZ, c: [number, number, number, number]): { a: number; b: number; prof: number; dy: number }[] {
  const L = Math.max(o.hw, o.hh), C = Math.min(o.hw, o.hh), prof = o.cx + o.cy + (o.hw + o.hh) / 2 - 1;
  if (L < 3 || C * 2 > L) return [{ a: 0, b: c[0], prof, dy: c[1] - c[3] }];
  const enX = o.hw > o.hh, a0 = enX ? Math.round(o.cx - (o.hw - 1) / 2) : Math.round(o.cy - (o.hh - 1) / 2), out: { a: number; b: number; prof: number; dy: number }[] = [];
  for (let k = 0; k < L; k++) {
    const d = enX ? a0 + k - o.cx : o.cy - a0 - k, cc = c[2] + d * 16, izq = enX ? k === 0 : k === L - 1, der = enX ? k === L - 1 : k === 0;
    const a = izq ? 0 : Math.max(0, Math.round(cc - 8)), b = der ? c[0] : Math.min(c[0], Math.round(cc + 8));
    if (b > a) out.push({ a, b, prof: (enX ? a0 + k + o.cy + (1 + o.hh) / 2 : o.cx + a0 + k + (o.hw + 1) / 2) - 1 - 0.1, dy: (enX ? a0 + k - o.cx : a0 + k - o.cy) * 8 + (o.hh + o.hw - 2) * 4 });
  }
  return out;
}

export const pasable = (z: Zona, x: number, y: number) => { const cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H) return false; const b = z.bloq[cy * z.W + cx]; return b === 0 || b === 3; };
export function libreCerca(z: Zona, x: number, y: number): [number, number] {
  for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const X = Math.round(x) + dx, Y = Math.round(y) + dy;
    if (pasable(z, X, Y)) return [X, Y];
  }
  return [Math.round(x), Math.round(y)];
}
/** ¿Se ve (y pasa un proyectil) en línea recta de a a b? */
export function lineaLibre(z: Zona, ax: number, ay: number, bx: number, by: number): boolean {
  // (a un cuarto de celda: a media celda una diagonal saltaba la esquina de un muro de una celda)
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 4);
  for (let i = 1; i < n; i++) { const t = i / n; const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; const b = z.bloq[Math.floor(y) * z.W + Math.floor(x)]; if (b === 1 || b === 2) return false; }
  return true;
}

/** A* en la grilla con 8 direcciones (sin cortar esquinas). Devuelve los puntos centrales de las celdas. */
/** `parcial` en el resultado: no se llegó (se acabó el presupuesto) y el camino va al punto más cercano que se encontró.
 *  `monticulo`: lista abierta en montículo, para búsquedas largas (no cambia las de siempre, que desempatan como antes). */
export function buscarCamino(z: Zona, ax: number, ay: number, bx: number, by: number, max = 4000, monticulo = false): [number, number][] | null {
  if (monticulo) return caminoLargo(z, ax, ay, bx, by, max);
  const W = z.W;
  let sx = Math.floor(ax), sy = Math.floor(ay), tx = Math.floor(bx), ty = Math.floor(by);
  if (!pasable(z, tx, ty)) { const q = libreCerca(z, tx, ty); tx = q[0]; ty = q[1]; }
  if (!pasable(z, sx, sy)) { const q = libreCerca(z, sx, sy); sx = q[0]; sy = q[1]; }
  if (sx === tx && sy === ty) return [[bx, by]];
  const g = new Map<number, number>(), de = new Map<number, number>();
  const abiertos: { k: number; f: number }[] = [];
  const s = sy * W + sx, t = ty * W + tx;
  g.set(s, 0); abiertos.push({ k: s, f: 0 });
  const h = (k: number) => { const x = k % W, y = (k / W) | 0, dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  let mejor = s, mejorH = h(s), n = 0;
  while (abiertos.length && n++ < max) {
    // montículo simple: buscar el menor (listas cortas)
    let bi = 0; for (let i = 1; i < abiertos.length; i++) if (abiertos[i].f < abiertos[bi].f) bi = i;
    const { k } = abiertos[bi]; abiertos[bi] = abiertos[abiertos.length - 1]; abiertos.pop();
    if (k === t) { mejor = t; break; }
    const x = k % W, y = (k / W) | 0, gk = g.get(k)!;
    const hk = h(k); if (hk < mejorH) { mejorH = hk; mejor = k; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy;
      if (!pasable(z, X, Y)) continue;
      if (dx && dy && (!pasable(z, x + dx, y) || !pasable(z, x, y + dy))) continue;
      const nk = Y * W + X, ng = gk + (dx && dy ? 1.414 : 1);
      if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); de.set(nk, k); abiertos.push({ k: nk, f: ng + h(nk) * 1.1 }); }
    }
  }
  const camino: [number, number][] = [];
  for (let k = mejor; k !== s; k = de.get(k)!) { camino.push([(k % W) + 0.5, ((k / W) | 0) + 0.5]); if (!de.has(k)) break; }
  camino.reverse();
  return suavizarCamino(z, ax, ay, bx, by, camino, mejor === t);
}
function suavizarCamino(z: Zona, ax: number, ay: number, bx: number, by: number, camino: [number, number][], llego: boolean): [number, number][] | null {
  if (llego && camino.length) camino[camino.length - 1] = [bx, by];
  // suavizar: saltar puntos con línea libre
  const out: [number, number][] = [];
  let ix = ax, iy = ay, i = 0;
  while (i < camino.length) {
    let j = camino.length - 1;
    while (j > i && !lineaPasable(z, ix, iy, camino[j][0], camino[j][1])) j--;
    out.push(camino[j]); ix = camino[j][0]; iy = camino[j][1]; i = j + 1;
  }
  if (!llego) (out as any).parcial = true;
  return out.length ? out : null;
}
/** A* con montículo binario (búsquedas de miles de nodos: rodear una sala grande o un muro largo). */
function caminoLargo(z: Zona, ax: number, ay: number, bx: number, by: number, max: number): [number, number][] | null {
  const W = z.W;
  let sx = Math.floor(ax), sy = Math.floor(ay), tx = Math.floor(bx), ty = Math.floor(by);
  if (!pasable(z, tx, ty)) { const q = libreCerca(z, tx, ty); tx = q[0]; ty = q[1]; }
  if (!pasable(z, sx, sy)) { const q = libreCerca(z, sx, sy); sx = q[0]; sy = q[1]; }
  if (sx === tx && sy === ty) return [[bx, by]];
  const g = new Map<number, number>(), de = new Map<number, number>(), cerr = new Set<number>();
  const hk: number[] = [], hf: number[] = [];
  const meter = (k: number, f: number) => { let i = hk.length; hk.push(k); hf.push(f); while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; hk[i] = hk[p]; hf[i] = hf[p]; i = p; } hk[i] = k; hf[i] = f; };
  const sacar = () => { const k0 = hk[0], k = hk.pop()!, f = hf.pop()!, n = hk.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; hk[i] = hk[c]; hf[i] = hf[c]; i = c; } hk[i] = k; hf[i] = f; } return k0; };
  const s = sy * W + sx, t = ty * W + tx;
  const h = (k: number) => { const x = k % W, y = (k / W) | 0, dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  g.set(s, 0); meter(s, 0);
  let mejor = s, mejorH = h(s), n = 0;
  while (hk.length && n < max) {
    const k = sacar(); if (cerr.has(k)) continue; cerr.add(k); n++;
    if (k === t) { mejor = t; break; }
    const x = k % W, y = (k / W) | 0, gk = g.get(k)!;
    const hh = h(k); if (hh < mejorH) { mejorH = hh; mejor = k; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const X = x + dx, Y = y + dy;
      if (!pasable(z, X, Y)) continue;
      if (dx && dy && (!pasable(z, x + dx, y) || !pasable(z, x, y + dy))) continue;
      const nk = Y * W + X, ng = gk + (dx && dy ? 1.414 : 1);
      if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); de.set(nk, k); meter(nk, ng + h(nk) * 1.1); }
    }
  }
  const camino: [number, number][] = [];
  for (let k = mejor; k !== s; k = de.get(k)!) { camino.push([(k % W) + 0.5, ((k / W) | 0) + 0.5]); if (!de.has(k)) break; }
  camino.reverse();
  return suavizarCamino(z, ax, ay, bx, by, camino, mejor === t);
}
/** Línea que deja pasar un cuerpo (0,3 casillas de cada lado): la de un punto se pega a las esquinas. */
export function lineaPasable(z: Zona, ax: number, ay: number, bx: number, by: number) {
  const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 3);
  for (let i = 1; i <= n; i++) { const t = i / n; const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; for (const [ox, oy] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) if (!pasable(z, x + ox, y + oy)) return false; }
  return true;
}

// ------------------------------------------------------------------ horror: lo que rodea a los jefes y a los lugares de misión
/** Qué pone cada acto (kit de gore y horror de la Forja): [id, variantes]. */
const HORROR_ACTO: Record<number, [string, string[]][]> = {
  1: [['hor_cabezas_picas', ['una', 'tres', 'cerco']], ['hor_cuervos_cadaver', ['suelo', 'horca']], ['hor_colgados', ['munecas', 'pies', 'ganchos']], ['hor_empalado', ['viejo']]],
  2: [['hor_jaula', ['cadaver', 'momia', 'antorcha']], ['hor_mesa_tortura', ['vacia', 'con_cuerpo', 'brasero']], ['hor_nido_huesos', ['chico', 'grande']], ['hor_pila_cadaveres', ['chica', 'grande']]],
  3: [['hor_altar', ['x', 'y']], ['hor_crucificado', ['madera', 'hierro']], ['hor_escritura_sangre', ['circulo', 'palabras', 'sello']]],
  4: [['hor_pared_carne', ['x', 'der']], ['hor_foso_sangre', ['piedra', 'carne']], ['hor_pila_cadaveres', ['quemada']], ['hor_empalado', ['tres']]],
  5: [['hor_pared_carne', ['x', 'der']], ['hor_foso_sangre', ['piedra', 'carne']], ['hor_pila_cadaveres', ['quemada']], ['hor_empalado', ['tres', 'uno']]],
};
HORROR_ACTO[6] = HORROR_ACTO[7] = [...HORROR_ACTO[1], ...HORROR_ACTO[2], ...HORROR_ACTO[3], ...HORROR_ACTO[4], ['hor_escritura_sangre', ['circulo', 'palabras', 'sello']]];
/** Lugares de misión con su escena propia: los que cuelgan del bosque y la guarida de Ciro en la cripta. */
const HORROR_MISION: Record<string, [string, string][]> = {
  a1_bosque: [['hor_colgados', 'pies'], ['hor_cuervos_cadaver', 'horca'], ['hor_colgados', 'munecas'], ['hor_cuervos_cadaver', 'suelo']],
  a1_cripta: [['hor_mesa_tortura', 'con_cuerpo'], ['hor_escritura_sangre', 'palabras'], ['hor_colgados', 'ganchos'], ['hor_cabezas_picas', 'tres'], ['hor_pila_cadaveres', 'chica']],
};
/** (24 dic 2026) la pared de carne es para pegarla a un muro: suelta en medio de la nieve era una plancha roja parada. A cielo abierto va la pila de muertos. `__carneSuelta` lo de antes. */
const horrorDe = (def: DefZona): [string, string[]][] => { const l = HORROR_ACTO[def.acto] ?? HORROR_ACTO[1]; return def.tipo === 'exterior' && !(globalThis as any).__carneSuelta ? l.map((q) => (q[0] === 'hor_pared_carne' ? ['hor_pila_cadaveres', ['chica', 'grande']] : q)) : l; };
function ambientarHorror(z: Zona, def: DefZona) {
  const k = new Constructor(z), r = rng(z.semilla * 7717 + 31);
  k.capa = 'horror';
  // nada cerca de entradas ni salidas (conectar() igual despeja lo que estorbe después)
  k.reserva = new Uint8Array(z.W * z.H);
  const res = (x: number, y: number, rr: number) => { for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H) k.reserva[Y * z.W + X] = 1; } };
  for (const e of Object.values(z.entradas)) res(e[0], e[1], 4);
  for (const s of z.salidas) res(s.cx, s.cy, 4);
  const poner = (id: string, v: string, cx: number, cy: number, d0 = 4) => {
    for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d = d0 + r() * 5; const o = k.poner(id, Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), v); if (o) return o; }
    return null;
  };
  const lista = horrorDe(def);
  // sala del jefe: 3 a 5 piezas alrededor, nunca encima de él (radio 4 a 9)
  const jf = z.spawns.find((s) => s.tipo === 'jefe');
  if (jf) { const n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const [id, vs] = lista[Math.floor(r() * lista.length)]; poner(id, vs[Math.floor(r() * vs.length)], jf.cx, jf.cy, 15); } }
  // la escena de la misión: cerca del centro de la zona, lejos de la entrada
  const esc = HORROR_MISION[def.id];
  if (esc) { const s = z.spawns.filter((q) => q.tipo !== 'jefe'); const c = s[Math.floor(s.length / 2)] ?? { cx: z.W / 2, cy: z.H / 2 }; for (const [id, v] of esc) poner(id, v, c.cx, c.cy); }
  // y alguna pieza suelta en las zonas de combate (rara: no tiene que estar en todas partes)
  if (r() < 0.45) { const s = z.spawns[Math.floor(r() * z.spawns.length)]; if (s && s.tipo !== 'jefe') { const [id, vs] = lista[Math.floor(r() * lista.length)]; poner(id, vs[Math.floor(r() * vs.length)], s.cx, s.cy); } }
}
// Lo que le da vida al escenario: matas, hongos, musgo y raíces donde crece algo, y telarañas, cráneos, huesos, velas y
// cuerpos donde hubo gente. Todo del tema de la zona, chico y SIN tapar el paso (no cambia por dónde se camina ni dónde
// quedó parado un héroe guardado). Va al final y con su propio azar: no mueve nada de lo que ya estaba generado.
const PAL_VIDA = ['pasto', 'hierba', 'helecho', 'hongo', 'seta', 'musgo', 'flor', 'junco', 'raiz', 'raices', 'zarza', 'liana', 'alga', 'coral', 'escarcha', 'planta', 'cardo', 'brote'];
const PAL_MACABRO = ['telar', 'craneo', 'calav', 'hueso', 'costill', 'sangre', 'cadaver', 'esquel', 'osario', 'vela', 'candel', 'lampara', 'linterna', 'cadena', 'gancho', 'restos', 'ceniza', 'mortaja', 'ofrenda'];
const SIN_AMBIENTE = /^(mis_|arma_|bot_|mon_|per_|jefe_|npc_|portal|com_|camp_|pue_|casa_|mur|borde|piso|par_arroyo|inf2_rio)|_sin_llama$|puerta|escalera|cofre|baul|altar|trono|puente/;
function ambientarVida(z: Zona, def: DefZona) {
  const t = tematicaDe(def); if (!t) return;
  const k = new Constructor(z), r = rng(z.semilla * 4099 + 977);
  k.reserva = new Uint8Array(z.W * z.H);
  const res = (x: number, y: number, rr: number) => { for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) { const X = Math.round(x) + dx, Y = Math.round(y) + dy; if (X >= 0 && Y >= 0 && X < z.W && Y < z.H) k.reserva[Y * z.W + X] = 1; } };
  for (const e of Object.values(z.entradas)) res(e[0], e[1], 3);
  for (const s of z.salidas) res(s.cx, s.cy, 3);
  const jf = z.spawns.find((s) => s.tipo === 'jefe'); if (jf) res(jf.cx, jf.cy, 10);
  // los catálogos del tema (los mismos de su decorado), más lo común
  const temas = [...new Set([...(t.disperso ?? []), ...(t.luces ?? []), ...(t.grande ?? [])].flatMap((q) => q.t as string[]))];
  const chico = (d: ObjetoDef) => !d.bloquea && !SIN_AMBIENTE.test(d.id) && (d.huella ?? [1, 1])[0] <= 2 && (d.huella ?? [1, 1])[1] <= 2;
  const vida = buscar(temas, PAL_VIDA).filter(chico), macabro = def.tipo === 'pueblo' ? [] : buscar([...temas, 'horror'], PAL_MACABRO).filter(chico);
  const area = z.W * z.H, nV = Math.floor(area / (def.tipo === 'mazmorra' ? 520 : def.tipo === 'pueblo' ? 700 : z.lugares ? 560 : 300)), nM = Math.floor(area / (def.tipo === 'mazmorra' ? 300 : z.lugares ? 950 : 620));
  const regar = (op: ObjetoDef[], n: number) => {
    if (!op.length) return;
    for (let i = 0, q = 0; i < n && q < n * 12; q++) {
      const d = op[Math.floor(r() * op.length)], v = d.variantes[Math.floor(r() * d.variantes.length)];
      const x = 2 + Math.floor(r() * (z.W - 4)), y = 2 + Math.floor(r() * (z.H - 4));
      if (z.bloq[y * z.W + x] || !z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] || (z.hueco && z.hueco[y * z.W + x])) continue;
      if (k.poner(d, x, y, v)) i++;
    }
  };
  k.capa = 'vida'; regar(vida, nV); k.capa = 'macabro'; regar(macabro, nM);
}
// ------------------------------------------------------------------ adornos con intención
// Rick (19 nov 2026): "dos cofres uno al lado del otro", "no quiero adornos por todos lados sin intención", y la vara es
// Diablo 2: mucho gore y una historia macabra. El riego al azar (el disperso del tema, ambientarVida) salía parejo como
// confeti y los cofres de cada paso (escenas, escondidos, interactivos, el de la sala del jefe) no se miraban entre sí.
// `curarAdornos` va al final de todo con su propio azar y ordena lo que quedó:
//  - cofres: ninguno a menos de D_COFRE de otro (primero el del jefe y la casa, después el de una escena, el escondido y el
//    suelto); el que sobra se muda junto a un grupo de élite lejos de los demás, y si no hay dónde, no sale. Los cofres de
//    adorno (sin tag) junto a uno de verdad se leían como cofres gemelos: se quitan. Urnas y barriles no se pegan al cofre.
//  - nada de riego en pasillos angostos, puertas ni junto a entradas y salidas.
//  - el gore suelto (huesos, cadáveres, restos, cadenas) se junta donde pasó algo: junto a las piezas de horror, las escenas,
//    la sala del jefe y las matanzas. Una matanza es una pieza nueva junto a cada campeón o único sin horror cerca: una pieza
//    de horror del acto, charcos de sangre y lo que se juntó. Las velas van a altares, lápidas, tumbas y santuarios. Las
//    telarañas solo pegadas a un muro.
//  - lo mismo repetido al lado (a menos de 6 celdas, 3,5 las matas) y más de N adornos sueltos por cuadro de 8 x 8 celdas
//    se ralea.
// Lo que se quita libera su celda (solo puede abrir paso, nunca cerrarlo). Lo que se muda o se agrega con bloqueo va donde
// todo el anillo alrededor queda libre (no parte el mapa) y sobre piso que se alcanza desde la entrada. Nada de esto se
// guarda: de la zona la partida solo guarda el mapa descubierto, por baldosa.
const D_COFRE = 10;
const CU_GORE = /^hor_|cadaver|cuerpo|empal|colgad|horca|jaula|craneo|calav|hueso|costill|esquel|osario|osament|tortura|crucific|picas|restos|mortaja|amortaj|ahorc|muerto|ahogado|sangre|cadena|gancho|buitres|tumba_reventada/;
const CU_VELA = /vela|candel|cirio|lampara_aceite/;
const CU_TELA = /telar/;
const CU_RITO = /altar|santuario|lapida|tumba|sarcof|ataud|trono|libro|estatua|cruz|obelisco|relicario|pila_agua|atril|embalsamar|pentagrama|osario|nichos|capilla|angel/;
const CU_ANCLA_GORE = /^hor_|horca|empal|jaula|pila_cad|tortura|crucific|picas|colgad|patibulo|cuervos_cadaver|nido_huesos|inf2_cuerpos|par_cadaver|des_esqueleto|ahg_red_huesos|pozo_huesos|trono_huesos|foso|cel_angel_caido|restos_batalla|pila_craneos/;
/** (entrega 8) El marco de la mina contra la roca: delante del derrumbe que rellena el hueco de atrás (capa `relleno`, que es
 * fondo y no adorno) se lee como el marco contra la pared de la galería, no como dos cosas montadas. Ese par no se desmonta. */
function marcoAnteFondo(a: ObjZ, b: ObjZ) {
  if ((globalThis as any).__entibadoE7) return false;
  const m = (o: ObjZ) => o.capa === 'pared' && /^(min_puntal|cue_puntal|min_linternas_cuerda)$/.test(o.id);
  return (m(a) && b.capa === 'relleno') || (m(b) && a.capa === 'relleno');
}
const CU_ESTRUCTURA = /muro|pared|muralla|almena|penasco|risco|nichos|reja|puerta|escalera|portal|piedra_viaje|borde|puente|riel|^via|isla|rio_|arroyo|dec_escalon|^casa_|esquina/;
const CU_FALSO = /cofre|arcon|baul/;
const CAPA_RIEGO = new Set(['riego', 'vida', 'macabro']);
/** Los guardianes de los cinco sellos (actos 1 a 5): donde pelean va el sello roto y el paso de Vesperio. */
const MONSTRUOS_JEFE = new Set(['abadesa', 'rey_sin_sombra', 'madre_cienaga', 'rey_escarcha', 'senor_demonio']);
const CAJAS = CAJAS_SPRITE as unknown as Record<string, [number, number, number, number]>;
/** Lo que va contra el muro de atrás bajo tierra (5a de `curarAdornos`): 'largo' corre a lo largo del muro (con su variante
 * `_der` contra el muro oeste), 'suelto' va con su huella pegado al muro. La variante sale al azar de las del catálogo. */
type FilaPared = [string, 'largo' | 'suelto'];
const P_NEUTRO: FilaPared[] = [['cri_cadenas_pared', 'largo'], ['cri_candelabro_pared', 'largo'], ['cri_estandarte', 'suelto'], ['cri_candelabro', 'suelto'], ['cri_vasijas', 'suelto'], ['mue_velas', 'suelto'], ['cri_pila_craneos', 'suelto']];
const P_CRIPTA: FilaPared[] = [['cat2_hornacina_velas', 'largo'], ['cat2_placa_mortuoria', 'largo'], ['cat2_tumba_toba', 'largo'], ['cri_fresco', 'largo'], ['cat2_momias_pared', 'largo'], ['cat2_raices', 'largo'], ['cri_cofres_osarios', 'suelto'], ['cri_lampara_aceite', 'suelto'], ['cri_crucifijo', 'suelto'], ['cat2_huesos_suelo', 'suelto']];
const PARED_TEMA: Record<string, FilaPared[]> = {
  obra: P_NEUTRO, cripta: [...P_NEUTRO, ...P_CRIPTA], catacumbas: [...P_NEUTRO, ...P_CRIPTA], abadia: [...P_NEUTRO, ...P_CRIPTA, ['mon_tapiz', 'suelto']],
  catedral_ahogada: [['cri_cadenas_pared', 'largo'], ['cat2_hornacina_velas', 'largo'], ['cat2_placa_mortuoria', 'largo'], ['cri_fresco', 'largo'], ['ahg_algas_colgantes', 'suelto'], ['ahg_nasa', 'suelto'], ['ahg_barril_marino', 'suelto'], ['ahg_cruz_marinos', 'suelto'], ['cri_vasijas', 'suelto']],
  tumba: [['cri_cadenas_pared', 'largo'], ['cri_candelabro_pared', 'largo'], ['cat2_momias_pared', 'largo'], ['cat2_tumba_toba', 'largo'], ['cat2_hornacina_velas', 'largo'], ['tum_canopos', 'suelto'], ['cri_vasijas', 'suelto'], ['mue_velas', 'suelto'], ['cri_pila_craneos', 'suelto']],
  templo: [['cri_cadenas_pared', 'largo'], ['cat2_raices', 'largo'], ['cat2_hornacina_velas', 'largo'], ['cri_vasijas', 'suelto'], ['cri_pila_craneos', 'suelto'], ['mue_velas', 'suelto'], ['tem_pedestal_orbe', 'suelto']],
  infierno: [['cri_cadenas_pared', 'largo'], ['inf2_estandarte', 'suelto'], ['inf2_craneo', 'suelto'], ['inf_huesos', 'suelto'], ['inf2_ganchos', 'suelto'], ['cri_pila_craneos', 'suelto']],
  santuario: [['cri_cadenas_pared', 'largo'], ['cri_candelabro_pared', 'largo'], ['for2_estandarte', 'suelto'], ['for2_pertrechos', 'suelto'], ['for_cristales', 'suelto'], ['cri_candelabro', 'suelto']],
  fortaleza: [['cri_cadenas_pared', 'largo'], ['cri_candelabro_pared', 'largo'], ['for2_estandarte', 'suelto'], ['for2_pertrechos', 'suelto'], ['cri_candelabro', 'suelto']],
  celestial_interior: [['cel_estandarte', 'suelto'], ['cel_candelabro_oro', 'suelto'], ['cel_anfora_oro', 'suelto'], ['cel_cadena_dorada', 'suelto']],
  celestial_islas: [['cel_estandarte', 'suelto'], ['cel_candelabro_oro', 'suelto'], ['cel_anfora_oro', 'suelto']],
  abismo: [['abi_cadena', 'suelto'], ['abi_runa', 'suelto'], ['abi_reliquia', 'suelto'], ['cri_pila_craneos', 'suelto']],
  hielo: [['cri_cadenas_pared', 'largo'], ['hie_cristales', 'suelto'], ['hie_cuerpo', 'suelto'], ['cat_monton_huesos', 'suelto']],
  cueva: [['cat2_raices', 'largo'], ['cat_monton_huesos', 'suelto'], ['cri_vasijas', 'suelto'], ['mue_velas', 'suelto'], ['cat2_huesos_suelo', 'suelto']],
  // (21 nov 2026: las cadenas de pared traen su lienzo de ladrillo: contra la roca de la mina y de la cueva se leían como pilares de obra)
  mina: [['cue_puntal', 'suelto'], ['min_herramientas', 'suelto'], ['cat_monton_huesos', 'suelto'], ['mue_velas', 'suelto']],
};
const RINCON_OBRA: [string, string][] = [['cem2_velas_tumba', 'derretidas'], ['cem2_velas_tumba', 'en_calavera'], ['cem2_velas_tumba', 'altarcito'], ['cat_monton_huesos', 'de_calaveras'], ['cat_monton_huesos', 'chico'], ['cri_telarana', 'esquina']];
const RINCON_CUEVA: [string, string][] = [['cat_monton_huesos', 'chico'], ['cem2_velas_tumba', 'derretidas'], ['min_herramientas', 'apoyadas'], ['cri_telarana', 'esquina']];
const DM_FIJO = /^(arb_macizo|sed_brasa|sed_sello_roto|ves_rastro|acto_hito)$|columna|pilar/;
function desmontar(z: Zona, quitar: Set<ObjZ>, fijos: Set<ObjZ>, sacar: (o: ObjZ) => void, reubicar: (o: ObjZ, ok: (x: number, y: number) => boolean) => boolean) {
  const peso = (o: ObjZ) => {
    if (o.tag || fijos.has(o) || CU_ESTRUCTURA.test(o.id) || DM_FIJO.test(o.id)) return 9;
    const c = o.capa ?? '';
    if (c === 'relleno' || c === 'umbral' || c === 'garganta' || c === 'jefe' || c === 'horror' || c === 'escondido' || c === 'interactivo') return 9;
    return c === 'escena' || c === 'matanza' || c === 'relato' ? 5 : c === 'vineta' ? 3 : c === 'macabro' ? 2 : 1;
  };
  type Caja = { o: ObjZ; k: [number, number, number, number]; x0: number; y0: number; x1: number; y1: number; a: number; p: number };
  const caja = (c: Caja, cx: number, cy: number) => { const sx = (cx - cy) * 16, sy = (cx + cy) * 8; c.x0 = sx - c.k[2]; c.y0 = sy - c.k[3]; c.x1 = c.x0 + c.k[0]; c.y1 = c.y0 + c.k[1]; };
  const L: Caja[] = [];
  for (const o of z.objetos) { if (quitar.has(o)) continue; const k = CAJAS[o.id + '|' + o.v]; if (!k) continue; const c: Caja = { o, k, x0: 0, y0: 0, x1: 0, y1: 0, a: k[0] * k[1], p: peso(o) }; caja(c, o.cx, o.cy); L.push(c); }
  const pisa = (a: Caja, b: Caja) => { const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return ix <= 0 || iy <= 0 ? 0 : (ix * iy) / Math.min(a.a, b.a); };
  const prueba: Caja = { o: L[0]?.o, k: [0, 0, 0, 0], x0: 0, y0: 0, x1: 0, y1: 0, a: 0, p: 0 };
  for (let i = 0; i < L.length; i++) { const a = L[i]; if (quitar.has(a.o)) continue;
    for (let j = 0; j < L.length; j++) { if (j === i) continue; const b = L[j]; if (quitar.has(b.o) || (a.p === 9 && b.p === 9) || pisa(a, b) < 0.55) continue;
      const pierde = a.p !== b.p ? (a.p < b.p ? a : b) : a.a < b.a ? a : b;
      if (marcoAnteFondo(a.o, b.o)) continue;
      if (pierde.p === 9) continue;
      // lo que no bloquea primero se corre a un sitio cerca donde no pise a nadie (la densidad no baja); lo que bloquea sale (correrlo
      // cerraba arena)
      prueba.k = pierde.k; prueba.a = pierde.a;
      const ok = (x: number, y: number) => { caja(prueba, x, y); return L.every((q) => q === pierde || quitar.has(q.o) || pisa(prueba, q) < 0.3); };
      if ((!pierde.o.bloquea || pierde.o.capa === 'escena') && pierde.o.capa !== 'pared' && reubicar(pierde.o, ok)) caja(pierde, pierde.o.cx, pierde.o.cy); else if (pierde.o.capa === 'escena') continue; else sacar(pierde.o);  // (la escena se corre pero no se desarma)
      if (pierde === a) break;
    } }
}
/** El asiento del jefe y sus braseros por tema (oleada 2: la puesta en escena del ruedo). */
const FOCO_JEFE: Record<string, [string, string | undefined]> = {
  paramo: ['par_santuario', 'capilla'], cementerio: ['cem2_mausoleo_gotico', 'profanado'], abadia: ['mon_catedra', 'abadia'], catacumbas: ['cat_trono_angel', 'pozo'],
  cripta: ['mis_trono_huesos', undefined], mina: ['mis_trono_huesos', undefined], cueva: ['mis_trono_huesos', undefined], desierto: ['des_trono_sol', 'dorado'], tumba: ['des_trono_sol', 'dorado'],
  templo: ['sel_cabeza_idolo', 'partida'], selva: ['sel_cabeza_idolo', 'semienterrada'], nieve: ['nie_altar_antiguos', 'despierto'], hielo: ['hie2_trono', undefined],
  infierno: ['inf2_trono', undefined], santuario: ['for2_trono', 'dosel'], fortaleza: ['for2_trono', 'trono'], abismo: ['abi_trono', undefined],
  ahogada: ['mon_catedra', 'ahogada'], catedral_ahogada: ['mon_catedra', 'ahogada'], celestial: ['cel_trono_respaldo', 'partido'], celestial_interior: ['cel_trono_respaldo', 'con_halo'], celestial_islas: ['cel_trono_copa', 'volcada'],
};
const BRASERO_JEFE: Record<string, string> = {
  cueva: 'cue_antorcha', mina: 'cue_antorcha', cripta: 'cri_brasero_huesos', catacumbas: 'cri_brasero_huesos', desierto: 'tum_brasero', tumba: 'tum_brasero', templo: 'tem_brasero', selva: 'tem_brasero', nieve: 'nie2_brasero',
  hielo: 'hie2_brasero', infierno: 'inf2_brasero', santuario: 'for2_brasero', fortaleza: 'for2_brasero', abismo: 'arc_brasero', celestial: 'cel_brasero_blanco', celestial_interior: 'cel_brasero_blanco', celestial_islas: 'cel_brasero_blanco',
};
function curarAdornos(z: Zona, def: DefZona) {
  if ((globalThis as any).__sinCurar) return;
  const { W, H, tw } = z, r = rng(z.semilla * 6007 + 1777), N = W * H;
  const x0De = (o: ObjZ) => Math.round(o.cx - (o.hw - 1) / 2), y0De = (o: ObjZ) => Math.round(o.cy - (o.hh - 1) / 2);
  const d = (a: { cx: number; cy: number }, b: { cx: number; cy: number }) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
  const piso = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && !!z.pisos[Math.floor(y / 5) * tw + Math.floor(x / 5)] && !(z.hueco && z.hueco[y * W + x]);
  const pasa = (i: number) => z.bloq[i] === 0 || z.bloq[i] === 3;
  const fijos = new Set<ObjZ>(); for (const s of z.salidas) { if (s.obj) fijos.add(s.obj); for (const o of s.piezas ?? []) fijos.add(o); } for (const o of z.objetos) if (o.capa === 'monumento') fijos.add(o);
  const quitar = new Set<ObjZ>(), toca: number[] = [];
  const planos = new Map<string, boolean>(), plano = (id: string) => { let v = planos.get(id); if (v === undefined) { v = !!defPorId(id)?.plano; planos.set(id, v); } return v; };
  // qué cubren los objetos antes de tocar nada (2 bloquea, 1 ocupa): una celda bloqueada sin objeto que la bloquee (la roca
  // de la costa, el agua del pueblo, la roca de las cuevas) no se abre nunca
  const cubreDe = () => {
    const c = new Uint8Array(N);
    for (const o of z.objetos) {
      if (quitar.has(o) || plano(o.id)) continue;
      const a = x0De(o), b = y0De(o), v = o.bloquea ? 2 : 1;
      for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H && c[y * W + x] < v) c[y * W + x] = v;
    }
    return c;
  };
  const cubre0 = cubreDe();
  const soltar = (o: ObjZ) => { const a = x0De(o), b = y0De(o); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) toca.push(y * W + x); };
  const sacar = (o: ObjZ) => { if (quitar.has(o)) return; quitar.add(o); soltar(o); };
  // lo que se alcanza desde la entrada
  const alcanza = new Uint8Array(N); { const e0 = z.entradas.arriba ?? Object.values(z.entradas)[0]; const i0 = e0 ? Math.floor(e0[1]) * W + Math.floor(e0[0]) : -1;
    if (i0 >= 0 && pasa(i0)) { const pila = [i0]; alcanza[i0] = 1; while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!alcanza[j] && pasa(j)) { alcanza[j] = 1; pila.push(j); } } } } }
  // ancho del paso en cada celda (lo menor entre la corrida en x y en y): un pasillo o una puerta miden 6 o menos
  const ancho = new Uint8Array(N);
  { const cx = new Uint16Array(N), cy = new Uint16Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W;) { if (!pasa(y * W + x)) { x++; continue; } let e = x; while (e < W && pasa(y * W + e)) e++; for (let q = x; q < e; q++) cx[y * W + q] = e - x; x = e; }
    for (let x = 0; x < W; x++) for (let y = 0; y < H;) { if (!pasa(y * W + x)) { y++; continue; } let e = y; while (e < H && pasa(e * W + x)) e++; for (let q = y; q < e; q++) cy[q * W + x] = e - y; y = e; }
    for (let i = 0; i < N; i++) ancho[i] = Math.min(255, cx[i], cy[i]); }
  // junto a entradas y salidas
  const puerta = new Uint8Array(N);
  for (const [px, py] of [...Object.values(z.entradas), ...z.salidas.map((s) => [s.cx, s.cy] as [number, number])]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const X = Math.round(px) + dx, Y = Math.round(py) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) puerta[Y * W + X] = 1; }
  const enPaso = (o: ObjZ) => { const i = Math.round(o.cy) * W + Math.round(o.cx); return i < 0 || i >= N || puerta[i] || (pasa(i) && ancho[i] <= 6); };
  // ¿cabe una huella aquí? libre, con piso, lejos del paso y con todo el anillo de alrededor libre del todo (bloq 0): así ni
  // lo que bloquea ni lo que solo ocupa (bloq 3, que la siembra de grupos y el arreglo de pasos cuentan como lleno) parten
  // el piso en dos. Lo plano no ocupa nada y no pide anillo
  // lo plano (círculos, sellos, charcos) no toca `bloq`: se marca aparte para no poner nada encima, y tampoco junto a una
  // piedra de viaje o un lugar de gente
  const bajoPlano = new Uint8Array(N);
  for (const o of z.objetos) if (plano(o.id)) { const a = x0De(o), b = y0De(o); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) bajoPlano[y * W + x] = 1; }
  for (const m of z.marcas) if (m.tipo !== 'cofre') for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const X = Math.round(m.cx) + dx, Y = Math.round(m.cy) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) bajoPlano[Y * W + X] = 1; }
  let enClaro = false; // (solo las matanzas entran al medio de una sala o de un claro)
  const jfR = z.spawns.find((s) => s.tipo === 'jefe');
  const cabe = (cx: number, cy: number, hw: number, hh: number, plano0 = false) => {
    const a = Math.round(cx - (hw - 1) / 2), b = Math.round(cy - (hh - 1) / 2), m = plano0 ? 0 : 1;
    if (jfR && !plano0 && Math.max(Math.abs(cx - jfR.cx), Math.abs(cy - jfR.cy)) < 11 + Math.max(hw, hh) / 2) return false; // (el ruedo del jefe queda libre)
    for (let y = b - m; y < b + hh + m; y++) for (let x = a - m; x < a + hw + m; x++) {
      if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false;
      const i = y * W + x, dentro = x >= a && y >= b && x < a + hw && y < b + hh;
      if (dentro ? z.bloq[i] !== 0 || (!enClaro && z.claros && z.claros[i] && !plano0) || bajoPlano[i] || !piso(x, y) || !alcanza[i] || puerta[i] || ancho[i] <= 7 : z.bloq[i] !== 0) return false;
    }
    return true;
  };
  const ocupar = (o: ObjZ) => { const a = x0De(o), b = y0De(o); if (plano(o.id)) return; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) { const i = y * W + x; if (o.bloquea) z.bloq[i] = 1; else if (!z.bloq[i]) z.bloq[i] = 3; } };
  // un lugar en el anillo de radio [r0, r1] alrededor de (cx, cy)
  const lugar = (cx: number, cy: number, r0: number, r1: number, hw: number, hh: number, plano0: boolean, lejosDe?: (x: number, y: number) => boolean): [number, number] | null => {
    for (let k = 0; k < 40; k++) { const a = r() * Math.PI * 2, q = r0 + r() * (r1 - r0), x = Math.round(cx + Math.cos(a) * q), y = Math.round(cy + Math.sin(a) * q); if (lejosDe && !lejosDe(x, y)) continue; if (cabe(x, y, hw, hh, plano0)) return [x, y]; }
    return null;
  };
  const mudar = (o: ObjZ, x: number, y: number) => { soltar(o); o.cx = x; o.cy = y; ocupar(o); };
  const quitarMarca = (o: ObjZ, tipo: string) => { const i = z.marcas.findIndex((m) => m.tipo === tipo && Math.abs(m.cx - o.cx) <= 1.5 && Math.abs(m.cy - o.cy) <= 1.5); if (i >= 0) z.marcas.splice(i, 1); return i; };
  const elites = z.spawns.filter((s) => s.tipo === 'unico' || s.tipo === 'campeon'), grupos = z.spawns.filter((s) => s.tipo !== 'jefe');

  // 1. cofres
  const prio = (o: ObjZ) => (o.capa === 'jefe' || o.dato?.casa ? 0 : o.capa === 'escena' ? 1 : o.dato?.escondido ? 2 : 3);
  const cofres = z.objetos.filter((o) => o.tag === 'cofre' && !fijos.has(o)).map((o, i) => ({ o, i })).sort((a, b) => prio(a.o) - prio(b.o) || a.i - b.i).map((q) => q.o);
  const quedan: ObjZ[] = [];
  const lejosCofres = (x: number, y: number) => quedan.every((c) => Math.hypot(c.cx - x, c.cy - y) >= D_COFRE) && !Object.values(z.entradas).some(([a, b]) => Math.hypot(a - x, b - y) < 8);
  for (const c of cofres) {
    if (quedan.every((q) => d(q, c) >= D_COFRE)) { quedan.push(c); continue; }
    // se muda junto a un grupo (mejor un campeón o un único) que no tenga cofre cerca: el cofre lo cuida alguien
    let dest: [number, number] | null = null;
    for (const s of [...elites, ...grupos]) { if (!lejosCofres(s.cx, s.cy)) continue; dest = lugar(s.cx, s.cy, 3, 6, c.hw, c.hh, false, lejosCofres); if (dest) break; }
    const mi = quitarMarca(c, 'cofre');
    if (dest) { mudar(c, dest[0], dest[1]); quedan.push(c); if (mi >= 0) z.marcas.push({ tipo: 'cofre', cx: c.cx, cy: c.cy }); }
    else sacar(c);
  }
  // los cofres de adorno (sin tag) junto a uno de verdad o a otro de adorno se leían como cofres gemelos
  const falsos: ObjZ[] = [];
  for (const o of z.objetos) {
    if (o.tag || fijos.has(o) || o.capa === 'relleno' || !CU_FALSO.test(o.id)) continue;
    if (quedan.some((c) => d(c, o) < D_COFRE) || falsos.some((c) => d(c, o) < D_COFRE)) sacar(o); else falsos.push(o);
  }
  // urnas y barriles: ni pegados al cofre ni uno encima del otro
  const romper: ObjZ[] = [];
  for (const o of z.objetos) {
    if (o.tag !== 'romper' || quitar.has(o)) continue;
    if (quedan.some((c) => d(c, o) < 4) || romper.some((c) => d(c, o) < 2.5) || enPaso(o)) sacar(o); else romper.push(o);
  }

  // 2. el riego suelto: fuera de pasillos, puertas y entradas
  const chico = (o: ObjZ) => !o.tag && !fijos.has(o) && CAPA_RIEGO.has(o.capa ?? '') && o.hw * o.hh <= 4 && !CU_ESTRUCTURA.test(o.id);
  const riego = z.objetos.filter((o) => chico(o) && !quitar.has(o));
  // (el gore y las velas del paso no se pierden: se mudan con los suyos más abajo)
  const delPaso = new Set<ObjZ>();
  for (const o of riego) if (enPaso(o)) { if (!o.bloquea && (CU_GORE.test(o.id) || CU_VELA.test(o.id))) delPaso.add(o); else sacar(o); }

  // 3. dónde pasó algo: las piezas de horror, las escenas, la sala del jefe; y las matanzas nuevas junto a los de élite
  const anclas: { cx: number; cy: number; n: number; r0?: number; r1?: number }[] = [];
  for (const o of z.objetos) if (!quitar.has(o) && !CAPA_RIEGO.has(o.capa ?? '') && CU_ANCLA_GORE.test(o.id)) anclas.push({ cx: o.cx, cy: o.cy, n: 0 });
  const jf = z.spawns.find((s) => s.tipo === 'jefe'); if (jf) anclas.push({ cx: jf.cx, cy: jf.cy, n: 0, r0: 11.5, r1: 15 });
  if (def.tipo !== 'pueblo') {
    const lista = horrorDe(def);
    // (una cada 3500 celdas más o menos, de 2 a 5: primero junto a los de élite, después junto a un grupo cualquiera)
    // (en las mazmorras más seguidas: es donde pasa lo peor, y el gore suelto que no cabe se perdía. Rick: mucho gore)
    const obra = def.tipo === 'mazmorra';
    let hechas = 0; const tope = obra ? Math.max(4, Math.min(9, Math.round((W * H) / 1700))) : Math.max(2, Math.min(5, Math.round((W * H) / 3500)));
    for (const s of [...elites, ...grupos.filter((q) => q.tipo === 'grupo')]) {
      if (hechas >= tope || anclas.some((a) => d(a, s) < (obra ? 10 : 14))) continue;
      const [id, vs] = lista[Math.floor(r() * lista.length)], dd = defPorId(id); if (!dd) continue;
      const v = vs[Math.floor(r() * vs.length)], [hw, hh] = huellaDe(dd, v), bl = !!dd.bloquea && !dd.plano;
      enClaro = true; const p = lugar(s.cx, s.cy, z.claros ? 5 : 3, z.claros ? 8.5 : 7, hw, hh, !!dd.plano, (x, y) => quedan.every((c) => Math.hypot(c.cx - x, c.cy - y) >= 4)); enClaro = false; if (!p) continue;
      const o: ObjZ = { id, v, cx: p[0], cy: p[1], hw, hh, bloquea: bl, capa: 'matanza' }; z.objetos.push(o); ocupar(o);
      // la sangre de lo que pasó: charcos y rastros planos alrededor (no tocan el paso)
      for (const sv of ['charco', 'rastro', 'salpicadura'].slice(0, 2 + Math.floor(r() * 2))) {
        const q = lugar(p[0], p[1], 2, 4.5, 2, 2, true); if (!q) continue;
        z.objetos.push({ id: 'cri_sangre_seca', v: sv, cx: q[0], cy: q[1], hw: 2, hh: 2, bloquea: false, capa: 'matanza' });
        for (let y = q[1]; y < q[1] + 2; y++) for (let x = q[0]; x < q[0] + 2; x++) bajoPlano[y * W + x] = 1;
      }
      anclas.push({ cx: p[0], cy: p[1], n: 0 }); hechas++;
    }
  }
  // 3b. el relato de cada campamento (oleada 2, Rick: "gore con intención", "que cada claro cuente qué pasó"). Antes la matanza
  // era una pieza de horror con dos charcos junto a 2 a 5 grupos y nada llevaba a ella. Ahora cada campamento tiene su
  // escena, compuesta contra el fondo (del lado contrario a por donde llega el héroe) y con un rastro que la anuncia desde
  // el frente: el único guarda una OFRENDA A LA SED (una brasa caída, `sed_brasa`, con cuerpos bebidos de rodillas
  // alrededor: lo que Aun-Saar toca no sangra, queda seco); los campeones, una ÚLTIMA DEFENSA (barricada, los muertos del
  // acto detrás, la sangre); los comunes, por turno, el CAMPAMENTO QUE COME (fogata, asador y lo arrastrado hasta ahí), los
  // BEBIDOS (dos o tres cuerpos secos sin una gota) o solo el RASTRO. Y en la zona de un guardián de los actos 1 a 5, EL PASO
  // DE VESPERIO: velas apagadas en fila, la partitura clavada y su atril en el camino a la sala, y el sello roto bajo el
  // jefe. Capa 'relato': lo que bloquea va al borde del claro (7,5 a 11 del centro), los cuerpos se pisan, respeta cofres y entradas. `__sinRelatos` lo apaga.
  if (def.tipo !== 'pueblo' && !def.casa && !(globalThis as any).__sinRelatos) {
    const defDe = (id: string) => defPorId(id);
    const sup = def.tema === 'nieve' || def.tema === 'hielo' ? 'nieve' : def.tipo === 'mazmorra' ? 'piedra' : 'tierra';
    const libreEnt = (x: number, y: number) => !Object.values(z.entradas).some(([ex, ey]) => Math.hypot(ex - x, ey - y) < 7) && quedan.every((c) => Math.hypot(c.cx - x, c.cy - y) >= 3) && grupos.every((g) => Math.hypot(g.cx - x, g.cy - y) >= 6.5); // (nada del relato en el medio de otro campamento)
    const pon = (id: string, v: string | undefined, cx: number, cy: number, r0: number, r1: number, donde?: (x: number, y: number) => boolean, suelto = false): ObjZ | null => {
      const dd = defDe(id); if (!dd) return null; const vv = v && dd.variantes.includes(v) ? v : dd.variantes[Math.floor(r() * dd.variantes.length)];
      const [hw, hh] = huellaDe(dd, vv), bl = !!dd.bloquea && !dd.plano && !suelto;
      enClaro = true; const p = lugar(cx, cy, r0, r1, hw, hh, !!dd.plano, (x, y) => libreEnt(x, y) && (!donde || donde(x, y))); enClaro = false; if (!p) return null;
      // (los cuerpos y lo bajo del relato se pisan: no ocupan la arena. Solo cuenta lo que bloquea de verdad)
      const o: ObjZ = { id, v: vv, cx: p[0], cy: p[1], hw, hh, bloquea: bl, capa: 'relato' }; z.objetos.push(o); if (bl) ocupar(o);
      if (dd.plano || !bl) for (let y = y0De(o); y < y0De(o) + hh; y++) for (let x = x0De(o); x < x0De(o) + hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) bajoPlano[y * W + x] = 1;
      return o;
    };
    /** El asiento del jefe donde no cabía: detrás (lo más opuesto a la entrada), a 13 a 19 del jefe, sobre piso que se alcanza,
     * sin tocar roca ni muro ni nada que no sea adorno suelto; lo suelto que pisa sale y el tesoro se muda a sus pies. */
    const asientoForzado = (id: string, v: string | undefined, jf: { cx: number; cy: number }, cos: (x: number, y: number) => number): ObjZ | null => {
      const dd = defDe(id); if (!dd) return null; const vv = v && dd.variantes.includes(v) ? v : dd.variantes[0], [hw, hh] = huellaDe(dd, vv);
      const TESORO = /^(tesoro_pila|saco_monedas|caliz|corona_suelo|jarron_oro|oro_monton)$/;
      const suelto = (o: ObjZ) => !o.tag && !fijos.has(o) && o.capa !== 'jefe' && o.capa !== 'escena' && o.capa !== 'umbral' && o.capa !== 'relato' && !/cofre|salida|portal|piedra_viaje/.test(o.id);
      const cand: [number, number, number][] = [];
      for (let q = 13; q <= 19; q += 1) for (let k = 0; k < 48; k++) { const a = (k / 48) * Math.PI * 2, x = Math.round(jf.cx + Math.cos(a) * q), y = Math.round(jf.cy + Math.sin(a) * q), c = cos(x, y); if (c < 0.45) cand.push([x, y, c + q * 0.02]); }
      cand.sort((p, q) => p[2] - q[2]);
      for (const [x, y] of cand) {
        const a0 = Math.round(x - (hw - 1) / 2), b0 = Math.round(y - (hh - 1) / 2); let ok = true;
        for (let yy = b0 - 1; yy < b0 + hh + 1 && ok; yy++) for (let xx = a0 - 1; xx < a0 + hw + 1 && ok; xx++) {
          if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) { ok = false; break; }
          const i = yy * W + xx; if (!piso(xx, yy) || !alcanza[i] || puerta[i] || (z.hueco && z.hueco[i])) ok = false; else if ((z.bloq[i] === 1 || z.bloq[i] === 2) && cubre0[i] < 2) ok = false; // (roca, muro o agua: no)
        }
        if (!ok || Math.max(Math.abs(x - jf.cx), Math.abs(y - jf.cy)) < 11 + Math.max(hw, hh) / 2) continue;
        const pisa = (o: ObjZ) => !quitar.has(o) && x0De(o) < a0 + hw + 1 && x0De(o) + o.hw > a0 - 1 && y0De(o) < b0 + hh + 1 && y0De(o) + o.hh > b0 - 1;
        const estorban = z.objetos.filter(pisa); if (estorban.some((o) => !suelto(o))) continue;
        const tesoro = estorban.filter((o) => TESORO.test(o.id));
        for (const o of estorban) sacar(o);
        // (las celdas que solo cubría lo que sale quedan libres ya, para que el asiento y el tesoro entren)
        for (let yy = b0 - 1; yy < b0 + hh + 1; yy++) for (let xx = a0 - 1; xx < a0 + hw + 1; xx++) { const i = yy * W + xx; if (z.bloq[i] === 1 || z.bloq[i] === 3) if (!z.objetos.some((o) => !quitar.has(o) && !plano(o.id) && xx >= x0De(o) && xx < x0De(o) + o.hw && yy >= y0De(o) && yy < y0De(o) + o.hh)) z.bloq[i] = 0; }
        const o: ObjZ = { id, v: vv, cx: x, cy: y, hw, hh, bloquea: !!dd.bloquea && !dd.plano, capa: 'jefe' }; z.objetos.push(o); ocupar(o);
        // el tesoro a los pies del asiento, del lado del jefe
        { const L = Math.hypot(x - jf.cx, y - jf.cy) || 1, tx = -(y - jf.cy) / L, ty = (x - jf.cx) / L, R = Math.max(hw, hh) / 2 + 1.5;
          tesoro.forEach((t, k) => { const s = k % 2 ? -1 : 1, e = R + Math.floor(k / 2) * 2.2, px = Math.round(x + tx * s * e), py = Math.round(y + ty * s * e);
            if (piso(px, py) && z.bloq[py * W + px] === 0 && alcanza[py * W + px] && Math.hypot(px - jf.cx, py - jf.cy) >= 11.5) { quitar.delete(t); t.cx = px; t.cy = py; ocupar(t); } }); }
        return o;
      }
      return null;
    };
    const DIRS = ['e', 'se', 's', 'so', 'o', 'no', 'n', 'ne'];
    /** Rastro plano de `a` hacia `b`: arrastre cerca de donde termina, huellas y gotas más lejos. */
    const rastro = (ax: number, ay: number, bx: number, by: number) => {
      const L = Math.hypot(bx - ax, by - ay); if (L < 5) return; const dir = DIRS[((Math.round(Math.atan2(by - ay, bx - ax) / (Math.PI / 4)) % 8) + 8) % 8];
      for (let t = 2.5, k = 0; t < L - 2; t += 4.6, k++) {
        const x = Math.round(ax + ((bx - ax) * t) / L), y = Math.round(ay + ((by - ay) * t) / L), falta = L - t;
        const [id, v] = falta < 7 ? ['gore_rastro', `${sup}_${dir}`] : k % 2 ? ['gore_gotas', `${sup}_dispersas`] : ['gore_huellas', `${sup}_${dir}`];
        const dd = defDe(id); if (!dd || !dd.variantes.includes(v)) continue;
        let ok = true; for (let yy = y - 1; yy <= y + 1 && ok; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1 || !piso(xx, yy) || z.bloq[yy * W + xx] === 1 || z.bloq[yy * W + xx] === 2 || bajoPlano[yy * W + xx]) { ok = false; break; }
        if (!ok) continue;
        z.objetos.push({ id, v, cx: x, cy: y, hw: 3, hh: 3, bloquea: false, capa: 'relato' });
        for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) bajoPlano[yy * W + xx] = 1;
      }
    };
    const MUERTO: Record<number, [string, string[]]> = { 1: ['par_cadaver', ['campesino', 'soldado', 'flechado']], 2: ['par_cadaver', ['soldado', 'esqueleto', 'flechado']], 3: ['sel2_cadaver', []], 4: ['nie2_cadaver', []], 5: ['inf2_cuerpos', ['calcinado', 'arrastrado', 'desollado']], 6: ['ahg_marino_ahogado', ['tendido', 'boca_abajo', 'enredado']], 7: ['sed_cuerpo_seco', ['tendido', 'boca_abajo', 'sentado']] };
    // (entrega 4: en los actos 5 a 7 el muerto era el soldado de la fortaleza en todas partes; ahora el quemado de la fragua, el
    //  ahogado de Ysmeral y el bebido del dios, y la fogata de cada tierra)
    const FOGATA: Record<number, string> = { 1: 'par_fogata_bandidos', 2: 'des2_fogata', 3: 'sel2_fogata_tribal', 4: 'nie2_hoguera', 5: 'inf2_pira', 6: 'camp_fogata', 7: 'cel_brasero_blanco' };
    const muerto = (cx: number, cy: number, r0: number, r1: number, donde?: (x: number, y: number) => boolean) => { const [id, vs] = MUERTO[def.acto] ?? MUERTO[1]; return pon(id, vs.length ? vs[Math.floor(r() * vs.length)] : undefined, cx, cy, r0, r1, donde); };
    // el castigo de cada tierra: un ancla y lo que se ve alrededor (piezas horneadas que no salían en ningún mapa)
    const CASTIGO: Record<string, [string, string | undefined][]> = {
      paramo: [['par_arbol_ahorcados', undefined], ['campo_empalado', 'ensangrentado'], ['campo_empalado', 'solo_estaca'], ['cem2_pala_clavada', 'pala']],
      cementerio: [['cri_tumba_abierta', 'con_cadaver'], ['cem2_doliente', 'arrodillada'], ['cem2_pala_clavada', 'pala_farol']],
      abadia: [['cri_tumba_abierta', 'losa_corrida'], ['cem2_doliente', 'monje'], ['cri_cuerpo_amortajado', 'mortaja']],
      catacumbas: [['cri_mesa_embalsamar', 'sangrienta'], ['cri_cuerpo_amortajado', 'mortaja'], ['cat2_carretilla_huesos', 'llena']],
      cripta: [['cri_mesa_embalsamar', 'con_cuerpo'], ['cri_cuerpo_amortajado', 'putrefacto'], ['cat_monton_huesos', 'de_calaveras']],
      mina: [['min_vagoneta_volcada', 'sangre'], ['min_minero_muerto', 'aplastado'], ['min_minero_muerto', 'tendido'], ['min_pico_clavado', 'sangre']],
      cueva: [['cue_costillar', 'con_craneo'], ['cat_monton_huesos', 'grande'], ['clo_nido_ratas', 'nido']],
      desierto: [['nie2_osamenta', 'completa'], ['campo_empalado', 'envuelto'], ['cat_monton_huesos', 'de_calaveras']],
      tumba: [['cri_tumba_abierta', 'escalones'], ['cri_cuerpo_amortajado', 'momia'], ['cat_monton_huesos', 'chico']],
      templo: [['sel_poste_craneos', 'craneos'], ['cri_cuerpo_amortajado', 'momia'], ['cat_monton_huesos', 'de_calaveras']],
      selva: [['sel2_jaula', 'preso'], ['sel_poste_craneos', 'cornamenta'], ['sel2_cadaver', 'tribal'], ['sel2_calaveras_estacas', 'fila']],
      nieve: [['nie2_horca', 'ahorcado'], ['nie2_cadaver', 'congelado'], ['nie2_escudos', 'trofeo'], ['par_jaula_colgante', 'esqueleto']],
      hielo: [['par_jaula_colgante', 'preso'], ['nie2_osamenta', 'craneo'], ['cat_monton_huesos', 'chico']],
      infierno: [['inf2_empalado', 'dos'], ['inf2_cuerpos', 'desollado'], ['inf2_sangre', 'charca'], ['mue_doncella_hierro', 'abierta']],
      santuario: [['for2_potro', 'rueda'], ['mue_doncella_hierro', 'oxidada'], ['mue_jaula_colgante', 'esqueleto']],
      fortaleza: [['for2_potro', 'potro'], ['mue_potro', 'cadenas'], ['mue_jaula_colgante', 'esqueleto']],
      abismo: [['mue_jaula_colgante', 'vacia'], ['hor_manos', 'muchas'], ['cat_monton_huesos', 'grande']],
      ahogada: [['ahg_marino_ahogado', 'contra_ancla'], ['ahg_red_huesos', 'tendida'], ['ahg_marino_ahogado', 'enredado'], ['ahg_peces_muertos', 'podridos']],
      catedral_ahogada: [['cri_cadenas_pared', 'con_esqueleto'], ['cri_cuerpo_amortajado', 'putrefacto'], ['cat_monton_huesos', 'chico']],
      // (en los actos 6 y 7 el dios tira directo: lo que dejó es la sed)
      celestial: [['sed_brasa', 'fria'], ['sed_cuerpo_seco', 'de_rodillas'], ['sed_cuerpo_seco', 'sentado'], ['cel_corona_caida', undefined]],
      celestial_interior: [['sed_brasa', 'fria'], ['sed_cuerpo_seco', 'tendido'], ['cel_trono_copa', undefined]],
      celestial_islas: [['sed_brasa', 'fria'], ['sed_cuerpo_seco', 'de_rodillas'], ['sed_cuerpo_seco', 'boca_abajo']],
    };
    let turno = 0;
    for (const s of grupos) {
      // el fondo del campamento: del lado contrario a la entrada más cercana (de donde llega el héroe)
      let fx = 0, fy = 1, bd = 1e9; for (const [ex, ey] of Object.values(z.entradas)) { const dd = Math.hypot(ex - s.cx, ey - s.cy); if (dd < bd && dd > 0.5) { bd = dd; fx = (ex - s.cx) / dd; fy = (ey - s.cy) / dd; } }
      const fondo = (x: number, y: number) => ((x - s.cx) * fx + (y - s.cy) * fy) / (Math.hypot(x - s.cx, y - s.cy) || 1) < -0.2;
      let ancla: ObjZ | null = null;
      if (s.tipo === 'unico') {
        ancla = pon('sed_brasa', 'viva', s.cx, s.cy, 8, 11, fondo) ?? pon('sed_brasa', 'viva', s.cx, s.cy, 8, 11.5);
        if (ancla) { const A = ancla; /* (entrega 6: los tres primeros iban de rodillas iguales, uno al lado del otro: se leían como copia y pega. Ahora alternan, `__bebidosIguales` el de antes) */ for (let i = 0, n = 4 + Math.floor(r() * 2); i < n; i++) pon('sed_cuerpo_seco', (globalThis as any).__bebidosIguales ? (i < 3 ? 'de_rodillas' : i === 3 ? 'sentado' : 'tendido') : ['de_rodillas', 'sentado', 'boca_abajo', 'de_rodillas', 'tendido'][i], A.cx, A.cy, 3.6, 5.2); }
      } else if (s.tipo === 'campeon') {
        ancla = pon(def.tema === 'nieve' ? 'nie_barricada' : 'for2_barricada', undefined, s.cx, s.cy, 7.5, 10.5, (x, y) => !fondo(x, y)) ?? pon('for2_barricada', undefined, s.cx, s.cy, 7.5, 11);
        if (ancla) { const A = ancla; for (let i = 0; i < 3; i++) muerto(A.cx - fx * 2.5, A.cy - fy * 2.5, 0.5, 3.2); pon('gore_charco', sup, A.cx - fx * 2, A.cy - fy * 2, 0, 2.5); }
      } else {
        // (castigo, fogata, castigo, bebidos: lo que dejaron los de este campamento, con las piezas de su tierra)
        const k = [3, 0, 3, 1][turno++ % 4];
        if (k === 3) {
          const c = varianteDe(def.id)?.castigo ?? CASTIGO[def.tema] ?? CASTIGO.paramo, [ia, va] = c[0];
          ancla = pon(ia, va, s.cx, s.cy, 9, 12.5, fondo) ?? pon(ia, va, s.cx, s.cy, 8.5, 13);
          if (ancla) { const A = ancla; for (const [id, v] of c.slice(1)) pon(id, v, A.cx, A.cy, 2.2, 4.2, undefined, true); } // (lo de alrededor no tranca el paso: se pisa)
          else ancla = muerto(s.cx, s.cy, 6, 9.5, fondo);
        } else if (k === 0) { ancla = pon(FOGATA[def.acto] ?? 'camp_fogata', undefined, s.cx, s.cy, 7.5, 10.5, fondo); if (ancla) { const A = ancla; if (def.acto === 7) pon('sed_cuerpo_seco', 'sentado', A.cx, A.cy, 2.2, 3.4); else if (def.acto === 6) pon('ahg_peces_muertos', 'en_cesta', A.cx, A.cy, 2.2, 3.4); else pon('camp_asador', 'con_carne', A.cx, A.cy, 2.2, 3.4); muerto(A.cx, A.cy, 2.4, 4); } }
        else if (k === 1) { ancla = pon('sed_cuerpo_seco', 'tendido', s.cx, s.cy, 6, 9.5, fondo); if (ancla) { const A = ancla; pon('sed_cuerpo_seco', 'boca_abajo', A.cx, A.cy, 2, 3.6); if (r() < 0.6) pon('sed_cuerpo_seco', 'sentado', A.cx, A.cy, 2, 4); } }
        else ancla = muerto(s.cx, s.cy, 6, 9.5, fondo);
      }
      // el rastro que lo anuncia: desde el frente (12 a 16 celdas hacia la entrada) hasta la escena. Los bebidos no sangran
      if (ancla && !(ancla.id === 'sed_cuerpo_seco' || ancla.id === 'sed_brasa')) rastro(s.cx + fx * (12 + r() * 4), s.cy + fy * (12 + r() * 4), ancla.cx, ancla.cy);
      if (ancla) anclas.push({ cx: ancla.cx, cy: ancla.cy, n: 0 });
    }
    // el secreto se anuncia: un rastro de sangre sale de cada cofre escondido hacia el centro del mapa (por donde se pasa).
    // Quien lo ve de reojo y lo sigue, lo encuentra: antes el cofre estaba "en lo más lejos de todo" y nada llevaba a él
    for (const c of z.objetos.filter((o) => o.capa === 'escondido')) { const dx = W / 2 - c.cx, dy = H / 2 - c.cy, L = Math.hypot(dx, dy) || 1, n = 14 + r() * 6; rastro(c.cx + (dx / L) * n, c.cy + (dy / L) * n, c.cx, c.cy); muerto(c.cx, c.cy, 1.5, 3); }
    // el paso de Vesperio y el sello: donde pelea un guardián de los actos 1 a 5
    if (jf && def.acto <= 5 && MONSTRUOS_JEFE.has(def.jefe ?? '')) {
      const o = defDe('sed_sello_roto'); if (o) { const v = o.variantes[def.acto - 1] ?? o.variantes[0]; z.objetos.push({ id: 'sed_sello_roto', v, cx: jf.cx, cy: jf.cy, hw: 7, hh: 7, bloquea: false, capa: 'relato' }); }
      let ex = jf.cx, ey = jf.cy + 1, bd = -1; for (const [x, y] of Object.values(z.entradas)) { const dd = Math.hypot(x - jf.cx, y - jf.cy); if (dd > bd) { bd = dd; ex = x; ey = y; } }
      const ux = (ex - jf.cx) / (bd || 1), uy = (ey - jf.cy) / (bd || 1), hacia = (x: number, y: number) => ((x - jf.cx) * ux + (y - jf.cy) * uy) / (Math.hypot(x - jf.cx, y - jf.cy) || 1) > 0.55;
      pon('ves_rastro', 'atril', jf.cx, jf.cy, 12, 15.5, hacia);
      pon('ves_rastro', Math.abs(ux) > Math.abs(uy) ? 'hilera_y' : 'hilera', jf.cx, jf.cy, 13, 17, hacia); pon('ves_rastro', Math.abs(ux) > Math.abs(uy) ? 'hilera_y' : 'hilera', jf.cx, jf.cy, 16, 21, hacia);
      pon('ves_rastro', 'partitura', jf.cx, jf.cy, 11.5, 14, hacia);
    }
    // la puesta en escena del jefe (oleada 2): de espaldas a por donde llega el héroe, su asiento (trono, altar, ídolo de su
    // tierra) al borde del ruedo, y braseros a los lados que encierran la arena en luz. El héroe entra y lo ve de frente
    if (jf && !(globalThis as any).__sinEscenaJefe) {
      let ux = 0, uy = 1, bd = 1e9; for (const [x, y] of Object.values(z.entradas)) { const dd = Math.hypot(x - jf.cx, y - jf.cy); if (dd < bd && dd > 0.5) { bd = dd; ux = (x - jf.cx) / dd; uy = (y - jf.cy) / dd; } }
      const cos = (x: number, y: number) => ((x - jf.cx) * ux + (y - jf.cy) * uy) / (Math.hypot(x - jf.cx, y - jf.cy) || 1);
      const [fi, fv] = varianteDe(def.id)?.foco ?? FOCO_JEFE[def.tema] ?? FOCO_JEFE.paramo;
      let foco = pon(fi, fv, jf.cx, jf.cy, 12.5, 16, (x, y) => cos(x, y) < -0.6) ?? pon(fi, fv, jf.cx, jf.cy, 12.5, 17, (x, y) => cos(x, y) < -0.2) ?? pon(fi, fv, jf.cx, jf.cy, 12.5, 19, (x, y) => cos(x, y) < 0.5);
      let foco2 = foco ?? (fi !== 'mue_trono' ? pon('mue_trono', 'ruina', jf.cx, jf.cy, 12.5, 19, (x, y) => cos(x, y) < 0.5) : null) ?? pon('cri_relicario', 'abierto', jf.cx, jf.cy, 12, 19, (x, y) => cos(x, y) < 0.5);
      // sin sitio libre (el anillo de 12 a 19 lo llenan el tesoro, los hitos de la sala y el riego): se le hace lugar detrás del
      // jefe sacando solo lo suelto que estorba, y el tesoro que estaba ahí se junta a los pies del asiento (es su botín)
      if (!foco2 && !(globalThis as any).__sinAsientoForzado) foco2 = asientoForzado(fi, fv, jf, cos);
      if (foco2) foco2.capa = 'jefe';
      const br = varianteDe(def.id)?.brasero ?? BRASERO_JEFE[def.tema] ?? 'mon_brasero', puestos: ObjZ[] = [];
      for (let i = 0; i < 16 && puestos.length < 4; i++) {
        const o = pon(br, undefined, jf.cx, jf.cy, 12, i < 8 ? 14 : 17, (x, y) => Math.abs(cos(x, y)) < 0.8 && puestos.every((q) => Math.hypot(q.cx - x, q.cy - y) >= 7));
        if (o) puestos.push(o);
      }
    }
  }
  const ritos: { cx: number; cy: number; n: number }[] = [];
  for (const o of z.objetos) if (!quitar.has(o) && !CU_VELA.test(o.id) && (CU_RITO.test(o.id) || o.tag === 'santuario')) ritos.push({ cx: o.cx, cy: o.cy, n: 0 });

  // 4. el gore suelto se junta en esos lugares, las velas junto a lo sagrado, las telarañas contra el muro
  const muroAl = (o: ObjZ) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = Math.round(o.cx) + dx, Y = Math.round(o.cy) + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || z.bloq[Y * W + X] === 1 || z.bloq[Y * W + X] === 2) return true; } return false; };
  const juntar = (o: ObjZ, lug: { cx: number; cy: number; n: number; r0?: number; r1?: number }[], cerca: number, tope: number, r0: number, r1: number) => {
    const ya = delPaso.has(o) ? null : lug.find((a) => a.n < tope && d(a, o) < cerca && d(a, o) >= (a.r0 ?? 0)); if (ya) { ya.n++; return; }
    const libres = lug.filter((a) => a.n < tope).sort((a, b) => d(a, o) - d(b, o));
    for (const a of libres) {
      const p = lugar(a.cx, a.cy, a.r0 ?? r0, a.r1 ?? r1, o.hw, o.hh, plano(o.id), (x, y) => !z.objetos.some((q) => q !== o && q.id === o.id && !quitar.has(q) && Math.hypot(q.cx - x, q.cy - y) < 5));
      if (p) { mudar(o, p[0], p[1]); a.n++; return; }
    }
    sacar(o);
  };
  for (const o of riego) {
    if (quitar.has(o)) continue;
    if (CU_TELA.test(o.id)) { if (!muroAl(o)) sacar(o); }
    else if (CU_VELA.test(o.id)) juntar(o, ritos, 4, 4, 1.5, 3.2);
    else if (CU_GORE.test(o.id) && !o.bloquea) juntar(o, anclas, 8, 12, 1.8, 8);
  }

  // 5. lo mismo repetido al lado, y el tope de adornos sueltos por cuadro de 8 x 8 celdas
  const vistos: ObjZ[] = [];
  const tope = def.tipo === 'mazmorra' ? 2 : 3, gw = Math.ceil(W / 8), cuenta = new Uint8Array(gw * Math.ceil(H / 8));
  for (const o of riego) {
    if (quitar.has(o)) continue;
    // (en un mismo lugar van piezas distintas: la misma a menos de 5 celdas se veía copiada)
    const junto = CU_GORE.test(o.id) || CU_VELA.test(o.id), planta = o.capa === 'vida' || o.id === 'dec_planta', rad = junto ? 5 : planta ? 3.5 : 6;
    if (vistos.some((q) => q.id === o.id && d(q, o) < rad)) { sacar(o); continue; }
    vistos.push(o);
    if (CU_GORE.test(o.id) || CU_VELA.test(o.id) || CU_TELA.test(o.id)) continue;
    const g = Math.floor(o.cy / 8) * gw + Math.floor(o.cx / 8);
    if (cuenta[g] >= tope) sacar(o); else cuenta[g]++;
  }

  // los escalones del relieve en tramos cortos (menos de 4 piezas a 3 celdas una de otra) no dibujan ninguna loma: en el
  // desierto se leían como ladrillos regados. Quedan los tramos largos, que sí marcan el borde de la terraza
  const esc = z.objetos.filter((o) => o.id === 'dec_escalon' && !quitar.has(o)), grupo = new Map<ObjZ, number>();
  for (const o of esc) {
    if (grupo.has(o)) continue;
    const g = [o]; grupo.set(o, 0);
    for (let i = 0; i < g.length; i++) for (const q of esc) if (!grupo.has(q) && Math.abs(q.cx - g[i].cx) <= 3 && Math.abs(q.cy - g[i].cy) <= 3) { grupo.set(q, 0); g.push(q); }
    if (g.length < 4) for (const q of g) sacar(q);
  }
  // 5a. las paredes de bajo tierra con intención (oleada 2, Rick: "bajo tierra se siente vacío", y el medio de las salas es para
  // pelear). Contra el muro de atrás (norte u oeste, el que se ve) van cadenas, candeleros, hornacinas con velas, placas,
  // estandartes rotos, tumbas cavadas, raíces que rompen la piedra; en los rincones, osarios y velas; en las cuevas y minas,
  // puntales, herramientas y huesos. Lo que va pegado al muro no bloquea ni ocupa (se camina por delante, como por delante de
  // una antorcha): la arena no baja. Nada en pasillos, puertas, el ruedo del jefe ni encima de otro sprite. Azar propio
  if (def.tipo === 'mazmorra' && !def.casa && !(globalThis as any).__sinParedes) vestirParedes();
  function vestirParedes() {
    const t = tematicaDe(def), cueva = !!t.organica, rp = rng(z.semilla * 7349 + 911);
    const lista = varianteDe(def.id)?.pared ?? PARED_TEMA[def.tema] ?? (cueva ? PARED_TEMA.cueva : PARED_TEMA.obra), rincon = cueva ? RINCON_CUEVA : RINCON_OBRA;
    // qué es muro: fuera del piso, roca de la cueva, o una pieza de estructura que bloquea (los muros de obra son objetos)
    const muro = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const x = i % W, y = (i - x) / W; if (!piso(x, y) || (z.hueco && z.hueco[i]) || (z.bloq[i] === 2)) muro[i] = 1; }
    for (const o of z.objetos) { if (quitar.has(o) || !o.bloquea || !CU_ESTRUCTURA.test(o.id)) continue; for (let y = y0De(o); y < y0De(o) + o.hh; y++) for (let x = x0De(o); x < x0De(o) + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) muro[y * W + x] = 1; }
    const M = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || !!muro[y * W + x];
    const libreC = (x: number, y: number) => { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false; const i = y * W + x; return z.bloq[i] === 0 && !muro[i] && !bajoPlano[i] && !puerta[i] && !!alcanza[i] && !(z.claros && z.claros[i]); };
    const cajasHay: [number, number, number, number][] = [];
    const cajaDe = (id: string, v: string, cx: number, cy: number): [number, number, number, number] | null => { const k = CAJAS[id + '|' + v]; if (!k) return null; const sx = (cx - cy) * 16, sy = (cx + cy) * 8; return [sx - k[2], sy - k[3], sx - k[2] + k[0], sy - k[3] + k[1]]; };
    for (const o of z.objetos) { if (quitar.has(o) || plano(o.id) || CU_ESTRUCTURA.test(o.id) || o.capa === 'relleno') continue; const c = cajaDe(o.id, o.v ?? '', o.cx, o.cy); if (c) cajasHay.push(c); }
    const pisaCaja = (c: [number, number, number, number]) => cajasHay.some((q) => { const ix = Math.min(c[2], q[2]) - Math.max(c[0], q[0]), iy = Math.min(c[3], q[3]) - Math.max(c[1], q[1]); return ix > 0 && iy > 0 && (ix * iy) / Math.min((c[2] - c[0]) * (c[3] - c[1]), (q[2] - q[0]) * (q[3] - q[1])) > 0.25; });
    const puestos: ObjZ[] = [];
    const lejosDeOtros = (x: number, y: number, rad: number) => puestos.every((q) => Math.hypot(q.cx - x, q.cy - y) >= rad);
    const poner = (id: string, v: string, cx: number, cy: number, hw: number, hh: number, bloq: boolean): boolean => {
      // (lo que es de pared no tiene caja en `cajas_sprite.json`: se mira que no haya otro adorno a menos de 2,5 celdas)
      const c = cajaDe(id, v, cx, cy); if (c ? pisaCaja(c) : z.objetos.some((q) => !quitar.has(q) && !plano(q.id) && !CU_ESTRUCTURA.test(q.id) && q.capa !== 'relleno' && Math.hypot(q.cx - cx, q.cy - cy) < 2.5 + Math.max(hw, hh) / 2)) return false;
      const o: ObjZ = { id, v, cx, cy, hw, hh, bloquea: bloq, capa: 'pared' }; z.objetos.push(o); if (c) cajasHay.push(c); puestos.push(o); if (bloq) ocupar(o); return true;
    };
    const jfP = z.spawns.find((s) => s.tipo === 'jefe');
    const enRuedo = (x: number, y: number) => !!jfP && Math.hypot(x - jfP.cx, y - jfP.cy) < 12;
    if (def.tema === 'mina' && !(globalThis as any).__minaPelada && !(globalThis as any).__entibadoE7) entibar();
    // (entrega 8) El entibado de la mina, primero que todo lo de la pared. En la entrega 7 iba después de lo de la pared y de lo
    // suelto, y la caja del marco casi siempre pisaba algo que ya estaba contra la roca: salían 0 a 9 marcos por mina (de 2448
    // sitios, 1328 se perdían por la caja y 797 por la huella). Una mina se lee por sus marcos, así que ahora lo suelto le cede el
    // sitio: lo regado, la vida y lo macabro sin tag, de 4 celdas o menos, que pisan la huella o la caja del marco salen (lo que bloqueaba libera sus
    // celdas al final, como todo lo que se quita). Lo que pesa (tags, cofres, escenas, relatos, horror, jefe, matanzas, puertas,
    // trampas, luces, estructura, escombro) no cede: ahí no va marco. Contra el muro de atrás (norte u oeste) cada 4 a 6 celdas, a
    // lo largo de cada tramo de roca; también en los túneles de 4 a 6 de ancho (no bloquea: se pasa por delante). Además los túneles
    // con vía llevan su marco que cruza sobre los rieles cada 5 a 10 celdas (los de `rieles` salían en uno de cada cuatro tramos).
    // Azar propio (`re`). `__entibadoE7` vuelve al de antes
    function entibar() {
      const re = rng(z.semilla * 5309 + 73), pk = <T,>(a: T[]) => a[Math.floor(re() * a.length)];
      const Mm = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || !!muro[y * W + x] || z.bloq[y * W + x] === 1;
      const PESA = /linterna|antorcha|brasero|horno|fogata|vela|escombro|cofre|urna|barril|trampa|vagon|veta|minero/;
      const cede = (o: ObjZ) => !o.tag && !fijos.has(o) && !quitar.has(o) && !plano(o.id) && !CU_ESTRUCTURA.test(o.id) && !PESA.test(o.id) && o.hw * o.hh <= 4 && (!o.capa || o.capa === 'vida' || o.capa === 'riego' || o.capa === 'macabro');
      // quién está en cada celda y la caja de cada uno (lo que no es plano ni estructura)
      const quien = new Map<number, ObjZ[]>(), cajas: { o: ObjZ; k: [number, number, number, number] }[] = [];
      for (const o of z.objetos) {
        if (quitar.has(o) || plano(o.id)) continue;
        for (let y = y0De(o); y < y0De(o) + o.hh; y++) for (let x = x0De(o); x < x0De(o) + o.hw; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; let L = quien.get(i); if (!L) quien.set(i, (L = [])); L.push(o); }
        if (CU_ESTRUCTURA.test(o.id) || o.capa === 'relleno') continue;
        const k = cajaDe(o.id, o.v ?? '', o.cx, o.cy); if (k) cajas.push({ o, k });
      }
      // (lo plano de debajo que importa: la vía, un sello o un círculo, y los lugares de gente; un charco o una mancha de sangre
      //  bajo el marco no estorban)
      const planoDuro = new Uint8Array(N);
      for (const o of z.objetos) if (!quitar.has(o) && plano(o.id) && !/sangre|gore|charco|gotera|mancha|huellas|rastro|ceniza|hojas|polvo/.test(o.id)) for (let y = y0De(o); y < y0De(o) + o.hh; y++) for (let x = x0De(o); x < x0De(o) + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) planoDuro[y * W + x] = 1;
      for (const mk of z.marcas) if (mk.tipo !== 'cofre') for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const X = Math.round(mk.cx) + dx, Y = Math.round(mk.cy) + dy; if (X >= 0 && Y >= 0 && X < W && Y < H) planoDuro[Y * W + X] = 1; }
      // una celda vale si es piso que se alcanza, sin muro, sin nada plano debajo, lejos de las puertas y del ruedo, y lo que la
      // ocupa cede
      const celda = (x: number, y: number, ced: Set<ObjZ>) => {
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || enRuedo(x, y)) return false;
        const i = y * W + x; if (muro[i] || planoDuro[i] || puerta[i] || !alcanza[i] || !piso(x, y)) return false;
        const L = quien.get(i); if (L) for (const o of L) { if (quitar.has(o)) continue; if (!cede(o)) return false; ced.add(o); }
        if (!L && z.bloq[i] !== 0) return false; // (roca sin objeto: no)
        return true;
      };
      const marcos: [number, number][] = [];
      let ceder = false; // (primera vuelta sin que nadie ceda; la segunda, donde no quedó otra, lo suelto cede)
      const intentar = (id: string, vv: string, x0: number, y0: number) => {
        const dd = defPorId(id); if (!dd || !dd.variantes.includes(vv)) return false;
        const [hw, hh] = huellaDe(dd, vv), ced = new Set<ObjZ>();
        for (let yy = y0; yy < y0 + hh; yy++) for (let xx = x0; xx < x0 + hw; xx++) if (!celda(xx, yy, ced)) return false;
        const cx = x0 + (hw - 1) / 2, cy = y0 + (hh - 1) / 2, k = cajaDe(id, vv, cx, cy); // (sin redondear: ver `ponerEn`)
        if (k) for (const q of cajas) {
          if (quitar.has(q.o) || ced.has(q.o)) continue;
          const ix = Math.min(k[2], q.k[2]) - Math.max(k[0], q.k[0]), iy = Math.min(k[3], q.k[3]) - Math.max(k[1], q.k[1]);
          if (ix <= 0 || iy <= 0 || (ix * iy) / Math.min((k[2] - k[0]) * (k[3] - k[1]), (q.k[2] - q.k[0]) * (q.k[3] - q.k[1])) <= 0.25) continue;
          if (!cede(q.o)) return false; ced.add(q.o);
        }
        if (ced.size && !ceder) return false;
        for (const o of ced) sacar(o);
        const o: ObjZ = { id, v: vv, cx, cy, hw, hh, bloquea: false, capa: 'pared' }; z.objetos.push(o); puestos.push(o);
        if (k) cajas.push({ o, k });
        for (let yy = y0; yy < y0 + hh; yy++) for (let xx = x0; xx < x0 + hw; xx++) { const i = yy * W + xx; let L = quien.get(i); if (!L) quien.set(i, (L = [])); L.push(o); }
        return true;
      };
      for (const vuelta of [0, 1]) { ceder = vuelta === 1; for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 3; x++) for (const lado of ['n', 'o'] as const) {
        const oeste = lado === 'o', i = y * W + x;
        if (muro[i] || z.bloq[i] === 1 || ancho[i] < 4 || !(oeste ? Mm(x - 1, y) && Mm(x - 1, y + 1) && Mm(x - 1, y + 2) && Mm(x - 1, y + 3) : Mm(x, y - 1) && Mm(x + 1, y - 1) && Mm(x + 2, y - 1) && Mm(x + 3, y - 1))) continue;
        const lejos = 4 + re() * 2; if (marcos.some(([a, b]) => Math.hypot(a - x, b - y) < lejos)) continue;
        // (en el túnel, de 4 a 6 de ancho, solo el marco: la cuerda de faroles y el puntal con farol van en las salas)
        // (la mina vive de sus faroles: la mitad de los marcos llevan luz, el puntal con farol contra el norte y la cuerda de faroles
        //  entre dos postes contra el oeste)
        const k = re(), tunel = ancho[i] <= 6, id = tunel ? 'min_puntal' : oeste ? (k < 0.55 ? 'min_puntal' : 'min_linternas_cuerda') : k < 0.3 ? 'min_puntal' : k < 0.82 ? 'cue_puntal' : 'min_linternas_cuerda';
        const v = id === 'min_puntal' ? pk(['entero', 'entero', 'entero', 'reforzado', 'reforzado', 'pandeado', 'roto']) : id === 'cue_puntal' ? pk(['entero', 'farol', 'farol', 'farol', 'farol', 'roto']) : pk(['tres', 'tres', 'tres', 'caida']);
        // (el marco va paralelo al muro: el min_puntal sin _y cruza el eje y, así que contra el muro norte va con _y y al revés)
        const vv = id === 'min_puntal' ? (oeste ? v : v + '_y') : id === 'min_linternas_cuerda' ? (oeste ? v + '_y' : v) : v;
        if (intentar(id, vv, x, y)) marcos.push([x, y]);
      } }
      // los túneles con vía: el marco que cruza sobre los rieles (como los de `rieles`), en los tramos rectos que no lo tienen
      const puntales = z.objetos.filter((o) => o.id === 'min_puntal' && !quitar.has(o)).map((o) => [o.cx, o.cy]);
      for (const o of z.objetos.filter((q) => q.id === 'min_riel' && !quitar.has(q))) {
        if (re() > 0.75) continue;
        const enY = o.hh > o.hw, cx = o.cx + (enY ? 2 : 0), cy = o.cy + (enY ? 0 : 2);
        if (puntales.some(([a, b]) => Math.hypot(a - cx, b - cy) < 4.5)) continue;
        const dd = defPorId('min_puntal'); if (!dd) break;
        const vv = (enY ? pk(['entero', 'entero', 'reforzado', 'pandeado']) + '_y' : pk(['entero', 'entero', 'reforzado', 'pandeado'])); if (!dd.variantes.includes(vv)) continue;
        const [hw, hh] = huellaDe(dd, vv), x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2);
        // (va sobre la vía, que es plana: aquí lo plano debajo vale; lo demás como siempre)
        let ok = true; const ced = new Set<ObjZ>();
        for (let yy = y0; yy < y0 + hh && ok; yy++) for (let xx = x0; xx < x0 + hw && ok; xx++) { const i = yy * W + xx; if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1 || enRuedo(xx, yy) || puerta[i] || !alcanza[i] || muro[i]) { ok = false; break; } const L = quien.get(i); if (L) { for (const q of L) if (!quitar.has(q)) { if (cede(q)) ced.add(q); else ok = false; } } else if (z.bloq[i] === 1) ok = false; }
        if (!ok) continue;
        const k = cajaDe('min_puntal', vv, cx, cy);
        if (k && cajas.some((q) => !quitar.has(q.o) && !ced.has(q.o) && !cede(q.o) && Math.min(k[2], q.k[2]) - Math.max(k[0], q.k[0]) > 0 && Math.min(k[3], q.k[3]) - Math.max(k[1], q.k[1]) > 0 && ((Math.min(k[2], q.k[2]) - Math.max(k[0], q.k[0])) * (Math.min(k[3], q.k[3]) - Math.max(k[1], q.k[1]))) / Math.min((k[2] - k[0]) * (k[3] - k[1]), (q.k[2] - q.k[0]) * (q.k[3] - q.k[1])) > 0.25)) continue;
        for (const q of ced) sacar(q);
        const p: ObjZ = { id: 'min_puntal', v: vv, cx, cy, hw, hh, bloquea: false, capa: 'pared' }; z.objetos.push(p); puestos.push(p); puntales.push([cx, cy]);
        if (k) cajas.push({ o: p, k });
      }
      // lo que cedió ya no cuenta como caja para lo que viene después
      cajasHay.length = 0;
      for (const o of z.objetos) { if (quitar.has(o) || plano(o.id) || CU_ESTRUCTURA.test(o.id) || o.capa === 'relleno') continue; const c = cajaDe(o.id, o.v ?? '', o.cx, o.cy); if (c) cajasHay.push(c); }
    }
    // (entrega 3) los que se escondieron aquí: contra el muro de atrás de algunas salas de obra, el rincón donde alguien
    // durmió y esperó (el jergón, sus velas, el taburete volcado y lo que quedó de él). Nada bloquea. Una sala de cada
    // tantas, a 16 celdas uno de otro. Azar propio (`rf`); `__sinRefugios` lo apaga
    if (!cueva && !/celestial|ahogada|infierno/.test(def.tema) && !(globalThis as any).__sinRefugios) {
      const rf = rng(z.semilla * 2741 + 503), hechos: [number, number][] = [];
      const ESCONDIDO: [string, string, number, number][][] = [
        [['mue_jergon', 'revuelto', 0.5, 0], ['mue_velas', 'derretidas', 2, 0], ['mue_taburete', 'volcado', 3, 1], ['cat2_huesos_suelo', 'pocos', 1, 1]],
        [['mue_jergon', 'paja', 0.5, 0], ['mue_velas', 'una', -1, 0], ['cri_vasijas', '', 2, 0], ['mue_taburete', 'tres_patas', 2, 1]],
        [['mue_jergon', 'con_manta', 0.5, 0], ['cem2_velas_tumba', 'en_calavera', 2, 0], ['cat2_huesos_suelo', 'con_craneos', 1, 1]],
      ];
      for (let y = 3; y < H - 4; y++) for (let x = 3; x < W - 5; x++) {
        // contra el muro norte (a lo largo de x) o el oeste (a lo largo de y, con la composición girada)
        const oeste = !M(x, y - 1); if (hechos.length >= 8 || (oeste ? !M(x - 1, y) || !M(x - 1, y + 3) : !M(x + 3, y - 1)) || rf() > 0.3) continue;
        const C = (u: number, w: number): [number, number] => (oeste ? [x + w, y + u] : [x + u, y + w]);
        let ok = true; for (let w = 0; w <= 1 && ok; w++) for (let u = -1; u <= 3 && ok; u++) { const [xx, yy] = C(u, w); if (!libreC(xx, yy) || enRuedo(xx, yy) || ancho[yy * W + xx] <= 6) ok = false; }
        if (!ok || hechos.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) continue;
        const comp = ESCONDIDO[Math.floor(rf() * ESCONDIDO.length)]; let n = 0;
        for (const [id, v0, du, dw] of comp) { const dd = defPorId(id); if (!dd) continue; const v = v0 || dd.variantes[Math.floor(rf() * dd.variantes.length)], [hw, hh] = huellaDe(dd, v); const [px, py] = C(du, dw); if (poner(id, v, Math.round(px), Math.round(py), oeste ? hh : hw, oeste ? hw : hh, false)) n++; }
        if (n) hechos.push([x, y]);
      }
    }
    // (entrega 6) donde no había refugios (el cielo, lo ahogado y el infierno) cada tierra tiene el suyo, con su canon: arriba
    // el que subió y se sentó a esperar que la sed lo bebiera, con sus velas; en lo ahogado lo que dejó la marea contra el muro
    // (el marino, su nasa, el pescado); en el infierno el que arrastraron hasta acá. Mismas reglas que el refugio, azar propio
    // (`rf2`), `__sinRefugiosFin` lo apaga
    const FIN: [string, string, number, number][][] | undefined = /celestial/.test(def.tema) ? [
      [['sed_cuerpo_seco', 'sentado', 1, 0.5], ['mue_velas', 'una', -1, 0], ['mue_velas', 'derretidas', 3, 1]],
      [['sed_cuerpo_seco', 'de_rodillas', 1, 0.5], ['cem2_velas_tumba', 'altarcito', 3, 0], ['mue_velas', 'una', -1, 1]],
    ] : /ahogada/.test(def.tema) ? [
      [['ahg_marino_ahogado', 'sentado', 0.5, 0.5], ['ahg_nasa', 'una', 2.5, 0.5], ['mue_velas', 'una', -1, 0]],
      [['ahg_marino_ahogado', 'enredado', 0.5, 0.5], ['ahg_peces_muertos', 'en_cesta', 2.5, 0.5]],
    ] : def.tema === 'infierno' ? [
      [['inf2_cuerpos', 'desollado', 0.5, 0.5], ['cem2_velas_tumba', 'en_calavera', 2, 0], ['mue_velas', 'derretidas', 3, 1]],
      [['inf2_cuerpos', 'calcinado', 0.5, 0.5], ['mue_velas', 'calavera', 2.5, 0.5]],
    ] : undefined;
    if (!cueva && FIN && !(globalThis as any).__sinRefugiosFin) {
      const rf = rng(z.semilla * 2753 + 509), hechos: [number, number][] = [];
      for (let y = 3; y < H - 4; y++) for (let x = 3; x < W - 5; x++) {
        const oeste = !M(x, y - 1); if (hechos.length >= 8 || (oeste ? !M(x - 1, y) || !M(x - 1, y + 3) : !M(x + 3, y - 1)) || rf() > 0.3) continue;
        const C = (u: number, w: number): [number, number] => (oeste ? [x + w, y + u] : [x + u, y + w]);
        let ok = true; for (let w = 0; w <= 1 && ok; w++) for (let u = -1; u <= 3 && ok; u++) { const [xx, yy] = C(u, w); if (!libreC(xx, yy) || enRuedo(xx, yy) || ancho[yy * W + xx] <= 6) ok = false; }
        if (!ok || hechos.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) continue;
        const comp = FIN[Math.floor(rf() * FIN.length)]; let n = 0;
        for (const [id, v0, du, dw] of comp) { const dd = defPorId(id); if (!dd) continue; const v = dd.variantes.includes(v0) ? v0 : dd.variantes[0], [hw, hh] = huellaDe(dd, v); const [px, py] = C(du, dw); if (poner(id, v, Math.round(px), Math.round(py), oeste ? hh : hw, oeste ? hw : hh, false)) n++; }
        if (n) hechos.push([x, y]);
      }
    }
    // los tramos de muro norte (el piso de abajo libre, el muro arriba) y oeste, celda por celda
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) for (const lado of ['n', 'o'] as const) {
      if (!libreC(x, y) || enRuedo(x, y) || ancho[y * W + x] <= (cueva || (globalThis as any).__paredRala ? 6 : 3)) continue;
      const atras = lado === 'n' ? M(x, y - 1) : M(x - 1, y); if (!atras) continue;
      if (rp() > 0.7 || !lejosDeOtros(x, y, cueva ? 4.5 : (globalThis as any).__paredRala ? 3.6 : 2.8)) continue;
      const [id, modo] = lista[Math.floor(rp() * lista.length)], dd = defPorId(id); if (!dd) continue;
      const vs = dd.variantes.filter((q) => !q.endsWith('_der')), base = vs[Math.floor(rp() * vs.length)];
      const v = modo === 'largo' && lado === 'o' ? base + '_der' : base; if (!dd.variantes.includes(v)) continue;
      const [hw, hh] = huellaDe(dd, v); if (modo === 'suelto' && (hw * hh > 4 || ancho[y * W + x] <= 6)) continue;
      // la huella entera pegada al muro (su fila o columna de atrás toca el muro), libre, con paso delante
      const x0 = x, y0 = y; let ok = true;
      for (let yy = y0; yy < y0 + hh && ok; yy++) for (let xx = x0; xx < x0 + hw && ok; xx++) { if (!libreC(xx, yy) || enRuedo(xx, yy)) ok = false; }
      for (let k = 0; k < (lado === 'n' ? hw : hh) && ok; k++) { const X = lado === 'n' ? x0 + k : x0, Y = lado === 'n' ? y0 : y0 + k; if (!(lado === 'n' ? M(X, Y - 1) : M(X - 1, Y)) || !pasa(lado === 'n' ? (y0 + hh) * W + X : Y * W + x0 + hw)) ok = false; }
      if (!ok) continue;
      // (nada de esto bloquea: va contra el muro y se pasa por delante, así la arena no baja)
      // (entrega 8: en la mina sin redondear el centro: una huella par se corría una celda y quedaba con media huella sobre la roca)
      const r0 = def.tema === 'mina' && !(globalThis as any).__entibadoE7 ? (q: number) => q : Math.round;
      poner(id, v, r0(x0 + (hw - 1) / 2), r0(y0 + (hh - 1) / 2), hw, hh, false);
    }
    // (entrega 3: la obra quedaba en 35 adornos por pantalla) lo que cuelga del muro deja su rastro al pie: bajo las
    // cadenas, los huesos del que murió encadenado; bajo el candelero, la cera y las velas que se cayeron; bajo las momias
    // de pared, lo que se les deshizo. Una celda delante, sin bloquear, con su propio azar (`rq`) para no mover lo de
    // antes. `__sinPieMuro` lo apaga
    if (!(globalThis as any).__sinPieMuro) {
      const rq = rng(z.semilla * 4111 + 37), PIE: Record<string, [string, string][]> = {
        cri_cadenas_pared: [['cat2_huesos_suelo', 'con_craneos'], ['cat2_huesos_suelo', 'pocos'], ['cat_monton_huesos', 'chico']],
        cri_candelabro_pared: [['mue_velas', 'derretidas'], ['mue_velas', 'grupo'], ['cem2_velas_tumba', 'derretidas']],
        cat2_momias_pared: [['cat2_huesos_suelo', 'pocos'], ['cri_cofres_osarios', 'caidos']],
      };
      for (const o of puestos.slice()) {
        const fila = PIE[o.id]; if (!fila || rq() > 0.9) continue;
        const der = (o.v ?? '').endsWith('_der'), [id, v] = fila[Math.floor(rq() * fila.length)];
        for (const k of [0, -1, 1]) { const x = der ? o.cx + Math.ceil(o.hw / 2) : o.cx + k, y = der ? o.cy + k : o.cy + Math.ceil(o.hh / 2); if (!libreC(x, y) || enRuedo(x, y) || ancho[y * W + x] <= 6) continue; if (poner(id, v, x, y, 1, 1, false)) break; }
      }
    }
    // al pie de las columnas de las salas: velas, huesos o telarañas, del lado que se ve (abajo o a la derecha)
    for (const o of z.objetos.slice()) {
      if (quitar.has(o) || o.capa === 'pared' || !/columna|pilar/.test(o.id) || rp() > 0.8) continue;
      for (const [dx, dy] of [[0, 1], [1, 0], [1, 1]]) { const x = Math.round(o.cx + (o.hw / 2 + 0.5) * dx), y = Math.round(o.cy + (o.hh / 2 + 0.5) * dy); if (!libreC(x, y) || enRuedo(x, y) || !lejosDeOtros(x, y, 2.5)) continue; const [id, v] = rincon[Math.floor(rp() * rincon.length)]; if (poner(id, v, x, y, 1, 1, false)) break; }
    }
    // los rincones (muro al norte y al oeste): un osario, velas o lo que el tema deja tirado
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
      if (!libreC(x, y) || !libreC(x + 1, y + 1) || enRuedo(x, y) || !M(x, y - 1) || !M(x - 1, y) || rp() > 0.85 || !lejosDeOtros(x, y, 3)) continue;
      const [id, v] = rincon[Math.floor(rp() * rincon.length)]; poner(id, v, x, y, 1, 1, false);
    }
    if (def.tema === 'mina' && !(globalThis as any).__minaPelada) vestirMina();
  // (entrega 7) Las minas eran galerías peladas: roca, la vía y poco más (las Galerías de Velmora y los Socavones en 25 a 27
  // adornos por pantalla, la obra en 40). Una mina es un lugar de trabajo que se abandonó de golpe, y eso se cuenta en tres
  // capas, todas contra la roca (el medio de las salas sigue libre para pelear) y sin bloquear (se pasa por delante, como lo
  // de la pared): (1) el entibado, marcos de puntales a lo largo del muro de atrás cada 4 a 6 celdas, alguno pandeado o roto,
  // y entre dos marcos a veces la cuerda con faroles; (2) las faenas, lo que quedó donde se trabajaba: el frente de la veta
  // (pico clavado, la pila de mineral, la carretilla), el derrumbe que mató a alguien (la viga caída, el minero, una vela que le
  // pusieron), el polvorín (cajones de dinamita, la pólvora y el cartel), la mesa del capataz con su taburete volcado, la
  // vagoneta volcada con lo que llevaba y el andamio con las herramientas; (3) las goteras: charcos donde el agua cae del techo,
  // los únicos que van en el medio (son planos). Azar propio (`rm`). `__minaPelada` lo apaga
  function vestirMina() {
    // (lo sólido detrás: el muro, la roca o el derrumbe que cierra la galería; en las minas la orilla es roca que bloquea, no muro)
    const M = (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || !!muro[y * W + x] || z.bloq[y * W + x] === 1;
    // (y el medio de la sala, `z.claros`, se deja libre para pelear, pero lo que va pegado a la roca no le quita nada: en las
    //  minas la franja contra la roca casi siempre cae dentro del claro, y con el `libreC` de las paredes no entraba nada)
    // (entrega 8: y sobre piso de verdad: lo suelto contra la roca de adelante quedaba con media huella fuera de la baldosa, flotando)
    const libreC = (x: number, y: number) => { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false; const i = y * W + x; return z.bloq[i] === 0 && !muro[i] && !bajoPlano[i] && !puerta[i] && !!alcanza[i] && ((globalThis as any).__entibadoE7 || piso(x, y)); };
    const rm = rng(z.semilla * 5303 + 71), pick = <T,>(a: T[]) => a[Math.floor(rm() * a.length)];
    if (!(globalThis as any).__viaCortada) entrarVias();
    // (entrega 8) La vía entra a la galería. `rieles` la tiende solo por los túneles y se cortaba de golpe en la boca de cada
    // sala, como si los rieles no llevaran a ningún lado. Ahora sigue una baldosa dentro de la sala, gastada o hundida (plana:
    // no estorba la pelea ni cambia la arena), y lo que se pone después no cae encima. Azar propio (`rw`). `__viaCortada` vuelve
    // a lo de antes
    function entrarVias() {
      const rw = rng(z.semilla * 6151 + 5), dR = defPorId('min_riel'); if (!dR) return;
      const tile = (o: ObjZ) => [Math.floor(o.cx / 5), Math.floor(o.cy / 5)];
      const conVia = new Set<number>(); const vias = z.objetos.filter((o) => /^min_riel/.test(o.id) && !quitar.has(o));
      for (const o of vias) { const [bx, by] = tile(o); conVia.add(by * tw + bx); }
      const sueloT = (bx: number, by: number) => bx >= 0 && by >= 0 && bx < tw && by < z.th && !!z.pisos[by * tw + bx];
      const hechas = new Set<number>();
      for (const o of vias) {
        if (o.id === 'min_riel_fin') continue;
        const [bx, by] = tile(o), recto = o.id === 'min_riel', enY = o.hh > o.hw;
        const dirs: [number, number][] = recto ? (enY ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]]) : [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dy] of dirs) {
          const tx = bx + dx, ty = by + dy, ti = ty * tw + tx; if (!sueloT(tx, ty) || conVia.has(ti) || hechas.has(ti) || rw() > 0.8) continue;
          const ejeY = dy !== 0, v = (rw() < 0.6 ? 'gastado' : 'hundido') + (ejeY ? '_y' : ''); if (!dR.variantes.includes(v)) continue;
          const [hw, hh] = huellaDe(dR, v), cx = tx * 5 + 2, cy = ty * 5 + 2, x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2);
          let ok = true;
          for (let y = y0; y < y0 + hh && ok; y++) for (let x = x0; x < x0 + hw && ok; x++) { const i = y * W + x; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || z.bloq[i] !== 0 || muro[i] || bajoPlano[i] || !alcanza[i] || enRuedo(x, y)) ok = false; }
          if (!ok) continue;
          const nv: ObjZ = { id: 'min_riel', v, cx, cy, hw, hh, bloquea: false, capa: 'via' }; z.objetos.push(nv); hechas.add(ti);
          for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) bajoPlano[y * W + x] = 1;
        }
      }
    }
    // un marco o una composición contra el muro norte (u a lo largo de x, w hacia +y) o el oeste (u a lo largo de y, w hacia +x)
    const cabe = (x0: number, y0: number, hw: number, hh: number) => { for (let yy = y0; yy < y0 + hh; yy++) for (let xx = x0; xx < x0 + hw; xx++) if (!libreC(xx, yy) || enRuedo(xx, yy)) return false; return true; };
    const ponerEn = (id: string, v: string, x0: number, y0: number, oeste: boolean) => {
      const dd = defPorId(id); if (!dd) return false;
      const vs = dd.variantes, vy = oeste && vs.includes(v + '_y') ? v + '_y' : v; if (!vs.includes(vy)) return false;
      let [hw, hh] = huellaDe(dd, vy); if (oeste && vy === v && hw !== hh) [hw, hh] = [hh, hw];
      if (!cabe(x0, y0, hw, hh)) return false;
      // (entrega 8: el centro de una huella par cae en media celda; redondearlo corría la pieza una celda fuera de donde se miró,
      //  y lo de contra la roca de adelante quedaba con media huella fuera de la baldosa)
      const ox = (globalThis as any).__entibadoE7 ? Math.round(x0 + (hw - 1) / 2) : x0 + (hw - 1) / 2, oy = (globalThis as any).__entibadoE7 ? Math.round(y0 + (hh - 1) / 2) : y0 + (hh - 1) / 2;
      return poner(id, vy, ox, oy, hw, hh, false);
    };
    // (1) el entibado (el de la entrega 7: va después de lo de la pared y lo suelto, y su caja casi siempre pisaba algo: 2 a 4
    //  marcos por mina. Ahora va primero, en `entibar`; `__entibadoE7` vuelve a este)
    const marcos: [number, number][] = [];
    if ((globalThis as any).__entibadoE7) for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 3; x++) for (const lado of ['n', 'o'] as const) {
      const oeste = lado === 'o';
      if (!libreC(x, y) || ancho[y * W + x] <= 6 || !(oeste ? M(x - 1, y) && M(x - 1, y + 1) && M(x - 1, y + 2) : M(x, y - 1) && M(x + 1, y - 1) && M(x + 2, y - 1))) continue;
      const lejos = 4 + rm() * 2; if (marcos.some(([a, b]) => Math.hypot(a - x, b - y) < lejos)) continue;
      const k = rm(), id = k < 0.55 ? 'min_puntal' : k < 0.85 && !oeste ? 'cue_puntal' : 'min_linternas_cuerda';
      const v = id === 'min_puntal' ? pick(['entero', 'entero', 'reforzado', 'pandeado', 'roto']) : id === 'cue_puntal' ? pick(['entero', 'farol', 'farol', 'roto']) : pick(['tres', 'tres', 'caida']);
      // (el marco va paralelo al muro: el min_puntal sin _y cruza el eje y, así que contra el muro norte va con _y y al revés)
      const vv = id === 'min_puntal' ? (oeste ? v : v + '_y') : id === 'min_linternas_cuerda' ? (oeste ? v + '_y' : v) : v;
      const dd = defPorId(id); if (!dd || !dd.variantes.includes(vv)) continue;
      const [hw, hh] = huellaDe(dd, vv); if (!cabe(x, y, hw, hh)) continue;
      if (poner(id, vv, Math.round(x + (hw - 1) / 2), Math.round(y + (hh - 1) / 2), hw, hh, false)) marcos.push([x, y]);
    }
    // (2) las faenas
    type Pz = [string, string | string[], number, number];
    const FAENAS: Pz[][] = [
      [['min_pico_clavado', ['carbon', 'hierro', 'oro', 'sangre'], 0, 0], ['min_mineral', ['carbon', 'hierro', 'oro'], 2, 0], ['min_carretilla', ['mineral', 'vacia'], 1, 2]],
      [['min_viga_caida', ['apoyada', 'astillada', 'cruzadas'], 0, 0], ['min_minero_muerto', ['aplastado', 'esqueleto'], 0, 3], ['mue_velas', ['una', 'derretidas'], 4, 0]],
      [['min_cajones', ['dinamita'], 0, 0], ['min_polvora', ['pila', 'abierto', 'mecha'], 2, 0], ['min_cartel', ['peligro', 'calavera'], 4, 0], ['min_cajones', ['pila', 'rotos'], 0, 2]],
      [['min_mesa_capataz', ['vela', 'apagada'], 0, 0], ['mue_taburete', ['volcado'], 3, 1], ['min_cajones', ['pila'], 4, 0], ['cat2_huesos_suelo', ['pocos'], 1, 2]],
      [['min_vagoneta_volcada', ['carbon', 'hierro', 'oro', 'sangre'], 0, 0], ['min_mineral', ['carbon', 'hierro', 'oro', 'sangre'], 3, 0], ['min_herramientas', ['tiradas'], 1, 3]],
      [['min_andamio', ['bajo', 'alto'], 0, 0], ['min_herramientas', ['apoyadas', 'soporte'], 4, 0], ['min_escalera', ['apoyada'], 4, 2]],
      [['min_minero_muerto', ['tendido', 'esqueleto'], 0, 1], ['min_pico_clavado', ['sangre', 'carbon'], 3, 0], ['min_linterna', ['apagada'], 0, 0]],
    ];
    const hechas: [number, number][] = [];
    let turno = Math.floor(rm() * FAENAS.length);
    for (let y = 3; y < H - 4; y++) for (let x = 3; x < W - 4; x++) {
      const oeste = !M(x, y - 1); if (oeste ? !M(x - 1, y) || !M(x - 1, y + 3) : !M(x + 3, y - 1) || !M(x, y - 1)) continue;
      if (!libreC(x, y) || enRuedo(x, y) || ancho[y * W + x] <= 6 || rm() > ((globalThis as any).__entibadoE7 ? 0.45 : 0.6) || hechas.some(([a, b]) => Math.hypot(a - x, b - y) < ((globalThis as any).__entibadoE7 ? 9 : 8))) continue;
      const comp = FAENAS[turno % FAENAS.length]; let n = 0, primero = true;
      for (const [id, vs, u, w] of comp) {
        const v = Array.isArray(vs) ? pick(vs) : vs, ok = ponerEn(id, v, oeste ? x + w : x + u, oeste ? y + u : y + w, oeste);
        if (primero && !ok) break; primero = false; if (ok) n++;
      }
      if (n) { hechas.push([x, y]); turno++; }
    }
    // lo que dejaron contra cualquier roca (también la de adelante): mineral, herramientas, cajones, un pico; chico y suelto
    const SUELTO: Pz[] = [['min_herramientas', ['tiradas', 'apoyadas'], 0, 0], ['min_cajones', ['rotos', 'pila'], 0, 0], ['min_pico_clavado', ['carbon', 'hierro'], 0, 0], ['min_carretilla', ['volcada', 'vacia'], 0, 0], ['cat2_huesos_suelo', ['pocos'], 0, 0]];
    for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
      if (!libreC(x, y) || enRuedo(x, y) || ancho[y * W + x] <= 6 || !(M(x + 2, y) || M(x, y + 2) || M(x - 1, y) || M(x, y - 1)) || rm() > ((globalThis as any).__entibadoE7 ? 0.2 : 0.35) || !lejosDeOtros(x, y, (globalThis as any).__entibadoE7 ? 3.5 : 3)) continue;
      const [id, vs] = pick(SUELTO); ponerEn(id, pick(vs as string[]), x, y, false);
    }
    // (3) las goteras: planas, en el medio también, nunca en un paso
    let ng = 0;
    for (let k = 0; k < 400 && ng < 2 + Math.floor(W * H / 900); k++) {
      const x = 3 + Math.floor(rm() * (W - 6)), y = 3 + Math.floor(rm() * (H - 6)), i = y * W + x;
      if (z.bloq[i] !== 0 || z.bloq[i + 1] !== 0 || z.bloq[i + W] !== 0 || z.bloq[i + W + 1] !== 0 || !alcanza[i] || puerta[i] || bajoPlano[i] || ancho[i] <= 6 || enRuedo(x, y) || !lejosDeOtros(x, y, 6)) continue;
      if (poner('cat2_gotera', pick(['charco', 'charco_grande', 'sobre_piedra']), x, y, 2, 2, false)) ng++;
    }
  }
  }
  // 5b. nada montado (oleada 2, Rick: "que no quede todo montado"): dos adornos cuyos sprites se pisan en pantalla 55 % o
  // más del más chico se leían como uno encima del otro (la mata detrás del árbol, el escombro sobre el escombro, el cofre
  // tapado por la ruina). Se queda el que cuenta más (lo que tiene tag, la estructura, el relleno, el borde, la garganta, lo
  // del jefe y el ancla de un relato no se tocan nunca; después escena, matanza y relato; viñeta; macabro; riego y vida) y,
  // si cuentan igual, el más grande. Las cajas salen de `cajas_sprite.json` (t1013_cajas.mjs). `__montados` lo apaga
  if (def.tipo !== 'pueblo' && !def.casa && !(globalThis as any).__montados) desmontar(z, quitar, fijos, sacar, (o, ok) => { const p = lugar(o.cx, o.cy, 2, 6, o.hw, o.hh, plano(o.id), ok); if (!p) return false; mudar(o, p[0], p[1]); return true; });
  // 6. se quita lo que sobra y se liberan sus celdas (solo baja: lo que bloqueaba pasa a ocupado o libre, nunca al revés)
  if (!quitar.size && !toca.length) return;
  const cubre = cubreDe();
  z.objetos = z.objetos.filter((o) => !quitar.has(o));
  for (const i of toca) {
    if (z.hueco && z.hueco[i]) continue;
    if (z.bloq[i] === 1 && cubre0[i] === 2 && cubre[i] < 2) z.bloq[i] = cubre[i] ? 3 : 0;
    else if (z.bloq[i] === 3 && cubre0[i] && !cubre[i]) z.bloq[i] = 0;
  }
}
/** Dónde se dibuja y se pisa una salida: las del borde un poco hacia adentro (sobre piso firme), las de puerta en su casilla. */
export function puntoSalida(z: Zona, sa: Salida): [number, number] {
  if (sa.obj) return [sa.cx + 0.5, sa.cy + 0.5];
  const adentro = z.entradas['salida_' + sa.destino] ?? [sa.cx, sa.cy];
  return [(sa.cx + adentro[0]) / 2 + 0.5, (sa.cy + adentro[1]) / 2 + 0.5];
}
