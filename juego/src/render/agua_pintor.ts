// El agua viva, el pintor (23 dic 2026; sin DOM: corre en el hilo del piso, suelo.worker.ts, y en las pruebas sin navegador).
//
// Rick: "agua más natural". El arroyo era una canaleta recta de piezas repetidas, el mar y el pantano un dibujo de 16 cuadros en mosaico, los charcos pintura quieta, y las
// ondas efectos sembrados al azar hasta en tierra. Ahora cada punto de agua se calcula unas nueve veces por segundo, solo en los trozos que se ven:
//  - el RÍO corre: hebras largas que bajan por el cauce (con sus vueltas), más rápidas al medio, espuma que se junta en las orillas y el fondo que se ve donde es playo;
//  - el MAR trae olas que nacen lejos, crecen hacia la orilla, rompen en espuma y mojan la arena;
//  - lo QUIETO (el manglar, los pozos, la cripta) es un espejo oscuro: rayas de reflejo que tiemblan a lo ancho de la pantalla;
//  - los CHARCOS de las texturas, lo mismo en chico;
//  - la lluvia y los pasos abren anillos solo en el agua, y cada fuego deja abajo su columna de luz temblando.
// Lo que no cambia de un punto (hondura, por dónde corre, el fondo, la luz que le toca) se calcula una vez, al pintar el trozo; por cuadro van dos miradas a una tabla y un color.
import { pintarLava } from './lava_pintor';
export const N_AGUA = 256;
export type EstiloAgua = 0 | 1 | 2 | 3; // río, mar, quieta, la arena que lame la ola (los charcos de las texturas van como quieta, más chicos)
/** Los puntos de agua de un trozo que se pintan igual. */
export interface GrupoAgua { est: EstiloAgua; pal: number; n: number; idx: Uint16Array; dep: Uint8Array; c1: Uint16Array; c2: Uint16Array; /** lo que le devuelve a cada punto la luz de los fuegos, ya con su color */ rr: Uint8Array; rg: Uint8Array; rb: Uint8Array; luz: Uint8Array; ori: Uint8Array }
export interface AguaTrozo { g: GrupoAgua[]; x0: number; y0: number; w: number; h: number; semilla: number; /** El trozo entero como si no hubiera agua (lo playo deja ver su fondo, corrido por la ola). */ fondo: Uint32Array }
/** Anillo en el agua: punto del trozo, cuándo empezó y qué fuerza lleva (1 una gota, 2 un paso). */
export interface Anillo { x: number; y: number; t: number; f: number }

// ------------------------------------------------------------------ los colores (de lo hondo, que toma el color de su fondo, a lo que refleja el cielo y brilla)
const PAL: Record<string, string[]> = {
  arroyo: ['#070807', '#0d0f0d', '#151814', '#1e231e', '#29302b', '#37423e', '#4d5c5a', '#72827f', '#a5b0ab', '#dbe0d8'],
  mar: ['#04080e', '#07101a', '#0b1925', '#112433', '#193241', '#264650', '#3c6067', '#638084', '#9cb0ac', '#dfe7dc'],
  oasis: ['#07100f', '#0b1a19', '#102827', '#173a39', '#22504d', '#34695f', '#558577', '#87a691', '#bccbb0', '#eaeed6'],
  pantano: ['#050604', '#0a0c08', '#11140d', '#191e13', '#232a1b', '#303825', '#444d37', '#626b54', '#8f9780', '#bfc4ab'],
  negra: ['#030406', '#06080b', '#0a0d12', '#0f141b', '#161d27', '#202a36', '#313e49', '#4f5d66', '#808d92', '#b9c2c2'],
  cueva: ['#030608', '#060d11', '#0a161a', '#0f2125', '#162f33', '#214244', '#355a5a', '#567876', '#8aa8a0', '#c8d8ca'],
  cripta: ['#040605', '#070c0a', '#0b1511', '#111f19', '#192c24', '#253e33', '#395647', '#5a7763', '#8da48e', '#c8d6c0'],
  /** (la lava: de la placa negra al blanco; la pinta lava_pintor.ts) */ lava: ['#0a0706', '#1b120f', '#31201a', '#4b271b', '#731f0c', '#a42a08', '#d84a08', '#f47c16', '#ffb940', '#ffedb0'],
  barro: ['#070605', '#0d0b08', '#15110d', '#1f1914', '#2b241d', '#3a3229', '#51483c', '#72685a', '#9c9485', '#cbc5b6'],
};
export const PALETAS = Object.keys(PAL), P_LAVA = PALETAS.indexOf('lava');
const PASOS = 64, tablas: Uint32Array[] = PALETAS.map((k) => { const c = PAL[k].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]), o = new Uint32Array(PASOS); for (let i = 0; i < PASOS; i++) { const f = (i / (PASOS - 1)) * (c.length - 1), a = Math.min(c.length - 2, Math.floor(f)), t = f - a, m = [0, 1, 2].map((q) => Math.round(c[a][q] + (c[a + 1][q] - c[a][q]) * t)); o[i] = (0xff000000 | (m[2] << 16) | (m[1] << 8) | m[0]) >>> 0; } return o; });

// ------------------------------------------------------------------ las tablas de movimiento (256 x 256, se repiten)
const h2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Ruido que se repite, con cuántas manchas entran a lo largo y a lo ancho. */
function tabla(oct: [number, number, number][], s: number): Uint8Array {
  const t = new Float32Array(65536); let mn = 9, mx = -9;
  for (const [cx, cy, p] of oct) for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const X = (x * cx) / 256, Y = (y * cy) / 256, ix = Math.floor(X), iy = Math.floor(Y); let u = X - ix, v = Y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(ix % cx, iy % cy, s + cx), b = h2((ix + 1) % cx, iy % cy, s + cx), c = h2(ix % cx, (iy + 1) % cy, s + cx), d = h2((ix + 1) % cx, (iy + 1) % cy, s + cx); t[y * 256 + x] += p * (a + (b - a) * u + (c - a + (a - b - c + d) * u) * v); }
  for (const v of t) { if (v < mn) mn = v; if (v > mx) mx = v; } const o = new Uint8Array(65536); for (let i = 0; i < 65536; i++) o[i] = Math.round(((t[i] - mn) / (mx - mn)) * 255); return o;
}
/** Lo que se ve de una ola no es su alto sino su cara: la que mira para arriba refleja el cielo y la que mira para acá deja ver lo hondo. De un ruido, su pendiente (128 plano). */
function pendiente(oct: [number, number, number][], s: number, gx: number, gy: number): Uint8Array {
  const h = tabla(oct, s), o = new Uint8Array(65536); let e = 0; const d = new Float32Array(65536);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = (h[((y + 255) & 255) * 256 + x] - h[((y + 1) & 255) * 256 + x]) * gy + (h[y * 256 + ((x + 255) & 255)] - h[y * 256 + ((x + 1) & 255)]) * gx; d[y * 256 + x] = v; e += Math.abs(v); }
  e /= 65536; for (let i = 0; i < 65536; i++) o[i] = Math.max(0, Math.min(255, Math.round(128 + (d[i] / e) * 34))); return o;
}
let HEBRA: Uint8Array | null = null, QUIETA: Uint8Array | null = null, OLA: Uint8Array | null = null, RAFAGA: Uint8Array | null = null;
function preparar() {
  if (HEBRA) return;
  HEBRA = pendiente([[6, 26, 0.5], [15, 50, 0.32], [38, 92, 0.18]], 3, 1.6, 1); // (a lo largo pocas manchas, a lo ancho muchas: hebras)
  QUIETA = pendiente([[7, 26, 0.55], [17, 52, 0.3], [40, 92, 0.15]], 17, 0.7, 1);
  RAFAGA = tabla([[2, 2, 0.6], [5, 5, 0.4]], 41);
  // la ola: cuatro crestas en el largo de la tabla, cada una con su ancho y su demora a lo largo de la orilla. El frente sube de golpe y la espalda cae de a poco
  OLA = new Uint8Array(65536); const corr = tabla([[4, 5, 0.7], [8, 13, 0.3]], 29), fino = tabla([[32, 40, 0.6], [80, 96, 0.4]], 31);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const d = (corr[y * 256 + ((x >> 2) & 255)] - 128) * 0.22, ph = ((((x + d) % 64) + 64) % 64) / 64, cr = ph < 0.16 ? ph / 0.16 : Math.pow(1 - (ph - 0.16) / 0.84, 2.6); OLA[y * 256 + x] = Math.max(0, Math.min(255, Math.round(cr * 205 + (fino[y * 256 + x] - 128) * 0.34 * (0.35 + cr)))); }
}
const BAY = Int8Array.from([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]);

// ------------------------------------------------------------------ lo que se junta al pintar el trozo
/** El trozo se pinta con estas filas de más por arriba: así se sabe qué orilla tiene encima el agua de la primera fila. */
export const M_AGUA = 8;
const NB = N_AGUA * (N_AGUA + M_AGUA);
/** El borrador del agua de un trozo, punto por punto: lo escribe suelo_pintor.ts. `q`: 0 nada, si no 1 + paleta + estilo * 32 (y 128 si es el líquido de la zona y no un charco de la textura). */
export const BORR = { q: new Uint8Array(NB), dep: new Uint8Array(NB), c1: new Uint16Array(NB), c2: new Uint16Array(NB), fon: new Uint32Array(NB), luz: new Uint8Array(NB), ori: new Uint8Array(NB) };
/** Un fuego que se refleja, en puntos del trozo: x, y del pie, alto, fuerza (0 a 1) y su color. */
export type FuegoAgua = [number, number, number, number, number, number, number];
/** Lo que los fuegos le van dejando a cada punto: el peso y el color sumado. */
const PESO = new Float32Array(N_AGUA * N_AGUA), SR = new Float32Array(N_AGUA * N_AGUA), SG = new Float32Array(N_AGUA * N_AGUA), SB = new Float32Array(N_AGUA * N_AGUA);
/** Junta el borrador por estilo y paleta. `luces`: los fuegos cerca. (27 dic 2026: cada punto mezcla el color de los fuegos que le llegan. Antes el trozo entero tomaba el del más cercano a su centro y, donde se
 *  juntaban un fuego naranja y uno frío, el reflejo cambiaba de color en seco justo en el borde del trozo: una costura vertical en el agua) */
export function juntarAgua(px: Uint32Array, luces: FuegoAgua[], semilla: number): AguaTrozo | null {
  const cta = new Int32Array(256), q = BORR.q, M = M_AGUA * N_AGUA; let x0 = 999, y0 = 999, x1 = -1, y1 = -1;
  for (let i = M; i < NB; i++) { const k = q[i]; if (!k) continue; cta[k & 127]++; const at = i - M, x = at & 255, y = at >> 8; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const g: GrupoAgua[] = [];
  for (let k = 1; k < 256; k++) {
    const n = cta[k]; if (!n) continue; const w: GrupoAgua = { est: ((k - 1) >> 5) as EstiloAgua, pal: (k - 1) & 31, n, idx: new Uint16Array(n), dep: new Uint8Array(n), c1: new Uint16Array(n), c2: new Uint16Array(n), rr: new Uint8Array(n), rg: new Uint8Array(n), rb: new Uint8Array(n), luz: new Uint8Array(n), ori: new Uint8Array(n) }; let c = 0;
    for (let i = M; i < NB; i++) if ((q[i] & 127) === k && q[i]) { w.idx[c] = i - M; w.dep[c] = BORR.dep[i]; w.c1[c] = BORR.c1[i]; w.c2[c] = BORR.c2[i]; w.luz[c] = BORR.luz[i]; w.ori[c] = BORR.ori[i]; c++; }
    if (w.pal !== P_LAVA && luces.length) {
      PESO.fill(0, 0, n); SR.fill(0, 0, n); SG.fill(0, 0, n); SB.fill(0, 0, n);
      for (const [lx, ly, al, fz, cr, cg, cb] of luces) {
        const r = al * 1.25, r2 = r * r;
        for (let i = 0; i < n; i++) {
          const x = w.idx[i] & 255, dy = (w.idx[i] >> 8) - ly, dx = Math.abs(x - lx); let v = 0;
          // la columna de luz que cada fuego deja abajo, sobre el agua: angosta arriba, se abre y se apaga al bajar
          if (dy >= -3 && dy <= al) { const an = (3 + dy * 0.16) * 2.4; if (dx <= an) v += (1 - Math.max(0, dy) / al) * (1 - dx / an) ** 1.3 * fz * 255; }
          // (y alrededor, el agua picada devuelve chispas de su color: más cuanto más cerca)
          const d2 = dx * dx + dy * dy * 3.61; if (d2 < r2) v += (1 - Math.sqrt(d2) / r) ** 1.5 * fz * 130;
          if (v > 0) { PESO[i] += v; SR[i] += v * cr; SG[i] += v * cg; SB[i] += v * cb; }
        }
      }
      for (let i = 0; i < n; i++) { const p = PESO[i]; if (p < 1) continue; const k = Math.min(255, p) / p / 255; w.rr[i] = SR[i] * k + 0.5; w.rg[i] = SG[i] * k + 0.5; w.rb[i] = SB[i] * k + 0.5; }
    }
    g.push(w);
  }
  const fondo = px.slice(M); for (let i = M; i < NB; i++) if (q[i]) fondo[i - M] = BORR.fon[i];
  return { g, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, semilla, fondo };
}

// ------------------------------------------------------------------ un cuadro
/** Pinta el agua del trozo en el segundo `t` (en `out`, de w x h desde x0, y0). `lluvia` 0 a 1; `rayo` 0 a 1 el fogonazo de un relámpago. */
export function pintarAgua(A: AguaTrozo, t: number, lluvia: number, anillos: Anillo[], out: Uint32Array, rayo = 0) {
  preparar(); out.fill(0); const { x0, y0, w, h, fondo } = A, T = t * 30, RF = RAFAGA!, aire = Math.floor(T * 0.5), RY = rayo * 26;
  for (const g of A.g) {
    if (g.pal === P_LAVA) { pintarLava(g, tablas[P_LAVA], x0, y0, w, h, t, out, A.semilla); continue; }
    const { est, n, idx, dep, c1, c2, rr, rg, rb, luz, ori } = g, P = tablas[g.pal], H = HEBRA!, Q = QUIETA!, O1 = OLA!;
    // cuánto se corre cada tabla por cuadro (el río baja; la ola avanza hacia la orilla; lo quieto deriva apenas, una capa contra la otra)
    const a1 = est === 0 ? -Math.floor(T * 1.35) : est === 2 ? Math.floor(T * 0.20) : Math.floor(T * 0.40), a2 = est === 0 ? -Math.floor(T * 0.8) : est === 2 ? -Math.floor(T * 0.13) : Math.floor(T * 0.16), v2 = est === 2 ? Math.floor(T * 0.07) << 8 : 0;
    for (let i = 0; i < n; i++) {
      const at = idx[i], d = dep[i], p1 = c1[i], p2 = c2[i], x = at & 255, y = at >> 8, i1 = (((p1 & 255) + a1) & 255) | ((p1 + v2) & 65280), i2 = (((p2 & 255) + a2) & 255) | ((p2 - v2) & 65280), by = BAY[((y & 3) << 2) | (x & 3)] * 0.1, m = est === 0 ? H[i1] : est === 2 ? Q[i1] : O1[i1], k = est === 0 ? H[i2] : Q[i2]; let q: number, esp = 0, bri = 0, on = m + k - 256;
      if (est === 0) {
        // río: las hebras que bajan, más picado en el medio, y la espuma que se junta donde la corriente pega contra la orilla
        const ra = RF[((x * 2 + y + aire) & 255) | (((y * 3 - (aire >> 1)) & 255) << 8)]; q = 25 - d * 0.022 + on * 0.15 + (ra - 118) * 0.075; if (on > 54) q += (on - 54) * 0.26; if (d < 90) esp = (on * 1.1 + (ra - 150) * 0.55 - d * 0.9) * 0.4; bri = on;
      } else if (est === 1) {
        // mar: la cresta crece cuando se acerca (d chico) y rompe a pedazos, con su encaje de espuma detrás; lejos es una ondulación que el viento riza por manchas
        const ra = RF[((x + (y << 1) + aire) & 255) | (((y * 3 + (p1 >> 9) + (aire >> 1)) & 255) << 8)], cer = d < 150 ? 1 - d / 150 : 0, c = k - 128, am = 0.05 + ra * 0.00042;
        q = 13 + cer * 5 + (m - 74) * (0.03 + cer * 0.06) + c * am; if (c > 34) q += (c - 34) * am * 3;
        if (d < 140) { const ro = m - 146 - d * 0.42 + (ra - 118) * 0.62; esp = ro > 0 ? ro * 0.30 + c * 0.05 : m > 34 && c > 22 && d < 104 ? (m - 30 + (ra - 150) * 0.7 + c * 0.6 - d * 0.62) * 0.16 : 0; } bri = c * 1.6; on = c * 1.4;
      } else if (est === 3) {
        // la arena que lame la ola: el agua sube de golpe con la cresta, deja su borde de espuma y se escurre
        const f = fondo[at], al = m * 1.12 - 26 + (k - 128) * 0.25, v = al - d; let R = f & 255, G = (f >> 8) & 255, B = (f >> 16) & 255;
        if (v > 0) { if (v < 20 && k > 92) { const e = 0.45 + 0.4 * (1 - v / 20); R += (214 - R) * e; G += (222 - G) * e; B += (210 - B) * e; } else { const c = P[17 + (k > 158 ? 12 : 0)]; R = R * 0.5 + (c & 255) * 0.5; G = G * 0.5 + ((c >> 8) & 255) * 0.5; B = B * 0.5 + ((c >> 16) & 255) * 0.5; } }
        else if (v > -60) { const e = 0.74 + 0.26 * (-v / 60); R *= e; G *= e; B *= e * 1.04; } // (recién mojada: más oscura)
        const L = luz[i]; if (L < 250) { const o = L / 250; R *= o; G *= o; B *= o; } out[(y - y0) * w + x - x0] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R)) >>> 0; continue;
      } else {
        // quieta: un espejo oscuro. El aire lo riza por ratos en una parte y en otra no
        const ra = RF[((x + aire) & 255) | (((y * 2 + (aire >> 1)) & 255) << 8)], am = 0.055 + ra * 0.00036; q = 14.5 - d * 0.014 + on * am; if (on > 70) q += (on - 70) * am * 3; bri = on * (0.5 + ra * 0.005);
      }
      // el reflejo de la orilla de arriba, oscuro y temblando con la ola
      const or = ori[i]; if (or) { const v = or + on * 0.045; if (v > 16) q -= (v > 26 ? 10 : v - 16) * 0.75; }
      q += RY * (0.6 + (on > 0 ? on * 0.012 : 0)); if (esp > 0) { const e = 36 + esp; q = q > e ? q : e > 60 ? 60 : e; }
      let s = (q + by) | 0; s = s < 0 ? 0 : s >= PASOS ? PASOS - 1 : s; const c = P[s]; let R = c & 255, G = (c >> 8) & 255, B = (c >> 16) & 255;
      // lo playo deja ver el fondo: corrido por la ola (refracción), del color del agua y con las cáusticas que le bailan encima
      if (d < 120 && esp <= 0) {
        const dx = x > 4 && x < 251 ? (m - 128) >> 5 : 0, dy = y > 1 && y < 254 ? (k - 128) >> 6 : 0, f = fondo[at + dx + (dy << 8)] || fondo[at];
        if (f) { const v = (1 - d / 120) * (on > 40 ? 0.45 : 0.78), ca = est === 0 ? 1 : 1 + (on > -16 && on < 16 ? (16 - (on < 0 ? -on : on)) * 0.03 : 0); R += ((f & 255) * 0.62 * ca - R) * v; G += (((f >> 8) & 255) * 0.67 * ca - G) * v; B += (((f >> 16) & 255) * 0.70 * ca - B) * v; }
      }
      const r = rr[i], v = rg[i], z1 = rb[i]; if (r | v | z1) { const z = (0.16 + (bri > 0 ? bri * 0.012 : bri * 0.0016)) * 0.9945; if (z > 0) { R += r * z; G += v * z; B += z1 * z; } }
      const L = luz[i]; if (L < 250) { const o = L / 250; R *= o; G *= o; B *= o; }
      out[(y - y0) * w + x - x0] = (0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R)) >>> 0;
    }
  }
  const claro = (X: number, Y: number, v: number) => { X -= x0; Y -= y0; if (X < 0 || Y < 0 || X >= w || Y >= h) return; const o = Y * w + X, c = out[o]; if (!c) return; const R = (c & 255) + v * 0.92, G = ((c >> 8) & 255) + v, B = ((c >> 16) & 255) + v; out[o] = (0xff000000 | ((B > 255 ? 255 : B < 0 ? 0 : B) << 16) | ((G > 255 ? 255 : G < 0 ? 0 : G) << 8) | (R > 255 ? 255 : R < 0 ? 0 : R)) >>> 0; };
  const anillo = (X: number, Y: number, R: number, v: number) => { const n = Math.max(8, Math.ceil(R * 5)); let ux = 1e9, uy = 1e9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, px = Math.round(X + Math.cos(a) * R), py = Math.round(Y + Math.sin(a) * R * 0.5); if (px === ux && py === uy) continue; ux = px; uy = py; claro(px, py, Math.sin(a) < 0 ? v * 0.6 : v); claro(px, py + 1, -v * 0.35); } };
  // la lluvia: cada gota cae en su sitio de una grilla (no se guarda nada: sale del reloj) y abre un anillo que se apaga
  if (lluvia > 0) { const C = 15, ciclo = 0.9; for (let gy = Math.floor(y0 / C); gy * C < y0 + h; gy++) for (let gx = Math.floor(x0 / C); gx * C < x0 + w; gx++) { const s = gy * 57 + gx, vz = t / ciclo + h2(gx, gy, A.semilla), nn = Math.floor(vz), e = (vz - nn) * ciclo; if (h2(s, nn, 5) > lluvia || e > 0.5) continue; const X = gx * C + h2(s, nn, 7) * C, Y = gy * C + h2(s, nn, 9) * C, gr = 0.6 + h2(s, nn, 11) * 0.7; if (e < 0.08) { claro(Math.round(X), Math.round(Y), 100); claro(Math.round(X), Math.round(Y) - 1, 80); claro(Math.round(X), Math.round(Y) - 2, 40); } else anillo(X, Y, 1 + e * 13 * gr, 58 * (1 - e / 0.5)); } }
  for (const q of anillos) { const e = t - q.t; if (e < 0 || e > 0.9 * q.f) continue; const v = 1 - e / (0.9 * q.f); anillo(q.x, q.y, 3 + e * 26, 80 * v); if (e > 0.16) anillo(q.x, q.y, 1 + (e - 0.16) * 24, 52 * v); }
}
