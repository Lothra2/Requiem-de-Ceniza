// La Vigilia: Auren, de negro, baja la Escalera apagada con la Corona tapada contra el pecho. Arriba se le muere la gloria al trono; de lo que lleva apenas se ve un resto de oro en los pliegues.
import { lugar, type Pieza3 } from '../../motor/forja/escena';
import { MAT_AUREN, MAT_SET } from './materias';
import { camara, Encapuchado, mez, sua } from './comun';
import type { Toma3 } from './taller';
const set = () => Promise.resolve({ MATERIA: MAT_SET }), RC = 5.2, HU = 0.165, PA = 0.38, LT = 8 * PA, R = Math.PI / 180;
/** Los tramos (escalera7.py), uno a continuación del otro: 1 dobla para un lado, -1 para el otro. */
const DOBLA = [1, 1, -1, -1, 1, 1, -1, -1, 1, 1, -1, -1, 1, 1, -1, -1];
interface Tramo { M: Float32Array; cx: number; cy: number; h: number; sg: number }
const TR: Tramo[] = []; { let x = 0, y = 0, h = -90 * R; DOBLA.forEach((sg, i) => { const cx = x - sg * RC * Math.sin(h), cy = y + sg * RC * Math.cos(h); TR.push({ M: lugar(cx, cy, -i * 8 * HU, h / R - 90, [sg, 1, 1]), cx, cy, h, sg }); const q = LT / RC; h += sg * q; x = cx + sg * RC * Math.sin(h); y = cy - sg * RC * Math.cos(h); }); }
/** Dónde queda el medio de la escalera a `s` metros de la punta de arriba, y hacia dónde va. */
const en = (s: number): { x: number; y: number; z: number; h: number } => { const i = Math.min(TR.length - 1, Math.max(0, Math.floor(s / LT))), t = TR[i]!, h = t.h + t.sg * ((s - i * LT) / RC); return { x: t.cx + t.sg * RC * Math.sin(h), y: t.cy - t.sg * RC * Math.cos(h), z: -HU * (s / PA) - 0.03, h }; };
const lado = (s: number, a: number, z: number, l = 0): [number, number, number] => { const q = en(s); return [q.x + Math.cos(q.h) * a - Math.sin(q.h) * l, q.y + Math.sin(q.h) * a + Math.cos(q.h) * l, q.z + z]; };
/** Lo que se quedó flotando alrededor. */
const FLOTA = Array.from({ length: 44 }, (_, i) => { const h = (n: number) => { const v = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, s = 1 + h(1) * 42, q = en(s), l = (h(2) < 0.5 ? -1 : 1) * (3.6 + 7.5 * h(3) ** 1.6); return { x: q.x - Math.sin(q.h) * l, y: q.y + Math.cos(q.h) * l, z: q.z - 2.4 + 5.6 * h(4), g: h(5) * 360, a: h(6) * 360, b: h(7) * 360, k: 0.45 + 1.25 * h(8) ** 2, v: 2 + 6 * h(9), t: h(10) < 0.62 }; });
export const BAJA3: Toma3 = {
  id: 'fin_baja', dur: 7.4, antes: 1.4,
  trae: { auren: { fj: 'auren', de: async () => ({ MATERIA: MAT_AUREN, Viva: Encapuchado }) }, tramo: { fj: 'set_v7_tramo', de: set }, trozo: { fj: 'set_v7_trozo', de: set }, tambor: { fj: 'set_v7_tambor', de: set } },
  arma(K) {
    const S0 = 12.9, q0 = en(S0), A = K.vivo('auren', { x: q0.x, y: q0.y, g: q0.h / R, alto: q0.z }), a = A.A as unknown as Encapuchado, tr = K.pieza('tramo'), tz = K.pieza('trozo'), tb = K.pieza('tambor'); a.k = 1.06; let antes: ReturnType<typeof camara> | undefined; const C = 3.95;
    return (t, dt) => {
      const s = S0 + 0.60 * (t + 0.4), q = en(s), tapa = sua(0.5, 3.4, t), viva = 0.86 + 0.14 * Math.sin(t * 3.1), mu = 1 - 0.80 * sua(0, 6.6, t); a.viento = [0.55 + 0.35 * Math.sin(t * 0.8), 0.25, 0.05]; a.pose.cab = [17, 0]; a.pose.torso = 5; K.mueve(A, t + 30, dt, { x: q.x, y: q.y, g: q.h / R, alto: q.z });
      const b = t >= C, pe = lado(s, 0.27, 1.16), or = (1.0 - 0.60 * tapa) * viva;
      const cam = camara([{ t: 0, ojo: [4.6, -27.0, -10.6], mira: [1.2, -9.0, -2.9], fov: 46, foco: 15, abre: 0.004, rolo: 1.0 }, { t: C - 0.01, ojo: [4.0, -25.2, -10.2], mira: [1.5, -11.6, -4.6], fov: 41, foco: 12, abre: 0.005, rolo: 0 }, { t: C, corte: true, ojo: lado(S0 + 9.4, 0, 1.22, 1.0), mira: lado(S0 + 2.6, 0, 1.14, 0.0), fov: 36, foco: 6.4, abre: 0.008, rolo: -1.0 }, { t: 7.4, ojo: lado(S0 + 9.0, 0, 0.92, 0.85), mira: lado(S0 + 4.7, 0, 1.24, 0.0), fov: 33, foco: 4.2, abre: 0.009, rolo: 0 }], t, { mano: 0.7 }), previa = antes ?? cam; antes = cam; const ca = lado(s, 0, 1.95), ar: [number, number, number] = b ? [cam.ojo[0] + (ca[0] - cam.ojo[0]) * 3.1, cam.ojo[1] + (ca[1] - cam.ojo[1]) * 3.1, cam.ojo[2] + (ca[2] - cam.ojo[2]) * 3.1] : lado(1.5, 0, 6.5);
      const piezas: Pieza3[] = [{ c: A.gl, calor: 0.5 + 1.6 * or }, ...TR.map((x) => ({ c: tr, M: x.M, calor: 1 })), ...FLOTA.map((f, i) => ({ c: f.t ? tz : tb, M: lugar(f.x + 0.15 * Math.sin(t * 0.3 + i), f.y, f.z + 0.22 * Math.sin(t * 0.42 + i * 1.7), f.g + f.v * t, f.k, f.a + f.v * 0.6 * t, f.b) }))];
      return {
        cam, antes: previa, piezas, aire: [{ n: K.tactil ? 900 : 2200, caja: 13, tam: 0.0095, v: [0.42, 0.16, -0.34], revuelve: 0.5, c: [0.70, 0.69, 0.70], k: 1.5, puntos: 1.2 }],
        ab: { ld: b ? [0.62, -0.34, 0.70] : [-0.62, 0.42, 0.52], lc: b ? [0.40, 0.44, 0.54] : [0.92, 0.96, 1.06], rd: b ? [-0.50, 0.74, 0.44] : [0.10, 0.90, 0.42], rc: [(b ? 2.6 : 1.5) * mu + 0.10, (b ? 1.76 : 1.02) * mu + 0.10, (b ? 0.70 : 0.40) * mu + 0.12], cielo: [0.040, 0.043, 0.050], piso: [0.016, 0.016, 0.018], recorte: 1.25, expo: 0.98, puntos: [{ p: pe, r: 0.62, c: [0.62 * or, 0.36 * or, 0.12 * or], o: 0.1 }] },
        centro: [q.x, q.y, q.z + 0.6], radio: 8.5, sombras: K.tactil ? 1024 : 2048,
        cielo: { sol: b ? [ar[0] - cam.ojo[0], ar[1] - cam.ojo[1], ar[2] - cam.ojo[2] + 0.6] : [0.05, 0.93, 0.36], c: [1.0, 0.76, 0.42], k: b ? 0.95 * mu + 0.10 : 0.34 * mu + 0.05, polvo: b ? 2.6 : 1.6, cenit: [0.009, 0.010, 0.012], horizonte: [0.030, 0.030, 0.033], disco: 0, nubes: { cubre: 0.70, densa: 0.95, base: 420, alto: 900, viento: [1.2, 0.4, 0], luz: [0.95, 0.90, 0.84] } },
        niebla: { c: [0.040, 0.041, 0.046], k: b ? 0.040 : 0.050, alto: b ? 11 : 7, base: b ? -13 : -22, humo: 0.95, viento: [0.6, 0.2, 0.1], sol: b ? 0.9 : 0.30, amb: 0.9, puntos: 0.35, hasta: 70, g: 0.6 }, halos: [{ p: ar, c: [1.0, 0.70, 0.30], k: (b ? 3.4 : 1.35) * mu, r: b ? 4.6 : 8.5 }, { p: pe, c: [1.0, 0.66, 0.26], k: 0.55 * or, r: 0.75 }],
        brillo: 0.10, vineta: 0.80, pelicula: 0.04, satura: 0.98, contraste: 1.22, sombraTinte: [0.97, 0.99, 1.04], tinte: [1.02, 1.0, 0.97], obturador: 0.014, aberra: 0.003, fundido: 0 * mez(0, 1, 0),
      };
    };
  },
};
