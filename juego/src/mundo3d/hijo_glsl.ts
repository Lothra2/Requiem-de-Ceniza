// La piel de los hijos de la Madre, en la tarjeta: lo que hace que de lejos no sean una silueta de barro. Sin láminas: todo sale de cuentas sobre el cuerpo en su reposo (hombre_cienaga, 1,74 de alto, su frente es +z), así que va pegado y no hierve.
//   · la mitad que todavía es alguien (media cara y el brazo derecho) queda clara, con su ojo, su ceja y los dedos separados · la otra es barro seco, rajado, que chorrea, y en la cuenca vacía le arde algo chiquito, que late con el tambor
//   · de la cintura para abajo llevan pliegues. Y casi todos se ataron la manta de su cuna: en el Vientre es la misma, del mismo color, que se ve en la cama de la que se levantaron
// Solo en las dos tierras del Templo. `__hijosLisos` los deja como en el resto del acto.
import type * as T from 'three';
import { TEM } from './templo_glsl';
const VD = 'out vec3 vSr; flat out float vPa;\n', FD = /* glsl */ `in vec3 vSr; flat in float vPa; uniform vec4 uHijo, uHijoL;
vec3 relieveH(vec3 n, float h, float k) { vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy, n), r2 = cross(n, dx); float q = dot(dx, r1); return normalize(abs(q) * n - sign(q) * (dFdx(h) * r1 + dFdy(h) * r2) * k); }
`;
const VM = 'bool fuera = false; vSr = position; vPa = float(parte.x);';
const FM = /* glsl */ `{ vec3 p = vSr; float pa = vPa, se = fract(uHijo.w * .137) * 40., su = step(.5, uHijo.w), lu0 = dot(vC.rgb, vec3(.34)), hu = pa > .5 && pa < 1.5 ? smoothstep(.50, .62, lu0) * step(p.x, .035) : smoothstep(.47, .58, lu0) * step(3.5, pa) * step(pa, 5.5), ro = step(9.5, pa), an = atan(p.x, p.z + .015);
  float g1 = rn3(p * vec3(6., 3.6, 6.) + se), g2 = rn3(p * 21. + se), al = g2 * .25; vec3 ti = mix(uTinte, vec3(dot(uTinte, vec3(.34))), .55), a = c.rgb * ti;
  if (ro < .5) { float fa = pa > 5.5 && pa < 9.5 ? 1. : pa < .5 ? smoothstep(.96, .86, p.y) : 0., to = pa < .5 ? 1. - fa : 0., br = step(1.5, pa) * step(pa, 3.5);
    /* el barro: seco, en placas, con lo que chorrea */ float gr = smoothstep(.86, .97, 1. - abs(rn3(p * vec3(10., 8., 10.) + se) * 2. - 1.)), cho = smoothstep(.56, .74, rn(vec2(an * 5.5 + p.x * 9. + se, p.y * 1.7)));
    a *= .74 + .50 * g1; a = mix(a, a * vec3(.34, .31, .27), max(gr * .85, cho * .55) * (1. - hu) * (1. - fa)); al -= (gr * 1.1 + cho * .5) * (1. - hu);
    /* las costillas, apenas */ { float co = smoothstep(.15, -.75, sin(p.y * 52. + abs(p.x) * 9.)) * smoothstep(1.06, 1.14, p.y) * smoothstep(1.44, 1.34, p.y) * smoothstep(.02, .07, p.z); a *= 1. - .50 * co * to; al -= co * to * .7; }
    /* los pliegues, de la cintura a los pies, con el filo claro y el hueco hondo */ float on = an * 7. + 2.6 * rn(vec2(an * 1.3 + se, p.y * 1.6)) + p.y * 1.3, pl = sin(on) * .72 + sin(on * 2.3 + 1.7) * .28, va = smoothstep(.05, -.62, pl), ri = smoothstep(.35, .85, pl), man = su * fa;
    { /* la manta: a rayas, gastada, con flecos */ float y = p.y + .018 * pl + .010 * g1, f = fract(y * 4.3), r1 = step(.30, f) * step(f, .50), r2 = step(.64, f) * step(f, .71), fl = step(p.y, .075) * step(.45, fract(an * 11.)); vec3 m1 = uHijo.rgb * (.72 + .55 * g1 + .22 * g2), m2 = vec3(.72, .66, .50) * (.70 + .45 * g1); vec3 mt = mix(mix(m1, m2, max(r1, r2)), vec3(.16, .135, .095), smoothstep(.62, .84, rn3(p * 4.2 + se)) * .75); a = mix(a, mt, man * (1. - fl * .9)); }
    a *= 1. - .66 * va * fa + .34 * ri * fa; al += (ri - va) * fa * 1.1; a = mix(a, a * vec3(.36, .34, .30), smoothstep(.30, .02, p.y + .10 * (g1 - .5)) * fa); m.x = mix(m.x, .30, smoothstep(.22, .02, p.y) * fa);
    { /* la faja, con su nudo */ float fj = smoothstep(.030, .018, abs(p.y - .90 - .020 * sin(an * 2. + se))) * (pa < .5 ? 1. : fa); a = mix(a, mix(vec3(.13, .105, .07), uHijo.rgb * .55, .5 * su), fj * .9); al += fj; }
    if (hu > .01) { /* lo que todavía es de alguien */ vec3 pi = vec3(.70, .515, .375) * (.82 + .26 * g1 + .10 * g2); if (pa > 3.5) { float ma = smoothstep(.97, .90, p.y), de = smoothstep(.20, .0, abs(fract((p.z * 1.1 - p.x * .4) * 21. + .2) - .5)) * smoothstep(.91, .87, p.y); pi *= (1. - .62 * de * ma) * (1. - .40 * smoothstep(1.24, 1.16, p.y) * smoothstep(1.08, 1.14, p.y)); } a = mix(a, pi, hu * .86); al *= 1. - .8 * hu; }
    if (pa > .5 && pa < 1.5 && p.z > .0) { vec2 o = (p.xy - vec2(-.040, 1.640)) / vec2(.036, .024); float oj = dot(o, o), ce = smoothstep(.016, .008, abs(p.y - 1.685 - .25 * (p.x + .04))) * step(-.085, p.x) * step(p.x, .004); a = mix(a, vec3(.055, .036, .028), max(smoothstep(1.25, .75, oj) * .95, ce * .85) * hu); a = mix(a, vec3(.86, .82, .70), smoothstep(.22, .08, oj) * hu);
      vec2 h = (p.xy - vec2(.060, 1.632)) / vec2(.044, .036); float hz = dot(h, h); a = mix(a, vec3(.030, .020, .014), smoothstep(1.3, .7, hz) * .95); float ar = smoothstep(.30, .05, hz); a = mix(a, vec3(1., .70, .32), ar); m.w = max(m.w, ar * (.10 + .16 * uHijoL.x));
      vec2 b = (p.xy - vec2(-.005, 1.535)) / vec2(.040, .022); a = mix(a, vec3(.060, .030, .024), smoothstep(1.2, .7, dot(b, b)) * .9); a *= 1. - .35 * smoothstep(.05, .0, abs(p.x - .018)) * step(p.y, 1.70); } }
  else a *= .80 + .40 * g1;
  c.rgb = a; n = relieveH(n, al, .020); }`;
/** Se la pone a un cuerpo. `manta`: de qué color es la suya (nada: sin manta). */
export function pielHijo(o: T.Object3D, sem: number, manta: [number, number, number] | null) {
  if ((globalThis as any).__hijosLisos) return; const m = manta ?? [120, 100, 70], u = { value: { x: (m[0] / 255) ** 1.35, y: (m[1] / 255) ** 1.35, z: (m[2] / 255) ** 1.35, w: manta ? 1 + sem : 0.2 } as any };
  o.traverse((q) => { const mm = (q as T.Mesh).material as any; for (const e of Array.isArray(mm) ? mm : mm ? [mm] : []) { if (!e.fragmentShader?.includes('c.rgb *= uTinte;') || e.userData.hijo) continue; e.fragmentShader = e.fragmentShader.replace('void main() {', FD + 'void main() {').replace('c.rgb *= uTinte;', FM); e.vertexShader = e.vertexShader.replace('void main() {', VD + 'void main() {').replace('bool fuera = false;', VM); e.uniforms.uHijo = u; e.uniforms.uHijoL = TEM.uLat; e.userData.hijo = true; e.needsUpdate = true; } });
}
