// Un hoyo que se mira desde arriba y arde en el fondo (el Nido de la Araña). Tres cosas, y de ahí sale que un vacío se lea como vacío y un piso como piso:
//   1. Las paredes que dan al hoyo reciben la luz DESDE ABAJO, más cuanto más hondas. Lo que se pisa mira para arriba y no la recibe: el piso es lo oscuro y frío, la caída es lo tibio.
//   2. Lo que está más abajo que uno se ve a través de más aire, primero polvo y después brasa. No depende de dónde está uno: depende de cuánto hay hasta allá.
//   3. En el fondo, la cama de brasas: ceniza con venas que respiran.
// Son cinco números compartidos (BRASA) y tres pedazos de programa que luz.ts mete en el suyo. Sin láminas nuevas. Con `uBrasa.w` en 0 no pasa nada. Lo pone nido_luz.ts.
import * as T from 'three';
export const BRASA = { /** el medio del hoyo (x, z), hasta dónde llega, y cuánto arde ahora */ uBrasa: { value: new T.Vector4(0, 0, 1, 0) }, /** la altura de la boca, a cuánto está el fuego, y a qué altura va uno */ uBrasaH: { value: new T.Vector3(0, -35, 0) }, uBrasaC: { value: new T.Color(1, 0.4, 0.13) }, uPolvoC: { value: new T.Color(0.03, 0.03, 0.045) } };
export const BRASA_U = /* glsl */ `uniform vec4 uBrasa; uniform vec3 uBrasaH, uBrasaC, uPolvoC;
`;
/** Antes de la cuenta: lo que se pisa va liso, oscuro y frío, para que los hilos y quien camina se lean encima. */
export const BRASA_PISO = /* glsl */ `if (uBrasa.w > 0. && tipo > 39.5 && tipo < 69. && n.y > .4) { float k = smoothstep(.4, .75, n.y); n = normalize(n + vec3(0., 1.1 * k, 0.)); ao = mix(ao, 1., .3 * k); alb = mix(alb, mix(vec3(dot(alb, vec3(.3, .59, .11))) * vec3(.96, .95, 1.06), alb, .5) * .44, k); }
`;
/** Dentro de la cuenta de la luz (E, S, n, P, ao, al, pasa, tipo). */
export const BRASA_LUZ = /* glsl */ `if (uBrasa.w > 0.) { vec2 vb = uBrasa.xy - P.xz; float q = length(vb), so = clamp((uBrasaH.x - P.y) / 24., 0., 1.5); vec3 Lb = normalize(vec3(vb.x, min(-8., uBrasaH.y - P.y), vb.y)); float nl = dot(n, Lb), k = (max(nl, 0.) + max(nl * .5 + .5, 0.) * .05 + pasa * .22) * (.05 + .95 * so * so) * smoothstep(uBrasa.z, 20., q) * uBrasa.w * (tipo > 150. ? .55 : 1.); E += uBrasaC * k * mix(1., ao, .6); S += uBrasaC * k * f0 * pow(max(dot(n, normalize(Lb + V)), 0.), 14.) * (1. - al) * 2.; }
`;
/** Al final, con el color ya hecho: el aire que hay hasta allá abajo, y las brasas. Lejos del medio el aire es polvo y noche: ahí un hueco es negro. */
export const BRASA_AIRE = /* glsl */ `if (uBrasa.w > 0. && d < 1.) { float q = length(P.xz - uBrasa.xy), de = smoothstep(uBrasa.z + 9., uBrasa.z - 7., q), so = clamp((uBrasaH.x - P.y) / 30., 0., 1.), ba = max(0., uBrasaH.z - 3.4 - P.y), f = (1. - exp(-ba * .036)) * de * (tipo > 150. ? .4 : 1.), ca = exp(-q * q * .0007); vec2 is = vec2(P.x - P.z, P.x + P.z); float r = smoothstep(.22, .8, rn(is * vec2(.05, .085) + vec2(uT * .024, -uT * .03)) * .62 + rn(is * vec2(.13, .21) - vec2(uT * .03, uT * .05)) * .38);
    float br = smoothstep(uBrasaH.y + 3.4, uBrasaH.y + .8, P.y); if (br > 0. && tipo < 150.) { float al2 = P.y - uBrasaH.y; vec2 u = (P.xz + vec2(.5, -.36) * al2 + (vec2(rn(vec2(al2 * .8, P.x * .16)), rn(vec2(al2 * .66 + 5., P.z * .16))) - .5) * min(4.4, al2 * 1.3)) * .3; /* (por la pared sube como una vena, no se estira) */ float a = rn(u + rn(u * .6 + 4.) * 1.7), v = pow(1. - abs(a * 2. - 1.), 9.), b = rn(P.xz * .1 + vec2(uT * .017, 3.)), la = .62 + .38 * sin(uT * .8 + b * 11.); col = mix(col, vec3(.010, .007, .009) + (vec3(5., 1.05, .12) * v * la * smoothstep(.2, .7, b) + vec3(.95, .13, .012) * b * b * la) * ca * uBrasa.w, br); }
    col *= 1. - .97 * smoothstep(6.8, 10.5, uBrasaH.z - P.y) * smoothstep(54., 66., q) * step(tipo, 150.); /* (los pozos de los costados no son el hoyo: se los come lo negro) */ f *= 1. - .62 * smoothstep(27., 21., q) * smoothstep(uBrasaH.y + 7., uBrasaH.y + 9.5, P.y);
    col = mix(col, mix(uPolvoC, uBrasaC * .078, ca * smoothstep(.2, 1., so)) * (.3 + 1.15 * r) * (.5 + .5 * uBrasa.w), f); /* (lo que sube por la rendija, alrededor de la piedra de ella) */ col += uBrasaC * uBrasa.w * .06 * exp(-abs(q - 25.5) * .34) * smoothstep(-17., -27., P.y - uBrasaH.x) * step(tipo, 150.) * (1. - .7 * br); }
  `;
