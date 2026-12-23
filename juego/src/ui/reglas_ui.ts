// La interfaz de las reglas de Diablo 2 (29 nov 2026): la inmunidad en la ficha del enemigo, la maldición en el aro del orbe, el
// aguante en la placa de correr, la palanca y la barra de siempre, las pestañas I y II del arma, el panel del Ceniciento y lo que
// dice Hald, la calavera del cuerpo en el mapa, la opción «Una sola vida» al crear y la carta apagada en la vigilia.
import { ctx, E } from '../nucleo/lienzo';
import { texto, T, TT, IDI, marco, titulo, dentro, icono, dedoLocal, boton } from './comun';
import { ui } from './juego_ui';
import { cuadrosMonstruo, dibujar as dibujarCuadro } from '../motor/assets';
import { Sonido } from '../audio/sonido';
import { dibujarSello } from './forja_menu';
import { textoGotico } from './texto_gotico';
import type { Juego, Monstruo } from '../juego/mundo';
import type { NPC } from '../datos/npcs';
import type { DatosHeroe } from '../juego/heroe';
import { inmunesDe, NOMBRE_INMUNE, COLOR_INMUNE, rotaInmunidad } from '../juego/inmunes';
import { malActiva, MALES } from '../juego/maldiciones';
import { aguanteDe, sinAguante } from '../juego/aguante';
import { cambiarArmas, juegoActivo, sinArmas2 } from '../juego/armas2';
import { OFICIOS, precioContrato, precioRevivir, contratar, revivirMerc, sirveMerc, mercDe, sinMerc, type TipoMerc } from '../juego/merc';
import { sinExtremo } from '../juego/cadaveres';

// ------------------------------------------------------------------ pixel
/** Un glifo de 5 x 5 a puntos de s, con su canto oscuro. */
export function glifo(g: string[], x: number, y: number, s: number, color: string, alfa = 1) {
  ctx.save(); ctx.globalAlpha = alfa; x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#0a0604';
  for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') ctx.fillRect(x + (i - 1) * s, y + (j - 1) * s, s * 3, s * 3);
  for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') { ctx.fillStyle = j === 0 || g[j - 1]?.[i] !== '#' ? '#fff4d8' : color; ctx.fillRect(x + i * s, y + j * s, s, s); }
  ctx.restore();
}
const CALAVERA = ['.###.', '#####', '#.#.#', '#####', '.#.#.'];

// ------------------------------------------------------------------ inmunidad
/** En la ficha del enemigo de arriba: «Inmune al fuego» en su color (tachado si está quebrada). */
export function lineaInmune(m: Monstruo, x: number, y: number) {
  const l = inmunesDe(m); if (!l.length) return;
  const partes = l.map((e) => ({ s: TT(NOMBRE_INMUNE[e]) + (rotaInmunidad(m, e) ? T(' (quebrada)', ' (broken)') : ''), c: rotaInmunidad(m, e) ? '#8a8078' : COLOR_INMUNE[e] }));
  ctx.font = '11px Alegreya, Georgia, serif';
  const ws = partes.map((p) => ctx.measureText(p.s).width), tot = ws.reduce((a, b) => a + b, 0) + (partes.length - 1) * 12;
  let xx = x - tot / 2;
  partes.forEach((p, i) => { texto(p.s, xx + ws[i] / 2, y, { alin: 'center', color: p.c, tam: 11 }); if (rotaInmunidad(m, l[i])) { ctx.fillStyle = '#8a8078'; ctx.fillRect(xx, y - 4, ws[i], 1); } xx += ws[i] + 12; });
}

// ------------------------------------------------------------------ maldición
/** En el aro del orbe de vida (HUD forjado, PC y táctil): el glifo de la maldición arriba del orbe y un arco que se consume. */
export function malesOrbe(j: Juego, cx: number, cy: number, R: number, D: number, t: number) {
  const ma = malActiva(j); if (!ma || j.heroe.muerto) return;
  const d = MALES[ma.tipo], k = Math.max(0, Math.min(1, ma.t / ma.total)), lat = 0.75 + 0.25 * Math.sin(t * 6);
  // un aro del color de la maldición que aprieta el vidrio, cortado según lo que le queda (con su canto oscuro para que se lea)
  ctx.save(); ctx.lineWidth = 4 * D; ctx.strokeStyle = 'rgba(10,6,4,0.8)'; ctx.beginPath(); ctx.arc(cx, cy, (R - 2) * D, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  ctx.lineWidth = 2 * D; ctx.strokeStyle = d.color; ctx.globalAlpha = lat; ctx.beginPath(); ctx.arc(cx, cy, (R - 2) * D, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
  // el glifo en su placa, arriba a la derecha del orbe (entre el vidrio y la gárgola)
  const s = 2 * D, px = Math.round(cx + R * 0.62 * D), py = Math.round(cy - R * 0.98 * D);
  ctx.fillStyle = '#0c0806'; ctx.fillRect(px - 3 * D, py - 3 * D, 5 * s + 6 * D, 5 * s + 6 * D); ctx.fillStyle = d.color; ctx.globalAlpha = 0.8; ctx.fillRect(px - 3 * D, py - 3 * D, 5 * s + 6 * D, D); ctx.fillRect(px - 3 * D, py + 5 * s + 2 * D, 5 * s + 6 * D, D); ctx.globalAlpha = 1;
  glifo(d.glifo, px, py, s, d.color, lat);
}
/** El mismo glifo con su nombre en la barra de siempre y en el táctil de siempre (x, y: arriba a la izquierda). */
export function malesSuelto(j: Juego, x: number, y: number, t: number) {
  const ma = malActiva(j); if (!ma || j.heroe.muerto) return;
  const d = MALES[ma.tipo], k = Math.max(0, Math.min(1, ma.t / ma.total));
  ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#0c0806'; ctx.fillRect(x - 3, y - 3, 22, 22); ctx.strokeStyle = d.color; ctx.strokeRect(x - 2.5, y - 2.5, 21, 21); ctx.restore();
  glifo(d.glifo, x + 1, y + 1, 3, d.color, 0.85 + 0.15 * Math.sin(t * 6));
  ctx.fillStyle = d.color; ctx.fillRect(x - 2, y + 20, Math.round(20 * k), 2);
  if (dentro(x - 3, y - 3, 22, 22)) texto(`${TT(d.nombre)}: ${TT(d.efecto)}`, x + 24, y + 12, { tam: 11, color: d.color });
}

// ------------------------------------------------------------------ aguante
const colAguante = (k: number, ag: boolean, t: number) => (ag ? (Math.floor(t * 6) % 2 ? '#d04020' : '#7a2010') : k < 0.25 ? '#d07a30' : '#d8b450');
/** En la placa de correr del HUD forjado: una canaleta abajo que se vacía al correr. (x, y en puntos del lienzo; w, h en puntos del marco). */
export function aguantePlaca(j: Juego, x: number, y: number, w: number, h: number, D: number, t: number) {
  if (sinAguante()) return;
  const a = aguanteDe(j.heroe), k = a.v / a.max; if (k >= 0.999 && !a.agotado) return;
  const n = Math.round((w - 4) * k);
  ctx.fillStyle = '#0a0604'; ctx.fillRect(x + 2 * D, y + (h - 5) * D, (w - 4) * D, 3 * D);
  ctx.fillStyle = colAguante(k, a.agotado, t); ctx.fillRect(x + 2 * D, y + (h - 4) * D, n * D, 2 * D);
  ctx.fillStyle = 'rgba(255,240,200,0.55)'; if (n > 0) ctx.fillRect(x + 2 * D, y + (h - 4) * D, n * D, D);
}
/** En la palanca del táctil: un arco alrededor del anillo de correr. */
export function aguanteAro(j: Juego, cx: number, cy: number, rad: number, t: number) {
  if (sinAguante()) return;
  const a = aguanteDe(j.heroe), k = a.v / a.max; if (k >= 0.999 && !a.agotado) return;
  ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(cx, cy, rad + 5, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = colAguante(k, a.agotado, t); ctx.beginPath(); ctx.arc(cx, cy, rad + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
}
/** La fracción de aguante (la barra de siempre la usa para llenar su placa). */
export function fraccionAguante(j: Juego): { k: number; agotado: boolean } { if (sinAguante()) return { k: 1, agotado: false }; const a = aguanteDe(j.heroe); return { k: a.v / a.max, agotado: a.agotado }; }

// ------------------------------------------------------------------ cambio de arma
/** Las pestañas I y II encima de la casilla del arma (en el inventario). */
export function pestanasArmas(j: Juego, x: number, y: number, w: number, grandes = false) {
  if (sinArmas2()) return;
  const d = j.heroe.d, act = juegoActivo(d);
  // (tanda 4: en la vista del equipo del táctil cada pestaña mide 44 pt: van más arriba, sobre el arma y la cabeza)
  const lado = grandes ? Math.ceil(dedoLocal()) : 0, pw = grandes ? lado : Math.floor(w / 2) - 1, ph = grandes ? lado : 13;
  const rs: number[][] = [];
  // (en grande, una franja oscura tapa el título del panel y su X, que en esta vista no cierra nada)
  if (grandes) { ctx.fillStyle = '#0c0907'; ctx.fillRect(x - 16, y - ph - 6, 340, ph + 4); ctx.fillStyle = '#5e4a30'; ctx.fillRect(x - 16, y - 3, 340, 1); }
  for (const i of [0, 1] as const) {
    const px = x + i * (pw + 2), py = y - ph - 2, es = act === i, enc = dentro(px, py, pw, ph);
    rs.push([px, py, pw, ph]);
    ctx.fillStyle = es ? '#5a3c1c' : enc ? '#2e2216' : '#160f0a'; ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = es ? '#e8b860' : '#5e4a30'; ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1);
    texto(i ? 'II' : 'I', px + pw / 2, py + (grandes ? ph / 2 + 6 : 10), { alin: 'center', tam: grandes ? 16 : 10, color: es ? '#ffe0a0' : '#9a8a70' });
    if (grandes) { const m = ctx.getTransform(), cr = ctx.canvas.getBoundingClientRect(), k = cr.width / ctx.canvas.width; ((window as any).__pestanasArmasCss ??= [])[i] = [cr.left + (m.e + px * m.a) * k, cr.top + (m.f + py * m.d) * k, pw * m.a * k, ph * m.d * k]; }
    if (enc) { ui.sobreUI = true; if (!ui.mano && !grandes) texto(T('Juego de armas (W)', 'Weapon set (W)'), px + pw / 2, py - 4, { alin: 'center', tam: 10, color: '#fff' }); if (E.clicIzq) { E.clicIzq = false; if (!es) cambiarArmas(j); } }
  }
}
/** El dibujo del botón del táctil (las dos cifras, la activa encendida). */
export function glifoArmas(j: Juego, r: [number, number, number, number]) {
  const act = juegoActivo(j.heroe.d), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
  // (tanda 3, revisión de Fable: «I II» solos no se entendían. Ahora dos espadas de pixel, la del juego que se lleva encendida, con su
  //  cifra debajo y una flechita que gira entre las dos. `__armasGlifoViejo` lo de antes)
  if (!(window as any).__movil3Viejo && !(window as any).__armasGlifoViejo) {
    const s = Math.max(1, Math.round(Math.min(r[2], r[3]) / 28)), espada = (x0: number, on: boolean) => {
      const c = on ? '#ffe0a0' : '#6a5a40', o = on ? '#3a2408' : '#140e08', y0 = Math.round(cy - 10 * s);
      const px = (x: number, y: number, w: number, h: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x0) + x * s, y0 + y * s, w * s, h * s); };
      px(-1, -1, 3, 11, o); px(-3, 8, 7, 3, o); px(-1, 10, 3, 5, o);   // el canto oscuro
      px(0, 0, 1, 9, c); px(-2, 9, 5, 1, c); px(0, 10, 1, 3, on ? '#a07030' : '#4a3e2c'); px(-1, 13, 3, 1, c); // hoja, guarda, puño y pomo
      if (on) px(0, 0, 1, 3, '#fff6d8');
    };
    espada(cx - 6 * s, act === 0); espada(cx + 6 * s, act === 1);
    ctx.fillStyle = '#c0a060'; for (let i = -2; i <= 2; i++) ctx.fillRect(Math.round(cx) + i * s, Math.round(cy - 11 * s) + Math.abs(i) * s, s, s); // la flechita que gira
    texto('I', cx - 6 * s, cy + 9 * s + 3, { alin: 'center', tam: 9, color: act === 0 ? '#ffe0a0' : '#7a6a50' });
    texto('II', cx + 6 * s, cy + 9 * s + 3, { alin: 'center', tam: 9, color: act === 1 ? '#ffe0a0' : '#7a6a50' });
    return;
  }
  texto('I', cx - 7, cy + 5, { alin: 'center', tam: 14, color: act === 0 ? '#ffe0a0' : '#6a5a40' });
  texto('II', cx + 6, cy + 5, { alin: 'center', tam: 14, color: act === 1 ? '#ffe0a0' : '#6a5a40' });
}

// ------------------------------------------------------------------ el Ceniciento: lo que dice Hald y su panel
/**
 * Las opciones de Hald en su diálogo. Devuelve true si la conversación es solo lo de los Cenicientos (entonces no van las de
 * siempre). `op` es el botón del diálogo de juego_ui.
 */
export function menuMerc(j: Juego, n: NPC, op: (s: string, f: () => void, color?: string) => void): boolean {
  if (n.id !== 'hald' || sinMerc()) return false;
  const d = j.heroe.d, mg = d.merc, u = ui as any;
  if (!u.mercMenu) {
    if (mg?.muerto) op(`${T('Levantar a', 'Raise')} ${mg.nombre[IDI].split(',')[0]} (${precioRevivir(d.nivel)} ${T('de oro', 'gold')})`, () => { const e = revivirMerc(j); ui.dialogoTexto = e ? TT(e) : T('«Ya vuelve. Dale un momento para acordarse de su nombre.»', '"They are coming back. Give them a moment to remember their name."'); }, '#ffd080');
    op(mg ? T('Cambiar de Ceniciento', 'Change your Ashen') : T('Contratar a un Ceniciento', 'Hire one of the Ashen'), () => { u.mercMenu = true; ui.dialogoTexto = T('«Elige. Cada uno sirve para una cosa, como todos.»', '"Choose. Each one is good for one thing, like everyone."'); }, '#80c0ff');
    return false;
  }
  const p = precioContrato(d.nivel);
  for (const tipo of ['tirador', 'lancero', 'vela'] as TipoMerc[]) {
    const of = OFICIOS[tipo], nom = tipo === 'vela' ? T('una Vela', 'a Candle') : tipo === 'tirador' ? T('una ballestera o un ballestero', 'a crossbow') : T('una lancera o un lancero', 'a spear');
    op(`${nom} · ${p} ${T('de oro', 'gold')}`, () => { const e = contratar(j, tipo); u.mercMenu = false; ui.dialogoTexto = e ? TT(e) : TT(of.desc) + ' ' + T('Su equipo, en el inventario, junto a Thor.', 'Their gear is in the inventory, next to Thor.'); }, d.oro >= p ? '#ffd080' : '#8a7a60');
  }
  op(T('Volver', 'Back'), () => { u.mercMenu = false; ui.dialogoTexto = null; });
  return true;
}
/** Su panel, a la izquierda del de Thor: el retrato, sus números y sus tres casillas (arma de su oficio, casco y pecho). */
export function panelMerc(j: Juego, x: number, y: number, t: number) {
  const d = j.heroe.d, mg = d.merc; if (!mg || sinMerc()) return;
  // (30 nov 2026) en el táctil las tres casillas miden 44 pt de verdad (medían 23 a 27 en el teléfono): el arma a la izquierda y
  // el casco sobre el pecho a la derecha, el panel un poco más alto. `__mercChico` lo de antes
  const grande = E.tactil && !(window as any).__mercChico, q = grande ? Math.ceil(dedoLocal()) : 0;
  const W2 = grande ? Math.max(122, 6 + q * 2 + 4 + 6) : 122, H2 = grande ? Math.max(252, 168 + q * 2 + 4 + 8) : 252, of = OFICIOS[mg.tipo];
  x -= W2 - 122;
  marco(x, y, W2, H2);
  const nom = mg.nombre[IDI].split(',')[0];
  titulo(nom, x, y - 6, W2);
  texto(TT(mg.tipo === 'tirador' ? ['Ballesta', 'Crossbow'] : mg.tipo === 'lancero' ? ['Lanza', 'Spear'] : ['Vela', 'Candle']) + T(' · Ceniciento', ' · Ashen'), x + W2 / 2, y + 26, { alin: 'center', tam: 10, color: '#b8a888' });
  const fs = cuadrosMonstruo(of.sprite, 'quieto', 's');
  ctx.fillStyle = '#0a0806'; ctx.fillRect(x + 8, y + 32, W2 - 16, 74);
  if (fs.length && !mg.muerto) { const q = fs[Math.floor(t * 4) % fs.length]; ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 32, W2 - 16, 74); ctx.clip(); ctx.imageSmoothingEnabled = false; dibujarCuadro(ctx, q, x + W2 / 2, y + 101, Math.min(1, 66 / Math.max(1, q.ay))); ctx.restore(); }
  else texto(mg.muerto ? T('caído', 'fallen') : '...', x + W2 / 2, y + 72, { color: '#a06050', tam: 11, alin: 'center' });
  const m = mercDe(j); let ly = y + 120;
  const linea = (a: string, col = '#d8ccb0') => { texto(a, x + 10, ly, { color: col, tam: 10 }); ly += 13; };
  linea(`${T('Nivel', 'Level')} ${d.nivel}`);
  if (m) { linea(`${T('Vida', 'Life')} ${Math.round(m.vida)} / ${m.vidaMax}`); linea(`${T('Daño', 'Damage')} ${Math.round(m.dano[0])}-${Math.round(m.dano[1])}`); linea(`${T('Armadura', 'Armor')} ${(mg.equipo.cabeza?.def ?? 0) + (mg.equipo.torso?.def ?? 0)} (−${Math.round(((m as any).reduMerc ?? 0) * 100)} % ${T('daño', 'dmg')})`); }
  else if (mg.muerto) linea(T('Revívelo con Hald', 'Raise them with Hald'), '#c08070');
  const cas: ['arma' | 'cabeza' | 'torso', number, number, number, number][] = grande
    ? [['arma', x + 6, y + 168, q, Math.round(q * 1.5)], ['cabeza', x + 10 + q, y + 168, q, q], ['torso', x + 10 + q, y + 172 + q, q, q]]
    : [['arma', x + 8, y + 176, 34, 66], ['cabeza', x + 46, y + 176, 34, 34], ['torso', x + 84, y + 176, 30, 66]];
  for (const [c, cx, cy, w, h] of cas) {
    const o = mg.equipo[c];
    if ((window as any).__medirBotones) try { const m = ctx.getTransform(), cr = ctx.canvas.getBoundingClientRect(), kx = cr.width / ctx.canvas.width, a = m.transformPoint({ x: cx, y: cy }), b = m.transformPoint({ x: cx + w, y: cy + h }); ((window as any).__rectsMercV ??= {})[c] = [cr.left + a.x * kx, cr.top + a.y * kx, (b.x - a.x) * kx, (b.y - a.y) * kx]; } catch { /* nada */ }
    ctx.fillStyle = '#0d0a08'; ctx.fillRect(cx, cy, w, h); ctx.strokeStyle = '#5a4630'; ctx.strokeRect(cx + 0.5, cy + 0.5, w - 1, h - 1);
    if (o) icono(o, cx, cy, w, h, t);
    else texto(c === 'arma' ? T('arma', 'weapon') : c === 'cabeza' ? T('casco', 'helm') : T('pecho', 'chest'), cx + w / 2, cy + h / 2 + 3, { color: '#6a5a40', tam: 9, alin: 'center' });
    if (!dentro(cx, cy, w, h)) continue;
    ui.sobreUI = true;
    const vale = !!ui.mano && sirveMerc(mg, c, ui.mano, d.nivel);
    if (ui.mano) { ctx.strokeStyle = vale ? '#40ff40' : '#ff4040'; ctx.strokeRect(cx + 1, cy + 1, w - 2, h - 2); }
    else if (o) ui.encima = { o, x: cx + w / 2, y: cy, comparar: false };
    if (E.clicIzq) {
      E.clicIzq = false;
      if (ui.mano) { if (!vale) { Sonido.efecto('negado'); continue; } const viejo = o ?? null; mg.equipo[c] = ui.mano; ui.mano = viejo; Sonido.efecto('equipar'); }
      else if (o) { ui.mano = o; delete mg.equipo[c]; Sonido.efecto('click'); }
    }
  }
  if (dentro(x, y, W2, H2)) ui.sobreUI = true;
}

// ------------------------------------------------------------------ el cuerpo en el mapa
/** La calavera de hueso del cuerpo que dejaste (mapa grande y minimapa). */
export function calaveraCuerpo(a: number, b: number, k: number, t: number) {
  const s = k, x = Math.round(a - 2.5 * s), y = Math.round(b - 2.5 * s);
  const pul = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.save(); ctx.globalAlpha = 0.35 * pul; ctx.fillStyle = '#ffe0b0'; ctx.fillRect(x - 2 * s, y - 2 * s, 9 * s, 9 * s); ctx.restore();
  glifo(CALAVERA, x, y, s, '#e8dcc0');
}

// ------------------------------------------------------------------ una sola vida
let extremo = false;
export const extremoCrear = () => extremo && !sinExtremo();
export const reiniciarCrear = () => { extremo = false; };
/** La llave de «Una sola vida» junto a Crear. */
export function llaveExtremo(x: number, y: number, w: number) {
  if (sinExtremo()) return;
  const h = E.tactil && !(window as any).__mercChico ? Math.max(28, Math.ceil(dedoLocal())) : 28, enc = dentro(x, y, w, h); // (30 nov 2026: 44 pt en el táctil)
  (window as any).__llaveExtremoR = [x, y, w, Math.max(h, (window as any).__menusViejos ? h : 36)]; // (pruebas, t3832)
  if (!(window as any).__menusViejos) { // (menús forjados) un sello: apagado en su zócalo, o puesto y al rojo con la Marca que se juega entera
    const h2 = Math.max(h, 36); dibujarSello(x, y, w, h2, { levantado: extremo, brasa: extremo ? 1 : 0, enc });
    textoGotico(T('Una sola vida', 'One life only'), x + w / 2, y + h2 / 2, 12, { alin: 'center', medio: true, tono: extremo ? 'hueso' : enc ? 'hueso' : 'ceniza', max: w - 16 });
    if (enc) {
      texto(T('La Marca se apaga al morir: no hay vuelta atrás.', 'The Mark goes out when you die: there is no way back.'), x, y - 8, { tam: 11, color: extremo ? '#ff9070' : '#a89878' });
      if (E.clicIzq) { E.clicIzq = false; extremo = !extremo; Sonido.efecto(extremo ? 'campana' : 'click', { vol: 0.5 }); }
    }
    return;
  }
  ctx.fillStyle = extremo ? 'rgba(80,16,10,0.85)' : enc ? 'rgba(40,30,20,0.85)' : 'rgba(16,12,9,0.8)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = extremo ? '#e05030' : '#5e4a30'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // la casilla: una brasa encendida o un hueco de ceniza
  const bx = x + 8, by = y + Math.round(h / 2) - 6; ctx.fillStyle = '#0a0604'; ctx.fillRect(bx, by, 12, 12); ctx.strokeStyle = extremo ? '#ff8040' : '#7a6448'; ctx.strokeRect(bx + 0.5, by + 0.5, 11, 11);
  if (extremo) { ctx.fillStyle = '#ff6a20'; ctx.fillRect(bx + 3, by + 3, 6, 6); ctx.fillStyle = '#fff0b0'; ctx.fillRect(bx + 5, by + 4, 2, 2); }
  texto(T('Una sola vida', 'One life only'), x + 28, y + Math.round(h / 2) + 4, { tam: 13, color: extremo ? '#ffb090' : '#c8b890' });
  if (enc) {
    texto(T('La Marca se apaga al morir: no hay vuelta atrás.', 'The Mark goes out when you die: there is no way back.'), x, y - 8, { tam: 11, color: extremo ? '#ff9070' : '#a89878' });
    if (E.clicIzq) { E.clicIzq = false; extremo = !extremo; Sonido.efecto(extremo ? 'campana' : 'click', { vol: 0.5 }); }
  }
}
// (tanda 3, revisión de Fable: la llave estaba pegada a Crear y un dedo que buscaba Crear la encendía sin querer. Ahora va lejos de Crear,
//  y con la llave encendida Crear pide que se confirme. `__extremoPegadoViejo` lo de antes, también con `__movil3Viejo`)
let pideExtremo = false;
const extremoViejo = () => !!((window as any).__movil3Viejo || (window as any).__extremoPegadoViejo);
/** ¿Hay que preguntar antes de crear? Si sí, abre la pregunta y devuelve true (no se crea todavía). */
export function preguntarExtremo(): boolean {
  if (extremoViejo() || !extremoCrear()) return false;
  if (!pideExtremo) { pideExtremo = true; Sonido.efecto('campana', { vol: 0.4, tono: 0.7 }); }
  return true;
}
export const preguntandoExtremo = () => pideExtremo;
export const cerrarExtremo = () => { pideExtremo = false; };
/** La pregunta: 'si' crea con una sola vida, 'no' vuelve a la pantalla de crear (la llave queda como estaba). */
export function modalExtremo(W: number, H: number): 'si' | 'no' | null {
  if (!pideExtremo) return null;
  (window as any).__modalExtremo = true;
  ctx.fillStyle = 'rgba(4,2,2,0.82)'; ctx.fillRect(0, 0, W, H);
  const w = Math.min(500, W - 32), d = E.tactil ? Math.max(44, Math.ceil(dedoLocal())) : 40, h = 120 + d, x = Math.round(W / 2 - w / 2), y = Math.round(H / 2 - h / 2);
  dibujarSello(x, y, w, h, { levantado: true, brasa: 0.6, enc: false });
  textoGotico(T('Una sola vida', 'One life only'), W / 2, y + 28, 16, { alin: 'center', medio: true, tono: 'sangre', max: w - 30 });
  texto(T('La Marca se apaga al morir: no hay vuelta atrás.', 'The Mark goes out when you die: there is no way back.'), W / 2, y + 58, { tam: 14, color: '#ffb090', alin: 'center', max: w - 24 });
  texto(T('Si este héroe cae, queda apagado para siempre.', 'If this hero falls, they stay dark forever.'), W / 2, y + 78, { tam: 12, color: '#c8b890', alin: 'center', max: w - 24 });
  const bw = Math.min(210, (w - 48) / 2), by = y + h - d - 14;
  let r: 'si' | 'no' | null = null;
  if (boton(T('Crear así', 'Create it'), W / 2 - bw - 8, by, bw, d, { gotico: true, tono: 'sangre', tam: 15, id: 'extremo_si' })) r = 'si';
  else if (boton(T('Volver', 'Back'), W / 2 + 8, by, bw, d, { gotico: true, tono: 'hueso', tam: 15, id: 'extremo_no' })) r = 'no';
  if (r) { E.clicIzq = false; pideExtremo = false; (window as any).__modalExtremo = false; }
  return r;
}

/** Sobre el cartel de muerte de un héroe de una sola vida: la Marca se apagó. */
const apagadoSono = new WeakSet<object>();
export function muerteExtremo(d: DatosHeroe, desde: number, W: number, H: number) {
  if (!d.extremo || sinExtremo()) return;
  const k = Math.max(0, Math.min(1, (desde - 1.6) / 0.8)); if (k <= 0) return;
  // (la Marca que se apaga suena una vez, cuando aparece la palabra; `__sonidosReglasViejos` la deja muda como antes)
  if (!apagadoSono.has(d) && !(globalThis as any).__sonidosReglasViejos) { apagadoSono.add(d); Sonido.efecto('marca_apagada'); }
  ctx.save(); ctx.globalAlpha = k;
  texto(T('La Marca se apagó.', 'The Mark has gone out.'), W / 2, H / 2 + 50, { alin: 'center', tam: 22, color: '#ff9070' });
  texto(T('Esta vida no vuelve. Su carta queda en la vigilia.', 'This life does not return. Their card stays in the vigil.'), W / 2, H / 2 + 74, { alin: 'center', tam: 13, color: '#c8b8a0' });
  ctx.restore();
}
/** La carta de la vigilia de un héroe apagado: ceniza encima, la brasa muerta y la palabra. (Dentro del recorte del arco.) */
export function cartaApagada(h: DatosHeroe, x: number, y: number, w: number, hh: number, t: number) {
  if (!h.apagado || sinExtremo()) return;
  ctx.save();
  ctx.fillStyle = 'rgba(14,12,12,0.62)'; ctx.fillRect(x, y, w, hh);
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080'; ctx.fillRect(x, y, w, hh); ctx.globalCompositeOperation = 'source-over';
  // ceniza que cae despacio
  for (let i = 0; i < 14; i++) { const u = (t * 0.08 + i * 0.137) % 1, px = x + ((i * 37) % w), py = y + u * hh; ctx.fillStyle = `rgba(190,180,170,${0.5 * (1 - u)})`; ctx.fillRect(Math.round(px), Math.round(py), 1, 1); }
  ctx.restore();
}
export const etiquetaApagada = () => T('Apagada', 'Gone out');
/** El héroe grande de la vigilia, si se apagó: sin color y con un velo de ceniza (el fuego también se enfría). */
export function vigiliaApagada(hx: number, hy: number, alto: number) {
  ctx.save(); const r = Math.max(alto * 0.75, 160);
  const g = ctx.createRadialGradient(hx, hy - alto * 0.45, 10, hx, hy - alto * 0.45, r * 1.3); g.addColorStop(0, 'rgba(128,128,128,1)'); g.addColorStop(0.8, 'rgba(128,128,128,0.9)'); g.addColorStop(1, 'rgba(128,128,128,0)');
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = g; ctx.fillRect(hx - r * 1.4, hy - alto - r * 0.4, r * 2.8, alto + r * 0.8);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(16,14,14,0.28)'; ctx.fillRect(hx - r * 1.4, hy - alto - r * 0.4, r * 2.8, alto + r * 0.8);
  ctx.restore();
}

(window as any).__rectsMerc = () => (window as any).__rectsMercV ?? null;
