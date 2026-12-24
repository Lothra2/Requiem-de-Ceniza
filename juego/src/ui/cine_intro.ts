// La intro del juego y la llegada al Refugio hechas en el motor, con el mismo director de las películas de los actos (Rick, 2 dic
// 2026: "los videos intro están como geométricos", "la catedral sale como pegada ahí"). Antes eran las diapositivas 3D de la
// Forja (ui/cine.ts, la clave 'intro' de portada.json) y, al crear un héroe, la carta ilustrada del acto 1 con la catedral
// recortada encima. Ahora todo pasa en las zonas de verdad del acto 1: el páramo, Santa Oria en su camposanto con su niebla y
// sus vitrales, la nave, el claustro, el Refugio y el fondo del pozo.
//
// - GUION_INTRO (unos 83 s): las once líneas de siempre de la intro (las mismas de portada.json, sin texto nuevo), cada una con
//   su toma. Sin partida: el héroe es el de muestra (`heroeIntro`), y en la toma de "Tú también la tienes" va a contraluz.
// - GUION_LLEGADA (unos 33 s): al crear un héroe, antes del Refugio. Santa Oria herida, el valle que no duerme (la línea de la
//   carta del acto 1, partida en dos), el cartel del acto I y el héroe con Thor que llega caminando al fuego del Refugio: la
//   última toma termina con la vista del juego (el mismo acercamiento, sin franjas ni viñeta, la antorcha y la gente del
//   pueblo donde están) y el juego sigue desde ahí.
// `__introVieja` vuelve a las dos de antes. Canon: CLAUDE.md, "Historia y canon".
import { ctx, W, H } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { aPant, olvidarCubetas } from '../render/escena';
import { libreCerca, pasable, type Zona } from '../mundo/zona';
import { INTRO } from '../mundo/actos';
import { nuevoHeroe, type DatosHeroe } from '../juego/heroe';
import { BASE_POR_ID, crearBase } from '../juego/objetos';
import type { Npc } from '../juego/mundo';
import { actualizarPueblo } from '../juego/pueblo_vivo';
import { estallido } from '../render/brasa_cine';
import type { Guion, Toma, Texto, EstadoToma } from './director';
import { anclaFachada, vitralesArden } from './cine_acto1';
import { dibujarRostro, rostroListo, pedirRostro } from './cine_rostro';
import { BASE } from '../motor/assets';
import { tomaLamina, pedirLaminas, SELLOS_CORTO } from './intro_laminas';
import { vivasListas, soltarVivas } from './lamina_viva';
import { piezasDe, despejarPiezas, vez, soltarCuervos, dibujarCuervos, latido, cartel, despejarPies, charco } from './cine_kit';

/** ¿La intro y la llegada van como películas del motor? (`__introVieja` vuelve a las de antes) */
export const introPeli = () => !(globalThis as any).__introVieja;

// ------------------------------------------------------------------ los textos (los de siempre)
/** Las líneas de la intro: las de portada.json (las de INTRO, con la sexta partida en dos como allá). */
const LINEAS: [string, string][] = (() => {
  const L = INTRO.slice(0, 5);
  const [es5, en5] = INTRO[5];
  L.push([es5.split('. ')[0] + '.', en5.split('. ')[0] + '.'], [es5.split('. ').slice(1).join('. '), en5.split('. ').slice(1).join('. ')]);
  return [...L, ...INTRO.slice(6)];
})();
const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => ({ t0, t1, es: LINEAS[n][0], en: LINEAS[n][1], ...o });
/** La línea de la carta del acto 1 (ui/menus.ts, NARRA_ACTO1), partida en sus dos frases. */
export const LLEGA: [string, string][] = [
  ['La brasa cayó sobre Santa Oria.', 'The ember fell on Santa Oria.'],
  ['Desde entonces el valle no duerme, y los muertos tampoco.', 'Since then the valley does not sleep, and neither do the dead.'],
];
const LL = (n: number, t0: number, t1: number): Texto => ({ t0, t1, es: LLEGA[n][0], en: LLEGA[n][1] });

/** El héroe de la intro (no hay partida todavía): siempre el mismo, así las zonas salen iguales. */
/**
 * El héroe de muestra (sin partida): un templario armado como el de la referencia del cierre del acto 1, con placas y tabardo
 * azul, yelmo, guanteletes y sabatones (piezas de base con su uid fijo: el traje sale siempre igual). Con la cota de salida
 * sola, a la luz de la Marca, se leía como un hombre a pecho pelado.
 */
export function heroeIntro(): DatosHeroe {
  const d = nuevoHeroe('templario', 'Muestra'); (d as any).id = 'intro_cine';
  const pieza = (id: string, uid: number) => { const b = BASE_POR_ID.get(id); if (!b) return undefined; const o = crearBase(b, 20); o.uid = uid; o.rareza = 'magico'; o.durab = o.durabMax; return o; };
  d.equipo.torso = pieza('placas_templo', 9157) ?? d.equipo.torso; d.equipo.cabeza = pieza('yelmo_cruzado', 9661) ?? d.equipo.cabeza;
  d.equipo.manos = pieza('guanteletes_malla', 9701) ?? d.equipo.manos; d.equipo.pies = pieza('sabatones_malla', 9702) ?? d.equipo.pies;
  return d;
}

// ------------------------------------------------------------------ anclas
/** El centro de la sala más grande de una mazmorra (donde se paran los grupos más grandes). */
const anclaSala = (z: Zona): [number, number] => { const s = [...z.spawns].sort((a, b) => (b.grupos ?? 0) - (a.grupos ?? 0))[0]; const q = s ? libreCerca(z, s.cx, s.cy) : libreCerca(z, z.W / 2, z.H / 2); return [q[0] + 0.5, q[1] + 0.5]; };
/** La fogata grande del Refugio. */
const anclaFogata = (z: Zona): [number, number] => { const o = z.objetos.find((q) => q.id === 'camp_fogata' && q.v === 'grande') ?? z.objetos.find((q) => /fogata/.test(q.id)); return o ? [o.cx + 0.5, o.cy + 0.5] : [z.W / 2, z.H / 2]; };
/** El ruedo del fondo del pozo. */
const anclaPozo = (z: Zona): [number, number] => { const s = z.spawns.find((q) => q.tipo === 'jefe'); return s ? [s.cx + 0.5, s.cy + 0.5] : [z.W / 2, z.H / 2]; };

/** La catedral como era antes de la brasa (las piezas de la copia de la zona pasan a la variante entera). */
function catedralEntera(z: Zona) { for (const o of piezasDe(z, 'a1_abadia1')) if (/catedral/.test(o.id)) o.v = 'entera'; }
const CATEDRAL_ENTERA = ['abo_catedral_cabecera|entera', 'abo_catedral_nave|entera', 'abo_catedral_fachada|entera'];

// ------------------------------------------------------------------ lo que cae del cielo y lo que sube del piso
/** Nieve fina (el invierno que el valle temía): copos que caen alrededor de la cámara. */
function nieve(e: EstadoToma, dt: number, n = 26) {
  const j = e.j; if (!j) return;
  const cx = (e.mem.cx ?? e.ax), cy = (e.mem.cy ?? e.ay);
  for (let i = 0; i < n * dt * 2; i++) j.particulas.push({ x: cx + (Math.random() - 0.5) * 44, y: cy + (Math.random() - 0.5) * 44, z: 120 + Math.random() * 260, vx: 0.35 + Math.random() * 0.3, vy: -0.2 + Math.random() * 0.2, vz: -22 - Math.random() * 16, t: 0, dur: 9, color: Math.random() < 0.5 ? '#d8dce6' : '#aab0c0', tam: Math.random() < 0.3 ? 2 : 1.4, grav: 0, tipo: 'ceniza' } as any);
}
/** Ceniza gris que cae (el valle quemado) o brasas que suben del piso ("arder sin fuego"). */
function ceniza(e: EstadoToma, dt: number, n: number, sube = false, r = 18) {
  const j = e.j; if (!j) return;
  const cx = (e.mem.cx ?? e.ax), cy = (e.mem.cy ?? e.ay);
  for (let i = 0; i < n * dt; i++) {
    const x = cx + (Math.random() - 0.5) * r * 2, y = cy + (Math.random() - 0.5) * r * 2;
    if (sube) j.particulas.push({ x, y, z: 1, vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2, vz: 10 + Math.random() * 18, t: 0, dur: 2 + Math.random() * 2.2, color: Math.random() < 0.3 ? '#ffb050' : Math.random() < 0.6 ? '#e0501a' : '#902010', tam: Math.random() < 0.2 ? 1.6 : 1, grav: -2, tipo: 'ceniza' } as any);
    else j.particulas.push({ x, y, z: 90 + Math.random() * 160, vx: 0.2 + Math.random() * 0.2, vy: 0.1, vz: -12 - Math.random() * 10, t: 0, dur: 12, color: Math.random() < 0.5 ? '#7a7470' : '#4e4a48', tam: 1, grav: 0, tipo: 'ceniza' } as any);
  }
}
/** La cámara de la toma en casillas (para centrar lo que cae alrededor de lo que se ve). */
function seguirCam(e: EstadoToma) { const c = (window as any).__cineMundo; if (!c) return; e.mem.cx = (c.cam.x / 16 + c.cam.y / 8) / 2 + (c.MW / 32 + c.MH / 16) / 2; e.mem.cy = (c.cam.y / 8 - c.cam.x / 16) / 2 + (c.MH / 16 - c.MW / 32) / 2; }

// ------------------------------------------------------------------ los monjes
const MONJE = (id: string, x: number, y: number, extra: Partial<{ dx: number; dy: number; t1: number; mira: [number, number]; alfa: number }> = {}) => ({
  id, tipo: 'sprite' as const, sprite: 'cine_monje', sombra: ['#0e0906', 0.6] as [string, number],
  claves: extra.dx !== undefined ? [{ t: 0, x, y }, { t: extra.t1 ?? 8, x: x + extra.dx, y: y + (extra.dy ?? 0), c: 'lineal' as const }] : [{ t: 0, x, y, mira: extra.mira ?? [0, 0] as [number, number] }],
});

// ------------------------------------------------------------------ la intro
/** Saca lo suelto de alrededor de un punto (la copia de la zona de la película) sin tocar lo que da luz ni lo que es obra. */
function despejar(e: EstadoToma, x: number, y: number, r: number, guardar = /hito|catedral|muro|verja|cerca|arb_|macizo|fogata|columna|pilar|velas|campanil/) {
  const z = e.z; if (!z) return; const X = e.ax + x, Y = e.ay + y;
  z.objetos = z.objetos.filter((o) => guardar.test(o.id) || Math.hypot(o.cx + 0.5 - X, o.cy + 0.5 - Y) > r); olvidarCubetas(z);
}
/** El tiempo de la toma (la copia de la zona: lo de la zona vuelve en las tomas que no lo piden): lluvia, nieve o ceniza que cae. */
function tiempo(e: EstadoToma, o: { lluvia?: boolean; nieve?: boolean; ceniza?: boolean } | null) {
  const z = e.z as any; if (!z) return; z.clima0 ??= { lluvia: z.lluvia, nieve: z.nieve, ceniza: z.ceniza };
  const b = o ? { lluvia: !!o.lluvia, nieve: !!o.nieve, ceniza: !!o.ceniza } : z.clima0; z.lluvia = b.lluvia; z.nieve = b.nieve; z.ceniza = b.ceniza;
}
/** El valle de antes: sin los muertos, la sangre ni los castigos que la zona tiene ahora (la copia de la zona de la película). */
const MUERTE = /gore|sangre|cadaver|muert|ahorcad|empalad|desollad|calaver|craneo|osamenta|hueso|horca|jaula|patibulo|potro|pica|estaca|tumba_abierta|charca|fosa|restos|bandido|carreta_rota|caravana|^mis_|^mon_|^sed_|barricada|cuervos|bebido/;
function sinMuerte(e: EstadoToma) { const z = e.z; if (!z) return; z.objetos = z.objetos.filter((o) => !(o.capa && /matanza|horror|relato|macabro|castigo|vineta|trampa/.test(o.capa)) && !MUERTE.test(o.id)); olvidarCubetas(z); }
/** El lugar más abierto cerca de (x, y): la celda con más piso libre a su alrededor (radio 3), buscando hasta `busca` celdas. */
function abierto(z: Zona, x: number, y: number, busca = 12): [number, number] {
  let mejor: [number, number] = [x, y], nota = -1e9;
  // lo que ocupa cada pieza (un tramo de arcada de 5 x 1 tapa con sus columnas aunque su ancla quede lejos)
  const ocupa = new Set<number>();
  for (const o of z.objetos) { if (/decal|charco|sangre|gore|sendero/.test(o.id)) continue; const w = Math.max(1, o.hw), h = Math.max(1, o.hh); for (let v = Math.floor(o.cy - h / 2); v <= Math.ceil(o.cy + h / 2); v++) for (let u = Math.floor(o.cx - w / 2); u <= Math.ceil(o.cx + w / 2); u++) ocupa.add(v * z.W + u); }
  for (let dy = -busca; dy <= busca; dy++) for (let dx = -busca; dx <= busca; dx++) {
    const X = Math.round(x + dx), Y = Math.round(y + dy); if (!pasable(z, X, Y)) continue;
    let n = 0; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (pasable(z, X + u, Y + v)) n++;
    // (lo que queda entre la cámara y el punto, hacia +x +y, tapa: una columna delante del golpe)
    for (let k = 1; k <= 7; k++) for (let w = -2; w <= 2; w++) { const cx = X + k + w, cy = Y + k - w; if (!pasable(z, cx, cy) || ocupa.has(cy * z.W + cx)) n -= 6; }
    for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (ocupa.has((Y + v) * z.W + X + u)) n -= 6;
    const q = n * 10 - Math.hypot(dx, dy); if (q > nota) { nota = q; mejor = [X + 0.5, Y + 0.5]; }
  }
  return mejor;
}
const anclaAbierta = (z: Zona): [number, number] => { const [x, y] = anclaSala(z); return abierto(z, x, y); };
/** El resplandor rojo que baja de arriba del cuadro (el cielo que se abrió, fuera de la vista): es luz, blando. */
function resplandorArriba(k: number) {
  if (k <= 0.01) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.75); g.addColorStop(0, `rgba(255,70,24,${0.42 * k})`); g.addColorStop(0.35, `rgba(170,30,12,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
/** El fogonazo de pantalla (el cielo que se abre, el golpe en el claustro), bajado con los destellos suaves. */
function fogonazo(k: number, color = '255,90,40') { if (k <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, k) * acc.destellos; ctx.fillStyle = `rgb(${color})`; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
/** Las velas que quedaron donde estaban los hermanos (la nave vacía al amanecer). */
const VELAS_HERMANOS: [number, number][] = [[-1.4, -0.4], [0.4, -1.6], [1.3, 0.8], [-0.4, 1.8], [2.4, -0.6], [-2.2, 1.0]];
const HERMANOS: [number, number][] = [[-1.4, -0.4], [0.4, -1.6], [1.3, 0.8], [-0.4, 1.8], [2.4, -0.6], [-2.2, 1.0]];

// ------------------------------------------------------------------ el cielo que se abre (la misma noche pintada de la portada)
// El mundo de juego no tiene cielo: la toma del cielo es una capa de pantalla con el cielo de pixel de la portada (las mismas capas
// horneadas: la noche con su luna, el gas en dos alturas que ahora corre con la tormenta, los montes del valle y la niebla) y su
// grieta, que acá se abre del todo: crece a puntos enteros, tiñe las nubes de rojo, suelta relámpagos y la cámara baja al valle.
const RAIZ_CIELO = BASE + 'portada/pixel/';
const imgCielo = new Map<string, HTMLImageElement>();
const cieloImg = (a: string) => { let im = imgCielo.get(a); if (!im) { im = new Image(); im.decoding = 'async'; im.src = RAIZ_CIELO + a; imgCielo.set(a, im); } return im.complete && im.naturalWidth ? im : null; };
const CAPAS_CIELO = ['cielo.png', 'gas_alto.png', 'montes.png', 'gas_bajo.png', 'niebla.png', 'grieta_luz.png'];
export const cieloListo = () => CAPAS_CIELO.every((a) => !!cieloImg(a));
/** Lo que la intro necesita además de sus zonas: las capas del cielo y el grande del héroe para el primer plano. */
export function prepararIntro(d: DatosHeroe) { olvidarRostro(); cieloListo(); pedirRostro(d); pedirLaminas(); }
let lzC: HTMLCanvasElement | null = null, rojoGas = new Map<string, HTMLCanvasElement>();
/** El gas teñido de la luz de la herida (una vez por capa). */
function gasRojo(a: string): HTMLCanvasElement | null {
  const ya = rojoGas.get(a); if (ya) return ya; const im = cieloImg(a); if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d')!;
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#c8381a'; g.globalAlpha = 0.85; g.fillRect(0, 0, c.width, c.height);
  rojoGas.set(a, c); return c;
}
/** Un relámpago quebrado de la herida al valle (puntos de la escena, con su semilla). */
function rayoCielo(sem: number, x0: number, y0: number, y1: number): [number, number][] {
  let s = sem; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const P: [number, number][] = [[x0, y0]]; let x = x0, y = y0;
  while (y < y1) { y += 6 + r() * 14; x += (r() - 0.5) * 26; P.push([Math.round(x), Math.round(y)]); }
  return P;
}
function cieloAbre(tl: number, dur: number) {
  ctx.save(); ctx.fillStyle = '#060608'; ctx.fillRect(0, 0, W, H); ctx.restore();
  if (!cieloListo()) return;
  const DW = ctx.canvas.width, DH = ctx.canvas.height, SW = 1920, SH = 816, GX = 1360, GY = 195;
  const s = Math.max(1, Math.round(DH / 400)), Wl = Math.min(SW, Math.ceil(DW / s)), Hl = Math.min(SH, Math.ceil(DH / s));
  if (!lzC) lzC = document.createElement('canvas'); if (lzC.width !== Wl || lzC.height !== Hl) { lzC.width = Wl; lzC.height = Hl; }
  const q = lzC.getContext('2d')!; q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  // la cámara: arriba con la herida en el tercio de arriba, y desde los 3,6 s baja despacio hasta el valle
  const baja = Math.max(0, Math.min(1, (tl - 3.4) / (dur - 3.4))), eb = 0.45 * baja * baja * (3 - 2 * baja);
  const yTop = Math.max(0, Math.min(SH - Hl, GY - Hl * 0.34)), yBot = SH - Hl;
  const x0 = Math.round(Math.max(0, Math.min(SW - Wl, GX - Wl * 0.55 - tl * 4))), y0 = Math.round(yTop + (yBot - yTop) * eb);
  const abre = Math.max(0, Math.min(1, (tl - 1.5) / 1.4)), rojo = Math.min(1, abre * 1.3);
  const pega = (a: string, alfa = 1, deriva = 0, sumar = false, im0?: HTMLCanvasElement | HTMLImageElement | null) => {
    const im = im0 ?? cieloImg(a); if (!im || alfa <= 0.003) return; q.globalAlpha = Math.min(1, alfa); q.globalCompositeOperation = sumar ? 'lighter' : 'source-over';
    const w = (im as any).naturalWidth ?? im.width;
    if (deriva) { const d = Math.round(((tl * deriva) % w + w) % w); q.drawImage(im, -x0 + d - w, -y0); q.drawImage(im, -x0 + d, -y0); } else q.drawImage(im, -x0, -y0);
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  };
  pega('cielo.png');
  // el gas corre con la tormenta, y donde lo alcanza la luz de la herida se pone rojo
  pega('gas_alto.png', 1, -16); pega('gas_alto.png', rojo * 0.7, -16, false, gasRojo('gas_alto.png'));
  // la herida: la grieta de la portada, a puntos de 2 y después de 3 de la escena, cada vez más abierta (encima del gas
  // alto: la luz rompe las nubes, si no el gas la tapaba)
  const gi = cieloImg('grieta_luz.png');
  if (gi && abre > 0) {
    const k = abre < 0.5 ? 2 : 3, bw = 197, bh = 137, bx = 1262, by = 127, lat = 0.8 + 0.2 * Math.sin(tl * 9) * Math.sin(tl * 3.3);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, 0.4 + abre) * lat;
    q.drawImage(gi, bx, by, bw, bh, Math.round(GX - x0 - (bw * k) / 2), Math.round(GY - y0 - (bh * k) / 2), bw * k, bh * k);
    q.globalAlpha = 0.5 * abre; q.drawImage(gi, bx, by, bw, bh, Math.round(GX - x0 - (bw * k) / 2), Math.round(GY - y0 - (bh * k) / 2) + 1, bw * k, bh * k);
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  }
  pega('montes.png'); pega('gas_bajo.png', 1, -26); pega('gas_bajo.png', rojo * 0.55, -26, false, gasRojo('gas_bajo.png')); pega('niebla.png', 0.9, 14);
  // la luz de la herida en el aire (blanda: es luz)
  if (abre > 0) { q.globalCompositeOperation = 'lighter'; const R = 160 + 260 * abre, g = q.createRadialGradient(GX - x0, GY - y0, 0, GX - x0, GY - y0, R); g.addColorStop(0, `rgba(255,90,30,${0.35 * abre})`); g.addColorStop(0.4, `rgba(160,30,12,${0.18 * abre})`); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, Wl, Hl); q.globalCompositeOperation = 'source-over'; }
  // los relámpagos: de la herida al valle, un cuadro blanco y tres que se apagan en rojo
  for (const [t0, sem] of [[1.95, 7], [3.15, 31], [5.0, 53]] as [number, number][]) {
    const u = tl - t0; if (u < 0 || u > 0.32) continue;
    const P = rayoCielo(sem, GX - x0 + (sem % 5) * 6 - 12, GY - y0 + 20, SH - y0 - 150);
    q.fillStyle = u < 0.06 ? '#fff6e0' : u < 0.16 ? '#ffb070' : '#b8381a';
    for (let n = 1; n < P.length; n++) { const [ax, ay] = P[n - 1], [bx, by] = P[n], L = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay))); for (let m = 0; m <= L; m++) { const xx = Math.round(ax + ((bx - ax) * m) / L), yy = Math.round(ay + ((by - ay) * m) / L); q.fillRect(xx - 1, yy, u < 0.1 ? 2 : 1, 1); } }
  }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(lzC, 0, 0, Wl, Hl, 0, 0, Wl * s, Hl * s); ctx.restore();
  // el fogonazo de cada relámpago
  for (const t0 of [1.95, 3.15, 5.0]) { const u = tl - t0; if (u >= 0 && u < 0.25) fogonazo((0.25 - u) / 0.25 * (t0 < 2 ? 0.35 : 0.2), '255,200,170'); }
}

/**
 * La herida reflejada en el valle: la grieta de la portada dada vuelta y aplastada sobre la nieve (como en hielo mojado), en el
 * pase del mundo, a puntos enteros y sumada; late con la herida.
 */
function grietaEnNieve(e: EstadoToma, tl: number, x: number, y: number, k: number) {
  const gi = cieloImg('grieta_luz.png'); if (!gi || k <= 0.01) return;
  const [px, py] = aPant(e.ax + x, e.ay + y), bw = 197, bh = 137, bx = 1262, by = 127, lat = 0.75 + 0.25 * Math.sin(tl * 9) * Math.sin(tl * 3.3);
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'lighter';
  if ((window as any).__reflejoViejo || (window as any).__introVieja) {
    ctx.globalAlpha = Math.min(1, k) * 0.9 * lat; ctx.translate(Math.round(px), Math.round(py)); ctx.scale(2.6, -0.8);
    ctx.drawImage(gi, bx, by, bw, bh, -bw / 2, -bh / 2, bw, bh); ctx.restore(); return;
  }
  // el reflejo: la grieta dada vuelta, menos aplastada (se lee su forma), cortada en tiras de 2 puntos que el aire mueve de lado
  // como el brillo sobre la nieve mojada, cada vez más tenue y más corrida hacia abajo; debajo un charco de luz blando (es luz)
  const E = 2.1, V = 0.8, tira = 2;
  { const g = ctx.createRadialGradient(px, py + bh * V * 0.2, 4, px, py + bh * V * 0.2, bw * E * 0.55); g.addColorStop(0, `rgba(200,40,14,${0.22 * k * lat})`); g.addColorStop(1, 'rgba(120,20,8,0)');
    ctx.save(); ctx.translate(px, py + bh * V * 0.2); ctx.scale(1, 0.42); ctx.fillStyle = g; ctx.fillRect(-bw * E * 0.6, -bw * E * 0.6, bw * E * 1.2, bw * E * 1.2); ctx.restore(); }
  for (let sy = 0; sy < bh; sy += tira) {
    const f = sy / bh, onda = Math.round(Math.sin(sy * 0.37 + tl * 3.1) * (1 + f * 5) + Math.sin(sy * 0.11 - tl * 1.7) * f * 4);
    const a = Math.min(1, Math.min(1, k) * 1.25 * lat * (1 - 0.6 * f)); if (a < 0.02) continue;
    // la fila de la grieta que queda a sy del canto de abajo (el reflejo empieza por lo que está más cerca del piso)
    const srcY = by + bh - tira - sy;
    ctx.globalAlpha = a; for (let pasa = 0; pasa < 2; pasa++) ctx.drawImage(gi, bx, srcY, bw, tira, Math.round(px - (bw * E) / 2 + onda * 2), Math.round(py - bh * V * 0.45 + sy * V), Math.round(bw * E), Math.max(1, Math.round(tira * V)));
  }
  ctx.restore();
}

// ------------------------------------------------------------------ lo que mira desde el fondo del pozo
// Una cara enorme apenas sugerida: la luz roja del latido le enciende el canto de abajo de la frente y los pómulos (en trama, a
// puntos del mundo), y los ojos, almendras con el párpado de arriba pesado que se abre de a poco, el iris de brasa que se enfría
// hacia el canto, la pupila de raya que se cierra cuando la luz late y el brillo húmedo. Todo en el pase del mundo.
/** El relieve de la cara del pozo (una vez): cuánto le da a cada punto la luz que sube del piso, de 0 a 1 (-2 fuera del óvalo). */
let relCara: { w: number; v: Float32Array; borde: Float32Array } | null = null;
function relieveCara(RX: number, RY: number, sep: number) {
  if (relCara) return relCara;
  const w = Math.floor((2 * RX) / 2) + 1, hh = Math.floor((2 * RY) / 2) + 1, v = new Float32Array(w * hh).fill(-2), borde = new Float32Array(w * hh);
  const ex = sep / RX, g = (a: number, b: number) => Math.exp(-(a * a + b * b));
  const alto = (u: number, t: number) => {
    const d = u * u + t * t; if (d >= 1) return 0;
    let h = Math.sqrt(1 - d) * 0.55;
    { const au = Math.abs(u), tb = -0.07 - 0.1 * Math.exp(-(((au - ex) / 0.2) ** 2)) + 0.05 * Math.exp(-((u / 0.1) ** 2)); // el arco de la frente: sube sobre cada ojo y baja al entrecejo
      h += 0.2 * Math.exp(-(((t - tb) / 0.07) ** 2)) * Math.max(0, 1 - (u / 0.78) ** 2); }
    h += 0.16 * g((Math.abs(u) - 0.44) / 0.15, (t - 0.3) / 0.11); // los pómulos
    h += 0.24 * Math.exp(-((u / 0.075) ** 2)) * Math.max(0, Math.min(1, (t + 0.02) / 0.1)) * Math.max(0, Math.min(1, (0.44 - t) / 0.06)); // el lomo de la nariz
    h -= 0.3 * g((Math.abs(u) - ex) / 0.17, (t - 0.05) / 0.12); // las cuencas
    h += 0.06 * g(u / 0.2, (t - 0.68) / 0.06); // el labio de abajo (la boca no se dibuja: se adivina)
    return h;
  };
  const L = [0, 0.86, 0.5];
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) {
    const x = -RX + i * 2, y = -RY + j * 2, u = x / RX, t = y / RY, d = u * u + t * t; if (d > 1) continue;
    const e = 0.012, hu = (alto(u + e, t) - alto(u - e, t)) / (2 * e), ht = (alto(u, t + e) - alto(u, t - e)) / (2 * e);
    const nx = -hu * 0.55, ny = -ht * 0.55, nz = 1, nl = Math.hypot(nx, ny, nz);
    let l = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl - 0.48) / 0.52; // solo lo que mira hacia abajo
    l *= Math.max(0, Math.min(1, (t + 0.45) / 0.5)); // arriba se pierde en lo oscuro
    const cue = g((Math.abs(u) - ex) / 0.15, (t - 0.05) / 0.1); l *= 1 - Math.min(1, cue * 1.4); // lo hondo de las cuencas no recibe luz
    v[j * w + i] = Math.min(1, l * 1.25); borde[j * w + i] = 1 - d;
  }
  relCara = { w, v, borde }; return relCara;
}
function caraPozo(e: EstadoToma, tl: number, t0: number, lat: number) {
  const k = Math.max(0, Math.min(1, (tl - t0) / 2.2)); if (k <= 0) return;
  const [px, py] = aPant(e.ax, e.ay), cy = Math.round(py - 150), sep = 58, P = 2;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // la forma: un óvalo enorme más oscuro que la roca, y encima lo que la luz roja de abajo enciende de la cara (el canto de abajo
  // de la frente, los pómulos, el lomo de la nariz, el labio): un relieve medido una vez y pasado a cuatro tonos lisos, sin trama
  // (en trama Bayer se leía como una red de puntos rojos). `__caraTrama` vuelve a la de antes.
  const RX = 190, RY = 130, luz = (0.25 + 0.75 * lat) * k, vieja = !!(window as any).__caraTrama || !!(window as any).__introVieja;
  if (vieja) for (let y = -RY; y <= RY; y += 2) for (let x = -RX; x <= RX; x += 2) {
    const d = (x / RX) ** 2 + (y / RY) ** 2; if (d > 1) continue;
    const borde = d > 0.82, abajo = y > 0 ? y / RY : 0, b = BAYER[(((y >> 1) & 3) * 4) + ((x >> 1) & 3)];
    const cuenca = Math.min(Math.hypot((x - sep) / 48, (y - 6) / 26), Math.hypot((x + sep) / 48, (y - 6) / 26)) < 1;
    let col: string | null = null, a = 0;
    if (!cuenca && borde && y > -RY * 0.2 && b < luz * (0.5 + abajo)) { col = '#6a1408'; a = 0.9; }
    else if (!cuenca && abajo > 0.15 && b < luz * abajo * 0.7) { col = '#2c0806'; a = 0.85; }
    else { col = '#050203'; a = 0.42 * k * Math.min(1, (1 - d) * 4); }
    if (col) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(px + x, cy + y, 2, 2); }
  }
  else {
    const rel = relieveCara(RX, RY, sep), TON = ['#160403', '#240705', '#380b06', '#521108', '#701a0a', '#94270c'];
    for (let j = 0, y = -RY; y <= RY; y += 2, j++) for (let i = 0, x = -RX; x <= RX; x += 2, i++) {
      const q = rel.v[j * rel.w + i]; if (q < -1.5) continue;
      ctx.globalAlpha = 0.42 * k * Math.min(1, rel.borde[j * rel.w + i] * 4); ctx.fillStyle = '#050203'; ctx.fillRect(px + x, cy + y, 2, 2);
      const v = q * luz; if (v < 0.12) continue;
      const tn = Math.min(5, Math.floor((v - 0.12) / 0.15));
      ctx.globalAlpha = Math.min(1, 0.5 + v * 0.6) * k; ctx.fillStyle = TON[tn]; ctx.fillRect(px + x, cy + y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
  // los ojos
  const ab = Math.min(1, Math.max(0, (tl - t0 - 0.6) / 1.4)), parpado = ab < 1 ? ab : 1 - 0.85 * Math.max(0, Math.sin((tl - t0) * 0.9) > 0.992 ? 1 : 0);
  for (const s of [-1, 1]) {
    const ex = px + s * sep, ey = cy + 6, L = 19, Hmax = 9, X = (i: number) => ex + i * P, Y = (y: number) => ey + (y - ey) * P;
    for (let i = -L; i <= L; i++) {
      const u = i / L, inner = s * u < 0; // el lagrimal (hacia el medio) más bajo y en punta
      const arr = Hmax * parpado * Math.pow(Math.max(0, 1 - u * u), inner ? 1.1 : 0.7), abj = Hmax * 0.55 * Math.pow(Math.max(0, 1 - u * u), 0.9);
      const y0 = Math.round(ey - arr + (inner ? 1 : 0)), y1 = Math.round(ey + abj * (0.4 + 0.6 * parpado));
      if (y1 <= y0) { ctx.fillStyle = '#3a0a05'; ctx.fillRect(X(i), ey, P, P); continue; }
      for (let y = y0; y <= y1; y++) {
        const v = (y - ey) / Hmax, r = Math.hypot(u * 1.15, v * 1.6);
        const pup = Math.abs(i) <= Math.max(1, Math.round(2.2 - lat * 1.2)) && Math.abs(v) < 0.95 * parpado;
        let c = r < 0.28 ? '#ffe7a0' : r < 0.55 ? '#ffb040' : r < 0.8 ? '#d0561a' : '#7c1a08';
        if (pup) c = '#120202';
        if (y === y0) c = '#2a0603'; // el canto del párpado de arriba: corta el ojo
        ctx.fillStyle = c; ctx.fillRect(X(i), Y(y), P, P);
      }
      // el párpado de abajo, encendido por la luz que viene del piso
      ctx.fillStyle = '#8a2a0e'; ctx.fillRect(X(i), Y(y1 + 1), P, P);
    }
    // el brillo húmedo, arriba hacia afuera
    if (parpado > 0.5) { ctx.fillStyle = '#fffbe8'; ctx.fillRect(X(s * 5), Y(ey - 5), 2 * P, P); ctx.fillRect(X(s * 5), Y(ey - 4), P, P); }
  }
  // un resplandor rojo hondo alrededor de los ojos (blando: es luz)
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(px, cy + 6, 0, px, cy + 6, 120); g.addColorStop(0, `rgba(180,40,12,${0.28 * k * (0.6 + 0.4 * lat)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(px - 120, cy - 114, 240, 240);
  ctx.restore();
}
/** Lo que decidió la toma del primer plano (la de abajo va solo si esa no fue: nunca las dos ni ninguna). */
let vioRostro: boolean | null = null;
export const olvidarRostro = () => { vioRostro = null; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// ------------------------------------------------------------------ el campanil
/** Dónde va el campanil de Santa Oria: a la izquierda de la fachada (desde la cámara), en lo abierto. */
const anclaCampanil = (z: Zona): [number, number] => { const [fx, fy] = anclaFachada(z); return abierto(z, fx - 7, fy + 4, 5); };
/** Pone el campanil en la copia de la zona (una vez) y lo devuelve. */
function ponerCampanil(e: EstadoToma, x: number, y: number) {
  const z = e.z; if (!z) return null; let o = z.objetos.find((q) => q.id === 'cine_campanil') as any;
  if (!o) { o = { id: 'cine_campanil', v: 's0', cx: Math.floor(x), cy: Math.floor(y), hw: 5, hh: 2, bloquea: false }; z.objetos = z.objetos.filter((q) => Math.hypot(q.cx - x, q.cy - y) > 3.5 || /catedral|muro|verja/.test(q.id)); z.objetos.push(o); olvidarCubetas(z); }
  return o;
}
/** Las campanas se mecen: el cuadro del vaivén según el tiempo (`per` segundos la vuelta). */
const mecer = (o: any, tl: number, per: number) => { if (o) o.v = 's' + (Math.floor((tl / per) * 16) % 16); }; // (16 cuadros por vuelta: con 8 se veía el paso)
/** Un piso de la copia de la zona a otro (la nieve del valle, el claustro sin la sangre pintada). */
function repisar(e: EstadoToma, de: RegExp, a: string | null, v?: number) { const z = e.z; if (!z) return; for (const p of z.pisos) if (p && de.test(p.id)) { if (a) p.id = a; if (v !== undefined) p.v = v; } }
/** Piedras que saltan del golpe: pedazos de losa que suben y caen rebotando. */
function piedras(e: EstadoToma, n: number) {
  const j = e.j; if (!j) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4; j.particulas.push({ x: e.ax + Math.cos(a) * 0.4, y: e.ay + Math.sin(a) * 0.4, z: 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 60 + Math.random() * 120, t: 0, dur: 2.2 + Math.random(), color: Math.random() < 0.5 ? '#6e6660' : '#4a443f', tam: Math.random() < 0.4 ? 3 : 2, grav: 300, tipo: 'ceniza' } as any); }
}
/** El aliento que sale de alguien con frío (una bocanada cada tanto). */
function aliento(e: EstadoToma, id: string, tl: number, dt: number) {
  const m = e.actores.get(id) as any, j = e.j; if (!m || !j) return; const f = (tl * 0.8) % 1;
  if (f < 0.25 && Math.random() < dt * 30) j.particulas.push({ x: m.x + 0.25, y: m.y + 0.25, z: 36, vx: 0.25, vy: 0.1, vz: 3, t: 0, dur: 1.4, color: '#c8ccd6', tam: 1.5, grav: -2, tipo: 'ceniza' } as any);
}
/** Un punto del camino empedrado cerca del medio del mapa (el valle de lejos, sin el borde negro del mapa). */
const anclaValle = (z: Zona): [number, number] => {
  let mejor: [number, number] = [z.W / 2, z.H / 2], d0 = 1e9;
  for (let ty = 0; ty < z.th; ty++) for (let tx = 0; tx < z.tw; tx++) { const p = z.pisos[ty * z.tw + tx]; if (!p || !/empedrado|camino/.test(p.id)) continue; const d = Math.hypot(tx * 5 + 2.5 - z.W / 2, ty * 5 + 2.5 - z.H / 2); if (d < d0) { d0 = d; mejor = [tx * 5 + 2.5, ty * 5 + 2.5]; } }
  return abierto(z, mejor[0], mejor[1], 4);
};

const tomasIntro: Toma[] = [
  {
    // el valle antes, en invierno: el páramo blanco de nieve que cae, un hermano que vuelve por el camino echando vaho
    id: 'valle', dur: 8, zona: 'a1_paramo', ancla: anclaValle, objetos: ['cine_campanil|s0'], entra: 2.2, sale: 0.8, oscuridad: 0.42, hundir: 0.22,
    preparar: (e) => { tiempo(e, { nieve: true }); sinMuerte(e); repisar(e, /^par_suelo$/, 'nieve'); if (e.z) { e.z.objetos = e.z.objetos.filter((o) => !/par_decal|hierba|pasto|juncos|brezo/.test(o.id)); olvidarCubetas(e.z); } despejar(e, 0, 0, 3); },
    cam: [{ t: 0, x: 4, y: 4, alt: 70, zoom: 1.1, fy: 0.55 }, { t: 8, x: 0.5, y: 1.5, alt: 60, c: 'suave' }],
    actores: [{ ...MONJE('m', 2.5, 3.5, { dx: -3.2, dy: -2.4, t1: 8 }), sombra: ['#0e0906', 0.45] as [string, number] }],
    luces: [{ id: 'luna', color: [190, 205, 240], claves: [{ t: 0, x: 0, y: 0, z: 500, r: 900, k: 0.7 }] }, { id: 'vela', color: [255, 170, 90], titila: 0.2, claves: [{ t: 0, x: 2.8, y: 3.8, z: 30, r: 80, k: 0.6 }, { t: 8, x: -0.4, y: 1.4, c: 'lineal' }] }],
    sonidos: [{ t: 0, id: 'organo_valle', cine: true }],
    paso: (e, tl, dt) => { seguirCam(e); nieve(e, dt, 160); aliento(e, 'm', tl, dt); },
    textos: [L(0, 1.4, 7.4)],
  },
  {
    // Santa Oria al alba: el campanil de madera con sus tres campanas que se mecen, la catedral entera detrás y los hermanos que
    // suben con sus velas a la puerta
    id: 'abadia', dur: 8.5, zona: 'a1_cementerio', ancla: anclaFachada, objetos: [...CATEDRAL_ENTERA, ...Array.from({ length: 16 }, (_, i) => 'cine_campanil|s' + i)], entra: 0.8, sale: 0.7, oscuridad: 0.5, hundir: 0.28,
    preparar: (e) => { tiempo(e, null); sinMuerte(e); if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); despejar(e, 0.4, 5, 4); const [cx, cy] = anclaCampanil(e.z); e.mem.camp = ponerCampanil(e, cx, cy); } },
    cam: [{ t: 0, x: -3, y: 6, alt: 150, zoom: 1.1, fy: 0.55 }, { t: 8.5, x: 0, y: 4, alt: 230, c: 'suave' }],
    actores: [MONJE('m1', 0.9, 7.4, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m2', -0.4, 8.6, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m3', 1.0, 9.8, { dx: -0.5, dy: -4.2, t1: 8.5 }), MONJE('m4', -0.2, 11.0, { dx: -0.5, dy: -4.2, t1: 8.5 })],
    focos: [{ de: [0, 0], z: 240, r: 460, k: 0.6 }, { de: 'm2', z: 30, r: 180, k: 0.7 }],
    luces: [
      { id: 'alba', color: [200, 175, 170], claves: [{ t: 0, x: 8, y: 8, z: 420, r: 900, k: 0.45 }] },
      { id: 'velas', color: [255, 170, 90], sombra: true, titila: 0.15, claves: [{ t: 0, x: 0.4, y: 8.6, z: 34, r: 140, k: 0.7 }, { t: 8.5, x: -0.1, y: 4.4, c: 'lineal' }] },
    ],
    sonidos: [{ t: 0.2, id: 'canto_alba', cine: true }, { t: 0.8, id: 'campana', cine: true }, { t: 2.4, id: 'campana', cine: true, tono: 0.94 }, { t: 4.0, id: 'campana', cine: true, tono: 0.89 }, { t: 5.6, id: 'campana', cine: true }],
    paso: (e, tl) => mecer(e.mem.camp, tl, 3.2),
    textos: [L(1, 1.0, 8.0)],
  },
  {
    // la nave de noche: los hermanos de pie en silencio con sus velas, mirando el altar
    id: 'hermanos', dur: 7.5, zona: 'a1_abadia1', ancla: anclaAbierta, entra: 0.7, sale: 0.7, oscuridad: 0.88, hundir: 0.5,
    preparar: (e) => { sinMuerte(e); despejar(e, 0, 0, 4.5, /muro|columna|pilar/); },
    cam: [{ t: 0, x: 4.2, y: 3.4, alt: 44, zoom: 1.6, fy: 0.56 }, { t: 7.5, x: 2.4, y: 1.6, alt: 48, c: 'suave' }],
    actores: HERMANOS.map(([x, y], i) => ({ ...MONJE('h' + i, x, y, { mira: [-6, 1.5] }), sombra: ['#0a0604', 0.6] as [string, number] })),
    focos: [{ de: [0.3, 0.2], z: 30, r: 240 }],
    luces: [
      ...HERMANOS.map(([x, y], i) => ({ id: 'vela' + i, color: [255, 150, 70] as [number, number, number], titila: 0.2, claves: [{ t: 0, x: x + 0.35, y: y + 0.35, z: 26, r: 72, k: 0.72 }] })),
      { id: 'frio', color: [100, 120, 180], claves: [{ t: 0, x: -3, y: -3, z: 220, r: 300, k: 0.22 }] },
    ],
    sonidos: [{ t: 0, id: 'sub', cine: true, vol: 0.5 }],
    textos: [L(2, 0.9, 7.1)],
  },
  {
    // la noche de la última cosecha: el cielo de la portada, la herida que se abre, los relámpagos, y la cámara que baja al valle
    id: 'cielo', dur: 5.6, entra: 0.5, sale: 0.4,
    sonidos: [{ t: 0, id: 'cielo_abre', cine: true }, { t: 1.95, id: 'trueno', vol: 1 }, { t: 3.15, id: 'trueno', vol: 0.7 }, { t: 5.0, id: 'trueno', vol: 0.55 }],
    pantalla: (e, tl) => { cieloAbre(tl, e.toma.dur); },
    textos: [L(3, 2.3, 5.4)],
  },
  {
    // y el cielo que se abrió, visto desde abajo: el mismo valle de la primera toma, ahora bajo la luz roja de la herida, con la
    // grieta reflejada en la nieve y un relámpago que lo blanquea
    id: 'valle_rojo', dur: 3.6, zona: 'a1_paramo', ancla: anclaValle, entra: 0, sale: 0.4, oscuridad: 0.9, hundir: 0.3,
    preparar: (e) => { tiempo(e, { nieve: true }); sinMuerte(e); repisar(e, /^par_suelo$/, 'nieve'); if (e.z) { e.z.objetos = e.z.objetos.filter((o) => !/par_decal|hierba|pasto|juncos|brezo/.test(o.id)); olvidarCubetas(e.z); } despejar(e, 0, 0, 3); },
    cam: [{ t: 0, x: 2.5, y: 2.5, alt: 150, zoom: 0.9, fy: 0.62 }, { t: 3.6, x: 1.5, y: 1.5, alt: 120, c: 'suave' }],
    luces: [
      { id: 'herida', color: [255, 60, 24], claves: [{ t: 0, x: -6, y: -6, z: 500, r: 900, k: 0.5 }, { t: 3.6, k: 0.42 }] },
      { id: 'luna', color: [110, 100, 130], claves: [{ t: 0, x: 0, y: 0, z: 500, r: 900, k: 0.15 }] },
    ],
    sonidos: [{ t: 0.7, id: 'trueno', vol: 0.8 }],
    temblores: [[0.7, 0.5, 2]],
    paso: (_e, _tl, dt) => { nieve(_e, dt, 120); },
    // (la nieve devuelve toda la luz: la noche roja se baja a mano, multiplicada sobre el mundo, y encima la grieta reflejada)
    mundo: (e, tl) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(150,62,58)'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); grietaEnNieve(e, tl, (window as any).__reflejoViejo ? 0.9 : -0.2, (window as any).__reflejoViejo ? 0.9 : -0.2, Math.min(1, tl / 0.6)); },
    pantalla: (_e, tl) => { resplandorArriba(0.4); const u = tl - 0.7; if (u >= 0 && u < 0.3) fogonazo((0.3 - u) / 0.3 * 0.3, '255,200,170'); },
  },
  {
    // la brasa cae, lenta, como un cometa: cruza el cielo del cuadro desde arriba a la izquierda hasta las agujas de Santa Oria
    id: 'cae', dur: 7, zona: 'a1_cementerio', ancla: anclaFachada, objetos: CATEDRAL_ENTERA, entra: 0.3, sale: 0.5, oscuridad: 0.82, hundir: 0.4,
    preparar: (e) => { if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); } },
    cam: [{ t: 0, x: 0, y: 2, alt: 380, zoom: 0.75, fy: 0.52 }, { t: 7, x: 0.6, y: 1.4, alt: 400, c: 'suave' }],
    brasa: [{ t: 0, x: -26, y: 5, z: 820, k: 1, tam: 3.6 }, { t: 6.5, x: 0.5, y: -1.5, z: 470, k: 1, tam: 3.8, c: 'lineal' }, { t: 7, x: 0.5, y: -1.5, z: 462, k: 1, tam: 3.8 }],
    focos: [{ de: 'brasa', r: 360 }, { de: [0, 0], z: 300, r: 400, k: 0.5 }],
    luces: [{ id: 'cielo', color: [255, 60, 24], claves: [{ t: 0, x: -8, y: -8, z: 900, r: 1400, k: 0.35 }, { t: 7, k: 0.25 }] }],
    sonidos: [{ t: 0.3, id: 'brasa_vuela', cine: true }, { t: 3.5, id: 'brasa_vuela', cine: true, vol: 0.7 }],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 4.8, () => soltarCuervos(e, 1, 4, 10)); },
    mundo: (e, _tl, dt) => dibujarCuervos(e, dt),
    pantalla: () => resplandorArriba(0.4),
    textos: [L(4, 1.0, 6.6)],
  },
  {
    // cayó en el claustro: dos hermanos en el patio alzan la cabeza; el golpe los tira, salta la losa y el patio arde
    id: 'claustro', dur: 5.5, zona: 'a1_abadia2', ancla: anclaAbierta, entra: 0.25, sale: 0.15, oscuridad: 0.86, hundir: 0.45, filo: 0.35,
    preparar: (e) => { despejar(e, 0, 0, 6, /muro|arco/); despejar(e, 6, 6, 6.5, /muro|arco/); repisar(e, /^a1_claustro$/, null, 0); },
    cam: [{ t: 0, x: 3, y: 3, alt: 90, zoom: 1.4, fy: 0.55 }, { t: 1.4, x: 2.6, y: 2.6, alt: 96 }, { t: 1.41, x: 1.6, y: 1.6, alt: 46, zoom: 2 }, { t: 5.5, x: 1.3, y: 1.3, alt: 40, c: 'sale' }],
    actores: [
      { ...MONJE('c1', 2.0, -0.6, { mira: [0, 0] }), claves: [{ t: 0, x: 2.0, y: -0.6, mira: [0, 0] }, { t: 1.42, acc: 'morir', ritmo: 1.1, mira: [0, 0] }] },
      { ...MONJE('c2', -0.8, 2.2, { mira: [0, 0] }), claves: [{ t: 0, x: -0.8, y: 2.2, mira: [0, 0] }, { t: 1.42, x: -0.8, y: 2.2, acc: 'herido', dur: 0.8, ritmo: 0.6, mira: [0, 0] }, { t: 2.2, x: -1.6, y: 3.0, c: 'sale', mira: [0, 0] }, { t: 2.3, acc: 'herido', dur: 0.8, ritmo: 0.35, bucle: true, mira: [0, 0] }] },
    ],
    brasa: [{ t: 0, x: 0, y: 0, z: 440, k: 1, tam: 2 }, { t: 1.4, z: 4, k: 1, tam: 2, c: 'entra' }, { t: 5.5, z: 3, k: 0.85, tam: 1.3 }],
    focos: [{ de: 'brasa', r: 280 }],
    luces: [{ id: 'golpe', color: [255, 110, 40], sombra: true, claves: [{ t: 0, x: 0, y: 0, z: 14, r: 100, k: 0 }, { t: 1.4, k: 0 }, { t: 1.45, r: 460, k: 1.5 }, { t: 2.6, r: 260, k: 0.75 }, { t: 5.5, r: 220, k: 0.6 }] }],
    sonidos: [{ t: 1.4, id: 'explosion', vol: 1 }, { t: 1.55, id: 'trueno', vol: 1 }, { t: 1.42, id: 'golpe', cine: true }, { t: 1.42, id: 'sub', cine: true }],
    temblores: [[1.4, 1.0, 9], [1.9, 0.6, 3]],
    paso: (e, tl, dt) => {
      vez(e, 'golpe', tl, 1.4, () => { estallido(e.brasa, (e.ax - e.ay) * 16, (e.ax + e.ay) * 8 - 4, 140, 1.8); piedras(e, 26); charco(e, 'quema', 0, 0, 1.2, 2.4); const m = e.j?.manchas[e.j.manchas.length - 1] as any; if (m) { m.color = '#140a06'; m.pal = 'ceniza'; } });
      vez(e, 'golpe2', tl, 1.55, () => estallido(e.brasa, (e.ax - e.ay) * 16, (e.ax + e.ay) * 8 - 20, 60, 1.2));
      if (tl > 1.4) { e.mem.cx = e.ax; e.mem.cy = e.ay; ceniza(e, dt, 34, true, 1.8); }
    },
    pantalla: (_e, tl) => fogonazo(tl > 1.4 && tl < 1.8 ? (1.8 - tl) / 0.4 * 0.75 : 0, '255,150,70'),
    textos: [L(5, 1.8, 5.4)],
  },
  {
    // y las campanas doblaron solas: el campanil de noche con las tres campanas que se mecen fuerte sin nadie en las sogas, los
    // vitrales que se encienden detrás y los cuervos
    id: 'campanas', dur: 7, zona: 'a1_cementerio', ancla: anclaCampanil, objetos: [...CATEDRAL_ENTERA, ...Array.from({ length: 16 }, (_, i) => 'cine_campanil|s' + i)], entra: 0.2, sale: 0.7, oscuridad: 0.66, hundir: 0.45,
    preparar: (e) => { if (e.z) { catedralEntera(e.z); despejarPiezas(e.z, 'a1_abadia1'); e.mem.camp = ponerCampanil(e, e.ax, e.ay); despejar(e, 2, 2, 3); } },
    cam: [{ t: 0, x: 1.4, y: 1.4, alt: 120, zoom: 1.9, fy: 0.52 }, { t: 3.4, x: 1.2, y: 1.0, alt: 130, c: 'suave' }, { t: 3.41, x: 3.5, y: -1.5, alt: 260, zoom: 1.1 }, { t: 7, x: 4.5, y: -3, alt: 320, c: 'suave' }],
    focos: [{ de: [0, 0], z: 120, r: 260 }],
    luces: [
      { id: 'nave', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: 4, y: -4, z: 200, r: 380, k: 0.4 }, { t: 3.5, z: 320, r: 460, k: 0.8 }, { t: 7, k: 0.65 }] },
      { id: 'luna', color: [130, 150, 210], claves: [{ t: 0, x: 6, y: 6, z: 500, r: 900, k: 0.45 }] },
    ],
    sonidos: [{ t: 0.3, id: 'campana', cine: true }, { t: 1.4, id: 'campana', cine: true, tono: 0.94 }, { t: 2.5, id: 'campana', cine: true, tono: 1.06 }, { t: 3.6, id: 'campana', cine: true, tono: 0.89 }, { t: 4.7, id: 'campana', cine: true }, { t: 5.8, id: 'campana', cine: true, tono: 0.94 }, { t: 3.4, id: 'zumbido', cine: true }],
    temblores: [[0.3, 0.3, 1], [2.5, 0.3, 1], [4.7, 0.3, 1]],
    paso: (e, tl) => { mecer(e.mem.camp, tl, 2.2); vez(e, 'soltar_cuervos', tl, 0.5, () => soltarCuervos(e, 0, 0, 16)); },
    mundo: (e, tl, dt) => { if (e.z) vitralesArden(e.z, Math.min(1, tl / 3.5), 0.5 + 0.5 * Math.min(1, tl / 3.5), tl); dibujarCuervos(e, dt); },
    textos: [L(6, 0.9, 6.6)],
  },
  {
    // al amanecer: la misma nave, vacía; solo quedan las velas donde estaban los hermanos, y del piso suben brasas sin fuego
    id: 'vacia', dur: 8, zona: 'a1_abadia1', ancla: anclaAbierta, objetos: ['cem_velas_sin_llama|tres'], entra: 0.9, sale: 0.7, oscuridad: 0.8, hundir: 0.5,
    preparar: (e) => {
      sinMuerte(e); despejar(e, 0, 0, 4.5, /muro|columna|pilar/); if (!e.z) return;
      olvidarCubetas(e.z); for (const [x, y] of VELAS_HERMANOS) e.z.objetos.push({ id: 'cem_velas_sin_llama', v: 'tres', cx: Math.floor(e.ax + x), cy: Math.floor(e.ay + y), hw: 1, hh: 1, bloquea: false } as any);
    },
    cam: [{ t: 0, x: 4.2, y: 3.4, alt: 44, zoom: 1.6, fy: 0.56 }, { t: 8, x: 1.4, y: 1.0, alt: 56, c: 'suave' }],
    focos: [{ de: [0.3, 0.2], z: 24, r: 260, k: 0.8 }],
    luces: [
      { id: 'alba', color: [140, 150, 190], claves: [{ t: 0, x: -3, y: -4, z: 300, r: 500, k: 0.1 }] },
      { id: 'ascuas', color: [255, 80, 30], sombra: true, claves: [{ t: 0, x: 0.3, y: 0.3, z: 4, r: 120, k: 0 }, { t: 3.5, k: 0 }, { t: 7.5, r: 300, k: 0.7 }] },
    ],
    sonidos: [{ t: 0, id: 'dron_marca', cine: true, vol: 0.6 }],
    paso: (e, tl, dt) => { e.mem.cx = e.ax + 0.3; e.mem.cy = e.ay + 0.3; if (tl > 3.4) ceniza(e, dt, 18 + (tl - 3.4) * 22, true, 4.5); },
    textos: [L(7, 0.9, 7.5)],
  },
  {
    // los que sobrevivieron: la gente del Refugio alrededor del fuego, bajo la ceniza que cae
    id: 'sobrevivientes', dur: 7.5, zona: 'a1_refugio', ancla: anclaFogata, entra: 0.8, sale: 0.6, oscuridad: 0.84, hundir: 0.42, sinClima: ['fx_lluvia'],
    preparar: (e) => { tiempo(e, { ceniza: true }); despejar(e, 0, 0, 4); },
    cam: [{ t: 0, x: 3.8, y: 3.8, alt: 44, zoom: 2.2, fy: 0.56 }, { t: 7.5, x: 2.4, y: 2.4, alt: 40, c: 'suave' }],
    actores: [
      { id: 'odran', tipo: 'sprite', sprite: 'odran', claves: [{ t: 0, x: 2.9, y: 0.5, mira: [0, 0] }] },
      { id: 'lys', tipo: 'sprite', sprite: 'lys', claves: [{ t: 0, x: -0.8, y: 2.9, mira: [0, 0] }] },
      { id: 'brannoc', tipo: 'sprite', sprite: 'brannoc', claves: [{ t: 0, x: -2.8, y: -0.6, mira: [0, 0] }] },
      { id: 'ysolde', tipo: 'sprite', sprite: 'ysolde', claves: [{ t: 0, x: 0.6, y: -2.9, mira: [0, 0] }] },
      { id: 'tomas', tipo: 'sprite', sprite: 'tomas', claves: [{ t: 0, x: 2.3, y: 2.2, mira: [0, 0] }] },
    ],
    focos: [{ de: [0, 0], z: 20, r: 260 }],
    sonidos: [{ t: 0, id: 'organo_sur', cine: true, vol: 0.8 }],
    paso: (e, _tl, dt) => { e.mem.cx = e.ax; e.mem.cy = e.ay; ceniza(e, dt, 18, false, 7); },
    textos: [L(8, 0.9, 7.1)],
  },
  {
    // tú también la tienes: el primer plano del héroe (el grande de la vigilia, el de muestra si no hay partida) en lo oscuro,
    // alumbrado solo por la Marca que late (cine_rostro, como en el cierre del acto 1). Si el grande no llegó a pintarse, va la
    // toma de abajo
    id: 'rostro', dur: 8, entra: 0.4, sale: 0.6,
    omitir: (e) => !(vioRostro = rostroListo(e.heroe)),
    sonidos: [...[0.6, 1.7, 2.8, 3.9, 5.0, 6.1, 7.2].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.8 + i * 0.08 }))],
    pantalla: (e, tl) => {
      ctx.save(); ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H); ctx.restore();
      dibujarRostro(e.heroe, tl, latido(tl - 0.6), Math.min(1, tl / 1.4), true);
      const ch: { x: number; y: number; v: number; s: number }[] = (e.mem.chispas ??= []);
      if (ch.length < 34 && Math.random() < 0.45) ch.push({ x: W * (0.3 + Math.random() * 0.4), y: H, v: 20 + Math.random() * 40, s: Math.random() < 0.3 ? 2 : 1 });
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = ch.length - 1; i >= 0; i--) { const p = ch[i]; p.y -= p.v / 60; p.x += Math.sin(p.y * 0.05 + i) * 0.3; if (p.y < H * 0.35) { ch.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, (p.y - H * 0.35) / (H * 0.3)) * Math.min(1, tl / 1.2); ctx.fillStyle = p.y > H * 0.7 ? '#ffb060' : '#d04018'; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s * 2, p.s * 2); }
      ctx.restore();
    },
    textos: [L(9, 1.4, 7.6)],
  },
  {
    // (sin el grande pintado) alguien de pie junto al fuego, a contraluz; la Marca le late en el brazo
    id: 'tu', dur: 8, omitir: (e) => vioRostro ?? rostroListo(e.heroe), zona: 'a1_refugio', ancla: anclaFogata, entra: 0.6, sale: 0.5, oscuridad: 0.9, hundir: 0.66, filo: 0.8, sinClima: ['fx_lluvia'],
    preparar: (e) => { tiempo(e, { ceniza: true }); despejar(e, 2.6, 0.6, 2.5); despejar(e, 4.5, 2.5, 3); },
    cam: [{ t: 0, x: 3.6, y: 1.8, alt: 36, zoom: 2, fy: 0.58 }, { t: 3.8, x: 3.2, y: 1.3, alt: 32, c: 'suave' }, { t: 3.81, x: 2.9, y: 0.9, alt: 30, zoom: 3 }, { t: 8, x: 2.85, y: 0.85, alt: 28 }],
    actores: [{ id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 2.6, y: 0.6, mira: [0, 0] }] }],
    focos: [{ de: 'heroe', z: 30, r: 150, k: 0.85 }],
    luces: [{ id: 'marca', color: [255, 50, 24], sombra: true, claves: [{ t: 0, x: 2.9, y: 0.8, z: 26, r: 120, k: 0.4 }] }],
    sonidos: [...[0.6, 1.7, 2.8, 3.9, 5.0, 6.1, 7.2].map((t, i) => ({ t, id: 'latido', cine: true, vol: 0.8 + i * 0.08 }))],
    paso: (e, tl, dt) => { const Ls = (e.j as any)?.lucesCine as any[] | undefined; const m = Ls?.find((l) => l.id === 'marca'); if (m) m.k = 0.2 + 0.85 * latido(tl - 0.6); e.mem.cx = e.ax + 2.6; e.mem.cy = e.ay + 0.6; if (latido(tl - 0.6) > 0.8) ceniza(e, dt, 40, true, 0.5); },
    textos: [L(9, 1.2, 7.6)],
  },
  {
    // el fondo del pozo: lo que enterraron los primeros hermanos; algo late debajo de la piedra y abre los ojos
    id: 'pozo', dur: 9.5, zona: 'a1_pozo', ancla: anclaPozo, entra: 1.2, sale: 2.2, oscuridad: 0.86, hundir: 0.5,
    preparar: (e) => despejar(e, 0, 0, 6),
    cam: [{ t: 0, x: 3.4, y: 3.4, alt: 70, zoom: 1.5, fy: 0.62 }, { t: 5.2, x: 2.2, y: 2.2, alt: 110, c: 'suave' }, { t: 5.21, x: 1.6, y: 1.6, alt: 140, zoom: 2.2 }, { t: 9.5, x: 1.2, y: 1.2, alt: 150, c: 'suave' }],
    focos: [{ de: [0, 0], z: 60, r: 320, k: 0.6 }],
    luces: [
      { id: 'sello', color: [255, 50, 20], sombra: true, claves: [{ t: 0, x: 0, y: 0, z: 4, r: 200, k: 0.15 }, { t: 1.5, k: 0.3 }, { t: 6, r: 340, k: 0.9, c: 'entra' }] },
      { id: 'frio', color: [90, 110, 150], claves: [{ t: 0, x: 4, y: 4, z: 260, r: 520, k: 0.28 }] },
    ],
    sonidos: [{ t: 0, id: 'fondo_pozo', cine: true }, { t: 1.6, id: 'latido', cine: true }, { t: 2.7, id: 'latido', cine: true }, { t: 2.2, id: 'trueno', vol: 0.7 }, { t: 3.8, id: 'latido', cine: true }, { t: 4.9, id: 'latido', cine: true, vol: 1.2 }, { t: 6.0, id: 'rugido_jefe', vol: 0.9 }],
    temblores: [[2.2, 0.8, 2], [6.0, 1.0, 3]],
    paso: (e, tl, dt) => {
      const Ls = (e.j as any)?.lucesCine as any[] | undefined; const m = Ls?.find((l) => l.id === 'sello'); if (m && tl > 1.5) m.k *= 0.6 + 0.6 * latido(tl - 1.6);
      e.mem.cx = e.ax; e.mem.cy = e.ay; if (tl > 2) ceniza(e, dt, 6 + tl * 3, true, 2.5);
    },
    mundo: (e, tl) => caraPozo(e, tl, 5.2, latido(tl - 1.6)),
    textos: [L(10, 1.4, 8.8)],
  },
];
/**
 * (12 dic 2026) El prólogo pintado (ui/intro_laminas.ts): tres láminas antes del valle (la primera brasa, los cinco sellos, las
 * siete voces), la de Vesperio que canta de noche antes de que el cielo se abra y la de la astilla antes de "Tú también la
 * tienes". Unos 24 s en total; un clic pasa cada una. `__introSinLaminas` las omite.
 */
const conPrologo = (ts: Toma[], laminas: [string, Toma][]) => { const r = [...ts]; for (const [antes, l] of laminas) { const i = antes ? r.findIndex((t) => t.id === antes) : 0; r.splice(i < 0 ? r.length : i, 0, l); } return r; };
export const GUION_INTRO: Guion = { id: 'intro', acto: 1, espera: vivasListas, alTerminar: soltarVivas, tomas: conPrologo(tomasIntro, [['valle', tomaLamina(1, 5.2)], ['valle', tomaLamina(2, 4.6)], ['valle', tomaLamina(3, 4.6)], ['cielo', tomaLamina(4, 5)], ['rostro', tomaLamina(5, 5)]]) };

// ------------------------------------------------------------------ la llegada al Refugio
/** Dónde queda el héroe en el juego al llegar (lo anota main.ts antes de la película): la última toma termina ahí. */
interface Destino { x: number; y: number; dir: string; thor: [number, number] | null; thorDir?: string; npcs: Npc[] }
let destino: Destino | null = null;
export function prepararLlegada(d: Destino) { destino = d; }
/** El héroe al llegar (relativo a la fogata, que es el ancla de la toma). */
const llegaA = (z: Zona): [number, number] => destino ? [destino.x, destino.y] : anclaFogata(z);
/** Dónde arranca a caminar: hacia la entrada del este, por el camino que viene del páramo. */
const desde = (z: Zona, x: number, y: number): [number, number] => { const e = z.entradas.e ?? [x + 12, y]; const k = 0.62; const q = libreCerca(z, x + (e[0] - x) * k, y + (e[1] - y) * k); return [q[0] + 0.5, q[1] + 0.5]; };

const tomasLlegada: Toma[] = [
  {
    // Santa Oria herida: la fachada en la niebla, los vitrales que todavía laten, los cuervos
    id: 'santa_oria', dur: 8, zona: 'a1_cementerio', ancla: anclaFachada, entra: 1.6, sale: 0.7, oscuridad: 0.6, hundir: 0.5,
    preparar: (e) => { if (e.z) despejarPiezas(e.z, 'a1_abadia1'); },
    cam: [{ t: 0, x: 5, y: 5, alt: 330, zoom: 0.7, fy: 0.52 }, { t: 8, x: 3.4, y: 3.0, alt: 380, c: 'suave' }],
    focos: [{ de: [0, 0], z: 300, r: 440 }],
    primer: [{ id: 'abo_arbol_muerto|retorcido', fx: 0.05, fy: 1.08, par: 1.7 }, { id: 'cem2_cruz_hierro|inclinada', fx: 0.93, fy: 1.12, par: 2.2, mas: 2 }],
    luces: [
      { id: 'nave', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 300, r: 380, k: 0.35 }] },
      { id: 'luna', color: [130, 150, 210], claves: [{ t: 0, x: 6, y: 6, z: 500, r: 900, k: 0.45 }] },
    ],
    sonidos: [{ t: 0, id: 'organo_pozo', cine: true }, { t: 2.5, id: 'campana', cine: true, tono: 0.9, vol: 0.6 }],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 2.6, () => soltarCuervos(e, 0, 0, 10)); },
    mundo: (e, tl, dt) => { if (e.z) vitralesArden(e.z, 1, 0.35 + 0.25 * latido(tl), tl); dibujarCuervos(e, dt); },
    textos: [LL(0, 1.6, 7.6)],
  },
  {
    // el valle que no duerme: los muertos andan por el páramo en la niebla; la cámara pasa por el camino
    id: 'muertos', dur: 8.5, zona: 'a1_paramo', ancla: (z) => { const e = z.entradas.e ?? [z.W * 0.8, z.H / 2]; const q = libreCerca(z, e[0] - 18, e[1] - 6); return [q[0] + 0.5, q[1] + 0.5]; },
    entra: 0.8, sale: 0.8, oscuridad: 0.78, hundir: 0.45,
    preparar: (e) => despejarPies(e, 0, 0, 6),
    cam: [{ t: 0, x: 6, y: 6, alt: 60, zoom: 1.4, fy: 0.55 }, { t: 8.5, x: 1.5, y: 2, alt: 70, c: 'suave' }],
    actores: [
      { id: 'z1', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: -2, y: 3 }, { t: 8.5, x: -0.4, y: 1.4, c: 'lineal' }] },
      { id: 'z2', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: 2.5, y: -1.5 }, { t: 8.5, x: 1.2, y: -0.4, c: 'lineal' }] },
      { id: 'z3', tipo: 'mon', mon: 'penitente', claves: [{ t: 0, x: -3.5, y: -2.4 }, { t: 8.5, x: -2.4, y: -1.0, c: 'lineal' }] },
      { id: 'z4', tipo: 'mon', mon: 'zombi', claves: [{ t: 0, x: 3.6, y: 2.8 }, { t: 8.5, x: 2.2, y: 2.0, c: 'lineal' }] },
    ],
    focos: [{ de: [0, 0], z: 40, r: 320, k: 0.6 }],
    luces: [{ id: 'luna', color: [120, 140, 200], claves: [{ t: 0, x: 4, y: 4, z: 400, r: 700, k: 0.3 }] }],
    sonidos: [{ t: 1.2, id: 'grunido', vol: 0.5 }, { t: 4.6, id: 'grunido', vol: 0.4 }],
    textos: [LL(1, 1.0, 8.0)],
  },
  {
    id: 'acto1', dur: 5.5, entra: 0, sale: 1.0,
    sonidos: [{ t: 0.35, id: 'titulo', cine: true }],
    pantalla: (_e, tl) => cartel(tl, 5.5, 1),
  },
  {
    // la llegada: el héroe y Thor entran caminando por el camino del este hasta el fuego; la cámara baja hasta la vista del
    // juego y se van las franjas: el juego sigue desde este cuadro
    id: 'refugio', dur: 9.5, zona: 'a1_refugio', ancla: llegaA, entra: 1.0, sale: 0, oscuridad: undefined, alJuego: 1.6, antorcha: true,
    preparar: (e) => {
      if (!e.z || !e.j) return;
      // la gente del pueblo donde la puso el juego (y Thor, que llega con el héroe)
      // (los mismos PNJ del juego, no copias: trabajan en su oficio durante la toma y siguen igual al cortar, sin saltar)
      e.j.npcs = destino?.npcs ?? [];
      const [x0, y0] = desde(e.z, e.ax, e.ay), h = e.toma.actores![0];
      const fx = x0 - e.ax, fy = y0 - e.ay, L0 = Math.hypot(fx, fy) || 1, cerca = Math.min(0.9, L0 * 0.1);
      // (a paso parejo, como camina en el juego; el último trecho frena)
      h.claves = [{ t: 0, x: fx, y: fy }, { t: 6.7, x: (fx / L0) * cerca, y: (fy / L0) * cerca, c: 'lineal' }, { t: 7.6, x: 0, y: 0, c: 'sale' }, { t: 7.7, dir: (destino?.dir ?? 's') as any }];
      const tp = destino?.thor ?? [e.ax + 1, e.ay + 0.6], t = e.toma.actores![1];
      t.claves = [{ t: 0, x: fx + 1.2, y: fy + 0.8 }, { t: 6.9, x: (tp[0] - e.ax) * 1.15 + 0.3, y: (tp[1] - e.ay) * 1.15 + 0.3, c: 'lineal' }, { t: 7.8, x: tp[0] - e.ax, y: tp[1] - e.ay, c: 'sale' }, { t: 7.9, dir: (destino?.thorDir ?? 's') as any }];
      const c = e.toma.cam!; const mx = (x0 - e.ax) * 0.5, my = (y0 - e.ay) * 0.5;
      c[0].x = mx; c[0].y = my; c[1].x = 0; c[1].y = 0;
    },
    cam: [{ t: 0, x: 0, y: 0, alt: 60, zoom: 0 }, { t: 7.9, x: 0, y: 0, alt: 0, c: 'suave' }],
    actores: [{ id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 0, y: 0 }] }, { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 1, y: 0.6 }] }],
    sonidos: [{ t: 0.2, id: 'organo_sur', cine: true, vol: 0.6 }],
    paso: (e, _tl, dt) => { if (e.j) actualizarPueblo(e.j, dt); },
  },
];
export const GUION_LLEGADA: Guion = { id: 'llegada', acto: 1, tomas: tomasLlegada, sinEsperarPintor: true };

// ------------------------------------------------------------------ los primeros 10 minutos (11 dic 2026)
// Rick: "los primeros 10 minutos como producto". La intro entera dura unos 86 s y la llegada 31,5 antes de poder mover al héroe.
// Por omisión, la primera vez va la intro corta (unos 19 s: el cielo que se abre, la brasa que cae, el pozo que abre los ojos) y
// al crear un héroe la llegada corta (el cartel del acto y el héroe que llega al fuego, unos 12,7 s, con las dos líneas que hacen
// falta). La intro entera queda en "Ver la intro" del menú. Mismas tomas y mismas líneas: sin texto nuevo.
// `__introCortaViejo` y `__llegadaCortaViejo` vuelven a las enteras (`__primeros10Viejo` apaga todo lo de los primeros 10 minutos).
const p10Viejo = (k: string) => !!(globalThis as any)[k] || !!(globalThis as any).__primeros10Viejo;
export const introCorta = () => !p10Viejo('__introCortaViejo');
export const llegadaCorta = () => !p10Viejo('__llegadaCortaViejo');
const tomaDe = (ts: Toma[], id: string) => ts.find((t) => t.id === id)!;
const tomasIntroCorta: Toma[] = [
  { ...tomaDe(tomasIntro, 'cielo'), dur: 4.8, textos: [L(3, 1.0, 4.5)], sonidos: [{ t: 0, id: 'cielo_abre', cine: true }, { t: 1.95, id: 'trueno', vol: 1 }, { t: 3.15, id: 'trueno', vol: 0.7 }] },
  {
    ...tomaDe(tomasIntro, 'cae'), dur: 5.4, entra: 0.2,
    cam: [{ t: 0, x: 0, y: 2, alt: 380, zoom: 0.75, fy: 0.52 }, { t: 5.4, x: 0.6, y: 1.4, alt: 400, c: 'suave' }],
    brasa: [{ t: 0, x: -26, y: 5, z: 820, k: 1, tam: 3.6 }, { t: 4.9, x: 0.5, y: -1.5, z: 470, k: 1, tam: 3.8, c: 'lineal' }, { t: 5.4, x: 0.5, y: -1.5, z: 462, k: 1, tam: 3.8 }],
    luces: [{ id: 'cielo', color: [255, 60, 24], claves: [{ t: 0, x: -8, y: -8, z: 900, r: 1400, k: 0.35 }, { t: 5.4, k: 0.25 }] }],
    sonidos: [{ t: 0.2, id: 'brasa_vuela', cine: true }, { t: 2.8, id: 'brasa_vuela', cine: true, vol: 0.7 }],
    paso: (e, tl) => { vez(e, 'soltar_cuervos', tl, 3.6, () => soltarCuervos(e, 1, 4, 10)); },
    textos: [L(4, 0.6, 5.0)],
  },
  { ...tomaDe(tomasIntro, 'pozo'), dur: 9, entra: 0.8, sale: 1.8, textos: [L(10, 1.0, 8.4)] },
];
export const GUION_INTRO_CORTA: Guion = { id: 'intro_corta', acto: 1, espera: vivasListas, alTerminar: soltarVivas, tomas: conPrologo(tomasIntroCorta, [['cielo', tomaLamina(1, 4.6)], ['cielo', tomaLamina(2, 4.4, SELLOS_CORTO)], ['cielo', tomaLamina(4, 4.6)], ['pozo', tomaLamina(5, 4.6)]]) };
const tomasLlegadaCorta: Toma[] = [
  // el cartel del acto, con la segunda línea de la carta debajo
  { ...tomaDe(tomasLlegada, 'acto1'), dur: 3.4, entra: 0, sale: 0.6, pantalla: (_e, tl) => cartel(tl, 3.4, 1), textos: [LL(1, 0.3, 3.3)] },
  // (la toma de la llegada más corta: el héroe arranca más cerca del fuego, al mismo paso, y la línea de la Marca, que es la suya)
  {
    ...tomaDe(tomasLlegada, 'refugio'), dur: 7.4, entra: 0.5, alJuego: 1.5,
    preparar: (e) => {
      if (!e.z || !e.j) return;
      e.j.npcs = destino?.npcs ?? [];
      const [x1, y1] = desde(e.z, e.ax, e.ay), x0 = e.ax + (x1 - e.ax) * 0.75, y0 = e.ay + (y1 - e.ay) * 0.75, h = e.toma.actores![0];
      const fx = x0 - e.ax, fy = y0 - e.ay, L0 = Math.hypot(fx, fy) || 1, cerca = Math.min(0.9, L0 * 0.1);
      h.claves = [{ t: 0, x: fx, y: fy }, { t: 5.0, x: (fx / L0) * cerca, y: (fy / L0) * cerca, c: 'lineal' }, { t: 5.8, x: 0, y: 0, c: 'sale' }, { t: 5.9, dir: (destino?.dir ?? 's') as any }];
      const tp = destino?.thor ?? [e.ax + 1, e.ay + 0.6], t = e.toma.actores![1];
      t.claves = [{ t: 0, x: fx + 1.2, y: fy + 0.8 }, { t: 5.2, x: (tp[0] - e.ax) * 1.15 + 0.3, y: (tp[1] - e.ay) * 1.15 + 0.3, c: 'lineal' }, { t: 6.0, x: tp[0] - e.ax, y: tp[1] - e.ay, c: 'sale' }, { t: 6.1, dir: (destino?.thorDir ?? 's') as any }];
      e.toma.cam = [{ t: 0, x: fx * 0.5, y: fy * 0.5, alt: 60, zoom: 0 }, { t: 5.9, x: 0, y: 0, alt: 0, c: 'suave' }];
    },
    actores: [{ id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 0, y: 0 }] }, { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 1, y: 0.6 }] }],
    textos: [L(8, 0.6, 4.6)],
  },
];
/** (la usa también la llegada nueva, ui/peli_intro.ts: el nombre del acto sobre su tierra y esta toma) */
export const tomaRefugioCorta = tomasLlegadaCorta[1];
export const GUION_LLEGADA_CORTA: Guion = { id: 'llegada_corta', acto: 1, tomas: tomasLlegadaCorta, sinEsperarPintor: true };
