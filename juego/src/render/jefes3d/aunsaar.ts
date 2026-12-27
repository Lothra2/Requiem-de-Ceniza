// Aun-Saar en 3D (27 dic 2026). Rick: «hazlo el más increíble de todos». El cuerpo nuevo (herramientas/forja3d/aunsaar.py) sobre los mismos huesos de siempre: cómo se mueve, se arma, bebe,
// se cae y se hace pedazos lo sigue decidiendo render/aun_vivo.ts; acá se le pone la materia (mármol cosido con oro, el vacío de amatista que se le ve adentro, oro martillado) y se pasa de
// sus matrices a las de la tarjeta. Lo usa la película del acto 7 y el laboratorio tal cual; la pelea, por render/aun_pintor3.ts.
import type { Materia } from '../../motor/forja/materia';
import type { ModeloF } from '../../motor/forja/modelo';
import type { Ambiente, Familia, Halo, Llama } from '../../motor/forja/tarjeta';
import { PM, AM, type Entrada, type Salida } from './tipos';
import { AunVivo } from '../aun_vivo';
import type { DibV, ModeloV } from '../../motor/vivo3d';
const cl = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

export const FICHA = { w: 400, h: 400, oy: 334, brasas: 560 };
/** 0 mármol · 1 oro · 2 vacío · 3 diente · 4 garganta · 5 sangre · 6 luz. x: calor (cerca de una grieta), oclusión, filo, y var (cara rota). */
export const MATERIA: Materia = {
  id: 'aunsaar',
  mas: `
#define HU (uOrto > 0.5 ? uHuella : uHuella * 0.36)
#define LEJOS (uOrto > 0.5 && uHuella > 0.0026)
/* la red de quiebres pasa por donde pasa en la malla (corre() en aunsaar.py): la placa que se levanta y la veta de oro caen en la misma línea */
vec3 au_red(vec3 R) { vec3 a = R * 1.1, d = R * 6.0; vec4 p = ru(a), q = ru(d); return R + vec3(p.r, p.g, ru(a.yzx).r) * 0.040 - 0.020 + vec3(q.r, q.g, ru(d.yzx).g) * 0.0075 - 0.00375; }
float au_entera(vec3 R) { return sm(1.385, 1.455, R.z) * sm(1.80, 1.72, R.z) * sm(0.285, 0.245, abs(R.x)); } /* (las clavículas y el cuello: las juntas ahí son un hilo de oro) */
float au_abierta(vec3 R) { return sm(0.62, 0.80, ru(R * 0.62 + 0.7).r) * (1.0 - au_entera(R)); }
vec3 au_az(float i) { return fract(vec3(i * 17.31, i * 41.77, i * 29.53) + 0.137) - 0.5; }
/* late: el corazón de la noche da dos golpes y la luz corre por las grietas hacia afuera */
float au_late(vec3 R) { float p = fract(uT * 0.52 - length(R - vec3(0.03, -0.06, 1.18)) * 0.42), a = (p - 0.09) / 0.045, b = (p - 0.27) / 0.060; return exp(-a * a) + 0.62 * exp(-b * b); }
/* hacia el ojo, en la cuenta del cuerpo quieto (el mundo del juego es su espejo): con esto lo de adentro se corre de verdad al moverse */
vec3 au_ojo() { vec3 V = haciaOjo(), dx = dFdx(vW), dy = dFdy(vW), n = cross(dx, dy), rx = dFdx(vR), ry = dFdy(vR); float de = max(dot(n, n), 1e-20); return normalize(rx * dot(V, cross(dy, n)) / de + ry * dot(V, cross(n, dx)) / de - cross(rx, ry) * dot(V, n) / de * length(dx) / max(length(rx), 1e-9)); }
/* lo que se refleja en un metal: la sala oscura, la luz fría de arriba a un lado, la gloria de oro del otro y el piso que devuelve algo */
vec3 au_espejo(vec3 q) { float l = pow(max(dot(q, normalize(uLd)), 0.0), 7.0), r = pow(max(dot(q, normalize(uRd)), 0.0), 3.5), c = sm(0.15, 0.95, q.z), p = sm(-0.2, -0.9, q.z); return uLc * l * 0.40 + uRc * r * 0.30 + vec3(0.070, 0.066, 0.074) * c + vec3(0.050, 0.030, 0.014) * p + vec3(0.012, 0.009, 0.008); }
void au_oro(inout Sup s, vec3 R, vec4 x, float k, float sucio) {
  if (LEJOS) { /* en la pelea manda la forma: un oro parejo, oscuro en lo hondo, con la sala reflejada de un lado y la gloria del otro. x.w (hasta 0.45) avisa lo que tiene que verse más claro: el labio de la boca y la copa */
    vec4 a = ru(R * 4.0); float cl = x.w < 0.5 ? x.w * 2.2 : 0.0, ao = sm(0.05, 0.75, mix(x.y, 1.0, cl * 0.45)), mu = clamp((1.0 - ao) * 0.85 + sm(0.44, 0.20, x.z) * 0.30 + sm(0.56, 0.80, a.r) * 0.35 + sucio, 0.0, 1.0); s.c = mix(vec3(0.640, 0.392, 0.118), vec3(0.110, 0.062, 0.022), mu) * (0.88 + 0.24 * a.g) * (1.0 + 0.45 * cl); s.m = 0.70; s.a = 0.40 + 0.20 * mu; s.h = 0.0;
    vec3 V = haciaOjo(), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; s.c *= 1.0 - 0.80 * sm(0.05, 0.70, dot(N, normalize(uRd))); /* (de cara a la gloria se quemaba) */ vec3 q = reflect(-V, normalize(N + (a.rgb - 0.5) * 0.25)); s.e += s.c * (uLc * pow(max(dot(q, normalize(uLd)), 0.0), 6.0) * 0.42 + uRc * pow(max(dot(q, normalize(uRd)), 0.0), 4.0) * 0.085 + vec3(0.110, 0.092, 0.070) * (0.25 + 0.75 * max(dot(N, V), 0.0)) * (1.0 + 2.2 * cl)) * (1.0 - 0.6 * mu); return; }
  float fa = x.w < 0.5 ? mix(1.0, 0.28, sm(0.10, 0.30, x.w)) : 1.0; vec4 a = ru(R * 5.2), g = gr(R * k + 0.31); g.g = mix(0.5, g.g, fa); float cerca = sm(0.0050, 0.0014, HU), bo = fa * (1.0 - sm(0.0002, 0.0014 + HU * 0.8, g.r * 0.125 / k)) * mix(0.30, 1.0, cerca), mu = clamp((1.0 - sm(0.16, 0.70, x.y)) * 0.80 + sm(0.42, 0.18, x.z) * 0.55 + sm(0.50, 0.80, a.r) * 0.55 + sucio, 0.0, 1.0);
  s.c = mix(vec3(0.620, 0.430, 0.175), vec3(0.080, 0.053, 0.027), mu) * (0.58 + 0.70 * g.g) * (0.85 + 0.30 * a.g) * (1.0 - 0.42 * bo); s.m = 0.90 - mu * 0.35; s.a = mix(0.30, 0.62, mu) + 0.14 * (g.g - 0.5); s.h = (a.r - 0.5) * 0.0020 - bo * 0.0007;
  vec3 V = haciaOjo(), N = normalize(vN); if (dot(N, V) < 0.0) N = -N; N = normalize(N + au_az(g.g) * mix(0.34, 0.62, cerca) * fa + (a.rgb - 0.5) * 0.30); s.e += s.c * au_espejo(reflect(-V, N)) * (1.0 - mu * 0.70) * sm(0.03, 0.55, x.y); }
void au_vacio(inout Sup s, vec3 R, vec4 x) {
  vec3 V = au_ojo(); vec4 b = ru(R * 6.5), n = ru((R - V * 0.11) * 1.25 + vec3(0.0, 0.0, uT * 0.006)), n2 = ru((R - V * 0.05) * 3.1 - vec3(0.0, 0.0, uT * 0.010)); float la = au_late(R), lejos = LEJOS ? 1.0 : 0.0;
  /* las vetas del cristal: una red casi en la piel y otra más honda, que se prenden de a tramos como un relámpago guardado */
  vec3 W = R + (b.rgb - 0.5) * 0.020 + (ru(R * 17.0).rgb - 0.5) * 0.006; float p = max(HU * 0.8, 0.0005), g1 = gr((W - V * 0.008) * 3.0 + 0.21).r * 0.04167, g2 = gr((W - V * 0.040) * 5.3 + 0.63).r * 0.02358, tr = sm(0.44, 0.66, ru(R * 1.9 + vec3(uT * 0.03, 0.0, 0.0)).g), l1 = (1.0 - sm(0.0004, 0.0004 + p, g1)) * min(1.0, 0.0014 / p), l2 = (1.0 - sm(0.0002, 0.0002 + p, g2)) * min(1.0, 0.0009 / p), ha = exp(-g1 * 260.0); vec3 W2 = W + (ru(R * 3.7 + 0.5).rgb - 0.5) * 0.050; float g0 = gr((W2 - V * 0.014) * 1.55 + 0.37).r * 0.08065, an = max(0.0007, HU * 0.55), t0 = 0.22 + 0.78 * sm(0.42, 0.58, ru(R * 1.15 + vec3(0.0, uT * 0.045, 0.3)).r), l0 = (1.0 - sm(an, an * 2.4, g0)) * t0, h0 = exp(-g0 * 120.0) * t0;
  /* y el cielo: tres hondos de estrellas que se corren unas sobre otras */
  float es = 0.0; for (int i = 0; i < 3; i++) { float f = float(i), ho = 0.030 + 0.060 * f, k = 2.6 + 1.1 * f; vec3 P = (R - V * ho) * k + f * 0.37; vec4 q = ru(P); float r = mix(0.050, 0.130, lejos) * (0.5 + 1.0 * fract(q.g * 7.3)), t = sm(r, r * 0.2, q.b) * (0.50 + 0.50 * sin(uT * (1.7 + f) + q.r * 40.0)) * sm(0.42, 0.60, ru(P * 0.41 + 0.2).r); es += t * (1.0 - 0.22 * f); }
  float nb = sm(0.50, 0.84, n.r) * 0.75 + sm(0.56, 0.84, n2.g) * 0.35, ca = sm(0.50, 0.78, x.z); vec3 v = vec3(0.230, 0.090, 0.560), w = vec3(0.600, 0.450, 0.950); float ne = sm(0.36, 0.60, ru(R * 1.55 + 0.17).r);
  s.c = mix(vec3(0.003, 0.002, 0.006), vec3(0.020, 0.010, 0.036), sm(0.50, 0.85, b.r)); s.m = 0.0; s.a = mix(0.13, 0.55, lejos); s.s = 0.0; s.h = (b.b - 0.5) * 0.0045;
  s.e = (v * (0.002 + nb * 0.026 * ne) + mix(v, w, 0.30) * (ha * (0.006 + 0.100 * tr) + ca * 0.024 * ne) + mix(v, w, 0.45) * h0 * 0.120 + w * (l0 * 1.70 + l1 * (0.03 + 0.70 * tr) + l2 * 0.09 * tr)) * (0.45 + 1.35 * la) * (0.55 + 0.60 * min(uFuria, 1.8)) + mix(w, vec3(1.0), 0.5) * es * (0.55 + 0.7 * la);
  if (lejos > 0.5) s.e = (v * (0.050 + 0.16 * nb + 0.62 * h0) * (x.w > 0.5 ? 0.30 : 1.0) + w * l0 * (x.w > 0.5 ? 0.75 : 0.60)) * (0.50 + 1.25 * la) * (0.65 + 0.55 * min(uFuria, 1.6)); s.e *= 0.35 + 0.80 * x.x; s.e *= 1.0 + 1.2 * sm(0.90, 1.0, x.x) * lejos;
  /* la herida de la cabeza, en la pelea: arde (oscura era el ala de un sombrero) */
  if (lejos > 0.5 && R.z > 1.68) { float ch = sm(0.44, 0.66, ru(R * 4.6 + vec3(uT * 0.09, 0.0, 0.0)).r), nv = sm(0.20, 0.85, abs(dot(normalize(vN), haciaOjo()))); s.e += x.w > 0.5 ? mix(v, w, 0.10 + 0.55 * ch) * (0.20 + 1.15 * ch) * nv * (0.70 + 0.60 * la) : mix(v, w, 0.15 + 0.35 * ch) * sm(0.45, 1.0, x.x) * (0.45 + 0.70 * ch) * (0.60 + 0.80 * la); } }
void au_marmol(inout Sup s, vec3 R, vec4 x) {
  vec3 T = au_red(R); vec4 gb = gr(T * 3.4 + 0.51), gf = gr(T * 7.6 + 0.17), a = ru(R * 0.85), b = ru(R * 3.1 + a.rgb * 0.18), c = ru(R * 11.0), d = ru(R * 2.2 + 0.4); float eb = gb.r * 0.03676, ef = gf.r * 0.01645, cerca = sm(0.0050, 0.0014, HU), p = max(HU * 0.75, 0.0005), roto = sm(0.50, 0.74, x.w), pan = min(x.w / 0.45, 1.0) * (1.0 - sm(0.46, 0.56, x.w)), ab = au_abierta(R);
  if (LEJOS) { /* a 150 puntos de alto un punto es más de un centímetro: el cuarteado sería grano. Queda el volumen, las manchas grandes de oro, pocas vetas largas y el borde hundido de cada grieta */
    float av = mix(1.0, x.y, 0.85), g3 = gr(T * 0.92 + 0.31).r * 0.1359, lv = sm(0.50, 0.60, ru(R * 0.95 + 0.3).g), an = (1.0 - sm(0.0026, 0.0026 + HU * 1.3, g3)) * lv, do_ = sm(0.26, 0.34, pan * 1.05 + (ru(R * 3.0).r - 0.5) * 0.40) * step(0.03, pan), o = max(an * 0.75, do_), hun = sm(0.12, 0.70, x.x);
    vec3 m = mix(vec3(0.440, 0.450, 0.478), vec3(0.270, 0.280, 0.318), sm(0.42, 0.70, a.g * 0.6 + b.g * 0.4) * 0.8) * (0.92 + 0.16 * gb.g) * mix(0.20, 1.0, sm(0.06, 0.72, av)) * (1.0 - 0.72 * hun); m *= 1.0 - (0.14 + 0.36 * ab) * (1.0 - 0.8 * au_entera(R)) * (1.0 - sm(0.0012, 0.0012 + HU, eb));
    s.c = m; s.a = 0.50; s.m = 0.0; s.s = 0.08; s.h = 0.0; if (o > 0.02) { Sup g = s; g.e = vec3(0.0); g.s = 0.0; au_oro(g, R, vec4(x.xyz, 0.10), 13.0, 0.5 * hun); float t = sm(0.10, 0.60, o); s.c = mix(s.c, g.c, t); s.a = mix(s.a, g.a, t); s.m = g.m * t; s.s *= 1.0 - t; s.e += g.e * t; }
    if (roto > 0.0) { s.c = mix(s.c, mix(vec3(0.036, 0.031, 0.037), vec3(0.150, 0.096, 0.038), sm(0.54, 0.64, ru(R * 4.0).r)), roto); s.a = mix(s.a, 0.65, roto); s.m *= 1.0 - roto; s.e *= 1.0 - roto; } s.e += vec3(0.24, 0.080, 0.80) * sm(0.70, 1.0, x.x) * 0.10 * au_late(R); return; }
  /* el mármol: gris frío, cada placa con su tono y más oscura hacia sus juntas, nubes hondas y vetas */
  float ve = 1.0 - abs(b.r * 2.0 - 1.0) * 3.2, ma = sm(0.44, 0.70, a.g * 0.60 + b.g * 0.40); vec3 m = mix(vec3(0.430, 0.437, 0.454), vec3(0.232, 0.240, 0.266), ma * 0.85); m = mix(m, vec3(0.080, 0.080, 0.096), clamp(ve, 0.0, 1.0) * 0.60 * sm(0.38, 0.60, a.r)); m *= (0.84 + 0.28 * gb.g) * mix(1.0, 0.80 + 0.40 * gf.g, 0.7 * cerca) * (0.86 + 0.28 * c.r); m *= mix(0.82, 1.0, sm(0.0, 0.0085, eb)) * mix(1.0, mix(0.86, 1.0, sm(0.0, 0.0050, ef)), cerca) * mix(0.40, 1.0, sm(0.06, 0.60, x.y)); m *= 1.0 + 0.40 * sm(0.54, 0.74, x.z);
  s.c = m; s.a = 0.30 + 0.16 * ma + 0.10 * (c.g - 0.5); s.m = 0.0; s.s = 0.14; s.h = (c.r - 0.5) * 0.0006;
  /* las juntas: la grande, y el cuarteado fino casi por todo */
  float jb = (1.0 - sm(0.0005 + 0.0018 * ab, 0.0005 + 0.0018 * ab + p, eb)) * min(1.0, 0.0020 / p + ab), jf = (1.0 - sm(0.0003, 0.0003 + p, ef)) * sm(0.34, 0.50, d.g) * cerca; float en = au_entera(R); jb *= 1.0 - 0.75 * en; jf *= 1.0 - 0.5 * en; s.c *= (1.0 - 0.84 * jb) * (1.0 - 0.60 * jf); s.h -= 0.0012 * jb + 0.0005 * jf;
  /* el oro: el que corre por las juntas (kintsugi), el pan de oro que le echaron a placas enteras y el labio de cada grieta */
  float mv = max(sm(0.40, 0.58, ru(R * 1.05 + 0.3).g), 0.75 * en), an = (0.0004 + 0.0036 * mv * sm(0.30, 0.80, ru(R * 7.0).r)) * mix(2.4, 1.0, cerca), ve1 = (1.0 - sm(an, an + p, eb)) * sm(0.10, 0.45, mv), ve2 = (1.0 - sm(0.0005, 0.0005 + p, ef)) * sm(0.52, 0.72, d.r) * cerca;
  float dor = sm(0.22, 0.28, pan * 1.05 + (gf.g - 0.5) * 0.34 + (ru(R * 6.5).r - 0.5) * 0.45 - 0.06) * step(0.03, pan), bo = sm(0.36, 0.52, x.x + (ru(R * 10.0).g - 0.5) * 0.60) * (1.0 - roto), o = max(max(ve1, ve2), max(dor, bo));
  if (o > 0.02) { Sup g = s; g.e = vec3(0.0); g.s = 0.0; au_oro(g, R, vec4(x.xyz, 0.0), 13.0, 0.06 + 0.20 * (1.0 - dor)); float t = sm(0.10, 0.60, o); s.c = mix(s.c, g.c, t); s.a = mix(s.a, g.a, t); s.m = g.m * t; s.s *= 1.0 - t; s.e += g.e * t; s.h = mix(s.h, g.h + 0.0010, t); }
  /* la cara rota: roca viva, con el oro que se le metió */
  if (roto > 0.0) { float lu = sm(0.50, 0.62, ru(R * 5.0).r * 0.6 + gf.g * 0.4); Sup g = s; g.e = vec3(0.0); g.s = 0.0; au_oro(g, R, x, 17.0, 0.25); vec3 q = mix(vec3(0.120, 0.108, 0.114), vec3(0.038, 0.032, 0.038), gf.g) * (0.6 + 0.8 * c.r); s.c = mix(s.c, mix(q, g.c * 0.8, lu), roto); s.a = mix(s.a, mix(0.72, g.a, lu), roto); s.m = mix(s.m, g.m * lu, roto); s.e = mix(s.e, g.e * lu * 0.8, roto); s.h = mix(s.h, (c.b - 0.5) * 0.004 + (gf.g - 0.5) * 0.002, roto); s.s *= 1.0 - roto; }
  /* y la noche que se le escapa por el canto */
  s.e += vec3(0.26, 0.070, 0.90) * sm(0.55, 1.0, x.x) * (0.02 + 0.10 * au_late(R)) * (0.5 + 0.6 * uFuria) * (1.0 - 0.6 * o) * (1.0 - 0.70 * roto); }`,
  hace: `if (m == 0) { au_marmol(s, R, x); } else if (m == 1) { au_oro(s, R, x, x.w > 0.5 ? (LEJOS ? 3.0 : 7.0) : 11.0, 0.0);
    if (x.w > 0.5) { vec4 a = ru(R * 3.0 + vec3(0.0, 0.0, uT * 0.13)), b = ru(R * 13.0 - vec3(0.0, 0.0, uT * 0.31)); float h = sm(0.30, 1.0, x.x * (0.55 + 0.75 * a.r) + (b.r - 0.5) * 0.30); s.e += mix(vec3(0.80, 0.16, 0.02), vec3(1.0, 0.62, 0.20), h) * h * (0.10 + 0.85 * uFuria) * (LEJOS ? 1.0 : 0.6); } } /* (la corona: el canto de adentro y las junturas al rojo) */ else if (m == 2) { au_vacio(s, R, x); }
  else if (m == 3) { au_oro(s, R, x, 26.0, 0.50 * sm(0.55, 0.0, x.x)); s.c *= mix(0.55, 1.12, sm(0.05, 0.7, x.x)); if (LEJOS) { s.c = vec3(0.88, 0.66, 0.31) * sm(-0.10, 0.35, x.x); s.e = vec3(0.34, 0.235, 0.095) * sm(0.0, 0.45, x.x); s.m = 0.25; s.a = 0.45; } }
  else if (m == 4) { vec4 a = ru(R * 6.0), b = ru(R * 17.0); float ho = x.x, la = au_late(vec3(0.03, -0.06, 1.18)); s.c = mix(vec3(0.120, 0.018, 0.016), vec3(0.030, 0.004, 0.006), ho) * (0.6 + 0.8 * a.r) * sm(0.02, 0.45, x.y); s.a = 0.22 + 0.25 * b.r; s.h = (a.r - 0.5) * 0.004; if (x.w > 0.5) { s.c = mix(vec3(0.180, 0.085, 0.032), vec3(0.060, 0.016, 0.012), a.r) * sm(0.05, 0.6, x.y); s.a = 0.30; } s.c *= LEJOS ? 0.055 : x.w > 0.5 ? 0.30 : 0.10; if (LEJOS) s.a = 0.95; s.e = vec3(0.34, 0.014, 0.006) * pow(sm(0.55, 1.0, ho), 2.0) * (LEJOS ? 0.02 + 0.12 * la : 0.004 + 0.045 * la) * (0.6 + 0.6 * uFuria) * (0.3 + 1.2 * a.g); }
  else if (m == 5) { s.c = vec3(0.230, 0.006, 0.008); s.a = 0.07; s.e = vec3(0.16, 0.002, 0.004) * 0.22; }
  else { float t = 0.75 + 0.25 * sin(uT * 7.0 + R.x * 40.0); s.c = vec3(0.4, 0.3, 0.15); s.e = vec3(1.0, 0.60, 0.20) * 2.4 * t * (0.3 + 0.9 * uFuria); }`,
  polvo: 'return vec3(1.0, 0.62, 0.22) * de * 2.2 + vec3(0.45, 0.16, 1.0) * de * de * 1.6;',
};
/** Lo que trae el archivo del cuerpo: el mismo esqueleto de siempre (piv, pano, boca, dedos...), en qué orden van los huesos de cada malla y dónde empieza cada una. */
export interface MetaAun { esc: number; piv: Record<string, number[]>; huesos: Record<string, string[]>; cen: [number, number, number][]; base: Record<string, number>; [k: string]: any }
export const metaAun = (m: ModeloF): MetaAun => { const c = m.cab as any; return { ...c.aun, base: c.base }; };
/** Lo que AunVivo necesita saber del modelo, sin la malla vieja. */
export function modeloDe(meta: MetaAun): ModeloV { const mallas: any = {}; for (const [n, h] of Object.entries(meta.huesos)) mallas[n] = { i0: 0, ni: 0, nv: 0, huesos: h }; return { ...(meta as any), escala: 1, nv: 0, ni: 0, mats: [], mallas, bin: new ArrayBuffer(0) }; }
/** El gesto propio de cada mano: cuánto dobla de más cada coyuntura (nudillo, medio y punta) de los cuatro dedos y el pulgar, cuánto abre los dedos y cómo ladea la muñeca. La 0 lleva la copa; la 1 señala, la 2 es la
 *  garra que agarra, la 3 cuelga como una araña, la 4 suplica y la 5 se está cerrando. Va encima de lo que manda aun_vivo.ts y se deshace solo cuando un ataque le pide otra cosa a la mano. */
interface Gesto { r: number; d: [number, number, number][]; a: number; m?: [number, number, number]; v?: number }
const GESTO: (Gesto | null)[] = [
  null,
  { r: 0.34, d: [[-0.22, -0.20, -0.10], [0.62, 0.62, 0.40], [0.80, 0.72, 0.45], [0.92, 0.70, 0.45], [0.30, 0.45, 0.35]], a: 0.0, m: [0.10, 0, 0.10], v: 0.05 },
  { r: 0.50, d: [[-0.42, 0.62, 0.55], [-0.50, 0.70, 0.62], [-0.44, 0.74, 0.62], [-0.34, 0.70, 0.55], [-0.30, 0.45, 0.55]], a: 0.16, m: [-0.22, 0.15, 0.12], v: 0.10 },
  { r: 0.50, d: [[0.28, 0.20, -0.30], [0.02, 0.62, -0.10], [0.34, 0.12, -0.32], [0.10, 0.52, -0.05], [-0.25, 0.30, 0.10]], a: 0.30, m: [0.42, -0.10, -0.18], v: 0.13 },
  { r: 0.30, d: [[-0.30, 0.10, 0.10], [-0.16, 0.24, 0.16], [0.02, 0.36, 0.24], [0.22, 0.46, 0.30], [-0.45, -0.10, 0.10]], a: 0.10, m: [-0.18, 0, -0.14], v: 0.06 },
  { r: 0.30, d: [[0.55, 0.62, 0.45], [0.66, 0.70, 0.50], [0.78, 0.74, 0.50], [0.86, 0.70, 0.48], [0.25, 0.55, 0.60]], a: -0.05, m: [0.12, 0.2, 0.10], v: 0.30 },
];
const T16 = new Float32Array(16 * 16);
/** m · Rx(x) · Ry(y) · Rz(z) alrededor de su propio origen (matrices de 3 x 4 por filas en `u`, desde `o`). */
function dobla(u: Float32Array, o: number, x: number, y: number, z: number) {
  for (const [an, i, j] of [[x, 1, 2], [y, 2, 0], [z, 0, 1]] as const) { if (!an) continue; const c = Math.cos(an), s = Math.sin(an); for (let r = 0; r < 3; r++) { const a = u[o + r * 4 + i]!, b = u[o + r * 4 + j]!; u[o + r * 4 + i] = a * c + b * s; u[o + r * 4 + j] = b * c - a * s; } }
}
/** La mano `i` con su gesto: `u` son los dieciséis huesos que dio aun_vivo.ts (la palma y tres por dedo), no se tocan. */
export function gestoMano(meta: MetaAun, u: Float32Array, i: number, t: number): Float32Array {
  const G = GESTO[i], H = meta.huesos.mano!, W = T16; W.set(u); if (!G) return W; const ix = (h: string) => H.indexOf(h) * 16, p = ix('palma'), m1 = ix('d1_0'), e2 = u[p + 1]! ** 2 + u[p + 5]! ** 2 + u[p + 9]! ** 2 || 1;
  // (cuánto tiene doblado el dedo del medio dice si está en reposo o haciendo otra cosa)
  const cu = (Math.acos(cl((u[p + 1]! * u[m1 + 1]! + u[p + 5]! * u[m1 + 5]! + u[p + 9]! * u[m1 + 9]!) / e2, -1, 1)) - 0.06) / 0.98, q = cl((Math.abs(cu - G.r) - 0.22) / 0.20), k = 1 - q * q * (3 - 2 * q); if (k < 0.01) return W;
  const vive = (G.v ?? 0) * Math.sin(t * (0.9 + 0.17 * i) + i * 1.9), pon = (o: number, de: number, a: number) => { /* W[o] = W[de]' · (u[de]⁻¹ · u[a]) */ const inv = 1 / e2, R = new Array<number>(12); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R[r * 4 + c] = inv * (u[de + r]! * (u[a + c]! - (c === 3 ? u[de + 3]! : 0)) + u[de + 4 + r]! * (u[a + 4 + c]! - (c === 3 ? u[de + 7]! : 0)) + u[de + 8 + r]! * (u[a + 8 + c]! - (c === 3 ? u[de + 11]! : 0))); const w = Array.from(W.subarray(de, de + 12)); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) W[o + r * 4 + c] = w[r * 4]! * R[c]! + w[r * 4 + 1]! * R[4 + c]! + w[r * 4 + 2]! * R[8 + c]! + (c === 3 ? w[r * 4 + 3]! : 0); };
  if (G.m) dobla(W, p, G.m[0] * k, G.m[1] * k, G.m[2] * k);
  for (let f = 0; f < 5; f++) { const D = G.d[f]!, h = [0, 1, 2].map((s) => ix(`d${f}_${s}`)); let de = p; h.forEach((o, s) => { pon(o, de, o); dobla(W, o, (D[s]! + vive * (s === 0 ? 0.5 : 0.8) * (1 + 0.25 * Math.sin(t * 1.3 + f))) * k, 0, s === 0 && f < 4 ? (1.5 - f) * 0.42 * G.a * k : 0); de = o; }); }
  return W;
}
/** De los dibujos de AunVivo (por malla, en puntos del juego desde el pie) a los huesos de la tarjeta (metros del mundo; el modelo nuevo mira a -y y tiene z para arriba). */
export function aHuesos(meta: MetaAun, dibs: DibV[], H: Float32Array, X: number, Y: number, k = 1 / PM, t = 0) {
  let mano = 0; for (const d of dibs) { const im = mano, b = d.malla === 'mano' ? meta.base['mano' + mano++] : meta.base[d.malla]; if (b === undefined) continue; const n = d.huesos.length / 16, u = d.malla === 'mano' && meta.base.mano5 !== undefined ? gestoMano(meta, d.huesos, im, t) : d.huesos;
    for (let i = 0; i < n; i++) { const o = (b + i) * 12, s = i * 16; for (let r = 0; r < 3; r++) { const a = u[s + r * 4]! * k, y = u[s + r * 4 + 1]! * k, z = u[s + r * 4 + 2]! * k, w = u[s + r * 4 + 3]! * k; H[o + r * 4] = a; H[o + r * 4 + 1] = -z; H[o + r * 4 + 2] = y; H[o + r * 4 + 3] = w + (r === 0 ? X : r === 1 ? Y : 0); } } }
}
/** El corazón de cristal va con el tronco: sus cuatro huesos son la pelvis, el abdomen, el pecho y el cuello. */
export function huesosNucleo(meta: MetaAun, A: AunVivo, H: Float32Array, X: number, Y: number, k = 1 / PM) { const b = meta.base.nucleo!, L = A.tronco(); for (let i = 0; i < 4; i++) { const u = L[i]!, o = (b + i) * 12; for (let r = 0; r < 3; r++) { H[o + r * 4] = u[r * 4]! * k; H[o + r * 4 + 1] = -u[r * 4 + 2]! * k; H[o + r * 4 + 2] = u[r * 4 + 1]! * k; H[o + r * 4 + 3] = u[r * 4 + 3]! * k + (r === 0 ? X : r === 1 ? Y : 0); } }
  // (la cáscara del cuello salta menos que las demás: con cada golpe se le metía en la cabeza y quedaba un cuello entero de cristal. Hecho pedazos vuela como todas)
  const i = meta.huesos.cuerpo!.indexOf('cuello'), C = meta.cen[i], f = 0.74 * A.entero ** 4; if (C && f > 0.01) { const o = (meta.base.cuerpo! + i) * 12, n = (b + 3) * 12, P = [C[0], -C[2], C[1], 1]; for (let r = 0; r < 3; r++) { let d = 0; for (let j = 0; j < 4; j++) d += (H[n + r * 4 + j]! - H[o + r * 4 + j]!) * P[j]!; H[o + r * 4 + 3]! += d * f; } } }

/** La luz del dios donde está (X, Y en metros): la de su corona, la violeta de la boca y del pecho, y lo que se le escapa. */
export function ambienteAun(V: AunVivo | undefined, X: number, Y: number) {
  const fu = cl(V?.arde ?? 0.5, 0, 1.6), tin = (c: number[], k: number) => c.map((x) => x * k) as [number, number, number], s = V?.sitio ?? {}, w = (q: number[] | undefined, z: number): [number, number, number] => q ? [q[0]! / PM + X, q[1]! / PM + Y, q[2]! / PM] : [X, Y, z], cab = w(s.cabeza, 4.6), cor = w(s.corona, 4.6), boca = w(s.boca, 3.4), q = V ? V.entero : 1;
  const ab: Ambiente = { ld: [-0.13, 0.55, 0.82], lc: tin([0.92, 0.95, 1.05], 0.72 + 0.28 * q), rd: [0.10, -0.95, 0.28], rc: tin([6.0, 3.8, 1.40], 0.16 + 0.84 * q), cielo: [0.038, 0.042, 0.058], piso: [0.060, 0.056, 0.064], recorte: 0.55, expo: 1.0, puntos: [{ p: cor, r: 3.0, c: tin([1.0, 0.60, 0.20], (0.10 + 0.24 * fu) * q), o: 0.7 }, { p: [X + 1.9, Y + 4.9, 1.6], r: 9.0, c: tin([7.0, 7.1, 7.7], q), o: 0.45 }] }; // (27 dic 2026, segunda escultura) la fría de un lado y poca, la gloria de oro del otro quemándole el canto, y en el medio sombra: así el músculo se lee a 150 puntos y sobre el piso de oro no sale lavado. Hecho pedazos la gloria se le apaga (echados en el piso, los trozos se quemaban) y vuelve con él cuando se arma
  const familias: Familia[] = [{ vida: [0.9, 2.2], sube: 0.55, abre: 0.40, revuelve: 1.2, tam: 0.8, estira: 0.22, luz: 1.3, k: (0.30 + 0.70 * fu) * q, envion: 0.35, calor: 1.0, color: [1.0, 0.62, 0.22] }, { vida: [0.7, 1.7], sube: 0.40, abre: 0.55, revuelve: 1.6, tam: 0.8, estira: 0.22, luz: 1.3, k: (0.22 + 0.6 * fu) * q, envion: 0.4, calor: 1.0, color: [0.52, 0.18, 1.0] }];
  const halos: Halo[] = [{ p: cor, c: [1.0, 0.62, 0.24], k: (0.04 + 0.09 * fu) * q, r: 2.4 }]; // (la boca, sin luz en el aire: adentro es negra)
  return { ab, familias, halos, canto: [0.96, 0.88, 0.74, 0.55 * q] as [number, number, number, number], furia: cl(fu * 0.75) * q, calor: cl(0.3 + fu * 0.6) * q, fu, q, cab, cor, boca };
}
/** El fuego vivo: el que le sale de los muñones y vuela hasta la mano que era suya, y las lenguas de las grietas anchas (violetas) y de los arcos de la corona (oro). */
export function fuegosAun(meta: MetaAun, V: AunVivo, X: number, Y: number, t: number, brazo = V.brazo, lejos = false): Llama[] {
  const fu = cl(V.arde, 0, 1.6) * V.entero, L: Llama[] = []; if (fu < 0.06) return L; const m = (p: number[]): [number, number, number] => [p[0]! / PM + X, p[1]! / PM + Y, p[2]! / PM], VIO: [number, number, number] = [0.42, 0.12, 1.0], hs = (i: number) => { const h = Math.sin(i * 127.1) * 43758.5; return h - Math.floor(h); };
  if (brazo > 0.05) V.hilos().forEach(([a, d, h], k) => { const l = Math.hypot(h[0] - a[0], h[1] - a[1], h[2] - a[2]); if (l > 150) return; const g = Math.min(26, l * 0.45), n = lejos ? Math.max(8, Math.min(20, Math.round(l * 0.32))) : Math.max(5, Math.min(15, Math.round(l * 0.2))); for (let i = 0; i < n; i++) { const v = (i + 0.5) / n, w0 = (1 - v) ** 3, w1 = 3 * v * (1 - v) ** 2, w2 = 3 * v * v * (1 - v), w3 = v ** 3, o = 3.2 * Math.sin(t * 5.2 + i * 0.9 + k * 2) * Math.sin(v * Math.PI), P = [0, 1, 2].map((j) => w0 * a[j]! + w1 * (a[j]! + d[j]! * g) + w2 * (h[j]! + (j === 2 ? 5 * Math.sin(t * 2.3) : 0)) + w3 * h[j]! + (j < 2 ? o : 0)), z = 0.55 + 0.45 * Math.sin(t * (6 + (i % 4)) + i * 1.9); const c = m(P); c[2] -= 0.05; L.push({ p: c, a: (0.13 - 0.05 * v) * (0.8 + 0.4 * z), h: (0.36 + 0.24 * z) * (1 - 0.35 * v) * (0.6 + 0.5 * fu), s: hs(i + k * 31), lx: 0, lz: 0, luz: (0.55 + 0.45 * z) * Math.min(1, fu * 1.3) * brazo * (lejos ? 0.62 : 1), ...(i % 3 === 2 ? { color: VIO } : {}) }); } });
  const F = ((meta.focos?.cuerpo ?? []) as number[][]).filter((q) => !lejos || q[6]! > 8), u = V.huesosDe('cuerpo'), paso = Math.max(1, Math.floor(F.length / (lejos ? 9 : 26))); if (u) for (let i = 0; i < F.length; i += paso) { const q = F[i]!, h = q[6]! * 16, P = [0, 1, 2].map((r) => u[h + r * 4]! * q[0]! + u[h + r * 4 + 1]! * q[1]! + u[h + r * 4 + 2]! * q[2]! + u[h + r * 4 + 3]!), z = 0.5 + 0.5 * Math.sin(t * (4 + (i % 5) * 0.8) + i * 2.3); if (z < 0.18) continue; L.push({ p: m(P), a: (0.055 + 0.03 * z) * (lejos ? 1.3 : 1), h: (0.12 + 0.26 * z) * (0.45 + 0.7 * fu) * (lejos ? 1.5 : 1), s: hs(i), lx: 0, lz: 0, luz: z * Math.min(1, fu) * (lejos ? 0.24 : 0.75), ...(i % 4 === 3 ? {} : { color: VIO }) }); }
  return L;
}
/** De dónde salen las brasas (el orden que pide la tarjeta: lugar y hueso, azar, familia, azar, orden). */
export function semillasAun(meta: MetaAun, n: number): Float32Array { const F = (meta.focos?.cuerpo ?? []) as number[][], C = (meta.focos?.corona ?? []) as number[][], D = new Float32Array(n * 8); for (let i = 0; i < n; i++) { const cor = i % 3 === 0 && C.length > 0, q = cor ? C[(i * 7) % C.length]! : F[(i * 13) % Math.max(1, F.length)] ?? [0, 1.2, 0, 0, 0, 0, 0], h = cor ? meta.base.corona! + q[3]! : meta.base.cuerpo! + q[6]!; D.set([q[0]!, -q[2]!, q[1]!, h, Math.random(), cor ? 0 : i % 2, Math.random(), i / n], i * 8); } return D; }

/** El dios entero para una película o el laboratorio: lo mismo que en la pelea, con la entrada de los demás jefes. */
export class Viva {
  readonly k = 2.357; c: { H: Float32Array; A: Float32Array; ix: Record<string, number>; nc: number }; readonly V: AunVivo; readonly meta: MetaAun; private n: number; private primero = true;
  /** Para la película: hecho pedazos sin despertar, cuánto bebe, si ya no tiene la corona. */ extra: Partial<Parameters<AunVivo['paso']>[0]> = {};
  /** Para la película: hace cuánto se le soltaron las manos (y la copa) y cuántos metros se hundió. */ caen = -1; baja = 0; /** Hacia dónde sale despedida cada mano (metros de más hasta que cae). */ tira: Record<number, [number, number]> = {}; /** Dónde pega en el piso cada una (las seis y la copa) y hace cuánto (negativo: todavía viene). */ readonly choques: { p: [number, number, number]; r: number }[] = []; private m0: Float32Array | null = null;
  /** Las seis manos de oro y la copa caen cada una por su cuenta: dan la vuelta hasta quedar de palma o de dorso, golpean, rebotan una vez y ahí quedan. */
  private suelta(H: Float32Array) {
    if (this.caen < 0) { this.m0 = null; this.choques.length = 0; return; } this.m0 ??= H.slice(); const M = this.m0, h1 = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); }, G9 = 8.4;
    for (let i = 0; i < 7; i++) { const b = i < 6 ? this.meta.base['mano' + i]! : this.meta.base.copa!, n = i < 6 ? 16 : 2, o = b * 12, s = Math.max(0, this.caen - 0.06 - 0.13 * ((i * 3) % 7) - 0.05 * h1(i)), P = [M[o + 3]!, M[o + 7]!, M[o + 11]!], pi = i < 6 ? 0.07 : 0.09, tf = Math.sqrt((2 * Math.max(0.05, P[2]! - pi)) / G9), r = Math.max(0, s - tf), vb = G9 * tf * 0.24, z = s < tf ? P[2]! - 0.5 * G9 * s * s : pi + Math.max(0, vb * r - 0.5 * G9 * r * r), u = Math.min(1, s / tf), a = h1(i + 9) * 6.283, d = 0.30 * Math.min(s, tf) + 0.16 * (1 - Math.exp(-r * 4)), ti = this.tira[i], k0 = ti ? u + 0.10 * (1 - Math.exp(-r * 5)) : 0, Q = [P[0]! + Math.cos(a) * d + (ti ? ti[0] * k0 : 0), P[1]! + Math.sin(a) * d + (ti ? ti[1] * k0 : 0), z]; this.choques[i] = { p: [P[0]! + Math.cos(a) * 0.3 * tf + (ti ? ti[0] : 0), P[1]! + Math.sin(a) * 0.3 * tf + (ti ? ti[1] : 0), 0.05], r: s - tf };
      // (la palma mira a -y en su marco: gira por el camino corto hasta que mira al piso o al cielo; la copa, hasta quedar echada)
      const l = Math.hypot(M[o + 1]!, M[o + 5]!, M[o + 9]!) || 1, N = i < 6 ? [-M[o + 1]! / l, -M[o + 5]! / l, -M[o + 9]! / l] : (() => { const q = Math.hypot(M[o + 2]!, M[o + 6]!, M[o + 10]!) || 1; return [M[o + 2]! / q, M[o + 6]! / q, M[o + 10]! / q]; })(), W = i < 6 ? [0, 0, i % 3 === 1 ? 1 : -1] : [Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.14]; let E = [N[1]! * W[2]! - N[2]! * W[1]!, N[2]! * W[0]! - N[0]! * W[2]!, N[0]! * W[1]! - N[1]! * W[0]!]; const el = Math.hypot(E[0]!, E[1]!, E[2]!); E = el < 1e-4 ? [1, 0, 0] : [E[0]! / el, E[1]! / el, E[2]! / el];
      const an = Math.acos(cl(N[0]! * W[0]! + N[1]! * W[1]! + N[2]! * W[2]!, -1, 1)) * u ** 1.3 + (i < 6 ? 0.16 : 0.5) * Math.sin(Math.min(1, r * 3.2) * 3.1416) * (h1(i + 3) - 0.5), c = Math.cos(an), q = Math.sin(an), k = 1 - c, x = E[0]!, y = E[1]!, w = E[2]!, R = [c + x * x * k, x * y * k - w * q, x * w * k + y * q, y * x * k + w * q, c + y * y * k, y * w * k - x * q, w * x * k - y * q, w * y * k + x * q, c + w * w * k];
      for (let j = 0; j < n; j++) { const e = (b + j) * 12; for (let f = 0; f < 4; f++) { const v = [M[e + f]! - (f === 3 ? P[0]! : 0), M[e + 4 + f]! - (f === 3 ? P[1]! : 0), M[e + 8 + f]! - (f === 3 ? P[2]! : 0)]; for (let g = 0; g < 3; g++) H[e + g * 4 + f] = R[g * 3]! * v[0]! + R[g * 3 + 1]! * v[1]! + R[g * 3 + 2]! * v[2]! + (f === 3 ? Q[g]! : 0); } } }
  }
  constructor(m: ModeloF) { this.meta = metaAun(m); this.V = new AunVivo(modeloDe(this.meta), true); this.n = m.cab.huesos.length; this.c = { H: new Float32Array(this.n * 12), A: new Float32Array(this.n * 12), ix: {}, nc: this.n }; m.cab.huesos.forEach((q, i) => { this.c.ix[q.n] = i; }); }
  reiniciar() { this.primero = true; this.V.reiniciar(); }
  semillas(n: number) { return semillasAun(this.meta, n); }
  paso(e: Entrada): Salida {
    const V = this.V, a = e.at && e.at.fase !== 'ir' ? { id: e.at.id, fase: e.at.fase, t: e.at.t, dur: e.at.dur } : null; this.c.A.set(this.c.H);
    V.paso({ t: e.t, dt: e.dt, x: e.x / AM, y: e.y / AM, g: e.g, acc: e.acc, u: e.u, ta: e.ta, fase: e.fase, vida: e.vida, copa: 0.45, saciado: 0, at: a, trans: e.trans > 0 ? 1 - e.trans : 0, vul: e.vul, rodillas: e.rodillas, golpe: e.golpe, muerto: e.muerto, tm: e.tm, durM: 1.3, ...(e.hx === null ? {} : { hx: e.hx / AM, hy: e.hy! / AM }), ...this.extra });
    aHuesos(this.meta, V.dibs, this.c.H, e.x, e.y, 1 / PM, e.t); huesosNucleo(this.meta, V, this.c.H, e.x, e.y); if (this.baja) for (let i = 0; i < this.n; i++) this.c.H[i * 12 + 11]! -= this.baja; this.suelta(this.c.H); if (this.primero) { this.c.A.set(this.c.H); this.primero = false; }
    const a3 = ambienteAun(V, e.x, e.y), fu = a3.fu, q = a3.q, { cor, boca, cab } = a3;
    return { ab: a3.ab, familias: a3.familias, llamas: fuegosAun(this.meta, V, e.x, e.y, e.t, V.brazo * (this.caen < 0 ? 1 : Math.max(0, 1 - this.caen / 0.4))), halos: a3.halos, furia: a3.furia, calor: a3.calor, deshace: 0, centro: [e.x, e.y, 2.7], radio: 3.9, cima: V.cima / 1.2247449 / PM, sitio: { cabeza: cab, corona: cor, boca }, luces: [{ p: cor, r: 210, c: [255, 190, 96], k: (0.45 + 0.35 * fu) * q }, { p: boca, r: 120, c: [150, 80, 255], k: (0.25 + 0.3 * fu) * q }] };
  }
}
