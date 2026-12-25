// La piedra de la Herida (25 dic 2026): las paredes de la Garganta y del Corazón de la Brasa eran un cajón negro con dos o tres rayas onduladas de arriba abajo que se leían como cables colgando, y los
// obeliscos, torres con ventanitas. Ahora es vidrio volcánico de verdad: lajas partidas a golpe, cada una con su cara y su canto, que dejan ver lo que hay detrás por las rendijas. En la Garganta se abre como
// carne (los labios hinchados, los tendones que la cosen, la sangre que cae); en el Corazón asoma la brasa por grietas que se ramifican, al blanco en el medio y rojo oscuro en el canto. Mismos ids,
// variantes y huella. Al hornear, `__obsidianaVieja` vuelve a lo de antes.
import { type Arma, type Pieza, type V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido } from '../render';
import { az } from './matas';
import { pena } from './penas';
import { SIGNOS } from './ruinas';

type V = V3; const PI = Math.PI, TAU = PI * 2, L = 80, T = 14, H = 104, F = T / 2;
const vieja = () => !!(globalThis as any).__obsidianaVieja;
/** El vidrio al partirse deja ondas como las de una piedra en el agua, cada golpe con su centro. */
const onda = (p: V) => { const u = (p[0] - p[1]) * 0.75, k = Math.floor(u / 15), c = ruido(k * 3.1, 7, 1) * 90, d = Math.hypot(u - k * 15 - 7, (p[2] - c) * 0.8); return Math.sin(d * 0.62) * 0.09 + (ruido(p[0] * 0.09, p[1] * 0.09, p[2] * 0.05) - 0.5) * 0.3; };
Object.assign(MATERIALES, {
  ob_vidrio: { rampa: ['#040406', '#0a0a10', '#13131b', '#1e1e29', '#2d2d3b', '#444456', '#6a6a80'], ruido: 0.04, escala: 0.3, brillo: 0.9, patron: onda },
  ob_junta: { rampa: ['#010101', '#040305', '#080609', '#0d0a0e'], ruido: 0.2, escala: 0.4 },
  ob_ceniza: { rampa: ['#0c0b0c', '#171516', '#242122', '#332f2f', '#454040'], ruido: 0.5, escala: 0.7 },
  ob_b0: { rampa: ['#2a0703', '#3e0b04', '#571205', '#701a07'], ruido: 0.2, escala: 0.4, emite: true },
  ob_b1: { rampa: ['#992c06', '#c4460a', '#e66812', '#f58a20'], ruido: 0.12, escala: 0.4, emite: true },
  ob_b2: { rampa: ['#f8a434', '#ffc85e', '#ffe6a0', '#fff6da'], ruido: 0.08, escala: 0.4, emite: true },
  ob_carne: { rampa: ['#1a0406', '#34090d', '#531217', '#771e22', '#993434', '#b8534d'], ruido: 0.16, escala: 0.45, brillo: 0.6 },
  ob_sangre: { rampa: ['#240204', '#46050a', '#6f0c12', '#9a161a', '#c22a2a', '#e2605a'], ruido: 0.06, escala: 0.4, brillo: 0.95 },
  ob_tendon: { rampa: ['#33110f', '#63332a', '#946251', '#bd9079', '#dcc0a4'], ruido: 0.12, escala: 0.5, brillo: 0.5 },
  ob_runa: { rampa: ['#2c1160', '#4e2596', '#7d49d0', '#b18df2', '#e0d2ff'], ruido: 0.05, escala: 0.3, emite: true },
});
const suelo = (a: Arma) => a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true });
const siembra = (a: Arma, v: string) => { for (let k = 0; k < [...v].reduce((t, c, i) => t + c.charCodeAt(0) * (i + 5), 0) % 89; k++) a.r(); };
/** Una cara: dónde queda el frente en cada x (cada laja sale distinto). */
type Cara = (x: number, z: number) => number;

/** Las lajas de lado a lado: cada una partida a distintas alturas, con el corte en diagonal y su trozo más adentro o más afuera. `libre` dice dónde no hay (la boca de la herida). */
function lajas(a: Arma, ps: Pieza[], corte: (x: number) => number, libre: (x: number, z: number) => boolean = () => false): Cara {
  const T0: { u0: number; u1: number; z0: number; z1: number; y0: number; y1: number }[] = []; let x = -L / 2;
  while (x < L / 2 - 0.6) {
    const w = L / 2 - x < 9 ? L / 2 - x : 5 + a.r() * 8.5, u0 = x, u1 = x + w, tope = Math.min(H - 5 + a.r() * 11, corte(x + w / 2)); let z = -1, inc = az(a, 0.9), sal = 0.8 + a.r() * 3.2;
    while (z < tope - 2) {
      const h = Math.min(tope - z, 17 + a.r() * 34), ult = z + h > tope - 6, z1 = ult ? tope : z + h, d0 = z < 0 ? 0 : inc * 0, dz = ult ? az(a, 4.5) : az(a, 6.5), y0 = F + sal + az(a, 0.7), y1 = F + sal + az(a, 1.9), s = 0.28 + a.r() * 0.34, b = 0.9 + a.r() * 1.3;
      if (!libre((u0 + u1) / 2, (z + z1) / 2)) {
        // (la cara, y un bisel arriba y a los lados que agarra la luz)
        const P: V[] = [[u0 + s, F - 5, z + d0], [u1 - s, F - 5, z + d0], [u0 + s, y0 - b, z + d0], [u1 - s, y1 - b, z + d0], [u0 + s + b, y0, z + d0 + b * 0.8], [u1 - s - b, y1, z + d0 + b * 0.8], [u0 + s, F - 5, z1 - dz], [u1 - s, F - 5, z1 + dz], [u0 + s, y0 - b * 1.1, z1 - dz - 0.6], [u1 - s, y1 - b * 1.1, z1 + dz - 0.6], [u0 + s + b, y0, z1 - dz - 0.6 - b * 1.5], [u1 - s - b, y1, z1 + dz - 0.6 - b * 1.5]];
        ps.push(a.poliedro(P, { mat: 'ob_vidrio', tono: az(a, 0.17) })); T0.push({ u0, u1, z0: z, z1, y0, y1 });
        // (el golpe que le sacó una lasca)
        if (a.r() < 0.4 && h > 14) { const c = u0 + w * (0.3 + a.r() * 0.4), q = z + h * (0.25 + a.r() * 0.5), r = 2 + a.r() * 2.6; ps.push(a.poliedro([[c - r, (y0 + y1) / 2 - 0.5, q], [c + r * 0.9, (y0 + y1) / 2 - 0.5, q + az(a, 2)], [c + az(a, 1), (y0 + y1) / 2 - 0.5, q - r * 2.1], [c + az(a, 0.8), (y0 + y1) / 2 + 0.9, q - r * 0.5], [c - r * 0.3, (y0 + y1) / 2 - 0.5, q + r * 0.9]], { mat: 'ob_vidrio', tono: 0.2 + a.r() * 0.16 })); }
      }
      z = z1 + 0.5; sal = Math.max(0.4, Math.min(4.6, sal + az(a, 1.7))); inc += az(a, 0.4);
    }
    x = u1;
  }
  return (X, Z) => { let y = F + 1; for (const t of T0) if (X >= t.u0 - 0.2 && X <= t.u1 + 0.2 && Z >= t.z0 - 1 && Z <= t.z1 + 1) y = Math.max(y, t.y0 + ((t.y1 - t.y0) * (X - t.u0)) / (t.u1 - t.u0)); return y; };
}
/** Una grieta que se ramifica con la brasa adentro: rojo oscuro en el canto, naranja, y al blanco en el medio donde es más ancha. */
function grieta(a: Arma, ps: Pieza[], cara: Cara, x: number, z: number, g: number, largo: number, r: number, hondo = 0) {
  let q: [number, number] = [x, z]; const n = Math.max(2, Math.round(largo / 5)); let rumbo = g;
  for (let i = 0; i < n; i++) {
    const k = 1 - i / n, l = (largo / n) * (0.6 + a.r() * 0.8), h = rumbo + az(a, 0.85), p: [number, number] = [q[0] + Math.cos(h) * l, q[1] + Math.sin(h) * l]; rumbo += (g - rumbo) * 0.4 + az(a, 0.2); if (Math.abs(p[0]) > L / 2 - 1.4 || p[1] < 1 || p[1] > H - 7) break;
    const R = r * (0.3 + 0.7 * k), y0 = cara(q[0], q[1]), y1 = cara(p[0], p[1]), seg = (m: string, rr: number, s: number, t = 0) => ps.push(a.palo([q[0], y0 + s, q[1]], [p[0], y1 + s, p[1]], rr, { mat: m, r1: rr * (0.75 + 0.2 * k), tono: t }));
    seg('ob_b0', R * 2.1 + 0.35, -R * 1.5 - 0.1, az(a, 0.12)); if (R > 0.24) seg('ob_b1', R * 1.15 + 0.12, -R * 0.55 + 0.1, az(a, 0.2)); if (R > 0.62) seg('ob_b2', R * 0.52, 0.42, -0.1 + k * 0.4);
    if (hondo < 3 && a.r() < (hondo ? 0.3 : 0.5) && i) grieta(a, ps, cara, q[0], q[1], h + (a.r() < 0.5 ? -1 : 1) * (0.55 + a.r() * 0.85), largo * k * (0.3 + a.r() * 0.35), R * 0.62, hondo + 1);
    q = p;
  }
}
/** Lo que hay detrás de las lajas: piedra ciega y, en los parches, la brasa que se ve por las rendijas. */
function fondo(a: Arma, ps: Pieza[], corte: (x: number) => number, parches: [number, number, number, number][]) {
  for (let i = 0; i < 8; i++) { const x = -35 + i * 10; ps.push(a.caja(x, -2, 0, 10.4, T - 4, Math.max(4, Math.min(H - 7, corte(x) - 5)), { mat: 'ob_junta' })); }
  for (const [x, z, w, h] of parches) if (z + h < corte(x) - 3) ps.push(a.elipsoide(x, F - 3.4, z + h / 2, w / 2, 1.8, h / 2, { mat: 'ob_b1', tono: 0.05 }), a.elipsoide(x, F - 2.6, z + h / 2, w * 0.3, 1.7, h * 0.3, { mat: 'ob_b2', tono: -0.2 }));
}
/** Cascajo de vidrio al pie. */
const esquirlas = (a: Arma, ps: Pieza[], n: number, x0: number, x1: number) => { for (let i = 0; i < n; i++) { const x = x0 + a.r() * (x1 - x0), y = F + 5 + a.r() * 6, s = 1.4 + a.r() * 2.6, g = a.r() * TAU; ps.push(a.poliedro([[x + Math.cos(g) * s * 1.6, y + Math.sin(g) * s * 1.2, -0.3], [x - Math.cos(g) * s, y - Math.sin(g) * s, -0.3], [x + Math.sin(g) * s * 0.7, y - Math.cos(g) * s * 0.7, -0.3], [x - Math.sin(g) * s * 0.5, y + Math.cos(g) * s * 0.5, -0.3], [x + az(a, 0.6), y + az(a, 0.6), s * (0.8 + a.r() * 1.3)]], { mat: 'ob_vidrio', tono: 0.1 + az(a, 0.14) })); } };

export function muroObsidiana(a: Arma, v: string): Pieza[] | null {
  if (vieja()) return null; siembra(a, v); const ps: Pieza[] = [], roto = v === 'roto', dos = v.endsWith('2'), corte = (x: number) => (roto ? H - Math.max(0, -x + 8) * 1.32 + 7 * Math.sin(x * 0.7) : 999);
  if (v.startsWith('herida')) {
    // la boca: una almendra torcida que baja, más ancha en el medio
    const cx = dos ? -13 : 5, B = dos ? [[-15, 60, 6.4, 34, 0.1], [22, 40, 4.4, 24, -0.16]] : [[cx, 54, 8.6, 41, 0.12]], den = (x: number, z: number, e = 0) => B.some(([X, Z, w, h, s]) => Math.hypot((x - X - (z - Z) * s) / (w + e), (z - Z) / (h + e)) < 1);
    fondo(a, ps, corte, []); const cara = lajas(a, ps, corte, (x, z) => den(x, z, -1.2));
    for (const [X, Z, w, h, s] of B) {
      const en = (t: number, k: number): [number, number] => { const u = Math.cos(t) * w * k * (1 + 0.16 * Math.sin(t * 5 + X)), q = Math.sin(t) * h * k; return [X + u + q * s, Z + q]; };
      ps.push(a.elipsoide(X, F - 2.2, Z, w * 1.05, 3, h * 0.97, { mat: 'ob_carne', tono: -0.34 })); for (let i = 0; i < 9; i++) { const q = -0.84 + (i / 8) * 1.68, W = w * Math.sqrt(Math.max(0.05, 1 - q * q)); ps.push(a.elipsoide(X + q * h * s + az(a, w * 0.2), F - 0.4, Z + q * h, W * 0.72, 1.7, 3 + a.r() * 3, { mat: i % 3 ? 'ob_sangre' : 'ob_carne', tono: -0.12 + az(a, 0.14) })); }
      // los labios: rollos de carne hinchada que levantan la piedra
      const n = 34; for (let i = 0; i < n; i++) { const t = (i / n) * TAU, p = en(t, 1.04 + a.r() * 0.08), q = en(((i + 1) / n) * TAU, 1.06), r = 1.9 + 1.1 * Math.abs(Math.cos(t)) + az(a, 0.35); ps.push(a.palo([p[0], F + 3.6 + az(a, 0.4), p[1]], [q[0], F + 3.6 + az(a, 0.4), q[1]], r, { mat: 'ob_carne', r1: r * 0.9, tono: 0.02 + az(a, 0.12) })); if (i % 2) { const e = en(t, 1.3 + a.r() * 0.16); ps.push(a.palo([p[0], F + 3.4, p[1]], [e[0], cara(e[0], e[1]) - 0.2, e[1]], 1.3, { mat: 'ob_carne', r1: 0.25, tono: -0.1 })); } }
      // los tendones que la cosen
      for (let i = 0, N = h > 30 ? 6 : 4; i < N; i++) { const q0 = Math.max(-0.78, Math.min(0.78, -0.7 + (i / (N - 1)) * 1.35 + az(a, 0.2))), q1 = Math.max(-0.8, Math.min(0.8, q0 + az(a, 0.36))), W = (q: number) => w * Math.sqrt(Math.max(0.1, 1 - q * q)) + 2.2, p0: V = [X + q0 * h * s - W(q0), F + 4.8, Z + q0 * h], p1: V = [X + q1 * h * s + W(q1), F + 4.8, Z + q1 * h], g = 0.45 + a.r() * 0.75, m: V = [(p0[0] + p1[0]) / 2 + az(a, 1.6), F + 2.6 + a.r() * 2, (p0[2] + p1[2]) / 2 - 0.8 - a.r() * 3];
        if (a.r() < 0.22) { ps.push(a.palo(p0, [m[0] - 1, m[1] + 1.2, m[2] - 5 - a.r() * 5], g + 0.35, { mat: 'ob_tendon', r1: 0.3, tono: az(a, 0.12) })); continue; } // (el que se reventó cuelga)
        ps.push(a.palo(p0, m, g + 0.5, { mat: 'ob_tendon', r1: g, tono: az(a, 0.12) }), a.palo(m, p1, g, { mat: 'ob_tendon', r1: g + 0.5, tono: 0.05 + az(a, 0.12) })); if (a.r() < 0.5) ps.push(a.palo(m, [m[0] + az(a, 3), m[1] - 1, m[2] + (a.r() < 0.5 ? -1 : 1) * (5 + a.r() * 5)], g * 0.8, { mat: 'ob_tendon', r1: 0.3, tono: -0.1 })); }
      // la sangre que cae desde el labio de abajo, y la que ya llegó al piso
      for (let i = 0; i < 6; i++) { const t = -PI / 2 + az(a, 0.9), p = en(t, 1.1); let x = p[0], z = p[1], y = F + 4.6; const fin = a.r() < 0.55 ? -0.5 : z * a.r() * 0.6; while (z > fin) { const Z1 = z - 3 - a.r() * 5, X1 = x + az(a, 0.9), Y1 = Math.max(cara(X1, Math.max(0, Z1)) + 0.3, F + 1); ps.push(a.palo([x, y, z], [X1, Y1, Z1], 0.85, { mat: 'ob_sangre', r1: 0.75, tono: az(a, 0.12) })); x = X1; z = Z1; y = Y1; } ps.push(a.elipsoide(x, y + 0.2, Math.max(0.6, z), 1.3, 0.9, 1.8, { mat: 'ob_sangre', tono: 0.12 })); }
      const C: V[] = []; for (let i = 0; i < 13; i++) { const t = (i / 13) * TAU, r = (w * 0.95 + 3) * (0.72 + 0.5 * ruido(Math.cos(t) * 1.3, Math.sin(t) * 1.3, X)); C.push([X - h * s + Math.cos(t) * r * 1.25, F + 6 + Math.sin(t) * r * 0.62, 0.35], [X - h * s + Math.cos(t) * r * 1.25, F + 6 + Math.sin(t) * r * 0.62, -0.3]); } ps.push(a.poliedro(C, { mat: 'ob_sangre', tono: -0.06 }));
    }
    esquirlas(a, ps, 5, -36, 36);
  } else if (v.startsWith('brasa')) {
    const P: [number, number, number, number][] = dos ? [[-24, 8, 26, 46], [6, 46, 22, 40], [28, 6, 20, 34]] : [[-12, 20, 30, 44], [24, 50, 20, 34]]; fondo(a, ps, corte, P); const cara = lajas(a, ps, corte);
    // la grieta madre sube torcida desde el pie y se ramifica; otra baja desde arriba y no llegan a tocarse
    if (dos) { grieta(a, ps, cara, -27, 2, PI * 0.42, 74, 1.7); grieta(a, ps, cara, 29, 4, PI * 0.6, 58, 1.35); grieta(a, ps, cara, 8, 92, -PI * 0.42, 40, 1.05); } else { grieta(a, ps, cara, 3, 2, PI * 0.6, 92, 1.9); grieta(a, ps, cara, 31, 88, -PI * 0.62, 52, 1.2); }
    // al pie, la escoria que se cayó encendida
    for (let i = 0; i < 6; i++) { const x = (dos ? -27 : 3) + az(a, 13), y = F + 5 + a.r() * 5, r = 1.1 + a.r() * 1.7; ps.push(a.esfera(x, y, r * 0.4, r, { mat: i % 3 ? 'ob_ceniza' : 'ob_b1', tono: az(a, 0.15) })); if (i % 3) ps.push(a.esfera(x + 0.3, y + 0.5, r * 0.4 + 0.3, r * 0.72, { mat: 'ob_b0' })); } esquirlas(a, ps, 6, -36, 36);
  } else if (v === 'runas') {
    fondo(a, ps, corte, []); const cara = lajas(a, ps, corte); let k = Math.floor(a.r() * SIGNOS.length);
    for (const [X, n, w] of [[-24, 4, 7], [2, 5, 8.5], [27, 4, 7]] as [number, number, number][]) for (let i = 0; i < n; i++, k += 5) { const zc = 84 - i * 17 + az(a, 1.4), y = Math.max(cara(X - w / 3, zc), cara(X + w / 3, zc), cara(X, zc)); for (const [x0, z0, x1, z1] of SIGNOS[k % SIGNOS.length]) { const p: V = [X + (x0 as number) * w * 0.9, y, zc + ((z0 as number) - 0.5) * 11], q: V = [X + (x1 as number) * w * 0.9, y, zc + ((z1 as number) - 0.5) * 11]; ps.push(a.palo([p[0], p[1] - 0.7, p[2]], [q[0], q[1] - 0.7, q[2]], 1.35, { mat: 'ob_junta', r1: 1.35 }), a.palo([p[0], p[1] + 0.2, p[2]], [q[0], q[1] + 0.2, q[2]], 0.62, { mat: 'ob_runa', r1: 0.62, tono: az(a, 0.25) })); } }
    esquirlas(a, ps, 5, -36, 36);
  } else {
    fondo(a, ps, corte, roto ? [[14, 14, 18, 22]] : []); const cara = lajas(a, ps, corte);
    if (roto) { grieta(a, ps, cara, 16, 60, -PI * 0.45, 44, 1.0); for (let i = 0; i < 8; i++) { const x = -36 + a.r() * 34, w = 2.6 + a.r() * 4.4; pena(a, ps, { x, y: F + 6 + a.r() * 8, z: -0.5, alto: w * (1 + a.r()), perfil: (f) => [w * (1.1 - f * 0.55), w * (0.8 - f * 0.4)], capas: 1, mat: 'ob_vidrio', n: 6, quiebre: 0.4 }); } esquirlas(a, ps, 9, -38, 6); }
    else esquirlas(a, ps, 4, -36, 36);
  }
  ps.push(suelo(a)); return ps;
}

/** El pilar de las esquinas: un manojo de prismas de obsidiana que creció solo, con la brasa apretada entre uno y otro. */
export function pilarObsidiana(a: Arma, clase: string, alto: number, grueso: number): Pieza[] | null {
  if (vieja()) return null; siembra(a, clase); const ps: Pieza[] = [], S = (grueso + 9) / 2, roto = clase === 'roto', H1 = alto + (clase === 'remate' ? 15 : 3), n = 9, g0 = a.r() * TAU;
  for (const [z0, z1, k] of roto ? [[0, alto * 0.24, 1]] : [[0, alto * 0.34, 1], [alto * 0.42, alto * 0.62, 0.9], [alto * 0.7, alto * 0.84, 0.8]]) ps.push(a.elipsoide(0, 0, (z0 + z1) / 2, S * 0.9 * k, S * 0.9 * k, (z1 - z0) / 2 + 3, { mat: 'ob_b1', tono: -0.02 }), a.elipsoide(0, 0, (z0 + z1) / 2, S * 0.94 * k, S * 0.94 * k, (z1 - z0) / 5, { mat: 'ob_b2', tono: -0.25 }));
  ps.push(a.cilindro(0, 0, 0, S * 0.5, roto ? alto * 0.4 : alto * 0.9, { mat: 'ob_junta' })); const P: [number, number, number, number][] = [[0, 0, S * 0.5, 1]]; for (let i = 0; i < n; i++) { const t = g0 + ((i + az(a, 0.16)) / n) * TAU, d = S * (0.72 + a.r() * 0.14); P.push([Math.cos(t) * d, Math.sin(t) * d, S * (0.29 + a.r() * 0.1), 0.35 + a.r() * 0.65]); }
  for (const [x, y, r, k] of P) {
    const top = roto ? alto * (0.3 + a.r() * 0.34) : H1 * (k === 1 ? 1 : 0.66 + 0.33 * k), m = 6, g = a.r() * TAU, Q: V[] = [], inc = 0.05, dx = -x * inc, dy = -y * inc; const cz = roto ? az(a, 7) : 0;
    for (let i = 0; i < m; i++) { const t = g + (i / m) * TAU, R = r * (0.88 + a.r() * 0.24); Q.push([x + Math.cos(t) * R * 1.06, y + Math.sin(t) * R * 1.06, -1], [x + dx + Math.cos(t) * R * 0.92, y + dy + Math.sin(t) * R * 0.92, top - r * (roto ? 0.2 : 1.7) + Math.cos(t) * cz]); } if (!roto) Q.push([x + dx + az(a, r * 0.3), y + dy + az(a, r * 0.3), top]);
    ps.push(a.poliedro(Q, { mat: 'ob_vidrio', tono: az(a, 0.16) }));
  }
  for (let i = 0; i < 5; i++) { const g = az(a, 1.3) + PI / 4, d = S + 3 + a.r() * 4, s = 1.6 + a.r() * 2.6; ps.push(a.poliedro([[Math.cos(g) * d - s, Math.sin(g) * d, -0.4], [Math.cos(g) * d + s, Math.sin(g) * d + s * 0.6, -0.4], [Math.cos(g) * d, Math.sin(g) * d - s, -0.4], [Math.cos(g) * d + az(a, 1), Math.sin(g) * d + az(a, 1), s * 2.2]], { mat: 'ob_vidrio', tono: 0.1 + az(a, 0.1) })); }
  ps.push(suelo(a)); return ps;
}

/** El obelisco: una aguja de vidrio volcánico con la escritura de la Herida subiéndole en espiral, encadenada al piso para que no camine. */
export function obeliscoHerida(a: Arma, v: string, latido: (i: number) => number): Pieza[] | null {
  if (vieja()) return null; siembra(a, v); const ps: Pieza[] = [], luz = v === 'apagado' ? null : v === 'verde' ? 'inf2_runa_verde' : 'ob_b1', A = 98, r = (z: number) => 8.6 * (1 - 0.52 * (z / A)), g0 = 0.42;
  // la base: tres gradas partidas y la costra que la aguja levantó al salir
  for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU + az(a, 0.2), d = 14 + a.r() * 5, w = 3 + a.r() * 3.4; pena(a, ps, { x: Math.cos(t) * d, y: Math.sin(t) * d, z: -0.5, alto: w * (0.8 + a.r() * 0.9), perfil: (f) => [w * (1.2 - f * 0.4), w * (0.9 - f * 0.3)], capas: 1, mat: i % 3 ? 'ob_vidrio' : 'ob_ceniza', n: 7, quiebre: 0.34 }); }
  const caras = 6, anillo = (z: number, k = 1): V[] => Array.from({ length: caras }, (_, i) => { const t = g0 + (i / caras) * TAU + z * 0.0055, R = r(z) * k; return [Math.cos(t) * R, Math.sin(t) * R, z] as V; });
  // la aguja, en cinco tramos que no casan del todo
  const Z = [-1, 20, 41, 60, 77, A - 9]; for (let i = 0; i < 5; i++) { const k = 1 + az(a, 0.035), B = anillo(Z[i] + 0.3, k), C = anillo(Z[i + 1], k).map((p): V => [p[0], p[1], p[2] + (i === 4 ? 0 : az(a, 1.6))]); ps.push(a.poliedro([...B, ...C, ...(i === 4 ? [[0.6, 0.2, A + 5] as V] : [])], { mat: 'ob_vidrio', tono: az(a, 0.12) })); if (i) ps.push(a.cilindro(0, 0, Z[i] - 0.6, r(Z[i]) * 0.84, 1.4, { mat: luz ?? 'ob_junta', tono: -0.3 })); }
  // la escritura: sube dando la vuelta, tallada, encendida de a una
  for (let i = 0, k = Math.floor(a.r() * SIGNOS.length); i < 17; i++, k += 3) { const z = 13 + i * 4.3, t = -0.5 + i * 0.52, c = Math.cos(t), s = Math.sin(t); if (c + s < -0.2) continue; const R = r(z) * 0.95, u: V = [-s, c, 0]; for (const [x0, z0, x1, z1] of SIGNOS[k % SIGNOS.length]) { const f = (x: number, q: number, e: number): V => [c * (R + e) + u[0] * x * 4.2, s * (R + e) + u[1] * x * 4.2, z + q * 6.4]; ps.push(a.palo(f(x0 as number, z0 as number, -0.1), f(x1 as number, z1 as number, -0.1), 0.95, { mat: 'ob_junta', r1: 0.95 })); if (luz) ps.push(a.palo(f(x0 as number, z0 as number, 0.55), f(x1 as number, z1 as number, 0.55), 0.55, { mat: luz, r1: 0.55, tono: -0.24 + latido(i) * 0.44 })); } }
  // el cráneo del que lo talló, clavado a media altura, y las cadenas
  for (const [g, l] of [[0.15, 21], [1.42, 20], [2.6, 17]] as [number, number][]) { const p: V = [Math.cos(g) * r(54), Math.sin(g) * r(54), 54], q: V = [Math.cos(g) * l, Math.sin(g) * l, 1.5], n = 13; for (let i = 0; i < n; i++) { const e = (t: number): V => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t - Math.sin(t * PI) * 9]; ps.push(a.palo(e(i / n), e((i + 0.82) / n), i % 2 ? 0.95 : 0.6, { mat: 'inf2_hierro', r1: i % 2 ? 0.95 : 0.6, tono: 0.12 })); } ps.push(a.palo([q[0], q[1], -1], [q[0] * 1.06, q[1] * 1.06, 5], 1.3, { mat: 'inf2_hierro', r1: 1.6, tono: 0.05 })); }
  ps.push(a.cilindro(0, 0, 52.6, r(53) + 1.1, 2.8, { mat: 'inf2_hierro', tono: 0.02 })); ps.push(suelo(a)); return ps;
}
