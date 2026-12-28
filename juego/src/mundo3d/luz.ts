// La luz del mundo en 3D. Todo se pinta chico (puntos del dibujo) en láminas y la luz se calcula por punto: la luna y el rayo con sombra de verdad, cada fuego con la suya, oclusión, lluvia que brilla, agua que refleja, aire con cuerpo,
// contorno, resplandor, y al final pocos colores con trama clavada al mundo (no a la pantalla: al caminar la trama no hierve).
import * as T from 'three';
import { RUIDO_GLSL } from './materia';

export interface Luz { x: number; y: number; z: number; /** alcance en celdas */ r: number; /** color lineal por su fuerza */ c: [number, number, number]; /** 0 no tira sombra; más, prioridad */ sombra?: number; /** cuánto baila (las sombras se mueven con la llama) */ baile?: number; id?: number }
export interface Lanza { o: T.Object3D; m: T.Material | T.Material[]; s: T.Material; /** la malla de siempre y la liviana (para las sombras) */ g?: T.BufferGeometry; gs?: T.BufferGeometry; /** dónde está de verdad (los cuerpos con huesos): se descarta con esto */ esf?: T.Sphere }
export const calidad = { luces: 24, conSombra: 4, sombraLuna: 2048, sombraLuz: 512, aire: 12, movil: false };

const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const V_PLENO = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const pase = (frag: string, uniforms: any, defines: any = {}, extra: Partial<T.ShaderMaterialParameters> = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_PLENO, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, ...extra });
const CAB = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow; in vec2 vUv;`;
const BAYER = /* glsl */ `
const float B4[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
uniform vec2 uPix; /* corrimiento de la cámara en puntos enteros: la trama queda clavada al mundo */
float trama(vec2 f) { ivec2 q = ivec2(floor(f + uPix)) & 3; return (B4[q.y * 4 + q.x] + .5) / 16.; }`;

const F_LUZ = /* glsl */ `${CAB}
layout(location = 0) out vec4 o;
uniform sampler2D uG0, uG1, uG2, uD; uniform mat4 uInv, uVP; uniform vec4 uCam; /* hacia la cámara (orto) o su lugar; w 1 = perspectiva */ uniform vec2 uTam;
uniform vec3 uLunaD, uLunaC, uRayoD, uRayoC, uCielo, uSuelo, uRelleno; uniform mat4 uLunaM, uRayoM; uniform sampler2DShadow uLunaS, uRayoS; uniform float uT, uRayoOn, uLejos;
uniform int uNL; uniform vec4 uLp[NL], uLc[NL]; uniform sampler2DShadow uAtl; uniform vec4 uAt; /* cara en puntos, 1/ancho, 1/alto, cerca */ uniform vec4 uNiebla; /* densidad, alto, ruido, cuánto toma de la luna */ uniform vec3 uNieblaC; uniform vec3 uHeroe; uniform float uAireK; uniform int uVer; /* laboratorio: ver una lámina sola */
${RUIDO_GLSL}
${BAYER}
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
vec3 lugar(vec2 uv, float d) { vec4 q = uInv * vec4(vec3(uv, d) * 2. - 1., 1.); return q.xyz / q.w; }
float solDe(sampler2DShadow s, mat4 m, vec3 p, vec3 n, vec3 L) { vec4 q = m * vec4(p + n * .07 + L * .03, 1.); vec3 c = q.xyz * .5 + .5; if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.; return texture(s, vec3(c.xy, c.z - .0004)); }
/* la sombra de un fuego: la cara del cubo hacia donde queda el punto, en su lugar del atlas */
float luzDe(int k, vec3 v, vec3 n) { vec3 a = abs(v); vec2 c; float e; int f; if (a.x >= a.y && a.x >= a.z) { f = v.x > 0. ? 0 : 1; e = a.x; c = vec2(v.x > 0. ? v.z : -v.z, v.y); } else if (a.z >= a.y) { f = v.z > 0. ? 2 : 3; e = a.z; c = vec2(v.z > 0. ? -v.x : v.x, v.y); } else { if (v.y > 0.) return 1.; f = 4; e = a.y; c = vec2(v.x, -v.z); }
  float z0 = uAt.w, z1 = uLp[k].w; vec2 q = c / e * .5 + .5; q = clamp(q, 1.5 / uAt.x, 1. - 1.5 / uAt.x); float ndc = (z1 + z0) / (z1 - z0) - (2. * z1 * z0) / ((z1 - z0) * e); int s = int(uLc[k].w + .5); vec2 uv = (vec2(float(f), float(s)) + q) * uAt.x * uAt.yz; return texture(uAtl, vec3(uv, ndc * .5 + .5 - .0009 - .0012 / max(e, .4))); }
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; return a2 / (3.14159 * d * d + 1e-5); }
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0);
  vec3 P = lugar(vUv, d), V = uCam.w > .5 ? normalize(uCam.xyz - P) : uCam.xyz; float tr = trama(gl_FragCoord.xy);
  vec3 col = vec3(0.); float tipo = C.a * 255.;
  if (d < 1.) {
    vec3 n = normalize(B.xyz * 2. - 1.), alb = lin(A.rgb); if (tipo > 150.) alb = alb / (1. + max(alb.r, max(alb.g, alb.b)) * .75); /* (los cuerpos claros no se queman al lado de un fuego) */ float asp = clamp(A.a, .06, 1.), metal = C.r, pasa = C.g, ao = B.a; float al = asp * asp;
    /* oclusión del aire: ocho puntos en la media esfera, girados por trama */
    { float oc = 0.; float g = tr * 6.2831; vec3 t = normalize(abs(n.y) < .9 ? cross(vec3(0., 1., 0.), n) : cross(vec3(1., 0., 0.), n)), b = cross(n, t);
      for (int i = 0; i < 8; i++) { float fi = float(i), r = (fi + .6) / 8., an = g + fi * 2.399; float h = sqrt(1. - r * .85); vec3 s = (t * cos(an) + b * sin(an)) * sqrt(r * .85) + n * h; float R = mix(.35, 1.55, fract(fi * .618 + tr)); vec4 q = uVP * vec4(P + n * .05 + s * R, 1.); vec3 u = q.xyz / q.w * .5 + .5; float z = texture(uD, u.xy).r; float dz = (u.z - z) * uLejos; oc += step(.04, dz) * (1. - smoothstep(.8, 3.2, dz)); }
      ao *= 1. - oc / 8. * .85; }
    vec3 f0 = mix(vec3(.035), alb, metal), dif = alb * (1. - metal);
    vec3 E = mix(uSuelo, uCielo, n.y * .5 + .5) * ao; vec3 S = vec3(0.); { float k = dot(n, vec3(.62, .3, .725)) * .5 + .5; E += uRelleno * k * k * ao; } /* el relleno: lo que mira hacia uno nunca queda negro, como en una noche de cine */
    /* la luna */
    { float nl = dot(n, uLunaD), s = nl > -.4 ? solDe(uLunaS, uLunaM, P, n, uLunaD) : 0.; float k = max(nl, 0.) + pasa * max(-nl * .5 + .15, 0.); E += uLunaC * k * s * mix(1., ao, .35); vec3 H = normalize(uLunaD + V); S += uLunaC * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .012)) * .25, 5.) * (f0 + (1. - f0) * pow(1. - max(dot(V, H), 0.), 5.)); }
    /* el relámpago */
    if (uRayoOn > .5) { float nl = dot(n, uRayoD), s = nl > -.4 ? solDe(uRayoS, uRayoM, P, n, uRayoD) : 0.; float k = max(nl, 0.) + pasa * max(-nl * .5 + .15, 0.); E += uRayoC * (k * s + .07 * ao); vec3 H = normalize(uRayoD + V); S += uRayoC * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .02)) * .25, 3.) * f0; }
    for (int i = 0; i < NL; i++) { if (i >= uNL) break; vec3 v = uLp[i].xyz - P; float q = length(v), R = uLp[i].w; if (q > R) continue; vec3 L = v / max(q, 1e-3); float nl = dot(n, L); float cae = 1. - q / R; cae = cae * cae * (3. - 2. * cae) / (1. + q * q * .045); float k = max(nl, 0.) * .85 + .15 * max(nl * .5 + .5, 0.) * ao + pasa * max(-nl * .6 + .1, 0.); if (cae * k <= 0.) continue; float s = uLc[i].w >= 0. ? luzDe(i, P + n * .06 - uLp[i].xyz, n) : 1.; vec3 c = uLc[i].rgb * cae; E += c * k * s * mix(1., ao, .5); vec3 H = normalize(L + V); S += c * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .015)) * .25, 6.) * (f0 + (1. - f0) * pow(1. - max(dot(V, H), 0.), 5.)); }
    col = dif * E + S * (1. + metal); col += alb * C.b * 7.;
    /* el filo de la noche en los cuerpos: se despegan del fondo */
    if (tipo > 150.) { float f = pow(1. - max(dot(n, V), 0.), 2.6) * smoothstep(-.35, .5, dot(n, normalize(uLunaD + vec3(0., .4, 0.)))); col += (uLunaC * .13 + uCielo * .3) * f * (alb * .7 + .07); }
  }
  if (uVer > 0) { vec3 n = normalize(B.xyz * 2. - 1.); if (uVer == 1) col = lin(A.rgb); if (uVer == 2) col = lin(n * .5 + .5); if (uVer == 3) col = vec3(solDe(uLunaS, uLunaM, P, n, uLunaD)) * .5; if (uVer == 4) col = vec3(B.a) * .5; if (uVer == 5) col = vec3(A.a) * .5; if (uVer == 6) col = vec3(tipo / 255.); if (uVer == 7) col = vec3(fract(P.xz * .1), fract(P.y * .25)); if (uVer == 8 && uNL > 0) col = vec3(luzDe(0, P + n * .06 - uLp[0].xyz, n)) * .5; o = vec4(d < 1. ? col : vec3(.1, 0., .1), 1.); return; }
  /* el aire: la niebla baja tiene cuerpo, la luna y los fuegos se ven en ella */
  { float t1 = 26., pasos = float(AIRE); vec3 ini = P + V * t1; if (d >= 1.) ini = P; vec3 paso = -V * t1 / pasos; vec3 q = ini + paso * tr; float tau = 0.; vec3 lz = vec3(0.);
    for (int i = 0; i < AIRE; i++) { float h = max(q.y, 0.); float den = uNiebla.x * exp(-h / uNiebla.y); if (den > .0006) { den *= mix(1., .25 + 1.6 * rn3(q * vec3(.16, .34, .16) + vec3(uT * .16, -uT * .02, uT * .07)), uNiebla.z); float s = solDe(uLunaS, uLunaM, q, vec3(0.), uLunaD); vec3 en = uNieblaC + uLunaC * s * uNiebla.w + uRayoC * uRayoOn * .22 * solDe(uRayoS, uRayoM, q, vec3(0.), uRayoD); for (int k = 0; k < NLA; k++) { if (k >= uNL) break; vec3 v = q - uLp[k].xyz; float e = length(v), R = uLp[k].w * .8; if (e < R) { float c = 1. - e / R; en += uLc[k].rgb * c * c * .34 / (1. + e * e * .05) * (uLc[k].w >= 0. ? luzDe(k, v, vec3(0.)) : 1.); } } float l = length(paso); float a = exp(-tau); lz += en * den * l * a; tau += den * l; } q += paso; }
    float a = exp(-tau); col = col * a + lz * uAireK; }
  if (d >= 1. && uCam.w < .5) { vec2 q = P.xz * .035 + vec2(uT * .02, -uT * .013); float n = fb(q) * .65 + fb(q * 2.6 + 3.) * .35; col = mix(uNieblaC * .25, uNieblaC * 1.1 + uLunaC * .05, smoothstep(.38, .75, n)) + uRayoC * uRayoOn * .1 * n; }
  o = vec4(col, 1.);
}`;

const F_AGUA = /* glsl */ `${CAB}
layout(location = 0) out vec4 o; uniform sampler2D uH, uG0, uG1, uG2, uD; uniform mat4 uInv, uVP; uniform vec4 uCam; uniform vec2 uTam; uniform vec3 uCielo, uRayoC, uLunaC, uLunaD; uniform float uT, uLejos, uLluvia, uRayoOn;
${RUIDO_GLSL}
float zde(ivec2 p) { return texelFetch(uD, clamp(p, ivec2(0), ivec2(uTam) - 1), 0).r * uLejos; }
vec3 lugar(vec2 uv, float d) { vec4 q = uInv * vec4(vec3(uv, d) * 2. - 1., 1.); return q.xyz / q.w; }
uniform vec3 uHeroe;
/* el cielo de tormenta que se ve en el agua: nubes que corren, con el claro de la luna */
vec3 cieloEn(vec3 P, vec3 R) { vec2 q = (P.xz + R.xz / max(R.y, .12) * 34.) * .021 + vec2(uT * .012, uT * .007); float n = fb(q), m = fb(q * 2.7 + 5.); float claro = smoothstep(.44, .7, n * .75 + m * .3); return mix(uCielo * .3, uCielo * .85 + uLunaC * .16, claro) + uRayoC * uRayoOn * (.12 + claro * .3); }
/* las gotas de la lluvia: anillos que nacen y crecen en cada celda */
vec2 gotas(vec2 p, float t) { vec2 s = vec2(0.); for (int k = 0; k < 3; k++) { float e = 1.3 + float(k) * .55; vec2 q = p * e + float(k) * 17.3, i = floor(q), f = fract(q) - .5; float h = h12(i + float(k) * 3.1), c = fract(t * (.7 + h * .5) + h * 7.); vec2 o2 = (vec2(h12(i + 5.), h12(i + 9.)) - .5) * .5; vec2 v = f - o2; float r = length(v), w = r - c * .46; s += v / max(r, .01) * exp(-w * w * 900.) * (1. - c) * step(h, uLluvia); } return s; }
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy); vec4 h = texelFetch(uH, px, 0); vec4 C = texelFetch(uG2, px, 0); float d = texelFetch(uD, px, 0).r; vec3 col = h.rgb; float tipo = C.a * 255.;
  if (d < 1. && tipo > 110. && tipo < 130.) {
    vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0); vec3 P = lugar(vUv, d), V = uCam.w > .5 ? normalize(uCam.xyz - P) : uCam.xyz; float hielo = C.r; /* (en el agua el metal dice cuánto está helada) */ float corre = C.g;
    vec2 g = gotas(P.xz, uT) * (1. - hielo); vec2 o2 = vec2(rn(P.xz * 1.6 + vec2(uT * .5, -uT * .8) * (.4 + corre * 2.)), rn(P.zx * 1.7 + vec2(-uT * .6, uT * .4) * (.4 + corre * 2.))) - .5; vec3 n = normalize(vec3(0., 1., 0.) + vec3(g.x, 0., g.y) * .35 + vec3(o2.x, 0., o2.y) * mix(.1, .02, hielo) * (1. + corre * 1.6));
    vec3 R = reflect(-V, n); if (R.y < .05) R.y = .05; R = normalize(R); vec3 ref = cieloEn(P, R); { float ml = max(dot(R, uLunaD), 0.); ref += uLunaC * (pow(ml, 90.) * 9. + pow(ml, 12.) * .35); } float hit = 0.;
    float paso = .28, t = .15; for (int i = 0; i < 30; i++) { t += paso; paso *= 1.09; vec4 q = uVP * vec4(P + R * t, 1.); vec3 u = q.xyz / q.w * .5 + .5; if (u.x < 0. || u.x > 1. || u.y > 1. || u.y < 0.) break; ivec2 k = ivec2(u.xy * uTam); float z = texelFetch(uD, k, 0).r, dz = (u.z - z) * uLejos; float tp = texelFetch(uG2, k, 0).a * 255.; if (dz > .02 && dz < 2.6 + paso && !(tp > 110. && tp < 130.)) { ref = texelFetch(uH, k, 0).rgb; hit = 1.; break; } }
    float F = .16 + .84 * pow(1. - max(dot(n, V), 0.), 4.); F = mix(F * 1.25, .42, hielo * .6); vec3 hondo = col; col = mix(hondo, ref, clamp(F + .18, 0., .92)); col += (uCielo + uRayoC * uRayoOn * .4) * min(length(g), 1.) * .5;
  }
  ivec2 p = px; float z = zde(p);
  /* el contorno: donde algo más cercano termina, su borde se oscurece; donde un canto sale hacia uno, se aclara */
  { ivec2 L[4] = ivec2[4](ivec2(-1, 0), ivec2(1, 0), ivec2(0, 1), ivec2(0, -1)); float zi = zde(p + L[0]), zd = zde(p + L[1]), za = zde(p + L[2]), zb = zde(p + L[3]); float zs[4] = float[4](zi, zd, za, zb); float bor = 0.;
    /* (el filo cae en el punto de atrás: los brazos y los dedos conservan todos los suyos) */
    for (int i = 0; i < 4; i++) { float dz = z - zs[i]; if (dz < .3) continue; float tp = texelFetch(uG2, clamp(p + L[i], ivec2(0), ivec2(uTam) - 1), 0).a * 255.; float corte = tp > 150. ? .32 : tp > 70. && tp < 130. ? 90. : .8; bor = max(bor, smoothstep(corte, corte * 1.8, dz) * (tp > 150. ? .78 : .5)); }
    vec3 n = texelFetch(uG1, p, 0).xyz * 2. - 1., na = texelFetch(uG1, clamp(p + ivec2(0, 1), ivec2(0), ivec2(uTam) - 1), 0).xyz * 2. - 1., nd = texelFetch(uG1, clamp(p + ivec2(1, 0), ivec2(0), ivec2(uTam) - 1), 0).xyz * 2. - 1.; float canto = 0.; if (tipo < 30. || tipo > 150.) { canto = max(1. - dot(n, na), 1. - dot(n, nd)); canto = smoothstep(.35, .9, canto) * step(abs(za - z) + abs(zd - z), .5); }
    col *= 1. - bor; col *= 1. + canto * .3 * (1. - bor); }
  o = vec4(col, 1.);
}`;

const F_BAJA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uH; uniform vec2 uP; uniform float uCorte; void main() { vec3 s = vec3(0.); for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) { vec3 c = texture(uH, vUv + (vec2(float(x), float(y)) - .5) * uP * 2.).rgb; float l = max(c.r, max(c.g, c.b)); s += min(c, vec3(9.)) * smoothstep(uCorte, uCorte * 2.2 + .001, l + .001); } o = vec4(s * .25, 1.); }`;
const F_SUBE = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uH, uM; uniform vec2 uP; uniform float uK; void main() { vec3 s = texture(uH, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 e = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.); s += texture(uH, vUv + e * uP).rgb * 1.; s += texture(uH, vUv + vec2(e.x * (i % 2 == 0 ? 1.4 : 0.), e.y * (i % 2 == 0 ? 0. : 1.4)) * uP).rgb * 2.; } o = vec4(s / 16. * uK + texture(uM, vUv).rgb, 1.); }`;

const F_FIN = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uH, uB, uD, uG1, uG2; uniform vec2 uTam; uniform float uLejos, uExp, uTono, uNegro, uVin, uT, uSat; uniform vec3 uSomb, uAltas; uniform vec4 uFundido; uniform float uTramaK; uniform vec4 uOnda[4]; /* punto, radio y fuerza: el aire que empuja una explosión */
${BAYER}
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); { vec2 co = vec2(0.); for (int i = 0; i < 4; i++) { if (uOnda[i].w <= 0.) continue; vec2 v = gl_FragCoord.xy - uOnda[i].xy; float r = length(v * vec2(1., 1.35)), q = (r - uOnda[i].z) / (7. + uOnda[i].z * .1); co -= v / max(r, 1.) * uOnda[i].w * exp(-q * q); } p = clamp(p + ivec2(floor(co + .5)), ivec2(0), ivec2(uTam) - 1); } vec3 c = texelFetch(uH, p, 0).rgb;
  c += texture(uB, vUv).rgb;
  c *= uExp; c = aces(c); c = pow(c, vec3(1. / 2.2));
  float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, uSat); c += uSomb * (1. - smoothstep(0., .45, l)) + uAltas * smoothstep(.35, .95, l); c = mix(c, c * c * (3. - 2. * c), uTono); c = max(c - uNegro, 0.) / (1. - uNegro);
  vec2 v = (vUv - .5) * vec2(1.05, 1.15); c *= 1. - uVin * smoothstep(.18, .75, dot(v, v) * 1.7);
  c = mix(c, uFundido.rgb, uFundido.a);
  /* pocos colores: el valor en escalones con trama fina, el color un poco más suelto */
  if (uTramaK > 0.) { float t = trama(gl_FragCoord.xy) - .5; float L = max(max(c.r, c.g), c.b); float n = 26.; float q = floor(L * n + t * uTramaK + .5) / n; c *= L > .001 ? q / L : 0.; c = floor(c * 48. + t * .55 * uTramaK + .5) / 48.; }
  o = vec4(clamp(c, 0., 1.), 1.);
}`;

export interface Ambiente { lunaD: T.Vector3; lunaC: T.Color; cielo: T.Color; suelo: T.Color; relleno: T.Color; niebla: { den: number; alto: number; ruido: number; luna: number; c: T.Color }; rayoD: T.Vector3; rayoC: T.Color; rayo: number; exp: number; sat: number; tono: number; negro: number; vin: number; somb: T.Color; altas: T.Color; corte: number; brillo: number; lluvia: number; fundido: T.Vector4; trama: number; aire: number }
export const ambienteBase = (): Ambiente => ({ lunaD: new T.Vector3(-0.56, 0.74, 0.5).normalize(), lunaC: new T.Color(0.98, 1.3, 1.72), cielo: new T.Color(0.2, 0.265, 0.345), suelo: new T.Color(0.075, 0.075, 0.08), relleno: new T.Color(0.3, 0.37, 0.46), niebla: { den: 0.03, alto: 2.4, ruido: 0.85, luna: 0.16, c: new T.Color(0.05, 0.075, 0.095) }, rayoD: new T.Vector3(0.7, 0.62, -0.35).normalize(), rayoC: new T.Color(2.7, 3.2, 4.3), rayo: 0, exp: 1.38, sat: 1.06, tono: 0.35, negro: 0.012, vin: 0.55, somb: new T.Color(-0.004, 0.004, 0.014), altas: new T.Color(0.018, 0.008, -0.012), corte: 0.9, brillo: 0.75, lluvia: 0.8, fundido: new T.Vector4(0, 0, 0, 0), trama: 1, aire: 1 });

/** El que pinta: recibe la escena, la cámara y las luces y deja el cuadro en su lienzo. */
export class Pintor {
  r: T.WebGLRenderer; w = 0; h = 0; amb = ambienteBase(); lanzan: Lanza[] = []; humo = new T.Scene(); /* lo que va después de la luz (llamas, chispas, lluvia) */ vp = new T.Matrix4(); inv = new T.Matrix4(); cuenta = { tris: 0, dibujos: 0, sombras: 0 };
  private g!: T.WebGLRenderTarget; private luz!: T.WebGLRenderTarget; private hdr!: T.WebGLRenderTarget; private b: T.WebGLRenderTarget[] = []; private luna!: T.WebGLRenderTarget; private rayo!: T.WebGLRenderTarget; private atl!: T.WebGLRenderTarget;
  private cl = new T.OrthographicCamera(-1, 1, 1, -1, 0, 200); private cr = new T.OrthographicCamera(-1, 1, 1, -1, 0, 200); private cp = new T.PerspectiveCamera(90, 1, 0.12, 20); private pleno: T.Mesh<T.BufferGeometry, T.Material> = new T.Mesh<T.BufferGeometry, T.Material>(TRI, new T.MeshBasicMaterial()); private esc = new T.Scene(); private cam0 = new T.Camera(); private mL!: T.RawShaderMaterial; private mA!: T.RawShaderMaterial; private mB!: T.RawShaderMaterial; private mS!: T.RawShaderMaterial; private mF!: T.RawShaderMaterial;
  constructor(lienzo: HTMLCanvasElement) {
    this.r = new T.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!(globalThis as any).__guardaLienzo }); this.r.autoClear = false; this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.info.autoReset = false; this.r.shadowMap.enabled = false; this.pleno.frustumCulled = false; this.esc.add(this.pleno); this.esc.matrixWorldAutoUpdate = false; this.armar();
  }
  private armar() {
    const som = (n: number, alto = n) => { const t = new T.WebGLRenderTarget(n, alto, { format: T.RedFormat, type: T.UnsignedByteType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); const d = new T.DepthTexture(n, alto, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; t.depthTexture = d; return t; };
    this.luna = som(calidad.sombraLuna); this.rayo = som(calidad.sombraLuna); this.atl = som(calidad.sombraLuz * 5, calidad.sombraLuz * calidad.conSombra);
    for (const t of [this.luna, this.rayo, this.atl]) { this.r.setRenderTarget(t); this.r.clear(true, true); } this.r.setRenderTarget(null); // (una sombra sin estrenar no se puede leer)
    const N = calidad.luces, v4 = (n: number) => Array.from({ length: n }, () => new T.Vector4());
    const u = { uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uD: { value: null }, uH: { value: null }, uB: { value: null }, uInv: { value: this.inv }, uVP: { value: this.vp }, uCam: { value: new T.Vector4() }, uTam: { value: new T.Vector2() }, uPix: { value: new T.Vector2() }, uT: { value: 0 }, uLejos: { value: 1 }, uLunaD: { value: new T.Vector3() }, uLunaC: { value: new T.Color() }, uRayoD: { value: new T.Vector3() }, uRayoC: { value: new T.Color() }, uCielo: { value: new T.Color() }, uSuelo: { value: new T.Color() }, uRelleno: { value: new T.Color() }, uLunaM: { value: new T.Matrix4() }, uRayoM: { value: new T.Matrix4() }, uLunaS: { value: this.luna.depthTexture }, uRayoS: { value: this.rayo.depthTexture }, uRayoOn: { value: 0 }, uNL: { value: 0 }, uLp: { value: v4(N) }, uLc: { value: v4(N) }, uAtl: { value: this.atl.depthTexture }, uAt: { value: new T.Vector4(calidad.sombraLuz, 1 / (calidad.sombraLuz * 5), 1 / (calidad.sombraLuz * calidad.conSombra), 0.12) }, uNiebla: { value: new T.Vector4() }, uNieblaC: { value: new T.Color() }, uHeroe: { value: new T.Vector3() }, uAireK: { value: 1 }, uVer: { value: 0 }, uLluvia: { value: 0.8 }, uExp: { value: 1 }, uTono: { value: 0 }, uNegro: { value: 0 }, uVin: { value: 0 }, uSat: { value: 1 }, uSomb: { value: new T.Color() }, uAltas: { value: new T.Color() }, uFundido: { value: new T.Vector4() }, uTramaK: { value: 1 }, uOnda: { value: v4(4) } } as Record<string, { value: any }>;
    this.u = u; this.mL = pase(F_LUZ, u, { NL: N, NLA: Math.min(N, calidad.movil ? 4 : 8), AIRE: calidad.aire }); this.mA = pase(F_AGUA, u); this.mB = pase(F_BAJA, { uH: { value: null }, uP: { value: new T.Vector2() }, uCorte: { value: 1 } }); this.mS = pase(F_SUBE, { uH: { value: null }, uM: { value: null }, uP: { value: new T.Vector2() }, uK: { value: 1 } }); this.mF = pase(F_FIN, u);
  }
  u!: Record<string, { value: any }>;
  tamano(w: number, h: number) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); for (const t of [this.g, this.luz, this.hdr, ...this.b]) t?.dispose();
    const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false } as const; this.g = new T.WebGLRenderTarget(w, h, { ...o, count: 3, type: T.UnsignedByteType, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); this.luz = new T.WebGLRenderTarget(w, h, { ...o, type: T.HalfFloatType, depthBuffer: false }); this.hdr = new T.WebGLRenderTarget(w, h, { ...o, type: T.HalfFloatType, depthBuffer: true });
    this.b = []; let a = w, b = h; for (let i = 0; i < 5; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.b.push(new T.WebGLRenderTarget(a, b, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false })); }
    const u = this.u; u.uG0.value = this.g.textures[0]; u.uG1.value = this.g.textures[1]; u.uG2.value = this.g.textures[2]; u.uD.value = this.g.depthTexture; u.uTam.value.set(w, h);
  }
  private lleno(m: T.Material, t: T.WebGLRenderTarget | null) { this.pleno.material = m; this.r.setRenderTarget(t); this.r.render(this.esc, this.cam0); }
  private fr = new T.Frustum(); private frM = new T.Matrix4();
  /** Los cuerpos se descartan por su esfera de verdad (la malla no se mueve: se mueven los huesos). */
  private miran(cam: T.Camera) { this.fr.setFromProjectionMatrix(this.frM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const oc: T.Object3D[] = []; for (const l of this.lanzan) if (l.esf && l.o.visible && !this.fr.intersectsSphere(l.esf)) { l.o.visible = false; oc.push(l.o); } return oc; }
  private soloSombra(escena: T.Scene, cam: T.Camera) { const L = this.lanzan, oc = this.miran(cam); for (const l of L) { (l.o as any).material = l.s; if (l.gs) (l.o as any).geometry = l.gs; } const ocultos: T.Object3D[] = []; escena.traverse((o) => { if (o.visible && (o as any).isMesh && !(o as any).userData.lanza) { ocultos.push(o); o.visible = false; } }); this.r.render(escena, cam); for (const o of ocultos) o.visible = true; for (const l of L) { (l.o as any).material = l.m; if (l.g) (l.o as any).geometry = l.g; } for (const o of oc) o.visible = true; this.cuenta.sombras++; }
  /** La cámara de una luz que viene de lejos: cubre lo que se ve y va pegada a la grilla de su sombra (no tiembla). */
  private camLejana(c: T.OrthographicCamera, d: T.Vector3, centro: T.Vector3, radio: number, n: number, m: T.Matrix4) { const ar = Math.abs(d.y) > 0.98 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0); c.left = -radio; c.right = radio; c.top = radio; c.bottom = -radio; c.near = 0; c.far = 150; c.up.copy(ar); c.position.copy(centro).addScaledVector(d, 90); c.lookAt(centro); c.updateMatrixWorld(true); const e = (2 * radio) / n, x = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0), y = new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1), a = c.position.dot(x), b = c.position.dot(y); c.position.addScaledVector(x, Math.round(a / e) * e - a).addScaledVector(y, Math.round(b / e) * e - b); c.updateMatrixWorld(true); c.updateProjectionMatrix(); m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); }
  pinta(escena: T.Scene, cam: T.Camera, luces: Luz[], centro: T.Vector3, radio: number, t: number, pix: [number, number]) {
    const r = this.r, u = this.u, A = this.amb; r.info.reset(); this.cuenta.sombras = 0; cam.updateMatrixWorld(true); this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.inv.copy(this.vp).invert(); const per = (cam as any).isPerspectiveCamera; const lejos = (cam as any).far - (cam as any).near;
    u.uT.value = t; u.uPix.value.set(pix[0], pix[1]); u.uLejos.value = lejos; if (per) { const p = new T.Vector3().setFromMatrixPosition(cam.matrixWorld); u.uCam.value.set(p.x, p.y, p.z, 1); } else { const q = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 2); u.uCam.value.set(q.x, q.y, q.z, 0); }
    u.uLunaD.value.copy(A.lunaD); u.uLunaC.value.copy(A.lunaC); u.uRayoD.value.copy(A.rayoD); u.uRayoC.value.copy(A.rayoC).multiplyScalar(A.rayo); u.uRayoOn.value = A.rayo > 0.01 ? 1 : 0; u.uCielo.value.copy(A.cielo); u.uSuelo.value.copy(A.suelo); u.uRelleno.value.copy(A.relleno); u.uNiebla.value.set(A.niebla.den, A.niebla.alto, A.niebla.ruido, A.niebla.luna); u.uNieblaC.value.copy(A.niebla.c); u.uAireK.value = A.aire; u.uLluvia.value = A.lluvia; u.uExp.value = A.exp; u.uSat.value = A.sat; u.uTono.value = A.tono; u.uNegro.value = A.negro; u.uVin.value = A.vin; u.uSomb.value.copy(A.somb); u.uAltas.value.copy(A.altas); u.uFundido.value.copy(A.fundido); u.uTramaK.value = A.trama;
    // las sombras de lejos
    this.camLejana(this.cl, A.lunaD, centro, radio, calidad.sombraLuna, u.uLunaM.value); r.setRenderTarget(this.luna); r.clear(true, true); this.soloSombra(escena, this.cl); if (u.uRayoOn.value) { this.camLejana(this.cr, A.rayoD, centro, radio, calidad.sombraLuna, u.uRayoM.value); r.setRenderTarget(this.rayo); r.clear(true, true); this.soloSombra(escena, this.cr); }
    // las luces: las que tiran sombra primero, cada una con su fila en el atlas
    const con = luces.filter((l) => l.sombra).sort((a, b) => b.sombra! - a.sombra!).slice(0, calidad.conSombra), sin = luces.filter((l) => !con.includes(l)), L = [...con, ...sin].slice(0, calidad.luces); u.uNL.value = L.length; const n = calidad.sombraLuz; if (con.length) { r.setRenderTarget(this.atl); r.clear(true, true); }
    L.forEach((l, i) => { const p = u.uLp.value[i] as T.Vector4, c = u.uLc.value[i] as T.Vector4, b = l.baile ?? 0, q = (l.id ?? i) * 7.31; p.set(l.x + Math.sin(t * 7.3 + q) * 0.05 * b, l.y + Math.sin(t * 9.1 + q * 2) * 0.07 * b, l.z + Math.cos(t * 6.1 + q) * 0.05 * b, l.r); c.set(l.c[0], l.c[1], l.c[2], i < con.length ? i : -1); });
    con.forEach((l, i) => { const p = u.uLp.value[i] as T.Vector4, c = this.cp; c.near = 0.12; c.far = l.r; c.updateProjectionMatrix(); c.position.set(p.x, p.y, p.z); for (let f = 0; f < 5; f++) { c.up.set(0, f === 4 ? 0 : 1, f === 4 ? -1 : 0); const d = CARAS[f]; c.lookAt(p.x + d[0], p.y + d[1], p.z + d[2]); c.updateMatrixWorld(true); const at = this.atl; at.viewport.set(f * n, i * n, n, n); at.scissor.set(f * n, i * n, n, n); at.scissorTest = true; r.setRenderTarget(at); this.soloSombra(escena, c); } this.atl.viewport.set(0, 0, n * 5, n * calidad.conSombra); this.atl.scissorTest = false; });
    // las láminas
    r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(true, true); { const oc = this.miran(cam); r.render(escena, cam); for (const o of oc) o.visible = true; } this.cuenta.tris = r.info.render.triangles; this.cuenta.dibujos = r.info.render.calls;
    this.lleno(this.mL, this.luz); u.uH.value = this.luz.texture; this.lleno(this.mA, this.hdr);
    // lo que brilla y lo que flota, con el fondo de verdad
    { const gl = r.getContext() as WebGL2RenderingContext, pr = r.properties as any, a = pr.get(this.g).__webglFramebuffer, b = pr.get(this.hdr).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); r.state.bindFramebuffer(gl.FRAMEBUFFER, null); r.setRenderTarget(this.hdr); r.render(this.humo, cam); }
    // el resplandor
    { let s = this.hdr as T.WebGLRenderTarget; this.b.forEach((q, i) => { this.mB.uniforms.uH.value = s.texture; this.mB.uniforms.uP.value.set(1 / s.width, 1 / s.height); this.mB.uniforms.uCorte.value = i ? 0 : A.corte; this.lleno(this.mB, q); s = q; }); }
    this.subir(A.brillo); u.uH.value = this.hdr.texture; u.uB.value = this.sale.texture; this.lleno(this.mF, null);
  }
  private c2: T.WebGLRenderTarget[] = []; private sale!: T.WebGLRenderTarget;
  private subir(k: number) { if (!this.c2.length || this.c2[0].width !== this.b[0].width || this.c2[0].height !== this.b[0].height) { this.c2.forEach((q) => q.dispose()); this.c2 = this.b.map((q) => new T.WebGLRenderTarget(q.width, q.height, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false })); } let s = this.b[this.b.length - 1]; for (let i = this.b.length - 2; i >= 0; i--) { this.mS.uniforms.uH.value = s.texture; this.mS.uniforms.uM.value = this.b[i].texture; this.mS.uniforms.uP.value.set(1 / s.width, 1 / s.height); this.mS.uniforms.uK.value = 0.8; this.lleno(this.mS, this.c2[i]); s = this.c2[i]; } this.mS.uniforms.uH.value = s.texture; this.mS.uniforms.uM.value = NEGRO; this.mS.uniforms.uK.value = k * 0.16; const q = this.c2[this.c2.length - 1]; void q; if (!this.sale || this.sale.width !== this.b[0].width || this.sale.height !== this.b[0].height) { this.sale?.dispose(); this.sale = new T.WebGLRenderTarget(this.b[0].width, this.b[0].height, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false }); } this.lleno(this.mS, this.sale); }
}
const CARAS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]] as const;
const NEGRO = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
