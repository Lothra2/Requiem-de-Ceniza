// Acto 1, el golpe final: la Abadesa se arquea sobre la boca del pozo, suelta el último grito y se le vence el cuerpo. El héroe la mira desde abajo.
import type { Llama } from '../../motor/forja/tarjeta';
import { lugar } from '../../motor/forja/escena';
import { MAT_FIGURA, MAT_SET } from './materias';
import { camara, Encapuchado, golpe, sua } from './comun';
import type { Toma3 } from './taller';
const set = () => Promise.resolve({ MATERIA: MAT_SET });
export const POZO: Toma3 = {
  id: 'a1_pozo', dur: 7.6, antes: 1.6,
  trae: { abadesa: { fj: 'abadesa', de: () => import('../../render/jefes3d/abadesa'), brasas: 2200 }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, pozo: { fj: 'set_pozo', de: set }, arcada: { fj: 'set_arcada', de: set }, escombro: { fj: 'set_escombro', de: set }, velones: { fj: 'set_velones', de: set } },
  arma(K) {
    const A = K.vivo('abadesa', { x: -1.15, y: -1.15, g: 45, fase: 2 }), H = K.vivo('figura', { x: 3.72, y: 1.30, g: 212 }), h = H.A as unknown as Encapuchado, arc = K.pieza('arcada'), esc = K.pieza('escombro'), vel = K.pieza('velones'); arc.poca = esc.poca = true;
    const quietas = [{ c: K.pieza('pozo'), M: lugar(0, 0, 0, 20) }, ...Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 360 + 6, r = (a * Math.PI) / 180; return { c: arc, M: lugar(Math.cos(r) * 7.12, Math.sin(r) * 7.12, -0.04, a + 90) }; }), { c: esc, M: lugar(-4.6, -1.6, -0.05, 40, 1.25) }, { c: esc, M: lugar(-1.4, -5.3, -0.05, 200, 1.05) }, { c: esc, M: lugar(4.9, -2.9, -0.05, 120, 1.0) }, { c: esc, M: lugar(-2.6, 4.9, -0.05, 300, 0.9) }];
    const VE = [[-3.4, -4.1, 10], [-4.5, -3.0, 130], [-3.9, 2.0, 60], [2.2, -4.3, 220]] as const, pun = (K.modelo('velones').cab.puntos as number[][]), velas = VE.map(([x, y, g]) => ({ c: vel, M: lugar(x, y, 0.02, g, 1.25) })), ll: Llama[] = VE.flatMap(([x, y, g], j) => pun.map(([px, py, al], i) => { const r = (g * Math.PI) / 180, X = (px! * Math.cos(r) - py! * Math.sin(r)) * 1.25, Y = (px! * Math.sin(r) + py! * Math.cos(r)) * 1.25; return { p: [x + X, y + Y, 0.02 + al! * 1.25 + 0.01] as [number, number, number], a: 0.032, h: 0.15, s: (i * 0.137 + j * 0.31) % 1, lx: 0, lz: 0, luz: 1.3 }; }));
    let antes: ReturnType<typeof camara> | undefined; const cara = [-1.3, -1.3, 3]; const MUERE = 3.75;
    return (t, dt) => {
      const gr = sua(0.9, 1.4, t) * (1 - sua(3.75, 4.2, t)), mu = t > MUERE, S = K.mueve(A, t + 100, dt, { trans: t > 0.55 && !mu ? 0.12 + 0.72 * Math.min(1, (t - 0.55) / 2.9) : 0, muerto: mu, entera: true, hondo: true, tm: Math.max(0, t - MUERE) * 0.80, hx: 3.72, hy: 1.3 }); h.pose.cab = [-8 + 14 * sua(4.6, 6, t), 0]; h.pose.torso = -2 * gr; h.viento = [-1.8 * gr - 0.4, -1.6 * gr - 0.3, 0.2]; K.mueve(H, t + 100, dt);
      const ido = 0.8 * sua(MUERE + 1.2, MUERE + 3.2, t), pul = 0.86 + 0.10 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 17.1), boca = (0.75 + 1.7 * gr + 1.5 * golpe(t, MUERE, 1.5)) * pul * (1 - 0.6 * ido), s = 1.0 * gr + 2.2 * golpe(t, MUERE, 3.2) + 1.4 * golpe(t, MUERE + 1.15, 4) + 0.9 * golpe(t, 1.15, 2);
      const ca = S.ab.puntos[2]!.p; for (let k = 0; k < 3; k++) cara[k]! += (ca[k]! - cara[k]!) * Math.min(1, dt * 5); const lado = (f: number, l: number, z: number) => [cara[0]! + 0.7071 * f + 0.7071 * l, cara[1]! + 0.7071 * f - 0.7071 * l, cara[2]! + z];
      const cam = camara([{ t: 0, ojo: [4.75, 3.65, 0.92], mira: [-0.7, -0.75, 1.75], fov: 40, foco: 6.3, abre: 0.010, rolo: -2 }, { t: 2.25, ojo: [4.1, 3.1, 0.98], mira: [-0.75, -0.75, 1.9], fov: 38, foco: 5.5, abre: 0.010, rolo: -1 },
        { t: 2.26, corte: true, ojo: lado(1.05, 0.62, 1.02), mira: lado(0.02, 0.02, -0.02), fov: 38, foco: 1.55, abre: 0.012, rolo: -8 }, { t: 3.95, ojo: lado(0.72, 0.34, 1.12), mira: lado(0.02, 0.0, 0.0), fov: 33, foco: 1.35, abre: 0.012, rolo: 2 },
        { t: 3.96, corte: true, ojo: [-3.6, 3.7, 1.70], mira: [-0.25, -0.6, 1.62], fov: 42, foco: 5.0, abre: 0.007, rolo: 1 }, { t: 7.6, ojo: [-3.0, 3.75, 1.35], mira: [-0.25, -0.55, 1.05], fov: 37, foco: 4.6, abre: 0.009, rolo: 0 }], t, { sacude: s }), previa = antes ?? cam; antes = cam;
      const inc = S.sitio.incensario!, f = (0.5 + 0.5 * gr) * (1 - ido); return {
        cam, antes: previa, piezas: [{ c: A.gl, furia: S.furia, calor: S.calor, familias: S.familias, deshace: S.deshace }, { c: H.gl }, ...quietas.map((q) => ({ ...q, calor: 1.0 * boca, furia: 0.75 })), ...velas.map((q) => ({ ...q, calor: 1, furia: 0 }))], llamas: [...S.llamas, ...ll],
        ab: { ld: [-0.42, 0.24, 0.88], lc: [0.92, 0.98, 1.12], rd: [-0.75, -0.62, 0.28], rc: [0.75, 0.40, 0.19], cielo: [0.012, 0.013, 0.017], piso: [0.050, 0.020, 0.008], recorte: 1.15, expo: 1.22, puntos: [{ p: [0, 0, 0.12], r: 8.5, c: [6.2 * boca, 2.75 * boca, 0.86 * boca], o: 0.45 }, { p: inc as any, r: 4.2, c: [1.6 * f, 0.68 * f, 0.20 * f], o: 0.35 }, ...S.ab.puntos.slice(1, 3), ...(t > 2.25 && t < 3.96 ? [{ p: lado(1.2, 0.9, 1.6) as [number, number, number], r: 4.2, c: [0.62, 0.74, 1.0] as [number, number, number], o: 0.5 }] : []), { p: [-3.7, -3.6, 0.75], r: 5, c: [1.5, 0.66, 0.20], o: 0.6 }, { p: [-3.9, 2.0, 0.7], r: 4.5, c: [1.1, 0.48, 0.15], o: 0.6 }] },
        centro: [0, 0, 1.6], radio: 7.6, sombras: K.tactil ? 1024 : 2048, cielo: { sol: [-0.42, 0.24, 0.88], c: [0.4, 0.5, 0.8], k: 0, cenit: [0.001, 0.001, 0.0014], horizonte: [0.002, 0.0017, 0.0015] },
        niebla: { c: [0.020, 0.017, 0.015], k: 0.034, alto: 3.0, humo: 0.95, viento: [0.6, 0.3, 0.9], sol: 0.17, amb: 0.35, puntos: 0.75, hasta: 24, g: 0.35 }, halos: [{ p: [0, 0, -0.2], c: [1.0, 0.34, 0.06], k: 0.8 * boca, r: 0.85, d: [0, 0, 1], ang: 0.22, largo: 5.5 }, { p: [0, 0, 0.1], c: [1.0, 0.36, 0.08], k: 0.50 * boca, r: 3.4 }, ...(S.halos ?? []).map((q) => ({ ...q, k: q.k * 0.45 })), { p: [-3.7, -3.6, 0.8], c: [1, 0.46, 0.14], k: 0.20, r: 1.8 }],
        brillo: 0.09, vineta: 0.80, pelicula: 0.04, satura: 1.16, contraste: 1.26, sombraTinte: [0.97, 0.99, 1.05], tinte: [1.03, 1.0, 0.95], obturador: 0.014, aberra: 0.0035,
      };
    };
  },
};
