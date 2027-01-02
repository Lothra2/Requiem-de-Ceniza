// Dibuja la zona: pisos, manchas, objetos y personajes por profundidad, poderes, partículas, luz, niebla y clima.
import { aireJefe, chispa } from './chispas';
import { aunVivo, aunAtras, aunAdelante } from './aun_escena';
import { jefe3d, pintarJefe3d, cimaJefe3d, tieneCuerpo3d } from './jefe3d';
import { ahorroDe } from '../nucleo/calidad';
import { nuevoCuadroSombras } from './luces';
import { anotarQuieta, girarSombras, pegarQuietas, pintarSombras, sombraQuieta, unaCapa } from './capa_sombras';
import { ctx, W, H, E, ZM, MW, MH, baseLienzo, enMundo, ALTO_HUD } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { ZONAS, PUEBLO_DE } from '../mundo/actos';
import { puntoSalida } from '../mundo/zona';
import { rumboSalida, nombreDestino, verboRumbo, colorUmbral, type Rumbo } from '../mundo/rumbos';
import { esquivarHud, etiquetasMundo, hud, cruzan } from '../ui/hud_rects';
import { NPCS } from '../datos/npcs';
import { LUZ_EFECTO } from '../../../src/engine/gotico/luz_efectos';
import { memoriaJusta } from '../motor/memoria_tactil';
import { cielo, dibujarSuelo, sueloNuevo } from './suelo_vivo';
import { lavaViva, marDe, senderoVivo } from './suelo_datos';
import { dibujarFragua, dibujarRespiradero, esRespiradero, fraguaViva, humoFragua } from './respiraderos';
import { armarEscaleraViva, escaleraViva, gloriaEnNiebla, gloriaEscalera, hazEscalera } from './escalera_viva';
import * as LL from './lluvia';
import * as CV from './clima_vivo';
import { esMisterio, itemsMisterio } from './misterio_vivo';
import { brasaEnAgua, nuevoCuadroReflejos, piesEnAgua, reflejoAgua } from './reflejo_agua';
import { cajaHuella, noSeRefleja, seVio } from '../juego/piedra';
import { cuadroHuella, esHuella, llamitas } from './huella_viva';
import { ordenMuros, type ObjM } from '../mundo/orden_muros';
import { esMuro } from './suelo_datos';
import { sangreCuadro, sangreViva, esDelPiso, esSangreFija, gotaPiso, palDe } from './sangre_suelo';
import { manchasMuro } from './sangre_muro';
import { dibujarLente } from './sangre_lente';
import { lamparaDe, antorchaDe, cuadroLuz } from './luz_forma';
import { cuadrosPiso, variantePiso, cuadrosHeroe, cuadrosMonstruo, objetoMeta, caraDe, dibujar, dibujarTenido, manifiesto, precargar, relDe, atlasListo, siSePierdeLaTarjeta, type Cuadro } from '../motor/assets';
import type { Juego, Ent, Monstruo, Efecto, Mancha } from '../juego/mundo';
import { CUADROS, DIRS, DIR_VEC, ZANCADA, ALTO_CLASE } from '../juego/mundo';
import { vistaPnj, FPS_OFICIO } from '../juego/pueblo_vivo';
import { sensacionDe, cuadroAtaque } from '../juego/sensacion';
import { animClase, zancadaClase, zancadaCorrerMonstruo } from '../juego/anim';
import ZANCADA_MONSTRUO from '../../../src/engine/gotico/datos/zancada_monstruos.json';
import { baseDe } from '../juego/objetos';
import { icono, TITULO, envolver, FUENTE } from '../ui/comun';
import { vecinosDe } from '../juego/aldea';
import { itemsAldea, globosAldea, sinReflejo } from './aldea_mundo';
import { itemsHornos } from './hornos';
import { itemsChimeneas } from './chimeneas';
import { dibujarNumeros } from './numeros';
import { anotarBarra, dibujarBarras, altoCabeza } from './barras_vida';
import { cuadrosVivos, cuadrosFinos, cambioVisible, FINO_RUMBOS } from '../motor/pintor';
import { energiaSuelo, energiaAire, itemsEnergia, energiaEnOrden } from './energia';
import { dibujarMarca } from './marcas';
import { R, rng } from '../nucleo/azar';
import { velaVesperio } from './vela_vesperio';
import { cortarCola, llamaDelante, llamaDetras, llamaMundo } from './llama_mundo';
import { armaViva, moverDerrames, derramesDelMundo, luzPisoArma, golpeVivo, estiloEstela, luzViva, LUZ_RGB, elemMonstruo, mascaraMonstruo, llamaArmaAtras, type ElemArma } from './arma_viva';
import { auraEquipo } from '../juego/visual';
import { calorOzmaren, fuegoMundo, dibujarFuegosMundo, profFuegosMundo } from './fuego';
import { brasaFria, prepararFuegos, vivosDe, tieneFuegoDoom, dibujarVivos, spriteSinLlama } from './fuego_vivo';
import { dibujarPfx, alfaCuerpo, efectoPfx, dirPfx, claridadPfx, nochePfx } from './pfx';
import { estadosPfx, usosPfx } from '../juego/pfx_usos';
import { fuerzaElectro, tinteElectro, dibujarElectro, cabezaDe, dibujarEscarcha, dibujarVeneno, dibujarAturdido, dibujarMarcaPresa, mascaraDe } from './electro';
/** Estados que van encima de la cabeza (se suben a la cabeza de verdad del cuerpo). */
const ENCIMA = /^fx_(aturdido|confundido|maldito|presa_marcada)$/;
import { itemsAmbiente, dibujarClimaPfx } from './pfx_mundo';
import { itemsFauna, lucesFauna } from './fauna';
import { pisadaHeroe } from './ambiente';
import { cuadrosHeroeVivo, dibujarHeroeVivo } from './heroe_vivo';
import { sinMentira, respirar, guardiaNegro, metaActual } from './heroe_cuadros';
import { heroeVuelo, cuadroVuelo, vistoVuelo, pasoHeroe } from './heroe_vuelo';
import { vueloActivo } from '../motor/vuelo_b';
import { anotarMeta } from './partes_heroe';
import { varianteDe } from '../mundo/zonas_propias';
import { ambienteSuelo, ambienteAire, ambienteCfg } from './ambiente';
import { seguirPoderes, itemsPoderes, dibujarArcos, dibujarCombustion, poderesVivos, sinHorneado } from './poderes_vivos';
import { seguirPresencias, itemsPresencias, presenciasVivas, alfaInvocado, aroInvocado, rimHeroe, tieneEstilo } from './presencias';
import { sinCharco, prepararSinCharco } from './sin_charco';
import { hayBestias, cuerpoEnLuz } from './bestias_luz';
import { itemsChoques, moverChoques } from './marcial';
import { pintarCuerpoBuff, seguirCuerpoBuff } from './cuerpo_buff';
import { MEDIO, enPlenoCambio, vistaForma, cuadrosForma, accForma, zancadaForma, ESC_FORMA, SPRITE_FORMA, type Forma } from './formas';
import { caido } from '../juego/piedra_final';
import { tajoHeroe, torbellinoAro, tajoAplica, varaDruidaB } from './tajos';
import { itemsReglas } from './reglas_mundo';
import { cuadroVida, llamaRonda, itemsVida, echado, sombraEchado, type VistaVida } from './vida_mundo';
import { itemsFamilias } from './familias_mundo';
import { itemsFirmas } from './firmas_mundo';
import { barraCanto3d, itemsJefes, velosJefe } from './jefes_mundo';
import { kitCiego, kitApagado } from '../juego/jefes';
/** El tajo del héroe de este cuadro: se pinta delante de los que están pegados a él (los tapaban). */
let tajoPend: [any, Cuadro, number, number, number, number] | null = null;
import { itemsNuevos, moverNuevos, proyectilNuevo, estadoNuevo } from './pfx_nuevos';
import { tiroJefe } from './tiros_jefe';
import { itemsHielo, moverHielo } from './hielo';
import { siluetaCuadro } from '../motor/assets';
import { lecturaDe, luzMedia } from '../motor/lectura';
import { cuadroSeguro, anotarPintado, faltaPor, nuevoCuadroCuerpos, contarJefe, precargarJefes } from './jefe_cuadro';
import { rumboVisto, parVisto, k16De } from './giro_vista';
import { rumboDibujado, anotarQuieto, giroSaltaViejo } from './giro_heroe';
import { equipoNuevo, esDeFirma } from './equipo_nuevo';
import { veraz } from './heroe_veraz';
import { equipoEstable } from './equipo_estable';
/** El rumbo en 8 con que se dibuja el monstruo que se está pintando (el que se ve al girar, no siempre el de la lógica). */
let dirMon = 's';
import { cuerpoArde, seguirSuelo, itemsSuelo, ozmarenArde, cometa, llamaViva } from './fuego_especial';
import { moverLlamas, itemsLlamas, fijarPiso, fijarJuegoFx, type ElFx } from './llamas';
import { itemsCoronas, moverCoronas } from './corona';
import { itemsAire, moverAire } from './aire';
import { itemsRestos, moverRestos } from './hoja_viva';
import { hayCinta, itemsCintas, moverCintas } from './cinta_fuego';
import { itemsImpactos, moverImpactos } from './impacto';
import { itemsReventones, moverReventones } from './reventones';
import { barrido, hayBarrido, tonosDe, TONOS_VIVO } from './barrido';
import { familiaEn } from '../mundo/pisos_familia';
// (el polvo que levanta un golpe es del color de lo que se pisa: tierra, piedra, arena, nieve, ceniza, agua)
const EL_PISO: Record<string, ElFx> = { tierra: 'tierra', piedra: 'piedra', madera: 'tierra', nieve: 'nieve', arena: 'arena', agua: 'agua', hueso: 'ceniza', metal: 'ceniza' }; let zonaPolvo: any = null;
fijarPiso((x, y) => (zonaPolvo ? EL_PISO[familiaEn(zonaPolvo, x, y)] ?? 'tierra' : 'tierra'));
let dtCuadro = 1 / 60;
// bruma de altura: cada cuadro alto se pinta una vez con el degradado del color de la niebla de la zona
let colorBruma = '78,82,96', anclasCuadro: { q: Cuadro; br: HTMLCanvasElement | null; px: number; py: number }[] = [], esAncla = new Set<object>();
/** Dónde está la Escalera al Trono este cuadro (y su alfa): su gloria se pinta también sobre la niebla del borde del mapa, que si no la tapaba. */
let gloriaEn: [number, number, number] | null = null;
const brumas = new WeakMap<Cuadro, { c: string; cv: HTMLCanvasElement }>();
function conBruma(q: Cuadro, c: string): HTMLCanvasElement | null {
  const g0 = brumas.get(q); if (g0 && g0.c === c) return g0.cv;
  const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h;
  const g = cv.getContext('2d')!;
  if (!dibujar(g, q, q.ax, q.ay)) return null;
  // de 0 a 200 px sobre el ancla no hay bruma; de ahí a la punta sube hasta 0.2 de un gris azulado neutro, mezclado
  // (source-atop, no suma luz): baja el contraste de lo alto sin aclararlo
  const y120 = Math.max(1, q.ay - 200), gr = g.createLinearGradient(0, y120, 0, 0);
  gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},0.2)`);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(0, 0, q.w, y120);
  brumas.set(q, { c, cv });
  return cv;
}
/** Si la pieza lleva su relieve para la luz avanzada. Lo alto con bruma (casas, la catedral, los hitos, los árboles grandes) se pintaba desde su
 *  copia y sin él: la luz de la fogata le caía con el relieve de lo que tenía detrás, el empedrado del piso impreso en la fachada.
 *  `__brumaSinRelieve` lo de antes, `__relieveVentana` lo de más antes (el relieve solo en la ventana). */
const conRel = (br: HTMLCanvasElement | null) => !br || !(window as any).__brumaSinRelieve || (window as any).__relieveVentana;
const nieblaCv = document.createElement('canvas');
const congelados = new WeakSet<object>();
const ES_FUEGO = /fogata|hoguera|brasero|pira|antorcha|fuego|caldero|hogar/;
import { acc } from '../nucleo/accesible';
import { cineActivo, aplicarCine, loteCine } from './cine_gl';
import { porProf } from './ordenar';
import { corteDe, dibGrupo, empezarTiras, juntarTiras, pintaPiso, type Franja, type ItemJ } from './juntar_tiras';
import { empezarRelieve, aplicarLuzGPU, relieveCine, ganchoRelieve, marcarHeroe, desviarRelieve, devolverRelieve, lienzosRelieve, relieveEnLote, parLote, lab } from './luz_gpu';
import { tramo, cerrarTramos, rend } from '../nucleo/rendimiento';
import { fijarGanchoRelieve, relieveDe, imagenViva } from '../motor/assets'; // (imagenViva: sin la pieza bajada no va su fuego; los vitrales de la catedral se veían flotando sobre el pasto)
import { carrera48, vigilarCarrera, corridaB, anotarCorrida, corridaTrasVeraz } from './carrera_fina';
import { tablaCuerpo, tablaHeroe, cuadroPorDistancia, clavar, corrido, anotar, andado, sePara, viejo as piesViejos } from './pies_clavados';
import { puente, reaccion, reaccionViva, empujon, distanciaPose, type Peso } from './dinamica';
/** El peso de un cuerpo para la reacción al golpe (render/dinamica.ts): los jefes (de acto y de zona) y los de calidad 3 casi no se mueven. */
const pesoDe = (e: Ent): Peso => e.tipo === 'heroe' ? 'heroe' : (e as Monstruo).def?.jefe || (e as Monstruo).def?.ia === 'jefe' || ((e as Monstruo).calidad ?? 0) >= 3 ? 'jefe' : ((e as Monstruo).calidad ?? 0) >= 1 ? 'elite' : 'comun';
import { brilloPuas } from './puas';
import { portalVivo, portalNuevo, estiloArco } from './portal_vivo';
import { regionPortal, cubierta } from '../mundo/siluetas';
import { proyectilTemplario, itemsTemplario } from './templario';
import { bajoLoAlto, cajasPoder, poderesEncima, tapasDe, siluetasEn, pisoDe, reloj, costo, quedaTapado, gastarTapado, type Tapa, pintarMidiendo, cajasDe, CAJA_TIRO, type Caja } from './bajo_lo_alto';
const CJ_HORNEADO = cajasDe('horneado');
import { lienzoTrabajo } from '../motor/lienzos';
import { proyectilArcanista, itemsArcanista, congelaArcanista } from './arcanista';
import { proyectilNigromante, itemsNigromante } from './nigromante';
import { items3b, poderes3b, vivo3b } from './poderes3b'; // (13 dic: poderes de otro nivel)
import { itemsEscalones } from './escalones'; // (23 dic: los poderes que se ven crecer con su nivel)
import { items7, proyectil7 } from './poderes7'; // (18 dic: los siete que quedaban con el horneado)
import { itemsBerserker } from './berserker';
import { proyectilCazadora, itemsCazadora, halconCazadora, marcaCazadora, tinteGolpeCazadora } from './cazadora';
import { proyectilMonje, itemsMonje } from './monje';
import { proyectilDruida, itemsDruida } from './druida';
import { proyectilAlquimista, itemsAlquimista } from './alquimista';
import { pesoHeroe, dibujarGolpesPoder, desdeMano, lujoArma, posturaPoder, alfaNacer } from './peso_poder';
import { tramoCabeza } from './tramo_b';
import { posePoder } from './poses_b';
import { aperturaRecorte, piezaRecortada, relieveRecortado, ALTO_PECHO, RX_REC } from './recorte';
import { partesPieza, correrPartes, cortarFranjas, colsSuelo, fijarSuelo, capasDe, fijarCapas, ordenListo, soloDondeHayCuerpo, cajasQueParten } from './orden_piezas';
import('../mundo/capas_sprite.json').then((m) => fijarCapas((m as any).default ?? m)).catch(() => { /* sin capas: las tiras enteras */ });
// (lo plano horneado de cada pieza: llega aparte, así no pesa en el arranque; mientras no está las piezas van en tiras sin piso aparte)
import('../mundo/suelo_sprite.json').then((m) => fijarSuelo((m as any).default ?? m)).catch(() => { /* sin piso aparte */ });
/** Las piezas que el cuadro pasado se pintaron en tiras por diagonal (profHeroe no las corre). */
// (7 dic) lo que va en tiras este cuadro (`_tiras`), hasta cuándo tiene un cuerpo cerca (`_cercaT`) y las tiras calculadas
// (`_partes`, `_franjas`) viven en el mismo objeto de la zona (no se guardan): un WeakMap por objeto y cuadro costaba más
const enTiras = { has: (o: object) => !!(o as any)._tiras };
import { luzMonumento, PIEZA_MONUMENTO, REMATE } from '../mundo/monumentos';
import { recolectar, sombras, reflejos, volumenDeLuz, luces, destello, destelloColor, luzFuerte } from './luces';
import { montonesDeBotin, columnaDe, PIE } from './monton_botin';
import { medirNecesidad, alfaTapa, aroHeroe, cantoHeroe, fantasmaHeroe } from './heroe_legible';
import { legibleMonstruo } from './monstruo_legible';

import { mundo3dDe, type Mundo3D } from '../mundo3d/escena3d';
import { METRO, PUNTOS_ALTO } from '../mundo3d/medidas';
export const cam = { x: 0, y: 0 };
/** Hacia dónde mira la cámara además del héroe (presentación de un jefe): k de 0 a 1. */
export const foco = { x: 0, y: 0, k: 0, /** la cámara de la pelea ya puede ir entrando mientras el foco se va (Aun-Saar, al terminar de armarse) */ cede: false };
/**
 * La cámara de las cinemáticas (ui/director.ts): con `on`, el punto (x, y) del mundo (en casillas) queda en (fx, fy) de la
 * pantalla del mundo (fracción del ancho y el alto) y `alt` lo sube en puntos del dibujo. Manda por encima de todo lo demás
 * (el héroe, el plano de llegada, la cámara del jefe, el alzado frente a los monumentos).
 */
export const camCine = { on: false, x: 0, y: 0, alt: 0, fx: 0.5, fy: 0.5 }; (window as any).__camCine = camCine; // (el gancho lo usa hornear/vistas_zona.cjs)
const camS = { x: 0, y: 0, mx: 0, my: 0 }; let camZona = '';
/** (acto 1 en 3D, mundo3d/escena3d.ts) el relieve: cuánto sube el piso en cada punto y dónde cae un clic sobre la tierra. Vacío en las zonas de siempre. */
export const relieve3d: { alto: ((x: number, y: number) => number) | null; pisar: ((x: number, y: number) => [number, number]) | null; lente?: ((sx: number, sy: number) => [number, number] | null) | null } = { alto: null, pisar: null };
export const aPant = (x: number, y: number): [number, number] => [(x - y) * 16 - cam.x + MW / 2, (x + y) * 8 - (relieve3d.alto ? relieve3d.alto(x, y) * PUNTOS_ALTO : 0) - cam.y + (MH - ALTO_HUD / ZM) / 2];
/** Lo mismo en puntos del HUD (fuera del pase del mundo, que va acercado). */
export const aPantUI = (x: number, y: number): [number, number] => { const [a, b] = aPant(x, y); return [a * ZM, b * ZM]; };
export const aMundo = (sx: number, sy: number): [number, number] => {
  { const q = relieve3d.lente?.(sx, sy); if (q) return q; } // (3D: con la cámara arrimada un toque cae donde se ve, gracia3d.ts)
  const X = sx - MW / 2 + cam.x, Y = sy - (MH - ALTO_HUD / ZM) / 2 + cam.y;
  const x = (Y / 8 + X / 16) / 2, y = (Y / 8 - X / 16) / 2; return relieve3d.pisar ? relieve3d.pisar(x, y) : [x, y];
};

// lienzos auxiliares
const luz = document.createElement('canvas');
const lctx = luz.getContext('2d')!;
const brillo = document.createElement('canvas');
const bctx = brillo.getContext('2d')!;

export interface Pick { tipo: 'monstruo' | 'npc' | 'suelo' | 'objeto' | 'salida' | 'portal'; ref: any; x0: number; y0: number; x1: number; y1: number; prof: number }
export let picks: Pick[] = [];
let picksAnt: Pick[] = [];
export const opciones = { mostrarObjetos: false, idi: 0 as 0 | 1 };

/** Celdas por ciclo de pasos para este cuerpo: zancada del motor por su alto y su escala. */
function zancadaDe(e: Ent, acc: string): number {
  const base = acc === 'correr' ? ZANCADA.correr : ZANCADA.caminar;
  const za = manifiesto().za as Record<string, number> | undefined;
  // el héroe: la zancada de su clase (cada estilo pisa distinto) por su alto
  if (e.tipo === 'heroe' && formaVista) return zancadaForma(formaVista, acc);
  // (prueba de movimiento B: la zancada medida en el 3D de cada cuerpo, ya con su alto: si no, los pies patinan)
  const zb = (manifiesto() as any).zb as Record<string, Record<string, number>> | undefined;
  if (zb) { const id = e.tipo === 'heroe' ? (e as any).d?.clase : (e as Monstruo).def?.sprite, z = id && zb[id]?.[acc === 'correr' ? 'correr' : 'caminar']; if (z) return (z / 16) * (e.tipo === 'heroe' ? 1 : ((e as Monstruo).escala ?? 1)); }
  if (e.tipo === 'heroe') { const cl = (e as any).d?.clase; return (zancadaClase(cl, acc === 'correr' ? 'correr' : 'caminar') ?? base) * (za?.[cl] ?? ALTO_CLASE[cl] ?? 1); }
  const m = e as Monstruo;
  // Thor trota a la cintura del héroe: su zancada es más corta que la de un humanoide de su alto
  if (m.def?.sprite?.startsWith('thor')) return base * 0.55;
  // tabla de la Forja: casillas por ciclo de caminar a escala 1, medidas en el sprite (sin pies: el ritmo de aleteo)
  // los que galopan o aletean al correr traen su propio ritmo
  const zc = acc === 'correr' ? zancadaCorrerMonstruo(m.def?.sprite) : undefined;
  if (zc) return zc * (m.escala ?? 1);
  const zm = (ZANCADA_MONSTRUO as Record<string, number>)[m.def?.sprite];
  if (zm) return zm * (base / ZANCADA.caminar) * (m.escala ?? 1);
  const alto = za?.[m.def?.sprite];
  return base * (alto ?? 0.9) * (m.escala ?? 1);
}
/** Cuánto tarda en caer un cuerpo horneado con intermedios: el jefe más (su peso se ve en la caída). */
const durMorir = (e?: Ent) => ((e as any)?.def?.jefe || (e as any)?.def?.sprite?.startsWith?.('jefe_') ? 1.3 : 0.8);
/** El PNJ que se está dibujando trabaja o camina (pueblo vivo): su acción y su reloj. */
let npcVivo: { sprite: string; acc: string; t: number; k?: number; ox?: number; oy?: number } | null = null;
const fr = (acc: string, t: number, dur: number, e?: Ent, accPies?: string, nReal?: number) => {
  // los cuadros que de verdad tiene la animación (los héroes traen 12 al atacar y correr, los monstruos 8)
  const n = nReal || (CUADROS[acc as keyof typeof CUADROS] ?? 8);
  if (e && (acc === 'caminar' || acc === 'correr')) return Math.floor(((e.recorrido ?? 0) / zancadaDe(e, accPies ?? acc)) * n) % n;
  // cada cuerpo respira a su ritmo: un grupo quieto ya no se mueve como un solo muñeco
  if (acc === 'quieto') return Math.floor((t + (e ? (e.id % 9) * 0.29 : 0)) * (e ? 5.4 + (e.id % 4) * 0.4 : 6)) % n;
  if (acc === 'caminar') return Math.floor(t * 11) % n;
  if (acc === 'correr') return Math.floor(t * 14) % n;
  // morir: las 8 claves de siempre iban a 14 por segundo (0,57 s, a saltos). Horneado con intermedios (19 nov 2026: 22
  // cuadros, 29 los jefes) dura más y pesa: 0,8 s el común y 1,3 s el jefe. Se cuenta con los cuadros que trae el atlas,
  // así un atlas viejo de 8 sigue igual que antes.
  if (acc === 'morir') return Math.min(n - 1, Math.floor(t * (n <= 8 ? 14 : (n - 1) / durMorir(e))));
  // atacar y lanzar: la carga y la salida van al ritmo de cada cuerpo, con el cuadro de impacto justo en el golpe
  if (e && (acc === 'atacar' || acc === 'lanzar') && e.golpeEn > 0 && dur > 0) { const an = e.tipo === 'heroe' ? animClase((e as any).d?.clase, acc) : undefined;
    // un combo (el monje) lleva sus golpes en cuadros fijos: la animación corre pareja para que cada uno caiga en el suyo
    if (an?.golpes?.length && (e as any).combo3) return Math.min(n - 1, Math.floor((t / dur) * n));
    // (24 dic) el golpe con el arma del que conjura (nigromante, arcanista) iba con el ritmo del conjuro: la guadaña se quedaba congelada en alto antes de caer
    const cv = sensacionDe(e).curva, curva = cv === 'canal' && acc === 'atacar' && e.tipo === 'heroe' && !(globalThis as any).__cadenaVieja ? 'seco' : cv;
    return cuadroAtaque(Math.min(1, t / dur), Math.min(0.9, e.golpeEn / dur), n, curva, an?.impacto !== undefined ? Math.round((an.impacto / an.cuadros) * n) : undefined); }
  return Math.min(n - 1, Math.floor((t / Math.max(0.05, dur)) * n));
};

// (pies sin deslizar) cuántos rumbos tiene pintados el héroe para caminar o correr: el héroe camina solo por ellos (mundo.ts,
// `marchaHeroe`). 16 si el paso fino de esa acción ya se ve; si no, 8 (mientras se pinta el fino del equipo nuevo).
(globalThis as any).__rumbosCuerpo = (sp: string, acc: string) => !sp || (window as any).__sinFino ? 8 : cuadrosMonstruo(sp, acc, 'r22.5').length || (acc === 'correr' && !cuadrosMonstruo(sp, 'correr', 's').length && cuadrosMonstruo(sp, 'caminar', 'r22.5').length) ? 16 : 8;
(globalThis as any).__rumbosHeroe = (acc: string) => { if ((window as any).__sinFino) return 8; if (formaVista) return 16; if (vueloActivo()) return 32; const f = cuadrosFinos(acc, 1), g = cuadrosFinos(acc, 9); return f && f.length && g && g.length ? 16 : 8; };
const intercalados = new WeakMap<Cuadro[], { base: Cuadro[]; lista: Cuadro[] }>();
function framesHeroe(j: Juego, acc: string, dir: string): Cuadro[] {
  vigilarCarrera(j); // (la carrera de 48 guardada de este equipo: se lee de la IndexedDB apenas se sabe la firma)
  const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
  let k = -1, base: Cuadro[] | null = null;
  // caminando o corriendo: el rumbo real en 16 (si ya está pintado y el cuerpo ya giró hasta ahí), para que no patine de lado
  if ((acc === 'caminar' || acc === 'correr') && !(window as any).__sinFino) {
    k = D8.indexOf(dir) * 2;
    const ru = (j.heroe as any).rumbo as number | undefined;
    if (acc === 'correr' && ru !== undefined) anotarCorrida(Math.round((((ru * 180) / Math.PI + 360) % 360) / 22.5)); // (la corrida del B: el pintor pinta primero hacia donde corre, render/carrera_fina.ts)
    // (movimiento vivo, entrega 3: el rumbo dibujado va hacia el de la marcha de a uno de los 16, nunca de a 45°, render/giro_heroe.ts;
    //  `__giroSaltaViejo` lo de antes)
    if (ru !== undefined && FINO_RUMBOS === 16 && !giroSaltaViejo()) {
      const g = ((ru * 180) / Math.PI + 360) % 360, kr = Math.round(g / 22.5) % 16;
      const kv = rumboDibujado(kr, j.t, (q) => q % 2 === 0 || !!cuadrosFinos(acc, q)?.length);
      if (kv % 2 === 0) { k = kv; dir = D8[kv / 2]; } else { k = kv; base = cuadrosFinos(acc, kv)!; }
    } else if (ru !== undefined) {
      const g = ((ru * 180) / Math.PI + 360) % 360, kr = Math.round(g / (360 / FINO_RUMBOS)) % FINO_RUMBOS;
      if (Math.abs(((kr * (360 / FINO_RUMBOS) - D8.indexOf(dir) * 45 + 540) % 360) - 180) <= 34) {
        // los rumbos pares son los ocho de siempre (pero el que toca por el rumbo real, no el que arrastra el giro)
        if (kr % 2 === 0) { k = kr; dir = D8[kr / 2]; }
        else { const f = cuadrosFinos(acc, kr); if (f && f.length) { k = kr; base = f; } }
      }
    }
    (window as any).__fino = k;
  } else if (D8.indexOf(dir) >= 0) { anotarQuieto(D8.indexOf(dir) * 2, j.t); if (!(window as any).__pivoteViejo) (window as any).__fino = D8.indexOf(dir) * 2; } // (el pivote de mundo.ts mira hacia dónde se ve parado)
  if (!base) {
    const vivos = cuadrosVivos(acc, dir); base = vivos && vivos.length ? vivos : cuadrosHeroe(j.heroe.d.clase, acc, dir);
    // (modo B: las poses nuevas de atacar y lanzar del héroe de salida, render/poses_b.ts; `__posesViejas` lo de antes)
    if (!(vivos && vivos.length)) { const pp = posePoder(j, acc, dir); if (pp) base = pp; }
    // (el equipo nuevo de a rumbo, apenas está pintado: render/equipo_nuevo.ts)
    const fj = (j as any).firma as string | undefined; if (fj) { const nv = equipoNuevo(fj, acc, dir); if (nv) base = nv; }
  }
  // con los medios cuadros ya pintados, el paso va a 24 por ciclo: el del motor y el intermedio, alternados
  if (k >= 0 && !(window as any).__sinMedios) {
    // (B, la corrida con equipo recién puesto: 48 de verdad, 48 o 24 con lo que falta armado, render/carrera_fina.ts; `__corridaVieja` lo de antes)
    if (acc === 'correr') { const lc = corridaB(j, k, base); if (lc) { (window as any).__medios = lc.length >= base.length * 4 ? 4 : true; return lc; } }
    const med = cuadrosFinos(acc, k + '~');
    // (la carrera con el doble de cuadros: 48 por ciclo apenas están pintados el cuarto y los tres cuartos, render/carrera_fina.ts; `__correrCorto` lo de antes)
    if (acc === 'correr' && med && med.length === base.length) { const l48 = carrera48(j, k, base, med); if (l48) { (window as any).__medios = 4; return l48; } }
    if (med && med.length === base.length) { let it = intercalados.get(med); if (!it || it.base !== base) { const lista: Cuadro[] = []; for (let i = 0; i < base.length; i++) lista.push(base[i], med[i]); it = { base, lista }; intercalados.set(med, it); } (window as any).__medios = true; return it.lista; }
    (window as any).__medios = false;
  }
  return base;
}
export function framesMonstruo(sprite: string, acc: string, dir: string): Cuadro[] {
  let f = cuadrosMonstruo(sprite, acc, dir);
  if (!f.length && acc === 'lanzar') f = cuadrosMonstruo(sprite, 'atacar', dir);
  if (!f.length && acc === 'correr') f = cuadrosMonstruo(sprite, 'caminar', dir);
  if (!f.length) f = cuadrosMonstruo(sprite, 'quieto', dir);
  return f;
}


let camAlzada = 0, camJefe = 0, vivasMonstruo = 0, finasMonstruo = 0;
/** Qué tan cerca está el héroe de la puerta de un monumento de los actos 2 a 7 (0 a 1): la niebla se abre alrededor (su luz le gana). */
let cercaMon = 0;
/**
 * La panorámica del monumento (actos 2 a 7): la primera vez en la sesión que el héroe llega frente a un monumento que no entra en
 * la pantalla, la cámara sube hasta lo más alto (el anillo de la Escalera, el humo de la Fragua), se queda un instante y vuelve,
 * en 2,8 s. Mientras dura el mundo espera (`panoramicaActiva`, main.ts). Un clic o una tecla la cortan. Sin temblor (respeta
 * `acc.temblor` porque no sacude). `__sinPanoramica` la apaga.
 */
/** (24 dic 2026) lo que mide de los pies del héroe a la cima de la pieza ancla que tiene delante (0 si no hay): el teléfono abre la vista con esto (main.ts) */
export let monFrente = { alto: 0, w: 0 };
/** (25 dic 2026) lo mismo con el hito que el héroe tiene delante: cuánto mide hasta la cima, a cuántas celdas está y si con la vista de ahora se corta arriba */
export let hitoFrente = { alto: 0, d: 99, corta: false, id: '' };
let monCima: { cima: number; zona: string } | null = null, pano: { t: number; cima: number; zona: string } | null = null;
const panoVistas = new Set<string>();
const SUBE = 0.9, QUEDA = 1, BAJA = 0.9;
export const panoramicaActiva = () => !!pano;
if (typeof window !== 'undefined') { const cortar = () => { if (pano && pano.t > 0.15) pano.t = Math.max(pano.t, SUBE + QUEDA); }; window.addEventListener('keydown', cortar); window.addEventListener('pointerdown', cortar); }
function panoramica(dt: number) {
  if (!pano && monCima && !(window as any).__sinPanoramica && !panoVistas.has(monCima.zona)) {
    panoVistas.add(monCima.zona);
    // (cuánto falta para ver lo más alto con la cámara como está ahora: con el alzado y el plano de llegada ya puestos)
    if (50 - monCima.cima + (cam.y - camS.y) > 60) pano = { t: 0, cima: monCima.cima, zona: monCima.zona };
  }
  if (!pano) return;
  pano.t += dt; (window as any).__panoT = pano.t;
  const t = pano.t, k = t < SUBE ? t / SUBE : t < SUBE + QUEDA ? 1 : Math.max(0, 1 - (t - SUBE - QUEDA) / BAJA), e = k * k * (3 - 2 * k);
  // (25 dic 2026) con la cima de este cuadro: en el PC y en el teléfono la vista se abre a la vez, y con la medida del principio la cámara se pasaba y el héroe se iba de la pantalla
  // (y lo de arriba, centrado en lo que se ve sobre el HUD: REMATE en monumentos.ts)
  const R = (window as any).__remateViejo ? 0 : REMATE[pano.zona.split(':')[0]] ?? 0, libre = MH - (E.tactil ? 98 / ZM + 12 : ALTO_HUD / ZM + 6), y0 = R ? Math.min(50, (libre - R) / 2) : 50;
  cam.y -= Math.max(0, y0 - (monCima && monCima.zona === pano.zona && !(window as any).__panoFija ? monCima.cima : pano.cima) + (cam.y - camS.y)) * e;
  if (t >= SUBE + QUEDA + BAJA) { pano = null; (window as any).__panoT = undefined; }
}
/**
 * Si el dibujo de una pieza tapa de verdad al héroe (algún punto opaco sobre su cuerpo, de los pies a la cabeza): antes bastaba
 * con que el héroe cayera dentro del rectángulo del cuadro, y una pieza ancha con su sombra (los jarls de Hrimgard, con el
 * héroe en la puerta del glaciar) abría su ventana sin tapar nada. Sin máscara leída todavía, se toma como que tapa (lo de
 * antes). `__tapaCaja` vuelve a mirar solo el rectángulo.
 */
function opacoSobre(q: Cuadro, lx: number, ly: number): boolean {
  if ((window as any).__tapaCaja) return true;
  const m = mascaraDe(q); if (!m) return true;
  for (let dy = -64; dy <= 0; dy += 8) for (let dx = -10; dx <= 10; dx += 5) { const x = Math.round(lx + dx), y = Math.round(ly + dy); if (x >= 0 && y >= 0 && x < m.w && y < m.h && m.a[y * m.w + x]) return true; }
  return false;
}
/** Las piezas de los monumentos de los actos 2 a 7 no llevan la bruma de altura: su silueta se lee de lejos y no se lava. */
const monumentoPieza = (id: string) => PIEZA_MONUMENTO.test(id) && !(window as any).__brumaMonumento;
/** Los hitos del acto de la zona (una vez por zona: la cámara los mira cada cuadro). */
const hitosZona = new WeakMap<object, { cx: number; cy: number; id: string; v: string }[]>();
function hitosDe(z: { objetos: { cx: number; cy: number; id: string; v: string }[] }) { let l = hitosZona.get(z); if (!l) { l = z.objetos.filter((o) => o.id === 'acto_hito'); hitosZona.set(z, l); } return l; }
/** La forma que se está pintando en el héroe en este cuadro (la lee zancadaDe). */
let formaVista: Forma | null = null;
/** (la columna que nace en el héroe se pinta más tenue: ver colDetras) */
let alfaEf = 1;
/** De día lo sumado se nota menos: la luz del cambio de forma baja a la mitad a pleno sol. */
const nocheLuz = () => 0.5 + 0.5 * nochePfx();
/** Dónde está la puerta de la obra ancla y hacia dónde mira: la catedral, hacia +y desde su fachada; los monumentos
 *  (monumentos.ts), desde su salida y hacia la cámara (la diagonal), con el ancho del cono en pantalla. */
function puertaAncla(sa: { cx: number; cy: number; piezas?: { id: string; cx: number; cy: number }[] }) {
  const fa = sa.piezas![sa.piezas!.length - 1], mon = luzMonumento(fa.id);
  if (mon && mon.eje !== 'y') return { x: sa.cx + 0.5, y: sa.cy + 0.5, dx: 0.7071, dy: 0.7071, ux: 22, uy: 0, mon };
  return { x: fa.cx + 0.5, y: fa.cy + 1.5, dx: 0, dy: 1, ux: 16, uy: 8, mon };
}
/** El haz que sale de una puerta, visto desde arriba: nace en el umbral (arriba, al centro) y se abre y se apaga hacia abajo. */
const conosPuerta = new Map<string, HTMLCanvasElement>();
function conoPuerta(C: string): HTMLCanvasElement {
  let c = conosPuerta.get(C); if (c) return c; const w = 160, h = 128, [r, g, b] = C.split(',').map(Number); c = document.createElement('canvas'); c.width = w; c.height = h; const x2 = c.getContext('2d')!, im = x2.createImageData(w, h), d = im.data;
  const on = (x: number, s: number) => Math.sin(x * 2.1 + s) * 0.5 + Math.sin(x * 4.7 + s * 1.7) * 0.3 + Math.sin(x * 9.3 + s * 2.3) * 0.2;
  for (let y = 0; y < h; y++) { const v = y / (h - 1), an = 0.17 + v * 0.46, largo = Math.pow(1 - v, 1.45) * Math.min(1, v * 9 + 0.35); for (let x = 0; x < w; x++) { const u = (x / (w - 1)) * 2 - 1, q = u / an, cam = Math.exp(-q * q * 1.9) * Math.max(0, 1 - Math.pow(Math.abs(u), 6)), he = 0.84 + 0.16 * on(q * 2.2, 1.3) + 0.06 * on(q * 1.3 + v * 3, 4.1), a = Math.max(0, Math.min(1, cam * largo * he * 0.6)), i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a * 255; } }
  x2.putImageData(im, 0, 0); conosPuerta.set(C, c); return c;
}
/** La puerta abierta de la catedral: un cono de luz roja que sale sobre el piso hacia +y y brasas y ceniza que salen y suben. */
function puertaCatedral(j: Juego, dt: number, t: number) {
  for (const sa of j.zona.salidas) {
    const fa = sa.piezas?.[sa.piezas.length - 1]; if (!fa || fa.v === 'sellada' || (fa as any).alfaCine === 0) continue;
    const pu = puertaAncla(sa), [px, py] = aPant(pu.x, pu.y); if (px < -300 || px > W + 300 || py < -200 || py > H + 300) continue;
    const pulso = 0.5 + 0.5 * Math.sin(t * 1.4);
    // (los monumentos de los actos 2 a 7 llevan la luz de su puerta y sus motas: monumentos.ts)
    const mon = pu.mon, C = mon?.color ?? '255,70,24', C2 = mon?.color ?? '255,120,60';
    // el cono: del umbral hacia +y (abajo a la izquierda en pantalla), abriéndose
    const [ex, ey] = aPant(pu.x + pu.dx * 6.5, pu.y + pu.dy * 6.5), ux = pu.ux, uy = pu.uy; // de través en pantalla, para el ancho
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (!(window as any).__conoPuertaViejo) {
      // (25 dic 2026) era un trapecio con degradé a lo largo y los cantos a cuchillo. Ahora es una textura pintada una vez por color: campana de lado a lado que se abre, hebras, y se deshace antes del borde
      const q = conoPuerta(C), kx = ux * 5.2, ky = uy * 5.2; ctx.globalAlpha = 0.8 + pulso * 0.28 > 1 ? 1 : 0.8 + pulso * 0.28; ctx.imageSmoothingEnabled = true;
      ctx.transform((kx * 2) / q.width, (ky * 2) / q.width, ((ex - px) * 1.5) / q.height, ((ey - py) * 1.5) / q.height, px - kx, py - ky); ctx.drawImage(q, 0, 0); ctx.restore(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    } else {
    const g = ctx.createLinearGradient(px, py, ex, ey);
    g.addColorStop(0, `rgba(${C},${0.42 + pulso * 0.15})`); g.addColorStop(0.5, `rgba(${C},${0.18 + pulso * 0.07})`); g.addColorStop(1, `rgba(${C},0)`);
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(px - ux * 0.9, py - uy * 0.9); ctx.lineTo(px + ux * 0.9, py + uy * 0.9);
    ctx.lineTo(ex + ux * 2.6, ey + uy * 2.6); ctx.lineTo(ex - ux * 2.6, ey - uy * 2.6); ctx.closePath(); ctx.fill();
    }
    // resplandor en el umbral
    const r = ctx.createRadialGradient(px, py - 10, 2, px, py - 10, 60);
    r.addColorStop(0, `rgba(${C2},${0.35 + pulso * 0.2})`); r.addColorStop(1, `rgba(${C},0)`);
    ctx.fillStyle = r; ctx.fillRect(px - 60, py - 70, 120, 120);
    ctx.restore();
    // brasas y ceniza que salen por la puerta y suben
    if (j.particulas.length < 700) {
      const n = (dt * 18) + (Math.random() < (dt * 18) % 1 ? 1 : 0);
      for (let i = 0; i < Math.floor(n); i++) {
        const ceniza = Math.random() < 0.3;
        const q = (Math.random() - 0.5) * 1.6, ve = 0.6 + Math.random() * 1.1, ld = (Math.random() - 0.5) * 0.5;
        j.particulas.push({ x: pu.x + q * pu.dy + pu.dx * 0.1, y: pu.y - q * pu.dx + pu.dy * 0.1, z: 6 + Math.random() * 30, vx: ld * pu.dy + ve * pu.dx, vy: -ld * pu.dx + ve * pu.dy, vz: ceniza ? 8 + Math.random() * 8 : 20 + Math.random() * 30, t: 0, dur: ceniza ? 2.2 + Math.random() : 1.2 + Math.random() * 0.8, color: ceniza ? mon?.motas?.[2] ?? '#8a8078' : Math.random() < 0.5 ? mon?.motas?.[0] ?? '#ff5020' : mon?.motas?.[1] ?? '#ffa040', tam: ceniza ? 2 : 1.5, tipo: ceniza ? 'humo' : 'brasa' } as any);
      }
    }
  }
}
fijarGanchoRelieve(ganchoRelieve);
/** (27 dic 2026) `Math.hypot` cuida los números enormes y por eso es diez veces más lento que la raíz, y suelta basura. Pintando se llama miles de veces por cuadro: ahí va la raíz de siempre. Fuera de esto no se
 *  toca (la generación de los mapas compara con él y tiene que dar exactamente lo mismo). `__hypotLento` lo deja. */
const hypotDe = Math.hypot, hypotYa = function (a: number, b: number, c?: number): number { const n = arguments.length; return n === 2 ? Math.sqrt(a * a + b * b) : n === 3 ? Math.sqrt(a * a + b * b + c! * c!) : hypotDe.apply(Math, arguments as any); };
export function dibujarMundo(j: Juego, dt: number, tiempo: number) { if ((window as any).__hypotLento) return dibujarMundo0(j, dt, tiempo); (Math as any).hypot = hypotYa; try { dibujarMundo0(j, dt, tiempo); } finally { (Math as any).hypot = hypotDe; } }
function dibujarMundo0(j: Juego, dt: number, tiempo: number) {
  tramo('camara');
  empezarRelieve(ctx, camCine.on ? null : loteCine());
  const z = j.zona, h = j.heroe;
  cuerposLuz.length = 0;
  nuevoCuadroSombras(); nuevoCuadroReflejos(); girarSombras(j.zona.id);
  const em3 = (j as any).empujon3 as [number, number] | undefined, sx = (j.sacudida > 0 ? (R() - 0.5) * j.sacudida * 12 * acc.temblor : 0) + (em3?.[0] ?? 0) * acc.temblor, sy = (j.sacudida > 0 ? (R() - 0.5) * j.sacudida * 8 * acc.temblor : 0) + (em3?.[1] ?? 0) * acc.temblor; // (empujon3: la cámara se va un instante para donde iba el hacha, poderes_berserker3d.ts)
  // frente a la pieza ancla (la catedral), la cámara sube suave para que se vean las torres
  let alzar = 0, monCerca = 0; monCima = null; monFrente = { alto: 0, w: 0 }; hitoFrente = { alto: 0, d: 99, corta: false, id: '' };
  for (const sa of z.salidas) if (sa.piezas?.length) {
    const fa = sa.piezas[sa.piezas.length - 1], pu = puertaAncla(sa); if ((fa as any).alfaCine === 0) continue;
    // (la distancia de frente y de costado se mide desde la puerta y por su eje: la catedral por y, los monumentos por la diagonal)
    const rx = h.x - pu.x, ry = h.y - pu.y, dy = pu.mon ? rx * pu.dx + ry * pu.dy : h.y - fa.cy, dx = pu.mon ? Math.abs(rx * pu.dy - ry * pu.dx) : Math.abs(h.x - fa.cx);
    if (!(dy > -2 && dy < (luzMonumento(fa.id) ? 30 : 26) && dx < 16)) continue;
    const w = (luzMonumento(fa.id) && !(window as any).__alzarCorto ? Math.min(1, (30 - dy) / 6) : Math.min(1, (26 - dy) / 14)) * Math.min(1, (16 - dx) / 6);
    if (w > monFrente.w) { let ar = 1e9; for (const o of sa.piezas) { const q = objetoMeta(o.id, o.v)?.f[0]; if (q) ar = Math.min(ar, (o.cx + o.cy + 1) * 8 - q.ay); } monFrente = { alto: ar < 1e9 ? (h.x + h.y) * 8 - ar : 0, w }; }
    // (los monumentos de los actos 2 a 7, monumentos.ts) sube lo justo para que entre la pieza más alta (con margen por el
    // adelanto de la cámara al caminar)
    // (23 dic 2026) nunca más de lo que cabe: con la vista de cerca (ZM 2) los 240 y 290 puntos del mundo sacaban al héroe entero de la pantalla
    const yc = (MH - ALTO_HUD / ZM) / 2, cabe = (window as any).__alzarSinTope ? 1e9 : Math.max(0, yc - (E.tactil ? 98 / ZM + 12 : Math.max(30, 48 / ZM))); /* (en el táctil, la arcada del HUD tapa los 92 puntos de abajo; en el PC el rosetón sube unos 40 sobre su banda) */ let tope = Math.min(cabe, 252);
    if (luzMonumento(fa.id) && !(window as any).__alzarCatedral) {
      let cima = 1e9;
      for (const o of sa.piezas) { const q = objetoMeta(o.id, o.v)?.f[0]; if (q) cima = Math.min(cima, (o.cx + o.cy + 1) * 8 - q.ay - (h.x + h.y) * 8 + yc); }
      // (hasta 290: el héroe en la puerta queda todavía por encima del HUD, con los pies a 34 puntos de él a 720)
      // (desde unas 12 celdas de la puerta, el tope sube con la distancia hasta dejar al héroe a 70 del HUD, como en `hitosDe`:
      //  de lejos entra lo más alto del monumento, el anillo de la Escalera; cerca de la puerta sigue en 290. `__alzarCorto` lo apaga)
      const lejos = (window as any).__alzarCorto ? 0 : Math.max(0, Math.min(1, (dy - 10) / 5)), tmax = 290 + lejos * Math.max(0, yc - 70 - 290);
      if (cima < 1e9) tope = Math.max(0, Math.min(tmax, cabe, 40 - cima));
      if (cima < 1e9 && dy < 26) monCima = { cima, zona: z.id + ':' + z.semilla };
    }
    alzar = Math.max(alzar, tope * w);
    if (luzMonumento(fa.id)) monCerca = Math.max(monCerca, w);
  }
  // (entrega 6) frente a un hito del acto la cámara también sube lo justo para que entre entero en la pantalla, a lo sumo
  // 150 puntos (el héroe queda en el tercio de abajo, nunca bajo el HUD). Antes el gigante del glaciar, la escalera de los
  // siete o el campanario se cortaban arriba con el héroe al pie. `__hitoCortado` vuelve a lo de antes
  if (!(window as any).__hitoCortado) for (const o of hitosDe(z)) {
    const q = objetoMeta(o.id, o.v)?.f[0]; if (!q) continue;
    const d = Math.hypot(h.x - o.cx, h.y - o.cy), w = d < 16 ? 1 : d > 26 ? 0 : (26 - d) / 10; if (!w) continue;
    const ox = (o.cx - o.cy) * 16, hx0 = (h.x - h.y) * 16; if (Math.abs(ox - hx0) > MW / 2 + q.w / 2) continue;
    const yc = (MH - ALTO_HUD / ZM) / 2, cima = (o.cx + o.cy + 1) * 8 - q.ay - (h.x + h.y) * 8 + yc, tope = Math.min(150, yc * 0.48);
    if (d < hitoFrente.d && h.x + h.y > o.cx + o.cy - 2) hitoFrente = { alto: yc - cima, d, corta: cima + tope < 4, id: z.id + ':' + z.semilla + ':' + o.v };
    if (cima < 12) alzar = Math.max(alzar, Math.min(tope, 12 - cima) * w * w * (3 - 2 * w));
  }
  // (acto 1 en 3D) los mapas dibujados dicen frente a qué se alza la vista: `extra.alza`
  for (const q of ((z as any).plano?.extra.alza ?? []) as { x: number; y: number; r: number; alto: number }[]) { const w = Math.max(0, Math.min(1, (q.r - Math.hypot(h.x - q.x, h.y - q.y)) / 9)); if (w > 0) alzar = Math.max(alzar, Math.min(q.alto, Math.max(0, (MH - ALTO_HUD / ZM) / 2 - 92)) * w * w * (3 - 2 * w)); }
  camAlzada += (alzar - camAlzada) * Math.min(1, dt * 2.5);
  cercaMon += (((window as any).__nieblaMonViejo ? 0 : monCerca) - cercaMon) * Math.min(1, dt * 1.5); (window as any).__cercaMon = cercaMon;
  // la cámara sigue al héroe con un resorte corto y se adelanta un poco hacia donde camina (antes iba clavada a él: cada
  // arranque y cada giro sacudían toda la pantalla). Al cambiar de zona o teletransportarse, corta en seco
  {
    const hx = (h.x - h.y) * 16, hy = (h.x + h.y) * 8, anda = !h.muerto && (h.acc === 'caminar' || h.acc === 'correr');
    const [vx, vy] = DIR_VEC[h.dir] ?? [0, 0], mx = anda ? (vx - vy) * 0.71 * 30 : 0, my = anda ? (vx + vy) * 0.71 * 15 : 0;
    const clave = z.id + ':' + z.semilla;
    if (clave !== camZona || Math.hypot(hx - camS.x, hy - camS.y) > 150) { camZona = clave; camS.x = hx; camS.y = hy; camS.mx = 0; camS.my = 0; }
    const km = Math.min(1, dt * 2.4), ks = 1 - Math.exp(-dt * 11);
    camS.mx += (mx - camS.mx) * km; camS.my += (my - camS.my) * km;
    camS.x += (hx + camS.mx - camS.x) * ks; camS.y += (hy + camS.my - camS.y) * ks;
    cam.x = camS.x + sx; cam.y = camS.y + sy - camAlzada;
    // el empujón del golpe: la cámara cede un instante hacia donde pegó el héroe
    const pt = j.patada; if (pt) { const ed = (performance.now() - pt.t) / 140; if (ed >= 0 && ed < 1) { const q = (1 - ed) ** 2 * pt.k * acc.temblor; cam.x += pt.dx * q; cam.y += pt.dy * q; } }
  }
  // plano de llegada a la catedral: la primera vez que el héroe entra al camposanto o se acerca a la puerta, 3.5 s con la
  // fachada entera (el foco de siempre, sin zoom); se suelta antes si el héroe camina más de 2 casillas
  if (!camCine.on) planoLlegada(j, dt);
  // cámara de jefe: entre el héroe y el jefe, con el jefe entero debajo de su barra y el héroe arriba del HUD
  const jf = j.jefe, enPelea = !!jf && !jf.muerto && Math.hypot(jf.x - h.x, jf.y - h.y) < 16 && (foco.k <= 0 || foco.cede);
  camJefe += ((enPelea ? 1 : 0) - camJefe) * Math.min(1, dt * 1.8);
  if (camJefe > 0.002 && jf) {
    const q0 = cuadrosMonstruo(jf.def.sprite, 'quieto', 's')[0];
    // (jefes flojo, 18 dic: el alto del cuadro quieto mirando al sur se quedaba corto con los cuerpos del B que se alzan al atacar (la
    //  Madre: 139 quieta y 216 en la nana); ahora el más alto que se le vio en la pelea. `__camJefeVieja` lo de antes)
    const dcj = (jf as any).__dibCuerpo, altoVisto = !(window as any).__camJefeVieja && dcj ? ((jf as any).__altoMax = Math.max((jf as any).__altoMax ?? 0, dcj.alto ?? dcj.q.ay * dcj.esc)) : 0;
    // (acto 2 en 3D, 28 dic: el dibujo de antes mide menos que el cuerpo esculpido y la cola de la Reina quedaba bajo la barra. Lo que dibuja un guion (el gusano) dice su alto en puntos en `__alto3d`. `__camJefe3dVieja`)
    const c3 = (window as any).__camJefe3dVieja ? null : ((mundo3dDe(z)?.actores.get(jf) as any)?.c as { md?: { alto: number }; talla?: number } | undefined), alto3 = (window as any).__camJefe3dVieja ? 0 : Math.max((jf as any).__alto3d ?? 0, c3?.md ? c3.md.alto * METRO * (c3.talla ?? 1) * PUNTOS_ALTO * 1.08 : 0); (jf as any).__alto3 = alto3;
    const alto = dcj?.alto ? altoVisto : Math.max((q0?.ay ?? 120) * (jf.escala ?? 1), altoVisto, alto3); (jf as any).__altoCam = alto; // (main.ts lo mira para abrir la vista del teléfono)
    const bx = (jf.x - jf.y) * 16, by = (jf.x + jf.y) * 8, hx = (h.x - h.y) * 16, hy = (h.x + h.y) * 8, c0 = (H - ALTO_HUD / ZM) / 2;
    // (teléfono, 18 dic 2026, rama b3d-jefe4: la barra del jefe está en puntos de la interfaz y el resto en puntos del mundo; en el
    //  teléfono se pasa al mundo (ZM) y el héroe puede bajar hasta H - 112 en vez de H - 170: el héroe sigue sobre el cinturón y el jefe
    //  grande deja de quedar con la cabeza bajo la barra de arriba. Solo cuando las dos cosas no entran a la vez. `__camJefeVieja` lo de antes)
    const tac = E.tactil && !(window as any).__camJefeVieja;
    const pcZ = !tac && !(window as any).__camJefeVieja; // (23 dic: en la PC pasaba lo mismo con la vista Cerca (ZM 2: la barra contaba el doble y el héroe no podía bajar de H - 170 de 360) y en 1080 en Lejos la barra se comía la cabeza)
    const barra = (hud.jefe ? hud.jefe[1] + hud.jefe[3] : 70) / (tac || pcZ ? ZM : 1);
    // y de cámara: el jefe con los pies a (barra + alto + 16) como mínimo; el héroe nunca más abajo que H - 170 (H - 112 en el teléfono)
    // (el teléfono en pelea: con la vista abierta a ×1 los 112 del mundo dejaban al héroe detrás del cinturón; son 150 puntos de la interfaz: el aviso alrededor del héroe queda sobre el cinturón)
    // (la arcada, dic 2026: la Marca va al centro, sobre la reliquia; el héroe queda encima de su bloque, nunca detrás. `__marcaAlto` lo
    //  pone el HUD táctil: lo que sube el bloque de la Marca desde el borde, en puntos de la interfaz)
    //  Solo cuando el héroe cae sobre la Marca en la pantalla (la cámara va al medio entre los dos: con el jefe a un lado el héroe queda
    //  corrido y puede bajar como antes); se funde en 30 puntos para que la cámara no salte)
    const bajo0 = (window as any).__movilPeleaViejo || Math.min(innerWidth, innerHeight) >= 500 ? 112 : Math.max(112, 150 / ZM), mA = (window as any).__marcaAlto ?? 0;
    const kMarca = mA > 0 ? Math.max(0, Math.min(1, (((window as any).__marcaAncho ?? 0) / 2 + 40 - Math.abs(((hx - bx) / 2) * ZM)) / 30)) : 0;
    const bajoTac = Math.max(bajo0, bajo0 + ((mA + 6) / ZM - bajo0) * kMarca);
    const maxJefe = by + c0 - (barra + alto + 16), minHeroe = hy + c0 - (H - (tac ? bajoTac : pcZ ? (ALTO_HUD + 62) / ZM : 170));
    const yMedio = (hy + by) / 2 - H * 0.08;
    const ty = Math.max(minHeroe, Math.min(maxJefe, yMedio));
    const k = camJefe * camJefe * (3 - 2 * camJefe);
    cam.x += ((hx + bx) / 2 + sx - cam.x) * k; cam.y += (ty + sy - cam.y) * k;
  }
  if (foco.k > 0) { const k = foco.k * foco.k * (3 - 2 * foco.k), ce = foco.cede; cam.x += ((foco.x - foco.y) * 16 - (ce ? cam.x - sx : camS.x)) * k; cam.y += ((foco.x + foco.y) * 8 - 60 - (ce ? cam.y - sy : camS.y - camAlzada)) * k; }
  if (camCine.on) { cam.x = (camCine.x - camCine.y) * 16 + sx + MW / 2 - MW * camCine.fx; cam.y = (camCine.x + camCine.y) * 8 + sy - camCine.alt + (MH - ALTO_HUD / ZM) / 2 - MH * camCine.fy; }
  else panoramica(dt);
  // (pruebas, 7 dic: `__camFija = true` deja la cámara donde está; la usa t3100 con los poderes que mueven al héroe)
  { const w = window as any; if (w.__camFija) { if (!w.__camFijaXY) w.__camFijaXY = [cam.x, cam.y]; cam.x = w.__camFijaXY[0]; cam.y = w.__camFijaXY[1]; } else if (w.__camFijaXY) w.__camFijaXY = null; }
  for (const q of [(globalThis as any).__inv3d, (globalThis as any).__hab3d, (globalThis as any).__per3d, (globalThis as any).__trato3d]) if (q) { if (q.tapa()) { picksAnt = picks; picks = []; return; } cam.x += q.corre(); } // (el inventario en 3D: en el teléfono tapa el mundo y no se dibuja; en PC la cámara se corre para que el héroe quede en lo que se ve)
  (globalThis as any).__charla3d?.camara(cam, MW, MH); // (al hablar, los dos quedan arriba de la losa: mundo3d/charla3d.ts)
  { const M = mundo3dDe(z); if (M) { mundoEn3D(M, j, dt, tiempo); return; } if (relieve3d.alto) relieve3d.alto = relieve3d.pisar = relieve3d.lente = null; } // (acto 1 en 3D)
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  picksAnt = picks; picks = []; vivasMonstruo = 0; finasMonstruo = 0;
  prepararFuegos(j, dt, aPant, W, H); zonaPolvo = j.zona; fijarJuegoFx(j); moverLlamas(dt); moverCoronas(dt); moverAire(dt); moverChoques(dt); moverRestos(dt); moverCintas(dt); moverImpactos(dt); moverReventones(dt); moverHielo(dt); moverNuevos(j, dt); seguirSuelo(j, dt); seguirPoderes(j); seguirPresencias(j); seguirCuerpoBuff(j); dtCuadro = dt; heroeDibujo = j.heroe; medirNecesidad(j); claridadPfx(j.zona.oscuridad);
  if (z.id === 'a7_jardin') armarEscaleraViva(tiempo);
  colorBruma = '96,100,108'; anclasCuadro = []; gloriaEn = null; esAncla = new Set(z.salidas.flatMap((sa) => sa.piezas ?? []));
  recolectar(j, tiempo, aPant, W, H);
  // explorar
  const btx = Math.floor(h.x / 5), bty = Math.floor(h.y / 5);
  // (a campo abierto se ve lejos: el radio cubre la pantalla, unas 30 casillas. Con 18 el mundo era una isla alumbrada
  //  en medio de una pantalla negra. Bajo tierra se sigue descubriendo de a poco: 22 casillas)
  // (bajo tierra 29 casillas desde las salas grandes de la oleada 1 de mundos: con 22 una sala de 35 no se abría entera al entrar)
  const rv = (window as any).__rv ?? (z.tipo === 'mazmorra' ? 34 : 38);
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = btx + dx, Y = bty + dy; if (X >= 0 && Y >= 0 && X < z.tw && Y < z.th && dx * dx + dy * dy <= rv) z.explorado[Y * z.tw + X] = 1; }
  // a cielo abierto se ve lo que entra en pantalla, sea del tamaño que sea: en una pantalla grande (1920 de ancho en Lejos)
  // el círculo de seis baldosas dejaba los costados negros, como piso que no existía, hasta caminar hasta allá
  if (z.tipo !== 'mazmorra' && rv >= 38) {
    const A = Math.ceil(W / 2 / 80) + 1, B = Math.ceil(H / 2 / 40) + 1;
    for (let u = -A; u <= A; u++) for (let v = -B; v <= B; v++) {
      if ((u + v) & 1) continue;
      const dx = (u + v) / 2, dy = (v - u) / 2, X = btx + dx, Y = bty + dy;
      if (X >= 0 && Y >= 0 && X < z.tw && Y < z.th) z.explorado[Y * z.tw + X] = 1;
    }
  }
  // pisos visibles
  const f25 = Math.floor(tiempo * 25);
  const [wx0] = aMundo(0, 0), [, wy0] = aMundo(W, 0), [wx1] = aMundo(W, H), [, wy1] = aMundo(0, H);
  const bx0 = Math.max(0, Math.floor(wx0 / 5) - 1), bx1 = Math.min(z.tw - 1, Math.ceil(wx1 / 5) + 1);
  const by0 = Math.max(0, Math.floor(wy0 / 5) - 1), by1 = Math.min(z.th - 1, Math.ceil(wy1 / 5) + 1);
  gobernar(dt);
  tramo('piso');
  // el piso entero (baldosas, matiz, detalles, roca de las cavernas, suelo del relleno) se pinta una vez en trozos y se
  // copia: antes eran unas 400 llamadas por cuadro (y el doble con la luz avanzada). Ver trozosPiso.
  // (23 dic 2026: el piso vivo, suelo_vivo.ts: texturas esculpidas que se mezclan por alto, pintadas en su propio hilo. `__sueloViejo`)
  sangreCuadro(j); // (la sangre va adentro del piso, sangre_suelo.ts)
  const pisoVivo = dibujarSuelo(z, tiempo, ...aPant(0, 0));
  if (!pisoVivo && !trozosPiso(j, f25)) pintarPiso(ctx, z, aPant, bx0, bx1, by0, by1, Math.floor(f25 / 4), 0, 0, W, H);
  tramo('suelo');
  if (z.lluvia && z.tipo !== 'mazmorra' && !(window as any).__sinLluvia) { if (pisoVivo && LL.lluviaViva()) LL.lluviaSuelo(ctx, j, dt, aPant, W, H); else lluviaSuelo(j, dt, tiempo, aPant, aMundo); }
  CV.climaSuelo(ctx, j, dt, tiempo, aPant, W, H);
  if (!(window as any).__sinAmbiente) ambienteSuelo(j, dt, tiempo, aPant, bx0, bx1, by0, by1);
  // manchas
  for (const m of j.manchas) {
    if (pisoVivo && esDelPiso(m)) continue;
    const [px, py] = aPant(m.x, m.y); if (px < -60 || px > W + 60 || py < -40 || py > H + 40) continue;
    if (m.forma) { dibujarSangre(m, px, py); continue; }
    if (m.tipo !== 'sangre' && !(window as any).__sinMarcas) { dibujarMarca(ctx, m, px, py, j.t); continue; }
    ctx.save(); ctx.globalAlpha = m.tipo === 'quemado' ? 0.55 : 0.75; ctx.fillStyle = m.color;
    ctx.beginPath(); ctx.ellipse(px, py, m.r * 16, m.r * 8, 0, 0, Math.PI * 2); ctx.fill();
    if (m.tipo === 'sangre' && m.r > 0.5) { ctx.beginPath(); ctx.ellipse(px + m.r * 9, py + 3, m.r * 6, m.r * 3, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  // lo plano del piso de una cinemática (ui/director.ts: huellas en la nieve), con las manchas
  (j as any).sueloCine?.();
  // el piso que sigue ardiendo después de los poderes de fuego
  // (el piso que arde ya no se pinta acá, debajo de todo: va en el orden del mundo, ver itemsSuelo)
  // aviso del aliento: el cono se enciende en el piso antes de soplar (para poder salir de él)
  for (const m of j.monstruos) {
    const al = (m as any).aliento; if (!al || al.fase !== 'aviso' || m.muerto) continue;
    const k = Math.min(1, al.t / 0.6), R0 = al.conf.alcance;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath();
    const [x0, y0] = aPant(m.x, m.y); ctx.moveTo(x0, y0);
    for (let i = 0; i <= 12; i++) { const a = al.ang - Math.PI / 4 + (i / 12) * (Math.PI / 2); const [x, y] = aPant(m.x + Math.cos(a) * R0, m.y + Math.sin(a) * R0); ctx.lineTo(x, y); }
    // amarillo claro y borde marcado: sobre la lava de Ozmaren un naranja no se distingue
    ctx.closePath(); ctx.fillStyle = `rgba(255,210,110,${0.14 + 0.3 * k})`; ctx.fill();
    ctx.strokeStyle = `rgba(255,240,180,${0.5 + 0.5 * k})`; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
  }
  // aviso de las maniobras de los monstruos: círculo o carril en el piso que se llena hasta el momento del golpe
  for (const m of j.monstruos) {
    const mn = (m as any).man; if (!mn || m.muerto || mn.fase === 'recupera') continue;
    const enAire = mn.tipo === 'salto' && mn.fase === 'accion';
    if (mn.fase !== 'aviso' && !enAire) continue;
    const k = enAire ? 1 : Math.min(1, mn.t / mn.aviso), pulso = 0.5 + 0.5 * Math.sin(tiempo * 18);
    const rojo = `rgba(255,70,40,${0.1 + 0.22 * k})`, borde = `rgba(255,${150 - 70 * k},${90 - 50 * k},${0.55 + 0.4 * k * pulso})`;
    const disco = (cx: number, cy: number, r: number) => {
      ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; const [x, y] = aPant(cx + Math.cos(a) * r, cy + Math.sin(a) * r); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.closePath(); ctx.fillStyle = rojo; ctx.fill(); ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.stroke();
      // el relleno que crece marca cuánto falta
      ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2; const [x, y] = aPant(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.closePath(); ctx.fillStyle = `rgba(255,120,60,${0.16 + 0.14 * k})`; ctx.fill();
    };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (mn.tipo === 'embestida') {
      const w = m.radio + 0.45, L = mn.largo, c = Math.cos(mn.ang), sn = Math.sin(mn.ang), nx = -sn * w, ny = c * w;
      const P = (d: number, lado: number) => aPant(m.x + c * d + nx * lado, m.y + sn * d + ny * lado);
      const camino = (d1: number) => { ctx.beginPath(); const a = P(0, 1), b2 = P(d1, 1), c2 = P(d1 + w, 0), d2 = P(d1, -1), e2 = P(0, -1); ctx.moveTo(a[0], a[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.lineTo(e2[0], e2[1]); ctx.closePath(); };
      camino(L); ctx.fillStyle = rojo; ctx.fill(); ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.stroke();
      camino(L * k); ctx.fillStyle = `rgba(255,120,60,${0.16 + 0.14 * k})`; ctx.fill();
    } else if (mn.tipo === 'charcos') { for (const [x, y] of mn.puntos ?? []) disco(x, y, mn.radio); }
    else if (mn.tipo === 'abanico') {
      const R0 = (m.def.rango ?? 7), n = 7, ab = 0.2 * 3.4; ctx.beginPath(); const [x0, y0] = aPant(m.x, m.y); ctx.moveTo(x0, y0);
      for (let i = 0; i <= 12; i++) { const a = mn.ang - ab + (i / 12) * ab * 2; const [x, y] = aPant(m.x + Math.cos(a) * R0, m.y + Math.sin(a) * R0); ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fillStyle = `rgba(255,90,50,${0.06 + 0.14 * k})`; ctx.fill(); ctx.strokeStyle = borde; ctx.lineWidth = 1.5; ctx.stroke(); void n;
    } else disco(mn.x, mn.y, mn.radio);
    ctx.restore();
  }
  tramo('lista');
  // lista de cosas a ordenar (t: de qué es, para el medidor F3)
  type Item = { lisa?: ItemJ['lisa']; cj?: ItemJ['cj'] } & { prof: number; draw: () => void; t?: string; o?: object; q?: Cuadro; fa?: number; fb?: number; fy?: number; fy0?: number; px?: number; py?: number; ax?: number; ay?: number; banda?: boolean; caja?: Caja; que?: string; mo?: string };
  energiaSuelo(ctx, j, aPant);
  let items: Item[] = [];
  const cerca = (x: number, y: number, m = 3) => { const [px, py] = aPant(x, y); return px > -220 * m / 3 && px < W + 220 && py > -60 && py < H + 320; };
  // quién puede apartar el pasto: el héroe y los monstruos vivos que están cerca
  const pisan: Ent[] = [h]; for (const m of j.monstruos) if (!m.muerto && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 22) pisan.push(m);
  // (7 dic) las cajas en pantalla de los cuerpos (héroe, monstruos y muertos, gente, Thor, invocados): solo la pieza que tiene uno
  // cerca se parte en tiras (orden_piezas.ts); la que no, entera como siempre (cuesta 2 a 3 veces menos llamadas). `__tirasSiempre`
  const cajasCuerpos: number[] = [], profCuerpos: number[] = [];
  if (!(window as any).__tirasSiempre) for (const e of [h as Ent, ...j.monstruos, ...((j as any).npcs ?? []), ...vecinosDe(j)] as Ent[]) {
    const [sx, sy] = aPant(e.x, e.y); if (sx < -300 || sx > W + 300 || sy < -100 || sy > H + 500) continue;
    const alto = 150 * Math.max(1, (e as any).def?.escala ?? (e as any).escala ?? 1);
    cajasCuerpos.push(sx - 40, sy - alto, sx + 40, sy + 16); profCuerpos.push(e === h ? profHeroe(j, h) : e.x + e.y, sx);
  }
  /** (lo que ocupa un cuerpo con su arma y su brillo; de un jefe no se sabe: null) */
  const cajaEnt = (e: Ent): Item['cj'] => { if ((e as any).def?.jefe || (e as any).jefe3d || e === (j as any).jefe) return undefined; const [sx, sy] = aPant(e.x, e.y), k = Math.max(1, (e as any).def?.escala ?? (e as any).escala ?? 1); return [sx - 40 * k - 40, sy - 150 * k - 44, sx + 40 * k + 40, sy + 44]; };
  cajasPoder(cajasCuerpos, aPant, W, H); // (25 dic: y los poderes: la estatua con un fuego al lado también va en tiras, bajo_lo_alto.ts)
  const fViento = (window as any).__sinViento ? 0 : z.tipo === 'mazmorra' ? 0.25 : z.lluvia ? 1.9 : 1;
  let nMecen = 0, nDoblan = 0;
  const juntas = !(window as any).__tirasSueltas && !(window as any).__mideCajas; if (juntas) empezarTiras(ctx);
  // (el número con que se ordena el héroe contra lo grande, profHeroe; con él se decide también qué pieza le abre la ventana)
  const hp = (window as any).__heroProfFijo ? h.x + h.y : profHeroe(j, h);
  // objetos del mapa
  const rioVivo = pisoVivo && !(window as any).__aguaVieja, lavaV = rioVivo && lavaViva(z);
  const asoma = (o: { id: string; v: string; cx: number; cy: number }) => { if ((window as any).__altosPorPie) return false; const q = objetoMeta(o.id, o.v)?.f?.[0]; if (!q || q.ay <= 320) return false; const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); return px - q.ax < W && px - q.ax + q.w > 0 && py - q.ay < H && py - q.ay + q.h > 0; };
  let nCerca = 0; const profMuros = (window as any).__ordenSinMuros ? null : ordenZona(z);
  for (const o of (window as any).__sinCubetas ? z.objetos : objetosVisibles(z)) {
    if (!cerca(o.cx + 0.5, o.cy + 0.5, 4) && !asoma(o)) continue; // (25 dic: lo alto cuenta por su dibujo, no por su pie)
    if (o.id === 'muro_esquina' && (window as any).__sinEsquinas) continue; // (las esquinas de muro, para comparar)
    if (o.id === 'muro_pilar' && (window as any).__pilaresOcultos) continue;
    if (esMisterio(o.id)) continue; // (ojos, nieblas y nubes vivas: render/misterio_vivo.ts)
    if (pisoVivo && sangreViva() && esSangreFija(o.id, o.v)) continue; // (los charcos, rastros y huellas secos los pinta el piso)
    nCerca++;
    if (pisoVivo && (o.id === 'par_charco_suelo' ? rioVivo : o.id === 'par_decal' && /^(musgo|grava|piedras|pasto)/.test(o.v)) && !(window as any).__calcosViejos) continue; // (las manchas que se le pegaban al piso de antes: el de ahora trae su musgo, su grava y sus charcos)
    if (pisoVivo && o.id === 'sendero_paso' && !/piedras/.test(o.v) && senderoVivo(z)) continue; // (el sendero va adentro del piso: suelo_datos.ts, `__senderoPegado`)
    if (rioVivo && o.id === 'par_arroyo') continue; // (el arroyo lo pinta el piso, agua_pintor.ts, y el puente va sin su pedazo de agua)
    // (la lava también: el río, las charcas y lo que hay adentro, que va aparte; lava_pintor.ts, `__lavaVieja`)
    const seco = lavaV && o.id.startsWith('inf2_') ? LAVA_SECA[o.id] : undefined; if (seco === '' || (seco && o.id === 'inf2_charca_lava' && !/^(isla|craneos)/.test(o.v))) continue;
    const resp = (o.id === 'inf2_columna_fuego' || o.id === 'inf2_geiser') && esRespiradero(o) && !!objetoMeta('inf2_respiradero', o.v)?.f.length; // (el cráter horneado y el fuego vivo encima: respiraderos.ts)
    const idM = rioVivo && o.id === 'par_puente' ? 'par_puente_seco' : resp ? 'inf2_respiradero' : seco ?? o.id, meta = objetoMeta(idM, o.v); if (!meta || !meta.f.length) continue;
    let q = meta.caras ? caraDe(meta, o, z.id, Math.floor(f25 / meta.t)) : meta.f[Math.floor(f25 / meta.t) % meta.f.length];
    // cofres que se abren: la animación se toca una vez y queda abierto
    if (o.v.startsWith('abriendo') && o.dato?.abre !== undefined) {
      const i = Math.floor(((j.t - o.dato.abre) * 25) / meta.t);
      if (i >= meta.f.length) o.v = o.v.endsWith('_y') ? 'abierto_y' : 'abierto';
      q = meta.f[Math.min(meta.f.length - 1, i)];
    }
    const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5);
    // fuego de Doom vivo: el gemelo sin llama y el fuego encima
    const vivos = vivosDe(o), sprApag = !vivos && kitApagado(j, o) ? spriteSinLlama(o) : null, gem = vivos?.[0].s.sprite ? objetoMeta(vivos[0].s.sprite, o.v) : sprApag ? objetoMeta(sprApag, o.v) : null; // (sprApag: el brasero que apagó el jefe, su gemelo sin llama)
    if ((vivos || sprApag) && gem?.f.length) q = gem.f[0]; if (vivos) q = brasaFria(q, vivos[0]); if (esHuella(o)) q = cuadroHuella(o, q, z);
    // (un objeto grande que se pisa por dentro, como el círculo de piedras o una fosa, se ordena por su borde de atrás: por
    // su centro, el que entraba quedaba dibujado detrás de la losa entera)
    // (el río es agua: va como suelo y nunca tapa a nadie)
    const prof = meta.plano || o.id === 'par_arroyo' || o.id === 'inf2_rio_lava' ? -1e6 + o.cx + o.cy : pisable(j.zona, o) ? o.cx + o.cy - (o.hw + o.hh) / 2 + 1 : profMuros?.get(o) ?? o.cx + o.cy + (o.hw + o.hh) / 2 - 1; // (profMuros: el número que cumple con los muros que la tapan y los que tapa, orden_muros.ts)
    const som = sombraQuieta(o); if (som) anotarQuieta(som, px, py, (o as any).alfaCine ?? 1); // (la sombra de lo grande, en la capa del piso)
    // (la Fragua de Ozmaren: el fuego de los hombros va vivo, justo después de la pieza que lo sostiene, y el humo del cráter justo antes)
    if (o.id === 'mon_fragua_medio' && fraguaViva()) items.push({ prof: o.cx + o.cy - 46, t: 'objetos', draw: () => { const ka = (o as any).alfaCine ?? 1; if (ka > 0.01 && px > -420 && px < W + 420 && py > -40 && py < H + 960) humoFragua(ctx, px, py, tiempo, ka); } }, { prof: prof + 0.03, t: 'objetos', draw: () => { const ka = (o as any).alfaCine ?? 1; if (ka > 0.01 && px > -420 && px < W + 420 && py > -40 && py < H + 860) dibujarFragua(ctx, px, py, tiempo, cielo.frio, ka); } });
    // (la Escalera al Trono: la gloria detrás de la pieza del medio y el haz entre ella y las losas que le pasan por delante, `mon_escalera_frente`)
    if (o.id === 'mon_escalera_medio' && escaleraViva() && px > -420 && px < W + 420 && py > -40 && py < H + 1300) { const ka = (o as any).alfaCine ?? 1; gloriaEn = ka > 0.01 ? [px, py, ka] : null; if (ka > 0.01) items.push({ prof: o.cx + o.cy - 46, t: 'objetos', draw: () => gloriaEscalera(ctx, px, py, tiempo, ka) }, // (antes que todas las tiras de la obra, también las de `atras`, que lleva la punta del halo)
      { prof: prof + 0.03, t: 'objetos', draw: () => hazEscalera(ctx, px, py, tiempo, ka) }); }
    // (el pilar de una esquina, `pilaresMuro` en zona.ts: después de la franja que le sigue; el de una punta de atrás, su mitad de adentro va antes que el muro, que sale de él)
    if (o.id === 'muro_pilar') {
      if (px - q.ax > W || px - q.ax + q.w < 0 || py - q.ay > H || py - q.ay + q.h < 0) continue; const p0 = o.cx + o.cy, X0 = px, Y0 = py, qp = q, corte = o.capa === 'pilar_y' ? q.ax - 5 : o.capa === 'pilar_x' ? q.ax + 5 : -1, sub = (a: number, b: number) => ({ ...qp, x: qp.x + a, w: b - a, ax: qp.ax - a }) as Cuadro, [hxp, hyp] = aPant(h.x, h.y);
      const pinta = (r: Cuadro, prof: number) => items.push({ prof, t: 'objetos', draw: () => { const tapa = prof > hp && hxp > X0 - r.ax - 6 && hxp < X0 - r.ax + r.w + 6 && hyp - 30 > Y0 - r.ay && hyp - 20 < Y0; const kR = (window as any).__alfaViejo ? 0 : aperturaRecorte(o, tapa, tiempo), rec = kR > 0.01 ? piezaRecortada(r, null, X0, Y0, hxp, hyp - ALTO_PECHO, kR) : null; if (rec) { ctx.drawImage(rec, 0, 0, r.w, r.h, Math.round(X0 - r.ax), Math.round(Y0 - r.ay), r.w, r.h); if (!(window as any).__ventanaMedia) relieveRecortado(ctx, r, [0, 0, r.w, r.h], X0, Y0, hxp, hyp - ALTO_PECHO, kR); } else dibujar(ctx, r, X0, Y0); } });
      if (corte < 0) pinta(q, p0 + 0.92); else if (o.capa === 'pilar_y') { pinta(sub(0, corte), p0 - 0.15); pinta(sub(corte, q.w), p0 + 0.92); } else { pinta(sub(corte, q.w), p0 - 0.15); pinta(sub(0, corte), p0 + 0.92); } continue;
    }
    const alto = q.ay;
    // lo que es hoja o tela se mece con el viento (un cizallado desde el pie), y el pasto se aparta de quien lo pisa
    let ciz = 0;
    const fo = flagsObj(o), cuelga = fo.cuelga, meceMas = fo.meceMas;
    // lo que cuelga se hamaca siempre un poco (también bajo techo): un péndulo lento, cada uno a su ritmo
    if (cuelga) { ciz = Math.sin(tiempo * 1.1 + o.cx * 1.7 + o.cy * 0.9) * 0.035 + Math.sin(tiempo * 2.3 + o.cx) * 0.012 * (0.4 + fViento); nMecen++; }
    else if ((fo.mece || meceMas) && (fViento || meceMas)) {
      const blanda = fo.blanda || (meceMas && alto < 46), amp = (blanda ? 0.05 : alto > 150 ? 0.011 : 0.028) * (meceMas && !fViento ? 0.35 : 1), fViento2 = Math.max(fViento, meceMas ? 0.35 : 0);
      // ráfagas: una ola lenta que recorre el mapa y, encima, el temblor propio de cada planta
      const raf = 0.55 + 0.45 * Math.sin(tiempo * 0.5 - (o.cx + o.cy) * 0.11);
      ciz = (Math.sin(tiempo * 1.5 + o.cx * 0.7 + o.cy * 0.45) + 0.45 * Math.sin(tiempo * 3.3 + o.cx * 1.3)) * amp * raf * fViento2 + amp * 0.6 * raf * fViento2;
      nMecen++;
      if (blanda) for (const e of pisan) {
        const dx = o.cx + 0.5 - e.x, dy = o.cy + 0.5 - e.y, d2 = dx * dx + dy * dy; if (d2 > 1.7) continue;
        ciz -= (dx - dy >= 0 ? 1 : -1) * 0.42 * (1 - d2 / 1.7); nDoblan++;
      }
    }
    // lo largo (un muro de 5 x 1, una empalizada, un sarcófago de 3) va en franjas de una celda, cada una con la profundidad
    // de su celda: así lo que está delante de la punta de atrás de un muro ya no queda debajo de él. Antes el muro entero
    // iba con la profundidad de su punta de adelante y se pintaba encima de los cofres, jergones, braseros y velas pegados
    // a su cara (Rick, 21 nov 2026: "cofres y otros assets como debajo de las paredes"). `__murosEnteros` vuelve a lo de antes
    // (7 dic) las anclas de las salidas (el monumento, la catedral), lo que se mece y lo que arde también van en tiras por diagonal:
    // enteros, su punta de adelante tapaba al que pasaba por el costado. El ancla sigue recortando la niebla con su cuadro entero
    // (anclasCuadro), lo que se mece se cizalla tira por tira con el mismo giro y el fuego va encima con el número de la pieza
    // entera. `__anclaEntera`, `__meceEntera` y `__fuegoEntero` lo de antes
    const W_ = window as any, ancla = esAncla.has(o), arde = !!(vivos || (meta.luz && ES_FUEGO.test(o.id)));
    // (¿hay un cuerpo cerca en pantalla? con un margen y medio segundo de más, para que no cambie cuadro a cuadro)
    let cerca2 = !!W_.__tirasSiempre;
    if (!cerca2) { const x0 = px - q.ax - 48, y0 = py - q.ay - 48, x1 = px - q.ax + q.w + 48, y1 = py - q.ay + q.h + 48;
      for (let i = 0; i < cajasCuerpos.length; i += 4) if (cajasCuerpos[i] < x1 && cajasCuerpos[i + 2] > x0 && cajasCuerpos[i + 1] < y1 && cajasCuerpos[i + 3] > y0) { cerca2 = true; break; }
      if (cerca2) (o as any)._cercaT = tiempo + 0.6; else if ((o as any)._cercaT > tiempo) cerca2 = true; }
    const noParte = !!(!cerca2 || cuelga || (ciz && W_.__meceEntera) || (arde && W_.__fuegoEntero) || (ancla && W_.__anclaEntera) || o.dato?.abre !== undefined || pisable(z, o));
    // (las franjas son de una celda de grueso: lo largo y grueso, como un macizo de 9 x 3 o una casa alargada, va en tiras por diagonal)
    let tiras: { a: number; b: number; prof: number; y1?: number }[] | null = franjasDe(o, meta.plano, q, prof, (noParte && cerca2) || cuelga || o.dato?.abre !== undefined || pisable(z, o) || ancla || !!ciz || arde || (cerca2 && Math.min(o.hw, o.hh) >= 2 && !W_.__piezasEnteras && !W_.__franjaGruesa));
    let suelo: { a: number; b: number; y0: number }[] = [];
    let corteP: Franja[] | null = null; // (dónde termina cada columna de la pieza y empieza su piso, juntar_tiras.ts)
    let partida = false, claveS: string | undefined; const deGem = (vivos || sprApag) && !!gem?.f.length, nCara = () => { const n = meta.caras && !deGem && !W_.__unaCara && !W_.__carasSinDatos ? meta.caras.indexOf(q) : -1; return n < 0 ? -1 : n - (n % (meta.cn ?? 1)); };
    // (25 dic: cada cara de un cadáver con sus datos, iban todas con los de la primera; y lo que se dibuja con otra pieza, el puente sin su agua, con los de esa)
    const claveSuelo = () => { if (claveS !== undefined) return claveS; const n = nCara(); return (claveS = (deGem ? (vivos ? vivos[0].s.sprite! : sprApag) : W_.__carasSinDatos ? o.id : idM) + '|' + o.v + (n >= 0 ? '~' + n : '')); };
    // (el cuadro del que son esos datos: el primero de la pieza o de su cara. Los demás se corren, `correrPartes`; `__cuadroSinCorrer` lo de antes)
    const cuadro0 = (): Cuadro => { if (W_.__cuadroSinCorrer) return q; if (deGem) return gem!.f[0]; const n = nCara(); return n >= 0 ? meta.caras![n] : meta.f.length > 1 && meta.f.includes(q) ? meta.f[0] : q; };
    // (7 dic) lo de abajo de cada franja de un muro (la sombra horneada, el pie) va con lo plano del piso
    // (la columna [a, b) del cuadro, ¿pisa la caja de un cuerpo? solo eso va partido: lo demás, como antes. `__tirasTodas` lo parte todo)
    // (las filas del cuadro, en la columna [a, b), que pisan las cajas de los cuerpos: con un margen de 8)
    let cajasP = cajasCuerpos; // (las que parten esta pieza: todas, salvo en una obra con luz viva, `cajasQueParten`)
    const filasCuerpo = (a: number, b: number): number => { const x0 = px - q.ax + a, x1 = px - q.ax + b, y0 = py - q.ay; let f0 = Infinity, f1 = -Infinity; for (let i = 0; i < cajasP.length; i += 4) if (cajasP[i] < x1 && cajasP[i + 2] > x0) { f0 = Math.min(f0, cajasP[i + 1] - y0 - 8); f1 = Math.max(f1, cajasP[i + 3] - y0 + 8); } return f1 > f0 ? Math.max(0, Math.floor(f0)) * 8192 + Math.max(0, Math.min(q.h, Math.ceil(f1))) : -1; };
    const toca = (a: number, b: number) => { const x0 = px - q.ax + a, x1 = px - q.ax + b, y0 = py - q.ay, y1 = y0 + q.h; for (let i = 0; i < cajasP.length; i += 4) if (cajasP[i] < x1 && cajasP[i + 2] > x0 && cajasP[i + 1] < y1 && cajasP[i + 3] > y0) return true; return false; };
    if (tiras && cerca2 && !W_.__piezasEnteras) {
      let k = ''; for (const t of tiras) k += W_.__tirasTodas || toca(t.a, t.b) ? '1' : '0';
      const fm = (o as any)._franjas;
      if (fm && fm.k === k && fm.q === q) { tiras = fm.tiras; suelo = fm.suelo; }
      else if (k.includes('1')) { const t0 = tiras, vivas = t0.filter((_, i) => k[i] === '1'), cf = cortarFranjas(vivas, q, colsSuelo(claveSuelo()), cuadro0()); tiras = [...t0.filter((_, i) => k[i] !== '1'), ...cf.tiras]; suelo = cf.suelo; (o as any)._franjas = { k, q, tiras, suelo, pb: corteDe(cortarFranjas(t0, q, colsSuelo(claveSuelo()), cuadro0()), q.w, q.h) }; }
      corteP = (o as any)._franjas?.k === k ? (o as any)._franjas.pb : null;
    }
    // (7 dic) lo demás de dos celdas o más va en tiras por diagonal y su piso horneado con lo plano (orden_piezas.ts): ni lo plano
    // ni lo alto de una pieza tapa a quien no está detrás de verdad. `__piezasEnteras` lo de antes
    (o as any)._tiras = false;
    if (!tiras && !noParte && !meta.plano && prof > -1e5 && !W_.__piezasEnteras) {
      // (calculado una vez por pieza y cuadro de su dibujo)
      const sinC = !!W_.__sinCapas, listo = ordenListo();
      const q0 = cuadro0(); let pc = (o as any)._partes; if (!pc || pc.q0 !== q0 || pc.cx !== o.cx || pc.cy !== o.cy || pc.sinC !== sinC || pc.listo !== listo) { pc = { q0, q: null, cx: o.cx, cy: o.cy, sinC, listo, base: partesPieza(o, q0, colsSuelo(claveSuelo()), sinC ? null : capasDe(claveSuelo())) }; (o as any)._partes = pc; }
      if (pc.q !== q) { pc.q = q; pc.pp = pc.base && correrPartes(pc.base, q0, q); pc.memo = {}; }
      const pp0 = pc.pp; if (pp0 && ancla && /^mon_(escalera|fragua)_/.test(o.id) && !W_.__tirasDeMas) cajasP = cajasQueParten(pp0, q, cajasCuerpos, (i) => (i * 2 < profCuerpos.length ? profCuerpos[i * 2] : o.cx + o.cy + (cajasCuerpos[i * 4 + 3] - py) / 8), px - q.ax, py - q.ay);
      const pp = pp0 && !W_.__tirasTodas ? soloDondeHayCuerpo(pp0, q, prof, toca, pc.memo, filasCuerpo) : pp0;
      if (pp) {
        tiras = pp.tiras; suelo = pp.suelo; (o as any)._tiras = true; partida = true;
        if (pp0) corteP = (pp0 as any).pb ??= corteDe(pp0, q.w, q.h);
        if (ancla) anclasCuadro.push({ q, br: q.ay > 200 && !monumentoPieza(o.id) ? conBruma(q, colorBruma) : null, px, py });
      }
    }
    // (25 dic 2026) el piso horneado de la pieza (su sombra, su pie) iba al fondo de todo solo en las tiras que toca un cuerpo; en las demás seguía con la pieza, encima
    // de la piedra vecina: entre unas y otras quedaba una raya vertical de sombra que caminaba con el héroe. Ahora espera lo mismo que la pieza entera, salvo que haya
    // un cuerpo de por medio: entonces va justo debajo de él. Con un poder ardiendo ahí sigue al fondo. `__pisoAlFondo` lo de antes
    const profPiso = (r: { a: number; b: number; y0: number }): number => {
      const fondo = -1e6 + o.cx + o.cy; if (!partida || W_.__pisoAlFondo) return fondo; const x0 = px - q.ax + r.a, x1 = px - q.ax + r.b, y0 = py - q.ay + r.y0, y1 = py - q.ay + q.h; let m = prof;
      for (let i = 0; i < cajasCuerpos.length; i += 4) {
        // (la caja con que se parte la pieza es ancha a propósito, 40 a cada lado: acá cuenta el cuerpo de verdad, unos 24 por su tamaño)
        const cuerpo = i / 2 < profCuerpos.length, alto2 = cajasCuerpos[i + 3] - 16 - cajasCuerpos[i + 1], mx = cuerpo ? 40 - 24 * (alto2 / 150) : 0;
        if (cajasCuerpos[i] + mx < x1 && cajasCuerpos[i + 2] - mx > x0 && cajasCuerpos[i + 1] + (cuerpo ? alto2 * 0.25 : 0) < y1 && cajasCuerpos[i + 3] - (cuerpo ? 6 : 0) > y0) { if (!cuerpo) return fondo; m = Math.min(m, profCuerpos[i / 2] - 0.05); }
      }
      return m;
    };
    if (tiras && suelo.length) for (let i0 = 0; i0 < suelo.length; ) { const pr = profPiso(suelo[i0]); let i1 = i0 + 1; while (i1 < suelo.length && profPiso(suelo[i1]) === pr) i1++; const sl = i0 === 0 && i1 === suelo.length ? suelo : suelo.slice(i0, i1); i0 = i1; items.push({ prof: pr, t: 'objetos', draw: () => {
      if (px - q.ax > W || px - q.ax + q.w < 0 || py - q.ay > H || py - q.ay + q.h < 0) return;
      const a0 = ctx.globalAlpha; if ((o as any).alfaCine !== undefined) { if ((o as any).alfaCine <= 0.004) return; ctx.globalAlpha = (o as any).alfaCine; }
      if (!pintaPiso(ctx, q, px, py, sl, corteP)) for (const r of sl) dibujar(ctx, { ...q, x: q.x + r.a, w: r.b - r.a, ax: q.ax - r.a, y: q.y + r.y0, h: q.h - r.y0, ay: q.ay - r.y0 } as Cuadro, px, py);
      ctx.globalAlpha = a0;
    }, cj: [px - q.ax + sl[0].a, py - q.ay + sl.reduce((m, r) => Math.min(m, r.y0), q.h), px - q.ax + sl[sl.length - 1].b, py - q.ay + q.h] }); }
    // el fuego de lo que arde, encima de la pieza partida, con el número de la pieza entera
    if (tiras && arde) items.push({ cj: [px - q.ax - 60, py - q.ay - 160, px - q.ax + q.w + 60, py - q.ay + q.h + 20], prof: vivos ? (o.hw * o.hh <= 12 ? tiras.reduce((m, t) => Math.max(m, t.prof), prof) : prof) + 0.004 : prof, t: 'objetos', draw: () => { // (un pelo después de su última tira: las lenguas de adelante van sobre su leña)
      if (px - q.ax > W || px - q.ax + q.w < 0 || py - q.ay > H || py - q.ay + q.h < 0) return;
      const alfa = (o as any).alfaCine ?? 1; if (alfa <= 0.004) return;
      if (resp) dibujarRespiradero(ctx, o, px, py, tiempo, alfa * (1 - cielo.frio)); else if (vivos && (gem?.f.length || !vivos[0].s.sprite)) { if (imagenViva(q)) dibujarVivos(ctx, vivos, px, py, alfa); }
      else if (meta.luz && !tieneFuegoDoom(o) && ES_FUEGO.test(o.id) && !/^(arma_|mis_)/.test(o.id) && !/apagad/.test(o.v)) fuegoMundo(ctx, px, py - meta.luz[2] * 1.1, Math.max(0.3, Math.min(1.3, meta.luz[0] / 160)), tiempo, cam.x, cam.y, o.cx + o.cy);
    } });
    if (tiras) {
      let alfa = 1, cubre = false;
      const [hx, hy] = aPant(h.x, h.y);
      if (alto > 60) {
        const lx = hx - (px - q.ax);
        const t = tiras.find((f) => lx >= f.a && lx < f.b && f.prof > hp);
        if (t && hy - 30 > py - q.ay && hy - 30 < py - q.ay + q.h * 0.85 && opacoSobre(q, lx, hy - (py - q.ay))) cubre = true;
      }
      // (entrega 6) con el héroe detrás se abre una ventana a su alrededor en las franjas que están delante de él (ver recorte.ts)
      const viejo = (window as any).__alfaViejo, kRec = viejo ? 0 : aperturaRecorte(o, cubre, tiempo);
      if (viejo && cubre) alfa = 0.45;
      // (las películas funden una pieza con otra: la escalera que se apaga en el acto 7)
      if ((o as any).alfaCine !== undefined) { alfa *= (o as any).alfaCine; if (alfa <= 0.004) continue; }
      let recCv: HTMLCanvasElement | null | undefined;
      const brL = q.ay > 200 && !monumentoPieza(o.id) ? conBruma(q, colorBruma) : null, lisa: Item['lisa'] = alfa === 1 && !ciz && kRec <= 0.01 && !!q.img ? { br: brL, rel: !brL || conRel(brL), pb: corteP } : undefined;
      const seVe = px - q.ax < W && px - q.ax + q.w > 0 && py - q.ay < H && py - q.ay + q.h > 0;
      for (const t of tiras as { a: number; b: number; prof: number; y1?: number; y0?: number; capa?: boolean }[]) {
        // (y0: un tramo de lo de atrás de la tira, con su número, t3202; bajoLoAlto lo mira como una pieza más, con sus filas y su número)
        if (lisa && seVe && juntas) { const ty = t.y0 ?? 0; items.push({ lisa, prof: t.prof, t: 'objetos', o, q, px, py, fa: t.a, fb: t.b, fy: (t.y1 ?? q.h) - ty, fy0: ty, draw: dibGrupo }); continue; } // (27 dic: las que no llevan nada propio las pinta juntar_tiras.ts)
        const ty = t.y0 ?? 0, th = (t.y1 ?? q.h) - ty, sub = { ...q, x: q.x + t.a, w: t.b - t.a, ax: q.ax - t.a, y: q.y + ty, ay: q.ay - ty, h: th } as Cuadro;
        items.push({ prof: t.prof, t: 'objetos', o, q, px, py, fa: t.a, fb: t.b, fy: th, fy0: ty, draw: () => {
          const x0 = px - sub.ax, mgc = Math.abs(ciz) * q.h + 2; if (x0 + sub.w + mgc < 0 || x0 - mgc > W || py - q.ay > H || py - q.ay + q.h < 0) return;
          if (alfa < 1) ctx.globalAlpha = alfa;
          // (lo que se mece, cada tira con el mismo cizallado desde el pie: juntas dan la pieza entera mecida)
          if (ciz) { ctx.save(); ctx.transform(1, 0, ciz, 1, -ciz * (py - Math.min(26, Math.round(alto * 0.22))), 0); }
          const br = q.ay > 200 && !monumentoPieza(o.id) ? conBruma(q, colorBruma) : null;
          // (una pieza en tiras abre la ventana entera en todas sus tiras: si no, el óvalo se cortaba a regla en el borde de una tira;
          //  las franjas de un muro siguen abriendo solo las de delante)
          if (kRec > 0.01 && (t.prof > hp || (partida && !W_.__ventanaPartida)) && hx + RX_REC > x0 && hx - RX_REC < x0 + sub.w) {
            if (recCv === undefined) recCv = piezaRecortada(q, br, px, py, hx, hy - ALTO_PECHO, kRec);
            if (recCv) { ctx.drawImage(recCv, t.a, ty, t.b - t.a, th, Math.round(px - q.ax) + t.a, Math.round(py - q.ay) + ty, t.b - t.a, th); if (conRel(br)) relieveRecortado(ctx, q, [t.a, ty, t.b - t.a, th], px, py, hx, hy - ALTO_PECHO, kRec); }
          } else if (br) { ctx.drawImage(br, t.a, ty, t.b - t.a, th, Math.round(px - q.ax) + t.a, Math.round(py - q.ay) + ty, t.b - t.a, th); if (conRel(br)) relieveDe(ctx, sub, px, py); } else dibujar(ctx, sub, px, py);
          if (ciz) ctx.restore();
          if (alfa < 1) ctx.globalAlpha = 1;
        } });
      }
    } else items.push({ cj: arde ? [px - q.ax - 60, py - q.ay - 160, px - q.ax + q.w + 60, py - q.ay + q.h + 20] : undefined, prof, t: 'objetos', o, q, px, py, draw: () => {
      // transparencia si tapa al héroe
      let alfa = 1, cubre = false;
      const [hx, hy] = aPant(h.x, h.y);
      if (alto > 60) {
        if (prof > hp && hx > px - q.ax && hx < px - q.ax + q.w && hy - 30 > py - q.ay && hy - 30 < py - q.ay + q.h * 0.85 && opacoSobre(q, hx - (px - q.ax), hy - (py - q.ay))) cubre = true;
      }
      // (entrega 6) antes la pieza entera bajaba a 0,45 y el hito quedaba como un fantasma: ahora solo se abre una ventana
      // alrededor del héroe (recorte.ts). `__alfaViejo` vuelve a lo de antes
      const viejo = (window as any).__alfaViejo, kRec = viejo ? 0 : aperturaRecorte(o, cubre, tiempo);
      if (viejo && cubre) alfa = 0.45;
      // (las películas funden una pieza con otra: la escalera que se apaga en el acto 7)
      if ((o as any).alfaCine !== undefined) { alfa *= (o as any).alfaCine; if (alfa <= 0.004) return; }
      // lo alto (más de 200 px sobre el ancla) lleva bruma de altura: perspectiva atmosférica
      const br = q.ay > 200 && !monumentoPieza(o.id) ? conBruma(q, colorBruma) : null;
      if (alfa < 1) ctx.globalAlpha = alfa;
      // (lo que cuelga gira desde su punto más alto; lo que está plantado, desde el pie)
      // lo plantado se mece de la franja del piso para arriba: la base, las raíces y la sombra horneada sobre el piso quedan
      // quietas (antes se cizallaba el cuadro entero y la sombra y el pie se corrían sobre el piso)
      const PISO_QUIETO = Math.min(26, Math.round(alto * 0.22));
      // (25 dic 2026) lo que está pegado arriba en el muro (la telaraña del rincón: su dibujo termina 60 puntos antes del piso) no tiene pie: se mecía
      // con el corte contado desde el piso, leía 42 filas más de las que mide y se traía un rectángulo de la pieza que tuviera debajo en la lámina (cabezas,
      // sangre, un arco). Cuelga de arriba. `__cuelgaBasura` lo de antes
      const pende = cuelga || (q.ay - q.h > 8 && !(window as any).__cuelgaBasura);
      // fuera de la pantalla no se pinta (con lo que se mece de margen): unas 300 llamadas menos en el páramo
      const mg = Math.abs(ciz) * q.h + 2, x0 = px - q.ax, y0 = py - q.ay;
      const rec = kRec > 0.01 && !(x0 + q.w + mg < 0 || x0 - mg > W || y0 > H || y0 + q.h < 0) ? piezaRecortada(q, br, px, py, hx, hy - ALTO_PECHO, kRec) : null;
      if (x0 + q.w + mg < 0 || x0 - mg > W || y0 > H || y0 + q.h < 0) { if (!camCine.on || atlasListo(q.atlas)) { /* (en una película lo que se va a ver lo pide el director, ui/director.ts: `pintaDe`) */ if (!q.img) precargar([q.atlas]); if (lab.on) { relDe(q.atlas + '_n'); relDe(q.atlas + '_h'); } } } // (que sigan bajando antes de entrar)
      else if (rec) {
        // la pieza con su ventana: lo que se mece, igual que abajo (el pie quieto y lo de arriba cizallado)
        const X = Math.round(px - q.ax), Y = Math.round(py - q.ay), corte = ciz && !pende && alto > PISO_QUIETO + 4 ? q.ay - PISO_QUIETO : 0;
        const media = (window as any).__ventanaMedia, relP = (y: number, h: number) => { if (!media && conRel(br)) relieveRecortado(ctx, q, [0, y, q.w, h], px, py, hx, hy - ALTO_PECHO, kRec); }; // (el relieve, con el mismo mecido que su dibujo)
        if (corte) { ctx.drawImage(rec, 0, corte, q.w, q.h - corte, X, Y + corte, q.w, q.h - corte); relP(corte, q.h - corte); }
        if (ciz) { ctx.save(); ctx.transform(1, 0, ciz, 1, -ciz * (pende ? py - q.ay : corte ? py - PISO_QUIETO : py), 0); }
        ctx.drawImage(rec, 0, 0, q.w, corte || q.h, X, Y, q.w, corte || q.h); relP(0, corte || q.h);
        if (ciz) ctx.restore();
        // (la pieza con bruma de altura no lleva relieve: sin ventana se pinta sin él. Antes la ventana se lo pintaba en el
        // rectángulo entero del cuadro y la luz del arma, con el héroe detrás de la catedral, encendía bloques de bordes duros
        // sobre la fachada y el piso de al lado. `__relieveVentana` vuelve a lo de antes)
        if (media && conRel(br)) relieveRecortado(ctx, q, [0, 0, q.w, q.h], px, py, hx, hy - ALTO_PECHO, kRec);
      }
      else if (ciz && !pende && !br && alto > PISO_QUIETO + 4) {
        const corte = q.ay - PISO_QUIETO; // fila del cuadro donde empieza lo quieto
        const abajo = { ...q, y: q.y + corte, h: q.h - corte, ay: q.ay - corte }, arriba = { ...q, h: corte };
        dibujar(ctx, abajo as Cuadro, px, py);
        ctx.save(); ctx.transform(1, 0, ciz, 1, -ciz * (py - PISO_QUIETO), 0); dibujar(ctx, arriba as Cuadro, px, py); ctx.restore();
      } else {
        if (ciz) { ctx.save(); ctx.transform(1, 0, ciz, 1, -ciz * (pende ? py - q.ay : py), 0); }
        if (br) { ctx.drawImage(br, Math.round(px - q.ax), Math.round(py - q.ay)); if (conRel(br)) relieveDe(ctx, q, px, py); } else dibujar(ctx, q, px, py);
        if (ciz) ctx.restore();
      }
      if (alfa < 1) ctx.globalAlpha = 1;
      // la losa de púas se delata un poco antes de saltar: las puntas de acero destellan de a una (`__puasMudas` lo apaga)
      if (o.id === 'trampa_puas' && o.v === 'abajo' && !(window as any).__puasMudas) ((window as any).__puasViejas ? brilloPuasViejo : brilloPuas)(ctx, px, py, tiempo, o.cx * 7 + o.cy * 13);
      // la luz del cofre que se abre va con el cofre en el orden de fondo: quien esté parado delante la tapa, no al revés
      if (o.dato?.abre !== undefined && j.t - o.dato.abre < 2.6 && /cofre/.test(o.id)) luzCofre(px, py, j.t - o.dato.abre, /ornado|noble|sarcofago|gg/.test(o.id) ? 1.25 : 1, /maldito/.test(o.id) ? '#b060ff' : '#ffc860');
      if (esAncla.has(o)) anclasCuadro.push({ q, br, px, py });
      // fuego vivo sobre fogatas, braseros, piras y antorchas
      if (esHuella(o) && !vivos) llamitas(ctx, o, px, py, tiempo);
      if (resp) dibujarRespiradero(ctx, o, px, py, tiempo, alfa * (1 - cielo.frio)); else if (vivos && (gem?.f.length || !vivos[0].s.sprite)) { if (imagenViva(q)) dibujarVivos(ctx, vivos, px, py, alfa); }
      else if (meta.luz && !tieneFuegoDoom(o) && ES_FUEGO.test(o.id) && !/^(arma_|mis_)/.test(o.id) && !/apagad/.test(o.v)) fuegoMundo(ctx, px, py - meta.luz[2] * 1.1, Math.max(0.3, Math.min(1.3, meta.luz[0] / 160)), tiempo, cam.x, cam.y, o.cx + o.cy);
    } });
    if (o.dato?.mision && (o.tag === 'pista' || o.tag === 'reliquia' || o.tag === 'altar' || o.tag === 'destino')) items.push({ prof: prof - 0.01, draw: () => haloMision(px, py, tiempo, o.tag === 'destino') });
    if (o.tag === 'pista' || o.tag === 'reliquia' || o.tag === 'altar' || o.tag === 'libro' || o.tag === 'cofre' || o.tag === 'santuario' || o.tag === 'pozo' || o.tag === 'baul' || o.tag === 'romper' || o.tag === 'volcar' || o.id === 'com_piedra_viaje') picks.push({ tipo: 'objeto', ref: o, x0: px - q.ax, y0: py - q.ay, x1: px - q.ax + q.w, y1: py - q.ay + q.h, prof });
    // los restos de una matanza se leen, pero solo desde el bulto del medio: la pieza entera es grande y se robaba los clics para caminar
    else if (o.tag === 'restos') { const w = Math.max(24, q.w * 0.5), hh = Math.max(20, q.h * 0.55), x0 = px - q.ax + (q.w - w) / 2, y0 = py - q.ay + q.h - hh - q.h * 0.1; picks.push({ tipo: 'objeto', ref: o, x0, y0, x1: x0 + w, y1: y0 + hh, prof }); }
    else if (o.tag === 'huella') picks.push({ tipo: 'objeto', ref: o, ...cajaHuella(q, px, py, E.tactil), prof }); // («La piedra boca abajo»: se lee como los restos)
  }
  (window as any).__viento = { mecen: nMecen, doblan: nDoblan, cerca: nCerca };
  // salidas (las puertas/escaleras ya están como objetos; aquí solo la zona de clic)
  // la zona de clic de una salida es chica y centrada: el umbral, no todo el borde (antes se robaba clics para caminar)
  // (los primeros 10 minutos: la caja del umbral es la del remolino, no un pedazo de suelo alrededor; `__umbralViejo` la de antes)
  { const uv = !!(window as any).__umbralViejo || !!(window as any).__primeros10Viejo, ax = uv ? 26 : 19, ar = uv ? 70 : 62, ab = uv ? 12 : 6;
    for (const s of z.salidas) { const [px, py] = aPant(...puntoSalida(z, s)); picks.push({ tipo: 'salida', ref: s, x0: px - ax, y0: py - ar, x1: px + ax, y1: py + ab, prof: s.cx + s.cy - 2 }); } }
  // botín en el suelo
  montonesDeBotin(j.suelo, dtCuadro);
  for (const s of j.suelo) {
    if (!cerca(s.x, s.y)) continue;
    const [px, py] = aPant(s.x, s.y);
    if (!(window as any).__caeJefe) items.push({ prof: s.x + s.y - 0.5, draw: () => dibujarBotinSuelo(s, px, py, tiempo) }); // (mientras cae el jefe de acto lo que soltó no se ve: sus columnas de luz le quemaban la muerte)
  }
  if (pisoVivo && sangreViva()) manchasMuro(z, j.t, ...aPant(0, 0), W, H, ctx, items); // (la sangre que dio contra una pared, sangre_muro.ts)
  // pedazos de cuerpo y reventones del kit de gore
  for (const gb of ((j as any).gibs ?? []) as any[]) {
    if (!cerca(gb.x, gb.y)) continue;
    const meta = objetoMeta(gb.id, gb.pal); if (!meta || !meta.f.length) continue;
    const [px, py] = aPant(gb.x, gb.y), q = meta.f[((Math.floor(gb.ang) % meta.f.length) + meta.f.length) % meta.f.length];
    const alfa = Math.min(1, (gb.vida - gb.t) / 3);
    items.push({ prof: gb.x + gb.y - (gb.z > 0 ? -0.5 : 0.55), draw: () => { ctx.save(); ctx.globalAlpha = alfa; dibujar(ctx, q, px, py - gb.z * 0.6); ctx.restore(); } });
  }
  for (const rv of ((j as any).reventones ?? []) as any[]) {
    const meta = objetoMeta('gore_reventon', rv.pal); if (!meta || !meta.f.length) continue;
    const i = Math.floor((rv.t * 25) / (meta.t || 2)); if (i >= meta.f.length) continue;
    const [px, py] = aPant(rv.x, rv.y);
    items.push({ prof: rv.x + rv.y + 0.3, ax: rv.x, ay: rv.y, draw: () => dibujar(ctx, meta.f[i], px, py, rv.esc ?? 1) });
  }
  // personajes
  nuevoCuadroCuerpos(); precargarJefes(j);
  const ents: Ent[] = [...j.monstruos, ...j.npcs, ...vecinosDe(j), h]; // (la gente sin nombre de las aldeas: juego/aldea.ts)
  for (const e of ents) {
    if (!cerca(e.x, e.y)) continue;
    const muerto = e.muerto;
    items.push({ prof: (muerto ? e.x + e.y - 0.6 : e.tipo === 'heroe' ? (e === h ? hp : profHeroe(j, e)) : e.x + e.y) + (sobrePuente(j, e) > 0 ? 4 : 0), t: 'cuerpos', cj: cajaEnt(e), draw: () => dibujarEnt(j, e, tiempo) });
  }
  // visiones
  for (const v of j.visiones) {
    const [px, py] = aPant(v.x, v.y);
    items.push({ prof: v.x + v.y, draw: () => {
      const fs = framesMonstruo(v.sprite, 'quieto', v.dir); const q = fs[Math.floor(tiempo * 6) % Math.max(1, fs.length)];
      const a = Math.sin(Math.min(1, v.t / 2.6) * Math.PI) * 0.35;
      ctx.globalAlpha = a; dibujarTenido(ctx, q, px, py, '#000000', 0.6); ctx.globalAlpha = 1;
    } });
  }
  // los efectos que envuelven un cuerpo van en el orden de profundidad, partidos por la línea de los pies: la mitad de
  // atrás justo antes del cuerpo y la de adelante justo después
  const mezclaDe = (id: string) => (LUZ_EFECTO[id]?.mezcla === 'normal' ? 'source-over' : 'lighter');
  // Todos los efectos del mundo entran en el orden de pintado. Antes se dibujaban al final, encima de todo: el hielo de
  // un congelado tapaba la reja, la lápida y el árbol que tenía delante (visto en el teléfono de Rick).
  //   - lo que está tendido en el piso (anillos, novas, charcos, círculos) se corta en franjas de pantalla y cada franja
  //     va con la profundidad del piso en esa fila: así un anillo grande pasa por DETRÁS del muro que tiene al fondo y por
  //     DELANTE del que tiene más acá, y los cuerpos parados adentro quedan encima;
  //   - lo que envuelve un cuerpo va partido por la línea de los pies (media atrás, media adelante);
  //   - lo que está de pie (un bloque de hielo, una explosión, una columna) va justo después de quien está en ese sitio.
  // Solo quedan arriba los de pantalla entera.
  for (const e of j.efectos) {
    const partido = (e as any).partido && !(window as any).__sinPartir;
    if (!partido && !enOrden(e)) continue; if (e.id === 'arco_cadena' || sinHorneado(e)) continue; // (25 dic: lo que ya no se dibuja horneado no arma sus veinte franjas con recorte por cuadro)
    const pinta = () => { ctx.globalCompositeOperation = mezclaDe(e.id) as GlobalCompositeOperation; dibujarEfecto(e, tiempo); };
    if (esDePiso(e)) {
      const [, py] = aPant(e.x, e.y), F = 16, alc = Math.round(60 + 70 * Math.min(2.4, e.escala ?? 1));
      for (let y0 = -alc; y0 < alc; y0 += F) { const borde = y0 + F >= alc, arriba = y0 === -alc;
        items.push({ prof: e.x + e.y + (y0 + F / 2) / 8 - 0.55, t: 'efectos', ax: e.x + (y0 + F / 2) / 16, ay: e.y + (y0 + F / 2) / 16, banda: true, draw: () => { ctx.save(); ctx.beginPath(); ctx.rect(-4000, arriba ? py - 4000 : py + y0, W + 8000, arriba ? 4000 + y0 + F : borde ? 4000 : F); ctx.clip(); pinta(); ctx.restore(); } }); }
    } else if (partido) {
      const [, py] = aPant(e.x, e.y), mitad = (atras: boolean) => () => { ctx.save(); ctx.beginPath(); ctx.rect(-4000, atras ? py - 4000 : py, W + 8000, 4000); ctx.clip(); pinta(); ctx.restore(); };
      items.push({ prof: e.x + e.y - 0.03, t: 'efectos', draw: mitad(true), ax: e.x, ay: e.y, que: e.id, mo: 'horneado', caja: CJ_HORNEADO[e.id] }, { prof: e.x + e.y + 0.03, t: 'efectos', draw: mitad(false), ax: e.x, ay: e.y, que: e.id, mo: 'horneado', caja: CJ_HORNEADO[e.id] });
    } else { const cd = colDetras(j, e);
      // (quinta pasada: la columna horneada que nace en el héroe va a dos tercios, menos de noche: se veía como un muro blanco)
      items.push({ prof: e.x + e.y + (cd ? -0.05 : 0.06), t: 'efectos', ax: e.x, ay: e.y, que: e.id, mo: 'horneado', caja: CJ_HORNEADO[e.id], draw: () => { ctx.save(); alfaEf = cd && !(window as any).__blancoViejo ? 0.45 - 0.08 * nochePfx() : vivo3b('muro_fuego') && /muro_infierno|cerco_llamas/.test(String((e as any).id)) ? 0 : 1; pinta(); alfaEf = 1; ctx.restore(); } }); }
  }
  // Lo que está parado en el mundo y antes se pintaba al final, encima de todo: el portal del héroe, los umbrales de
  // salida, las torretas y las llamas de las fogatas sin fuego vivo. Ahora van en el orden de pintado: lo que tienen
  // delante los tapa. Para que los umbrales se sigan leyendo de lejos, después de la luz se les suma solo un halo suave.
  halosUmbral.length = 0; const nuevo = portalNuevo(); // (los portales del 23 dic 2026, render/portal_vivo.ts: la herida por donde se ve la otra tierra)
  if (nuevo && j.portal && j.portal.destino && ((j as any).portalZona === z.id || z.tipo === 'pueblo') && (z.tipo !== 'pueblo' || z.entradas.portal)) {
    const [wx, wy] = z.tipo === 'pueblo' ? [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1] : [j.portal.x, j.portal.y], [px, py] = aPant(wx, wy), [hx, hy] = aPant(j.heroe.x, j.heroe.y), va: string = z.tipo === 'pueblo' ? (j as any).portalZona : PUEBLO_DE[ZONAS[z.id]?.acto ?? 1], dest = z.tipo === 'pueblo' ? ZONAS[va] : { tipo: 'pueblo' };
    if (px > -120 && px < W + 120 && py > -40 && py < H + 170) { const k = Math.min(1, j.portal.t / 0.75), abre = z.tipo === 'pueblo' ? 1 : 1 - (1 - k) ** 3 * Math.cos(k * 7), P = portalVivo(ctx, 'heroe', va, px, py, colorUmbral(dest), tiempo, hx - px, hy - py, Math.max(0.02, abre), null); items.push({ prof: -1e5 + wx + wy, draw: P.piso }, { prof: wx + wy, draw: () => { P.herida(); picks.push({ tipo: 'portal', ref: j.portal!, x0: px - 24, y0: py - 104, x1: px + 24, y1: py + 6, prof: 1e9 }); } }); }
    halosUmbral.push([px, py, dest, 0.5 + 0.5 * Math.sin(tiempo * 3)]);
  } else if (j.portal && j.portal.destino && ((j as any).portalZona === z.id || z.tipo === 'pueblo')) {
    const [wx, wy] = z.tipo === 'pueblo' ? [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1] : [j.portal.x, j.portal.y];
    items.push({ prof: wx + wy, draw: () => dibujarPortal(j, tiempo) });
    const [hx, hy] = aPant(wx, wy); halosUmbral.push([hx, hy, z.tipo === 'pueblo' ? ZONAS[(j as any).portalZona] : { tipo: 'pueblo' }, 0.5 + 0.5 * Math.sin(tiempo * 3)]);
  }
  // (en las cinemáticas no van los umbrales de las salidas: son del juego, no del lugar)
  for (const sa of camCine.on ? [] : z.salidas) {
    const [wx, wy] = puntoSalida(z, sa), [px, py] = aPant(wx, wy);
    if (px < -120 || px > W + 120 || py < -140 || py > H + 80) continue;
    const pulso = 0.5 + 0.5 * Math.sin(tiempo * 2.2 + sa.cx), r = rumboSalida(z.id, sa.destino);
    const cerrada = !!sa.sello && (j.heroe.d.misiones[sa.sello] ?? 0) === 0;
    if (nuevo) {
      const [hx, hy] = aPant(j.heroe.x, j.heroe.y), P = portalVivo(ctx, 's' + sa.destino, sa.destino, px, py, colorUmbral(ZONAS[sa.destino], r), tiempo, hx - px, hy - py, cerrada ? 0.1 : aroEntra(), sa.obj ? null : estiloArco(ZONAS[z.id]?.tema));
      if (!(ZONAS[sa.destino] as any)?.casa) items.push({ prof: -1e5 + wx + wy, draw: P.piso });
      if (!sa.obj) items.push({ prof: wx + wy - 0.05, draw: P.herida }, { prof: wx + wy, draw: P.arco }, { prof: wx + wy + 0.02, draw: P.sueltas });
    } else items.push({ prof: wx + wy, draw: () => umbralVivo(px, py, !sa.obj, ZONAS[sa.destino], tiempo, pulso, sa.cx * 7.3 + sa.cy * 3.1, dtCuadro, r) });
    // (sellada: sin las flechas de bajar, que prometían un paso que no hay)
    halosUmbral.push([px, py, ZONAS[sa.destino], pulso, sa.sello && (j.heroe.d.misiones[sa.sello] ?? 0) === 0 && !(window as any).__puertaVieja ? undefined as any : r, !sa.obj, nuevo ? salidaVista(z, sa, wx, wy) : undefined]);
  }
  // (las trampas armadas las dibuja render/presencias.ts: la torreta es una ballesta que apunta, el cepo, la runa, la brasa y el corro)
  if (!presenciasVivas()) for (const tr of j.torretas) items.push({ prof: tr.x + tr.y, draw: () => { const [px, py] = aPant(tr.x, tr.y); ctx.fillStyle = '#3a3430'; ctx.fillRect(px - 6, py - 20, 12, 20); ctx.fillStyle = '#80786c'; ctx.fillRect(px - 9, py - 24, 18, 5); ctx.fillStyle = '#ff9040'; ctx.fillRect(px - 1, py - 22, 2, 2); } });
  for (const pf of profFuegosMundo()) items.push({ prof: pf + 0.02, draw: () => dibujarFuegosMundo(ctx, tiempo, cam.x, cam.y, pf) });
  // lo que vive en la zona (pixelfx) entra en el orden con todo lo demás: lo tapa lo que tiene delante
  for (const it of itemsAmbiente(ctx, j, aPant, W, H, tiempo)) items.push(it);
  for (const it of itemsMisterio(ctx, j, aPant, W, H, tiempo)) items.push(it);
  if (camCine.on) lucesFauna.length = 0; else for (const it of itemsFauna(ctx, j, aPant, W, H, tiempo, dtCuadro)) items.push(it); // (moscas, polillas, murciélagos, escarabajos, sapos, fuegos fatuos: render/fauna.ts, `__sinFauna`)
  for (const it of itemsHornos(ctx, j, aPant, W, H)) items.push(it); // (las bocas de los hornos de la Fragua, render/hornos.ts)
  for (const it of itemsChimeneas(ctx, j, aPant, W, H)) items.push(it); // (el humo de las fraguas, los hornos y las casas con gente, render/chimeneas.ts)
  if (!camCine.on) for (const it of itemsAldea(ctx, j, aPant, W, H)) items.push(it); // (aldeas vivas: los dados, las bolas de nieve, el vaho y los faroles)
  // los proyectiles también van en el orden del mundo: el que pasa por detrás de un muro o de un árbol queda tapado
  const dibujarProyectil = (p: (typeof j.proyectiles)[number]) => {
    // (el peso de los poderes: lo lanzado nace en la mano del cuadro que se ve, render/peso_poder.ts)
    if ((window as any).__proyOcultos) return; // (pruebas: t3200 pinta el mismo cuadro sin lo lanzado, con su luz)
    const [px, py] = desdeMano(j, p, ...aPant(p.x, p.y));
    if (proyectil7(ctx, p, px, py)) return; // (los siete de render/poderes7.ts, `__poderesViejos7`)
    if (proyectilAlquimista(ctx, p, px, py)) return; // (los virotes y los frascos del alquimista, render/alquimista.ts)
    if (p.arco) { const [ax, ay] = [px, py - p.z * 1.2]; ctx.fillStyle = p.elem === 'frio' ? '#a0e0ff' : p.elem === 'veneno' ? '#80ff60' : '#ffa040'; ctx.beginPath(); ctx.arc(ax, ay, 4, 0, Math.PI * 2); ctx.fill(); return; }
    const id = p.efecto;
    // los hechizos lanzados arden en vivo (cometas de fuego de Doom); flechas y virotes llevan además su sprite
    // (el peso de los poderes: lo que nace en anillo alrededor del héroe, las espadas votivas, entra de a poco: sus halos juntos lo
    // tapaban de blanco justo en el cuadro del golpe)
    // (los proyectiles del templario: espadas de luz, la saeta con cabeza de cruz y el mazo que gira, render/templario.ts)
    if (proyectilTemplario(ctx, p, px, py, aPant)) return;
    // (los de la arcanista: la lanza de magma, el carámbano, la astilla y el orbe; la Descarga suma su prisma, render/arcanista.ts)
    if (proyectilArcanista(ctx, p, px, py)) return;
    if (proyectilNigromante(ctx, p, px, py)) return; // (la pica, los dientes y las vértebras del nigromante, render/nigromante.ts)
    if (proyectilCazadora(ctx, p, px, py)) return; // (las flechas y la jabalina de la cazadora, render/cazadora.ts)
    if (proyectilMonje(ctx, p, px, py)) return; // (el puño de viento, las medias lunas, la navaja, las palmas y la lanza del monje, render/monje.ts)
    if (proyectilDruida(ctx, p, px, py)) return; // (el aliento helado, la zarza y el remolino de polvo del druida, render/druida.ts)
    if (tiroJefe(ctx, p, px, py)) return; // (el tiro suelto de los jefes, esculpido: render/tiros_jefe.ts, `__tirosViejos`)
    if (proyectilNuevo(ctx, p, px, py)) return; // (los de la biblioteca vieja con el fluido: render/pfx_nuevos.ts)
    ctx.globalAlpha = alfaNacer(p);
    if (!(window as any).__sinCometa && cometa(ctx, p, px, py, dtCuadro) === 'solo') return;
    if (id.startsWith('pfx:')) { if (dibujarPfx(ctx, id.slice(4), p.t, px, py, { dir: dirPfx(p.vx, p.vy) })) return; }
    ctx.globalCompositeOperation = LUZ_EFECTO[id]?.mezcla === 'normal' ? 'source-over' : 'lighter';
    const meta = manifiesto().wm?.[id];
    const d = Math.round(((Math.atan2(p.vy, p.vx) * 180) / Math.PI / 45 + 8) % 8);
    const dname = (['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'])[d];
    if (meta) {
      const fs = manifiesto().w?.[`${id}/${meta.dir ? dname : 's'}`];
      if (fs) { const raw = fs[Math.floor(p.t * 25 / meta.t) % fs.length]; dibujarRaw(raw, px, py); return; }
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(px - 2, py - 34, 4, 4);
  };
  for (const p of j.proyectiles) items.push({ prof: p.x + p.y + 0.07, ax: p.x, ay: p.y, caja: CAJA_TIRO, draw: () => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; dibujarProyectil(p); ctx.restore(); } });
  for (const it of itemsEnergia(ctx, aPant)) items.push(it);
  for (const it of itemsSuelo(ctx, aPant, dtCuadro)) items.push(it);
  for (const it of itemsLlamas(ctx, aPant)) items.push(it); // (el fuego simulado, render/llamas.ts, `__fuegoDoomViejo`)
  for (const it of itemsCoronas(ctx, aPant)) items.push(it); // (lo que salpica: sangre, frascos, agua, render/corona.ts, `__sinCorona`)
  for (const it of itemsReventones(ctx, aPant)) items.push(it); // (el hielo y la luz, render/reventones.ts)
  for (const it of itemsNuevos(ctx, aPant)) items.push(it); // (las almas, los pilares, las raíces que atrapan: render/pfx_nuevos.ts, `__pfxViejos`)
  for (const it of itemsHielo(ctx, aPant)) items.push(it); // (las púas de la nova: render/hielo.ts)
  for (const it of itemsImpactos(ctx, aPant)) items.push(it); // (la chispa del golpe, render/impacto.ts, `__impactoViejo`)
  for (const it of itemsCintas(ctx, aPant)) items.push(it); // (el arco encendido del arma viva, render/cinta_fuego.ts, `__sinCinta`)
  for (const it of itemsRestos(ctx, aPant)) items.push(it); // (lo que suelta el filo del arma viva, render/hoja_viva.ts, `__sinArcoVivo`)
  for (const it of itemsChoques(ctx, aPant)) items.push(it); // (el aire que empuja un golpe, render/marcial.ts, `__choqueViejo`)
  for (const it of itemsAire(ctx, aPant)) items.push(it); // (el aire de los gritos, render/aire.ts, `__sinOndaAire`)
  for (const it of itemsPoderes(ctx, aPant)) items.push(it);
  for (const it of itemsPresencias(ctx, j, aPant, tiempo)) items.push(it);
  for (const it of itemsTemplario(ctx, j, aPant)) items.push(it);
  for (const it of itemsArcanista(ctx, j, aPant)) items.push(it);
  for (const it of itemsNigromante(ctx, j, aPant)) items.push(it);
  for (const it of items3b(ctx, j, aPant)) items.push(it); // (render/poderes3b.ts, `__poderes3bViejo`)
  for (const it of itemsEscalones(ctx, j, aPant)) items.push(it); // (render/escalones.ts, `__sinEscalones`)
  for (const it of items7(ctx, j, aPant)) items.push(it); // (render/poderes7.ts, `__poderesViejos7`)
  for (const it of itemsBerserker(ctx, j, aPant)) items.push(it); // (render/berserker.ts)
  for (const it of itemsCazadora(ctx, j, aPant)) items.push(it); // (render/cazadora.ts)
  for (const it of itemsMonje(ctx, j, aPant)) items.push(it); // (render/monje.ts)
  for (const it of itemsDruida(ctx, j, aPant)) items.push(it); // (render/druida.ts)
  for (const it of itemsAlquimista(ctx, j, aPant)) items.push(it); // (render/alquimista.ts)
  for (const it of itemsVida(ctx, j, aPant, tiempo)) items.push(it); // (vida_mundo.ts: las antorchas que soltó la ronda)
  for (const it of itemsReglas(ctx, j, aPant, tiempo)) items.push(it); // (reglas de Diablo 2: el cuerpo, la maldición, el quiebre)
  for (const it of itemsFamilias(ctx, j, aPant, tiempo)) items.push(it); // (familias con firma: render/familias_mundo.ts)
  for (const it of itemsFirmas(ctx, j, aPant, tiempo)) items.push(it); // (monstruos con firma y mods que se leen: render/firmas_mundo.ts)
  for (const it of itemsJefes(ctx, j, aPant, tiempo)) items.push(it); // (jefes con pelea propia: render/jefes_mundo.ts)
  tajoPend = null;
  // el tajo del héroe va justo después de su cuerpo (lo de delante, un muro o una columna, lo tapa) salvo sobre los
  // enemigos pegados que tiene delante (hasta 1,1 casillas): ahí se pinta otra vez justo después de cada uno, recortado a
  // su cuerpo (así lo que está delante de ese enemigo también lo tapa). Antes iba entero a 1,1 casillas y pisaba el muro
  // que estaba más cerca. Los cuerpos salen de los del cuadro anterior (`picksAnt`)
  const hd = j.heroe.x + j.heroe.y, viejoT = !!(window as any).__tajoViejo;
  const rectsTajo = viejoT ? [] : picksAnt.filter((k) => k.tipo === 'monstruo' && k.prof > hd + 0.04 && k.prof <= hd + 1.1).map((k) => ({ prof: k.prof, r: [Math.floor(k.x0) - 3, Math.floor(k.y0) - 2, Math.ceil(k.x1) + 3, Math.ceil(k.y1)] }));
  const pintaTajo = (clip: ((c: CanvasRenderingContext2D) => void) | null) => { if (!tajoPend) return; const [e, q, px, py, esc, t] = tajoPend;
    if (clip) { ctx.save(); ctx.beginPath(); clip(ctx); }
    tajoHeroe(ctx, j, e, q, px, py, esc, t); torbellinoAro(ctx, j, px, py, t, false); if (clip) ctx.restore(); };
  if (viejoT) items.push({ prof: hd + 1.1, draw: () => pintaTajo(null) });
  else {
    // (cada recorte se suma al anterior: fuera de todos los cuerpos, y cada cuerpo sin los que van después, así donde dos
    // se enciman el tajo no se pinta dos veces)
    const fuera = (c: CanvasRenderingContext2D, rs: typeof rectsTajo) => { for (const k of rs) { c.beginPath(); c.rect(-4000, -4000, W + 8000, H + 8000); c.rect(k.r[0], k.r[1], k.r[2] - k.r[0], k.r[3] - k.r[1]); c.clip('evenodd'); } };
    items.push({ prof: hd + 0.04, draw: () => pintaTajo(rectsTajo.length ? (c) => fuera(c, rectsTajo) : null) });
    rectsTajo.forEach((k, i) => items.push({ prof: k.prof + 0.01, draw: () => pintaTajo((c) => { c.rect(k.r[0], k.r[1], k.r[2] - k.r[0], k.r[3] - k.r[1]); c.clip(); fuera(c, rectsTajo.filter((o, n) => o.prof > k.prof || (o.prof === k.prof && n > i))); }) }));
  }
  tramo('orden');
  // lo que sueltan las armas vivas entra en el orden: las manchas con el piso, las gotas, el miasma y las chispas en la fila
  // del suelo que tienen debajo (antes iban encima de todo y se veían sobre las rocas de delante)
  { const [ox, oy] = aPant(0, 0), gv = (j as any).golpesVivos as { x: number; y: number; el: ElemArma; fuerte: boolean; alto: number }[] | undefined;
    // los golpes del arma viva que conectaron este cuadro revientan en el blanco, a la altura del pecho
    if (gv?.length) { for (const g of gv) { const [gx, gy] = aPant(g.x, g.y); golpeVivo(g.el, gx, gy - g.alto, ox, oy, gy, g.fuerte); luzViva.golpe = { x: gx - ox, y: gy - oy, t: tiempo, c: LUZ_RGB[g.el] }; } gv.length = 0; }
    moverDerrames(dtCuadro);
    for (const d of derramesDelMundo()) items.push({ prof: d.piso ? -1e6 + d.prof + 0.5 : d.prof + 0.3, draw: () => d.dibujar(ctx, ox, oy) } as any);
  }
  if (subirTras.length) for (const it of items) { const o = (it as any).o; if (o) for (const st of subirTras) if (st.o === o && it.prof < st.p) it.prof = st.p; }
  // (6 dic) las partículas (chispas, sangre, humo de los poderes) también entran en el orden: encima de todo se veían sobre la casa
  // que tenían delante. De a cubetas de profundidad (una pieza por cubeta, cada una con su ancla), no una por partícula
  const partEnOrden = !poderesEncima();
  if (partEnOrden && j.particulas.length) { const cub = new Map<number, { x: number; y: number; ps: (typeof j.particulas)[number][] }>();
    for (const p of j.particulas) { const k = Math.round((p.x + p.y) * 2) * 1000 + Math.round((p.x - p.y) * 0.5); let c = cub.get(k); if (!c) cub.set(k, c = { x: p.x, y: p.y, ps: [] }); c.ps.push(p); }
    for (const c of cub.values()) items.push({ prof: c.x + c.y + 0.1, ax: c.x, ay: c.y, draw: () => { for (const p of c.ps) pintaParticula(p); ctx.globalAlpha = 1; } }); }
  for (const it of energiaEnOrden(ctx, j, aPant)) items.push(it); // (las estelas de lo lanzado, las motas del conjuro y el rayo del que muere, energia.ts)
  // (6 dic) lo de los poderes que nace detrás de una pieza alta no se pinta encima de ella (render/bajo_lo_alto.ts, `__poderesEncima`)
  bajoLoAlto(items, aPant, W, H, ctx, profCuerpos);
  if ((window as any).__ordenDbg) (window as any).__ordenUlt = items.map((it) => ({ p: it.prof, t: it.t, ax: it.ax, ay: it.ay, b: it.banda, o: (it.o as any)?.id, ...(it.o ? { cx: (it.o as any).cx, cy: (it.o as any).cy, l: (it.fa ?? 0) - (it.q?.ax ?? 0), r: (it.fb ?? it.q?.w ?? 0) - (it.q?.ax ?? 0), u: ((it as any).fy0 ?? 0) - (it.q?.ay ?? 0), v: ((it as any).fy0 ?? 0) + ((it as any).fy ?? it.q?.h ?? 0) - (it.q?.ay ?? 0) } : {}), d: String(it.draw).slice(0, 80) }));
  items.push({ prof: -9e4, t: 'cuerpos', draw: () => (unaCapa() ? pintarSombras(ctx, W, H, aPant) : pegarQuietas(ctx)) }); // (todas las sombras de una vez sobre el piso, render/capa_sombras.ts)
  porProf(items);
  if (!(window as any).__mideCajas) items = juntarTiras(items as ItemJ[]) as Item[];
  if (rend.on) { let cur = ''; for (const it of items) { const t = it.t ?? 'otros'; if (t !== cur) tramo(cur = t); it.draw(); } }
  else if ((window as any).__mideCajas) pintarMidiendo(ctx, items as any, aPant);
  else for (const it of items) it.draw();
  contarJefe(j, aPant, W, H);
  tramo('efectos');
  // poderes y efectos
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // los de mucha materia (sangre, hueso, humo, flechas) van con alfa normal: sumados se pierden
  const mezclar = (id: string) => { ctx.globalCompositeOperation = LUZ_EFECTO[id]?.mezcla === 'normal' ? 'source-over' : 'lighter'; };
  for (const e of j.efectos) { if (((e as any).partido && !(window as any).__sinPartir) || enOrden(e)) continue; mezclar(e.id); dibujarEfecto(e, tiempo); }
  energiaAire(ctx, j, aPant, W, H);
  // cuervos
  if (!presenciasVivas()) for (const c of j.cuervos) { const [px, py] = aPant(c.x, c.y); ctx.globalCompositeOperation = 'source-over'; pajaro(px, py - 50 - Math.sin(tiempo * 9 + c.ang) * 6, tiempo + c.ang); ctx.globalCompositeOperation = 'lighter'; }
  ctx.restore();
  tramo('particulas');
  // partículas (6 dic: van en el orden del mundo, ver `particulasEnOrden` más arriba; `__poderesEncima` las vuelve a poner acá)
  if (!partEnOrden) for (const p of j.particulas) pintaParticula(p);
  ctx.globalAlpha = 1;
  // bruma baja al pie de la catedral, y después la luz
  tramo('luz');
  brumaAncla(j);
  // (12 dic, la imagen de cine, render/cine_gl.ts: la oscuridad, la atmósfera, el resplandor y la película los pone la
  //  tarjeta gráfica; los arcos de rayo van antes, así también brillan y se tratan con el resto)
  const conCine = cineActivo() && !camCine.on;
  if (conCine && poderesVivos()) dibujarArcos(ctx, j, aPant);
  dibujarLuz(j, tiempo, conCine);
  tramo('luzgpu');
  if (conCine) {
    const rv = relieveCine(); const tinta = varianteDe(z.id)?.tinta;
    const oscuro = Math.min((window as any).__topeOscuro ?? 0.88, z.oscuridad + (z.tipo === 'pueblo' ? -0.1 : 0.08)) * (1 - destello * 0.5);
    if (!aplicarCine(ctx, luces as any, ctx.getTransform(), { zona: z as any, oscuro, tinta, org: aPant(0, 0), rel: rv, t: tiempo, lluvia: !!(z as any).lluvia && z.tipo !== 'mazmorra' })) { dibujarLuzFalla(j, tiempo); aplicarLuzGPU(ctx, luces as any, ctx.getTransform()); }
  } else aplicarLuzGPU(ctx, luces as any, ctx.getTransform());
  tramo('arriba'); // (laboratorio: reiluminar con la tarjeta gráfica)
  puertaCatedral(j, dt, tiempo);
  // arcos de rayo: después de la luz (dibujados antes, la noche los apagaba y el rayo no se veía salir de la mano)
  // (el relámpago de pixel que sigue a los cuerpos está en poderes_vivos.ts; `__sinPoderesVivos` vuelve al de antes)
  if (conCine) { /* (ya van antes de la luz) */ } else if (poderesVivos()) dibujarArcos(ctx, j, aPant);
  else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1;
  for (const e of j.efectos) if (e.id === 'arco_cadena' && (e as any).x2 !== undefined && e.t >= 0) {
    const [ax, ay] = aPant(e.x, e.y), [bx, by] = aPant((e as any).x2, (e as any).y2);
    // el relámpago en vivo, de la mano al pecho (el arco prehorneado estirado no se veía)
    rayo(ax, ay - ((e as any).deMano ? 44 : 34), bx, by - 34, Math.max(0, 1 - e.t / (e.dur ?? 0.3)) ** 0.6);
  }
  ctx.restore(); }
  // barras de vida de los enemigos (render/barras_vida.ts): encima del mundo y de la luz, debajo de números y frases
  dibujarBarras(j);
  velosJefe(ctx, j, W, H, aPant); // (jefes.ts: el humo del incensario ciega)
  // números de daño (encima de la oscuridad para que se lean)
  if (!(window as any).__sinNumeros && !(window as any).__caeJefe && !kitCiego(j)) dibujarNumeros(ctx, j.numeros, aPant, TITULO, j.heroe as any); // (`__sinNumeros`: las pruebas que miden el blanco)
  frasesMonstruos(); if (!camCine.on) globosAldea(ctx, j, aPant, W, H, FUENTE);
  // salidas: se leen de lejos. Sin puerta, un umbral de luz (dos pilares y un arco, aro en el piso y motas que suben);
  // con puerta o escalera, el objeto es el marco y lleva solo el aro y las motas. La luz propia que tiñe el piso va en luces.ts.
  // El nombre aparece a unas 6 casillas (con Alt, todos).
  etiquetasMundo.length = 0; letrerosPend.length = 0;
  // el halo de los umbrales, sumado sobre la noche: se ven de lejos sin que el portal entero tape a nadie
  { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [hx, hy, dest, pul, rb, , vis] of halosUmbral) { const c = colorUmbral(dest, rb).join(',');
      const kh = portalNuevo() ? vis ?? 1 : 1.9; if (kh < 0.06) continue; // (tapado por un muro o un edificio no brilla a través)
      const g = ctx.createRadialGradient(hx, hy - 44, 6, hx, hy - 44, 64); g.addColorStop(0, `rgba(${c},${(0.26 + pul * 0.1) * kh * 0.53})`); g.addColorStop(0.5, `rgba(${c},${0.09 * kh * 0.53})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy - 40, 44, 66, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); }
  { const ka = aroEntra(); if (ka < 1) { ctx.save(); ctx.globalAlpha = ka; } for (const [hx, hy, dest, , rb, arco] of halosUmbral) if (rb) cheuronesRumbo(hx, hy, !!arco, colorUmbral(dest, rb), rb, tiempo); if (ka < 1) ctx.restore(); }
  // (en las películas, ui/director.ts, ningún letrero: ni de cerca ni con Alt)
  for (const sa of camCine.on ? [] : z.salidas) {
    const [px, py] = aPant(...puntoSalida(z, sa));
    if (px < -120 || px > W + 120 || py < -140 || py > H + 80) continue;
    const pulso = 0.5 + 0.5 * Math.sin(tiempo * 2.2 + sa.cx);
    void pulso;
    // el nombre: de cerca, entero en pantalla y en táctil fuera de los botones de abajo a la derecha
    const d = Math.hypot(j.heroe.x - sa.cx - 0.5, j.heroe.y - sa.cy - 0.5), kn = E.alt ? 1 : Math.max(0, Math.min(1, 6.5 - d));
    if (kn <= 0) continue;
    ctx.font = '13px Alegreya, Georgia, serif'; ctx.textAlign = 'center';
    const rb = rumboSalida(z.id, sa.destino);
    // la puerta sellada por la historia dice qué falta, no adónde lleva (`__puertaVieja` lo de antes)
    const sellada = !!sa.sello && (j.heroe.d.misiones[sa.sello] ?? 0) === 0 && !(window as any).__puertaVieja;
    const txt = sellada ? (opciones.idi ? '» Sealed: speak with Odran at the Refuge «' : '» Sellada: habla con Odrán en el Refugio «') : (window as any).__sinRumbos ? '» ' + sa.nombre[opciones.idi] + ' «' : '» ' + verboRumbo(rb, opciones.idi) + ' ' + nombreDestino(sa.destino, sa.nombre, opciones.idi) + ' «', tw2 = ctx.measureText(txt).width;
    const cr0 = colorUmbral(ZONAS[sa.destino], rb);
    // (el teléfono en pelea, 19 dic 2026: el letrero se dibuja en puntos de la interfaz después del mundo, entero dentro de lo que se ve y
    //  fuera de los botones; ver `dibujarLetrerosSalida`. `__letrerosViejos` lo de antes)
    if (!(window as any).__letrerosViejos) { letrerosPend.push({ txt, px, py: py - (sa.obj ? 96 : portalNuevo() ? 126 : 100), pie: sa.obj || !portalNuevo() ? 0 : py + 24, kn, col: sellada ? '#c8a8a0' : (window as any).__sinRumbos ? '#e8c070' : `rgb(${(cr0[0] + 255 * 2) / 3 | 0},${(cr0[1] + 255 * 2) / 3 | 0},${(cr0[2] + 255 * 2) / 3 | 0})` }); ctx.textAlign = 'left'; continue; }
    let lx = Math.max(tw2 / 2 + 6, Math.min(W - tw2 / 2 - 6, px)), ly = Math.max(16, Math.min(H - 130, py - (sa.obj ? 96 : 100)));
    ly = esquivarHud([lx - tw2 / 2, ly - 12, tw2, 16]) + 12;
    etiquetasMundo.push({ txt, r: [lx - tw2 / 2, ly - 12, tw2, 16] });
    ctx.globalAlpha = kn; ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(lx - tw2 / 2 - 5, ly - 13, tw2 + 10, 18);
    const cr = colorUmbral(ZONAS[sa.destino], rb);
    ctx.fillStyle = sellada ? '#c8a8a0' : (window as any).__sinRumbos ? '#e8c070' : `rgb(${(cr[0] + 255 * 2) / 3 | 0},${(cr[1] + 255 * 2) / 3 | 0},${(cr[2] + 255 * 2) / 3 | 0})`; ctx.fillText(txt, lx, ly); ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  // clima
  tramo('clima');
  clima(j, dt, tiempo);
  cerrarTramos();
}

/** (acto 1 en 3D) El mundo lo pinta three.js (mundo3d/escena3d.ts); acá se le pone encima lo de siempre: lo que se puede tocar, el botín, las barras, los números, las frases y los letreros. */
let altoCam3d = 0, zona3dAnt = '';
function mundoEn3D(M: Mundo3D, j: Juego, dt: number, tiempo: number) {
  const z = j.zona, h = j.heroe; relieve3d.alto = M.altura; relieve3d.pisar = M.pisar; relieve3d.lente = M.gracia ? (sx, sy) => M.gracia!.pisoEn(sx, sy, MW, MH) : null; { const a = M.altura(h.x, h.y) * PUNTOS_ALTO; if (zona3dAnt !== z.id + z.semilla || Math.abs(a - altoCam3d) > 160) { altoCam3d = a; zona3dAnt = z.id + z.semilla; } altoCam3d += (a - altoCam3d) * Math.min(1, dt * 5); } cam.y -= altoCam3d + 14;
  picksAnt = picks; picks = []; const f = M.dibuja(j, dt, cam.x, cam.y + ALTO_HUD / ZM / 2, MW, MH, false, (globalThis as any).__ojo3d?.(MW, MH) ?? null); /* (`__ojo3d`: una mirada con otra cámara en medio del juego: escalones_obras.ts) */ ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'copy'; ctx.drawImage(f.img, MW / 2 - f.w / 2 - f.rx, MH / 2 - f.h / 2 - f.ry, f.w, f.h); ctx.restore();
  { const rv = 38, btx = Math.floor(h.x / 5), bty = Math.floor(h.y / 5), A = Math.ceil(W / 2 / 80) + 1, B = Math.ceil(H / 2 / 40) + 1; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = btx + dx, Y = bty + dy; if (X >= 0 && Y >= 0 && X < z.tw && Y < z.th && dx * dx + dy * dy <= rv) z.explorado[Y * z.tw + X] = 1; } for (let u = -A; u <= A; u++) for (let v = -B; v <= B; v++) { if ((u + v) & 1) continue; const X = btx + (u + v) / 2, Y = bty + (v - u) / 2; if (X >= 0 && Y >= 0 && X < z.tw && Y < z.th) z.explorado[Y * z.tw + X] = 1; } }
  // lo que se toca
  const enP = (px: number, py: number) => px > -160 && px < W + 160 && py > -80 && py < H + 260;
  for (const p of M.pz.puestas) { const o = p.o as any; if (!o.tag && o.id !== 'com_piedra_viaje') continue; if (!/^(pista|reliquia|altar|libro|cofre|santuario|pozo|baul|romper|volcar|restos|huella|mec3d)$/.test(o.tag ?? '') && o.id !== 'com_piedra_viaje') continue; const [px, py] = aPant(p.x, p.z); if (!enP(px, py)) continue; const c = M.cajaDe(p); picks.push({ tipo: 'objeto', ref: o, x0: px + c[0], y0: py + c[1], x1: px + c[2], y1: py + c[3], prof: o.cx + o.cy + (o.hw + o.hh) / 2 - 1 }); }
  for (const o of M.sueltos) { if (!o.tag) continue; const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); if (!enP(px, py)) continue; if (o.dato?.caja) { const c = o.dato.caja as number[]; picks.push({ tipo: 'objeto', ref: o, x0: px + c[0], y0: py + c[1], x1: px + c[2], y1: py + c[3], prof: o.cx + o.cy - 0.5 }); continue; } const alto = /empalado|espantapajaros/.test(o.id) ? 84 : 34; picks.push({ tipo: 'objeto', ref: o, x0: px - 22, y0: py - alto, x1: px + 22, y1: py + 8, prof: o.cx + o.cy + (o.hw + o.hh) / 2 - 1 }); }
  for (const s of z.salidas) { const [px, py] = aPant(...puntoSalida(z, s)); picks.push({ tipo: 'salida', ref: s, x0: px - 28, y0: py - 96, x1: px + 28, y1: py + 8, prof: s.cx + s.cy - 2 }); }
  for (const e of [...j.monstruos, ...j.npcs, ...vecinosDe(j), ...((j as any).vecinos3d ?? [])] as Ent[]) { if (e.muerto || (e as any).estado === 'surgir' || (e as any).sinCuerpo || (e as any).sinPick3d /* (se le habla antes que pegarle: mundo3d/palacio_novia.ts) */) continue; const [px, py] = aPant(e.x, e.y); if (!enP(px, py)) continue; if ((e as any).vecino) { const t = (e as any).habla as string | undefined; if (t && (window as any).__ui?.izq !== 'dialogo') frasesPendientes.push({ txt: t, x: px, y: py - M.altoDe(e) - 14, a: 1, chica: true } as any); if (!(e as any).charla) continue; } const al = M.altoDe(e), an = Math.max(17, al * 0.27); if (!(e as any).dueno) picks.push({ tipo: e.tipo === 'npc' ? 'npc' : 'monstruo', ref: e, x0: px - an, y0: py - al, x1: px + an, y1: py + 8, prof: e.x + e.y }); if (e.tipo !== 'npc') anotarBarra(e as Monstruo, px, py - al - 6); const m = e as Monstruo; if (m.habla && m !== j.jefe && !(e as any).vecino) frasesPendientes.push({ txt: m.habla, x: px, y: py - al - 22, a: 1 } as any); /* (la del jefe con barra sale debajo de la barra) */ }
  if (M.gracia && M.gracia.k > 0.02) { const b = Math.round(H * 0.085 * M.gracia.franjas); if (b > 0) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b + 2); } halosUmbral.length = 0; etiquetasMundo.length = 0; letrerosPend.length = 0; frasesPendientes.length = 0; return; } // (con la cámara metida en la pelea nada de lo que va encima caería en su sitio)
  // el botín, de atrás hacia adelante, y los portales
  montonesDeBotin(j.suelo, dt); if (!(window as any).__caeJefe) for (const s of [...j.suelo].sort((a, b) => a.x + a.y - b.x - b.y)) { if (s.oro && M.oro?.tiene(s)) continue; /* (monedas de verdad: oro3d.ts) */ const [px, py] = aPant(s.x, s.y); if (enP(px, py)) dibujarBotinSuelo(s, px, py, tiempo); } // (mientras cae el jefe de acto nada le tapa la muerte: ni lo que soltó ni los números)
  halosUmbral.length = 0; if (j.portal && j.portal.destino && (j as any).portalZona === z.id) { const [px, py] = aPant(j.portal.x, j.portal.y); picks.push({ tipo: 'portal', ref: j.portal, x0: px - 26, y0: py - 104, x1: px + 26, y1: py + 6, prof: 1e9 }); }
  M.encima?.(ctx, j, aPant); velosJefe(ctx, j, W, H, aPant); barraCanto3d(ctx, j, aPant, tiempo); // (la Abadesa: el humo que ciega y la barra de su canto)
  dibujarBarras(j); if (!(window as any).__sinNumeros && !(window as any).__caeJefe) dibujarNumeros(ctx, j.numeros, aPant, TITULO, j.heroe as any); frasesMonstruos();
  etiquetasMundo.length = 0; letrerosPend.length = 0; for (const sa of z.salidas) { const [px, py] = aPant(...puntoSalida(z, sa)); if (px < -120 || px > W + 120 || py < -140 || py > H + 80) continue; const d = Math.hypot(h.x - sa.cx - 0.5, h.y - sa.cy - 0.5), kn = E.alt ? 1 : Math.max(0, Math.min(1, 6.5 - d)); if (kn <= 0) continue; const rb = rumboSalida(z.id, sa.destino), sellada = !!sa.sello && (h.d.misiones[sa.sello] ?? 0) === 0, aun = !!(window as any).__aun3d?.(sa.destino) /* (en 3D, la que todavía no se cruza: su nombre, sin «Bajar a», que prometía un paso que no hay) */, cr0 = colorUmbral(ZONAS[sa.destino], rb), txt = aun ? '» ' + sa.nombre[opciones.idi] + ' «' : sellada ? (opciones.idi ? '» Sealed: speak with Odran at the Refuge «' : '» Sellada: habla con Odrán en el Refugio «') : '» ' + verboRumbo(rb, opciones.idi) + ' ' + nombreDestino(sa.destino, sa.nombre, opciones.idi) + ' «'; if (aun && camCine.on) continue; /* (mientras la vista la mira, nada encima) */ letrerosPend.push({ txt, px, py: py - (sa.obj ? 96 : 126), pie: sa.obj ? 0 : py + 24, kn, col: aun ? '#b4b0bc' : sellada ? '#c8a8a0' : `rgb(${((cr0[0] + 255 * 2) / 3) | 0},${((cr0[1] + 255 * 2) / 3) | 0},${((cr0[2] + 255 * 2) / 3) | 0})` }); }
}
/** Los letreros de las salidas de este cuadro, en puntos del mundo (los dibuja `dibujarLetrerosSalida` fuera del pase del mundo). */
const letrerosPend: { txt: string; px: number; py: number; kn: number; col: string; pie?: number }[] = [];
/**
 * (el teléfono en pelea, 19 dic 2026, pedido de Rick: "que los portales se les lea bien el nombre, en el teléfono se salían de la pantalla")
 * El letrero de cada salida se dibujaba dentro del pase del mundo, con la letra agrandada por el acercamiento (en el teléfono ×1,6) y
 * esquivando los botones del HUD con otra cuenta de puntos: se salía por los lados o quedaba bajo los botones. Ahora va en puntos de la
 * interfaz, a su tamaño, siempre entero dentro de lo que se ve (pegado al borde o en dos renglones si no entra) y fuera de los
 * rectángulos del HUD (se corre arriba o abajo del que choca). `__letrerosViejos` lo de antes.
 */
export function dibujarLetrerosSalida(margen: { l: number; r: number; t: number; b: number }, tam: number, evitar: [number, number, number, number][] = []) {
  for (const L of letrerosPend) {
    if (L.kn <= 0) continue;
    ctx.save(); ctx.font = `${tam}px Alegreya, Georgia, serif`;
    const libre = W - margen.l - margen.r - 12, lh = Math.round(tam * 1.25);
    let lineas = [L.txt];
    if (ctx.measureText(L.txt).width > Math.min(libre, Math.max(W * 0.55, 300))) {
      // en dos renglones, cortado en el espacio más cerca del medio (los «» quedan en las puntas)
      const ps = [...L.txt.matchAll(/ /g)].map((m) => m.index!), mitad = L.txt.length / 2; let c = -1;
      for (const p of ps) if (p > 2 && p < L.txt.length - 3 && (c < 0 || Math.abs(p - mitad) < Math.abs(c - mitad))) c = p;
      if (c > 0) lineas = [L.txt.slice(0, c), L.txt.slice(c + 1)];
    }
    const tw = Math.min(libre, Math.max(...lineas.map((l) => ctx.measureText(l).width))), w = tw + 12, h = lineas.length * lh + 6;
    let x = Math.max(margen.l, Math.min(W - margen.r - w, L.px * ZM - w / 2)), y = Math.max(margen.t, Math.min(H - margen.b - h, L.py * ZM - h));
    if (L.pie && y > L.py * ZM - h + 12) y = Math.min(H - margen.b - h, L.pie * ZM); // (si arriba del arco no entra, al pie: nunca encima de lo que se ve por la herida)
    // fuera de los rectángulos del HUD: arriba del que choca y, si no entra, abajo
    for (let n = 0; n < 8; n++) {
      const ch = [...Object.values(hud), ...evitar].find((r) => cruzan([x, y, w, h], r)); if (!ch) break;
      const arriba = ch[1] - h - 4, abajo = ch[1] + ch[3] + 4;
      y = arriba >= margen.t && (n < 4 || abajo + h > H - margen.b) ? arriba : abajo <= H - margen.b - h ? abajo : arriba;
      if (y < margen.t) { y = margen.t; x = ch[0] > W / 2 ? Math.max(margen.l, ch[0] - w - 4) : Math.min(W - margen.r - w, ch[0] + ch[2] + 4); }
    }
    etiquetasMundo.push({ txt: L.txt, r: [x, y, w, h] });
    ctx.globalAlpha = L.kn; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.textAlign = 'center'; ctx.fillStyle = L.col;
    lineas.forEach((l, i) => ctx.fillText(l, Math.round(x + w / 2), Math.round(y + 3 + lh * (i + 1) - lh * 0.22)));
    ctx.restore();
  }
  letrerosPend.length = 0;
}

const nieblaBaja = document.createElement('canvas');
const chispasPortal = new Map<number, { x: number; y: number; vx: number; vy: number; t: number; d: number }[]>();
/**
 * El umbral de una salida, vivo: un sello de runas que gira en el piso, y donde no hay puerta un arco de luz con un velo
 * que ondula adentro, dos braseros de fuego de Doom en los pies, un haz que sube y motas en espiral. El color dice a
 * dónde lleva: oro al pueblo, verde azulado a las mazmorras, rojo brasa a las tierras de fuego y luna fría al resto.
 */
const halosUmbral: [number, number, { tipo?: string; tema?: string } | undefined, number, Rumbo?, boolean?, number?][] = [];
/** Cuánto del hueco de una salida se ve (0 a 1) detrás de muros y edificios: su halo, que se suma después de la noche, no brilla a través de la piedra. Una vez por salida. */
const vistoDe = new WeakMap<object, number>();
function salidaVista(z: Juego['zona'], sa: Juego['zona']['salidas'][number], wx: number, wy: number): number { let v = vistoDe.get(sa); if (v === undefined) { const mias = new Set<object>([...(sa.obj ? [sa.obj] : []), ...(sa.piezas ?? [])]); v = 1 - cubierta(regionPortal(wx, wy), wx + wy + 0.5, z.objetos, (o) => mias.has(o)); vistoDe.set(sa, v); } return v; }
function umbralVivo(px: number, py: number, conArco: boolean, dest: { tipo?: string; tema?: string } | undefined, t: number, pulso: number, sem: number, dt: number, rb?: Rumbo) {
  // el color dice el rumbo (brasa baja, azul frío sube, cielo pálido sale a la superficie): antes la escalera de subir y
  // la de bajar de una mazmorra tenían el mismo verde azulado
  const c = colorUmbral(dest, rb), fuego = /infierno|lava|fragua|ceniza/.test(dest?.tema ?? '');
  const pal: 'sagrado' | 'animas' | 'infierno' | 'corona_fria' = dest?.tipo === 'pueblo' ? 'sagrado' : rb === 'bajar' || rb === 'guarida' || fuego ? 'infierno' : rb === 'subir' || rb === 'superficie' ? 'corona_fria' : dest?.tipo === 'mazmorra' ? 'animas' : 'corona_fria';
  const rgba = (a: number, k = 1) => `rgba(${Math.round(c[0] * k)},${Math.round(c[1] * k)},${Math.round(c[2] * k)},${Math.max(0, Math.min(1, a))})`;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = aroEntra(); // (al cortar de una película al juego entra de a poco, como el aro de Thor)
  // la luz que se derrama en el piso
  const g = ctx.createRadialGradient(px, py, 3, px, py, 52); g.addColorStop(0, rgba(0.3 + pulso * 0.1)); g.addColorStop(0.5, rgba(0.1)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
  // el sello: dos aros de trazos que giran al revés y ocho runas entre ellos
  ctx.lineWidth = 1.5;
  for (const [rx, giro, n, a] of [[34, t * 0.5, 14, 0.55], [24, -t * 0.8, 9, 0.4]] as [number, number, number, number][]) {
    ctx.strokeStyle = rgba(a + pulso * 0.2);
    // (los trazos de un aro no se tocan: van en un solo camino y un solo stroke, antes eran uno por trazo)
    if ((window as any).__sinLotes) { for (let i = 0; i < n; i++) { const a0 = giro + (i / n) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(px, py, rx, rx / 2, 0, a0, a0 + (Math.PI * 2 / n) * 0.62); ctx.stroke(); } }
    else { ctx.beginPath(); for (let i = 0; i < n; i++) { const a0 = giro + (i / n) * Math.PI * 2; ctx.moveTo(px + Math.cos(a0) * rx, py + Math.sin(a0) * rx / 2); ctx.ellipse(px, py, rx, rx / 2, 0, a0, a0 + (Math.PI * 2 / n) * 0.62); } ctx.stroke(); }
  }
  for (let i = 0; i < 8; i++) {
    const a = t * 0.5 + (i / 8) * Math.PI * 2, x = px + Math.cos(a) * 29, y = py + Math.sin(a) * 14.5, k = 0.45 + 0.4 * Math.sin(t * 3 + i * 1.7);
    ctx.fillStyle = rgba(k); ctx.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 4); ctx.fillRect(Math.round(x) - 2, Math.round(y) - (i % 2 ? 2 : 0), 4, 1);
  }
  if (conArco) {
    // el portal: un óvalo de pie con un remolino adentro (brazos en espiral que se tragan la luz hacia el ojo) y chispas que
    // se desprenden del borde. Sin marco de piedra: el borde es energía viva que tiembla.
    const cy = py - 46, RX = 23, RY = 42, giro = t * 2.6 + sem;
    // resplandor de afuera
    const gh = ctx.createRadialGradient(px, cy, 8, px, cy, 70); gh.addColorStop(0, rgba(0.22 + pulso * 0.08)); gh.addColorStop(0.55, rgba(0.07)); gh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gh; ctx.beginPath(); ctx.ellipse(px, cy, 44, 70, 0, 0, Math.PI * 2); ctx.fill();
    // el fondo del óvalo: un pozo oscuro (tapa lo de atrás) y encima el remolino
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    const gf = ctx.createRadialGradient(px, cy, 0, px, cy, RY); gf.addColorStop(0, 'rgba(4,3,8,0.96)'); gf.addColorStop(0.7, `rgba(${c[0] >> 3},${c[1] >> 3},${c[2] >> 3},0.92)`); gf.addColorStop(1, `rgba(${c[0] >> 2},${c[1] >> 2},${c[2] >> 2},0.85)`);
    ctx.fillStyle = gf; ctx.beginPath(); ctx.ellipse(px, cy, RX, RY, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, cy, RX, RY, 0, 0, Math.PI * 2); ctx.clip();
    // brazos del remolino: espirales que giran, cada una hecha de tramos que se afinan y se apagan hacia el ojo
    for (let b = 0; b < 5; b++) {
      const a0 = giro + (b / 5) * Math.PI * 2, vel = 1 + (b % 2) * 0.35;
      for (let k = 0; k < 26; k++) {
        const f = k / 26, f2 = (k + 1) / 26, r1 = 1 - f * 0.94, r2 = 1 - f2 * 0.94;
        const a1 = a0 * vel + f * 5.4 + Math.sin(t * 1.7 + b + f * 4) * 0.18, a2 = a0 * vel + f2 * 5.4 + Math.sin(t * 1.7 + b + f2 * 4) * 0.18;
        ctx.strokeStyle = b % 2 ? `rgba(255,250,235,${0.5 * (1 - f) + 0.08})` : rgba(0.85 * (1 - f * 0.8)); ctx.lineWidth = Math.max(0.8, (b % 2 ? 2 : 3.4) * (1 - f * 0.75));
        ctx.beginPath(); ctx.moveTo(px + Math.cos(a1) * RX * r1, cy + Math.sin(a1) * RY * r1); ctx.lineTo(px + Math.cos(a2) * RX * r2, cy + Math.sin(a2) * RY * r2); ctx.stroke();
      }
    }
    // jirones que caen al ojo y el ojo mismo
    for (let i = 0; i < 14; i++) {
      const f = (t * (0.5 + (i % 4) * 0.13) + i * 0.071 + sem) % 1, a = giro * 1.4 + i * 2.39 + f * 4.2, r = 1 - f;
      ctx.fillStyle = i % 3 ? rgba(0.9 * Math.sin(f * Math.PI)) : `rgba(255,255,255,${0.9 * Math.sin(f * Math.PI)})`;
      ctx.fillRect(Math.round(px + Math.cos(a) * RX * r), Math.round(cy + Math.sin(a) * RY * r), i % 2 ? 2 : 1, i % 2 ? 2 : 1);
    }
    const go = ctx.createRadialGradient(px, cy, 0, px, cy, 9 + pulso * 3); go.addColorStop(0, 'rgba(255,255,255,0.95)'); go.addColorStop(0.4, rgba(0.7)); go.addColorStop(1, rgba(0));
    ctx.fillStyle = go; ctx.fillRect(px - 13, cy - 13, 26, 26);
    ctx.restore();
    // el borde: tres pasadas (halo, color, filo blanco) sobre un óvalo que tiembla
    for (const [w, col] of [[10, rgba(0.13 + pulso * 0.05)], [4.5, rgba(0.62 + pulso * 0.2)], [1.4, `rgba(255,250,235,${0.8 + pulso * 0.2})`]] as [number, string][]) {
      ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, d = 1 + 0.035 * Math.sin(a * 7 + t * 9 + sem) + 0.02 * Math.sin(a * 13 - t * 14); const x = px + Math.cos(a) * RX * d, y = cy + Math.sin(a) * RY * d; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.closePath(); ctx.stroke();
    }
    // rayitos que corren por el borde
    for (let i = 0; i < 3; i++) {
      const a = (t * (1.9 + i * 0.7) + i * 2.1 + sem) % (Math.PI * 2), l = 0.5 + 0.2 * Math.sin(t * 5 + i);
      ctx.strokeStyle = `rgba(255,255,255,${0.7 + 0.3 * Math.sin(t * 23 + i * 5)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, cy, RX, RY, 0, a, a + l); ctx.stroke();
    }
    // chispas que el borde escupe hacia afuera y caen
    const ch = (chispasPortal.get(sem) ?? chispasPortal.set(sem, []).get(sem)!);
    if (ch.length < 46) for (let n = 0; n < 2; n++) if (Math.random() < 0.85) {
      const a = Math.random() * Math.PI * 2, v = 28 + Math.random() * 60, tg = (Math.random() < 0.5 ? 1 : -1) * 34;
      ch.push({ x: Math.cos(a) * RX, y: Math.sin(a) * RY, vx: Math.cos(a) * v - Math.sin(a) * tg, vy: Math.sin(a) * v + Math.cos(a) * tg - 12, t: 0, d: 0.35 + Math.random() * 0.7 });
    }
    for (let i = ch.length - 1; i >= 0; i--) {
      const q = ch[i]; q.t += dt; if (q.t > q.d) { ch.splice(i, 1); continue; }
      q.vy += 130 * dt; q.vx *= 1 - 1.2 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      const k = 1 - q.t / q.d, X = Math.round(px + q.x), Y = Math.round(cy + q.y);
      ctx.fillStyle = k > 0.6 ? `rgba(255,255,255,${k})` : rgba(k * 1.3); ctx.fillRect(X, Y, k > 0.5 ? 2 : 1, k > 0.5 ? 2 : 1);
      // estela corta
      ctx.fillStyle = rgba(k * 0.45); ctx.fillRect(Math.round(X - q.vx * 0.03), Math.round(Y - q.vy * 0.03), 1, 1);
    }
    // el haz que sube por encima y el fuego vivo en el pie
    const gz = ctx.createLinearGradient(0, cy - RY - 60, 0, cy - RY + 6); gz.addColorStop(0, rgba(0)); gz.addColorStop(1, rgba(0.14 + pulso * 0.08));
    ctx.fillStyle = gz; ctx.fillRect(px - 4, cy - RY - 60, 8, 66);
    if (!(window as any).__sinFuego) llamaViva(ctx, pal, px, py + 3, 30, 22, dt, 0.75);
  }
  // motas en espiral y alguna chispa que salta
  for (let i = 0; i < 10; i++) {
    const f = (t * 0.4 + i / 10 + sem * 0.13) % 1, a = f * 7 + i * 2.4, r = (conArco ? 17 : 22) * (1 - f * 0.45), x = px + Math.cos(a) * r, y = py - 3 - f * (conArco ? 84 : 62) + Math.sin(a) * r * 0.25;
    ctx.fillStyle = i % 4 ? rgba(Math.sin(f * Math.PI) * 0.85) : `rgba(255,255,255,${Math.sin(f * Math.PI) * 0.9})`; ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 1, i % 3 ? 2 : 1);
  }
  ctx.restore();
}

/**
 * El rumbo en el aire: tres cheurones de pixel con canto oscuro que caen (bajar, guarida) o suben (subir, superficie)
 * sobre el umbral, para que de lejos se sepa si esa escalera baja o sube aunque el sprite quede en la sombra. Van después
 * de la luz, con los nombres: dentro del orden los tapaba la propia escalera.
 */
function cheuronesRumbo(px: number, py: number, conArco: boolean, c: [number, number, number], rb: Rumbo | undefined, t: number) {
  const baja = rb === 'bajar' || rb === 'guarida', sube = rb === 'subir' || rb === 'superficie';
  if (!(baja || sube) || (window as any).__sinRumbos) return;
  ctx.save();
  const y0 = py - (conArco ? 104 : 84);
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.7 + i / 3) % 1, a = Math.sin(f * Math.PI), yy = Math.round(y0 + (baja ? f : 1 - f) * 18), d = baja ? 1 : -1;
    for (const [col, ex] of [['0,0,0', 1], [`${c[0]},${c[1]},${c[2]}`, 0]] as [string, number][]) {
      ctx.globalCompositeOperation = ex ? 'source-over' : 'lighter';
      ctx.fillStyle = `rgba(${col},${(ex ? 0.55 : 1) * a})`;
      for (let q = 0; q <= 5; q++) { const x1 = Math.round(px - 6 + q), x2 = Math.round(px + 6 - q), y1 = yy + d * q; ctx.fillRect(x1 - ex, y1 - ex, 2 + ex * 2, 2 + ex * 2); ctx.fillRect(x2 - 1 - ex, y1 - ex, 2 + ex * 2, 2 + ex * 2); }
    }
  }
  ctx.restore();
}
const GOTA = [['#4a0607', '#7d0e0d', '#c23a2c'], ['#14131b', '#2b2836', '#5d5870'], ['#1e3207', '#3f6411', '#8fbf38']];
function gotaAire(p: Juego['particulas'][number], x: number, y: number, pal: number) {
  const vx = (p.vx - p.vy) * 16, vy = (p.vx + p.vy) * 8 - p.vz, v = Math.hypot(vx, vy) || 1, L = Math.min(9, v * 0.035), n = Math.max(1, Math.round(L)), C = GOTA[pal], X = Math.round(x), Y = Math.round(y), g = p.tam >= 2.1 ? 2 : 1; ctx.globalAlpha = 1;
  ctx.fillStyle = C[0]; for (let i = n; i >= 1; i--) ctx.fillRect(X - Math.round((vx / v) * i), Y - Math.round((vy / v) * i), i > n * 0.55 ? 1 : g, 1);
  ctx.fillStyle = C[1]; ctx.fillRect(X, Y, g, g); if (g > 1) { ctx.fillStyle = C[2]; ctx.fillRect(X, Y, 1, 1); }
}
const bocanadas = new Map<string, HTMLCanvasElement>();
/** Un color de CSS en números, una vez por color y en un lienzo de lectura (25 dic 2026: leerlo del lienzo de cada bocanada hacía esperar a la tarjeta). */
const rgbs = new Map<string, [number, number, number]>(); let rgbCtx: CanvasRenderingContext2D | null = null;
function rgbDe(color: string): [number, number, number] {
  let v = rgbs.get(color); if (v) return v; if (!rgbCtx) { const c = document.createElement('canvas'); c.width = c.height = 1; rgbCtx = c.getContext('2d', { willReadFrequently: true })!; }
  rgbCtx.globalCompositeOperation = 'copy'; rgbCtx.fillStyle = color; rgbCtx.fillRect(0, 0, 1, 1); const d = rgbCtx.getImageData(0, 0, 1, 1).data; v = [d[0]!, d[1]!, d[2]!]; rgbs.set(color, v); return v;
}
/** Una bocanada de humo a la grilla del mundo (23 dic 2026: eran círculos planos y transparentes que de cerca se leían como cuadrados grises): borde deshecho por el ruido, más clara arriba a la izquierda y a escalones tramados, como el resto del pixel art. `__humoViejo` lo de antes. */
function bocanada(color: string, r: number, v: number): HTMLCanvasElement {
  const q = `${color}|${r}|${v}`, ya = bocanadas.get(q); if (ya) return ya; const n = r * 2 + 1, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!, im = g.createImageData(n, n), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const [R0, G0, B0] = rgbDe(color), h = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + v * 53.3 + 7) * 43758.5453; return s - Math.floor(s); }, ru = (x: number, y: number) => { const a = Math.floor(x), b = Math.floor(y), p = x - a, w = y - b, u = p * p * (3 - 2 * p), t = w * w * (3 - 2 * w); return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - t) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * t; };
  const e = 3.4 / r; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x - r) / r, dy = (y - r) / r, d = Math.hypot(dx, dy), f = ru(x * e + 11, y * e + 5) * 0.62 + ru(x * e * 2.3, y * e * 2.3 + 9) * 0.38, a = Math.max(0, Math.min(1, (1 - d) * 1.7 - 0.95 + f * 1.15)), niv = Math.floor(a * 5 + (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 5; if (niv <= 0) continue;
    const L = 0.82 + 0.34 * Math.max(-1, Math.min(1, -(dx + dy) * 0.55 + (f - 0.5) * 1.3)), i = (y * n + x) * 4; im.data[i] = R0 * L; im.data[i + 1] = G0 * L; im.data[i + 2] = B0 * L; im.data[i + 3] = niv * 150; } g.putImageData(im, 0, 0);
  if (bocanadas.size > 400) bocanadas.clear(); bocanadas.set(q, c); return c;
}
function pintaParticula(p: Juego['particulas'][number]) {
  const [px, py] = aPant(p.x, p.y);
  const k = 1 - p.t / p.dur;
  // (la sangre en el aire, 23 dic 2026: una gota con su cola hacia donde viene, que no se desvanece: cae y mancha el piso)
  if (p.tipo === 'sangre' && sangreViva()) { const pal = ((p as any).pal ??= palDe(p.color)) as number; if (pal >= 0) { if (p.z <= 0) { if (!(p as any).cayo) { (p as any).cayo = true; gotaPiso(p.x, p.y, pal); } return; } gotaAire(p, px, py - p.z, pal); return; } }
  if (p.tipo === 'humo' && !(window as any).__humoViejo) { const r = Math.max(3, Math.round(p.tam * (1.2 + 1.15 * Math.sqrt(1 - k)))), b = bocanada(p.color, r, (p as any).v3 ??= Math.floor(Math.random() * 4)); ctx.globalAlpha = Math.min(1, p.t / 0.08) * Math.pow(Math.max(0, k), 0.8) * 0.8; ctx.drawImage(b, Math.round(px - r), Math.round(py - p.z - r)); return; }
  if ((p.tipo === 'chispa' || p.tipo === 'brasa') && !(window as any).__chispasCuadradas) { chispa(ctx, px, py - p.z, (p.vx - p.vy) * 16, (p.vx + p.vy) * 8 - (p.z > 0 ? p.vz : 0), p.tam, p.color, k); return; } // (27 dic 2026, render/chispas.ts: un punto al blanco con su cola)
  ctx.globalAlpha = Math.max(0, p.tipo === 'humo' ? k * 0.35 : k);
  ctx.fillStyle = p.color;
  if (p.tipo === 'humo') { ctx.beginPath(); ctx.arc(px, py - p.z, p.tam * (2 - k), 0, Math.PI * 2); ctx.fill(); }
  else ctx.fillRect(px - p.tam / 2, py - p.z - p.tam / 2, p.tam, p.tam);
}
function dibujarRaw(raw: any[], x: number, y: number) {
  const q: Cuadro = { img: null, atlas: raw[0], x: raw[1], y: raw[2], w: raw[3], h: raw[4], ax: raw[5], ay: raw[6] };
  dibujar(ctx, q, x, y);
}
let heroeDibujo: { x: number; y: number } | null = null;
/** Lo que dice un jefe o un campeón al verte: encima de todo, en una placa oscura que se lee, dentro de la pantalla. */
const frasesPendientes: { txt: string; x: number; y: number; a: number }[] = [];
function frasesMonstruos() {
  // (las frases de los jefes de zona son de dos o tres renglones: se cortan a lo ancho de la placa, como mucho 3)
  ctx.save();
  for (const f of frasesPendientes) {
    const ch = !!(f as any).chica && !(window as any).__fraseGrande, tam = ch ? 9 : 14; // (lo que se le oye a un vecino es un murmullo sobre su cabeza, no el cartel de un jefe)
    const lin = envolver(f.txt, Math.min(W - 40, ch ? 150 : 400), tam, TITULO).slice(0, 3);
    ctx.font = `italic ${tam}px ${TITULO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lh = ch ? 12 : 18, w = Math.max(...lin.map((l) => ctx.measureText(l).width)) + 22, h = lin.length * lh + 4;
    const x = Math.round(Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, f.x))), y = Math.round(Math.max(h / 2 + 6, f.y - (lin.length - 1) * lh / 2));
    ctx.globalAlpha = f.a * (ch ? 0.62 : 0.86); ctx.fillStyle = '#0a0706'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.globalAlpha = f.a * (ch ? 0.35 : 1); ctx.strokeStyle = ch ? '#8a7a5a' : '#6a2a1a'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(x - w / 2) + 0.5, Math.round(y - h / 2) + 0.5, Math.round(w) - 1, h - 1);
    lin.forEach((l, i) => { const yy = y - (lin.length - 1) * lh / 2 + i * lh; ctx.fillStyle = '#000'; ctx.globalAlpha = f.a; ctx.fillText(l, x + 1, yy + 1); ctx.fillStyle = ch ? '#e8d8b4' : '#ffb080'; ctx.fillText(l, x, yy); });
  }
  ctx.restore(); frasesPendientes.length = 0;
}
// Lo que es plano de verdad (anillos, ondas, charcos, círculos): va debajo de todo lo que está de pie. Si se pintara
// en su sitio del orden, la parte de atrás de un anillo grande quedaba encima del pie de las lápidas de más atrás.
const PISO_FX = /nova|onda|circulo|suelo|charco|glifo|anillo|grito|temblor|grieta|runas|aterrizaje|golpe_piso|curacion_area|estallido_mana|remolino|ondas|burbujas|toxico|sello_lacre/;
/** Lo que nace en el piso pero se levanta (manos, tentáculos, pilares, lo que surge, nubes): va de pie, en su sitio. (El charco tóxico es sobre todo vapor: por filas, el muro de atrás lo cortaba en escalones.) */
const ALZADO_FX = /charco_toxico|pilar|manos|tentaculos|surge|trueno|nube|columna|geiser|puas|espinas|raices|muro|cerco/;
/** ¿Este efecto se ordena con el mundo? Todos menos los partidos (ya van ordenados), el arco de cadena y los de pantalla entera. */
function enOrden(e: Efecto): boolean {
  if ((window as any).__efectosEncima || e.id === 'arco_cadena' || ((e as any).partido && !(window as any).__sinPartir)) return false;
  if (e.id.startsWith('pfx:')) { const d = efectoPfx(e.id.slice(4)); if (d?.capa === 'pantalla') return false; }
  return true;
}
/** La columna de luz del Coro de los sellos y del Ascenso del espíritu nace en el héroe: va detrás del cuerpo (encima lo
 * lavaba a blanco a pleno día y no se veía quién la pedía). */
function colDetras(j: Juego, e: Efecto): boolean { const hab = (e as any).hab; return poderesVivos() && (hab === 'coro_sellos' || hab === 'ascenso_espiritu') && Math.hypot(e.x - j.heroe.x, e.y - j.heroe.y) < 0.6; }
function esDePiso(e: Efecto): boolean {
  if (ALZADO_FX.test(e.id)) return false;
  if (e.id.startsWith('pfx:')) { const d = efectoPfx(e.id.slice(4)); return d?.capa === 'piso' || PISO_FX.test(e.id); }
  return PISO_FX.test(e.id);
}
/**
 * El arco del golpe. Visto en video, el golpe básico no se leía: el brazo subía y bajaba pero la hoja no dejaba nada y el
 * ojo no sabía por dónde había pasado. Acá se guarda dónde estuvo la hoja en cada cuadro del ataque (relativo al cuerpo)
 * y se pinta lo que barrió entre uno y otro como una cinta de luz que se apaga en un quinto de segundo, más un filo
 * claro en la hoja mientras baja. Del color del arma viva, o acero. Va para el héroe y para todo enemigo con arma.
 */
const estelas = new WeakMap<object, { s: [number, number, number, number, number][]; ult: string; atq: number }>();
function estelaArma(j: Juego, e: Ent, q: Cuadro, px: number, py: number, esc: number, tiempo: number) {
  const h = q.hoja!, melee = e.acc === 'atacar' && !(e as any).aDist && !(e.tipo === 'heroe' && j.heroe.c.distancia);
  let st = estelas.get(e);
  if (!melee) { if (st && st.s.length && tiempo - st.s[st.s.length - 1][4] > 0.25) st.s.length = 0; if (!st || !st.s.length) return; }
  if (!st) { st = { s: [], ult: '', atq: 0 }; estelas.set(e, st); }
  if (melee) {
    // puños y garras casi no tienen hoja: se les da un largo mínimo para que el golpe también deje su trazo
    let x0 = h[0] * esc, y0 = h[1] * esc, x1 = h[2] * esc, y1 = h[3] * esc; const l = Math.hypot(x1 - x0, y1 - y0);
    // (y como el puño no gira sino que sale recto, el trazo se arma del hombro al puño: una ráfaga corta hacia adelante)
    const puno = l < 9;
    if (puno) { const [vx, vy] = DIR_VEC[e.dir] ?? [0, 1], ux = (vx - vy) * 0.71, uy = (vx + vy) * 0.355, n = Math.hypot(ux, uy) || 1; x1 = x0 + (ux / n) * 6; y1 = y0 + (uy / n) * 6; x0 -= (ux / n) * 14; y0 -= (uy / n) * 14; }
    (st as any).puno = puno;
    if (e.tipo === 'heroe' && varaDruidaB(j)) { x0 = x1 - (x1 - x0) * 0.16; y0 = y1 - (y1 - y0) * 0.16; } // (druida B) solo el cristal barre
    const k = `${h[0]},${h[1]},${h[2]},${h[3]}`;
    if (e.t < 0.05 && st.atq !== Math.floor(tiempo * 4)) { st.s.length = 0; st.atq = Math.floor(tiempo * 4); }
    if (k !== st.ult) { st.ult = k; st.s.push([x0, y0, x1, y1, tiempo]); while (st.s.length > 7 && (!hayBarrido() || st.s.length > 30 || tiempo - st.s[0][4] > 0.4)) st.s.shift(); }
  }
  // con arma viva el arco es de su materia: cuerpo del color del elemento, más espeso, y el filo de su color caliente
  const viva = e.tipo === 'heroe' && j.heroe.c.vivo ? estiloEstela(j.heroe.c.vivo) : e.tipo === 'heroe' && varaDruidaB(j) ? { cuerpo: '70,200,90', filo: '200,255,200', centro: '150,255,150', k: 0.8 } : null; // (druida B) la estela del cristal, verde
  // (el arma que luce: la de rareza y nivel altos deja una estela más larga, más viva y del color de su rareza, render/peso_poder.ts)
  const lujo = e.tipo === 'heroe' ? lujoArma(j) : null;
  // (23 dic 2026: la hoja pinta lo que barre, render/barrido.ts)
  if (hayBarrido() && !(st as any).puno) { const el = e.tipo === 'heroe' ? (j.heroe.c.vivo as string | undefined) : undefined, tv = el ? TONOS_VIVO[el] : e.tipo === 'heroe' && varaDruidaB(j) ? TONOS_VIVO.veneno : null, tn = tv ? tonosDe(...tv) : lujo && lujo.k > 0.15 ? tonosDe('#2a2c38', `rgb(${lujo.rgb})`, '#fffaf0') : e.tipo === 'heroe' ? tonosDe(...TONOS_VIVO.acero) : tonosDe('#2c1c18', '#a8705c', '#ffe4d0');
    const cv = !!el && hayCinta(), vara = cv && /baculo|cetro|varita/.test(j.heroe.c.tipoArma); // (23 dic 2026: la hoja viva ya deja su lámina encendida, render/cinta_fuego.ts: la estela de color va fina debajo, y en la vara, que es larga, casi nada)
    barrido(ctx, st.s as any, px, py, tiempo, { tonos: tn, dur: (tv ? 0.2 : 0.15) * (1 + 0.4 * (lujo?.k ?? 0)), alc: 1.03, lleno: vara ? 0.2 : cv ? 0.5 : tv ? 0.7 : 0.55, k: vara ? 0.8 : e.tipo === 'heroe' ? 1 : 0.85 }); return; }
  const DUR = (viva ? 0.24 : 0.2) * (1 + 0.5 * (lujo?.k ?? 0)), rgb = viva?.cuerpo ?? (e.tipo === 'heroe' ? lujo && lujo.k > 0.15 ? lujo.rgb : '235,240,255' : '255,214,190'), filo = viva?.filo ?? '255,255,255', kv = (viva ? viva.k : 1) * (1 + 0.6 * (lujo?.k ?? 0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if ((st as any).puno) {
    // el golpe de puño: tres líneas de velocidad detrás del puño en el cuadro en que sale, y un destello chico en el nudillo
    for (let i = 1; i < st.s.length; i++) { const a = st.s[i - 1], b = st.s[i], edad = tiempo - b[4]; if (edad > 0.14) continue;
      const mov = Math.hypot(b[2] - a[2], b[3] - a[3]); if (mov < 3) continue; const al = (1 - edad / 0.14) * Math.min(1, mov / 8);
      const dx = b[2] - b[0], dy = b[3] - b[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
      for (const o of [-3, 0, 3]) { const g = ctx.createLinearGradient(px + b[0], py + b[1], px + b[2], py + b[3]); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(255,255,255,${(o ? 0.5 : 0.9) * al})`); ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(px + b[0] + nx * o), Math.round(py + b[1] + ny * o)); ctx.lineTo(Math.round(px + b[2] + nx * o), Math.round(py + b[3] + ny * o)); ctx.stroke(); }
      ctx.fillStyle = `rgba(255,255,255,${al})`; ctx.fillRect(Math.round(px + b[2]) - 1, Math.round(py + b[3]) - 1, 3, 3); }
    ctx.restore(); return;
  }
  for (let i = 1; i < st.s.length; i++) {
    const a = st.s[i - 1], b = st.s[i], edad = tiempo - b[4]; if (edad > DUR) continue;
    // solo cuenta lo que de verdad barre: si la hoja casi no se movió entre cuadros, no hay arco
    const mov = Math.hypot(b[2] - a[2], b[3] - a[3]); if (mov < 5) continue;
    const al = (1 - edad / DUR) ** 1.5 * Math.min(1, mov / 16);
    // la hoja gira alrededor de la mano: el barrido se arma en gajos por ángulo (un arco curvo, no un triángulo plano),
    // más tenue hacia atrás y vivo en el filo de adelante
    const a0 = Math.atan2(a[3] - a[1], a[2] - a[0]), l0 = Math.hypot(a[2] - a[0], a[3] - a[1]), l1 = Math.hypot(b[2] - b[0], b[3] - b[1]);
    let da = Math.atan2(b[3] - b[1], b[2] - b[0]) - a0; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    const N = Math.max(3, Math.min(9, Math.ceil(Math.abs(da) / 0.22)));
    const pt = (u: number, r: number): [number, number] => { const an = a0 + da * u, l = (l0 + (l1 - l0) * u) * r; return [px + a[0] + (b[0] - a[0]) * u + Math.cos(an) * l, py + a[1] + (b[1] - a[1]) * u + Math.sin(an) * l]; };
    for (let n = 0; n < N; n++) {
      const u0 = n / N, u1 = (n + 1) / N, k = al * (0.25 + 0.75 * u1 * u1);
      const [ax, ay] = pt(u0, 0.45), [bx, by] = pt(u0, 1), [cx, cy] = pt(u1, 1), [dx, dy] = pt(u1, 0.45);
      const g = ctx.createLinearGradient((ax + dx) / 2, (ay + dy) / 2, (bx + cx) / 2, (by + cy) / 2);
      g.addColorStop(0, `rgba(${rgb},0)`); if (viva) g.addColorStop(0.72, `rgba(${rgb},${0.26 * k * kv})`); g.addColorStop(1, `rgba(${viva ? viva.centro : rgb},${Math.min(1, 0.62 * k * kv)})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.lineTo(dx, dy); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(${filo},${Math.min(1, 0.8 * k * kv)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
    }
  }
  ctx.restore();
}
/**
 * La luz que sale de un cofre al abrirse: nace en la boca cuando la tapa despega, crece con ella, echa un abanico de
 * rayos hacia arriba y se apaga dejando el resplandor del oro. Todo a puntos enteros y sumado como luz, sobre el cofre
 * del juego (que se abre con sus propios cuadros) y en su mismo lugar del orden de fondo.
 */
function luzCofre(px0: number, py0: number, t: number, k: number, col: string) {
  const px = Math.round(px0), py = Math.round(py0) - 12;
  const sube = Math.max(0, Math.min(1, (t - 0.18) / 0.3)), baja = Math.max(0, Math.min(1, (2.6 - t) / 1.5)), a = sube * baja; if (a <= 0) return;
  const golpe = Math.max(0, 1 - Math.abs(t - 0.5) / 0.28);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // el resplandor en la boca
  { const r = (26 + golpe * 22) * k, g = ctx.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, col + 'cc'); g.addColorStop(0.35, col + '55'); g.addColorStop(1, col + '00'); ctx.globalAlpha = a * (0.55 + golpe * 0.45); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2); }
  // el abanico de rayos: tiras de un punto que suben desde la boca, cada una con su largo y su parpadeo
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) / 4, ang = -Math.PI / 2 + u * 0.62, par = 0.6 + 0.4 * Math.sin(t * 9 + i * 2.3), largo = (30 + (i % 3) * 12 + golpe * 26) * k * sube;
    const g = ctx.createLinearGradient(px, py, px + Math.cos(ang) * largo, py + Math.sin(ang) * largo); g.addColorStop(0, '#fff4d0'); g.addColorStop(0.3, col); g.addColorStop(1, col + '00');
    ctx.globalAlpha = a * par * 0.5; ctx.strokeStyle = g; ctx.lineWidth = i % 2 ? 1 : 2; ctx.beginPath(); ctx.moveTo(px + u * 7 * k, py); ctx.lineTo(Math.round(px + u * 7 * k + Math.cos(ang) * largo), Math.round(py + Math.sin(ang) * largo)); ctx.stroke();
  }
  // motas de oro que suben despacio
  ctx.fillStyle = '#fff0b8';
  for (let i = 0; i < 10; i++) { const v = (t * 0.55 + i * 0.137) % 1, x = px + Math.round(Math.sin(i * 7.1 + t * 1.3) * (6 + i * 1.4) * k), y = py - Math.round(v * 46 * k); ctx.globalAlpha = a * (1 - v) * 0.9; ctx.fillRect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  ctx.restore();
}
function dibujarEfecto(e: Efecto, _t: number) {
  if (e.id === 'arco_cadena' || sinHorneado(e)) return;
  { const c = (window as any).__horneadosVistos; if (c) { const k = e.id + '|' + ((e as any).hab ?? ''); c[k] = (c[k] ?? 0) + 1; } } // (pruebas: qué efectos de la biblioteca vieja todavía se dibujan, `_m_horneados.cjs`)
  // (el glifo horneado de la trampa armada: ahora la trampa misma late, render/presencias.ts)
  if (e.id === 'glifo_trampa' && presenciasVivas()) return;
  if (e.id === 'combustion') { if (poderesVivos()) { const [px, py] = aPant(e.x, e.y); dibujarCombustion(ctx, e, px, py); } else if (e.t >= 0.2) dibujarEfecto({ ...e, id: 'explosion_fuego', t: e.t - 0.2 } as Efecto, _t); return; }
  if (e.id.startsWith('pfx:')) { const [px, py] = aPant(e.x, e.y);
    // (un efecto cortado antes de su final se apaga en su último cuarto de segundo en vez de desaparecer de golpe)
    const corte = (e as any).corte ? Math.max(0, Math.min(1, ((e.dur ?? 9) - e.t) * 4)) : 1; if (corte < 1) ctx.globalAlpha = corte;
    // un efecto grande y opaco plantado encima del héroe (una nova de hielo, una polvareda) lo dejaba tapado medio
    // segundo: ese se pinta a media fuerza para que el cuerpo se siga leyendo. Los de luz ya bajan solos
    { const def = efectoPfx(e.id.slice(4)), hj = heroeDibujo; if (def && hj && def.mezcla !== 'aditiva' && def.mezcla !== 'sumar' && def.capa !== 'pantalla' && (def.caja[2] - def.caja[0]) * Math.min(2, def.escala * (e.escala ?? 1)) > 170 && Math.hypot(e.x - hj.x, e.y - hj.y) < 1.4) ctx.globalAlpha *= 0.6; }
    // (sexta pasada) la carga de rayo del Puño de dios va a media fuerza: su onda y sus rayos ya dicen el golpe
    if ((e as any).hab === 'puno_dios' && !(window as any).__blancoQuinta) ctx.globalAlpha *= 0.45;
    dibujarPfx(ctx, e.id.slice(4), e.t, px, py - (e.z ?? 0), { dir: e.dir, escala: e.escala }); ctx.globalAlpha = 1; return; }
  const meta = manifiesto().wm?.[e.id];
  const [px, py] = aPant(e.x, e.y);
  if (!meta) return;
  const dn = DIRS[(e.dir ?? 0) % 8];
  const fs = manifiesto().w?.[`${e.id}/${meta.dir ? dn : 's'}`]; if (!fs) return;
  let i = Math.floor((e.t * 25) / meta.t);
  if (meta.bucle) i %= fs.length; else if (i >= fs.length) return;
  const raw = fs[i];
  const q: Cuadro = { img: null, atlas: raw[0], x: raw[1], y: raw[2], w: raw[3], h: raw[4], ax: raw[5], ay: raw[6] };
  const k = e.dur && meta.bucle ? Math.min(1, (e.dur - e.t) * 3) : 1;
  // (tercera pasada) los horneados grandes de luz y rayo (columnas, castigos, relámpagos) van más tenues de día: en las
  // dunas las definitivas quemaban a blanco el centro de la pantalla
  const dia = (meta.elem === 'luz' || meta.elem === 'rayo') && (e.escala ?? 1) >= 1.2 && !(window as any).__fogonazoParejo ? 0.6 + 0.4 * nochePfx() : 1;
  ctx.globalAlpha = Math.max(0, k) * dia * alfaEf;
  dibujar(ctx, q, px, py - (e.z ?? 0), e.escala);
  ctx.globalAlpha = 1;
}
/**
 * Un relámpago en vivo de (ax, ay) a (bx, by): línea quebrada que cambia cada cuadro, con resplandor azul ancho, cuerpo
 * celeste y núcleo blanco, y dos ramas cortas que se abren. `k` 1 recién nacido, 0 apagado.
 */
function rayo(ax: number, ay: number, bx: number, by: number, k: number) {
  const dx = bx - ax, dy = by - ay, largo = Math.hypot(dx, dy) || 1, nx = -dy / largo, ny = dx / largo;
  const seg = Math.max(4, Math.round(largo / 13)), pts: [number, number][] = [[ax, ay]];
  for (let i = 1; i < seg; i++) { const t = i / seg, d = (R() - 0.5) * 22 * Math.sin(t * Math.PI); pts.push([ax + dx * t + nx * d, ay + dy * t + ny * d]); }
  pts.push([bx, by]);
  const traza = (ps: [number, number][]) => { ctx.beginPath(); ctx.moveTo(ps[0][0], ps[0][1]); for (let i = 1; i < ps.length; i++) ctx.lineTo(ps[i][0], ps[i][1]); ctx.stroke(); };
  const ramas: [number, number][][] = [];
  for (let r = 0; r < 2; r++) { const i = 1 + Math.floor(R() * (pts.length - 2)), [x0, y0] = pts[i], a = Math.atan2(dy, dx) + (R() - 0.5) * 1.6, l = 10 + R() * 16; ramas.push([[x0, y0], [x0 + Math.cos(a) * l * 0.5 + (R() - 0.5) * 6, y0 + Math.sin(a) * l * 0.5 + (R() - 0.5) * 6], [x0 + Math.cos(a) * l, y0 + Math.sin(a) * l]]); }
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [w, c] of [[9, `rgba(70,120,255,${0.22 * k})`], [4, `rgba(150,190,255,${0.7 * k})`], [1.5, `rgba(255,255,255,${Math.min(1, k * 1.4)})`]] as [number, string][]) {
    ctx.lineWidth = w; ctx.strokeStyle = c; traza(pts);
    if (w < 9) { ctx.lineWidth = w * 0.6; for (const rm of ramas) traza(rm); }
  }
  // el destello donde nace y donde cae
  for (const [x, y, r] of [[ax, ay, 9], [bx, by, 13]] as [number, number, number][]) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.9 * k})`); g.addColorStop(0.4, `rgba(150,190,255,${0.5 * k})`); g.addColorStop(1, 'rgba(70,120,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.restore();
}
const ambJefe: { k: number; m: { x: number; y: number; v: number; f: number; s: number }[] } = { k: 0, m: [] };
// Los objetos de la zona en cubetas de 8 x 8 casillas: el cuadro solo recorre las que tocan la pantalla (en el cementerio
// eran miles por cuadro) y los rasgos que salen del nombre se calculan una vez por objeto, no en cada cuadro.
const CUB = 8;
const cubetas = new WeakMap<object, { n: number; W: number; H: number; c: (typeof objsTipo)[]; altos: typeof objsTipo }>();
/** Al volver de una película que termina en el juego (la llegada), el aro de los aliados entra de a poco (1,2 s), no de golpe. */
const aroEntra = () => { const t0 = (window as any).__finCineJuego as number | undefined; return t0 ? Math.min(1, Math.max(0, (performance.now() - t0) / 1200)) : 1; };
/** Las películas cambian los objetos de su copia de la zona (sacan lo que tapa, ponen velas): que las cubetas se rearmen. */
export function olvidarCubetas(z: object) { cubetas.delete(z); }
let objsTipo: any[] = [];
function objetosVisibles(z: Juego['zona']): any[] {
  let cb = cubetas.get(z);
  if (!cb || cb.n !== z.objetos.length) {
    const W2 = Math.ceil(z.W / CUB) + 1, H2 = Math.ceil(z.H / CUB) + 1, c: any[][] = Array.from({ length: W2 * H2 }, () => []);
    for (const o of z.objetos) { const bx = Math.max(0, Math.min(W2 - 1, Math.floor(o.cx / CUB))), by = Math.max(0, Math.min(H2 - 1, Math.floor(o.cy / CUB))); c[by * W2 + bx].push(o); }
    cb = { n: z.objetos.length, W: W2, H: H2, c, altos: z.objetos.filter((o) => (objetoMeta(o.id, o.v)?.f?.[0]?.ay ?? 0) > 420) }; cubetas.set(z, cb);
  }
  // las casillas que ve la pantalla (con margen: lo alto se ve desde lejos y lo que se mece se sale un poco)
  const esq = [aMundo(-260, -80), aMundo(W + 260, -80), aMundo(-260, H + 420), aMundo(W + 260, H + 420)];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of esq) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const bx0 = Math.max(0, Math.floor(x0 / CUB) - 1), bx1 = Math.min(cb.W - 1, Math.floor(x1 / CUB) + 1), by0 = Math.max(0, Math.floor(y0 / CUB) - 1), by1 = Math.min(cb.H - 1, Math.floor(y1 / CUB) + 1);
  objsTipo.length = 0;
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) { const l = cb.c[by * cb.W + bx]; for (let i = 0; i < l.length; i++) objsTipo.push(l[i]); }
  // (25 dic 2026: lo más alto que el margen de abajo, por su dibujo y no por su pie. Cuando la cámara subía a la cima de un monumento, el pie quedaba tan abajo que la pieza entera se dejaba de pintar)
  if (!(window as any).__altosPorPie) for (const o of cb.altos) { const bx = Math.max(0, Math.min(cb.W - 1, Math.floor(o.cx / CUB))), by = Math.max(0, Math.min(cb.H - 1, Math.floor(o.cy / CUB))); if (bx >= bx0 && bx <= bx1 && by >= by0 && by <= by1) continue; const q = objetoMeta(o.id, o.v)?.f?.[0]; if (!q) continue; const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); if (px - q.ax < W && px - q.ax + q.w > 0 && py - q.ay < H && py - q.ay + q.h > 0) objsTipo.push(o); }
  return objsTipo;
}
const flagsCache = new WeakMap<object, { v: string; cuelga: boolean; meceMas: boolean; mece: boolean; blanda: boolean }>();
function flagsObj(o: { id: string; v: string }) {
  let f = flagsCache.get(o);
  if (!f || f.v !== o.v) { const idv = o.id + '|' + o.v, cuelga = CUELGA.test(idv), mece = MECE.test(o.id); f = { v: o.v, cuelga, mece, meceMas: !cuelga && !mece && MECE_MAS.test(idv), blanda: BLANDA.test(o.id) }; flagsCache.set(o, f); }
  return f;
}
/** Lo que el viento mece: árboles, matas, pasto, estandartes y toldos. Lo BLANDO además se aparta de quien lo pisa. */
const MECE = /^(arb_(roble|sauce|pino_alto|pino_bajo|abeto|cipres|palmera|arbol_selva|arbol_seco|arbusto|helecho|pasto_alto|flores|juncos)|[a-z0-9]+_estandarte|des2?_(palmera|arbusto)|des_toldo|nie2?_pino|sel2?_(arbol|palmera|helecho|planta|planta_hojas)|par_(juncos_orilla|pasto)|dec_planta|cem_flores_secas|cel_arbol_oro)$/;
// lo demás que también se mueve con el aire: telarañas, lianas, algas, matas y trapos de cualquier tema (el id o la variante lo dicen)
const MECE_MAS = /telar|liana|alga|helecho|pasto|hierba|junco|flor|cardo|planta|zarza|brote|trapo|vela_raida|cortina|mortaja|estandarte|bandera/;
// lo que cuelga se hamaca desde arriba: cadenas, jaulas, ahorcados, campanas y faroles colgantes
// (antes era /colg|ahorc|pendul|horca/ y agarraba estructuras plantadas en el piso: la horca, el árbol del ahorcado, la
// campana en su mástil, la jaula en su poste y hasta armas clavadas: se hamacaban desde arriba y la base se corría sobre el
// piso, Rick lo vio en el campamento, 19 nov 2026. Ahora solo lo que cuelga suelto, sin apoyo dibujado en el piso)
/** Con la lava viva en el piso: qué pieza va en vez de la horneada con su pedazo de lava ('' ninguna). */
const LAVA_SECA: Record<string, string> = { inf2_rio_lava: '', inf2_charca_lava: 'inf2_charca_seca', inf2_puente: 'inf2_puente_seco' };
const CUELGA = /^(abi_cadena\|colgante|cri_telarana\|colgante|cat2_raices\|colgantes(_der)?)$/;
const BLANDA = /^(arb_(arbusto|helecho|pasto_alto|flores|juncos)|dec_planta|par_(juncos_orilla|pasto)|sel2?_(helecho|planta|planta_hojas)|des2?_arbusto|cem_flores_secas)$/;
function pajaro(x: number, y: number, t: number) {
  const a = Math.sin(t * 18) * 5;
  ctx.strokeStyle = '#0a0a0e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 7, y - a); ctx.lineTo(x, y); ctx.lineTo(x + 7, y - a); ctx.stroke();
}

/** Cuánto se mezcla cada sprite sobre sí mismo en modo 'screen' (0 = como viene horneado). Levanta sombras y medios sin quemar los claros. */
// (13 nov: la luz de los personajes ahora sale bien desde el motor; queda un realce suave fuera del pueblo, donde la oscuridad de la zona los apaga)
const REALCE = { heroe: 0.4, aliado: 0.22, monstruo: 0.22 };
/**
 * (4 dic) El realce (una copia del cuerpo en 'screen') es para lo oscuro: sobre lo que ya es claro (el oro blanco, el mármol, la
 * placa pulida) lavaba todo a un blanco rosado sin sombras (el berserker de nivel 80 del modo B). Baja con la luz media del cuadro:
 * entero hasta 0,42, nada desde 0,72. Se mide una vez por cuadro, a 12 x 12. `__realceFijo` lo de antes.
 */
const lumCuadros = new WeakMap<object, number>();
let lumCv: HTMLCanvasElement | null = null, lumRec: HTMLCanvasElement | null = null;
// (25 dic) En un PC con tarjeta la luz sale de lo que ya leyó un hilo aparte (motor/lectura.ts): antes cada cuadro nuevo de cada enemigo paraba el juego a esperar a la tarjeta. Y el
//  héroe al vuelo, que estrena dibujo en cada cuadro, se mide uno cada 2,5 s: su luz media no cambia de un paso al otro. `__lecturaVieja` lo de antes.
const lumDe = new WeakMap<object, { l: number; t: number; q: Cuadro | null }>();
function medirLuz(q: Cuadro): number {
  try {
    if (!lumCv) { lumCv = document.createElement('canvas'); lumCv.width = lumCv.height = 12; } const c = lumCv.getContext('2d', { willReadFrequently: true })!;
    // (primero el pedazo a su tamaño y después la reducción: reducir directo desde la lámina de 2048 x 2048 la hacía achicar entera, 4 ms por cada cuerpo)
    if (!lumRec || lumRec.width < q.w || lumRec.height < q.h) { const w = Math.max(q.w, lumRec?.width ?? 0), h = Math.max(q.h, lumRec?.height ?? 0); lumRec = document.createElement('canvas'); lumRec.width = w; lumRec.height = h; }
    const r = lumRec.getContext('2d', { willReadFrequently: true })!; r.imageSmoothingEnabled = false; r.globalCompositeOperation = 'copy'; r.drawImage(q.img as CanvasImageSource, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h);
    c.clearRect(0, 0, 12, 12); c.drawImage(lumRec, 0, 0, q.w, q.h, 0, 0, 12, 12);
    const d = c.getImageData(0, 0, 12, 12).data; let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; n++; }
    return n ? s / n : 0;
  } catch { return 0; }
}
/** La luz media del cuadro sin parar a esperar (null: viene en camino). */
// (27 dic 2026: en el teléfono se lee directo, y al empezar una pelea eran diez lecturas en un mismo cuadro: van dos por cuadro, y mientras le toca vale la del cuadro de antes de ese cuerpo)
let medidasLuz = 0, medidasDe = -1, medidaUlt = 0;
/** `sabida`: ese cuerpo ya tiene su luz medida de un cuadro anterior (casi igual): lo nuevo puede esperar, de a uno cada seis cuadros. */
const luzDe = (q: Cuadro, sabida = false): number | null => {
  const L = lecturaDe(q); if (L !== undefined) return L && luzMedia(L, q);
  // (el mismo pedazo de lámina llega en objetos distintos, uno por cada cuerpo o rumbo que lo usa: se guarda por su lugar en la lámina)
  const k = q.atlas ? `${q.atlas}|${q.x},${q.y}` : '', ya = k ? lumPorLugar.get(k) : undefined; if (ya !== undefined) return ya;
  const c = (window as any).__enCuadro | 0; if (c) { if (sabida && c - medidaUlt < 6) return null; if (c !== medidasDe) { medidasDe = c; medidasLuz = 0; } if (++medidasLuz > 2) return null; medidaUlt = c; }
  const l = medirLuz(q); if (k) { if (lumPorLugar.size > 6000) lumPorLugar.clear(); lumPorLugar.set(k, l); } return l;
};
const lumPorLugar = new Map<string, number>();
function claveRealce(q: Cuadro, e?: object): number {
  if ((window as any).__realceFijo || !q.img) return 1;
  let l = lumCuadros.get(q);
  if (l === undefined) {
    const viejo = !!(window as any).__lecturaVieja, ahora = performance.now(); let u = e && !viejo ? lumDe.get(e) : undefined; if (e && !viejo && !u) lumDe.set(e, (u = { l: 0, t: -1e9, q: null }));
    if ((q as any).vuelo && u) {
      if (u.q) { const v = luzDe(u.q); if (v !== null) { u.l = v; u.q = null; u.t = ahora; } else if (ahora - u.t > 4000) u.q = null; }
      else if (ahora - u.t > 2500) { const v = luzDe(q); if (v === null) { u.q = q; u.t = ahora - 2500; } else { u.l = v; u.t = ahora; } }
      l = u.l;
    } else { const v = luzDe((q as any).base ?? q, !!u && u.l > 0); if (v === null) l = u?.l ?? 0; else { l = v; lumCuadros.set(q, l); if (u) u.l = l; } }
  }
  return Math.max(0, Math.min(1, 1 - (l - 0.42) / 0.3));
}
/** Si un objeto grande (12 casillas o más) se puede pisar por dentro en al menos un tercio de su huella. */
/**
 * Las franjas de lo largo: una por celda a lo largo del eje largo, de 16 puntos de ancho (la de cada punta llega al borde del
 * cuadro, con la sombra), con la profundidad de esa celda como si fuera una pieza de 1 de ancho (un pelo menos, para que lo
 * que está en la celda de delante gane el empate). Null si no va partido.
 */
/** (una vez por zona) El número de cada pieza grande que se pintaba encima de un muro que la tapa, o debajo de uno que tiene detrás. */
const ordenPorZona = new WeakMap<object, { n: number; m: Map<ObjM, number> }>();
function ordenZona(z: Juego['zona']): Map<ObjM, number> {
  let q = ordenPorZona.get(z); if (!q || q.n !== z.objetos.length) { q = { n: z.objetos.length, m: ordenMuros(z, (o) => !!objetoMeta(o.id, o.v)?.plano || o.id === 'par_arroyo' || o.id === 'inf2_rio_lava', (o) => pisable(z, o as any), esMuro).prof }; ordenPorZona.set(z, q); }
  return q.m;
}
function franjasDe(o: { cx: number; cy: number; hw: number; hh: number }, plano: unknown, q: Cuadro, prof: number, no: boolean): { a: number; b: number; prof: number }[] | null {
  const L = Math.max(o.hw, o.hh), C = Math.min(o.hw, o.hh);
  if (no || plano || L < 3 || C * 2 > L || prof < -1e5 || (window as any).__murosEnteros) return null;
  const enX = o.hw > o.hh, a0 = enX ? Math.round(o.cx - (o.hw - 1) / 2) : Math.round(o.cy - (o.hh - 1) / 2), out: { a: number; b: number; prof: number }[] = [];
  for (let k = 0; k < L; k++) {
    const c = enX ? q.ax + (a0 + k - o.cx) * 16 : q.ax + (o.cy - a0 - k) * 16;
    const izq = enX ? k === 0 : k === L - 1, der = enX ? k === L - 1 : k === 0;
    const a = izq ? 0 : Math.max(0, Math.round(c - 8)), b = der ? q.w : Math.min(q.w, Math.round(c + 8));
    if (b <= a) continue;
    out.push({ a, b, prof: (enX ? a0 + k + o.cy + (1 + o.hh) / 2 : o.cx + a0 + k + (o.hw + 1) / 2) - 1 - 0.1 });
  }
  return out.length > 1 ? out : null;
}
/** El destello de acero de una losa de púas armada: en cada vuelta de unos 2,6 s una punta de la cuadrícula de 4 x 4 se
 *  enciende y se apaga (una cruz de pixel con su centro blanco) y todas llevan un punto de brillo frío que respira. */
function brilloPuasViejo(c: CanvasRenderingContext2D, px: number, py: number, t: number, sem: number) {
  const X = Math.round(px), Y = Math.round(py), op = c.globalCompositeOperation;
  c.globalCompositeOperation = 'lighter';
  const resp = 0.16 + 0.1 * Math.sin(t * 1.7 + sem);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    const u = -5.1 + i * 3.4, v = -5.1 + k * 3.4, sx = X + Math.round((u - v) * 1.1), sy = Y + Math.round((u + v) * 0.55) - 1;
    c.fillStyle = `rgba(170,190,215,${resp})`; c.fillRect(sx, sy, 1, 1);
  }
  const ciclo = (t + (sem % 97) * 0.13) / 2.6, f = ciclo - Math.floor(ciclo);
  if (f < 0.22) {
    const n = Math.floor(ciclo * 7 + sem) % 16, i = n % 4, k = Math.floor(n / 4), u = -5.1 + i * 3.4, v = -5.1 + k * 3.4;
    const sx = X + Math.round((u - v) * 1.1), sy = Y + Math.round((u + v) * 0.55) - 1, a = Math.sin((f / 0.22) * Math.PI);
    c.fillStyle = `rgba(200,220,255,${0.55 * a})`; c.fillRect(sx - 2, sy, 5, 1); c.fillRect(sx, sy - 2, 1, 5);
    c.fillStyle = `rgba(255,255,255,${0.9 * a})`; c.fillRect(sx, sy, 1, 1);
  }
  c.globalCompositeOperation = op;
}
/**
 * (4 dic) El orden del héroe contra lo grande: un solo número (x + y) no basta junto a una pieza ancha. Al costado de delante de
 * una carpa (x más allá de su huella) el héroe sumaba menos que la punta de delante de la carpa y la carpa lo tapaba; detrás de
 * algo que se pinta como suelo quedaba encima. Con cada pieza alta cuyo dibujo pisa el suyo: si está del todo delante de la
 * huella va justo después de la pieza, si está del todo detrás va justo antes (a lo sumo 3 de corrimiento). `__heroProfFijo`
 * lo de antes.
 */
/** (4 dic) Las piezas que van después del héroe aunque sumen menos (ver profHeroe, el choque): escena.ts les sube el número. */
let subirTras: { o: object; p: number }[] = [];
const cajaPant = (o: { cx: number; cy: number }, q: Cuadro) => { const px = (o.cx - o.cy) * 16, py = (o.cx + o.cy + 1) * 8; return [px - q.ax, py - q.ay, px - q.ax + q.w, py - q.ay + q.h]; };
const seTocan = (a: number[], b: number[]) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
function profHeroe(j: Juego, e: Ent): number {
  const base = e.x + e.y; subirTras = [];
  if ((window as any).__heroProfFijo) return base;
  const z = j.zona; let lo = -Infinity, hi = Infinity;
  const dels: { pr: number; c: number[] }[] = [], dets: { pr: number; c: number[]; o: object }[] = [];
  for (const o of z.objetos) {
    if (Math.abs(o.cx - e.x) > o.hw / 2 + 4 || Math.abs(o.cy - e.y) > o.hh / 2 + 4) continue;
    const meta = objetoMeta(o.id, o.v); if (!meta || !meta.f.length || meta.plano || o.id === 'par_arroyo' || o.id === 'inf2_rio_lava') continue;
    if (enTiras.has(o)) continue; // (7 dic: la que va en tiras por diagonal ya ordena bien a cada cuerpo, orden_piezas.ts)
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), x1 = x0 + o.hw, y1 = y0 + o.hh;
    const delante = e.x >= x1 || e.y >= y1, detras = e.x < x0 || e.y < y0;
    if (delante === detras) continue; // (dentro de la huella o en una esquina de lado: queda como está)
    // ¿se pisan los dibujos? (la caja del cuadro contra el cuerpo del héroe)
    const q = meta.f[0], c = cajaPant(o, q), hx = (e.x - e.y) * 16, hy = (e.x + e.y) * 8;
    if (q.ay < 30 || Math.min(c[2], hx + 12) - Math.max(c[0], hx - 12) <= 2 || Math.min(c[3], hy) - Math.max(c[1], hy - 56) <= 4) continue;
    const pr = pisable(z, o) ? o.cx + o.cy - (o.hw + o.hh) / 2 + 1 : o.cx + o.cy + (o.hw + o.hh) / 2 - 1;
    if (delante) { lo = Math.max(lo, pr + 0.02); dels.push({ pr, c }); }
    // (7 dic) lo que se pisa por dentro (una fosa, un círculo, un puente) va con su borde de atrás y casi todo es piso: estar detrás
    // de eso ya no baja al héroe, que quedaba debajo de las tiras de la pieza alta de al lado (t3200). `__pisableBaja` lo de antes
    else if (!pisable(z, o) || (window as any).__pisableBaja) { hi = Math.min(hi, pr - 0.02); dets.push({ pr, c, o }); }
  }
  let p = base;
  if (lo > p) p = Math.min(lo, base + 4.5);
  if (hi < p) {
    // el choque: delante de una pieza y detrás de otra que suma lo mismo o menos (dos piezas vecinas). Si la de detrás no toca en
    // pantalla a ninguna de las que tiene delante, el héroe va después de las de delante y esa pieza sube justo después de él.
    // `__choqueViejo` lo de antes (gana estar detrás)
    const malas = dets.filter((d) => d.pr - 0.02 < p), delantes = dels.filter((d) => d.pr + 0.02 > hi);
    // (si se tocan también: el héroe está delante de una y detrás de la otra, así que la de delante del héroe va detrás de la otra y
    // pintarla antes sigue siendo lo justo; `__choqueTocan` vuelve a exigir que no se toquen)
    if (!(window as any).__choqueViejo && malas.length && ((window as any).__choqueTocan ? malas.every((d) => !delantes.some((a) => seTocan(d.c, a.c))) : true)) subirTras = malas.map((d) => ({ o: d.o, p: p + 0.005 }));
    else p = Math.max(hi, base - 3);
  }
  (window as any).__profHeroeUlt = p; (window as any).__profHeroeDbg = [base, lo, hi, subirTras.length]; (window as any).__subirTrasUlt = subirTras.map((st) => { const o = st.o as any; return o.id + '|' + o.cx + '|' + o.cy + '|' + st.p; });
  return p;
}
const TECHO = /toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado/;
function pisable(z: Juego['zona'], o: { cx: number; cy: number; hw: number; hh: number; _pis?: boolean }): boolean {
  if (o._pis !== undefined) return o._pis;
  // (4 dic) lo que se camina por debajo (toldos, pabellones, carpas, tiendas, puestos) nunca se pinta como suelo: el héroe debajo o
  // detrás queda tapado por el techo (con la ventana de lo alto), no encima. `__pisableViejo` lo de antes
  if (TECHO.test((o as any).id ?? '') && !(window as any).__pisableViejo) return (o._pis = false);
  let libres = 0, total = 0;
    // (4 dic) la huella se cuenta donde zona.ts la bloquea (Math.round, como franjasDe y el bloqueo): con floor, en las huellas pares
  // se miraba corrida una celda y una carpa de 4 x 6 bloqueada entera daba 38 % libre: se pintaba como suelo y el héroe quedaba
  // encima de la tienda (Rick, el Refugio). `__pisableViejo` lo de antes
  if (o.hw * o.hh >= 12 && !(window as any).__pisableViejo) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; } }
  else if (o.hw * o.hh >= 12) for (let y = Math.floor(o.cy - (o.hh - 1) / 2); y <= o.cy + (o.hh - 1) / 2; y++) for (let x = Math.floor(o.cx - (o.hw - 1) / 2); x <= o.cx + (o.hw - 1) / 2; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; }
  return (o._pis = total > 0 && libres / total > 0.33);
}
/**
 * Cuánto sube (px) el que va por el tablero de un puente: el arco del puente de la Forja (104 unidades de largo en unas
 * 6 casillas, 4 de alto en los estribos y 21 en la clave). Sin esto el héroe cruzaba a ras del agua, metido en la piedra.
 */
function sobrePuente(j: Juego, e: Ent): number {
  for (const p of j.zona.puentes ?? []) {
    if (Math.abs(e.y - p.cy) > 1.6 || Math.abs(e.x - p.cx) > 3.2) continue;
    const u = Math.min(1, Math.abs((e.x - p.cx) * 17.3) / 52);
    return (4 + 17 * Math.cos((u * Math.PI) / 2)) * 1.2;
  }
  return 0;
}
// (luz avanzada: lo que se pinta del héroe se marca para que la luz de atrás no lo hunda; ver luz_gpu.ts)
function dibujarEnt(j: Juego, e: Ent, tiempo: number) {
  // (pruebas: `__poseHeroe` = { acc, t, dur, dir, recorrido } pinta al héroe en esa pose sin tocar la lógica, ver t995_formas.cjs)
  const pose = e.tipo === 'heroe' ? (window as any).__poseHeroe : null; if (pose) e = Object.assign(Object.create(Object.getPrototypeOf(e)), e, pose);
  // (pruebas, 7 dic: `__sinCuerpoHeroe` no pinta el cuerpo del héroe y deja todo lo demás igual, su luz incluida: t3205 lo usa)
  if (e.tipo === 'heroe' && (window as any).__sinCuerpoHeroe) return;
  marcarHeroe(e.tipo === 'heroe'); try { dibujarEnt0(j, e, tiempo); if (!e.muerto && !((e as any).alto > 2) && !sobrePuente(j, e)) { const [a, b] = aPant(e.x, e.y); piesEnAgua(ctx, a, b, 9 * (e.escala || 1)); } } finally { marcarHeroe(false); } }
/** Aun-Saar en vivo (render/aun_escena.ts): su sombra y su resplandor, el cuerpo de este instante, sus brasas y lo que lleva encima. */
function dibujarAunVivo(j: Juego, m: Monstruo, px: number, py: number, tiempo: number): boolean {
  const v = aunVivo(j, m, camCine.on); if (!v) return false; const q = v.q, al = (m as any).alfaCine ?? 1; if (al <= 0.01) return true; const cab = py - v.A.cima;
  ctx.save(); if (al < 1) ctx.globalAlpha = al; aunAtras(ctx, v, px, py, 1, !!v.roto);
  const de = m.destello > 0.05 && !(window as any).__sinDestello && !m.muerto ? Math.min(1, (m.destello - 0.05) / 0.07) : 0, ok = de ? dibujarTenido(ctx, q, px, py, '#fff0d0', 0.16 * de, 1) : dibujar(ctx, q, px, py, 1);
  ctx.restore(); // (sin el realce de los demás: el mármol y el oro ya son claros y con su fuego al lado se quemaban)
  aunAdelante(ctx, v, m, px, py, 1, tiempo); anotarPintado(m, q, ok, j.t); if (m.muerto) return true;
  (m as any).__dibCuerpo = { q, px, py, esc: 1, t: tiempo, alto: v.des !== 0 ? 258 : Math.min(272, v.A.cima) }; // (sin `qVista`: al morir no le sale el alma celeste de los demás, es una cáscara vacía)
  if ((window as any).__cajas) (window as any).__cajas.push({ tipo: 'monstruo', id: m.id, sp: m.def.sprite, q, x: px, y: py, esc: 1, m: ctx.getTransform() });
  if (!camCine.on) { const marca = usosPfx.estado.get('marca') ?? 'fx_presa_marcada'; for (const id of estadosPfx(m as any)) { if (id === 'fx_congelado' || id === 'fx_envenenado') continue; if (id === marca) { if (!marcaCazadora()) dibujarMarcaPresa(ctx, m.id, px, cab, tiempo); continue; } if (id === 'fx_aturdido') { dibujarAturdido(ctx, m.id, px, cab, 2, tiempo); continue; } estadoNuevo(ctx, id, m.id % 97, px, py, 70, cab, tiempo); } }
  picks.push({ tipo: 'monstruo', ref: m, x0: px - 44, y0: py - Math.min(230, v.A.cima), x1: px + 44, y1: py + 10, prof: m.x + m.y }); if (v.des === 0) anotarBarra(m, px, py - 150);
  if (m.habla && m !== j.jefe) frasesPendientes.push({ txt: m.habla, x: px, y: cab, a: Math.min(1, ((m as any).hablaT ?? 1) / 0.6) });
  return true;
}
/** Los jefes con cuerpo 3D (27 dic 2026, render/jefe3d.ts): su sombra en el piso, su cuerpo y su luz, pintados en vivo por la tarjeta. */
function dibujarJefeVivo(j: Juego, m: Monstruo, px: number, py: number, tiempo: number): boolean {
  const v = jefe3d(j, m, camCine.on, Math.abs(ctx.getTransform().a)); if (!v) return false; const q = v.q, al = (m as any).alfaCine ?? 1; if (al <= 0.01) return true; const alto = cimaJefe3d(m) ?? 170, cab = py - alto;
  pintarJefe3d(ctx, v, px, py, al); anotarPintado(m, q, true, j.t); if (m.muerto) return true;
  (m as any).__dibCuerpo = { q, px, py, esc: 1 / v.esc, t: tiempo, alto }; if ((window as any).__cajas) (window as any).__cajas.push({ tipo: 'monstruo', id: m.id, sp: m.def.sprite, q, x: px, y: py, esc: 1 / v.esc, m: ctx.getTransform() });
  if (!camCine.on) { const marca = usosPfx.estado.get('marca') ?? 'fx_presa_marcada'; for (const id of estadosPfx(m as any)) { if (id === 'fx_congelado' || id === 'fx_envenenado') continue; if (id === marca) { if (!marcaCazadora()) dibujarMarcaPresa(ctx, m.id, px, cab, tiempo); continue; } if (id === 'fx_aturdido') { dibujarAturdido(ctx, m.id, px, cab, 2, tiempo); continue; } estadoNuevo(ctx, id, m.id % 97, px, py, 60, cab, tiempo); } }
  picks.push({ tipo: 'monstruo', ref: m, x0: px - 40, y0: py - Math.min(200, alto), x1: px + 40, y1: py + 10, prof: m.x + m.y }); anotarBarra(m, px, cab);
  if (m.habla && m !== j.jefe) frasesPendientes.push({ txt: m.habla, x: px, y: cab, a: Math.min(1, ((m as any).hablaT ?? 1) / 0.6) }); return true;
}
function dibujarEnt0(j: Juego, e: Ent, tiempo: number) {
  // reventado por exceso de daño: no queda cuerpo (los gibs de la Forja irán en su lugar)
  if (e.muerto && (e as any).reventado) return;
  if (halconCazadora(e)) return; // (el halcón de la cazadora es de pixel: render/cazadora.ts)
  let [px, py] = aPant(e.x, e.y);
  py -= sobrePuente(j, e);
  py -= (e as any).alto ?? 0; // en el aire durante un salto (maniobra de monstruo)
  // peso en el combate, solo en pantalla, a la medida de cada cuerpo (ver juego/sensacion.ts)
  if (!e.muerto) {
    const S = sensacionDe(e), [vx, vy] = DIR_VEC[e.dir] ?? [0, 0];
    const u = e.dur > 0 ? Math.min(1, e.t / e.dur) : 0, g = e.dur > 0 ? Math.max(0.05, Math.min(0.9, e.golpeEn / e.dur)) : 0.5;
    const lejos = !!(e as any).aDist || (e.tipo === 'heroe' && j.heroe.c.distancia) || e.acc === 'lanzar';
    let k = 0;
    if ((e.acc === 'atacar' || e.acc === 'lanzar') && e.dur > 0) {
      // cuerpo a cuerpo: se recoge antes de pegar y se va encima con el golpe. A distancia o lanzando: recula al soltar
      if (!lejos) k = (u < g * 0.55 ? -0.4 * Math.sin((u / (g * 0.55)) * Math.PI) : u < g ? Math.sin(((u - g * 0.55) / (g * 0.45)) * Math.PI / 2) : Math.max(0, 1 - (u - g) / Math.max(0.05, (1 - g) * 0.7))) * S.embestida;
      else if (u >= g) k = -S.retroceso * Math.max(0, 1 - (u - g) / Math.max(0.05, (1 - g) * 0.6)) ** 2;
    }
    // (el corrimiento del sprite entero hacía patinar los pies: la animación del motor ya lleva el paso, el peso y la
    // recogida del golpe con los pies plantados. Solo queda el retroceso al disparar, que es corto y del cuerpo entero)
    if (k && lejos) { px += (vx - vy) * 0.71 * k; py += (vx + vy) * 0.71 * k * 0.5; }
    const sc = e.sacud;
    // (dinámica del golpe: el pesado empuja más y lo sostiene antes de volver, el jefe casi nada; `__empujeViejo` lo de antes)
    if (sc && reaccionViva() && !(window as any).__empujeViejo) { const q = empujon(sc, j.t, pesoDe(e)); if (q) { px += (sc.dx - sc.dy) * 0.71 * q; py += (sc.dx + sc.dy) * 0.71 * q * 0.5; } }
    else if (sc) { const ed = j.t - sc.t; if (ed >= 0 && ed < 0.2) { const q = (1 - ed / 0.2) ** 2 * ((e as Monstruo).calidad >= 3 ? 2 : 4.5) * (sc.k ?? 1); px += (sc.dx - sc.dy) * 0.71 * q; py += (sc.dx + sc.dy) * 0.71 * q * 0.5; } }
  } else if (e.sacud?.lanz) {
    // el que murió de un golpe sale despedido: ya está donde cayó, pero se lo ve llegar desde donde estaba
    const sc = e.sacud, ed = j.t - sc.t;
    if (ed >= 0 && ed < 0.3) { const q = (1 - ed / 0.3) ** 2 * sc.lanz!; px -= (sc.dx - sc.dy) * 16 * q; py -= (sc.dx + sc.dy) * 8 * q; }
  }
  let fs: Cuadro[];
  let acc = e.acc;
  const m = e as Monstruo;
  if (e.tipo === 'monstruo' && tieneCuerpo3d(m.def?.sprite) && dibujarJefeVivo(j, m, px, py, tiempo)) return; // (27 dic 2026: los jefes son cuerpos 3D en vivo, render/jefe3d.ts)
  if (e.tipo === 'monstruo' && m.def?.sprite === 'jefe_aun_saar' && dibujarAunVivo(j, m, px, py, tiempo)) return; // (24 dic 2026: el dios es un cuerpo 3D en vivo, render/aun_escena.ts)
  let kvPies = -1, vv: VistaVida | null = null;
  // el druida transformado es la bestia: sus cuadros, su ritmo de patas y su tamaño (render/formas.ts)
  const vf = e.tipo === 'heroe' ? vistaForma(j, j.t) : null;
  let vu: Cuadro[] | null = null, accVu: string = acc;
  formaVista = vf?.cuerpo ?? null;
  if (e.tipo === 'heroe' && formaVista) { acc = accForma(acc) as any; fs = cuadrosForma(formaVista, acc, e.dir, (e as any).rumbo); }
  else if (e.tipo === 'heroe' && (vu = heroeVuelo(j, acc))) fs = vu; // (23 dic 2026, el héroe pintado al vuelo: el cuadro lo da `cuadroVuelo` más abajo)
  else if (e.tipo === 'heroe') { { const fs0 = sinMentira(j, framesHeroe(j, acc, e.dir), acc, e.dir); fs = equipoEstable(j, guardiaNegro(veraz(j, fs0, acc, e.dir), fs0), acc, e.dir); } if (acc === 'correr') fs = corridaTrasVeraz(j, fs); }
  else if (e.tipo === 'npc') {
    // (pueblo vivo: el oficio o el andar, si está horneado; si no, el reposo de siempre)
    const vp = vistaPnj(e as any);
    npcVivo = null;
    if (vp) { const ff = cuadrosMonstruo(vp.sprite, vp.acc, e.dir); if (ff.length) { fs = ff; npcVivo = vp; acc = vp.acc as any; } else fs = cuadrosMonstruo(NPCS[(e as any).npc]?.sprite ?? (e as any).npc, 'quieto', e.dir); }
    else fs = cuadrosMonstruo(NPCS[(e as any).npc]?.sprite ?? (e as any).npc, 'quieto', e.dir);
  }
  else {
    // el monstruo se dibuja con su estado visible (con tiempo mínimo entre quieto y caminar)
    const av = (m as any).accVis; if (av && (av === 'quieto' || av === 'caminar' || av === 'correr') && (acc === 'quieto' || acc === 'caminar' || acc === 'correr')) acc = av;
    if ((m as any).surgiendo > 0) acc = 'morir';
    if (acc === 'lanzar' && m.def.sprite.startsWith('jefe_') && ((m as any).fase ?? 0) >= 1) acc = 'especial' as any;
    // el rumbo que se quiere mirar (en 16): caminando, el real si la Forja lo horneó para este cuerpo (los ocho intermedios
    // van como 'r22.5'...); si no, el de la lógica. El que se ve gira hacia él pasando por los de en medio (render/giro_vista.ts)
    let obj = k16De(e.dir);
    const anda = (acc === 'caminar' || acc === 'correr') && !(window as any).__sinFino;
    if (anda) {
      const ru = (e as any).rumbo as number | undefined;
      if (ru !== undefined) {
        const g = ((ru * 180) / Math.PI + 360) % 360, k = Math.round(g / 22.5) % 16;
        if (Math.abs(((k * 22.5 - obj * 22.5 + 540) % 360) - 180) <= 34) obj = k;
      }
    }
    const kv = rumboVisto(e, obj, j.t, acc === 'atacar' || acc === 'lanzar' || acc === ('especial' as any), !!e.muerto);
    let fino: Cuadro[] | null = null;
    if (anda && kv % 2 && !(m as any).qh?.antorcha) { fino = cuadrosMonstruo(m.def.sprite, acc, 'r' + kv * 22.5); if (!fino.length && acc === 'correr') fino = cuadrosMonstruo(m.def.sprite, 'caminar', 'r' + kv * 22.5); if (!fino.length) fino = null; }
    dirMon = fino ? e.dir : kv % 2 && (window as any).__giroSeco ? e.dir : parVisto(e, kv);
    kvPies = fino ? kv : -1;
    fs = fino ?? framesMonstruo(m.def.sprite, acc, dirMon);
    if (((m as any).qh || (m as any).fm?.come) && !((m as any).surgiendo > 0)) { vv = cuadroVida(m, acc, dirMon, cuadrosMonstruo); if (vv) fs = vv.fs; } // (vida_mundo.ts: comiendo, rezando, dormido, con la antorcha)
    { const dv = (window as any).__dirVistos; if (dv) dv.set(e.id, fino ? kv : k16De(dirMon)); }
  }
  if (e.tipo === 'heroe') (window as any).__corridaN = acc === 'correr' && !formaVista ? fs.length : 0; // (pruebas, t3020: cuántos cuadros por zancada se ven corriendo)
  if (e.tipo === 'heroe' && !formaVista && (window as any).__equipoVistoLog) { const fj = (j as any).firma as string | undefined; (window as any).__equipoVistoLog.push([performance.now() / 1000, fj ? esDeFirma(fj, acc, fs) : false, acc, e.dir]); }
  if (!fs.length) { faltaPor(e, 'sinCuadros'); return; }
  let i: number;
  if ((e.tipo === 'monstruo' || e.tipo === 'invocado') && (m as any).surgiendo > 0) { const T = (m as any).surgeT ?? 1.2; i = Math.max(0, fs.length - 1 - Math.floor(((T - (m as any).surgiendo) / T) * 1.05 * fs.length)); }
  else if ((e as any).estado === 'surgir') return;
  else if (e.tipo === 'npc' && npcVivo) i = npcVivo.k !== undefined ? Math.min(fs.length - 1, npcVivo.k) : npcVivo.acc === 'caminar' ? Math.floor((npcVivo.t / (ZANCADA.caminar * ((manifiesto().za as any)?.[npcVivo.sprite] ?? 1))) * fs.length) % fs.length : Math.floor(npcVivo.t * (FPS_OFICIO[npcVivo.acc] ?? 7)) % fs.length;
  else i = fr(acc, e.muerto && (e as any).mElem === 'frio' ? Math.max(0, e.t - 0.45) : e.muerto && (e as any).mElem === 'rayo' ? Math.max(0, e.t - 0.55) : e.t, e.dur, e, acc === 'correr' && e.tipo !== 'heroe' && !cuadrosMonstruo(m.def.sprite, 'correr', e.dir).length ? 'caminar' : acc, fs.length);
  if (vu && acc === 'quieto') i = Math.floor(((e.t % 3600) / 2.1) * fs.length) % fs.length; // (al vuelo el reposo respira entero en 2,1 s)
  // (pies sin deslizar, render/pies_clavados.ts: el cuadro de caminar y correr sale de lo recorrido por lo que retrocede el pie
  // apoyado de verdad en cada cuadro, no por una zancada pareja. `__piesViejos` lo de antes)
  const escPies = vf && vf.cuerpo ? ESC_FORMA[vf.cuerpo] * vf.k : vf && vf.u < 1 ? (e.escala ?? 1) * vf.k : e.escala ?? 1;
  const D8P = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
  let angPies = Math.max(0, D8P.indexOf(e.dir)) * (Math.PI / 4), piesId = '', piesK0 = -1;
  if (vu) { angPies = (vistoVuelo.g * Math.PI) / 180; piesId = 'H'; (window as any).__fino = Math.round(vistoVuelo.g / 22.5) % 16; }
  else if (e.tipo === 'heroe' && !formaVista) { const k = (window as any).__fino; if (typeof k === 'number' && k >= 0 && (acc === 'caminar' || acc === 'correr')) angPies = k * Math.PI / 8; piesId = 'H'; }
  else if (e.tipo === 'heroe' && formaVista) { piesId = SPRITE_FORMA[formaVista]; const ru = (e as any).rumbo as number | undefined; if (ru !== undefined && (acc === 'caminar' || acc === 'correr')) { const g = ((ru * 180) / Math.PI + 360) % 360, k = Math.round(g / 22.5) % 16; if (Math.abs(((k * 22.5 - D8P.indexOf(e.dir) * 45 + 540) % 360) - 180) <= 34) angPies = k * Math.PI / 8; } }
  else if (e.tipo === 'npc') { piesId = npcVivo?.k !== undefined ? '' : npcVivo?.sprite ?? ''; } // (con `k`, el que anda de a pasos enteros, juego/pasos.ts: ya viene con el pie clavado)
  else { piesId = m.def?.sprite ?? ''; angPies = kvPies >= 0 ? kvPies * Math.PI / 8 : Math.max(0, D8P.indexOf(dirMon)) * Math.PI / 4; }
  const accP = (a: string) => (a === 'correr' && e.tipo !== 'heroe' && !(e.tipo === 'npc') && !cuadrosMonstruo(piesId, 'correr', e.dir).length ? 'caminar' : a);
  const tablaDe = (a: string, n: number) => !piesId ? null : piesId === 'H' ? tablaHeroe(j.heroe.d, vu ? pasoHeroe(j, a) : a, n) : tablaCuerpo(piesId, accP(a), n);
  const andaP = !e.muerto && (acc === 'caminar' || acc === 'correr') && !((m as any).surgiendo > 0);
  let recP = e.recorrido ?? 0; if (andaP && !piesViejos()) { const t = tablaDe(acc, fs.length); if (t) { recP = andado(e, t, escPies); piesK0 = cuadroPorDistancia(t, recP, escPies); i = piesK0; } } else if (!andaP) sePara(e);
  if (vv && vv.i >= 0) i = vv.i;
  // (héroe vivo: el gesto del reposo y la caída lenta, render/heroe_vivo.ts)
  if (e.tipo === 'heroe' && !formaVista) { const cv = cuadrosHeroeVivo(j, e, acc, fs); if (cv) { fs = cv.fs; i = cv.i; if (vu) accVu = cv.acc ?? acc; } }
  else if (e.tipo === 'heroe' && formaVista) { const r = caido(j), fm = r === null ? [] : cuadrosForma(formaVista, 'morir', e.dir); if (fm.length) { fs = [fm[Math.round(r! * (fm.length - 1))]]; i = 0; } } // («Levántate» hecho bestia, juego/piedra_final.ts)
  // (dinámica del golpe, render/dinamica.ts: al pararse el paso termina hasta la pose más parecida al reposo, y al arrancar el ciclo
  // empieza en fase con el reposo que se veía; cuadros horneados de verdad, nada mezclado. `__sinPuentes` lo de antes)
  let puVisto = false, accVisto: string = acc;
  if (e.tipo !== 'npc' && !vv && !vu) { const i0 = Math.min(fs.length - 1, i), pu = puente(e, acc, e.dir, fs, i0, j.t, e.muerto || (m as any).surgiendo > 0, e.t, e.golpeEn); if (pu.fs !== fs || pu.i !== i0) { fs = pu.fs; i = pu.i; puVisto = true; } if (pu.de) accVisto = pu.de; }
  if (e.tipo === 'monstruo' && m.estado === 'surgir') return;
  if (e.tipo === 'heroe') pisadaHeroe.bestia = formaVista ?? '';
  if (e.tipo === 'heroe' && !formaVista) { const P = pisadaHeroe; P.acc = acc; P.paso = vu ? pasoHeroe(j, acc) : ''; P.dir = e.dir; P.i = i; P.n = fs.length; P.resto = 0; P.esc = e.escala ?? 1; const ru = (e as any).rumbo as number | undefined, [ux, uy] = ru !== undefined ? [Math.cos(ru), Math.sin(ru)] : DIR_VEC[e.dir] ?? [0, 0], ul = Math.hypot(ux, uy) || 1; P.vx = ux / ul; P.vy = uy / ul; P.listo = true; }
  // los pies clavados: un cuadro de paso vale para un punto exacto del recorrido, pero se muestra mientras el cuerpo sigue
  // avanzando (hasta 6 píxeles) y el pie apoyado se corría con él, para volver de un salto en el cuadro siguiente. El
  // cuerpo se dibuja donde corresponde al cuadro que se ve (a lo sumo media zancada de cuadro atrás o adelante de donde
  // está): el pie no se mueve del piso y el cuerpo avanza al ritmo de su animación.
  let shX = 0, shY = 0; // (lo que se corre el cuerpo para clavar el pie, en casillas del mundo)
  if (piesViejos()) {
    if (e.tipo === 'heroe') { (pisadaHeroe as any).ox = 0; (pisadaHeroe as any).oy = 0; }
  if (!e.muerto && (acc === 'caminar' || acc === 'correr') && !(window as any).__sinClavo && e.tipo !== 'npc') {
    const esH = e.tipo === 'heroe', zp = zancadaDe(e, acc === 'correr' && !esH && !cuadrosMonstruo(m.def.sprite, 'correr', e.dir).length ? 'caminar' : acc) / fs.length;
    if (zp > 0.02 && zp < 0.8) {
      const resto = ((e.recorrido ?? 0) % zp) - zp / 2, ru = (e as any).rumbo as number | undefined, [vx, vy] = ru !== undefined ? [Math.cos(ru), Math.sin(ru)] : DIR_VEC[e.dir] ?? [0, 0];
      // (los monstruos tienen 8 cuadros por ciclo: clavados del todo avanzaban a tirones; van a medias)
      const kc = esH ? 1 : 0.5; shX = -vx * resto * kc; shY = -vy * resto * kc;
      if (esH) pisadaHeroe.resto = resto;
    }
  }
  } else if (!(window as any).__sinClavo) {
    // (el que se ve caminando o corriendo, también el paso que termina del puente: el pie apoyado clavado; si no, lo que quedó corrido)
    const accV = acc === 'caminar' || acc === 'correr' ? acc : puVisto && (accVisto === 'caminar' || accVisto === 'correr') ? accVisto : '';
    const t = accV && !e.muerto && !((m as any).surgiendo > 0) ? tablaDe(accV, fs.length) : null;
    if (t) { const k = Math.min(fs.length - 1, i); [shX, shY] = clavar(e, t, piesId + '|' + accV + '|' + fs.length, accV === acc ? (piesK0 >= 0 ? piesK0 : k) : -1, k, angPies, (e as any).rumbo, escPies, recP); }
    else [shX, shY] = corrido(e);
    if (e.tipo === 'heroe' && !formaVista) { pisadaHeroe.resto = 0; (pisadaHeroe as any).ox = shX; (pisadaHeroe as any).oy = shY; }
  }
  if (e.tipo === 'npc' && npcVivo?.k !== undefined) { shX = npcVivo.ox ?? 0; shY = npcVivo.oy ?? 0; }
  if (shX || shY) { px += (shX - shY) * 16; py += (shX + shY) * 8; }
  if ((window as any).__piesLog && !e.muerto) { const accV = acc === 'caminar' || acc === 'correr' ? acc : puVisto && (accVisto === 'caminar' || accVisto === 'correr') ? accVisto : ''; if (accV) anotar(e, piesId, accV, tablaDe(accV, fs.length), Math.min(fs.length - 1, i), fs.length, angPies, escPies, shX, shY); }
  // (dinámica del golpe, render/dinamica.ts: la reacción al golpe según de dónde viene)
  let q = vu ? cuadroVuelo(j, e, accVu, Math.min(fs.length - 1, i))! : e.tipo === 'heroe' && !formaVista ? respirar(j, e, fs[Math.min(fs.length - 1, i)])! : fs[Math.min(fs.length - 1, i)];
  if (vu && q) anotarMeta(q, metaActual(j, e)); if (vu && !q) q = cuadrosHeroe(j.heroe.d.clase, acc, e.dir)[0]; if (!q) return; // (si la tarjeta falla justo ahora: lo horneado un instante, y desde el cuadro que viene el pintor de siempre)
  if (e.tipo !== 'heroe') { q = cuadroSeguro(e, q, j.t)!; if (e.muerto) { prepararSinCharco(fs, i); q = sinCharco(q, i, fs.length)!; } } // (23 dic 2026: sin el charco plano horneado debajo del muerto, render/sin_charco.ts) (tanda 4: sin el atlas de esta acción todavía, el último cuadro que se vio; render/jefe_cuadro.ts)
  // (modo B: el tramo vivo de las armas de cabeza ancha cruza la cabeza entera, render/tramo_b.ts; `__tramoEje` lo de antes)
  if (e.tipo === 'heroe' && !formaVista) q = tramoCabeza(q, j.heroe.c.tipoArma);
  const qSin = q;
  if (e.tipo !== 'npc' && e.sacud && !vu) q = reaccion(e.sacud, q, j.t, pesoDe(e), e.muerto);
  // (el peso de los poderes: se echa atrás al cargar y suelta hacia el blanco, render/peso_poder.ts)
  if (e.tipo === 'heroe' && !formaVista) { const t0 = performance.now(); q = posturaPoder(j, e, q); const mp = (window as any).__pesoMs; if (mp) mp.ms += performance.now() - t0; }
  // (pruebas: qué cuadro se vio de verdad, t770 y t2300 lo anotan)
  if ((window as any).__anotarCuadros) { const qv = fs[Math.min(fs.length - 1, i)], qa = (e as any).vistoQ as Cuadro | undefined;
    // (cuánto cambió la pose del último cambio de cuadro, sin el fondo: t2300 mide los saltos con esto; la pantalla se pinta más
    // seguido que lo que cambia el cuadro, así que con el mismo cuadro queda la del último cambio)
    (e as any).visto = { acc: accVisto, i: Math.min(fs.length - 1, i), n: fs.length, pu: puVisto, re: q !== qSin, dp: !qa ? 0 : qa !== qv ? distanciaPose(qa, qv) : (e as any).visto?.dp ?? 0 }; (e as any).vistoQ = qv; }
  const esc = vf && vf.cuerpo ? ESC_FORMA[vf.cuerpo] * vf.k : vf && vf.u < 1 ? (e.escala ?? 1) * vf.k : e.escala;

  if (!e.muerto && !((e as any).alto > 2) && !sobrePuente(j, e) && !sinReflejo(e, px, py, W, H)) { // (parado junto al agua: su reflejo. El héroe no tiene hasta que perdona a Odrán: solo se ve su brasa, juego/piedra.ts)
    if (e.tipo === 'heroe' && noSeRefleja(j.heroe.d)) brasaEnAgua(ctx, px, py, (esc ?? 1) * (vf && vf.cuerpo ? 0.6 : 1), tiempo); else if (reflejoAgua(ctx, q, px, py, esc, tiempo) && e.tipo === 'heroe' && !camCine.on) seVio(j);
  }
  if (!e.muerto) { if (vv && echado(e)) sombraEchado(ctx, q, px, py, esc); else { const enCapa = unaCapa() && sobrePuente(j, e) <= 0 && !((e as any).alto > 2), [sx, sy] = aPant(e.x, e.y); sombras(ctx, e, q, px, py, esc, enCapa ? [px - sx, py - sy] : null); } }
  if (e.tipo === 'heroe' && !e.muerto && !camCine.on) aroHeroe(ctx, px, py, esc ?? 1); // (el héroe que se lee, render/heroe_legible.ts)
  // los aliados llevan un aro en los pies (Thor dorado, invocados verdes): de noche un lobo enemigo se confundía con Thor
  // (en las cinemáticas no va nada de la interfaz: ni el aro de los invocados ni el de Thor, ni las auras)
  if (!e.muerto && (e as any).dueno && !camCine.on) {
    // (el collar de Thor se ve: el aro toma el color de su rareza y una gema le brilla al cuello)
    const thor = (e as any).invocaId === 'thor', col = thor ? (j.heroe.d as any).thor?.collar : null, cCol = !col ? null : col.rareza === 'legendario' ? '255,140,40' : col.rareza === 'unico' ? '230,190,90' : col.rareza === 'raro' ? '255,240,110' : '110,170,255';
    const c = thor ? cCol ?? '255,205,120' : aroInvocado(e) ?? '120,225,150', rr = 13 * Math.max(0.8, esc), kk = (0.5 + 0.2 * Math.sin(tiempo * 3 + e.x)) * aroEntra();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const ga = ctx.createRadialGradient(px, py, rr * 0.3, px, py, rr); ga.addColorStop(0, `rgba(${c},0)`); ga.addColorStop(0.75, `rgba(${c},${0.22 * kk})`); ga.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = ga; ctx.beginPath(); ctx.ellipse(px, py, rr, rr / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(${c},${0.55 * kk})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(px, py, rr * 0.82, rr * 0.41, 0, 0, Math.PI * 2); ctx.stroke();
    if (cCol) { (e as any).gemaCollar = cCol; ctx.strokeStyle = `rgba(${cCol},${0.5 * kk})`; ctx.beginPath(); ctx.ellipse(px, py, rr * 1.0, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); } else (e as any).gemaCollar = null;
    ctx.restore();
  }
  // la mitad de atrás del aura va antes del cuerpo
  if (e.tipo === 'heroe' && !e.muerto && !camCine.on) { auraHeroe(j, px, py, tiempo, true); torbellinoAro(ctx, j, px, py, tiempo, true); }
  // (26 dic 2026) el enemigo que lleva el arma en llamas, con el mismo fuego que el héroe: lo que el cuerpo tapa, detrás, y lo demás, delante. Unos pocos a la vez; los otros siguen con sus
  // lenguas sueltas. `__llamaMonstruoVieja` lo de antes
  const elM = e.tipo === 'monstruo' && !e.muerto && !(e as any).dueno && q.hoja && llamaMundo() && !(window as any).__sinVivaMonstruos && !(window as any).__llamaMonstruoVieja && finasMonstruo < (E.tactil ? 2 : 4) && Math.hypot((q.hoja[2] - q.hoja[0]) * esc, (q.hoja[3] - q.hoja[1]) * esc) >= 10 ? elemMonstruo(e as any) : null, finaM = elM === 'fuego' || elM === 'sombra';
  if (finaM) { finasMonstruo++; if ((e as any).dirLlama !== e.dir) { if (e.acc !== 'atacar') cortarCola(e); (e as any).dirLlama = e.dir; } const [ox, oy] = aPant(0, 0), hj = q.hoja as number[], ve = mascaraMonstruo(q, px, py, esc, e.dir) & (hj.length > 4 && hj[4] ? hj[4] : 63), en = (u: number, i: 0 | 1) => hj[i] + (hj[i + 2] - hj[i]) * u;
    llamaDetras(ctx, e, { hoja: hj.length >= 9 ? [hj[0], hj[1], hj[2], hj[3], ve, hj[5], hj[6], hj[7], hj[8]] : [hj[0], hj[1], hj[2], hj[3], ve, en(0.25, 0), en(0.25, 1), hj[2], hj[3]] }, px, py, esc, elM as string, '', e.acc === 'atacar' || e.acc === 'lanzar', e.acc === 'caminar' || e.acc === 'correr', tiempo, dtCuadro, ox, oy); }
  // la llama del arma viva va detrás del cuerpo (el filo encendido va encima, después)
  if (e.tipo === 'heroe' && !e.muerto && q.hoja && j.heroe.c.vivo && !(window as any).__sinDerrame) { const [ox, oy] = aPant(0, 0); if (llamaMundo()) { if (!formaVista) llamaDetras(ctx, j.heroe, q as any, px, py, esc, j.heroe.c.vivo as string, j.heroe.c.tipoArma, e.acc === 'atacar' || e.acc === 'lanzar', e.acc === 'caminar' || e.acc === 'correr', tiempo, dtCuadro, ox, oy); } else llamaArmaAtras(ctx, e, q, px, py, esc, j.heroe.c.vivo as ElemArma, j.heroe.c.tipoArma, tiempo, dtCuadro, ox, oy); } // (26 dic 2026: solo lo que arde en los tramos tapados; lo de adelante va después del cuerpo, render/llama_mundo.ts)
  let ok: boolean;
  // estados de pixelfx: el primero tiñe el cuerpo, todos van en bucle encima
  const ests = e.muerto ? [] : estadosPfx(e as any);
  // los buffs y el aura del héroe se ven mientras duran: el efecto de lanzador de su habilidad, si es de bucle
  if (e.tipo === 'heroe' && !e.muerto) {
    const hh = j.heroe;
    // (las mejoras y auras que dibuja render/presencias.ts llevan su canto, sus motas y su sello: el bucle horneado encima
    // las tapaba con una burbuja grande del color de otra cosa)
    for (const id of [...Object.keys(hh.buffs), hh.d.aura ?? '']) { const lz = id && !tieneEstilo(id) && usosPfx.hab.get(id)?.lanzador; if (lz && efectoPfx(lz)?.bucle && !ests.includes(lz) && ests.length < 4) ests.push(lz); }
  }
  const tinteEst = ests.map((id) => efectoPfx(id)?.cuerpo?.tinte).find(Boolean);
  // el rayo sacude su propia silueta (render/electro.ts)
  const fEl = e.muerto || (window as any).__sinElectro ? 0 : fuerzaElectro(e, j.t), tinEl = tinteElectro(e.id, fEl, j.t);
  const pm = (e as any).pfxMuerte as { id: string; t0: number } | undefined;
  const alfaM = (e.muerto && pm ? alfaCuerpo(pm.id, j.t - pm.t0) : 1) * (e.tipo === 'invocado' ? alfaInvocado(e, j.t) : 1) * ((e as any).alfaCine ?? 1);
  if (alfaM <= 0.01) { faltaPor(e, 'alfa'); return; }
  // (las películas: dónde queda la coronilla del héroe sobre sus pies, del cuadro que se ve de verdad: la Corona puesta se apoya ahí)
  if (camCine.on && e.tipo === 'heroe') { const M = mascaraDe(q); if (M) (e as any).cimaCine = (q.ay - M.arriba) * (esc ?? 1); }
  // el muerto que revienta (Estallido fúnebre, Cosecha del osario, Lamento) se hincha y deja de estar al reventar; el que
  // se come el Festín de tumba se seca y se hunde (solo lo que se ve, `revienta` lo pone mundo.ts)
  const rv = e.muerto && poderesVivos() ? ((e as any).revienta as number | undefined) : undefined;
  if (rv !== undefined && j.t >= rv) return;
  const consume = !!(e as any).consume, fv0 = !!(window as any).__festinViejo, hin = rv !== undefined ? Math.max(0, Math.min(1, 1 - (rv - j.t) / (consume ? (fv0 ? 0.32 : 0.65) : 0.18))) : 0;
  // el enemigo que queda delante del héroe y lo tapa se vuelve medio transparente: antes no veías tu propio golpe
  // (12 dic, render/heroe_legible.ts: casi no se aclara y el héroe asoma por su silueta, no por la caja; `__heroeLegibleViejo` lo de antes)
  let tapa = 1, tapaDx = -1;
  if (e.tipo === 'monstruo' && !e.muerto && !(e as any).dueno && heroeDibujo && e.x + e.y > heroeDibujo.x + heroeDibujo.y) {
    const [hx, hy] = aPant(heroeDibujo.x, heroeDibujo.y), dx = Math.abs(px - hx);
    // (23 dic 2026: el jefe y los cuerpos grandes no se vuelven fantasmas; el héroe asoma por su silueta. `__jefeFantasmaViejo` lo de antes)
    if (dx < 34 && py - hy < 62 && py - hy > -6) { tapa = alfaTapa(dx); tapaDx = dx; if (q.ay * (esc ?? 1) > 108 && !(window as any).__jefeFantasmaViejo) tapa = 1; }
  }
  // el canto del cuerpo con una mejora puesta: la silueta de su color corrida un punto a cada lado, detrás del cuerpo
  if (e.tipo === 'monstruo' && !e.muerto) { (e as any).qVista = q; (e as any).escVista = esc; } // (para el alma y la ceniza del que muere: render/pfx_nuevos.ts)
  if (e.tipo === 'heroe' && !e.muerto) { (j as any).cuadroHeroe = q; const rim = rimHeroe(j); if (rim && rim[1] > 0.03) { const sl = siluetaCuadro(q, `rgb(${rim[0][0]},${rim[0][1]},${rim[0][2]})`);
    if (sl) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = rim[1]; const x0 = px - q.ax * esc, y0 = py - q.ay * esc, w = q.w * esc, h2 = q.h * esc;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(sl, 0, 0, q.w, q.h, x0 + dx, y0 + dy, w, h2); ctx.restore(); } } }
  if (alfaM * tapa < 1) ctx.globalAlpha = alfaM * tapa;
  if (!e.muerto) { const cg = (e as any).congelado > 0; const preso = (e as any).preso as string | undefined;
    // (lo que lo sujeta no siempre es hielo: las raíces del druida y la jaula de hueso inmovilizan igual, pero se ven como lo que son)
    if (cg && !congelados.has(e)) { if (preso === 'raices') j.efectos.push({ id: 'pfx:fx_raices_atrapan', x: e.x, y: e.y, t: 0, dir: 0, escala: Math.max(0.6, Math.min(1.6, (q.ay * esc) / 75)), z: 0, dur: Math.max(1, (e as any).congelado) } as Efecto); else if (!preso && !congelaArcanista(e)) j.efectos.push({ id: 'pfx:fx_congelar', x: e.x, y: e.y, t: 0, dir: 0, escala: Math.max(0.6, Math.min(3, (q.ay * esc) / 75)), z: 0, dur: 3.8 } as Efecto); }
    if (cg) congelados.add(e); else { congelados.delete(e); if (preso) (e as any).preso = undefined; } }
  if (!e.muerto && e.tipo === 'monstruo' && (m.fase ?? 0) >= 1 && (m.def.jefe || m.calidad >= 2) && m.def.sprite !== 'jefe_ozmaren') { ctx.save(); ctx.globalAlpha = 0.22 + 0.2 * Math.sin(tiempo * 6); for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dibujarTenido(ctx, q, px + ox, py + oy, '#ff2a14', 1, esc); ctx.restore(); }
  // Ozmaren sobre su lava: un borde rojo brillante en la silueta (detrás del cuerpo) para que se despegue del piso
  if (!e.muerto && e.tipo === 'monstruo' && m.def.sprite === 'jefe_ozmaren') { ctx.save(); ctx.globalAlpha = 0.5; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) dibujarTenido(ctx, q, px + ox, py + oy, '#ff5a20', 1, esc); ctx.restore(); }
  // (lo leve del B, 19 dic: el cuerpo que se pierde en su piso, el azul en el hielo o el blanco en el mármol, lleva contorno y sombra a sus pies; render/monstruo_legible.ts)
  if (!e.muerto && e.tipo === 'monstruo' && !(e as any).dueno && !camCine.on) legibleMonstruo(ctx, j, m, q, px, py, esc ?? 1, tiempo, luzFuerte(e, px, py));
  // la muerte por elemento se ve en el cuerpo: carbonizado, hecho hielo, sacudido por el rayo (blanco y negro, como una
  // radiografía), derretido en verde, negro de sombra o blanco de luz
  const mE = e.muerto ? ((e as any).mElem as string | undefined) : undefined, tm = e.tMuerto;
  let tinM: [string, number] | null = null, escY = 1;
  let brM: [string, number] | null = null, alM = 1;
  if (mE === 'fuego') { tinM = ['#1a0f08', Math.min(0.82, tm / 1.1)]; brM = ['#ff6a18', 0.42 * Math.max(0, 1 - tm / 3.2) * (0.6 + 0.4 * Math.sin(tiempo * 17 + e.id))]; }
  else if (mE === 'frio') tinM = tm < 0.45 ? ['#dcf6ff', 0.78] : ['#9fd8ff', Math.max(0.45, 0.78 - (tm - 0.45) * 0.3)];
  else if (mE === 'rayo') { if (tm < 0.55) { const f = Math.floor(tm * 24) % 2; tinM = [f ? '#ffffff' : '#080812', 0.94]; px += f ? 2 : -2; } else tinM = ['#1a1612', Math.min(0.6, 0.3 + (tm - 0.55))]; }
  else if (mE === 'veneno') { tinM = ['#3f9a1c', Math.min(0.62, tm / 0.8)]; escY = 1 - 0.42 * Math.min(1, tm / 1.6); }
  else if (mE === 'sombra') { tinM = ['#12061e', Math.min(0.9, tm / 0.35)]; brM = ['#8a3cff', 0.4 * Math.max(0, 1 - tm / 1.6)]; alM = Math.max(0.4, 1 - Math.max(0, tm - 0.4) * 0.5); }
  else if (mE === 'luz') { tinM = ['#fff2c8', tm < 0.5 ? 0.85 : Math.max(0.3, 0.85 - (tm - 0.5) * 0.5)]; brM = ['#ffe9a0', 0.6 * Math.max(0, 1 - tm / 1.5)]; alM = Math.max(0.35, 1 - Math.max(0, tm - 0.5) * 0.55); }
  if (mE === 'frio') brM = ['#bfe8ff', 0.22 * Math.max(0, 1 - tm / 4)];
  if (mE === 'rayo' && tm >= 0.55) brM = ['#9ab8ff', 0.3 * Math.max(0, 1 - (tm - 0.55) / 0.8)];
  // (quinta pasada: el Festín se lo bebe de verdad, 0,65 s: late rojo por las venas mientras le sacan la sangre, se pone
  // gris ceniza, se aplasta y se ensancha a tirones, y lo último que queda es una cáscara chata)
  if (hin > 0 && consume && !fv0) { const late = 0.5 + 0.5 * Math.sin(tiempo * 38); tinM = hin < 0.55 ? ['#3a0606', 0.25 + 0.5 * hin] : ['#2e2a24', 0.5 + 0.35 * (hin - 0.55) / 0.45]; brM = ['#ff2a1a', 0.35 * (1 - hin) * late];
    alM = 1 - 0.25 * Math.max(0, hin - 0.7) / 0.3; px += Math.round(Math.sin(tiempo * 55 + e.id) * (hin < 0.8 ? 1.2 : 0.4));
    const esY = 1 - 0.62 * (hin ** 0.8) - 0.04 * late * (1 - hin), esX = 1 + 0.2 * hin;
    ctx.save(); if (!(window as any).__sinHincha) { ctx.translate(px, py); ctx.scale(esX, esY); ctx.translate(-px, -py); } }
  else if (hin > 0) { tinM = consume ? ['#1e0606', 0.3 + 0.45 * hin] : ['#8a1010', (0.12 + 0.3 * hin) * (0.6 + 0.4 * Math.sin(tiempo * 45))]; brM = consume ? ['#ff2a1a', 0.2 * (1 - hin)] : ['#ff5a2a', 0.28 * hin * hin * (0.6 + 0.4 * Math.sin(tiempo * 45))];
    alM = consume ? 1 - 0.55 * hin : 1; px += Math.round(Math.sin(tiempo * 70 + e.id) * hin * (consume ? 0.6 : 1.6));
    ctx.save(); if (!(window as any).__sinHincha) { ctx.translate(px, py); ctx.scale(consume ? 1 + 0.12 * hin : 1 + 0.3 * hin * hin, consume ? 1 - 0.5 * hin : 1 + 0.22 * hin * hin); ctx.translate(-px, -py); } }
  if (escY !== 1) { ctx.save(); ctx.translate(px, py); ctx.scale(1 + (1 - escY) * 0.35, escY); ctx.translate(-px, -py); }
  const cambio = e.tipo === 'heroe' ? performance.now() / 1000 - cambioVisible : 9;
  // nunca una silueta en lugar del sprite: el brillo de equipo nuevo es un velo de 25 % que se apaga, y el destello del
  // golpe un blanco de 30 % como mucho en los primeros 70 ms (destello arranca en 0.12 s), para todos los monstruos
  // (el cambio de forma: la silueta se enciende de verde musgo y se apaga en el cuerpo nuevo)
  if (vf && vf.u < 1 && hayBestias()) { ok = dibujar(ctx, q, px, py, esc); if (ok) cuerpoEnLuz(ctx, q, px, py, esc, vf.u < MEDIO ? vf.u / MEDIO : (vf.u - MEDIO) / (1 - MEDIO), vf.u >= MEDIO, j.t); } // (23 dic 2026: el cuerpo que se enciende de los pies a la cabeza y el nuevo que se enfría, render/bestias_luz.ts)
  else if (vf && vf.tinte > 0.02) { ok = dibujarTenido(ctx, q, px, py, '#7ac850', vf.tinte, esc);
    if (ok && vf.brillo > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = vf.brillo * nocheLuz(); dibujarTenido(ctx, q, px, py, '#a8f070', 1, esc); ctx.restore(); } }
  else if (cambio >= 0 && cambio < 0.45) ok = dibujarTenido(ctx, q, px, py, '#fff2d0', 0.25 * (1 - cambio / 0.45), esc);
  else if (e.destello > 0.05 && !(window as any).__sinDestello && e.tipo === 'monstruo' && marcaCazadora(e)) ok = dibujarTenido(ctx, q, px, py, tinteGolpeCazadora(e)[0], tinteGolpeCazadora(e)[1] * Math.min(1, (e.destello - 0.05) / 0.07), esc); // (la cazadora: el destello del golpe pardo claro a 0,16; con las flechas de a varias el blanco quedaba blanco, render/cazadora.ts)
  // (con la arcanista, segunda pasada: el destello del golpe un gris frío a 0,18; con sus rayos de a varios sobre el mismo cuerpo, más la luz, llegaba a blanco)
  else if (e.destello > 0.05 && !(window as any).__sinDestello && !((e as any).secoT > j.t && poderes3b())) ok = (window as any).__electroSuave && e.tipo === 'monstruo' ? dibujarTenido(ctx, q, px, py, '#c4c8dc', 0.18 * Math.min(1, (e.destello - 0.05) / 0.07), esc) : dibujarTenido(ctx, q, px, py, '#ffffff', 0.3 * Math.min(1, (e.destello - 0.05) / 0.07), esc);
  // los estados tiñen sin tapar el sprite: como mucho 40 % (salvo petrificado, que es piedra)
  else if (tinM) { if (alM < 1) ctx.globalAlpha = alM; ok = dibujarTenido(ctx, q, px, py, tinM[0], tinM[1], esc); ctx.globalAlpha = 1;
    if (brM && brM[1] > 0.01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = brM[1]; dibujarTenido(ctx, q, px, py, brM[0], 1, esc); ctx.restore(); } }
  else if (tinEl) ok = dibujarTenido(ctx, q, px, py, tinEl[0], tinEl[1], esc);
  else if (tinteEst) ok = dibujarTenido(ctx, q, px, py, tinteEst.color, Math.min(tinteEst.fuerza >= 0.8 ? tinteEst.fuerza : 0.4, tinteEst.fuerza) * (e.frio > 0 && !(e.congelado > 0) ? 0.6 : 1), esc);
  else if (e.tinte) ok = dibujarTenido(ctx, q, px, py, e.tinte, (e as any).tinteK ?? (e.tipo === 'invocado' ? 0.35 : e.tipo === 'heroe' ? 0.22 : 0.3), esc);
  else if (e.muerto && e.tMuerto > 60) { ctx.globalAlpha = Math.max(0.25, 1 - (e.tMuerto - 60) / 400); ok = dibujar(ctx, q, px, py, esc); ctx.globalAlpha = 1; }
  else ok = dibujar(ctx, q, px, py, esc);
  // (jefes flojo, 18 dic: dónde quedó el cuerpo del jefe con kit, para pintar encima la parte de sus avisos de piso que tapa; render/jefes_mundo.ts)
  if (ok && ((e.tipo === 'monstruo' && (e as any).kit) || (e.tipo === 'heroe' && (j as any).kitM))) (e as any).__dibCuerpo = { q, px, py, esc: esc ?? 1, t: tiempo };
  anotarPintado(e, qSin, ok, j.t);
  if (escY !== 1) ctx.restore();
  if (hin > 0) ctx.restore();
  // (pruebas de coherencia, t2800: dónde quedó cada cuerpo en el lienzo, para medirlo contra lo de alrededor)
  if (ok && (window as any).__cajas) (window as any).__cajas.push({ tipo: e.tipo, id: e.id, sp: (m as any)?.def?.sprite ?? (e as any).npcId ?? '', q, x: px, y: py, esc: esc ?? 1, m: ctx.getTransform() });
  // realce del personaje: el sprite viene pintado en clave baja y encima cae la oscuridad de la zona, así que el cuerpo
  // quedaba como una mancha parda al lado de un piso bien iluminado. Se suma el sprite sobre sí mismo (en su lugar del
  // orden de dibujo: lo que lo tapa lo sigue tapando): sube la luz y el contraste, los cantos de metal saltan y lo oscuro
  // sigue oscuro. El héroe más que los demás: es el que se mira todo el tiempo
  if (ok && !e.muerto && alfaM >= 1 && j.zona.tipo !== 'pueblo' && !(window as any).__sinRealce && ahorroDe(e as any) < 2) { // (en el pueblo iba con fuerza 0: se pintaba cada cuerpo otra vez, y se leía cada cuadro nuevo, para nada)
    // junto a un fuego el realce baja: el cuerpo queda en clave baja y lo dibuja el filo de luz (ver reflejos)
    const k = ((window as any).__realce ?? (e.tipo === 'heroe' ? REALCE.heroe : (e as any).dueno || e.tipo === 'npc' ? REALCE.aliado : REALCE.monstruo)) * (1 - 0.55 * luzFuerte(e, px, py)) * claveRealce(q, e);
    // (en el pueblo hay luz de sobra: nada)
    if (k > 0) { const ga = ctx.globalAlpha, gc = ctx.globalCompositeOperation; ctx.globalCompositeOperation = (window as any).__realceModo ?? 'screen'; ctx.globalAlpha = k * tapa; dibujar(ctx, q, px, py, esc); ctx.globalAlpha = ga; ctx.globalCompositeOperation = gc; }
  }
  if (alfaM * tapa < 1) ctx.globalAlpha = 1;
  if (vv && ok && e.tipo === 'monstruo') llamaRonda(ctx, m, px, py, esc, vv, dirMon, Math.min(fs.length - 1, i), tiempo);
  if (ok && !e.muerto && !(window as any).__sinReflejos) { const lf = camCine.on || (window as any).__cuerpoCobre ? 0 : luzFuerte(e, px, py), guarda = lf > 0.1 && alfaM * tapa > 0.6 && cuerposLuz.length < (E.tactil ? 14 : 36); if (guarda) cuerposLuz.push({ e, q, px, py, esc: esc ?? 1, k: lf });
    volumenDeLuz(ctx, e, q, px, py, esc, tapa * (guarda ? ((window as any).__volumenK ?? 0.6) : 1)); reflejos(ctx, e, q, px, py, esc); }
  if (ok && tapaDx >= 0 && !enPlenoCambio(j.t)) fantasmaHeroe(ctx, q, px, py, esc ?? 1, tapaDx);
  if (ok && e.tipo === 'heroe') dibujarHeroeVivo(ctx, j, e, q, px, py, esc, tiempo);
  if (ok && e.tipo === 'heroe' && !e.muerto && !formaVista) pintarCuerpoBuff(ctx, j, q, px, py, esc ?? 1);
  if (ok && e.tipo === 'heroe' && !e.muerto && !camCine.on) cantoHeroe(ctx, q, px, py, esc ?? 1, luzFuerte(e, px, py));
  // (los primeros 10 minutos: cuánto mide el héroe en el mundo visible, para las pruebas; alto del cuerpo en puntos del mundo)
  if (ok && e.tipo === 'heroe' && !camCine.on) (window as any).__heroeDib = { alto: altoCabeza(q, q) * (esc ?? 1), px, py };
  if (ok && fEl > 0) dibujarElectro(ctx, e.id, q, px, py, esc, fEl, j.t);
  if (ok && ests.length && !(window as any).__estadosViejos) {
    // el frío y el veneno se dibujan sobre la silueta de verdad (render/electro.ts); lo de encima de la cabeza, a su cabeza
    const k = Math.max(0.6, Math.min(3, (q.ay * esc) / 75)), cab = cabezaDe(q, py, esc) ?? undefined, marca = usosPfx.estado.get('marca') ?? 'fx_presa_marcada';
    for (const id of ests) {
      if (id === 'fx_congelado') { dibujarEscarcha(ctx, e.id, q, px, py, esc, tiempo, e.congelado > 0); continue; }
      if (id === 'fx_envenenado') { dibujarVeneno(ctx, e.id, q, px, py, esc, tiempo); continue; }
      if (id === marca && marcaCazadora()) continue; // (la marca de la presa de la cazadora: render/cazadora.ts)
      if (id === marca && poderesVivos()) { dibujarMarcaPresa(ctx, e.id, px, cab ?? py - q.ay * esc * 0.9, tiempo); continue; }
      if (id === 'fx_aturdido' && poderesVivos()) { dibujarAturdido(ctx, e.id, px, cab ?? py - q.ay * esc * 0.9, k, tiempo); continue; }
      if (estadoNuevo(ctx, id, e.id % 97, px, py, q.w * esc * 0.62, cab ?? py - q.ay * esc * 0.9, tiempo)) continue; // (maldito, con miedo y sangrando: render/pfx_nuevos.ts)
      dibujarPfx(ctx, id, tiempo + (e.id % 7) * 0.31, px, py, { escala: k, cabeza: ENCIMA.test(id) || id === marca ? cab : undefined });
    }
  } else if (ok && ests.length) { const k = Math.max(0.6, Math.min(3, (q.ay * esc) / 75)); for (const id of ests) dibujarPfx(ctx, id, tiempo + (e.id % 7) * 0.31, px, py, { escala: k }); }
  if (ok && !e.muerto && !(window as any).__sinFuego && e.tipo === 'monstruo' && m.def.sprite === 'jefe_ozmaren') {
    const furia = Math.min(1, (m.fase ?? 0) * 0.6 + (m.acc === 'lanzar' || (m.acc as string) === 'especial' ? 0.6 : 0));
    ozmarenArde(ctx, m, q, px, py, esc, dtCuadro, furia); calorOzmaren(ctx, q, px, py, esc, tiempo, furia);
  } else if (ok && !(window as any).__sinFuego && (e.tipo === 'monstruo' || e.tipo === 'heroe')) cuerpoArde(ctx, j, e, q, px, py, esc, dtCuadro);
  // la gema del collar de Thor: un rombo que late a la altura del cuello, del color de la rareza del collar
  if (!e.muerto && (e as any).gemaCollar) {
    const cg = (e as any).gemaCollar as string, gx = Math.round(px), gy = Math.round(py - q.ay * esc * 0.58), lat = 0.7 + 0.3 * Math.sin(tiempo * 5);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 9); hg.addColorStop(0, `rgba(${cg},${0.55 * lat})`); hg.addColorStop(1, `rgba(${cg},0)`); ctx.fillStyle = hg; ctx.fillRect(gx - 9, gy - 9, 18, 18);
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgb(${cg})`; ctx.beginPath(); ctx.moveTo(gx, gy - 3); ctx.lineTo(gx + 3, gy); ctx.lineTo(gx, gy + 3); ctx.lineTo(gx - 3, gy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(gx - 1, gy - 1, 1, 1); ctx.restore();
  }
  // únicos y jefes: aura
  if (!e.muerto && e.tipo === 'monstruo' && m.calidad >= 2) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + Math.sin(tiempo * 4) * 0.06;
    const g = ctx.createRadialGradient(px, py - 30 * esc, 4, px, py - 30 * esc, 46 * esc); g.addColorStop(0, m.calidad >= 3 ? '#ff4010' : '#c08020'); g.addColorStop(1, '#00000000');
    ctx.fillStyle = g; ctx.fillRect(px - 50 * esc, py - 80 * esc, 100 * esc, 100 * esc); ctx.restore();
  }
  // el arco del arma: lo que barre la hoja entre un cuadro y el siguiente queda dibujado un instante
  // el héroe con un golpe cuerpo a cuerpo: la media luna ancha del tajo (render/tajos.ts); si no, la estela fina de siempre
  // (se dibuja después, delante de los enemigos pegados: va como su propio paso en el orden, `tajoPend`)
  const tajo = ok && !e.muerto && e.tipo === 'heroe' && tajoAplica(j);
  if (tajo) tajoPend = [e, q, px, py, esc, tiempo];
  if (ok && !e.muerto && q.hoja && !tajo && !(window as any).__sinEstela) estelaArma(j, e, q, px, py, esc, tiempo);
  // el arma viva: el filo encendido, la forma de su elemento pegada a la hoja, lo que suelta en el vuelo y el orbe de los
  // cetros. Las únicas y legendarias sin elemento llevan el brillo que recorre el filo
  if (ok && e.tipo === 'heroe' && !e.muerto && q.hoja && !(window as any).__sinDerrame) {
    const ar = j.heroe.d.equipo.arma as any, el = (j.heroe.c.vivo ?? (ar && (ar.rareza === 'unico' || ar.rareza === 'legendario') ? 'acero' : null)) as ElemArma | null;
    if (el && el !== ('fisico' as any)) { const [ox, oy] = aPant(0, 0); if (!formaVista && llamaMundo()) llamaDelante(ctx, j.heroe, px, py); armaViva(ctx, e as any, q, px, py, esc, el, j.heroe.c.tipoArma, tiempo, dtCuadro, ox, oy, 1, true); }
  }
  // (el peso de los poderes: la mano, la carga y el golpe al soltar, render/peso_poder.ts; `__poderesPlanos` lo de antes)
  if (ok && e.tipo === 'heroe' && !formaVista) { const t0 = performance.now(); pesoHeroe(ctx, j, e, q, px, py, esc); dibujarGolpesPoder(ctx, px, py, dtCuadro, esc); const mp = (window as any).__pesoMs; if (mp) { mp.ms += performance.now() - t0; mp.n++; } }
  // (prueba: la hoja en magenta y el tramo vivo en verde, con lo tapado más oscuro)
  if (ok && q.hoja && (window as any).__verHoja && e.tipo === 'heroe') { const h = q.hoja as number[]; ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = '#ff00ff'; ctx.fillRect(px + h[0], py + h[1], 1, 1); ctx.fillRect(px + h[2], py + h[3], 1, 1);
    if (h.length >= 9) for (let i = 0; i <= 12; i++) { const u = i / 12, s2 = Math.min(5, Math.floor(u * 6)); ctx.fillStyle = (h[4] >> s2) & 1 ? '#00ff00' : '#006000'; ctx.fillRect(Math.round(px + h[5] + (h[7] - h[5]) * u), Math.round(py + h[6] + (h[8] - h[6]) * u), 1, 1); } ctx.restore(); }
  // los enemigos con arma de elemento (encantados, campeones, únicos y jefes con arma en la mano) la llevan viva también,
  // más contenida y sin luz propia, y como mucho seis a la vez
  if (ok && e.tipo === 'monstruo' && !e.muerto && !(e as any).dueno && q.hoja && !(window as any).__sinVivaMonstruos && vivasMonstruo < (E.tactil ? 3 : 6) && Math.hypot((q.hoja[2] - q.hoja[0]) * esc, (q.hoja[3] - q.hoja[1]) * esc) >= 10) {
    const el = elemMonstruo(m);
    if (el) { vivasMonstruo++; const [ox, oy] = aPant(0, 0); if (finaM) llamaDelante(ctx, e, px, py); armaViva(ctx, e as any, q, px, py, esc, el, '', tiempo, dtCuadro, ox, oy, 0.6, false, mascaraMonstruo(q, px, py, esc, e.dir), finaM); }
  }
  // (la llama viva de la palmatoria de Vesperio, render/vela_vesperio.ts)
  if (ok && e.tipo === 'monstruo' && !e.muerto && m.def.sprite === 'vesperio') velaVesperio(ctx, m as any, q, px, py, esc ?? 1, tiempo, alfaM);
  // aura del héroe: la mitad de adelante, encima del cuerpo
  if (e.tipo === 'heroe' && !e.muerto && !camCine.on) { auraHeroe(j, px, py, tiempo, false); if (!tajoPend) torbellinoAro(ctx, j, px, py, tiempo, false); }
  // zona de clic
  // los aliados (Thor, invocados, escoltas) no se eligen con el clic: el clic los atraviesa
  // (pueblo vivo: la gente que camina o trabaja se toca más fácil, con una caja pareja alrededor del cuerpo y no del cuadro, que
  // cambia con el martillo en alto; los chicos como Tomás no se escapan del clic)
  if ((e as any).vecino) { /* (la gente sin nombre no se elige: el clic es siempre de quien tiene algo que decir) */ }
  else if (!e.muerto && e.tipo === 'npc' && !(window as any).__puebloQuieto) { const ax = Math.max(q.w * esc * 0.3, 13 * esc), alto = Math.max(q.ay * esc, 52 * esc); picks.push({ tipo: 'npc', ref: e, x0: px - ax, y0: py - alto, x1: px + ax, y1: py + 8, prof: e.x + e.y }); }
  else if (!e.muerto && e.tipo !== 'heroe' && !(e as any).dueno) picks.push({ tipo: e.tipo === 'npc' ? 'npc' : 'monstruo', ref: e, x0: px - q.ax * esc + q.w * esc * 0.2, y0: py - q.ay * esc, x1: px - q.ax * esc + q.w * esc * 0.8, y1: py + 6, prof: e.x + e.y });
  // frase del jefe
  // (la frase del jefe ya no se escribe acá, dentro del orden del mundo: las rocas de delante la tapaban. Va encima, ver frasesMonstruos)
  // la barra de vida va a la altura de la cabeza del cuerpo quieto (el de ataque sube y bajaba la barra a cada cuadro)
  if (!e.muerto && (e.tipo === 'monstruo' || e.tipo === 'invocado')) { const fq = cuadrosMonstruo(m.def.sprite, 'quieto', 's')[0], alto = Math.min(150, altoCabeza(fq, q)) * (esc ?? 1); anotarBarra(m, px, py - alto); }
  if (e.tipo === 'monstruo' && m.habla && m !== j.jefe) frasesPendientes.push({ txt: m.habla, x: px, y: py - 95 * esc, a: Math.min(1, ((m as any).hablaT ?? 1) / 0.6) });
}

const PILAR: Record<string, string> = { magico: 'magico', raro: 'raro', conjunto: 'conjunto', unico: 'unico', legendario: 'legendario' };
const GEMAS = ['rubi', 'zafiro', 'topacio', 'esmeralda', 'amatista', 'diamante'];
/** Aura del héroe partida por profundidad: los anillos del piso en dos mitades y lo que orbita según su lado. */
function auraHeroe(j: Juego, px: number, py: number, tiempo: number, atras: boolean) {
  // el cetro del final de la Corona Fría: el héroe arde con su llama fría (detrás del cuerpo)
  if (atras && Object.values(j.heroe.d.equipo).some((o: any) => o?.rareza === 'legendario' && o.nombre?.[0] === 'Cetro de la Corona Fría')) dibujarEfecto({ id: 'llama_corona_fria', x: j.heroe.x, y: j.heroe.y, t: tiempo, dir: 0, escala: 0.9, z: 0 } as Efecto, tiempo);
  if (atras && j.heroe.c.vivo) luzPisoArma(ctx, px, py, j.heroe.c.vivo, tiempo);
  const au = Object.values(j.heroe.buffs).find((b) => b.t > 9000);
  const ae = auraEquipo(j.heroe.d.equipo as any);
  // mitad trasera del anillo: de PI a 2PI (arriba en pantalla); delantera: de 0 a PI
  const a0 = atras ? Math.PI : 0, a1 = atras ? Math.PI * 2 : Math.PI;
  if (ae) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const c = ae.color, pul = 0.5 + Math.sin(tiempo * 2.4) * 0.5;
    if (!atras) { const g = ctx.createRadialGradient(px, py - 40, 6, px, py - 40, 60); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.16 * ae.k + 0.06 * pul})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(px - 60, py - 100, 120, 120); }
    ctx.globalAlpha = 0.25 + 0.2 * pul * ae.k; ctx.strokeStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(px, py, 26 + pul * 4, 13 + pul * 2, 0, a0, a1); ctx.stroke();
    for (let k = 0; k < 3; k++) { const a = tiempo * 1.7 + k * 2.1; if ((Math.sin(a) < 0) !== atras) continue; ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(px + Math.cos(a) * 24, py - 10 - ((tiempo * 30 + k * 23) % 70) + Math.sin(a) * 8, 2, 2); }
    ctx.restore();
  }
  if (au && !presenciasVivas()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + Math.sin(tiempo * 3) * 0.08; ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, py, 34, 17, 0, a0, a1); ctx.stroke(); ctx.restore(); }
  if (j.heroe.escudoHueso > 0 && !presenciasVivas()) for (let k = 0; k < 4; k++) { const a = tiempo * 3 + k * 1.57; if ((Math.sin(a) < 0) !== atras) continue; ctx.fillStyle = '#e0d8c0'; ctx.fillRect(px + Math.cos(a) * 20, py - 30 + Math.sin(a) * 10, 3, 6); }
}

function dibujarBotinSuelo(s: any, px: number, py: number, t: number) {
  const k = Math.min(1, s.t * 3);
  const salto = (1 - k) * 18 * Math.sin(k * Math.PI);
  const anim = (id: string, v: string, una = false, t0 = 0) => { const m = objetoMeta(id, v); if (!m || !m.f.length) return false; const i = Math.floor(((una ? t0 : t) * 25) / m.t); dibujar(ctx, m.f[una ? Math.min(m.f.length - 1, i) : i % m.f.length], px, py - salto); return true; };
  ctx.save();
  // oro: cae tintineando y queda como montón con brillo
  if (s.oro) {
    const ok = s.t < 0.7 ? anim('oro_caida', s.oro >= 100 ? 'muchas' : 'pocas', true, s.t) : anim('oro_monton', s.oro >= 400 ? 'grande' : s.oro >= 80 ? 'mediano' : 'pequeno');
    if (!ok) { for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#c09030' : '#f0d070'; ctx.fillRect(px - 6 + i * 2.5, py - 4 - (i % 3) - salto, 4, 3); } }
    ctx.restore(); return;
  }
  const o = s.o;
  // haz de luz debajo según la rareza (las runas y gemas también brillan)
  const pv = PILAR[o.rareza] ?? (o.tipo === 'runa' || o.tipo === 'gema' ? 'raro' : null);
  // únicos y legendarios: la columna de luz de pixelfx
  // (27 dic, render/monton_botin.ts: de un montón, el pilar es de la mejor pieza; las demás dejan su brillo al pie)
  const col = columnaDe(s);
  if (col < 0.98) { const k = (1 - col) * Math.min(1, s.t * 2) * (0.75 + 0.25 * Math.sin(t * 3 + px)), cp = PIE[o.rareza] ?? '190,210,255'; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(px, py - 4, 1, px, py - 4, 20); g.addColorStop(0, `rgba(${cp},${0.34 * k})`); g.addColorStop(1, `rgba(${cp},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py - 4, 20, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  if ((o.rareza === 'unico' || o.rareza === 'legendario') && (col < 0.02 || dibujarPfx(ctx, 'fx_columna_botin', t, px, py, { alfa: Math.min(1, s.t * 2) * col }))) {
    // el legendario arde: el pie de la columna en brasa roja que late y chispas que suben (el único queda en oro)
    if (o.rareza === 'legendario' && !(window as any).__botinSuave) {
      const k = Math.min(1, s.t * 2) * (0.7 + 0.3 * Math.sin(t * 5)) * (0.3 + 0.7 * col);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(px, py - 6, 1, px, py - 6, 30); g.addColorStop(0, `rgba(255,120,40,${0.55 * k})`); g.addColorStop(0.5, `rgba(220,50,20,${0.25 * k})`); g.addColorStop(1, 'rgba(160,20,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py - 6, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 10; i++) { const u = (t * (0.5 + (i % 3) * 0.15) + i * 0.137) % 1; ctx.globalAlpha = (1 - u) * k; ctx.fillStyle = u < 0.4 ? '#ffd27a' : '#ff6a2a'; ctx.fillRect(Math.round(px + Math.sin(i * 7.1 + t * 2) * 9), Math.round(py - 4 - u * 70), 2, 2); }
      ctx.restore();
    }
  }
  else if (pv) { const m = objetoMeta('botin_pilar', pv); if (m && m.f.length && col > 0.02) { ctx.globalAlpha = Math.min(1, s.t * 2) * 0.9 * col; dibujar(ctx, m.f[Math.floor((t * 25) / m.t) % m.f.length], px, py); ctx.globalAlpha = 1; } }
  else { ctx.globalAlpha = 0.5; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(px, py, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  if (o.tipo === 'gema') { const g = GEMAS.find((x) => o.base.startsWith(x)); if (g && anim('gema_suelo', g)) { ctx.restore(); return; } }
  const b = baseDe(o);
  const ENCS: Record<string, string> = { fuego: '_fuego', frio: '_hielo', rayo: '_rayo', veneno: '_veneno', sombra: '_sombra', luz: '_sagrado', sangre: '_sangre' };
  const meta = (o.leg ? objetoMeta(`arma_${o.leg}`, 'suelo') : null) ?? (b?.arma && b.arma !== 'puno' ? (objetoMeta(`arma_${b.arma}${o.vivo ? ENCS[o.vivo] ?? '' : ''}`, 'suelo') ?? objetoMeta(`arma_${b.arma}`, 'suelo')) : null);
  // arma elemental sin dibujo propio de su elemento: un resplandor de su color debajo
  if (o.vivo && meta && !objetoMeta(`arma_${b?.arma}${ENCS[o.vivo] ?? ''}`, 'suelo')) {
    const COL: Record<string, string> = { fuego: '255,120,40', frio: '130,200,255', rayo: '210,200,255', veneno: '110,230,70', sombra: '150,80,230', luz: '255,230,150', sangre: '230,30,40' };
    const g = ctx.createRadialGradient(px, py - 4, 1, px, py - 4, 22); const c = COL[o.vivo] ?? '255,200,120', k = 0.45 + 0.15 * Math.sin(t * 4);
    g.addColorStop(0, `rgba(${c},${k})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py - 4, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  if (meta && meta.f.length) dibujar(ctx, meta.f[Math.floor(t * 25 / meta.t) % meta.f.length], px, py - salto);
  else { ctx.translate(0, -salto); icono(o, px - 11, py - 20, 22, 22, t); }
  ctx.restore();
}

/** Qué portal vivo va en esta zona: el del pueblo, el del infierno (acto 5) o el de las mazmorras y el campo. */
export const tipoPortal = (j: Juego) => (j.zona.tipo === 'pueblo' ? 'pueblo' : /^a5_/.test(j.zona.id) ? 'infierno' : 'mazmorra');
function dibujarPortal(j: Juego, t: number) {
  const p = j.portal!;
  if ((j as any).portalZona !== j.zona.id && j.zona.tipo !== 'pueblo') return;
  const [px, py] = j.zona.tipo === 'pueblo' ? aPant(j.zona.entradas.portal[0] + 0.5, j.zona.entradas.portal[1] - 1) : aPant(p.x, p.y);
  // el portal vivo de la Forja: arco gótico con vórtice ámbar en el pueblo, grieta verde mar en la mazmorra, arco roto en
  // el infierno; la luz del piso va aparte, sumada en modo screen debajo del portal
  // el mismo óvalo de remolino de las salidas: dorado si lleva al pueblo; en el pueblo, del color de la zona a la que vuelve
  umbralVivo(px, py, true, j.zona.tipo === 'pueblo' ? ZONAS[(j as any).portalZona] : { tipo: 'pueblo' }, t, 0.5 + 0.5 * Math.sin(t * 3), 4.2, dtCuadro);
  picks.push({ tipo: 'portal', ref: p, x0: px - 22, y0: py - 90, x1: px + 22, y1: py + 6, prof: 1e9 });
}

const SPR_HUECO = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 64 * 0.15, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
// (12 dic, la luz que no quema: el hueco de los fuegos cae más rápido hacia lo oscuro: el centro abierto, la mitad del radio ya en
//  penumbra y el borde en negro. Claroscuro en vez del disco pardo parejo. `__luzQuemaViejo` vuelve al de siempre)
const SPR_HUECO_FUEGO = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.12, 'rgba(0,0,0,1)'); g.addColorStop(0.32, 'rgba(0,0,0,0.78)'); g.addColorStop(0.55, 'rgba(0,0,0,0.4)'); g.addColorStop(0.8, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })();
const sprTintes = new Map<string, HTMLCanvasElement>();
/** (12 dic) El tinte de un fuego con la luz juntada cerca de la llama (cae rápido): el color se queda en lo que el fuego alumbra de verdad. */
const sprTintesF = new Map<string, HTMLCanvasElement>();
function sprTinteFuego(col: string): HTMLCanvasElement {
  let c = sprTintesF.get(col);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(col); const k = m ? `${m[1]},${m[2]},${m[3]}` : '255,160,80';
    // (lo que aporta cae como (1 − t)³ desde un centro entero hasta el 10 %: el de siempre iba del color al negro transparente, (1 − t)²)
    for (let t = 0; t <= 1.0001; t += 0.1) g.addColorStop(Math.min(1, t), `rgba(${k},${(t < 0.1 ? 1 : ((1 - t) / 0.9) ** 3).toFixed(3)})`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); sprTintesF.set(col, c); if (sprTintesF.size > 200) sprTintesF.delete(sprTintesF.keys().next().value!); }
  return c;
}
function sprTinte(col: string): HTMLCanvasElement {
  let c = sprTintes.get(col);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); sprTintes.set(col, c); if (sprTintes.size > 200) sprTintes.delete(sprTintes.keys().next().value!); }
  return c;
}
/** (7 dic) Las luces de poder que tienen delante las mismas piezas altas: su hueco y su tinte van juntos en un lienzo del tamaño de lo que
 * alumbran (recortado a la pantalla), se les borra la silueta de esas piezas y se pegan (ver dibujarLuz). Sumar los huecos con
 * 'source-over' y borrar con el resultado da lo mismo que borrar cada uno con 'destination-out'. */
const idsPieza = new WeakMap<object, number>(); let idPieza = 0;
const piezaId = (o: object): number => { let i = idsPieza.get(o); if (i === undefined) idsPieza.set(o, i = ++idPieza); return i; };
type LuzTapa = { x: number; y: number; cy: number; r: number; c: [number, number, number]; kh: number; kt: number; ty: number; rt: number };
/** Las luces como siempre (sin borrar la silueta): las que no entraron en el presupuesto del cuadro. */
function luzSuelta(ls: LuzTapa[]) {
  for (const l of ls) { lctx.globalAlpha = Math.min(1, l.kh); lctx.drawImage(SPR_HUECO, l.x - l.r, l.cy - l.r, l.r * 2, l.r * 2); bctx.globalAlpha = l.kt; bctx.drawImage(sprTinte(`rgb(${l.c[0]},${l.c[1]},${l.c[2]})`), l.x - l.rt, l.ty - l.rt, l.rt * 2, l.rt * 2); }
  lctx.globalAlpha = 1; bctx.globalAlpha = 1;
}
/** (25 dic 2026) Los cuerpos junto a una luz en este cuadro. El resplandor de los fuegos va sobre la pantalla entera ('color-dodge' y 'screen') y a un cuerpo, que ya
 *  recibió su luz por su lado, lo aplanaba: el abrigo sin oscuros ni costuras, un muñeco de cobre en la Fragua y un fantasma celeste junto al fuego frío. A cada uno le
 *  llega una parte, con su silueta y sin lo alto que tenga delante. `__cuerpoCobre` lo de antes. */
const cuerposLuz: { e: Ent; q: Cuadro; px: number; py: number; esc: number; k: number }[] = [];
function resguardarCuerpos(negro: boolean) {
  if (!cuerposLuz.length) return; const K = (window as any).__kCuerpo ?? 0.6; bctx.save(); bctx.imageSmoothingEnabled = false; if (!negro) bctx.globalCompositeOperation = 'destination-out';
  for (const c of cuerposLuz) {
    const { q, px, py, esc } = c, im = imagenViva(q); if (!im) continue; const x0 = Math.floor(px - q.ax * esc), y0 = Math.floor(py - q.ay * esc), w = Math.ceil(q.w * esc) + 1, h = Math.ceil(q.h * esc) + 1; if (x0 > W || y0 > H || x0 + w < 0 || y0 + h < 0) continue;
    const ts = tapasDe((c.e as any).x, (c.e as any).y, [x0, y0, x0 + w, y0 + h]), t = lienzoTrabajo(w, h); t.c.save(); t.c.setTransform(1, 0, 0, 1, 0, 0); t.c.globalAlpha = 1; t.c.imageSmoothingEnabled = false; t.c.globalCompositeOperation = 'copy'; t.c.drawImage(im, q.x, q.y, q.w, q.h, px - q.ax * esc - x0, py - q.ay * esc - y0, q.w * esc, q.h * esc);
    if (ts.length) { t.c.globalCompositeOperation = 'destination-out'; siluetasEn(t.c, ts, x0, y0); } t.c.globalCompositeOperation = 'source-in'; t.c.fillStyle = '#000'; t.c.fillRect(0, 0, w, h); t.c.restore();
    bctx.globalAlpha = K * Math.min(1, c.k * 1.6); bctx.drawImage(t.cv, 0, 0, w, h, x0, y0, w, h);
  }
  bctx.restore(); cuerposLuz.length = 0;
}
function luzTapada(ls: LuzTapa[], ts: Tapa[]) {
  // Solo lo que cae sobre las piezas (R: la caja de las luces contra la de las piezas) pasa por el lienzo chico, y a media resolución: el
  // hueco y el tinte son degradados y no pierden nada, el borde de la silueta queda apenas suavizado. Lo de fuera de R se pinta como
  // siempre, con R recortada
  const S = 0.5;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const l of ls) { x0 = Math.min(x0, l.x - l.r, l.x - l.rt); y0 = Math.min(y0, l.cy - l.r, l.ty - l.rt); x1 = Math.max(x1, l.x + l.r, l.x + l.rt); y1 = Math.max(y1, l.cy + l.r, l.ty + l.rt); }
  for (const T of ts) { bx0 = Math.min(bx0, T.l); by0 = Math.min(by0, T.t); bx1 = Math.max(bx1, T.r); by1 = Math.max(by1, T.b); }
  x0 = Math.max(0, Math.floor(Math.max(x0, bx0))); y0 = Math.max(0, Math.floor(Math.max(y0, by0))); x1 = Math.min(W, Math.ceil(Math.min(x1, bx1))); y1 = Math.min(H, Math.ceil(Math.min(y1, by1)));
  const w = x1 - x0, h = y1 - y0, ws = Math.ceil(w * S), hs = Math.ceil(h * S);
  const pinta = (c: CanvasRenderingContext2D, capa: number) => { for (const l of ls) {
    if (capa) { c.globalAlpha = l.kt; c.drawImage(sprTinte(`rgb(${l.c[0]},${l.c[1]},${l.c[2]})`), l.x - l.rt, l.ty - l.rt, l.rt * 2, l.rt * 2); }
    else { c.globalAlpha = Math.min(1, l.kh); c.drawImage(SPR_HUECO, l.x - l.r, l.cy - l.r, l.r * 2, l.r * 2); } } c.globalAlpha = 1; };
  if (w <= 0 || h <= 0) { pinta(lctx, 0); pinta(bctx, 1); return; }
  const m = lienzoTrabajo(ws, hs); m.c.setTransform(1, 0, 0, 1, 0, 0); m.c.globalCompositeOperation = 'source-over'; m.c.globalAlpha = 1; m.c.clearRect(0, 0, ws, hs);
  m.c.setTransform(S, 0, 0, S, 0, 0); siluetasEn(m.c, ts, x0, y0); m.c.setTransform(1, 0, 0, 1, 0, 0);
  for (const capa of [0, 1]) {
    const dst = capa ? bctx : lctx;
    dst.save(); dst.beginPath(); dst.rect(-1e4, -1e4, 3e4, 3e4); dst.rect(x0, y0, w, h); dst.clip('evenodd'); pinta(dst, capa); dst.restore();
    const { cv, c } = lienzoTrabajo(ws, hs); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, ws, hs);
    c.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); pinta(c, capa);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.drawImage(m.cv, 0, 0, ws, hs, 0, 0, ws, hs); c.globalCompositeOperation = 'source-over';
    const sm = dst.imageSmoothingEnabled; dst.imageSmoothingEnabled = true; dst.drawImage(cv, 0, 0, ws, hs, x0, y0, w, h); dst.imageSmoothingEnabled = sm;
  }
}
/** Si la imagen de cine no pudo en este cuadro: la oscuridad de siempre encima (la niebla de guerra ya está). */
function dibujarLuzFalla(j: Juego, t: number) { dibujarLuz(j, t); }
function dibujarLuz(j: Juego, t: number, cine = false) {
  const z = j.zona;
  if (cine) {
    // (la imagen de cine, render/cine_gl.ts: la oscuridad y el tinte de cada luz los pone la tarjeta gráfica; acá solo el
    //  fogonazo de pantalla y la niebla de guerra)
    if (destello > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = destello * 0.16 * acc.destellos * (0.2 + 0.8 * nochePfx()); ctx.fillStyle = `rgb(${destelloColor[0]},${destelloColor[1]},${destelloColor[2]})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  } else {
  if (luz.width !== W || luz.height !== H) { luz.width = W; luz.height = H; brillo.width = W; brillo.height = H; }
  // (tope 0,88: con 0,97 el piso lejos de toda luz quedaba negro puro y parecía que no había nada. Así se intuye siempre,
  // como en el Diablo de Rick, y la clave baja se mantiene. `__topeOscuro` para comparar)
  const oscuro = Math.min((window as any).__topeOscuro ?? 0.88, z.oscuridad + (z.tipo === 'pueblo' ? -0.1 : 0.08)) * (1 - destello * 0.5);
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, W, H);
  // (acto 2: cada tumba con el color de su oscuridad: el negro azulado del pozo, el ámbar del templo, el morado del rey)
  const tinta = varianteDe(z.id)?.tinta;
  // (23 dic 2026: lo oscuro tiene color, un azul de noche casi negro; el negro puro aplanaba los muros en sombra. `__negroPuro` lo de antes)
  lctx.fillStyle = tinta ? `rgba(${tinta[0]},${tinta[1]},${tinta[2]},${oscuro})` : (window as any).__negroPuro ? `rgba(0,0,0,${oscuro})` : `rgba(${z.tipo === 'mazmorra' ? '7,9,15' : '6,9,16'},${oscuro})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  // (23 dic 2026, la luz que multiplica: el tinte de los fuegos se sumaba ('screen') encima del dibujo, levantaba los negros y dejaba todo
  // lechoso junto a cada fuego. Ahora la luz multiplica lo que toca ('color-dodge' sobre un lienzo negro: la piedra clara se enciende, la grieta
  // sigue negra) y solo un poco se suma, que es el aire. `__luzLechosa` lo de antes)
  const multiplica = !(window as any).__luzLechosa && !(window as any).__luzQuemaViejo;
  if (multiplica) { bctx.globalCompositeOperation = 'source-over'; bctx.globalAlpha = 1; bctx.fillStyle = '#000'; bctx.fillRect(0, 0, W, H); } else bctx.clearRect(0, 0, W, H);
  // degradados pintados una vez y escalados: mucho más baratos que crear uno por luz y por cuadro
  const fuegoNuevo = !(window as any).__luzQuemaViejo;
  const hueco = (x: number, y: number, r: number, k = 1, spr: HTMLCanvasElement = SPR_HUECO) => { lctx.globalAlpha = Math.min(1, k); lctx.drawImage(spr, x - r, y - r, r * 2, r * 2); lctx.globalAlpha = 1; };
  const tinte = (x: number, y: number, r: number, c: string, a: number) => { bctx.globalAlpha = Math.min(1, fuegoNuevo ? a * 1.4 : a); bctx.drawImage(fuegoNuevo ? sprTinteFuego(c) : sprTinte(c), x - r, y - r, r * 2, r * 2); bctx.globalAlpha = 1; };
  // clave baja: la antorcha del héroe ya no abre la oscuridad del todo (el misterio vuelve); en el pueblo casi no hay
  // oscuridad y en las mazmorras más negras se deja un poco más para que el héroe no se pierda. Su radio no cambia
  const kHeroe = z.tipo === 'pueblo' ? 0.75 : z.oscuridad >= 0.9 ? 0.6 : 0.52;
  if ((window as any).__lucesDbgOn) (window as any).__lucesDbg = luces.map((l) => [Math.round(l.x), Math.round(l.y), Math.round(l.r), l.c, +(+l.k).toFixed(2), l.blanca ? 1 : 0, (l as any).id ?? '']);
  const tapadas = new Map<string, { ts: Tapa[]; ls: LuzTapa[] }>();
  cuadroLuz(); const [lox, loy] = aPant(0, 0), LOX = Math.round(lox), LOY = Math.round(loy);
  for (const l of luces) {
    const cy = l.y - Math.min(40, l.h * 0.45);
    // (23 dic 2026, luz_forma.ts) el fuego quieto con su forma: cae en el piso, sube por la cara del muro que lo mira y no pasa del otro lado
    const lam = l.fija ? lamparaDe(z, l) : null;
    if (lam) { lctx.globalAlpha = Math.min(0.96, 0.6 + l.k * 0.42); lctx.drawImage(lam.cv, lam.x + LOX, lam.y + LOY, lam.w, lam.h); lctx.globalAlpha = 1; bctx.globalAlpha = Math.min(1, Math.min(0.5, 0.18 + l.k * 0.28) * 1.45); bctx.drawImage(lam.cv, lam.x + LOX, lam.y + LOY, lam.w, lam.h); bctx.globalAlpha = 1; continue; }
    // (7 dic) la luz de un poder que nace detrás de una pieza alta (un muro, una casa) no aclara la cara de esa pieza que mira a la
    // cámara: su hueco y su tinte se arman en un lienzo chico y se les borra la silueta de la pieza (render/bajo_lo_alto.ts)
    if ((l as any).poder && !l.blanca) { const [wx, wy] = pisoDe(l.x, l.y), ts = tapasDe(wx, wy, [l.x - l.r, cy - l.r, l.x + l.r, cy + l.r]);
      // (juntas las luces que tienen delante las mismas piezas, aunque cada una alcance otras tiras: la silueta es de la pieza)
      if (ts.length) { const key = [...new Set(ts.map((T) => piezaId(T.o)))].sort((a, b) => a - b).join(','); let g = tapadas.get(key); if (!g) tapadas.set(key, g = { ts: [], ls: [] });
        for (const T of ts) if (!g.ts.includes(T)) g.ts.push(T);
        g.ls.push({ x: l.x, y: l.y, cy, r: l.r, c: l.c, kh: Math.min(0.85, 0.5 + l.k * 0.4), kt: Math.min(0.5, 0.18 + l.k * 0.28) * ((l as any).de === j.heroe && !(window as any).__tinteHeroeFuerte ? 0.3 : 1), ty: l.y - Math.min(30, l.h * 0.3), rt: l.r * 0.85 }); continue; } }
    // (la antorcha del héroe: la misma de siempre, pero los muros la paran)
    if (l.blanca && !(l as any).cuerpo && l.de === j.heroe) { const an = antorchaDe(z, j.heroe.x, j.heroe.y, l.x - LOX, cy - LOY, l.r); if (an) { lctx.globalAlpha = Math.min(1, kHeroe * 1.08); lctx.drawImage(an.cv, an.x + LOX, an.y + LOY, an.w, an.h); lctx.globalAlpha = 1; continue; } }
    hueco(l.x, cy, l.r, l.blanca ? kHeroe * ((l as any).cuerpo ? l.k : 1) : fuegoNuevo ? Math.min(0.94, 0.55 + l.k * 0.45) : Math.min(0.85, 0.5 + l.k * 0.4), !l.blanca && fuegoNuevo ? SPR_HUECO_FUEGO : SPR_HUECO);
    // (4 dic) la luz que lleva el héroe encima (la del arma viva en la mano, el aura legendaria) tiñe el piso, no a él: sumada entera
    // sobre su cuerpo, el oro blanco y la placa clara salían lilas (el rayo) o rosados (la sangre) y no se parecían al muñeco.
    // `__tinteHeroeFuerte` lo de antes
    if (!l.blanca) tinte(l.x, l.y - Math.min(30, l.h * 0.3), l.r * 0.85, `rgb(${l.c[0]},${l.c[1]},${l.c[2]})`, Math.min(0.5, 0.18 + l.k * 0.28) * ((l as any).de === j.heroe && !(window as any).__tinteHeroeFuerte ? 0.3 : 1));
  }
  if (tapadas.size) { const tl0 = reloj();
    // (las más fuertes primero; las que no entran en el presupuesto del cuadro van como siempre, ver quedaTapado en bajo_lo_alto.ts)
    const gs = [...tapadas.values()]; if (gs.length > 1) gs.sort((a, b) => b.ls.reduce((s, l) => s + l.kh * l.r, 0) - a.ls.reduce((s, l) => s + l.kh * l.r, 0));
    for (const g of gs) { if (quedaTapado('luz')) { const tg = performance.now(); luzTapada(g.ls, g.ts); gastarTapado('luz', tg); } else luzSuelta(g.ls); }
    costo(tl0, 'luz'); }
  // (pruebas: lo que costarían esas mismas luces pintadas como siempre, en un lienzo aparte del mismo tamaño)
  if (tapadas.size && (window as any).__luzBench) { const { c } = lienzoTrabajo(W, H); const tb = reloj(); for (const g of tapadas.values()) for (const l of g.ls) { c.globalCompositeOperation = 'destination-out'; c.globalAlpha = Math.min(1, l.kh); c.drawImage(SPR_HUECO, l.x - l.r, l.cy - l.r, l.r * 2, l.r * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = l.kt; c.drawImage(sprTinte(`rgb(${l.c[0]},${l.c[1]},${l.c[2]})`), l.x - l.rt, l.ty - l.rt, l.rt * 2, l.rt * 2); } c.globalAlpha = 1; costo(tb, 'luzBase'); }
  resguardarCuerpos(multiplica);
  ctx.drawImage(luz, 0, 0);
  // (de día el piso ya es claro: el tinte de las luces sumado entero lo quemaba a blanco, así que baja con la claridad)
  // (12 dic, la luz que no quema: el tinte de los fuegos se mezcla en 'screen', que nunca pasa del blanco y frena al acercarse (un techo
  //  suave, como el hombro de una película), en vez de sumarse entero ('lighter'), que quemaba a blanco lo claro junto al fuego.
  //  `__luzQuemaViejo` lo de antes)
  ctx.save(); const kBri = (window as any).__sinBrillo ? 0 : 0.45 + 0.55 * Math.min(1, z.oscuridad / 0.6);
  if (multiplica) { ctx.globalCompositeOperation = 'color-dodge'; ctx.globalAlpha = kBri * ((window as any).__kDodge ?? 0.6); ctx.drawImage(brillo, 0, 0); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = kBri * ((window as any).__kAire ?? 0.3); ctx.drawImage(brillo, 0, 0); }
  else { ctx.globalCompositeOperation = fuegoNuevo ? 'screen' : 'lighter'; ctx.globalAlpha = kBri; ctx.drawImage(brillo, 0, 0); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';
  if (destello > 0.02) { ctx.globalAlpha = destello * 0.16 * acc.destellos * (0.2 + 0.8 * nochePfx()); ctx.fillStyle = `rgb(${destelloColor[0]},${destelloColor[1]},${destelloColor[2]})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  }
  // niebla de guerra: lo no explorado se ve negro del todo (salvo las piezas ancla: la catedral no se recorta)
  const conAncla = anclasCuadro.length > 0;
  let nc: CanvasRenderingContext2D = ctx;
  if (conAncla) { if (nieblaCv.width !== W || nieblaCv.height !== H) { nieblaCv.width = W; nieblaCv.height = H; } nc = nieblaCv.getContext('2d')!; nc.clearRect(0, 0, W, H); }
  // La máscara se arma chiquita (1/20) con una mancha redonda por baldosa tapada y se agranda suavizada: el borde de lo
  // visto y el borde del mundo quedan como una penumbra de contorno irregular, no como rombos cortados a regla.
  // Lo que no tiene piso también entra en la máscara: así el filo del mapa se funde en la oscuridad.
  const NB = 20, nw = Math.ceil(W / NB) + 2, nh = Math.ceil(H / NB) + 2;
  if (nieblaBaja.width !== nw || nieblaBaja.height !== nh) { nieblaBaja.width = nw; nieblaBaja.height = nh; }
  const nb = nieblaBaja.getContext('2d')!; nb.clearRect(0, 0, nw, nh); nb.fillStyle = '#000';
  const lotes = !(window as any).__sinLotes;
  const [fx0] = aMundo(0, 0), [, fy0] = aMundo(W, 0), [fx1] = aMundo(W, H), [, fy1] = aMundo(0, H);
  let hay = false; const mar = sueloNuevo() && marDe(z.id) ? marVisto(z) : null;
  for (let by = Math.floor(fy0 / 5) - 2; by <= Math.ceil(fy1 / 5) + 2; by++) for (let bx = Math.floor(fx0 / 5) - 2; bx <= Math.ceil(fx1 / 5) + 2; bx++) {
    const dentro = bx >= 0 && by >= 0 && bx < z.tw && by < z.th;
    if (dentro && z.explorado[by * z.tw + bx] && z.pisos[by * z.tw + bx]) continue;
    if (mar && !(dentro && z.pisos[by * z.tw + bx]) && bx >= -M_VISTA && by >= -M_VISTA && bx < z.tw + M_VISTA && by < z.th + M_VISTA && mar[(by + M_VISTA) * (z.tw + M_VISTA * 2) + bx + M_VISTA]) continue; // (el mar que rodea la costa se ve desde la orilla)
    // la roca encerrada (rellenarBolsas) no se tapa si ya se vio piso cerca: a tres baldosas o menos, porque el centro de un
    // macizo ancho no tiene piso al lado y la niebla le dejaba un ojo negro en medio de la roca
    if (dentro && z.roca?.[by * z.tw + bx]) { let visto = false; for (let dy = -3; dy <= 3 && !visto; dy++) for (let dx = -3; dx <= 3; dx++) { const x = bx + dx, y = by + dy; if (x >= 0 && y >= 0 && x < z.tw && y < z.th && z.pisos[y * z.tw + x] && z.explorado[y * z.tw + x]) { visto = true; break; } } if (visto) continue; }
    // una baldosa vacía que queda justo DETRÁS de piso ya visto no se tapa: en pantalla cae sobre los muros, los árboles y
    // la cabeza del que está parado en ese borde
    if (!(dentro && z.pisos[by * z.tw + bx])) {
      const visto = (x: number, y: number) => x >= 0 && y >= 0 && x < z.tw && y < z.th && !!z.pisos[y * z.tw + x] && !!z.explorado[y * z.tw + x];
      if (visto(bx + 1, by) || visto(bx, by + 1) || visto(bx + 1, by + 1)) continue;
    }
    const [px, py] = aPant(bx * 5 + 2.5, by * 5 + 2.5);
    if (px < -140 || px > W + 140 || py < -90 || py > H + 90) continue;
    // cada mancha con su tamaño (sale de la baldosa, no cambia con el tiempo): el contorno no repite
    const k = dentro && z.pisos[by * z.tw + bx] ? 0.92 + 0.3 * hashCelda(bx * 3 + 1, by * 7 + 2) : z.tipo === 'mazmorra' ? 0.74 + 0.2 * hashCelda(bx * 3 + 1, by * 7 + 2) : 0.95 + 0.6 * hashCelda(bx * 3 + 1, by * 7 + 2); // (en las mazmorras, menos: no debe comerse los muros)
    // (todas las manchas en un solo camino y un solo fill: antes era un fill por baldosa, hasta 200 por cuadro)
    const ex = px / NB + 1, ey = py / NB + 1, rx = (81 * k) / NB;
    if (lotes) { if (!hay) nb.beginPath(); nb.moveTo(ex + rx, ey); nb.ellipse(ex, ey, rx, (41 * k) / NB, 0, 0, Math.PI * 2); }
    else { nb.beginPath(); nb.ellipse(ex, ey, rx, (41 * k) / NB, 0, 0, Math.PI * 2); nb.fill(); }
    hay = true;
  }
  if (hay && lotes) nb.fill();
  if (hay) { nc.save(); nc.imageSmoothingEnabled = true; nc.imageSmoothingQuality = 'high'; nc.drawImage(nieblaBaja, -NB, -NB, nw * NB, nh * NB); nc.restore(); }
  if (conAncla) {
    nc.globalCompositeOperation = 'destination-out';
    for (const a of anclasCuadro) { if (a.br) nc.drawImage(a.br, Math.round(a.px - a.q.ax), Math.round(a.py - a.q.ay)); else dibujar(nc, a.q, a.px, a.py); }
    if (gloriaEn && hay) gloriaEnNiebla(nc, gloriaEn[0], gloriaEn[1], t, gloriaEn[2]);
    nc.globalCompositeOperation = 'source-over';
    ctx.drawImage(nieblaCv, 0, 0);
  }
}

// lo que se ve del mar que rodea los mundos de costa: hasta seis baldosas de una orilla ya vista (se rehace solo cuando se explora algo más)
const M_VISTA = 8; let marClave = '', marMapa = new Uint8Array(0);
function marVisto(z: Juego['zona']): Uint8Array {
  let n = 0; for (const v of z.explorado) n += v; const k = z.id + ':' + z.semilla + ':' + n; if (k === marClave) return marMapa; marClave = k; const w = z.tw + M_VISTA * 2, h = z.th + M_VISTA * 2, m = new Uint8Array(w * h);
  for (let y = 0; y < z.th; y++) for (let x = 0; x < z.tw; x++) { if (!z.explorado[y * z.tw + x] || !z.pisos[y * z.tw + x]) continue; let orilla = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= z.tw || Y >= z.th || !z.pisos[Y * z.tw + X]) { orilla = true; break; } } if (!orilla) continue; for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) if (a * a + b * b <= 38) { const X = x + a + M_VISTA, Y = y + b + M_VISTA; if (X >= 0 && Y >= 0 && X < w && Y < h) m[Y * w + X] = 1; } }
  return (marMapa = m);
}
// ---------------------------------------------------------------- la catedral: plano de llegada y bruma baja
let llegada: { t: number; x: number; y: number; hx: number; hy: number; zona: string } | null = null;
const llegadasVistas = new Set<string>();
function planoLlegada(j: Juego, dt: number) {
  const z = j.zona, h = j.heroe;
  if (!llegada) {
    for (const sa of z.salidas) if (sa.piezas?.length) {
      const fa = sa.piezas[sa.piezas.length - 1], clave = z.id + ':' + z.semilla;
      if (llegadasVistas.has(clave)) continue;
      const pu = puertaAncla(sa), puerta = Math.hypot(h.x - pu.x, h.y - pu.y);
      // (el plano de llegada mira la obra: la catedral 15 celdas atrás de su fachada; un monumento, 13 por su eje desde la puerta: entra entero)
      if (z.id === 'a1_cementerio' || puerta < 20) { llegadasVistas.add(clave); llegada = pu.mon ? { t: 0, x: pu.x - pu.dx * 13, y: pu.y - pu.dy * 13, hx: h.x, hy: h.y, zona: clave } : { t: 0, x: fa.cx + 0.5 - 15, y: fa.cy + 1 - 15, hx: h.x, hy: h.y, zona: clave }; }
    }
  }
  if (!llegada) return;
  if (llegada.zona !== z.id + ':' + z.semilla) { llegada = null; foco.k = 0; return; }
  llegada.t += dt;
  // la posición de partida se toma al asentarse la zona (al entrar, el héroe se ubica en el primer cuadro)
  if (llegada.t < 0.3) { llegada.hx = h.x; llegada.hy = h.y; }
  const movio = Math.hypot(h.x - llegada.hx, h.y - llegada.hy) > 2;
  if (llegada.t < 3.5 && !movio) { foco.x = llegada.x; foco.y = llegada.y; foco.k = Math.min(1, foco.k + dt / 0.8); }
  else { foco.k = Math.max(0, foco.k - dt / 1); if (foco.k <= 0) llegada = null; }
}
/** Bruma baja que se arrastra al pie de la fachada y del costado de la nave y la cabecera (solo con niebla). */
function brumaAncla(j: Juego) {
  const z = j.zona; if (!z.niebla) return;
  ctx.save();
  const mancha = (x: number, y: number) => {
    const [px, py] = aPant(x, y); if (px < -150 || px > W + 150 || py < -100 || py > H + 100) return;
    ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.45);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 120); g.addColorStop(0, `rgba(112,116,122,${z.niebla! * 0.22})`); g.addColorStop(1, 'rgba(112,116,122,0)');
    ctx.fillStyle = g; ctx.fillRect(-120, -120, 240, 240); ctx.restore();
  };
  for (const sa of z.salidas) if (sa.piezas?.length) {
    const fa = sa.piezas[sa.piezas.length - 1], pu = puertaAncla(sa); if ((fa as any).alfaCine === 0) continue;
    // (los monumentos de los actos 2 a 7 no llevan la bruma baja al pie: velaba a los colosos de los costados justo donde más se
    //  mira, con el héroe en la puerta. `__brumaMonumento` la vuelve a poner)
    if (pu.mon) { if ((window as any).__brumaMonumento) for (let i = -8; i <= 8; i += 2) mancha(pu.x + pu.dx * 2 + i * pu.dy, pu.y + pu.dy * 2 - i * pu.dx); continue; }
    for (let i = -6; i <= 6; i += 2) mancha(fa.cx + 0.5 + i, fa.cy + 3.3);
    for (const p of sa.piezas.slice(0, -1)) for (let i = -4; i <= 4; i += 2) mancha(p.cx + 7.7, p.cy + 0.5 + i);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ el suelo no se repite
// Las baldosas de piso son 3 o 4 variantes por tema: solas, se nota la cuadrícula. Encima va (1) un matiz propio de cada
// zona, una textura de un pixel por celda con manchas grandes y medianas más claras, más oscuras, más cálidas o más frías,
// que se estira sobre todo el mapa y multiplica el piso, y (2) detalles sueltos por celda (piedritas, grietas, matas,
// astillas) que salen de la posición: ninguna parte del mapa se ve igual a otra.
let matizDe = '', matizCv: HTMLCanvasElement | null = null;
const PISO_VERDE = /pasto|selva|pantano|par_suelo|musgo/;
function matizSuelo(g: CanvasRenderingContext2D, z: Juego['zona'], ap: (x: number, y: number) => [number, number], bx0: number, bx1: number, by0: number, by1: number, rx0: number, ry0: number, rx1: number, ry1: number): boolean {
  const clave = z.id + ':' + z.semilla;
  if (matizDe !== clave || !matizCv) {
    matizDe = clave; matizCv = document.createElement('canvas'); matizCv.width = z.W; matizCv.height = z.H;
    const g = matizCv.getContext('2d')!, im = g.createImageData(z.W, z.H), r = rng(z.semilla * 31 + 7);
    const campo = (esc: number) => { const gw = Math.ceil(z.W / esc) + 2, gh = Math.ceil(z.H / esc) + 2, gr = Float32Array.from({ length: gw * gh }, () => r()); return (x: number, y: number) => { const fx = x / esc, fy = y / esc, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v); const a = gr[iy * gw + ix], b = gr[iy * gw + ix + 1], c = gr[(iy + 1) * gw + ix], d = gr[(iy + 1) * gw + ix + 1]; return a + (b - a) * su + (c - a + (a - b - c + d) * su) * sv; }; };
    const grande = campo(11), medio = campo(4.3), fino = campo(1.7), calor = campo(15);
    // el relieve: un campo de alturas suave que la luz (de arriba a la izquierda) convierte en lomas y hondonadas, más
    // unos escalones donde la altura cruza de una terraza a otra. Solo a cielo abierto; en las mazmorras el piso es obra.
    const lomas = campo(9), ondas = campo(3.6), rel = z.tipo === 'mazmorra' ? 0 : z.tipo === 'pueblo' ? 0.6 : 1;
    const alt = (x: number, y: number) => (z.alturas ? z.alturas[y * z.W + x] : lomas(x, y) * 0.75 + ondas(x, y) * 0.25);
    for (let y = 0; y < z.H; y++) for (let x = 0; x < z.W; x++) {
      const v = 0.5 * grande(x, y) + 0.32 * medio(x, y) + 0.18 * fino(x, y), c = calor(x, y) - 0.5, o = (y * z.W + x) * 4;
      let luz = 0.74 + 0.4 * v;
      if (rel) {
        const a0 = alt(x, y), dx = alt(Math.min(z.W - 1, x + 1), y) - a0, dy = alt(x, Math.min(z.H - 1, y + 1)) - a0;
        // ladera que mira a la luz, más clara; la que le da la espalda, en sombra
        luz *= 1 + Math.max(-0.2, Math.min(0.2, -(dx * 1.1 + dy * 1.6) * 4.2)) * rel;
        // el escalón entre terrazas: sombra corta al pie del que baja, filo claro en el que sube
        const t0 = Math.floor(a0 * 5), t1 = Math.floor(alt(Math.min(z.W - 1, x + 1), Math.min(z.H - 1, y + 1)) * 5);
        if (t1 < t0) luz *= 1 - 0.2 * rel; else if (t1 > t0) luz *= 1 + 0.09 * rel;
      }
      im.data[o] = Math.min(255, 255 * luz * (1 + c * 0.16)); im.data[o + 1] = Math.min(255, 255 * luz); im.data[o + 2] = Math.min(255, 255 * luz * (1 - c * 0.18)); im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  if (calidadMundo.nivel > 0) {
  g.save();
  const [ox, oy] = ap(0, 0);
  g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.transform(16, 8, -16, 8, ox, oy);
  g.drawImage(matizCv, 0, 0);
  g.restore();
  }
  // detalles sueltos: se pintan una vez por baldosa en un lienzo propio y después solo se copian
  let completo = true;
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    if (!z.pisos[by * z.tw + bx]) continue;
    const [px, py] = ap(bx * 5 + 2.5, by * 5 + 2.5); if (px < rx0 - 100 || px > rx1 + 100 || py < ry0 - 60 || py > ry1 + 60) continue;
    const c = detalleBaldosa(z, bx, by); if (c) g.drawImage(c, Math.round(px) - 88, Math.round(py) - 48); else if (!detalles.has(by * z.tw + bx)) completo = false;
  }
  return completo;
}

/**
 * La capa del piso en `g`: baldosas, matiz, detalles, la roca negra de las cavernas y el suelo en penumbra del relleno.
 * `ap` lleva del mundo al lienzo y (rx0, ry0)-(rx1, ry1) es lo que se ve. Devuelve si salió entera (si falta un atlas,
 * no se guarda). Es el mismo código para la pantalla y para los trozos guardados.
 */
function pintarPiso(g: CanvasRenderingContext2D, z: Juego['zona'], ap: (x: number, y: number) => [number, number], bx0: number, bx1: number, by0: number, by1: number, ph: number, rx0: number, ry0: number, rx1: number, ry1: number): boolean {
  let completo = true;
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    const p = z.pisos[by * z.tw + bx]; if (!p) continue;
    const fs = cuadrosPiso(p.id, variantePiso(p.id, p.v, bx, by)); if (!fs.length) continue;
    const q = fs[ph % fs.length];
    const [px, py] = ap(bx * 5 + 2.5, by * 5 + 2.5);
    if (px < rx0 - 100 || px > rx1 + 100 || py < ry0 - 60 || py > ry1 + 60) continue;
    if (!dibujar(g, q, px, py)) completo = false;
  }
  if (!(window as any).__sinMatiz && !matizSuelo(g, z, ap, bx0, bx1, by0, by1, rx0, ry0, rx1, ry1)) completo = false;
  // cavernas: la roca maciza se pinta negra encima del piso, por tramos de celdas seguidas (los peñascos del contorno van después, encima)
  if (z.hueco) {
    const hu = z.hueco, cx0 = Math.max(0, bx0 * 5), cx1 = Math.min(z.W - 1, bx1 * 5 + 4), cy0 = Math.max(0, by0 * 5), cy1 = Math.min(z.H - 1, by1 * 5 + 4);
    g.fillStyle = '#050403'; g.beginPath();
    for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) {
      if (!hu[y * z.W + x]) continue;
      let x2 = x; while (x2 < cx1 && hu[y * z.W + x2 + 1]) x2++;
      const a = ap(x, y), b2 = ap(x2 + 1, y), c = ap(x2 + 1, y + 1), d = ap(x, y + 1);
      if (!(b2[0] < rx0 - 40 || d[0] > rx1 + 40 || c[1] < ry0 - 20 || a[1] > ry1 + 20)) { g.moveTo(a[0], a[1] - 1); g.lineTo(b2[0] + 1, b2[1]); g.lineTo(c[0], c[1] + 1); g.lineTo(d[0] - 1, d[1]); g.closePath(); }
      x = x2;
    }
    g.fill();
  }
  // el hueco rellenado (rellenarBolsas): su suelo en penumbra, el piso del tema oscurecido y cortado celda por celda, para que
  // entre las piezas del derrumbe se vea tierra y cascajo en sombra y no el negro de fuera del mapa
  if (z.relleno && z.rellenoPiso && !(window as any).__sinRelleno) {
    const re = z.relleno, cx0 = Math.max(0, bx0 * 5), cx1 = Math.min(z.W - 1, bx1 * 5 + 4), cy0 = Math.max(0, by0 * 5), cy1 = Math.min(z.H - 1, by1 * 5 + 4);
    const tiles = new Set<number>(); g.save(); g.beginPath(); let hay = false;
    for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) {
      if (!re[y * z.W + x]) continue;
      let x2 = x; while (x2 < cx1 && re[y * z.W + x2 + 1]) x2++;
      const a = ap(x, y), b2 = ap(x2 + 1, y), c = ap(x2 + 1, y + 1), d = ap(x, y + 1);
      if (!(b2[0] < rx0 - 40 || d[0] > rx1 + 40 || c[1] < ry0 - 20 || a[1] > ry1 + 20)) { g.moveTo(a[0], a[1] - 1); g.lineTo(b2[0] + 1, b2[1]); g.lineTo(c[0], c[1] + 1); g.lineTo(d[0] - 1, d[1]); g.closePath(); hay = true; for (let q = x; q <= x2; q++) tiles.add(Math.floor(y / 5) * z.tw + Math.floor(q / 5)); }
      x = x2;
    }
    if (hay) {
      g.clip();
      for (const ti of tiles) {
        const bx = ti % z.tw, by = (ti - bx) / z.tw, fs = cuadrosPiso(z.rellenoPiso, variantePiso(z.rellenoPiso, (bx * 7 + by * 3) % 8, bx, by)); if (!fs.length) continue;
        const [px, py] = ap(bx * 5 + 2.5, by * 5 + 2.5); if (!dibujar(g, fs[0], px, py)) completo = false;
      }
      g.fillStyle = 'rgba(8,6,5,0.62)'; g.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
    }
    g.restore();
  }
  return completo;
}

// ------------------------------------------------------------------ el piso en trozos
// El piso no cambia de un cuadro a otro: se pinta UNA vez por trozo de unos 512 x 512 puntos de pantalla (en las
// coordenadas del piso, sin cámara) y en cada cuadro solo se copian los trozos que se ven. Las baldosas van a puntos
// enteros (dibujar redondea), así que con la cámara corrida en enteros la copia es punto por punto lo mismo; el matiz,
// la roca y el relleno quedan a lo sumo medio punto corridos (antes nadaban medio punto respecto de las baldosas).
// Las baldosas vivas (agua, lava, pantano, fortaleza, pentagrama) cambian de cuadro cada 4/25 s: el trozo guarda su fase
// y la siguiente se pinta antes de que toque. Con la luz avanzada, cada trozo lleva también su relieve y su alto.
// Solo si el mundo va a una escala entera de puntos del aparato (PC: Lejos, Cerca, Muy cerca); si no, lo de siempre.
// `__sinTrozos` lo apaga para comparar.
interface Trozo { k: number; cv: HTMLCanvasElement; rel: HTMLCanvasElement | null; alt: HTMLCanvasElement | null; usado: number }
const trozos = new Map<number, { L: number; f: Trozo[]; usado: number }>();
let trozosDe = '', trozosZona: object | null = null, cuadroTrozo = 0;
const poolTrozos: HTMLCanvasElement[] = [];
const isoP = (x: number, y: number): [number, number] => [(x - y) * 16, (x + y) * 8];
const mcm = (a: number, b: number) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return (a / x) * b; };
function lienzoTrozo(lado: number): HTMLCanvasElement {
  let c = poolTrozos.pop();
  if (!c) { c = document.createElement('canvas'); c.addEventListener('contextlost', () => vaciarTrozos()); }
  if (c.width !== lado || c.height !== lado) { c.width = lado; c.height = lado; }
  return c;
}
function soltarTrozo(t: Trozo) { poolTrozos.push(t.cv); if (t.rel) poolTrozos.push(t.rel); if (t.alt) poolTrozos.push(t.alt); const tp = memoriaJusta() ? 6 : 24; if (poolTrozos.length > tp) { for (const c of poolTrozos.slice(tp)) if (memoriaJusta()) c.width = c.height = 0; poolTrozos.length = tp; } }
siSePierdeLaTarjeta(() => vaciarTrozos());
export function vaciarTrozos() { for (const e of trozos.values()) for (const t of e.f) soltarTrozo(t); trozos.clear(); }
(window as any).__trozos = () => ({ n: trozos.size, lienzos: [...trozos.values()].reduce((s, e) => s + e.f.length, 0), clave: trozosDe });
function rangoTrozo(z: Juego['zona'], X0: number, Y0: number, S: number): [number, number, number, number] {
  const u0 = (X0 - 100) / 80, u1 = (X0 + S + 100) / 80, v0 = (Y0 - 100) / 40, v1 = (Y0 + S + 20) / 40;
  return [Math.max(0, Math.floor((u0 + v0) / 2) - 1), Math.min(z.tw - 1, Math.ceil((u1 + v1) / 2) + 1), Math.max(0, Math.floor((v0 - u1) / 2) - 1), Math.min(z.th - 1, Math.ceil((v1 - u0) / 2) + 1)];
}
function pintarTrozo(z: Juego['zona'], tx: number, ty: number, S: number, T: number, k: number, conRel: boolean, t: Trozo | null): Trozo | null {
  const lado = S * T, X0 = tx * S, Y0 = ty * S;
  const cv = t?.cv ?? lienzoTrozo(lado), g = cv.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  g.fillStyle = '#000'; g.fillRect(0, 0, lado, lado);
  g.setTransform(T, 0, 0, T, -T * X0, -T * Y0);
  let rel: HTMLCanvasElement | null = null, alt: HTMLCanvasElement | null = null, antes: ReturnType<typeof desviarRelieve> | null = null;
  if (conRel) {
    rel = t?.rel ?? lienzoTrozo(lado); alt = t?.alt ?? lienzoTrozo(lado);
    for (const c of [rel, alt]) { (c as any).__rv = ((c as any).__rv ?? 0) + 1; const x = c.getContext('2d')!; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, lado, lado); x.imageSmoothingEnabled = false; }
    antes = desviarRelieve(g, rel.getContext('2d')!, alt.getContext('2d')!);
  } else if (t?.rel) { poolTrozos.push(t.rel); if (t.alt) poolTrozos.push(t.alt); }
  const [bx0, bx1, by0, by1] = rangoTrozo(z, X0, Y0, S);
  let ok: boolean;
  try { ok = pintarPiso(g, z, isoP, bx0, bx1, by0, by1, k, X0, Y0, X0 + S, Y0 + S); }
  finally { if (antes) ok = devolverRelieve(antes) && ok!; }
  const nt: Trozo = { k, cv, rel, alt, usado: cuadroTrozo };
  if (!ok!) { trozoFallido = nt; return null; }
  return nt;
}
let trozoFallido: Trozo | null = null;
/** El período de las baldosas vivas del trozo (1 si no tiene). */
function periodoTrozo(z: Juego['zona'], tx: number, ty: number, S: number): number {
  const [bx0, bx1, by0, by1] = rangoTrozo(z, tx * S, ty * S, S); let L = 1;
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    const p = z.pisos[by * z.tw + bx]; if (!p) continue;
    const n = cuadrosPiso(p.id, variantePiso(p.id, p.v, bx, by)).length; if (n > 1) L = mcm(L, n);
  }
  return L;
}
/** Para las pruebas (t891_igual): solo el piso, con lo de siempre (antes) o con los trozos, en la cámara de ahora. */
(window as any).__pintarMundo = (j: Juego, solo: boolean, antes: boolean, tiempo = 100) => { baseLienzo(); enMundo(() => (solo ? soloPiso(j, antes, tiempo) : dibujarMundo(j, 0, tiempo))); return { cam: [cam.x, cam.y] }; };
function soloPiso(j: Juego, antes: boolean, tiempo = 100) {
  empezarRelieve(ctx); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const f25 = Math.floor(tiempo * 25), z = j.zona;
  const [wx0] = aMundo(0, 0), [, wy0] = aMundo(W, 0), [wx1] = aMundo(W, H), [, wy1] = aMundo(0, H);
  const bx0 = Math.max(0, Math.floor(wx0 / 5) - 1), bx1 = Math.min(z.tw - 1, Math.ceil(wx1 / 5) + 1);
  const by0 = Math.max(0, Math.floor(wy0 / 5) - 1), by1 = Math.min(z.th - 1, Math.ceil(wy1 / 5) + 1);
  if (antes || !trozosPiso(j, f25)) pintarPiso(ctx, z, aPant, bx0, bx1, by0, by1, Math.floor(f25 / 4), 0, 0, W, H);
}
function trozosPiso(j: Juego, f25: number): boolean {
  if ((window as any).__sinTrozos) { if (trozos.size) vaciarTrozos(); return false; }
  const tr = ctx.getTransform(), T = Math.round(tr.a);
  const ent = (v: number) => Math.abs(v - Math.round(v)) < 1e-6;
  if (T < 1 || tr.b || tr.c || !ent(tr.a) || !ent(tr.d) || Math.round(tr.d) !== T || !ent(tr.e) || !ent(tr.f)) return false;
  const z = j.zona, S = Math.round(512 / T);
  const clave = `${z.id}:${z.semilla}:${T}:${calidadMundo.nivel > 0 && !(window as any).__sinMatiz}:${!!(window as any).__sinRelleno}`;
  if (clave !== trozosDe || z !== trozosZona) { vaciarTrozos(); trozosDe = clave; trozosZona = z; }
  cuadroTrozo++;
  const rl = lienzosRelieve(ctx), lote = relieveEnLote(ctx), conRel = !!rl || lote;
  const [ox, oy] = aPant(0, 0), OX = Math.round(ox), OY = Math.round(oy), ph = Math.floor(f25 / 4);
  const tx0 = Math.floor(-OX / S), tx1 = Math.floor((W - 1e-6 - OX) / S), ty0 = Math.floor(-OY / S), ty1 = Math.floor((H - 1e-6 - OY) / S);
  const lado = S * T;
  let pintados = 0;
  const conseguir = (tx: number, ty: number, fase: number, ahora: boolean): Trozo | null => {
    const id = (ty + 4096) * 8192 + (tx + 4096);
    let e = trozos.get(id);
    if (!e) { e = { L: periodoTrozo(z, tx, ty, S), f: [], usado: cuadroTrozo }; trozos.set(id, e); }
    if (ahora) e.usado = cuadroTrozo;
    const kq = fase % e.L;
    const t = e.f.find((q) => q.k === kq && (!conRel || q.rel));
    if (t) { if (ahora) t.usado = cuadroTrozo; return t; }
    // se pinta (sobre el más viejo del trozo si ya tiene dos, o sobre el de la misma fase sin relieve)
    let viejo: Trozo | null = null;
    const i = e.f.findIndex((q) => q.k === kq);
    if (i >= 0) viejo = e.f.splice(i, 1)[0];
    else if (e.f.length >= 2) { e.f.sort((a, b) => a.usado - b.usado); viejo = e.f.shift()!; }
    trozoFallido = null; pintados++;
    const nt = pintarTrozo(z, tx, ty, S, T, kq, conRel, viejo);
    if (nt) { if (!ahora) nt.usado = 0; e.f.push(nt); return nt; }
    // incompleto (falta un atlas): se usa este cuadro y no se guarda
    if (!ahora && trozoFallido) { soltarTrozo(trozoFallido); trozoFallido = null; }
    return ahora ? trozoFallido : null;
  };
  const suavizar = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  const r0 = rl?.[0], r1 = rl?.[1];
  if (rl) { for (const c of rl) { c.save(); c.setTransform(tr); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; } }
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = conseguir(tx, ty, ph, true); if (!t) continue;
    const x = tx * S + OX, y = ty * S + OY;
    ctx.drawImage(t.cv, 0, 0, lado, lado, x, y, S, S);
    if (lote && t.rel) parLote(t.rel, t.alt!, lado, lado, Math.round(x * tr.a + tr.e), Math.round(y * tr.d + tr.f), S * T, S * T);
    if (r0 && t.rel) r0.drawImage(t.rel, 0, 0, lado, lado, x, y, S, S);
    if (r1 && t.alt) r1.drawImage(t.alt, 0, 0, lado, lado, x, y, S, S);
    if (t === trozoFallido) { soltarTrozo(t); trozoFallido = null; }
  }
  if (rl) for (const c of rl) c.restore();
  ctx.imageSmoothingEnabled = suavizar;
  // adelantar: la fase siguiente de los trozos vivos que se ven y los trozos de alrededor (para cuando la cámara llegue)
  for (let ty = ty0; ty <= ty1 && pintados < 2; ty++) for (let tx = tx0; tx <= tx1 && pintados < 2; tx++) conseguir(tx, ty, ph + 1, false);
  for (let ty = ty0 - 1; ty <= ty1 + 1 && pintados < 1; ty++) for (let tx = tx0 - 1; tx <= tx1 + 1 && pintados < 1; tx++) {
    if (ty >= ty0 && ty <= ty1 && tx >= tx0 && tx <= tx1) continue;
    const e = trozos.get((ty + 4096) * 8192 + (tx + 4096)); if (!e || !e.f.length) conseguir(tx, ty, ph, false);
  }
  // tope de memoria: unos 48 trozos de 512 x 512 (los que no se usan hace más rato se van)
  // (teléfono, 5 dic 2026, motor/memoria_tactil.ts: con la luz avanzada cada trozo son tres lienzos de 1 MB y se juntaban más de 100 MB; en el
  // teléfono los que se ven, su anillo y unos pocos más. En el PC como siempre)
  const tope = memoriaJusta() ? (tx1 - tx0 + 3) * (ty1 - ty0 + 3) + 6 : Math.max(2 * (tx1 - tx0 + 3) * (ty1 - ty0 + 3), 48);
  let n = 0; for (const e of trozos.values()) n += e.f.length;
  if (n > tope) {
    const lista = [...trozos.entries()].sort((a, b) => a[1].usado - b[1].usado);
    for (const [id, e] of lista) { if (n <= tope) break; if (e.usado === cuadroTrozo) continue; for (const t of e.f) soltarTrozo(t); n -= e.f.length; trozos.delete(id); }
  }
  return true;
}
const detalles = new Map<number, HTMLCanvasElement | null>(); let detallesDe = '';
function detalleBaldosa(z: Juego['zona'], bx: number, by: number): HTMLCanvasElement | null {
  const clave = z.id + ':' + z.semilla; if (detallesDe !== clave) { detallesDe = clave; detalles.clear(); }
  const idx = by * z.tw + bx; if (detalles.has(idx)) return detalles.get(idx)!;
  const p = z.pisos[idx]!; let c: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null;
  // donde la baldosa vecina es de otro piso, ese piso entra en esta por manchas irregulares a lo largo del borde (la
  // textura de cada piso se repite por baldosa, así que dibujada aquí continúa sin costura): se acaban los parches cuadrados
  const VIVO = /agua|lava|arcano|pentagrama/;
  for (const [dx, dy, x1, y1, x2, y2] of [[0, -1, 88, 8, 168, 48], [1, 0, 168, 48, 88, 88], [0, 1, 88, 88, 8, 48], [-1, 0, 8, 48, 88, 8]]) {
    const X = bx + dx, Y = by + dy; if (X < 0 || Y < 0 || X >= z.tw || Y >= z.th) continue;
    // (el agua y la lava reciben siempre la orilla del vecino: así la poza no es un rombo)
    const o = z.pisos[Y * z.tw + X]; if (!o || o.id === p.id || VIVO.test(o.id) || !(VIVO.test(p.id) || o.id < p.id)) continue;
    const q = cuadrosPiso(o.id, variantePiso(o.id, o.v, bx, by))[0]; if (!q) continue; // (con la fase de ESTA baldosa: así continúa el dibujo)
    if (!g) { c = document.createElement('canvas'); c.width = 176; c.height = 96; g = c.getContext('2d')!; }
    g.save(); g.beginPath();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7, h1 = hashCelda(bx * 5.1 + i * 1.7 + dx * 3, by * 4.3 + i * 0.9 + dy * 7), h2 = hashCelda(bx * 2.9 + i * 3.1 + dy, by * 6.7 + i * 2.3 + dx);
      const ex = x1 + (x2 - x1) * t, ey = y1 + (y2 - y1) * t, r = 9 + h1 * 17;
      // hacia adentro de la baldosa (el centro está en 88,48)
      const ix = 88 - ex, iy = 48 - ey, il = Math.hypot(ix, iy) || 1, m = r * 0.35 + h2 * 5;
      g.moveTo(ex + (ix / il) * m + r, ey + (iy / il) * m); g.ellipse(ex + (ix / il) * m, ey + (iy / il) * m, r, r * 0.55, 0, 0, Math.PI * 2);
    }
    g.clip();
    // recortado además al rombo de la baldosa
    g.beginPath(); g.moveTo(88, 7); g.lineTo(169, 48); g.lineTo(88, 89); g.lineTo(7, 48); g.closePath(); g.clip();
    const ok = dibujar(g, q, 88, 48); g.restore();
    if (!ok) return null; // el atlas del vecino todavía no cargó: se intenta en el próximo cuadro (sin guardar nada)
  }
  if (!/agua|lava|arcano|pentagrama|madera|baldosa/.test(p.id)) for (let cy = by * 5; cy < by * 5 + 5; cy++) for (let cx = bx * 5; cx < bx * 5 + 5; cx++) {
    const dens = 0.17, h = hashCelda(cx * 1.37 + 5, cy * 0.91 + 3); if (h > dens) continue;
    if (z.bloq[cy * z.W + cx] === 2 || (z.hueco && z.hueco[cy * z.W + cx])) continue;
    if (!g) { c = document.createElement('canvas'); c.width = 176; c.height = 96; g = c.getContext('2d')!; }
    const h2 = hashCelda(cx * 7.1, cy * 3.3), h3 = hashCelda(cx * 2.3 + 9, cy * 5.7);
    const lx = cx + 0.2 + h2 * 0.6 - (bx * 5 + 2.5), ly = cy + 0.2 + h3 * 0.6 - (by * 5 + 2.5);
    const X = Math.round(88 + (lx - ly) * 16), Y = Math.round(48 + (lx + ly) * 8), t = h / dens;
    if (t < 0.34) {
      // piedritas: dos o tres, con su luz arriba y su sombra abajo
      for (let i = 0; i < 2 + (h2 > 0.5 ? 1 : 0); i++) { const dx = Math.round((hashCelda(cx + i * 3.1, cy) - 0.5) * 12), dy = Math.round((hashCelda(cx, cy + i * 4.7) - 0.5) * 6), w = 2 + (i === 0 && h3 > 0.4 ? 1 : 0); g.fillStyle = 'rgba(0,0,0,0.42)'; g.fillRect(X + dx, Y + dy + 1, w, 1); g.fillStyle = 'rgba(210,200,180,0.34)'; g.fillRect(X + dx, Y + dy, w, 1); }
    } else if (t < 0.6) {
      // grieta: una línea quebrada fina
      g.strokeStyle = 'rgba(0,0,0,0.36)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X - 6, Y + 0.5); g.lineTo(X - 2, Y + (h2 > 0.5 ? 2.5 : -1.5)); g.lineTo(X + 3, Y + 0.5); g.lineTo(X + 7, Y + (h3 > 0.5 ? -1.5 : 2.5)); g.stroke();
    } else if (t < 0.85 && PISO_VERDE.test(p.id)) {
      // mata de pasto: tres hebras
      for (let i = -1; i <= 1; i++) { g.fillStyle = i ? 'rgba(96,112,62,0.5)' : 'rgba(150,160,96,0.55)'; g.fillRect(X + i * 2, Y - 3 - (i ? 0 : 1), 1, 3 + (i ? 0 : 1)); }
    } else {
      // mancha: un parche apenas más oscuro o más claro, de borde irregular
      g.fillStyle = h2 > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(230,215,185,0.07)';
      g.beginPath(); g.ellipse(X, Y, 7 + h3 * 9, 3 + h3 * 4, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(X + 5, Y + 2, 4 + h2 * 5, 2 + h2 * 2, 0, 0, Math.PI * 2); g.fill();
    }
  }
  detalles.set(idx, c); return c;
}
// ------------------------------------------------------------------ gobernador de calidad
// Si el aparato no da (cuadros por debajo de ~38 por segundo durante 4 s seguidos), se baja un escalón lo más caro de
// lo nuevo, y otro si sigue sin dar. No vuelve a subir en la sesión (para que no ande saltando).
//   2: todo   1: mitad de lluvia, charcos sin ondas y sin bruma   0: además, sin el matiz que multiplica el piso
export const calidadMundo = { nivel: 2, lento: 0, espera: 0 };
function gobernar(dt: number) {
  const c = calidadMundo; ambienteCfg.nivel = c.nivel; if ((window as any).__calidad !== undefined) { c.nivel = (window as any).__calidad; return; }
  if (c.nivel <= 0 || dt <= 0) return;
  if (c.espera > 0) { c.espera -= dt; return; }
  if (dt > 1 / 38 && dt < 0.25) c.lento += dt; else c.lento = Math.max(0, c.lento - dt * 2);
  if (c.lento > 4) { c.nivel--; c.lento = 0; c.espera = 6; }
}
// ------------------------------------------------------------------ la lluvia
// Lluvia de verdad, en dos capas. En el piso: charcos fijos del mapa que reflejan y se llenan de ondas, y cada gota que
// cae revienta en una coronita con salpicaduras. En el aire: dos cortinas de agua a distinta distancia que el viento
// inclina por ráfagas, una bruma baja y, cada tanto, un relámpago que blanquea todo con su trueno.
const salpicones: { x: number; y: number; t: number; d: number; g: number }[] = [];
const chorros: { x: number; y: number; v: number; l: number; c: number }[] = [];
let rafaga = 0, relampago = 0, proxRayo = 9 + Math.random() * 14;
const hashCelda = (x: number, y: number) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
let charcosDe = '', charcosZona: { x: number; y: number; h: number; r: number }[] = [];
function lluviaSuelo(j: Juego, dt: number, t: number, aP: (x: number, y: number) => [number, number], aM: (x: number, y: number) => [number, number]) {
  const z = j.zona;
  const piso = (wx: number, wy: number) => { const cx = Math.floor(wx), cy = Math.floor(wy); return cx >= 0 && cy >= 0 && cx < z.W && cy < z.H && !!z.pisos[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)] && z.bloq[cy * z.W + cx] !== 2 && !(z.hueco && z.hueco[cy * z.W + cx]); };
  // charcos: salen del mapa (siempre en el mismo sitio). Solo donde TODO el charco cabe en piso libre y parejo: ninguna
  // casilla tapada ni otra baldosa (empedrado, losa) ni un objeto ni un desnivel bajo su mancha. Antes se miraba solo la
  // casilla del centro y el borde y las ondas caían encima de muros bajos, losas y bordes de camino.
  const clave = z.id + ':' + z.semilla;
  if (charcosDe !== clave) {
    charcosDe = clave; charcosZona = [];
    const tile = (cx: number, cy: number) => z.pisos[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)];
    for (let cy = 2; cy < z.H - 2; cy++) for (let cx = 2; cx < z.W - 2; cx++) {
      const h = hashCelda(cx, cy); if (h > 0.02) continue;
      const r = 9 + h * 600, n = r > 15 ? 2 : 1, t0 = tile(cx, cy), a0 = z.alturas ? z.alturas[cy * z.W + cx] : 0;
      let ok = !!t0;
      for (let dy = -n; dy <= n && ok; dy++) for (let dx = -n; dx <= n && ok; dx++) {
        const x = cx + dx, y = cy + dy, t1 = tile(x, y);
        if (z.bloq[y * z.W + x] || !piso(x, y) || !t1 || t1.id !== t0!.id || (z.alturas && Math.abs(z.alturas[y * z.W + x] - a0) > 0.05)) ok = false;
      }
      if (ok) for (const o of z.objetos) if (Math.abs(o.cx - (cx + 0.5)) < o.hw + n + 0.5 && Math.abs(o.cy - (cy + 0.5)) < o.hh + n + 0.5) { ok = false; break; }
      if (ok) charcosZona.push({ x: cx + 0.5, y: cy + 0.5, h, r });
    }
  }
  ctx.save();
  for (const c of charcosZona) {
    const [px, py] = aP(c.x, c.y), r = c.r, h = c.h; if (px < -40 || px > W + 40 || py < -20 || py > H + 20) continue;
    const gr = ctx.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, 'rgba(24,34,52,0.62)'); gr.addColorStop(0.75, 'rgba(28,40,60,0.5)'); gr.addColorStop(1, 'rgba(28,40,60,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    // el reflejo del cielo y las ondas de las gotas que le caen (apagadas: de noche brillaban como neón)
    ctx.strokeStyle = `rgba(130,150,185,${0.1 + 0.06 * Math.sin(t * 2 + h * 900)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(px - r * 0.2, py - r * 0.12, r * 0.45, r * 0.16, 0, Math.PI, Math.PI * 1.9); ctx.stroke();
    if (calidadMundo.nivel >= 2) for (let k = 0; k < 2; k++) { const f = (t * (0.9 + k * 0.35) + h * 500 + k * 0.5) % 1, rr = r * (0.12 + f * 0.5); ctx.strokeStyle = `rgba(150,172,205,${0.2 * (1 - f)})`; ctx.beginPath(); ctx.ellipse(px + (k ? r * 0.2 : -r * 0.15), py + (k ? -r * 0.04 : r * 0.05), rr, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  // gotas que revientan en el piso
  const porSeg = (E.tactil ? 170 : 300) * (0.75 + 0.5 * rafaga) * (calidadMundo.nivel >= 2 ? 1 : 0.5);
  for (let n = porSeg * dt + Math.random(); n >= 1; n--) {
    const sx = Math.random() * W, sy = Math.random() * H, [wx, wy] = aM(sx, sy);
    if (piso(wx, wy)) salpicones.push({ x: wx, y: wy, t: 0, d: 0.22 + Math.random() * 0.14, g: Math.random() });
  }
  for (let i = salpicones.length - 1; i >= 0; i--) {
    const s = salpicones[i]; s.t += dt; if (s.t >= s.d) { salpicones.splice(i, 1); continue; }
    const [px, py] = aP(s.x, s.y), f = s.t / s.d, X = Math.round(px), Y = Math.round(py);
    if (f < 0.25) { ctx.fillStyle = 'rgba(225,235,255,0.85)'; ctx.fillRect(X - 1, Y - 1, 2, 2); }
    else {
      // la corona: un aro que se abre y dos o tres gotitas que saltan y vuelven a caer
      const k = (f - 0.25) / 0.75, r = 2 + k * (4 + s.g * 3);
      ctx.strokeStyle = `rgba(190,208,240,${0.6 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(X, Y, r, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = `rgba(225,235,255,${0.8 * (1 - k)})`; const alto = Math.sin(k * Math.PI) * (4 + s.g * 4);
      ctx.fillRect(Math.round(X - 2 - k * 4), Math.round(Y - alto), 1, 1); ctx.fillRect(Math.round(X + 2 + k * 4), Math.round(Y - alto * 0.8), 1, 1); if (s.g > 0.5) ctx.fillRect(X, Math.round(Y - alto * 1.3), 1, 2);
    }
  }
  ctx.restore();
}
function lluviaAire(dt: number, t: number) {
  // el viento sopla por ráfagas: inclina las gotas y las apura
  rafaga = Math.max(0, Math.min(1, 0.5 + 0.5 * Math.sin(t * 0.37) + 0.3 * Math.sin(t * 1.3 + 2)));
  const n = Math.round((E.tactil ? 190 : 340) * (calidadMundo.nivel >= 2 ? 1 : 0.55)), incl = 0.16 + 0.3 * rafaga;
  if (chorros.length > n) chorros.length = n;
  while (chorros.length < n) chorros.push({ x: Math.random() * (W + 300), y: Math.random() * H, v: 0.7 + Math.random() * 0.6, l: 10 + Math.random() * 14, c: Math.random() < 0.3 ? 1 : 0 });
  ctx.save(); ctx.lineCap = 'butt';
  for (const capa of [0, 1]) {
    ctx.strokeStyle = capa ? `rgba(205,218,245,${0.34 + 0.1 * rafaga})` : 'rgba(150,165,200,0.2)'; ctx.lineWidth = capa ? 1.5 : 1; ctx.beginPath();
    for (const g of chorros) {
      if (g.c !== capa) continue;
      const v = (capa ? 980 : 720) * g.v * (0.85 + 0.35 * rafaga);
      if (!capa || true) { g.y += v * dt; g.x -= v * incl * dt; }
      if (g.y > H + 20) { g.y = -20 - Math.random() * 40; g.x = Math.random() * (W + 300); }
      const l = g.l * (capa ? 1.7 : 1);
      ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - l * incl, g.y + l);
    }
    ctx.stroke();
  }
  // bruma de agua que barre baja con cada ráfaga
  if (rafaga > 0.55 && calidadMundo.nivel >= 2) { const a = (rafaga - 0.55) * 0.16, x = W - ((t * 220) % (W + 500)); const gb = ctx.createLinearGradient(x, 0, x + 380, 0); gb.addColorStop(0, 'rgba(170,185,215,0)'); gb.addColorStop(0.5, `rgba(170,185,215,${a})`); gb.addColorStop(1, 'rgba(170,185,215,0)'); ctx.fillStyle = gb; ctx.fillRect(x, 0, 380, H); }
  // relámpago: dos fogonazos seguidos y el trueno un instante después
  proxRayo -= dt;
  if (proxRayo <= 0) { proxRayo = 14 + Math.random() * 22; relampago = 0.5; setTimeout(() => Sonido.efecto('trueno', { vol: 0.35 + Math.random() * 0.2 }), 350 + Math.random() * 900); }
  if (relampago > 0) {
    relampago -= dt; const k = relampago > 0.42 ? 1 : relampago > 0.34 ? 0.15 : relampago > 0.26 ? 0.8 : Math.max(0, relampago / 0.26) * 0.5;
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(190,205,255,${0.32 * k * acc.destellos})`; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
// clima: lluvia, nieve, ceniza y niebla
const gotas: { x: number; y: number; v: number }[] = [];
const bancos: { x: number; y: number; r: number; v: number }[] = [];
function clima(j: Juego, dt: number, t: number) {
  const z = j.zona;
  // el clima de pixelfx de la zona; lo que ya dibuja no se repite con las partículas de siempre
  const pf = dibujarClimaPfx(ctx, j, W, H, t);
  if (!(window as any).__sinAmbiente) ambienteAire(j, dt, t, aPant);
  // el ambiente de la pelea con un jefe: la pantalla se cierra en su color, del piso suben sus motas (brasas, escarcha,
  // esporas, sombra) y, cuando se enfurece, los bordes laten en rojo
  { const jf = j.jefe as any, hh = j.heroe;
    if (jf && !jf.muerto && Math.hypot(jf.x - hh.x, jf.y - hh.y) < 18) {
      const RGB: Record<string, string> = { fuego: '255,110,40', frio: '140,205,255', rayo: '200,190,255', veneno: '120,220,70', sombra: '150,80,230', luz: '255,225,150', sangre: '220,30,30', fisico: '200,170,130' };
      const el = (jf.def?.elem as string) ?? 'fisico', rgb = RGB[el] ?? RGB.fisico, furia = (jf.fase ?? 0) >= 1, pulso = 0.5 + 0.5 * Math.sin(t * (furia ? 5.2 : 1.7));
      ambJefe.k = Math.min(1, ambJefe.k + dt * 0.8);
      const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.max(W, H) * 0.72);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${furia ? '200,20,10' : rgb},${(0.13 + (furia ? 0.13 * pulso : 0.04 * pulso)) * ambJefe.k})`);
      ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // motas que suben desde el piso alrededor del jefe (27 dic 2026, render/chispas.ts: aire con fondo, del mundo y no de la pantalla)
      const viejas = !!(window as any).__motasCuadradas; if (!viejas) { const [ox, oy] = aPant(0, 0); aireJefe(ctx, jf.def?.id === 'campana_ahoga' ? 'mar' : jf.def?.id === 'rey_sin_sombra' ? 'jade' : el, furia, t, dt, W, H, ox, oy, ambJefe.k, E.tactil); }
      const n = viejas ? (E.tactil ? 22 : 40) : 0; while (ambJefe.m.length < n) ambJefe.m.push({ x: Math.random() * W, y: H * (0.3 + Math.random() * 0.7), v: 14 + Math.random() * 34, f: Math.random() * 6, s: 1 + Math.floor(Math.random() * 3) });
      ctx.globalCompositeOperation = el === 'sombra' || el === 'fisico' ? 'source-over' : 'lighter';
      const baja = el === 'frio';
      if (viejas) for (const q of ambJefe.m) {
        q.y += (baja ? q.v : -q.v) * dt * (furia ? 1.7 : 1); q.x += Math.sin(t * 1.3 + q.f) * 14 * dt;
        if (q.y < -6 || q.y > H + 6) { q.y = baja ? -4 : H + 4; q.x = Math.random() * W; }
        const a = (0.25 + 0.45 * Math.abs(Math.sin(t * 2.1 + q.f))) * ambJefe.k;
        ctx.fillStyle = `rgba(${furia && q.s === 1 ? '255,60,30' : rgb},${a})`; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s);
      }
      ctx.restore();
    } else { ambJefe.k = 0; } }
  // sangre en el lente: goterones en los bordes de la pantalla que escurren y se apagan
  { const le = (j as any).lente as { t: number; sem: number; n: number; color: string } | null;
    if (le) { const k = (j.t - le.t) / 2.4;
      if (k >= 1 || k < 0) (j as any).lente = null;
      else if (!(window as any).__lenteViejo) dibujarLente(ctx, W, H, k, le.sem, le.n, le.color);
      else { const hh = (i: number) => { const q = Math.sin(le.sem + i * 91.7) * 43758.5; return q - Math.floor(q); };
        ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 1.6) * 0.78; ctx.fillStyle = le.color;
        for (let i = 0; i < le.n; i++) {
          const lado = i % 4, f = hh(i), m = 14 + hh(i + 40) * 70;
          const x = lado === 0 ? m : lado === 1 ? W - m : f * W, y = lado === 2 ? m : lado === 3 ? H - m - 90 : f * (H - 120), u = 5 + Math.floor(hh(i + 7) * 4);
          // el goterón: un racimo de cuadros gruesos, y un hilo que escurre hacia abajo
          for (let q = 0; q < 7; q++) { const ax = (hh(i * 13 + q) - 0.5) * u * 5, ay = (hh(i * 17 + q) - 0.5) * u * 4, tq = u * (0.6 + hh(i + q * 3)); ctx.fillRect(Math.round(x + ax), Math.round(y + ay), Math.ceil(tq), Math.ceil(tq)); }
          ctx.fillRect(Math.round(x), Math.round(y), Math.max(2, u >> 1), Math.round(10 + k * (50 + hh(i + 3) * 70)));
        }
        ctx.restore(); } } }
  if (z.niebla && !pf.niebla && !CV.climaVivo()) {
    if (!bancos.length) for (let i = 0; i < 14; i++) bancos.push({ x: R() * W, y: R() * H, r: 80 + R() * 140, v: 6 + R() * 10 });
    ctx.save();
    for (const b of bancos) {
      b.x += b.v * dt; if (b.x - b.r > W) b.x = -b.r;
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r); g.addColorStop(0, `rgba(150,150,160,${z.niebla * 0.22 * (1 - 0.75 * cercaMon)})`); g.addColorStop(1, 'rgba(150,150,160,0)');
      ctx.fillStyle = g; ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    ctx.restore();
  }
  if (z.lluvia && z.tipo !== 'mazmorra') { if (!(window as any).__sinLluvia) { if (LL.lluviaViva()) LL.lluviaAire(ctx, j, dt, t, aPant, aMundo, W, H, calidadMundo.nivel >= 2 ? 1 : 0.55); else lluviaAire(dt, t); } return; }
  if (CV.climaVivo()) { CV.climaAire(ctx, j, dt, t, aPant, aMundo, W, H, calidadMundo.nivel >= 2 ? 1 : 0.55); return; }
  const tipo = z.lluvia ? 'lluvia' : z.nieve ? 'nieve' : z.ceniza ? 'ceniza' : null;
  if (!tipo || z.tipo === 'mazmorra' || (tipo === 'lluvia' && pf.lluvia) || (tipo === 'nieve' && pf.nieve)) return;
  const n = tipo === 'lluvia' ? 160 : 110;
  while (gotas.length < n) gotas.push({ x: R() * W, y: R() * H, v: 0.6 + R() * 0.6 });
  ctx.save();
  if (tipo === 'lluvia') { ctx.strokeStyle = 'rgba(150,160,190,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (const g of gotas) { g.y += 700 * g.v * dt; g.x -= 90 * g.v * dt; if (g.y > H) { g.y = -10; g.x = R() * W * 1.2; } ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - 3, g.y + 14 * g.v); } ctx.stroke(); }
  else { ctx.fillStyle = tipo === 'nieve' ? 'rgba(235,240,255,0.8)' : 'rgba(255,140,60,0.75)'; for (const g of gotas) { g.y += (tipo === 'nieve' ? 50 : -30) * g.v * dt; g.x += Math.sin(t + g.v * 10) * 20 * dt; if (g.y > H) g.y = -4; if (g.y < -5) g.y = H; ctx.fillRect(g.x, g.y, 2, 2); } }
  ctx.restore();
}

/** Halo dorado que late bajo las cosas de misión, para que se encuentren en la oscuridad. */
function haloMision(px: number, py: number, t: number, destino: boolean) {
  const k = 0.55 + 0.45 * Math.sin(t * 3.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = destino ? 46 : 30;
  const g = ctx.createRadialGradient(px, py, 2, px, py, r);
  g.addColorStop(0, `rgba(255,200,110,${0.42 * k})`); g.addColorStop(0.6, `rgba(255,150,50,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  if (destino) { ctx.strokeStyle = `rgba(255,210,120,${0.5 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, py, r * 0.8, r * 0.4, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

// ------------------------------------------------------------------ sangre en el piso
// Sellos procedurales en caché (forma, variante y color). Cuando lleguen los de la Forja, selloSangre devuelve su sprite.
const sellos = new Map<string, HTMLCanvasElement>();
function selloSangre(forma: string, sem: number, color: string): HTMLCanvasElement {
  const k = `${forma}|${sem}|${color}`; let c = sellos.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d')!, r = rng(sem * 7919 + forma.length * 131);
  const mancha = (x: number, y: number, rad: number, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, color); gr.addColorStop(0.7, color); gr.addColorStop(1, color + '00'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); };
  if (forma === 'charco') {
    for (let i = 0; i < 9; i++) mancha(64 + (r() - 0.5) * 40, 64 + (r() - 0.5) * 40, 16 + r() * 22, 0.9);
    // centro más oscuro y espeso
    g.globalAlpha = 0.45; g.fillStyle = '#000'; g.beginPath(); g.arc(64, 64, 18, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 6; i++) { const a = r() * Math.PI * 2, d = 44 + r() * 14; mancha(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 3 + r() * 4, 0.9); }
  } else if (forma === 'salpicadura') {
    // gota grande atrás y el chorro hacia +x, con gotas que se alejan
    mancha(34, 64, 16 + r() * 6, 0.95);
    for (let i = 0; i < 7; i++) mancha(40 + i * 9, 64 + (r() - 0.5) * 10, 9 - i * 0.8 + r() * 3, 0.85);
    for (let i = 0; i < 12; i++) { const x = 60 + r() * 62, y = 64 + (r() - 0.5) * (14 + (x - 60) * 0.5); mancha(x, y, 1.5 + r() * 3.5, 0.95); }
  } else if (forma === 'rastro') {
    for (let i = 0; i < 3; i++) mancha(44 + i * 18 + r() * 6, 64 + (r() - 0.5) * 12, 6 + r() * 5, 0.9);
  } else {
    mancha(64, 64, 14 + r() * 10, 0.9);
    for (let i = 0; i < 4; i++) { const a = r() * Math.PI * 2; mancha(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 2 + r() * 3, 0.9); }
  }
  g.globalAlpha = 1; sellos.set(k, c); return c;
}
/** La sangre se dibuja acostada en el piso isométrico, girada hacia donde salió el golpe. */
/** Rumbo de pantalla (8 sectores) de un ángulo del mundo, como los nombres del kit de gore. */
function rumbo(ang: number): string { const dx = Math.cos(ang), dy = Math.sin(ang); const sx = dx - dy, sy = (dx + dy) * 0.5; const a = Math.atan2(sy, sx); const i = Math.round(a / (Math.PI / 4)); return (['e', 'se', 's', 'so', 'o', 'no', 'n', 'ne'] as const)[((i % 8) + 8) % 8]; }
/** El sello del kit de gore de la Forja para esta mancha (o null si su atlas no está). */
function selloGore(m: Mancha): { q: Cuadro; esc: number } | null {
  const sup = m.sup ?? 'piedra', pal = m.pal ?? 'rojo';
  let id = '', v = '', fi = 0;
  if (m.forma === 'salpicadura') { id = 'gore_salpicadura'; v = pal === 'rojo' ? `${sup}_${rumbo(m.ang ?? 0)}` : `${pal}_${rumbo(m.ang ?? 0)}`; }
  else if (m.forma === 'charco') { id = 'gore_charco'; v = pal === 'rojo' ? sup : pal; }
  else if (m.forma === 'rastro') { id = 'gore_rastro'; v = `${sup}_${rumbo(m.ang ?? 0)}`; }
  else { id = 'gore_gotas'; v = `${sup}_${(['dispersas', 'hilera_x', 'hilera_y'])[(m.sem ?? 0) % 3]}`; }
  const meta = objetoMeta(id, v); if (!meta || !meta.f.length) return null;
  // el charco crece en sus 8 cuadros una sola vez y se queda en el último
  if (m.forma === 'charco') fi = Math.min(meta.f.length - 1, Math.floor((m.t * 25) / (meta.t || 4)));
  else fi = (m.sem ?? 0) % meta.f.length;
  const nominal = m.forma === 'charco' ? 1.1 : m.forma === 'salpicadura' ? 0.7 : 0.35;
  return { q: meta.f[fi], esc: Math.max(0.45, Math.min(1.5, (m.rmax ?? m.r) / nominal)) };
}
function dibujarSangre(m: Mancha, px: number, py: number) {
  const g = m.tipo === 'sangre' ? selloGore(m) : null;
  if (g) { ctx.save(); ctx.globalAlpha = 0.95; const ok = dibujar(ctx, g.q, px, py, g.esc); ctx.restore(); if (ok) return; }
  const st = selloSangre(m.forma!, m.sem ?? 0, m.color);
  const tam = m.r * 36;
  ctx.save(); ctx.globalAlpha = 0.9; ctx.translate(px, py); ctx.scale(1, 0.5); ctx.rotate((m.ang ?? 0) + Math.PI / 4);
  ctx.drawImage(st, -tam, -tam, tam * 2, tam * 2);
  ctx.restore();
}
