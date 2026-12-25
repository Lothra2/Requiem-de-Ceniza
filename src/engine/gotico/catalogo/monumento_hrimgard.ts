import { registrar, type V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido, type Comp } from '../render';
import { G, raiz, bajoTierra, bloque, llama, figuraVelada, calavera, cadena } from '../kit_muerte';
import { muroDeEscudos, trineoDeLosMonjes, sueltosViejos } from './sueltos_dia25';
import { registrarMonumento, deAvenida } from './monumentos_kit';
import { glaciar, portal, aleros } from './glaciar';

/**
 * La Boca del Aliento (acto 4, El Paso del Glaciar; baja a `a4_hielo1`, las Cuevas del Aliento Helado). Canon: hace trescientos
 * años los monjes subieron un pedazo de la brasa a Hrimgard y los jarls lo enterraron en el hielo, donde el glaciar respira.
 * No es un edificio: es el glaciar entero, una pared de hielo azul de seracs y prismas que sube en tres escalones hacia atrás,
 * y al pie el frente de granito que los jarls tallaron en la roca viva: dos jambas monolíticas con la sierpe de runas, el
 * dintel, las dos hachas cruzadas del jarl con el escudo en la cruz y, adentro, la boca azul por donde sale el frío. En la cara
 * del glaciar quedó el barco del último jarl, preso en el hielo a media altura, con la proa de dragón afuera y su faro encendido
 * (el que los de abajo ven de noche). Nada de naves, techos, agujas ni rosetones: hielo, roca tallada y un barco.
 *
 * Sueltos en el atrio (monumentos.ts): los dos jarls de granito de pie con la espada clavada (`mon_hr_jarl`), los braseros de
 * hierro de la boca (`mon_hr_brasero`), el muro de escudos de los que murieron guardándola (`mon_hr_escudos`) y el trineo de los
 * monjes con el relicario vacío (`mon_hr_trineo`).
 */
const M = MATERIALES;
const TAU = Math.PI * 2;
/** Hielo de glaciar: estratos horizontales que ondulan (cada invierno una capa), el azul hondo en las grietas y lo blanco arriba. */
M.mon_hr_hielo = {
  rampa: ['#0a1a2a', '#11283e', '#1a3a55', '#244e6c', '#316583', '#43809b', '#5c9bb2', '#7fb7c8', '#a9d2dc', '#d4ecf0'], ruido: 0.18, escala: 0.12, brillo: 0.55,
  patron: (p, n) => {
    if (n[2] > 0.55) return 0.1 + (n[2] - 0.55) * 0.7 + (ruido(p[0] * 0.03, p[1] * 0.012, 1) - 0.5) * 0.3 + (Math.sin(p[0] * 0.05 + ruido(p[0] * 0.01, p[1] * 0.01, 2) * 6) > 0.7 ? -0.12 : 0);
    const ond = Math.sin(p[0] * 0.02 + p[1] * 0.017) * 6 + (ruido(p[0] * 0.01, p[1] * 0.01, 3) - 0.5) * 14, capa = (p[2] + ond) / 9;
    const banda = (ruido(Math.floor(capa) * 1.7, 2, 5) - 0.5) * 0.34, filo = capa - Math.floor(capa) < 0.12 ? -0.22 : 0;
    const veta = ruido(p[0] * 0.04 + p[1] * 0.04, p[2] * 0.008, 7) > 0.7 ? -0.28 : 0;
    return banda + filo + veta - 0.22 + Math.min(0.46, Math.max(0, p[2] / 600));
  },
};
/** La pared rota: estrías a plomo (el hielo que cayó en láminas) y el azul viejo y turbio abajo. */
M.mon_hr_pared = {
  rampa: ['#071422', '#0d2034', '#15304a', '#1f4462', '#2b5b7c', '#3c7596', '#5592ae', '#76b0c6', '#a2cfdc', '#d0ecf2'], ruido: 0.14, escala: 0.12, brillo: 0.7,
  patron: (p, n) => {
    if (n[2] > 0.55) return 0.08 + (n[2] - 0.55) * 0.7 + (ruido(p[0] * 0.03, p[1] * 0.012, 1) - 0.5) * 0.3;
    const hn = Math.hypot(n[0], n[1]) || 1, uu = (-p[0] * n[1] + p[1] * n[0]) / hn;
    const estria = (ruido(uu * 0.35, 1, p[2] * 0.01) - 0.5) * 0.5 + (Math.sin(uu * 0.9 + ruido(uu * 0.05, p[2] * 0.02, 3) * 4) > 0.82 ? 0.18 : 0);
    return estria * 0.6 - 0.28 + Math.min(0.42, Math.max(0, p[2] / 520));
  },
};
M.mon_hr_grieta = { rampa: ['#010306', '#03080f', '#060f1c', '#0a182b', '#10233c'], ruido: 0.3, escala: 0.2 };
M.mon_hr_serac = { rampa: ['#0e2236', '#173450', '#22496a', '#2f6184', '#437c9e', '#5e9ab6', '#86bccc', '#b6dce4', '#e2f4f6'], ruido: 0.16, escala: 0.12, brillo: 0.7 };
M.mon_hr_nieve = { rampa: ['#4c5966', '#677582', '#84919c', '#a1acb4', '#bcc5cb', '#d4dadd', '#e8ecee'], ruido: 0.14, escala: 0.12 };
/** Basalto del pie: negro azulado con la escarcha en lo que mira arriba. */
M.mon_hr_roca = { rampa: ['#07080a', '#0f1114', '#181b20', '#22262c', '#2d323a', '#3a4049', '#4a515b'], ruido: 0.3, escala: 0.22, patron: (p, n) => (n[2] > 0.6 ? 0.35 : 0) + (ruido(p[0] * 0.08, p[1] * 0.08, p[2] * 0.2) - 0.5) * 0.3 + (ruido(p[0] * 0.02, p[1] * 0.02, p[2] * 0.07) > 0.66 ? -0.2 : 0) };
/** Granito gris de la talla, con la escarcha en las repisas y las juntas de los sillares del frente. */
M.mon_hr_granito = {
  rampa: ['#0d0e10', '#1a1c1f', '#292c30', '#3a3e43', '#4d5157', '#61666c', '#767b81', '#8c9197', '#a3a8ad', '#babfc3'], ruido: 0.26, escala: 0.3,
  patron: (p, n) => {
    if (n[2] > 0.6) return 0.3 + (ruido(p[0] * 0.1, p[1] * 0.1, 2) - 0.5) * 0.14;
    const hn = Math.hypot(n[0], n[1]) || 1, uu = (-p[0] * n[1] + p[1] * n[0]) / hn, fila = Math.floor(p[2] / 22), u = uu + fila * 19, L = 34 + ruido(fila, 1, 1) * 30, r = u / L - Math.floor(u / L), t = p[2] / 22 - fila;
    const borde = Math.min(t * 22, (1 - t) * 22, r * L, (1 - r) * L);
    // (la junta: el canto hondo oscuro y la escarcha que se juntó adentro)
    if (borde < 0.8) return -0.55;
    if (borde < 2) return 0.34 - t * 0.2;
    return (ruido(Math.floor(u / L) * 2.3, fila * 1.3, 4) - 0.5) * 0.36 + (borde < 3.4 ? -0.1 : 0) + (ruido(p[0] * 0.03, p[1] * 0.03, p[2] * 0.012) > 0.64 ? -0.16 : 0);
  },
};
M.mon_hr_claro = { rampa: ['#1c1e21', '#2c2f33', '#3e4247', '#53585e', '#6a6f76', '#82878e', '#9a9fa5', '#b1b5ba', '#c6c9cc'], ruido: 0.22, escala: 0.26, patron: (p, n) => (n[2] > 0.6 ? 0.2 : 0) + (ruido(p[0] * 0.06, p[1] * 0.06, p[2] * 0.06) - 0.5) * 0.24 };
M.mon_hr_oscuro = { rampa: ['#060708', '#0d0f11', '#15181b', '#1e2226', '#282d32', '#33393f', '#40474e'], ruido: 0.26, escala: 0.26, patron: (p, n) => (n[2] > 0.6 ? 0.3 : 0) + (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.24 };
M.mon_hr_talla = { rampa: ['#0d0e10', '#1a1c1f', '#292c30', '#3a3e43', '#4d5157', '#61666c', '#767b81', '#8c9197', '#a3a8ad'], ruido: 0.24, escala: 0.26, patron: (p, n) => (n[2] > 0.6 ? 0.28 : 0) + (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.2 };
/** Las runas que todavía brillan frío y la boca del aliento (lo hondo azul, con su luz). */
M.mon_hr_runa = { rampa: ['#0a2a3a', '#145070', '#2382a6', '#46b4d6', '#8ae0f4', '#d0f8ff'], ruido: 0.3, escala: 0.3, emite: true };
M.mon_hr_aliento = { rampa: ['#02060c', '#061424', '#0c2640', '#14405e', '#22607e', '#3a86a2', '#6ab4cc'], ruido: 0.5, escala: 0.2, emite: true };
/** El barco: roble alquitranado, la vela de rayas rojas y crudas, los escudos pintados. */
M.mon_hr_madera = { rampa: ['#0a0705', '#150e09', '#22170f', '#311f14', '#41291a', '#523421', '#634028'], ruido: 0.3, escala: 0.4, patron: (p) => (Math.sin(p[2] * 0.9 + ruido(p[0] * 0.05, p[1] * 0.05, 0) * 3) > 0.86 ? -0.3 : 0) + (ruido(p[0] * 0.3, p[1] * 0.3, p[2] * 0.06) - 0.5) * 0.24 };
M.mon_hr_rojo = { rampa: ['#1c0605', '#320b08', '#4c120c', '#681a11', '#842418', '#9e3120'], ruido: 0.3, escala: 0.3 };
M.mon_hr_crudo = { rampa: ['#2a2620', '#403a31', '#585044', '#706758', '#897e6c', '#a09580'], ruido: 0.3, escala: 0.3 };
M.mon_hr_amarillo = { rampa: ['#2a1d06', '#45300a', '#634610', '#835d16', '#a1741e', '#ba8a2a'], ruido: 0.3, escala: 0.3 };
M.mon_hr_bronce = { rampa: ['#140c05', '#28190a', '#402a12', '#5a3c1a', '#755024', '#8f6531', '#a87b42', '#c49556'], ruido: 0.25, escala: 0.3, brillo: 0.6 };
M.mon_hr_piel = { rampa: ['#0f0c0a', '#1d1813', '#2c241c', '#3d3226', '#4f4132', '#62513f'], ruido: 0.6, escala: 0.6 };
const SE = 'mon_hr_serac', NI = 'mon_hr_nieve', GR = 'mon_hr_granito', RU = 'mon_hr_runa', MA = 'mon_hr_madera', FE = 'mu_hierro', BR = 'mon_hr_bronce';

/** Prisma de hielo de seis caras con su punta, de `p` hacia `d` (unitario): radio `r`, largo `L`. */
function cristal(g: G, p: V3, d: V3, r: number, L: number, mat = SE, tono = 0) {
  const ax: V3 = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  let e1: V3 = [d[1] * ax[2] - d[2] * ax[1], d[2] * ax[0] - d[0] * ax[2], d[0] * ax[1] - d[1] * ax[0]]; const n1 = Math.hypot(...e1); e1 = [e1[0] / n1, e1[1] / n1, e1[2] / n1];
  const e2: V3 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]];
  const anillo = (t: number, rr: number) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * TAU; return [p[0] + d[0] * t + (e1[0] * Math.cos(a) + e2[0] * Math.sin(a)) * rr, p[1] + d[1] * t + (e1[1] * Math.cos(a) + e2[1] * Math.sin(a)) * rr, p[2] + d[2] * t + (e1[2] * Math.cos(a) + e2[2] * Math.sin(a)) * rr] as V3; });
  const b = anillo(0, r), m = anillo(L * 0.78, r * 0.92), tip: V3 = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L];
  g.poli([...b, ...m], { mat, tono }); g.poli([...m, tip], { mat, tono: tono + 0.08 });
}

// ================================================================== la obra
/** El glaciar roto con su boca, el portal de los jarls adentro, el barco preso y los que quedaron en el hielo (glaciar.ts). */
function armar(F: G, _v: string, f: number) {
  const p = 0.5 + 0.5 * Math.sin((f / 4) * TAU); glaciar(F, f); portal(F, f);
  return {
    der: { c: [20, 176, 70] as V3, r: 92 + p * 14, color: '#6ad0ff' },
    izq: { c: [-222, 50, 172] as V3, r: 74 + p * 12, color: '#ffa040' },
    medio: { c: [0, 168, 80] as V3, r: 100 + p * 10, color: '#6ad0ff' },
  };
}
registrarMonumento({
  id: 'mon_hrim', nombre: ['La Boca del Aliento', 'The Mouth of the Breath'], tema: 'nieve', cuadros: 1,
  piezas: [{ fr: 'atras', dx: -16, dy: -16, w: 12, h: 12 }, { fr: 'atras_i', dx: -16, dy: 0, w: 12, h: 20 }, { fr: 'atras_d', dx: 0, dy: -16, w: 20, h: 12 }, { fr: 'medio', dx: 0, dy: 0, w: 20, h: 20 }, { fr: 'izq', dx: 0, dy: 12, w: 20, h: 4 }, { fr: 'der', dx: 12, dy: 0, w: 4, h: 20 }],
  puerta: [10, 10],
  armar: (F, v, f) => { const r = armar(F, v, f); const o: Record<string, { c: V3; r: number; color: string }> = {}; for (const [k, l] of Object.entries(r)) { const [x, y] = deAvenida(l.c[0], l.c[1]); o[k] = { ...l, c: [x, y, l.c[2]] }; } return o; },
});

// ================================================================== los dos jarls de granito
/** El jarl de pie con la espada clavada y las dos manos en el pomo, la cabeza baja: el yelmo con nasal, la barba en trenzas,
 *  la cota hasta las rodillas y la capa con la piel sobre los hombros. La escarcha en lo que mira arriba y carámbanos. */
function jarl(g: G, viejo: boolean) {
  const a = g.a, ST = 'mon_hr_estatua', OS = 'mon_hr_estatua', J = (k: number) => (a.r() - 0.5) * 2 * k, S = g.esc(4.1).sub(0, 0, 6.6, 0);
  // el pedestal: tres hiladas de piedra sin escuadrar, gastadas, con la nieve en las repisas y las runas de su nombre
  for (const [z, h, w] of [[-3, 13, 74], [9, 11, 66], [19, 9, 58]] as V3[]) { const n = 5; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const x0 = -w + (2 * w * i) / n, x1 = -w + (2 * w * (i + 1)) / n - 1.2, c = g.sub(0, 0, 0, k * 90); if ((k === 1 || k === 2) && i === 2 && a.r() < 0) continue; c.poli([[x0 + J(1), w - 30, z], [x1 + J(1), w - 30, z], [x0 + J(1), w + J(1.6), z], [x1 + J(1), w + J(1.6), z], [x0 + 1, w - 30, z + h], [x1 - 1, w - 30, z + h], [x0 + 1.2, w - 1.6 + J(1), z + h + J(0.8)], [x1 - 1.2, w - 1.6 + J(1), z + h + J(0.8)]], { mat: 'mon_hr_talla', tono: J(0.07) }); } g.caja(0, 0, z, (w - 20) * 2, (w - 20) * 2, h, { mat: 'mon_hr_talla' }); }
  for (let i = 0; i < 26; i++) { const k = i % 4, w = [74, 66, 58][i % 3], z = [10.4, 20.2, 28.4][i % 3], x = J(w - 8), c = g.sub(0, 0, 0, k * 90); c.elip(x, w - 5, z, 11 + a.r() * 9, 5 + a.r() * 3, 2.4 + a.r() * 1.4, { mat: 'gl_nieve', tono: J(0.04) }); }
  for (let i = 0; i < 9; i++) { const x = -40 + i * 10, y = 67.4, z = 11; g.palo([x, y, z], [x, y, z + 7], 0.8, { mat: RU }); if (i % 2) g.palo([x, y, z + 6.6], [x + 3.4, y, z + 4], 0.7, { mat: RU }); if (i % 3 !== 1) g.palo([x, y, z + 3.6], [x - 3.2, y, z + 6], 0.7, { mat: RU }); if (i % 4 === 2) g.palo([x, y, z + 1], [x + 3.2, y, z + 3.4], 0.7, { mat: RU }); }
  // el manto: una sola caída de piedra desde los hombros hasta el piso, con pliegues hondos que se abren abajo
  const an = (z: number) => { const t = z / 56; return [12.6 - 1.6 * Math.sin(t * 2.6) - 2.0 * t * t, 9.6 - 1.2 * Math.sin(t * 2.6) - 2.2 * t * t]; };
  { const C: Comp[] = []; C.push(S.hu([0, -1, 6], [0, -1.6, 50], 8.6, 6.6), S.bu([0, -1.4, 52], [11.4, 6.6, 6.2])); for (let i = 0; i < 22; i++) { const t = 0.42 + (i / 21) * (TAU - 0.84) + Math.PI / 2, [rx0, ry0] = an(0), [rx1, ry1] = an(54), ab = 0.88 + a.r() * 0.18, q0: V3 = [Math.cos(t) * rx0 * ab, Math.sin(t) * ry0 * ab, 0.4], q1: V3 = [Math.cos(t + J(0.05)) * rx0 * 0.84, Math.sin(t) * ry0 * 0.84, 22], q2: V3 = [Math.cos(t) * rx1 * 0.92, Math.sin(t) * ry1 * 0.86 - 0.6, 53]; C.push(S.hu(q0, q1, 1.9 + a.r() * 0.7, 1.5), S.hu(q1, q2, 1.5, 1.1)); } S.masa(C, { mat: OS, suave: 0.9 }); }
  // la túnica y la cota que asoman adelante, el cinto y las botas
  { const C: Comp[] = [S.hu([0, 2.6, 9], [0, 2.2, 44], 6.6, 6.2), S.bu([0, 3, 47], [8.4, 4.8, 7])]; for (let i = 0; i < 7; i++) C.push(S.hu([-5.4 + i * 1.8, 8.4 - Math.abs(i - 3) * 0.5, 7], [-4 + i * 1.33, 7.0 - Math.abs(i - 3) * 0.3, 36], 0.95, 0.75)); S.masa(C, { mat: ST, suave: 0.7, tono: -0.05 }); for (const s of [-1, 1]) S.masa([S.bu([s * 4.2, 8.6, 1.7], [2.5, 4.4, 1.9]), S.hu([s * 4.2, 5.4, 2], [s * 4, 4.4, 10], 2.5, 2.7)], { mat: ST, suave: 0.8, tono: -0.03 }); S.masa([S.hu([-6.6, 6.0, 37.6], [0, 8.8, 36.6], 1.25), S.hu([0, 8.8, 36.6], [6.6, 6.0, 37.6], 1.25)], { mat: ST, suave: 0.5, tono: 0.07 }); }
  // los brazos: bajan por dentro del manto y se juntan sobre el pomo
  for (const s of [-1, 1]) { const roto = viejo && s < 0; const C: Comp[] = [S.bu([s * 10.8, -0.6, 53], [4.0, 4.4, 4.4]), S.hu([s * 11.2, -0.2, 52], [s * 11.6, 3.6, 41.6], 3.3, 2.9)]; if (!roto) C.push(S.hu([s * 11.6, 3.6, 41.6], [s * 3.4, 11.4, 41.4], 2.8, 2.1)); S.masa(C, { mat: ST, suave: 0.9 }); if (!roto) { S.cil(s * 5.6, 9.6, 41.4, 2.6, 2.8, { mat: ST, tono: 0.08, eje: [s * 0.72, -0.69, 0] }); const m: Comp[] = [S.bu([s * 1.2, 12, 42.4 + (s > 0 ? 1.7 : 0)], [2.7, 2.1, 1.5])]; for (let k = 0; k < 4; k++) m.push(S.hu([s * (2.6 - k * 1.35), 13.2, 43 + (s > 0 ? 1.7 : 0)], [s * (2.4 - k * 1.3), 14.2, 41 + (s > 0 ? 1.7 : 0)], 0.68, 0.6)); S.masa(m, { mat: ST, suave: 0.4, tono: 0.05 }); } }
  // la piel sobre los hombros: mechones de piedra
  { const C: Comp[] = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { const t = -0.16 + (i / 16) * (Math.PI + 0.32) + Math.PI, R = 9.6 + r * 1.5, x = Math.cos(t) * R, y = Math.sin(t) * (R * 0.60) + 1.4, z = 57.6 - r * 2.7 + J(0.3); C.push(S.hu([x * 0.88, y * 0.88, z], [x * 1.13 + J(0.4), y * 1.13, z - 4.2 - a.r() * 1.4], 1.35, 0.45)); } S.masa(C, { mat: ST, suave: 0.45, tono: 0.03 }); }
  // la espada clavada: ancha, con el canal, la cruz y el pomo
  S.poli([[-2.3, 12.4, 37], [2.3, 12.4, 37], [-2.3, 13.2, 37], [2.3, 13.2, 37], [0, 13.7, 37], [0, 11.9, 37], [-1.5, 12.4, 4], [1.5, 12.4, 4], [-1.5, 13.2, 4], [1.5, 13.2, 4], [0, 12.8, -1]], { mat: 'mon_hr_claro', tono: 0.12 }); S.masa([S.hu([-7.6, 12.8, 36.8], [0, 12.8, 38], 1.1, 1.3), S.hu([0, 12.8, 38], [7.6, 12.8, 36.8], 1.3, 1.1)], { mat: ST, suave: 0.4, tono: 0.08 }); S.palo([0, 12.8, 38], [0, 12.8, 46], 1.05, { mat: ST }); S.elip(0, 12.8, 47.4, 2.2, 1.6, 2.1, { mat: ST, tono: 0.1 });
  // la cabeza: ceño hondo, nariz larga, la barba en dos trenzas gruesas que bajan por el pecho
  const C0 = S.sub(0, 1.9, 64.2, 0, viejo ? 15 : 9), c: Comp[] = [C0.bu([0, -0.4, 0.6], [4.1, 4.5, 5]), C0.hu([0, 0.2, -4], [0, -0.6, -9], 3.3, 4.2), C0.bu([0, 2.9, -2.3], [3.0, 2.3, 2.6]), C0.hu([-2.9, 3.4, 1.9], [2.9, 3.4, 1.9], 0.95), C0.hu([0, 3.9, 1.7], [0, 5.4, -1.3], 0.78, 1.0)]; for (const s of [-1, 1]) c.push(C0.bu([s * 2.5, 2.9, -0.8], [1.35, 1.5, 1.2])); C0.masa(c, { mat: ST, suave: 0.7, tono: 0.05 }); for (const s of [-1, 1]) C0.elip(s * 1.75, 3.75, 0.65, 1.05, 0.7, 0.62, { mat: 'mon_hr_oscuro', tono: -0.2 });
  { const b: Comp[] = [C0.bu([0, 3.5, -5.2], [3.9, 2.3, 3.4]), C0.hu([0, 4.0, -6], [0, 5.6, -13], 3.3, 2.7)]; for (const s of [-1, 1]) { b.push(C0.hu([s * 0.5, 5.2, -2.7], [s * 3.7, 4.3, -6.6], 1.05, 0.5)); for (let i = 0; i < 6; i++) b.push(C0.bu([s * (1.7 + (i % 2) * 0.3), 6.2 + i * 0.35, -13.4 - i * 2.1], [1.55 - i * 0.07, 1.3, 1.45])); } for (let i = 0; i < 6; i++) b.push(C0.hu([-2.6 + i * 1.05, 5.0, -5.4], [-2.2 + i * 0.88, 6.7, -12.6], 0.7, 0.55)); C0.masa(b, { mat: ST, suave: 0.45, tono: 0.02 }); for (const s of [-1, 1]) C0.cil(s * 1.8, 8.2, -26.4, 1.25, 1.4, { mat: ST, tono: 0.1 }); }
  // el yelmo con su cresta, la banda, el nasal, las carrilleras y las alas de cuervo quebradas
  { const h: Comp[] = [C0.bu([0, -0.4, 3.2], [4.9, 5.2, 4.6]), C0.hu([0, -0.4, 6], [0, -0.6, 9.6], 2.6, 0.7), C0.hu([0, 4.7, 3], [0, 5.0, -0.9], 0.72, 0.62)]; for (const s of [-1, 1]) h.push(C0.bu([s * 4.0, 0.9, -1.6], [0.95, 2.7, 3.3])); C0.masa(h, { mat: ST, suave: 0.6, tono: 0.1 }); for (let i = 0; i < 20; i++) { const t0 = (i / 20) * TAU, t1 = ((i + 1) / 20) * TAU; C0.palo([Math.cos(t0) * 5.0, -0.4 + Math.sin(t0) * 5.3, 2.3], [Math.cos(t1) * 5.0, -0.4 + Math.sin(t1) * 5.3, 2.3], 0.72, { mat: ST, tono: 0.14 }); } for (const s of [-1, 1]) { if (viejo && s > 0) continue; for (let k = 0; k < 4; k++) C0.poli([[s * 4.9, -1 - k * 0.5, 3.4 + k * 0.5], [s * 5.7, -1.4 - k * 0.5, 3.4 + k * 0.5], [s * 4.9, -2.4 - k * 0.5, 4.4 + k * 0.4], [s * (8.6 - k * 0.5), -4.4 - k * 1.1, 12.4 - k * 2.0], [s * (8.0 - k * 0.5), -3.4 - k * 1.1, 11.6 - k * 2.0], [s * 5.6, -0.4 - k * 0.5, 4.2 + k * 0.4]], { mat: ST, tono: 0.05 - k * 0.03 }); } }
  // la nieve que se le juntó y el hielo de la barba, las manos y el manto
  C0.elip(0, -1.4, 7.4, 3.0, 3.2, 1.3, { mat: 'gl_nieve' }); for (const s of [-1, 1]) { S.elip(s * 9.6, -1.2, 58.0, 4.6, 4.6, 1.7, { mat: 'gl_nieve', incl: s * 24, inclEje: 'y' }); S.elip(s * 12.2, -0.4, 55.6, 2.6, 3.4, 1.2, { mat: 'gl_nieve', incl: s * 44, inclEje: 'y' }); S.elip(s * 7.4, 8.4, 43.8, 3.6, 2, 0.9, { mat: 'gl_nieve' }); } S.elip(0, 12.6, 46, 3.2, 2, 0.9, { mat: 'gl_nieve' }); aleros(S, [-9, 7.6, 39.8], [-3, 11.6, 39.8], viejo ? 0 : 7, 5); aleros(S, [3, 11.6, 39.8], [9.6, 7.6, 39.8], 7, 5); aleros(C0, [-1.6, 6.6, -14], [1.6, 6.6, -14], 5, 6); aleros(S, [-7.2, 12.8, 36.2], [7.2, 12.8, 36.2], 7, 4);
  for (let i = 0; i < 14; i++) { const t = i / 13 * TAU, R = 13.4 + a.r() * 1.8; S.elip(Math.cos(t) * R, Math.sin(t) * R * 0.86, 0.1, 4 + a.r() * 2.6, 3 + a.r() * 2, 1.0 + a.r() * 0.8, { mat: 'gl_nieve', giro: a.r() * 180, tono: J(0.04) }); }
  if (viejo) { // el que se partió: le falta el antebrazo (caído al pie, la mano todavía cerrada) y una raja le baja por el pecho
    S.sub(-11.6, 3.8, 40.6, 20, 30).caja(0, 0, -3, 7, 7, 4, { mat: 'mon_hr_oscuro', resta: true }); let q: V3 = [3.4, 8.6, 50]; for (let i = 1; i <= 8; i++) { const w: V3 = [3.4 - i * 1.0 + J(0.9), 8.7 - i * 0.02, 50 - i * 2.8]; S.palo(q, w, 0.62, { mat: 'mon_hr_oscuro', resta: true }); q = w; } const P = g.sub(-42, 58, 30, 24, -8, 'y'); P.masa([P.hu([0, 0, 6], [36, 6, 7], 10.4, 8.4), P.bu([44, 7, 7], [9, 7, 6.4])], { mat: ST, suave: 3 }); for (let k = 0; k < 4; k++) P.palo([50, 2 + k * 3.6, 10], [53, 2 + k * 3.6, 3], 2.5, { mat: ST }); P.elip(16, 3, 15, 16, 7, 2.6, { mat: 'gl_nieve' }); for (let i = 0; i < 7; i++) trozoPiedra(g, -54 + i * 11, 66 + J(6), 5 + a.r() * 5, 28);
  }
}
/** Un cascote de la estatua. */
function trozoPiedra(g: G, x: number, y: number, s: number, z: number) { const a = g.a, P: V3[] = []; for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; P.push([x + Math.cos(t) * s * (0.8 + a.r() * 0.4), y + Math.sin(t) * s * (0.7 + a.r() * 0.4), z], [x + Math.cos(t) * s * 0.7, y + Math.sin(t) * s * 0.6, z + s * (0.7 + a.r() * 0.5)]); } g.poli(P, { mat: 'mon_hr_estatua', tono: (a.r() - 0.5) * 0.12 }); }
/** La piedra de los reyes: granito gastado por el viento, con el liquen y la escarcha en lo que mira arriba y el agua que le corrió por los pliegues. */
M.mon_hr_estatua = { rampa: ['#0b0d10', '#16191d', '#24282d', '#353a40', '#494f56', '#5f666d', '#777e85', '#91989e', '#adb3b8', '#c8ccd0'], ruido: 0.14, escala: 0.5, patron: (p, n) => { const hn = Math.hypot(n[0], n[1]) || 1, u = (-p[0] * n[1] + p[1] * n[0]) / hn; return 0.10 + (ruido(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) - 0.5) * 0.26 + (ruido(p[0] * 0.4, p[1] * 0.4, p[2] * 0.4) - 0.5) * 0.18 - Math.max(0, ruido(u * 0.22, p[2] * 0.012, 5) - 0.6) * 0.9 + (n[2] > 0.62 ? 0.26 : n[2] < -0.3 ? -0.12 : 0) + (ruido(p[0] * 0.11, p[1] * 0.11, p[2] * 0.11) > 0.72 ? 0.10 : 0); } };
registrar({
  id: 'mon_hr_jarl', nombre: ['Jarl de granito', 'Granite jarl'], tema: 'nieve', variantes: ['izq', 'der_viejo'], huella: [6, 6], bloquea: true,
  armar: (v, _f, a) => { const { ps, g } = raiz(a, -45); jarl(g, v === 'der_viejo'); bajoTierra(ps); return ps; },
});

// ================================================================== los braseros de hierro de la boca
registrar({
  id: 'mon_hr_brasero', nombre: ['Brasero de los jarls', 'Brazier of the jarls'], tema: 'nieve', variantes: ['encendido'], huella: [2, 2], bloquea: true, cuadros: 4, t: 3,
  armar: (_v, f, a) => {
    const { ps, g } = raiz(a), pp = 0.5 + 0.5 * Math.sin((f / 4) * TAU);
    bloque(g, 0, 0, 0, 26, 26, 8, { mat: GR, b: 1.4, j: 0.6 });
    for (let k = 0; k < 3; k++) { const t = (k / 3) * TAU; g.palo([Math.cos(t) * 11, Math.sin(t) * 11, 8], [Math.cos(t) * 4, Math.sin(t) * 4, 46], 1.4, { mat: FE }); }
    g.cil(0, 0, 44, 6, 8, { mat: FE, r1: 13 }); g.elip(0, 0, 52, 12, 12, 1.6, { mat: 'ext_carbon' });
    for (let k = 0; k < 4; k++) llama(g, (a.r() - 0.5) * 7, (a.r() - 0.5) * 7, 52, 4.6, 20 + a.r() * 7, f, 4, k);
    g.elip(0, 0, 8.2, 12, 12, 1.4, { mat: NI });
    bajoTierra(ps); return { piezas: ps, resplandor: { c: [0, 0, 64] as V3, r: 60 + pp * 10, color: '#ff9440' } };
  },
});

// ================================================================== el muro de escudos de los que murieron guardándola
registrar({
  id: 'mon_hr_escudos', nombre: ['El último muro de escudos', 'The last shield wall'], tema: 'nieve', variantes: ['helado'], huella: [5, 5], bloquea: true,
  armar: (_v, _f, a) => {
    if (!sueltosViejos()) return muroDeEscudos(a); // (25 dic: sueltos_dia25.ts)
    const { ps, g: g0 } = raiz(a), g = g0.sub(0, 0, 0, -18);
    g.elip(0, -6, 0, 40, 18, 7, { mat: NI });
    for (let i = 0; i < 6; i++) {
      const x = -30 + i * 12, caido = i === 2 || i === 5;
      if (!caido) { figuraVelada(g.sub(x, -4, 0), 34, { mat: 'mon_hr_talla', pose: 'pie', tono: -0.1 }); g.sub(x, 2, 18, 0, 90, 'x').cil(0, 0, 0, 7.4, 1.4, { mat: ['mon_hr_rojo', 'mon_hr_amarillo', 'mon_hr_crudo'][i % 3], tono: -0.1 }); g.esf(x, 3.6, 18, 1.6, { mat: BR }); g.palo([x + 3, -2, 0], [x + 6, 6, 46], 0.6, { mat: MA }); g.poli([[x + 5.6, 5, 44], [x + 6.4, 5, 44], [x + 5.6, 7, 44], [x + 6.4, 7, 44], [x + 6, 6.4, 52], [x + 6, 6.6, 52], [x + 6, 6.4, 52], [x + 6.2, 6.6, 52]], { mat: 'acero' }); }
      else { g.sub(x, 4, 1.4, 20, 0).cil(0, 0, 0, 7.4, 1.4, { mat: 'mon_hr_rojo', tono: -0.2 }); calavera(g.sub(x + 4, 0, 2, 40), 3.2, 'mu_hueso', true, -0.05); g.palo([x - 8, -4, 1], [x + 10, 6, 1.4], 0.6, { mat: MA }); }
      g.elip(x, -2, 30, 4, 3, 1, { mat: NI });
    }
    for (let k = 0; k < 10; k++) g.palo([-32 + k * 7, 8, 6], [-32 + k * 7 + 0.4, 8.4, 1], 0.4, { mat: SE, r1: 0.05 });
    bajoTierra(ps); return ps;
  },
});

// ================================================================== el trineo de los monjes con el relicario vacío
registrar({
  id: 'mon_hr_trineo', nombre: ['El trineo de los monjes', 'The monks\' sled'], tema: 'nieve', variantes: ['vacio'], huella: [5, 5], bloquea: true,
  armar: (_v, _f, a) => {
    if (!sueltosViejos()) return trineoDeLosMonjes(a); // (25 dic: sueltos_dia25.ts)
    const { ps, g: g0 } = raiz(a), g = g0.sub(0, 0, 0, -20);
    g.elip(0, 0, 0, 36, 24, 5, { mat: NI });
    for (const s of [-1, 1]) { g.palo([-26, s * 12, 3], [24, s * 12, 3], 1.4, { mat: MA }); g.palo([24, s * 12, 3], [32, s * 12, 12], 1.4, { mat: MA }); }
    g.caja(0, 0, 5, 52, 28, 2.4, { mat: MA, tono: 0.04 }); for (let k = 0; k < 4; k++) g.palo([-22 + k * 14, -12, 4], [-22 + k * 14, -12, 8], 1, { mat: MA });
    // el relicario de hierro, abierto, con las cadenas rotas y el hueco donde iba el pedazo
    bloque(g, 0, 0, 7.4, 24, 16, 14, { mat: FE, b: 0.8, j: 0.3 }); g.caja(0, 0, 18, 20, 12, 4, { mat: FE, resta: true });
    g.poli([[-12, -8, 21.4], [12, -8, 21.4], [-12, -9.6, 21.4], [12, -9.6, 21.4], [-12, -16, 36], [12, -16, 36], [-12, -17.4, 35], [12, -17.4, 35]], { mat: FE, tono: 0.05 });
    g.caja(0, 0, 19, 8, 6, 0.6, { mat: 'mon_hr_aliento', tono: 0.1 });
    cadena(g, [-12, 8, 14], [-26, 18, 0.6], 2, FE, 1.2); cadena(g, [12, 8, 14], [22, 20, 0.6], 2, FE, 1.2);
    // los dos monjes que lo subieron: uno de rodillas contra el relicario, otro caído en la nieve
    figuraVelada(g.sub(-22, -20, 0, 70), 32, { mat: 'mon_hr_crudo', pose: 'rodillas', tono: -0.2 }); g.elip(-22, -20, 24, 4, 4, 1.2, { mat: NI });
    figuraVelada(g.sub(26, -16, 2, 0, 80, 'y'), 32, { mat: 'mon_hr_crudo', pose: 'pie', tono: -0.25 });
    for (let i = 0; i < 6; i++) g.elip(-30 + a.r() * 60, -20 + a.r() * 40, 2, 6 + a.r() * 6, 4, 2, { mat: NI, giro: a.r() * 180 });
    bajoTierra(ps); return ps;
  },
});
void ruido; void cristal;
