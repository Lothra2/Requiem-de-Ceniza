// El arma viva en grande (26 dic 2026). Rick, mirando a su arcanista en la pantalla de elegir héroe: «tiene el fuego del arma como detrás del jugador. Por favor
// estos detalles no». Ahí (y en el muñeco del inventario) lo vivo del arma era lo del mundo agrandado: la llama entera detrás del cuerpo, en bloques de tres puntos,
// y la gema con rejilla. Acá todo va al grano de la figura (un punto es un punto) y con la medida exacta que da el pintor en cada cuadro (`vivo`: qué parte de la
// llama le tapa el cuerpo y cuáles son los puntos del arma). El orden:
//   1. el aire que alumbra y su charco de luz en el piso, detrás del cuerpo
//   2. el cuerpo (con la luz de la hoja ya pintada encima, `viva` en motor/vuelo_b.ts)
//   3. el arma encendida en sus propios puntos
//   4. lo del elemento que la abraza, cortado solo donde el cuerpo está delante; sobre el arma va a medias, así la hoja se lee entre el fuego
//   5. la gema de los que lanzan, una esfera que gira de verdad
//   6. lo que suelta: brasas, humo, vaho, chispas, gotas, motas
// `__armaGrandeVieja` vuelve a lo de antes (lo del mundo agrandado, arma_viva.ts).
import { tonosFx, type ElFx } from './llamas';
import { crearFino, paletaFina, pasoFino, pintarFino, prenderFino, prenderPlantilla, prenderTramo, type FuegoFino, type Humor } from './fuego_fino';
import { lienzoTrabajo } from '../motor/lienzos';
import type { ElemArma } from './arma_viva';
import type { CapaViva, MascaraViva } from '../motor/pintor_b';

type C2 = CanvasRenderingContext2D;
type Seg = [number, number, number, number];
export interface CuadroG { hoja?: number[]; vivo?: CapaViva | null }
export const armaGrandeVieja = () => !!(globalThis as any).__armaGrandeVieja || (globalThis as any).__modoAnim !== 'b';

const FX: Record<string, ElFx> = { fuego: 'fuego', sombra: 'sombra', frio: 'frio', luz: 'luz', veneno: 'veneno', sangre: 'sangre', rayo: 'rayo' };
const LANZA = /baculo|cetro|varita/;
/** El aire de cada elemento: color de la luz, cuánto alumbra y hasta dónde (en puntos del mundo). */
const AIRE: Record<string, { c: string; a: number; r: number }> = {
  fuego: { c: '255,118,34', a: 0.34, r: 40 }, frio: { c: '96,178,255', a: 0.24, r: 36 }, rayo: { c: '140,124,255', a: 0.26, r: 40 }, veneno: { c: '98,214,48', a: 0.2, r: 34 },
  sombra: { c: '128,44,216', a: 0.3, r: 38 }, luz: { c: '255,214,128', a: 0.32, r: 44 }, sangre: { c: '214,26,22', a: 0.2, r: 32 }, acero: { c: '220,230,240', a: 0, r: 20 },
};
const TON = new Map<string, string[]>();
/** Los nueve tonos de un elemento, de lo hondo al alma (los mismos de sus llamas), como colores de lienzo. */
function tonos(el: string): string[] {
  let t = TON.get(el); if (t) return t;
  t = el === 'acero' ? ['#14181e', '#28303a', '#444e5a', '#6a7684', '#929eac', '#b6c0ca', '#d4dce4', '#ecf0f4', '#ffffff'] : [...tonosFx(FX[el] ?? 'fuego')].map((v) => '#' + [v & 255, (v >> 8) & 255, (v >> 16) & 255].map((x) => x.toString(16).padStart(2, '0')).join(''));
  TON.set(el, t); return t;
}

// ------------------------------------------------------------------ azar propio (no toca el de la partida)
let sem = 0x51f15eed;
const A = () => { sem ^= sem << 13; sem ^= sem >>> 17; sem ^= sem << 5; return ((sem >>> 0) % 100000) / 100000; };
const az = (a: number, b: number) => a + A() * (b - a);
/** Ruido fijo de uno o dos números (los arcos y los cristales cambian por tramos de tiempo, no en cada cuadro). */
const H = (a: number, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + 0.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ dibujo a puntos enteros
function pt(c: C2, x: number, y: number, col: string, a: number, w = 1, h = 1) { if (a <= 0.012) return; c.globalAlpha = a > 1 ? 1 : a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
/** Una línea de `w` puntos de grueso, sin suavizar. */
function raya(c: C2, x0: number, y0: number, x1: number, y1: number, col: string, a: number, w = 1) {
  if (a <= 0.012) return; const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = w >> 1; c.globalAlpha = a > 1 ? 1 : a; c.fillStyle = col; c.beginPath();
  for (let i = 0; i <= n; i++) c.rect(Math.round(x0 + ((x1 - x0) * i) / n) - o, Math.round(y0 + ((y1 - y0) * i) / n) - o, w, w); c.fill();
}
/** Una gota de verdad: la panza redonda, la punta arriba, el canto oscuro y su brillo. */
function gota(c: C2, x: number, y: number, r: number, T: string[], a: number, larga = 0) {
  const X = Math.round(x), Y = Math.round(y), al = Math.max(1, Math.round(r * 1.6 + larga)), medio = (yy: number) => (yy < 0 ? r * (1 + yy / (al + 0.6)) : Math.sqrt(Math.max(0, (r + 0.35) ** 2 - yy * yy)));
  for (const [col, b, k] of [[T[0], 1, 0.85], [T[3], 0, 1]] as const) for (let yy = -al - b; yy <= r + b; yy++) { const m = Math.round(medio(Math.max(-al, Math.min(r, yy)))) + b; if (m < 0) continue; pt(c, X - m, Y + yy, col, a * k, m * 2 + 1, 1); }
  if (r > 1) { pt(c, X - Math.round(r * 0.4), Y, T[5], a, Math.max(1, r), Math.max(1, Math.round(r * 0.8))); } pt(c, X - Math.round(r * 0.45), Y - (r > 1 ? 1 : 0), T[8], a, 1, r > 2 ? 2 : 1);
}
/** Un lienzo limpio de la rueda (motor/lienzos.ts: nunca el mismo dos veces en un cuadro, que frena a la tarjeta). */
function mesa(w: number, h: number): C2 { const g = lienzoTrabajo(w, h).c; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); return g; }

// ------------------------------------------------------------------ lo que arde, humea o cae: nace de los puntos del arma (render/fuego_fino.ts)
/** El humor de cada elemento: la llama que sube, la sombra que se enrosca despacio, el vaho del hielo que cae, el vapor, el temblor del aire. */
export const HUMOR: Record<string, Humor> = {
  fuego: { sube: 40, tira: 44, giro: 46, fino: 40, frio: 1.8, lenguas: 1, pinza: 34 }, sombra: { sube: 23, tira: 24, giro: 34, fino: 24, frio: 1.02, lenguas: 1, pinza: 26 }, frio: { sube: -13, tira: 3, giro: 11, fino: 7, frio: 0.85, lenguas: 0.8 },
  veneno: { sube: 10, tira: 5, giro: 14, fino: 8, frio: 0.7, lenguas: 0.85 }, luz: { sube: 24, tira: 14, giro: 12, fino: 10, frio: 1.4, lenguas: 0.9, pinza: 14 }, rayo: { sube: 8, tira: 4, giro: 26, fino: 26, frio: 2.2, lenguas: 0.8 }, sangre: { sube: 6, tira: 3, giro: 10, fino: 6, frio: 0.85, lenguas: 0.85 },
};
/** Los colores de lo tibio a lo más caliente, con su alfa, cuánto calor pone el arma, y si se suma como luz. */
export const PINTA: Record<string, { p: Uint32Array; v: number; gama: number; grano: number; ancho: number; suma?: boolean }> = {
  fuego: { p: paletaFina(['#4a0c06', '#8a1a08', '#c23608', '#ec5a10', '#fb8a1e', '#ffb232', '#ffd65a', '#fff0a0', '#fffbe0'], [0.4, 0.72, 0.9, 0.97]), v: 0.9, gama: 1.28, grano: 0.3, ancho: 4.4 },
  sombra: { p: paletaFina(['#1c0a2e', '#36125a', '#5e2094', '#8c38d0', '#bc74fa', '#8a34cc', '#3a1260', '#12061e', '#08020e'], [0.42, 0.7, 0.88, 0.96]), v: 0.92, gama: 1.1, grano: 0.24, ancho: 4.8 },
  frio: { p: paletaFina(['#2c5e9c', '#4c86c8', '#7ab2e8', '#b0dcff', '#e4f6ff'], [0.1, 0.18, 0.26, 0.34, 0.42]), v: 0.8, gama: 1, grano: 0.22, ancho: 3 }, veneno: { p: paletaFina(['#17380a', '#2a5e10', '#46901a', '#6cc028', '#98e040'], [0.16, 0.26, 0.36, 0.44, 0.5]), v: 0.8, gama: 1, grano: 0.24, ancho: 3 },
  luz: { p: paletaFina(['#7a4c08', '#b8801c', '#ecb440', '#ffd878', '#fff2c0'], [0.14, 0.24, 0.34, 0.44, 0.52]), v: 0.8, gama: 1, grano: 0.2, ancho: 3, suma: true }, rayo: { p: paletaFina(['#22126c', '#3c28a4', '#6048e0', '#8c7cff', '#c8beff'], [0.16, 0.26, 0.36, 0.44, 0.5]), v: 0.7, gama: 1, grano: 0.3, ancho: 2.4, suma: true },
  sangre: { p: paletaFina(['#300408', '#54080a', '#7c0e0e', '#a41a14'], [0.18, 0.26, 0.32, 0.38]), v: 0.7, gama: 1, grano: 0.2, ancho: 2 },
};
/** Prende el arma en su grilla, la avanza y la deja pintada. */
function arder(st: Est, S: Seg[], v: CapaViva | null, ve: number, K: number, el: string, lanza: boolean, R: number, tipo: string, dt: number) {
  const q = HUMOR[el], p = PINTA[el]; if (!q || !p) return null; if (dt > 0) { st.acF = (st.acF ?? 1) + dt; if (st.acF < PASO && st.finoK === K && st.ultF !== undefined) return st.ultF; dt = Math.min(0.05, st.acF); st.acF = 0; } const g = K >= 1.8 ? 2 : 1; if (!st.fino || st.finoK !== K) { st.fino = crearFino(-88 * K, -158 * K, 176 * K, 190 * K, g); st.finoK = K; } const f = st.fino, corto = !lanza && Math.hypot(S[0][2] - S[0][0], S[0][3] - S[0][1]) < 14 * K, vv = p.v * (0.9 + 0.14 * st.act) * (corto ? 0.9 : 1), hu = lanza ? { ...q, sube: q.sube * 1.3, tira: q.tira * 1.35, frio: q.frio * 0.88, pinza: (q.pinza ?? 0) * 1.25 } : corto ? { ...q, frio: q.frio * 0.8 } : q; // (lo que arde junto, una gema o la cabeza de un hacha, da una llama más alta)
  if (dt > 0) { pasoFino(f, dt, hu, K);
    S.forEach((s, i) => { const a = i ? null : st.sP, salto = a ? Math.hypot(s[2] - a[2], s[3] - a[3]) : 0, L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1, parada = Math.abs(s[3] - s[1]) / L;
      // (lo que barrió entre un cuadro y el otro también prende, girando alrededor de la mano: el arma deja su estela)
      if (a && salto > 3 * g && salto < 130 * K) { const m = Math.min(96, Math.ceil(salto / (0.8 * g))), L0 = Math.hypot(a[2] - a[0], a[3] - a[1]), a0 = Math.atan2(a[3] - a[1], a[2] - a[0]); let da = Math.atan2(s[3] - s[1], s[2] - s[0]) - a0; da = ((((da + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI; const gira = lanza || corto ? 0 : 1; // (la gema y la cabeza del hacha van de un punto al otro; la hoja gira)
        for (let b = 1; b < m; b++) { const w = b / m, an = a0 + da * w, l = L0 + (L - L0) * w, x0 = a[0] + (s[0] - a[0]) * w, y0 = a[1] + (s[1] - a[1]) * w, x1 = gira ? x0 + Math.cos(an) * l : a[2] + (s[2] - a[2]) * w, y1 = gira ? y0 + Math.sin(an) * l : a[3] + (s[3] - a[3]) * w, h = vv * (0.3 + 0.55 * w * w) * (p.suma ? 0.62 : 1); if (lanza) { for (let yy = -R * 0.8; yy <= R * 0.8; yy += g) prenderFino(f, (x0 + x1) / 2, (y0 + y1) / 2 + yy, h); } else { const n = Math.ceil(l / g); for (let k = Math.floor(n * 0.2); k <= n; k++) prenderFino(f, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, h * (0.8 + 0.2 * H(k >> 1, 3))); } } }
      if (lanza) { const cx = tipo === 'varita' ? s[2] : (s[0] + s[2]) / 2, cy = tipo === 'varita' ? s[3] : (s[1] + s[3]) / 2, Q = R + 4 * K; for (let yy = -Q; yy <= Q; yy += g) for (let xx = -Q; xx <= Q; xx += g) { const r = Math.hypot(xx, yy), an = Math.atan2(yy, xx), borde = R + K * (0.9 + 2.8 * H(Math.floor(f.t * 9), Math.round(an * 2.4))) * (yy > 0 ? 0.5 : 1); if (r <= borde) prenderFino(f, cx + xx, cy + yy, vv * (r <= R ? 0.98 : 0.92 - 0.3 * ((r - R) / (borde - R + 0.01)))); } return; }
      if (ve === 63 || v) prenderTramo(f, s[0], s[1], s[2], s[3], vv, p.ancho * K * (0.3 + 0.7 * parada), i); else for (let k = 0; k < 6; k++) if ((ve >> k) & 1) prenderTramo(f, s[0] + ((s[2] - s[0]) * k) / 6, s[1] + ((s[3] - s[1]) * k) / 6, s[0] + ((s[2] - s[0]) * (k + 1)) / 6, s[1] + ((s[3] - s[1]) * (k + 1)) / 6, vv, p.ancho * K * (0.3 + 0.7 * parada), i); });
    if (!lanza && v?.arma) { const m = v.arma; prenderPlantilla(f, m.m, m.x, m.y, m.w, m.h, vv, el === 'fuego' || el === 'sombra' ? 0.42 : 0.2); if (corto && S.length === 1 && !/guadana|hoz/.test(tipo)) prenderTramo(f, m.x + m.w * 0.1, m.y + m.h * 0.7, m.x + m.w * 0.9, m.y + m.h * 0.7, vv * 0.92, p.ancho * K * 0.6, 5); }
    st.sP = [...S[0]] as Seg; }
  return (st.ultF = pintarFino(f, p.p, 0.07, p.gama, p.grano, (Math.abs(q.sube) + q.tira * 0.5) * K * Math.sign(q.sube)));
}

// ------------------------------------------------------------------ la gema: una esfera de verdad, que gira, armada una vez por elemento y tamaño
const NG = 24, gemas = new Map<string, HTMLCanvasElement>();
const hz = (x: number, y: number, z: number) => { let h = (x * 374761393 + y * 668265263 + z * 1440662683) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x: number, y: number, z: number) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (v: number) => v * v * (3 - 2 * v), u = f(x - X), v = f(y - Y), w = f(z - Z), m = (a: number, b: number, k: number) => a + (b - a) * k;
  return m(m(m(hz(X, Y, Z), hz(X + 1, Y, Z), u), m(hz(X, Y + 1, Z), hz(X + 1, Y + 1, Z), u), v), m(m(hz(X, Y, Z + 1), hz(X + 1, Y, Z + 1), u), m(hz(X, Y + 1, Z + 1), hz(X + 1, Y + 1, Z + 1), u), v), w); }
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function gema(el: string, R: number): HTMLCanvasElement {
  const k = el + R; let cv = gemas.get(k); if (cv) return cv; const D = R * 2 + 3; cv = document.createElement('canvas'); cv.width = D * NG; cv.height = D; const g = cv.getContext('2d')!, im = g.createImageData(D * NG, D);
  const T = tonos(el).map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  for (let f = 0; f < NG; f++) { const an = (f / NG) * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an);
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const X = (x - R - 1) / (R + 0.35), Y = (y - R - 1) / (R + 0.35), r2 = X * X + Y * Y, i = (y * D * NG + f * D + x) * 4;
      if (r2 > 1) { if ((x - R - 1) ** 2 + (y - R - 1) ** 2 <= (R + 1.2) ** 2) { im.data[i] = T[0][0] * 0.7; im.data[i + 1] = T[0][1] * 0.7; im.data[i + 2] = T[0][2] * 0.7; im.data[i + 3] = 255; } continue; } // (el canto oscuro, así la gema se separa de su llama)
      const Z = Math.sqrt(1 - r2), px = X * ca + Z * sa, pz = Z * ca - X * sa, py = Y, luz = Math.max(0, -0.46 * X - 0.62 * Y + 0.63 * Z), v1 = ruido(px * 2.1 + 7, py * 2.1 + 3, pz * 2.1 + 5), v2 = ruido(px * 4.6 + 1, py * 4.6 + 9, pz * 4.6 + 2), v = v1 * 0.68 + v2 * 0.32, hilo = Math.max(0, 1 - Math.abs(v - 0.5) * 9), borde = 1 - Z;
      let I = 0; // de 0 a 1 en la rampa
      if (el === 'fuego') I = 0.2 + 0.72 * Math.max(0, Math.min(1, (v - 0.3) * 2.3)) + 0.22 * Z - 0.12 * borde;
      else if (el === 'sombra') I = 0.03 + 0.62 * Math.pow(hilo, 1.6) * (0.5 + 0.5 * Z) + 0.62 * Math.pow(borde, 2.2) + 0.12 * luz;
      else if (el === 'frio') { const fa = Math.round(Math.atan2(pz, px) / (Math.PI / 4)), fe = Math.round(Math.asin(Math.max(-1, Math.min(1, py))) / (Math.PI / 5)); I = 0.24 + 0.4 * luz + 0.42 * hz(fa + 9, fe + 4, 3); }
      else if (el === 'rayo') I = 0.16 + 0.24 * luz + 0.8 * Math.pow(hilo, 1.3) + 0.3 * Math.pow(borde, 3);
      else if (el === 'veneno') { const niv = -0.18 + 0.1 * Math.sin(X * 5 + an) + 0.05 * Math.sin(X * 11 - an * 2); I = Y > niv ? 0.4 + 0.3 * luz + 0.34 * Math.max(0, (v - 0.52) * 3.4) + (Y < niv + 0.14 ? 0.22 : 0) : 0.12 + 0.2 * luz + 0.3 * Math.pow(borde, 2); }
      else if (el === 'sangre') I = 0.2 + 0.42 * luz + 0.34 * Math.pow(hilo, 1.4) + 0.12 * Z;
      else if (el === 'luz') I = 0.62 + 0.4 * Z + 0.18 * (v - 0.5) * 2;
      else I = 0.2 + 0.7 * luz;
      const q = Math.max(0, Math.min(8, Math.floor(I * 8 + BY[(x & 3) + (y & 3) * 4] / 16 * 0.75 + 0.12))), col = T[q]; im.data[i] = col[0]; im.data[i + 1] = col[1]; im.data[i + 2] = col[2]; im.data[i + 3] = 255; }
    // el brillo del vidrio, quieto, arriba a la izquierda
    const bx = Math.round(R + 1 - R * 0.42), by = Math.round(R + 1 - R * 0.48), pon = (x: number, y: number, a: number) => { const i = (y * D * NG + f * D + x) * 4; for (let q = 0; q < 3; q++) im.data[i + q] = Math.round(im.data[i + q] * (1 - a) + 255 * a); };
    pon(bx, by, 1); if (R > 4) { pon(bx + 1, by, 0.85); pon(bx, by + 1, 0.7); pon(bx + 1, by - 1, 0.4); } if (R > 7) { pon(bx + 2, by - 1, 0.5); pon(bx - 1, by + 1, 0.5); pon(bx - 1, by + 2, 0.35); }
  }
  g.putImageData(im, 0, 0); gemas.set(k, cv); return cv;
}

// ------------------------------------------------------------------ las bocanadas (vaho, humo, miasma): nubecitas con su forma, armadas una vez
const bocas = new Map<string, HTMLCanvasElement>();
function bocanada(col: string, R: number, v: number): HTMLCanvasElement {
  const k = col + R + '.' + v; let cv = bocas.get(k); if (cv) return cv; const D = R * 2 + 1; cv = document.createElement('canvas'); cv.width = D; cv.height = D; const g = cv.getContext('2d')!; g.fillStyle = col;
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const X = (x - R) / (R + 0.5), Y = (y - R) / (R + 0.5), d = 1 - Math.hypot(X, Y * 1.15) + (ruido(x / Math.max(2, R * 0.55) + v * 13, y / Math.max(2, R * 0.55) + v * 7, v) - 0.5) * 0.9, q = Math.floor(d * 5 + BY[(x & 3) + (y & 3) * 4] / 16); if (q <= 0) continue; g.globalAlpha = Math.min(1, q / 4); g.fillRect(x, y, 1, 1); }
  bocas.set(k, cv); return cv;
}

// ------------------------------------------------------------------ lo que suelta (en puntos de la figura, desde el ancla)
type KP = 'brasa' | 'humo' | 'vaho' | 'copo' | 'astilla' | 'chispa' | 'gota' | 'mancha' | 'burbuja' | 'miasma' | 'mota';
interface PG { k: KP; el: string; x: number; y: number; vx: number; vy: number; t: number; d: number; s: number; r: number }
/** Lo menos que dura un paso del fuego: a 144 o 240 cuadros por segundo, calcularlo en cada uno lo borronea y se pierden las lenguas. */
const PASO = 0.0115;
interface Est { fino?: FuegoFino; finoK?: number; acF?: number; ultF?: Pintado; sP: Seg | null; el: string; ps: PG[]; ac: Map<string, number>; s0: Seg | null; vx: number; vy: number; gota: number; fogon: number; prox: number; tier: number; tx: number; act: number }
const ests = new WeakMap<object, Est>();
function est(e: object, el: string): Est { let s = ests.get(e); if (!s || s.el !== el) { s = { el, ps: [], ac: new Map(), s0: null, sP: null, vx: 0, vy: 0, gota: 0, fogon: -9, prox: 0, tier: -9, tx: 0, act: 0.5 }; ests.set(e, s); } return s; }
const TOPE = 260;
function cuota(s: Est, k: string, porSeg: number, dt: number) { const a = (s.ac.get(k) ?? A()) + porSeg * dt, n = Math.floor(a); s.ac.set(k, a - n); return n; }

/**
 * Pinta el arma viva alrededor de un cuerpo grande. `cuerpo` dibuja al héroe con el ancla en (px, py); `q.hoja` y `q.vivo` van en puntos de la figura; `K` cuántas
 * veces el tamaño del mundo mide; `fuerza` de 0 a 1 (la entrada desde la penumbra). `quien` guarda su estado (lo que soltó, el pulso).
 */
export function armaGrande(c: C2, quien: { acc: string }, q: CuadroG, px: number, py: number, K: number, el: ElemArma, tipo: string, t: number, dt: number, fuerza: number, cuerpo: () => void) {
  const v = q.vivo ?? null, hj = q.hoja, i0 = hj && hj.length >= 9 ? 5 : 0; const S: Seg[] = v?.segs?.length ? v.segs : hj ? [[hj[i0], hj[i0 + 1], hj[i0 + 2], hj[i0 + 3]]] : []; if (!S.length) { cuerpo(); return; }
  const ve = v ? 63 : hj && hj.length > 4 ? hj[4] : 63, d = Math.min(0.05, Math.max(0, dt)), st = est(quien, el), T = tonos(el), pega = quien.acc === 'atacar' || quien.acc === 'lanzar', lanza = LANZA.test(tipo), s = S[0], f = Math.max(0, Math.min(1, fuerza)), aire = AIRE[el] ?? AIRE.acero;
  st.act += ((pega ? 1 : 0.55) - st.act) * Math.min(1, d * 6); const pul = pulso(el, t);
  // cuánto corre el arma (suavizado: el cuerpo cambia 12 veces por segundo)
  if (st.s0 && dt > 0) { const vx = (s[2] - st.s0[2]) / Math.max(dt, 0.008), vy = (s[3] - st.s0[3]) / Math.max(dt, 0.008); if (Math.hypot(vx, vy) < 9000) { const k = Math.min(1, dt * 11); st.vx += (vx - st.vx) * k; st.vy += (vy - st.vy) * k; } } st.s0 = [s[0], s[1], s[2], s[3]];
  const mx = px + (s[0] + s[2]) / 2, my = py + (s[1] + s[3]) / 2, L = Math.hypot(s[2] - s[0], s[3] - s[1]);
  c.save(); c.imageSmoothingEnabled = false;
  // 1. el aire y el piso
  if (aire.a > 0 && f > 0) { c.globalCompositeOperation = 'lighter'; for (const b of S) { const R = (aire.r + L / K * 0.35) * K, x = px + (b[0] + b[2]) / 2, y = py + (b[1] + b[3]) / 2, g = c.createRadialGradient(x, y - 4 * K, 0, x, y - 4 * K, R); for (const [q2, w2] of CAE) g.addColorStop(q2, `rgba(${aire.c},${(aire.a * w2 * pul * f) / S.length})`); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - R, y - 4 * K - R, R * 2, R * 2); }
    charco(c, px + ((s[0] + s[2]) / 2) * 0.8, py + 2 * K, Math.round(22 * K), aire.c, aire.a * 0.3 * pul * f); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  const reg = region(S, px, py, K, v?.arma), R = Math.max(2, Math.round((tipo === 'varita' ? 2 : tipo === 'cetro' ? 2.7 : 3.4) * K)), ll = f > 0 ? arder(st, S, v, v ? 63 : ve, K, el, lanza, R, tipo, d) : null;
  // (sin la medida exacta, cuadros de antes: si el cuerpo tapa la mitad del arma o más, la llama va detrás)
  const atras = !v && [0, 1, 2, 3, 4, 5].filter((i) => (ve >> i) & 1).length < 4; if (atras && ll) { c.globalAlpha = f; c.drawImage(ll.cv, 0, 0, ll.w, ll.h, px + ll.x, py + ll.y, ll.w, ll.h); c.globalAlpha = 1; }
  // 2. el cuerpo
  c.restore(); cuerpo(); c.save(); c.imageSmoothingEnabled = false;
  if (f <= 0) { st.ps.length = 0; c.restore(); return; }
  // 3. la hoja encendida en sus propios puntos
  if (v?.arma) hojaEncendida(c, v, st, px, py, K, el, t, T, f, lanza); else if (!v && el !== 'acero') filoSuelto(c, S, ve, px, py, K, T, pul, f);
  if (el === 'acero') { if (v?.arma) destelloAcero(c, S[0], px, py, K, t, T, f); c.restore(); return; }
  // 4 y 5. lo que la abraza
  capa(c, reg, (g) => { elemento(g, st, S, ve, v, px, py, K, el, lanza, tipo, R, t, T, pega, f, atras ? null : ll); if (v?.tapa) { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.drawImage(v.tapa.cv, px + v.tapa.x, py + v.tapa.y); } });
  // (el corazón de la luz, apenas, encima de todo)
  const ves = seVe(v, S, K, ve); c.globalCompositeOperation = 'lighter'; for (const [bi, b] of S.entries()) { const cl = Math.min(1, cuantos(ves[bi]) / 3); if (!cl) continue; const R = (lanza ? 11 : 9) * K, x = px + (lanza ? (b[0] + b[2]) / 2 : b[0] + (b[2] - b[0]) * 0.7), y = py + (lanza ? (b[1] + b[3]) / 2 : b[1] + (b[3] - b[1]) * 0.7), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${aire.c},${0.3 * pul * f * cl})`); g.addColorStop(1, `rgba(${aire.c},0)`); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
  // 6. lo que suelta
  soltar(st, S, ves, K, el, lanza, t, d, pega); mover(st, d, K, 3 * K); for (const p of st.ps) dibujarP(c, p, px, py, K, f);
  c.restore(); void mx; void my;
}

/** Cómo cae la luz con la distancia (sin canto a la vista). */
const CAE: [number, number][] = [[0, 1], [0.14, 0.72], [0.3, 0.42], [0.48, 0.2], [0.7, 0.06], [0.86, 0.015], [1, 0]];
/** Cómo late la luz de cada elemento (cerca de 1, nunca un apagón). */
function pulso(el: string, t: number): number {
  switch (el) { case 'fuego': return 0.88 + 0.08 * Math.sin(t * 11.3) * Math.sin(t * 4.1) + 0.05 * Math.sin(t * 23.7); case 'rayo': return H(Math.floor(t * 17)) < 0.3 ? 1.18 : 0.84; case 'sangre': { const u = t % 1.15; return 0.8 + 0.3 * Math.exp(-((u - 0.06) ** 2) / 0.004) + 0.2 * Math.exp(-((u - 0.3) ** 2) / 0.005); } case 'sombra': return 0.84 + 0.12 * Math.sin(t * 1.9) + 0.05 * Math.sin(t * 7.1); default: return 0.92 + 0.08 * Math.sin(t * 2.3); }
}
/** El charco de luz en el piso. */
function charco(c: C2, x: number, y: number, rx: number, rgb: string, a: number) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(1, 0.42); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); for (const [q, w] of CAE) g.addColorStop(q, `rgba(${rgb},${a * w})`); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); }
/** Hasta dónde llega lo del elemento alrededor de sus tramos. */
function region(S: Seg[], px: number, py: number, K: number, m?: MascaraViva | null) { const xs = S.flatMap((s) => [s[0], s[2]]), ys = S.flatMap((s) => [s[1], s[3]]); if (m) { xs.push(m.x, m.x + m.w); ys.push(m.y, m.y + m.h); } const x = Math.floor(px + Math.min(...xs) - 34 * K), y = Math.floor(py + Math.min(...ys) - 62 * K); return { x, y, w: Math.ceil(px + Math.max(...xs) + 34 * K) - x, h: Math.ceil(py + Math.max(...ys) + 24 * K) - y }; }
/** Arma una capa aparte (para poder recortarla) y la pega. */
function capa(c: C2, r: { x: number; y: number; w: number; h: number }, dib: (g: C2) => void) { const g = mesa(r.w, r.h); g.setTransform(1, 0, 0, 1, -r.x, -r.y); g.save(); dib(g); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(g.canvas, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h); }

// ------------------------------------------------------------------ 3. la hoja en sus propios puntos
const filos = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/** El canto del arma: sus puntos de borde (una vez por cuadro). */
function cantoDe(cv: HTMLCanvasElement): HTMLCanvasElement { let o = filos.get(cv); if (o) return o; const w = cv.width, h = cv.height, dentro = document.createElement('canvas'); dentro.width = w; dentro.height = h; const g = dentro.getContext('2d')!; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'destination-in'; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(cv, x, y);
  o = document.createElement('canvas'); o.width = w; o.height = h; const k = o.getContext('2d')!; k.drawImage(cv, 0, 0); k.globalCompositeOperation = 'destination-out'; k.drawImage(dentro, 0, 0); dentro.width = dentro.height = 0; filos.set(cv, o); return o; }
/** Tiñe una plantilla (los puntos del arma o su canto) con un degradé a lo largo del tramo y la pega. */
function plantilla(c: C2, cv: HTMLCanvasElement, x: number, y: number, s: Seg, px: number, py: number, paradas: [number, string][], modo: GlobalCompositeOperation, a: number) {
  const w = cv.width, h = cv.height, g = mesa(w, h); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; const dx = s[2] - s[0], dy = s[3] - s[1], corto = Math.hypot(dx, dy) < 4, X0 = px + s[0] - x, Y0 = py + s[1] - y, gr = corto ? g.createLinearGradient(0, h, 0, 0) : g.createLinearGradient(X0, Y0, X0 + dx, Y0 + dy); for (const [u, col] of paradas) gr.addColorStop(Math.max(0, Math.min(1, u)), col); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  c.globalCompositeOperation = modo; c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(g.canvas, 0, 0, w, h, x, y, w, h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
const rgba = (h: string, a: number) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
/** Bandas que corren por la hoja (de la mano a la punta si `vel` es positiva): `n` crestas con su valle. */
const corre = (t: number, vel: number, n: number, valle: string, cresta: string): [number, string][] => { const o: [number, string][] = [], f = ((t * vel) % 1 + 1) % 1; for (let i = -1; i <= n; i++) { const u = (i + f) / n; o.push([u, cresta], [u + 0.5 / n, valle]); } return o.filter(([u]) => u >= 0 && u <= 1).sort((a, b) => a[0] - b[0]); };
function hojaEncendida(c: C2, v: CapaViva, st: Est, px: number, py: number, K: number, el: string, t: number, T: string[], f: number, lanza: boolean) {
  const m = v.arma!, x = px + m.x, y = py + m.y, s = v.segs[0], canto = cantoDe(m.cv), P = (cv: HTMLCanvasElement, pa: [number, string][], modo: GlobalCompositeOperation, a: number) => plantilla(c, cv, x, y, s, px, py, pa, modo, a * f);
  switch (el) {
    case 'fuego': { const w = (u: number) => 0.5 + 0.5 * Math.sin(u * 7 - t * 9), corto = Math.hypot(s[2] - s[0], s[3] - s[1]) < 14 * K, pa: [number, string][] = []; for (let i = 0; i <= 8; i++) { const u = i / 8, q = Math.min(1, 0.25 + 0.6 * u + 0.3 * w(u)); pa.push([u, q > 0.92 ? T[7] : q > 0.72 ? T[5] : q > 0.5 ? T[4] : T[3]]); } P(m.cv, pa, 'source-over', lanza ? 0.4 : corto ? 0.45 : 0.62); P(canto, [[0, T[5]], [0.5, T[6]], [1, T[8]]], 'lighter', 0.55); break; }
    case 'sombra': P(m.cv, [[0, '#0a0410'], [1, '#14061f']], 'source-over', lanza ? 0.35 : 0.66); P(canto, corre(t, 0.55, 2, T[3], T[7]), 'source-over', 0.92); break;
    case 'frio': P(m.cv, [[0, T[3]], [0.45, T[4]], [1, T[6]]], 'source-over', 0.5); P(canto, corre(t, 0.22, 2, T[6], T[8]), 'source-over', 0.85); break;
    case 'rayo': { const z = t - st.fogon < 0.09 ? 1 : 0; P(m.cv, [[0, T[2]], [1, T[4]]], 'source-over', 0.42 + 0.3 * z); P(canto, corre(t, 1.7, 3, T[4], T[8]), 'lighter', 0.6 + 0.4 * z); if (z) P(m.cv, [[0, T[7]], [1, T[8]]], 'lighter', 0.8); break; }
    case 'veneno': P(m.cv, corre(t, 0.3, 3, T[2], T[4]), 'source-over', 0.62); P(canto, corre(t, 0.3, 3, T[4], T[7]), 'source-over', 0.7); break;
    case 'sangre': { const u = pulso('sangre', t); P(m.cv, corre(t, 0.24, 3, T[1], T[3]), 'source-over', 0.74); P(canto, corre(t, 0.24, 3, T[3], T[6]), 'source-over', 0.45 + 0.35 * (u - 0.8)); break; }
    case 'luz': P(m.cv, [[0, T[3]], [0.5, T[5]], [1, T[7]]], 'source-over', 0.55); P(m.cv, corre(t, 0.35, 1, rgba(T[5], 0), T[7]), 'lighter', 0.42); P(canto, [[0, T[6]], [1, T[8]]], 'lighter', 0.6); break;
    case 'acero': { const w = (t % 3.2) / 0.7; if (w < 1.3) P(m.cv, [[w - 0.2, 'rgba(255,255,255,0)'], [w - 0.05, '#ffffff'], [w + 0.08, 'rgba(255,255,255,0)']], 'lighter', 0.95); break; }
  }
}
/** Sin plantilla (cuadros de antes): el filo a lo largo de su tramo. */
function filoSuelto(c: C2, S: Seg[], ve: number, px: number, py: number, K: number, T: string[], pul: number, f: number) { c.globalCompositeOperation = 'lighter'; for (const s of S) for (let i = 0; i < 6; i++) { if (!((ve >> i) & 1)) continue; const p = (u: number): [number, number] => [px + s[0] + (s[2] - s[0]) * u, py + s[1] + (s[3] - s[1]) * u], [a, b] = p(i / 6), [x, y] = p((i + 1) / 6); raya(c, a, b, x, y, T[5], 0.35 * pul * f, Math.max(1, Math.round(K))); raya(c, a, b, x, y, T[7], 0.7 * pul * f, 1); } c.globalCompositeOperation = 'source-over'; }
/** El destello en cruz cuando el brillo del acero llega a la punta. */
function destelloAcero(c: C2, s: Seg, px: number, py: number, K: number, t: number, T: string[], f: number) { const w = (t % 3.2) - 0.66; if (w < 0 || w > 0.34) return; const k = Math.sin((w / 0.34) * Math.PI), l = Math.round(5.5 * K * k), x = px + s[2], y = py + s[3]; c.globalCompositeOperation = 'lighter'; estrella(c, x, y, l, T, 0.95 * f); c.globalCompositeOperation = 'source-over'; }
/** Una estrella de puntos: cuatro puntas largas y finas y cuatro cortas. */
function estrella(c: C2, x: number, y: number, l: number, T: string[], a: number, giro = 0) { if (l < 1) return; for (let i = 0; i < 8; i++) { const an = giro + (i * Math.PI) / 4, L2 = i % 2 ? l * 0.42 : l; for (let q = 1; q <= L2; q++) { const u = q / (L2 + 1); pt(c, x + Math.cos(an) * q, y + Math.sin(an) * q, u < 0.35 ? T[8] : u < 0.7 ? T[7] : T[5], a * (1 - u) ** 0.7); } } pt(c, x - 1, y - 1, T[8], a, 3, 3); }

// ------------------------------------------------------------------ 4. lo que abraza al arma
type Pintado = ReturnType<typeof pintarFino>;
function elemento(g: C2, st: Est, S: Seg[], ve: number, v: CapaViva | null, px: number, py: number, K: number, el: string, lanza: boolean, tipo: string, R: number, t: number, T: string[], pega: boolean, f: number, ll: Pintado) {
  const ve_ = (u: number) => (ve >> Math.max(0, Math.min(5, Math.floor(u * 6)))) & 1, arde = el === 'fuego' || el === 'sombra', llama = (a: number, x0 = -1e9, y0 = -1e9, x1 = 1e9, y1 = 1e9) => { if (!ll) return; const X = Math.max(ll.x, Math.floor(x0)), Y = Math.max(ll.y, Math.floor(y0)), W = Math.min(ll.x + ll.w, Math.ceil(x1)) - X, H2 = Math.min(ll.y + ll.h, Math.ceil(y1)) - Y; if (W < 1 || H2 < 1) return; g.globalAlpha = a; g.drawImage(ll.cv, X - ll.x, Y - ll.y, W, H2, px + X, py + Y, W, H2); g.globalAlpha = 1; };
  /** El arma se lee entre el fuego: donde está, la llama va a medias. */
  const calar = (viva: number, resto: number) => { if (!v) return; g.globalCompositeOperation = 'destination-out'; if (v.arma) { g.globalAlpha = viva; g.drawImage(v.arma.cv, px + v.arma.x, py + v.arma.y); } if (v.resto) { g.globalAlpha = resto; g.drawImage(v.resto.cv, px + v.resto.x, py + v.resto.y); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
  llama(f); calar(arde ? 0.4 : 0.7, arde ? 0.5 : 0.7);
  S.forEach((s, si) => { const en = (u: number): [number, number] => [px + s[0] + (s[2] - s[0]) * u, py + s[1] + (s[3] - s[1]) * u], ts = t + si * 0.37;
    if (lanza) { if (!ve_(0.95)) return; const [x, y] = tipo === 'varita' ? en(1) : en(0.5); remate(g, st, x, y, R, K, el, ts, T, f, pega); if (arde) llama(0.62 * f, x - px - R - 2, y - py - R * 0.15, x - px + R + 2, y - py + R + 2 * K); return; } // (la llama también le pasa por delante a la gema, por abajo)
    if (el === 'frio') hielo(g, s, px, py, K, t + si, T, f, ve_, si); else if (el === 'rayo') arcos(g, st, s, px, py, K, t, T, f, ve_, pega, si); else if (el === 'luz') runas(g, s, px, py, K, t + si, T, f, ve_, pega); else if (el === 'veneno' || el === 'sangre') perlas(g, s, px, py, K, t + si * 0.5, T, f, ve_, si ? 0 : st.gota); });
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}

/** El remate de los que lanzan: la gema que gira, su llama por detrás y por delante, y las motas que la rodean. */
function remate(g: C2, st: Est, x: number, y: number, R: number, K: number, el: string, t: number, T: string[], f: number, pega: boolean) {
  const X = Math.round(x), Y = Math.round(y), D = R * 2 + 3, orb = (atras: boolean) => { for (let i = 0; i < 4; i++) { const a = t * (1.9 + i * 0.35) + (i * Math.PI) / 2, s = Math.sin(a); if (s < 0 !== atras) continue; const mx = X + Math.cos(a) * (R + 2.4 * K), my = Y + s * (R * 0.42 + 0.8 * K) - Math.cos(a) * 0.8 * K, w = atras ? 1 : Math.max(1, Math.round(K * 0.7)); pt(g, mx, my, atras ? T[4] : T[7], (atras ? 0.6 : 0.95) * f, w, w); for (let q = 1; q < 4; q++) { const b = a - q * 0.13; pt(g, X + Math.cos(b) * (R + 2.4 * K), Y + Math.sin(b) * (R * 0.42 + 0.8 * K) - Math.cos(b) * 0.8 * K, T[4], (atras ? 0.3 : 0.5) * (1 - q / 4) * f); } } };
  void st; g.globalAlpha = f; orb(true);
  if (el === 'rayo') arcosGema(g, X, Y, R, K, t, T, f); if (el === 'luz') { g.globalAlpha = 1; estrella(g, X, Y, Math.round((R + (5 + 1.6 * Math.sin(t * 2.7)) * K) * (pega ? 1.3 : 1)), T, 0.8 * f, t * 0.25); }
  g.globalAlpha = f; const lat = el === 'sangre' ? Math.floor(((t % 1.15) / 1.15) * NG) : Math.floor(t * (el === 'fuego' ? 13 : el === 'rayo' ? 15 : 9)) % NG; g.drawImage(gema(el, R), lat * D, 0, D, D, X - R - 1, Y - R - 1, D, D);
  if (el === 'frio') for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.62 + (H(i, 4) - 0.5) * 0.3, l = (1.6 + 1.5 * H(i, 9)) * K; cristal(g, X + Math.cos(a) * R * 0.86, Y - Math.sin(a) * R * 0.5 + R * 0.5, a + Math.PI * (Math.sin(a) > 0 ? 0 : 1), l, K * 0.5, T, f); }
  g.globalAlpha = f; orb(false);
}
/** Un cristal: una esquirla de tres caras con su filo claro. */
function cristal(g: C2, x: number, y: number, an: number, l: number, w: number, T: string[], f: number) { const n = Math.max(2, Math.round(l)), ca = Math.cos(an), sa = Math.sin(an), nx = -sa, ny = ca; for (let i = 0; i <= n; i++) { const u = i / n, m = Math.max(0, w * (u < 0.3 ? 0.75 + u : 1.05 * (1 - (u - 0.3) / 0.72))), X = x + ca * i, Y = y + sa * i; raya(g, X - nx * (m + 1), Y - ny * (m + 1), X + nx * (m + 1), Y + ny * (m + 1), T[2], 0.9 * f); if (m > 0.2) raya(g, X - nx * m, Y - ny * m, X + nx * m, Y + ny * m, T[5], f); if (m > 0.5) raya(g, X - nx * m, Y - ny * m, X, Y, T[7], f); } pt(g, x + ca * n, y + sa * n, T[8], f); }
/** El hielo de la hoja: cristales que crecen en el filo, aguantan y se quiebran, y el brillo que salta de uno a otro. */
function hielo(g: C2, s: Seg, px: number, py: number, K: number, t: number, T: string[], f: number, ve_: (u: number) => number, si: number) {
  const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1, ex = dx / L, ey = dy / L, n = Math.max(4, Math.min(9, Math.round(L / (5 * K))));
  for (let i = 0; i < n; i++) { const u = 0.1 + (0.86 * (i + 0.5)) / n; if (!ve_(u)) continue; const per = 5 + 3 * H(i, 31 + si), e = (t / per + H(i, 17)) % 1, crece = Math.min(1, e / 0.35) * (e > 0.94 ? 0 : 1); if (crece <= 0.05) continue; const lado = i % 2 ? 1 : -1, an = Math.atan2(ex * lado + ey * 0.62, -ey * lado + ex * 0.62), l = (2 + 2.6 * H(i, 53)) * K * crece, x = px + s[0] + dx * u - ey * lado * 0.9 * K, y = py + s[1] + dy * u + ex * lado * 0.9 * K; cristal(g, x, y, an, l, K * 0.42, T, f);
    const b = Math.max(0, Math.sin(t * 1.9 - i * 1.25)) ** 14; if (b > 0.25) estrella(g, x + Math.cos(an) * l, y + Math.sin(an) * l, Math.round(2.6 * K * b), T, b * f); }
}
/** Un arco quebrado entre dos puntos, con su resplandor, su cuerpo y su alma. */
function arco(g: C2, x0: number, y0: number, x1: number, y1: number, amp: number, sm: number, T: string[], a: number, grueso: boolean) {
  let P: [number, number][] = [[x0, y0], [x1, y1]], am = amp; for (let q = 0; q < 4; q++) { const o: [number, number][] = [P[0]]; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], L = Math.hypot(bx - ax, by - ay) || 1, z = (H(sm + q * 13, i * 3.7) - 0.5) * am; o.push([(ax + bx) / 2 - ((by - ay) / L) * z, (ay + by) / 2 + ((bx - ax) / L) * z], [bx, by]); } P = o; am *= 0.52; }
  const tr = (col: string, al: number, w: number) => { for (let i = 1; i < P.length; i++) raya(g, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], col, al, w); }; if (grueso) tr(T[3], a * 0.22, 7); tr(T[4], a * 0.42, grueso ? 4 : 3); if (grueso) tr(T[6], a * 0.9, 2); tr(T[8], a, 1); return P; }
/** El rayo de la hoja: arcos que la recorren, uno que se escapa al aire y, cada tanto, la descarga a tierra. */
function arcos(g: C2, st: Est, s: Seg, px: number, py: number, K: number, t: number, T: string[], f: number, ve_: (u: number) => number, pega: boolean, si: number) {
  const paso = Math.floor(t * 16) + si * 97, dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, en = (u: number): [number, number] => [px + s[0] + dx * u, py + s[1] + dy * u];
  for (let a = 0; a < (pega ? 4 : 3); a++) { const k = Math.floor(paso / (1 + (a & 1))) + a * 31; if (H(k, 5) < 0.2) continue; const u0 = 0.05 + 0.5 * H(k, 1), u1 = Math.min(1, u0 + 0.28 + 0.42 * H(k, 2)); if (!ve_(u0) || !ve_(u1)) continue; const [x0, y0] = en(u0), [x1, y1] = en(u1); arco(g, x0, y0, x1, y1, Math.max(5 * K, L * 0.2), k, T, (a ? 0.85 : 1) * f, a === 0); }
  if (H(paso, 41) > 0.45) { const u = 0.35 + 0.6 * H(paso, 43), l = (6 + 8 * H(paso, 47)) * K, sd = H(paso, 53) < 0.5 ? -1 : 1; if (ve_(u)) { const [x, y] = en(u), P = arco(g, x, y, x + (nx * sd + (H(paso, 59) - 0.5)) * l, y + (ny * sd - 0.5 * H(paso, 61)) * l, l * 0.5, paso, T, 0.9 * f, false), m = P[P.length >> 1]; arco(g, m[0], m[1], m[0] + (H(paso, 67) - 0.5) * l, m[1] - H(paso, 71) * l * 0.6, l * 0.3, paso + 9, T, 0.6 * f, false); } }
  if (!si && t > st.prox) { if (st.prox > 0) { st.fogon = t; const lado = en(1)[0] - px; st.tier = H(t * 37) > 0.4 && Math.abs(lado) > 9 * K ? t : -9; st.tx = Math.sign(lado) * (3 + 10 * H(t * 91)) * K; } // (hacia afuera, nunca por encima del cuerpo)
    st.prox = t + 0.8 + 1.5 * H(t * 53); }
  if (!si && t - st.tier < 0.13 && ve_(0.95)) { const [x, y] = en(1), ty = py + 2 * K; if (ty - y > 6 * K) { arco(g, x, y, x + st.tx, ty, 12 * K, Math.floor(t * 24) + 700, T, f * (1 - (t - st.tier) / 0.16), true); pt(g, x + st.tx - 3 * K, ty, T[6], 0.8 * f, Math.round(6 * K), 1); pt(g, x + st.tx - 1.5 * K, ty - 1, T[8], 0.9 * f, Math.round(3 * K), 2); } }
}
/** Los hilos que salen de la gema del rayo y vuelven a ella. */
function arcosGema(g: C2, X: number, Y: number, R: number, K: number, t: number, T: string[], f: number) { const paso = Math.floor(t * 15); for (let a = 0; a < 4; a++) { const k = Math.floor(paso / (1 + (a % 3))) + a * 17; if (H(k, 3) < 0.25) continue; const an = H(k, 7) * Math.PI * 2, l = R + (3 + 7 * H(k, 11)) * K; arco(g, X + Math.cos(an) * R * 0.7, Y + Math.sin(an) * R * 0.7, X + Math.cos(an + (H(k, 13) - 0.5)) * l, Y + Math.sin(an + (H(k, 13) - 0.5)) * l * 0.9, l * 0.5, k, T, (a ? 0.75 : 1) * f, a === 0); } }
/** Las runas de la hoja sagrada: flotan a los lados, se encienden de a una de la guarda a la punta, y la estrella gira en la punta. */
const RUNAS = [['1000', '1110', '1001', '1110', '1000', '1000'], ['1000', '1101', '0110', '0110', '1011', '0001'], ['0110', '0110', '1111', '0110', '1001', '1001'], ['1111', '1000', '0110', '0001', '1111', '0100'], ['1001', '1111', '0110', '0110', '0110', '1111'], ['0100', '1110', '0101', '0110', '1100', '0100']];
function runas(g: C2, s: Seg, px: number, py: number, K: number, t: number, T: string[], f: number, ve_: (u: number) => number, pega: boolean) {
  const dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(2, Math.min(5, Math.round(L / (8 * K)))), z = K >= 1.8 ? 2 : 1;
  for (let i = 0; i < n; i++) { const u = 0.12 + (0.78 * (i + 0.5)) / n; if (!ve_(u)) continue; const fase = t * 1.5 - i * 1.15, w = Math.max(0, Math.sin(fase)) ** 1.5, vuelta = Math.floor(fase / (Math.PI * 2)); if (w < 0.04) continue; const sd = (i + vuelta) % 2 ? 1 : -1, le = (6.5 + 1.2 * Math.sin(t * 1.3 + i)) * K * sd, x = Math.round(px + s[0] + dx * u + nx * le - 2 * z), y = Math.round(py + s[1] + dy * u + ny * le - 3 * z - w * 1.5 * K), G = RUNAS[(((i * 2 + vuelta) % RUNAS.length) + RUNAS.length) % RUNAS.length];
    const a = w * f, gr = g.createRadialGradient(x + 2 * z, y + 3 * z, 0, x + 2 * z, y + 3 * z, 5.5 * z); gr.addColorStop(0, rgba(T[5], 0.34 * a)); gr.addColorStop(1, rgba(T[5], 0)); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - 4 * z, y - 3 * z, 12 * z, 12 * z);
    for (const [o, col, k] of [[1, T[0], 0.7], [0, w > 0.72 ? T[8] : T[6], 1]] as const) G.forEach((fila, fy) => { for (let q = 0; q < 4; q++) if (fila[q] === '1') pt(g, x + q * z + o, y + fy * z + o, col, a * k, z, z); }); }
  if (ve_(0.95)) estrella(g, px + s[2], py + s[3], Math.round((6.4 + 1.8 * Math.sin(t * 3.1)) * K * (pega ? 1.4 : 1)), T, 0.95 * f, t * 0.35);
}
/** Lo que corre por la hoja envenenada o ensangrentada: gotas que se juntan, bajan por el filo y brillan. */
function perlas(g: C2, s: Seg, px: number, py: number, K: number, t: number, T: string[], f: number, ve_: (u: number) => number, junta: number) {
  const baja = s[3] >= s[1], dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = L < 14 * K ? 2 : Math.max(3, Math.min(7, Math.round(L / (6 * K))));
  for (let i = 0; i < n; i++) { const e = (t * (0.13 + 0.07 * H(i, 3)) + H(i, 5)) % 1, u0 = Math.pow(e, 1.7), u = baja ? u0 : 1 - u0; if (!ve_(u)) continue; const sd = (i % 3 - 1) * K, x = px + s[0] + dx * u + nx * sd, y = py + s[1] + dy * u + ny * sd, r = Math.max(1, Math.round(K * (0.4 + 0.42 * H(i, 9)))), a = Math.min(1, e * 6, (1 - e) * 6) * f, sg = baja ? 1 : -1;
    for (let q = 2; q < 7 * r; q++) pt(g, x - (dx / L) * q * sg, y - (dy / L) * q * sg, T[5], a * 0.4 * (1 - q / (7 * r))); gota(g, x, y, r, T, a, Math.abs(dy) / L > 0.6 ? 1 : 0); }
  if (ve_(baja ? 0.97 : 0.03) && junta > 0.25) gota(g, px + (baja ? s[2] : s[0]), py + (baja ? s[3] : s[1]) + K * junta, Math.max(1, Math.round(K * 0.85 * junta)), T, f, junta * 1.6);
}

// ------------------------------------------------------------------ 6. lo que suelta
/** Qué sextos de cada tramo están a la vista de verdad, por la plantilla del arma: lo que suelta y su corazón de luz no salen de lo que el cuerpo tapa (un brillo encima de la capa). */
const vistas = new WeakMap<object, number[]>();
function seVe(v: CapaViva | null, S: Seg[], K: number, ve: number): number[] {
  if (!v) return S.map(() => ve); let o = vistas.get(v); if (o) return o; const m = v.arma, r = Math.max(2, Math.round(2.4 * K));
  o = S.map((s) => { let b = 0; if (m) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, cx = Math.round(s[0] + (s[2] - s[0]) * u - m.x), cy = Math.round(s[1] + (s[3] - s[1]) * u - m.y); bus: for (let y = Math.max(0, cy - r); y <= Math.min(m.h - 1, cy + r); y++) for (let x = Math.max(0, cx - r); x <= Math.min(m.w - 1, cx + r); x++) if (m.m[y * m.w + x]) { b |= 1 << i; break bus; } } return b; }); vistas.set(v, o); return o;
}
const cuantos = (b: number) => { let n = 0; for (let i = 0; i < 6; i++) n += (b >> i) & 1; return n; };
function soltar(st: Est, S: Seg[], ves: number[], K: number, el: string, lanza: boolean, t: number, d: number, pega: boolean) {
  const kk = 0.7 + 0.8 * st.act, echa = (k: KP, u: number, vx: number, vy: number, dur: number, r = 1, sp = 1.6) => { if (st.ps.length >= TOPE) return; const si = Math.floor(A() * S.length), s = S[si], b = Math.max(0, Math.min(5, Math.floor(u * 6))); if (!((ves[si] >> b) & 1)) return; st.ps.push({ k, el, x: s[0] + (s[2] - s[0]) * u + az(-sp, sp) * K, y: s[1] + (s[3] - s[1]) * u + az(-sp, sp) * K, vx: vx * K + st.vx * 0.1, vy: vy * K + st.vy * 0.06, t: 0, d: dur, s: A() * 100, r }); }, u = () => (lanza ? az(0.2, 1) : az(0.08, 1)), sp = lanza ? 3.2 : 1.6;
  switch (el) {
    case 'fuego': for (let i = cuota(st, 'b', 13 * kk, d); i > 0; i--) echa('brasa', u(), az(-9, 9), az(-30, -54), az(0.6, 1.5), A() < 0.3 ? 2 : 1, sp); for (let i = cuota(st, 'h', 3.4, d); i > 0; i--) echa('humo', u(), az(-4, 4), az(-26, -34), az(1, 1.7), az(2.4, 4.2), sp); break;
    case 'sombra': for (let i = cuota(st, 'm', 9 * kk, d); i > 0; i--) echa('mota', u(), az(-6, 6), az(-10, -26), az(0.7, 1.4), A() < 0.35 ? 2 : 1, sp + 2); for (let i = cuota(st, 'h', 5, d); i > 0; i--) echa('humo', u(), az(-6, 6), az(-14, -26), az(1.2, 2), az(3, 5.4), sp); break;
    case 'frio': for (let i = cuota(st, 'v', 7 * kk, d); i > 0; i--) echa('vaho', u(), az(-5, 5), az(5, 14), az(1.1, 2), az(2.6, 5), sp); for (let i = cuota(st, 'c', 7 * kk, d); i > 0; i--) echa('copo', u(), az(-5, 5), az(6, 15), az(1, 2), A() < 0.4 ? 2 : 1, sp + 1); for (let i = cuota(st, 'a', 0.7, d); i > 0; i--) echa('astilla', u(), az(-14, 14), az(-20, -4), az(0.6, 0.9), 2); break;
    case 'rayo': for (let i = cuota(st, 'c', 9 * kk + (t - st.fogon < 0.05 ? 260 : 0), d); i > 0; i--) echa('chispa', u(), az(-62, 62), az(-70, 24), az(0.16, 0.42), A() < 0.4 ? 2 : 1, sp); break;
    case 'veneno': for (let i = cuota(st, 'b', 4.4 * kk, d); i > 0; i--) echa('burbuja', u(), az(-4, 4), az(-7, -15), az(0.6, 1.3), az(0.6, 1.5), sp); for (let i = cuota(st, 'm', 4.6, d); i > 0; i--) echa('miasma', u(), az(-5, 5), az(-4, -11), az(1.5, 2.6), az(3.4, 6.4), sp + 1); break;
    case 'luz': for (let i = cuota(st, 'm', 12 * kk, d); i > 0; i--) echa('mota', u(), az(-7, 7), az(-9, -26), az(0.7, 1.6), A() < 0.35 ? 2 : 1, sp + 2); break;
  }
  if (el === 'veneno' || el === 'sangre') { const s = S[0], bajo = s[3] >= s[1] ? 1 : 0; st.gota += d / (el === 'sangre' ? 0.7 : 0.9) * (pega ? 2 : 1); if (st.gota >= 1) { st.gota = 0; if ((ves[0] >> (bajo ? 5 : 0)) & 1) st.ps.push({ k: 'gota', el, x: bajo ? s[2] : s[0], y: (bajo ? s[3] : s[1]) + K, vx: 0, vy: 4 * K, t: 0, d: 3, s: A() * 100, r: Math.max(1, Math.round(K * az(0.5, 0.85))) }); } }
}
function mover(st: Est, d: number, K: number, piso: number) {
  for (let i = st.ps.length - 1; i >= 0; i--) { const p = st.ps[i]; p.t += d; if (p.t >= p.d) { st.ps[i] = st.ps[st.ps.length - 1]; st.ps.pop(); continue; }
    switch (p.k) {
      case 'gota': p.vy += 230 * K * d; p.y += p.vy * d; if (p.y >= piso) { p.k = 'mancha'; p.y = piso; p.t = 0; p.d = 2.6; for (let q = 0; q < 4; q++) if (st.ps.length < TOPE) st.ps.push({ k: 'chispa', el: p.el, x: p.x, y: p.y - 1, vx: az(-26, 26) * K, vy: az(-34, -14) * K, t: 0, d: az(0.16, 0.3), s: 0, r: 1 }); } break;
      case 'mancha': break;
      case 'astilla': p.vy += 200 * K * d; p.x += p.vx * d; p.y += p.vy * d; if (p.y > piso) { p.y = piso; p.vx = p.vy = 0; } break;
      case 'chispa': p.vy += 150 * K * d; p.vx *= 1 - 2.4 * d; p.x += p.vx * d; p.y += p.vy * d; break;
      case 'brasa': p.vx += Math.sin(p.t * 7 + p.s) * 46 * K * d; p.vy *= 1 - 0.5 * d; p.x += p.vx * d; p.y += p.vy * d; break;
      case 'copo': p.x += p.vx * d + Math.sin(p.t * 3.4 + p.s) * 5 * K * d; p.y += p.vy * d; if (p.y > piso) p.y = piso; break;
      case 'vaho': p.vx *= 1 - 0.8 * d; p.x += p.vx * d; p.y += p.vy * d; if (p.y > piso) { p.y = piso; p.vx += (p.s > 50 ? 14 : -14) * K * d; } break;
      default: p.x += p.vx * d + Math.sin(p.t * 2.6 + p.s) * 4 * K * d; p.y += p.vy * d;
    } }
}
const HUMO: Record<string, string> = { fuego: '#1d1512', sombra: '#12061c' };
function dibujarP(c: C2, p: PG, px: number, py: number, K: number, f: number) {
  const v = p.t / p.d, T = tonos(p.el), x = px + p.x, y = py + p.y, boca = (col: string, a: number, crece: number) => { const R = Math.max(2, Math.round(p.r * K * (0.6 + crece * v))), b = bocanada(col, R, Math.floor(p.s) % 4); c.globalAlpha = Math.max(0, a) * f; c.drawImage(b, Math.round(x) - R, Math.round(y) - R); };
  c.globalCompositeOperation = 'source-over';
  switch (p.k) {
    case 'brasa': { const cal = 1 - v, col = cal > 0.72 ? T[8] : cal > 0.5 ? T[6] : cal > 0.28 ? T[4] : T[3], a = Math.min(1, (1 - v) * 2.4) * (0.72 + 0.28 * Math.sin(p.t * 31 + p.s)) * f; const l = Math.hypot(p.vx, p.vy) || 1; pt(c, x - (p.vx / l) * 2, y - (p.vy / l) * 2, T[3], a * 0.45); pt(c, x, y, col, a, p.r, p.r); break; }
    case 'mota': { const a = Math.sin(v * Math.PI) * f; if (p.r > 1 && v > 0.25 && v < 0.75) { pt(c, x - 2, y, T[4], a * 0.6); pt(c, x + 2, y, T[4], a * 0.6); pt(c, x, y - 2, T[4], a * 0.6); pt(c, x, y + 2, T[4], a * 0.6); pt(c, x - 1, y, T[6], a * 0.85, 3, 1); pt(c, x, y - 1, T[6], a * 0.85, 1, 3); } pt(c, x, y, T[8], a); break; }
    case 'humo': boca(HUMO[p.el] ?? '#1a1614', 0.42 * Math.min(1, v * 4) * (1 - v), 0.9); break;
    case 'vaho': boca(T[5], 0.2 * Math.min(1, v * 3) * (1 - v), 0.9); break;
    case 'miasma': boca(T[3], 0.3 * Math.min(1, v * 3) * (1 - v), 0.8); break;
    case 'copo': { const a = Math.min(1, (1 - v) * 2) * (0.55 + 0.45 * Math.sin(p.t * 9 + p.s)) * f; pt(c, x, y, T[8], a); if (p.r > 1) { pt(c, x - 1, y, T[6], a * 0.7); pt(c, x + 1, y, T[6], a * 0.7); pt(c, x, y - 1, T[6], a * 0.7); pt(c, x, y + 1, T[6], a * 0.7); } break; }
    case 'astilla': { const an = p.s + p.t * 9; raya(c, x - Math.cos(an) * 1.6 * K, y - Math.sin(an) * 1.6 * K, x + Math.cos(an) * 1.6 * K, y + Math.sin(an) * 1.6 * K, T[5], (1 - v) * f); pt(c, x, y, T[8], (1 - v) * f); break; }
    case 'chispa': { const l = Math.hypot(p.vx, p.vy) || 1, n = Math.max(1, Math.min(6, Math.round(l / K / 14))), a = (1 - v * 0.6) * f; for (let q = n; q > 0; q--) pt(c, x - (p.vx / l) * q, y - (p.vy / l) * q, T[4], a * 0.6 * (1 - q / (n + 1))); pt(c, x, y, p.el === 'sangre' || p.el === 'veneno' ? T[5] : T[8], a, p.r, p.r); break; }
    case 'burbuja': { const R = Math.max(1, Math.round(p.r * K * 0.75)), a = Math.min(1, v * 6) * f; if (v > 0.9) { for (let i = 0; i < 6; i++) { const an = i * 1.047 + p.s; pt(c, x + Math.cos(an) * (R + 1.5), y + Math.sin(an) * (R + 1.5), T[7], (1 - v) * 9 * f); } break; } const n = Math.max(6, R * 6); for (let i = 0; i < n; i++) { const an = (i / n) * Math.PI * 2; pt(c, x + Math.cos(an) * R, y + Math.sin(an) * R, an > 3.3 && an < 5 ? T[7] : T[4], 0.75 * a); } if (R > 1) pt(c, x - R * 0.4, y - R * 0.5, T[8], a); break; }
    case 'gota': gota(c, x, y, p.r, T, f, Math.min(3 * K, p.vy / K / 34)); break;
    case 'mancha': { const w = Math.round((1.4 + 2.4 * Math.min(1, v * 7)) * K), a = Math.min(1, (1 - v) * 1.6) * f, h = Math.max(1, Math.round(w * 0.36)); for (let q = -h; q <= h; q++) { const m = Math.round(w * Math.sqrt(1 - (q * q) / (h * h + 0.5))); pt(c, x - m, y + q, Math.abs(q) === h ? T[1] : T[2], a * 0.85, m * 2 + 1, 1); } pt(c, x - w * 0.4, y - 1, T[4], a * 0.8, Math.max(1, Math.round(w * 0.5)), 1); break; }
  }
  c.globalAlpha = 1;
}
// ------------------------------------------------------------------ la fogata de la vigilia, con el mismo fuego
const fogatas = new Map<number, { f: FuegoFino; t: number; u?: Pintado }>();
/**
 * Una fogata al grano de la figura que tiene al lado: el pie en (0, 0) del lienzo que devuelve, `e` su tamaño (puntos por punto del mundo). La brasa del fondo no se
 * apaga, las lenguas nacen de tres leños y se juntan arriba. `aviva` de 1 para arriba la enciende más. Devuelve el lienzo y dónde va, o null si no hay nada.
 */
export function fogataFina(e: number, t: number, aviva: number): Pintado {
  const k = Math.round(e * 10); let q = fogatas.get(k); if (!q) { fogatas.clear(); q = { f: crearFino(-52 * e, -132 * e, 104 * e, 140 * e, e >= 1.5 ? 2 : 1), t }; fogatas.set(k, q); for (let i = 0; i < 40; i++) quema(q.f, 1 / 30, e, 1); } // (al entrar ya arde)
  if (q.u !== undefined && t >= q.t && t - q.t < PASO) return q.u; const dt = Math.max(0, Math.min(0.06, t - q.t)); q.t = t; if (dt > 0) quema(q.f, dt, e, aviva); return (q.u = pintarFino(q.f, PINTA.fuego.p, 0.07, 1.22, 0.3, 66 * e));
}
function quema(f: FuegoFino, dt: number, e: number, aviva: number) {
  const a = Math.min(1.6, aviva), b = a - 1; pasoFino(f, dt, { sube: 50 + 28 * b, tira: 56 + 24 * b, giro: 46, fino: 40, frio: 1.12 - 0.3 * b, lenguas: 1, pinza: 30, viento: 3 * Math.sin(f.t * 0.7) + 2 * Math.sin(f.t * 1.9) }, e);
// (la leña prendida: puntos regados en la cama, cada uno con su pulso; en línea se veía la raya de donde nacía el fuego. El canto de abajo sigue la cama, que baja al
  // medio, y nace tibio: con lo blanco pegado al borde parecía una llama cortada con regla y puesta encima de los leños)
  const n = Math.round(58 * e), tt = f.t; for (let i = 0; i < n; i++) { const x = (H(i, 1) + H(i, 2) - 1) * 13.5, c = 1 - Math.abs(x) / 14.5, h = H(i, 3), y = 6.4 * c * c - 1.4 - 2.6 * H(Math.round(x * 1.3), 6) - 8.5 * h * c, v = (0.3 + 0.66 * Math.min(1, h * 1.9)) * (0.62 + 0.38 * H(Math.floor(tt * 7 + H(i, 4) * 9), i)); prenderFino(f, x * e, y * e, v); if (v > 0.74) { prenderFino(f, x * e + 1, y * e, v * 0.9); prenderFino(f, x * e, y * e - 1, v); } }
}
/** Lo que quedó suelto de quien ya no se mira (al cambiar de héroe). */
export function soltarArmaGrande(quien: object) { ests.delete(quien); }
(globalThis as any).__armaGrande = armaGrande;
