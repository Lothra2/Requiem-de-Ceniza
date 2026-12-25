import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, bloque, letras, llama } from '../kit_muerte';

/**
 * (25 dic 2026) La Escalera al Trono, esculpida de nuevo. La de noviembre tenía por luz un prisma liso y discos amarillos, por trono una silla y por alas dos manojos de palos. El canon sigue (ver
 * monumento_escalera.ts): el estrado con el pozo, las losas sueltas que suben en caracol con un nombre cada una, el halo de oro partido donde el cielo se rajó y, abajo, el aro de la puerta con las alas de un
 * ángel al que le sacaron el cuerpo. Ahora las alas son alas (tres hileras de plumas de mármol, la derecha quebrada, con el oro seco que les chorreó de la raíz), el halo es una aureola labrada con sus rayos, y
 * el Trono Sediento está al final de la escalera, negro y oro, sobre el pedazo de cielo que quedó flotando. La luz ya no va horneada: el haz y la gloria son vivos (render/escalera_viva.ts), y las losas
 * que pasan por delante del haz van en su propia pieza (`frente`) para que la luz quede atrás.
 *
 * Mira a la cámara. Marco F: +x a la derecha, +y hacia la cámara, z arriba.
 */
const TAU = Math.PI * 2, M = MATERIALES, DOS = [-1, 1];
const frac = (x: number) => x - Math.floor(x);
M.et_marmol = {
  rampa: ['#171513', '#292623', '#3f3b36', '#57524b', '#716b62', '#8b8479', '#a59d90', '#beb6a7', '#d6cebe', '#eae3d4', '#f9f4e8'], ruido: 0.12, escala: 0.16,
  patron: (p, n) => { const q = ruido(p[0] * 0.013, p[1] * 0.013, p[2] * 0.013) * 5 + (p[0] + p[1]) * 0.004 + p[2] * 0.008, v = Math.abs(frac(q) - 0.5); return 0.05 + (v < 0.009 ? -0.17 : v < 0.022 ? -0.06 : 0) + (n[2] > 0.6 ? -0.05 : 0) + (ruido(p[0] * 0.045, p[1] * 0.045, p[2] * 0.045) - 0.5) * 0.22 + (ruido(p[0] * 0.6, p[1] * 0.6, p[2] * 0.6) > 0.8 ? -0.07 : 0); },
};
const rayado = (p: V3) => (ruido(p[0] * 0.08, p[1] * 0.08, p[2] * 0.08) - 0.5) * 0.3 + (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7) > 0.76 ? -0.1 : 0);
M.et_oro = { rampa: ['#170d03', '#2f1c06', '#4d300b', '#6f4812', '#93641c', '#b6822a', '#d6a340', '#efc561', '#fde594'], ruido: 0.16, escala: 0.3, brillo: 0.85, patron: rayado };
/** El oro que se derramó y se secó: mate, pardo, con la costra. */
M.et_seco = { rampa: ['#120a03', '#231507', '#38220c', '#513313', '#6b461c', '#865b27', '#a17235', '#bb8b47'], ruido: 0.36, escala: 0.26, brillo: 0.3, patron: rayado };
/** El Trono: piedra negra que se bebió la luz. */
M.et_negro = { rampa: ['#040404', '#0b0a0b', '#151314', '#211e1f', '#2f2b2b', '#413b39', '#574f4a', '#71675e', '#8f8375'], ruido: 0.16, escala: 0.24, brillo: 0.5, patron: (p) => { const v = Math.abs(frac(ruido(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03) * 7) - 0.5); return (v < 0.02 ? 0.2 : 0) + (ruido(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06) - 0.5) * 0.2; } };
M.et_hondo = { rampa: ['#0b0805', '#17110a', '#271d11', '#3a2c1a', '#4f3d25', '#665033'], ruido: 0.26, escala: 0.3 };
M.et_luz = { rampa: ['#2c1a06', '#5c3a0c', '#946014', '#c98c28', '#eeb84a', '#ffdd86', '#fff2c4', '#fffcf0'], ruido: 0.26, escala: 0.06, emite: true };
const MA = 'et_marmol', OR = 'et_oro', OS = 'et_seco', NE = 'et_negro', HO = 'et_hondo', LU = 'et_luz';
export const UC = -64, ZH = 740, RH = 176; const ZI = 606;

/** Un tramo de arco labrado: la sección va de r0 a r1 y de z0 a z1, con el canto de afuera matado. */
function dovela(F: G, cx: number, cy: number, r0: number, r1: number, t0: number, t1: number, z0: number, z1: number, o: { mat: string; tono?: number }, b = 2) {
  const P = (r: number, t: number, z: number): V3 => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z], q: V3[] = [];
  for (const t of [t0, t1]) q.push(P(r0, t, z0), P(r1, t, z0), P(r0, t, z1), P(r1, t, z1 - b), P(r1 - b, t, z1)); F.poli(q, o);
}
function estrado(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  for (let i = 0; i < 3; i++) {
    const R = 184 - i * 25, z0 = i * 13, n = Math.round((TAU * R) / 38), g0 = a.r();
    F.cil(0, UC, z0, R - 18, 12.4, { mat: MA, tono: -0.06 });
    for (let k = 0; k < n; k++) { const t0 = ((k + g0) / n) * TAU, t1 = ((k + g0 + 0.985) / n) * TAU, falta = a.r() < 0.07; dovela(F, 0, UC, R - 22, R + z(0.7) - (falta ? 5 : 0), t0, t1, z0, z0 + 13 - (falta ? 4 + a.r() * 3 : z(0.35) + 0.35), { mat: MA, tono: z(0.09) }, falta ? 4.5 : 2); if (!falta && a.r() < 0.86) dovela(F, 0, UC, R - 7.4, R - 4.8, t0 + 0.004, t1 - 0.004, z0 + 12, z0 + 13.7, { mat: OR, tono: z(0.08) - 0.06 }, 0.3); }
  }
  // el piso de arriba: el sol embutido alrededor del pozo, con los nombres entre los rayos, y las grietas que alguien rellenó con oro
  const ZP = 39; for (const r of [74, 114]) for (let k = 0; k < 44; k++) { if (a.r() < 0.1) continue; dovela(F, 0, UC, r, r + 2.6, (k / 44) * TAU, ((k + 1.02) / 44) * TAU, ZP - 1, ZP + 0.7, { mat: OR, tono: z(0.08) - 0.08 }, 0.2); }
  for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU + 0.11, C = Math.cos(t), S = Math.sin(t), P = (r: number, d: number, w: number): V3 => [C * r - S * d, UC + S * r + C * d, w]; F.poli([P(77, -4.6, ZP - 1), P(77, 4.6, ZP - 1), P(77, -4.6, ZP + 0.6), P(77, 4.6, ZP + 0.6), P(77, 0, ZP + 1.8), P(k % 2 ? 100 : 113, 0, ZP - 1), P(k % 2 ? 100 : 113, 0, ZP + 0.6)], { mat: OR, tono: z(0.06) - 0.04 }); letras(F.sub(C * 95 - S * 12, UC + S * 95 + C * 12, ZP + 0.1, (t * 180) / Math.PI + 90, 90, 'x'), -8, 8, 0, 5, 3, HO, 4, 1.3); }
  for (let k = 0; k < 13; k++) { let t = a.r() * TAU, r = 66 + a.r() * 40, q: V3 = [Math.cos(t) * r, UC + Math.sin(t) * r, ZP + 0.3]; for (let j = 0; j < 5; j++) { r += 6 + a.r() * 9; t += z(0.1); if (r > 131) break; const p: V3 = [Math.cos(t) * r, UC + Math.sin(t) * r, ZP + 0.3]; F.palo(q, p, 0.85, { mat: OR, tono: -0.02 }); q = p; } }
  // el pozo del haz: el brocal de oro labrado y la luz que se junta adentro
  for (let k = 0; k < 28; k++) { const t0 = (k / 28) * TAU, t1 = ((k + 0.97) / 28) * TAU, tm = (t0 + t1) / 2; dovela(F, 0, UC, 47, 63, t0, t1, ZP, ZP + 8, { mat: OR, tono: z(0.07) }, 3); F.elip(Math.cos(tm) * 55, UC + Math.sin(tm) * 55, ZP + 8, k % 2 ? 3.6 : 2.2, k % 2 ? 3.6 : 2.2, 1.8, { mat: k % 2 ? NE : OR, tono: 0.08 }); }
  for (let k = 0; k < 8; k++) F.cil(0, UC, ZP + 1 + k * 0.34, 48 - k * 5.6, 1, { mat: LU, tono: -0.56 + k * 0.09 });
  // el oro que se derramó del pozo y bajó por las gradas como cera
  for (const [g, w] of [[2.35, 1.1], [1.98, 0.7], [1.12, 0.9], [0.72, 1.2], [3.4, 0.9], [5.6, 1], [-0.1, 0.8]]) {
    let t = g; const Z = (r: number) => (r < 134 ? 39 : r < 159 ? 26 : r < 184 ? 13 : 0); let r = 61, an = 9 * w;
    while (r < 190) { const zz = Z(r), C = Math.cos(t), S = Math.sin(t); F.elip(C * r, UC + S * r, zz + 0.5, 6.4, an, 1.9, { mat: OS, giro: (t * 180) / Math.PI, tono: z(0.06) }); if (Z(r + 5) < zz) { for (let k = -2; k <= 2; k++) { const d = k * an * 0.36, L = 9 + a.r() * 5; F.palo([C * (r + 4) - S * d, UC + S * (r + 4) + C * d, zz], [C * (r + 5.4) - S * d, UC + S * (r + 5.4) + C * d, Math.max(zz - 13, zz - L)], 2.2 + a.r() * 1.2, { mat: OS, r1: 1.2, tono: z(0.08) }); } an *= 0.86; r += 4; } r += 5; t += z(0.03); an *= 0.985; }
  }
}
/** Las llamas de `n0` en adelante, en un solo pedazo de la obra: en una costura salían dos o tres veces. */
function unaVez(F: G, n0: number, v: number, u: number) { const x = (v + u) * 0.70711, y = (u - v) * 0.70711, de = x < -160 ? (y < -160 ? 'atras' : 'atras_i') : y < -160 ? 'atras_d' : y > 160 ? 'izq' : x > 160 ? 'der' : 'medio'; for (let i = n0; i < F.ps.length; i++) if (/mon_es_blanco|luz_vela/.test(F.ps[i].mat)) (F.ps[i] as unknown as { solo: string }).solo = de; }
function columna(F: G, x: number, y: number, h: number, rota: boolean, f: number, k: number) {
  const n0 = F.ps.length;
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, g = F.sub(x, y, 26, (Math.atan2(y - UC, x) * 180) / Math.PI);
  g.poli(Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) / 8) * TAU; return [[Math.cos(t) * 24, Math.sin(t) * 24, 0], [Math.cos(t) * 24, Math.sin(t) * 24, 11], [Math.cos(t) * 22, Math.sin(t) * 22, 13]] as V3[]; }).flat(), { mat: MA }); g.cil(0, 0, 13, 20.5, 5, { mat: MA, tono: 0.05 }); g.cil(0, 0, 18, 17, 3, { mat: OR, tono: -0.04 }); g.cil(0, 0, 21, 18.6, 4, { mat: MA, tono: 0.04 });
  // el fuste: acanalado, por tambores que ya no calzan del todo
  let w = 25, i = 0; const top = 25 + h; while (w < top) { const dh = Math.min(top - w, 52 + a.r() * 14), r0 = 14.6 - (w / 360) * 2.4, r1 = 14.6 - ((w + dh) / 360) * 2.4, dx = z(0.8), dy = z(0.8), T = z(0.07); g.cil(dx, dy, w, r0 - 1.6, dh, { mat: MA, r1: r1 - 1.6, tono: -0.2 }); for (let q = 0; q < 14; q++) { const t = (q / 14) * TAU + i * 0.05; if (a.r() < 0.03) continue; g.palo([dx + Math.cos(t) * (r0 - 1.7), dy + Math.sin(t) * (r0 - 1.7), w + 1.4], [dx + Math.cos(t) * (r1 - 1.7), dy + Math.sin(t) * (r1 - 1.7), w + dh - 1.2], 2.7, { mat: MA, tono: T + 0.02 }); } w += dh; i++; }
  if (rota) { g.poli([[-13, -10, top - 2], [12, -11, top - 2], [-11, 12, top - 2], [12, 11, top - 2], [-12, 4, top + 21], [-3, -9, top + 12], [6, 8, top + 5]], { mat: MA, tono: -0.03 }); return; }
  // el capitel: dos hileras de hojas de oro que se vuelcan, el ábaco y el cuenco donde arde
  g.cil(0, 0, top - 1, 14, 4, { mat: OR, r1: 13 }); g.cil(0, 0, top + 3, 11.6, 26, { mat: OS, r1: 15 }); for (let fila = 0; fila < 2; fila++) for (let q = 0; q < 8; q++) { const t = ((q + fila * 0.5) / 8) * TAU, C = Math.cos(t), S = Math.sin(t), z0 = top + 3 + fila * 9, P = (r: number, d: number, e: number): V3 => [C * r - S * d, S * r + C * d, z0 + e]; g.poli([P(11.4, -4.4, 0), P(11.4, 4.4, 0), P(13, -5, 9), P(13, 5, 9), P(15.4, 0, 8), P(13.4, 0, 0)], { mat: OR, tono: z(0.05) }); g.poli([P(13, -4.6, 9), P(13, 4.6, 9), P(15.4, 0, 8), P(18.6, -2.6, 15), P(18.6, 2.6, 15), P(20.6, 0, 12.4)], { mat: OR, tono: 0.05 + z(0.05) }); }
  { const q: V3[] = []; for (let e = 0; e < 4; e++) { const t = (e / 4) * TAU + TAU / 8; for (const d of [-0.12, 0.12]) for (const [zz, r] of [[top + 28, 24], [top + 33, 26], [top + 35, 25]]) q.push([Math.cos(t + d) * r, Math.sin(t + d) * r, zz]); } g.poli(q, { mat: MA, tono: 0.06 }); }
  g.cil(0, 0, top + 35, 8, 5, { mat: OR, r1: 13 }); g.cil(0, 0, top + 40, 14.4, 2.4, { mat: OR, tono: 0.06 }); g.cil(0, 0, top + 41, 11.6, 2, { mat: 'ext_carbon' }); for (let q = 0; q < 3; q++) llama(g, z(4), z(4), top + 42, 5, 26 + a.r() * 8, f, 4, k * 3 + q, 'mon_es_blanco'); unaVez(F, n0, x, y);
}
/** La losa: el peldaño de mármol con su canto de oro y el nombre; debajo, la piedra de donde la arrancaron. */
function losa(F: G, x: number, y: number, w: number, giro: number, o: { nombre: boolean; rota: boolean; incl: number; L?: number; vela?: number; f: number }) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, g = F.sub(x, y, w, giro, o.incl), L = o.L ?? 86, n0 = F.ps.length;
  bloque(g, 0, 0, -8, L, 42, 8, { mat: MA, b: 1.8, j: 1, tono: z(0.07) + 0.03 }); if (o.rota) g.poli([[L / 2 - 16, -24, -12], [L / 2 + 4, -24, -12], [L / 2 - 6, 24, -12], [L / 2 + 4, 24, -12], [L / 2 - 20, -24, 3], [L / 2 + 4, -24, 3], [L / 2 - 9, 24, 3], [L / 2 + 4, 24, 3]], { mat: MA, resta: true });
  bloque(g, z(1.5), -1, -15, L - 9, 35, 7.4, { mat: MA, b: 1.6, j: 1.4, tono: z(0.06) - 0.08 }); if (!o.rota) { for (const e of DOS) { g.caja(0, e * 21.2, -5.8, L - 5, 0.9, 2.4, { mat: OR, tono: 0.02 }); g.caja(0, e * 16.4, -0.6, L - 11, 1.7, 1, { mat: OR, tono: -0.04 }); g.caja(e * (L / 2 - 6), 0, -0.6, 1.7, 34, 1, { mat: OR, tono: -0.04 }); g.caja(e * (L / 2 + 0.3), 0, -5.8, 0.9, 37, 2.4, { mat: OR, tono: 0.02 }); } }
  // lo que le quedó colgando: la roca en puntas y, a veces, una raíz de oro seco
  const n = 3 + Math.floor(a.r() * 2); for (let k = 0; k < n; k++) { const c = -L / 2 + 14 + ((k + 0.5) / n) * (L - 28) + z(4), h = 10 + a.r() * 24 * (1 - Math.abs(c) / L), b = 9 + a.r() * 5; g.poli([[c - b, -12, -13], [c + b, -11, -13], [c - b, 12, -13], [c + b, 11, -13], [c + z(4), z(4), -15 - h], [c - b * 0.5, 3, -15 - h * 0.6]], { mat: MA, tono: -0.16 + z(0.06) }); }
  if (a.r() < 0.4) { const c = z(L * 0.3); g.palo([c, 19, -9], [c + z(1), 20, -18 - a.r() * 20], 2, { mat: OS, r1: 0.6 }); }
  if (o.nombre) letras(g.sub(0, 1.4, 0.1, 0, 90, 'x'), -23, 23, 0, 0, 1, HO, 6.4, 3);
  if (o.vela) for (let k = 0; k < o.vela; k++) { const c = L * (0.24 + k * 0.09), h = 5 + a.r() * 6; g.cil(c, 6 + z(6), 0, 1.7, h, { mat: 'cera', tono: -0.3 }); llama(g, c, 6, h, 1.2, 4, o.f, 4, k, 'luz_vela'); }
  if (o.vela) unaVez(F, n0, x, y);
}
function caracol(F: G, f: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, NS = 47, T1 = Math.PI * 0.35, VU = 2.02;
  for (let i = 0; i < NS; i++) {
    const q = i / (NS - 1), t = T1 - (1 - q) * VU * TAU, R = 152 - q * 34 - Math.max(0, q - 0.93) * 420, x = Math.cos(t) * R, y = UC + Math.sin(t) * R, w = 52 + (ZI - 52) * q + z(1), n0 = F.ps.length;
    losa(F, x + z(2), y + z(2), w, (t * 180) / Math.PI + z(5), { nombre: i < NS - 1, rota: a.r() < 0.12 && i < NS - 4, incl: z(4), L: 88 - q * 16, vela: i % 6 === 2 ? 2 : 0, f });
    // (la que pasa por delante del haz, en su pieza: la luz se pinta entre las dos. Las de arriba no: ahí el haz ya se deshizo y el halo les pasa por delante)
    if (y > UC + 4 && Math.abs(x) < 96 && w < 505) for (let k = n0; k < F.ps.length; k++) (F.ps[k] as unknown as { solo: string }).solo = 'frente';
  }
  // las que se soltaron y van a la deriva, y las que cayeron al estrado
  for (const [v, u, w, g, i] of [[-228, -60, 330, 20, 24], [226, -30, 250, 150, -30], [-206, 10, 176, 70, 40], [214, -110, 470, 40, 26], [-196, -130, 520, 110, -22], [190, 30, 390, 10, 54]]) losa(F, v, u, w, g, { nombre: true, rota: a.r() < 0.6, incl: i, L: 70, f });
  for (const [t, r, i] of [[-0.35, 118, 12], [3.3, 112, -14], [4.6, 104, 8], [5.4, 122, -20]]) losa(F, Math.cos(t) * r, UC + Math.sin(t) * r, 52, a.r() * 180, { nombre: true, rota: true, incl: i, L: 66, f });
}
/** La aureola: la banda de oro labrada, con sus dos cantos, las gemas negras y los rayos que salen. En el plano x-z del grupo. */
function aureola(H: G, R: number, an: number, gr: number, t0: number, t1: number, n: number, o: { rayo: number; tono?: number }) {
  const a = H.a, z = (d: number) => (a.r() - 0.5) * 2 * d, P = (r: number, t: number, y: number): V3 => [Math.cos(t) * r, y, Math.sin(t) * r], T = o.tono ?? 0;
  for (let i = 0; i < n; i++) {
    const p = t0 + ((t1 - t0) * i) / n, q = t0 + ((t1 - t0) * (i + 1.02)) / n, m = (p + q) / 2, c = z(0.05) + T, S = (r0: number, r1: number, y0: number, y1: number, mat: string, tono: number) => H.poli([P(r0, p, y0), P(r1, p, y0), P(r0, p, y1), P(r1, p, y1), P(r0, q, y0), P(r1, q, y0), P(r0, q, y1), P(r1, q, y1)], { mat, tono });
    S(R - an / 2, R + an / 2, -gr / 2, gr / 2, OR, c - 0.06); for (const e of DOS) { S(R + (e * an) / 2 - 2.4, R + (e * an) / 2 + 2.4, -gr / 2 - 1.4, gr / 2 + 2.2, OR, c + 0.07); }
    if (i % 2 === 0) { const r = an * 0.27; H.poli([P(R - r, m, gr / 2), P(R + r, m, gr / 2), P(R, m - r / R, gr / 2), P(R, m + r / R, gr / 2), P(R, m, gr / 2 + 4)], { mat: NE, tono: 0.14 }); } else for (const e of [-0.24, 0, 0.24]) H.esf(...P(R + an * e, m, gr / 2 + 0.6), an * 0.06 + 0.7, { mat: OR, tono: 0.12 });
    if (i % 2 === 0 && o.rayo) { const L = o.rayo * (i % 4 ? 0.52 : 1) * (0.9 + a.r() * 0.2), r = R + an / 2 + 1.4, b = (i % 4 ? 3.2 : 5) / r; for (const e of DOS) H.poli([P(r, m, -2), P(r, m, 4.4), P(r, m + e * b, -2), P(r, m + e * b, 0.4), P(r + L * 0.55, m + e * b * 0.8, 0), P(r + L, m, 0), P(r + L * 0.55, m, 3)], { mat: OR, tono: T + e * 0.05 }); }
  }
}
function halo(F: G) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, H = F.sub(0, UC, ZH, 0, 52, 'x'), t0 = 0.4, t1 = TAU - 0.6;
  aureola(H, RH, 40, 15, t0, t1, 74, { rayo: 48 }); aureola(H, RH - 34, 9, 7, t0 + 0.2, t1 - 0.16, 60, { rayo: 0, tono: -0.08 });
  // los dos cabos rotos y lo que cae
  for (const [t, s] of [[t0, -1], [t1, 1]] as [number, number][]) for (let k = 0; k < 6; k++) { const r = RH - 18 + k * 7, d = 0.03 + a.r() * 0.09; H.poli([[Math.cos(t) * (r - 4), -7, Math.sin(t) * (r - 4)], [Math.cos(t) * (r + 4), -7, Math.sin(t) * (r + 4)], [Math.cos(t) * (r - 4), 7, Math.sin(t) * (r - 4)], [Math.cos(t) * (r + 4), 7, Math.sin(t) * (r + 4)], [Math.cos(t + s * d) * r, z(4), Math.sin(t + s * d) * r]], { mat: OR, tono: z(0.08) }); }
  for (const [t, r, dy, s] of [[0.16, 178, 6, 1], [-0.1, 186, -10, 0.8], [-0.34, 180, 12, 0.7]]) { const g = H.sub(Math.cos(t) * r, dy, Math.sin(t) * r, a.r() * 360, a.r() * 60); aureola(g.sub(-RH * s, 0, 0).esc(s), RH, 38, 14, -0.05, 0.05, 3, { rayo: 30 }); }
  for (let k = 0; k < 9; k++) { const s = 8 - k * 0.6, x = 170 + z(26), w = ZH - 60 - k * 56 + z(16), y = UC + z(20); F.poli([[x - s, y - s, w], [x + s, y - s * 0.6, w + 3], [x - s * 0.7, y + s, w + 2], [x + s, y + s, w], [x, y, w + s * 1.5], [x + 2, y + 2, w - s]], { mat: OR, tono: z(0.08) }); }
}
/** El pedazo de cielo que quedó flotando y el Trono Sediento encima. */
function trono(F: G, f: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, I = F.sub(0, UC - 18, ZI);
  for (let k = 0; k < 15; k++) { const t0 = (k / 15) * TAU, t1 = ((k + 0.985) / 15) * TAU, r = 66 + z(5); dovela(I, 0, 0, 20, r, t0, t1, -13, 0 - a.r() * 0.8, { mat: MA, tono: z(0.08) }, 2.4); } I.cil(0, 0, -13, 44, 12, { mat: MA, tono: -0.05 });
  for (let k = 0; k < 26; k++) { const t = a.r() * TAU, d = Math.sqrt(a.r()) * 50, b = 11 + a.r() * 9, h = (26 + a.r() * 66) * (1 - d / 66) + 12, x = Math.cos(t) * d, y = Math.sin(t) * d; I.poli([[x - b, y - b * 0.7, -11], [x + b, y - b * 0.8, -11], [x - b * 0.8, y + b, -11], [x + b, y + b * 0.8, -11], [x * 0.8 + z(5), y * 0.8 + z(5), -14 - h], [x - b * 0.4, y + b * 0.4, -14 - h * 0.6]], { mat: MA, tono: -0.2 + z(0.07) }); }
  // las gradas del trono y el oro seco que bajó del asiento y se quedó colgando del borde
  for (let k = 0; k < 3; k++) bloque(I, 0, -8 + k * -4, k * 6, 92 - k * 13, 74 - k * 12, 6, { mat: NE, b: 1.4, j: 0.6, tono: 0.02 + k * 0.02 });
  const T = I.sub(0, -20, 18).esc(1.12);
  // el asiento, con su frente labrado, y los brazos que terminan en cuencos secos
  bloque(T, 0, 4, 0, 60, 40, 32, { mat: NE, b: 1.6, j: 0.5 }); T.caja(0, 4, 31, 64, 43, 3.4, { mat: OR, tono: -0.06 }); T.caja(0, 4, 34, 55, 36, 2, { mat: NE, tono: 0.05 }); for (const x of [-18, 0, 18]) { T.poli([[x - 6.4, 24, 5], [x + 6.4, 24, 5], [x - 6.4, 24, 20], [x + 6.4, 24, 20], [x, 24, 28], [x - 6.4, 25, 5], [x + 6.4, 25, 5], [x - 6.4, 25, 20], [x + 6.4, 25, 20], [x, 25, 28]], { mat: OR, tono: -0.1 }); T.poli([[x - 4.4, 25, 6.6], [x + 4.4, 25, 6.6], [x - 4.4, 25, 19], [x + 4.4, 25, 19], [x, 25, 25], [x, 26, 14]], { mat: HO }); }
  for (const s of DOS) { bloque(T, s * 34, 4, 0, 12, 44, 55, { mat: NE, b: 1.4, j: 0.4 }); T.caja(s * 34, 4, 54, 14.4, 47, 3, { mat: OR }); T.cil(s * 34, 25, 57, 4, 5, { mat: OR, r1: 9.4 }); T.cil(s * 34, 25, 62, 10, 2, { mat: OR, tono: 0.08 }); T.cil(s * 34, 25, 62.4, 7.4, 2, { mat: HO }); T.cil(s * 34, 27, 0, 5, 57, { mat: NE, tono: 0.05 }); T.cil(s * 34, 27, 24, 6, 3, { mat: OR }); }
  // el respaldo: la ojiva con el sol seco, los pináculos escalonados y las agujas
  T.poli([[-32, -21, 0], [32, -21, 0], [-32, -11, 0], [32, -11, 0], [-32, -21, 132], [32, -21, 132], [-32, -11, 132], [32, -11, 132], [-18, -20, 168], [18, -20, 168], [-18, -12, 168], [18, -12, 168], [0, -18, 188], [0, -14, 188]], { mat: NE }); T.poli([[-25, -11, 40], [25, -11, 40], [-25, -11, 128], [25, -11, 128], [-13, -11, 158], [13, -11, 158], [0, -11, 172], [-25, -9.6, 40], [25, -9.6, 40], [-25, -9.6, 128], [25, -9.6, 128], [-13, -9.6, 158], [13, -9.6, 158], [0, -9.6, 172]], { mat: HO, tono: 0.08 });
  for (const s of DOS) { for (const [p, q] of [[[25, 40], [25, 128]], [[25, 128], [13, 158]], [[13, 158], [0, 172]]]) T.palo([s * p[0], -9, p[1]], [s * q[0], -9, q[1]], 1.7, { mat: OR, tono: 0.06 }); for (const [p, q] of [[[33, 0], [33, 132]], [[33, 132], [19, 169]], [[19, 169], [0, 190]]]) T.palo([s * p[0], -12, p[1]], [s * q[0], -12, q[1]], 2, { mat: OR }); }
  { const S = T.sub(0, -9, 108); aureola(S, 13, 5, 3, 0, TAU, 20, { rayo: 9 }); S.elip(0, 0.6, 0, 7, 3, 7, { mat: NE, tono: 0.1 }); for (let k = 0; k < 5; k++) S.palo([(k - 2) * 4.4, 1.6, -12], [(k - 2) * 4.7 + z(1), 2.2, -24 - a.r() * 26], 1.8, { mat: OS, r1: 0.7 }); }
  for (const s of DOS) for (const [x, h, r] of [[41, 142, 6.4], [55, 104, 5.2], [66, 72, 4.4]]) { T.poli(Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) / 8) * TAU; return [[s * x + Math.cos(t) * r, -16 + Math.sin(t) * r, 0], [s * x + Math.cos(t) * r * 0.9, -16 + Math.sin(t) * r * 0.9, h]] as V3[]; }).flat(), { mat: NE, tono: 0.02 }); for (const q of [0.34, 0.67, 1]) T.cil(s * x, -16, h * q - 2, r + 1.4, 3.4, { mat: OR, tono: 0.02 }); T.cil(s * x, -16, h + 1, r * 1.05, h * 0.3 + 12, { mat: NE, r1: 0.8, tono: 0.06 }); T.palo([s * x, -16, h + h * 0.3 + 6], [s * x, -16, h + h * 0.3 + 24], 1.5, { mat: OR, r1: 0.3 }); }
  for (let k = -2; k <= 2; k++) { const h = 34 - Math.abs(k) * 7, x = k * 9, b = 188 - Math.abs(k) * 11; T.poli([[x - 3, -18, b - 8], [x + 3, -18, b - 8], [x - 3, -14, b - 8], [x + 3, -14, b - 8], [x, -16, b + h]], { mat: k ? NE : OR, tono: 0.08 }); }
  for (let k = 0; k < 13; k++) { const x = -26 + (k / 12) * 52 + z(2), L = 16 + a.r() * 40; I.elip(x * 0.9, 20 + z(10), 1, 7, 9, 1.8, { mat: OS, tono: z(0.06) }); I.palo([x, Math.sqrt(Math.max(0, 64 * 64 - x * x)), 0], [x * 1.01, Math.sqrt(Math.max(0, 65 * 65 - x * x)), -L], 2.8, { mat: OS, r1: 0.8, tono: z(0.08) }); } for (let k = 0; k < 5; k++) T.palo([-12 + k * 6, 24, 34], [-13 + k * 6.6, 28, 2], 3, { mat: OS, r1: 2.4, tono: z(0.06) });
  void f;
}
/** Una pluma de mármol: dos aguas con su cañón, el borde comido y, si se quebró, la punta que falta. Nace en `b`, va hacia el ángulo `t` (0 afuera, 90 arriba). */
function pluma(g: G, s: number, b: [number, number], t: number, L: number, w: number, y: number, tono: number, corta = 1, oro = false) {
  const a = g.a, C = Math.cos(t), S = Math.sin(t), P = (r: number, d: number, h: number): V3 => { const c = (r / L) ** 2 * L * 0.09; return [s * (b[0] + C * r - S * (d - c)), y + h, b[1] + S * r + C * (d - c)]; }, Q: [number, number][] = [[0, 0.5], [0.18, 0.9], [0.5, 1], [0.78, 0.96], [0.92, 0.66], [1, 0.12]];
  for (let i = 0; i < Q.length - 1; i++) { const [q0, w0] = Q[i], [q1, w1] = Q[i + 1]; if (q0 >= corta) break; const e1 = Math.min(q1, corta), k = (e1 - q0) / (q1 - q0), wf = w0 + (w1 - w0) * k; for (const e of DOS) g.poli([P(q0 * L, 0, -2), P(q0 * L, 0, 2.8), P(q0 * L, e * w0 * w, -2), P(q0 * L, e * w0 * w, -0.4), P(e1 * L, 0, -2), P(e1 * L, 0, 2.4), P(e1 * L + (e1 < q1 ? (a.r() - 0.5) * 7 : 0), e * wf * w, -2), P(e1 * L + (e1 < q1 ? (a.r() - 0.5) * 7 : 0), e * wf * w, -0.4)], { mat: oro && i > 2 ? OR : MA, tono: (oro && i > 2 ? -0.1 : tono) + e * 0.03 + i * 0.012 }); }
  g.palo(P(0, 0, 2.8), P(L * Math.min(0.95, corta), 0, 2.4), 1.25, { mat: MA, r1: 0.6, tono: 0.1 }); for (let k = 0; k < Math.floor(L / 17); k++) for (const e of DOS) { const r = L * 0.16 + k * 16; if (r > L * corta - 8 || a.r() < 0.3) continue; g.palo(P(r, e * 1.6, 2.2), P(r + w * 0.62, e * w * 0.82, 0.2), 0.5, { mat: HO, tono: 0.16 }); }
}
function ala(F: G, s: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, W = F.sub(s * 60, 200, 70, s * -22).esc(0.86), rota = s > 0, PT: [number, number][] = [[0, 0], [8, 62], [36, 116], [90, 142]], G2 = (q: number): [number, number] => { const k = Math.min(2.999, Math.max(0, q) * 3), i = Math.floor(k), t = k - i, p0 = PT[Math.max(0, i - 1)], p1 = PT[i], p2 = PT[i + 1], p3 = PT[Math.min(3, i + 2)], c = (e: 0 | 1) => 0.5 * (2 * p1[e] + (p2[e] - p0[e]) * t + (2 * p0[e] - 5 * p1[e] + 4 * p2[e] - p3[e]) * t * t + (3 * p1[e] - p0[e] - 3 * p2[e] + p3[e]) * t * t * t); return [c(0), c(1)]; };
  // tres hileras: las largas (de la raíz, que cuelgan, a la punta, que salen), las del medio y las cortas. En la quebrada faltan puntas
  const N = 27; for (let k = 0; k < N; k++) { const q = k / (N - 1), b = G2(q), t = -1.66 + 2.02 * q ** 1.15, L = (66 + 62 * Math.sin(Math.min(1, q * 1.05) * Math.PI * 0.56)) * (1 + z(0.03)), corta = rota && q > 0.56 && q < 0.95 ? 0.36 + a.r() * 0.42 : a.r() < 0.05 ? 0.84 : 1; pluma(W, s, b, t + z(0.02), L, 11.6, -8 + (k % 2) * 1.6 + q * 2, z(0.06) + 0.03 + (k % 2) * 0.05, corta, corta === 1); }
  for (let k = 0; k < 21; k++) { const q = k / 20, b = G2(q * 0.97), t = -1.52 + 1.96 * q ** 1.1; pluma(W, s, b, t + z(0.03), (44 + 38 * Math.sin(q * Math.PI * 0.62)) * (1 + z(0.05)), 10, -1.4 + (k % 2) * 1.5, z(0.06) + (k % 2) * 0.05 + 0.07, rota && a.r() < 0.14 ? 0.6 : 1); }
  for (let k = 0; k < 23; k++) { const q = k / 22, b = G2(q * 0.97), t = -1.36 + 1.84 * q; pluma(W, s, [b[0] - 1, b[1] + 1], t + z(0.05), 28 + z(3) + 10 * Math.sin(q * Math.PI), 8.4, 4 + (k % 2) * 1.4, z(0.06) + 0.11 + (k % 2) * 0.04); }
  // el brazo del ala: el hueso con sus plumitas, como escamas
  { const cs: Comp[] = []; for (let k = 0; k < 14; k++) { const p = G2(k / 14), q = G2((k + 1.05) / 14); cs.push(W.hu([s * p[0], 5, p[1]], [s * q[0], 5, q[1]], 11 - k * 0.5, 10.6 - k * 0.5)); } W.masa(cs, { mat: MA, suave: 4, tono: 0.1 }); for (let k = 0; k < 44; k++) { const q = (k + 0.5) / 44, b = G2(q), d = ((k % 4) - 1.5) * 5; W.sub(s * (b[0] - d * 0.7), 15 - Math.abs(d) * 0.35, b[1] + d * 0.6, 0, s * -40, 'y').poli([[-4, -1.6, 4], [4, -1.6, 4], [-4.6, -1, -2], [4.6, -1, -2], [0, -1, -8.6], [0, 1.6, 0]], { mat: MA, tono: 0.12 + z(0.07) }); } }
  // la raíz: donde la arrancaron, con el oro seco que le chorreó hasta el piso
  W.masa([W.bu([-s * 3, 2, -4], [15, 13, 19]), W.bu([s * 6, 3, 10], [13, 12, 14])], { mat: MA, suave: 4, tono: -0.05 }); for (let k = 0; k < 9; k++) { const x = z(13), y = 10 + z(5), L = 30 + a.r() * 48; W.palo([x, y, -2 + z(8)], [x + z(2), y + 3, -4 - L], 3, { mat: OS, r1: 1, tono: z(0.08) }); } W.elip(0, 9, 0, 13, 8, 12, { mat: OS, tono: -0.04 }); W.elip(-s * 3, 14, -84, 19, 13, 2, { mat: OS });
}
function puerta(F: G, late: number) {
  const a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d, UF = 208, RA = 60, ZA = 62;
  // el paso abovedado que entra en el estrado: el piso pulido que devuelve la luz, los arcos de oro y el resplandor del fondo
  for (const s of DOS) for (let k = 0; k < 6; k++) bloque(F, s * (55 - k * 1.6), 192 - k * 15, 0, 13, 14.4, 30 - k * 1.5 + z(3), { mat: MA, b: 1.4, j: 1, tono: z(0.08) - 0.03 }); F.caja(0, 140, 0, 82, 90, 40, { mat: HO, resta: true });
  for (let q = 0; q < 13; q++) F.elip(z(1), 106 + q * 0.5, 30 + z(1), 41 - q * 2.9, 0.5, 52 - q * 3.7, { mat: LU, tono: -0.56 + q * 0.06 + late * 0.03 });
  for (let k = 0; k < 6; k++) { const u = 193 - k * 15, m = OR, t = -0.04 - k * 0.02, g = F.sub(0, u, 0, 0, -k * 1.5).esc(1 - k * 0.055); for (let i = 0; i < 18; i++) { const p = (i / 18) * Math.PI, q = ((i + 1.03) / 18) * Math.PI, P = (r: number, e: number, y: number): V3 => [Math.cos(e) * r, y, ZA + Math.sin(e) * r]; g.poli([P(42, p, -3), P(47.6, p, -3), P(42, p, 3), P(47.6, p, 3), P(42, q, -3), P(47.6, q, -3), P(42, q, 3), P(47.6, q, 3)], { mat: m, tono: t }); } for (const s of DOS) g.caja(s * 44.8, 0, 0, 5.6, 6, ZA, { mat: m, tono: t }); }
  for (let k = 0; k < 14; k++) { const u0 = 108 + k * 7.4; F.poli([[-42, u0, 0.4], [42, u0, 0.4], [-42, u0 + 7.2, 0.4], [42, u0 + 7.2, 0.4], [-42, u0, 1.8], [42, u0, 1.8], [-42, u0 + 7.2, 1.8], [42, u0 + 7.2, 1.8]], { mat: MA, tono: -0.02 - k * 0.012 }); F.caja(z(3), u0 + 3.6, 1.2, 62 - k * 3.6, 5.4, 0.9, { mat: LU, tono: -0.2 - k * 0.042 }); F.caja(z(2), u0 + 3.6, 1.4, 34 - k * 1.8, 4.6, 0.9, { mat: LU, tono: 0.02 - k * 0.05 }); }
  // el aro de oro parado, labrado como el halo de arriba, con su corona de rayos y los nombres por dentro
  const A = F.sub(0, UF, ZA + 2); aureola(A, RA + 1, 17, 11, 0, TAU, 46, { rayo: 24 }); { const q: V3[] = []; void q; for (let i = 0; i < 60; i++) { const p = (i / 60) * TAU, r = RA - 9.6; if (a.r() < 0.12) continue; A.palo([Math.cos(p) * r, 3, Math.sin(p) * r], [Math.cos(p + 0.07) * r, 3, Math.sin(p + 0.07) * r], 1.9, { mat: OR, tono: 0.05 }); } }
  // las jambas: dos tacos de mármol que lo sostienen, y el umbral
  for (const s of DOS) { bloque(F, s * 63, UF - 4, 0, 27, 32, 21, { mat: MA, b: 1.6, j: 1, tono: 0.02 }); bloque(F, s * 62, UF - 5, 21, 21, 25, 13, { mat: MA, b: 1.4, j: 0.8, tono: -0.03 }); F.caja(s * 63, UF + 12.4, 6, 20, 0.8, 9, { mat: OR, tono: -0.05 }); letras(F.sub(s * 63, UF + 13, 0), -8, 8, 0, 13, 2, HO, 3.8, 1.4); } bloque(F, 0, UF + 6, 0, 98, 15, 4, { mat: MA, b: 1, j: 0.6 }); F.caja(0, UF + 8, 3.6, 84, 3, 1, { mat: OR });
}

export function armarEscalera(F: G, f: number): Record<string, { c: V3; r: number; color: string }> {
  const late = 0.5 + 0.5 * Math.sin((f / 4) * TAU), a = F.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  estrado(F); for (let k = 0; k < 7; k++) { const t = ((140 + k * 43.33) * Math.PI) / 180; columna(F, Math.cos(t) * 150, UC + Math.sin(t) * 150, k === 4 ? 150 : 318, k === 4, f, k); }
  caracol(F, f); halo(F); trono(F, f); for (const s of DOS) ala(F, s);
  // (la puerta entera va en `der`: cortada entre tres pedazos, medio aro salía a la sombra del caracol y medio al sol. El hueco sí se le abre a todos)
  const n0 = F.ps.length; puerta(F, late); for (let k = n0; k < F.ps.length; k++) if (!F.ps[k].resta) (F.ps[k] as unknown as { solo: string }).solo = 'der';
  // las plumas que se cayeron del ala quebrada
  for (const [v, u, g, L] of [[104, 176, 20, 58], [142, 138, -34, 50], [84, 190, 70, 40]]) pluma(F.sub(v, u, 3.4, g, 90, 'x'), 1, [0, 0], 0, L, 8.6, 0, z(0.05)); for (let k = 0; k < 18; k++) bloque(F, (a.r() < 0.5 ? -1 : 1) * (72 + a.r() * 110), 126 + z(24), -0.4, 5 + a.r() * 9, 5 + a.r() * 7, 4 + a.r() * 5, { mat: MA, giro: a.r() * 90, incl: z(20), b: 1, j: 1.2, tono: z(0.1) });
  return { der: { c: [0, 196, 60], r: 92 + late * 8, color: '#ffe0a0' }, medio: { c: [0, UC, 70], r: 150, color: '#ffe6ac' }, atras: { c: [0, UC, 740], r: 190, color: '#fff0c0' }, frente: { c: [0, UC, 300], r: 140, color: '#ffe8b0' }, izq: { c: [-132, 176, 150], r: 118, color: '#fff0cc' }, atras_d: { c: [132, 176, 150], r: 118, color: '#fff0cc' }, atras_i: { c: [0, UC, 520], r: 150, color: '#fff0cc' } };
}

/** La estela de los siete: el pilar con los nombres, y arriba la estrella de siete puntas, tallada en facetas y con su corona de rayos. */
export function armarEstela(g: G, raspada: boolean) {
  const a = g.a, z = (d: number) => (a.r() - 0.5) * 2 * d;
  bloque(g, 0, 0, 0, 72, 72, 9, { mat: MA, b: 1.8, j: 1.2 }); bloque(g, 0, 0, 9, 56, 56, 9, { mat: MA, b: 1.6, j: 1, tono: 0.03 }); g.caja(0, 0, 18, 46, 46, 3, { mat: OR, tono: -0.05 });
  // el pilar en talud, por hiladas, con las esquinas matadas
  let w = 21; const an = (e: number) => 19.4 - (e - 21) * 0.0235; for (let i = 0; w < 300; i++) { const h = Math.min(300 - w, 40 + a.r() * 12), A = an(w), B = an(w + h), q: V3[] = []; for (const [e, zz] of [[A, w + 0.5], [B, w + h - 0.4]]) for (const sx of DOS) for (const sy of DOS) q.push([sx * e, sy * (e - 3), zz], [sx * (e - 3), sy * e, zz]); g.poli(q, { mat: MA, tono: z(0.06) }); w += h; } g.caja(0, 0, 22, 22, 22, 276, { mat: HO });
  // (el eje y de cada cara mira hacia adentro: los nombres van pegados a la cara en talud, a 17,2 menos lo que mide ahí el pilar)
  for (let k = 0; k < 4; k++) { const t = (k / 4) * TAU, c = g.sub(Math.cos(t) * 17.2, Math.sin(t) * 17.2, 0, (t * 180) / Math.PI + 90); if (raspada && k === 1) { const F = (e: number, hondo: number) => 17.2 - an(e) + hondo; for (let q = 0; q < 34; q++) { const x1 = z(11), z1 = 80 + a.r() * 190, x2 = z(12), z2 = z1 + (a.r() - 0.5) * 120; c.palo([x1, F(z1, 0.1), z1], [x2, F(z2, 0.1), z2], 1.1, { mat: HO, resta: true }); } c.poli([[-9, F(120, -1.4), 120], [8, F(128, -1.4), 128], [-11, F(230, -1.4), 230], [10, F(218, -1.4), 218], [0, F(176, 3.6), 176]], { mat: MA, resta: true }); } else for (let q = 0; q < 25; q++) { const zq = 268 - q * 8.6, L = 7 + a.r() * 4.4, y0 = 17.2 - an(zq) - 0.2; let x = -L; while (x < L) { const an1 = 1.4 + a.r() * 3.6; if (a.r() < 0.9) c.caja(x + an1 / 2, y0, zq, an1, 1.2, 2.6 + (a.r() < 0.2 ? 1.4 : 0), { mat: OR, tono: 0.15 + z(0.12) }); x += an1 + 1.1; } } }
  // el remate: el ábaco de oro, el cuenco y la estrella
  g.caja(0, 0, 299, 34, 34, 5, { mat: OR }); g.caja(0, 0, 304, 29, 29, 4, { mat: MA, tono: 0.05 }); g.cil(0, 0, 308, 9, 8, { mat: OR, r1: 5 }); g.cil(0, 0, 316, 3.4, 10, { mat: OR });
  const E = g.sub(0, 0, 352, 0, 6), P = (r: number, t: number, y: number): V3 => [Math.cos(t) * r, y, Math.sin(t) * r];
  for (let k = 0; k < 7; k++) { const t = (k / 7) * TAU + Math.PI / 2, h = TAU / 14; for (const e of DOS) { E.poli([P(0, 0, 9), P(0, 0, -5), P(12.6, t + e * h, 1.4), P(12.6, t + e * h, -3), P(35, t, 0), P(35, t, -1.6)], { mat: OR, tono: e * 0.1 }); } E.poli([P(9, t + h, 0), P(14, t + h, 4), P(12, t + h - 0.12, 0), P(12, t + h + 0.12, 0), P(25, t + h, 0.4), P(12, t + h, -2)], { mat: OS, tono: 0.08 }); }
  for (let k = 0; k < 28; k++) { const t = (k / 28) * TAU + Math.PI / 2, q = ((k + 1.03) / 28) * TAU + Math.PI / 2; E.poli([P(38, t, -2.4), P(41.6, t, -2.4), P(38, t, 2.4), P(41.6, t, 2.4), P(38, q, -2.4), P(41.6, q, -2.4), P(38, q, 2.4), P(41.6, q, 2.4)], { mat: OR, tono: z(0.04) }); if (k % 2 === 0) { const L = k % 4 ? 8 : 17; E.poli([P(41, t - 0.05, -1), P(41, t + 0.05, -1), P(41, t, 2), P(41 + L, t, 0)], { mat: OR, tono: 0.06 }); } }
  E.elip(0, 7, 0, 6.4, 3.4, 6.4, { mat: NE, tono: 0.12 }); E.elip(0, 9.6, 0, 3.4, 1.8, 3.4, { mat: LU, tono: 0.02 });
  // el oro que le chorreó, las velas y los cuencos que dejaron vacíos
  for (let k = 0; k < 15; k++) { const t = (k / 15) * TAU + z(0.12), C = Math.cos(t), S = Math.sin(t), m = 1 / Math.max(Math.abs(C), Math.abs(S)), z0 = 298, L = 16 + a.r() * 70, r = an(z0 - L * 0.5) * m; g.palo([C * an(z0) * m, S * an(z0) * m, z0], [C * (r + 1), S * (r + 1), z0 - L], 2.2, { mat: OS, r1: 0.9, tono: z(0.08) }); }
  for (let k = 0; k < 7; k++) { const t = (k / 7) * TAU + 0.3, x = Math.cos(t) * 31, y = Math.sin(t) * 31, h = 5 + (k % 3) * 3.4; g.cil(x, y, 9, 1.8, h, { mat: 'cera', tono: -0.3 }); g.elip(x, y, 9.4, 3.6, 3.4, 0.9, { mat: 'cera', tono: -0.36 }); llama(g, x, y, 9 + h, 1.1, 3.6, 0, 4, k, 'luz_vela'); } for (let k = 0; k < 3; k++) { const t = (k / 3) * TAU + 1; g.cil(Math.cos(t) * 44, Math.sin(t) * 44, 0, 3.4, 3.6, { mat: OR, r1: 6, tono: -0.06 }); g.cil(Math.cos(t) * 44, Math.sin(t) * 44, 3, 4.6, 1, { mat: HO }); }
}
