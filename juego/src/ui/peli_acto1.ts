// El cierre del acto 1, «La brasa no», rehecho con los cuadros vivos (24 dic 2026; el de antes, ui/cine_acto1.ts con `__pelisViejas`). Unos 66 s:
//  pozo      el golpe final, en el pozo donde fue la pelea
//  mascara   una sola toma sin cortes: la cara de porcelana de Ilvara que se apaga, vela por vela, y la cámara que baja siguiendo la última luz hasta el incensario. La brasa no.
//  oria      Santa Oria se enciende por dentro de abajo arriba, revienta por el techo y las campanas doblan solas
//  vesperio  la brasa le pasa por encima; él la mira, da las gracias y se vuelve niebla
//  sur       cruza los colosos de Sahrim y se mete en el templo
//  marca     el héroe a oscuras, y la Marca que se calienta
//  sahrim    el acto que empieza
import { CINE_ACTO1 } from './cine_acto1';
import { linea, VIOLETA } from './cine_kit';
import { tomaCuadro, tomaMarca, tituloEncima, peli, sua, golpe, mez, lub } from './pelis_kit';
import { suben, chispas, nieve, motas, arena, cuervos, hojas, resplandor, claves, type V2, type V3 } from './cuadro_vivo';
import type { Texto, Toma } from './director';
import { tomaForja } from './escenas3d/toma';
import { POZO } from './escenas3d/a1_pozo';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(1, n, t0, t1, o), FUEGO: V3 = [1, 0.46, 0.15];
const vieja = (id: string) => CINE_ACTO1.tomas.find((t) => t.id === id)!;
/** Las ocho velas de la corona de Ilvara y cuándo se apaga cada una. */
const VELAS: [number, number, number][] = [[200, 158, 1.1], [570, 214, 1.7], [252, 96, 2.2], [539, 142, 2.6], [316, 56, 3.0], [489, 94, 3.35], [400, 46, 3.65], [506, 282, 1.4]];
/** Un punto de una curva de tres anclas. */
const cur = (a: V2, b: V2, c: V2, u: number): V2 => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];
const rumbo = (a: V2, b: V2, c: V2, u: number): V2 => [2 * (1 - u) * (b[0] - a[0]) + 2 * u * (c[0] - b[0]), 2 * (1 - u) * (b[1] - a[1]) + 2 * u * (c[1] - b[1])];

const pozo = vieja('pozo');
const tomas: Toma[] = [
  // el golpe, corto: lo que sigue ya no es una pelea
  ...tomaForja(POZO, { entra: 0.7, sale: 0, sonidos: [{ t: 0, id: 'organo_pozo', cine: true }, { t: 0.75, id: 'latido', cine: true }, { t: 1.15, id: 'grunido', vol: 0.55 }, { t: 1.3, id: 'fuego_lanzar', vol: 0.5, tono: 0.7 }, { t: 2.26, id: 'coro_muerte', cine: true }, { t: 3.75, id: 'golpe_carne', vol: 0.8 }, { t: 3.75, id: 'golpe', cine: true }, { t: 3.8, id: 'sub', cine: true }, { t: 4.9, id: 'golpe_metal', vol: 0.45, tono: 0.7 }] },
    { ...pozo, dur: 6.2, textos: [], sale: 0.35 }),
  tomaCuadro('mascara', 'j1', 16.5, (k, t, dur) => {
    k.camara([[0, 455, 250, 1.62, -1.6], [4.6, 446, 296, 1.98, -0.4], [6.9, 436, 520, 1.80, 0.8], [8.9, 500, 770, 1.60, 0.7], [12.0, 540, 1120, 1.78, 0], [dur, 546, 1168, 2.45, 0]]);
    k.px = claves([[0, -16], [5, 12], [10, -10], [dur, 10]], t); k.py = claves([[0, -8], [7, 6], [dur, -6]], t); k.piv = claves([[0, 0.42], [7, 0.5], [12, 0.8]], t); k.foco = claves([[0, 0.40], [6.5, 0.46], [9, 0.72], [12, 0.9]], t); k.desenfoque = 9;
    // se le va la luz: las velas de a una, la grieta de la cara, el pecho, las manos. La del incensario no
    let vivas = 0; for (const [x, y, q] of VELAS) { const v = t < q ? 1 + 0.15 * Math.sin(t * 11 + x) : 0; vivas += t < q ? 1 : 0; k.fuente(x, y, 30, v + 1.4 * golpe(t, q - 0.10, 9) * (t < q ? 1 : 0)); if (t > q && t < q + 3) k.dibuja((g) => { for (let i = 0; i < 7; i++) { const u = ((t - q) * 0.55 + i / 7) % 1, p = g.X(x + Math.sin(u * 7 + i) * 7 * u, y - 14 - u * 74, 0.36); g.S && resta(g, p, 10 + u * 22, (1 - u) * 0.10 * (1 - (t - q) / 3)); } }); }
    const cara = claves([[0, 1.02], [2.2, 0.9], [3.9, 0.8], [4.35, 1.6], [5.0, 0.03]], t) * (0.9 + 0.12 * Math.sin(t * 8) * Math.sin(t * 2.3)), pecho = claves([[0, 0.25], [4.9, 0.3], [6.3, 1.7], [7.7, 0.04]], t), mano = claves([[0, 0.5], [6.9, 0.25], [8.4, 1.8], [10.2, 0.05]], t), fuego = claves([[0, 0.4], [8.6, 0.45], [10.8, 0.85], [dur - 1.4, 1.1], [dur, 2.2]], t) * (0.92 + 0.1 * Math.sin(t * 9) + 0.10 * lub(t - 10.6));
    k.arde = claves([[0, 0.6], [5, 0.16]], t); k.fuente(448, 290, 96, cara); k.fuente(433, 556, 62, pecho); k.fuente(480, 806, 96, mano); k.fuente(824, 780, 110, claves([[0, 0.9], [4, 0.7], [5.4, 0]], t)); k.fuente(547, 1164, 120, fuego);
    const a = mez(0.95, 0.42, sua(0.8, 5, t)); k.amb = [a * 0.98, a, a * 1.08]; k.muerto = [0.12, 0.13, 0.17]; k.halo = 0.85;
    k.luz(547, 1160, 200, 330, FUEGO, 1.3 * fuego, true); k.luz(470, 340, 230, 150, FUEGO, 0.13 * cara); k.luz(330, 60, 220, 330, [1, 0.5, 0.2], 0.055 * vivas); k.luz(480, 830, 250, 170, FUEGO, 0.9 * mano); k.luz(433, 560, 220, 130, FUEGO, 0.8 * pecho);
    // la cabeza se le vence, el pecho deja de respirar y el incensario se mece cada vez menos
    k.pedazo(440, 280, 270, 260, { g: -0.075 * sua(3.6, 7, t) + 0.010 * Math.sin(t * 0.9) * (1 - sua(3, 5, t)), dy: 10 * sua(3.6, 7, t), gx: 430, gy: 500 }); k.pedazo(420, 600, 300, 250, { e: 0.012 * Math.sin(t * 1.9) * (1 - sua(3.4, 4.8, t)) }); k.pedazo(545, 1090, 190, 400, { g: 0.050 * Math.sin(t * 1.55 + 0.6) * mez(1, 0.45, sua(6, 14, t)), gx: 505, gy: 790 }); k.viento = 0.9;
    suben(k, 380, 1180, 22, 520, 420, { b: 0.5, a: 0.7 }); suben(k, 547, 1130, 22, 70, 260, { b: 0.9, sem: 90, a: sua(8, 11, t) }); motas(k, 480, 500, 420, 520, 60, [1, 0.6, 0.3], { a: 0.35, b: 0.6 }); chispas(k, 4.35, 448, 290, 46, 150, { b: 0.42, abre: 2, cae: 130 }); chispas(k, dur - 0.9, 547, 1150, 150, 560, { b: 0.92, abre: 2, ancho: 60 });
    k.sacude = 3.2 * golpe(t, 4.35, 5) + 7 * sua(dur - 1.0, dur, t); k.flash = 0.25 * golpe(t, 4.35, 6) + 2.6 * sua(dur - 0.75, dur, t) ** 2; k.flashC = [1, 0.62, 0.30]; k.vineta = 0.74; k.contraste = 0.18; k.brillo = 0.9;
  }, { corte: { como: 'funde', t: 0.7 }, sale: 0, textos: [L(0, 1.0, 5.4), L(1, 11.4, 15.6)],
    sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.9 }, ...VELAS.map(([, , q]) => ({ t: q, id: 'jefe_apaga', vol: 0.32 })), { t: 4.35, id: 'coro_muerte', cine: true, vol: 0.8 }, { t: 4.35, id: 'cristal', vol: 0.5 }, { t: 6.3, id: 'latido', cine: true, vol: 0.7 }, { t: 8.4, id: 'latido', cine: true, vol: 0.85 }, { t: 10.6, id: 'brasa_nace', cine: true }, ...[10.6, 11.7, 12.8, 13.9].map((t, i) => ({ t, id: 'latido', cine: true, vol: 1 + i * 0.15 })), { t: 15.1, id: 'brasa_vuela', cine: true }, { t: 15.7, id: 'sub', cine: true }] }),
  tomaCuadro('oria', 'a1', 12, (k, t, dur) => {
    const B = 4.5, u = Math.max(0, (t - B) / (dur - B + 0.6)), A: V2 = [650, 118], M: V2 = [770, -70], F: V2 = [1080, 120], cv = Math.min(1, u ** 0.85), p = cur(A, M, F, cv), r = rumbo(A, M, F, cv);
    k.camara([[0, 640, 330, 1.46, 0.9], [3.6, 622, 236, 1.40, 0.2], [5.0, 640, 196, 1.30, -0.6], [8.2, 640, 230, 1.12, -0.2], [dur, 560, 281, 1.0, 0]]); k.px = claves([[0, 17], [5, 3], [dur, -16]], t); k.py = claves([[0, 8], [6, 0], [dur, -3]], t); k.dol = claves([[0, 0.07], [dur, -0.02]], t); k.piv = 0.16; k.foco = 0.16; k.desenfoque = claves([[0, 9], [8, 6], [dur, 2]], t);
    // se enciende de abajo arriba, con la brasa que sube por dentro
    const pr = (q: number) => (t < q ? 0 : 1.05 + 1.3 * golpe(t, q, 2.2)) * (0.94 + 0.08 * Math.sin(t * 7 + q * 9)), des = 1 + 0.45 * golpe(t, B, 1.1);
    k.arde = 0; k.fuente(598, 286, 26, pr(0.7)); k.fuente(540, 268, 34, pr(1.2)); k.fuente(700, 268, 60, pr(1.5)); k.fuente(500, 236, 36, pr(1.9)); k.fuente(770, 236, 60, pr(2.2)); k.fuente(602, 236, 34, pr(2.6) * des); k.fuente(602, 184, 30, pr(3.3) * des); k.fuente(600, 126, 26, pr(3.8) * des); k.fuente(700, 150, 80, pr(B) * des); k.fuente(526, 178, 44, pr(B + 0.1)); k.fuente(850, 85, 95, 0.5 + 0.35 * Math.sin(t * 3.1) * Math.sin(t * 7.7) + 1.2 * golpe(t, B, 0.9));
    k.muerto = [0.20, 0.22, 0.27]; k.halo = 0.75; const no = mez(0.70, 0.98, sua(B, B + 0.4, t)); k.amb = [no * 0.92, no * 0.97, no * 1.06];
    // adentro, el golpe y la brasa que se va: su luz corre por la colina y les echa sombra a las tumbas
    if (t > B) k.luz(p[0], p[1], mez(120, 230, u), mez(330, 420, u), FUEGO, 1.5 * (1 - u * 0.45) + 1.1 * golpe(t, B, 1.6), true); k.luz(640, 190, 90, 240, FUEGO, 0.4 * sua(1, 4, t) + 0.8 * golpe(t, B, 1.2)); k.luz(290, 70, 420, 520, [0.62, 0.74, 1], 0.22);
    k.cometa = t > B ? { x: p[0], y: p[1], dx: r[0], dy: r[1], k: sua(B, B + 0.2, t), s: mez(1.5, 1.15, u), largo: Math.hypot(p[0] - A[0], p[1] - A[1]) * 0.9, tras: 0.62 } : null;
    k.bola(B, 688, 150, 62, { b: 0.30, dura: 3.6, sube: 20 }).bola(B + 0.10, 640, 118, 44, { b: 0.30, dura: 3.0, sube: 26, sem: 3 }).bola(B + 0.22, 742, 178, 40, { b: 0.30, dura: 3.2, sube: 16, sem: 7 });
    const me = 0.05 + 0.13 * golpe(t, B, 0.35); [[170, 185, 0], [209, 190, 1.3], [250, 186, 2.4]].forEach(([x, y, f]) => k.pedazo(x, y + 74, 17, 82, { g: me * Math.sin(t * 1.75 + f), gx: x, gy: y })); k.viento = 1.5 + 2.2 * golpe(t, B, 0.6); k.nube = [26, -4]; k.anNube = 34; k.agua = 5; k.brilloAgua = 0.5; k.niebla = [[0.085, 0.10, 0.125], 0.42]; k.nieblaDe = [0.72, 0.93, 0.02];
    cuervos(k, B + 0.15, 330, 170, -52, -46, 13, { b: 0.62, g: 0.85, abre: 70 }); cuervos(k, B + 0.05, 610, 120, 34, -40, 12, { b: 0.2, g: 0.42, abre: 60, sem: 60 }); chispas(k, B, 690, 165, 210, 520, { b: 0.18, abre: 1.15, cae: 74, dura: 2.6, g: 0.62, ancho: 150 }); chispas(k, B + 0.12, 640, 130, 90, 300, { b: 0.18, abre: 0.7, cae: 60, sem: 2000, dura: 3.0, g: 0.55, ancho: 40 }); suben(k, 700, 160, 40, 170, 110, { b: 0.18, a: sua(B, B + 1, t), g: 0.55, viento: 40 });
    if (t > B + 0.8) nieve(k, 70, { vx: 12, vy: 26, c: [1, 0.44, 0.16], a: 0.75 * sua(B + 0.8, B + 3, t), g: 0.55, suma: 1, sem: 300 }); nieve(k, 60, { vx: 26, vy: 14, c: [0.5, 0.52, 0.56], a: 0.35, g: 0.7 });
    const cam = [B, B + 1.9, B + 3.8].reduce((s, q) => s + golpe(t, q, 2.4), 0); k.sacude = 6.5 * golpe(t, B, 2.4) + 1.2 * cam; k.flash = 0.26 * golpe(t, B, 6) + 0.03 * cam; k.vineta = 0.66;
  }, { entra: 0.55, colorEntra: '#ffb468', sale: 0, textos: [L(2, 5.0, 11.4)],
    sonidos: [{ t: 0, id: 'sub', cine: true }, ...[0.7, 1.2, 1.5, 1.9, 2.2, 2.6, 3.3, 3.8].map((t, i) => ({ t, id: 'fuego_impacto', vol: 0.12 + i * 0.03, tono: 0.7 + i * 0.05 })), { t: 4.4, id: 'brasa_vuela', cine: true }, { t: 4.5, id: 'explosion', vol: 0.9, tono: 0.7 }, { t: 4.55, id: 'campana', cine: true }, { t: 6.4, id: 'campana', cine: true, tono: 0.94 }, { t: 8.3, id: 'campana', cine: true, tono: 0.89 }] }),
  tomaCuadro('vesperio', 'v', 10, (k, t, dur) => {
    const u = sua(0.2, 4.4, t), p: V2 = [mez(-80, 1120, u), 150 - 120 * Math.sin(u * 2.4)], cerca = Math.exp(-(((p[0] - 430) / 330) ** 2)), va = sua(6.9, dur - 0.1, t);
    k.camara([[0, 470, 262, 1.10, 1.2], [4.5, 420, 236, 1.34, 0], [dur, 392, 214, 1.62, -0.8]]); k.px = claves([[0, 20], [dur, -14]], t); k.py = -4 + 6 * t / dur; k.piv = 0.4; k.foco = 0.6; k.desenfoque = 4;
    k.cometa = u > 0 && u < 1 ? { x: p[0], y: p[1], dx: 1200, dy: -120 * Math.cos(u * 2.4) * 2.4, k: 1, s: 0.95, tras: 0.30 } : null; k.arde = 0.7 + 0.5 * cerca; k.fuente(700, 120, 260, 0.75 + 0.35 * Math.sin(t * 2.9) * Math.sin(t * 7.1) + 0.9 * cerca); k.muerto = [0.10, 0.09, 0.14]; k.arco = [1, 0, -0.98, 0.05, 0.22];
    const a = mez(1.0, 0.72, cerca); k.amb = [a, a * 0.98, a * 1.04]; k.luz(p[0], p[1] + 20, 330, 420, [1, 0.34, 0.12], 3.6 * cerca, true); k.luz(280, -60, 300, 330, [0.72, 0.62, 1], 0.75);
    k.nube = [20, -14]; k.anNube = 38; k.viento = 2.5; k.pedazo(389, 163, 15, 13, { e: 0.16 * Math.max(0, Math.sin(t * 2.6)) * (1 - sua(5.6, 6.2, t)), dy: 1.4 * Math.max(0, Math.sin(t * 2.6)) }); k.pedazo(575, 130, 130, 150, { g: 0.10 * sua(4.6, 7.4, t), gx: 470, gy: 205 }); k.pedazo(370, 130, 90, 100, { g: 0.05 * sua(4.8, 7, t) + 0.012 * Math.sin(t * 0.8), gx: 370, gy: 210 });
    hojas(k, 9, { e: 0.92, y: [330, 640], sube: 90 }); motas(k, 420, 330, 330, 220, 40, [0.74, 0.64, 1], { a: 0.5, sube: 20 }); if (va > 0) { k.deshace = mez(-0.42, 1.0, va); k.deshaceDe = [650, 300, -0.95, -0.30]; k.deshaceV = [1.0, -0.36]; k.deshaceC = [0.30, 0.24, 0.46]; k.deshaceHondo = 0.12; }
    k.flash = 0.12 * cerca; k.vineta = 0.7;
  }, { corte: { como: 'funde', t: 0.9 }, sale: 0.7, textos: [L(3, 3.4, 7.4, { tono: VIOLETA })], sonidos: [{ t: 0, id: 'coro_vesperio', cine: true }, { t: 0.4, id: 'brasa_vuela', cine: true, vol: 0.7 }, { t: 7.3, id: 'arena_cae', cine: true, vol: 0.45, tono: 1.2 }] }),
  tomaCuadro('sur', 'a2', 9, (k, t, dur) => {
    const u = Math.min(1, t / (dur - 1.4)), A: V2 = [-70, 40], M: V2 = [300, -40], F: V2 = [452, 142], p = cur(A, M, F, sua(0, 1, u) * 0.6 + u * 0.4), r = rumbo(A, M, F, u), en = golpe(t, dur - 1.4, 1.1) * (t > dur - 1.4 ? 1 : 0);
    k.camara([[0, 190, 190, 1.62, 1.4], [3.4, 260, 190, 1.46, 0.4], [dur, 452, 196, 1.30, 0]]); k.px = claves([[0, 21], [dur, -15]], t); k.py = 4; k.dol = claves([[0, 0.0], [dur, 0.07]], t); k.piv = 0.2; k.foco = claves([[0, 0.42], [4.5, 0.14]], t); k.desenfoque = 7;
    k.cometa = u < 1 ? { x: p[0], y: p[1], dx: r[0], dy: r[1], k: 1 - 0.3 * sua(0.8, 1, u), s: mez(1.5, 0.55, u), tras: 0.86 } : null; k.arde = 1; k.fuente(860, 100, 150, 0.86 + 0.08 * Math.sin(t * 1.3)); k.halo = 0.7; k.muerto = [0.2, 0.15, 0.14];
    k.amb = [0.74, 0.72, 0.80]; k.luz(p[0], p[1] + 30, mez(210, 120, u), mez(300, 190, u), FUEGO, (u < 1 ? 2.6 : 0) + 1.6 * en, true); k.luz(860, 96, 160, 420, [1, 0.42, 0.18], 0.30); k.luz(452, 130, 60, 90, FUEGO, 3.4 * sua(dur - 1.5, dur - 1.1, t) * (0.9 + 0.1 * Math.sin(t * 11)));
    // los colosos abren los ojos un momento cuando les pasa por encima
    ([[149, 162, 0.36, 1.15], [159, 163, 0.36, 1.15], [231, 158, 0.3, 0.6], [286, 158, 0.26, 0.5]] as number[][]).forEach(([x, y, b, g], i) => { const q = 1.1 + (i > 1 ? (i - 1) * 1.1 : 0), a = sua(q, q + 0.5, t) * (1 - sua(q + 1.7, q + 2.9, t)); if (a > 0.01) { resplandor(k, x, y, 9 * g, [1, 0.42, 0.14], a * 0.9, b); resplandor(k, x, y, 3.2 * g, [1.2, 0.95, 0.6], a, b); } });
    arena(k, 120, [0.92, 0.52, 0.32], { v: 240, a: 0.75 }); nieve(k, 60, { vx: 46, vy: 6, c: [0.95, 0.6, 0.4], a: 0.45, g: 0.6 }); chispas(k, dur - 1.4, 452, 140, 60, 90, { b: 0.12, g: 0.5, abre: 1.6, cae: 40 }); k.viento = 1.7; k.nube = [24, -3]; k.anNube = 26; k.niebla = [[0.20, 0.10, 0.075], 0.34]; k.nieblaDe = [0.70, 0.95, 0.03]; k.flash = 0.10 * en; k.sacude = 1.6 * en; k.vineta = 0.7;
  }, { textos: [L(4, 0.8, 8.4)], sale: 0.7, sonidos: [{ t: 0, id: 'organo_sur', cine: true }, { t: 0.1, id: 'viento_arena', cine: true, vol: 0.5 }, { t: 0.3, id: 'brasa_vuela', cine: true, vol: 0.7 }, { t: 7.55, id: 'golpe', cine: true, vol: 0.7 }] }),
  tomaMarca('marca', 8, 'late', { textos: [L(5, 1.4, 7.4)], sonidos: [{ t: 0, id: 'dron_marca', cine: true }, ...[0.4, 1.5, 2.6, 3.7, 4.8, 5.9, 7.0].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.9 + i * 0.09 }))] }),
  tomaCuadro('sahrim', 'a2', 9.5, (k, t, dur) => {
    k.camara([[0, 470, 430, 1.72, -0.8], [dur, 500, 281, 1.0, 0]]); k.px = claves([[0, -26], [dur, 18]], t); k.py = claves([[0, -14], [dur, 4]], t); k.dol = claves([[0, 0.22], [dur, 0]], t); k.piv = 0.5; k.foco = claves([[0, 0.72], [4, 0.4]], t); k.desenfoque = claves([[0, 8], [dur, 1.5]], t);
    k.fuente(860, 100, 150, 1.05 + 0.10 * Math.sin(t * 1.3)); k.luz(452, 130, 60, 110, FUEGO, 2.2 * (0.85 + 0.2 * lub(t)), false); k.amb = [0.86, 0.82, 0.86]; k.viento = 1.9; k.nube = [22, -3]; k.anNube = 26; k.niebla = [[0.20, 0.10, 0.075], 0.36]; k.nieblaDe = [0.66, 0.95, 0.03];
    arena(k, 130, [0.92, 0.52, 0.32], { v: 260, a: 0.8 }); nieve(k, 60, { vx: 46, vy: 6, c: [0.95, 0.6, 0.4], a: 0.45, g: 0.6 }); k.vineta = 0.72;
  }, { entra: 0.9, sale: 1.5, encima: tituloEncima(2, 1.5, 9.5), sonidos: [{ t: 0, id: 'viento_arena', cine: true, vol: 0.5 }, { t: 1.7, id: 'titulo', cine: true }] }),
];
/** Humo: una mota que tapa. */
function resta(g: import('./cuadro_vivo').Pinta, p: V2, r: number, a: number) { const s = r * g.u, c = g.r('luz'); if (c) suelto(g.S, p[0], p[1], s * 2, s * 2, c, [0.30, 0.30, 0.34], a, 0.15); }
import { suelto } from './pintura_gl';

export const PELI_ACTO1 = peli('acto1', 1, tomas);
