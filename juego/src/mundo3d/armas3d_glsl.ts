// La materia de las armas puestas (armas3d.ts) para la tarjeta: de qué está hecho cada pedazo (veta, cuero, forja, piedra tallada, vidrio, hueso) y el elemento que corre por ella. materia.ts lo mete detrás de `ARMA`: los
// demás cuerpos ni se enteran. La clase viene en `parte.z` y cuánto arde ahí en `parte.w` (cero en el puño, todo en la cabeza).
export const CLA = { color: 0, madera: 1, cuero: 2, metal: 3, gema: 4, hueso: 5, tela: 6, vidrio: 7, brasa: 8, piedra: 9, vacio: 10, /** una llama de cara a quien mira: solo donde no hay mundo (el muñeco del inventario). En el mundo las pone armas3d_viva.ts con las del motor */ llama: 11 } as const;
/** El número de cada elemento en `uViva.x`. */
export const EL_N: Record<string, number> = { fuego: 1, frio: 2, rayo: 3, veneno: 4, sombra: 5, luz: 6, sangre: 7 };

export const ARMA_VD = /* glsl */ `
#ifdef ARMA
out vec3 vLp; flat out float vMk; out float vVe; uniform vec4 uVivaD; /* cuánto de día es; la llama del muñeco: su tamaño (0 no va), cuánto se abre y cuánto va adelante */
#endif
`;
/** El arma pasa por delante de la falda (que se dibuja un pelo más cerca de lo que está, ver TELA_CERCA), pero no de los dedos que la agarran. */
export const ARMA_VM = /* glsl */ `
#ifdef ARMA
  vLp = position; vMk = parte.z; vVe = parte.w / 255.; vPrende = 0.;
  if (parte.z > 10.5) { vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float b = uVivaD.y * color.g; if (b <= 0.) fuera = true; vW += R * (normal.x * b * .85 + (color.b * 2. - 1.) * uVivaD.z) + vec3(0., (normal.y * 2.5 - .40) * b, 0.) + F * normal.z * uVivaD.w; vN = F; vLp = vec3(normal.xy, color.r * 31.); vVe = b; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }
  else { vec3 ha = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); vec4 q = projectionMatrix * viewMatrix * vec4(vW + ha * .09 * smoothstep(.10, .24, abs(position.y - .03)), 1.); gl_Position.z = q.z / q.w * gl_Position.w; }
#endif
`;
export const ARMA_FD = /* glsl */ `
#ifdef ARMA
in vec3 vLp; flat in float vMk; in float vVe; uniform mat4 viewMatrix;
uniform vec4 uViva; /* qué elemento, cuánto, cuánto lleva cargado (conjurando o pegando), su dado */ uniform vec4 uVivaD; uniform vec4 uGema; /* de qué color se le pone la piedra al conjurar, y cuánto */
/* el fuego por calor: de rojo hondo a blanco */
vec3 calorDe(float t) { return clamp(vec3(smoothstep(-.05, .42, t), smoothstep(.24, .86, t) * .80, smoothstep(.62, 1.15, t) * .62), 0., 1.); }
float grieta(vec3 p) { return 1. - abs(rn3(p) * 2. - 1.); }
/* signos: cada casilla tiene el suyo, hecho de trazos rectos */
float signo(vec2 u) { vec2 id = floor(u), q = fract(u); if (h12(id + 3.7) < .34) return 0.; float s = 0., a = h12(id), b = h12(id + 9.1), c = h12(id + 17.3); s = max(s, step(abs(q.x - .5), .09) * step(abs(q.y - .5), .38)); s = max(s, step(abs(q.y - mix(.25, .75, a)), .09) * step(abs(q.x - .5), .32)); if (b > .4) s = max(s, step(abs(abs(q.x - .5) - .24), .08) * step(abs(q.y - c), .2)); if (c > .55) s = max(s, step(abs(q.x - .5 - (q.y - .5) * .8), .08) * step(abs(q.y - .5), .3)); return s; }
/* la llama del motor (fuego.ts), acá en la materia de la vara */
void llamaDe(inout vec4 c, inout vec4 m, inout float ao) { float t = floor(uT * 18.) / 18., ta = vVe, fa = vLp.z; vec2 g = vec2(max(3., floor(ta * 19.)) * 1.7, max(6., floor(ta * 28.))), u = (floor(vec2(vLp.x * .5 + .5, vLp.y) * g) + .5) / g; u.x = u.x * 2. - 1.;
  float lame = rn(vec2(u.x * 2.1 + fa, u.y * 2.4 - t * 2.9)) * .55 + rn(vec2(u.x * 5.1 + fa, u.y * 4.4 - t * 5.3)) * .45, mez = (rn(vec2(u.y * 2.6 + fa, t * 2.4)) - .5) * .9 * u.y, an = 1. - abs(u.x + mez) * (1. + .55 * u.y), len = .34 + .72 * rn(vec2(u.x * 3.1 + fa * 2., t * 2.7)) * (1. - .45 * abs(u.x));
  float cal = (an * 1.05 - u.y / len * .82 + (lame - .5) * 1.35 * (.25 + u.y * 1.1) + .1 - .22 * abs(u.x)) * smoothstep(1., .8, abs(vLp.x)) * smoothstep(-.02, .06, vLp.y); cal = clamp(cal * 1.1, 0., 1.); if (cal < .16) discard; float q = floor(cal * 6.5) / 6.;
  vec3 k = q < .2 ? vec3(.3, .026, .006) : q < .36 ? vec3(.82, .1, .01) : q < .52 ? vec3(1.5, .33, .03) : q < .7 ? vec3(2.05, .74, .09) : q < .9 ? vec3(2.4, 1.25, .26) : vec3(2.7, 1.95, .75); if (uViva.x > 4.5) k = q < .2 ? vec3(.50, .13, 1.05) : q < .36 ? vec3(.17, .035, .42) : q < .52 ? vec3(.045, .010, .12) : vec3(.006, .002, .012);
  float M = max(k.r, max(k.g, k.b)); c = vec4(pow(k / M, vec3(1. / 2.2)), 1.); ao = 1.; m = vec4(1., 0., 0., clamp(M * (uViva.x > 4.5 ? .13 : .26), 0., 1.));
  /* la de sombra es oscura de verdad: con el color subido a tope, los cirios del panel la alumbraban entera y era un triángulo rosado y liso. Así el corazón se ve negro y solo arde la orilla (__llamaRosada, lo de antes) */
  ${(globalThis as any).__llamaRosada ? '' : 'if (uViva.x > 4.5) { k.r *= .68; c.rgb = pow(min(k, 1.), vec3(1. / 2.2)); m.w = .13; }'} }
void deArma(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  if (vMk > 10.5) { llamaDe(c, m, ao); return; }
  int k = int(vMk + .5); vec3 V = normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2])), p = vLp + uViva.w * 3.1; float px = length(fwidth(vLp)), fino = 1. - smoothstep(.006, .022, px), noche = 1. - .42 * uVivaD.x, bo = 1. - abs(dot(n, V)); vec3 fN = vec3(0.);
  if (k == 1) { float g = rn3(vec3(p.x * 70., p.y * 5., p.z * 70.)), h = rn3(vec3(p.x * 190., p.y * 13., p.z * 190.)); c.rgb *= mix(1., .62 + .62 * g + .22 * (h - .5), .35 + .65 * fino); m.x = clamp(m.x + (g - .5) * .25, .2, 1.); fN = (vec3(g, .5, h) - .5) * .5; }
  else if (k == 2) { float g = rn3(p * 120.), u = smoothstep(.55, .8, rn3(p * 26.)); c.rgb *= mix(1., .78 + .4 * g, fino); c.rgb = mix(c.rgb, c.rgb * 1.5 + .02, u * .35); m.x = mix(m.x, .38, u * .6); fN = (vec3(g, rn3(p * 120. + 7.), rn3(p * 120. + 19.)) - .5) * .4; }
  else if (k == 3) { float g = rn3(p * 58.), h = rn3(vec3(p.x * 210., p.y * 40., p.z * 210.)), w = smoothstep(.5, .85, rn3(p * 17. + 4.)); c.rgb *= mix(1., .80 + .34 * g, .4 + .6 * fino) * mix(.62, 1.06, ao); m.x = clamp(m.x + (h - .5) * .26 * fino + w * .16, .12, .9); c.rgb = mix(c.rgb, c.rgb * vec3(.72, .70, .62), w * .5); fN = (vec3(g, rn3(p * 58. + 11.), rn3(p * 58. + 23.)) - .5) * .55; }
  else if (k == 4) { /* la piedra: se mira hacia adentro. Una vena que se mueve en lo hondo, las caras que encandilan de a una y el canto que se enciende */
    vec3 q = vLp * 24. - V * .8 + uViva.w * 7.; float f = fb3(q + vec3(0., -uT * .20, 0.)), v2 = smoothstep(.70, .98, grieta(q * 1.15 + vec3(uT * .10, 0., 3.))); vec3 tono = mix(c.rgb, uGema.rgb, uGema.a); float cara = .5 + .5 * dot(n, normalize(vec3(-.42, .72, .46))), cen = pow(1. - bo, 1.5), chispa = pow(max(dot(reflect(-V, n), normalize(vec3(-.5, .8, .35))), 0.), 26.);
    float en = m.w * (.30 + 1.15 * cen * (.35 + .95 * f) + .45 * v2 * cen + .14 * sin(uT * 1.6 + uViva.w * 6.)) + uViva.z * (.20 + .45 * cen) + uGema.a * .28 * cen; c.rgb = tono * (.12 + .46 * cara * cara + .34 * f * cen + .10 * cen); c.rgb = mix(c.rgb, mix(tono, vec3(1.), .55), clamp(v2 * .13 * cen + bo * bo * bo * .30 + uViva.z * .30 * cen, 0., 1.)) + vec3(.9) * chispa; m.w = clamp(en * noche + chispa * .22, 0., 1.); m.x = .12; m.y = 0.; }
  else if (k == 5) { float g = rn3(vec3(p.x * 60., p.y * 26., p.z * 60.)), h = smoothstep(.70, .92, grieta(p * vec3(80., 22., 80.))); c.rgb *= mix(1., .82 + .34 * g, .5 + .5 * fino) * mix(vec3(.58, .47, .36), vec3(1.04), ao); c.rgb *= 1. - .45 * h * fino; m.x = clamp(m.x - g * .12, .3, 1.); fN = (vec3(g, .5, h) - .5) * .35; }
  else if (k == 6) { float g = rn3(p * 150.); c.rgb *= mix(1., .84 + .32 * g, fino); fN = (vec3(g, rn3(p * 150. + 5.), .5) - .5) * .3; }
  else if (k == 7) { /* el vidrio: se ve lo de adentro, y el canto se junta */ ivec2 q = ivec2(gl_FragCoord.xy) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03, br = pow(max(dot(reflect(-V, n), normalize(vec3(-.5, .8, .35))), 0.), 30.); if (B > .16 + bo * bo * 1.1 + br * 1.5) discard; c.rgb = mix(c.rgb, vec3(1.), br); m.x = .06; m.y = 0.; m.w = max(m.w, br * .5 * noche); }
  else if (k == 8) { float f = fb3(p * 34. + vec3(0., -uT * .5, 0.)), h = smoothstep(.55, .95, grieta(p * 30. + vec3(0., -uT * .35, 0.))); float t = m.w * (.45 + .6 * f + .75 * h + uViva.z * .5); c.rgb = mix(c.rgb * .28, c.rgb, smoothstep(.15, .6, t)); c.rgb = mix(c.rgb, vec3(1.), smoothstep(.75, 1.25, t) * .6); m.w = clamp(t, 0., 1.) * noche; }
  else if (k == 9) { float g = rn3(p * 46.), h = rn3(p * 130.); c.rgb *= mix(1., .74 + .5 * g + .18 * (h - .5), .5 + .5 * fino); m.x = clamp(m.x + (g - .5) * .3, .2, 1.); fN = (vec3(g, h, rn3(p * 46. + 9.)) - .5) * .6; }
  else if (k == 10) { float f = fb3(vLp * 22. - V * 1.2 + vec3(0., -uT * .5, 0.)); vec3 vio = c.rgb; float e = pow(bo, 2.2) * 1.1 + smoothstep(.66, .92, f) * .35; c.rgb = mix(vec3(.004, .002, .008), vio, clamp(e, 0., 1.)); m.w = clamp(e * .5 + uViva.z * .3 * e, 0., 1.) * noche; m.x = .7; m.y = 0.; }
  /* lo que la hace viva: sube desde el puño y manda en la cabeza */
  float v = vVe * uViva.y; int e = int(uViva.x + .5); if (e > 0 && v > .004 && k != 4 && k != 7 && k != 8 && k != 10) {
    if (e == 1) { float g = smoothstep(.78, .99, grieta(p * vec3(34., 21., 34.) + vec3(0., -uT * .30, 0.))), s = rn3(p * vec3(44., 16., 44.) + vec3(0., -uT * 1.5, 0.)); float t = v * (.09 + .92 * g * (.45 + .7 * s)) + uViva.z * v * (.25 + .5 * g); c.rgb *= 1. - .62 * smoothstep(.12, .7, v); c.rgb = mix(c.rgb, calorDe(t), smoothstep(.16, .46, t)); m.w = max(m.w, smoothstep(.16, .95, t) * .62 * noche); }
    else if (e == 2) { float g = rn3(p * 40.), cu = smoothstep(.36, .92, v * .80 + n.y * .32 + (g - .5) * .80), br = step(.982, h13(floor(vLp * 150.) + floor(uT * 2.5))) * fino, ve = smoothstep(.72, .98, grieta(p * 32. + 5.)) * v; c.rgb = mix(c.rgb, mix(vec3(.30, .46, .62), vec3(.70, .84, .94), g), cu * .9); m.x = mix(m.x, .24, cu); m.y *= 1. - cu; c.rgb = mix(c.rgb, vec3(.55, .85, 1.), ve * .7); m.w = max(m.w, (cu * .025 + br * cu * .5 + ve * .22 + uViva.z * ve * .5) * noche); }
    else if (e == 3) { float t = floor(uT * 14.), a = abs(rn3(p * 24. + t * 5.3) - .5), b = abs(rn3(p * 37. - t * 3.7 + 9.) - .5), on = step(.42 - uViva.z * .3, h13(vec3(t, floor(vLp.y * 7.), 3.))); float h = max(smoothstep(.05, .0, a), smoothstep(.035, .0, b) * .7) * on * v; c.rgb = mix(c.rgb * (1. - .25 * v), vec3(.70, .76, 1.), h); m.w = max(m.w, (h * .85 + v * .03) * noche); }
    else if (e == 4) { float an = atan(vLp.x, vLp.z) * 1.6, id = floor(an), f = fract(vLp.y * 1.7 + uT * (.16 + .12 * h12(vec2(id, 7.))) + h12(vec2(id, 3.))), go = smoothstep(.0, .30, f) * smoothstep(1., .55, f) * smoothstep(.52, .2, abs(fract(an) - .5)), g = rn3(p * 34.); float cu = v * (.30 + .5 * smoothstep(.4, .75, g)); c.rgb = mix(c.rgb, mix(vec3(.060, .095, .028), vec3(.22, .42, .055), go), max(cu * .62, go * v * .85)); m.x = mix(m.x, .16, max(cu, go * v)); m.y *= 1. - cu; m.w = max(m.w, (go * v * .055 + v * smoothstep(.72, .95, g) * .03 + uViva.z * v * go * .30) * noche); }
    else if (e == 5) { float f = fb3(p * 17. + vec3(0., -uT * .55, 0.)), q = v * clamp(pow(bo, 2.) * .95 + smoothstep(.60, .86, f) * .40, 0., 1.); c.rgb = mix(c.rgb, c.rgb * vec3(.40, .34, .50), v); m.x = mix(m.x, .70, v * .6); m.y *= 1. - v * .5; c.rgb = mix(c.rgb, vec3(.40, .14, .74), q); m.w = max(m.w, q * (.13 + uViva.z * .4) * noche); }
    else if (e == 6) { vec2 u = vec2(atan(vLp.x, vLp.z) * 1.12, vLp.y * 13.); float s = signo(u), la = .55 + .45 * sin(uT * 1.5 - vLp.y * 7.); c.rgb = mix(c.rgb, mix(c.rgb * 1.15 + vec3(.05, .035, .01), vec3(1., .80, .38), s), v * (.35 + .65 * s)); m.w = max(m.w, v * (s * (.16 + .44 * la) + .02 + uViva.z * .3 * s) * noche); }
    else { float x = fract(uT * .93) * 1.075, la = exp(-pow((x - .10) * 13., 2.)) + .62 * exp(-pow((x - .30) * 13., 2.)), ve = smoothstep(.62, .96, grieta(p * vec3(26., 12., 26.))), g = rn3(p * 30.); float cu = v * (.14 + .34 * smoothstep(.50, .78, g) + .75 * ve); c.rgb = mix(c.rgb, mix(vec3(.115, .006, .008), vec3(.62, .028, .02), ve * (.35 + .65 * la)), clamp(cu, 0., 1.)); m.x = mix(m.x, .13, cu); m.y *= 1. - cu; m.w = max(m.w, v * ve * (.06 + .42 * la + uViva.z * .4) * noche); }
  }
  n = normalize(n + fN * fino * .8);
}
#endif
`;
export const ARMA_FM = /* glsl */ `
#ifdef ARMA
  deArma(c, m, n, ao); m.w *= uPrende; /* (en la llegada va apagada hasta que ella la enciende) */
#endif
`;
