// Acto 4, el Trono de Hjaldur, en su salón de tablas heladas. `TRONO3`: el golpe final, el rey que retrocede y cae sentado en su trono, el hielo que le sube y su último aliento largo, que funde con la
// pintura («escarcha»: ahí se le van los otros). `ROMPE3`, después de la pintura: ya es de hielo, se raja desde el pecho, estalla hacia la cámara, el pedazo de Brasa sale por el techo roto y la corona
// queda girando en el piso.
import type { Halo } from '../../motor/forja/tarjeta';
import type { Materia } from '../../motor/forja/materia';
import { lugar, type Pieza3 } from '../../motor/forja/escena';
import { MAT_FIGURA, MAT_SET } from './materias';
import { camara, chispas, conDestellos, Encapuchado, golpe, mez, sua } from './comun';
import type { Viva } from '../../render/jefes3d/hjaldur';
import type { Taller3, Toma3 } from './taller';
type P3 = [number, number, number];
/** Su salón: 1 madera negra de humo con la escarcha en lo que mira arriba (uFuria: cuánta más), 4 nieve, 5 hielo, 18 el piso: tablas y hielo pulido (uCalor: hasta dónde llega la raja; uFuria: cuánto arde por debajo). */
const MAT_SALON: Materia = { ...MAT_SET, id: 'salon4', mas: MAT_SET.mas + `
vec3 q_veta(vec2 u, vec3 R, out float h) { vec4 a = ru(vec3(u.x * 0.42, u.y * 3.4, 0.3)), b = ru(vec3(u.x * 1.9, u.y * 21.0, 0.7)), c = ru(R * 1.1), d = ru(vec3(u.x * 5.0, u.y * 60.0, 0.2)); h = (b.r - 0.5) * 0.0062 + (a.r - 0.5) * 0.0045 + (d.r - 0.5) * 0.0018; return mix(vec3(0.017, 0.0125, 0.0100), vec3(0.108, 0.078, 0.056), sm(0.25, 0.80, a.r * 0.45 + b.r * 0.55)) * (0.55 + 0.75 * c.r) * (0.70 + 0.6 * d.r); }
void q_madera(inout Sup s, vec3 R, vec3 N, vec2 u, vec4 x, float cer) { float h, ao = x.y; s.c = q_veta(u, R, h); vec4 a = ru(R * 0.8 + 0.3), b = ru(R * 4.4), c = ru(R * 15.0); s.c *= mix(0.16, 1.0, sm(0.15, 0.80, ao)); s.c = mix(s.c, vec3(0.160, 0.124, 0.094), sm(0.56, 0.84, x.z) * 0.55); s.a = mix(0.72, 0.30, sm(0.42, 0.66, a.g)); s.h = h;
  float es = clamp(sm(0.20, 0.95, N.z) * (0.55 + 0.75 * b.r) + sm(0.52, 0.74, a.r + 0.25 * (b.r - 0.5)) * 0.42 + sm(0.58, 0.86, x.z) * 0.25 + uFuria * (0.30 + 0.8 * b.g) - 0.10, 0.0, 1.0) * sm(0.28, 0.62, c.r + 0.18) * sm(0.10, 0.55, ao); s.c = mix(s.c, vec3(0.36, 0.45, 0.55) * (0.55 + 0.7 * c.g), es * 0.72); s.a = mix(s.a, 0.60, es); s.h += es * (c.r - 0.3) * 0.0030; }
void q_hielo(inout Sup s, vec3 R, vec3 N, vec4 x) { vec3 V = haciaOjo(); vec4 a = ru(R * 0.7), b = ru(R * 2.3), c = ru(R * 0.7 - V * 0.10), d = ru(R * 2.3 - V * 0.16), e = ru(R * vec3(9.0, 9.0, 3.0)); float g = sm(0.050, 0.0, c.a) * 0.75 + sm(0.036, 0.0, d.a) * 0.40, tr = pow(max(dot(-V, uLd), 0.0), 2.0), bo = pow(1.0 - max(dot(N, V), 0.0), 2.6), nu = sm(0.46, 0.70, b.r * 0.6 + e.r * 0.4);
  s.c = mix(vec3(0.020, 0.040, 0.054), vec3(0.17, 0.235, 0.275), sm(0.30, 0.80, a.r) * 0.6 + nu * 0.5) * mix(0.35, 1.0, sm(0.1, 0.7, x.y)) + g * vec3(0.20, 0.26, 0.30); s.a = clamp(0.10 + 0.32 * nu + 0.25 * (e.g - 0.5), 0.07, 0.8); s.s = 1.0; s.h = (b.r - 0.5) * 0.006 + (e.r - 0.5) * 0.0016; float so = mix(0.25, 1.0, sombra(vW, N, gl_FragCoord.xy + uJ)), ca = 0.9 * max(dot(N, uLd), 0.0) + 0.35 * max(dot(N, uRd), 0.0) + 0.12 * max(N.z, 0.0); s.e = (vec3(0.022, 0.060, 0.082) * (0.05 + 1.3 * ca + 1.2 * tr + 0.6 * bo) + vec3(0.11, 0.16, 0.19) * (sm(0.55, 0.9, x.z) * 0.5 + g * 0.4) * (0.4 + tr)) * (uLc * 0.30 * so + uCi * 1.6 + uRc * 0.25); s.e += vec3(1.0, 0.20, 0.035) * uCalor * (0.05 + 0.5 * bo + 0.6 * g); }
/** Las rajas del golpe, que nacen donde cayó el rey: rayos quebrados (tramos rectos) y los puentes entre uno y otro. */
float q_h(float a) { return fract(sin(a * 127.1 + 3.7) * 43758.5453); }
vec2 q_golpe(vec2 p, float px) { float r = length(p), an = atan(p.y, p.x) / 6.28318 + 0.5, L = uCalor * 7.0, li = 0.0, br = 0.0; for (int i = 0; i < 2; i++) { float n = i == 0 ? 11.0 : 27.0, f = i == 0 ? 1.25 : 2.1, k = floor(r * f), w = fract(r * f), b = floor(an * n); for (int j = -1; j < 2; j++) { float id = mod(b + float(j) + n, n) + float(i) * 61.0, h = q_h(id), o = mix(q_h(id * 3.1 + k * 7.7), q_h(id * 3.1 + k * 7.7 + 7.7), w) - 0.5, d = abs(an * n - b - float(j) - 0.5 - o * 0.95) * 6.28318 * r / n, la = L * (0.25 + 0.75 * h), g = (i == 0 ? 0.013 : 0.006) * (0.45 + h) * sm(la, la - 1.8, r) * (i == 0 ? 1.0 : sm(0.6, 1.5, r)); if (g > 1e-4) { li = max(li, (1.0 - smoothstep(g * 0.35, g + px, d)) * min(1.0, g / max(px, 1e-4) + 0.10)); br = max(br, exp(-d * 9.0)); } } }
  float ks = floor(an * 11.0), ws = fract(an * 11.0), q = r * 0.85 - (r > 0.0 ? mix(q_h(ks * 5.3), q_h(mod(ks + 1.0, 11.0) * 5.3), ws) : 0.0), m = floor(q), d = (0.5 - abs(q - m - 0.5)) / 0.85, g = 0.007 * step(0.52, q_h(ks * 2.7 + m * 13.1)) * sm(L * 0.60, L * 0.60 - 1.0, r); if (g > 1e-4) li = max(li, (1.0 - smoothstep(g * 0.35, g + px, d)) * min(1.0, g / max(px, 1e-4) + 0.10)); return vec2(li, br); }
void q_piso(inout Sup s, vec3 R, vec3 N, vec2 u, vec4 x, float cer) { float h, hi = sm(0.42, 0.62, x.x), gr = x.w, px = length(fwidth(u)); vec3 V = haciaOjo(); vec3 ma = q_veta(u, R, h); vec4 a = ru(R * 0.55 + 0.4), b = ru(R * 3.1), c = ru(R * 13.0); float ao = x.y; ma *= mix(0.14, 1.0, sm(0.2, 0.85, ao)); float es = clamp(sm(0.42, 0.70, a.r + 0.30 * (b.r - 0.5)) * 0.95 + sm(0.60, 0.9, x.z) * 0.3, 0.0, 1.0) * sm(0.30, 0.62, c.r + 0.12); vec3 k = mix(ma, vec3(0.38, 0.47, 0.57) * (0.5 + 0.75 * c.g), es * 0.75); s.c = k; s.a = mix(mix(0.62, 0.34, sm(0.4, 0.65, a.b)), 0.7, es); s.h = h + es * (c.r - 0.3) * 0.004;
  if (hi > 0.0) { vec2 pa = -V.xy / max(V.z, 0.16); vec4 d = ru(vec3(u * 0.62 + pa * 0.030, 0.45)), e = ru(vec3(u * 1.7 + pa * 0.055, 0.75)), f = ru(vec3(u * 0.62, 0.45)); float ho = sm(0.05, 0.9, gr), ra = sm(0.030 + px, 0.0, abs(f.r - 0.5)) * 0.50 + sm(0.022, 0.0, abs(d.g - 0.5)) * 0.30 + sm(0.020, 0.0, abs(e.r - 0.5)) * 0.22, bu = sm(0.60, 0.74, ru(vec3(u * 9.0 + pa * 0.10, 0.3)).r) * 0.16, es2 = sm(0.55, 0.74, a.r + 0.20 * (b.r - 0.5)) * sm(0.35, 0.65, c.r) * 0.55; vec3 q = mix(ma * vec3(0.45, 0.55, 0.62), vec3(0.010, 0.026, 0.040), 0.35 + 0.6 * ho); q += vec3(0.16, 0.22, 0.27) * (ra * 0.8 + bu); q = mix(q, vec3(0.36, 0.45, 0.54), es2); s.c = mix(s.c, q, hi); s.a = mix(s.a, mix(0.075, 0.55, clamp(es2 + ra * 0.3, 0.0, 1.0)), hi); s.h = mix(s.h, (b.r - 0.5) * 0.0010 - ra * 0.0012, hi); s.s = 0.3 * hi; }
  if (uCalor > 0.0) { vec2 g = q_golpe(u - vec2(-2.15, 0.10), px * 1.2); s.c = mix(s.c, vec3(0.55, 0.68, 0.78), g.x * (0.35 + 0.55 * hi)); s.a = mix(s.a, 0.5, g.x); s.h -= g.x * 0.006; s.e += (vec3(0.05, 0.12, 0.17) * g.x + vec3(0.010, 0.030, 0.045) * g.y * hi) * uLc * 0.5 + vec3(1.0, 0.17, 0.028) * uFuria * (g.x * 2.6 + g.y * g.y * 0.35); } }
`, hace: `if (m == 18) q_piso(s, R, N, u, x, cer); else if (m == 1) q_madera(s, R, N, u, x, cer); else if (m == 5) q_hielo(s, R, N, x); else { z_nieve(s, R, N, x); s.c *= 0.72; }` };
const set = () => Promise.resolve({ MATERIA: MAT_SALON }), rey = () => import('../../render/jefes3d/hjaldur');
/** El trono, y dónde quedan sus pies cuando está sentado. */
const TX = -3.55, SX = TX + 0.83, LUZ: P3 = [-0.50, 0.62, 0.605];
const trae = { brote: { fj: 'set_t4_brote', de: async () => ({ MATERIA: (await rey()).MATERIA }) }, rey: { fj: 'hjaldur', de: rey, brasas: 1500 }, piso: { fj: 'set_t4_piso', de: set }, poste: { fj: 'set_t4_poste', de: set }, viga: { fj: 'set_t4_viga', de: set }, techo: { fj: 'set_t4_techo', de: set }, muro: { fj: 'set_t4_muro', de: set }, trono: { fj: 'set_t4_trono', de: set }, hojas: { fj: 'set_t4_hojas', de: async () => ({ MATERIA: (await rey()).MATERIA }) } };
/** El salón: tres pares de postes con su viga, las paredes de tablones y el techo, al que le falta un pedazo (por ahí entra la luz). */
function salon(K: Taller3): Pieza3[] {
  const p = (n: string, poca = true) => { const c = K.pieza(n); c.poca = poca; return c; }, po = p('poste', false), vi = p('viga'), te = p('techo'), mu = p('muro'), Q: Pieza3[] = [];
  for (const x of [-4.4, -0.4, 3.6]) { Q.push({ c: po, M: lugar(x, 4.4, 0, -90) }, { c: po, M: lugar(x, -4.4, 0, 90) }, { c: vi, M: lugar(x, 0, 0) }); }
  Q.push({ c: vi, M: lugar(-7.5, 0, 0) }); for (const y of [-4, 0, 4]) Q.push({ c: mu, M: lugar(-7.55, y, 0, -90) }); Q.push({ c: mu, M: lugar(-7.60, 3.75, 4.0, -90, [-1, 1, 1]) }, { c: mu, M: lugar(-7.60, -3.75, 4.0, -90) }); for (const [i, x] of [-5.5, -1.5, 2.5, 6.5].entries()) { Q.push({ c: mu, M: lugar(x, -6.25, 0, 0, [i % 2 ? -1 : 1, 1, 1]) }, { c: mu, M: lugar(x, 6.25, 0, 180, [i % 2 ? 1 : -1, 1, 1]) }); }
  for (const [x, l] of [[-6.6, 0], [-1.9, 1], [-1.9, 0], [2.9, 0], [2.9, 1], [7.0, 0], [7.0, 1]] as const) Q.push({ c: te, M: l ? lugar(x, 6.45, 6.98, 180, 1, 29.8) : lugar(x, -6.45, 6.98, 0, 1, 29.8) });
  return Q;
}
/** La luz del salón: la noche de afuera que entra por atrás y por el techo, y el aire que la muestra. */
const noche = (tac: boolean, k = 1) => ({
  cielo: { sol: LUZ, c: [0.46, 0.62, 1.0], k: 0.16 * k, polvo: 2.4, cenit: [0.005, 0.008, 0.016], horizonte: [0.022, 0.034, 0.060], disco: 0, nubes: { cubre: 0.72, densa: 0.7, base: 900, alto: 700, viento: [1, 0.4, 0], luz: [0.60, 0.76, 1.0] } },
  niebla: { c: [0.016, 0.024, 0.036], k: 0.026, alto: 8.5, base: 0, humo: 0.95, viento: [0.35, -0.12, 0.05], sol: 0.55 * k, amb: 0.16, puntos: 0.4, hasta: 30, g: 0.50 },
  aire: [{ n: tac ? 900 : 2200, caja: 12, tam: 0.0095, v: [0.16, -0.10, -0.42], revuelve: 0.40, c: [0.72, 0.84, 1.0], k: 1.3, puntos: 0.8, piso: 0.02 }, { n: tac ? 120 : 300, caja: 3.4, tam: 0.0048, v: [0.12, -0.06, -0.30], revuelve: 0.25, c: [0.74, 0.86, 1.0], k: 0.7, puntos: 0.8, piso: 0.02 }],
  agua: { z: -0.0045, traga: [0.5, 0.25, 0.18], c: [0.004, 0.010, 0.016], ola: 0.0, escala: 1, espuma: 0 },
});
const base = { brillo: 0.12, vineta: 0.80, pelicula: 0.04, satura: 1.05, contraste: 1.24, sombraTinte: [0.94, 0.99, 1.08], tinte: [1.0, 1.0, 1.0], obturador: 0.014, aberra: 0.003 };
/** Cuándo cae el golpe, cuándo pega contra el trono y los cortes. */
/** El hielo que brota a su alrededor: x, y, alto, cuánto mide, cuánto gira y cuándo (segundos desde que empieza a brotar). */
const BROTES: [number, number, number, number, number, number][] = [[-2.46, 0.66, 0, 0.60, 20, 0.05], [-2.36, 0.24, 0, 0.42, 250, 0.22], [-2.62, 0.10, 0, 0.62, 140, 0.45], [-2.40, -0.34, 0, 0.52, 80, 0.34], [-2.58, -0.82, 0, 0.84, 200, 0.62], [-2.74, 1.30, 0, 1.05, 310, 0.50], [-2.72, -1.46, 0, 1.15, 10, 0.80], [-2.05, 0.98, 0, 0.36, 100, 0.12], [-1.95, -0.10, 0, 0.30, 60, 0.30], [-3.34, 1.16, 1.68, 0.44, 40, 0.95], [-3.42, -1.17, 1.68, 0.50, 170, 1.05], [-2.93, 0.72, 1.02, 0.30, 0, 0.85], [-2.90, -0.74, 1.02, 0.34, 90, 1.00]];
const brota = (u: number) => (u <= 0 ? 0 : 1 - Math.exp(-u * 6.5) * Math.cos(u * 8));
const brotes = (c: Pieza3['c'], t: number): Pieza3[] => BROTES.flatMap(([x, y, z, k, g, d]) => { const a = brota(t - d), b = brota(t - d - 0.06); return a > 0.02 ? [{ c, M: lugar(x, y, z, g, [k * (0.35 + 0.65 * a), k * (0.35 + 0.65 * a), k * Math.max(0.02, b)]), furia: 0.15 }] : []; });
export const GOLPE = 1.15, SIENTA = 2.12, C2 = 3.55, C3 = 5.40;
const HX = 3.3, HY = 1.55, RX = -1.35;
/** Un aliento: sale de la boca, avanza, se suelta y se deshace (`u`: segundos desde que empieza). */
const vaho = (p: P3, d: P3, u: number): Halo[] => { if (u <= 0 || u > 2.6) return []; const s = Math.max(0, u - 0.85) * 0.42, l = 0.14 + 0.85 * (1 - Math.exp(-u * 1.7)); return [0, 1, 2].map((i) => { const a = i * 2.1 + 0.6, w = [0.0, 0.20, 0.17][i]!, q: P3 = [d[0] - w * 0.3 * Math.sin(a), d[1] + w * Math.sin(a + u * 0.5), d[2] + w * Math.cos(a + u * 0.4)], v = s * (1 + 0.35 * i); return { p: [p[0] + q[0] * v, p[1] + q[1] * v, p[2] + q[2] * v + 0.10 * Math.max(0, u - 0.6) ** 1.6], d: q, c: [0.62, 0.80, 1.0], k: [150, 110, 90][i]! * sua(0, 0.35, u) * (1 - sua(0.85 + i * 0.12, 2.35, u)), r: 0.028 + v * 0.30, ang: 0.22 + 0.10 * u, largo: l * [1, 0.72, 0.86][i]! } as Halo; }); };
export const TRONO3: Toma3 = {
  id: 'a4_trono', dur: 7.8, antes: 1.5, trae: { ...trae, figura: { fj: 'figura', de: async () => ({ MATERIA: MAT_FIGURA, Viva: Encapuchado }) } },
  arma(K) {
    const A = K.vivo('rey', { x: RX, y: 0, g: 0, fase: 1 }), a = A.A as unknown as Viva, H = K.vivo('figura', { x: HX, y: HY, g: 196 }), h = H.A as unknown as Encapuchado, Q = salon(K), PI = K.pieza('piso'), TR = K.pieza('trono'), HO = K.pieza('hojas'), BR = K.pieza('brote'); BR.poca = true; let antes: ReturnType<typeof camara> | undefined;
    return (t, dt) => {
      const g = t - GOLPE, fl = conDestellos(golpe(t, GOLPE, 7)), cae = golpe(t, SIENTA, 3.2), x = mez(RX, SX, sua(GOLPE + 0.10, SIENTA + 0.05, t)), hie = t < C2 ? 0 : mez(0.06, 0.40, sua(C2 - 0.4, C3 + 0.6, t)), al = t - 6.10;
      a.guion = { t, claves: [[0, 'HERIDO'], [GOLPE - 0.05, 'HERIDO2'], [GOLPE + 0.14, 'RECIBE', 2], [GOLPE + 0.55, 'TRASTABILLA', 1], [SIENTA, 'CAYO', 3], [SIENTA + 0.55, 'HUNDIDO', 1], [C3 + 0.2, 'HUNDIDO'], [C3 + 1.0, 'LEVANTA', 1], [7.8, 'LEVANTA']], hielo: hie, rajas: -0.45 * sua(SIENTA, C3 + 1, t), sopla: 0.16 * sua(6.1, 6.4, t) * (1 - sua(6.8, 7.4, t)), vida: 1 - 0.35 * sua(SIENTA, C3, t), apoya: { p: [0.561, 0.175, 0.941], k: sua(SIENTA - 0.45, SIENTA, t) } };
      const S = K.mueve(A, t + 50, dt, { x, golpe: Math.abs(g) < 0.02 ? { dx: -1, dy: 0.1, k: 0.6 } : null }); h.viento = [1.5 * golpe(t, GOLPE, 1.2) + 0.9 * golpe(t, SIENTA, 1.4) + 0.35, -0.15, 0.1]; h.pose.cab = [-12 + 8 * sua(SIENTA, SIENTA + 0.8, t), 0]; h.pose.torso = -2 + 6 * golpe(t, GOLPE, 1.6); K.mueve(H, t + 50, dt);
      const sac = 2.2 * golpe(t, GOLPE, 4) + 2.8 * cae, N = noche(K.tactil), ha = S.sitio.hacha as P3, bo = S.sitio.boca as P3, pe: P3 = [x + 0.55, 0.05, 2.9 - 0.9 * sua(GOLPE + 0.4, SIENTA, t)];
      const cam = camara([{ t: 0, ojo: [9.4, -1.25, 0.58], mira: [-1.3, 0.55, 2.62], fov: 37, foco: 11.0, abre: 0.006, rolo: 0.8 }, { t: C2 - 0.01, ojo: [8.3, -1.05, 0.62], mira: [-2.2, 0.45, 2.30], fov: 35, foco: 10.8, abre: 0.006, rolo: 0 },
        { t: C2, corte: true, ojo: [-0.40, 1.60, 0.34], mira: [-2.60, 0.20, 0.52], fov: 42, foco: 2.5, abre: 0.009, rolo: -2 }, { t: C3 - 0.01, ojo: [-0.55, 1.85, 1.30], mira: [-2.95, 0.12, 1.72], fov: 42, foco: 2.9, abre: 0.009, rolo: -0.5 },
        { t: C3, corte: true, ojo: [-1.55, 1.38, 2.94], mira: [-3.20, -0.06, 3.02], fov: 32, foco: 2.05, abre: 0.013, rolo: 1 }, { t: 7.8, ojo: [-1.68, 1.28, 2.96], mira: [-3.20, -0.06, 3.02], fov: 26, foco: 1.90, abre: 0.013, rolo: 0 }], t, { sacude: sac, mano: 0.9 }), previa = antes ?? cam; antes = cam;
      const halos: Halo[] = [...(S.halos ?? []).filter((q) => !q.d), ...vaho(bo, [0.95, 0.10, -0.16], al), { p: pe, c: [1.0, 0.72, 0.50], k: 1.9 * fl, r: 2.6 }];
      return {
        cam, antes: previa, piezas: [{ c: A.gl, furia: S.furia, calor: S.calor, familias: S.familias }, { c: H.gl }, { c: PI, M: lugar(0, 0, 0), calor: 0.90 * (1 - Math.exp(-Math.max(0, t - SIENTA) * 4.5)) }, { c: TR, M: lugar(TX, 0, 0), furia: 0.6 * sua(C2, 7, t) }, { c: HO, M: lugar(TX, 0, 0), furia: 0.2 }, ...brotes(BR, t - C2), ...Q], llamas: S.llamas,
        estelas: chispas([x - 0.3, 0.2, 1.7], t - SIENTA, { n: K.tactil ? 14 : 30, s: 3, v: 2.6, sube: 2.4, dura: 0.9, r: 0.007, k: 0.6, c: [0.55, 0.78, 1.0] }),
        aire: N.aire, ab: { ld: LUZ, lc: [3.10, 3.95, 5.10], rd: [0.62, -0.58, 0.46], rc: [0.10, 0.135, 0.19], cielo: [0.022, 0.030, 0.043], piso: [0.011, 0.015, 0.021], recorte: 1.6, expo: 1.25, puntos: [{ p: pe, r: 9, c: [16 * fl, 10.5 * fl, 7.2 * fl], o: 0.5 }, { p: ha, r: 2.8, c: [0.12, 0.42, 0.70], o: 0.3 }, ...(t >= C3 ? [{ p: [-1.75, 2.0, 3.95] as P3, r: 5, c: [6.0, 7.0, 8.6] as P3, o: 0.6 }] : t >= C2 ? [{ p: [0.4, 2.6, 2.2] as P3, r: 5, c: [0.55, 0.72, 0.98] as P3, o: 0.6 }] : [{ p: [3.6, -2.6, 3.2] as P3, r: 8, c: [1.7, 2.1, 2.8] as P3, o: 0.7 }, { p: [1.6, 3.3, 2.9] as P3, r: 3.6, c: [1.5, 2.0, 2.9] as P3, o: 0.5 }]), ] },
        centro: [-1.4, 0, 3.6], radio: 10.4, sombras: K.tactil ? 1024 : 2048, cielo: N.cielo, niebla: N.niebla, agua: N.agua, halos, ...base,
      };
    };
  },
};

/** Cuándo estalla y cuándo corta al piso. */
export const PARTE = 1.85, CAIDA = 2.62;
/** Por dónde se va la Brasa: sale del pecho, se queda un momento donde estaba él, y sube por el hueco del techo. */
const VUELO: [number, P3][] = [[PARTE - 9, [-3.25, 0, 2.20]], [PARTE, [-3.25, 0, 2.20]], [PARTE + 0.8, [-3.05, 0.05, 2.42]], [3.55, [-3.10, 0.12, 2.60]], [4.05, [-3.55, 0.85, 3.75]], [4.45, [-4.75, 2.80, 6.4]], [4.85, [-6.9, 6.2, 11.2]], [5.4, [-11, 12.5, 20]]];
const vuelo = (t: number): P3 => { const L = VUELO; for (let i = 1; i < L.length; i++) if (t < L[i]![0]) { const u = (t - L[i - 1]![0]) / (L[i]![0] - L[i - 1]![0]), a = L[Math.max(0, i - 2)]![1], b = L[i - 1]![1], c = L[i]![1], d = L[Math.min(L.length - 1, i + 1)]![1]; return b.map((q, k) => 0.5 * (2 * q + (c[k]! - a[k]!) * u + (2 * a[k]! - 5 * q + 4 * c[k]! - d[k]!) * u * u + (3 * q - a[k]! - 3 * c[k]! + d[k]!) * u ** 3)) as P3; } return L[L.length - 1]![1]; };
export const ROMPE3: Toma3 = {
  id: 'a4_rompe', dur: 5.4, antes: 1.6, trae,
  arma(K) {
    const A = K.vivo('rey', { x: SX, y: 0, g: 0, fase: 1 }), a = A.A as unknown as Viva, Q = salon(K), PI = K.pieza('piso'), TR = K.pieza('trono'), HO = K.pieza('hojas'), BR = K.pieza('brote'); BR.poca = true; let antes: ReturnType<typeof camara> | undefined, tf = 0, tc = 0;
    return (t, dt) => {
      const g = t - PARTE, lento = g > 0.05 && t < CAIDA ? mez(1, 0.26, sua(0.05, 0.16, g)) : 1, d = dt * lento; tf += d; if (g >= 0 && !tc) tc = tf + 0.13 + 0.26 * (CAIDA - PARTE - 0.16) + 0.42; // (la cámara lenta del estallido; `tc`: cuándo toca el piso la corona, en el reloj del rey)
      const ra = t < PARTE ? 0.10 * sua(0.30, 0.42, t) + 0.16 * sua(0.72, 0.84, t) + 0.80 * sua(1.05, PARTE - 0.05, t) ** 1.6 : 0.9 * Math.exp(-g * 2.6), bz = vuelo(t), late = 0.86 + 0.14 * Math.sin(t * 11) * Math.sin(t * 4.7), va = sua(PARTE, PARTE + 0.12, t), lejos = sua(4.0, 4.9, t);
      a.guion = { t: tf, claves: [[0, 'VENCIDO'], [1, 'VENCIDO']], hielo: 1, rajas: ra, vida: 0, apoya: { p: [0.561, 0.175, 0.941], k: 1 }, roto: t >= PARTE, fuerza: 1, corona: t >= PARTE ? { x: 0.50, y: 0.25, t: tc, dura: 1.95 } : undefined, libre: { a: [2.3, 1.05], b: [0.45, 0.25], r: 0.85 } };
      const S = K.mueve(A, tf + 50, d, { muerto: t >= -0.05, tm: 4 + Math.max(0, tf) / 1.3 });
      const fl = conDestellos(golpe(t, PARTE, 6)), N = noche(K.tactil, 1), fin = t >= CAIDA, sac = 0.8 * golpe(t, 0.36, 8) + 1.0 * golpe(t, 0.78, 8) + 1.2 * sua(1.2, PARTE, t) * (t < PARTE ? 1 : 0) + 3.4 * golpe(t, PARTE, 3.2);
      const cam = camara([{ t: 0, ojo: [-0.35, 1.70, 2.30], mira: [-3.15, 0.02, 2.42], fov: 40, foco: 3.0, abre: 0.009, rolo: 1.2 }, { t: PARTE, ojo: [-0.62, 1.52, 2.26], mira: [-3.15, 0.02, 2.40], fov: 37, foco: 2.8, abre: 0.009, rolo: 0 }, { t: CAIDA - 0.01, ojo: [-0.50, 1.60, 2.28], mira: [-3.15, 0.02, 2.40], fov: 39, foco: 2.8, abre: 0.009, rolo: 0 },
        { t: CAIDA, corte: true, ojo: [2.15, 0.98, 0.30], mira: [-0.60, 0.02, 0.72], fov: 44, foco: 1.80, abre: 0.011, rolo: -1.5 }, { t: 5.4, ojo: [1.85, 0.86, 0.34], mira: [-0.55, 0.05, 0.62], fov: 41, foco: 1.50, abre: 0.011, rolo: 0 }], t, { sacude: sac, mano: 0.8 }), previa = antes ?? cam; antes = cam;
      const cola = t > PARTE ? Array.from({ length: 26 }, (_, i) => vuelo(t - i * 0.012)) : [], kb = (t < PARTE ? 0.9 * ra : 1.0 + 2.2 * golpe(t, PARTE, 4)) * late;
      const halos: Halo[] = [{ p: bz, c: [1.0, 0.26, 0.060], k: (t < PARTE ? 0.35 * ra : 0.95 * (1 - 0.6 * lejos)) * late, r: t < PARTE ? 1.3 : 2.4 }, { p: [-3.1, 0, 2.2], c: [1.0, 0.62, 0.34], k: 2.6 * fl, r: 4.0 }];
      return {
        cam, antes: previa, piezas: [{ c: A.gl, furia: S.furia, calor: S.calor, familias: S.familias, tinte: [1.0, 0.17, 0.026, 0] }, { c: PI, M: lugar(0, 0, 0), calor: 0.9, furia: 0.8 * golpe(t, PARTE, 1.6) }, { c: TR, M: lugar(TX, 0, 0), furia: 0.8 }, { c: HO, M: lugar(TX, 0, 0), furia: 0.1 }, ...brotes(BR, 9), ...Q],
        estelas: [...(cola.length ? [{ pts: cola, r: 0.085, k: 1.5 }] : []), ...chispas([-3.0, 0, 2.2], g, { n: K.tactil ? 18 : 40, s: 5, v: 4.6, sube: 3.6, dura: 1.3, r: 0.009, k: 1.3, dir: [1.6, 0.4, 0] })],
        aire: [...N.aire, ...(g > 0 ? [{ n: K.tactil ? 500 : 1400, caja: 5, tam: 0.0070, v: [0.7 * Math.exp(-g), 0.2, -0.30], revuelve: 0.7, c: [0.74, 0.86, 1.0] as P3, k: 1.6 * Math.exp(-g * 0.35) * va, puntos: 1.2, piso: 0.02 }] : [])],
        ab: { ld: LUZ, lc: [3.10, 3.95, 5.10], rd: [0.62, -0.58, 0.46], rc: [0.11, 0.15, 0.21], cielo: [0.022, 0.030, 0.043], piso: [0.011, 0.015, 0.021], recorte: 1.6, expo: 1.25, puntos: [{ p: t < PARTE ? [-2.6, 0.1, 2.2] : bz, r: 15, c: [(t < PARTE ? 1.0 : 6.5) * kb + 14 * fl, (t < PARTE ? 0.20 : 1.25) * kb + 8 * fl, (t < PARTE ? 0.04 : 0.24) * kb + 4.6 * fl], o: 0.45 }, ...(fin ? [{ p: [1.9, 2.6, 2.4] as P3, r: 6, c: [2.4, 3.0, 3.9] as P3, o: 0.6 }] : [{ p: [-0.4, 2.7, 3.9] as P3, r: 6, c: [4.2, 5.0, 6.4] as P3, o: 0.6 }])] },
        centro: [-1.4, 0, 3.6], radio: 10.4, sombras: K.tactil ? 1024 : 2048, cielo: N.cielo, niebla: N.niebla, agua: N.agua, halos, ...base,
      };
    };
  },
};
