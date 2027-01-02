// La gente del norte vista de cerca, a la luz de la vela de la charla: lo que a la distancia del juego no cabe en un punto. Se le agrega a la materia del cuerpo que habla y a ninguna otra, así que el pueblo no paga nada.
// - El pelo (norte_pelo.py): cada mechón se abre en tres hebras, cada una con su largo, su claro y su cana. Nunca una tira entera de un color, ni una blanca al lado de una negra: «parece papel rasgado», dijo el que miró.
// - La cara: su color y su relieve vienen en una lámina propia (`ui/cara_<quién>.webp`, norte_piel.py, 512 x 256), vista de frente: a la izquierda el color, a la derecha lo que sube (r) y lo hondo (g). Mientras no llega, la cara va con el color de sus puntos. Una sola a la vez: se suelta con quien la tenía.
// - El resto de la piel deja de ser cera: manchas, grano, y un brillo que no es parejo.
// - La lana cuelga: pliegues anchos que no son del molde, lo gastado, las motas y la pelusa que agarra la luz en la orilla.
// `__sinCerca4`, antes de cargar: como antes.
import * as T from 'three';
import { RAIZ } from './escena3d';
import { lamina } from './piezas';
import type { Cuerpo } from './cuerpo';

/** Quién tiene su lámina. */ const CON_CARA = new Set(['kari', 'ulfar', 'orm', 'marinero', 'una', 'ketil']);
const VD = 'out vec3 vHe, vCx, vCy; flat out float vHp; uniform mat3 uNr;\n', VM = 'bool fuera = false; vHp = parte.x; vHe = vec3(mat.y * 5., mat.w * 20., parte.w); vCx = uNr[0]; vCy = uNr[1];', VN = 'n = mat3(m) * n; vCx = mat3(modelMatrix) * (mat3(m) * uNr[0]); vCy = mat3(modelMatrix) * (mat3(m) * uNr[1]);';
const FD = /* glsl */ `in vec3 vHe, vCx, vCy; flat in float vHp; uniform sampler2D uCara; uniform vec3 uNo; uniform mat3 uNr; uniform vec2 uNk; uniform mat4 viewMatrix;
float plie(vec3 p) { return rn3(p * vec3(12., 2.3, 12.) + 3.) * .66 + rn3(p * vec3(27., 6.5, 27.) + 9.) * .34; } /* (largos y para abajo: redondos, en una capa parecían manchas de camuflaje) */
`;
const FM = /* glsl */ `{ vec3 rx = dFdx(vPu), ry = dFdy(vPu), wx = dFdx(vW), wy = dFdy(vW), r1 = cross(wy, n), r2 = cross(n, wx); float px = max(max(length(rx), length(ry)), 1e-6), de = dot(wx, r1), esc = (length(wx) + length(wy)) / max(length(rx) + length(ry), 1e-6); vec3 ojo = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  if (abs(vHp - 12.) < .5) { float id = floor(vHe.z + .5), ca = clamp((m.z - .14) * 20., 0., 1.); m.z = .14;
    if (id > 31.5) { float v = clamp(vHe.y, 0., 1.), u3 = clamp(vHe.x, 0., .999) * 3., pw = fwidth(u3), j = floor(u3), h = h12(vec2(id * 1.73 + 3., j * 7.1 + 1.)), g = h12(vec2(id * 3.17, j * 5.3 + 11.)), fi = .62 + .44 * h, x = u3 - j - .5 + .15 * sin(v * 8. + h * 6.3) * v, an = .52 * (1. - .50 * v) * smoothstep(fi, fi - .24, v);
      if (v > fi || abs(x) > max(an, .5 * min(pw, 1.2))) discard;
      float lo = clamp(x / max(an, .05), -1., 1.); c.rgb *= (.76 + .48 * h) * (1.05 - .15 * lo * lo); c.rgb = g < ca ? mix(c.rgb, vec3(.70, .69, .67) * (.72 + .40 * h), .52) : c.rgb * (1. - .20 * ca); m.x = .52 + .18 * h; n = normalize(n + normalize(cross(n, vec3(.02, 1., .03))) * (lo * .22 + (h - .5) * .40)); }
    else { float f = min(150., .55 / px), a = rn3(vPu * vec3(f, f * .13, f) + 5.), b = rn3(vPu * vec3(f * .42, f * .07, f * .42) + 17.); c.rgb *= .56 + .50 * a + .42 * b; c.rgb = mix(c.rgb, vec3(.66, .65, .63), ca * .55 * smoothstep(.52, .72, a)); m.x = .62; } }
  else if (m.z > .12 && m.z < .285 && m.y < .04 && m.x < .74 && m.x > .24) { /* la piel */
    vec3 h = (vPu - uNo) * uNr * uNk.x; float cara = uNk.y * smoothstep(4., 24., h.z) * smoothstep(-124., -108., h.y) * smoothstep(81., 74., h.y) * smoothstep(80., 74., abs(h.x)) * smoothstep(.06, .34, dot(normalize(vPn), uNr[2])), g1 = rn3(vPu * 150.), g2 = rn3(vPu * 330. + 5.), g3 = rn3(vPu * 46. + 9.), fi = 1. - smoothstep(.0022, .0052, px);
    if (cara > .01) { vec2 q = clamp(vec2((h.x + 80.) / 160., (82. - h.y) / 210.), .004, .996); vec3 tc = texture(uCara, vec2(q.x * .5, q.y)).rgb, t0 = texture(uCara, vec2(.5 + q.x * .5, q.y)).rgb, Ex = normalize(vCx), Ey = normalize(vCy), Ez = cross(Ex, Ey); vec2 w = t0.xy * 2. - 1.;
      vec3 no = normalize(Ex * w.x + Ey * w.y + Ez * sqrt(max(.02, 1. - dot(w, w)))); n = normalize(mix(n, normalize(no + (no - n) * .45), cara)); c.rgb = mix(c.rgb, tc, cara); ao *= mix(1., .42 + .58 * t0.b, cara); m.x = mix(m.x, .42 + .20 * t0.b, cara); } /* (el surco, un poco más hondo que de verdad: a este tamaño de punto se pierde) */
    if (uNk.y > .5 && vHp < 1.5) { /* (el cuello toma el tono de la quijada, que viene en la lámina: pintado aparte salía más colorado que la cara) */ vec3 tj = textureLod(uCara, vec2(.25, .76), 4.).rgb; float lu = dot(c.rgb, vec3(.3, .59, .11)) / max(dot(tj, vec3(.3, .59, .11)), .02); c.rgb = mix(c.rgb, tj * (.72 + .28 * clamp(lu, .4, 1.5)) * 1.06, .92 * (1. - cara)); ao = mix(ao, max(ao, .82), .6 * (1. - cara)); } /* (y su claridad: más oscuro, a la luz de la vela, se pone colorado) */
    float re = (1. - cara * .6) * (vHp < 1.5 ? .45 : 1.); c.rgb *= 1. + re * ((g1 - .5) * .20 + (g2 - .5) * .22 * fi); c.rgb = mix(c.rgb, c.rgb * vec3(1.05, .84, .80), re * .5 * smoothstep(.48, .74, g3)); m.x = clamp(m.x + (g1 - .5) * .16 + (g2 - .5) * .14, .22, .80); }
  else if (m.x > .872 && m.y < .06) { /* la lana y la tela gruesa: el cuerpo que hay debajo no es un molde */
    float p0 = plie(vPu), gx = plie(vPu + rx) - p0, gy = plie(vPu + ry) - p0, g2 = rn3(vPu * 210. + 5.), ga = smoothstep(.55, .78, rn3(vPu * 7.3 + 31.)); n = normalize(abs(de) * n - sign(de) * (gx * r1 + gy * r2) * .014 * esc); c.rgb *= (.90 + .20 * p0) * (1. + (g2 - .5) * .26); c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))) * vec3(1.10, 1.04, .96), .26 * ga); ao *= .80 + .20 * smoothstep(.30, .55, p0);
    float bo = 1. - abs(dot(n, ojo)); bo = bo * bo * bo; c.rgb += (c.rgb * .9 + .045) * bo * (.30 + .9 * g2); c.rgb = mix(c.rgb, c.rgb * 1.5 + .05, step(.985, h13(floor(vPu * 170.))) * .6); m.x = .95; } }
  c.rgb *= uTinte;`;
let nada: T.DataTexture | null = null; const vacia = () => { if (!nada) { nada = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); nada.needsUpdate = true; } return nada as T.Texture; };
/** Al que habla, lo suyo de cerca. `R`: su retrato, con dónde le quedó la cabeza en su reposo. Solo para los que van tejidos (`punto` en su ficha). */
export function deCerca(R: { c: Cuerpo; marcas: { X: number[]; Y: number[]; Z: number[]; k: number; o: number[] } | null; tira: () => void }): void {
  const e = R.c.m, M = R.marcas, id = R.c.md.id; if ((globalThis as any).__sinCerca4 || !M || !e.defines?.PUNTO || !e.fragmentShader.includes('c.rgb *= uTinte;') || e.userData.cerca4) return;
  e.fragmentShader = e.fragmentShader.replace('void main() {', () => FD + 'void main() {').replace('c.rgb *= uTinte;', () => FM); e.vertexShader = e.vertexShader.replace('void main() {', () => VD + 'void main() {').replace('bool fuera = false;', () => VM).replace('n = mat3(m) * n;', () => VN);
  const u = e.uniforms, kk = { value: new T.Vector2(1000 / M.k, 0) }; u.uCara = { value: vacia() }; u.uNo = { value: new T.Vector3(...(M.o as [number, number, number])) }; u.uNr = { value: new T.Matrix3().set(M.X[0], M.Y[0], M.Z[0], M.X[1], M.Y[1], M.Z[1], M.X[2], M.Y[2], M.Z[2]) }; u.uNk = kk; e.userData.cerca4 = true; e.needsUpdate = true;
  if (!CON_CARA.has(id)) return; let t: T.Texture | null = null, fue = false; const tira = R.tira.bind(R); R.tira = () => { fue = true; t?.dispose(); t = null; tira(); };
  void lamina(`${RAIZ}ui/cara_${id}.webp`).then((q) => { if (fue) { q.dispose(); return; } t = q; q.generateMipmaps = true; q.minFilter = T.LinearMipmapLinearFilter; q.magFilter = T.LinearFilter; q.needsUpdate = true; u.uCara.value = q; kk.value.y = 1; }).catch(() => { /* sin lámina, el color de sus puntos */ });
}
