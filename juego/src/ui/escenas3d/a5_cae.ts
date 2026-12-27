// Acto 5, la caída de Ozmaren en el Corazón de la Brasa. Está parado en su isla de basalto, bebiéndose la lava (alrededor de él el piso ya se apagó); el golpe le raja el pecho, grita con los brazos
// abiertos y las alas arriba, se le vencen las rodillas y la lava, sin nadie que se la beba, vuelve corriendo por las grietas hasta él: queda negro contra ella, con el horno que late cada vez menos.
// Empalma con la pintura («boca»), que lo mira de cerca apagarse.
import type { Halo, Llama } from '../../motor/forja/tarjeta';
import type { Materia } from '../../motor/forja/materia';
import { lugar, type Pieza3 } from '../../motor/forja/escena';
import { MAT_FIGURA } from './materias';
import { camara, chispas, cla, conDestellos, Encapuchado, golpe, mez, sua } from './comun';
import type { Viva } from '../../render/jefes3d/ozmaren';
import type { Taller3, Toma3 } from './taller';
type P3 = [number, number, number];
/** El Corazón de la Brasa: 0 basalto, 1 lava. uFuria: hasta dónde llega lo que ya se bebió (en 16 metros). uCalor: cuánto arde lo demás. uDes no se usa. */
const MAT_CORAZON: Materia = { id: 'corazon5', mas: `
vec3 n_fuego(float h) { h = max(h, 0.0); return vec3(1.0, 0.046, -0.034) * min(h, 1.0) * h * 1.6 + vec3(1.0, 0.250, -0.012) * pow(max(h - 0.33, 0.0), 1.4) * 4.3 + vec3(1.0, 0.70, 0.24) * pow(max(h - 1.0, 0.0), 1.5) * 5.5; }
/** Cuánto arde la lava acá: adentro de lo que se bebió, nada; en el canto por donde vuelve, más. */
vec2 n_viva(vec3 R, float r) { float R0 = uFuria * 16.0 + (ru(R * 0.42).r - 0.5) * 1.9 + (ru(R * 1.7).g - 0.5) * 0.7; return R0 < 0.05 && uFuria <= 0.0 ? vec2(1.0, 0.0) : vec2(sm(-0.45, 0.65, r - R0), exp(-pow((r - R0 - 0.35) / 0.55, 2.0))); }
void n_roca(inout Sup s, vec3 R, vec3 N, vec4 x, float cer) { float ca = x.x, ao = x.y, cu = x.z, r = x.w * 16.0, px = length(fwidth(R)); vec4 a = ru(R * 0.37), b = ru(R * 1.9 + 0.2), c = ru(R * 7.3), d = ru(R * 21.0); vec2 vi = n_viva(R, r); vi *= uCalor;
  vec3 q = R + (a.rgb - 0.5) * 0.55 + (b.rgb - 0.5) * 0.10; vec4 g1 = gr(q * 1.55), g2 = gr(q * 4.7 + 0.31); float p1 = max(px * 0.8, 0.0012), e1 = g1.r * 0.0806, e2 = g2.r * 0.0266, r1 = (1.0 - sm(0.0012, 0.0012 + p1, e1)) * min(1.0, 0.005 / p1), r2 = (1.0 - sm(0.0005, 0.0005 + p1, e2)) * min(1.0, 0.0025 / p1), filo = sm(0.56, 0.82, cu) * (0.35 + 0.8 * c.r);
  s.c = mix(vec3(0.0050, 0.0050, 0.0056), vec3(0.0270, 0.0258, 0.0262), clamp(b.r * 0.55 + c.r * 0.45 + (g1.g - 0.5) * 0.35, 0.0, 1.0)); s.c = mix(s.c, vec3(0.058, 0.057, 0.060), filo * 0.6); s.c *= mix(0.25, 1.0, sm(0.10, 0.80, ao)) * (1.0 - 0.8 * r1) * (1.0 - 0.5 * r2);
  float ce = sm(0.45, 0.95, N.z) * sm(0.44, 0.68, a.g * 0.55 + b.g * 0.45 + 0.10 * (c.g - 0.5)) * sm(0.35, 0.85, ao) * (1.0 - sm(0.1, 0.5, ca * vi.x)); s.c = mix(s.c, vec3(0.092, 0.087, 0.085) * (0.55 + 0.8 * d.r), ce * 0.62); s.a = mix(mix(0.36, 0.74, b.g), 0.28, filo * 0.7); s.a = mix(s.a, 0.95, ce); s.m = 0.35 * (1.0 - ce);
  s.h = (b.r - 0.5) * 0.020 + (c.r - 0.5) * 0.0062 + (d.r - 0.5) * 0.0016 + ((g1.g - 0.5) * 0.016 * sm(0.0, 0.020, e1) + (g2.g - 0.5) * 0.0050 * sm(0.0, 0.008, e2)) - r1 * 0.006 - r2 * 0.002;
  float al = pow(ca, 2.4) * (0.55 + 0.6 * c.r); s.e = n_fuego(al * 0.62 * vi.x + al * 0.55 * vi.y) + n_fuego(r1 * (0.25 + 0.5 * a.r) * sm(0.10, 0.60, ca) * (vi.x + vi.y)) * 0.8; }
void n_lava(inout Sup s, vec3 R, vec4 x) { float r = x.w > 0.98 ? 99.0 : length(R.xy), px = length(fwidth(R)); vec2 vi = n_viva(R, r) * uCalor, di = -normalize(R.xy + 1e-4), ve = r > 50.0 ? vec2(0.10, 0.05) : di * 0.20; float t1 = fract(uT * 0.085), t2 = fract(uT * 0.085 + 0.5), w = abs(t1 * 2.0 - 1.0);
  vec2 p1 = R.xy - ve * (t1 - 0.5) * 9.0, p2 = R.xy - ve * (t2 - 0.5) * 9.0 + 3.7; vec4 a = mix(ru(vec3(p1 * 0.55, 0.2)), ru(vec3(p2 * 0.55, 0.2)), w), b = mix(ru(vec3(p1 * 2.1, 0.6)), ru(vec3(p2 * 2.1, 0.6)), w), c = mix(ru(vec3(p1 * 7.0, 0.4)), ru(vec3(p2 * 7.0, 0.4)), w); vec2 to = (a.rg - 0.5) * 0.6 + (b.rg - 0.5) * 0.16;
  vec4 g1 = gr(vec3(p1 * 1.25 + to, 0.37)), g2 = gr(vec3(p2 * 1.25 + to, 0.37)); float bo = mix(g1.r, g2.r, w) * 0.10, q = mix(g1.g, g2.g, w); float cos_ = sm(0.42, 0.58, a.g * 0.6 + b.g * 0.4 + 0.05) * sm(0.006, 0.026 + px, bo), h = 0.62 + 0.55 * (a.r - 0.35) + 0.45 * (b.r - 0.5) + 0.20 * (c.r - 0.5) + 0.20 * exp(-bo * 60.0);
  h = h * (1.0 - 0.80 * cos_ * (0.7 + 0.5 * q)); float he = h * vi.x * 1.02 + vi.y * (0.55 + 0.75 * h); s.e = n_fuego(he); s.c = mix(vec3(0.004), mix(vec3(0.0060, 0.0056, 0.0058), vec3(0.030, 0.028, 0.028), c.r * b.r * 1.6), 1.0 - sm(0.05, 0.45, he)); s.a = mix(0.55, 0.88, c.r); s.m = 0.0; s.h = (b.r - 0.5) * 0.030 + (c.r - 0.5) * 0.010 - exp(-bo * 45.0) * 0.012; }
`, hace: 'if (m == 1) n_lava(s, R, x); else n_roca(s, R, N, x, cer);' };
const set = async () => ({ MATERIA: MAT_CORAZON });
/** Cuándo cae el golpe, los cortes y cuándo pega con las rodillas. */
export const GOLPE = 1.35, C2 = 2.60, C3 = 4.50, HINCA = 5.05, DUR = 8.0;
const HX = 4.7, HY = 1.15;
/** Las columnas que rodean la isla: x, y, cuánto giran, tamaño y si cuelgan del techo (a qué altura). */
const COLUMNAS: [number, number, number, number, number?][] = [[-13.6, -3.2, -97, 1.15], [-14.4, 3.0, -80, 1.30], [-12.0, 8.6, -48, 1.05], [-11.2, -9.0, -130, 1.10], [-6.0, 13.0, -20, 1.20], [-5.0, -13.4, -160, 1.15], [1.8, -15.4, 176, 1.25], [2.4, 15.2, 6, 1.20], [9.0, 13.4, 34, 1.10], [9.6, -13.2, 144, 1.20], [15.4, 6.0, 74, 1.25], [15.8, -5.6, 106, 1.20], [-9.5, -4.6, -110, 0.95, 11.2], [-10.4, 4.2, -70, 1.05, 11.8], [-3.6, 9.8, -14, 1.0, 11.0], [-2.2, -10.2, -170, 1.1, 11.4], [5.8, 9.2, 28, 0.95, 11.6], [7.2, -9.4, 150, 1.0, 11.2]];
const sala = (K: Taller3): Pieza3[] => { const c = K.pieza('columnas'); c.poca = true; return COLUMNAS.map(([x, y, g, k, z]) => ({ c, M: z === undefined ? lugar(x, y, -0.35, g, k) : lugar(x, y, z, g, [k, k, -k]), calor: z === undefined ? 0.85 : 0 })); };
const h1 = (i: number, k: number) => { const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** El cascajo que salta alrededor de las rodillas cuando pega: cada pedazo con su vuelo, su giro y un rebote. */
const salta = (c: Pieza3['c'], u: number, n: number): Pieza3[] => u <= 0 ? [] : Array.from({ length: n }, (_, i) => { const an = h1(i, 1) * 6.283, v = 0.9 + 2.3 * h1(i, 2), vz = 1.4 + 2.6 * h1(i, 3), k = 0.10 + 0.20 * h1(i, 4) ** 2, G = 7.6, tp = (2 * vz) / G, b = u - tp, z = u < tp ? vz * u - 0.5 * G * u * u : Math.max(0, vz * 0.28 * b - 0.5 * G * b * b), w = u < tp ? u : tp + (1 - Math.exp(-b * 4)) / 4, r = 0.75 + v * w * (u < tp ? 1 : 0.85), gi = (h1(i, 5) - 0.5) * 700 * Math.min(u, tp + 0.35); return { c, M: lugar(0.25 + Math.cos(an) * r, Math.sin(an) * r, 0.03 + z + k * 0.12, gi, k, gi * 0.7, gi * 0.45), calor: 0.9 * Math.exp(-u * 1.1), furia: 0 }; });
export const CAE5: Toma3 = {
  id: 'a5_cae', dur: DUR, antes: 1.6,
  trae: { ozmaren: { fj: 'ozmaren', de: () => import('../../render/jefes3d/ozmaren'), brasas: 2300 }, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) }, piso: { fj: 'set_a5_piso', de: set }, columnas: { fj: 'set_a5_columnas', de: set }, lago: { fj: 'set_a5_lago', de: set }, trozo: { fj: 'set_a5_trozo', de: set } },
  arma(K) {
    const A = K.vivo('ozmaren', { x: 0, y: 0, g: 0, fase: 2 }), a = A.A as unknown as Viva, H = K.vivo('figura', { x: HX, y: HY, g: 194 }), h = H.A as unknown as Encapuchado, Q = sala(K), PI = K.pieza('piso'), LA = K.pieza('lago'), TR = K.pieza('trozo'), tac = K.tactil; let antes: ReturnType<typeof camara> | undefined; const cara = [0.3, 0, 3.5];
    return (t, dt) => {
      const mu = t >= GOLPE, g = t - GOLPE, pe = t - HINCA, fl = conDestellos(golpe(t, GOLPE, 6)), im = golpe(t, HINCA, 3.4), lat = 0.5 + 0.5 * Math.sin(t * 5.2);
      // cuánto le queda: se carga hasta el golpe, se desborda mientras grita y al caer se le va yendo
      const vive = cla([[0, 1], [C3, 1.05], [HINCA + 0.2, 0.92], [DUR, 0.66]], t), fur = mu ? cla([[GOLPE, 1.25], [C2 + 0.2, 0.95], [C3 - 0.3, 1.25], [HINCA, 0.8], [HINCA + 1.2, 0.35], [DUR, 0.22]], t) : 0.75;
      a.guion = { vive, furia: fur + 0.12 * Math.sin(t * 17), calor: mu ? cla([[GOLPE, 1.7], [C2 + 0.4, 1.1], [C3 - 0.2, 1.9], [HINCA + 0.4, 0.9], [DUR, 0.35]], t) * (0.85 + 0.25 * lat) : mez(0.7, 1.5, sua(-0.5, GOLPE, t)), tiembla: mu ? cla([[GOLPE, 1.1], [C2, 0.6], [C3, 1.15], [HINCA, 0.3], [HINCA + 1, 0.10], [DUR, 0.05]], t) : 0.5 };
      const S = K.mueve(A, t + 60, dt, mu ? { at: null, muerto: true, entera: true, tm: cla([[GOLPE, 0], [C3 - 0.05, 0.42], [HINCA, 0.95], [HINCA + 0.95, 1.55], [DUR - 0.4, 2.12], [DUR, 2.2]], t), hx: HX, hy: HY, golpe: g < 0.03 ? { dx: -1, dy: 0.1, k: 1.1 } : null } : { muerto: false, at: { id: 'sed', fase: 'aviso', t: mez(1.25, 2.72, (t + 1.6) / (GOLPE + 1.6)), dur: 3.2 } as any, hx: HX, hy: HY, golpe: null });
      h.viento = [1.9 * golpe(t, GOLPE, 1.1) + 1.4 * golpe(t, HINCA, 1.3) + 0.45, 0.25, 0.5]; h.pose.cab = [-14 + 12 * sua(HINCA, HINCA + 0.9, t), 0]; h.pose.torso = -2 + 7 * golpe(t, GOLPE, 1.5); h.pose.baja = 0.05 + 0.12 * golpe(t, GOLPE, 1.8); K.mueve(H, t + 60, dt);
      // lo que ya se bebió: crece mientras bebe, y al caer la lava vuelve corriendo hasta él
      const R0 = t < HINCA ? cla([[-1.6, 3.6], [GOLPE, 5.2], [C3, 5.6]], t) : mez(5.6, -0.6, sua(HINCA + 0.10, HINCA + 1.75, t)), vuelve = sua(HINCA + 0.5, HINCA + 1.9, t);
      const ho = S.sitio.horno as P3, bo = S.sitio.boca as P3, ca = [mez(bo[0], ho[0], 0.35), mez(bo[1], ho[1], 0.35), mez(bo[2], ho[2], 0.35)]; for (let k = 0; k < 3; k++) cara[k]! += (ca[k]! - cara[k]!) * Math.min(1, dt * 6);
      const cam = camara([{ t: 0, ojo: [8.6, 3.05, 0.72], mira: [0.2, 0.35, 2.75], fov: 40, foco: 8.6, abre: 0.007, rolo: 1.2 }, { t: C2 - 0.01, ojo: [7.7, 2.75, 0.78], mira: [0.1, 0.25, 2.85], fov: 38, foco: 7.8, abre: 0.007, rolo: 0 },
        { t: C2, corte: true, ojo: [2.55, -1.05, 1.55], mira: [cara[0]!, cara[1]!, cara[2]! - 0.10], fov: 46, foco: 2.9, abre: 0.011, rolo: -5 }, { t: C3 - 0.01, ojo: [2.05, -0.70, 1.75], mira: [cara[0]!, cara[1]!, cara[2]!], fov: 40, foco: 2.5, abre: 0.011, rolo: 1 },
        { t: C3, corte: true, ojo: [4.9, -5.3, 0.62], mira: [0.25, 0.1, 1.95], fov: 42, foco: 6.7, abre: 0.007, rolo: -1 }, { t: HINCA + 0.3, ojo: [4.6, -4.9, 0.60], mira: [0.25, 0.05, 1.55], fov: 41, foco: 6.4, abre: 0.007, rolo: 0 }, { t: DUR, ojo: [3.5, -3.6, 0.95], mira: [0.2, 0, 1.55], fov: 36, foco: 4.9, abre: 0.009, rolo: 0.5 }], t, { sacude: 2.6 * golpe(t, GOLPE, 4) + 0.35 * (mu && t < C3 ? 1 : 0) + 3.4 * im, mano: 0.9 }), previa = antes ?? cam; antes = cam;
      const br = (0.55 + 0.45 * vive) * (0.8 + 0.5 * Math.min(1.4, fur)) * (0.92 + 0.08 * Math.sin(t * 13)), F = (k: number): P3 => [1.0 * k, 0.27 * k, 0.045 * k], halos: Halo[] = [...(S.halos ?? []).slice(0, 3), { p: ho, c: [1.0, 0.36, 0.08], k: 0.30 * br + 1.7 * fl, r: 2.4 + 1.2 * fl }];
      if (im > 0.02) halos.push({ p: [0.3, 0, 0.35], c: [0.62, 0.30, 0.14], k: 0.75 * im, r: 2.4 }); if (vuelve > 0.02) halos.push({ p: [0.2, 0, -0.1], c: [1.0, 0.26, 0.05], k: 0.24 * vuelve, r: 2.8 });
      const lla: Llama[] = [...S.llamas], es = [...chispas([ho[0] + 0.35, ho[1], ho[2]], g, { n: tac ? 18 : 40, s: 5, v: 3.0, sube: 2.4, dura: 1.0, r: 0.009, k: 0.9, dir: [1.6, 0, 0.4] }), ...chispas([0.4, 0, 0.1], pe, { n: tac ? 16 : 36, s: 9, v: 3.4, sube: 3.2, dura: 1.0, r: 0.009, k: 0.8 })];
      return {
        cam, antes: previa, piezas: [{ c: A.gl, furia: S.furia, calor: S.calor, familias: S.familias, deshace: 0 }, { c: H.gl }, { c: PI, furia: Math.max(0, R0) / 16, calor: 1 }, { c: LA, furia: 0, calor: 0.9 }, ...Q, ...salta(TR, pe, tac ? 10 : 22)], llamas: lla, estelas: es,
        aire: [{ n: tac ? 500 : 1300, caja: 9, tam: 0.0075, v: [0.10, 0.05, 0.75], revuelve: 0.55, c: [1.0, 0.30, 0.05], k: 2.4, puntos: 0, centella: 0.5 }, { n: tac ? 400 : 1000, caja: 7, tam: 0.0085, v: [0.08, -0.05, -0.22], revuelve: 0.35, c: [0.30, 0.28, 0.27], k: 0.35, puntos: 0.8 }],
        ab: { ld: [-0.42, 0.50, 0.76], lc: [0.34, 0.39, 0.52], rd: [-0.80, -0.42, 0.12], rc: [0.95, 0.30, 0.065], cielo: [0.0075, 0.0085, 0.0115], piso: [0.050 + 0.10 * vuelve, 0.0135 + 0.026 * vuelve, 0.0026 + 0.004 * vuelve], recorte: 1.5, expo: 1.20,
          puntos: [{ p: [ho[0] + 0.55, ho[1], ho[2]], r: 9, c: F(5.2 * br + 26 * fl), o: 0.30 }, ...S.ab.puntos.slice(0, 2), { p: [-4.6, 3.6, -0.1], r: 8, c: F(4.4), o: 0.4 }, { p: [-4.2, -4.4, -0.1], r: 8, c: F(4.4), o: 0.4 }, { p: [0.9, 0, 0.15], r: 5.5, c: F(4.6 * vuelve + 5 * im), o: 0.3 }, t >= C3 ? { p: [3.0, -4.6, 3.4], r: 7.5, c: [0.50, 0.60, 0.86], o: 0.7 } : { p: [5.2, -2.6, 3.8], r: 8, c: [0.42, 0.50, 0.74], o: 0.7 }] },
        centro: [0.6, 0, 2.0], radio: 7.4, sombras: tac ? 1024 : 2048, cielo: { sol: [0, 0, 1], c: [0, 0, 0], k: 0, cenit: [0.0014, 0.0008, 0.0008], horizonte: [0.030, 0.0080, 0.0022] },
        niebla: { c: [0.034, 0.0135, 0.0070], k: 0.030, alto: 5.5, base: -0.7, humo: 0.95, viento: [0.25, 0.10, 0.55], sol: 0.14, amb: 0.45, puntos: 0.8, hasta: 34, g: 0.35 }, halos: halos.slice(0, 6),
        brillo: 0.12, vineta: 0.80, pelicula: 0.04, satura: 1.12, contraste: 1.24, sombraTinte: [0.97, 0.99, 1.05], tinte: [1.03, 1.0, 0.95], obturador: 0.013, aberra: 0.003,
      };
    };
  },
};
