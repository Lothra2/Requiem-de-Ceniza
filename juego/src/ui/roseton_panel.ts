// El HUD Rosetón de PC (tercera vuelta, 18 dic 2026): la arcada de piedra en ruinas del concepto que eligió Rick
// (juego/herramientas/b3d/referencias/hud/concepto_2.jpg), tallada en pixel con el mismo Taller que el forjado.
//   El centro es un rosetón grande con la Marca adentro: la brasa con la cruz (el sello del nivel es el corazón de la cruz).
//   Los poderes y los atajos van en vitrales ojivales de colores (verde, ámbar, gris, morado y azul, como el concepto,
//   cinco a cada lado; los dos poderes en vitrales altos que rompen la cornisa, rojo de brasa y azul).
//   Los orbes van en las esquinas, en marcos de piedra con remate en punta y púas de hierro; arbotantes de hierro con
//   espinas los unen con el rosetón. La gárgola (vida) y la doliente con su vela (maná) se asoman detrás de cada marco.
// Es otra talla y otro tallado sobre la misma geometría del forjado (forja_panel.ts): lo que late por cuadro lo dibuja
// hud_forja.ts igual que siempre (orbes, grietas, vela, racha, estados, el dintel del jefe, la reliquia, el cinturón...).
import { Lienzo, PALETA as P } from '../../../src/engine/gotico/hud';
import { Taller, M, enOjiva, altoOjiva, bordeOjiva, gargola, doliente, hash, cl } from './forja_taller';
import { geometria, DOL, type Geo, type Talla } from './forja_panel';

/** Lo que cambia de la talla del forjado: los atajos bajan para que su arco quepa bajo la cornisa y el nicho de la
 * reliquia baja bajo el rosetón. */
function ajuste(t: Talla): Talla {
  const n = t.hC >= 60;
  return { ...t, hC: t.hC + 4, filaRap: n ? 22 : 20, filaTec: n ? 52 : 46, nicho: n ? [28, 34, 110] : [22, 34, 84] };
}
/** El radio de la piedra del rosetón y su centro sobre la cornisa. */
const rosR = (t: Talla) => (t.hC >= 64 ? 53 : 42);
const rosY = (t: Talla) => (t.hC >= 64 ? -28 : -23);
/** La escala de las esculturas en el Rosetón (se asoman detrás del marco: un poco más chicas que en el forjado). */
const ESC = 1.12;
/** Lo que el lienzo del marco tiene que tener de alto sobre el borde de abajo. */
function hfMin(t: Talla) {
  const casa = t.orbY + t.R + 2 + 84 * t.fs * ESC, gab = t.orbY + t.R * 0.45 + altoOjiva(t.R + 9, (t.R + 9) * 1.62) + 16 * t.f, ros = t.hC - rosY(t) + rosR(t) + 14, punta = t.orbY + altoOjiva(t.arcoA - 10, (t.arcoA - 10) * 1.3) + 22;
  return Math.max(casa, ros, punta, gab) + 16;
}

/** El remate en punta de cada marco de orbe: semiancho, arranque y radio del arco (alto y apuntado, como el concepto). */
export const remate = (t: Talla, oy: number) => { const a = t.R + 9, rho = a * 1.62, ys = oy - t.R * 0.45; return { a, rho, ys, punta: ys - altoOjiva(a, rho) }; };

export function geometriaRoseton(Wa: number, Ha: number): Geo | null {
  const g = geometria(Wa, Ha, ajuste, hfMin); if (!g) return null;
  const t = g.t, R = rosR(t);
  g.roseton = [g.cen + t.ALTAR / 2, g.yT + rosY(t)];
  g.ros = { R, Rv: R - (R > 44 ? 13 : 10) };
  g.xpCorte = [g.roseton[0] - R - 6, g.roseton[0] + R + 6];
  // las esculturas: en el hombro de adentro de cada marco, medio tapadas por el remate y el aro
  const fs = t.fs * ESC, ga = gargola(fs, 1), dl = doliente(fs * DOL, -1);
  // (detrás del remate, del lado de adentro: la cabeza y las alas asoman por encima del canto del arco)
  // (encaramadas al pilar de adentro de cada marco: el pilar, el aro y el remate les tapan el pie y medio cuerpo)
  const pieY = (oy: number) => Math.round(oy - t.R * 0.6 + 4);
  g.garg = [Math.round(g.orbV[0] + t.R + 8 - ga.pie[0]), Math.round(pieY(g.orbV[1]) - ga.pie[1])];
  g.dol = [Math.round(g.orbM[0] - t.R - 14 - dl.pie[0]), Math.round(pieY(g.orbM[1]) - 2 - dl.pie[1])];
  g.ojos = ga.ojos.map(([a, b]) => [a + g.garg[0], b + g.garg[1]] as [number, number]);
  g.llama = [dl.llama[0] + g.dol[0], dl.llama[1] + g.dol[1]];
  g.vela = [Math.round(dl.vela[0] + g.dol[0]), Math.round(dl.vela[1] + g.dol[1])];
  g.velaH = Math.max(5, Math.round(8 * fs * DOL));
  g.apex = Math.min(g.garg[1] + 6, g.dol[1] + 6, Math.floor(remate(t, g.orbV[1]).punta) - 16);
  return g;
}

// ------------------------------------------------------------------ vitrales
/** El vano ojival de un vitral: semiancho, dónde arranca el arco y su punta. */
export function vano(x: number, y: number, s: number, alto = false) {
  const a = s / 2 + (alto ? 1 : 0), ys = y + (alto ? 4 : 2), rho = a * (alto ? 1.32 : 1.25);
  return { cx: x + s / 2, a, ys, rho, punta: ys - altoOjiva(a, rho) };
}
/** El vidrio de cada atajo, en el orden del concepto, y el de los dos poderes. */
const VIDRIO_ATAJO = [M.V_VERDE, M.V_AMBAR, M.V_GRIS, M.V_MORADO, M.V_AZUL];
const VIDRIO_PODER = [M.V_ROJO, M.V_AZUL];
/** Un vitral: el marco de piedra, el vidrio de su color y el plomo (una cruz florida en lo alto del arco). */
function vitral(tl: Taller, x: number, y: number, s: number, abajo: number, mat: number, alto: boolean, base: number) {
  const v = vano(x, y, s, alto), { cx, a, ys, rho } = v, fr = alto ? 5 : 3;
  // el marco: piedra que sube del muro, con su moldura
  tl.forma(cx - a - fr, ys - altoOjiva(a + fr, (a + fr) * (rho / a)), cx + a + fr, abajo, (px, py) => enOjiva(px, py, cx, ys, a + fr, (a + fr) * (rho / a), abajo), M.RUINA, base, 2.5, { alto: 4, modo: 'set' });
  tl.forma(cx - a - 1, ys - altoOjiva(a + 1, (a + 1) * (rho / a)), cx + a + 1, abajo, (px, py) => enOjiva(px, py, cx, ys, a + 1, (a + 1) * (rho / a), abajo) && !enOjiva(px, py, cx, ys, a, rho, abajo + 4), M.HIERRO, base + 3, 1, { alto: 1.5, modo: 'set' });
  // el vidrio, hundido
  tl.forma(cx - a, v.punta, cx + a, abajo, (px, py) => enOjiva(px, py, cx, ys, a, rho, abajo), mat, base - 2, 1, { hundido: true, alto: 1, modo: 'set' });
  // el plomo: el mainel, la cruz florida en el arco y dos travesaños
  const plomo = (px: number, py: number) => tl.pon(px, py, base + 1, M.HIERRO, 'set');
  const top = Math.ceil(v.punta) + 2, cxi = Math.floor(cx - 0.5);
  for (let py = top; py < abajo; py++) { plomo(cxi, py); if (alto) plomo(cxi + 1, py); }
  const brazo = Math.round(ys - (ys - v.punta) * 0.42), ab = Math.round(a * 0.55);
  for (let px = -ab; px <= ab; px++) plomo(cxi + px + (alto ? 1 : 0) * (px > 0 ? 1 : 0), brazo);
  for (const sx of [-1, 1]) { const ex = cxi + sx * ab + (alto && sx > 0 ? 1 : 0); plomo(ex, brazo - 1); plomo(ex, brazo + 1); plomo(ex + sx, brazo - 2); plomo(ex + sx, brazo + 2); }
  plomo(cxi - 1, top + 1); plomo(cxi + 1 + (alto ? 1 : 0), top + 1);
  // los paños de abajo, en rombos de plomo (solo en el arco: lo de abajo lo tapa el ícono cuando hay poder)
  for (let py = brazo + 3; py < ys + (alto ? 6 : 3); py++) for (let px = Math.ceil(cx - a); px < cx + a; px++) {
    const u = px - cx, w = py - brazo; if (!enOjiva(px, py, cx, ys, a - 1, rho - 1, abajo)) continue;
    if (((u + w) & 7) === 0 || ((u - w + 64) & 7) === 0) plomo(px, py);
  }
  void bordeOjiva;
}

/** Los puntos de una curva de Bézier cuadrática (para los arbotantes). */
function bezier(p0: [number, number], p1: [number, number], p2: [number, number], n: number): [number, number][] {
  const o: [number, number][] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; o.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]); }
  return o;
}

/**
 * El marco del Rosetón. `llenos`: los vitrales de los atajos encendidos (el pedazo que hud_forja.ts pega encima de los
 * atajos con poder). `sinVela`: la doliente sin su vela (la dibuja velaMana por cuadro).
 */
export function tallarRoseton(g: Geo, llenos = false, sinVela = true): Taller {
  const { t, Wa, HF, B, yT } = g, tl = new Taller(Wa, HF), R = g.ros!.R, Rv = g.ros!.Rv, [rx, ry] = g.roseton;
  const hMuro = t.hC - 12;
  // 1. el muro bajo en ruinas: más allá de las casas y los hombros entre cada casa y la consola
  const muro = (a: number, b: number, sem: number) => {
    if (b - a < 2) return;
    tl.caja(a - 4, B - hMuro, b - a + 8, hMuro + 4, M.RUINA, 0, 3, { alto: 3 });
    tl.caja(a - 4, B - hMuro - 4, b - a + 8, 6, M.RUINA, 2, 3, { alto: 4 });
    tl.sillares(a, B - hMuro + 3, b - a, hMuro - 3, 12, 30, sem);
    for (let x = a; x < b; x++) { const i = (B - hMuro + 4) * tl.w + x; void i; }
  };
  muro(0, g.x0 + t.arcoA, 21); muro(g.x1 - t.arcoA, Wa, 23);
  muro(g.casaV + t.arcoA, g.conI + 4, 25); muro(g.conD - 4, g.casaM + t.arcoA, 27);
  // 2. las esculturas, detrás de todo: se asoman por encima del marco de cada orbe
  { const fs = t.fs * ESC, ga = gargola(fs, 1), dl = doliente(fs * DOL, -1, sinVela);
    tl.pegar(ga.t, g.garg[0], g.garg[1], 4); tl.pegar(dl.t, g.dol[0], g.dol[1], 4); }
  // 4. la consola: cuerpo de piedra en ruinas, zócalo y cornisa mellada
  const bx0 = g.conI, bx1 = g.conD;
  tl.caja(bx0, yT + 2, bx1 - bx0, t.hC - 2, M.RUINA, 6, 3, { alto: 3, modo: 'set' });
  tl.caja(bx0, B - 5, bx1 - bx0, 5, M.RUINA, 9, 2, { alto: 2, modo: 'set' });
  tl.caja(bx0 - 2, yT - 1, bx1 - bx0 + 4, t.cor + 1, M.RUINA, 9, 3, { alto: 4, modo: 'set' });
  tl.sillares(bx0, yT + t.cor + 2, bx1 - bx0, t.hC - t.cor - 7, 15, 38, 7, 1.6);
  for (let x = bx0 + 2; x < bx1 - 3; x += 5) tl.caja(x, yT + t.cor, 3, 3, M.RUINA, 8, 1, { alto: 2 });
  // la canaleta de la experiencia, partida por el rosetón
  { const [xa, xb] = g.xpCorte!; for (const [a, b] of [[g.xp[0], xa], [xb, g.xp[0] + g.xp[2]]]) { tl.caja(a - 2, g.xp[1] - 2, b - a + 4, g.xp[3] + 4, M.HIERRO, 12, 2, { alto: 2 }); tl.caja(a, g.xp[1], b - a, g.xp[3], M.HUECO, 13, 1, { hundido: true, alto: 3 }); } }
  // pilastras con pináculos (alguno roto)
  for (const [k, px] of [g.pozoI[0] - 9, g.rapI + 1, g.rapD + t.RAP - 1, g.pozoD[0] + t.hab + 9].entries()) {
    tl.caja(px - 3, yT + t.cor + 3, 6, t.hC - t.cor - 8, M.RUINA, 8, 2, { alto: 3 });
    tl.caja(px - 4, B - 9, 8, 4, M.RUINA, 9, 1.5, { alto: 3 });
    const roto = hash(k, 1, 91) < 0.5, alto = roto ? 4 : 9;
    tl.caja(px - 3, yT - alto, 6, alto + 1, M.RUINA, 9, 2, { alto: 3 });
    if (!roto) { tl.capsula(px, yT - alto, px, yT - alto - 7 * t.f, 2.4, 0.6, M.RUINA, 11, 1); tl.elipsoide(px - 3, yT - alto - 1, 1.6, 1.6, 2, M.RUINA, 11, 1); tl.elipsoide(px + 3, yT - alto - 1, 1.6, 1.6, 2, M.RUINA, 11, 1); }
  }
  // 5. el rosetón: los pilares que lo flanquean, la rueda de piedra, la tracería de plomo y el vidrio de la brasa
  { const pil = R + 6;
    // el bloque de piedra donde va engastada la rueda (como el concepto: sillares toscos detrás del rosetón)
    tl.caja(rx - pil - 4, ry - R * 0.5, 2 * pil + 8, B - (ry - R * 0.5), M.RUINA, 5, 3, { alto: 4, modo: 'set' });
    tl.sillares(rx - pil - 4, ry - R * 0.5 + 2, 2 * pil + 8, B - (ry - R * 0.5) - 2, 13, 26, 31, 1.4);
    // los pilares que la flanquean, más altos que el bloque, con la punta rota (el de la izquierda más entero)
    for (const s of [-1, 1]) { const px = rx + s * pil, top = ry - R * (s < 0 ? 0.92 : 0.66);
      tl.forma(px - 7, top - 8, px + 7, B, (x, y) => Math.abs(x + 0.5 - px) <= 7 - (y < top + 4 ? 1 : 0) && y >= top + Math.round((hash(x, 3, s + 5) - 0.3) * 7 + (s < 0 ? Math.abs(x + 0.5 - px) * 0.6 : (x - px) * 0.5)), M.RUINA, 8, 2.5, { alto: 5, modo: 'set' });
      tl.caja(px - 8, ry + 6, 16, 4, M.RUINA, 12, 1.5, { alto: 3 });
      tl.sillares(px - 7, top, 14, B - top, 11, 14, 33 + s, 1.2); }
    // la rueda: aro de piedra con su moldura y unas almenas de crestería (las de arriba, mordidas)
    tl.anillo(rx, ry, Rv - 1, R + 1, M.RUINA, 12, 7);
    tl.anillo(rx, ry, R - 4, R - 2, M.RUINA, 17, 1.5);
    tl.anillo(rx, ry, Rv + 1, Rv + 3, M.RUINA, 16, 1.5);
    // las dovelas: juntas que cortan la rueda en rayos
    { const pts: [number, number][] = []; for (let k = 0; k < 20; k++) { const an = (k / 20) * Math.PI * 2; for (let rr = Rv + 3.5; rr < R - 4.5; rr += 0.5) pts.push([Math.round(rx + Math.cos(an) * rr), Math.round(ry + Math.sin(an) * rr)]); } tl.surco(pts, 1.6); }
    for (let k = 0; k < 16; k++) { const an = (k / 16) * Math.PI * 2 + Math.PI / 16; if (Math.sin(an) < -0.75 && hash(k, 2, 93) < 0.4) continue; tl.elipsoide(rx + Math.cos(an) * (R + 1.5), ry + Math.sin(an) * (R + 1.5), 2.6, 2.6, 3, M.RUINA, 14, 1); }
    tl.capsula(rx, ry - R - 1, rx, ry - R - 9 * t.f, 2.6, 1.2, M.RUINA, 14, 1); tl.elipsoide(rx, ry - R - 10 * t.f, 2.4, 2.4, 2.6, M.RUINA, 15, 1);
    // el vano: vidrio rojo de brasa (apagado: lo enciende la Marca por cuadro) con la tracería de plomo
    const cent = 16.5, petC = (Rv + cent) / 2, petR = (Rv - cent) / 2 + 0.6;
    for (let y = Math.floor(ry - Rv); y <= ry + Rv; y++) for (let x = Math.floor(rx - Rv); x <= rx + Rv; x++) {
      const dx = x + 0.5 - rx, dy = y + 0.5 - ry, d = Math.hypot(dx, dy); if (d > Rv) continue;
      const an = Math.atan2(dy, dx);
      let plomo = Math.abs(d - cent) < 0.8 || d > Rv - 1.1;
      for (let k = 0; k < 8 && !plomo; k++) { const a = (k / 8) * Math.PI * 2, px = rx + Math.cos(a) * petC, py = ry + Math.sin(a) * petC; if (Math.abs(Math.hypot(x + 0.5 - px, y + 0.5 - py) - petR) < 0.75) plomo = true; }
      // los rayos entre pétalos
      const fr = ((an / (Math.PI * 2)) * 8 + 8.5) % 1; if (!plomo && d > cent && Math.abs(fr - 0.5) * d * 0.78 < 0.55) plomo = true;
      tl.pon(x, y, plomo ? 9 : 6, plomo ? M.HIERRO : M.V_ROJO, 'set');
    }
  }
  // 6. las casas de los orbes: el aro de piedra y hierro con púas en cruz, el remate en punta con su tracería y
  // pilares con pináculo a los lados (como el concepto); la casa baja hasta el piso
  for (const [cx, oy] of [g.orbV, g.orbM]) {
    const rm = remate(t, oy), { a, rho, ys } = rm, ap = rm.punta;
    // los pilares a los lados con su pináculo (el de afuera más alto)
    for (const s of [-1, 1]) { const px = cx + s * (t.R + 14), top = oy - t.R * (s * (cx - Wa / 2) > 0 ? 0.95 : 0.6);
      tl.caja(px - 5, top, 10, B - top, M.RUINA, 8, 2.5, { alto: 4, modo: 'set' });
      tl.caja(px - 6, top - 2, 12, 4, M.RUINA, 10, 1.5, { alto: 3 });
      if (s * (cx - Wa / 2) > 0) { tl.capsula(px, top - 2, px, top - 18 * t.f, 3.4, 0.7, M.RUINA, 11, 1); for (const q of [-1, 1]) tl.elipsoide(px + q * 3.2, top - 7 * t.f, 1.4, 1.4, 1.8, M.RUINA, 12, 1); } }
    // el remate: un arco alto en punta, con un borde moldurado, crestería y la tracería (un trébol de hierro) adentro
    tl.forma(cx - a, ap, cx + a, oy, (x, y) => enOjiva(x, y, cx, ys, a, rho, oy), M.RUINA, 10, 3, { alto: 5 });
    tl.forma(cx - a + 4, ap + 4, cx + a - 4, oy, (x, y) => enOjiva(x, y, cx, ys, a - 4, (a - 4) * 1.62, oy) && !enOjiva(x, y, cx, ys, a - 6, (a - 6) * 1.62, oy + 20), M.RUINA, 13, 1.2, { alto: 2, modo: 'set' });
    tl.forma(cx - a + 6, ap + 6, cx + a - 6, oy, (x, y) => enOjiva(x, y, cx, ys, a - 6, (a - 6) * 1.62, oy), M.HUECO, 9, 2, { hundido: true, alto: 3, modo: 'set' });
    { const tc = (ys + ap) / 2 + 3, tr = Math.max(4, (a - 6) * 0.32);
      for (const [qx, qy] of [[0, -tr * 0.9], [-tr * 0.85, tr * 0.45], [tr * 0.85, tr * 0.45]]) tl.anillo(cx + qx, tc + qy, tr - 2, tr + 0.3, M.HIERRO, 11, 1.6);
      tl.capsula(cx, tc + tr * 1.4, cx, ys + 2, 1.3, 1.3, M.HIERRO, 11, 1); }
    for (const [px, py] of bordeOjiva(cx, ys, a, rho, 8)) { if (py > ys - 14) continue; tl.capsula(px - 1, py, px - 3.5, py - 3.5, 1.6, 0.6, M.RUINA, 13, 1); tl.capsula(2 * cx - px + 1, py, 2 * cx - px + 3.5, py - 3.5, 1.6, 0.6, M.RUINA, 13, 1); }
    tl.capsula(cx, ap + 3, cx, ap - 14 * t.f, 2.4, 1, M.HIERRO, 16, 1); tl.capsula(cx - 4.5, ap - 7 * t.f, cx + 4.5, ap - 7 * t.f, 1.1, 1.1, M.HIERRO, 16, 1);
    tl.elipsoide(cx, ap - 15 * t.f, 1.8, 1.8, 2, M.HIERRO, 17, 0);
    // el cuerpo de la casa: piedra bajo el aro, hasta el piso
    tl.caja(cx - t.R - 9, oy, 2 * t.R + 18, B - oy, M.RUINA, 12, 3, { alto: 4, modo: 'set' });
    // el aro: piedra, hierro y remaches de hierro
    tl.anillo(cx, oy, t.R + 2, t.R + 15, M.RUINA, 15, 5);
    tl.anillo(cx, oy, t.R + 4, t.R + 11, M.HIERRO, 18, 3.4);
    for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + Math.PI / 12; tl.elipsoide(cx + Math.cos(an) * (t.R + 7.5), oy + Math.sin(an) * (t.R + 7.5), 1.5, 1.5, 2, M.HIERRO, 21, 0); }
    // las púas de hierro: a los lados, abajo y en los cuartos de abajo, en cruz (como el concepto)
    for (const an of [Math.PI, 0, Math.PI / 2, Math.PI * 0.75, Math.PI * 0.25, -Math.PI / 4, -Math.PI * 0.75]) {
      const c = Math.cos(an), sn = Math.sin(an), r0 = t.R + 13, l = an === Math.PI / 2 ? 18 : an === 0 || an === Math.PI ? 15 : 9;
      const x0 = cx + c * r0, y0 = oy + sn * r0, x1 = cx + c * (r0 + l * t.f), y1 = oy + sn * (r0 + l * t.f);
      tl.capsula(x0, y0, x1, y1, 2.8, 0.5, M.HIERRO, 20, 1);
      if (l > 10) { const mx = (x0 * 2 + x1) / 3, my = (y0 * 2 + y1) / 3; tl.capsula(mx - sn * 5, my + c * 5, mx + sn * 5, my - c * 5, 1.1, 1.1, M.HIERRO, 21, 1); for (const q of [-1, 1]) tl.capsula(mx + q * sn * 5, my - q * c * 5, mx + q * sn * 5 + c * 3, my - q * c * 5 + sn * 3, 0.9, 0.3, M.HIERRO, 21, 1); }
    }
  }
  // 3. los arbotantes de hierro: de cada marco al rosetón, dos cintas en arco con espinas, rizos entre ellas y
  // montantes que bajan a la piedra
  const arbotantes: [number, number][][] = [];
  for (const s of [-1, 1]) {
    const [ox, oy] = s < 0 ? g.orbV : g.orbM, p0: [number, number] = [ox - s * (t.R + 16), oy - t.R * 0.7], p2: [number, number] = [rx + s * (R + 3), ry - R * 0.25];
    const p1: [number, number] = [(p0[0] * 0.55 + p2[0] * 0.45), Math.min(p0[1], p2[1]) - 46 * t.f];
    const gap = 13 * t.f, arriba = bezier(p0, p1, p2, 120), abajo = bezier([p0[0], p0[1] + gap], [p1[0], p1[1] + gap * 1.25], [p2[0], p2[1] + gap], 120);
    arbotantes.push(arriba);
    for (let i = 0; i + 1 < arriba.length; i++) { tl.capsula(arriba[i][0], arriba[i][1] - 1, arriba[i + 1][0], arriba[i + 1][1] - 1, 4.2, 4.2, M.RUINA, 15, 0.9); tl.capsula(arriba[i][0], arriba[i][1] + 2.5, arriba[i + 1][0], arriba[i + 1][1] + 2.5, 1.5, 1.5, M.HIERRO, 18, 1); tl.capsula(abajo[i][0], abajo[i][1], abajo[i + 1][0], abajo[i + 1][1], 1.9, 1.9, M.HIERRO, 15, 1); }
    // espinas que salen de la cinta de arriba hacia el cielo, inclinadas hacia afuera
    for (let i = 5; i < arriba.length - 5; i += 8) {
      const [x, y] = arriba[i], l = (i / 8) % 2 ? 7 : 4.5;
      tl.capsula(x, y - 4, x + s * 2.5, y - 3 - l * t.f, 1.5, 0.4, M.HIERRO, 19, 1);
    }
    // rizos: eses de hierro (dos medias vueltas encontradas) entre las dos cintas, y una púa que cuelga
    const media = (cx: number, cy: number, r: number, a0: number) => { let px = cx + Math.cos(a0) * r, py = cy + Math.sin(a0) * r; for (let k = 1; k <= 10; k++) { const a = a0 + (k / 10) * Math.PI * 1.25, qx = cx + Math.cos(a) * r, qy = cy + Math.sin(a) * r; tl.capsula(px, py, qx, qy, 1.1, 1.1, M.HIERRO, 15, 1); px = qx; py = qy; } };
    for (let i = 7; i < abajo.length - 7; i += 12) {
      const [xa, ya] = arriba[i], [xb, yb] = abajo[i], cx = (xa + xb) / 2, cy = (ya + yb) / 2, r = Math.max(2.4, Math.abs(yb - ya) / 4);
      media(cx - r * 0.9, cy - r * 0.5, r, Math.PI * 0.1); media(cx + r * 0.9, cy + r * 0.5, r, Math.PI * 1.1);
      if ((i - 7) % 24 === 0) tl.capsula(xb, yb + 1, xb - s * 1.5, yb + 7 * t.f, 1.4, 0.3, M.HIERRO, 15, 1);
    }
  }
  // 7. los dos poderes: vitrales altos que rompen la cornisa (el botón del ratón va grabado en el vidrio, arriba)
  for (const [k, [x, y]] of [g.pozoI, g.pozoD].entries()) {
    const v = vano(x, y, t.hab, true);
    tl.caja(x - 9, yT - 2, t.hab + 18, B - yT + 2, M.RUINA, 10, 3, { alto: 3, modo: 'set' });
    tl.forma(v.cx - v.a - 9, v.punta - 9, v.cx + v.a + 9, yT + 4, (px, py) => enOjiva(px, py, v.cx, v.ys, v.a + 9, (v.a + 9) * 1.3, yT + 4), M.RUINA, 10, 3, { alto: 4 });
    tl.capsula(v.cx, v.punta - 6, v.cx, v.punta - 14 * t.f, 2.4, 0.8, M.RUINA, 14, 1);
    vitral(tl, x, y, t.hab, y + t.hab, VIDRIO_PODER[k], true, 14);
    tl.caja(x - 2, y - 1, t.hab + 4, t.hab + 3, M.HIERRO, 13, 1.5, { alto: 2, modo: 'set' });
    tl.caja(x, y, t.hab, t.hab, M.HUECO, 15, 1, { hundido: true, alto: 3, modo: 'set' });
  }
  // 8. los atajos: cada uno un vitral de su color. Lleno, el vidrio se enciende (al hornear) y lleva la tecla de latón
  for (const [i, [x, y]] of g.rapidos.entries()) {
    vitral(tl, x, y, t.rap, y + t.rap, VIDRIO_ATAJO[i % 5], false, 10);
    if (llenos) tl.caja(x + Math.floor(t.rap / 2) - 7, yT + t.filaTec - 2, 14, 9, M.LATON, 10, 1.5, { alto: 2, modo: 'set' });
    else tl.caja(x + Math.floor(t.rap / 2) - 7, yT + t.filaTec - 2, 14, 9, M.RUINA, 9, 1.5, { alto: 0.8, modo: 'set' });
  }
  // 9. las placas del menú en su zócalo
  for (const p of g.placas) tl.caja(p.x - 2, p.y - 2, t.plW + 4, t.plH + 4, M.HIERRO, 8, 1.5, { hundido: true, alto: 2, modo: 'set' });
  // 10. el cinturón en dos pares: jaulas de hierro con su copa, la tecla y las cuentas
  for (const i0 of [0, 2]) {
    const x = g.poc[i0][0] - 4, y = yT + t.bandeja[0], w = 2 * t.poc + t.pocG + 8, h = t.bandeja[1] - t.bandeja[0];
    tl.caja(x - 2, y - 2, w + 4, h + 4, M.RUINA, 9, 2, { alto: 3, modo: 'set' });
    tl.caja(x, y, w, h, M.HIERRO, 11, 2, { alto: 2.5, modo: 'set' });
    tl.caja(x + 2, y + 2, w - 4, h - 4, M.HUECO, 13, 2, { hundido: true, alto: 4, modo: 'set' });
    for (const i of [i0, i0 + 1]) {
      const [px, py] = g.poc[i];
      tl.caja(px - 1, py - 1, t.poc + 2, t.poc + 2, M.HIERRO, 9, 1, { alto: 1.5, modo: 'set' });
      tl.caja(px, py, t.poc, t.poc, M.HUECO, 10, 1, { hundido: true, alto: 3, modo: 'set' });
      tl.caja(px, yT + t.pipY - 2, 9, 9, M.LATON, 12, 1.5, { alto: 2, modo: 'set' });
    }
  }
  // 11. el nicho de la reliquia, bajo el rosetón
  { const [x, y, w, h] = g.rec;
    tl.caja(x - 4, y - 3, w + 8, h + 6, M.HIERRO, 9, 2, { alto: 3, modo: 'set' });
    tl.caja(x - 2, y - 1, w + 4, h + 2, M.LATON, 11, 1.2, { alto: 1.5, modo: 'set' });
    tl.caja(x, y, w, h, M.HUECO, 13, 2, { hundido: true, alto: 4, modo: 'set' }); }
  // 12. la ruina: la piedra mordida arriba, el musgo en lo que mira al cielo
  tl.romper(g.conI - 2, g.pozoI[0] - 10, 3, 4, 14); tl.romper(g.pozoI[0] + t.hab + 10, g.rapI - 1, 5, 4, 14);
  tl.romper(g.rapD + t.RAP + 2, g.pozoD[0] - 10, 7, 4, 14); tl.romper(g.pozoD[0] + t.hab + 10, g.conD + 2, 9, 4, 14);
  tl.romper(0, g.casaV + 2 * t.arcoA - t.arcoA, 11, 5, 20); tl.romper(g.casaM + t.arcoA, Wa, 13, 5, 20);
  tl.musgo(41, 0.75);
  return tl;
}

/** El pedazo del marco que lleva los atajos (los vitrales enteros, con su arco). */
export function cajaAtajosRoseton(g: Geo): [number, number, number, number] {
  const v = vano(g.rapidos[0][0], g.rapidos[0][1], g.t.rap), x0 = g.rapI - 4, y0 = Math.floor(v.punta) - 4;
  return [x0, y0, g.rapD + g.t.RAP + 4 - x0, g.B - y0];
}
export function rectAtajoRoseton(g: Geo, i: number): [number, number, number, number] {
  const t = g.t, [x, y] = g.rapidos[i], k = i % 5, v = vano(x, y, t.rap), x0 = k === 0 ? x - 4 : x - 1, x1 = k === 4 ? x + t.rap + 4 : x + t.rap + 2, y0 = Math.floor(v.punta) - 2;
  return [x0, y0, x1 - x0, g.yT + t.filaTec + 9 - y0];
}

/**
 * La Marca encendida en el rosetón: el vidrio rojo con luz detrás y la cruz de brasa (flordelisada, con las puntas que
 * se abren). Se hornea una vez y se pega por cuadro con la fuerza de la brasa. Devuelve el lienzo y su esquina.
 */
export function rosetonVivo(g: Geo): { l: Lienzo; x: number; y: number } {
  const R = g.ros!.R, [rx, ry] = g.roseton, x0 = Math.floor(rx - R - 2), y0 = Math.floor(ry - R - 2), S = Math.ceil(2 * R + 5);
  const tl = tallarRoseton(g).recorte(x0, y0, S, S);
  // solo el vano (vidrio y plomo de adentro): lo demás afuera
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (Math.hypot(x + x0 + 0.5 - rx, y + y0 + 0.5 - ry) > g.ros!.Rv - 0.2) tl.mat[y * S + x] = 0;
  const Rv0 = g.ros!.Rv, ox = rx - x0, oyy = ry - y0;
  // el vidrio arde más cerca del corazón y a lo largo de los brazos de la cruz; hacia el borde se enfría a rojo oscuro
  const l = tl.hornear({ sombraMundo: 0, vidrioVivo: (x, y) => { const dx = Math.abs(x + 0.5 - ox), dy = Math.abs(y + 0.5 - oyy), d = Math.hypot(dx, dy) / Rv0, e = Math.min(dx, dy);
    return cl(0.12 + 0.5 * (1 - d) ** 1.4 + 0.42 * Math.max(0, 1 - e / 7)); } });
  // la cruz de brasa: brazos de tres puntos que se abren en flor de lis contra el borde
  const fuego = P.fuego, Rv = g.ros!.Rv;
  const cruz = (x: number, y: number) => {
    const dx = x + 0.5 - rx, dy = y + 0.5 - ry, ax = Math.abs(dx), ay = Math.abs(dy), d = Math.max(ax, ay), e = Math.min(ax, ay);
    if (d > Rv - 1.4) return -1;
    const ancho = 2.1 + (d > Rv - 9 ? (d - (Rv - 9)) * 0.7 : 0) + (d < 18 ? 0.8 : 0);
    if (e <= ancho) return 1 - e / (ancho + 0.6);
    // las hojas de la flor de lis: dos puntas que se abren a los lados del final del brazo
    const k = d - (Rv - 11); if (k > 0 && k < 7 && e > 1.5 && Math.abs(e - (2.4 + k * 1.15)) < 1.1) return 0.5;
    return -1;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const v = cruz(x + x0, y + y0); if (v < 0) continue;
    const d = Math.hypot(x + x0 + 0.5 - rx, y + y0 + 0.5 - ry) / Rv;
    l.px(x, y, fuego[Math.min(fuego.length - 1, Math.max(0, Math.round((0.45 + 0.55 * v - 0.25 * d) * (fuego.length - 1))))]);
  }
  void cl;
  return { l, x: x0, y: y0 };
}
