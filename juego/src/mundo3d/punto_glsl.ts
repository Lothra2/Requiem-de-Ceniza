// La lana con su punto: en la ropa tejida de la gente del norte (`punto` en la ficha de un cuerpo) se ve cada punto de media, una V gorda encajada en la de abajo, con su relieve y su tono.
// Igual que la trama de las telas de los héroes (`TRAMA` en materia.ts) sale del lugar de cada cosa en su reposo: va pegada a la prenda cuando se mueve, no usa ninguna textura, y donde un punto mide menos de dos del dibujo se apaga sola (de lejos no titila).
// Qué es lana lo dice su aspereza (0,90 o más, sin metal): ni el cuero, ni la gamuza, ni el vellón, ni la piel de nadie. Y el cuero y la foca traen su marca en lo que dejan pasar la luz (11 de 255: `MCU` y `MFO` en norte.py). `__sinPunto`, antes de cargar, la lana lisa.
export const PUNTO_VD = /* glsl */ `#ifdef PUNTO
out vec3 vPu, vPn;
#endif
`;
export const PUNTO_VM = /* glsl */ `#ifdef PUNTO
  vPu = position; vPn = normal; if (abs(parte.x - 12.) < .5) { vM.y = 0.; vM.w = 0.; vM.z = .14; } /* (el pelo de norte_pelo.py trae ahí de qué lado de su mechón está: solo lo lee norte_cerca_glsl.ts) */
#endif
`;
export const PUNTO_FD = /* glsl */ `#ifdef PUNTO
in vec3 vPu, vPn;
/* Un punto: dos gajos inclinados que se juntan abajo. Da cuánto sube por cada lado (xy), lo alto que está (z) y el tono de ese punto (w) */
vec4 media(vec2 p) { float c = floor(p.x), x = p.x - c - .5, s = x < 0. ? -1. : 1., ax = abs(x), fa = p.y - ax * 1.25, fi = floor(fa), f = fa - fi - .5, u = (ax - .25) * 4., b = sqrt(max(.06, 1. - u * u)), a = .58 + .42 * cos(6.2832 * f), da = -2.64 * sin(6.2832 * f); return vec4(-4. * u / b * s * a * .5 - b * da * 1.25 * s, b * da, b * a, fract(sin(c * 12.9898 + fi * 78.233 + s * 3.7) * 43758.5453) - .5); }
#endif
`;
export const PUNTO_FM = /* glsl */ `#ifdef PUNTO
  { const vec2 T = vec2(.0112, .0094); /* (tejido a mano, con aguja fina: a 16 mm el punto se veía más grande que un dedo, «lana digital») */ vec3 rx = dFdx(vPu), ry = dFdy(vPu); float ce = smoothstep(1.7, 3.4, T.y / max(max(length(rx), length(ry)), 1e-6)), te = smoothstep(.882, .898, m.x) * (1. - smoothstep(.02, .1, m.y)) * ce;
    c.rgb *= mix(vec3(1.), vec3(.36, .55, .80), ce * step(abs(m.z - .0431), .0012)); /* (el cuero y la foca: de cerca siempre es a la luz de una vela, que los volvía del color de la piel. Ahí van más oscuros y más fríos) */
    if (te > .01) { vec3 a = pow(abs(vPn), vec3(7.)) + 1e-5; a /= a.x + a.y + a.z; vec3 q = vPu + (vec3(rn3(vPu * 23.), rn3(vPu * 19. + 7.), rn3(vPu * 21. + 19.)) - .5) * .0060; /* (tejido a mano: ninguna vuelta va derecha) */ vec4 X = a.x > .04 ? media(q.zy / T) : vec4(0.), Y = a.y > .04 ? media(q.xz / T) : vec4(0.), Z = a.z > .04 ? media(q.xy / T) : vec4(0.);
      vec3 g = vec3(0., X.y, X.x) * a.x + vec3(Y.x, 0., Y.y) * a.y + vec3(Z.xy, 0.) * a.z; float h = X.z * a.x + Y.z * a.y + Z.z * a.z, tono = X.w * a.x + Y.w * a.y + Z.w * a.z;
      vec3 wx = dFdx(vW), wy = dFdy(vW), r1 = cross(wy, n), r2 = cross(n, wx); float de = dot(wx, r1); n = normalize(abs(de) * n - sign(de) * (dot(g, rx) * r1 + dot(g, ry) * r2) * .17 * te * (length(wx) + length(wy)) / max(length(rx) + length(ry), 1e-6) * .5);
      float ap = .45 + .55 * smoothstep(.30, .62, rn3(vPu * 9. + 13.)); /* (apretado en un lado, flojo en otro, y afieltrado donde roza) */ c.rgb *= 1. + te * ap * ((h - .58) * .54 + tono * .30); ao *= 1. - .30 * te * ap * (1. - h); } }
#endif
`;
