// La cota de malla, anilla por anilla (1 ene 2027, el templario). De lejos la cota son las filas claras y oscuras que trae pintadas; de cerca (el inventario, elegir héroe, las películas) cada anilla de doce milímetros con las cuatro que la atraviesan, su alambre redondo y el hueco negro del medio.
// Igual que la trama de la tela (`TRAMA` en materia.ts) sale del lugar de cada punto en su reposo, así que va pegada al cuerpo cuando se mueve, no usa ninguna textura y se apaga sola donde una anilla mide menos de dos puntos del dibujo: de lejos no hace ruido.
// Y el acero puesto: las placas que le pegaron treinta años. Los golpes del martillo, las abolladuras, los rayones y el óxido de las juntas salen también del reposo de cada punto, cada tamaño se apaga solo cuando deja de verse, y la lámina se lee como hierro y no como plástico gris.
// Qué es cota lo dice la materia: un metal (`mat.y`) que «deja pasar la luz» de 0,13 a 0,21 (`mat.z`). Un metal de verdad no la deja pasar nunca, así que ninguna otra cosa cae ahí. El acero puesto, lo mismo entre 0,32 y 0,48. `window.__cotaVieja` antes de armar el cuerpo la quita.
export const COTA_FD = /* glsl */ `#if defined COTA && defined TRAMA
uniform mat4 viewMatrix;
/* Lo que se refleja en una chapa pulida a medias: el cielo claro arriba, la línea oscura del horizonte y el piso. El mundo no tiene espejo, y sin esto el acero era yeso (con poco metal) o un hueco negro (con mucho). Da por cuánto se multiplica su color, cerca de 1 en promedio. */
/* Lo hondo que está un punto de la chapa: cada martillazo deja un cuenco, y entre cuenco y cuenco queda un lomo vivo, que es el que se gasta y brilla. x: lo hondo (m), y: los cuencos grandes, z: los chicos. */
vec3 martillo(vec3 p, float a, float b) { float g = a > .01 ? abs(rn3(p * 33.) * 2. - 1.) : .5, c = b > .01 ? abs(rn3(p * 84. + 11.) * 2. - 1.) : .5; return vec3(-(g * a + c * .42 * b) * .0021, g, c); }
uniform float uClaro;
/* A pleno sol, sobre la arena, el acero era tan claro como lo que tenía atrás y se perdía la silueta. Una chapa curva no refleja ahí el cielo: refleja lo que hay detrás, que es la línea oscura del horizonte. De día el canto de cada lámina se hunde, y el medio sigue claro. */
float orilla(vec3 n, float k) { float z = (mat3(viewMatrix) * n).z; return mix(1., mix(.60, k, smoothstep(.86, .26, z)), uClaro); }
float espejo(vec3 n) { mat3 v = mat3(viewMatrix); vec3 q = v * n, r = vec3(0., 0., 1.); r = 2. * q.z * q - r; float al = dot(vec3(v[1][0], v[1][1], v[1][2]), r); return .86 + .52 * smoothstep(.02, .62, al) - .24 * exp(-pow((al + .04) / .15, 2.)) + .32 * smoothstep(.72, .96, al) + .22 * smoothstep(.55, .92, dot(r, normalize(vec3(-.72, .42, .55)))); }
/* El tejido de cuatro en una, en anillas: las filas pares se acuestan para un lado y las impares para el otro. Da hacia dónde cae el alambre (xy), lo alto (z: 0 es el hueco) y el azar de esa anilla (w). */
vec4 anillas(vec2 p) {
  vec4 o = vec4(0.); float z = -9., j0 = floor(p.y / .58 + .5);
  for (int k = -1; k <= 1; k++) { float j = j0 + float(k), co = mod(j, 2.) * .5, i0 = floor(p.x - co), la = co > .25 ? .62 : -.62;
    for (int l = 0; l < 2; l++) { float i = i0 + float(l); vec2 d = p - vec2(i + co, j * .58); float r = max(length(d), 1e-4), e = (r - .60) / .175; if (abs(e) < 1.) { float s = sqrt(1. - e * e), al = s * .5 + d.y * la; if (al > z) { z = al; o = vec4(d / r * e, .45 + .55 * s * (.72 + .28 * clamp(.5 + d.y * la * 1.4, 0., 1.)), fract(sin(i * 12.9898 + j * 78.233) * 43758.5453) - .5); } } } }
  return o; }
#endif
`;
export const COTA_FM = /* glsl */ `#if defined COTA && defined TRAMA
  { float ma = smoothstep(.34, .44, m.y) * smoothstep(.115, .140, m.z) * (1. - smoothstep(.205, .235, m.z)) * (1. - vPrende); vec3 rx = dFdx(vRe), ry = dFdy(vRe), wx = dFdx(vW), wy = dFdy(vW);
    float ac = smoothstep(.10, .20, m.y) * smoothstep(.30, .33, m.z) * (1. - smoothstep(.48, .52, m.z)) * (1. - vPrende);
    if (ac > .01) { m.z *= 1. - ac; float px = max(max(length(rx), length(ry)), 1e-6), w1 = smoothstep(1.2, 3., .030 / px), w2 = smoothstep(1.2, 3., .0125 / px), w3 = smoothstep(1.2, 3., .0045 / px), su = clamp(1. - m.y / .55, 0., 1.); /* (su: lo que ya viene sucio u oxidado en la malla) */
      vec3 ma_ = martillo(vRe, w1, w2); float h1 = ma_.y, h2 = ma_.z, h3 = rn3(vRe * 230. + 5.), zo = rn3(vRe * 13. + 3.), ra = smoothstep(.80, .93, rn3(vec3(vRe.x + vRe.z, vRe.y * .6 - vRe.z * .35, vRe.z - vRe.x * .4) * vec3(260., 21., 260.))) * smoothstep(.42, .66, zo) * w2;
      vec2 dH = w1 > .01 ? vec2(martillo(vRe + rx, w1, w2).x, martillo(vRe + ry, w1, w2).x) - ma_.x : vec2(0.); vec3 r1 = cross(wy, n), r2 = cross(n, wx); float de = dot(wx, r1); n = normalize(abs(de) * n - sign(de) * (dH.x * r1 + dH.y * r2) * ac * length(wx + wy) / max(length(rx + ry), 1e-6)); /* (el relieve, del tamaño que tiene en el mundo) */
      float pi = smoothstep(.62, .92, h2) * smoothstep(.56, .30, zo) * w2, ox = smoothstep(.54, .84, zo * .46 + h2 * .22 * w2 + (1. - ao) * .66 + su * .36) * (1. - .8 * ra), t = .84 + .30 * zo + .07 * smoothstep(.55, .0, h1) * w1 - .08 * h1 * w1 + .05 * smoothstep(.45, .0, h2) * w2 - .30 * pi + (h3 - .5) * .16 * w3 + ra * .42;
      c.rgb *= mix(1., t * espejo(n) * orilla(n, .22), ac); c.rgb = mix(c.rgb, vec3(.165, .078, .040) * (.7 + .7 * h3), ac * ox * .50); m.x = mix(m.x, clamp(m.x + h1 * .10 + ox * .32 + pi * .2 - ra * .12, .20, .95), ac); m.y *= 1. - ac * ox * .55; }
    if (ma > .01) { m.z *= 1. - ma; float ve = ma * smoothstep(1.7, 3.6, .0125 / max(max(length(rx), length(ry)), 1e-6));
      if (ve > .01) { vec3 a = pow(abs(vRn), vec3(9.)) + 1e-5; a /= a.x + a.y + a.z; vec3 q = vRe / .0125; vec4 X = a.x > .05 ? anillas(q.zy) : vec4(0.), Y = a.y > .05 ? anillas(q.xz) : vec4(0.), Z = a.z > .05 ? anillas(q.xy) : vec4(0.);
        vec3 g = -(vec3(0., X.y, X.x) * a.x + vec3(Y.x, 0., Y.y) * a.y + vec3(Z.xy, 0.) * a.z); float h = X.z * a.x + Y.z * a.y + Z.z * a.z, tono = X.w * a.x + Y.w * a.y + Z.w * a.z;
        vec3 r1 = cross(wy, n), r2 = cross(n, wx); float de = dot(wx, r1); n = normalize(abs(de) * n - sign(de) * (dot(g, rx) * r1 + dot(g, ry) * r2) * 1.15 * ve * (length(wx) + length(wy)) / max(length(rx) + length(ry), 1e-6) * .5);
        c.rgb *= mix(1., (.20 + 1.28 * h) * (1. + tono * .30), ve); c.rgb *= mix(1., espejo(n), ma * .45) * mix(1., orilla(n, .26), ma); ao *= mix(1., .40 + .66 * h, ve); m.x = mix(m.x, .32, ve * h * .7); } } }
#elif defined ROPA
  m.z *= 1. - smoothstep(.10, .20, m.y) * smoothstep(.115, .140, m.z); /* (sin la trama, como en la losa del inventario, la marca del metal no es luz que pasa: se borra y queda el metal) */
#endif
`;
