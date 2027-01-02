// La interfaz dentro del juego: barra de abajo con orbes, cinturón y habilidades; inventario, ficha, habilidades,
// cofre, tiendas, diálogos, piedras de viaje, misiones, mapa y menú.
import { pasoCerrado } from '../mundo3d/muestra';
import { mundo3dDe, puede3d } from '../mundo3d/escena3d';
import { bajando3d } from './pide3d';
import { hudPintado, marcoMinimapa, misionPintada, penumbra, aroMinimapa, placaEnemigo } from './hud_piezas';
import { vozAbajo } from './historia_ui';
import { panelHoja, botonHoja, tituloFicha, opcionesHeroePropio, usarOlvido, marcasCaida } from './heroe_propio';
import { esOlvido, esCirio, reinicioViejo, prepararVitDon, sumarVitDon } from '../juego/reinicio';
import { tituloDe, nombreConTitulo } from '../juego/titulos';
import { ocultaMision, preguntaDe, preguntar, sinPiedra } from '../juego/piedra';
import { hablaVino, vieneDe } from '../juego/piedra_final';
import { filaContigo, pieVino, textoLevantate } from './piedra_ui';
import { iconoPintado } from './iconos_hab';
import { ctx, W, H, E, RES, pulso, ESCALA, hudForja } from '../nucleo/lienzo';
import { barraJefeForja, dintelPausa, jefeEnPantalla } from './forja_jefe';
import { espacio } from './hud_forja';
import { mensajesForja, alternarRegistro } from './registro';
import { iconoPixel } from './forja_habilidad';
import { marcaNpc } from '../juego/historia';
import { marcoForjado, botonForjado, barraInferior, orbe, zonasBarra, ladoOrbe, barraJefe, cursores, cartelMuerte, panelInventario, EQUIPO as EQUIPO_HUD, CELDA_INV, BOLSA as BOLSA_HUD, type ObjetoInv } from '../../../src/engine/gotico/hud';
import { aLoot, arma3dDe } from './loot';
import { deslizar, marcoDesliz, olvidarDesliz, sinScroll } from './ficha_scroll';
import { texto, T, TT, IDI, marco, titulo, boton, dentro, icono, desc3D, precalentarIconos, panelCaliente, calentarPanel, DEDO, dedoLocal, iconoThor, lineasObjeto, tooltip, cacheRaster, rasterACanvas, envolver, ancho, TITULO, FUENTE } from './comun';
import { textoGotico } from './texto_gotico';
import { dibujarSello } from './forja_menu';
import { CLASES, nombreClaseDe, HABILIDADES, habilidadesDe, ATAQUE, TIERS, ESCALA_HECHIZOS, type Habilidad } from '../datos/clases';
import { NPCS } from '../datos/npcs';
import { MISIONES, ZONAS, PUEBLO_DE, type Mision, type Premio } from '../mundo/actos';
import { rumboSalida, nombreDestino, verboRumbo, nivelMazmorra, variosNiveles, type Rumbo } from '../mundo/rumbos';
import { MONSTRUOS } from '../datos/monstruos';
import { saludoDe, conCola, relatoDe, ofertaDe, entregaDe, activaDe, aceptar, textoHecho, eleccionDe, hist, avanceDe, decidir, finalCompleto, quienDa } from '../juego/historia';
import { panelCodice } from './codice';
import { alternarLibro } from './libro';
import { miniTactil, rectJefeTactil, disposicion } from './hud_tactil';
import { kJefe, esTelefono, movilViejo } from './movil_pelea';
import { mapaSinHud, etiquetasMapaNuevas, menusMovil } from './movil_menus';
import { viejo3, lineasTactil, unaVez, sinTeclas } from './movil3';
import { viejo4 } from './movil4';
/** (tanda 3) un texto de ayuda sin teclas en el táctil */
const sinTecla = (x: string) => sinTeclas(x, E.tactil) ?? '';
import { cambiarArmas, sinArmas2 } from '../juego/armas2';
import { EPILOGOS } from '../mundo/decisiones';
import { cuantoMejora, mejoraCacheada, type Mejora } from '../juego/mejora';
import { colorObj, crearObjeto, crearPocion, crearPergamino, engarzar, baseDe, textoStat, crearUnicoId, type Objeto } from '../juego/objetos';
import { avisoVoz } from '../audio/aviso_voz';
import { BASES } from '../datos/objetos_datos';
import type { DatosHeroe } from '../juego/heroe';
import { pilaCinturon, CASILLAS, BOLSA_W, BOLSA_H, equipoVisual, ropaBase, cuerpoDe, libre, cumpleReq, nivelHab, puedeAprender, xpPara, NIVEL_MAX, recoger, type Casilla, type EnBolsa, nivelEnDificultad, cant, apilable, partir, alCinturon, meterEnBolsa, tiposCinturon, PILA_BOLSA, type TipoPocion } from '../juego/heroe';
import { recalc, usarPocion, beberPocion, noRellenar, abrirPortal, costoMana, danoHab, habilidadDe, msg, frascosMax, ventanaCombo, cadaveresCerca, MAX_CARGAS, colorElem, thorDe, tramoThor, type Juego, type Monstruo } from '../juego/mundo';
import { cuadrosMonstruo, dibujar as dibujarCuadro } from '../motor/assets';
import { Sonido } from '../audio/sonido';
import { R, entero } from '../nucleo/azar';
import { dibujarRoseton } from './sello_nivel';
import { munecoInventario, girarMuneco, fijarGiroGrande } from './muneco';
import { textoPixel, anchoPixel } from './letra_pixel';

export type PanelId = 'inv' | 'pers' | 'habs' | 'cofre' | 'tienda' | 'dialogo' | 'viaje' | 'misiones' | 'codice' | 'menu' | 'elegirHab' | 'relicario' | 'favor' | 'hoja' | null;
export const ui = {
  izq: null as PanelId, der: null as PanelId, mapa: false, mano: null as Objeto | null,
  npc: null as string | null, dialogoTexto: null as string | null, tienda: [] as EnBolsa[], tiendaTipo: 'herrero' as 'herrero' | 'curandera' | 'vidente', pestana: 0,
  elegirLado: 'izq' as 'izq' | 'der', /** El atajo que se está llenando desde la elección (clic derecho en una casilla), o -1. */ elegirAtajo: -1, ramaHab: 0, cofre: [] as EnBolsa[], encima: null as any, sobreUI: false,
  confirmar: null as null | { txt: string; si: () => void },
  /** Táctil: la ficha del objeto tocado en la tienda o la bolsa (comprar, equipar, mover... con botones aparte). */
  ficha: null as null | { e: EnBolsa; tipo: 'tienda' | 'bolsa' | 'cofre' | 'equipo'; todos: EnBolsa[]; cas?: Casilla },
};
export const COFRE_W = 10, COFRE_H = 8;
import { hud } from './hud_rects';
import { registrarUI, puedeIdentificarYa, identificarYa, encimaRejilla, clicIzqBolsaD2, clicDerBolsaD2, soltarSobreD2, clicEquipoD2, panelRelicario, panelFavor, premioD2, alHablarD2, opcionesD2, precioVentaD2, noSeVende, lineasD2, modoId } from './objetos_d2_ui';
import { stockCurandera, reponer, esTomo, esPergaminoId, esRelicario, esLanzable } from '../juego/objetos_d2';
import { sinIdentificar } from '../juego/identificar';
import { pintarObjeto, tieneOleo } from './oleo_objetos';
import { cacheIconos3D } from '../../../src/engine/gotico/iconos3d';
// (reglas de Diablo 2, 29 nov 2026: ver reglas_ui.ts)
import { lineaInmune, pestanasArmas, panelMerc, menuMerc, calaveraCuerpo, malesSuelto, fraccionAguante } from './reglas_ui';
import { cadaveresEn } from '../juego/cadaveres';
import { enviarInforme } from '../nucleo/informe';
import type { OpPausa } from '../mundo3d/pausa3d';
import { bannerJefe } from '../render/jefes_mundo';
import { copaAunUI } from '../render/jefe_aunsaar_mundo';
const BAR_H = 120;
const barraY = () => H - BAR_H;
const barraX = () => Math.round((W - 800) / 2);
const panelY = () => Math.max(0, Math.round((H - BAR_H - 432) / 2));


let cursoresC: Record<string, { c: HTMLCanvasElement; a: [number, number] }> | null = null;
let orbes: Record<string, HTMLCanvasElement[]> | null = null;
/** Los cursores y, solo si se van a ver (el HUD clásico), los orbes de siempre: pintarlos era un tercio de segundo del teléfono al abrir. */
export function prepararHud(conOrbes = false) {
  if (!cursoresC) { cursoresC = {}; for (const c of cursores()) cursoresC[c.id] = { c: rasterACanvas(c.img), a: c.ancla }; }
  if (conOrbes && !orbes) { orbes = {}; for (const t of ['vida', 'mana', 'veneno', 'helado'] as const) { orbes[t + '1'] = []; orbes[t + '0'] = []; for (let f = 0; f < 8; f++) { orbes[t + '1'].push(rasterACanvas(orbe(t, 0.985, f))); orbes[t + '0'].push(rasterACanvas(orbe(t, 0, f))); } } }
}
export function dibujarCursor(tipo: string, j: unknown = null, pick: unknown = null) {
  (globalThis as any).__hab3d?.golpes(); // (el botón que recibió un poder, mundo3d/habilidades3d.ts)
  if (ui.mano && (globalThis as any).__inv3d?.mano()) return; // (la página en 3D: lo que llevas pesa y sigue a la mano, mundo3d/inventario3d.ts)
  if ((window as any).__puntero3d?.(tipo, j, pick)) return; // (la página en 3D: la garra de hierro, mundo3d/puntero3d.ts. `__punteroViejo` este de siempre)
  if (E.tactil && !ui.mano) return;
  if (ui.mano) {
    // lo que está en la mano cuelga de su casilla de arriba a la izquierda (como en Diablo 2): el cursor en el centro de
    // esa casilla y el resto hacia abajo y a la derecha. Sobre una rejilla se pega a las casillas donde va a caer (lo que
    // se ve es lo que pasa). En el táctil, mientras se arrastra, va arriba del dedo (`ui.alzado`, lo pone main.ts).
    const C = CELDA_INV * escPanel(), w = Math.round(ui.mano.w * C), h = Math.round(ui.mano.h * C), en = (ui as any).manoEn as { x: number; y: number } | null;
    const viejo = (window as any).__arrastreViejo;
    const x0 = viejo ? E.x - 14 : en ? en.x : Math.round(E.x - C / 2), y0 = viejo ? E.y - 14 : en ? en.y : Math.round(E.y - ((ui as any).alzado ?? 0) - C / 2);
    (ui as any).manoEn = null;
    if (en && !viejo) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x0 + 3, y0 + 3, w, h); ctx.restore(); }
    icono(ui.mano, x0, y0, viejo ? ui.mano.w * 29 : w, viejo ? ui.mano.h * 29 : h);
    if (cant(ui.mano) > 1) texto(String(cant(ui.mano)), x0 + w - 2, y0 + h - 3, { tam: 11, alin: 'right', color: '#fff' });
    (window as any).__manoDibujo = { x: x0, y: y0, w, h, cx: E.x, cy: E.y - ((ui as any).alzado ?? 0) };
    return;
  }
  const c = cursoresC?.[tipo] ?? cursoresC?.senalar;
  if (c) ctx.drawImage(c.c, Math.round(E.x - c.a[0]), Math.round(E.y - c.a[1]));
}

// ------------------------------------------------------------------ iconos de habilidad (propios)
/** Un orbe de vida o maná del HUD dibujado a cualquier tamaño (lo usa el HUD táctil). */
export function orbeHud(tipo: string, k: number, x: number, y: number, s: number, f: number) {
  prepararHud(true); if (!orbes) return;
  const S = ladoOrbe();
  ctx.drawImage(orbes[tipo + '0'][f], x, y, s, s);
  const corte = S * (1 - Math.max(0, Math.min(1, k))) * 0.86 + S * 0.07;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y + corte * s / S, s, s - corte * s / S); ctx.clip(); ctx.drawImage(orbes[tipo + '1'][f], x, y, s, s); ctx.restore();
}
/** Solo el glifo de la habilidad, centrado en (cx, cy), sin fondo ni marco. */
export const glifoHab = (hb: Habilidad, cx: number, cy: number, s: number, apagado = false) => iconoHab(hb, cx - s / 2, cy - s / 2, s, apagado, true, true);
/** Pega un ícono a puntos enteros del aparato (pixel art: sin suavizar) si la transformación es una escala; si no, suavizado. */
function pegarIcono(pintar: (lado: number) => HTMLCanvasElement, x: number, y: number, s: number) {
  const tr = ctx.getTransform();
  if (tr.b === 0 && tr.c === 0 && tr.a > 0 && Math.abs(tr.a - tr.d) < 1e-6) {
    const k = tr.a, px = Math.round(x * k + tr.e), py = Math.round(y * k + tr.f), ds = Math.round((x + s) * k + tr.e) - px;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(pintar(ds), px, py, ds, ds); ctx.restore(); return;
  }
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; (ctx as any).imageSmoothingQuality = 'high';
  ctx.drawImage(pintar(Math.round(s)), x, y, s, s); ctx.imageSmoothingEnabled = su;
}
/** El icono entero en un disco de radio r (fondo de su elemento y motivo, sin marco: el botón redondo pone su aro). */
export function discoHab(hb: Habilidad, cx: number, cy: number, r: number, apagado = false) {
  pegarIcono((l) => iconoPintado(hb, l, apagado, true, false, true), cx - r, cy - r, r * 2);
}
export function iconoHab(hb: Habilidad, x: number, y: number, s: number, apagado = false, redondo = false, soloGlifo = false) {
  // el icono es pixel art pintado al tamaño en que se ve (ver iconos_hab.ts): fondo del elemento, motivo con luz y contorno,
  // y el marco de bronce (oro en las definitivas)
  pegarIcono((l) => iconoPintado(hb, l, apagado, redondo, soloGlifo), x, y, s);
}

/**
 * El nivel del héroe: un rosetón forjado (hierro, latón y esmalte, con el número en cifras de pixel) en la punta de la
 * ojiva del orbe de vida, con un canal de oro que se llena con la experiencia hacia el nivel siguiente (en el táctil va
 * entre los orbes). Al subir de nivel arde unos segundos. Ver ui/sello_nivel.ts.
 */
let pistaNivel: (() => void) | null = null;
/** (30 nov 2026) Cuándo se mostró la pista del rosetón: «Forjando tu equipo» (main.ts) no se dibuja encima. */
export let pistaRosetonT = -1e9;
export function selloNivel(d: DatosHeroe, cx: number, cy: number, esc: number, t: number) {
  const a = xpPara(d.nivel), b = xpPara(d.nivel + 1);
  dibujarRoseton(d.nivel, d.nivel >= NIVEL_MAX ? 1 : (d.xp - a) / Math.max(1, b - a), cx, cy, esc, t);
}

/** La pista del rosetón (nivel y experiencia) si el puntero está a menos de r del centro: se dibuja al final de la barra. */
export function pistaRoseton(d: DatosHeroe, cx: number, cy: number, r: number) {
  (window as any).__roseton = [cx, cy, r];
  if (ui.mano || Math.hypot(E.x - cx, E.y - cy) >= r) return;
  pistaRosetonT = performance.now();
  pistaNivel = () => tooltip(lineasNivel(d), cx, cy - r);
}
/** Las líneas de la pista del rosetón: el nombre con su título, el nivel y la experiencia. */
export function lineasNivel(d: DatosHeroe): [string, string][] {
  const x0 = xpPara(d.nivel), x1 = xpPara(d.nivel + 1), max = d.nivel >= NIVEL_MAX;
  return [...(tituloDe(d) ? [[nombreConTitulo(d, IDI), '#ffb050'] as [string, string]] : []), [`${T('Nivel', 'Level')} ${d.nivel}`, '#f0d078'], max ? [T('Nivel máximo', 'Maximum level'), '#c8b890'] : [`${T('Experiencia', 'Experience')}: ${d.xp.toLocaleString()} / ${x1.toLocaleString()}  (${Math.max(0, Math.min(100, Math.floor((100 * (d.xp - x0)) / Math.max(1, x1 - x0))))} %)`, '#d8c8a0'],
    ...(max ? [] : [[`${T('Faltan', 'Next level in')} ${Math.max(0, x1 - d.xp).toLocaleString()}`, '#a09070'] as [string, string]])];
}
/** Lo que hace el botón de un poder (izquierdo o derecho) bajo el puntero: su ficha y, con clic, la elección. */
export function casillaPoder(j: Juego, lado: 'izq' | 'der', x: number, y: number, w: number, h: number) {
  if ((globalThis as any).__hab3d?.boca(lado, x, y, w, h)) return; // (con un sello de las habilidades en la mano, el botón lo espera)
  if (!dentro(x, y, w, h)) return;
  const hb = habilidadDe(j.heroe.d[lado]);
  // la ficha entera del poder que está puesto en el botón: qué hace, cuánto pega y cómo se usa
  if (!E.tactil && !ui.mano) fichaBarra = [...lineasHab(j, hb, false), ['', ''], [lado === 'izq' ? T('Botón izquierdo del ratón · clic acá para cambiarlo', 'Left mouse button · click here to change it') : T('Botón derecho del ratón · clic acá para cambiarlo', 'Right mouse button · click here to change it'), '#a09070']];
  if (E.clicIzq) { ui.izq = null; ui.der = 'elegirHab'; ui.elegirLado = lado; ui.elegirAtajo = -1; E.clicIzq = false; }
}
/** La tecla de cada atajo (5 a 9, 0 y F7 a F10). */
export const teclaAtajo = (i: number) => (i < 5 ? `${i + 5}` : i === 5 ? '0' : `F${i + 1}`);
/** Pone un poder en el atajo i (y lo saca de otro atajo si ya estaba: cada poder en una sola tecla). */
function ponerAtajo(d: DatosHeroe, i: number, id: string) { d.atajos = d.atajos.map((a) => (a === id ? null : a)); d.atajos[i] = id; }
/** Lo que hace un atajo bajo el puntero: ficha, y con clic lo pone en el botón derecho (o abre la elección si está vacío). */
export function casillaAtajo(j: Juego, i: number, x: number, y: number, w: number, h: number) {
  if ((globalThis as any).__hab3d?.boca(i, x, y, w, h)) return;
  if (!dentro(x, y, w, h)) return;
  const hh = j.heroe, id = hh.d.atajos[i];
  if (id && !E.tactil) fichaBarra = [...lineasHab(j, habilidadDe(id), false), ['', ''], [`${T('Tecla', 'Key')} ${teclaAtajo(i)} ${T('o clic: ponerlo en el botón derecho', 'or click: set it on the right button')}`, '#a09070'], [T('Clic derecho: cambiar el poder de este atajo', 'Right click: change this hotkey\'s skill'), '#a09070']];
  else if (id) texto(TT(habilidadDe(id).nombre), x + w / 2, y - 6, { alin: 'center', tam: 12, color: '#fff' });
  else if (!E.tactil && !ui.mano) fichaBarra = [[`${T('Atajo', 'Hotkey')} ${teclaAtajo(i)}`, '#f0d078'], [T('Clic: elegir el poder de este atajo', 'Click: choose this hotkey\'s skill'), '#a09070']];
  const abrir = () => { ui.izq = null; ui.der = 'elegirHab'; ui.elegirLado = 'der'; ui.elegirAtajo = i; Sonido.efecto('click'); };
  if (E.clicDer && !ui.mano) { E.clicDer = false; abrir(); }
  else if (E.clicIzq) { E.clicIzq = false; if (id) { hh.d.der = id; recalc(j); Sonido.efecto('click'); } else abrir(); }
}
/** Una casilla del cinturón bajo el puntero: su pista, levantar o soltar la pila, beberla, a la bolsa o cambiar el tipo. */
export function casillaCinturon(j: Juego, i: number, x0: number, y0: number, w: number, hgt: number) {
  if (!dentro(x0, y0, w, hgt)) return;
  const h = j.heroe, o = h.d.cinturon[i], tipos = tiposCinturon(h.d);
  if (o && !ui.mano) tooltip([...lineasObjeto(o), ...lineaCantidad(o), [T('Shift + clic: a la bolsa', 'Shift + click: to bag'), '#a09070']], E.x, y0);
  else if (!o && !ui.mano) tooltip([[`${T('Columna de', 'Column for')} ${TT(NOMBRE_POCION[tipos[i]])}`, COLOR_POCION[tipos[i]]], [T('Clic derecho: cambiar el tipo', 'Right click: change the type'), '#a09070']], E.x, y0);
  if (E.clicIzq) {
    E.clicIzq = false;
    if (!ui.mano) { if (o) { if (E.shift) cinturonABolsa(j, i); else { ui.mano = o; h.d.cinturon[i] = null; noRellenar(j, i); levantadoDe(null); Sonido.efecto('click'); } } }
    else if (ui.mano.tipo !== 'pocion') Sonido.efecto('negado');
    else soltarEnCinturon(j, i);
  } else if (E.clicDer) {
    E.clicDer = false;
    if (o) usarPocion(j, i);
    else if (!ui.mano) { tipos[i] = TIPOS_POCION[(TIPOS_POCION.indexOf(tipos[i]) + 1) % TIPOS_POCION.length]; Sonido.efecto('click'); }
  }
}
/** La ficha del poder y la pista del nivel que dejaron las casillas de este cuadro, encima de la barra (by: su borde de arriba). */
export function fichasBarra(by: number) {
  if (fichaBarra) { const hh = fichaBarra.length * 15 + 12; let w = 0; for (const [q] of fichaBarra) w = Math.max(w, ancho(q, 12)); w += 20;
    const tx = Math.max(4, Math.min(W - w - 4, E.x - w / 2)), ty = Math.max(4, by - hh - 6);
    ctx.fillStyle = 'rgba(6,5,4,0.96)'; ctx.fillRect(tx, ty, w, hh); ctx.strokeStyle = '#8a6e3c'; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, hh - 1);
    fichaBarra.forEach(([q, c], i) => { if (q) texto(q, tx + 10, ty + 18 + i * 15, { color: c, tam: 12 }); else { ctx.fillStyle = '#3a3024'; ctx.fillRect(tx + 10, ty + 11 + i * 15, w - 20, 1); } });
    fichaBarra = null; }
  if (pistaNivel) { pistaNivel(); pistaNivel = null; }
}
/** Golpe y Poder grandes para tocar con el dedo (la barra de PC en una pantalla táctil). (bx2, by2): el centro de Poder. */
export function botonesTactilesBarra(j: Juego, bx2: number, by2: number) {
  delete hud.golpe; delete hud.poder;
  if (!E.tactil || ui.izq || ui.der) return;
  const h = j.heroe, r = 34;
  for (const [i, lado, txt] of [[0, 'der', T('Poder', 'Skill')], [1, 'izq', T('Golpe', 'Hit')]] as [number, 'izq' | 'der', string][]) {
    const cx = bx2 - i * 84, cy = by2 - i * 30;
    hud[i ? 'golpe' : 'poder'] = [cx - r, cy - r, r * 2, r * 2 + 18];
    ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#a08050'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    iconoHab(habilidadDe(h.d[lado]), cx - 18, cy - 18, 36);
    texto(txt, cx, cy + r + 12, { alin: 'center', tam: 11 });
    if (E.clicIzq && Math.hypot(E.x - cx, E.y - cy) < r) { E.clicIzq = false; (ui as any).tactilHab = lado; }
  }
  if (dentro(bx2 - 130, by2 - 70, 170, 130)) ui.sobreUI = true;
}

// ------------------------------------------------------------------ barra de abajo
export function dibujarBarra(j: Juego, t: number) {
  // pantalla baja con un panel abierto: la barra no se dibuja (taparía el panel)
  for (const k of ['agresivo', 'golpe', 'poder', 'barra']) delete hud[k];
  if (compacto() && (ui.izq || ui.der)) return;
  prepararHud(true);
  const h = j.heroe, bx = barraX(), by = barraY();
  hud.barra = [Math.max(0, bx), by, Math.min(W, 800), BAR_H];
  ctx.fillStyle = '#080605'; ctx.fillRect(0, by + 56, W, BAR_H - 56);
  ctx.drawImage(cacheRaster('barra' + IDI, () => barraInferior({ vacia: true, idioma: IDI ? 'en' : 'es' })), bx, by);
  const zs = zonasBarra();
  const Z = (id: string) => zs.find((z) => z.id === id)!;
  const f = Math.floor(t * 8) % 8;
  // orbes
  for (const [id, tipo, k] of [['orbe_vida', h.veneno > 0 ? 'veneno' : h.frio > 0 ? 'helado' : 'vida', h.vida / h.vidaMax], ['orbe_mana', 'mana', h.mana / Math.max(1, h.c.manaMax)]] as [string, string, number][]) {
    const z = Z(id); const S = ladoOrbe(); const ox = bx + z.x + z.w / 2 - S / 2, oy = by + z.y + z.h / 2 - S / 2;
    ctx.drawImage(orbes![tipo + '0'][f], ox, oy);
    const corte = S * (1 - Math.max(0, Math.min(1, k))) * 0.86 + S * 0.07;
    ctx.save(); ctx.beginPath(); ctx.rect(ox, oy + corte, S, S - corte); ctx.clip(); ctx.drawImage(orbes![tipo + '1'][f], ox, oy); ctx.restore();
    if (dentro(bx + z.x, by + z.y, z.w, z.h)) { const v = id === 'orbe_vida' ? `${T('Vida', 'Life')}: ${Math.ceil(h.vida)} / ${h.vidaMax}` : `${T('Maná', 'Mana')}: ${Math.floor(h.mana)} / ${h.c.manaMax}`; texto(v, bx + z.x + z.w / 2, by + z.y - 6, { alin: 'center', color: '#fff' }); }
  }
  // el nivel: sello de latón en la cumbre del orbe de vida
  // (la punta de la ojiva: el eje cae entre dos pixeles de la barra, en x = 62, y el rosetón tapa el que estaba tallado)
  { const z = Z('orbe_vida'), cx = bx + z.x + z.w / 2, cy = by + 16; selloNivel(h.d, cx, cy, 1, j.t); pistaRoseton(h.d, cx, cy, 14); malesSuelto(j, bx + z.x + z.w + 6, by - 4, j.t); }
  // habilidades izq y der
  for (const [id, lado] of [['habilidad_izq', 'izq'], ['habilidad_der', 'der']] as const) {
    const z = Z(id); const hb = habilidadDe(h.d[lado]);
    const n = hb.id === 'ataque' ? 1 : nivelHab(h.d, hb.id, h.c);
    iconoHab(hb, bx + z.x, by + z.y, z.w, n <= 0);
    if (hb.id !== 'ataque' && h.mana < costoMana(j, hb)) { ctx.fillStyle = 'rgba(0,0,80,0.5)'; ctx.fillRect(bx + z.x, by + z.y, z.w, z.h); }
    const rc = h.recargas[hb.id] ?? 0; if (rc > 0) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx + z.x, by + z.y, z.w, z.h * Math.min(1, rc / (hb.recarga ?? 1))); }
    casillaPoder(j, lado, bx + z.x, by + z.y, z.w, z.h);
  }
  // cinturón: cada columna tiene su tipo de poción (clic derecho en una vacía lo cambia) y guarda una pila de hasta 4
  const tipos = tiposCinturon(h.d);
  for (let i = 0; i < 4; i++) {
    const z = Z(`cinturon_${i + 1}`); const o = h.d.cinturon[i];
    const x0 = bx + z.x, y0 = by + z.y;
    if (o) {
      icono(o, x0, y0, z.w, z.h);
      // (la cantidad va con su ×, chica y abajo a la derecha: el número de la tecla está grabado debajo de la casilla y se leían como el mismo número repetido)
      texto('×' + cant(o), x0 + z.w - 2, y0 + z.h - 3, { tam: 9, alin: 'right', color: '#e8dcc0' });
    } else {
      // vacía: un tinte tenue y un frasquito del tipo de la columna
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = COLOR_POCION[tipos[i]]; ctx.fillRect(x0 + 2, y0 + 2, z.w - 4, z.h - 4);
      ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(x0 + z.w / 2, y0 + z.h / 2 + 3, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x0 + z.w / 2 - 2, y0 + z.h / 2 - 8, 4, 6); ctx.restore();
    }
    // (el número de la tecla ya viene grabado en la barra, debajo de cada casilla: acá salía repetido)
    casillaCinturon(j, i, x0, y0, z.w, z.h);
  }
  // experiencia
  const zx = Z('barra_experiencia'); const x0 = xpPara(h.d.nivel), x1 = xpPara(h.d.nivel + 1);
  { // la experiencia: oro viejo con su luz arriba y su sombra abajo, y una muesca cada décimo
    const kx = Math.max(0, Math.min(1, (h.d.xp - x0) / Math.max(1, x1 - x0))), ex = bx + zx.x, ey = by + zx.y + 1, ew = Math.round(zx.w * kx), eh = zx.h - 2;
    ctx.fillStyle = '#b8952f'; ctx.fillRect(ex, ey, ew, eh); ctx.fillStyle = '#f0d070'; ctx.fillRect(ex, ey, ew, 1); ctx.fillStyle = '#6a5018'; ctx.fillRect(ex, ey + eh - 1, ew, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; for (let i = 1; i < 10; i++) ctx.fillRect(Math.round(ex + (zx.w * i) / 10), ey, 1, eh);
  }
  if (dentro(bx + zx.x, by + zx.y - 3, zx.w, zx.h + 6)) texto(`${T('Experiencia', 'Experience')}: ${h.d.xp.toLocaleString()} / ${x1.toLocaleString()}`, W / 2, by + zx.y - 8, { alin: 'center', color: '#fff' });
  // aguante = barra de correr (indicador)
  // (una placa de metal grabada, no una barra lisa de color: latón cuando corre, hierro cuando camina)
  const za = Z('barra_aguante');
  { const fa = fraccionAguante(j), ax = bx + za.x + 1, ay = by + za.y + 2, aw = Math.max(2, Math.round((za.w - 2) * fa.k)), ah = za.h - 4, g = ctx.createLinearGradient(0, ay, 0, ay + ah);
    if (fa.k < 0.999) { ctx.fillStyle = '#1a120c'; ctx.fillRect(ax, ay, za.w - 2, ah); }
    if (fa.agotado) { g.addColorStop(0, '#c04020'); g.addColorStop(1, '#601808'); } else
    if (h.correr) { g.addColorStop(0, '#d8b450'); g.addColorStop(0.45, '#a8862e'); g.addColorStop(1, '#6a5018'); } else { g.addColorStop(0, '#7a7a78'); g.addColorStop(0.45, '#56565a'); g.addColorStop(1, '#333338'); }
    ctx.fillStyle = g; ctx.fillRect(ax, ay, aw, ah); ctx.fillStyle = h.correr ? 'rgba(255,240,180,0.55)' : 'rgba(255,255,255,0.25)'; ctx.fillRect(ax, ay, aw, 1); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(ax, ay + ah - 1, aw, 1);
    const tx = bx + za.x + za.w / 2, ty = by + za.y + 10, s = h.correr ? T('Corriendo (R)', 'Running (R)') : T('Caminando (R)', 'Walking (R)');
    texto(s, tx, ty + 1, { alin: 'center', tam: 10, color: h.correr ? 'rgba(255,236,170,0.3)' : 'rgba(255,255,255,0.15)', sombra: false }); texto(s, tx, ty, { alin: 'center', tam: 10, color: h.correr ? '#120a00' : '#060608', sombra: false }); }
  const zc = Z('caminar_correr'); if (dentro(bx + zc.x, by + zc.y, zc.w + za.w, zc.h) && E.clicIzq) { h.correr = !h.correr; E.clicIzq = false; }
  // agresivo o pasivo (Z): espada roja que ataca sola lo que entra en su alcance, o escudo gris que espera órdenes
  // con un panel a la izquierda se esconde, porque queda pegado al borde de abajo del panel
  if (!ui.izq) {
    const ag = !!(h.d as any).agresivo, s = E.tactil ? 46 : 26, ax = Math.max(8, bx + 6), ay = by - s - 8;
    const enc = dentro(ax, ay, s, s);
    hud.agresivo = [ax, ay, s, s];
    // botón forjado como los de la barra: espada (agresivo, con el filete al rojo) o escudo (pasivo)
    { const bt = cacheRaster(`btn_modo_${ag ? 'a' : 'p'}_${s}_${enc ? 'e' : 'n'}`, () => botonForjado(ag ? 'espada' : 'escudo', E.tactil ? s / 2 : s, E.tactil ? s / 2 : s, enc ? 'encima' : 'normal', 'laton'));
      const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(bt, ax, ay, s, s); ctx.imageSmoothingEnabled = su;
      if (ag) { ctx.strokeStyle = 'rgba(255,70,40,0.75)'; ctx.lineWidth = 2; ctx.strokeRect(ax + 1, ay + 1, s - 2, s - 2); } }
    if (enc) { texto(ag ? T('Agresivo (Z): ataca solo lo que entra en su alcance', 'Aggressive (Z): attacks whatever comes in reach') : T('Pasivo (Z): no ataca sin tu orden', 'Passive (Z): does not attack without your order'), ax, ay - 8, { tam: 11, color: '#fff' }); ui.sobreUI = true; }
    if (enc && E.clicIzq) { E.clicIzq = false; cambiarAgresivo(j); }
  }
  // diez atajos de habilidades: clic o tecla (F1-F10, y también 5-9 y 0)
  while (h.d.atajos.length < 10) h.d.atajos.push(null);
  for (let i = 0; i < 10; i++) {
    const z = Z(`atajo_f${i + 1}`); const id = h.d.atajos[i];
    if (id) { iconoHab(habilidadDe(id), bx + z.x, by + z.y, z.w); if (id === h.d.der) { ctx.strokeStyle = '#ffd060'; ctx.strokeRect(bx + z.x + 0.5, by + z.y + 0.5, z.w - 1, z.h - 1); } }
    texto(i < 5 ? `${i + 5}` : i === 5 ? '0' : `F${i + 1}`, bx + z.x + 1, by + z.y + 9, { tam: 8, color: '#a09070' });
    casillaAtajo(j, i, bx + z.x, by + z.y, z.w, z.h);
  }
  // recurso de la clase (furia, aura, cargas, presas, cadáveres, combo, forma, frascos)
  { const z1 = Z('atajo_f1'), zd = Z('habilidad_der'); recursoClase(j, bx + z1.x, by + z1.y - 17, zd.x + zd.w - z1.x); }
  // la ficha del poder de la barra, encima de todo lo demás de la barra y pegada a ella
  fichasBarra(by);
  // botones chicos
  const botones: [string, PanelId | 'mapa', 'izq' | 'der'][] = [['boton_personaje', 'pers', 'izq'], ['boton_inventario', 'inv', 'der'], ['boton_habilidades', 'habs', 'der'], ['boton_mapa', 'mapa', 'der'], ['boton_menu', 'menu', 'izq']];
  for (const [id, p, lado] of botones) {
    const z = Z(id);
    if (dentro(bx + z.x, by + z.y, z.w, z.h)) {
      texto(TT([z.es!, z.en!]) + ` (${z.tecla})`, bx + z.x + z.w / 2, by + z.y - 6, { alin: 'center', color: '#fff', tam: 12 });
      if (E.clicIzq) { E.clicIzq = false; if (p === 'mapa') ui.mapa = !ui.mapa; else alternar(p, lado); }
    }
  }
  // puntos para repartir
  if (h.d.puntosAtrib > 0) { const z = Z('boton_personaje'); ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ffd060' : '#a07020'; ctx.fillRect(bx + z.x + z.w - 6, by + z.y, 6, 6); }
  if (h.d.puntosHab > 0) { const z = Z('boton_habilidades'); ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ffd060' : '#a07020'; ctx.fillRect(bx + z.x + z.w - 6, by + z.y, 6, 6); }
  // táctil: botones grandes para la tablet (nunca encima de un panel abierto)
  botonesTactilesBarra(j, W - 70, by - 54);
  ui.sobreUI = ui.sobreUI || E.y > by + 56 || dentro(bx, by, 130, BAR_H) || dentro(bx + 670, by, 130, BAR_H);
}
// (objetos de Diablo 2) las columnas del cinturón también pueden ser de las pociones especiales y de los frascos que se tiran
const TIPOS_POCION: TipoPocion[] = (globalThis as any).__pocionesViejas ? ['vida', 'mana', 'rejuv'] : ['vida', 'mana', 'rejuv', 'antidoto', 'deshielo', 'aguante', 'fuego', 'veneno'];
export const COLOR_POCION: Record<TipoPocion, string> = { vida: '#d02828', mana: '#3050e0', rejuv: '#b040d0', antidoto: '#40c050', deshielo: '#ff8a3a', aguante: '#e8b020', fuego: '#ff6020', veneno: '#80d030' };
const NOMBRE_POCION: Record<TipoPocion, [string, string]> = { vida: ['vida', 'life'], mana: ['maná', 'mana'], rejuv: ['rejuvenecer', 'rejuvenation'], antidoto: ['antídoto', 'antidote'], deshielo: ['deshielo', 'thawing'], aguante: ['aguante', 'stamina'], fuego: ['frascos de fuego', 'fire flasks'], veneno: ['frascos de veneno', 'poison flasks'] };
const lineaCantidad = (o: Objeto): [string, string][] => (o.tipo === 'pocion' && cant(o) > 1 ? [[`${T('Cantidad', 'Quantity')}: ${cant(o)}`, '#e0d0a0']] : []);
const cinturonLleno = (j: Juego) => { Sonido.efecto('negado'); msg(j, avisoVoz('no_cargar', ['Cinturón lleno.', 'Belt is full.']), '#ff8060'); };
/** Suelta lo que hay en la mano (una poción) en la columna i: se apila, entra en el hueco o se intercambia. */
function soltarEnCinturon(j: Juego, i: number) {
  const d = j.heroe.d, m = ui.mano!, o = d.cinturon[i];
  if (!o) {
    const n = Math.min(pilaCinturon(d), cant(m));
    d.cinturon[i] = partir(m, n); if (d.cinturon[i] === m) ui.mano = null;
    tiposCinturon(d)[i] = m.pocion ?? 'vida';
  } else if (apilable(o, m)) {
    const n = Math.min(pilaCinturon(d) - cant(o), cant(m));
    if (n <= 0) { cinturonLleno(j); return; }
    o.cantidad = cant(o) + n; m.cantidad = cant(m) - n; if (m.cantidad <= 0) ui.mano = null;
  } else if (cant(m) <= pilaCinturon(d)) { d.cinturon[i] = m; ui.mano = o; tiposCinturon(d)[i] = m.pocion ?? 'vida'; }
  else { cinturonLleno(j); return; }
  Sonido.efecto('pocion', { vol: 0.35, tono: 1.6 });
}
/** Shift + clic en el cinturón: la pila vuelve a la bolsa. */
function cinturonABolsa(j: Juego, i: number) {
  const d = j.heroe.d, o = d.cinturon[i]; if (!o) return;
  d.cinturon[i] = null; noRellenar(j, i);
  if (!meterEnBolsa(d, o)) { d.cinturon[i] = o; Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar.', 'I have no room.']), '#ff8060'); return; }
  Sonido.efecto('click');
}
/** Indicador chico de la mecánica de clase, arriba de los atajos. */
/** El recurso de la clase. `pix`: con la letra de pixel del HUD forjado (letra_pixel.ts) en vez de la del navegador. */
export function recursoClase(j: Juego, x: number, y: number, w: number, pix = false) {
  const h = j.heroe, d = h.d, hh = 13, t = j.t;
  let ayuda: [string, string] = ['', ''];
  // (el recurso de la clase va en una ranura de hierro hundida, con canto negro y filete de latón, como el resto de la barra)
  const fondo = () => { const g = ctx.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#0a0807'); g.addColorStop(1, '#1a1612'); ctx.fillStyle = g; ctx.fillRect(x, y, w, hh);
    ctx.lineWidth = 1; ctx.strokeStyle = '#000'; ctx.strokeRect(x - 0.5, y - 0.5, w + 1, hh + 1); ctx.strokeStyle = '#3a3630'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1);
    ctx.fillStyle = '#7a6236'; ctx.fillRect(x + 1, y + hh - 1, w - 2, 1); ctx.fillStyle = '#c8a860'; ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + w - 2, y + 1, 1, 1); };
  // con la letra de pixel se elige el primer rótulo que entra (de largo a corto)
  const etiqueta = (s: string | string[], col = '#c8b890', hasta = x + w - 5) => { const ls = typeof s === 'string' ? [s] : s;
    if (!pix) { texto(ls[0], x + 5, y + 10, { tam: 10, color: col, sombra: false }); return; }
    const q = ls.find((l) => x + 5 + anchoPixel(l) <= hasta) ?? ls[ls.length - 1]; textoPixel(q, x + 5, y + 10, { color: col }); };
  const derecha = (s: string, col: string, tam: number, desde: number) => { if (!pix) { texto(s, x + w - 5, y + 10, { tam, alin: 'right', color: col, sombra: false }); return; }
    if (x + w - 5 - anchoPixel(s) >= desde) textoPixel(s, x + w - 5, y + 10, { color: col, alin: 'right' }); };
  const pips = (n: number, max: number, x0: number, col: (i: number) => string, vacio = '#2a2420') => { for (let i = 0; i < max; i++) { ctx.fillStyle = i < n ? col(i) : vacio; ctx.fillRect(x0 + i * 13, y + 3, 10, hh - 6); ctx.fillStyle = i < n ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x0 + i * 13, y + 3, 10, 1); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x0 + i * 13, y + hh - 4, 10, 1); } };
  const barra = (k: number, x0: number, col: string) => { const bw = x + w - 5 - x0; ctx.fillStyle = '#2a2420'; ctx.fillRect(x0, y + 3, bw, hh - 6); ctx.fillStyle = col; ctx.fillRect(x0, y + 3, bw * Math.max(0, Math.min(1, k)), hh - 6); };
  switch (d.clase) {
    case 'berserker': {
      fondo(); etiqueta(`${T('Furia', 'Fury')} ${Math.round(h.furia)}`, h.furia >= 100 ? '#ffb070' : '#c8b890', x + 58);
      barra(h.furia / 100, x + 62, h.furiaFija > 0 ? (Math.floor(t * 6) % 2 ? '#ff6020' : '#ffa040') : '#c02810');
      ayuda = [T('Furia: sube al pegar y al recibir golpes, se apaga fuera de combate. Más furia, más daño.', 'Fury: rises when you hit and get hit, fades out of combat. More fury, more damage.'), ''];
      break;
    }
    case 'templario': {
      fondo();
      const a = d.aura && h.buffs[d.aura] ? habilidadDe(d.aura) : null;
      const pot = a && h.auraPot > 0 ? `+${Math.round(h.auraPot)}%` : '';
      etiqueta(a ? [`${T('Aura', 'Aura')}: ${TT(a.nombre)}`, TT(a.nombre)] : viejo3('__sinAuraViejo') ? T('Sin aura activa', 'No active aura') : T('Elige un aura', 'Pick an aura'), a ? '#ffe0a0' : '#807060', pot && pix ? x + w - 9 - anchoPixel(pot) : x + w - 5);
      if (pot) derecha(pot, '#ffd060', 10, x);
      ayuda = [sinTecla(T('Solo un aura activa a la vez. Ponla en el botón derecho para encenderla.', 'Only one aura active at a time. Set it on the right button to light it.')), ''];
      break;
    }
    case 'arcanista': {
      fondo(); etiqueta(T('Cargas', 'Charges'));
      pips(h.cargas.length, MAX_CARGAS, x + 52, (i) => colorElem(h.cargas[i]));
      ayuda = [T('Cada hechizo de fuego, escarcha o rayo guarda una carga. Las cargas suben el daño de su elemento y algunas habilidades las gastan.', 'Every fire, frost or lightning spell stores a charge. Charges raise their element\'s damage and some skills spend them.'), ''];
      break;
    }
    case 'cazadora': {
      fondo();
      const hal = j.monstruos.some((m) => m.dueno && !m.muerto && m.invocaId === 'halcon');
      const marcados = j.monstruos.filter((m) => !m.muerto && !m.dueno && (m.marca ?? 0) > 0).length;
      const hn = hal ? T('Halcón', 'Hawk') : T('Sin halcón', 'No hawk');
      etiqueta([`${hn} · ${T('Marcados', 'Marked')} ${marcados} · ${T('Trampas', 'Traps')} ${j.torretas.length}`, `${hn} · ${T('Marcas', 'Marks')} ${marcados} · ${T('Trampas', 'Traps')} ${j.torretas.length}`, `${hn} · ${T('Marcas', 'Marks')} ${marcados} · ${T('Tr.', 'Tr.')} ${j.torretas.length}`], hal ? '#ffd080' : '#a09070');
      ayuda = [T('Tu halcón y algunas flechas marcan presas: las marcadas reciben más daño.', 'Your hawk and some arrows mark prey: marked prey takes more damage.'), ''];
      break;
    }
    case 'nigromante': {
      fondo();
      const c = cadaveresCerca(j, h.x, h.y, 12).length;
      etiqueta(`${T('Cadáveres', 'Corpses')}: ${c}`, c ? '#e0d8c0' : '#807060');
      pips(Math.min(6, c), 6, x + w - 6 * 13 - 2, () => '#d8d0b8');
      ayuda = [T('Los muertos quedan en el suelo un rato: puedes levantarlos, comerlos o reventarlos.', 'The dead stay on the ground for a while: you can raise them, eat them or burst them.'), ''];
      break;
    }
    case 'monje': {
      fondo(); etiqueta(T('Combo', 'Combo'));
      const vivo = h.combo.paso > 0 && (j.t - h.combo.t <= ventanaCombo(h) || !!h.buffs.loto_dorado);
      pips(vivo ? h.combo.paso : 0, 3, x + 48, (i) => (i === 2 ? '#ffd060' : '#e0c080'));
      if (vivo && !h.buffs.loto_dorado) { const k = 1 - (j.t - h.combo.t) / ventanaCombo(h); ctx.fillStyle = '#806030'; ctx.fillRect(x + 90, y + hh - 3, (w - 95) * k, 2); }
      derecha(T('el tercero remata', 'third one finishes'), '#807060', 9, x + 92);
      ayuda = [T('Tres golpes cuerpo a cuerpo seguidos: el tercero es un remate con una onda.', 'Three melee blows in a row: the third is a finisher with a shockwave.'), ''];
      break;
    }
    case 'druida': {
      fondo();
      const f = h.buffs.forma_oso ? 'forma_oso' : h.buffs.forma_lobo ? 'forma_lobo' : null;
      etiqueta(f ? `${T('Forma', 'Form')}: ${f === 'forma_oso' ? T('oso', 'bear') : T('lobo', 'wolf')}` : T('Forma humana', 'Human form'), f ? '#e0c080' : '#a09070');
      if (f) barra(h.buffs[f].t / 300, x + 90, f === 'forma_oso' ? '#806040' : '#8090a0');
      ayuda = [T('Piel de lobo y piel de oso cambian tu cuerpo. Algunas habilidades solo se usan transformado.', 'Wolfskin and Bearhide change your body. Some skills only work while transformed.'), ''];
      break;
    }
    case 'alquimista': {
      fondo(); etiqueta(T('Frascos', 'Flasks'));
      const max = frascosMax(h);
      pips(Math.floor(h.frascos), Math.min(10, max), x + 50, () => (h.buffs.panacea_negra ? '#80ff60' : '#ff9040'));
      if (h.frascos < max) { const i = Math.floor(h.frascos); ctx.fillStyle = '#804020'; ctx.fillRect(x + 50 + i * 13, y + 3 + (hh - 6) * (1 - h.frascoT / 4), 10, (hh - 6) * (h.frascoT / 4)); }
      ayuda = [T('Las bombas gastan frascos. Se rellenan solos con el tiempo.', 'Bombs use flasks. They refill on their own over time.'), ''];
      break;
    }
  }
  if (dentro(x, y, w, hh)) ui.sobreUI = true;
  if (ayuda[0] && dentro(x, y, w, hh)) tooltip(envolver(ayuda[0], 260, 13).map((s) => [s, '#e0d0a0'] as [string, string]), x + w / 2, y);
}
export function alternar(p: PanelId, lado: 'izq' | 'der') {
  if (lado === 'izq') ui.izq = ui.izq === p ? null : p; else ui.der = ui.der === p ? null : p;
  Sonido.efecto('click');
}

// ------------------------------------------------------------------ cosas de arriba: jefe, plaquita del monstruo, mensajes
export function dibujarArriba(j: Juego, encima: Monstruo | null) {
  delete hud.jefeFrase;
  misionPC(j); vozAbajo(j); filaContigo(j); textoLevantate(j); // (los que vinieron: quién va contigo y el momento en que te levantan, ui/piedra_ui.ts)
  // purga en curso: cuántos faltan y cuánto tiempo queda
  const pu = (j as any).purga;
  if (pu) { const s = Math.max(0, Math.ceil(pu.t)); const falta = Math.max(0, pu.n - (pu.hechos ?? 0)); texto(`${T('Purga', 'Purge')}: ${falta} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, W / 2, j.jefe && !j.jefe.muerto ? 64 : 52, { alin: 'center', tam: 16, color: s < 20 ? '#ff6040' : '#ffb060', fuente: TITULO }); }
  // con el HUD forjado la barra del jefe es un dintel de piedra colgado de cadenas (forja_jefe.ts): también dibuja su caída
  let dintel: [number, number, number, number] | null = null;
  if (hudForja()) { const e = espacio(), tac = E.tactil && !hud.forjaMsg, wl = ((tac && kJefe() > 0.5 ? 460 : 320) * e.D) / RES, rj = tac ? rectJefeTactil(wl, 10) : null; // (el teléfono en pelea: el dintel ancho)
    dintel = barraJefeForja(j, performance.now() / 1000, rj ? rj[0] + rj[2] / 2 : W / 2, rj ? Math.max(0, rj[1] - 6) : 0, rj ? rj[2] : wl); if (dintel) hud.jefe = dintel; }
  { const fr = (j.jefe as any)?.habla && !dintelPausa.on ? hud.jefeFrase : null; bannerJefe(j, fr ? fr[1] + fr[3] : 0); } // (render/jefes_mundo.ts: el cartel de la fase del jefe con pelea propia, debajo de lo que esté diciendo)
  if (j.jefe && !j.jefe.muerto) copaAunUI(j, hud.jefe); // (la copa de Aun-Saar junto a su barra: render/jefe_aunsaar_mundo.ts)
  if (j.jefe && !j.jefe.muerto) {
    if (!dintel && !dintelPausa.on) { // (mientras dura la presentación del jefe de acto no hay barra: baja después)
    const k = Math.round((j.jefe.vida / j.jefe.vidaMax) * 100);
    const c = cacheRaster(`jefe${j.jefe.id}_${k}_${IDI}`, () => barraJefe(TT(j.jefe!.nombre), k / 100));
    if (E.tactil) { const r = rectJefeTactil(c.width, c.height); ctx.drawImage(c, r[0], r[1], r[2], r[3]); hud.jefe = r; }
    else { ctx.drawImage(c, Math.round(W / 2 - c.width / 2), 8); hud.jefe = [Math.round(W / 2 - c.width / 2), 8, c.width, c.height]; }
    }
    // lo que dice el jefe: debajo de su barra, con fondo oscuro (encima del cuerpo no se leía)
    const habla = (j.jefe as any).habla as string | undefined;
    if (habla && hud.jefe && !dintelPausa.on) { // (sin barra todavía, la presentación del jefe de acto, no hay dónde colgarla)
      const [bx, by, bw, bh] = hud.jefe!, tam = E.tactil ? 13 : 14, lin = envolver(habla, Math.min(W - 40, Math.max(bw, 420)), tam).slice(0, 3);
      const anchoC = Math.max(...lin.map((l) => ancho(l, tam))) + 28, alto = lin.length * tam * 1.35 + 12, x0 = bx + bw / 2 - anchoC / 2, y0 = by + bh + 6;
      hud.jefeFrase = [x0, y0, anchoC, alto];
      if (hudPintado()) penumbra(x0 + anchoC * 0.08, y0, anchoC, alto); else { ctx.save(); ctx.fillStyle = 'rgba(8,5,4,0.78)'; ctx.fillRect(x0, y0, anchoC, alto); ctx.strokeStyle = 'rgba(160,90,50,0.6)'; ctx.strokeRect(x0 + 0.5, y0 + 0.5, anchoC - 1, alto - 1); ctx.restore(); }
      lin.forEach((l, i) => texto(l, bx + bw / 2, y0 + 6 + tam + i * tam * 1.35 - 3, { alin: 'center', tam, color: '#ffb080' }));
    }
  } else if (encima && !encima.muerto) {
    const m = encima, w = 220, y = 10; let x = W / 2 - w / 2;
    // (11 dic 2026: en el teléfono el botón de cambiar armas, a la derecha del registro, tapaba el principio del nombre: «[I II]eleto de
    //  la cripta campeón». La placa se corre a su derecha. `__placaTapadaVieja` lo de antes)
    if (E.tactil && !(window as any).__placaTapadaVieja) { const a = ((window as any).__toques || []).find((q: any) => q.id === 'armasBtn')?.r; if (a && x < a[0] + a[2] + 8 && x + w > a[0]) x = Math.min(W - w - 4, a[0] + a[2] + 8); }
    const col = m.calidad >= 2 ? '#c8a050' : m.calidad === 1 ? '#6c8cff' : m.dueno ? '#80ff80' : '#e0e0e0';
    if (hudPintado()) placaEnemigo(x, y, w, TT(m.nombre) || TT(m.def.nombre), m.calidad >= 2 ? '#e8bf62' : m.calidad === 1 ? '#8fa8ff' : m.dueno ? '#9be08a' : '#efe6d2', Math.max(0, m.vida / m.vidaMax), j.t);
    else {
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(x, y, w, 30);
    ctx.fillStyle = '#400808'; ctx.fillRect(x + 4, y + 20, w - 8, 6);
    ctx.fillStyle = '#c01818'; ctx.fillRect(x + 4, y + 20, (w - 8) * Math.max(0, m.vida / m.vidaMax), 6);
    texto(TT(m.nombre) || TT(m.def.nombre), x + w / 2, y + 15, { alin: 'center', color: col }); }
    if (m.mods.length && m.calidad >= 1) texto(m.mods.map((id) => ({ rapido: T('Veloz', 'Swift'), piel_piedra: T('Piel de piedra', 'Stoneskin'), ardiente: T('Ardiente', 'Fire Enchanted'), helado: T('Helado', 'Cold Enchanted'), electrico: T('Eléctrico', 'Lightning'), vampiro: T('Sediento', 'Thirsting'), maldito: T('Maldito', 'Cursed'), fuerte: T('Bruto', 'Brute'), espectral: T('Espectral', 'Spectral'), agorero: T('Agorero', 'Doomcaller') } as any)[id]).join(', '), x + w / 2, y + 44, { alin: 'center', color: '#c8a050', tam: 11 });
    lineaInmune(m, x + w / 2, y + (m.mods.length && m.calidad >= 1 ? 58 : 44));
  }
  // mensajes
  if ((globalThis as any).__acto3d && j.heroe.muerto && !(globalThis as any).__caida3dVieja && j.t - ((j.heroe as any).murioEn ?? 0) > 1.2) { delete hud.mensajes; return; } // (al caer, la voz de la Marca va grande en el medio: mundo3d/caida3d.ts)
  if (E.tactil && !hud.forjaMsg) { if (!(ui.mapa && mapaSinHud())) mensajesTactil(j); return; } // (con el mapa grande del táctil, los mensajes esperan: tapaban el mapa)
  // el HUD forjado de PC: pocos renglones que se van pronto, sobre la casa de la vida (el registro entero, con H)
  if (hud.forjaMsg) { huboForja = true; mensajesForja(j, ui.izq ? 334 : 14, hud.forjaMsg[1] - 6); return; }
  if (huboForja && ui.izq && !E.tactil) { mensajesForja(j, 334, H - BAR_H - 30); return; } // (hablando con alguien el HUD se esconde y los renglones salían enteros, por fuera de la pantalla)
  // encima del botón agresivo, que vive justo sobre la barra a la izquierda
  const ag = hud.agresivo, mx = E.tactil && !hud.forjaMsg ? disposicion().m.l : ui.izq ? 334 : 14;
  // (con el HUD forjado, encima de la gárgola: hud.forjaMsg)
  let y = E.tactil && !hud.forjaMsg ? Math.min(H * 0.6, (hud.rastreo ? hud.rastreo[1] + hud.rastreo[3] : disposicion().orbes[1] + 120) + 16 + 18 * Math.max(0, j.mensajes.length - 1)) : hud.forjaMsg ? hud.forjaMsg[1] - 14 : ag && !ui.izq ? ag[1] - 12 : H - BAR_H - 30;
  const y0 = y;
  ctx.font = '14px Alegreya, Georgia, serif'; let anchoM = 0;
  // una placa oscura detrás de los mensajes: sueltos sobre el piso no se leían (y se confundían con la escena)
  if (j.mensajes.length) {
    const maxF = E.tactil ? Math.max(120, disposicion().mini[0] - mx - 16) : 1e9; let aw = 0, vis = 0;
    for (const m of j.mensajes) { aw = Math.max(aw, Math.min(maxF, ctx.measureText(TT(m.txt)).width)); vis = Math.max(vis, Math.min(1, 7 - m.t)); }
    const n = j.mensajes.length, px0 = mx - 9, py0 = y - 18 * (n - 1) - 16, pw = aw + 18, ph = 18 * n + 8;
    ctx.save(); ctx.globalAlpha = Math.max(0, vis) * 0.62; const gp = ctx.createLinearGradient(px0, 0, px0 + pw, 0); gp.addColorStop(0, 'rgba(6,5,4,1)'); gp.addColorStop(0.8, 'rgba(6,5,4,0.85)'); gp.addColorStop(1, 'rgba(6,5,4,0)'); ctx.fillStyle = gp; ctx.fillRect(px0, py0, pw + 30, ph);
    ctx.globalAlpha = Math.max(0, vis) * 0.7; ctx.fillStyle = '#8a6c3a'; ctx.fillRect(px0, py0, 2, ph); ctx.restore();
  }
  for (let i = j.mensajes.length - 1; i >= 0; i--) {
    const m = j.mensajes[i];
    ctx.globalAlpha = Math.min(1, 7 - m.t);
    // en táctil no pasan del minimapa ni de los botones de arriba
    const maxM = E.tactil ? Math.max(120, disposicion().mini[0] - mx - 16) : undefined;
    texto(TT(m.txt), mx, y, { color: m.color, tam: 14, max: maxM });
    ctx.font = '14px Alegreya, Georgia, serif'; anchoM = Math.max(anchoM, Math.min(maxM ?? 1e9, ctx.measureText(TT(m.txt)).width));
    ctx.globalAlpha = 1; y -= 18;
  }
  if (j.mensajes.length) hud.mensajes = [mx, y + 4, anchoM, y0 - y + 2]; else delete hud.mensajes;
}
let huboForja = false;
/** En táctil: los tres últimos, en letra de 11 pt o más, con salto de línea a 300 pt, debajo de la misión. */
function mensajesTactil(j: Juego) {
  const P = disposicion(), Lp = (pt: number) => pt / Math.max(0.1, ESCALA);
  // (28 dic 2026: hablando con alguien salían cortados por detrás del panel, «Vuelve al…». Van a su lado, arriba. `__mensajesDetras` los de antes)
  const al = ui.izq && !ui.der && !(globalThis as any).__mensajesDetras ? rectPanel('izq') : null;
  const mx = al ? Math.max(P.m.l, al[0] + al[2] + Lp(14)) : P.m.l, tam = Math.max(9, Math.round(Lp(11))), lh = Math.round(tam * 1.3);
  const anchoMax = al ? Math.min(Lp(300), W - mx - Lp(16)) : Math.min(Lp(300), P.mini[0] - mx - Lp(12)); if (al && anchoMax < Lp(130)) { delete hud.mensajes; return; }
  let y = (hud.rastreo ? hud.rastreo[1] + hud.rastreo[3] : P.orbes[1] + P.orbes[3] + Lp(22)) + Lp(8) + tam;
  if (hud.registroBtn) y = Math.max(y, hud.registroBtn[1] + hud.registroBtn[3] + Lp(6) + tam);
  if (hud.contigo) y = Math.max(y, hud.contigo[1] + hud.contigo[3] + Lp(5) + tam);
  // (el teléfono en pelea, ui/movil_pelea.ts: la frase del jefe sale una sola vez, en su placa, y no también aquí en rojo; con la fila de
  //  arriba recogida los mensajes suben a la esquina, y con el jefe van debajo de su dintel y su frase)
  const tel = esTelefono() && !movilViejo();
  if (tel && (window as any).__filaRecogida) { y = P.m.t + Lp(6) + tam; for (const k of ['jefe', 'jefeFrase'] as const) { const r = hud[k]; if (r && mx < r[0] + r[2] && mx + anchoMax > r[0]) y = Math.max(y, r[1] + r[3] + Lp(6) + tam); } }
  if (tel && (window as any).__filaRecogida && hud.contigo) y = Math.max(y, hud.contigo[1] + hud.contigo[3] + Lp(5) + tam);
  if (al) y = P.m.t + Lp(10) + tam;
  const y0 = y - tam; let anchoM = 0;
  { const dice = (j.jefe as any)?.habla; if (tel && dice) for (const m of j.mensajes) if (!(m as any).jefe && TT(m.txt) === dice) (m as any).jefe = true; } /* (los jefes que llevan su propio guion en 3D no marcan su frase: salía dos veces, en su placa y aquí) */
  const ultimos = (tel ? j.mensajes.filter((m) => !(m as any).jefe) : j.mensajes).slice(-3);
  // la placa oscura detrás (con la caja del cuadro anterior: el texto se mide al dibujarlo)
  if (ultimos.length && hud.mensajes) { const [bx, by, bw, bh] = hud.mensajes, vis = Math.max(0, Math.min(1, 6 - Math.min(...ultimos.map((m) => m.t)))); ctx.save(); if (hudPintado()) { ctx.globalAlpha = vis; penumbra(bx - 6, by - 4, bw + 12, bh + 6); ctx.restore(); } else { ctx.globalAlpha = 0.6 * vis; ctx.fillStyle = '#060504'; ctx.fillRect(bx - 6, by - 4, bw + 12, bh + 6); ctx.globalAlpha = 0.7 * vis; ctx.fillStyle = '#8a6c3a'; ctx.fillRect(bx - 6, by - 4, 2, bh + 6); ctx.restore(); } }
  for (const m of ultimos) {
    ctx.globalAlpha = Math.max(0, Math.min(1, 6 - m.t));
    // no bajan hasta el cartel de consejos, si está
    for (const l of envolver(TT(m.txt), anchoMax, tam).slice(0, 3)) { if (hud.cartel && y + 4 > hud.cartel[1]) break; texto(l, mx, y, { color: m.color, tam }); anchoM = Math.max(anchoM, ancho(l, tam)); y += lh; }
    ctx.globalAlpha = 1;
  }
  if (ultimos.length) hud.mensajes = [mx, y0, Math.min(anchoMax, anchoM), y - y0 - lh + tam + 4]; else delete hud.mensajes;
}
let cartelT: [HTMLCanvasElement, HTMLCanvasElement, number] | null = null;
function cartelTactil(c: HTMLCanvasElement): HTMLCanvasElement {
  if (cartelT && cartelT[0] === c && cartelT[2] === IDI) return cartelT[1];
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const x = n.getContext('2d')!;
  x.drawImage(c, 0, 0); x.clearRect(84, 64, c.width - 168, 22); x.fillStyle = 'rgba(14,2,4,0.85)'; x.fillRect(84, 64, c.width - 168, 22);
  x.font = `13px ${TITULO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; const s = IDI ? 'Tap to return to town' : 'Toca para volver al pueblo';
  x.fillText(s, c.width / 2 + 1, 76); x.fillStyle = '#e0d4b8'; x.fillText(s, c.width / 2, 75);
  cartelT = [c, n, IDI]; return n;
}
/** El cartel de la muerte entra después de la caída: primero se ve morir al héroe (1,1 s) y recién entonces aparece, de a poco. */
export function dibujarMuerte(desde = 9) {
  const k = Math.max(0, Math.min(1, (desde - 1.1) / 0.5)); if (k <= 0) return;
  let c = cacheRaster('muerte' + IDI, () => cartelMuerte(IDI ? 'en' : 'es'));
  // (11 dic 2026: en el teléfono decía "Pulsa Esc para volver al pueblo" y no hay Esc: ahí va "Toca para volver al pueblo".
  //  `__muerteEscVieja` lo de antes)
  if (E.tactil && !(window as any).__muerteEscVieja) c = cartelTactil(c);
  ctx.save(); ctx.globalAlpha = k; ctx.drawImage(c, Math.round(W / 2 - c.width / 2), Math.round(H / 2 - c.height / 2 - 40 + (1 - k) * 10)); ctx.restore();
}

// ------------------------------------------------------------------ paneles
/** Paneles en pantallas bajas (teléfono apaisado): sin la barra de abajo mientras hay un panel, y achicados si no caben. */
export const compacto = () => H < PANEL_ALTO + BAR_H + 8;
const PANEL_ALTO = 440;
/** Dónde está el panel que se dibuja (x, y y su escala en la pantalla): lo que va en la mano se dibuja fuera de él. */
let origenPanel: [number, number, number] = [0, 0, 1];
/** En el táctil, cuánto sube lo que va en la mano sobre el dedo mientras se arrastra (puntos de la pantalla). */
export function alzadoMano(o: Objeto): number { const a = (globalThis as any).__inv3d?.alza(o); if (typeof a === 'number') return a; return Math.round((o.h - 0.5) * CELDA_INV * escPanel() + 30); }
const escPanel = () => escMovil || Math.min(1, (H - (compacto() ? 0 : BAR_H)) / PANEL_ALTO);
/** (tanda 2) la escala de la vista del teléfono a pantalla entera que se dibujó en este cuadro (0 fuera de ella) */
let escMovil = 0;
/** (tanda 4) en la vista del equipo del táctil: las pestañas de armas y las flechas del muñeco a 44 pt */
let equipoGrande = false;
/** Dónde queda cada panel en pantalla real (para clics fuera y para la barra). */
(window as any).__rectPanel = (lado: 'izq' | 'der') => { const [x, y, w, h] = rectPanel(lado), rc = ctx.canvas.getBoundingClientRect(), k = rc.width / W; return [rc.left + x * k, rc.top + y * k, w * k, h * k]; };
export function rectPanel(lado: 'izq' | 'der'): [number, number, number, number] {
  { const q = lado === 'izq' ? (ui.izq === 'dialogo' ? (globalThis as any).__charla3d : ui.izq === 'viaje' ? (globalThis as any).__viaje3d : ui.izq === 'misiones' ? (globalThis as any).__misiones3d : null) : null, r = q?.rect(); if (r) return r; } // (hablar, viajar y las misiones, nuevos: mundo3d/charla3d.ts, viaje3d.ts y misiones3d.ts)
  { const r = lado === 'izq' && (ui.izq === 'pers' || ui.izq === 'hoja') && (globalThis as any).__per3d?.rect(); if (r) return r; } // (el personaje nuevo, mundo3d/personaje3d.ts)
  { const r = lado === 'izq' && ui.izq === 'relicario' && (globalThis as any).__rel3d?.rect(); if (r) return r; } // (el relicario, mundo3d/relicario3d.ts)
  { const r = lado === 'izq' && (ui.izq === 'tienda' || ui.izq === 'cofre') && (globalThis as any).__trato3d?.rect(); if (r) return r; } // (el paño del que vende y el baúl por dentro, mundo3d/trato3d.ts)
  { const r = lado === 'der' && (ui.der === 'inv' ? (globalThis as any).__inv3d?.rect() : ui.der === 'habs' || ui.der === 'elegirHab' ? (globalThis as any).__hab3d?.rect() : null); if (r) return r; } // (el inventario nuevo, mundo3d/inventario3d.ts)
  const k = escPanel(), w = 320 * k, h = 432 * k;
  const y = compacto() ? Math.max(0, (H - h) / 2) : Math.max(0, (H - BAR_H - h) / 2);
  return [lado === 'izq' ? 0 : W - w, y, w, h];
}
/** Cierre común de todo lo que abre un NPC o un objeto: tienda, diálogo, baúl, piedra de viaje, página, misiones, menú. */
export function cerrarPaneles() {
  alternarRegistro(false);
  ui.izq = ui.der = null; ui.mapa = false; ui.npc = null; ui.dialogoTexto = null;
  const u = ui as any; u.oferta = null; u.eleccion = null; u.origen = null; u.paginaPanel = undefined; u.paginaSub = undefined;
}
export function dibujarPaneles(j: Juego, t: number) {
  ui.encima = null;
  const ex = E.x, ey = E.y, clic = E.clicIzq;
  // (tanda 2 de la revisión de Fable) en el teléfono el inventario, la tienda y el baúl van a pantalla entera, en vistas
  if (ui.izq !== 'dialogo') (globalThis as any).__charla3d?.panel(j, t); (globalThis as any).__viaje3d?.manda(j); (globalThis as any).__misiones3d?.manda(j);
  (globalThis as any).__trato3d?.antes(j); (globalThis as any).__rel3d?.antes(j); (globalThis as any).__per3d?.manda(); const entera = pantallaEntera(); // (el personaje nuevo, en el teléfono y el iPad, es la pantalla entera)
  if (entera) panelesMovil(j, t); else escMovil = 0;
  if (!entera) for (const lado of ['izq', 'der'] as const) {
    const p = ui[lado]; if (!p) continue;
    if ((p === 'habs' && (globalThis as any).__hab3d?.panel(j, t)) || (p === 'elegirHab' && (globalThis as any).__hab3d?.elegir(j))) continue; // (las habilidades nuevas, mundo3d/habilidades3d.ts. `__habilidadesViejas` las de siempre)
    if ((p === 'pers' || p === 'hoja') && (globalThis as any).__per3d?.panel(j, t)) continue; // (el personaje y la hoja de vida nuevos, mundo3d/personaje3d.ts. `__personajeViejo` los de siempre)
    if (p === 'relicario' && (globalThis as any).__rel3d?.panel(j, t)) continue; // (la cajita de plata, mundo3d/relicario3d.ts. `__relicarioViejo` la arqueta de siempre)
    if ((p === 'tienda' || p === 'cofre') && (globalThis as any).__trato3d?.panel(j, t)) continue; // (el trato nuevo. `__tiendaVieja` la tienda y el baúl de siempre)
    if ((p === 'dialogo' && (globalThis as any).__charla3d?.panel(j, t)) || (p === 'viaje' && (globalThis as any).__viaje3d?.panel(j, t)) || (p === 'misiones' && (globalThis as any).__misiones3d?.panel(j, t))) continue; // (`__charlaVieja`, `__viajeViejo` y `__misionesViejas` los de siempre)
    if (p === 'inv' && (globalThis as any).__inv3d?.panel(j, t)) continue; // (el inventario nuevo. `__inventarioViejo` este de siempre)
    if (bajando3d(p, () => rectPanel(lado), cerrarPaneles)) continue; // (el panel nuevo todavía baja: se pide ya y entra la piedra a oscuras, nunca el de hierro)
    const [x0, y0, , ] = rectPanel(lado), k = escPanel();
    // el panel se dibuja en su tamaño de siempre y se escala; la entrada se pasa al mismo espacio
    ctx.save(); ctx.translate(x0, y0); ctx.scale(k, k);
    E.x = (ex - x0) / k; E.y = (ey - y0) / k; origenPanel = [x0, y0, k];
    dibujarPanel(j, p, 0, t, 0);
    // la X para cerrar, grande en táctil
    if (ui[lado] === p && p !== 'elegirHab') {
      // La X de cerrar es un botón forjado del mismo taller que el panel (hierro, filete de latón, remaches y la X
      // de pictograma), a pixel entero. Antes era un cuadro liso con dos trazos vectoriales encima del marco de hierro.
      const esc = E.tactil ? 2 : 1, lado0 = E.tactil ? 23 : 26, bx = 320 - lado0 * esc - (E.tactil ? 3 : 6), by = E.tactil ? 3 : 5, enc = dentro(bx - 2, by - 2, lado0 * esc + 4, lado0 * esc + 4);
      const bt = cacheRaster(`btn_cerrar_${lado0}_${enc ? (E.izq ? 'p' : 'e') : 'n'}`, () => botonForjado('cerrar', lado0, lado0, enc ? (E.izq ? 'presionado' : 'encima') : 'normal', 'laton'));
      { const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(bt, bx, by, lado0 * esc, lado0 * esc); ctx.imageSmoothingEnabled = su; }
      if (E.clicIzq && enc) { E.clicIzq = false; if (lado === 'izq' && (p === 'dialogo' || p === 'tienda' || p === 'cofre' || p === 'viaje')) cerrarPaneles(); else ui[lado] = null; if (!ui.izq && !ui.der) (ui as any).origen = null; Sonido.efecto('click'); }
    }
    ctx.restore();
    E.x = ex; E.y = ey; origenPanel = [0, 0, 1];
  }
  if ((ui.izq || ui.der) && !entera) {
    const dentroDe = (lado: 'izq' | 'der') => { if (!ui[lado]) return false; const [x, y, w, h] = rectPanel(lado); return ex >= x && ex < x + w && ey >= y && ey < y + h; };
    if (dentroDe('izq') || dentroDe('der')) ui.sobreUI = true;
    // en táctil, tocar fuera de los paneles los cierra (y ese toque no camina)
    // con la tienda o el baúl abiertos, un toque que se sale del panel no cierra nada ni hace caminar: se cierra con la X
    else if (E.tactil && clic && E.clicIzq && (ui.izq === 'tienda' || ui.izq === 'cofre')) { E.clicIzq = false; ui.sobreUI = true; }
    else if (E.tactil && clic && E.clicIzq && !ui.mano && !ui.confirmar) { E.clicIzq = false; ui.sobreUI = true; cerrarPaneles(); (ui as any).guardaToque = performance.now() + 350; }
  }
  // recién cerrados los paneles con un toque, el toque siguiente (el dedo que iba al panel) no hace caminar
  if (E.tactil && (ui as any).guardaToque > performance.now()) { ui.sobreUI = true; if (E.clicIzq) E.clicIzq = false; }
  if (ui.confirmar) {
    // (30 nov 2026) en el táctil el Sí y el No miden 44 pt de verdad (medían 22) y la losa crece; `__dialogoViejo` lo de antes
    const hS = E.tactil && !(window as any).__dialogoViejo ? Math.max(28, Math.ceil(dedoLocal())) : 28, lsC = envolver(ui.confirmar.txt, 330);
    const w = 360, h = Math.max(110, 30 + lsC.length * 16 + 16 + hS + 12), x = W / 2 - w / 2, y = Math.max(8, H / 2 - h / 2 - 40), yS = y + h - 12 - hS;
    marco(x, y, w, h); lsC.forEach((l, i) => texto(l, W / 2, y + 30 + i * 16, { alin: 'center' }));
    if (boton(T('Sí', 'Yes'), x + 40, yS, 120, hS)) { ui.confirmar.si(); ui.confirmar = null; E.clicIzq = false; }
    if (boton(T('No', 'No'), x + w - 160, yS, 120, hS)) { ui.confirmar = null; E.clicIzq = false; }
    ui.sobreUI = true;
  }
}
// ---------------- (tanda 2 de la revisión de Fable) el inventario, la tienda y el baúl del teléfono, a pantalla entera
// En el teléfono acostado (1082 x 500 puntos del lienzo, 0,78 pt cada uno) el panel de siempre dejaba las casillas en 22,6 pt y el
// mundo detrás sin uso. Ahora un velo tapa el mundo, a la izquierda va una columna de pestañas grandes (la tienda, el baúl o el panel
// de la izquierda que esté abierto, la bolsa, el equipo y cerrar) y a la derecha la vista elegida: la bolsa y el baúl son el mismo
// panel de siempre recortado y agrandado al doble (casillas de 45 pt), el equipo con Thor y el Ceniciento a lo que entre, y la
// tienda una lista con el nombre y el precio de cada cosa. Con algo en la mano, pasar el dedo por una pestaña cambia de vista.
// `__menusMovilViejo` (o `__movil2Viejo`) vuelve a los paneles de antes.
type VistaMovil = 'bolsa' | 'equipo' | 'tienda' | 'baul' | 'otro';
const IZQ_ENTERA = new Set<string>(['tienda', 'cofre', 'relicario', 'favor', 'pers']);
function pantallaEntera(): boolean { return menusMovil() && ui.der === 'inv' && (!ui.izq || IZQ_ENTERA.has(ui.izq)); }
function vistasMovil(): { id: VistaMovil; txt: string }[] {
  const v: { id: VistaMovil; txt: string }[] = [];
  if (ui.izq === 'tienda') v.push({ id: 'tienda', txt: ui.tiendaTipo === 'vidente' ? T('Apuestas', 'Gamble') : ui.tiendaTipo === 'curandera' ? T('Remedios', 'Remedies') : T('Herrería', 'Smithy') });
  else if (ui.izq === 'cofre') v.push({ id: 'baul', txt: T('Baúl', 'Chest') });
  else if (ui.izq) v.push({ id: 'otro', txt: ({ relicario: T('Relicario', 'Reliquary'), favor: T('Favor', 'Favor'), pers: T('Personaje', 'Character') } as Record<string, string>)[ui.izq] ?? ui.izq });
  v.push({ id: 'bolsa', txt: T('Bolsa', 'Bag') }, { id: 'equipo', txt: T('Equipo', 'Gear') });
  return v;
}
/** Dibuja un trozo del panel de 320 x 432 (`r`: x0, y0, x1, y1 en puntos del panel) a la escala `s`, con su esquina en (dx, dy). */
function recorteMovil(r: [number, number, number, number], s: number, dx: number, dy: number, dibujar: () => void) {
  const ex = E.x, ey = E.y, cw = (r[2] - r[0]) * s, ch = (r[3] - r[1]) * s, tx = dx - r[0] * s, ty = dy - r[1] * s;
  const den = ex >= dx && ex < dx + cw && ey >= dy && ey < dy + ch;
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, cw, ch); ctx.clip(); ctx.translate(tx, ty); ctx.scale(s, s);
  E.x = den ? (ex - tx) / s : -1e5; E.y = den ? (ey - ty) / s : -1e5; origenPanel = [tx, ty, s]; escMovil = s;
  try { dibujar(); } finally { ctx.restore(); E.x = ex; E.y = ey; origenPanel = [0, 0, 1]; }
  // el canto de hierro alrededor del trozo
  ctx.save(); ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeRect(dx - 1, dy - 1, cw + 2, ch + 2); ctx.strokeStyle = '#7a6236'; ctx.lineWidth = 1; ctx.strokeRect(dx - 3.5, dy - 3.5, cw + 7, ch + 7); ctx.restore();
}
function panelesMovil(j: Juego, t: number) {
  if ((globalThis as any).__inv3d?.panel(j, t)) { alLadoMovil(j, t); return; } // (el inventario nuevo: héroe, hueco y bolsa juntos. Con la tienda o el baúl abiertos, ellos a la izquierda y la bolsa a la derecha)
  for (const p of [ui.der, ui.izq]) if (p && bajando3d(p, () => [0, 0, W, H], cerrarPaneles)) { ui.sobreUI = true; return; } // (todavía baja: la piedra a oscuras)
  const u = ui as any, D = Math.max(44, Math.ceil(DEDO())), m = 8, RW = Math.max(150, Math.round(D * 2.6));
  // (tanda 4: el velo era de 0,985 y por debajo se transparentaban el mundo y los mensajes, «Lona remendada…» bajo «Remedios»: ahora tapa del
  //  todo. `__veloFinoViejo` lo de antes)
  escMovil = 1; ctx.save(); ctx.fillStyle = viejo4('__veloFinoViejo') ? 'rgba(7,5,4,0.985)' : 'rgb(7,5,4)'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, RW + 2 * m, 0); g.addColorStop(0, 'rgba(40,28,18,0.55)'); g.addColorStop(1, 'rgba(40,28,18,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, RW + 2 * m, H); ctx.restore();
  ui.sobreUI = true;
  const vs = vistasMovil(), clave = `${ui.izq}|${ui.der}`;
  // al abrir la tienda o el baúl se empieza por ellos; lo que se abre desde la bolsa (el relicario) deja la vista donde estaba
  if (u.vistaMovilDe !== clave) { const sigue = u.vistaMovilDe && ui.izq !== 'tienda' && ui.izq !== 'cofre' && vs.some((q) => q.id === u.vistaMovil); u.vistaMovilDe = clave; if (!sigue) u.vistaMovil = vs[0].id; }
  if (!vs.some((q) => q.id === u.vistaMovil)) u.vistaMovil = vs[0].id;
  // la columna de pestañas
  let y = m;
  for (const q of vs) {
    const act = u.vistaMovil === q.id;
    if (boton(q.txt, m, y, RW, D, { gotico: true, tono: act ? 'oro' : undefined, id: `vm_${q.id}`, tam: 15 })) { E.clicIzq = false; if (!act) { u.vistaMovil = q.id; Sonido.efecto('click'); } }
    // con algo en la mano, pasar el dedo por la pestaña la abre (así se lleva de la bolsa al baúl o al equipo de un solo gesto)
    else if (ui.mano && E.izq && !act && dentro(m, y, RW, D)) { u.vistaMovil = q.id; Sonido.efecto('click'); }
    y += D + 6;
  }
  if (u.vistaMovil === 'equipo' && !sinArmas2()) {
    if (boton(T('Armas I / II', 'Weapons I / II'), m, y + 6, RW, D, { gotico: true, id: 'vm_armas', tam: 13 })) { E.clicIzq = false; cambiarArmas(j); }
    y += D + 12;
  }
  // girar al héroe del nicho con dos botones de dedo (las flechitas del panel miden unos 14 pt)
  if (u.vistaMovil === 'equipo' && !ui.mano) {
    const bw = Math.floor((RW - 6) / 2);
    // (tanda 4: '<' y '>' no están en la letra gótica y salían como rombos; van las comillas de pixel)
    const fl = viejo4('__equipoChicoViejo') ? ['<', '>'] : ['«', '»'];
    if (boton(fl[0], m, y + 6, bw, D, { gotico: true, id: 'vm_girar_izq', tam: 16 })) { E.clicIzq = false; girarMuneco(1); Sonido.efecto('click'); }
    if (boton(fl[1], m + bw + 6, y + 6, bw, D, { gotico: true, id: 'vm_girar_der', tam: 16 })) { E.clicIzq = false; girarMuneco(-1); Sonido.efecto('click'); }
  }
  if (u.vistaMovil === 'baul') envolver(T('Lo que guardes aquí lo ven todos tus héroes. Toca un objeto: su ficha, «A la bolsa» o «Al baúl».', 'Everything here is shared by all your heroes. Tap an item: its card, «To bag» or «To chest».'), RW - 8, 12).forEach((l, i) => texto(l, m + 4, y + 16 + i * 16, { tam: 12, color: '#a09070' }));
  if (boton(T('Cerrar', 'Close'), m, H - m - D, RW, D, { gotico: true, id: 'vm_cerrar', tam: 15 })) {
    E.clicIzq = false; if (ui.izq === 'tienda' || ui.izq === 'cofre') cerrarPaneles(); else { ui.izq = null; ui.der = null; } u.origen = null; Sonido.efecto('click'); return;
  }
  // la vista
  const X0 = m + RW + 18, Y0 = m + 4, CW = W - X0 - m - 4, CH = H - Y0 - m - 4;
  const v: VistaMovil = u.vistaMovil;
  if (v === 'bolsa') {
    const act = u.bolsaActiva ?? 0, bw = Math.max(D, 86);
    // las tres bolsas y ordenar, grandes, arriba de la rejilla
    const r: [number, number, number, number] = [8, 231, 312, 416]; // (desde 230 entraba la última fila de las pestañas chicas del panel: una línea de restos)
    const s = Math.max(1, Math.min(2, CW / (r[2] - r[0]), (CH - D - 10) / (r[3] - r[1])));
    const ancho = (r[2] - r[0]) * s, x0 = X0 + Math.floor((CW - ancho) / 2);
    for (let b = 0; b < BOLSA_HUD.bolsas; b++) {
      const bx = x0 + b * (bw + 8), on = act === b;
      if (boton(['I', 'II', 'III'][b], bx, Y0, bw, D, { gotico: true, tono: on ? 'oro' : undefined, id: `vm_bolsa${b}`, tam: 16 })) { E.clicIzq = false; u.bolsaActiva = b; Sonido.efecto('click'); }
      else if (ui.mano && E.izq && !on && dentro(bx, Y0, bw, D)) u.bolsaActiva = b;
    }
    const ow = Math.max(D * 2.4, 130);
    if (boton(T('Ordenar', 'Sort'), x0 + ancho - ow, Y0, ow, D, { gotico: true, id: 'vm_ordenar', tam: 14 })) { E.clicIzq = false; ordenarBolsa(j.heroe.d.bolsa, act); Sonido.efecto('equipar'); }
    recorteMovil(r, s, x0, Y0 + D + 10, () => panelInv(j, 0, 0, t));
  } else if (v === 'equipo') {
    // el equipo (sin la bolsa) a la derecha y Thor (y el Ceniciento) a la izquierda, a la misma escala
    const merc = !!j.heroe.d.merc && !(window as any).__mercViejo;
    // (tanda 4: las pestañas I y II y las flechas del muñeco miden 44 pt; las pestañas van más arriba, así que el recorte empieza antes)
    const grandes = E.tactil && !viejo4('__equipoChicoViejo');
    const rI: [number, number, number, number] = [6, grandes ? -4 : 22, 316, 217], rT: [number, number, number, number] = [merc ? -258 : -130, 34, -2, merc ? 306 : 282];
    const tw = (rI[2] - rI[0]) + 10 + (rT[2] - rT[0]), th = Math.max(rI[3] - rI[1], rT[3] - rT[1]);
    let s = Math.min(2, CW / tw, CH / th); s = Math.max(1, Math.floor(s * 4) / 4);
    const x0 = X0 + Math.floor((CW - tw * s) / 2), y0 = Y0 + Math.floor((CH - th * s) / 2);
    sinCompania = true;
    equipoGrande = grandes; fijarGiroGrande(grandes);
    try { recorteMovil(rI, s, x0 + Math.round(((rT[2] - rT[0]) + 10) * s), y0, () => panelInv(j, 0, 0, t)); } finally { sinCompania = false; equipoGrande = false; fijarGiroGrande(false); }
    recorteMovil(rT, s, x0, y0, () => { panelThor(j, -128, 40, t); panelMerc(j, -256, 40, t); });
  } else if (v === 'baul') {
    const r: [number, number, number, number] = [12, 62, 308, 298];
    const s = Math.max(1, Math.min(2, CW / (r[2] - r[0]), CH / (r[3] - r[1])));
    const x0 = X0 + Math.floor((CW - (r[2] - r[0]) * s) / 2), y0 = Y0 + Math.floor((CH - (r[3] - r[1]) * s) / 2);
    recorteMovil(r, s, x0, y0, () => panelCofre(j, 0, 0, t));
  } else if (v === 'tienda') tiendaMovil(j, X0, Y0, CW, CH, t, D);
  else {
    const p = ui.izq!; const r: [number, number, number, number] = [0, 0, 320, 432];
    const s = Math.max(1, Math.min(2, CW / 320, CH / 432));
    const x0 = X0 + Math.floor((CW - 320 * s) / 2), y0 = Y0 + Math.floor((CH - 432 * s) / 2);
    recorteMovil(r, s, x0, y0, () => dibujarPanel(j, p, 0, t, 0));
  }
}
/** Lo de siempre (la tienda, el baúl, el relicario...) a la izquierda del inventario nuevo. Si no caben los dos, el que se toca va adelante (`lado`, en mundo3d/inventario3d.ts). */
function alLadoMovil(j: Juego, t: number) {
  const q3 = (globalThis as any).__inv3d, z = ui.izq && ui.der === 'inv' ? (q3.lado() as { x: number; w: number; h: number; ve: number; yo: boolean; corre: () => void } | null) : null; if (!z) return; if ((globalThis as any).__trato3d?.lado(j, z, t) || (globalThis as any).__rel3d?.lado(j, z, t)) { q3.trasOtro(j); return; } const D = Math.max(44, Math.ceil(DEDO())), ex = E.x, css = W / Math.max(1, innerWidth);
  if (z.ve > 1) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, z.ve, H); ctx.clip(); ctx.fillStyle = 'rgb(7,5,4)'; ctx.fillRect(0, 0, z.ve, H); const g = ctx.createLinearGradient(0, 0, z.ve, 0); g.addColorStop(0, 'rgba(40,28,18,0.5)'); g.addColorStop(1, 'rgba(40,28,18,0.06)'); ctx.fillStyle = g; ctx.fillRect(0, 0, z.ve, H); if (ex >= z.ve) { E.x = -1e5; E.clicIzq = false; } const X0 = z.x + 4, CW = z.w - 12, Y0 = 8, CH = H - 16;
    try { if (ui.izq === 'tienda') tiendaMovil(j, X0, Y0, CW, CH, t, D, true); else { const c = ui.izq === 'cofre', r: [number, number, number, number] = c ? [12, 62, 308, 298] : [0, 0, 320, 432], s = Math.max(0.5, Math.min(2, CW / (r[2] - r[0]), (CH - (c ? D + 6 : 0)) / (r[3] - r[1]))), p = ui.izq!; if (c) textoGotico(T('Baúl', 'Chest'), X0 + D + 10, Y0 + D / 2, 18, { medio: true, tono: 'oro' }); recorteMovil(r, s, X0 + Math.floor((CW - (r[2] - r[0]) * s) / 2), c ? Y0 + D + 6 : Y0 + Math.floor((CH - (r[3] - r[1]) * s) / 2), () => (c ? panelCofre(j, 0, 0, t) : dibujarPanel(j, p, 0, t, 0))); } } finally { E.x = ex; ctx.restore(); }
    const s = ctx.createLinearGradient(z.ve - 16 * css, 0, z.ve, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = s; ctx.fillRect(z.ve - 16 * css, 0, 16 * css, H);
  }
  /* la lengüeta: corre lo de siempre para ver tu hueco (y ponerte algo), y lo trae de vuelta */ if (!ui.ficha && !ui.confirmar) { const bw = z.yo ? Math.round(D * 2) : D, bx = z.x + 4, by = z.yo ? H - D - 8 : 8; if (boton(z.yo ? (ui.izq === 'cofre' ? T('Baúl', 'Chest') : ui.izq === 'tienda' ? T('Tienda', 'Shop') : T('Volver', 'Back')) : '«', bx, by, bw, D, { gotico: true, id: 'inv3_lengua', tam: 15 })) { E.clicIzq = false; z.corre(); } }
  q3.trasOtro(j);
}
/** La tienda del teléfono: una lista de dos columnas, cada fila con el ícono, el nombre en su color y el precio. */
let tiendaToque: { x: number; y: number; mov: boolean } | null = null;
function tiendaMovil(j: Juego, x: number, y: number, w: number, h: number, t: number, D: number, /** al lado del inventario nuevo: una columna, y el oro ya está en la losa */ junto = false) {
  const hd = j.heroe.d, vid = ui.tiendaTipo === 'vidente';
  const tit = vid ? T('Apuestas', 'Gamble') : ui.tiendaTipo === 'curandera' ? T('Remedios', 'Remedies') : T('Armas y armaduras', 'Arms and armor');
  textoGotico(tit, x + 4 + (junto ? D + 6 : 0), y + D / 2, 18, { medio: true, tono: 'oro' });
  let xr = x + w;
  if (ui.tiendaTipo === 'herrero') {
    let costo = 0; for (const o of [...Object.values(hd.equipo), hd.armas2?.arma, hd.armas2?.izq]) if (o && o.durabMax) costo += Math.round((o.durabMax - o.durab) * (o.precio / o.durabMax) * 0.4 + (o.durab < o.durabMax ? 2 : 0));
    const bw = junto ? 168 : 230; xr -= bw;
    if (boton(`${T('Reparar todo', 'Repair all')} (${costo})`, xr, y, bw, D, { tam: 13, activo: costo > 0 && hd.oro >= costo, id: 'vm_reparar' })) { E.clicIzq = false; if (costo > 0 && hd.oro >= costo) { hd.oro -= costo; for (const o of [...Object.values(hd.equipo), hd.armas2?.arma, hd.armas2?.izq]) if (o) o.durab = o.durabMax; Sonido.efecto('reparar'); recalc(j); } }
    xr -= 12;
  }
  if (!junto) texto(`${T('Tu oro', 'Your gold')}: ${hd.oro.toLocaleString()}`, xr, y + D / 2 + 6, { alin: 'right', tam: 16, color: '#e8c050' });
  const ayuda = ui.mano ? `${T('Toca la lista para venderlo por', 'Tap the list to sell it for')} ${noSeVende(ui.mano) ? '—' : precioVenta(ui.mano).toLocaleString()}`
    : vid ? T('Toca un objeto para apostar por él', 'Tap an item to gamble for it') : T('Toca un objeto: su ficha y «Comprar». Para vender: tu bolsa, el objeto y «Vender».', 'Tap an item: its card and «Buy». To sell: your bag, the item and «Sell».');
  texto(ayuda, x + 4, y + D + 16, { tam: 12, color: ui.mano ? '#e8c050' : '#b0a080', max: w - 8 });
  const ly = y + D + 26, lh = h - (ly - y), cols = junto && w < 640 * (W / Math.max(1, innerWidth)) ? 1 : 2, gap = 10, colW = Math.floor((w - 14 - gap) / cols), rowH = D + 6;
  // lo que se repite (las cuatro pociones de maná iguales, los seis pergaminos) va en una sola fila con cuántas hay
  const grupos = new Map<string, EnBolsa[]>();
  for (const e of [...ui.tienda].sort((a, b) => a.y - b.y || a.x - b.x)) { const o = e.o, k = o.tipo === 'equipo' || vid ? `u${o.uid}` : `${o.tipo}|${o.base}|${(o as any).pocion ?? ''}|${(o as any).tam ?? ''}|${o.rareza}|${precioCompra(o)}|${cant(o)}`; const g = grupos.get(k); if (g) g.push(e); else grupos.set(k, [e]); }
  const lista = [...grupos.values()].map((g) => g[0]), cuantos = new Map(lista.map((e, i) => [e, [...grupos.values()][i].length]));
  const filas = Math.ceil(lista.length / cols), alto = filas * rowH;
  const vista: [number, number, number, number] = [x, ly, w - 12, lh];
  // con algo en la mano, el toque en la lista lo vende (el toque llega al levantar el dedo)
  if (ui.mano) { if (E.clicIzq && dentro(x, ly, w, lh)) { E.clicIzq = false; venderMano(j); } }
  const den = dentro(x, ly, w - 12, lh);
  if (!ui.mano && !ui.ficha && E.clicIzq && den) tiendaToque = { x: E.x, y: E.y, mov: false };
  const sy = deslizar('tiendaMovil', `${ui.tiendaTipo}|${lista.length}`, vista, alto, { toque: !ui.mano, rueda: true, paso: rowH });
  if (!ui.mano && E.clicIzq && den) E.clicIzq = false;
  if (tiendaToque && E.izq && Math.hypot(E.x - tiendaToque.x, E.y - tiendaToque.y) > 8) tiendaToque.mov = true;
  let tocado: EnBolsa | null = null;
  ctx.save(); ctx.beginPath(); ctx.rect(vista[0], vista[1], vista[2], vista[3]); ctx.clip();
  lista.forEach((b, i) => {
    const c = i % cols, f = Math.floor(i / cols), rx = x + c * (colW + gap), ry = ly + f * rowH - sy;
    if (ry + rowH < ly || ry > ly + lh) return;
    const o = b.o, p = vid ? precioApuesta(o) : precioCompra(o), puede = !(o.tipo === 'equipo' && !cumpleReq(hd, j.heroe.c, o));
    const pres = tiendaToque && !tiendaToque.mov && tiendaToque.x >= rx && tiendaToque.x < rx + colW && tiendaToque.y >= ry && tiendaToque.y < ry + rowH - 4;
    ctx.fillStyle = pres ? 'rgba(90,64,30,0.55)' : 'rgba(26,20,14,0.85)'; ctx.fillRect(rx, ry, colW, rowH - 4);
    ctx.strokeStyle = o.rareza === 'normal' ? '#3a2e20' : colorObj(o) + '90'; ctx.lineWidth = 1; ctx.strokeRect(rx + 0.5, ry + 0.5, colW - 1, rowH - 5);
    // el ícono, en su caja, sin deformarlo
    const cb = rowH - 10, iw = o.w * CELDA_INV - 1, ih = o.h * CELDA_INV - 1, k = Math.min(2, cb / ih, cb / iw);
    ctx.fillStyle = o.rareza === 'normal' || cosas3() ? 'rgba(40,40,60,0.35)' : colorObj(o) + '30'; ctx.fillRect(rx + 3, ry + 3, cb, cb);
    ctx.save(); ctx.translate(rx + 3 + Math.round((cb - iw * k) / 2), ry + 3 + Math.round((cb - ih * k) / 2)); ctx.scale(k, k); if (vid) ctx.globalAlpha = 0.85; icono(o, 0, 0, iw, ih, t); ctx.restore();
    if (!puede) { ctx.fillStyle = 'rgba(200,20,20,0.32)'; ctx.fillRect(rx + 3, ry + 3, cb, cb); }
    const tx = rx + cb + 12, tw = colW - cb - 18, nom = lineasObjeto(o)[0] ?? [TT(o.nombre), '#e0d0b0'];
    const n = cuantos.get(b) ?? 1;
    texto(nom[0] + (cant(o) > 1 ? ` ×${cant(o)}` : ''), tx, ry + 19, { tam: 14, color: nom[1], max: tw - (n > 1 ? 34 : 0) });
    if (n > 1) texto(`(${n})`, rx + colW - 6, ry + 19, { tam: 12, color: '#a09070', alin: 'right' });
    texto(`${p.toLocaleString()} ${T('de oro', 'gold')}`, tx, ry + rowH - 14, { tam: 13, color: hd.oro >= p ? '#e8c050' : '#ff5040' });
    if (!puede) texto(T('No lo puedes llevar', 'You cannot use it'), rx + colW - 6, ry + rowH - 14, { tam: 11, color: '#ff7060', alin: 'right' });
    else if (o.tipo === 'equipo' && !vid) { const mj = mejoraCacheada(hd, o); if (mj && mj.puede && mj.veredicto > 0) texto('▲', rx + colW - 8, ry + rowH - 14, { tam: 13, color: '#60e060', alin: 'right' }); }
    if (tiendaToque && !E.izq && !tiendaToque.mov && tiendaToque.x >= rx && tiendaToque.x < rx + colW && tiendaToque.y >= ry && tiendaToque.y < ry + rowH - 4) tocado = b;
    ((window as any).__filasTienda ??= {})[i] = [rx, ry, colW, rowH - 4];
  });
  ctx.restore();
  marcoDesliz(vista, alto, sy, [7, 5, 4], { ancho: 6, bx: x + w - 8 });
  if (tiendaToque && !E.izq) tiendaToque = null;
  if (tocado) { ui.ficha = { e: tocado, tipo: 'tienda', todos: ui.tienda }; olvidarDesliz('ficha'); ui.encima = null; Sonido.efecto('click'); }
  (window as any).__tiendaMovil = { n: lista.length, rowH, vista, sy };
}
function dibujarPanel(j: Juego, p: PanelId, x: number, t: number, y = panelY()) {
  switch (p) {
    case 'inv': return panelInv(j, x, y, t);
    case 'pers': return panelPers(j, x, y);
    case 'habs': return panelHabs(j, x, y);
    case 'elegirHab': return panelElegir(j, x, y);
    case 'cofre': return panelCofre(j, x, y, t);
    case 'tienda': return panelTienda(j, x, y, t);
    case 'dialogo': return panelDialogo(j, x, y);
    case 'viaje': return panelViaje(j, x, y);
    case 'misiones': return panelMisiones(j, x, y);
    case 'codice': return panelCodice(j, x, y);
    case 'menu': return panelMenu(j, x, y);
    case 'relicario': return panelRelicario(j, x, y, t);
    case 'favor': return panelFavor(j, x, y, t);
    case 'hoja': return panelHoja(j, x, y);
    case 'pagina' as any: {
      // La pista o la página arrancada: el título de la serie en latón, cuál es de cuántas, una raya, y el texto en letra
      // de libro (sentencia normal, no versalitas), centrado en una columna. El panel mide lo que mide el texto.
      // (Antes el texto se cortaba midiendo Georgia y se dibujaba en Cinzel: se salía del marco y quedaba en mayúsculas.)
      const PW = 320, tam = 15, alto = 22, cuerpo = envolver(ui.dialogoTexto ?? '', PW - 64, tam, FUENTE);
      const PH = Math.min(H - y - 8, Math.max(220, 118 + cuerpo.length * alto + 64));
      marco(x, y, PW, PH); titulo((ui as any).paginaPanel ?? T('Página arrancada', 'Torn page'), x, y, PW);
      const cx = x + PW / 2;
      const tit: string = (ui as any).paginaTitulo ?? ''; let tamT = 16; while (!sinPiedra() && tamT > 11 && ancho(tit, tamT, TITULO) > PW - 44) tamT--; // (un título largo se salía del marco)
      texto(tit, cx, y + 58, { alin: 'center', tam: tamT, color: '#e0b860', fuente: TITULO });
      // (los restos no son de una serie: en vez de «1 de 1», el lugar donde pasó)
      texto((ui as any).paginaSub ?? `${(ui as any).paginaN} ${T('de', 'of')} ${(ui as any).paginaTotal ?? 9}`, cx, y + 76, { alin: 'center', tam: 11, color: '#8a7456' });
      ctx.fillStyle = 'rgba(200,160,80,0.45)'; ctx.fillRect(cx - 60, y + 86, 120, 1); ctx.fillStyle = '#c8a050'; ctx.fillRect(cx - 2, y + 84, 4, 4);
      cuerpo.forEach((l, i) => texto(l, cx, y + 116 + i * alto, { alin: 'center', tam, color: '#e2d2b0', fuente: FUENTE }));
      if (boton(T('Cerrar', 'Close'), cx - 45, y + PH - 46, 90, 30, { tam: 13 })) { ui.izq = null; E.clicIzq = false; }
      return;
    }
  }
}

// ---------------- inventario (el panel de la Forja con el héroe real y armas 3D)
const CAS_HUD: Record<string, Casilla | null> = { casco: 'cabeza', pecho: 'torso', arma: 'arma', mano_libre: 'izq', guantes: 'manos', cinturon: 'cinturon', botas: 'pies', amuleto: 'amuleto', anillo_izq: 'anillo1', anillo_der: 'anillo2', talisman: 'talisman' };
/** (24 dic 2026) Lo que lleva ícono pintado (ui/oleo_objetos.ts) no lo dibuja el panel del motor: va encima, a los puntos del aparato, con sus marcas. */
interface Pintada { o: Objeto; d: any; x: number; y: number; w: number; h: number; bolsa: boolean; compara: 1 | -1 | 0 }
let cacheInv: { k: string; c: HTMLCanvasElement; p: Pintada[] } | null = null;
const VACIO = { pieza: 'vacio' } as any;
/** Para el motor, un ícono que no pinta nada: la casilla queda con su fondo de rareza. */
function sinIcono(w: number, h: number) { const k = `${JSON.stringify(VACIO)}|${w}|${h}|0`; if (!cacheIconos3D.has(k)) cacheIconos3D.set(k, { w: 1, h: 1, data: new Uint8ClampedArray(4) } as any); return VACIO; }
const COLOR_ENGASTE: Record<string, string> = { rubi: '#dc2828', zafiro: '#3c6ef0', esmeralda: '#28c85a', amatista: '#aa46dc', diamante: '#ebf0ff', topacio: '#f0c83c', runa: '#d2aa5a' };
/** (la página en 3D) la rareza se ve en la cosa y en la luz que deja, no en un cuadro de color: el motor pinta su casilla como la de algo común. */
const cosas3 = () => !!(globalThis as any).__cosa3d && !(globalThis as any).__cosasViejas, sinCuadro = (o: Objeto) => (cosas3() ? { ...aLoot(o), rarity: 'normal' as const } : aLoot(o));
/** Lo pintado y, encima, lo que el motor le ponía a cada casilla de la bolsa: engastes, durabilidad y la flecha de si es mejor. */
function pintadasInv(x: number, y: number, ps: Pintada[]) {
  for (const p of ps) {
    if (!(globalThis as any).__cosa3d?.(ctx, p.o, x + p.x + 1.5, y + p.y + 1.5, p.w - 3, p.h - 3)) pintarObjeto(p.d, x + p.x + 1.5, y + p.y + 1.5, p.w - 3, p.h - 3); if (!p.bolsa) continue;
    const X = x + p.x + 1, Y = y + p.y + 1, w = p.w - 2, h = p.h - 2, o = p.o; ctx.save();
    if (o.huecos) { const n = o.huecos, paso = Math.min(9, (w - 6) / n), x0 = X + (w - paso * (n - 1)) / 2; for (let i = 0; i < n; i++) { const g = gemaDe(o.engarces[i]), cx = x0 + i * paso, cy = Y + h - 9; ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8d7a58'; ctx.lineWidth = 0.8; ctx.stroke(); if (g) { ctx.fillStyle = COLOR_ENGASTE[g] ?? '#c8c8c8'; ctx.beginPath(); ctx.arc(cx, cy, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(cx - 0.8, cy - 0.9, 0.7, 0, Math.PI * 2); ctx.fill(); } } }
    if (o.durabMax) { const f = Math.max(0, Math.min(1, o.durab / o.durabMax)); ctx.fillStyle = 'rgba(10,8,8,0.8)'; ctx.fillRect(X + 4, Y + h - 3, w - 8, 2); ctx.fillStyle = f > 0.5 ? '#5abe50' : f > 0.25 ? '#dcb43c' : '#dc3c32'; ctx.fillRect(X + 4, Y + h - 3, Math.max(1, (w - 8) * f), 2); }
    if (p.compara) { const cx = X + w - 6, cy = Y + 6, k = p.compara > 0 ? -1 : 1; ctx.fillStyle = 'rgba(8,6,5,0.75)'; ctx.beginPath(); ctx.moveTo(cx, cy + 3.6 * k); ctx.lineTo(cx + 5, cy - 2.6 * k); ctx.lineTo(cx - 5, cy - 2.6 * k); ctx.fill(); ctx.fillStyle = p.compara > 0 ? '#5ae65a' : '#e6463c'; ctx.beginPath(); ctx.moveTo(cx, cy + 2.4 * k); ctx.lineTo(cx + 3.5, cy - 1.8 * k); ctx.lineTo(cx - 3.5, cy - 1.8 * k); ctx.fill(); }
    ctx.restore();
  }
}
let esperaInv: { k: string; claves: string[]; t: number } | null = null;
/** Lo que el motor necesita para armar el panel del inventario, y la clave de cada objeto que lleva ícono (para saber si ya está pintado). */
function datosInv(j: Juego, act: number) {
  const h = j.heroe, d = h.d;
    const equipo: Record<string, { it: any; arma3d?: any }> = {};
    const pintadas: Pintada[] = [];
    for (const [hid, cas] of Object.entries(CAS_HUD)) {
      const o = cas ? d.equipo[cas] : undefined; if (!o) continue; const q = desc3D(o), e = EQUIPO_HUD.find((z) => z.id === hid);
      if (e && tieneOleo(q)) { equipo[hid] = { it: sinCuadro(o), icono3d: sinIcono(e.w - 4, e.h - 4) } as any; pintadas.push({ o, d: q, x: e.x, y: e.y, w: e.w, h: e.h, bolsa: false, compara: 0 }); }
      else equipo[hid] = { it: aLoot(o), arma3d: arma3dDe(o) };
    }
    const bolsa: ObjetoInv[] = d.bolsa.filter((e) => (e.b ?? 0) === act).map((e) => {
      const r = baseDe(e.o)?.ranura; const cas = r === 'anillo' ? 'anillo1' : (r as Casilla);
      const puesto = cas ? d.equipo[cas] : undefined;
      let compara: 1 | -1 | 0 = 0;
      if (puesto && e.o.tipo === 'equipo' && (window as any).__comparaVieja) { const a = (e.o.dano ? (e.o.dano[0] + e.o.dano[1]) : 0) + (e.o.def ?? 0) + e.o.stats.length * 3, b = (puesto.dano ? puesto.dano[0] + puesto.dano[1] : 0) + (puesto.def ?? 0) + puesto.stats.length * 3; compara = a > b ? 1 : a < b ? -1 : 0; }
      // la flecha de la casilla: lo que de verdad le cambia al héroe (calcular del juego), no la suma de números del objeto
      else if (e.o.tipo === 'equipo') { const m = mejoraCacheada(d, e.o); if (m && m.puede && (m.actual || m.veredicto > 0)) compara = m.veredicto; }
      const q = desc3D(e.o), pw = e.o.w * CELDA_INV + 1, ph = e.o.h * CELDA_INV + 1;
      if (tieneOleo(q)) { pintadas.push({ o: e.o, d: q, x: BOLSA_HUD.x + e.x * CELDA_INV, y: BOLSA_HUD.y + e.y * CELDA_INV, w: pw, h: ph, bolsa: true, compara }); return { it: sinCuadro(e.o), icono3d: sinIcono(pw - 4, ph - 4), x: e.x, y: e.y, w: e.o.w, h: e.o.h } as ObjetoInv; }
      return { it: aLoot(e.o), arma3d: arma3dDe(e.o), x: e.x, y: e.y, w: e.o.w, h: e.o.h, durabilidad: e.o.durabMax ? e.o.durab / e.o.durabMax : undefined, engastes: e.o.huecos ? Array.from({ length: e.o.huecos }, (_, i) => gemaDe(e.o.engarces[i])) : undefined, compara } as ObjetoInv;
    });
    const ocup = d.bolsa.reduce((s2, e) => s2 + e.o.w * e.o.h, 0);
  const claveO = (o: Objeto) => o.uid + '|' + (o.identificado === false ? 0 : 1) + '|' + o.engarces.length;
  const claves = [...Object.values(d.equipo).filter(Boolean) as Objeto[], ...d.bolsa.filter((e) => (e.b ?? 0) === act).map((e) => e.o)].filter((o) => !tieneOleo(desc3D(o))).map(claveO); // (lo pintado no espera al obrero)
  const o: Parameters<typeof panelInventario>[1] = { heroe: { cuerpo: cuerpoDe(d), equipo: equipoVisual(d), ropaBase: ropaBase(d.clase) }, sinHeroe: true, equipo, bolsa, bolsaActiva: act, oro: d.oro, resumen: { danio: h.c.dano, defensa: h.c.def, res: [h.c.res.fuego, h.c.res.frio, h.c.res.rayo, h.c.res.veneno], peso: [ocup, BOLSA_W * BOLSA_H * 3] }, cuadro: 0 };
  return { o, claves, pintadas };
}
/** (cada 2 s, con la bolsa cerrada o abierta) Si hay algo sin su ícono, el obrero lo va pintando: al abrir la bolsa ya está. */
export function calentarInventario(j: Juego) { try { const A = datosInv(j, (ui as any).bolsaActiva ?? 0); if (!panelCaliente(A.claves)) calentarPanel(IDI ? 'en' : 'es', A.o, A.claves); } catch { /* nada */ } }
function panelInv(j: Juego, x: number, y: number, t: number) {
  const h = j.heroe, d = h.d;
  const act = (ui as any).bolsaActiva ?? 0;
  const firma = JSON.stringify([IDI, act, d.oro, d.nivel, d.fue, d.des, Object.entries(d.equipo).map(([k, o]) => [k, o!.uid, Math.ceil(o!.durab), o!.engarces.length, o!.identificado === false ? 0 : 1, tieneOleo(desc3D(o!)) ? 1 : 0]), d.bolsa.map((e) => [e.o.uid, e.x, e.y, e.b ?? 0, e.o.engarces.length, Math.ceil(e.o.durab), e.o.identificado === false ? 0 : 1, e.o.huecos, tieneOleo(desc3D(e.o)) ? 1 : 0]), h.c.dano, h.c.def]);
  if (!cacheInv || cacheInv.k !== firma) {
    // (rendimiento, 23 dic 2026) Con cosas nuevas, pintar sus íconos acá paraba el juego 0,2 a 1,2 s. Si falta alguno y hay un panel anterior
    // que mostrar, los pinta el obrero y el panel nuevo entra cuando están (a lo sumo 1,5 s); si ya están todos, se arma al toque como siempre.
    const ahoraI = performance.now();
    if (esperaInv && esperaInv.k === firma && !panelCaliente(esperaInv.claves) && ahoraI - esperaInv.t < 1500) { /* sigue el anterior (o la losa vacía, abajo) */ }
    else {
      const A = datosInv(j, act);
      if (!(esperaInv && esperaInv.k === firma) && !panelCaliente(A.claves) && calentarPanel(IDI ? 'en' : 'es', A.o, A.claves)) esperaInv = { k: firma, claves: A.claves, t: ahoraI };
      else { const p = panelInventario(IDI ? 'en' : 'es', A.o); cacheInv = { k: firma, c: rasterACanvas(p.img), p: A.pintadas }; esperaInv = null; }
    }
  }
  // (la primera vez, si todavía se están pintando los íconos: la losa vacía un instante, sin parar el juego)
  if (!cacheInv) marco(x, y, 320, 432); else
  { ctx.drawImage(cacheInv.c, x, y); pintadasInv(x, y, cacheInv.p); }
  // el héroe en su nicho: en vivo, con lo que lleva, en pixel art y se puede girar (ui/muneco.ts)
  munecoInventario(j, x, y, t, !!ui.mano);
  // pestañas y ordenar
  const yt = BOLSA_HUD.y - 14;
  for (let b2 = 0; b2 < BOLSA_HUD.bolsas; b2++) if (dentro(x + BOLSA_HUD.x + b2 * 40, y + yt, 38, 13) && E.clicIzq) { E.clicIzq = false; (ui as any).bolsaActiva = b2; Sonido.efecto('click'); }
  if (dentro(x + 320 - 15 - 70, y + yt - 1, 70, 14) && E.clicIzq) { E.clicIzq = false; ordenarBolsa(d.bolsa, act); Sonido.efecto('equipar'); }
  if (ui.mano) for (let b2 = 0; b2 < BOLSA_HUD.bolsas; b2++) if (dentro(x + BOLSA_HUD.x + b2 * 40, y + yt, 38, 13)) (ui as any).bolsaActiva = b2;
  // equipo
  for (const e of EQUIPO_HUD) {
    const cas = CAS_HUD[e.id]; if (!cas) continue;
    const o = h.d.equipo[cas];
    const ex = x + e.x, ey = y + e.y;
    { const [ox, oy, k] = origenPanel; ((window as any).__casillasEquipo ??= {})[cas] = [ox + ex * k, oy + ey * k, e.w * k, e.h * k]; }
    if (o && o.durabMax && o.durab <= 0) { ctx.fillStyle = 'rgba(160,0,0,0.35)'; ctx.fillRect(ex, ey, e.w, e.h); }
    // destello corto en la casilla que se acaba de equipar
    const fl = (ui as any).destello as { cas: Casilla; t: number } | undefined;
    if (fl && fl.cas === cas) { const k = 1 - (performance.now() - fl.t) / 500; if (k > 0) { ctx.save(); ctx.fillStyle = `rgba(255,220,120,${0.45 * k})`; ctx.fillRect(ex, ey, e.w, e.h); ctx.strokeStyle = `rgba(255,240,180,${k})`; ctx.lineWidth = 2; ctx.strokeRect(ex + 1, ey + 1, e.w - 2, e.h - 2); ctx.restore(); } }
    if (dentro(ex, ey, e.w, e.h)) {
      if (ui.mano) { const ok = ranuraCasa(ui.mano, cas) && cumpleReq(h.d, h.c, ui.mano); ctx.strokeStyle = ok ? '#40ff40' : '#ff4040'; ctx.strokeRect(ex + 1, ey + 1, e.w - 2, e.h - 2); }
      else if (o) ui.encima = { o, x: ex + e.w / 2, y: ey, comparar: false };
      if (E.clicIzq) { E.clicIzq = false; if (!clicEquipoD2(j, o, [ex, ey, e.w, e.h])) {
        // (6 dic 2026) en el táctil, tocar lo puesto con la mano vacía abre su ficha (antes no había cómo leerlo)
        if (E.tactil && o && !ui.mano && !sinScroll()) { ui.ficha = { e: { o, x: 0, y: 0 }, tipo: 'equipo', todos: [], cas }; ui.ficha.todos.push(ui.ficha.e); olvidarDesliz('ficha'); ui.encima = null; Sonido.efecto('click'); }
        else clicEquipo(j, cas);
      } }
    }
  }
  { const ea = EQUIPO_HUD.find((e) => e.id === 'arma'); if (ea) pestanasArmas(j, x + ea.x, y + ea.y, ea.w, equipoGrande); }
  rejillaObjetos(j, h.d.bolsa, x + BOLSA_HUD.x, y + BOLSA_HUD.y, BOLSA_W, BOLSA_H, t, 'bolsa', act);
  if (sinCompania) return;
  panelThor(j, x - 128, y + 40, t);
  panelMerc(j, x - 256, y + 40, t);
}
/** (tanda 2) en la vista del equipo del teléfono Thor y el Ceniciento van en su propio trozo */
let sinCompania = false;
/** El panel de Thor, pegado al inventario: su retrato, sus stats y sus dos casillas (collar y barda). */
function panelThor(j: Juego, x: number, y: number, t: number) {
  const h = j.heroe, d = h.d, th = (d.thor ??= {});
  const W2 = 122, H2 = 236;
  marco(x, y, W2, H2);
  titulo('Thor', x, y - 6, W2);
  // retrato: su sprite del tramo actual, quieto mirando al frente
  const m = thorDe(j), tr = tramoThor(d);
  // (25 dic: de tres cuartos, a puntos enteros del aparato y en su nicho con luz. De frente y a 1,4 se leía como un juguete de bloques. `__thorFrente` lo de antes)
  const deFrente = !!(window as any).__thorFrente, fs = cuadrosMonstruo(m?.def.sprite ?? `thor_${tr}`, 'quieto', deFrente ? 's' : 'so');
  ctx.fillStyle = '#0a0806'; ctx.fillRect(x + 8, y + 30, W2 - 16, 74);
  if (fs.length && deFrente) { const q = fs[Math.floor(t * 4) % fs.length]; ctx.save(); ctx.imageSmoothingEnabled = false; dibujarCuadro(ctx, q, x + W2 / 2, y + 96, 1.4); ctx.restore(); }
  else if (fs.length) {
    const q = fs[Math.floor(t * 4) % fs.length], cx = x + W2 / 2, py = y + 94, vela = 0.9 + 0.1 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
    ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 30, W2 - 16, 74); ctx.clip();
    const luz = ctx.createRadialGradient(cx - 8, y + 58, 4, cx, y + 66, 62); luz.addColorStop(0, `rgba(150,92,44,${0.62 * vela})`); luz.addColorStop(0.55, `rgba(74,42,22,${0.5 * vela})`); luz.addColorStop(1, 'rgba(10,8,6,0)'); ctx.fillStyle = luz; ctx.fillRect(x + 8, y + 30, W2 - 16, 74);
    const piso = ctx.createLinearGradient(0, y + 80, 0, y + 104); piso.addColorStop(0, 'rgba(120,84,50,0)'); piso.addColorStop(0.3, 'rgba(120,84,50,0.32)'); piso.addColorStop(1, 'rgba(30,20,12,0.5)'); ctx.fillStyle = piso; ctx.fillRect(x + 8, y + 80, W2 - 16, 24);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.ellipse(cx + 2, py - 5, 32, 8, 0, 0, Math.PI * 2); ctx.fill();
    const p = ctx.getTransform(), k = Math.max(1, Math.round(1.55 * p.a)), X = Math.round(p.a * (cx + 2) + p.e), Y = Math.round(p.d * py + p.f);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; if (!(globalThis as any).__thor3d?.(ctx, X, Y, (W2 - 16) * p.a, 74 * p.d, th.barda ?? 0, t)) dibujarCuadro(ctx, q, X, Y, k); ctx.restore(); // (acto 1 en 3D: el del mundo, mundo3d/muneco3d.ts)
  }
  else texto(T('descansando', 'resting'), x + W2 / 2, y + 66, { color: '#a09070', tam: 10, alin: 'center' });
  // stats
  let ly = y + 116;
  const linea = (a: string, col = '#d8ccb0') => { texto(a, x + 10, ly, { color: col, tam: 10 }); ly += 13; };
  linea(`${T('Nivel', 'Level')} ${d.nivel}  ·  ${T('tramo', 'tier')} ${tr}`);
  if (m) { linea(`${T('Vida', 'Life')} ${Math.round(m.vida)} / ${m.vidaMax}`); linea(`${T('Daño', 'Damage')} ${Math.round(m.dano[0])}-${Math.round(m.dano[1])}`); }
  else linea(T(`Vuelve en ${Math.ceil(th.descanso ?? 0)} s`, `Back in ${Math.ceil(th.descanso ?? 0)} s`), '#c0a070');
  // casillas
  const cas: [('collar' | 'barda'), number, number, number][] = [['collar', x + 14, y + 168, 40], ['barda', x + 64, y + 160, 48]];
  for (const [tipo, cx, cy, s] of cas) {
    const o = tipo === 'collar' ? th.collar : th.bardaObj;
    ctx.fillStyle = '#0d0a08'; ctx.fillRect(cx, cy, s, s); ctx.strokeStyle = '#5a4630'; ctx.strokeRect(cx + 0.5, cy + 0.5, s - 1, s - 1);
    if (o) iconoThor(o, cx, cy, s, s, t);
    else texto(tipo === 'collar' ? T('collar', 'collar') : T('barda', 'barding'), cx + s / 2, cy + s / 2 + 3, { color: '#6a5a40', tam: 9, alin: 'center' });
    if (!dentro(cx, cy, s, s)) continue;
    const vale = ui.mano && ui.mano.tipo === 'thor' && ui.mano.base === `thor_${tipo}`;
    if (ui.mano) { ctx.strokeStyle = vale ? '#40ff40' : '#ff4040'; ctx.strokeRect(cx + 1, cy + 1, s - 2, s - 2); }
    else if (o) ui.encima = { o, x: cx + s / 2, y: cy, comparar: false };
    if (E.clicIzq) { E.clicIzq = false; ponerThor(j, tipo); }
  }
}
/** Pone (o saca) el collar o la barda de Thor con lo que hay en la mano. */
function ponerThor(j: Juego, tipo: 'collar' | 'barda', o?: Objeto) {
  const th = (j.heroe.d.thor ??= {}); const nuevo = o ?? ui.mano;
  if (nuevo && !(nuevo.tipo === 'thor' && nuevo.base === `thor_${tipo}`)) { Sonido.efecto('negado'); return null; }
  const viejo = (tipo === 'collar' ? th.collar : th.bardaObj) ?? null;
  if (tipo === 'collar') th.collar = nuevo ?? undefined; else { th.bardaObj = nuevo ?? undefined; th.barda = nuevo?.tramo ?? 0; }
  if (!o) ui.mano = viejo;
  Sonido.efecto('equipar');
  // que se note: chispas sobre Thor y el aviso de lo que lleva ahora
  { const t = thorDe(j); if (t) j.efectos.push({ id: 'chispas_curacion', x: t.x, y: t.y, t: 0, dir: 0, escala: 1, z: 0 } as any);
    if (nuevo) msg(j, [`Thor lleva ahora: ${nuevo.nombre[0]}`, `Thor now wears: ${nuevo.nombre[1] || nuevo.nombre[0]}`], '#ffd080');
    else msg(j, tipo === 'collar' ? ['Thor se queda sin collar.', 'Thor is left without a collar.'] : ['Thor va a pelo, sin barda.', 'Thor goes bare, without barding.'], '#c0b090'); }
  return viejo;
}
const GEMA_HUD: Record<string, string> = { rubi: 'rubi', zafiro: 'zafiro', topacio: 'topacio', esmeralda: 'esmeralda', amatista: 'amatista', diamante: 'diamante', calavera: 'diamante' };
function gemaDe(id?: string): string | null { if (!id) return null; const k = Object.keys(GEMA_HUD).find((g) => id.startsWith(g)); return k ? GEMA_HUD[k] : 'runa'; }
function ordenarBolsa(lista: EnBolsa[], b: number) {
  const mios = lista.filter((e) => (e.b ?? 0) === b).sort((p, q) => q.o.h * q.o.w - p.o.h * p.o.w || q.o.h - p.o.h);
  for (const e of mios) lista.splice(lista.indexOf(e), 1);
  for (const e of mios) { const p = lugarEn(lista, e.o, BOLSA_W, BOLSA_H, b) ?? [e.x, e.y]; lista.push({ o: e.o, x: p[0], y: p[1], b }); }
}
function ranuraCasa(o: Objeto, cas: Casilla) {
  const r = baseDe(o)?.ranura; if (!r || o.tipo !== 'equipo') return false;
  if (r === 'anillo') return cas === 'anillo1' || cas === 'anillo2';
  return r === cas;
}
function clicEquipo(j: Juego, cas: Casilla) {
  const h = j.heroe, actual = h.d.equipo[cas] ?? null;
  if (ui.mano) {
    // gema en un objeto con huecos
    if ((ui.mano.tipo === 'gema' || ui.mano.tipo === 'runa') && actual && actual.huecos > actual.engarces.length) { if (engarzar(actual, ui.mano)) { ui.mano = null; Sonido.efecto('equipar'); recalc(j); } return; }
    if (!ranuraCasa(ui.mano, cas)) { Sonido.efecto('negado'); return; }
    if (!cumpleReq(h.d, h.c, ui.mano)) { Sonido.efecto('negado'); msg(j, avisoVoz('no_usar', ['No cumplo los requisitos.', 'I do not meet the requirements.']), '#ff5050'); return; }
    // dos manos y escudo
    const b = baseDe(ui.mano)!;
    if (cas === 'izq' && h.d.equipo.arma && baseDe(h.d.equipo.arma)?.dosManos) { Sonido.efecto('negado'); msg(j, ['Llevo un arma a dos manos.', 'I am wielding a two-handed weapon.']); return; }
    h.d.equipo[cas] = ui.mano; ui.mano = actual;
    if (cas === 'arma' && b.dosManos && h.d.equipo.izq && !ui.mano) { ui.mano = h.d.equipo.izq; delete h.d.equipo.izq; }
    sonidoEquipar(h.d.equipo[cas]!); (ui as any).destello = { cas, t: performance.now() };
  } else if (actual) { ui.mano = actual; delete h.d.equipo[cas]; Sonido.efecto('equipar'); }
  recalc(j);
}
/** El sonido de ponerse algo: metal para armas y armaduras pesadas, tela o cuero para lo liviano, tintineo para joyas. */
function sonidoEquipar(o: Objeto) {
  const b = baseDe(o);
  if (b?.ranura === 'anillo' || b?.ranura === 'amuleto' || b?.ranura === 'talisman') Sonido.efecto('equipar', { tono: 1.7, vol: 0.6 });
  else if (b?.arma || (b?.req.fue ?? 0) >= 30) Sonido.efecto('equipar', { tono: 0.85 });
  else Sonido.efecto('equipar', { tono: 0.55, vol: 0.7 });
}
/** Casilla a la que va un objeto con equipar rápido: los anillos al dedo libre, o en lugar del izquierdo. */
function casillaPara(j: Juego, o: Objeto): Casilla | null {
  const r = baseDe(o)?.ranura; if (!r || o.tipo !== 'equipo') return null;
  const eq = j.heroe.d.equipo;
  if (r === 'anillo') return !eq.anillo1 ? 'anillo1' : !eq.anillo2 ? 'anillo2' : 'anillo1';
  return r as Casilla;
}
/**
 * Equipar de un clic (clic derecho o doble clic en la bolsa): se pone el objeto y lo que llevaba vuelve a la bolsa,
 * a la misma casilla si cabe o a la primera libre. Un arma a dos manos manda el escudo a la bolsa, y un escudo con un
 * arma a dos manos puesta manda el arma. Devuelve false (y no toca nada) si no cumple requisitos o no hay lugar.
 */
export function equiparRapido(j: Juego, e: EnBolsa, todos: EnBolsa[]): boolean {
  const h = j.heroe, d = h.d, o = e.o, b = baseDe(o);
  const cas = casillaPara(j, o); if (!cas || !b) return false;
  if (!cumpleReq(d, h.c, o)) { Sonido.efecto('negado'); msg(j, avisoVoz('no_usar', ['No cumplo los requisitos para llevar eso.', 'I do not meet the requirements to wear that.']), '#ff5050'); return false; }
  const sale: Objeto[] = [];
  if (d.equipo[cas]) sale.push(d.equipo[cas]!);
  if (cas === 'arma' && b.dosManos && d.equipo.izq) sale.push(d.equipo.izq);
  if (cas === 'izq' && d.equipo.arma && baseDe(d.equipo.arma)?.dosManos) sale.push(d.equipo.arma);
  const i = todos.indexOf(e); if (i >= 0) todos.splice(i, 1);
  const puestos: EnBolsa[] = [];
  for (const [k, s2] of sale.entries()) {
    const bb = e.b ?? 0;
    const p: [number, number, number] | null = k === 0 && e.x + s2.w <= BOLSA_W && e.y + s2.h <= BOLSA_H && libre(todos, e.x, e.y, s2.w, s2.h, undefined, bb) ? [e.x, e.y, bb] : lugarBolsa(todos, s2);
    if (!p) {
      for (const q of puestos) todos.splice(todos.indexOf(q), 1);
      todos.push(e); Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar en la bolsa para cambiarlo.', 'I have no room in the bag to swap it.']), '#ff5050');
      return false;
    }
    const nb: EnBolsa = { o: s2, x: p[0], y: p[1], b: p[2] }; todos.push(nb); puestos.push(nb);
  }
  for (const s2 of sale) for (const c of CASILLAS) if (d.equipo[c] === s2) delete d.equipo[c];
  d.equipo[cas] = o;
  sonidoEquipar(o); (ui as any).destello = { cas, t: performance.now() };
  recalc(j);
  return true;
}
/** Lo último que se levantó de la bolsa y de dónde: para reconocer el doble clic. */
function levantadoDe(e: EnBolsa | null) { (ui as any).levantado = e ? { o: e.o, x: e.x, y: e.y, b: e.b ?? 0, t: performance.now(), mx: E.x, my: E.y } : null; }
/** Rejilla de objetos (bolsa, cofre, tienda). */
function rejillaObjetos(j: Juego, todos: EnBolsa[], x: number, y: number, cw: number, ch: number, t: number, tipo: 'bolsa' | 'cofre' | 'tienda', bb?: number) {
  const C = CELDA_INV;
  const lista = bb === undefined ? todos : todos.filter((e) => (e.b ?? 0) === bb);
  const quitar = (e: EnBolsa) => { const i = todos.indexOf(e); if (i >= 0) todos.splice(i, 1); };
  const poner = (e: EnBolsa) => { if (bb !== undefined) e.b = bb; todos.push(e); };
  if (tipo !== 'bolsa') { ctx.fillStyle = '#0a0806'; ctx.fillRect(x, y, cw * C, ch * C); ctx.strokeStyle = '#2a2219'; for (let i = 0; i <= cw; i++) { ctx.beginPath(); ctx.moveTo(x + i * C + 0.5, y); ctx.lineTo(x + i * C + 0.5, y + ch * C); ctx.stroke(); } for (let k = 0; k <= ch; k++) { ctx.beginPath(); ctx.moveTo(x, y + k * C + 0.5); ctx.lineTo(x + cw * C, y + k * C + 0.5); ctx.stroke(); } }
  if (tipo !== 'bolsa') for (const b of lista) {
    const ox = x + b.x * C, oy = y + b.y * C;
    ctx.fillStyle = b.o.rareza === 'normal' || cosas3() ? 'rgba(40,40,60,0.35)' : colorObj(b.o) + '30'; ctx.fillRect(ox + 1, oy + 1, b.o.w * C - 1, b.o.h * C - 1);
    if (tipo === 'tienda' && ui.tiendaTipo === 'vidente') { ctx.globalAlpha = 0.85; }
    icono(b.o, ox + 1, oy + 1, b.o.w * C - 1, b.o.h * C - 1, t);
    ctx.globalAlpha = 1;
    if (!cumpleReq(j.heroe.d, j.heroe.c, b.o) && b.o.tipo === 'equipo') { ctx.fillStyle = 'rgba(200,20,20,0.32)'; ctx.fillRect(ox + 1, oy + 1, b.o.w * C - 1, b.o.h * C - 1); }
  }
  // el equipo de Thor lleva su ícono propio de la Forja encima del que pinta el panel
  if (tipo === 'bolsa') for (const b of lista) if (b.o.tipo === 'thor') { const ox = x + b.x * C + 1, oy = y + b.y * C + 1, w = b.o.w * C - 2, hh = b.o.h * C - 2; ctx.fillStyle = '#0e0b09'; ctx.fillRect(ox, oy, w, hh); ctx.fillStyle = colorObj(b.o) + '30'; ctx.fillRect(ox, oy, w, hh); iconoThor(b.o, ox, oy, w, hh, t); }
  // la bolsa la pinta el panel de la Forja: encima, en rojo, lo que el héroe todavía no puede llevar
  if (tipo === 'bolsa') for (const b of lista) if (b.o.tipo === 'equipo' && !cumpleReq(j.heroe.d, j.heroe.c, b.o)) { ctx.fillStyle = 'rgba(200,20,20,0.32)'; ctx.fillRect(x + b.x * C + 1, y + b.y * C + 1, b.o.w * C - 2, b.o.h * C - 2); ctx.strokeStyle = 'rgba(255,60,60,0.7)'; ctx.strokeRect(x + b.x * C + 1.5, y + b.y * C + 1.5, b.o.w * C - 3, b.o.h * C - 3); }
  // (objetos de Diablo 2) íconos de pixel, el "?" de lo no identificado, las cargas del tomo y las llaves
  encimaRejilla(j, lista, x, y, C, t, tipo === 'bolsa');
  // pilas de pociones: el número en la esquina
  for (const b of lista) if (b.o.tipo === 'pocion' && cant(b.o) > 1) texto(String(cant(b.o)), x + (b.x + b.o.w) * C - 3, y + (b.y + b.o.h) * C - 4, { tam: 11, alin: 'right', color: '#ffffff' });
  { const [ox, oy, k] = origenPanel; ((window as any).__rejillas ??= {})[tipo] = { x: ox + x * k, y: oy + y * k, cw, ch, C: C * k, b: bb ?? 0 }; }
  if (ui.ficha || !dentro(x, y, cw * C, ch * C)) return;
  const cx = Math.floor((E.x - x) / C), cy = Math.floor((E.y - y) / C);
  const bajo = lista.find((b) => cx >= b.x && cx < b.x + b.o.w && cy >= b.y && cy < b.y + b.o.h);
  if (ui.mano) {
    // la casilla de arriba a la izquierda del objeto es la que está bajo el cursor (antes se tomaba el centro del objeto y el
    // cursor quedaba a mitad del arma: costaba meterla en el baúl). `__arrastreViejo` vuelve a lo de antes.
    const viejo = (window as any).__arrastreViejo;
    const mx = viejo ? Math.round((E.x - x) / C - ui.mano.w / 2) : cx, my = viejo ? Math.round((E.y - y) / C - ui.mano.h / 2) : cy;
    const px = Math.max(0, Math.min(cw - ui.mano.w, mx)), py = Math.max(0, Math.min(ch - ui.mano.h, my));
    { const [ox, oy, k] = origenPanel; (ui as any).manoEn = { x: ox + (x + px * C) * k, y: oy + (y + py * C) * k }; }
    (window as any).__manoDestino = { tipo, x: px, y: py, b: bb ?? 0 };
    const choques = lista.filter((b) => px < b.x + b.o.w && px + ui.mano!.w > b.x && py < b.y + b.o.h && py + ui.mano!.h > b.y);
    ctx.fillStyle = choques.length > 1 ? 'rgba(200,0,0,0.25)' : 'rgba(0,200,0,0.2)'; ctx.fillRect(x + px * C, y + py * C, ui.mano.w * C, ui.mano.h * C);
    if (E.clicIzq) {
      E.clicIzq = false;
      if (tipo === 'tienda') { venderMano(j); return; }
      // doble clic sobre lo que se acaba de levantar: equiparlo (vuelve a su casilla si no se puede)
      const lev = (ui as any).levantado;
      if (tipo === 'bolsa' && lev && lev.o === ui.mano && performance.now() - lev.t < 350 && Math.hypot(E.x - lev.mx, E.y - lev.my) < 6) {
        levantadoDe(null);
        const e: EnBolsa = { o: ui.mano, x: lev.x, y: lev.y, b: lev.b }; todos.push(e); ui.mano = null;
        if (ui.izq !== 'tienda' && ui.izq !== 'cofre' && e.o.tipo === 'equipo') equiparRapido(j, e, todos);
        return;
      }
      // (objetos de Diablo 2) un pergamino de identificar soltado sobre el tomo lo carga
      if (bajo && soltarSobreD2(bajo, ui.mano)) return;
      // pociones: se apilan con las iguales (hasta 20 por casilla)
      const tope = tipo === 'bolsa' ? PILA_BOLSA : 99;
      if (bajo && apilable(bajo.o, ui.mano) && cant(bajo.o) < tope) {
        const n = Math.min(tope - cant(bajo.o), cant(ui.mano));
        bajo.o.cantidad = cant(bajo.o) + n; ui.mano.cantidad = cant(ui.mano) - n; if (ui.mano.cantidad <= 0) ui.mano = null;
        Sonido.efecto('objeto_cae', { vol: 0.4 }); return;
      }
      // engarzar
      if ((ui.mano.tipo === 'gema' || ui.mano.tipo === 'runa') && bajo && bajo.o.huecos > bajo.o.engarces.length && bajo.o.tipo === 'equipo') { if (engarzar(bajo.o, ui.mano)) { ui.mano = null; Sonido.efecto('equipar'); } return; }
      if (choques.length === 0) { poner({ o: ui.mano, x: px, y: py }); ui.mano = null; Sonido.efecto('objeto_cae', { vol: 0.5 }); }
      else if (choques.length === 1) { const c = choques[0]; quitar(c); poner({ o: ui.mano, x: px, y: py }); ui.mano = c.o; Sonido.efecto('objeto_cae', { vol: 0.5 }); }
    }
    return;
  }
  if (!bajo) return;
  ctx.strokeStyle = '#c0a060'; ctx.strokeRect(x + bajo.x * C + 0.5, y + bajo.y * C + 0.5, bajo.o.w * C, bajo.o.h * C);
  ui.encima = { o: bajo.o, x: x + (bajo.x + bajo.o.w / 2) * C, y: y + bajo.y * C, comparar: bajo.o.tipo === 'equipo', tienda: tipo === 'tienda', bolsa: tipo === 'bolsa' };
  // (objetos de Diablo 2) con el modo identificar, el clic (o el toque) sobre la casilla identifica
  if (E.clicIzq && tipo === 'bolsa' && modoId()) { E.clicIzq = false; clicIzqBolsaD2(j, bajo, [x + bajo.x * C, y + bajo.y * C, bajo.o.w * C, bajo.o.h * C]); return; }
  // táctil: tocar un objeto de la tienda o de la bolsa abre su ficha (no compra ni lo levanta de un toque)
  if (E.clicIzq && E.tactil && (tipo === 'tienda' || tipo === 'bolsa' || (tipo === 'cofre' && !sinScroll()))) { E.clicIzq = false; ui.ficha = { e: bajo, tipo, todos }; olvidarDesliz('ficha'); ui.encima = null; Sonido.efecto('click'); return; }
  if (E.clicIzq) {
    E.clicIzq = false;
    if (tipo === 'tienda') { comprar(j, bajo); return; }
    // Shift + clic en una poción de la bolsa: al cinturón
    if (tipo === 'bolsa' && E.shift && bajo.o.tipo === 'pocion') {
      const antes = cant(bajo.o);
      if (alCinturon(j.heroe.d, bajo.o)) { quitar(bajo); Sonido.efecto('click'); }
      else { if (cant(bajo.o) < antes) Sonido.efecto('click'); cinturonLleno(j); }
      return;
    }
    quitar(bajo); ui.mano = bajo.o; Sonido.efecto('click');
    if (tipo === 'bolsa') levantadoDe(bajo);
  } else if (E.clicDer) {
    E.clicDer = false;
    if (tipo === 'tienda') { comprar(j, bajo); return; }
    if (tipo === 'bolsa' && ui.izq === 'tienda' && (globalThis as any).__trato3d?.frena(bajo.o)) return; // (lo legendario pide un segundo toque)
    if (tipo === 'bolsa' && (ui.izq === 'tienda')) { quitar(bajo); ui.mano = bajo.o; venderMano(j); return; }
    if (tipo === 'bolsa' && ui.izq === 'cofre') { const p = lugarEn(ui.cofre, bajo.o, COFRE_W, COFRE_H); if (p) { quitar(bajo); ui.cofre.push({ o: bajo.o, x: p[0], y: p[1] }); } return; }
    if (tipo === 'cofre') { if (meterEnBolsa(j.heroe.d, bajo.o)) quitar(bajo); else { Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar.', 'I have no room.']), '#ff8060'); } return; }
    if (tipo !== 'bolsa') return;
    if (clicDerBolsaD2(j, bajo, todos)) return;
    const o = bajo.o;
    // clic derecho en una poción de la bolsa: tomarse una
    if (o.tipo === 'pocion') { beberPocion(j, o); if (cant(o) > 1) o.cantidad = cant(o) - 1; else quitar(bajo); return; }
    if (o.base === 'pergamino_portal') { abrirPortal(j); return; }
    if (esOlvido(o)) { if (reinicioViejo() && !esCirio(o)) { quitar(bajo); olvidar(j); } else usarOlvido(j, o, () => quitar(bajo)); return; }
    if (o.tipo === 'thor') { // ponérselo a Thor: lo que tenía vuelve a la bolsa
      quitar(bajo); const viejo = ponerThor(j, o.base === 'thor_collar' ? 'collar' : 'barda', o);
      if (viejo) { const p = lugarBolsa(todos, viejo); if (p) todos.push({ o: viejo, x: p[0], y: p[1], b: p[2] }); else ui.mano = viejo; }
      return;
    }
    if (o.tipo === 'equipo') equiparRapido(j, bajo, todos);
  }
}
export function lugarEn(lista: EnBolsa[], o: Objeto, cw: number, ch: number, b = 0): [number, number] | null {
  for (let x = 0; x <= cw - o.w; x++) for (let y = 0; y <= ch - o.h; y++) if (libre(lista, x, y, o.w, o.h, undefined, b)) return [x, y];
  return null;
}
export function lugarBolsa(lista: EnBolsa[], o: Objeto): [number, number, number] | null {
  for (let b = 0; b < 3; b++) { const p = lugarEn(lista, o, BOLSA_W, BOLSA_H, b); if (p) return [p[0], p[1], b]; }
  return null;
}
/** El tooltip del objeto bajo el ratón, con comparación con lo equipado. */
export function dibujarTooltipObjeto(j: Juego) {
  (globalThis as any).__trato3d?.tras(j); // (lo que se lleva del paño a la bolsa, encima de todo)
  const e = ui.encima; if (!e || ui.mano) return; if ((globalThis as any).__inv3d?.mira(j, e)) return; // (la lasca del inventario nuevo)
  const h = j.heroe;
  const l = [...lineasObjeto(e.o, { nivel: h.d.nivel, fue: h.c.fue, des: h.c.des, clase: h.d.clase, conjuntos: h.c.conjuntos, genero: h.d.aspecto?.genero }), ...lineaCantidad(e.o)];
  // (6 dic 2026) el precio y lo que hace el clic van al pie: si la ficha no entra, el pie queda fijo y lo demás se desliza
  const pie: [string, string][] = [];
  if (e.tienda) { const p = ui.tiendaTipo === 'vidente' ? precioApuesta(e.o) : precioCompra(e.o); pie.push([`${T('Precio', 'Price')}: ${p.toLocaleString()} ${T('de oro', 'gold')}`, h.d.oro >= p ? '#e8c050' : '#ff4040']); }
  else if (ui.izq === 'tienda') pie.push([`${T('Clic derecho: vender por', 'Right click: sell for')} ${precioVenta(e.o)}`, '#e8c050']);
  else if (e.bolsa && e.o.tipo === 'equipo' && ui.izq !== 'cofre') pie.push([T('Clic derecho o doble clic: equipar', 'Right click or double click: equip'), '#a09070']);
  else if (e.bolsa && e.o.tipo === 'pocion' && ui.izq !== 'cofre') pie.push([T('Shift + clic: al cinturón', 'Shift + click: to belt'), '#a09070']);
  tooltip(l, e.x, e.y, e.comparar ? comparacion(j, e.o) : undefined, { pie, clave: String(e.o.uid) });
}
/** Los renglones grandes de la comparación: daño por segundo (o de hechizos), defensa y vida, con ▲ o ▼. */
function titularMejora(clase: string, m: Mejora): [string, string][] {
  const out: [string, string][] = [];
  const pct = (x: number) => `${x >= 0 ? '+' : ''}${Math.round(x * 100)} %`;
  const fl = (x: number) => (x > 0.005 ? '▲ ' : x < -0.005 ? '▼ ' : '= ');
  const col = (x: number) => (x > 0.005 ? '#60ff60' : x < -0.005 ? '#ff6060' : '#a09070');
  const lanza = clase === 'arcanista' || clase === 'nigromante' || clase === 'druida';
  if (m.cas === 'arma' || Math.abs(m.dps) > 0.005) { const v = lanza ? m.hech : m.dps; out.push([`${fl(v)}${lanza ? T('Daño de hechizos', 'Spell damage') : T('Daño por segundo', 'Damage per second')} ${pct(v)}`, col(v)]); }
  if (lanza && Math.abs(m.dps) > 0.005 && m.cas === 'arma') out.push([`${fl(m.dps)}${T('Golpe por segundo', 'Attack per second')} ${pct(m.dps)}`, col(m.dps)]);
  if (m.def) out.push([`${fl(m.def)}${T('Defensa', 'Defense')} ${m.def > 0 ? '+' : ''}${m.def}`, col(m.def)]);
  if (m.vida) out.push([`${fl(m.vida)}${T('Vida', 'Life')} ${m.vida > 0 ? '+' : ''}${m.vida}`, col(m.vida)]);
  if (!m.puede) out.push([T('Todavía no lo puedes llevar', 'You cannot wear it yet'), '#ff6060']);
  return out;
}
/** Contra lo que llevas puesto en esa casilla: daño, defensa y cada propiedad, en verde si mejora y en rojo si empeora. */
function comparacion(j: Juego, o: Objeto): [string, string][] | undefined {
  const h = j.heroe;
  const cas = casillaPara(j, o);
  const actual = cas ? h.d.equipo[cas] : undefined;
  if (sinIdentificar(o) && actual !== o) return [[T('Contra lo equipado: ?', 'Against equipped: ?'), '#ff7a5a'], [T('Sin identificar no se puede comparar', 'Unidentified: cannot compare'), '#a08868']];
  if (!actual && cas && !Object.values(h.d.equipo).includes(o)) return [[T('Casilla vacía: todo suma', 'Empty slot: all gain'), '#60ff60']];
  if (!actual || actual === o) return undefined;
  const extra: [string, string][] = [[T('Contra lo equipado:', 'Against equipped:'), '#808080'], [TT(actual.nombre), colorObj(actual)]];
  // de un vistazo: lo que cambia en el héroe con esto puesto (calcular del juego), con su flecha
  let tit: { def: number; vida: number } | null = null;
  if (!(window as any).__comparaVieja) { const m = cuantoMejora(h.d, o); if (m) { extra.splice(2, 0, ...titularMejora(h.d.clase, m)); tit = { def: m.def, vida: m.vida }; } }
  // (tanda 3: lo que el resumen de arriba ya dijo con el mismo número no se repite abajo: «▲ Defensa +12» y «Defensa +12»,
  //  «▲ Vida +30» y «+30 vida». `__fichaRepetidaVieja` lo de antes)
  const yaDicho = (k: 'def' | 'vida', v: number) => !!tit && !viejo3('__fichaRepetidaVieja') && tit[k] === v && v !== 0;
  if (actual.dano && o.dano) { const d = (o.dano[0] + o.dano[1]) / 2 - (actual.dano[0] + actual.dano[1]) / 2; extra.push([`${T('Daño', 'Damage')} ${d >= 0 ? '+' : ''}${d.toFixed(1)}`, d >= 0 ? '#60ff60' : '#ff6060']); }
  { const va = (baseDe(actual) as any)?.vel ?? 0, vo = (baseDe(o) as any)?.vel ?? 0; if (actual.dano && o.dano && va !== vo) extra.push([vo < va ? T('Más rápida', 'Faster') : T('Más lenta', 'Slower'), vo < va ? '#60ff60' : '#ff6060']); }
  if (actual.def !== undefined && o.def !== undefined) { const d = o.def - actual.def; if (!yaDicho('def', d)) extra.push([`${T('Defensa', 'Defense')} ${d >= 0 ? '+' : ''}${d}`, d >= 0 ? '#60ff60' : '#ff6060']); }
  // las propiedades que cambian (suma de cada stat: lo nuevo menos lo puesto)
  const suma = (q: Objeto) => { const m = new Map<string, number>(); for (const [k, v] of q.stats) m.set(String(k), (m.get(String(k)) ?? 0) + v); return m; };
  const a = suma(o), b2 = suma(actual); let nuevasArriba = 0;
  for (const k of new Set([...a.keys(), ...b2.keys()])) {
    const dv = (a.get(k) ?? 0) - (b2.get(k) ?? 0); if (!dv) continue;
    if (k === 'vida' && yaDicho('vida', dv)) continue;
    // (tanda 3: lo que solo trae lo nuevo ya está arriba, en sus propiedades, con el mismo número: no se repite; se dice una vez abajo)
    if (!viejo3('__fichaRepetidaVieja') && !b2.has(k) && dv === a.get(k)) { nuevasArriba++; continue; }
    extra.push([textoStat(k, dv, IDI), dv > 0 ? '#60ff60' : '#ff6060']);
    if (extra.length > 14) break;
  }
  if (nuevasArriba) extra.push([nuevasArriba === 1 ? T('y la propiedad nueva de arriba', 'plus the new property above') : T(`y las ${nuevasArriba} propiedades nuevas de arriba`, `plus the ${nuevasArriba} new properties above`), '#60ff60']);
  return extra;
}

// ---------------- ficha táctil del objeto (tienda, bolsa, baúl y lo puesto)
// (6 dic 2026) Rick, en el iPhone acostado: un legendario con todos sus afijos, huecos, conjunto y la comparación hacía la ficha
// tan alta que los botones (Equipar, Vender, Mover...) quedaban fuera de la pantalla. Ahora la ficha nunca pasa del alto de la
// pantalla: los botones quedan fijos abajo (o en una columna al lado si la pantalla es baja y ancha), la comparación va en una
// segunda columna si hay ancho, y el texto que no entra se desliza con el dedo (con inercia), con la rueda y una barra de latón.
// Lo corto sale igual que antes. `__fichaSinScroll` vuelve a la ficha de antes.
interface BotonFicha { txt: string; r: [number, number, number, number]; acc: () => void; color?: string }
interface GeoFicha { x: number; y: number; w: number; hh: number; lh: number; cols: { l: [string, string][]; cx: number; w: number }[]; vista: [number, number, number, number]; alto: number; barra: boolean; sep?: number; botones: BotonFicha[]; o: Objeto }
let fichaY = 0;
const claveFicha = (f: NonNullable<typeof ui.ficha>) => `${f.tipo}:${f.e.o.uid}`;
function armarFicha(j: Juego): GeoFicha {
  const f = ui.ficha!; const h = j.heroe, o = f.e.o;
  const l: [string, string][] = [...lineasObjeto(o, { nivel: h.d.nivel, fue: h.c.fue, des: h.c.des, clase: h.d.clase, conjuntos: h.c.conjuntos, genero: h.d.aspecto?.genero }), ...lineaCantidad(o)];
  if (f.tipo === 'tienda') { const p = ui.tiendaTipo === 'vidente' ? precioApuesta(o) : precioCompra(o); l.push([`${T('Precio', 'Price')}: ${p.toLocaleString()} ${T('de oro', 'gold')}`, h.d.oro >= p ? '#e8c050' : '#ff4040']); }
  else if (ui.izq === 'tienda' && f.tipo === 'bolsa') l.push([`${T('Se vende por', 'Sells for')} ${precioVenta(o).toLocaleString()} ${T('de oro', 'gold')}`, '#e8c050']);
  const cmp0 = o.tipo === 'equipo' ? comparacion(j, o) : undefined, cmp = cmp0 ? lineasTactil(cmp0, true) : cmp0;
  // (tanda 3: en la ficha táctil lo del teclado dice el gesto o no sale, y cada propiedad una sola vez)
  { const lt = [...unaVez(lineasTactil(l, true))]; l.length = 0; l.push(...lt); }
  const todas = cmp ? [...l, ['', '#000'] as [string, string], ...cmp] : l;
  (window as any).__fichaTodas = todas; // (pruebas, t3832)
  const quitar = () => { const i = f.todos.indexOf(f.e); if (i >= 0) f.todos.splice(i, 1); };
  const acc: { txt: string; fn: () => void; color?: string }[] = [];
  if (f.tipo === 'tienda') acc.push({ txt: T('Comprar', 'Buy'), fn: () => comprar(j, f.e), color: '#e8c050' });
  else if (f.tipo === 'cofre') {
    acc.push({ txt: T('A la bolsa', 'To bag'), fn: () => { if (meterEnBolsa(h.d, o)) { quitar(); Sonido.efecto('objeto_cae', { vol: 0.5 }); } else { Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar.', 'I have no room.']), '#ff8060'); } }, color: '#80e080' });
    acc.push({ txt: T('Mover', 'Move'), fn: () => { quitar(); ui.mano = o; } });
  } else if (f.tipo === 'equipo') {
    const cas = f.cas!;
    acc.push({ txt: T('Quitar', 'Unequip'), fn: () => { if (h.d.equipo[cas] !== o) return; if (meterEnBolsa(h.d, o)) { delete h.d.equipo[cas]; Sonido.efecto('equipar'); recalc(j); } else { Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar.', 'I have no room.']), '#ff8060'); } } });
    if (puedeIdentificarYa(j, o)) acc.push({ txt: T('Identificar', 'Identify'), fn: () => identificarYa(j, o, [W / 2 - 60, H / 2 - 30, 120, 60]), color: '#ffd070' });
    acc.push({ txt: T('Mover', 'Move'), fn: () => { if (h.d.equipo[cas] === o) clicEquipo(j, cas); } });
  } else {
    if (o.tipo === 'equipo' && ui.izq !== 'tienda' && ui.izq !== 'cofre') acc.push({ txt: T('Equipar', 'Equip'), fn: () => { equiparRapido(j, f.e, f.todos); }, color: '#80e080' });
    if (o.base === 'pergamino_portal') acc.push({ txt: T('Usar', 'Use'), fn: () => abrirPortal(j) });
    if (esOlvido(o)) acc.push({ txt: T('Usar', 'Use'), fn: () => { if (reinicioViejo() && !esCirio(o)) { quitar(); olvidar(j); } else usarOlvido(j, o, quitar); } });
    if (puedeIdentificarYa(j, o)) acc.push({ txt: T('Identificar', 'Identify'), fn: () => identificarYa(j, o, [W / 2 - 60, H / 2 - 30, 120, 60]), color: '#ffd070' });
    if (ui.izq === 'relicario' && !esRelicario(o)) acc.push({ txt: T('Al relicario', 'To reliquary'), fn: () => { clicDerBolsaD2(j, f.e, f.todos); } });
    else if (esTomo(o) || esPergaminoId(o) || esRelicario(o) || esLanzable(o)) acc.push({ txt: esLanzable(o) ? T('Tirar', 'Throw') : esRelicario(o) ? T('Abrir', 'Open') : T('Identificar', 'Identify'), fn: () => { clicDerBolsaD2(j, f.e, f.todos); } });
    else if (o.tipo === 'pocion') acc.push({ txt: T('Beber', 'Drink'), fn: () => { beberPocion(j, o); if (cant(o) > 1) o.cantidad = cant(o) - 1; else quitar(); } });
    if (ui.izq === 'tienda') acc.push({ txt: (globalThis as any).__trato3d?.duda(o) ? T('Sí, vender', 'Yes, sell') : T('Vender', 'Sell'), fn: () => { if ((globalThis as any).__trato3d?.frena(o)) { ui.ficha = f; return; } quitar(); ui.mano = o; venderMano(j); }, color: '#e8c050' });
    if (ui.izq === 'cofre' && !(window as any).__fichaSinScroll) acc.push({ txt: T('Al baúl', 'To chest'), fn: () => { const p = lugarEn(ui.cofre, o, COFRE_W, COFRE_H); if (p) { quitar(); ui.cofre.push({ o, x: p[0], y: p[1] }); Sonido.efecto('objeto_cae', { vol: 0.5 }); } else { Sonido.efecto('negado'); msg(j, ['El baúl está lleno.', 'The chest is full.'], '#ff8060'); } }, color: '#80e080' });
    acc.push({ txt: T('Mover', 'Move'), fn: () => { quitar(); ui.mano = o; levantadoDe(f.e); } });
  }
  acc.push({ txt: T('Cerrar', 'Close'), fn: () => { /* nada */ } });
  let w = 0; for (const [s2] of todas) w = Math.max(w, ancho(s2, 14));
  const minB = Math.max(96, (window as any).__fichaChica ? 0 : Math.ceil(DEDO()) + 8);
  w = Math.min(W - 16, Math.max(w + 32, acc.length * minB + 16));
  // (30 nov 2026) los botones de la ficha miden 44 pt en la pantalla de verdad (medían 34 en el teléfono); `__fichaChica` lo de antes
  const lh = 17, bh = (window as any).__fichaChica ? 44 : Math.max(44, Math.ceil(DEDO())), hh = todas.length * lh + 22 + bh + 12;
  const sinS = sinScroll();
  if (sinS || hh <= H - 16) {
    // lo de siempre: entra entero
    const x = Math.round(W / 2 - w / 2), y = Math.round(Math.max(8, Math.min(H - hh - 8, H / 2 - hh / 2)));
    const bw = (w - 16 - (acc.length - 1) * 8) / acc.length;
    const botones: BotonFicha[] = acc.map((a, i) => ({ txt: a.txt, r: [x + 8 + i * (bw + 8), y + hh - bh - 8, bw, bh], acc: a.fn, color: a.color }));
    return { x, y, w, hh, lh, cols: [{ l: todas, cx: x + w / 2, w: w - 16 }], vista: [x + 4, y + 8, w - 8, hh - bh - 24], alto: todas.length * lh + 4, barra: false, botones, o };
  }
  // no entra: la ficha mide lo que da la pantalla
  const disp = H - 16, BARRA = 14, pad = 14;
  const anchoDe = (q: [string, string][]) => { let m = 0; for (const [s2] of q) m = Math.max(m, ancho(s2, 14)); return m; };
  let wBot = minB; for (const a of acc) wBot = Math.max(wBot, ancho(a.txt, 15) + 28);
  // apaisada (el teléfono acostado): los botones en columna al costado, abajo, donde llega el pulgar
  const lateral = W >= H * 1.25;
  let bcols = 1; if (lateral && acc.length * (bh + 8) - 8 > disp - 16) bcols = 2;
  const bfilasLat = Math.ceil(acc.length / bcols), botW = lateral ? bcols * wBot + (bcols - 1) * 8 : 0;
  const textoMax = W - 16 - pad * 2 - BARRA - (lateral ? botW + 12 : 0);
  const wA = anchoDe(l), wB = cmp ? anchoDe(cmp) : 0;
  const dos = !!cmp && wA + wB + 30 <= textoMax;
  const colsT: { l: [string, string][]; w: number }[] = dos ? [{ l, w: wA }, { l: cmp!, w: wB }] : [{ l: todas, w: Math.min(textoMax, anchoDe(todas)) }];
  const textoW = dos ? wA + 30 + wB : colsT[0].w;
  const filas = Math.max(...colsT.map((c) => c.l.length)), alto = filas * lh + 6;
  // abajo: los botones en filas (si no entran en una), siempre a la vista
  let porFila = acc.length, bfilas = 1;
  let wCard = Math.min(W - 16, Math.max(textoW + pad * 2 + BARRA + (lateral ? botW + 12 : 0), lateral ? 0 : Math.min(W - 16, acc.length * minB + 16)));
  if (!lateral) { porFila = Math.max(1, Math.min(acc.length, Math.floor((wCard - 16 + 8) / (minB + 8)))); bfilas = Math.ceil(acc.length / porFila); }
  const pieH = lateral ? 0 : bfilas * (bh + 8) + 8;
  const hCard = Math.min(disp, lateral ? Math.max(alto + 16, bfilasLat * (bh + 8) + 8) : alto + 16 + pieH);
  const x = Math.round(W / 2 - wCard / 2), y = Math.round(Math.max(8, H / 2 - hCard / 2));
  const vista: [number, number, number, number] = [x + pad - 6, y + 8, wCard - pad * 2 + 12 - BARRA - (lateral ? botW + 12 : 0), hCard - 16 - pieH];
  const izqT = vista[0] + 6 + (vista[2] - 12 - textoW) / 2;
  const cols = dos ? [{ l, cx: izqT + wA / 2, w: wA + 6 }, { l: cmp!, cx: izqT + wA + 30 + wB / 2, w: wB + 6 }] : [{ l: todas, cx: vista[0] + vista[2] / 2, w: vista[2] - 8 }];
  const botones: BotonFicha[] = [];
  if (lateral) {
    const bx0 = x + wCard - 8 - botW, by0 = y + hCard - 8 - bfilasLat * (bh + 8) + 8;
    acc.forEach((a, i) => { const c = Math.floor(i / bfilasLat), r = i % bfilasLat; botones.push({ txt: a.txt, r: [bx0 + c * (wBot + 8), by0 + r * (bh + 8), wBot, bh], acc: a.fn, color: a.color }); });
  } else {
    const bw = (wCard - 16 - (porFila - 1) * 8) / porFila;
    acc.forEach((a, i) => { const r = Math.floor(i / porFila), c = i % porFila; botones.push({ txt: a.txt, r: [x + 8 + c * (bw + 8), y + hCard - pieH + 4 + r * (bh + 8), bw, bh], acc: a.fn, color: a.color }); });
  }
  return { x, y, w: wCard, hh: hCard, lh, cols, vista, alto, barra: alto > vista[3], sep: dos ? izqT + wA + 15 : undefined, botones, o };
}
(window as any).__ficha = () => (ui.ficha && (window as any).__juego ? armarFicha((window as any).__juego()).botones.map((q) => ({ txt: q.txt, r: q.r })) : null);
(window as any).__fichaGeo = () => { if (!ui.ficha || !(window as any).__juego) return null; const g = armarFicha((window as any).__juego()); return { x: g.x, y: g.y, w: g.w, hh: g.hh, vista: g.vista, alto: g.alto, barra: g.barra, cols: g.cols.length, W, H, y0: fichaY }; };
/** Antes de los paneles: la ficha se queda con el toque (un botón, arrastrar el texto, o fuera de la ficha la cierra). */
export function entradaFicha(j: Juego) {
  if (!ui.ficha) return; if ((globalThis as any).__trato3d?.toca(j) || (globalThis as any).__inv3d?.toca(j)) return;
  if (!ui.ficha.todos.includes(ui.ficha.e) || (ui.ficha.tipo === 'tienda' && ui.izq !== 'tienda') || (ui.ficha.tipo === 'cofre' && ui.izq !== 'cofre') || (ui.ficha.tipo === 'equipo' && j.heroe.d.equipo[ui.ficha.cas!] !== ui.ficha.e.o)) { ui.ficha = null; return; }
  ui.sobreUI = true;
  const f = armarFicha(j);
  // primero los botones (están fuera del texto: nunca se deslizan)
  if (E.clicIzq) { const b = f.botones.find((q) => dentro(q.r[0], q.r[1], q.r[2], q.r[3])); if (b) { E.clicIzq = false; Sonido.efecto('click'); ui.ficha = null; olvidarDesliz('ficha'); b.acc(); return; } }
  fichaY = sinScroll() ? 0 : deslizar('ficha', claveFicha(ui.ficha), f.vista, f.alto, { toque: true, rueda: true, paso: f.lh * 3 });
  if (!E.clicIzq) return;
  E.clicIzq = false;
  if (!dentro(f.x, f.y, f.w, f.hh)) { ui.ficha = null; olvidarDesliz('ficha'); }
}
/** Después de los paneles: la ficha encima de todo. */
export function dibujarFicha(j: Juego, t: number) {
  if (!ui.ficha) return; if ((globalThis as any).__trato3d?.ficha(j) || (globalThis as any).__inv3d?.ficha(j)) return;
  const f = armarFicha(j);
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(8,6,5,0.97)'; ctx.fillRect(f.x, f.y, f.w, f.hh); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.strokeRect(f.x + 1, f.y + 1, f.w - 2, f.hh - 2);
  const sy = f.barra ? fichaY : 0;
  if (f.barra || f.cols.length > 1) { ctx.save(); ctx.beginPath(); ctx.rect(f.vista[0], f.vista[1], f.vista[2], f.vista[3]); ctx.clip(); }
  for (const c of f.cols) c.l.forEach(([s2, col], i) => { const yy = f.y + 24 + i * f.lh - sy; if (yy > f.vista[1] - 4 && yy < f.vista[1] + f.vista[3] + 18) texto(s2, c.cx, yy, { color: col, alin: 'center', tam: 14, max: c.w }); });
  if (f.sep !== undefined) { ctx.fillStyle = '#3a3024'; ctx.fillRect(Math.round(f.sep), f.vista[1] + 6, 1, f.vista[3] - 12); }
  if (f.barra || f.cols.length > 1) ctx.restore();
  if (f.barra) marcoDesliz(f.vista, f.alto, sy, [8, 6, 5], { ancho: E.tactil ? 6 : 5 });
  for (const b of f.botones) { boton(b.txt, b.r[0], b.r[1], b.r[2], b.r[3], { tam: 15, color: b.color }); }
  ctx.restore();
  void t;
}

// ---------------- ficha del personaje
function panelPers(j: Juego, x: number, y: number) {
  const h = j.heroe, d = h.d, c = h.c;
  marco(x, y, 320, 432); titulo(T('Personaje', 'Character'), x, y, 320);
  texto(d.nombre, x + 20, y + 54, { tam: 16, color: '#f0e0b0', fuente: TITULO });
  tituloFicha(d, x + 28 + ancho(d.nombre, 16, TITULO), y + 53, 292 - 28 - ancho(d.nombre, 16, TITULO)); botonHoja(x + 196, y + 82); // (héroe propio: el título y la hoja de vida)
  texto(`${TT(nombreClaseDe(d))} · ${T('Nivel', 'Level')} ${d.nivel}`, x + 20, y + 72, { color: '#c0b090' });
  texto(`${T('Experiencia', 'Experience')}: ${d.xp.toLocaleString()}`, x + 20, y + 90, { tam: 12 });
  texto(`${T('Siguiente', 'Next')}: ${xpPara(d.nivel + 1).toLocaleString()}`, x + 20, y + 104, { tam: 12 });
  const atr: [string, string, keyof typeof d, number][] = [[T('Fuerza', 'Strength'), 'fue', 'fue', c.fue], [T('Destreza', 'Dexterity'), 'des', 'des', c.des], [T('Vitalidad', 'Vitality'), 'vit', 'vit', c.vit], [T('Energía', 'Energy'), 'ene', 'ene', c.ene]];
  atr.forEach(([n, , k, v], i) => {
    const yy = y + 130 + i * 30;
    ctx.fillStyle = '#1a1510'; ctx.fillRect(x + 16, yy - 15, 190, 22);
    texto(n, x + 22, yy, {}); texto(String(v), x + 196, yy, { alin: 'right', color: v > (d[k] as number) ? '#7c94ff' : '#f0e0b0' });
    if (d.puntosAtrib > 0 && boton('+', x + 212, yy - 16, 24, 22, { tam: 16 })) { (d as any)[k]++; d.puntosAtrib--; recalc(j); E.clicIzq = false; }
  });
  if (d.puntosAtrib > 0) texto(`${T('Puntos', 'Points')}: ${d.puntosAtrib}`, x + 244, y + 140, { color: '#ffd060' });
  const filas: [string, string][] = [
    [T('Daño', 'Damage'), `${c.dano[0]} - ${c.dano[1]}`], [T('Índice de ataque', 'Attack rating'), String(c.precision)], [T('Defensa', 'Defense'), String(c.def)],
    [T('Vida', 'Life'), `${Math.ceil(h.vida)} / ${h.vidaMax}`], [T('Maná', 'Mana'), `${Math.floor(h.mana)} / ${c.manaMax}`],
    [T('Res. fuego', 'Fire res.'), c.res.fuego + '%'], [T('Res. frío', 'Cold res.'), c.res.frio + '%'], [T('Res. rayo', 'Lightning res.'), c.res.rayo + '%'], [T('Res. veneno', 'Poison res.'), c.res.veneno + '%'],
    [T('Bloqueo', 'Block'), c.bloqueo + '%'], [T('Golpe crítico', 'Critical strike'), c.critico + '%'], [T('Hallazgo mágico', 'Magic find'), c.hallazgo + '%'],
  ];
  filas.forEach(([a, b], i) => { const col = i % 2, fila = Math.floor(i / 2); const xx = x + 18 + col * 150, yy = y + 268 + fila * 22; texto(a, xx, yy, { tam: 12, color: '#a09070' }); texto(b, xx + 140, yy, { tam: 12, alin: 'right', color: b.startsWith('-') ? '#ff6060' : '#f0e0b0' }); });
  if (Object.keys(c.conjuntos).length) texto(T('Bonos de conjunto activos', 'Set bonuses active'), x + 18, y + 408, { tam: 12, color: '#40d040' });
}

// ---------------- árbol de habilidades: tres columnas (una por rama), filas por nivel 1/6/12/18/24/30
const PANEL_W = 320, PANEL_H = 432;
const ICONO = 34, FILA = 54, COL = 94, ARBOL_X = 28, ARBOL_Y = 72;
/** Posición (centro) de cada habilidad de la clase en el árbol, relativa al panel. */
function posArbol(clase: string): Map<string, [number, number]> {
  const pos = new Map<string, [number, number]>();
  const todas = habilidadesDe(clase as any);
  for (const r of [0, 1, 2] as const) TIERS.forEach((t, fila) => {
    const hs = todas.filter((hb) => hb.rama === r && hb.nivelReq === t);
    const cx = ARBOL_X + r * COL;
    hs.forEach((hb, i) => pos.set(hb.id, [cx + (hs.length === 1 ? COL / 2 : i === 0 ? 25 : COL - 25), ARBOL_Y + fila * FILA + ICONO / 2 + 4]));
  });
  // las que no caen en una fila (por si acaso) van a la fila más cercana
  for (const hb of todas) if (!pos.has(hb.id)) { const f = TIERS.reduce((b, t, i) => (Math.abs(t - hb.nivelReq) < Math.abs(TIERS[b] - hb.nivelReq) ? i : b), 0); pos.set(hb.id, [ARBOL_X + hb.rama * COL + COL / 2, ARBOL_Y + f * FILA + ICONO / 2 + 4]); }
  return pos;
}
/** Pone una habilidad activa en el botón Poder; la que estaba pasa a los atajos (el arco de botones del táctil). */
function ponerEnPoder(j: Juego, hb: Habilidad) {
  const d = j.heroe.d;
  if (hb.tipo === 'aura') { d.aura = hb.id; Sonido.efecto('click'); recalc(j); msg(j, [`${hb.nombre[0]} es tu aura activa.`, `${hb.nombre[1]} is your active aura.`], '#ffd080'); return; }
  const antes = d.der;
  if (antes === hb.id) { msg(j, [`${hb.nombre[0]} ya está en el botón Poder.`, `${hb.nombre[1]} is already on the Skill button.`], '#c0b090'); return; }
  d.der = hb.id;
  // la de antes queda primera en los atajos (sin repetir) y la nueva sale de ellos: así las dos siguen a mano
  d.atajos = d.atajos.map((a) => (a === hb.id || a === antes ? null : a));
  if (antes && antes !== 'ataque') { const resto = d.atajos.filter((a) => a); d.atajos = [antes, ...resto, ...Array(10).fill(null)].slice(0, 10); }
  Sonido.efecto('click'); recalc(j);
  msg(j, [`${hb.nombre[0]} está ahora en el botón Poder.`, `${hb.nombre[1]} is now on the Skill button.`], '#ffd080');
}
function aprender(j: Juego, hb: Habilidad) {
  const d = j.heroe.d, n = d.habs[hb.id] ?? 0;
  d.habs[hb.id] = n + 1; d.puntosHab--; Sonido.efecto('click'); recalc(j);
  if (n === 0 && hb.tipo === 'pasiva') msg(j, [`${hb.nombre[0]}: pasiva, siempre activa.`, `${hb.nombre[1]}: passive, always on.`], '#c0b090');
  if (n === 0 && hb.tipo !== 'pasiva') {
    // en táctil el poder recién aprendido va directo al botón Poder: es el que el jugador quiere probar
    if (E.tactil && hb.tipo !== 'aura' && d.der !== 'ataque') { ponerEnPoder(j, hb); return; }
    if (d.der === 'ataque') d.der = hb.id;
    if (hb.tipo === 'aura' && !d.aura) d.aura = hb.id;
    if (!d.atajos.includes(hb.id)) { const libreI = d.atajos.findIndex((a) => !a); if (libreI >= 0) d.atajos[libreI] = hb.id; }
  }
}
function panelHabs(j: Juego, x: number, y: number) {
  const h = j.heroe, d = h.d, t = performance.now() / 1000;
  marco(x, y, PANEL_W, PANEL_H); titulo(T('Habilidades', 'Skills'), x, y, PANEL_W);
  const cl = CLASES.find((q) => q.id === d.clase)!;
  const pos = posArbol(d.clase);
  const lista = habilidadesDe(d.clase);
  // cabeceras de rama y guías de fila
  cl.ramas.forEach((r, i) => {
    const cx = x + ARBOL_X + i * COL;
    const pts = lista.filter((hb) => hb.rama === i).reduce((s, hb) => s + (d.habs[hb.id] ?? 0), 0);
    ctx.fillStyle = i % 2 ? 'rgba(255,240,200,0.025)' : 'rgba(0,0,0,0.18)'; ctx.fillRect(cx + 1, y + ARBOL_Y - 22, COL - 2, TIERS.length * FILA + 18);
    texto(TT(r), cx + COL / 2, y + ARBOL_Y - 8, { alin: 'center', tam: 13, color: pts ? '#f0d890' : '#a09070', fuente: TITULO, max: COL - 6 });
  });
  TIERS.forEach((tv, f) => {
    const yy = y + ARBOL_Y + f * FILA + ICONO / 2 + 8;
    const alcanzado = d.nivel >= tv;
    texto(String(tv), x + 15, yy, { alin: 'center', tam: 12, color: alcanzado ? '#d8c08a' : '#5a4c3a', negrita: true });
    if (f > 0) { ctx.fillStyle = 'rgba(90,74,48,0.35)'; ctx.fillRect(x + 6, y + ARBOL_Y + f * FILA - 6, PANEL_W - 12, 1); }
  });
  // líneas de requisitos
  ctx.save(); ctx.lineWidth = 2;
  for (const hb of lista) for (const rq of hb.req ?? []) {
    const a = pos.get(rq), b = pos.get(hb.id); if (!a || !b) continue;
    const ok = (d.habs[rq] ?? 0) > 0;
    ctx.strokeStyle = ok ? ((d.habs[hb.id] ?? 0) > 0 ? '#c8a050' : '#8a7040') : '#3a3026';
    // baja por su propia columna hasta justo encima del destino (así no cruza otros iconos) y entra en codo
    ctx.beginPath(); ctx.moveTo(x + a[0], y + a[1] + ICONO / 2); ctx.lineTo(x + a[0], y + b[1] - ICONO / 2 - 7);
    ctx.lineTo(x + b[0], y + b[1] - ICONO / 2 - 3); ctx.lineTo(x + b[0], y + b[1] - ICONO / 2); ctx.stroke();
  }
  ctx.restore();
  // iconos
  let encima: Habilidad | null = null, encimaY = 0;
  for (const hb of lista) {
    const p = pos.get(hb.id)!; const ix = x + p[0] - ICONO / 2, iy = y + p[1] - ICONO / 2;
    const n = d.habs[hb.id] ?? 0, puede = puedeAprender(d, hb);
    const bloqueado = n === 0 && !puede;
    const sobre = dentro(ix, iy, ICONO, ICONO);
    if (hb.definitiva) { ctx.fillStyle = bloqueado ? '#3a1a10' : '#8a3010'; ctx.fillRect(ix - 3, iy - 3, ICONO + 6, ICONO + 6); ctx.strokeStyle = bloqueado ? '#5a3a20' : '#ffb040'; ctx.lineWidth = 1; ctx.strokeRect(ix - 2.5, iy - 2.5, ICONO + 5, ICONO + 5); }
    iconoHab(hb, ix, iy, ICONO, bloqueado);
    if (bloqueado) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(ix, iy, ICONO, ICONO); }
    if (hb.tipo === 'pasiva') { ctx.strokeStyle = bloqueado ? '#303848' : '#7c94ff'; ctx.lineWidth = 1; ctx.strokeRect(ix + 2.5, iy + 2.5, ICONO - 5, ICONO - 5); }
    if (puede) { ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 5) * 0.35; ctx.strokeStyle = '#ffe070'; ctx.lineWidth = 2; ctx.strokeRect(ix - 1, iy - 1, ICONO + 2, ICONO + 2); ctx.restore(); }
    // (en táctil no hay ratón que pase por encima: el primer toque fija la ficha del poder para leerla y el segundo actúa)
    if (sobre || (E.tactil && habFija === hb.id)) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(ix - 0.5, iy - 0.5, ICONO + 1, ICONO + 1); if (sobre || !encima) { encima = hb; encimaY = iy + ICONO / 2; } }
    // nivel
    if (n > 0 || puede) {
      const extra = n > 0 ? h.c.mas_habilidades : 0;
      const s = String(n + extra), bw = Math.max(13, ancho(s, 10) + 5);
      ctx.fillStyle = 'rgba(8,6,4,0.9)'; ctx.fillRect(ix + ICONO - bw + 3, iy + ICONO - 9, bw, 12);
      ctx.strokeStyle = n > 0 ? '#a08850' : '#5a4a30'; ctx.lineWidth = 1; ctx.strokeRect(ix + ICONO - bw + 3.5, iy + ICONO - 8.5, bw - 1, 11);
      texto(s, ix + ICONO + 3 - bw / 2, iy + ICONO + 1, { alin: 'center', tam: 10, color: extra ? '#7c94ff' : n > 0 ? '#ffe8a0' : '#908070', sombra: false });
    }
    if (sobre && E.clicIzq) {
      E.clicIzq = false;
      if (E.tactil && habFija !== hb.id) { habFija = hb.id; Sonido.efecto('click'); }
      else if (puede) aprender(j, hb);
      // tocar un poder ya aprendido lo pone en el botón Poder (en táctil no había otra forma de elegirlo)
      else if (n > 0 && hb.tipo !== 'pasiva') ponerEnPoder(j, hb);
      else if (n > 0) { Sonido.efecto('click'); msg(j, ['Es una pasiva: está siempre activa, no hace falta usarla.', 'It is a passive: always on, no need to use it.'], '#c0b090'); }
      else Sonido.efecto('negado');
    }
  }
  // pie: puntos y ayuda
  const py = y + PANEL_H - 22;
  ctx.fillStyle = '#1a1510'; ctx.fillRect(x + 10, py - 14, PANEL_W - 20, 22);
  texto(`${T('Puntos', 'Points')}: ${d.puntosHab}`, x + 18, py + 1, { tam: 13, color: d.puntosHab ? '#ffd060' : '#a09070', negrita: !!d.puntosHab });
  texto(d.puntosHab ? (E.tactil ? T('Toca para leer, otra vez para aprender', 'Tap to read, again to learn') : T('Clic en un icono que brilla', 'Click a glowing icon')) : E.tactil ? T('Toca para leer, otra vez para usarlo', 'Tap to read, again to equip') : T('Clic en un poder: va al botón derecho', 'Click a skill: goes to right button'), x + PANEL_W - 18, py + 1, { tam: 11, alin: 'right', color: '#807060' });
  if (encima) tooltipAl(lineasHab(j, encima, true), x - 6, encimaY);
}
/** Tooltip pegado a la izquierda de x (para paneles del lado derecho), centrado en y. */
function tooltipAl(lineas: [string, string][], xDer: number, yc: number) {
  // Los paneles se dibujan corridos (y en táctil, a escala): la ficha se ubica en puntos de PANTALLA, no del panel. Antes
  // se calculaba en puntos del panel, creía que no entraba a la izquierda y la mandaba a la derecha, fuera de la pantalla:
  // la ficha de las habilidades no se veía nunca.
  const tr = ctx.getTransform(), k = tr.a / RES, ox = tr.e / RES, oy = tr.f / RES;
  const sx = ox + xDer * k, sy = oy + yc * k, panelDer = ox + (xDer + 6 + PANEL_W) * k;
  ctx.save(); ctx.setTransform(RES, 0, 0, RES, 0, 0);
  let w = 0; for (const [s] of lineas) w = Math.max(w, ancho(s, 12));
  w += 20; const hh = lineas.length * 15 + 12;
  let tx = sx - w; if (tx < 4) tx = panelDer + 12 + w <= W - 4 ? panelDer + 12 : Math.max(4, Math.min(W - w - 4, sx - w));
  const ty = Math.max(4, Math.min(Math.max(4, H - hh - 4), sy - hh / 2));
  ctx.fillStyle = 'rgba(6,5,4,0.96)'; ctx.fillRect(tx, ty, w, hh);
  ctx.strokeStyle = '#8a6e3c'; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, ty + 0.5, w - 1, hh - 1);
  lineas.forEach(([s, c], i) => { if (s) texto(s, tx + 10, ty + 18 + i * 15, { color: c, tam: 12 }); else { ctx.fillStyle = '#3a3024'; ctx.fillRect(tx + 10, ty + 11 + i * 15, w - 20, 1); } });
  ctx.restore();
}
const ETIQ: Record<string, [string, string]> = {
  esquiva: ['+{v}% de esquiva', '+{v}% dodge'], vida_pct: ['+{v}% de vida', '+{v}% life'], mana_pct: ['+{v}% de maná', '+{v}% mana'],
  fuego_pct: ['+{v}% de daño de fuego', '+{v}% fire damage'], frio_pct: ['+{v}% de daño de escarcha', '+{v}% frost damage'], rayo_pct: ['+{v}% de daño de rayo', '+{v}% lightning damage'],
  veneno_pct: ['+{v}% de daño de veneno', '+{v}% poison damage'], sombra_pct: ['+{v}% de daño de sombra', '+{v}% shadow damage'], invocados_pct: ['+{v}% de vida y daño de invocados', '+{v}% summon life and damage'],
  espinas_pct: ['Devuelve {v}% del daño recibido', 'Returns {v}% of damage taken'], enemigo_res: ['Resistencias enemigas {v}%', 'Enemy resistances {v}%'], enemigo_def: ['Defensa enemiga {v}%', 'Enemy defense {v}%'],
  escudo_hueso: ['Absorbe {v} de daño', 'Absorbs {v} damage'], amplificar: ['+{v}% de daño físico recibido', '+{v}% physical damage taken'], debilitar: ['Los enemigos pegan {v}% menos', 'Enemies hit {v}% softer'],
  lento: ['Enemigos {v}% más lentos', 'Enemies {v}% slower'], potencia_aura: ['+{v}% de potencia del aura activa', '+{v}% active aura power'], furia_gana: ['+{v}% de furia ganada', '+{v}% fury gained'],
  furia_dano: ['+{v}% de daño extra con furia llena', '+{v}% extra damage at full fury'], furia_grito: ['+{v} de furia por grito', '+{v} fury per shout'], resonancia: ['+{v}% de daño por carga guardada', '+{v}% damage per stored charge'],
  marca: ['Marca la presa {v} s', 'Marks prey for {v} s'], marca_pct: ['+{v}% de daño a presas marcadas', '+{v}% damage to marked prey'], combo_pct: ['+{v}% de daño del remate', '+{v}% finisher damage'],
  combo_ventana: ['+{v} s para encadenar el combo', '+{v} s to chain the combo'], maldicion_dur: ['+{v}% de duración de maldiciones', '+{v}% curse duration'], sifon: ['Cura {v}% del daño hecho a los malditos', 'Heals {v}% of damage dealt to the cursed'],
  res: ['Resistencias enemigas -{v}%', 'Enemy resistances -{v}%'], cura_pct: ['Cura {v}% de la vida', 'Heals {v}% of life'], mana_pct_cura: ['Recupera {v}% del maná', 'Restores {v}% of mana'],
  frascos_max: ['+{v} frascos', '+{v} flasks'], frascos_vel: ['+{v}% de velocidad de relleno', '+{v}% refill speed'], bomba_radio: ['+{v}% de radio de las bombas', '+{v}% bomb radius'],
  robo_golpe: ['Cura {v}% del daño del golpe', 'Heals {v}% of the blow\'s damage'],
};
const SIN_NUMERO: Record<string, [string, string]> = {
  miedo: ['Asusta y hace huir', 'Frightens and makes flee'], aturdir: ['Aturde', 'Stuns'], empuje: ['Empuja', 'Knocks back'], congelar: ['Congela o deja clavado', 'Freezes or pins in place'],
  escarcha: ['Congela a quien te pega', 'Freezes whoever hits you'], condena: ['Los malditos revientan al morir', 'The cursed burst when they die'], tempestad: ['', ''], huracan: ['', ''],
};
const TIPO_HAB: Record<string, [string, string]> = { pasiva: ['Pasiva', 'Passive'], aura: ['Aura', 'Aura'], buff: ['Hechizo de apoyo', 'Support spell'], invocar: ['Invocación', 'Summon'], maldicion: ['Maldición', 'Curse'], trampa: ['Trampa', 'Trap'], bomba: ['Bomba', 'Bomb'] };
function valoresHab(j: Juego, hb: Habilidad, k: number, col: string): [string, string][] {
  const out: [string, string][] = [];
  const v = (b: [number, number] | undefined) => (b ? Math.round((b[0] + b[1] * (k - 1)) * 10) / 10 : 0);
  if (hb.mana[0] || hb.mana[1]) out.push([`${T('Maná', 'Mana')}: ${Math.max(0, hb.mana[0] + hb.mana[1] * (k - 1)).toFixed(1)}`, '#8090ff']);
  if (hb.dano) { const dd = danoHab(j, hb, k); out.push([`${T('Daño', 'Damage')}: ${dd[0]} - ${dd[1]}`, col]); }
  if (hb.mult) out.push([`${T('Daño del arma', 'Weapon damage')}: ${Math.round(v(hb.mult))}%`, col]);
  if (hb.n && v(hb.n) > 1) out.push([`${T('Cantidad', 'Count')}: ${Math.round(v(hb.n))}`, col]);
  if (hb.max && hb.id !== 'coto_caza') out.push([`${T('Máximo', 'Maximum')}: ${Math.max(1, Math.floor(v(hb.max)))}`, col]);
  if (hb.duracion && hb.tipo !== 'pasiva' && hb.id !== 'forma_lobo' && hb.id !== 'forma_oso') out.push([`${T('Duración', 'Duration')}: ${v(hb.duracion)} s`, col]);
  for (const [s, b] of Object.entries(hb.bonos ?? {})) {
    if (s in SIN_NUMERO) continue;
    let x = v(b); if (s === 'frascos_max') x = Math.floor(x);
    const e = ETIQ[s]; out.push([e ? TT(e).replace('{v}', String(x)).replace('+-', '-') : textoStat(s, x, IDI), '#7c94ff']);
  }
  return out;
}
/** Líneas de ayuda de una habilidad: qué hace, valores ahora y al siguiente nivel, requisitos y sinergias. */
let fichaBarra: [string, string][] | null = null;
function lineasHab(j: Juego, hb: Habilidad, conSiguiente: boolean): [string, string][] {
  const h = j.heroe, d = h.d, base = d.habs[hb.id] ?? 0, extra = base ? h.c.mas_habilidades : 0, n = base + extra;
  const cl = CLASES.find((q) => q.id === d.clase)!;
  const l: [string, string][] = [[TT(hb.nombre), hb.definitiva ? '#ffb040' : '#f0d080']];
  const tipo = TIPO_HAB[hb.tipo] ?? [T('Activa', 'Active'), T('Activa', 'Active')];
  l.push([`${hb.definitiva ? T('Definitiva', 'Ultimate') + ' · ' : ''}${TT(tipo)} · ${TT(cl.ramas[hb.rama])}${hb.recarga ? ` · ${T('Recarga', 'Cooldown')} ${hb.recarga} s` : ''}`, '#a09070']);
  for (const s of envolver(TT(hb.desc).replace(/^(Definitiva|Ultimate)\. /, ''), 250, 12)) l.push([s, '#d0c0a0']);
  const marcas = Object.keys(hb.bonos ?? {}).map((k) => SIN_NUMERO[k]).filter((x) => x && x[0]).map((x) => TT(x!));
  if (marcas.length) l.push([marcas.join(' · '), '#c0a0ff']);
  if (hb.id === 'ataque') return l;
  if (n > 0) { l.push(['', '']); l.push([`${T('Nivel actual', 'Current level')}: ${base}${extra ? ` (+${extra})` : ''}`, '#f0e0b0']); l.push(...valoresHab(j, hb, n, '#e0e0e0')); }
  if (conSiguiente && base < 20) { l.push(['', '']); l.push([`${T('Siguiente nivel', 'Next level')}: ${base + 1}`, '#c0b090']); l.push(...valoresHab(j, hb, n + 1, '#b0b0b0').map(([s, c]) => [s, c === '#7c94ff' ? '#6070c0' : c === '#8090ff' ? '#6070c0' : c] as [string, string])); }
  // requisitos
  const reqs: [string, string][] = [];
  const nivelPide = hb.nivelReq + base;
  if (base < 20 && d.nivel < nivelPide) reqs.push([`${T('Requiere nivel', 'Requires level')} ${nivelPide}`, '#ff6060']);
  for (const r of hb.req ?? []) { const o = HABILIDADES.find((q) => q.id === r); if (o) reqs.push([`${T('Requiere', 'Requires')}: ${TT(o.nombre)}`, (d.habs[r] ?? 0) > 0 ? '#70b070' : '#ff6060']); }
  if (hb.forma) reqs.push([hb.forma === 'lobo' ? T('Solo en forma de lobo', 'Wolf form only') : hb.forma === 'oso' ? T('Solo en forma de oso', 'Bear form only') : T('Solo transformado', 'Only while transformed'), '#d0a060']);
  if (hb.furia) reqs.push([`${T('Pide', 'Needs')} ${hb.furia} ${T('de furia', 'fury')}`, '#ff8060']);
  if (reqs.length) { l.push(['', '']); l.push(...reqs); }
  if (hb.sinergias?.length) {
    l.push(['', '']); l.push([T('Sinergias', 'Synergies'), '#40d040']);
    for (const [s, p] of hb.sinergias) { const o = HABILIDADES.find((q) => q.id === s); if (!o) continue; const tiene = d.habs[s] ?? 0; l.push([`${TT(o.nombre)}: +${p}% ${T('por nivel', 'per level')}${tiene ? ` (${T('ahora', 'now')} +${p * tiene}%)` : ''}`, tiene ? '#60e060' : '#409040']); }
    // las sinergias se suman y tienen tope
    if (hb.dano) { const tope = ESCALA_HECHIZOS.topeSinergia, tot = hb.sinergias.reduce((a, [s, p]) => a + p * (d.habs[s] ?? 0), 0); l.push([`${T('Total', 'Total')}: +${Math.min(tope, tot)}% (${T('tope', 'cap')} +${tope}%)`, tot >= tope ? '#ffd060' : '#60e060']); }
  }
  if (hb.tipo === 'aura') l.push([sinTecla(T('Solo un aura activa: ponla en el botón derecho', 'One active aura: set it on the right button')), '#a0a0a0']);
  if (puedeAprender(d, hb)) l.push([sinTecla(base === 0 ? T('Clic para aprender', 'Click to learn') : T('Clic para subir un nivel', 'Click to raise a level')), '#ffd060']);
  return l;
}
/** El poder cuya ficha quedó fijada con un toque (táctil): se lee antes de aprenderlo o de ponerlo en un botón. */
let habFija: string | null = null;
function panelElegir(j: Juego, x: number, y: number) {
  const h = j.heroe;
  const lista: Habilidad[] = [ATAQUE, ...habilidadesDe(h.d.clase).filter((hb) => (h.d.habs[hb.id] ?? 0) > 0 && hb.tipo !== 'pasiva' && (ui.elegirLado === 'der' || hb.tipo !== 'aura'))];
  const at = ui.elegirAtajo;
  marco(x, y, PANEL_W, PANEL_H); titulo(at >= 0 ? `${T('Atajo', 'Hotkey')} ${teclaAtajo(at)}` : ui.elegirLado === 'izq' ? T('Botón izquierdo', 'Left button') : T('Botón derecho', 'Right button'), x, y, PANEL_W);
  const ayuda = envolver(E.tactil ? T('Toca un poder para leer qué hace; tócalo otra vez para ponerlo', 'Tap a skill to read it; tap again to equip it') : at >= 0 ? T('Clic en un poder para ponerlo en este atajo', 'Click a skill to put it on this hotkey') : T('Clic lo pone en el botón; su tecla (5-9, 0, F7-F10) lo pone en ese atajo', 'Click sets the button; a hotkey (5-9, 0, F7-F10) sets that hotkey'), PANEL_W - 28, 11); ayuda.slice(0, 2).forEach((l, i) => texto(l, x + PANEL_W / 2, y + (ayuda.length > 1 ? 45 + i * 12 : 52), { alin: 'center', tam: 11, color: '#a09070' })); // (en dos renglones si no entra: se salía del marco)
  let encima: Habilidad | null = null, ey = 0;
  lista.forEach((hb, i) => {
    const xx = x + 16 + (i % 6) * 48, yy = y + 64 + Math.floor(i / 6) * 50, s = 42;
    if (hudForja()) casillaElegir(hb, xx, yy, s, dentro(xx, yy, s, s), h.d.atajos.indexOf(hb.id));
    else iconoHab(hb, xx, yy, s);
    if (hb.definitiva) { ctx.strokeStyle = '#ffb040'; ctx.lineWidth = 1; ctx.strokeRect(xx - 1.5, yy - 1.5, s + 3, s + 3); }
    if (hb.id === h.d[ui.elegirLado]) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(xx - 0.5, yy - 0.5, s + 1, s + 1); }
    const fk = h.d.atajos.indexOf(hb.id); if (fk >= 0 && !hudForja()) texto(teclaAtajo(fk), xx + 2, yy + s - 2, { tam: 10, color: '#ffd060' });
    if (E.tactil && habFija === hb.id) { ctx.strokeStyle = '#ffe070'; ctx.lineWidth = 2; ctx.strokeRect(xx - 2, yy - 2, s + 4, s + 4); if (!encima) { encima = hb; ey = yy + s / 2; } }
    if (dentro(xx, yy, s, s)) {
      encima = hb; ey = yy + s / 2;
      if (E.clicIzq && E.tactil && habFija !== hb.id) { habFija = hb.id; E.clicIzq = false; Sonido.efecto('click'); }
      else if (E.clicIzq) { if (at >= 0) ponerAtajo(h.d, at, hb.id); else h.d[ui.elegirLado] = hb.id; ui.der = null; ui.elegirAtajo = -1; E.clicIzq = false; habFija = null; Sonido.efecto('click'); recalc(j); }
      for (let k = 0; k < 10; k++) if (pulso(teclaAtajo(k))) { ponerAtajo(h.d, k, hb.id); Sonido.efecto('click'); }
    }
  });
  if (encima) tooltipAl(lineasHab(j, encima, false), x - 6, ey);
}

/**
 * Con el HUD forjado, cada poder de la elección va en su casilla forjada: hierro con filete de latón, el ícono a pixel
 * entero del aparato, encima y apretado, y el atajo en una plaquita de latón.
 */
function casillaElegir(hb: Habilidad, x: number, y: number, s: number, enc: boolean, fk: number) {
  ctx.fillStyle = '#060504'; ctx.fillRect(x - 4, y - 4, s + 8, s + 8);
  ctx.fillStyle = '#3a3630'; ctx.fillRect(x - 3, y - 3, s + 6, 1); ctx.fillRect(x - 3, y - 3, 1, s + 6);
  ctx.fillStyle = '#7a6236'; ctx.fillRect(x - 2, y + s + 1, s + 4, 1); ctx.fillRect(x + s + 1, y - 2, 1, s + 4);
  ctx.strokeStyle = enc ? '#e6c88a' : '#956c2a'; ctx.lineWidth = 1; ctx.strokeRect(x - 1.5, y - 1.5, s + 3, s + 3);
  const tr = ctx.getTransform(), k = tr.a, ap = enc && E.izq ? 1 : 0, ds = Math.round(s * k), px = Math.round((x + ap) * k + tr.e), py = Math.round((y + ap) * k + tr.f);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(iconoPixel(hb, ds), px, py);
  if (enc) { ctx.fillStyle = E.izq ? 'rgba(0,0,0,0.25)' : 'rgba(255,236,190,0.14)'; ctx.fillRect(px, py, ds, ds); }
  ctx.restore();
  if (fk >= 0) { const tw = fk >= 6 ? 20 : 12; ctx.fillStyle = '#b58a3e'; ctx.fillRect(x + s - tw + 2, y + s - 9, tw, 11); ctx.fillStyle = '#e6c88a'; ctx.fillRect(x + s - tw + 2, y + s - 9, tw, 1); ctx.fillStyle = '#33220b'; ctx.fillRect(x + s - tw + 2, y + s + 1, tw, 1);
    texto(teclaAtajo(fk), x + s - tw / 2 + 2, y + s, { tam: 9, alin: 'center', color: '#1a1004', sombra: false }); }
}

// ---------------- cofre compartido
function panelCofre(j: Juego, x: number, y: number, t: number) {
  marco(x, y, 320, 432); titulo(T('Baúl compartido', 'Shared chest'), x, y, 320);
  texto(T('Lo que guardes aquí lo ven todos tus héroes.', 'Everything here is shared by all your heroes.'), x + 160, y + 52, { alin: 'center', tam: 11, color: '#a09070' });
  rejillaObjetos(j, ui.cofre, x + 15, y + 64, COFRE_W, COFRE_H, t, 'cofre');
  texto(sinTecla(T('Clic derecho mueve entre baúl y bolsa', 'Right click moves between chest and bag')), x + 160, y + 64 + COFRE_H * CELDA_INV + 20, { alin: 'center', tam: 11, color: '#a09070' });
}

// ---------------- tiendas
/**
 * (30 nov 2026) Pone en la cola de precalentar los íconos de lo que el héroe lleva (al tamaño de la rejilla y de la mano) y,
 * en el pueblo, lo nuevo de la curandera de este nivel. main.ts lo llama cada 2 s; lo que ya está pintado o en cola no se repite.
 */
let preTienda = '';
export function precalentarHeroe(j: Juego) {
  calentarInventario(j);
  const d = j.heroe.d, C = CELDA_INV * escPanel();
  const tam = (o: Objeto): [number, number][] => [[o.w * CELDA_INV - 1, o.h * CELDA_INV - 1], [Math.round(o.w * C), Math.round(o.h * C)]];
  const otro = (d as any).armas2 ? Object.values((d as any).armas2) as Objeto[] : [];
  precalentarIconos([...d.equipo ? Object.values(d.equipo) : [], ...d.bolsa.map((e) => e.o), ...d.cinturon, ...otro], tam);
  if (j.zona?.tipo === 'pueblo' && preTienda !== j.zona.id + d.nivel) {
    preTienda = j.zona.id + d.nivel;
    const nivel = Math.max(1, Math.min(100, d.nivel + 2)), t = nivel < 8 ? 0 : nivel < 18 ? 1 : nivel < 30 ? 2 : 3;
    precalentarIconos([...stockCurandera(nivel), crearPergamino('portal'), crearPocion('vida', t), crearPocion('mana', t)], tam);
  }
}
export function abrirTienda(j: Juego, tipo: 'herrero' | 'curandera' | 'vidente') {
  const h = j.heroe, nivel = Math.max(1, Math.min(100, Math.max(h.d.nivel, nivelEnDificultad(ZONAS[j.zona.id].nivel, h.d.dificultad)) + 2));
  ui.tiendaTipo = tipo; ui.tienda = [];
  // si se abre sin pasar por el NPC, el origen es donde está el héroe: igual se cierra al alejarse
  if (!(ui as any).origen) (ui as any).origen = [h.x, h.y];
  const meter = (o: Objeto) => { const p = lugarEn(ui.tienda, o, 10, 10); if (p) ui.tienda.push({ o, x: p[0], y: p[1] }); };
  if (tipo === 'curandera') {
    const tam = nivel < 8 ? 0 : nivel < 18 ? 1 : nivel < 30 ? 2 : 3;
    for (let k = 0; k <= tam; k++) for (let i = 0; i < 4; i++) { meter(crearPocion('vida', k)); meter(crearPocion('mana', k)); }
    if (nivel > 12) for (let i = 0; i < 2; i++) meter(crearPocion('rejuv', 0));
    for (let i = 0; i < 6; i++) meter(crearPergamino('portal'));
    for (const o of stockCurandera(nivel)) meter(o);
  } else if (tipo === 'herrero') {
    for (let i = 0; i < 26; i++) meter(crearObjeto(nivel, R() < 0.35 ? 'magico' : 'normal', (b) => b.ranura !== 'anillo' && b.ranura !== 'amuleto'));
    for (let i = 0; i < 3; i++) meter(crearObjeto(nivel, 'magico', (b) => b.ranura === 'anillo' || b.ranura === 'amuleto'));
  } else {
    for (let i = 0; i < 24; i++) { const o = crearObjeto(nivel, 'normal'); o.nombre = [`${TT(baseDe(o)!.nombre)} ?`, `${baseDe(o)!.nombre[1]} ?`]; (o as any).apuesta = true; meter(o); }
  }
  ui.izq = 'tienda'; ui.der = 'inv';
}
const precioCompra = (o: Objeto) => Math.round(o.precio * (o.tipo === 'equipo' ? 1.6 : 1));
const precioVenta = (o: Objeto) => Math.max(1, Math.round(precioVentaD2(o) * 0.25 * (o.durabMax ? 0.3 + 0.7 * o.durab / o.durabMax : 1))) * cant(o);
const precioApuesta = (o: Objeto) => Math.round(150 + o.nivel * 90 + (baseDe(o)?.escalon ?? 0) * 800);
function comprar(j: Juego, b: EnBolsa) {
  const h = j.heroe;
  const vid = ui.tiendaTipo === 'vidente';
  const p = vid ? precioApuesta(b.o) : precioCompra(b.o);
  if (h.d.oro < p) { Sonido.efecto('negado'); msg(j, ['No tengo suficiente oro.', 'I do not have enough gold.']); return; }
  let o = b.o;
  if (vid) {
    const q = R(); const rz = q < 0.005 ? 'legendario' : q < 0.02 ? 'unico' : q < 0.05 ? 'conjunto' : q < 0.18 ? 'raro' : 'magico';
    const base = baseDe(o)!;
    o = crearObjeto(Math.max(o.nivel, h.d.nivel), rz as any, (x) => x.id === base.id);
    if (o.rareza === 'raro' || o.rareza === 'unico' || o.rareza === 'legendario') Sonido.efecto('objeto_raro');
    // la vidente repone lo apostado
    const n = crearObjeto(b.o.nivel, 'normal'); n.nombre = [`${baseDe(n)!.nombre[0]} ?`, `${baseDe(n)!.nombre[1]} ?`]; const i = ui.tienda.indexOf(b); ui.tienda.splice(i, 1); const pl = lugarEn(ui.tienda, n, 10, 10); if (pl) ui.tienda.push({ o: n, x: pl[0], y: pl[1] });
  }
  if (!recoger(h.d, o)) { Sonido.efecto('negado'); msg(j, avisoVoz('bolsa_llena', ['No tengo lugar.', 'I have no room.'])); return; }
  h.d.oro -= p;
  if (!vid && o.tipo === 'equipo') ui.tienda.splice(ui.tienda.indexOf(b), 1);
  else if (!vid) { const c = { ...o, uid: o.uid + 1 }; void c; ui.tienda.splice(ui.tienda.indexOf(b), 1); const n = reponer(o) ?? (o.tipo === 'pocion' ? crearPocion(o.pocion!, o.tam!) : crearPergamino('portal')); const pl = lugarEn(ui.tienda, n, 10, 10); if (pl) ui.tienda.push({ o: n, x: pl[0], y: pl[1] }); }
  Sonido.efecto('vender');
}
function venderMano(j: Juego) {
  if (!ui.mano) return;
  if (noSeVende(ui.mano)) { Sonido.efecto('negado'); msg(j, ['Ysolde dice que eso no tiene precio. Brannoc no quiere ni tocarlo.', 'Ysolde says that has no price. Brannoc will not even touch it.'], '#d8a070'); return; }
  const v = precioVenta(ui.mano);
  j.heroe.d.oro += v; ui.mano = null; Sonido.efecto('vender');
}
/** Lo mismo que el «Reparar todo» de los paneles: lo que cuesta, y hacerlo (para el trato nuevo, mundo3d/trato3d.ts). */
const gastadas = (d: Juego['heroe']['d']) => [...Object.values(d.equipo), d.armas2?.arma, d.armas2?.izq].filter((o) => o) as Objeto[];
function costoReparar(j: Juego): number { let c = 0; for (const o of gastadas(j.heroe.d)) if (o.durabMax) c += Math.round((o.durabMax - o.durab) * (o.precio / o.durabMax) * 0.4 + (o.durab < o.durabMax ? 2 : 0)); return c; }
function repararTodo(j: Juego): boolean { const d = j.heroe.d, c = costoReparar(j); if (c <= 0 || d.oro < c) return false; d.oro -= c; for (const o of gastadas(d)) o.durab = o.durabMax; Sonido.efecto('reparar'); recalc(j); return true; }
function panelTienda(j: Juego, x: number, y: number, t: number) {
  const h = j.heroe;
  marco(x, y, 320, 432);
  titulo(ui.tiendaTipo === 'vidente' ? T('Apuestas', 'Gamble') : ui.tiendaTipo === 'curandera' ? T('Remedios', 'Remedies') : T('Armas y armaduras', 'Arms and armor'), x, y, 320);
  rejillaObjetos(j, ui.tienda, x + 15, y + 44, 10, 10, t, 'tienda');
  texto(`${T('Tu oro', 'Your gold')}: ${h.d.oro.toLocaleString()}`, x + 18, y + 44 + 10 * CELDA_INV + 22, { color: '#e8c050' });
  if (ui.tiendaTipo === 'herrero') {
    let costo = 0; for (const o of [...Object.values(h.d.equipo), h.d.armas2?.arma, h.d.armas2?.izq]) if (o && o.durabMax) costo += Math.round((o.durabMax - o.durab) * (o.precio / o.durabMax) * 0.4 + (o.durab < o.durabMax ? 2 : 0));
    if (boton(`${T('Reparar todo', 'Repair all')} (${costo})`, x + 150, y + 44 + 10 * CELDA_INV + 6, 156, 26, { tam: 12, activo: costo > 0 && h.d.oro >= costo })) { if (costo > 0 && h.d.oro >= costo) { h.d.oro -= costo; for (const o of [...Object.values(h.d.equipo), h.d.armas2?.arma, h.d.armas2?.izq]) if (o) o.durab = o.durabMax; Sonido.efecto('reparar'); recalc(j); } E.clicIzq = false; }
  }
  // cómo se usa la tienda, siempre a la vista
  texto(ui.tiendaTipo === 'vidente' ? (E.tactil ? T('Toca un objeto: apostar por él', 'Tap an item: gamble for it') : T('Clic izquierdo: apostar por un objeto', 'Left click: gamble for an item')) : (E.tactil ? T('Toca un objeto: ver su ficha y comprar', 'Tap an item: see it and buy') : T('Clic izquierdo o derecho: comprar', 'Left or right click: buy')), x + 18, y + 44 + 10 * CELDA_INV + 44, { tam: 11, color: '#c0b090' });
  texto(E.tactil ? T('Toca algo de tu bolsa y luego la tienda: vender', 'Tap something in your bag, then the shop: sell') : T('Clic derecho en tu bolsa: vender', 'Right click in your bag: sell'), x + 18, y + 44 + 10 * CELDA_INV + 58, { tam: 11, color: '#c0b090' });
  if (ui.mano && dentro(x, y, 320, 432)) texto(E.tactil ? T('Toca para vender', 'Tap to sell') : T('Clic para vender', 'Click to sell'), x + 160, y + 425, { alin: 'center', tam: 11, color: '#e8c050' });
  if (boton(T('Cerrar', 'Close'), x + 230, y + 395, 76, 26, { tam: 12 })) { ui.izq = null; ui.der = null; E.clicIzq = false; }
}

// ---------------- diálogo con la gente del campamento
export function hablarCon(j: Juego, id: string) {
  { const n = j.npcs.find((q) => q.npc === id); (ui as any).origen = n ? [n.x, n.y] : [j.heroe.x, j.heroe.y]; }
  ui.npc = id; ui.izq = 'dialogo'; ui.der = null; (ui as any).eleccion = null; (ui as any).oferta = null; (ui as any).piedra = null;
  const d = j.heroe.d;
  { const v = hablaVino(j, id); (ui as any).vino = v ? id : null; if (v) { ui.dialogoTexto = TT(v); Sonido.efecto('click'); return; } } // (en la última fogata: dice lo suyo y nada más, juego/piedra_final.ts)
  ui.dialogoTexto = TT(saludoDe(id, d));
  Sonido.efecto('click');
  revisarMisiones(j, id);
  alHablarD2(j, id);
}
/** Entrega lo cumplido (o pregunta qué elegir) y ofrece lo que haya. Las principales se aceptan solas, como siempre. */
function revisarMisiones(j: Juego, id = ui.npc ?? '') {
  const d = j.heroe.d;
  const e = entregaDe(id, d);
  if (e) {
    if (e.eleccion) { (ui as any).eleccion = e.id; ui.dialogoTexto = TT(conCola(id, d, e.eleccion.pregunta, true)); Sonido.efecto('mision'); }
    else entregar(j, e);
    return;
  }
  const o = ofertaDe(id, d);
  if (!o) return;
  if (o.lateral) { (ui as any).oferta = o.id; ui.dialogoTexto = TT(conCola(id, d, o.pedido, true)); }
  else { aceptar(d, o); ui.dialogoTexto = TT(conCola(id, d, o.pedido, true)); Sonido.efecto('mision'); }
}
/** La Lágrima del Olvido: devuelve todos los puntos de atributo y de habilidad (queda solo la habilidad con que arrancó la clase). */
function olvidar(j: Juego) {
  const d = j.heroe.d, base = CLASES.find((c) => c.id === d.clase)!.base;
  d.puntosAtrib += (d.fue - base.fue) + (d.des - base.des) + (d.vit - base.vit) + (d.ene - base.ene);
  d.fue = base.fue; d.des = base.des; d.vit = base.vit; d.ene = base.ene;
  const primera = HABILIDADES.find((x) => x.clase === d.clase && x.nivelReq === 1 && x.tipo !== 'pasiva' && x.tipo !== 'aura' && x.tipo !== 'buff');
  const gastados = Object.values(d.habs).reduce((a, b) => a + b, 0);
  d.puntosHab += gastados - (primera ? 1 : 0);
  d.habs = primera ? { [primera.id]: 1 } : {};
  d.izq = 'ataque'; d.der = primera?.id ?? 'ataque'; d.atajos = Array(10).fill(null); if (primera) d.atajos[0] = primera.id; d.aura = undefined;
  recalc(j); Sonido.efecto('mision');
  msg(j, ['Olvidas todo lo que sabías pelear. Tus puntos esperan.', 'You forget everything you knew of fighting. Your points await.'], '#c8a060');
}
function darPremio(j: Juego, p: Premio) {
  const d = j.heroe.d;
  premioD2(j, p, ui.npc ?? '');
  if (p.habilidad) d.puntosHab += p.habilidad;
  if (p.atributos) d.puntosAtrib += p.atributos;
  if (p.oro) d.oro += p.oro;
  if (p.vida) { if (!reinicioViejo()) sumarVitDon(d, p.vida); d.vit += Math.round(p.vida / 3); }
  if (p.unico) { const o = crearUnicoId(p.unico, Math.max(d.nivel, 5)); if (o) { if (!recoger(d, o)) j.suelo.push({ o, oro: 0, x: j.heroe.x - 1, y: j.heroe.y + 1, t: 0, id: Date.now() + 2 }); msg(j, [`Recibes ${o.nombre[0]}.`, `You receive ${o.nombre[1]}.`], '#ff9a30'); } }
  if (p.objeto) { const o = crearObjeto(Math.max(d.nivel, 5), p.objeto); if (!recoger(d, o)) j.suelo.push({ o, oro: 0, x: j.heroe.x + 1, y: j.heroe.y + 1, t: 0, id: Date.now() }); }
  if (p.olvido) { const o = crearPergamino('olvido'); if (!recoger(d, o)) j.suelo.push({ o, oro: 0, x: j.heroe.x + 1, y: j.heroe.y - 1, t: 0, id: Date.now() + 1 }); msg(j, ['Te dieron una Lágrima del Olvido. Bébela para repartir de nuevo tus habilidades y atributos.', 'You received a Tear of Oblivion. Drink it to reassign your skills and attributes.'], '#c8a060'); }
}
function entregar(j: Juego, m: Mision, opcion?: number) {
  const d = j.heroe.d;
  if (!reinicioViejo()) prepararVitDon(d); // (la vitalidad de las misiones no se devuelve al reiniciar, juego/reinicio.ts)
  d.misiones[m.id] = 3;
  if (opcion !== undefined && m.eleccion) {
    hist(d).elecciones ??= {}; hist(d).elecciones![m.id] = opcion;
    const op = m.eleccion.opciones[opcion];
    if (op.decision) decidir(d, op.decision[0], op.decision[1]);
    darPremio(j, op.premio);
  }
  darPremio(j, m.premio);
  // la misión que cierra la historia deja la legendaria del final que te tocó
  if (m.final) darPremio(j, { unico: EPILOGOS[finalCompleto(d)].unico });
  ui.dialogoTexto = TT(textoHecho(d, m, opcion));
  (ui as any).eleccion = null;
  Sonido.efecto('mision');
  recalc(j);
  if (m.cierraActo && m.acto < 7) { const sig = PUEBLO_DE[m.acto + 1], hay = !(window as any).__acto3d || puede3d(sig ?? ''); if (sig && hay && !d.viajes.includes(sig)) d.viajes.push(sig); if (!hay && !(window as any).__hecho3d?.(d, m) /* (Oyá ya dijo por qué no se sale: muelle_despues.ts) */) msg(j, ['El camino que sigue todavía no se abre. Lo que ya ganaste es tuyo: aquí queda mucho que buscar.', 'The road ahead is not open yet. What you won is yours: there is still much to find here.'], '#e8c070'); } // (en 3D solo se viaja a lo que ya existe)
  j.eventos.push({ tipo: 'mision_hecha', dato: m.id });
}
function panelDialogo(j: Juego, x: number, y: number) {
  const n = NPCS[ui.npc ?? '']; if (!n) { ui.izq = null; return; }
  const d = j.heroe.d;
  marco(x, y, 320, 432); titulo(TT(n.nombre), x, y, 320);
  const eleccion = MISIONES.find((m) => m.id === (ui as any).eleccion && m.eleccion);
  const oferta = MISIONES.find((m) => m.id === (ui as any).oferta);
  if (eleccion || oferta) texto(TT((eleccion ?? oferta)!.nombre), x + 160, y + 52, { alin: 'center', tam: 12, color: eleccion ? '#ffd080' : '#80c0ff' });
  // (30 nov 2026) en el táctil las opciones se juntan primero y se acomodan al final: cada una de 44 pt de verdad (medían 20 en
  // el teléfono), en dos columnas si son más de tres, pegadas abajo, y el texto se corta donde empiezan. `__dialogoViejo` lo de antes
  // (la piedra boca abajo: con su pregunta hay una opción más. Van de a dos por fila también en PC, y la que no entra en media fila se parte en dos renglones)
  const piedra = !eleccion && !oferta && !!preguntaDe(n.id, d);
  const grandes = (E.tactil && !(window as any).__dialogoViejo) || piedra, lista: { s: string; f: () => void; color?: string }[] = [];
  let by = y + 300;
  const op = (s: string, f: () => void, color?: string) => { if (grandes) { lista.push({ s, f, color }); return; } if (boton(s, x + 15, by, 290, 26, { tam: 12, color })) { E.clicIzq = false; f(); } by += 30; };
  const lineas = envolver(ui.dialogoTexto ?? '', 280, 14);
  if (!grandes) lineas.slice(0, 12).forEach((l, i) => texto(l, x + 20, y + 72 + i * 18, { tam: 14, color: '#e0d0b0' }));
  if ((ui as any).vino === n.id) pieVino(n.id, x, y + 72 + lineas.length * 18 + 12, j.t);
  try { opcionesDialogo(j, n, d, x, by, op, eleccion, oferta); } finally {
    if (grandes) {
      // con más de tres van de a dos por fila; lo que no entra en media fila (el texto de la opción) va solo en la suya
      const hB = E.tactil ? Math.ceil(dedoLocal()) : 26, dos = lista.length > 3, wM = 143, pos: [number, number, number][] = [];
      const parte = (s: string) => (piedra && dos && ancho(s, 12, TITULO) > wM - 14 ? envolver(s, wM - 26, 11, TITULO) : null), hF = piedra && dos ? Math.max(hB, 34) : hB;
      let fila = 0, col = 0;
      for (const q of lista) {
        const cabe = dos && (ancho(q.s, 12, TITULO) <= wM - 14 || parte(q.s)?.length === 2);
        if (!cabe) { if (col) { fila++; col = 0; } pos.push([fila, 0, 290]); fila++; continue; }
        pos.push([fila, col, wM]); if (col) { fila++; col = 0; } else col = 1;
      }
      const filas = fila + (col ? 1 : 0); if (piedra && col) pos[pos.length - 1][2] = 290;
      const y0 = eleccion?.eleccion ? y + 300 : Math.min(y + 300, y + 432 - 12 - filas * (hF + 4));
      lineas.slice(0, Math.max(2, Math.floor((y0 - 6 - (y + 72)) / 18) + 1)).forEach((l, i) => texto(l, x + 20, y + 72 + i * 18, { tam: 14, color: '#e0d0b0' }));
      let hecho = false;
      lista.forEach((q, i) => {
        const [f, c, wB] = pos[i], bx = x + 15 + c * (wM + 4), bY = y0 + f * (hF + 4), ls = wB === wM ? parte(q.s) : null;
        if (boton(ls ? '' : q.s, bx, bY, wB, hF, { tam: 12, color: q.color, id: q.s }) && !hecho) { hecho = true; E.clicIzq = false; q.f(); }
        ls?.forEach((l, k) => texto(l, bx + wB / 2, bY + hF / 2 - 3 + k * 14, { alin: 'center', tam: 11, color: q.color ?? (dentro(bx, bY, wB, hF) ? '#fff0c0' : '#d8c8a0'), fuente: TITULO }));
      });
    }
  }
}
function opcionesDialogo(j: Juego, n: (typeof NPCS)[string], d: DatosHeroe, x: number, by: number, op: (s: string, f: () => void, color?: string) => void, eleccion: (typeof MISIONES)[number] | undefined, oferta: (typeof MISIONES)[number] | undefined) {
  if ((ui as any).vino === n.id) { op(T('Adiós', 'Farewell'), () => { ui.izq = null; }); return; }
  if (menuMerc(j, n, op)) return; // (Hald, capitán de los Cenicientos: contratar y levantar al Ceniciento)
  if (eleccion?.eleccion) {
    eleccion.eleccion.opciones.forEach((o, i) => {
      const ls = envolver(TT(o.texto), 270, 12), hb = Math.max(14 + ls.length * 15, E.tactil && !(window as any).__dialogoViejo ? Math.ceil(dedoLocal()) : 0);
      const toca = boton('', x + 15, by, 290, hb, { tam: 12 }); ((window as any).__opcionesPos ??= [])[i] = (window as any).__botonPos['']; // (pruebas: dónde quedó cada opción)
      if (toca) { E.clicIzq = false; entregar(j, eleccion, i); }
      ls.forEach((l, k) => texto(l, x + 160, by + 17 + k * 15, { alin: 'center', tam: 12, color: '#ffd080' }));
      by += hb + 6;
    });
    return;
  }
  if (oferta) {
    op(T('Aceptar el encargo', 'Accept the task'), () => { aceptar(d, oferta); (ui as any).oferta = null; ui.dialogoTexto = TT(saludoDe(n.id, d)); Sonido.efecto('mision'); }, '#80c0ff');
    op(T('Ahora no', 'Not now'), () => { (ui as any).oferta = null; ui.dialogoTexto = TT(saludoDe(n.id, d)); });
    // (11 dic 2026, revisión jugando: con un encargo por ofrecer el herrero no dejaba comerciar ni la curandera curar hasta
    //  contestarle. Ahora, como en Diablo 2, lo de su oficio va junto al encargo y el encargo sigue ahí. `__encargoTapaViejo` lo de antes)
    if (!(window as any).__encargoTapaViejo) { for (const q of opcionesD2(j, n.id)) op(q.txt, q.fn, q.color); oficiosDialogo(j, n, op); }
    return;
  }
  // (contestó por la piedra: se lee sola, y de ahí se vuelve a lo de siempre)
  if ((ui as any).piedra === n.id) { op(T('Hablar de otra cosa', 'Talk of something else'), () => { (ui as any).piedra = null; ui.dialogoTexto = TT(saludoDe(n.id, d)); }); op(T('Adiós', 'Farewell'), () => { ui.izq = null; }); return; }
  op(T('Cuéntame', 'Tell me'), () => { ui.dialogoTexto = TT(relatoDe(n.id, d)); });
  { const q = preguntaDe(n.id, d); if (q) op(T('Preguntar por la piedra', 'Ask about the stone'), () => { ui.dialogoTexto = TT(preguntar(d, q)); (ui as any).piedra = n.id; Sonido.susurro(); }); }
  const act = activaDe(n.id, d);
  if (act) op(`${T('Sobre', 'About')}: ${TT(act.nombre)}`, () => { ui.dialogoTexto = TT(act.pedido); });
  else if (n.oficio === 'misiones') op(T('Misiones', 'Quests'), () => { revisarMisiones(j, n.id); });
  for (const q of opcionesD2(j, n.id)) op(q.txt, q.fn, q.color);
  for (const q of opcionesHeroePropio(j, n.id)) op(q.txt, q.fn, q.color); // (el reinicio de la curandera, ui/heroe_propio.ts)
  oficiosDialogo(j, n, op);
  op(T('Adiós', 'Farewell'), () => { ui.izq = null; });
}
/** Lo del oficio de un PNJ en su diálogo: comerciar y reparar, curar y comprar remedios, probar suerte. */
function oficiosDialogo(j: Juego, n: (typeof NPCS)[string], op: (s: string, f: () => void, color?: string) => void) {
  if (n.oficio === 'herrero') op(T('Comerciar y reparar', 'Trade and repair'), () => abrirTienda(j, 'herrero'));
  if (n.oficio === 'curandera') op(T('Curarme y comprar remedios', 'Heal me and buy remedies'), () => { j.heroe.vida = j.heroe.vidaMax; j.heroe.mana = j.heroe.c.manaMax; j.heroe.veneno = 0; Sonido.efecto('curar'); abrirTienda(j, 'curandera'); });
  if (n.oficio === 'vidente') op(T('Probar suerte', 'Try my luck'), () => abrirTienda(j, 'vidente'));
}

// ---------------- piedras de viaje
function panelViaje(j: Juego, x: number, y: number) {
  const d = j.heroe.d;
  marco(x, y, 320, 432); titulo(T('Piedras de viaje', 'Travel stones'), x, y, 320);
  const actos = [1, 2, 3, 4, 5, 6, 7].filter((a) => d.viajes.some((v) => ZONAS[v]?.acto === a));
  // una pestaña por acto: con tantas piedras no caben todas juntas
  let act = (ui as any).viajeActo ?? ZONAS[j.zona.id]?.acto ?? 1;
  if (!actos.includes(act)) act = actos[actos.length - 1] ?? 1;
  const tw = Math.floor(280 / Math.max(1, actos.length));
  actos.forEach((a, i) => { if (boton(`${T('Acto', 'Act')} ${a}`, x + 20 + i * tw, y + 44, tw - 4, 24, { tam: 12, color: a === act ? '#ffd080' : undefined })) { (ui as any).viajeActo = a; E.clicIzq = false; } });
  let yy = y + 80;
  for (const z of Object.values(ZONAS).filter((q) => q.acto === act && q.piedraViaje)) {
    const tiene = d.viajes.includes(z.id);
    if (boton(tiene ? TT(z.nombre) : '? ? ?', x + 30, yy, 260, 26, { tam: 12, activo: tiene && z.id !== j.zona.id })) { E.clicIzq = false; if (tiene) j.eventos.push({ tipo: 'viajar', dato: z.id }); ui.izq = null; }
    yy += 30;
  }
}
/** Por dónde seguir: la zona vecina en el camino más corto (por las salidas) de una zona a otra, o null si ya está ahí o no
 *  hay camino. Solo el nombre de la zona: nada de flechas en el mapa (Rick quiere explorar, 27 nov 2026). */
function siguienteZona(desde: string, hasta: string): string | null {
  if (desde === hasta || !ZONAS[desde] || !ZONAS[hasta]) return null;
  const de = new Map<string, string>([[desde, '']]), cola = [desde];
  while (cola.length) {
    const z = cola.shift()!;
    for (const s of ZONAS[z].salidas ?? []) { const n = s.destino; if (!ZONAS[n] || de.has(n)) continue; de.set(n, z); if (n === hasta) { let k = n; while (de.get(k) !== desde) k = de.get(k)!; return k; } cola.push(n); }
  }
  return null;
}
const puebloDe = (acto: number) => PUEBLO_DE[acto] ?? Object.keys(ZONAS).find((k) => ZONAS[k].acto === acto && ZONAS[k].tipo === 'pueblo') ?? '';
/** Se puede seguir: la que está en curso, o la que ya te pueden dar en este acto. */
const puedeSeguir = (d: DatosHeroe, m: Mision) => { const e = d.misiones[m.id] ?? 0; return !ocultaMision(d, m.id) && (e === 1 || e === 2 || (!e && m.acto === d.acto && (m.requiere ?? []).every((r) => (d.misiones[r] ?? 0) >= 3))); };
/** La que muestra el HUD: la que elegiste en los encargos (`sigue`, campo opcional de la partida, mundo3d/misiones3d.ts) y, si no, la principal del acto, como siempre. */
function misionSeguida(d: DatosHeroe): Mision | undefined { return MISIONES.find((q) => q.id === (d as any).sigue && puedeSeguir(d, q)) ?? MISIONES.find((q) => q.acto === d.acto && !q.lateral && (d.misiones[q.id] ?? 0) >= 1 && (d.misiones[q.id] ?? 0) < 3 && !(window as any).__espera3d?.(d, q.id)) ?? MISIONES.find((q) => q.acto === d.acto && !q.lateral && !(d.misiones[q.id] ?? 0) && !(window as any).__espera3d?.(d, q.id) && (q.requiere ?? []).every((r) => (d.misiones[r] ?? 0) >= 3)) ?? MISIONES.find((q) => q.acto === d.acto && !q.lateral && (d.misiones[q.id] ?? 0) >= 1 && (d.misiones[q.id] ?? 0) < 3); /* (la que hoy no se puede seguir, al final: mundo3d/norte_hoy.ts) */ }
/** La misión principal en curso del acto, qué hay que hacer y por qué zona seguir para llegar. Sirve al HUD de PC y al táctil. */
export function rumboMision(j: Juego): { nombre: string; objetivo: string; paso: string | null; vuelve: boolean } | null {
  const d = j.heroe.d, m = misionSeguida(d); if (!m) return null; const e = d.misiones[m.id] ?? 0;
  let destino = '', objetivo = '', vuelve = false;
  if (e === 2) { vuelve = true; destino = puebloDe(m.acto); objetivo = `${T('Vuelve con', 'Return to')} ${TT(NPCS[quienDa(m, d)]?.nombre ?? ['', ''])} · ${TT(ZONAS[destino]?.nombre ?? ['', ''])}`; }
  else if (e) { destino = m.objetivo.zona; objetivo = objetivoTxt(m, d); }
  else { destino = puebloDe(m.acto); objetivo = `${T('Habla con', 'Speak with')} ${TT(NPCS[quienDa(m, d)]?.nombre ?? ['', ''])} · ${TT(ZONAS[destino]?.nombre ?? ['', ''])}`; }
  const sig = siguienteZona(j.zona.id, destino);
  const ce = pasoCerrado(destino) ?? (sig ? pasoCerrado(sig) : null), aca = (window as any).__paso3d?.(j, destino) as [string, string] | null | undefined /* (en 3D, por dónde se sube en un pueblo de varias alturas: mundo3d/norte_hoy.ts) */, paso = ce ? TT(ce) : aca ? TT(aca) : sig ? `${T('Sigue por', 'Head to')}: ${TT(ZONAS[sig].nombre)}` : null;
  return { nombre: TT(m.nombre), objetivo, paso, vuelve };
}
/** La misión en curso en el HUD de PC: arriba a la izquierda, con por dónde seguir. `__sinRumbo` la apaga. */
function misionPC(j: Juego) {
  if ((window as any).__sinRumbo || E.tactil || ui.izq || ui.der) return;
  const r = rumboMision(j); if (!r) return;
  if (hudPintado()) { const a = 1 - jefeEnPantalla(); if (a < 0.02) { delete hud.mision; return; } ctx.save(); ctx.globalAlpha = a; const h = misionPintada(16, 13, 330, 1, r.nombre, r.objetivo, r.vuelve, r.paso ?? null); ctx.restore(); hud.mision = [10, 8, 336, h]; return; } // (con el jefe delante la misión se aparta: su barra ya dice contra quién es)
  const x = 14, y = 12, w = 330, lineas = r.paso ? 3 : 2, h = 14 + lineas * 17;
  ctx.save(); const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 6, y - 4, w, h); ctx.fillStyle = 'rgba(200,150,70,0.55)'; ctx.fillRect(x - 6, y - 4, 2, h); ctx.restore();
  texto(r.nombre, x + 2, y + 13, { tam: 14, color: '#ffd080', fuente: TITULO, max: w - 14 });
  texto(r.objetivo, x + 2, y + 31, { tam: 12, color: r.vuelve ? '#90e090' : '#d8c8a0', max: w - 14 });
  if (r.paso) texto(r.paso, x + 2, y + 48, { tam: 12, color: '#a8c0d8', max: w - 14 });
  hud.mision = [x - 6, y - 4, w, h];
}
/** La salida que todavía no se cruza (en 3D): su nombre y que está cerrada, sin prometer el paso. */
const aun3d = (s: { destino: string; nombre: [string, string] }): string | null => ((window as any).__aun3d?.(s.destino) ? `${s.nombre[IDI]} · ${T('cerrado', 'closed')}` : null);
export function objetivoTxt(m: Mision, d: DatosHeroe): string {
  const o = m.objetivo, z = TT(ZONAS[o.zona]?.nombre ?? ['?', '?']);
  const av = avanceDe(d, m);
  if (o.tipo === 'llegar') return `${T('Llega a', 'Reach')} ${z}`.replace(/^Llega a El /, 'Llega al ');
  if (o.tipo === 'pistas') return `${T('Investiga', 'Investigate')} ${av} · ${z}`;
  if (o.tipo === 'ritual') return `${T('Altares', 'Altars')} ${av} · ${z}`;
  if (o.tipo === 'purgar') return `${T('Purga', 'Purge')} ${o.n} ${T('en', 'in')} ${Math.round(o.tiempo / 60 * 10) / 10} min · ${z}`;
  if (o.tipo === 'escoltar') return `${T('Escolta a', 'Escort')} ${TT(o.nombre)} · ${z}`;
  if (o.tipo === 'cazar') return `${T('Caza a', 'Hunt')} ${TT(o.nombre)} · ${z}`;
  const nom = o.nombreUnico ?? MONSTRUOS[o.monstruo]?.nombre ?? ['?', '?'];
  return `${T('Vence a', 'Defeat')} ${TT(nom)} · ${z}`;
}
function panelMisiones(j: Juego, x: number, y: number) {
  const d = j.heroe.d;
  marco(x, y, 320, 432); titulo(T('Misiones', 'Quests'), x, y, 320);
  const max = Math.max(d.acto, ...MISIONES.filter((m) => (d.misiones[m.id] ?? 0) > 0).map((m) => m.acto));
  const actos = Array.from({ length: max }, (_, i) => i + 1);
  let act = (ui as any).misionesActo ?? d.acto; if (!actos.includes(act)) act = d.acto;
  const tw = Math.floor(290 / Math.max(1, actos.length));
  actos.forEach((a, i) => { if (boton(String(a), x + 15 + i * tw, y + 44, tw - 3, 22, { tam: 12, color: a === act ? '#ffd080' : undefined })) { (ui as any).misionesActo = a; E.clicIzq = false; } });
  let yy = y + 86;
  const lista = MISIONES.filter((m) => m.acto === act && !ocultaMision(d, m.id)).sort((a, b) => Number(!!a.lateral) - Number(!!b.lateral));
  let lateral = false;
  // (con un encargo más en el acto 5 la lista no entraba: si hace falta, los renglones se juntan)
  const paso = (m: Mision) => ((d.misiones[m.id] ?? 0) === 3 && eleccionDe(d, m.id) !== undefined ? 40 : 32), kP = sinPiedra() ? 1 : Math.min(1, 306 / lista.reduce((a, m) => a + paso(m), 0));
  for (const m of lista) {
    if (m.lateral && !lateral) { lateral = true; texto(T('Encargos', 'Side tasks'), x + 18, yy, { tam: 11, color: '#806a50' }); yy += 14; }
    else if (yy === y + 86) { texto(T('Historia', 'Story'), x + 18, yy, { tam: 11, color: '#806a50' }); yy += 14; }
    const e = d.misiones[m.id] ?? 0;
    const col = e === 3 ? '#707070' : e === 2 ? '#80ff80' : e === 1 ? '#f0d080' : '#5a5040';
    const quien = TT(NPCS[quienDa(m, d)]?.nombre ?? ['', '']);
    texto(TT(m.nombre), x + 18, yy, { color: col, tam: 13 });
    const est = e === 3 ? T('Terminada', 'Completed') : e === 2 ? `${T('Vuelve con', 'Return to')} ${quien}` : e === 1 ? objetivoTxt(m, d) : `${T('Habla con', 'Speak with')} ${quien}`;
    texto(est.length > 52 ? est.slice(0, 50) + '…' : est, x + 30, yy + (kP < 0.9 ? 12 : 14), { tam: 10, color: '#a09070' });
    const el = eleccionDe(d, m.id);
    if (e === 3 && el !== undefined && m.eleccion) texto(`· ${TT(m.eleccion.opciones[el].texto)}`.slice(0, 56), x + 30, yy + (kP < 0.9 ? 22 : 26), { tam: 10, color: '#8a7ab0' });
    yy += Math.floor(paso(m) * kP);
  }
}
/** (28 dic 2026) Lo que se puede hacer en la pausa, para la losa de la página del acto en 3D (mundo3d/pausa3d.ts): lo mismo que el panel de acá abajo, con la palabra corta que va cavada. Si algo cambia abajo, cambia acá. */
export function opsPausa(j: Juego, dice: (q: [string, string]) => void, opciones: () => void, guarda: () => void): OpPausa[] {
  return [
    { id: 'pausa_seguir', s: ['Seguir', 'Resume'], ayuda: ['Volver al juego.', 'Back to the game.'], fn: () => { ui.izq = null; } },
    { id: 'pausa_guardar', s: ['Guardar', 'Save'], ayuda: ['Guarda tu partida ahora. También se guarda sola.', 'Saves your game now. It also saves by itself.'], sigue: true, fn: () => { guarda(); dice(['Partida guardada.', 'Game saved.']); } },
    { id: 'pausa_misiones', s: ['Misiones', 'Quests'], ayuda: ['Lo que te pidieron y lo que falta.', 'What you were asked, and what is left.'], fn: () => { ui.izq = 'misiones'; } },
    { id: 'pausa_libro', s: ['El libro', 'The book'], ayuda: ['El libro de Odrán: lo que ya sabes de la historia.', 'The book of Odran: what you know of the story so far.'], fn: () => { ui.izq = null; alternarLibro(j.heroe.d); } },
    ...(j.zona.tipo !== 'pueblo' ? [{ id: 'pausa_portal', s: ['Portal', 'Portal'] as [string, string], ayuda: ['Abre un portal al campamento.', 'Opens a portal to the camp.'] as [string, string], fn: () => { ui.izq = null; abrirPortal(j); } }] : []),
    { id: 'pausa_opciones', s: ['Opciones', 'Options'], ayuda: ['Sonido, imagen y juego.', 'Sound, picture and game.'], fn: opciones },
    ...(!(window as any).__informeViejo ? [{ id: 'pausa_informe', s: ['Informe', 'Report'] as [string, string], ayuda: ['Junta lo que pasó en la sesión para mandárselo a quien arregla el juego.', 'Gathers what happened this session to send to whoever fixes the game.'] as [string, string], sigue: true, fn: () => { void enviarInforme((s) => dice([s, s === 'Informe listo para enviar.' ? 'Report ready to send.' : 'Report copied: paste it in a message.'])); } }] : []),
    { id: 'pausa_salir', s: ['Salir', 'Quit'], ayuda: ['Guarda y vuelve al menú.', 'Saves and goes back to the menu.'], fn: () => { ui.izq = null; j.eventos.push({ tipo: 'salir' }); } },
  ];
}
function panelMenu(j: Juego, x: number, y: number) {
  marco(x, y, 320, 432);
  // (menús forjados: el título en su sello de hierro con la letra gótica en oro, como Opciones; antes la plaquita de siempre)
  if (!(window as any).__menusViejos) { dibujarSello(x + 70, y + 12, 180, 36, { levantado: true }); textoGotico(T('Pausa', 'Paused'), x + 160, y + 30, 18, { alin: 'center', medio: true, tono: 'oro', brillo: 0.35 }); textoGotico(T('El mundo está detenido', 'The world is on hold'), x + 160, y + 61, 9, { alin: 'center', medio: true, tono: 'ceniza', talla: 'menuda' }); }
  else { titulo(T('Pausa', 'Paused'), x, y, 320); texto(T('El mundo está detenido', 'The world is on hold'), x + 160, y + 62, { alin: 'center', tam: 11, color: '#a09070' }); }
  let yy = y + 74;
  // (menús forjados: sellos de hierro; en el táctil en dos columnas de 44 pt, sin la lista de teclas, que ahí no sirve)
  const tac = E.tactil && !(window as any).__menusViejos, hB = tac ? Math.max(30, Math.ceil(dedoLocal())) : 30; let nOp = 0;
  const op = (s: string, f: () => void) => {
    const bx = tac ? x + 14 + (nOp % 2) * 150 : x + 40, by = tac ? y + 74 + Math.floor(nOp / 2) * (hB + 6) : yy; nOp++;
    if (tac) s = s.replace(/ \([A-Z]\)$/, '');
    if (boton(s, bx, by, tac ? 142 : 240, hB, { gotico: !(window as any).__menusViejos, tam: tac ? 13 : 14, id: 'pausa' + nOp })) { E.clicIzq = false; f(); } yy += 34; };
  op(T('Volver al juego', 'Return to game'), () => { ui.izq = null; });
  op(T('Guardar partida', 'Save game'), () => { (ui as any).guardarAhora = true; });
  op(T('Opciones', 'Options'), () => j.eventos.push({ tipo: 'opciones' }));
  op(T('Misiones (Q)', 'Quests (Q)'), () => { ui.izq = 'misiones'; });
  op(sinTecla(T('Libro de Odrán (J)', 'Book of Odran (J)')), () => { ui.izq = null; alternarLibro(j.heroe.d); });
  if (j.zona.tipo !== 'pueblo') op(T('Portal al campamento (B)', 'Portal to camp (B)'), () => { ui.izq = null; abrirPortal(j); });
  // (el informe de la sesión: fallas, cuadros por segundo y memoria, para mandárselo a quien arregla; `__informeViejo` lo saca)
  if (!(window as any).__informeViejo) op(T('Enviar informe', 'Send report'), () => { ui.izq = null; void enviarInforme((s) => msg(j, [s, s === 'Informe listo para enviar.' ? 'Report ready to send.' : 'Report copied: paste it in a message.'])); });
  op(T('Guardar y salir', 'Save and quit'), () => j.eventos.push({ tipo: 'salir' }));
  texto(`${T('Versión', 'Version')} ${__VERSION__.split('-')[0]}`, x + 312, y + 424, { alin: 'right', tam: 9, color: '#6a5a40' });
  if (!tac) texto(T('Teclas: clic izq. caminar/atacar · clic der. habilidad · 1-4 pociones · 5-0 atajos · I inventario · C personaje · T habilidades · Q misiones · Tab mapa · Alt botín · R correr · Shift atacar sin moverse · B portal', 'Keys: left click walk/attack · right click skill · 1-4 potions · I inventory · C character · T skills · Q quests · Tab map · Alt loot · R run · Shift attack in place · B portal'), x + 18, y + 330, { tam: 1 });
  if (!tac) envolver(T('Clic izquierdo camina y ataca · clic derecho usa la habilidad · 1-4 pociones · I inventario · C personaje · T habilidades · Q misiones · J libro de Odrán · K códice · Tab mapa · Alt muestra el botín · R correr o caminar · Shift ataca sin moverte · B portal al campamento', 'Left click walks and attacks · right click uses the skill · 1-4 potions · I inventory · C character · T skills · Q quests · J book of Odran · K codex · Tab map · Alt shows loot · R run or walk · Shift attacks in place · B portal to camp'), 280, 11).forEach((l, i) => texto(l, x + 20, Math.max(y + 338, yy + 13) + i * 14, { tam: 11, color: '#a09070' }));
}

// ------------------------------------------------------------------ mapa (Tab) y minimapa
const segsMapa = new Map<number, number[]>(); let segsDe = '';
/** Los bordes (en celdas) entre lo que se pisa y la roca o el vacío dentro de una baldosa; se calculan una vez por baldosa. */
function segmentosMapa(z: Juego['zona'], bx: number, by: number): number[] {
  const clave = z.id + ':' + z.semilla; if (segsDe !== clave) { segsDe = clave; segsMapa.clear(); }
  const idx = by * z.tw + bx; let sg = segsMapa.get(idx); if (sg) return sg;
  sg = [];
  const hu = z.hueco!, tierra = (x: number, y: number) => x >= 0 && y >= 0 && x < z.W && y < z.H && !hu[y * z.W + x] && z.bloq[y * z.W + x] !== 2 && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)];
  for (let y = by * 5; y < by * 5 + 5; y++) for (let x = bx * 5; x < bx * 5 + 5; x++) {
    if (!tierra(x, y)) continue;
    if (!tierra(x, y - 1)) sg.push(x, y, x + 1, y);
    if (!tierra(x + 1, y)) sg.push(x + 1, y, x + 1, y + 1);
    if (!tierra(x, y + 1)) sg.push(x + 1, y + 1, x, y + 1);
    if (!tierra(x - 1, y)) sg.push(x, y + 1, x, y);
  }
  segsMapa.set(idx, sg); return sg;
}
/** Los signos del mapa: dibujos de 7 puntos con canto negro. '#' color, '+' luz, '.' sombra. El pie del dibujo cae en (x, y). */
const SIGNO: Record<string, [string[], string, string, string]> = {
  campamento: [['   #   ', '  #+#  ', '  #+#  ', ' ##+## ', ' #+.+# ', '##...##', '#######'], '#e8b040', '#fff0a0', '#5a3408'],
  mazmorra: [[' ##### ', '#+###+#', '##...##', '#.....#', '#.....#', '#.....#', '#.....#'], '#9a6ae0', '#d8c0ff', '#1a0c2a'],
  region: [['   #   ', '  #+#  ', ' #+++# ', '###+###', '  #+#  ', '  #+#  ', '  ###  '], '#60c048', '#c8ff90', '#1c4010'],
  casa: [['   #   ', '  ###  ', ' ##+## ', '#######', '#+#.#+#', '###.###', '###.###'], '#b08050', '#f0d0a0', '#3a2008'],
  portal: [['  ###  ', ' #+++# ', '#+.#.+#', '#+#.#+#', '#+.#.+#', ' #+++# ', '  ###  '], '#40b8f0', '#d0f8ff', '#083850'],
  viaje: [['   #   ', '  #+#  ', ' #+.+# ', '#+.#.+#', ' #+.+# ', '  #+#  ', '   #   '], '#5080f0', '#c0d8ff', '#102060'],
  cofre: [['       ', '       ', ' ##### ', '#+++++#', '##.#.##', '#.....#', '#######'], '#d09030', '#ffe080', '#4a2808'],
  altar: [['   #   ', '   #   ', ' ##+## ', '   #   ', '   #   ', '  ###  ', ' ##### '], '#d8e0f0', '#ffffff', '#506080'],
  jefe: [[' ##### ', '#+++++#', '#.#+#.#', '#+++++#', ' #+.+# ', ' #.#.# ', '  # #  '], '#e83020', '#ffb090', '#3a0400'],
  npc: [['       ', '  ###  ', ' #+++# ', ' #+++# ', '  ###  ', ' #+++# ', ' ##### '], '#a8a8e8', '#f0f0ff', '#303060'],
  oferta: [['  ###  ', '  #+#  ', '  #+#  ', '  #+#  ', '  ###  ', '  #+#  ', '  ###  '], '#f0c020', '#fff8b0', '#5a3c00'],
  entrega: [[' ####  ', '#+..+# ', '   #+# ', '  #+#  ', '  ###  ', '  #+#  ', '  ###  '], '#f0c020', '#fff8b0', '#5a3c00'],
  heroe: [['   #   ', '  #+#  ', ' #+++# ', '#+++++#', ' #+++# ', '  #+#  ', '   #   '], '#ff3828', '#ffd0c0', '#500000'],
  // las salidas por su rumbo (9 x 9, Rick, 19 nov 2026: "identificar bien los portales que suben y los que bajan"):
  // bajar = flecha abajo y escalera que baja a la derecha, en brasa; subir = flecha arriba y escalera que sube, en azul
  // frío; superficie = arco abierto con la flecha arriba, en cielo pálido; guarida = calavera sobre la escalera que baja
  bajar: [['   ###   ', '   #+#   ', '   #+#   ', ' ###+### ', '  #+++#  ', '   #+#   ', '+#  #    ', '..+#     ', '....+####'], '#f05a28', '#ffd090', '#4a1000'],
  subir: [['    #    ', '   #+#   ', '  #+++#  ', ' ###+### ', '   #+#   ', '   #+#   ', '   ### #+', '     #+..', '####+....'], '#3c98ff', '#d8f0ff', '#0c2850'],
  superficie: [['  #####  ', ' ##...## ', '##..+..##', '#..+++..#', '#.+++++.#', '#...+...#', '#...+...#', '#...+...#', '#########'], '#a8d8f0', '#ffffff', '#102838'],
  guarida: [['  #####  ', ' #+++++# ', ' #.#+#.# ', ' #+++++# ', '  #+.+#  ', '  #.#.#  ', '+#       ', '..+#     ', '....+####'], '#e02840', '#fff0e0', '#300008'],
};
/** Cifras de 3 x 5 para el nivel de la mazmorra junto al signo. */
const CIFRA: Record<string, string[]> = { 0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'], 6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '##.'] };
function cifraMapa(n: number, x: number, y: number, k: number, color: string) {
  const s = String(n), w = s.length * 4 + 1;
  const c = cacheRaster(`cifra_${s}_${color}`, () => { const r = new Uint8ClampedArray(w * 7 * 4), pon = (px: number, py: number, hex: string) => { const v = parseInt(hex.slice(1), 16), i = (py * w + px) * 4; r[i] = v >> 16; r[i + 1] = (v >> 8) & 255; r[i + 2] = v & 255; r[i + 3] = 255; };
    [...s].forEach((ch, q) => { const g = CIFRA[ch]; for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (g[yy][xx] === '#') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) pon(q * 4 + xx + 1 + dx, yy + 1 + dy, '#000000'); });
    [...s].forEach((ch, q) => { const g = CIFRA[ch]; for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (g[yy][xx] === '#') pon(q * 4 + xx + 1, yy + 1, color); });
    return { w, h: 7, data: r } as any; });
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(x), Math.round(y), w * k, 7 * k); ctx.imageSmoothingEnabled = su;
}
/** Los signos ya puestos en este cuadro: el que cae encima de otro se corre al costado, para que no se amontonen. */
let signosPuestos: [number, number][] = [];
function signoMapa(tipo: string, x: number, y: number, k = 1, suelto = false): [number, number] {
  const g = SIGNO[tipo]; if (!g) return [x, y];
  if (!suelto) {
    const paso = 10 * k;
    for (let n = 0; n < 6 && signosPuestos.some(([qx, qy]) => Math.abs(qx - x) < paso - 1 && Math.abs(qy - y) < paso - 1); n++) x += (n % 2 ? -1 : 1) * paso * (n + 1);
    signosPuestos.push([x, y]);
  }
  const n = g[0].length, w = n + 2;
  const c = cacheRaster(`signo_${tipo}`, () => { const r = new Uint8ClampedArray(w * w * 4), pon = (px: number, py: number, hex: string) => { const v = parseInt(hex.slice(1), 16), i = (py * w + px) * 4; r[i] = v >> 16; r[i + 1] = (v >> 8) & 255; r[i + 2] = v & 255; r[i + 3] = 255; };
    const [fil, col, luz, som] = g;
    for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) if (fil[yy][xx] !== ' ') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) pon(xx + 1 + dx, yy + 1 + dy, '#000000');
    for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) { const q = fil[yy][xx]; if (q !== ' ') pon(xx + 1, yy + 1, q === '+' ? luz : q === '.' ? som : col); }
    return { w, h: w, data: r } as any; });
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(x - (w / 2) * k), Math.round(y - (tipo === 'heroe' || tipo === 'viaje' || tipo === 'portal' ? w / 2 : w - 2) * k), w * k, w * k);
  ctx.imageSmoothingEnabled = su;
  return [x, y];
}
/** Las baldosas vistas del mapa (contorno y relleno), con `q` del mundo al lienzo `g`. */
function terrenoMapa(g: CanvasRenderingContext2D, z: Juego['zona'], q: (x: number, y: number) => [number, number]) {
  const M3 = (window as any).__mapa3dViejo ? null : mundo3dDe(z); if (M3) { M3.mapa.pinta(g, q); return; } // (el mundo en 3D trae su mapa pintado)
  for (let by = 0; by < z.th; by++) for (let bx = 0; bx < z.tw; bx++) {
    if (!z.explorado[by * z.tw + bx] || !z.pisos[by * z.tw + bx]) continue;
    // cavernas y mundos con costa: el contorno se traza celda por celda (sigue la forma de verdad, no la baldosa)
    if (z.hueco) {
      const sg = segmentosMapa(z, bx, by);
      g.strokeStyle = z.tipo === 'mazmorra' ? '#8a7a5a' : '#6a6a50'; g.lineWidth = 1; g.beginPath();
      for (let i = 0; i < sg.length; i += 4) { const [x1, y1] = q(sg[i], sg[i + 1]), [x2, y2] = q(sg[i + 2], sg[i + 3]); g.moveTo(x1, y1); g.lineTo(x2, y2); }
      g.stroke(); continue;
    }
    const [a, b] = q(bx * 5, by * 5), [c, d] = q(bx * 5 + 5, by * 5), [e, f] = q(bx * 5 + 5, by * 5 + 5), [gx, hh] = q(bx * 5, by * 5 + 5);
    g.strokeStyle = z.tipo === 'mazmorra' ? '#8a7a5a' : '#6a6a50'; g.lineWidth = 1;
    // borde con lo no explorado o vacío
    const vacio = (X: number, Y: number) => X < 0 || Y < 0 || X >= z.tw || Y >= z.th || !z.pisos[Y * z.tw + X];
    g.beginPath();
    if (vacio(bx, by - 1)) { g.moveTo(a, b); g.lineTo(c, d); }
    if (vacio(bx + 1, by)) { g.moveTo(c, d); g.lineTo(e, f); }
    if (vacio(bx, by + 1)) { g.moveTo(e, f); g.lineTo(gx, hh); }
    if (vacio(bx - 1, by)) { g.moveTo(gx, hh); g.lineTo(a, b); }
    g.stroke();
    g.fillStyle = 'rgba(80,70,50,0.12)'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.lineTo(gx, hh); g.closePath(); g.fill();
  }
}
let terreno: { cv: HTMLCanvasElement; clave: string; dx: number; dy: number; k: number } | null = null, terrenoZona: object | null = null;
/** Pega el terreno guardado con su origen del mundo en (bx, by) del lienzo. false si no se puede (se pinta como siempre). */
function terrenoGuardado(z: Juego['zona'], esc: number, bx: number, by: number): boolean {
  const tr = ctx.getTransform(), k = tr.a;
  if ((window as any).__sinTerreno || tr.b || tr.c || Math.abs(tr.d - k) > 1e-9 || k <= 0) return false;
  let vistos = 0; for (let i = 0; i < z.explorado.length; i++) if (z.explorado[i] && z.pisos[i]) vistos++;
  const clave = `${z.id}:${z.semilla}:${esc}:${k}:${vistos}:${z.tipo}`;
  if (!terreno || terreno.clave !== clave || terrenoZona !== z) {
    let cv = terreno?.cv;
    if (!cv) { cv = document.createElement('canvas'); cv.addEventListener('contextlost', () => { terreno = null; }); }
    const dx = Math.ceil(k * (z.H * esc * 0.5 + 3)), dy = Math.ceil(k * 3), w = Math.ceil(k * ((z.W + z.H) * esc * 0.5 + 6)), h = Math.ceil(k * ((z.W + z.H) * esc * 0.25 + 6));
    if (w * h > 16e6) return false;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    // (con el mismo alfa que en pantalla: lo encimado se compone igual, y después se pega entero)
    g.setTransform(k, 0, 0, k, dx, dy); g.globalAlpha = ctx.globalAlpha;
    terrenoMapa(g, z, (x, y) => [(x - y) * esc * 0.5, (x + y) * esc * 0.25]);
    terreno = { cv, clave, dx, dy, k }; terrenoZona = z;
  }
  const a = ctx.globalAlpha, s0 = ctx.imageSmoothingEnabled, q0 = ctx.imageSmoothingQuality;
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
  ctx.drawImage(terreno.cv, bx - terreno.dx / k, by - terreno.dy / k, terreno.cv.width / k, terreno.cv.height / k);
  ctx.globalAlpha = a; ctx.imageSmoothingEnabled = s0; ctx.imageSmoothingQuality = q0;
  return true;
}
export function dibujarMapa(j: Juego, grande: boolean) {
  const z = j.zona, h = j.heroe;
  // el grande llena la pantalla con la zona entera y se centra en ella (no en el héroe)
  // en táctil el chico es redondo, debajo de los botones de arriba (y se puede esconder)
  const mt = !grande && E.tactil ? miniTactil() : null;
  if (!grande && E.tactil && (!mt || ui.izq || ui.der)) return;
  // (tanda 2 de la revisión de Fable) en el táctil el mapa grande va sin el HUD encima y usa todo el alto (`mapaSinHud`)
  const sinHud = grande && mapaSinHud(), BH = sinHud ? 0 : BAR_H;
  const en3d = !(window as any).__mapa3dViejo && !!mundo3dDe(z), esc = grande ? Math.min((W - 80) / ((z.W + z.H) * 0.5), (H - BH - 70) / ((z.W + z.H) * 0.25)) : (mt ? (mt.r / 80) * 1.4 : 1.4) * (en3d ? 1.75 : 1); // (pintado, el mapa chico se deja ver de más cerca)
  const cx = grande ? W / 2 : mt ? mt.cx : W - 90, cy = grande ? (H - BH) / 2 + 10 : mt ? mt.cy : 80;
  const ox = grande ? z.W / 2 : h.x, oy = grande ? z.H / 2 : h.y;
  const p = (x: number, y: number): [number, number] => [cx + (x - ox - (y - oy)) * esc * 0.5, cy + (x - ox + (y - oy)) * esc * 0.25];
  // etiquetas que no se encimen ni tapen un signo: si chocan se corren arriba o abajo, y si no hay lugar no se ponen
  const puestas: [number, number, number, number][] = [];
  // (tanda 4 de la revisión de Fable: con mucha gente junta un nombre podía quedar fuera de la pantalla, porque los lugares que se probaban
  //  no miraban el borde. Ahora ningún nombre se sale: cada lugar se mete dentro de lo que se ve, se prueban anillos más lejos y, si ni así
  //  hay lugar, el nombre va una talla más chico antes de no ponerse; el título de la zona y la X quedan reservados. `__mapaBordeViejo`)
  const borde = grande && !viejo4('__mapaBordeViejo'), altoVis = sinHud ? H : H - BH;
  if (borde) { puestas.push([W / 2 - ancho(TT(z.nombre), 18) / 2 - 6, 8, ancho(TT(z.nombre), 18) + 12, 30]); if (sinHud) puestas.push([W - Math.ceil(DEDO()) - 16, 0, Math.ceil(DEDO()) + 16, Math.ceil(DEDO()) + 12]); if (leyendaPrev) puestas.push(leyendaPrev); }
  const cuentaEt = { puestas: 0, chicas: 0, sinSitio: 0, fuera: 0 };
  const etiqueta = (t: string, x: number, y: number, color: string, tam = 10, ancla?: [number, number], chica = false): void => {
    const w = ancho(t, tam) + 6;
    const sitios = borde ? SITIOS_LEJOS : etiquetasMapaNuevas() ? SITIOS_ETIQUETA : SITIOS_VIEJOS;
    for (const [k, l] of sitios) { const yy0 = y + k * (tam + 3), xx0 = x + l * (w / 2 + 12);
      // (metida dentro de lo que se ve)
      const xx = borde ? Math.max(4 + w / 2, Math.min(W - 4 - w / 2, xx0)) : xx0, yy = borde ? Math.max(4 + tam, Math.min(altoVis - 6, yy0)) : yy0;
      const r: [number, number, number, number] = [xx - w / 2, yy - tam, w, tam + 3];
      if (!puestas.some((q) => r[0] < q[0] + q[2] && r[0] + r[2] > q[0] && r[1] < q[1] + q[3] && r[1] + r[3] > q[1])) {
        cuentaEt.puestas++; if (chica) cuentaEt.chicas++; if (r[0] < 0 || r[1] < 0 || r[0] + r[2] > W || r[1] + r[3] > H) cuentaEt.fuera++;
        puestas.push(r);
        // (tanda 2) el nombre que se apartó de su signo lleva un hilo hasta él: si no, en el pueblo no se sabe de quién es
        if (ancla && (k || l) && etiquetasMapaNuevas()) {
          const ex = Math.max(r[0] + 2, Math.min(r[0] + r[2] - 2, ancla[0])), ey = ancla[1] < r[1] ? r[1] : r[1] + r[3];
          ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(ancla[0]) + 0.5, Math.round(ancla[1]) + 0.5); ctx.lineTo(Math.round(ex) + 0.5, Math.round(ey) + 0.5); ctx.stroke(); ctx.restore();
        }
        texto(t, xx, yy, { alin: 'center', tam, color }); return;
      } }
    if (borde && !chica && tam > 8) return etiqueta(t, x, y, color, tam - 2, ancla, true);
    if (borde) cuentaEt.sinSitio++;
  };
  ctx.save();
  if (mt) { ctx.beginPath(); ctx.arc(mt.cx, mt.cy, mt.r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(mt.cx - mt.r, mt.cy - mt.r, mt.r * 2, mt.r * 2); }
  else if (!grande) { ctx.beginPath(); ctx.rect(W - 180, 0, 180, 160); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(W - 180, 0, 180, 160); }
  else { ctx.fillStyle = sinHud ? 'rgba(0,0,0,0.72)' : 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, sinHud ? H : H - BAR_H + 56); }
  ctx.globalAlpha = en3d ? (grande ? 0.94 : 0.9) : grande ? 0.75 : 0.85;
  // el terreno del mapa chico se pinta una vez en un lienzo (cambia solo al explorar) y se pega corrido con el héroe:
  // antes eran dos llamadas por baldosa vista en cada cuadro (unas 300 a 600)
  if (grande || !terrenoGuardado(z, esc, cx - (ox - oy) * esc * 0.5, cy - (ox + oy) * esc * 0.25)) terrenoMapa(ctx, z, p);
  // Cada cosa con su signo (de pixel, con canto negro): antes todas las salidas eran el mismo arco ámbar y el portal al
  // campamento ni salía. Carpa dorada = al campamento, boca morada = mazmorra, flecha verde = otra región, casita =
  // casa, óvalo celeste que late = tu portal, rombo azul = piedra de viaje, cofre, altar, calavera roja = jefe.
  signosPuestos = [];
  const k = grande ? 2 : 1, visto = (cx: number, cy: number) => !!z.explorado[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)];
  const usados = new Set<string>();
  // (oleada 2: los signos se apartan primero, así ningún nombre cae encima de un cofre, una piedra o una salida)
  if (grande) for (const [x0, y0] of [...z.salidas.filter((s) => visto(s.cx, s.cy)).map((s) => [s.cx, s.cy]), ...z.marcas.filter((m) => m.tipo === 'viaje' && visto(m.cx, m.cy)).map((m) => [m.cx, m.cy]),
    ...z.objetos.filter((o) => (o.tag === 'cofre' || o.tag === 'santuario') && visto(o.cx, o.cy)).map((o) => [o.cx + 0.5, o.cy + 0.5]),
    // (tanda 2) también los signos de la gente, el héroe, el portal y el cuerpo: antes el signo de un vecino se pintaba encima del
    // nombre de otro («Piedra de vi», «Hermana Ly»). `__etiquetasMapaViejas` lo de antes.
    ...(etiquetasMapaNuevas() ? [...j.npcs.filter((n) => !(n as any).miraA || visto(n.x, n.y)).map((n) => [n.x, n.y]), [h.x, h.y], ...cadaveresEn(h.d, z.id).map(({ c }) => [c.x, c.y]),
      ...(j.portal && ((j as any).portalZona === z.id || z.tipo === 'pueblo') ? [z.tipo === 'pueblo' && z.entradas.portal ? [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1] : [j.portal.x, j.portal.y]] : [])] : [])]) { const [a, b] = p(x0, y0); puestas.push([a - 5 * k, b - 5 * k, 10 * k, 10 * k]); }
  // Las salidas van por su rumbo (bajar, subir, superficie, guarida, otra región, campamento, casa) y no por el tipo del
  // destino: antes, en una mazmorra, la escalera de subir y la de bajar eran la misma boca morada. Las que bajan o suben
  // dentro de una mazmorra de varios niveles llevan el nivel al que llevan. Solo lo ya visto: nada guía ni revela (Rick
  // quiere explorar, no que lo lleven).
  const vistas: { a: number; b: number; s: (typeof z.salidas)[number]; r: Rumbo }[] = [];
  const COL_ET: Record<Rumbo, string> = { bajar: '#ffa070', guarida: '#ff8090', subir: '#90c8ff', superficie: '#d8f0ff', region: '#a0e080', campamento: '#ffd060', casa: '#d0b090' };
  for (const s of z.salidas) {
    if (!visto(s.cx, s.cy)) continue;
    const r = rumboSalida(z.id, s.destino), [a0, b0] = p(s.cx, s.cy);
    const [a, b] = signoMapa(r, a0, b0, k); usados.add(r);
    if ((r === 'bajar' || r === 'subir' || r === 'guarida') && variosNiveles(s.destino)) cifraMapa(nivelMazmorra(s.destino), a + 5 * k, b - 6 * k, k, COL_ET[r]);
    vistas.push({ a, b, s, r });
    if (grande) etiqueta(nombreDestino(s.destino, s.nombre, IDI), a, b - 10 * k - 2, COL_ET[r], 11, [a, b - 9 * k]);
  }
  for (const m of z.marcas) if (m.tipo === 'viaje' && visto(m.cx, m.cy)) { const [a, b] = p(m.cx, m.cy); signoMapa('viaje', a, b, k); usados.add('viaje'); if (grande) etiqueta(T('Piedra de viaje', 'Travel stone'), a, b - 7 * k - 2, '#90c0ff', 10, [a, b - 6 * k]); }
  for (const o of z.objetos) { if (o.tag !== 'cofre' && o.tag !== 'santuario') continue; if (!visto(o.cx, o.cy)) continue; const [a, b] = p(o.cx + 0.5, o.cy + 0.5); if (!grande && (Math.abs(a - cx) > 84 || Math.abs(b - cy) > 76)) continue; const t = o.tag === 'cofre' ? 'cofre' : 'altar'; signoMapa(t, a, b, k); usados.add(t); }
  // Los lugares con nombre (oleada 2 de los mundos): cada claro ya pisado o visto lleva su rombo de hueso y, en el mapa
  // grande, su nombre; el hito del acto, un rombo de brasa. Solo lo explorado: nada anuncia lo que falta por encontrar.
  for (const l of z.lugares ?? []) {
    if (l.papel === 'garganta' || !visto(l.cx, l.cy)) continue;
    const [a, b] = p(l.cx, l.cy), X = Math.round(a), Y = Math.round(b), q = l.papel === 'hito' ? 3 * k : 2 * k;
    if (!grande && (Math.abs(a - cx) > 84 || Math.abs(b - cy) > 76)) continue;
    for (let i = -q - 1; i <= q + 1; i++) { ctx.fillStyle = '#000'; ctx.fillRect(X - (q + 1 - Math.abs(i)), Y + i, (q + 1 - Math.abs(i)) * 2 + 1, 1); }
    for (let i = -q; i <= q; i++) { ctx.fillStyle = l.papel === 'hito' ? '#e08840' : '#c8b890'; ctx.fillRect(X - (q - Math.abs(i)), Y + i, (q - Math.abs(i)) * 2 + 1, 1); }
    if (grande && l.nombre) etiqueta(TT(l.nombre), a, b - q - 5, '#d8c8a0', 10);
  }
  // tu portal al campamento (o, en el campamento, el de vuelta): late para que se encuentre de un vistazo
  if (j.portal && ((j as any).portalZona === z.id || z.tipo === 'pueblo')) {
    const [qx, qy] = z.tipo === 'pueblo' && z.entradas.portal ? [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1] : [j.portal.x, j.portal.y], [a, b] = p(qx, qy);
    const pul = 0.5 + 0.5 * Math.sin(j.t * 4); ctx.save(); ctx.globalAlpha = 0.35 + 0.35 * pul; ctx.strokeStyle = '#80e0ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(a, b - 3 * k, (5 + pul * 3) * k, (7 + pul * 3) * k, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    signoMapa('portal', a, b, k); usados.add('portal'); if (grande) etiqueta(z.tipo === 'pueblo' ? T('Portal de vuelta', 'Portal back') : T('Portal al campamento', 'Portal to camp'), a, b - 9 * k - 2, '#a0e8ff', 11);
  }
  for (const m of j.monstruos) {
    if (m.muerto) continue;
    if (m.def.jefe && visto(m.x, m.y)) { const [a, b] = p(m.x, m.y); signoMapa('jefe', a, b, k); usados.add('jefe'); continue; }
    if ((m.calidad >= 2 || m.dueno) && dist2(m.x, m.y, h.x, h.y) < 400) { const [a, b] = p(m.x, m.y); ctx.fillStyle = '#000'; ctx.fillRect(Math.round(a) - 2, Math.round(b) - 2, 4, 4); ctx.fillStyle = m.dueno ? '#50ff50' : '#ff5028'; ctx.fillRect(Math.round(a) - 1, Math.round(b) - 1, 2, 2); }
  }
  // tu cuerpo (Pesadilla e Infierno): una calavera de hueso donde caíste, para volver a buscarlo
  marcasCaida(h.d, z.id, p, k, grande, (a, b) => Math.abs(a - cx) <= 84 && Math.abs(b - cy) <= 76, etiqueta); // (cayó aquí: la hoja de vida)
  for (const { c } of cadaveresEn(h.d, z.id)) { const [a, b] = p(c.x, c.y); if (!grande && (Math.abs(a - cx) > 84 || Math.abs(b - cy) > 76)) continue; calaveraCuerpo(a, b, k, j.t); if (grande) etiqueta(T('Tu cuerpo', 'Your corpse'), a, b - 7 * k - 2, '#e8dcc0'); }
  for (const n of j.npcs) {
    if ((n as any).miraA && !visto(n.x, n.y)) continue; // (los de la última fogata salen cuando se los encuentra, y no reciben encargos)
    const [a, b] = p(n.x, n.y), mq = (n as any).miraA ? null : marcaNpc(n.npc, h.d);
    signoMapa(mq === '!' ? 'oferta' : mq === '?' ? 'entrega' : 'npc', a, b, k); usados.add(mq === '!' ? 'oferta' : mq === '?' ? 'entrega' : 'npc');
    if (grande) etiqueta(TT(NPCS[n.npc].nombre), a, b - 6 * k - 2, mq ? '#ffe070' : '#c0c0ff', 10, [a, b - 5 * k]);
  }
  ctx.globalAlpha = 1;
  { const [hx, hy] = p(h.x, h.y), pul = 0.5 + 0.5 * Math.sin(j.t * 5); ctx.save(); ctx.globalAlpha = 0.5 * (1 - pul); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx, hy, (4 + pul * 5) * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); signoMapa('heroe', hx, hy, k, true); }
  // en el mapa grande, la leyenda de lo que hay a la vista
  if (grande) {
    const orden = ['heroe', 'campamento', 'portal', 'viaje', 'bajar', 'subir', 'superficie', 'guarida', 'region', 'casa', 'oferta', 'entrega', 'npc', 'cofre', 'altar', 'jefe'].filter((t) => t === 'heroe' || usados.has(t));
    const NOM: Record<string, [string, string]> = { heroe: ['Tú', 'You'], campamento: ['Al campamento', 'To camp'], portal: ['Tu portal', 'Your portal'], viaje: ['Piedra de viaje', 'Travel stone'], bajar: ['Bajar (y su nivel)', 'Down (and its level)'], subir: ['Subir (y su nivel)', 'Up (and its level)'], superficie: ['Salir a la superficie', 'Out to the surface'], guarida: ['Bajar a la guarida de un jefe', 'Down to a boss lair'], region: ['Otra región', 'Another region'], casa: ['Casa', 'House'], oferta: ['Misión nueva', 'New quest'], entrega: ['Entregar misión', 'Turn in quest'], npc: ['Gente', 'People'], cofre: ['Cofre', 'Chest'], altar: ['Altar', 'Shrine'], jefe: ['Jefe', 'Boss'] };
    // cada salida ya vista con su rumbo y su destino
    const sal = vistas.map((v) => ({ v, t: aun3d(v.s) ?? `${verboRumbo(v.r, IDI)} ${nombreDestino(v.s.destino, v.s.nombre, IDI)}` }));
    let lw = 170; for (const t of orden) lw = Math.max(lw, ancho(TT(NOM[t]), 11) + 42); for (const q of sal) lw = Math.max(lw, ancho(q.t, 11) + 42);
    lw = Math.min(lw, 300);
    // (a la derecha y arriba: abajo a la izquierda la tapaban los mensajes)
    const fil = 22, lx = W - lw - 6, alto = orden.length * fil + 14 + (sal.length ? 22 + sal.length * fil : 0), ly = sinHud ? Math.max(56, Math.ceil(DEDO()) + 12) : 56; // (con la X del táctil, debajo de ella)
    puestas.push([lx - 10, ly, lw, alto]); leyendaPrev = [lx - 10, ly, lw, alto];
    ctx.fillStyle = 'rgba(10,8,7,0.82)'; ctx.fillRect(lx - 10, ly, lw, alto); ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(lx - 10.5, ly - 0.5, lw + 1, alto + 1); ctx.strokeStyle = '#7a6236'; ctx.strokeRect(lx - 7.5, ly + 2.5, lw - 5, alto - 5);
    orden.forEach((t, i) => { signoMapa(t, lx + 8, ly + 22 + i * fil, 2, true); texto(TT(NOM[t]), lx + 26, ly + 20 + i * fil, { tam: 11, color: '#d8c8a0' }); });
    if (sal.length) {
      let yy = ly + 20 + orden.length * fil + 4;
      ctx.fillStyle = '#7a6236'; ctx.fillRect(lx - 2, yy - 6, lw - 22, 1);
      texto(T('Salidas', 'Exits'), lx - 2, yy + 8, { tam: 11, color: '#c0a060' }); yy += 26;
      for (const { v, t } of sal) {
        signoMapa(v.r, lx + 8, yy + 2, 2, true);
        texto(t, lx + 26, yy, { tam: 11, color: COL_ET[v.r], max: lw - 40 });
        yy += fil;
      }
    }
  }
  ctx.restore();
  // la pista de cada salida al pasar el ratón (mapa grande y minimapa de PC)
  const pista = () => { if (!E.tactil || grande) for (const v of vistas) {
    if (Math.abs(E.x - v.a) > 6 * k || E.y < v.b - 10 * k || E.y > v.b + 3 * k) continue;
    if (!grande && (E.x < W - 180 || E.y > 160)) continue;
    const l: [string, string][] = [[aun3d(v.s) ?? `${verboRumbo(v.r, IDI)} ${nombreDestino(v.s.destino, v.s.nombre, IDI)}`, COL_ET[v.r]]];
    tooltip(l, v.a, v.b - 10 * k); break;
  } };
  if (mt && hudPintado()) aroMinimapa(mt.cx, mt.cy, mt.r);
  else if (mt) { ctx.strokeStyle = '#a08050'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mt.cx, mt.cy, mt.r, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; }
  else if (!grande && hudPintado()) marcoMinimapa(W - 184, 2, 180, 160, TT(z.nombre));
  else if (!grande) {
    // el minimapa lleva el canto de hierro de los paneles (solo el canto: el centro queda libre para el mapa) y el
    // nombre de la zona en una plaquita abajo. Antes era un recuadro de una línea
    const mx = W - 184, mw = 184, mh = 166, c = cacheRaster(`marco_${mw}_${mh}`, () => marcoForjado(mw, mh));
    ctx.save(); ctx.beginPath(); ctx.rect(mx, 0, mw, mh); ctx.rect(mx + 7, 7, mw - 14, mh - 14); ctx.clip('evenodd');
    const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, mx, 0); ctx.imageSmoothingEnabled = su; ctx.restore();
    const nm = TT(z.nombre), nw = Math.min(170, ancho(nm, 10) + 16);
    ctx.fillStyle = 'rgba(10,8,7,0.82)'; ctx.fillRect(Math.round(W - 92 - nw / 2), 143, nw, 14); ctx.strokeStyle = '#7a6236'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(W - 92 - nw / 2) + 0.5, 143.5, nw - 1, 13);
    texto(nm, W - 92, 154, { alin: 'center', tam: 10, color: '#d8b870', max: 166 });
  }
  else texto(TT(z.nombre), W / 2, 30, { alin: 'center', tam: 18, color: '#c0a060', fuente: TITULO });
  if (sinHud) cerrarMapaTactil();
  pista();
  if (grande) { (window as any).__mapaEtiquetas = cuentaEt; rectsMapa = puestas.slice(); }
}
/** (tanda 4) Lo que ocupa el mapa grande de este cuadro (los nombres, el título y la X): los letreros de las salidas lo esquivan. */
export let rectsMapa: [number, number, number, number][] = [];
let leyendaPrev: [number, number, number, number] | null = null;
const SITIOS_VIEJOS = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [3, 0]];
// (tanda 2) más lugares donde probar antes de dejar un nombre afuera: en el pueblo la gente está apretada
const SITIOS_LEJOS: number[][] = []; // (tanda 4) los de siempre y anillos más lejos, hasta 4 renglones y 4 anchos
const SITIOS_ETIQUETA = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1], [-2, 0], [2, 0], [-2, -1], [-2, 1], [2, -1], [2, 1], [3, 0], [-3, 0]];
{ const ya = new Set(SITIOS_ETIQUETA.map((q) => q.join(','))); SITIOS_LEJOS.push(...SITIOS_ETIQUETA);
  const mas: number[][] = []; for (let k = -4; k <= 4; k++) for (let l = -4; l <= 4; l++) if (!ya.has(k + ',' + l)) mas.push([k, l]);
  mas.sort((a, b) => Math.hypot(a[0] * 1.6, a[1]) - Math.hypot(b[0] * 1.6, b[1])); SITIOS_LEJOS.push(...mas); }
/**
 * (tanda 2 de la revisión de Fable) El mapa grande del táctil no lleva el HUD encima (main.ts no lo dibuja mientras está abierto): se
 * cierra con su X forjada de 44 pt arriba a la derecha o con un toque en cualquier parte (ese toque no hace caminar).
 */
function cerrarMapaTactil() {
  const l = Math.max(44, Math.ceil(DEDO())), bx = W - l - 6, by = 4, enc = dentro(bx, by, l, l);
  const bt = cacheRaster(`btn_cerrar_23_${enc ? 'e' : 'n'}`, () => botonForjado('cerrar', 23, 23, enc ? 'encima' : 'normal', 'laton'));
  { const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(bt, bx, by, l, l); ctx.imageSmoothingEnabled = su; }
  ((window as any).__toquesMapa = [{ id: 'cerrar_mapa', r: [bx, by, l, l] }]);
  ui.sobreUI = true;
  if (E.clicIzq) { E.clicIzq = false; ui.mapa = false; (ui as any).guardaToque = performance.now() + 350; Sonido.efecto('click'); }
}
const dist2 = (a: number, b: number, c: number, d: number) => (a - c) ** 2 + (b - d) ** 2;
void entero; void BASES; void CASILLAS;

/** Cambia entre agresivo y pasivo (se guarda en el héroe) y avisa. */
export function cambiarAgresivo(j: Juego) {
  const d = j.heroe.d as any; d.agresivo = !d.agresivo;
  msg(j, d.agresivo ? ['Agresivo: atacas solo a lo que entra en tu alcance.', 'Aggressive: you attack whatever comes in reach.'] : ['Pasivo: no atacas sin una orden.', 'Passive: you do not attack without an order.'], d.agresivo ? '#ff8060' : '#a0a0b0');
  Sonido.efecto('click');
}

// (objetos de Diablo 2) lo que la interfaz de los objetos nuevos necesita de acá
registrarUI({ ui, rejilla: rejillaObjetos, origen: () => origenPanel });
(window as any).__abrirTienda = (tipo: 'herrero' | 'curandera' | 'vidente') => { const j = (window as any).__juego?.(); if (j) abrirTienda(j, tipo); };
(window as any).__rumbo = () => { const j = (window as any).__juego?.(); return j ? rumboMision(j) : null; }; // (las pruebas: a dónde manda el rastreador)
(window as any).__hablarCon = (id: string) => { const j = (window as any).__juego?.(); if (j) hablarCon(j, id); };
void lineasD2;
/** Lo de siempre, para que el inventario nuevo (mundo3d/inventario3d.ts) haga exactamente lo mismo: las cuentas, las reglas de cada clic y los botones de la ficha. */
export const logicaInv = { rejillaObjetos, clicEquipo, equiparRapido, casillaPara, ordenarBolsa, armarFicha, ranuraCasa, ponerThor, panelThor, comparacion, lineaCantidad, lugarBolsa, lugarEn, gemaDe, precioCompra, precioVenta, precioApuesta, comprar, venderMano, costoReparar, repararTodo, /** dibuja (o solo hace) algo de siempre con su esquina en (x, y) y a la escala `k` */ conOrigen: (x: number, y: number, k: number, f: () => void) => { const ex = E.x, ey = E.y; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); E.x = (ex - x) / k; E.y = (ey - y) / k; origenPanel = [x, y, k]; try { f(); } finally { ctx.restore(); E.x = ex; E.y = ey; origenPanel = [0, 0, 1]; } }, /** a qué escala se levanta lo que va en el dedo */ escalaMano: (k: number) => { escMovil = k; } };
/** Lo mismo para las habilidades nuevas (mundo3d/habilidades3d.ts): aprender, poner y las cuentas de cada poder, las de siempre. */
export const logicaHab = { aprender, ponerEnPoder, ponerAtajo, valoresHab, lineasHab, TIPO_HAB, SIN_NUMERO, posArbol };
/** Lo que se puede contestar ahora, en el mismo orden y con lo mismo que hace cada botón del panel de siempre, y de qué es cada cosa (un encargo, su oficio, irse): para la charla en 3D (mundo3d/charla3d.ts). */
export interface Respuesta { s: string; fn: () => void; clase: 'charla' | 'mision' | 'firma' | 'decide' | 'oficio' | 'vuelve' | 'adios'; oficio?: string; apagada?: boolean }
function respuestas(j: Juego): { nombre: string; mision: string | null; vino: string | null; lista: Respuesta[] } | null {
  const n = NPCS[ui.npc ?? '']; if (!n) { ui.izq = null; return null; } const d = j.heroe.d, u = ui as any, eleccion = MISIONES.find((m) => m.id === u.eleccion && m.eleccion), oferta = MISIONES.find((m) => m.id === u.oferta), L: { s: string; f: () => void; color?: string }[] = [], op = (s: string, f: () => void, color?: string) => { L.push({ s, f, color }); }, vino = u.vino === n.id, merc = n.id === 'hald' && u.mercMenu;
  if (eleccion?.eleccion && !vino && !merc) { if (n.id === 'hald') menuMerc(j, n, op); eleccion.eleccion.opciones.forEach((o, i) => op(TT(o.texto), () => entregar(j, eleccion, i), 'decide')); } else opcionesDialogo(j, n, d, 0, 0, op, undefined, oferta);
  const d2 = new Map(opcionesD2(j, n.id).map((q) => [q.txt, /favor/i.test(q.txt) ? 'favor' : 'saber'])), hp = new Set(opcionesHeroePropio(j, n.id).map((q) => q.txt)), of: string[] = [], me: string[] = []; oficiosDialogo(j, n, (s) => of.push(s)); if (n.id === 'hald') { const m0 = u.mercMenu; menuMerc(j, n, (s) => me.push(s)); u.mercMenu = m0; } const act = activaDe(n.id, d), es = (s: string, es: string, en: string) => s === T(es, en);
  const lista = L.map(({ s, f, color }): Respuesta => { const r: Respuesta = { s, fn: f, clase: 'charla' }; if (color === 'decide') r.clase = 'decide'; else if (es(s, 'Adiós', 'Farewell')) r.clase = 'adios'; else if (es(s, 'Aceptar el encargo', 'Accept the task')) r.clase = 'firma'; else if (es(s, 'Ahora no', 'Not now') || es(s, 'Volver', 'Back') || es(s, 'Hablar de otra cosa', 'Talk of something else')) r.clase = 'vuelve'; else if (of.includes(s)) { r.clase = 'oficio'; r.oficio = n.oficio; } else if (d2.has(s)) { r.clase = 'oficio'; r.oficio = d2.get(s); } else if (hp.has(s)) { r.clase = 'oficio'; r.oficio = 'olvido'; } else if (me.includes(s)) { r.clase = 'oficio'; r.oficio = 'merc'; } else if (es(s, 'Misiones', 'Quests') || (act && s.includes(TT(act.nombre)))) r.clase = 'mision'; r.apagada = color === '#8a7a60'; return r; });
  const v = vino ? vieneDe(n.id) : null; return { nombre: TT(n.nombre), mision: eleccion || oferta ? TT((eleccion ?? oferta)!.nombre) : null, vino: v ? `${T('Va contigo', 'With you')}: ${TT(v.que)}` : null, lista };
}
/** Lo de la charla, el viaje y las misiones para los paneles en 3D. */
/** Los encargos de un acto, en su orden (la historia primero), y cómo está cada uno: lo mismo que dice el panel de siempre. */
function encargosDe(j: Juego, acto: number): { m: Mision; e: number; estado: string; eligio: string | null; sigue: boolean; puede: boolean }[] { const d = j.heroe.d, si = misionSeguida(d); return MISIONES.filter((m) => m.acto === acto && !ocultaMision(d, m.id)).sort((a, b) => Number(!!a.lateral) - Number(!!b.lateral)).map((m) => { const e = d.misiones[m.id] ?? 0, quien = TT(NPCS[quienDa(m, d)]?.nombre ?? ['', '']), el = eleccionDe(d, m.id); return { m, e, estado: e === 3 ? T('Terminada', 'Completed') : e === 2 ? `${T('Vuelve con', 'Return to')} ${quien}` : e === 1 ? objetivoTxt(m, d) : `${T('Habla con', 'Speak with')} ${quien}`, eligio: e === 3 && el !== undefined && m.eleccion ? TT(m.eleccion.opciones[el].texto) : null, sigue: si?.id === m.id, puede: puedeSeguir(d, m) }; }); }
const actosDeEncargos = (d: DatosHeroe) => Math.max(d.acto, ...MISIONES.filter((m) => (d.misiones[m.id] ?? 0) > 0).map((m) => m.acto));
export const logicaCharla = { respuestas, cerrar: cerrarPaneles, objetivoTxt, rumboMision, encargosDe, actosDeEncargos };
