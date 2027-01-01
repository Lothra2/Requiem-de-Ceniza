// Lo del héroe propio dentro del juego (30 nov 2026): el reinicio de puntos con la curandera (o con el Cirio del Primer Abad
// y la Lágrima del Olvido), la hoja de vida (panel que se abre desde la ficha del personaje), las marcas de "cayó aquí" en
// el mapa y el aviso del título nuevo. Los archivos grandes solo llaman a estas funciones (una línea cada uno).
import { ctx, E } from '../nucleo/lienzo';
import { T, TT, IDI, texto, marco, titulo, boton, envolver, dentro } from './comun';
import { textoGotico } from './texto_gotico';
import { Sonido } from '../audio/sonido';
import { NPCS } from '../datos/npcs';
import { nombreClaseDe } from '../datos/clases';
import { MONSTRUOS } from '../datos/monstruos';
import { ZONAS } from '../mundo/actos';
import { COLOR_RAREZA } from '../juego/objetos';
import { SABIO } from '../juego/objetos_d2';
import { msg, type Juego } from '../juego/mundo';
import type { DatosHeroe } from '../juego/heroe';
import { reiniciarPuntos, reinicioGratis, gastarGratis, cuentaReinicio, hayQueReiniciar, reinicioViejo, esCirio } from '../juego/reinicio';
import { tituloDe, tituloNuevo, notarTitulo } from '../juego/titulos';
import { hojaDe, quienMas, pisarZona, rangoObjeto, type CaidaHeroe } from '../juego/hoja';
import { ui } from './juego_ui';

const U = () => ui as any;
const DIF: [string, string][] = [['Normal', 'Normal'], ['Pesadilla', 'Nightmare'], ['Infierno', 'Hell']];

// ------------------------------------------------------------------ el reinicio de la curandera
/** Lo que dice cada una al desatar lo aprendido. */
const FRASE_REINICIO: Record<string, [string, string]> = {
  lys: ['Lys te pone dos dedos en la frente y reza bajito. «Lo que aprendiste a golpes se va como se va la fiebre: sudando. Las manos te quedan; lo demás lo vuelves a ganar.»', 'Lys sets two fingers on your brow and prays under her breath. "What you learned by blows leaves the way a fever leaves: sweating. You keep your hands; the rest you earn again."'],
  nahla: ['Nahla te da a beber algo amargo y no te dice qué es. «Mañana tus manos no se van a acordar de nada. Tú sí. Eso es lo bueno.»', 'Nahla gives you something bitter to drink and will not say what it is. "Tomorrow your hands will remember nothing. You will. That is the good part."'],
  tlalli: ['Tlalli quema unas hojas y te sopla el humo en la cara. «La selva olvida todos los días y vuelve a crecer. Haz lo mismo.»', 'Tlalli burns a few leaves and blows the smoke in your face. "The jungle forgets every day and grows back. Do the same."'],
  vigdis: ['Vigdis te sienta junto al fuego y te frota las manos con nieve hasta que no las sientes. «En el norte se olvida así. Duele, y después se aprende mejor.»', 'Vigdis sits you by the fire and rubs your hands with snow until you cannot feel them. "In the north this is how we forget. It hurts, and afterwards you learn better."'],
  odran: ['Odrán pasa una raya sobre una página de su libro. «La tacho. La mano sigue sabiendo escribir: escribe otra cosa.»', 'Odran draws a line through a page of his book. "I strike it out. The hand still knows how to write: write something else."'],
  sor_salitre: ['Sor Salitre te lava las manos con agua de mar. «La sal limpia las heridas. Y lo demás también.»', 'Sister Brine washes your hands with seawater. "Salt cleans the wounds. And the rest too."'],
  mira: ['Mira te tapa los ojos con la mano. «Las estrellas cambian de sitio todas las noches y nadie les reclama. Cámbiate tú.»', 'Mira covers your eyes with her hand. "The stars change places every night and no one blames them. Change yourself."'],
};
const FRASE_GENERICA: [string, string] = ['Te desata lo aprendido. Los puntos vuelven a tus manos.', 'What you learned comes undone. The points return to your hands.'];
/** ¿Este PNJ hace el reinicio? La curandera del campamento; donde no hay curandera, el sabio del acto (el que identifica). */
export function haceReinicio(j: Juego, npc: string): boolean {
  if (reinicioViejo()) return false;
  if (NPCS[npc]?.oficio === 'curandera') return true;
  const hayCurandera = j.npcs.some((n) => NPCS[n.npc]?.oficio === 'curandera');
  return !hayCurandera && SABIO[j.heroe.d.acto] === npc;
}
/** Las opciones del diálogo (las pone panelDialogo de juego_ui.ts). */
export function opcionesHeroePropio(j: Juego, npc: string): { txt: string; fn: () => void; color?: string }[] {
  if (!haceReinicio(j, npc)) return [];
  const d = j.heroe.d, dif = TT(DIF[d.dificultad ?? 0]);
  if (!reinicioGratis(d)) return [{ txt: T('Olvidar lo aprendido (ya lo usé)', 'Unlearn (already used)'), color: '#8a7a60', fn: () => { U().dialogoTexto = T(`Ya te desaté una vez en ${dif}. Otra vez no se puede sin pagar. Dicen que en el Relicario de Santa Oria se funde un cirio que hace lo mismo.`, `I already undid you once in ${dif}. Not again without a price. They say the Reliquary of Santa Oria melts a taper that does the same.`); } }];
  return [{ txt: T('Olvidar lo aprendido (gratis)', 'Unlearn everything (free)'), color: '#c8a0ff', fn: () => pedirReinicio(j, npc) }];
}
function pedirReinicio(j: Juego, npc: string) {
  const d = j.heroe.d;
  if (!hayQueReiniciar(d)) { U().dialogoTexto = T('No tienes nada que olvidar todavía. Vuelve cuando hayas repartido algo.', 'You have nothing to forget yet. Come back when you have spent something.'); return; }
  const c = cuentaReinicio(d);
  U().confirmar = { txt: T(`¿Olvidar todo lo aprendido? Vuelven ${c.atrib} puntos de atributo y ${c.hab} de habilidad. Es el único gratis de ${TT(DIF[d.dificultad ?? 0])}.`, `Forget everything you learned? ${c.atrib} attribute points and ${c.hab} skill points return. It is the only free one in ${TT(DIF[d.dificultad ?? 0])}.`),
    si: () => { gastarGratis(d); hacer(j); U().dialogoTexto = TT(FRASE_REINICIO[npc] ?? FRASE_GENERICA); } };
}
function hacer(j: Juego) {
  const c = reiniciarPuntos(j);
  Sonido.efecto('mision');
  msg(j, [`Olvidas lo aprendido. Tienes ${c.atrib} puntos de atributo y ${c.hab} de habilidad para repartir.`, `You forget what you learned. You have ${c.atrib} attribute points and ${c.hab} skill points to spend.`], '#c8a0ff');
}
/** Usar la Lágrima del Olvido o el Cirio del Primer Abad (clic derecho o «Usar»): pide confirmación y se gasta al decir sí. */
export function usarOlvido(j: Juego, o: { base: string; nombre: [string, string] }, quitar: () => void) {
  const d = j.heroe.d;
  if (!hayQueReiniciar(d)) { msg(j, ['No tengo nada que olvidar todavía.', 'I have nothing to forget yet.'], '#c8a060'); Sonido.efecto('negado'); return; }
  const c = cuentaReinicio(d);
  U().confirmar = { txt: T(`¿${esCirio(o) ? 'Encender' : 'Beber'} ${o.nombre[0]}? Vuelven ${c.atrib} puntos de atributo y ${c.hab} de habilidad.`, `${esCirio(o) ? 'Light' : 'Drink'} ${o.nombre[1]}? ${c.atrib} attribute points and ${c.hab} skill points return.`),
    si: () => { quitar(); hacer(j); if (esCirio(o)) { Sonido.efecto('campana', { vol: 0.5 }); msg(j, ['El cirio arde una sola vez y se apaga solo. Huele a la capilla de Santa Oria.', 'The taper burns once and goes out by itself. It smells of the chapel of Santa Oria.'], '#e8c070'); } } };
}

// ------------------------------------------------------------------ al entrar a una zona y al vencer a un jefe
export function hojaEntrar(j: Juego) { pisarZona(j.heroe.d, j.zona.id, Object.keys(ZONAS).length + 4); notarTitulo(j.heroe.d); }
export function avisoTitulo(j: Juego) {
  const t = tituloNuevo(j.heroe.d); if (!t) return;
  msg(j, [`Ganas un título: ${t.n[0]}. ${t.por[0]}`, `You earn a title: ${t.n[1]}. ${t.por[1]}`], '#ffb050');
  Sonido.efecto('campana', { vol: 0.7 });
}

// ------------------------------------------------------------------ lo derivado
/** Las zonas pisadas: lo anotado, más los viajes y los mapas descubiertos de esta vuelta (las partidas de antes). */
export function zonasPisadas(d: DatosHeroe): Set<string> {
  const s = new Set<string>(d.hoja?.z ?? []);
  for (const v of d.viajes ?? []) s.add(v);
  for (const k of Object.keys((d as any).mapas ?? {})) s.add(k.split('~')[0]);
  for (const k of [...s]) if (!ZONAS[k]) s.delete(k);
  return s;
}
export const nombreQuien = (q: string): string => q === 'sangre' ? T('Su propia sangre', 'Their own blood') : q === 'veneno' ? T('El veneno', 'Poison') : q === 'otro' ? T('Algo que no vio', 'Something unseen') : MONSTRUOS[q] ? TT(MONSTRUOS[q].nombre) : q;
const horasTxt = (s: number) => { const h = Math.floor((s ?? 0) / 3600), m = Math.floor(((s ?? 0) % 3600) / 60); return h ? `${h} h ${m} min` : `${m} min`; };
const fechaTxt = (t: number) => { const dd = Math.floor((Date.now() - t) / 86400000); if (dd <= 0) return T('hoy', 'today'); if (dd === 1) return T('ayer', 'yesterday'); return T(`hace ${dd} días`, `${dd} days ago`); };

/** Sin hallazgo anotado (partida de antes): lo mejor que lleva puesto o en la bolsa. */
function mejorQueLleva(d: DatosHeroe) {
  let mej: { n: [string, string]; r: string; nv: number; b: string; t: number } | undefined, rv = -1;
  for (const o of [...Object.values(d.equipo), ...d.bolsa.map((e) => e.o)]) if (o && o.tipo === 'equipo') { const v = rangoObjeto(o); if (v > rv) { rv = v; mej = { n: o.nombre, r: o.rareza, nv: o.nivel, b: o.base, t: 0 }; } }
  return mej;
}
// ------------------------------------------------------------------ el panel de la hoja de vida
/** El panel (320 x 432, lo dibuja dibujarPanel de juego_ui.ts con el caso 'hoja'). */
export function panelHoja(j: Juego, x: number, y: number) {
  const d = j.heroe.d, hj = hojaDe(d), tit = tituloDe(d);
  marco(x, y, 320, 432); titulo(T('Hoja de vida', 'Record'), x, y, 320);
  // el nombre, el título y la clase
  let yy = y + 64;
  textoGotico(d.nombre, x + 160, yy, 22, { alin: 'center', tono: 'oro', brillo: 0.4, max: 280 });
  yy += 18;
  if (tit) { textoGotico(TT(tit.n), x + 160, yy, 13, { alin: 'center', tono: 'brasa', max: 280 }); yy += 16; }
  texto(`${TT(nombreClaseDe(d))} · ${T('Nivel', 'Level')} ${d.nivel} · ${TT(DIF[d.dificultad ?? 0])}${d.ciclo ? ' · ' + T('ciclo', 'cycle') + ' ' + (d.ciclo + 1) : ''}${d.extremo ? ' · ' + T('una sola vida', 'one life') : ''}`, x + 160, yy, { alin: 'center', tam: 11, color: '#a89878', max: 290 });
  yy += 8;
  ctx.fillStyle = 'rgba(200,160,80,0.45)'; ctx.fillRect(x + 40, yy, 240, 1);
  // las filas
  const m = hj.m ?? [0, 0, 0], total = m[0] + m[1] + m[2], qm = quienMas(d), mej = hj.mejor ?? mejorQueLleva(d), pis = zonasPisadas(d), nz = Object.keys(ZONAS).length;
  const filas: [string, string, string?][] = [
    [T('Horas jugadas', 'Time played'), horasTxt(d.jugado)],
    [T('Monstruos muertos', 'Monsters slain'), total.toLocaleString()],
    ['', `${m[0].toLocaleString()} ${T('comunes', 'common')} · ${m[1]} ${T('élites', 'elite')} · ${m[2]} ${T('jefes', 'bosses')}`, '#8a7a60'],
    [T('Muertes', 'Deaths'), String(d.muertes ?? 0)],
    [T('Lo mató más veces', 'Killed most by'), qm ? `${nombreQuien(qm[0])} (${qm[1]})` : '—'],
    [T('Actos hechos', 'Acts done'), `${(d.actosHechos ?? []).length} / 7`],
  ];
  yy += 22;
  for (const [a, b, col] of filas) {
    if (a) texto(a, x + 22, yy, { tam: 12, color: '#a09070' });
    texto(b, x + 298, yy, { tam: a ? 13 : 10, alin: 'right', color: col ?? '#f0e0b0', max: a ? 170 : 276 });
    yy += a ? 19 : 15;
  }
  // zonas pisadas con su barra
  texto(T('Zonas pisadas', 'Zones walked'), x + 22, yy, { tam: 12, color: '#a09070' }); texto(`${pis.size} / ${nz}`, x + 298, yy, { tam: 13, alin: 'right', color: '#f0e0b0' });
  { const bx = x + 22, by = yy + 5, bw = 276; ctx.fillStyle = '#0a0806'; ctx.fillRect(bx, by, bw, 5); ctx.fillStyle = '#8a6a30'; ctx.fillRect(bx, by, Math.round((bw * pis.size) / Math.max(1, nz)), 5); ctx.fillStyle = 'rgba(255,220,140,0.35)'; ctx.fillRect(bx, by, Math.round((bw * pis.size) / Math.max(1, nz)), 1); }
  yy += 26;
  // el mejor hallazgo
  texto(T('Lo mejor que encontró', 'Best find'), x + 22, yy, { tam: 12, color: '#a09070' }); yy += 17;
  if (mej) { texto(`${TT(mej.n)}`, x + 30, yy, { tam: 13, color: COLOR_RAREZA[mej.r as keyof typeof COLOR_RAREZA] ?? '#f0e0b0', max: 220 }); texto(`${T('nv', 'lv')} ${mej.nv}`, x + 298, yy, { tam: 11, alin: 'right', color: '#8a7a60' }); }
  else texto(T('Todavía nada que valga la pena.', 'Nothing worth it yet.'), x + 30, yy, { tam: 12, color: '#6a5e4a' });
  yy += 22;
  // las últimas caídas
  texto(T('Dónde cayó', 'Where they fell'), x + 22, yy, { tam: 12, color: '#a09070' }); yy += 16;
  const cs = [...(hj.c ?? [])].reverse().slice(0, 4);
  if (!cs.length) texto(T('Ninguna caída anotada.', 'No falls recorded.'), x + 30, yy, { tam: 12, color: '#6a5e4a' });
  for (const c of cs) {
    texto(`✝ ${ZONAS[c.z] ? TT(ZONAS[c.z].nombre) : c.z}`, x + 30, yy, { tam: 11, color: '#d07060', max: 170 });
    texto(`${nombreQuien(c.q ?? 'otro')} · ${fechaTxt(c.t)}`, x + 298, yy, { tam: 10, alin: 'right', color: '#8a7a60', max: 110 });
    yy += 15;
  }
  // lo que se cuenta desde ahora
  if (hj.desde && hj.desde > (d.creado ?? 0) + 60000) texto(T(`Las bajas, las caídas y los hallazgos se cuentan desde ${new Date(hj.desde).toLocaleDateString('es')}.`, `Kills, falls and finds are counted since ${new Date(hj.desde).toLocaleDateString('en')}.`), x + 160, y + 386, { tam: 9, alin: 'center', color: '#6a5e4a', max: 290 });
  if (tit) { const lines = envolver(TT(tit.por), 280, 10); lines.slice(0, 1).forEach((l) => texto(l, x + 160, y + 372, { alin: 'center', tam: 10, color: '#c09050' })); }
  const bh = E.tactil ? 34 : 26;
  if (boton(T('Volver a la ficha', 'Back to sheet'), x + 70, y + 432 - bh - 12, 180, bh, { tam: 12, gotico: true, id: 'hoja_volver' })) { E.clicIzq = false; for (const l of ['izq', 'der'] as const) if (U()[l] === 'hoja') U()[l] = 'pers'; }
  void dentro;
}
/** El botón de la ficha del personaje que abre la hoja (lo llama panelPers). */
export function botonHoja(x: number, y: number) {
  const bh = E.tactil ? 34 : 24;
  if (boton(T('Hoja de vida', 'Record'), x, y - (bh - 24), 112, bh, { tam: 12, gotico: true, id: 'hoja_abrir' })) { E.clicIzq = false; Sonido.efecto('click'); for (const l of ['izq', 'der'] as const) if (U()[l] === 'pers') U()[l] = 'hoja'; }
}
/** El título junto al nombre en la ficha (devuelve true si dibujó). */
export function tituloFicha(d: DatosHeroe, x: number, y: number, max = 200) {
  const t = tituloDe(d); if (!t) return false;
  textoGotico(TT(t.n), x, y, 12, { tono: 'brasa', max: Math.max(60, max) });
  return true;
}

// ------------------------------------------------------------------ las marcas de "cayó aquí" en el mapa
/** Dibuja en el mapa las caídas anotadas en esta zona (`p` pasa de celdas del mundo al mapa). */
export function marcasCaida(d: DatosHeroe, zona: string, p: (x: number, y: number) => [number, number], k: number, grande: boolean, cerca: (a: number, b: number) => boolean, etiqueta: (t: string, x: number, y: number, color: string, tam?: number) => void) {
  if ((globalThis as any).__sinMarcasCaida) return;
  const cs = (d.hoja?.c ?? []).filter((c: CaidaHeroe) => c.z === zona);
  cs.forEach((c, i) => {
    const [a, b] = p(c.x, c.y); if (!grande && !cerca(a, b)) return;
    const X = Math.round(a), Y = Math.round(b), q = 2 * k, nueva = i === cs.length - 1;
    // una cruz de sangre seca con canto negro (la más nueva más viva)
    const cruz = (w: number, col: string) => { ctx.fillStyle = col; for (let t = -q; t <= q; t++) { ctx.fillRect(X + t - w, Y + t - w, k + 2 * w, k + 2 * w); ctx.fillRect(X + t - w, Y - t - w, k + 2 * w, k + 2 * w); } };
    cruz(1, '#000'); cruz(0, nueva ? '#e04030' : '#9a3a2a');
    if (grande) etiqueta(nueva ? T(`Cayó aquí (${fechaTxt(c.t)})`, `Fell here (${fechaTxt(c.t)})`) : T('Cayó aquí', 'Fell here'), a, b - 6 * k - 2, nueva ? '#e08070' : '#a06050', 10);
  });
}
void IDI;
/** (el personaje en 3D, mundo3d/per_hoja.ts) lo mismo que dice la hoja de siempre. */
export const logicaHoja = { horasTxt, fechaTxt, mejorQueLleva, DIF };
/** Para las pruebas (t1702): lo mismo que corren los botones. */
(window as any).__heroePropio = { opciones: opcionesHeroePropio, usarOlvido, cuentaReinicio, hayQueReiniciar, zonasPisadas, tituloDe };
