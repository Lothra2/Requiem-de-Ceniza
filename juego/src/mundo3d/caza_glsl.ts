// Lo que la cacería de la cazadora le pinta a los cuerpos (1 ene 2027), las dos cosas detrás de `__cazadora3d`:
// · PLUMAJE: las plumas del Halcón de la ceniza. Cada punto de una pluma trae cuánto va de la raíz a la punta (`parte.z`) y de un borde al otro (`parte.w`, 0 a 190), y `parte.x` qué clase de pluma es (halcon.py). Con eso el sombreador pone el
//   cañón, las barbas, las rayas del azor y la punta que arde: carbón primero, el filo encendido que avanza y retrocede como en un papel, y en las remeras el borde comido. Lo que no cabe en un punto de la pantalla se apaga solo y nada hierve.
// · HERIDA: la marca de presa. Tres zarpazos de halcón abiertos en el cuerpo del que está marcado, encendidos por dentro y con el borde quemado. Van pegados a la piel (se calculan en el reposo), del hombro para atrás, que es lo que la cámara
//   siempre ve. `uHerida` dónde y cuánto, `uHeridaE` la normal de los tres planos y el tamaño, `uHeridaL` el latido y cuánto se abrió. Dónde le toca a cada cuerpo lo busca `herida3d` en poderes_cazadora3d_c.ts.
export const CAZA_VD = /* glsl */ `#ifdef PLUMAJE
out vec3 vRq; out vec2 vPl;
#endif
#ifdef HERIDA
out vec3 vRh;
#endif
`;
export const CAZA_VM = /* glsl */ `#ifdef PLUMAJE
  vRq = position; vPl = vec2(parte.z / 255., parte.w < 191. ? parte.w / 190. : .5);
#endif
#ifdef HERIDA
  vRh = position;
#endif
`;
export const CAZA_FD = /* glsl */ `#ifdef PLUMAJE
in vec3 vRq; in vec2 vPl; uniform vec4 uAla; /* x cuánto arden las puntas, y ceniza que se apaga (se muere), z párpado, w latido (menos que 0: el párpado es de pluma, el petirrojo) */
#endif
#ifdef HERIDA
in vec3 vRh; uniform vec4 uHerida, uHeridaE; uniform vec2 uHeridaL;
#endif
`;
export const PLUMA_FM = /* glsl */ `#ifdef PLUMAJE
  { int q = int(vParte + .5); float u = vPl.x, v = vPl.y * 2. - 1.;
    if (q == 18) { if (u > 1.04 - uAla.z * 1.08) { c.rgb = uAla.w < 0. ? vec3(.120, .050, .018) : vec3(.26, .25, .235); m.w = 0.; m.x = .62; } }
    else if (q > 11 && q < 18) { float pu = fwidth(u), pv = fwidth(v), av = abs(v), t0 = rn3(vRq * 9.);
      float ba = sin((u * 84. + av * 15.) * 6.2832) * (1. - smoothstep(.0028, .0062, pu)); c.rgb *= 1. + .11 * ba; n = normalize(n + .10 * ba * vec3(.5, .2, -.5));
      float ca = q == 17 ? 0. : smoothstep(.085 + pv, .02, av) * (1. - smoothstep(.10, .34, pv)) * smoothstep(1., .7, u); if (q == 17) { float f = u * 3.4, r = floor(f), x = fract(vRq.x * 34. + .5 * mod(r, 2.)) - .5, e = fract(f - 1.3 * x * x), k = 1. - smoothstep(.16, .42, fwidth(f)); c.rgb *= 1. + k * ((smoothstep(.0, .3, e) - .72) * .42 + .22 * smoothstep(.8, .97, e)); } c.rgb = mix(c.rgb, q == 14 || q == 16 ? c.rgb * .45 : vec3(.36, .33, .29), ca * .8);
      c.rgb *= mix(1., .74 + .26 * smoothstep(1., .74, av), 1. - smoothstep(.12, .4, pv)); /* (el canto de cada pluma se despega de la de al lado) */
      float ra = 1., kr = 1. - smoothstep(.05, .13, pu);
      if (q == 12 || q == 13) ra = mix(1., .46, smoothstep(.20, .34, abs(fract(u * 5.1 + .09 * v * v + t0 * .25) - .5) * 1.0) * (v > 0. ? .62 : 1.) * smoothstep(.06, .2, u));
      else if (q == 15) ra = mix(1., .36, max(smoothstep(.24, .36, abs(fract(u * 4.3 + .05 * v * v) - .5)) * step(u, .80), smoothstep(.80, .84, u) * smoothstep(.985, .95, u)));
      else if (q == 14 || q == 17) ra = 1. + .28 * smoothstep(.84, .98, u) * (q == 14 ? 1. : .5); c.rgb *= mix(.8, ra, max(kr, .25)) * mix(1.14, 1., kr);
      /* la punta que arde: bajito, como un papel que no termina de quemarse */
      float r1 = rn3(vRq * 21. + vec3(0., uT * .10, 0.)), r2 = rn3(vRq * 62. + vec3(uT * .55, 0., -uT * .3)), cu = q == 12 ? 1. : q == 15 ? .62 : q == 13 ? .34 : .0, bo = u + (r1 - .5) * .24 + av * av * .07 - (1. - cu) * .16;
      if (cu > 0.) { if (q != 13 && bo > 1.035) discard; float ar = uAla.x * (1. - uAla.y); c.rgb = mix(c.rgb, vec3(.022, .018, .017), smoothstep(.70, .84, bo) * .96); m.y = 0.;
        float fi = smoothstep(.86, .905, bo) * smoothstep(.985, .94, bo), ve = smoothstep(.52, .78, r2) * smoothstep(.80, .93, bo), g = clamp((fi * (.55 + .9 * r2) + ve * .75) * ar * (.82 + .18 * sin(uT * 3.1 + r1 * 20.)), 0., 1.2);
        c.rgb = mix(c.rgb, mix(vec3(1., .13, .012), vec3(1., .46, .10), clamp(g * r2 * 1.9, 0., 1.)), clamp(g * 1.5, 0., 1.)); m.w = max(m.w, g * .46); } }
    else if (q == 0 || q == 6 || q == 8) { /* las plumas chicas del cuerpo: tejas encimadas, más chicas en la cabeza, con la raya del azor en lo claro */
      float ca = smoothstep(.17, .235, vRq.z), L = mix(.0205, .0078, ca), al = (q == 0 ? .42 - vRq.z : .30 - vRq.y) / L, W = (q == 0 ? atan(vRq.x, vRq.y - .274 - .074 * ca) * mix(.095, .046, ca) : atan(vRq.x - sign(vRq.x) * .046, vRq.z + .03) * .048) / (L * .92);
      float f0 = floor(al), cx = fract(W + .5 * mod(f0, 2.)) - .5, e = fract(al) - 1.05 * cx * cx * 1.7; if (e < 0.) { e += 1.; } float pa = fwidth(al), k = (1. - smoothstep(.16, .42, pa)) * (q == 0 && vRq.z > .262 ? 0. : 1.), lu = dot(vC.rgb, vec3(.3, .59, .11));
      c.rgb *= 1. + k * ((smoothstep(.0, .28, e) - .72) * .34 + .16 * smoothstep(.80, .97, e)); n = normalize(n + k * .16 * (e - .5) * vec3(0., -1., .6));
      float cl = smoothstep(.10, .24, lu) * (1. - ca), rr = smoothstep(.10, .36, abs(fract(al * .62 + .9 * cx * cx + .35 * (rn3(vRq * 18.) - .5)) - .5)); c.rgb *= mix(1., mix(.72, mix(1.06, .34, rr), 1. - smoothstep(.22, .55, pa)), cl * .92);
      c.rgb *= mix(1., .80 + .4 * rn3(vRq * 46.), .5); }
    m.w = max(m.w, .034 * (1. - uAla.y)); /* (un resto de luz propia, como la tela de ella: de noche el gris se volvía azul y se perdía) */
    if (uAla.y > 0.) { float r = rn3(vRq * 13.), b = smoothstep(uAla.y * 1.2 + .05, uAla.y * 1.2 - .08, r); if (r < uAla.y * 1.2 - .10) discard; c.rgb = mix(c.rgb * (1. - .6 * uAla.y), vec3(1., .30, .05), b); m.w = max(m.w, b * .7); } }
#endif
`;
export const HERIDA_FM = /* glsl */ `#ifdef HERIDA
  if (uHerida.w > .002) { vec3 d = vRh - uHerida.xyz; float R = uHeridaE.w, l = length(d); if (l < R * 1.1) { float r1 = rn3(vRh * (4.5 / R)), r2 = rn3(vRh * (16. / R) + vec3(0., -uT * .5, 0.)), x = dot(d, uHeridaE.xyz) + (r1 - .5) * R * .10, pa = R * .47, i = clamp(floor(x / pa + .5), -1., 1.), e = abs(x - i * pa), f = l / (R * (1. - .15 * abs(i - .25))) / max(.05, uHeridaL.y), alto = smoothstep(.62, .30, d.y / R);
    float an = R * (.074 - .016 * abs(i)) * sqrt(max(0., 1. - f * f)) * (.72 + .28 * uHerida.w) * (1. + .45 * uHeridaL.x), de = smoothstep(an, an * .25, e) * step(f, 1.) * alto, bo = smoothstep(an * 2.1 + R * .012, an * .9, e) * smoothstep(1.05, .9, f) * alto;
    c.rgb = mix(c.rgb, c.rgb * .14 + vec3(.008, .005, .004), bo * .88 * uHerida.w); m.x = mix(m.x, .9, bo); float k = de * uHerida.w; c.rgb = mix(c.rgb, mix(vec3(1., .10, .010), vec3(1., .47, .10), clamp(de * (.30 + .7 * r2) + .35 * uHeridaL.x, 0., 1.)), clamp(k * 1.25, 0., 1.)); m.y *= 1. - bo; m.w = max(m.w, k * (.20 + .14 * r2 + .36 * uHeridaL.x)); } }
#endif
`;
