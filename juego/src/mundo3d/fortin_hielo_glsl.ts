// El hielo cortado que se ve por dentro, en las piezas (bloques, bardas, carámbanos gordos, una pared pulida). Lo pide la pieza: clase 5 (`hielo_cortado` en el norte) con `metal` y `pasa` llenos. Cuentas y nada más: ni una textura nueva.
// El brillo de la pieza dice qué tan pulido está (0 recién aserrado, blanco de escarcha; 255 un vidrio). Con `metal` en 240 no es hielo sino **algo adentro**: su color se ve a través, teñido y turbio, y la oclusión del vértice es cuánto se ve (0 en el borde: se pierde en lo hondo).
// Como la cámara mira siempre igual, lo hondo se corre parejo: de frente baja, de arriba se va para atrás.
/** Lo que hace falta antes: una raja quebrada, a tramos rectos (la misma del piso de hielo). */
export const HIELO_FD = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
float hpR(vec2 p) { vec2 i = floor(p), f = p - i; return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y); }
float hpRaja(vec2 p, float e) { float v = hpR(p) * .74 + hpR(p * 2.7 + 5.) * .26, g = smoothstep(.36, .62, rn(p * .8 + 21.)); return smoothstep(e * (.35 + 1.1 * g), 0., abs(v - .5)) * g; }
#endif
#endif
`;
export const HIELO_PIEZA = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (vClase > 4.5 && vClase < 5.5 && vM.y > .9 && vM.z > .9) {
    vec3 N0 = normalize(vN); bool ar = N0.y > .6, cosa = vM.y < .97; vec2 tg = ar || abs(dot(N0.xz, vec2(.7071))) > .42 ? vec2(.7071, -.7071) : vec2(.7071); /* (de frente, siempre el mismo rumbo: si lo sigue punto por punto, en una columna redonda las pasadas de la sierra se vuelven rayas paradas, como una tela) */
    vec2 q0 = ar ? vW.xz : vec2(dot(vW.xz, tg), vW.y * 1.1), ba = ar ? vec2(-.623) : vec2(-.62 * dot(vec2(.61237), tg), -.56); float lu = 0., bu = 0.;
    for (int i = 0; i < 4; i++) { float t = .03 + float(i) * .34; vec2 p = q0 + ba * t; float k = hpRaja(p * .5 + 3., .022) + .55 * hpRaja(p * 1.25 + 9., .024); lu += k * exp(-t * 1.05) * (i == 0 ? 1. : .6); if (i > 0) bu += step(.984, h12(floor(p * vec2(11., 5.) + float(i) * 31.))) * exp(-t * .8); }
    float nb = rn(q0 * .42 + 3.) * .62 + rn(q0 * 1.25 + 7.) * .38, pu = vM.w; vec3 ti = vC.rgb * 2., fo = mix(vec3(.040, .135, .165), vec3(.155, .375, .415), smoothstep(.2, .85, nb)) * ti;
    if (cosa) fo = mix(fo, vC.rgb * mix(vec3(.60, .78, .82), vec3(1.), pu), smoothstep(.10, .80, vC.a + (nb - .5) * .25) * .88);
    /* la sierra: pasadas largas casi a nivel, que se cruzan; y la escarcha, que se junta donde no la frotaron */
    float si = rn(vec2(q0.x * .7, q0.y * 11. + q0.x * 1.3)) * .6 + rn(vec2(q0.x * .5 + 9., q0.y * 23. - q0.x * 2.1)) * .4, es = smoothstep(.50, .80, rn(q0 * 1.05 + 4.) * .5 + rn(q0 * 4.3 + 8.) * .24 + si * .34) * (1. - pu * .92) * (cosa ? .35 : 1.);
    vec3 cl = fo + vec3(.46, .60, .64) * min(lu, 1.15) * (cosa ? .22 : .44) + vec3(.40, .54, .57) * min(bu, 1.) * .32 + vec3(.10, .15, .16) * (si - .45) * (1. - pu) * (ar ? .3 : 1.);
    c.rgb = mix(max(cl, 0.), vec3(.60, .71, .76) * (.86 + .28 * si), es * .8); ao = cosa ? 1. : mix(1., c.a, .7); n = normalize(mix(n, N0, .7 + .3 * pu) + vec3(si - .5, 0., .5 - si) * .10 * (1. - pu)); m = vec4(mix(mix(.20, .07, pu), .62, es), 0., mix(.8, .4, es), .030 * (1. - es) * dot(ti, vec3(.333)));
  }
#endif
#endif
`;
