// El pelo corto de las bestias, peinado (31 dic 2026, lo estrena Thor). Los puntos del cuerpo traen cuánto pelo se les ve (`parte.w`, 0 a 190: nada en la trufa, los labios, los ojos y lo que lleva puesto) y el sombreador lo peina en
// el reposo: de la trufa para atrás, por el lomo hacia la cola y por las patas hacia el piso. Son hebras de 2, 5 y 12 mm que se apagan solas cuando ya no caben en un punto de la pantalla: de cerca se ve pelo, de lejos queda el color
// limpio y nada hierve. `parte.z` en el cuerpo dice cuánto se para (el lomo cuando gruñe: `uCrin`, en metros). Se pide con `pelaje: true` en `materia()`. Para otra bestia alcanza con escribir su `parte.w`.
// Y el pelo largo (`pelaje: 3`, 2 ene 2027, lo estrena el berserker: la piel de lobo, la barba, la melena): no es el cuerpo el que tiene pelo, son mechones sueltos, cada uno una hoja de pocos triángulos. Los reconoce por su parte (12) y cada punto trae a qué lado de su mechón está (`mat.y`, de 0 a 0,20)
// y a qué altura (`mat.w`, de 0 a 0,05), y en la zona (32 a 190) el número de su mechón. Con eso acá se parte en hebras que siguen su curva, se afina y se deshilacha en la punta, y el viento la mueve un poco. Lo que no cabe en un punto del dibujo se apaga: jugando quedan las hojas solas. Sin texturas.
// Lo arma `cuerpos/heroe_berserker_piel.py` (`mechones`): sirve para cualquier cuerpo que lo use y pida `pelaje: 3` en cuerpo.ts. Donde no está (la losa del inventario) el mechón se ve entero, apenas más claro.
import { Vector4 } from 'three';
/** Cuánto arden los nudos de los brazos del berserker (x: de 0, azules, a 1,1, el hierro recién sacado de la fragua) y su reloj (y). Lo maneja poderes_berserker3d.ts según su furia. */ export const uFuria = { value: new Vector4(0, 0, 0, 0) };
/** La piel de yunque del berserker (x: cuánto, y: hasta dónde llegó desde las manos, z: le acaban de pegar, w: la escarcha de los bordes). Lo pone poderes_berserker3d_b.ts. */ export const uHierro = { value: new Vector4(0, 0, 0, 0) };
/** La sangre que tiene encima el berserker (x: la mano derecha, y: la izquierda, en metros desde la punta de los dedos; z: el color que le vuelve a la cara; w: hasta dónde le sube por las botas, en metros). Lo pone poderes_berserker3d_c.ts. */ export const uSangreM = { value: new Vector4(0, 0, 0, 0) };
export const PELO_VD = /* glsl */ `#ifdef PELAJE
out vec3 vRp; out float vPelo; uniform float uCrin;
#if PELAJE == 3
out float vAncho;
#endif
#endif
`;
export const PELO_VM = /* glsl */ `#if defined PELAJE && PELAJE == 3
#ifdef PARTES
  /* la piel de lobo no se guarda nunca: sale lo justo para quedar por fuera de lo que lleve (las hombreras, el tabardo, las pieles), y con ella la barba y la melena que le caen encima. Lo repite mezclas_ropa.py (empuje) */
  { int q = int(parte.y + .5); if (q == 61 && (uGrupos & 8u) == 0u) p.xz += normalize(position.xz - vec2(0., -.03)) * ((uGrupos & 32768u) != 0u ? -.018 : (uGrupos & 1152u) != 0u ? .026 : .012); /* (el cuerno, por fuera de la falda que lleve) */ if (q == 0 && (uGrupos2 & 126u) != 0u && abs(parte.x - 12.) < .5) { float k = smoothstep(1.57, 1.64, position.y); p.x -= (position.x - clamp(position.x, -.104, .104)) * k; p.z += max(0., -.096 - position.z) * k; } /* (debajo de un yelmo o un gorro el pelo de los lados va aplastado) */ if (q == 58 || q == 59 || (q == 0 && abs(parte.x - 12.) < .5)) { float s = (uGrupos & 1024u) != 0u ? .018 : (uGrupos & 512u) != 0u ? .008 : 0.; if ((uGrupos & 2048u) != 0u) s = max(s, .018); if ((uGrupos & 16384u) != 0u) s = max(s, .030); if ((uGrupos & 32768u) != 0u) s = max(s, .010) + .028; if ((uGrupos & 16777216u) != 0u) s += .024 * smoothstep(.10, .20, abs(position.x)) * smoothstep(1.30, 1.42, position.y); if (q == 0) s *= 1. - smoothstep(1.44, 1.56, position.y); if (s > 0.) p += normalize((position - vec3(0., 1.24, -.04)) * vec3(11., 9., 26.)) * s; } }
#endif
  vRp = position; vPelo = 0.; vAncho = 0.; if (abs(parte.x - 12.) < .5) { float a = clamp(mat.w / .05, 0., 1.); vPelo = 1. + a; vAncho = mat.y / .2; vM.y = 0.; vM.w = 0.; a *= a; p += vec3(sin(uT * 1.9 + position.x * 9. + position.y * 6.), .5 * sin(uT * 2.7 + position.z * 11.), cos(uT * 1.5 + position.z * 8. - position.y * 5.)) * (.0014 + .0030 * clamp(length(uViento.xy), 0., 1.5)) * a; }
#elif defined PELAJE
  vRp = position; vPelo = parte.w < 191. ? parte.w / 190. : 0.; if (parte.y < .5) p += normal * (parte.z / 255.) * uCrin;
#endif
`;
export const PELO_FD = /* glsl */ `#ifdef PELAJE
in vec3 vRp; in float vPelo;
#if PELAJE == 3
in float vAncho; uniform vec4 uFuria, uHierro, uSangreM;
#endif
vec3 peinado(vec3 p) { vec3 f = mix(vec3(0., -.42, -1.), p - vec3(0., .735, .560), smoothstep(.27, .37, p.z) * smoothstep(.56, .64, p.y)); return normalize(mix(vec3(p.x * .4, -1., -.12), f, smoothstep(.22, .36, p.y))); }
float hebra(vec3 p, vec3 f, float k, float l) { float s = 0.; for (int i = -2; i < 3; i++) s += rn3((p + f * float(i) * l) * k + 7.); return s * .2 - .5; }
#endif
`;
export const PELO_FM = /* glsl */ `#if defined PELAJE && PELAJE == 3
  { float px = length(fwidth(vRp));
  if (vPelo > .5) { float v = clamp(vPelo - 1., 0., 1.), u = vAncho, me = 1. - smoothstep(.0052, .0130, px), ce = 1. - smoothstep(.0014, .0042, px), se = float(vZona) * 3.17;
    if (me > .01) { float h1 = rn3(vec3(u * 6.5 + se, v * .8, se * .37)) - .5, h2 = ce > .01 ? rn3(vec3(u * 24. + se * 1.7, v * 1.3 + se, 3.5)) - .5 : 0., h = h1 * .9 * me + h2 * .85 * ce, an = abs(u - .5) * 2.;
      vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float q = dot(dx, r1); n = normalize(abs(q) * n - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) * .009);
      if (an > 1.03 - .34 * v * v + h * (.25 + .7 * v) || v > .80 + .62 * h1 + .46 * h2 * ce) discard; /* (cada hebra termina donde quiere: la hoja se deshilacha y no se ve que es una hoja) */
      c.rgb *= clamp(1. + h * .95, .58, 1.5); m.x = clamp(m.x - h * .2, .35, .95); }
#if defined NIEVA && defined CUERPO
    if (uNevado > .004) { /* la nieve se junta en la punta de los mechones de arriba (los hombros, el lomo), no en la piel: la de siempre mira si el punto da para arriba, y una hebra nunca da */ float ru = rn3(vW * vec3(6., 4., 6.)) * .6 + rn3(vW * vec3(17., 11., 17.) + 5.) * .4, ca = smoothstep(1.10 - uNevado * .95, 1.34 - uNevado * .95, n.y * .92 + v * .44 + (ru - .5) * .74); c.rgb = mix(c.rgb, vec3(.78, .83, .89) * (.90 + .18 * ru), ca * .82); m.x = mix(m.x, .88, ca); }
#endif
  }
  else if (px < .0125) { /* de cerca, lo demás: la lana se ve hilada y sucia a lo largo, el cuero se cuartea y se pela, la piel tiene poros y marcas. Sale del reposo de cada punto, así que va pegado, y se apaga solo */
    float la = smoothstep(.84, .90, m.x) * (1. - smoothstep(.02, .06, m.y)) * smoothstep(.045, .060, m.z) * (1. - smoothstep(.100, .125, m.z)) * (1. - smoothstep(.0062, .0125, px)); if (la > .01) { float l1 = rn3(vRp * vec3(64., 5., 64.)), l2 = rn3(vRp * vec3(25., 3.2, 25.) + 7.); c.rgb *= 1. + la * ((l1 - .5) * .62 + (l2 - .5) * .46); }
    float cu = (1. - smoothstep(.02, .06, m.y)) * (1. - smoothstep(.040, .052, m.z)) * smoothstep(.45, .5, m.x), me = 1. - smoothstep(.0055, .0110, px), pi = (1. - smoothstep(.02, .06, m.y)) * smoothstep(.17, .20, m.z) * (1. - smoothstep(.25, .28, m.z)), a = 1. - smoothstep(.0008, .0024, px), b = 1. - smoothstep(.0022, .0052, px);
    if (cu * me > .01) { float q1 = rn3(vRp * vec3(19., 13., 19.) + 2.), q2 = rn3(vRp * 46. + 9.); c.rgb *= 1. + cu * me * ((q1 - .5) * .46 + (q2 - .5) * .30); }
    if (cu + pi > .01 && px < .0052) { float g1 = rn3(vRp * 150.), g2 = a > .01 ? rn3(vRp * 420. + 3.) : .5, g3 = rn3(vRp * 46. + 9.), gr = smoothstep(.10, .0, abs(g1 - .5)) * smoothstep(.40, .62, g3), h = cu * (-gr * .9 * b + (g2 - .5) * .7 * a + (g3 - .5) * .5 * b) + pi * ((g2 - .5) * .55 * a - smoothstep(.07, .0, abs(g1 - .5)) * .22 * b);
      c.rgb *= 1. + cu * (-.34 * gr * b + (g3 - .5) * .42 * b + (g2 - .5) * .28 * a) + pi * ((g3 - .5) * .14 * b + (g2 - .5) * .16 * a); c.rgb = mix(c.rgb, c.rgb * vec3(1.06, .88, .84), pi * smoothstep(.50, .75, g3) * .5 * b); m.x = clamp(m.x + cu * (gr * .2 * b - smoothstep(.55, .8, g3) * .14 * b), .2, .95);
      vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float q = dot(dx, r1); n = normalize(abs(q) * n - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) * .0035); } } }
  if (uFuria.x > .01 && vPelo < .5) { /* los nudos de los brazos: el azul se va yendo por el rojo oscuro hasta el hierro de la fragua, segun cuanta furia lleva. Primero los hilos del medio */ float nu = smoothstep(1.12, 1.45, c.b / max(c.r, .004)) * smoothstep(.135, .148, m.z) * (1. - smoothstep(.172, .186, m.z)); if (nu > .01) { float ve = rn3(vRp * 22. + vec3(0., -uFuria.y * .35, 0.)), h = clamp(uFuria.x * (.72 + .5 * ve) + .10 * uFuria.x * sin(uFuria.y * 5.4), 0., 1.2); vec3 q = h < .45 ? mix(c.rgb, vec3(.46, .035, .018), smoothstep(.04, .42, h)) : mix(vec3(.46, .035, .018), mix(vec3(1., .17, .025), vec3(1., .46, .10), smoothstep(.78, 1.12, h)), smoothstep(.45, .80, h)); c.rgb = mix(c.rgb, q, nu); m.w = max(m.w, nu * (.60 * smoothstep(.28, 1.05, h))); } }
  if (uFuria.z > .01 && vPelo < .5) { /* lo que se bebió (el río): las venas de los brazos se le hinchan y se encienden, y el latido les corre del hombro a la mano */ float pi = (1. - smoothstep(.02, .06, m.y)) * smoothstep(.126, .142, m.z) * (1. - smoothstep(.27, .30, m.z)) * uFuria.z * (1. - .7 * smoothstep(1.12, 1.45, c.b / max(c.r, .004))); if (pi > .01) { float a1 = abs(rn3(vec3(vRp.x * 7., vRp.y * 21., vRp.z * 21.) + 3.) - .5), a2 = abs(rn3(vRp * 15. + 11.) - .5), ve = max(smoothstep(.082, .022, a1), smoothstep(.044, .010, a2) * .8), co = .5 + .5 * sin(uFuria.y * 6.61 - abs(vRp.x) * 7.); c.rgb = mix(c.rgb, c.rgb * vec3(1.10, .64, .56), pi * .7); c.rgb = mix(c.rgb, mix(vec3(.50, .016, .012), vec3(1., .115, .034), co), ve * pi); m.w = max(m.w, ve * pi * (.13 + .27 * co)); } }
  if (uHierro.x > .003 && vPelo < .5) { /* la piel se vuelve hierro frio: empieza en las manos y sube. Golpeado a martillo, oscuro en lo hundido, y la escarcha en lo que mira para arriba */ float pi = (1. - smoothstep(.02, .06, m.y)) * smoothstep(.126, .142, m.z) * (1. - smoothstep(.27, .30, m.z)) * uHierro.x * (1. - .8 * smoothstep(1.12, 1.45, c.b / max(c.r, .004))); /* (los nudos quedan: son un dibujo en el hierro) */ pi *= smoothstep(-.03, .10, uHierro.y - clamp(.86 - abs(vRp.x), 0., 1.)); if (pi > .01) { float g1 = rn3(vRp * 30.), g2 = rn3(vRp * 74. + 3.), g3 = rn3(vRp * 13. + 9.), es = smoothstep(.56, .84, n.y * .40 + g2 * .34 + g1 * .26 + .10 * g3) * uHierro.w; vec3 fe = vec3(.325, .378, .440) * (.30 + .98 * g1 + .28 * g3) + vec3(.30, .42, .56) * uHierro.z * (.35 + .8 * g2); 
    vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float q = dot(dx, r1), h = smoothstep(.30, .62, g1) * .7 + g2 * .3; n = normalize(mix(n, normalize(abs(q) * n - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) * .012), pi)); c.rgb = mix(c.rgb, mix(fe, vec3(.56, .65, .74) * (.8 + .3 * g2), es), pi); m.x = mix(m.x, mix(.22 + .30 * g1, .86, es), pi); m.y = mix(m.y, mix(.55, .0, es), pi); m.z = mix(m.z, 0., pi); m.w = max(m.w, pi * (.035 + .10 * es + .16 * uHierro.z)); } }
  if (dot(uSangreM, vec4(1.)) > .004 && vPelo < .5) { /* la sangre que le sube: por los dedos y por las botas, a lenguas, y el color que le vuelve a la cara */ float g1 = rn3(vRp * vec3(34., 9., 34.)), g2 = rn3(vRp * 61. + 5.), ma = vRp.x < 0. ? uSangreM.x : uSangreM.y, br = ma - clamp(.88 - abs(vRp.x), 0., 1.) + (rn3(vRp * vec3(8., 40., 40.)) - .5) * .13, cho = step(5., uSangreM.w), an = atan(vRp.x, vRp.z + .02) * 5., hi = rn3(vec3(an * 1.3, vRp.y * 1.4, 3.)) * .6 + rn3(vec3(an * 3.7, vRp.y * 2.6, 9.)) * .4, pi2 = uSangreM.w - 10. * cho - vRp.y + (hi - .5) * mix(.17, .46, cho) + (g1 - .5) * .07, en = step(.004, uSangreM.w) * step(abs(vRp.x), .48), kp = smoothstep(0., .045, pi2) * en, k = smoothstep(0., .035, br) * step(.004, ma); k *= .80 + .20 * smoothstep(.25, .5, g2);
    if (k > .01) { c.rgb = mix(c.rgb, mix(vec3(.20, .012, .016), vec3(.40, .032, .032), g1 * .6 + g2 * .4), k); m.x = mix(m.x, .14 + .22 * g2, k); m.y = mix(m.y, 0., k); m.w = mix(m.w, 0., k); }
    /* la tela la chupa: por encima va el borde humedo, y abajo queda vino, con sus pliegues y los hilos que corren */ float hu = smoothstep(-.10, .0, pi2) * (1. - kp) * en; c.rgb *= 1. - .42 * hu; m.x = mix(m.x, .42, hu); if (kp > .01) { float l = dot(c.rgb, vec3(.34, .5, .16)), co = smoothstep(.58, .80, rn3(vec3(an * 2.6, vRp.y * 1.7 + uFuria.y * .0, 21.))); vec3 vi = mix(vec3(.060, .009, .013), vec3(.205, .024, .030), smoothstep(.04, .42, l * (.72 + .6 * g1))); vi = mix(vi, vec3(.27, .034, .038), co * .5); c.rgb = mix(c.rgb, vi, kp * .94); m.x = mix(m.x, mix(.46, .14, co), kp); m.y *= 1. - kp; m.w *= 1. - kp; } float ca = uSangreM.z * (1. - smoothstep(.02, .06, m.y)) * smoothstep(.126, .142, m.z) * (1. - smoothstep(.27, .30, m.z)) * smoothstep(1.50, 1.60, vRp.y); c.rgb = mix(c.rgb, min(c.rgb * vec3(1.34, .95, .86) + vec3(.05, 0., 0.), vec3(1.)), ca); }
#elif defined PELAJE
  if (vPelo > .02) { float px = length(fwidth(vRp)), a = 1. - smoothstep(.0011, .0030, px), b = 1. - smoothstep(.0028, .0072, px), d = 1. - smoothstep(.0070, .0170, px); if (d > .01) { vec3 f = peinado(vRp); float h = 0.;
      if (a > .01) h += hebra(vRp, f, 520., .0030) * a; if (b > .01) h += hebra(vRp, f, 230., .0066) * b * .62; h = (h + hebra(vRp, f, 95., .0120) * d * .32) * vPelo; c.rgb *= clamp(1. + h * 2.4, .35, 2.1); m.x = clamp(m.x - h * .3, .2, .95);
      vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float q = dot(dx, r1); n = normalize(abs(q) * n - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) * .020); } }
#if PELAJE > 1
  /* de lejos las hebras no caben y quedaba un color parejo, de plastico: aca van los mechones que si caben en un punto (3 a 5 cm), el lomo mas quemado que la panza, la sombra que el pelo se hace por debajo, y nunca un brillo de barniz */
  if (vPelo > .02) { vec3 f2 = peinado(vRp); float g1 = hebra(vRp, f2, 34., .030), g2 = rn3(vRp * vec3(9., 11., 6.)) - .5, ab = smoothstep(-.8, .5, n.y), lo = smoothstep(.35, .95, n.y) * smoothstep(.2, .7, vPelo);
    c.rgb *= clamp(1. + (g1 * 2.1 + g2 * .42) * vPelo, .5, 1.55) * mix(.5, .97, ab); c.rgb = mix(c.rgb, c.rgb * vec3(.76, .66, .56), lo * .62); c.rgb = mix(vec3(dot(c.rgb, vec3(.3, .59, .11))), c.rgb, .94); n = normalize(n + (vec3(g1, g2, -g1) * .9) * vPelo); m.x = max(m.x, .72); }
#endif
#endif
`;
/** (despues de la lluvia) el pelo mojado se oscurece y se pega, pero no se barniza. */
export const PELO_MOJA = /* glsl */ `#if defined(PELAJE) && PELAJE > 1
  if (vPelo > .02) m.x = max(m.x, .5);
#endif
`;
