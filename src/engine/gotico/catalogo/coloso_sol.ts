import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, bloque, letras, cascotes } from '../kit_muerte';
import { aro } from './monumentos_kit2';
import { duna } from './hitos_mayores';

/**
 * Los dos colosos de la avenida del Templo del Sol Caído, esculpidos de nuevo (25 dic 2026: los de antes eran un cuerpo inflado con un cono en la cabeza y
 * las manos de bola, al lado de los jarls del acto 4 no daban la talla). Un rey sentado de caliza clara: el trono de granito, las piernas con su
 * canto, el faldellín de pliegues con el delantal de cuentas, los brazos con brazaletes, las manos abiertas sobre las rodillas, el collar ancho, el paño de
 * rayas de oro y lapislázuli, la cara de frente con los ojos incrustados (uno se lo robaron) y, sobre la cabeza, el disco del sol entre los cuernos.
 * `partido`: los saqueadores lo tumbaron con sogas. Quedan las piernas, el regazo y las manos; el pecho está quebrado en diagonal y la cabeza, de lado en la
 * arena, mira al que llega con la soga todavía puesta y el sol partido al lado.
 * Unidades: una persona sentada de 64 hasta la coronilla (`s`), agrandada K veces; de cara a +y.
 */
const TAU = Math.PI * 2, K = 3.3;
const CZ = 'col_caliza', GR = 'hit_granito_sol', SI = 'hit_sillar_sol', O = 'mon_sol_oro', BZ = 'mon_sol_bronce', AZ = 'mon_sol_azul', OC = 'mon_sol_ocre', AR = 'mon_sol_arena';
/** La caliza de los colosos: pulida, con vetas acostadas, el agua que lloró por ella y lo que le picó la arena de abajo hacia arriba. */
MATERIALES.col_caliza = { rampa: ['#1a110a', '#33241a', '#513c2b', '#715741', '#91735a', '#ae9076', '#c8ab8f', '#ddc4a8', '#efdcc4'], ruido: 0.09, escala: 0.3, patron: (p) => {
  const veta = Math.abs(Math.sin(p[2] * 0.09 + ruido(p[0] * 0.02, p[1] * 0.02, p[2] * 0.03) * 5)) < 0.08 ? -0.07 : 0, lloro = ruido(p[0] * 0.13 + p[1] * 0.13, 3, p[2] * 0.012);
  return (ruido(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03) - 0.5) * 0.2 + veta + (lloro > 0.66 ? -(lloro - 0.66) * 0.7 : 0) + (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.7) > 0.83 ? -0.13 : 0) - Math.max(0, 1 - p[2] / 70) * 0.1; } };
/** Los ojos: alabastro que devuelve la luz y obsidiana. */
MATERIALES.col_ojo = { rampa: ['#5a4c3c', '#8a7862', '#b8a68c', '#dccdb4', '#f4ead8', '#fffaf0'], ruido: 0.03, escala: 0.5, brillo: 0.4 };
MATERIALES.col_obsidiana = { rampa: ['#020203', '#060609', '#0c0c12', '#16161f', '#2a2a38', '#5a5a70'], ruido: 0.03, escala: 0.5, brillo: 0.9 };

const az = (g: G, d: number) => (g.a.r() - 0.5) * 2 * d;

/** La cabeza con su paño, la barba y el sol entre los cuernos. El origen es el pie del cuello (0, 0, 0) y mira a +y. */
function cabeza(h: G, o: { disco: boolean; ojoRobado: number }) {
  const m = { mat: CZ };
  h.masa([h.hu([0, 0, -2], [0, 0.4, 5.4], 3.9, 3.5)], { ...m, suave: 0.6, tono: 0.02 });
  // la cara: el óvalo, los pómulos, el mentón, las aletas y el arco de las cejas en una sola masa; lo fino va encima
  h.masa([h.bu([0, 0.6, 10.6], [4.9, 5.2, 6.2]), h.bu([0, 3, 6.4], [3.6, 3.5, 3]), h.bu([0, 5.5, 4.9], [1.5, 1.2, 1.2]), h.bu([-2.8, 4.4, 9.1], [1.7, 1.5, 1.5]), h.bu([2.8, 4.4, 9.1], [1.7, 1.5, 1.5]),
    h.hu([0, 5.7, 12], [0, 7.5, 8.9], 0.62, 0.92), h.bu([-0.85, 6.6, 8.6], [0.62, 0.8, 0.5]), h.bu([0.85, 6.6, 8.6], [0.62, 0.8, 0.5]),
    h.hu([-0.9, 5.9, 12.7], [-4, 4.4, 12.6], 0.5, 0.36), h.hu([0.9, 5.9, 12.7], [4, 4.4, 12.6], 0.5, 0.36)], { ...m, suave: 0.9, tono: 0.34 });
  for (const s of [-1, 1]) {
    // la cuenca honda, el ojo largo de alabastro con su niña y el trazo del cosmético que llega a la sien
    h.elip(s * 2.15, 5.75, 10.95, 1.75, 0.75, 0.86, { ...m, tono: -0.5 });
    if (o.ojoRobado === s) h.elip(s * 2.15, 6.1, 10.95, 1.3, 0.55, 0.62, { mat: 'negro' });
    else { h.elip(s * 2.15, 5.95, 10.95, 1.42, 0.6, 0.6, { mat: 'col_ojo' }); h.elip(s * 2.1, 6.35, 10.95, 0.58, 0.34, 0.58, { mat: 'col_obsidiana' }); }
    h.palo([s * 0.75, 6.5, 11.35], [s * 3.5, 5.5, 11.6], 0.24, { mat: AZ, tono: -0.35 }); h.palo([s * 3.4, 5.45, 11], [s * 5, 3.7, 10.9], 0.26, { mat: AZ, tono: -0.35 }); h.palo([s * 0.8, 6.4, 10.4], [s * 3.4, 5.4, 10.4], 0.17, { ...m, tono: -0.35 });
    h.masa([h.bu([s * 5.1, 1.4, 10.2], [0.75, 1.3, 2])], { ...m, suave: 0.3, tono: 0.26 }); h.elip(s * 5.5, 1.9, 10.4, 0.36, 0.7, 1.2, { ...m, tono: -0.3 });
    h.palo([s * 1.5, 6.6, 8.5], [s * 2.3, 5.9, 7.2], 0.16, { ...m, tono: 0.08 });
  }
  // la boca llena con la sonrisa quieta
  h.masa([h.hu([-1.55, 5.9, 7.15], [0, 6.75, 7], 0.34, 0.46), h.hu([0, 6.75, 7], [1.55, 5.9, 7.15], 0.46, 0.34)], { ...m, suave: 0.3, tono: 0.36 }); h.masa([h.hu([-1.25, 6, 6.35], [0, 6.6, 6.1], 0.36, 0.52), h.hu([0, 6.6, 6.1], [1.25, 6, 6.35], 0.52, 0.36)], { ...m, suave: 0.3, tono: 0.42 });
  h.palo([-1.7, 6.1, 6.78], [0, 6.9, 6.6], 0.15, { ...m, tono: -0.3 }); h.palo([0, 6.9, 6.6], [1.7, 6.1, 6.78], 0.15, { ...m, tono: -0.3 });
  // la barba postiza: trenza de oro y lapislázuli con la punta hacia adelante
  for (let i = 0; i < 8; i++) { const t = i / 7; h.cil(0, 5.2 + t * t * 1.7, 4.4 - i * 1.02, 1.42 - t * 0.36, 0.98, { mat: i % 2 ? AZ : O, r1: 1.5 - t * 0.36, tono: i % 2 ? -0.1 : 0 }); } h.esf(0, 7.4, -3.6, 1.1, { mat: O });
  // el paño de rayas: el casquete en rodajas, las alas que se abren hasta los hombros y las dos caídas sobre el pecho
  for (let i = 0; i < 11; i++) { const z = 7.6 + i * 1.02, r = (q: number) => 7 * Math.sqrt(Math.max(0.03, 1 - Math.pow((q - 9.4) / 9.9, 2))); h.cil(0, -2.4, z, r(z), 1.03, { mat: i % 2 ? AZ : O, r1: r(z + 1.02), tono: i % 2 ? -0.08 : 0.02 }); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 13; i++) { const z = 13 - i * 1.05, q = i / 12, x0 = 4.6 + q * 0.5, x1 = 6.6 + Math.sin(q * 1.5) * 4.4, y0 = -1.6 - q * 0.6, y1 = 2.7 + q * 0.5, z0 = z - 1.06;
      h.poli([[s * x0, y0 - 3, z], [s * x1, y0 - 3, z], [s * x0, y1, z], [s * x1, y1 - 1.8, z], [s * (x0 + 0.04), y0 - 3, z0], [s * (x1 + 0.34), y0 - 3, z0], [s * (x0 + 0.04), y1 + 0.04, z0], [s * (x1 + 0.34), y1 - 1.76, z0]], { mat: i % 2 ? AZ : O, tono: i % 2 ? -0.08 : 0 }); }
    for (let i = 0; i < 14; i++) { const z = 3.4 - i * 1.02, q = i / 13, x0 = 4 - q * 0.6, x1 = 8.2 - q * 1.5, y = 1.9 + Math.sin(q * 2) * 3.1; h.caja(s * (x0 + x1) / 2, y, z - 1.02, x1 - x0, 1.8, 1.03, { mat: i === 13 ? O : i % 2 ? AZ : O, tono: i % 2 ? -0.06 : 0.04 }); }
  }
  // la cinta de oro de la frente y la cobra alzada
  { const N = 12, q = (k: number): V3 => { const f = 0.12 + (k / N) * (Math.PI - 0.24); return [Math.cos(f) * 6.4, -2.2 + Math.sin(f) * 7.4, 14.1 - Math.sin(f) * 0.2]; }; for (let k = 0; k < N; k++) h.palo(q(k), q(k + 1), 0.62, { mat: O, tono: 0.1 }); }
  h.masa([h.hu([0, 5.2, 14.2], [0, 6.6, 16], 0.7, 0.8), h.bu([0, 6.5, 17.2], [1.5, 0.6, 1.8]), h.hu([0, 6.5, 18.6], [0, 7.7, 19.4], 0.62, 0.5)], { mat: O, suave: 0.4, tono: 0.1 });
  if (!o.disco) return;
  // el sol: el disco de bronce con su aro de oro, los rayos grabados que caen como en todo el templo, y los cuernos que lo abrazan
  h.cil(0, -2.4, 18.2, 4.7, 2.5, { mat: O, r1: 5.3 }); soles(h.sub(0, -2.4, 31.4), 10.4, false);
  for (const s of [-1, 1]) { const N = 13, p = (k: number): V3 => { const t = k / N, f = -1.32 + t * 2.62; return [s * (2.6 + Math.cos(f) * 11.6 - t * 1.4), -2.6, 31 + Math.sin(f) * 11.4 + t * 1.2]; }, cs: Comp[] = []; for (let k = 0; k < N; k++) cs.push(h.hu(p(k), p(k + 1), 1.9 * Math.pow(1 - k / N, 0.7) + 0.32, 1.9 * Math.pow(1 - (k + 1) / N, 0.7) + 0.32)); h.masa(cs, { mat: CZ, suave: 0.4, tono: 0.14 }); }
}
/** El disco del sol de canto, mirando a +y: bronce, aro de oro, el ojo del medio y los rayos hacia abajo. `medio`: solo una mitad, quebrada. */
function soles(d: G, R: number, medio: boolean) {
  d.cil(0, -1.2, 0, R, 2.4, { mat: BZ, eje: [0, 1, 0] }); aro(d, 0, 0, R, 0.95, O, 0, TAU, 30, 0.7, 0.04); aro(d, 0, 0, R * 0.42, 0.5, O, 0, TAU, 20, 1.35, 0.06); d.elip(0, 1.1, 0, R * 0.3, 0.9, R * 0.3, { mat: O, tono: 0.08 });
  for (let i = 0; i < 15; i++) { const t = Math.PI * 1.5 + ((i - 7) / 7) * 1.9, c = Math.cos(t), s = Math.sin(t), r0 = R * 0.5, r1 = R * (0.86 - (i % 2) * 0.1); d.palo([c * r0, 1.25, s * r0], [c * r1, 1.25, s * r1], 0.34, { mat: O, tono: 0.02 }); d.esf(c * r1, 1.3, s * r1, 0.62, { mat: O, tono: 0.1 }); }
  if (!medio) return;
  d.poli([[-R * 0.2, -6, -R * 1.3], [R * 0.25, -6, -R * 0.4], [-R * 0.1, -6, R * 0.35], [R * 0.3, -6, R * 1.3], [-R * 1.6, -6, R * 1.3], [-R * 1.6, -6, -R * 1.3], [-R * 0.2, 6, -R * 1.3], [R * 0.25, 6, -R * 0.4], [-R * 0.1, 6, R * 0.35], [R * 0.3, 6, R * 1.3], [-R * 1.6, 6, R * 1.3], [-R * 1.6, 6, -R * 1.3]], { mat: BZ, resta: true });
}
/** Una mano abierta con la palma sobre la rodilla: el dorso, los cuatro dedos que doblan por delante y el pulgar por dentro. */
function mano(s: G, x: number, y: number, z: number, q: number) {
  const m = { mat: CZ, tono: 0.06 }; s.masa([s.bu([x, y, z], [2.7, 3, 1.05]), s.hu([x + q * 0.5, y - 3.4, z + 0.5], [x, y, z], 2, 2.2)], { ...m, suave: 0.8 });
  for (let i = 0; i < 4; i++) { const u = x + (i - 1.5) * 1.34, l = [3.5, 4.3, 4.1, 3.1][q > 0 ? 3 - i : i]; s.masa([s.hu([u, y + 2, z + 0.15], [u, y + 2 + l * 0.6, z - 0.2], 0.72, 0.68), s.hu([u, y + 2 + l * 0.6, z - 0.2], [u, y + 2 + l, z - 1.5], 0.66, 0.56)], { ...m, suave: 0.25 }); s.elip(u, y + 2 + l + 0.1, z - 1.1, 0.4, 0.3, 0.42, { mat: CZ, tono: 0.2 }); }
  s.masa([s.hu([x - q * 2.1, y - 0.6, z], [x - q * 3.3, y + 2.6, z - 0.7], 0.8, 0.6)], { ...m, suave: 0.3 });
}
/** Un coloso en su pedestal. */
export function colosoDelSol(g: G, partido: boolean) {
  const a = g.a, s = g.esc(K), m = { mat: CZ }, z0 = 15 / K;
  // ---- el pedestal de dos gradas con su renglón de signos, y el trono de granito con el canto de oro
  bloque(g, 0, 0, 0, 132, 166, 7, { mat: SI, b: 1.6, j: 0.8, tono: -0.05 }); bloque(g, 0, -1, 7, 122, 156, 8, { mat: SI, b: 1.4, j: 0.6 }); letras(g.sub(0, 77.4, 0), -52, 52, 7.4, 6.6, 1, 'mon_sol_quemada', 7, 3);
  s.caja(0, -9, z0, 27, 25, 23 - z0, { mat: GR }); s.caja(0, -19.4, 23, 27, 4.4, 24, { mat: GR, tono: -0.03 }); s.cil(-13.5, -19.4, 47, 2.2, 27, { mat: GR, eje: [1, 0, 0], tono: 0.04 });
  for (const q of [-1, 1]) { s.palo([q * 13.4, 3.6, z0], [q * 13.4, 3.6, 23], 0.5, { mat: O }); s.palo([q * 13.4, -17.1, 23], [q * 13.4, -17.1, 46.6], 0.5, { mat: O }); } s.palo([-13.4, 3.6, 22.9], [13.4, 3.6, 22.9], 0.5, { mat: O });
  s.caja(0, 13, z0, 25, 24, 1.5, { mat: GR, tono: 0.04 }); s.caja(0, 5.5, z0 + 1.5, 3.4, 4, 17, { mat: GR, tono: -0.5 });
  // ---- las piernas: rodilla cuadrada, canto de la tibia, tobillo, y el pie con sus dedos
  for (const q of [-1, 1]) { const x = q * 6;
    s.masa([s.hu([q * 5.6, -8, 24], [x, 9.6, 24], 5.2, 4.6), s.bu([x, 11, 22.8], [4.4, 3.9, 4.4])], { ...m, suave: 1 });
    s.masa([s.bu([x, 12.8, 22.4], [2.7, 2.7, 2.9]), s.hu([x, 11.6, 21], [x, 11.8, 8.6], 3.9, 2.9), s.bu([x + q * 0.7, 10, 16.4], [3.9, 3.6, 5.2]), s.hu([x, 14.6, 20.2], [x, 14, 9], 1.2, 0.9)], { ...m, suave: 0.9, tono: 0.2 });
    s.masa([s.bu([x, 12, 8], [3.1, 3.5, 2.7]), s.hu([x, 12.6, 7.6], [x, 19.6, z0 + 2.6], 2.5, 2), s.bu([x, 18.4, z0 + 2.4], [3.3, 3.4, 1.5])], { ...m, suave: 1, tono: 0.12 });
    for (let i = 0; i < 5; i++) { const u = x + q * (i - 2) * 1.32 - q * 0.1, l = [1.9, 1.8, 1.5, 1.2, 0.9][i]; s.masa([s.hu([u, 20.6 - i * 0.2, z0 + 2.4], [u, 21.4 + l * 0.7 - i * 0.25, z0 + 2.1], i ? 0.68 : 0.86, i ? 0.6 : 0.78)], { ...m, suave: 0.2, tono: 0.09 }); }
    // la ajorca del tobillo
    s.cil(x, 12, 9.6, 3.35, 1.2, { mat: O, r1: 3.4 }); s.cil(x, 12, 11, 3.3, 0.5, { mat: AZ, tono: -0.1 }); }
  // ---- el faldellín: el regazo tenso con sus pliegues en abanico, la orilla, y el delantal de cuentas con dos cobras
  s.poli([[-11.4, -8, 29.6], [11.4, -8, 29.6], [-11.4, -8, 22], [11.4, -8, 22], [-11, 9.4, 28.4], [11, 9.4, 28.4], [-11, 11.2, 25.6], [11, 11.2, 25.6], [-11, 10.8, 22.6], [11, 10.8, 22.6]], { ...m, tono: 0.05 });
  for (let i = -7; i <= 7; i++) if (i) { const x0 = i * 0.62, x1 = i * 1.46; s.palo([x0, -5, 29.55], [x1, 9.5, 28.5], 0.26, { ...m, tono: -0.42 }); if (Math.abs(i) < 6) s.palo([x1, 9.5, 28.5], [x1, 11.3, 25.6], 0.24, { ...m, tono: -0.26 }); }
  s.palo([-11, 11, 23.2], [11, 11, 23.2], 0.62, { mat: O, tono: -0.02 });
  for (let i = 0; i < 9; i++) { const t = i / 9, w = 5 + t * 2.4, z = 28.2 - i * 2.15, y = 11.5 + Math.sin(t * 2.2) * 1.4; s.caja(0, i ? y : 10.6, z - 2.15, w, 1.4, 2.16, { mat: [O, AZ, O, OC][i % 4], tono: i % 2 ? -0.06 : 0.03 }); if (i % 2 === 0) for (let k = -2; k <= 2; k++) s.esf(k * w * 0.19, y + 0.75, z - 1.1, 0.42, { mat: AZ, tono: 0.1 }); }
  for (const q of [-1, 1]) s.masa([s.hu([q * 2.9, 13.4, 9.6], [q * 3.2, 14, 12], 0.6, 0.7), s.bu([q * 3.2, 14.1, 13], [1.1, 0.5, 1.2])], { mat: O, suave: 0.3 });
  if (!partido) torso(s, -1); else {
    // ---- quebrado en diagonal por la cintura: el muñón con su canto vivo y los brazos que quedaron sobre las rodillas
    s.masa([s.hu([0, -7.4, 27.5], [0, -7.8, 33], 7.1, 7.7)], { ...m, suave: 0.8, tono: 0.16 }); s.poli([[-16, -24, 33], [16, -24, 39], [-16, 8, 31.2], [16, 8, 35], [-16, -24, 70], [16, -24, 70], [-16, 8, 70], [16, 8, 70]], { ...m, resta: true }); cenidor(s);
    for (const [x, y, z, w, d, al, gi] of [[-3.6, -10, 30.6, 7, 7, 3.6, 12], [0.6, -11.4, 31.2, 7, 6, 5.6, -20], [3.8, -9.6, 32, 6, 8, 4.6, 30], [1.4, -6, 30.8, 7, 5, 3.6, 8], [-3, -5.2, 30, 6, 5, 2.6, -24]] as number[][]) bloque(s, x, y, z, w, d, al, { ...m, giro: gi, incl: 9, b: 0.9, j: 1.1, tono: 0.16 });
    s.masa([s.hu([13, -3.6, 31], [8.6, 8.4, 30.2], 3, 2.3)], { ...m, suave: 0.6 }); mano(s, 7.2, 11.6, 29.9, 1); s.poli([[9, -12, 33.6], [18, -12, 31], [9, 0, 32], [18, 0, 28], [9, -12, 60], [18, -12, 60], [9, 0, 60], [18, 0, 60]], { ...m, resta: true });
    mano(s, -7.2, 11.6, 29.9, -1); s.masa([s.hu([-9.4, 6, 30.6], [-7.6, 9.4, 30.1], 2.5, 2.3)], { ...m, suave: 0.4 });
    // ---- la cabeza caída, de lado en la arena y de cara al que llega, con la soga del que la tumbó
    const h = s.sub(15.5, 37, 4.4, 14, 62, 'y').sub(0, 0, -9); cabeza(h, { disco: false, ojoRobado: 1 }); h.poli([[-9, -9, -14], [9, -9, -14], [-9, 9, -14], [9, 9, -14], [-9, -9, -4.6], [9, -9, -2.2], [-9, 9, -5.6], [9, 9, -3.4]], { ...m, resta: true });
    aro(h.sub(0, 0.4, 3.4, 0, 90), 0, 0, 5.4, 0.55, 'cuerda', 0, TAU, 16); { const ini = h.P(-3, 6.4, 3), fin = g.P(-26, 176, 7); let p = ini; for (let k = 1; k <= 14; k++) { const t = k / 14, n: V3 = [ini[0] + (fin[0] - ini[0]) * t + Math.sin(t * 7) * 5, ini[1] + (fin[1] - ini[1]) * t - Math.sin(t * 7) * 5, k === 14 ? 7 : Math.max(1.8, ini[2] * Math.pow(1 - t, 3))]; a.r(); g.ps.push(a.palo(p, n, 2.1, { mat: 'cuerda', tono: 0.12 })); p = n; } g.palo([-30, 172, 0], [-24, 178, 17], 2.6, { mat: 'madera_vieja', r1: 2.1 }); }
    soles(s.sub(-15, 31, 5.4, 24, -24), 10, true); s.sub(-3, 41, 1.4, 60, 82).cil(0, 0, 0, 5.4, 2, { mat: BZ, eje: [0, 1, 0] });
    // el hombro y el pecho hechos pedazos
    for (const [x, y, w, d, hh, gi, inc] of [[-46, 92, 34, 26, 20, 30, 16], [40, 86, 26, 20, 15, -24, -12], [-12, 118, 18, 14, 11, 60, 20], [-70, 60, 20, 17, 13, 10, -14]] as number[][]) bloque(g, x, y, -3, w, d, hh, { mat: CZ, giro: gi, incl: inc, b: 3, j: 3 }); cascotes(g, 0, 104, 62, CZ, 34, 60, 7);
  }
  // ---- la arena: la que le llenó el regazo, la que trepa por el trono y las lenguas del pie
  duna(g, [-46, 90, 0], 96, 24, 13, 6, 5, AR); duna(g, [50, 94, 0], 74, 20, 9, -5, 4, AR); duna(g, [-58, 74, 10], 40, 12, 9, 30, 3, AR);
  for (const [q, n, al] of [[-1, 9, 30], [1, 7, 20]]) { const cs: Comp[] = []; for (let k = 0; k < n; k++) { const t = k / (n - 1), h = al * Math.pow(1 - t, 0.8) + 3; cs.push(g.bu([q * (62 + t * 9 + az(g, 3)), -60 + t * 142, -h * 0.25], [18 + t * 14 + az(g, 3), 22, h])); } g.masa(cs, { mat: AR, suave: 14 }); }
  s.masa([s.bu([-4.4, 1.4, 28.8], [5.4, 4.6, 1.5]), s.bu([1.6, -2.4, 29.2], [4.6, 3, 1.3])], { mat: AR, suave: 1.6 });
  for (let i = 0; i < 26; i++) g.elip(az(g, 62), 66 + a.r() * 34, 0.5, 2.2 + a.r() * 2.4, 1.6 + a.r() * 1.6, 1.4 + a.r() * 1.6, { mat: CZ, tono: az(g, 0.14), giro: a.r() * 180 });
}
/** El ceñidor de cuentas con su cartucho. */
function cenidor(s: G) {
  { const N = 14, q = (k: number): V3 => { const f = (k / N) * Math.PI; return [Math.cos(f) * 8, -7.2 + Math.sin(f) * 7.7, 29.7]; }; for (let k = 0; k < N; k++) { s.palo(q(k), q(k + 1), 0.95, { mat: O }); s.esf(...q(k), 1.12, { mat: k % 2 ? AZ : OC, tono: 0.02 }); } } s.elip(0, 0.9, 29.9, 2.6, 0.8, 1.6, { mat: O, tono: 0.1 }); s.elip(0, 1.5, 29.9, 1.7, 0.5, 0.95, { mat: AZ, tono: -0.1 });
}
/** Del ceñidor para arriba: el torso a planos, los brazos con su brazalete, las manos, el collar y la cabeza. */
function torso(s: G, robado: number) {
  const m = { mat: CZ };
  s.masa([s.hu([0, -7.4, 28], [0, -8, 35.6], 7.1, 7.9), s.bu([0, -7.6, 42.6], [11.6, 5.7, 6.4]), s.hu([-11.6, -8.4, 46], [11.6, -8.4, 46], 3.3), s.bu([-4.8, -3.6, 43.2], [4.9, 2.5, 3.3]), s.bu([4.8, -3.6, 43.2], [4.9, 2.5, 3.3]), s.bu([0, -2.6, 33.6], [4.6, 2.5, 4.6])], { ...m, suave: 1.5, tono: 0.24 });
  s.palo([0, -0.4, 31.8], [0, -1.2, 40.4], 0.3, { ...m, tono: -0.34 }); s.elip(0, 0.1, 31.4, 0.62, 0.5, 0.8, { ...m, tono: -0.5 }); for (const q of [-1, 1]) { const c: V3[] = [[q * 0.7, -1.1, 40.3], [q * 4, -1.3, 39.7], [q * 7.6, -2.6, 40.6], [q * 9.2, -3.8, 42.8]]; for (let k = 0; k < 3; k++) s.palo(c[k], c[k + 1], 0.27, { ...m, tono: -0.3 }); s.elip(q * 5.4, -1.15, 42.6, 0.66, 0.4, 0.66, { ...m, tono: -0.26 }); }
  cenidor(s);
  for (const q of [-1, 1]) {
    s.masa([s.bu([q * 12.7, -8, 44.4], [3.9, 3.9, 3.9]), s.hu([q * 13.4, -7.6, 43], [q * 13.6, -5, 33], 3.4, 2.9), s.bu([q * 13.5, -4.2, 31.8], [3, 3.2, 2.9]), s.hu([q * 13.2, -3, 31.4], [q * 8.6, 8.4, 30.4], 2.9, 2.2)], { ...m, suave: 0.9, tono: 0.02 });
    // el brazalete del brazo y los de la muñeca
    s.palo([q * 13.5, -7.1, 39.8], [q * 13.55, -6.5, 37.6], 3.72, { mat: O }); s.palo([q * 13.5, -6.95, 39.2], [q * 13.55, -6.65, 38.2], 3.9, { mat: AZ, tono: -0.08 }); for (let k = 0; k < 3; k++) { const t = 0.74 + k * 0.09, p = (u: number): V3 => [q * (13.2 - 4.6 * u), -3 + 11.4 * u, 31.4 - u]; s.palo(p(t), p(t + 0.07), 2.62, { mat: k === 1 ? AZ : O, tono: k === 1 ? -0.08 : 0.02 }); }
    mano(s, q * 7.2, 11.6, 29.9, q);
  }
  // el collar ancho: el paño azul y cinco vueltas de cuentas que caen sobre el pecho, con sus gotas en la orilla
  { const N = 16, p = (r: number, k: number): V3 => { const R = 5 + r * 1.45, f = 0.05 + (k / N) * (Math.PI - 0.1); return [Math.cos(f) * R, -4.7 + Math.sin(f) * (4.4 + r * 0.42), 48.4 - r * 0.55 - Math.sin(f) * R * 0.62]; };
    const pa: V3[] = []; for (let k = 0; k <= N; k += 2) { const c = p(4, k); pa.push([c[0] * 0.98, c[1] - 0.25, c[2]], [c[0] * 0.98, c[1] - 2, c[2]]); } s.poli([...pa, [-6, -3.4, 49.2], [6, -3.4, 49.2]], { mat: AZ, tono: 0.02 });
    for (let r = 0; r < 5; r++) for (let k = 0; k < N; k++) s.palo(p(r, k), p(r, k + 1), r === 4 ? 0.85 : 0.62, { mat: [O, OC, O, AZ, O][r], tono: r % 2 ? 0 : 0.04 });
    for (let k = 1; k < N; k++) { const c = p(4, k); s.elip(c[0], c[1] + 0.2, c[2] - 1.2, 0.5, 0.45, 0.95, { mat: k % 2 ? AZ : OC, tono: 0.06 }); } }
  cabeza(s.sub(0, -8, 47.6), { disco: true, ojoRobado: robado });
  // lo que le hizo el tiempo: el hombro picado, la grieta que baja del cuello a la cintura y el cuervo en el cuerno
  for (const [x, y, z, w, d, al, gi, inc] of [[14.6, -5.6, 45.4, 7, 6, 7, 20, 16], [13.2, -3.4, 46.4, 4, 5, 5, -24, 24]] as number[][]) s.caja(x, y, z, w, d, al, { ...m, resta: true, giro: gi, incl: inc }); { let c: V3 = [6.6, -2.4, 46.6]; for (let k = 0; k < 8; k++) { const n: V3 = [c[0] - 0.9 + az(s, 1.1), Math.min(0.6, c[1] + 0.25), c[2] - 1.9]; s.palo(c, n, 0.24 - k * 0.015, { ...m, tono: -0.6 }); c = n; } }
}
