// Acto 7, el golpe final en el Trono: Aun-Saar se abre de brazos, recibe el último golpe y la luz se le escapa por todas las grietas. Se le sueltan las seis manos de oro, que caen de a una,
// y el dios se hunde con la cabeza gacha mientras se le apaga el fuego. El que sigue (la pintura «vacia») lo muestra de cerca volviéndose polvo: acá no se rompe.
import { lugar, type Pieza3 } from '../../motor/forja/escena';
import { MAT_FIGURA, MAT_SET } from './materias';
import { camara, chispas, conDestellos, Encapuchado, golpe, sua } from './comun';
import type { Viva } from '../../render/jefes3d/aunsaar';
import type { Toma3 } from './taller';
const set = () => Promise.resolve({ MATERIA: MAT_SET }), h1 = (i: number, k = 0) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Cuándo cae el golpe, cuándo se le sueltan las manos y los cortes. */
export const GOLPE = 2.35, SUELTA = 2.95, CORTE = 4.0;
const GX = -1.5, HX = 5.6, HY = 1.15;
const COL: [number, number, number][] = [[-5.4, 5.2, 5], [-5.4, -5.2, 5], [-1.2, 6.6, 4], [-1.6, -6.7, 3], [2.8, 6.9, 2]];
export const CAE3: Toma3 = {
  id: 'a7_cae', dur: 7.4, antes: 1.5,
  trae: { aun: { fj: 'aunsaar', de: () => import('../../render/jefes3d/aunsaar'), brasas: 2600 }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, piso: { fj: 'set_t7_piso', de: set }, gradas: { fj: 'set_t7_gradas', de: set }, tambor: { fj: 'set_v7_tambor', de: set }, trozo: { fj: 'set_v7_trozo', de: set }, halo: { fj: 'aun_corona', de: async () => ({ MATERIA: (await import('../../render/jefes3d/aunsaar')).MATERIA }) } },
  arma(K) {
    const A = K.vivo('aun', { x: GX, y: 0, g: 8, fase: 1 }), a = A.A as unknown as Viva, H = K.vivo('figura', { x: HX, y: HY, g: 186 }), h = H.A as unknown as Encapuchado, tb = K.pieza('tambor'), tz = K.pieza('trozo'); tb.poca = tz.poca = true;
    const quietas: Pieza3[] = [{ c: K.pieza('piso'), M: lugar(-1.0, 0, 0, 24) }, { c: K.pieza('gradas'), M: lugar(-4.7, 0, 0, -90, 1.15) }, ...COL.flatMap(([x, y, n], j) => Array.from({ length: n }, (_, i) => ({ c: tb, M: lugar(x + 0.05 * (h1(j, i) - 0.5), y, 0.82 + i * 1.66, h1(j, i + 9) * 360, 1.45) }))),
      ...Array.from({ length: 15 }, (_, i) => { const an = 0.7 + i * 0.41 + h1(i) * 0.3, r = 4.3 + 3.4 * h1(i, 1); return { c: h1(i, 2) < 0.65 ? tz : tb, M: lugar(-1 + Math.cos(an) * r, Math.sin(an) * r, 0.10 + 0.12 * h1(i, 3), h1(i, 4) * 360, 0.55 + 0.75 * h1(i, 5), 20 * (h1(i, 6) - 0.5), 60 * (h1(i, 7) - 0.5)) }; })];
    a.tira = { 4: [2.42, -0.36] }; const halo = K.pieza('halo'); let antes: ReturnType<typeof camara> | undefined;
    return (t, dt) => {
      const fin = t >= CORTE, g = t - GOLPE, cae = t - SUELTA, ap = sua(SUELTA + 0.15, 6.3, t), hu = sua(SUELTA + 0.5, 6.0, t), sube = sua(0.1, 1.9, t) * (1 - sua(SUELTA, SUELTA + 0.7, t));
      a.extra = { apaga: ap, muestra: 0.75 * sube, boca: g > 0 ? 1.25 * (1 - sua(3.4, 5.6, t)) + 0.1 : 0.8 + 0.3 * sube, pose: { cabX: 40 - 40 * golpe(t, GOLPE, 1.7) * sua(GOLPE, GOLPE + 0.12, t) + 20 * hu, cueX: 13 * hu, cabZ: 15 * hu, cabY: -8 * hu, pecZ: 5 * hu, abdZ: 4 * hu, hlZ: -66 * hu, hrZ: 46 * hu, hlX: -8 * hu, hrX: -5 * hu, clX: 10 * hu, crX: 14 * hu, pecX: -20 * golpe(t, GOLPE, 1.3) * sua(GOLPE, GOLPE + 0.1, t) + 13 * hu } }; a.caen = cae > 0 ? cae : -1; a.baja = 0.80 * hu;
      const S = K.mueve(A, t + 50, dt, { golpe: Math.abs(g) < 0.02 ? { dx: -1, dy: 0.1, k: 1.15 } : null, vul: cae > 0 ? 0.01 : 0, hx: null, hy: null }); h.pose.torso = -3 + 9 * golpe(t, GOLPE, 1.4) - 2 * sua(4, 6, t); h.pose.cab = [-15 + 21 * sua(3.6, 6.4, t), 0]; h.viento = [1.7 * golpe(t, GOLPE, 0.9) + 0.35 + 0.3 * sube, 0.3, 0.1]; K.mueve(H, t + 50, dt);
      const f = (0.35 + 0.65 * sube + 2.6 * golpe(t, GOLPE, 1.5)) * (1 - 0.94 * ap), fl = conDestellos(golpe(t, GOLPE, 7)), pul = 0.9 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 3.3), toca = golpe(t, 5.75, 3), gl = 1 - 0.72 * sua(SUELTA + 0.4, 6.8, t), cab = S.sitio.cabeza!, pe = [GX + 0.55, 0, 3.05 - 0.80 * hu];
      const sac = 2.6 * golpe(t, GOLPE, 3) + 1.1 * toca + a.choques.reduce((x, q, i) => x + (q.r > 0 ? (i === 4 ? 2.4 : 0.4) * Math.exp(-q.r * 8) : 0), 0);
      const cam = camara([{ t: 0, ojo: [11.0, 3.5, 1.05], mira: [-1.0, 0.1, 3.05], fov: 38, foco: 12.6, abre: 0.007, rolo: -1.5 }, { t: GOLPE, ojo: [10.1, 3.15, 0.95], mira: [-1.2, 0.05, 3.2], fov: 36, foco: 11.8, abre: 0.007, rolo: -0.5 },
        { t: GOLPE + 0.01, corte: true, ojo: [2.45, -1.55, 3.05], mira: [GX, 0.05, 4.62], fov: 45, foco: 4.2, abre: 0.010, rolo: 6 }, { t: CORTE - 0.01, ojo: [2.05, -1.20, 2.75], mira: [GX, 0.0, 4.35], fov: 40, foco: 3.8, abre: 0.011, rolo: 1 },
        { t: CORTE, corte: true, ojo: [4.40, -2.38, 0.33], mira: [-0.52, -1.30, 1.74], fov: 60, foco: 2.35, abre: 0.009, rolo: -2.5 }, { t: 5.0, ojo: [4.30, -2.34, 0.34], mira: [-0.58, -1.24, 1.76], fov: 59, foco: 2.30, abre: 0.009, rolo: -2.2 }, { t: 7.4, ojo: [3.95, -2.16, 0.40], mira: [-0.92, -0.86, 2.04], fov: 53, foco: 6.4, abre: 0.007, rolo: 0 }], t, { sacude: sac }), previa = antes ?? cam; antes = cam;
      return {
        cam, antes: previa, piezas: [{ c: A.gl, furia: S.furia * (0.4 + f), calor: S.calor * (0.4 + f), familias: S.familias }, { c: H.gl }, ...quietas.map((q) => ({ ...q, calor: 0.25 + 1.1 * f, furia: 0.2 })), { c: halo, M: lugar(-9.6, 0, 5.1, 90, 11.5, 0, 0), furia: gl, calor: 0.6 * gl }], llamas: S.llamas, estelas: a.choques.flatMap((q, i) => (q.r > 0 ? chispas(q.p, q.r, i === 4 ? { n: K.tactil ? 16 : 30, s: i, v: 2.4, sube: 3.0, r: 0.007, k: 1.5 } : { n: 7, s: i, v: 1.4, sube: 1.8, r: 0.008, k: 1.0 }) : [])),
        aire: [{ n: K.tactil ? 700 : 1900, caja: 11, tam: 0.010, v: [0.10, 0.05, 0.16 - 0.30 * ap], revuelve: 0.6, c: [1.0 - 0.45 * ap, 0.72 - 0.20 * ap, 0.36 + 0.14 * ap], k: 1.7 * (0.35 + 0.65 * gl), puntos: 0.9, piso: 0.02 }],
        ab: { ld: fin ? [0.50, 0.66, 0.56] : [0.52, 0.46, 0.72], lc: fin ? [1.75, 1.86, 2.15] : [0.80 * gl + 0.30, 0.86 * gl + 0.34, 1.02 * gl + 0.42], rd: [-0.86, -0.36, 0.34], rc: [2.9 * gl + 0.10, 1.80 * gl + 0.10, 0.74 * gl + 0.14], cielo: fin ? [0.020, 0.021, 0.029] : [0.040, 0.041, 0.052], piso: fin ? [0.026, 0.019, 0.013] : [0.052, 0.038, 0.026], recorte: 1.35, expo: fin ? 1.18 : 1.05,
          puntos: [{ p: pe as [number, number, number], r: 7.5, c: [(0.9 * f + 15 * fl) * pul, (0.52 * f + 10 * fl) * pul, (0.24 * f + 7 * fl) * pul], o: 0.6 }, { p: [cab[0]!, cab[1]!, cab[2]!], r: 4.0, c: [1.5 * f, 0.55 * f, 2.6 * f], o: 0.6 }, ...(fin ? [{ p: [2.9, -2.0, 0.75] as [number, number, number], r: 2.4, c: [1.7, 1.15, 0.52] as [number, number, number], o: 0.6 }] : t > GOLPE ? [{ p: [2.4, -2.6, 2.6] as [number, number, number], r: 6.5, c: [0.75, 0.80, 0.98] as [number, number, number], o: 0.6 }] : [{ p: [7.4, 3.6, 2.8] as [number, number, number], r: 5, c: [0.55, 0.62, 0.85] as [number, number, number], o: 0.6 }])] },
        centro: [-0.8, 0, 2.2], radio: 8.8, sombras: K.tactil ? 1024 : 2048, cielo: { sol: [-0.90, 0.0, 0.44], c: [1.0, 0.74, 0.40], k: 0.55 * gl + 0.03, polvo: 1.6, cenit: [0.003, 0.003, 0.005], horizonte: [0.014, 0.011, 0.008], disco: 0 },
        niebla: { c: [0.030, 0.026, 0.024], k: 0.026, alto: 5.5, humo: 1.0, viento: [0.4, 0.2, 0.15], sol: 0.22 * gl, amb: 0.22, puntos: 0.40, hasta: 30, g: 0.62 },
        halos: [{ p: [-9.6, 0, 5.1], c: [1.0, 0.70, 0.34], k: 0.50 * gl, r: 6.2 }, { p: [-6.4, 0.8, 11.5], c: [1.0, 0.80, 0.52], k: 1.1 * gl, r: 0.9, d: [0.42, -0.06, -0.9], ang: 0.20, largo: 13 }, { p: pe, c: [1.0, 0.66, 0.36], k: 0.24 * f + 2.4 * fl, r: 3.4 }, ...(S.halos ?? []).slice(0, 2).map((q) => ({ ...q, k: q.k * (0.4 + 0.6 * f) }))],
        brillo: 0.10 + 0.06 * fl, vineta: 0.85, pelicula: 0.045, satura: 1.12 - 0.30 * ap, contraste: 1.22, sombraTinte: [0.96, 0.97, 1.06], tinte: [1.03, 1.0, 0.95], obturador: 0.014, aberra: 0.003 + 0.004 * fl,
      };
    };
  },
};
