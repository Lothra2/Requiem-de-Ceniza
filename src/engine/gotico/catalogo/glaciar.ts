// El glaciar de la Boca del Aliento (monumento_hrimgard.ts), hecho de nuevo el 24 dic 2026. Rick mandó una foto desde el teléfono parado detrás: el de antes eran columnas de caja en
// fila, a regla, con manchas blancas encima, el doble de alto que la pantalla, y tapaba todo lo que tenía detrás. Ahora:
//  - el hielo está roto en bloques irregulares (cada uno es la celda de un reparto al azar, con sus grietas de verdad entre uno y otro), con la pared de adelante en columnas quebradas,
//    nieve que se posa solo en lo que mira arriba, carámbanos en los aleros y agujas en la cresta;
//  - llena toda su huella (antes se chocaba con aire a los costados y atrás) y la altura cae hacia atrás más empinada que la vista: no esconde a nadie;
//  - la boca es una boca: un arco de hielo con dientes arriba y abajo, y adentro el portal de los jarls;
//  - el barco sale de la pared por donde el hielo se desprendió, con su dragón, sus escudos, la vela tiesa y el farol encendido;
//  - y hay gente adentro del hielo.
// Las medidas van en el marco de la avenida (v a la derecha, u hacia la cámara, 16 por celda). La huella es la de siempre: la generación del mapa no cambia.
import type { V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, llama } from '../kit_muerte';
import { pena, nevar, bola } from './penas';

type P2 = [number, number];
const TAU = Math.PI * 2, M = MATERIALES, sua = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const tan = (p: V3, n: V3) => { const h = Math.hypot(n[0], n[1]) || 1; return (-p[0] * n[1] + p[1] * n[0]) / h; };

/** El hielo viejo: el azul se hunde hacia abajo, vetas a plomo, capas de ceniza de cada invierno y grietas blancas que lo cruzan. */
M.gl_hielo = {
  rampa: ['#050c15', '#091624', '#0f2437', '#17364d', '#224c66', '#33667f', '#4f8399', '#78a3b4', '#a9c5cf', '#d8e5e9'], ruido: 0.1, escala: 0.4, brillo: 0.5,
  patron: (p, n) => {
    if (n[2] > 0.6) return 0.02 + (ruido(p[0] * 0.05, p[1] * 0.05, 1) - 0.5) * 0.34 + (Math.abs(ruido(p[0] * 0.06, p[1] * 0.06, 8) - 0.5) < 0.02 ? -0.2 : 0);
    const u = tan(p, n), nube = ruido(p[0] * 0.013, p[1] * 0.013, p[2] * 0.012) - 0.5, col = ruido(u * 0.15, p[2] * 0.011, 4) - 0.5, fino = ruido(u * 0.62, p[2] * 0.05, 9) - 0.5, capa = (p[2] + Math.sin(u * 0.021) * 7 + (ruido(p[0] * 0.018, p[1] * 0.018, 6) - 0.5) * 22) / 34, c = capa - Math.floor(capa), sucia = ruido(Math.floor(capa) * 1.7, 3, 2), q1 = (u * 0.62 + p[2]) / 118 + ruido(u * 0.012, p[2] * 0.012, 12) * 0.9, q2 = (p[2] - u * 0.9) / 164 + ruido(u * 0.014, p[2] * 0.010, 15) * 0.9, f1 = Math.abs(q1 - Math.round(q1)) * 118, f2 = Math.abs(q2 - Math.round(q2)) * 164, hay = ruido(u * 0.03, p[2] * 0.03, 21), g = Math.min(hay > 0.46 ? f1 : 99, hay < 0.52 ? f2 : 99);
    return nube * 0.44 + col * 0.40 + fino * 0.16 - (c < 0.09 ? 0.20 * sucia : c < 0.2 ? 0.07 : 0) + (g < 0.55 ? 0.22 : g < 1.7 ? 0.08 : 0) - 0.15 + Math.min(0.40, p[2] / 620);
  },
};
/** Lo hondo: donde el hielo se cavó (la boca, las cuevas). */
M.gl_hondo = { rampa: ['#02060b', '#050e18', '#091a2a', '#0e2a40', '#153e59', '#205672', '#34718b', '#5890a5'], ruido: 0.14, escala: 0.4, brillo: 0.6, patron: (p, n) => { const u = tan(p, n); return (ruido(u * 0.12, p[2] * 0.03, 4) - 0.5) * 0.4 + (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.36 - 0.12; } };
M.gl_garganta = { rampa: ['#04121c', '#08233a', '#0d3a58', '#155677', '#247a9a', '#46a4bf', '#86cfe0', '#d2f2f8'], ruido: 0.08, escala: 0.4, emite: true, patron: (p, n) => { const z = p[2], u = tan(p, n); return (ruido(p[0] * 0.04, p[1] * 0.04, p[2] * 0.05) - 0.5) * 0.34 + (ruido(u * 0.3, z * 0.04, 3) - 0.5) * 0.2 - Math.abs(z - 52) * 0.0042 - 0.06; } };
M.gl_grieta = { rampa: ['#010306', '#030810', '#06111c', '#0a1c2c', '#102a3f'], ruido: 0.2, escala: 0.3 };
/** La nieve que se posó, con las rizaduras del viento y lo que mira a la sombra en azul. */
M.gl_nieve = { rampa: ['#1e2934', '#35434f', '#51606d', '#6f7e8a', '#8d9ba5', '#a9b5bd', '#c2cbd0', '#d8dee1', '#ebeef0'], ruido: 0.07, escala: 0.4, patron: (p, n) => (ruido(p[0] * 0.022, p[1] * 0.022, 3) - 0.5) * 0.26 + Math.sin(p[0] * 0.30 - p[1] * 0.12 + ruido(p[0] * 0.04, p[1] * 0.04, 5) * 9) * 0.035 + (n[2] < 0.55 ? -0.12 : 0.13) };
/** El hielo claro donde se ve a los que quedaron adentro, y ellos. */
M.gl_ventana = { rampa: ['#0a1a28', '#12293c', '#1c3d54', '#29536c', '#3b6b84', '#54869c', '#79a4b5', '#a7c3cd'], ruido: 0.06, escala: 0.4, brillo: 0.8, patron: (p, n) => { const u = tan(p, n), g = Math.abs(ruido(u * 0.07 + p[2] * 0.03, p[2] * 0.05, 12) - 0.5); return (ruido(p[0] * 0.03, p[1] * 0.03, p[2] * 0.03) - 0.5) * 0.3 + (g < 0.016 ? 0.26 : 0) - 0.04; } };
M.gl_adentro = { rampa: ['#040b12', '#071320', '#0b1d2f', '#102a40', '#173850'], ruido: 0.2, escala: 0.5 };
M.gl_caram = { rampa: ['#26445a', '#3b6076', '#567d92', '#789bad', '#9db9c6', '#c2d5dd', '#e4edf0'], ruido: 0.06, escala: 0.6, brillo: 0.8 };
/** La vela: la tela tiesa, con la escarcha que la va borrando. */
const escarchada = (p: V3) => { const e = ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05); return (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.12) - 0.5) * 0.16 + (e > 0.56 ? (e - 0.56) * 2.1 : 0) - 0.08; };
M.gl_vela_roja = { rampa: ['#190605', '#2e0b09', '#47130e', '#611e17', '#7b3027', '#94574e', '#ad8983', '#c6bcba'], ruido: 0.1, escala: 0.5, patron: escarchada };
M.gl_vela_cruda = { rampa: ['#1d1a16', '#332e27', '#4b4439', '#645b4d', '#7d7364', '#979082', '#b1aea6', '#cbccca'], ruido: 0.1, escala: 0.5, patron: escarchada };
M.gl_roble = { rampa: ['#0a0705', '#150f0a', '#231a12', '#33261a', '#453424', '#5a4632', '#75655a', '#96918e'], ruido: 0.12, escala: 0.4, patron: (p, n) => { const u = tan(p, n), e = ruido(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06); return (ruido(u * 0.05, p[2] * 0.9, 3) - 0.5) * 0.4 + (e > 0.62 ? (e - 0.62) * 1.5 : 0) + (n[2] > 0.7 ? 0.22 : 0); } };

// ------------------------------------------------------------------ el reparto del hielo
/** Un polígono convexo recortado por el semiplano  dot(p, n) <= c. */
function corta(P: P2[], nx: number, ny: number, c: number): P2[] {
  const out: P2[] = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da <= 0) out.push(a); if (da < 0 !== db < 0 && Math.abs(da - db) > 1e-9) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out;
}
interface Bloque { v: number; u: number; P: P2[]; frente: boolean; r: number }
/** De la avenida a la grilla (celdas) y al revés. */
const celda = (v: number, u: number): P2 => [(v + u) * 0.044194, (u - v) * 0.044194];
/** Hasta dónde llega el hielo en la huella (celdas): 1 bien adentro, 0 en el canto. Adelante deja la muesca de la puerta y a la izquierda el hueco de donde se desprendió el barco. */
export const dentro = (v: number, u: number, m = 0) => { const [x, y] = celda(v, u), a = Math.max(x, y), b = Math.min(x, y); return x > -22 + m && y > -22 + m && a < (b > -9.6 ? 13.6 : 9.6) - m; };
const desprendido = (v: number, u: number) => { const [x, y] = celda(v, u); return x > -14.2 && x - y < -10.9 && y > 2.8 - Math.abs(x + 8.5) * 0.25; };
/**
 * El alto del glaciar: la pared de adelante y dos escalones más que se rompen hacia atrás, con su terraza de nieve entre uno y otro, y de ahí una ladera más empinada que la vista
 * (no esconde nada). `liso`: sin los escalones, para saber hacia dónde se inclina cada bloque.
 */
export function alto(v: number, u: number, liso = false): number {
  const [x, y] = celda(v, u), atras = Math.min(x + 22, y + 22) * 16, n = (ruido(v * 0.011 + 4, u * 0.011, 2) - 0.5) * 2, w2 = (ruido(v * 0.017, 3, 7) - 0.5) * 74 - Math.abs(v + 10) * 0.16, w3 = (ruido(v * 0.02, 9, 7) - 0.5) * 60 - Math.abs(v + 34) * 0.30;
  const e2 = u < 112 + w2 ? 1 - sua(200, 290, Math.abs(v + 6)) : 0, e3 = u < 40 + w3 ? 1 - sua(110, 200, Math.abs(v + 34)) : 0, c = 204 + (liso ? 0 : 62 * e2 + 74 * e3) - Math.max(0, Math.abs(v) - 130) * 0.40 + n * 13 + (150 - u) * 0.07; return Math.max(5, Math.min(c, 1.02 * atras - 6 + n * 15 * sua(20, 120, atras)));
}
function repartir(g: G): Bloque[] {
  const a = g.a, S: { v: number; u: number; r: number }[] = [];
  // más menudo en la pared que se ve y en la cresta, más grande en la ladera de atrás
  for (let u = -500, f = 0; u < 214; f++) { const paso = u > 40 ? 25 : u > -70 ? 33 : 44; for (let v = -410 + (f & 1 ? paso / 2 : 0); v < 410; v += paso) { const s = { v: v + (a.r() - 0.5) * paso * 0.82, u: u + (a.r() - 0.5) * paso * 0.82, r: paso }; if (!dentro(s.v, s.u, 0.5) || !dentro(s.v, s.u + 26, 0.3) || s.u > Math.min(186, 266 - Math.abs(s.v)) || desprendido(s.v, s.u)) continue; S.push(s); } u += paso * 0.88; }
  return S.map((s) => {
    let P: P2[] = [[s.v - 46, s.u - 46], [s.v + 46, s.u - 46], [s.v + 46, s.u + 46], [s.v - 46, s.u + 46]]; const libre = s.u > 40 ? 0.62 : 0.72; for (let k = 0; k < 12; k++) { const t = (k / 12) * TAU + 0.1; P = corta(P, Math.cos(t), Math.sin(t), s.v * Math.cos(t) + s.u * Math.sin(t) + s.r * libre); }
    for (const q of S) { if (q === s) continue; const dx = q.v - s.v, dy = q.u - s.u, d = Math.hypot(dx, dy); if (d > 110) continue; const w = s.r / (s.r + q.r), gap = (s.u > 60 ? 1.6 : 0.9) + a.r() * (s.u > 60 ? 1.8 : 0.8); P = corta(P, dx / d, dy / d, (s.v * dx + s.u * dy) / d + d * w - gap); if (P.length < 3) break; }
    // (nunca se sale de la huella: ahí el motor lo cortaría a regla)
    const k = 0.7071; P = corta(P, k, k, 13.4 * 16); P = corta(P, -k, k, 13.4 * 16); P = corta(P, -k, -k, 21.7 * 16); P = corta(P, k, -k, 21.7 * 16);
    const z = alto(s.v, s.u), frente = !S.some((q) => { const dx = q.v - s.v, dy = q.u - s.u; return q !== s && dy > 6 && Math.abs(dx) < dy * 0.9 && Math.hypot(dx, dy) < s.r * 1.6 && alto(q.v, q.u) > z - 26; });
    return { v: s.v, u: s.u, P, frente, r: s.r };
  }).filter((b) => b.P.length >= 3);
}
const escala = (P: P2[], v: number, u: number, k: number, d = 0): P2[] => P.map(([x, y]) => [v + (x - v) * k, u + (y - u) * k + d]);
/** Carámbanos en un canto (de p a q): más largos y juntos en el medio. */
export function aleros(g: G, p: V3, q: V3, n: number, largo: number, mat = 'gl_caram') { const a = g.a; for (let i = 0; i < n; i++) { const t = a.r(), L = largo * (0.25 + 0.75 * a.r() ** 1.6) * (0.55 + 0.45 * Math.sin(t * Math.PI)), x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, z = p[2] + (q[2] - p[2]) * t; g.palo([x, y, z + 1], [x + (a.r() - 0.5) * 0.8, y + 0.4, z - L], 0.8 + L * 0.045, { mat, r1: 0.12, tono: (a.r() - 0.5) * 0.1 }); } }

/** Una aguja de hielo quebrada: de cinco caras, inclinada, con la punta cortada en bisel. */
export function aguja(g: G, v: number, u: number, z: number, r: number, L: number, iv: number, iu: number, mat = 'gl_hielo') {
  const a = g.a, n = 5 + Math.floor(a.r() * 2), t0 = a.r() * TAU, an = (f: number, k: number): V3[] => Array.from({ length: n }, (_, i) => { const t = t0 + (i / n) * TAU; return [v + iv * f * L + Math.cos(t) * r * k, u + iu * f * L + Math.sin(t) * r * k * 0.9, z + f * L]; });
  const A = an(0, 1.08), B = an(0.46, 0.96 + a.r() * 0.08), C = an(0.8, 0.66), pv = v + iv * L + (a.r() - 0.5) * r * 0.6, pu = u + iu * L; g.poli([...A, ...B], { mat, tono: (a.r() - 0.5) * 0.06 }); g.poli([...B, ...C], { mat, tono: 0.03 + (a.r() - 0.5) * 0.06 }); g.poli([...C, [pv - r * 0.16, pu, z + L], [pv + r * 0.12, pu + 1, z + L * 0.95]], { mat, tono: 0.08 });
  if (a.r() < 0.8) g.poli([...C.map((p): V3 => [pv + (p[0] - pv) * 0.95, pu + (p[1] - pu) * 0.95 - 0.6, p[2] + (z + L - p[2]) * 0.10]), [pv, pu - 1, z + L + 1.4], [pv + r * 0.3, pu - r * 0.4, z + L * 0.93 + 2]], { mat: 'gl_nieve', tono: 0.02 });
}
/** Un trozo caído: un bloque quebrado con su nieve. */
export function trozo(g: G, v: number, u: number, s: number, h: number, nieve = 0.6, z = 0) {
  const a = g.a, n = 6, t0 = a.r() * TAU, iv = (a.r() - 0.5) * 0.5, iu = (a.r() - 0.5) * 0.4, an = (k: number, zz: number, e: number): V3[] => Array.from({ length: n }, (_, i) => { const t = t0 + (i / n) * TAU, q = k * (0.8 + a.r() * 0.34), x = Math.cos(t) * s * q, y = Math.sin(t) * s * q * 0.86; return [v + x, u + y, z + zz + (x * iv + y * iu) * e]; });
  const A = an(1, -3, 0), B = an(0.94, h * 0.62, 0.7), C = an(0.62, h, 1); g.poli([...A, ...B], { mat: 'gl_hielo', tono: 0.05 + (a.r() - 0.5) * 0.1 }); g.poli([...B, ...C], { mat: 'gl_hielo', tono: 0.10 }); if (a.r() < nieve) g.poli([...C.map((p): V3 => [v + (p[0] - v) * 1.03, u + (p[1] - u) * 1.03, p[2] - 0.6]), ...C.map((p): V3 => [v + (p[0] - v) * 0.7, u + (p[1] - u) * 0.7, p[2] + 2 + s * 0.08])], { mat: 'gl_nieve' });
}
/** Un hombre adentro del hielo: la silueta aplastada contra la cara de la ventana. */
function preso(g: G, v: number, u: number, z: number, k: number, pose: number) {
  const c: Comp[] = [], q = g.sub(v, u, z).esc(k), B = (x: number, zz: number, rx: number, rz: number, gi = 0) => { q.elip(x, 0, zz, rx, 0.9, rz, { mat: 'gl_adentro', giro: 0, incl: gi, inclEje: 'y' }); }; void c;
  B(0, 62, 4.6, 5.6); B(0, 44, 8.4, 12.5); B(0.6, 27, 6.4, 9); if (pose === 0) { B(-10, 58, 2.6, 12, 24); B(-14.5, 74, 2.2, 8, 8); B(11, 40, 2.6, 12, -26); B(-4, 10, 3.2, 14, 6); B(5.6, 12, 3.2, 13, -16); } else if (pose === 1) { B(-9.6, 56, 2.6, 11, 38); B(9.6, 57, 2.6, 11, -40); B(-16, 71, 2.2, 8, 14); B(16, 72, 2.2, 8, -12); B(-4.4, 10, 3.2, 14, 10); B(4.6, 10, 3.2, 14, -8); } else { B(9.4, 45, 2.6, 11, -14); B(-8, 42, 2.6, 11, 18); B(-3, 11, 3.2, 14); B(5, 14, 3.2, 12, -28); B(13, 40, 6.6, 7.6); }
}

/** El glaciar entero. `f` es el cuadro (para lo que late). */
export function glaciar(g: G, f: number) {
  const a = g.a, L = repartir(g);
  for (const b of L) {
    const atras = b.u < -60, pelado = a.r() < (atras ? 0.05 : b.frente ? 0.24 : 0.10), z0 = alto(b.v, b.u), z = Math.max(4, z0 + (a.r() - 0.5) * (b.frente ? 13 : 5) - (pelado && !b.frente ? 9 + a.r() * 10 : 0)), e = 8, cl = (q: number) => Math.max(-0.95, Math.min(0.95, q)), gv = cl((alto(b.v + e, b.u, true) - alto(b.v - e, b.u, true)) / (2 * e)), gu = cl((alto(b.v, b.u + e, true) - alto(b.v, b.u - e, true)) / (2 * e)), li = b.frente && !atras ? 0.13 : 0.05, iv = gv * 0.9 + (a.r() - 0.5) * li, iu = gu * 0.9 + (a.r() - 0.5) * li, zt = (x: number, y: number, k = 0) => Math.max(1, z + k + (x - b.v) * iv + (y - b.u) * iu), c = Math.min(9, 3 + z * 0.03), tono = (a.r() - 0.5) * 0.09;
    // la columna: en la pared va en dos o tres tramos que no calzan del todo, así la cara se quiebra
    const tr = b.frente ? 2 + Math.floor(a.r() * 2) : 1; let Q = escala(b.P, b.v, b.u, 1.0), q0 = -4;
    for (let k = 0; k < tr; k++) { const u1 = k === tr - 1, zz = u1 ? 0 : ((k + 1) / tr) * z * (0.86 + a.r() * 0.24), sale = b.frente ? (a.r() - 0.45) * 5 : 0, R = escala(b.P, b.v, b.u, 1 - (b.frente ? 0.02 + a.r() * 0.10 : 0), sale); g.poli([...Q.map(([x, y]): V3 => [x, y, q0]), ...R.map(([x, y]): V3 => [x, y, u1 ? Math.max(q0 + 1, zt(x, y, -c)) : zz + (a.r() - 0.5) * 10])], { mat: 'gl_hielo', tono: tono + k * 0.02 }); Q = R; q0 = u1 ? q0 : zz - 5; }
    const T = escala(Q, b.v, b.u, 0.90); g.poli([...Q.map(([x, y]): V3 => [x, y, Math.max(0, zt(x, y, -c - 0.4))]), ...T.map(([x, y]): V3 => [x, y, zt(x, y)])], { mat: 'gl_hielo', tono: tono + 0.07 });
    // la nieve: atrás lo cubre todo y pasa por encima de las grietas, adelante deja hielo pelado a la vista
    if (!pelado) { const k0 = b.frente ? 1.12 : 1.34, al = b.frente ? 5 + a.r() * 4 : 6 + a.r() * 2, N = escala(b.P, b.v, b.u, k0, b.frente ? -1.5 : 0), N2 = escala(b.P, b.v, b.u, k0 * (b.frente ? 0.70 : 0.55)); g.poli([...N.map(([x, y]): V3 => [x, y, zt(x, y, -1.4)]), ...N.map(([x, y]): V3 => [b.v + (x - b.v) * 0.93, b.u + (y - b.u) * 0.93, zt(x, y, al * (b.frente ? 0.6 : 0.3))]), ...N2.map(([x, y]): V3 => [x, y, zt(x, y, al + (a.r() - 0.5) * 1.6)])], { mat: 'gl_nieve', tono: (a.r() - 0.5) * 0.05 }); }
    if (b.frente && z > 40) for (let i = 0; i < b.P.length; i++) { const p = b.P[i], q = b.P[(i + 1) % b.P.length], nu = -(q[0] - p[0]); if (nu < 4 || a.r() < 0.25) continue; aleros(g, [p[0], p[1] + 1, zt(p[0], p[1], -1)], [q[0], q[1] + 1, zt(q[0], q[1], -1)], 2 + Math.floor(a.r() * 5), 12 + a.r() * 26); }
  }
  for (let i = 0; i < 150; i++) { const v = (a.r() - 0.5) * 560, u = i % 3 === 0 ? 118 + a.r() * 66 : -60 + a.r() * 230; if (!dentro(v, u, 3) || desprendido(v, u + 30) || u > 236 - Math.abs(v)) continue; const z = alto(v, u); if (alto(v, u + 14) < z - 14 || alto(v, u - 12) > z + 30) continue; g.elip(v, u, z + 3 + a.r() * 3, 20 + a.r() * 22, 11 + a.r() * 9, 5 + a.r() * 4, { mat: 'gl_nieve', giro: (a.r() - 0.5) * 50, tono: (a.r() - 0.5) * 0.04 }); }
  // la cresta: agujas de hielo que quedaron paradas cuando se rompió, abiertas como una corona
  for (const [v, u, r, h, iv, iu] of [[-34, -14, 21, 92, -0.03, 0.05], [-74, -4, 17, 76, -0.16, 0.06], [6, -4, 17, 68, 0.14, 0.05], [-108, -26, 15, 62, -0.24, 0.02], [40, -18, 14, 56, 0.24, 0.03], [-56, 14, 11, 44, -0.10, 0.16], [72, -36, 12, 44, 0.28, 0], [-148, 40, 13, 50, -0.14, 0.05], [120, 30, 14, 54, 0.14, 0.05], [186, 6, 11, 40, 0.18, 0.04]] as number[][]) aguja(g, v, u, alto(v, u) - 16, r, h + 12, iv, iu);
  // ------------------------------------------------ la boca: el arco cavado, con lo hondo azul, los labios y los dientes
  g.elip(0, 210, -16, 102, 74, 216, { mat: 'gl_hondo', resta: true });
  for (const s of [-1, 1]) { aguja(g, s * (s < 0 ? 112 : 128), 144, 0, s < 0 ? 21 : 30, 296 + s * -12, s * 0.02, 0.03); if (s > 0) aguja(g, 156, 106, 0, 26, 246, 0.05, 0.04); aguja(g, s * 106, 166, 0, 19, 226 + a.r() * 20, s * -0.05, 0.015); aguja(g, s * 90, 100, 150, 21, 186, s * 0.05, 0.02); }
  // el labio de arriba: la visera de hielo que quedó volando, con su nieve
  { const n = 13; let A: V3[] | null = null; for (let i = 0; i <= n; i++) { const t = Math.PI * (0.10 + 0.80 * (i / n)), R = 1 + (a.r() - 0.5) * 0.06, x = Math.cos(t) * 104 * R, zc = -16 + Math.sin(t) * 220 * R, w = 13 + a.r() * 5, B: V3[] = [[x * 0.97, 176, zc - w * 0.2], [x * 0.94, 206 + a.r() * 5, zc - w * 0.5], [x * 1.04, 209, zc + w * 0.7], [x * 1.12, 190, zc + w * 1.5], [x * 1.14, 170, zc + w * 1.3]]; if (A) g.poli([...A, ...B], { mat: 'gl_hielo', tono: 0.05 + (a.r() - 0.5) * 0.08 }); if (A && Math.sin(t) > 0.72) g.poli([...A.slice(2), ...B.slice(2), ...A.slice(2, 4).map((p): V3 => [p[0], p[1] - 2, p[2] + 5]), ...B.slice(2, 4).map((p): V3 => [p[0], p[1] - 2, p[2] + 5])], { mat: 'gl_nieve' }); A = B; } }
  for (let i = 0; i < 23; i++) { const t = Math.PI * (0.12 + 0.76 * ((i + a.r() * 0.7) / 23)), x = Math.cos(t) * 98, zc = -16 + Math.sin(t) * 211, L0 = (16 + 58 * Math.abs(Math.cos(t)) ** 1.1 + a.r() * 24) * (i % 4 === 1 ? 1.35 : 1), ha = Math.max(44, zc - L0); g.palo([x, 203, zc + 4], [x * 0.985, 204.5, ha], 3.4 + (zc - ha) * 0.050, { mat: 'gl_caram', r1: 0.2, tono: (a.r() - 0.62) * 0.30 }); if (a.r() < 0.6) g.palo([x + 4, 201, zc + 2], [x + 4, 202, zc - L0 * 0.45], 2.2, { mat: 'gl_caram', r1: 0.15 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = s * (74 + i * 6 + a.r() * 4), y = 196 + (i % 2) * 7 - i * 2.4; aguja(g, x, y, -2, 5 + a.r() * 4, 16 + i * 5 + a.r() * 16, s * -0.05, 0.05, 'gl_caram'); }
  // ------------------------------------------------ los que quedaron adentro: dos ventanas de hielo claro a la derecha y una a la izquierda
  for (const [v, uu, w, h, po, z0, gi] of [[-62, 122, 25, 78, 1, 200, 4], [8, 126, 23, 74, 0, 201, 0], [70, 118, 26, 80, 2, 198, -5], [176, 100, 30, 126, 0, 0, -45], [228, 48, 27, 112, 1, 0, -45]] as number[][]) {
    const q = g.sub(v, uu, z0, gi), J = () => (a.r() - 0.5) * 5, b = z0 ? -14 : -3; q.poli([[-w + J(), -24, b], [w + J(), -24, b], [w * 0.92 + J(), 0, b], [-w * 0.92 + J(), 0, b], [-w * 0.98 + J(), -24, h * 0.7], [w + J(), -24, h * 0.76], [w * 0.88, 0, h * 0.72], [-w * 0.92, 0, h * 0.66], [-w * 0.4, -22, h], [w * 0.3, -22, h * 1.06], [w * 0.24, -3, h * 0.98], [-w * 0.34, -3, h * 0.94]], { mat: 'gl_ventana', tono: 0.05 });
    preso(q, J(), 0.1, z0 ? 3 : 12, h / (z0 ? 92 : 104), po); q.poli([[-w * 0.5, -23, h * 0.92], [w * 0.4, -23, h * 1.0], [w * 0.34, -1, h * 0.95], [-w * 0.44, -1, h * 0.88], [-w * 0.3, -14, h + 6], [w * 0.2, -14, h * 1.06 + 5]], { mat: 'gl_nieve' }); aleros(q, [-w * 0.9, 1, h * 0.66], [w * 0.86, 1, h * 0.72], 9, 18);
  }
  // ------------------------------------------------ al pie: lo que se desprendió, y las piedras negras que el glaciar trajo empujando
  const roca = (v: number, u: number, r: number, h: number) => { const [x, y] = [(v + u) * 0.7071, (u - v) * 0.7071], S2 = pena(a, g.ps, { x: g.P(v, u, 0)[0], y: g.P(v, u, 0)[1], alto: h, perfil: bola(r, r * 0.86), capas: 4, mat: 'pn_pizarra', n: 8, quiebre: 0.3, corre: 0.15 }); nevar(a, g.ps, S2, { grueso: 2.2, caram: 0, mat: 'gl_nieve' }); void x; void y; };
  for (let i = 0; i < 74; i++) { const s = i & 1 ? 1 : -1, t = a.r(), v = s * (62 + t * 300), [bx, by] = celda(v, 0), lado = Math.min(bx, by) + 0 > -99, tope = (Math.abs(v) > 268 ? 206 : 292) - Math.abs(v), u = Math.min(tope, 236) - a.r() ** 1.5 * 26; void lado; if (!dentro(v, u, 0.9) || Math.abs(v) < 60 + Math.max(0, u - 200) * 0.9) continue; const r = 7 + a.r() * 13; if (a.r() < 0.3) roca(v, u, r * 0.95, r * (1.1 + a.r() * 0.8)); else trozo(g, v, u, r, r * (0.9 + a.r() * 1.3)); }
  for (let i = 0; i < 26; i++) { const x = i & 1 ? -21 + a.r() * 30 : -20.4 + a.r() * 1.6, y = i & 1 ? -20.4 + a.r() * 1.6 : -21 + a.r() * 30, v = (x - y) * 11.3137, u = (x + y) * 11.3137; if (!dentro(v, u, 0.9)) continue; const r = 8 + a.r() * 12; if (a.r() < 0.55) roca(v, u, r, r * (0.9 + a.r() * 0.9)); else trozo(g, v, u, r, r * (0.8 + a.r() * 0.7), 0.9); }
  for (let i = 0; i < 22; i++) { const x = -13.2 + a.r() * 11.5, y = 5.4 + a.r() ** 0.8 * 7.4, v = (x - y) * 11.3137, u = (x + y) * 11.3137; if (!dentro(v, u, 0.9) || x - y > -11.8) continue; const cerca = 1 - (y - 5) / 9, r = 9 + a.r() * 12 * (0.5 + cerca); if (a.r() < 0.2) roca(v, u, r * 0.9, r * 1.2); else trozo(g, v, u, r, r * (0.8 + a.r() * 1.2), 0.75); }
  barco(g, f);
}

// ------------------------------------------------------------------ el barco del último jarl
/** Sale de la pared por donde el hielo se desprendió: la mitad de la popa sigue adentro. `L` es el largo que se ve y el eje va hacia la izquierda de la pantalla. */
function barco(g: G, f: number) {
  const a = g.a, [v0, u0] = [(-8.7 + 1.4) * 11.3137, (-8.7 - 1.4) * 11.3137], q = g.sub(v0, u0, 92, 45, -9, 'x'), L = 172, N = 11;
  // q: x a lo ancho (positivo hacia la derecha de la pantalla), y a lo largo hacia la proa, z arriba
  const b = (t: number) => 34 * (1 - Math.max(0, t - 0.25) ** 2.1 * 1.62) ** 0.9 + 1.2, qu = (t: number) => 30 * Math.max(0, t - 0.45) ** 2 * 3.0, bo = (t: number) => 40 + 34 * Math.max(0, t - 0.3) ** 2 * 2.0;
  const punto = (t: number, k: number, s: number, e = 0): V3 => { const B = Math.max(1, b(t)), z0 = qu(t), z1 = bo(t), an = k * Math.PI * 0.5; return [s * (Math.sin(an) ** 0.72 * B + e), t * L, z0 + (1 - Math.cos(an)) ** 0.86 * (z1 - z0)]; };
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, k0 = k / 6, k1 = (k + 1.18) / 6, e = 1.3; q.poli([punto(t0, k0, s), punto(t1, k0, s), punto(t0, k1, s, e), punto(t1, k1, s, e), punto(t0, k0, s, -2), punto(t1, k0, s, -2), punto(t0, k1, s, -1), punto(t1, k1, s, -1)], { mat: 'gl_roble', tono: (k % 2 ? -0.05 : 0.03) + (a.r() - 0.5) * 0.05 }); }
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const p = punto(i / N, 1, s, 1.4), r = punto((i + 1) / N, 1, s, 1.4); q.palo([p[0], p[1], p[2] + 1], [r[0], r[1], r[2] + 1], 2.3, { mat: 'gl_roble', tono: 0.10 }); }
  // la cubierta, con la nieve que se le juntó
  for (let i = 0; i < 7; i++) { const t0 = i / N, t1 = (i + 1) / N, h = 26; q.poli([[-b(t0) * 0.9, t0 * L, h], [b(t0) * 0.9, t0 * L, h], [-b(t1) * 0.9, t1 * L, h], [b(t1) * 0.9, t1 * L, h], [-b(t0) * 0.8, t0 * L, h + 5], [b(t0) * 0.8, t0 * L, h + 5], [-b(t1) * 0.8, t1 * L, h + 5 + a.r() * 5], [b(t1) * 0.8, t1 * L, h + 6 + a.r() * 5]], { mat: 'gl_nieve' }); }
  // la roda que sube y el dragón: una sola talla, con la crin, los cuernos y los dientes
  { const cs: Comp[] = []; let p: V3 = [0, L * 0.965, qu(0.97) + 8]; const cam: V3[] = [p]; for (let i = 1; i <= 9; i++) { const t = i / 9; cam.push([0, L * 0.965 + 30 * Math.sin(t * 1.9) - t * 6, qu(0.97) + 8 + t * 92]); } for (let i = 1; i < cam.length; i++) { cs.push(q.hu(cam[i - 1], cam[i], 7.8 - i * 0.24, 7.6 - i * 0.24)); p = cam[i]; } q.masa(cs, { mat: 'gl_roble', suave: 1, tono: 0.02 });
    for (let i = 1; i < 9; i++) for (let k = 0; k < 2; k++) { const [x, y, z] = cam[i]; q.poli([[-1.6, y - 6, z - 4], [1.6, y - 6, z - 4], [-1.6, y - 6, z + 5], [1.6, y - 6, z + 5], [0, y - 15 - (i % 2) * 3, z + 6 + k * 2]], { mat: 'gl_roble', tono: 0.08 }); void x; }
    const c = q.sub(p[0], p[1] - 1, p[2], 0, 16), h: Comp[] = [c.bu([0, 0, 2], [8.6, 10, 9]), c.bu([0, 11, 3.4], [6.6, 11, 5.4]), c.bu([0, 22, 3.4], [5.4, 7, 4.2]), c.bu([0, 27, 6], [3.8, 3.4, 3])]; for (const s of [-1, 1]) h.push(c.bu([s * 5.4, 6, 8.6], [3, 6, 2.6]), c.bu([s * 3, 27.4, 7.2], [1.7, 1.8, 1.5])); c.masa(h, { mat: 'gl_roble', suave: 2.2, tono: 0.05 }); c.masa([c.bu([0, 8, -6], [5.6, 10, 2.8]), c.bu([0, 19, -7.4], [4.4, 7, 2.2])], { mat: 'gl_roble', suave: 2, tono: -0.02 });
    for (const s of [-1, 1]) { c.elip(s * 6.8, 8.4, 5.8, 1.5, 2.2, 1.7, { mat: 'mon_hr_runa', tono: 0.2 }); let r: V3 = [s * 5, -3, 9]; for (let i = 1; i <= 5; i++) { const t = i / 5, w: V3 = [s * (5 + 9 * Math.sin(t * 1.5)), -3 - 17 * t, 9 + 11 * Math.sin(t * 2.3)]; c.palo(r, w, 2.8 - i * 0.44, { mat: 'mu_hueso', r1: 2.8 - (i + 1) * 0.44, tono: -0.1 }); r = w; } for (let i = 0; i < 6; i++) { c.palo([s * (5.2 - i * 0.3), 9 + i * 3, 0], [s * (5 - i * 0.3), 9.4 + i * 3, -4.6], 0.95, { mat: 'mu_hueso', r1: 0.15 }); if (i < 5) c.palo([s * (4.6 - i * 0.3), 10.6 + i * 3, -6], [s * (4.6 - i * 0.3), 10.8 + i * 3, -2.4], 0.8, { mat: 'mu_hueso', r1: 0.12 }); } for (let i = 0; i < 4; i++) c.palo([s * 7, -2 - i * 2, 2 - i * 4], [s * 12, -9 - i * 2.4, 4 - i * 4], 1.5, { mat: 'gl_roble', r1: 0.3, tono: 0.08 }); }
    c.poli([[-5, -5, 10], [5, -5, 10], [-4.6, 8, 11], [4.6, 8, 11], [-3, 24, 8], [3, 24, 8], [-3, -3, 13.4], [3, -3, 13.4], [0, 12, 12.6]], { mat: 'gl_nieve' }); aleros(c, [-5, 6, -8], [5, 22, -9], 9, 15); aleros(q, [0, L * 1.02, qu(1) + 20], [0, L * 1.10, qu(1) + 60], 7, 18);
    // el farol que le cuelga de la boca: el que los de abajo ven de noche
    const [fx, fy, fz] = [0, 21, -10]; c.palo([0, 19, -7], [0, fy, fz - 7], 0.6, { mat: 'mu_hierro' }); const l = c.sub(fx, fy, fz - 22); l.cil(0, 0, 0, 5, 1.4, { mat: 'mu_hierro' }); l.cil(0, 0, 13, 5.4, 2, { mat: 'mu_hierro', r1: 1.4 }); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU; l.palo([Math.cos(t) * 4.7, Math.sin(t) * 4.7, 1], [Math.cos(t) * 4.7, Math.sin(t) * 4.7, 13], 0.5, { mat: 'mu_hierro' }); } for (let k = 0; k < 3; k++) llama(l, (a.r() - 0.5) * 2, (a.r() - 0.5) * 2, 2, 3, 9 + a.r() * 2, f, 4, k); }
  // los escudos de los que remaban, colgados de la borda que se ve
  for (let i = 0; i < 6; i++) { const t = 0.10 + i * 0.128, p = punto(t, 0.97, 1, 3.2), c = q.sub(p[0], p[1], p[2] - 6, 0, 82, 'y'), mt = ['mon_hr_rojo', 'mon_hr_crudo', 'mon_hr_amarillo', 'mon_hr_rojo', 'mon_hr_crudo', 'mon_hr_rojo'][i], R = 11.6; if (i === 3) continue; c.cil(0, 0, 0, R, 1.8, { mat: mt, tono: -0.08 }); for (let k = 0; k < 2; k++) { const g0 = (k * 90 + 45) * Math.PI / 180; c.poli([[0, 0, 1.9], [Math.cos(g0) * R * 0.94, Math.sin(g0) * R * 0.94, 1.9], [Math.cos(g0 + 0.78) * R * 0.94, Math.sin(g0 + 0.78) * R * 0.94, 1.9], [0, 0, 2.3], [Math.cos(g0) * R * 0.94, Math.sin(g0) * R * 0.94, 2.3], [Math.cos(g0 + 0.78) * R * 0.94, Math.sin(g0 + 0.78) * R * 0.94, 2.3]], { mat: 'gl_roble', tono: -0.1 }); } for (let k = 0; k < 14; k++) { const t0 = (k / 14) * TAU, t1 = ((k + 1) / 14) * TAU; c.palo([Math.cos(t0) * R, Math.sin(t0) * R, 1.4], [Math.cos(t1) * R, Math.sin(t1) * R, 1.4], 0.8, { mat: 'mu_hierro' }); } c.elip(0, 0, 2, 3.2, 3.2, 2.6, { mat: 'mon_hr_bronce' }); q.poli([[p[0] - 1, p[1] - 9, p[2] + 2.6], [p[0] + 2.4, p[1] - 9, p[2] + 2.6], [p[0] - 1, p[1] + 9, p[2] + 2.6], [p[0] + 2.4, p[1] + 9, p[2] + 2.6], [p[0] - 0.4, p[1] - 6, p[2] + 6.4], [p[0] + 1.4, p[1] + 6, p[2] + 6.2]], { mat: 'gl_nieve' }); }
  // dos remos que quedaron en su sitio y el mástil partido con lo que queda de la vela, tiesa de hielo
  for (const t of [0.30, 0.56]) { const p = punto(t, 0.8, 1, 0); q.palo([p[0] - 12, p[1] - 6, p[2] + 10], [p[0] + 44, p[1] + 18, p[2] - 48], 1.7, { mat: 'gl_roble' }); q.poli([[p[0] + 42, p[1] + 14, p[2] - 45], [p[0] + 43, p[1] + 21, p[2] - 45], [p[0] + 60, p[1] + 21, p[2] - 67], [p[0] + 61, p[1] + 28, p[2] - 67], [p[0] + 43, p[1] + 14.4, p[2] - 46.6], [p[0] + 60.6, p[1] + 28, p[2] - 68]], { mat: 'gl_roble', tono: 0.06 }); aleros(q, [p[0] + 4, p[1] + 1, p[2] - 6], [p[0] + 40, p[1] + 16, p[2] - 43], 7, 13); }
  { const c = q.sub(0, L * 0.46, 26, 0, 0); c.palo([0, 0, 0], [-4, -8, 96], 4.8, { mat: 'gl_roble', r1: 3.8 }); c.palo([-4, -8, 94], [-1, -7, 108], 3.4, { mat: 'gl_roble', r1: 0.8 }); c.palo([-54, -4, 88], [50, -10, 76], 2.6, { mat: 'gl_roble' });
    for (let i = 0; i < 7; i++) { const x0 = -50 + i * 14, zt = 86 - i * 1.6, hs = [60, 46, 66, 28, 52, 38, 20][i]; let A: V3[] | null = null; for (let k = 0; k <= 4; k++) { const t = k / 4, y = -4 - i * 0.8 + Math.sin(t * 2.6) * 11 + Math.sin(i * 1.3 + t * 3) * 1.6, ro = k === 4 ? (a.r() - 0.5) * 8 : 0, B: V3[] = [[x0 + t * 1.4, y, zt - t * hs + ro], [x0 + 14.2 - t * (k === 4 ? 6 : 1), y + 0.8, zt - 1.6 - t * hs - ro], [x0 + t * 1.4, y - 1, zt - t * hs + ro], [x0 + 14.2 - t * (k === 4 ? 6 : 1), y - 0.2, zt - 1.6 - t * hs - ro]]; if (A) c.poli([...A, ...B], { mat: i % 2 ? 'gl_vela_cruda' : 'gl_vela_roja', tono: (a.r() - 0.5) * 0.06 - t * 0.05 }); A = B; } aleros(c, [x0 + 1, 7 - i * 0.6, zt - hs + 1], [x0 + 12, 7 - i * 0.6, zt - hs - 1], 4, 15); }
    for (const s of [-1, 1]) c.palo([-4, -8, 95], [s * 26, 44 * (s > 0 ? 1 : 0.8), 4], 0.55, { mat: 'mu_hierro' }); c.poli([[-54, -6, 90], [48, -12, 78], [-54, -2, 90], [48, -8, 78], [-50, -5, 93.5], [40, -10.6, 83]], { mat: 'gl_nieve' }); }
  // el hielo que todavía lo agarra por la popa
  for (let i = 0; i < 9; i++) { const s = i & 1 ? 1 : -1, x = s * (26 + a.r() * 16), y = -6 + a.r() * 30; const p = q.P(x, y, -20 + a.r() * 20), w = g; void w; const loc = q.sub(x, y, -34 + a.r() * 14, a.r() * 60); loc.poli([[-12, -9, 0], [11, -10, 0], [12, 9, 0], [-10, 10, 0], [-9, -8, 34 + a.r() * 22], [8, -7, 30 + a.r() * 26], [7, 7, 24 + a.r() * 20], [-6, 7, 30 + a.r() * 12]], { mat: 'gl_hielo', tono: 0.06 }); void p; }
}

// ------------------------------------------------------------------ el portal de los jarls, adentro de la boca
/** Dos piedras paradas y una echada, talladas con las sierpes que se muerden la cola, los portones vencidos y el frío que sale de lo hondo. */
export function portal(g: G, f: number) {
  const a = g.a, p = 0.5 + 0.5 * Math.sin((f / 4) * TAU), UF = 184, J = (k: number) => (a.r() - 0.5) * 2 * k, GR = 'mon_hr_talla', CL = 'mon_hr_claro', RU = 'mon_hr_runa';
  // lo hondo: la garganta del glaciar, costilla tras costilla de hielo, con el resplandor frío al final
  g.poli([[-46, UF - 78, -2], [46, UF - 78, -2], [-46, UF - 78, 138], [46, UF - 78, 138], [-46, UF - 80, -2], [46, UF - 80, 138]], { mat: 'gl_garganta', tono: 0.34 + p * 0.06 });
  for (let k = 0; k < 5; k++) { const y = UF - 26 - k * 10, w0 = 46 - k * 2.4, n = 11; let A: V3[] | null = null; for (let i = 0; i <= n; i++) { const t = Math.PI * (i / n), q = 1 + J(0.05), cx = Math.cos(t) * w0 * q, cz = 40 + Math.sin(t) * (92 - k * 6) * q - (i === 0 || i === n ? 42 : 0), e = 6 + k * 1.6 + a.r() * 5, B: V3[] = [[cx, y, cz], [cx * (1 - e / w0), y, cz - (cz > 44 ? e * 0.8 : 0)], [cx, y - 10, cz], [cx * (1 - e / w0), y - 10, cz - (cz > 44 ? e * 0.8 : 0)]]; if (A) g.poli([...A, ...B], { mat: 'gl_garganta', tono: -0.10 + k * 0.075 + J(0.05) }); A = B; } }
  for (let i = 0; i < 5; i++) g.poli([[-46 + i, UF - 34 + i * 7, -2], [46 - i, UF - 34 + i * 7, -2], [-46 + i, UF - 26 + i * 7, -2], [46 - i, UF - 26 + i * 7, -2], [-45 + i, UF - 34 + i * 7, 11 - i * 2.2], [45 - i, UF - 34 + i * 7, 11 - i * 2.2], [-45 + i, UF - 27 + i * 7, 10.4 - i * 2.2], [45 - i, UF - 27 + i * 7, 10.4 - i * 2.2]], { mat: 'gl_hielo', tono: 0.04 - i * 0.02 });
  // las dos jambas: monolitos sin escuadrar, más anchos abajo
  for (const s of [-1, 1]) {
    const x0 = 42, x1 = 75, pt = (x: number, y: number, z: number, k = 1.8): V3 => [s * x + J(k), y + J(k), z + J(k)];
    g.poli([pt(x0, UF - 16, -3), pt(x1 + 4, UF - 16, -3), pt(x0, UF + 6, -3), pt(x1 + 3, UF + 5, -3), pt(x0 - 1, UF - 16, 70), pt(x1 + 1, UF - 16, 72), pt(x0 - 1, UF + 5, 70), pt(x1, UF + 4, 68), pt(x0 + 1, UF - 15, 129), pt(x1 - 4, UF - 15, 129), pt(x0 + 2, UF + 3, 129), pt(x1 - 5, UF + 2, 129)], { mat: GR, tono: -0.04 });
    g.poli([[s * 70, UF - 10, 112], [s * 82, UF - 10, 104], [s * 70, UF + 1, 112], [s * 80, UF, 104], [s * 70, UF - 10, 128], [s * 70, UF, 128]], { mat: GR, tono: -0.08 });
    // la sierpe de cada lado: sube en ese, da la vuelta sobre sí misma y muerde
    const cu = (t: number): V3 => [s * (58.5 + Math.sin(t * 13.2) * 8.4 * (1 - t * 0.25)), UF + 6.4 + Math.sin(t * 26.4) * 1.1, 6 + t * 118]; let q = cu(0); const n = 46; for (let i = 1; i <= n; i++) { const w = cu(i / n), r = 2.2 + 2.0 * Math.sin(Math.min(1, i / n * 1.12) * Math.PI) ** 0.5; g.palo(q, w, r, { mat: CL, tono: (i % 3 === 0 ? -0.10 : 0.05) }); q = w; }
    const cu2 = (t: number): V3 => [s * (58.5 - Math.sin(t * 13.2) * 8.4 * (1 - t * 0.25)), UF + 5.2, 10 + t * 108]; q = cu2(0); for (let i = 1; i <= 40; i++) { const w = cu2(i / 40); g.palo(q, w, 1.5, { mat: CL, tono: -0.12 }); q = w; }
    const h = g.sub(s * 56, UF + 7, 122, 0); h.masa([h.bu([0, 0, 0], [5.4, 3.4, 5.6]), h.bu([s * -6, 0.4, 2], [6, 2.8, 3.4])], { mat: CL, suave: 1.6, tono: 0.08 }); h.elip(s * -2.4, 3, 3, 1.3, 0.8, 1.3, { mat: RU, tono: 0.2 });
    // las runas por el canto de adentro: palotes que laten
    for (let k = 0; k < 9; k++) { const z = 14 + k * 12.4, x = s * 45.6, d = [[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 1, 0], [1, 1, 0, 1], [0, 0, 1, 1]][(k * 3 + (s > 0 ? 2 : 0)) % 5]; g.palo([x, UF + 6.6, z], [x, UF + 6.8, z + 7.6], 0.62, { mat: RU, tono: -0.02 + p * 0.14 }); if (d[0]) g.palo([x, UF + 6.7, z + 7.2], [x + 2.6, UF + 6.7, z + 5], 0.55, { mat: RU, tono: p * 0.14 }); if (d[1]) g.palo([x, UF + 6.7, z + 4.6], [x - 2.6, UF + 6.7, z + 6.8], 0.55, { mat: RU, tono: p * 0.14 }); if (d[2]) g.palo([x, UF + 6.7, z + 2], [x + 2.6, UF + 6.7, z + 4], 0.55, { mat: RU, tono: p * 0.14 }); if (d[3]) g.palo([x - 2.4, UF + 6.7, z + 0.6], [x + 2.4, UF + 6.7, z + 3.4], 0.55, { mat: RU, tono: p * 0.14 }); }
    // el portón, vencido hacia adentro, con sus fajas de hierro
    const c = g.sub(s * 41, UF - 8, 0, s * 58); for (let k = 0; k < 4; k++) c.poli([[-s * (1 + k * 9), -2.6, 3], [-s * (9.4 + k * 9), -2.6, 3 + J(1)], [-s * (1 + k * 9), 2.6, 3], [-s * (9.4 + k * 9), 2.6, 3 + J(1)], [-s * (1 + k * 9), -2.6, 118 - k * 5 + J(3)], [-s * (9.4 + k * 9), -2.6, 113 - k * 5 + J(3)], [-s * (1 + k * 9), 2.6, 118 - k * 5], [-s * (9.4 + k * 9), 2.6, 113 - k * 5]], { mat: 'gl_roble', tono: (k % 2) * 0.06 - 0.04 }); for (const z of [22, 58, 92]) { c.caja(-s * 18.6, 3, z, 37, 1.6, 5, { mat: 'mu_hierro' }); for (let k = 0; k < 4; k++) c.elip(-s * (4 + k * 9.6), 4.2, z + 2.5, 1.2, 0.9, 1.2, { mat: 'mon_hr_bronce' }); }
    // la tea de hierro de cada lado
    g.palo([s * 86, UF - 8, 92], [s * 84, UF + 9, 100], 1.4, { mat: 'mu_hierro' }); g.cil(s * 84, UF + 10, 98, 2.6, 6, { mat: 'mu_hierro', r1: 4.8 }); for (let k = 0; k < 3; k++) llama(g, s * 84 + J(1.6), UF + 10 + J(1.6), 104, 3.2, 14 + a.r() * 4, f, 4, k + 10);
  }
  // el dintel echado encima, con su nieve, y el escudo del jarl con las dos hachas
  g.poli([[-88 + J(3), UF - 18, 126], [88 + J(3), UF - 18, 127], [-86 + J(3), UF + 9, 126], [87 + J(3), UF + 9, 127], [-84 + J(3), UF - 17, 153 + J(2)], [80 + J(3), UF - 17, 156 + J(2)], [-81 + J(3), UF + 6, 152], [78 + J(3), UF + 6, 155], [-20, UF + 7.6, 158], [26, UF + 7.4, 159], [-10, UF - 17, 160]], { mat: GR, tono: 0.0 });
  for (let i = 0; i < 9; i++) { const x = -76 + i * 18, w = 9 + a.r() * 6; g.poli([[x - w, UF - 14, 153], [x + w, UF - 14, 153], [x - w, UF + 9 + J(2), 152], [x + w, UF + 9 + J(2), 152], [x - w * 0.6, UF - 8, 160 + a.r() * 4], [x + w * 0.6, UF - 8, 160 + a.r() * 4], [x, UF + 5, 160 + a.r() * 2]], { mat: 'gl_nieve' }); } aleros(g, [-84, UF + 9, 128], [-30, UF + 9, 128], 12, 24); aleros(g, [30, UF + 9, 128], [84, UF + 9, 128], 12, 24);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { let q: V3 | null = null; for (let i = 0; i <= 18; i++) { const t = i / 18, w: V3 = [s * (24 + t * 50), UF + 10, 140 + Math.sin(t * 9.4 + k * Math.PI) * 7 * (1 - t * 0.3)]; if (q) g.palo(q, w, k ? 1.4 : 2.2, { mat: CL, tono: k ? -0.12 : (i % 3 === 0 ? -0.08 : 0.05) }); q = w; } }
  { const c = g.sub(0, UF + 11, 144, 0, 90, 'x'); for (const s of [-1, 1]) { g.palo([s * 27, UF + 12, 118], [-s * 21, UF + 14, 168], 1.9, { mat: 'gl_roble', r1: 1.6 }); const h = g.sub(-s * 20, UF + 14, 165); h.poli([[-s * 1, -1.6, 5], [-s * 1, 1.6, 5], [-s * 2, -1.6, -5], [-s * 2, 1.6, -5], [-s * 13, -0.5, 10], [-s * 13, 0.5, 10], [-s * 15, -0.5, -3], [-s * 14, 0.5, -11]], { mat: 'mu_hierro', tono: 0.12 }); } c.cil(0, 0, -2, 17, 4, { mat: 'gl_roble', tono: 0.05 }); for (let k = 0; k < 18; k++) { const t0 = (k / 18) * TAU, t1 = ((k + 1) / 18) * TAU; g.palo([Math.cos(t0) * 17, UF + 14, 144 + Math.sin(t0) * 17], [Math.cos(t1) * 17, UF + 14, 144 + Math.sin(t1) * 17], 1.5, { mat: 'mu_hierro', tono: 0.06 }); } for (let k = 0; k < 6; k++) { const t = (k / 6) * TAU; g.palo([Math.cos(t) * 5, UF + 14.6, 144 + Math.sin(t) * 5], [Math.cos(t) * 16, UF + 14, 144 + Math.sin(t) * 16], 1.1, { mat: 'mon_hr_bronce', tono: 0.04 }); } g.elip(0, UF + 14, 144, 5.6, 4.4, 5.6, { mat: 'mon_hr_bronce', tono: 0.06 }); }
}
