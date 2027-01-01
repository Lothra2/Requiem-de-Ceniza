// La piedra de la mesa (mesa3d.ts): todo lo tallado es una sola altura. Con ella se ve la losa desde cualquier ojo (un rayo por punto), se le saca la luz de cada cirio con su sombra y se sabe dónde apoya cada cosa.
// Unidades de la losa: x a la derecha, y hacia abajo (como la pantalla), h hacia uno. La misma escala que el altar: un cirio mide medio punto de grueso.
import { RUIDO_GLSL } from './materia';
import { CAB, OJO_GLSL } from './sangre3d';
import { LETRA_GLSL, PERFIL_GLSL, ROCA_GLSL, SALE_GLSL } from './altar3d';
import { HAB_GLSL } from './hab_glsl';
import { PANO_GLSL } from './trato_glsl';

export const NN = 22, NG = 14, NV = 4;
/** Las formas de los nichos, en casillas, desde su centro. El hueco se lee solo. */
export const FORMA = { yelmo: 0, peto: 1, guantes: 2, cinto: 3, botas: 4, anillo: 5, amuleto: 6, arma: 7, escudo: 8, talisman: 9, collar: 10, barda: 11, huella: 12, sello: 13, cuna: 14, baston: 15, garras: 16, vela: 17, ballesta: 18 } as const;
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
  else if (t == 17) { d = caja(p - vec2(0., .22), vec2(.15, .22), .05); float y = p.y + .26; d = min(d, length(vec2(p.x * (1.5 + 1.1 * smoothstep(.10, -.34, y)), y)) - .20); d = min(d, caja(p - vec2(0., .43), vec2(.27, .05), .04)); }
  else if (t == 18) { d = seg(p, vec2(0., -1.05), vec2(0., 1.55)) - .13; d = min(d, abs(length((p - vec2(0., .28)) * vec2(1., 1.05)) - 1.28) - .09 + step(-.55, p.y) * .6); d = min(d, seg(a, vec2(0., -.52), vec2(.92, -.62)) - .05); d = smn(d, caja(p - vec2(0., 1.25), vec2(.22, .34), .10), .1); r = smoothstep(.06, .02, a.x) * step(-.8, p.y) * step(p.y, .8); }
  else { d = caja(p, vec2(1.), .30); }
  return d; }
`;
/** La altura de la losa. QUE: 0 el retablo, 1 la losa desde arriba, 2 el hueco del cuerpo, 3 la lasca de la ficha. Devuelve altura y de qué es: 0 piedra, 1 cuero, 2 sangre, 3 hierro, 4 cera, 6 correa, 7 brasa, 9 nada. */
export const F_ALTO = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform vec4 uR, uCu, uBo, uHo, uHp, uRe, uGr, uBor; uniform vec4 uNi[${NN}], uNj[${NN}], uGo[${NG}], uHe[3], uMo; uniform sampler2D uMol; uniform float uSt, uPt, uMk;
#if QUE == 4 || QUE == 5
uniform highp sampler2D uTal;
#endif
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
  if (uHo.y > .01) { /* (sin ancho no hay hornacina: el revés de la losa) el retablo: la hornacina ojival, honda, con su media cúpula; las archivoltas, los capiteles, las hojas del trasdós y la cruz */
    vec2 q = vec2(p.x - uHo.x, uHo.z - p.y); float d = ojiv(q, uHo.y, uHp.x), u = q.x / uHo.y, ab = p.y - uHo.w; 
    if (max(d, ab) < 0.) { float v = clamp(q.y / (uHp.x * 1.12), 0., 1.), ho = raiz(1. - u * u * .96 - v * v * .90); float ne = 0.; if (q.y > 0.) { float an = atan(q.x, q.y + uHp.x * .10); ne = bo(abs(fract(an * 1.60 + .5) - .5) * 1.0, 0., .10, .16) * smoothstep(0., .25, v); } else { ne = bo(abs(fract((u * .5 + .5) * 5. + .5) - .5), 0., .10, .10) * smoothstep(1., .8, abs(u)); } ne += bo(abs(q.y + .12), 0., .20, .16); h = -uHp.y * ho - .10 + ne * ho + base(p) * .5; }
    else if (ab < 0.) { float k = 0.; k += bo(d, .17, .16, .24) + bo(d, .72, .26, .34) + bo(d, 1.18, .11, .16); if (d > .33 && d < .46) k -= .20; if (d > .98 && d < 1.07) k -= .10; if (d < 1.36) { float ca = smoothstep(-.95, -.80, q.y) * smoothstep(.10, -.02, q.y), pi = smoothstep(-.95, -.7, ab); k = mix(k, .34 + .16 * abs(sin(d * 8. + q.y * 5.)) * step(q.y, -.12) + .10 * step(-.12, q.y), ca); k = mix(k, .42 - .12 * step(ab, -.55), pi); }
      if (q.y > 0. && d > 1.2 && d < 2.3) { float s = uHp.x * uHp.x / uHo.y, R = (s + uHo.y) * .5, c = (s - uHo.y) * .5, an = atan(q.y, abs(q.x) + c) * R; float t = (fract(an / 1.55) - .5) * 1.55; vec2 ho = vec2(t, d - 1.62); float hj = length(ho * vec2(1., .8)) - .30 + .10 * sin(atan(ho.y, ho.x) * 5.); if (abs(q.x) > .55) k = max(k, .42 * domo(hj, .30) / .30); }
      { vec2 f = vec2(q.x, q.y - uHp.x - 1.35); float cr = min(caja(f, vec2(.13, 1.0), .05), min(length(f - vec2(0., .95)) - .27, length(vec2(abs(f.x) - .46, f.y - .42)) - .25)); cr = min(cr, caja(f - vec2(0., .42), vec2(.44, .11), .05)); if (cr < 0.) k = max(k, .40 * domo(cr, .16) / .16 + .1); }
      h += k; } }
#elif QUE == 1
  { /* la losa desde arriba: la pila parada, con las molduras del altar */ float s = sdOjo((p - uHo.xy).yx / uHo.z) * uHo.z; h += perfil(s) - .3; if (s < -.02 && h < uHo.w) { h = uHo.w; id = 2.; } float g = s - 1.0; mar = s; }
#elif QUE == 2
  { /* el hueco del cuerpo: el molde de cada uno (mesa_molde.ts), con su bulto al revés. uHo: el eje, la coronilla y el alto; uMo: la caja del molde, en cuerpos */ vec2 c = (p - uHo.xy) / uHo.z; float d, rel = .45; if (uMo.z > 0.) { vec2 u = (c - uMo.xy) / uMo.zw, w = clamp(u, vec2(.004), vec2(.996)); vec4 m = texture(uMol, w); d = ((.5 - m.r) * uMk + length((u - w) * uMo.zw)) * uHo.z; rel = m.g; } else d = cuerpo(vec2(c.x, c.y - .24) * 12.6) * uHo.z / 12.6;
    float k = smoothstep(.12, -.22, d); h = mix(h, -(.50 + 1.05 * rel) + base(p) * .40, k) + bo(d, .46, .24, .22) - .14 * smoothstep(.13, .0, abs(d - .85)) + bo(d, 1.08, .12, .10); mar = d; }
#elif QUE == 4 || QUE == 5
  { /* las habilidades (y el trato, con lo que pintó trato_lamina.ts): lo que talló el cincel (hab_talla.ts). r: cuánto sube, g: de qué es, b: cuánta piedra áspera le queda, a: por dónde late la brasa */ vec4 t = texelFetch(uTal, ivec2(gl_FragCoord.xy), 0); h = h * t.b + t.r; if (t.g > .5) id = t.g; mar = t.a; }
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
  if (uCu.z > uCu.x) { float d, f = cuero(p, d); if (d < 0.) { float l = 9.; vec2 g = (p - uBo.xy) / (uBo.z * vec2(1., uSt)); if (g.x > -.02 && g.y > -.02 && g.x < uBo.w + .02 && g.y < 5.02) { vec2 k = abs(fract(g + .5) - .5) * uBo.z; l = min(k.x, k.y); f -= .016 * exp(-l * l * 70.); } h = max(h * .35 + f, f * .9); id = 1.; }
    for (int i = 0; i < 2; i++) { float x = p.x - (i == 0 ? uCu.x + uBor.y : uCu.z - uBor.y), an = uBor.z * .5; float t = max(abs(x) - an, max(uCu.y - uBor.w - p.y, p.y - uCu.y - uBor.w * 1.35)); if (t < 0.) { h = max(h, 0.) * .6 + .34 + .10 * raiz(1. - pow(x / an, 2.)) - .05 * exp(-pow((abs(x) - an * .72) / .05, 2.)); id = 6.; } vec2 q = vec2(x, p.y - uCu.y - uBor.w * .30); float he = abs(caja(q, vec2(an * 1.5, an * 1.15), .16)) - .10; he = min(he, seg(q, vec2(0., -an * 1.1), vec2(0., an * .9)) - .07); if (he < 0.) { h = .66 + domo(he, .10) * 1.6; id = 3.; } float cl = length(vec2(x, p.y - uCu.y + uBor.w * .74)) - .17; if (cl < 0.) { h = .50 + domo(cl, .17); id = 3.; } } }
  /* por la izquierda se acaba: el borde mordido */
  if (uBor.x != 0.) { /* (con la cifra al revés, por la derecha: los paneles que van a la izquierda) */ float e = (uBor.x > 0. ? p.x - uBor.x : -uBor.x - p.x) - (rn(vec2(p.y * .55, 5.)) - .5) * 1.3 - (rn(vec2(p.y * 2.1, 9.)) - .5) * .45 - .8 * smoothstep(.70, .82, rn(vec2(p.y * .31, 40.))); if (e < 1.2) h -= .75 * pow(1. - clamp(e / 1.2, 0., 1.), 2.); if (e < 0.) { h = -6.; id = 9.; } }
#if QUE == 3
  { vec2 q = abs(p - (uR.xy + uR.zw * .5)) - uHp.xy; float e = -(length(max(q + .5, 0.)) + min(max(q.x, q.y) + .5, 0.) - .5) - (rn(p * .55 + 5.) - .2) * 1.0 - (rn(p * 2.1 + 9.) - .5) * .45 - .9 * smoothstep(.68, .80, rn(p * .33 + 40.)); if (e < 1.0) h -= .70 * pow(1. - clamp(e, 0., 1.), 2.); if (e < 0.) { h = -6.; id = 9.; } }
#endif
  o = vec4(h, id, fo, mar); }`;
/** Lo que se apoya encima: cada cosa levanta la altura con su grueso. */
export const F_SUMA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uA, uIT, uIG; void main() { ivec2 q = ivec2(gl_FragCoord.xy); vec4 a = texelFetch(uA, q, 0); float al = texture(uIT, vUv).a; vec4 g = texture(uIG, vUv); if (al > .62 && a.g < 8.5) { float b = g.g > .5 ? max(a.r, -.12) : a.r; o = vec4(b + g.r * 1.5 + .04, 8., a.r, a.b); } else o = vec4(a.r, a.g, a.r, a.b); }`;

/** Lo que se ve: un rayo por punto contra la altura, y de qué está hecho lo que toca. */
export const F_VE = /* glsl */ `${CAB} uniform sampler2D uA, uIT, uA0; uniform vec4 uR; uniform mat4 uInv, uVP; uniform mat3 uM, uMi; uniform vec4 uVl[${NV}], uCu, uBo, uBor, uBa[5]; uniform float uSt, uHum; uniform vec2 uTop; ${SALE_GLSL}
#if QUE == 5
uniform sampler2D uPin;
#endif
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
  vec2 u = vec2(p.x, -p.y); float asp = .5, metal = 0., pasa = 0., br = 0., gr = rn(u * 13.), vena = 0.; vec3 c;
  float hol = 0.; for (int i = 0; i < ${NV}; i++) if (uVl[i].w > .01) { vec2 v = p - uVl[i].xy; float s = -v.y; if (s > -.4) hol += exp(-pow(v.x / (.42 + .17 * s), 2.)) * exp(-s * .16) * smoothstep(-.4, 1.2, s); }
#if QUE == 5
${PANO_GLSL}
#endif
  if (q == 8) { vec4 it = texture(uIT, (p - uR.xy) / uR.zw); c = it.rgb; float l = dot(c, vec3(.3, .59, .11)), s = max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b); vec2 uv = (p - uR.xy) / uR.zw, ez = 1. / vec2(textureSize(uIT, 0)); float lx = dot(texture(uIT, uv + vec2(ez.x, 0.)).rgb - texture(uIT, uv - vec2(ez.x, 0.)).rgb, vec3(.33)), ly = dot(texture(uIT, uv + vec2(0., ez.y)).rgb - texture(uIT, uv - vec2(0., ez.y)).rgb, vec3(.33)); n = normalize(vec3(n.xy * .62 - vec2(lx, ly) * .85, n.z + .25)); metal = .35 * smoothstep(.20, .05, s) * smoothstep(.2, .5, l); asp = mix(.52, .30, metal * 2.); c = pow(c, vec3(.88)) * 1.10; br = .020; ao = mix(ao, 1., .75); }
  else if (q == 1 || q == 6) { /* cuero viejo: engrasado en lo hondo, pelado en los filos y en los dobleces */ float f = fb(u * .7), g = rn(u * 5.), pe = smoothstep(.05, .45, cu) * (.5 + .6 * g), ma = smoothstep(.58, .70, fb(u * .45 + 19.)); c = mix(vec3(.262, .166, .108), vec3(.430, .292, .190), f * .7 + g * .35) * (.82 + .30 * rn(u * 11.)); if (q == 6) c *= .74; c = mix(c, vec3(.66, .48, .31), pe * .75); c = mix(c, vec3(.135, .066, .044), clamp(-cu * 1.1, 0., .65)); c = mix(c, c * vec3(.62, .45, .42), ma * .7); asp = mix(.50, .72, f) - .16 * ma; n = normalize(n + vec3((rn(u * 7.) - .5) * .30, (rn(u * 7. + 5.) - .5) * .30 - (q == 1 ? uHum : 0.), 0.));
    if (q == 1) { vec2 ce = (uCu.xy + uCu.zw) * .5, m = (uCu.zw - uCu.xy) * .5; float d = caja(p - ce, m, 1.1) + (fb(p * .42 + 3.) - .5) * .9 + (rn(p * 1.7) - .5) * .20; c *= mix(.55, 1., smoothstep(.0, -.55, d)); /* la costura: hilo de cáñamo, puntada por puntada */ float w = abs(d + .86); vec2 v = abs(p - ce) - m; float s = v.x > v.y ? p.y : p.x; if (w < .10 && fract(s * 1.15) < .62) { c = mix(vec3(.62, .52, .36), vec3(.40, .31, .20), g) * mix(1., .6, smoothstep(.04, .10, w)); n = normalize(vec3(n.xy + .5 * sin(fract(s * 1.15) / .62 * 3.14159 * 2.), n.z)); asp = .8; } else if (w < .20) c *= .62; } }
  else if (q == 3) { c = mix(vec3(.30, .27, .23), vec3(.46, .38, .26), rn(u * 3.)) * (.8 + .4 * gr); metal = .85; asp = .36 + .2 * rn(u * 6.); c = mix(c, vec3(.24, .10, .05), smoothstep(.55, .75, fb(u * 2.4)) * .7); }
  else if (q == 4) { c = mix(vec3(.52, .48, .42), vec3(.76, .72, .65), rn(u * 3. + 2.)); asp = .34; pasa = .5; br = .006; c = mix(c, vec3(.36, .27, .19), .22 * fb(u * 2.)); }
  else if (q == 2) { c = vec3(.150, .006, .007); asp = .07; n = vec3(0., 0., 1.); br = 0.; pasa = 0.; metal = 0.; ao = mix(ao, 1., .5); }
  else if (q == 7) { float f = rn(u * 4.) * .6 + rn(u * 9.) * .4; c = mix(vec3(.9, .16, .03), vec3(1., .62, .20), f * f); br = .30 + .5 * f * f; asp = .9; }
#if QUE == 4
  else if (q == 10) { /* cobre: bruñido donde lo tocan, verde donde no */ float f = rn(u * 2.6), ve = smoothstep(.52, .74, fb(u * 1.15 + 9.)) * smoothstep(.55, -.05, cu); c = mix(vec3(.335, .190, .130), vec3(.560, .360, .250), f * .6 + gr * .3); c = mix(c, vec3(.165, .33, .275), ve * .78); c = mix(c, vec3(.060, .034, .028), clamp(-cu * 1.1, 0., .7)); c = mix(c, vec3(.86, .66, .50), smoothstep(.25, .9, cu) * .55); metal = .62 * (1. - ve * .8); asp = mix(.30, .72, ve) + .10 * gr; }
  else if (q == 11) { /* vidrio soplado, con sus burbujas */ float bu = smoothstep(.80, .90, rn(u * 3.1)); c = mix(vec3(.052, .066, .062), vec3(.105, .130, .118), gr * .5 + bu * .5); asp = .08; n = normalize(n + vec3(rn(u * 1.7) - .5, rn(u * 1.7 + 7.) - .5, 0.) * .10); ao = mix(ao, 1., .45); br = .004; }
#endif
  else { /* piedra: la del altar. Los filos gastados a hueso, y en las juntas hollín, cera y sangre vieja */ float a1 = fb(u * .55 + 2.), b1 = fb(u * 2.2 + 13.); c = roca(u, a1, b1, gr, asp); vec2 g = vec2(fb(u * 2.3 + vec2(.05, 0.)) - fb(u * 2.3 - vec2(.05, 0.)), fb(u * 2.3 + vec2(0., .05)) - fb(u * 2.3 - vec2(0., .05))) * 1.6; n = normalize(n + vec3(-g.x - (gr - .5) * .20, g.y + (rn(u * 13. + 5.) - .5) * .20, 0.) * mix(1., .4, smoothstep(.5, 1.5, abs(cu))));
    c = mix(c, vec3(.66, .63, .58), smoothstep(.10, .75, cu) * (.30 + .45 * gr)); c = mix(c, vec3(.115, .036, .032), smoothstep(.06, .60, -cu) * .80); asp = mix(asp, .30, smoothstep(.06, .60, -cu) * .6);
    float z = fb(vec2(u.x * 1.7 + (rn(u * vec2(2., 1.1)) - .5) * .5, u.y * .10 + 7.)), sec = smoothstep(.55, .66, z + (fb(vec2(u.x * .25, 21.)) - .5) * .35) * smoothstep(.75, .35, rn(vec2(u.x * .9, u.y * .13 + 4.))); c = mix(c, vec3(.150, .042, .037), sec * .50); asp = mix(asp, .26, sec); c = mix(c, vec3(.050, .044, .042), clamp(hol, 0., 1.) * .62); br = .004; /* las fajas de las palabras: la piedra pulida por las manos */ for (int i = 0; i < 5; i++) { vec4 b = uBa[i]; if (b.w <= b.y) continue; vec2 e = min(p - b.xy, b.zw - p); float k = smoothstep(-.10, .45, min(e.x, e.y)); if (k > 0.) { c = mix(c, mix(vec3(.176, .162, .150), vec3(.262, .244, .226), fb(u * vec2(.7, 2.2) + 5.)) * (.90 + .16 * gr), k * .86); n = normalize(mix(n, vec3(0., 0., 1.), k * .55)); br = mix(br, .012, k); } }
#if QUE == 2
    { vec4 a0 = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0); float f = a0.a, ad = smoothstep(-.3, -.8, h) * smoothstep(.1, -.3, f); c = mix(c, mix(vec3(.115, .036, .034), vec3(.190, .066, .054), b1), ad * .80); asp = mix(asp, .24, ad * .7); if (f < -.06) { float v1 = abs(fb(u * vec2(1.05, .72) + vec2(40., 3.)) - .5), v2 = abs(fb(u * 2.1 + 7.) - .5); vena = clamp(smoothstep(.034, .0, v1) + .42 * smoothstep(.026, .0, v2), 0., 1.) * smoothstep(-.06, -.34, f); } }
#endif
#if QUE == 4
    { float gg = .84 + .30 * gr; if (q == 0) c *= .84; if (q == 12) { /* lo tallado: la misma piedra, pasada por las manos */ c = mix(c, mix(vec3(.285, .270, .252), vec3(.425, .400, .365), b1) * gg, .66); c = mix(c, vec3(.76, .71, .62), smoothstep(.12, .80, cu) * .52); c = mix(c, vec3(.070, .044, .040), smoothstep(.12, .70, -cu) * .62); asp = mix(asp, .44, .5); } else if (q == 13) { c = mix(c, mix(vec3(.245, .232, .222), vec3(.345, .326, .306), a1) * gg, .80); c = mix(c, vec3(.80, .74, .64), smoothstep(.10, .70, cu) * .50); c = mix(c, vec3(.045, .030, .028), smoothstep(.10, .65, -cu) * .70); asp = .40; } else if (q == 14) { c = vec3(.060, .030, .028) * gg; asp = .22; br = 0.; } else if (q == 15) { c *= .30; asp = .62; br = 0.; } float late = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).a; vena = late; c = mix(c, vec3(.070, .036, .033), clamp(late, 0., 1.) * .7); }
#endif
#if QUE == 3
    { float t = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).a; if (t > 0.) c = mix(c, vec3(.120, .112, .112) * (.8 + .4 * b1), smoothstep(0., .25, t) * .84); }
#endif
#if QUE == 1
    { float s = texelFetch(uA0, ivec2((p - uR.xy) / uR.zw * vec2(textureSize(uA0, 0))), 0).a; c *= .84; float can = smoothstep(.70, .78, s) * smoothstep(1.10, 1.02, s), fre = smoothstep(.10, -.12, s) + smoothstep(.60, .72, fb(u * 1.6 + 47.)) * smoothstep(1.1, .3, s); fre = clamp(fre + can * .9, 0., 1.); c = mix(c, vec3(.30, .014, .016), fre * .85); asp = mix(asp, .13, fre); }
#endif
  }
  sale(c, asp, normalize(uM * n), ao, metal, pasa, br); g2.a = vena; }`;

/** La luz quieta: por cada cirio, cuánto llega a cada punto con la llama ladeada a un lado y al otro (así la sombra se mueve con ella sin volver a calcularla), y aparte lo frío que baja de lo alto. */
export const F_LUZ = /* glsl */ `${CAB} layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; layout(location = 2) out vec4 o2; layout(location = 3) out vec4 o3; uniform sampler2D uG0, uG1, uG2, uD, uA; uniform vec4 uR; uniform mat4 uInv; uniform mat3 uMi; uniform vec4 uVl[${NV}], uVb[${NV}]; uniform vec3 uEje, uLa, uLunaD, uLunaC, uCielo, uSuelo, uArr; uniform float uAl, uTop;
${RUIDO_GLSL}
float alt(vec2 p) { return texture(uA, (p - uR.xy) / uR.zw).r; }
float sombra(vec3 P, vec3 L, float rl, float tr) { vec3 d = L - P; float l = length(d); vec3 u = d / l; float tm = u.z > .001 ? min(l, (uTop - P.z) / u.z) : l, s = 1., an = rl / l; for (int i = 0; i < 26; i++) { float f = (float(i) + tr) / 26.; f = .035 + f * f * .965; float t = tm * f; vec3 q = P + u * t; float e = alt(q.xy) - q.z; s = min(s, .5 - .5 * clamp(e / (t * an + .035), -1., 1.)); if (s < .01) return 0.; } return s; }
/* lo que tapa la cera de cada cirio: el tramo más cercano entre el rayo y su eje */
float tapa(vec3 P, vec3 L) { float s = 1.; for (int j = 0; j < ${NV}; j++) { if (uVl[j].w < .01) continue; vec3 a = uVb[j].xyz, b = uVl[j].xyz - uEje * .75; float r = uVb[j].w; vec3 d1 = L - P, d2 = b - a, w = P - a; float A = dot(d1, d1), E = dot(d2, d2), F = dot(d2, w), k0 = clamp(F / E, 0., 1.); if (length(w - d2 * k0) < r * 1.55) continue; float C = dot(d1, w), B = dot(d1, d2), de = A * E - B * B, s1 = clamp(de > 1e-4 ? (B * F - C * E) / de : 0., 0., 1.), t1 = clamp((B * s1 + F) / E, 0., 1.); s1 = clamp((B * t1 - C) / A, 0., 1.); float d = length(P + d1 * s1 - a - d2 * t1); s = min(s, smoothstep(r * .72, r * 1.25, d)); } return s; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; if (d >= 1.) { o0 = o1 = o2 = o3 = vec4(0.); return; } vec4 q = uInv * vec4(vec3(vUv, d) * 2. - 1., 1.), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec3 P = uMi * (q.xyz / q.w), n = normalize(uMi * (B.xyz * 2. - 1.)); P += n * .045; float ao = B.a, tr = h12(vec2(px)), pasa = C.g; vec4 r0 = vec4(0.), r1 = vec4(0.), r3 = vec4(0.); vec3 Pa = P + vec3(0., 0., .32);
  for (int i = 0; i < ${NV}; i++) { if (uVl[i].w < .01) continue; for (int k = 0; k < 2; k++) { vec3 L = uVl[i].xyz + uLa * (k == 0 ? -.30 : .30), v = L - P; float l2 = dot(v, v), nl = dot(n, v) / sqrt(l2); nl = mix(max(nl, 0.), max(nl * .6 + .4, 0.), pasa); float s = nl > .001 ? sombra(P, L, .30, tr) * tapa(P, L) : 0.; float r = uVl[i].w * nl / (1. + l2 / uAl) * s; if (k == 0) r0[i] = r; else r1[i] = r; } r3[i] = sombra(Pa, uVl[i].xyz, .34, tr) * tapa(Pa, uVl[i].xyz); }
  o0 = r0; o1 = r1; o3 = r3; vec3 lu = uLunaC * max(dot(n, uLunaD), 0.) * sombra(P, P + uLunaD * 30., 2.6, tr); o2 = vec4(lu + mix(uSuelo, uCielo, dot(n, uArr) * .5 + .5) * ao, ao); }`;

/** Lo que se apoya encima, vivo: cada cosa es un cuadro con su foto. Sale su color, y hacia dónde mira, hasta qué altura llega y cuánto está despegada de la piedra. Con eso echa su sombra y recibe la luz sin volver a calcular nada quieto. */
export const V_COSA = /* glsl */ `precision highp float; in vec2 position; in vec4 sitio, foto, vida; /* centro y tamaño en puntos desde abajo; su lugar en la hoja; alzada, ladeo, clase (1: no la puede llevar), clara */ uniform vec2 uTam; out vec2 vF; flat out vec4 vR, vV; void main() { float c = cos(vida.y), s = sin(vida.y); vec2 q = position * sitio.zw; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); vec2 p = sitio.xy + q; vF = vec2(position.x + .5, .5 - position.y) * foto.zw; vR = foto; vV = vida; gl_Position = vec4(p / uTam * 2. - 1., 0., 1.); }`;
export const F_COSA = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec2 vF; flat in vec4 vR, vV; layout(location = 0) out vec4 a; layout(location = 1) out vec4 b; uniform sampler2D uC, uN; void main() { ivec2 q = ivec2(vR.xy) + clamp(ivec2(floor(vF)), ivec2(0), ivec2(vR.zw) - 1); vec4 c = texelFetch(uC, q, 0); if (c.a < .6) discard; vec4 n = texelFetch(uN, q, 0); float l = dot(c.rgb, vec3(.3, .59, .11)); vec3 k = mix(c.rgb, vec3(.62, .17, .13) * (l * 1.05 + .05), vV.z * .78) * (1. + vV.w); a = vec4(clamp(k, 0., 1.), 1.); b = vec4(n.rg, clamp(n.b + vV.x / 1.5, .012, 1.), vV.x / 1.5); }`;

/** La sombra de alguien en lo que tenga detrás, mirada desde la llama. */
const SUYA = /* glsl */ `float suSombra(sampler2D S, mat4 M, vec3 W, float gr, float an) { vec4 q = M * vec4(W, 1.); if (q.w <= 0.) return 1.; vec3 c = q.xyz / q.w * .5 + .5; if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.; float s = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 2.399 + .7 * float(int(gl_FragCoord.x + 2. * gl_FragCoord.y) & 3), r = sqrt((float(i) + .5) / 6.) * an; float d = textureLod(S, c.xy + vec2(cos(a), sin(a)) * r, 0.).r; s += d < c.z - gr ? 0. : 1.; } return s / 6.; }`;
/** Cada cuadro: lo quieto por lo que arde ahora. Sale en luz lineal. */
/** La luz que derrama cada rareza (`luz`, de cosas3d.ts) sobre lo que tiene debajo: manchas chicas que se suman en una lámina a la mitad. `vida.x`: cuánta, `vida.y`: ya alzada se abre y se aclara. */
export const V_RARA = /* glsl */ `precision highp float; in vec2 position; in vec4 sitio, foto, vida; uniform vec2 uTam; out vec2 vU; flat out vec2 vK; void main() { vU = (foto.xy + .5 + (vec2(position.x, -position.y) + .5) * (foto.zw - 1.)) / 512.; vK = vida.xy; gl_Position = vec4((sitio.xy + position * sitio.zw) / uTam * 2. - 1., 0., 1.); }`;
export const F_RARA = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vU; flat in vec2 vK; out vec4 o; uniform sampler2D uC; void main() { o = vec4(texture(uC, vU).rgb * vK.x, 1.); }`;
export const F_JUNTA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uG0, uG1, uG2, uD, uL0, uL1, uL2, uL3, uHeT, uS0, uS1, uA, uIa, uIb; uniform mat4 uInv, uSm0, uSm1; uniform mat3 uMi; uniform vec4 uVl[${NV}], uVk[${NV}], uLe[6], uHeR, uR, uBo, uCe[2], uCeC[2], uNt[2], uNtC[2], uPo[3], uBr; uniform vec3 uLeC[6], uOjoC, uCol, uTin[${NV}]; uniform float uT, uHeV, uSh, uCo, uPu, uSt, uCu, uAl, uFi; uniform sampler2D uRa; uniform vec2 uTam; uniform vec4 uZo[4], uZs; /* dónde hay palabras, y hasta dónde llega la sombra de él (puntos) */
${RUIDO_GLSL}
${LETRA_GLSL}
${SUYA}
bool en(ivec2 p, vec4 z) { return float(p.x) >= z.x && float(p.y) >= z.y && float(p.x) < z.z && float(p.y) < z.w; }
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
float trama4(vec2 p) { ivec2 q = ivec2(p) & 3; int a = q.x ^ q.y; return (float(((a & 1) << 3) | ((q.y & 1) << 2) | (a & 2) | ((q.y & 2) >> 1)) + .5) / 16.; }
#ifndef SOLA /* (SOLA: las losas donde no se apoya nada, las habilidades, el personaje y las lascas. Sin esto piden 19 texturas y un iPhone da 16) */
/* lo que tapan las cosas apoyadas: se camina hacia la llama y se mira si a esa altura hay algo */
float tapan(ivec2 px, vec3 v, float h0, float tr) { vec2 dir = vec2(v.x, -v.y) / max(v.z, .9) * uPu; float s = 0., t = .035; for (int k = 0; k < 6; k++) { float q = t * (.82 + .36 * tr); vec4 b = texelFetch(uIb, clamp(px + ivec2(round(dir * q)), ivec2(0), ivec2(uTam) - 1), 0); if (b.b > 0.) s = max(s, smoothstep(-.02, .07, b.b * 1.5 - h0 - q) * step(b.a * 1.5, h0 + q + .03)); t = t * 1.62 + .012; } return s; }
#endif
const float RARA = 2.1;
${HAB_GLSL}
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; if (d >= 1.) { o = vec4(0., 0., 0., 1.); return; } vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0), l0 = texelFetch(uL0, px, 0), l1 = texelFetch(uL1, px, 0), am = texelFetch(uL2, px, 0), q = uInv * vec4(vec3(vUv, d) * 2. - 1., 1.); vec3 W = q.xyz / q.w, P = uMi * W, nw = normalize(B.xyz * 2. - 1.), n = uMi * nw, V = normalize(uOjoC - P), alb = A.rgb; float asp = A.a, metal = C.r, br = C.b * 6., tr = trama4(gl_FragCoord.xy), ao = 1.;
#ifdef PILA
  bool san = A.a < .09 && A.r > A.g * 8.;
#endif
  vec4 ib = vec4(0.), l3 = vec4(0.); bool co = false;
#ifndef SOLA
  if (uCo > .5) { ib = texelFetch(uIb, px, 0); co = ib.b > 0.; if (co) { l3 = texelFetch(uL3, px, 0); } else { /* donde apoya, lo de abajo no ve el cielo */ float c = 0.; for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + .4, r = i < 3 ? 1.6 : 3.1; vec4 b = texelFetch(uIb, clamp(px + ivec2(round(vec2(cos(a) * r, sin(a) * r + 1.))), ivec2(0), ivec2(uTam) - 1), 0); c += step(.001, b.b) * smoothstep(.30, .0, b.a * 1.5); } ao = 1. - .095 * c; } }
#endif
  float cal = 1.; if (!co && (en(px, uZo[0]) || en(px, uZo[1]) || en(px, uZo[2]) || en(px, uZo[3]))) { /* las palabras cavadas: un surco oscuro con el filo de abajo apenas gastado, y lo que se llena */ vec4 l, e, q2; float ll, h = sup(px, l, e, ll); int due = int(l.b * 255. + .5); if (l.r > .34 && due >= 60 && due < 96) { /* los números van incrustados: hueso, o el color de lo que dicen */ vec3 t = due == 70 || due == 64 ? vec3(1., .66, .36) : due == 71 || due == 65 ? vec3(.62, .84, 1.) : due == 72 || due == 66 ? vec3(1., .90, .46) : due == 73 || due == 67 ? vec3(.66, .92, .46) : due == 74 ? vec3(1., .76, .32) : due >= 84 && due < 88 ? vec3(.64, .74, 1.) : due == 94 ? vec3(.74, .63, .46) : vec3(.96, .88, .71); t *= .92 + .10 * rn(vec2(px) * .9); alb = t; br = .30; asp = .5; metal = 0.; cal = .7; if (letra(px + ivec2(0, 1)).r < .34) { alb *= 1.08; } if (e.z > .001) { alb = mix(alb, vec3(1., .74, .42), e.z); br += .34 * e.z; } if (e.y > .001) { alb = mix(alb, vec3(.86, .20, .13), e.y); br += .12 * e.y; } }
    else if (l.r > .004 && due >= 20 && due < 26 && C.g > .4) { /* (lo que va por la piedra no pasa por encima de la cera) */ } else if (l.r > .34 && due >= 20 && due < 26) { /* los canales por donde baja la sangre de la Marca: oscura y mojada, con la luz encima. Solo arde cuando pasa un punto */ float on = rn(vec2(px) * .23 + vec2(0., uT * 2.1)); metal = 0.; if (ll > 0. && (h > .05 || -l.r <= h - .0005)) { alb = mix(mix(vec3(.34, .014, .013), vec3(.66, .045, .032), on), vec3(1., .56, .24), e.z); asp = .09; br = .045 + .07 * on + 1.15 * e.z; cal = .75; n = normalize(n + vec3((on - .5) * .5, .25, 0.)); } else { alb = vec3(.060, .020, .018); asp = .7; br = 0.; cal = .5; } }
    else if (l.r > .004) { float se = clamp(e.w, 0., 1.), cara = 0.; if (l.r > .34) { float u1 = letra(px + ivec2(0, 1)).r, d1 = letra(px - ivec2(0, 1)).r, i1 = letra(px - ivec2(1, 0)).r, r1 = letra(px + ivec2(1, 0)).r, lu = (u1 - d1) * .85 + (i1 - r1) * .55; cara = smoothstep(.10, .50, lu); /* (un trazo de un punto de ancho es todo cara: si no, la letra chica se leía doble) */ if (max(u1, d1) < .34 || max(i1, r1) < .34) cara = max(cara, .94); alb = mix(vec3(.030, .012, .011), vec3(1., .80, .53), cara); br = (due >= 5 && due <= 7 ? 1.0 : .30) * cara; cal = mix(.12, 1.15, cara); metal = 0.; asp = .9; if (cara < .5 && l.r > .70 && lu > -.35) { /* la sangre quieta del fondo */ alb = vec3(.47, .030, .026); asp = .16; br = .11 + .05 * se; cal = .55; } } if (ll > 0. && (h > .05 || -l.r <= h - .0005)) { float hx = letra(px + ivec2(1, 0)).r - letra(px - ivec2(1, 0)).r, hy = letra(px + ivec2(0, 1)).r - letra(px - ivec2(0, 1)).r, lu = -hx * .46 + hy * .89, bri = smoothstep(.34, .06, l.r) * smoothstep(0., .3, -lu), pa = smoothstep(.12, .0, abs(fract(float(px.x) * .011 - uT * .22) - .5)); alb = mix(mix(vec3(.90, .065, .050), vec3(1., .56, .46), clamp(bri * .5 + pa * .35, 0., 1.)), vec3(1., .66, .50), cara * .66); br = (due >= 5 && due <= 7 ? 1.8 : .78) + .25 * pa; asp = .1; cal = .6; if (e.z > 0.) { alb = mix(alb, vec3(1., .78, .46), e.z); br += 1.1 * e.z; } } }
    else { float bo = labio(px, q2); if (bo > 0.) { int du = int(q2.b * 255. + .5); float lle = llena(q2); if (du >= 20 && du < 26) { if (C.g < .4) alb *= bo < .75 ? .42 : 1.25; } else if (du >= 60 && du < 96) { alb *= bo < .75 ? .26 : .40; br = 0.; cal = .6; } else if (bo > .75) { /* el labio de abajo, encendido por la vela */ alb = mix(vec3(.80, .64, .43), vec3(1., .58, .44), lle); br = du >= 5 && du <= 7 ? .80 : mix(.20, .50, lle); cal = 1.05; asp = .8; } else { alb *= .30; br = 0.; cal = .5; } } } }
#ifdef HAB
  float suya = 0.; vec3 luzS = vec3(0.); corre4(P, px, alb, asp, metal, br, cal, n, suya); luzS = luz4(vUv, n);
#endif
  /* el cuero contesta: los cuadros que no se ven hasta que hacen falta, dónde va a caer lo que llevas, y el nicho que lo recibe */
  vec3 ilu = vec3(0.); if (uCu > .004 || uNt[0].w > .004 || uNt[1].w > .004 || uCeC[0].w > .004 || uCeC[1].w > .004) { vec4 al4 = texture(uA, (P.xy - uR.xy) / uR.zw); vec2 g = (P.xy - uBo.xy) / (uBo.z * vec2(1., uSt)); if ((abs(al4.g - 1.) < .3 || abs(al4.g - 23.) < .3) && g.x > -.05 && g.y > -.05 && g.x < uBo.w + .05 && g.y < uFi + .05) { vec2 f = abs(fract(g + .5) - .5) * uBo.z; float l = min(f.x, f.y) * uPu, li = smoothstep(1.05, .45, l), lo = smoothstep(.75, 1.25, l) * smoothstep(2.3, 1.5, l); if (!co) alb *= mix(1., .36, li * uCu) * (1. + .34 * lo * uCu); for (int k = 0; k < 2; k++) if (uCeC[k].w > .004) { vec2 a = g - uCe[k].xy, b = uCe[k].zw - g; float e = min(min(a.x, a.y), min(b.x, b.y)); if (e > -.03) ilu += uCeC[k].rgb * uCeC[k].w * (.30 + .95 * exp(-max(e, 0.) * 5.5) + .5 * smoothstep(.06, .0, abs(e))) * (co ? .35 : 1.); } }
    for (int k = 0; k < 2; k++) if (uNt[k].w > .004) { float r = length((P.xy - uNt[k].xy) / uNt[k].z); if (r < 1.5) { float e = al4.b; ilu += uNtC[k].rgb * uNt[k].w * smoothstep(1.5, .9, r) * (1.25 * exp(-pow(e / .085, 2.)) + .34 * smoothstep(.05, -.35, e) + .22 * exp(-max(e, 0.) * 4.)) * (co ? .5 : 1.); } } }
#ifndef SOLA
  if (co) { vec4 ia = texelFetch(uIa, px, 0); alb = ia.rgb; n = normalize(vec3(ib.rg * 2. - 1., .72)); asp = .44; metal = 0.; br = .055; P.z += ib.b * 1.5; V = normalize(uOjoC - P); }
#endif
  vec3 al = lin(clamp(alb, 0., 1.)), Li = am.rgb * ao * (co ? 1.5 : 1.), S = vec3(0.), aire = vec3(0.); vec2 so = vec2(1.); if (uSh > .5 && en(px, uZs)) { so.x = suSombra(uS0, uSm0, W, .0020, .012); so.y = suSombra(uS1, uSm1, W, .0020, .012); if (C.g > .4 && A.r > .5) so = vec2(1.); }
#ifdef HAB
  Li += luzS * (1. - .6 * suya);
#endif
  for (int i = 0; i < ${NV}; i++) { if (uVk[i].x < .001) continue; vec3 v = uVl[i].xyz + vec3((uVk[i].y * 2. - 1.) * .3, 0., 0.) - P; float k; if (co) { float l2 = dot(v, v), iz = smoothstep(5., -2., v.x); k = uVl[i].w * (max(dot(n, v) / sqrt(l2), 0.) * mix(.22, .80, iz) + mix(.40, .22, iz)) / (1. + l2 / uAl) * l3[i] * uVk[i].x; k = k / (1. + k * .95); } else k = mix(l0[i], l1[i], uVk[i].y) * uVk[i].x; if (C.g > .4 && A.r > .42 && !co) k = .62 * k / (1. + k * 1.5); if (i == 0) k *= so.x; if (i == 1) k *= so.y;
#ifndef SOLA
    if (uCo > .5 && k > .004) k *= 1. - .90 * tapan(px, v, co ? ib.b * 1.5 : 0., tr);
#endif
    Li += uCol * uTin[i] * k * cal; if (k < .004 || asp > .78) continue; vec3 L = normalize(v), H = normalize(L + V); float a = asp * asp, nh = max(dot(n, H), 0.), g = nh * nh * (a * a - 1.) + 1.; S += uCol * uTin[i] * k * min(a * a / (3.14 * g * g + 1e-4), 26.) * mix(vec3(.05), al, metal) * mix(.5, 1.6, metal); }
  for (int i = 0; i < 6; i++) if (uLe[i].w > .001) { vec3 v = uLe[i].xyz - P; float l2 = dot(v, v); Li += uLeC[i] * uLe[i].w * 1.7 * (max(dot(n, v) / sqrt(l2 + .01), 0.) * .7 + .3) / (1. + l2 * .42); aire += uLeC[i] * uLe[i].w * .030 * exp(-dot(v.xy, v.xy) * .30); }
  vec3 rar = vec3(0.);
#ifndef SOLA
  if (uCo > .5) { vec3 ra = texture(uRa, vUv).rgb; if (ra.r + ra.g + ra.b > .004) { ra = ra * ra; ra.g *= mix(1., .95, smoothstep(.25, .8, min(ra.r, ra.g) / max(max(ra.r, ra.g), .001)) * step(ra.b, ra.r * .6)); float gra = clamp(dot(al, vec3(.4, .4, .2)) * 15., .35, 1.5); rar = (ra * (al * 2.2 + vec3(.15, .15, .95) * gra) + max(ra.b - max(ra.r, ra.g), 0.) * vec3(.06, .22, .30) * gra) * (co ? .10 : 1.) * RARA; } }
#endif
  vec3 c = al * Li * (1. - metal * .7) * (1. - .30 * clamp(rar.r + rar.g, 0., 1.) - .62 * smoothstep(.02, .16, rar.b - rar.r)) + S + al * br + aire + rar + ilu * (al * 2.2 + .035);
  /* las venas de la brasa: respiran desde el pecho */ if (uBr.w > .001 && C.a > .01 && !co) { float r = length((P.xy - uBr.xy) * vec2(1., .62)) / uBr.z, ve = C.a * exp(-r * r * 2.7) * (.78 + .34 * sin(uT * 1.7 - r * 4.2)); c += mix(vec3(1.3, .075, .012), vec3(1.7, .70, .17), clamp(ve * uBr.w * .9, 0., 1.)) * ve * uBr.w; }
  for (int k = 0; k < 3; k++) if (uPo[k].z >= 0. && uPo[k].z < 1.) { /* el polvo del cuero cuando algo cae en su sitio */ vec2 u = (vec2(px) + .5 - uPo[k].xy) / uPo[k].w; float e = floor(uPo[k].z * 4.) / 4., r = length(u * vec2(1., 1.35)), no = rn(vec2(px) * .30 + float(k) * 9. + e * 5.) * .65 + rn(vec2(px) * .71 + e * 3.) * .35, a = smoothstep(.34, .06, abs(r - (.86 + .55 * e))) * smoothstep(.30 + e * .50, .46 + e * .55, no); c = mix(c, vec3(.50, .40, .30) * (Li * .55 + .05), a * .72 * (1. - e * .55)); }
#ifdef PILA
  if (san) { /* la sangre quieta: un espejo oscuro. Lo que se ve en ella es él, y las llamas */ vec2 on = vec2(rn(P.xy * .9 + vec2(uT * .16, uT * .11)) - .5, rn(P.xy * .9 + vec2(7. - uT * .13, uT * .15)) - .5), o2 = vec2(rn(P.xy * 3.1 - uT * .21) - .5, rn(P.xy * 3.1 + 5. + uT * .19) - .5); vec2 g = on * .9 + o2 * .22; c = vec3(.0150, .0005, .0006) + vec3(.34, .014, .011) * pow(1. - am.a, 1.5) + vec3(.090, .0024, .0026) * smoothstep(.35, .75, fb(P.xy * .35 + on * .3)) * .30; vec3 nn = normalize(vec3(g * .10, 1.)); for (int i = 0; i < ${NV}; i++) if (uVk[i].x > .001) { vec3 R = reflect(-V, nn), v = uVl[i].xyz - P; float t = max(dot(v, R), 0.), dd = length(v - R * t); c += vec3(1.6, .72, .24) * uVk[i].x * (exp(-dd * dd * 9.) * 1.5 + exp(-dd * dd * .9) * .07); }
    ivec2 hq = px - ivec2(uHeR.xy) + ivec2(round(g * vec2(5.4, 3.0))); if (uHeV > 0. && hq.x >= 0 && hq.y >= 0 && hq.x < int(uHeR.z) && hq.y < int(uHeR.w)) { vec4 he = texelFetch(uHeT, hq, 0); float f = he.a * uHeV; vec3 hc = lin(he.rgb); float bri = smoothstep(.62, .80, rn(P.xy * vec2(.9, 3.6) + vec2(uT * .10, -uT * .22))) * .22; c = mix(c, hc * vec3(.76, .53, .47) + vec3(.022, .001, .001), f * (.95 - bri)); } c *= mix(.35, 1., am.a); }
#endif
  o = vec4(c, P.z); }`;
/** El héroe parado en la repisa: su cuerpo del mundo alumbrado por estas mismas llamas y por la brasa, con su propia sombra encima. Sale en la misma luz lineal que la piedra, así que lo que sigue (tonos, trama, resplandor) es lo mismo para todo. */
export const F_HEROE = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uG0, uG1, uG2, uDh, uD, uS0, uS1; uniform vec4 uHr; uniform mat4 uIh, uB, uInv, uSm0, uSm1; uniform mat3 uMi; uniform vec4 uVl[${NV}], uVk[${NV}], uLe[6]; uniform vec3 uLeC[6], uCol, uTin[${NV}], uVh, uLunaD, uLunaC, uCielo, uSuelo, uRel; uniform vec2 uTam; uniform float uAl, uTapa, uLat, uPies;
${SUYA}
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; } float ggx(float nh, float a) { float q = nh * nh * (a * a - 1.) + 1.; return a * a / (3.1416 * q * q); }
void main() { ivec2 pp = ivec2(gl_FragCoord.xy), px = pp - ivec2(uHr.xy); if (px.x < 0 || px.y < 0 || px.x >= int(uHr.z) || px.y >= int(uHr.w)) discard; float d = texelFetch(uDh, px, 0).r; vec2 uv = (vec2(pp) + .5) / uTam; { /* lo que está más acá que él (un cirio del borde) lo tapa */ float e = texelFetch(uD, pp, 0).r; if (e < 1.) { vec4 q = uInv * vec4(vec3(uv, e) * 2. - 1., 1.); if ((uMi * (q.xyz / q.w)).z > uTapa) discard; } }
  if (d >= 1.) { /* lo que brilla (la gema, el farol) deja su halo */ vec3 b = vec3(0.); for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + .5) / 10.), a = float(i) * 2.399 + float((pp.x + 2 * pp.y) & 3); ivec2 q = clamp(px + ivec2(vec2(cos(a), sin(a)) * r * uHr.w * .05), ivec2(0), ivec2(uHr.zw) - 1); if (texelFetch(uDh, q, 0).r < 1.) { float e = texelFetch(uG2, q, 0).b; if (e > .08) b += lin(texelFetch(uG0, q, 0).rgb) * e * (1. - r) * (1. - r); } } if (b.r + b.g + b.b < .004) discard; o = vec4(b * .9 * uLat, 0.); return; }
  vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec4 q = uIh * vec4(vec3((vec2(px) + .5) / uHr.zw, d) * 2. - 1., 1.); vec3 Ph = q.xyz / q.w, W = (uB * vec4(Ph, 1.)).xyz, P = uMi * W, n = normalize(uMi * (mat3(uB) * normalize(B.xyz * 2. - 1.))), V = normalize(uMi * (mat3(uB) * uVh)), alb = lin(A.rgb); alb /= 1. + max(alb.r, max(alb.g, alb.b)) * .40; float asp = clamp(A.a, .08, 1.), metal = C.r, pasa = C.g, ao = B.a, al = asp * asp, pie = smoothstep(.0, 1.5, Ph.y - uPies);
  ao *= mix(.45, 1., pie); vec3 f0 = mix(vec3(.040), alb, metal), dif = alb * (1. - metal), E = mix(uSuelo, uCielo, -n.y * .5 + .5) * 1.10 * ao + uRel * (max(dot(n, V), 0.) * .65 + .35) * ao, S = vec3(0.), Wn = W + mat3(uB) * (normalize(B.xyz * 2. - 1.) * .05);
  for (int i = 0; i < ${NV}; i++) { if (uVk[i].x < .001) continue; vec3 v = uVl[i].xyz + vec3((uVk[i].y * 2. - 1.) * .3, 0., 0.) - P; float l2 = dot(v, v); vec3 L = v / sqrt(l2); float k = uVl[i].w * uVk[i].x / (1. + l2 / uAl), nl = dot(n, L), s = i == 0 ? suSombra(uS0, uSm0, Wn, .0052, .009) : i == 1 ? suSombra(uS1, uSm1, Wn, .0052, .009) : 1., w = (max(nl * .90 + .10, 0.) + pasa * max(-nl * .5 + .15, 0.)) * mix(.16, 1., s); E += uCol * uTin[i] * k * w * mix(.5, 1., ao) * .80; vec3 H = normalize(L + V); S += uCol * uTin[i] * k * s * max(nl, 0.) * min(ggx(max(dot(n, H), 0.), max(al, .016)) * .25, 4.) * (f0 + (1. - f0) * pow(1. - max(dot(V, H), 0.), 5.)); vec3 R = reflect(-V, n); S += uCol * uTin[i] * k * .16 * pow(max(dot(R, L), 0.), mix(22., 3., asp)) * f0 * mix(.5, 2.4, metal) * ao; }
  for (int i = 0; i < 6; i++) if (uLe[i].w > .001) { vec3 v = uLe[i].xyz - P; float l2 = dot(v, v), nl = dot(n, v) / sqrt(l2 + .01); E += uLeC[i] * uLe[i].w * 1.5 * (max(nl, 0.) * .85 + .15) / (1. + l2 * .16); }
  /* lo frío de arriba le recorta el canto: no se funde con la pared */ { float fr = pow(1. - max(dot(n, V), 0.), 2.4), nl = max(dot(n, uLunaD), 0.); E += uLunaC * nl * ao * 1.1; S += uLunaC * fr * (.35 + nl) * 1.5 * ao; }
  { float m = max(E.r, max(E.g, E.b)); E *= 1.18 / (1. + m * .20); } /* (lo claro no se quema y lo oscuro se sigue leyendo) */
  vec3 col = dif * E + S + f0 * metal * E * .55; col += alb * C.b * 6. * uLat; o = vec4(col, 1.); }`;
/** Lo último: el héroe en su sitio, el resplandor de cada llama, y pocos colores con trama, como todo. */
export const F_FIN = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uC, uHeT, uD; uniform vec4 uHeR, uFl[9], uVi; uniform vec2 uTam, uHeH; uniform float uT, uExp, uPt, uOf;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
float trama4(vec2 p) { ivec2 q = ivec2(p) & 3; int a = q.x ^ q.y; return (float(((a & 1) << 3) | ((q.y & 1) << 2) | (a & 2) | ((q.y & 2) >> 1)) + .5) / 16.; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy) + ivec2(0, int(uOf)); vec2 p = vec2(px) + .5; vec4 C = texelFetch(uC, px, 0); vec3 c = C.rgb;
  for (int i = 0; i < 9; i++) if (uFl[i].w > .01) { vec2 d = (p - uFl[i].xy) / uFl[i].z; float l = dot(d, d); if (l > 420.) continue; c += vec3(.62, .26, .07) * uFl[i].w * (exp(-l * .16) * .26 + exp(-sqrt(l) * .42) * .045); }
  c *= uExp; c = pow(aces(c), vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)); c = mix(c, c * c * (3. - 2. * c), .40); c = max(c - .010, 0.) / .990; vec2 v = (p / uTam - uVi.xy) * uVi.zw; c *= 1. - .50 * smoothstep(.25, 1.15, dot(v, v)); float t = trama4(p) - .5, L = max(max(c.r, c.g), c.b), q2 = floor(L * 26. + t + .5) / 26.; c *= L > .001 ? q2 / L : 0.; c = floor(c * 48. + t * .55 + .5) / 48.;
  if (uHeH.y > .5) { ivec2 q = px - ivec2(uHeR.xy); if (q.x >= 0 && q.y >= 0 && q.x < int(uHeR.z) && q.y < int(uHeR.w) && C.a < uHeH.x) { vec4 h = texelFetch(uHeT, q, 0); c = mix(c, h.rgb, h.a > .98 ? 1. : 0.) + (h.a < .98 ? h.rgb * h.a * .8 : vec3(0.)); } }
  o = vec4(clamp(c, 0., 1.), 1.); }`;
