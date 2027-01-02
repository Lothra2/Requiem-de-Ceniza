// Réquiem de Ceniza: arranque, estados (carga, intro, menú, elegir, crear, juego) y el control del héroe.
import './nucleo/red_firme'; // (la primera de todas: lo que falla en la red se vuelve a pedir solo)
import { aunListo, esperarAun } from './render/aun_vivo';
import { aunFuera, aunArmando } from './render/aun_escena';
import { descansarJefes3d, esperarJefe3d, listoJefe3d, soltarJefes3d, tieneCuerpo3d } from './render/jefe3d';
import { alCaer } from './render/lluvia';
import { cuadroAhorro, reiniciarAhorro } from './nucleo/calidad';
import { mapaSinHud } from './ui/movil_menus';
import { viejo3 } from './ui/movil3';
import './nucleo/imagen_cerrada'; // (antes que nada: las imágenes que el teléfono ya soltó no cortan el cuadro)
import { PRUEBA, ACTO3D, quitarCruda } from './prueba';
import { alista3d, entrar3d, m3, precarga as precarga3d, puede3d, salir3d } from './mundo3d/escena3d';
import { separaGrupos } from './mundo3d/separa3d';
import { heroeActo1, heroeActo2, heroeActo3, heroeActo4, conLlaves } from './mundo3d/demo';
import { cerrando as cerrando3d, pasoCierre as pasoCierre3d, empezarCierre as empezarCierre3d, hayCierre as hayCierre3d, cartelActo as cartelActo3d, cartelVivo as cartelVivo3d, repasaCierre as repasaCierre3d } from './mundo3d/cierres3d';
import { armaElige, resumenDe, pasoElige } from './mundo3d/elige3d';
import { abreMenu3d, cierraMenu3d, menuSangre, pasoMenu3d } from './mundo3d/menu3d';
import { actoAlcanzado } from './juego/libro';
import { abrePausa3d, cierraPausa3d, dicePausa3d, enPausa3d, fotoPausa3d, pasoPausa3d } from './mundo3d/pausa3d';
import { abreOpciones3d, enOpciones3d, pasoOpciones3d } from './mundo3d/opciones3d';
import { cierraPregunta3d, enPregunta3d, pasoPregunta3d } from './mundo3d/pregunta3d';
import type { Foto } from './mundo3d/losa3d';
import { prepararLlegada as prepararLlegada3d, llegando as llegando3d, pasoLlegada as pasoLlegada3d, veloHud as veloHud3d, partidas3d, enPortada as enPortada3d, vieneEnBarco, oscuroBarco } from './mundo3d/llegada';
import { caminoCerrado, avisoDe, empiezaEn, abreActo3, actoDe } from './mundo3d/muestra';
import { ponHeroe3d, nombre3d, sinCuerpo3d } from './mundo3d/heroes3d';
import { dibujarCaida as caida3d } from './mundo3d/caida3d';
import './mundo3d/puntero3d'; import { elegirBlanco } from './mundo3d/puntero_blanco';
import { pasoVoz } from './audio/voz';
import { hojaEntrar, avisoTitulo } from './ui/heroe_propio';
import { aspectoCreado, reiniciarAspecto } from './ui/crear_aspecto';
import { partidaEnEnlace } from './ui/traslado';
import { copiaTrasBaul, ofrecerCopia, pedirPersistencia } from './ui/resguardo';
import { pedirOleos } from './ui/iconos_oleo';
import { registrar as registrarInstalacion, abrirInstalar } from './nucleo/instalar';
import { alTerminar, arrancaSinRed } from './nucleo/sin_red';
import { avancePuerta } from './render/equipo_estable';
import { viejo4 } from './ui/movil4';
import { puertaRapida } from './motor/puerta_rapida';
import { teclasRegistro, panelRegistro } from './ui/registro';
import { ctx, W, H, E, ZM, ESCALA, ajustar, instalarEntrada, finCuadro, pulso, alPrimerGesto, baseLienzo, enMundo, vistaJefe, pasoVista, hudForja, hudRoseton, fijarAltoHud, ALTO_HUD, dedo, palancaMueve } from './nucleo/lienzo';
import { cargarManifiesto, asegurar, atlasDe, clavesCon, manifiesto, conLaminas, laminaZona, laminasVivas, liberarAtlas, podarRelieves, soltarGrandes, subida, precargar, marcarCuadro, faltantes, memoriaAtlas, memoriaRel } from './motor/assets';
import { esGrande } from './motor/cuerpos_grandes';
import { aManoGrande } from './render/jefe_cuadro';
import { prepararSuelo, sueloListo, sueloNuevo } from './render/suelo_vivo';
import * as Assets from './motor/assets';
import { esIOS, memoriaJusta, topeImagenes } from './motor/memoria_tactil';
import { anotarMemoria, avisoFallo } from './nucleo/fallos_pantalla';
import { pintarHeroe, progresoPintura } from './motor/pintor';
import { accionPreferida } from './motor/pintor_orden';
import { vigiliaOcupada } from './motor/vigilia';
import { precalentarVigilia } from './ui/vigilia';
import { Sonido } from './audio/sonido';
import { adelantar } from './audio/banco';
import { textoGotico } from './ui/texto_gotico';
import { entorno, entornoFuera, ecoDeZona } from './audio/entorno';
import { loteOculto, loteEsperan } from './render/relieve_lote';
import { T, TT, texto, ancho, IDI, fijarIdioma, tooltip, pasoPrecalentar } from './ui/comun';
import { dibujarFinal, dibujarEntreacto, dibujarRevelacion, dibujarCiclo } from './ui/menus';
import { dibujarCine, precargarCine, claveCine, claveFinal, marcasCine, hayCine, soltarCine } from './ui/cine';
import { anticipar3, soltarAnticipo } from './ui/escenas3d/toma';
import { dibujarPelicula, prepararPelicula, peliculaLista, pausaEn, tomaQuePasa, heroeMuestra, terminar as terminarPelicula, soltarPelicula, type Guion, duracionPelicula } from './ui/director';
import { CINE_ACTO1 } from './ui/cine_acto1';
import { PELI_ACTO1 } from './ui/peli_acto1';
import { PELI_ACTO2 } from './ui/peli_acto2';
import { PELI_ACTO3 } from './ui/peli_acto3';
import { PELI_ACTO4 } from './ui/peli_acto4';
import { PELI_INTRO, PELI_INTRO_CORTA, PELI_LLEGADA } from './ui/peli_intro';
import { PELI_ACTO5 } from './ui/peli_acto5';
import { PELI_ACTO6 } from './ui/peli_acto6';
import { PELI_ACTO7 } from './ui/peli_acto7';
import { conPelisNuevas } from './ui/pelis_kit';
import { CINE_ACTO2 } from './ui/cine_acto2';
import { CINE_ACTO3 } from './ui/cine_acto3';
import { CINE_ACTO4 } from './ui/cine_acto4';
import { CINE_ACTO5, eleccionPeli, limpiarEleccionPeli } from './ui/cine_acto5';
import { CINE_ACTO6 } from './ui/cine_acto6';
import { CINE_ACTO7, guionFinal } from './ui/cine_acto7';
import { peliFinal } from './ui/peli_finales';
import { ECOS_FINAL, ECO_VESPERIO } from './mundo/decisiones';
import { pedirRostro } from './ui/cine_rostro';
import { dibujarHudTactil, consejoTactil, disposicion } from './ui/hud_tactil';
import { dibujarHudForja } from './ui/hud_forja';
import { historiaEntrar, historiaPaso, leerLibro, hist, finalDe, reiniciarHistoria, estadoMision, usarObjetoMision, finalCompleto, decisionDe, decisionesDe, vozMarca, leerRestos, ecosFinal } from './juego/historia';
import { leerHuella, pasoPiedra, sonar, suenoAlVolver, suenoTras } from './juego/piedra';
import { caido, cuerposPiedra } from './juego/piedra_final';
import { dibujarSueno, soltarSueno } from './ui/cine_suenos';
import { dibujarHistoria } from './ui/historia_ui';
import { dibujarLibro, libroAbierto, alternarLibro, pasoLibro, iconoLibro, reiniciarAvisoLibro, avisoHud } from './ui/libro';
import { FANTASMAS, HERALDO, type FinalElegido } from './mundo/actos';
import { fijarAvisoLuz, lab } from './render/luz_gpu';
import { medir, empezarCuadro, terminarCuadro, dibujarRendimiento } from './nucleo/rendimiento';
import { cargarOpciones, opciones, guardarOpciones, dibujarIntro, menuPrincipal, dibujarSeleccion, dibujarCrear, dibujarOpciones, itemsOpciones, pantallaCarga, reiniciarOpciones, precalentarMenus } from './ui/menus';
import { hud, etiquetasMundo } from './ui/hud_rects';
import { altoHudTactil } from './ui/movil_pelea';
import { pasoLetras } from './ui/letras_previas';
import { opsPausa, abrirTienda, cerrarPaneles, cambiarAgresivo, rectPanel, compacto, teclaAtajo, precalentarHeroe, pistaRosetonT } from './ui/juego_ui';
import { empezarCarga, pantallaViaje, precargarViaje } from './ui/carga';
import { pedirLetra } from './ui/letra_libro';
import { pedirHudPintado, hudPintado } from './ui/hud_piezas';
import { placaPintada, avisoPlaca } from './ui/hud_pintado_tactil';
import { arrancarPasoMenu, dibujarPasoMenu, pasoMenuTapa } from './ui/paso_menu';
import { estadoPueblo, cajasPueblo } from './juego/pueblo_vivo';
import { OFICIO_PNJ, CAMINANTES } from './datos/pueblo_vivo';
import { rectsMapa } from './ui/juego_ui';
import { ui, logicaInv, alzadoMano, dibujarBarra, dibujarPaneles, dibujarArriba, dibujarCursor, dibujarTooltipObjeto, entradaFicha, dibujarFicha, dibujarMapa, dibujarMuerte, hablarCon, alternar, prepararHud, lugarEn, COFRE_W, COFRE_H } from './ui/juego_ui';
import { calentarEscalera } from './render/escalera_viva';
import { panoramicaActiva, monFrente, hitoFrente, dibujarMundo, dibujarLetrerosSalida, picks, aMundo, aPantUI, foco, opciones as opcionesRender, type Pick } from './render/escena';
import { claveAtlas } from './render/lumbre_viva';
import { claveSombra } from './render/capa_sombras';
import { vinetaSangre, dibujarPresentacion, dibujarCaida, DUR_PRESENTA } from './ui/horror';
import { dibujarPresentaActo, cortarPresentaActo, ritmoMundoActo, presentacionVieja, retratoJefe, DUR_PRES_ACTO } from './ui/presenta_jefe';
import { dintelPausa, jefeEnPantalla } from './ui/forja_jefe';
import { prepararPortada, esperarPortada, reiniciarPortada, durForjaTitulo, tituloFijo } from './ui/portada';
import { cuidarViva, vivaLista } from './ui/portada_viva';
import { miedoPaso } from './juego/miedo';
import { dibujarMiedo } from './render/miedo';
/** Presentación del jefe en curso (cámara lenta y nombre grande). */
let presenta: { m: Monstruo; t: number } | null = null;
/** La presentación del jefe de acto (retrato, nombre y epíteto, ui/presenta_jefe.ts): una vez por sesión por jefe. */
let presentaActo: { m: Monstruo; t: number; acto: number } | null = null;
/** Aun-Saar se está armando con la cámara encima (después de su retrato, la primera vez) */
let armaDios: { m: Monstruo; t: number; fin: number } | null = null;
const presentadosSesion = new Set<string>();
/** La muerte del jefe que cierra el acto: cámara lenta sobre el cuerpo y después la cinemática. */
let caida: { m: Monstruo | null; t: number; acto: number; despues: () => void } | null = null;
/** El jefe de acto con el que se está peleando, cuya película ya se está trayendo. */ let anticipado: Monstruo | null = null;
let cine: { clave: string; acto: number; t: number; despues: () => void; /** terminó y espera al mundo (ver `volverDePelicula`): desde cuándo y cuántos cuadros lleva. */ vuelve?: number; nv?: number } | null = null;
const DUR_CAIDA = 2.8, durCaida = (m: Monstruo | null) => ((m as any)?.durCaida as number | undefined) ?? DUR_CAIDA; // (en la página 3D la Abadesa pide un poco más: mundo3d/final_abadesa.ts)
/** Qué jefe cierra cada acto (el de la misión que cierra el acto). */
const JEFE_CIERRA: Record<string, number> = {};
for (const m of MISIONES) if (m.cierraActo && m.objetivo.tipo === 'matar') JEFE_CIERRA[m.objetivo.monstruo] = m.acto;
import { momentoNivel, dibujarMomentoNivel, nivelViejo } from './ui/momento_nivel';
import { umbralQuieto } from './juego/primeros10';
import { GUION_INTRO, GUION_LLEGADA, GUION_INTRO_CORTA, GUION_LLEGADA_CORTA, introCorta, llegadaCorta, heroeIntro, introPeli, prepararLlegada, prepararIntro } from './ui/cine_intro';
/** (los primeros 10 minutos) La intro de la primera vez va corta; la de "Ver la intro" del menú, entera. */
let introEntera = false;
/** (24 dic 2026) La intro con los cuadros vivos (ui/peli_intro.ts): con tarjeta. `__introMotor` vuelve a la del motor con sus láminas. */
const introNueva = () => conPelisNuevas() && !(window as any).__introMotor;
const guionIntro = () => { const larga = introEntera || !introCorta(); return introNueva() ? (larga ? PELI_INTRO : PELI_INTRO_CORTA) : larga ? GUION_INTRO : GUION_INTRO_CORTA; };
const prepararIntroDe = (d: DatosHeroe) => { if (!introNueva()) prepararIntro(d); else void adelantar('intro'); };
const guionLlegada = () => (!llegadaCorta() ? GUION_LLEGADA : introNueva() ? PELI_LLEGADA : GUION_LLEGADA_CORTA);
(window as any).__guionIntro = () => guionIntro(); (window as any).__guionLlegada = () => guionLlegada();
/** Después de la intro nueva la portada no vuelve a contar la caída: arranca un pelo antes del martillazo que forja el nombre. */
const trasIntro = () => { const salta = introNueva() ? 2.25 : 0; reiniciarPortada(salta); musicaMenuEn = tiempo + durForjaTitulo() - salta; };
/** Las películas de cierre hechas en el motor (ui/director.ts), por acto. Las demás siguen con ui/cine.ts. */
const PELIS_VIEJAS: Record<number, Guion> = { 1: CINE_ACTO1, 2: CINE_ACTO2, 3: CINE_ACTO3, 4: CINE_ACTO4, 5: CINE_ACTO5, 6: CINE_ACTO6, 7: CINE_ACTO7 };
// (24 dic 2026: las rehechas con los cuadros vivos, ui/peli_acto<N>.ts. Se decide al pedirlas: sin tarjeta o con `__pelisViejas`, las de antes)
const PELIS_NUEVAS: Record<number, Guion> = { 1: PELI_ACTO1, 2: PELI_ACTO2, 3: PELI_ACTO3, 4: PELI_ACTO4, 5: PELI_ACTO5, 6: PELI_ACTO6, 7: PELI_ACTO7 };
const PELICULAS = new Proxy(PELIS_VIEJAS, { get: (v, a) => (conPelisNuevas() && PELIS_NUEVAS[a as any]) || (v as any)[a] });
(window as any).__guionActo = (a: number) => PELICULAS[a];
/** El héroe de la película: el de la partida o uno de muestra (desde el menú). */
let heroePeli: DatosHeroe | null = null;
/** La película del final (7b, ui/cine_acto7.ts): se arma al entregar la Corona, con la Vigdis y los ecos del héroe. */
let guionFin: Guion | null = null;
const peliDe = (clave: string) => { if (clave === 'fin') return guionFin; if (clave === 'intro') return guionIntro(); if (clave === 'llegada') return guionLlegada(); const m = /^peli_(\d)$/.exec(clave); return m ? PELICULAS[+m[1]] ?? null : null; };
/** El final que le toca: el de los cuadros vivos (ui/peli_finales.ts) o, sin tarjeta o con `__pelisViejas`, el de siempre. */
const guionDelFinal = (d: DatosHeroe) => (conPelisNuevas() ? peliFinal : guionFinal)(finalCompleto(d), d, decisionDe(d, 'vigdis'), (window as any).__ecosPrueba?.map((i: number) => (i < 0 ? ECO_VESPERIO[finalDe(d) === 'absorber' ? 'absorber' : 'destruir'] : ECOS_FINAL[i].texto)) ?? ecosFinal(d)); // (`__ecosPrueba`: qué ecos, para las pruebas)
(window as any).__peliFin = () => { const d = j?.heroe.d ?? heroeMuestra(), g = guionDelFinal(d); if (!g) return false; guionFin = g; heroePeli = d; prepararPelicula(g, d); pedirRostro(d); cine = { clave: 'fin', acto: 7, t: 0, despues: trasFinal }; estado = 'cine'; return true; };
(window as any).__guionFin = () => guionFin;
/** Lo que sigue al final (el de la película o la pantalla de texto): el ciclo la primera vez, o de vuelta al juego. */
function trasFinal() { ui.izq = ui.der = null; if (j && j.heroe.d.actosHechos.includes(7) && !repeticion) { estado = 'ciclo'; finalT = 0; } else { estado = j ? 'juego' : 'menu'; if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); } repeticion = false; }
function empezarCine(acto: number, despues: () => void, clave = claveCine(acto)) {
  if (clave === claveCine(acto) && PELICULAS[acto] && conPelicula(acto)) {
    heroePeli = j ? j.heroe.d : heroeMuestra(); prepararPelicula(PELICULAS[acto], heroePeli); pedirRostro(heroePeli);
    if (j) calmaTrasJefe(j); // (juego/mundo.ts: al volver no siguen los estallidos de quien ya se vio morir)
    descansarJefes3d(); cine = { clave: 'peli_' + acto, acto, t: 0, despues }; estado = 'cine'; ui.izq = ui.der = null; E.clicIzq = false;
    Sonido.musica(null as any); return;
  }
  precargarCine(clave, acto);
  if (j) { const dec = decisionesDe(j.heroe.d) as Record<string, string>; marcasCine(Object.entries(dec).map(([k, v]) => k === 'vigdis' ? (v === 'salvar' ? 'vigdis_viva' : 'vigdis_muerta') : `${k}_${v}`)); }
  cine = { clave, acto, t: 0, despues }; estado = 'cine'; ui.izq = ui.der = null; E.clicIzq = false;
  Sonido.musica('intro');
}
import { calmaTrasJefe, crearJuego, volcarBrasero, entrarZona, actualizar, usarHabilidad, habilidadDe, costoMana, DIR_VEC, caminarA, usarPocion, curarEnTiempo, recogerSuelo, abrirPortal, recalc, soltar, efecto, msg, particulas, olvidarZonas, anotarMapas, esDistancia, aspectoThor, thorDe, type Juego, type Monstruo, type Npc, type Suelo } from './juego/mundo';
import { ruidoVida, vidaVieja, quehacerDe } from './juego/vida_monstruos';
import { xpPara, nuevoHeroe, nivelHab, firmaVisual, equipoDibujo, cuerpoDe, type DatosHeroe, type EnBolsa, nivelEnDificultad, volverAEmpezar } from './juego/heroe';
import { botin, colorObj, crearObjeto } from './juego/objetos';
import { mejoraCacheada } from './juego/mejora';
import { controlTiro, abrirConLlave, pasoD2, tiro } from './juego/objetos_d2_mundo';
import { cofrePideLlave } from './juego/objetos_d2';
import { nombreVisto } from './juego/identificar';
import { dibujarD2, cancelarId } from './ui/objetos_d2_ui';
import { libreCerca } from './mundo/zona';
import { esperaMuerte } from './juego/heroe_vivo';
import { ZONAS, PUEBLO_DE, MUSICA_ACTO, ENTRADA_ZONA, MISIONES, POBL_ZONA, VOZ_MARCA, conPelicula } from './mundo/actos';
import { POBLACION, MONSTRUOS } from './datos/monstruos';
import { GENTE } from './datos/npcs';
import { cuerposAldea } from './datos/aldeas';
import { aldeaVieja } from './juego/aldea';
import { CLASES, nombreClase } from './datos/clases';
import { dist, R, elegir } from './nucleo/azar';
import { pasable, lineaLibre, puntoSalida, type ObjZ, type Salida } from './mundo/zona';
// (reglas de Diablo 2, 29 nov 2026: cambio de arma, cadáver, una sola vida y el Ceniciento)
import { cambiarArmas } from './juego/armas2';
import { dejarCadaverDe, recuperarCadaver, apagarMarca, esExtremo } from './juego/cadaveres';
import { extremoCrear, reiniciarCrear, muerteExtremo, preguntarExtremo, preguntandoExtremo, modalExtremo, cerrarExtremo } from './ui/reglas_ui';
import { OFICIOS } from './juego/merc';
import { cerrarPaso, abrirPaso } from './nucleo/red';
import './juego/reglas_ganchos';

let calentarMundo = 0, calentarHud = false;
type Estado = 'carga' | 'intro' | 'menu' | 'seleccion' | 'crear' | 'opciones' | 'juego' | 'zona' | 'final' | 'entreacto' | 'revelacion' | 'ciclo' | 'cine' | 'elige3d' | 'menu3d';
let finalT = 0;
// historia: la cinemática entre actos espera a que se cierre el diálogo; la revelación lleva al final si se elige al caer Aun-Saar
let entreActo = 0, entreActoPendiente = 0, entreT = 0; let suenoPendiente: number | null = null;
let revT = 0, revEleccion: FinalElegido | null = null, revLuegoFinal = false;
let estado: Estado = 'carga';
let tEstado = 0, tiempo = 0, cargaActo = 1;
let cargaK = 0, cargaMsg = '';
let j: Juego | null = null;
let heroes: DatosHeroe[] = [];
let sel = 0, selClase: number | null = null;
let opcionesDesde: Estado = 'menu';
let zonaPendiente: { id: string; entrada: string } | null = null;
let guardadoT = 0;
let pickEncima: Pick | null = null;

// ------------------------------------------------------------------ guardado
function cargarPartidas() { try { heroes = JSON.parse(localStorage.getItem('marca.heroes') ?? '[]'); } catch { heroes = []; } }
/** A qué alto va «Partida guardada» en el teléfono: debajo de los mensajes si le caen encima (hablando con alguien van al lado del panel, justo ahí). `__guardadoEncima` lo de antes. */
const guardadoY = () => { const m = hud.mensajes; return m && !(globalThis as any).__guardadoEncima && m[0] < W / 2 + 80 && m[0] + m[2] > W / 2 - 80 && m[1] < 68 && m[1] + m[3] > 44 ? m[1] + m[3] + 16 : 60; };
/** Cuándo se guardó por última vez (para el aviso «Partida guardada»). */
let guardadoEn = -1e9, avisoGuardado = -1e9;
function guardarPartidas() {
  if ((window as any).__sinGuardar) return; // (se acaba de traer o recuperar una partida y la página se recarga)
  const nueva = JSON.stringify(heroes);
  copiaRotativa(nueva);
  escribirFirme('marca.heroes', nueva);
}
/**
 * (26 dic 2026) La partida manda: si el aparato no tiene lugar, se sueltan las copias (primero las de la página de antes, después las de acá, de la más vieja a la más nueva)
 * y se vuelve a intentar. Antes quedaba sin guardar y sin decirlo. Si ni así cabe, se avisa en el registro, una vez.
 */
let sinLugar = false;
function escribirFirme(k: string, v: string): boolean {
  const soltar = [() => { /* así como está */ }, () => { if (PRUEBA) { quitarCruda('marca.copia2'); quitarCruda('marca.copia1'); } }, () => localStorage.removeItem('marca.copia2'), () => localStorage.removeItem('marca.copia1'), () => localStorage.removeItem('marca.respaldo')];
  for (const s of soltar) { try { s(); localStorage.setItem(k, v); sinLugar = false; return true; } catch { /* la que sigue */ } }
  if (!sinLugar && j) msg(j, ['No hay lugar en este aparato para guardar la partida. Saca una copia en Opciones, Partida, y libera espacio.', 'There is no room on this device to save. Export a copy in Options, Save, and free some space.'], '#ff8a4a');
  sinLugar = true; return false;
}
/**
 * El seguro de la partida: antes de escribir, la partida que había pasa a 'marca.copia1' (como mucho una vez cada
 * 10 minutos, así la copia es de un rato antes y no del cuadro anterior) y la copia1 vieja pasa a 'marca.copia2' una vez
 * por día. Si algún día un error guarda algo malo, en Opciones, Partida, Copias se vuelve a una de las dos.
 * Son claves nuevas y aparte: la partida de siempre no cambia de forma.
 */
function copiaRotativa(nueva: string) {
  try {
    const antes = localStorage.getItem('marca.heroes'); if (!antes || antes === nueva || antes === '[]') return;
    const leer = (k: string) => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };
    const ahora = Date.now(), c1 = leer('marca.copia1'), c2 = leer('marca.copia2');
    if (c1 && ahora - c1.t < 10 * 60 * 1000) return;
    if (c1 && (!c2 || ahora - c2.t > 20 * 3600 * 1000)) localStorage.setItem('marca.copia2', JSON.stringify(c1));
    localStorage.setItem('marca.copia1', JSON.stringify({ t: ahora, h: antes, c: localStorage.getItem('marca.cofre') }));
  } catch { try { localStorage.removeItem('marca.copia2'); } catch { /* nada */ } } // (sin espacio: la partida manda)
}
function cargarCofre(): EnBolsa[] { try { return JSON.parse(localStorage.getItem('marca.cofre') ?? '[]'); } catch { return []; } }
function guardarCofre() { escribirFirme('marca.cofre', JSON.stringify(ui.cofre)); }
/** (26 dic 2026) Lo que había en el baúl de la partida de antes (nucleo/unir_partidas.ts) entra donde haya lugar; lo que no cabe espera en su propia clave. */
function acomodarCofreExtra() {
  try {
    const l = JSON.parse(localStorage.getItem('marca.cofre_extra') ?? '[]') as EnBolsa[], quedan: EnBolsa[] = []; if (!Array.isArray(l) || !l.length) return;
    for (const e of l) { const p = lugarEn(ui.cofre, e.o, COFRE_W, COFRE_H); if (p) ui.cofre.push({ o: e.o, x: p[0], y: p[1] }); else quedan.push(e); }
    if (quedan.length === l.length || !escribirFirme('marca.cofre', JSON.stringify(ui.cofre))) return;
    if (quedan.length) localStorage.setItem('marca.cofre_extra', JSON.stringify(quedan)); else localStorage.removeItem('marca.cofre_extra');
  } catch { /* se intenta la próxima vez */ }
}
function guardar() {
  if (!j) return;
  const d = j.heroe.d;
  d.vidaActual = Math.max(1, j.heroe.vida); d.manaActual = j.heroe.mana;
  anotarMapas(j);
  // se guarda la zona y el punto exacto donde está: al volver a abrir el juego sigue ahí mismo (los mundos salen
  // iguales para el mismo héroe y ciclo, así que el lugar existe; los monstruos de alrededor se despejan al cargar).
  // Muerto, se guarda en el pueblo del acto.
  const i = heroes.findIndex((h) => h.id === d.id);
  const copia: DatosHeroe = JSON.parse(JSON.stringify(d));
  copia.zona = j.zona.id; { const m = ui.mano ? logicaInv.lugarBolsa(copia.bolsa, ui.mano) : null; if (m) copia.bolsa.push({ o: JSON.parse(JSON.stringify(ui.mano)), x: m[0], y: m[1], b: m[2] }); } // (lo que está en la mano se guarda en la bolsa: si la página se cierra ahí, no se pierde)
  if (j.heroe.muerto || !ZONAS[copia.zona]) { copia.zona = PUEBLO_DE[copia.acto]; delete (copia as any).pos; }
  else (copia as any).pos = [Math.round(j.heroe.x * 100) / 100, Math.round(j.heroe.y * 100) / 100];
  if (i >= 0) heroes[i] = copia; else heroes.unshift(copia);
  guardarPartidas(); guardarCofre();
  guardadoEn = performance.now();
}

// ------------------------------------------------------------------ carga de atlas
async function cargarBase() {
  cargaMsg = T('Despertando el valle...', 'Waking the valley...');
  if (!menuSangre()) prepararPortada(); // (con el menú de sangre la portada de antes no se baja)
  await cargarManifiesto();
  const m = manifiesto();
  const temas = ['campamento', 'monasterio', 'cementerio', 'arboles', 'campo', 'comun', 'armas'];
  // (con el piso vivo las baldosas de antes solo se ven en crear y elegir héroe: esas bajan cuando el menú ya está, abajo. Eran 1,5 MB y 22 archivos antes de la portada)
  const pisos = sueloNuevo() ? new Set<string>() : atlasDe('p', Object.keys(m.p));
  const atl = new Set<string>([...pisos, ...(conLaminas() ? [] : atlasDe('o', Object.keys(m.o).filter((k) => temas.includes(m.o[k].tema)))), ...atlasDe('m', clavesCon('m', 'zombi/')), ...atlasDe('m', clavesCon('m', 'cultista/'))]);
  for (const c of CLASES) for (const k of ['quieto', 'atacar']) for (const a of atlasDe('h', clavesCon('h', `${c.id}/${k}/`))) atl.add(a);
  // (teléfono, 5 dic 2026, motor/memoria_tactil.ts: en el B esto eran 772 MB de imágenes de una, antes de la portada: los atlas del B son de
  // 2048 x 2048 y cada clase trae 3 o 4. En el teléfono solo los pisos y la clase del último héroe; lo demás baja al dibujarse o al entrar
  // a la zona, como ya bajaban los monstruos. En el PC lo de siempre)
  // (24 dic 2026: en el PC tampoco: con el B eran 18 MB antes del menú, y ni el menú ni la portada los pintan)
  if (memoriaJusta() || (window as any).__modoAnim === 'b') { atl.clear(); for (const a of pisos) atl.add(a); const cl = heroes.length && !ACTO3D ? heroeDeIntro().clase : null; /* (en 3D ese héroe horneado no se ve nunca: era 1 MB y 32 de memoria antes de seguir la partida) */ if (cl) for (const k of ['quieto']) for (const a of atlasDe('h', clavesCon('h', `${cl}/${k}/`))) atl.add(a); }
  subida.deCorrido = true; try { await asegurar(atl, (h, t) => { cargaK = t ? h / t : 1; }); } finally { subida.deCorrido = false; } // (con la pantalla de carga puesta las láminas entran de corrido a la tarjeta) if (!pisos.size) setTimeout(() => precargar(atlasDe('p', ['lajas|0'])), 1500);
}
/** El kit de la sangre y los sustos: hace falta en todas partes. */
const SIEMPRE = (k: string) => k.startsWith('gore_') && !k.startsWith('gore_pared') && !k.startsWith('gore_huellas') || /^hor_(ojos|sombra|manos|susurro)\|/.test(k), ICONOS_THOR = ['thor_icono_collar|icono', 'thor_icono_barda|icono', 'thor_icono_collar|suelo'];
let porId: Map<string, { k: string[]; mb: number }> | null = null;
/**
 * Las piezas de la zona, en su lámina (motor/assets.ts, `laminaZona`): lo que está puesto y, de lo que se toca (cofres, urnas, trampas, piedras), también sus otras caras: así abrir un cofre no espera nada.
 * En el teléfono son dos tandas: la de lo que está cerca de donde se entra, que se espera, y la del resto de la zona con la sangre y los sustos, que baja cuando ya se juega (`laminasLuego`). `__laminasDeUna` todo junto.
 */
let laminasLuego: { z: string; s: Set<string> } | null = null;
function piezasZona(z: Juego['zona'] | null, zid: string, lejos: (o: { cx: number; cy: number; hw?: number; hh?: number }) => boolean): Set<string> {
  const o = (manifiesto() as any).o as Record<string, any>, ya = new Set<string>(), luego = new Set<string>(ICONOS_THOR);
  if (!porId) { porId = new Map(); for (const k of Object.keys(o)) { const i = k.slice(0, k.indexOf('|')); let q = porId.get(i); if (!q) porId.set(i, (q = { k: [], mb: 0 })); q.k.push(k); for (const e of o[k].f) q.mb += (e[3] * e[4]) / 250e3; } }
  for (const k of Object.keys(o)) if (SIEMPRE(k)) luego.add(k);
  if (z) for (const q of z.objetos) { const ks = lejos(q) ? luego : ya, som = claveSombra(q); ks.add(claveAtlas(q)); if (som) ks.add(som); if (!(q.tag || q.dato || q.id.startsWith('trampa_'))) continue; const h = porId.get(q.id); if (h && (h.mb < 2 || q.dato?.mision)) for (const k of h.k) ks.add(claveAtlas({ id: q.id, v: k.slice(k.indexOf('|') + 1) })); }
  if (!E.tactil || !z || (window as any).__laminasDeUna) { laminasLuego = null; return laminaZona(zid, [...ya, ...luego]); }
  const s = laminaZona(zid, ya), t = laminaZona(zid, [...ya, ...luego]); laminasLuego = { z: zid, s: new Set([...t].filter((a) => !s.has(a))) }; return s;
}
function atlasZona(zid: string): Set<string> {
  const m = manifiesto();
  const z = j!.zona && j!.zona.id === zid ? j!.zona : null;
  const s = new Set<string>();
  const ids = new Set<string>();
  // (en el teléfono y el iPad solo lo que está cerca de donde se entra: lo demás baja al verse)
  const hh = j!.heroe, lejos = (o: { cx: number; cy: number; hw?: number; hh?: number }) => E.tactil && (o.hw ?? 1) * (o.hh ?? 1) < 30 && Math.abs(o.cx - hh.x) + Math.abs(o.cy - hh.y) > 40; // (las piezas grandes, como la catedral, siempre: se ven de lejos)
  if (z) for (const o of z.objetos) { if (lejos(o)) continue; ids.add(claveAtlas(o)); const som = claveSombra(o); if (som) ids.add(som); if (o.dato?.mision) for (const k of Object.keys(m.o)) if (k.startsWith(o.id + '|')) ids.add(k); }
  // piezas que cambian de variante con la historia (la catedral): todas sus variantes
  if (z && !conLaminas()) for (const sa of z.salidas) for (const o of sa.piezas ?? []) for (const k of Object.keys(m.o)) if (k.startsWith(o.id + '|')) ids.add(k);
  // por tema si todavía no hay zona
  if (conLaminas()) { for (const a of piezasZona(z, zid, lejos)) s.add(a); } else for (const k of Object.keys(m.o)) if (ids.has(k)) for (const e of m.o[k].f) s.add(e[0]);
  if (!sueloNuevo()) for (const a of atlasDe('p', Object.keys(m.p))) s.add(a); // (con el piso vivo las baldosas de antes no se cargan: 48 MB menos)
  // (teléfono, 24 dic 2026: el héroe con su equipo se pinta en vivo y de sus cuadros de salida solo hace falta el reposo por si la tarjeta falla. Los demás, unos 45 MB, y los
  // efectos horneados de siempre (`w`, 75 MB que en el B casi nunca se dibujan) bajan la primera vez que se ven. Así el viaje a una zona pesa 120 MB menos)
  const liviano = memoriaJusta() && ((j as any).firma ?? 'base') !== 'base';
  for (const a of atlasDe('h', clavesCon('h', `${j!.heroe.d.clase}/`).filter((k) => !k.includes('/munecoV') && (!liviano || k.includes('/quieto/'))))) s.add(a);
  const pool = POBLACION[POBL_ZONA[zid] ?? ''] ?? [];
  const def = ZONAS[zid];
  const mons = new Set(pool.map((p) => MONSTRUOS[p]?.sprite).filter(Boolean));
  if (def.jefe && !listoJefe3d(MONSTRUOS[def.jefe]?.sprite)) mons.add(MONSTRUOS[def.jefe]?.sprite); // (con su cuerpo 3D listo las láminas horneadas no hacen falta)
  if (Object.values(HERALDO.zonas).includes(zid)) mons.add(MONSTRUOS[HERALDO.id]?.sprite);
  for (const f of FANTASMAS) if (f.zona === zid) mons.add(f.sprite);
  if (z) for (const f of (z as any).fantasmas ?? []) mons.add(f.sprite); // (los que no son de la tabla: Vesperio ante la tumba de Maren)
  for (const p of pool) { const inv = MONSTRUOS[p]?.invoca; if (inv) mons.add(MONSTRUOS[inv]?.sprite); }
  // (en el teléfono y el iPad los monstruos no se cargan de entrada: cada atlas baja la primera vez que se dibuja y se
  // suelta cuando lleva un rato sin verse, ver `cuidarMemoria`. Con todos de una, una zona pasaba los 600 MB y Safari
  // del iPhone mataba la página)
  // (las poses de la vida antes de la pelea van en atlas aparte, `bv_`: solo las de quien las está usando en esta zona)
  const vida = (k: string) => /\/(of_(comer|rezo|charla|cuclillas)|v_\w+)\//.test(k);
  // (los cuerpos grandes van por rumbos, motor/cuerpos_grandes.ts: de entrada, en el PC, su reposo, sus golpes y su andar; lo demás se arma al acercarse, render/jefe_cuadro.ts)
  if (!E.tactil) for (const id of mons) for (const a of atlasDe('m', clavesCon('m', `${id}/`).filter((k) => !vida(k) && (!esGrande(id) || !/\/(correr|morir)\/|\/r[\d.]+$/.test(k))))) s.add(a);
  if (!E.tactil && !vidaVieja() && z) { const usa = new Set<string>(); for (const mo of j!.monstruos) if (quehacerDe(mo)) usa.add(mo.def.sprite); for (const id of usa) for (const a of atlasDe('m', clavesCon('m', `${id}/`).filter(vida))) s.add(a); }
  else if (def.jefe && esGrande(MONSTRUOS[def.jefe]?.sprite) && !(def.jefe === 'aun_saar' && aunListo())) { const jf = j!.monstruos.find((q) => q.def.id === def.jefe) ?? j!.jefe; if (jf) for (const a of aManoGrande(jf, hh, 0)) s.add(a); }
  else if (def.jefe && !(def.jefe === 'aun_saar' && aunListo())) for (const a of atlasDe('m', clavesCon('m', `${MONSTRUOS[def.jefe]?.sprite}/`))) s.add(a); // (Aun-Saar es un cuerpo en vivo: sus cuadros horneados solo hacen falta si la tarjeta no puede)
  // (pueblo vivo: de cada PNJ, su reposo y solo lo que hace en este pueblo: su oficio o su andar, no los de otros pueblos)
  if (def.tipo === 'pueblo') for (const n of GENTE[def.acto] ?? []) { const sp = NPCS[n]?.sprite ?? n, quieto = (window as any).__puebloQuieto, anda = CAMINANTES[def.acto]?.includes(n);
    const usa = (k: string) => { const acc = (k.split('/')[1] ?? '').replace('p_caminar', 'caminar'); return acc === 'quieto' || !acc.startsWith('of_') && acc !== 'caminar' || !quieto && (anda ? acc === 'caminar' : acc === OFICIO_PNJ[sp]?.acc) || !E.tactil && !aldeaVieja() && /of_(fuego|charla|descansa)|caminar/.test(acc); };
    for (const a of atlasDe('m', clavesCon('m', `${sp}/`).filter(usa))) s.add(a); }
  if (j) for (const c of cuerposPiedra(j, zid)) for (const a of atlasDe('m', clavesCon('m', `${c}/quieto`))) s.add(a); // (los que vinieron: en la última fogata, y arriba si van a levantarlo)
  if (def.tipo === 'pueblo' && !aldeaVieja()) for (const id of cuerposAldea(def.acto)) for (const a of atlasDe('m', clavesCon('m', `${id}/`).filter((k) => !E.tactil || !/^al\d\w+\/(caminar|correr)\//.test(k)))) s.add(a); // (aldeas vivas: los que viven en este pueblo, un atlas por cuerpo; en el teléfono los cuadros de andar bajan cuando alguien va a dar el primer paso)
  if (!memoriaJusta() && (window as any).__modoAnim !== 'b') for (const a of atlasDe('w', Object.keys(m.w ?? {}))) s.add(a); // (con el B casi nunca se dibujan: 10 MB que se bajan si hacen falta)
  // kit de gore (sangre, pedazos, reventón) y los sustos: siempre, son livianos
  if (!conLaminas()) for (const k of Object.keys(m.o)) if (SIEMPRE(k)) for (const e of m.o[k].f) s.add(e[0]);
  // íconos del equipo de Thor
  if (!conLaminas()) for (const a of atlasDe('o', ICONOS_THOR)) s.add(a);
  // invocaciones del héroe
  if (j!.heroe.d.merc) for (const a of atlasDe('m', clavesCon('m', `${OFICIOS[j!.heroe.d.merc.tipo].sprite}/`))) s.add(a); // (el Ceniciento)
  // (teléfono, 5 dic: los cuerpos de las invocaciones solo para quien invoca, el nigromante, el druida y la cazadora; en el B son 2048 x 2048 y
  // pasaban de 100 MB en cada zona para cualquier clase. Thor siempre. En el PC lo de siempre)
  const invoca = (!memoriaJusta() && (window as any).__modoAnim !== 'b') || ['nigromante', 'druida', 'cazadora'].includes(j!.heroe.d.clase); // (24 dic: en el PC con el B, igual)
  for (const id of [...(invoca ? ['esqueleto', 'esqueleto_arquero', 'ogro', 'necrofago', 'espectro'] : []), `thor_${aspectoThor(j!.heroe.d)}`, `thor_${Math.min(5, aspectoThor(j!.heroe.d) + 1)}`]) for (const a of atlasDe('m', clavesCon('m', `${id}/`))) s.add(a);
  // las formas del druida (el héroe transformado y el Oso espíritu): sus atlas de entrada, así el cambio no espera
  { const hb = j!.heroe.d.habs ?? {}; if (hb.forma_lobo) for (const a of atlasDe('m', clavesCon('m', 'lobo_druida/'))) s.add(a); if (hb.forma_oso || hb.oso_espiritu) for (const a of atlasDe('m', clavesCon('m', 'oso_pardo/'))) s.add(a); }
  // armas del arsenal para íconos
  // (teléfono, 5 dic: no de entrada, unos 83 MB que casi nunca se dibujan; bajan cuando cae un arma. En el PC lo de siempre)
  // (24 dic 2026: con las láminas tampoco: la que cae se recorta sola en el obrero, y las casillas llevan su pintura)
  if (!memoriaJusta() && !conLaminas()) for (const k of Object.keys(m.o)) if (k.startsWith('arma_') && (k.endsWith('|flota') || k.endsWith('|suelo'))) for (const e of m.o[k].f) s.add(e[0]);
  return s;
}
/** Las puertas que sella la historia: sellada hasta aceptar la misión, entera después y herida cuando se cumple la otra (la catedral tras la Abadesa). */
function sellosHistoria(jj: Juego) {
  const O = (manifiesto() as any)?.o ?? {}, hay = (id: string, v: string) => !!O[id + '|' + v];
  for (const s of jj.zona.salidas) if (s.sello && s.obj) {
    const d = jj.heroe.d, quiere = catedralForzada ?? (estadoMision(d, s.sello) === 0 ? 'sellada' : s.herida && estadoMision(d, s.herida) === 3 ? 'herida' : 'entera');
    if (s.obj.id === 'm3_boca') { /* (los mapas dibujados: la primera vez que se llega con el encargo, el sello se rompe delante de uno) */ (s.obj as any).dato.puerta = quiere === 'entera' && !Object.keys((d as any).mapas ?? {}).some((k) => k.startsWith(s.destino)) ? 'estreno' : quiere; continue; } for (const o of s.piezas ?? [s.obj]) { const v = hay(o.id, quiere) ? quiere : quiere === 'entera' && hay(o.id, 'abierta') ? 'abierta' : o.v; if (v !== o.v) o.v = v; }
  }
}
let llego3d = false; // (acto 1 en 3D: la llegada sin corte sale una vez por visita)
async function irAZona(id: string, entrada: string) {
  reiniciarAhorro();
  if (!j) return;
  const barco = ACTO3D && vieneEnBarco(j, id); if (barco) entrada = 'barco'; // (acto 1 en 3D: la primera vez al Muelle se llega en el barco de Oyá, mundo3d/llegada_barco.ts)
  soltarAnticipo(); anticipado = null;
  estado = 'zona'; tEstado = 0; cargaK = 0; cargaMsg = TT(ZONAS[id].nombre); cargaActo = ZONAS[id].acto; empezarCarga(cargaActo);
  cerrarPaso(); // (los sonidos y las voces esperan a que la zona esté abierta: nucleo/red.ts)
  (window as any).__inv3d?.guarda(j); cerrarPaneles(); ui.mano = null; // (lo que llevaba en la mano vuelve a la bolsa: antes se perdía al cambiar de tierra)
  await new Promise((r) => setTimeout(r, 30));
  entrarZona(j, id, entrada);
  // (22 nov 2026, Rick: volvió al Acto 2 por el portal que había abierto en el Acto 1 y apareció de nuevo en la guarida del Acto 1, sin
  //  saber cómo volver) El portal al pueblo es de un acto: en el pueblo de otro acto no existe (como en Diablo 2, pasar de acto lo
  //  cierra). Y si el héroe ya llegó a un acto más adelante, al entrar a un pueblo de antes se le recuerda la piedra de viaje
  { const z = ZONAS[id], pz = (j as any).portalZona as string | undefined;
    if (j.portal && pz && z.tipo === 'pueblo' && ZONAS[pz] && ZONAS[pz].acto !== z.acto) { j.portal = null; (j as any).portalZona = undefined; }
    const d = j.heroe.d, mas = [2, 3, 4, 5, 6, 7].filter((a) => a > z.acto && d.viajes.some((v) => ZONAS[v]?.acto === a));
    if (z.tipo === 'pueblo' && mas.length) {
      const a = mas[mas.length - 1], pu = ZONAS[d.viajes.find((v) => ZONAS[v]?.acto === a && ZONAS[v]?.tipo === 'pueblo') ?? ''];
      msg(j, [`Tu camino sigue en el Acto ${a}. La piedra de viaje del campamento te lleva${pu ? ' a ' + pu.nombre[0] : ''}: tócala y elige la pestaña del Acto ${a}.`, `Your road goes on in Act ${a}. The camp's travel stone takes you there${pu ? ' to ' + pu.nombre[1] : ''}: touch it and pick the Act ${a} tab.`], '#80c0ff');
    } }
  const pisoListo = puede3d(id) ? Promise.resolve() : prepararSuelo(j.zona); // (el piso vivo baja sus texturas mientras baja lo demás)
  const luzEscalera = id === 'a7_jardin' ? calentarEscalera() : null; // (la luz de la Escalera al Trono, armada antes de llegar)
  historiaEntrar(j);
  hojaEntrar(j); // (héroe propio: zonas pisadas y el título de ahora)
  // (la película del acto 1 cierra con el héroe grande de la vigilia: si no está pintado, se empieza a pintar en segundo plano en la guarida del jefe)
  if (id === 'a1_pozo' && conPelicula(1) && !ACTO3D) pedirRostro(j.heroe.d); // (en 3D no: se pintaba el héroe en 2D en plena pelea con la Abadesa)
  // el presagio: al bajar a una mazmorra o meterse en una casa abandonada (no al volver a un lugar ya limpio de sustos)
  if (ZONAS[id].tipo === 'mazmorra' && !ZONAS[id].jefe) setTimeout(() => Sonido.efecto('presagio' as any, { vol: (ZONAS[id] as any).casa ? 0.7 : 0.9 }), 900);
  { const sj = ZONAS[id].jefe ? MONSTRUOS[ZONAS[id].jefe!]?.sprite : undefined; soltarJefes3d(sj); if (sj && tieneCuerpo3d(sj) && !puede3d(id)) await esperarJefe3d(sj, 9000); } // (los jefes son cuerpos 3D en vivo: se bajan y se calientan con la pantalla del viaje puesta)
  if (ZONAS[id].jefe === 'aun_saar') await esperarAun(6000); else aunFuera(); // (el cuerpo en vivo del dios: se baja y se calienta con la pantalla del viaje puesta, y suelta la tarjeta al salir)
  const en3d = puede3d(id); if (en3d) { ponHeroe3d(j.heroe.d.clase); await entrar3d(j.zona, (k) => { cargaK = k; }); separaGrupos(j); if (ACTO3D && (!llego3d || barco)) { llego3d = true; await prepararLlegada3d(j, directo3d || barco); } await alista3d(undefined, j); precarga3d(j.zona); } else salir3d(); // (acto 1 en 3D: el mundo lo arma mundo3d/escena3d.ts)
  sellosHistoria(j); const atl = en3d ? new Set<string>() : atlasZona(id);
  // primero soltar lo viejo que no hace falta (partidas largas: sin esto el navegador se queda sin recursos)
  // En el teléfono y el iPad se suelta TODO lo que la zona nueva no usa, aunque se haya visto recién: Safari del iPhone
  // mata la página pasados los 600 a 700 MB de imágenes ("A problem repeatedly occurred", Rick, 19 nov 2026), y una zona
  // con lo de la anterior encima llegaba a 720. Volver atrás recarga del caché del navegador (rápido).
  liberarAtlas(atl, E.tactil ? 0 : 500, E.tactil ? 0 : 5000, memoriaJusta()); if (!memoriaJusta()) podarRelieves(atl, 360, 5000);
  subida.deCorrido = true; try { await asegurar(atl, (h, t) => { cargaK = t ? h / t : 1; }); } finally { subida.deCorrido = false; } // (con la pantalla de carga puesta las láminas entran de corrido a la tarjeta)
  const z = ZONAS[id];
  // el jefe de las zonas vecinas se baja en segundo plano, para que nunca aparezca sin cuerpo
  const vecinos = new Set<string>();
  for (const sa of z.salidas) { const dj = ZONAS[sa.destino]?.jefe; if (!dj) continue; for (const sp of [MONSTRUOS[dj]?.sprite, MONSTRUOS[MONSTRUOS[dj]?.invoca ?? '']?.sprite]) if (sp && !esGrande(sp)) for (const a of atlasDe('m', clavesCon('m', `${sp}/`))) vecinos.add(a); }
  if (!E.tactil && !en3d) precargar(vecinos); // (en 3D son dibujos que nadie mira: hasta 3 MB por tierra)
  Sonido.musica(MUSICA_ACTO(z.acto, z.tipo) as any);
  Sonido.ambiente(z.tipo === 'mazmorra' ? 'cueva' : z.lluvia ? 'lluvia' : z.acto === 3 ? 'selva' : z.acto === 5 ? 'infierno' : z.tipo === 'pueblo' ? 'fuego' : 'viento');
  guardar();
  // (la pantalla del viaje se deja ver al menos medio segundo: si la zona sale al toque era un parpadeo)
  // (23 dic 2026: el primer cuadro del mundo de una zona nueva cuesta medio segundo (piso, detalles, atlas recién bajados): se pinta dos veces
  // escondido debajo de la pantalla del viaje, que lo tapa entero. `__sinCalentarMundo` lo de antes)
  if (!en3d) await Promise.race([pisoListo, new Promise((r) => setTimeout(r, 6000))]);
  if (luzEscalera) await Promise.race([luzEscalera, new Promise((r) => setTimeout(r, 3000))]);
  if (!(window as any).__sinCalentarMundo) { calentarMundo = 2; const t0c = performance.now(); while (calentarMundo > 0 && estado === 'zona' && performance.now() - t0c < 3000) await new Promise((r) => setTimeout(r, 16)); calentarMundo = 0;
    // (y los trozos del piso que se van a ver, pintados antes de abrir la pantalla)
    const zc = j.zona, t1c = performance.now(); while (!en3d && !sueloListo(zc) && estado === 'zona' && performance.now() - t1c < 4000) { calentarMundo = 1; await new Promise((r) => setTimeout(r, 24)); } calentarMundo = 0;
    // (27 dic 2026: y lo que hacía largos los cuadros del primer segundo ya jugando: las láminas de relieve de lo que se ve, que bajaban y subían a la tarjeta con la zona abierta, el eco del lugar, y el HUD con las
    //  letras de la zona nueva. Se espera a lo sumo segundo y medio, y casi siempre mucho menos. `__llegadaDeUna` lo de antes)
    if (!(window as any).__llegadaDeUna) {
      const t2c = performance.now(), tope = memoriaJusta() ? 700 : 1500, un = async () => { calentarMundo = 1; while (calentarMundo > 0 && estado === 'zona' && performance.now() - t2c < tope) await new Promise((r) => setTimeout(r, 8)); }; let quietos = 0, vueltas = 0;
      loteOculto(true); calentarHud = true; Sonido.preparaLugar(ecoDeZona(id));
      while (estado === 'zona' && performance.now() - t2c < tope && quietos < 2) { faltantes.n = 0; await un(); vueltas++; quietos = faltantes.n > 0 || loteEsperan() > 0 ? 0 : quietos + 1; }
      calentarMundo = 0; calentarHud = false; loteOculto(false); (window as any).__llegada = { zona: id, ms: Math.round(performance.now() - t2c), vueltas, faltan: faltantes.n, esperan: loteEsperan() };
    } }
  if (!(window as any).__cargaVieja) while (tEstado < 0.5 && estado === 'zona') await new Promise((r) => setTimeout(r, 30));
  precargarViaje(z.acto); precargarViaje(z.acto + 1);
  estado = 'juego'; tEstado = 0; abrirPaso(); if (laminasLuego?.z === id) void asegurar(laminasLuego.s); laminasLuego = null;
  const frase = ENTRADA_ZONA[id];
  const nueva = !(j as any).vistas?.has(id);
  if (frase && nueva) msg(j, frase, '#c0a0a0');
  const voz = VOZ_MARCA[id]; if (voz && nueva) vozMarca(j, voz);
  ((j as any).vistas ??= new Set()).add(id);
  msg(j, ZONAS[id].nombre, '#e0c890');
  if (z.tipo === 'pueblo' && !ACTO3D /* (en 3D, al cerrar el baúl: copiaTrasBaul) */) { const libre = () => estado === 'juego' && !ui.izq && !ui.der && !ui.mapa && !ui.confirmar && !(ui as any).npc && !llegando3d(), ofrece = (n: number) => { if (estado !== 'juego' || j?.zona.id !== id) return; if (libre()) ofrecerCopia(j.idi === 1, libre); else if (n < 40) setTimeout(() => ofrece(llegando3d() ? n : n + 1), 3000); }; /* (con la portada del acto puesta, espera: la placa le tapaba el nombre) */ setTimeout(() => ofrece(0), 4000); } // (24 dic 2026: la copia de la partida fuera del teléfono, ui/resguardo.ts)
  if (z.tipo !== 'pueblo') pista('fuera', E.tactil ? ['Mueve al héroe con el pulgar izquierdo o tocando el suelo. Golpe pega al más cercano, el arco lanza tus poderes y abajo están tus pociones.', 'Move with your left thumb or by tapping the ground. Hit strikes the nearest foe, the arc casts your powers and your potions are below.'] : ['Clic izquierdo sobre un monstruo para pegarle. Clic derecho lanza tu poder. 1 a 4 toma pociones.', 'Left click a monster to strike it. Right click casts your power. 1 to 4 drinks potions.']);
  // (el teléfono en pelea: el consejo de principiante salía a un héroe de nivel 64 en la sala del trono de Aun-Saar, iluminada en oro y con el
  //  jefe por despertar. Solo para quien empieza (nivel 12 o menos), en una mazmorra oscura de verdad y sin jefe. `__consejoOscuroViejo`)
  const oscuroOk = (window as any).__consejoOscuroViejo || (j.heroe.d.nivel <= 12 && j.zona.oscuridad >= 0.5 && !ZONAS[id].jefe);
  if (z.tipo === 'mazmorra' && oscuroOk) pista('mazmorra', !j!.heroe.d.bolsa.some((b) => b.o.base === 'pergamino_portal') ? ['Está oscuro aquí abajo y no llevas pergaminos de regreso: la curandera del campamento los vende.', 'It is dark down here and you carry no scrolls of return: the camp healer sells them.'] : E.tactil ? ['Está oscuro aquí abajo. Si te ves mal, el menú tiene un portal al campamento.', 'It is dark down here. If things go badly, the menu has a portal to camp.'] : ['Está oscuro aquí abajo. Si te ves mal, B abre un portal al campamento.', 'It is dark down here. If things go badly, B opens a portal to camp.']);
}
// la luz avanzada se apagó sola porque el equipo no la aguanta: queda Clásica guardada y se avisa
fijarAvisoLuz(() => {
  // (25 dic) lo que el jugador prendió a mano no se le apaga: sigue encendida y no se vuelve a preguntar en la sesión
  if (opciones.luzElegida) { lab.on = true; (window as any).__sinGuardiaLuz = true; return; }
  opciones.luz = 0; guardarOpciones();
  const t: [string, string] = ['La luz avanzada iba lenta en este equipo y pasó a Clásica (Opciones, Luz).', 'Advanced light was slow on this device and switched to Classic (Options, Light).'];
  if (j) { if (E.tactil) consejoTactil(t); else msg(j, t, '#ffb060'); }
});
function pista(id: string, txt: [string, string]) {
  if (!j) return;
  const d = j.heroe.d as any; d.pistas ??= {};
  if (d.pistas[id]) return; d.pistas[id] = 1;
  if (E.tactil) consejoTactil(txt); else msg(j, txt, '#80d0ff');
}

async function empezarPartida(d: DatosHeroe) {
  try { localStorage.setItem('marca.ultimo', String(d.id)); } catch { /* nada */ }
  // (flojo del héroe) el héroe del mundo se empieza a pintar ya, mientras carga la zona: la primera vez con un aspecto propio o
  // un equipo nuevo así sale antes (lo que falte va en silueta, render/heroe_cuadros.ts, nunca el héroe de otro)
  if (!(window as any).__sinPrecalentarHeroe && !puede3d(d.zona)) pintarHeroe(d.clase, cuerpoDe(d), equipoDibujo(d), firmaVisual(d));
  // (menús forjados) el tablero de Opciones se hornea ya, detrás de la pantalla de carga: así abrirlo desde la pausa no da tirón
  try { if (!menuSangre()) precalentarMenus(); pedirOleos(d.clase); } catch { /* nada */ } // (y la lámina con los íconos pintados de sus poderes)
  olvidarZonas();
  // atajos: los que no tengan, se llenan con las habilidades aprendidas
  while (d.atajos.length < 10) d.atajos.push(null);
  for (const id of Object.keys(d.habs)) { const hb = habilidadDe(id); if (hb.tipo !== 'pasiva' && !d.atajos.includes(id)) { const i = d.atajos.findIndex((a) => !a); if (i >= 0) d.atajos[i] = id; } }
  j = crearJuego(d, IDI); suenoPendiente = null;
  reiniciarAvisoLibro();
  ui.cofre = cargarCofre(); acomodarCofreExtra();
  const zid = ZONAS[d.zona] ? d.zona : PUEBLO_DE[d.acto] ?? 'a1_refugio';
  await irAZona(zid, 'centro');
  // seguir donde quedó: el punto guardado, si todavía se puede pisar; lo que ronde cerca se despeja para no despertar rodeado
  { const pos = (d as any).pos as [number, number] | undefined, jj = j!, z = jj.zona;
    if (pos && z.id === d.zona && z.tipo !== 'pueblo') {
      const [cx, cy] = libreCerca(z, pos[0], pos[1]);
      if (Math.hypot(cx + 0.5 - pos[0], cy + 0.5 - pos[1]) < 6) { jj.heroe.x = cx + 0.5; jj.heroe.y = cy + 0.5; jj.heroe.camino = null; jj.heroe.destino = null; }
      jj.monstruos = jj.monstruos.filter((m) => !!m.dueno || m.def.jefe || m.calidad >= 3 || Math.hypot(m.x - jj.heroe.x, m.y - jj.heroe.y) > 10);
    } }
  if (!puede3d(d.zona)) pintarHeroe(d.clase, cuerpoDe(d), equipoDibujo(d), firmaVisual(d)); // (en el mundo 3D el héroe es de verdad: no se pinta)
  if (!d.misiones.m1_hambre && d.nivel === 1) msg(j, ['Habla con el Maestre Odrán junto al fuego.', 'Speak with Master Odran by the fire.'], '#ffd080');
  // héroe nuevo: la carta del acto 1 antes de empezar
  // (la llegada hecha película en el motor, ui/cine_intro.ts: termina en lo que ve el juego; `__introVieja` la carta de antes)
  if (ACTO3D) return; // (la página del acto 1 en 3D tiene su propia llegada: ni la carta ni los sueños se le ponen delante)
  if (d.acto === 1 && !Object.keys(d.misiones).length && !(d as any).vioCarta1) { (d as any).vioCarta1 = true; if (introPeli() && j) empezarLlegada(j); else empezarEntreacto(0); }
  else empezarSueno(suenoAlVolver(d)); // («La piedra boca abajo»: al volver a la partida, un sueño por carga)
}
/** Un sueño (ui/cine_suenos.ts), en el estado de las películas: se salta igual y al terminar se despierta donde estaba. */
function empezarSueno(n: number | null) {
  if (n === null || !j) return; sonar(j.heroe.d, n); guardar();
  cine = { clave: 'sueno', acto: n, t: 0, despues: () => { if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); } };
  estado = 'cine'; tEstado = 0; ui.izq = ui.der = null; E.clicIzq = false; Sonido.musica(null as any);
}
/** La película de la llegada al Refugio (héroe nuevo): anota dónde lo dejó el juego, con Thor y la gente, y la corre. */
function empezarLlegada(jj: Juego) {
  guardar();
  const th = jj.monstruos.find((m) => (m as any).invocaId === 'thor');
  prepararLlegada({ x: jj.heroe.x, y: jj.heroe.y, dir: jj.heroe.dir, thor: th ? [th.x, th.y] : null, thorDir: th?.dir, npcs: jj.npcs });
  // (Thor ya llegó caminando en la película: el círculo con que aparece al entrar a la zona saltaba al cortar)
  jj.efectos = jj.efectos.filter((f: any) => (f.id ?? f.tipo) !== 'circulo_invocacion');
  heroePeli = jj.heroe.d; prepararPelicula(guionLlegada(), jj.heroe.d);
  cine = { clave: 'llegada', acto: 1, t: 0, despues: () => { if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); } };
  estado = 'cine'; tEstado = 0; ui.izq = ui.der = null; E.clicIzq = false; Sonido.musica(null as any);
}

// ------------------------------------------------------------------ control del héroe
let spriteThorVisto = '';
let mantenerT = 0, derT = 0;
/** El botón se apretó sobre un panel, una ficha o un botón: hasta que se suelte no cuenta como «mantener para caminar». */
let presaEnMenu = false;
/** El clic izquierdo sostenido empezó sobre un monstruo: si ese muere, sigue con el que esté bajo el cursor. */
let mantenerMonstruo = false;
/** Colchón de entrada: un clic de habilidad durante un golpe o un hechizo se guarda y sale apenas termina la animación. */
/** (24 dic 2026) Cuánto hay que ver hacia arriba frente al monumento del acto (0: la vista de siempre). Se abre con un segundo de calma delante de
 *  la obra y se cierra al alejarse o apenas empieza una pelea: nunca cambia de tamaño a mitad de un golpe. */
let monCalma = 0, monAbierta = false;
/** (25 dic 2026) Y delante de un hito que no entra: al llegar a 11 celdas se abre y así queda hasta alejarse a 17. Cada hito se abre una vez por visita larga (si ya se miró 3 s, no vuelve hasta dentro de
 *  dos minutos): ir y venir al lado no puede marear. `__vistaHitoVieja` lo de antes. */
let hitoAbierto = '', hitoT = 0; const hitosVistos = new Map<string, number>();
function vistaMonumento(j: Juego, dt: number): number {
  const pelea = j.t - (j.heroe.tCombate ?? -99) < 4 || j.heroe.muerto, hf = hitoFrente;
  if (!pelea && monFrente.w >= (monAbierta ? 0.15 : 0.45)) { hitoAbierto = ''; monCalma += dt; if (monCalma > 0.6) monAbierta = true; return monAbierta ? monFrente.alto : 0; }
  monAbierta = false;
  if (pelea || (window as any).__vistaHitoVieja || !hf.id) { hitoAbierto = ''; monCalma = 0; return 0; }
  if (hitoAbierto) { hitoT += dt; if (hitoT > 3) hitosVistos.set(hitoAbierto, j.t); if (hitoAbierto === hf.id && hf.d < 17) return hf.alto; hitoAbierto = ''; monCalma = 0; return 0; }
  const visto = hitosVistos.get(hf.id); if (!hf.corta || hf.d > 11 || (visto !== undefined && j.t >= visto && j.t - visto < 120)) { monCalma = 0; return 0; }
  monCalma += dt; if (monCalma > 0.6) { hitoAbierto = hf.id; hitoT = 0; return hf.alto; }
  return 0;
}
let preIconosT = -9;
let colchon: { lado: 'izq' | 'der'; x: number; y: number; obj: Monstruo | null; t: number } | null = null;
const COLCHON_T = 0.3;
const ocupado = (jj: Juego) => jj.heroe.acc === 'atacar' || jj.heroe.acc === 'lanzar';
/** Golpe o habilidad en el sitio hacia el cursor (clic derecho o Shift + clic izquierdo). Si está ocupado, va al colchón. */
function enSitio(jj: Juego, lado: 'izq' | 'der', x: number, y: number, obj: Monstruo | null, guardar: boolean) {
  const h = jj.heroe;
  if (usarHabilidad(jj, h.d[lado], x, y, obj, true)) { colchon = null; return; }
  if (guardar && ocupado(jj)) colchon = { lado, x, y, obj, t: COLCHON_T };
}
/** Arrastrar y soltar: dónde se agarró lo que está en la mano (si el botón sigue apretado). */
let toqueMano: { x: number; y: number; t: number; dif: boolean; lev: boolean; mov: boolean } | null = null;
let arrastre: { x: number; y: number } | null = null;
/** (pruebas, tanda 4) qué blancos hay en un punto del lienzo: tipo, etiqueta y profundidad */
(window as any).__picks = () => picks; // (pruebas: los blancos del clic del cuadro)
(window as any).__hablar = (id: string) => { if (j) hablarCon(j, id); }; // (pruebas: hablarle a alguien sin buscarlo en la pantalla)
(window as any).__picksEn = (x: number, y: number) => picks.filter((p) => x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1).map((p) => [p.tipo, (p.ref as any)?.tag ?? (p.ref as any)?.def?.id ?? (p.ref as any)?.id ?? '', +p.prof.toFixed(2)]);
function encimaDe(): Pick | null {
  let best: Pick | null = null;
  // las etiquetas del botín ganan: si el nombre está a la vista, el clic es para recogerlo (antes un monstruo detrás se lo robaba)
  // (tanda 4: el cuerpo del héroe gana a los otros objetos: caído junto a la piedra de viaje, tocarlo abría la piedra; t2100 lo vio.
  //  `__cuerpoPrioViejo` lo de antes)
  const cuerpo4 = !viejo4('__cuerpoPrioViejo');
  const prio = (p: Pick) => (p.tipo === 'suelo' ? 5 : p.tipo === 'monstruo' ? 4 : p.tipo === 'npc' ? 3 : p.tipo === 'portal' ? 2.5 : p.tipo === 'objeto' ? (cuerpo4 && (p.ref as ObjZ)?.tag === 'cadaver' ? 2.4 : 2) : 1);
  // (dos PNJ encimados, el que camina pasando delante del que trabaja: gana aquel cuyo cuerpo queda más cerca del cursor, y
  // solo si están casi parejos el de delante. Antes el de delante se robaba el clic aunque se apuntara al de atrás.
  // `__pickPnjViejo` lo de antes)
  const cerca = (p: Pick) => Math.abs(E.x - (p.x0 + p.x1) / 2) + 0.35 * Math.abs(E.y - (p.y0 * 0.45 + p.y1 * 0.55));
  const pnjPar = !(window as any).__pickPnjViejo;
  for (const p of picks) if (E.x >= p.x0 && E.x <= p.x1 && E.y >= p.y0 && E.y <= p.y1) {
    if (!best || prio(p) > prio(best)) { best = p; continue; }
    if (prio(p) !== prio(best)) continue;
    if (pnjPar && p.tipo === 'npc' && best.tipo === 'npc') { const dc = cerca(p) - cerca(best); if (dc < -5 || (Math.abs(dc) <= 5 && p.prof > best.prof)) best = p; }
    else if (p.prof > best.prof) best = p;
  }
  return best;
}
/** Flecha de pixel (9 x 9): verde con canto oscuro, la punta encendida. */
function flechaMejora(x: number, y: number) {
  const F = ['....#....', '...#o#...', '..#ooo#..', '.#ooooo#.', '#ooooooo#', '###ooo###', '..#ooo#..', '..#ooo#..', '..#####..'];
  for (let j = 0; j < F.length; j++) for (let i = 0; i < 9; i++) { const c = F[j][i]; if (c === '.') continue; ctx.fillStyle = c === '#' ? '#0c1a08' : j <= 3 ? '#c8ffa8' : i === 3 || j === 4 ? '#7ae860' : '#38b030'; ctx.fillRect(x + i, y + j, 1, 1); }
  (window as any).__marcasMejora = ((window as any).__marcasMejora ?? 0) + 1;
}
let grupoBotinHasta = 0;
function etiquetasBotin(jj: Juego) {
  (window as any).__marcasMejora = 0;
  if ((m3.M?.gracia?.k ?? 0) > 0.02) return; // (con la cámara metida en el golpe de gracia los letreros no caerían en su sitio)
  // nombres del botín en el piso (siempre los cercanos; con Alt todos)
  const h = jj.heroe;
  const usadas: [number, number, number, number][] = [];
  // (11 dic 2026, revisión jugando: al morir un grupo las etiquetas subían en una columna sobre el sitio, encima del héroe, en el
  //  orden en que caían. Ahora, como en Diablo 2, se reparten alrededor de donde cayó cada cosa sin encimarse: lo de más rareza
  //  primero y más cerca de su sitio, nunca encima del cuerpo del héroe ni de la interfaz (botones, minimapa, misión, orbes,
  //  cinturón, la placa del jefe) ni fuera de la pantalla; el nombre largo se corta con «…»; lo que no entra cerca de su sitio se
  //  junta en «+N objetos», que se toca y despliega todo por 8 s. En el táctil cada etiqueta mide 44 pt de alto para el dedo.
  //  `__etiquetasViejas` lo de antes)
  const nuevo = !(window as any).__etiquetasViejas, tact = nuevo && E.tactil, ahora = performance.now();
  const tam = tact ? 14 : 12, hh = tact ? Math.max(18, Math.ceil(44 / Math.max(0.1, ESCALA))) : 16, minW = tact ? Math.ceil(44 / Math.max(0.1, ESCALA)) : 0;
  ctx.font = `${tam}px Alegreya, Georgia, serif`;
  const RANGO: Record<string, number> = { gris: 0, normal: 1, magico: 2, raro: 3, conjunto: 4, unico: 5, legendario: 6 };
  const rango = (s: typeof jj.suelo[number]) => (s.oro ? 0.5 : RANGO[s.o!.rareza] ?? 1);
  const lista = jj.suelo.filter((s) => E.alt || dist(s.x, s.y, h.x, h.y) < 9).sort(nuevo ? (a, b) => rango(b) - rango(a) || dist(a.x, a.y, h.x, h.y) - dist(b.x, b.y, h.x, h.y) : (a, b) => a.y + a.x - b.y - b.x);
  const fijas: [number, number, number, number][] = [];
  if (nuevo) { const [hx, hy0] = aPantUI(h.x, h.y), hy = hy0 - 28 * (ZM - 1), k = ZM; fijas.push([hx - 15 * k, hy - 88 * k, 30 * k, 88 * k]);
    if (tact) for (const q of ((window as any).__toques || []) as { r: [number, number, number, number] }[]) fijas.push([q.r[0] - 3, q.r[1] - 3, q.r[2] + 6, q.r[3] + 6]);
    if (tact) fijas.push([W / 2 - 150, 0, 300, 62]); // (la placa del enemigo y la del jefe)
  }
  const arr = tact ? 70 : 2, aba = nuevo ? (tact ? H - 112 : H - ALTO_HUD - 4) : H; // (en el táctil: la franja de la misión y los botones de arriba, el cinturón y los orbes de abajo)
  const pisa = (x: number, y: number, w: number) => (nuevo && (x < 2 || x + w > W - 2 || y < arr || y + hh > aba)) || usadas.some(([a, b, c, d]) => x < a + c + 2 && x + w + 2 > a && y < b + d + 1 && y + hh + 1 > b) || fijas.some(([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + hh > b);
  const desplegado = ahora < grupoBotinHasta, lim = tact ? 3.1 * (hh + 2) : 7 * (hh + 2), maxW = tact ? 220 : 300;
  const corta = (t: string) => { if (!nuevo || ctx.measureText(t).width <= maxW) return t; let u = t; while (u.length > 4 && ctx.measureText(u + '…').width > maxW) u = u.slice(0, -1); return u.trimEnd() + '…'; };
  let grupo: { n: number; x: number; y: number } | null = null;
  for (const s of lista) {
    const [px, py0] = aPantUI(s.x, s.y), py = py0 - 28 * (ZM - 1);
    const txt = corta(s.oro ? `${s.oro} ${T('de oro', 'gold')}` : TT(nombreVisto(s.o!)));
    // mejora para este héroe y la puede llevar ya: una flechita verde a la izquierda del nombre (nada más: no guía)
    const mej = !s.oro && s.o!.tipo === 'equipo' && !(window as any).__sinMarcaMejora ? mejoraCacheada(h.d, s.o!) : null;
    const marca = !!mej && mej.puede && mej.veredicto > 0;
    const w = Math.max(minW, ctx.measureText(txt).width + 10 + (marca ? 13 : 0));
    let x = px - w / 2, y = py - 28 - (nuevo && m3.M && !(window as any).__oroViejo ? (tact ? 17 : s.oro ? 8 : 0) : 0); // (en el 3D el letrero va por encima de lo que cayó: en el teléfono tapaba justo las monedas)
    if (!nuevo) { for (let k = 0; k < 40 && pisa(x, y, w); k++) y -= hh + 1; }
    else if (pisa(x, y, w)) {
      // el hueco libre más cercano al sitio: arriba y abajo de a un renglón, a los lados de a media etiqueta
      let mejor: [number, number] | null = null, md = 1e9;
      for (let f = -7; f <= 7; f++) for (let c = -5; c <= 5; c++) {
        const xa = x + c * (w / 2 + 3), ya = y + f * (hh + 2), d = Math.hypot(c * (w / 2 + 3), f * (hh + 2) * 1.2);
        if (d < md && !pisa(xa, ya, w)) { md = d; mejor = [xa, ya]; }
      }
      // lo que no entra cerca (y no es único, legendario ni de conjunto) se junta en «+N objetos»
      if (!mejor || (md > lim && !desplegado && rango(s) < 4)) { if (grupo) grupo.n++; else grupo = { n: 1, x: px, y: py - 28 }; continue; }
      [x, y] = mejor;
    }
    usadas.push([x, y, w, hh]);
    const encima = E.x >= x && E.x <= x + w && E.y >= y && E.y <= y + hh;
    const vh = tact ? Math.min(hh, Math.round(tam * 1.6)) : hh, vy = y + (hh - vh) / 2; // (en el táctil la placa se ve de su alto y el toque es de 44 pt)
    ctx.fillStyle = encima ? 'rgba(40,40,80,0.85)' : 'rgba(0,0,0,0.7)'; ctx.fillRect(x, vy, w, vh);
    texto(txt, x + w / 2 + (marca ? 6.5 : 0), vy + vh / 2 + tam * 0.36, { alin: 'center', tam, color: s.oro ? '#e8c050' : colorObj(s.o!) });
    if (marca) flechaMejora(Math.round(x + 4), Math.round(vy + vh / 2 - 4.5 + (Math.sin(performance.now() / 260) > 0.3 ? -1 : 0)));
    picks.push({ tipo: 'suelo', ref: s, x0: x, y0: y, x1: x + w, y1: y + hh, prof: 1e9 });
  }
  (window as any).__etiquetasGrupo = null;
  if (grupo) {
    const txt = `+${grupo.n} ${grupo.n === 1 ? T('objeto', 'item') : T('objetos', 'items')}`, w = Math.max(minW, ctx.measureText(txt).width + 14);
    let mejor: [number, number] | null = null, md = 1e9;
    for (let f = -10; f <= 10; f++) for (let c = -9; c <= 9; c++) { const xa = grupo.x - w / 2 + c * (w / 2 + 3), ya = grupo.y + f * (hh + 2), d = Math.hypot(c * (w / 2 + 3), f * (hh + 2) * 1.2); if (d < md && !pisa(xa, ya, w)) { md = d; mejor = [xa, ya]; } }
    if (mejor) { const [x, y] = mejor; usadas.push([x, y, w, hh]); const vh = tact ? Math.min(hh, Math.round(tam * 1.6)) : hh, vy = y + (hh - vh) / 2, encima = E.x >= x && E.x <= x + w && E.y >= y && E.y <= y + hh;
      ctx.fillStyle = encima ? 'rgba(60,40,20,0.9)' : 'rgba(20,12,6,0.82)'; ctx.fillRect(x, vy, w, vh); ctx.strokeStyle = 'rgba(200,160,90,0.7)'; ctx.strokeRect(x + 0.5, vy + 0.5, w - 1, vh - 1);
      texto(txt, x + w / 2, vy + vh / 2 + tam * 0.36, { alin: 'center', tam, color: '#e8d4a0' });
      (window as any).__etiquetasGrupo = [Math.round(x), Math.round(y), Math.round(w), hh, grupo.n];
      if (encima && E.clicIzq) { E.clicIzq = false; grupoBotinHasta = ahora + 8000; } }
  }
  (window as any).__etiquetasVistas = usadas.map((r) => r.map((v) => Math.round(v)));
}

function controlar(jj: Juego, dt: number) {
  const h = jj.heroe, pano = panoramicaActiva() && !(window as any).__panoToca;
  // teclas
  if (pulso('i')) alternar('inv', 'der');
  if (pulso('c')) alternar('pers', 'izq');
  if (pulso('t') || pulso('s') && false) alternar('habs', 'der');
  if (pulso('q')) alternar('misiones', 'izq');
  if (pulso('j')) { cerrarPaneles(); alternarLibro(h.d); }
  if (pulso('k')) alternar('codice', 'izq');
  if (pulso('Tab') || pulso('m')) ui.mapa = !ui.mapa;
  if (pulso('r')) h.correr = !h.correr;
  if (hudForja()) teclasRegistro();
  if (pulso('z')) cambiarAgresivo(jj);
  if (pulso('w')) cambiarArmas(jj);
  if (pulso('b')) abrirPortal(jj);
  for (let i = 1; i <= 4; i++) if (pulso(String(i))) usarPocion(jj, i - 1);
  // cada atajo con la tecla que lleva escrita en el panel (5 a 9, 0 y F7 a F10); con la elección abierta la tecla pone el poder ahí
  if (ui.der !== 'elegirHab') for (let k = 0; k < 10; k++) if (pulso(teclaAtajo(k))) { const id = h.d.atajos[k]; if (id) { h.d.der = id; recalc(jj); Sonido.efecto('click'); } }
  if (pulso('Escape') && !pano) { // (con la cámara subiendo a la cima, Esc solo la corta)
    if (h.muerto) { revivir(jj); return; }
    cancelarId();
    if (ui.izq || ui.der || ui.mapa || ui.confirmar) { cerrarPaneles(); ui.confirmar = null; } else ui.izq = 'menu';
  }
  // (héroe vivo: primero cae, calla el mundo y habla la Marca; recién después se despierta con un clic. Esc despierta ya)
  if (h.muerto) { if (E.clicIzq && tEstado > esperaMuerte()) revivir(jj); return; }
  if (caido(jj) !== null) { if (ui.izq !== 'menu' && (ui.izq || ui.der || ui.mapa)) cerrarPaneles(); return; } // («Levántate»: mientras lo levantan no obedece, y nada lo tapa)
  curarEnTiempo(jj, dt);
  // lo que abrió un NPC o un objeto se cierra solo si te alejas más de 4 casillas
  { const o = (ui as any).origen as [number, number] | null; if (o && (ui.izq || ui.der) && dist(h.x, h.y, o[0], o[1]) > 4.5) cerrarPaneles(); else if (o && !ui.izq && !ui.der) (ui as any).origen = null; }
  if (ui.izq === 'cofre' && dist(h.x, h.y, (ui as any).cofreX ?? h.x, (ui as any).cofreY ?? h.y) > 4) ui.izq = null;
  if (ui.izq !== 'cofre' && (ui as any).baul) { (ui as any).baul.v = 'cerrado'; (ui as any).baul = null; Sonido.efecto('puerta', { vol: 0.5 }); }
  // (25 dic 2026) con la cámara subiendo sola a la cima de un monumento no se toca el mundo: el clic que la corta mandaba además al héroe a caminar hacia lo que quedaba bajo el cursor
  // allá arriba, y los nombres de lo que pasaba por debajo iban saltando. `__panoToca` lo de antes
  pickEncima = ui.sobreUI || pano ? null : encimaDe();
  // (pueblo vivo: el que camina se para mientras tengas el puntero encima, así no se escapa del clic)
  for (const n of [...jj.npcs, ...(((jj as any).vecinos3d ?? []) as Npc[])]) (n as any).encima = pickEncima?.tipo === 'npc' && pickEncima.ref === n;
  if (pano) { if (!ui.sobreUI) { E.clicIzq = false; E.clicDer = false; } return; }
  const [mx, my] = aMundo(E.x / ZM, E.y / ZM);
  // (objetos de Diablo 2) apuntando un frasco: el clic en el mundo lo tira
  if (controlTiro(jj, mx, my, ui.sobreUI, E.clicIzq, E.clicDer, pulso('Escape'))) { E.clicIzq = false; E.clicDer = false; return; }
  // soltar lo que tengo en la mano al piso
  // soltar un arrastre fuera de los paneles no hace nada (ni camina ni tira el objeto al piso)
  if ((ui as any).clicSoltar && E.clicIzq) E.clicIzq = false;
  if (E.clicIzq && ui.mano && !ui.sobreUI) { jj.suelo.push({ o: ui.mano, oro: 0, x: h.x + 0.6, y: h.y + 0.6, t: 0, id: Date.now(), botado: true }); ui.mano = null; E.clicIzq = false; return; }
  // el colchón: lo que se pidió durante la animación sale apenas termina (y espera un poquito más por si acaso)
  if (colchon && !h.muerto) {
    if (!ocupado(jj)) {
      const c = colchon; c.t -= dt;
      if (usarHabilidad(jj, h.d[c.lado], c.x, c.y, c.obj && !c.obj.muerto ? c.obj : null, true) || c.t <= 0) colchon = null;
    }
  }
  if (!ui.sobreUI) {
    if (E.clicIzq && !E.shift) colchon = null;
    if (E.clicIzq) {
      mantenerT = 0; mantenerMonstruo = false;
      h.objetivo = null; (h as any).usarDer = false; (h as any).usarId = null; h.recoger = null; h.hablar = null; h.usar = null; (h as any).salida = null; (h as any).portal = false;
      // (los primeros 10 minutos: recién llegado, el umbral de vuelta no se toma: el toque es suelo. `__umbralViejo`)
      const p = pickEncima?.tipo === 'salida' && umbralQuieto(jj) ? null : pickEncima;
      (h as any).toco3 = [(((h as any).toco3 as [number, string] | undefined)?.[0] ?? 0) + 1, p?.tipo ?? 'piso']; // (qué tocó: a alguien, un cofre o una salida al lado de un banco nunca es para sentarse, sentarse3d.ts)
      // Shift + clic: atacar en el sitio hacia el cursor, sin caminar
      if (E.shift) { h.camino = null; h.destino = null; enSitio(jj, 'izq', mx, my, p?.tipo === 'monstruo' ? p.ref as Monstruo : null, true); }
      else if (p?.tipo === 'monstruo') { h.objetivo = p.ref as Monstruo; mantenerMonstruo = true; }
      else if (p?.tipo === 'npc') h.hablar = p.ref as Npc;
      else if (p?.tipo === 'suelo') h.recoger = p.ref as Suelo;
      else if (p?.tipo === 'objeto') h.usar = p.ref as ObjZ;
      // una puerta sellada por la historia avisa en el acto y el héroe no camina hasta ella (antes caminaba hasta el pie de la
      // fachada, quedaba metido bajo la catedral y nada le decía qué faltaba). `__puertaVieja` lo de antes
      else if (p?.tipo === 'salida' && (p.ref as Salida).sello && estadoMision(h.d, (p.ref as Salida).sello!) === 0 && !(window as any).__puertaVieja) { h.camino = null; h.destino = null; msg(jj, ['La puerta está sellada. Habla con Maestre Odrán, en el Refugio: él sabe cómo abrirla.', 'The door is sealed. Speak with Master Odran at the Refuge: he knows how to open it.']); Sonido.efecto('cerrado', { vol: 0.6 }); }
      else if (p?.tipo === 'salida') (h as any).salida = p.ref as Salida;
      else if (p?.tipo === 'portal') (h as any).portal = true;
      else if (!palancaMueve()) caminarA(jj, mx, my); // (con el pulgar en la palanca, un toque al suelo de la otra mano no lo desvía)
      if (h.recoger || h.usar || h.hablar || (h as any).salida || (h as any).portal) { const r = h.recoger ?? h.usar ?? h.hablar ?? (h as any).salida; if ((h as any).portal) { const pp = jj.zona.tipo === 'pueblo' ? jj.zona.entradas.portal : [jj.portal!.x, jj.portal!.y]; caminarA(jj, pp[0], pp[1]); } else if ((h as any).salida) { const [sx, sy] = puntoSalida(jj.zona, (h as any).salida); caminarA(jj, sx, sy); } else if (h.hablar && !(window as any).__hablarEncimaViejo) { const pp = puntoHablar(jj, h.hablar); (h as any).hablarEn = pp; caminarA(jj, pp[0], pp[1]); } else caminarA(jj, (r.x ?? r.cx + 0.5), (r.y ?? r.cy + 0.5)); }
    } else if (E.izq && !presaEnMenu && !h.objetivo && !h.recoger && !h.usar && !h.hablar && !(h as any).salida) {
      mantenerT += dt;
      const bajoCursor = pickEncima?.tipo === 'monstruo' ? pickEncima.ref as Monstruo : null;
      if (E.shift) enSitio(jj, 'izq', mx, my, bajoCursor, false);
      // sostener sobre un monstruo encadena golpes: si el primero cae, sigue con el que esté bajo el cursor
      else if (mantenerMonstruo && bajoCursor) h.objetivo = bajoCursor;
      else if (mantenerT > 0.12 && !palancaMueve()) { mantenerT = 0; caminarA(jj, mx, my); }
    }
    // botón derecho: la habilidad derecha (o el ataque básico) en el sitio hacia el cursor, sin caminar
    // (un clic muy rápido puede bajar y subir en el mismo cuadro: el clic cuenta igual)
    if ((E.der && !presaEnMenu) || E.clicDer) {
      derT -= dt;
      if (E.clicDer || derT <= 0) {
        derT = 0.05;
        const p = pickEncima;
        const obj = p?.tipo === 'monstruo' ? (p.ref as Monstruo) : null;
        // golpe cuerpo a cuerpo sobre un monstruo: camina hasta él y pega, igual que el izquierdo (Mayúscula: siempre en el sitio)
        const hbD = habilidadDe(h.d.der);
        const cuerpo = hbD.tipo === 'golpe' && !esDistancia(jj, hbD) && !(h.d.der === 'ataque' && h.c.distancia);
        if (obj && cuerpo && !E.shift) {
          if (E.clicDer || !h.objetivo || h.objetivo.muerto) { h.objetivo = obj; (h as any).usarDer = true; (h as any).usarId = null; h.recoger = null; h.hablar = null; h.usar = null; (h as any).salida = null; }
        } else if (!(cuerpo && !E.shift && !E.clicDer && h.objetivo && (h as any).usarDer)) {
          if (E.clicDer) { h.objetivo = null; (h as any).usarDer = false; (h as any).usarId = null; h.camino = null; h.destino = null; }
          enSitio(jj, 'der', obj ? obj.x : mx, obj ? obj.y : my, obj, E.clicDer);
        }
      }
    } else if (!h.objetivo) { (h as any).usarDer = false; (h as any).usarId = null; }
  }
  // agresivo: si está quieto, sin orden ni camino, le pega solo al enemigo más cercano dentro de su alcance (sin perseguir)
  if ((h.d as any).agresivo && !(ui as any).colaHab && !h.objetivo && !h.camino && !h.destino && !h.recoger && !h.usar && !h.hablar && !(h as any).salida && h.acc !== 'atacar' && h.acc !== 'lanzar' && jj.zona.tipo !== 'pueblo' && !E.izq && !E.der && !palancaMueve()) {
    const lejos = !!h.c.distancia, alc = lejos ? 9 : h.c.tipoArma === 'lanza' || h.c.tipoArma === 'alabarda' || h.c.tipoArma === 'guadana' ? 2.0 : 1.4;
    let best: Monstruo | null = null, bd = 1e9;
    for (const m of jj.monstruos) {
      if (m.muerto || m.dueno || m.estado === 'surgir' || (m as any).surgiendo > 0) continue;
      const d = dist(m.x, m.y, h.x, h.y); if (d > alc + m.radio || d >= bd) continue;
      if (lejos && !lineaLibre(jj.zona, h.x, h.y, m.x, m.y)) continue;
      bd = d; best = m;
    }
    if (best && !usarHabilidad(jj, h.d.izq, best.x, best.y, best)) usarHabilidad(jj, 'ataque', best.x, best.y, best);
    // nadie al alcance, pero a un aliado (Thor, una invocación) o a él mismo le están pegando a pocos pasos: va a
    // defenderlo. No sale a buscar pelea: solo responde a quien ya está peleando con los suyos, a 4 casillas o menos
    if (!best && !lejos) {
      for (const m of jj.monstruos) {
        const o = (m as any).objetivo as (Monstruo & { dueno?: unknown }) | null;
        if (m.muerto || m.dueno || m.estado === 'surgir' || (m as any).surgiendo > 0 || !o || ((o as unknown) !== h && !o.dueno) || o.muerto) continue;
        const d = dist(m.x, m.y, h.x, h.y); if (d > 4 || d >= bd) continue;
        if (dist(m.x, m.y, o.x, o.y) > m.radio + (o.radio ?? 0.4) + 1.3) continue;
        bd = d; best = m;
      }
      if (best) h.objetivo = best;
    }
  }
  // táctil: un botón de habilidad (Golpe, Poder o un atajo del arco) sobre el enemigo más cercano. Cuerpo a cuerpo lo
  // persigue y le pega; si no hay nadie cerca, la habilidad sale igual hacia donde mira (antes no pasaba nada y el botón
  // parecía roto). Si no se puede usar, lo dice
  const tactil = (id: string, der: boolean, porId: boolean) => {
    const hb = habilidadDe(id);
    if (jj.zona.tipo === 'pueblo' && hb.tipo !== 'aura' && hb.tipo !== 'pasiva') { msg(jj, ['Aquí no peleo: es tierra de paz.', 'No fighting here: this is safe ground.'], '#c0b090'); return; }
    if (id !== 'ataque' && nivelHab(h.d, id, h.c) <= 0) { msg(jj, E.tactil && !viejo3('__pistasTecladoViejas') ? ['Todavía no aprendí ese poder. Abre Habilidades.', 'I have not learned that skill yet. Open Skills.'] : ['Todavía no aprendí ese poder. Abre Habilidades (H).', 'I have not learned that skill yet. Open Skills (H).'], '#c0b090'); return; }
    // el blanco: hasta 13 casillas (lo que entra en pantalla), prefiriendo al que el héroe tiene delante (hacia donde
    // camina o mira) y al último que eligió; antes era solo el más cercano a 10 y más lejos el poder salía recto
    let best = elegirBlanco(jj); // (la cuenta vive en mundo3d/puntero_blanco.ts: la misma que enseña la marca de brasa)
    (h as any).blancoTactil = best ?? undefined;
    const melee = hb.tipo === 'golpe' && !(id === 'ataque' && h.c.distancia);
    // (caminando con la palanca, el golpe es para el que está cerca: a más de 4 casillas no se va a perseguirlo, pega al frente y sigue)
    const corto = palancaMueve() && !!best && dist(best.x, best.y, h.x, h.y) > 4 + best.radio; if (corto && melee) best = null;
    if (best && melee) { h.objetivo = best; (h as any).usarDer = der; (h as any).usarId = porId ? id : null; (h as any).alcanceUsar = undefined; return; }
    // los poderes que salen del propio héroe (descargas, gritos, maldiciones a su alrededor): si el enemigo está fuera
    // de su radio, el héroe se le acerca y lo suelta al llegar (antes salía en el lugar y no tocaba a nadie)
    const propio = hb.tipo === 'nova' || hb.tipo === 'grito' || ((hb.tipo === 'maldicion' || hb.tipo === 'area') && (hb as any).enHeroe);
    if (best && propio) {
      const r = (hb.radio ?? 4) * 0.8;
      if (dist(best.x, best.y, h.x, h.y) > r + best.radio && !corto) { h.objetivo = best; (h as any).usarDer = der; (h as any).usarId = id; (h as any).alcanceUsar = r; return; }
    }
    const [vx, vy] = DIR_VEC[h.dir] ?? [0.7, 0.7];
    const tx = best ? best.x : h.x + vx * 3, ty = best ? best.y : h.y + vy * 3;
    usarHabilidad(jj, id, tx, ty, best, !best && melee);
  };
  // un toque en un poder nunca se pierde: si el héroe está a mitad de un golpe o de un lanzamiento (en Agresivo, casi
  // siempre), el pedido queda en espera hasta 1.2 s y sale apenas termina; el poder pedido manda sobre el golpe automático
  const enGolpe = () => h.acc === 'atacar' || h.acc === 'lanzar' || !!h.salto;
  // (héroe vivo: el golpe normal también se encola, con una ventana corta: lo que le falta al golpe y 0,3 s más. Antes, a mitad de un tiro de arco o sin nadie
  // cerca, el toque se perdía. `__colaGolpeVieja` lo de antes)
  const golpeEnCola = (id: string) => id !== 'ataque' || !(window as any).__colaGolpeVieja;
  const pedir = (id: string, der: boolean, porId: boolean) => { if (enGolpe() && golpeEnCola(id) && !(window as any).__sinCola) { (ui as any).colaHab = { id, der, porId, t: jj.t, ventana: id === 'ataque' ? Math.max(0, h.dur - h.t) + 0.3 : 1.2 }; if (id !== 'ataque' || !h.objetivo) h.objetivo = null; } else { (ui as any).colaHab = null; tactil(id, der, porId); } };
  if ((ui as any).tactilHabId) { const id = (ui as any).tactilHabId as string; (ui as any).tactilHabId = null; pedir(id, false, true); }
  if ((ui as any).tactilHab) { const lado = (ui as any).tactilHab as 'izq' | 'der'; (ui as any).tactilHab = null; pedir(h.d[lado], lado === 'der', lado === 'der'); }
  { const q = (ui as any).colaHab as { id: string; der: boolean; porId: boolean; t: number; ventana?: number } | null;
    if (q) { if (jj.t - q.t > (q.ventana ?? 1.2) || h.muerto) (ui as any).colaHab = null; else if (!enGolpe()) { (ui as any).colaHab = null; h.objetivo = null; tactil(q.id, q.der, true); } } }
  // perseguir y atacar
  if (h.objetivo) {
    const m = h.objetivo;
    if (m.muerto || m.estado === 'surgir') { h.objetivo = null; }
    else {
      const id = (h as any).usarId ?? ((h as any).usarDer ? h.d.der : h.d.izq);
      const hb = habilidadDe(id);
      const dd = dist(h.x, h.y, m.x, m.y);
      const lejos = esDistancia(jj, hb) || (id === 'ataque' && h.c.distancia);
      const alcance = (h as any).alcanceUsar !== undefined && (h as any).usarId === id ? (h as any).alcanceUsar + m.radio : lejos ? 9 : (h.c.tipoArma === 'lanza' || h.c.tipoArma === 'alabarda' || h.c.tipoArma === 'guadana' ? 2.0 : 1.4) + m.radio;
      if (dd <= alcance) { h.camino = null; if (h.acc !== 'atacar' && h.acc !== 'lanzar') { const salio = usarHabilidad(jj, id, m.x, m.y, m); if ((h as any).alcanceUsar !== undefined) { if (salio || h.mana < costoMana(jj, hb)) { h.objetivo = null; (h as any).alcanceUsar = undefined; (h as any).usarId = null; } } } if (!E.izq && !E.der && h.acc !== 'atacar' && h.acc !== 'lanzar') h.objetivo = null; }
      else if (h.acc !== 'atacar' && h.acc !== 'lanzar') { (h as any).repath = ((h as any).repath ?? 0) - dt; if (!h.camino || (h as any).repath <= 0) { (h as any).repath = 0.3; caminarA(jj, m.x, m.y); } }
    }
  }
  // (24 dic, la cadena de golpes: ¿ya se sabe que después de este golpe viene otro? Solo para el dibujo: con eso el envión se engancha con el que sigue, render/heroe_vuelo.ts)
  { const q = (ui as any).colaHab as { id: string } | null, act = h.habActual ?? 'ataque', pide = (h as any).usarId ?? ((h as any).usarDer ? h.d.der : h.d.izq), alc = (h.c.tipoArma === 'lanza' || h.c.tipoArma === 'alabarda' || h.c.tipoArma === 'guadana' ? 2.0 : 1.4) + 0.2;
    (h as any).sigueGolpe = h.acc === 'atacar' && (q ? q.id === act : !!h.objetivo && !h.objetivo.muerto && (E.izq || E.der) ? pide === act : !!(h.d as any).agresivo && jj.monstruos.some((m) => !m.muerto && !m.dueno && m.estado !== 'surgir' && dist(m.x, m.y, h.x, h.y) < alc + m.radio)); }
  // llegar a cosas
  const llega = (x: number, y: number, r = 1.6) => dist(h.x, h.y, x, y) <= r;
  if (h.recoger && llega(h.recoger.x, h.recoger.y, 1.3)) { recogerSuelo(jj, h.recoger); h.recoger = null; h.camino = null; pista('botin', E.tactil ? ['Toca la bolsa, arriba a la derecha, para ver tu inventario. Toca dos veces un objeto para ponértelo.', 'Tap the bag, top right, to see your inventory. Double tap an item to equip it.'] : ['Pulsa I para ver tu inventario. Clic derecho sobre un objeto para ponértelo.', 'Press I for your inventory. Right click an item to equip it.']); }
  // (el teléfono en pelea, 19 dic 2026: el héroe se paraba encima de la gente al hablar. Camina hasta un paso antes (1,5 casillas, del lado
  //  de donde viene) y al llegar se para del todo, sin el resto de la marcha. `__hablarEncimaViejo` lo de antes)
  if (h.hablar && ((window as any).__hablarEncimaViejo ? llega(h.hablar.x, h.hablar.y, 2) : listoHablar(h, h.hablar))) { hablarCon(jj, h.hablar.npc); h.hablar = null; h.camino = null; (h as any).hablarEn = null; if (!(window as any).__hablarEncimaViejo) { h.destino = null; if (h.acc === 'caminar' || h.acc === 'correr') h.acc = 'quieto'; } }
  if (ACTO3D) copiaTrasBaul(ui.izq === 'cofre', IDI === 1, () => estado === 'juego' && !ui.izq && !ui.der && !ui.mapa && !ui.confirmar && !llegando3d() && !cerrando3d());
  // (pueblo vivo: el que te habla, te vende o te cura deja lo suyo y te mira mientras tengas su panel abierto)
  for (const n of [...jj.npcs, ...(((jj as any).vecinos3d ?? []) as Npc[])]) n.hablando = ui.npc === n.npc && !!(ui.izq || ui.der);
  if (h.usar && llega(h.usar.cx + 0.5, h.usar.cy + 0.5, 2.2 + Math.max(h.usar.hw, h.usar.hh) / 2)) { usarObjeto(jj, h.usar); h.usar = null; h.camino = null; }
  // puertas selladas por la historia: la variante del objeto sigue a la misión y no se puede pasar antes
  sellosHistoria(jj);
  // a una salida elegida (clic o toque) se entra al llegar a su umbral; a una puerta, al llegar a ella
  // la puerta de una obra (la catedral, los monumentos) queda metida en la huella que bloquea: a veces lo más cerca que se llega
  // queda a 3 o 4 casillas y el héroe se quedaba parado delante sin entrar (en a5_rio, a6_barrio2 y otros). Si ya no tiene
  // camino por delante y quedó a 6,5 o menos de la puerta, llegó. `__puertaVieja` lo de antes
  if ((h as any).salida && (() => { const s = (h as any).salida as Salida, [sx, sy] = puntoSalida(jj.zona, s); return llega(sx, sy, s.obj ? 2.5 : 1.2) || (!!s.obj && !(window as any).__puertaVieja && !(h.camino && h.camino.length) && h.acc !== 'atacar' && h.acc !== 'lanzar' && llega(sx, sy, 6.5)); })()) {
    const s = (h as any).salida as Salida; (h as any).salida = null;
    if (s.sello && estadoMision(h.d, s.sello) === 0) msg(jj, ['La puerta está sellada. Habla con Maestre Odrán, en el Refugio: él sabe cómo abrirla.', 'The door is sealed. Speak with Master Odran at the Refuge: he knows how to open it.']);
    else zonaPendiente = { id: s.destino, entrada: s.entrada };
  }
  if ((h as any).portal) {
    const pp = jj.zona.tipo === 'pueblo' ? jj.zona.entradas.portal : jj.portal ? [jj.portal.x, jj.portal.y] : null;
    if (pp && llega(pp[0], pp[1], 2)) { (h as any).portal = false; if (jj.zona.tipo === 'pueblo' && jj.portal) { zonaPendiente = { id: (jj as any).portalZona, entrada: '__portal' }; } else zonaPendiente = { id: PUEBLO_DE[jj.zona.acto], entrada: 'portal' }; }
  }
  // (acto 1 en 3D) las bocas de los mapas dibujados se cruzan caminando: escaleras, cuevas y puertas (`pisa`). Las cuerdas y los sellos, solo con clic
  if (!zonaPendiente && !umbralQuieto(jj)) for (const s of jj.zona.salidas) if ((s as any).pisa && s.obj && !(s.sello && estadoMision(h.d, s.sello) === 0) && dist(h.x, h.y, s.cx + 0.5, s.cy + 0.5) < 1.05 && (h.camino || h.acc === 'correr' || h.acc === 'caminar')) { zonaPendiente = { id: s.destino, entrada: s.entrada }; (h as any).salida = null; break; }
  // salidas por caminar encima (bordes de exteriores)
  // sin elegirla: solo si caminas hasta el borde mismo, por el centro del umbral (antes bastaba rozarla a 1.6 casillas)
  if (!zonaPendiente && jj.zona.tipo !== 'mazmorra') for (const s of jj.zona.salidas) if (!s.obj && dist(h.x, h.y, s.cx + 0.5, s.cy + 0.5) < 0.85 && (h.camino || h.acc === 'correr' || h.acc === 'caminar')) { zonaPendiente = { id: s.destino, entrada: s.entrada }; break; }
  // (los mapas dibujados del acto 1 en 3D: las bocas se cruzan caminando, también bajo tierra)
  if (!zonaPendiente) for (const s of jj.zona.salidas) if ((s as any).pisa && dist(h.x, h.y, s.cx + 0.5, s.cy + 0.5) < 1.5 && (h.camino || h.acc === 'correr' || h.acc === 'caminar')) { if (s.sello && estadoMision(h.d, s.sello) === 0) continue; zonaPendiente = { id: s.destino, entrada: s.entrada }; break; }
}
function revivir(jj: Juego) {
  const h = jj.heroe;
  // una sola vida: la Marca se apaga. El héroe queda en la vigilia con su carta apagada (no revive, no se borra)
  if (esExtremo(h.d)) { apagarMarca(jj); jj.eventos.push({ tipo: 'salir' }); return; }
  // Pesadilla e Infierno: el cuerpo se queda donde cayó con todo lo puesto (cadaveres.ts)
  // caer en la Noche de Sangre no cuesta nada: ni el cuerpo, ni oro, ni experiencia (guion_noche.ts)
  const sinCosto = !!(jj as any).sinCosto && jj.zona.id === 'a1_paramo'; (jj as any).sinCosto = false;
  const enCuerpo = sinCosto ? false : dejarCadaverDe(jj);
  h.muerto = false; h.vida = h.vidaMax; h.mana = h.c.manaMax; h.acc = 'quieto';
  // en Normal morir cuesta el 10 % del oro, como siempre. En Pesadilla y en Infierno cuesta más oro y parte de la experiencia del
  // nivel (nunca se baja de nivel), para que la muerte pese donde el jugador ya sabe jugar. `__muerteBarata` lo de antes
  const dif = (window as any).__muerteBarata ? 0 : Math.max(0, Math.min(2, h.d.dificultad | 0));
  const perdido = sinCosto ? 0 : Math.floor(h.d.oro * [0.1, 0.2, 0.3][dif]); h.d.oro -= perdido;
  let xpMenos = 0;
  if (dif > 0 && !sinCosto) { const piso = xpPara(h.d.nivel), tramo = xpPara(h.d.nivel + 1) - piso; xpMenos = Math.min(Math.max(0, h.d.xp - piso), Math.round(tramo * [0, 0.05, 0.1][dif])); h.d.xp -= xpMenos; }
  // si lo mató el jefe de una zona que todavía le queda grande, que sepa que hay otro camino (una vez por zona)
  const jz = ZONAS[h.d.zona], vj: Set<string> = ((jj as any).avisoJefe ??= new Set());
  if (jz?.jefe && !vj.has(jz.id) && h.d.nivel < nivelEnDificultad(jz.nivel, h.d.dificultad) + 2 && jj.monstruos.some((m) => !m.muerto && m.def.id === jz.jefe && Math.hypot(m.x - h.x, m.y - h.y) < 16)) {
    vj.add(jz.id); setTimeout(() => msg(jj, jz.acto === 1 ? ['Odrán: «Eso de allá abajo te queda grande todavía. Junta fuerza en el Bosque y el Camposanto, y vuelve.»', 'Odran: "That thing down there is still too much for you. Gather strength in the Wood and the Churchyard, then come back."'] : ['La Marca arde bajo la piel: todavía no. Junta fuerza en otras tierras y vuelve.', 'The Mark burns under your skin: not yet. Gather strength in other lands and come back.'], '#d8c8a0'), 2500);
  }
  zonaPendiente = { id: PUEBLO_DE[ACTO3D ? Math.min(h.d.acto, actoDe(h.d)) /* (una tierra que se cerró no recibe a nadie) */ : h.d.acto], entrada: 'centro' };
  if (enCuerpo) setTimeout(() => msg(jj, ['Tu cuerpo quedó donde caíste, con todo lo que llevabas puesto. Ve a buscarlo: la calavera del mapa lo marca.', 'Your body lies where you fell, with everything you wore. Go and get it: the skull on the map marks it.'], '#e8dcc0'), 1200);
  if (sinCosto) { msg(jj, ['Despiertas junto al fuego. La luna no te quitó nada.', 'You wake by the fire. The moon took nothing from you.'], '#e0a090'); return; }
  msg(jj, xpMenos > 0 ? [`Despiertas junto al fuego. Perdiste ${perdido} de oro y ${xpMenos} de experiencia.`, `You wake by the fire. You lost ${perdido} gold and ${xpMenos} experience.`] : [`Despiertas junto al fuego. Perdiste ${perdido} de oro.`, `You wake by the fire. You lost ${perdido} gold.`], '#c08080');
}
function usarObjeto(jj: Juego, o: ObjZ) {
  (ui as any).origen = [o.cx + 0.5, o.cy + 0.5];
  const h = jj.heroe;
  if (o.tag === 'cadaver') { recuperarCadaver(jj, o.dato.c); return; }
  if (o.tag === 'tumba') {
    const n = NPCS[o.dato?.npc]; if (!n) return;
    msg(jj, [`Aquí descansa ${n.nombre[0]}. La piedra está tibia y la nieve no se le queda encima.`, `Here lies ${n.nombre[1]}. The stone is warm and the snow will not settle on it.`], '#c8b8a0'); Sonido.susurro();
    return;
  }
  if (o.tag === 'cofre') {
    if (o.v.startsWith('abiert') || o.v.startsWith('abriendo')) return;
    // (objetos de Diablo 2) los mejores cofres piden llave: sin llave avisa y no se abre
    if (!abrirConLlave(jj, o)) return;
    const deCasa = !!o.dato?.casa, escondido = !!o.dato?.escondido;
    o.v = o.v.endsWith('_y') ? 'abriendo_y' : 'abriendo'; o.tag = undefined; o.dato = { abre: jj.t }; // (el cofre se abre con SUS cuadros: antes un efecto 2D traía otro cofre encima, y al terminar volvía el del juego)
    setTimeout(() => { particulas(jj, o.cx + 0.5, o.cy + 0.5, 16, 'chispa', /maldito/.test(o.id) ? '#c080ff' : '#ffd870', 0.9, 14); }, 330);
    setTimeout(() => { particulas(jj, o.cx + 0.5, o.cy + 0.5, 8, 'chispa', '#fff0b0', 0.6, 18); }, 620);
    if (!(window as any).__cofre3?.(jj, o)) Sonido.efecto('cofre'); // (en el 3D cada cofre suena a lo que es: mundo3d/cofres3d.ts)
    // el cofre de una casa abandonada (una vez por casa y ciclo) y los escondidos lejos del camino pagan de verdad
    const llave = jj.zona.id + '|' + ((h.d as any).ciclo ?? 0), saqueadas: string[] = ((h.d as any).casas ??= []), premio = deCasa && !saqueadas.includes(llave);
    if (premio) {
      saqueadas.push(llave); const q = R(), nv = nivelEnDificultad(jj.zona.nivel, h.d.dificultad);
      setTimeout(() => { const ob = crearObjeto(nv, q < 0.22 ? 'legendario' : q < 0.62 ? 'unico' : 'raro'); if (ob) soltar(jj, o.cx + 0.5, o.cy + 1.6, [{ obj: ob }]); }, 700);
      msg(jj, ['Bajo las tablas, lo que alguien escondió antes de huir.', 'Under the boards, what someone hid before fleeing.'], '#ffd070');
    } else if (deCasa) msg(jj, ['Ya te llevaste lo que había aquí.', 'You already took what was here.'], '#a09080');
    const bueno = premio ? 3 : escondido ? 3 : /ornado|noble|sarcofago|gg/.test(o.id) ? 2 : 1;
    setTimeout(() => soltar(jj, o.cx + 0.5, o.cy + 1.2, botin(nivelEnDificultad(jj.zona.nivel, h.d.dificultad), bueno, h.c.hallazgo, h.c.oro_extra, h.d.clase)), 450);
    if (R() < 0.12) { // terror: el cofre era una trampa
      msg(jj, ['Del cofre sale un grito.', 'A scream comes from the chest.'], '#ff6060'); Sonido.susurro(); jj.sacudida = 0.4;
    }
  } else if (o.tag === 'mec3d') {
    (window as any).__toca3d?.(jj, o); // (los mapas dibujados del acto 1 en 3D: mundo3d/guion3d.ts)
  } else if (o.tag === 'volcar') {
    volcarBrasero(jj, o);
  } else if (o.tag === 'romper') {
    if (o.id === 'com_barril_explosivo') { o.v = 'reventado'; jj.areas.push({ x: o.cx + 0.5, y: o.cy + 0.5, radio: 2.5, dano: [5 + jj.zona.nivel * 3, 10 + jj.zona.nivel * 5], elem: 'fuego', t: 0, dur: 0.1, tick: 1, prox: 0, deHeroe: true, efecto: '', retraso: 0.4 }); efecto(jj, 'explosion_fuego', o.cx + 0.5, o.cy + 0.5, 0, 1.4); Sonido.efecto('explosion'); }
    else { o.v = 'rota'; Sonido.efecto('golpe_hueso'); particulas(jj, o.cx + 0.5, o.cy + 0.5, 10, 'chispa', '#8a7a60'); if (R() < 0.6) soltar(jj, o.cx + 0.5, o.cy + 0.5, botin(jj.zona.nivel, 0, h.c.hallazgo, h.c.oro_extra, h.d.clase)); }
    ruidoVida(jj, o.cx + 0.5, o.cy + 0.5, o.id === 'com_barril_explosivo' ? 13 : 8); // (lo que se rompe hace ruido: alguno va a mirar, juego/vida_monstruos.ts)
    o.tag = undefined; o.bloquea = false; jj.zona.bloq[o.cy * jj.zona.W + o.cx] = 0;
  } else if (o.tag === 'santuario') {
    if (o.v === 'gastado') return;
    o.v = 'gastado'; o.tag = undefined;
    Sonido.efecto('santuario');
    const tipos = [
      { m: ['Santuario de la Furia: más daño.', 'Fury Shrine: more damage.'], b: { dano_pct: 60 } },
      { m: ['Santuario de Piedra: más defensa.', 'Stone Shrine: more defense.'], b: { def_pct: 100 } },
      { m: ['Santuario del Ojo: hallazgo de objetos.', 'Eye Shrine: item find.'], b: { hallazgo: 100 } },
      { m: ['Santuario del Viento: más velocidad.', 'Wind Shrine: more speed.'], b: { vel_mover: 40, vel_ataque: 30 } },
      { m: ['Santuario de la Brasa: resistencias.', 'Ember Shrine: resistances.'], b: { res_todo: 40 } },
    ];
    if (R() < 0.15) { // santuario maldito
      msg(jj, ['El santuario estaba maldito. Algo despierta.', 'The shrine was cursed. Something awakens.'], '#ff6060');
      const pool = POBLACION[POBL_ZONA[jj.zona.id] ?? ''] ?? ['zombi'];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const x = h.x + Math.cos(a) * 4, y = h.y + Math.sin(a) * 4; if (!pasable(jj.zona, x, y)) continue; jj.eventos.push({ tipo: 'spawn', dato: { id: elegir(pool), x, y } }); }
      Sonido.susurro(); jj.sacudida = 0.5;
    } else if (R() < 0.25) { h.vida = h.vidaMax; h.mana = h.c.manaMax; msg(jj, ['Santuario de la Vigilia: te sientes entero.', 'Vigil Shrine: you feel whole.'], '#a0ffa0'); }
    else { const s = elegir(tipos); h.buffs['santuario'] = { t: 90, bonos: s.b as any, hab: 'santuario' }; recalc(jj); msg(jj, s.m as [string, string], '#a0c0ff'); }
  } else if (o.tag === 'pista' || o.tag === 'reliquia' || o.tag === 'altar') {
    const r = usarObjetoMision(jj, o);
    if (r && typeof r === 'object') { ui.dialogoTexto = TT(r.texto); ui.izq = 'pagina' as any; Object.assign(ui as any, { paginaN: r.n, paginaTotal: r.total, paginaTitulo: TT(r.titulo), paginaPanel: T('Pista', 'Clue'), paginaSub: undefined }); }
  } else if (o.tag === 'restos') {
    // los restos de una matanza: se leen en la misma página que las pistas, con el lugar donde pasó en vez del número
    const r = leerRestos(h.d, o);
    ui.dialogoTexto = TT(r.texto); ui.izq = 'pagina' as any;
    Object.assign(ui as any, { paginaPanel: T('Restos', 'Remains'), paginaTitulo: TT(r.titulo), paginaSub: TT(jj.zona.nombre) });
    Sonido.susurro();
  } else if (o.tag === 'huella') {
    // («La piedra boca abajo», juego/piedra.ts: se lee en la misma página que los restos)
    const r = leerHuella(jj, o);
    if (r) { ui.dialogoTexto = TT(r.texto); ui.izq = 'pagina' as any; Object.assign(ui as any, { paginaPanel: T('Huella', 'Trace'), paginaTitulo: TT(r.titulo), paginaSub: TT(jj.zona.nombre) }); Sonido.susurro(); guardar(); }
  } else if (o.tag === 'libro') {
    Object.assign(ui as any, { paginaPanel: undefined, paginaSub: undefined });
    const p = leerLibro(h.d, jj.zona.acto);
    ui.dialogoTexto = TT(p.texto); ui.izq = 'pagina' as any; Object.assign(ui as any, { paginaN: p.n, paginaTotal: p.total, paginaTitulo: TT(p.titulo) });
    Sonido.efecto('abrir'); Sonido.susurro(); o.tag = undefined;
  } else if (o.tag === 'pozo') {
    // (Rick, 20 nov 2026: "bebí pozo azul y no se me llenó el maná". Seco no decía nada y lleno tampoco: ahora avisa las dos cosas)
    const vida = o.id.includes('vida');
    if (o.v === 'seco') { msg(jj, ['Este pozo está seco.', 'This well is dry.'], '#a0a0a0'); return; }
    o.v = 'seco';
    const antes = vida ? h.vida : h.mana;
    if (vida) h.vida = h.vidaMax; else h.mana = h.c.manaMax;
    const gano = Math.round((vida ? h.vida : h.mana) - antes);
    msg(jj, vida ? [`Bebes del pozo: vida llena (+${gano}).`, `You drink from the well: life restored (+${gano}).`] : [`Bebes del pozo: maná lleno (+${gano}).`, `You drink from the well: mana restored (+${gano}).`], vida ? '#ff8080' : '#80a8ff');
    particulas(jj, h.x, h.y, 18, 'chispa', vida ? '#ff6060' : '#6090ff', 1.2, 30);
    Sonido.efecto('pocion');
  } else if (o.tag === 'baul') {
    if (o.id === 'cofre_gg' && !o.v.startsWith('abiert')) { o.v = 'abriendo'; o.dato = { abre: jj.t }; (ui as any).baul = o; }
    ui.izq = 'cofre'; ui.der = 'inv'; (ui as any).cofreX = o.cx; (ui as any).cofreY = o.cy; Sonido.efecto('abrir');
  } else if (o.id === 'com_piedra_viaje') {
    if (!h.d.viajes.includes(jj.zona.id)) { h.d.viajes.push(jj.zona.id); o.v = 'encendida'; Sonido.efecto('portal'); msg(jj, ['La piedra de viaje se enciende.', 'The travel stone ignites.'], '#80c0ff'); guardar(); }
    o.v = 'encendida';
    ui.izq = 'viaje';
  }
}

// ------------------------------------------------------------------ cinemáticas de la historia
const REV_LARGO = 28;
/** Se está volviendo a ver una cinemática desde el Códice: al terminar se vuelve al juego, sin viajar ni pasar a la rueda. */
let repeticion = false;
function empezarEntreacto(acto: number) { guardar(); estado = 'entreacto'; entreActo = acto; entreT = 0; ui.izq = ui.der = null; E.clicIzq = false; if (!(acto > 0 && PELICULAS[acto] && conPelicula(acto))) Sonido.musica('intro'); }
function empezarRevelacion(luegoFinal: boolean) { estado = 'revelacion'; revT = 0; revEleccion = null; revLuegoFinal = luegoFinal; ui.izq = ui.der = null; E.clicIzq = false; Sonido.musica('intro'); }

// ------------------------------------------------------------------ eventos del mundo
function procesarEventos(jj: Juego) {
  const ev = jj.eventos.splice(0);
  for (const e of ev) {
    if (e.tipo === 'jefe_muerto') avisoTitulo(jj); // (héroe propio: el título que se gana al vencer a Aun-Saar)
    if (e.tipo === 'viajar') zonaPendiente = { id: e.dato, entrada: 'viaje' };
    else if (e.tipo === 'salir') { guardar(); if (ACTO3D && !(window as any).__salidaVieja) { aLaPortada3d(); return; } Sonido.musica('menu'); estado = 'seleccion'; j = null; cargarPartidas(); return; }
    else if (e.tipo === 'opciones') { opcionesDesde = 'juego'; estado = 'opciones'; ui.izq = null; reiniciarOpciones(); }
    else if (e.tipo === 'presentar') { if (!presentacionVieja() && JEFE_CIERRA[e.dato?.def?.id]) continue; presenta = { m: e.dato, t: 0 }; Sonido.efecto('rugido_jefe' as any, { vol: 0.9 }); }
    else if (e.tipo === 'mision') { const m = MISIONES.find((q) => q.id === e.dato); if (m) { if ((m as any).alMatar && !(globalThis as any).__favoresViejos) msg(jj, (m as any).alMatar, '#ffc070'); msg(jj, [`Misión cumplida: ${m.nombre[0]}. Vuelve al campamento.`, `Quest fulfilled: ${m.nombre[1]}. Return to camp.`], '#80ff80'); Sonido.efecto('mision'); } }
    else if (e.tipo === 'jefe_muerto' && JEFE_CIERRA[e.dato]) {
      // el jefe que cierra el acto: cámara lenta sobre su caída, la cinemática y después lo de siempre
      guardar();
      const acto = JEFE_CIERRA[e.dato], d = jj.heroe.d;
      const despues = () => {
        if (e.dato === 'senor_demonio') { if (!finalDe(d)) empezarRevelacion(false); else Sonido.musica(MUSICA_ACTO(jj.zona.acto, jj.zona.tipo) as any); return; }
        if (e.dato === 'aun_saar') {
          msg(jj, ['La Corona de Aun-Saar rueda hasta tus pies. Todavía está tibia. Llévala al campamento: alguien tendrá que decidir qué hacer con ella.', 'Aun-Saar\'s Crown rolls to your feet. It is still warm. Take it to the camp: someone will have to decide what to do with it.'], '#ffd080');
          if (!finalDe(d)) empezarRevelacion(false); else Sonido.musica(MUSICA_ACTO(jj.zona.acto, jj.zona.tipo) as any); return;
        }
        Sonido.musica(MUSICA_ACTO(jj.zona.acto, jj.zona.tipo) as any); msg(jj, ['El sello se rompe. Algo escapa hacia lo alto.', 'The seal breaks. Something escapes upward.'], '#ffb060');
      };
      if (hayCierre3d(acto)) { /* (filmada en el mundo 3D: de la película de antes no se baja ni se pinta nada. Eran 26 MB de atlas del juego en 2D abiertos en plena caída del jefe) */ } else if (PELICULAS[acto] && conPelicula(acto)) { prepararPelicula(PELICULAS[acto], jj.heroe.d); pedirRostro(jj.heroe.d); } else precargarCine(claveCine(acto), acto);
      caida = { m: jj.monstruos.find((q) => q.def.id === e.dato) ?? null, t: 0, acto, despues };
      presenta = null; Sonido.cadencia(); Sonido.musica(null as any);
    }
    else if (e.tipo === 'jefe_muerto') { Sonido.cadencia(); Sonido.musica(MUSICA_ACTO(jj.zona.acto, jj.zona.tipo) as any); msg(jj, ['El sello se rompe. Algo escapa hacia lo alto.', 'The seal breaks. Something escapes upward.'], '#ffb060'); guardar(); }
    else if (e.tipo === 'muerte') { Sonido.musica(null as any); tEstado = 0; }
    else if (e.tipo === 'spawn') { import('./juego/mundo').then((mm) => { const m = mm.crearMonstruo(MONSTRUOS[e.dato.id], nivelEnDificultad(jj.zona.nivel, jj.heroe.d.dificultad) + 1, e.dato.x, e.dato.y, 1, jj.heroe.d.dificultad); m.estado = 'perseguir'; m.objetivo = jj.heroe; m.acc = 'morir'; (m as any).surgiendo = 1.2; jj.monstruos.push(m); }); }
    else if (e.tipo === 'nivel') { guardar(); momentoNivel(jj, tiempo, (id, x, y, _z, esc) => efecto(jj, id, x, y, 0, esc ?? 1), (id, vol, tono) => Sonido.efecto(id, { vol, tono })); ((f: () => void) => (E.tactil && !nivelViejo() ? setTimeout(f, 3300) : f()))(() => pista('nivel', E.tactil ? ['Subiste de nivel: el botón del personaje y el de la estrella parpadean cuando tienes puntos.', 'Level up: the character and star buttons blink when you have points.'] : ['Subiste de nivel: pulsa C para tus atributos y T para tus habilidades.', 'Level up: press C for attributes and T for skills.'])); }
    else if (e.tipo === 'mision_hecha') {
      guardar(); const m = MISIONES.find((q) => q.id === e.dato);
      if (m?.cierraActo && m.acto < 7) entreActoPendiente = m.acto;
      suenoPendiente = suenoTras(jj.heroe.d, e.dato) ?? suenoPendiente;
      // al entregar la Corona: la cinemática del final (si la Forja ya la entregó) y después el epílogo
      if (m?.final) setTimeout(() => {
        if (estado !== 'juego') return;
        const alFinal = () => { ui.izq = ui.der = null; estado = 'final'; finalT = 0; Sonido.musica('intro'); };
        // (el final hecho película, con su epílogo; los finales que todavía no la tienen siguen con la cinemática y el texto)
        const d = jj.heroe.d, g = conPelicula(7) ? guionDelFinal(d) : null;
        if (g) { guionFin = g; heroePeli = d; prepararPelicula(g, d); pedirRostro(d); cine = { clave: 'fin', acto: 7, t: 0, despues: trasFinal }; estado = 'cine'; ui.izq = ui.der = null; E.clicIzq = false; Sonido.musica(null as any); return; }
        const cf = claveFinal(finalCompleto(d));
        if (cf) empezarCine(7, alFinal, cf); else alFinal();
      }, 4500);
    }
    else if (e.tipo === 'heraldo_huye') guardar();
    else if (e.tipo === 'cinematica') { const vuelve = () => { if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); }; if (j && repasaCierre3d(j, e.dato, vuelve)) Sonido.musica(null as any); else empezarCine(e.dato, vuelve); }
    else if (e.tipo === 'epilogo') { repeticion = true; ui.izq = ui.der = null; estado = 'final'; finalT = 0; Sonido.musica('intro'); }
  }
}

// ------------------------------------------------------------------ bucle
let ultimo = performance.now(), dtReal = 0; // (`dtReal`: lo que tardó de verdad el cuadro, sin el tope de la lógica)
let introT = 0, musicaMenuEn = 0, introEspera = false;
/** El cartel de antes de la intro cuando el audio todavía no se puede encender. */
function cartelComenzar(t: number) {
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  tituloFijo(W / 2, H * 0.40, Math.min(W * 0.55, (H * 0.5) / 0.6), Math.min(1, t / 1.2)); // (entero: a media luz la llama se volvía mostaza)
  ctx.globalAlpha = Math.min(1, Math.max(0, t - 0.6) / 0.9) * (0.62 + 0.38 * Math.sin(t * 2.6));
  textoGotico(E.tactil ? T('Toca para comenzar', 'Tap to begin') : T('Haz clic para comenzar', 'Click to begin'), W / 2, H * 0.80, Math.max(15, Math.round(H / 31)), { alin: 'center', tono: 'hueso' });
  ctx.restore();
}
(window as any).__introA = (s: number) => { introT = s; };
(window as any).__aFinal = () => { estado = 'final'; finalT = 999; };
(window as any).__finalT = (s: number) => { estado = 'final'; finalT = s; };
(window as any).__ecosFinal = () => (j ? ecosFinal(j.heroe.d) : []);
// (pruebas: la intro y la llegada hechas película, ui/cine_intro.ts)
/** El héroe de la intro: con héroes guardados, el último con que se jugó (como Continuar); sin partida, el de muestra. */
function heroeDeIntro(): DatosHeroe { let ultId = ''; try { ultId = localStorage.getItem('marca.ultimo') ?? ''; } catch { /* nada */ } const vivos = heroes.filter((q) => !q.apagado); return vivos.find((q) => String(q.id) === ultId) ?? [...vivos].sort((a, b) => (b.jugado ?? 0) - (a.jugado ?? 0))[0] ?? heroeIntro(); }
(window as any).__peliIntro = () => { introEntera = !(window as any).__peliIntroCorta; heroePeli = heroeIntro(); prepararPelicula(guionIntro(), heroePeli); prepararIntroDe(heroePeli); cine = { clave: 'intro', acto: 0, t: 0, despues: () => { introEntera = false; trasIntro(); } }; estado = 'cine'; ui.izq = ui.der = null; Sonido.musica(null as any); };
(window as any).__peliLlegada = () => { if (j) empezarLlegada(j); else { heroePeli = heroeMuestra(); prepararPelicula(guionLlegada(), heroePeli); cine = { clave: 'llegada', acto: 1, t: 0, despues: () => { estado = 'menu'; } }; estado = 'cine'; Sonido.musica(null as any); } }; // (sin partida, con el héroe de muestra: para las fotos)
(window as any).__peli = (acto = 1) => { const antes = estado; empezarCine(acto, () => { estado = antes; }); };
(window as any).__cine = (clave: string, acto = 1, marcas: string[] = []) => { marcasCine(marcas); const antes = estado; cine = { clave, acto, t: 0, despues: () => { estado = antes; } }; precargarCine(clave, acto); estado = 'cine'; };
(window as any).__cineT = (s: number) => { if (cine) cine.t = s; };
(window as any).__sueno = () => (estado === 'cine' && cine?.clave === 'sueno' ? { n: cine.acto, t: cine.t } : null); // (pruebas: qué se está soñando)
(window as any).__sonar = (n: number) => empezarSueno(n);
(window as any).__carga = (k: number, m: string) => { estado = 'carga'; cargaK = k; cargaMsg = m; };
(window as any).__viaje = (k: number, acto: number, m: string) => { if (estado !== 'zona' || cargaActo !== acto) empezarCarga(acto); estado = 'zona'; cargaK = k; cargaActo = acto; cargaMsg = m; };
(window as any).__usar = (o: ObjZ) => { if (j) usarObjeto(j, o); };
// Memoria de imágenes en el teléfono y el iPad: lo que no se dibujó en los últimos 4 s se suelta cuando el total pasa
// el tope (vuelve del caché del navegador si se necesita). En PC no hace falta.
const TOPE_TACTIL_MB = 380;
let ultimaPoda = 0;
/**
 * (24 dic 2026) La vuelta de una película al juego. La película deja en el hilo el piso de otra tierra y, en el teléfono, el cuidado de la memoria soltó lo de la zona: se volvía con el piso viejo,
 * un instante de piso negro y las cosas saliendo de a una. Ahora el mundo se pinta a escondidas detrás del negro hasta que está entero (a lo sumo 2,5 s, con el juego quieto) y aclara en medio segundo. `__vueltaVieja` la de antes.
 */
let veloVuelta = 0;
function volverDePelicula(jj: Juego) {
  const c = cine!; c.nv = (c.nv ?? 0) + 1; faltantes.n = 0; try { enMundo(() => dibujarMundo(jj, 0, tiempo)); } catch { /* se pinta de verdad al volver */ }
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if ((c.nv > 2 && sueloListo(jj.zona) && !faltantes.n) || performance.now() - c.vuelve! > 2500) { cine = null; estado = 'juego'; tEstado = 0; veloVuelta = performance.now(); c.despues(); }
}
function dibujarVeloVuelta() {
  if (!veloVuelta) return; const k = 1 - (performance.now() - veloVuelta) / 500; if (k <= 0 || estado !== 'juego') { veloVuelta = 0; return; }
  ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function cuidarMemoria(ahora: number) {
  if (ahora - ultimaPoda < 1500) return;
  ultimaPoda = ahora; if (!(E.tactil || memoriaJusta())) { soltarGrandes(); podarRelieves(laminasVivas(), 640, 25000); return; }
  // (teléfono, 5 dic: el tope cuenta también los relieves de la luz avanzada, que antes no se soltaban, y se anota la memoria para el informe
  // de fallos; motor/memoria_tactil.ts)
  // (si se pasa del tope, primero los rumbos de los cuerpos grandes que ya nadie mira: pesan mucho y cambian seguido, motor/cuerpos_grandes.ts)
  if (memoriaJusta()) { if (memoriaAtlas() + memoriaRel() > topeImagenes()) soltarGrandes(40, 1300); liberarAtlas(laminasVivas(), topeImagenes(), 4000, true); anotarMemoria(); return; }
  liberarAtlas(laminasVivas(), (window as any).__topeTactil ?? TOPE_TACTIL_MB, 4000);
}
/** Un error en un cuadro no puede congelar el juego (Rick, 27 nov 2026: se le quedó todo congelado en el Pozo de los Nombres).
 *  Antes solo `paso` estaba protegido y el cuadro pedía el siguiente al final: un error fuera de `paso` paraba el juego para
 *  siempre con la última imagen. Ahora el siguiente cuadro se pide primero y todo va protegido. Cada error distinto se anota
 *  (`marca.fallos`, las últimas 12, no es la partida) y se avisa una vez en el registro, para poder mandar la foto. */
const fallosVistos = new Set<string>();
function reportarFallo(e: unknown, donde: string) {
  console.error(e);
  const m = String((e as any)?.message ?? e).slice(0, 120), pila = String((e as any)?.stack ?? '').split('\n').slice(1, 3).map((l) => l.trim().replace(/\(.*\/(.*?):(\d+):\d+\)/, '$1:$2')).join(' < ');
  const clave = donde + '|' + m; if (fallosVistos.has(clave)) return; fallosVistos.add(clave);
  try { const a = JSON.parse(localStorage.getItem('marca.fallos') ?? '[]'); a.push({ v: __VERSION__, f: new Date().toISOString(), donde, zona: j?.zona.id, m, pila }); localStorage.setItem('marca.fallos', JSON.stringify(a.slice(-12))); } catch { /* nada */ }
  avisoFallo(donde, m, pila); // (teléfono: el recuadro para la foto, nucleo/fallos_pantalla.ts)
  if (j && estado === 'juego') try { msg(j, [`Fallo del juego (${donde}): ${m}. Si algo se traba, mándale una foto de esto a Claude.`, `Game error (${donde}): ${m}. If anything freezes, send a photo of this to Claude.`], '#ff8060'); } catch { /* nada */ }
}
(window as any).__fallos = () => { try { return JSON.parse(localStorage.getItem('marca.fallos') ?? '[]'); } catch { return []; } };
function cuadro(ahora: number) {
  requestAnimationFrame(cuadro); (window as any).__enCuadro = ++nCuadro; // (lo que se cuenta una vez por cuadro, como la firma del equipo)
  try { cuadroSeguro(ahora); } catch (e) { reportarFallo(e, 'cuadro'); try { finCuadro(); } catch { /* nada */ } } finally { (window as any).__enCuadro = 0; }
}
let nCuadro = 0;
let carga0: HTMLElement | null = document.getElementById('carga0');
function cuadroSeguro(ahora: number) {
  const ahoraJS = performance.now(); marcarCuadro(ahora); empezarCuadro(ahora);
  cuadroAhorro(ahora, estado === 'juego'); // (nucleo/calidad.ts: si el aparato va trabado, baja lo cosmético de los enemigos comunes)
  cuidarMemoria(ahora); if (estado === 'juego' || estado === 'zona' || estado === 'cine') cuidarViva();
  // (nunca hacia atrás: si el reloj del sistema retrocede, un paso negativo dejaba el tiempo del juego en negativo)
  // (`__camaraLenta`: las pruebas de cerca de los poderes corren el juego a una fracción del tiempo, con el pintor vivo)
  const dt = Math.max(0, Math.min((window as any).__pasoCorto ? 0.05 : 0.066, (ahora - ultimo) / 1000)) * ((window as any).__camaraLenta ?? 1); dtReal = Math.max(0, Math.min(0.6, (ahora - ultimo) / 1000)); ultimo = ahora;
  tiempo += dt; tEstado += dt;
  // si sales del menú antes de que el título termine de forjarse, entra ya la música del menú
  if (musicaMenuEn && estado !== 'menu') { musicaMenuEn = 0; if (estado !== 'intro' && estado !== 'juego') Sonido.musica('menu'); }
  if (carga0 && (estado !== 'carga' || tiempo > 9)) { carga0.remove(); carga0 = null; } // (la del arranque, index.html: pantallaCarga la quita apenas pinta la suya)
  baseLienzo();
  if (pasoMenuTapa()) { E.clicIzq = false; E.clicDer = false; }
  try { paso(dt); } catch (e) { reportarFallo(e, 'paso'); }
  try { dibujarPasoMenu(); } catch (e) { reportarFallo(e, 'paso_menu'); }
  dibujarVeloVuelta();
  terminarCuadro(); dibujarRendimiento();
  if (estado === 'juego' && j) try { pasoLetras(j, performance.now() - ahoraJS); } catch { /* las letras salen igual, en su momento */ }
  finCuadro();
}
// autoguardado: cada 30 s en partida y al ocultar o cerrar la pestaña (antes solo al cambiar de zona)
let tAutoguardado = performance.now();
const guardarYa = () => { if (estado === 'juego' && j && !(window as any).__sinGuardar) guardar(); };
addEventListener('pagehide', guardarYa);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarYa(); else { volvioA = performance.now(); buscarVersion(); } });
/**
 * Siempre la última versión: al abrir y cada vez que se vuelve a la pestaña se pregunta al sitio qué versión hay (sin
 * caché). Si es otra, se guarda la partida y se recarga. Así el teléfono no se queda con la copia vieja del juego.
 */
let buscando = false, ultimaBusqueda = -1e9;
/** (25 dic 2026) La versión que hay que traer y desde cuándo se sabe. Antes la página se recargaba en el acto, también en plena pelea o a mitad de una película. */
let versionNueva = '', versionDesde = 0, volvioA = -1e9;
function buscarVersion() {
  if (import.meta.env.DEV || buscando || versionNueva || performance.now() - ultimaBusqueda < 20000) return;
  buscando = true; ultimaBusqueda = performance.now();
  fetch((ACTO3D ? '../acto1/' : './') + 'version.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (d && d.v && d.v !== __VERSION__) { try { sessionStorage.setItem('marca.recargo', d.v); } catch { /* nada */ }
      // (una sola vez por versión: si el sitio todavía sirve la página vieja, no se queda recargando en círculo)
      let ya = ''; try { ya = sessionStorage.getItem('marca.recargo_hecho') ?? ''; } catch { /* nada */ }
      if (ya !== d.v) { versionNueva = d.v; versionDesde = performance.now(); entraVersion(); } }
  }).catch(() => { /* sin red: se sigue con lo que hay */ }).finally(() => { buscando = false; });
}
/** Guarda y recarga en un momento de calma: en los menús al toque; jugando, sin pelea ni jefe despierto; las películas y las cartas terminan primero. A los diez minutos entra igual (menos peleando). */
function entraVersion() {
  if (!versionNueva) return; const rato = performance.now() - versionDesde;
  if (ACTO3D && estado === 'juego' && performance.now() - volvioA > 5000) return; // (la página del acto 1 en 3D nunca recarga a mitad del juego: entra al volver a la pestaña o al abrirla)
  if (estado === 'juego' && j) { if (j.heroe.muerto || j.jefe || j.t - (j.heroe.tCombate ?? -99) < 5) return; } else if (!/^(carga|intro|menu|seleccion|opciones)$/.test(estado) && rato < 600000) return;
  const v = versionNueva; versionNueva = ''; guardarYa(); try { sessionStorage.setItem('marca.recargo_hecho', v); } catch { /* nada */ }
  location.replace(location.pathname + '?v=' + encodeURIComponent(v) + location.hash);
}
setInterval(entraVersion, 1000);
// (un archivo que ya no está: hay versión nueva y esta página se quedó vieja. Se pregunta ya, o apenas pasen los 20 s de la última vez)
addEventListener('falta_archivo', () => { const falta = 20500 - (performance.now() - ultimaBusqueda); if (falta <= 0) buscarVersion(); else setTimeout(buscarVersion, falta); });
buscarVersion();
setInterval(buscarVersion, 5 * 60 * 1000);
registrarInstalacion();
if (ACTO3D) { arrancaSinRed(); alTerminar.push(() => { if (j && estado === 'juego') msg(j, ['El juego entero ya está en este aparato. Se puede jugar sin internet.', 'The whole game is on this device now. You can play offline.']); }); }
function paso(dt: number) {
  if (estado === 'juego' && j && performance.now() - tAutoguardado > 30000) { tAutoguardado = performance.now(); guardar(); }
  ctx.imageSmoothingEnabled = false;
  const inp = document.getElementById('nombre') as HTMLInputElement;
  if (estado !== 'crear') inp.style.display = 'none';
  if (estado !== 'juego') { Sonido.dronJefe(0); Sonido.latido(false); }
  if (estado !== 'juego' && estado !== 'zona') entornoFuera();
  switch (estado) {
    case 'carga': pantallaCarga(cargaK, cargaMsg, tiempo); break;
    case 'zona': if (calentarMundo > 0 && j) { const jc = j; try { enMundo(() => dibujarMundo(jc, 0, tiempo)); } catch { /* se pinta de verdad al entrar */ } calentarMundo--; (window as any).__mundoCalentado = ((window as any).__mundoCalentado ?? 0) + 1; if (calentarHud && j) { calentarHud = false; hudEscondido(j); } }
      if (!oscuroBarco(dt, cargaK, IDI === 1) && !pantallaViaje(cargaK, cargaMsg, tiempo, cargaActo)) pantallaCarga(cargaK, cargaMsg, tiempo); break;
    case 'entreacto': {
      entreT += dt;
      if (((entreActo > 0 && PELICULAS[entreActo] && conPelicula(entreActo)) || dibujarEntreacto(entreActo, entreT, j ? finalDe(j.heroe.d) : undefined)) || (entreT > 0.5 && (E.clicIzq || pulso('Escape') || pulso(' ') || pulso('Enter')))) {
        E.clicIzq = false; estado = 'juego'; tEstado = 0;
        const sig = PUEBLO_DE[entreActo + 1]; if (!repeticion && entreActo > 0 && sig && ZONAS[sig] && (!ACTO3D || puede3d(sig))) zonaPendiente = { id: sig, entrada: 'centro' };
        if (repeticion && j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any);
        repeticion = false;
      }
      break;
    }
    case 'revelacion': {
      revT += dt;
      const r = dibujarRevelacion(revT, revEleccion);
      if (!revEleccion && r !== 'fin' && r) { revEleccion = r; revT = 0; E.clicIzq = false; if (j) { hist(j.heroe.d).finalElegido = r; guardar(); } Sonido.efecto(r === 'absorber' ? 'rugido_jefe' : 'campana', { vol: 0.8 }); }
      else if (!revEleccion && revT > 0.5 && revT < REV_LARGO && (E.clicIzq || pulso('Escape'))) { revT = REV_LARGO; E.clicIzq = false; }
      else if (revEleccion && (r === 'fin' || (revT > 1 && (E.clicIzq || pulso('Escape'))))) {
        E.clicIzq = false;
        if (revLuegoFinal) { estado = 'final'; finalT = 0; } else { estado = 'juego'; if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); }
      }
      if (estado === 'revelacion') dibujarCursor('senalar');
      break;
    }
    case 'cine': {
      if (!cine) { estado = 'juego'; break; }
      if (cine.vuelve && j) { E.clicIzq = false; volverDePelicula(j); break; }
      const peli = peliDe(cine.clave);
      // (la película no corre mientras baja lo que pinta: la toma espera en negro)
      // (la revelación del acto 5: la película se queda quieta en la elección hasta que se elige; saltar lleva a la elección)
      const pausa = peli ? pausaEn(peli, heroePeli ?? heroeMuestra()) : null;
      if (!peli || peliculaLista()) { const paso = cine.clave === 'intro' && introNueva() ? dtReal : dt; /* (la intro va con su música: si un cuadro se traba, la imagen no se atrasa) */ cine.t = pausa !== null && cine.t <= pausa + 0.01 ? Math.min(pausa, cine.t + paso) : cine.t + paso; }
      // (la portada se arma mientras corre lo último de la intro: el corte a ella es seco)
      if (cine.clave === 'intro' && peli && introNueva() && cine.t > duracionPelicula(peli) - 9) vivaLista();
      const fin = peli ? dibujarPelicula(peli, heroePeli ?? heroeMuestra(), cine.t) : cine.clave === 'sueno' ? dibujarSueno(cine.acto, cine.t) : dibujarCine(cine.clave, cine.acto, cine.t);
      const r = peli ? eleccionPeli() : null;
      if (r && pausa !== null) {
        limpiarEleccionPeli(); E.clicIzq = false;
        if (j) { hist(j.heroe.d).finalElegido = r; guardar(); } else if (heroePeli) hist(heroePeli).finalElegido = r;
        Sonido.efecto(r === 'absorber' ? 'rugido_jefe' : 'campana', { vol: 0.8 }); cine.t = pausa + 0.03;
      }
      else if (pausa !== null && cine.t < pausa - 0.05 && cine.t > 0.6 && (E.clicIzq || pulso('Escape') || pulso(' ') || pulso('Enter'))) { E.clicIzq = false; cine.t = pausa - 1.5; }
      else if (pausa !== null && cine.t >= pausa - 0.05) { /* en la elección: los clics son de los botones */ if (!E.tactil) dibujarCursor('senalar'); }
      // (las láminas del prólogo de la intro: un clic o una tecla pasan a la siguiente; Esc salta la película entera)
      else if (!fin && tomaQuePasa() && (cine.t > 0.6 || tEstado > 0.6) && (E.clicIzq || pulso(' ') || pulso('Enter'))) {
        E.clicIzq = false; Sonido.cineCortar(0.3); const q = tomaQuePasa()!, hasta = q.t0 + q.dur; cine.t = cine.t < hasta - q.sale - 0.05 ? hasta - q.sale : hasta + 0.001;
      }
      else if (fin || ((cine.t > 0.6 || (tEstado > 0.6 && !(window as any).__saltarViejo && !(window as any).__primeros10Viejo)) && (E.clicIzq || pulso('Escape') || pulso(' ') || pulso('Enter')))) {
        if (peli && j && /^(peli_|fin)/.test(cine.clave) && !peli.tomas[peli.tomas.length - 1].alJuego && !(window as any).__vueltaVieja) { E.clicIzq = false; terminarPelicula(fin ? 2.5 : 0.5); soltarPelicula(); cine.vuelve = performance.now(); volverDePelicula(j); break; }
        if (cine.clave === 'sueno' && j && !(window as any).__vueltaVieja) { E.clicIzq = false; soltarSueno(fin ? 1.4 : 0.5); cine.vuelve = performance.now(); volverDePelicula(j); break; } // (de un sueño se vuelve igual)
        E.clicIzq = false; const c = cine; cine = null; estado = j ? 'juego' : 'menu'; tEstado = 0;
        if (peli) { terminarPelicula(fin ? 2.5 : 0.5); soltarPelicula(); } else if (c.clave === 'sueno') soltarSueno(fin ? 1.4 : 0.5); else soltarCine(); c.despues();
      }
      break;
    }
    case 'final': {
      finalT += dt;
      if (dibujarFinal(finalT, j ? finalCompleto(j.heroe.d) : 'vigilia', j ? decisionDe(j.heroe.d, 'vigdis') : undefined, j ? ecosFinal(j.heroe.d) : []) || (finalT > 3 && (pulso('Escape') || E.clicIzq))) { E.clicIzq = false; if (j && j.heroe.d.actosHechos.includes(7) && !repeticion) { estado = 'ciclo'; finalT = 0; } else { estado = 'juego'; if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); } repeticion = false; }
      break;
    }
    case 'ciclo': {
      finalT += dt;
      const r = j ? dibujarCiclo(finalT, j.heroe.d) : 'quedarse';
      if (r === 'empezar' && j) { E.clicIzq = false; const d = j.heroe.d; volverAEmpezar(d); reiniciarHistoria(d); recalc(j); olvidarZonas(); guardar(); Sonido.efecto('campana', { vol: 0.8 }); irAZona('a1_refugio', 'viaje'); }
      else if (r === 'quedarse' || pulso('Escape')) { E.clicIzq = false; estado = 'juego'; if (j) Sonido.musica(MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any); }
      else dibujarCursor('senalar');
      break;
    }
    case 'intro': {
      // la primera vez el navegador no deja sonar nada antes de un toque: cartel oscuro hasta que toques, y la intro
      // empieza desde 0 con la música ya desbloqueada (si no, en iPad se ve muda)
      if (introEspera) {
        cartelComenzar(tEstado);
        if (E.clicIzq || pulso(' ') || pulso('Enter') || pulso('Escape')) { E.clicIzq = false; introEspera = false; introT = 0; tEstado = 0; Sonido.iniciar(); Sonido.musica('intro'); }
        break;
      }
      // la intro hecha película en el motor (ui/cine_intro.ts); al terminar o saltarla, el título forjado como siempre
      if (introPeli()) {
        heroePeli = heroeDeIntro(); prepararPelicula(guionIntro(), heroePeli); prepararIntroDe(heroePeli);
        cine = { clave: 'intro', acto: 0, t: 0, despues: () => { introEntera = false; trasIntro(); try { localStorage.setItem('marca.intro', '1'); } catch { /* */ } } };
        estado = 'cine'; tEstado = 0; E.clicIzq = false; Sonido.musica(null as any); break;
      }
      introT += dt;
      // la intro de la Forja (planos de cine.ts, clave 'intro') si llegó; si no, la de siempre. Al terminar o saltarla, el título forjado
      // la música de la intro sigue mientras se forja el título; la del menú entra cuando termina
      const forja = hayCine('intro'), fin = forja ? dibujarCine('intro', 0, introT) : dibujarIntro(introT);
      if (fin || (tEstado > 0.5 && (E.clicIzq || pulso('Escape') || pulso(' ') || pulso('Enter')))) {
        E.clicIzq = false; estado = 'menu'; tEstado = 0; reiniciarPortada(); soltarCine();
        if (!forja) Sonido.musica('menu'); else musicaMenuEn = tiempo + durForjaTitulo();
        try { localStorage.setItem('marca.intro', '1'); } catch { /* */ }
      }
      break;
    }
    case 'menu': {
      if (musicaMenuEn && tiempo >= musicaMenuEn) { musicaMenuEn = 0; Sonido.musica('menu'); }
      // Continuar: el último héroe con el que se jugó (o el que más horas lleva)
      let ultId = ''; try { ultId = localStorage.getItem('marca.ultimo') ?? ''; } catch { /* nada */ }
      // (un héroe de una sola vida que se apagó no sale en Continuar: se lo ve en la vigilia, no se juega)
      const vivos = heroes.filter((q) => !q.apagado), ult = vivos.find((q) => String(q.id) === ultId) ?? [...vivos].sort((a, b) => (b.jugado ?? 0) - (a.jugado ?? 0))[0] ?? null;
      const r = menuPrincipal(tiempo, heroes.length > 0, ult);
      // el héroe que sale primero en la vigilia se va pintando mientras tanto (ui/vigilia.ts)
      if (tEstado > 1.5) precalentarVigilia(heroes[sel]);
      if (r === 'continuar' && ult) { E.clicIzq = false; empezarPartida(JSON.parse(JSON.stringify(ult))); break; }
      if (r === 'jugar') arrancarPasoMenu();
      else dibujarCursor('senalar');
      if (r === 'jugar') { estado = heroes.length ? 'seleccion' : 'crear'; selClase = null; tEstado = 0; }
      if (r === 'intro') { estado = 'intro'; introT = 0; tEstado = 0; introEntera = true; if (introPeli()) { const hi = heroeDeIntro(); prepararPelicula(guionIntro(), hi); prepararIntroDe(hi); } else { precargarCine('intro', 0); Sonido.musica('intro'); } }
      if (r === 'opciones') { opcionesDesde = 'menu'; estado = 'opciones'; reiniciarOpciones(); }
      if (r === 'instalar') abrirInstalar(IDI === 1);
      if (r === 'idioma') { opciones.idioma = IDI ? 0 : 1; fijarIdioma(opciones.idioma); guardarOpciones(); }
      if (r) E.clicIzq = false;
      break;
    }
    case 'opciones': {
      if (menuSangre()) { if (!enOpciones3d()) abreOpciones3d(itemsOpciones, foto3d); if (pasoOpciones3d(dt)) { estado = opcionesDesde; if (j) j.idi = IDI; if (opcionesDesde === 'juego') ui.izq = 'menu'; else foto3d = null; } dibujarCursor('senalar'); break; } // (acto 1 en 3D: en la losa, y desde la pausa se vuelve a la pausa)
      if (opcionesDesde === 'juego' && j) { const jo = j; enMundo(() => dibujarMundo(jo, 0, tiempo)); }
      const r = dibujarOpciones(tiempo, opcionesDesde !== 'juego');
      dibujarCursor('senalar');
      if (r || ((window as any).__menusViejos && pulso('Escape'))) { estado = opcionesDesde; if (j) j.idi = IDI; }
      break;
    }
    case 'seleccion': {
      // el héroe elegido se pinta con su equipo (el mismo pintor del juego, así además queda listo en caché al entrar),
      // después de que la vigilia termine de pintar al grande (motor/vigilia.ts): los dos a la vez se peleaban los núcleos
      if (heroes[sel] && !vigiliaOcupada()) { const d = heroes[sel]; const f = firmaVisual(d); if ((window as any).__firmaSel !== f) { (window as any).__firmaSel = f; pintarHeroe(d.clase, cuerpoDe(d), equipoDibujo(d), f, 's'); } }
      const r = dibujarSeleccion(tiempo, heroes, sel);
      sel = r.sel;
      dibujarCursor('senalar');
      if (r.accion === 'jugar' && heroes[sel] && !heroes[sel].apagado) { E.clicIzq = false; empezarPartida(JSON.parse(JSON.stringify(heroes[sel]))); }
      if (r.accion === 'dificultad' && heroes[sel]) { E.clicIzq = false; const hr = heroes[sel]; volverAEmpezar(hr); reiniciarHistoria(hr); guardarPartidas(); }
      if (r.accion === 'crear') { estado = 'crear'; selClase = null; E.clicIzq = false; }
      if (r.accion === 'volver' || pulso('Escape')) { estado = 'menu'; E.clicIzq = false; }
      if (r.accion === 'borrar' && heroes[sel]) { E.clicIzq = false; if ((window as any).__borrar === heroes[sel].id) { heroes.splice(sel, 1); sel = 0; guardarPartidas(); (window as any).__borrar = null; } else (window as any).__borrar = heroes[sel].id; }
      break;
    }
    case 'crear': {
      // (tanda 3: con «Una sola vida» encendida, Crear pregunta antes; mientras pregunta, lo de abajo no recibe toques)
      const preg = preguntandoExtremo(), clic0 = E.clicIzq; if (preg) E.clicIzq = false;
      const r = dibujarCrear(tiempo, selClase);
      if (preg) E.clicIzq = clic0;
      selClase = r.sel;
      const inp2 = document.getElementById('nombre') as HTMLInputElement;
      let resp: 'si' | 'no' | null = null;
      if (preg) { inp2.style.display = 'none'; resp = modalExtremo(W, H); if (pulso('Escape')) { cerrarExtremo(); resp = 'no'; } }
      dibujarCursor('senalar');
      if (preg && resp !== 'si') { if (resp === 'no') E.clicIzq = false; break; }
      if ((resp === 'si' || r.accion === 'crear' || (pulso('Enter') && inp2.value.trim())) && selClase !== null && (resp === 'si' || !preguntarExtremo())) {
        const nombre = inp2.value.trim().slice(0, 16) || TT(nombreClase(CLASES[selClase].id, aspectoCreado(CLASES[selClase].id)?.genero));
        const d = nuevoHeroe(CLASES[selClase].id, nombre);
        if (extremoCrear()) d.extremo = true; reiniciarCrear();
        { const a = aspectoCreado(d.clase); if (a) d.aspecto = a; reiniciarAspecto(); } // (héroe propio: piel, pelo, barba y cuerpo)
        heroes.unshift(d); guardarPartidas(); inp2.value = ''; inp2.style.display = 'none';
        E.clicIzq = false;
        empezarPartida(JSON.parse(JSON.stringify(d)));
      }
      if (r.accion === 'volver' || (pulso('Escape') && document.activeElement !== inp2)) { estado = heroes.length ? 'seleccion' : 'menu'; inp2.style.display = 'none'; }
      break;
    }
    case 'elige3d': pasoElige(dt); dibujarCursor('senalar'); break; // (acto 1 en 3D: con quién se juega)
    case 'menu3d': pasoMenu3d(dt); dibujarCursor('senalar'); break; // (acto 1 en 3D: el menú de sangre)
    case 'juego': {
      if (!j) { estado = 'menu'; break; }
      const jj = j!;
      if (menuSangre() && ui.izq === 'menu') { pausaLosa(jj, dt); break; } if (enPausa3d()) cierraPausa3d();
      if (menuSangre() && ui.confirmar) { const q = ui.confirmar; if (pasoPregunta3d(dt, q.txt, q.si) && ui.confirmar === q) ui.confirmar = null; dibujarCursor('senalar'); break; } if (enPregunta3d()) cierraPregunta3d();
      if (zonaPendiente && caminoCerrado(jj.zona.id, zonaPendiente.id)) { const AVISO = avisoDe(zonaPendiente.id); zonaPendiente = null; const h = jj.heroe as any; h.camino = h.destino = null; if (jj.t - (h.avisoCamino ?? -9) > 2.5) { h.avisoCamino = jj.t; msg(jj, AVISO, '#ffb060'); Sonido.efecto('cerrado' as any, { vol: 0.7 }); } { const s = jj.zona.salidas.map((q) => [h.x - q.cx - 0.5, h.y - q.cy - 0.5]).sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]))[0], l = s ? Math.hypot(s[0], s[1]) : 9; if (s && l < 1.6) { const x = h.x + (s[0] / (l || 1)) * 1.1, y = h.y + (s[1] / (l || 1)) * 1.1; if (pasable(jj.zona, x, y)) { h.x = x; h.y = y; } } } }
      if (zonaPendiente && !caida) { /* (mientras cae el jefe del acto nadie se va: el viaje espera a que termine su película) */ const z = zonaPendiente; zonaPendiente = null; if (z.entrada === '__portal') { const p = jj.portal!; irAZona(z.id, 'centro').then(() => { jj.heroe.x = p.x + 1; jj.heroe.y = p.y + 1; }); } else irAZona(z.id, z.entrada); break; }
      opcionesRender.idi = IDI; if (llegando3d() && pasoLlegada3d(jj, dt)) { if (enPortada3d()) dibujarCursor('senalar'); break; } // (acto 1 en 3D: la llegada)
      if (cerrando3d() && pasoCierre3d(jj, dt)) break; // (acto 1 en 3D: el final del acto, filmado en el mundo)
      const pausa = ui.izq === 'menu' || ui.confirmar || libroAbierto() || panoramicaActiva() || m3.rehace;
      // presentación de un jefe: el mundo va en cámara lenta y la cámara lo mira
      // el jefe de acto que despierta por primera vez en la sesión: su retrato, su nombre y su epíteto, y recién después el dintel
      if (!presentacionVieja()) {
        const zj = ZONAS[jj.zona.id]?.jefe; if (zj && JEFE_CIERRA[zj]) retratoJefe(zj); // (el retrato baja al entrar a su zona)
        const jf = jj.jefe;
        if (!presentaActo && !caida && !cine && jf && !jf.muerto && !jj.heroe.muerto && JEFE_CIERRA[jf.def.id] && !presentadosSesion.has(jf.def.id)) {
          presentadosSesion.add(jf.def.id); presentaActo = { m: jf, t: 0, acto: JEFE_CIERRA[jf.def.id] }; presenta = null;
          Sonido.efecto('campana' as any, { vol: 0.9, tono: 0.5 }); Sonido.efecto('rugido_jefe' as any, { vol: 0.85 });
        }
        // (27 dic 2026, ui/escenas3d/toma.ts: lo pesado de la película de su acto se trae mientras se pelea con él, y no recién cuando cae)
        if (jf && jf !== anticipado && !caida && !cine && !jf.muerto && JEFE_CIERRA[jf.def.id]) { anticipado = jf; const a = JEFE_CIERRA[jf.def.id]; if (PELICULAS[a] && conPelicula(a) && !hayCierre3d(a)) anticipar3(PELICULAS[a].tomas); }
        if (presentaActo) {
          { const fij = (window as any).__presActoFijo; if (typeof fij === 'number') presentaActo.t = fij; else presentaActo.t += dt; } foco.x = presentaActo.m.x; foco.y = presentaActo.m.y; foco.k = Math.min(1, presentaActo.t / 0.4, Math.max(0, (DUR_PRES_ACTO - presentaActo.t) / 0.5));
          const dios = aunArmando(presentaActo.m) !== null; if (dios) { const s = Math.min(1, presentaActo.t / 1.2), d = 2 * s * s * (3 - 2 * s); foco.x -= d; foco.y -= d; if (presentaActo.t > 0.4) foco.k = 1; } // (Aun-Saar: la cámara se queda con él, más arriba, porque todavía le falta armarse)
          if (presentaActo.t > 0.2 && cortarPresentaActo()) presentaActo.t = Math.max(presentaActo.t, DUR_PRES_ACTO - 0.3);
          if (presentaActo.t >= DUR_PRES_ACTO || presentaActo.m.muerto) { armaDios = dios ? { m: presentaActo.m, t: 0, fin: 0 } : null; presentaActo = null; if (!dios) foco.k = 0; }
        }
        // el dios se arma después de su retrato: la cámara lo mira entero y el mundo va lento hasta que se cierra (render/aun_escena.ts)
        if (armaDios) { const o = armaDios; o.t += dt; if (aunArmando(o.m) === null || o.t > 3.4) o.fin += dt; { const s = Math.min(1, o.t / 1.5), d = 2 + 3.4 * s * s * (3 - 2 * s); foco.x = o.m.x - d; foco.y = o.m.y - d; } foco.k = Math.max(0, 1 - o.fin / 0.9); foco.cede = o.fin > 0; if (foco.k <= 0) { armaDios = null; foco.cede = false; } }
      } else presentaActo = null;
      dintelPausa.on = !!presentaActo || !!armaDios;
      (window as any).__presentaActo = presentaActo ? { id: presentaActo.m.def.id, t: presentaActo.t } : null;
      if (presenta) { presenta.t += dt; foco.x = presenta.m.x; foco.y = presenta.m.y; foco.k = Math.min(1, presenta.t / 0.6, Math.max(0, (DUR_PRESENTA - presenta.t) / 0.6)); if (presenta.t >= DUR_PRESENTA || presenta.m.muerto) { presenta = null; foco.k = 0; } }
      if (caida) { caida.t += dt; if (caida.m) { foco.x = caida.m.x; foco.y = caida.m.y; } foco.k = Math.min(1, caida.t / 0.4); if (caida.t >= durCaida(caida.m)) { const c = caida; caida = null; if (c.m?.def.id === 'aun_saar') (c.m as any).sinCorona = true; /* (la Corona te la llevas tú) */ foco.k = 0; if (hayCierre3d(c.acto)) { ui.izq = ui.der = null; E.clicIzq = false; Sonido.musica(null as any); empezarCierre3d(jj, c.m, c.despues, c.acto); } else empezarCine(c.acto, c.despues); } }
      (window as any).__caeJefe = !!caida; // (render/escena.ts y luces.ts: ni botín, ni números, ni columnas de luz encima de su muerte)
      const dtMundo = presentaActo ? dt * ritmoMundoActo(aunArmando(presentaActo.m) !== null ? Math.min(presentaActo.t, 1.6) : presentaActo.t) : armaDios ? dt * (0.4 + 0.6 * Math.min(1, armaDios.fin / 0.5)) : presenta ? dt * 0.18 : caida ? dt * 0.22 : pausa ? dt : dt * (m3.M?.gracia?.ritmo(dt) ?? 1); // (el golpe de gracia frena el mundo medio segundo)
      try { entorno(jj, dt, pausa || presentaActo ? 0.45 : ui.izq || ui.der ? 0.8 : 1); } catch { /* el sonido nunca corta el juego */ }
      if (!pausa) medir('logica', () => { try { actualizar(jj, dtMundo); } catch (e) { reportarFallo(e, 'mundo'); } try { pasoPiedra(jj, dtMundo, (ui.izq as string) === 'pagina'); } catch (e) { reportarFallo(e, 'piedra'); } try { pasoD2(jj, dtMundo); historiaPaso(jj, dtMundo); pasoVoz(jj); miedoPaso(jj, dtMundo); pasoLibro(jj.heroe.d, dtMundo, (t) => msg(jj, t, '#d8b070')); } catch (e) { reportarFallo(e, 'historia'); } });
      // (30 nov 2026) los íconos 3D de lo que lleva y de lo nuevo de la tienda se pintan antes, de a uno y con calma; en el táctil el frasco del cinturón apunta solo
      try { tiro.tactil = E.tactil; if (jj.t - preIconosT > 2 || preIconosT > jj.t) { preIconosT = jj.t; precalentarHeroe(jj); } pasoPrecalentar(jj.zona.tipo === 'pueblo' || !!ui.izq || !!ui.der); } catch { /* nada */ }
      { const jf = caida?.m && (caida.m as any).__altoCam ? caida.m : jj.jefe; vistaJefe(!!jf && (!jf.muerto || !!caida) && !jj.heroe.muerto && Math.hypot(jf.x - jj.heroe.x, jf.y - jj.heroe.y) < 18 && jj.monstruos.includes(jf), // (24 dic 2026: mientras cae el jefe la vista sigue abierta: al volver de golpe el gigante moría con media cabeza afuera)
        !!jf && ((jf as any).__altoCam ?? 0) > (E.tactil && ((jf as any).en3d || ((jf as any).__alto3 ?? 0) > 150) && !(window as any).__camJefe3dVieja ? 118 : 205), (jf as any)?.__altoCam ?? 0, Math.max(vistaMonumento(jj, dt), (window as any).__mirador3d ?? 0)); pasoVista(); } // (jefes flojo: en el teléfono la vista se abre un paso en la pelea con el jefe)
      medir('mundo', () => enMundo(() => { dibujarMundo(jj, dtMundo, tiempo); dibujarMiedo(jj, tiempo); dibujarHistoria(jj, tiempo); }));
      // (tanda 4: con el mapa grande abierto el letrero de la salida quedaba tenue debajo de su velo; ahora se dibuja después del mapa,
      //  legible y apartado de los nombres del mapa. `__letreroBajoMapaViejo` lo de antes)
      const letreros = (evitar: [number, number, number, number][] = []) => { const tac = E.tactil, tel = tac && Math.min(innerWidth, innerHeight) < 500; dibujarLetrerosSalida(tac ? disposicion().m : { l: 8, r: 8, t: 8, b: ALTO_HUD + 4 }, tel ? 16 : tac ? 15 : Math.round(13 * Math.min(Math.max(ZM, 1), 1.3)), evitar); }; // (los letreros de las salidas, enteros y fuera de los botones)
      const letreroTrasMapa = ui.mapa && !viejo4('__letreroBajoMapaViejo');
      if (!letreroTrasMapa) letreros();
      // los blancos del clic salen del pase del mundo: se llevan a puntos del HUD, que es donde está el puntero
      if (ZM !== 1) for (const p of picks) { p.x0 *= ZM; p.y0 *= ZM; p.x1 *= ZM; p.y1 *= ZM; }
      {
        // el latido bajo el 30 % de vida, más rápido cuanto menos queda, y la pantalla late con él
        const frac = jj.heroe.muerto ? 0 : jj.heroe.vida / jj.heroe.vidaMax;
        const enPeligro = frac > 0 && frac < 0.3 && jj.zona.tipo !== 'pueblo';
        Sonido.latido(enPeligro); if (enPeligro) Sonido.latidoRitmo(0.95 - (1 - frac / 0.3) * 0.45);
        vinetaSangre(frac, tiempo, Sonido.latidoFase());
        // el dron grave que sube cerca de un jefe despierto
        const jf = jj.jefe && !jj.jefe.muerto && jj.jefe.estado === 'perseguir' ? jj.jefe : null;
        Sonido.dronJefe(jf ? Math.max(0.3, 1 - dist(jf.x, jf.y, jj.heroe.x, jj.heroe.y) / 20) : 0);
      }
      if (presenta) dibujarPresentacion(presenta.m, presenta.t);
      if (presentaActo) dibujarPresentaActo(presentaActo.m, presentaActo.acto, presentaActo.t, E.tactil);
      if (caida) dibujarCaida(caida.m, caida.t, durCaida(caida.m));
      // (primero el sueño: si en la misma charla se cerró también el acto, el viaje espera a que despierte)
      if (suenoPendiente !== null && ui.izq !== 'dialogo') { empezarSueno(suenoPendiente); suenoPendiente = null; }
      else if (entreActoPendiente && ui.izq !== 'dialogo') { empezarEntreacto(entreActoPendiente); entreActoPendiente = 0; }
      if (!caida && (E.alt || !cartelVivo3d())) etiquetasBotin(jj); // (24 dic 2026: mientras cae el jefe de acto nada le tapa la muerte; los nombres de lo que soltó salen al volver)
      // la Noche de Sangre del Páramo en 3D: la oleada y lo que queda (guion_noche.ts)
      (window as any).__noche3?.();
      // brillo general
      if (opciones.brillo < 0.95 || opciones.brillo > 1.05) { ctx.save(); ctx.globalCompositeOperation = opciones.brillo > 1 ? 'lighter' : 'source-over'; ctx.fillStyle = opciones.brillo > 1 ? `rgba(40,36,30,${(opciones.brillo - 1) * 0.6})` : `rgba(0,0,0,${(1 - opciones.brillo) * 0.5})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (ui.mapa) dibujarMapa(jj, true); else dibujarMapa(jj, false);
      if (letreroTrasMapa) letreros(rectsMapa);
      dibujarMomentoNivel(tiempo); // (los primeros 10 minutos: el cartel de la subida de nivel, ui/momento_nivel.ts)
      dibujarArriba(jj, pickEncima?.tipo === 'monstruo' ? pickEncima.ref : null);
      ui.sobreUI = false;
      // arrastrar y soltar: si se agarró algo con el botón apretado y se suelta en otro lado, cuenta como clic ahí
      (ui as any).clicSoltar = false;
      // táctil con algo en la mano: el dedo tapa lo que lleva. El toque no suelta al apoyar sino al levantar el dedo, y
      // mientras se arrastra (se movió o lo sostiene) el objeto va arriba del dedo con su casilla de arriba a la vista: la
      // rejilla, el equipo y el cinturón miran ese punto (`ui.alzado`). Un toque corto sin mover suelta donde tocó.
      if (toqueMano && !E.izq && !E.soltoIzq) toqueMano = null;
      if (!ui.mano) toqueMano = null;
      if (E.tactil && ui.mano && !(window as any).__arrastreViejo) {
        if (!toqueMano && E.izq) { toqueMano = { x: E.x, y: E.y, t: E.toqueT ?? performance.now(), dif: E.clicIzq, lev: false, mov: false }; E.clicIzq = false; }
        if (toqueMano) {
          // (el tiempo sale de los eventos: con un cuadro lento el dedo ya se había levantado y el toque corto se tomaba por
          // sostenido; lo que decide es cuánto estuvo apoyado de verdad)
          if (E.izq && Math.hypot(E.x - toqueMano.x, E.y - toqueMano.y) > 8) toqueMano.mov = toqueMano.lev = true;
          if (!toqueMano.lev && E.izq && performance.now() - toqueMano.t > 300) toqueMano.lev = true;
          if (E.soltoIzq && !toqueMano.mov && (E.sueltaT ?? performance.now()) - toqueMano.t < 300) toqueMano.lev = false;
          if (E.soltoIzq && toqueMano.dif) E.clicIzq = true;
          presaEnMenu = true;
        }
      }
      const alzado = toqueMano?.lev && ui.mano ? alzadoMano(ui.mano) : 0;
      (ui as any).alzado = alzado;
      if (E.soltoIzq && arrastre && ui.mano && Math.hypot(E.x - arrastre.x, E.y - arrastre.y) > 10) { E.clicIzq = true; (ui as any).clicSoltar = true; }
      if (E.soltoIzq || !ui.mano) arrastre = null;
      const clicAntes = E.clicIzq, manoAntes = ui.mano;
      entradaFicha(jj);
      if (alzado) E.y -= alzado;
      // (con el libro abierto, el HUD de abajo se dibuja pero no recibe el toque: el libro se lo come después)
      const libroEnc = libroAbierto(), clicLibro = E.clicIzq, ruedaLibro = E.rueda; if (libroEnc) { E.clicIzq = false; E.rueda = 0; }
      // (tanda 2 de la revisión de Fable) con el mapa grande abierto en el táctil el HUD no se dibuja encima (se cierra con su X o un toque)
      const mapaSolo = (ui.mapa && mapaSinHud()) || !!(window as any).__charla3d?.sola(); // (mientras hablan, el HUD no está: mundo3d/charla3d.ts)
      try { medir('interfaz', () => { dibujarPaneles(jj, tiempo); if (!mapaSolo) dibujarHud(jj, tiempo); dibujarD2(jj, tiempo); if (!libroEnc && !mapaSolo) botonLibro(jj, tiempo); }); } finally { if (alzado) E.y += alzado; if (libroEnc) { E.clicIzq = clicLibro; E.rueda = ruedaLibro; } }
      // el Libro de Odrán va encima de todo y se come la entrada mientras está abierto (el mundo espera)
      if (dibujarLibro(jj.heroe.d)) { ui.sobreUI = true; dibujarCursor('senalar'); break; }
      if (clicAntes && !manoAntes && ui.mano && E.izq && !E.soltoIzq) arrastre = { x: E.x, y: E.y };
      // el clic lo usó un menú (se puso una prenda, se cerró una ficha, se tocó un botón) o el botón está apretado sobre
      // un panel: mientras siga apretado no es una orden de caminar, aunque el panel ya se haya cerrado debajo del cursor
      if ((clicAntes && !E.clicIzq) || ((E.izq || E.der) && ui.sobreUI)) presaEnMenu = true;
      if ((!E.izq && !E.der) || (window as any).__sinPresa) presaEnMenu = false;
      if (!jj.heroe.muerto) controlar(jj, dt); else { const tm = jj.t - ((jj.heroe as any).murioEn ?? -9) - (esperaMuerte() - 1); if (!puede3d(jj.zona.id) || !caida3d(jj)) dibujarMuerte(tm); muerteExtremo(jj.heroe.d, tm, W, H); controlar(jj, dt); }
      dibujarTooltipObjeto(jj);
      dibujarFicha(jj, tiempo);
      if (pickEncima && !ui.sobreUI) etiquetaPick(jj, pickEncima);
      // (tanda 4: mientras se ve el equipo anterior esperando lo nuevo, el avance es el de la puerta, lo que falta para verlo; una vez
      //  visto ya no se dice: lo que falta, el ataque y la carrera fina, sale con su andar nuevo. `__puertaLentaVieja` lo de antes)
      { const ap = avancePuerta(jj), pr = ap ?? (puertaRapida() ? 1 : progresoPintura);
        if (pr < 1 && performance.now() - pistaRosetonT > 100 && !puede3d(jj.zona.id)) texto(`${T('Forjando tu equipo', 'Forging your gear')} ${Math.round(pr * 100)}%`, W / 2, E.tactil ? H - 6 : H - ALTO_HUD - 30, { tam: ap !== null && E.tactil ? 13 : 11, color: ap !== null ? '#d0a060' : '#a08050', alin: 'center' }); }
      // pintar al héroe nuevo si cambió el equipo
      const firma = firmaVisual(jj.heroe.d);
      if (firma !== (jj as any).firma && !puede3d(jj.zona.id)) { (jj as any).firma = firma; accionPreferida(jj.heroe.acc); pintarHeroe(jj.heroe.d.clase, cuerpoDe(jj.heroe.d), equipoDibujo(jj.heroe.d), firma, jj.heroe.dir); }
      procesarEventos(jj);
      // capa de combate de la música según cuántos monstruos despiertos hay cerca
      if (Math.floor(tiempo * 2) !== Math.floor((tiempo - dt) * 2)) { let n = 0; for (const m of jj.monstruos) if (!m.muerto && !m.dueno && m.estado === 'perseguir' && dist(m.x, m.y, jj.heroe.x, jj.heroe.y) < 12) n++; Sonido.combate(Math.min(1, n / 6)); }
      // Thor cambió de armadura: se bajan sus cuadros nuevos enseguida (si no, quedaba invisible hasta cambiar de zona)
      { const sp = thorDe(jj)?.def.sprite; if (sp && sp !== spriteThorVisto) { spriteThorVisto = sp; precargar(new Set(atlasDe('m', clavesCon('m', `${sp}/`)))); } }
      guardadoT += dt; if (guardadoT > 45) { guardadoT = 0; guardar(); }
      if ((ui as any).guardarAhora) { (ui as any).guardarAhora = false; guardar(); avisoGuardado = performance.now(); Sonido.efecto('click'); }
      { const dtg = (performance.now() - Math.max(avisoGuardado, guardadoEn)) / 1000, fuerte = performance.now() - avisoGuardado < 2600;
        if (dtg < (fuerte ? 2.6 : 1.4) && (fuerte || jefeEnPantalla() < 0.02)) { /* (con el dintel del jefe puesto, el aviso chico caía encima de su nombre) */ const a = Math.min(1, dtg * 4, ((fuerte ? 2.6 : 1.4) - dtg) * 3) * (fuerte ? 1 : 0.55);
          ctx.save(); ctx.globalAlpha = a; texto('◆ ' + T('Partida guardada', 'Game saved'), W / 2, fuerte ? H * 0.3 : E.tactil ? guardadoY() : 16, /* (en el teléfono la fila de botones lo tapaba) */ { alin: 'center', tam: fuerte ? 20 : 11, color: fuerte ? '#ffe0a0' : '#b8a070', fuente: fuerte ? undefined : undefined }); ctx.restore(); } }
      jj.heroe.d.jugado += dt; veloHud3d(dt); cartelActo3d(dt, IDI === 1);
      dibujarCursor(pickEncima?.tipo === 'monstruo' ? 'atacar' : pickEncima?.tipo === 'npc' ? 'hablar' : pickEncima ? 'agarrar' : 'senalar', jj, pickEncima);
      break;
    }
  }
}
/** (el teléfono en pelea, 19 dic 2026) Dónde se para el héroe para hablar: a su lado en la pantalla (1,5 casillas a la izquierda o a la derecha,
 *  del lado de donde viene), no delante: a dos casillas de frente el héroe le quedaba encima del cuerpo y se leía metido en el otro. Si de
 *  ese lado no hay piso, del otro, y si tampoco, a un paso en línea recta. */
function puntoHablar(jj: Juego, n: Npc): [number, number] {
  const h = jj.heroe, [hx] = aPantUI(h.x, h.y), [nx] = aPantUI(n.x, n.y), lado = hx >= nx ? 1 : -1;
  for (const s of [lado, -lado]) for (const r of [1.5, 1.85]) { const x = n.x + s * r * 0.71, y = n.y - s * r * 0.71; if (pasable(jj.zona, x, y)) return [x, y]; }
  const dx = h.x - n.x, dy = h.y - n.y, l = Math.hypot(dx, dy) || 1, q = Math.min(1.5, l); return [n.x + (dx / l) * q, n.y + (dy / l) * q];
}
/** Ya llegó a donde habla: a su punto, o cerca y sin camino (lo trabó algo). */
function listoHablar(h: Juego['heroe'], n: Npc): boolean {
  const pp = (h as any).hablarEn as [number, number] | null, d = dist(h.x, h.y, n.x, n.y);
  if (!pp) return d <= 2;
  return dist(h.x, h.y, pp[0], pp[1]) < 0.35 || (d <= 2.4 && !h.camino?.length);
}
/** (el teléfono en pelea, 19 dic 2026) El nombre de lo que se toca o se señala (gente, la piedra de viaje, el portal...), entero dentro de lo
 *  que se ve: antes se centraba sobre la cosa y junto al borde se salía. `__letrerosViejos` lo de antes. */
function textoDentro(s: string, x: number, y: number, o: { color?: string; alin?: CanvasTextAlign }) {
  if ((window as any).__letrerosViejos) { texto(s, x, y, o); return; }
  const w = ancho(s), m = E.tactil ? disposicion().m : { l: 6, r: 6, t: 6, b: 6 };
  texto(s, Math.max(m.l + w / 2, Math.min(W - m.r - w / 2, x)), Math.max(m.t + 14, Math.min(H - m.b - 4, y)), o);
}
function etiquetaPick(jj: Juego, p: Pick) {
  if (p.tipo === 'npc') { const n = (p.ref as Npc); import('./datos/npcs').then(() => { }); textoDentro(TT(npcsNombre(n.npc)), (p.x0 + p.x1) / 2, p.y0 - 6, { alin: 'center', color: '#e0e0ff' }); }
  else if (p.tipo === 'salida') { const sa = p.ref as Salida, sel = !!sa.sello && !!j && estadoMision(j.heroe.d, sa.sello) === 0 && !(window as any).__puertaVieja; tooltip(sel ? [[TT(sa.nombre), '#ffd060'], [TT(['Sellada: habla con Maestre Odrán en el Refugio', 'Sealed: speak with Master Odran at the Refuge']), '#d09080']] : [[TT(sa.nombre), '#ffd060']], (p.x0 + p.x1) / 2, p.y0 + 20); }
  else if (p.tipo === 'objeto') { const o = p.ref as ObjZ; const n = o.tag === 'cadaver' ? (E.tactil && !viejo3('__pistasTecladoViejas') ? T('Tu cuerpo (tócalo: recupera lo tuyo)', 'Your corpse (tap: take back your gear)') : T('Tu cuerpo (clic: recuperar lo tuyo)', 'Your corpse (click: take back your gear)')) : o.id === 'com_piedra_viaje' ? T('Piedra de viaje', 'Travel stone') : o.tag === 'baul' ? T('Baúl compartido', 'Shared chest') : o.tag === 'pista' ? T('Pista', 'Clue') : o.tag === 'reliquia' ? T('Reliquia', 'Relic') : o.tag === 'altar' ? T('Altar', 'Altar') : o.tag === 'cofre' ? (cofrePideLlave(o) ? T('Cofre cerrado con llave', 'Locked chest') : T('Cofre', 'Chest')) : o.tag === 'santuario' ? T('Santuario', 'Shrine') : o.tag === 'pozo' ? T('Pozo', 'Well') : o.tag === 'romper' ? (o.id === 'com_barril_explosivo' ? T('Barril de aceite', 'Oil barrel') : T('Urna', 'Urn')) : o.tag === 'volcar' ? T('Brasero flojo', 'Loose brazier') : o.tag === 'libro' ? T('Libro maldito', 'Cursed book') : o.tag === 'restos' ? T('Restos', 'Remains') : o.tag === 'huella' ? T('Mirar', 'Look') : o.tag === 'mec3d' ? TT(o.dato?.nombre ?? ['', '']) : ''; if (n) textoDentro(n, (p.x0 + p.x1) / 2, p.y0 - 4, { alin: 'center', color: '#c0c0ff' }); }
  else if (p.tipo === 'portal') textoDentro(T('Portal', 'Portal'), (p.x0 + p.x1) / 2, p.y0 - 4, { alin: 'center', color: '#80b0ff' });
  void jj;
}
import { NPCS } from './datos/npcs';
const npcsNombre = (id: string) => NPCS[id]?.nombre ?? ['', ''];

// ------------------------------------------------------------------ arranque
async function arrancar() {
  pedirLetra(); pedirHudPintado(); // (la letra de leer y las piezas del HUD bajan con la portada)
  ajustar(); instalarEntrada();
  void partidaEnEnlace((() => { try { return JSON.parse(localStorage.getItem('marca.opciones') ?? '{}').idioma === 1; } catch { return false; } })());
  cargarOpciones(); cargarPartidas();
  alPrimerGesto(() => { Sonido.iniciar(); aplicarMusicaEstado(); pedirPersistencia(); });
  requestAnimationFrame(cuadro);
  if (ACTO3D && entraMenu3d()) { await aMenu3d(); return; } // (28 dic 2026: el menú sale ya, y lo del juego baja por detrás)
  try {
    await cargarBase();
    await esperarPortada();
  } catch (e) { console.error(e); cargaMsg = 'Error: ' + e; return; }
  prepararHud();
  if (ACTO3D) { ganchos(); const qs = new URLSearchParams(location.search), de = qs.get('heroe'), dos = /^[234]$/.test(qs.get('acto') ?? ''), nace = qs.get('acto') === '4' ? heroeActo4 : qs.get('acto') === '3' ? heroeActo3 : heroeActo2; /* (?heroe=monje: para probar con otro héroe; si no hay partida suya, la pone adelante. &acto=2, 3 o 4: la de prueba de ese acto) */ const suya = (h: DatosHeroe) => h.clase === de && (!dos || String(h.id).startsWith('acto' + qs.get('acto') + '-')); if (de && !(heroes[0] && suya(heroes[0]))) { const i = heroes.findIndex(suya); heroes.unshift(i >= 0 ? heroes.splice(i, 1)[0] : dos ? nace(de) : heroeActo1(de)); } if ((!heroes.length || sinCuerpo3d(heroes[0])) && !(window as any).__sinElegir3d) { await aElegir3d(false); return; } await jugar3d(heroes[0] ?? heroeActo1()); return; } // (la primera vez se elige con quién y se llega por el arco, después junto al fuego)
  let vista = false; try { vista = localStorage.getItem('marca.intro') === '1'; } catch { /* */ }
  estado = vista ? 'menu' : 'intro'; tEstado = 0; introT = 0; if (!vista) { if (introPeli()) { const hi = heroeDeIntro(); prepararPelicula(guionIntro(), hi); prepararIntroDe(hi); } else precargarCine('intro', 0); introEspera = Sonido.mudo(); }
  aplicarMusicaEstado(); ganchos();
}
/** (28 dic 2026) La página del acto 1 en 3D sale a su propia portada, no a la pantalla de héroes del juego de siempre (mostraba la arcanista de antes y dejaba crear clases que acá no tienen cuerpo). `__salidaVieja` lo de antes. */
function aLaPortada3d() { (window as any).__sinGuardar = true; try { sessionStorage.setItem('acto1.sale', '1'); } catch { /* nada */ } const v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;background:#020204;z-index:60;opacity:0;transition:opacity .35s'; document.body.appendChild(v); requestAnimationFrame(() => requestAnimationFrame(() => { v.style.opacity = '1'; })); setTimeout(() => location.reload(), 450); }
/** (acto 1 en 3D) Se juega con esta partida: pasa a ser la primera de la lista. `directo`: viene de elegir héroe, la llegada no espera otro toque. */
async function jugar3d(d: DatosHeroe, directo = false) { conLlaves(d); abreActo3(d); const i = heroes.indexOf(d); if (i > 0) heroes.splice(i, 1); if (i !== 0) heroes.unshift(d); guardarPartidas(); ponerPartidas3d(d); llego3d = false; directo3d = directo; const c = JSON.parse(JSON.stringify(d)); c.zona = empiezaEn(d).id; delete c.pos; await empezarPartida(c); }
let directo3d = false;
/** (28 dic 2026) La pantalla para elegir con quién se juega (mundo3d/elige3d.ts): la primera visita, y desde la portada. Todas las partidas viven en la lista de siempre: empezar de cero pone una nueva adelante y no borra ninguna. */
async function aElegir3d(vuelve: boolean) {
  j = null; cerrarPaneles(); estado = 'zona'; tEstado = 0; cargaK = 0; cargaActo = 1; cargaMsg = TT(['La última fogata', 'The Last Campfire']); empezarCarga(1); cerrarPaso(); await new Promise((r) => setTimeout(r, 30));
  await armaElige(heroes, IDI, { juega: (clase, d, acto) => { if (!d) { d = acto === 4 ? heroeActo4(clase) : acto === 3 ? heroeActo3(clase) : acto === 2 ? heroeActo2(clase) : heroeActo1(clase); if (heroes.some((h) => h.id === d!.id)) d.id = 'acto1-' + Date.now().toString(36); } void jugar3d(d, true); }, vuelve: vuelve ? () => aLaPortada3d() : null }, (k) => { cargaK = k; });
  Sonido.musica(MUSICA_ACTO(1, 'pueblo') as any); Sonido.ambiente('lluvia'); while (tEstado < 0.5) await new Promise((r) => setTimeout(r, 30)); estado = 'elige3d'; tEstado = 0; abrirPaso();
}
/** (28 dic 2026) El menú de la página del acto 1 en 3D: el espejo de sangre (mundo3d/menu3d.ts). Sale antes de que baje nada del juego: eso se trae por detrás, y lo que se elige lo espera. No sale con `?heroe=`, ni en las pruebas que
 *  entran derecho (`__sinLlegada3d`, `__sinElegir3d`), ni con `__menuSangreViejo` (la portada del fuego). */
const entraMenu3d = () => menuSangre() && !new URLSearchParams(location.search).get('heroe') && !(window as any).__sinElegir3d && !(window as any).__sinLlegada3d;
let base3d: Promise<void> | null = null;
const traeBase3d = () => (base3d ??= cargarBase().then(() => { prepararHud(); }).catch((e) => { base3d = null; throw e; }));
async function aMenu3d() {
  ganchos(); const linea = (d: DatosHeroe): [string, string] => { const q = nombre3d(d), r = resumenDe(d); return [`${q} · ${r[0]}`, `${q} · ${r[1]}`]; };
  const tras = (f: () => Promise<void>) => () => { void (async () => { for (let i = 0; ; i++) { try { await traeBase3d(); break; } catch (e) { if (i > 4) { reportarFallo(e, 'base'); location.reload(); return; } await new Promise((r) => setTimeout(r, 1500)); } } cierraMenu3d(); await f(); })(); };
  await abreMenu3d({ idi: () => IDI, resumen: () => (heroes.length ? linea(heroes[0]) : null), seguir: tras(() => (sinCuerpo3d(heroes[0]) ? aElegir3d(true) : jugar3d(heroes[0], true))), elegir: tras(() => aElegir3d(true)), opciones: () => { opcionesDesde = 'menu3d'; estado = 'opciones'; reiniciarOpciones(); }, idioma: () => { opciones.idioma = IDI ? 0 : 1; fijarIdioma(opciones.idioma); guardarOpciones(); }, volumen: () => opciones.efectos, actos: () => Math.max(0, ...heroes.map((d) => actoAlcanzado(d) - 1)) });
  estado = 'menu3d'; tEstado = 0; try { if (sessionStorage.getItem('acto1.sale')) { sessionStorage.removeItem('acto1.sale'); setTimeout(() => ofrecerCopia(IDI === 1, () => estado === 'menu3d'), 3600); } } catch { /* nada */ } /* (volvió de jugar: acá la copia de la partida no tapa nada) */ Sonido.ambiente('cueva'); setTimeout(() => { void traeBase3d().catch(() => { /* se vuelve a pedir al elegir */ }); }, 2700); // (después de la entrada: leer el manifiesto traba un cuadro)
}
let foto3d: Foto | null = null;
/** La pausa de la página del acto en 3D, en la losa (mundo3d/pausa3d.ts): el mundo queda quieto y ni se pinta; atrás está su última foto, sin el HUD. */
function pausaLosa(jj: Juego, dt: number) {
  if (!enPausa3d()) { if (!foto3d) enMundo(() => dibujarMundo(jj, 0, tiempo)); Sonido.latido(false); Sonido.dronJefe(0); abrePausa3d(opsPausa(jj, dicePausa3d, () => { foto3d = fotoPausa3d(); opcionesDesde = 'juego'; estado = 'opciones'; ui.izq = null; }, () => { guardar(); avisoGuardado = performance.now(); }), foto3d); foto3d = null; }
  try { entorno(jj, dt, 0.45); } catch { /* el sonido nunca corta el juego */ } if (pasoPausa3d(dt) && ui.izq === 'menu' && estado === 'juego') ui.izq = null; dibujarCursor('senalar');
}
/** Lo que la portada dice de tu partida, y el botón para cambiar de héroe. */
function ponerPartidas3d(d: DatosHeroe) {
  const q = nombre3d(d), r = resumenDe(d); partidas3d.resumen = (d as any).llego3d || heroes.length > 1 ? [`${q} · ${r[0]}`, `${q} · ${r[1]}`] : null; partidas3d.elegir = () => { void aElegir3d(true); };
}
/** Los ganchos de las pruebas. */
function ganchos() {
  (window as any).__juego = () => j;
  (window as any).__estado = () => estado;
  import('./juego/mundo').then((m) => { (window as any).__mundo = m; });
  // (la tormenta, render/lluvia.ts: el rayo que cae a la vista baja del cielo con su arco y sus chispas; no le pega a nadie)
  alCaer.f = (jj, x, y) => { jj.efectos.push({ id: 'arco_cadena', x: x + (Math.random() - 0.5) * 1.6, y: y - 0.8, x2: x, y2: y, t: 0, dir: 0, escala: 1, z: 0, dur: 0.34, za: 300, zb: 0, suelo: true, cielo: true, sem: Math.floor(Math.random() * 1e6) } as any); particulas(jj, x, y, 16, 'chispa', '#cfe0ff', 1.2, 4); };
  (window as any).__U = { hablarCon, abrirTienda, ui, rectPanel, compacto, cerrarPaneles };
  (window as any).__hud = () => ({ hud: { ...hud }, etiquetas: etiquetasMundo.map((e) => ({ ...e })) });
  (window as any).__A = Assets;
  // ganchos para las pruebas del build de producción
  Promise.all([import('./juego/heroe'), import('./juego/objetos'), import('./datos/objetos_datos'), import('./motor/pintor'), import('./juego/objetos_d2'), import('./juego/identificar'), import('./juego/objetos_d2_mundo'), import('./datos/monstruos')]).then(([H, O, D, P, D2, ID, D2M, MON]) => { (window as any).__T = { H, O, D, P, D2, ID, D2M, MON }; });
  (window as any).__ir = (id: string, e: string) => irAZona(id, e);
  (window as any).__guardarYa = () => { try { guardar(); } catch { /* nada */ } };
  (window as any).__memoriaAtlas = () => Assets.memoriaAtlas();
  (window as any).__memoriaRel = () => Assets.memoriaRel();
  (window as any).__pueblo = () => (j ? estadoPueblo(j) : []); // (pueblo vivo: qué hace cada PNJ, para las pruebas)
  (window as any).__cajasPueblo = () => (j ? cajasPueblo(j) : null); // (t2500: las siluetas de la gente y de lo fijo)
  (window as any).__ui = ui; (window as any).__guardar = () => guardar();
  (window as any).__mejora = (o: any) => { const j = (window as any).__juego?.(); return j ? mejoraCacheada(j.heroe.d, o) : null; };
  (window as any).__historia = { entreacto: (n: number) => empezarEntreacto(n), revelacion: (luegoFinal = false) => empezarRevelacion(luegoFinal), final: () => { estado = 'final'; finalT = 0; }, t: (s: number) => { entreT = s; revT = s; finalT = s; } };
  (window as any).__vista = () => { const c = document.getElementById('juego') as HTMLCanvasElement; return { W, H, ZM, cw: c.width, ch: c.height }; };
  (window as any).__aPant = (x: number, y: number) => { const [a, b] = aPantUI(x, y); const r = (document.getElementById('juego') as HTMLCanvasElement).getBoundingClientRect(); return [r.left + a * r.width / W, r.top + b * r.height / H]; };
  (window as any).__pick = () => pickEncima && { tipo: pickEncima.tipo, id: (pickEncima.ref as any)?.def?.id };
}
function aplicarMusicaEstado() { Sonido.musica(estado === 'intro' ? 'intro' : estado === 'juego' && j ? (MUSICA_ACTO(j.zona.acto, j.zona.tipo) as any) : 'menu'); }
void lugarEn; void COFRE_W; void COFRE_H; void crearObjeto; void dibujarPaneles;
arrancar();

/** Prueba: fija la variante de la catedral (sellada, entera o herida) por encima de la historia; sin argumento vuelve a la historia. */
let catedralForzada: string | null = null;
(window as any).__catedral = (v?: string) => { catedralForzada = v || null; return catedralForzada; };

/** (27 dic 2026) El HUD de la zona a la que se llega, pintado una vez debajo de la pantalla del viaje: hornea sus piezas y forja las letras nuevas (el nombre de la zona, la misión). Sin ratón ni teclas: nada se aprieta. */
function hudEscondido(jj: Juego) {
  const de = { ...E }; Object.assign(E, { x: -9999, y: -9999, izq: false, der: false, clicIzq: false, clicDer: false, soltoIzq: false, soltoDer: false, rueda: 0, teclas: new Set(), pulsadas: new Set() });
  ctx.save(); try { dibujarMapa(jj, false); dibujarArriba(jj, null); dibujarHud(jj, tiempo); } catch { /* se pinta de verdad al entrar */ } finally { ctx.restore(); Object.assign(E, de); }
}
/**
 * El HUD de abajo: la barra de siempre (PC) o el táctil, o el HUD forjado si está encendido (window.__hudNuevo u
 * opciones.hud = 'forja'). Con el forjado, la PC con pantalla táctil sigue con el panel de PC (que también se toca):
 * manda el aparato (puntero fino) y no el último toque.
 */
function dibujarHud(jj: Juego, tiempo: number) {
  // (pruebas, el lab de propuestas del HUD del teléfono, t3910: el mundo sin el HUD de abajo, con la cámara de siempre)
  if ((window as any).__labSinHud) { if (E.tactil) fijarAltoHud(altoHudTactil()); return; }
  { const q = ((window as any).__inv3d?.rect() ?? ((window as any).__hab3d?.lado() ? (window as any).__hab3d.rect() : null)) as number[] | null; const z = (((window as any).__per3d?.rect() ?? (window as any).__trato3d?.rect())?.[2] ?? 0) as number; if (q || z) { ctx.save(); ctx.beginPath(); ctx.rect(z, 0, (q ? q[0] : W) - z, H); ctx.clip(); } dibujarHud0(jj, tiempo); if (q || z) ctx.restore(); } // (con el inventario en 3D abierto, el HUD va a su izquierda)
  // el registro entero (H, su placa o su botón táctil), encima del HUD
  if (hudForja()) panelRegistro(jj, aparatoTactil());
}
function dibujarHud0(jj: Juego, tiempo: number) {
  delete hud.forjaMsg;
  if (hudForja()) {
    // (pantalla baja con un panel abierto: dibujarBarra borra sus rectángulos y no dibuja nada, como siempre)
    // (__hudVisto: el que se dibujó en este cuadro, para las pruebas)
    if (!aparatoTactil()) { if (compacto() && (ui.izq || ui.der)) dibujarBarra(jj, tiempo); else if (!dibujarHudForja(jj, tiempo)) { fijarAltoHud(96); dibujarBarra(jj, tiempo); (window as any).__hudVisto = 'clasico'; } else (window as any).__hudVisto = hudRoseton() ? 'roseton' : 'forjado'; return; }
    fijarAltoHud(altoHudTactil()); dibujarHudTactil(jj, tiempo); (window as any).__hudVisto = hudRoseton() ? 'roseton' : 'forjado'; return; // (el teléfono en pelea: el héroe al medio del alto, ui/movil_pelea.ts)
  }
  fijarAltoHud(96); (window as any).__hudVisto = 'clasico';
  if (E.tactil) { fijarAltoHud(altoHudTactil()); dibujarHudTactil(jj, tiempo); } else dibujarBarra(jj, tiempo);
}
/**
 * El Libro de Odrán en el HUD: en PC una pluma chica junto al mapa cuando hay algo sin leer (late cuando Odrán acaba de
 * anotar); en táctil un botón siempre, junto al del registro (es la única manera de abrirlo sin teclado). Se toca y abre.
 */
function botonLibro(jj: Juego, t: number) {
  delete hud.libroBtn;
  if (ui.izq || ui.der || ui.mapa || jj.heroe.muerto) return;
  let r: [number, number, number, number];
  if (aparatoTactil() || E.tactil) {
    const rg = hud.registroBtn as [number, number, number, number] | undefined; if (!rg) return;
    r = [rg[0] + rg[2] + 6, rg[1], rg[2], rg[3]];
    if (hudPintado()) { const ap = E.izq && E.x >= r[0] && E.y >= r[1] && E.x < r[0] + r[2] && E.y < r[1] + r[3]; placaPintada(r, 'libro', ap, avisoHud.nuevo && avisoHud.t < 8 && Math.sin(t * 6) > 0); if (avisoHud.nuevas > 0) avisoPlaca(r, t); hud.libroBtn = r; }
    else {
    ctx.fillStyle = 'rgba(14,8,6,0.72)'; ctx.fillRect(r[0], r[1], r[2], r[3]);
    ctx.fillStyle = 'rgba(200,160,80,0.35)'; ctx.fillRect(r[0], r[1], r[2], 1); ctx.fillRect(r[0], r[1] + r[3] - 1, r[2], 1); ctx.fillRect(r[0], r[1], 1, r[3]); ctx.fillRect(r[0] + r[2] - 1, r[1], 1, r[3]);
    iconoLibro(r[0] + r[2] * 0.14, r[1] + r[3] * 0.14, r[2] * 0.72, t);
    hud.libroBtn = r; }
  } else {
    if (avisoHud.nuevas <= 0 && !avisoHud.nuevo) return;
    const pin = hudPintado(), s2 = pin ? 28 : 22; r = [W - (pin ? 190 : 180) - s2 - 10, pin ? 4 : 8, s2, s2];
    if (pin) { placaPintada(r, 'libro', false, avisoHud.nuevo && avisoHud.t < 8 && Math.sin(t * 6) > 0); avisoPlaca(r, t); } else iconoLibro(r[0], r[1], s2, t);
  }
  if (E.x >= r[0] && E.y >= r[1] && E.x < r[0] + r[2] && E.y < r[1] + r[3]) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; cerrarPaneles(); alternarLibro(jj.heroe.d); } }
}
/** ¿El aparato es de dedo (teléfono, tableta)? Un PC con pantalla táctil tiene puntero fino y no cuenta. */
function aparatoTactil() { if (esIOS && !(window as any).__ipadViejo) return dedo(); /* (un iPad con teclado, trackpad o lápiz también dice «puntero fino») */ return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; }
