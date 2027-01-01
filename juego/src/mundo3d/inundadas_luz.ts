// La luz de las Cavernas Inundadas, compuesta antes que nada: dónde cae en cada lugar y qué queda en sombra tranquila. Una cueva no tiene sol: lo que alumbra es el agua desde abajo, los hongos, lo poco que alguien dejó prendido, y el único
// hoyo del techo, sobre el órgano de la nave.
//   La luz de casi todo está pintada en una lámina (`Campo`): 256 x 256 puntos con el color y cuánta hay, hecha al cargar con los focos de abajo y la roca que les tapa el paso. No cuesta ni una luz ni un dibujo, y es igual en el teléfono. De qué lado viene sale de
//   hacia dónde crece (luz.ts, `uRebM.w` en 2), así las cosas tienen forma. Las luces de verdad, con su sombra, quedan para lo que se mueve: el héroe, un farol, la piedra que canta.
//   **Mover una luz es cambiar su renglón en `FOCOS`.** `__inundadasGris = true` antes de cargar deja la cueva en gris, con la luz y las obras de antes.
import * as T from 'three';
import type { Ambiente } from './luz';
import { comunes } from './materia';
import { AGUA, FLOTAN, H, TRAZOS, W, type Cueva } from './inundadas_forma';

const G = globalThis as any, /** (`__inundadasBrilla`: la luz de antes, ver inundadas_talla.ts) */ BRILLA = !!G.__inundadasBrilla, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v));
export const enGris = () => !!G.__inundadasGris;
type C3 = [number, number, number];
/** De qué es cada luz. */
export const TINTA: Record<'dia' | 'hueso' | 'jade' | 'turquesa' | 'hongo' | 'azul' | 'farol' | 'fuego', C3> = { dia: [0.66, 0.86, 0.78], hueso: [0.95, 0.94, 0.8], jade: [0.1, 0.6, 0.4], turquesa: [0.2, 0.84, 0.64], hongo: [0.2, 0.56, 0.66], azul: [0.2, 0.42, 0.66], farol: [1, 0.55, 0.21], fuego: [1, 0.44, 0.15] };
/** x, y, a qué altura arde, hasta dónde llega, de qué es, cuánto. Lo fuerte es lo que hay que mirar en cada lugar; lo flojo, por dónde se sigue. */
export const FOCOS: [number, number, number, number, keyof typeof TINTA, number][] = [
  // la boca: el día del salto entra por la garganta y pega de costado en las manos. Cada piedra, encendida desde su ojo de agua
  [8, 92, 6.5, 15, 'dia', 0.8], [17.4, 87.6, 4.4, 9, 'dia', 0.5], [25, 81.2, 1.6, 7, 'turquesa', BRILLA ? 0.72 : 0.5], [33, 80.6, 3.6, 7, 'turquesa', BRILLA ? 0.62 : 0.44], [46, 85, 6.4, 8, 'hongo', 0.5], [31, 99, -2, 16, 'jade', 0.34], [52, 105.5, -1, 6, 'hongo', 0.5],
  [15.5, 103, 5, 8, 'hongo', 0.42], [20, 114.5, 5, 8, 'hongo', 0.36], [27, 128, 5, 8, 'hongo', 0.4], [38, 139, 5, 8, 'hongo', 0.38], [50, 128, -1, 11, 'jade', 0.3],
  // el puerto: lo único tibio de media cueva son los faroles que alguien dejó
  [45, 148.5, 5.6, 11, 'farol', 0.8], [58, 140.6, 5, 12, 'farol', 0.8], [74, 137, 6.6, 9, 'farol', 0.6], [85, 137, 7, 8, 'hongo', 0.5], [64, 152, -1.6, 20, 'jade', 0.4], [46, 162, 5, 8, 'hongo', 0.4], [53, 169, 3, 8, 'hongo', 0.4], [57.5, 178.6, 6.6, 7, 'farol', 0.6], [70, 168, 2, 10, 'hongo', 0.3],
  [89, 126, 7, 9, 'hongo', 0.5], [97, 153, -1, 12, 'jade', 0.3], [91, 169, 0, 6, 'azul', 0.5],
  // los que cantan: la luz les sube desde el ojo de agua, como a quien canta frente a una vela
  [76, 71.4, 3.9, 12.5, 'turquesa', BRILLA ? 0.8 : 0.62], [76, 72, 7.4, 11, 'hueso', 0.36], [66, 77.6, 6, 7, 'hongo', 0.38], [57, 82, 7, 7, 'hongo', 0.42], [86, 79.4, 6, 7, 'hongo', 0.4], [95, 87, 6, 7, 'hongo', 0.4],
  // las gradas: la cal deja pasar la luz del agua
  [120, 54, 1.4, 15, 'turquesa', 0.95], [113, 47, 5, 17, 'turquesa', 0.5], [112, 31.6, 7, 8.5, 'hueso', 0.62], [103, 45, 6, 9, 'hueso', 0.42], [97, 58, 5.4, 8, 'hongo', 0.4], [100, 70, 3.4, 7.5, 'hongo', 0.42], [107, 80, 3, 7, 'hongo', 0.36], [122, 69, 2.8, 6, 'turquesa', 0.6], [137, 37.5, -1, 9, 'jade', 0.6], [145, 35.4, 7, 7, 'hongo', 0.42], [157, 33.6, 8, 8, 'hongo', 0.44],
  // la nave: una sola columna (el hoyo, abajo) y lo que ella rebota. El anillo de la cornisa apenas, para que se lea la vuelta entera
  [130, 113.5, 5, 20, 'hueso', 0.5], [98.6, 110, 7.4, 8.5, 'hongo', 0.46], [101.4, 97, 6, 8, 'hongo', 0.42], [111, 87.4, 5.6, 8.5, 'hongo', 0.44], [122, 83.4, 5.6, 8.5, 'hongo', 0.4], [133, 83.4, 5.6, 8.5, 'hongo', 0.44], [143.4, 85, 5.6, 8.5, 'hongo', 0.4], [152.4, 91, 5.6, 8.5, 'hongo', 0.42], [159, 100, 5.8, 8.5, 'hongo', 0.42], [160, 115, 4.6, 10, 'hongo', 0.34], [153, 129, 4.6, 10, 'hongo', 0.36], [139, 139, 4.6, 10, 'hongo', 0.36], [122, 142, 4.6, 10, 'hongo', 0.34], [128, 126, -2, 26, 'jade', 0.3], [114, 77.6, 6.6, 6, 'farol', 0.4],
  // el pozo: una rendija fría sobre las pisadas
  [171.4, 105, 3.4, 8.5, 'hueso', 0.42], [161, 106.4, -1, 7, 'jade', 0.4], [176, 93, 4, 7, 'hongo', 0.4], [171.6, 84, 6, 9, 'hongo', 0.46], [186, 82.4, 6, 7, 'hongo', 0.4],
  // la ventana: la vela de quien lo miraba dormir
  [172.6, 35.6, 8, 10, 'farol', 0.86], [187, 48.4, 7.4, 7.5, 'hongo', 0.42],
  // donde suena: la poza lo enciende desde abajo
  [207, 78, 1.6, 23, 'turquesa', 0.58], [188, 74, 5.6, 9, 'hongo', 0.38], [199, 60, 5.6, 9, 'hongo', 0.38], [217, 60, 5.6, 9, 'hongo', 0.36], [229, 78, 5.6, 9, 'hongo', 0.36], [220, 96, 5.6, 9, 'hongo', 0.34], [204, 98, 5.6, 9, 'hongo', 0.38],
  // la despensa: un fuego de cocina, que es de lo que vive un trol
  [201, 138.4, 5, 13, 'fuego', 0.86], [208, 118, 5.6, 8, 'hongo', 0.38], [190, 133.4, 4.4, 8, 'hongo', 0.38], [175, 134, -1.4, 11, 'jade', 0.44], [158, 127, 4, 8, 'hongo', 0.38],
  // el dormitorio: frío y parejo, como una sala donde se apaga la luz. Una sola llama, donde se lleva la cuenta
  [131, 184, 3, 24, 'azul', 0.46], [122, 169, 5.4, 7, 'farol', 0.42], [128, 153, 5.4, 8, 'hongo', 0.38], [137, 166.4, 5.4, 9, 'azul', 0.5], [109, 177, 5, 8, 'hongo', 0.36], [141, 198.6, 0, 8, 'azul', 0.5], [163, 177, -1, 12, 'jade', 0.3], [174, 156, -1, 11, 'jade', 0.3],
];
/** El único hoyo del techo: dónde cae la columna en el islote, y de dónde viene. */
export const HOYO = { x: 130.2, z: 110.4, r: 5.4, y: 3.3, de: new T.Vector3(-0.3, 1, -0.16).normalize() };

const TAM = 256, LADO = 262, ORI = -8;
/** La lámina. Cada foco llega hasta donde la roca lo deja. */
export class Campo {
  t: T.DataTexture; m = new T.Vector4(ORI, ORI, 1 / LADO, 2);
  constructor(CU: Cueva) {
    const n = TAM, paso = LADO / n, B = new Float32Array(n * n * 3), alt = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); return i < 0 || j < 0 || i >= W || j >= H || !CU.pisa[j * W + i] ? 99 : CU.alto[j * W + i]; };
    // lo que se pisa nunca queda negro: una claridad pareja, más en lo firme que en el fondo. Con esto el camino se lee aunque no haya nada al lado
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, h = alt(x, y); if (h > 50) continue; const k = h > 2 ? 0.15 : h > -1 ? 0.125 : BRILLA ? 0.085 : 0.16, ag = h <= -1 && !BRILLA ? 0.6 : 1, o = (j * n + i) * 3; B[o] = 0.62 * k * ag; B[o + 1] = 0.84 * k; B[o + 2] = 0.72 * k; } /* (el agua en sombra, más que antes y más verde: así se sabe que es agua. El hueco no lleva nada) */
    for (const [fx, fy, fh, fr, q, f] of FOCOS) { const c = TINTA[q], i0 = Math.max(0, Math.floor((fx - fr - ORI) / paso)), i1 = Math.min(n - 1, Math.ceil((fx + fr - ORI) / paso)), j0 = Math.max(0, Math.floor((fy - fr - ORI) / paso)), j1 = Math.min(n - 1, Math.ceil((fy + fr - ORI) / paso));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, d = Math.hypot(x - fx, y - fy); if (d >= fr) continue; let a = alt(x, y), pa = 1; const roca = a > 50; if (roca) a = fh; /* (a la pared le llega a la altura del foco) */
        const m = Math.ceil(d * 1.1); for (let k = 1; k < m; k++) { const t = k / m, h = alt(fx + (x - fx) * t, fy + (y - fy) * t), r = fh + (a + 0.9 - fh) * t; if (h > 50) { if ((1 - t) * d > 1.8) pa *= 0.42; } else if (h > r + 0.3) pa *= 0.62; if (pa < 0.03) break; }
        const u = 1 - d / fr, v = f * u * u * (3 - 2 * u) * pa, o = (j * n + i) * 3; B[o] += c[0] * v; B[o + 1] += c[1] * v; B[o + 2] += c[2] * v; } }
    // se ablanda un punto (la luz de una cueva no tiene borde) y se guarda la raíz, que es como ve el ojo
    const A = new Uint8Array(n * n * 4), K = [1, 2, 1]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = [0, 0, 0]; let w = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= n || y >= n) continue; const k = K[a + 1] * K[b + 1], o = (y * n + x) * 3; w += k; for (let e = 0; e < 3; e++) s[e] += B[o + e] * k; } const o = (j * n + i) * 4, l = (s[0] * 0.3 + s[1] * 0.55 + s[2] * 0.15) / w; for (let e = 0; e < 3; e++) A[o + e] = Math.min(255, Math.sqrt(s[e] / w / 1.25) * 255); A[o + 3] = Math.min(255, Math.sqrt(l / 1.1) * 255); }
    this.t = new T.DataTexture(A, n, n, T.RGBAFormat, T.UnsignedByteType); this.t.minFilter = this.t.magFilter = T.LinearFilter; this.t.needsUpdate = true;
  }
  tira() { this.t.dispose(); }
}
/** El camino que queda firme con la alta, para quien quiera plantar algo a su orilla. */ export const CAMINOS = TRAZOS.filter((t): t is { v: [number, number, number][]; an: number } => 'v' in t && t.v.every((q) => q[2] > 1.5)); void FLOTAN;

const REB = { c: new T.Color(4.3, 4.3, 4.3), cuerpo: new T.Color(0.62, 0.7, 0.66), calma: new T.Vector2(0.115, 0.62), t: null as T.Texture | null, m: new T.Vector4() }, CUEVA = new T.Vector4(AGUA.alta, 0.9, 2.2, 0), HOY = new T.Vector4(HOYO.x, HOYO.z, HOYO.r, HOYO.y);
/** El aire de la cueva: lo que no alumbra nada es casi negro y verdoso. */
export function aire(A: Ambiente) {
  A.lunaD.copy(HOYO.de); A.lunaC.setRGB(3.3, 3.6, 3.05); A.cielo.setRGB(0.05, 0.078, 0.07); A.suelo.setRGB(0.022, 0.036, 0.032); A.relleno.setRGB(0.1, 0.145, 0.13); A.niebla.den = 0.02; A.niebla.alto = 7; A.niebla.luna = 0.42; A.niebla.ruido = 0.7; A.niebla.c.setRGB(0.008, 0.02, 0.018); A.niebla.abre = 5; A.brumaH = 0.3;
  A.exp = 1.5; A.vin = 0.5; A.sat = 1.06; A.espejo = 0.5; A.negro = 0.008; A.somb.setRGB(-0.004, 0.006, 0.006); A.altas.setRGB(0.012, 0.01, -0.004); A.alcance = 120; A.largoAire = 24;
  A.rebote = REB; A.filo = FILO; A.hoyo = HOY; A.cueva = CUEVA;
}
const FILO = new T.Color(0.85, 1.05, 0.98);
/** Con el agua en `y`. `mueve`: qué tanto se mueve ahora mismo (los reflejos se agitan). */
export function aguaEn(y: number, mueve: number, hx: number, hz: number, piso: number) { comunes.uCorta.value.set(piso + 7, hx + hz + 40, 1); /* (las puntas de las coladas de otra sala, que se asomaban por abajo de la pantalla, se deshacen) */ CUEVA.x = y; CUEVA.y = 0.5 + 0.75 * lim(0, 1, (y + 3) / 6.6) + mueve * 0.6; }
let campo: Campo | null = null;
export const luzCueva = { pon(CU: Cueva) { campo?.tira(); campo = new Campo(CU); REB.t = campo.t; REB.m.copy(campo.m); comunes.uRayas.value.set(-3.45, AGUA.media + 0.06, AGUA.alta + 0.06, 1); }, quita() { campo?.tira(); campo = null; REB.t = null; comunes.uRayas.value.w = 0; comunes.uCorta.value.z = 0; }, get campo() { return campo; }, REB, CUEVA, HOY };
