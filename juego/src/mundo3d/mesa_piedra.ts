// La piedra de la mesa (mesa3d.ts): todo lo tallado es una sola altura. Con ella se ve la losa desde cualquier ojo (un rayo por punto), se le saca la luz de cada cirio con su sombra y se sabe dónde apoya cada cosa.
// Unidades de la losa: x a la derecha, y hacia abajo (como la pantalla), h hacia uno. La misma escala que el altar: un cirio mide medio punto de grueso.
import { RUIDO_GLSL } from './materia';
import { CAB, OJO_GLSL } from './sangre3d';
import { LETRA_GLSL, PERFIL_GLSL, ROCA_GLSL, SALE_GLSL } from './altar3d';

export const NN = 22, NG = 14, NV = 4;
/** Las formas de los nichos, en casillas, desde su centro. El hueco se lee solo. */
export const FORMA = { yelmo: 0, peto: 1, guantes: 2, cinto: 3, botas: 4, anillo: 5, amuleto: 6, arma: 7, escudo: 8, talisman: 9, collar: 10, barda: 11, huella: 12, sello: 13, cuna: 14, baston: 15, garras: 16 } as const;
const UTIL = /* glsl */ `
float caja(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float seg(vec2 p, vec2 a, vec2 b) { vec2 u = p - a, v = b - a; return length(u - v * clamp(dot(u, v) / dot(v, v), 0., 1.)); }
float smn(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float ojiv(vec2 q, float w, float h) { float s = h * h / w, R = (s + w) * .5, c = (s - w) * .5; q.x = abs(q.x); return q.y > 0. ? length(vec2(q.x + c, q.y)) - R : q.x - w; }
`;
const FORMAS = /* glsl */ `
float forma(int t, vec2 p, out float r) { r = 0.; float d = 9.; vec2 a = vec2(abs(p.x), p.y);
  if (t == 0) { d = smn(length((p - vec2(0., -.16)) * vec2(1., .94)) - .70, caja(p - vec2(0., .34), vec2(.64, .52), .20), .12); d = max(d, -(length(vec2(p.x * .8, p.y - 1.12)) - .28)); r = max(smoothstep(.07, .02, caja(p - vec2(0., .02), vec2(.48, .04), .03)), smoothstep(.07, .02, caja(p - vec2(0., .40), vec2(.04, .36), .03))); }
  else if (t == 1) { float w = .93 - .27 * smoothstep(-.35, .60, p.y) + .22 * smoothstep(.72, 1.38, p.y); d = max((a.x - w) * .94, abs(p.y + .02) - 1.36); d = max(d, -(length(vec2(p.x, p.y + 1.46)) - .44)); d = max(d, -(length(vec2(a.x - 1.12, (p.y + .62) * .8)) - .36)); r = max(smoothstep(.07, .02, a.x) * step(-.9, p.y) * step(p.y, .62), smoothstep(.07, .02, abs(p.y - .72 - .10 * p.x * p.x))); }
  else if (t == 2) { vec2 q = vec2(a.x - .48, p.y); d = caja(q - vec2(0., .02), vec2(.26, .30), .12); for (int i = 0; i < 4; i++) { float f = float(i); d = min(d, seg(q, vec2(-.195 + f * .13, -.20), vec2(-.225 + f * .15, -.66 - .16 * sin(.6 + f * .8))) - .075); } d = min(d, seg(q, vec2(-.22, .12), vec2(-.42, -.18)) - .078); d = min(d, max(abs(q.x) - .22 - .16 * smoothstep(.24, .86, q.y), max(.24 - q.y, q.y - .88))); r = smoothstep(.06, .02, abs(q.y - .36)); }
  else if (t == 3) { float y = p.y - .10 * p.x * p.x; d = caja(vec2(p.x, y), vec2(.96, .19), .05); float h = caja(vec2(p.x, y), vec2(.25, .33), .08); d = min(d, h); r = smoothstep(.05, .02, abs(h + .10)); }
  else if (t == 4) { vec2 q = vec2(a.x - .44, p.y); d = caja(q - vec2(-.04, -.30), vec2(.25, .60), .10); d = smn(d, caja(q - vec2(.10, .56), vec2(.37, .26), .20), .16); r = smoothstep(.06, .02, abs(q.y - .20)) * step(q.x, .2); }
  else if (t == 5) { d = abs(length(p - vec2(0., .10)) - .27) - .085; d = min(d, (a.x + abs(p.y + .28)) * .75 - .15); }
  else if (t == 6) { d = min(abs(length((p - vec2(0., -.14)) * vec2(1.08, .92)) - .30) - .045, length((p - vec2(0., .26)) * vec2(1., .85)) - .165); }
  else if (t == 7) { float w = .19 * smoothstep(-1.94, -1.45, p.y); d = max(a.x - w, max(-1.92 - p.y, p.y - .80)); d = min(d, caja(p - vec2(0., .86), vec2(.64, .10), .06)); d = min(d, caja(p - vec2(0., 1.26), vec2(.10, .36), .04)); d = min(d, length(p - vec2(0., 1.70)) - .18); r = smoothstep(.05, .015, a.x) * step(p.y, .75); }
  else if (t == 8) { float w = .90 * (1. - pow(clamp((p.y + .20) / 1.72, 0., 1.), 1.9)); d = max((a.x - w) * .80, -1.28 - p.y + .10 * cos(p.x * 1.7)); r = max(smoothstep(.09, .03, a.x) * step(-1.05, p.y) * step(p.y, 1.10), smoothstep(.09, .03, abs(p.y + .42)) * step(a.x, .72)); }
  else if (t == 9) { d = length(vec2(a.x + .34, p.y)) - .64; r = smoothstep(.05, .02, abs(length(p) - .13)); }
  else if (t == 10) { d = min(abs(length((p - vec2(0., -.06)) * vec2(1., 1.18)) - .33) - .075, length(p - vec2(0., .36)) - .13); }
  else if (t == 11) { d = caja(p - vec2(0., -.12), vec2(.92, .50), .34); d = max(d, -(length(vec2(abs(a.x - .36), p.y - .62)) - .30)); r = smoothstep(.06, .02, a.x) + smoothstep(.06, .02, abs(p.y + .12)); }
  else if (t == 12) { d = length((p - vec2(0., .18)) * vec2(.9, 1.15)) - .25; d = min(d, length((a - vec2(.30, -.08)) * vec2(1.2, .9)) - .11); d = min(d, length((a - vec2(.12, -.30)) * vec2(1.2, .9)) - .115); }
  else if (t == 13) { d = (abs(p.x) + abs(p.y)) * .72 - .30; }
  else if (t == 15) { d = seg(p, vec2(0., -1.30), vec2(0., 1.80)) - .105; d = smn(d, length((p - vec2(0., -1.52)) * vec2(1., .86)) - .30, .16); r = smoothstep(.07, .02, abs(p.y - .45)) + smoothstep(.07, .02, abs(p.y - .95)); }
  else if (t == 16) { d = caja(p - vec2(0., .80), vec2(.36, .62), .16); for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = smn(d, seg(p, vec2(f * .20, .30), vec2(f * .27, -1.55 + abs(f) * .22)) - .085, .08); } r = smoothstep(.06, .02, abs(p.y - .62)); }
  else { d = caja(p, vec2(1.), .30); }
  return d; }
`;
/** La altura de la losa. QUE: 0 el retablo, 1 la losa desde arriba, 2 el hueco del cuerpo, 3 la lasca de la ficha. Devuelve altura y de qué es: 0 piedra, 1 cuero, 2 sangre, 3 hierro, 4 cera, 6 correa, 7 brasa, 9 nada. */
export const F_ALTO = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform vec4 uR, uCu, uBo, uHo, uHp, uRe, uGr, uBor; uniform vec4 uNi[${NN}], uNj[${NN}], uGo[${NG}], uHe[3]; uniform float uSt, uPt;
${RUIDO_GLSL}
${OJO_GLSL}
${PERFIL_GLSL}
${UTIL}
${FORMAS}
float raja(vec2 p) {
#if QUE == 3
  return 9.;
#endif
  float y = clamp((p.y - uGr.y) / (uGr.w - uGr.y), 0., 1.), x = mix(uGr.x, uGr.z, y) + (rn(vec2(p.y * .32, 3.)) - .5) * 3.4 + (rn(vec2(p.y * 1.3, 8.)) - .5) * .9 + (rn(vec2(p.y * 4.1, 1.)) - .5) * .22; return abs(p.x - x) * (1. + 9. * step(p.y, uGr.y) + 9. * step(uGr.w, p.y)); }
float base(vec2 p) { float mo = smoothstep(.62, .74, fb(p * 1.25 + 11.)), g = raja(p); return (fb(p * .8) - .5) * .16 + (rn(p * 3.7) - .5) * .04 + (rn(p * 9.) - .5) * .018 - mo * .10 - .42 * exp(-g * g * 120.) - .07 * exp(-g * g * 7.); }
/* un bocel, una media caña */
float bo(float d, float c, float r, float k) { return k * raiz(1. - pow((d - c) / r, 2.)); }
float domo(float d, float r) { float k = clamp(-d / r, 0., 1.); return r * raiz(1. - (1. - k) * (1. - k)); }
/* un cuerpo parado, como una efigie de tumba: los pies juntos y los brazos abiertos para la espada y el escudo. De la coronilla a la suela, 12,6; el cero en los hombros */
float cuerpo(vec2 p) { float x = abs(p.x); vec2 a = vec2(x, p.y); float d = length((p - vec2(0., -1.78)) * vec2(1., .92)) - 1.24; d = smn(d, caja(p - vec2(0., -.55), vec2(.74, .8), .3), .5); float w = 2.02 - .58 * smoothstep(.4, 2.9, p.y) + .20 * smoothstep(3.0, 4.2, p.y) - .42 * smoothstep(4.4, 8.4, p.y) + .34 * smoothstep(8.4, 9.2, p.y); d = smn(d, max((x - w) * .95, max(-.35 - p.y, p.y - 9.55)), .6); d = smn(d, seg(a, vec2(1.60, .25), vec2(2.75, 1.9)) - .60, .5); d = smn(d, seg(a, vec2(2.75, 1.9), vec2(3.45, 3.2)) - .56, .3); d = smn(d, length(a - vec2(3.62, 3.55)) - .98, .5); return d; }
/* el cuero: a cuánto está su borde y cuánto se levanta */
float cuero(vec2 p, out float d) { vec2 c = (uCu.xy + uCu.zw) * .5, m = (uCu.zw - uCu.xy) * .5; d = caja(p - c, m, 1.1) + (fb(p * .42 + 3.) - .5) * .9 + (rn(p * 1.7) - .5) * .20; float gr = abs(fb(p * vec2(.30, .46) + 31.) - .5), g2 = abs(fb(p * vec2(.75, .52) + 77.) - .5); float f = .45 + (fb(p * .19 + vec2(9., 1.)) - .5) * 1.5 - .13 * exp(-gr * gr * 700.) - .06 * exp(-g2 * g2 * 900.) + (rn(p * 5.3) - .5) * .035 + (rn(p * 11.) - .5) * .022; f += bo(d, -.34, .30, .13); f -= .07 * exp(-pow((d + .86) / .07, 2.)); f *= raiz(1. - pow(1. - clamp(-d / .30, 0., 1.), 2.)); return f; }
void main() { vec2 p = uR.xy + vUv * uR.zw; float h = base(p), id = 0., mar = 0., fo = 9.;
#if QUE == 0
  { /* el retablo: la hornacina ojival, honda, con su media cúpula; las archivoltas, los capiteles, las hojas del trasdós y la cruz */
    vec2 q = vec2(p.x - uHo.x, uHo.z - p.y); float d = ojiv(q, uHo.y, uHp.x), u = q.x / uHo.y, ab = p.y - uHo.w; 
    if (max(d, ab) < 0.) { float v = clamp(q.y / (uHp.x * 1.12), 0., 1.), ho = raiz(1. - u * u * .96 - v * v * .90); float ne = 0.; if (q.y > 0.) { float an = atan(q.x, q.y + uHp.x * .10); ne = bo(abs(fract(an * 1.60 + .5) - .5) * 1.0, 0., .10, .16) * smoothstep(0., .25, v); } else { ne = bo(abs(fract((u * .5 + .5) * 5. + .5) - .5), 0., .10, .10) * smoothstep(1., .8, abs(u)); } ne += bo(abs(q.y + .12), 0., .20, .16); h = -uHp.y * ho - .10 + ne * ho + base(p) * .5; }
    else if (ab < 0.) { float k = 0.; k += bo(d, .17, .16, .24) + bo(d, .72, .26, .34) + bo(d, 1.18, .11, .16); if (d > .33 && d < .46) k -= .20; if (d > .98 && d < 1.07) k -= .10; if (d < 1.36) { float ca = smoothstep(-.95, -.80, q.y) * smoothstep(.10, -.02, q.y), pi = smoothstep(-.95, -.7, ab); k = mix(k, .34 + .16 * abs(sin(d * 8. + q.y * 5.)) * step(q.y, -.12) + .10 * step(-.12, q.y), ca); k = mix(k, .42 - .12 * step(ab, -.55), pi); }
      if (q.y > 0. && d > 1.2 && d < 2.3) { float s = uHp.x * uHp.x / uHo.y, R = (s + uHo.y) * .5, c = (s - uHo.y) * .5, an = atan(q.y, abs(q.x) + c) * R; float t = (fract(an / 1.55) - .5) * 1.55; vec2 ho = vec2(t, d - 1.62); float hj = length(ho * vec2(1., .8)) - .30 + .10 * sin(atan(ho.y, ho.x) * 5.); if (abs(q.x) > .55) k = max(k, .42 * domo(hj, .30) / .30); }
      { vec2 f = vec2(q.x, q.y - uHp.x - 1.35); float cr = min(caja(f, vec2(.13, 1.0), .05), min(length(f - vec2(0., .95)) - .27, length(vec2(abs(f.x) - .46, f.y - .42)) - .25)); cr = min(cr, caja(f - vec2(0., .42), vec2(.44, .11), .05)); if (cr < 0.) k = max(k, .40 * domo(cr, .16) / .16 + .1); }
      h += k; } }
#elif QUE == 1
  { /* la losa desde arriba: la pila parada, con las molduras del altar */ float s = sdOjo((p - uHo.xy).yx / uHo.z) * uHo.z; h += perfil(s) - .3; if (s < -.02 && h < uHo.w) { h = uHo.w; id = 2.; } float g = s - 1.0; mar = s; }
#elif QUE == 2
  { /* el hueco del cuerpo, y sobre su cabeza los cinco sellos */ float d = cuerpo((p - uHo.xy) / uHo.z) * uHo.z; float k = smoothstep(.16, -.30, d); vec2 c = (p - uHo.xy) / uHo.z; h = mix(h, -1.15 + base(p) * .5 + .30 * smoothstep(-.02, -1.1, d) + .22 * exp(-c.x * c.x * 60.) * step(4.6, c.y), k) + bo(d, .46, .26, .20) - .10 * smoothstep(.12, .0, abs(d - .86)) + bo(d, 1.08, .12, .10); fo = min(fo, d); }
#else
  { /* la lasca: un pedazo de la misma losa, con la cama donde descansa la cosa */ float d = caja(p - uHo.xy, uHo.zw, .5); h += -.55 * smoothstep(.12, -.30, d) + bo(d, .32, .18, .12); float t = caja(p - (uGr.xy + uGr.zw) * .5, (uGr.zw - uGr.xy) * .5, .35); h = mix(h, base(p) * .25 - .16, smoothstep(.10, -.16, t)); mar = -t; }
#endif
  /* el escalón donde apoyan los pies y los cirios, y la faja de abajo */
  for (int i = 0; i < 2; i++) { vec4 e = uHe[i]; if (e.y <= 0. || p.x < e.z || p.x > e.w) continue; float t = (p.y - e.x) / e.y; if (t > 0. && t < 1.) { float k = t < .62 ? uRe.z * raiz(1. - pow(clamp((.10 - t) / .10, 0., 1.), 2.)) : mix(uRe.z * .72, .16, smoothstep(.62, 1., t)); if (t > .60 && t < .66) k -= .12; h = max(h * .5 + k, h); } }
  if (uRe.w > 0.) { float m = (p.y - uRe.w); h += bo(m, 0., .22, .26) - .10 * smoothstep(.12, .0, abs(m - .38)); }
  /* los nichos */
  for (int i = 0; i < ${NN}; i++) { vec4 u = uNi[i]; if (u.z < .01) continue; vec2 q = (p - u.xy) / (u.z * vec2(1., uSt)); if (abs(q.x) > 2.6 || abs(q.y) > 2.6) continue; float r, d = forma(int(u.w + .5), q, r) * u.z, g = uNj[i].x; fo = min(fo, d); float k = smoothstep(.11, -.17, d), b0 = min(h, .10); h = mix(h + .10 * raiz(1. - pow((d - .31) / .17, 2.)) * (1. - uNj[i].z), b0 - g - .05 * smoothstep(0., -.6, d) + .16 * r * g, k); if (uNj[i].y > .5 && d < -.02) id = 7.; }
  /* la cera que chorreó */
  { float d = 99.; for (int i = 0; i < ${NG}; i++) { vec4 u = uGo[i]; if (u.y < .01) continue; float x = p.x - u.x - sin(p.y * 1.9 + float(i) * 2.) * .07 * smoothstep(0., 1., p.y - u.w), l = length(vec2(x, max(max(p.y - u.z, u.w - p.y), 0.))) - u.y * (.82 + .34 * smoothstep(u.z - u.y * 3., u.z, p.y)); d = smn(d, l, u.y * 1.1); d = smn(d, max(abs(x) - u.y * 2.1, abs(p.y - u.w) - u.y * .9), u.y * 1.4); } if (d < 0.) { h = max(h, h * .6 + .05) + domo(d, .22) * .9; id = 4.; } }
  /* el cuero, encima de todo, con sus correas y hebillas */
  if (uCu.z > uCu.x) { float d, f = cuero(p, d); if (d < 0.) { float l = 9.; vec2 g = (p - uBo.xy) / (uBo.z * vec2(1., uSt)); if (g.x > -.02 && g.y > -.02 && g.x < uBo.w + .02 && g.y < 5.02) { vec2 k = abs(fract(g + .5) - .5) * uBo.z; l = min(k.x, k.y); f -= .030 * exp(-l * l * 70.); } h = max(h * .35 + f, f * .9); id = 1.; }
    for (int i = 0; i < 2; i++) { float x = p.x - (i == 0 ? uCu.x + uBor.y : uCu.z - uBor.y), an = uBor.z * .5; float t = max(abs(x) - an, max(uCu.y - uBor.w - p.y, p.y - uCu.y - uBor.w * 1.35)); if (t < 0.) { h = max(h, 0.) * .6 + .34 + .10 * raiz(1. - pow(x / an, 2.)) - .05 * exp(-pow((abs(x) - an * .72) / .05, 2.)); id = 6.; } vec2 q = vec2(x, p.y - uCu.y - uBor.w * .30); float he = abs(caja(q, vec2(an * 1.5, an * 1.15), .16)) - .10; he = min(he, seg(q, vec2(0., -an * 1.1), vec2(0., an * .9)) - .07); if (he < 0.) { h = .66 + domo(he, .10) * 1.6; id = 3.; } float cl = length(vec2(x, p.y - uCu.y + uBor.w * .74)) - .17; if (cl < 0.) { h = .50 + domo(cl, .17); id = 3.; } } }
  /* por la izquierda se acaba: el borde mordido */
  if (uBor.x > 0.) { float e = p.x - uBor.x - (rn(vec2(p.y * .55, 5.)) - .5) * 1.3 - (rn(vec2(p.y * 2.1, 9.)) - .5) * .45 - .8 * smoothstep(.70, .82, rn(vec2(p.y * .31, 40.))); if (e < 1.2) h -= .75 * pow(1. - clamp(e / 1.2, 0., 1.), 2.); if (e < 0.) { h = -6.; id = 9.; } }
#if QUE == 3
  { vec2 q = abs(p - (uR.xy + uR.zw * .5)) - uHp.xy; float e = -(length(max(q + .5, 0.)) + min(max(q.x, q.y) + .5, 0.) - .5) - (rn(p * .55 + 5.) - .2) * 1.0 - (rn(p * 2.1 + 9.) - .5) * .45 - .9 * smoothstep(.68, .80, rn(p * .33 + 40.)); if (e < 1.0) h -= .70 * pow(1. - clamp(e, 0., 1.), 2.); if (e < 0.) { h = -6.; id = 9.; } }
#endif
  o = vec4(h, id, fo, mar); }`;
/** Lo que se apoya encima: cada cosa levanta la altura con su grueso. */
export const F_SUMA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uA, uIT, uIG; void main() { ivec2 q = ivec2(gl_FragCoord.xy); vec4 a = texelFetch(uA, q, 0); float al = texture(uIT, vUv).a; vec4 g = texture(uIG, vUv); if (al > .62 && a.g < 8.5) { float b = g.g > .5 ? max(a.r, -.12) : a.r; o = vec4(b + g.r * 1.5 + .04, 8., a.r, a.b); } else o = vec4(a.r, a.g, a.r, a.b); }`;

/** Lo que se ve: un rayo por punto contra la altura, y de qué está hecho lo que toca. */
export const F_VE = /* glsl */ `${CAB} uniform sampler2D uA, uIT, uA0; uniform vec4 uR; uniform mat4 uInv, uVP; uniform mat3 uM, uMi; uniform vec4 uVl[${NV}], uCu, uBo, uBor; uniform float uSt, uHum; uniform vec2 uTop; ${SALE_GLSL}
${RUIDO_GLSL}
${ROCA_GLSL}
${UTIL}
float alt(vec2 p) { return texture(uA, (p - uR.xy) / uR.zw).r; }
float id(vec2 p) { return texelFetch(uA, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA, 0))), 0).g; }
void main() { vec4 a = uInv * vec4(vUv * 2. - 1., -1., 1.), b = uInv * vec4(vUv * 2. - 1., 1., 1.); vec3 ro = uMi * (a.xyz / a.w), rd = normalize(uMi * (b.xyz / b.w) - ro); float t0 = (uTop.x - ro.z) / rd.z, t1 = (uTop.y - ro.z) / rd.z, t = t1, ta = t0; bool si = false;
  for (int i = 1; i <= 96; i++) { float q = mix(t0, t1, float(i) / 96.); vec3 P = ro + rd * q; if (P.z < alt(P.xy)) { t = q; si = true; break; } ta = q; } if (!si) { sale(vec3(0.), 1., vec3(0., 0., 1.), 1., 0., 0., 0.); gl_FragDepth = 1.; return; } for (int i = 0; i < 7; i++) { float m = (ta + t) * .5; vec3 P = ro + rd * m; if (P.z < alt(P.xy)) t = m; else ta = m; }
  vec3 P = ro + rd * t; vec2 p = P.xy, e = uR.zw / vec2(textureSize(uA, 0)); float h = alt(p), hx = alt(p + vec2(e.x, 0.)), hX = alt(p - vec2(e.x, 0.)), hy = alt(p + vec2(0., e.y)), hY = alt(p - vec2(0., e.y)); int q = int(id(p) + .5);
  vec4 cl = uVP * vec4(uM * P, 1.); gl_FragDepth = cl.z / cl.w * .5 + .5; if (q == 9) { sale(vec3(0.), 1., vec3(0., 0., 1.), 1., 0., 0., 0.); gl_FragDepth = 1.; return; }
  vec3 n = normalize(vec3((hX - hx) / (2. * e.x), (hY - hy) / (2. * e.y), 1.)); float k2 = 2.6; vec2 E = e * k2; float cu = (h * 4. - alt(p + vec2(E.x, 0.)) - alt(p - vec2(E.x, 0.)) - alt(p + vec2(0., E.y)) - alt(p - vec2(0., E.y))) / (E.x * 4.); /* filo (más) o junta (menos) */
  float ao = 0.; for (int i = 0; i < 14; i++) { float f = (float(i) + .5) / 14., an = float(i) * 2.399 + h12(gl_FragCoord.xy) * 1.2, r = .12 + 1.75 * f; ao += clamp((alt(p + vec2(cos(an), sin(an)) * r) - h) / r - .10, 0., 1.); } ao = 1. - .82 * clamp(ao / 14. * 1.9, 0., 1.);
  vec2 u = vec2(p.x, -p.y); float asp = .5, metal = 0., pasa = 0., br = 0., gr = rn(u * 13.); vec3 c;
  float hol = 0.; for (int i = 0; i < ${NV}; i++) if (uVl[i].w > .01) { vec2 v = p - uVl[i].xy; float s = -v.y; if (s > -.4) hol += exp(-pow(v.x / (.42 + .17 * s), 2.)) * exp(-s * .16) * smoothstep(-.4, 1.2, s); }
  if (q == 8) { vec4 it = texture(uIT, (p - uR.xy) / uR.zw); c = it.rgb; float l = dot(c, vec3(.3, .59, .11)), s = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b); vec2 uv = (p - uR.xy) / uR.zw, ez = 1. / vec2(textureSize(uIT, 0)); float lx = dot(texture(uIT, uv + vec2(ez.x, 0.)).rgb - texture(uIT, uv - vec2(ez.x, 0.)).rgb, vec3(.33)), ly = dot(texture(uIT, uv + vec2(0., ez.y)).rgb - texture(uIT, uv - vec2(0., ez.y)).rgb, vec3(.33)); n = normalize(vec3(n.xy * .62 - vec2(lx, ly) * .85, n.z + .25)); metal = .35 * smoothstep(.20, .05, s) * smoothstep(.2, .5, l); asp = mix(.52, .30, metal * 2.); c = pow(c, vec3(.88)) * 1.10; br = .020; ao = mix(ao, 1., .75); }
  else if (q == 1 || q == 6) { /* cuero viejo: engrasado en lo hondo, pelado en los filos y en los dobleces */ float f = fb(u * .7), g = rn(u * 5.), pe = smoothstep(.05, .45, cu) * (.5 + .6 * g), ma = smoothstep(.58, .70, fb(u * .45 + 19.)); c = mix(vec3(.262, .166, .108), vec3(.430, .292, .190), f * .7 + g * .35) * (.82 + .30 * rn(u * 11.)); if (q == 6) c *= .74; c = mix(c, vec3(.66, .48, .31), pe * .75); c = mix(c, vec3(.135, .066, .044), clamp(-cu * 1.1, 0., .65)); c = mix(c, c * vec3(.62, .45, .42), ma * .7); asp = mix(.50, .72, f) - .16 * ma; n = normalize(n + vec3((rn(u * 7.) - .5) * .30, (rn(u * 7. + 5.) - .5) * .30 - (q == 1 ? uHum : 0.), 0.));
    if (q == 1) { vec2 ce = (uCu.xy + uCu.zw) * .5, m = (uCu.zw - uCu.xy) * .5; float d = caja(p - ce, m, 1.1) + (fb(p * .42 + 3.) - .5) * .9 + (rn(p * 1.7) - .5) * .20; c *= mix(.55, 1., smoothstep(.0, -.55, d)); /* la costura: hilo de cáñamo, puntada por puntada */ float w = abs(d + .86); vec2 v = abs(p - ce) - m; float s = v.x > v.y ? p.y : p.x; if (w < .10 && fract(s * 1.15) < .62) { c = mix(vec3(.62, .52, .36), vec3(.40, .31, .20), g) * mix(1., .6, smoothstep(.04, .10, w)); n = normalize(vec3(n.xy + .5 * sin(fract(s * 1.15) / .62 * 3.14159 * 2.), n.z)); asp = .8; } else if (w < .20) c *= .62; } }
  else if (q == 3) { c = mix(vec3(.30, .27, .23), vec3(.46, .38, .26), rn(u * 3.)) * (.8 + .4 * gr); metal = .85; asp = .36 + .2 * rn(u * 6.); c = mix(c, vec3(.24, .10, .05), smoothstep(.55, .75, fb(u * 2.4)) * .7); }
  else if (q == 4) { c = mix(vec3(.52, .48, .42), vec3(.76, .72, .65), rn(u * 3. + 2.)); asp = .34; pasa = .5; br = .006; c = mix(c, vec3(.36, .27, .19), .22 * fb(u * 2.)); }
  else if (q == 2) { c = vec3(.150, .006, .007); asp = .07; n = vec3(0., 0., 1.); br = 0.; pasa = 0.; metal = 0.; ao = mix(ao, 1., .5); }
  else if (q == 7) { float f = rn(u * 4.) * .6 + rn(u * 9.) * .4; c = mix(vec3(.9, .16, .03), vec3(1., .62, .20), f * f); br = .30 + .5 * f * f; asp = .9; }
  else { /* piedra: la del altar. Los filos gastados a hueso, y en las juntas hollín, cera y sangre vieja */ float a1 = fb(u * .55 + 2.), b1 = fb(u * 2.2 + 13.); c = roca(u, a1, b1, gr, asp); vec2 g = vec2(fb(u * 2.3 + vec2(.05, 0.)) - fb(u * 2.3 - vec2(.05, 0.)), fb(u * 2.3 + vec2(0., .05)) - fb(u * 2.3 - vec2(0., .05))) * 1.6; n = normalize(n + vec3(-g.x - (gr - .5) * .20, g.y + (rn(u * 13. + 5.) - .5) * .20, 0.) * mix(1., .4, smoothstep(.5, 1.5, abs(cu))));
    c = mix(c, vec3(.66, .63, .58), smoothstep(.10, .75, cu) * (.30 + .45 * gr)); c = mix(c, vec3(.115, .036, .032), smoothstep(.06, .60, -cu) * .80); asp = mix(asp, .30, smoothstep(.06, .60, -cu) * .6);
    float z = fb(vec2(u.x * 1.7 + (rn(u * vec2(2., 1.1)) - .5) * .5, u.y * .10 + 7.)), sec = smoothstep(.55, .66, z + (fb(vec2(u.x * .25, 21.)) - .5) * .35) * smoothstep(.75, .35, rn(vec2(u.x * .9, u.y * .13 + 4.))); c = mix(c, vec3(.150, .042, .037), sec * .50); asp = mix(asp, .26, sec); c = mix(c, vec3(.050, .044, .042), clamp(hol, 0., 1.) * .62); br = .004;
#if QUE == 2
    { float f = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).b, ad = smoothstep(-.3, -.8, h) * smoothstep(.1, -.3, f); c = mix(c, mix(vec3(.150, .046, .042), vec3(.205, .070, .058), b1), ad * .72); asp = mix(asp, .24, ad * .7); }
#endif
#if QUE == 3
    { float t = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).a; if (t > 0.) c = mix(c, vec3(.120, .112, .112) * (.8 + .4 * b1), smoothstep(0., .25, t) * .84); }
#endif
#if QUE == 1
    { float s = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).a; c *= .84; float can = smoothstep(.70, .78, s) * smoothstep(1.10, 1.02, s), fre = smoothstep(.10, -.12, s) + smoothstep(.60, .72, fb(u * 1.6 + 47.)) * smoothstep(1.1, .3, s); fre = clamp(fre + can * .9, 0., 1.); c = mix(c, vec3(.30, .014, .016), fre * .85); asp = mix(asp, .13, fre); }
#endif
  }
  sale(c, asp, normalize(uM * n), ao, metal, pasa, br); }`;

/** La luz quieta: por cada cirio, cuánto llega a cada punto con la llama ladeada a un lado y al otro (así la sombra se mueve con ella sin volver a calcularla), y aparte lo frío que baja de lo alto. */
export const F_LUZ = /* glsl */ `${CAB} layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2; uniform sampler2D uG0, uG1, uG2, uD, uA; uniform vec4 uR; uniform mat4 uInv; uniform mat3 uMi; uniform vec4 uVl[${NV}], uVb[${NV}]; uniform vec3 uEje, uLa, uLunaD, uLunaC, uCielo, uSuelo, uArr; uniform float uAl, uTop;
${RUIDO_GLSL}
float alt(vec2 p) { return texture(uA, (p - uR.xy) / uR.zw).r; }
float sombra(vec3 P, vec3 L, float rl, float tr) { vec3 d = L - P; float l = length(d); vec3 u = d / l; float tm = u.z > .001 ? min(l, (uTop - P.z) / u.z) : l, s = 1., an = rl / l; for (int i = 0; i < 26; i++) { float f = (float(i) + tr) / 26.; f = .035 + f * f * .965; float t = tm * f; vec3 q = P + u * t; float e = alt(q.xy) - q.z; s = min(s, .5 - .5 * clamp(e / (t * an + .035), -1., 1.)); if (s < .01) return 0.; } return s; }
/* lo que tapa la cera de cada cirio: el tramo más cercano entre el rayo y su eje */
float tapa(vec3 P, vec3 L) { float s = 1.; for (int j = 0; j < ${NV}; j++) { if (uVl[j].w < .01) continue; vec3 a = uVb[j].xyz, b = uVl[j].xyz - uEje * .75; float r = uVb[j].w; vec3 d1 = L - P, d2 = b - a, w = P - a; float A = dot(d1, d1), E = dot(d2, d2), F = dot(d2, w), k0 = clamp(F / E, 0., 1.); if (length(w - d2 * k0) < r * 1.55) continue; float C = dot(d1, w), B = dot(d1, d2), de = A * E - B * B, s1 = clamp(de > 1e-4 ? (B * F - C * E) / de : 0., 0., 1.), t1 = clamp((B * s1 + F) / E, 0., 1.); s1 = clamp((B * t1 - C) / A, 0., 1.); float d = length(P + d1 * s1 - a - d2 * t1); s = min(s, smoothstep(r * .72, r * 1.25, d)); } return s; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; if (d >= 1.) { o0 = o1 = o2 = vec4(0.); return; } vec4 q = uInv * vec4(vec3(vUv, d) * 2. - 1., 1.), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec3 P = uMi * (q.xyz / q.w), n = normalize(uMi * (B.xyz * 2. - 1.)); P += n * .045; float ao = B.a, tr = h12(vec2(px)), pasa = C.g; vec4 r0 = vec4(0.), r1 = vec4(0.);
  for (int i = 0; i < ${NV}; i++) { if (uVl[i].w < .01) continue; for (int k = 0; k < 2; k++) { vec3 L = uVl[i].xyz + uLa * (k == 0 ? -.30 : .30), v = L - P; float l2 = dot(v, v), nl = dot(n, v) / sqrt(l2); nl = mix(max(nl, 0.), max(nl * .6 + .4, 0.), pasa); float s = nl > .001 ? sombra(P, L, .30, tr) * tapa(P, L) : 0.; float r = uVl[i].w * nl / (1. + l2 / uAl) * s; if (k == 0) r0[i] = r; else r1[i] = r; } }
  o0 = r0; o1 = r1; vec3 lu = uLunaC * max(dot(n, uLunaD), 0.) * sombra(P, P + uLunaD * 30., 2.6, tr); o2 = vec4(lu + mix(uSuelo, uCielo, dot(n, uArr) * .5 + .5) * ao, ao); }`;

/** Cada cuadro: lo quieto por lo que arde ahora. Sale en luz lineal. */
export const F_JUNTA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uG0, uG1, uG2, uD, uL0, uL1, uL2, uHeT, uS0, uS1, uIdT; uniform mat4 uInv, uSm0, uSm1; uniform mat3 uMi; uniform vec4 uVl[${NV}], uVk[${NV}], uLe[6], uHeR; uniform vec3 uLeC[6], uOjoC, uCol; uniform float uT, uHeV, uSh; uniform vec2 uTam; uniform vec4 uZo[2], uZs; /* dónde hay palabras, y hasta dónde llega la sombra de él (puntos) */
${RUIDO_GLSL}
${LETRA_GLSL}
bool en(ivec2 p, vec4 z) { return float(p.x) >= z.x && float(p.y) >= z.y && float(p.x) < z.z && float(p.y) < z.w; }
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
vec3 negro(float K) { float t = K * .01; vec3 c; c.r = 1.; c.g = clamp(.39 * log(t) - .632, 0., 1.); c.b = clamp(K < 1900. ? 0. : .543 * log(t - 10.) - 1.196, 0., 1.); return c * c * c * .55 + c * c * .45; }
/* el héroe tapa la luz de los cirios que tiene cerca: su sombra en la piedra, de verdad */
float suSombra(sampler2D S, mat4 M, vec3 W) { vec4 q = M * vec4(W, 1.); if (q.w <= 0.) return 1.; vec3 c = q.xyz / q.w * .5 + .5; if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.; float s = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 2.399 + .7 * float(int(gl_FragCoord.x + 2. * gl_FragCoord.y) & 3), r = sqrt((float(i) + .5) / 6.) * .022; float d = textureLod(S, c.xy + vec2(cos(a), sin(a)) * r, 0.).r; s += d < c.z - .0006 ? 0. : 1.; } return s / 6.; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; if (d >= 1.) { o = vec4(0., 0., 0., 1.); return; } vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0), l0 = texelFetch(uL0, px, 0), l1 = texelFetch(uL1, px, 0), am = texelFetch(uL2, px, 0), q = uInv * vec4(vec3(vUv, d) * 2. - 1., 1.); vec3 W = q.xyz / q.w, P = uMi * W, nw = normalize(B.xyz * 2. - 1.), n = uMi * nw, V = normalize(uOjoC - P), alb = A.rgb; float asp = A.a, metal = C.r, br = C.b * 6.; bool san = A.a < .09 && A.r > A.g * 8.;
  float cal = 1.; if (en(px, uZo[0]) || en(px, uZo[1])) { /* las palabras cavadas en la faja */ vec4 l, e, q2; float ll, h = sup(px, l, e, ll); if (l.r > .004) { float se = clamp(e.w, 0., 1.); if (l.r > .34) { alb = mix(vec3(.050, .010, .010), vec3(.070, .014, .014), se); br = letra(px + ivec2(0, 1)).r < .34 ? .10 : .30; cal = .15; metal = 0.; asp = .9; } if (ll > 0. && (h > .05 || -l.r <= h - .0005)) { float hx = letra(px + ivec2(1, 0)).r - letra(px - ivec2(1, 0)).r, hy = letra(px + ivec2(0, 1)).r - letra(px - ivec2(0, 1)).r, lu = -hx * .46 + hy * .89, bri = smoothstep(.34, .06, l.r) * smoothstep(0., .3, -lu); alb = mix(vec3(.80, .026, .026), vec3(1., .56, .48), bri * .5); br = 1.0; asp = .1; cal = .6; } } else { float bo = labio(px, q2); if (bo > 0.) { float lle = llena(q2); alb = mix(vec3(.98, .94, .85), vec3(.95, .30, .24), lle * .85); br = mix(bo > .75 ? .21 : .07, .50, lle) * manda(q2); metal = 0.; asp = .5; } } }
  vec3 al = lin(clamp(alb, 0., 1.)), Li = am.rgb, S = vec3(0.), aire = vec3(0.); vec2 so = vec2(1.); if (uSh > .5 && en(px, uZs)) { so.x = suSombra(uS0, uSm0, W); so.y = suSombra(uS1, uSm1, W); if (C.g > .4 && A.r > .5) so = vec2(1.); }
  for (int i = 0; i < ${NV}; i++) { if (uVk[i].x < .001) continue; float k = mix(l0[i], l1[i], uVk[i].y) * uVk[i].x; if (C.g > .4 && A.r > .42) k = .62 * k / (1. + k * 1.5); if (i == 0) k *= so.x; if (i == 1) k *= so.y; Li += uCol * k * cal; if (k < .004 || asp > .78) continue; vec3 L = normalize(uVl[i].xyz - P), H = normalize(L + V); float a = asp * asp, nh = max(dot(n, H), 0.), g = nh * nh * (a * a - 1.) + 1.; S += uCol * k * min(a * a / (3.14 * g * g + 1e-4), 26.) * mix(vec3(.05), al, metal) * mix(.5, 1.6, metal); }
  for (int i = 0; i < 6; i++) if (uLe[i].w > .001) { vec3 v = uLe[i].xyz - P; float l2 = dot(v, v); Li += uLeC[i] * uLe[i].w * 1.7 * (max(dot(n, v) / sqrt(l2 + .01), 0.) * .7 + .3) / (1. + l2 * .42); aire += uLeC[i] * uLe[i].w * .030 * exp(-dot(v.xy, v.xy) * .30); }
  vec3 c = al * Li * (1. - metal * .7) + S + al * br + aire;
  if (san) { /* la sangre quieta: un espejo oscuro. Lo que se ve en ella es él, y las llamas */ vec2 on = vec2(rn(P.xy * .9 + vec2(uT * .16, uT * .11)) - .5, rn(P.xy * .9 + vec2(7. - uT * .13, uT * .15)) - .5), o2 = vec2(rn(P.xy * 3.1 - uT * .21) - .5, rn(P.xy * 3.1 + 5. + uT * .19) - .5); vec2 g = on * .9 + o2 * .22; c = vec3(.0150, .0005, .0006) + vec3(.34, .014, .011) * pow(1. - am.a, 1.5) + vec3(.090, .0024, .0026) * smoothstep(.35, .75, fb(P.xy * .35 + on * .3)) * .30; vec3 nn = normalize(vec3(g * .10, 1.)); for (int i = 0; i < ${NV}; i++) if (uVk[i].x > .001) { vec3 R = reflect(-V, nn), v = uVl[i].xyz - P; float t = max(dot(v, R), 0.), dd = length(v - R * t); c += vec3(1.6, .72, .24) * uVk[i].x * (exp(-dd * dd * 9.) * 1.5 + exp(-dd * dd * .9) * .07); }
    ivec2 hq = px - ivec2(uHeR.xy) + ivec2(round(g * vec2(5.4, 3.0))); if (uHeV > 0. && hq.x >= 0 && hq.y >= 0 && hq.x < int(uHeR.z) && hq.y < int(uHeR.w)) { vec4 he = texelFetch(uHeT, hq, 0); float f = he.a * uHeV; vec3 hc = lin(he.rgb); float bri = smoothstep(.62, .80, rn(P.xy * vec2(.9, 3.6) + vec2(uT * .10, -uT * .22))) * .22; c = mix(c, hc * vec3(.76, .53, .47) + vec3(.022, .001, .001), f * (.95 - bri)); } vec2 oc = vec2(textureSize(uL2, 0)); c *= mix(.35, 1., am.a); }
  o = vec4(c, P.z); }`;
/** Lo último: el héroe en su sitio, el resplandor de cada llama, y pocos colores con trama, como todo. */
export const F_FIN = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uC, uHeT, uD; uniform vec4 uHeR, uFl[9], uVi; uniform vec2 uTam, uHeH; uniform float uT, uExp, uPt;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
float trama4(vec2 p) { ivec2 q = ivec2(p) & 3; int a = q.x ^ q.y; return (float(((a & 1) << 3) | ((q.y & 1) << 2) | (a & 2) | ((q.y & 2) >> 1)) + .5) / 16.; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); vec2 p = vec2(px) + .5; vec4 C = texelFetch(uC, px, 0); vec3 c = C.rgb;
  for (int i = 0; i < 9; i++) if (uFl[i].w > .01) { vec2 d = (p - uFl[i].xy) / uFl[i].z; float l = dot(d, d); if (l > 420.) continue; c += vec3(.62, .26, .07) * uFl[i].w * (exp(-l * .16) * .26 + exp(-sqrt(l) * .42) * .045); }
  c *= uExp; c = pow(aces(c), vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)); c = mix(c, c * c * (3. - 2. * c), .40); c = max(c - .010, 0.) / .990; vec2 v = (p / uTam - uVi.xy) * uVi.zw; c *= 1. - .50 * smoothstep(.25, 1.15, dot(v, v)); float t = trama4(p) - .5, L = max(max(c.r, c.g), c.b), q2 = floor(L * 26. + t + .5) / 26.; c *= L > .001 ? q2 / L : 0.; c = floor(c * 48. + t * .55 + .5) / 48.;
  if (uHeH.y > .5) { ivec2 q = px - ivec2(uHeR.xy); if (q.x >= 0 && q.y >= 0 && q.x < int(uHeR.z) && q.y < int(uHeR.w) && C.a < uHeH.x) { vec4 h = texelFetch(uHeT, q, 0); c = mix(c, h.rgb, h.a > .98 ? 1. : 0.) + (h.a < .98 ? h.rgb * h.a * .8 : vec3(0.)); } }
  o = vec4(clamp(c, 0., 1.), 1.); }`;
