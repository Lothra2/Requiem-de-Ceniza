// El cierre del acto 3, «El río todavía sabe a hierro», rehecho con los cuadros vivos (24 dic 2026; el de antes, ui/cine_acto3.ts con `__pelisViejas`). Unos 73 s:
//  vientre   el golpe final, en el Vientre donde fue la pelea
//  ojos      una sola toma: los ojos del vientre se cierran uno por uno, de abajo arriba, hasta los de ella. El último la mira a una, tiembla y se cierra. La Madre calló
//  rio       el agua era sangre: se aclara desde el pie de la pirámide y la luz cambia, pero a la orilla del héroe todavía llega un hilo rojo
//  gracias   Vesperio de cerca, para el otro lado, verdoso y cansado: da las gracias, cierra los ojos y baja la cabeza
//  callan    los tambores a todo lo que dan, y el corte: con el último golpe las antorchas se apagan una por una
//  aliento   muy al norte, bajo el hielo, Hjaldur abre los ojos y suelta el aliento
//  hrimgard  la sierpe de luz pasa entre las piedras, la nieve, y el acto que empieza
import { W, H } from '../nucleo/lienzo';
import { CINE_ACTO3 } from './cine_acto3';
import { linea, charco, vez } from './cine_kit';
import { salpica } from './cine_fuegos';
import { polvoEn } from '../render/llamas';
import { tomaCuadro, tituloEncima, peli, sua, golpe, mez } from './pelis_kit';
import { suben, chispas, nieve, motas, arena, cuervos, resplandor, claves, h1, type V2, type V3 } from './cuadro_vivo';
import { salta, humito, copos, luciernagas, rajas, esquirlas } from './pelis_efectos';
import { tomaForja } from './escenas3d/toma';
import { CAE_T, TAJO_T, VIENTRE3 } from './escenas3d/a3_vientre';
import type { Texto, Toma } from './director';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(3, n, t0, t1, o), VERDE: V3 = [0.46, 1, 0.52], FUEGO: V3 = [1, 0.52, 0.18], FRIO: V3 = [0.52, 0.78, 1];
/** Un punto de una curva de tres anclas, y hacia dónde va. */
const cur = (a: V2, b: V2, c: V2, u: number): V2 => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]], rumbo = (a: V2, b: V2, c: V2, u: number): V2 => [2 * (1 - u) * (b[0] - a[0]) + 2 * u * (c[0] - b[0]), 2 * (1 - u) * (b[1] - a[1]) + 2 * u * (c[1] - b[1])];
const vieja = (id: string) => CINE_ACTO3.tomas.find((t) => t.id === id)!, VIENTRE = vieja('vientre');
/** Los ojos del vientre: dónde está cada uno, su tamaño, su giro, a qué segundo se empieza a cerrar y cuánto tarda. */
const OJOS: [number, number, number, number, number, number, number][] = [
  [440, 1156, 12, 9, 0, 0.9, 0.5], [517, 1086, 23, 15, -0.20, 1.6, 0.7], [585, 1016, 16, 10, -0.20, 2.6, 0.5], [440, 971, 18, 16, 0.35, 3.3, 0.6], [564, 935, 15, 13, 0.30, 4.1, 0.5], [316, 928, 24, 17, 0.72, 4.8, 0.7], [486, 881, 30, 18, 0.62, 5.7, 1.1],
  [535, 823, 9, 11, 0, 7.0, 0.35], [462, 725, 17, 13, 0, 7.5, 0.4], [330, 672, 22, 14, 0, 7.9, 0.4],
];
/** Los suyos: el de atrás se cierra primero, el otro resiste. */
const SUYO_D: [number, number] = [530, 271], SUYO_I: [number, number] = [443, 254];
/** Los cueros de los tambores (el medio y el óvalo) y las antorchas de la escalinata. */
export const CUEROS: [number, number, number, number][] = [[395, 299, 34, 9], [395, 224, 26, 7], [598, 288, 28, 7], [550, 225, 22, 6], [252, 289, 27, 6]], ANTORCHAS: [number, number][] = [[443, 236], [512, 238], [451, 311], [551, 304], [564, 306]];
/** Cuándo cae cada golpe de los tambores que se apuran (los mismos de `tambores_corte`, audio/sonido.ts, que empieza a 0,1 s) hasta el corte. */
const GOLPES_CALLAN = (() => { const r: number[] = []; let x = 0, d = 0.42; while (x < 3.45) { r.push(+(x + 0.1).toFixed(3)); x += d; d = Math.max(0.24, d * 0.93); } return r; })();
/** El camino de la sierpe de luz, de la nieve al lomo y a la cabeza. */
export const SIERPE: [number, number][] = [[588, 424], [586, 394], [572, 370], [544, 356], [534, 326], [552, 312], [576, 294], [574, 262], [578, 232], [598, 208], [628, 202], [658, 210], [670, 234], [660, 252], [648, 272]];

const tomas: Toma[] = [
  // en 3D (ui/escenas3d/a3_vientre.ts), y la de antes para la tarjeta que no puede. La última imagen, los ojos del vientre de frente, empalma con el primer cuadro de «ojos»
  // (el encuadre es otro: antes le cortaba la cabeza. Ahora se la ve entera, y después del golpe la cámara se cae con ella. La sangre salta de donde entra la hoja y del piso cuando cae:
  // las coronas verde y roja de antes traían un polvo celeste, el del agua)
  ...tomaForja(VIENTRE3, { entra: 0.7, sale: 0, sonidos: [{ t: 0, id: 'vientre', cine: true }, { t: 0.30, id: 'jefe_nana', vol: 0.75 }, { t: TAJO_T - 0.05, id: 'golpe_metal', vol: 0.35, tono: 0.85 }, { t: TAJO_T, id: 'golpe_carne' }, { t: TAJO_T, id: 'coro_muerte', cine: true, tono: 0.84 }, { t: TAJO_T + 0.12, id: 'jefe_atraganta', vol: 0.7 },
    { t: CAE_T, id: 'golpe', cine: true }, { t: CAE_T, id: 'sub', cine: true }, { t: CAE_T, id: 'jefe_barro_cae', vol: 0.8 }, { t: CAE_T + 0.08, id: 'chapoteo', vol: 0.45, tono: 0.75 }, { t: 6.4, id: 'latido', cine: true, vol: 0.7 }, { t: 7.7, id: 'latido', cine: true, vol: 0.55 }] },
  { ...VIENTRE, dur: 6.0, textos: [], sale: 0.35, focos: [{ de: 'madre', z: 104, r: 235 }, { de: 'heroe', z: 34, r: 120, k: 0.85 }],
    cam: [{ t: 0, x: 3.0, y: 1.4, alt: 124, zoom: 2, fy: 0.5 }, { t: 3.05, x: 2.2, y: 0.6, alt: 114, c: 'suave' }, { t: 3.06, x: 1.3, y: -0.5, alt: 112, zoom: 3, fy: 0.5 }, { t: 3.9, x: 1.3, y: -0.5, alt: 110 }, { t: 5.3, x: 1.1, y: -0.3, alt: 62, c: 'suave' }, { t: 6, x: 1.1, y: -0.3, alt: 58 }],
    paso: (e, tl, dt) => { VIENTRE.paso?.(e, Math.min(tl, 5.4), dt); vez(e, 'tajo', tl, 3.32, () => salpica(e, 1.5, 0.5, 0.6, 'sangre', 34, { z: 30, gotas: 26 })); vez(e, 'cae', tl, 5.36, () => { charco(e, 'c1', 0.3, 0.3, 0.4, 1.8); salpica(e, 0.3, 0.3, 2.1, 'sangre', 22, { gotas: 26 }); polvoEn(e.ax, e.ay, 2.4, 'sangre', 0.55); }); } }),
  tomaCuadro('ojos', 'j3', 16.6, (k, t, dur) => {
    const cierra = (t0: number, d: number) => sua(t0, t0 + d, t), parpadeo = (s: number) => Math.exp(-(((((t + s * 1.7) % 3.7) - 1.1) / 0.075) ** 2));
    k.camara([[0, 462, 1010, 1.86, -1.4], [3.6, 470, 966, 1.95, -0.6], [6.6, 446, 868, 1.92, 0.3], [8.9, 436, 520, 1.70, 0.9], [10.5, 470, 300, 2.00, 0.4], [dur, 466, 292, 2.32, 0]]);
    k.px = claves([[0, -14], [6, 10], [10, -8], [dur, 9]], t); k.py = claves([[0, 8], [8, -8], [dur, 4]], t); k.piv = claves([[0, 0.82], [8, 0.66], [11, 0.66]], t); k.foco = claves([[0, 0.82], [8, 0.64], [11, 0.66]], t); k.desenfoque = 7;
    // cada ojo tiene su luz: parpadean cada uno a su hora y se van cerrando de abajo arriba
    k.arco = [-0.62, 1.0, -0.30, 0.03, 0.17]; k.titila = 0.35; k.muerto = [0.12, 0.14, 0.13]; const vive = 1 - 0.40 * sua(1, 9, t) - 0.60 * sua(11.8, 14.8, t); k.arde = mez(0.16, 1.05, vive); let suma = 0;
    OJOS.forEach(([x, y, rx, ry, g, t0, d], i) => { const c = Math.max(cierra(t0, d), t < t0 - 0.2 ? parpadeo(h1(i + 3) * 9) : 0), v = (1 - c) * (1.0 + 0.22 * Math.sin(t * 2.1 + i * 1.9)); suma += v; k.mas.ojo(x, y, rx * 1.12, ry * 1.12, c, { g, m: 0.36, b: 1.3 }); k.fuente(x, y, Math.max(rx, ry) * 1.15, v * 1.75); if (i > 0 && i < 7 && v > 0.05) resplandor(k, x, y, 46 + rx, VERDE, 0.13 * v, 0.8); });
    const cd = cierra(10.9, 0.8), ci = claves([[12.0, 0], [12.7, 0.62], [13.3, 0.40], [13.55, 0.52], [14.4, 1]], t) + (t > 12.6 && t < 13.6 ? 0.05 * Math.sin(t * 31) : 0), ab = Math.max(cd, t < 10.6 ? parpadeo(1) : 0), ai = Math.max(ci, t < 11.6 ? parpadeo(1) : 0);
    k.mas.ojo(SUYO_D[0], SUYO_D[1], 14, 12, ab, { g: 0.05, m: 0.30, b: 1.2 }); k.mas.ojo(SUYO_I[0], SUYO_I[1], 21, 15.5, ai, { g: 0.03, m: 0.30, b: 1.1 }); k.fuente(SUYO_D[0], SUYO_D[1], 15, 1.5 * (1 - ab)); k.fuente(SUYO_I[0], SUYO_I[1], 20, 1.6 * (1 - ai) + 0.5 * golpe(t, 13.35, 6) * (t < 14 ? 1 : 0));
    // la nana: el labio de abajo sube y baja apenas, y al final la boca se cierra
    const canta = (0.5 + 0.5 * Math.sin(t * 1.55)) * (0.6 + 0.4 * Math.sin(t * 0.9 + 1)), calla = sua(12.0, 13.9, t); k.mas.ojo(474, 341, 64, 24, mez(0.05 + 0.26 * canta, 1, calla), { g: -0.24, m: -0.30, b: 2.3 }); k.pedazo(470, 300, 190, 200, { g: 0.012 * Math.sin(t * 0.7) - 0.060 * sua(13.4, dur, t), dy: 8 * sua(13.4, dur, t), gx: 420, gy: 470 });
    // el pecho y la panza respiran cada vez menos
    k.pedazo(450, 930, 330, 330, { e: 0.022 * Math.sin(t * 1.5) * (1 - sua(5, 11, t)) }); k.pedazo(330, 560, 240, 220, { e: 0.014 * Math.sin(t * 1.5 + 0.6) * (1 - sua(9, 13, t)) }); k.viento = 0.8;
    const a = mez(0.46, 0.90, vive); k.amb = [a * 0.92, a, a * 0.94]; k.halo = 0.6; k.luz(486, 900, 330, 190, VERDE, 0.13 * Math.min(4, suma) * (1 - sua(6, 8, t)), false); k.luz(120, 520, 260, 420, [0.42, 0.95, 0.40], 0.75 * vive, true); k.luz(470, 262, 330, 120, VERDE, 0.42 * (1 - ai) + 0.2 * (1 - ab)); k.luz(760, 20, 480, 640, [0.52, 0.70, 0.92], 0.95 * sua(9.0, 14.5, t));
    k.agua = 5; k.nube = [10, -8]; k.niebla = [[0.030, 0.052, 0.034], 0.42]; k.nieblaDe = [0.55, 0.95, 0.02];
    motas(k, 450, 700, 460, 620, 70, [0.55, 1, 0.45], { a: 0.5 * vive, b: 0.9, sube: 9 }); luciernagas(k, 460, 320, 330, 190, 16, [0.55, 1, 0.42], { a: 0.8 * (1 - sua(10.5, 13.5, t)), b: 0.3 });
    k.vineta = 0.72; k.contraste = 0.18; k.brillo = 0.95; k.sat = mez(1, 0.74, sua(12.5, 15.5, t)); k.filo = 0.42;
  }, { corte: { como: 'funde', t: 0.7 }, sale: 0.9, textos: [L(0, 13.7, 16.5)],
    sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.55, tono: 0.9 }, { t: 0.2, id: 'jefe_nana', vol: 0.55 }, { t: 5.2, id: 'jefe_nana', vol: 0.42, tono: 0.94 }, { t: 9.4, id: 'jefe_nana', vol: 0.30, tono: 0.88 }, ...OJOS.map(([, , , , , t0, d], i) => ({ t: t0 + d * 0.8, id: i % 2 ? 'p_carne' : 'chapoteo', vol: 0.30, tono: 0.72 + i * 0.03 })), { t: 5.9, id: 'latido', cine: true, vol: 0.8 }, { t: 8.0, id: 'latido', cine: true, vol: 0.6 }, { t: 10.4, id: 'latido', cine: true, vol: 0.45 }, { t: 11.5, id: 'p_carne', vol: 0.3, tono: 0.8 }, { t: 14.25, id: 'silencio', cine: true, vol: 0.18 }] }),
  tomaCuadro('rio', 'a3', 9.8, (k, t, dur) => {
    // la brasa sale por la puerta de la pirámide y se va, y el rojo del agua se va detrás de ella
    const B = 1.5, cl = sua(B + 0.4, B + 6.0, t), u = Math.max(0, (t - B) / 2.5), v = u ** 1.3, A: V2 = [478, 236], M: V2 = [640, 40], F: V2 = [1120, 150], p = cur(A, M, F, Math.min(1, v)), r = rumbo(A, M, F, Math.min(1, v)), va = t > B && v < 1;
    k.camara([[0, 548, 318, 1.36, -0.9], [2.6, 590, 288, 1.28, -0.2], [6.4, 570, 386, 1.56, 0.1], [dur, 566, 412, 1.74, 0.3]]); k.px = claves([[0, -16], [dur, 14]], t); k.py = claves([[0, 7], [dur, -4]], t); k.dol = claves([[0, 0.05], [dur, 0.02]], t); k.piv = 0.30; k.foco = claves([[0, 0.24], [3.4, 0.24], [6, 0.34]], t); k.desenfoque = 6;
    k.mas.rio = { c: [0.56, 0.062, 0.040], k: 0.95, x: 604, y: 398, r: mez(-90, 335, cl ** 1.1), an: 66 }; k.agua = 7; k.brilloAgua = mez(0.45, 0.62, cl);
    const no = mez(0.60, 0.98, cl), da = golpe(t, B, 1.4); k.amb = [no * mez(1.06, 0.97, cl), no * mez(0.88, 1.0, cl), no * mez(0.84, 1.02, cl)]; k.luz(va ? p[0] : 478, va ? p[1] + 20 : 236, 170, 330, FUEGO, (va ? 1.05 * (1 - v * 0.5) : 0) + 0.55 * da, true); k.luz(645, 330, 210, 210, [0.70, 0.95, 0.80], 0.42 * cl); k.luz(560, 470, 260, 300, [1, 0.20, 0.12], 0.30 * (1 - cl));
    k.cometa = va ? { x: p[0], y: p[1], dx: r[0], dy: r[1], k: sua(B, B + 0.15, t), s: mez(0.75, 1.45, v), largo: Math.hypot(p[0] - 478, p[1] - 236) * 0.95, tras: 0.30 } : null; k.bola(B, 478, 236, 30, { b: 0.30, dura: 2.4, sube: 16, a: 0.9 });
    k.arco = [1, 0, -0.86, 0.06, 0.26]; k.muerto = [0.26, 0.30, 0.27]; ANTORCHAS.forEach(([x, y], i) => k.fuente(x, y, 24, (0.95 + 0.15 * Math.sin(t * 9 + i * 2)) + 0.8 * da)); k.arde = 0.95; k.halo = 0.7; k.nube = [18, -3]; k.anNube = 26; k.niebla = [[0.075, 0.105, 0.085], 0.36]; k.nieblaDe = [0.68, 0.96, 0.02]; k.viento = 1.1 + 2 * da;
    chispas(k, B, 480, 234, 90, 260, { b: 0.24, abre: 1.0, cae: 60, dura: 2.2, g: 0.6, rumbo: -1.1, ancho: 20 }); luciernagas(k, 560, 430, 420, 70, 46, [0.66, 1, 0.46], { a: sua(4, 7, t), b: 0.3, g: 0.9 }); motas(k, 640, 446, 200, 40, 60, [0.8, 1, 0.9], { a: 0.8 * cl, b: 0.25, sube: 1, g: 0.8 }); cuervos(k, B + 0.2, 620, 190, 80, -40, 10, { b: 0.1, g: 0.4, abre: 70, sem: 41 });
    k.flash = 0.10 * da; k.sacude = 2.6 * golpe(t, B, 3); k.vineta = 0.72; k.contraste = 0.16; k.claros = [mez(1.05, 0.98, cl), mez(0.96, 1.02, cl), mez(0.95, 1.02, cl)];
  }, { entra: 0.9, sale: 0, textos: [L(1, 3.2, 9.2)], sonidos: [{ t: 0.1, id: 'coro_agua', cine: true, vol: 0.9 }, { t: 1.4, id: 'brasa_vuela', cine: true, vol: 0.9 }, { t: 1.5, id: 'fuego_impacto', vol: 0.4, tono: 0.7 }, { t: 3.0, id: 'chapoteo', vol: 0.3, tono: 0.8 }, { t: 5.4, id: 'chapoteo', vol: 0.22, tono: 1.1 }] }),
  tomaCuadro('gracias', 'v', 7.8, (k, t, dur) => {
    k.mas.espejo = 1; const X = (x: number) => 1000 - x, pa = Math.exp(-(((t - 1.0) / 0.62) ** 2)), xl = mez(1050, 150, sua(0.0, 2.1, t)); // (mira para el otro lado: las equis se dan vuelta. La brasa le pasa por encima: solo se ve su luz)
    const tel = Math.max(0, 1 - 790 * H / W / 444); k.camara([[0, X(378), 170 - 110 * tel, 1.92, 0.9], [3.3, X(374), 168 - 110 * tel, 2.04, 0.5], [dur, X(344), 172 - 70 * tel, 2.42, 0]]); // (la mano entera hasta que la baja; en el teléfono se ve menos alto: un poco más arriba)
    k.px = claves([[0, -12], [dur, 9]], t); k.py = -3; k.piv = 0.38; k.foco = 0.40; k.desenfoque = 8;
    // (la boca es la mandíbula, que sube y baja con el mentón: dice «gra-cias» y se cierra. Los párpados se le caen, sin cerrarse del todo)
    const boca = claves([[0, 0.72], [2.45, 0.78], [2.72, 0.06], [3.0, 0.52], [3.25, 0.22], [3.75, 0.80], [5.2, 0.92]], t); k.pedazo(X(409), 159, 31, 22, { dy: -12.5 * boca, dx: 1.5 * boca }); k.mas.ojo(X(385.2), 126.2, 6.6, 3.5, claves([[0, 0.05], [4.3, 0.15], [6.0, 0.78]], t) + 0.9 * Math.exp(-(((t - 1.75) / 0.08) ** 2)), { g: 0.06, m: 0.82, b: 0.9 });
    const ba = sua(3.9, 7.4, t); k.pedazo(X(366), 150, 135, 150, { g: -0.26 * ba - 0.010 * Math.sin(t * 0.9), dy: 7 * ba, gx: X(366), gy: 222 }); k.pedazo(X(560), 160, 190, 220, { g: -0.20 * sua(3.4, 7, t), gx: X(462), gy: 214 }); k.pedazo(X(340), 330, 220, 200, { e: 0.010 * Math.sin(t * 1.4), dy: 5 * ba });
    k.arco = [1, 0, -0.98, 0.05, 0.22]; k.arde = 0.25; k.muerto = [0.10, 0.13, 0.11]; k.halo = 0.5; const a = mez(0.80, 0.62, sua(4, 7, t)); k.amb = [a * 0.80, a * 1.02, a * 0.82]; k.luz(X(520), -30, 300, 380, [0.55, 0.98, 0.62], 1.0, false); k.luz(X(230), 330, 260, 300, [0.40, 0.72, 0.50], 0.5); k.luz(xl, -20, 250, 320, [1, 0.40, 0.14], 2.6 * pa);
    k.nube = [-16, -8]; k.anNube = 34; k.viento = 1.4 + 2 * pa; k.niebla = [[0.075, 0.115, 0.088], 0.46]; k.nieblaDe = [0.60, 0.98, 0.02]; luciernagas(k, 560, 260, 420, 200, 18, [0.6, 1, 0.5], { a: 0.7, b: 0.2 }); motas(k, 600, 300, 380, 230, 40, [0.62, 0.95, 0.70], { a: 0.4, sube: 14 });
    k.sombras = [0.92, 1.04, 0.94]; k.claros = [0.96, 1.03, 0.95]; k.sat = 0.88; k.vineta = 0.74; k.contraste = 0.14; k.filo = 0.5;
  }, { corte: { como: 'funde', t: 1.0 }, sale: 0.6, textos: [L(2, 2.4, 5.4, { tono: [176, 224, 178] })], sonidos: [{ t: 0, id: 'coro_vesperio', cine: true, tono: 0.84, vol: 0.9 }, { t: 0.2, id: 'brasa_vuela', cine: true, vol: 0.45, tono: 0.9 }] }),
  tomaCuadro('callan', 'a3', 9.0, (k, t, dur) => {
    const G = GOLPES_CALLAN, F = 3.62, u = G.reduce((s, q) => s + golpe(t, q, 9), 0) * (t < F ? 1 : 0), fin = golpe(t, F, 3);
    k.camara([[0, 452, 300, 2.02, -1.2], [F, 474, 280, 2.30, 0.4], [F + 1.6, 486, 276, 2.02, 0.2], [dur, 500, 272, 1.70, 0]]); k.px = claves([[0, 14], [F, -4], [dur, -12]], t); k.py = 3; k.piv = 0.24; k.foco = 0.24; k.desenfoque = 6; k.sacude = 1.3 * u + 4 * fin; k.dol = 0.02;
    k.arco = [1, 0, -0.86, 0.04, 0.26]; k.arde = 0.25; k.halo = 0.6; { const m = mez(0.86, 0.44, sua(F + 0.3, F + 4, t)); k.muerto = [m * 0.92, m, m * 0.86]; } k.mas.tope = -0.17; ANTORCHAS.forEach(([x, y], i) => { const q = F + 0.35 + [1.2, 0, 1.9, 3.1, 3.22][i], v = t < q ? 0.62 + 0.55 * Math.min(1, u) + 0.08 * Math.sin(t * 11 + i) + 0.7 * golpe(t, q - 0.09, 14) * (t > q - 0.09 ? 1 : 0) : 0; k.fuente(x, y, 27, v); if (t < q) k.luz(x, y - 2, 55, 60, FUEGO, 0.17 * v); humito(k, q, x, y - 6, { alto: 46, r: 3.2, a: 0.34, b: 0.24, viento: 9 }); });
    CUEROS.forEach(([x, y, rx, ry], i) => { G.forEach((q, j) => { if ((j + i) % 2 === 0 || j > 5) salta(k, q + (i % 3) * 0.02, x, y, rx, ry, 13, 58 + 26 * h1(i + j), { b: 0.24, sem: i * 97 + j * 13 }); }); salta(k, F, x, y, rx, ry, 46, 165, { b: 0.24, sem: i * 31 + 900, g: 1.15 }); salta(k, F + 0.05, x, y, rx, ry, 26, 96, { b: 0.24, sem: i * 47 + 1700 }); k.pedazo(x, y, rx * 1.5, ry * 2.4, { dy: 2.0 * Math.min(1, u) * ((i & 1) ? 1 : 0.8) + 3 * golpe(t, F, 8) * (t > F ? 1 : 0) }); });
    const ap = sua(F + 0.3, F + 4, t), a = mez(0.96, 0.66, ap); k.amb = [a * mez(1, 0.86, ap), a, a * mez(0.94, 1.10, ap)]; k.luz(300, 30, 340, 460, [0.55, 0.82, 0.95], 0.85 * ap); k.nube = [16, -3]; k.niebla = [[0.075, 0.105, 0.088], 0.36 + 0.2 * ap]; k.nieblaDe = [0.72, 0.96, 0.02]; k.viento = 0.8 + 2.5 * fin; k.flash = 0.08 * fin; k.flashC = [1, 0.7, 0.4];
    motas(k, 470, 300, 300, 120, 40, [0.9, 0.75, 0.45], { a: 0.4 * (1 - ap), b: 0.25, sube: 12 }); cuervos(k, F + 0.1, 560, 190, 60, -52, 12, { b: 0.1, g: 0.42, abre: 60, sem: 21 }); k.vineta = 0.74; k.contraste = 0.18;
  }, { entra: 0.35, sale: 0.8, textos: [L(3, 5.0, 8.4)], sonidos: [{ t: 0.1, id: 'tambores_corte', cine: true }, { t: 3.6, id: 'jefe_tambor', vol: 0.9, tono: 0.8 }, ...[3.97, 5.17, 5.87, 7.07].map((t) => ({ t, id: 'jefe_apaga', vol: 0.42 }))] }),
  tomaCuadro('aliento', 'j4', 10.6, (k, t, dur) => {
    // está debajo del hielo: los ojos se le abren, la escarcha se le va de la cara, suelta el aliento que guardaba y se levanta
    const ab = claves([[0, 1], [2.7, 1], [2.95, 0.62], [3.35, 0.78], [4.3, 0]], t), des = sua(3.0, 6.4, t), so = t - 5.5, alza = sua(6.8, dur, t);
    k.camara([[0, 486, 332, 2.24, 1.0], [3.2, 494, 316, 2.46, 0.3], [6.0, 500, 344, 2.02, -0.2], [dur, 480, 356, 1.56, -0.6]]); k.px = claves([[0, 13], [5, -8], [dur, -14]], t); k.py = claves([[0, -5], [6.6, 2], [dur, 17]], t); k.dol = 0.05 * alza; k.piv = 0.30; k.foco = 0.36; k.desenfoque = 8;
    k.mas.ojo(468, 301, 18, 6.5, ab, { g: 0.16, m: 0.4, b: 1.6 }); k.mas.ojo(538, 323.5, 11, 5.5, ab, { g: 0.08, m: 0.4, b: 1.6 }); k.arco = [-1.10, 0.10, 1.0, 0.16, 0.46]; k.arde = mez(0.30, 0.75, des); k.muerto = [0.15, 0.19, 0.24]; k.halo = 0.35; k.titila = 0.3;
    const mira = (1 - ab) * (1 + 0.10 * Math.sin(t * 5)) * (0.75 + 0.5 * golpe(t, 4.2, 1.2) * (t > 4.2 ? 1 : 0)); k.fuente(470, 301, 9, mira * 2.6); k.fuente(538, 323.5, 7, mira * 2.8); if (mira > 0.05) { resplandor(k, 470, 301, 15, FRIO, 0.34 * mira, 0.36); resplandor(k, 538, 323.5, 11, FRIO, 0.26 * mira, 0.36); k.luz(478, 306, 250, 46, FRIO, 0.55 * mira); }
    k.mas.escarcha = { x: 488, y: 312, r: mez(-190, 560, des ** 1.3), an: 210, k: 0.96, brillo: 0.9, densa: 0.80 }; rajas(k, 2.85, 470, 301, 5, 120, { b: 0.38, va: sua(4.6, 5.8, t), sem: 3 }); rajas(k, 4.0, 478, 306, 9, 260, { b: 0.38, va: sua(5.0, 6.3, t), g: 1.7, sem: 77 }); esquirlas(k, 4.0, 480, 320, 210, 120, 60, { b: 0.36, sem: 11, sale: 2.0 }); const a = mez(0.72, 0.92, des); k.amb = [a * 0.94, a, a * 1.08]; k.luz(170, 60, 420, 520, [0.55, 0.75, 1], 0.70, true); k.luz(900, 500, 380, 520, [0.35, 0.50, 0.85], 0.40);
    if (so > 0) k.mas.vaho = { x: 514, y: 388, a: 0.44, l: 300, an: 120, k: 0.80 * (1 - sua(2.6, 4.6, so)), b: 0.42, c: [0.56, 0.74, 0.94], de: sua(1.6, 4.6, so) * 1.1 - 0.25, hasta: 0.16 + 1.25 * sua(0, 2.2, so) };
    k.pedazo(420, 700, 420, 420, { e: 0.018 * sua(4.6, 5.4, t) * (1 - sua(5.4, 7.6, t)) }); k.pedazo(500, 400, 70, 60, { dy: 6 * sua(5.2, 5.7, t) * (1 - sua(7.2, 8.4, t)) }); k.viento = 0.7; k.sacude = 1.6 * golpe(t, 2.9, 4) + 2.4 * golpe(t, 4.0, 4) + 5 * golpe(t, 8.3, 3.4) + 6 * golpe(t, 9.6, 3.4);
    nieve(k, 60, { vx: -18, vy: 26, a: 0.8, g: 0.8 }); copos(k, 7, { vx: -60, vy: 46, a: 0.7 }); k.niebla = [[0.075, 0.10, 0.14], 0.4]; k.vineta = 0.72; k.contraste = 0.18; k.filo = 0.42;
  }, { corte: { como: 'funde', t: 1.0 }, sale: 0, textos: [L(4, 2.4, 9.8)], sonidos: [{ t: 0, id: 'dron_frio', cine: true }, { t: 0.2, id: 'viento_nieve', cine: true, vol: 0.6 }, { t: 2.85, id: 'hielo_cruje', cine: true }, { t: 3.9, id: 'jefe_quiebre', vol: 0.35 }, { t: 5.4, id: 'jefe_aliento', vol: 0.6 }, { t: 8.3, id: 'golpe', cine: true, vol: 0.8 }, { t: 9.6, id: 'golpe', cine: true }] }),
  tomaCuadro('hrimgard', 'a4', 13.6, (k, t, dur) => {
    const u = sua(0.5, 5.2, t) * 1.08, la = golpe(t, 5.0, 1.6) * (t > 5 ? 1 : 0);
    k.camara([[0, 590, 392, 1.86, -0.8], [4.8, 612, 262, 1.70, 0.2], [8.2, 560, 262, 1.24, 0.1], [dur, 500, 281, 1.0, 0]]); k.px = claves([[0, -18], [6, 6], [dur, 14]], t); k.py = claves([[0, 8], [dur, -3]], t); k.dol = claves([[0, 0.08], [dur, 0]], t); k.piv = 0.20; k.foco = 0.18; k.desenfoque = claves([[0, 6], [8, 4], [dur, 1.5]], t);
    // la sierpe se enciende sola, de la nieve al lomo y a la cabeza: solo sus hebras, y la nieve de abajo
    k.arco = [0.10, 0.52, 0.38, 0.16, 0.34]; k.arde = 1.0 * sua(3.2, 5.8, t); k.mas.tope = 0.25; k.halo = 0.14 * Math.min(1, u); k.titila = 0.35; const n = SIERPE.length - 1; SIERPE.forEach(([x, y], i) => { const q = i / n, v = sua(q - 0.12, q + 0.02, u); k.fuente(x, y, 35, v * (1.0 + 0.12 * Math.sin(t * 3.4 - i * 0.9)) + 0.7 * Math.exp(-(((u - q) / 0.06) ** 2)) + 0.30 * la); });
    const c = Math.min(n, u * n), i0 = Math.min(n - 1, Math.floor(c)), cx = mez(SIERPE[i0][0], SIERPE[i0 + 1][0], c - i0), cy = mez(SIERPE[i0][1], SIERPE[i0 + 1][1], c - i0); k.luz(cx, cy, 80, 120, FRIO, 0.42 * (1 - sua(5, 6.4, t)) * sua(0.3, 0.9, t), true); k.luz(600, 262, 150, 190, FRIO, 0.22 * la); k.luz(860, 40, 420, 620, [0.62, 0.74, 0.98], 0.25);
    const am = mez(0.62, 0.98, sua(0.2, 5.4, t)); k.amb = [am * 0.95, am * 0.98, am]; k.nube = [-26, 5]; k.anNube = 30; k.viento = 2.4; k.niebla = [[0.13, 0.17, 0.22], 0.46]; k.nieblaDe = [0.66, 0.97, 0.05]; suben(k, 600, 250, 30, 130, 120, { b: 0.2, a: 0.7 * Math.min(1, u), tinte: [0.30, 0.72, 1.9], g: 0.6 }); if (t < 6) motas(k, cx, cy, 26, 22, 26, [0.6, 0.9, 1], { a: 0.9 * sua(0.3, 0.8, t), b: 0.2, g: 0.8, sube: 8 });
    nieve(k, 150, { vx: -70, vy: 44, a: 1.0, g: 0.95, vaiven: 10 }); arena(k, 70, [0.70, 0.80, 0.95], { v: -300, a: 0.6, y: [0.62, 1] }); copos(k, 11, { vx: -190, vy: 110, a: 0.9 }); k.flash = 0.10 * la; k.flashC = [0.5, 0.75, 1]; k.vineta = 0.70;
  }, { corte: { como: 'funde', t: 1.3 }, sale: 1.5, textos: [L(5, 1.2, 7.0)], encima: tituloEncima(4, 7.4, 13.6), sonidos: [{ t: 0, id: 'viento_nieve', cine: true, vol: 0.9 }, { t: 0.9, id: 'runas', cine: true }, { t: 4.8, id: 'cuerno', cine: true, vol: 0.9 }, { t: 7.6, id: 'titulo', cine: true }] }),
];
export const PELI_ACTO3 = peli('acto3', 3, tomas);
