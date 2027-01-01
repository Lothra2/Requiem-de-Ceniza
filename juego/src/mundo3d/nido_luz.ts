// La luz del Nido de la Araña, compuesta antes que nada: qué se ve en cada lugar y qué queda en sombra tranquila.
//   La ley de acá: **lo frío se pisa, lo tibio cae.** Toda la cueva es roca negra mojada con una claridad de perla; lo único que arde de verdad está abajo de ella (brasa_glsl.ts), y todo lo que da al hoyo lo recibe desde abajo. El canto de cada cornisa es una raya de oro: ahí se acaba el piso.
//   La luz de casi todo está pintada en una lámina (`Campo`, 256 x 256: el color y cuánta hay), hecha al cargar con los focos de abajo y la roca que les tapa el paso, como en las Inundadas. No cuesta ni una luz ni un dibujo y es igual en el teléfono. Acá no hay hongos: lo que alumbra es seda que agarró luz,
//   así que cada foco tiene en su lugar una tela, una madeja, un capullo, un farol o una vela. Cada estaca de la que cuelga algo lleva el suyo (salen solos de HILOS): de lejos se ve dónde se corta. En la otra punta de los que tiemblan no hay luz, y es a propósito.
//   **Mover una luz es cambiar su renglón en `FOCOS`.** `__nidoGris = true` antes de cargar deja la cueva en gris, con la luz y las obras de antes.
import * as T from 'three';
import type { Ambiente } from './luz';
import { BRASA } from './brasa_glsl';
import { comunes } from './materia';
import { AROS, CLAVIJAS, CX, CY, GENTE, H, HILOS, NIVEL, po, W, type Nido } from './nido_forma';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v));
export const enGris = () => !!G.__nidoGris;
type C3 = [number, number, number];
/** De qué es cada luz. */
export const TINTA: Record<'dia' | 'perla' | 'polvo' | 'oro' | 'rosa' | 'farol' | 'vela', C3> = { dia: [0.56, 0.84, 0.76], perla: [0.7, 0.74, 0.95], polvo: [0.36, 0.38, 0.58], oro: [1, 0.66, 0.3], rosa: [1, 0.4, 0.42], farol: [1, 0.54, 0.2], vela: [1, 0.66, 0.34] };
type Foco = [number, number, number, number, keyof typeof TINTA, number];
const [, N1, N2, N3, N4] = NIVEL, p = (g: number, r: number, h: number, l: number, c: keyof typeof TINTA, k: number): Foco => { const [x, y] = po(g, r); return [x, y, h, l, c, k]; };
/** x, y, a qué altura arde, hasta dónde llega, de qué es, cuánto. Lo fuerte es lo que hay que mirar en cada lugar. */
export const FOCOS: Foco[] = [
  // la boca: el día de la Selva entra de costado y se queda enredado en el primer hilo. Después, la que respira. El bulto, en lo flojo: todavía no es nadie
  [12, 111, 6, 15, 'dia', 0.95], [25, 111, 3.4, 8, 'dia', 0.5], [34, 102.6, 6, 9.5, 'perla', 0.72], [39.4, 103, 4, 5.5, 'perla', 0.3], [51, 107, 7.6, 7, 'perla', 0.5], [57, 112, 5, 7, 'perla', 0.42], [45, 119.4, 4.6, 4.6, 'polvo', 0.34], [42.2, 88.6, 2, 8, 'farol', 0.6], [44, 78, 4.6, 7, 'perla', 0.5], [37, 97, 5, 7, 'polvo', 0.5],
  // el borde: uno está en lo frío y abajo todo arde. El bote cuelga en medio de lo tibio
  [70.6, 90, 6, 11, 'perla', 0.5], [60.2, 104, 6.4, 6, 'perla', 1], p(196, 47, 3, 10, 'oro', 0.6), p(199, 74, 6, 8, 'perla', 0.42), p(189, 74, 5, 8, 'polvo', 0.5), p(218, 76, 6, 9, 'polvo', 0.55), p(229, 76, 6, 9, 'perla', 0.44), [66.5, 124.5, 5, 6, 'perla', 0.42],
  // el tendedero: la luz está detrás de la ropa, como un patio a la tarde
  p(247, 79.5, 7.6, 12, 'perla', 0.72), p(262, 80, 7.6, 13, 'perla', 0.85), p(254, 71, 2, 8.5, 'farol', 0.62), p(277, 76, 6, 8, 'polvo', 0.5), p(286, 77, 6, 9, 'perla', 0.55),
  // los que reman: un solo telón claro atrás, y la canoa a contraluz
  [184, 31.6, 9, 20, 'perla', 1], [184, 46, 6, 10, 'perla', 0.34], [173.6, 45.6, 2, 8, 'farol', 0.6], [166, 54, 5, 8, 'perla', 0.4], [197, 60, 3, 8, 'polvo', 0.5], [194, 70, 1, 8, 'polvo', 0.5], [184.5, 84, -2, 6.5, 'perla', 0.5], [176, 79, -2, 7, 'polvo', 0.5],
  // la vuelta de los colgados: uno sí y uno no
  p(294, 63, N1 + 6, 8, 'polvo', 0.55), p(277, 63, N1 + 6, 8, 'perla', 0.4), p(262, 64, N1 + 6.4, 9, 'perla', 0.5), p(247, 64, N1 + 6.4, 9, 'perla', 0.62), p(233, 64, N1 + 6.4, 9, 'perla', 0.5), p(218, 64, N1 + 6, 8, 'polvo', 0.55), p(203, 64, N1 + 6, 8, 'perla', 0.42), p(188, 64, N1 + 6, 8, 'polvo', 0.5), p(172, 64, N1 + 5, 8, 'perla', 0.42),
  // el telar: lo que se está tejiendo es lo más claro del cuarto
  [57, 142.6, N1 + 6, 12, 'perla', 1.25], [42.5, 144, N1 + 5, 9, 'perla', 0.66], [41.4, 151.6, N1 + 2, 7.5, 'farol', 0.6], [72, 146, N1 + 5, 7, 'perla', 0.42], [57, 166, N1 + 3, 8, 'polvo', 0.45],
  // la cuna: algo late adentro, y el cuarto entero es de ese color
  [79, 169, N2 + 4.4, 15, 'rosa', 0.9], [88, 163, N2 + 5, 7, 'perla', 0.5], [71, 166.4, N2 + 2, 6.5, 'farol', 0.5], [65, 169, N2 + 4, 6, 'perla', 0.42], [95, 152, N2 + 5, 8, 'polvo', 0.5],
  // la tercera cornisa. La que te copia está bajo su propia luz, como en un teatro
  p(165, 49, N2 + 5, 8, 'perla', 0.42), p(180, 49, N2 + 5, 8, 'polvo', 0.5), p(196, 45, N2 + 5, 9, 'perla', 0.46), p(213, 50, N2 + 6, 8, 'polvo', 0.5), p(229, 49, N2 + 8, 9.4, 'perla', 1.25), p(246, 50, N2 + 6, 8, 'polvo', 0.5), p(264, 49.4, N2 + 6, 9, 'perla', 0.52), p(280, 48, N2 + 5, 8, 'perla', 0.42),
  // la tela grande: se ve desde abajo, por entre los hilos
  p(292, 45, N2 - 4, 11, 'oro', 0.34), p(301, 45, N2 - 4, 12, 'oro', 0.46), p(311, 45, N2 - 4, 11, 'oro', 0.34), p(301, 52, N2 + 7, 11, 'perla', 0.5), p(333, 49, N2 + 5, 9, 'perla', 0.44), p(344, 46, N2 + 5, 8, 'polvo', 0.5), [184, 109, N2 + 5, 7.5, 'perla', 0.44],
  // la mesa: seis velas, y lo demás no importa
  ...((globalThis as any).__tejedoraLisa ? [[211, 111, N2 + 3.6, 14, 'vela', 1.05]] : [[208.6, 111.4, N2 + 6.8, 13, 'vela', 0.27], [213.6, 111.4, N2 + 6.8, 13, 'vela', 0.27], [213, 118, N2 + 5, 9, 'perla', 0.46]]) as Foco[], /* (la luz se pone para ver quién está sentado: más alta y partida en dos) */ [218, 101, N2 + 5.4, 7.5, 'perla', 0.5], [205.6, 106.6, N2 + 2, 6, 'farol', 0.4], [208, 128, N2 + 3, 8, 'polvo', 0.5], [199, 141, N3 + 4, 8, 'polvo', 0.5], [185, 140, N3 + 4, 8, 'perla', 0.45],
  // la piedra sola: lejos de todo
  [186.4, 158, N3 + 7, 10, 'perla', 0.62],
  // la última vuelta
  p(340, 34, N3 + 5, 9, 'polvo', 0.5), p(325, 35, N3 + 5, 8, 'perla', 0.42), p(308, 35, N3 + 5, 8, 'perla', 0.46), p(291, 35, N3 + 5, 8, 'polvo', 0.5), p(274, 35, N3 + 5, 8, 'perla', 0.44), p(256, 35, N3 + 5, 8, 'polvo', 0.5), p(238, 35, N3 + 5, 8, 'perla', 0.5), p(220, 35, N3 + 5, 8, 'polvo', 0.5), p(203, 35, N3 + 5, 8, 'perla', 0.44), p(184, 35, N3 + 5, 8, 'polvo', 0.5), p(165, 35, N3 + 5, 8, 'perla', 0.44), p(148, 35, N3 + 5, 8, 'polvo', 0.5),
  // el muelle de seda: los faroles de Kesh, de memoria. Alumbran blanco, que es como se recuerda una luz
  [106, 174.4, N3 + 4.4, 10, 'perla', 0.72], [117, 173.6, N3 + 4, 9.5, 'perla', 0.66], [127, 176, N3 + 4, 9.5, 'perla', 0.7], [100.6, 180.4, N3 + 2, 7, 'farol', 0.5], [118, 190, N3 + 3, 13, 'polvo', 0.6], [131, 185.6, N3 + 4, 7, 'perla', 0.5], [107.5, 158, N3 + 4, 7, 'polvo', 0.5],
  // la puerta cosida: la claridad viene del otro lado, por las puntadas
  [136, 152.6, N4 + 6, 8, 'oro', 0.5], [136, 158, N3 + 2, 4.4, 'oro', 0.34], [133, 165.6, N3 + 3, 6, 'perla', 0.45],
  // ella: arriba la tela clara, abajo las cuatro clavijas, y alrededor el fuego (ese lo pone la brasa)
  [CX - 4, CY - 7, N4 + 11, 15, 'perla', 0.8], [CX + 2, CY + 4, N4 + 8, 11, 'perla', 1], p(282, 19.4, N4 + 2.4, 10, 'oro', 0.5),
];

const TAM = 256, LADO = 262, ORI = -8;
/** La lámina. Cada foco llega hasta donde la roca lo deja. */
export class Campo {
  t: T.DataTexture; m = new T.Vector4(ORI, ORI, 1 / LADO, 2);
  constructor(C: Nido, alto: ArrayLike<number>) {
    const n = TAM, paso = LADO / n, B = new Float32Array(n * n * 3), cel = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); return i < 0 || j < 0 || i >= W || j >= H ? 0 : C.cel[j * W + i]; }, alt = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), q = cel(x, y); return q === 0 ? 99 : q === 3 ? -35 : alto[j * W + i]; };
    // lo que se pisa nunca queda negro: una claridad pareja y fría. Donde el piso se acaba, una raya de oro: lo que sube del hoyo
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, q = cel(x, y); if (!q) continue; const o = (j * n + i) * 3, h = alt(x, y), k = q === 1 ? 0.125 : 0.05; B[o] = 0.72 * k; B[o + 1] = 0.76 * k; B[o + 2] = 0.9 * k; if (q !== 1) continue; let c = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) if (alt(x + a * 1.1, y + b * 1.1) < h - 2.4) c = 1; const so = lim(0.25, 1, -h / 24 + 0.3); c *= 0.3 * so; B[o] += c; B[o + 1] += 0.58 * c; B[o + 2] += 0.22 * c; }
    const F = [...FOCOS]; for (const q of HILOS) { const a = q.L[0], b = q.L[q.L.length - 1]; if (q.estaca) F.push([a[0], a[1], a[2] + 2.6, 4.8, 'perla', 0.46]); if (q.estaca && q.que !== 'arana' && !GENTE.some((e) => e.id === q.de)) F.push([b[0], b[1], b[2] + 0.5, 6.5, 'perla', 0.34]); } for (const q of GENTE) F.push([q.x, q.y, NIVEL[q.n] + 4, 4.6, 'rosa', 0.44]); for (const q of CLAVIJAS) F.push([q.x, q.y, N4 + 3, 4.8, 'perla', 0.5]);
    for (const [fx, fy, fh, fr, q, f] of F) { const c = TINTA[q], i0 = Math.max(0, Math.floor((fx - fr - ORI) / paso)), i1 = Math.min(n - 1, Math.ceil((fx + fr - ORI) / paso)), j0 = Math.max(0, Math.floor((fy - fr - ORI) / paso)), j1 = Math.min(n - 1, Math.ceil((fy + fr - ORI) / paso));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = ORI + (i + 0.5) * paso, y = ORI + (j + 0.5) * paso, d = Math.hypot(x - fx, y - fy); if (d >= fr) continue; let a = alt(x, y), pa = 1; const roca = a > 50; if (roca || a < -30) a = fh; /* (a la pared y al vacío les llega a la altura del foco) */ if (alt(x, y) < -30) pa *= 0.12; else if (!roca && a < fh - 13) pa *= 0.3;
        const m = Math.ceil(d * 1.1); for (let k = 1; k < m; k++) { const t = k / m, h = alt(fx + (x - fx) * t, fy + (y - fy) * t), r = fh + (a + 0.9 - fh) * t; if (h > 50) { if ((1 - t) * d > 1.8) pa *= 0.42; } else if (h > r + 0.3) pa *= 0.62; if (pa < 0.03) break; }
        const u = 1 - d / fr, v = f * u * u * (3 - 2 * u) * pa, o = (j * n + i) * 3; B[o] += c[0] * v; B[o + 1] += c[1] * v; B[o + 2] += c[2] * v; } }
    // se ablanda un punto y se guarda la raíz, que es como ve el ojo
    const A = new Uint8Array(n * n * 4), K = [1, 2, 1]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = [0, 0, 0]; let w = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= n || y >= n) continue; const k = K[a + 1] * K[b + 1], o = (y * n + x) * 3; w += k; for (let e = 0; e < 3; e++) s[e] += B[o + e] * k; } const o = (j * n + i) * 4, l = (s[0] * 0.3 + s[1] * 0.55 + s[2] * 0.15) / w; for (let e = 0; e < 3; e++) A[o + e] = Math.min(255, Math.sqrt(s[e] / w / 1.25) * 255); A[o + 3] = Math.min(255, Math.sqrt(l / 1.1) * 255); }
    this.t = new T.DataTexture(A, n, n, T.RGBAFormat, T.UnsignedByteType); this.t.minFilter = this.t.magFilter = T.LinearFilter; this.t.needsUpdate = true;
  }
  tira() { this.t.dispose(); }
}
const REB = { c: new T.Color(3.9, 3.9, 3.9), cuerpo: new T.Color(0.64, 0.64, 0.74), calma: new T.Vector2(0.046, 0.8), t: null as T.Texture | null, m: new T.Vector4() }, CUEVA = new T.Vector4(-99, 0, 2, 0), FILO = new T.Color(1, 0.98, 1.1);
/** El aire de la cueva: lo que no alumbra nada es casi negro y violeta. La luz de lejos apenas dibuja los lomos y le da sombra a lo que se para. */
export function aire(A: Ambiente) {
  A.lunaD.set(-0.4, 0.84, 0.36).normalize(); A.lunaC.setRGB(0.3, 0.32, 0.44); A.cielo.setRGB(0.055, 0.056, 0.08); A.suelo.setRGB(0.034, 0.025, 0.024); A.relleno.setRGB(0.11, 0.108, 0.145); A.niebla.den = 0.007; A.niebla.alto = 6; A.niebla.luna = 0.1; A.niebla.ruido = 0.7; A.niebla.c.setRGB(0.014, 0.013, 0.022); A.niebla.abre = 5; A.brumaH = 0.3;
  A.exp = 1.5; A.vin = 0.5; A.sat = 1.08; A.espejo = 0.3; A.negro = 0.008; A.somb.setRGB(0, -0.002, 0.009); A.altas.setRGB(0.014, 0.008, -0.004); A.bajo.set(-90, -120, 0);
  A.rebote = REB; A.filo = FILO; A.cueva = CUEVA;
}
let campo: Campo | null = null;
export const luzNido = {
  pon(C: Nido, alto: ArrayLike<number>) { campo?.tira(); campo = new Campo(C, alto); REB.t = campo.t; REB.m.copy(campo.m); BRASA.uBrasaC.value.setRGB(4.6, 1.5, 0.36); BRASA.uPolvoC.value.setRGB(0.02, 0.018, 0.032); BRASA.uBrasa.value.set(CX, CY, AROS[0].r[1] - 1, 1); BRASA.uBrasaH.value.set(0, N4 - 11, 0); },
  /** Por cuadro: a qué altura va uno, y la brasa que respira (seis veces por minuto). `k`: cuánto arde (la sala la aviva). */
  anda(t: number, y: number, hx: number, hz: number, k = 1) { BRASA.uBrasa.value.w = k * (0.92 + 0.11 * Math.sin(t * 0.63) + 0.03 * Math.sin(t * 1.9 + 1)); BRASA.uBrasaH.value.z = y; comunes.uCorta.value.set(y + 9, hx + hz + 5, G.__camCine?.on ? 0 : y < -20 ? 0.7 : 1); /* (1: además, las hebras de adorno que pasan por encima de uno se deshacen: las que quedan a la vista son las que dicen algo) */ },
  quita() { campo?.tira(); campo = null; REB.t = null; BRASA.uBrasa.value.w = 0; comunes.uCorta.value.z = 0; }, get campo() { return campo; }, REB,
};
