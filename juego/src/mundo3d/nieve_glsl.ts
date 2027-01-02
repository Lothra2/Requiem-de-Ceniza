// La nieve y el hielo del acto 4, en cuentas (sin una sola textura nueva). Solo entran en las tierras nevadas (`#ifdef NIEVA`, lo prende `clima.nieva` de materia.ts al armar la tierra): los programas de los otros actos salen letra por letra iguales.
//   uNieve   x: qué huecos de pintura son nieve (bits) · y: cuánto se marcan las placas que talla el viento · z: cuánto destella · w: si hay huellas
//   uNieveB  x: qué hueco hay debajo (lo que asoma donde se derrite o no se sostiene) · y: cuánta corre a ras del piso · z: qué huecos son hielo (bits) · w: cuánto se ve adentro del hielo
//   uNevada  x: cuánta se posa en las cosas · y: desde qué inclinación · z: cuánta se les pega del lado del viento

import { PIZARRA_FD, PIZARRA_PIEZA, PIZARRA_SUELO } from './picos_glsl';
import { HUESO_FD, HUESO_PIEZA } from './picos_hueso_glsl'; /* (el hueso y la soga viejos de los Picos: clase 11) */
import { HIELO_FD, HIELO_PIEZA } from './fortin_hielo_glsl'; /* (las piezas de hielo que se ven por dentro) */
import { OBRA_FD, OBRA_PIEZA, PATIO_SUELO } from './fortin_obra_glsl'; /* (el tepe, la tabla y la brasa del Fortín: clases 14, 15, 16, 19, 26 y 27, que nadie más usa. Las lajas, solo con `uPizarra.x` en 2) */

/** Lo que el piso necesita saber: uniformes y la forma de las placas. */
export const NIEVE_FD = PIZARRA_FD + /* glsl */ `
#ifdef NIEVA
uniform vec4 uNieve, uNieveB;
/* el viento talla la costra en placas largas, a favor de él, con el canto corto de cara al soplo: pisos parejos y un escalón nítido entre uno y otro */
float nvH(float a, float t) { vec2 p = vec2(a * .17 + rn(vec2(t * .33, a * .07)) * 1.7, t * .74); float f = rn(p) * .68 + rn(p * vec2(2.4, 2.2) + 5.) * .32, k = f * 4.4, i = floor(k); return (i + smoothstep(0., .3, k - i)) * .227; }
/* una raja del hielo: quebrada de verdad, a tramos rectos (el ruido sin suavizar hace codos, el otro hacía curvas de nivel), que se abre y se pierde */
float rl(vec2 p) { vec2 i = floor(p), f = p - i; return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
float raja(vec2 p, float e) { float v = rl(p) * .74 + rl(p * 2.7 + 5.) * .26, g = smoothstep(.34, .6, rn(p * .8 + 21.)); return smoothstep(e * (.35 + 1.1 * g), 0., abs(v - .5)) * g; }
#endif
`;

/** Antes de elegir qué pintura gana en el punto: donde hubo calor (o está muy parado) la nieve pierde y asoma lo de abajo, mordido por el relieve de los dos. */
/** Dónde se encuentran dos pisos la raya seguía la orilla de las celdas, que van en rombo: picos de sierra, parejos. Cada capa empuja a la otra con su propio ruido, grande y chico, y solo ahí. `__bordesSierra`, antes de cargar: como antes. */ const MUERDE = (globalThis as any).__bordesSierra ? '' : 'for (int i = 0; i < 8; i++) if (w[i] > .02 && w[i] < .98) { float d = float(i) * 13.7; w[i] = clamp(w[i] + 4. * w[i] * (1. - w[i]) * (rn(vW.xz * .95 + d) * .62 + rn(vW.xz * 2.7 + d + 5.) * .38 - .5) * 1.25, 0., 1.); }';
export const NIEVE_PESO = /* glsl */ `
#ifdef NIEVA
  ${MUERDE}
  float nvD; { float e0 = texture(uEstado, (vW.xz + uMapa.zw) * uMapa.xy).x, ru = rn(vec2(q) * .11) * .6 + rn(vec2(q) * .34) * .4; nvD = smoothstep(.05, .6, e0 + (ru - .5) * .36 * step(.012, e0)); nvD = max(nvD, smoothstep(.74, .56, N.y + (ru - .5) * .22) * (uPizarra.x > 1.5 ? smoothstep(2.0, 3.3, vW.y) : 1.)); /* (en la orilla del puerto la cuesta se pelaba triángulo por triángulo: picos parejos, que de noche eran montañas) */ int nb = int(uNieve.x + .5); float ha = 0.; for (int i = 0; i < 8; i++) if (((nb >> i) & 1) == 1) { ha += w[i]; w[i] *= 1. - nvD; } w[int(uNieveB.x + .5)] += nvD * ha; }
#endif
`;

/** La pintura del punto, si ganó la nieve (o el hielo). Va después de la normal de la lámina y antes de lo quemado. */
export const NIEVE_SUELO = PIZARRA_SUELO + PATIO_SUELO + /* glsl */ `
#ifdef NIEVA
  bool nv = ((int(uNieve.x + .5) >> c) & 1) == 1, hie = ((int(uNieveB.z + .5) >> c) & 1) == 1;
  if (nv) {
    float al = dot(vW.xz, uRumbo), tv = dot(vW.xz, vec2(-uRumbo.y, uRumbo.x)), ma = rn(vW.xz * .043 + 7.) * .62 + rn(vW.xz * .14 + 3.) * .38, co = smoothstep(.43, .61, ma), gr = h12(vec2(q)) - .5;
    float e = .1, h = nvH(al, tv), ga = (nvH(al + e, tv) - h) / e, gt = (nvH(al, tv + e) - h) / e, fu = uNieve.y * mix(.16, 1., co); vec3 gn = vec3(uRumbo.x * ga - uRumbo.y * gt, 0., uRumbo.y * ga + uRumbo.x * gt) * fu;
    float so = rn(vW.xz * .34 + 11.) - .5, so2 = rn(vW.zx * .37 + 29.) - .5; /* (donde no hay costra, polvo hondo en lomos suaves) */
    col = mix(vec3(.735, .785, .85), vec3(.575, .655, .765), co * (.85 - .6 * h)) * (.955 + .07 * rn(vW.xz * 1.1) + gr * .045); n = normalize(N - gn + vec3(so, 0., so2) * .34 * (1. - co) + vec3(gr, 0., fract(gr * 7.31 + .5) - .5) * .07); asp = mix(.9, .58, co); ao = mix(1., .86 + .14 * h, co); pasa = .42;
    if (uNieve.w > .5) { vec2 hu = vW.xz / 64.; float d = 1. / 1000., h0 = textureLod(uHuella, hu, 0.).r, hx = textureLod(uHuella, hu + vec2(d, 0.), 0.).r - textureLod(uHuella, hu - vec2(d, 0.), 0.).r, hz = textureLod(uHuella, hu + vec2(0., d), 0.).r - textureLod(uHuella, hu - vec2(0., d), 0.).r, ho = clamp(-h0, 0., 1.), la = clamp(h0 * 2.8, 0., 1.);
      n = normalize(mix(n, N, ho * .6) - vec3(hx, 0., hz) * 1.9); col = mix(col, vec3(.33, .44, .62), ho * .74); col = mix(col, vec3(.88, .91, .945), la * .75); ao *= 1. - ho * .5; asp = mix(asp, .5, ho * .7); } /* (adentro de la pisada, azul: la luz entra por los costados) */
    if (nvD > .01) { float bo = smoothstep(.02, .55, nvD); col = mix(col, vec3(.40, .50, .58), bo * .75); asp = mix(asp, .22, bo); n = normalize(mix(n, N, bo * .5)); } /* (el borde derretido: aguanieve) */
    float ra = smoothstep(.4, .78, rn(vec2(al * .045 - uT * .5, tv * .065 + uT * .03))), hi = rn(vec2(al * .3 - uT * 3.2, tv * 1.9)) * .6 + rn(vec2(al * .74 - uT * 5.8, tv * 4.8 + 5.)) * .4, cr = smoothstep(.52, .86, hi) * (.2 + .8 * ra) * uNieveB.y * smoothstep(.5, .95, N.y); col = mix(col, vec3(.90, .94, .99), clamp(cr * .55, 0., .7)); n = normalize(mix(n, N, clamp(cr, 0., .7)));
    float gl = h12(vec2(q) + 17.); brilla += step(.9966, gl) * pow(max(0., sin(uT * (.45 + fract(gl * 971.) * 1.2) + gl * 9771.)), 26.) * uNieve.z;
  } else if (nvD > .01) { col *= 1. - .34 * nvD; asp = mix(asp, .2, nvD * .8); } /* (lo que quedó al aire está empapado) */
  if (hie) { /* se ve adentro: la cámara mira siempre igual, así que lo hondo se corre parejo para atrás (.62 por cada uno de hondura, con lo que dobla el hielo) y las rajas se vuelven planos que bajan */
    vec2 p0 = vW.xz; float lu = 0., es = smoothstep(.55, .8, rn(p0 * .22 + 4.) * .6 + rn(p0 * vec2(.9, .5)) * .28 + rn(p0 * 2.3 + 8.) * .12), bu = 0.; for (int i = 0; i < 5; i++) { float t = float(i) * .36 + .01; vec2 p = p0 - vec2(.623) * t; float k = raja(p * .21, .017) + .6 * raja(p * .55 + 9., .016); lu += k * exp(-t * .8) * (i == 0 ? 1. : .5); if (i > 0) bu += step(.988, h12(floor(p * 5.5 + float(i) * 31.))) * exp(-t * .9); }
    float gx = raja((p0 + vec2(.07, 0.)) * .21, .05) - raja((p0 - vec2(.07, 0.)) * .21, .05); col = mix(vec3(.020, .072, .090), vec3(.070, .215, .235), rn(p0 * .09 + 3.) * .7 + rn(p0 * .31) * .3) * uNieveB.w + vec3(.46, .58, .62) * min(lu, 1.2) * .5 + vec3(.34, .46, .48) * min(bu, 1.) * .4; n = normalize(N + vec3(gx, 0., gx) * .3 + vec3(rn(p0 * 1.7) - .5, 0., rn(p0.yx * 1.7 + 5.) - .5) * .05);
    asp = .07; ao = 1.; pasa = 1.; tipo = TIPO_AGUA; metal = 1.; brilla = max(brilla, .065 * uNieveB.w); /* (pasa y metal en uno: hielo vivo, luz.ts. La luz le entra por toda la nieve de alrededor, así que lo de adentro se ve aunque no le pegue nada) */ if (es > .02) { float f = es * (.7 + .3 * h12(vec2(q) + 3.)); col = mix(col, vec3(.56, .64, .73), f * .85); asp = mix(asp, .6, f); if (f > .34) { tipo = TIPO_SUELO; metal = 0.; pasa = .3; brilla = 0.; } } /* (la escarcha y la nieve que barrió el viento, a manchas) */ }
#endif
`;
/** En la nieve la sangre no es negra: cala, se corre en rosa por el borde y humea. */
export const NIEVE_SANGRE = /* glsl */ `
#ifdef NIEVA
  if (nv && E.z > .012) { float s = smoothstep(.46 - E.z * .5, .6 - E.z * .5, bn * .62 + h12(vec2(q) + 5.) * .3), ha = smoothstep(.0, .3, E.z + (bn - .5) * .2); col = mix(col, col * vec3(1., .60, .63), ha * .85); col = mix(col, vec3(.36, .013, .020), s * .95); asp = mix(asp, .26, s); n = normalize(mix(n, N, s * .5)); } else
#endif
`;

/** Lo que llevan las cosas: uniformes, y la nieve que se les posa encima y se les pega del lado del viento. Lo que arde o se quemó, no. */
export const NEVADA_FD = PIZARRA_FD + HIELO_FD + OBRA_FD + HUESO_FD + /* glsl */ `
#ifdef NIEVA
uniform vec4 uNevada; uniform vec2 uRumbo;
#ifdef CUERPO
uniform float uNevado;
#endif
#endif
`;
export const NEVADA_PIEZA = PIZARRA_PIEZA + HIELO_PIEZA + OBRA_PIEZA + HUESO_PIEZA + /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (uNevada.x > 0. && vClase < 10.5 && !(uPizarra.x > .5 && vClase > 1.5 && vClase < 2.5)) { float co = vM.w > .002 && vM.w < .006 ? 1. : 0. /* (los cofres, cofres3d.ts: en el filo matado de una tabla no se junta nieve) */, ru = rn3(vW * vec3(1.6, 1.1, 1.6)) * .62 + rn3(vW * vec3(5.3, 3.4, 5.3) + 3.) * .38, ar = smoothstep(uNevada.y - .1, uNevada.y + .14, n.y - co * .75 * smoothstep(.93, .74, n.y) + (ru - .5) * .55), vi = smoothstep(.4, .8, -dot(n.xz, uRumbo) + (ru - .55) * 1.3) * uNevada.z * (1. - co), ca = smoothstep(.40, .54, max(ar, vi) * uNevada.x + (ru - .5) * .22) * (1. - smoothstep(.04, .25, m.w)) * (1. - clamp(vObj.x * 1.7, 0., 1.)) * (1. - smoothstep(.04, .34, vObj.w)) * (abs(vM.w - .00784) < .0018 ? 0. : 1.) /* (y con un 2, nada: lleva su propia nieve tallada) */;
    if (ca > 0.) { c.rgb = mix(c.rgb, mix(vec3(.66, .735, .83), vec3(.81, .855, .905), smoothstep(.2, .9, n.y)) * (.94 + .1 * ru), ca); vec3 gs = vec3(rn3(vW * 1.5 + 40.) - .5, 0., rn3(vW * 1.5 + 80.) - .5); n = normalize(mix(n, normalize(vec3(n.x * .22, 1., n.z * .22) + gs * .9), ca * .94)); m.x = mix(m.x, .88, ca); m.y *= 1. - ca; m.z = mix(m.z, .4, ca); ao = mix(ao, 1., ca * .9); } }
#endif
#ifdef CUERPO
  if (uNevado > .004) { float ru = rn3(vW * vec3(5., 3., 5.)), ca = smoothstep(.96 - .62 * uNevado, 1.14 - .62 * uNevado, n.y + (ru - .5) * .5) * (1. - smoothstep(.04, .2, m.w)); c.rgb = mix(c.rgb, vec3(.76, .815, .88) * (.92 + .14 * ru), ca); m.x = mix(m.x, .88, ca); m.y *= 1. - ca; m.z = mix(m.z, .35, ca); }
#endif
#endif
`;
