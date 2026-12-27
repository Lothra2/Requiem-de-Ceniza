// El cierre del acto 7, «La Corona tibia», rehecho con los cuadros vivos (24 dic 2026; el de antes, CINE_ACTO7 en ui/cine_acto7.ts con `__pelisViejas`). Unos 55 s:
//  cae      el golpe final en el Trono (en el motor, con el dios vivo)
//  vacia    Aun-Saar de cerca: el aro se le apaga tramo por tramo, la boca del costado se cierra y él entero se va en polvo de oro. Queda el aro solo en el aire. Se le cierran las
//           púas, y se cae: era la Corona
//  corona   baja a los brincos por los escalones, rueda en una curva hasta los pies del que mira, se tambalea cada vez más rápido y se queda (ui/corona_viva.ts). Todavía está tibia
//  gloria   la luz de atrás del trono se apaga por golpes y la Escalera se queda gris
//  lleva    el héroe con la Corona delante: con la Brasa bebida las siete brasas prenden de a una; con la Marca gris no pasa nada
import { CINE_ACTO7 } from './cine_acto7';
import { finalDe } from '../juego/historia';
import { linea } from './cine_kit';
import { tomaCuadro, peli, sua, golpe, mez, lub, humo } from './pelis_kit';
import { suben, chispas, nieve, motas, claves, h1, fr, type Pincel, type V2, type V3 } from './cuadro_vivo';
import { suelto } from './pintura_gl';
import { dios, traga, dientes } from './peli_acto6';
import { tomaLleva, ORO } from './heroe_corona';
import type { Corona } from './corona_viva';
import type { Texto, Toma } from './director';
import { tomaForja } from './escenas3d/toma';
import { CAE3, GOLPE } from './escenas3d/a7_cae';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(7, n, t0, t1, o), VIOLETA: V3 = [0.52, 0.26, 1];
const vieja = (id: string) => CINE_ACTO7.tomas.find((t) => t.id === id)!;

// ------------------------------------------------------------------ la Corona que rueda
// El piso de la pintura del encapuchado (n7) visto desde los ojos de alguien parado: el horizonte cae en y = 47 y un metro mide 1080 / distancia unidades. Ahí la Corona mide dos tercios de metro.
const FO = 1080, OJO = 1.6, HZ = 47, CX = 694, RA = 0.33;
/** Un punto del piso (metros a la derecha, metros de lejos, metros de alto) en el cuadro. */
const enPiso = (X: number, Z: number, Y = 0) => { const s = FO / Z; return { x: CX + X * s, y: HZ + (OJO - Y) * s, e: s * RA / 100, alto: Math.atan2(OJO - Y, Z) * 180 / Math.PI, lejos: Math.min(4000, Math.hypot(Z, OJO - Y) * 100 / RA), az: Math.atan2(X, Z) }; };
const gira = (v: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
/** Por dónde rueda (metros), desde el último escalón hasta sus pies, y las huellas de los escalones (en el cuadro). */
const RUTA: V2[] = [[-2.1, 24.3], [-1.0, 18.0], [0.75, 12.2], [1.25, 8.2], [0.80, 5.75], [-0.22, 4.5], [-0.80, 4.02]], ESCALONES: V2[] = [[652, -34], [634, 4], [620, 27], [610, 48], [604, 70], [600, 93], [600, 118]];
const TRAZA = (() => { const p: number[][] = []; let l = 0; const q = (i: number) => RUTA[Math.max(0, Math.min(RUTA.length - 1, i))]; for (let i = 0; i < RUTA.length - 1; i++) for (let j = 0; j < 40; j++) { const u = j / 40, f = (k: 0 | 1) => { const a = q(i - 1)[k], b = q(i)[k], c = q(i + 1)[k], d = q(i + 2)[k]; return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); }, x = f(0), z = f(1), n = p.length; if (n) l += Math.hypot(x - p[n - 1][0], z - p[n - 1][1]); p.push([x, z, l]); } return p; })(), LARGO = TRAZA[TRAZA.length - 1][2];
const enTraza = (s: number) => { let i = 1; while (i < TRAZA.length - 1 && TRAZA[i][2] < s) i++; const a = TRAZA[i - 1], b = TRAZA[i], u = Math.min(1, Math.max(0, (s - a[2]) / (b[2] - a[2] || 1))); return { X: mez(a[0], b[0], u), Z: mez(a[1], b[1], u), dx: b[0] - a[0], dz: b[1] - a[1] }; };
/** Cuándo brinca en cada escalón, cuándo toca el piso, cuándo se empieza a caer y cuándo se queda. */
const BRINCOS = [-0.30, 0.12, 0.50, 0.86, 1.20, 1.52, 1.84], T1 = 1.84, T2 = 6.2, T3 = 8.8, INCL = 0.5;
/** Los golpecitos del tambaleo: cada vez más seguidos. */
export const TICS = (() => { const r: number[] = []; let f = 0; for (let i = 1; i <= 400; i++) { const u = i / 400, w = (3.4 + 24 * u ** 2.3) * (T3 - T2) / 400; if (Math.floor((f + w) / 3.1416) > Math.floor(f / 3.1416)) r.push(+(T2 + u * (T3 - T2)).toFixed(3)); f += w; } return r; })();
/** Dónde está y cómo está parada la Corona en el segundo t de la toma. */
export function coronaRueda(t: number): { c: Corona; X: number; Z: number; piso: number } {
  let X: number, Z: number, Y: number, n: V3, gi: number, x: number | null = null, y = 0;
  if (t < T1) {
    let i = 0; while (i < BRINCOS.length - 2 && t >= BRINCOS[i + 1]) i++; const u = Math.min(1, Math.max(0, (t - BRINCOS[i]) / (BRINCOS[i + 1] - BRINCOS[i]))), a = ESCALONES[i], b = ESCALONES[i + 1]; X = RUTA[0][0]; Z = RUTA[0][1]; Y = RA * 0.97 + 0.40 * 4 * u * (1 - u) * (1 - i * 0.07); x = mez(a[0], b[0], u); y = mez(a[1], b[1], u);
    const o = 0.30 * Math.sin(t * 6.1) * (1 - sua(1.4, T1, t)); n = [0.80, 0.18 + o, 0.55]; gi = -9 * (T1 - t);
  } else {
    const u = Math.min(1, (t - T1) / (T2 - T1)), s = LARGO * (1 - (1 - u) ** 1.95), p = enTraza(s); X = p.X; Z = p.Z; let ep = 0.10 + (INCL - 0.10) * u ** 1.7 + 0.05 * Math.sin(t * 9) * (1 - u), fi = Math.atan2(-p.dx, -p.dz) + 0.62 * (1 - sua(0.30, 0.85, u)); gi = s / RA;
    if (t > T2) { const v = Math.min(1, (t - T2) / (T3 - T2)), a0 = Math.PI / 2 - INCL, al = a0 * (1 - v) ** 0.62; ep = Math.PI / 2 - al; fi += (T3 - T2) * (3.4 * v + 24 * v ** 3.3 / 3.3) - 0.0; gi -= (T3 - T2) * 3.4 * v * (1 - Math.cos(a0)) * 0.5; } // (el tambaleo de una moneda: cada vez más echada y más rápido)
    n = [Math.cos(ep) * Math.cos(fi), Math.sin(ep), Math.cos(ep) * Math.sin(fi)]; Y = RA * (Math.cos(ep) + 0.125 * Math.sin(ep));
  }
  // (de lejos va un poco más grande de lo que le toca: si no, en los escalones no se lee)
  const gr = 1 + 0.55 * sua(6, 20, Z); Y *= gr; const q = enPiso(X, Z, Y); q.e *= gr; if (x !== null) { q.x = x; q.y = y - Y * FO / Z; }
  return { X, Z, piso: Y * 100 / RA / gr, c: { x: q.x, y: q.y, e: q.e, alto: q.alto, lejos: q.lejos, n: gira(n, q.az), gi: gi + q.az, piso: Y * 100 / RA / gr, b: 0.35, de: gira([0.42, 0.78, -0.50], q.az), luz: [1.45, 1.20, 0.82], deAtras: gira([-0.75, 0.25, 0.45], q.az), atrasLuz: [0.28, 0.27, 0.27], aire: [0.36, 0.315, 0.24] } };
}
/** Un destello de cuatro puntas. */
const destello = (k: Pincel, x: number, y: number, r: number, a: number, c: V3 = [1.2, 1.05, 0.72], b = 0.9) => k.dibuja((q) => { if (a <= 0.02) return; const p = q.X(x, y, b), z = q.u * r, br = q.r('brasa'); suelto(q.S, p[0], p[1], z * 2.2, z * 0.10, br, c, a, 1); suelto(q.S, p[0], p[1], z * 0.10, z * 2.2, br, c, a, 1); suelto(q.S, p[0], p[1], z * 1.1, z * 1.1, q.r('luz'), c, a * 0.5, 1); }, true);

const tomas: Toma[] = [
  // (27 dic 2026) el golpe final, en 3D: se le sueltan las seis manos y se apaga (escenas3d/a7_cae.ts). Si no se puede, el de siempre en el motor
  ...tomaForja(CAE3, { entra: 1.2, sale: 0.35, colorSale: '#f0d8a4', sonidos: [{ t: 0, id: 'dron_marca', cine: true, tono: 0.55 }, { t: 0.2, id: 'zumbido', cine: true, vol: 0.7 }, { t: GOLPE, id: 'golpe_carne' }, { t: GOLPE, id: 'coro_muerte', cine: true, tono: 0.7 }, { t: GOLPE + 0.02, id: 'sub', cine: true },
    ...[3.92, 4.08, 4.24, 4.40, 4.56, 4.72, 4.86].map((t, i) => ({ t, id: 'golpe_metal', vol: 0.55 - 0.04 * i, tono: [0.62, 0.78, 0.55, 0.86, 0.70, 0.60, 1.25][i] })), { t: 5.75, id: 'golpe', cine: true, vol: 0.8 }, { t: 5.75, id: 'sub', cine: true, vol: 0.8 }], temblores: [[GOLPE, 0.4, 5], [4.1, 0.5, 2], [5.75, 0.9, 5]] },
    { ...vieja('cae'), dur: 7.2, textos: [], entra: 1.2, sale: 0.35, colorSale: '#f0d8a4' }),
  tomaCuadro('vacia', 'j7', 12.4, (k, t, dur) => {
    const cie = sua(1.7, 3.4, t), tr = (i: number) => 1 - sua(0.7 + i * 0.48, 1.0 + i * 0.48, t) * (1 - 0.8 * golpe(t, 1.05 + i * 0.48, 9)), D0 = 3.9, de = (t - D0) / 4.9, luz = 1 - 0.8 * sua(1.2, 4.6, t), ca = sua(6.4, 8.2, t), C0 = 9.5, F0 = 10.7, f = Math.max(0, t - F0), cr = sua(C0, C0 + 0.75, t);
    k.camara([[0, 500, 700, 2.35, 0.7], [2.9, 494, 560, 1.55, 0.2], [5.6, 480, 330, 1.30, -0.2], [7.8, 500, 262, 1.0, 0], [9.6, 446, 250, 0.80, 0], [dur, 441, 262, 0.84, 0.2]]); if (t > 7.8) k.libre = true; k.px = claves([[0, 7], [5, -8], [7.4, 0]], t); k.py = claves([[0, 5], [7.4, 0]], t);
    dios(k, t, { ab: Math.max(0, 1 - cie + 0.35 * golpe(t, 1.2, 6)), luz, aro: 1 }); k.fuentes.forEach((q, i) => { q[3] *= i < 6 ? tr(i) : 1; }); k.foco = 0.62; k.desenfoque = 5; const a = mez(0.80, 0.34, sua(0.5, 5, t)); k.amb = [a, a * 0.97, a * 0.95]; k.luz(760, 420, 260, 420, ORO, 0.75 * luz, true); k.luz(500, 712, 70, 130, ORO, 0.55 * (1 - cie)); k.luz(450, 262, 60, 130, VIOLETA, 0.7 * (1 - sua(2.0, 3.6, t)));
    traga(k, 500, 712, 80, 300, 1 - sua(0.4, 1.6, t), [1, 0.78, 0.40]); dientes(k, 1 - cie);
    // se va en polvo de oro, de los pies a la cabeza, con el viento
    if (t > D0 - 0.6) { k.deshace = mez(-0.30, 1.42, de); k.deshaceDe = [760, 1500, -0.16, -0.82]; k.deshaceV = [0.92, -0.52]; k.deshaceC = [0.95, 0.66, 0.24]; motas(k, 520, 700, 520, 760, 130, [1, 0.80, 0.42], { a: 0.9 * sua(D0, D0 + 1.5, t) * (1 - sua(8.6, 10.5, t)), b: 0.8, sube: 60, sem: 40 }); }
    // lo que queda es el aro: la Corona
    if (ca > 0.01) {
      const y = 238.8 + 1500 * f * f, x = 440.6 + 40 * f * f; k.corona({ x, y, e: 2.006, n: [mez(0, 0.35, sua(0, 0.6, f)), mez(0.06, 0.75, sua(0, 0.7, f)), 1], gi: -1.823 + 0.9 * f, abre: 1 - cr, calor: 0.62 * ca * (1 - 0.45 * sua(8.5, 10.5, t)), prende: 7 * (1 - sua(8.4, 10.4, t)) + 0.6, a: ca, b: 0.55, lejos: 1000, luz: [0.95, 0.78, 0.5], de: [0.55, 0.65, 0.5], atrasLuz: [0.42, 0.26, 0.62], deAtras: [-0.8, -0.1, 0.5], aire: [0.13, 0.11, 0.095] });
      suben(k, 440, 238, 16, 420, 200, { a: 0.6 * ca * (1 - sua(9.5, 10.5, t)), b: 0.6, tinte: [1, 1.1, 0.9] }); chispas(k, C0 + 0.55, 440, 238, 60, 260, { b: 0.7, abre: 2, cae: 260, ancho: 300, c: [1.1, 0.86, 0.46], g: 0.7 }); if (f > 0) for (let i = 0; i < 3; i++) chispas(k, F0 + 0.10 + i * 0.13, 440, 238 + 1500 * (0.10 + i * 0.13) ** 2, 26, 120, { b: 0.7, abre: 2, cae: 120, ancho: 260, c: [1, 0.78, 0.42], a: 0.7, g: 0.6, sem: i * 90 });
    }
    k.sacude = 5 * golpe(t, 1.2, 5) + 2.5 * golpe(t, C0 + 0.6, 6); k.flash = 0.75 * golpe(t, 0, 3.2); k.flashC = [1, 0.84, 0.52]; k.vineta = 0.8; k.contraste = 0.2; k.sat = mez(1, 0.86, sua(3, 8, t));
  }, { entra: 0.12, colorEntra: '#f0d8a4', sale: 0.35, sonidos: [{ t: 0, id: 'dron_frio', cine: true, vol: 0.7 }, { t: 0.2, id: 'coro_muerte', cine: true, vol: 0.55, tono: 0.7 }, ...[0.95, 1.43, 1.91, 2.39, 2.87, 3.35].map((t, i) => ({ t, id: 'apaga', cine: true, vol: 0.42 - i * 0.03, tono: 1.1 - i * 0.06 })), { t: 1.2, id: 'grunido', vol: 0.5, tono: 0.42 }, { t: 3.3, id: 'golpe_carne', vol: 0.4, tono: 0.55 }, { t: 3.9, id: 'arena_cae', cine: true, vol: 0.9 }, { t: 6.2, id: 'cordon', cine: true, vol: 0.45 }, { t: 9.9, id: 'golpe_metal', vol: 0.55, tono: 1.5 }, { t: 10.25, id: 'golpe_metal', vol: 0.35, tono: 1.9 }, { t: 10.75, id: 'sub', cine: true, vol: 0.7 }] }),
  tomaCuadro('corona', 'n7', 13, (k, t, dur) => {
    const r = coronaRueda(t), c = r.c, qu = sua(T3, T3 + 0.4, t), la = lub(t - T3 - 0.5), ti = 0.50 + 0.20 * la * qu;
    k.camara([[0, 610, 90, 2.05, 0.7], [1.8, 640, 128, 2.0, 0.2], [3.8, 690, 240, 1.52, -0.3], [6.0, 520, 392, 1.45, -0.4], [8.9, 446, 438, 1.95, 0.1], [dur, 436, 450, 2.3, 0.3]]); k.px = claves([[0, 8], [6, -8], [dur, 4]], t); k.py = 0; k.piv = 0.5;
    k.foco = claves([[0, 0.20], [1.9, 0.24], [3.9, 0.42], [6.1, 0.62], [8.9, 0.66]], t); k.desenfoque = claves([[0, 7], [4.5, 8], [8.9, 12], [dur, 14]], t); k.arde = 0; k.halo = 0.1; k.amb = [0.94, 0.92, 0.90]; k.viento = 1.5; k.haz = 0; k.niebla = [[0.30, 0.26, 0.19], 0.22]; k.nieblaDe = [0.60, 0.98, 0.02]; k.neutro = 0.5; k.brillo = 0.5; k.umbral = 0.72; k.filo = 0.42;
    // la gloria que todavía alumbra desde arriba, y lo que el oro le devuelve al piso
    k.luz(640, 60, 240, 380, ORO, 0.26 + 0.03 * Math.sin(t * 1.7), true); k.luz(c.x, c.y + 20 * c.e, 26 + 60 * c.e, 60 + 190 * c.e, [1, 0.62, 0.26], 0.16 + 0.34 * ti * qu);
    k.corona({ ...c, calor: ti, prende: 7, sombra: t < T1 ? 0.55 : 0.95 });
    // lo que levanta: piedrita y polvo en cada brinco, un hilo de polvo mientras rueda, y chispas donde el oro raspa
    for (let i = 1; i < BRINCOS.length; i++) { const e = ESCALONES[i]; chispas(k, BRINCOS[i], e[0], e[1], 16, 46, { b: 0.3, abre: 0.9, cae: 150, c: [0.62, 0.54, 0.40], a: 0.8, g: 0.45, dura: 0.7, sem: i * 50 }); chispas(k, BRINCOS[i], e[0], e[1] - 2, 9, 60, { b: 0.3, abre: 0.8, cae: 160, g: 0.4, dura: 0.5, sem: i * 90, tinte: [1, 1.2, 1] }); }
    k.dibuja((q) => { const L = q.r('luz'); for (let i = 0; i < 46; i++) { const t0 = T1 + (i / 46) * (T2 - T1) * 0.94, g = t - t0; if (g < 0 || g > 1.5) continue; const w = coronaRueda(t0), p = enPiso(w.X, w.Z), s = FO / w.Z, o = q.X(p.x + (h1(i) - 0.5) * 0.12 * s, p.y - (0.03 + 0.16 * g) * s, 0.4), z = s * (0.10 + 0.34 * g) * q.u; suelto(q.S, o[0], o[1], z * 1.7, z, L, [0.62, 0.54, 0.41], 0.17 * (1 - g / 1.5) * Math.min(1, g * 9) * Math.min(1, w.Z / 9 + 0.35), 0.15, i); } });
    for (const [i, q0] of TICS.entries()) { const w = coronaRueda(q0), p = enPiso(w.X, w.Z), an = i * 2.1; if (i < TICS.length - 1) chispas(k, q0, p.x + 84 * Math.cos(an), p.y + 26 * Math.sin(an), 7, 60, { b: 0.7, abre: 0.9, cae: 200, g: 0.5, dura: 0.5, sem: i * 31, tinte: [1, 1.2, 1] }); }
    { const p = enPiso(-0.80, 4.02); humo(k, T3 + 0.3, p.x, p.y - 18, 5, 26, { ancho: 150, sube: 110, b: 0.75, c: [0.46, 0.40, 0.33], a: 0.75 }); suben(k, p.x, p.y - 10, 9, 130, 120, { a: 0.7 * qu, b: 0.75, g: 0.7 }); motas(k, 460, 400, 260, 130, 40, [1, 0.86, 0.56], { a: 0.55, b: 0.6, sube: 3 }); const ds = fr((t - T3) / 2.6) * 2.6; if (t > T3 + 0.2) destello(k, p.x + 48, p.y - 66, 26 * (0.6 + 0.4 * Math.sin(ds)), Math.max(0, 1 - Math.abs(ds - 0.55) / 0.35) * 0.9); }
    k.sacude = BRINCOS.slice(1).reduce((s, q) => s + 1.1 * golpe(t, q, 9), 0) + 2.6 * golpe(t, T3 - 0.02, 7); k.vineta = 0.74; k.contraste = 0.16; k.sat = 1.02;
  }, { entra: 0.35, sale: 0.7, textos: [L(0, 6.1, 12.4)], sonidos: [{ t: 0, id: 'viento_arena', cine: true, vol: 0.35, tono: 0.7 }, ...BRINCOS.slice(1).map((t, i) => ({ t, id: 'golpe_metal', vol: 0.26 + 0.05 * i, tono: 1.75 - 0.09 * (i % 3) })), { t: T1 + 0.05, id: 'rueda', cine: true, vol: 0.9, tono: 1.5 }, ...TICS.map((t, i) => ({ t, id: 'golpe_metal', vol: Math.max(0.10, 0.34 - 0.016 * i), tono: 1.5 + 0.035 * i })), { t: T3, id: 'golpe_metal', vol: 0.6, tono: 1.15 }, { t: T3 + 0.02, id: 'sub', cine: true, vol: 0.5 }, ...[0.6, 1.7, 2.8, 3.9].map((t) => ({ t: T3 + t, id: 'latido', cine: true, vol: 0.55, tono: 0.85 }))] }),
  tomaCuadro('gloria', 'a7', 12.5, (k, t, dur) => {
    // la luz de atrás del trono se va por golpes; con cada uno se desploma un pedazo de escalera, y todo queda gris
    const E = [2.0, 3.4, 4.7, 5.9], ap = E.reduce((s, q, i) => s - [0.24, 0.25, 0.25, 0.26][i] * sua(q, q + 0.28, t) + 0.13 * golpe(t, q + 0.1, 7) * Math.sin((t - q) * 40), 1), v = Math.max(0, Math.min(1.1, ap)), g = sua(2, 7.4, t);
    k.camara([[0, 430, 506, 3.5, 0.4], [2.4, 470, 420, 2.2, 0.1], [6.0, 560, 236, 1.42, -0.2], [dur, 500, 281, 1.04, 0]]); k.px = claves([[0, -12], [dur, 14]], t); k.py = claves([[0, 8], [dur, -4]], t); k.piv = 0.5; k.foco = claves([[0, 0.70], [3, 0.42], [dur, 0.4]], t); k.desenfoque = claves([[0, 8], [4, 4], [dur, 1.5]], t);
    k.arco = [1, 0.1, -1.1, 0.10, 0.34]; k.arde = v; k.muerto = [0.17, 0.175, 0.19]; k.fuente(630, 60, 170, v); k.halo = 0.35 * v; k.umbral = 0.78; k.brillo = 0.45; const a = mez(0.92, 0.88, g); k.amb = [a * mez(1, 0.90, g), a * mez(0.98, 0.96, g), a * mez(0.95, 1.10, g)]; k.luz(632, 90, 180, 330, ORO, 0.40 * v, true); k.luz(250, 40, 420, 520, [0.62, 0.70, 0.86], 1.0 * g); k.haz = 0.9 * v; k.hazDir = [1, 0.62]; k.nube = [9, -5]; k.anNube = mez(30, 16, g); k.viento = 1.4; k.niebla = [[mez(0.16, 0.10, g), mez(0.125, 0.105, g), mez(0.070, 0.115, g)], mez(0.30, 0.42, g)]; k.nieblaDe = [0.62, 0.95, 0.02]; k.neutro = 0.4;
    for (const [i, [x, y, rx, ry]] of ([[420, 320, 26, 32], [703, 246, 26, 20], [724, 125, 18, 20], [448, 252, 16, 16]] as number[][]).entries()) { const c = sua(E[i], E[i] + 0.9, t); k.pedazo(x, y, rx, ry, { dy: 4 * Math.sin(t * 0.8 + i * 1.9) * (1 - c) + 12 * c, g: 0.12 * Math.sin(t * 0.6 + i * 2.3) * (1 - c) + 0.4 * c }); chispas(k, E[i] + 0.1, x, y, 60, 60, { b: 0.4, abre: 1.6, cae: 210, ancho: 40, c: [0.42, 0.39, 0.34], a: 0.9, g: 0.8, dura: 1.9, sem: i * 70 }); humo(k, E[i] + 0.9, x + 6, y + 120, 2.6, 16, { ancho: 70, sube: 40, b: 0.45, c: [0.34, 0.32, 0.30], a: 0.9 }); }
    // la Corona, a sus pies
    { const r = coronaRueda(T3 + 3), s = 0.288; k.corona({ ...r.c, x: 300 + r.c.x * s, y: 396 + r.c.y * s, e: r.c.e * s, calor: 0.5 + 0.2 * lub(t), prende: 7, sombra: 0.9, b: 0.62, luz: [1.45 * mez(1, 0.5, g), 1.20 * mez(1, 0.55, g), 0.82 * mez(1, 0.8, g)], aire: [mez(0.36, 0.20, g), mez(0.315, 0.20, g), mez(0.24, 0.22, g)] }); destello(k, 300 + (r.c.x + 48) * s, 396 + (r.c.y - 52) * s, 8, Math.max(0, 1 - Math.abs(t - 1.0) / 0.4), undefined, 0.62); }
    motas(k, 600, 200, 330, 220, 90, [1, 0.84, 0.48], { a: 0.75 * v, b: 0.4, sube: 12 }); nieve(k, 130, { vx: 5, vy: 22, c: [0.62, 0.61, 0.62], a: 0.9 * g, g: 0.75 }); humo(k, 0, 500, 470, 9, 26, { ancho: 800, sube: 40, b: 0.6, c: [0.26, 0.255, 0.26], a: 0.7 }); k.sacude = E.reduce((s, q) => s + 2.4 * golpe(t, q, 5), 0); k.vineta = 0.72; k.sat = mez(1, 0.55, g);
  }, { entra: 0.7, sale: 0.9, textos: [L(1, 2.2, 11.6)], sonidos: [{ t: 0, id: 'canto_alba', cine: true, vol: 0.5, tono: 0.85 }, { t: 1.6, id: 'viento_nieve', cine: true, vol: 0.55, tono: 0.8 }, ...[2.0, 3.4, 4.7, 5.9].flatMap((t, i) => [{ t, id: 'apaga', cine: true, vol: 0.55, tono: 0.95 - i * 0.07 }, { t: t + 0.9, id: 'golpe', cine: true, vol: 0.42 - i * 0.05, tono: 0.75 + i * 0.05 }]), { t: 8.4, id: 'campana', cine: true, tono: 0.45, vol: 0.4 }] }),
  tomaLleva('lleva', 9, true, { omitir: (e) => finalDe(e.heroe) !== 'absorber', sale: 1.4, sonidos: [{ t: 0, id: 'dron_marca', cine: true, vol: 0.9 }, ...[0.4, 1.5, 2.6, 3.7, 4.8, 5.9, 7.0, 8.1].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.8 + i * 0.06 })), ...[1.28, 2.16, 3.04, 3.92, 4.80, 5.68, 6.56].map((t, i) => ({ t, id: 'brasa_nace', cine: true, vol: 0.22 + 0.03 * i, tono: 1.5 - i * 0.05 }))] }),
  tomaLleva('lleva_fria', 8, false, { omitir: (e) => finalDe(e.heroe) === 'absorber', sale: 1.4, sonidos: [{ t: 0, id: 'dron_frio', cine: true, vol: 0.8 }, { t: 0.6, id: 'apaga', cine: true, vol: 0.4 }, { t: 1.0, id: 'viento_nieve', cine: true, vol: 0.35, tono: 0.7 }, { t: 4.2, id: 'latido', cine: true, vol: 0.35, tono: 0.7 }] }),
];
export const PELI_ACTO7 = peli('acto7', 7, tomas, { sueltas: ['corona'] });
