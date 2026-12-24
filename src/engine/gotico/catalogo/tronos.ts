import type { Arma, Pieza, V3 } from '../objeto';
import type { Escena, Comp } from '../render';
import { G, bloque, ojiva, vela, calavera, huesoLargo, cadena, cuervo, cascotes, punta } from '../kit_muerte';
import { disco } from '../exteriores';
import { esqueletoSentado } from './hitos_mayores';
import './abadia_oria';

/**
 * Los asientos de los jefes (23 dic 2026, Rick: "revisa los jefes", "escenarios increíbles"). Detrás de cada jefe, al fondo de su ruedo, va su asiento: eran una silla de cajas con un
 * toldo azul plano y un banquito de huesos del tamaño de una persona, con un jefe de dos metros y medio delante. Ahora son lo que el jefe dejó para levantarse a pelear:
 *  - el trono de hierro (`for2_trono`): el respaldo ojival con su abanico de púas, los brazos en calaveras doradas, el paño rojo que baja las gradas; con el dosel de columnas torcidas,
 *    gabletes y cortinas rotas; y el partido, con el rey que se quedó esperando;
 *  - el trono de huesos (`mis_trono_huesos`): el costillar de algo enorme abierto como alas, el espinazo que trepa hasta su cráneo con cuernos y la grada de cráneos con velas.
 * Miran a +x +y (a la cámara). Misma huella y mismo choque que antes: el trazado no cambia. Una persona mide 75.
 */
const TAU = Math.PI * 2, PI = Math.PI;
const ochavo = (R: number, z: number, giro = PI / 8): V3[] => Array.from({ length: 8 }, (_, i) => { const t = giro + (i / 8) * TAU, r = R / Math.cos(PI / 8); return [Math.cos(t) * r, Math.sin(t) * r, z] as V3; });
/** Una grada ochavada de sillares: el alma y dos o tres piedras por lado, cada una hundida a su modo. */
export function gradaOchavada(f: G, R: number, z: number, h: number, k: number, mat: string, tono = 0) {
  const a = f.a, lado = 2 * R * Math.tan(PI / 8); f.poli([...ochavo(R - 1.6, z - 0.6), ...ochavo(R - 1.8, z + h - 0.4)], { mat, tono: tono - 0.1 });
  for (let i = 0; i < 8; i++) { const s = f.sub(0, 0, z, i * 45), cs = Array.from({ length: k }, () => 0.8 + a.r() * 0.5), tot = cs.reduce((p, q) => p + q, 0); let x = -lado / 2; for (const c of cs) { const w = (c / tot) * lado; bloque(s, x + w / 2, R - 3, -0.4 - a.r() * 0.4, w - 0.5, 6.4, h + 0.3, { mat, b: 1.1, j: 0.7, tono: tono + (a.r() - 0.5) * 0.14 }); x += w; } }
}
/** Una tela que cae en pliegues entre dos puntos: `caida(u)` cuánto baja en cada pliegue. */
function pano(f: G, p: V3, q: V3, n: number, baja: (u: number) => number, r: number, mat: string, tono: number, recoge = 0) {
  const a = f.a, cs: Comp[] = []; for (let i = 0; i <= n; i++) { const u = i / n, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u, z = p[2] + (q[2] - p[2]) * u, on = (i % 2 ? 0.9 : -0.2) * r, L = baja(u) + (a.r() - 0.5) * r * 1.6, mx = x + (recoge ? ((p[0] + q[0]) / 2 - x) * recoge : 0), my = y + on + (recoge ? ((p[1] + q[1]) / 2 - y) * recoge : 0);
    cs.push(f.hu([x, y, z], [mx, my, z - L * 0.52], r * 0.85, r), f.hu([mx, my, z - L * 0.52], [x + (mx - x) * 0.55 + (a.r() - 0.5) * r, y + on * 0.6 + (my - on - y) * 0.55, z - L], r, r * 0.5)); }
  f.masa(cs, { mat, suave: r * 0.5, tono });
}
const crane = (f: G, x: number, y: number, z: number, k: number, giro = 90, mat = 'mu_hueso', tono = 0) => calavera(f.sub(x, y, z, giro).esc(k), 3.3, mat, true, tono);

export function tronoHierro(a: Arma, v: string): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), f = g.sub(0, 0, 0, -45), P = 'abo_lapida', H = 'mu_hierro', O = 'cu_oro', T = 'tela_roja', roto = v === 'roto';
  gradaOchavada(f, 29, 0, 5, 3, P); gradaOchavada(f, 22.5, 4.8, 4.8, 2, P, 0.03);
  // el paño que baja las gradas, con su cinta de oro, roto en la punta
  for (const [y, z, d, h] of [[16.5, 9.5, 13, 0.8], [22.9, 4.6, 0.9, 5.6], [26, 5, 6.4, 0.8], [29.4, 0, 0.9, 5.7], [34, 0.1, 8.6, 0.7]] as number[][]) { f.caja(0, y, z, 12.5, d, h, { mat: T, tono: h > 2 ? -0.12 : 0.02 }); for (const l of [-1, 1]) f.caja(l * 5.2, y + (h > 2 ? 0.25 : 0), z + 0.15, 0.9, d + 0.1, h, { mat: O, tono: -0.22 }); }
  for (const [x, l] of [[-4.6, 4.6], [-1.6, 2.6], [1.6, 5.4], [4.7, 3.2]]) f.caja(x, 38.2 + l / 2, 0.1, 2.7, l, 0.6, { mat: T, tono: -0.03, giro: (a.r() - 0.5) * 10 });
  // el asiento: el cajón de hierro con tres hornacinas y su cráneo en cada una, y el cojín hundido
  bloque(f, 0, -1.5, 9.2, 27, 21, 15, { mat: H, b: 1.4, j: 0.4, tono: 0.02 }); f.caja(0, -1.5, 23.4, 29, 23, 1.8, { mat: H, tono: 0.14 });
  for (const x of [-8.4, 0, 8.4]) { f.prisma(ojiva(7, 6.2, 0.9, 5, 10.4), 8.2, 9.5, { mat: H, tono: 0.18 }); const s = f.sub(x, 0, 0); s.prisma(ojiva(7, 6.2, 0.9, 5, 10.4), 8.2, 9.5, { mat: H, tono: 0.16 }); s.prisma(ojiva(5.4, 5.6, 0.9, 5, 10.8), 8.2, 9.8, { mat: 'negro', tono: 0.06 }); crane(f, x, 9.2, 11, 0.66, 90, 'mu_hueso', -0.1); }
  f.masa([f.bu([0, -1.6, 26.6], [11.6, 9.2, 2.5]), f.bu([-6, 4, 26.8], [4, 3.4, 2]), f.bu([6, 4, 26.6], [4.4, 3.2, 2.1])], { mat: T, suave: 2, tono: 0.03 }); for (const l of [-1, 1]) f.esf(l * 12, 6.6, 26, 1.1, { mat: O, tono: -0.1 });
  // los brazos: de los postes de adelante al respaldo, con la calavera dorada en la punta
  for (const l of [-1, 1]) { if (roto && l > 0) { f.palo([13.6, 8.6, 9.4], [14.4, 9.2, 19], 2.1, { mat: H }); continue; }
    f.palo([l * 13.6, 8.6, 9.4], [l * 13.6, 8.6, 34], 2.1, { mat: H, tono: 0.04 }); f.cil(l * 13.6, 8.6, 20.5, 3, 1.4, { mat: H, tono: 0.18 }); f.caja(l * 13.6, -1, 33.6, 5.4, 21, 3.2, { mat: H, tono: 0.1 }); f.caja(l * 13.6, -1, 36.6, 4, 19, 0.9, { mat: T, tono: -0.04 }); crane(f, l * 13.6, 9.8, 34.2, 1.15, 90, O, -0.24); }
  // el respaldo: el marco ojival, el terciopelo con sus clavos y el sol de una brasa en lo alto
  const alza = (s: G, z0: number, z1: number) => { const hr = 46; const corta = (pp: [number, number][]) => pp.map(([x, z]) => [x, Math.min(z, z1)] as [number, number]); s.prisma(corta(ojiva(28, hr, 0.95, 7, z0)), -13.6, -9.2, { mat: H, tono: 0.05 }); s.prisma(corta(ojiva(20.5, hr - 2, 0.95, 7, z0 + 1.5)), -9.4, -8.1, { mat: T, tono: -0.07 });
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const x = (k - 1) * 6 + (i % 2 ? 3 : 0), z = z0 + 9 + i * 9.4; if (Math.abs(x) < 8.4 && z < z1 - 3) s.esf(x, -7.9, z, 0.95, { mat: O, tono: -0.12 }); } };
  const sol = (s: G, z: number) => { s.cil(0, -8.4, z, 5.6, 1.4, { mat: O, eje: [0, 1, 0], tono: -0.24 }); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; if (i === 2) continue; s.palo([Math.cos(t) * 5, -7.6, z + Math.sin(t) * 5], [Math.cos(t) * (i % 2 ? 8 : 10.4), -7.6, z + Math.sin(t) * (i % 2 ? 8 : 10.4)], 1.05, { mat: O, r1: 0.25, tono: -0.14 }); } s.esf(0, -6.8, z, 2.5, { mat: 'fuego', tono: -0.1 }); };
  const puas = (s: G, zc: number, de: number, a_: number) => { for (let i = 0; i <= 14; i++) { const t = PI * (0.07 + (i / 14) * 0.86); if (i < de || i > a_) continue; const R0 = 13 + 11 * Math.sin(t), L = (i % 2 ? 13 : 22) * (0.75 + 0.45 * Math.sin(t)), c = Math.cos(t), z = Math.sin(t); s.palo([c * R0 * 0.95, -11.8, zc + z * R0], [c * (R0 + L), -12.6 - z * 1.5, zc + z * (R0 + L)], 1.75, { mat: i % 3 === 1 ? 'hierro_oxido' : H, r1: 0.2, tono: 0.1 }); } };
  if (!roto) { alza(f, 25, 200); sol(f, 77); puas(f, 71, 0, 14); }
  else { alza(f, 25, 62); for (let i = 0; i < 7; i++) bloque(f, -12 + i * 4, -11.4, 61 + Math.sin(i * 2.1) * 3 + (i < 3 ? 4 : -4), 4.6, 4, 5 + a.r() * 5, { mat: H, j: 1.6, b: 0.8, tono: 0.12, incl: (a.r() - 0.5) * 20 }); const s = f.sub(25.5, 1.5, 9, -26, 66, 'x').sub(0, 11, -80); s.prisma(ojiva(28, 46, 0.95, 7, 25).map(([x, z]) => [x, Math.max(z, 63)] as [number, number]), -13.6, -9.2, { mat: H, tono: 0.08 }); sol(s, 77); puas(s, 71, 2, 11); }
  // los pilarcitos de los costados, con su pináculo
  for (const l of [-1, 1]) { if (roto && l > 0) { f.palo([16.4, -11.4, 9], [16.8, -11.4, 40], 2.3, { mat: H }); continue; } f.palo([l * 16.4, -11.4, 9], [l * 16.4, -11.4, 80], 2.3, { mat: H, tono: 0.02 }); for (const z of [30, 52, 74]) f.cil(l * 16.4, -11.4, z, 3.3, 1.8, { mat: H, tono: 0.2 }); f.cil(l * 16.4, -11.4, 80, 3.2, 17, { mat: H, r1: 0.3, tono: 0.08 }); for (let k = 0; k < 3; k++) for (const q of [-1, 1]) f.esf(l * 16.4 + q * (2.8 - k * 0.8), -10.6, 83 + k * 4.6, 1.1, { mat: H, tono: 0.2 }); }
  if (v === 'dosel') { // el dosel: cuatro columnas torcidas, los gabletes, la aguja y las cortinas que alguien arrancó
    const C: [number, number][] = [[-22, 12], [22, 12], [-22, -17], [22, -17]];
    for (const [cx, cy] of C) { f.cil(cx, cy, 5, 4.6, 4, { mat: H, tono: 0.14, r1: 3.6 }); const cs: Comp[] = []; for (const o of [0, PI]) for (let i = 0; i < 22; i++) { const t0 = o + i * 0.62, t1 = o + (i + 1) * 0.62; cs.push(f.hu([cx + Math.cos(t0) * 1.5, cy + Math.sin(t0) * 1.5, 9 + i * 4.2], [cx + Math.cos(t1) * 1.5, cy + Math.sin(t1) * 1.5, 9 + (i + 1) * 4.2], 1.85)); } f.masa(cs, { mat: O, suave: 0.6, tono: -0.3 }); f.cil(cx, cy, 100, 3.4, 4.4, { mat: H, r1: 5, tono: 0.16 }); f.cil(cx, cy, 111, 3.2, 17, { mat: H, r1: 0.3, tono: 0.08 }); f.esf(cx, cy, 128.4, 1.5, { mat: O, tono: -0.1 }); }
    for (const [x, y, w, d] of [[0, 12, 48, 5], [0, -17, 48, 5], [-22, -2.5, 5, 30], [22, -2.5, 5, 30]] as number[][]) f.caja(x, y, 104, w, d, 5.4, { mat: H, tono: 0.08 });
    f.caja(0, 14.7, 105.4, 46, 0.8, 1.6, { mat: O, tono: -0.2 });
    const gab = (s: G, w: number, h: number) => { s.poli([[-w / 2, -1.4, 109], [w / 2, -1.4, 109], [-w / 2, 1.4, 109], [w / 2, 1.4, 109], [0, -1.4, 109 + h], [0, 1.4, 109 + h]], { mat: H, tono: 0.1 }); s.cil(0, 1.2, 109 + h * 0.36, w * 0.14, 1, { mat: O, eje: [0, 1, 0], tono: -0.2 }); s.cil(0, 1.7, 109 + h * 0.36, w * 0.1, 0.8, { mat: 'negro', eje: [0, 1, 0], tono: 0.1 }); for (const l of [-1, 1]) for (let k = 1; k < 5; k++) s.esf(l * (w / 2) * (1 - k / 5), 0.6, 109.6 + h * (k / 5), 1.5, { mat: H, tono: 0.2 }); punta(s, 0, 0, 109 + h - 0.5, 7, 2.4, O); };
    gab(f.sub(0, 13, 0), 42, 24); gab(f.sub(23, -2.5, 0, -90), 27, 20); gab(f.sub(-23, -2.5, 0, 90), 27, 20);
    f.poli([[-21, 11, 108], [21, 11, 108], [-21, -17, 108], [21, -17, 108], [-1.2, -3, 156], [1.2, -3, 156]], { mat: P, tono: -0.02 }); for (const [cx, cy] of C) f.palo([cx * 0.94, cy, 108], [0, -3, 156], 1.3, { mat: H, r1: 0.7, tono: 0.16 }); f.palo([0, -3, 154], [0, -3, 172], 1.3, { mat: O, r1: 0.3, tono: -0.08 }); f.esf(0, -3, 158, 2.6, { mat: O, tono: -0.06 });
    pano(f, [-19, -16.4, 103], [19, -16.4, 103], 17, (u) => 78 + Math.sin(u * 9) * 5, 1.9, T, -0.2); // (la de atrás, entera)
    pano(f, [-21, 13.4, 103], [-9, 13.8, 103], 6, () => 86, 1.7, T, -0.02, 0.82); pano(f, [21, 13.4, 103], [14.5, 13.8, 103], 4, (u) => 40 - u * 14, 1.7, T, 0.0, 0.2); f.cil(-15.4, 14.6, 56, 3, 2.2, { mat: O, tono: -0.14 });
  }
  if (roto) { // el rey que se quedó esperando: los huesos con la corona torcida y el manto
    const s = f.sub(-0.6, -3.2, 21.6, 6).esc(1.36), cs: Comp[] = []; esqueletoSentado(s); for (const l of [-1, 1]) cs.push(s.hu([l * 6.2, -2.6, 20.6], [l * 9.4, -1.8, 8], 2.6, 3.2), s.hu([l * 9.4, -1.8, 8], [l * 12, 5, -3], 3.2, 3.6)); cs.push(s.bu([0, -3.8, 20], [8, 3, 3.6]), s.hu([0, -4.6, 18], [0, -4.6, 4], 7, 9)); s.masa(cs, { mat: T, suave: 1.8, tono: -0.2 });
    const k = s.sub(1.4, 2.2, 30.4, 0, 14, 'y'); k.cil(0, 0, 0, 3.7, 1.7, { mat: O, r1: 3.9 }); for (let i = 0; i < 7; i++) { const t = (i / 7) * TAU; k.palo([Math.cos(t) * 3.7, Math.sin(t) * 3.7, 1.4], [Math.cos(t) * 4.2, Math.sin(t) * 4.2, i % 2 ? 4 : 5.6], 0.9, { mat: O, r1: 0.2 }); }
    cascotes(f, 11, 12, 10, P, 16, 14, 4.4); cuervo(f.sub(-13.6, -2, 37.6, 60).esc(1.5), 'posado'); }
  // lo que se fue juntando al pie: cráneos, huesos, la sangre que bajó y las velas
  for (const [x, y, z, k, gi] of [[-21, 7, 5, 1.25, 70], [-17.6, 13, 5, 1.1, 110], [-19.6, 9.6, 11.6, 1.05, 84], [20, 10, 5, 1.2, 62], [24, 3.4, 5, 1.05, 30], [-26, 12.8, 0, 1.2, 120], [27.6, 14.4, 0, 1.15, 58]] as number[][]) if (!roto || x < 0) crane(f, x, y, z, k, gi, 'mu_hueso', -0.04 + a.r() * 0.08);
  huesoLargo(f, [-27, 18, 1.4], [-17, 23, 1.6], 1.1); huesoLargo(f, [22, 20, 1.4], [31, 13, 1.4], 1.1);
  disco(a, ps, ...(f.P(9, 25.5, 0).slice(0, 2) as [number, number]), 4.9, 6, 3.4, 0.5, 'ext_sangre', { giro: 20, ruido: 0.3 });
  for (const [x, y, z, h] of [[-12.6, 24.4, 5, 7], [-9.4, 26, 5, 4.4], [-15.4, 21.6, 5, 5.4], [12.4, 24.6, 5, 5.6], [15.6, 22, 5, 8], [-21, 27, 0, 5], [20.6, 26.6, 0, 6.4]] as number[][]) vela(f.sub(x, y, z), 0, 0, 0, h, 1.3, 0, 8, a.r() * 8, !roto || a.r() < 0.4);
  if (!roto) for (const l of [-1, 1]) cadena(f, [l * 14.6, 10, 33], [l * 22, 17, 5.4], 6, H, 1.2);
  return { piezas: ps, resplandor: { c: f.P(0, 25, 12), r: roto ? 34 : 52, color: '#ffb05a' } } as Escena;
}

export function tronoHuesos(a: Arma, v: string): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), f = g.sub(0, 0, 0, v === 'y' ? -45 : -45), B = 'mu_hueso', P = 'marmol_negro'; if (v === 'y') a.r();
  // la grada: mármol negro que ya casi no se ve debajo de los cráneos
  gradaOchavada(f, 26, 0, 4.6, 3, P); gradaOchavada(f, 19.5, 4.4, 4.4, 2, P, 0.05);
  for (let i = 0; i < 46; i++) { const t = a.r() * TAU, an = i < 30 ? 0 : 1, R = an ? 18.5 + a.r() * 2.5 : 24.5 + a.r() * 5, y = Math.sin(t) * R, x = Math.cos(t) * R; if (y > 12 && Math.abs(x) < 7) continue; crane(f, x, y, an ? 4.6 : 0, 0.9 + a.r() * 0.45, (t * 180) / PI + (a.r() - 0.5) * 70, B, -0.14 + a.r() * 0.16); }
  for (let i = 0; i < 9; i++) { const t = a.r() * TAU, R = 27 + a.r() * 4, p: V3 = [Math.cos(t) * R, Math.sin(t) * R * 0.95, 1.4]; if (p[1] > 20 && Math.abs(p[0]) < 8) continue; huesoLargo(f, p, [p[0] + (a.r() - 0.5) * 14, p[1] + (a.r() - 0.5) * 10, 1.6 + a.r() * 3], 1.05, B, -0.08); }
  // el asiento: la pelvis de lo que fue, con los fémures de apoyo y los cráneos en la punta
  { const cs: Comp[] = [f.bu([0, -1, 20], [10, 8, 3.4]), f.bu([-9.5, -4, 25], [5.4, 4, 8], { giro: 24 }), f.bu([9.5, -4, 25], [5.4, 4, 8], { giro: -24 }), f.hu([0, -6, 12], [0, -6, 22], 6.6, 5.4), f.hu([-7, 4, 9], [-6.4, 2, 19], 3.2, 3.6), f.hu([7, 4, 9], [6.4, 2, 19], 3.2, 3.6)]; for (const l of [-1, 1]) cs.push(f.hu([l * 14, -5, 31], [l * 15, 9, 30], 2.4, 1.9), f.bu([l * 14, -6, 31], [3.6, 3.4, 3.2]), f.hu([l * 14.6, 8.4, 9], [l * 15, 8.6, 29], 2, 1.7)); f.masa(cs, { mat: B, suave: 2.2, tono: -0.05 }); for (const l of [-1, 1]) crane(f, l * 15, 10, 29.4, 1.3, 90, B, 0.05); }
  // el espinazo que trepa, vértebra por vértebra, y el costillar abierto como alas
  const esp = (u: number): V3 => [Math.sin(u * 2.2) * 0.8, -9.5 - Math.sin(u * PI) * 4 + u * 5, 22 + u * 60];
  for (let i = 0; i <= 13; i++) { const p = esp(i / 13), k = 1.25 - i * 0.03; f.elip(p[0], p[1], p[2], 3.6 * k, 3 * k, 2 * k, { mat: B, tono: i % 2 ? 0 : -0.07 }); f.palo([p[0], p[1] - 1.5, p[2]], [p[0], p[1] - 7 * k, p[2] - 2.4], 1.3, { mat: B, r1: 0.4, tono: -0.08 }); for (const l of [-1, 1]) f.palo([p[0] + l * 2.6, p[1], p[2]], [p[0] + l * 5.6 * k, p[1] - 0.6, p[2] + 1.2], 1.1, { mat: B, r1: 0.5 }); }
  for (let i = 0; i < 7; i++) for (const l of [-1, 1]) { const b = esp(0.14 + i * 0.11), L = 25 + Math.sin((i / 6) * PI) * 11 - i * 0.8, al = 15 + i * 4.2, pts: V3[] = [b, [b[0] + l * L * 0.5, b[1] - 3, b[2] + al * 0.05], [b[0] + l * L * 0.94, b[1] + 2.5, b[2] + al * 0.44], [b[0] + l * L, b[1] + 8.5, b[2] + al * 0.98], [b[0] + l * L * 0.84, b[1] + 13.5, b[2] + al * 1.36]]; const quiebra = (i === 4 && l > 0) || (i === 1 && l < 0); const cs: Comp[] = []; for (let k = 0; k < pts.length - 1 - (quiebra ? 2 : 0); k++) cs.push(f.hu(pts[k], pts[k + 1], 2.1 - k * 0.36, 1.74 - k * 0.36)); f.masa(cs, { mat: B, suave: 1.1, tono: -0.02 - i * 0.012 }); }
  // el cráneo de lo que era: alargado, con los cuernos que se tuercen y las cuencas hondas
  { const c = esp(1), s = f.sub(c[0], c[1] + 3.5, c[2] + 4, 0, -13, 'x'); s.masa([s.bu([0, 0, 7.4], [8, 8, 7.4]), s.hu([0, 5, 5], [0, 15.5, -0.6], 5.4, 3), s.bu([0, 12, 3.4], [3.4, 6, 2.4]), s.bu([-6, 4.4, 4.4], [3, 3.6, 2.2]), s.bu([6, 4.4, 4.4], [3, 3.6, 2.2]), s.bu([-4, 5.8, 9.6], [3.6, 2.6, 1.8]), s.bu([4, 5.8, 9.6], [3.6, 2.6, 1.8])], { mat: B, suave: 1.6, tono: 0.05 });
    for (const l of [-1, 1]) { s.elip(l * 3.9, 7.4, 7, 2.3, 2, 2, { mat: 'negro' }); s.esf(l * 3.7, 8.7, 6.9, 0.95, { mat: 'fuego', tono: -0.1 }); s.elip(l * 1.1, 17.2, 1.6, 0.9, 1.6, 1, { mat: 'negro' }); let p: V3 = [l * 6, -1, 11.5]; for (let k = 0; k < 7; k++) { const t = k / 6, q: V3 = [l * (6 + 17 * Math.sin((t * 0.86 + 0.08) * PI * 0.62)), -1 - 7 * Math.sin(t * PI * 0.8) + t * 9, 11.5 + 22 * t * (0.6 + 0.5 * t)]; s.palo(p, q, 3.2 * (1 - t * 0.78) + 0.2, { mat: 'cu_hueso', r1: 3.2 * (1 - Math.min(1, t + 0.17) * 0.78) + 0.1, tono: k % 2 ? -0.16 : -0.24 }); p = q; } }
    for (let k = 0; k < 6; k++) for (const l of [-1, 1]) s.palo([l * (1.4 + k * 0.4), 16.6 - k * 1.9, -0.4 + k * 0.4], [l * (1.5 + k * 0.42), 16.8 - k * 1.9, -3.6 + k * 0.5], 0.85, { mat: B, r1: 0.12, tono: 0.14 }); }
  // las velas entre los cráneos, la cera que corre y la sangre de lo que se le sigue trayendo
  for (const [x, y, z, h] of [[-11, 21, 4.6, 6], [-14.4, 18.4, 4.6, 8.6], [11.6, 20.6, 4.6, 7.4], [-19, 23, 0, 5.6], [18.6, 23.4, 0, 8.4], [22.4, 18.8, 0, 4.8], [14.8, 17.6, 4.6, 4.4]] as number[][]) vela(f.sub(x, y, z), 0, 0, 0, h, 1.3, 0, 8, a.r() * 8, true);
  disco(a, ps, ...(f.P(1, 22, 0).slice(0, 2) as [number, number]), 4.5, 7.5, 5, 0.6, 'ext_sangre', { giro: -45, ruido: 0.28 }); disco(a, ps, ...(f.P(-2, 31, 0).slice(0, 2) as [number, number]), 0.1, 8.5, 5, 0.5, 'ext_sangre', { giro: -45, ruido: 0.34 }); f.caja(0.6, 25.7, 0.2, 5, 0.9, 4.6, { mat: 'ext_sangre', tono: -0.06 });
  return { piezas: ps, resplandor: { c: f.P(0, 24, 12), r: 50, color: '#ffb05a' } } as Escena;
}
