// Lo que los árboles que crecen (crece3d.ts) le piden a la tarjeta: el viento por ráfagas (la raíz quieta, la punta que azota tarde, la hoja que tiembla cuando la ráfaga ya pasó), la copa que se abre alrededor de quien pelea
// y la hoja misma (dos caras con su nervio, que dejan pasar el sol). Entra en materia.ts con la palabra CRECE. Cada punto trae en `dato.y` qué es (x 256) y su fase, y en `ancla` de dónde cuelga.
//   1 tronco (no se aparta), 2 rama (se afina hasta el eje), 3 ramita (una línea que mira a uno: `normal` es hacia dónde va, `ancla.x` su medio grueso con signo), 4 hoja, 5 mata baja (se acuesta con el paso), 6 lo que alumbra
import * as T from 'three';

export const QUE = { tronco: 256, rama: 512, ramita: 768, hoja: 1024, mata: 1280, luz: 1536 } as const;
/** x, y: medio ancho y medio alto de lo que se abre, en puntos del dibujo; z: cuánto (0 en las películas); w: por cuánto se multiplica el viento. Y los últimos tres golpes: dónde, qué tan fuerte y hace cuánto. */
export const abreCopas = { uAbre: { value: new T.Vector4(150, 96, 1, 1) }, uSacude: { value: [0, 1, 2].map(() => new T.Vector4(0, 0, 0, 99)) }, /** a cuántas celdas por encima del que juega se corta lo que está más cerca de uno (las copas de los que mandan, en la Selva) */ uTecho: { value: 1e6 } };

export const CRECE_VD = /* glsl */ `
#ifdef CRECE
in vec3 ancla; out float vTecho; uniform float uTecho; uniform vec4 uAbre, uSacude[3], uPisa[12], uVentana, uOjo;
const vec3 HACIA = vec3(.61237, .5, .61237);
float racha(vec2 p, float t) { vec2 d = normalize(uViento.xy); float o = rn(p * .05 - d * t * .8); return smoothstep(.28, .86, o); }
#endif
`;

/** Va después de saber qué le pasó al objeto (vObj) y antes de llevar el punto a la pantalla. Devuelve la posición en `w`. */
export const CRECE_VM = /* glsl */ `
#ifdef CRECE
  vTecho = 0.;
  { int di = int(dato.y + .5), q = di >> 8; if (q > 0) {
    float fa = float(di & 255) / 255., ta = copia2.x, c = cos(copia.w), e = sin(copia.w); vec3 A = q == 3 ? position : ancla; A.xz += copia2.zw * A.y; A = vec3(A.x * c + A.z * e, A.y, A.z * c - A.x * e) * ta + copia.xyz; vec3 o = w.xyz - A, la = vec3(0.);
    float gr = 0.; vec3 ve = uOjo.w > .5 ? normalize(uOjo.xyz - A) : HACIA; /* (en las películas la cámara no está arriba) */ if (q == 3) { la = normalize(cross(n, ve) + vec3(1e-5, 0., 0.)); gr = ancla.x * ta; }
    /* el viento: una ráfaga que cruza; la punta la siente después que el tronco, y las hojas siguen temblando cuando ya se fue */
    float x = dato.x / 255., tieso = (1. - vObj.y * .9) * (1. - vObj.x * .5), fz = (uViento.z + uViento.w * .5) * uAbre.w; vec2 d = normalize(uViento.xy); float g1 = racha(copia.xz + A.xz * .2, uT - x * .8), g2 = racha(copia.xz + A.xz * .2, uT - 1.5 - fa * .5), sa = 0.; vec2 em = vec2(0.);
    for (int i = 0; i < 3; i++) { vec4 s = uSacude[i]; if (s.w > 2.5) continue; vec2 v = A.xz - s.xy; float l = length(v), t = s.w - l * .045, k = s.z * step(0., t) * exp(-t * 2.6) / (1. + l * l * .018); sa += k; em += v / max(l, .4) * k * cos(t * 13. + fa * 2.); }
    vec2 mv = (d * (g1 * 1.55 + .3 * sin(uT * (1. + fa * .5) + A.x * .31 + A.z * .23) * (.35 + g1)) + vec2(-d.y, d.x) * sin(uT * 1.6 + fa * 7.) * .26 * (.3 + g1)) * fz * x * x * 1.35 * tieso + em * x * .55 * tieso;
    A.xz += mv; A.y -= dot(mv, mv) * .3;
    if (q == 4 || q == 5) { float l = length(o), ti = (.05 + (.34 * g2 + .1 * g1) * fz + sa * .55) * tieso; float s1 = sin(uT * (8. + fa * 5.) + fa * 43.), s2 = sin(uT * (6.3 + fa * 4.) + fa * 71.); o += vec3(-d.y * s2 * .6, s1, d.x * s2 * .6) * l * ti; o.xz += d * l * g1 * fz * .22 * tieso; if (q == 4) { float k = smoothstep(fa * .55, fa * .55 + .3, vObj.x); o *= 1. - .92 * k; } /* (quemada, se encoge y se va: por ahí entra la luz) */ }
    if (q == 4 || q == 5) { float h = h12(floor(copia.xz * 3.)); vC.rgb *= mix(vec3(.82, .93, .92), vec3(1.16, 1.05, .84), h); } /* (cada árbol con su verde) */
    if (q == 5) for (int i = 0; i < PISAN; i++) { vec4 s = uPisa[i]; if (s.w <= 0.) continue; vec2 v = w.xz - s.xz; float l = length(v), k = smoothstep(s.w * 1.25, s.w * .2, l) * step(abs(w.y - s.y), 2.6) * x; o.xz += v / max(l, .1) * k * .7; o.y -= k * .55 * max(0., w.y - s.y); }
    float k = 0.;
#ifdef ABRE
    /* el techo: lo que está más cerca de uno que el que juega no pasa de cierta altura. El tronco se deshace en trama y las hojas se pliegan: así un árbol del tamaño de una iglesia nunca tapa lo que tiene detrás (y su sombra sigue entera) */
    { vec3 wt = q < 3 ? w.xyz : A; vTecho = smoothstep(uTecho, uTecho + 4., wt.y - uPisa[0].y) * smoothstep(-1., 2.5, wt.x + wt.z - uPisa[0].x - uPisa[0].z) * uAbre.z; if (q > 2 && q < 6) { k = step(.5 + (fa - .5) * .9, vTecho); vTecho = 0.; } }
    /* la copa se abre alrededor del que pelea (y de quien se le acerque): cada hoja se corre y se pliega a su ramita, y la ramita se afina. La sombra no se entera: el piso sigue con su luz de hojas */
    if (q > 1 && q < 5 && uAbre.z > 0. && k < .5) { vec2 is = vec2((A.x - A.z) * 16., (A.x + A.z) * 8. - A.y * 19.5959), f = (is - uVentana.xy) / uAbre.xy; float fr = A.x + A.z; k = smoothstep(1.08, .7, length(f) + (fa - .5) * .36) * smoothstep(.2, 2., fr - uPisa[0].x - uPisa[0].z); /* (solo lo que cuelga sobre un suelo más cerca de uno que el suyo: lo de atrás nunca lo tapa) */
      for (int i = 0; i < PISAN; i++) { vec4 s = uPisa[i]; if (s.w <= 0. || k > .99) continue; vec2 g = (is - vec2((s.x - s.z) * 16., (s.x + s.z) * 8. - (s.y + 1.5) * 19.5959)) / vec2(44., 46.); k = max(k, smoothstep(1.1, .62, length(g) + (fa - .5) * .4) * smoothstep(.2, 1.8, fr - s.x - s.z)); }
      k *= uAbre.z; float em = k * (1. - k) * 2.6; A += (vec3(.7071, 0., -.7071) * f.x - vec3(0., 1., 0.) * f.y) * em * x; }
#endif
    if (q == 3) { float g = max(abs(gr), .021) * sign(gr) * (1. - k); w.xyz = A + la * g; n = normalize(ve + la * sign(gr) * .8 + vec3(0., .25, 0.)); } else { w.xyz = A + o * (1. - k); }
    vN = normalize(mat3(modelMatrix) * n); if (q == 6) vM.w *= (.55 + .3 * sin(uT * (1.1 + fa) + fa * 9.)) + 1.1 * smoothstep(5.5, 1., distance(A.xz, uPisa[0].xz)); } }
#endif
`;

/** La hoja: cada mitad con su cara, el nervio claro y el filo. (`vN` es hacia dónde da la mata: la sombra de la copa queda blanda.) */
export const CRECE_FM = /* glsl */ `
#ifdef CRECE
  if (vTecho > .03) { ivec2 q = ivec2(gl_FragCoord.xy) & 3; if (float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03 < vTecho) discard; }
  float poroso = vClase > 9.5 ? .22 : 1.; /* (una hoja mojada no es un espejo entero) */
  if (vClase > 9.5) { vec3 f = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(f, vec3(.61237, .5, .61237)) < 0.) f = -f; n = normalize(normalize(vN) * .62 + f * .6); vec2 q = vec2(vUv.x - 1024., vUv.y); float ne = smoothstep(.2, .05, abs(q.x)) * step(.02, q.y) * (1. - q.y * .7); c.rgb *= 1. + .3 * ne - .16 * smoothstep(.55, 1., abs(q.x)); }
#else
  const float poroso = 1.;
#endif
`;
