// La pizarra de la montaña, en cuentas y sin una textura nueva: todas las láminas caen para el mismo lado, como las hojas de un libro tirado, y el último sol les pega de costado. La llevan el terreno (las cuestas paradas) y las piezas de clase 2, con las mismas cuentas, así que no se nota dónde termina uno y empieza la otra.
// Solo en las tierras que la piden (`uPizarra.x`, lo prende el guion y lo suelta al salir). Con `__picosGris` no se prende.
//   uPizarra   x: prendida · y: cuánto óxido · z: cuánto líquen · w: cuánta nieve se queda en las repisas
// El clivaje (`PZ`) mira a la izquierda, hacia arriba y un poco hacia acá: es la cara que agarra el sol. Lo que se ve de frente es el canto roto de las láminas, en sombra azul. Está escrito también en picos_talla.ts (`S`, en celdas de pantalla): si cambia uno, cambia el otro.

/** Lo que hace falta antes. Va dentro de NIEVA. */
export const PIZARRA_FD = /* glsl */ `
#ifdef NIEVA
uniform vec4 uPizarra;
const vec3 PZ = vec3(-.311, .480, .820), PZT = vec3(.935, .0, .355), PZU = vec3(.170, .877, -.449);
/* P el punto, N la cara como es, pla 1 si es piso (la laja barrida por el viento: la nieve le queda solo en las juntas); sale el color, la normal quebrada, la aspereza, la sombra de las grietas y cuánto hielo viejo hay en ellas */
void pizarra(vec3 P, vec3 N, float pla, out vec3 col, out vec3 n, out float asp, out float ao, out float hv, out float nve) {
  vec3 wx = dFdx(P), wy = dFdy(P); float gr = rn3(P * .26 + 3.), gf = rn3(P * 1.15 + 11.), tt = dot(P, PZ) + gr * .95 + gf * .15, st = dot(P, PZT), uu = dot(P, PZU);
  float kb = tt * .74; kb += rn(vec2(kb * .9, 4.)) * 1.3; float ib = floor(kb), fb1 = kb - ib; /* el banco: gordo y desparejo */
  float kf = tt * 3.3; kf += rn(vec2(kf * .55, 9.)) * 1.5; float jf = floor(kf), ff = kf - jf, fw = fwidth(kf), cf = smoothstep(.85, .28, fw), cb = smoothstep(.9, .3, fwidth(kb)); /* la lámina: fina, y de lejos no se cuenta */
  float h1 = h12(vec2(ib, 3.7)), h2 = h12(vec2(ib, 17.3)), h3 = h12(vec2(jf, 5.1)), h4 = h12(vec2(jf, 29.9));
  vec3 r1 = cross(wy, N), r2 = cross(N, wx); float de = dot(wx, r1); vec3 g = abs(de) > 1e-7 ? (dFdx(tt) * r1 + dFdy(tt) * r2) / de : vec3(0.); float lg = length(g); g /= lg + .22;
  /* las diaclasas: cortan cada banco por otro lado, así que nunca son una raya larga */
  float c1 = st * .27 + h1 * 7. + gr * 1.1 + uu * (h2 - .5) * .22, c2 = uu * .21 + h2 * 5. + gr * .9 + st * (h1 - .5) * .25, d1 = abs(fract(c1) - .5) / .27, d2 = abs(fract(c2) - .5) / .21, an = .035 + .13 * smoothstep(.45, .8, gf), gz = max(smoothstep(an, an * .25, d1), smoothstep(an, an * .25, d2)) * cb;
  float b0 = floor(c1) * 3.1 + floor(c2) * 7.7 + ib; vec3 fa = vec3(h12(vec2(b0, 1.)), h12(vec2(b0, 2.)), h12(vec2(b0, 3.))) - .5; /* cada bloque quedó un poco virado */
  float lo = smoothstep(.72, 1., ff) * (.35 + h3) * cf, hu = smoothstep(.20, 0., ff) * cf, lb = smoothstep(.80, 1., fb1) * cb, hb = smoothstep(.13, 0., fb1) * cb;
  n = normalize(N + fa * .46 + g * (lo * .55 - hu * .5 + lb * .6 - hb * .7) + (vec3(gf, rn3(P * 2.3 + 31.), rn3(P * 2.6 + 47.)) - .5) * .20);
  float cla = smoothstep(.55, .9, dot(N, PZ)); /* la cara del clivaje es lisa y agarra la luz; el canto es mate */
  vec3 fria = mix(vec3(.215, .250, .330), vec3(.300, .300, .365), h1), gris = mix(vec3(.262, .300, .340), vec3(.172, .196, .276), h2); col = mix(fria, gris, smoothstep(.3, .7, h3 * .6 + gr * .4)) * (.80 + .46 * h4 * cf + .22 * (1. - cf)) * (1. + .30 * cla);
  col *= 1. + .36 * lo + .30 * lb; /* el filo gastado */
  float ox = smoothstep(.50, .78, rn(vec2(st * 1.15 + ib * 3.3, uu * .17 + h1 * 9.)) * .72 + gf * .34) * smoothstep(.38, .68, rn3(P * .17 + 21.)) * uPizarra.y; col = mix(col, mix(vec3(.420, .185, .070), vec3(.300, .150, .085), gf), ox * .62); /* lo que chorrea de la veta de hierro */
  float l1 = rn3(P * 2.1 + 60.) * .58 + rn3(P * 6.3 + 13.) * .42, li = smoothstep(.56, .64, l1) * smoothstep(.50, .70, rn3(P * .31 + 90.)) * smoothstep(-.1, .5, N.y + cla * .3) * uPizarra.z; col = mix(col, mix(vec3(.420, .450, .390), vec3(.460, .390, .240), step(.62, rn3(P * .9 + 7.))) * (.8 + .5 * h12(floor(P.xz * 9.) + floor(P.y * 9.))), li * .8);
  ao = (1. - .52 * gz) * (1. - .30 * hu * step(.3, h4)) * (1. - .40 * hb); asp = mix(.84, .44, cla * (1. - li)) - .1 * lo; hv = 0.;
  float hi = gz * smoothstep(.44, .62, rn3(P * .21 + 40.)); if (hi > .02) { col = mix(col, mix(vec3(.170, .300, .375), vec3(.370, .520, .585), gf), hi); asp = mix(asp, .10, hi); ao = mix(ao, .95, hi); n = normalize(mix(n, N, hi * .7)); hv = hi; } /* el hielo viejo que quedó en la grieta */
  col *= 1.24; /* (todo esto va en la escala de las pinturas) */ float y1 = n.y * .34 + N.y * .74 + (gr - .5) * .34 + (gf - .5) * .26 + lb * max(g.y, 0.) * .34 * step(.45, h2) - gz * .2 - pla * (.30 + .26 * cb * (1. - smoothstep(.0, .3, fb1)) + .24 * step(.4, h2)) + pla * gz * .5; nve = smoothstep(.62, .72, y1 * (.55 + .45 * uPizarra.w)) * step(.01, uPizarra.w); /* la nieve se junta donde se juntaría: arriba, y en la repisa de un banco de cada dos */
  if (nve > 0.) { col = mix(col, mix(vec3(.60, .675, .775), vec3(.745, .79, .85), smoothstep(.3, .9, N.y)) * (.95 + .08 * gf), nve); n = normalize(mix(n, normalize(vec3(N.x * .4, 1., N.z * .4) + vec3(gf - .5, 0., gr - .5) * .9), nve * .88)); asp = mix(asp, .88, nve); ao = mix(ao, 1., nve * .85); hv *= 1. - nve; }
}
/* la nieve con espesor (labios, mantos, ventisqueros, la cornisa): la misma costra que talla el viento en el piso, y en lo parado las capas de cada nevada */
float pzH(float a, float t) { vec2 p = vec2(a * .17 + rn(vec2(t * .33, a * .07)) * 1.7, t * .74); float f = rn(p) * .68 + rn(p * vec2(2.4, 2.2) + 5.) * .32, k = f * 4.4, i = floor(k); return (i + smoothstep(0., .3, k - i)) * .227; }
void nieveP(vec3 P, vec3 N, vec2 ru, out vec3 col, out vec3 n, out float asp, out float ao) {
  float al = dot(P.xz, ru), tv = dot(P.xz, vec2(-ru.y, ru.x)), ma = rn(P.xz * .043 + 7.) * .62 + rn(P.xz * .14 + 3.) * .38, pl = smoothstep(.60, .95, N.y), co = smoothstep(.43, .61, ma) * pl, e = .1, h = pzH(al, tv), ga = (pzH(al + e, tv) - h) / e, gt = (pzH(al, tv + e) - h) / e, so = rn(P.xz * .34 + 11.) - .5, so2 = rn(P.zx * .37 + 29.) - .5;
  vec3 gn = vec3(ru.x * ga - ru.y * gt, 0., ru.y * ga + ru.x * gt) * .3 * mix(.16, 1., co) * pl; col = mix(vec3(.735, .785, .85), vec3(.575, .655, .765), co * (.85 - .6 * h)) * (.955 + .07 * rn(P.xz * 1.1)); n = normalize(N - gn + vec3(so, 0., so2) * .34 * (1. - co));
  float y = P.y * 2.7 + rn(P.xz * .6) * 1.3, f = fract(y), b = h12(vec2(floor(y), 7.)), li = smoothstep(.16, .02, f) * (1. - pl) * smoothstep(.75, .35, N.y); col *= (1. - .20 * li) * (1. - .10 * b * (1. - pl)); n = normalize(n + vec3(0., li * .5 - smoothstep(.7, 1., f) * (1. - pl) * .3, 0.)); asp = mix(.9, .58, co); ao = 1. - .18 * li;
}
#endif
`;
/** En el terreno: la pintura 7 (la cuesta que no se sostiene) deja de ser una lámina repetida. */
export const PIZARRA_SUELO = /* glsl */ `
#ifdef NIEVA
  if (c == 1 && uPizarra.x > .5) { float q = rn(vW.xz * .55) * .55 + rn(vW.xz * 1.7 + 5.) * .45, s = smoothstep(.34, .66, q + (A.a - .5) * .7); col = mix(col * .96, vec3(.70, .75, .825), s * .8); } /* (lo pisoteado no es una mancha: es la misma nieve, rota y sucia a pedazos) */
  if (c == 4 && uPizarra.x > .5) { float q = rn(vW.xz * .8) * .6 + rn(vW.xz * 2.6 + 5.) * .4, s = smoothstep(.42, .60, q + (.55 - A.a) * .5); col = mix(col * 2.1 + vec3(.02, .03, .05), vec3(.68, .735, .815), s); n = normalize(mix(n, N, s * .7)); asp = mix(asp, .88, s); } /* (los escalones de la subida vieja: se les barrió la nieve pisándolos) */
  if ((c == 7 || c == 2) && uPizarra.x > .5) { float hv, nq, a0 = ao; pizarra(vW, N, c == 2 ? 1. : 0., col, n, asp, ao, hv, nq); ao *= .9 + .1 * a0; pasa = max(hv * .8, nq * .4); }
#endif
`;
/** En las piezas: la clase 2, teñida por su tinte (128 es la roca tal cual). La oclusión de la pieza manda. */
export const PIZARRA_PIEZA = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (vClase > 1.5 && vClase < 2.5 && uPizarra.x > .5) { vec3 cp, np; float ap, op, hv, nq; pizarra(vW, normalize(gl_FrontFacing ? vN : -vN), 0., cp, np, ap, op, hv, nq); c.rgb = mix(cp * vC.rgb * 2., cp, max(nq, hv)); n = np; ao = op * vC.a; m = vec4(ap, 0., max(hv * .8, nq * .4), 0.); }
  else if (vClase > 8.5 && vClase < 9.5 && uPizarra.x > .5 && abs(vM.x - .8863) < .003 && abs(vM.z - .3922) < .003) { vec3 cp, np; float ap, op; nieveP(vW, normalize(gl_FrontFacing ? vN : -vN), uRumbo, cp, np, ap, op); c.rgb = cp * vC.rgb / vec3(.729, .780, .847); n = np; ao = op * vC.a; m = vec4(ap, 0., .42, 0.); }
#endif
#endif
`;
