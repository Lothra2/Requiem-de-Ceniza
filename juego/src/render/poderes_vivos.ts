// Poderes pintados en vivo, donde el horneado no alcanzaba (Rick, 19 nov 2026: "un rayo de nivel 12 que no funciona
// bien, la combustión de fuego podría verse mejor").
//   - El Rayo saltarín: cada salto es un relámpago de pixel que sigue a los dos cuerpos que une (no una línea fija al
//     sitio donde estaban), con su rama principal, una hebra al lado y bifurcaciones que se abren. Se vuelve a quebrar
//     24 veces por segundo (no en cada cuadro de pantalla: a 144 Hz era ruido), nace grueso y blanco, parpadea al apagarse
//     y revienta en una estrella en el pecho del que recibe. Sin blanco cae a tierra donde se apuntó.
//   - La Combustión: el aire donde se apunta chupa el calor hacia adentro (motas que acuden, un punto que se enciende,
//     el aire que tiembla y un anillo que se cierra en el piso), y a los 0,2 s revienta: fogonazo, una bola de fuego de
//     Doom que crece y se apaga en humo, onda de choque, pedazos de piso y brasas que vuelan, la marca quemada y el piso
//     que sigue ardiendo. El golpe (daño, temblor, sonido y la marca) lo pone el área con `caida` en mundo.ts.
// Todo a puntos enteros del mundo (el grano del juego) y dentro del orden de pintado, salvo los arcos del rayo, que van
// después de la luz como siempre (la noche los apagaba). `__sinPoderesVivos` vuelve a lo de antes para comparar.
import type { Juego, Efecto } from '../juego/mundo';
import { formasVivas } from './formas';
import { E } from '../nucleo/lienzo';
import { bolaFuego, prender } from './fuego_especial';
import { estallido, anilloPiso, chispasLibres } from './energia';
import { lienzoTrabajo } from '../motor/lienzos';
import { HABILIDADES } from '../datos/clases';
import { ponerMancha } from '../juego/mundo';
import { nochePfx, efectoPfx } from './pfx';
import { estiloTajo, estiloTajoDe, tajosVivos } from './tajos';
import { pfxNuevo } from './pfx_nuevos';
import { rayoVivo } from './rayos';
import { burbujaPx } from './burbujas';
import { coronaEn, hayCorona } from './corona';
import { bolaDeFuego, columnaEn, llamasListas, nubeEn, ondaEn, polvoEn, vorticeEn, sitioFx, type ElFx } from './llamas'; // (23 dic 2026: el fuego, el humo y el polvo simulados; `__poderesDisco` lo de antes)
import { cajasDe, type Caja, tapasDe, siluetasTramo, reloj, costo, quedaTapado, gastarTapado } from './bajo_lo_alto';
const CJ_PIEZA = cajasDe('pieza'), CJ_MARCA = cajasDe('marca');
import { seguirTemplario, golpeTemplario, efectoTemplario, ocultoTemplario } from './templario';
import { seguirArcanista, golpeArcanista, efectoArcanista, ocultoArcanista, proyArcanista } from './arcanista';
import { seguirBerserker, golpeBerserker, efectoBerserker, ocultoBerserker } from './berserker';
import { seguirCazadora, golpeCazadora, efectoCazadora, ocultoCazadora } from './cazadora';
import { seguirMonje, golpeMonje, efectoMonje, ocultoMonje } from './monje';
import { seguirDruida, golpeDruida, efectoDruida, ocultoDruida } from './druida';
import { seguirAlquimista, golpeAlquimista, efectoAlquimista, ocultoAlquimista } from './alquimista';
import { seguir3b, fuera3b } from './poderes3b';
import { hayChorro, chorroVivo } from './chorro';
import { hayBestias } from './bestias_luz';
import { seguirEscalones } from './escalones'; // (23 dic: los poderes que se ven crecer con su nivel, `__sinEscalones`)
import { seguir7, vivo7 } from './poderes7';
import { seguirNigromante, golpeNigromante, efectoNigromante, ocultoNigromante } from './nigromante';

type P = [number, number];
/** Azar con semilla (el mismo de electro.ts). */
function azar(s: number) { let x = s | 0; return () => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const poderesVivos = () => !(window as any).__sinPoderesVivos;

// ------------------------------------------------------------------ resplandores (uno por color, hechos una vez)
const halos = new Map<string, HTMLCanvasElement>();
function halo(c: string, c2: string): HTMLCanvasElement {
  const k = c + c2; let s = halos.get(k); if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = 64; const x = s.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, c); g.addColorStop(0.6, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); halos.set(k, s); return s;
}
const haloRayo = () => halo('rgba(170,200,255,0.85)', 'rgba(60,100,255,0.22)');
const haloFuego = () => halo('rgba(255,210,120,0.9)', 'rgba(255,90,20,0.25)');

// ------------------------------------------------------------------ el relámpago de pixel
/** Línea quebrada de a a b por desplazamiento del punto medio: `desv` es cuánto se tuerce respecto del largo. */
function quebrar(a: P, b: P, r: () => number, desv: number, niveles: number): P[] {
  let pts: P[] = [a, b], d = desv;
  for (let n = 0; n < niveles; n++) {
    const out: P[] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, o = (r() - 0.5) * d * l;
      out.push([(p[0] + q[0]) / 2 - (dy / l) * o, (p[1] + q[1]) / 2 + (dx / l) * o], q);
    }
    pts = out; d *= 0.62;
  }
  return pts;
}
/** Suma al camino actual un cuadrado de `g` puntos por cada punto de la línea (Bresenham): un solo fill por capa. */
function trazo(ctx: CanvasRenderingContext2D, pts: P[], g: number, paso = 1, desde = 0, hasta = 1) {
  const h = (g - 1) >> 1, i0 = Math.floor(desde * (pts.length - 1)), i1 = Math.ceil(hasta * (pts.length - 1));
  let n = 0;
  for (let i = Math.max(1, i0 + 1); i <= i1; i++) {
    let x0 = Math.round(pts[i - 1][0]), y0 = Math.round(pts[i - 1][1]); const x1 = Math.round(pts[i][0]), y1 = Math.round(pts[i][1]);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (let s = 0; s < 400; s++) {
      if (n++ % paso === 0) ctx.rect(x0 - h, y0 - h, g, g);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
}
/** Los arcos del Rayo saltarín (efectos `arco_cadena`), después de la luz. */
export function dibujarArcos(ctx: CanvasRenderingContext2D, j: Juego, aP: (x: number, y: number) => [number, number]) {
  for (const e of j.efectos as any[]) if (e.id === 'arco_cadena' && e.x2 !== undefined && e.t >= 0) arcoTapado(ctx, e, aP);
}
/**
 * (7 dic) El rayo va después de la luz (si no, la noche lo apaga), así que no entra en el orden del mundo: cuando la pieza alta que
 * tiene delante (un muro, una casa) pisa su caja, el rayo se arma en un lienzo chico de su tamaño, se le borra la silueta de esa pieza
 * y se pega. Lo que nace o cae detrás de la casa queda detrás; lo de afuera, igual que antes. `__poderesEncima` lo de antes.
 */
function arcoTapado(ctx: CanvasRenderingContext2D, e: any, aP: (x: number, y: number) => [number, number]) {
  if (e.t / (e.dur ?? 0.45) >= 1) return;
  const [ax, ay] = aP(e.x, e.y), [bx, by] = aP(e.x2, e.y2), az = ay - (e.za ?? 34), bz = by - (e.zb ?? 34), M = 72;
  const caja: [number, number, number, number] = [Math.min(ax, bx) - M, Math.min(az, bz, ay, by) - M, Math.max(ax, bx) + M, Math.max(ay, by, az, bz) + M];
  const ts = tapasDe(e.x, e.y, caja); for (const T of tapasDe(e.x2, e.y2, caja)) if (!ts.includes(T)) ts.push(T);
  if (!ts.length || !quedaTapado('arco')) { arco(ctx, e, aP); return; }
  const t0 = reloj(), tg = performance.now();
  // solo lo que cae sobre las piezas pasa por el lienzo chico (el rayo del cielo mide 300 puntos de alto y la casa quizá 80); lo demás
  // se pinta como siempre, con esa caja recortada
  let rx0 = 1e9, ry0 = 1e9, rx1 = -1e9, ry1 = -1e9;
  for (const T of ts) { rx0 = Math.min(rx0, T.l); ry0 = Math.min(ry0, T.t); rx1 = Math.max(rx1, T.r); ry1 = Math.max(ry1, T.b); }
  rx0 = Math.floor(Math.max(rx0, caja[0])); ry0 = Math.floor(Math.max(ry0, caja[1])); rx1 = Math.ceil(Math.min(rx1, caja[2])); ry1 = Math.ceil(Math.min(ry1, caja[3]));
  if (rx1 <= rx0 || ry1 <= ry0) { arco(ctx, e, aP); costo(t0, 'arco'); return; }
  const m = ctx.getTransform(), k = Math.max(1, Math.hypot(m.a, m.b)), w = rx1 - rx0, h = ry1 - ry0, wk = Math.ceil(w * k), hk = Math.ceil(h * k);
  // (los de la arcanista, `suave`, mezclan trazos que tapan con resplandores que se suman: cada cosa en su lienzo y se pega con su modo)
  const capas: [number, GlobalCompositeOperation][] = e.suave ? [[1, 'source-over'], [2, 'lighter'], [3, 'source-over']] : [[0, 'lighter']];
  for (const [capa, modo] of capas) {
    ctx.save(); ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 2e5); ctx.rect(rx0, ry0, w, h); ctx.clip('evenodd'); arco(ctx, e, aP, capa); ctx.restore();
    const { cv, c } = lienzoTrabajo(wk, hk);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, wk, hk);
    c.setTransform(k, 0, 0, k, -rx0 * k, -ry0 * k); c.imageSmoothingEnabled = false;
    arco(c, e, aP, capa);
    c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; siluetasTramo(c, ts, 0, 0, [e.x, e.y], [e.x2, e.y2], [ax, az], [bx, bz]); c.globalCompositeOperation = 'source-over';
    c.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = modo; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, 0, 0, wk, hk, rx0, ry0, wk / k, hk / k); ctx.restore();
  }
  gastarTapado('arco', tg); costo(t0, 'arco');
}
/** `capa` (arcoTapado): 1 solo los trazos, 2 solo los resplandores, 3 solo la estrella de donde pega; sin ella, todo. */
function arco(ctx: CanvasRenderingContext2D, e: any, aP: (x: number, y: number) => [number, number], capa = 0) {
  const c1 = !capa || capa === 1, c2 = !capa || capa === 2, c3 = !capa || capa === 3;
  const dur = e.dur ?? 0.45, u = e.t / dur; if (u >= 1) return;
  const [ax, ay] = aP(e.x, e.y), [bx, by] = aP(e.x2, e.y2);
  const a: P = [ax, ay - (e.za ?? 34)], b: P = [bx, by - (e.zb ?? 34)];
  if (!(window as any).__rayoViejo) { rayoVivo(ctx, e, a, b, haloRayo(), capa, nochePfx()); return; } // (23 dic 2026, render/rayos.ts)
  const nace = e.t < 0.07, tic = Math.floor(e.t * 24), r = azar((e.sem ?? 7) * 977 + tic * 131);
  // se apaga a tirones: algunos golpes de reloj el arco queda casi en nada, como un rayo que vuelve a pegar
  let k = (1 - u) ** 0.7; if (!nace && r() < 0.2) k *= 0.35;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), niv = l > 170 ? 6 : l > 80 ? 5 : 4;
  const princ = quebrar(a, b, r, e.corro ? 0.22 : 0.36, niv), hebra = quebrar(a, b, r, e.corro ? 0.3 : 0.5, niv - 1);
  const ramas: P[][] = [], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0, nr = 2 + Math.floor(r() * 3); i < nr; i++) {
    // (los del corro del Puño de dios se abren solo en lo alto: abajo, a la altura de los cuerpos, barrían al héroe y al blanco)
    const p = princ[2 + Math.floor(r() * Math.max(1, e.corro ? princ.length * 0.5 - 2 : princ.length - 5))], an = ang + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.75), ll = Math.min(64, l * (0.16 + r() * 0.2));
    const fin: P = [p[0] + Math.cos(an) * ll, p[1] + Math.sin(an) * ll], rama = quebrar(p, fin, r, 0.55, 3); ramas.push(rama);
    if (r() < 0.4) { const q = rama[Math.floor(rama.length / 2)], an2 = an + (r() - 0.5) * 1.6, l2 = ll * 0.5; ramas.push(quebrar(q, [q[0] + Math.cos(an2) * l2, q[1] + Math.sin(an2) * l2], r, 0.6, 2)); }
  }
  // a tierra: tres lenguas que corren por el piso desde donde cae
  // (sexta pasada: los del corro no echan lenguas: llegaban a los pies del héroe)
  if (e.suelo && !e.corro) for (let i = 0; i < 3; i++) { const an = r() * 6.283, ll = 14 + r() * 18; ramas.push(quebrar(b, [b[0] + Math.cos(an) * ll, b[1] + 34 * 0 + Math.sin(an) * ll * 0.5], r, 0.6, 3)); }
  // (los de la arcanista, `suave`, tapan en vez de sumarse: de a varios en el mismo blanco la suma llegaba a blanco puro)
  ctx.save(); ctx.globalCompositeOperation = e.suave ? 'source-over' : 'lighter';
  // (el Arco voltaico de la arcanista va violeta, render/arcanista.ts: así no se confunde con el Rayo saltarín)
  const V = !!e.violeta;
  if (!e.chico && c1) { ctx.fillStyle = V ? `rgba(120,60,255,${0.24 * k})` : `rgba(60,95,255,${0.2 * k})`; ctx.beginPath(); trazo(ctx, princ, 5, 2); ctx.fill(); }
  const kh = e.hondo ? 0.4 : e.suave ? 0.8 : 1; // (sexta pasada: los rayitos hondos, sumados entre sí y sobre la arena, llegaban a blanco)
  if (c1) { ctx.fillStyle = V ? `rgba(170,110,255,${(e.chico ? 0.45 : 0.75) * k * kh})` : `rgba(110,150,255,${(e.chico ? 0.45 : 0.75) * k * kh})`; ctx.beginPath(); trazo(ctx, princ, 3); for (const q of ramas) trazo(ctx, q, 2, 1, 0, 0.6); ctx.fill(); }
  if (c1) { ctx.fillStyle = V ? `rgba(210,170,255,${0.6 * k * kh})` : `rgba(160,190,255,${0.6 * k * kh})`; ctx.beginPath(); trazo(ctx, hebra, 1); for (const q of ramas) trazo(ctx, q, 1); ctx.fill(); }
  const chico = !!e.chico; // (los del puño: el alma blanca solo en la rama principal y a media fuerza)
  // (sexta pasada: los rayitos de la onda y del contacto del Puño de dios van con el alma celeste: blancos y de a veinte, a la
  // altura de los pies, dejaban la maraña blanca sobre el blanco)
  // (los de la arcanista, `suave`: el alma celeste y no blanca; sumados sobre los cuerpos los dejaban en blanco)
  ctx.fillStyle = e.hondo ? `rgba(120,150,255,${0.45 * k})` : e.suave ? (V ? `rgba(196,160,255,${Math.min(1, k * 0.8)})` : `rgba(165,186,255,${Math.min(1, k * 0.8)})`) : `rgba(255,255,255,${Math.min(1, k * (chico ? 0.6 : 1.4))})`; if (c1) { ctx.beginPath(); trazo(ctx, princ, nace && !chico ? 2 : 1); if (!chico) for (const q of ramas) trazo(ctx, q, 1, 1, 0, 0.35); ctx.fill(); }
  // donde nace y donde pega: resplandor y una estrella de pixel que late
  // (de día el resplandor del rayo suma menos: el Puño de dios quemaba a blanco)
  ctx.globalCompositeOperation = 'lighter';
  const hr = haloRayo(), kd = (0.4 + 0.6 * nochePfx()) * (e.corro ? 0.55 : 1) * (e.suave ? 0.3 : 1);
  if (!chico && c2) { ctx.globalAlpha = k * 0.6 * kd; ctx.drawImage(hr, a[0] - 8, a[1] - 8, 16, 16); }
  const rb = (chico ? 5 : nace ? 22 : 11) + r() * (chico ? 2 : 4); if (c2) { ctx.globalAlpha = k * (chico ? 0.5 : 0.85) * kd; ctx.drawImage(hr, b[0] - rb, b[1] - rb, rb * 2, rb * 2); }
  // (segunda pasada de la arcanista: el alma y la estrella de sus rayos, `suave`, un escalón más honda: con la luz encima y de a
  // varios sobre el mismo blanco pasaban de 6 % de puntos casi blancos)
  // (y la estrella tapa: se pintaba con el 'lighter' del resplandor de debajo y llegaba a blanco)
  if (e.suave) ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1; ctx.fillStyle = e.suave ? `rgba(165,186,255,${k * 0.85})` : `rgba(255,255,255,${k})`;
  if (chico) ctx.fillStyle = e.suave ? `rgba(150,172,250,${k * 0.8})` : `rgba(200,220,255,${k * 0.8})`;
  const bxr = Math.round(b[0]), byr = Math.round(b[1]), lx = Math.round((chico ? 2 + r() * 2 : (nace ? 9 : 4) + r() * 5) * (e.suave ? 0.6 : 1)), ly = Math.round(lx * 0.7);
  if (!c3) { ctx.restore(); return; }
  ctx.fillRect(bxr - lx, byr, lx * 2 + 1, 1); ctx.fillRect(bxr, byr - ly, 1, ly * 2 + 1);
  if (nace && !chico) { ctx.fillRect(bxr - 1, byr - 1, 3, 3); ctx.fillStyle = `rgba(150,190,255,${k * 0.8})`; for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) ctx.fillRect(bxr + dx, byr + dy, 1, 1); }
  ctx.restore();
}

// ------------------------------------------------------------------ Combustión
/** Segundos desde que se pide hasta que revienta (lo mismo que espera el área del daño en mundo.ts). */
export const COMBUSTION_T0 = 0.2;
interface Trozo { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; reb: number }
interface Comb { det: boolean; tAnt: number; sem: number }
const combs = new WeakMap<object, Comb>();
const trozos: Trozo[] = [];
let tAnt = -1, zonaAnt = '', zonaMat = '';
const R = Math.random;
function estadoComb(e: Efecto): Comb { let c = combs.get(e); if (!c) { c = { det: false, tAnt: 0, sem: Math.floor(R() * 1e6) }; combs.set(e, c); } return c; }

/** Una vez por cuadro (con el reloj del juego): lo que pasa al nacer y al reventar, y los pedazos que vuelan. */
export function seguirPoderes(j: Juego) {
  if (j.zona.id !== zonaAnt) { zonaAnt = j.zona.id; trozos.length = 0; }
  const dt = tAnt < 0 ? 0 : Math.max(0, Math.min(0.05, j.t - tAnt)); tAnt = j.t;
  if (j.zona.id !== zonaMat) { zonaMat = j.zona.id; piezas.length = marcas.length = 0; }
  seguirMateria(j, dt);
  if (!poderesVivos()) return;
  for (const e of j.efectos as Efecto[]) {
    if (e.id !== 'combustion') continue;
    const c = estadoComb(e), esc = e.escala ?? 1;
    if (!(c as any).visto) { (c as any).visto = true; if (!(e as any).sinImplosion) anilloPiso(e.x, e.y, { d: COMBUSTION_T0 + 0.04, r0: 2.6 * esc, r1: 0.15, c: [255, 120, 40], g: 2, a: 0.7 }); }
    if (!c.det && e.t >= COMBUSTION_T0) {
      c.det = true;
      // el golpe: fogonazo, dos ondas, el resplandor de pantalla (lo baja `acc.destellos`) y chispas que saltan
      estallido(e.x, e.y, 18, [255, 140, 50], (sim() ? 0.8 : 1.5) * Math.min(1.4, esc));
      if (sim()) { ondaEn(e.x, e.y, 3 * esc, 'fuego', 0.8); polvoEn(e.x, e.y, 3.3 * esc, null, 0.7, -0.05); } else anilloPiso(e.x, e.y, { d: 0.5, r0: 0.3, r1: 2.9 * esc, c: [255, 190, 90], g: 3.5, a: 0.9 });
      // brasas: suben, se abren y caen despacio
      const nb = Math.round((E.tactil ? 18 : 34) * esc);
      chispasLibres(nb, () => { const an = R() * 6.283, v = 1 + R() * 4.5; return { x: e.x, y: e.y, z: 14 + R() * 26, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: 60 + R() * 170, t: 0, d: 0.7 + R() * 0.9, c: R() < 0.35 ? [255, 230, 150] : R() < 0.6 ? [255, 140, 40] : [230, 70, 20], s: R() < 0.3 ? 3 : 2, reb: 0, g: 120 }; });
      // pedazos de piso y de roca: oscuros, con una cara alumbrada, rebotan una vez
      for (let i = 0, n = Math.round((E.tactil ? 7 : 14) * esc); i < n; i++) { const an = R() * 6.283, v = 2 + R() * 4.5; trozos.push({ x: e.x + Math.cos(an) * 0.3, y: e.y + Math.sin(an) * 0.3, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: 90 + R() * 160, t: 0, d: 1.1 + R() * 0.6, c: R() < 0.5 ? '#2a1d14' : '#3c2a1c', s: R() < 0.35 ? 3 : 2, reb: 1 }); }
      // el piso sigue ardiendo donde reventó
      prender(e.x, e.y, 1.5 * esc);
    }
  }
  for (let i = trozos.length - 1; i >= 0; i--) {
    const q = trozos[i]; q.t += dt; if (q.t > q.d) { trozos.splice(i, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 420 * dt;
    if (q.z < 0) { if (q.reb > 0) { q.z = 0; q.vz = -q.vz * 0.3; q.vx *= 0.45; q.vy *= 0.45; q.reb--; } else { q.z = 0; q.vz = 0; q.vx *= 0.7; q.vy *= 0.7; } }
  }
}
/** Los pedazos que vuelan, en el orden del mundo. */
export function itemsPoderes(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void }[] {
  return itemsMateria(ctx, aP).concat(trozos.map((q) => ({ prof: q.x + q.y + 0.08, draw: () => {
    const [px, py] = aP(q.x, q.y), x = Math.round(px), y = Math.round(py - q.z), a = Math.min(1, (q.d - q.t) * 3);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = q.c; ctx.fillRect(x, y, q.s, q.s);
    // la cara que mira al fuego, al rojo mientras vuela
    ctx.fillStyle = q.t < 0.6 ? '#ff7a2a' : '#6a4a30'; ctx.fillRect(x, y, q.s, 1); ctx.restore();
  } })));
}

/**
 * El aire que tiembla: se copia lo ya pintado debajo (un lienzo de la rueda, nunca la pantalla sobre sí misma) y se
 * vuelve a pegar en tiras de 2 puntos corridas por una onda. `amp` en puntos del mundo; 0 no hace nada.
 */
function calima(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, amp: number, t: number) {
  if (amp < 0.35 || (window as any).__sinCalima || E.tactil) return;
  const m = ctx.getTransform(), sx = Math.round(m.a * (cx - w / 2) + m.e), sy = Math.round(m.d * (cy - h / 2) + m.f), sw = Math.round(w * m.a), sh = Math.round(h * m.d);
  const cv = ctx.canvas; if (sx < 0 || sy < 0 || sx + sw > cv.width || sy + sh > cv.height || sw < 4 || sh < 4) return;
  const lz = lienzoTrabajo(sw, sh); lz.c.clearRect(0, 0, sw, sh); lz.c.drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
  const paso = Math.max(2, Math.round(2 * m.d));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < sh; y += paso) {
    const v = y / sh, borde = Math.sin(v * Math.PI), off = Math.round(Math.sin(y * 0.21 / m.d + t * 23) * amp * m.a * borde);
    if (off) ctx.drawImage(lz.cv, 0, y, sw, paso, sx + off, sy + y, sw, paso);
  }
  ctx.restore();
}

/** Ruido suave por ángulo (lóbulos que hierven): el borde de la bola no es un círculo. */
function borde(sem: number, an: number, t: number) {
  return 0.55 * Math.sin(an * 3 + sem + t * 9) * 0.5 + 0.3 * Math.sin(an * 5 - sem * 1.7 + t * 13) * 0.5 + 0.2 * Math.sin(an * 9 + sem * 2.3 - t * 17) * 0.5;
}
/** Un disco de pixel con el borde roto (filas enteras): `r` radio en x, achatado `ay` en y. */
function disco(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, ay: number, rugo: number, sem: number, t: number) {
  if (r < 0.8) return;
  const ry = r * ay, n = Math.ceil(ry * (1 + rugo)), x0 = Math.round(cx), y0 = Math.round(cy);
  ctx.beginPath();
  for (let y = -n; y <= n; y++) {
    const v = y / (ry * (1 + rugo * 0.5));
    if (Math.abs(v) > 1.25) continue;
    const anI = Math.atan2(v, -1), anD = Math.atan2(v, 1);
    const rI = r * (1 + rugo * borde(sem, anI, t)), rD = r * (1 + rugo * borde(sem, anD, t));
    const k = 1 - v * v; if (k <= 0) continue;
    const xi = Math.round(-Math.sqrt(k) * rI), xd = Math.round(Math.sqrt(k) * rD);
    if (xd >= xi) ctx.rect(x0 + xi, y0 + y, xd - xi + 1, 1);
  }
  ctx.fill();
}
/** ¿Van las hojas simuladas? (render/llamas.ts) */
const sim = () => !(window as any).__poderesDisco && llamasListas();
/** Dibuja la Combustión (lo de pie: el calor que acude, el fogonazo y la bola). Se llama desde el orden del mundo. */
export function dibujarCombustion(ctx: CanvasRenderingContext2D, e: Efecto, px: number, py: number) {
  const c = estadoComb(e), dt = Math.max(0, Math.min(0.05, e.t - c.tAnt)), esc = e.escala ?? 1; c.tAnt = e.t;
  const T0 = COMBUSTION_T0, cy = py - 28 * Math.min(1.3, esc), Rp = 2.4 * 22.6 * esc, sem = c.sem % 97;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (e.t < T0) {
    const u = e.t / T0, r = azar(c.sem);
    // el aire empieza a temblar y a chupar
    calima(ctx, px, cy, Rp * 1.6, 70 * esc, 1.6 * u, e.t);
    ctx.globalCompositeOperation = 'lighter';
    // motas de calor que acuden en espiral al punto, cada una con su raya hacia adentro
    for (let i = 0; i < 40; i++) {
      const an = i * 2.399 + r() * 0.4 + u * (1.2 + r()), d0 = 0.45 + r() * 0.7, ease = 1 - (1 - Math.min(1, u * (0.8 + r() * 0.5))) ** 2;
      const rr = Rp * d0 * (1 - ease), z = (r() - 0.5) * 46 * (1 - ease), cal = Math.min(1, ease * 1.2 + r() * 0.15);
      const x = px + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.5 + z, dx = px - x, dy = cy - y, l = Math.hypot(dx, dy) || 1, cola = Math.min(l, 3 + 9 * ease);
      ctx.fillStyle = `rgba(255,${Math.round(60 + 180 * cal)},${Math.round(10 + 150 * cal * cal)},${Math.min(1, 0.35 + u * 0.8)})`; ctx.beginPath();
      for (let q = 0; q <= cola; q += 1) ctx.rect(Math.round(x - (dx / l) * q), Math.round(y - (dy / l) * q), 1, 1);
      ctx.fill(); if (i % 3 === 0) ctx.fillRect(Math.round(x) - 1, Math.round(y), 2, 2);
    }
    // el punto que se enciende, a punto de reventar
    const rh = 8 + u * u * 26; ctx.globalAlpha = 0.4 + u * 0.6; ctx.drawImage(haloFuego(), px - rh, cy - rh, rh * 2, rh * 2); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ff6a1a'; disco(ctx, px, cy, 1.5 + u * u * 6, 0.9, 0.25, sem, e.t);
    ctx.fillStyle = '#fff2c8'; disco(ctx, px, cy, 0.8 + u * u * 3.5, 0.9, 0.2, sem, e.t);
  } else {
    const s = e.t - T0, Rb = 30 * esc;
    // el calor que tiembla sobre el fuego (antes del fuego: lo ondula lo de atrás, no la llama)
    calima(ctx, px, cy - 24 * esc, Rp * 1.5, 100 * esc, 2 * Math.max(0, 1 - s / 1.5), e.t);
    // el humo: bocanadas oscuras que suben y se abren (debajo de la bola y de la llama)
    ctx.globalCompositeOperation = 'source-over';
    if (s > 0.12 && s < 1.9 && !sim()) { const r = azar(c.sem + 5);
      for (let i = 0; i < 7; i++) { const an = r() * 6.283, v = (s - 0.12) / 1.78, sube = v * (50 + r() * 40) * esc, rr = (6 + r() * 8 + v * 16) * esc;
        ctx.globalAlpha = Math.min(1, (s - 0.12) * 5) * (1 - v) * 0.55; ctx.fillStyle = i % 2 ? '#2a211c' : '#3a2e26';
        disco(ctx, px + Math.cos(an) * Rb * 0.5 * (0.4 + v), cy - 8 * esc - sube + Math.sin(an) * 6, rr, 0.8, 0.3, sem + i * 7, e.t * 0.3); }
      ctx.globalAlpha = 1; }
    // la bola de fuego de Doom: crece, se alimenta un tercio de segundo y se apaga subiendo en humo
    ctx.globalCompositeOperation = 'lighter';
    // (la de la arcanista, segunda pasada: con su alfa, sin sumarse; sumada sobre el blanco lo lavaba, render/arcanista.ts)
    bolaFuego(ctx, e, s, px, py, esc, dt, !!(window as any).__electroSuave);
    // la bola de pixel del estallido: cuatro capas que crecen de golpe y se enfrían de adentro hacia afuera
    if (s < 0.55 && !sim()) {
      const crece = 1 - (1 - Math.min(1, s / 0.09)) ** 3, enfria = Math.max(0, (s - 0.06) / 0.49), r0 = Rb * (0.35 + 0.65 * crece) * (1 + enfria * 0.25), yb = cy - enfria * 22 * esc;
      ctx.globalCompositeOperation = 'source-over';
      const capas: [string, number, number][] = [['#7a1608', 1, 0.75], ['#e0400c', 0.86, 0.95], ['#ff9a22', 0.66, 0.35], ['#ffe27a', 0.46, 0.2], ['#fffbe8', 0.28, 0.05]];
      // cada capa es un racimo de bocanadas (una coliflor, no un disco): las de afuera se abren y suben, el corazón
      // caliente queda corrido arriba
      const rl = azar(c.sem + 9), lob: [number, number, number][] = [[0, 0, 1]];
      for (let i = 0; i < 7; i++) { const an = (i / 7) * 6.283 + rl() * 0.6; lob.push([Math.cos(an) * (0.42 + rl() * 0.2), Math.sin(an) * (0.36 + rl() * 0.2) - 0.08, 0.5 + rl() * 0.22]); }
      capas.forEach(([col, k, fin], i) => { const vive = Math.max(0, 1 - enfria / (1 - fin * 0.4 + 0.0001)); if (vive <= 0) return;
        const rk = r0 * k * (i ? vive ** 0.35 : 1), abre = 0.7 + 0.5 * crece + enfria * 0.4, sube = i * 2.5 * esc;
        ctx.globalAlpha = Math.min(1, vive * 1.6) * (i === 0 ? 0.9 : 1); ctx.fillStyle = col;
        for (let q = 0; q < lob.length; q++) { const [ox, oy, rr] = lob[q]; if (i >= 3 && q > 0 && q % 2) continue;
          disco(ctx, px + ox * r0 * abre * (1 - i * 0.12), yb - sube + oy * r0 * abre * (1 - i * 0.12), rk * (q ? rr : 0.72), 0.9, 0.18 + enfria * 0.2, sem + i * 11 + q * 5, e.t); } });
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'lighter';
    // el fogonazo: el resplandor que abre el golpe y una onda de pixel en el aire
    if (s < 0.16) {
      const v = s / 0.16, rr = (24 + v * 40) * esc;
      ctx.globalAlpha = (1 - v) ** 1.2 * 0.9 * (0.35 + 0.65 * nochePfx()); ctx.drawImage(haloFuego(), px - rr * 2, cy - rr * 2, rr * 4, rr * 4);
      const ra = Math.round((18 + v * 70) * esc); ctx.globalAlpha = (1 - v) * (sim() ? 0 : 0.85); ctx.fillStyle = '#ffd890'; ctx.beginPath();
      for (let i = 0; i < 64; i++) { const an = (i / 64) * 6.283; ctx.rect(Math.round(px + Math.cos(an) * ra), Math.round(cy + Math.sin(an) * ra * 0.6), 2, 2); }
      ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
/** La luz de la Combustión para luces.ts: [radio, intensidad, golpe 0..1] o null. */
export function luzCombustion(e: Efecto): [number, number, number] | null {
  if (!poderesVivos()) return null;
  const esc = e.escala ?? 1, T0 = COMBUSTION_T0;
  if (e.t < T0) { const u = e.t / T0; return [90 + 120 * u * esc, 0.35 * u, 0]; }
  const s = e.t - T0; if (s > 1.8) return null;
  const golpe = Math.max(0, 1 - s / 0.18);
  return [(200 + 110 * golpe) * esc, Math.min(1, 0.55 * (1 - s / 1.8) * (0.85 + 0.15 * Math.sin(s * 37)) + golpe * 0.7), golpe * 0.35];
}

// ================================================================== la materia de cada poder
// (Rick, 19 nov 2026: "cada poder tiene que verse increíble"). Los golpes de sangre, el cuerpo a cuerpo y los proyectiles
// chicos dejaban casi nada después del golpe. mundo.ts anota de qué poder es cada efecto (`e.hab`) y cada golpe que
// conecta (`j.golpesPoder`, solo visual, no se guarda) y acá cada uno suelta su materia: sangre que salpica en abanico y
// cae al piso en gotas que manchan, pedazos de carne que rebotan, el tajo en media luna del color del poder, chispas de
// acero, astillas de flecha, de hueso, de hielo y de vidrio, el haz de luz que baja con sus runas, espinas y enredaderas
// que brotan, la ola de sangre de la Marea roja, grietas en el piso y, en las definitivas, un golpe propio por elemento.
// Todo a puntos enteros y en el orden del mundo. En táctil la mitad de piezas. `__sinMateria` lo apaga para comparar.

type Hab = (typeof HABILIDADES)[number];
const HABS = new Map<string, Hab>(HABILIDADES.map((h) => [h.id, h]));
const conMateria = () => poderesVivos() && !(window as any).__sinMateria;
const KT = () => (E.tactil ? 0.5 : 1);
/** Pieza suelta que vuela: gota (mancha al caer), astilla (gira), trozo (rebota), polvo (bocanada), bebe (va al héroe),
 * hoja (cae meciéndose), burbuja (sube y revienta). */
interface Pz { k: 'gota' | 'astilla' | 'trozo' | 'polvo' | 'bebe' | 'hoja' | 'burbuja'; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; c2?: string; s: number; ang: number; va: number; reb: number; g: number; mancha?: 'sangre' | 'veneno'; luz?: boolean; x0?: number; y0?: number; z0?: number }
/** Marca que dura: tajo, grieta, haz, ola, púa, runas, remolino, estrella, fuente. */
interface Mk { k: 'puf' | 'tajo' | 'choque' | 'fauces' | 'chorro' | 'latido' | 'grieta' | 'haz' | 'ola' | 'pua' | 'runas' | 'remolino' | 'estrella' | 'fuente'; x: number; y: number; t: number; d: number; c: string; c2?: string; esc: number; sem: number; ang?: number; alto?: number; r?: number; pal?: string; ramas?: P[][]; lean?: number; detras?: boolean }
const piezas: Pz[] = [], marcas: Mk[] = [];
const TOPE_P = () => (E.tactil ? 220 : 520);
let jRef: Juego | null = null;
const vistosHab = new WeakSet<object>();
const defHecha = new Map<string, number>();
// (pruebas: t760 deja cada poder limpio, sin lo que soltó el anterior)
((window as any).__limpiadores ??= []).push(() => { piezas.length = marcas.length = trozos.length = 0; defHecha.clear(); });
const rnd = (a: number, b: number) => a + R() * (b - a);
const elige = <T,>(xs: T[]) => xs[Math.floor(R() * xs.length)];

function pz(p: Partial<Pz> & { k: Pz['k']; x: number; y: number }) {
  if (piezas.length >= TOPE_P()) return;
  piezas.push({ z: 0, vx: 0, vy: 0, vz: 0, t: 0, d: 1, c: '#fff', s: 2, ang: 0, va: 0, reb: 0, g: 380, ...p } as Pz);
}
function mk(m: Partial<Mk> & { k: Mk['k']; x: number; y: number; d: number }) { if (marcas.length < (E.tactil ? 40 : 90)) marcas.push({ t: 0, c: '#fff', esc: 1, sem: Math.floor(R() * 1e6), ...m } as Mk); }
/** Rumbo en pantalla de un rumbo del mundo (normalizado). */
function enPantalla(ux: number, uy: number): [number, number] { const sx = ux - uy, sy = (ux + uy) / 2, l = Math.hypot(sx, sy) || 1; return [sx / l, sy / l]; }

// ------------------------------------------------------------------ recetas sueltas
/** Sangre en abanico hacia donde iba el golpe: gotas que caen y manchan, y pedazos que rebotan. */
function sangre(x: number, y: number, z: number, ux: number, uy: number, n: number, trozos: number, fuerza = 1, hueso = false) {
  n = Math.round(n * KT()); trozos = Math.round(trozos * KT());
  for (let i = 0; i < n; i++) { const sp = (R() - 0.5) * 1.3, c = Math.cos(sp), s = Math.sin(sp), vx = ux * c - uy * s, vy = ux * s + uy * c, v = (1.4 + R() * 4.2) * fuerza;
    pz({ k: 'gota', x, y, z: z + rnd(-6, 6), vx: vx * v, vy: vy * v, vz: rnd(20, 150) * fuerza, d: 1.6, c: hueso ? elige(['#cfc6a8', '#9a9078']) : elige(['#9a0a0a', '#c01414', '#6a0606', '#e02a20']), s: R() < 0.25 ? 2 : 1, g: 420, mancha: hueso ? undefined : 'sangre' }); }
  for (let i = 0; i < trozos; i++) { const an = Math.atan2(uy, ux) + (R() - 0.5) * 1.8, v = rnd(1.5, 4) * fuerza;
    pz({ k: hueso ? 'astilla' : 'trozo', x, y, z: z + rnd(-4, 6), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(70, 190), d: rnd(1.6, 2.4), c: hueso ? '#d8d0b4' : elige(['#4a0606', '#6a1010', '#7a2a1c']), c2: hueso ? '#8a8268' : '#b02a20', s: hueso ? 4 : rnd(2, 3.5) | 0, reb: 2, ang: R() * 6, va: rnd(-14, 14), g: 460, mancha: hueso ? undefined : 'sangre' }); }
}
/** Astillas (madera, hueso, hielo, vidrio, piedra) que saltan, giran y rebotan. */
function astillas(x: number, y: number, z: number, n: number, cs: string[], c2: string, v0: number, s = 3, ux = 0, uy = 0, luz = false) {
  n = Math.round(n * KT());
  for (let i = 0; i < n; i++) { const an = ux || uy ? Math.atan2(uy, ux) + (R() - 0.5) * 2.4 : R() * 6.283, v = v0 * rnd(0.4, 1.2);
    pz({ k: 'astilla', x, y, z: z + rnd(-4, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 200), d: rnd(0.9, 1.6), c: elige(cs), c2, s: Math.max(2, Math.round(s * rnd(0.6, 1.2))), reb: 1, ang: R() * 6, va: rnd(-18, 18), g: 480, luz }); }
}
function polvo(x: number, y: number, n: number, c: string, r = 4, sube = 10, abre = 1.2) {
  n = Math.round(n * KT());
  for (let i = 0; i < n; i++) { const an = R() * 6.283, v = rnd(0.2, abre); pz({ k: 'polvo', x: x + Math.cos(an) * 0.2, y: y + Math.sin(an) * 0.2, z: rnd(0, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.5, sube), d: rnd(0.7, 1.3), c, s: rnd(r * 0.7, r * 1.3), g: 0 }); }
}
function hojas(x: number, y: number, n: number, cs = ['#5a7a28', '#8a9a30', '#6a4a1c', '#a8b048']) {
  n = Math.round(n * KT());
  for (let i = 0; i < n; i++) { const an = R() * 6.283, v = rnd(1, 4); pz({ k: 'hoja', x, y, z: rnd(10, 40), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 160), d: rnd(1.6, 2.6), c: elige(cs), s: 2, ang: R() * 6, va: rnd(3, 7), g: 160 }); }
}
function burbujas(x: number, y: number, n: number, r = 0.8, c = '#9ae04a') {
  n = Math.round(n * KT());
  for (let i = 0; i < n; i++) { const an = R() * 6.283, d = R() * r; pz({ k: 'burbuja', x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, z: rnd(0, 10), vx: 0, vy: 0, vz: rnd(14, 40), d: rnd(0.5, 1.1), c, s: R() < 0.4 ? 3 : 2, g: -10 }); }
}
function brasas(x: number, y: number, z: number, n: number, v0 = 3, cs: [number, number, number][] = [[255, 230, 150], [255, 140, 40], [230, 70, 20]]) {
  chispasLibres(Math.round(n * KT()), () => { const an = R() * 6.283, v = rnd(0.5, v0); return { x, y, z: z + rnd(-4, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(40, 160), t: 0, d: rnd(0.4, 0.9), c: elige(cs), s: R() < 0.3 ? 3 : 2, reb: 0, g: 160 }; });
}
/** Grieta en el piso: ramas quebradas desde el centro, que se abren de golpe y se apagan despacio. */
function grieta(x: number, y: number, esc: number, d: number, c2?: string) {
  const r = azar(Math.floor(R() * 1e6)), ramas: P[][] = [], n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) { let an = (i / n) * 6.283 + r() * 0.6, px = 0, py = 0; const ra: P[] = [[0, 0]], pasos = 3 + Math.floor(r() * 4 * Math.min(1.6, esc));
    for (let s = 0; s < pasos; s++) { const l = (4 + r() * 6) * esc; an += (r() - 0.5) * 0.9; px += Math.cos(an) * l; py += Math.sin(an) * l * 0.5; ra.push([px, py]);
      if (r() < 0.3 && s > 0) { const an2 = an + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.6), l2 = (4 + r() * 6) * esc; ramas.push([[px, py], [px + Math.cos(an2) * l2, py + Math.sin(an2) * l2 * 0.5]]); } }
    ramas.unshift(ra); }
  mk({ k: 'grieta', x, y, d, esc, ramas, c2 });
}
/** El haz de luz que baja del cielo y pega en el piso con su runa. */
function haz(x: number, y: number, esc: number, d: number, retraso = 0, c = '#ffe8a0') { mk({ k: 'haz', x, y, d: d + retraso, t: -retraso, esc, c }); }
function puas(x: number, y: number, n: number, radio: number, pal: string, alto: number, d: number, anillo = false, retraso = 0) {
  n = Math.max(3, Math.round(n * (E.tactil ? 0.6 : 1)));
  for (let i = 0; i < n; i++) { const an = anillo ? (i / n) * 6.283 + R() * 0.3 : R() * 6.283, rr = anillo ? radio * rnd(0.85, 1.1) : Math.sqrt(R()) * radio;
    mk({ k: 'pua', x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, d: d + retraso, t: -retraso - (anillo ? 0 : R() * 0.12), pal, alto: alto * rnd(0.6, 1.25), lean: Math.cos(an) * rnd(0.1, 0.5), esc: 1 }); }
}
/** Estalla en el aire una estrella de pixel (impactos de luz, de rayo y de acero). */
function estrella(x: number, y: number, alto: number, c: string, r = 6, d = 0.18) { mk({ k: 'estrella', x, y, d, c, r, alto }); }

/** El reventón de pixel de un proyectil al pegar: capas del elemento que crecen de golpe y se enfrían de adentro afuera. */
const PAL_PUF: Record<string, string[]> = { fuego: ['#7a1608', '#e0400c', '#ff9a22', '#ffe27a', '#fffbe8'], frio: ['#2a4a7a', '#4a8ac8', '#9ad4ff', '#e0f6ff', '#ffffff'], veneno: ['#1e3a0c', '#3a7a18', '#7ac838', '#c8ff70', '#f0ffd0'],
  luz: ['#7a5a10', '#c89a28', '#ffd860', '#fff4c0', '#ffffff'], sombra: ['#14081e', '#3a1466', '#7a3ac8', '#c08aff', '#f0e0ff'], rayo: ['#1a2a7a', '#3a5ad8', '#8ab0ff', '#d8e4ff', '#ffffff'], rayo_hondo: ['#10164a', '#22309a', '#3a5ad8', '#7a9aff', '#b4c6ff'], sangre: ['#3a0404', '#7a0808', '#c01414', '#ff5a40', '#ffd0c0'] };
const EL_PUF: Record<string, ElFx> = { fuego: 'fuego', frio: 'frio', veneno: 'veneno', luz: 'luz', sombra: 'sombra', rayo: 'rayo', rayo_hondo: 'gas', sangre: 'sangre' };
function puf(x: number, y: number, alto: number, el: string, esc = 1) { if (el === 'sangre' && hayCorona()) { coronaEn(x, y, 0.5 * esc, 'sangre', { alto: 9 + 7 * esc, d: 0.28, z: alto * 0.8, fino: true, gotas: 12 }); return; } if (EL_PUF[el] && !(window as any).__poderesDisco && bolaDeFuego(x, y, 15.5 * esc, EL_PUF[el], { z: alto })) return; if (PAL_PUF[el]) mk({ k: 'puf', x, y, d: 0.32, alto, pal: el, esc }); }
// ------------------------------------------------------------------ qué suelta cada golpe
const FLECHA = /flecha|virote|andanada|racimo|lluvia|torreta|jabalina/;
const MELEE = new Set(['golpe', 'carga', 'salto', 'torbellino']);
function materiaGolpe(ev: any, k: number) {
  // (sexta pasada) lo que reparte la onda del Puño de dios no revienta como el puño: cada uno de los tres aros pegaba a cada
  // blanco con su onda de choque, sus tres rayos a tierra y su reventón, y la maraña dejaba al blanco en blanco puro
  if (ev.area && ev.hab === 'puno_dios' && !(window as any).__blancoQuinta) {
    chispasLibres(Math.round(4 * KT()), () => { const an = R() * 6.283, v = rnd(1.5, 4); return { x: ev.x, y: ev.y, z: ev.alto * rnd(0.3, 0.9), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(30, 100), t: 0, d: rnd(0.14, 0.26), c: R() < 0.5 ? [120, 150, 255] : [70, 90, 220], s: 2, reb: 1 }; });
    sangre(ev.x, ev.y, ev.alto, ev.ux, ev.uy, 5, ev.mata ? 1 : 0, 0.8, ev.hueso); return;
  }
  const hb = HABS.get(ev.hab) ?? (ev.hab === 'orbe_glacial_esquirla' ? HABS.get('orbe_glacial') : undefined), el: string = ev.elem, z = ev.alto;
  const tipo = hb?.tipo ?? (ev.hab === 'ataque' ? 'golpe' : 'proyectil'), melee = MELEE.has(tipo), flecha = FLECHA.test(ev.hab) || /flecha|virote/.test(hb?.efecto ?? '');
  if ((tipo === 'area' || tipo === 'trampa' || tipo === 'maldicion') && hb?.duracion) k *= 0.4; // (lo que pega cada medio segundo, más contenido)
  const fuerte = ev.crit || ev.mata, sub = ev.parte !== undefined && ev.parte < 2, f = (fuerte ? 1.4 : 1) * (sub ? 0.7 : 1) * k;
  const [sx, sy] = enPantalla(ev.ux, ev.uy), col = hb?.color ?? '#e0e0e0';
  // el tajo en media luna, del color del poder (lo dibuja el filo, no un sprite)
  // (tercera pasada: la media luna del blanco es del estilo del golpe, el doble de grande, cuerpo oscuro, color y filo)
  const et = tajosVivos() ? (melee && jRef ? estiloTajoDe(ev.hab, jRef) : estiloTajo(ev.hab)) : null;
  // los puños del monje no cortan: revientan en una onda de choque de su elemento (anillos de canto, rayas que salen y la
  // estrella del contacto), con el aro en el piso
  if (melee && (et?.forma === 'puno' || et?.forma === 'escudo')) { choque(ev, et, fuerte, z); if (et.forma === 'escudo') { estrella(ev.x, ev.y, z + 4, '#ffffff', 13, 0.2); astillas(ev.x, ev.y, z, 6, ['#c8ccd8', '#ffffff'], '#363a46', 4, 2, ev.ux, ev.uy, true); j0Sacude(0.25); } return; }
  // la Mordida: dos hileras de colmillos que se cierran sobre el blanco, carne arrancada y la vida que vuelve al lobo
  if (melee && et?.forma === 'mordida') {
    if (!hayBestias()) mk({ k: 'fauces', x: ev.x, y: ev.y, d: 0.42, c: et.medio, c2: et.filo, pal: et.cuerpo, esc: fuerte ? 1.3 : 1.1, ang: Math.atan2(sy, sx), alto: z });
    sangre(ev.x, ev.y, z, ev.ux, ev.uy, 22 * f, fuerte ? 5 : 3, 1.2, ev.hueso); puf(ev.x, ev.y, z, 'sangre', fuerte ? 1.2 : 0.9);
    if (!ev.hueso) ponerMancha(jRef!, { x: ev.x + ev.ux * 0.5, y: ev.y + ev.uy * 0.5, r: 0.55, color: '#6a0a0a', t: 0, tipo: 'sangre', forma: 'salpicadura', ang: Math.atan2(ev.uy, ev.ux), sem: Math.floor(R() * 8), pal: 'rojo' });
    if (ev.hab !== 'ataque') for (let i = 0, n = Math.round(10 * KT()); i < n; i++) pz({ k: 'bebe', x: ev.x, y: ev.y, z, x0: ev.x + rnd(-0.25, 0.25), y0: ev.y + rnd(-0.25, 0.25), z0: z + rnd(-6, 6), d: rnd(0.4, 0.65), t: 0.1 + i * 0.025, c: elige(['#e01818', '#ff4a3a', '#a00808']), s: 2, g: 0 });
    j0Sacude(0.18); return;
  }
  if (melee && tipo !== 'torbellino' && !(et?.forma === 'garra' && hayBestias())) mk({ k: 'tajo', x: ev.x, y: ev.y, d: et ? Math.max(0.3, et.dur + 0.08) : 0.3, c: et ? et.medio : el === 'sangre' ? '#e01820' : el === 'luz' ? '#ffe070' : col, c2: et ? et.filo : el === 'fisico' ? '#f4f0e8' : '#fff4e0', pal: et?.cuerpo, esc: (fuerte ? 1.35 : 1) * (tipo === 'carga' ? 1.25 : 1) * (ev.parte !== undefined ? 1.1 : 1) * (et ? 0.75 + et.k * 0.45 + et.ancho * 0.012 : 1), ang: Math.atan2(sy, sx) + (ev.parte !== undefined ? (ev.parte % 2 ? -1 : 1) : R() < 0.5 ? -1 : 1) * rnd(0.35, 0.8), alto: z - (ev.parte ?? 1) * 4 + 4, r: ev.parte !== undefined ? (ev.parte % 2 ? -1 : 1) : R() < 0.5 ? 1 : -1, lean: et?.forma === 'garra' ? 3 : et?.extra === 'rasgar' ? 3 : 1 });
  // las chispas del contacto, del color del golpe, abiertas hacia donde iba el golpe
  if (et && melee) { const c = hexRgb(et.filo), c2 = hexRgb(et.medio); chispasLibres(Math.round((fuerte ? 12 : 6) * KT() * k), () => { const an = Math.atan2(ev.uy, ev.ux) + (R() - 0.5) * 1.7, v = rnd(2.5, 6); return { x: ev.x, y: ev.y, z: z + rnd(-6, 6), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(30, 150), t: 0, d: rnd(0.18, 0.4), c: R() < 0.4 ? c : c2, s: 2, reb: 1 }; }); if (fuerte) estrella(ev.x, ev.y, z, et.filo, 11, 0.2); }
  // los picotazos de los cuervos y los halcones: plumas que caen meciéndose y un hilo de sangre
  if (tipo === 'cuervos') { const halcon = ev.hab === 'cielo_halcones'; hojas(ev.x, ev.y, 4, halcon ? ['#c8a070', '#f0e0c0', '#6a4a2a'] : ['#0c0a10', '#2a2434', '#4a4458']); sangre(ev.x, ev.y, z, ev.ux, ev.uy, 5, 0, 0.8, ev.hueso); if (fuerte) estrella(ev.x, ev.y, z, '#fff6d8', 6, 0.14); return; }
  if (el === 'sangre' || (hb?.elem === 'sangre')) {
    sangre(ev.x, ev.y, z, ev.ux, ev.uy, 16 * f + (tipo === 'nova' ? -6 : 0), fuerte ? 4 : 2, 1, ev.hueso);
    if (!ev.hueso && !sub) ponerMancha(jRef!, { x: ev.x + ev.ux * 0.7, y: ev.y + ev.uy * 0.7, r: 0.5 + (fuerte ? 0.35 : 0), color: '#6a0a0a', t: 0, tipo: 'sangre', forma: 'salpicadura', ang: Math.atan2(ev.uy, ev.ux), sem: Math.floor(R() * 8), pal: 'rojo' });
    // la Sangría bebe: hilos de sangre que vuelven al arma del héroe
    if (ev.hab === 'sangria' || ev.hab === 'ejecucion' || ev.hab === 'rio_carmesi') for (let i = 0, n = Math.round(9 * KT()); i < n; i++) pz({ k: 'bebe', x: ev.x, y: ev.y, z, x0: ev.x + rnd(-0.3, 0.3), y0: ev.y + rnd(-0.3, 0.3), z0: z + rnd(-8, 8), d: rnd(0.35, 0.6), t: -i * 0.025, c: elige(['#e01818', '#ff4a3a', '#a00808']), s: 2, g: 0 });
    return;
  }
  if (el === 'fisico' && !flecha) {
    if (melee) { chispasLibres(Math.round((fuerte ? 9 : 5) * KT() * k), () => { const an = Math.atan2(ev.uy, ev.ux) + (R() - 0.5) * 2, v = rnd(2, 5); return { x: ev.x, y: ev.y, z: z + rnd(-4, 6), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(40, 140), t: 0, d: rnd(0.2, 0.4), c: [255, 220, 150], s: 2, reb: 1 }; });
      sangre(ev.x, ev.y, z, ev.ux, ev.uy, 8 * f, fuerte ? 2 : 0, 0.9, ev.hueso); if (tipo === 'carga' || fuerte) estrella(ev.x, ev.y, z, '#fff6d8', fuerte ? 8 : 6); }
    else { polvo(ev.x, ev.y, 2, '#8a7a60', 3, 8); astillas(ev.x, ev.y, z, 4 * f, ['#a09888', '#6a6258'], '#3a342c', 3, 2); }
    return;
  }
  if ((tipo === 'proyectil' || tipo === 'bomba' || tipo === 'golpe') && !flecha && el !== 'fisico' && !sub) puf(ev.x, ev.y, z, el, (fuerte ? 1.3 : 1) * (hb?.explota ? 1.4 : 1));
  if (flecha) { estrella(ev.x, ev.y, z, '#fff6d8', fuerte ? 7 : 5, 0.14); polvo(ev.x, ev.y, 1, '#8a7a60', 3, 10, 0.5); astillas(ev.x, ev.y, z, 9 * f, ['#8a6a40', '#c8a878', '#5a4228'], '#2a1c10', 3.5, 3, -ev.ux, -ev.uy); if (el === 'fisico') sangre(ev.x, ev.y, z, ev.ux, ev.uy, 9 * f, fuerte ? 1 : 0, 0.9, ev.hueso); if (el === 'fuego') brasas(ev.x, ev.y, z, 8 * f); if (el === 'frio') astillas(ev.x, ev.y, z, 5 * f, ['#e4f6ff', '#9ad4ff'], '#5a8ab0', 3, 2, 0, 0, true); if (el === 'rayo') estrella(ev.x, ev.y, z, '#c8d8ff', 7); return; }
  if (el === 'luz') { estrella(ev.x, ev.y, z, '#fff0a8', fuerte ? 9 : 6, 0.22); astillas(ev.x, ev.y, z, 5 * f, ['#fff4c0', '#ffd860'], '#a07820', 2.5, 2, 0, 0, true);
    if ((melee || ev.hab === 'saeta_fe' || ev.hab === 'espadas_votivas' || ev.hab === 'lanza_espiritu') && marcas.filter((m) => m.k === 'haz').length < 6) haz(ev.x, ev.y, melee ? 0.7 : 0.5, 0.45);
    return; }
  if (el === 'frio') { astillas(ev.x, ev.y, z, 7 * f, ['#f0faff', '#bfe6ff', '#86c4f0'], '#3a6a98', 3.4, 3, ev.ux, ev.uy, true); polvo(ev.x, ev.y, 2, '#cfe8f4', 3, 14, 0.6); return; }
  if (el === 'fuego') { brasas(ev.x, ev.y, z, 10 * f, 3.5); polvo(ev.x, ev.y, 1, '#2a2420', 4, 26, 0.4); return; }
  if (el === 'veneno') { for (let i = 0, n = Math.round(7 * f * KT()); i < n; i++) { const an = R() * 6.283, v = rnd(1, 3.5); pz({ k: 'gota', x: ev.x, y: ev.y, z, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(40, 140), d: 1.4, c: elige(['#8fe04a', '#5ab828', '#c8ff70']), s: R() < 0.3 ? 2 : 1, g: 420, mancha: 'veneno' }); } burbujas(ev.x, ev.y, 3, 0.4); return; }
  if (el === 'sombra') { if (/hueso|osario|dientes|espiral/.test(ev.hab) || /hueso/.test(hb?.efecto ?? '')) astillas(ev.x, ev.y, z, 8 * f, ['#e8e0c8', '#c8bea0', '#a89e80'], '#4a4436', 4, 3, ev.ux, ev.uy);
    polvo(ev.x, ev.y, 2, '#2a1440', 4, 18, 0.5); return; }
  if (el === 'rayo') { chispasLibres(Math.round(6 * f * KT()), () => { const an = R() * 6.283, v = rnd(2, 5); return { x: ev.x, y: ev.y, z, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(30, 120), t: 0, d: rnd(0.15, 0.3), c: [200, 220, 255], s: 2, reb: 1 }; }); if (melee) estrella(ev.x, ev.y, z, '#d8e4ff', 8); }
}

/** El golpe de puño en el blanco: dos o tres anillos de choque de canto que se abren, rayas que salen hacia donde iba el
 * golpe, la estrella del contacto, el aro en el piso y lo del elemento (rayo, fuego, piedra, eco, luz). */
function j0Sacude(v: number) { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); }
function choque(ev: any, et: NonNullable<ReturnType<typeof estiloTajo>>, fuerte: boolean, z: number) {
  const [sx, sy] = enPantalla(ev.ux, ev.uy), ang = Math.atan2(sy, sx), k = (fuerte ? 1.3 : 1) * (0.85 + et.k * 0.25), ex = et.extra;
  const anillos = ex === 'eco' ? 3 : 2;
  for (let i = 0; i < anillos; i++) mk({ k: 'choque', x: ev.x, y: ev.y, d: 0.26 + i * 0.04, t: -i * (ex === 'eco' ? 0.08 : 0.035), c: et.medio, c2: et.filo, pal: et.cuerpo, esc: k * (1 - i * 0.18), ang, alto: z, r: i });
  estrella(ev.x, ev.y, z, (window as any).__blancoViejo ? et.filo : et.medio, Math.round(9 * k), 0.16);
  anilloPiso(ev.x, ev.y, { d: 0.35, r0: 0.2, r1: 1.4 * k, c: hexRgb(et.medio), g: 2, a: 0.65 });
  const c = hexRgb(et.filo), c2 = hexRgb(et.medio);
  chispasLibres(Math.round((fuerte ? 12 : 7) * KT()), () => { const an = Math.atan2(ev.uy, ev.ux) + (R() - 0.5) * 1.4, v = rnd(3, 6.5); return { x: ev.x, y: ev.y, z: z + rnd(-5, 5), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(20, 110), t: 0, d: rnd(0.15, 0.32), c: R() < 0.5 ? c : c2, s: 2, reb: 1 }; });
  // (los rayos a tierra del puño son chicos: arco fino, sin el resplandor grande ni la luz de 220 puntos del rayo en cadena)
  if (ex === 'rayo') { const viejo = (window as any).__blancoViejo; for (let i = 0, nr = ev.hab === 'puno_dios' && !(window as any).__blancoQuinta ? 1 : fuerte ? 3 : 2; i < nr; i++) { const an = Math.atan2(ev.uy, ev.ux) + (R() - 0.5) * 1.6, d = rnd(1, 1.8); jRef!.efectos.push({ id: 'arco_cadena', x: ev.x, y: ev.y, x2: ev.x + Math.cos(an) * d, y2: ev.y + Math.sin(an) * d, t: 0, dir: 0, escala: 1, z: 0, dur: 0.18, za: z, zb: 2, suelo: true, chico: !viejo, hondo: ev.hab === 'puno_dios' && !(window as any).__blancoQuinta, sem: Math.floor(R() * 1e6) } as any); } }
  else if (ex === 'fuego') { puf(ev.x, ev.y, z, 'fuego', 1.1 * k); brasas(ev.x, ev.y, z, 14, 4); }
  else if (ex === 'piedra') { astillas(ev.x, ev.y, z, 12, ['#8a7a62', '#a09078', '#5a4e40', '#c0ac8a'], '#2a2018', 4, 3, ev.ux, ev.uy); polvo(ev.x, ev.y, 5, '#8a7a62', 5, 12, 1.4); }
  else if (ex === 'eco') polvo(ev.x, ev.y, 3, '#9ab0d8', 4, 10, 1);
  // (sexta pasada: el del Puño de dios revienta en azul hondo, sin las dos capas blancas del reventón del rayo)
  if (et.medio === '#c8d8ff' || ev.hab === 'puno_dios') puf(ev.x, ev.y, z, ev.hab === 'puno_dios' && !(window as any).__blancoQuinta ? 'rayo_hondo' : 'rayo', 1.2);
  sangre(ev.x, ev.y, z, ev.ux, ev.uy, 6, fuerte ? 1 : 0, 1, ev.hueso);
}

// ------------------------------------------------------------------ lo que nace con cada efecto de un poder
function materiaEfecto(j: Juego, e: Efecto & { hab?: string }) {
  const hb = HABS.get(e.hab!); if (!hb) return;
  if ((e.hab === 'sol_negro' || e.hab === 'muro_fuego') && fuera3b(e.hab)) return; // (13 dic, tercera vuelta: la bola de la Combustión y sus aros no van con estos dos, render/poderes3b.ts)
  const h = j.heroe, enHeroe = Math.hypot(e.x - h.x, e.y - h.y) < 0.6, id = hb.id;
  // las definitivas: un golpe propio por elemento, una vez por lanzada (las de proyectil y bomba, donde revientan)
  if (hb.definitiva && !((hb.tipo === 'proyectil' || hb.tipo === 'bomba') && enHeroe) && j.t - (defHecha.get(id) ?? -9) > 0.9) { defHecha.set(id, j.t); definitiva(j, hb, e.x, e.y); }
  if (id === 'marea_roja' && enHeroe) { ola(e.x, e.y, hb.radio ?? 3.5, 0.55); return; }
  // los cadáveres del nigromante: revientan en hueso y carne, el Festín se los bebe, la Ofrenda revienta a los siervos
  if (hb.efecto === 'cadaver' && (e.id === 'estallido_cadaver' || e.id === 'prision_hueso')) { cadaver(j, e.x, e.y, id); return; }
  // fin de una carga o un salto: el piso se raja, polvo y piedras (de sangre el Torrente)
  if ((e.id === 'polvo_carga' || e.id === 'onda_aterrizaje') && (hb.tipo === 'carga' || hb.tipo === 'salto')) {
    const sg = hb.elem === 'sangre';
    grieta(e.x, e.y, hb.tipo === 'carga' ? 1.7 : 1.2, 2, sg ? '#ff3020' : undefined);
    if (hb.tipo === 'carga') { estrella(e.x, e.y, 30, sg ? '#ffb0a0' : '#fff6d8', 12, 0.22); (j as any).patada = { dx: 0, dy: 1, k: 6, t: performance.now() }; /* el golpe seco de la llegada (lo baja acc.temblor) */ }
    polvo(e.x, e.y, hb.tipo === 'carga' ? 11 : 7, sg ? '#5a1010' : '#8a7a62', 6, 16, 2.8);
    astillas(e.x, e.y, 4, 10, ['#6a5a48', '#8a7a62', '#4a3e30'], '#2a2018', 4.5, 3);
    if (sim()) { polvoEn(e.x, e.y, hb.tipo === 'carga' ? 3 : 2.4, null, 0.95); if (sg) ondaEn(e.x, e.y, 2.4, 'sangre', 0.5); } else anilloPiso(e.x, e.y, { d: 0.45, r0: 0.3, r1: 2.6, c: sg ? [220, 30, 30] : [230, 210, 170], g: 3, a: 0.7 });
    if (sg) { sangre(e.x, e.y, 18, 0, 0, 0, 0); for (let i = 0; i < 14 * KT(); i++) { const an = R() * 6.283, v = rnd(1.5, 4.5); pz({ k: 'gota', x: e.x, y: e.y, z: 14, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(90, 220), d: 1.8, c: elige(['#9a0a0a', '#c01414', '#e02a20']), s: 2, g: 420, mancha: 'sangre' }); } ponerMancha(j, { x: e.x, y: e.y, r: 1.1, color: '#5a0808', t: 0, tipo: 'sangre', forma: 'charco', rmax: 1.4, sem: Math.floor(R() * 8), pal: 'rojo' }); }
    j.sacudida = Math.max(j.sacudida, 0.4); return;
  }
  // los frascos del alquimista: el vidrio que estalla y lo que traía adentro
  if (hb.tipo === 'bomba' && !enHeroe && !/suelo_ardiente|crater|nube/.test(e.id)) {
    astillas(e.x, e.y, 30, 18, ['#e8faff', '#a8dcef', '#ffffff', '#7ab8d0'], '#4a7890', 4.5, 5, 0, 0, true); puf(e.x, e.y, 22, hb.elem === 'fisico' ? 'fuego' : hb.elem, 1.6);
    if (hb.elem === 'fuego') brasas(e.x, e.y, 20, 18, 4.5);
    if (hb.elem === 'frio') astillas(e.x, e.y, 20, 10, ['#f0faff', '#bfe6ff'], '#3a6a98', 4, 3, 0, 0, true);
    if (hb.elem === 'veneno') { for (let i = 0; i < 14 * KT(); i++) { const an = R() * 6.283, v = rnd(1, 4); pz({ k: 'gota', x: e.x, y: e.y, z: 20, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 180), d: 1.5, c: elige(['#8fe04a', '#5ab828', '#c8ff70']), s: R() < 0.3 ? 2 : 1, g: 420, mancha: 'veneno' }); } burbujas(e.x, e.y, 8, 1); }
    if (hb.elem === 'rayo') estrella(e.x, e.y, 20, '#d8e4ff', 10, 0.25);
    return;
  }
  // columnas de luz y castigos de un poder de luz: el haz que baja
  if (hb.elem === 'luz' && /pilar_luz|castigo|columna/.test(e.id) && !hb.definitiva && marcas.filter((m) => m.k === 'haz').length < 8) { haz(e.x, e.y, Math.min(1.4, 0.8 * (e.escala ?? 1)), 0.6); mk({ k: 'runas', x: e.x, y: e.y, d: 0.9, c: '#ffd860', r: 1.1 * (e.escala ?? 1) }); return; }
  // espinas y raíces del druida
  if (e.id === 'estallido_enredaderas' && !hb.definitiva) { puas(e.x, e.y, 9, Math.min(3, (hb.radio ?? 2.5) * 0.8), 'espina', 18, 1.2); hojas(e.x, e.y, 8); return; }
  // remolinos de viento del monje y del druida
  if (/tornado|nova_viento/.test(e.id) && enHeroe && hb.tipo !== 'proyectil' && !hb.definitiva) { if (sim() && vorticeEn(e.x, e.y, Math.min(3.4, (hb.radio ?? 3) * 0.8), 0.9, hb.elem === 'frio' ? 'frio' : 'nieve', { sigue: h, alfa: 0.75 })) return; mk({ k: 'remolino', x: e.x, y: e.y, d: 0.8, c: '#d8f0ff', r: hb.radio ?? 3 }); return; }
}
/** Un muerto que revienta (Estallido fúnebre, Cosecha del osario, Lamento), el que se come el Festín de tumba o el siervo
 * que se ofrenda. Hueso y carne en todas direcciones, costillas que giran, el charco, un aro de púas y, en la Cosecha, las
 * almas y los huesos que vuelven al héroe; el Festín le devuelve la sangre y un alma verde. */
function cadaver(j: Juego, x: number, y: number, id: string) {
  const z = 12;
  if (id === 'festin_tumba') {
    // se lo bebe (quinta pasada, Rick: "se lee flojo"): el muerto se seca y se hunde 0,65 s (escena.ts), un chorro grueso
    // de sangre con el alma verde enroscada sale de él y entra en el pecho del héroe, que late (dos aros) cuando le llega;
    // gotas que caen del chorro, el charco que se oscurece y al final la cáscara se deshace en polvo y huesitos
    const viejo = (window as any).__festinViejo;
    for (let i = 0, n = Math.round((viejo ? 16 : 7) * KT()); i < n; i++) pz({ k: 'bebe', x, y, z, x0: x + rnd(-0.35, 0.35), y0: y + rnd(-0.35, 0.35), z0: rnd(2, 16), d: rnd(0.45, 0.75), t: -i * 0.02 - (viejo ? 0 : 0.1), c: i % 4 === 3 ? elige(['#9aff7a', '#d8ffc0']) : elige(['#e01818', '#ff4a3a', '#a00808']), s: 2, g: 0 });
    puf(x, y, 8, 'sangre', 0.9); polvo(x, y, 5, '#2a0a0a', 4, 12, 0.9);
    ponerMancha(j, { x, y, r: 0.6, color: '#4a0606', t: 0, tipo: 'sangre', forma: 'charco', rmax: 0.8, sem: Math.floor(R() * 8), pal: 'rojo' });
    if (viejo) return;
    mk({ k: 'chorro', x, y, d: 0.85, c: '#c41414' });
    mk({ k: 'latido', x: j.heroe.x, y: j.heroe.y, d: 0.42, t: -0.28, c: '#e02020' });
    // la cáscara que se deshace al terminar de secarse
    for (let i = 0, n = Math.round(10 * KT()); i < n; i++) { const an = R() * 6.283, v = rnd(0.4, 1.4); pz({ k: 'astilla', x, y, z: rnd(4, 12), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(30, 90), t: -0.62, d: rnd(0.8, 1.3), c: elige(['#5a4a3a', '#7a6a52', '#c8bea0']), c2: '#2a2018', s: 3, reb: 1, ang: R() * 6, va: rnd(-10, 10), g: 420 }); }
    for (let i = 0, n = Math.round(8 * KT()); i < n; i++) { const an = R() * 6.283, v = rnd(0.2, 0.9); pz({ k: 'polvo', x: x + Math.cos(an) * 0.2, y: y + Math.sin(an) * 0.2, z: rnd(0, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(6, 14), t: -0.6, d: rnd(0.8, 1.3), c: '#3a2a20', s: rnd(3.5, 6), g: 0 }); }
    return;
  }
  const ofrenda = id === 'ofrenda', lamento = id === 'lamento_osario';
  // el reventón de carne (o de sombra el siervo), sangre en abanico en cuatro rumbos y los pedazos
  puf(x, y, z, ofrenda ? 'sombra' : 'sangre', lamento ? 1.1 : 1.6);
  for (let k = 0; k < 4; k++) { const an = (k / 4) * 6.283 + R() * 0.8; sangre(x, y, z, Math.cos(an), Math.sin(an), ofrenda ? 5 : 9, ofrenda ? 0 : 2, 1.25); }
  // hueso: astillas, costillas largas que giran y un aro de púas que brota donde estaba el cuerpo
  astillas(x, y, z, ofrenda ? 14 : 20, ['#e8e0c8', '#c8bea0', '#a89e80', '#fffaf0'], '#4a4436', 5, 4);
  astillas(x, y, z + 6, 6, ['#ddd4b8', '#c8bea0'], '#5a5444', 4, 7);
  puas(x, y, lamento ? 6 : 8, 0.85, 'hueso', lamento ? 16 : 20, 0.9, true);
  if (!lamento) estrella(x, y, z, ofrenda ? '#e0c8ff' : '#ffd0c0', 9, 0.16);
  polvo(x, y, 6, ofrenda ? '#22103a' : '#3a0a0a', 5, 16, 1.6);
  anilloPiso(x, y, { d: 0.4, r0: 0.2, r1: 2, c: ofrenda ? [170, 110, 255] : [200, 30, 20], g: 3, a: 0.7 });
  ponerMancha(j, { x, y, r: 0.9, color: '#5a0808', t: 0, tipo: 'sangre', forma: 'charco', rmax: 1.25, sem: Math.floor(R() * 8), pal: 'rojo' });
  if (ofrenda) grieta(x, y, 0.9, 1.4, '#a060ff');
  // la Cosecha: almas moradas y huesitos que suben y vuelven al héroe
  if (id === 'cosecha_osario') for (let i = 0, n = Math.round(12 * KT()); i < n; i++) pz({ k: 'bebe', x, y, z, x0: x + rnd(-0.3, 0.3), y0: y + rnd(-0.3, 0.3), z0: z + rnd(0, 14), d: rnd(0.5, 0.85), t: 0.08 + i * 0.03, c: i % 3 ? elige(['#b070ff', '#d8b8ff', '#8a4aff']) : '#f0e8d0', s: 2, g: 0 });
  j.sacudida = Math.max(j.sacudida, lamento ? 0.2 : 0.32);
}
/** El horneado que la materia reemplaza: la salpicadura de sangre horneada salía borrosa y agrandada encima del tajo. */
export function sinHorneado(e: Efecto): boolean {
  if (ocultoDruida(e) || ocultoAlquimista(e) || ocultoNigromante(e) || ocultoBerserker(e) || ocultoCazadora(e) || ocultoMonje(e) || ocultoTemplario(e) || ocultoArcanista(e)) { if (conMateria() || ocultoDruida(e) || ocultoAlquimista(e)) return true; } // (lo que la clase ya cuenta a su modo no lo repone la biblioteca)
  if (pfxNuevo(e)) return true; // (23 dic 2026) la biblioteca vieja, rehecha: render/pfx_nuevos.ts
  // (quinta pasada) el remolino horneado del cambio de forma: el druida se vuelve la bestia de verdad (render/formas.ts) y
  // el cambio lo cuentan su silueta y el estallido de presencias.ts
  if (formasVivas() && (e.id === 'transformacion_bestia' || (e.id === 'pfx:fx_torbellino_hojas' && /^forma_/.test((e as any).hab ?? '')))) return true;
  // (13 dic, segunda vuelta) el resplandor rosado del crítico horneado lavaba la estocada, la flecha certera y el virote perforante de noche
  if (fuera3b((e as any).hab) && e.id !== 'arco_cadena') return true;
  if (ocultoDruida(e)) return true; // (los del druida: render/druida.ts)
  if (ocultoAlquimista(e)) return true; // (los del alquimista: render/alquimista.ts)
  const hab = (e as any).hab as string | undefined; if (!conMateria() || !hab) return false;
  if (ocultoTemplario(e) || ocultoArcanista(e)) return true;
  if (ocultoNigromante(e)) return true; // (los del nigromante: render/nigromante.ts)
  if (ocultoBerserker(e)) return true; // (los del berserker: render/berserker.ts)
  if (ocultoCazadora(e)) return true; // (los de la cazadora: render/cazadora.ts)
  if (ocultoMonje(e)) return true; // (los del monje: render/monje.ts)
  if (e.id === 'salpicadura_sangre') return true;
  // (sexta pasada) la columna horneada del Coro de los sellos y del Ascenso del espíritu que nace en el héroe: aun detrás y a
  // menos de la mitad, sumada sobre la arena rodeaba la cabeza de blanco, y el castigo horneado dejaba su estrella blanca
  // sobre la cabeza. La columna la hace el haz de oro de definitiva() y la ola, los anillos de oro viejo de energia.ts
  if ((e.id === 'pilar_luz' || e.id === 'castigo') && (hab === 'coro_sellos' || hab === 'ascenso_espiritu') && !(window as any).__blancoQuinta && jRef && Math.hypot(e.x - jRef.heroe.x, e.y - jRef.heroe.y) < 0.6) return true;
  // (la cuadrícula de oro horneada de la Égida del alba: la reemplaza el haz y el sello de render/presencias.ts)
  if (!(window as any).__sinPresencias && ((hab === 'egida_alba' && e.id === 'pfx:fx_bloqueo_escudo') || (hab === 'piel_hierro' && e.id === 'pfx:fx_parada') || (hab === 'cepo_dientes' && e.id === 'pfx:fx_explosion_tierra') || (hab === 'armadura_hueso' && e.id === 'pfx:fx_calaveras_orbitan') || (hab === 'llamar_halcon' && e.id === 'pfx:fx_plumas') || (hab === 'picada' && e.id === 'tajo_garras')
    // (la burbuja de oro del escudo divino en mejoras que no son de luz: el tónico, la piel de yunque, el mantra y la cortina)
    || (/^(tonico_hierro|piel_hierro|mantra_piedra|cortina_viento)$/.test(hab) && /escudo_divino|fx_parada/.test(e.id)))) return true;
  // (tercera pasada) la media luna gris horneada del tajo y las garras: la reemplaza la de render/tajos.ts, del estilo de
  // cada golpe (salía igual en todos, gris y punteada). Solo la que cae en el blanco, no lo que nace en el héroe
  // (cuarta pasada) los puños y el escudo llevan su onda de choque: el barrido horneado de cuerpo a cuerpo (el gancho naranja
  // del Codo de piedra salía medio segundo tarde, como una media luna de fuego) no va
  { const et = tajosVivos() ? estiloTajo(hab) : null; if (et && (et.forma === 'puno' || et.forma === 'escudo') && e.id.startsWith('pfx:') && ((efectoPfx(e.id.slice(4)) as any)?.categoria === 'cuerpo_a_cuerpo' || e.id === 'pfx:fx_golpe_seco')) return true; }
  if (!(jRef ? estiloTajoDe(hab, jRef) : estiloTajo(hab)) || !tajosVivos() || !/^(pfx:fx_(tajo_espada|zarpazo|tajo_doble|hachazo|barrido_lanza|estocada|latigazo|rafaga_dagas)|chispas_carne|tajo_garras)$/.test(e.id)) return false;
  const de = (e as any).de as [number, number] | undefined; return !de || Math.hypot(e.x - de[0], e.y - de[1]) > 0.5;
}
function ola(x: number, y: number, radio: number, d: number, retraso = 0) { mk({ k: 'ola', x, y, d: d + retraso, t: -retraso, r: radio, c: '#a80c0c' }); }

/** La onda del Puño de dios en el piso: un aro azul que se abre hasta su radio, rayos chicos que corren por delante del
 * frente pegados al piso y polvo levantado. Todo en el piso y en azul profundo: lo blanco es solo el alma de cada rayo. */
function ondaRayo(j: Juego, x: number, y: number, radio: number) {
  const d = 0.26 + radio * 0.03;
  if (sim()) { polvoEn(x, y, radio * 1.05, null, 0.8); ondaEn(x, y, radio, 'rayo', 0.6, 0, 0.85); } else anilloPiso(x, y, { d, r0: 0.5, r1: radio, c: [46, 70, 210], g: 4, a: 0.55 });
  anilloPiso(x, y, { d: d * 0.9, r0: 0.4, r1: radio * 0.94, c: [120, 150, 255], g: 1.5, a: 0.32 });
  const n = Math.round((4 + radio) * KT());
  for (let i = 0; i < n; i++) {
    const u = rnd(0.35, 1), an = R() * 6.283, rr = radio * u, tg = an + Math.PI / 2 * (R() < 0.5 ? 1 : -1), l = rnd(0.5, 1.1);
    const px = x + Math.cos(an) * rr, py = y + Math.sin(an) * rr;
    j.efectos.push({ id: 'arco_cadena', x: px, y: py, x2: px + Math.cos(tg) * l + Math.cos(an) * 0.3, y2: py + Math.sin(tg) * l + Math.sin(an) * 0.3, t: -d * u * 0.85, dir: 0, escala: 1, z: 0, dur: 0.16, za: 3, zb: 2, suelo: true, chico: true, sinLuz: true, hondo: true, sem: Math.floor(R() * 1e6) } as any);
  }
  polvo(x, y, 6, '#6a6458', 5, 10, radio * 1.1);
}

/** Lo simulado de cada definitiva: la onda que corre por el piso, las columnas que salen y el humo, del color de lo suyo. */
function fluidoDefinitiva(id: string, elem: string, x: number, y: number, r: number) {
  const corro = (n: number, d: number, el: ElFx, grande: boolean, gap = 0.05) => { const a0 = R() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, q = d * rnd(0.85, 1.15), sq = sitioFx(x, y, x + Math.cos(a) * q, y + Math.sin(a) * q); if (sq) columnaEn(sq[0], sq[1], grande && !(i % 2), el, -0.08 - i * gap); } };
  if (id === 'rio_carmesi' || elem === 'sangre') { ondaEn(x, y, r, 'sangre', 0.7); corro(E.tactil ? 4 : 7, r * 0.6, 'sangre', true); return; }
  if (elem === 'luz') { ondaEn(x, y, r, 'luz', 0.9); ondaEn(x, y, r * 0.55, 'luz', 0, -0.14); corro(E.tactil ? 4 : 6, r * 0.62, 'luz', false, 0.06); return; }
  if (elem === 'sombra' || id === 'lamento_osario' || id === 'legion_ceniza' || id === 'condena_osario') { ondaEn(x, y, r, 'sombra', 0.7); nubeEn(x, y, r * 0.7, 2.4, 'sombra', 0.6, -0.15); corro(E.tactil ? 3 : 5, r * 0.55, 'sombra', false); return; }
  if (elem === 'veneno') { bolaDeFuego(x, y, 44, 'veneno'); ondaEn(x, y, r, 'veneno', 0.7); nubeEn(x, y, r * 0.8, 3, 'veneno', 0.8, -0.25); return; }
  if (id === 'ojo_tifon') { vorticeEn(x, y, 3.4, 2.4, 'frio', { alfa: 0.85 }); ondaEn(x, y, r, 'frio', 0.6); return; }
  if (elem === 'frio') { ondaEn(x, y, r, 'frio', 0.8); nubeEn(x, y, r * 0.7, 2.4, 'frio', 0.5, -0.1); return; }
  if (elem === 'rayo') { polvoEn(x, y, Math.min(3.6, r), null, 0.85); ondaEn(x, y, r * 0.8, 'rayo', 0.6, -0.04); return; }
  if (elem === 'fuego') { polvoEn(x, y, 3.6, null, 0.8, -0.05); corro(E.tactil ? 3 : 6, r * 0.6, 'fuego', true); return; }
  if (id === 'despertar_bosque') { polvoEn(x, y, 3.4, 'hoja', 0.9); return; }
  polvoEn(x, y, 3.4, null, 1); polvoEn(x, y, 2, null, 0.9, -0.1); if (id === 'ira_jarl') ondaEn(x, y, Math.min(4.6, r), 'fuego', 0.8, -0.06);
}
/** El golpe propio de cada definitiva, por elemento. */
function definitiva(j: Juego, hb: Hab, x: number, y: number) {
  const id = hb.id, r = Math.min(6, hb.radio ?? 4);
  j.sacudida = Math.max(j.sacudida, 0.55);
  if (sim()) fluidoDefinitiva(id, hb.elem, x, y, r);
  if (id === 'rio_carmesi') {
    ola(x, y, r * 0.75, 0.55); ola(x, y, r, 0.7, 0.14);
    for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.283 + R() * 0.3, d = rnd(1.4, r * 0.8); mk({ k: 'fuente', x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, d: 0.55, t: -i * 0.04, c: '#c01414' }); }
    ponerMancha(j, { x, y, r: 1.6, color: '#5a0808', t: 0, tipo: 'sangre', forma: 'charco', rmax: 2.2, sem: 3, pal: 'rojo' });
    grieta(x, y, 1.8, 2.2, '#ff2010'); return;
  }
  if (hb.elem === 'luz') {
    // (la columna del centro, si nace en el héroe, va detrás de su cuerpo: encima lo lavaba a blanco de día)
    // (quinta pasada: si nace en el héroe la columna va más angosta, y las brasas de oro, no blancas)
    const enH = Math.hypot(x - j.heroe.x, y - j.heroe.y) < 0.6, viejo = (window as any).__blancoViejo;
    mk({ k: 'runas', x, y, d: 1.6, c: '#ffd860', r: Math.min(3.2, r * 0.6) }); if (!enH || viejo) haz(x, y, 1.9, 1.1); else if ((window as any).__blancoQuinta) haz(x, y, 1.1, 0.8); else haz(x, y, 1.6, 1.05, 0, '#ffd070'); /* (sexta pasada: sin la columna horneada, el haz del centro es la columna: más ancho y de oro más hondo, detrás del cuerpo) */ { const ult = marcas[marcas.length - 1]; if (ult?.k === 'haz' && enH) ult.detras = true; }
    // (sexta pasada: los siete de alrededor no caen en la columna de pantalla del héroe: el que caía delante lo cruzaba entero)
    for (let i = 0; i < 7; i++) { let an = R() * 6.283, d = rnd(1.2, Math.min(4, r * 0.75)); if (enH && !viejo && !(window as any).__blancoQuinta) for (let k = 0; k < 12 && Math.abs(Math.cos(an) * d - Math.sin(an) * d) < 1.5; k++) { an = R() * 6.283; d = rnd(1.4, Math.min(4, r * 0.75)); }
      haz(x + Math.cos(an) * d, y + Math.sin(an) * d, rnd(0.8, 1.1), 0.7, 0.08 + i * 0.06); }
    brasas(x, y, 30, 26, 3, viejo ? [[255, 250, 220], [255, 220, 120], [255, 200, 80]] : enH && !(window as any).__blancoQuinta ? [[250, 190, 80], [230, 150, 40], [200, 110, 30]] : [[255, 228, 150], [255, 196, 90], [240, 160, 50]]); return;
  }
  if (id === 'lamento_osario' || id === 'legion_ceniza' || id === 'condena_osario') {
    puas(x, y, 14, id === 'condena_osario' ? 2 : 2.6, 'hueso', 34, 1.5, true); puas(x, y, 7, 1.6, 'hueso', 24, 1.3, false, 0.1);
    grieta(x, y, 1.5, 2, '#8a40ff'); polvo(x, y, 10, '#1e1028', 6, 30, 2); astillas(x, y, 12, 14, ['#e8e0c8', '#c8bea0'], '#4a4436', 4.5, 3); return;
  }
  if (id === 'despertar_bosque') { puas(x, y, 16, 3, 'espina', 30, 1.8, true); puas(x, y, 8, 2.2, 'espina', 20, 1.6, false, 0.12); hojas(x, y, 24); grieta(x, y, 1.6, 2.4); return; }
  if (id === 'panacea_negra') { astillas(x, y, 30, 18, ['#e8faff', '#a8dcef', '#ffffff'], '#4a7890', 4, 3, 0, 0, true); burbujas(x, y, 22, 1.6, '#7ad040'); return; }
  if (hb.elem === 'frio' && id !== 'ojo_tifon') { puas(x, y, 12, Math.min(4, r * 0.5), 'hielo', 24, 1.6, true); astillas(x, y, 24, 24, ['#f0faff', '#bfe6ff', '#86c4f0'], '#3a6a98', 5, 3, 0, 0, true); return; }
  if (id === 'ojo_tifon') { mk({ k: 'remolino', x, y, d: 1.4, c: '#e0f4ff', r: 4 }); mk({ k: 'remolino', x, y, d: 1.2, t: -0.15, c: '#a8d8ff', r: 2.6 }); hojas(x, y, 14, ['#c8d8e0', '#8aa0b0', '#e8f0f4']); return; }
  // (sexta pasada) los cinco rayos del Puño de dios caen en corro alrededor del blanco, no encima: el primero le pegaba en
  // la cabeza con su resplandor y su luz entera y lo dejaba blanco con el héroe al lado. Van con el resplandor contenido
  if (hb.elem === 'rayo') { const corro = id === 'puno_dios' && !(window as any).__blancoQuinta; // (la columna de cada uno no pasa por delante del héroe ni del blanco: se elige dónde cae con su x de pantalla lejos de los dos)
  const cuerpos: number[] = corro ? [x - y, j.heroe.x - j.heroe.y] : [], libre = (qx: number, qy: number) => cuerpos.every((c) => Math.abs(qx - qy - c) > 2.1);
  for (let i = 0; i < 5; i++) { let an = R() * 6.283, d = i ? rnd(0.8, 2.8) : 0;
    if (corro) for (let k = 0; k < 24; k++) { an = (i / 5) * 6.283 + R() * 1.6; d = rnd(2.2, 4); if (libre(x + Math.cos(an) * d, y + Math.sin(an) * d)) break; } j.efectos.push({ id: 'arco_cadena', x: x + Math.cos(an) * d + (R() - 0.5), y: y + Math.sin(an) * d - 0.8, x2: x + Math.cos(an) * d, y2: y + Math.sin(an) * d, t: -i * 0.05, dir: 0, escala: 1, z: 0, dur: 0.32, za: 240 + R() * 60, zb: 0, suelo: true, cielo: true, corro, sem: Math.floor(R() * 1e6) } as any); }
    grieta(x, y, 1.6, 1.8, '#8ab0ff'); return; }
  // (la Ira de la estación ya trae sus meteoros: solo la grieta de lava, la bola encima quemaba la pantalla entera)
  if (id === 'ira_estacion') { grieta(x, y, 1.8, 2.4, '#ff6a10'); return; }
  if (hb.elem === 'fuego') { const c = { id: 'combustion', x, y, t: COMBUSTION_T0, dir: 0, escala: 1.4, z: 0, dur: 2.4, sinImplosion: true } as any; j.efectos.push(c); grieta(x, y, 1.8, 2.4, '#ff6a10');
    if (id === 'gran_crisol') astillas(x, y, 30, 18, ['#e8faff', '#a8dcef', '#ffffff'], '#4a7890', 5, 3, 0, 0, true); return; }
  // de tierra y furia: ira del jarl, rugido primigenio, cacería salvaje
  grieta(x, y, 2.2, 2.4, id === 'ira_jarl' ? '#ff4010' : undefined);
  polvo(x, y, 12, '#8a7a62', 7, 18, 3.4);
  astillas(x, y, 4, 22, ['#6a5a48', '#8a7a62', '#4a3e30', '#a09078'], '#2a2018', 6, 4);
  if (id !== 'ira_jarl') hojas(x, y, 18);
}

// ------------------------------------------------------------------ los proyectiles chicos: lo que dejan en el vuelo
function enVuelo(j: Juego, dt: number) {
  if (dt <= 0) return;
  for (const p of j.proyectiles as any[]) {
    if (!p.deHeroe || p.arco) continue;
    const id = p.hab?.id ?? p.habVivo, el = p.elem, z = p.z ?? 20, k = dt * 60 * KT();
    if (!id) continue;
    if (el === 'fuego' && !/bola_fuego|fuego_grande/.test(p.efecto)) { if (R() < 0.7 * k) brasas(p.x, p.y, z - 6, 1, 0.6); if (R() < 0.18 * k) polvo(p.x, p.y, 1, '#2e2622', 2.5, 24, 0.2); }
    else if (el === 'frio' && id !== 'orbe_glacial_esquirla') { if (R() < 0.6 * k) pz({ k: 'astilla', x: p.x + rnd(-0.1, 0.1), y: p.y + rnd(-0.1, 0.1), z: z - 6, vx: -p.vx * 0.05, vy: -p.vy * 0.05, vz: rnd(-10, 20), d: rnd(0.4, 0.7), c: elige(['#f0faff', '#bfe6ff']), c2: '#6aa0d0', s: 2, g: 60, luz: true }); }
    else if (el === 'rayo' && R() < 0.4 * k) chispasLibres(1, () => ({ x: p.x, y: p.y, z: z - 6, vx: rnd(-2, 2), vy: rnd(-2, 2), vz: rnd(10, 60), t: 0, d: 0.2, c: [210, 225, 255], s: 2, reb: 1 }));
    else if (el === 'luz' && R() < 0.5 * k) pz({ k: 'astilla', x: p.x, y: p.y, z: z - 6, vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0.3), vz: rnd(-10, 20), d: 0.5, c: elige(['#fff4c0', '#ffd860']), s: 1, g: -20, luz: true });
    else if (el === 'veneno' && R() < 0.25 * k) pz({ k: 'gota', x: p.x, y: p.y, z: z - 6, vx: p.vx * 0.1, vy: p.vy * 0.1, vz: 0, d: 1.2, c: '#8fe04a', s: 1, g: 300, mancha: R() < 0.3 ? 'veneno' : undefined });
    else if ((el === 'sombra' || /hueso/.test(p.efecto)) && R() < 0.3 * k) pz({ k: 'astilla', x: p.x, y: p.y, z: z - 6, vx: -p.vx * 0.05, vy: -p.vy * 0.05, vz: rnd(0, 30), d: 0.6, c: '#d8d0b4', c2: '#6a6250', s: 2, g: 300 });
  }
  // la carga y el salto: polvo detrás y, el Torrente de sangre, un reguero
  const h = j.heroe, s = (h as any).salto;
  if (s?.hab) { const sg = s.hab.elem === 'sangre';
    if (R() < 0.8 * KT()) polvo(h.x, h.y, 1, sg ? '#4a0c0c' : '#8a7a62', 4, 10, 0.4);
    if (sg) for (let i = 0; i < 2; i++) pz({ k: 'gota', x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), z: rnd(10, 30), vx: rnd(-1, 1), vy: rnd(-1, 1), vz: rnd(10, 60), d: 1.4, c: elige(['#9a0a0a', '#c01414']), s: R() < 0.3 ? 2 : 1, g: 420, mancha: 'sangre' }); }
}

/** Una vez por cuadro: los golpes y efectos nuevos de los poderes, y lo que vuela. */
function seguirMateria(j: Juego, dt: number) {
  jRef = j;
  const gp = (j as any).golpesPoder as any[] | undefined;
  if (!conMateria()) { if (gp) gp.length = 0; piezas.length = marcas.length = 0; return; }
  // (los poderes del templario tienen su propia materia: render/templario.ts, `__templarioViejo` la apaga)
  seguirEscalones(j, dt, gp); // (render/escalones.ts: mira los golpes sin vaciarlos)
  seguir3b(j, dt, gp); // (render/poderes3b.ts: mira los golpes sin vaciarlos)
  seguir7(j, dt, gp); for (const e of j.efectos as any[]) if (e.hab && vivo7(e.hab)) vistosHab.add(e); // (18 dic: los siete de render/poderes7.ts se quedan con sus golpes y sus efectos, `__poderesViejos7`)
  seguirTemplario(j, dt);
  // (los de la arcanista también: render/arcanista.ts, `__arcanistaVieja` la apaga)
  seguirArcanista(j, dt);
  seguirNigromante(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeNigromante(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if (e.hab && !vistosHab.has(e) && e.t < 0.2 && efectoNigromante(j, e)) vistosHab.add(e); // (los del nigromante: render/nigromante.ts, `__nigromanteVieja` la apaga)
  seguirBerserker(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeBerserker(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if (e.hab && !vistosHab.has(e) && e.t < 0.2 && efectoBerserker(j, e)) vistosHab.add(e); // (los del berserker: render/berserker.ts, `__berserkerVieja` la apaga)
  seguirCazadora(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeCazadora(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if (e.hab && !vistosHab.has(e) && e.t < 0.2 && efectoCazadora(j, e)) vistosHab.add(e); // (los de la cazadora: render/cazadora.ts, `__cazadoraVieja` la apaga)
  seguirMonje(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeMonje(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if (e.hab && !vistosHab.has(e) && e.t < 0.2 && efectoMonje(j, e)) vistosHab.add(e); // (los del monje: render/monje.ts, `__monjeVieja` la apaga)
  seguirDruida(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeDruida(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if (e.hab && !vistosHab.has(e) && e.t < 0.2 && efectoDruida(j, e)) vistosHab.add(e); // (los del druida: render/druida.ts, `__druidaVieja` la apaga)
  seguirAlquimista(j, dt); if (gp?.length) for (let i = gp.length - 1; i >= 0; i--) if (golpeAlquimista(gp[i])) gp.splice(i, 1); for (const e of j.efectos as any[]) if ((e.hab || e.deArea) && !vistosHab.has(e) && e.t < 0.2 && efectoAlquimista(j, e)) vistosHab.add(e); // (los del alquimista: render/alquimista.ts, `__alquimistaVieja` la apaga)
  if (gp?.length) { const k = Math.max(0.35, 1 / Math.sqrt(gp.length)); for (const ev of gp) if (!golpeTemplario(ev) && !golpeArcanista(ev)) materiaGolpe(ev, k); gp.length = 0; }
  for (const e of j.efectos as any[]) { if (!e.hab || vistosHab.has(e)) continue; vistosHab.add(e); if (e.t < 0.2 && !efectoTemplario(j, e) && !efectoArcanista(j, e)) materiaEfecto(j, e); }
  // (sexta pasada) la onda triple del Puño de dios: cada área, al caer, corre por el piso como un aro de rayo
  for (const a of j.areas as any[]) if (a.hab === 'puno_dios' && a.retraso <= 0 && !vistosHab.has(a) && !(window as any).__blancoQuinta) { vistosHab.add(a); ondaRayo(j, a.x, a.y, a.radio); }
  enVuelo(j, dt);
  const h = j.heroe;
  for (let i = piezas.length - 1; i >= 0; i--) {
    const q = piezas[i]; q.t += dt; if (q.t > q.d) { piezas.splice(i, 1); continue; } if (q.t < 0) continue;
    if (q.k === 'bebe') { const u = Math.min(1, q.t / q.d), e = u * u * (3 - 2 * u); q.x = q.x0! + (h.x - q.x0!) * e; q.y = q.y0! + (h.y - q.y0!) * e; q.z = q.z0! + (40 - q.z0!) * e + Math.sin(u * Math.PI) * 26; continue; }
    if (q.k === 'hoja') { q.vx *= Math.exp(-2 * dt); q.vy *= Math.exp(-2 * dt); if (q.vz < -30) q.vz = -30; }
    if (q.k === 'polvo') { q.vx *= Math.exp(-3 * dt); q.vy *= Math.exp(-3 * dt); q.vz *= Math.exp(-1.5 * dt); }
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; q.ang += q.va * dt;
    if (q.z < 0 && q.g > 0) {
      if (q.k === 'gota') { if (q.mancha && R() < 0.55) ponerMancha(j, { x: q.x, y: q.y, r: q.s > 1 ? rnd(0.12, 0.2) : rnd(0.07, 0.12), color: q.mancha === 'veneno' ? '#2a5a10' : '#6a0808', t: 0, tipo: q.mancha, forma: q.mancha === 'sangre' ? 'gota' : undefined, sem: Math.floor(R() * 8), pal: 'rojo' }); piezas.splice(i, 1); continue; }
      if (q.reb > 0) { q.z = 0; q.vz = -q.vz * 0.32; q.vx *= 0.5; q.vy *= 0.5; q.va *= 0.5; q.reb--; if (q.mancha && R() < 0.5) ponerMancha(j, { x: q.x, y: q.y, r: 0.14, color: '#5a0808', t: 0, tipo: 'sangre', forma: 'gota', sem: Math.floor(R() * 8), pal: 'rojo' }); }
      else { q.z = 0; q.vz = 0; q.vx *= 0.6; q.vy *= 0.6; q.va = 0; }
    }
  }
  for (let i = marcas.length - 1; i >= 0; i--) {
    const m = marcas[i]; m.t += dt; if (m.t > m.d) { marcas.splice(i, 1); continue; }
    // el chorro del Festín suelta gotas que caen al piso y el héroe recibe el golpe al llegar
    if (m.t >= 0 && m.k === 'chorro' && m.t < 0.6 && R() < dt * 26 * KT()) { const s2 = rnd(0.15, Math.min(1, m.t / 0.3)), x = m.x + (h.x - m.x) * s2, y = m.y + (h.y - m.y) * s2; pz({ k: 'gota', x, y, z: 14 + Math.sin(s2 * Math.PI) * 34, vx: rnd(-0.4, 0.4), vy: rnd(-0.4, 0.4), vz: rnd(-10, 30), d: 1.6, c: elige(['#9a0a0a', '#c01414', '#6a0606']), s: R() < 0.4 ? 2 : 1, g: 420, mancha: 'sangre' }); }
    if (m.k === 'latido' && m.t >= 0 && m.t - dt < 0) { j.sacudida = Math.max(j.sacudida, 0.14); for (let n = 0; n < 8 * KT(); n++) pz({ k: 'bebe', x: h.x, y: h.y, z: 34, x0: h.x + rnd(-0.6, 0.6), y0: h.y + rnd(-0.6, 0.6), z0: rnd(10, 50), d: rnd(0.25, 0.4), c: elige(['#7af06a', '#d8ffc8', '#ff6a50']), s: 1, g: 0 }); }
    // la fuente de sangre escupe mientras dura; la ola suelta gotas por la cresta
    if (m.t >= 0 && m.k === 'fuente' && m.t < 0.4) for (let n = 0; n < 3 * KT(); n++) { const an = R() * 6.283, v = rnd(0.3, 1.6); pz({ k: 'gota', x: m.x, y: m.y, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(150, 260), d: 2, c: elige(['#9a0a0a', '#c01414', '#e02a20', '#6a0606']), s: R() < 0.4 ? 2 : 1, g: 460, mancha: 'sangre' }); }
    if (m.t >= 0 && m.k === 'ola' && m.t < m.d * 0.7 && R() < 0.9) { const u = m.t / m.d, rr = m.r! * (1 - (1 - u) ** 2.4);
      if (R() < 0.45) { const an = R() * 6.283; ponerMancha(j, { x: m.x + Math.cos(an) * rr, y: m.y + Math.sin(an) * rr, r: rnd(0.25, 0.5), color: '#6a0a0a', t: 0, tipo: 'sangre', forma: 'salpicadura', ang: an, sem: Math.floor(R() * 8), pal: 'rojo' }); } for (let n = 0; n < 3 * KT(); n++) { const an = R() * 6.283, v = rnd(0.8, 2.4); pz({ k: 'gota', x: m.x + Math.cos(an) * rr, y: m.y + Math.sin(an) * rr, z: 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 150), d: 1.5, c: elige(['#9a0a0a', '#c01414', '#e02a20']), s: R() < 0.3 ? 2 : 1, g: 440, mancha: 'sangre' }); } }
  }
}

// ------------------------------------------------------------------ el dibujo
function itemsMateria(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; que?: string; mo?: string; caja?: Caja }[] {
  if (!conMateria()) return [];
  const out: { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; que?: string; mo?: string; caja?: Caja }[] = [];
  // las piezas van en un solo item por fila de profundidad gruesa: un drawcall por pieza era caro con 400
  for (const q of piezas) { if (q.t < 0) continue; out.push({ que: q.k, mo: 'pieza', caja: q.z > 170 ? [-40, -q.z - 60, 40, 14] : CJ_PIEZA[q.k], ax: q.x, ay: q.y, prof: q.x + q.y + (q.z <= 0.5 && q.k !== 'polvo' ? -0.3 : 0.08), draw: () => dibPieza(ctx, q, aP) }); }
  // la cabeza viva de los proyectiles chicos: el dardo de brasa y las brasas saltarinas arden en pixel, las chispas
  // errantes chisporrotean en arcos que cambian 24 veces por segundo, la astilla de escarcha destella
  if (jRef) for (const p of jRef.proyectiles as any[]) { if (!p.deHeroe || p.arco || proyArcanista(p)) continue; const id = p.hab?.id ?? p.habVivo; if (!id) continue;
    if (p.elem === 'fuego' && !/bola_fuego|fuego_grande/.test(p.efecto)) out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => cabezaFuego(ctx, p, aP) });
    else if (p.elem === 'rayo' && /chispa/.test(p.efecto)) out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => cabezaRayo(ctx, p, aP) });
    else if (p.elem === 'frio' && !/orbe/.test(id)) out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => cabezaHielo(ctx, p, aP) }); }
  for (const m of marcas) { if (m.t < 0) continue;
    const plano = m.k === 'grieta' || m.k === 'runas', pr = m.x + m.y;
    if (m.k === 'ola' || m.k === 'remolino') { out.push({ ax: m.x, ay: m.y, rodea: { r: (m as any).r ?? 1.5, lado: -1 }, prof: pr - 0.7, draw: () => dibMarca(ctx, m, aP, -1) }); out.push({ ax: m.x, ay: m.y, rodea: { r: (m as any).r ?? 1.5, lado: 1 }, prof: pr + 0.7, draw: () => dibMarca(ctx, m, aP, 1) }); continue; }
    // (el chorro del Festín y el latido van delante del héroe y del muerto: cruzan de uno al otro)
    if ((m.k === 'chorro' || m.k === 'latido') && jRef) { out.push({ prof: Math.max(pr, jRef.heroe.x + jRef.heroe.y) + 0.12, draw: () => dibMarca(ctx, m, aP, 0) }); continue; }
    out.push({ que: m.k, mo: 'marca', caja: CJ_MARCA[m.k], ax: m.x, ay: m.y, prof: plano ? -1e6 + pr + 0.6 : pr + (m.detras ? -0.06 : m.k === 'tajo' || m.k === 'estrella' ? 0.75 : 0.05), draw: () => dibMarca(ctx, m, aP, 0) }); }
  return out;
}
function cabezaFuego(ctx: CanvasRenderingContext2D, p: any, aP: (x: number, y: number) => [number, number]) {
  const [px, py] = aP(p.x, p.y), z = p.z ?? 20, x = Math.round(px), y = Math.round(py - z), [sx, sy] = enPantalla(p.vx, p.vy), sem = (p.t * 60) | 0, gr = p.hab?.id === 'brasas_saltarinas' ? 0.75 : 1;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  // la cola: bocanadas que se enfrían hacia atrás
  const cola: [string, number][] = [['#7a1608', 4.2], ['#e0400c', 3.2], ['#ff9a22', 2.2], ['#ffe27a', 1.4]];
  for (let i = 5; i >= 0; i--) { const d = i * 2.6 * gr, r = (4.5 - i * 0.6) * gr; if (r < 0.8) continue; ctx.globalAlpha = 1 - i * 0.14; ctx.fillStyle = i > 3 ? '#7a1608' : i > 1 ? '#e0400c' : '#ff9a22'; disco(ctx, x - sx * d, y - sy * d + (i ? Math.sin(p.t * 40 + i) * 0.8 : 0), r, 0.9, 0.3, sem + i * 7, p.t); }
  ctx.globalAlpha = 1; for (const [c, r] of cola) { ctx.fillStyle = c; disco(ctx, x, y, r * gr, 0.9, 0.25, sem, p.t); }
  ctx.fillStyle = '#fffbe8'; ctx.fillRect(x, y - 1, 2, 2);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (0.5 + 0.5 * nochePfx()); const hf = haloFuego(); ctx.drawImage(hf, x - 14, y - 14, 28, 28);
  ctx.restore();
}
function cabezaRayo(ctx: CanvasRenderingContext2D, p: any, aP: (x: number, y: number) => [number, number]) {
  const [px, py] = aP(p.x, p.y), z = p.z ?? 20, c: P = [px, py - z], r = azar(Math.floor(p.t * 24) * 131 + (p.x * 977 | 0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const ramas: P[][] = []; for (let i = 0; i < 3; i++) { const an = r() * 6.283, l = 5 + r() * 8; ramas.push(quebrar(c, [c[0] + Math.cos(an) * l, c[1] + Math.sin(an) * l], r, 0.7, 2)); }
  // y una que pica el piso
  ramas.push(quebrar(c, [px + (r() - 0.5) * 10, py], r, 0.5, 3));
  ctx.fillStyle = 'rgba(120,150,255,0.7)'; ctx.beginPath(); for (const q of ramas) trazo(ctx, q, 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (const q of ramas) trazo(ctx, q, 1, 1, 0, 0.7); ctx.fill();
  ctx.fillRect(Math.round(c[0]) - 1, Math.round(c[1]) - 1, 3, 3);
  ctx.globalAlpha = 0.7; ctx.drawImage(haloRayo(), c[0] - 12, c[1] - 12, 24, 24);
  ctx.restore();
}
function cabezaHielo(ctx: CanvasRenderingContext2D, p: any, aP: (x: number, y: number) => [number, number]) {
  const [px, py] = aP(p.x, p.y), z = p.z ?? 20, x = Math.round(px), y = Math.round(py - z), l = 3 + Math.round(2 * Math.abs(Math.sin(p.t * 18)));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#e8f8ff';
  ctx.fillRect(x - l, y, l * 2 + 1, 1); ctx.fillRect(x, y - l, 1, l * 2 + 1); ctx.fillStyle = '#9ad4ff'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1);
  ctx.restore();
}
function dibPieza(ctx: CanvasRenderingContext2D, q: Pz, aP: (x: number, y: number) => [number, number]) {
  const [px, py] = aP(q.x, q.y), x = Math.round(px), y = Math.round(py - q.z), fin = Math.min(1, (q.d - q.t) * 3);
  ctx.save(); ctx.globalAlpha = fin;
  switch (q.k) {
    case 'gota': { ctx.fillStyle = q.c; ctx.fillRect(x, y, q.s, q.s);
      // la estela de la gota mientras cae rápido
      const vz = q.vz, l = Math.min(3, Math.abs(vz) / 70) | 0; if (l > 0) { ctx.globalAlpha = fin * 0.6; ctx.fillRect(x, vz < 0 ? y - l : y + q.s, 1, l); } break; }
    case 'trozo': { ctx.fillStyle = q.c; ctx.fillRect(x, y, q.s, q.s); ctx.fillStyle = q.c2 ?? q.c; ctx.fillRect(x, y, q.s, 1); if (q.s > 2) { ctx.fillStyle = '#1a0202'; ctx.fillRect(x + q.s - 1, y + q.s - 1, 1, 1); } break; }
    case 'astilla': { const l = q.s, dx = Math.cos(q.ang), dy = Math.sin(q.ang) * 0.6; if (q.luz) ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = q.c2 ?? q.c; ctx.beginPath(); for (let i = 0; i < l; i++) ctx.rect(Math.round(x + dx * (i - l / 2)), Math.round(y + dy * (i - l / 2)) + 1, 1, 1); ctx.fill();
      ctx.fillStyle = q.c; ctx.beginPath(); for (let i = 0; i < l; i++) ctx.rect(Math.round(x + dx * (i - l / 2)), Math.round(y + dy * (i - l / 2)), 1, 1); ctx.fill();
      // el destello del hielo, el vidrio y la luz cuando gira de cara
      if (q.luz && Math.sin(q.ang * 2) > 0.8) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); } break; }
    case 'polvo': { const u = q.t / q.d, r = q.s * (0.6 + u * 1.4); ctx.globalAlpha = (1 - u) * 0.42; ctx.fillStyle = q.c; disco(ctx, x, y, r, 0.75, 0.3, q.ang * 7 + q.s, q.t * 0.4); break; }
    case 'bebe': { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q.c; ctx.fillRect(x, y, 2, 2); ctx.globalAlpha = fin * 0.5; ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1); break; }
    case 'hoja': { const sw = Math.round(Math.sin(q.t * q.va) * 2); ctx.fillStyle = q.c; ctx.fillRect(x + sw, y, Math.cos(q.t * q.va) > 0 ? 2 : 1, 1); ctx.fillRect(x + sw + 1, y + 1, 1, 1); break; }
    case 'burbuja': { const u = q.t / q.d; burbujaPx(ctx, x, y, u > 0.85 ? 0 : q.s > 2 ? 2 : 1, q.c, '#eaffc8', '#1c3a0c'); break; } // (redonda: a cuadritos de tres puntos se leía como un error)
  }
  ctx.restore();
}
// las runas del piso: glifos de 3 x 5
const GLIFOS = [[7, 2, 2, 2, 7], [5, 5, 7, 2, 2], [2, 5, 7, 5, 5], [7, 1, 7, 4, 7], [6, 5, 6, 5, 6], [2, 7, 2, 2, 2], [5, 2, 5, 2, 5], [7, 5, 5, 5, 2]];
const PAL_PUA: Record<string, [string, string, string]> = { hueso: ['#8a8268', '#ddd4b8', '#fffaf0'], hielo: ['#4a7aa8', '#b8e2ff', '#ffffff'], espina: ['#3a2a14', '#5a7a28', '#a8c860'], sangre: ['#4a0606', '#a01010', '#ff5040'] };
function dibMarca(ctx: CanvasRenderingContext2D, m: Mk, aP: (x: number, y: number) => [number, number], mitad: number) {
  const [px0, py0] = aP(m.x, m.y), px = Math.round(px0), py = Math.round(py0), u = m.t / m.d;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  switch (m.k) {
    case 'tajo': {
      // media luna: la cabeza barre en el primer tercio y la cola la sigue; gruesa en el medio y fina en las puntas.
      // Con estilo (pal = el cuerpo oscuro): tres capas, el cuerpo tapa, el color del golpe y el filo encendido; las
      // garras y el Desgarro son tres rayas paralelas (lean)
      const R0 = Math.round(24 * m.esc), cx = px - Math.cos(m.ang!) * R0 * 0.75, cy = py - m.alto! - Math.sin(m.ang!) * R0 * 0.75, abre = 2.1, cab = Math.min(1, u / 0.25), col = Math.max(0, (u - 0.4) / 0.6);
      const N = Math.ceil(abre * R0 * 1.4), g = 1 + Math.round(3 * m.esc * (1 - u * 0.6));
      const capa = (c: string, a: number, w: (f: number) => number, dr: number) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath();
        for (let i = 0; i <= N; i++) { const f = i / N; if (f > cab || f < col) continue; const th = m.ang! + m.r! * (f - 0.5) * abre, ww = Math.max(1, Math.round(w(f))), rx = Math.round(cx + Math.cos(th) * (R0 + dr)), ry = Math.round(cy + Math.sin(th) * (R0 + dr) * 0.85); ctx.rect(rx, ry, ww, ww); }
        ctx.fill(); };
      if (m.pal) { const kd = 0.55 + 0.45 * nochePfx(), rayas = m.lean ?? 1;
        for (let q = 0; q < rayas; q++) { const dr = -q * (g + 3), gg = rayas > 1 ? Math.max(1, g * 0.6) : g;
          capa(m.pal, 0.8 * (1 - u * u), (f) => (gg + 1.5) * Math.sin(Math.PI * f) ** 1.3 + 1, dr + 1);
          ctx.globalCompositeOperation = 'lighter'; capa(m.c, (1 - u) * kd, (f) => gg * Math.sin(Math.PI * f) ** 1.8, dr); ctx.globalCompositeOperation = 'source-over';
          capa(m.c2 ?? '#ffffff', (1 - u) * 0.95, (f) => (f > 0.15 && f < 0.85 ? 1 : 0), dr - 1); }
        break; }
      // el cuerpo del color del poder tapa (se lee sobre arena y sobre nieve), el filo blanco se suma como luz
      capa(m.c, 0.62 * (1 - u * u), (f) => g * Math.sin(Math.PI * f) ** 1.6 + 1, 1);
      ctx.globalCompositeOperation = 'lighter';
      capa(m.c2 ?? '#ffffff', 1 - u, (f) => (g - 1) * Math.sin(Math.PI * f) ** 2, 0);
      capa('#ffffff', (1 - u) * 0.8, () => 1, -1);
      break; }
    case 'fauces': {
      // dos arcos de colmillos (arriba y abajo) que se cierran de golpe sobre el blanco y se sueltan
      const cierra = Math.min(1, m.t / 0.07), suelta = Math.max(0, (u - 0.55) / 0.45), ab = (1 - cierra) * 16 + suelta * 6, R1 = 19 * m.esc, cx = px, cy = py - m.alto!, a = 1 - suelta, kd = 0.55 + 0.45 * nochePfx();
      for (const lado of [-1, 1]) { const y0 = cy + lado * (ab + 3);
        for (let i = -14; i <= 14; i++) { const f = i / 14, x = Math.round(cx + f * R1), y = Math.round(y0 - lado * (1 - f * f) * 7 * m.esc);
          ctx.globalAlpha = a * 0.9; ctx.fillStyle = m.pal ?? '#3a0a06'; ctx.fillRect(x, y - 1, 1, 4);
          ctx.globalAlpha = a; ctx.fillStyle = '#7a1010'; ctx.fillRect(x, y + (lado < 0 ? 1 : 0), 1, 1); ctx.fillStyle = m.c; ctx.fillRect(x, y + (lado < 0 ? 0 : 1), 1, 1);
          // los colmillos, de punta hacia el otro lado (los del medio largos)
          if ((i + 14) % 4 === 2) { const L = Math.round((Math.abs(f) < 0.45 ? 8 : 5) * m.esc); ctx.fillStyle = '#2a1a10'; ctx.fillRect(x - 1, y + lado * 2, 3, lado * L); ctx.fillStyle = m.c2 ?? '#fff'; ctx.fillRect(x, y + lado * 2, 1, lado * (L - 1)); } } }
      if (cierra >= 1 && u < 0.4) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - u / 0.4) * kd; ctx.fillStyle = '#ff6a50'; ctx.fillRect(cx - Math.round(R1), Math.round(cy), Math.round(R1 * 2), 1); }
      break; }
    case 'chorro': {
      // (quinta pasada) el Festín de tumba: un chorro grueso de sangre que sale del muerto, sube en arco y entra en el pecho
      // del héroe, con el alma verde enroscada alrededor. La cabeza corre hasta el héroe en 0,3 s, el chorro fluye (las
      // rayas claras corren hacia el héroe) y la cola se despega del muerto y lo sigue. Cuerpo oscuro que tapa, rojo, el
      // brillo del medio y el alma sumada: se lee de día y de lejos
      const h = jRef?.heroe; if (!h) break;
      const [hx0, hy0] = aP(h.x, h.y), ax = px0, ay = py0 - 10, bx = hx0, by = hy0 - 34, cx = (ax + bx) / 2, cy = Math.min(ay, by) - 34 - Math.abs(bx - ax) * 0.12;
      const cab = Math.min(1, (m.t / 0.3) ** 0.8), cola = Math.max(0, (m.t - 0.42) / (m.d - 0.42)) ** 1.2; if (cab <= cola) break;
      const curva = (s: number): P => { const v = 1 - s; return [v * v * ax + 2 * v * s * cx + s * s * bx, v * v * ay + 2 * v * s * cy + s * s * by]; };
      const N = Math.max(14, Math.round(Math.hypot(bx - ax, by - ay) / 1.5)), viejo = (window as any).__festinViejo; if (viejo) break;
      if (hayChorro()) { // (23 dic 2026: líquido con su relieve y el alma verde que se le enrosca, render/chorro.ts)
        chorroVivo(ctx, curva, cola, cab, m.t, 4.6, 'sangre', m.sem % 17); const lado = (s: number): P => { const [x, y] = curva(s); return [x + Math.cos(s * 12 - m.t * 15) * 3, y + Math.sin(s * 12 - m.t * 15) * (6 + 5 * (1 - s))]; }; chorroVivo(ctx, lado, cola + (cab - cola) * 0.12, cab, m.t * 1.3, 1.7, 'alma', 5, 5); break; }
      const ancho = (s: number) => 2 + 2.6 * (1 - s) * (0.7 + 0.3 * Math.sin(m.t * 30 + s * 9));
      for (const [col, extra, alfa, comp] of [['#1a0204', 1.2, 0.85, 'source-over'], ['#7a0606', 0, 1, 'source-over'], ['#c41414', -0.9, 1, 'source-over']] as [string, number, number, string][]) {
        ctx.globalCompositeOperation = comp as GlobalCompositeOperation; ctx.globalAlpha = alfa; ctx.fillStyle = col; ctx.beginPath();
        for (let i = 0; i <= N; i++) { const s = cola + (cab - cola) * (i / N), [x, y] = curva(s), w = Math.max(0.5, ancho(s) + extra); ctx.rect(Math.round(x - w), Math.round(y - w + (extra > 0 ? 1 : 0)), Math.round(w * 2) || 1, Math.round(w * 2) || 1); }
        ctx.fill(); }
      // lo que fluye: rayas claras que corren hacia el héroe
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75; ctx.fillStyle = '#ff7a5a'; ctx.beginPath();
      for (let i = 0; i <= N; i++) { const s = cola + (cab - cola) * (i / N); if (((s * 40 - m.t * 22) % 1 + 1) % 1 > 0.35) continue; const [x, y] = curva(s); ctx.rect(Math.round(x), Math.round(y - 1), 1, 1); } ctx.fill();
      // el alma verde enroscada
      ctx.globalAlpha = 0.85; ctx.fillStyle = '#6ae85a'; ctx.beginPath();
      for (let i = 0; i <= N; i++) { const s = cola + (cab - cola) * (i / N), [x, y] = curva(s), o = Math.sin(s * 14 - m.t * 18) * (3 + 2 * (1 - s)); ctx.rect(Math.round(x), Math.round(y + o), 1, 1); } ctx.fill();
      ctx.fillStyle = '#d8ffc8'; ctx.beginPath(); for (let i = 0; i <= N; i += 3) { const s = cola + (cab - cola) * (i / N), [x, y] = curva(s), o = Math.sin(s * 14 - m.t * 18) * (3 + 2 * (1 - s)); ctx.rect(Math.round(x), Math.round(y + o), 1, 1); } ctx.fill();
      // la cabeza del chorro: un borbotón
      if (cab < 1) { const [x, y] = curva(cab); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#1a0204'; ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); ctx.fillStyle = '#c41414'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); ctx.fillStyle = '#ff6a50'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 1); }
      break; }
    case 'latido': {
      // el golpe de vida en el héroe cuando le llega el chorro: dos aros que se abren desde el pecho (rojo y verde) y una
      // cruz de luz contenida
      const h = jRef?.heroe; if (!h) break;
      const [hx0, hy0] = aP(h.x, h.y), x = Math.round(hx0), y = Math.round(hy0 - 30), k = 1 - u;
      for (const [c, r0, dt] of [['#e02020', 6, 0], ['#7af06a', 4, 0.06]] as [string, number, number][]) { const uu = Math.max(0, (m.t - dt) / (m.d - dt)); if (uu <= 0 || uu >= 1) continue; const rr = r0 + 22 * (1 - (1 - uu) ** 2), g = Math.max(1, Math.round(3 * (1 - uu)));
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.6 * (1 - uu); ctx.fillStyle = '#1a0204'; ctx.beginPath(); for (let i = 0; i < 48; i++) { const an = (i / 48) * 6.283; ctx.rect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * 0.55) + 1, g, g); } ctx.fill();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * (1 - uu); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < 48; i++) { const an = (i / 48) * 6.283; ctx.rect(Math.round(x + Math.cos(an) * rr), Math.round(y + Math.sin(an) * rr * 0.55), g, Math.max(1, g - 1)); } ctx.fill(); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 * k * k; ctx.fillStyle = '#ff8a6a'; const l = Math.round(4 + 8 * k); ctx.fillRect(x - l, y, l * 2 + 1, 1); ctx.fillRect(x, y - l, 1, l * 2 + 1);
      break; }
    case 'choque': {
      // anillo de choque de canto, mirando a donde iba el golpe: se abre rápido, grueso al nacer y fino al irse. El cuerpo
      // oscuro tapa (se lee de día), el color del golpe y el filo encendido se suman
      const v = 1 - (1 - u) ** 2.2, R1 = (5 + 19 * v) * m.esc, ca = Math.cos(m.ang!), sa = Math.sin(m.ang!), cx = px + ca * (4 + 12 * v) * m.esc, cy = py - m.alto! + sa * (4 + 12 * v) * m.esc * 0.8, g = Math.max(1, Math.round(3 * m.esc * (1 - u)));
      const N = Math.max(28, Math.round(R1 * 7)), kd = 0.55 + 0.45 * nochePfx();
      const aro = (c: string, a: number, dr: number, w: number, dy = 0) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < N; i++) { const an = (i / N) * 6.283, ox = Math.cos(an) * (R1 + dr) * 0.42, oy = Math.sin(an) * (R1 + dr);
        ctx.rect(Math.round(cx + ca * ox - sa * oy), Math.round(cy + (sa * ox + ca * oy) * 0.8) + dy, w, w); } ctx.fill(); };
      aro(m.pal ?? '#202020', 0.75 * (1 - u), 1, g, 1);
      // (quinta pasada: el color del anillo tapa y solo el filo fino se suma, a media fuerza: dos anillos y las rayas
      // sumados lavaban a blanco al blanco pegado)
      const viejo = (window as any).__blancoViejo;
      if (viejo) { ctx.globalCompositeOperation = 'lighter'; aro(m.c, (1 - u) * kd, 0, g); aro(m.c2 ?? '#ffffff', (1 - u) * 0.9 * kd, -1, 1); }
      else { aro(m.c, (1 - u) * 0.85, 0, g); ctx.globalCompositeOperation = 'lighter'; aro(m.c2 ?? '#ffffff', (1 - u) * 0.45 * kd, -1, 1); }
      // rayas de velocidad que salen del anillo hacia adelante (solo el primero)
      if (m.r === 0 && u < 0.7) { ctx.globalAlpha = (1 - u / 0.7) * kd * (viejo ? 1 : 0.6); ctx.fillStyle = viejo ? m.c2 ?? '#fff' : m.c; ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = m.ang! + (i - 4) * 0.22, r0 = R1 * 0.6, r1 = r0 + (8 + (i % 3) * 5) * m.esc; for (let q = r0; q < r1; q += 1) ctx.rect(Math.round(cx + Math.cos(an) * q), Math.round(cy + Math.sin(an) * q * 0.8), 1, 1); } ctx.fill(); }
      break; }
    case 'puf': {
      const pal = PAL_PUF[m.pal!], crece = 1 - (1 - Math.min(1, m.t / 0.06)) ** 3, enfria = Math.max(0, (m.t - 0.04) / (m.d - 0.04)), r0 = 9 * m.esc * (0.4 + 0.6 * crece) * (1 + enfria * 0.3), y0 = py - m.alto! - enfria * 8;
      for (let i = 0; i < 5; i++) { const vive = 1 - enfria / (1 - i * 0.12); if (vive <= 0) continue; ctx.globalAlpha = Math.min(1, vive * 1.8); ctx.fillStyle = pal[i];
        disco(ctx, px + (i ? 0 : 0), y0 - i * 0.8, r0 * (1 - i * 0.17) * (i ? vive ** 0.4 : 1), 0.85, 0.22 + enfria * 0.2, m.sem % 97 + i * 11, m.t); }
      break; }
    case 'estrella': { const k = 1 - u, l = Math.round(m.r! * (0.5 + 0.5 * k)), x = px, y = Math.round(py - m.alto!); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.fillStyle = m.c;
      ctx.fillRect(x - l, y, l * 2 + 1, 1); ctx.fillRect(x, y - l, 1, l * 2 + 1); const d = Math.round(l * 0.5); ctx.fillRect(x - d, y - d, 1, 1); ctx.fillRect(x + d, y - d, 1, 1); ctx.fillRect(x - d, y + d, 1, 1); ctx.fillRect(x + d, y + d, 1, 1);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y - 1, 3, 3); break; }
    case 'grieta': {
      const abre = Math.min(1, m.t / 0.1), a = Math.min(1, (1 - u) * 2.2);
      ctx.globalAlpha = a * 0.85; ctx.fillStyle = '#100a06'; ctx.beginPath(); for (const [i, ra] of m.ramas!.entries()) trazo(ctx, ra.map(([x, y]) => [px + x, py + y] as P), i < 8 ? 2 : 1, 1, 0, abre); ctx.fill();
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#d8c8a8'; ctx.beginPath(); for (const ra of m.ramas!.slice(0, 8)) trazo(ctx, ra.map(([x, y]) => [px + x, py + y + 2] as P), 1, 2, 0, abre); ctx.fill();
      // lo que brilla adentro mientras está fresca (lava, sangre, rayo)
      if (m.c2 && u < 0.6) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - u / 0.6) * 0.9; ctx.fillStyle = m.c2; ctx.beginPath(); for (const ra of m.ramas!) trazo(ctx, ra.map(([x, y]) => [px + x, py + y] as P), 1, 1, 0, abre); ctx.fill(); }
      break; }
    case 'haz': {
      const T = m.t, baja = Math.min(1, T / 0.07), vive = T < 0.07 ? 1 : Math.max(0, 1 - (T - 0.07) / (m.d - 0.07)), w = Math.max(1, Math.round(9 * m.esc * (0.35 + 0.65 * vive))), Hh = Math.round(230 * m.esc), top = py - Hh, bot = Math.round(top + Hh * baja);
      const n = nochePfx(), viejo = (window as any).__blancoViejo, kk = viejo ? 0.55 + 0.45 * n : 0.55 + 0.2 * n;
      // (quinta pasada: el cuerpo del haz es de oro y tapa a medias, se suma solo el centro y el alma blanca es de un punto:
      // de noche el haz grande del Ascenso y del Coro quemaba a blanco al héroe)
      if (!viejo) { ctx.globalAlpha = 0.16 * vive; ctx.fillStyle = m.c; ctx.fillRect(px - w, top, w * 2 + 1, bot - top); }
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (viejo ? 0.22 : 0.12) * vive * kk; ctx.fillStyle = m.c; ctx.fillRect(px - w, top, w * 2 + 1, bot - top);
      ctx.globalAlpha = (viejo ? 0.5 : 0.32) * vive * kk; ctx.fillRect(px - (w >> 1), top, (w >> 1) * 2 + 1, bot - top);
      // (de día el alma blanca del haz va a dos tercios: ocho haces juntos quemaban a blanco el centro de la definitiva)
      ctx.globalAlpha = vive * (viejo ? 0.6 + 0.4 * n : 0.45 + 0.15 * n); ctx.fillStyle = viejo ? '#ffffff' : '#fff6d8'; ctx.fillRect(px - (w > 4 && viejo ? 1 : 0), top, w > 4 && viejo ? 3 : 1, bot - top);
      // motas que suben por el haz
      const r = azar(m.sem + Math.floor(T * 20)); ctx.fillStyle = '#fff4c0'; for (let i = 0; i < 6; i++) ctx.fillRect(px + Math.round((r() - 0.5) * w * 2), Math.round(bot - r() * Hh * 0.7), 1, 1);
      if (baja >= 1) { const rr = Math.round((6 + 16 * (1 - vive)) * m.esc); ctx.globalAlpha = vive * 0.9; ctx.fillStyle = m.c; ctx.beginPath(); for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283; ctx.rect(Math.round(px + Math.cos(an) * rr), Math.round(py + Math.sin(an) * rr * 0.5), 1, 1); } ctx.fill();
        ctx.globalAlpha = vive * 0.7 * kk * (m.detras && !viejo ? 0.55 : 1); const hr = halo('rgba(255,236,170,0.9)', 'rgba(255,190,60,0.25)'), q = 18 * m.esc; ctx.drawImage(hr, px - q, py - q * 0.6, q * 2, q * 1.2); }
      break; }
    case 'runas': {
      const a = Math.min(1, m.t / 0.15) * Math.min(1, (1 - u) * 3), R1 = m.r! * 22.6, gir = m.t * 0.9; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.85; ctx.fillStyle = m.c;
      ctx.beginPath(); for (let i = 0; i < 72; i++) { const an = (i / 72) * 6.283; ctx.rect(Math.round(px + Math.cos(an) * R1), Math.round(py + Math.sin(an) * R1 * 0.5), 1, 1); if (i % 2 === 0) ctx.rect(Math.round(px + Math.cos(an) * R1 * 0.82), Math.round(py + Math.sin(an) * R1 * 0.41), 1, 1); } ctx.fill();
      ctx.beginPath(); for (let g = 0; g < 8; g++) { const an = gir + (g / 8) * 6.283, gx = Math.round(px + Math.cos(an) * R1 * 0.91) - 1, gy = Math.round(py + Math.sin(an) * R1 * 0.455) - 2, gl = GLIFOS[(g + (m.sem & 7)) % 8];
        for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) if (gl[yy] & (4 >> xx)) ctx.rect(gx + xx, gy + yy, 1, 1); } ctx.fill();
      break; }
    case 'ola': {
      // la ola de sangre: una cresta que corre por el piso, cuerpo oscuro, labio claro y espuma
      const v = 1 - (1 - u) ** 2.4, R1 = m.r! * 22.6 * v, a = Math.min(1, (1 - u) * 1.8), N = Math.max(24, Math.round(R1 * 2.6)), r = azar(m.sem);
      // el lomo de la ola: una banda oscura que arrastra detrás de la cresta
      ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#5a0408'; ctx.beginPath();
      for (let i = 0; i < N; i += 2) { const an = (i / N) * 6.283, s = Math.sin(an); if ((mitad < 0 && s > 0) || (mitad > 0 && s <= 0)) continue; for (let k = 1; k <= 3; k++) { const rr = R1 * (1 - k * 0.05); ctx.rect(Math.round(px + Math.cos(an) * rr), Math.round(py + s * rr * 0.5), 2, 1); } }
      ctx.fill(); ctx.globalAlpha = a;
      for (let i = 0; i < N; i++) { const an = (i / N) * 6.283 + r() * 0.05, s = Math.sin(an); if ((mitad < 0 && s > 0) || (mitad > 0 && s <= 0)) continue;
        const x = Math.round(px + Math.cos(an) * R1), y = Math.round(py + s * R1 * 0.5), h = Math.round((4 + r() * 7 + Math.sin(an * 5 + m.t * 20) * 2) * (1 - u * 0.7));
        if (h <= 0) continue; ctx.fillStyle = '#4a0406'; ctx.fillRect(x, y - h + 1, 2, h); ctx.fillStyle = '#b01010'; ctx.fillRect(x, y - h, 2, Math.max(1, h >> 1)); ctx.fillStyle = r() < 0.3 ? '#ff6a5a' : '#e02020'; ctx.fillRect(x, y - h - 1, r() < 0.5 ? 2 : 1, 1); }
      break; }
    case 'remolino': {
      const R1 = m.r! * 22.6 * (0.5 + 0.5 * Math.min(1, m.t / 0.3)), a = Math.min(1, m.t / 0.1) * (1 - u); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = m.c; ctx.globalAlpha = a * 0.8; ctx.beginPath();
      for (let b = 0; b < 4; b++) { const an0 = m.t * 7 + (b / 4) * 6.283, rr = R1 * (0.55 + 0.15 * b), zz = 8 + b * 12; for (let i = 0; i < 26; i++) { const an = an0 + i * 0.05, s = Math.sin(an); if ((mitad < 0 && s > 0) || (mitad > 0 && s <= 0)) continue; ctx.rect(Math.round(px + Math.cos(an) * rr), Math.round(py + s * rr * 0.5 - zz), i > 18 ? 1 : 2, 1); } }
      ctx.fill(); break; }
    case 'pua': {
      // púa que brota del piso (hueso, hielo, espina o sangre): sube de golpe, queda y se hunde
      const [c0, c1, c2] = PAL_PUA[m.pal!] ?? PAL_PUA.hueso, sube = Math.min(1, m.t / 0.08), baja = Math.max(0, (m.t - (m.d - 0.25)) / 0.25), h = Math.round(m.alto! * sube * (1 - baja) * (0.9 + 0.1 * Math.sin(m.t * 30) * (1 - sube))), b = Math.max(2, Math.round(m.alto! / (m.pal === 'espina' ? 6 : 4.2)));
      if (h < 1) break; ctx.globalAlpha = 1;
      for (let y = 0; y < h; y++) { const f = y / h, w = Math.max(1, Math.round(b * (1 - f))), lx = Math.round(px + m.lean! * y - w / 2), yy = py - y;
        ctx.fillStyle = c0; ctx.fillRect(lx, yy, w, 1); ctx.fillStyle = c1; ctx.fillRect(lx, yy, Math.max(1, w >> 1), 1);
        if (m.pal === 'espina' && y % 4 === 2 && y < h - 2) { ctx.fillStyle = c2; ctx.fillRect(lx + (y % 8 === 2 ? -1 : w), yy - 1, 1, 1); } }
      ctx.fillStyle = c2; ctx.fillRect(Math.round(px + m.lean! * (h - 1)), py - h, 1, 1);
      // la tierra que se abre en la base
      ctx.fillStyle = '#1a120a'; ctx.globalAlpha = 0.7 * (1 - baja); ctx.fillRect(px - b, py, b * 2 + 1, 1); ctx.fillRect(px - b + 1, py + 1, b * 2 - 1, 1);
      break; }
    case 'fuente': { const a = Math.min(1, (m.d - m.t) * 4); ctx.globalAlpha = a; ctx.fillStyle = '#5a0606'; disco(ctx, px, py, 5, 0.5, 0.25, m.sem % 97, m.t); ctx.fillStyle = '#c01414'; disco(ctx, px, py - 1, 3, 0.5, 0.3, m.sem % 97, m.t); break; }
  }
  ctx.restore();
}

const hexRgb = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** Las recetas sueltas de la materia, para los otros módulos de poderes (render/presencias.ts). */
export const M = {
  grieta, puas, polvo, hojas, astillas, burbujas, brasas, estrella, haz, puf, halo,
  sangre: (x: number, y: number, z: number, ux: number, uy: number, n: number, tr: number, f = 1) => sangre(x, y, z, ux, uy, n, tr, f),
  remolino: (x: number, y: number, d: number, c: string, r: number) => mk({ k: 'remolino', x, y, d, c, r }),
  fuente: (x: number, y: number, d: number, retraso = 0) => mk({ k: 'fuente', x, y, d: d + retraso, t: -retraso, c: '#c01414' }),
  mancha: (j: Juego, m: Parameters<typeof ponerMancha>[1]) => ponerMancha(j, m),
  /** Tres rayas de garra en el blanco (la picada del halcón). */
  garras: (x: number, y: number, z: number, ang: number, c: string, c2: string, pal: string, esc = 1, retraso = 0) => mk({ k: 'tajo', x, y, d: 0.34 + retraso, t: -retraso, c, c2, pal, esc, ang, alto: z, r: 1, lean: 3 }),
};
