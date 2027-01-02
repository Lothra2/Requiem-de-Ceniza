// Fuego, humo, polvo y niebla con volumen de verdad: cada nube es una esfera que se recorre por dentro (no un cartel), se corta contra lo que tiene detrás y sale en pocos colores con la trama del mundo.
// Sirve igual para la bola que vuela, la explosión, el humo que queda, el aliento de hielo y el sol negro.
import * as T from 'three';
import { comunes, RUIDO_GLSL } from './materia';
import { calidad, type Pintor } from './luz';

/** El humo es un gris tibio: con más azul que verde salía lila, y más todavía encima de la arena (`__humoRosado3d` el de antes). */ const HUMO = new T.Vector3(0.056, 0.0505, 0.043), HUMO0 = new T.Vector3(0.055, 0.05, 0.052), uHumo = { get value() { return (globalThis as any).__humoRosado3d ? HUMO0 : HUMO; } }, uViejo = { get value() { return (globalThis as any).__humoRosado3d ? 1 : 0; } };
/** El humo y el polvo, ralos delante de los cuerpos (`__humoEntero3d` los deja enteros). */ const uRalo = { get value() { return (globalThis as any).__humoEntero3d ? 0 : 1; } };
/** Qué es cada nube. */
/** Puntos de lámina por punto del dibujo (más de 1 en Detalle Fino): ahí el humo, el frío, el polvo, el vapor y el veneno van lisos, sin trama. */
export const finoU = { value: 1 };
/** De qué color es el polvo que se levanta: el de la tierra que se pisa (en Sahrim, arena). */
export const polvoCl = { value: new T.Vector3(0.16, 0.125, 0.09) };
export const NUBE = { fuego: 0, humo: 1, frio: 2, negro: 3, arcano: 4, polvo: 5, vapor: 6, bola: 7, sol: 8, magma: 9, veneno: 10, incendio: 11, /** como `negro`, pero nace frío: la sombra que se lleva a Vesperio, sin fogonazo */ sombra: 12, /** como `negro` pero de icor: del verde encendido a lo negro (la Panacea de Lavit) */ icor: 13 } as const;
export interface Nube { x: number; y: number; z: number; r: number; /** segundos que lleva y que dura */ t: number; dur: number; cl: number; sem: number; k: number; vx: number; vy: number; vz: number; /** cuánto se estira en el rumbo que lleva */ est: number; /** cuánto crece el radio del comienzo al final */ crece: number; fija?: boolean; /** cuánto la frena el aire (1,6 si no se dice) */ lento?: number; /** cuánto toma de las luces de al lado (1 si no se dice): en una sala llena de fuegos el polvo salía blanco */ toma?: number }

const VERT = /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uCam; in vec3 position; in vec4 sitio, cual, rumbo, fuegos, deDonde; out vec3 vP; flat out vec4 vS, vQ, vR, vL, vA; out vec3 vD;
void main() { vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); float e = sitio.w * (1.32 + rumbo.w * .9); vec3 w = sitio.xyz + (R * position.x + U * position.y) * e; vP = w - sitio.xyz; vS = sitio; vQ = cual; vR = rumbo; vL = fuegos; vA = deDonde; vD = uCam.w > .5 ? normalize(w - uCam.xyz) : -F; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec3 vP, vD; flat in vec4 vS, vQ, vR, vL /* lo que le llega de los fuegos de al lado */, vA /* y de dónde */; uniform vec3 uPolvo, uHumo; uniform float uFino, uRalo, uViejo; uniform sampler2D uD, uG2; uniform mat4 uInv; uniform vec2 uTam, uPix; uniform vec4 uCam; uniform float uT; uniform vec3 uCielo, uLunaC, uRayoC; uniform float uRayoOn; layout(location = 0) out vec4 o;
${RUIDO_GLSL}
const float B4[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
/* de temperatura a color: siete escalones de brasa (la paleta del fuego del juego) */
vec3 brasa(float q) { return q < .16 ? vec3(.045, .012, .008) : q < .3 ? vec3(.24, .02, .006) : q < .44 ? vec3(.72, .085, .01) : q < .58 ? vec3(1.42, .31, .028) : q < .72 ? vec3(2.05, .74, .09) : q < .86 ? vec3(2.5, 1.35, .3) : vec3(2.9, 2.2, 1.); }
void main() {
  float R = vS.w, a = clamp(vQ.x, 0., 1.), k = vQ.w, sem = vQ.z; int cl = int(vQ.y + .5); float fri = 0.; if (cl == 12) { cl = 3; fri = uViejo > .5 ? 0. : .5; } bool ico = cl == 13; if (ico) { cl = 3; fri = .2; } ivec2 px = ivec2(gl_FragCoord.xy), b = ivec2(floor(gl_FragCoord.xy + uPix)) & 3; float tr = (B4[b.y * 4 + b.x] + .5) / 16.;
  /* hasta dónde llega el rayo: lo que haya detrás lo corta */
  float d = texelFetch(uD, px, 0).r; vec4 q0 = uInv * vec4(gl_FragCoord.xy / uTam * 2. - 1., d * 2. - 1., 1.); vec3 S = q0.xyz / q0.w - vS.xyz; float fondo = d >= 1. ? 1e3 : dot(S - vP, vD);
  float L = R * (1.3 + vR.w * .9), t0 = -L, t1 = min(L, fondo); if (t1 <= t0) discard;
  float n0 = float(PASOS), paso = 2. * L / n0; vec3 ej = vR.xyz; float es = vR.w; float T0 = uT * (cl == 7 || cl == 9 ? 2.4 : 1.) + sem * 13.; vec3 col = vec3(0.); float al = 0.;
  float crece = cl == 0 || cl == 3 ? 1. - exp(-a * 9.) : 1.; float vida = cl == 11 ? smoothstep(0., .06, a) * (1. - smoothstep(.5, 1., a)) : cl == 0 || cl == 3 ? 1. - smoothstep(.45, 1., a) : cl == 7 || cl == 8 || cl == 9 ? 1. : smoothstep(0., .12, a) * (1. - smoothstep(.35, 1., a));
  /* el humo, el polvo, el vapor, el frío y el veneno no esconden a nadie: delante de un cuerpo van ralos, y más delante del héroe */
  if (uRalo > .5 && (cl == 1 || cl == 2 || cl == 4 || cl == 5 || cl == 6 || cl == 10)) { float cu = texelFetch(uG2, px, 0).a * 255.; if (cu > 150.) vida *= cu > 195. ? .3 : .55; }
  /* el sol negro: el disco apagado tapa su propia corona */
  if (cl == 8) { vec3 im = (vP - vD * dot(vP, vD)) / R; float bi = length(im), am = sqrt(max(0., .3 - bi * bi)); if (bi < .545 && -am * R < fondo) { o = vec4(vec3(.004, .002, .007) + vec3(.5, .06, .01) * smoothstep(.47, .545, bi), 1.); return; } }
  for (int i = 0; i < PASOS; i++) {
    float t = t0 + (float(i) + tr) * paso; if (t > t1) break; vec3 p = (vP + vD * t) / R; if (es > 0.) { float h = dot(p, ej); p -= ej * h * (1. - 1. / (1. + es * (h < 0. ? 1.6 : .15))); }
    float r = length(p); if (r > 1.35) continue; float n = rn3(p * 2.1 + vec3(sem * 7., -T0 * .8, sem * 3.)) * .58 + rn3(p * 4.6 + vec3(sem * 3., -T0 * 1.7, 0.)) * .29 + rn3(p * 9.3 - vec3(0., T0 * 2.6, sem)) * .13; float de, te;
    if (cl == 0 || cl == 3) { float hollow = smoothstep(.0, .75, a) * .62; de = (.86 * crece - r + (n - .5) * 1.15 - (p.y < 0. ? -p.y * .25 : 0.)) * 3.4; de -= smoothstep(hollow, hollow - .35, r) * a * 2.2; te = 1.16 - a * 1.55 + (n - .5) * 1.05 - r * .22; }
    else if (cl == 7) { de = (.62 - r + (n - .5) * .85) * 4.; te = 1.12 - r * .95 + (n - .5) * .8; }
    else if (cl == 9) { de = (.5 - r + (n - .5) * .55) * 6.; te = .98 - r * .9 + (n - .5) * 1.1; }
    else if (cl == 8) { float bo = .6 + (n - .5) * .16; de = r < .56 ? 1. : smoothstep(bo + .34, bo - .05, r + (n - .5) * .5) * 1.6; te = r < .56 ? 0. : 1.02 - (r - .56) * 2.1 + (n - .5) * 1.1; }
    else if (cl == 11) { de = (.86 - r + (n - .5) * 1.5) * 1.7; te = 0.; }
    else if (cl == 5) { de = uViejo > .5 ? (.72 - r + (n - .5) * 1.75) * 1.5 : (.64 - r + (n - .5) * 2.3) * 1.35; te = 0.; }
    else if (cl == 6 && uViejo < .5) { /* (el vapor es hilachas y no una bola: el borde se lo come el ruido) */ de = (.66 - r + (n - .5) * 2.1) * 1.5; te = 0.; }
    else { de = (.8 - r + (n - .5) * 1.25) * 1.9; te = 0.; }
    de = clamp(de, 0., 1.); if (de <= .01) continue; vec3 c; float op;
    if (cl == 0 || cl == 7 || cl == 9) { te = clamp(te + (tr - .5) * .09, 0., 1.); c = brasa(te) * (cl == 9 ? 1.15 : 1.); op = te < .2 ? .75 : 1.; float luz = uRayoOn * .12; if (te < .22) c += ((uViejo > .5 ? vec3(.035, .032, .034) : vec3(.035, .0325, .028)) + uLunaC * .012 + uRayoC * luz) * (.6 + p.y * .5); }
    else if (cl == 3) { te = clamp(te - fri + (tr - .5) * .09, 0., 1.); c = ico ? (te > .88 ? vec3(.75, 2.1, .3) : te > .74 ? vec3(.1, .8, .045) : te > .6 ? vec3(.018, .26, .014) : te > .46 ? vec3(.007, .085, .007) : te > .3 ? vec3(.005, .026, .005) : vec3(.0035, .0085, .0035)) : uViejo > .5 ? (te > .86 ? vec3(1.9, .52, .12) : te > .66 ? vec3(1.05, .1, .05) : te > .48 ? vec3(.36, .024, .06) : te > .34 ? vec3(.1, .008, .05) : vec3(.014, .006, .022)) : /* del blanco al rojo de sangre y de ahí a lo negro, sin pasar por el rosado */ te > .97 ? vec3(3., 1.7, .55) : te > .86 ? vec3(2.1, .66, .1) : te > .72 ? vec3(1.15, .15, .018) : te > .56 ? vec3(.44, .026, .01) : te > .42 ? vec3(.12, .007, .012) : te > .28 ? vec3(.035, .005, .02) : vec3(.011, .005, .018); op = 1.; }
    else if (cl == 8) { c = r < .56 ? vec3(.004, .002, .007) : te > .7 ? vec3(2.8, 1.5, .4) : te > .45 ? vec3(1.6, .28, .035) : vec3(.34, .03, .035); op = 1.; }
    else if (cl == 4) { /* lo arcano: humo de tormenta, casi negro, con la vena encendida por dentro (de un lila parejo parecía algodón) */ float ve = smoothstep(.62, .84, n); c = uViejo > .5 ? mix(vec3(.3, .1, .8), vec3(1.3, .75, 2.3), smoothstep(.5, .8, n)) : mix(vec3(.012, .008, .03), vec3(.085, .05, .3), smoothstep(.44, .7, n)) + vec3(.62, .5, 1.5) * ve * ve; op = uViejo > .5 ? .5 : .8; }
    else if (cl == 11) { vec3 fr = vec3(.03, .029, .034) + uCielo * .09 + uRayoC * uRayoOn * .02; c = mix(vec3(.62, .13, .022), fr, smoothstep(-.1, .16, a + p.y * .12 + (n - .5) * .16)) * (.55 + n * .75); op = .8; }
    else if (cl == 2) { float lu = .5 + .5 * p.y; c = (vec3(.34, .46, .56) * (uCielo * 1.8 + uLunaC * .3 * lu) + uRayoC * uRayoOn * .16) * (.7 + n * .6); op = .2; }
    else if (cl == 10) { /* el veneno: vapor oscuro con vetas que brillan apenas; nunca una mancha pareja */ float ve = smoothstep(.52, .78, n), lu = dot(uCielo * 1.7 + uLunaC * .3 * (.55 + .55 * p.y), vec3(.33)); c = mix(vec3(.03, .04, .014), vec3(.085, .125, .02), ve) * (lu + .13) + vec3(.006, .017, .0015) * ve * ve; op = .1 + .26 * ve; }
    else { vec3 base = cl == 5 ? uPolvo : cl == 6 ? vec3(.4, .43, .46) : uHumo; float lu = .55 + .55 * p.y; c = base * (vec3(dot(uCielo * 1.7 + uLunaC * .34 * lu, vec3(.33))) * .7 + (uCielo * 1.7 + uLunaC * .34 * lu) * .3 + uRayoC * uRayoOn * .22) * (.65 + n * .7); c += base * vL.rgb * (cl == 1 ? max(.14, .42 + .95 * dot(p, vA.xyz)) : .62 + .62 * dot(p, vA.xyz)) * (.6 + n * .8) * (cl == 6 ? .4 : 1.); op = cl == 6 ? .35 : cl == 5 ? .4 : .62; }
    float x = 1. - exp(-de * op * vida * k * paso / R * 7.5); col += c * x * (1. - al); al += x * (1. - al); if (al > .985) break;
  }
  /* pocos escalones: lo translúcido va tramado, no lavado */
  float n1 = cl == 2 || cl == 6 || cl == 10 ? 6. : 4.; float A = uFino > 1.5 && (cl == 1 || cl == 2 || cl == 5 || cl == 6 || cl == 10) ? al : floor(al * n1 + tr) / n1; if (A <= 0.) discard; o = vec4(col / max(al, .001) * A, A);
}`;

const QUAD = new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3), IX = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);
export class Nubes {
  /** Las luces del cuadro anterior (las deja escena3d.ts): alumbran el polvo, el humo y el vapor. */ static luces: { x: number; y: number; z: number; r: number; c: [number, number, number] }[] = [];
  L: Nube[] = []; malla: T.Mesh; private g = new T.InstancedBufferGeometry(); private A: T.InstancedBufferAttribute[]; private orden = new Float32Array(0); tope: number;
  constructor(P: Pintor) {
    this.tope = calidad.movil ? 60 : 160; this.g.setAttribute('position', QUAD); this.g.setIndex(IX); this.A = ['sitio', 'cual', 'rumbo', 'fuegos', 'deDonde'].map((n) => { const a = new T.InstancedBufferAttribute(new Float32Array(this.tope * 4), 4); a.setUsage(T.DynamicDrawUsage); this.g.setAttribute(n, a); return a; }); this.g.instanceCount = 0; const u = P.u;
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, defines: { PASOS: calidad.movil ? 11 : 20 }, uniforms: { uT: comunes.uT, uPolvo: polvoCl, uHumo, uFino: finoU, uRalo, uViejo, uG2: u.uG2, uD: u.uD, uInv: u.uInv, uTam: u.uTam, uPix: u.uPix, uCam: u.uCam, uCielo: u.uCielo, uLunaC: u.uLunaC, uRayoC: u.uRayoC, uRayoOn: u.uRayoOn }, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    this.malla = new T.Mesh(this.g, m); this.malla.frustumCulled = false; this.malla.renderOrder = 4;
  }
  echa(n: Partial<Nube> & { x: number; y: number; z: number; r: number }): Nube { const q: Nube = { t: 0, dur: 1, cl: 0, sem: Math.random(), k: 1, vx: 0, vy: 0, vz: 0, est: 0, crece: 0, ...n }; if (this.L.length >= this.tope) { const i = this.L.findIndex((o) => !o.fija); this.L.splice(Math.max(0, i), 1); } this.L.push(q); return q; }
  mueve(dt: number, vx = 0, vz = 0) {
    const L = this.L; let k = 0; for (const n of L) { n.t += dt; if (n.t >= n.dur && !n.fija) continue; if (!n.fija) { const r = Math.exp(-dt * (n.lento ?? 1.6)), l = n.cl === 1 || n.cl === 2 || n.cl === 5 || n.cl === 6 ? 0.55 : 0.1; n.vx = n.vx * r + vx * l * (1 - r); n.vz = n.vz * r + vz * l * (1 - r); n.vy *= r; n.x += n.vx * dt; n.y += n.vy * dt; n.z += n.vz * dt; } L[k++] = n; } L.length = k;
    // de atrás hacia adelante (hacia la cámara crece x + z + y · 0,8)
    L.sort((a, b) => a.x + a.z + a.y * 0.8165 - (b.x + b.z + b.y * 0.8165)); const [S, Q, V, F, D] = this.A.map((a) => a.array as Float32Array), LZ = Nubes.luces; let c = 0; for (const n of L) { if (n.t < 0) continue; const o = c++ * 4; F[o] = F[o + 1] = F[o + 2] = D[o] = D[o + 1] = D[o + 2] = 0; if (n.cl === 1 || n.cl === 5 || n.cl === 6) { let w = 0; for (const l of LZ) { const x = l.x - n.x, y = l.y - n.y, z = l.z - n.z, q = Math.hypot(x, y, z); if (q > l.r) continue; let k = 1 - q / l.r; k = (k * k * (3 - 2 * k)) / (1 + q * q * 0.045); F[o] += l.c[0] * k; F[o + 1] += l.c[1] * k; F[o + 2] += l.c[2] * k; const e = ((l.c[0] + l.c[1] + l.c[2]) * k) / (q + 0.4); D[o] += x * e; D[o + 1] += y * e; D[o + 2] += z * e; w += e * q; } if (w > 0) { /* (el tope va parejo en los tres colores: cortando cada uno por su lado, el humo al lado de un fuego salía rosado) */ const m = Math.max(F[o], F[o + 1], F[o + 2]), T0 = n.cl === 1 ? 1.2 : n.cl === 5 ? 1.6 : 4, e = (globalThis as any).__humoRosado3d ? 0 : m > T0 ? (T0 + (m - T0) * (n.cl === 6 ? 0.16 : 0.09)) / m : 1; for (let i = 0; i < 3; i++) { D[o + i] /= w; F[o + i] = (e ? Math.min(F[o + i] * e, 9) : Math.min(F[o + i], 14)) * (n.toma ?? 1); } } } const f = Math.min(1, n.t / n.dur), v = Math.hypot(n.vx, n.vy, n.vz) || 1; S[o] = n.x; S[o + 1] = n.y; S[o + 2] = n.z; S[o + 3] = Math.max(0.05, n.r * (1 + n.crece * f)); Q[o] = n.fija ? 0.2 : f; Q[o + 1] = n.cl; Q[o + 2] = n.sem; Q[o + 3] = n.k; V[o] = n.vx / v; V[o + 1] = n.vy / v; V[o + 2] = n.vz / v; V[o + 3] = n.est; }
    this.g.instanceCount = c; this.malla.visible = c > 0; for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, c * 4); a.needsUpdate = true; } void this.orden;
  }
  tira() { this.g.dispose(); (this.malla.material as T.Material).dispose(); }
}
