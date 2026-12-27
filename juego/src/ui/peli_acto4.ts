// El cierre del acto 4, «La casa está casi lista», rehecho con los cuadros vivos (24 dic 2026; el de antes, ui/cine_acto4.ts con `__pelisViejas`). Unos 88 s, 94 si Vigdis se entregó:
//  trono     el golpe final: Hjaldur retrocede y cae sentado en su trono, el hielo le sube y levanta la cara
//  escarcha  una sola toma: respira tres veces, cada vez menos. La cuarta no sale. Se le caen los párpados y la escarcha le crece encima
//  calor     (solo si Vigdis se entregó) una luz tibia que no era de él le sale del pecho, le alumbra la cara y se va
//  rompe     (solo en 3D) ya es de hielo: se raja desde el pecho, estalla, el pedazo de Brasa se va por el techo roto y la corona queda girando en el piso
//  sellos    los primeros monjes y los cinco pedazos: cuatro fuegos se apagan, uno por uno, y con cada uno se va quien lo cuidaba. Queda uno, y late
//  casa      la ventisca se junta y es Vesperio. Abre los ojos para mirar arriba, y lo que ve le pone la cara roja
//  fortin    la casa de Vigdis en la nieve: cruza con su vela, prende el farol y vuelve adentro. O su casa sepultada y su túmulo: el calor que le robaron
//            llega volando, prende el farol al pasar, se le mete a la tierra y la nieve de encima se deshiela
//  herida    la brasa cae en la boca del volcán, el fuego sube hasta la raja del cielo y la enciende
//  boca      desde el pie del volcán: la raja se rasga, los labios de nube se separan con sus hilos y por la garganta sube el grito (en 3D; sin 3D el cielo se abre en la misma pintura)
//  marca     el héroe a oscuras: la Marca ya no duele, late
//  llama     algo sin cuerpo: dos ojos y un aro de fuego que laten igual
//  titulo    la Herida bajo esa luz, y el acto que empieza
import { ctx, W, H } from '../nucleo/lienzo';
import { aPant, olvidarCubetas } from '../render/escena';
import { objetoMeta, imgDe } from '../motor/assets';
import { decisionDe } from '../juego/historia';
import { CINE_ACTO4 } from './cine_acto4';
import { linea, VIOLETA } from './cine_kit';
import { tomaCuadro, tomaMarca, tituloEncima, peli, sua, lub, golpe, mez } from './pelis_kit';
import { conCuadros, dibujarCuadro, suben, chispas, nieve, motas, arena, cuervos, resplandor, claves, type ClaveCam, type V2, type V3, type Vida } from './cuadro_vivo';
import { humito, copos, rajas, ruta, bruma, traga, relampago } from './pelis_efectos';
import { tomaForja, va } from './escenas3d/toma';
import { FORTIN3, TUMBA3 } from './escenas3d/a4_vigdis';
import { TRONO3, ROMPE3, GOLPE, SIENTA, C2, C3, PARTE, CAIDA } from './escenas3d/a4_trono';
import { BOCA3, ENTREGA, GRITA, CADA, RAYO } from './escenas3d/a4_boca';
import type { DatosHeroe } from '../juego/heroe';
import type { Zona } from '../mundo/zona';
import type { EstadoToma, Texto, Toma } from './director';

const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(4, n, t0, t1, o), FUEGO: V3 = [1, 0.50, 0.17], FRIO: V3 = [0.52, 0.78, 1], ORO: V3 = [1, 0.70, 0.34], SANGRE: V3 = [1, 0.27, 0.12];
const vieja = (id: string) => CINE_ACTO4.tomas.find((t) => t.id === id)!, TRONO = vieja('trono'), FORTIN = vieja('fortin'), TUMBA = vieja('tumba'), entregada = (e: EstadoToma) => decisionDe(e.heroe, 'vigdis') === 'sacrificar';
/** La raja del cielo sobre la Herida: de dónde a dónde va y por dónde pasa su medio (doce puntos parejos). */
const RAJA = { x0: 110, x1: 820, m: [169, 182, 178, 202, 222, 238, 234, 255, 296, 306, 305, 299] }, medio = (x: number) => { const f = Math.min(10.999, Math.max(0, (x - RAJA.x0) / (RAJA.x1 - RAJA.x0) * 11)), i = Math.floor(f); return mez(RAJA.m[i], RAJA.m[i + 1], f - i); };
/** Cuánto del alto del cuadro se ve con la cámara en 1 (en el teléfono, menos). */
const visto = () => 790 * H / W;
/** El patio de Vigdis se arma en el medio del Fortín, en la copia de la zona que usa la película (el mapa del juego no se toca). */
const anclaPatio = (z: Zona): [number, number] => [Math.round(z.W / 2), Math.round(z.H / 2)];
const PIEZAS_PATIO = ['nie2_cabana|luz', 'nie2_cabana|sepultada', 'nie2_empalizada|recta', 'nie2_empalizada|recta_y', 'nie2_pino|gigante', 'nie2_pino|alto', 'nie2_pino|mediano', 'nie2_pino|joven', 'nie2_lena|cubierta', 'nie2_trineo|lena', 'nie2_tumulo|nevado', 'min_linterna|apagada', 'min_linterna|poste'];
/** Se ve la casa entera, y cuando prende la llama el cuadro se mete de golpe. */
const camPatio = (t: number): Toma['cam'] => [{ t: 0, x: -0.6, y: 0.2, alt: 58, zoom: 2, fy: 0.5 }, { t, x: 0, y: 0, alt: 54, c: 'suave' }, { t: t + 0.01, x: 0.9, y: 0.2, alt: 34, zoom: 3, fy: 0.5 }, { t: 7.4, x: 0.4, y: 0.4, alt: 38, c: 'suave' }];
const LUNA = { id: 'luna', color: [120, 150, 225] as [number, number, number], claves: [{ t: 0, x: -6, y: -3, z: 420, r: 760, k: 0.44 }] };
/** El calor de Vigdis: cuándo le pasa al farol por al lado, cuándo se mete en el túmulo y dónde está. */
const CALOR = { farol: 1.75, entra: 2.8, x: 2.8, y: 0.35 };
/** Los cuatro fuegos que se apagan (dónde, su tamaño y a qué segundo) y el que queda. */
const SELLOS: [number, number, number, number][] = [[315, 335, 58, 1.7], [690, 335, 58, 2.9], [308, 412, 74, 3.9], [704, 412, 74, 4.7]], ULTIMO: V2 = [508, 450];

/**
 * El héroe a oscuras. Hay cuatro clases cuya pintura es del otro cuerpo y no se le puede ver el pecho (ella berserker, él cazador, ella druida, ella monje): entonces va la Marca sola, de muy cerca y sin
 * más luz que la suya. No se sabe de quién es ese cuero, y late igual (antes salía el héroe grande de la vigilia: un muñeco de pixel entre los óleos, y sin ropa si era de pieles).
 */
const MARCA = tomaMarca('marca', 7.0, 'crece', { textos: [L(7, 1.3, 6.4)], sonidos: [{ t: 0, id: 'dron_marca', cine: true }, ...[0.4, 1.35, 2.2, 2.95, 3.65, 4.3, 4.9, 5.45, 5.95, 6.4].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.9 + i * 0.05 }))] });
const ajeno = (d: DatosHeroe) => { const g = (d as any).aspecto?.genero as 'h' | 'm' | undefined; return !!g && (g === 'm') !== /arcanista|cazadora|alquimista/.test(d.clase) && /berserker|cazadora|druida|monje/.test(d.clase) && conCuadros(); };
const pechoSolo: Vida = (k, t, dur) => {
  const mx = 479, my = 604, u = t / dur, la = lub((t - 0.4) * (1 + u * 0.9)), f = 0.75 + 0.75 * u;
  k.camara([[0, mx + 8, my + 8, 2.15, -1.1], [dur, mx - 4, my - 2, 2.75, 0.6]]); k.px = mez(-10, 10, u); k.py = 4 - 8 * u; k.piv = 0.6; k.foco = 0.62; k.desenfoque = 4; k.amb = [0.020, 0.023, 0.032]; k.arde = 0; k.titila = 0.2; k.muerto = [0.030, 0.034, 0.044]; k.arco = [1, 0.1, -1.05, 0.05, 0.26];
  k.fuente(mx, my, 62, f * (0.6 + 1.7 * la)); k.luz(mx, my, 210, 105, [1, 0.27, 0.09], f * (0.30 + 0.95 * la) * 2.1, true); k.luz(mx - 380, my - 420, 420, 420, [0.42, 0.55, 0.95], 0.16); k.pedazo(mx, my + 60, 330, 360, { e: 0.012 * Math.sin(t * 1.5), dy: -1.6 * Math.sin(t * 1.5) });
  suben(k, mx, my, 26, 60, 220, { a: 0.5 + u, b: 0.7 }); k.flash = la * f * (0.08 + 0.18 * u); k.flashC = [1, 0.27, 0.09]; k.brillo = 0.9; k.vineta = 0.88; k.contraste = 0.16; k.filo = 0.3;
};

/** La brasa cae en el volcán, el fuego sube y la raja del cielo se enciende. `corta`: se queda quieta donde la toma 3D (escenas3d/a4_boca.ts) la agarra y la abre; si no, se abre en la pintura. */
const CORTA = 6.7, HERIDA = (corta: boolean): Vida => (k, t) => {
    const dur = 13.4;
    const CAE = 2.5, AR = 3.3, AB = 5.6, b = ruta([[0, -50, 664, 0.8], [0.9, 236, 574, 0.95], [1.8, 520, 462, 0.8], [CAE, 648, 506, 0.45]], t), vb = t < CAE ? sua(0, 0.25, t) : 0, er = golpe(t, CAE, 1.5) * (t > CAE ? 1 : 0), col = sua(CAE, CAE + 0.6, t), ig = sua(AR, AR + 1.9, t) * 1.15, vh = visto();
    // el cielo tiembla antes de abrirse, se abre de golpe, y nunca termina de cerrarse
    const ab = claves([[AB, 0], [AB + 0.4, 0.12], [AB + 0.9, 0.07], [AB + 2.4, 0.86], [AB + 3.3, 0.74], [AB + 5.2, 0.96], [dur, 1.0]], t), gr = sua(AB + 1.1, AB + 2.6, t), tie = 0.5 + 0.5 * Math.sin(t * 13) * Math.sin(t * 7.3);
    k.camara([[0, 390, 712, 1.36, -0.8], [CAE, 590, 562, 1.32, 0.2], [AB - 0.6, 540, 306, 1.24, 0.3], ...(corta ? [[CORTA, ENTREGA.x, ENTREGA.y, ENTREGA.z, 0] as ClaveCam] : [[AB + 2.6, 480, 74 + vh * 0.5 / 1.10, 1.10, 0], [dur, 500, 70 + vh * 0.5, 1.0, 0]] as ClaveCam[])]); k.px = claves([[0, 12], [6, -4], [dur, 6]], t); k.py = claves([[0, -6], [6, 5], [dur, 0]], t); k.dol = claves([[0, 0.03], [dur, 0]], t); k.piv = 0.05; k.foco = claves([[0, 0.3], [2.4, 0.12], [4, 0.03]], t); k.desenfoque = claves([[0, 4], [5, 1.5]], t);
    k.mas.boca = { ...RAJA, h: 98 * ab, b: 190, arriba: 1.05, dientes: 0.44, fuego: 0.6 + 0.4 * gr, hondo: 0.10, grito: gr * (0.7 + 0.3 * tie) };
    // la raja está muerta hasta que le llega el fuego: se enciende desde donde sube la columna hacia las puntas
    k.arco = [1, 0.05, -1.02, 0.05, 0.26]; k.arde = 0.82; k.muerto = [0.10, 0.085, 0.080]; k.mas.tope = -0.14; k.halo = 0.16; k.titila = 0.7; for (let i = 0; i < 12; i++) { const x = RAJA.x0 + (RAJA.x1 - RAJA.x0) * (i / 11), l = Math.abs(x - 648) / 540; k.fuente(x, medio(x) + (i > 7 ? 6 : 0), 74, sua(l - 0.05, l + 0.12, ig) * (0.95 + 0.15 * Math.sin(t * 5 + i))); }
    if (vb > 0) k.cometa = { x: b.x, y: b.y, dx: b.dx, dy: b.dy, k: vb, s: b.s, largo: 170 }; k.luz(vb > 0 ? b.x : 650, vb > 0 ? b.y + 20 : 470 - 60 * col, 130, vb > 0 ? 190 : 260, FUEGO, vb > 0 ? 1.1 * vb : 2.0 * er + 0.45 * col, true); k.bola(CAE, 646, 496, 62, { b: 0.10, dura: 2.6, sube: 60 }).bola(CAE + 0.10, 662, 470, 48, { b: 0.10, dura: 2.4, sube: 150, sem: 3 }).bola(CAE + 0.24, 634, 440, 40, { b: 0.10, dura: 2.6, sube: 200, sem: 7 }); chispas(k, CAE + 0.05, 648, 500, 120, 420, { b: 0.1, abre: 0.7, cae: 330, dura: 2.4, g: 1.3 });
    k.amb = [0.88, 0.83, 0.82]; k.luz(470, 236, 110, 330, SANGRE, 0.95 * ab * (0.8 + 0.2 * tie)); k.luz(480, 420, 460, 900, SANGRE, 0.26 * ab);
    chispas(k, CAE, 648, 506, 90, 260, { b: 0.1, abre: 1.4, cae: 170 }); suben(k, 648, 500, 46 * col, 44, 290, { a: 0.9, b: 0.08, g: 1.0 }); traga(k, 500, 246, 110, { y0: 900, ancho: 1100, a: sua(AB + 0.6, AB + 2.4, t), piedra: 0.6 }); const RA: [number, number, number, number][] = [[AR + 0.1, 640, 650, 500], [AB + 0.3, 420, 300, 690], [AB + 1.6, 620, 860, 640], [AB + 3.1, 300, 90, 700], [AB + 4.6, 540, 640, 505], [AB + 6.2, 700, 940, 660]]; for (const [q, x0, x1, y1] of RA) relampago(k, q, [x0, medio(x0)], [x1, y1], { b: 0.05, g: 1.7 });
    let lu = 0; for (const [q] of RA) lu += golpe(t, q, 7) * (t > q ? 1 : 0); k.flash = 0.10 * lu + 0.22 * er * er; k.flashC = [1, 0.62, 0.46]; k.sacude = 5 * er + 1.4 * gr * tie + 2 * lu; k.nube = [mez(16, 40, gr), mez(-4, -18, gr)]; k.anNube = mez(26, 46, gr); k.viento = 1.4 + 2.2 * gr; k.agua = 5;
    k.niebla = [[0.075, 0.040, 0.034], 0.22]; k.nieblaDe = [0.74, 0.98, 0.03]; motas(k, 500, 600, 520, 420, 80, [1, 0.45, 0.20], { a: 0.6, b: 0.4, sube: 40 }); cuervos(k, AB + 0.2, 300, 560, 80, -40, 12, { b: 0.15, g: 0.5, abre: 90, sem: 9 }); k.brillo = 0.55; k.vineta = 0.72; k.contraste = 0.20;
  }, SUENA = [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.6 }, { t: 0.1, id: 'brasa_vuela', cine: true }, { t: 2.45, id: 'explosion', vol: 0.8 }, { t: 2.5, id: 'golpe', cine: true }, { t: 3.4, id: 'trueno', vol: 0.8 }];
const tomas: Toma[] = [
  // (se lo ve entero, que antes el cuadro le cortaba la cabeza, y el corte cae cuando se le doblan las piernas: lo que le pasa después se ve de cerca)
  ...tomaForja(TRONO3, { entra: 0.9, sale: 0, sonidos: [{ t: 0, id: 'dron_frio', cine: true }, { t: 0, id: 'viento_nieve', cine: true, vol: 0.4 }, { t: 0.15, id: 'jefe_aliento', vol: 0.24, tono: 0.9 }, { t: GOLPE - 0.16, id: 'fuego_lanzar', vol: 0.6 }, { t: GOLPE, id: 'golpe_metal' }, { t: GOLPE, id: 'golpe', cine: true }, { t: GOLPE + 0.06, id: 'grunido', vol: 0.9, tono: 0.72 }, { t: SIENTA, id: 'golpe', cine: true, tono: 0.7 }, { t: SIENTA + 0.02, id: 'sub', cine: true }, { t: SIENTA + 0.05, id: 'hielo_cruje', cine: true }, { t: SIENTA + 0.35, id: 'coro_muerte', cine: true, tono: 0.89, vol: 0.9 },
    { t: C2 + 0.05, id: 'jefe_hielo_forma', vol: 0.5 }, { t: C2 + 0.55, id: 'hielo_cruje', cine: true, vol: 0.6, tono: 1.1 }, { t: C2 + 0.95, id: 'jefe_hielo_forma', vol: 0.36, tono: 0.9 }, { t: C3 + 0.1, id: 'latido', cine: true, vol: 0.8 }, { t: 6.1, id: 'jefe_aliento', vol: 0.34 }, { t: 6.9, id: 'latido', cine: true, vol: 0.7 }] },
  { ...TRONO, dur: 5.0, textos: [], sale: 0.3, temblores: [[3.3, 0.35, 3]], sonidos: TRONO.sonidos!.filter((q) => q.t < 4), focos: [{ de: 'rey', z: 108, r: 235 }, { de: 'heroe', z: 34, r: 120, k: 0.85 }],
    cam: [{ t: 0, x: 3.0, y: 1.4, alt: 104, zoom: 2, fy: 0.5 }, { t: 3.05, x: 2.0, y: 0.5, alt: 102, c: 'suave' }, { t: 3.06, x: 0.8, y: -0.4, alt: 112, zoom: 3, fy: 0.5 }, { t: 5, x: 0.6, y: -0.4, alt: 98, c: 'suave' }],
    actores: TRONO.actores!.map((a) => a.id === 'rey' ? { ...a, claves: [{ t: 0, x: 0, y: 0, mira: [3, -0.6], acc: 'herido', dur: 1.5, ritmo: 0.5, bucle: true }, { t: 3.36, acc: 'morir', ritmo: 0.32 }] } : a) as Toma['actores'], mundo: undefined, paso: (e, tl) => TRONO.paso?.(e, Math.min(tl, 5.5), 0) }),
  tomaCuadro('escarcha', 'j4', 11.6, (k, t, dur) => {
    // los tres alientos (cuándo sale cada uno, qué tan lejos llega, cuánto se ve) y el que no
    const A: [number, number, number, number][] = [[0.7, 300, 0.78, 2.3], [2.5, 215, 0.56, 1.8], [4.1, 120, 0.42, 0.9]], fr = sua(5.4, 9.7, t), ci = claves([[0, 0.08], [2.2, 0.16], [3.8, 0.34], [5.0, 0.40], [5.9, 0.60], [7.0, 1]], t), viva = 1 - sua(4.8, 6.9, t);
    k.camara([[0, 502, 336, 2.40, -0.8], [5.0, 494, 326, 2.16, -0.2], [7.2, 482, 330, 1.80, 0], [10.4, 446, 298, 1.08, 0.3], [dur, 442, 292, 1.02, 0.4]]); k.px = claves([[0, -12], [6, 8], [dur, 14]], t); k.py = claves([[0, 5], [dur, -6]], t); k.dol = claves([[0, 0.03], [dur, 0]], t); k.piv = 0.30; k.foco = 0.36; k.desenfoque = claves([[0, 8], [8, 6], [dur, 2]], t);
    k.mas.ojo(468, 301, 18, 6.5, ci, { g: 0.16, m: 0.4, b: 1.6 }); k.mas.ojo(538, 323.5, 11, 5.5, ci, { g: 0.08, m: 0.4, b: 1.6 }); k.arco = [-1.10, 0.10, 1.0, 0.16, 0.46]; k.arde = mez(0.10, 0.72, viva); k.muerto = [0.13, 0.165, 0.21]; k.halo = 0.35; k.titila = 0.25;
    const mi = (1 - ci) * viva * (1 + 0.10 * Math.sin(t * 5)); k.fuente(470, 301, 9, mi * 2.2); k.fuente(538, 323.5, 7, mi * 2.4); if (mi > 0.04) { resplandor(k, 470, 301, 14, FRIO, 0.28 * mi, 0.36); resplandor(k, 538, 323.5, 10, FRIO, 0.22 * mi, 0.36); }
    // el pecho se llena antes de cada aliento, cada vez menos
    let pe = 0; for (const [b, l, , d] of A) { const so = t - b; pe += (sua(b - 0.9, b, t) - sua(b, b + d * 0.6, t)) * l / 300; if (so > 0 && so < d * 1.5) k.mas.vaho = { x: 514, y: 388, a: 0.44, l, an: 60 + l * 0.2, k: A[A.length - 1][0] === b ? 0.46 * (1 - sua(0.55, 0.95, so)) : (l / 300) * 0.82 * (1 - sua(d * 0.7, d * 1.45, so)), b: 0.42, c: [0.56, 0.74, 0.94], de: sua(d * 0.45, d * 1.4, so) * 1.1 - 0.25, hasta: 0.16 + 1.2 * sua(0, d * 0.75, so) }; }
    k.pedazo(420, 700, 420, 420, { e: 0.020 * pe }); k.pedazo(500, 400, 70, 60, { dy: 5 * Math.min(1, pe) * (1 - fr) }); const ca = sua(6.6, 8.8, t); k.pedazo(478, 330, 210, 260, { g: 0.055 * ca, dy: 13 * ca, gx: 440, gy: 560 });
    k.mas.escarcha = { x: 490, y: 318, r: mez(560, -190, fr), an: 210, k: 1, brillo: 1, densa: 0.86 }; const a = mez(0.94, 0.88, fr); k.amb = [a * 0.94, a, a * 1.08]; k.luz(170, 60, 420, 520, [0.55, 0.75, 1], 0.75, true); k.luz(900, 500, 380, 520, [0.35, 0.50, 0.85], 0.35); k.viento = 0.6 * (1 - fr);
    nieve(k, 60, { vx: -14, vy: 24, a: 0.8, g: 0.8 }); copos(k, 6, { vx: -40, vy: 40, a: 0.6 }); motas(k, 440, 420, 380, 260, 30, [0.7, 0.86, 1], { a: 0.4 * fr, b: 0.4, sube: -8 }); k.niebla = [[0.075, 0.10, 0.14], 0.4]; k.sat = mez(1, 0.80, fr); k.vineta = 0.70; k.contraste = 0.18; k.filo = 0.42;
  }, { corte: { como: 'funde', t: 0.8 }, sale: 0, textos: [L(0, 6.6, 11.1)],
    sonidos: [{ t: 0, id: 'dron_frio', cine: true, vol: 0.8 }, { t: 0.6, id: 'jefe_aliento', vol: 0.34 }, { t: 1.4, id: 'latido', cine: true, vol: 0.8 }, { t: 2.45, id: 'jefe_aliento', vol: 0.22, tono: 0.94 }, { t: 3.2, id: 'latido', cine: true, vol: 0.6 }, { t: 4.05, id: 'jefe_aliento', vol: 0.12, tono: 0.88 }, { t: 5.0, id: 'latido', cine: true, vol: 0.4 }, { t: 5.9, id: 'hielo_cruje', cine: true, vol: 0.7 }, { t: 6.6, id: 'coro_muerte', cine: true, vol: 0.7, tono: 0.89 }, { t: 7.6, id: 'jefe_hielo_forma', vol: 0.3 }, { t: 9.0, id: 'hielo_cruje', cine: true, vol: 0.5, tono: 0.9 }] }),
  tomaCuadro('calor', 'j4', 6.4, (k, t, dur) => {
    const p = ruta([[0.3, 432, 640, 0.4], [1.7, 446, 540, 0.7], [3.3, 560, 392, 0.95], [4.7, 650, 300, 0.95], [6.4, 1010, 200, 1.3]], t), va = sua(0.3, 1.5, t), la = 0.88 + 0.12 * Math.sin(t * 2.4);
    k.camara([[0, 440, 380, 1.10, 0.4], [2.8, 480, 392, 1.44, 0], [dur, 560, 350, 1.30, -0.3]]); k.px = claves([[0, 12], [dur, -10]], t); k.py = claves([[0, -5], [dur, 4]], t); k.piv = 0.30; k.foco = 0.36; k.desenfoque = 4;
    k.mas.ojo(468, 301, 18, 6.5, 1, { g: 0.16, m: 0.4, b: 1.6 }); k.mas.ojo(538, 323.5, 11, 5.5, 1, { g: 0.08, m: 0.4, b: 1.6 }); k.pedazo(478, 330, 210, 260, { g: 0.055, dy: 13, gx: 440, gy: 560 }); k.arco = [-1.10, 0.10, 1.0, 0.16, 0.46]; k.arde = 0.08; k.muerto = [0.13, 0.165, 0.21]; k.halo = 0.3;
    // por donde pasa, la escarcha se abre
    k.mas.escarcha = { x: p.x, y: p.y, r: mez(-190, 70 * la, va), an: 190, k: 0.92, brillo: 0.9, densa: 0.55 }; k.amb = [0.50, 0.55, 0.62]; k.luz(p.x, p.y - 10, 130, 330, ORO, 2.3 * va * la, true); k.luz(p.x, p.y, 300, 620, ORO, 0.55 * va); k.luz(170, 60, 420, 520, [0.55, 0.75, 1], 0.5);
    resplandor(k, p.x, p.y, 120 * p.s, ORO, 0.30 * va * la, 0.5); resplandor(k, p.x, p.y, 36 * p.s, [1.1, 0.82, 0.48], 0.60 * va * la, 0.5); resplandor(k, p.x, p.y, 10 * p.s, [1.3, 1.12, 0.86], 0.95 * va, 0.5); motas(k, p.x, p.y, 90, 80, 46, [1, 0.80, 0.46], { a: 0.8 * va, b: 0.5, sube: 12 }); suben(k, p.x, p.y, 10, 60, 130, { a: 0.4 * va, b: 0.5, g: 0.6, tinte: [1, 1.15, 1.4] });
    nieve(k, 50, { vx: -14, vy: 24, a: 0.7, g: 0.8 }); k.niebla = [[0.075, 0.095, 0.125], 0.35]; k.sat = 0.92; k.vineta = 0.74; k.contraste = 0.18; k.filo = 0.42;
  }, { corte: { como: 'funde', t: 0.9 }, sale: 0, omitir: (e) => !entregada(e), textos: [L(1, 1.5, 5.9)], sonidos: [{ t: 0.3, id: 'nana', cine: true }, { t: 0.4, id: 'brasa_nace', cine: true, vol: 0.4, tono: 1.4 }] }),
  // el pedazo se suelta recién cuando él se rompe (la pintura de antes lo deja entero y cubierto). Sin tarjeta que pueda, se pasa directo a los sellos
  ...tomaForja(ROMPE3, { corte: { como: 'funde', t: 0.5 }, sale: 0, omitir: () => !va(ROMPE3), sonidos: [{ t: 0, id: 'dron_frio', cine: true, vol: 0.5 }, { t: 0.33, id: 'hielo_cruje', cine: true, vol: 0.6, tono: 1.15 }, { t: 0.75, id: 'hielo_cruje', cine: true, vol: 0.8 }, { t: 1.0, id: 'brasa_nace', cine: true, vol: 0.8 }, { t: PARTE, id: 'explosion', vol: 0.8 }, { t: PARTE, id: 'golpe', cine: true }, { t: PARTE + 0.02, id: 'jefe_quiebre', vol: 0.9 }, { t: PARTE + 0.05, id: 'sub', cine: true },
    ...[0.42, 0.80, 1.12, 1.40, 1.63, 1.82, 1.97, 2.09, 2.18, 2.25].map((t, i) => ({ t: CAIDA + t, id: 'golpe_metal', vol: 0.42 - i * 0.034, tono: 1.55 + 0.03 * (i % 3) })), { t: 3.55, id: 'brasa_vuela', cine: true, vol: 0.7 }] }),
  tomaCuadro('sellos', 'l2', 9.4, (k, t, dur) => {
    k.camara([[0, 500, 264, 1.12, 0.5], [4.7, 505, 338, 1.30, 0], [dur, 508, 424, 2.30, -0.6]]); k.px = claves([[0, 12], [5, -5], [dur, -10]], t); k.py = claves([[0, 4], [dur, -5]], t); k.dol = claves([[0, 0], [dur, 0.05]], t); k.piv = 0.5; k.foco = claves([[0, 0.45], [5, 0.6], [dur, 0.62]], t); k.desenfoque = claves([[0, 2], [dur, 6]], t);
    k.arco = [1, 0, -0.98, 0.05, 0.24]; k.halo = 0.55; k.titila = 0.9; k.muerto = [0.055, 0.058, 0.070]; k.mas.tope = -0.16; k.arde = 0.62 * (1 - sua(1.6, 4.9, t)); let vivos = 0, seco = 0;
    SELLOS.forEach(([x, y, r, q], i) => { const v = t < q ? 1.0 + 0.10 * Math.sin(t * 8 + i * 2) - 0.45 * sua(q - 0.9, q - 0.12, t) + 1.0 * Math.exp(-(((t - q + 0.08) / 0.06) ** 2)) : 0; vivos += v / 4; seco += golpe(t, q, 5) * (t > q ? 1 : 0); k.fuente(x, y, r, v); k.fuente(x, y - 26, r * 0.7, v); if (v > 0.02) k.luz(x + (x < 500 ? -30 : 30), y - 60, 90, 210, FUEGO, 1.35 * v, i > 1); humito(k, q, x, y - 14, { alto: 150, r: 8, a: 0.34, b: 0.5, viento: x < 500 ? 16 : -16, dura: 4.6 }); chispas(k, q, x, y - 6, 20, 70, { b: 0.5, abre: 1.2, cae: 120, g: 0.7 }); rajas(k, q, x, y + 6, 7, 90, { b: 0.5, c: [0.02, 0.014, 0.012], g: 1.6, a: 0.85, sem: 20 + i * 37 }); });
    for (const [x, y, q] of [[18, 276, 3.9], [40, 278, 3.9], [958, 262, 4.7]]) k.fuente(x, y, 13, t < q ? 0.9 + 0.08 * Math.sin(t * 9 + x) : 0);
    // el que queda: late
    const la = lub(t - 5.4), u = sua(4.7, 5.6, t), c = 0.92 + 0.08 * Math.sin(t * 7) + u * (0.10 + 0.75 * la); k.fuente(ULTIMO[0], ULTIMO[1] + 4, 76, c); k.fuente(ULTIMO[0], ULTIMO[1] - 26, 34, c); k.fuente(500, 366, 44, 0.12 * c); k.luz(ULTIMO[0], ULTIMO[1] + 26, 110, 230 + 60 * u * la, FUEGO, 1.25 * c, true); suben(k, ULTIMO[0], ULTIMO[1] - 10, 22, 60, 230, { a: 0.55 + 0.45 * u, b: 0.6, g: 0.9 }); resplandor(k, ULTIMO[0], ULTIMO[1] - 14, 130, FUEGO, 0.16 * u * la, 0.6);
    const a = mez(0.14, 0.44, vivos); k.amb = [a * 0.86, a * 0.94, a * 1.12]; k.sacude = 1.8 * seco; k.nube = [6, -14]; k.niebla = [[0.030, 0.028, 0.032], 0.35]; motas(k, 500, 330, 420, 200, 40, [1, 0.62, 0.30], { a: 0.4 * vivos, b: 0.5, sube: 16 }); k.vineta = 0.80; k.contraste = 0.18; k.filo = 0.3;
  }, { corte: { como: 'funde', t: 1.0 }, sale: 0.7, textos: [L(2, 5.0, 9.0)], sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.6 }, ...SELLOS.flatMap(([, , , q], i) => [{ t: q - 0.05, id: 'campana', cine: true, vol: 0.62, tono: 1.0 - i * 0.07 }, { t: q, id: 'jefe_apaga', vol: 0.5, tono: 1 - i * 0.05 }]), ...[5.4, 6.5, 7.6, 8.7].map((q) => ({ t: q, id: 'latido', cine: true, vol: 1 }))] }),
  tomaCuadro('casa', 'v', 7.8, (k, t, dur) => {
    // no llega caminando: la nieve que pasa se junta y es él
    const va = 1 - sua(0.1, 2.7, t), ve = 1 - va, ro = sua(4.2, 6.0, t);
    const tel = Math.max(0, 1 - visto() / 444); // (en el teléfono se ve menos alto: un poco más arriba, que la mano quedaba sin dedos)
    k.camara([[0, 560, 236 - 100 * tel, 1.16, -1.1], [2.8, 476, 206 - 150 * tel, 1.44, -0.2], [dur, 418, 170 - 140 * tel, 2.04, 0.5]]); k.px = claves([[0, -16], [dur, 11]], t); k.py = claves([[0, 5], [dur, -4]], t); k.piv = 0.4; k.foco = 0.5; k.desenfoque = 6;
    k.deshace = mez(-0.42, 1.25, va); k.deshaceDe = [650, 300, -0.95, -0.30]; k.deshaceV = [1.0, -0.30]; k.deshaceC = [0.66, 0.76, 0.90]; k.deshaceHondo = 0.12;
    k.mas.ojo(385.2, 126.2, 6.6, 3.5, claves([[0, 1], [3.9, 1], [4.7, 0.05]], t) + 0.9 * Math.exp(-(((t - 6.6) / 0.08) ** 2)), { g: 0.06, m: 0.82, b: 0.9 }); const bo = claves([[0, 0.8], [3.0, 0.8], [3.2, 0.1], [3.45, 0.5], [3.7, 0.2], [4.0, 0.8], [4.35, 0.75], [4.55, 0.1], [4.8, 0.55], [5.0, 0.15], [5.25, 0.6], [5.45, 0.2], [5.75, 0.55], [5.95, 0.2], [6.4, 0.85]], t); k.pedazo(409, 159, 31, 22, { dy: -12.5 * bo, dx: -1.5 * bo });
    k.pedazo(575, 130, 130, 150, { g: -0.09 * sua(2.4, 6.8, t), gx: 470, gy: 205 }); k.pedazo(366, 150, 135, 150, { g: -0.05 * sua(3.6, 5.6, t) - 0.010 * Math.sin(t * 0.8), gx: 366, gy: 222 }); if (ro > 0.05) resplandor(k, 387, 126, 5, [1, 0.42, 0.16], 0.55 * ro, 0.5);
    k.arco = [1, 0, -0.98, 0.05, 0.22]; k.arde = 0.12; k.muerto = [0.085, 0.10, 0.14]; const a = 0.86; k.amb = [a * 0.82, a * 0.93, a * 1.14]; k.luz(300, -70, 320, 420, [0.60, 0.78, 1], 1.30); k.luz(900, -60, 330, 640, SANGRE, 3.2 * ro * (0.85 + 0.15 * Math.sin(t * 3.1)), true); k.luz(620, 360, 260, 360, [0.42, 0.56, 0.86], 0.4);
    k.nube = [-46, 10]; k.anNube = 34; k.viento = 2.6; k.niebla = [[mez(0.13, 0.19, ro), 0.155, mez(0.20, 0.175, ro)], 0.46]; k.nieblaDe = [0.60, 0.98, 0.04]; nieve(k, 170, { vx: -120, vy: 46, a: 1.0, g: 0.9, vaiven: 12 }); arena(k, 90, [0.72, 0.82, 0.96], { v: -430, a: 0.65 * (0.4 + 0.6 * va), y: [0.05, 1] }); copos(k, 10, { vx: -260, vy: 110, a: 0.9 }); k.sat = 0.86; k.vineta = 0.74; k.contraste = 0.15; k.filo = 0.45; void ve;
  }, { entra: 0.7, sale: 0, textos: [L(3, 3.2, 7.0, { tono: VIOLETA })], sonidos: [{ t: 0, id: 'viento_nieve', cine: true }, { t: 0.6, id: 'coro_vesperio', cine: true, tono: 1.06, vol: 0.9 }] }),
  // Vigdis viva: cruza la nieve con su vela, prende el farol de la entrada y vuelve a la casa. La brasa pasa por encima, muy alto: solo se ve su luz, y la llama tiembla y se queda
  ...tomaForja(FORTIN3, { corte: { como: 'funde', t: 1.0 }, sale: 0.7, omitir: FORTIN.omitir, textos: [L(4, 3.7, 8.2)], sonidos: [{ t: 0, id: 'nana', cine: true }, { t: 0, id: 'viento_nieve', cine: true, vol: 0.45 }, { t: 0.7, id: 'puerta', vol: 0.20, tono: 0.8 }, { t: 4.05, id: 'brasa_nace', cine: true, vol: 0.35, tono: 1.5 }, { t: 6.1, id: 'brasa_vuela', cine: true, vol: 0.38 }, { t: 8.3, id: 'puerta', vol: 0.24, tono: 0.7 }] }, { ...FORTIN, dur: 7.4, corte: { como: 'funde', t: 1.0 }, ancla: anclaPatio, textos: [L(4, 3.0, 7.0)], objetos: PIEZAS_PATIO, oscuridad: 0.9, hundir: 0.42, brasa: undefined, cam: camPatio(2.42),
    actores: [{ id: 'vigdis', tipo: 'sprite', sprite: 'cine_vigdis', claves: [{ t: 0, x: -1.6, y: 3.15 }, { t: 2.2, x: 2.55, y: 0.95, c: 'sale' }, { t: 2.22, acc: 'lanzar', dur: 1.3, mira: [3.4, 0.1] }, { t: 3.6, acc: 'quieto', mira: [3.4, 0.1] }, { t: 4.9, x: 2.55, y: 0.95 }, { t: 6.3, x: 0.5, y: 2.5, c: 'entra' }, { t: 7.5, x: -1.3, y: 3.0, c: 'lineal' }] }],
    luces: [LUNA, { id: 'brasa_alta', color: [255, 72, 34], claves: [{ t: 0, x: -14, y: 6, z: 190, r: 380, k: 0 }, { t: 4.2, x: -14, y: 6, k: 0 }, { t: 5.3, x: 0, y: 1, k: 0.85, c: 'suave' }, { t: 6.5, x: 13, y: -4, k: 0, c: 'suave' }] }],
    focos: [{ de: [0.4, 0.4], z: 40, r: 260, k: 0.55 }, { de: 'vigdis', z: 30, r: 90, k: 0.6 }], sonidos: [{ t: 0, id: 'nana', cine: true }, { t: 0, id: 'viento_nieve', cine: true, vol: 0.45 }, { t: 2.7, id: 'brasa_nace', cine: true, vol: 0.35, tono: 1.5 }, { t: 4.5, id: 'brasa_vuela', cine: true, vol: 0.35 }],
    preparar: (e) => { patio(e, true); nieveNoche(e); }, suelo: (e) => ponNieve(e), mundo: (e, tl) => { brilloFarol(e, llamaFarol(tl, 2.75)); copitos(tl); },
    paso: (e, tl) => { luzFarol(e, llamaFarol(tl, 2.75)); const v = e.actores.get('vigdis') as any; if (v) { pisa(e, v.x - e.ax, v.y - e.ay); luzDe(e, { id: 'vela', x: v.x, y: v.y + 0.3, z: 34, r: 84, c: [255, 172, 92], k: 0.5 * (0.9 + 0.1 * Math.sin(tl * 11)) }); } } }),
  // o entregada: su casa quedó sepultada y nadie volvió a pisar. El calor que le robaron llega volando bajo, le prende el farol al pasar, se mete en su túmulo, y la nieve de alrededor se va
  ...tomaForja(TUMBA3, { corte: { como: 'funde', t: 1.0 }, sale: 0.7, omitir: TUMBA.omitir, textos: [L(5, 4.3, 9.0)], sonidos: [{ t: 0, id: 'viento_nieve', cine: true, vol: 0.5 }, { t: 0.4, id: 'brasa_vuela', cine: true, vol: 0.30 }, { t: 0.5, id: 'nana', cine: true, vol: 0.8 }, { t: 2.72, id: 'brasa_nace', cine: true, vol: 0.35, tono: 1.5 }, { t: 5.0, id: 'brasa_nace', cine: true, vol: 0.45, tono: 1.1 }, ...[5.1, 6.3, 7.5].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.7 - i * 0.15, tono: 0.8 }))] }, { ...TUMBA, dur: 7.4, corte: { como: 'funde', t: 1.0 }, ancla: anclaPatio, textos: [L(5, 2.9, 7.0)], objetos: PIEZAS_PATIO, oscuridad: 0.9, hundir: 0.42, brasa: undefined, cam: camPatio(CALOR.farol - 0.12),
    luces: [LUNA], focos: [{ de: [0.8, 0.6], z: 36, r: 270, k: 0.6 }], sonidos: [{ t: 0, id: 'viento_nieve', cine: true, vol: 0.5 }, { t: 0.5, id: 'nana', cine: true, vol: 0.8 }, { t: CALOR.farol, id: 'brasa_nace', cine: true, vol: 0.35, tono: 1.5 }, { t: CALOR.entra, id: 'brasa_nace', cine: true, vol: 0.4, tono: 1.15 }],
    preparar: (e) => { patio(e, false); nieveNoche(e); }, suelo: (e, tl) => { derrite(e, tl, CALOR.x, CALOR.y); ponNieve(e); }, mundo: (e, tl) => { brilloFarol(e, llamaFarol(tl, CALOR.farol)); brilloCalor(e, tl); copitos(tl); },
    paso: (e, tl, dt) => { luzFarol(e, llamaFarol(tl, CALOR.farol)); calorTumba(e, tl, dt); } }),
  // la raja se enciende y, si se puede, la abre el 3D: la misma raja, en el mismo lugar del cuadro, vista desde el pie del volcán. Si no, se abre en la pintura
  tomaCuadro('herida', 'a5b', CORTA, HERIDA(true), { entra: 0.6, sale: 0, omitir: () => !va(BOCA3), sonidos: [...SUENA, { t: 5.9, id: 'trueno', vol: 0.6 }] }),
  ...tomaForja(BOCA3, { corte: { como: 'funde', t: 0.8 }, sale: 0, omitir: () => !va(BOCA3), textos: [L(6, 0.35, 7.1)], sonidos: [{ t: 0, id: 'fondo_pozo', cine: true, vol: 0.5 }, { t: GRITA - 0.12, id: 'herida', cine: true }, { t: GRITA, id: 'trueno', vol: 0.6 }, { t: 2.3, id: 'sin_rostro_grito', vol: 0.5, tono: 0.6 }, { t: RAYO, id: 'trueno', vol: 0.75 }, { t: 4.7, id: 'sin_rostro_grito', vol: 0.45, tono: 0.5 }, { t: 6.5, id: 'trueno', vol: 0.5 }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ t: GRITA + i * CADA, id: 'latido', cine: true, vol: 0.55 + 0.05 * i, tono: 0.62 }))] }),
  tomaCuadro('herida', 'a5b', 13.4, HERIDA(false), { entra: 0.6, sale: 0.7, omitir: () => va(BOCA3), textos: [L(6, 5.6, 12.6)], sonidos: [...SUENA, { t: 5.5, id: 'herida', cine: true }, { t: 5.9, id: 'trueno', vol: 0.6 }, { t: 6.8, id: 'sin_rostro_grito', vol: 0.5, tono: 0.6 }, { t: 8.7, id: 'trueno', vol: 0.6 }, { t: 9.4, id: 'sin_rostro_grito', vol: 0.42, tono: 0.5 }, { t: 11.8, id: 'trueno', vol: 0.5 }] }),
  // (de lo negro de la garganta sale su pecho a oscuras: se funden, sin pasar por negro)
  { ...MARCA, get corte() { return va(BOCA3) ? { como: 'funde' as const, t: 0.8 } : undefined; }, cuadro: (d) => (ajeno(d) ? 'c_cazadora' : 'c_' + d.clase), omitir: (e) => !ajeno(e.heroe) && !!MARCA.omitir?.(e), pantalla: (e, tl, dt) => { if (ajeno(e.heroe)) dibujarCuadro('c_cazadora', tl, MARCA.dur, pechoSolo); else MARCA.pantalla?.(e, tl, dt); } },
  tomaCuadro('llama', 'j5', 8.2, (k, t, dur) => {
    // no se le ve el cuerpo. Laten los ojos y el aro, al mismo paso que la Marca, y con cada latido asoma apenas el canto de lo que hay
    const la = lub(t - 0.5), ha = Math.sin(t * 1.9) * 0.5 + 0.5, di = sua(2.2, 3.2, t) * (1 - sua(6.6, 7.6, t)), en = sua(0.1, 0.9, t);
    // (en el teléfono se ve menos alto: la cámara baja un poco, que los ojos quedaban en el borde)
    const ba = Math.max(0, 1 - visto() / 444); k.camara([[0, 505, 236 + 130 * ba, 1.30 - 0.6 * ba, 0.8], [dur, 556, 312 + 90 * ba, 1.92 - 0.5 * ba, -0.4]]); k.px = claves([[0, -12], [dur, 10]], t); k.py = claves([[0, 5], [dur, -4]], t); k.piv = 0.5; k.foco = 0.55; k.desenfoque = 3;
    k.arco = [1, 0.1, -1.0, 0.05, 0.28]; k.arde = 0.018 + 0.035 * la; k.muerto = [0.016, 0.010, 0.010]; k.halo = 0.75; k.titila = 0.9; k.mas.tope = -0.10; for (let i = 0; i < 11; i++) { const g = (i / 11) * 6.2832; k.fuente(501 + Math.cos(g) * 116, 196 + Math.sin(g) * 92, 40, en * (0.36 + 0.10 * Math.sin(t * 5 + i * 1.7) + 0.85 * la)); }
    k.fuente(541, 350, 15, en * (1.0 + 0.9 * la)); k.fuente(604, 370, 12, en * (1.0 + 0.9 * la)); k.fuente(556, 436, 46, 0.10 * la + 0.42 * di * ha); k.fuente(540, 780, 120, 0.16 * la); resplandor(k, 541, 350, 34, SANGRE, 0.30 * (0.4 + la), 0.6); resplandor(k, 604, 370, 26, SANGRE, 0.24 * (0.4 + la), 0.6);
    k.amb = [0.022, 0.018, 0.020]; k.luz(501, 190, 120, 330, [1, 0.34, 0.12], 0.30 * la); k.nube = [6, -20]; k.niebla = [[0.020, 0.006, 0.005], 0.5]; suben(k, 520, 700, 40, 420, 620, { a: 0.55, b: 0.7, g: 0.9 }); k.flash = 0.03 * la; k.flashC = [1, 0.3, 0.1]; k.vineta = 0.86; k.contraste = 0.2; k.filo = 0.4;
  }, { entra: 0.5, sale: 0, textos: [L(8, 1.6, 7.3)], sonidos: [{ t: 0, id: 'ozmaren', cine: true }, ...[0.5, 1.6, 2.7, 3.8, 4.9, 6.0, 7.1].map((q) => ({ t: q, id: 'latido', cine: true, vol: 1.1, tono: 0.82 })), { t: 2.3, id: 'llamada', vol: 0.4, tono: 0.7 }] }),
  tomaCuadro('titulo', 'a5b', 7.6, (k, t, dur) => {
    const tie = 0.5 + 0.5 * Math.sin(t * 9) * Math.sin(t * 5.3);
    k.camara([[0, 500, 636, 1.05, 0], [dur, 500, 768, 1.0, 0]]); k.px = claves([[0, -12], [dur, 12]], t); k.py = claves([[0, 5], [dur, -5]], t); k.piv = 0.2; k.foco = 0.2; k.desenfoque = 1.5; k.mas.boca = { ...RAJA, h: 98, b: 190, arriba: 1.05, dientes: 0.44, fuego: 1, hondo: 0.10, grito: 0.7 + 0.3 * tie };
    k.arco = [1, 0.05, -1.02, 0.05, 0.26]; k.arde = 0.90 + 0.12 * tie; k.halo = 0.18; k.brillo = 0.55; k.titila = 0.7; k.amb = [0.86, 0.80, 0.79]; k.luz(480, 250, 240, 560, SANGRE, 0.75 * (0.85 + 0.15 * tie)); k.luz(650, 470, 150, 300, FUEGO, 0.9, true); suben(k, 648, 500, 60, 46, 300, { a: 1, b: 0.12, g: 1.2 }); traga(k, 520, 256, 90, { y0: 960, ancho: 1100, a: 0.9, piedra: 0.55 });
    k.nube = [40, -16]; k.anNube = 42; k.agua = 5; k.viento = 2.2; k.niebla = [[0.080, 0.042, 0.035], 0.26]; k.nieblaDe = [0.72, 0.98, 0.03]; motas(k, 500, 760, 520, 300, 80, [1, 0.45, 0.20], { a: 0.7, b: 0.4, sube: 40 }); bruma(k, 860, 60, 8, [0.30, 0.13, 0.10], { a: 0.12, v: 26, b: 0.6 }); k.sacude = 0.8 * tie; k.vineta = 0.74; k.contraste = 0.17;
  }, { corte: { como: 'quema', t: 1.1 }, sale: 1.5, encima: tituloEncima(5, 0.7, 7.6), sonidos: [{ t: 0, id: 'herida', cine: true, vol: 0.7 }, { t: 0.9, id: 'titulo', cine: true }] }),
];

// ------------------------------------------------------------------ el Fortín de noche
type Llama = number;
/** Una luz más en este cuadro (va en `paso`: el director las rearma en cada cuadro, antes). */
function luzDe(e: EstadoToma, l: { id: string; x: number; y: number; z: number; r: number; c: [number, number, number]; k: number }) { if (l.k > 0.01) ((e.j as any)?.lucesCine as any[] | undefined)?.push({ ...l, sinSombra: false }); }
/** Una pieza de la película en (x, y) del ancla (y se rearma si la toma se vuelve a montar). */
function ponPieza(e: EstadoToma, clave: string, id: string, v: string, x: number, y: number) { const z = e.z; if (!z) return; const o: any = { id, v, cx: e.ax + x - 0.5, cy: e.ay + y - 0.5, hw: 0, hh: 0, bloquea: false, capa: 'cine4' }; z.objetos.push(o); e.mem[clave] = o; olvidarCubetas(z); }
/** Lo mismo, dando el sitio en puntos de la pantalla desde el ancla (se compone mirando el cuadro, no la grilla). */
const enPx = (sx: number, sy: number): [number, number] => [(sx / 16 + sy / 8) / 2, (sy / 8 - sx / 16) / 2];
/** El patio: la casa de troncos (con luz en la ventana, o sepultada), la empalizada del Fortín atrás, los pinos y el farol. Todo lo del pueblo que estaba ahí sale. */
function patio(e: EstadoToma, viva: boolean) {
  const z = e.z; if (!z) return; z.objetos = z.objetos.filter((o) => Math.abs(o.cx - e.ax) + Math.abs(o.cy - e.ay) > 90);
  const P = (clave: string, id: string, v: string, sx: number, sy: number) => ponPieza(e, clave, id, v, ...enPx(sx, sy));
  for (let i = -1; i < 5; i++) { ponPieza(e, 'ex' + i, 'nie2_empalizada', 'recta', -9.5 + i * 5, -12.5); ponPieza(e, 'ey' + i, 'nie2_empalizada', 'recta_y', -14.5, -9.5 + i * 5); }
  P('pino1', 'nie2_pino', 'gigante', 232, -46); P('pino2', 'nie2_pino', 'alto', 158, -92); P('pino3', 'nie2_pino', 'mediano', -246, 6); P('pino4', 'nie2_pino', 'gigante', -300, -70); P('pino5', 'nie2_pino', 'joven', 292, 26);
  P('casa', 'nie2_cabana', viva ? 'luz' : 'sepultada', -72, -30); if (viva) { P('lena', 'nie2_lena', 'cubierta', 0, -16); P('trineo', 'nie2_trineo', 'lena', -178, 50); }
  if (viva) P('farol', 'min_linterna', 'apagada', 58, 26); else { P('farol', 'min_linterna', 'apagada', -14, 22); ponPieza(e, 'tumulo', 'nie2_tumulo', 'nevado', CALOR.x, CALOR.y); }
}
const TONOS_NIEVE = ['#27304c', '#334064', '#43527a', '#56678f', '#6c7da4', '#8593b6', '#a0adc8', '#bcc7da'], TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Un lienzo pintado punto por punto: `f` da el tono (0 a 1) y la trama lo reparte entre los colores de la rampa. */
function lienzoPiso(w: number, h: number, tonos: string[], f: (x: number, y: number) => number) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!, im = g.createImageData(w, h), D = new Uint32Array(im.data.buffer), R = tonos.map((q) => { const n = parseInt(q.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }), m = R.length - 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); if (v < -5) continue; D[y * w + x] = R[Math.max(0, Math.min(m, Math.floor(v * m + (TRAMA[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))]; } g.putImageData(im, 0, 0); return c; }
let ruidoT: Float32Array | null = null;
/** Ruido parejo de una tabla (el de senos tardaba diez veces más y un lienzo así se notaba al cortar). */
function ruidito(x: number, y: number) { if (!ruidoT) { ruidoT = new Float32Array(16384); let s = 7; for (let i = 0; i < 16384; i++) { s = (s * 16807) % 2147483647; ruidoT[i] = s / 2147483647; } } const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const T = ruidoT, q = (i: number, j: number) => T[((yi + j) & 127) * 128 + ((xi + i) & 127)]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; }
const NIEVE_RX = 480, NIEVE_RY = 240;
/** La nieve de la noche: honda y azul, en ondas anchas que la luna toca de un lado, sin pasto que la ensucie. Y abajo, la tierra que se ve donde se derrita. */
function nieveNoche(e: EstadoToma) {
  const alto = (X: number, Y: number) => { const w = ruidito(X / 92 + 9, Y / 60 + 3), q = ruidito(X / 30, Y / 22 + 31); return 9 * Math.sin((X * 0.30 + Y) * 0.045 + w * 8 + q * 1.2) + 13 * w + 6 * q + 1.1 * ruidito(X / 7, Y / 6 + 70); }, A = new Float32Array((NIEVE_RX * 2 + 4) * (NIEVE_RY * 2 + 4)), an = NIEVE_RX * 2 + 4;
  for (let y = 0; y < NIEVE_RY * 2 + 4; y++) for (let x = 0; x < an; x++) A[y * an + x] = alto(x - NIEVE_RX, (y - NIEVE_RY) * 2);
  e.mem.nieve = lienzoPiso(NIEVE_RX * 2, NIEVE_RY * 2, TONOS_NIEVE, (x, y) => { const i = (y + 1) * an + x + 1, pe = (A[i + an + 2] - A[i - an + 1 - 1]) * 0.17; return 0.50 + pe + (A[i] - 14) * 0.006; });
  e.mem.tierra = lienzoPiso(200, 110, ['#0d0c0c', '#161312', '#211b18', '#2d2520', '#3a3029', '#483c30', '#4a4a30'], (x, y) => { const r = Math.hypot((x - 100) / 98, (y - 55) / 53); return r > 1 ? -9 : 0.30 + 0.55 * ruidito(x / 9, y / 5) + 0.35 * ruidito(x / 3, y / 2 + 9) - 0.25; });
}
function ponNieve(e: EstadoToma) { const [cx, cy] = aPant(e.ax, e.ay), n = e.mem.nieve as HTMLCanvasElement | undefined, t = e.mem.tierra as HTMLCanvasElement | undefined; if (!n) return; ctx.save(); ctx.imageSmoothingEnabled = false; if (t && e.toma.id === 'tumba') ctx.drawImage(t, Math.round(cx + (CALOR.x - CALOR.y) * 16 - 100), Math.round(cy + (CALOR.x + CALOR.y) * 8 - 55)); ctx.drawImage(n, Math.round(cx - NIEVE_RX), Math.round(cy - NIEVE_RY)); ctx.restore(); }
/** La huella del que pasa: una por paso, a un lado y al otro, hundida y con su labio de luz. Se le hace a la nieve de esta toma. */
function pisa(e: EstadoToma, x: number, y: number) { const u = e.mem.huella as { x: number; y: number; n: number } | undefined, c = e.mem.nieve as HTMLCanvasElement | undefined; if (!c) return; if (!u) { e.mem.huella = { x, y, n: 0 }; return; } const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy); if (d < 0.36) return; const la = u.n % 2 ? 0.13 : -0.13, hx = x - dy / d * la, hy = y + dx / d * la, X = Math.round(NIEVE_RX + (hx - hy) * 16), Y = Math.round(NIEVE_RY + (hx + hy) * 8), g = c.getContext('2d')!; g.fillStyle = TONOS_NIEVE[0]; g.fillRect(X - 2, Y, 5, 2); g.fillRect(X - 1, Y - 1, 3, 4); g.fillStyle = TONOS_NIEVE[6]; g.fillRect(X - 1, Y + 3, 4, 1); g.fillRect(X + 3, Y + 1, 1, 2); e.mem.huella = { x, y, n: u.n + 1 }; }
/** Nieve que cae mansa, a puntos, por delante de todo. */
function copitos(tl: number) { ctx.save(); const [ax, ay] = [ctx.canvas.width, ctx.canvas.height], m = ctx.getTransform().inverse(), a = m.transformPoint(new DOMPoint(0, 0)), b = m.transformPoint(new DOMPoint(ax, ay)), w = b.x - a.x, h = b.y - a.y; for (let i = 0; i < 74; i++) { const u = (i * 0.61803) % 1, v = (i * 0.38197 + 0.13) % 1, g = i % 5 === 0 ? 2 : 1, x = a.x + (((u * w + tl * (7 + 9 * v) * g + 5 * Math.sin(tl * 0.9 + i)) % w) + w) % w, y = a.y + ((v * h + tl * (13 + 8 * u) * g) % h); ctx.globalAlpha = 0.35 + 0.4 * u; ctx.fillStyle = '#c6d2e6'; ctx.fillRect(Math.round(x), Math.round(y), g, g); } ctx.restore(); }
/** La llama del farol: nace en `t0` de un golpe, y cuando la brasa pasa por encima se encoge, tiembla y vuelve. */
const llamaFarol = (tl: number, t0: number): Llama => tl < t0 ? 0 : Math.min(1, (tl - t0) / 0.45) * (0.90 + 0.10 * Math.sin(tl * 9) - (t0 > 0 ? 0.50 * Math.exp(-(((tl - 5.4) / 0.55) ** 2)) * (0.55 + 0.45 * Math.sin(tl * 37)) : 0)) + (t0 > 0 ? 0.7 * Math.exp(-(tl - t0) * 6) : 0);
const luzFarol = (e: EstadoToma, k: Llama) => { const o = e.mem.farol; if (o) luzDe(e, { id: 'farol', x: o.cx + 0.9, y: o.cy + 0.45, z: 32, r: 235, c: [255, 172, 88], k: 1.12 * k }); };
/** El farol prendido: el vidrio con luz del mismo farol del juego (solo su pedazo, que la mano que lo prende pasa por delante del poste), la llamita adentro y su resplandor. */
function brilloFarol(e: EstadoToma, k: Llama) {
  const o = e.mem.farol; if (!o || k < 0.02) return; const [fx, fy] = aPant(o.cx + 0.5, o.cy + 0.5), px = Math.round(fx), py = Math.round(fy), q = objetoMeta('min_linterna', 'poste')?.f[0], im = q && imgDe(q), t = performance.now() / 1000;
  if (q && im) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, k * 1.3); ctx.drawImage(im, q.x + 17, q.y + 17, 12, 17, px + 4, py - 40, 12, 17); ctx.fillStyle = '#fffdf2'; ctx.fillRect(px + 8 + Math.round(Math.sin(t * 9) * 0.7), py - 33, 2, 4); ctx.fillStyle = '#ffb347'; ctx.fillRect(px + 8, py - 29, 3, 1); ctx.restore(); }
  brillo(px + 9, py - 31, 30, [255, 190, 104], 0.55 * k); brillo(px + 9, py - 31, 74, [255, 150, 70], 0.16 * k);
}
function brillo(X: number, Y: number, r: number, c: [number, number, number], k: number) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, k)})`); g.addColorStop(0.35, `rgba(${c[0]},${Math.round(c[1] * 0.85)},${Math.round(c[2] * 0.7)},${Math.min(1, k * 0.4)})`); g.addColorStop(1, `rgba(${c[0]},${Math.round(c[1] * 0.6)},${Math.round(c[2] * 0.4)},0)`); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); ctx.restore(); }
/** Por dónde viene el calor (en puntos de la pantalla desde el ancla, y su alto), y cuánto alumbra desde adentro del túmulo. */
const dondeCalor = (tl: number) => { const q = claves([[0, 0], [CALOR.farol, 1], [CALOR.entra, 2]], tl), T = (CALOR.x - CALOR.y) * 16, U = (CALOR.x + CALOR.y) * 8, sx = claves([[0, -330], [1, -8], [1.5, 22], [2, T]], q), sy = claves([[0, 18], [1, 26], [2, U]], q), z = claves([[0, 74], [0.6, 30], [1, 38], [1.5, 52], [2, 12]], q) + 4 * Math.sin(tl * 3.1) * sua(CALOR.entra, 1.2, tl), [x, y] = enPx(sx, sy); return { x, y, z, k: sua(0.05, 0.4, tl) * (1 - sua(CALOR.entra - 0.05, CALOR.entra + 0.35, tl)) }; }, adentro = (tl: number) => sua(CALOR.entra, CALOR.entra + 0.8, tl) * (0.80 + 0.20 * Math.sin((tl - CALOR.entra) * 1.9));
function calorTumba(e: EstadoToma, tl: number, dt: number) {
  const p = dondeCalor(tl), d = adentro(tl), j = e.j, R = Math.random; if (!j) return; luzDe(e, { id: 'calor', x: e.ax + p.x, y: e.ay + p.y, z: p.z, r: 170, c: [255, 196, 112], k: 1.0 * p.k }); luzDe(e, { id: 'tibia', x: e.ax + CALOR.x + 0.5, y: e.ay + CALOR.y + 0.5, z: 14, r: 175, c: [255, 180, 96], k: 0.95 * d });
  if (p.k > 0.2 && R() < dt * 34) j.particulas.push({ x: e.ax + p.x + (R() - 0.5) * 0.5, y: e.ay + p.y + (R() - 0.5) * 0.5, z: p.z + (R() - 0.5) * 8, vx: (R() - 0.5) * 0.3, vy: (R() - 0.5) * 0.3, vz: -4 - 8 * R(), t: 0, dur: 0.8 + R() * 0.8, color: R() < 0.5 ? '#ffd890' : '#ffb860', tam: 1, grav: 10, tipo: 'brasa' } as any);
}
/** El calor se ve como un sol chiquito con su estela (naranja en el borde: sobre la nieve blanca un punto claro no se veía). Adentro del túmulo, resplandor y vapor. */
function brilloCalor(e: EstadoToma, tl: number) {
  const p = dondeCalor(tl), d = adentro(tl), A = (q: { x: number; y: number; z: number }): [number, number] => { const [a, b] = aPant(e.ax + q.x, e.ay + q.y); return [Math.round(a), Math.round(b - q.z)]; };
  if (d > 0.02) { deshiela(e, tl); const [px, py] = aPant(e.ax + CALOR.x, e.ay + CALOR.y); brillo(Math.round(px), Math.round(py - 8), 60, [255, 176, 92], 0.24 * d); vapor(px, py, tl, sua(CALOR.entra + 0.3, CALOR.entra + 1.8, tl)); }
  if (p.k < 0.02) return; const [X, Y] = A(p); brillo(X, Y, 52, [255, 128, 48], 0.40 * p.k); ctx.save(); const g = ctx.createRadialGradient(X, Y, 0, X, Y, 15); g.addColorStop(0, 'rgba(255,190,110,0.85)'); g.addColorStop(0.4, 'rgba(255,148,62,0.45)'); g.addColorStop(1, 'rgba(255,110,36,0)'); ctx.globalAlpha = p.k; ctx.fillStyle = g; ctx.fillRect(X - 15, Y - 15, 30, 30);
  for (let i = 10; i > 0; i--) { const u = tl - i * 0.035; if (u < 0.05) continue; const [a, b] = A(dondeCalor(u)), n = i < 4 ? 3 : i < 7 ? 2 : 1; ctx.globalAlpha = p.k * (1 - i / 11) * 0.85; ctx.fillStyle = i < 4 ? '#ffb45c' : '#ff8a34'; ctx.fillRect(a - (n >> 1), b - (n >> 1), n, n); }
  ctx.globalAlpha = p.k; ctx.fillStyle = '#ff7a1e'; ctx.fillRect(X - 3, Y - 1, 7, 3); ctx.fillRect(X - 1, Y - 3, 3, 7); ctx.fillRect(X - 2, Y - 2, 5, 5); ctx.fillStyle = '#ffae4e'; ctx.fillRect(X - 2, Y - 1, 5, 3); ctx.fillRect(X - 1, Y - 2, 3, 5); ctx.fillStyle = '#ffe2a6'; ctx.fillRect(X - 1, Y - 1, 3, 3); ctx.restore();
}
/** Vapor que sube manso de la tierra que se deshiela. */
function vapor(px: number, py: number, tl: number, k: number) { if (k < 0.02) return; ctx.save(); for (let i = 0; i < 11; i++) { const v = (tl * (0.20 + 0.05 * (i % 3)) + i * 0.381) % 1, x = px + (((i * 0.618) % 1) - 0.5) * 74 + 8 * Math.sin(tl * 0.8 + i * 2.1) + v * 16, y = py - 4 - v * 72, r = 7 + v * 17, a = k * 0.34 * Math.sin(Math.PI * v), g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(222,214,206,${a})`); g.addColorStop(1, 'rgba(200,205,215,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.restore(); }
/** La nieve de encima del túmulo también se va: sobre su mismo dibujo, lo blanco se vuelve tierra mojada, a mordiscos, desde donde entró el calor. */
function deshiela(e: EstadoToma, tl: number) {
  const u = 1.35 * sua(CALOR.entra + 0.1, CALOR.entra + 3.6, tl), q = objetoMeta('nie2_tumulo', 'nevado')?.f[0], im = q && imgDe(q), o = e.mem.tumulo; if (!q || !im || !o) return;
  let m = e.mem.deshielo as { c: HTMLCanvasElement; g: CanvasRenderingContext2D; D: ImageData; T: Float32Array; C: Uint32Array; u: number } | undefined;
  if (!m) {
    const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); const D = g.getImageData(0, 0, q.w, q.h), P = D.data, T = new Float32Array(q.w * q.h).fill(9), C = new Uint32Array(q.w * q.h);
    for (let y = 18; y < q.h; y++) for (let x = 0; x < q.w; x++) { const i = y * q.w + x, l = (P[i * 4] + P[i * 4 + 1] + P[i * 4 + 2]) / 3; if (P[i * 4 + 3] < 250 || l < 92 || P[i * 4 + 2] < P[i * 4] + 6 || (l < 130 && x < 22)) continue; const n = ruidito(x / 5, y / 4), f = ruidito(x / 1.7 + 40, y / 1.5); T[i] = Math.hypot((x - 46) / 44, (y - 34) / 24) + (n - 0.5) * 0.55 + (f - 0.5) * 0.18; const b = Math.max(0, Math.min(1, (l - 110) / 110 * 0.55 + n * 0.35 + (f - 0.5) * 0.3)), s = 1 - 0.42 * x / q.w; C[i] = (0xff000000 | (Math.round((20 + 30 * b) * s) << 16) | (Math.round((36 + 66 * b) * s) << 8) | Math.round((58 + 104 * b) * s)) >>> 0; }
    m = e.mem.deshielo = { c, g, D: g.createImageData(q.w, q.h), T, C, u: -1 };
  }
  if (Math.abs(u - m.u) > 0.012) { m.u = u; const V = new Uint32Array(m.D.data.buffer); for (let i = 0; i < V.length; i++) V[i] = m.T[i] < u ? m.C[i] : 0; m.g.putImageData(m.D, 0, 0); }
  const [px, py] = aPant(o.cx + 0.5, o.cy + 0.5); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(m.c, Math.round(px - q.ax), Math.round(py - q.ay));
  // y en la tierra tibia asoma algo verde
  for (let i = 0; i < 17; i++) { const h1 = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1, h2 = Math.abs(Math.sin(i * 78.233 + 1.7) * 24634.6345) % 1, x = 17 + h1 * 52, y = 24 + h2 * 16 + (x - 40) * 0.24, k = sua(CALOR.entra + 2.3 + i * 0.11, CALOR.entra + 2.7 + i * 0.11, tl), X = Math.round(px - q.ax + x), Y = Math.round(py - q.ay + y); if (k < 0.1) continue; const h = Math.round(1 + 2.4 * k * (0.6 + 0.4 * ((i * 0.27) % 1))); ctx.fillStyle = '#4d5a2a'; ctx.fillRect(X, Y - h + 1, 1, h); ctx.fillStyle = i % 3 ? '#8a9a4a' : '#a9b060'; ctx.fillRect(X + (i % 2 ? 1 : -1), Y - h, 1, 1); if (k > 0.8 && i % 4 === 0) ctx.fillRect(X, Y - h - 1, 1, 1); }
  ctx.restore();
}
/** La nieve de alrededor del túmulo se va punto por punto, desde que entra el calor (cada punto tiene su momento): se le saca al lienzo de la nieve y abajo queda la tierra mojada. */
function derrite(e: EstadoToma, tl: number, x: number, y: number) {
  const c = e.mem.nieve as HTMLCanvasElement | undefined; if (!c || tl < CALOR.entra + 0.2) return; const cx = Math.round(NIEVE_RX + (x - y) * 16), cy = Math.round(NIEVE_RY + (x + y) * 8), A = 90, B = 50;
  let m = e.mem.derretido as { L: [number, number, number][]; i: number } | undefined;
  if (!m) { const L: [number, number, number][] = []; for (let j = -B; j <= B; j++) for (let i = -A; i <= A; i++) { const T = Math.hypot(i / 76, j / 39) + (ruidito(i / 15 + 50, j / 9 + 20) - 0.5) * 0.62 + (ruidito(i / 4 + 9, j / 3) - 0.5) * 0.24 + (TRAMA[(j & 3) * 4 + (i & 3)] / 16 - 0.5) * 0.06; if (T < 1) L.push([T, cx + i, cy + j]); } L.sort((a, b) => a[0] - b[0]); m = e.mem.derretido = { L, i: 0 }; }
  const u = sua(CALOR.entra + 0.2, CALOR.entra + 3.6, tl), g = c.getContext('2d')!; while (m.i < m.L.length && m.L[m.i][0] < u) { g.clearRect(m.L[m.i][1], m.L[m.i][2], 1, 1); m.i++; }
}
export const PELI_ACTO4 = peli('acto4', 4, tomas);
