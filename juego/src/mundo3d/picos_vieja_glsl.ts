// La pizarra de la primera mano de los Picos (2 ene 2027), en bandas largas: solo para comparar, con `__picosPi1` puesto antes de cargar. La de ahora está en picos_glsl.ts.
export const PIZARRA_VIEJA = /* glsl */ `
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
`;
