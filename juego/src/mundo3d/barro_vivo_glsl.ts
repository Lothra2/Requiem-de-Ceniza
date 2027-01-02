// El barro vivo: la materia de la Madre Ciénaga y de su casa (acto 3, el Vientre). Un solo barro para el cuerpo de ella (madre_glsl.ts), para el charco donde se sienta (madre_poza.ts) y, como clase 18 de las piezas, para las paredes, el piso y las raíces de la sala: por eso no se ve dónde termina ella.
//   Sin láminas ni coordenadas: todo sale de cuentas sobre el sitio, así que no se repite ni pide costura. Tiene dos caras y una orilla: seco (claro, mate, cuarteado, cada pedazo con el borde levantado y la raja honda) y mojado (oscuro, brillante, con hilos que corren para abajo), y entre los dos la marca oscura de hasta dónde llegó el agua. Y los bichos.
// PARA VESTIR LA SALA: `k.usa(BARRO_VIVO, color)` en un `Cantero`, como cualquier otra clase. El color es el tinte (sobre [150, 130, 110] no cambia nada), `k.asp` dice cuánto de seco (255 cuarteado, 40 empapado, en el medio a manchas) y `k.brilla` cuánta brasa le entra por las rajas (0 nada, 120 mucha), que late con ella. `barroV` es su pulso y de dónde sale: lo pone madre_viva.ts.
//   En un programa propio (uno que no sea de piezas): RUIDO_GLSL (materia.ts) + BARRO_VIVO_GLSL, y `barroVivo(p, n, mojado, reloj, punto)`, con `p` en metros (las celdas del mundo por 0,457) y `punto` lo que mide un punto del dibujo en esos metros (en PC 0,020).
import * as T from 'three';
export const BARRO_VIVO = 18;
/** x, cuánto late ahora (0 a 1); y, cuánta brasa (0 a 1); z y w, dónde está ella. */ export const barroV = { value: new T.Vector4(0, 0, 146, 120) };
export const BARRO_VIVO_GLSL = /* glsl */ `
struct Barro { vec3 c; float asp, alto, ao, raja; };
vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
/* los pedazos del barro seco: cuánto falta para la raja, la suerte de ese pedazo, y qué tan al medio está */ vec3 cuarteo(vec3 p) { vec3 i = floor(p), f = p - i; float a = 9., b = 9., s = 0.; for (int k = 0; k < 27; k++) { vec3 g = vec3(k % 3, (k / 3) % 3, k / 9) - 1., h = h33(i + g), d = g + h * .84 + .08 - f; float l = dot(d, d); if (l < a) { b = a; a = l; s = h.x; } else if (l < b) b = l; } a = sqrt(a); return vec3(sqrt(b) - a, s, a); }
/* uno que camina, se para y dobla: dónde está ahora en su cuadro */ float bicho(vec2 q, float t) { vec2 i = floor(q), f = q - i - .5; float a = h12(i + 3.1); if (a > .26) return 0.; float s = t * (.30 + .9 * a) + a * 90.; s = floor(s) + smoothstep(.0, .62, fract(s)); vec2 c = .33 * vec2(sin(s), sin(s * 1.7 + a * 40.)), v = vec2(cos(s), 1.7 * cos(s * 1.7 + a * 40.)); v /= max(length(v), .01); vec2 d = f - c; d = vec2(dot(d, v), dot(d, vec2(-v.y, v.x))) / vec2(.060, .034); return smoothstep(1.1, .7, length(d)); }
Barro barroVivo(vec3 p, vec3 n, float mo, float t, float px) {
  Barro b; float g = rn3(p * 2.1 + 1.7), h = rn3(p * 6.7 + 4.), f = rn3(p * 21. + 9.), ar = clamp(n.y, 0., 1.);
  /* lo que corre, solo por lo parado */ float hi = rn3(vec3(p.x * 6.1 + g * 1.4, p.y * .8 + t * .13, p.z * 6.1)), h2 = rn3(vec3(p.x * 13., p.y * 1.5 + t * .30, p.z * 13. + 5.)), co = smoothstep(.57, .72, hi * .7 + h2 * .3) * (1. - ar) * smoothstep(.10, .45, mo);
  float w = mo * 1.2 + (g - .5) * 1.1 + (h - .5) * .35; float se = smoothstep(.62, .34, w); w = max(1. - se, co); /* (se: lo seco) */
  vec3 cu = cuarteo(p * 2.9 + (vec3(h, g, f) - .5) * vec3(.9, .9, .25)); float an = max(.050, px * 2.3), ra = (1. - smoothstep(an * .20, an, cu.x)) * smoothstep(.22, .50, g * .6 + cu.y * .5), bo = smoothstep(.30, .10, cu.x) * (1. - ra); /* (no todas las rajas llegaron: la suerte de cada pedazo) */
  vec3 s = mix(vec3(.262, .220, .176), vec3(.430, .374, .306), clamp(cu.y * .30 + g * .75 - .05, 0., 1.)) * (.78 + .26 * f + .18 * h) + vec3(.050, .045, .036) * bo; s *= 1. - .22 * smoothstep(.55, .2, cu.z) * h; /* (el medio del pedazo, donde se secó último) */
  vec3 m = mix(vec3(.115, .078, .055), vec3(.265, .185, .130), h * .7 + f * .3) * (1. - .30 * co);
  b.c = mix(s, m, w); b.c = mix(b.c, vec3(.040, .027, .020), ra * (1. - w) * .80); b.c *= 1. - .34 * exp(-pow((w - .42) * 4.2, 2.)); b.asp = mix(.93 - .10 * f, .17 + .26 * h, w) * (1. - .45 * co); b.alto = (1. - w) * (min(cu.x, .4) * .9 + bo * .22 - ra * .9 + f * .28 + h * .35) + w * (h * .9 + f * .16 + co * .35); b.ao = 1. - .55 * ra * (1. - w); b.raja = ra * (1. - w); return b; }
/* por dónde sube la brasa: venas que se buscan y se parten, no baldosas */ float vena(vec2 p, float t) { vec2 w = vec2(rn(p * 1.3 + vec2(t * .10, 3.)), rn(p * 1.3 + vec2(7., -t * .08))); float a = 1. - abs(rn(p * .95 + w * 1.7) * 2. - 1.), b = 1. - abs(rn(p * 2.3 + w * 2.4 + 11.) * 2. - 1.); return max(smoothstep(.80, .985, a), .75 * smoothstep(.87, .99, b)); }
/* la brasa, de apenas tibia a blanca */ vec3 ascua(float k) { return mix(mix(vec3(.30, .030, .012), vec3(1., .26, .045), smoothstep(.0, .55, k)), vec3(1., .76, .36), smoothstep(.55, 1.05, k)); }
`;
export const BARRO_VIVO_FD = `#ifdef PIEZA
uniform vec4 uBarroV;${BARRO_VIVO_GLSL}#endif
`;
export const BARRO_VIVO_FM = /* glsl */ `#ifdef PIEZA
  if (vClase > 17.5 && vClase < 18.5) { vec3 p = vW * .457; float mo = clamp(1.25 - m.x * 1.30, 0., 1.), ca = m.w; Barro b = barroVivo(p, n, mo, uT, .020); c.rgb = b.c * (c.rgb / vec3(.588, .510, .431)); vec2 e = vW.xz - uBarroV.zw; float d = length(e), on = exp(-pow((d - (1. - uBarroV.x) * 26.) * .22, 2.)) * step(.02, uBarroV.x); vec2 q = n.y > .6 ? p.xz : vec2(p.x + p.z, p.y * 1.2); float bi = bicho(q * 1.3, uT); c.rgb = mix(c.rgb, vec3(.030, .022, .020), bi);
    vec3 a = dFdx(vW), b2 = dFdy(vW), r1 = cross(b2, n), r2 = cross(n, a); float k = dot(a, r1); n = normalize(abs(k) * n - sign(k) * (dFdx(b.alto) * r1 + dFdy(b.alto) * r2) * .11); ao *= b.ao; m = vec4(mix(b.asp, .30, bi), 0., .05, 0.); if (ca > .002) { float l = clamp(ca * 2. * (.35 + .65 * uBarroV.y) * (.55 + .45 * uBarroV.x + .8 * on), 0., 1.); c.rgb = mix(c.rgb, ascua(l), b.raja * min(1., l * 1.6)); m.w = b.raja * l * .16; } }
#endif
`;
