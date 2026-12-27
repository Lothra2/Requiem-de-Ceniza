// Los cuatro finales, rehechos con los cuadros vivos (24 dic 2026; los de antes, `guionFinal` en ui/cine_acto7.ts, con `__pelisViejas` o sin tarjeta). Mismas líneas de siempre
// (EPILOGOS en mundo/decisiones.ts), sin texto nuevo: cada línea es una escena, con Vigdis según lo que se decidió, los ecos del viaje (cada uno en su tierra) y el nombre del final.
//  La Vigilia        la Corona en las manos de Auren, que la tapa con el manto y baja la Escalera gris. La cripta con sus voces de día y de noche. La abadía con velas y lo que late abajo. El fuego
//  El Cielo Abierto  Mira la suelta hacia tres estrellas y sube. La cara del cielo se rompe como un vidrio y llueve oro. Una campana, unas brasas y unos muertos que son solo eso. Las estrellas
//  El Rey de Ceniza  se la pone y arde. El trono se lo traga todo. Santa Oria arde por dentro. La tercera brasa se para, late y viene
//  La Corona Fría    se la pone y no pasa nada. Las antorchas lo reciben. Los inviernos, el fuego que no calienta y la carta que siempre sale. Él solo, con la escarcha
// Cada toma deja pasar a la que sigue con un toque (`clicPasa`), y Saltar pasa la película entera.
import { ctx, W, H } from '../nucleo/lienzo';
import { EPILOGOS, ECOS_FINAL, ECO_VESPERIO, type Final } from '../mundo/decisiones';
import { ECO_PIEDRA } from '../mundo/piedra';
import type { DatosHeroe } from '../juego/heroe';
import type { Guion, SonidoToma, Texto, Toma } from './director';
import { T, leer, tituloFin, tomaRefugio } from './cine_acto7';
import { peli, tomaCuadro, sua, mez, lub, golpe, humo, farol, hilos, brasaDelante } from './pelis_kit';
import { dibujarCuadro, suben, chispas, nieve, motas, arena, cuervos, hojas, resplandor, claves, h1, fr, pedirFigura, type Pincel, type V2, type V3 } from './cuadro_vivo';
import { figura, estrellas, humito, copos, bruma, esquirlas, ruta } from './pelis_efectos';
import { suelto } from './pintura_gl';
import { tomaHeroe, tomaPonerse, heroeAOscuras, aroDetras, hondoDe, rayos, vaho, gloria, ORO } from './heroe_corona';
import { enBanco, adelantar, precalentar } from '../audio/banco';
import { tomaForja } from './escenas3d/toma';
import { BAJA3 } from './escenas3d/fin_baja';

type Par = [string, string];
const FUEGO: V3 = [1, 0.42, 0.14], LUNA: V3 = [0.62, 0.74, 1], ROJO: V3 = [1, 0.22, 0.07], TIBIO: V3 = [1, 0.62, 0.30], ALBA: V3 = [1, 0.72, 0.52];
const rnd = (t: number, a: number, b: number) => Math.sin(t * a) * Math.sin(t * b);
const s = (t: number, id: string, vol = 1, o: Partial<SonidoToma> = {}): SonidoToma => ({ t, id, vol, cine: true, ...o });
/** La pista grabada de la escena (hornear/sonido/finales.py), hecha a su medida y con sus golpes en su sitio. Sin el banco (o con `__finalesSinPista`) suenan los sintetizados de antes.
 *  `desde`: la escena sigue a otra con la misma pista, que ya viene sonando. */
const con = (id: string, viejos: SonidoToma[], desde?: number): SonidoToma[] => (enBanco(id) && !(globalThis as any).__finalesSinPista ? [{ t: 0, id, desde }] : viejos);
/** Las oraciones de la `i` a la `j` de una línea (o sus pedazos entre comas, con `coma`). */
const parte = (l: Par, i: number, j = i + 1, coma = false): Par => [0, 1].map((n) => (l[n].match(coma ? /[^.,]+[.,]/g : /[^.]+\./g) ?? [l[n]]).slice(i, j).map((x) => x.trim()).join(' ')) as Par;
const latidos = (de: number, a: number, cada = 1.1, vol = 0.8, o: Partial<SonidoToma> = {}): SonidoToma[] => Array.from({ length: Math.max(0, Math.floor((a - de) / cada) + 1) }, (_, i) => s(de + i * cada, 'latido', vol, o));

// ------------------------------------------------------------------ los lugares que se repiten
/** El jardín de Aun-Saar cuando la gloria ya se fue: gris, sin haz, con las nubes despacio. */
function jardinGris(k: Pincel) {
  k.arco = [1, 0.1, -1.1, 0.10, 0.34]; k.arde = 0; k.titila = 0; k.halo = 0; k.umbral = 0.78; k.brillo = 0.45; k.muerto = [0.17, 0.175, 0.19]; k.amb = [0.79, 0.85, 0.97]; k.luz(250, 40, 420, 520, [0.62, 0.70, 0.86], 0.9);
  k.nube = [9, -5]; k.anNube = 16; k.viento = 1.4; k.niebla = [[0.10, 0.105, 0.115], 0.42]; k.nieblaDe = [0.62, 0.95, 0.02]; k.sat = 0.55; k.vineta = 0.74; k.contraste = 0.15; k.piv = 0.5;
}
/** Las ventanas de Santa Oria: dónde, de qué tamaño y cuánto les toca. */
const VENTANAS: [number, number, number, number][] = [[602, 236, 34, 1], [602, 184, 30, 0.8], [598, 286, 26, 0.8], [540, 268, 34, 0.8], [500, 236, 36, 0.7], [700, 268, 60, 0.6], [770, 236, 60, 0.6]];
/** Santa Oria sin incendio. `v(i)`: cuánta luz tiene cada ventana (1 es una vela; 4, un fuego). */
function abadia(k: Pincel, t: number, v: (i: number) => number, o: { frio?: number; nube?: number } = {}) {
  k.arde = 0; k.titila = 1; k.halo = 0.7; k.muerto = [0.20, 0.22, 0.27]; k.arco = [1, 0, -1.05, 0.05, 0.26]; VENTANAS.forEach(([x, y, r, m], i) => k.fuente(x, y, r, 0.27 * m * v(i) * (0.93 + 0.10 * rnd(t + i * 3, 6, 2.1))));
  const a = o.frio ?? 0.86; k.amb = [a * 0.90, a * 0.98, a * 1.12]; k.luz(290, 70, 420, 520, LUNA, 0.42); [[170, 185, 0], [209, 190, 1.3], [250, 186, 2.4]].forEach(([x, y, f]) => k.pedazo(x, y + 74, 17, 82, { g: 0.022 * Math.sin(t * 1.1 + f), gx: x, gy: y }));
  k.viento = 0.9; k.nube = [o.nube ?? 12, -3]; k.anNube = 22; k.niebla = [[0.085, 0.10, 0.125], 0.48]; k.nieblaDe = [0.72, 0.93, 0.02]; k.agua = 5; k.brilloAgua = 0.5; k.vineta = 0.72; k.piv = 0.3; k.foco = 0.30;
}
/** El paso del norte con la sierpe apagada. `al`: cuánto hay de alba (0 noche cerrada, 1 la mañana). */
function norte(k: Pincel, t: number, al: number) {
  k.arco = [0.10, 0.52, 0.38, 0.16, 0.34]; k.arde = 0; k.mas.tope = 0.25; k.halo = 0; k.titila = 0; const a = mez(0.40, 0.98, al); k.amb = [a * mez(0.80, 1.02, al), a * mez(0.92, 0.97, al), a * mez(1.18, 0.96, al)]; k.luz(880, 30, 420, 640, [mez(0.55, ALBA[0], al), mez(0.68, ALBA[1], al), mez(1, ALBA[2], al)], mez(0.36, 0.72, al), true);
  k.nube = [-12, 3]; k.anNube = 20; k.viento = 1.3; k.niebla = [[mez(0.07, 0.20, al), mez(0.09, 0.19, al), mez(0.13, 0.21, al)], 0.44]; k.nieblaDe = [0.66, 0.97, 0.05]; k.piv = 0.45; k.vineta = 0.72; k.contraste = 0.15; void t;
}
/** Las siete bocas y su aliento, que baja trenzado y entra por la grieta del sello. `n`: cuántas cantan, `ca` cuánto, `cal` una voz tibia que se suma desde este lado. */
const BOCAS: [number, number, number][] = [[168, 180, 1], [272, 182, 1], [372, 200, 1], [505, 206, 0], [636, 200, -1], [742, 184, -1], [846, 180, -1]];
function cantan(k: Pincel, t: number, o: { ca: number; de?: number; c?: V3; cal?: number; una?: { i: number; c: V3; a: number } }) {
  const ca = o.ca, c = o.c ?? [0.52, 0.64, 0.92]; BOCAS.forEach(([x, y, d], i) => k.pedazo(x - d * 14, y + 6, 40, 50, { dy: -2.4 * ca * Math.max(0, Math.sin(t * 1.9 - 0.8 + i * 0.15)), g: -0.02 * d * ca }));
  k.dibuja((q) => {
    const N = q.tactil ? 18 : 30, l = q.r('luz'), br = q.r('brasa'), hilo = (i: number, x: number, y: number, xd: number, b0: number, col: V3, a0: number, gr: number, vi: number) => {
      for (let j = 0; j < N; j++) {
        const v = vi + 0.04 * h1(i * 5 + 1), f = q.t * v + j / N, u = f - Math.floor(f); if (q.t < (o.de ?? 0.4) + i * 0.08 + u * 2.0) continue; const on = Math.sin(u * Math.PI), tr = Math.sin(u * 9 - q.t * 1.5 + i * 0.9) * 15 * on * (0.4 + u), px = mez(x, xd, u ** 1.35) + tr, py = mez(y, 424, u ** 1.7) + Math.cos(u * 7 + q.t * 1.2 + i * 2) * 7 * on, p = q.X(px, py, mez(b0, 0.74, u)), pu = 0.55 + 0.45 * Math.max(0, Math.sin(q.t * 1.9 - 0.8 - u * 3)), a = Math.min(1, u * 7) * (1 - sua(0.90, 1, u)) * pu * a0, r = mez(20, 9, u) * (0.8 + 0.6 * h1(j + i * 40)) * gr;
        suelto(q.S, p[0], p[1], r * 2.3 * q.u, r * 1.7 * q.u, l, col, 0.13 * a, 0.75, u * 2); if (j % 3 === 0) suelto(q.S, p[0], p[1], 3.4 * q.u, 3.4 * q.u, br, [col[0] * 1.5, col[1] * 1.4, col[2] * 1.25], 0.55 * a * h1(j * 3 + i), 1);
      }
    };
    BOCAS.forEach(([x, y, d], i) => { const z = o.una && o.una.i === i ? o.una : null; hilo(i, x + d * 12, y + 3, 512 + (i - 3) * 5, 0.36, z ? z.c : c, z ? z.a : ca, z ? 1.35 : 1, 0.17); if (z) hilo(i, x + 6, y + 3, 520, 0.36, c, ca * 0.9, 1, 0.15); });
    // (la voz de Vigdis: tibia, viene de este lado, por delante de todos)
    if ((o.cal ?? 0) > 0.01) for (let m = 0; m < 3; m++) hilo(11 + m, 236 + m * 16, 566, 508 + m * 6, 1.0, [1, 0.66, 0.34], o.cal! * 1.5, 1.5, 0.15);
    const e = q.X(516, 428, 0.76); suelto(q.S, e[0], e[1], 210 * q.u, 74 * q.u, l, [0.46, 0.60, 0.95], 0.26 * ca * (0.7 + 0.3 * Math.sin(q.t * 1.9)), 1); if (o.cal) suelto(q.S, e[0], e[1], 190 * q.u, 66 * q.u, l, [1, 0.62, 0.30], 0.30 * o.cal, 1);
  });
}
/** El sello de la cripta: su fuego por la grieta. `se`: cuánto. */
function sello(k: Pincel, se: number) { k.arde = 0.85 * Math.min(1, se + 0.15); k.titila = 1; k.halo = 0.9; k.muerto = [0.11, 0.11, 0.13]; k.arco = [1, 0, -1.05, 0.05, 0.26]; k.fuente(530, 470, 70, se); k.fuente(500, 400, 60, se * 0.95); k.fuente(520, 512, 200, se * 0.9); k.luz(520, 440, 90, 330, FUEGO, 0.9 * se, true); }
/** La tumba de Vigdis en su cuadro (`t1`; su lámina _f es el mismo sitio con la nieve encima): la cruz, las piedras y el farol que siempre alguien le prende. */
const FAROL: V2 = [340, 416], PIEDRAS: V2 = [500, 496];
function sitio(k: Pincel, t: number, al: number, o: { nev?: number; cal?: number; farol?: number } = {}) {
  const f = (o.farol ?? 1) * (0.94 + 0.10 * rnd(t, 9, 5.3)), a = mez(0.60, 1.10, al), cal = o.cal ?? 0; k.arde = 0; k.titila = 1; k.halo = 0.9; k.muerto = [0.20, 0.21, 0.25]; k.fuente(FAROL[0], FAROL[1], 62, 1.05 * f); k.mas.nevada = o.nev ?? 0;
  k.amb = [a * mez(0.84, 1.04, al), a * mez(0.94, 0.98, al), a * mez(1.16, 0.96, al)]; k.luz(FAROL[0] + 4, FAROL[1] + 6, 40, 190, FUEGO, 1.05 * f, true); k.luz(900, -30, 420, 760, [mez(0.56, ALBA[0], al), mez(0.68, ALBA[1], al), mez(1, ALBA[2], al)], mez(0.30, 0.95, al)); if (cal > 0.01) k.luz(PIEDRAS[0], PIEDRAS[1] - 12, 36, 150, TIBIO, cal);
  k.nube = [-10, 2]; k.anNube = 18; k.viento = 0; k.niebla = [[mez(0.08, 0.22, al), mez(0.10, 0.21, al), mez(0.15, 0.23, al)], 0.34]; k.nieblaDe = [0.66, 0.97, 0.03]; k.piv = 0.5; k.vineta = 0.72; k.contraste = 0.14;
}

// ------------------------------------------------------------------ La Vigilia
/** Auren sin cara, con la palma abierta (el cuadro `au`): la Corona le baja a la mano y se la hunde lo que pesa. Él no la mira. Al final el manto se le cierra encima. */
const PALMA: V2 = [292, 400];
const recibe = (dur: number, textos: Texto[]): Toma => tomaCuadro('auren', 'au', dur, (k, t) => {
  const G = 2.2, g = Math.max(0, t - G), u = sua(0.05, G, t), tapa = sua(dur - 1.9, dur - 0.15, t), hu = t < G ? 0 : 13 * (1 - Math.exp(-g * 3.8) * Math.cos(g * 7)), res = 1.2 * Math.sin(t * 1.2), X = PALMA[0], Y = PALMA[1] + hu + res, cx = mez(96, X + 10, u), cy = mez(236, Y - 24, u) - 34 * Math.sin(u * Math.PI), lz = (0.30 + 0.70 * u) * (1 - 0.90 * tapa) * (0.95 + 0.05 * Math.sin(t * 6));
  k.camara([[0, 470, 318, 1.12, 0.5], [G, 410, 352, 1.36, 0.1], [dur, 372, 372, 1.62, -0.3]]); k.px = claves([[0, 14], [dur, -10]], t); k.py = claves([[0, -5], [dur, 4]], t); k.piv = 0.6; k.foco = claves([[0, 0.55], [G, 0.70], [dur, 0.70]], t); k.desenfoque = 4; k.arde = 0; k.halo = 0; k.titila = 0; k.muerto = [0.12, 0.13, 0.14]; k.amb = [1.02, 1.08, 1.22]; k.viento = 0.8; k.neutro = 0.3;
  k.luz(cx + 10, cy - 14, 70, 250, ORO, 1.25 * lz, true); k.luz(cx + 150, cy - 150, 160, 300, ORO, 0.55 * lz); k.luz(860, 60, 240, 460, [0.62, 0.76, 0.86], 0.5); k.niebla = [[0.13, 0.15, 0.165], 0.30]; k.nieblaDe = [0.55, 1, 0.02];
  // (el brazo cede con el peso, y el pecho respira)
  k.pedazo(X + 20, PALMA[1] + 14, 170, 110, { dy: hu + res, g: 0.012 * hu / 13, gx: 560, gy: 480 }); k.pedazo(620, 330, 260, 260, { e: 0.008 * Math.sin(t * 1.3), dy: -1.2 * Math.sin(t * 1.3) });
  const c = { x: cx, y: cy, e: mez(1.25, 0.84, u), n: [0.05 * (1 - u) - 0.06 * u, 1, mez(0.12, 0.34, u)] as V3, gi: 1.30 + 0.30 * u, alto: 24, lejos: 780, calor: 0.36 * (1 - 0.6 * tapa), prende: 7, b: 0.72, luz: [1.05, 0.92, 0.72] as V3, de: [-0.4, 0.85, 0.35] as V3, deAtras: [0.3, -0.6, 0.6] as V3, atrasLuz: [0.44, 0.40, 0.42] as V3, aire: [0.15, 0.15, 0.17] as V3 };
  // (los dedos se le cierran encima: el aro pasa siempre por detrás de la mano)
  k.hondo = 0.30; k.hondoY = 1e4; k.corona({ ...c, atras: true });
  resplandor(k, cx, cy, 120, ORO, 0.22 * lz, 0.7); chispas(k, G + 0.02, X, Y - 8, 18, 110, { b: 0.75, abre: 1.5, cae: 110, ancho: 120, g: 0.6, c: [1.1, 0.84, 0.46], a: 0.8, delante: true }); motas(k, cx, cy - 60, 170, 130, 30, [1, 0.84, 0.5], { a: 0.6 * lz, b: 0.75, sube: 8, g: 0.8 });
  // (el manto: pliegues negros que la van tapando desde su lado)
  if (tapa > 0) k.dibuja((q) => { for (let i = 8; i >= 0; i--) { const f = i / 8, x = mez(760, X - 150, tapa) + f * 330 + 4 * Math.sin(t * 1.3 + i * 1.7), p = q.X(x, 400 + 30 * f, 1.0), w = (150 + 40 * h1(i + 5)) * q.u, h = 760 * q.u, gi = 0.20 - 0.10 * f + 0.02 * Math.sin(t * 0.9 + i); suelto(q.S, p[0], p[1], w, h, q.r('brasa'), [0.020, 0.022, 0.025], 1, 0, gi); suelto(q.S, p[0] - w * 0.16, p[1], w * 0.16, h * 0.9, q.r('luz'), [0.085, 0.082, 0.085], 0.5, 0.2, gi); } }, true);
  k.sacude = 1.6 * golpe(t, G, 6); k.vineta = 0.78; k.contraste = 0.14; k.negro = sua(dur - 0.40, dur, t);
}, { entra: 1.2, sale: 0, textos, sonidos: con('fv_manos', [s(0, 'dron_frio', 0.6), s(0.3, 'coro_vesperio', 0.5, { tono: 0.6 }), s(2.2, 'sub', 0.55), { t: 2.22, id: 'golpe_metal', vol: 0.22, tono: 0.8 }, s(dur - 1.7, 'viento_nieve', 0.4, { tono: 0.6 })]) });
/** Auren, de negro, baja la Escalera gris con algo contra el pecho que todavía alumbra un poco. */
const BAJADA: [number, number, number, number][] = [[-1.0, 512, 268, 26], [1.4, 556, 289, 29], [3.0, 604, 308, 33], [4.1, 615, 325, 36], [5.6, 582, 343, 40], [7.4, 536, 364, 45], [9.6, 480, 392, 53]];
const bajaVieja = (dur: number, textos: Texto[]): Toma => tomaCuadro('baja', 'a7', dur, (k, t) => {
  const r = ruta(BAJADA, t), ap = sua(0.4, 3.8, t), izq = sua(3.7, 4.4, t), paso = Math.abs(Math.sin(t * 3.6)) * 0.035 * r.s, y = r.y - paso; k.camara([[0, 640, 232, 2.35, 0.5], [dur, 652, 290, 1.96, -0.2]]); jardinGris(k); k.px = claves([[0, 10], [dur, -8]], t); k.foco = 0.44; k.desenfoque = 2.5; k.filo = 0.5; k.sat = 0.64; k.amb = [0.94, 0.98, 1.08];
  for (const [a, esp] of [[1 - izq, false], [izq, true]] as [number, boolean][]) figura(k, 'figura', r.x, y, r.s, { c: [0.30, 0.29, 0.32], b: 0.44, onda: 0.9, espejo: esp, a, pie: 0.72 });
  resplandor(k, r.x, y - r.s * 0.60, 15, ORO, 0.60 * (1 - ap) + 0.07, 0.45); k.luz(r.x, y - r.s * 0.4, 14, 54, ORO, 0.9 * (1 - 0.9 * ap), true); motas(k, r.x, y - r.s * 0.6, 14, 18, 12, [1, 0.84, 0.5], { a: 0.7 * (1 - ap), b: 0.45, sube: 9, g: 0.5 });
  nieve(k, 120, { vx: 5, vy: 22, c: [0.62, 0.61, 0.62], a: 0.85, g: 0.75 }); humo(k, 0, 560, 470, 9, 20, { ancho: 700, sube: 40, b: 0.6, c: [0.26, 0.255, 0.26], a: 0.6 });
}, { entra: 0.9, sale: 0.8, textos, sonidos: con('fv_baja', [s(0, 'viento_nieve', 0.5, { tono: 0.75 }), ...[0.5, 1.4, 2.3, 3.2, 4.1, 5.0].filter((x) => x < dur - 0.6).map((t, i) => ({ t, id: 'golpe_metal', vol: 0.07 - i * 0.008, tono: 0.55 } as SonidoToma))]) });
/** La misma, en 3D (escenas3d/fin_baja.ts): la escalera de mármol partida que dobla en el aire y él de negro, a contraluz, con el bulto contra el pecho. */
const bajaAuren = (dur: number, textos: Texto[]): Toma[] => { const v = bajaVieja(dur, textos); return tomaForja(BAJA3, { entra: 0.9, sale: 0.8, textos, sonidos: v.sonidos }, v); };
/** La cripta nueva: los que cantan, de día y de noche, y lo de abajo que se va quedando quieto. */
const cripta = (dur: number, textos: Texto[]): Toma => tomaCuadro('cripta', 'l3', dur, (k, t) => {
  const u = t / dur, di = 0.5 - 0.5 * Math.cos(u * 4 * Math.PI), la = lub(t * 0.85), se = mez(1.10, 0.24, sua(0.10, 0.84, u)) * (0.78 + 0.34 * la), L: V3 = [mez(LUNA[0], 1, di), mez(LUNA[1], 0.86, di), mez(LUNA[2], 0.62, di)];
  k.camara([[0, 512, 104, 1.95, -0.7], [dur * 0.40, 505, 250, 1.36, 0], [dur, 522, 384, 1.80, 0.5]]); k.px = claves([[0, -10], [dur, 12]], t); k.py = claves([[0, 8], [dur, -6]], t); k.piv = 0.55; k.dol = claves([[0, 0], [dur, 0.08]], t); k.foco = claves([[0, 0.30], [dur * 0.5, 0.45], [dur, 0.78]], t); k.desenfoque = 6;
  sello(k, se); const a = mez(0.52, 0.86, di); k.amb = [a * mez(0.94, 1.02, di), a, a * mez(1.20, 0.92, di)]; k.luz(520, 40, 260, 360, L, 0.40 + 0.75 * di); k.viento = 0.5; cantan(k, t, { ca: 1, de: -3 }); motas(k, 520, 190, 130, 210, 60, [mez(0.7, 1, di), mez(0.8, 0.9, di), mez(1, 0.7, di)], { a: 0.7, b: 0.3 }); suben(k, 530, 500, 18, 260, 160, { b: 0.9, a: 0.8 * se });
  k.vineta = 0.78; k.contraste = 0.15; k.flash = 0.03 * la * se;
}, { entra: 0.9, sale: 0.8, textos, sonidos: con('fv_cripta', [s(0, 'coro_vesperio', 0.85, { tono: 0.5 }), ...latidos(1.0, dur * 0.72, 1.294, 0.5, { tono: 0.8 }), s(dur * 0.5, 'campana', 0.4, { tono: 0.6 })]) });
/** Santa Oria con sus velas, y abajo de la colina lo que late. Cuando alguien quiere dejar de cantar, una ventana se apaga y lo de abajo se aviva. */
const vela = (dur: number, textos: Texto[]): Toma => tomaCuadro('vela', 'a1', dur, (k, t) => {
  const D = dur * 0.70, V = dur * 0.88, falta = sua(D, D + 0.5, t) * (1 - sua(V, V + 0.8, t)), la = lub(t * (0.80 + 0.12 * falta)), h = (0.20 + 0.10 * la) + falta * (0.45 + 0.75 * la);
  k.camara([[0, 602, 214, 3.1, 0.6], [dur * 0.42, 610, 262, 1.62, 0.1], [dur, 560, 292, 1.08, -0.3]]); k.px = claves([[0, 8], [dur, -12]], t); k.py = claves([[0, 4], [dur, -3]], t); abadia(k, t, (i) => 1.9 * (i === 1 ? 1 - 0.96 * falta : 1) * (1 + 0.06 * Math.sin(t * 1.9 + i)), { frio: 1.04 }); k.desenfoque = claves([[0, 6], [dur, 2]], t);
  // lo que duerme abajo: la tierra de la colina se le trasluce
  k.luz(650, 350, -20, 230, ROJO, 1.15 * h); k.luz(650, 372, 30, 120, ROJO, 0.8 * h); k.dibuja((q) => { const p = q.X(652, 356, 0.34), l = q.r('luz'); suelto(q.S, p[0], p[1], 470 * q.u, 92 * q.u, l, [1, 0.16, 0.05], 0.26 * h, 1); suelto(q.S, p[0], p[1] + 6 * q.u, 230 * q.u, 40 * q.u, l, [1, 0.30, 0.10], 0.26 * h, 1); });
  humito(k, D + 0.1, 602, 176, { b: 0.2, alto: 46, r: 4, a: 0.35, dura: 3 }); suben(k, 650, 352, 12, 260, 60, { b: 0.34, a: falta * 0.9, g: 0.6 }); nieve(k, 70, { vx: 10, vy: 18, c: [0.5, 0.52, 0.56], a: 0.4, g: 0.7 }); cuervos(k, D + 0.3, 330, 170, -52, -46, 5, { b: 0.62, g: 0.8, abre: 70 }); k.sacude = 0.9 * falta * la;
}, { entra: 0.9, sale: 0.8, textos, sonidos: con('fv_vela', [s(0, 'organo_pozo', 0.45, { tono: 1.2 }), s(0.4, 'coro_vesperio', 0.4, { tono: 0.55 }), ...latidos(0.6, dur - 0.5, 1.375, 0.45, { tono: 0.75 }), s(dur * 0.70, 'apaga', 0.6), s(dur * 0.88, 'brasa_nace', 0.3, { tono: 1.6 })]) });
/** Vigdis camina con su farol: el hielo gotea, la sierpe ya no está y el sol le da de costado. */
const deshielo = (dur: number, textos: Texto[]): Toma => tomaCuadro('vigdis', 'a4', dur, (k, t) => {
  const u = t / dur; k.camara([[0, 410, 440, 2.30, -0.6], [dur, 452, 372, 1.50, 0.2]]); k.px = claves([[0, 12], [dur, -10]], t); k.py = claves([[0, -4], [dur, 4]], t); norte(k, t, 0.80 + 0.20 * sua(0, 0.8, u)); k.luz(760, 150, 180, 520, [1, 0.72, 0.46], 0.75); k.claros = [1.07, 1.0, 0.90]; k.dol = 0.05 * u; k.foco = 0.62; k.desenfoque = 5;
  k.pedazo(372, 448, 62, 78, { dy: -1.3 * Math.abs(Math.sin(t * 2.9)), g: 0.012 * Math.sin(t * 2.9) }); const [lx, ly] = farol(k, 408, 436, 15, 0.10 * Math.sin(t * 2.9 + 0.6), { cadena: 3, b: 0.63, luz: 0.9 }); k.luz(lx, ly + 6, 30, 120, FUEGO, 0.95, true);
  // lo que gotea y lo que corre
  for (let i = 0; i < 9; i++) { const c = 1.1 + h1(i) * 1.6, n = Math.floor((t + h1(i + 9) * c) / c); esquirlas(k, n * c - h1(i + 9) * c, 250 + h1(i + 20 + n) * 340, 60 + h1(i + 30 + n) * 160, 12, 10, 4, { b: 0.12, sem: i * 40 + n, sale: 0.2, dura: 1.3, g: 0.55, c: [0.75, 0.88, 1] }); } motas(k, 560, 470, 380, 60, 60, [1, 0.88, 0.72], { a: 0.8, b: 0.6, g: 0.8, sube: 1 });
  nieve(k, 60, { vx: -12, vy: 26, a: 0.7, g: 0.85 }); bruma(k, 430, 60, 12, [0.72, 0.66, 0.64], { a: 0.08, v: -10, b: 0.4 });
}, { entra: 0.9, sale: 0.7, textos, sonidos: con('fv_deshielo', [s(0, 'viento_nieve', 0.35, { tono: 1.1 }), s(0.4, 'nana', 0.9)]) });
/** Su canción entre las otras siete: la cripta se queda quieta. */
const canta = (dur: number, textos: Texto[]): Toma => tomaCuadro('canta', 'l3', dur, (k, t) => {
  const c = sua(0.4, 3.0, t), qu = sua(dur * 0.45, dur * 0.85, t), la = lub(t * 0.85) * (1 - qu), se = mez(0.55, 0.05, qu) * (0.8 + 0.4 * la); k.camara([[0, 430, 420, 1.75, 0.6], [dur, 505, 300, 1.12, -0.2]]); k.px = claves([[0, 12], [dur, -8]], t); k.piv = 0.55; k.foco = claves([[0, 0.8], [dur, 0.5]], t); k.desenfoque = 6;
  sello(k, se); k.amb = [mez(0.58, 0.72, c), mez(0.62, 0.68, c), mez(0.76, 0.70, c)]; k.luz(520, 50, 260, 340, LUNA, 0.5); k.luz(270, 560, 160, 380, TIBIO, 0.75 * c, true); k.viento = 0.5; cantan(k, t, { ca: 0.8, de: -3, cal: c }); motas(k, 500, 260, 360, 230, 60, [1, 0.78, 0.48], { a: 0.6 * c, b: 0.6 }); k.vineta = 0.78; k.contraste = 0.15;
}, { entra: 0.7, sale: 0.8, textos, sonidos: con('fv_canta', [s(0, 'coro_vesperio', 0.55, { tono: 0.5 }), s(0.2, 'nana', 1), ...latidos(0.8, dur * 0.6, 1.294, 0.4, { tono: 0.75 })]) });
/** La tumba que amanece limpia: de noche la nieve la tapa entera y a la mañana está otra vez como la dejaron, dos veces. Las piedras humean. */
const tibia = (dur: number, textos: Texto[]): Toma => tomaCuadro('vigdis', 't1', dur, (k, t) => {
  const N = dur / 2.15, f = Math.min(1.98, t / N), g = f - Math.floor(f), noche = 0.5 + 0.5 * Math.cos((g - 0.38) * 2 * Math.PI), al = 1 - sua(0.10, 0.90, noche), nev = sua(0.10, 0.44, g) * (1 - sua(0.62, 0.90, g)), cal = 0.20 + 0.85 * sua(0.5, 0.72, g) * (1 - sua(0.90, 1, g));
  k.camara([[0, 500, 300, 1.05, 0.5], [dur * 0.55, 478, 384, 1.55, 0], [dur, 470, 420, 1.95, -0.4]]); k.px = claves([[0, -12], [dur, 10]], t); k.foco = 0.62; k.desenfoque = 5; sitio(k, t, al, { nev, cal: cal * (0.85 + 0.15 * Math.sin(t * 2)), farol: 0.55 + 0.55 * (1 - al) });
  for (const [i, [x, y]] of ([[470, 470], [536, 478], [500, 456]] as V2[]).entries()) humito(k, i * 0.4 - 3, x, y, { b: 0.62, alto: 96, r: 13, a: 0.20 * cal, dura: 60, c: [0.70, 0.68, 0.70] }); nieve(k, 170, { vx: -16, vy: 50, a: 1.1 * sua(0.04, 0.20, g) * (1 - sua(0.52, 0.68, g)), g: 1 }); copos(k, 7, { vx: -40, vy: 64, a: 0.8 * sua(0.04, 0.20, g) * (1 - sua(0.52, 0.68, g)) });
}, { entra: 0.9, sale: 0.9, textos, sonidos: con('fv_tibia', [s(0, 'viento_nieve', 0.5), s(dur * 0.30, 'nana', 0.55, { tono: 0.9 })]) });

// ------------------------------------------------------------------ El Cielo Abierto
/** Las tres estrellas que Mira liberó (están pintadas: se encienden de a una). */
const TRES: V2[] = [[425, 145], [487, 96], [571, 133]];
/** Mira de espaldas con los brazos abiertos (el cuadro `mi`): la Corona le sube por detrás de la cabeza hasta quedar encima, la suelta, y no cae. */
const levanta = (dur: number, textos: Texto[]): Toma => tomaCuadro('mira', 'mi', dur, (k, t) => {
  const S = dur * 0.50, u = sua(1.0, S - 0.2, t), g = Math.max(0, t - S), sube = g < 0.4 ? 0 : (g - 0.4) ** 1.75, est = (i: number) => sua(0.9 + i * 0.8, 1.7 + i * 0.8, t), cy = mez(306, 138, u) + (g > 0 ? 7 * Math.exp(-g * 4) * Math.sin(g * 9) : 0) - sube * 9.5, e = mez(0.60, 0.54, u) / (1 + 0.30 * sube), lz = mez(0.30, 1, u) * (0.94 + 0.06 * Math.sin(t * 5)) * Math.exp(-sube * 0.10), n = [est(0), est(1), est(2)];
  k.camara([[0, 500, 372, 1.62, -0.5], [S, 500, 268, 1.30, 0.1], [dur, 500, 224, 1.06, 0.4]], [[0, 500, 300, 1.50, -0.5], [S, 500, 214, 1.16, 0.1], [dur, 500, 164, 1.02, 0.4]]); k.px = 8 * Math.sin(t * 0.35 - 0.6); k.py = claves([[0, -5], [dur, 5]], t); k.piv = 0.5; k.foco = claves([[0, 0.62], [S, 0.5], [dur, 0.35]], t); k.desenfoque = 4; k.arde = 0; k.halo = 0; k.titila = 0; k.muerto = [0.16, 0.16, 0.17]; k.neutro = 0.3; k.viento = 1.3;
  k.amb = [0.66, 0.70, 0.82]; k.luz(500, cy - 6, 60, 300, ORO, 1.15 * lz, true); k.luz(487, 96, 200, 520, LUNA, 0.25 * n[0] + 0.25 * n[1] + 0.25 * n[2]); k.niebla = [[0.24, 0.24, 0.25], 0.34]; k.nieblaDe = [0.5, 1, 0.02];
  // (los brazos se le alzan un poco más, y al soltarla se abren)
  const br = 0.055 * u + 0.030 * sua(0, 0.7, g); k.pedazo(318, 316, 160, 84, { g: br, gx: 440, gy: 306 }); k.pedazo(676, 296, 160, 84, { g: -br, gx: 556, gy: 300 }); k.pedazo(500, 420, 150, 240, { e: 0.007 * Math.sin(t * 1.5), dy: -1.2 * Math.sin(t * 1.5) });
  k.hondo = 0.42; k.hondoY = 1e4; const c = { x: mez(499, 489, Math.min(1, sube * 0.2)) + 1.5 * Math.sin(t * 0.9), y: cy, e, n: [0.08 * Math.sin(t * 0.9), 1, mez(0.42, 0.20, sua(0, 2.4, g))] as V3, gi: 1.3 + 0.25 * u + 0.60 * g, alto: mez(20, 6, sua(0, 2.5, g)), lejos: 800, calor: 0.30 + 0.30 * lz, prende: 7, luz: [1.0, 0.94, 0.84] as V3, de: [0.1, 0.9, 0.3] as V3, deAtras: [0.2, 0.7, -0.4] as V3, atrasLuz: [0.55, 0.66, 1.0] as V3, aire: [0.16, 0.175, 0.23] as V3 }; k.corona({ ...c, atras: true, b: 0.42 });
  k.detras.push((q) => { const p = q.X(500, cy, 0.42), L = q.r('luz'); suelto(q.S, p[0], p[1], 420 * q.u * (0.6 + 0.4 * lz), 300 * q.u, L, [1, 0.70, 0.32], 0.26 * lz, 1); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283 + t * 0.05, l = (120 + 90 * h1(i)) * sua(0.2, 1.2, g + u * 0.6); suelto(q.S, p[0] + Math.cos(an) * l * 0.7 * q.u, p[1] + Math.sin(an) * l * 0.7 * q.u, l * 1.2 * q.u, (9 + 16 * h1(i + 9)) * q.u, L, [1, 0.76, 0.40], 0.10 * lz, 1, an); } });
  TRES.forEach(([x, y], i) => { const a = n[i] * (0.85 + 0.15 * Math.sin(t * (2.1 + i) + i * 2)); k.detras.push((q) => { const p = q.X(x, y, 0.05), l = q.r('luz'), b2 = q.r('brasa'), z = q.u * (0.62 + 0.5 * golpe(t, 0.9 + i * 0.8, 2)); suelto(q.S, p[0], p[1], 92 * z, 92 * z, l, LUNA, 0.40 * a, 1); suelto(q.S, p[0], p[1], 9 * z, 9 * z, b2, [1.1, 1.15, 1.25], a, 1); suelto(q.S, p[0], p[1], 84 * z, 1.6 * z, b2, [0.8, 0.9, 1.1], 0.7 * a, 1); suelto(q.S, p[0], p[1], 1.6 * z, 84 * z, b2, [0.8, 0.9, 1.1], 0.7 * a, 1); }); });
  chispas(k, S + 0.1, 500, 150, 34, 150, { b: 0.45, abre: 1.9, cae: -20, ancho: 110, g: 0.6, c: [1.1, 0.9, 0.56], a: 0.9 }); suben(k, 500, cy + 10, 22, 130, 170, { a: 0.8 * sua(0, 0.8, g), b: 0.42, g: 0.7, tinte: [1, 1.15, 1.2] }); motas(k, 500, 260, 420, 220, 60, [1, 0.88, 0.66], { a: 0.5 * lz, b: 0.6, g: 0.8, sube: 10 }); hojas(k, 4, { a: 0.5, e: 0.4, y: [200, 520], sube: 60, v: 0.5 }); k.vineta = 0.74; k.contraste = 0.14;
}, { entra: 1.2, sale: 0.45, textos, sonidos: con('fc_levanta', [s(0, 'coro_vesperio', 0.45, { tono: 1.1 }), ...[0.9, 1.7, 2.5].map((t, i) => s(t, 'cordon', 0.4, { tono: 1 + i * 0.12 })), s(dur * 0.50, 'brasa_vuela', 0.45, { tono: 1.4 }), s(dur * 0.5 + 0.5, 'canto_alba', 0.5)]) });
/** La Corona sube del valle hasta la frente del dios, el cielo revienta como un vidrio y detrás está la noche. Llueve oro. */
const rompe = (dur: number, textos: Texto[]): Toma => tomaCuadro('rompe', 'g1', dur, (k, t) => {
  const C = 3.3, B = 4.7, u = sua(0.2, C, t), g = t - B, x = mez(384, 478, u ** 1.2), y = mez(470, 172, u) + (t > C ? 1.5 * Math.sin(t * 40) * sua(C, B, t) : 0), ra = 620 * sua(C, B - 0.05, t) ** 1.5 + (t > C ? 40 : 0), ll = sua(0.8, 3.0, g);
  k.camara([[0, 392, 424, 2.1, 0.5], [C, 468, 214, 1.55, 0], [B - 0.1, 478, 192, 1.72, -0.5], [B + 1.6, 492, 250, 1.12, 0], [dur, 500, 330, 1.18, 0.2]]); k.px = claves([[0, 8], [B, -6], [dur, -10]], t); k.piv = 0.22; k.foco = 0.22; k.desenfoque = 5;
  k.arde = 0; k.titila = 1; k.halo = 0.5; k.muerto = [0.16, 0.165, 0.20]; const a = mez(0.86, 1.05, ll); k.amb = [a * mez(0.92, 1.04, ll), a * mez(0.97, 0.96, ll), a * mez(1.12, 0.92, ll)]; k.luz(240, 40, 420, 600, LUNA, 0.5); if (t < B) k.luz(x, y, 110, 240, ORO, 0.9 * sua(0, 0.6, t), true); k.nube = [14, -4]; k.anNube = 34; k.pedazo(500, 170, 250, 230, { e: 0.010 * Math.sin(t * 1.4) + 0.012 * sua(C, B, t) * Math.sin(t * 31) });
  if (t < B + 0.25) k.corona({ x, y, e: mez(0.12, 0.62, u) * (1 + 0.05 * sua(C, B, t)), n: [0.12 * Math.sin(t * 1.3), 1, mez(0.25, 0.5, u)], gi: 1.2 * t, alto: 12, lejos: 900, calor: 0.45 + 0.9 * sua(C, B, t), prende: 7, a: 1 - sua(0, 0.2, g), b: 0.22, luz: [1.15, 1.0, 0.78], de: [-0.2, 0.7, 0.6], aire: [0.2, 0.19, 0.18] });
  resplandor(k, x, y, 46 + 60 * sua(C, B, t), ORO, (0.35 + 0.65 * sua(C, B, t)) * (t < B ? 1 : Math.exp(-g * 3)), 0.2); suben(k, x, y + 10, 16, 40, 90, { a: 0.9 * (t < C ? 1 : 0), b: 0.2, g: 0.6 });
  if (t > C) k.vidrio = { x: 478, y: 172, raja: ra, rompe: g, luz: 0.45 + 0.9 * sua(C, B, t) + 1.2 * golpe(t, B, 1.6), c: [1, 0.80, 0.46] };
  if (g > 0) { estrellas(k, 0, 0, 1000, 330, 130, { a: 0.9 * sua(0.2, 1.6, g), g: 1.1 });
    // el oro tibio que llueve, de lejos fino y de cerca gordo, y el valle que lo devuelve
    nieve(k, 170, { vx: -6, vy: 150, c: [1.1, 0.78, 0.34], a: 1.15 * ll, g: 0.62, raya: 13, vaiven: 2, suma: 1 }); nieve(k, 46, { vx: -8, vy: 210, c: [1.2, 0.92, 0.50], a: 0.9 * ll, g: 0.9, raya: 20, vaiven: 2, suma: 1, sem: 300 }); k.luz(500, 470, 140, 640, ORO, 0.55 * ll); k.dibuja((q) => { for (let i = 0; i < 46; i++) { const c = 0.5 + h1(i) * 0.7, n = (t + h1(i + 9) * 4) / c, f = fr(n), m = Math.floor(n), px = h1(i * 3 + m * 7.1) * 1000, py = 470 + h1(i * 5 + m * 3.3) * 90, p = q.X(px, py, 0.7), r = (2 + 7 * f) * q.u; suelto(q.S, p[0], p[1], r * 2.2, r * 0.7, q.r('luz'), [1, 0.76, 0.34], 0.5 * (1 - f) * ll, 1); } }); }
  k.luz(393, 481, 34, 62, [1, 0.58, 0.24], 1.6); resplandor(k, 393, 482, 17, [1, 0.56, 0.22], 0.6, 0.18); k.sacude = 1.5 * sua(C, B, t) * (t < B ? 1 : 0) + 7 * golpe(t, B, 2.6); k.flash = 0.9 * golpe(t, B, 4); k.flashC = [1, 0.86, 0.56]; k.vineta = 0.68; k.contraste = 0.15;
}, { entra: 0.45, sale: 0.9, textos, sonidos: con('fc_rompe', [s(0, 'canto_alba', 0.55), s(3.3, 'hielo_cruje', 0.9, { tono: 1.7 }), s(4.0, 'hielo_cruje', 1, { tono: 1.4 }), s(4.7, 'sub', 1), s(4.7, 'campana', 0.7, { tono: 1.4 }), s(4.75, 'hielo_cruje', 1.1, { tono: 0.9 }), s(6.0, 'coro_vesperio', 0.55, { tono: 1.3 })]) });
/** Sin dioses: el mar en calma y la campana que nadie tira; unas brasas; unas tumbas. */
function sinDioses(l: Par): Toma[] {
  const X = (i: number, j: number, t0: number, t1: number): Texto => { const p = parte(l, i, j, true); return { t0, t1, es: p[0], en: p[1] }; };
  return [
    tomaCuadro('campana', 'a6', 7.2, (k, t, dur) => {
      const g = 0.055 * Math.sin(t * 1.15) * (0.6 + 0.4 * sua(3, 4.4, t)); k.camara([[0, 500, 281, 1.04, 0.2], [3.4, 500, 262, 1.22, 0], [3.42, 505, 222, 2.55, -0.4], [dur, 505, 228, 2.75, 0.2]]); k.px = claves([[0, -8], [dur, 8]], t); k.piv = 0.4; k.foco = 0.40; k.desenfoque = 4; k.arde = 0; k.amb = [1.12, 1.0, 0.92]; k.luz(200, 60, 420, 700, ALBA, 0.95, true); k.agua = 3; k.brilloAgua = 0.75; k.nube = [8, -2]; k.anNube = 16; k.sat = 0.9; k.viento = 0.6; k.vineta = 0.62;
      k.pedazo(505, 238, 50, 62, { g, gx: 505, gy: 172 }); cuervos(k, 0.3, 250, 210, 34, -9, 7, { b: 0.2, g: 0.45, abre: 90, c: [0.32, 0.33, 0.34] }); motas(k, 430, 400, 380, 60, 60, [1, 0.86, 0.66], { a: 0.8, b: 0.6, g: 0.8, sube: 1 });
    }, { entra: 0.8, sale: 0, textos: [X(0, 2, 0.4, 3.3), X(2, 3, 3.6, 7.0)], sonidos: con('fc_campana', [s(0, 'viento_nieve', 0.3, { tono: 1.2 }), s(4.0, 'campana', 0.55, { tono: 1.05 })]) }),
    tomaCuadro('brasas', 'l2', 3.0, (k, t, dur) => {
      const u = t / dur; k.camara([[0, 508, 428, 2.4, 0.4], [dur, 506, 420, 2.05, 0]]); k.piv = 0.6; k.foco = 0.68; k.desenfoque = 6; k.arde = 0.25; k.halo = 0.7; k.muerto = [0.12, 0.10, 0.095]; const f = mez(0.62, 0.34, u); k.fuente(506, 440, 78, f * (0.9 + 0.1 * rnd(t, 6, 3))); k.fuente(306, 412, 78, f * 0.9); k.fuente(703, 412, 78, f * 0.8); k.fuente(317, 338, 58, f * 0.6); k.fuente(691, 338, 58, f * 0.6); k.amb = [0.78, 0.72, 0.70]; k.luz(506, 410, 60, 160, TIBIO, 0.7 * f, true); k.luz(300, 60, 380, 480, ALBA, 0.45); k.viento = 0.5; suben(k, 506, 440, 10, 60, 110, { a: 0.6, b: 0.7, g: 0.7 }); humito(k, -2, 506, 420, { b: 0.7, alto: 90, r: 7, a: 0.3, dura: 20 }); k.vineta = 0.76;
    }, { entra: 0, sale: 0, textos: [X(3, 4, 0.05, 2.9)], sonidos: con('fc_solo', [s(0, 'apaga', 0.35)]) }),
    tomaCuadro('muertos', 'a1', 4.6, (k, t, dur) => {
      k.camara([[0, 560, 452, 2.2, -0.4], [dur, 552, 380, 1.45, 0.1]]); k.px = claves([[0, 10], [dur, -8]], t); k.arde = 0; k.halo = 0; k.muerto = [0.26, 0.27, 0.30]; k.piv = 0.5; k.foco = claves([[0, 0.62], [dur, 0.4]], t); k.desenfoque = 6; const a = mez(0.94, 1.12, t / dur); k.amb = [a * 1.04, a * 0.98, a * 0.96]; k.luz(290, 60, 420, 620, ALBA, 0.75, true); k.nube = [10, -3]; k.anNube = 18; k.viento = 0.8; k.niebla = [[0.20, 0.185, 0.18], 0.5]; k.nieblaDe = [0.72, 0.93, 0.02]; k.vineta = 0.66; cuervos(k, 0.8, 700, 420, 46, -40, 4, { b: 0.55, g: 0.9, abre: 60 }); motas(k, 560, 430, 380, 70, 40, [1, 0.88, 0.70], { a: 0.6, b: 0.6, g: 0.8, sube: 2 });
    }, { entra: 0, sale: 0.9, textos: [X(4, 5, 0.05, 4.2)], sonidos: con('fc_solo', [s(0, 'viento_nieve', 0.4, { tono: 0.9 })], 3.0) }),
  ];
}
/** Vigdis con su farol en el paso, y el farol que se queda prendido en una piedra mientras ella se va (el cuadro `la`). */
const lampara = (l: Par): Toma[] => {
  const D = leer(l), A = D * 0.52, B = D - A; return [tomaCuadro('vigdis', 'a4', A, (k, t) => {
    k.camara([[0, 404, 430, 1.95, -0.5], [A, 446, 356, 1.34, 0.2]]); norte(k, t, 0.20); k.px = claves([[0, 10], [A, -8]], t); k.foco = 0.6; k.desenfoque = 4; k.pedazo(372, 448, 62, 78, { dy: -1.3 * Math.abs(Math.sin(t * 2.7)), g: 0.012 * Math.sin(t * 2.7) }); const [lx, ly] = farol(k, 408, 436, 15, 0.10 * Math.sin(t * 2.7 + 0.6), { cadena: 3, b: 0.63 }); k.luz(lx, ly + 6, 30, 150, FUEGO, 1.35, true);
    estrellas(k, 560, 0, 1000, 150, 60, { a: 0.75 }); nieve(k, 110, { vx: -14, vy: 30, a: 0.9, g: 0.9 }); copos(k, 5, { vx: -30, vy: 40, a: 0.6 });
  }, { entra: 0.9, sale: 0.5, textos: T(parte(l, 0, 2), 0.7, A - 0.4), sonidos: con('fc_lampara', [s(0, 'viento_nieve', 0.5), s(0.5, 'nana', 0.9)]) }),
  tomaCuadro('lampara', 'la', B, (k, t) => {
    const u = t / B, f = 0.92 + 0.10 * rnd(t, 8.3, 5.1), paso = Math.abs(Math.sin(t * 2.3)); k.camara([[0, 474, 372, 1.80, 0.4], [B * 0.5, 540, 372, 1.40, 0], [B, 560, 318, 1.06, -0.2]]); k.px = claves([[0, 12], [B, -10]], t); k.py = claves([[0, -5], [B, 4]], t); k.piv = 0.6; k.foco = claves([[0, 0.70], [B, 0.55]], t); k.desenfoque = 4;
    k.arde = 0; k.titila = 1; k.halo = 0.9; k.muerto = [0.2, 0.2, 0.24]; k.fuente(465, 384, 60, 1.05 * f); k.amb = [0.50, 0.57, 0.76]; k.luz(465, 380, 46, 250, FUEGO, 0.85 * f, true); k.luz(820, -40, 420, 760, LUNA, 0.30); k.niebla = [[0.16, 0.19, 0.26], 0.34]; k.nieblaDe = [0.55, 1, 0.02];
    // (ella se va, cada vez más chica, y no mira para atrás. Y al final, entre la niebla, hay alguien que la espera)
    k.mas.nevada = sua(B * 0.56, B * 0.86, t);
    k.pedazo(790, 392, 36, 58, { dy: -5 * u - 0.9 * paso, g: 0.010 * Math.sin(t * 2.3), e: -0.10 * u, gx: 790, gy: 428 }); suben(k, 465, 368, 5, 10, 70, { a: 0.7, b: 0.72, g: 0.5 }); motas(k, 464, 400, 90, 60, 26, [1, 0.72, 0.36], { a: 0.6, b: 0.72, g: 0.7, sube: 8 });
    estrellas(k, 0, 0, 1000, 210, 70, { a: 0.8 }); nieve(k, 100, { vx: -8, vy: 22, a: 0.8, g: 0.85 }); copos(k, 6, { vx: -18, vy: 30, a: 0.6 }); k.vineta = 0.72; k.contraste = 0.14;
  }, { entra: 0.5, sale: 1.1, textos: T(parte(l, 2, 9), 0.5, B - 0.7), sonidos: con('fc_lampara', [s(0, 'viento_nieve', 0.45, { tono: 0.9 }), s(B * 0.3, 'nana', 0.6, { tono: 1.05 })], A) })];
};
/** La primera noche sin dioses la nieve de la tumba se va sola, de las piedras para afuera, y gotea oro. Y debajo no hay nadie: unas huellas se van. */
const vacia = (dur: number, l: Par): Toma[] => {
  const A = Math.max(5.4, leer(parte(l, 0), 4.6)), B = dur - A; return [tomaCuadro('vigdis', 't1', A, (k, t) => {
    const d = sua(1.0, A - 0.8, t); k.camara([[0, 500, 330, 1.10, 0.4], [A, 496, 420, 1.75, -0.2]]); k.px = claves([[0, -10], [A, 8]], t); k.foco = 0.62; k.desenfoque = 5; sitio(k, t, 0.10, { nev: 1 - d, cal: 0.9 * d, farol: 0.9 }); esquirlas(k, 1.0, PIEDRAS[0], PIEDRAS[1] - 40, 40, 30, 60, { b: 0.6, sale: A - 2.4, g: 0.8 });
    for (const [i, [x, y]] of ([[440, 470], [500, 452], [566, 474]] as V2[]).entries()) humito(k, 1.2 + i * 0.5, x, y, { b: 0.62, alto: 120, r: 15, a: 0.30 * d, dura: 12, c: [0.74, 0.76, 0.82] }); nieve(k, 70, { vx: -5, vy: 70, c: [1.1, 0.80, 0.38], a: 0.55, g: 0.6, raya: 9, vaiven: 2, suma: 1 }); nieve(k, 60, { vx: -10, vy: 26, a: 0.6 * (1 - d), g: 0.9, sem: 60 });
  }, { entra: 0.9, sale: 0.35, textos: T(parte(l, 0), 0.7, A - 0.3), sonidos: con('fc_vacia', [s(0, 'viento_nieve', 0.5), s(1.0, 'hielo_cruje', 0.7, { tono: 1.2 }), s(A * 0.5, 'nana', 0.5, { tono: 1.1 })]) }),
  tomaCuadro('nadie', 't2', B, (k, t) => {
    const u = t / B; k.camara([[0, 500, 470, 2.30, 0.4], [B * 0.42, 500, 452, 1.95, 0], [B, 520, 316, 1.10, -0.2]]); k.px = claves([[0, 10], [B, -10]], t); k.foco = claves([[0, 0.72], [B * 0.5, 0.60], [B, 0.45]], t); k.desenfoque = 6; sitio(k, t, 0.08 + 0.34 * sua(0.45, 1, u), { farol: 1 - 0.5 * sua(0.5, 1, u) }); motas(k, 500, 470, 130, 60, 26, [0.75, 0.86, 1], { a: 0.7, b: 0.7, g: 0.8, sube: 10 });
    nieve(k, 40, { vx: -5, vy: 60, c: [1.1, 0.80, 0.38], a: 0.4, g: 0.55, raya: 8, vaiven: 2, suma: 1 }); nieve(k, 50, { vx: -8, vy: 20, a: 0.6, g: 0.8, sem: 60 });
  }, { entra: 0.35, sale: 1.0, textos: T(parte(l, 1, 9), 0.4, B - 0.6), sonidos: con('fc_vacia', [s(0, 'viento_nieve', 0.45, { tono: 0.9 }), s(B * 0.55, 'nana', 0.5, { tono: 1.15 })], A) })];
};
/** El valle con el cielo entero: Mira las cuenta, y siguen saliendo. */
const MIRA = { x: 452, y: 512 };
function cieloLimpio(k: Pincel, t: number, n: number, mas: number) {
  k.arde = 0; k.titila = 0; k.halo = 0; k.muerto = [0.2, 0.21, 0.24]; k.deshace = 1.6; k.deshaceDe = [1300, 0, -1, 0.10]; k.deshaceC = [0, 0, 0]; k.piv = 0.25; k.foco = 0.2; k.desenfoque = 2; k.amb = [0.86, 0.94, 1.12]; k.luz(560, -60, 420, 800, LUNA, 0.35); k.luz(393, 481, 34, 62, [1, 0.58, 0.24], 1.7); resplandor(k, 393, 482, 18, [1, 0.56, 0.22], 0.62, 0.18);
  estrellas(k, 0, 0, 1000, 372, n, { a: 1, g: 1.15 }); k.dibuja((q) => { const N = Math.floor(mas * 260); for (let i = 0; i < N; i++) { const x = h1(i + 501) * 1000, y = h1(i + 601) ** 1.15 * 380, e = h1(i + 701) ** 3, na = sua(i / 260 - 0.004, i / 260 + 0.02, mas), p = q.X(x, y, 0.0), z = (0.5 + 1.2 * e) * q.u * (1 + 2.5 * Math.exp(-Math.max(0, mas * 260 - i) * 0.16)), a = na * (0.35 + 0.65 * e) * (0.7 + 0.3 * Math.sin(q.t * (1 + 2 * h1(i)) + i)); suelto(q.S, p[0], p[1], z * 1.8, z * 1.8, q.r('brasa'), i % 4 ? [0.82, 0.90, 1.08] : [1.1, 0.90, 0.68], a, 1); if (e > 0.4) suelto(q.S, p[0], p[1], z * 10, z * 10, q.r('luz'), LUNA, a * 0.16, 1); } });
  // (la vía de la noche: una franja de luz que cruza todo)
  k.dibuja((q) => { for (let i = 0; i < 34; i++) { const u = (i + h1(i)) / 34, p = q.X(mez(120, 940, u), mez(330, -20, u) + (h1(i + 40) - 0.5) * 90, 0.02), r = (60 + 90 * h1(i + 70)) * q.u; suelto(q.S, p[0], p[1], r * 2.4, r * 1.1, q.r('luz'), i % 3 ? [0.30, 0.38, 0.62] : [0.46, 0.36, 0.50], 0.085 * (0.4 + 0.6 * mas), 1, -0.42); } });
  nieve(k, 60, { vx: 6, vy: 20, c: [0.78, 0.84, 0.96], a: 0.5, g: 0.7 }); k.vineta = 0.66; k.contraste = 0.14;
}
/** Mira de espaldas entre dos fuegos, con el cielo entero encima (el cuadro `es`): cuenta una, y sale otra. */
const cuenta = (dur: number, textos: Texto[]): Toma => tomaCuadro('cuenta', 'es', dur, (k, t) => {
  const f1 = 0.94 + 0.14 * rnd(t, 7.3, 4.1), f2 = 0.94 + 0.14 * rnd(t + 5, 8.1, 3.7), mas = sua(0.8, dur * 0.94, t); k.camara([[0, 556, 344, 1.72, 0.5], [dur * 0.42, 548, 278, 1.32, 0.1], [dur, 500, 226, 1.02, 0]]); k.px = claves([[0, 14], [dur, -12]], t); k.py = claves([[0, -5], [dur, 4]], t); k.piv = 0.5; k.foco = claves([[0, 0.7], [dur * 0.6, 0.3]], t); k.desenfoque = 3;
  k.arde = 0; k.titila = 1; k.halo = 0.9; k.muerto = [0.16, 0.15, 0.17]; k.fuente(168, 516, 60, 1.05 * f1); k.fuente(802, 514, 60, 1.05 * f2); k.amb = [1.0, 1.02, 1.12]; k.luz(700, 470, 70, 210, FUEGO, 0.75 * f2, true); k.luz(330, 470, 70, 240, FUEGO, 0.40 * f1); k.luz(500, -80, 420, 800, LUNA, 0.30); k.viento = 0.8;
  suben(k, 168, 500, 14, 22, 130, { b: 0.72, a: 0.9, g: 0.7 }); suben(k, 802, 500, 14, 22, 130, { b: 0.72, a: 0.9, g: 0.7, sem: 40 });
  // (las que titilan, y las que van saliendo: cada una nace con un destello)
  k.dibuja((q) => { const br = q.r('brasa'), l = q.r('luz'), libre = (x: number, y: number) => y < 252 - 0.10 * Math.abs(x - 360) * (x > 700 ? 0.7 : 0.2) && !(y > 196 && Math.abs(x - 555) < 74), N = q.tactil ? 150 : 240; for (let i = 0; i < N; i++) {
    const x = h1(i + 501) * 1000, y = h1(i + 601) ** 1.1 * 262 - 4, e = h1(i + 701) ** 2.4, vieja = i < 60, na = vieja ? 1 : (i - 60) / (N - 60); if (!libre(x, y) || (!vieja && na > mas)) continue; const g = vieja ? 9 : (mas - na) * dur * 0.9, po = vieja ? 0 : Math.exp(-g * 2.6), a = (0.30 + 0.70 * e) * (0.62 + 0.38 * Math.sin(q.t * (1.2 + 2.4 * h1(i)) + i)) + po, p = q.X(x, y, 0.02), z = (0.9 + 1.7 * e + 2.4 * po) * q.u, c: V3 = i % 5 ? [0.86, 0.93, 1.12] : [1.15, 0.94, 0.70];
    suelto(q.S, p[0], p[1], z * 1.9, z * 1.9, br, c, Math.min(1, a), 1); if (e > 0.45 || po > 0.05) { const L = (7 + 16 * e + 30 * po) * q.u; suelto(q.S, p[0], p[1], L, 0.9 * q.u, br, c, 0.55 * a, 1); suelto(q.S, p[0], p[1], 0.9 * q.u, L, br, c, 0.55 * a, 1); suelto(q.S, p[0], p[1], z * 12, z * 12, l, LUNA, 0.16 * a, 1); } } });
  // (y una que se cae, cuando ya nadie la cuenta)
  k.dibuja((q) => { const g = q.t - dur * 0.70; if (g < 0 || g > 1.1) return; const v = g / 1.1; for (let i = 0; i < 22; i++) { const w = Math.max(0, v - i * 0.011), p = q.X(760 - 330 * w, 40 + 120 * w, 0.02), r = (3.4 - i * 0.14) * q.u; suelto(q.S, p[0], p[1], r * 2.2, r * 1.2, q.r('brasa'), [1.1, 1.1, 1.05], (1 - i / 22) * Math.sin(v * Math.PI), 1, -0.35); } });
  k.vineta = 0.66; k.contraste = 0.14;
}, { entra: 0.9, sale: 0.6, textos, sonidos: con('fc_cuenta', [s(0, 'viento_nieve', 0.3, { tono: 1.1 }), s(0.3, 'canto_alba', 0.7), s(dur * 0.4, 'coro_vesperio', 0.4, { tono: 1.35 })]) });

// ------------------------------------------------------------------ El Rey de Ceniza
/** Todo viene a él: el jardín al rojo, y brasas, piedras y luz que suben girando hasta el trono. */
const trono = (dur: number, textos: Texto[]): Toma => tomaCuadro('trono', 'a7', dur, (k, t) => {
  const la = lub(t * 0.95 - 0.1), en = sua(0.1, 1.6, t), Q: V2 = [630, 84]; k.camara([[0, 470, 400, 1.75, 0.5], [dur * 0.55, 590, 210, 1.45, 0], [dur, 624, 128, 2.05, -0.5]]); k.px = claves([[0, -12], [dur, 10]], t); k.py = claves([[0, 8], [dur, -4]], t); k.piv = 0.35; k.foco = claves([[0, 0.6], [dur * 0.5, 0.3], [dur, 0.24]], t); k.desenfoque = 6;
  k.arco = [1, 0.1, -1.1, 0.10, 0.34]; k.arde = 0; k.muerto = [0.12, 0.06, 0.055]; k.titila = 1; k.halo = 0.5; k.fuente(630, 60, 150, en * (0.62 + 0.55 * la)); const a = mez(0.55, 0.40, en); k.amb = [a * 1.10, a * 0.80, a * 0.86]; k.luz(632, 86, 150, 420, ROJO, en * (1.3 + 1.1 * la), true); k.luz(250, 40, 420, 520, [0.42, 0.40, 0.62], 0.5); k.sat = 0.9; k.nube = [0, 0]; k.anNube = 46; k.viento = 2.2; k.niebla = [[0.13, 0.055, 0.045], 0.45]; k.nieblaDe = [0.62, 0.95, 0.02]; k.neutro = 0.2;
  for (const [i, [x, y, rx, ry]] of ([[420, 320, 26, 32], [703, 246, 26, 20], [724, 125, 18, 20], [448, 252, 16, 16]] as number[][]).entries()) k.pedazo(x, y, rx, ry, { dx: (Q[0] - x) * 0.05 * en * (1 + 0.4 * la), dy: (Q[1] - y) * 0.06 * en * (1 + 0.4 * la) + 3 * Math.sin(t + i * 2), g: 0.2 * Math.sin(t * 0.7 + i * 2) });
  // lo que se traga: sale de todas partes, da la vuelta y entra
  k.dibuja((q) => { const N = q.tactil ? 130 : 220, br = q.r('brasa'), l = q.r('luz'); for (let i = 0; i < N; i++) { const D = 2.2 + 2.4 * h1(i), n = (t + h1(i + 40) * 9) / D, u = fr(n), f = Math.floor(n), v = u ** 1.7, an = h1(i * 3 + f * 7.3) * 6.283, R0 = 340 + 420 * h1(i + 80), P1 = (w: number): V2 => { const r = R0 * (1 - w) + 4, b = an + w * 2.6; return [Q[0] + Math.cos(b) * r * 1.25, Q[1] + 40 * (1 - w) + Math.sin(b) * r * 0.62]; }, A = P1(v), B = P1(Math.max(0, v - 0.018)), p = q.X(A[0], A[1], mez(0.7, 0.2, v)), p1 = q.X(B[0], B[1], mez(0.7, 0.2, v)), L = Math.hypot(p[0] - p1[0], p[1] - p1[1]), al = Math.min(1, u * 6) * (1 - sua(0.92, 1, u)) * en, g = (0.8 + 1.5 * h1(i + 120)) * (1 - 0.5 * v) * q.u, pi = h1(i + 160) < 0.22; if (pi) suelto(q.S, p[0], p[1], g * 3.4, g * 2.4, q.r('copo'), [0.05, 0.03, 0.028], al, 0, t * 3 + i); else suelto(q.S, (p[0] + p1[0]) / 2, (p[1] + p1[1]) / 2, L * 1.4 + g, g * 1.5, br, v < 0.6 ? [1.1, 0.36, 0.10] : [1.25, 0.62, 0.22], al * 0.9, 1, Math.atan2(p[1] - p1[1], p[0] - p1[0])); }
    const c = q.X(Q[0], Q[1] - 20, 0.2); suelto(q.S, c[0], c[1], 210 * q.u, 190 * q.u, l, [1, 0.26, 0.08], 0.34 * en * (0.6 + 0.6 * la), 1); });
  k.flash = 0.10 * la * en; k.flashC = [1, 0.26, 0.10]; k.sacude = 1.2 * la * en; k.vineta = 0.78; k.contraste = 0.18;
}, { entra: 0.7, sale: 0.35, textos, sonidos: con('fr_trono', [s(0, 'dron_marca', 0.9, { tono: 0.6 }), s(0.1, 'viento_arena', 0.6, { tono: 0.7 }), ...latidos(0.2, dur, 1.158, 0.95, { tono: 0.85 })]) });
/** Él en el trono: el aro encendido detrás de la cabeza, y todo lo que hay en el aire que le entra por el pecho. */
const rey = (dur: number, textos: Texto[]): Toma => tomaHeroe('rey', dur, (d) => (k, t) => {
  const h = hondoDe(k, d), la = lub(t * 0.95), { mx, my, cx, cy, cara, q } = heroeAOscuras(k, d, t, { f: 1.15, la, frio: 0.16, luna: 0.12 }); void q; k.camara([[0, mez(h.x, mx, 0.3), mez(h.y, my, 0.30), 1.02, 0.5], [dur, mez(h.x, mx, 0.2), mez(h.y, cy, 0.5), 1.42, -0.4]]); k.px = 10 * Math.sin(t * 0.35 - 1);
  k.corona(aroDetras(d, { abre: 1, calor: 1.1 + 0.2 * la, prende: 7, fuego: 1, gi: -1.86 + 0.02 * Math.sin(t * 0.6), luz: [0.9, 0.74, 0.5], de: [-0.45, 0.75, 0.45], atrasLuz: [1.0, 0.42, 0.14], deAtras: [0.5, -0.4, 0.6], aire: [0.14, 0.115, 0.10], lejos: 900 })); rayos(k, h.x, h.y, h.r, 0.9, t);
  k.luz(h.x, h.y - 60, -60, 420, [1, 0.42, 0.13], 1.35); k.luz(h.x - 190, h.y - 60, 120, 240, [1, 0.46, 0.15], 0.55); k.luz(h.x + 190, h.y - 60, 120, 240, [1, 0.46, 0.15], 0.55); gloria(k, h, 0.95, 0.85 + 0.2 * la);
  k.dibuja((z) => { const br = z.r('brasa'), N = z.tactil ? 90 : 150; for (let i = 0; i < N; i++) { const D = 1.4 + 1.8 * h1(i), n = (t + h1(i + 40) * 9) / D, u = fr(n), f = Math.floor(n), v = u ** 1.6, an = h1(i * 3 + f * 7.3) * 6.283, R0 = 420 + 460 * h1(i + 80), r = R0 * (1 - v), b = an + v * 1.5, r2 = R0 * (1 - Math.max(0, v - 0.02)), b2 = an + Math.max(0, v - 0.02) * 1.5, p = z.X(mx + Math.cos(b) * r, my + Math.sin(b) * r, mez(1.0, 0.7, v)), p1 = z.X(mx + Math.cos(b2) * r2, my + Math.sin(b2) * r2, mez(1.0, 0.7, v)), g = (1.0 + 1.6 * h1(i + 120)) * z.u; suelto(z.S, (p[0] + p1[0]) / 2, (p[1] + p1[1]) / 2, Math.hypot(p[0] - p1[0], p[1] - p1[1]) * 1.5 + g, g * 1.4, br, [1.15, 0.44, 0.13], Math.min(1, u * 5) * (1 - sua(0.92, 1, u)) * 0.85, 1, Math.atan2(p[1] - p1[1], p[0] - p1[0])); } });
  if (cara) k.pedazo(cx, cy, 190, 210, { g: -0.03 + 0.012 * Math.sin(t * 0.5), gx: cx, gy: cy + 190 }); suben(k, h.x, h.y - h.r * 0.4, 34, h.r * 2.4, 420, { a: 0.9, b: 0.35 }); k.flash = 0.10 * la; k.flashC = [1, 0.4, 0.14]; k.sacude = 1.1 * la; k.brillo = 0.55; k.umbral = 0.72;
}, { entra: 0.2, sale: 0.9, textos, sonidos: con('fr_rey', [s(0, 'dron_marca', 0.8, { tono: 0.5 }), ...latidos(0, dur, 1.158, 1, { tono: 0.8 }), s(0.2, 'coro_muerte', 0.5, { tono: 0.8 })]) });
/** Santa Oria no arde: arde por dentro. Con el viento del norte las campanas contestan, y con cada una se aviva. */
const porDentro = (dur: number, textos: Texto[], camp: number[]): Toma => tomaCuadro('dentro', 'a1', dur, (k, t) => {
  const la = lub(t * 0.95), ca = camp.reduce((z, x) => z + golpe(t, x, 1.6), 0), vi = sua(camp[0] - 1.6, camp[0], t); k.camara([[0, 520, 452, 1.95, 0.8], [dur * 0.42, 560, 330, 1.32, 0], [dur, 606, 250, 1.62, -0.6]]); k.px = claves([[0, 14], [dur, -12]], t); k.py = claves([[0, -8], [dur, 4]], t);
  abadia(k, t, () => 2.0 + 1.3 * la + 2.6 * ca, { frio: 0.66, nube: 20 }); k.foco = claves([[0, 0.55], [dur * 0.4, 0.3]], t); k.desenfoque = claves([[0, 8], [dur, 3]], t); k.luz(630, 230, 200, 340, ROJO, 0.55 + 0.55 * la + 0.9 * ca, true); k.dibuja((q) => { const p = q.X(620, 200, 0.12), l = q.r('luz'); suelto(q.S, p[0], p[1], 460 * q.u, 260 * q.u, l, [1, 0.18, 0.06], 0.13 + 0.10 * la + 0.16 * ca, 1); });
  // (nadie se acerca: lo que hay entre las tumbas son ojos)
  k.dibuja((q) => { for (let i = 0; i < 9; i++) { const x = 330 + h1(i + 3) * 560, y = 404 + h1(i + 13) * 34, p1 = 0.5 + 0.5 * Math.sin(t * (0.5 + h1(i)) + i * 2.3), a = Math.max(0, p1 - 0.25) * (Math.sin(t * 0.9 + i * 5) > -0.92 ? 1 : 0); for (const m of [-1, 1]) { const p = q.X(x + m * 2.1, y, 0.45); suelto(q.S, p[0], p[1], 2.6 * q.u, 2.1 * q.u, q.r('brasa'), [1.1, 0.30, 0.10], a, 1); suelto(q.S, p[0], p[1], 13 * q.u, 11 * q.u, q.r('luz'), [1, 0.2, 0.06], 0.3 * a, 1); } } }, true);
  arena(k, 40, [0.50, 0.40, 0.40], { v: -260 * vi, a: 0.5 * vi, y: [0.55, 1] }); nieve(k, 70, { vx: mez(8, -70, vi), vy: 22, c: [1, 0.36, 0.14], a: 0.8, g: 0.55, suma: 1, sem: 300 }); nieve(k, 60, { vx: mez(10, -60, vi), vy: 18, c: [0.42, 0.40, 0.42], a: 0.5, g: 0.8 }); camp.forEach((x, i) => cuervos(k, x + 0.05, 600, 120, i % 2 ? 40 : -44, -30, 5, { b: 0.2, g: 0.4, abre: 60, sem: i * 20 })); k.sacude = 1.2 * ca; k.flash = 0.03 * la + 0.05 * ca; k.flashC = [1, 0.3, 0.1];
}, { entra: 0.9, sale: 0.8, textos, sonidos: con('fr_dentro', [s(0, 'viento_nieve', 0.5, { tono: 0.6 }), ...latidos(0.2, camp[0] - 0.8, 1.158, 0.7, { tono: 0.8 }), ...camp.map((t, i) => s(t, 'campana', 0.85, { tono: 0.55 - i * 0.03 }))]) });
/** Vigdis sube hasta el primer escalón (n7) y deja el cuenco (el cuadro `cd`). El humo del caldo sube derecho y arriba se tuerce hacia el trono: se lo beben desde allá. */
const caldo = (l: Par): Toma[] => {
  const D = leer(l), A = D * 0.36, B = D - A; return [tomaCuadro('vigdis', 'n7', A, (k, t) => {
    const la = lub(t * 0.8); k.camara([[0, 352, 214, 1.16, -0.4], [A, 480, 182, 1.03, 0.2]]); k.px = claves([[0, 14], [A, -10]], t); k.piv = 0.5; k.foco = 0.62; k.desenfoque = 4; k.arde = 0; k.halo = 0; k.amb = [0.40, 0.33, 0.36]; k.luz(640, -60, 150, 520, ROJO, 0.62 + 0.42 * la, true); k.luz(120, 260, 420, 520, [0.42, 0.46, 0.66], 0.65); k.viento = 1.0; k.haz = 0; k.niebla = [[0.14, 0.07, 0.06], 0.32]; k.nieblaDe = [0.60, 0.98, 0.02]; k.sat = 0.9;
    k.pedazo(210, 210, 150, 260, { g: 0.008 * Math.sin(t * 2.4), dy: -2.4 * Math.abs(Math.sin(t * 2.4)), gx: 210, gy: 460 }); resplandor(k, 306, 250, 26, TIBIO, 0.28 * (0.9 + 0.1 * Math.sin(t * 5)), 0.7); k.luz(318, 246, 50, 110, TIBIO, 0.7); humito(k, -3, 316, 238, { b: 0.72, alto: 70, r: 6, a: 0.30, dura: 60, c: [0.72, 0.62, 0.56], viento: 40 });
    suben(k, 560, 40, 22, 380, 120, { b: 0.3, a: 0.7, tinte: [1, 0.7, 0.6] }); nieve(k, 60, { vx: 5, vy: -16, c: [1, 0.36, 0.14], a: 0.7, g: 0.6, suma: 1 }); nieve(k, 60, { vx: 6, vy: 18, c: [0.40, 0.37, 0.37], a: 0.6, g: 0.8, sem: 40 }); k.flash = 0.03 * la; k.flashC = [1, 0.24, 0.1]; k.vineta = 0.76; k.contraste = 0.16;
  }, { entra: 0.9, sale: 0.45, textos: T(parte(l, 0), 0.6, A - 0.3), sonidos: con('fr_caldo', [s(0, 'dron_marca', 0.45, { tono: 0.6 }), s(0, 'viento_nieve', 0.35, { tono: 0.7 }), s(0.6, 'nana', 0.6, { tono: 0.85 }), ...latidos(0.4, A, 1.375, 0.5, { tono: 0.75 })]) }),
  tomaCuadro('caldo', 'cd', B, (k, t) => {
    const la = lub(t * 0.8 + 0.2), u = t / B, bebe = sua(B * 0.34, B * 0.62, t), frio = sua(B * 0.72, B * 0.95, t), C: V2 = [397, 362]; k.camara([[0, 412, 380, 2.10, 0.4], [B * 0.5, 440, 330, 1.45, 0.1], [B, 520, 270, 1.06, -0.2]]); k.px = claves([[0, 10], [B, -10]], t); k.py = claves([[0, -4], [B, 4]], t); k.piv = 0.6; k.foco = claves([[0, 0.72], [B * 0.6, 0.62], [B, 0.45]], t); k.desenfoque = 5;
    k.arde = 0; k.titila = 0; k.halo = 0.3; k.amb = [mez(0.98, 0.72, frio), mez(0.90, 0.70, frio), mez(0.90, 0.80, frio)]; k.luz(673, 40, 90, 420, ROJO, 0.7 + 1.0 * la, true); k.luz(C[0], C[1] - 14, 40, 130, TIBIO, 0.75 * (1 - frio)); k.niebla = [[0.12, 0.05, 0.045], 0.30]; k.nieblaDe = [0.6, 1, 0.02]; k.sat = mez(1, 0.78, frio); k.viento = 0; k.nube = [5 + 16 * bebe, -30]; k.anNube = 26; k.mas.nevada = sua(B * 0.50, B * 0.84, t);
    // el vapor: derecho, y después torcido hacia el trono, cada vez más fino y más rojo
    k.dibuja((q) => { const L = q.r('luz'), N = q.tactil ? 44 : 70; for (let i = 0; i < N; i++) { const v = fr(t * 0.21 + i / N), o = Math.sin(v * 7 + t * 1.3 + (i % 3) * 1.9), x = C[0] - 20 + 40 * h1(i) * (1 - v) + 13 * o * (1 - v * 0.6) + bebe * 276 * v ** 2.1, y = C[1] - 8 - mez(250, 318, bebe) * v ** 0.92, p = q.X(x, y, mez(0.70, 0.3, v)), r = mez(15, mez(40, 9, bebe), v) * (0.7 + 0.6 * h1(i + 9)) * q.u; suelto(q.S, p[0], p[1], r * 1.8, r * 2.5, L, [mez(0.80, 1, v * bebe), mez(0.72, 0.34, v * bebe), mez(0.66, 0.22, v * bebe)], 0.075 * Math.min(1, v * 7) * (1 - v) ** 0.7 * (1 - 0.85 * frio), 0.75, v * 2 + i); } });
    suben(k, 673, 60, 18, 260, 90, { b: 0.2, a: 0.7, g: 0.7, tinte: [1, 0.7, 0.6] }); nieve(k, 50, { vx: 8, vy: -18, c: [1, 0.36, 0.14], a: 0.6, g: 0.6, suma: 1 }); nieve(k, 50, { vx: 6, vy: 18, c: [0.40, 0.37, 0.37], a: 0.6, g: 0.8, sem: 40 }); if (frio > 0) k.mas.escarcha = { x: 397, y: 380, r: mez(520, 210, frio), an: 170, k: 0.8 * frio, brillo: 0.7, densa: 0.3 }; k.flash = 0.03 * la; k.flashC = [1, 0.24, 0.1]; k.vineta = 0.76; k.contraste = 0.16; void u;
  }, { entra: 0.45, sale: 1.0, textos: T(parte(l, 1, 9), 0.5, B - 0.6), sonidos: con('fr_caldo', [s(0, 'dron_marca', 0.45, { tono: 0.6 }), { t: 0.1, id: 'golpe_metal', vol: 0.12, tono: 0.7 }, ...latidos(0.4, B, 1.375, 0.5, { tono: 0.75 })], A) })];
};
/** Velmora como la ve la sed: el valle entero violeta y helado, y cada persona un calor que respira, de a pueblos. Y uno distinto, que late bajo la nieve del Fortín. */
const PUEBLOS: [number, number, number, number, number, number][] = [[388, 486, 16, 7, 6, 0.24], [462, 507, 34, 6, 7, 0.34], [244, 497, 58, 12, 8, 0.34], [560, 474, 50, 5, 9, 0.10], [676, 463, 86, 7, 12, 0.08], [652, 512, 60, 8, 9, 0.30], [806, 494, 66, 10, 9, 0.26], [132, 470, 60, 12, 7, 0.30], [900, 528, 70, 14, 6, 0.5], [330, 541, 90, 9, 5, 0.62], [600, 546, 120, 9, 6, 0.62]];
const calores = (dur: number, l: Par): Toma[] => {
  const A = Math.max(5.2, leer(parte(l, 0), 4.6)), B = dur - A; return [tomaCuadro('calores', 'g1', A, (k, t) => {
    const la = lub(t * 0.72); k.camara([[0, 500, 300, 1.02, 0.5], [A, 470, 452, 1.80, -0.3]]); k.px = claves([[0, 12], [A, -10]], t); k.arde = 0; k.titila = 0; k.halo = 0; k.muerto = [0.12, 0.09, 0.18]; k.deshace = 1.6; k.deshaceDe = [1300, 0, -1, 0.10]; k.deshaceC = [0, 0, 0]; k.deshaceLuz = -0.42; k.piv = 0.25; k.foco = 0.3; k.desenfoque = 3;
    k.amb = [0.62, 0.42, 0.96]; k.luz(560, -60, 420, 800, [0.50, 0.30, 0.86], 0.8); k.sat = 0.92; k.niebla = [[0.13, 0.075, 0.20], 0.44]; k.nieblaDe = [0.45, 1, 0.02]; k.nube = [10, -3]; k.anNube = 22;
    k.dibuja((q) => { const l2 = q.r('luz'), br = q.r('brasa'); let m = 0; for (const [cx, cy, rx, ry, n, b] of PUEBLOS) for (let i = 0; i < n; i++, m++) {
      const z0 = 0.55 + 1.5 * Math.max(0, (cy - 456) / 90), nace = 0.2 + 2.4 * h1(m + 120) * (1 - b * 0.5), a = sua(nace, nace + 0.7, t) * (0.72 + 0.28 * Math.sin(t * (1.1 + h1(m + 90)) + m * 2.1)) * (0.8 + 0.35 * la), an = h1(m) * 6.283, ra = Math.sqrt(h1(m + 60)), px = cx + Math.cos(an) * rx * ra + (m % 4 ? 0 : 9 * z0 * Math.sin(t * 0.3 + m)), py = cy + Math.sin(an) * ry * ra, p = q.X(px, py, b), z = z0 * q.u;
      suelto(q.S, p[0], p[1], 30 * z, 26 * z, l2, [1, 0.28, 0.07], 0.34 * a, 1); suelto(q.S, p[0], p[1] - 9 * z, 7 * z, 30 * z, l2, [1, 0.40, 0.12], 0.20 * a, 1); suelto(q.S, p[0], p[1], 3.4 * z, 6.2 * z, br, [1.25, 0.62, 0.24], 0.95 * a, 1); } });
    nieve(k, 90, { vx: -14, vy: 24, c: [0.44, 0.34, 0.62], a: 0.8, g: 0.8 }); k.flash = 0.03 * la; k.flashC = [1, 0.4, 0.14]; k.vineta = 0.78;
  }, { entra: 0.9, sale: 0.4, textos: T(parte(l, 0), 0.6, A - 0.3), sonidos: con('fr_calores', [s(0, 'dron_marca', 0.7, { tono: 0.5 }), ...latidos(0.4, A, 1.528, 0.7, { tono: 0.95 })]) }),
  tomaCuadro('vigdis', 't1', B, (k, t) => {
    const la = lub(t * 0.72), be = sua(B * 0.50, B * 0.72, t), m = (0.62 + 0.60 * la) * (1 - 0.30 * be); k.camara([[0, 500, 330, 1.12, -0.4], [B, 492, 404, 1.70, 0.3]]); k.px = claves([[0, -10], [B, 10]], t); k.foco = 0.62; k.desenfoque = 4; sitio(k, t, 0, { nev: 1, farol: 0 }); k.luces = []; k.amb = [0.52, 0.38, 0.84]; k.sat = 0.92; k.muerto = [0.12, 0.09, 0.18];
    k.luz(PIEDRAS[0], PIEDRAS[1] - 26, 30, 170, [1, 0.46, 0.18], 1.7 * m); k.luz(PIEDRAS[0], PIEDRAS[1] - 4, 16, 90, [1.1, 0.66, 0.32], 1.4 * m); k.luz(900, -30, 420, 760, [0.50, 0.32, 0.86], 0.9); k.niebla = [[0.13, 0.075, 0.20], 0.36];
    // (la nieve deja pasar lo que hay debajo; y la sed le llega: hilos de calor que se le van para arriba)
    k.dibuja((q) => { const p = q.X(PIEDRAS[0], PIEDRAS[1] - 12, 0.6), l2 = q.r('luz'); suelto(q.S, p[0], p[1], 330 * q.u, 130 * q.u, l2, [1, 0.40, 0.13], 0.42 * m, 1); suelto(q.S, p[0], p[1] + 4 * q.u, 130 * q.u, 46 * q.u, l2, [1.1, 0.68, 0.32], 0.50 * m, 1); });
    hilos(k, PIEDRAS[0], PIEDRAS[1] - 8, PIEDRAS[0] + 70, -90, 0.8 * be); motas(k, PIEDRAS[0], PIEDRAS[1] - 40, 70, 60, 26, [1, 0.52, 0.2], { a: 0.8 * m, b: 0.6, g: 0.8, sube: 22 });
    nieve(k, 110, { vx: -14, vy: 24, c: [0.46, 0.36, 0.64], a: 0.8, g: 0.95 }); k.flash = 0.03 * la; k.flashC = [1, 0.4, 0.14]; k.vineta = 0.78;
  }, { entra: 0.4, sale: 0.9, textos: T(parte(l, 1, 9), 0.4, B - 0.6), sonidos: con('fr_calores', [s(0, 'dron_marca', 0.6, { tono: 0.5 }), ...latidos(0.2, B, 1.528, 0.95, { tono: 0.95 }), s(B * 0.4, 'nana', 0.4, { tono: 0.8 })], A) })];
};
/** La tercera brasa: cruza un cielo que no es el nuestro, se para, late, y viene. */
const tercera = (dur: number, textos: Texto[]): Toma => tomaCuadro('tercera', 'g1', dur, (k, t) => {
  const PA = dur * 0.46, V = dur * 0.68, F = dur - 0.7, u = Math.min(1, t / PA), v = t > V ? ((t - V) / (F - V)) : 0, la = t > PA ? lub((t - PA) * 0.95) : 0, x = t < PA ? mez(-60, 520, 1 - (1 - u) ** 1.7) : 520 - 20 * sua(V, F, t), y = t < PA ? mez(60, 236, 1 - (1 - u) ** 1.7) : 236 + 40 * sua(V, F, t), z = 0.55 + 0.25 * la + (v > 0 ? 16 * Math.min(1, v) ** 3.2 : 0);
  k.camara([[0, 500, 200, 1.35, 0.8], [PA, 510, 220, 1.6, 0], [dur, 506, 262, 1.7, -0.6]]); k.amb = [0, 0, 0]; k.arde = 0; k.halo = 0; k.muerto = [0, 0, 0]; k.niebla = [[0, 0, 0], 0]; k.piv = 0.2; k.nube = [0, 0]; k.sat = 1; k.px = claves([[0, 14], [dur, -10]], t);
  // otro cielo: otras estrellas, y una nube vieja que nadie nombró
  k.dibuja((q) => { const l = q.r('luz'); for (let i = 0; i < 40; i++) { const e = h1(i), p = q.X(140 + 760 * h1(i + 5) + 60 * Math.sin(i), 70 + 330 * h1(i + 15), 0.02), r = (90 + 150 * e) * q.u; suelto(q.S, p[0], p[1], r * 2.2, r * 1.2, l, i % 3 === 0 ? [0.42, 0.10, 0.16] : i % 3 === 1 ? [0.16, 0.10, 0.30] : [0.10, 0.16, 0.24], 0.085, 1, -0.5 + 0.3 * h1(i + 25)); } }); estrellas(k, 0, 0, 1000, 562, 190, { a: 0.95, g: 1.05, sem: 900, c: [1, 0.86, 0.80] });
  const ca = sua(PA - 0.5, PA + 0.5, t), v1 = Math.min(1, v), e = 0.42 + 0.10 * la + 5.6 * v1 ** 3; if (t < PA) k.cometa = { x, y, dx: 1, dy: 0.28, k: 1, s: z, largo: 260 * (0.25 + 0.75 * (1 - u ** 3)) };
  // (parada se le ve lo que es: el mismo carbón, con las grietas que laten)
  if (t >= PA) brasaDelante(k, x, y, 1, 0.30 + 0.70 * la, e, 0.2, 0.35 * Math.sin(t * 0.7) + 0.9 * v1 ** 2); resplandor(k, x, y, 60 + 70 * la + 520 * v1 ** 2.4, ROJO, 0.30 + 0.30 * la + 0.35 * v1, 0.2); if (v > 0) k.sacude = 6 * v * v; chispas(k, PA, x, y, 40, 160, { b: 0.2, abre: 2, cae: 0, dura: 1.6, g: 0.7 }); chispas(k, V, x, y, 90, 420, { b: 0.2, abre: 2, cae: 0, dura: 2 }); void ca;
  k.flash = 0.10 * la + 1.5 * sua(F - 0.1, dur, t) ** 2; k.flashC = [1, 0.20, 0.06]; k.vineta = 0.74;
}, { entra: 0.9, sale: 0.35, colorSale: '#5a0c04', textos, sonidos: con('fr_tercera', [s(0, 'dron_frio', 0.7), s(0.2, 'brasa_vuela', 0.7), ...[0, 1.158].map((x) => s(dur * 0.46 + 0.1 + x, 'latido', 1.2)), s(dur * 0.66, 'brasa_nace', 1), s(dur * 0.70, 'brasa_vuela', 1, { tono: 0.8 }), s(dur - 1.0, 'sub', 1)]) });

// ------------------------------------------------------------------ La Corona Fría
/** Las antorchas que lo reciben: el cuadro `gt`, la gente a los dos lados del camino. Se avivan de a pares, de la cresta para acá, y cada una alumbra el suelo que tiene a los pies.
 * [llama x, y; pies x, y; lo cerca que está; en qué segundo]. El suelo es de verdad (hornear/loma_antorchas.py) y lo cerca que está cada punto se midió: 9,2 metros es 1. */
const ANTORCHAS: [number, number, number, number, number, number][] = [[664, 72, 686, 168, 0.31, 0.5], [907, 66, 924, 164, 0.30, 0.6], [522, 104, 507, 209, 0.34, 1.0], [877, 106, 893, 205, 0.33, 1.1], [380, 147, 361, 278, 0.44, 1.55], [832, 155, 862, 263, 0.36, 1.65], [242, 186, 215, 353, 0.55, 2.15], [798, 192, 833, 327, 0.43, 2.25], [91, 238, 58, 438, 0.66, 2.8], [757, 236, 799, 438, 0.67, 2.9]];
/** El rey que baja por el camino, a `d` metros: ocho instantes de sus dos pasos (`gt_rey`, cuatro por dos), su sombra (`gt_sombra`), que va con él, y la Corona fría detrás de la capucha. Medido a 21 metros. */
const reyBaja = (k: Pincel, d: number, c: V3) => {
  const m = d - 21, x = 603.9 + 17.39 * m - 0.50 * m * m, y = 313.4 - 13.33 * m + 1.0 * m * m, b = 9.2 / d, s = 21 / d, f = -m / 1.14, w = f * 2 * Math.PI, F = f * 8 - Math.floor(f) * 8, i = Math.floor(F) % 8, fr2 = F - Math.floor(F);
  k.dibuja((q) => {
    const R = q.r('gt_rey'), S = q.r('gt_sombra'), A = q.X(x, y, b), B = q.X(x + 10, y, b), u = Math.hypot(B[0] - A[0], B[1] - A[1]) / 10 * s; if (!R) return; const pega = (r: typeof R, ox: number, oy: number, an: number, al: number, co: V3, a: number) => { const p = q.X(x + ox * s, y + oy * s, b); suelto(q.S, p[0], p[1], an * u, al * u, r, co, a, 0, k.rot); };
    if (S) pega(S, -50.9, 61.9, 289.2, 179.5, [0.012, 0.011, 0.012], 0.96);
    // (de un instante al que sigue se funde, y siempre hay uno entero: nunca se transparenta)
    for (const [n, a] of [[i, Math.min(1, 2 - 2 * fr2)], [(i + 1) % 8, Math.min(1, 2 * fr2)]]) if (a > 0.01) pega([R[0] + (n % 4) * R[2] / 4, R[1] + Math.floor(n / 4) * R[3] / 2, R[2] / 4, R[3] / 2], -6.0, -57.9, 69.34, 129.39, c, a);
  });
  k.hondo = 0.46; k.corona({ x: x + (-5.4 + 1.5 * Math.sin(w)) * s, y: y + (-110.2 + 1.05 * Math.cos(2 * w)) * s, e: 0.165 * s * (1 + k.dol * (b - k.piv)), n: [0.10 - 0.05 * Math.cos(w), 0.05, 1], gi: -1.86, abre: 0.42, atras: true, lejos: 1100, b, calor: 0, prende: 0, hielo: 0.74, luz: [0.76, 0.67, 0.56], de: [0.55, 0.55, 0.45], atrasLuz: [0.42, 0.50, 0.64], deAtras: [-0.5, 0.4, 0.5], aire: [0.16, 0.16, 0.17] });
};
const reciben = (dur: number, textos: Texto[]): Toma => tomaCuadro('reciben', 'gt', dur, (k, t) => {
  const L = ANTORCHAS.map((a) => sua(a[5] - 0.1, a[5] + 0.45, t)), G = ANTORCHAS.map((a) => golpe(t, a[5], 2.6)), n = L.reduce((a, b) => a + b, 0) / L.length, d = 23.7 - 0.56 * t;
  // la cámara entra entre las dos filas, camino arriba, él baja hacia ella, y el foco pasa de los que están acá a él
  k.camara([[0, 492, 266, 1.05, 0.3], [dur, 590, 262, 1.70, -0.2]], [[0, 496, 246, 1.03, 0.3], [dur, 590, 266, 1.58, -0.2]]); k.piv = 0.44; k.px = claves([[0, 13], [dur, -11]], t); k.py = claves([[0, -5], [dur, 4]], t); k.dol = 0.16 * sua(0, dur, t) - 0.04; k.foco = claves([[0, 0.62], [dur * 0.55, 0.45], [dur, 0.46]], t); k.desenfoque = 6;
  k.arde = 0.55; k.titila = 1; k.halo = 0.8; k.muerto = [0.16, 0.16, 0.18]; const f = (i: number) => (0.55 + 0.60 * L[i] + 0.55 * G[i]) * (0.94 + 0.12 * rnd(t + i * 3, 9, 5.1));
  ANTORCHAS.forEach(([x, y], i) => k.fuente(x, y, i < 4 ? 70 : 44, f(i))); ANTORCHAS.forEach(([, , x, y, b], i) => { if (i > 3) k.fuente(x, y, 130 * b, f(i)); });
  const a = mez(0.70, 0.98, n); k.amb = [a * mez(0.86, 0.98, n), a * mez(0.94, 0.99, n), a * mez(1.18, 1.06, n)]; k.nube = [16, -3]; k.anNube = 30; { const lu = mez(0.70, 0.90, n) * mez(1, 0.90, t / dur); reyBaja(k, d, [k.amb[0] * lu, k.amb[1] * lu, k.amb[2] * lu]); }
  // (y los de adelante no son estatuas)
  ([[75, 330, 70, 140, 58, 438, 0], [225, 270, 60, 115, 215, 353, 2], [785, 340, 66, 140, 799, 438, 4], [822, 262, 46, 90, 833, 327, 1]]).forEach(([x, y, rx, ry, gx, gy, q]) => k.pedazo(x, y, rx, ry, { g: 0.0035 * Math.sin(t * 0.8 + q), gx, gy }));
  ANTORCHAS.forEach(([x, y, , , b, t0], i) => { const e = b / 0.66; resplandor(k, x, y - 4, 58 * e + 16, FUEGO, 0.06 + 0.16 * L[i] + 0.30 * G[i], b); chispas(k, t0, x, y, 12, 40 + 40 * e, { b, abre: 1.5, cae: 60, g: 0.4 + 0.4 * e, sem: i * 30 }); suben(k, x, y - 8, 5, 10 + 10 * e, 60 + 60 * e, { a: 0.25 + 0.5 * L[i], b, g: 0.35 + 0.45 * e, sem: i * 11 }); });
  nieve(k, 100, { vx: 8, vy: 24, a: 0.7, g: 0.8 }); k.sat = 0.92; k.vineta = 0.7; k.contraste = 0.16;
}, { entra: 0.9, sale: 0.5, textos, sonidos: con('ff_reciben', [s(0, 'viento_nieve', 0.35), ...ANTORCHAS.map((a, i) => s(a[5], 'brasa_nace', 0.20, { tono: 1.45 - 0.03 * i })), s(1.2, 'organo_pozo', 0.5, { tono: 1.1 })]) });
/** Él solo con la Corona a medio abrir detrás, gris. `hi`: cuánta escarcha, `v`: vaho. */
const frio = (id: string, dur: number, textos: Texto[], o: { hi: [number, number]; cam: (h: { x: number; y: number; r: number }, m: V2, c: V2) => [number, number, number, number?][]; /** El encuadre del teléfono. */ tel?: (h: { x: number; y: number; r: number }, m: V2, c: V2) => [number, number, number, number?][]; mano?: boolean; sonidos?: SonidoToma[]; entra?: number; sale?: number; late?: number }): Toma => tomaHeroe(id, dur, (d) => (k, t) => {
  const h = hondoDe(k, d), hi = mez(o.hi[0], o.hi[1], sua(0, dur, t)), la = o.late ? golpe(t, o.late, 2.4) : 0, { mx, my, cx, cy, cara } = heroeAOscuras(k, d, t, { f: la * 0.6, la, gris: true, frio: 0.20 + 0.06 * hi, luna: 1.45 + 0.35 * hi }), cl = (f: typeof o.cam) => f(h, [mx, my], [cx, cy]).map((c, i, C) => [i / (C.length - 1) * dur, ...c] as [number, number, number, number, number?]); k.camara(cl(o.cam), o.tel && cl(o.tel)); k.px = 10 * Math.sin(t * 0.3 - 1);
  k.corona(aroDetras(d, { abre: 0.42, calor: 0, prende: 0, hielo: hi, n: [0.10, 0.05, 1], luz: [0.62, 0.72, 0.90], de: [-0.45, 0.75, 0.45], atrasLuz: [0.35, 0.44, 0.60], deAtras: [0.5, -0.4, 0.6], aire: [0.13, 0.145, 0.175] })); k.luz(h.x, h.y - 60, -40, 360, [0.55, 0.70, 0.95], 0.55 * hi); k.luz(h.x + 330, h.y + 40, 90, 330, [0.46, 0.60, 0.92], 0.6); nieve(k, 100, { vx: 5, vy: 16, a: 0.8, g: 0.85 }); motas(k, h.x, h.y, 420, 300, 40, [0.70, 0.82, 1], { a: 0.5 * hi, b: 0.6, sube: -8 }); vaho(k, d, t, 0.9 * (1 - 0.5 * hi));
  if (cara) { k.mas.escarcha = { x: cx, y: cy + 10, r: mez(560, 150, hi), an: 220, k: 0.92, brillo: 0.8, densa: 0.35 }; k.pedazo(cx, cy, 190, 210, { g: 0.03 + 0.010 * Math.sin(t * 0.5), gx: cx, gy: cy + 190 }); } else k.mas.escarcha = { x: mx, y: my, r: mez(520, 170, hi), an: 220, k: 0.92, brillo: 0.8, densa: 0.35 };
  k.sat = mez(0.86, 0.58, hi); k.vineta = 0.84;
}, { late: 0, entra: o.entra ?? 0.8, sale: o.sale ?? 0.8, textos, sonidos: o.sonidos ?? [s(0, 'dron_frio', 0.8), s(0.4, 'viento_nieve', 0.4, { tono: 0.7 })] });
/** El salón con la nieve adentro y él en el trono, con la capucha puesta y la cabeza baja (el cuadro `co`): gobierna bien, es justo, y no se mueve. */
const gobierna = (dur: number, textos: Texto[]): Toma => tomaCuadro('gobierna', 'co', dur, (k, t) => {
  const u = t / dur; k.camara([[0, 500, 322, 1.03, 0.3], [dur, 446, 372, 2.0, -0.2]]); k.px = claves([[0, 14], [dur, -10]], t); k.py = claves([[0, -6], [dur, 4]], t); k.piv = 0.5; k.foco = 0.55; k.desenfoque = 4; k.arde = 0; k.halo = 0; k.titila = 0; k.muerto = [0.2, 0.21, 0.24]; k.amb = [0.50, 0.58, 0.76]; k.luz(880, 120, 230, 620, [0.72, 0.84, 1], 0.62 + 0.10 * Math.sin(t * 0.6), true); k.luz(90, 140, 230, 460, LUNA, 0.30);
  k.niebla = [[0.20, 0.25, 0.32], 0.24]; k.nieblaDe = [0.5, 1, 0.02]; k.haz = 0.34; nieve(k, 110, { vx: -6, vy: 15, a: 0.8, g: 0.75 }); motas(k, 500, 240, 460, 220, 70, [0.80, 0.90, 1], { a: 0.6, b: 0.6, sube: -5 }); copos(k, 5, { vx: -16, vy: 26, a: 0.6 }); k.mas.escarcha = { x: 446, y: 360, r: mez(640, 380, u), an: 220, k: 0.85, brillo: 0.7, densa: 0.3 }; k.sat = 0.85; k.vineta = 0.80; k.contraste = 0.20;
}, { entra: 0.7, sale: 0.6, textos, sonidos: con('ff_gobierna', [s(0, 'dron_frio', 0.8), s(0.4, 'viento_nieve', 0.4, { tono: 0.7 })]) });
/** Los inviernos: la abadía entre la nieve (el cuadro `in`), y los días y las noches que le pasan por encima, cada año con menos luces y más hielo. */
const LUCES_IN: V2[] = [[543, 180], [598, 250], [622, 243], [648, 247], [670, 238], [221, 198], [240, 262], [476, 284]];
const inviernos = (dur: number, textos: Texto[]): Toma => tomaCuadro('inviernos', 'in', dur, (k, t) => {
  const u = t / dur, f = u * 3, g = f - Math.floor(f), noche = 0.5 - 0.5 * Math.cos(g * 2 * Math.PI), D = (a: number, b: number) => mez(a, b, noche); k.camara([[0, 510, 262, 1.04, 0.3], [dur, 632, 224, 1.50, -0.2]]); k.px = claves([[0, 14], [dur, -12]], t); k.py = claves([[0, -5], [dur, 4]], t); k.piv = 0.35; k.foco = 0.3; k.desenfoque = 3; k.arde = 0; k.halo = 0; k.titila = 0; k.muerto = [0.2, 0.21, 0.24];
  k.amb = [D(1.02, 0.36), D(1.02, 0.44), D(1.06, 0.74)]; k.luz(442, 30, 380, 640, [D(1, 0.55), D(0.96, 0.68), D(0.88, 1)], D(0.55, 0.35)); LUCES_IN.forEach(([x, y], i) => { const a = noche * (Math.floor(f) + (i % 3) < 3 ? 1 : 0) * (0.9 + 0.1 * rnd(t + i, 9, 5)); if (a > 0.02) resplandor(k, x, y, 9, [1, 0.60, 0.26], 0.75 * a, 0.2); });
  k.nube = [34, -5]; k.anNube = 34; k.niebla = [[0.46, 0.50, 0.58], 0.12 + 0.30 * u]; k.nieblaDe = [0.55, 1, 0.03]; k.agua = 3 * (1 - u); k.brilloAgua = 0.4 * (1 - u); k.viento = 0.6; nieve(k, 170, { vx: mez(-20, -90, u), vy: 52, a: 1.1, g: 0.9 }); nieve(k, 80, { vx: mez(-60, -200, u), vy: 60, a: 0.9, g: 1.1, sem: 90, raya: 10 }); arena(k, 60, [0.74, 0.82, 0.95], { v: mez(-160, -340, u), a: 0.7, y: [0.6, 1] }); copos(k, 8, { vx: -140, vy: 90, a: 0.8 });
  k.mas.escarcha = { x: 618, y: 270, r: mez(660, 330, u), an: 200, k: 0.9, brillo: 0.8, densa: 0.4 }; k.sat = mez(1, 0.8, u); k.vineta = 0.66;
}, { entra: 0.7, sale: 0.4, textos, sonidos: con('ff_inviernos', [s(0, 'viento_nieve', 0.9, { tono: 0.85 })]) });
/** Él solo frente al fuego, en la nieve (el cuadro `fu`): la leña arde, y la escarcha le sigue subiendo por el manto. */
const sinCalor = (dur: number, textos: Texto[]): Toma => tomaCuadro('fuego_frio', 'fu', dur, (k, t) => {
  const u = t / dur, f = 0.95 + 0.13 * rnd(t, 8.1, 4.7), hi = sua(0.05, 0.95, u), F: V2 = [674, 362]; k.camara([[0, 628, 330, 1.72, 0.4], [dur, 545, 300, 1.12, -0.2]], [[0, 640, 306, 1.45, 0.4], [dur, 540, 244, 1.02, -0.2]]); k.px = claves([[0, 14], [dur, -10]], t); k.py = claves([[0, -4], [dur, 4]], t); k.piv = 0.55; k.foco = 0.6; k.desenfoque = 4; k.arde = 0; k.titila = 1; k.halo = 0.9; k.muerto = [0.18, 0.18, 0.21]; k.fuente(F[0], F[1], 90, 1.05 * f);
  k.amb = [mez(0.92, 0.72, hi), mez(0.94, 0.82, hi), mez(1.08, 1.08, hi)]; k.luz(F[0], F[1] - 8, 60, 210, FUEGO, 0.70 * f * mez(1, 0.45, hi), true); k.luz(260, -60, 420, 720, LUNA, 0.35 + 0.35 * hi); k.niebla = [[0.26, 0.31, 0.40], 0.26]; k.nieblaDe = [0.5, 1, 0.02]; k.viento = 0.9; k.sat = mez(1, 0.80, hi);
  k.pedazo(488, 330, 130, 230, { e: 0.006 * Math.sin(t * 1.2), dy: -1.0 * Math.sin(t * 1.2) }); k.mas.escarcha = { x: 470, y: 300, r: mez(330, 120, hi), an: 240, k: 0.75 * hi, brillo: 0.8, densa: 0.35 };
  suben(k, F[0], F[1] - 30, 22, 40, 180, { b: 0.62, a: 0.95, g: 0.8 }); humito(k, -3, F[0], F[1] - 70, { b: 0.6, alto: 190, r: 14, a: 0.16, dura: 60, c: [0.40, 0.42, 0.50], viento: 30 }); nieve(k, 130, { vx: -6, vy: 26, a: 0.95, g: 0.9 }); copos(k, 7, { vx: -20, vy: 40, a: 0.7 }); k.vineta = 0.74; k.contraste = 0.14;
}, { entra: 0.35, sale: 0.35, textos, sonidos: con('ff_fuego', [s(0, 'brasa_nace', 0.5), s(0, 'viento_nieve', 0.35, { tono: 0.7 })]) });
/** La carta: el rey con escarcha en la cara, vivo adentro de su marco. Una por año, y siempre la misma, cada vez con más hielo. */
function carta(dur: number, textos: Texto[]): Toma {
  const N = 3, paso = dur / N; return { id: 'carta', dur, entra: 0.35, sale: 0.8, cuadro: 'ct', textos, sonidos: con('ff_carta', [...[0, 1, 2].flatMap((i) => [{ t: i * paso + 0.12, id: 'libro_pagina', vol: 0.9, tono: 1.15 } as SonidoToma, s(i * paso + 0.55, 'hielo_cruje', 0.35 + 0.2 * i, { tono: 1.5 - 0.15 * i })]), s(0, 'dron_frio', 0.6)]),
    pantalla: (_e: any, tl: number) => {
      const i = Math.min(N - 1, Math.floor(tl / paso)), g = tl - i * paso, vu = sua(0, 0.42, g), gi = Math.cos(vu * Math.PI), an = Math.max(0.02, Math.abs(gi)), cara = vu > 0.5, hi = (i + 1) / N;
      dibujarCuadro('ct', tl, dur, (k, t) => {
        // (el cuadro llena el marco de la carta: `es` puntos de pantalla por unidad)
        const [wd] = medidaCarta(), es = wd / 872, z = es / Math.max(W / 1000, H * 0.79 / k.U), y = 690 + (H * 0.5 - H * CARTA_Y) / es; k.camara([[0, 500, y, z * 1.02, 0], [dur, 500, y - 14, z * 1.10, 0]]); k.px = 7 * Math.sin(t * 0.8); k.arde = 0; k.halo = 0; k.titila = 0; k.muerto = [0.15, 0.19, 0.24]; k.amb = [mez(1.0, 0.74, hi), mez(1.02, 0.86, hi), mez(1.06, 1.12, hi)]; k.piv = 0.4; k.foco = 0.5; k.luz(200, 60, 420, 700, [0.55, 0.75, 1], 0.45 + 0.35 * hi, true); k.viento = 0.5;
        k.mas.escarcha = { x: 508, y: 560, r: mez(720, 130, hi), an: 330, k: 0.94, brillo: 0.9, densa: 0.4 }; nieve(k, 30, { vx: -10, vy: 18, a: 0.7 }); k.vineta = 0.3; k.sat = mez(1, 0.62, hi);
        // (la última vez, debajo de los párpados se le enciende algo azul)
        if (i === N - 1) { const o = sua(0.9, 2.4, g); for (const x of [420, 586]) resplandor(k, x, 514, 34, [0.40, 0.72, 1], 0.55 * o * (0.85 + 0.15 * Math.sin(t * 3)), 0.6); }
      });
      marcoCarta(tl, an, cara, i, g);
    } } as Toma;
}
/** Cuánto mide la carta en la pantalla, y a qué alto va su medio. */
const CARTA_Y = 0.455, medidaCarta = (): V2 => { const al = Math.min(H * 0.66, W * 0.86 * 1.55); return [al / 1.55, al]; };
/** La mesa de Ysolde alrededor de la carta: todo negro tibio menos el recuadro, con su orla de latón y las velas que tiemblan. */
function marcoCarta(tl: number, an: number, cara: boolean, i: number, g: number) {
  const [wd, al] = medidaCarta(), cx = W / 2, cy = H * CARTA_Y, w = wd * an, x0 = cx - w / 2, y0 = cy - al / 2, r = al * 0.03, te = 0.9 + 0.1 * Math.sin(tl * 7) * Math.sin(tl * 4.3); ctx.save();
  // la mesa: se tapa todo lo de afuera
  ctx.beginPath(); ctx.rect(-2, -2, W + 4, H + 4); ctx.roundRect(x0, y0, w, al, r * an); const gr = ctx.createRadialGradient(cx, cy + al * 0.2, al * 0.2, cx, cy, Math.max(W, H) * 0.62); gr.addColorStop(0, `rgb(${Math.round(46 * te)},${Math.round(27 * te)},${Math.round(16 * te)})`); gr.addColorStop(0.5, '#140b08'); gr.addColorStop(1, '#040303'); ctx.fillStyle = gr; ctx.fill('evenodd');
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#1e110b'; ctx.lineWidth = Math.max(1, al * 0.004); for (let j = 0; j < 9; j++) { const y = cy + al * (0.56 + j * 0.055); ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y + 5 * Math.sin(j * 2), W * 0.7, y - 5 * Math.cos(j), W, y + 3); ctx.stroke(); } ctx.globalAlpha = 1;
  const sh = ctx.createRadialGradient(cx, cy + al * 0.52, 0, cx, cy + al * 0.52, wd * 0.8); void sh;
  if (!cara) { // el dorso: terciopelo vino con su rombo de latón
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, al, r * an); ctx.clip(); ctx.fillStyle = '#2a0f12'; ctx.fillRect(x0, y0, w, al); ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = Math.max(1, al * 0.006); const n = 7; for (let a = -n; a <= n * 2; a++) { ctx.beginPath(); ctx.moveTo(x0 + (a / n) * w, y0); ctx.lineTo(x0 + (a / n) * w + al * 0.5 * an, y0 + al); ctx.moveTo(x0 + (a / n) * w, y0); ctx.lineTo(x0 + (a / n) * w - al * 0.5 * an, y0 + al); ctx.globalAlpha = 0.35; ctx.stroke(); } ctx.restore();
  }
  // la orla: canto oscuro, filete de latón, doble línea y sus cantoneras
  const linea = (m: number, c: string, l: number) => { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); ctx.roundRect(x0 + m * an, y0 + m, w - 2 * m * an, al - 2 * m, Math.max(1, (r - m * 0.4) * an)); ctx.stroke(); }, u = al / 100; linea(0, '#0a0605', u * 2.6); linea(u * 1.5, '#8f6c33', u * 0.9); linea(u * 1.1, '#e0bd74', u * 0.28); linea(u * 3.4, '#5d441f', u * 0.4);
  if (an > 0.5) { ctx.fillStyle = '#c79f55'; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = cx + sx * (w / 2 - u * 5.4 * an), py = cy + sy * (al / 2 - u * 5.4); ctx.save(); ctx.translate(px, py); ctx.scale(an, 1); ctx.rotate(Math.PI / 4); ctx.fillRect(-u * 1.3, -u * 1.3, u * 2.6, u * 2.6); ctx.fillStyle = '#2a0f12'; ctx.fillRect(-u * 0.55, -u * 0.55, u * 1.1, u * 1.1); ctx.restore(); ctx.fillStyle = '#c79f55'; } }
  // el brillo que la cruza al darse vuelta, y el año que fue
  if (cara && g < 1.1) { const v = sua(0.2, 1.1, g), bx = x0 + w * (v * 1.6 - 0.3), b = ctx.createLinearGradient(bx - w * 0.16, 0, bx + w * 0.16, al * 0.1); b.addColorStop(0, 'rgba(210,232,255,0)'); b.addColorStop(0.5, `rgba(210,232,255,${0.30 * (1 - v)})`); b.addColorStop(1, 'rgba(210,232,255,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = b; ctx.fillRect(x0, y0, w, al); ctx.globalCompositeOperation = 'source-over'; }
  for (let j = 0; j < 3; j++) { ctx.globalAlpha = j <= i ? 1 : 0.25; ctx.fillStyle = j <= i ? '#cfe4f6' : '#5a4630'; ctx.save(); ctx.translate(cx + (j - 1) * u * 5, cy + al / 2 + u * 4.6); ctx.rotate(Math.PI / 4); ctx.fillRect(-u * 0.8, -u * 0.8, u * 1.6, u * 1.6); ctx.restore(); } ctx.restore();
}
/** Las manos de Vigdis en su pecho cada luna llena: el calor es de ella. */
const lunas = (dur: number, textos: Texto[]): Toma => tomaHeroe('vigdis', dur, (d) => (k, t) => {
  const N = dur / 2.1, f = Math.min(1.99, t / N), g = f - Math.floor(f), luna = Math.sin(Math.min(1, g * 1.05) * Math.PI), toca = sua(0.16, 0.36, g) * (1 - sua(0.72, 0.92, g)), { mx, my, cx, cy, cara } = heroeAOscuras(k, d, t, { f: 0, la: 0, gris: true, frio: 0.19, luna: 0.85 + 1.5 * luna }); hondoDe(k, d); k.camara([[0, mez(mx, cx, 0.3), mez(my, cy, 0.42), 1.36, 0.4], [dur, mez(mx, cx, 0.2), mez(my, cy, 0.30), 1.62, -0.3]]); k.px = 8 * Math.sin(t * 0.3);
  const z = 1.05, X = mx + mez(210, 26, toca), Y = my + mez(300, 34, toca); k.mano = { x: X, y: Y, e: z, gira: mez(-0.9, -0.5, toca), dedos: [mez(0.4, 0.10, toca), mez(0.42, 0.08, toca), mez(0.44, 0.09, toca), mez(0.46, 0.14, toca)], pulgar: 0.12, luz: 0, carbon: 0, piel: 'piel', alto: -78, arriba: [0.62, 0.50, 0.42], desde: [0.5, -0.7, 0.4], color: [1, 0.6, 0.3], a: sua(0.04, 0.16, g) * (1 - sua(0.90, 0.99, g)) };
  k.luz(mx + 10, my + 10, 90, 150, TIBIO, 0.95 * toca, true); suben(k, mx + 10, my + 10, 8, 90, 120, { a: 0.5 * toca, b: 1.0 }); vaho(k, d, t, 0.6); nieve(k, 50, { vx: 4, vy: 14, a: 0.6, g: 0.8 }); k.sat = 0.74; k.vineta = 0.82; if (cara) k.pedazo(cx, cy, 190, 210, { g: 0.05 * toca + 0.01 * Math.sin(t * 0.5), gx: cx, gy: cy + 190 });
}, { late: 0, entra: 0.8, sale: 0.8, textos, sonidos: con('ff_lunas', [s(0, 'dron_frio', 0.6), s(dur * 0.10, 'nana', 0.7, { tono: 0.92 }), s(dur * 0.56, 'nana', 0.5, { tono: 0.88 })]) });
/** Él sentado en la nieve junto a la cruz (el cuadro `t3`). El farol le da en la cara. Casi. */
const casi = (dur: number, textos: Texto[]): Toma => tomaCuadro('vigdis', 't3', dur, (k, t) => {
  const C = dur * 0.80, l = golpe(t, C, 2.2) + 0.5 * golpe(t, C + 0.28, 3); k.camara([[0, 500, 320, 1.06, 0.4], [dur, 620, 392, 1.70, -0.2]], [[0, 500, 330, 1.04, 0.4], [dur, 612, 354, 1.36, -0.2]]); k.px = claves([[0, 12], [dur, -10]], t); k.foco = 0.62; k.desenfoque = 5; sitio(k, t, 0.22 + 0.10 * Math.sin(t * 0.3), { farol: 0.85 + 0.45 * l }); k.luz(740, 440, 30, 90, ROJO, 1.1 * l); resplandor(k, 742, 436, 30, ROJO, 0.45 * l, 0.64); k.pedazo(740, 470, 110, 190, { dy: -1.4 * Math.sin(t * 1.3), g: 0.006 * Math.sin(t * 0.7) });
  nieve(k, 150, { vx: -10, vy: 32, a: 1, g: 1 }); copos(k, 7, { vx: -30, vy: 46, a: 0.8 }); k.sat = 0.84;
}, { entra: 0.9, sale: 1.0, textos, sonidos: con('ff_casi', [s(0, 'viento_nieve', 0.6, { tono: 0.8 }), s(dur * 0.3, 'nana', 0.4, { tono: 0.85 }), s(dur * 0.80, 'latido', 0.8, { tono: 0.9 })]) });

// ------------------------------------------------------------------ los ecos del viaje, cada uno en su tierra
const MISION = new Map<Par, string>(ECOS_FINAL.map((e) => [e.texto, e.mision + ':' + e.opcion]));
/** Alguien canta bajito en el coro vacío: Vesperio, pálido, en el rayo de luz. */
const cantaSolo = (dur: number, textos: Texto[]): Toma => tomaCuadro('eco_vesperio', 'l5', dur, (k, t) => {
  const en = sua(0.6, 3.0, t) * (1 - sua(dur - 1.6, dur - 0.3, t)); k.camara([[0, 452, 128, 1.75, 0.4], [dur, 470, 148, 2.05, -0.2]]); k.px = claves([[0, 10], [dur, -8]], t); k.arde = 0; k.halo = 0; k.muerto = [0.05, 0.05, 0.06]; k.amb = [0.86, 0.90, 1.05]; k.luz(400, -10, 220, 420, LUNA, 0.8 + 0.12 * Math.sin(t * 0.7)); k.haz = 0.5; k.piv = 0.35; k.foco = 0.35; k.desenfoque = 5; k.luz(500, 210, 80, 170, [0.66, 0.58, 1], 0.5 * en);
  figura(k, 'palido', 500, 292 + 2 * Math.sin(t * 0.9), 132, { a: 0.62 * en * (0.9 + 0.1 * Math.sin(t * 2.3)), b: 0.36, onda: 2.4, pies: 0.42, c: [0.92, 0.90, 1.12] }); motas(k, 470, 170, 130, 170, 60, [0.76, 0.74, 1], { a: 0.7, b: 0.35, sube: 6 }); hojas(k, 5, { a: 0.6 * en, e: 0.5, y: [120, 330], sube: 120, v: 0.7 }); k.vineta = 0.82;
}, { entra: 0.8, sale: 0.8, textos, sonidos: con('fe_vesperio', [s(0, 'coro_vesperio', 0.8, { tono: 0.9 })]) });
/** Se te escapa una canción que no aprendiste: el aliento violeta que te sale de la boca. */
const suVoz = (dur: number, textos: Texto[]): Toma => tomaHeroe('eco_vesperio', dur, (d) => (k, t) => {
  const la = lub(t * 0.9), { mx, my, cx, cy, cara } = heroeAOscuras(k, d, t, { f: 0.8, la, frio: 0.11 }), bx = cara ? cx - 16 : mx, by = cara ? cy + 62 : my - 60, en = sua(0.6, 2.4, t); k.camara([[0, mez(cx, mx, 0.3), mez(cy, my, 0.4), 1.4, -0.4], [dur, cx, mez(cy, my, 0.15), 1.72, 0.3]]); k.px = 8 * Math.sin(t * 0.3); k.luz(bx - 60, by, 120, 200, [0.62, 0.40, 1], 0.55 * en);
  k.dibuja((q) => { const l = q.r('luz'), br = q.r('brasa'); for (let h = 0; h < 3; h++) for (let i = 0; i < 26; i++) { const u = fr(t * (0.16 + 0.03 * h) + i / 26), p = q.X(bx - (40 + 330 * u) * (0.8 + 0.2 * h) + 14 * Math.sin(u * 8 + t * 1.6 + h * 2), by - 30 * h - 160 * u * u + 26 * Math.sin(u * 7 - t * 1.2 + h * 1.4) * u, 0.95), r = (12 + 50 * u) * q.u, a = en * Math.min(1, u * 8) * (1 - u) * (0.6 + 0.4 * Math.sin(t * 2 - u * 5)); suelto(q.S, p[0], p[1], r * 2, r * 1.3, l, [0.52, 0.34, 1], 0.17 * a, 0.9, u * 2); if (i % 2 === 0) suelto(q.S, p[0], p[1], 3.2 * q.u, 3.2 * q.u, br, [0.9, 0.7, 1.4], 0.6 * a, 1); } }, true); if (cara) k.pedazo(cx, cy, 190, 210, { g: 0.02 * Math.sin(t * 0.8), gx: cx, gy: cy + 190 });
}, { textos, sonidos: con('fe_suya', [s(0, 'dron_marca', 0.5), s(0.5, 'coro_vesperio', 0.8, { tono: 0.8 }), ...latidos(0.2, dur, 1.222, 0.5)]) });
/** El Pozo de los Nombres al anochecer, y una sola luz que ya no baja. */
const pozo = (dur: number, textos: Texto[]): Toma => tomaCuadro('eco_pozo', 'a2', dur, (k, t) => {
  k.camara([[0, 600, 340, 1.5, 0.4], [dur, 726, 420, 2.3, -0.2]]); k.px = claves([[0, 12], [dur, -8]], t); k.arde = 0.25; k.halo = 0.3; k.muerto = [0.3, 0.14, 0.10]; k.amb = [0.52, 0.44, 0.56]; k.luz(860, 90, 300, 560, [1, 0.42, 0.22], 0.55); k.piv = 0.4; k.foco = 0.6; k.desenfoque = 5; k.viento = 1.4; k.nube = [16, -3]; k.anNube = 22; arena(k, 60, [0.72, 0.46, 0.34], { v: 180, a: 0.6, y: [0.55, 1] }); const [lx, ly] = [668, 430]; resplandor(k, lx, ly, 18, FUEGO, 0.6 * (0.9 + 0.1 * rnd(t, 9, 5)), 0.6); k.luz(lx, ly - 4, 24, 80, FUEGO, 1.1, true);
  k.dibuja((q) => { const l = q.r('luz'); for (let i = 0; i < 22; i++) { const u = fr(t * 0.12 + i / 22), p = q.X(748 + 34 * Math.sin(i * 2.4 + u * 4), 440 - 90 * u, 0.62), r = (5 + 9 * u) * q.u; suelto(q.S, p[0], p[1], r * 2, r * 1.4, l, [0.60, 0.70, 0.95], 0.16 * Math.sin(u * Math.PI), 0.8); } }); k.vineta = 0.74;
}, { entra: 0.8, sale: 0.8, textos, sonidos: con('fe_eco', [s(0, 'viento_arena', 0.6), s(0.8, 'coro_muerte', 0.3, { tono: 0.8 })]) });
/** El barco que Tunde timonea, y lo que le contesta desde la selva. */
const barco = (dur: number, textos: Texto[]): Toma => tomaCuadro('eco_barco', 'a3', dur, (k, t) => {
  const R = dur * 0.72, re = golpe(t, R, 1.2) + 0.7 * golpe(t, R + 0.7, 1.4); k.camara([[0, 700, 400, 1.9, 0.4], [dur, 640, 330, 1.45, -0.2]]); k.px = claves([[0, 12], [dur, -10]], t); k.arde = 0.15; k.halo = 0.5; k.muerto = [0.10, 0.14, 0.10]; k.arco = [1, 0.1, -1.05, 0.10, 0.34]; k.amb = [0.62, 0.70, 0.72]; k.luz(480, 40, 300, 520, [0.55, 0.85, 0.62], 0.35 + 0.7 * re); k.agua = 5; k.brilloAgua = 0.7; k.viento = 1; k.nube = [10, -3]; k.anNube = 20; k.piv = 0.45; k.foco = 0.5; k.desenfoque = 4;
  const [lx, ly] = farol(k, 742, 318, 20, 0.12 * Math.sin(t * 1.1), { cadena: 5, b: 0.5 }); k.luz(lx, ly, 34, 120, FUEGO, 1.0, true); for (const [x, y, r] of [[440, 236, 26], [500, 240, 24], [455, 312, 26], [556, 310, 24]]) k.fuente(x, y, r, 0.35 + 1.5 * re); k.niebla = [[0.12, 0.17, 0.14], 0.5]; k.nieblaDe = [0.6, 0.95, 0.03]; motas(k, 640, 400, 340, 110, 50, [0.8, 1, 0.55], { a: 0.7, b: 0.5, sube: 3 }); k.vineta = 0.76;
}, { entra: 0.8, sale: 0.8, textos, sonidos: con('fe_eco', [s(0, 'viento_nieve', 0.25, { tono: 1.2 }), ...[0, 0.35, 0.7, 1.4].map((x) => s(dur * 0.72 + x, 'golpe', 0.5, { tono: 0.6 }))]) });
/** La estrella que guardaste: brilla más que ninguna, y se apaga. */
const estrella = (dur: number, textos: Texto[]): Toma => tomaCuadro('eco_estrella', 'g1', dur, (k, t) => {
  const A = dur * 0.50, a = (1 - sua(A, A + 1.4, t)) * (0.9 + 0.1 * Math.sin(t * 5)) + 0.8 * golpe(t, A, 5); k.camara([[0, 520, 150, 1.9, 0.3], [dur, 510, 240, 1.35, -0.1]]); cieloLimpio(k, t, 90, 0.05); k.dibuja((q) => { const p = q.X(540, 120, 0.05), l = q.r('luz'), br = q.r('brasa'), z = q.u; if (a > 0.01) { suelto(q.S, p[0], p[1], 150 * z, 150 * z, l, [1, 0.86, 0.60], 0.42 * a, 1); suelto(q.S, p[0], p[1], 13 * z, 13 * z, br, [1.25, 1.15, 0.95], Math.min(1, a), 1); suelto(q.S, p[0], p[1], 130 * z, 2 * z, br, [1.1, 0.95, 0.7], 0.7 * a, 1); suelto(q.S, p[0], p[1], 2 * z, 130 * z, br, [1.1, 0.95, 0.7], 0.7 * a, 1); } }); chispas(k, A + 0.1, 540, 120, 26, 70, { b: 0.05, abre: 2, cae: 50, g: 0.6, dura: 2, c: [1, 0.86, 0.6] });
}, { entra: 0.8, sale: 0.8, textos, sonidos: con('fe_eco', [s(0, 'canto_alba', 0.4, { tono: 1.2 }), s(dur * 0.5, 'apaga', 0.6, { tono: 1.4 })]) });
/** El nombre de Auren dos veces: una voz azul y una negra que le salen de la misma boca. */
const dosVeces = (dur: number, textos: Texto[]): Toma => tomaCuadro('eco_auren', 'l3', dur, (k, t) => { k.camara([[0, 505, 170, 1.75, 0.3], [dur, 505, 214, 2.35, -0.2]]); k.px = claves([[0, 8], [dur, -8]], t); k.piv = 0.45; k.foco = 0.42; k.desenfoque = 6; sello(k, 0.35 + 0.1 * lub(t * 0.8)); k.amb = [0.56, 0.60, 0.74]; k.luz(505, 40, 200, 300, LUNA, 0.7); k.viento = 0.5; const p = sua(1.0, 3.2, t); cantan(k, t, { ca: 0.55, de: -3, una: { i: 3, c: [0.50, 0.16, 0.62], a: 1.4 * p } }); hojas(k, 6, { a: 0.8, e: 0.6, y: [120, 420], sube: 120, v: 0.7 }); k.vineta = 0.80; }, { entra: 0.8, sale: 0.8, textos, sonidos: con('fe_eco', [s(0, 'coro_vesperio', 0.6, { tono: 0.55 }), s(1.4, 'coro_vesperio', 0.45, { tono: 0.72 })]) });
/** Cada eco en su lugar; los de Tomás, en el Refugio junto al fuego (en el motor). */
function eco(par: Par, i: number): Toma {
  const D = leer(par, 7), tx = T(par, 0.6, D - 0.5), m = MISION.get(par);
  if (par === ECO_VESPERIO.destruir) return cantaSolo(D, tx); if (par === ECO_VESPERIO.absorber) return suVoz(D, tx); if (m === 'm5t_juicio:1') return dosVeces(D, tx); if (m === 'm2_nombres:1') return pozo(D, tx); if (m === 'm3_tunde:0') return barco(D, tx); if (m === 'm7_boveda:1') return estrella(D, tx);
  // (lo que decidiste con la piedra: Odrán junto al fuego, con Thor si se lo perdonaste y solo si no)
  const calla = par === ECO_PIEDRA.callar, suyo: [string, string, number, number][] = [['odran', 'odran', 1.6, -0.4], ...(calla ? [] : [['thor', '', -1.9, -0.6] as [string, string, number, number]])];
  if (calla || par === ECO_PIEDRA.perdonar) { const o = tomaRefugio('eco_piedra', D, tx, suyo, { frio: calla }); return { ...o, sonidos: con('fe_eco', o.sonidos ?? []) }; }
  const r = tomaRefugio('eco' + i, D, tx, [['tomas', 'tomas', 1.6, -0.4], ['thor', '', -1.9, -0.6]]); return { ...r, sonidos: con('fe_eco', r.sonidos ?? []), entra: 0.8, sale: 0.8 };
}

/** El sitio de la primera noche (el cuadro `od`): Odrán, el perro echado y el fuego, con el lugar vacío de este lado. Al principio la lumbre todavía late como miraba antes; cuando él se sienta, se queda en fuego y nada más. */
const velan = (dur: number, textos: Texto[]): Toma => tomaCuadro('fuego', 'od', dur, (k, t) => {
  const F: V2 = [481, 508], mira = 1 - sua(dur * 0.56, dur * 0.76, t), la = lub(t * 0.85) * mira, f = 0.96 + 0.10 * rnd(t, 7.3, 4.1), res = Math.sin(t * 1.15); k.camara([[0, 596, 258, 1.10, 0.3], [dur * 0.30, 566, 296, 1.14, 0.1], [dur * 0.74, 430, 438, 1.60, -0.1], [dur, 424, 446, 1.72, -0.15]], [[0, 604, 234, 1.08, 0.3], [dur * 0.30, 572, 276, 1.12, 0.1], [dur * 0.74, 436, 440, 1.50, -0.1], [dur, 430, 448, 1.60, -0.15]]); k.px = claves([[0, 7], [dur, -7]], t); k.py = claves([[0, -3], [dur, 3]], t); k.piv = 0.6; k.foco = claves([[0, 0.60], [dur * 0.34, 0.68], [dur * 0.74, 0.90]], t); k.desenfoque = 3.2;
  k.arde = 0; k.titila = 1; k.halo = 0.7; k.muerto = [0.17, 0.17, 0.20]; k.fuente(F[0], F[1] - 6, 110, 1.0 * f + 0.45 * la); k.fuente(428, 368, 30, 0.95 + 0.12 * rnd(t + 3, 9, 5.3));
  k.amb = [0.96 + 0.10 * la, 0.98, 1.10 - 0.06 * la]; k.luz(F[0], F[1] - 22, 70, 330, [1, mez(0.46, 0.26, 0.7 * la), mez(0.17, 0.08, la)], 0.42 * f + 0.55 * la, true); k.luz(560, -60, 420, 700, LUNA, 0.30); k.nube = [11, -2]; k.anNube = 30; k.niebla = [[0.13, 0.18, 0.21], 0.12]; k.nieblaDe = [0.45, 0.95, 0.03]; k.viento = 0.8;
  // el perro respira hondo, dormido; Odrán, más despacio
  k.pedazo(150, 478, 92, 62, { e: 0.022 * Math.sin(t * 1.55), dy: -1.5 * Math.sin(t * 1.55) }); k.pedazo(262, 436, 52, 56, { dy: -0.8 * Math.sin(t * 1.55 - 0.4), g: 0.006 * Math.sin(t * 0.6) }); k.pedazo(664, 262, 110, 120, { e: 0.007 * res, dy: -1.1 * res }); k.pedazo(647, 170, 46, 62, { g: 0.012 * Math.sin(t * 0.42), gx: 650, gy: 236, dy: -0.9 * res });
  suben(k, F[0], F[1] - 40, 26, 46, 210, { b: 0.62, a: 0.95, g: 0.8 }); if (mira > 0.02) suben(k, F[0], F[1] - 40, 10, 60, 260, { b: 0.7, a: 0.8 * mira, g: 0.8, tinte: [1, 0.45, 0.3], sem: 50 }); humito(k, -3, F[0], F[1] - 84, { b: 0.6, alto: 230, r: 15, a: 0.15, dura: 60, c: [0.36, 0.42, 0.46], viento: 26 }); motas(k, 500, 300, 520, 240, 40, [0.70, 0.84, 0.92], { a: 0.35, b: 0.5, sube: -5 }); k.vineta = 0.72; k.contraste = 0.12;
}, { entra: 0.9, sale: 0.8, textos });

// ------------------------------------------------------------------ el nombre del final, encima de su cuadro
const titulo = (par: Par, cuadro: string, pista: string, vida: (k: Pincel, t: number, dur: number) => void, helado = false): Toma => tomaCuadro('titulo', cuadro, 8.5, vida, { entra: 1.0, sale: 1.8, encima: (tl) => tituloFin(tl, par, helado, true), sonidos: con(pista, [s(0.4, 'titulo')]) });

/** Lo que suena: baja las pistas de ese final (y las de los ecos) y deja en memoria las primeras; las demás se pasan mientras corre. */
async function bajarPistas(fin: Final, tomas: Toma[], ecos: boolean) { const ids = [...new Set(tomas.flatMap((t) => (t.sonidos ?? []).filter((x) => /^f[vcrfe]_/.test(x.id)).map((x) => x.id)))]; if (!ids.length) return; await adelantar('final_' + { vigilia: 'v', cielo: 'c', rey_ceniza: 'r', corona_fria: 'f' }[fin]); if (ecos) await adelantar('final_e'); precalentar(ids); }
/** Los cuatro. `null` nunca: los cuatro tienen su película. */
export function peliFinal(fin: Final, d: DatosHeroe, vigdis: string | undefined, ecos: Par[]): Guion {
  const ep = EPILOGOS[fin], l = ep.lineas, V = vigdis === 'salvar' || vigdis === 'sacrificar' ? ep.vigdis[vigdis] : null, D = (p: Par, min = 8) => leer(p, min), t = (p: Par, dur: number, t0 = 0.8) => T(p, t0, dur - 0.5), tomas: Toma[] = []; void d;
  if (fin === 'vigilia') {
    tomas.push(recibe(6.8, T(parte(l[0], 0, 2), 0.7, 6.0)), ...bajaAuren(7.4, T(parte(l[0], 2, 4), 0.5, 6.8)), cripta(D(l[1]), t(l[1], D(l[1]))), vela(D(l[2]), t(l[2], D(l[2]))));
    if (V && vigdis === 'salvar') tomas.push(deshielo(8.4, T(parte(V, 0, 2), 0.7, 7.8)), canta(8.2, T(parte(V, 2, 4), 0.5, 7.6))); else if (V) tomas.push(tibia(D(V), t(V, D(V))));
    tomas.push(...ecos.map(eco)); { const q = D(l[3], 10); const f = velan(q, T(l[3], 1.0, q - 0.6)); tomas.push({ ...f, sonidos: con('fv_fuego', [s(0, 'brasa_nace', 0.4), s(0.4, 'coro_vesperio', 0.4, { tono: 0.8 }), ...latidos(0.5, q * 0.62, 1.18, 0.5)]) }); }
    tomas.push(titulo(ep.titulo, 'a1', 'fv_titulo', (k, tl) => { k.camara([[0, 540, 300, 1.12, 0.2], [8.5, 560, 270, 1.3, -0.1]]); abadia(k, tl, () => 1.9, { frio: 1.02 }); k.luz(650, 350, -20, 230, ROJO, 0.10 + 0.08 * lub(tl * 0.7)); nieve(k, 60, { vx: 8, vy: 16, c: [0.5, 0.52, 0.56], a: 0.4, g: 0.7 }); }));
  } else if (fin === 'cielo') {
    tomas.push(levanta(D(l[0], 9.5), t(l[0], D(l[0], 9.5))), rompe(D(l[1], 12), T(l[1], 0.8, D(l[1], 12) - 0.5)), ...sinDioses(l[2])); if (V) tomas.push(...(vigdis === 'salvar' ? lampara(V) : vacia(D(V, 11), V)));
    tomas.push(...ecos.map(eco), cuenta(D(l[3], 11), t(l[3], D(l[3], 11))), titulo(ep.titulo, 'g1', 'fc_titulo', (k, tl) => { k.camara([[0, 500, 266, 1.02, 0], [8.5, 500, 250, 1.12, 0]]); cieloLimpio(k, tl, 110, 1); figura(k, 'figura', MIRA.x, MIRA.y, 27, { c: [0.24, 0.27, 0.36], b: 0.55, onda: 0.6, pie: 0.72 }); resplandor(k, MIRA.x + 13, MIRA.y - 3, 13, FUEGO, 0.6, 0.55); }));
  } else if (fin === 'rey_ceniza') {
    const q = D(l[2], 12), c = q * 0.72; tomas.push(tomaPonerse('ponerse', Math.max(9.5, D(l[0])), true, { textos: t(l[0], Math.max(9.5, D(l[0]))), sonidos: con('fr_ponerse', [s(0, 'dron_marca', 0.8), ...latidos(0.4, 3.8, 1.1, 0.9), s(4.2, 'sub', 1), { t: 4.2, id: 'golpe_metal', vol: 0.6, tono: 0.8 }, s(4.25, 'brasa_nace', 1), s(4.5, 'coro_muerte', 0.8), ...latidos(5.1, 9.4, 0.88, 1.1)]) }), trono(5.4, T(parte(l[1], 0), 0.5, 5.1)), rey(7.2, T(parte(l[1], 1, 3), 0.3, 6.6)), porDentro(q, t(l[2], q), [c, c + 1.25, c + 2.4]));
    if (V) tomas.push(...(vigdis === 'salvar' ? caldo(V) : calores(D(V, 11), V))); tomas.push(...ecos.map(eco), tercera(D(l[3], 11), t(l[3], D(l[3], 11))), titulo(ep.titulo, 'a7', 'fr_titulo', (k, tl) => { const la = lub(tl * 0.95); k.camara([[0, 624, 150, 1.7, -0.2], [8.5, 600, 230, 1.15, 0.1]]); k.arco = [1, 0.1, -1.1, 0.10, 0.34]; k.arde = 0; k.muerto = [0.10, 0.05, 0.05]; k.fuente(630, 60, 150, 0.6 + 0.5 * la); k.amb = [0.42, 0.28, 0.30]; k.luz(632, 86, 150, 420, ROJO, 1.0 + 0.8 * la, true); k.nube = [10, -4]; k.anNube = 40; k.piv = 0.35; nieve(k, 90, { vx: 6, vy: -20, c: [1, 0.36, 0.14], a: 0.8, g: 0.6, suma: 1 }); k.vineta = 0.8; }));
  } else {
    const a = D(parte(l[2], 0), 4.6), b = D(parte(l[2], 1), 5.0), c = D(parte(l[2], 2), 9.6), x = D(l[3], 11); tomas.push(tomaPonerse('ponerse', Math.max(11, D(l[0])), false, { textos: t(l[0], Math.max(11, D(l[0]))), sonidos: con('ff_ponerse', [s(0, 'dron_frio', 0.8), { t: 4.2, id: 'golpe_metal', vol: 0.35, tono: 1.0 }, s(5.8, 'hielo_cruje', 0.6), s(6, 'viento_nieve', 0.5, { tono: 0.7 })]) }), reciben(8.4, T(parte(l[1], 0, 2), 0.7, 7.8)),
      gobierna(5.8, T(parte(l[1], 2, 5), 0.4, 5.2)), inviernos(a, T(parte(l[2], 0), 0.4, a - 0.4)), sinCalor(b, T(parte(l[2], 1), 0.3, b - 0.4)), carta(c, T(parte(l[2], 2), 0.3, c - 0.5)));
    if (V) tomas.push((vigdis === 'salvar' ? lunas : casi)(D(V), t(V, D(V)))); tomas.push(...ecos.map(eco), frio('solo', x, t(l[3], x), { hi: [0.55, 1], cam: (h, _m, q) => [[q[0], q[1] + 10, 2.0, 0.4], [q[0], mez(q[1], h.y, 0.5) + 30, 1.35, 0], [h.x, h.y + 120, 0.92, -0.3]], tel: (h, _m, q) => [[q[0], q[1] - 6, 1.75, 0.4], [q[0], mez(q[1], h.y, 0.5) - 6, 1.20, 0], [h.x, h.y + 42, 0.86, -0.3]], sale: 0.8, sonidos: con('ff_solo', [s(0, 'dron_frio', 0.8), s(0.3, 'viento_nieve', 0.5, { tono: 0.65 }), s(x * 0.6, 'hielo_cruje', 0.5, { tono: 0.8 })]) }),
      titulo(ep.titulo, 'g1', 'ff_titulo', (k, tl) => { k.camara([[0, 420, 440, 1.5, 0.1], [8.5, 440, 400, 1.3, 0]]); cieloLimpio(k, tl, 70, 0); k.niebla = [[0.36, 0.42, 0.52], 0.40]; k.nieblaDe = [0.5, 1, 0.03]; nieve(k, 150, { vx: -30, vy: 40, a: 1, g: 0.9 }); k.mas.escarcha = { x: 500, y: 281, r: mez(620, 330, sua(0, 6, tl)), an: 200, k: 0.9, brillo: 0.8, densa: 0.45 }; }, true));
  }
  const id = 'fin_' + fin + '_' + (vigdis ?? '') + ecos.length, g = peli(id, 7, tomas.map((x) => ({ ...x, clicPasa: true })), { sueltas: ['corona', 'mano', 'farol', 'carbon'] }), p = g.prepara; g.prepara = (h) => { p?.(h); for (const f of fin === 'corona_fria' ? ['palido', 'gt_rey', 'gt_sombra'] : ['figura', 'palido']) pedirFigura(f); void bajarPistas(fin, tomas, ecos.length > 0); }; return g;
}
