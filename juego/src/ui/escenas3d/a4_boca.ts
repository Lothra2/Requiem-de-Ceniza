// Acto 4, el final de `herida`: desde el pie del volcán, el cielo se abre sobre la Herida como una boca que no termina de gritar. Empieza justo donde queda la pintura (la raja encendida, en el mismo
// lugar y con la misma inclinación), se rasga, los labios de nube se separan con sus hilos, y por la garganta suben los pulsos de cada grito. Cuando corta, sigue abriéndose. La boca vive en el
// cielo del motor (motor/forja/escena.ts, `Boca`); el volcán lo modela herramientas/forja3d/boca4.py.
import type { Halo } from '../../motor/forja/tarjeta';
import { unit } from '../../motor/forja/tarjeta';
import type { Materia } from '../../motor/forja/materia';
import { ejes, lugar, PINCEL_BOCA, type Camara } from '../../motor/forja/escena';
import { MAT_SET } from './materias';
import { camara, cla, conDestellos, golpe, mez, sua } from './comun';
import { W, H } from '../../nucleo/lienzo';
import { TALLER, type Taller3, type Toma3 } from './taller';
type P3 = [number, number, number];
/** El volcán: 1 la ladera (basalto, ceniza donde se junta, y la lava: x.x cuánto de colada, x.w qué tan lejos del cráter, u metros a lo largo y a lo ancho), 2 el basalto de cerca. uCalor: cuánto aviva el grito. */
const MAT_VOLCAN: Materia = { ...MAT_SET, id: 'volcan4', mas: MAT_SET.mas + `
void b_monte(inout Sup s, vec3 R, vec3 N, vec2 u, vec4 x) { vec4 a = ru(R * 0.0042 + 0.2), b = ru(R * 0.017), c = ru(R * 0.061), d = ru(R * vec3(0.19, 0.19, 0.07)); float ao = x.y, cu = x.z, ce = clamp(sm(0.62, 0.92, N.z) * sm(0.34, 0.60, a.g + 0.25 * (b.r - 0.5)) * sm(0.72, 0.40, cu), 0.0, 1.0);
  s.c = mix(vec3(0.021, 0.018, 0.0165), vec3(0.052, 0.046, 0.042), sm(0.36, 0.68, b.r * 0.6 + c.r * 0.4)) * (0.55 + 0.9 * d.g); s.c = mix(s.c, vec3(0.070, 0.062, 0.057) * (0.7 + 0.6 * c.g), ce * 0.7); s.c *= mix(0.10, 1.15, sm(0.10, 0.85, ao)) * (0.75 + 0.9 * sm(0.50, 0.85, cu)); s.a = mix(0.56, 0.92, clamp(ce + 0.5 * d.r, 0.0, 1.0));
  // el relieve fino (a esta distancia el del motor no se ve): la piedra partida que toma la luz de la boca
  vec3 M = normalize(N + (c.rgb - vec3(0.5, 0.5, 0.45)) * 1.5 + (d.rgb - vec3(0.5, 0.5, 0.45)) * 1.1); float l0 = max(dot(N, uLd), 0.0), l1 = max(dot(M, uLd), 0.0); s.c *= clamp((l1 + 0.10) / (l0 + 0.10), 0.35, 1.7); s.e += s.c * uLc * max(l1 - l0 - 0.10, 0.0) * 0.55 * ao;
  if (x.x > 0.02) { float t = uT * 2.6, l = x.x + (ru(vec3(u * vec2(0.016, 0.050), 0.3)).r - 0.5) * 0.34 + (ru(vec3(u * vec2(0.06, 0.16), 0.7)).r - 0.5) * 0.16, la = sm(0.44, 0.54, l), me = sm(0.5, 1.0, l); vec2 v = vec2((u.x - t) * 0.020, u.y * 0.055); vec4 p = ru(vec3(v + (ru(vec3(v * 0.7, 0.2)).rg - 0.5) * 0.25, 0.15)), q = ru(vec3(v * 3.1, 0.6)); float ra = sm(0.20, 0.02, p.a) + 0.55 * sm(0.16, 0.0, q.a) * p.g, he = mix(0.92, 0.46, sm(0.0, 0.85, x.w)) * (0.24 + 0.80 * ra + 0.34 * me * p.r) * (1.0 + 0.30 * uCalor);
    s.c = mix(s.c, vec3(0.010, 0.008, 0.007), la); s.e = brasa(he) * la * 1.25 + vec3(1.0, 0.13, 0.018) * (exp(-max(0.50 - l, 0.0) * 13.0) * (1.0 - la) * 0.16 * mix(1.0, 0.35, x.w)) * (0.4 + ao) * (0.5 + b.r); } }
void b_cerca(inout Sup s, vec3 R, vec3 N, vec2 u, vec4 x) { vec4 a = ru(R * 0.13), b = ru(R * vec3(0.9, 0.9, 0.32)), c = ru(R * 3.1); s.c = mix(vec3(0.016, 0.014, 0.0135), vec3(0.048, 0.042, 0.039), sm(0.35, 0.68, b.r * 0.6 + a.r * 0.4)) * (0.6 + 0.8 * c.g); s.c = mix(s.c, vec3(0.085, 0.076, 0.070) * (0.6 + 0.8 * c.r), sm(0.55, 0.95, N.z) * 0.8 * sm(0.3, 0.6, c.r + 0.1)); s.a = mix(0.42, 0.80, sm(0.35, 0.65, b.g)); s.h = (b.r - 0.5) * 0.03 + (c.r - 0.5) * 0.012; }
`, hace: 'if (m == 1) b_monte(s, R, N, u, x); else b_cerca(s, R, N, u, x);' };
const R = Math.PI / 180, PITCH = 37.5, FOV = 52, OJO: P3 = [0, 0, 2];
const mirar = (ojo: P3, pitch: number, giro = 0): P3 => [ojo[0] + Math.cos(pitch * R) * Math.cos(giro * R) * 100, ojo[1] + Math.cos(pitch * R) * Math.sin(giro * R) * 100, ojo[2] + Math.sin(pitch * R) * 100];
/** Dónde deja la cámara a la pintura (el último cuadro de `herida`, en unidades del cuadro a5b), y las dos puntas de la raja en ella: así la raja de acá cae encima de la de allá en cualquier pantalla. */
export const ENTREGA = { x: 503, y: 272, z: 1.145 };
const PUNTAS = [[110, 169], [820, 299]] as const, INI: Camara = { ojo: OJO, mira: mirar(OJO, PITCH), fov: FOV, foco: 400, abre: 0 };
const puntas = (asp: number): P3[] => { const { f, r, u } = ejes(INI), t = Math.tan((FOV * Math.PI) / 360) * 2 * asp * ENTREGA.z / 1000; return PUNTAS.map(([x, y]) => unit([0, 1, 2].map((i) => f[i]! + r[i]! * (x - ENTREGA.x) * t + u[i]! * (ENTREGA.y - y) * t)) as P3); };
const CRA: P3 = [412, 130, 150], AL = unit([CRA[0], CRA[1], 196]);
/** Los gritos: cuándo llega cada uno al filo. */
export const GRITA = 1.38, CADA = 0.95, /** cuándo cae el relámpago */ RAYO = 3.86;
const gritos = (t: number): number[] => { const L: number[] = []; for (let k = 0; k < 9; k++) { const u = 1 + (t - GRITA - k * CADA) / 1.25; if (u > 0 && u < 2.3) L.push(u); } while (L.length < 3) L.push(-1); return L.slice(-3); };
const late = (t: number, k: number): number => { let s = 0; for (let i = 0; i < 9; i++) s += golpe(t, GRITA + i * CADA, k); return s; };
export const BOCA3: Toma3 = {
  id: 'a4_boca', dur: 7.5, antes: 0.5, trae: { volcan: { fj: 'set_t4_volcan', de: async () => { TALLER.C?.sumar(...PINCEL_BOCA); return { MATERIA: MAT_VOLCAN }; } } },
  arma(K: Taller3) {
    // (en el teléfono, más ancho, la raja ocupa más cielo: abre un poco menos para que los dos labios queden en el cuadro)
    const V = K.pieza('volcan'), asp = Math.min(2.4, Math.max(1.2, W / H)), [A, B] = puntas(asp) as [P3, P3], C = unit(A.map((x, i) => x + B[i]!)) as P3, cabe = Math.min(1, 0.72 / Math.tan(Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])) / 2)); let antes: Camara | undefined, abA = 0;
    return (t, dt) => {
      const ab = cla([[0, 0.05], [0.9, 0.056], [GRITA, 0.20], [1.75, 0.155], [3.4, 0.58], [5.2, 0.74], [7.5, 0.93]], t) * mez(1, cabe, sua(GRITA, 3.4, t)) + 0.012 * late(t, 4) * sua(GRITA, 3, t), g = sua(1.1, 1.9, t), pu = late(t, 3.2), fu = conDestellos(1) * pu, br = (0.10 + 0.90 * sua(0.05, 0.75, ab)) * (0.72 + 0.55 * fu);
      const ra = conDestellos(golpe(t, RAYO, 9) * (0.55 + 0.45 * Math.sign(Math.sin((t - RAYO) * 70))) + 0.65 * golpe(t, RAYO + 0.19, 11)), sac = 0.55 * golpe(t, GRITA, 2.6) + 0.30 * late(t, 5.5) * g;
      const cam = camara([{ t: 0, ojo: OJO, mira: mirar(OJO, PITCH), fov: FOV, foco: 400, abre: 0.00022 }, { t: 3.6, ojo: [1.2, 0.5, 2.0], mira: mirar([1.2, 0.5, 2.0], 39.4), fov: 52, foco: 400, abre: 0.00022 }, { t: 7.8, ojo: [3.6, 1.2, 2.1], mira: mirar([3.6, 1.2, 2.1], 41.6, -0.8), fov: 45, foco: 400, abre: 0.00022 }], t, { mano: 0.5, sacude: sac }), previa = antes ?? cam, abP = abA && dt < 0.2 ? abA : ab; antes = cam; abA = ab;
      const halos: Halo[] = [{ p: [CRA[0], CRA[1], 178], c: [1.0, 0.24, 0.05], k: 5200 * (0.75 + 0.35 * fu), r: 120 }];
      return { cam, antes: previa, piezas: [{ c: V, M: lugar(0, 0, 0), calor: 0.35 * fu }], halos,
        aire: [{ n: K.tactil ? 220 : 520, caja: 26, tam: 0.013, v: [1.6, 0.5, 2.6], revuelve: 0.9, c: [1.0, 0.36, 0.09], k: 2.2 * (0.5 + 0.5 * g), puntos: 0, centella: 0.7 }, { n: K.tactil ? 500 : 1300, caja: 18, tam: 0.017, v: [0.9, 0.35, 0.5], revuelve: 0.8, c: [0.42, 0.24, 0.17], k: 0.30 + 0.35 * br, puntos: 0.2 }],
        ab: { ld: C, lc: [11.5 * br, 2.45 * br, 0.50 * br], rd: unit([-0.35, -0.75, 0.6]), rc: [0.10, 0.082, 0.074], cielo: [0.020, 0.013, 0.010], piso: [0.012, 0.004, 0.002], recorte: 1.2, puntos: [{ p: [CRA[0], CRA[1], 176], r: 130, c: [52000 * (0.8 + 0.4 * fu), 9000 * (0.8 + 0.4 * fu), 1300], o: 0.2 }], expo: 1.25 }, centro: [330, 80, 95], radio: 250, sombras: K.tactil ? 1024 : 2048,
        niebla: { c: [0.030, 0.0125, 0.007], k: 0.0010, alto: 230, base: 0, humo: 0.55, viento: [0.4, 0.3, 0.5], sol: 0.0022, amb: 0.16, puntos: 0.10, hasta: 620, g: 0 },
        cielo: { sol: AL, c: [0, 0, 0], k: 0, boca: { a: A, b: B, abre: ab, antes: abP, corre: t * 0.55, pulsos: gritos(t), grita: g, cra: AL, traga: sua(0.5, 2.4, t), rayo: [0.58, 0.33, ra] } }, brillo: 0.14, vineta: 0.62, satura: 1.10, contraste: 1.28, pelicula: 0.03, aberra: 0.002, obturador: 0.016 };
    };
  },
};
