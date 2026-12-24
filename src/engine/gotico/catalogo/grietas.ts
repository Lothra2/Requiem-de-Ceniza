// Las grietas al rojo del acto 5 (24 dic 2026). Las de antes eran dos labios redondos con una franja naranja pareja en el medio: un pan con salsa.
// Acá el piso se rompió: losas de basalto partidas a los lados, levantadas hacia afuera, el corte que baja con su cara encendida y al fondo la lava,
// más viva en el medio y muriendo en las puntas, con hebras finas que se abren. `inf2_grieta` (la que se ve por todo el Río de Lava) y `trampa_grieta`.
import type { Arma, Pieza, V3 } from '../objeto';
import './puentes_lava'; // (los materiales `lv_`)
import { MATERIALES } from '../materiales';
import { jit } from '../actos45';

const M = MATERIALES as any, TAU = Math.PI * 2;
M.lv_hondo = { rampa: ['#2a0602', '#3f0a03', '#5c1105', '#7d1a07', '#a0270a', '#c23a0e'], ruido: 0.3, escala: 0.4, emite: true };
M.lv_basalto = { rampa: ['#070607', '#0e0c0c', '#171514', '#221e1d', '#2f2a28', '#3e3734', '#4e4642'], ruido: 0.55, escala: 0.35, patron: M.lv_losa.patron };
M.lv_humo = { rampa: ['#141010', '#221b1a', '#332926', '#463833', '#5a4841'], ruido: 0.6, escala: 0.25 };
export const grietaVieja = () => !!(globalThis as any).__grietaVieja;

/** Una rajadura a lo largo de `pts`, de medio ancho `w` al medio: el fondo, la cara de atrás que baja, las losas rotas y el cascajo. `calor` 0 a 1; `f` 0 a 1 el latido. */
function rajar(a: Arma, ps: Pieza[], pts: [number, number][], w: number, calor: number, f: number, o: { losas?: number; alza?: number; punta?: boolean } = {}) {
  const n = pts.length - 1, an = (i: number) => { const u = i / n; return w * (o.punta ? 1 - u * 0.86 : Math.max(0.1, Math.sin(Math.min(1, u * 1.04 + 0.03) * Math.PI) ** 0.6)) * (0.78 + 0.3 * Math.sin(i * 2.3 + pts[0][0])); };
  const N = pts.map((_, i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / L, (q[0] - p[0]) / L]; }), A = pts.map((_, i) => an(i)), lado = (i: number, s: number, k: number): [number, number] => [pts[i][0] + N[i][0] * A[i] * s * k, pts[i][1] + N[i][1] * A[i] * s * k];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, viva = o.punta ? 1 - u * 0.8 : Math.sin(u * Math.PI), la = Math.sin((f + i / 6) * TAU) * 0.07, faja = (k0: number, k1: number, z: number, mat: string, tono: number) => { const q = [lado(i, 1, k0), lado(i, 1, k1), lado(i + 1, 1, k0), lado(i + 1, 1, k1)]; ps.push(a.poliedro(q.flatMap(([x, y]) => [[x, y, 0.02], [x, y, z]] as V3[]), { mat, tono })); };
    // de afuera hacia adentro: el borde quemado, la cara al rojo oscuro y el hilo vivo
    faja(-1.35, 1.35, 0.10, 'lv_hondo', -0.42 + calor * viva * 0.20); faja(-0.86, 0.86, 0.16, 'lv_junta', -0.52 + calor * (viva * 0.44 + la)); if (calor * viva > 0.35) faja(-0.40, 0.40, 0.22, 'lv_junta', -0.14 + calor * (viva * 0.34 + la * 1.4) - 0.1);
  }
  // las losas: a cada lado, desparejas, más altas contra la rajadura y cayendo hacia afuera
  const m = o.losas ?? Math.round(n * 1.5); for (const s of [-1, 1]) for (let k = 0; k < m; k++) {
    const u = (k + 0.5 + jit(a, 0.3)) / m, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, cx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, cy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, nx = N[i][0] * s, ny = N[i][1] * s, w0 = A[i] * (1 - t) + A[i + 1] * t, tx = -ny, ty = nx, la = 2.2 + a.r() * 2.6, fo = 2.2 + a.r() * 3.4, h = (0.7 + a.r() * 1.5) * (0.5 + 0.5 * Math.sin(u * Math.PI)) * (1 + (o.alza ?? 0)), d0 = w0 * 1.06 + 0.35 + a.r() * 0.5;
    if (a.r() < 0.12) continue; const P = (d: number, l: number, z: number): V3 => [cx + nx * d + tx * l, cy + ny * d + ty * l, z], c = [jit(a, 0.7), jit(a, 0.7), jit(a, 1.2), jit(a, 1.2), jit(a, 1.4)];
    ps.push(a.poliedro([P(d0 + c[0] * 0.5, -la, 0), P(d0 + c[1] * 0.5, la, 0), P(d0 + fo, -la * 0.7 + c[2], 0), P(d0 + fo * 0.9, la * 0.8 + c[3], 0), P(d0 + fo * 1.3, c[4], 0), P(d0 + c[0] * 0.5, -la * 0.94, h), P(d0 + c[1] * 0.5, la * 0.94, h * (0.8 + a.r() * 0.3)), P(d0 + fo * 0.9, -la * 0.6 + c[2], h * 0.35), P(d0 + fo * 0.85, la * 0.7 + c[3], h * 0.3)], { mat: 'lv_basalto', tono: 0.02 + jit(a, 0.09) }));
    // el canto que da a la lava, encendido
    if (calor > 0.3 && Math.sin(u * Math.PI) > 0.3) ps.push(a.poliedro([P(d0 - 0.25, -la * 0.86, 0), P(d0 - 0.25, la * 0.86, 0), P(d0 + 0.15 + c[0] * 0.5, -la * 0.86, h * 0.72), P(d0 + 0.15 + c[1] * 0.5, la * 0.86, h * 0.6), P(d0 + 0.4, 0, 0)], { mat: 'lv_sillar_rojo', tono: -0.14 + calor * 0.2 }));
  }
}
/** Una línea quebrada desde `p` hacia `ang`. */
function quebrada(a: Arma, p: [number, number], ang: number, largo: number, n: number, giro = 0.5): [number, number][] { const r: [number, number][] = [p]; let t = ang; for (let i = 0; i < n; i++) { const g = t + (i % 2 ? 1 : -1) * (0.2 + a.r() * giro); r.push([r[i][0] + (Math.cos(g) * largo) / n, r[i][1] + (Math.sin(g) * largo) / n]); t = ang + jit(a, 0.25); } return r; }
const cascajo = (a: Arma, ps: Pieza[], rx: number, ry: number, n: number) => { for (let i = 0; i < n; i++) { const g = a.r() * TAU, d = 0.35 + Math.sqrt(a.r()) * 0.7; ps.push(a.elipsoide(Math.cos(g) * rx * d, Math.sin(g) * ry * d, 0.2, 0.5 + a.r() * 1.2, 0.4 + a.r() * 0.9, 0.3 + a.r() * 0.7, { mat: 'lv_basalto', tono: jit(a, 0.1), giro: a.r() * 180 })); } };

export function grietaViva(a: Arma, v: string, cuadro: number): Pieza[] {
  const ps: Pieza[] = [], f = (cuadro % 8) / 8;
  if (v === 'estrella') for (let k = 0; k < 5; k++) { const g = (k / 5) * TAU + 0.3 + jit(a, 0.25), L = 22 + a.r() * 11; rajar(a, ps, quebrada(a, [Math.cos(g) * 1.2, Math.sin(g) * 1.2], g, L, 6), 2.7, 1, f + k * 0.2, { punta: true, losas: 7 }); }
  else {
    const w = v === 'abierta' ? 5.6 : 2.7, main = quebrada(a, [-37, jit(a, 3)], jit(a, 0.16), 76, 12, 0.42); rajar(a, ps, main, w, 1, f, { losas: v === 'abierta' ? 13 : 16, alza: v === 'abierta' ? 0.5 : 0 });
    const nr = v === 'ramificada' ? 5 : v === 'abierta' ? 2 : 3; for (let k = 0; k < nr; k++) { const i = 2 + Math.floor(((k + 0.5) / nr) * 8), s = k % 2 ? 1 : -1; rajar(a, ps, quebrada(a, main[i], s * (0.75 + a.r() * 0.5), (v === 'ramificada' ? 17 : 10) + a.r() * 7, 4), v === 'ramificada' ? 1.7 : 1.1, 0.75, f + k * 0.3, { punta: true, losas: 4 }); }
  }
  cascajo(a, ps, 38, v === 'estrella' ? 30 : 15, 16);
  // las chispas que suben de lo hondo
  for (let i = 0; i < 5; i++) { const u = (f + i * 0.2 + a.r() * 0.1) % 1, x = jit(a, v === 'estrella' ? 9 : 26), y = jit(a, 3); ps.push(a.esfera(x + u * 3, y - u * 2, 1.5 + u * 22, 0.55 * (1 - u * 0.5), { mat: 'fuego', tono: 0.2 - u * 0.35 })); }
  return ps;
}

/** La grieta que respira: 0 quieta (apenas un hilo en lo oscuro), 1 el aviso (se abre, las losas se levantan y se enciende), 2 la erupción. */
export function grietaTrampa(a: Arma, fase: number): Pieza[] {
  const ps: Pieza[] = [], calor = [0.42, 0.95, 1.15][fase], w = [1.5, 2.5, 3.5][fase], alza = [0, 0.9, 1.7][fase];
  for (let k = 0; k < 4; k++) { const g = (k / 4) * TAU + 0.5 + jit(a, 0.35), L = 9.5 + a.r() * 4; rajar(a, ps, quebrada(a, [0, 0], g, L, 5), w, calor, k * 0.25, { punta: true, losas: 4, alza }); }
  cascajo(a, ps, 14, 13, 9);
  if (fase === 2) {
    // lo que escupe: las gotas que caen alrededor (el chorro es fuego vivo: `pilar_infernal` en actualizarTrampas)
    for (let i = 0; i < 13; i++) { const g = a.r() * TAU, u = a.r(), d = 3 + u * 11, z = 3 + Math.sin(u * Math.PI) * 17 + 6 * (1 - u); ps.push(a.elipsoide(Math.cos(g) * d, Math.sin(g) * d, z, 0.6 + a.r() * 0.8, 0.6 + a.r() * 0.6, 0.9 + a.r() * 0.9, { mat: a.r() < 0.6 ? 'lv_junta' : 'fuego', tono: 0.1 - u * 0.25 })); }
  } else if (fase === 1) for (let i = 0; i < 6; i++) { const u = a.r(); ps.push(a.esfera(jit(a, 5), jit(a, 5), 1.4 + u * 11, 0.5 + a.r() * 0.3, { mat: 'fuego', tono: 0.15 - u * 0.3 })); }
  return ps;
}

// ------------------------------------------------------------------ los respiraderos: el cráter de las columnas de fuego y de los géiseres
M.lv_azul = { rampa: ['#071a5a', '#0c3398', '#1c5ad8', '#3f8cf4', '#86c4ff', '#d4efff'], ruido: 0.1, escala: 0.3, emite: true };
M.lv_sillar_azul = { rampa: ['#070c1c', '#0f1c3c', '#193062', '#27498a', '#3d69b0', '#6296d2', '#97c2ec'], ruido: 0.45, escala: 0.3 };
/** Un cráter en (x, y): el brocal de lajas paradas y vencidas hacia afuera, la cara de adentro encendida, la boca con su lava y lo que chorreó por los costados. */
function crater(a: Arma, ps: Pieza[], x: number, y: number, R: number, h: number, azul = false) {
  const V = azul ? 'lv_azul' : 'lv_junta', C = azul ? 'lv_sillar_azul' : 'lv_sillar_rojo', n = Math.round(R * 1.25) + 3, zb = h * 0.5, p8 = (r: number, z: number, k = 9): V3[] => Array.from({ length: k }, (_, i) => { const g = (i / k) * TAU + 0.2; return [x + Math.cos(g) * r, y + Math.sin(g) * r, z] as V3; });
  // la boca: un disco al rojo con el corazón más claro
  ps.push(a.poliedro([...p8(R * 0.92, 0), ...p8(R * 0.84, zb)], { mat: V, tono: -0.34 }), a.poliedro([...p8(R * 0.56, zb - 0.2), ...p8(R * 0.5, zb + 0.35)], { mat: V, tono: -0.08 }), a.poliedro([...p8(R * 0.28, zb), ...p8(R * 0.22, zb + 0.6)], { mat: V, tono: 0.14 }));
  for (let i = 0; i < n; i++) {
    const g = (i / n) * TAU + jit(a, 0.14), alto = h * (0.62 + a.r() * 0.6) * (Math.cos(g - Math.PI * 1.25) * 0.22 + 0.92), w = (R * TAU) / n * 0.62, e = 1.8 + a.r() * 2.2, c = Math.cos(g), s = Math.sin(g), vence = 0.8 + a.r() * 2.4;
    const P = (d: number, l: number, z: number, k = 1): V3 => [x + c * (R + d + (z / h) * vence * k) - s * l, y + s * (R + d + (z / h) * vence * k) + c * l, z], j = () => jit(a, 0.5);
    if (i % 5 === 3 && a.r() < 0.75) { // por acá se vino abajo y chorrea
      ps.push(a.poliedro([P(-0.6, -w * 0.8, 0), P(-0.6, w * 0.8, 0), P(e + 1.6, -w * 0.9, 0), P(e + 1.6, w * 0.7, 0), P(-0.4, -w * 0.7, zb * 0.95), P(-0.4, w * 0.7, zb * 0.9), P(e * 0.5, 0, zb * 0.55)], { mat: 'lv_basalto', tono: jit(a, 0.06) }));
      const L = 4 + a.r() * 5; ps.push(a.poliedro([P(-0.8, -1.1, zb + 0.4), P(-0.8, 1.1, zb + 0.4), P(e + 1.2, -0.9, 0.9), P(e + 1.2, 0.9, 0.9), P(e + L, -0.5, 0.1), P(e + L, 0.6, 0.1), P(e * 0.5, 0, zb * 0.62 + 0.7)], { mat: V, tono: -0.22 })); continue;
    }
    ps.push(a.poliedro([P(0, -w, 0), P(0, w, 0), P(e, -w * 0.8 + j(), 0), P(e, w * 0.8 + j(), 0), P(0.2, -w * 0.74, alto * (0.8 + a.r() * 0.2)), P(0.1, w * 0.5, alto), P(e * 0.62, -w * 0.4 + j(), alto * 0.86), P(e * 0.5, w * 0.34 + j(), alto * 0.9)], { mat: 'lv_basalto', tono: 0.02 + jit(a, 0.09) }));
    ps.push(a.poliedro([P(-0.5, -w * 0.9, 0), P(-0.5, w * 0.9, 0), P(0.25, -w * 0.9, 0), P(0.25, w * 0.9, 0), P(-0.3, -w * 0.66, alto * 0.76), P(-0.3, w * 0.44, alto * 0.9), P(0.3, 0, alto * 0.86)], { mat: C, tono: 0.04 + jit(a, 0.05) }));
    if (a.r() < 0.6) { const d = e + 1 + a.r() * 2.4, r = 1.2 + a.r() * 1.8; ps.push(a.poliedro([P(d - r, -r + j(), 0, 0), P(d - r, r + j(), 0, 0), P(d + r, -r * 0.8 + j(), 0, 0), P(d + r, r + j(), 0, 0), P(d + j(), j(), r * 1.2, 0), P(d - r * 0.5, r * 0.5, r * 0.9, 0)], { mat: 'lv_basalto', tono: 0.05 + jit(a, 0.09) })); }
  }
}
/** Dónde queda la boca de cada respiradero (x, y, z del modelo) y de qué ancho: el fuego vivo sale de ahí (render/respiraderos.ts). */
export const BOCAS: Record<string, [number, number, number, number][]> = { alta: [[0, 0, 5, 9]], doble: [[-7, -5, 5, 8], [8, 7, 3.4, 5.6]], activo: [[0, 0, 5.5, 8]], chico: [[0, 0, 3.4, 5.4]], humo: [[0, 0, 4.4, 7]], azul: [[0, 0, 5, 7.4]] };
export function respiradero(a: Arma, v: string): Pieza[] {
  const ps: Pieza[] = []; for (const [x, y, z, r] of BOCAS[v] ?? BOCAS.alta) crater(a, ps, x, y, r, z * 2, v === 'azul');
  // el piso rajado alrededor: hilos que salen del cráter
  const [x, y, , R] = (BOCAS[v] ?? BOCAS.alta)[0]; for (let i = 0; i < 4; i++) { const g = (i / 4) * TAU + 0.7 + jit(a, 0.4); if (v === 'azul') break; rajar(a, ps, quebrada(a, [x + Math.cos(g) * (R + 2.4), y + Math.sin(g) * (R + 2.4)], g, 6 + a.r() * 7, 4), 0.95, 0.7, i * 0.25, { punta: true, losas: 2 }); }
  cascajo(a, ps, R + 9, R + 8, 10); return ps;
}
