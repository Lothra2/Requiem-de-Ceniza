// El hueso y la soga que pasaron trescientos inviernos afuera, en los Picos: las quijadas de la ballena por donde se entra, las astas, los patines de los trineos y las cuerdas de los plomos. En cuentas, sin una textura: clase 11, que nadie más usa: con `pasa` en cero, hueso; con `pasa` lleno, soga.
// El grano va por el lugar del mundo y lo que corre a lo largo (las rajas del hueso, las vueltas de la soga) por `vUv`, que trae alrededor y a lo largo en celdas por veinte (`tubo`, moldes3d.ts). Lo más fino que un punto se apaga solo: nada titila.
// Mirado en hueso de ballena viejo de verdad: no es blanco ni parejo. Es amarillo sucio, gris donde le pega el tiempo, se raja a lo largo en rajas que empiezan y se acaban, se le abren los poros a manchas y le crece líquen del lado que no le da el sol.
export const HUESO_FD = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
/* la nieve que se le pegó arriba y del lado del reparo */
void nievePegada(vec3 N, float ru, inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) { float q = max(N.y * 1.02, dot(N.xz, vec2(.86, -.51)) * .74 - .06 + N.y * .22) + (ru - .5) * .78, k = smoothstep(.54, .64, q), b = smoothstep(.36, .56, q) * (1. - k); c.rgb = mix(c.rgb, c.rgb * vec3(.70, .78, .92), b * .8); if (k <= 0.) return; c.rgb = mix(c.rgb, mix(vec3(.600, .680, .780), vec3(.735, .785, .845), smoothstep(0., .8, N.y)) * (.94 + .1 * ru), k); n = normalize(mix(n, normalize(N + vec3(ru - .5, .35, .5 - ru) * .7), k * .8)); m = mix(m, vec4(.88, 0., .36, 0.), k); ao = mix(ao, 1., k * .8); }
void huesoP(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec3 N = n; float ar = (vUv.x - 1024.) * .05, la = vUv.y * .05, px = max(length(dFdx(vW)), length(dFdy(vW))), g1 = rn3(vW * .95 + 5.), g2 = rn3(vW * 3.3 + 17.), g3 = rn3(vW * vec3(10., 7., 10.) + 3.), ga = clamp(vM.w * 1.02, 0., 1.); /* ga: cuánto lo gastó el viento (la punta) */
  vec3 a = mix(vec3(.566, .530, .438), vec3(.724, .698, .612), smoothstep(.22, .74, g1 * .62 + g2 * .38)); a = mix(a, vec3(.392, .340, .252), smoothstep(.52, .76, g2 * .5 + rn3(vW * .5 + 31.) * .5) * .36); a = mix(a, vec3(.700, .690, .650), ga * .6 + .30 * smoothstep(.1, .8, dot(N, vec3(-.845, .343, .411)))); a *= .91 + .18 * g3; /* (pálido y sucio: en cuanto se va a pardo es un tronco) */
  /* los poros: a manchas, chicos, hondos */ vec2 pq = vec2(ar, la) * vec2(15., 11.); vec2 pi = floor(pq), pf = pq - pi - .5; float h = h12(pi + 3.), po = smoothstep(.34, .10, length(pf + (vec2(fract(h * 17.3), fract(h * 91.7)) - .5) * .5) / (.5 + h)) * step(.40, h) * smoothstep(.50, .64, rn3(vW * 1.4 + 71.) + ga * .2) * smoothstep(.045, .022, px); a *= 1. - .34 * po;
  /* las rajas: a lo largo, torcidas, que empiezan y se acaban */ float ra = 0., bo = 0., la2 = la + g1 * .6; for (int i = 0; i < 2; i++) { float e = i == 0 ? 2.1 : 4.7, u = ar * e + (rn(vec2(la2 * .8, 3. + e)) - .5) * 1.1 + (rn(vec2(la2 * 3.7, 9.)) - .5) * .24, k = floor(u), v = la2 * (i == 0 ? .34 : .70) + h12(vec2(k, e)) * 7., s = floor(v), h1 = h12(vec2(k, s + e)), t = smoothstep(.5, .22, abs(v - s - .5)) * step(i == 0 ? .62 : .66, h1), d = abs(u - k - .5 - (h1 - .5) * .4) / e, w = (i == 0 ? .013 : .006) * t; ra = max(ra, smoothstep(w + px * .8, w * .4, d) * t * min(1., w / (px * .55))); bo = max(bo, smoothstep(.075, .02, d) * t); } a = mix(a, vec3(.720, .700, .630), bo * (1. - ra) * .30); a = mix(a, vec3(.232, .196, .150), ra * .74);
  float li = smoothstep(.575, .635, g2 * .55 + g3 * .2 + rn3(vW * .62 + 90.) * .25) * smoothstep(.2, -.35, dot(N, vec3(-.845, .343, .411)) - .25) * (1. - ga); a = mix(a, mix(vec3(.440, .466, .384), vec3(.540, .470, .290), step(.66, rn3(vW * 1.1 + 7.))) * (.78 + .5 * g3), li * .56);
  c.rgb = a * vC.rgb * 2.; m = vec4(mix(.72, .93, max(g2, li)), 0., .10, 0.); ao *= (1. - .5 * ra) * (1. - .36 * po); n = normalize(N + (vec3(g3, rn3(vW * 6.1 + 9.), g2) - .5) * .30);
  nievePegada(N, g1 * .5 + g2 * .34 + g3 * .16, c, m, n, ao);
}
void sogaP(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec3 N = n; float ar = (vUv.x - 1024.) * .05, la = vUv.y * .05, px = max(length(dFdx(vW)), length(dFdy(vW))), s = fract(la * 7.5 + ar * 4.2), g2 = rn3(vW * 3.1 + 11.), g3 = rn3(vW * 15. + 3.), fi = smoothstep(.060, .030, px), to = mix(.6, smoothstep(0., .34, s) * smoothstep(1., .62, s), fi);
  vec3 a = mix(vec3(.118, .092, .066), vec3(.318, .262, .190), to) * (.80 + .4 * g3); ao *= mix(.72, 1., to);
  float hi = smoothstep(.50, .60, g2 * .8 + rn3(vW * .9 + 40.) * .2 + N.y * .07), es = smoothstep(.34, .52, g2) * (1. - hi); a = mix(a, vec3(.450, .500, .560) * (.7 + .5 * to), es * .42 * smoothstep(-.3, .5, N.y)); a = mix(a, mix(vec3(.235, .330, .395), vec3(.470, .580, .640), g3 * .6 + .4 * smoothstep(-.2, .9, N.y)), hi * .86); /* (el hielo la mordió a pedazos: ahí la soga se ve adentro, oscura, y brilla) */
  c.rgb = a * vC.rgb * 2.; m = vec4(mix(.94, .16, hi), 0., .2 + .4 * hi, 0.); n = normalize(N + vec3(0., 1., 0.) * (to - .5) * .3 * fi * (1. - hi) + (vec3(g3, g2, 1. - g3) - .5) * .22);
}
#endif
#endif
`;
export const HUESO_PIEZA = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (vClase > 10.5 && vClase < 11.5) { if (vM.z < .5) huesoP(c, m, n, ao); else sogaP(c, m, n, ao); }
#endif
#endif
`;
