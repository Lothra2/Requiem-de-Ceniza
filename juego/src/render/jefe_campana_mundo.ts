// Lo que se ve de la pelea de la Campana que Ahoga (juego/jefe_campana.ts): el mar que entra a la sala desde la fase 2 (agua verde negra con
// su brillo, horneada una vez por sala), las campanas hundidas donde queda aire (la campana de bronce con verdín, la bolsa de aire clara con
// sus burbujas, y la que el tañido revienta: se hunde y cuenta lo que le falta para volver), el aliento del héroe (una fila de burbujas sobre
// la cabeza que se revientan), la ola que cruza la sala con su hueco, el ancla con su cadena que vuelve, y el tañido (la barra sobre ella
// con la campana que se mece, la campana marcada que tiembla con el borde blanco y las flechas a otra campana). Colores de sal y de mar,
// no la brasa de siempre. Todo a puntos enteros con canto oscuro, en el orden del mundo, como render/jefes_mundo.ts (que lo llama).
// `__avisosViejos` lo apaga con todo lo demás.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Ataque, Marca } from '../juego/jefes';
import { pasable } from '../mundo/zona';
import { E } from '../nucleo/lienzo';
import { anclaHierro, burbuja, campanaBronce, eslabon } from './bulto';
import { mar3, pedazosOla, pintarMar, type OlaMar, type PideMar } from './mar3';
import { curva, disco, flecha, franja, grabando, marcas3, materia, recta } from './marcas3';
import { aro, rellena, pt } from './jefes_mundo';
import { bolsasDe, aireDe, bolsaTanido, otraBolsa, anclaPos, frenteS, enHueco, R_MAR, CIERRA, VEL_OLA, LARGO_OLA, ANCHO_OLA, R_ANCLA, ARRASTRA0, ARRASTRA, type Bolsa, type Ancla } from '../juego/jefe_campana';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; heroe?: boolean; sala?: boolean; /** Se pinta solo: no lleva marcas de la tarjeta alrededor (jefes_mundo.ts, itemsJefes). */ solo?: boolean }
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const OSC = '#04090a';
const SAL = '#f0fff8', ESPUMA = '#c8f0e8', MAR = '#7ac8c8', HONDO = '#0e3a40', VERDIN = '#5aa890', BRONCE = '#8a6a3a';

function cheuron(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, an: number, col: string, a: number, g = 3) {
  if (grabando(c)) { flecha(x, y, an, col, a, g / 3); return; }
  c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, color] of [[1, 1, OSC], [0, 0, col]] as [number, number, string][]) {
    c.fillStyle = color;
    for (let i = -3; i <= 3; i++) { const bx = x + Math.cos(an) * (0.45 - Math.abs(i) * 0.14) - Math.sin(an) * i * 0.2, by = y + Math.sin(an) * (0.45 - Math.abs(i) * 0.14) + Math.cos(an) * i * 0.2; const [px, py] = aP(bx, by); c.fillRect(Math.round(px) + dx - 1, Math.round(py) + dy - 1, g, g); }
  }
  c.restore();
}

// ------------------------------------------------------------------ lo horneado
const HORNO = new Map<string, { cv: HTMLCanvasElement; ox: number; oy: number }>();
function hornear(clave: string, r: number, pinta: (c: CanvasRenderingContext2D, aP: AP) => void, alto = 0) {
  let L = HORNO.get(clave); if (L) return L;
  if (HORNO.size > 120) HORNO.clear();
  const w = Math.ceil(r * 22.6) * 2 + 28, h = Math.ceil(r * 11.3) * 2 + 28 + alto, ox = Math.round(w / 2), oy = Math.round((h + alto) / 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!;
  const aP: AP = (x, y) => [ox + (x - y) * 16, oy + (x + y) * 8];
  pinta(c, aP); L = { cv, ox, oy }; HORNO.set(clave, L); return L;
}
function pegar(c: CanvasRenderingContext2D, aP: AP, L: { cv: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  const [px, py] = aP(x, y); c.save(); c.globalAlpha = cl(a); c.drawImage(L.cv, Math.round(px - L.ox), Math.round(py - L.oy)); c.restore();
}
/** El alto de la cabeza del que se dibujó (lo anota escena.ts en `__dibCuerpo`), o una medida de reserva. */
function cima(o: any, py: number, reserva: number): number {
  const dc = o.__dibCuerpo; return dc ? Math.round(dc.py - (dc.alto ?? dc.q.ay * dc.esc)) : Math.round(py - reserva); // (con cuerpo 3D su alto de verdad: el cuadro trae aire arriba para el fuego)
}

// ------------------------------------------------------------------ el mar de la sala
/** Las celdas con agua de la sala (las pisables dentro de `R_MAR` del medio): se calculan una vez por sala. */
const CELDAS = new Map<string, [number, number][]>();
function celdasMar(j: Juego, e: Estado): [number, number][] {
  const k = j.zona.id + '|' + e.pozo[0] + '|' + e.pozo[1]; let L = CELDAS.get(k); if (L) return L;
  L = []; const [cx, cy] = e.pozo, n = Math.ceil(R_MAR);
  for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) { const x = Math.floor(cx) + dx, y = Math.floor(cy) + dy; if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < R_MAR && pasable(j.zona, x + 0.5, y + 0.5)) L.push([x, y]); }
  if (CELDAS.size > 6) CELDAS.clear(); CELDAS.set(k, L); return L;
}
/** El agua horneada: cada celda un rombo tramado de mar hondo con la luz de arriba, más clara contra la orilla. */
function marHorneado(j: Juego, e: Estado) {
  const cs = celdasMar(j, e), [cx, cy] = e.pozo;
  return hornear('mar|' + j.zona.id + '|' + cx + '|' + cy, R_MAR + 1, (c, aP) => {
    const ox = Math.floor(cx), oy = Math.floor(cy), set = new Set(cs.map(([x, y]) => x + ',' + y));
    for (const [x, y] of cs) {
      const [px, py] = aP(x - ox + 0.5 - (cx - ox), y - oy + 0.5 - (cy - oy));
      const borde = !set.has(x + 1 + ',' + y) || !set.has(x - 1 + ',' + y) || !set.has(x + ',' + (y + 1)) || !set.has(x + ',' + (y - 1));
      for (let yy = -8; yy < 8; yy += 2) {
        const w = (8 - Math.abs(yy + 1)) * 2;
        for (let xx = -w; xx < w; xx += 2) {
          const k = ((xx >> 1) + (yy >> 1) + x * 3 + y * 5) & 3;
          c.fillStyle = borde && k === 0 ? '#2a6a6a' : k === 0 ? '#14484e' : k === 1 ? '#0e3a40' : '#0a2e34';
          c.fillRect(Math.round(px + xx), Math.round(py + yy), 2, 2);
        }
      }
    }
  });
}
function marSala(c: CanvasRenderingContext2D, j: Juego, aP: AP, e: Estado, t: number) {
  const ag = (e.d.agua as number) ?? 0; if (ag < 0.02) return;
  const L = marHorneado(j, e), hondo = e.d.rajada ? 0.78 : 0.66;
  pegar(c, aP, L, e.pozo[0], e.pozo[1], ag * hondo);
  // el brillo que corre por el agua (pocas rayitas, cada una con su ritmo)
  const cs = celdasMar(j, e); if (!cs.length) return;
  c.save();
  for (let i = 0; i < 46; i++) {
    const q = cs[(i * 97 + 13) % cs.length]!, u = (t * 0.35 + i * 0.137) % 1, x = q[0] + 0.2 + ((i * 0.31) % 0.6) + u * 0.4, y = q[1] + 0.3 + ((i * 0.53) % 0.5) - u * 0.4;
    const [px, py] = aP(x, y); c.globalAlpha = ag * 0.55 * Math.sin(u * Math.PI); c.fillStyle = i % 4 ? '#5aa8a8' : '#c8f0e8'; c.fillRect(Math.round(px), Math.round(py), 6, 2);
  }
  // la espuma de la orilla del mar (el borde del círculo)
  for (let i = 0; i < 60; i++) { const an = (i / 60) * TAU + t * 0.05, rr = R_MAR - 0.3 + 0.25 * Math.sin(t * 2 + i), [x, y] = aP(e.pozo[0] + Math.cos(an) * rr, e.pozo[1] + Math.sin(an) * rr); c.globalAlpha = ag * (0.35 + 0.25 * Math.sin(t * 3 + i * 1.3)); c.fillStyle = ESPUMA; c.fillRect(Math.round(x), Math.round(y), 3, 2); }
  c.restore();
}

// ------------------------------------------------------------------ las campanas hundidas (bolsas de aire)
/** Una campana de pixel de bronce con verdín (corona redonda, hombro, faldón que se abre, el labio con la banda de bronce y la boca oscura),
 *  centrada en (x, y) de pantalla con la boca ahí y `h` de alto; `ladeo` la inclina (se mece) y `rota` le abre la raja. */
function campana(c: CanvasRenderingContext2D, x: number, y: number, h: number, ladeo: number, rota = false) {
  const W = h * 0.62, filas = Math.max(4, Math.round(h / 2));
  const medio = (u: number) => (u < 0.14 ? W * 0.42 * Math.sqrt(Math.max(0, u / 0.14)) : u > 0.86 ? W * (0.98 + (u - 0.86) * 0.6) : W * (0.42 + 0.18 * ((u - 0.14) / 0.72) + 0.38 * Math.pow((u - 0.14) / 0.72, 3)));
  const fila = (i: number) => { const u = i / (filas - 1); return { u, w: Math.max(1, Math.round(medio(u))), yy: Math.round(y - h + i * 2), dx: Math.round(ladeo * (1 - u) * 6) }; };
  // el canto oscuro alrededor
  for (let i = 0; i < filas; i++) { const { w, yy, dx } = fila(i); c.fillStyle = OSC; c.fillRect(Math.round(x - w - 2) + dx, yy - 1, w * 2 + 4, 4); }
  for (let i = 0; i < filas; i++) {
    const { u, w, yy, dx } = fila(i), x0 = Math.round(x - w) + dx, banda = (u > 0.84 && u < 0.92) || (u > 0.2 && u < 0.25);
    // tres tonos de izquierda (la luz) a derecha (la sombra), con el verdín que baja en manchas
    const t1 = Math.round(w * 0.55), t2 = Math.round(w * 0.9);
    c.fillStyle = banda ? '#e0b870' : '#a8dcc8'; c.fillRect(x0, yy, t1, 2);
    c.fillStyle = banda ? BRONCE : (i * 7) % 5 === 0 ? '#3a8a74' : VERDIN; c.fillRect(x0 + t1, yy, t2, 2);
    c.fillStyle = banda ? '#5a4220' : '#2a5a4c'; c.fillRect(x0 + t1 + t2, yy, Math.max(0, w * 2 - t1 - t2), 2);
    if (rota && u > 0.3 && u < 0.85) { c.fillStyle = OSC; c.fillRect(Math.round(x + w * 0.25) + dx + ((i >> 1) % 2), yy, 2, 2); }
  }
  // la boca (oscura) y el asa de la corona
  const lab = fila(filas - 1); c.fillStyle = '#020506'; c.fillRect(Math.round(x - lab.w * 0.85) + lab.dx, Math.round(y), Math.round(lab.w * 1.7), 3);
  const top = fila(0); c.fillStyle = OSC; c.fillRect(Math.round(x - 4) + top.dx + Math.round(ladeo * 6), top.yy - 6, 8, 6); c.fillStyle = BRONCE; c.fillRect(Math.round(x - 3) + top.dx + Math.round(ladeo * 6), top.yy - 5, 6, 4);
}
function bolsaDib(c: CanvasRenderingContext2D, aP: AP, b: Bolsa, e: Estado, t: number, marcada: number) {
  const cerr = b.cerrada > 0, k = cerr ? cl(1 - b.cerrada / CIERRA[Math.min(e.fase, 2)]!) : 1, ag = (e.d.agua as number) ?? 0;
  if (!cerr) {
    // el aire: la bolsa clara donde no hay agua (el piso seco se ve) y su orilla de espuma
    const L = hornear('bolsa' + Math.round(b.r * 10), b.r + 0.3, (cc, ap) => {
      rellena(cc, ap, 0, 0, b.r, 1, '#d8f0e8', 0.16, 2);
      rellena(cc, ap, 0, 0, b.r * 0.8, 1, '#ffffff', 0.08, 2);
      aro(cc, ap, 0, 0, b.r, ESPUMA, 0.9, 3);
      aro(cc, ap, 0, 0, b.r - 0.18, '#8ad8d0', 0.6, 2, 0, 7);
    });
    pegar(c, aP, L, b.x, b.y, ag);
    // burbujas que suben del borde de la campana
    for (let i = 0; i < 7; i++) { const u = (t * 0.8 + i * 0.143) % 1, an = i * 2.1, [x, y] = aP(b.x + Math.cos(an) * b.r * 0.6, b.y + Math.sin(an) * b.r * 0.6); c.save(); c.globalAlpha = ag * (1 - u) * 0.8; pt(c, x + 1, y - 6 - u * 34 + 1, 3, OSC); pt(c, x, y - 6 - u * 34, 3, SAL); c.restore(); }
  } else {
    // hundida: el agua la tapó (aro cortado) y el arco que cuenta lo que le falta para volver
    aro(c, aP, b.x, b.y, b.r, '#3a7070', 0.6 * ag, 2, t * 0.2, 6);
    aro(c, aP, b.x, b.y, b.r * 0.7, ESPUMA, 0.75 * ag, 3, -Math.PI / 2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k);
  }
  const [px, py] = aP(b.x, b.y), temb = b.temb > 0 ? Math.sin(t * 40) * (0.5 + 1.5 * marcada) : 0;
  campana(c, px + temb, py - (cerr ? -6 : 2), cerr ? 18 : 30, cerr ? 0.9 : 0.25 * Math.sin(t * 0.9 + b.id), cerr || !!e.d.rajada);
}

// ------------------------------------------------------------------ el aliento del héroe
function aliento(c: CanvasRenderingContext2D, j: Juego, aP: AP, e: Estado, t: number) {
  const aire = aireDe(e); if (aire >= 0.995 || e.fase < 1) return;
  // ocho burbujas sobre la cabeza que se revientan de derecha a izquierda; sin aire, la fila late en rojo
  const h = j.heroe, [px, py] = aP(h.x, h.y), y = cima(h, py, 78) - 16, n = 8, vacio = aire <= 0, late = vacio && Math.floor(t * 8) % 2 === 0, paso = 11;
  c.save();
  c.fillStyle = OSC; c.fillRect(Math.round(px - (n * paso) / 2) - 3, y - 7, n * paso + 4, 14);
  for (let i = 0; i < n; i++) {
    const lleno = cl(aire * n - i), x = Math.round(px - (n * paso) / 2 + i * paso + paso / 2 - 1);
    if (lleno > 0) { const r = Math.round(2 + 3 * lleno); c.fillStyle = '#4a9aa8'; c.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); c.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); c.fillStyle = '#9ae0ee'; c.fillRect(x - r + 1, y - r + 1, r * 2 - 3, r * 2 - 3); c.fillStyle = SAL; c.fillRect(x - r + 1, y - r + 1, 2, 2); }
    else { c.fillStyle = late ? '#ff6a60' : '#2a4a50'; c.fillRect(x - 1, y - 1, 3, 3); }
  }
  c.restore();
}

// ------------------------------------------------------------------ la ola
function ola(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const ang = mk.ang as number, ux = Math.cos(ang), uy = Math.sin(ang), qg = mk.ox as number, hw = mk.oy as number, t0 = (mk.golpe as number) ?? 0;
  const P = (s: number, q: number) => aP(mk.x + ux * s - uy * q, mk.y + uy * s + ux * q);
  const s = frenteS(a, t0), k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1;
  const late = a.fase === 'aviso' && a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0;
  if (s === null || s < 0.8) {
    // el camino por donde va a pasar (tramado de agua) y el carril del hueco, claro, con sus boyas y cheurones que corren hacia afuera
    c.save(); c.globalAlpha = 0.18 + 0.22 * k; c.fillStyle = HONDO;
    for (let ss = 0.8; ss <= LARGO_OLA; ss += 0.45) for (let q = -ANCHO_OLA; q <= ANCHO_OLA; q += 0.4) { if (enHueco(q, qg, hw)) continue; const [x, y] = P(ss, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore();
    for (const q of [qg - hw, qg + hw]) { c.save(); c.globalAlpha = 0.7 + 0.3 * k; for (let ss = 0.8; ss <= LARGO_OLA; ss += 0.32) { const [x, y] = P(ss, q); pt(c, x + 1, y + 1, 3, OSC); pt(c, x, y, 3, late ? '#ffffff' : SAL); } c.restore(); }
    for (let i = 0; i < 5; i++) { const ss = 1.2 + ((i / 5 + t * 0.8) % 1) * (LARGO_OLA - 1.6), [x, y] = [mk.x + ux * ss - uy * qg, mk.y + uy * ss + ux * qg]; cheuron(c, aP, x, y, ang, late ? '#ffffff' : '#a8f0f0', 0.55 + 0.4 * k); }
    // el frente que se levanta junto a ella
    murallaOla(c, P, 0.9, qg, hw, 6 + 16 * k, 0.6 + 0.4 * k, false);
    return;
  }
  if (s > LARGO_OLA + 0.6) return;
  // el rastro mojado detrás del frente
  c.save(); c.globalAlpha = 0.22; c.fillStyle = '#2a6a6a';
  for (let ss = Math.max(0.8, s - 3); ss < s - 0.4; ss += 0.5) for (let q = -ANCHO_OLA; q <= ANCHO_OLA; q += 0.5) { if (enHueco(q, qg, hw)) continue; const [x, y] = P(ss, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
  c.restore();
  murallaOla(c, P, s, qg, hw, 30, 1, true);
  // el carril del hueco se sigue viendo mientras pasa
  for (const q of [qg - hw, qg + hw]) { const [x, y] = P(s, q); pt(c, x - 1, y - 26, 4, SAL); pt(c, x - 1, y - 30, 3, OSC); }
}
/** El frente de agua parado sobre el piso: columnas de mar con la cara clara, la cresta de espuma blanca y la línea de espuma en el piso,
 *  cortadas en el hueco (se lee sobre el agua oscura de la sala: antes era un mar hondo sobre mar hondo). */
function murallaOla(c: CanvasRenderingContext2D, P: (s: number, q: number) => [number, number], s: number, qg: number, hw: number, alto: number, a: number, cresta: boolean) {
  c.save(); c.globalAlpha = cl(a);
  for (let q = -ANCHO_OLA; q <= ANCHO_OLA; q += 0.16) {
    if (enHueco(q, qg, hw)) continue;
    const [x, y] = P(s, q), H = Math.round(alto * (0.8 + 0.2 * Math.sin(q * 3.1 + s * 2)));
    c.fillStyle = OSC; c.fillRect(Math.round(x) - 1, Math.round(y - H) - 2, 4, H + 4);
    for (let yy = 0; yy < H; yy += 2) { const u = yy / Math.max(1, H); c.fillStyle = u < 0.2 ? '#1e5a60' : u < 0.55 ? '#3a9a98' : u < 0.82 ? '#8ad8d0' : cresta ? '#ffffff' : SAL; c.fillRect(Math.round(x), Math.round(y - yy), 2, 2); }
    c.fillStyle = ESPUMA; c.fillRect(Math.round(x) - 1, Math.round(y) + 1, 4, 2);
  }
  c.restore();
}

// ------------------------------------------------------------------ el ancla
/** Un ancla de pixel (caña, cepo, brazos con uñas y la argolla), con su punta en (x, y) de pantalla. */
function anclaDib(c: CanvasRenderingContext2D, x: number, y: number, s = 1) {
  const R = (px: number, py: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x + px * s), Math.round(y + py * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))); };
  for (const [o, col, hi] of [[1, OSC, OSC], [0, '#3a4a4a', '#8a9a98']] as [number, string, string][]) {
    R(-2 + o, -34 + o, 4, 30, col); R(-9 + o, -30 + o, 18, 3, col); R(-3 + o, -40 + o, 6, 6, col);
    for (let i = 0; i < 7; i++) { R(-3 - i * 2 + o, -6 - i + o, 3, 3, col); R(i * 2 + o, -6 - i + o, 3, 3, col); }
    R(-17 + o, -16 + o, 4, 5, col); R(13 + o, -16 + o, 4, 5, col);
    if (!o) { R(-1, -34, 1, 28, hi); R(-9, -30, 18, 1, hi); }
  }
}
function anclaSello(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const k = cl(a.t / a.aviso), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  rellena(c, aP, mk.x, mk.y, mk.r, 1, OSC, 0.55 + 0.2 * k, 2);
  rellena(c, aP, mk.x, mk.y, mk.r, k, HONDO, 0.4 + 0.35 * k, 2);
  aro(c, aP, mk.x, mk.y, mk.r, late ? '#ffffff' : SAL, 0.85 + 0.15 * k, final ? 3 : 2);
  aro(c, aP, mk.x, mk.y, mk.r * 0.72, MAR, 0.4 + 0.4 * k, 2, t * 0.6, 7);
  // el ancla que viene cayendo (la sombra crece, el ancla baja en el último tramo)
  const [x, y] = aP(mk.x, mk.y);
  rellena(c, aP, mk.x, mk.y, 0.5 + 0.4 * k, 1, '#000000', 0.25 + 0.3 * k, 2);
  if (!grabando(c) && a.t > a.aviso - 0.45) { const u = cl((a.t - (a.aviso - 0.45)) / 0.45); anclaDib(c, x, y - (1 - u) * (1 - u) * 200, 1); }
}
function cadena(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, an: Ancla, a: Ataque, t: number) {
  const [ax, ay] = anclaPos(a, an, m.x, m.y), arrastra = a.fase === 'accion' && a.t >= ARRASTRA0 && a.t < ARRASTRA0 + ARRASTRA;
  // el camino que va a barrer (antes de que empiece y mientras vuelve): franja tenue entre el ancla y ella
  if (a.fase === 'accion' && a.t < ARRASTRA0 + ARRASTRA) {
    const ang = Math.atan2(m.y - ay, m.x - ax), ux = Math.cos(ang), uy = Math.sin(ang), d = Math.hypot(m.x - ax, m.y - ay);
    c.save(); c.globalAlpha = arrastra ? 0.32 : 0.2; c.fillStyle = HONDO;
    for (let s = 0; s < d - 1; s += 0.35) for (let q = -0.75; q <= 0.75; q += 0.35) { const [x, y] = aP(ax + ux * s - uy * q, ay + uy * s + ux * q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore();
    for (let i = 0; i < 3; i++) { const s = 0.8 + ((i / 3 + t * 1.2) % 1) * Math.max(0.5, d - 1.6); cheuron(c, aP, ax + ux * s, ay + uy * s, ang, arrastra ? SAL : '#8ad0d0', 0.7); }
  }
  // los eslabones
  const [bx, by] = aP(m.x, m.y), [px, py] = aP(ax, ay), n = Math.max(4, Math.round(Math.hypot(px - bx, py - (by - 30)) / 7));
  c.save();
  for (let i = 0; i <= n; i++) { const u = i / n, x = bx + (px - bx) * u, y = by - 30 + (py - 6 - (by - 30)) * u + Math.sin(u * Math.PI) * 10; pt(c, x + 1, y + 1, i % 2 ? 3 : 4, OSC); pt(c, x, y, i % 2 ? 3 : 4, i % 2 ? '#6a7a78' : '#a8b8b4'); }
  c.restore();
  anclaDib(c, px, py, 1);
}

// ------------------------------------------------------------------ el tañido
function tanidoSello(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const k = cl(a.t / a.aviso), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  rellena(c, aP, mk.x, mk.y, mk.r, k, '#c8f0f0', 0.18 + 0.3 * k, 2);
  aro(c, aP, mk.x, mk.y, mk.r, late ? '#ffffff' : '#ff9a90', 0.75 + 0.25 * k, final ? 4 : 3);
  // las ondas que se cierran sobre la campana marcada (el sonido que viene)
  for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; aro(c, aP, mk.x, mk.y, mk.r * (2.4 - 1.4 * u), '#ffd0c8', (0.2 + 0.5 * k) * u, 2); }
}
function barraTanido(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, a: Ataque, t: number) {
  const [px, py] = aP(m.x, m.y), k = cl(a.t / a.aviso), late = a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0;
  const w = 64, h = 7, x = Math.round(px - w / 2), y = cima(m, py, 120) - 18;
  c.save(); c.fillStyle = OSC; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#0a2a2e'; c.fillRect(x, y, w, h);
  c.fillStyle = late ? '#ffffff' : '#8ad8d0'; c.fillRect(x, y, Math.round(w * k), h); c.fillStyle = SAL; c.fillRect(x, y, Math.round(w * k), 2);
  for (let i = 1; i < 8; i++) { c.fillStyle = OSC; c.fillRect(x + Math.round((w * i) / 8), y, 1, h); }
  // la campana que se mece sobre la barra, cada vez más
  campana(c, px, y - 5, 18, Math.sin(t * (4 + 6 * k)) * (0.3 + 1.2 * k));
  c.restore();
}
function flechas(c: CanvasRenderingContext2D, aP: AP, j: Juego, e: Estado, a: Ataque, t: number) {
  const b = bolsaTanido(e, a), h = j.heroe; if (!b || Math.hypot(h.x - b.x, h.y - b.y) > b.r + 0.3) return;
  const o = otraBolsa(e, h.x, h.y, b.id); if (!o) return;
  const an = Math.atan2(o.y - h.y, o.x - h.x), k = cl(a.t / a.aviso);
  for (let i = 0; i < 3; i++) { const s = 0.8 + i * 0.6 + ((t * 1.5) % 1) * 0.4; cheuron(c, aP, h.x + Math.cos(an) * s, h.y + Math.sin(an) * s, an, '#ffffff', (0.6 + 0.4 * k) * (1 - i * 0.2), 4); }
}

// ------------------------------------------------------------------ (27 dic 2026) lo mismo con materia: el mar y la ola de render/mar3.ts, las campanas de bronce, el ancla de hierro y su cadena
/** Lo que el mar necesita saber de este cuadro: hasta dónde llegó, dónde queda aire, quién está metido en el agua y por dónde van las olas. */
function pideMar(j: Juego, m: Monstruo, e: Estado, t: number): PideMar {
  const ag = (e.d.agua as number) ?? 0, a = e.at, olas: OlaMar[] = [], cuerpos: [number, number, number][] = [[m.x, m.y, 0.7]], h = j.heroe; if (!h.muerto) cuerpos.push([h.x, h.y, 1]); for (const o of j.monstruos) if (o !== m && !o.muerto && cuerpos.length < 6 && Math.hypot(o.x - e.pozo[0], o.y - e.pozo[1]) < R_MAR) cuerpos.push([o.x, o.y, 1]);
  if (a && a.fase !== 'ir') for (const mk of a.marcas) if (mk.est === 'ola' && olas.length < 2) {
    const s = frenteS(a, (mk.golpe as number) ?? 0), k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1; if (a.fase === 'recupera') { const u = cl(a.t / 0.5); if (u < 1) olas.push({ x: mk.x, y: mk.y, ang: mk.ang as number, s: LARGO_OLA + 0.6, qg: mk.ox as number, hw: mk.oy as number, ancho: ANCHO_OLA, alto: 0, a: 1 - u }); continue; }
    if (s === null || s < 0.8) olas.push({ x: mk.x, y: mk.y, ang: mk.ang as number, s: 0.8, qg: mk.ox as number, hw: mk.oy as number, ancho: 1.6 + (ANCHO_OLA - 1.6) * Math.min(1, k * 1.25), alto: 6 + 32 * k * k + 2 * Math.sin(t * 13), a: 0.4 + 0.6 * k }); // (el agua que se levanta junto a ella mientras avisa)
    else if (s < LARGO_OLA + 1.4) { const f = cl((LARGO_OLA + 1.4 - s) / 2.2); olas.push({ x: mk.x, y: mk.y, ang: mk.ang as number, s, qg: mk.ox as number, hw: mk.oy as number, ancho: ANCHO_OLA, alto: (40 + 18 * Math.min(1, (s - 0.8) / 2.5)) * f, a: Math.min(1, f * 1.6) }); }
  }
  return { cx: e.pozo[0], cy: e.pozo[1], r: 0.6 + (R_MAR - 0.6) * Math.pow(cl(ag), 0.65), nivel: cl(ag * 3), hondo: e.d.rajada ? 1 : 0, aire: bolsasDe(e).slice(0, 4).map((b) => [b.x, b.y, b.r, b.cerrada > 0 ? cl(1 - b.cerrada / 0.45) : cl(ag * 1.6)]), cuerpos: ag > 0.05 ? cuerpos : [], olas };
}
/** El aire de una campana hundida: el piso seco con su luz, el canto que se lee de lejos y las burbujas que suben por la orilla. Cerrada: lo que le falta para volver. */
function bolsaPiso(b: Bolsa, e: Estado, t: number, marcada: number) {
  const ag = (e.d.agua as number) ?? 0, k = b.cerrada > 0 ? cl(1 - b.cerrada / CIERRA[Math.min(e.fase, 2)]!) : 1;
  if (b.cerrada <= 0) { disco(b.x, b.y, b.r, '#bfe8e0', 0.40 * ag); disco(b.x, b.y, b.r * 0.55, '#e8fff8', 0.22 * ag * (0.85 + 0.15 * Math.sin(t * 2.1 + b.id))); if (!marcada) curva(b.x, b.y, b.r, SAL, 0.85 * ag, 2.4); }
  else { curva(b.x, b.y, b.r, '#4a8c8c', 0.65 * ag, 2, t * 0.2, 9); curva(b.x, b.y, b.r * 0.72, ESPUMA, 0.85 * ag, 3, 0, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); }
}
function bolsaBulto(c: CanvasRenderingContext2D, aP: AP, b: Bolsa, e: Estado, t: number, marcada: number) {
  const ag = (e.d.agua as number) ?? 0, cerr = b.cerrada > 0, [px, py] = aP(b.x, b.y), temb = b.temb > 0 ? Math.round(Math.sin(t * 40) * (0.6 + 1.6 * marcada)) : 0, lad = cerr ? 0.9 : 0.34 * Math.sin(t * 0.9 + b.id * 2) + 0.16;
  if (cerr) { c.save(); c.beginPath(); c.rect(px - 60, py - 90, 120, 88); c.clip(); campanaBronce(c, px, py + 21, 38, lad, true); c.restore(); } else campanaBronce(c, px + temb, py - 1, 38, lad, !!e.d.rajada);
  for (let i = 0; i < (cerr ? 4 : 9); i++) { const u = (t * 0.62 + i * 0.111 + b.id * 0.3) % 1, an = i * 2.4 + b.id, rr = cerr ? 0.35 : b.r * (0.82 + 0.16 * Math.sin(i * 5.1)), [x, y] = aP(b.x + Math.cos(an) * rr, b.y + Math.sin(an) * rr); burbuja(c, x + Math.sin(u * 9 + i) * 2.5, y - 3 - u * (cerr ? 20 : 42), 1 + ((i * 7) % 3), ag * Math.min(1, u * 6) * Math.min(1, (1 - u) * 2.5)); }
}
/** El camino de la ola: por donde pasa el agua, y el carril seco del hueco con sus cantos y sus flechas. */
function olaCamino(c: CanvasRenderingContext2D, mk: Marca, a: Ataque, t: number) {
  const ang = mk.ang as number, ux = Math.cos(ang), uy = Math.sin(ang), qg = mk.ox as number, hw = mk.oy as number, s = frenteS(a, (mk.golpe as number) ?? 0), k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1; if (s !== null && s > LARGO_OLA) return;
  const late = a.fase === 'aviso' && a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0, s0 = Math.max(0.8, s ?? 0.8), band = (qa: number, qb: number, col: string, al: number) => { if (qb - qa < 0.1) return; const q = (qa + qb) / 2; franja(mk.x - uy * q, mk.y + ux * q, ang, s0, LARGO_OLA, (qb - qa) / 2, col, al); };
  band(-ANCHO_OLA, qg - hw, HONDO, 0.35 + 0.4 * k); band(qg + hw, ANCHO_OLA, HONDO, 0.35 + 0.4 * k); band(-ANCHO_OLA, qg - hw, MAR, 0.10 + 0.22 * k); band(qg + hw, ANCHO_OLA, MAR, 0.10 + 0.22 * k); band(qg - hw, qg + hw, '#e8fff0', 0.16 + 0.12 * k);
  for (const q of [qg - hw, qg + hw]) recta(mk.x + ux * s0 - uy * q, mk.y + uy * s0 + ux * q, mk.x + ux * LARGO_OLA - uy * q, mk.y + uy * LARGO_OLA + ux * q, late ? '#ffffff' : SAL, 0.75 + 0.25 * k, 3, true);
  for (let i = 0; i < 5; i++) { const ss = 1.2 + ((i / 5 + t * 0.8) % 1) * (LARGO_OLA - 1.6); if (ss > s0) cheuron(c, aP0, mk.x + ux * ss - uy * qg, mk.y + uy * ss + ux * qg, ang, late ? '#ffffff' : '#a8f0f0', (0.6 + 0.4 * k) * cl((ss - s0) * 2)); }
}
const aP0: AP = (x, y) => [x, y];
/** El ancla que cae: baja con su cadena detrás, corrida por la velocidad, y su sombra se cierra en el sello. */
function anclaCae(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  if (a.t <= a.aviso - 0.45) return; const u = cl((a.t - (a.aviso - 0.45)) / 0.45), [x, y] = aP(mk.x, mk.y), z = (1 - u) * (1 - u) * 230, v = (1 - u) * 26, a0 = c.globalAlpha;
  for (let i = 0; i < 26; i++) eslabon(c, x + Math.sin(i * 0.5 + t * 6) * (1.4 + i * 0.1), y - z - 54 - i * 8, Math.PI / 2 + 0.12 * Math.cos(i * 0.5 + t * 6), i % 2 === 1, 5);
  if (v > 2) for (let i = 3; i > 0; i--) { c.globalAlpha = a0 * (0.10 + 0.09 * (3 - i)); anclaHierro(c, x, y - z - v * i * 0.5, 0); } c.globalAlpha = a0; anclaHierro(c, x, y - z, t);
}
function cadena3(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, an: Ancla, a: Ataque, t: number) {
  const [ax, ay] = anclaPos(a, an, m.x, m.y), arrastra = a.t >= ARRASTRA0 && a.t < ARRASTRA0 + ARRASTRA, [bx, by] = aP(m.x, m.y), [px, py] = aP(ax, ay), mx = bx + (px > bx ? 14 : -14), my = by - 46, L = Math.hypot(px - mx, py - 50 - my), n = Math.max(3, Math.round(L / 8)), cae = arrastra ? 3 : 14;
  const en = (u: number): [number, number] => [mx + (px - mx) * u, my + (py - 50 - my) * u + Math.sin(u * Math.PI) * cae + (arrastra ? Math.sin(t * 46 + u * 14) * 1.2 : 0)]; for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = en(u), [x2, y2] = en(u + 0.02); eslabon(c, x, y, Math.atan2(y2 - y, x2 - x), i % 2 === 1, 5); }
  anclaHierro(c, px, py, t * (arrastra ? 5 : 1));
}
function cadenaCamino(c: CanvasRenderingContext2D, m: Monstruo, an: Ancla, a: Ataque, t: number) {
  const [ax, ay] = anclaPos(a, an, m.x, m.y), arrastra = a.t >= ARRASTRA0, ang = Math.atan2(m.y - ay, m.x - ax), ux = Math.cos(ang), uy = Math.sin(ang), d = Math.hypot(m.x - ax, m.y - ay); if (a.t >= ARRASTRA0 + ARRASTRA) return;
  if (d > 1.2) { franja(ax, ay, ang, 0, d - 0.8, 0.85, HONDO, 0.8); franja(ax, ay, ang, 0, d - 0.8, 0.85, MAR, arrastra ? 0.45 : 0.25); for (const q of [-0.85, 0.85]) recta(ax - uy * q, ay + ux * q, ax + ux * (d - 0.8) - uy * q, ay + uy * (d - 0.8) + ux * q, SAL, 0.8, 2.4, true); for (let i = 0; i < 3; i++) cheuron(c, aP0, ax + ux * (0.8 + ((i / 3 + t * 1.2) % 1) * Math.max(0.5, d - 1.6)), ay + uy * (0.8 + ((i / 3 + t * 1.2) % 1) * Math.max(0.5, d - 1.6)), ang, arrastra ? SAL : '#8ad0d0', 0.8); }
  materia('agua', ax, ay, 0, 1.0, 0, TAU, 0.9, 0.5);
}
/** El tañido que viene: la campana de bronce que se mece sobre ella y el canto del tiempo, forjado, debajo. */
function barra3(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, a: Ataque, t: number) {
  const [px, py] = aP(m.x, m.y), k = cl(a.t / a.aviso), late = a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0, w = 66, x = Math.round(px - w / 2), y = cima(m, py, 120) - 18; c.save(); c.fillStyle = OSC; c.fillRect(x - 3, y, w + 6, 5); c.fillRect(x - 1, y - 2, w + 2, 9); c.fillStyle = '#6a4a22'; c.fillRect(x - 2, y + 1, w + 4, 3); c.fillRect(x, y - 1, w, 7); c.fillStyle = '#c89a54'; c.fillRect(x, y - 1, w, 1); c.fillStyle = '#061416'; c.fillRect(x + 1, y, w - 2, 5);
  const v = Math.round((w - 2) * k); for (let i = 0; i < 5; i++) { c.fillStyle = late ? '#ffffff' : ['#d8fff4', '#8ce0d2', '#52b4a8', '#2f8480', '#1c5a5c'][i]!; c.fillRect(x + 1, y + i, v, 1); } c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.fillStyle = '#a8fff0'; c.fillRect(x + v - 1, y - 1, 3, 7); c.restore();
  campanaBronce(c, px, y - 6, 22, Math.sin(t * (4 + 6 * k)) * (0.3 + 1.1 * k), false);
}
/** El aliento: ocho burbujas de aire sobre la cabeza que se van reventando. Sin aire laten en rojo. */
function aliento3(c: CanvasRenderingContext2D, j: Juego, aP: AP, e: Estado, t: number) {
  const aire = aireDe(e); if (aire >= 0.995 || e.fase < 1) return; const h = j.heroe, [px, py] = aP(h.x, h.y), y0 = cima(h, py, 78) - 14, n = 8, tel = E.tactil && Math.min(innerWidth, innerHeight) < 500, R = tel ? 6 : 5, paso = R * 2 + 1, late = aire < 0.3 ? 0.5 + 0.5 * Math.sin(t * (aire <= 0 ? 16 : 9)) : 0; c.save();
  for (let i = 0; i < n; i++) {
    const v = cl(aire * n - i), u = (i - (n - 1) / 2) / ((n - 1) / 2), x = px + u * ((n - 1) / 2) * paso, y = y0 + u * u * 5 + Math.sin(t * 2.4 + i * 0.9) * 0.8; c.globalAlpha = 0.55; c.fillStyle = OSC; for (let yy = -R - 1; yy <= R + 1; yy++) { const w = Math.round(Math.sqrt(Math.max(0, (R + 1.4) ** 2 - yy * yy))); c.fillRect(Math.round(x) - w, Math.round(y) + yy, w * 2 + 1, 1); } c.globalAlpha = 1;
    if (v > 0.12) burbuja(c, x, y, Math.max(2, R * (0.45 + 0.55 * v)), 1); else { c.fillStyle = late > 0.5 ? '#ff6a58' : '#2c565a'; for (let q = 0; q < 14; q++) { const an = (q / 14) * TAU; c.fillRect(Math.round(x + Math.cos(an) * (R - 1.5)), Math.round(y + Math.sin(an) * (R - 1.5)), 1, 1); } }
    if (late && v > 0.12) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 * late; c.fillStyle = '#ff3a28'; for (let yy = -R; yy <= R; yy++) { const w = Math.round(Math.sqrt(Math.max(0, R * R - yy * yy))); c.fillRect(Math.round(x) - w, Math.round(y) + yy, w * 2 + 1, 1); } c.globalCompositeOperation = 'source-over'; }
  } c.restore();
}
function items3(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  const suelo = -1e6 + m.x + m.y, a = e.at, q = pideMar(j, m, e, t), hayAgua = ((e.d.agua as number) ?? 0) > 0.05, tan = a && a.def.id === 'tanido' && a.fase === 'aviso' ? bolsaTanido(e, a) : null;
  if (q.nivel > 0.004 || q.olas.length) out.push({ prof: suelo - 0.6, sala: true, solo: true, draw: () => { pintarMar(c, aP, j, q, t); } });
  if (q.olas.length) for (const p of pedazosOla(c, aP, j, q, t)) out.push({ prof: p.x + p.y + 0.35, solo: true, draw: p.draw });
  if (hayAgua) out.push({ prof: suelo - 0.5, sala: true, draw: () => { for (const b of bolsasDe(e)) bolsaPiso(b, e, t, tan === b ? cl(a!.t / a!.aviso) : 0); } });
  if (hayAgua) for (const b of bolsasDe(e)) { const mr = tan === b ? cl(a!.t / a!.aviso) : 0; out.push({ prof: b.x + b.y + 0.4, solo: true, draw: () => bolsaBulto(c, aP, b, e, t, mr) }); }
  out.push({ prof: j.heroe.x + j.heroe.y + 0.74, solo: true, draw: () => aliento3(c, j, aP, e, t) }); if (!a || a.fase === 'ir') return;
  for (const mk of a.marcas) {
    if (mk.est === 'ola' && a.fase !== 'recupera') out.push({ prof: suelo + 0.1, draw: () => olaCamino(c, mk, a, t) });
    else if (mk.est === 'ancla' && a.fase === 'aviso') { out.push({ prof: suelo + 0.1, draw: () => anclaSello(c, aP, mk, a, t) }); out.push({ prof: mk.x + mk.y + 0.5, solo: true, draw: () => anclaCae(c, aP, mk, a, t) }); }
    else if (mk.est === 'tanido' && a.fase === 'aviso') out.push({ prof: suelo + 0.1, draw: () => tanidoSello(c, aP, mk, a, t) });
  }
  if (a.def.id === 'ancla' && a.fase === 'accion') for (const an of (a.d.an as Ancla[]) ?? []) { out.push({ prof: suelo + 0.1, draw: () => cadenaCamino(c, m, an, a, t) }); out.push({ prof: an.px + an.py + 0.3, solo: true, draw: () => cadena3(c, aP, m, an, a, t) }); }
  if (a.def.id === 'tanido' && a.fase === 'aviso') { out.push({ prof: m.x + m.y + 0.72, solo: true, draw: () => barra3(c, aP, m, a, t) }); out.push({ prof: j.heroe.x + j.heroe.y + 0.6, draw: () => flechas(c, aP, j, e, a, t) }); }
}

/** Todo lo de la Campana que va en el orden del mundo (lo llama itemsJefes). */
export function itemsCampana(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  if (marcas3() && mar3()) { items3(c, j, aP, t, m, e, out); return; }
  const suelo = -1e6 + m.x + m.y, a = e.at;
  out.push({ prof: suelo - 0.6, sala: true, draw: () => marSala(c, j, aP, e, t) });
  const tan = a && a.def.id === 'tanido' && a.fase === 'aviso' ? bolsaTanido(e, a) : null;
  if (((e.d.agua as number) ?? 0) > 0.05) for (const b of bolsasDe(e)) out.push({ prof: b.x + b.y + 0.4, draw: () => bolsaDib(c, aP, b, e, t, tan === b ? cl(a!.t / a!.aviso) : 0) });
  out.push({ prof: j.heroe.x + j.heroe.y + 0.74, draw: () => aliento(c, j, aP, e, t) });
  if (!a || a.fase === 'ir') return;
  for (const mk of a.marcas) {
    if (mk.est === 'ola' && a.fase !== 'recupera') out.push({ prof: suelo + 0.1, draw: () => ola(c, aP, mk, a, t) });
    else if (mk.est === 'ancla' && a.fase === 'aviso') out.push({ prof: suelo + 0.1, draw: () => anclaSello(c, aP, mk, a, t) });
    else if (mk.est === 'tanido' && a.fase === 'aviso') out.push({ prof: suelo + 0.1, draw: () => tanidoSello(c, aP, mk, a, t) });
  }
  if (a.def.id === 'ancla' && a.fase === 'accion') for (const an of (a.d.an as Ancla[]) ?? []) out.push({ prof: an.px + an.py + 0.3, draw: () => cadena(c, aP, m, an, a, t) });
  if (a.def.id === 'tanido' && a.fase === 'aviso') {
    out.push({ prof: m.x + m.y + 0.72, draw: () => barraTanido(c, aP, m, a, t) });
    out.push({ prof: j.heroe.x + j.heroe.y + 0.6, draw: () => flechas(c, aP, j, e, a, t) });
  }
  void VEL_OLA; void R_ANCLA;
}

type Luz = { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean };
/** Las luces de la Campana: el aire bajo cada campana (claro y frío), la ola, el ancla y la campana que el tañido marca. */
export function lucesCampana(j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, L: Luz[]) {
  const ag = (e.d.agua as number) ?? 0;
  for (const b of bolsasDe(e)) if (b.cerrada <= 0 && ag > 0.1) { const [x, y] = aP(b.x, b.y); L.push({ id: 'cmBolsa' + b.id, x, y, h: 10, r: 90, c: [170, 235, 230], k: 0.45 * ag, sinSombra: true }); }
  const a = e.at; if (!a || (a.fase !== 'aviso' && a.fase !== 'accion')) return;
  const q = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1;
  for (const mk of a.marcas) {
    if (mk.est === 'ola') { const s = frenteS(a, (mk.golpe as number) ?? 0); if (s !== null && s < LARGO_OLA) for (let n = -1; n <= 1; n++) { const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), [x, y] = aP(mk.x + ux * s - uy * n * 4, mk.y + uy * s + ux * n * 4); L.push({ id: 'cmOla' + n + ((mk.golpe as number) ?? 0), x, y, h: 10, r: 110, c: [150, 230, 230], k: 0.5, sinSombra: true }); } }
    else if (mk.est === 'ancla' && !mk.hecho) { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'cmAncla' + mk.x.toFixed(1), x, y, h: 8, r: 90, c: [160, 220, 220], k: 0.25 + 0.4 * q, sinSombra: true }); }
    else if (mk.est === 'tanido' && !mk.hecho) { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'cmTan', x, y, h: 10, r: 120, c: [255, 190, 180], k: 0.3 + 0.5 * q, sinSombra: true }); }
  }
}
