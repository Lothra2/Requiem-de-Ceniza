// El HUD forjado en el táctil (iPad, tabletas y teléfono apaisado): el mismo taller que el panel de PC llevado al dedo.
//   Abajo a la izquierda: el orbe de vida en su casa de arco apuntado, con el rosetón del nivel en la punta.
//   Abajo a la derecha: el orbe de maná en su casa, y alrededor un cuarto de rosetón de piedra (banda con filetes de
//   latón y radios) que lleva Golpe, Poder y los tres atajos: la rueda de acción es parte del marco, no flota.
//   Abajo al centro: el cinturón de cuatro en su bandeja, con las cuentas de lo apilado, y el recurso de la clase encima.
//   Por el borde de abajo, la experiencia en una canaleta de latón. Arriba siguen los botones, el minimapa y la misión.
//   La zona del pulgar izquierdo (el joystick) queda libre entre la casa de la vida y el cinturón.
// En el teléfono todo es más chico (orbes de 66 pt, rueda de 114) y el marco más magro; los toques siguen de 44 pt o más.
// Desde el 20 nov 2026 lleva lo mismo que late en el de PC (forja_viva.ts): el rosetón es la brasa de la Marca, la
// reliquia de la clase va en su nicho sobre el cinturón (forja_reliquia.ts), la vida baja raja la piedra y el vidrio,
// los estados van en el aro del orbe, el trago sube por el orbe, la racha sangra por la piedra, con un jefe cae ceniza
// y con el héroe muerto el marco se apaga y la Marca no. Las esculturas no van: en el dedo cada punto cuenta.
import { hudPintado } from './hud_piezas';
import { dibujarBasePintada, pocionPintada } from './hud_pintado_tactil';
import { ctx, W, H, E, RES, SEGURO, ESCALA, hudRoseton } from '../nucleo/lienzo';
import { rasterACanvas, icono } from './comun';
import { ui, COLOR_POCION } from './juego_ui';
import { textoPixel } from './letra_pixel';
import { hud, type Rect } from './hud_rects';
import { msg, type Juego } from '../juego/mundo';
import { cant, tiposCinturon } from '../juego/heroe';
import { dibujarRoseton } from './sello_nivel';
import { espacio, aumentar, cuadroOrbe, cuadroLiq, nuevoCuadroOrbes, frascoVacio, perla, filasColumna, siluetaNegra } from './hud_forja';
import { pulsoHud, grietas, enPiedra, grietasLuz, grietasHondas, marcaFondo, marcaChispas, sangreRacha, cenizaJefe, estadosOrbe, velaMana } from './forja_viva';
import { reliquiaClase, ayudaReliquia } from './forja_reliquia';
import { Taller, M, enOjiva, altoOjiva, bordeOjiva, gargola, doliente, hash } from './forja_taller';
import { Lienzo, PALETA as PAL } from '../../../src/engine/gotico/hud';

const L = (pt: number) => pt / Math.max(0.1, ESCALA);
export const telefono = () => Math.min(innerWidth, innerHeight) < 500;
/** (La arcada, dic 2026) El Rosetón del táctil con la disposición de la arcada que eligió Rick: la Marca al centro sobre la reliquia, el
 *  cinturón en cuatro vitrales, arbotantes de hierro hasta las casas, la gárgola y la doliente encima de los orbes y Golpe en un rosetón
 *  de brasa. `__arcadaMovilVieja` vuelve al Rosetón táctil de antes. */
export const arcada = () => hudRoseton() && !(window as any).__arcadaMovilVieja;

/** La disposición forjada del táctil, con los mismos nombres que la de siempre (disposicion() en hud_tactil.ts). */
export function disposicionForja(m: { l: number; r: number; t: number; b: number }) {
  const tel = telefono(), gap = L(6), B = L(44);
  const ml = L(Math.max(SEGURO.l, tel ? 26 : 10)), mr = L(Math.max(SEGURO.r, tel ? 26 : 10)), mb = L(Math.max(SEGURO.b, tel ? 6 : 8));
  const O = L(tel ? 66 : 86), oy = H - mb - O / 2 - L(10);
  const orbV: [number, number] = [ml + O / 2 + L(14), oy], orbM: [number, number] = [W - mr - O / 2 - L(14), oy];
  const G = L(tel ? 70 : 78), S = L(tel ? 46 : 52), A = L(44), rA = L(tel ? 114 : 128);
  const ang = tel ? [180, 212, 238, 264, 290] : [180, 211, 236, 261, 284];
  const en = (a: number, r = rA): [number, number] => [orbM[0] + Math.cos((a * Math.PI) / 180) * r, orbM[1] + Math.sin((a * Math.PI) / 180) * r];
  const [gx, gy] = en(ang[0]), habs = ang.slice(1).map((a) => en(a));
  const ag = en(ang[3], rA + S / 2 + A / 2 + L(8)), agresivo: Rect = [ag[0] - A / 2, ag[1] - A / 2, A, A];
  const P = L(tel ? 46 : 54), cw = P * 4 + gap * 3;
  const cinturon: Rect = [W / 2 - cw / 2, H - mb - P - L(tel ? 12 : 16), cw, P];
  const xp: Rect = [orbV[0] + O / 2 + L(16), H - L(Math.max(SEGURO.b, 0) + 5), orbM[0] - O / 2 - L(16) - (orbV[0] + O / 2 + L(16)), L(3)];
  const filaW = B * 5 + gap * 4;
  const botones: Rect = [W - m.r - filaW, m.t, filaW, B];
  const R = L(hudPintado() ? 39 : 45); // (el aro pintado va por fuera del mapa)
  const mini: Rect = [botones[0], botones[1] + B + L(8), R * 2, R * 2];
  const rastreo: Rect = [m.l, m.t, Math.max(L(230), 190), Math.max(L(34), 30)];
  // (orbes: el rectángulo de arriba a la izquierda que esquivan la barra del jefe y los mensajes: ahora es la misión)
  // (el botón del registro va a la derecha de la misión: la barra del jefe lo esquiva también)
  const registro: Rect = [m.l + rastreo[2] + L(6), m.t, B, B];
  const orbes: Rect = [m.l, m.t, rastreo[2] + L(6) + B, 0];
  // el nicho de la reliquia de la clase, sobre el cinturón
  const reliquia: Rect = [cinturon[0], cinturon[1] - L(tel ? 44 : 50), cinturon[2], L(tel ? 34 : 38)];
  const casaV: Rect = [orbV[0] - O / 2 - L(14), orbV[1] - O / 2 - L(40), O + L(28), H - (orbV[1] - O / 2 - L(40))];
  const casaM: Rect = [orbM[0] - O / 2 - L(14), orbM[1] - O / 2 - L(16), O + L(28), H - (orbM[1] - O / 2 - L(16))];
  // (la arcada) la Marca al centro, sobre la reliquia: su rueda rodea el sello del nivel
  const arc = arcada(), Rr = 14.4 * escSello() + L(8), marca: [number, number, number] = arc ? [W / 2, reliquia[1] - Rr - L(3), Rr] : [orbV[0], orbV[1] - O / 2 - L(22), 0];
  // el bloque de la Marca (sus pilares y su rueda): no camina un toque ahí, y la cámara del jefe deja al héroe encima
  // las tablillas de los nombres de Golpe y Poder (talladas en la arcada, la letra de pixel encima)
  const tabla: { golpe: [number, number]; poder: [number, number]; w: number; h: number } | null = arc ? { golpe: [gx, gy + G / 2 - L(5)], poder: [habs[0][0], habs[0][1] + S / 2 - L(1)], w: L(46), h: L(13) } : null;
  let casaMarca: Rect | null = arc ? [marca[0] - Rr - L(16), marca[1] - Rr - L(9), 2 * Rr + L(32), reliquia[1] - (marca[1] - Rr - L(9))] : null;
  // las cuatro casillas del cinturón (de corrido; la arcada baja las parte en dos pares con la Marca en medio)
  let celdas: Rect[] = [0, 1, 2, 3].map((i) => [cinturon[0] + i * (P + gap), cinturon[1], P, P] as Rect);
  // (la arcada baja, dic 2026: Rick, con su iPhone acostado, "una barra forjada que queda tapando mucho la pantalla". La Marca, la caja
  //  de la reliquia y los vitrales iban apilados y subían unos 190 pt, justo debajo del héroe. Ahora todo va en una sola fila baja: dos
  //  vitrales, la Marca y otros dos, y encima un dintel de piedra (sin caja negra) con la reliquia de la clase. `__arcada2Vieja` lo de antes)
  const arc2 = arc && !(window as any).__arcada2Vieja;
  let reliquiaToque: Rect = reliquia;
  if (arc2) {
    const Pc = L(tel ? 44 : 50), slot = 2 * Rr + L(tel ? 12 : 16), rowW = Pc * 4 + gap * 2 + slot, x0 = W / 2 - rowW / 2;
    const yC = H - mb - L(tel ? 5 : 10) - Pc, xs = [x0, x0 + Pc + gap, x0 + 2 * Pc + gap + slot, x0 + 3 * Pc + 2 * gap + slot];
    celdas = xs.map((x) => [x, yC, Pc, Pc] as Rect);
    cinturon[0] = x0; cinturon[1] = yC; cinturon[2] = rowW; cinturon[3] = Pc;
    const relH = L(tel ? 18 : 24);
    reliquia[0] = x0 + L(4); reliquia[1] = yC - L(tel ? 1 : 3) - relH; reliquia[2] = rowW - L(8); reliquia[3] = relH;
    marca[0] = W / 2; marca[1] = yC + Pc / 2 - L(1); marca[2] = Rr;
    // el toque de la reliquia: el dintel crece hacia arriba hasta 44 pt (en el dedo, la pieza es más baja que un dedo)
    const tq = Math.max(relH, L(44)); reliquiaToque = [reliquia[0], reliquia[1] + relH - tq, reliquia[2], tq];
    casaMarca = [x0 - L(8), reliquia[1] - L(3), rowW + L(16), H - (reliquia[1] - L(3))];
  }
  return { m, O, B, gap, marca, casaMarca, arc, arc2, celdas, reliquiaToque, tabla, orbes, rastreo, botones, mini, R, G, S, A, gx, gy, habs, agresivo, P, cinturon, xp, orbV, orbM, rA, ang, casaV, casaM, tel, registro, reliquia };
}
export type DispForja = ReturnType<typeof disposicionForja>;

// ------------------------------------------------------------------ el marco del táctil, horneado por tamaño
let marco: { clave: string; cv: HTMLCanvasElement; y0: number; mat: Uint8Array; w: number; h: number; fisV: [number, number, number][]; apagado: HTMLCanvasElement | null; rel: [number, number, number, number]; ros: { cv: HTMLCanvasElement; x: number; y: number } | null; vela: [number, number, number] | null; ojos: [number, number][] } | null = null;
function marcoDe(P: DispForja): typeof marco {
  const e = espacio(), k = RES / e.D, A = (v: number) => v * k;
  const ros = hudRoseton(), clave = `${e.Wa}x${e.Ha}:${Math.round(P.O)}:${Math.round(P.rA)}:${Math.round(P.cinturon[0])}${ros ? 'r' : ''}${P.arc ? 'a' : ''}${P.arc2 ? 'b' : ''}`;
  if (marco && marco.clave === clave) return marco;
  (window as any).__hudTactilHornea = ((window as any).__hudTactilHornea ?? 0) + 1; // (cuántas veces se horneó el marco táctil: para las pruebas)
  const topLog = P.arc ? Math.min(P.orbV[1] - P.O / 2 - L(96), P.orbM[1] - P.rA - P.S / 2 - L(8), P.marca[1] - P.marca[2] - L(20))
    : Math.min(P.orbV[1] - P.O / 2 - L(ros ? 78 : 52), P.orbM[1] - P.rA - P.S / 2 - L(8), ros ? P.orbM[1] - P.O / 2 - L(70) : 1e9);
  const y0 = Math.max(0, Math.floor(A(topLog))), hF = e.Ha - y0, tl = new Taller(e.Wa, hF), B = hF;
  const X = (v: number) => A(v), Y = (v: number) => A(v) - y0;
  const R = A(P.O / 2), tel = P.tel;
  if (P.arc) return marcoArcada(P, e, clave, tl, y0, B, X, Y, A, R);
  if (ros) return marcoRoseton(P, e, clave, tl, y0, B, X, Y, A, R, tel);
  // las dos casas de los orbes
  for (const [lx, ly] of [P.orbV, P.orbM]) {
    const cx = X(lx), oy = Y(ly), a = R + A(L(14)), rho = a * 1.1;
    tl.forma(cx - a, oy - altoOjiva(a, rho), cx + a, B, (x, y) => enOjiva(x, y, cx, oy, a, rho, B), M.PIEDRA, 2, 3, { alto: 5 });
    tl.forma(cx - a + 4, oy - altoOjiva(a - 4, (a - 4) * 1.1), cx + a - 4, B, (x, y) => enOjiva(x, y, cx, oy, a - 4, (a - 4) * 1.1, B) && !enOjiva(x, y, cx, oy, a - 6, (a - 6) * 1.1, B + 6), M.LATON, 7, 1.2, { alto: 2, modo: 'set' });
    if (!tel) for (const [px, py] of bordeOjiva(cx, oy, a, rho, 10)) { if (py > oy - 4) continue; tl.elipsoide(px, py - 1, 2.6, 2.6, 3, M.PIEDRA, 6, 1); tl.elipsoide(2 * cx - px, py - 1, 2.6, 2.6, 3, M.PIEDRA, 6, 1); }
    tl.anillo(cx, oy, R + 2, R + 8, M.HIERRO, 6, 3);
    tl.anillo(cx, oy, R + 7.5, R + 9.5, M.LATON, 7, 1.4);
    for (let q = 0; q < 10; q++) { const an = (q / 10) * Math.PI * 2 + 0.3; tl.elipsoide(cx + Math.cos(an) * (R + 5), oy + Math.sin(an) * (R + 5), 1.4, 1.4, 2, M.LATON, 9, 0); }
  }
  // el muro bajo de las esquinas (de la casa al borde)
  { const hM = A(L(tel ? 26 : 34)), xv = X(P.orbV[0]), xm = X(P.orbM[0]);
    tl.caja(-4, B - hM, xv + 4, hM + 4, M.PIEDRA, 0, 3, { alto: 3 }); tl.caja(xm, B - hM, e.Wa - xm + 4, hM + 4, M.PIEDRA, 0, 3, { alto: 3 });
    tl.sillares(0, B - hM + 4, xv, hM - 4, 11, 26, 3); tl.sillares(xm, B - hM + 4, e.Wa - xm, hM - 4, 11, 26, 5); }
  // el cuarto de rosetón de la rueda: banda de piedra con filetes, radios y los asientos de cada medallón
  { const cx = X(P.orbM[0]), cy = Y(P.orbM[1]), rA = A(P.rA), an = A(P.S) * 0.42, a0 = ((P.ang[0] - 8) * Math.PI) / 180, a1 = ((P.ang[4] + 9) * Math.PI) / 180;
    const enBanda = (x: number, y: number, r0: number, r1: number) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI * 2; return d >= r0 && d <= r1 && a >= a0 && a <= a1; };
    tl.forma(cx - rA - an, cy - rA - an, cx + rA + an, cy + an, (x, y) => enBanda(x, y, rA - an, rA + an), M.PIEDRA, 2, 3, { alto: 4 });
    for (const q of [-an + 3, an - 3]) tl.forma(cx - rA - an, cy - rA - an, cx + rA + an, cy + an, (x, y) => enBanda(x, y, rA + q - 1, rA + q + 1), M.LATON, 6, 1, { alto: 1.5, modo: 'set' });
    // los radios: entre la casa y la banda, a mitad entre medallones
    for (let i = 0; i < 4; i++) { const am = (((P.ang[i] + P.ang[i + 1]) / 2) * Math.PI) / 180; tl.capsula(cx + Math.cos(am) * (R + 9), cy + Math.sin(am) * (R + 9), cx + Math.cos(am) * (rA - an + 2), cy + Math.sin(am) * (rA - an + 2), 2.6, 2.2, M.PIEDRA, 3, 1.2); }
    for (const a of P.ang) { const r = a === P.ang[0] ? A(P.G) / 2 + 3 : A(P.S) / 2 + 3, x = cx + Math.cos((a * Math.PI) / 180) * rA, y = cy + Math.sin((a * Math.PI) / 180) * rA; tl.anillo(x, y, r - 4, r + 1, M.HIERRO, 5, 2.4); }
  }
  // la bandeja del cinturón: zócalo de piedra con borde de latón y una copa hundida por columna
  { const [cx0, cy0, cw, ch] = P.cinturon, x = X(cx0) - 8, y = Y(cy0) - 6, w = A(cw) + 16, h = B - y + 4, g = A(P.gap);
    tl.caja(x - 10, y + 4, w + 20, h, M.PIEDRA, 0, 3, { alto: 3 });
    tl.caja(x, y, w, h, M.LATON, 4, 2, { alto: 2.5 });
    tl.caja(x + 3, y + 3, w - 6, h, M.HUECO, 6, 2, { hundido: true, alto: 4 });
    for (let i = 0; i < 4; i++) { const px = X(cx0) + i * (A(P.P) + g); tl.caja(px - 1, Y(cy0) - 1, A(P.P) + 2, A(P.P) + 2, M.HIERRO, 3, 1, { alto: 1.5, modo: 'set' }); tl.caja(px, Y(cy0), A(P.P), A(P.P), M.HUECO, 4, 1, { hundido: true, alto: 3, modo: 'set' }); }
    void ch; }
  // el nicho de la reliquia de la clase: una caja de piedra con filete de latón que sube de la bandeja
  const rel: [number, number, number, number] = [Math.round(X(P.reliquia[0])), Math.round(Y(P.reliquia[1])), Math.round(A(P.reliquia[2])), Math.round(A(P.reliquia[3]))];
  { const [x, y, w, h] = rel;
    tl.caja(x - 6, y - 5, w + 12, h + 14, M.PIEDRA, 1, 3, { alto: 3 });
    tl.caja(x - 2, y - 2, w + 4, h + 4, M.LATON, 5, 1.5, { alto: 2 });
    tl.caja(x, y, w, h, M.HUECO, 6, 2, { hundido: true, alto: 4, modo: 'set' });
    for (const [qx, qy] of [[x - 4, y - 3], [x + w + 3, y - 3]]) tl.elipsoide(qx + 0.5, qy + 0.5, 1.5, 1.5, 2, M.LATON, 6, 0); }
  // la canaleta de la experiencia
  { const [x, y, w, h] = P.xp; tl.caja(X(x) - 2, Y(y) - 2, A(w) + 4, A(h) + 4, M.LATON, 3, 1.5, { alto: 2 }); tl.caja(X(x), Y(y), A(w), A(h), M.HUECO, 4, 1, { hundido: true, alto: 2, modo: 'set' }); }
  const l = tl.hornear({ sombraMundo: 10 });
  const fisV = enPiedra(grietas(11, R + 2, 8, tel ? 14 : 18), X(P.orbV[0]), Y(P.orbV[1]), tl.mat, tl.w, tl.h, true);
  marco = { clave, cv: aumentar(rasterACanvas(l.r), e.D), y0, mat: tl.mat, w: tl.w, h: tl.h, fisV, apagado: null, rel, ros: null, vela: null, ojos: [] };
  return marco;
}

/** La escala del sello del nivel en el táctil (a puntos enteros del lienzo). */
function escSello() { const obj = L(34) / 27, esc0 = [1, 1.5, 2, 2.5, 3].reduce((m, q) => (Math.abs(q - obj) < Math.abs(m - obj) ? q : m), 1); return Math.max(1, Math.round(esc0 * RES)) / RES; }
/** El marco y los orbes, debajo de los botones. Pone los rectángulos del HUD (las casas no dejan nacer el joystick). */
export function dibujarBaseForja(j: Juego, P: DispForja, t: number) {
  if (hudPintado() && P.arc2) { dibujarBasePintada(j, P, t); return; } // (el HUD pintado, 23 dic 2026)
  const e = espacio(), mc = marcoDe(P); if (!mc) return;
  nuevoCuadroOrbes();
  const h = j.heroe, d = h.d, V = pulsoHud(j, t), kV = V.kV, kM = V.kM, lat = V.lat, f8 = cuadroLiq(t), D = e.D;
  const dx = (x: number) => e.ox + x * D, dy = (y: number) => e.oy + (mc.y0 + y) * D;
  // el rosetón (la Marca) en la punta de la casa de la vida
  const esc = escSello();
  const mx = P.marca[0], my = P.marca[1], Dm = Math.max(1, Math.round(esc * RES));
  const enDev = (fn: () => void) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; try { fn(); } finally { ctx.restore(); } };
  const marca = () => {
    // (Rosetón) el vidrio de la brasa con su cruz, debajo del sello
    if (mc.ros) { const rv = mc.ros; enDev(() => { ctx.globalAlpha = Math.max(0, Math.min(1, 0.42 + 0.58 * V.brasa)); ctx.drawImage(rv.cv, dx(rv.x), dy(rv.y)); ctx.globalAlpha = 1; }); }
    enDev(() => marcaFondo(Math.round(mx * RES), Math.round(my * RES), Dm, V, []));
    dibujarRoseton(d.nivel, V.kxp, mx, my, esc, j.t, true, V.brasa);
    enDev(() => marcaChispas(Math.round(mx * RES), Math.round(my * RES), Dm, V, true)); };
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(mc.cv, e.ox, e.oy + mc.y0 * D);
  const R = Math.round((P.O / 2) * (RES / D)) - 6;
  for (const [tipo, k, [cx, cy], id] of [[h.veneno > 0 ? 'veneno' : h.frio > 0 ? 'helado' : 'vida', kV, P.orbV, 'v'], ['mana', kM, P.orbM, 'm']] as [string, number, [number, number], string][]) {
    const c = cuadroOrbe(tipo, k, f8, R, ultimo[id]); if (!c) continue; ultimo[id] = c;
    const ox = Math.round((cx * RES - e.ox) / D - c.width / 2) * D + e.ox, oy = Math.round((cy * RES - e.oy) / D - c.height / 2) * D + e.oy;
    ctx.drawImage(c, ox, oy, c.width * D, c.height * D);
    const ccx = ox + Math.round(c.width / 2) * D, ccy = oy + Math.round(c.height / 2) * D;
    if (id === 'v' && lat > 0.01) {
      const gx = cx * RES, gy = cy * RES, r0 = (P.O / 2) * RES;
      const gl = ctx.createRadialGradient(gx, gy, r0 * 0.9, gx, gy, r0 * 1.8); gl.addColorStop(0, `rgba(255,30,20,${0.45 * lat})`); gl.addColorStop(1, 'rgba(255,30,20,0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gl; ctx.fillRect(gx - r0 * 1.8, gy - r0 * 1.8, r0 * 3.6, r0 * 3.6); ctx.globalCompositeOperation = 'source-over';
    }
    // la vida baja raja la piedra de la casa: las grietas sangran luz con el latido
    if (id === 'v' && kV < 0.3 && !h.muerto) { const q = (0.3 - kV) / 0.3, hasta = 0.3 + 0.7 * q; grietasHondas(mc.fisV, ccx, ccy, D, 0.5 + 0.5 * q, hasta); grietasLuz(mc.fisV, ccx, ccy, D, '255,40,24', 0.35 + 0.35 * q + 0.5 * lat, hasta); }
    estadosOrbe(j, ccx, ccy, R, D, id as 'v' | 'm', V);
  }
  // (Rosetón, iPad) la vela de la doliente es el maná y los ojos de la gárgola arden con la vida baja
  if (mc.vela) velaMana(dx(mc.vela[0]), dy(mc.vela[1]), D, mc.vela[2], V, false);
  for (const [ox, oy] of mc.ojos) { const a = (0.45 + 0.15 * Math.sin(t * 2.3) + lat * 0.55 + V.jefe * 0.2) * (1 - V.muerto); if (a > 0.02) { ctx.fillStyle = `rgba(255,${Math.round(90 + 80 * (1 - lat))},40,${Math.min(1, a)})`; ctx.fillRect(dx(Math.floor(ox)), dy(Math.floor(oy)), D, D); } }
  // la sangre de la racha por la piedra (las casas, el muro y la bandeja)
  sangreRacha(j, mc.mat, mc.w, mc.h, mc.clave, 2, mc.w - 2, dx, dy, D, t);
  // la experiencia en la canaleta
  { const kx = V.kxp, [x, y, w, hh] = P.xp;
    ctx.fillStyle = '#b8952f'; ctx.fillRect(Math.round(x * RES), Math.round(y * RES), Math.round(w * kx * RES), Math.max(D, Math.round(hh * RES))); ctx.fillStyle = '#f2cc60'; ctx.fillRect(Math.round(x * RES), Math.round(y * RES), Math.round(w * kx * RES), D);
    if (V.subio > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,210,110,${0.55 * V.subio})`; ctx.fillRect(Math.round(x * RES), Math.round(y * RES), Math.round(w * RES), Math.max(D, Math.round(hh * RES))); ctx.globalCompositeOperation = 'source-over'; } }
  // la reliquia de la clase en su nicho
  // (en el teléfono al doble y sin rótulo: la pieza tiene que leerse con el aparato a un brazo; tocarla dice qué es)
  { const kR = P.tel ? 2 : 1; reliquiaClase(j, dx(mc.rel[0]), dy(mc.rel[1]), Math.floor(mc.rel[2] / kR), Math.floor(mc.rel[3] / kR), D * kR, t); }
  // con un jefe despierto cae ceniza y se junta en el canto de la piedra
  if (V.jefe > 0 || cenizaViva) cenizaViva = cenizaJefe(V, mc.mat, mc.w, mc.h, mc.clave, dx, dy, D, true);
  // el héroe muerto: el marco se apaga (la Marca no)
  if (V.muerto > 0.01) { mc.apagado ??= siluetaNegra(mc.cv); ctx.globalAlpha = 0.62 * V.muerto; ctx.drawImage(mc.apagado, e.ox, e.oy + mc.y0 * D); ctx.globalAlpha = 1; }
  ctx.restore();
  // los números de cada orbe, siempre a la vista (en el táctil no hay ratón encima)
  const tn = Math.max(10, Math.round(L(P.tel ? 11 : 12)));
  // (con la letra de pixel, a puntos enteros: el grado sale del tamaño que tenía la letra del navegador)
  const gr = { alin: 'center' as const, escala: tn / 10 };
  textoPixel(`${Math.ceil(h.vida)}`, P.orbV[0], P.orbV[1] + P.O * 0.36, { ...gr, color: '#ffd0c0' });
  textoPixel(`${Math.floor(h.mana)}`, P.orbM[0], P.orbM[1] + P.O * 0.36, { ...gr, color: '#d0dcff' });
  marca();
  hud.orbes = P.orbes; hud.casaVida = P.casaV; hud.casaMana = P.casaM; hud.reliquia = P.reliquiaToque; (window as any).__celdasCinturon = P.celdas;
  if (P.casaMarca) { hud.casaMarca = P.casaMarca; (window as any).__marcaAlto = H - P.casaMarca[1]; (window as any).__marcaAncho = P.casaMarca[2]; if (dentroR(P.casaMarca)) ui.sobreUI = true; } else (window as any).__marcaAlto = 0;
  // tocar la reliquia dice qué es (en el dedo no hay ratón que pase por encima)
  if (dentroR(P.reliquiaToque)) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; const ay = ayudaReliquia(d.clase, true); if (ay && t - tAyuda > 3) { tAyuda = t; msg(j, ay, '#e0d0a0'); } } }
  // las casas no son del mundo: un toque ahí no camina
  if (dentroR(P.casaV) || dentroR(P.casaM)) ui.sobreUI = true;
}
let cenizaViva = false, tAyuda = -9;
const dentroR = (r: Rect) => E.x >= r[0] && E.x < r[0] + r[2] && E.y >= r[1] && E.y < r[1] + r[3];
const ultimo: Record<string, HTMLCanvasElement | null> = {};

/** Lo de adentro de una casilla del cinturón táctil: la poción a pixel entero y las cuentas de lo apilado abajo. */
export function pocionForja(j: Juego, i: number, r: Rect, apretado: boolean) {
  if (hudPintado() && arcada()) { pocionPintada(j, i, r, apretado); return; }
  const d = j.heroe.d, o = d.cinturon[i], tipos = tiposCinturon(d), e = espacio();
  const s = Math.round((r[2] * RES) / e.D), x = Math.round((r[0] * RES - e.ox) / e.D) * e.D + e.ox, y = Math.round((r[1] * RES - e.oy) / e.D) * e.D + e.oy;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  if (apretado) { ctx.fillStyle = 'rgba(255,230,170,0.16)'; ctx.fillRect(x, y, s * e.D, s * e.D); }
  if (!o) frascoVacio(COLOR_POCION[tipos[i]], x, y, s, e.D);
  ctx.restore();
  // (el ícono del objeto se dibuja en puntos lógicos, como en la bolsa)
  if (o) { const pad = r[2] * 0.12; icono(o, r[0] + pad, r[1] + pad * 0.5, r[2] - pad * 2, r[3] - pad * 2.3); }
  const cap = filasColumna(d, o), n = o ? Math.min(cap, cant(o)) : 0, pip = Math.max(3, Math.round(s / 12)), sep = pip + 2, w0 = cap * sep - 2;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  const px0 = x + Math.round((s - w0) / 2) * e.D, py = y + (s - pip - 3) * e.D;
  for (let k = 0; k < cap; k++) perla(px0 + k * sep * e.D, py, pip, e.D, k < n ? COLOR_POCION[o?.pocion ?? tipos[i]] : null);
  ctx.restore();
}

// ------------------------------------------------------------------ el Rosetón en el táctil (tercera vuelta, 18 dic 2026)
// Lo mismo que el forjado táctil (las mismas medidas y toques), con la piedra en ruinas del concepto: los marcos de los
// orbes con su remate en punta, el trébol de hierro y las púas; el rosetón de la Marca (vidrio de brasa con su cruz) en
// la punta de la casa de la vida; la rueda de acción y la bandeja en piedra con musgo y hierro. En el iPad (no en el
// teléfono, donde cada punto cuenta) la gárgola y la doliente con su vela se asoman detrás de los marcos.
function marcoRoseton(P: DispForja, e: ReturnType<typeof espacio>, clave: string, tl: Taller, y0: number, B: number, X: (v: number) => number, Y: (v: number) => number, A: (v: number) => number, R: number, tel: boolean): typeof marco {
  const fsE = A(L(1)) * 0.78, rS = Math.round(14.4 * escSello() * RES / e.D) + 10;
  // la Marca: el centro del sello (lo mismo que dibujarBaseForja)
  const mx = X(P.orbV[0]), my = Y(P.orbV[1] - P.O / 2 - L(22));
  // las esculturas detrás de todo (solo el iPad)
  let vela: [number, number, number] | null = null, ojos: [number, number][] = [];
  if (!tel) {
    const ga = gargola(fsE, 1), dl = doliente(fsE * 1.1, -1, true);
    const gx = Math.round(X(P.orbV[0]) + R * 0.95 - ga.pie[0]), gy = Math.round(Y(P.orbV[1]) - R * 0.62 - ga.pie[1]);
    const dx0 = Math.round(X(P.orbM[0]) - R * 0.78 - dl.pie[0]), dy0 = Math.round(Y(P.orbM[1]) - R * 0.62 - dl.pie[1]);
    tl.pegar(ga.t, gx, gy, 4); tl.pegar(dl.t, dx0, dy0, 4);
    ojos = ga.ojos.map(([a, b]) => [a + gx, b + gy] as [number, number]);
    vela = [Math.round(dl.vela[0] + dx0), Math.round(dl.vela[1] + dy0), Math.max(4, Math.round(8 * fsE * 1.1))];
  }
  // las dos casas: el aro, el remate en punta con su trébol, los pilares y las púas en cruz
  for (const [lx, ly] of [P.orbV, P.orbM]) {
    const cx = X(lx), oy = Y(ly), a = R + A(L(9)), rho = a * 1.62, ys = oy - R * 0.45, ap = ys - altoOjiva(a, rho);
    for (const s of [-1, 1]) { const px = cx + s * (R + A(L(10))), top = oy - R * 0.55;
      tl.caja(px - 4, top, 8, B - top, M.RUINA, 3, 2, { alto: 3 }); tl.capsula(px, top, px, top - A(L(12)), 2.6, 0.6, M.RUINA, 5, 1); }
    tl.forma(cx - a, ap, cx + a, oy, (x, y) => enOjiva(x, y, cx, ys, a, rho, oy), M.RUINA, 2, 3, { alto: 5 });
    tl.forma(cx - a + 5, ap + 5, cx + a - 5, oy, (x, y) => enOjiva(x, y, cx, ys, a - 5, (a - 5) * 1.62, oy), M.HUECO, 2, 2, { hundido: true, alto: 3, modo: 'set' });
    if (!tel) { const tc = (ys + ap) / 2 + 3, tr = Math.max(3, (a - 5) * 0.3); for (const [qx, qy] of [[0, -tr * 0.9], [-tr * 0.85, tr * 0.45], [tr * 0.85, tr * 0.45]]) tl.anillo(cx + qx, tc + qy, tr - 1.6, tr + 0.3, M.HIERRO, 4, 1.4); }
    for (const [px, py] of bordeOjiva(cx, ys, a, rho, 8)) { if (py > ys - 10) continue; tl.capsula(px - 1, py, px - 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); tl.capsula(2 * cx - px + 1, py, 2 * cx - px + 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); }
    tl.capsula(cx, ap + 2, cx, ap - A(L(10)), 2, 0.8, M.HIERRO, 7, 1);
    tl.caja(cx - R - 6, oy, 2 * R + 12, B - oy, M.RUINA, 2, 3, { alto: 4, modo: 'set' });
    tl.anillo(cx, oy, R + 1, R + 11, M.RUINA, 5, 4);
    tl.anillo(cx, oy, R + 2, R + 8, M.HIERRO, 6, 3);
    for (let q = 0; q < 10; q++) { const an = (q / 10) * Math.PI * 2 + 0.3; tl.elipsoide(cx + Math.cos(an) * (R + 5), oy + Math.sin(an) * (R + 5), 1.3, 1.3, 2, M.HIERRO, 9, 0); }
    for (const an of [Math.PI, 0, Math.PI * 0.75, Math.PI * 0.25]) { const c = Math.cos(an), sn = Math.sin(an), r0 = R + 9, l = an === 0 || an === Math.PI ? A(L(11)) : A(L(7));
      tl.capsula(cx + c * r0, oy + sn * r0, cx + c * (r0 + l), oy + sn * (r0 + l), 2.2, 0.4, M.HIERRO, 10, 1); }
  }
  // el rosetón de la Marca en la punta de la casa de la vida: rueda de piedra, plomo y vidrio de brasa
  const Rr = rS, Rv = Rr - 4;
  tl.anillo(mx, my, Rv - 1, Rr + 1, M.RUINA, 12, 5);
  tl.anillo(mx, my, Rr - 3, Rr - 1.5, M.RUINA, 15, 1.2);
  for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + Math.PI / 12; tl.elipsoide(mx + Math.cos(an) * (Rr + 1), my + Math.sin(an) * (Rr + 1), 1.8, 1.8, 2.2, M.RUINA, 14, 1); }
  const vidrio = (x: number, y: number) => { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (d > Rv) return 0; const an = Math.atan2(y + 0.5 - my, x + 0.5 - mx), fr = ((an / (Math.PI * 2)) * 8 + 8.5) % 1;
    return Math.abs(fr - 0.5) * d * 0.78 < 0.55 || d > Rv - 1.1 ? 2 : 1; };
  for (let y = Math.floor(my - Rv); y <= my + Rv; y++) for (let x = Math.floor(mx - Rv); x <= mx + Rv; x++) { const v = vidrio(x, y); if (v) tl.pon(x, y, v === 2 ? 9 : 6, v === 2 ? M.HIERRO : M.V_ROJO, 'set'); }
  // el muro bajo de las esquinas
  { const hM = A(L(tel ? 26 : 34)), xv = X(P.orbV[0]), xm = X(P.orbM[0]);
    tl.caja(-4, B - hM, xv + 4, hM + 4, M.RUINA, 0, 3, { alto: 3 }); tl.caja(xm, B - hM, e.Wa - xm + 4, hM + 4, M.RUINA, 0, 3, { alto: 3 });
    tl.sillares(0, B - hM + 4, xv, hM - 4, 11, 26, 3); tl.sillares(xm, B - hM + 4, e.Wa - xm, hM - 4, 11, 26, 5); }
  // el cuarto de rosetón de la rueda: banda de piedra en ruinas con filetes de hierro y radios
  { const cx = X(P.orbM[0]), cy = Y(P.orbM[1]), rA = A(P.rA), an = A(P.S) * 0.42, a0 = ((P.ang[0] - 8) * Math.PI) / 180, a1 = ((P.ang[4] + 9) * Math.PI) / 180;
    const enBanda = (x: number, y: number, r0: number, r1: number) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI * 2; return d >= r0 && d <= r1 && a >= a0 && a <= a1; };
    tl.forma(cx - rA - an, cy - rA - an, cx + rA + an, cy + an, (x, y) => enBanda(x, y, rA - an, rA + an), M.RUINA, 2, 3, { alto: 4 });
    for (const q of [-an + 3, an - 3]) tl.forma(cx - rA - an, cy - rA - an, cx + rA + an, cy + an, (x, y) => enBanda(x, y, rA + q - 1, rA + q + 1), M.HIERRO, 6, 1, { alto: 1.5, modo: 'set' });
    // las espinas de hierro sobre el canto de afuera de la banda
    for (let k = 0; k <= 9; k++) { const am = a0 + ((a1 - a0) * (k + 0.5)) / 10, r0 = rA + an - 1; tl.capsula(cx + Math.cos(am) * r0, cy + Math.sin(am) * r0, cx + Math.cos(am) * (r0 + 5), cy + Math.sin(am) * (r0 + 5), 1.3, 0.3, M.HIERRO, 7, 1); }
    for (let i = 0; i < 4; i++) { const am = (((P.ang[i] + P.ang[i + 1]) / 2) * Math.PI) / 180; tl.capsula(cx + Math.cos(am) * (R + 9), cy + Math.sin(am) * (R + 9), cx + Math.cos(am) * (rA - an + 2), cy + Math.sin(am) * (rA - an + 2), 2.4, 2, M.HIERRO, 3, 1.2); }
    for (const a of P.ang) { const r = a === P.ang[0] ? A(P.G) / 2 + 3 : A(P.S) / 2 + 3, x = cx + Math.cos((a * Math.PI) / 180) * rA, y = cy + Math.sin((a * Math.PI) / 180) * rA; tl.anillo(x, y, r - 4, r + 1, M.HIERRO, 5, 2.4); }
  }
  // la bandeja del cinturón: piedra en ruinas con su jaula de hierro y una copa hundida por columna
  { const [cx0, cy0, cw] = P.cinturon, x = X(cx0) - 8, y = Y(cy0) - 6, w = A(cw) + 16, h = B - y + 4, g = A(P.gap);
    tl.caja(x - 10, y + 4, w + 20, h, M.RUINA, 0, 3, { alto: 3 });
    tl.caja(x, y, w, h, M.HIERRO, 4, 2, { alto: 2.5 });
    tl.caja(x + 3, y + 3, w - 6, h, M.HUECO, 6, 2, { hundido: true, alto: 4 });
    for (let i = 0; i < 4; i++) { const px = X(cx0) + i * (A(P.P) + g); tl.caja(px - 1, Y(cy0) - 1, A(P.P) + 2, A(P.P) + 2, M.HIERRO, 3, 1, { alto: 1.5, modo: 'set' }); tl.caja(px, Y(cy0), A(P.P), A(P.P), M.HUECO, 4, 1, { hundido: true, alto: 3, modo: 'set' }); } }
  const rel: [number, number, number, number] = [Math.round(X(P.reliquia[0])), Math.round(Y(P.reliquia[1])), Math.round(A(P.reliquia[2])), Math.round(A(P.reliquia[3]))];
  { const [x, y, w, h] = rel;
    tl.caja(x - 6, y - 5, w + 12, h + 14, M.RUINA, 1, 3, { alto: 3 });
    // un arco de piedra sobre el nicho, con su punta
    tl.forma(x + w / 2 - 12, y - 16, x + w / 2 + 12, y - 2, (px, py) => enOjiva(px, py, x + w / 2, y - 3, 12, 15, y - 2), M.RUINA, 2, 2, { alto: 3 });
    tl.caja(x - 2, y - 2, w + 4, h + 4, M.HIERRO, 5, 1.5, { alto: 2 });
    tl.caja(x, y, w, h, M.HUECO, 6, 2, { hundido: true, alto: 4, modo: 'set' }); }
  { const [x, y, w, h] = P.xp; tl.caja(X(x) - 2, Y(y) - 2, A(w) + 4, A(h) + 4, M.HIERRO, 3, 1.5, { alto: 2 }); tl.caja(X(x), Y(y), A(w), A(h), M.HUECO, 4, 1, { hundido: true, alto: 2, modo: 'set' }); }
  tl.romper(0, e.Wa, 17, 3, 16);
  tl.musgo(43, tel ? 0.4 : 0.55);
  const l = tl.hornear({ sombraMundo: 10 });
  const fisV = enPiedra(grietas(11, R + 2, 8, tel ? 14 : 18), X(P.orbV[0]), Y(P.orbV[1]), tl.mat, tl.w, tl.h, true);
  // la Marca encendida: el vidrio con luz detrás y la cruz de brasa, horneado aparte (se pega con la fuerza de la brasa)
  const S = Math.ceil(2 * Rv + 3), ox = Math.floor(mx - Rv - 1), oyR = Math.floor(my - Rv - 1), lv = new Lienzo(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X0 = x + ox, Y0 = y + oyR, v = vidrio(X0, Y0); if (!v) continue;
    const dx = Math.abs(X0 + 0.5 - mx), dy = Math.abs(Y0 + 0.5 - my), d = Math.hypot(dx, dy) / Rv, eA = Math.min(dx, dy), F = PAL.fuego;
    if (eA <= 1.6 + (d > 0.7 ? (d - 0.7) * 6 : 0)) { lv.px(x, y, F[Math.max(0, Math.min(F.length - 1, Math.round((0.95 - 0.35 * d) * (F.length - 1))))]); continue; }
    if (v === 2) continue;
    const k = 0.25 + 0.5 * (1 - d) + (hash(x >> 1, y >> 1, 7) - 0.5) * 0.2;
    lv.px(x, y, F[Math.max(0, Math.min(F.length - 1, Math.round(k * (F.length - 2))))]);
  }
  marco = { clave, cv: aumentar(rasterACanvas(l.r), e.D), y0, mat: tl.mat, w: tl.w, h: tl.h, fisV, apagado: null, rel, ros: { cv: aumentar(rasterACanvas(lv.r), e.D), x: ox, y: oyR }, vela, ojos };
  return marco;
}

// ------------------------------------------------------------------ La arcada (el HUD del teléfono que eligió Rick, dic 2026)
// La propuesta 1 de las tres talladas en t3911_hud_movil_lab.mts, llevada al juego: la cornisa baja de punta a punta; las casas de los
// orbes con su remate en punta abierto (el mundo se ve por dentro del arco); la Marca al centro, en una rueda de vidrio de brasa entre dos
// pilares de punta rota sobre su bloque de sillares, encima de la reliquia; el cinturón en cuatro lancetas de color (verde, ámbar, morado
// y azul); los arbotantes de hierro con espinas de cada lado hasta la Marca; Golpe en un rosetón chico de brasa y Poder, los atajos y el
// interruptor en medallones de vitral; la gárgola sobre la casa de la vida y la doliente con su vela sobre la del maná. Lo vivo (orbes,
// grietas, vela, racha, ceniza, estados, reliquia, cinturón, recargas) se dibuja igual que en el Rosetón táctil.
function marcoArcada(P: DispForja, e: ReturnType<typeof espacio>, clave: string, tl: Taller, y0: number, B: number, X: (v: number) => number, Y: (v: number) => number, A: (v: number) => number, R: number): typeof marco {
  const k = A(L(1)), q = (v: number) => v * k, vivos: [number, number, number][] = [];
  const mx = X(P.marca[0]), my = Y(P.marca[1]), Rr = Math.round(A(P.marca[2])), Rv = Rr - Math.max(3, Math.round(q(4)));
  // la cornisa baja en ruinas de punta a punta, con sus sillares
  { const hC = Math.round(q(8)); tl.caja(-4, B - hC, e.Wa + 8, hC + 4, M.RUINA, 0, 3, { alto: 3 }); tl.sillares(0, B - hC + 1, e.Wa, hC - 1, Math.max(5, Math.round(q(7))), Math.round(q(30)), 11); }
  // las dos casas: remate en punta abierto, pilares rotos con pináculo, aro de hierro con remaches y púas en cruz
  for (const [lx, ly] of [P.orbV, P.orbM]) {
    const cx = X(lx), oy = Y(ly), a = R + q(9), alto = 1.62, rho = a * alto, ys = oy - R * 0.45, ap = ys - altoOjiva(a, rho), m5 = q(5);
    for (const s of [-1, 1]) { const px = cx + s * (R + q(10)), top = oy - R * 0.55; tl.caja(px - q(4), top, q(8), B - top, M.RUINA, 3, 2, { alto: 3 }); tl.capsula(px, top, px, top - q(12), q(2.6), 0.6, M.RUINA, 5, 1); }
    tl.forma(cx - a, ap, cx + a, oy, (x, y) => enOjiva(x, y, cx, ys, a, rho, oy), M.RUINA, 2, 3, { alto: 5 });
    tl.forma(cx - a + m5, ap + m5, cx + a - m5, oy, (x, y) => enOjiva(x, y, cx, ys, a - m5, (a - m5) * alto, oy), M.HUECO, 2, 2, { hundido: true, alto: 3, modo: 'set' });
    for (const [px, py] of bordeOjiva(cx, ys, a, rho, 8)) { if (py > ys - 10) continue; tl.capsula(px - 1, py, px - 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); tl.capsula(2 * cx - px + 1, py, 2 * cx - px + 3, py - 3, 1.4, 0.5, M.RUINA, 6, 1); }
    tl.capsula(cx, ap + 2, cx, ap - q(10), q(2), 0.8, M.HIERRO, 7, 1);
    tl.caja(cx - R - 6, oy, 2 * R + 12, B - oy, M.RUINA, 2, 3, { alto: 4, modo: 'set' });
    // (abierto: el arco en ruinas deja ver el mundo por dentro, sobre el aro del orbe)
    for (let y = Math.floor(ap + m5); y < oy - R - q(12); y++) for (let x = Math.floor(cx - a + q(6)); x <= cx + a - q(6); x++) if (enOjiva(x, y, cx, ys, a - q(6), (a - q(6)) * alto, oy) && tl.den(x, y)) { const i = y * tl.w + x; if (tl.mat[i] === M.HUECO || tl.mat[i] === M.HIERRO) { tl.mat[i] = 0; tl.alt[i] = 0; } }
    tl.anillo(cx, oy, R + 1, R + q(11), M.RUINA, 5, 4); tl.anillo(cx, oy, R + 2, R + q(8), M.HIERRO, 6, 3);
    for (let n = 0; n < 10; n++) { const an = (n / 10) * Math.PI * 2 + 0.3; tl.elipsoide(cx + Math.cos(an) * (R + q(5)), oy + Math.sin(an) * (R + q(5)), 1.3, 1.3, 2, M.HIERRO, 9, 0); }
    for (const an of [Math.PI, 0, Math.PI * 0.75, Math.PI * 0.25]) { const c = Math.cos(an), sn = Math.sin(an), r0 = R + q(9), l = an === 0 || an === Math.PI ? q(11) : q(7); tl.capsula(cx + c * r0, oy + sn * r0, cx + c * (r0 + l), oy + sn * (r0 + l), 2.2, 0.4, M.HIERRO, 10, 1); }
  }
  // la reliquia y el cinturón: la bandeja de piedra y cuatro lancetas de vitral
  const rel: [number, number, number, number] = [Math.round(X(P.reliquia[0])), Math.round(Y(P.reliquia[1])), Math.round(A(P.reliquia[2])), Math.round(A(P.reliquia[3]))];
  const VIDS = [M.V_VERDE, M.V_AMBAR, M.V_MORADO, M.V_AZUL];
  if (P.arc2) {
    // (la arcada baja) una sola fila: la bandeja de piedra con dos vitrales, la Marca y otros dos, y encima el dintel de la reliquia (piedra,
    //  con una moldura y una ranura apenas hundida: la pieza de la clase va sobre la piedra, no en una caja negra)
    const [cx0, cy0, cw] = P.cinturon, x = X(cx0), y = Y(cy0), Pp = A(P.celdas[0]![2]);
    const [rx, ry, rw, rh] = rel;
    tl.caja(x - q(8), ry - q(2), A(cw) + q(16), B - ry + q(2), M.RUINA, 1, 3, { alto: 3 });
    tl.sillares(Math.round(x - q(8)), Math.round(y - q(1)), Math.round(A(cw) + q(16)), Math.round(B - y + q(1)), Math.max(5, Math.round(q(7))), Math.round(q(22)), 9);
    tl.caja(rx - q(2), ry, rw + q(4), rh, M.RUINA, 4, 2, { alto: 4, modo: 'set' });
    tl.caja(rx - q(2), ry + rh - 2, rw + q(4), 2, M.HIERRO, 6, 1, { alto: 1.5, modo: 'set' });
    tl.caja(rx + q(3), ry + q(3), rw - q(6), rh - q(6), M.RUINA, 3, 1, { hundido: true, alto: 1.5, modo: 'set' });
    for (const [qx, qy] of [[rx + 2, ry + rh / 2], [rx + rw - 3, ry + rh / 2]]) tl.elipsoide(qx + 0.5, qy, 1.6, 1.6, 2, M.HIERRO, 9, 0);
    P.celdas.forEach((c, i) => lanceta(tl, X(c[0]) + Pp / 2, Y(c[1]) + Pp / 2, Pp - q(6), Pp - q(6), VIDS[i]!, vivos, Math.max(2, Math.round(q(2))), 1.0));
    // la Marca entre los dos pares: su asiento de sillares y dos pilastras bajas que no pasan del dintel
    tl.caja(mx - Rr - q(5), my - Rr * 0.4, 2 * Rr + q(10), B - (my - Rr * 0.4), M.RUINA, 2, 3, { alto: 4 });
    for (const s of [-1, 1]) { const px = mx + s * (Rr + q(3)); tl.caja(px - q(2.5), ry + rh, q(5), B - ry - rh, M.RUINA, 3, 2, { alto: 3 }); }
  } else {
  { const [rx, ry, rw, rh] = rel; tl.caja(rx - q(6), ry - q(4), rw + q(12), rh + q(8), M.RUINA, 2, 3, { alto: 3 }); tl.caja(rx - 2, ry - 1, rw + 4, rh + 2, M.HUECO, 5, 1, { hundido: true, alto: 3, modo: 'set' }); }
  { const [cx0, cy0, cw] = P.cinturon, x = X(cx0), y = Y(cy0), Pp = A(P.P), g = A(P.gap);
    tl.caja(x - q(10), y - q(8), A(cw) + q(20), B - y + q(8), M.RUINA, 1, 3, { alto: 3 });
    for (let i = 0; i < 4; i++) lanceta(tl, x + i * (Pp + g) + Pp / 2, y + Pp / 2, Pp - q(6), Pp - q(6), VIDS[i]!, vivos, Math.max(2, Math.round(q(2)))); }
  // la Marca al centro: el bloque de sillares, los dos pilares de punta rota y la rueda de vidrio de brasa
  { tl.caja(mx - Rr - q(14), my - q(6), 2 * Rr + q(28), rel[1] - (my - q(6)), M.RUINA, 2, 3, { alto: 3 }); tl.sillares(Math.round(mx - Rr - q(14)), Math.round(my - q(6)), Math.round(2 * Rr + q(28)), Math.round(rel[1] - my + q(6)), Math.max(5, Math.round(q(7))), Math.round(q(16)), 7);
    for (const s of [-1, 1]) { const px = mx + s * (Rr + q(10)); tl.caja(px - q(4), my - Rr - q(2), q(8), rel[1] - (my - Rr - q(2)), M.RUINA, 3, 2, { alto: 3 }); tl.capsula(px, my - Rr - q(2), px + s * q(2), my - Rr - q(9), q(2.8), 0.6, M.RUINA, 5, 1); } }
  }
  const vidrio = (x: number, y: number) => { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (d > Rv) return 0; const an = Math.atan2(y + 0.5 - my, x + 0.5 - mx), fr = ((an / (Math.PI * 2)) * 8 + 8.5) % 1;
    return Math.abs(fr - 0.5) * d * 0.78 < 0.55 || d > Rv - 1.1 ? 2 : 1; };
  tl.anillo(mx, my, Rv - 1, Rr + 1, M.RUINA, 12, 5); tl.anillo(mx, my, Rr - 3, Rr - 1.5, M.RUINA, 15, 1.2);
  for (let n = 0; n < 12; n++) { const an = (n / 12) * Math.PI * 2 + Math.PI / 12; tl.elipsoide(mx + Math.cos(an) * (Rr + 1), my + Math.sin(an) * (Rr + 1), 1.8, 1.8, 2.2, M.RUINA, 14, 1); }
  for (let y = Math.floor(my - Rv); y <= my + Rv; y++) for (let x = Math.floor(mx - Rv); x <= mx + Rv; x++) { const v = vidrio(x, y); if (v) tl.pon(x, y, v === 2 ? 9 : 6, v === 2 ? M.HIERRO : M.V_ROJO, 'set'); }
  // los arbotantes: un nervio de hierro con espinas de cada casa a la Marca (finos: tapan poco y no son de tocar)
  // (Rick, 20 dic 2026: "quítale esas barras, no suman nada": sin arbotantes; `__arbotantesViejos` los vuelve a poner)
  if ((window as any).__arbotantesViejos) for (const s of [-1, 1]) {
    // (la arcada baja: de la casa al canto del dintel, casi tendido)
    const x0 = s < 0 ? X(P.orbV[0]) + R + q(12) : X(P.gx) - q(40), yA = Y(P.orbV[1]) - R - q(8);
    const x1 = P.arc2 ? (s < 0 ? rel[0] - q(4) : rel[0] + rel[2] + q(4)) : mx + s * (Rr + q(14)), y1 = P.arc2 ? rel[1] + rel[3] * 0.5 : my - q(6), sube = P.arc2 ? q(7) : q(26);
    const pts: [number, number][] = []; for (let n = 0; n <= 30; n++) { const u = n / 30; pts.push([x0 + (x1 - x0) * u, yA + (y1 - yA) * u - Math.sin(u * Math.PI) * sube]); }
    for (let n = 0; n < pts.length - 1; n++) tl.capsula(pts[n]![0], pts[n]![1], pts[n + 1]![0], pts[n + 1]![1], q(2.2), q(2.2), M.HIERRO, 6, 1.4);
    for (let n = 3; n < pts.length - 2; n += 4) tl.capsula(pts[n]![0], pts[n]![1], pts[n]![0] + 1, pts[n]![1] - q(5), q(1.2), 0.3, M.HIERRO, 7, 1);
  }
  // la acción: Golpe en un rosetón chico de brasa; Poder, los atajos y el interruptor en medallones de vitral
  { const gx = X(P.gx), gyy = Y(P.gy), r0 = A(P.G) / 2; ruedaChica(tl, gx, gyy, r0, M.V_ROJO, vivos);
    P.habs.forEach(([x, y], i) => medallonVitral(tl, X(x), Y(y), A(P.S) / 2, [M.V_AZUL, M.V_VERDE, M.V_AMBAR, M.V_MORADO][i]!, vivos));
    const ag = P.agresivo; medallonVitral(tl, X(ag[0] + ag[2] / 2), Y(ag[1] + ag[3] / 2), A(ag[2]) / 2, M.V_GRIS, vivos); }
  // las tablillas de los nombres de Golpe y Poder (piedra con su hueco; la letra va viva encima)
  if (P.tabla) for (const [cx, cy] of [P.tabla.golpe, P.tabla.poder]) { const w = A(P.tabla.w), h = A(P.tabla.h), x = Math.round(X(cx) - w / 2), y = Math.round(Y(cy) - h / 2);
    tl.caja(x, y, w, h, M.RUINA, 7, 2, { alto: 3, modo: 'set' }); tl.caja(x + 2, y + 2, w - 4, h - 4, M.HUECO, 8, 1, { hundido: true, alto: 2, modo: 'set' }); }
  // la canaleta de la experiencia sobre la cornisa
  { const [x, y, w, h] = P.xp; tl.caja(X(x) - 2, Y(y) - 2, A(w) + 4, A(h) + 4, M.HIERRO, 3, 1.5, { alto: 2 }); tl.caja(X(x), Y(y), A(w), A(h), M.HUECO, 4, 1, { hundido: true, alto: 2, modo: 'set' }); }
  // las esculturas, encaramadas a las casas: la gárgola sobre la vida, la doliente (su vela se dibuja viva) sobre el maná
  const ga = gargola(q(0.62), 1), dl = doliente(q(0.56), -1, true);
  const gx = Math.round(X(P.orbV[0]) - q(4) - ga.pie[0]), gy = Math.round(Y(P.orbV[1]) - R - q(6) - ga.pie[1]);
  const dx0 = Math.round(X(P.orbM[0]) + q(6) - dl.pie[0]), dy0 = Math.round(Y(P.orbM[1]) - R - q(6) - dl.pie[1]);
  tl.pegar(ga.t, gx, gy, 6); tl.pegar(dl.t, dx0, dy0, 6);
  const ojos = ga.ojos.map(([a, b]) => [a + gx, b + gy] as [number, number]);
  const vela: [number, number, number] = [Math.round(dl.vela[0] + dx0), Math.round(dl.vela[1] + dy0), Math.max(4, Math.round(8 * q(0.56)))];
  tl.romper(0, e.Wa, 17, 3, 16); tl.musgo(43, 0.45);
  const l = tl.hornear({ sombraMundo: 10, vidrioVivo: (x, y) => (vivos.some(([cx, cy, r]) => Math.abs(x - cx) <= r + 1 && Math.abs(y - cy) <= r + 6) ? 0.7 : 0) });
  const fisV = enPiedra(grietas(11, R + 2, 8, 14), X(P.orbV[0]), Y(P.orbV[1]), tl.mat, tl.w, tl.h, true);
  // la Marca encendida: el vidrio con luz detrás y la cruz de brasa, horneado aparte (se pega con la fuerza de la brasa)
  const S = Math.ceil(2 * Rv + 3), ox = Math.floor(mx - Rv - 1), oyR = Math.floor(my - Rv - 1), lv = new Lienzo(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X0 = x + ox, Y0 = y + oyR, v = vidrio(X0, Y0); if (!v) continue;
    const ddx = Math.abs(X0 + 0.5 - mx), ddy = Math.abs(Y0 + 0.5 - my), d = Math.hypot(ddx, ddy) / Rv, eA = Math.min(ddx, ddy), F = PAL.fuego;
    if (eA <= 1.6 + (d > 0.7 ? (d - 0.7) * 6 : 0)) { lv.px(x, y, F[Math.max(0, Math.min(F.length - 1, Math.round((0.95 - 0.35 * d) * (F.length - 1))))]); continue; }
    if (v === 2) continue;
    const kk = 0.25 + 0.5 * (1 - d) + (hash(x >> 1, y >> 1, 7) - 0.5) * 0.2;
    lv.px(x, y, F[Math.max(0, Math.min(F.length - 1, Math.round(kk * (F.length - 2))))]);
  }
  marco = { clave, cv: aumentar(rasterACanvas(l.r), e.D), y0, mat: tl.mat, w: tl.w, h: tl.h, fisV, apagado: null, rel, ros: { cv: aumentar(rasterACanvas(lv.r), e.D), x: ox, y: oyR }, vela, ojos };
  return marco;
}
/** Un vitral en ojiva (lanceta) con su plomo, en un marco de piedra (las casillas del cinturón). */
function lanceta(tl: Taller, cx: number, cy: number, w: number, h: number, vid: number, vivos: [number, number, number][], marco = 3, arranque = 0.6) {
  // (arranque: dónde arranca la punta, en anchos medios bajo el canto de arriba; la arcada baja la lleva más abajo y la punta no sube)
  const a = w / 2 + marco, rho = a * 1.45, yb = cy + h / 2 + marco, ys = cy - h / 2 + a * arranque, ap = ys - altoOjiva(a, rho);
  tl.forma(cx - a, ap, cx + a, yb, (x, y) => enOjiva(x, y, cx, ys, a, rho, yb), M.RUINA, 3, 2, { alto: 3 });
  const ai = w / 2, ri = ai * 1.45;
  for (let y = Math.floor(ap); y <= yb; y++) for (let x = Math.floor(cx - ai); x <= cx + ai; x++) { if (!enOjiva(x, y, cx, ys, ai, ri, yb - marco)) continue;
    const plomo = Math.abs(x + 0.5 - cx) < 0.6 || ((y - Math.floor(ap)) % 9 === 0) || ((x + y) % 11 === 0 && (y % 3 === 0));
    tl.pon(x, y, plomo ? 6 : 4, plomo ? M.HIERRO : vid, 'set'); }
  vivos.push([cx, cy, Math.max(w, h)]);
}
/** El medallón de vitral de un toque: aro de hierro en su anillo de piedra y vidrio con plomo radial. */
function medallonVitral(tl: Taller, cx: number, cy: number, r: number, vid: number, vivos: [number, number, number][]) {
  tl.anillo(cx, cy, r - 2, r + 4, M.RUINA, 4, 3); tl.anillo(cx, cy, r - 3, r + 1, M.HIERRO, 6, 2.4);
  for (let y = Math.floor(cy - r + 2); y <= cy + r - 2; y++) for (let x = Math.floor(cx - r + 2); x <= cx + r - 2; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r - 2.5) continue;
    const an = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), fr = ((an / (Math.PI * 2)) * 6 + 6.5) % 1, plomo = (Math.abs(fr - 0.5) * d * 1.04 < 0.5 && d > r * 0.55) || Math.abs(d - r * 0.55) < 0.6;
    tl.pon(x, y, plomo ? 7 : 4, plomo ? M.HIERRO : vid, 'set'); }
  vivos.push([cx, cy, r]);
}
/** Un rosetón chico (Golpe): rueda de piedra con dovelas, plomo en pétalos y vidrio. */
function ruedaChica(tl: Taller, mx: number, my: number, Rr: number, vid: number, vivos: [number, number, number][]) {
  const Rv = Rr - 4;
  tl.anillo(mx, my, Rv - 1, Rr + 1, M.RUINA, 12, 5); tl.anillo(mx, my, Rr - 3, Rr - 1.5, M.RUINA, 15, 1.2);
  for (let n = 0; n < 12; n++) { const an = (n / 12) * Math.PI * 2 + Math.PI / 12; tl.elipsoide(mx + Math.cos(an) * (Rr + 1), my + Math.sin(an) * (Rr + 1), 1.8, 1.8, 2.2, M.RUINA, 14, 1); }
  for (let y = Math.floor(my - Rv); y <= my + Rv; y++) for (let x = Math.floor(mx - Rv); x <= mx + Rv; x++) { const d = Math.hypot(x + 0.5 - mx, y + 0.5 - my); if (d > Rv) continue;
    const an = Math.atan2(y + 0.5 - my, x + 0.5 - mx), fr = ((an / (Math.PI * 2)) * 8 + 8.5) % 1, plomo = Math.abs(fr - 0.5) * d * (6.2 / 8) < 0.55 || d > Rv - 1.1 || Math.abs(d - Rv * 0.45) < 0.6;
    tl.pon(x, y, plomo ? 9 : 6, plomo ? M.HIERRO : vid, 'set'); }
  vivos.push([mx, my, Rv]);
}
