import type { Arma, Pieza, V3 } from '../objeto';
import type { Escena, Comp } from '../render';
import { G, bloque, ojiva, hiedra, cuervo, vela, calavera, letras, figuraVelada, punta, musgo, type P2 } from '../kit_muerte';
import { mata, disco } from '../exteriores';
import { esqueletoSentado } from './hitos_mayores';
import './abadia_oria';

/**
 * La cruz de término del Páramo (variante `a1_cruz` de `acto_hito`): lo primero grande que se ve en el juego. Antes eran seis cajas con un aro negro y unos discos de
 * musgo. Ahora es la cruz que Santa Oria plantó donde empieza lo suyo: tres gradas ochavadas de sillares hundidos, el zócalo con su hornacina, el fuste de tambores con
 * una zarza que lo abraza, el nudo tallado y la cruz con su aro calado, a la que le falta un remate. El sudario sigue echado sobre los brazos. Al pie, las velas de los
 * que pasan (las que alumbran son las de esta noche) y el que llegó hasta acá y no siguió. De frente mira a +x +y, que es lo que ve la cámara. Una persona mide 31.
 */
const TAU = Math.PI * 2, PI = Math.PI;
const ochavo = (R: number, z: number, giro = PI / 8): V3[] => Array.from({ length: 8 }, (_, i) => { const t = giro + (i / 8) * TAU, r = R / Math.cos(PI / 8); return [Math.cos(t) * r, Math.sin(t) * r, z] as V3; });

export function cruzParamo(a: Arma): Escena {
  const ps: Pieza[] = [], g = new G(a, ps), f = g.sub(0, 0, 0, -45), L = 'abo_labra';
  // el piso: la tierra pisada de los que vienen, con su pasto alrededor y cuatro losas que llegan de frente
  { const cs: Comp[] = [f.bu([0, 0, -2.6], [38, 31, 3.5])]; for (let i = 0; i < 7; i++) { const t = a.r() * TAU, d = 16 + a.r() * 12; cs.push(f.bu([Math.cos(t) * d, Math.sin(t) * d * 0.8, -1.9], [9 + a.r() * 6, 7 + a.r() * 5, 2.2])); } f.masa(cs, { mat: 'abo_barro', suave: 6, tono: 0.14 }); }
  for (const [x, y, w, d, gi] of [[-3, 27, 9, 5, 6], [5, 31, 8, 4.4, -9], [-7, 33.5, 6, 4, 14], [13, 28, 5, 4, 24]] as number[][]) bloque(f, x, y, -0.4, w, d, 1.5, { mat: 'abo_lapida', giro: gi, b: 0.7, j: 0.9, tono: 0.02 });
  // las gradas: tres ochavos de sillares, gastados en el canto y hundidos cada uno a su modo
  const gradas: [number, number, number][] = [[25.5, 0, 4.6], [19.6, 4.3, 4.5], [14.2, 8.5, 4.4]];
  gradas.forEach(([R, z, h], n) => {
    f.poli([...ochavo(R - 1.4, z - 0.6), ...ochavo(R - 1.6, z + h - 0.5)], { mat: L, tono: -0.12 });
    const lado = 2 * R * Math.tan(PI / 8);
    for (let i = 0; i < 8; i++) { const s = f.sub(0, 0, z, i * 45), k = n < 2 ? 3 : 2; let x = -lado / 2 + 0.2; const cortes = Array.from({ length: k }, () => 0.8 + a.r() * 0.5), tot = cortes.reduce((p, q) => p + q, 0);
      for (let j = 0; j < k; j++) { const w = (cortes[j] / tot) * (lado - 0.4), roto = n === 0 && i === 2 && j === 0; if (!roto) bloque(s, x + w / 2, R - 2.6 + (a.r() - 0.5) * 0.7, -0.4 - a.r() * 0.45, w - 0.42, 5.4, h + 0.25, { mat: L, b: 0.95, j: 0.75, tono: (a.r() - 0.5) * 0.14 + (n - 1) * 0.02, giro: (a.r() - 0.5) * 2.4 }); else { bloque(s, x + w / 2 + 2, R + 3.4, -1, w - 1.4, 4.6, 3.6, { mat: L, b: 1.2, j: 1.4, giro: 19, incl: 12, tono: -0.05 }); mata(a, ps, ...(s.P(x + w / 2, R - 2, 0).slice(0, 2) as [number, number]), 6, 5, 'ext_pasto'); } x += w; } }
  });
  // el zócalo: basa, dado y cornisa, con la hornacina de frente (negra, con su moldura y las velas adentro) y los renglones raspados a los lados
  bloque(f, 0, 0, 12.6, 21, 21, 3, { mat: L, b: 1, j: 0.5, arriba: 0.95 }); bloque(f, 0, 0, 15.2, 17, 17, 14.4, { mat: L, b: 1.1, j: 0.35, tono: 0.03 }); bloque(f, 0, 0, 29.4, 18.6, 18.6, 1.7, { mat: L, b: 0.6, j: 0.3, tono: -0.05 }); bloque(f, 0, 0, 30.9, 21.4, 21.4, 2.5, { mat: L, b: 0.9, j: 0.5, tono: 0.06 });
  const nicho = (w: number, hr: number, z0: number): P2[] => ojiva(w, hr, 0.9, 5, z0);
  f.prisma(nicho(10.4, 5.6, 15.6), 8.2, 9.3, { mat: L, tono: 0.1 }); f.prisma(nicho(8.8, 5.2, 15.6), 8.2, 9.75, { mat: L, tono: -0.12 }); f.prisma(nicho(7.4, 4.8, 15.8), 8.2, 10, { mat: 'negro', tono: 0.08 });
  for (const l of [-1, 1]) { const s = f.sub(0, 0, 0, l * 90); letras(s, -5.6, 5.6, 8.7, 26, 4, L, 2.5, 1); }
  // dos llorosos de piedra en las esquinas de la cornisa
  for (const l of [-1, 1]) figuraVelada(f.sub(l * 8.2, 7.6, 33.3, 90 + l * 16), 12.5, { mat: L, pose: l < 0 ? 'cubre_cara' : 'reza', tono: 0.05 });
  // el fuste: cuatro tambores ochavados, uno corrido, con la junta hundida
  let zf = 33.2; const tam = [9.4, 8.6, 7.6]; tam.forEach((h, i) => { const r0 = 5.8 - i * 0.3, r1 = r0 - 0.3, dx = i === 1 ? 0.55 : 0, k = f.sub(dx, i === 1 ? 0.3 : 0, 0, i === 1 ? 5 : 0); k.poli([...ochavo(r0, zf), ...ochavo(r1, zf + h - 0.55)], { mat: L, tono: (a.r() - 0.5) * 0.1 }); f.poli([...ochavo(r1 - 0.7, zf + h - 0.8), ...ochavo(r1 - 0.7, zf + h + 0.3)], { mat: L, tono: -0.28 }); zf += h; });
  // el nudo: collarín, la bola con sus hojas y otro collarín
  f.cil(0, 0, zf - 0.4, 6.2, 1.5, { mat: L, tono: 0.08, r1: 6.8 }); f.elip(0, 0, zf + 5, 7.7, 7.7, 5.1, { mat: L, tono: -0.04 });
  for (let i = 0; i < 8; i++) { const t = (i / 8) * TAU + PI / 8, c = Math.cos(t), s = Math.sin(t); f.elip(c * 7.3, s * 7.3, zf + 4.2, 1.9, 1.9, 3.6, { mat: L, tono: 0.08 }); f.elip(c * 8.4, s * 8.4, zf + 7.2, 1.5, 1.5, 1.4, { mat: L, tono: 0.12 }); }
  f.cil(0, 0, zf + 9.2, 6.4, 1.6, { mat: L, tono: 0.08, r1: 5.4 }); const zc = zf + 10.6; // (donde nace la cruz)
  // la cruz: palo y brazos con el canto matado, los remates de tres lóbulos (el derecho se cayó) y el aro calado
  const zb = zc + 21, T = 5.4, W = 6.6, palo = (x0: number, x1: number, z0: number, z1: number) => { const c = 1.1; f.poli([[x0 + c, -T / 2, z0], [x1 - c, -T / 2, z0], [x0 + c, T / 2, z0], [x1 - c, T / 2, z0], [x0, -T / 2 + c, z0 + c], [x1, -T / 2 + c, z0 + c], [x0, T / 2 - c, z0 + c], [x1, T / 2 - c, z0 + c], [x0 + c, -T / 2, z1], [x1 - c, -T / 2, z1], [x0 + c, T / 2, z1], [x1 - c, T / 2, z1], [x0, -T / 2 + c, z1 - c], [x1, -T / 2 + c, z1 - c], [x0, T / 2 - c, z1 - c], [x1, T / 2 - c, z1 - c]], { mat: L, tono: 0.03 }); };
  palo(-W / 2, W / 2, zc - 1, zb + 17); palo(-20, 14.5, zb - W / 2, zb + W / 2);
  const remate = (s: G) => { for (const [x, z, r] of [[0, 3.4, 3.7], [-4, 0.2, 3.1], [4, 0.2, 3.1]] as number[][]) s.elip(x, 0, z, r, T * 0.56, r, { mat: L, tono: 0.05 }); s.caja(0, 0, -2.6, W + 1.2, T + 0.8, 1.5, { mat: L, tono: 0.1 }); s.elip(0, T * 0.5, 1.6, 1.5, 0.9, 1.5, { mat: L, tono: -0.16 }); };
  remate(f.sub(0, 0, zb + 18)); remate(f.sub(-20.6, 0, zb, 0, -90, 'y'));
  for (const [x, z, w, h, gi] of [[14.8, zb - 1.6, 2.6, 3.2, 12], [15.6, zb + 1.2, 2.8, 2.6, -14], [14.6, zb + 2.6, 2, 1.8, 30]] as number[][]) bloque(f, x, (a.r() - 0.5) * 1.4, z - h / 2, w, T - 0.7, h, { mat: L, j: 1.3, b: 0.8, incl: gi, inclEje: 'y', tono: 0.12 }); // (la quebradura, clara)
  f.caja(12.2, 0, zb - W / 2 - 0.5, 1.5, T + 1, W + 1, { mat: 'mu_hierro' }); f.palo([12.2, 0, zb - W / 2 - 0.4], [12.2, 0, zb - W / 2 - 1.6], 0.5, { mat: 'mu_hierro' }); // (la grapa que le pusieron)
  { const R = 12.6, n = 32; for (let i = 0; i < n; i++) { const t0 = (i / n) * TAU, t1 = ((i + 1) / n) * TAU; f.palo([Math.cos(t0) * R, 0, zb + Math.sin(t0) * R], [Math.cos(t1) * R, 0, zb + Math.sin(t1) * R], 1.75, { mat: L, tono: 0.02 }); if (i % 4 === 2) f.elip(Math.cos(t0) * R, 1.6, zb + Math.sin(t0) * R, 1.15, 0.8, 1.15, { mat: L, tono: 0.14 }); } }
  // el sol gastado de la abadía en el medio: oro viejo con su llama
  f.cil(0, T / 2 - 0.4, zb, 5.3, 1.2, { mat: 'cu_oro', eje: [0, 1, 0], tono: -0.3 }); f.cil(0, T / 2 + 0.6, zb, 4.2, 0.6, { mat: L, eje: [0, 1, 0], tono: -0.25 });
  for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; f.palo([Math.cos(t) * 2.2, T / 2 + 1, zb + Math.sin(t) * 2.2], [Math.cos(t) * (i % 2 ? 3.6 : 4.4), T / 2 + 0.9, zb + Math.sin(t) * (i % 2 ? 3.6 : 4.4)], 0.5, { mat: 'cu_oro', r1: 0.2, tono: -0.12 }); }
  f.elip(0, T / 2 + 1, zb, 1.7, 1, 1.7, { mat: 'cu_oro', tono: -0.04 });
  // el sudario echado sobre los brazos: pasa por detrás del palo y cae por los dos lados en pliegues, sucio y roto en el ruedo
  { const cs: Comp[] = [], zt = zb + W / 2 + 0.5; cs.push(f.hu([-17.6, 0.4, zt], [-7, -2.4, zt - 0.4], 1.5, 1.4), f.hu([-7, -2.6, zt - 0.6], [6, -3.4, zt - 1.6], 1.4), f.hu([6, -3, zt - 1], [11.8, 0.4, zt], 1.4, 1.5));
    const caida = (xa: number, xb: number, largo: (u: number) => number, n: number) => { for (let i = 0; i <= n; i++) { const u = i / n, x = xa + (xb - xa) * u, on = i % 2 ? 1 : 0, y = T / 2 + 0.7 + on * 1.1, l = largo(u) + (a.r() - 0.5) * 3, z1 = zb - 1 - l, vx = (a.r() - 0.5) * 1.2, r = on ? 1.15 : 0.95; cs.push(f.hu([x, 0.4, zt], [x, y, zb + 0.5], 1.15, r), f.hu([x, y, zb + 0.5], [x + vx * 0.4 + 0.35, y + 0.5, zb - 1 - l * 0.5], r, r * 1.05), f.hu([x + vx * 0.4 + 0.35, y + 0.5, zb - 1 - l * 0.5], [x + vx, y + 0.2, z1], r * 1.05, r * 0.55)); } };
    caida(-18, -8, (u) => 17 + Math.sin(u * PI) * 9 - u * 5, 9); caida(6.8, 12, (u) => 11 + Math.sin(u * PI) * 6 - u * 2, 5);
    f.masa(cs, { mat: 'cu_tela_blanca', suave: 0.75, tono: -0.13 });
    for (const [x, z, l, w] of [[-14.6, zb - 9, 5.4, 1.5], [-13.2, zb - 15, 3.6, 1.1], [9.2, zb - 7.5, 2.8, 0.9]]) f.elip(x, T / 2 + 2, z, w, 0.8, l, { mat: 'ext_sangre', tono: -0.02 }); }
  // la zarza que sube por el fuste, con sus espinas y las rosas que nadie plantó
  { let p: V3 | null = null; const n = 38; for (let i = 0; i <= n; i++) { const t = i / n, an = 2.5 + t * 8.6, z = 13 + t * 48, r = z < 34 ? 11.8 - Math.max(0, (z - 27) * 0.78) : 7 - t * 0.6, q: V3 = [Math.cos(an) * r, Math.sin(an) * r, z + Math.sin(i * 1.7) * 0.5]; if (p) { f.palo(p, q, 1.05 - t * 0.35, { mat: 'mu_corteza', tono: 0.04 }); if (i % 2 === 0) f.palo(q, [q[0] * 1.22, q[1] * 1.22, q[2] + 1.8], 0.42, { mat: 'mu_corteza', r1: 0.08, tono: 0.08 }); if (i % 2 === 1) for (const k of [-1, 1]) f.elip(q[0] * 1.13 + k * 0.9, q[1] * 1.13, q[2] - 0.5 + k * 0.7, 1.15, 0.9, 0.55, { mat: 'abo_hiedra', tono: 0.18, giro: a.r() * 180, incl: (a.r() - 0.5) * 60 });
      if (i % 5 === 3 && q[1] > -3) { const c: V3 = [q[0] * 1.2, q[1] * 1.2, q[2] + 1.1]; for (let k = 0; k < 4; k++) { const b = (k / 4) * TAU + a.r(); f.elip(c[0] + Math.cos(b) * 0.55, c[1] + 0.2, c[2] + Math.sin(b) * 0.5, 0.8, 0.6, 0.62, { mat: 'tela_roja', tono: -0.16 + k * 0.07, giro: a.r() * 90, incl: a.r() * 60 }); } f.esf(c[0], c[1] + 0.55, c[2], 0.42, { mat: 'tela_roja', tono: -0.3 }); } } p = q; } }
  // hiedra y musgo del lado de la lluvia
  hiedra(f, [[-10.6, 8, 12], [-10.2, 9.6, 18], [-9, 10, 24], [-9.6, 9.8, 30]], 5, 'abo_hiedra'); hiedra(f, [[-11, 5, 13], [-11.4, 1, 22], [-10.9, -2, 31]], 5, 'abo_hiedra');
  for (let i = 0; i < 34; i++) { const n = Math.floor(a.r() * 3), [R, z, h] = gradas[n], t = PI * (0.5 + a.r() * 0.75); f.elip(Math.cos(t) * (R - 0.6), Math.sin(t) * (R - 0.6), z + h - 0.3 - a.r() * 1.6, 1.4 + a.r() * 1.5, 1.2 + a.r(), 0.7 + a.r() * 0.6, { mat: 'abo_musgo', tono: 0.12 + a.r() * 0.16, giro: a.r() * 180 }); }
  musgo(f, 6, -19, -4, T / 2, zb + 2.2, zb + 3.6, 'abo_musgo');
  // el remate caído, al pie de las gradas, con su pedazo de brazo
  { const s = f.sub(24, 17, 1.2, 28, 74, 'x'); remate(s.sub(0, 0, 2)); bloque(s, 0, 0, -7, W, T, 6, { mat: L, j: 0.9, b: 1 }); }
  for (const [x, y, t] of [[18, 22, 2.4], [28.5, 11, 1.8], [15, 25.4, 1.5], [29, 20, 1.4]]) bloque(f, x, y, -0.3, t * 1.3, t, t * 0.8, { mat: L, giro: a.r() * 90, j: 0.8, b: 0.5 });
  // las velas de los que pasan: las de esta noche arden, las otras son cera vieja que chorrea por la grada
  { const K = 0.62, una = (x: number, y: number, z: number, h: number, r: number, enc: boolean) => vela(f.sub(x, y, z).esc(K), 0, 0, 0, h / K, r / K, 0, 8, a.r() * 8, enc);
    for (const [x, h, e] of [[-2, 2.6, 1], [-0.4, 1.5, 1], [1.3, 3.2, 1], [2.6, 1.8, 0]] as number[][]) una(x, 9.9 + Math.abs(x) * 0.12, 15.6, h, 0.55, !!e);
    const fila = (R: number, z: number, xa: number, xb: number, n: number, arden: number) => { for (let i = 0; i < n; i++) { const x = xa + ((xb - xa) * (i + 0.2 + a.r() * 0.6)) / n, cerca = 1 - Math.abs(x) / Math.max(-xa, xb); una(x, R - 2.4 - a.r() * 2.6, z, 1 + a.r() * 1.6 + cerca * 2.2, 0.5 + a.r() * 0.22, a.r() < arden * (0.55 + cerca * 0.6)); } };
    fila(19.6, 8.6, -8.6, 8.8, 11, 0.95); fila(25.5, 4.4, -10.4, 11, 13, 0.85);
    for (const [x, R, z, l] of [[-3.4, 19.5, 8.5, 3.2], [0.8, 19.6, 8.5, 2.4], [4.6, 19.5, 8.4, 2.8], [-5.8, 25.4, 4.3, 2.6], [-0.6, 25.5, 4.3, 3.1], [5.2, 25.4, 4.2, 2.4]]) { f.elip(x, R - 1.6, z + 0.2, 2.4, 1.7, 0.42, { mat: 'mu_cera', tono: -0.06 }); f.palo([x, R - 0.2, z + 0.1], [x + 0.25, R + 0.3, z - l], 0.55, { mat: 'mu_cera', r1: 0.38, tono: 0.02 }); }
    calavera(f.sub(12.2, 20.6, 4.5, 74).esc(0.8), 2.9); una(12, 20.4, 9, 1.2, 0.55, true); }
  // el que llegó hasta acá: sentado contra la primera grada, con el manto todavía puesto, el bordón caído y el farol apagado
  { const s = f.sub(-16.5, 24.2, 0, 16).esc(0.62); esqueletoSentado(s); const cs: Comp[] = []; cs.push(s.bu([0, -3, 25.5], [5.4, 4.2, 6.2]), s.hu([0, -4, 30], [0, -6, 21], 3.4, 4.6), s.bu([0, -3.4, 18.5], [9, 4.6, 4.4])); for (const l of [-1, 1]) cs.push(s.hu([l * 7.4, -1.6, 19.5], [l * 9.6, 1.4, 9], 3, 3.4), s.hu([l * 9.6, 1.4, 9], [l * 11, 6, 1.6], 3.4, 3.8)); cs.push(s.bu([0, -4, 4], [13, 7, 4.4]), s.hu([0, -5, 18], [0, -5, 4], 8, 9)); s.masa(cs, { mat: 'cu_tela_parda', suave: 1.6, tono: -0.24 }); s.elip(0, 1.6, 26, 3.9, 3.4, 4.7, { mat: 'negro', tono: 0.05 }); calavera(s.sub(0.9, 2.6, 21.8, 98).sub(0, 0, 0, 0, -20, 'y'), 3.5, 'mu_hueso', true, -0.06); }
  f.palo([-27, 24, 1], [-13, 32, 1.6], 0.75, { mat: 'mu_madera' }); f.esf(-27.4, 23.8, 1.2, 1.2, { mat: 'mu_madera', tono: 0.06 });
  { const s = f.sub(-24.5, 29.5, 0, 24, 82, 'x'); s.cil(0, 0, 0, 1.9, 0.7, { mat: 'mu_hierro' }); s.cil(0, 0, 0.7, 1.5, 3.4, { mat: 'negro', tono: 0.14 }); for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU; s.palo([Math.cos(t) * 1.7, Math.sin(t) * 1.7, 0.5], [Math.cos(t) * 1.7, Math.sin(t) * 1.7, 4.4], 0.3, { mat: 'mu_hierro' }); } s.cil(0, 0, 4.2, 2, 1.2, { mat: 'mu_hierro', r1: 0.5 }); }
  // atrás, la reja vencida que alguna vez la cerró, y dos lápidas de los que quisieron quedarse cerca
  for (let i = 0; i <= 15; i++) { const t = PI * (1.06 + (i / 15) * 0.88), R = 33, x = Math.cos(t) * R, y = Math.sin(t) * R * 0.82, falta = i === 5 || i === 6, inc = i === 4 ? 26 : i === 7 ? -18 : (a.r() - 0.5) * 9; if (falta) continue; const s = f.sub(x, y, 0, (t * 180) / PI + 90, inc, 'y'); s.palo([0, 0, -1], [0, 0, 13.5], 0.62, { mat: 'mu_hierro' }); punta(s, 0, 0, 13.2, 3.6, 1.7, 'mu_hierro'); if (i < 15 && i !== 4) for (const z of [3.4, 10.8]) { const t1 = PI * (1.06 + ((i + 1) / 15) * 0.88); f.palo([x, y, z], [Math.cos(t1) * R, Math.sin(t1) * R * 0.82, z + (a.r() - 0.5) * 0.8], 0.45, { mat: 'mu_hierro', tono: -0.04 }); } }
  for (const [x, y, gi, inc, h] of [[-27.5, -9, 14, 9, 15], [28.5, -3, -16, -12, 12.5]] as number[][]) { const s = f.sub(x, y, -1, gi, inc, 'x'); s.prisma(ojiva(10, h * 0.62, 0.8, 4, 0), -1.4, 1.4, { mat: 'abo_lapida', tono: 0.04 }); s.prisma(ojiva(7.6, h * 0.5, 0.8, 4, 1.6), 1.2, 1.75, { mat: 'abo_lapida', tono: -0.12 }); letras(s, -2.9, 2.9, 1.8, h * 0.62, 4, 'abo_lapida', 1.9, 0.8); }
  // las cruces de palo de los caminantes, atadas con un trapo
  for (const [x, y, gi, inc, h] of [[-31, 8, 12, 10, 12], [-26.5, 14, -20, -14, 9], [31.5, 5.5, 20, 9, 10]] as number[][]) { const s = f.sub(x, y, -0.6, gi, inc, 'y'); s.palo([0, 0, 0], [0.4, 0, h], 0.8, { mat: 'mu_madera', r1: 0.55 }); s.palo([-h * 0.32, 0.4, h * 0.68], [h * 0.34, 0.4, h * 0.72], 0.6, { mat: 'mu_madera', r1: 0.45 }); s.esf(0.2, 0.5, h * 0.7, 1.15, { mat: 'tela_roja', tono: -0.05 }); s.palo([0.2, 0.8, h * 0.68], [1.4, 1.4, h * 0.36], 0.45, { mat: 'tela_roja', r1: 0.2 }); }
  // el pasto que se arrima y los cuervos, que ya saben
  for (let i = 0; i < 26; i++) { const t = a.r() * TAU, d = 27 + a.r() * 9, p = f.P(Math.cos(t) * d, Math.sin(t) * d * 0.84, 0); if (Math.sin(t) > 0.75 && Math.abs(Math.cos(t)) < 0.4) continue; mata(a, ps, p[0], p[1], 4 + Math.floor(a.r() * 4), 3.5 + a.r() * 4.5, a.r() < 0.7 ? 'ext_pasto' : 'pasto'); }
  disco(a, ps, ...(f.P(-12, 28, 0.35).slice(0, 2) as [number, number]), 0.3, 5.5, 3, 0.5, 'ext_sangre', { giro: -30, ruido: 0.3, tono: -0.05 });
  cuervo(f.sub(0.4, 0, zb + 24.6, 118).esc(0.86), 'grazna'); cuervo(f.sub(-15.6, 0.4, zb + W / 2 + 2.2, 40).esc(0.78), 'posado'); cuervo(f.sub(19.5, 27, 0.4, 196).esc(0.8), 'picotea');
  const c = f.P(0, 20, 13); return { piezas: ps, resplandor: { c: [c[0] * 2.4, c[1] * 2.4, c[2] * 2.4], r: 66, color: '#ffb05a' } } as Escena;
}
