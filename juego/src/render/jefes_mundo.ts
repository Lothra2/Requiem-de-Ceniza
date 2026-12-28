// Lo que se ve de la pelea propia de un jefe (juego/jefes.ts): los sellos de brasa en el piso con su borde blanco que late, el pozo que se
// abre, las sombras de las brasas del techo, el humo del incensario, la barra del canto, la brasa en las manos y el cartel de cada fase.
// Todo a puntos enteros, con canto oscuro (se lee sobre arena clara y sobre piedra negra) y en el orden del mundo, como familias_mundo.ts.
// El aviso del jefe es otro lenguaje que el del común: el común es un disco rojo que se llena; el del jefe es un sello (aro doble con
// runas que giran, canto oscuro, brasa adentro) y lo que pega fuerte termina en un borde blanco que late. `__avisosViejos` los apaga.
import { leeEnHilo } from '../motor/lectura';
import { filoEnTarjeta } from './filo_gl';
import type { Juego, Monstruo } from '../juego/mundo';
import { estadoDe, kitCiego, type Estado, type Marca, type Ataque } from '../juego/jefes';
import { ctx as ctxUI, W as WUI, H as HUI, E, ALTO_HUD, MW, ZM } from '../nucleo/lienzo';
import { esquivarHud, hud } from '../ui/hud_rects';
import { cimaAun } from './aun_escena';
import { cimaJefe3d } from './jefe3d';
import { bolaEn, cuadroLazo, llamaDePie, llamasListas, pintaFx } from './llamas';
import { barraForja, lucero, signoJefe, sombraRey, TONOS } from './bulto';
import { conMarcas, curva, disco, flecha, franja, grabando, marcas3, materia, recta, region } from './marcas3';
import { brasaCae } from './tiros_jefe';
import { imagenViva } from '../motor/assets';
import { textoGotico } from '../ui/texto_gotico';
import { itemsMadre, lucesMadre, tamborSala, charcoBarro, veloNana } from './jefe_madre_mundo';
import { itemsHjaldur, lucesHjaldur } from './jefe_hjaldur_mundo';
import { itemsOzmaren, lucesOzmaren, heridaSala, costraOzmaren } from './jefe_ozmaren_mundo';
import { itemsCampana, lucesCampana } from './jefe_campana_mundo';
import { itemsAunSaar, lucesAunSaar } from './jefe_aunsaar_mundo';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; sala?: boolean; heroe?: boolean; solo?: boolean }
const G = globalThis as any;
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Un punto de pixel con su canto oscuro. */
export function pt(c: CanvasRenderingContext2D, x: number, y: number, g: number, col: string) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), g, g); }
/** Un aro de pixel en el piso (la proyección de un círculo de radio r casillas), con su canto oscuro. */
export function aro(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r: number, col: string, a: number, g = 2, giro = 0, hueco = 0, a0 = 0, a1 = TAU) {
  if (grabando(c)) { curva(cx, cy, r, col, a, g, giro, hueco, a0, a1); return; }
  const n = Math.max(48, Math.round(r * 95 * (a1 - a0) / TAU));
  c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, color] of [[1, 1, '#0a0605'], [0, 0, col]] as [number, number, string][]) {
    c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const u = i / n; if (hueco && (u * hueco) % 1 < 0.4) continue;
      const an = a0 + (a1 - a0) * u + giro, [x, y] = aP(cx + Math.cos(an) * r, cy + Math.sin(an) * r);
      c.fillRect(Math.round(x) + dx - 1, Math.round(y) + dy - 1, g, g);
    }
  }
  c.restore();
}
/** Relleno tramado (una de cada dos celdas) de un disco, hasta `k` de su radio. */
export function rellena(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r: number, k: number, col: string, a: number, paso = 2) {
  if (grabando(c)) { disco(cx, cy, r * k, col, a); return; }
  c.save(); c.globalAlpha = cl(a); c.fillStyle = col;
  const R = r * k, [ox, oy] = aP(cx, cy), rx = R * 22.6, ry = R * 11.3;
  for (let y = -Math.ceil(ry); y <= ry; y += paso) {
    const w = Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * rx;
    for (let x = -Math.ceil(w); x <= w; x += paso) {
      if (((x / paso + y / paso) & 1) !== 0) continue;
      c.fillRect(Math.round(ox + x), Math.round(oy + y), paso, paso);
    }
  }
  c.restore();
}
/** Las ocho runas que giran por dentro del sello (pequeñas rayitas). */
function runas(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r: number, t: number, col: string, a: number) {
  if (grabando(c)) { for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU + t * 0.7, x = Math.cos(an), y = Math.sin(an), l = i % 2 ? 0.70 : 0.60; recta(cx + x * r * l, cy + y * r * l, cx + x * r * 0.79, cy + y * r * 0.79, col, a, 2); } return; }
  c.save(); c.globalAlpha = cl(a);
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * TAU + t * 0.7;
    for (const [rr, g] of [[r * 0.78, 3], [r * 0.66, 2], [r * 0.54, 2]] as [number, number][]) { const [x, y] = aP(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); pt(c, x + 1, y + 1, g, '#0a0605'); pt(c, x, y, g, col); }
  }
  c.restore();
}
/** Un cheurón de pixel (flecha) que señala el rumbo `an` (ángulo del mundo) en el punto del mundo (x, y). */
function cheuron(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, an: number, col: string, a: number) {
  if (grabando(c)) { flecha(x, y, an, col, a); return; }
  c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, color] of [[1, 1, '#0a0605'], [0, 0, col]] as [number, number, string][]) {
    c.fillStyle = color;
    for (let i = -3; i <= 3; i++) { const bx = x + Math.cos(an) * (0.45 - Math.abs(i) * 0.14) - Math.sin(an) * i * 0.2, by = y + Math.sin(an) * (0.45 - Math.abs(i) * 0.14) + Math.cos(an) * i * 0.2; const [px, py] = aP(bx, by); c.fillRect(Math.round(px) + dx - 1, Math.round(py) + dy - 1, 3, 3); }
  }
  c.restore();
}
const COLORES: Record<string, { aro: string; relleno: string; runa: string }> = {
  brasa: { aro: '#ffa840', relleno: '#ff5a1e', runa: '#ffe0a0' },
  incienso: { aro: '#f0e6c8', relleno: '#c8bea0', runa: '#fff8e0' },
  sombra: { aro: '#ff7a30', relleno: '#150608', runa: '#ffb060' },
  llamada: { aro: '#c890ff', relleno: '#6a3a9a', runa: '#e8d0ff' },
  nova: { aro: '#ff5030', relleno: '#e02a10', runa: '#ffc080' },
  barrido: { aro: '#ffb050', relleno: '#ff6a20', runa: '#fff0c0' },
  // Khamer-Ul (jefe_khamer.ts): la sombra que le arranca al héroe, el sol de la hora sin sombra y el refugio a la sombra de una columna
  robada: { aro: '#b890ff', relleno: '#0c0614', runa: '#e0ccff' },
  sol: { aro: '#ffd860', relleno: '#ffc040', runa: '#fff4c8' },
  refugio: { aro: '#a8d8ff', relleno: '#060c16', runa: '#e0f2ff' },
  cetro: { aro: '#ffd060', relleno: '#ffb030', runa: '#fff6d0' },
  // Hjaldur (jefe_hjaldur.ts): el que llama a su guardia de hielo
  llamada_hielo: { aro: '#a8d8ff', relleno: '#2a4a70', runa: '#e8f6ff' },
  // Ozmaren (jefe_ozmaren.ts): el que llama a un carcelero desde la Herida
  llamada_herida: { aro: '#ff5426', relleno: '#5a1208', runa: '#ffb070' },
  // la Campana (jefe_campana.ts) llama a un campanero ahogado; Aun-Saar (jefe_aunsaar.ts) a una mano dorada
  llamada_mar: { aro: '#8ad8d0', relleno: '#0e3a40', runa: '#f0fff8' },
  llamada_oro: { aro: '#ffd860', relleno: '#7a5418', runa: '#fff6d8' },
};

/** Un sello (disco) de un ataque: aro doble con runas, relleno que crece y, si pega fuerte, el borde blanco que late al final. */
function sello(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tAv: number, aviso: number, t: number, ceniza = 0) {
  const col = COLORES[mk.est] ?? COLORES.brasa!, k = cl((tAv - mk.ini) / Math.max(0.2, mk.cae - mk.ini));
  if (tAv < mk.ini - 0.02 && mk.est !== 'nova') return;
  const final = mk.fuerte && tAv > aviso - 0.32 && ceniza === 0, late = final && Math.floor(t * 18) % 2 === 0;
  const a = ceniza ? (1 - ceniza) * 0.6 : 1;
  if (ceniza) { rellena(c, aP, mk.x, mk.y, mk.r, 1, '#2a1a10', 0.5 * (1 - ceniza), 3); aro(c, aP, mk.x, mk.y, mk.r, '#6a3a20', a, 2); return; }
  if (mk.est === 'refugio') {
    // el refugio: la sombra fresca de una columna (azul hondo, aro firme que late y un rombo que dice «aquí»), nunca se confunde con lo que pega
    const p = 0.5 + 0.5 * Math.sin(t * 6);
    rellena(c, aP, mk.x, mk.y, mk.r, 1, col.relleno, 0.62, 2);
    aro(c, aP, mk.x, mk.y, mk.r, col.aro, 0.75 + 0.25 * p, 3, 0);
    aro(c, aP, mk.x, mk.y, mk.r * 0.72, col.runa, 0.35 + 0.3 * p, 2, -t * 0.6, 6);
    const [x, y] = aP(mk.x, mk.y), b = 1 - ((t * 1.4) % 1);
    if (grabando(c)) { for (const s of [0, 1]) flecha(mk.x - 0.55 - b * 0.5 - s * 0.5, mk.y - 0.55 - b * 0.5 - s * 0.5, Math.PI / 4, '#e0f2ff', 0.9 - s * 0.4, 0.9); return; }
    for (let i = -3; i <= 3; i++) { const yy = Math.round(y - 14 - b * 10 - (3 - Math.abs(i)) * 2); pt(c, x + i * 2 + 1, yy + 1, 3, '#0a0605'); pt(c, x + i * 2, yy, 3, '#e0f2ff'); }
    return;
  }
  if (mk.est === 'nova' || mk.est === 'sol') {
    // todo el cuarto: el aro grande, la lluvia de puntos que sube desde afuera hacia el centro y las ondas que corren
    aro(c, aP, mk.x, mk.y, mk.r, late ? '#fff4d8' : col.aro, 0.55 + 0.4 * k, 3, t * 0.2);
    aro(c, aP, mk.x, mk.y, mk.r * (1 - 0.35 * ((t * 0.9) % 1)), col.relleno, 0.3 * k, 2);
    return;
  }
  const oscura = mk.est === 'sombra' || mk.est === 'robada', relleno = oscura ? 0.5 + 0.35 * k : 0.38 + 0.4 * k;
  rellena(c, aP, mk.x, mk.y, mk.r, mk.est === 'incienso' || oscura ? Math.max(0.35, k) : k, col.relleno, relleno, 2);
  if (mk.est === 'robada') {
    // la sombra arrancada: dedos de sombra que salen del borde hacia adentro y se cierran al final
    if (grabando(c)) { materia('sombra', mk.x, mk.y, mk.r * (1 - 0.75 * k), mk.r, 0, TAU, 0.55 + 0.4 * k, k); for (let i = 0; i < 7; i++) { const an = (i / 7) * TAU + 0.3 + Math.sin(t * 3 + i) * 0.08, l = 1 - (0.25 + 0.5 * k); recta(mk.x + Math.cos(an) * mk.r, mk.y + Math.sin(an) * mk.r, mk.x + Math.cos(an + 0.12) * mk.r * l, mk.y + Math.sin(an + 0.12) * mk.r * l, '#8a60d8', 0.4 + 0.5 * k, 2.4); } }
    else for (let i = 0; i < 7; i++) { const an = (i / 7) * TAU + 0.3, largo = 0.25 + 0.5 * k; for (let q = 0; q < 5; q++) { const rr = mk.r * (1 - (q / 5) * largo), [x, y] = aP(mk.x + Math.cos(an + Math.sin(t * 3 + i) * 0.08) * rr, mk.y + Math.sin(an + Math.sin(t * 3 + i) * 0.08) * rr); pt(c, x + 1, y + 1, 3, '#0a0605'); pt(c, x, y, 3, q === 4 ? '#e0ccff' : '#2a1640'); } }
  }
  aro(c, aP, mk.x, mk.y, mk.r, late ? '#fff4d8' : col.aro, 0.55 + 0.45 * k, final ? 3 : 2, 0);
  aro(c, aP, mk.x, mk.y, mk.r * 0.8, late ? '#ffffff' : col.aro, 0.35 + 0.4 * k, 2, t * 0.5, 7);
  runas(c, aP, mk.x, mk.y, mk.r, t, late ? '#ffffff' : col.runa, 0.35 + 0.6 * k);
  void a;
}
/** Un sector (el a salvo del canto o el arco del barrido) con sus bordes y cheurones. */
function sector(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tAv: number, aviso: number, t: number, th: number | null) {
  const a0 = mk.a0 as number, a1 = mk.a1 as number, r = mk.r;
  if (mk.seguro) {
    // el sector a salvo: luz fría, bordes firmes y flechas que apuntan al jefe (por acá se entra)
    if (grabando(c)) { region(mk.x, mk.y, 0.8, r, a0, a1, '#a8d8ff', 0.52 + 0.14 * Math.sin(t * 6)); for (const an of [a0, a1]) recta(mk.x + Math.cos(an) * 0.8, mk.y + Math.sin(an) * 0.8, mk.x + Math.cos(an) * r, mk.y + Math.sin(an) * r, '#d8f0ff', 0.95, 3, true); }
    else {
    const [ox, oy] = aP(mk.x, mk.y); c.save(); c.globalAlpha = 0.28 + 0.12 * Math.sin(t * 6); c.fillStyle = '#a8d8ff';
    for (let rr = 1.2; rr <= r; rr += 0.55) for (let an = a0; an <= a1; an += 0.9 / rr / 3) { const [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore(); void ox; void oy;
    for (const an of [a0, a1]) { c.save(); c.globalAlpha = 0.9; for (let rr = 0.8; rr <= r; rr += 0.3) { const [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); pt(c, x + 1, y + 1, 3, '#0a0605'); pt(c, x, y, 3, '#d8f0ff'); } c.restore(); }
    }
    for (let i = 0; i < 4; i++) cheuron(c, aP, mk.x + Math.cos((a0 + a1) / 2) * (3 + i * 2.4 + ((t * 1.2) % 1) * 0.6), mk.y + Math.sin((a0 + a1) / 2) * (3 + i * 2.4 + ((t * 1.2) % 1) * 0.6), (a0 + a1) / 2 + Math.PI, '#ffffff', 0.85);
    aro(c, aP, mk.x, mk.y, r, '#a8d8ff', 0.7, 3, 0, 0, a0, a1);
    return;
  }
  // el arco del barrido: el cuarto de círculo que va a barrer, con el sentido marcado
  const k = cl(tAv / aviso), final = tAv > aviso - 0.32 && th === null, late = final && Math.floor(t * 18) % 2 === 0, col = COLORES.barrido!;
  const gl = grabando(c); if (gl) region(mk.x, mk.y, 0.6, r, a0, a1, col.relleno, 0.28 + 0.5 * k);
  else { c.save(); c.globalAlpha = 0.14 + 0.3 * k; c.fillStyle = col.relleno;
  for (let rr = 0.8; rr <= r; rr += 0.5) for (let an = a0; an <= a1; an += 0.7 / rr / 3) { const [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
  c.restore(); }
  aro(c, aP, mk.x, mk.y, r, late ? '#fff4d8' : col.aro, 0.6 + 0.4 * k, final ? 3 : 2, 0, 0, a0, a1);
  for (const an of [a0, a1]) { if (gl) { recta(mk.x + Math.cos(an) * 0.6, mk.y + Math.sin(an) * 0.6, mk.x + Math.cos(an) * r, mk.y + Math.sin(an) * r, late ? '#ffffff' : col.aro, 0.6 + 0.4 * k, final ? 3 : 2, true); continue; } c.save(); c.globalAlpha = 0.85; for (let rr = 0.6; rr <= r; rr += 0.35) { const [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); pt(c, x + 1, y + 1, 3, '#0a0605'); pt(c, x, y, 3, late ? '#ffffff' : col.aro); } c.restore(); }
  // los cheurones corren por el arco en el sentido en que va a barrer
  const s = mk.sentido ?? 1;
  for (let i = 0; i < 6; i++) { const u = (i / 6 + (th === null ? t * 0.9 : 0)) % 1, an = a0 + (a1 - a0) * (s > 0 ? u : 1 - u); for (const rr of [r * 0.45, r * 0.75]) cheuron(c, aP, mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr, an + (Math.PI / 2) * s, late ? '#ffffff' : col.runa, 0.55 + 0.4 * k); }
  // el rayo de la barrida (ya en acción): una línea de brasa blanca por delante y su estela
  if (th !== null && gl) { // (el filo de brasa y lo que deja: el sector ya barrido queda al rojo y se enfría)
    region(mk.x, mk.y, 0.6, r, s > 0 ? th - 0.55 : th, s > 0 ? th : th + 0.55, '#ff6a20', 0.75); for (let i = 3; i >= 0; i--) { const an = th - i * 0.075 * s; recta(mk.x + Math.cos(an) * 0.6, mk.y + Math.sin(an) * 0.6, mk.x + Math.cos(an) * r, mk.y + Math.sin(an) * r, i === 0 ? '#fffbe8' : i < 2 ? '#ffc060' : '#ff6a20', (1 - i / 4) * 0.95, i === 0 ? 5 : 3); }
  } else if (th !== null) {
    for (let i = 0; i < 6; i++) { const an = th - i * 0.07 * s; c.save(); c.globalAlpha = (1 - i / 6) * 0.9; for (let rr = 0.6; rr <= r; rr += 0.22) { const [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); pt(c, x, y, i === 0 ? 4 : 3, i === 0 ? '#fffbe8' : i < 3 ? '#ffc060' : '#ff6a20'); } c.restore(); }
  }
}

export function itemsJefes(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number): Item[] {
  const out: Item[] = [];
  if (G.__avisosViejos) return out;
  for (const m of j.monstruos) {
    const e = estadoDe(m); if (e && m.muerto && e.k.id === 'senor_demonio') costraOzmaren(c, j, aP, t, m, e, out); if (!e || m.muerto) continue; // (muerto Ozmaren, la lava de su costra vuelve)
    const n0 = out.length;
    itemsDe(c, j, aP, t, m, e, out);
    // (27 dic 2026) las marcas las pinta la tarjeta (render/marcas3.ts): lo del piso sale junto en dos hojas y lo que va a la altura de los cuerpos, cada cosa en su lugar del orden
    if (marcas3()) {
      const suelo = -1e6 + m.x + m.y, tel = E.tactil && Math.min(innerWidth, innerHeight) < 500, id = e.k.id, L = out.splice(n0), piso: Item[] = [], fino = tel ? 0.7 : 0;
      for (const it of L) { if (it.solo) out.push(it); else if (it.prof < -1e5 && !it.sala && it.prof - suelo >= 0.04) piso.push(it); else { const d = it.draw; out.push({ ...it, draw: () => conMarcas(c, aP, id, t, d, { fino }) }); } }
      if (piso.length) { piso.sort((a, b) => a.prof - b.prof); out.push({ prof: suelo + 0.1, draw: () => conMarcas(c, aP, id, t, () => { for (const it of piso) it.draw(); }, { fino }) }); }
      // (lo que queda bajo su cuerpo: solo las líneas, a media luz (en el esculpido, a un cuarto: a media parecía un fantasma) y recortadas a su silueta. El tablero entero encima de medio jefe era lo peor de estas peleas)
      if (!G.__avisosBajoCuerpo) out.push({ prof: m.x + m.y + 0.68, draw: () => avisosSobreCuerpo(c, j, aP, t, m, e, m, (m as any).en3d ? 0.26 : 0.5) });
      const h = j.heroe; if (!G.__avisosBajoCuerpo && !h.muerto && id === 'senor_demonio') out.push({ prof: h.x + h.y + 0.55, draw: () => avisosSobreCuerpo(c, j, aP, t, m, e, h, 0.4) });
      continue;
    }
    // (el teléfono en pelea, 19 dic 2026: los avisos del piso van en una capa con su canto oscuro y un filo de un color que no existe en
    //  la sala; ver `capaAvisos`. `__avisosContrasteViejo` los deja como antes)
    if (!G.__avisosContrasteViejo) {
      const suelo = -1e6 + m.x + m.y, esAviso = (it: Item) => !it.sala && it.prof - suelo >= 0.04 && it.prof - suelo <= 0.2;
      let hay = false; for (let i = n0; i < out.length; i++) if (esAviso(out[i]!)) { hay = true; break; }
      if (hay) {
        for (let i = out.length - 1; i >= n0; i--) if (esAviso(out[i]!)) out.splice(i, 1);
        out.push({ prof: suelo + 0.1, draw: () => capaAvisos(c, j, aP, t, m, e, esAviso) });
      }
    }
    // (jefes flojo, 18 dic) lo del piso que queda bajo el cuerpo del jefe se pinta encima de él, recortado a su silueta y a media luz: el
    // anillo de adentro del tambor de la Madre, el centro del piso caliente de Ozmaren, el cono que nace a sus pies. `__avisosBajoCuerpo`
    // vuelve a lo de antes (el cuerpo los tapaba)
    if (!G.__avisosBajoCuerpo) out.push({ prof: m.x + m.y + 0.68, draw: () => avisosSobreCuerpo(c, j, aP, t, m, e, m, (m as any).en3d ? 0.26 : 0.5) });
    // y bajo el héroe solo el piso que bebe de Ozmaren (se calienta debajo de sus pies), más suave para que el héroe se siga leyendo
    const h = j.heroe; if (!G.__avisosBajoCuerpo && !h.muerto && e.k.id === 'senor_demonio') out.push({ prof: h.x + h.y + 0.55, draw: () => avisosSobreCuerpo(c, j, aP, t, m, e, h, 0.4) });
  }
  return out;
}

/** El filo de cada jefe: un color que no hay en su sala (hielo de Hjaldur, oro de Aun-Saar, la brasa de la Abadesa...). */
const FILO_AVISO: Record<string, string> = { abadesa: '#38e8ff', rey_sin_sombra: '#38f0ff', madre_cienaga: '#ff48d8', rey_escarcha: '#ff2a3c', senor_demonio: '#40f4ff', campana_ahoga: '#ffb028', aun_saar: '#ff1a52' };
let capa: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; g: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D }[] } | null = null;
const costoCapa = { ms: 0, n: 0 };
(G as any).__capaAvisos = () => { const r = { ms: costoCapa.n ? costoCapa.ms / costoCapa.n : 0, n: costoCapa.n }; costoCapa.ms = 0; costoCapa.n = 0; return r; };
/**
 * (el teléfono en pelea, 19 dic 2026) Los avisos del piso del jefe eran hielo sobre hielo (Hjaldur), oro sobre oro (Aun-Saar) y la luz de la
 * Abadesa los lavaba. Se pintan en una capa aparte (los mismos dibujos de siempre: no cambian tiempos ni daño) y se pegan con dos cantos por
 * fuera de lo que dibujan: uno oscuro (se lee sobre lo claro) y, por fuera de ese, un filo de un color que no hay en la sala (se lee sobre
 * lo oscuro). Lo de adentro no se toca: el piso se sigue viendo. Los cantos se arman en la grilla de los puntos del mundo (a pixel, como
 * todo) y en el teléfono son más gruesos. Solo en el rectángulo de la sala alrededor del jefe.
 */
function capaAvisos(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, esAviso: (it: Item) => boolean) {
  const t0 = performance.now();
  const cw = c.canvas.width, ch = c.canvas.height; if (!cw || !ch) return;
  if (!capa) { const nuevo = (leer = false) => { const cv = document.createElement('canvas'); return { cv, c: cv.getContext('2d', leer ? { willReadFrequently: true } : undefined)! }; }; const a = nuevo(); capa = { cv: a.cv, c: a.c, g: [nuevo(true), nuevo(), nuevo(), nuevo(), nuevo()] }; }
  const K = capa;
  // el rectángulo de trabajo: la sala alrededor del jefe (15 casillas: la ola de la Campana llega a 13), en puntos del lienzo
  const T = c.getTransform(), R0 = 15, pts = [aP(m.x - R0, m.y - R0), aP(m.x + R0, m.y + R0), aP(m.x - R0, m.y + R0), aP(m.x + R0, m.y - R0)].map(([x, y]) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f]);
  const tel = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 500;
  // (la grilla: en el teléfono cada celda son 2 puntos del mundo, así los cantos salen de 2 y 2 con la cuarta parte del trabajo; en el PC
  //  y el iPad un punto del mundo y nunca menos de 2 del lienzo)
  const sc = tel ? Math.max(1, Math.round(Math.abs(T.a))) * 2 : Math.max(2, Math.round(Math.abs(T.a))), k = 1, kf = 1, cierre = tel ? 1 : 2, pad = (k + kf + cierre + 1) * sc;
  const x0 = Math.max(0, Math.floor(Math.min(...pts.map((q) => q[0])) - pad)), y0 = Math.max(0, Math.floor(Math.min(...pts.map((q) => q[1])) - pad));
  const x1 = Math.min(cw, Math.ceil(Math.max(...pts.map((q) => q[0])) + pad)), y1 = Math.min(ch, Math.ceil(Math.max(...pts.map((q) => q[1])) + pad));
  const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
  const gw = Math.ceil(w / sc), gh = Math.ceil(h / sc);
  if (K.cv.width < w || K.cv.height < h) { K.cv.width = Math.max(K.cv.width, w); K.cv.height = Math.max(K.cv.height, h); }
  for (const q of K.g) if (q.cv.width < gw || q.cv.height < gh) { q.cv.width = Math.max(q.cv.width, gw); q.cv.height = Math.max(q.cv.height, gh); }
  const L = K.c; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.clearRect(0, 0, w, h);
  L.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); L.imageSmoothingEnabled = false;
  const tmp: Item[] = []; itemsDe(L, j, aP, t, m, e, tmp, true);
  for (const it of tmp.filter(esAviso).sort((a, b) => a.prof - b.prof)) it.draw();
  L.setTransform(1, 0, 0, 1, 0, 0);
  // en la grilla del mundo: lo que se dibujó con fuerza (alfa de 0,45 o más: el tramado tenue de un relleno no se rodea punto por punto),
  // cerrado (F, crecido 2), y los dos cantos por fuera: el oscuro (F crecido k) y el filo (k + kf)
  const fc = FILO_AVISO[e.k.id] ?? '#ff2a3c', fr = parseInt(fc.slice(1, 3), 16), fg = parseInt(fc.slice(3, 5), 16), fb = parseInt(fc.slice(5, 7), 16);
  const pega = (filo: HTMLCanvasElement) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(filo, 0, 0, gw, gh, x0, y0, gw * sc, gh * sc); c.globalAlpha = 1; c.drawImage(K.cv, 0, 0, w, h, x0, y0, w, h); c.restore(); costoCapa.ms += performance.now() - t0; costoCapa.n++; };
  // (25 dic 2026) en un PC con tarjeta los cantos los hace ella (render/filo_gl.ts): leer la capa paraba el juego en cada cuadro del aviso
  const enT = leeEnHilo() && !G.__filoCPU ? filoEnTarjeta(K.cv, w, h, gw, gh, sc, cierre, k, kf, [fr, fg, fb]) : null; if (enT) { pega(enT); return; }
  const [B, , , , R] = K.g as [typeof K.g[0], typeof K.g[0], typeof K.g[0], typeof K.g[0], typeof K.g[0]];
  B.c.setTransform(1, 0, 0, 1, 0, 0); B.c.globalAlpha = 1; B.c.globalCompositeOperation = 'copy'; B.c.imageSmoothingEnabled = true;
  B.c.drawImage(K.cv, 0, 0, w, h, 0, 0, w / sc, h / sc); B.c.globalCompositeOperation = 'source-over';
  const n = gw * gh, px = B.c.getImageData(0, 0, gw, gh).data;
  let a = new Uint8Array(n); for (let q = 0; q < n; q++) a[q] = px[q * 4 + 3]! >= 115 ? 1 : 0;
  const crece = (src: Uint8Array, r: number) => { // (máximo en un cuadrado de lado 2r + 1: por filas y por columnas)
    const tmp = new Uint8Array(n), out = new Uint8Array(n);
    for (let y = 0; y < gh; y++) { const o = y * gw; let cnt = 0; for (let x = 0; x < Math.min(gw, r); x++) cnt += src[o + x]!; for (let x = 0; x < gw; x++) { if (x + r < gw) cnt += src[o + x + r]!; if (x - r - 1 >= 0) cnt -= src[o + x - r - 1]!; tmp[o + x] = cnt > 0 ? 1 : 0; } }
    for (let x = 0; x < gw; x++) { let cnt = 0; for (let y = 0; y < Math.min(gh, r); y++) cnt += tmp[y * gw + x]!; for (let y = 0; y < gh; y++) { if (y + r < gh) cnt += tmp[(y + r) * gw + x]!; if (y - r - 1 >= 0) cnt -= tmp[(y - r - 1) * gw + x]!; out[y * gw + x] = cnt > 0 ? 1 : 0; } }
    return out; };
  const F = crece(a, cierre), D1 = crece(F, k), D2 = crece(D1, kf); a = new Uint8Array(0);
  const im = R.c.createImageData(gw, gh), d = im.data;
  for (let q = 0; q < n; q++) { if (F[q] || !D2[q]) continue; const o = q * 4; if (D1[q]) { d[o] = 5; d[o + 1] = 3; d[o + 2] = 2; d[o + 3] = 230; } else { d[o] = fr; d[o + 1] = fg; d[o + 2] = fb; d[o + 3] = 215; } }
  R.c.setTransform(1, 0, 0, 1, 0, 0); R.c.putImageData(im, 0, 0);
  pega(R.cv);
  // (pruebas) la misma capa por la tarjeta, punto por punto
  if (G.__filoCompara) { const v = filoEnTarjeta(K.cv, w, h, gw, gh, sc, cierre, k, kf, [fr, fg, fb]); if (v) { const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!; x.canvas.width = gw; x.canvas.height = gh; x.drawImage(v, 0, 0, gw, gh, 0, 0, gw, gh); const p2 = x.getImageData(0, 0, gw, gh).data; let dif = 0, tot = 0; for (let q = 0; q < n; q++) { const o = q * 4, a1 = d[o + 3]! > 100, a2 = p2[o + 3]! > 100; if (a1 || a2) { tot++; if (a1 !== a2 || (a1 && Math.abs(d[o]! - p2[o]!) > 12)) dif++; } } (G.__filoCompara as any[]).push([e.k.id, tot, dif]); } }
}

let fantasma: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D } | null = null;
/** Pinta los avisos de piso del jefe en un lienzo del tamaño de su cuerpo, los recorta a la silueta del cuadro que se dibujó y los pega
 *  encima a media luz (se lee el aviso y se sigue viendo el cuerpo). */
function avisosSobreCuerpo(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, quien: { x: number; y: number }, alfa: number) {
  const dc = (quien as any).__dibCuerpo as { q: any; px: number; py: number; esc: number; t: number } | undefined; if (!dc || dc.t !== t) return;
  const q = dc.q, im = imagenViva(q); if (!im) return;
  const w = Math.ceil(q.w * dc.esc) + 2, h = Math.ceil(q.h * dc.esc) + 2; if (w < 4 || h < 4 || w > 2400 || h > 2400) return;
  const x0 = Math.floor(dc.px - q.ax * dc.esc), y0 = Math.floor(dc.py - q.ay * dc.esc);
  const piso: Item[] = [], aP2: AP = (x, y) => { const [a, b] = aP(x, y); return [a - x0, b - y0]; };
  if (!fantasma) { const cv = document.createElement('canvas'); fantasma = { cv, c: cv.getContext('2d')! }; }
  const F = fantasma; if (F.cv.width < w || F.cv.height < h) { F.cv.width = Math.max(F.cv.width, w); F.cv.height = Math.max(F.cv.height, h); }
  F.c.setTransform(1, 0, 0, 1, 0, 0); F.c.globalCompositeOperation = 'source-over'; F.c.globalAlpha = 1; F.c.clearRect(0, 0, w, h);
  F.c.save(); F.c.beginPath(); F.c.rect(0, 0, w, h); F.c.clip();
  itemsDe(F.c, j, aP2, t, m, e, piso, true);
  const sus = piso.filter((it) => it.prof < -1e5 && !it.sala && (quien === m || it.heroe)).sort((a, b) => a.prof - b.prof);
  if (!sus.length) { F.c.restore(); return; }
  if (marcas3()) conMarcas(F.c, aP2, e.k.id, t, () => { for (const it of sus) it.draw(); }, { soloLineas: true }); else for (const it of sus) it.draw();
  F.c.restore();
  // el recorte: solo lo que cae sobre el cuerpo dibujado
  F.c.globalCompositeOperation = 'destination-in';
  F.c.drawImage(im, q.x, q.y, q.w, q.h, dc.px - q.ax * dc.esc - x0, dc.py - q.ay * dc.esc - y0, q.w * dc.esc, q.h * dc.esc);
  F.c.globalCompositeOperation = 'source-over';
  c.save(); c.globalAlpha = alfa; c.drawImage(F.cv, 0, 0, w, h, x0, y0, w, h); c.restore();
}

function itemsDe(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[], soloPiso = false) {
  {
    const suelo = -1e6 + m.x + m.y;
    // ---- el pozo que se abre en el medio de la sala
    if (e.pozoK > 0 && e.k.pozo !== 'marea' && e.k.pozo !== 'gloria') out.push({ prof: suelo - 0.5, sala: true, draw: () => (e.k.pozo === 'sol' ? ojoSol(c, aP, e, t) : e.k.pozo === 'tambor' ? tamborSala(c, aP, e, t) : e.k.pozo === 'herida' ? heridaSala(c, aP, e, t) : pozo(c, aP, e, t)) });
    // ---- los sellos del ataque que avisa
    const a = e.at;
    if (a && a.fase !== 'ir' && a.fase !== 'recupera' || (a && a.fase === 'recupera' && !a.d.cortado)) {
      out.push({ prof: suelo + 0.1, draw: () => marcas(c, aP, a!, t) });
    }
    // ---- las brasas del techo y el charco que queda
    for (const hj of e.hijos) {
      if (hj.k === 'sombra') {
        if (hj.hecho) { out.push({ prof: suelo + 0.05, draw: () => { rellena(c, aP, hj.x, hj.y, hj.r, 1, '#2a1208', 0.4 * (1 - cl((hj.t - hj.aviso) / 0.6)), 2); } }); continue; }
        const k = cl(hj.t / hj.aviso);
        out.push({ prof: suelo + 0.1, draw: () => {
          const fin = hj.t > hj.aviso - 0.3, late = fin && Math.floor(t * 18) % 2 === 0;
          rellena(c, aP, hj.x, hj.y, hj.r, 0.35 + 0.65 * k, '#120608', 0.55 + 0.3 * k, 2);
          aro(c, aP, hj.x, hj.y, hj.r * (1.4 - 0.4 * k), late ? '#fff4d8' : '#ff7a30', 0.4 + 0.5 * k, 2);
          aro(c, aP, hj.x, hj.y, hj.r, late ? '#ffffff' : '#ffb060', 0.4 + 0.6 * k, 2, 0, 5);
        } });
        // la brasa que cae en el último tramo: baja desde arriba con su estela y se ve venir por la sombra
        if (hj.t > hj.aviso - 0.4) out.push({ prof: hj.x + hj.y + 0.6, draw: () => {
          const u = cl((hj.t - (hj.aviso - 0.4)) / 0.4), [x, y] = aP(hj.x, hj.y), yy = y - (1 - u) * (1 - u) * 190; if (!G.__avisosDePuntos && (brasaCae(c, x, yy - 6, 6.5, t + hj.x, 1 - u) || bolaEn(c, 'fuego', x, yy - 6, 1, 1, 8, t + hj.x))) return;
          for (let i = 5; i >= 0; i--) { const q = yy - i * 7 - 2; pt(c, x - 1 + 1, q + 1, i ? 3 : 5, '#0a0605'); pt(c, x - 1, q, i ? 3 : 5, i === 0 ? '#fff0b0' : i < 3 ? '#ffa030' : '#ff5a1e'); }
        } });
      } else if (hj.k === 'acecho') {
        out.push({ prof: suelo + 0.09, draw: () => acecho(c, aP, hj, t) });
        if (marcas3()) out.push({ prof: hj.x + hj.y + 0.2, solo: true, draw: () => { const hunde = hj.hecho ? cl((hj.dur + 0.4 - hj.t) / 0.9) : 1, ent = cl(hj.t / Math.max(0.2, hj.aviso)) * hunde, [x, y] = aP(hj.x, hj.y); if (ent > 0.05) sombraRey(c, x, y, ent, t + hj.x, j.heroe.x - hj.x - (j.heroe.y - hj.y) < 0); } }); // (la silueta del rey, de pie en su charco y estirando la mano hacia vos)
      } else if (hj.est === 'barro') {
        out.push({ prof: suelo + 0.08, draw: () => charcoBarro(c, aP, hj, t) });
      } else {
        const k = cl(1 - (hj.t - hj.dur + 0.4) / 0.4);
        out.push({ prof: suelo + 0.08, draw: () => {
          const a2 = hj.t > hj.dur ? k : 1;
          if (grabando(c)) { materia('brasas', hj.x, hj.y, 0, hj.r * 1.06, 0, TAU, 0.95 * a2 * cl(hj.t / 0.2), 0.7 + 0.3 * Math.sin(t * 3 + hj.x), hj.x * 3.7 % 1); curva(hj.x, hj.y, hj.r, '#ff7a30', 0.55 * a2, 2, t * 0.3, 0); return; }
          rellena(c, aP, hj.x, hj.y, hj.r, 1, '#3a1204', 0.5 * a2, 2);
          aro(c, aP, hj.x, hj.y, hj.r, '#ff7a30', 0.8 * a2, 2, t * 0.3, 9);
          for (let i = 0; i < 9; i++) { const an = i * 2.4 + t * 1.4, rr = hj.r * (0.2 + 0.7 * ((i * 0.37 + t * 0.8) % 1)), [x, y] = aP(hj.x + Math.cos(an) * rr, hj.y + Math.sin(an) * rr * 0.9); const al = 6 + 7 * Math.abs(Math.sin(t * 9 + i)); pt(c, x, y - al, 3, '#ffd070'); pt(c, x, y - al * 0.5, 3, '#ff7a30'); pt(c, x, y, 3, '#c83410'); }
        } });
      }
    }
    // ---- lo propio de la Madre Ciénaga (render/jefe_madre_mundo.ts): anillos del tambor, huevos, barro y la boca de la nana
    if (e.k.id === 'madre_cienaga') itemsMadre(c, j, aP, t, m, e, out);
    // ---- lo propio de Hjaldur (render/jefe_hjaldur_mundo.ts): el hielo del piso, el aliento, el hachazo y el quiebre
    if (e.k.id === 'rey_escarcha') itemsHjaldur(c, j, aP, t, m, e, out);
    // ---- lo propio de Ozmaren (render/jefe_ozmaren_mundo.ts): el piso que bebe, los rescoldos, el aliento, el martillo y la Sed
    if (e.k.id === 'senor_demonio') itemsOzmaren(c, j, aP, t, m, e, out);
    // ---- lo propio de la Campana (render/jefe_campana_mundo.ts) y de Aun-Saar (render/jefe_aunsaar_mundo.ts)
    if (e.k.id === 'campana_ahoga') itemsCampana(c, j, aP, t, m, e, out);
    if (e.k.id === 'aun_saar') itemsAunSaar(c, j, aP, t, m, e, out);
    // ---- el humo del incensario
    for (const hu of e.humos) humo(c, aP, hu, t, out);
    // ---- lo que va sobre el cuerpo: la barra del canto, la brasa en las manos, la marca de vulnerable
    if (!soloPiso) out.push({ prof: m.x + m.y + 0.7, draw: () => cuerpo(c, aP, m, e, t) });
  }
}

function marcas(c: CanvasRenderingContext2D, aP: AP, a: Ataque, t: number) {
  const enAviso = a.fase === 'aviso', tAv = enAviso ? a.t : a.aviso;
  const th = a.fase === 'accion' && a.d.th !== undefined ? (a.d.th as number) : null;
  for (const mk of a.marcas) {
    if (mk.propio) continue; // (lo dibuja el archivo del kit)
    if (mk.f === 'linea') { if (a.fase !== 'recupera') linea(c, aP, mk, tAv, a.aviso, t, a.fase === 'accion' ? cl((a.d.frente as number) ?? 0) : null, a.fase === 'accion' ? a.t / a.accion : 0); continue; }
    if (mk.f === 'sector') { if (a.fase === 'recupera') continue; sector(c, aP, mk, tAv, a.aviso, t, mk.est === 'barrido' && a.fase === 'accion' ? th ?? (mk.a0 as number) : null); continue; }
    if (a.fase === 'recupera' && !mk.hecho) continue;
    if (a.fase === 'accion' && (mk.est === 'nova' || mk.est === 'sol')) { aro(c, aP, mk.x, mk.y, mk.r * cl(a.t / 0.45), mk.est === 'sol' ? '#ffe28a' : '#ff9a40', 0.85 * (1 - cl(a.t / a.accion)), 3); continue; }
    if (a.fase === 'accion' && mk.est === 'refugio') { aro(c, aP, mk.x, mk.y, mk.r, '#a8d8ff', 0.8 * (1 - cl(a.t / a.accion)), 3); continue; }
    sello(c, aP, mk, tAv, a.aviso, t, mk.hecho ? cl((a.fase === 'accion' ? a.t - mk.cae : a.t + a.accion - mk.cae) / 0.7) : 0);
  }
}

/** La línea del cetro de Khamer-Ul: una franja de sol en el piso (relleno tramado de oro, cantos firmes, cheurones que corren hacia
 *  afuera) que se clava a la mitad del aviso y termina con el borde blanco que late. En la acción, el rayo que sale del cetro y corre. */
function linea(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tAv: number, aviso: number, t: number, frente: number | null, uAcc: number) {
  const col = COLORES[mk.est] ?? COLORES.cetro!, an = mk.ang as number, ux = Math.cos(an), uy = Math.sin(an), w = mk.w as number, r = mk.r;
  const k = cl(tAv / aviso), final = frente === null && tAv > aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  const P = (s: number, q: number) => aP(mk.x + ux * s - uy * q, mk.y + uy * s + ux * q);
  if (grabando(c)) {
    const lado = (s0: number, s1: number, q: number, cc: string, al: number, g: number, au = false) => recta(mk.x + ux * s0 - uy * q, mk.y + uy * s0 + ux * q, mk.x + ux * s1 - uy * q, mk.y + uy * s1 + ux * q, cc, al, g, au);
    if (frente === null) {
      franja(mk.x, mk.y, an, 0.6, 0.6 + (r - 0.6) * (0.25 + 0.75 * k), w, col.relleno, 0.4 + 0.45 * k); franja(mk.x, mk.y, an, 0.6, r, w, col.relleno, 0.22);
      for (const q of [-w, w]) lado(0.6, r, q, late ? '#ffffff' : col.aro, 0.65 + 0.35 * k, final ? 3 : 2, true); recta(mk.x + ux * r + uy * w, mk.y + uy * r - ux * w, mk.x + ux * r - uy * w, mk.y + uy * r + ux * w, late ? '#ffffff' : col.aro, 0.9, 3, true);
      for (let i = 0; i < 5; i++) { const s = 1 + ((i / 5 + t * 0.9) % 1) * (r - 1.2); flecha(mk.x + ux * s, mk.y + uy * s, an, late ? '#ffffff' : col.runa, (0.5 + 0.45 * k) * Math.sin(((i / 5 + t * 0.9) % 1) * Math.PI)); }
      return;
    }
    const hasta = r * frente, apaga = cl(1 - (uAcc - 0.6) / 0.4); if (hasta < 0.7) return; franja(mk.x, mk.y, an, 0.5, hasta, w, '#ffb030', 0.95 * apaga); franja(mk.x, mk.y, an, Math.max(0.5, hasta - 1.6), hasta, w * 0.8, '#fffbe8', 0.9 * apaga);
    lado(0.5, hasta, 0, '#fffbe8', apaga, 6); for (const q of [-w * 0.5, w * 0.5]) lado(0.5, hasta, q, '#ffd860', 0.85 * apaga, 3); for (const q of [-w, w]) lado(0.5, hasta, q, '#ff9a30', 0.6 * apaga, 2); return;
  }
  if (frente === null) {
    c.save(); c.globalAlpha = 0.16 + 0.34 * k; c.fillStyle = col.relleno;
    for (let s = 0.6; s <= r; s += 0.3) for (let q = -w; q <= w; q += 0.28) { const [x, y] = P(s, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore();
    for (const q of [-w, w]) { c.save(); c.globalAlpha = 0.6 + 0.4 * k; for (let s = 0.6; s <= r; s += 0.28) { const [x, y] = P(s, q); pt(c, x + 1, y + 1, final ? 3 : 2, '#0a0605'); pt(c, x, y, final ? 3 : 2, late ? '#ffffff' : col.aro); } c.restore(); }
    // la punta: un tope que cierra la franja (hasta acá llega)
    c.save(); c.globalAlpha = 0.85; for (let q = -w; q <= w; q += 0.2) { const [x, y] = P(r, q); pt(c, x + 1, y + 1, 3, '#0a0605'); pt(c, x, y, 3, late ? '#ffffff' : col.aro); } c.restore();
    for (let i = 0; i < 5; i++) { const s = 1 + ((i / 5 + t * 0.9) % 1) * (r - 1.2); cheuron(c, aP, mk.x + ux * s, mk.y + uy * s, an, late ? '#ffffff' : col.runa, 0.5 + 0.45 * k); }
    return;
  }
  // el rayo: el núcleo blanco hasta el frente y la franja que se apaga detrás
  const hasta = r * frente, apaga = cl(1 - (uAcc - 0.6) / 0.4);
  for (const [q, g, cc, al] of [[0, 4, '#fffbe8', 1], [w * 0.45, 3, '#ffd860', 0.85], [-w * 0.45, 3, '#ffd860', 0.85], [w * 0.85, 2, '#ff9a30', 0.6], [-w * 0.85, 2, '#ff9a30', 0.6]] as [number, number, string, number][]) {
    c.save(); c.globalAlpha = al * apaga; for (let s = 0.5; s <= hasta; s += 0.2) { const [x, y] = P(s, q); pt(c, x, y, g, cc); } c.restore();
  }
}
/** El ojo del sol de la sala de Khamer-Ul (desde la fase 2, donde estaba el pozo de la Abadesa): un disco de luz de oro en el piso con
 *  sus rayos, que en la fase 3 se apaga a un rojo de brasa vieja (la sombra volvió). */
function ojoSol(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const [cx, cy] = e.pozo, k = e.pozoK, R = 2.3 * k, tarde = e.fase >= 2;
  const fuerte = tarde ? '#a8501c' : '#ffd060', suave = tarde ? '#5a2410' : '#ffb030', hueso = tarde ? '#d08040' : '#fff4c8';
  const fl = grabando(c) ? 0.55 : 1; rellena(c, aP, cx, cy, R, 1, suave, (0.18 + 0.06 * Math.sin(t * 1.8)) * fl, 3);
  rellena(c, aP, cx, cy, R, 0.55, fuerte, (0.16 + 0.06 * Math.sin(t * 2.4 + 1)) * fl, 3);
  aro(c, aP, cx, cy, R, fuerte, 0.85 * (fl < 1 ? 0.75 : 1), 3, 0, 0);
  aro(c, aP, cx, cy, R * 0.62, hueso, 0.55, 2, t * 0.3, 8);
  if (grabando(c)) { for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU + t * 0.12, largo = (i % 2 ? 0.9 : 1.6) * k, x = Math.cos(an), y = Math.sin(an); recta(cx + x * R * 1.08, cy + y * R * 1.08, cx + x * (R * 1.08 + largo * 0.45), cy + y * (R * 1.08 + largo * 0.45), hueso, 0.75 * k, 3); recta(cx + x * (R * 1.08 + largo * 0.4), cy + y * (R * 1.08 + largo * 0.4), cx + x * (R * 1.08 + largo), cy + y * (R * 1.08 + largo), fuerte, 0.6 * k, 2); } return; }
  for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU + t * 0.12, largo = (i % 2 ? 0.9 : 1.6) * k; for (let s = 0; s < 6; s++) { const rr = R * 1.08 + (s / 6) * largo, [x, y] = aP(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); pt(c, x + 1, y + 1, 2, '#0a0605'); pt(c, x, y, 2, s < 2 ? hueso : fuerte); } }
}
/** La sombra suelta de Khamer-Ul (fase 3): un charco negro con canto violeta que camina y, parada encima, la sombra del rey (una figura
 *  negra con su corona y los ojos de oro apagado, recortada en violeta) que se inclina hacia donde va. Cuando agarra se hunde. */
function acecho(c: CanvasRenderingContext2D, aP: AP, hj: { x: number; y: number; r: number; t: number; aviso: number; dur: number; hecho?: boolean }, t: number) {
  const hunde = hj.hecho ? cl((hj.dur + 0.4 - hj.t) / 0.9) : 1, ent = cl(hj.t / Math.max(0.2, hj.aviso)) * hunde, r = hj.r * (0.5 + 0.5 * ent);
  if (grabando(c)) { // (el charco negro que hierve; la silueta parada encima va aparte, a la altura de los cuerpos)
    materia('sombra', hj.x, hj.y, 0, r * 1.12, 0, TAU, 0.95 * ent, 0.5); curva(hj.x, hj.y, r, '#b890ff', (0.6 + 0.3 * Math.sin(t * 7)) * ent, 3); curva(hj.x, hj.y, r * 0.7, '#5a3a90', 0.7 * ent, 2, -t * 0.8, 6); return;
  }
  rellena(c, aP, hj.x, hj.y, r * 1.15, 1, '#000000', 0.35 * ent, 2);
  rellena(c, aP, hj.x, hj.y, r, 1, '#06030a', 0.85 * ent, 2);
  aro(c, aP, hj.x, hj.y, r, '#b890ff', (0.6 + 0.3 * Math.sin(t * 7)) * ent, 3, t * 0.5, 0);
  aro(c, aP, hj.x, hj.y, r * 0.7, '#5a3a90', 0.7 * ent, 2, -t * 0.8, 6);
  const [x, y] = aP(hj.x, hj.y), H = Math.round(46 * ent), inc = Math.sin(t * 2.2) * 3;
  if (H < 4) return;
  c.save();
  // la figura: hombros, manto que se abre abajo, cabeza y corona de tres puntas; primero el canto violeta, después el negro
  const fila = (yy: number, ww: number, col: string, dx = 0) => { c.fillStyle = col; c.fillRect(Math.round(x - ww / 2 + dx + inc * (1 - yy / H)), Math.round(y - yy), Math.max(1, Math.round(ww)), 2); };
  for (const [pad, col, al] of [[2, '#9a70e0', 0.85], [0, '#0a0412', 0.95]] as [number, string, number][]) {
    c.globalAlpha = al * ent;
    for (let yy = 0; yy < H * 0.78; yy += 2) { const u = yy / (H * 0.78), ww = (u < 0.75 ? 18 - u * 6 : 13) + pad * 2; fila(yy, ww, col); }
    for (let yy = Math.round(H * 0.78); yy < H * 0.94; yy += 2) { const u = (yy - H * 0.78) / (H * 0.16), ww = 8 * Math.sin(Math.PI * (0.15 + 0.85 * u)) + 2 + pad * 2; fila(yy, ww, col); }
    for (const dx of [-4, 0, 4]) for (let q = 0; q < (dx ? 6 : 8) + pad; q += 2) { c.fillStyle = col; c.fillRect(Math.round(x + dx - 1 - pad / 2 + inc * 0.1), Math.round(y - H * 0.92 - q), 2 + pad, 2); }
  }
  c.globalAlpha = ent; for (const dx of [-3, 2]) { pt(c, x + dx + inc * 0.15, y - H * 0.86, 2, '#e0b040'); }
  // jirones que se le van del canto
  for (let i = 0; i < 8; i++) { const u = (t * 0.9 + i * 0.125) % 1, lado = i % 2 ? 1 : -1; c.globalAlpha = (1 - u) * 0.7 * ent; pt(c, x + lado * (8 + u * 6) + Math.sin(t * 4 + i) * 2, y - H * (0.2 + 0.7 * ((i * 0.37) % 1)) - u * 10, 3, i % 3 ? '#1a0c2a' : '#6a48a0'); }
  c.restore();
}
/** El pozo del medio de la sala: boca oscura con el borde de roca rota, las grietas que brillan y la brasa de abajo que respira. */
function pozo(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const [cx, cy] = e.pozo, k = e.pozoK, R = 2.5 * k;
  c.save();
  // la boca
  c.beginPath(); for (let i = 0; i <= 32; i++) { const an = (i / 32) * TAU, r = R * (1 + 0.06 * Math.sin(an * 5 + 1)); const [x, y] = aP(cx + Math.cos(an) * r, cy + Math.sin(an) * r); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.closePath(); c.fillStyle = '#060303'; c.globalAlpha = 0.94; c.fill();
  c.restore();
  if (grabando(c)) { // (el labio de roca al rojo, la brasa que respira en lo hondo y las grietas que salen)
    materia('brasas', cx, cy, R * 0.94, R * 1.32, 0, TAU, 0.95 * cl(k * 2), 0.75 + 0.25 * Math.sin(t * 2.2)); disco(cx, cy, R * 0.97, '#0a0302', 0.95 * cl(k * 2)); disco(cx, cy, R * (0.66 + 0.05 * Math.sin(t * 2)), '#e03a10', 0.34 + 0.12 * Math.sin(t * 2.6)); disco(cx, cy, R * 0.36, '#ffb050', 0.34 + 0.12 * Math.sin(t * 3.4 + 1)); curva(cx, cy, R, '#ff8a3a', 0.85 * cl(k * 2), 3);
    for (let i = 0; i < 9; i++) { let an = i * 0.7 + 0.3, x = cx + Math.cos(an) * R * 1.12, y = cy + Math.sin(an) * R * 1.12; const largo = (0.8 + (i % 3) * 0.55) * k * 1.4; for (let s = 0; s < 3; s++) { an += Math.sin(i * 5.3 + s * 2.7) * 0.5; const nx = x + Math.cos(an) * largo / 3, ny = y + Math.sin(an) * largo / 3; recta(x, y, nx, ny, s < 1 ? '#ff9a40' : s < 2 ? '#e0501a' : '#8a2c10', 0.85 * (1 - s * 0.2), 2.4 - s * 0.5); x = nx; y = ny; } }
    return;
  }
  // la brasa de abajo, que respira
  rellena(c, aP, cx, cy, R, 0.75 + 0.08 * Math.sin(t * 2), '#e03a10', 0.22 + 0.12 * Math.sin(t * 2.6), 3);
  rellena(c, aP, cx, cy, R, 0.4, '#ffb050', 0.18 + 0.1 * Math.sin(t * 3.4 + 1), 3);
  aro(c, aP, cx, cy, R, '#ff7a30', 0.9, 3, 0, 0);
  aro(c, aP, cx, cy, R * 1.12, '#3a1a10', 0.9, 3, 0, 5);
  // las grietas que salen de la boca
  for (let i = 0; i < 9; i++) { const an = i * 0.7 + 0.3, largo = (0.8 + (i % 3) * 0.55) * k; for (let s = 0; s < 8; s++) { const r = R * 1.05 + (s / 8) * largo * 1.4, a2 = an + Math.sin(s * 1.3 + i) * 0.1, [x, y] = aP(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r); pt(c, x + 1, y + 1, 2, '#0a0605'); pt(c, x, y, 2, s < 3 ? '#ff8a30' : '#a83a14'); } }
}
/** El humo del incensario: mientras dura, el héroe adentro no ve bien. (27 dic 2026) Eran 38 cuadros macizos que subían; ahora son nubes simuladas (render/llamas.ts) que hierven y se arrastran, unas detrás y
 *  otras delante de quien está adentro, y los hilos del incienso que suben torciéndose. `__humoCuadros` vuelve a lo de antes, que también queda mientras bajan las hojas. */
function humo(c: CanvasRenderingContext2D, aP: AP, hu: { x: number; y: number; r: number; t: number; dur: number }, t: number, out: { prof: number; draw: () => void }[]) {
  if ((window as any).__humoCuadros || !llamasListas()) { out.push({ prof: hu.x + hu.y + 0.9, draw: () => humoCuadros(c, aP, hu, t) }); return; }
  const a = cl(hu.t / 0.4) * (hu.t < hu.dur ? 1 : cl(1 - (hu.t - hu.dur) / 0.8)); if (a < 0.02) return; const abre = 0.55 + 0.45 * cl(hu.t / 0.7);
  for (let i = 0; i < 6; i++) {
    const an = i * 1.0472 + 0.4 + t * 0.1, rr = i % 2 ? hu.r * 0.72 * abre : hu.r * 0.34 * abre, X = hu.x + Math.cos(an) * rr, Y = hu.y + Math.sin(an) * rr;
    out.push({ prof: X + Y + 0.4, draw: () => { const [x, y] = aP(X, Y); pintaFx(c, 'nube_m', 'incienso', cuadroLazo('nube_m', t * 0.85, i * 9 + 3), x, y - 2 - (i % 3) * 5 - 6 * abre, { alfa: (i % 2 ? 0.66 : 0.54) * a, espejo: !!(i & 2) }); } });
  }
  out.push({ prof: hu.x + hu.y + 1.1, draw: () => { // (los hilos: nacen donde cayó el incensario, se tuercen más cuanto más arriba y se deshacen)
    c.save(); for (let i = 0; i < 5; i++) { const [bx, by] = aP(hu.x + Math.cos(i * 2.4) * 0.5, hu.y + Math.sin(i * 2.4) * 0.5), H = 58 + (i % 3) * 16; for (let s = 0; s < H; s++) { const u = s / H, x = bx + Math.sin(s * 0.09 - t * 2.1 + i * 1.7) * (1.5 + 9 * u) + Math.sin(s * 0.037 - t * 0.9 + i) * 7 * u; c.globalAlpha = a * 0.42 * Math.sin(Math.min(1, u * 1.6 + 0.12) * Math.PI) * (1 - u * 0.5); c.fillStyle = u < 0.22 ? '#d4925a' : u < 0.55 ? '#c6b6a4' : '#9a8c7e'; c.fillRect(Math.round(x), Math.round(by - 8 - s), u > 0.5 ? 2 : 1, 1); } } c.restore();
  } });
}
function humoCuadros(c: CanvasRenderingContext2D, aP: AP, hu: { x: number; y: number; r: number; t: number; dur: number }, t: number) {
  const vida = hu.t < hu.dur ? 1 : 1 - (hu.t - hu.dur) / 0.8, ent = cl(hu.t / 0.3);
  c.save();
  for (let i = 0; i < 38; i++) {
    const an = i * 2.399, rr = Math.sqrt((i + 0.5) / 38) * hu.r * 0.95, u = (t * 0.35 + i * 0.173) % 1;
    const [x, y] = aP(hu.x + Math.cos(an + t * 0.15) * rr, hu.y + Math.sin(an + t * 0.15) * rr), s = 6 + Math.round(5 * Math.sin(u * Math.PI) * ent);
    c.globalAlpha = 0.5 * vida * Math.sin(u * Math.PI) * ent;
    c.fillStyle = '#0a0806'; c.fillRect(Math.round(x - s / 2) + 1, Math.round(y - 10 - u * 26 - s / 2) + 1, s, s);
    c.fillStyle = i % 3 ? '#8a8272' : '#b8b09a'; c.fillRect(Math.round(x - s / 2), Math.round(y - 10 - u * 26 - s / 2), s, s);
  }
  c.restore();
}
/** Lo más arriba que puede ir una barra sobre el jefe (puntos del mundo): por debajo de su dintel, siempre a la vista. */
export const TOPE_BARRA = () => (hud.jefe ? hud.jefe[1] + hud.jefe[3] + 14 : 84) / ZM;
/** Cuánto hay que subir lo que va encima del jefe (las barras están pensadas para 104 puntos de cuerpo): con su cuerpo 3D, justo por encima de la corona, el abanico o los cuernos. */
export function sobre3d(m: any, esc: number, alto: number): number { const c = cimaJefe3d(m); return c === null ? alto : Math.max(alto, c + 16 - 104 * esc); }
/** Sobre el cuerpo: la barra del canto (con lo que falta para cortarlo), la brasa en las manos y las estrellas del que queda vulnerable. */
function cuerpo(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, e: Estado, t: number) {
  const [px, py] = aP(m.x, m.y), esc = m.escala ?? 1, alto0 = ((m as any).alto ?? 0) as number, alto3 = cimaJefe3d(m), alto = sobre3d(m, esc, alto0); // (con cuerpo 3D: por encima de su cabeza de verdad)
  const a = e.at;
  if (a && a.def.id === 'canto' && a.fase === 'aviso') {
    const w = 64, h = 7, x = Math.round(px - w / 2), y = Math.max(TOPE_BARRA(), Math.round(py - 104 * esc - alto)), k = cl(a.t / a.aviso);
    if (!G.__avisosDePuntos) { const corta = Math.min(1, ((a.d.acum as number) / m.vidaMax) / 0.032); barraForja(c, px, y, k, TONOS.brasa, a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0, t, { k: corta, col: e.manto > 0 ? '#7a6a58' : corta >= 1 ? '#ffffff' : '#ff4a30' }); for (let i = 0; i < 4; i++) { const u = (t * 0.55 + i / 4) % 1; lucero(c, px - 24 + i * 16 + Math.sin(u * 6 + i) * 4, y - 9 - u * 24, 3, '#ffcf80', Math.sin(u * Math.PI) * 0.85); } }
    else { c.save(); c.fillStyle = '#0a0605'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#2a1608'; c.fillRect(x, y, w, h);
    c.fillStyle = '#ffd070'; c.fillRect(x, y, Math.round(w * k), h); c.fillStyle = '#fff2c0'; c.fillRect(x, y, Math.round(w * k), 2);
    for (let i = 1; i < 8; i++) { c.fillStyle = '#0a0605'; c.fillRect(x + Math.round((w * i) / 8), y, 1, h); }
    // lo que falta para cortarlo: una raya roja debajo con lo que le quitaron
    const cortar = Math.min(1, ((a.d.acum as number) / m.vidaMax) / 0.032);
    c.fillStyle = '#0a0605'; c.fillRect(x - 2, y + h + 3, w + 4, 5); c.fillStyle = '#3a0e08'; c.fillRect(x, y + h + 4, w, 3); c.fillStyle = e.manto > 0 ? '#7a6a58' : cortar >= 1 ? '#ffffff' : '#ff4a30'; c.fillRect(x, y + h + 4, Math.round(w * cortar), 3);
    // las notas que suben
    for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; pt(c, px - 18 + i * 18 + Math.sin(u * 6) * 3, y - 6 - u * 22, 3, `rgba(255,224,150,${1 - u})`); }
    c.restore(); }
  }
  if (a && a.def.id === 'hora' && a.fase === 'aviso') {
    // la hora sin sombra: una barra de oro que se llena (no se corta: hay que irse a la sombra) y un sol que crece sobre la cabeza
    const w = 64, h = 7, x = Math.round(px - w / 2), y = Math.max(TOPE_BARRA(), Math.round(py - 104 * esc - alto)), k = cl(a.t / a.aviso);
    if (!G.__avisosDePuntos) { barraForja(c, px, y, k, TONOS.oro, a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0, t); signoJefe(c, 'sol', px, y - 19, k, t); }
    else { c.save(); c.fillStyle = '#0a0605'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#2a2008'; c.fillRect(x, y, w, h);
    c.fillStyle = '#ffd860'; c.fillRect(x, y, Math.round(w * k), h); c.fillStyle = '#fff6d0'; c.fillRect(x, y, Math.round(w * k), 2);
    for (let i = 1; i < 8; i++) { c.fillStyle = '#0a0605'; c.fillRect(x + Math.round((w * i) / 8), y, 1, h); }
    const rr = Math.round(4 + 6 * k), sy = y - 14;
    for (const [r2, col] of [[rr + 2, '#0a0605'], [rr, '#ffc040'], [Math.max(1, rr - 3), '#fff4c8']] as [number, string][]) { c.fillStyle = col; for (let yy = -r2; yy <= r2; yy++) { const ww = Math.round(Math.sqrt(r2 * r2 - yy * yy)); c.fillRect(Math.round(px) - ww, sy + yy, ww * 2 + 1, 1); } }
    for (let i = 0; i < 8; i++) { const an = (i / 8) * TAU + t * 0.8; pt(c, px + Math.cos(an) * (rr + 5), sy + Math.sin(an) * (rr + 5), 2, '#ffe28a'); }
    c.restore(); }
  }
  if (e.brasa && alto3 === null) {
    // la brasa en las manos: un orbe de pixel que late; arriba cuando alza el brazo
    const alza = a && a.def.id === 'barrido' ? cl(a.fase === 'aviso' ? a.t / a.aviso : 1) : 0, bx = px + 12 * esc, by = py - (34 + 28 * alza) * esc - alto, p = 0.5 + 0.5 * Math.sin(t * 7);
    c.save();
    for (const [r, col, al] of [[10, '#ff4a10', 0.4], [7.5, '#ff8a20', 0.75], [5, '#ffd060', 0.95], [2.6, '#fffbe0', 1]] as [number, string, number][]) { c.globalAlpha = al; c.fillStyle = col; const rr = Math.round(r + p * 1.2); for (let y = -rr; y <= rr; y++) { const w = Math.round(Math.sqrt(rr * rr - y * y)); c.fillRect(Math.round(bx) - w, Math.round(by) + y, w * 2 + 1, 1); } }
    for (let i = 0; i < 5; i++) { const u = (t * 1.3 + i * 0.2) % 1; pt(c, bx + Math.sin(i * 5 + t) * 6, by - 8 - u * 24, 2, `rgba(255,${150 + i * 20},60,${1 - u})`); }
    c.restore();
  }
  if (e.manto > 0) {
    // el manto de brasa: una llama que envuelve el cuerpo (lenguas de pixel que suben por la figura) y dos aros a los pies; avisa por qué pega menos
    const k = cl(Math.min(e.manto / 0.25, (1.5 - e.manto) / 0.15 + 0.2)), h = alto3 !== null ? alto3 * 0.92 : 110 * esc, mc = e.k.manto?.col ?? ['#ffd070', '#ff8a20', '#c83410'], ma = e.k.manto?.aro ?? ['#ff9a40', '#ffd070'];
    c.save();
    const el = e.k.id === 'rey_escarcha' ? 'frio' : e.k.id === 'madre_cienaga' ? 'veneno' : e.k.id === 'campana_ahoga' ? 'animas' : e.k.id === 'aun_saar' ? 'luz' : e.k.id === 'senor_demonio' ? 'sangre' : 'fuego', conLlama = !G.__avisosDePuntos && llamasListas();
    if (conLlama) for (let i = 0; i < 9; i++) { const an = i * 0.698 + 0.2, r3 = 1.15 + 0.2 * (i % 2), [qx, qy] = aP(m.x + Math.cos(an) * r3, m.y + Math.sin(an) * r3); llamaDePie(c, el, qx, qy + 2, (18 + (i * 7) % 11) * esc, t, i * 5 + 1, k, 0.92); }
    else for (let i = 0; i < 26; i++) {
      const u = (t * 1.6 + i * 0.137) % 1, lado = (i % 2 ? 1 : -1) * (6 + ((i * 7) % 9)) * esc, x = px + lado + Math.sin(t * 6 + i) * 2, y = py - u * h - (alto3 !== null ? 0 : alto);
      const tam = 3 + Math.round((1 - u) * 4); c.globalAlpha = 0.9 * k * (1 - u * 0.6);
      pt(c, x + 1, y + 1, tam, '#0a0605'); pt(c, x, y, tam, u < 0.35 ? mc[0] : u < 0.7 ? mc[1] : mc[2]);
    }
    c.restore();
    aro(c, aP, m.x, m.y, 1.4, ma[0], 0.9 * k, 3, t * 0.8, 6); aro(c, aP, m.x, m.y, 1.0, ma[1], 0.7 * k, 2, -t, 5);
  }
  if (e.vul > 0 && !m.muerto) {
    // vulnerable: tres estrellas de oro que giran sobre la cabeza y un aro ámbar a los pies que late
    aro(c, aP, m.x, m.y, 1.5, '#ffd070', 0.5 + 0.4 * Math.abs(Math.sin(t * 8)), 2, t);
    for (let i = 0; i < 3; i++) { const an = t * 3 + i * TAU / 3, x = px + Math.cos(an) * 14, y = py - 118 * esc - alto + Math.sin(an) * 4; if (!G.__avisosDePuntos) { lucero(c, x, y, Math.round(6 + 2 * Math.sin(an)), '#ffc850', 0.75 + 0.25 * Math.sin(an)); continue; } pt(c, x + 1, y + 1, 5, '#0a0605'); pt(c, x - 2, y - 1, 5, '#ffd070'); pt(c, x - 1, y - 2, 3, '#fff8d0'); }
  }
}

/** (acto 1 en 3D) Lo único de su pelea que va dibujado encima del mundo: la barra del canto, con lo que falta para cortarlo. Lo demás lo pinta mundo3d/suelta_abadesa.ts. */
export function barraCanto3d(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number) {
  const m = j.monstruos.find((q) => (q as any).suyo3d && !q.muerto); if (!m || G.__avisosViejos) return; const e = estadoDe(m), a = e?.at; if (!e || a?.def.id !== 'canto' || a.fase !== 'aviso') return; const [px0, py] = aP(m.x, m.y), arriba = Math.round(py - ((m as any).alto3d ?? 120) - 20), y = Math.max(TOPE_BARRA() - 10, arriba), px = px0 + (y > arriba + 8 ? (px0 > MW * 0.62 ? -74 : 74) : 0) /* (si arriba no cabe, al lado de la corona: encima le tapaba la cara) */, k = cl(a.t / a.aviso), corta = Math.min(1, ((a.d.acum as number) / m.vidaMax) / 0.032);
  barraForja(c, px, y, k, TONOS.brasa, a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0, t, { k: corta, col: e.manto > 0 ? '#7a6a58' : corta >= 1 ? '#ffffff' : '#ff4a30' }); for (let i = 0; i < 4; i++) { const u = (t * 0.55 + i / 4) % 1; lucero(c, px - 24 + i * 16 + Math.sin(u * 6 + i) * 4, y - 9 - u * 24, 3, '#ffcf80', Math.sin(u * Math.PI) * 0.85); }
}

/** El humo que ciega: un velo gris por los bordes de la pantalla mientras el héroe está en el humo del incensario. */
export function velosJefe(c: CanvasRenderingContext2D, j: Juego, W: number, H: number, aP: AP) {
  if (G.__avisosViejos) return;
  veloNana(c, j, W, H, aP); // (la nana de la Madre Ciénaga adormece)
  const ciego = kitCiego(j);
  const o = ((j as any).kitCiegoK ?? 0) as number, k = o + ((ciego ? 1 : 0) - o) * 0.18;
  (j as any).kitCiegoK = k; if (k < 0.02) return;
  const [hx, hy] = aP(j.heroe.x, j.heroe.y);
  c.save(); const g = c.createRadialGradient(hx, hy - 20, 30, hx, hy - 20, Math.max(W, H) * 0.55);
  g.addColorStop(0, 'rgba(70,64,56,0)'); g.addColorStop(0.45, `rgba(70,64,56,${0.55 * k})`); g.addColorStop(1, `rgba(40,36,32,${0.9 * k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}

/** El cartel de la fase (arriba, bajo la barra del jefe): «El pozo se abre». Va en la interfaz, no en el mundo. */
export function bannerJefe(j: Juego, bajo = 0) { // (`bajo`: hasta dónde llega la frase que está diciendo, para no caerle encima)
  if (G.__avisosViejos) return;
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto || !j.monstruos.includes(m)) return;
  const e = estadoDe(m); if (!e?.banner) return;
  const b = e.banner, a = cl(Math.min(b.t / 0.35, (b.dur - b.t) / 0.7)), idi = (j as any).idi ?? 0;
  const txt = b.txt[idi] ?? b.txt[0]; if (a > 0.05) G.__cartelJefe = performance.now();
  ctxUI.save(); ctxUI.globalAlpha = a;
  // (24 dic 2026: el cuerpo vivo de Aun-Saar llega hasta ahí arriba y el cartel le tapaba la cara justo cuando se abre: en el PC va abajo, sobre el HUD. 27 dic: igual con todo el que tiene cuerpo 3D, y en el teléfono
  //  también, en el primer sitio libre encima del cinturón y los botones)
  const vivo = cimaAun(m) !== null || cimaJefe3d(m) !== null, bajoPc = vivo && !E.tactil, mw = vivo && E.tactil ? 225 : 270, mh = vivo && E.tactil ? (b.sub ? 30 : 44) : 60, y = bajoPc ? HUI - ALTO_HUD - (b.sub ? 66 : 74) : vivo ? esquivarHud([WUI / 2 - mw, HUI - mh, mw * 2, mh]) + (b.sub ? 22 : 34) : b.sub ? Math.max(96, bajo ? bajo + 24 : 0) : Math.max(118, bajo ? bajo + 42 : 0);
  if (!b.sub) { // (la penumbra detrás del cartel se apaga hacia los bordes: era un rectángulo de canto recto que cortaba el fuego de al lado)
    ctxUI.save(); ctxUI.translate(WUI / 2, y - 34 + mh / 2); ctxUI.scale(1, (mh * 0.78) / mw); const q = vivo ? 0.50 : 0.72, g = ctxUI.createRadialGradient(0, 0, 0, 0, 0, mw); g.addColorStop(0, `rgba(6,3,3,${q})`); g.addColorStop(0.55, `rgba(6,3,3,${q * 0.7})`); g.addColorStop(1, 'rgba(6,3,3,0)'); ctxUI.fillStyle = g; ctxUI.fillRect(-mw, -mw, mw * 2, mw * 2); ctxUI.restore(); }
  textoGotico(txt, WUI / 2, y, b.sub ? 20 : 36, { alin: 'center', tono: b.sub ? 'hueso' : 'brasa', brillo: b.sub ? 0 : 0.8, max: b.sub ? 360 : 500 });
  ctxUI.restore();
}

/** Las luces propias de la pelea: el pozo que arde y la brasa en las manos (para luces.ts; el resto de la sala baja con `kitLuz`). */
export function lucesJefe(j: Juego, aP: AP, t: number): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean }[] {
  const L: { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean }[] = [];
  if (G.__avisosViejos) return L;
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto || !j.monstruos.includes(m)) return L;
  const e = estadoDe(m); if (!e) return L;
  if (e.pozoK > 0.05) { const [x, y] = aP(e.pozo[0], e.pozo[1]), sol = e.k.pozo === 'sol'; L.push({ id: 'pozoJefe', x, y, h: 10, r: 230 * e.pozoK, c: sol ? (e.fase >= 2 ? [200, 90, 40] : [255, 210, 110]) : e.k.pozo === 'tambor' ? (e.fase >= 2 ? [210, 60, 40] : [220, 150, 80]) : e.k.pozo === 'herida' ? (e.d.blanco ? [255, 120, 90] : [230, 40, 50]) : e.k.pozo === 'marea' ? [120, 200, 200] : e.k.pozo === 'gloria' ? (e.d.nombre ? [255, 150, 90] : [255, 215, 120]) : [255, 90, 30], k: (0.55 + 0.12 * Math.sin(t * 2.6)) * e.pozoK * (sol ? (e.fase >= 2 ? 0.5 : 0.62) : 1), sinSombra: true }); }
  if (e.manto > 0) { const [x, y] = aP(m.x, m.y); L.push({ id: 'manto', x, y: y - 40, h: 40, r: 130, c: e.k.manto?.luz ?? [255, 140, 40], k: 0.7, sinSombra: true }); }
  if (e.brasa) { const [x, y] = aP(m.x, m.y); L.push({ id: 'brasaJefe', x: x + 12, y: y - 34, h: 40, r: 150, c: [255, 150, 50], k: 0.8 + 0.15 * Math.sin(t * 7), sinSombra: true }); }
  const a = e.at;
  if (a && (a.fase === 'aviso' || a.fase === 'accion')) {
    const k = a.fase === 'aviso' ? Math.min(1, a.t / a.aviso) : 1;
    for (const mk of a.marcas) {
      if (mk.hecho || mk.propio) continue;
      const prog = Math.min(1, Math.max(0, (a.t - mk.ini) / Math.max(0.2, mk.cae - mk.ini)));
      if (mk.f === 'linea') {
        for (let i = 0; i < 4; i++) { const rr = 1.5 + (i / 3) * (mk.r - 1.5), [x, y] = aP(mk.x + Math.cos(mk.ang as number) * rr, mk.y + Math.sin(mk.ang as number) * rr); L.push({ id: 'cetro' + i + (mk.ang as number).toFixed(2), x, y, h: 8, r: 100, c: [255, 210, 110], k: a.fase === 'accion' ? 0.9 * (1 - Math.min(1, a.t / a.accion)) : 0.25 + 0.4 * k, sinSombra: true }); }
      } else if (mk.est === 'sol') {
        const [x, y] = aP(mk.x, mk.y); L.push({ id: 'sol', x, y, h: 30, r: 440, c: [255, 215, 120], k: a.fase === 'accion' ? 0.22 * (1 - Math.min(1, a.t / a.accion)) : 0.12 + 0.28 * k, sinSombra: true });
      } else if (mk.est === 'refugio') {
        const [x, y] = aP(mk.x, mk.y); L.push({ id: 'refugio' + mk.x.toFixed(1) + mk.y.toFixed(1), x, y, h: 10, r: 80, c: [150, 200, 255], k: 0.55, sinSombra: true });
      } else if (mk.f === 'disco' && mk.est !== 'nova') {
        if (a.fase === 'aviso' && a.t < mk.ini) continue;
        const col: [number, number, number] = mk.est === 'incienso' ? [235, 220, 185] : mk.est === 'llamada_hielo' ? [150, 200, 255] : mk.est === 'llamada_herida' ? [255, 60, 70] : mk.est === 'llamada_mar' ? [150, 220, 215] : mk.est === 'llamada_oro' ? [255, 215, 120] : mk.est === 'llamada' || mk.est === 'robada' ? [170, 110, 255] : mk.est === 'sombra' ? [255, 110, 40] : [255, 140, 50];
        const [x, y] = aP(mk.x, mk.y); L.push({ id: 'sello' + mk.est + mk.x.toFixed(1) + mk.y.toFixed(1), x, y, h: 6, r: mk.r * 30 + 40, c: col, k: 0.35 + 0.5 * (a.fase === 'aviso' ? prog : 1), sinSombra: true });
      } else if (mk.est === 'nova') {
        const [x, y] = aP(mk.x, mk.y); L.push({ id: 'nova', x, y, h: 30, r: 420, c: [255, 70, 30], k: a.fase === 'accion' ? 0.18 * (1 - Math.min(1, a.t / a.accion)) : 0.15 + 0.3 * k, sinSombra: true });
      } else if (mk.est === 'seguro') {
        for (let i = 0; i < 3; i++) { const an = ((mk.a0 as number) + (mk.a1 as number)) / 2, rr = 3 + i * 3, [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); L.push({ id: 'seguro' + i, x, y, h: 10, r: 120, c: [150, 210, 255], k: 0.7, sinSombra: true }); }
      } else if (mk.est === 'barrido') {
        const an0 = ((mk.a0 as number) + (mk.a1 as number)) / 2;
        for (let i = 0; i < 4; i++) { const an = an0 + ((i - 1.5) / 1.5) * 0.5 * ((mk.a1 as number) - (mk.a0 as number)) * 0.5, rr = 2 + i * 1.6, [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); L.push({ id: 'barr' + i, x, y, h: 8, r: 110, c: [255, 130, 40], k: 0.3 + 0.4 * k, sinSombra: true }); }
        const th = (a.d as any).th as number | undefined; if (th !== undefined && a.fase === 'accion') for (let i = 0; i < 4; i++) { const rr = 1.5 + i * 1.7, [x, y] = aP(mk.x + Math.cos(th) * rr, mk.y + Math.sin(th) * rr); L.push({ id: 'rayo' + i, x, y, h: 20, r: 120, c: [255, 190, 90], k: 0.9, sinSombra: true }); }
      }
    }
  }
  for (const hj of e.hijos) {
    if (hj.k === 'sombra' && !hj.hecho) { const [x, y] = aP(hj.x, hj.y); L.push({ id: 'techo' + hj.x.toFixed(1) + hj.y.toFixed(1), x, y, h: 6, r: 90, c: [255, 120, 40], k: 0.3 + 0.5 * Math.min(1, hj.t / hj.aviso), sinSombra: true }); }
    if (hj.k === 'charco' && hj.t < hj.dur) { const [x, y] = aP(hj.x, hj.y), barro = hj.est === 'barro'; L.push({ id: 'charco' + hj.x.toFixed(1) + hj.y.toFixed(1), x, y, h: 14, r: barro ? 70 : 130, c: barro ? [150, 160, 70] : [255, 110, 30], k: barro ? 0.35 : 0.7, sinSombra: true }); }
  }
  if (e.k.id === 'madre_cienaga') lucesMadre(j, aP, t, m, e, L);
  if (e.k.id === 'rey_escarcha') lucesHjaldur(j, aP, t, m, e, L);
  if (e.k.id === 'senor_demonio') lucesOzmaren(j, aP, t, m, e, L);
  if (e.k.id === 'campana_ahoga') lucesCampana(j, aP, t, m, e, L);
  if (e.k.id === 'aun_saar') lucesAunSaar(j, aP, t, m, e, L);
  return L;
}
