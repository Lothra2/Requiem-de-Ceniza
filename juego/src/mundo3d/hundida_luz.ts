// La luz de la Ciudad Hundida, compuesta antes que nada. Tres temperaturas y nunca todo azul: la luna fría, con nubes que le corren por delante; el ámbar de las ventanas y de los siete faroles de ella; y el oro del Palacio, lejos, que se sabe dónde está por
// lo que deja en los canales. Y una cuarta cosa que no es una luz y alumbra: el recuerdo. Donde la ciudad se acuerda hay una claridad tibia, como de todas las puertas abiertas a la vez, y se va por donde se va la tinta.
//   Va pintada en una lámina chica que anda con el héroe (96 x 96 celdas) y se rehace treinta veces por segundo con lo que ya está contado por celda: cuánto le llega de las ventanas, cuándo le toca la tinta (`tarda`, el mismo borde que el de la tarjeta), a qué
//   altura se pisa (lo que el agua tapa se apaga; las azoteas no) y el oro. No cuesta ni una luz ni un dibujo, y es igual en el teléfono.
//   `__hundidaGris = true` antes de cargar deja el gris entero: las cajas, la luz y el agua de antes.
import * as T from 'three';
import type { Ambiente } from './luz';
import { AGUA, CASAS, ce, FAROLES, H, QUE, W, type Ciudad } from './hundida_forma';
import { ventanas } from './hundida_talla';
import { rni, tarda } from './recuerdo_glsl';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), ss = (a: number, b: number, v: number) => { const t = lim(0, 1, (v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const enGris = () => !!G.__hundidaGris;
type C3 = [number, number, number];
export const TINTA = { luna: [0.50, 0.68, 0.94] as C3, ambar: [1, 0.58, 0.24] as C3, oro: [1, 0.74, 0.30] as C3, recuerdo: [1, 0.80, 0.56] as C3, farol: [1, 0.55, 0.20] as C3 };
/** El oro del Palacio: x, z, hasta dónde llega, cuánto. Está siempre, y con la noche se aviva. */
export const ORO: [number, number, number, number][] = [[77, 46, 17, 0.46], [77, 34, 14, 0.66], [58, 34, 14, 0.34], [97, 34, 14, 0.34], [77, 62, 13, 0.34], [56, 54, 9, 0.2], [108, 48, 9, 0.28]];
const ORI = -12, NS = 264, n = 96;
const REB = { c: new T.Color(4.3, 4.3, 4.3), cuerpo: new T.Color(0.64, 0.66, 0.66), calma: new T.Vector2(0.1, 0.16), t: null as T.Texture | null, m: new T.Vector4(0, 0, 1 / n, 2) }, CUEVA = new T.Vector4(AGUA.baja, 0.3, 2.4, 0.55), FILO = new T.Color(0.86, 0.98, 1.10);
/** El aire: una noche despejada a ratos. */
export function aire(A: Ambiente) {
  A.lunaD.set(0.44, 0.80, -0.28).normalize(); A.lunaC.setRGB(0.62, 0.84, 1.14); A.cielo.setRGB(0.135, 0.19, 0.265); A.suelo.setRGB(0.055, 0.062, 0.064); A.relleno.setRGB(0.29, 0.37, 0.45); A.niebla.den = 0.0062; A.niebla.alto = 4.5; A.niebla.ruido = 0.5; A.niebla.c.setRGB(0.014, 0.024, 0.032); A.niebla.luna = 0.14; A.brumaH = 0.3; A.vin = 0.46; A.espejo = 0.62; A.exp = 1.34; A.sat = 1.06;
  A.rebote = REB; A.filo = FILO; A.cueva = CUEVA;
}
const SEN = Float32Array.from({ length: 1024 }, (_, i) => Math.sin((i / 1024) * Math.PI * 2)), RAIZ2 = Uint8Array.from({ length: 2049 }, (_, i) => Math.round(Math.sqrt(i / 2048) * 255));
export interface Estado { /** hasta dónde llegó la tinta */ r: number; /** en cuántas celdas se llena */ ancho: number; /** a cuánto está el agua, y hasta dónde lavó */ y: number; lava: number; /** el golpe: 1 y baja */ late: number; /** cuánto alumbra el Palacio */ palacio: number; /** qué faroles de ella arden, y a qué altura */ faroles: number[]; /** otras luces que andan: x, z, radio, color, cuánto */ andan: [number, number, number, C3, number][] }
/** La lámina que anda con uno. */
export class Lamina {
  A = new Uint8Array(n * n * 4); t: T.DataTexture; private k = 0; /** cuánto le llega de las ventanas */ V = new Float32Array(NS * NS); /** de las lámparas de las azoteas */ Z = new Float32Array(NS * NS); /** cuándo le toca */ D = new Float32Array(NS * NS); /** a qué altura se pisa */ Al = new Float32Array(NS * NS); O = new Float32Array(NS * NS); nube = 1;
  constructor(C: Ciudad) {
    const { V, D, Al, O } = this, ca = (x: number, z: number) => (z - ORI) * NS + (x - ORI); for (let z = ORI; z < ORI + NS; z++) for (let x = ORI; x < ORI + NS; x++) { const o = ca(x, z), d = x >= 0 && z >= 0 && x < W && z < H, i = d ? ce(x, z) : 0; D[o] = tarda(x + 0.5, z + 0.5); Al[o] = d && C.pisa[i] ? (C.que[i] === QUE.macizo ? CASAS.find((c) => x >= c.r[0] && x < c.r[2] && z >= c.r[1] && z < c.r[3])?.t ?? 4.6 : Math.max(C.alto[i], C.arco[i])) : -4; }
    const echa = (M: Float32Array, X: number, Z0: number, r: number, f: (o: number, k: number, dx: number, dz: number) => void) => { for (let z = Math.max(ORI, Math.floor(Z0 - r)); z <= Math.min(ORI + NS - 1, Math.ceil(Z0 + r)); z++) for (let x = Math.max(ORI, Math.floor(X - r)); x <= Math.min(ORI + NS - 1, Math.ceil(X + r)); x++) { const dx = x + 0.5 - X, dz = z + 0.5 - Z0, d = Math.hypot(dx, dz) / r; if (d < 1) f(ca(x, z), (1 - d * d) ** 2, dx, dz); } void M; };
    // cada ventana echa su luz hacia afuera, a la calle: una lengua que se abre
    for (const v of ventanas()) { if (v.oscura) continue; const nx = v.e ? 1 : 0, nz = v.e ? 0 : 1; echa(V, v.x + nx * 1.9, v.z + nz * 1.9, 5.2, (o, k, dx, dz) => { const ad = (dx + nx * 1.9) * nx + (dz + nz * 1.9) * nz; if (ad < -1.2 || Al[o] > 3) return; V[o] += k * 0.44 * ss(-1.2, 0.6, ad); }); }
    for (let o = 0; o < V.length; o++) V[o] = 1.15 * (1 - Math.exp(-V[o] * 1.1));
    for (const [x, z, r, k] of ORO) echa(O, x, z, r, (o, f) => { O[o] += f * k; });
    this.t = new T.DataTexture(this.A, n, n, T.RGBAFormat, T.UnsignedByteType); this.t.minFilter = this.t.magFilter = T.LinearFilter; REB.t = this.t;
  }
  /** Una lámpara o un brasero en una azotea: alumbra lo que está a su altura, y se prende cuando le toca. */
  lampara(X: number, Z0: number, h: number, r = 4.5, k = 0.6) { for (let z = Math.floor(Z0 - r); z <= Z0 + r; z++) for (let x = Math.floor(X - r); x <= X + r; x++) { const d = Math.hypot(x + 0.5 - X, z + 0.5 - Z0) / r, o = (z - ORI) * NS + x - ORI; if (d >= 1 || o < 0 || o >= this.Z.length || Math.abs(this.Al[o] - h) > 1.5) continue; this.Z[o] = Math.min(1.1, this.Z[o] + k * (1 - d * d) ** 2); } }
  paso(hx: number, hz: number, t: number, e: Estado) {
    CUEVA.x = e.y; if (this.k++ & 1) return; const calma = 0.085 + 0.15 * lim(0, 1, -e.r / 40), ox = Math.round(hx) - n / 2, oz = Math.round(hz) - n / 2, { A, V, Z, D, Al, O } = this, K = 2048 / 1.25, KL = 2048 / 1.1, { luna, ambar, oro, recuerdo } = TINTA, lar = G.__mirador3d ? 99 : 36;
    for (let j = 0; j < n; j++) { const v0 = j - n / 2, i0 = Math.max(0, (n / 2 - lar * 1.42 + Math.abs(v0)) | 0), i1 = Math.min(n, (n / 2 + lar * 1.42 - Math.abs(v0)) | 0), gz = oz + j - ORI; for (let i = i0; i < i1; i++) { const q = (j * n + i) * 4, gx = ox + i - ORI; if (gx < 0 || gz < 0 || gx >= NS || gz >= NS) { A[q] = A[q + 1] = A[q + 2] = A[q + 3] = 0; continue; }
      const o = gz * NS + gx, x = ox + i, z = oz + j, di = e.r - D[o], me = di <= 0 ? 0 : di < 2.5 ? di / 2.5 : 1, ll = di <= 0 ? 0 : di >= e.ancho ? 1 : di / e.ancho, ta = Al[o], seco = e.lava > ta + 0.3 ? 0 : 1, prende = me * (e.y > ta ? 1 : seco), nu = 0.5 + 0.5 * SEN[((x * 0.021 * 163 - t * 9 + 24 * SEN[((z * 0.03 * 163) | 0) & 1023]) | 0) & 1023], lu = (calma + 0.05 * (1 - me)) * (0.34 + 0.9 * nu) * (ta > 3 ? 1.25 : 1), ba = 0.94 + 0.06 * SEN[((t * 300 + x * 77 + z * 131) | 0) & 1023];
      const fondo = e.y > ta + 1 ? 0.13 * (0.55 + 0.45 * nu) * Math.min(1, V[o] * 2 + 0.45) * me : 0; /* (arriba el agua, abajo la calle entera se ve) */ const canto = di > 0 && di < 5 ? (1 - di / 5) * e.late * 0.16 * seco : 0, va = V[o] * prende * (0.16 + 0.84 * ll) * ba * (e.y > ta + 1 ? 3.4 : 1) + Z[o] * me * seco * ba, re = me * seco * (0.014 + 0.092 * ll) * (x > 92 && z > 129 ? 0.25 : 1) + canto, or = O[o] * e.palacio;
      const r = luna[0] * lu + ambar[0] * va + recuerdo[0] * re + oro[0] * or + 0.34 * fondo, g = luna[1] * lu + ambar[1] * va + recuerdo[1] * re + oro[1] * or + fondo, b = luna[2] * lu + ambar[2] * va + recuerdo[2] * re + oro[2] * or + 0.78 * fondo; A[q] = RAIZ2[Math.min(2048, (r * K) | 0)]; A[q + 1] = RAIZ2[Math.min(2048, (g * K) | 0)]; A[q + 2] = RAIZ2[Math.min(2048, (b * K) | 0)]; A[q + 3] = RAIZ2[Math.min(2048, ((r * 0.3 + g * 0.55 + b * 0.15) * KL) | 0)]; } }
    const suma = (X: number, Z0: number, r: number, c: C3, k: number) => { for (let z = Math.max(oz, Math.floor(Z0 - r)); z <= Math.min(oz + n - 1, Z0 + r); z++) for (let x = Math.max(ox, Math.floor(X - r)); x <= Math.min(ox + n - 1, X + r); x++) { const d = Math.hypot(x + 0.5 - X, z + 0.5 - Z0) / r; if (d >= 1) continue; const q = ((z - oz) * n + x - ox) * 4, f = k * (1 - d * d) ** 2; for (let a = 0; a < 3; a++) A[q + a] = RAIZ2[Math.min(2048, (((A[q + a] / 255) ** 2 * 1.25 + c[a] * f) * K) | 0)]; A[q + 3] = RAIZ2[Math.min(2048, (((A[q + 3] / 255) ** 2 * 1.1 + f * (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15)) * KL) | 0)]; } };
    e.faroles.forEach((i) => { const [x, z] = FAROLES[i]; if (Math.abs(x - hx) + Math.abs(z - hz) < 62) suma(x + 0.1, z + 1, 8.5, TINTA.farol, 0.95 + 0.06 * Math.sin(t * 9 + i * 7)); }); for (const [x, z, r, c, k] of e.andan) if (Math.abs(x - hx) + Math.abs(z - hz) < 62) suma(x, z, r, c, k);
    REB.m.set(ox, oz, 1 / n, 2); this.t.needsUpdate = true;
  }
  tira() { this.t.dispose(); if (REB.t === this.t) REB.t = null; }
}
/** Las nubes: cuánto deja pasar de la luna ahora (0,3 a 1), y el agua que sube y tiembla en las paredes. */
export const nubes = (t: number) => 0.34 + 0.66 * ss(0.30, 0.62, rni(t * 0.055, 4) * 0.7 + rni(t * 0.16, 9) * 0.3);
export const luzHundida = { REB, CUEVA, FILO };
