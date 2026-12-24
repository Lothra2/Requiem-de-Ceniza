// El cierre del acto 4, «La casa está casi lista», rehecho con los cuadros vivos (24 dic 2026; el de antes, ui/cine_acto4.ts con `__pelisViejas`). Unos 75 s, 80 si Vigdis se entregó:
//  trono     el golpe final: Hjaldur cae contra su trono y el hielo del piso se raja
//  escarcha  una sola toma: respira tres veces, cada vez menos. La cuarta no sale. Se le caen los párpados y la escarcha le crece encima
//  calor     (solo si Vigdis se entregó) una luz tibia que no era de él le sale del pecho, le alumbra la cara y se va
//  sellos    los primeros monjes y los cinco pedazos: cuatro fuegos se apagan, uno por uno, y con cada uno se va quien lo cuidaba. Queda uno, y late
//  casa      la ventisca se junta y es Vesperio. Abre los ojos para mirar arriba, y lo que ve le pone la cara roja
//  fortin    Vigdis prende el farol del portón y se va. O su tumba, donde la nieve no cuaja
//  herida    la brasa cae en la boca del volcán, el fuego sube hasta la raja del cielo, y el cielo se abre
//  marca     el héroe a oscuras: la Marca ya no duele, late
//  llama     algo sin cuerpo: dos ojos y un aro de fuego que laten igual
//  titulo    la Herida bajo esa luz, y el acto que empieza
import { ctx } from '../nucleo/lienzo';
import { aPant, olvidarCubetas } from '../render/escena';
import { polvoEn } from '../render/llamas';
import { ondaAire } from '../render/aire';
import { decisionDe } from '../juego/historia';
import { CINE_ACTO4, nievePiso } from './cine_acto4';
import { linea, vez, despejarPies, VIOLETA } from './cine_kit';
import { fogonazo } from './cine_fuegos';
import { tomaCuadro, tomaMarca, tituloEncima, peli, sua, lub, golpe, mez } from './pelis_kit';
import { suben, chispas, nieve, motas, arena, cuervos, resplandor, claves, h1, type V2, type V3 } from './cuadro_vivo';
import { humito, copos, rajas, ruta, bruma, traga, relampago } from './pelis_efectos';
import type { EstadoToma, Texto, Toma } from './director';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(4, n, t0, t1, o), FUEGO: V3 = [1, 0.50, 0.17], FRIO: V3 = [0.52, 0.78, 1], ORO: V3 = [1, 0.70, 0.34], SANGRE: V3 = [1, 0.27, 0.12];
const vieja = (id: string) => CINE_ACTO4.tomas.find((t) => t.id === id)!, TRONO = vieja('trono'), FORTIN = vieja('fortin'), TUMBA = vieja('tumba'), entregada = (e: EstadoToma) => decisionDe(e.heroe, 'vigdis') === 'sacrificar';
/** La raja del cielo sobre la Herida: de dónde a dónde va y por dónde pasa su medio (doce puntos parejos). */
const RAJA = { x0: 110, x1: 820, m: [169, 182, 178, 202, 222, 238, 234, 255, 296, 306, 305, 299] }, medio = (x: number) => { const f = Math.min(10.999, Math.max(0, (x - RAJA.x0) / (RAJA.x1 - RAJA.x0) * 11)), i = Math.floor(f); return mez(RAJA.m[i], RAJA.m[i + 1], f - i); };
/** Los cuatro fuegos que se apagan (dónde, su tamaño y a qué segundo) y el que queda. */
const SELLOS: [number, number, number, number][] = [[315, 335, 58, 1.7], [690, 335, 58, 2.9], [308, 412, 74, 3.9], [704, 412, 74, 4.7]], ULTIMO: V2 = [508, 450];

const tomas: Toma[] = [
  { ...TRONO, dur: 6.2, textos: [], sale: 0.35 },
  tomaCuadro('escarcha', 'j4', 11.2, (k, t, dur) => {
    // los tres alientos (cuándo sale cada uno, qué tan lejos llega, cuánto se ve) y el que no
    const A: [number, number, number, number][] = [[0.7, 300, 0.78, 2.3], [2.5, 215, 0.56, 1.8], [4.1, 120, 0.42, 0.9]], fr = sua(5.6, 10.2, t), ci = claves([[0, 0.08], [2.2, 0.16], [3.8, 0.34], [5.0, 0.40], [5.9, 0.60], [7.0, 1]], t), viva = 1 - sua(4.8, 6.9, t);
    k.camara([[0, 502, 336, 2.40, -0.8], [5.0, 494, 326, 2.16, -0.2], [7.2, 480, 340, 1.86, 0], [dur, 408, 462, 1.13, 0.4]]); k.px = claves([[0, -12], [6, 8], [dur, 14]], t); k.py = claves([[0, 5], [dur, -6]], t); k.dol = claves([[0, 0.03], [dur, 0]], t); k.piv = 0.30; k.foco = 0.36; k.desenfoque = claves([[0, 8], [8, 6], [dur, 2]], t);
    k.mas.ojo(468, 301, 18, 6.5, ci, { g: 0.16, m: 0.4, b: 1.6 }); k.mas.ojo(538, 323.5, 11, 5.5, ci, { g: 0.08, m: 0.4, b: 1.6 }); k.arco = [-1.10, 0.10, 1.0, 0.16, 0.46]; k.arde = mez(0.10, 0.72, viva); k.muerto = [0.13, 0.165, 0.21]; k.halo = 0.35; k.titila = 0.25;
    const mi = (1 - ci) * viva * (1 + 0.10 * Math.sin(t * 5)); k.fuente(470, 301, 9, mi * 2.2); k.fuente(538, 323.5, 7, mi * 2.4); if (mi > 0.04) { resplandor(k, 470, 301, 14, FRIO, 0.28 * mi, 0.36); resplandor(k, 538, 323.5, 10, FRIO, 0.22 * mi, 0.36); }
    // el pecho se llena antes de cada aliento, cada vez menos
    let pe = 0; for (const [b, l, , d] of A) { const so = t - b; pe += (sua(b - 0.9, b, t) - sua(b, b + d * 0.6, t)) * l / 300; if (so > 0 && so < d * 1.5) k.mas.vaho = { x: 514, y: 388, a: 0.44, l, an: 60 + l * 0.2, k: A[A.length - 1][0] === b ? 0.46 * (1 - sua(0.55, 0.95, so)) : (l / 300) * 0.82 * (1 - sua(d * 0.7, d * 1.45, so)), b: 0.42, c: [0.56, 0.74, 0.94], de: sua(d * 0.45, d * 1.4, so) * 1.1 - 0.25, hasta: 0.16 + 1.2 * sua(0, d * 0.75, so) }; }
    k.pedazo(420, 700, 420, 420, { e: 0.020 * pe }); k.pedazo(500, 400, 70, 60, { dy: 5 * Math.min(1, pe) * (1 - fr) }); const ca = sua(6.6, 8.8, t); k.pedazo(478, 330, 210, 260, { g: 0.055 * ca, dy: 13 * ca, gx: 440, gy: 560 });
    k.mas.escarcha = { x: 490, y: 318, r: mez(640, -70, fr), an: 200, k: 0.95, brillo: 0.9, densa: 0.60 }; const a = mez(0.94, 0.70, fr); k.amb = [a * 0.94, a, a * 1.08]; k.luz(170, 60, 420, 520, [0.55, 0.75, 1], 0.75, true); k.luz(900, 500, 380, 520, [0.35, 0.50, 0.85], 0.35); k.viento = 0.6 * (1 - fr);
    nieve(k, 60, { vx: -14, vy: 24, a: 0.8, g: 0.8 }); copos(k, 6, { vx: -40, vy: 40, a: 0.6 }); motas(k, 440, 420, 380, 260, 30, [0.7, 0.86, 1], { a: 0.4 * fr, b: 0.4, sube: -8 }); k.niebla = [[0.075, 0.10, 0.14], 0.4]; k.sat = mez(1, 0.72, fr); k.vineta = 0.74; k.contraste = 0.18; k.filo = 0.42;
  }, { corte: { como: 'funde', t: 0.8 }, sale: 0.7, textos: [L(0, 6.6, 10.9)],
    sonidos: [{ t: 0, id: 'dron_frio', cine: true, vol: 0.8 }, { t: 0.6, id: 'jefe_aliento', vol: 0.34 }, { t: 1.4, id: 'latido', cine: true, vol: 0.8 }, { t: 2.45, id: 'jefe_aliento', vol: 0.22, tono: 0.94 }, { t: 3.2, id: 'latido', cine: true, vol: 0.6 }, { t: 4.05, id: 'jefe_aliento', vol: 0.12, tono: 0.88 }, { t: 5.0, id: 'latido', cine: true, vol: 0.4 }, { t: 5.9, id: 'hielo_cruje', cine: true, vol: 0.7 }, { t: 6.6, id: 'coro_muerte', cine: true, vol: 0.7, tono: 0.89 }, { t: 7.6, id: 'jefe_hielo_forma', vol: 0.3 }, { t: 9.0, id: 'hielo_cruje', cine: true, vol: 0.5, tono: 0.9 }] }),
  tomaCuadro('calor', 'j4', 6.4, (k, t, dur) => {
    const p = ruta([[0.3, 432, 640, 0.4], [1.7, 446, 540, 0.7], [3.3, 560, 392, 0.95], [4.7, 650, 300, 0.95], [6.4, 1010, 200, 1.3]], t), va = sua(0.3, 1.5, t), la = 0.88 + 0.12 * Math.sin(t * 2.4);
    k.camara([[0, 408, 470, 1.20, 0.4], [2.8, 470, 426, 1.46, 0], [dur, 560, 372, 1.30, -0.3]]); k.px = claves([[0, 12], [dur, -10]], t); k.py = claves([[0, -5], [dur, 4]], t); k.piv = 0.30; k.foco = 0.36; k.desenfoque = 4;
    k.mas.ojo(468, 301, 18, 6.5, 1, { g: 0.16, m: 0.4, b: 1.6 }); k.mas.ojo(538, 323.5, 11, 5.5, 1, { g: 0.08, m: 0.4, b: 1.6 }); k.pedazo(478, 330, 210, 260, { g: 0.055, dy: 13, gx: 440, gy: 560 }); k.arco = [-1.10, 0.10, 1.0, 0.16, 0.46]; k.arde = 0.08; k.muerto = [0.13, 0.165, 0.21]; k.halo = 0.3;
    // por donde pasa, la escarcha se abre
    k.mas.escarcha = { x: p.x, y: p.y, r: mez(-190, 70 * la, va), an: 190, k: 0.92, brillo: 0.9, densa: 0.55 }; k.amb = [0.50, 0.55, 0.62]; k.luz(p.x, p.y - 10, 130, 330, ORO, 2.3 * va * la, true); k.luz(p.x, p.y, 300, 620, ORO, 0.55 * va); k.luz(170, 60, 420, 520, [0.55, 0.75, 1], 0.5);
    resplandor(k, p.x, p.y, 120 * p.s, ORO, 0.30 * va * la, 0.5); resplandor(k, p.x, p.y, 36 * p.s, [1.1, 0.82, 0.48], 0.60 * va * la, 0.5); resplandor(k, p.x, p.y, 10 * p.s, [1.3, 1.12, 0.86], 0.95 * va, 0.5); motas(k, p.x, p.y, 90, 80, 46, [1, 0.80, 0.46], { a: 0.8 * va, b: 0.5, sube: 12 }); suben(k, p.x, p.y, 10, 60, 130, { a: 0.4 * va, b: 0.5, g: 0.6, tinte: [1, 1.15, 1.4] });
    nieve(k, 50, { vx: -14, vy: 24, a: 0.7, g: 0.8 }); k.niebla = [[0.075, 0.095, 0.125], 0.35]; k.sat = 0.92; k.vineta = 0.74; k.contraste = 0.18; k.filo = 0.42;
  }, { corte: { como: 'funde', t: 0.7 }, sale: 0.6, omitir: (e) => !entregada(e), textos: [L(1, 1.5, 5.9)], sonidos: [{ t: 0.3, id: 'nana', cine: true }, { t: 0.4, id: 'brasa_nace', cine: true, vol: 0.4, tono: 1.4 }] }),
  tomaCuadro('sellos', 'l2', 9.4, (k, t, dur) => {
    k.camara([[0, 500, 264, 1.12, 0.5], [4.7, 505, 338, 1.30, 0], [dur, 508, 424, 2.30, -0.6]]); k.px = claves([[0, 12], [5, -5], [dur, -10]], t); k.py = claves([[0, 4], [dur, -5]], t); k.dol = claves([[0, 0], [dur, 0.05]], t); k.piv = 0.5; k.foco = claves([[0, 0.45], [5, 0.6], [dur, 0.62]], t); k.desenfoque = claves([[0, 2], [dur, 6]], t);
    k.arco = [1, 0, -0.98, 0.05, 0.24]; k.halo = 0.55; k.titila = 0.9; k.muerto = [0.055, 0.058, 0.070]; k.mas.tope = -0.16; k.arde = 0.62 * (1 - sua(1.6, 4.9, t)); let vivos = 0, seco = 0;
    SELLOS.forEach(([x, y, r, q], i) => { const v = t < q ? 1.0 + 0.10 * Math.sin(t * 8 + i * 2) - 0.45 * sua(q - 0.9, q - 0.12, t) + 1.0 * Math.exp(-(((t - q + 0.08) / 0.06) ** 2)) : 0; vivos += v / 4; seco += golpe(t, q, 5) * (t > q ? 1 : 0); k.fuente(x, y, r, v); k.fuente(x, y - 26, r * 0.7, v); if (v > 0.02) k.luz(x + (x < 500 ? -30 : 30), y - 60, 90, 210, FUEGO, 1.35 * v, i > 1); humito(k, q, x, y - 14, { alto: 150, r: 8, a: 0.34, b: 0.5, viento: x < 500 ? 16 : -16, dura: 4.6 }); chispas(k, q, x, y - 6, 20, 70, { b: 0.5, abre: 1.2, cae: 120, g: 0.7 }); rajas(k, q, x, y + 6, 7, 90, { b: 0.5, c: [0.02, 0.014, 0.012], g: 1.6, a: 0.85, sem: 20 + i * 37 }); });
    for (const [x, y, q] of [[18, 276, 3.9], [40, 278, 3.9], [958, 262, 4.7]]) k.fuente(x, y, 13, t < q ? 0.9 + 0.08 * Math.sin(t * 9 + x) : 0);
    // el que queda: late
    const la = lub(t - 5.4), u = sua(4.7, 5.6, t), c = 0.92 + 0.08 * Math.sin(t * 7) + u * (0.10 + 0.75 * la); k.fuente(ULTIMO[0], ULTIMO[1], 84, c); k.fuente(ULTIMO[0], ULTIMO[1] - 34, 60, c); k.luz(ULTIMO[0], ULTIMO[1] - 60, 120, 250 + 70 * u * la, FUEGO, 1.35 * c, true); suben(k, ULTIMO[0], ULTIMO[1] - 10, 22, 60, 230, { a: 0.55 + 0.45 * u, b: 0.6, g: 0.9 }); resplandor(k, ULTIMO[0], ULTIMO[1] - 14, 130, FUEGO, 0.16 * u * la, 0.6);
    const a = mez(0.13, 0.30, vivos); k.amb = [a * 0.86, a * 0.94, a * 1.12]; k.sacude = 1.8 * seco; k.nube = [6, -14]; k.niebla = [[0.030, 0.028, 0.032], 0.35]; motas(k, 500, 330, 420, 200, 40, [1, 0.62, 0.30], { a: 0.4 * vivos, b: 0.5, sube: 16 }); k.vineta = 0.80; k.contraste = 0.18; k.filo = 0.3;
  }, { entra: 0.6, sale: 0.7, textos: [L(2, 5.0, 9.0)], sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.6 }, ...SELLOS.flatMap(([, , , q], i) => [{ t: q - 0.05, id: 'campana', cine: true, vol: 0.62, tono: 1.0 - i * 0.07 }, { t: q, id: 'jefe_apaga', vol: 0.5, tono: 1 - i * 0.05 }]), ...[5.4, 6.5, 7.6, 8.7].map((q) => ({ t: q, id: 'latido', cine: true, vol: 1 }))] }),
  tomaCuadro('casa', 'v', 7.8, (k, t, dur) => {
    // no llega caminando: la nieve que pasa se junta y es él
    const va = 1 - sua(0.1, 2.7, t), ve = 1 - va, ro = sua(4.3, 6.6, t);
    k.camara([[0, 560, 236, 1.16, -1.1], [2.8, 476, 206, 1.44, -0.2], [dur, 418, 170, 2.04, 0.5]]); k.px = claves([[0, -16], [dur, 11]], t); k.py = claves([[0, 5], [dur, -4]], t); k.piv = 0.4; k.foco = 0.5; k.desenfoque = 6;
    k.deshace = mez(-0.42, 1.25, va); k.deshaceDe = [650, 300, -0.95, -0.30]; k.deshaceV = [1.0, -0.30]; k.deshaceC = [0.66, 0.76, 0.90]; k.deshaceHondo = 0.12;
    k.mas.ojo(385.2, 126.2, 6.6, 3.5, claves([[0, 1], [3.9, 1], [4.7, 0.05]], t) + 0.9 * Math.exp(-(((t - 6.6) / 0.08) ** 2)), { g: 0.06, m: 0.82, b: 0.9 }); const bo = claves([[0, 0.8], [3.0, 0.8], [3.2, 0.1], [3.45, 0.5], [3.7, 0.2], [4.0, 0.8], [4.35, 0.75], [4.55, 0.1], [4.8, 0.55], [5.0, 0.15], [5.25, 0.6], [5.45, 0.2], [5.75, 0.55], [5.95, 0.2], [6.4, 0.85]], t); k.pedazo(409, 159, 31, 22, { dy: -12.5 * bo, dx: -1.5 * bo });
    k.pedazo(575, 130, 130, 150, { g: -0.09 * sua(2.4, 6.8, t), gx: 470, gy: 205 }); k.pedazo(366, 150, 135, 150, { g: -0.05 * sua(3.6, 5.6, t) - 0.010 * Math.sin(t * 0.8), gx: 366, gy: 222 }); if (ro > 0.05) resplandor(k, 387, 126, 5, [1, 0.42, 0.16], 0.55 * ro, 0.5);
    k.arco = [1, 0, -0.98, 0.05, 0.22]; k.arde = 0.12; k.muerto = [0.085, 0.10, 0.14]; const a = 0.74; k.amb = [a * 0.82, a * 0.93, a * 1.14]; k.luz(300, -70, 320, 420, [0.60, 0.78, 1], 1.05); k.luz(900, -60, 330, 640, SANGRE, 1.9 * ro * (0.85 + 0.15 * Math.sin(t * 3.1)), true); k.luz(620, 360, 260, 360, [0.42, 0.56, 0.86], 0.4);
    k.nube = [-46, 10]; k.anNube = 34; k.viento = 2.6; k.niebla = [[mez(0.13, 0.19, ro), 0.155, mez(0.20, 0.175, ro)], 0.46]; k.nieblaDe = [0.60, 0.98, 0.04]; nieve(k, 170, { vx: -120, vy: 46, a: 1.0, g: 0.9, vaiven: 12 }); arena(k, 90, [0.72, 0.82, 0.96], { v: -430, a: 0.65 * (0.4 + 0.6 * va), y: [0.05, 1] }); copos(k, 10, { vx: -260, vy: 110, a: 0.9 }); k.sat = 0.86; k.vineta = 0.74; k.contraste = 0.15; k.filo = 0.45; void ve;
  }, { entra: 0.7, sale: 0.7, textos: [L(3, 3.2, 7.0, { tono: VIOLETA })], sonidos: [{ t: 0, id: 'viento_nieve', cine: true }, { t: 0.6, id: 'coro_vesperio', cine: true, tono: 1.06, vol: 0.9 }] }),
  // Vigdis viva: le prende el farol al portón y vuelve adentro. El farol se queda
  { ...FORTIN, dur: 7.2, textos: [L(4, 3.0, 6.8)], objetos: ['min_linterna|apagada', 'min_linterna|poste'], cam: [{ t: 0, x: 0.9, y: 0.7, alt: 32, zoom: 3, fy: 0.5 }, { t: 7.2, x: 0.3, y: 0.7, alt: 34, c: 'suave' }],
    actores: [{ id: 'vigdis', tipo: 'sprite', sprite: 'cine_vigdis', claves: [{ t: 0, x: 4.2, y: -3.0 }, { t: 2.0, x: 1.05, y: -0.85, c: 'sale' }, { t: 2.05, acc: 'lanzar', dur: 1.3, mira: [-1, 1] }, { t: 3.5, acc: 'quieto', mira: [-1, 1] }, { t: 4.2, x: 1.05, y: -0.85 }, { t: 7.2, x: 4.6, y: -3.6, c: 'entra' }] }],
    luces: [{ id: 'luna', color: [90, 120, 200], claves: [{ t: 0, x: 0, y: 0, z: 400, r: 600, k: 0.34 }] }], focos: [{ de: 'vigdis', z: 34, r: 120, k: 0.9 }, { de: [-0.6, 0.6], z: 36, r: 150 }], sonidos: [{ t: 0, id: 'nana', cine: true }, { t: 0, id: 'viento_nieve', cine: true, vol: 0.45 }, { t: 2.7, id: 'brasa_nace', cine: true, vol: 0.35, tono: 1.5 }],
    preparar: (e) => { FORTIN.preparar?.(e); ponFarol(e, 'apagada'); }, paso: (e, tl) => vez(e, 'prende', tl, 2.75, () => { if (e.mem.farol) e.mem.farol.v = 'poste'; }), mundo: (e, tl) => luzFarol(e, tl, 2.75) },
  { ...TUMBA, dur: 7.2, textos: [L(5, 2.8, 6.8)] },
  tomaCuadro('herida', 'a5b', 13.4, (k, t, dur) => {
    const CAE = 2.5, AR = 3.3, AB = 5.6, b = ruta([[0, -60, 600, 0.8], [1.2, 330, 470, 0.9], [CAE, 648, 512, 0.5]], t), vb = t < CAE ? sua(0, 0.3, t) : 0, er = golpe(t, CAE, 1.1) * (t > CAE ? 1 : 0), col = sua(CAE, CAE + 0.5, t) * (1 - 0.45 * sua(8, 12, t)), ig = sua(AR, AR + 1.9, t) * 1.15;
    const ab = claves([[AB, 0], [AB + 0.35, 0.10], [AB + 0.9, 0.06], [AB + 2.6, 0.80], [AB + 3.4, 0.70], [dur, 1.0]], t), gr = sua(AB + 1.2, AB + 3, t), tie = 0.5 + 0.5 * Math.sin(t * 13) * Math.sin(t * 7.3);
    k.camara([[0, 420, 770, 1.42, -0.8], [CAE, 560, 590, 1.36, 0.2], [AB, 540, 330, 1.18, 0.3], [AB + 2.8, 500, 300, 1.12, 0], [dur, 500, 356, 1.0, 0]]); k.px = claves([[0, 14], [6, -5], [dur, 6]], t); k.py = claves([[0, -8], [6, 6], [dur, 0]], t); k.dol = claves([[0, 0.03], [dur, 0]], t); k.piv = 0.05; k.foco = claves([[0, 0.2], [4, 0.04]], t); k.desenfoque = claves([[0, 4], [5, 1.5]], t);
    k.mas.boca = { ...RAJA, h: 96 * ab, b: 170, arriba: 1.05, dientes: 0.42, fuego: 0.55 + 0.45 * gr, hondo: 0.10, grito: 0.5 + 0.5 * gr * tie };
    // la raja está muerta hasta que le llega el fuego: se enciende desde donde sube la columna hacia las puntas
    k.arco = [1, 0.05, -1.02, 0.05, 0.26]; k.arde = 0.95; k.muerto = [0.10, 0.085, 0.080]; k.mas.tope = -0.14; k.halo = 0.55; k.titila = 0.7; for (let i = 0; i < 12; i++) { const x = RAJA.x0 + (RAJA.x1 - RAJA.x0) * (i / 11), l = Math.abs(x - 648) / 540; k.fuente(x, medio(x) + (i > 7 ? 6 : 0), 74, sua(l - 0.05, l + 0.12, ig) * (1.0 + 0.15 * Math.sin(t * 5 + i)) - (ig < l ? 0 : 0)); }
    if (vb > 0) k.cometa = { x: b.x, y: b.y, dx: b.dx, dy: b.dy, k: vb, s: b.s, largo: 150 }; k.luz(vb > 0 ? b.x : 650, vb > 0 ? b.y : 470 - 60 * col, 150, vb > 0 ? 240 : 330, FUEGO, vb > 0 ? 1.6 * vb : 2.4 * er + 0.9 * col, true);
    const a = 0.72; k.amb = [a * 1.02, a * 0.96, a * 0.94]; k.luz(480, 250, 160, 520, SANGRE, 1.5 * ab * (0.8 + 0.2 * tie) + 0.35 * ig, false); k.luz(500, 300, 420, 900, SANGRE, 0.7 * ab); void er;
    chispas(k, CAE, 648, 508, 90, 260, { b: 0.2, abre: 1.5, cae: 160 }); suben(k, 648, 500, 70 * col, 46, 300, { a: 1, b: 0.12, g: 1.2 }); traga(k, 520, 256, 110, { y0: 900, ancho: 1100, a: sua(AB + 0.6, AB + 2.4, t), piedra: 0.55 }); for (const [q, x0, x1, y1] of [[AR + 0.1, 640, 652, 500], [AB + 0.3, 420, 300, 690], [AB + 1.6, 620, 860, 640], [AB + 3.1, 300, 90, 700], [AB + 4.6, 540, 640, 505], [AB + 6.2, 700, 940, 660]]) relampago(k, q, [x0, medio(x0)], [x1, y1], { b: 0.05, g: 1.1 });
    let lu = 0; for (const q of [AR + 0.1, AB + 0.3, AB + 1.6, AB + 3.1, AB + 4.6, AB + 6.2]) lu += golpe(t, q, 6) * (t > q ? 1 : 0); k.flash = 0.16 * lu + 0.55 * er * er; k.flashC = [1, 0.55, 0.38]; k.sacude = 5 * er + 1.6 * gr * tie + 2.2 * lu; k.nube = [mez(18, 44, gr), mez(-4, -20, gr)]; k.anNube = mez(26, 48, gr); k.viento = 1.4 + 2.2 * gr;
    k.niebla = [[0.10, 0.045, 0.034], 0.34]; k.nieblaDe = [0.72, 0.98, 0.03]; motas(k, 500, 600, 520, 420, 80, [1, 0.45, 0.20], { a: 0.6, b: 0.4, sube: 40 }); cuervos(k, AB + 0.2, 300, 640, 80, -40, 12, { b: 0.15, g: 0.5, abre: 90, sem: 9 }); k.vineta = 0.72; k.contraste = 0.18;
  }, { entra: 0.6, sale: 0.7, textos: [L(6, 5.4, 12.6)], sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.6 }, { t: 0.1, id: 'brasa_vuela', cine: true }, { t: 2.45, id: 'explosion', vol: 0.8 }, { t: 2.5, id: 'golpe', cine: true }, { t: 3.4, id: 'trueno', vol: 0.8 }, { t: 5.5, id: 'herida', cine: true }, { t: 5.9, id: 'trueno', vol: 0.6 }, { t: 6.8, id: 'sin_rostro_grito', vol: 0.5, tono: 0.6 }, { t: 8.7, id: 'trueno', vol: 0.6 }, { t: 9.4, id: 'sin_rostro_grito', vol: 0.42, tono: 0.5 }, { t: 11.8, id: 'trueno', vol: 0.5 }] }),
  tomaMarca('marca', 7.0, 'crece', { textos: [L(7, 1.3, 6.4)], sonidos: [{ t: 0, id: 'dron_marca', cine: true }, ...[0.4, 1.35, 2.2, 2.95, 3.65, 4.3, 4.9, 5.45, 5.95, 6.4].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.9 + i * 0.05 }))] }),
  tomaCuadro('llama', 'j5', 8.2, (k, t, dur) => {
    // no se le ve el cuerpo. Laten los ojos y el aro, al mismo paso que la Marca, y con cada latido asoma apenas el canto de lo que hay
    const la = lub(t - 0.5), ha = Math.sin(t * 1.9) * 0.5 + 0.5, di = sua(2.2, 3.2, t) * (1 - sua(6.6, 7.6, t)), en = sua(0.1, 0.9, t);
    k.camara([[0, 505, 236, 1.30, 0.8], [dur, 556, 312, 1.92, -0.4]]); k.px = claves([[0, -12], [dur, 10]], t); k.py = claves([[0, 5], [dur, -4]], t); k.piv = 0.5; k.foco = 0.55; k.desenfoque = 3;
    k.arco = [1, 0.1, -1.0, 0.05, 0.28]; k.arde = 0.018 + 0.035 * la; k.muerto = [0.016, 0.010, 0.010]; k.halo = 0.75; k.titila = 0.9; k.mas.tope = -0.10; for (let i = 0; i < 11; i++) { const g = (i / 11) * 6.2832; k.fuente(501 + Math.cos(g) * 116, 196 + Math.sin(g) * 92, 40, en * (0.36 + 0.10 * Math.sin(t * 5 + i * 1.7) + 0.85 * la)); }
    k.fuente(541, 350, 15, en * (1.0 + 0.9 * la)); k.fuente(604, 370, 12, en * (1.0 + 0.9 * la)); k.fuente(556, 436, 46, 0.10 * la + 0.42 * di * ha); k.fuente(540, 780, 120, 0.16 * la); resplandor(k, 541, 350, 34, SANGRE, 0.30 * (0.4 + la), 0.6); resplandor(k, 604, 370, 26, SANGRE, 0.24 * (0.4 + la), 0.6);
    k.amb = [0.022, 0.018, 0.020]; k.luz(501, 190, 120, 330, [1, 0.34, 0.12], 0.30 * la); k.nube = [6, -20]; k.niebla = [[0.020, 0.006, 0.005], 0.5]; suben(k, 520, 700, 40, 420, 620, { a: 0.55, b: 0.7, g: 0.9 }); k.flash = 0.03 * la; k.flashC = [1, 0.3, 0.1]; k.vineta = 0.86; k.contraste = 0.2; k.filo = 0.4;
  }, { entra: 0.5, sale: 0.8, textos: [L(8, 1.6, 7.3)], sonidos: [{ t: 0, id: 'ozmaren', cine: true }, ...[0.5, 1.6, 2.7, 3.8, 4.9, 6.0, 7.1].map((q) => ({ t: q, id: 'latido', cine: true, vol: 1.1, tono: 0.82 })), { t: 2.3, id: 'llamada', vol: 0.4, tono: 0.7 }] }),
  tomaCuadro('titulo', 'a5b', 7.6, (k, t, dur) => {
    const tie = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3);
    k.camara([[0, 500, 560, 1.06, 0], [dur, 500, 764, 1.0, 0]]); k.px = claves([[0, -12], [dur, 12]], t); k.py = claves([[0, 5], [dur, -5]], t); k.piv = 0.2; k.foco = 0.2; k.desenfoque = 1.5; k.mas.boca = { ...RAJA, h: 96, b: 170, arriba: 1.05, dientes: 0.42, fuego: 1, hondo: 0.10, grito: 0.6 + 0.4 * tie };
    k.arco = [1, 0.05, -1.02, 0.05, 0.26]; k.arde = 1.05 + 0.15 * tie; k.halo = 0.55; k.titila = 0.7; k.amb = [0.80, 0.72, 0.70]; k.luz(480, 250, 220, 760, SANGRE, 1.3 * (0.85 + 0.15 * tie)); k.luz(650, 470, 150, 300, FUEGO, 0.9, true); suben(k, 648, 500, 60, 46, 300, { a: 1, b: 0.12, g: 1.2 }); traga(k, 520, 256, 90, { y0: 960, ancho: 1100, a: 0.9, piedra: 0.55 });
    k.nube = [40, -16]; k.anNube = 42; k.agua = 5; k.viento = 2.2; k.niebla = [[0.11, 0.048, 0.036], 0.36]; k.nieblaDe = [0.72, 0.98, 0.03]; motas(k, 500, 760, 520, 300, 80, [1, 0.45, 0.20], { a: 0.7, b: 0.4, sube: 40 }); bruma(k, 860, 60, 8, [0.30, 0.13, 0.10], { a: 0.12, v: 26, b: 0.6 }); k.sacude = 0.8 * tie; k.vineta = 0.74; k.contraste = 0.17;
  }, { entra: 0.6, sale: 1.5, encima: tituloEncima(5, 0.7, 7.6), sonidos: [{ t: 0, id: 'herida', cine: true, vol: 0.7 }, { t: 0.9, id: 'titulo', cine: true }] }),
];
/** El farol del portón (la misma pieza apagada y prendida) y su luz en la nieve, que tiembla cuando pasa la brasa pero no se apaga. */
function ponFarol(e: EstadoToma, v: string) { const z = e.z; if (!z) return; z.objetos = z.objetos.filter((o) => o.id !== 'min_linterna'); const o: any = { id: 'min_linterna', v, cx: e.ax - 1.1, cy: e.ay + 0.1, hw: 0, hh: 0, bloquea: false, capa: 'cine' }; z.objetos.push(o); e.mem.farol = o; olvidarCubetas(z); }
function luzFarol(e: EstadoToma, tl: number, t0: number) {
  if (tl < t0) return; const o = e.mem.farol; if (!o) return; const u = Math.min(1, (tl - t0) / 0.5), pasa = Math.exp(-(((tl - 5.4) / 0.6) ** 2)), k = u * (0.88 + 0.12 * Math.sin(tl * 9) - 0.35 * pasa * (0.5 + 0.5 * Math.sin(tl * 37))) + 0.8 * Math.exp(-(tl - t0) * 6); const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5), X = Math.round(px + 10), Y = Math.round(py - 33);
  ((e.j as any)?.lucesCine as any[] | undefined)?.push({ id: 'farolPorton', x: o.cx + 0.9, y: o.cy + 0.3, z: 26, r: 190, c: [255, 176, 96], k: 1.05 * k, sinSombra: false }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 0, X, Y, 30); g.addColorStop(0, `rgba(255,196,110,${0.5 * k})`); g.addColorStop(1, 'rgba(255,150,70,0)'); ctx.fillStyle = g; ctx.fillRect(X - 30, Y - 30, 60, 60); ctx.restore();
}
export const PELI_ACTO4 = peli('acto4', 4, tomas);
void nievePiso; void despejarPies; void polvoEn; void ondaAire; void fogonazo; void h1;
