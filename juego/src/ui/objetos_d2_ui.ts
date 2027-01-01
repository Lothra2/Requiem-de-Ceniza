// La interfaz de los objetos de Diablo 2 (29 nov 2026): identificar (pergamino, tomo y el sabio), el momento en que el nombre
// aparece, el Relicario de Santa Oria (su panel, la rejilla y la fundición), los favores de los herreros, la mira de los frascos,
// los renglones de la ficha y los íconos de pixel. juego_ui.ts la llama en pocos sitios (ganchos chicos) y le pasa lo suyo con
// `registrarUI` (la rejilla de objetos, el estado de la interfaz y dónde está el panel), así este módulo no importa juego_ui.
import { ctx, E, W, H } from '../nucleo/lienzo';
import { texto, T, TT, IDI, marco, titulo, boton, dentro, envolver, icono, tooltip, TITULO, DEDO, desc3D } from './comun';
import { pintarObjeto } from './oleo_objetos';
import { CELDA_INV } from '../../../src/engine/gotico/hud';
import { Sonido } from '../audio/sonido';
import { msg, recalc, type Juego } from '../juego/mundo';
import { meterEnBolsa, libre, type EnBolsa, type DatosHeroe } from '../juego/heroe';
import { colorObj, baseDe, type Objeto } from '../juego/objetos';
import type { Premio } from '../mundo/actos';
import { MISIONES } from '../mundo/actos';
import { NPCS } from '../datos/npcs';
import { sinIdentificar, identificar, nombreVisto, lineasSinId, precioVisto } from '../juego/identificar';
import {
  esTomo, esPergaminoId, esRelicario, esLanzable, esEspecial, fuenteIdentificar, gastarIdentificar, cargarTomo, transmutar, crearRelicario,
  RECETAS, RELICARIO_W, RELICARIO_H, SABIO, favoresDe, sirveFavor, hacerFavor, TOPE_TOMO, relicarioViejo, favoresViejos, type Favor,
} from '../juego/objetos_d2';
import { apuntar, abrirHerida, mira, blancoFrasco, tirarMira, guardarMira } from '../juego/objetos_d2_mundo';
import { aPantUI } from '../render/escena';
import { pintarIconoD2, idIconoD2 } from './iconos_d2';

// ------------------------------------------------------------------ lo que juego_ui.ts le pasa
interface UIx { ui: any; rejilla: (j: Juego, todos: EnBolsa[], x: number, y: number, cw: number, ch: number, t: number, tipo: 'bolsa' | 'cofre' | 'tienda', bb?: number) => void; origen: () => [number, number, number] }
let X: UIx | null = null;
export function registrarUI(x: UIx) { X = x; }
const ui = () => X!.ui;
/** De lo local del panel (lo que se dibuja dentro de `dibujarPanel`) a la pantalla. */
const aPantalla = (x: number, y: number, w: number, h: number): [number, number, number, number] => { const [ox, oy, k] = X!.origen(); return [ox + x * k, oy + y * k, w * k, h * k]; };

// ------------------------------------------------------------------ íconos de pixel
const iconos = new Map<string, HTMLCanvasElement>();
/** Los que guardan algo vivo: su aura (ui/oleo_objetos.ts) late del color de lo que llevan adentro. */
const LATE: Record<string, string> = { relicario_oria: 'fuego', trofeo_ceniza_pozo: 'fuego', trofeo_sombra_rey: 'sombra', cirio_abad: 'sagrado' };
/** El ícono de pixel de los objetos nuevos (relicario, trofeos, frascos que se tiran). false si no le toca. */
export function iconoD2(o: Objeto, x: number, y: number, w: number, h: number, t = 0): boolean {
  const id = idIconoD2(o); if (!id) return false;
  // (24 dic 2026) pintados al óleo, como los demás: los frascos con la pintura de su poción, y los que guardan algo vivo respiran
  if (pintarObjeto(id.startsWith('frasco_') ? desc3D(o) : { pieza: 'propio', variante: id, encanto: LATE[id] }, x, y, w, h)) return true;
  const s = Math.max(8, Math.floor(Math.min(w, h) - 2)), f = Math.floor(t * 6) % 8, k = `${id}|${s}|${f}`;
  let c = iconos.get(k);
  if (!c) {
    const px = pintarIconoD2(id, s, f); if (!px) return false;
    c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(px), s, s), 0, 0);
    iconos.set(k, c); if (iconos.size > 200) iconos.delete(iconos.keys().next().value!);
  }
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(x + (w - s) / 2), Math.round(y + (h - s) / 2));
  ctx.imageSmoothingEnabled = su;
  return true;
}
/** Un "?" de pixel (5 x 7) con canto oscuro: la marca de lo no identificado en la casilla y en el lugar de la flecha de mejora. */
const SIGNO_Q = ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'];
export function signoInterrogacion(x: number, y: number, k = 1, color = '#ff5a40') {
  for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (SIGNO_Q[j][i] === '#') { ctx.fillStyle = '#120806'; ctx.fillRect(x + (i - 0.5) * k, y + (j - 0.5) * k, k * 2, k * 2); }
  for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (SIGNO_Q[j][i] === '#') { ctx.fillStyle = j < 2 ? '#ffc090' : color; ctx.fillRect(x + i * k, y + j * k, k, k); }
}
/** Lo que va encima de cada casilla de una rejilla: el ícono propio, el "?", las cargas del tomo y las llaves apiladas. */
export function encimaRejilla(j: Juego, lista: EnBolsa[], x: number, y: number, C: number, t: number, conIcono: boolean) {
  const id = modoId();
  for (const b of lista) {
    const ox = x + b.x * C + 1, oy = y + b.y * C + 1, w = b.o.w * C - 2, hh = b.o.h * C - 2;
    if (conIcono && idIconoD2(b.o)) { ctx.fillStyle = '#0e0b09'; ctx.fillRect(ox, oy, w, hh); ctx.fillStyle = colorObj(b.o) + '24'; ctx.fillRect(ox, oy, w, hh); iconoD2(b.o, ox, oy, w, hh, t); }
    if (sinIdentificar(b.o)) {
      // en modo identificar lo que se puede identificar late en oro
      if (id) { const a = 0.25 + 0.2 * Math.sin(t * 6); ctx.strokeStyle = `rgba(255,214,120,${0.5 + a})`; ctx.lineWidth = 1.5; ctx.strokeRect(ox + 0.5, oy + 0.5, w - 1, hh - 1); ctx.fillStyle = `rgba(255,200,90,${a * 0.35})`; ctx.fillRect(ox, oy, w, hh); }
      signoInterrogacion(ox + w - 7, oy + 2, 1);
    }
    if (esTomo(b.o)) texto(String(b.o.cargas ?? 0), ox + w - 2, oy + hh - 2, { tam: 10, alin: 'right', color: (b.o.cargas ?? 0) > 0 ? '#ffe8b0' : '#ff7060' });
    if (b.o.tipo === 'llave' && (b.o.cantidad ?? 1) > 1) texto(String(b.o.cantidad), ox + w - 2, oy + hh - 2, { tam: 11, alin: 'right', color: '#ffffff' });
  }
  void j;
}

// ------------------------------------------------------------------ la ficha
/** Los renglones de la ficha de lo nuevo (null: que siga la ficha de siempre). */
export function lineasD2(o: Objeto, h?: { nivel: number; fue: number; des: number }): [string, string][] | null {
  if (sinIdentificar(o)) return lineasSinId(o, IDI, colorObj(o), h);
  const lore = (l?: [string, string]) => (l ? envolver(TT(l), 260, 12).map((q) => [q, '#b09060'] as [string, string]) : []);
  if (esRelicario(o)) {
    const n = (o.contenido ?? []).length;
    return [[TT(o.nombre), colorObj(o)], [T('Clic derecho: abrirlo y fundir lo que tiene adentro', 'Right click: open it and melt what is inside'), '#e0c080'], ...(n ? [[T(`Guarda ${n} cosa${n > 1 ? 's' : ''}`, `Holds ${n} thing${n > 1 ? 's' : ''}`), '#a09070'] as [string, string]] : []), ...lore(o.lore)];
  }
  if (o.tipo === 'trofeo') return [[TT(o.nombre), colorObj(o)], [T('Trofeo de un guardián', 'A guardian\'s trophy'), '#c8a050'], [T('Algo se funde con esto en el relicario', 'Something melts with this in the reliquary'), '#a09070'], ...lore(o.lore)];
  if (o.tipo === 'llave') return [[TT(o.nombre), colorObj(o)], [T('Abre un cofre noble o escondido, y se gasta', 'Opens a noble or hidden chest, and is used up'), '#e8e0d0'], ...((o.cantidad ?? 1) > 1 ? [[`${T('Cantidad', 'Quantity')}: ${o.cantidad}`, '#e0d0a0'] as [string, string]] : [])];
  if (esTomo(o)) return [[TT(o.nombre), colorObj(o)], [`${T('Cargas', 'Charges')}: ${o.cargas ?? 0} ${T('de', 'of')} ${TOPE_TOMO}`, '#e8e0d0'], [T('Clic derecho y luego clic en un objeto: identificarlo', 'Right click, then click an item: identify it'), '#a0a0a0'], [T('Suelta pergaminos de identificar encima para cargarlo', 'Drop scrolls of identify on it to recharge it'), '#a0a0a0']];
  if (esPergaminoId(o)) return [[TT(o.nombre), colorObj(o)], [T('Clic derecho y luego clic en un objeto: identificarlo', 'Right click, then click an item: identify it'), '#a0a0a0']];
  if (esEspecial(o)) {
    const D: Record<string, [string, string]> = {
      antidoto: ['Cura el veneno y da resistencia al veneno un rato', 'Cures poison and grants poison resistance for a while'],
      deshielo: ['Saca el frío y da resistencia al frío un rato', 'Removes chill and grants cold resistance for a while'],
      aguante: ['Devuelve el aliento a las piernas', 'Gives breath back to your legs'],
      fuego: ['Se tira: revienta en fuego y deja el piso ardiendo', 'Thrown: bursts into fire and leaves the ground burning'],
      veneno: ['Se tira: revienta en una nube de veneno', 'Thrown: bursts into a cloud of poison'],
    };
    return [[TT(o.nombre), colorObj(o)], [TT(D[o.pocion!]), '#e8e0d0'], [esLanzable(o) ? T('Clic derecho: apuntar y tirarlo. En el cinturón, su tecla lo tira al cursor', 'Right click: aim and throw it. On the belt, its key throws it at the cursor') : T('Clic derecho o 1-4 para beber', 'Right click or 1-4 to drink'), '#a0a0a0']];
  }
  return null;
}

// ------------------------------------------------------------------ identificar
let fuenteId: EnBolsa | null = null;
/** Si se está identificando (después del clic derecho en el pergamino o el tomo). */
export const modoId = () => !!fuenteId;
export const cancelarId = () => { fuenteId = null; };
interface Momento { x: number; y: number; w: number; h: number; t0: number; nombre: string; color: string; grande: boolean }
const momentos: Momento[] = [];
/** Identifica un objeto con el destello, el sonido y el nombre que aparece. `r`: dónde está en pantalla. */
export function identificarConMomento(j: Juego, o: Objeto, r: [number, number, number, number] | null) {
  if (!identificar(o)) return;
  const grande = o.rareza === 'unico' || o.rareza === 'legendario' || o.rareza === 'conjunto';
  Sonido.efecto('identificar' as any);
  if (grande) setTimeout(() => Sonido.efecto(o.rareza === 'legendario' ? 'objeto_unico' : 'objeto_raro'), 260);
  if (r) momentos.push({ x: r[0], y: r[1], w: r[2], h: r[3], t0: performance.now(), nombre: TT(o.nombre), color: colorObj(o), grande });
  msg(j, [`${T('Identificado', 'Identified')}: ${o.nombre[0]}`, `Identified: ${o.nombre[1]}`], colorObj(o));
  recalc(j);
  (window as any).__identificados = ((window as any).__identificados ?? 0) + 1;
}
/**
 * (30 nov 2026) Identificar desde la ficha del táctil: el objeto sin identificar trae su propio botón si hay tomo con cargas o
 * pergamino en la bolsa (antes había que tocar el tomo, «Identificar» y después el objeto). `r`: dónde mostrar el momento.
 */
export function puedeIdentificarYa(j: Juego, o: Objeto) { return sinIdentificar(o) && !!fuenteIdentificar(j.heroe.d) && !(window as any).__fichaIdVieja; }
export function identificarYa(j: Juego, o: Objeto, r: [number, number, number, number] | null) {
  const d = j.heroe.d, f = fuenteIdentificar(d);
  if (!f || !gastarIdentificar(d, f)) { Sonido.efecto('negado'); return; }
  identificarConMomento(j, o, r);
}
/** Clic izquierdo sobre una casilla de la bolsa con el modo identificar puesto. true si lo atendió. */
export function clicIzqBolsaD2(j: Juego, b: EnBolsa, rLocal: [number, number, number, number]): boolean {
  if (!fuenteId) return false;
  const d = j.heroe.d;
  if (!sinIdentificar(b.o)) { Sonido.efecto('negado'); msg(j, ['Eso ya se sabe lo que es.', 'That is already known.'], '#a09070'); fuenteId = null; return true; }
  const f = d.bolsa.includes(fuenteId) ? fuenteId : fuenteIdentificar(d);
  fuenteId = null;
  if (!f || !gastarIdentificar(d, f)) { Sonido.efecto('negado'); return true; }
  identificarConMomento(j, b.o, aPantalla(...rLocal));
  return true;
}
/** Lo mismo sobre una casilla del equipo. */
export function clicEquipoD2(j: Juego, o: Objeto | undefined, rLocal: [number, number, number, number]): boolean {
  if (!fuenteId) return false;
  if (!o || !sinIdentificar(o)) { fuenteId = null; return !!o; }
  const d = j.heroe.d, f = d.bolsa.includes(fuenteId) ? fuenteId : fuenteIdentificar(d);
  fuenteId = null;
  if (!f || !gastarIdentificar(d, f)) { Sonido.efecto('negado'); return true; }
  identificarConMomento(j, o, aPantalla(...rLocal));
  return true;
}
/** El sabio del campamento identifica todo lo que llevas, gratis. */
function identificarTodo(j: Juego) {
  const d = j.heroe.d, lista = [...d.bolsa.map((e) => e.o), ...Object.values(d.equipo)].filter((o): o is Objeto => !!o && sinIdentificar(o));
  if (!lista.length) return;
  lista.forEach((o, i) => setTimeout(() => identificarConMomento(j, o, null), i * 140));
  // el momento va sobre el panel del diálogo, con los nombres en fila
  const [ox, oy, k] = X!.origen(); void ox; void oy; void k;
  lista.slice(0, 6).forEach((o, i) => momentos.push({ x: W / 2 - 90, y: H * 0.28 + i * 26, w: 180, h: 22, t0: performance.now() + i * 140, nombre: TT(o.nombre), color: colorObj(o), grande: o.rareza !== 'raro' }));
}

// ------------------------------------------------------------------ clic derecho en la bolsa
/** Clic derecho sobre algo de la bolsa: lo nuevo (identificar, el relicario, los frascos, mover al relicario). true si lo atendió. */
export function clicDerBolsaD2(j: Juego, b: EnBolsa, todos: EnBolsa[]): boolean {
  const U = ui(), d = j.heroe.d, o = b.o;
  // con el relicario abierto, a la rejilla del relicario (como el baúl)
  if (U.izq === 'relicario' && relAbierto) {
    if (esRelicario(o)) { Sonido.efecto('negado'); return true; }
    if (animRel) return true;
    const p = lugarRel(o); if (!p) { Sonido.efecto('negado'); msg(j, ['No cabe en el relicario.', 'It does not fit in the reliquary.'], '#ff8060'); return true; }
    todos.splice(todos.indexOf(b), 1); relAbierto.contenido!.push({ o, x: p[0], y: p[1] }); Sonido.efecto('objeto_cae', { vol: 0.4 }); return true;
  }
  if (esTomo(o) || esPergaminoId(o)) {
    if (esTomo(o) && (o.cargas ?? 0) <= 0) { Sonido.efecto('negado'); msg(j, ['El tomo está vacío. Suéltale pergaminos de identificar encima.', 'The tome is empty. Drop scrolls of identify on it.'], '#ff8060'); return true; }
    if (![...d.bolsa.map((e) => e.o), ...Object.values(d.equipo)].some((q) => q && sinIdentificar(q))) { msg(j, ['No llevas nada sin identificar.', 'You carry nothing unidentified.'], '#a09070'); return true; }
    fuenteId = b; Sonido.efecto('libro_pagina' as any, { vol: 0.6 });
    return true;
  }
  if (esRelicario(o)) { abrirRelicario(o); return true; }
  if (esLanzable(o)) {
    apuntar(o, () => { const e = d.bolsa.find((q) => q.o === o); if (!e) return; if ((o.cantidad ?? 1) > 1) o.cantidad = (o.cantidad ?? 1) - 1; else d.bolsa.splice(d.bolsa.indexOf(e), 1); });
    U.izq = null; U.der = null; Sonido.efecto('click');
    return true;
  }
  if (o.tipo === 'llave') { msg(j, ['Se usa sola al abrir un cofre noble o escondido.', 'It is used on its own when you open a noble or hidden chest.'], '#a09070'); return true; }
  if (o.tipo === 'trofeo') { msg(j, ['Pesa más de lo que debería. Quizás el relicario sepa qué hacer con esto.', 'It weighs more than it should. Perhaps the reliquary knows what to do with it.'], '#a09070'); return true; }
  return false;
}
/** Lo que está en la mano se suelta sobre algo de la bolsa: un pergamino de identificar sobre el tomo lo carga. true si lo atendió. */
export function soltarSobreD2(bajo: EnBolsa, mano: Objeto): boolean {
  if (esTomo(bajo.o) && esPergaminoId(mano)) {
    if (!cargarTomo(bajo.o, mano)) { Sonido.efecto('negado'); return true; }
    ui().mano = null; Sonido.efecto('libro_pagina' as any, { vol: 0.5 }); return true;
  }
  return false;
}

// ------------------------------------------------------------------ el relicario
let relAbierto: Objeto | null = null;
let animRel: { t0: number; ok: boolean; antes: { o: Objeto; x: number; y: number }[]; luego: { o: Objeto; x: number; y: number }[] | null; herida: boolean } | null = null;
/** El último resultado de fundir (las pruebas lo leen). */
let ultimoFundido: any = null;
export function abrirRelicario(o: Objeto) { const U = ui(); o.contenido ??= []; relAbierto = o; U.izq = 'relicario'; U.der = 'inv'; Sonido.efecto('abrir'); }
export const relicarioAbierto = () => relAbierto;
function lugarRel(o: Objeto, lista = relAbierto?.contenido ?? []): [number, number] | null {
  for (let y = 0; y <= RELICARIO_H - o.h; y++) for (let x = 0; x <= RELICARIO_W - o.w; x++) if (libre(lista as EnBolsa[], x, y, o.w, o.h)) return [x, y];
  return null;
}
/** Funde lo que hay adentro. Devuelve el resultado (para las pruebas). */
export function fundir(j: Juego): any {
  const rel = relAbierto; if (!rel || animRel) return null;
  const dentro0 = (rel.contenido ?? []).map((e) => e.o);
  const r = transmutar(dentro0, { nivel: j.heroe.d.nivel, pueblo: j.zona.tipo === 'pueblo', refugio: j.zona.id === 'a1_refugio' });
  ultimoFundido = { ok: r.ok, receta: r.receta, msg: r.msg?.[0], sale: (r.sale ?? []).map((o) => ({ base: o.base, tipo: o.tipo, rareza: o.rareza, nombre: o.nombre[0], huecos: o.huecos, forja: o.forja })) };
  if (!r.ok) {
    animRel = { t0: performance.now(), ok: false, antes: [], luego: null, herida: false };
    Sonido.efecto('negado'); if (r.msg) msg(j, r.msg, '#d8a070');
    return ultimoFundido;
  }
  const antes = (rel.contenido ?? []).slice(), luego: { o: Objeto; x: number; y: number }[] = [];
  for (const o of r.sale ?? []) { const p = lugarRel(o, luego); if (p) luego.push({ o, x: p[0], y: p[1] }); else if (!meterEnBolsa(j.heroe.d, o)) j.suelo.push({ o, oro: 0, x: j.heroe.x + 1, y: j.heroe.y + 1, t: 0, id: Date.now() }); }
  rel.contenido = luego.length ? [] : [];
  animRel = { t0: performance.now(), ok: true, antes, luego, herida: !!r.herida };
  Sonido.efecto('transmutar' as any);
  (window as any).__fundidos = ((window as any).__fundidos ?? 0) + 1;
  return ultimoFundido;
}
const FUSION = 0.7; // segundos que tarda en fundirse antes de que salga lo nuevo
function pasoAnim(j: Juego) {
  const a = animRel; if (!a || !relAbierto) return;
  const s = (window as any).__animFijo ?? (performance.now() - a.t0) / 1000;
  if (a.ok && a.luego && s >= FUSION) {
    relAbierto.contenido = a.luego; const nom = a.luego.map((e) => TT(e.o.nombre)).join(', ');
    if (a.herida) { relAbierto.contenido = []; ui().izq = null; ui().der = null; abrirHerida(j); }
    else if (nom) msg(j, [`${T('Del relicario sale', 'Out of the reliquary comes')}: ${nom}`, `Out of the reliquary comes: ${nom}`], '#ffc070');
    a.luego = null; recalc(j);
  }
  if (s > (a.ok ? FUSION + 0.9 : 0.35) && (window as any).__animFijo === undefined) animRel = null;
}
/** (mundo3d/relicario3d.ts) lo de adentro del relicario, para el panel nuevo. */
export const logicaRel = { FUSION, paso: pasoAnim, anim: () => animRel, abierto: () => relAbierto, olvida: () => { relAbierto = null; } };
/** El panel del relicario: la rejilla de 3 x 4 en su arqueta, el botón de fundir y las recetas que se saben. */
export function panelRelicario(j: Juego, x: number, y: number, t: number) {
  const U = ui();
  if (!relAbierto || !j.heroe.d.bolsa.some((e) => e.o === relAbierto)) { relAbierto = null; U.izq = null; return; }
  pasoAnim(j);
  const C = CELDA_INV, gw = RELICARIO_W * C, gh = RELICARIO_H * C, a = animRel, s = a ? (window as any).__animFijo ?? (performance.now() - a.t0) / 1000 : 9;
  const sacude = a && !a.ok ? Math.round(Math.sin(s * 60) * 4 * (1 - s / 0.35)) : 0;
  marco(x, y, 320, 432); titulo(T('Relicario de Santa Oria', 'Reliquary of Santa Oria'), x, y, 320);
  envolver(T('Lo que se le mete adentro, sale fundido.', 'Whatever is put inside comes out melted.'), 280, 11).forEach((l, i) => texto(l, x + 160, y + 52 + i * 13, { alin: 'center', tam: 11, color: '#a09070' }));
  const gx = Math.round(x + 160 - gw / 2) + sacude, gy = y + 110;
  // la arqueta: plata oscura con filete de oro, un techo a dos aguas y la brasa que respira detrás de la rejilla
  const calor = a && a.ok ? Math.max(0, 1 - Math.abs(s - FUSION) / 0.7) : 0.15 + 0.08 * Math.sin(t * 2);
  ctx.save();
  ctx.fillStyle = '#20232a'; ctx.fillRect(gx - 14, gy - 10, gw + 28, gh + 22);
  // pilastras de plata con su luz a la izquierda, la base con patas de oro y las ventanitas de la brasa a los costados
  for (const px of [gx - 14, gx + gw + 8]) { ctx.fillStyle = '#4a5260'; ctx.fillRect(px, gy - 10, 6, gh + 22); ctx.fillStyle = '#8a96a8'; ctx.fillRect(px, gy - 10, 1, gh + 22); ctx.fillStyle = '#14161c'; ctx.fillRect(px + 5, gy - 10, 1, gh + 22); }
  ctx.fillStyle = '#c8962e'; for (const px of [gx - 18, gx + gw + 10]) ctx.fillRect(px, gy + gh + 13, 8, 6);
  ctx.fillStyle = '#6a4a14'; for (const px of [gx - 18, gx + gw + 10]) ctx.fillRect(px, gy + gh + 18, 8, 1);
  ctx.beginPath(); ctx.moveTo(gx - 20, gy - 10); ctx.lineTo(gx + gw + 20, gy - 10); ctx.lineTo(gx + gw / 2 + 26, gy - 40); ctx.lineTo(gx + gw / 2 - 26, gy - 40); ctx.closePath(); ctx.fillStyle = '#3a404c'; ctx.fill();
  ctx.fillStyle = '#c8962e'; ctx.fillRect(gx - 20, gy - 12, gw + 40, 3); ctx.fillRect(gx - 16, gy + gh + 10, gw + 32, 3); ctx.fillRect(gx + gw / 2 - 1, gy - 52, 3, 12); ctx.fillRect(gx + gw / 2 - 5, gy - 48, 11, 3);
  ctx.fillStyle = '#d02030'; ctx.fillRect(gx + gw / 2 - 2, gy - 28, 5, 5);
  const g = ctx.createRadialGradient(gx + gw / 2, gy + gh / 2, 4, gx + gw / 2, gy + gh / 2, gh * 0.9);
  g.addColorStop(0, `rgba(255,150,50,${0.55 * calor})`); g.addColorStop(1, 'rgba(120,20,10,0)');
  ctx.fillStyle = g; ctx.fillRect(gx - 14, gy - 10, gw + 28, gh + 22);
  ctx.restore();
  if (a && a.ok && s < FUSION) {
    // lo de adentro se funde: cada cosa se achica hacia el medio y se enciende
    ctx.fillStyle = '#0a0806'; ctx.fillRect(gx, gy, gw, gh);
    const k = s / FUSION, cx = gx + gw / 2, cy = gy + gh / 2;
    for (const e of a.antes) {
      const ox = gx + e.x * C, oy = gy + e.y * C, w = e.o.w * C, hh = e.o.h * C, mx = ox + w / 2 + (cx - ox - w / 2) * k * k, my = oy + hh / 2 + (cy - oy - hh / 2) * k * k, sc = 1 - k * 0.85;
      ctx.save(); ctx.globalAlpha = 1 - k * 0.6; icono(e.o, mx - (w * sc) / 2, my - (hh * sc) / 2, w * sc, hh * sc, t); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,${Math.round(140 - k * 80)},40,${k * 0.8})`; ctx.fillRect(mx - (w * sc) / 2, my - (hh * sc) / 2, w * sc, hh * sc); ctx.restore();
    }
    for (let i = 0; i < 18; i++) { const an = i * 2.4 + s * 9, r = (1 - k) * gh * 0.6 + 4; ctx.fillStyle = i % 3 ? '#ffb040' : '#fff0b0'; ctx.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r * 0.8), 2, 2); }
  } else {
    X!.rejilla(j, relAbierto.contenido as EnBolsa[], gx, gy, RELICARIO_W, RELICARIO_H, t, 'cofre');
    encimaRejilla(j, relAbierto.contenido as EnBolsa[], gx, gy, C, t, false);
    // el relicario no se mete en sí mismo
    if (U.mano && esRelicario(U.mano) && dentro(gx, gy, gw, gh) && E.clicIzq) { E.clicIzq = false; Sonido.efecto('negado'); }
  }
  if (a && a.ok && s >= FUSION && s < FUSION + 0.9) {
    // el fogonazo y las chispas de lo que sale
    const k = (s - FUSION) / 0.9;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(gx + gw / 2, gy + gh / 2, 2, gx + gw / 2, gy + gh / 2, gh * 0.75);
    fg.addColorStop(0, `rgba(255,236,180,${(1 - k) * 0.9})`); fg.addColorStop(0.45, `rgba(255,150,60,${(1 - k) * 0.45})`); fg.addColorStop(1, 'rgba(120,30,10,0)');
    ctx.fillStyle = fg; ctx.fillRect(gx - 14, gy - 10, gw + 28, gh + 22);
    for (let i = 0; i < 24; i++) { const an = i * 0.9, r = k * gh * 0.8; ctx.fillStyle = i % 2 ? '#ffd070' : '#ff7030'; ctx.fillRect(Math.round(gx + gw / 2 + Math.cos(an) * r), Math.round(gy + gh / 2 + Math.sin(an) * r * 0.7 - k * 10), 2, 2); }
    ctx.restore();
  }
  // fundir
  const by = gy + gh + 22;
  if (boton(T('Fundir', 'Transmute'), x + 160 - 70, by, 140, 30, { tam: 14, gotico: true, tono: 'brasa', activo: !a && (relAbierto.contenido ?? []).length > 0 })) { E.clicIzq = false; fundir(j); }
  // las recetas: el nombre en dos columnas; encima, lo que piden
  const ry = by + 44; texto(T('Lo que se sabe fundir', 'What is known to melt'), x + 160, ry, { alin: 'center', tam: 12, color: '#c8a050', fuente: TITULO });
  let pista: Receta2 | null = null;
  RECETAS.forEach((rc, i) => {
    const col = i % 2, fila = Math.floor(i / 2), tx = x + 22 + col * 142, ty = ry + 18 + fila * 17;
    const enc = dentro(tx - 2, ty - 12, 140, 16);
    texto(TT(rc.nombre), tx, ty, { tam: 11, color: enc ? '#ffe0a0' : rc.id.startsWith('forja') ? '#e09060' : rc.id === 'sueno' ? '#ff6060' : '#d0c0a0', max: 136 });
    if (enc) pista = rc;
  });
  if (pista) { const p = pista as Receta2; tooltip([[TT(p.nombre), '#ffd890'], ...envolver(TT(p.que), 250, 13).map((l) => [l, '#e8d8b0'] as [string, string])], E.x, E.y - 6); }
}
type Receta2 = (typeof RECETAS)[number];

// ------------------------------------------------------------------ favores y premios
let favorAbierto: { tipo: Favor; npc: string } | null = null;
/** Los premios nuevos de una misión. `npc`: quien la entrega (el favor se le cobra a él). */
export function premioD2(j: Juego, p: Premio, npc: string) {
  const d = j.heroe.d;
  if (p.relicario && !relicarioViejo()) darRelicario(j, ['El relicario de Santa Oria queda contigo. La cajita sigue tibia, y lo que se le mete adentro sale fundido: así partieron la brasa los primeros hermanos.', 'The reliquary of Santa Oria stays with you. The little box is still warm, and whatever is put inside comes out melted: that is how the first brothers broke the ember.']);
  for (const t of ['huecos', 'forjar'] as Favor[]) if (p[t] && !favoresViejos()) {
    favoresDe(d).push({ tipo: t, npc });
    const n = NPCS[npc]?.nombre ?? ['', ''];
    msg(j, t === 'huecos' ? [`${n[0]} te debe un favor: abrirle huecos a una pieza tuya. Háblale cuando la elijas.`, `${n[1]} owes you a favor: opening sockets in one of your pieces. Speak to them when you choose it.`] : [`${n[0]} te debe un favor: forjar una pieza común y volverla rara. Háblale cuando la elijas.`, `${n[1]} owes you a favor: forging a plain piece into a rare one. Speak to them when you choose it.`], '#ffc070');
  }
}
function tieneRelicario(d: DatosHeroe) { return d.bolsa.some((e) => esRelicario(e.o)) || Object.values(d.equipo).some((o) => esRelicario(o)); }
function darRelicario(j: Juego, txt: [string, string]) {
  const d = j.heroe.d; if (tieneRelicario(d)) return;
  const o = crearRelicario();
  if (!meterEnBolsa(d, o)) j.suelo.push({ o, oro: 0, x: j.heroe.x - 1, y: j.heroe.y + 1, t: 0, id: Date.now() + 3 });
  (d as any).relicarioDado = 1;
  msg(j, txt, '#ffc070'); Sonido.efecto('objeto_unico');
}
/** Al hablar con alguien: Tomás devuelve el relicario a quien ya hizo su encargo antes de que existiera (o lo perdió). */
export function alHablarD2(j: Juego, npc: string) {
  const d = j.heroe.d;
  if (npc === 'tomas' && !relicarioViejo() && (d.misiones.m1_reliquia ?? 0) >= 3 && !tieneRelicario(d) && !(ui().cofre as EnBolsa[]).some((e) => esRelicario(e.o)))
    darRelicario(j, ['Tomás te alcanza la cajita del dedo de la santa. Ahora está vacía y tibia. Te la pone en las manos y cierra tus dedos encima: es tuya.', 'Tomas hands you the box that held the saint\'s finger. Now it is empty and warm. He puts it in your hands and closes your fingers over it: it is yours.']);
}
/** Lo que se agrega al diálogo de cada uno: el sabio identifica, el herrero cobra su favor. */
export function opcionesD2(j: Juego, npc: string): { txt: string; fn: () => void; color?: string }[] {
  const d = j.heroe.d, out: { txt: string; fn: () => void; color?: string }[] = [];
  if (SABIO[d.acto] === npc && !(globalThis as any).__sinIdViejo) {
    const n = [...d.bolsa.map((e) => e.o), ...Object.values(d.equipo)].filter((o) => o && sinIdentificar(o)).length;
    if (n) out.push({ txt: T(`Identificar lo que llevo (${n})`, `Identify what I carry (${n})`), fn: () => { identificarTodo(j); ui().dialogoTexto = TT(FRASE_SABIO[npc] ?? FRASE_SABIO.odran); }, color: '#ffd080' });
  }
  for (const f of favoresDe(d)) if (f.npc === npc && !favoresViejos())
    out.push({ txt: f.tipo === 'huecos' ? T('Que me abras huecos (el favor)', 'Open sockets for me (the favor)') : T('Que me forjes una pieza (el favor)', 'Forge a piece for me (the favor)'), fn: () => { favorAbierto = { ...f }; ui().izq = 'favor'; ui().der = 'inv'; }, color: '#ffc070' });
  return out;
}
const FRASE_SABIO: Record<string, [string, string]> = {
  odran: ['Odrán pone cada pieza a la luz del fuego, le pasa el pulgar y te dice lo que es. «No es magia. Es haber visto mucho.»', 'Odran holds each piece to the firelight, runs his thumb over it and tells you what it is. "It is not magic. It is having seen a lot."'],
  cartografo: ['El cartógrafo toca cada pieza como toca sus mapas: despacio, de memoria. «Este hierro tiene un nombre. Te lo digo.»', 'The cartographer touches each piece the way he touches his maps: slowly, from memory. "This iron has a name. I will tell you."'],
  ixel: ['El hermano Ixel reza sobre cada pieza y lo que dice cambia a mitad de la oración. «Ya está. Ahora sabes lo que llevas.»', 'Brother Ixel prays over each piece, and what he says changes halfway through the prayer. "There. Now you know what you carry."'],
  hakon: ['El viejo Hakon muerde el metal, lo huele y se ríe. «Esto lo forjó alguien que sabía. Mira.»', 'Old Hakon bites the metal, smells it and laughs. "Someone who knew forged this. Look."'],
  sor_salitre: ['Sor Salitre moja cada pieza en agua de mar y lee lo que la sal escribe encima.', 'Sister Brine dips each piece in seawater and reads what the salt writes on it.'],
  mira: ['Mira pone cada pieza bajo una estrella que solo ella ve y te dice su nombre verdadero.', 'Mira holds each piece under a star only she can see and tells you its true name.'],
};
/** El panel del favor: lo que sirve de la bolsa, en una rejilla; clic, se confirma y el herrero lo hace. */
export function panelFavor(j: Juego, x: number, y: number, t: number) {
  const U = ui(), d = j.heroe.d, f = favorAbierto;
  if (!f || !favoresDe(d).some((q) => q.npc === f.npc && q.tipo === f.tipo)) { favorAbierto = null; U.izq = null; return; }
  const n = NPCS[f.npc]?.nombre ?? ['', ''];
  marco(x, y, 320, 432); titulo(f.tipo === 'huecos' ? T('Abrir huecos', 'Open sockets') : T('Forjar', 'Forge'), x, y, 320);
  envolver(f.tipo === 'huecos' ? T(`${n[0]} le abre a una pieza todos los huecos que admite su base. Solo una: elige bien.`, `${n[1]} opens in one piece every socket its base allows. Only one: choose well.`) : T(`${n[0]} toma una pieza común y la vuelve rara, de su misma base y nivel. Solo una: elige bien.`, `${n[1]} takes a plain piece and makes it rare, same base and level. Only one: choose well.`), 280, 12).forEach((l, i) => texto(l, x + 160, y + 56 + i * 15, { alin: 'center', tam: 12, color: '#d8c8a0' }));
  // (lo de la bolsa y también lo puesto: con el hacha común en la mano decía «no llevas ninguna pieza común», 30 nov 2026;
  //  `__favorSoloBolsa` vuelve a solo la bolsa)
  const puestas = (globalThis as any).__favorSoloBolsa ? [] : Object.entries(d.equipo).filter(([, o]) => o).map(([k, o]) => ({ o: o as Objeto, x: -1, y: -1, b: 0, eq: k } as EnBolsa & { eq: string }));
  const lista = [...d.bolsa, ...puestas].filter((e) => sirveFavor(f.tipo, e.o));
  if (!lista.length) { envolver(f.tipo === 'huecos' ? T('No llevas nada que se deje abrir, ni en la bolsa ni puesto: una pieza común o mágica sin huecos, de una base que los admita.', 'You carry nothing that can be opened, in your bag or worn: a plain or magic piece without sockets, of a base that allows them.') : T('No llevas ninguna pieza común (blanca) de equipo, ni en la bolsa ni puesta.', 'You carry no plain (white) piece of equipment, in your bag or worn.'), 260, 12).forEach((l, i) => texto(l, x + 160, y + 150 + i * 16, { alin: 'center', tam: 12, color: '#ff9070' })); return; }
  const C = 46, cols = 6;
  lista.slice(0, 30).forEach((e, i) => {
    const cx = x + 22 + (i % cols) * (C + 0), cy = y + 112 + Math.floor(i / cols) * (C + 0);
    ctx.fillStyle = '#0c0a08'; ctx.fillRect(cx, cy, C - 3, C - 3); ctx.strokeStyle = '#3a3026'; ctx.strokeRect(cx + 0.5, cy + 0.5, C - 4, C - 4);
    icono(e.o, cx + 2, cy + 2, C - 7, C - 7, t);
    if ((e as any).eq) texto(T('puesto', 'worn'), cx + (C - 3) / 2, cy + C - 7, { alin: 'center', tam: 9, color: '#c8b888' });
    { const m = ctx.getTransform(), X = cx + C / 2, Y = cy + C / 2; ((window as any).__favorCasillas ??= [])[i] = [m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, e.o.uid]; } // (pruebas: en puntos del lienzo)
    if (dentro(cx, cy, C - 3, C - 3)) {
      ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 2; ctx.strokeRect(cx + 1, cy + 1, C - 5, C - 5); ctx.lineWidth = 1;
      U.encima = { o: e.o, x: cx + C / 2, y: cy, comparar: false };
      if (E.clicIzq) {
        E.clicIzq = false;
        U.confirmar = { txt: f.tipo === 'huecos' ? T(`¿Abrirle huecos a ${TT(nombreVisto(e.o))}?`, `Open sockets in ${TT(nombreVisto(e.o))}?`) : T(`¿Forjar ${TT(nombreVisto(e.o))}? Se vuelve raro.`, `Forge ${TT(nombreVisto(e.o))}? It becomes rare.`),
          si: () => cobrarFavor(j, f, e) };
      }
    }
  });
}
/** Cobra el favor sobre esa casilla de la bolsa (lo llama la confirmación y las pruebas). */
export function cobrarFavor(j: Juego, f: { tipo: Favor; npc: string }, e: EnBolsa): boolean {
  const d = j.heroe.d, fs = favoresDe(d), i = fs.findIndex((q) => q.npc === f.npc && q.tipo === f.tipo);
  if (i < 0) return false;
  const n = hacerFavor(f.tipo, e.o); if (!n) { Sonido.efecto('negado'); return false; }
  if (n !== e.o) { e.o = n; const eq = (e as any).eq as string | undefined; if (eq) (d.equipo as any)[eq] = n; } // (el nivel se queda: es la misma pieza; lo puesto se cambia en su casilla)
  fs.splice(i, 1);
  Sonido.efecto(f.tipo === 'huecos' ? 'reparar' : 'transmutar' as any);
  msg(j, f.tipo === 'huecos' ? [`${e.o.nombre[0]}: ${e.o.huecos} hueco${e.o.huecos > 1 ? 's' : ''}.`, `${e.o.nombre[1]}: ${e.o.huecos} socket${e.o.huecos > 1 ? 's' : ''}.`] : [`Forjado: ${e.o.nombre[0]}.`, `Forged: ${e.o.nombre[1]}.`], '#ffc070');
  favorAbierto = null; ui().izq = 'dialogo';
  recalc(j);
  return true;
}

// ------------------------------------------------------------------ encima de todo
/** Lo que se dibuja después de los paneles: los momentos de identificar, el cursor de identificar y la mira del frasco. */
export function dibujarD2(j: Juego, t: number) {
  const ahora = performance.now();
  // Esc o cerrar el inventario cancela el modo identificar
  if (fuenteId && (ui().der !== 'inv' || E.clicDer && !ui().encima)) fuenteId = null;
  for (let i = momentos.length - 1; i >= 0; i--) {
    // (`__momentoFijo`: las pruebas congelan el momento en ese segundo; la captura en la nube tarda más que el momento)
    const m = momentos[i], s0 = (ahora - m.t0) / 1000, s = (window as any).__momentoFijo ?? s0; if (s0 < 0) continue;
    const D = m.grande ? 2.2 : 1.6; if (s > D && (window as any).__momentoFijo === undefined) { momentos.splice(i, 1); continue; }
    ctx.save();
    // el destello: la casilla se enciende al blanco y se apaga, con un aro que se abre y rayos de pixel
    const k = Math.max(0, 1 - s / 0.45), cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,236,190,${0.9 * k})`; ctx.fillRect(m.x, m.y, m.w, m.h);
    const r = 6 + s * 60; ctx.strokeStyle = m.color; ctx.globalAlpha = Math.max(0, 1 - s / 0.8); ctx.lineWidth = 2; ctx.strokeRect(cx - r, cy - r * 0.7, r * 2, r * 1.4);
    ctx.globalAlpha = 1;
    for (let q = 0; q < (m.grande ? 16 : 10); q++) { const an = q * (Math.PI * 2 / (m.grande ? 16 : 10)) + 0.3, rr = 8 + s * (m.grande ? 120 : 80), a = Math.max(0, 1 - s / 0.9); ctx.fillStyle = q % 2 ? `rgba(255,220,140,${a})` : `rgba(255,255,255,${a})`; ctx.fillRect(Math.round(cx + Math.cos(an) * rr), Math.round(cy + Math.sin(an) * rr * 0.75), 2, 2); }
    ctx.globalCompositeOperation = 'source-over';
    // el nombre que sube y se queda un rato
    const ny = m.y - 6 - Math.min(1, s / 0.35) * 16, al = s < 0.15 ? s / 0.15 : Math.max(0, Math.min(1, (D - s) / 0.5));
    ctx.globalAlpha = al; texto(m.nombre, cx, ny, { alin: 'center', tam: m.grande ? 17 : 14, color: m.color, fuente: TITULO, negrita: true }); ctx.globalAlpha = 1;
    ctx.restore();
  }
  // el cursor de identificar: una lupa de pixel junto al puntero
  if (fuenteId) {
    const x = E.x + 22, y = E.y - 18;
    ctx.save(); ctx.fillStyle = '#100c08'; ctx.fillRect(x - 1, y - 1, 12, 12); ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 4, y + 4, 3.6, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#ffd070'; ctx.fillRect(x + 7, y + 7, 3, 3); ctx.fillRect(x + 9, y + 9, 2, 2); ctx.restore();
    texto(T('Elige qué identificar', 'Choose what to identify'), E.x + 36, E.y - 8, { tam: 11, color: '#ffd070' });
  }
  // la mira del frasco
  if (mira.o) {
    // (30 nov 2026) en el táctil no hay cursor: la mira se planta sobre el enemigo más cercano (o adelante) y abajo van
    // «Tirar» (ahí) y «Guardar»; tocar el suelo o a otro enemigo lo tira donde se tocó. `__tiroTactilViejo` lo de antes.
    const tact = E.tactil && !(window as any).__tiroTactilViejo, bl = tact ? blancoFrasco(j) : null;
    const [px, py] = bl ? aPantUI(bl[0], bl[1]) : [E.x, E.y];
    const x = Math.round(px), y = Math.round(py), p = 0.5 + 0.5 * Math.sin(t * 8), c = mira.o.pocion === 'fuego' ? '#ff8a30' : '#80e040';
    ctx.save(); ctx.strokeStyle = c; ctx.globalAlpha = 0.6 + 0.4 * p; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 14 + p * 3, 8 + p * 2, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = c; for (const [dx, dy] of [[-20, 0], [20, 0], [0, -12], [0, 12]]) ctx.fillRect(x + dx - 1, y + dy - 1, 3, 3); ctx.restore();
    if (!tact) texto(T('Clic: tirar · Esc: guardar', 'Click: throw · Esc: put away'), x, y + 28, { tam: 11, alin: 'center', color: c });
    else {
      // a la izquierda, a media altura (entre la misión y la casa de la vida, lejos de los botones de arriba y del cinturón):
      // el letrero y «Tirar» y «Guardar» uno debajo del otro
      const m = DEDO(), bw = Math.max(m * 2.6, 120), gap = m * 0.25, x0 = Math.round(Math.max(m * 1.15, 50)), tam = Math.max(12, Math.round(m * 0.3));
      const ls = envolver(T('Toca el suelo o un enemigo para tirarlo', 'Tap the ground or a foe to throw it'), bw + 20, tam), lh = tam * 1.25;
      const y0 = Math.round(H * 0.34), by = Math.round(y0 + ls.length * lh + 10);
      ctx.save(); ctx.fillStyle = 'rgba(8,6,4,0.78)'; ctx.fillRect(x0 - 8, y0 - tam - 4, bw + 36, ls.length * lh + 10); ctx.restore();
      ls.forEach((l, i) => texto(l, x0, y0 + i * lh, { tam, color: c }));
      if (boton(T('Tirar', 'Throw'), x0, by, bw, m, { tam, gotico: true, tono: 'brasa', id: 'mira_tirar' })) { E.clicIzq = false; ui().sobreUI = true; tirarMira(j, bl!); }
      else if (boton(T('Guardar', 'Put away'), x0, by + m + gap, bw, m, { tam, gotico: true, id: 'mira_guardar' })) { E.clicIzq = false; ui().sobreUI = true; guardarMira(); }
      if (dentro(x0, by, bw, m * 2 + gap)) ui().sobreUI = true;
    }
  }
}

// ------------------------------------------------------------------ tienda
/** Lo que se paga al vender (sin identificar, poco más que la base). */
export const precioVentaD2 = (o: Objeto) => precioVisto(o);
/** Lo que no se vende: el relicario. */
export const noSeVende = (o: Objeto) => esRelicario(o);

// ------------------------------------------------------------------ ganchos para las pruebas
(window as any).__d2 = {
  fundir: () => { const j = (window as any).__juego?.(); return j ? fundir(j) : null; },
  ultimo: () => ultimoFundido, abrirRelicario: (o: Objeto) => abrirRelicario(o), relicario: () => relAbierto,
  modoId: () => modoId(), cobrar: (f: any, e: EnBolsa) => { const j = (window as any).__juego?.(); return j ? cobrarFavor(j, f, e) : false; },
  opciones: (npc: string) => { const j = (window as any).__juego?.(); return j ? opcionesD2(j, npc).map((o) => o.txt) : []; },
  opcion: (npc: string, i: number) => { const j = (window as any).__juego?.(); const o = j && opcionesD2(j, npc)[i]; if (o) o.fn(); return !!o; },
  premio: (p: Premio, npc: string) => { const j = (window as any).__juego?.(); if (j) premioD2(j, p, npc); },
  hablar: (npc: string) => { const j = (window as any).__juego?.(); if (j) alHablarD2(j, npc); },
  momentos: () => momentos.length, momentosLista: () => momentos.map((m) => ({ ...m, ahora: performance.now() })), MISIONES: () => MISIONES.filter((m) => m.id.startsWith('m1o_') || m.id.startsWith('m2o_')).map((m) => m.id), baseDe,
};
