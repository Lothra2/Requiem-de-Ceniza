import { sinCuerpo } from './hitos_gente';
import type { Arma, Pieza, V3 } from '../objeto';
import { ruido, type Comp } from '../render';
import { MATERIALES } from '../materiales';
import { G, cadena } from '../kit_muerte';
import { duna, mezV } from './hitos_mayores';
import { aguja, trozo } from './glaciar';

/**
 * El gigante del Paso del Glaciar (`acto_hito|a4_gigante`), rehecho el 24 dic 2026: el de antes, pegado a la Boca del Aliento nueva, se veía como un
 * maniquí gris (hombros de bola, cara lisa). El glaciar lo agarró a medio levantarse: el pecho y la cabeza salen del hielo echados hacia adelante con la
 * boca abierta en el último grito, una mano se clava en la nieve con los dedos abiertos y la otra quedó arriba, agarrando el aire, con el brazo adentro
 * del hielo. Los que quisieron sacarlo le pusieron un grillete con su cadena, la escala, el farol y el trineo. Uno se quedó.
 * Marco A: +x a la derecha de la pantalla, +y hacia la cámara, +z arriba, en las unidades de los hitos (una persona mide 31).
 */
const TAU = Math.PI * 2, M = MATERIALES;
/** Carne muerta de frío: gris azulada, con las venas negras que se transparentan y la escarcha en todo lo que mira arriba. */
M.gl_carne = { rampa: ['#06090e', '#0f171f', '#1a2631', '#283846', '#3a4d5b', '#506572', '#6a7f8a', '#889ba2', '#abbabe', '#d2dcdd'], ruido: 0.1, escala: 0.5, brillo: 0.22, patron: (p, n) => {
  const q = ruido(p[0] * 0.045, p[1] * 0.045, p[2] * 0.045), v = Math.abs(ruido(p[0] * 0.075 + 3, p[1] * 0.075, p[2] * 0.055 + 9) - 0.5), w = Math.abs(ruido(p[0] * 0.13, p[1] * 0.13 + 5, p[2] * 0.1) - 0.5);
  const e = n[2] > 0.3 ? Math.max(0, ruido(p[0] * 0.16, p[1] * 0.16, p[2] * 0.16) - 0.36) * 1.3 * Math.min(1, (n[2] - 0.3) * 2.2) : 0;
  return (q - 0.5) * 0.34 + (ruido(p[0] * 0.55, p[1] * 0.55, p[2] * 0.55) - 0.5) * 0.16 - (v < 0.022 ? 0.17 : 0) - (w < 0.012 ? 0.09 : 0) + e;
} };
/** Los dedos, la nariz y las orejas que se le murieron primero. */
M.gl_muerto = { rampa: ['#06050a', '#100d15', '#1b1722', '#292331', '#3b3444', '#524b5a', '#6e6874', '#918d95'], ruido: 0.14, escala: 0.5, brillo: 0.3 };
/** La barba y la melena blancas, tiesas de hielo. */
M.gl_pelo = { rampa: ['#11181d', '#212c33', '#35434b', '#4d5d65', '#6a7a81', '#8b999e', '#adb8bb', '#cdd5d6', '#e8edec'], ruido: 0.12, escala: 0.4, brillo: 0.3, patron: (p) => (ruido(p[0] * 0.7, p[1] * 0.7, p[2] * 0.06) - 0.5) * 0.5 };

function farolito(g: G, x: number, y: number, z: number, k = 1) {
  const s = g.sub(x, y, z).esc(k);
  s.cil(0, 0, 5.4, 2.4, 1, { mat: 'mu_hierro', r1: 0.6 }); s.cil(0, 0, 0, 2.2, 0.8, { mat: 'mu_hierro' }); s.cil(0, 0, 0.7, 1.8, 4.4, { mat: 'luz_vela', tono: -0.05 }); s.elip(0, 0, 2.6, 1, 1, 1.6, { mat: 'fuego', tono: 0.15 });
  for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU + 0.4; s.palo([Math.cos(t) * 2.1, Math.sin(t) * 2.1, 0.3], [Math.cos(t) * 2.2, Math.sin(t) * 2.2, 5.6], 0.3, { mat: 'mu_hierro' }); }
}
/** Nieve que se juntó: bultos encimados, desparejos, que se funden y se derraman por el lado bajo. */
function nevada(A: G, x: number, y: number, z: number, rx: number, ry: number, cae = 0, n = 6) {
  const a = A.a, C: Comp[] = []; for (let i = 0; i < n; i++) { const t = (i / n) * TAU + a.r() * 0.8, d = 0.35 + a.r() * 0.45, r = 0.42 + a.r() * 0.26, X = Math.cos(t) * d * rx; C.push(A.bu([x + X, y + Math.sin(t) * d * ry, z - Math.abs(X) * 0.10 - X * cae + a.r() * 0.3], [rx * r, ry * r, 0.75 + a.r() * 0.75])); }
  C.push(A.bu([x, y, z + 0.35], [rx * 0.6, ry * 0.6, 1.15])); A.masa(C, { mat: 'gl_nieve', suave: 1.1, tono: (a.r() - 0.5) * 0.05 });
}
/** Carámbanos finos de un canto (los del glaciar son de otro tamaño: en la cara tapaban los ojos). */
function hilos(A: G, p: V3, q: V3, n: number, largo: number, r = 0.2) { const a = A.a; for (let i = 0; i < n; i++) { const m = mezV(p, q, (i + a.r()) / n), L = largo * (0.3 + 0.7 * a.r()); A.palo(m, [m[0] + (a.r() - 0.5) * 0.3, m[1] + 0.15, m[2] - L], r * (0.7 + a.r() * 0.5), { mat: 'gl_caram', r1: 0.04 }); } }
/** Una torre de hielo quebrada: caras rectas que se cierran apenas, el corte de arriba echado hacia un lado, un hombro partido y la nieve en lo alto. */
function serac(A: G, x: number, y: number, r: number, h: number, nieve = true) {
  const a = A.a, n = 5 + Math.floor(a.r() * 2), t0 = a.r() * TAU, an = a.r() * TAU, inc = 0.35 + a.r() * 0.55, lx = (a.r() - 0.5) * 0.10, ly = -0.05 - a.r() * 0.05;
  const base = Array.from({ length: n }, (_, i) => { const t = t0 + ((i + (a.r() - 0.5) * 0.5) / n) * TAU, k = 0.84 + a.r() * 0.32; return [Math.cos(t) * r * k, Math.sin(t) * r * k * 0.92] as [number, number]; });
  const alto = (q: [number, number]) => h - inc * (q[0] * Math.cos(an) + q[1] * Math.sin(an) + r * 0.4), pt = (q: [number, number], k: number, z: number): V3 => [x + q[0] * k + lx * z, y + q[1] * k + ly * z, z];
  const mid = h * (0.45 + a.r() * 0.2); A.poli([...base.map((q) => pt(q, 1.05, -3)), ...base.map((q) => pt(q, 0.97, mid))], { mat: 'gl_hielo', tono: (a.r() - 0.5) * 0.07 });
  A.poli([...base.map((q) => pt(q, 0.97, mid)), ...base.map((q) => pt(q, 0.80, Math.max(mid + 1, alto(q))))], { mat: 'gl_hielo', tono: 0.02 + (a.r() - 0.5) * 0.08 });
  // el hombro: un pedazo que se corrió y quedó más abajo
  if (a.r() < 0.75) { const t = a.r() * TAU, sx = Math.cos(t) * r * 0.62, sy = Math.abs(Math.sin(t)) * r * 0.6, q = base.map(([u, v]) => [u * 0.62 + sx, v * 0.62 + sy] as [number, number]), hh = h * (0.5 + a.r() * 0.24); A.poli([...q.map((e) => pt(e, 1.04, -3)), ...q.map((e) => pt(e, 0.94, hh - inc * 0.7 * (e[0] - sx)))], { mat: 'gl_hielo', tono: 0.05 + (a.r() - 0.5) * 0.08 }); if (nieve && a.r() < 0.55) nevada(A, x + sx + lx * hh, y + sy + ly * hh, hh - 0.3, r * 0.42, r * 0.36, inc * 0.8, 4); }
  if (nieve) { const cx = -Math.cos(an) * r * 0.12, cy = -Math.sin(an) * r * 0.12; nevada(A, x + cx + lx * h, y + cy + ly * h, alto([cx, cy]) + 0.3, r * 0.74, r * 0.66, inc * Math.cos(an) * 0.9, 6); }
}
/** Un dedo de tres huesos: de `p` sigue los tres pasos; la punta, muerta, con su uña. */
function dedo(A: G, C: Comp[], p: V3, pasos: V3[], r: number) {
  let q = p; for (let i = 0; i < pasos.length; i++) { const d = pasos[i], s: V3 = [q[0] + d[0], q[1] + d[1], q[2] + d[2]], r0 = r * (1 - i * 0.14), r1 = r * (0.88 - i * 0.16); C.push(A.hu(q, s, r0, r1), A.bu(q, [r0 * 1.12, r0 * 1.12, r0 * 1.08])); if (i === pasos.length - 1) { A.masa([A.hu(mezV(q, s, 0.45), s, r0 * 0.98, r1 * 1.02)], { mat: 'gl_muerto', suave: 0.3 }); } q = s; }
}

export function giganteHielo(a: Arma): { piezas: Pieza[]; resplandor?: { c: V3; r: number; color: string } } {
  const ps: Pieza[] = [], g = new G(a, ps), A = g.sub(-14, -14, 0, -45), PI = 'gl_carne', J = (k: number) => (a.r() - 0.5) * 2 * k;

  // ---------------------------------------------------------------- lo que cava, primero: la boca y las cuencas (así solo cavan la cabeza)
  const H = A.sub(1.2, 13.2, 47.4, 9, 13).esc(2.12); // la cabeza: baja, adelante, vuelta apenas hacia el camino
  // ---------------------------------------------------------------- el cuerpo
  const c: Comp[] = [];
  c.push(A.bu([0, -7, 15], [16, 10.5, 15]), A.bu([0, -2.4, 29], [15.6, 10.2, 11.4]));                                   // el vientre en el hielo y la caja de las costillas
  for (const s of [-1, 1]) {
    c.push(A.bu([s * 7.6, 5.6, 32.6], [8.2, 4.6, 6.2], { incl: s * 12, inclEje: 'y' }), A.bu([s * 12.6, 3.4, 35.6], [5, 4, 4.4])); // el pectoral, que se mete en el hombro
    c.push(A.hu([s * 3.6, -0.5, 45.5], [s * 17, -2, 41.4], 4.6, 5.2), A.hu([s * 1.7, 9.4, 38.8], [s * 5.6, 9.4, 46.5], 1.3, 1.7), A.hu([s * 1.4, 8.8, 39.2], [s * 14.4, 4.2, 43.4], 1.2, 1.5)); // trapecio, el tendón del cuello, la clavícula
    for (let i = 0; i < 5; i++) c.push(A.hu([s * (13.6 - i * 0.5), 1.4 + i * 0.5, 27.4 - i * 3], [s * (8.2 - i * 0.6), 7.2 - i * 0.2, 25.2 - i * 3], 1.35, 0.9)); // las costillas
    for (let i = 0; i < 3; i++) c.push(A.bu([s * 3.4, 7.2 - i * 0.5, 23.6 - i * 4.6], [3.1, 2.1, 2.2]));                  // el vientre
  }
  c.push(A.hu([0, 0.5, 38.5], [0.6, 8.4, 47], 7.2, 6.2));                                                                   // el cuello
  // ---- el brazo derecho: el hombro echado adelante, el codo afuera y la mano clavada en la nieve
  const hd: V3 = [19.6, 0.6, 38.6], cd: V3 = [28.6, 8.4, 22.4], md: V3 = [24.2, 22.6, 8.8];
  c.push(A.bu([19.2, 1.2, 39.8], [7.4, 7.6, 7.6]), A.bu([22.4, 3.4, 36], [5.6, 6.4, 7.4]), A.bu([20.4, -3.2, 37], [6.2, 5.2, 7.6]), A.hu(hd, cd, 5.8, 4.6));
  { const m = mezV(hd, cd, 0.52), e: V3 = [cd[0] - hd[0], cd[1] - hd[1], cd[2] - hd[2]]; c.push(A.bu([m[0] - 1.6, m[1] + 2.8, m[2] + 0.4], [8.2, 4.1, 4.3], { eje: e }), A.bu([m[0] + 1.8, m[1] - 2.4, m[2] - 0.6], [8.4, 3.9, 4.1], { eje: e }), A.bu(cd, [4.7, 4.6, 4.7])); }
  { const e: V3 = [md[0] - cd[0], md[1] - cd[1], md[2] - cd[2]], m = mezV(cd, md, 0.3); c.push(A.hu(cd, md, 4.9, 3.1), A.bu([m[0] + 1.9, m[1] + 0.6, m[2] + 1.4], [7.2, 3.3, 3.5], { eje: e }), A.bu([m[0] - 1.9, m[1] - 0.4, m[2] - 0.6], [6.8, 3.1, 3.3], { eje: e })); for (const k of [-1.3, 0, 1.3]) c.push(A.hu([mezV(cd, md, 0.5)[0] + k * 1.2, mezV(cd, md, 0.5)[1], mezV(cd, md, 0.5)[2] + 3], [md[0] + k, md[1] + 0.6, md[2] + 2.7], 0.75, 0.7)); }
  // ---- el izquierdo: el hombro sube, el codo se lo comió el hielo y la mano quedó arriba
  const hi: V3 = [-19.4, -2, 40.4], ci: V3 = [-30.6, -3.4, 49], mi: V3 = [-27.4, 0.6, 64.6];
  c.push(A.bu([-19, -1, 41.6], [7.4, 7.4, 7.6]), A.bu([-22.4, 1.2, 41], [6, 6, 6.4]), A.hu(hi, ci, 5.6, 4.6));
  { const e: V3 = [mi[0] - ci[0], mi[1] - ci[1], mi[2] - ci[2]], m = mezV(ci, mi, 0.32); c.push(A.bu(ci, [4.7, 4.6, 4.7]), A.hu(ci, mi, 4.8, 3.0), A.bu([m[0] - 1.9, m[1] + 0.8, m[2]], [6.8, 3.2, 3.4], { eje: e }), A.bu([m[0] + 1.8, m[1] + 0.8, m[2]], [6.6, 3.1, 3.3], { eje: e })); for (const k of [-1.1, 0.2, 1.4]) c.push(A.hu([mezV(ci, mi, 0.55)[0] + k, mezV(ci, mi, 0.55)[1] + 2.9, mezV(ci, mi, 0.55)[2]], [mi[0] + k * 0.9, mi[1] + 2.4, mi[2] + 1], 0.75, 0.65)); }
  A.masa(c, { mat: PI, suave: 1.5, tono: 0.05 });
  // las manos
  { const C: Comp[] = [A.bu([24, 25.6, 5.8], [5.2, 5.2, 2.9]), A.hu(md, [24, 25, 6], 3.2, 3)], f: [number, number, V3[]][] = [[19.8, 30, [[-1.8, 3.8, 1.0], [-1.3, 3.0, -2.6], [-0.4, 1.0, -3.0]]], [22.7, 31.2, [[-0.5, 4.4, 1.4], [-0.4, 3.4, -2.9], [0, 0.9, -3.2]]], [25.7, 31, [[0.8, 4.2, 1.2], [0.6, 3.2, -2.8], [0.2, 0.9, -3.0]]], [28.3, 29.4, [[1.9, 3.2, 0.7], [1.3, 2.4, -2.4], [0.5, 0.8, -2.6]]]];
    for (const [x, y, p] of f) { C.push(A.hu([23.9 + (x - 24) * 0.45, 25, 7.2], [x, y, 5.6], 1.25, 1.5)); dedo(A, C, [x, y, 5.4], p, 1.75); } dedo(A, C, [19.6, 24.4, 5.2], [[-3.4, 1.4, -0.4], [-2.6, 2.0, -2.0]], 1.95); A.masa(C, { mat: PI, suave: 0.9, tono: 0.08 });
    for (const [x, y] of [[19.8, 36], [22.4, 39.2], [27, 38], [32, 35], [14, 28]]) A.elip(x, y, 0.6, 3 + a.r() * 1.6, 2.4 + a.r(), 1.2, { mat: 'gl_nieve', giro: a.r() * 180 }); }
  { const C: Comp[] = [A.bu([-26.8, 1.4, 69.2], [4.5, 2.4, 5.2]), A.hu(mi, [-26.8, 1.2, 68], 3.1, 3.0), A.bu([-24.2, 2.6, 66.8], [2.3, 1.9, 3.2]), A.bu([-28.8, 2.4, 66.6], [1.9, 1.6, 3.0])], f: [number, number, V3[]][] = [[-30.9, 72.4, [[-3.0, 0.4, 5.0], [-1.0, 1.6, 4.4], [0.5, 2.4, 1.6]]], [-28.2, 74.0, [[-1.0, 0.4, 6.2], [-0.4, 1.8, 5.0], [0.2, 2.6, 1.7]]], [-25.3, 74.0, [[1.0, 0.4, 6.0], [0.6, 2.0, 4.6], [0, 2.8, 1.2]]], [-22.8, 72.2, [[2.9, 0.4, 4.6], [1.5, 1.8, 3.6], [0.1, 2.4, 1.0]]]];
    for (const [x, z, p] of f) { C.push(A.hu([-26.8 + (x + 26.8) * 0.4, 0.2, 67], [x, 0.7, z - 0.4], 1.1, 1.4)); dedo(A, C, [x, 0.9, z], p, 1.42); } dedo(A, C, [-23.2, 2.2, 66.6], [[3.6, 1.0, 2.2], [2.6, 1.6, 3.0]], 1.6); A.masa(C, { mat: PI, suave: 0.75, tono: 0.08 }); }

  // ---------------------------------------------------------------- la cabeza
  { const k: Comp[] = [H.bu([0, -0.7, 1.4], [4.1, 4.9, 4.7]), H.bu([0, 2.0, 2.9], [3.3, 2.4, 2.2]), H.bu([0, 3.1, -1.7], [2.3, 2.0, 1.35]), H.bu([0, 2.0, -7.2], [2.5, 2.2, 1.35]), H.hu([0, -1.5, -3], [0, -1.8, -7], 3.1, 3.3)];
    k.push(H.hu([0, 4.3, 1.9], [0, 5.7, -0.7], 0.62, 0.84), H.bu([0, 5.5, -0.9], [0.95, 0.85, 0.66]), H.bu([0.15, 5.1, 0.7], [0.72, 0.6, 0.5]));
    for (const s of [-1, 1]) k.push(H.hu([s * 3.3, 3.0, 2.7], [s * 0.7, 4.6, 1.75], 0.72, 0.85), H.bu([s * 2.75, 3.2, -0.55], [1.35, 1.25, 0.85]), H.bu([s * 0.85, 4.9, -1.05], [0.55, 0.6, 0.5]), H.hu([s * 3.5, 0.9, -1.2], [s * 2.4, 1.6, -6.8], 0.95, 0.95), H.bu([s * 4.2, -0.6, 0.2], [0.55, 1.15, 1.6]), H.hu([s * 1.3, 4.6, -1.9], [s * 2.5, 3.3, -4.6], 0.5, 0.45), H.hu([s * 3.6, 2.3, 2.4], [s * 3.9, 1.0, -0.4], 0.7, 0.6), H.bu([s * 1.7, 3.5, -0.35], [1.0, 0.7, 0.35]));
    for (const z of [3.5, 4.3]) k.push(H.hu([-2.2, 3.85 - (z - 3.5) * 0.45, z + 0.2], [0, 4.45 - (z - 3.5) * 0.5, z - 0.2], 0.28), H.hu([0, 4.45 - (z - 3.5) * 0.5, z - 0.2], [2.2, 3.85 - (z - 3.5) * 0.45, z + 0.2], 0.28)); // la frente arrugada
    H.masa(k, { mat: PI, suave: 0.55, tono: 0.1 }); }
  H.elip(0, 3.0, -4.5, 1.95, 2.6, 2.0, { mat: 'gl_muerto', resta: true, tono: -0.42 });                                    // la boca abierta
  for (const s of [-1, 1]) H.elip(s * 1.75, 4.1, 0.72, 1.12, 1.0, 0.72, { mat: 'gl_muerto', resta: true, tono: -0.4 });    // las cuencas
  for (const s of [-1, 1]) { H.elip(s * 1.75, 3.35, 0.7, 0.72, 0.5, 0.52, { mat: 'gl_caram', tono: 0.05 }); H.esf(s * 1.75, 3.86, 0.66, 0.27, { mat: 'dec_runa_fria', tono: 0.2 }); }
  for (let i = 0; i < 7; i++) { const x = -1.35 + i * 0.45; H.palo([x, 4.35 - Math.abs(x) * 0.35, -2.7], [x * 0.98, 4.3 - Math.abs(x) * 0.35, -3.5 - (i % 3 === 1 ? 0.35 : 0)], 0.24, { mat: 'mu_hueso', r1: 0.12, tono: 0.05 }); if (i !== 2) H.palo([x, 3.9 - Math.abs(x) * 0.4, -6.2], [x, 4.0 - Math.abs(x) * 0.4, -5.5], 0.24, { mat: 'mu_hueso', r1: 0.12, tono: -0.05 }); }
  H.elip(0, 3.0, -5.7, 1.1, 1.5, 0.45, { mat: 'gl_muerto', tono: 0.05 });                                                   // la lengua
  // la barba: el bigote que cae a los lados de la boca, los carrillos y los mechones largos, tiesos y corridos por el viento
  { const b: Comp[] = []; for (const s of [-1, 1]) { b.push(H.hu([s * 0.5, 5.0, -1.95], [s * 2.3, 4.3, -3.4], 0.62, 0.62), H.hu([s * 2.3, 4.3, -3.4], [s * 2.9, 3.9, -7.4], 0.62, 0.3)); for (let i = 0; i < 6; i++) b.push(H.hu([s * (3.7 - i * 0.12), 1.4 + i * 0.32, -2.2 - i * 0.75], [s * (3.5 - i * 0.2) + 0.9, 2.2 + i * 0.4, -6.6 - i * 1.05 - a.r()], 0.72, 0.2)); }
    for (let i = 0; i < 15; i++) { const x = -2.5 + (i / 14) * 5, l = 5.4 + a.r() * 3.8 - Math.abs(x) * 0.7; b.push(H.hu([x, 3.4 - Math.abs(x) * 0.35, -7.4], [x * 0.9 + 0.7 + J(0.3), 4.3 - Math.abs(x) * 0.3, -8.4 - l * 0.5], 0.74, 0.55), H.hu([x * 0.9 + 0.7, 4.3 - Math.abs(x) * 0.3, -8.4 - l * 0.5], [x * 0.7 + 1.9 + J(0.5), 4.6 - Math.abs(x) * 0.25, -8.2 - l], 0.52, 0.12)); }
    H.masa(b, { mat: 'gl_pelo', suave: 0.32, tono: 0.02 }); }
  // la melena: de la coronilla hacia atrás y por encima de los hombros
  { const m: Comp[] = [H.bu([0, -1.6, 3.6], [4.3, 4.8, 3.5])]; for (let i = 0; i < 24; i++) { const t = -1.75 + (i / 23) * 3.5, s = Math.sin(t), k = Math.cos(t), p0: V3 = [s * 3.6, -0.6 - k * 1.6, 5.4 - Math.abs(s) * 1.2], p1: V3 = [s * 5.1 + 0.3, -1.4 - k * 3.4, 1.6 + J(0.5)], p2: V3 = [s * (5.8 + a.r()) + 1.0, -0.6 - k * 4.4, -4.6 - a.r() * 2.4], p3: V3 = [s * (6.2 + a.r() * 1.4) + 2.2, 0.4 - k * 4.2, -9.6 - a.r() * 3.8]; m.push(H.hu(p0, p1, 0.95, 0.85), H.hu(p1, p2, 0.85, 0.6), H.hu(p2, p3, 0.6, 0.12)); } H.masa(m, { mat: 'gl_pelo', suave: 0.35 }); }
  // el aro de hierro de rey, con sus puntas quebradas
  for (let i = 0; i < 26; i++) { const p = (k: number): V3 => { const t = (k / 26) * TAU; return [Math.cos(t) * 4.35, -0.5 + Math.sin(t) * 5.0, 4.0 - Math.sin(t) * 0.5]; }; H.palo(p(i), p(i + 1), 0.52, { mat: 'mu_hierro', tono: 0.08 }); }
  for (const [t, h] of [[1.57, 3.4], [0.95, 2.6], [2.19, 1.2], [0.35, 2.3], [2.8, 2.4]]) { const x = Math.cos(t) * 4.5, y = -0.5 + Math.sin(t) * 5.15, z = 4.0 - Math.sin(t) * 0.5; H.poli([[x - 0.85, y, z], [x + 0.85, y, z], [x, y + 0.35, z], [x, y - 0.35, z], [x * 1.04 - 0.12, y * 1.04, z + h], [x * 1.04 + 0.12, y * 1.04, z + h * 0.94]], { mat: 'mu_hierro', tono: 0.12 }); }
  // la escarcha y el hielo que se le juntó
  nevada(H, -0.4, -1.4, 5.9, 3.3, 3.3, 0.04, 7); hilos(H, [-3.0, 3.9, 2.0], [-0.9, 4.9, 1.2], 4, 0.9, 0.13); hilos(H, [3.0, 3.9, 2.0], [0.9, 4.9, 1.2], 4, 0.9, 0.13); hilos(H, [-0.4, 6.1, -1.3], [0.5, 6.1, -1.3], 2, 1.1, 0.14); hilos(H, [-1.6, 5.0, -8.4], [2.6, 4.8, -9.4], 9, 5.2, 0.24);
  for (const [x, y, z, rx, ry, k] of [[-18.6, -2, 48.2, 6.6, 5.6, -0.16], [18.2, -0.4, 46.6, 6.4, 5.4, 0.2], [24.2, 3.6, 42.6, 3.2, 3.6, 0.7], [-9.4, -4, 48.6, 5.6, 3.8, 0], [9.0, -4, 48.2, 5.6, 3.8, 0], [28.4, 9.6, 26.8, 3.0, 3.6, 0.2]] as number[][]) nevada(A, x, y, z, rx, ry, k, 6);
  hilos(A, [23, 6, 31], [28.6, 9.4, 18.6], 9, 7, 0.42); hilos(A, [27.6, 12, 17.6], [24.8, 20.8, 8.4], 8, 5, 0.36); hilos(A, [-13, 9.4, 28.6], [-2, 10.4, 28], 6, 6, 0.4); hilos(A, [5, 10.4, 28], [13, 9.4, 28.6], 5, 6, 0.4); hilos(A, [-31, 2.6, 60], [-25, 3.4, 59], 6, 6, 0.36);

  // ---------------------------------------------------------------- el glaciar que lo tiene: las torres de atrás, el bloque que le comió el codo y los dientes de adelante
  for (const [x, y, r, h] of [[-35, -11, 9, 47], [-26, -18, 10, 62], [-15, -21, 10, 54], [-5, -22, 10, 66], [6, -21, 10, 58], [16, -19, 10, 49], [26, -14, 9, 36], [34, -8, 7, 24], [-31.6, -3.4, 8.4, 50.6], [-38, 0, 6.4, 30]]) serac(A, x + J(1), y + J(1), r, h + J(3));
  for (let i = 0; i < 9; i++) { const x = -33 + i * 7.4 + J(2); aguja(A, x, -25 + J(2), 20, 3 + a.r() * 1.6, 34 + a.r() * 18 - Math.abs(x) * 0.35, J(0.16), -0.14 + J(0.08)); }
  for (const [x, y, r, h] of [[-27, 6, 7.4, 34], [-19.6, 9.6, 6.6, 25], [-12, 12, 6.2, 17.5], [-4.6, 12.4, 6.4, 19.5], [3.4, 12, 6.2, 15.6], [11, 11, 6.2, 18.6], [17.4, 6, 6, 20], [-35, 9, 5.6, 20], [33.6, 2, 5.6, 15]]) serac(A, x + J(0.8), y + J(0.8), r, h + J(1.6), a.r() < 0.8);
  for (let i = 0; i < 9; i++) { const x = -31 + i * 6.2 + J(2); if (x > 14) continue; aguja(A, x, 16.5 + J(1.6), -1, 2 + a.r() * 1.2, 8 + a.r() * 8, J(0.3), 0.34 + J(0.12)); }
  for (let i = 0; i < 13; i++) { const x = -34 + a.r() * 70, y = 20 + a.r() * 12; if (Math.abs(x - 24) < 11 || Math.abs(x + 9) < 7) continue; trozo(A, x, y, 1.6 + a.r() * 2.6, 2 + a.r() * 4, 0.6); }
  // ---------------------------------------------------------------- la obra de los que quisieron sacarlo
  { const e0: V3 = [-9, 27, 0], e1: V3 = [-7, 13.4, 27]; for (const q of [-1, 1]) A.palo([e0[0] + q * 2.5, e0[1], 0], [e1[0] + q * 2.3, e1[1], e1[2]], 0.62, { mat: 'madera_vieja' }); for (let k = 1; k < 9; k++) { if (k === 5) continue; const p = mezV(e0, e1, k / 9); A.palo([p[0] - 2.6, p[1], p[2]], [p[0] + 2.6, p[1], p[2] + J(0.4)], 0.42, { mat: 'madera_vieja' }); }
    const f = mezV(e0, e1, 0.8); A.palo([f[0] - 2.3, f[1], f[2]], [f[0] - 6.4, f[1] + 2.4, f[2] + 0.8], 0.36, { mat: 'mu_hierro' }); const q = A.P(f[0] - 6.4, f[1] + 2.6, f[2] - 7); farolito(g, q[0], q[1], q[2], 1.1); }
  // el grillete de la muñeca, con su cadena tirante hasta la estaca de hierro
  { const u: V3 = [md[0] - cd[0], md[1] - cd[1], md[2] - cd[2]], l = Math.hypot(...u), p = mezV(cd, md, 0.84); A.cil(p[0], p[1], p[2], 4.5, 2.6, { mat: 'mu_hierro', eje: [u[0] / l, u[1] / l, u[2] / l], tono: 0.05 }); cadena(A, [p[0] + 3.6, p[1] + 2, p[2] - 1], [38.6, 26, 4.4], 1.6, 'mu_hierro', 0.95); A.palo([37.8, 24.8, -2], [39.6, 27.4, 7.4], 1.1, { mat: 'mu_hierro', tono: 0.05 }); A.esf(39.7, 27.5, 7.8, 1.5, { mat: 'mu_hierro', tono: 0.1 }); }
  { const s = A.sub(-21, 33, 0, 16); s.caja(0, -3, 1.6, 17, 1, 0.9, { mat: 'madera_vieja' }); s.caja(0, 3, 1.6, 17, 1, 0.9, { mat: 'madera_vieja' }); for (const x of [-6, -2, 2, 6]) s.caja(x, 0, 2.5, 1.7, 8, 0.7, { mat: 'madera_vieja', tono: J(0.08) }); trozo(s, -3.6, 0, 3.2, 6.4, 0.3, 3); trozo(s, 3.4, 0.4, 2.8, 5, 0.3, 3); s.palo([-7.6, -3.4, 4.6], [6.4, 3.6, 8.4], 0.35, { mat: 'madera_vieja', tono: 0.15 }); }
  // el que se quedó: boca abajo, la capa roja tiesa de escarcha, la capucha, las piernas abiertas y el brazo estirado hacia la cadena
  if (!sinCuerpo(A.P(7, 33.5, 0), 'gigante')) { const p = A.sub(7, 33.5, 0, 22), C: Comp[] = [p.bu([0, 0, 2.0], [6.0, 3.6, 2.4]), p.bu([-4.4, 0.2, 2.6], [3.4, 3.9, 2.6])]; for (let i = 0; i < 13; i++) { const t = (i / 12 - 0.5) * 2; C.push(p.hu([-5 + J(0.6), t * 3.0, 3.6 - Math.abs(t) * 1.6], [5.4 + J(1.2), t * 5.4, 0.6 + (i % 2) * 0.5], 0.95, 0.55)); } p.masa(C, { mat: 'gl_vela_roja', suave: 0.5, tono: -0.24 });
    for (const q of [-1, 1]) { p.masa([p.hu([4, q * 1.7, 1.6], [9.6, q * 3.6, 1.6], 1.7, 1.35), p.hu([9.6, q * 3.6, 1.6], [14.4, q * 4.6 + 1, 1.2], 1.35, 1.1)], { mat: 'mon_hr_crudo', suave: 0.6, tono: -0.12 }); p.masa([p.hu([13.2, q * 4.4 + 0.8, 1.3], [16.2, q * 4.9 + 1.2, 1.2], 1.45, 1.3), p.bu([17.4, q * 5.3 + 1.3, 1.5], [1.1, 1.5, 1.6])], { mat: 'mon_hr_piel', suave: 0.4, tono: -0.05 }); }
    p.masa([p.bu([-8.8, 0.4, 2.6], [2.8, 2.7, 2.6]), p.hu([-7, 0.2, 3], [-9.4, 0.6, 4.4], 2.2, 1.2)], { mat: 'gl_vela_roja', suave: 0.6, tono: -0.2 });
    for (const [q, fx, fy] of [[-1, -17.6, -5.8], [1, -10.6, 8.4]]) { p.masa([p.hu([-5.6, q * 3.0, 2.0], [mezV([-5.6, q * 3.0, 0], [fx, fy, 0], 0.5)[0], mezV([-5.6, q * 3.0, 0], [fx, fy, 0], 0.5)[1] + q * 1.2, 1.3], 1.35, 1.1), p.hu([mezV([-5.6, q * 3.0, 0], [fx, fy, 0], 0.5)[0], mezV([-5.6, q * 3.0, 0], [fx, fy, 0], 0.5)[1] + q * 1.2, 1.3], [fx, fy, 1.0], 1.1, 0.85)], { mat: 'mon_hr_crudo', suave: 0.5, tono: -0.08 }); p.masa([p.bu([fx - 0.9, fy, 0.9], [1.35, 1.05, 0.75]), ...[0, 1, 2, 3].map((k) => p.hu([fx - 1.6, fy - 0.8 + k * 0.52, 0.9], [fx - 3.4, fy - 1.2 + k * 0.8, 0.5], 0.36, 0.26))], { mat: 'gl_muerto', suave: 0.25, tono: 0.18 }); }
    nevada(p, 1.6, -1.6, 4.0, 3.2, 2.0, 0.06, 5); nevada(p, 13.4, 0.6, 0.7, 4.4, 3.2, 0, 6); nevada(p, -5, -6.2, 0.6, 4.2, 2.0, 0, 5); }
  duna(g, A.P(-30, 18, 0), 20, 8, 3.2, 40, 3, 'gl_nieve'); duna(g, A.P(33, 14, 0), 16, 7, 2.8, 120, 3, 'gl_nieve');
  const lz = A.P(-14, 20, 18);
  return { piezas: ps, resplandor: { c: [lz[0] * 2.4, lz[1] * 2.4, lz[2] * 2.4], r: 36, color: '#ffbe6a' } };
}
