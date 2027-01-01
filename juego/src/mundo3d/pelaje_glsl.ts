// El pelo corto de las bestias, peinado (31 dic 2026, lo estrena Thor). Los puntos del cuerpo traen cuánto pelo se les ve (`parte.w`, 0 a 190: nada en la trufa, los labios, los ojos y lo que lleva puesto) y el sombreador lo peina en
// el reposo: de la trufa para atrás, por el lomo hacia la cola y por las patas hacia el piso. Son hebras de 2, 5 y 12 mm que se apagan solas cuando ya no caben en un punto de la pantalla: de cerca se ve pelo, de lejos queda el color
// limpio y nada hierve. `parte.z` en el cuerpo dice cuánto se para (el lomo cuando gruñe: `uCrin`, en metros). Se pide con `pelaje: true` en `materia()`. Para otra bestia alcanza con escribir su `parte.w`.
export const PELO_VD = /* glsl */ `#ifdef PELAJE
out vec3 vRp; out float vPelo; uniform float uCrin;
#endif
`;
export const PELO_VM = /* glsl */ `#ifdef PELAJE
  vRp = position; vPelo = parte.w < 191. ? parte.w / 190. : 0.; if (parte.y < .5) p += normal * (parte.z / 255.) * uCrin;
#endif
`;
export const PELO_FD = /* glsl */ `#ifdef PELAJE
in vec3 vRp; in float vPelo;
vec3 peinado(vec3 p) { vec3 f = mix(vec3(0., -.42, -1.), p - vec3(0., .735, .560), smoothstep(.27, .37, p.z) * smoothstep(.56, .64, p.y)); return normalize(mix(vec3(p.x * .4, -1., -.12), f, smoothstep(.22, .36, p.y))); }
float hebra(vec3 p, vec3 f, float k, float l) { float s = 0.; for (int i = -2; i < 3; i++) s += rn3((p + f * float(i) * l) * k + 7.); return s * .2 - .5; }
#endif
`;
export const PELO_FM = /* glsl */ `#ifdef PELAJE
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
